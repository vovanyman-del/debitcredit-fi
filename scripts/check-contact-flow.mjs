// After npm run build, run node scripts/check-contact-flow.mjs from the project root.
// Both servers bind to ephemeral loopback ports. No hosting or mail credentials needed.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { text } from 'node:stream/consumers';
import { chromium } from 'playwright';
import { runnerImport } from 'vite';

const loopback = '127.0.0.1';
const domain = 'contact.invalid';
const recipient = 'office@contact.invalid';
const price = '145,90\u00a0€';
const errors = [];
const servers = [];
const messages = [];
const requests = [];

async function listen(fn) {
  const server = createServer((req, res) => {
    fn(req, res).catch(error => {
      errors.push(error);
      res.writeHead(500).end();
    });
  });
  servers.push(server);
  server.listen(0, loopback);
  await once(server, 'listening');
  return server.address().port;
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));
}

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
};

async function serveBuild(path, res) {
  if (path === '/_vercel/insights/script.js') return res.writeHead(204).end();
  if (/^\/(ru\/)?hinnasto$/.test(path)) path += '/index.html';
  else if (!/^\/(assets|fonts|images)\//.test(path) && path !== '/favicon.svg') return res.writeHead(404).end();
  const body = await readFile(join('dist', path));
  res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' }).end(body);
}

// The environment is local to this test process. Load the API only after replacing
// its final HTTP destination, and never follow redirects from the mail receiver.
const nativeFetch = globalThis.fetch;
const route = '/v3/' + domain + '/messages';
async function start() {
  const receiver = await listen(async (req, res) => {
    assert.equal(req.method, 'POST');
    assert.equal(req.url, route);
    assert.match(req.headers['content-type'], /^application\/x-www-form-urlencoded/);
    const mail = Object.fromEntries(new URLSearchParams(await text(req)));
    messages.push(mail);
    // Refuse the first attempt in each browser, acknowledge the retry.
    if (messages.length % 2) return json(res, 503, { message: 'Simulated local unavailability' });
    json(res, 200, { message: 'Accepted by local receiver' });
  });
  globalThis.fetch = async (target, options) => {
    assert.equal(target, 'https://api.eu.mailgun.net' + route);
    return nativeFetch('http://' + loopback + ':' + receiver + route, { ...options, redirect: 'error' });
  };
  Object.assign(process.env, {
    MAILGUN_DOMAIN: domain, MAILGUN_API_KEY: 'unused-local-test-value', CONTACT_TO_EMAIL: recipient,
  });
  const { module: { default: handler } } = await runnerImport('./api/contact.ts', { configFile: false, envFile: false });
  const port = await listen(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'GET') return serveBuild(path, res);
    if (req.method !== 'POST' || path !== '/api/contact') return res.writeHead(404).end();
    // Adapt Node's HTTP objects exactly where the handler expects Vercel's helpers.
    req.body = JSON.parse(await text(req));
    requests.push(req.body);
    res.status = status => ({ json: value => json(res, status, value) });
    await handler(req, res);
  });
  // An isolated production-like origin, separate from read-only preview URLs.
  return 'http://contact-flow.localhost:' + port;
}

