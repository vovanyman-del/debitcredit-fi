// Run after npm run preview. Reaches for the document on every desk: mouse, keyboard, touch, reduced motion.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const origin = process.env.HOST ?? 'http://127.0.0.1:' + (process.env.PORT ?? 4173);
const pages = {
  palvelut: 2, hinnasto: 1, vaavo: 0, meista: 4, yhteystiedot: 1, 'vaihda-tilitoimistoa': 2, yrittajaksi: 1,
  'nain-toimimme': 5, 'toiminimen-verolaskuri': 5, kayttoehdot: 4, tietosuoja: 3, 'ei-ole': 0,
};
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH, args: ['--disable-webgl'] } : { channel: 'chrome', args: ['--disable-webgl'] });
const lifted = (page, test) => page.waitForFunction(test => {
  const at = Number(document.querySelector('.desk-plate>canvas')?.dataset.lift ?? 0);
  return test === 'up' ? at > .97 : at < .03;
}, test, { timeout: 9000 });
// A point of the sheet that is neither under the words nor under another sheet.
const reach = page => page.evaluate(() => {
  const el = document.querySelector('.desk-sheet[data-lifts]'), box = el.getBoundingClientRect();
  const points = [];
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) points.push([box.x + box.width * i / 12, box.y + box.height * j / 12]);
  const free = points.filter(([x, y]) => document.elementFromPoint(x, y) === el);
  return free.length ? free[Math.floor(free.length / 2)] : null;
});
const dialog = page => page.locator('dialog.print-view[open] .proof[data-kind]');

async function check(slug, kind, mode) {
  const touch = mode === 'touch';
  const page = await browser.newPage({ viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    isMobile: touch, hasTouch: touch, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(origin + '/ru/' + slug, { waitUntil: 'load' });
    await page.locator('.desk img').evaluate(img => img.decode());
    await page.waitForTimeout(900);
    const at = await reach(page);
    assert(at, 'the sheet is covered');
    if (mode === 'mouse') {
      await page.mouse.move(...at);
      await lifted(page, 'up');
      assert.equal(await dialog(page).count(), 0, 'hover opened the document');
      await page.mouse.move(40, 300);
      await lifted(page, 'down');
      await page.mouse.click(...at);
    } else if (mode === 'keyboard') {
      await page.keyboard.press('Tab');
      await page.locator('.desk-sheet[data-lifts]').focus();
      await lifted(page, 'up');
      await page.keyboard.press('Enter');
    } else if (touch) await page.touchscreen.tap(...at);
    else await page.mouse.click(...at);
    await dialog(page).waitFor({ timeout: 6000 });
    assert.equal(Number(await dialog(page).getAttribute('data-kind')), kind);
    if (mode === 'reduced') assert.equal(await page.locator('.desk-plate>canvas').getAttribute('data-lift'), null);
    await page.keyboard.press('Escape');
    await dialog(page).waitFor({ state: 'hidden' });
    if (touch) await lifted(page, 'down');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow');
    assert.deepEqual(errors, []);
  } catch (error) { throw new Error(slug + ' / ' + mode + ': ' + error.message, { cause: error }); }
  finally { await page.close(); }
}

try {
  const jobs = Object.entries(pages).flatMap(([slug, kind]) => ['mouse', 'keyboard', 'touch', 'reduced'].map(mode => [slug, kind, mode]));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await check(...job); }));
  // Articles share an open book. Its page turns, but nothing opens.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(origin + '/ru/opas/kirjanpidon-hinta', { waitUntil: 'load' });
  await page.waitForTimeout(900);
  const leaf = await page.locator('span.desk-sheet').boundingBox();
  await page.mouse.move(leaf.x + leaf.width * .6, leaf.y + leaf.height * .5);
  await lifted(page, 'up');
  console.log('desks OK:', Object.keys(pages).length + 1);
} finally { await browser.close(); }
