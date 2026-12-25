// No external requests. Exercise the exact query, localized contact draft,
// validated server selection and text that the API places in each message.
import assert from 'node:assert/strict';
import { runnerImport } from 'vite';

const load = async path => (await runnerImport(path)).module;
const { PLANS, cheapestMonth } = await load('./src/data/pricingV3.ts');
const { startHref, cardSelection, selectionQuery, SIGNUP_OPEN } = await load('./src/data/signup.ts');
const { contactDraft } = await load('./src/data/contactDraft.ts');
const { contactMessage, selectionSummary, spamReason, default: handler } = await load('./api/contact.ts');
const { pricingLabels } = await load('./src/i18n/world/pricing.ts');
const client = { name: 'Test', email: 'test@example.invalid' };
const cases = [
  ['tmi', 10, 0, false, 'toiminimi', 3990],
  ['tmi', 30, 1, false, 'toiminimi', 7940],
  ['oy', 10, 0, false, 'start', 5990],
  ['oy', 35, 2, false, 'basic', 14590],
  ['oy', 50, 0, false, 'medium', 13900],
  ['oy', 50, 2, false, 'medium', 16500],
  ['oy', 120, 3, false, 'medium', 32710],
  ['oy', 51, 0, false, 'medium', 14112],
  ['oy', 101, 0, false, 'large', 24106],
  ['oy', 20, 1, true, 'basic', 9350],
  ['oy', 250, 0, false, 'custom', null],
  ['oy', 10, 1, true, 'start', 8480],
  ['oy', 10, 1, false, 'basic', 9350],
  ['tmi', 201, 0, false, 'custom', null],
];

assert.equal(SIGNUP_OPEN, false);
const { fi } = await load('./src/i18n/fi.ts');
const fiPrices = pricingLabels('fi', fi.pricing, 'site');
for (const locale of ['fi', 'ru', 'en', 'uk', 'et']) {
  const t = (await load('./src/i18n/' + locale + '.ts'))[locale];
  const labels = pricingLabels(locale, t.pricing, 'site');
  function verify(sel, cents) {
    const url = new URL(startHref(sel, locale), 'https://example.invalid');
    assert.equal(url.pathname, '/yhteystiedot');
    assert.equal(url.hash, '#message');
    const offer = contactDraft(url.search, locale, t);
    assert.equal(offer.source, 'hinnasto');
    assert.equal(offer.selection.plan, sel.plan);
    const selection = selectionQuery(offer.selection).toString();
    const mail = contactMessage({ ...client, source: offer.source, selection, message: offer.draft });
    const official = contactMessage({ ...client, source: offer.source, selection, message: '' });
    assert(mail.text.includes(offer.draft));
    assert(official.text.includes('Yhteydenoton lähde: Hinnasto'));
    assert(official.text.includes('lähde: ' + sel.src));
    assert(official.text.includes('tositteita ' + sel.docs + ' / kk'));
    assert(official.text.includes('palkkalaskelmia ' + sel.payslips + ' / kk'));
    assert(official.text.includes(sel.form === 'tmi' ? ' · toiminimi · ' : ' · Oy · '));
    assert.equal(official.text.includes('palkkoja ei makseta joka kuukausi'), !!sel.irregularPayroll);
    if (cents === null) {
      assert(offer.draft.includes(t.pricing.v3.quick.onRequest));
      assert(official.text.includes(fi.pricing.v3.quick.onRequest));
      assert(!official.text.includes('€'));
    } else {
      const expected = labels.money(cents);
      assert(offer.draft.includes(expected), offer.draft);
      assert(offer.title.includes(expected), offer.title);
      assert(official.text.includes(fiPrices.money(cents)), official.text);
      assert(official.subject.includes(fi.pricing.v3.plans[sel.plan].name));
    }
  }

  for (const [form, docs, payslips, irregularPayroll, plan, cents] of cases) {
    const choice = cheapestMonth(form, docs, payslips, { irregularPayroll });
    assert.equal(choice?.plan.id ?? 'custom', plan);
    assert.equal(choice?.totalCents ?? null, cents);
    verify({ form, docs, payslips, irregularPayroll, plan, src: 'hinnasto-calc' }, cents);
  }
  for (const plan of PLANS) {
    verify(cardSelection(plan), plan.priceCents);
    if (plan.noPayrollPriceCents) verify(cardSelection(plan, false), plan.noPayrollPriceCents);
  }
  for (const [source, expected] of [['tarkistus', 'Kirjanpidon tarkistus'], ['gift', 'Uuden asiakkaan etu'], ['hinnasto', 'Hinnasto']]) {
    const entry = contactDraft('?source=' + source, locale, t);
    assert.equal(entry.source, source);
    assert(entry.title && entry.draft);
    const message = contactMessage({ ...client, message: entry.draft, source, referralSource: 'referral', referrer: 'Example' });
    assert(message.text.includes('Yhteydenoton lähde: ' + expected));
    assert(message.text.includes('Suosittelija: Example'));
  }
  console.log(locale, `${cases.length} calculations, 7 card choices and 3 form origins matched the office email.`);
}

