// From the site root after the production build: node scripts/check-paid-flow.mjs
// CHROME_PATH can select a locally installed Chromium. FLOW_QA sets the evidence directory.
// Test data only. Both servers are transient and restricted to loopback.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { text } from 'node:stream/consumers';
import { chromium } from 'playwright';
import { runnerImport } from 'vite';

const out = resolve(process.env.FLOW_QA ?? '../DebitCredit-2027-M6-v10/QA/flows');
const host = '127.0.0.1';
const domain = 'contact.invalid';
const recipient = 'office@contact.invalid';
const route = '/v3/' + domain + '/messages';
const nativeFetch = globalThis.fetch;
const requests = [], messages = [], errors = [], servers = [];
const files = ['paakirja.csv', 'tase.csv', 'tuloslaskelma.csv']
  .map(file => resolve('fixtures/check/procountor/loydot', file));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.mp4': 'video/mp4', '.jpg': 'image/jpeg',
};
const load = async path => (await runnerImport(path, { configFile: false, envFile: false })).module;
const { PLANS } = await load('./src/data/pricingV3.ts');
const { money } = await load('./src/i18n/format.ts');
const { paidOrderForm } = await load('./src/i18n/world/paidOrderForm.ts');
const normalize = value => value.replace(/\s+/g,' ').trim();
const fee = (id, locale) => normalize(money(PLANS.find(plan => plan.id === id).priceCents, locale));

async function listen(fn) {
  const server = createServer((req, res) => {
    fn(req, res).catch(error => {
      errors.push(error);
      res.writeHead(500).end();
    });
  });
  servers.push(server);
  server.listen(0, host);
  await once(server, 'listening');
  return server.address().port;
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));
}

async function serveBuild(path, res) {
  if (path === '/_vercel/insights/script.js') return res.writeHead(204).end();
  if (/^\/(ru\/)?(kirjanpidon-tarkistus|hinnasto|yhteystiedot|kayttoehdot|tietosuoja)\/?$/.test(path)) {
    path = path.replace(/\/$/, '') + '/index.html';
  } else if (!/^\/(assets|fonts|images|video)\//.test(path) && path !== '/favicon.svg') {
    return res.writeHead(404).end();
  }
  let body = await readFile(join('dist', path));
  if (path.endsWith('.html')) body = body.toString().replace('<html ', '<html data-order-sandbox ');
  res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(body);
}

async function start() {
  let refuseFirst = true;
  const receiver = await listen(async (req, res) => {
    assert.equal(req.method, 'POST');
    assert.equal(req.url, route);
    assert.match(req.headers['content-type'], /^application\/x-www-form-urlencoded/);
    const mail = Object.fromEntries(new URLSearchParams(await text(req)));
    assert.equal(mail.to, recipient);
    messages.push(mail);
    if (mail.subject === 'Kirjanpitäjän tarkistus – tilaus') {
      const reject = refuseFirst;
      refuseFirst = !refuseFirst;
      if (reject) return json(res, 503, { message: 'Simulated local unavailability' });
    }
    json(res, 200, { message: 'Accepted by local receiver' });
  });
  // Install the interceptor before the API is loaded. It cannot reach the real gateway.
  globalThis.fetch = async (target, options) => {
    assert.equal(target, 'https://api.eu.mailgun.net' + route);
    return nativeFetch('http://' + host + ':' + receiver + route, { ...options, redirect: 'error' });
  };
  Object.assign(process.env, {
    MAILGUN_DOMAIN: domain, MAILGUN_API_KEY: 'test-local-only', CONTACT_TO_EMAIL: recipient,
  });
  const { default: handler } = await load('./api/contact.ts');
  const port = await listen(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'GET') return serveBuild(path, res);
    if (req.method !== 'POST' || path !== '/api/contact') return res.writeHead(404).end();
    req.body = JSON.parse(await text(req));
    requests.push(req.body);
    res.status = status => ({ json: value => json(res, status, value) });
    await handler(req, res);
  });
  return 'http://contact-flow.localhost:' + port;
}