async function check(browser, origin, locale, width) {
  const prefix = locale === 'ru' ? '/ru' : '';
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 900 },
    isMobile: width === 390, hasTouch: width === 390, serviceWorkers: 'block',
    reducedMotion: width === 390 ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(10000);
  const el = selector => page.locator(selector);
  page.on('pageerror', e => errors.push(e));
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin !== origin) return route.abort();
    return route.continue();
  });
  await page.goto(origin + prefix + '/hinnasto');
  await el('#price-oy').check();
  await el('#price-payments-number').fill('35');
  await el('#price-payroll-number').fill('2');
  await el('#price-payroll-number').blur();
  await el('#price[data-plan=basic][data-form=oy]').waitFor();
  assert.match(await el('.pf-amount output').innerText(), /145,90\s*€/);
  await el('.pf-contact').click();
  await page.waitForURL(u => u.pathname === prefix + '/yhteystiedot' && u.hash === '#message');
  await el('#contact-form[data-start-form=basic]').waitFor();
  const message = el('#contact-message');
  const draft = await message.inputValue();
  assert.match(draft, /Basic/);
  assert.match(draft, /145,90\s*€/);
  assert.match(draft, /\b35\b/);
  assert.match(draft, /\b2\b/);
  assert.match(await el('#message h2').innerText(), /145,90\s*€/);
  const submit = el('#contact-form [type=submit]');
  assert.ok(await submit.isEnabled());
  const name = 'Testi Asiakas';
  const email = locale + '@example.invalid';
  await el('#contact-name').fill(name);
  await el('#contact-email').fill('invalid');
  const before = requests.length;
  await submit.click();
  assert.ok(await el('#contact-email').evaluate(node => node.validity.typeMismatch));
  assert.equal(requests.length, before);
  await el('#contact-email').fill(email);
  await el('#contact-company').fill('Malli Oy');
  await el('#contact-source').selectOption('referral');
  await el('#contact-referrer').fill('Esimerkki');
  // Keep the draft in Russian. In Finnish remove its price to verify independent repricing.
  const body = locale === 'ru' ? draft : 'Pyydän yhteydenottoa. Kiitos!';
  await message.fill(body);
  for (const status of [502, 200]) {
    const delivered = messages.length;
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url() === origin + '/api/contact' && r.request().method() === 'POST'),
      submit.click(),
    ]);
    assert.equal(response.status(), status);
    assert.deepEqual(await response.json(), status === 200 ? { ok: true } : { error: 'Failed to send email' });
    assert.equal(messages.length, delivered + 1);
    const sent = requests.at(-1);
    assert.equal(sent.source, 'hinnasto');
    assert.deepEqual(Object.fromEntries(new URLSearchParams(sent.selection)), {
      plan: 'basic', form: 'oy', docs: '35', payslips: '2', src: 'hinnasto-calc',
    });
    const text = [
      'Nimi: ' + name, 'Sähköposti: ' + email, 'Yritys: Malli Oy', 'Yhteydenoton lähde: Hinnasto',
      'Valinta: Basic · Oy · tositteita 35 / kk · palkkalaskelmia 2 / kk · ' + price + ' / kk · lähde: hinnasto-calc',
      'Mistä kuulit meistä: Suositus', 'Suosittelija: Esimerkki', '', 'Viesti:', body,
    ].join('\n');
    assert.deepEqual(messages.at(-1), {
      from: 'Debit Credit Website <noreply@' + domain + '>', to: recipient,
      subject: 'Uusi asiakas: Basic — ' + name, 'h:Reply-To': email, text,
    });
    if (status === 502) {
      await el('#contact-form [role=alert]').waitFor();
      assert.match(await el('#contact-form [role=alert]').innerText(), /Не удалось|epäonnistui/);
      assert.equal(await message.inputValue(), body);
      assert.equal(await el('#contact-email').inputValue(), email);
      assert.ok(await submit.isEnabled());
    } else {
      await el('#message [role=status]').waitFor();
      assert.match(await el('#message [role=status]').innerText(), /Спасибо за сообщение|Kiitos viestistäsi/);
      assert.equal(await el('#contact-form').count(), 0);
    }
    // A visible DOM node can still be above the viewport once the tall form collapses.
    const feedback = status === 200 ? '#message [role=status]' : '#contact-form [role=alert]';
    await page.waitForFunction(selector => {
      const { top, bottom } = document.querySelector(selector).getBoundingClientRect();
      return top >= document.querySelector('.masthead').getBoundingClientRect().bottom && bottom <= innerHeight;
    }, feedback, { timeout: 2500 });
    if (status === 200) assert.ok(await el(feedback).evaluate(node => document.activeElement === node));
  }
  console.log(locale, width, 'Oy, 35 docs, 2 payslips → Basic, 145,90 € → rejection 502 → retry 200, exact mail and confirmation matched.');
  await page.close();
}

let browser;
try {
  const origin = await start();
  browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome',
    args: ['--no-proxy-server', '--host-resolver-rules=MAP contact-flow.localhost 127.0.0.1, MAP * ~NOTFOUND'] });
  const endpoint = origin.replace('contact-flow.localhost', loopback) + '/api/contact';
  const malformed = await nativeFetch(endpoint, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', redirect: 'error',
  });
  assert.equal(malformed.status, 400);
  assert.match((await malformed.json()).error, /required/);
  assert.equal(messages.length, 0);
  await check(browser, origin, 'ru', 1440);
  await check(browser, origin, 'fi', 390);
  assert.equal(requests.length, 5);
  assert.equal(messages.length, 4);
  assert.deepEqual(errors, []);
  console.log('Invalid form blocked, empty request rejected (400), 2 accepted locally. No external delivery.');
} finally {
  await browser?.close();
  for (const server of servers) {
    server.close();
    server.closeAllConnections();
  }
  globalThis.fetch = nativeFetch;
}