assert.equal(selectionSummary('src=hinnasto-calc&form=oy&plan=basic&docs=250&payslips=0'), null);
assert.equal(selectionSummary('src=hinnasto-calc&form=oy&plan=custom&docs=15&payslips=0'), null);
assert.equal(selectionSummary('src=hinnasto-calc&form=oy&plan=basic&docs=x&payslips=1'), null);
assert.equal(contactMessage(client), null);
assert.match(contactMessage({ ...client, message: 'Hello', source: 'referral', referrer: 'Example' }).text, /Suosittelija: Example/);

// Advertising is refused; ordinary people and companies are not.
const bonus = 'Bonus - google.com';
const calc = 'src=hinnasto-calc&form=oy&plan=basic&docs=20&payslips=1';
for (const [body, reason] of [
  [{ name: bonus, company: bonus, message: bonus, selection: calc }, 'link-in-name'],
  [{ name: 'Bonus https://t.example/x' }, 'link-in-name'],
  [{ name: 'WWW.bonus' }, 'link-in-name'],
  [{ name: 'Matti', company: 'http://bonus.example' }, 'link-in-company'],
  [{ name: 'Win  Big', message: ' win big ' }, 'message-repeats-name'],
  [{ name: 'Matti Meikäläinen', company: 'Verkkokauppa.com Oyj', message: 'Sivumme: https://example.fi' }, null],
  [{ name: 'Anna.Maria J. Virtanen', company: 'Anna.Maria J. Virtanen', message: '' }, null],
  [{ name: 'A.Meriläinen', message: 'Hei' }, null],
  [{ name: 'И.Комаров', message: 'Здравствуйте' }, null],
  [{ name: 'J.Company', message: 'Hello' }, null],
  [{}, null],
  [{ name: 5, company: null }, null],
]) assert.equal(spamReason(body), reason, JSON.stringify(body));

// The handler must stop advertising before the mail service and still send a normal enquiry.
async function submit(body) {
  let status;
  const res = { status(code) { status = code; return this; }, json() { return this; } };
  await handler({ method: 'POST', headers: { 'x-forwarded-for': JSON.stringify(body) }, body }, res);
  return status;
}
const warn = console.warn, fail = console.error;
console.warn = console.error = () => {};
assert.equal(await submit({ ...client, name: bonus, company: bonus, message: bonus, selection: calc }), 400);
// Without mail keys a normal enquiry reaches the mail step and stops there.
if (!process.env.MAILGUN_API_KEY) assert.equal(await submit({ ...client, message: 'Hello', selection: calc }), 500);
console.warn = warn; console.error = fail;
console.log('Advertising refused, ordinary enquiries pass.');
