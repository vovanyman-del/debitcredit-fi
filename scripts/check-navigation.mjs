// Run against the local preview or dev server. No data leaves this browser.
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { mkdir } from 'node:fs/promises';

const host = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173);
const dir = process.env.SHOTS;
if (dir) await mkdir(dir, { recursive:true });
const browser = process.env.WEBKIT_PATH
  ? await webkit.launch({ executablePath:process.env.WEBKIT_PATH })
  : await chromium.launch(process.env.CHROME_PATH
    ? { executablePath:process.env.CHROME_PATH }
    : { channel:process.env.CHROME_CHANNEL ?? 'chrome' });
const ctx = await browser.newContext({ reducedMotion:'reduce' });
const errors = [];
await ctx.route('**/*', route => {
  const request = route.request();
  if (request.method() !== 'GET' || new URL(request.url()).origin !== host) {
    errors.push(request.method() + ' ' + request.url().slice(0, 100));
    return route.abort();
  }
  return route.continue();
});
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
const el = selector => page.locator(selector);
const snap = async name => dir && page.screenshot({path:dir + '/' + name + '.png'});
const setWidth = width => page.setViewportSize({width, height:width < 380 ? 580 : 844});
const visit = async path => {
  await page.goto(host + path, { waitUntil:'domcontentloaded' });
  await el('.lang-select').waitFor();
  await page.evaluate(() => document.fonts.ready);
};
const press = key => page.keyboard.press(key);
const focused = selector => page.waitForFunction(sel => document.activeElement.matches(sel), selector, {timeout:3000});
const checkPath = '/kirjanpidon-tarkistus';

async function contact(width) {
  await setWidth(width);
  const href = '/ru/yhteystiedot?aloitus=1&plan=basic&form=oy&docs=35&payslips=2&src=hinnasto-calc&source=hinnasto#message';
  await visit(href);
  await el('#contact-form[data-start-form=basic]').waitFor();
  const link = el('#contact-form a[href$="/tietosuoja"]');
  const fields = {name:'Testi', email:'dc-review@example.invalid', phone:'+3580000', company:'Testi Oy', message:'Test text for draft retention', referrer:'Demo'};
  await el('#contact-source').selectOption('referral');
  for (const [field,text] of Object.entries(fields)) await el('#contact-' + field).fill(text);
  const before = await el('#contact-form input[name=selection]').inputValue();
  const input = el('#contact-message');
  await input.evaluate(node => { window.savedContactNode = node; });
  for (const exit of ['back', 'escape', 'close', 'footer']) {
    const opener = exit === 'footer' ? el('footer a[href$="/tietosuoja"]') : link;
    await opener.focus();
    await press('Enter');
    await page.waitForURL(host + '/ru/tietosuoja');
    await el('dialog.contact-policy[open]').waitFor();
    assert.equal(await page.evaluate(() => JSON.stringify(history.state).includes('dc-review@')), false);
    await focused('.policy-bar button');
    if (exit === 'back' || exit === 'footer') {
      if (exit === 'back') await snap('privacy-' + width);
      await page.goBack();
    } else if (exit === 'escape') await press('Escape');
    else await el('.policy-bar button').click();
    await page.waitForURL(host + href);
    await el('dialog.contact-policy').waitFor({state:'detached'});
    assert(await input.evaluate(node => window.savedContactNode === node));
    assert.equal(await el('#contact-form input[name=selection]').inputValue(), before);
    for (const [field,text] of Object.entries(fields)) assert.equal(await el('#contact-' + field).inputValue(), text);
    assert(await el('#contact-form [type=submit]').isDisabled());
  }
  await link.scrollIntoViewIfNeeded();
  await snap('return-' + width);
  await link.click();
  await el('dialog.contact-policy[open]').waitFor();
  await page.reload();
  await el('.inside .inside-short').waitFor();
  assert.equal(await el('dialog.contact-policy').count(),0);
  console.log('contact', width, 'round trips, no remount, standalone refresh OK');
}

async function mobileKeys() {
  await setWidth(390);
  await visit('/ru');
  const burger = el('.hamburger');
  await burger.focus();
  await press('Enter');
  await el('#mobile-nav').waitFor();
  const count = await el('#mobile-nav a').count();
  for (let i=0; i<count; i++) {
    await press('Tab');
    await focused('#mobile-nav a:nth-child(' + (i+1) + ')');
  }
  await press('Tab');
  await focused('.hamburger');
  await press('Shift+Tab');
  await focused('#mobile-nav a:last-child');
  await press('Escape');
  await focused('.hamburger');
  await el('.lang-select').focus();
  await press('ArrowDown');
  await focused('[role=menuitemradio][lang=fi]');
  await press('ArrowUp');
  await focused('[role=menuitemradio][lang=uk]');
  await press('Home');
  await press('ArrowDown');
  await focused('[role=menuitemradio][lang=en]');
  await press('Escape');
  await focused('.lang-select');
  await press('ArrowUp');
  await focused('[role=menuitemradio][lang=uk]');
  await press('Enter');
  await page.waitForURL(host + '/uk/');
  await el('.lang-select').click();
  await el('[role=menuitemradio][lang=ru]').click();
  await page.waitForURL(host + '/ru/');
  await burger.click();
  await el('#mobile-nav a[href$="' + checkPath + '"]').click();
  await page.waitForURL(host + '/ru' + checkPath);
  await el('.check-choose-files').waitFor();
  assert(!await el('#mobile-nav').isVisible());
  console.log('keyboard boundaries, language list, direct check link OK');
}

async function navigation(locale) {
  const prefix = locale === 'fi' ? '' : '/' + locale;
  await visit(prefix + '/hinnasto');
  for (const width of [320,390,760,768,1024,1180,1181,1200,1280,1366,1440]) {
    await setWidth(width);
    const mobile = await el('.hamburger').isVisible();
    if (mobile) await el('.hamburger').click();
    await el((mobile ? '#mobile-nav' : '.site-nav') + ' a[href="' + prefix + checkPath + '"]').waitFor();
    const flags = await page.evaluate(() => {
      const row = Array.from(document.querySelectorAll('.mast-row > *')).filter(e => e.clientWidth);
      const issues = [];
      for (let i=1;i<row.length;i++) {
        const gap=row[i].getBoundingClientRect().left-row[i-1].getBoundingClientRect().right;
        if (gap<10) issues.push('header gap ' + gap);
      }
      for (const node of document.querySelectorAll('.masthead a,.masthead button')) {
        const box = node.getBoundingClientRect();
        if (box.width && (node.scrollWidth>node.clientWidth+1 || box.right>innerWidth+1 || box.left<0)) issues.push(node.className);
      }
      return issues;
    });
    assert.equal(flags.length, 0, [locale,width,...flags].join(' '));
    if ([320,390,1181,1440].includes(width)) await snap(locale + '-nav-' + width);
    if (mobile) {
      await press('Escape');
      await el('#mobile-nav').waitFor({state:'detached'});
    }
  }
  console.log(locale, '11 widths OK');
}

try {
  page.setDefaultTimeout(30000);
  await contact(390);
  await contact(1366);
  await mobileKeys();
  for (const locale of ['ru','fi','en','uk','et']) await navigation(locale);
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
}
