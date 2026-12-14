// Run from the site root with node scripts/check-paid-order.mjs.
// Use the same module graph for the calculator, order form and server pricing test.
import 'tsx/esm';
import assert from 'node:assert/strict';

process.env.MAILGUN_API_KEY = 'local-only';
process.env.MAILGUN_DOMAIN = 'example.invalid';
process.env.CONTACT_TO_EMAIL = 'office@example.invalid';
const mail = [];
let fail = true;
globalThis.fetch = async (url, options) => {
  assert.equal(url, 'https://api.eu.mailgun.net/v3/example.invalid/messages');
  assert.equal(options.method, 'POST');
  assert.equal(options.body.get('to'), 'office@example.invalid');
  mail.push(Object.fromEntries(options.body));
  return new Response('local test', { status: fail ? 503 : 200 });
};

const { default: handler, contactMessage } = await import('../api/contact.ts');
const { PLANS } = await import('../src/data/pricingV3.ts');
const { checkPriceCents, isValidBusinessId, isValidFinancialYear } = await import('../src/data/checkOrder.ts');
const { money } = await import('../src/i18n/format.ts');
const { reviewCredit } = await import('../src/i18n/world/reviewCredit.ts');
const { reviewPrice } = await import('../src/i18n/world/reviewPolicy.ts');
const locales = ['fi', 'ru', 'en', 'uk', 'et'];

const order = {
  source: 'check_paid', name: 'Testi Esimerkki', email: 'test@example.invalid', phone: '+358 40 000 0000',
  businessId: '1234567-1', companyForm: 'oy', financialYear: '2025-01-01/2025-12-31',
  software: 'procountor', terms: true,
};
const counts = { findings: 4, checked: 6 };
const submit = async body => {
  const request = { method: 'POST', headers: {}, body };
  const response = { status(code) { return { json: payload => ({ code, payload }) }; } };
  return handler(request, response);
};

assert(isValidBusinessId('1234567-1'));
assert(isValidBusinessId('1234570-0'));
for (const value of ['1234567-8', '1234568-0', 'FI12345671', '12345671', '1234567-1 ', '', null]) {
  assert.equal(isValidBusinessId(value), false);
}
for (const period of ['2024-01-01/2024-12-31', '2023-04-01/2024-03-31', '2024-02-29/2025-02-28']) {
  assert(isValidFinancialYear(period));
}
for (const financialYear of [
  '2025-02-29/2025-12-31', '2025-01-01/2025-04-31', '2025-01-01/2026-01-01',
  '2025-12-31/2025-01-01', '2025-13-01/2025-12-31', '2024-02-29/2025-03-01',
  '2025-04-01/2026-04-01', '2025', '', null,
]) {
  assert.equal(isValidFinancialYear(financialYear), false);
  assert.equal(contactMessage({ ...order, financialYear }), null);
}

const bad = [
  { businessId: '1234567-8' }, { businessId: null }, { businessId: true }, { businessId: ' ' },
  { companyForm: 'other' }, { terms: 'true' }, { terms: false }, { name: ' ' }, { name: 'A\r\nB' },
  { email: 'invalid' }, { email: 'a@a.fi\nb@b.fi' }, { email: 'a@a.fi,b@b.fi' },
  { email: 'a@a..fi' }, { email: 'a@a.fi\0' }, { phone: 'tel' },
  { software: 'other', otherSoftware: '' }, { software: 'missing' }, { software: 'constructor' },
  { software: 'other', otherSoftware: 'name\nline' }, { otherSoftware: 'not selected' },
  { findings: -1 }, { findings: '4' }, { findings: 1.5 }, { checked: '6' }, { checked: 7 }, { checked: 0 },
  { checked: null }, { findings: undefined }, { checked: undefined },
  { prepayment: true }, { prepayment: false }, { priceCents: 0 }, { selection: 'plan=basic' },
  { reviewCredit: 'yes' }, { files: ['paakirja.csv'] }, { report: { total: 50000 } }, { message: 'raw report' },
];
for (const invalid of bad) {
  const payload = { ...order, ...counts, ...invalid };
  assert.equal(contactMessage(payload), null, JSON.stringify(invalid));
}
assert.equal((await submit({ ...order, report: ['paakirja.csv'] })).code, 400);
assert.equal((await submit({ ...order, terms: false })).code, 400);
assert.equal(mail.length, 0);

for (const [form, plan] of [['tmi','toiminimi'], ['oy','start']]) {
  const item = PLANS.find(row => row.id === plan);
  const original = item.priceCents;
  try {
    for (const cents of [original, original + 41]) {
      // Only this test process sees the temporary change.
      item.priceCents = cents;
      assert.equal(checkPriceCents(form), cents);
      for (const locale of locales) assert(reviewPrice(locale).includes(money(cents, locale)));
      const note = contactMessage({ ...order, companyForm: form });
      assert(note.text.includes(money(cents, 'fi') + ' + alv'));
      assert(!note.text.includes('Maksuton tarkistus'));
    }
  } finally { item.priceCents = original; }
}
for (const software of ['procountor', 'kitsas', 'fennoa']) {
  const note = contactMessage({ ...order, software, otherSoftware: '', findings: 0, checked: 0 });
  assert(note.text.includes('0/6'));
  assert(note.text.toLowerCase().includes(software));
}

const countedOrder = { ...order, ...counts, _gotcha: '' };
assert.equal((await submit(countedOrder)).code, 502);
fail = false;
assert.equal((await submit(countedOrder)).code, 200);
assert.deepEqual(mail[1], mail[0]);
assert.equal(mail[1].subject, 'Kirjanpitäjän tarkistus – tilaus');
assert.equal(mail[1]['h:Reply-To'], order.email);
for (const field of [order.businessId, order.name, order.email, order.phone, order.financialYear, 'Procountor', 'Oy', '4 havaintoa', '6/6', '7 päivää']) {
  assert(mail[1].text.includes(field));
}
assert.doesNotMatch(mail[1].text, /paakirja|tase\.csv|500,00|tuloslaskelma|ennakko/i);
assert.equal(mail[1].text.match(/€/g).length, 1);

const noId = { ...order, companyForm: 'tmi', businessId: '', software: 'other', otherSoftware: 'Esimerkki' };
assert.equal((await submit(noId)).code, 200);
assert.match(mail[2].text, /Y-tunnus: ei ilmoitettu/);
assert.match(mail[2].text, /Esimerkki/);
assert.match(mail[2].text, /yhteenvedon lähettämisen jälkeen.*7 päivää/);
assert.doesNotMatch(mail[2].text, /ennakko/i);

const lead = { name: order.name, email: order.email, message: 'Yhteydenotto' };
for (const locale of locales) {
  assert(reviewCredit[locale].label.includes('30'));
  assert(reviewCredit[locale].hint.includes('30'));
}
const selection = 'plan=start&form=oy';
for (const start of [{ ...lead, source: 'hinnasto' }, { ...lead, source: 'hinnasto', selection }]) {
  assert.match(contactMessage({ ...start, reviewCredit: 'yes' }).text, /hyvitystä.*30 päivän/);
  assert.doesNotMatch(contactMessage(start).text, /hyvitystä/);
}
assert.doesNotMatch(contactMessage({ ...lead, source: 'tarkistus', reviewCredit: 'yes' }).text, /hyvitystä/);
console.log('PASS. Optional business ID, calendar limits, terms, exact fields, counters, both price changes, retry, credit in five locales. No external delivery.');