async function check(browser, origin, locale, width, n) {
  const prefix = locale === 'ru' ? '/ru' : '';
  const mobile = width === 390;
  const label = locale + '-' + width;
  const dir = join(out, label);
  await mkdir(dir, { recursive: true });
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 900 },
    isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block',
    extraHTTPHeaders: { 'x-forwarded-for': '192.0.2.' + n },
    reducedMotion: 'no-preference',
  });
  page.setDefaultTimeout(65000);
  const el = selector => page.locator(selector);
  const form = el('#check-order-form');
  const field = name => form.locator('[name="' + name + '"]');
  const clickSubmit = form.locator('button[type=submit]');
  const copy = paidOrderForm[locale];
  page.on('pageerror', e => errors.push(e));
  await page.context().route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin && !['data:', 'blob:'].includes(url.protocol)) {
      errors.push(new Error('Blocked external request to ' + url.origin));
      return route.abort();
    }
    return route.continue();
  });
  async function shot(key, locator, align = 'start', target = page) {
    await target.evaluate(() => document.fonts.ready);
    if (locator) await locator.evaluate((node, goal) => {
      const bar = document.querySelector('.masthead').getBoundingClientRect().bottom;
      const rect = node.getBoundingClientRect();
      const top = goal === 'center' ? Math.max(bar + 16, (innerHeight - rect.height + bar) / 2) : bar + 18;
      scrollBy({ top: rect.top - top, behavior: 'instant' });
    }, align);
    await target.waitForTimeout(420);
    assert((await target.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1, key + ' horizontal overflow');
    await target.screenshot({ path: join(dir, key + '.png'), scale: 'css' });
  }
  async function send(button, status) {
    const before = messages.length;
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url() === origin + '/api/contact' && r.request().method() === 'POST'),
      button.click(),
    ]);
    assert.equal(response.status(), status, JSON.stringify(await response.json()));
    assert.equal(messages.length, before + 1);
    return messages.at(-1);
  }
  async function saveMail(name, msg) {
    await writeFile(join(dir, name + '.txt'), [msg.subject, '', msg.text, ''].join('\n'));
  }

  try {
    const response = await page.goto(origin + prefix + '/kirjanpidon-tarkistus');
    assert.equal(response.status(), 200);
    await page.waitForFunction(() => document.querySelector('.masthead')?.style.getPropertyValue('--reading'));
    assert.equal(await el('main h1').count(), 1);
    assert.equal(await el('html[data-order-sandbox]:not([data-preview])').count(), 1);
    await shot('01-page');
    const order = el('#accountant-review');
    const become = el('#become-client');
    const button = order.locator('button[data-order-open]');
    const example = el('.check-page-example');
    const paidPrice = async company => {
      const id = company === 'oy' ? 'start' : 'toiminimi';
      const text = normalize(await el('#check-order-price').innerText());
      assert(text.includes(fee(id, locale)), text);
    };
    await order.waitFor();
    assert.equal(await order.count(), 1);
    for (const id of ['toiminimi', 'start']) assert(normalize(await order.innerText()).includes(fee(id, locale)));
    // Scroll through every section including the example. Capture the full page after lazy elements paint.
    const headings = el('main h2:visible');
    for (const title of await headings.all()) {
      await title.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForTimeout(80);
    }
    await shot('01b-steps', el('.rs-steps'));
    await shot('01c-scope', el('.rs-scope'));
    const exports = el('.rs-software details');
    assert.equal(await exports.count(), 4);
    await exports.first().locator('summary').click();
    await page.waitForTimeout(500);
    assert(await exports.first().locator('p').isVisible());
    await shot('01d-exports', el('.rs-software'));
    await exports.first().locator('summary').click();
    await shot('02-example', example);
    await shot('02b-compare', el('.rs-compare'));
    await shot('03-offer', order);
    const questions = el('#check-faq details');
    assert([7, 8].includes(await questions.count()));
    const answer = questions.nth(2);
    await answer.locator('summary').click();
    await page.waitForTimeout(500);
    for (const id of ['toiminimi', 'start']) assert(normalize(await answer.innerText()).includes(fee(id, locale)));
    await shot('03b-faq', el('#check-faq'));
    await answer.locator('summary').click();
    await shot('04-client', become, 'center');
    await page.screenshot({ path: join(dir, '05-page-full.jpg'), fullPage: true, quality: 87 });
    assert.equal(requests.length, 3 * (n - 1));
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await el('input[type=file]').setInputFiles(files);
    await el('.check-page-result .check-coverage').waitFor();
    assert.equal(await el('.check-page-result .check-notes-list li').count(), 4);
    assert.equal(await el('.check-page-result + #accountant-review').count(), 1);
    assert(await order.evaluate(node => Boolean(node.compareDocumentPosition(
      document.querySelector('.check-page-example')) & Node.DOCUMENT_POSITION_FOLLOWING)));
    await el('.check-result-link').click();
    await page.waitForTimeout(800);
    await shot('06-report');
    await shot('07-order-after-report', order);
    assert.equal(requests.length, 3 * (n - 1), 'Uploading local files must not contact the server');

    await button.click();
    await el('#order-heading').waitFor();
    await page.waitForTimeout(760);
    assert.equal(await form.locator('input[type=file]').count(), 0);
    await paidPrice('tmi');
    await shot('08-order-form', form);
    await form.locator('input[name=companyForm][value=oy]').check();
    await paidPrice('oy');
    const companyForm = mobile ? 'tmi' : 'oy';
    const plan = mobile ? 'toiminimi' : 'start';
    if (mobile) await form.locator('input[name=companyForm][value=tmi]').check();
    await paidPrice(companyForm);

    const data = {
      name: 'Testi Asiakas', phone: '+358 40 000 0000', email: label + '@example.invalid',
      businessId: mobile ? '' : '1234567-1',
    };
    const software = mobile ? 'other' : 'procountor';
    const custom = mobile ? { otherSoftware: 'Testiohjelma' } : {};
    await field('software').selectOption(software);
    for (const [key, value] of Object.entries({
      ...data, ...custom, businessId: '1234567-8', yearStart: '2025-01-01', yearEnd: '2026-01-01',
    })) await field(key).fill(value);
    await clickSubmit.click();
    for (const key of ['businessId', 'yearEnd', 'terms']) assert.equal(await field(key).getAttribute('aria-invalid'), 'true');
    assert.equal(requests.length, 3 * (n - 1));
    await page.waitForTimeout(650);
    await shot('09-validation', field('businessId'), 'center');
    await field('businessId').fill(data.businessId);
    await field('yearEnd').fill('2025-12-31');
    await field('terms').check();
    const termsLink = form.locator('a[href$="kayttoehdot#check-order"]');
    const [terms] = await Promise.all([page.waitForEvent('popup'), termsLink.click()]);
    try {
      await terms.locator('#check-order').waitFor();
      await terms.waitForTimeout(650);
      const policy = normalize(await terms.locator('#check-order').innerText());
      for (const id of ['toiminimi', 'start']) assert(policy.includes(fee(id, locale)), policy);
      await shot('10-terms', terms.locator('#check-order'), 'start', terms);
    } finally { await terms.close(); }
    assert(await field('terms').isChecked());
    await shot('11-completed-form', mobile ? field('name') : form);
    if (mobile) await shot('11b-consent', field('terms'), 'center');

    const expected = {
      source: 'check_paid', ...data, ...custom, companyForm, software, terms: true,
      financialYear: '2025-01-01/2025-12-31', findings: 4, checked: 6,
    };
    const rejected = await send(clickSubmit, 502);
    const alert = form.locator('[role=alert]');
    await alert.waitFor();
    assert.equal(await alert.innerText(), copy.failed);
    assert.deepEqual(requests.at(-1), expected);
    assert.equal(await field('email').inputValue(), data.email);
    assert.equal(await field('businessId').inputValue(), data.businessId);
    assert(await field('terms').isChecked());
    await shot('12-retry', alert, 'center');
    const accepted = await send(clickSubmit, 200);
    assert.deepEqual(accepted, rejected);
    assert.deepEqual(requests.at(-1), expected);
    assert.equal(accepted.subject, 'Kirjanpitäjän tarkistus – tilaus');
    assert.equal(accepted['h:Reply-To'], data.email);
    const body = normalize(accepted.text);
    for (const value of [
      fee(plan, 'fi'), '4 havaintoa', '6/6', '7 päivää', expected.financialYear, data.name, data.phone, data.email,
      mobile ? 'Testiohjelma' : 'Procountor', data.businessId || 'Y-tunnus: ei ilmoitettu',
    ]) assert(body.includes(value), value);
    assert.equal(body.match(/€/g).length, 1, 'Only the fee should be included');
    assert.doesNotMatch(body, /paakirja|tase\.csv|tuloslaskelma|ennakko|500,00|4 141,50|5 526,93/i);
    await saveMail('13-order', accepted);
    const success = el('#check-order-success');
    await success.waitFor();
    await page.waitForTimeout(860);
    assert.equal(await success.locator('li').count(), 5);
    assert(await success.evaluate(node => document.activeElement === node));
    for (const sentence of [mobile ? copy.confirm : copy.confirmWithId, copy.invoice, copy.credit]) {
      assert(normalize(await success.innerText()).includes(normalize(sentence)));
    }
    await shot('13-thanks');
    if (mobile) await shot('13b-next', success.locator('ol'));
    assert.equal(await el('.check-page-result .check-notes-list li').count(), 4);

    await become.locator('a[href*="hinnasto"]').first().click();
    await page.waitForURL(u => u.pathname === prefix + '/hinnasto');
    const row = el('details#' + plan);
    const title = row.locator('summary');
    await title.waitFor();
    const creditFAQ = el('#faq button').first();
    await creditFAQ.click();
    const creditAnswer = page.locator('[id="' + await creditFAQ.getAttribute('aria-controls') + '"]');
    await page.waitForTimeout(620);
    for (const id of ['toiminimi', 'start']) assert(normalize(await creditAnswer.innerText()).includes(fee(id, locale)));
    await shot('14a-pricing-credit', el('#faq'));
    await shot('14-pricing', el('#plan-details'));
    if (!await row.evaluate(node => node.open)) await title.click();
    await page.waitForTimeout(610);
    await shot('15-package', row);
    await row.locator('a[href*="aloitus=1"]').click();
    await page.waitForURL(u => u.pathname === prefix + '/yhteystiedot' && u.hash === '#message');
    const startForm = el('#contact-form[data-start-form=' + plan + ']');
    const credit = startForm.locator('[name=reviewCredit]');
    await startForm.waitFor();
    assert.equal(await credit.isChecked(), false);
    await el('#contact-name').fill(data.name);
    await el('#contact-email').fill(data.email);
    await el('#contact-phone').fill(data.phone);
    await el('#contact-company').fill('Malli');
    await shot('16-start', el('#message'));
    await credit.check();
    await shot('17-credit', credit, 'center');
    const startMail = await send(startForm.locator('button[type=submit]'), 200);
    const startRequest = requests.at(-1);
    assert.equal(startRequest.source, 'hinnasto');
    assert.equal(startRequest.reviewCredit, 'yes');
    assert.equal(new URLSearchParams(startRequest.selection).get('plan'), plan);
    assert.match(startMail.text, /hyvitystä.*30 päivän/);
    assert(!Object.hasOwn(startRequest, 'findings') && !Object.hasOwn(startRequest, 'checked'));
    await saveMail('18-start', startMail);
    await el('#contact-confirmation').waitFor();
    await page.waitForTimeout(780);
    await shot('18-confirmation');
    console.log(label, plan, '3 CSVs, 4 questions, 6/6. Validation blocked, order 502 → 200, signup credit in mail.');
  } catch (error) {
    await page.screenshot({path: join(dir, 'failure.png')}).catch(() => {});
    console.error(label, page.url());
    throw error;
  } finally { await page.context().close(); }
}

let browser;
try {
  const origin = await start();
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--disable-webgl','--no-proxy-server', '--host-resolver-rules=MAP contact-flow.localhost 127.0.0.1, MAP * ~NOTFOUND'],
  });
  let n = 0;
  for (const locale of ['ru', 'fi']) {
    for (const width of [1440, 390]) await check(browser, origin, locale, width, ++n);
  }
  assert.equal(requests.length, 12);
  assert.equal(messages.length, 12);
  assert.deepEqual(errors, []);
  console.log('All four journeys passed. Mail accepted by a local receiver only.');
} finally {
  await browser?.close();
  for (const server of servers) {
    server.close();
    server.closeAllConnections();
  }
  globalThis.fetch = nativeFetch;
}
