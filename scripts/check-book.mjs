// The book on the first desk: it turns by itself, under the cursor, by drag and by key, and opens.
// CHROME_PATH=… node scripts/check-book.mjs   (npm run build and npm run preview first)
import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';

const url = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173) + '/ru';
const browser = process.env.WEBKIT_PATH ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH })
  : await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const errors = [];

async function open(options) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(20000);
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('.still')?.naturalWidth > 0);
  return page;
}
const leaf = page => page.locator('canvas.scene').evaluate(el => Number(el.dataset.leaf ?? 0));
const face = (page, kind) => page.locator('.folio-hero[data-face="' + kind + '"]').waitFor();
async function settled(page) {
  // The same whole leaf, read five times in a row.
  for (let same = 0, before = NaN, tries = 0; same < 5; tries++) {
    assert(tries < 200, 'The book never comes to rest');
    const now = await leaf(page);
    same = now === before && Number.isInteger(now) ? same + 1 : 0;
    before = now;
    await page.waitForTimeout(60);
  }
}
const ink = page => page.locator('canvas.scene').evaluate(el => {
  const { data } = el.getContext('2d').getImageData(el.width * .2, el.height * .3, el.width * .3, el.height * .3);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum = (sum * 31 + data[i]) % 1000003;
  return sum;
});

async function mouse() {
  const page = await open({ viewport: { width: 1440, height: 900 } });
  await page.locator('.play-state').waitFor();
  await page.waitForFunction(() => { const at = Number(document.querySelector('canvas.scene').dataset.leaf); return at < -1 && at > -5; });
  await settled(page);
  assert.equal(await leaf(page), 0, 'The greeting ends on the first document');
  const box = await page.locator('.book-hold').boundingBox();
  const at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
  const pages = [await ink(page)];
  // The standing leaves follow the cursor to the left and back again.
  await page.mouse.move(...at(.86, .5));
  await page.mouse.move(...at(.71, .5), { steps: 12 });
  await face(page, 1);
  await page.mouse.move(...at(.3, .5));
  await settled(page);
  pages.push(await ink(page));
  assert.notEqual(pages[0], pages[1], 'A new document lies open');
  assert.equal(await page.locator('.paper-story').count(), 0, 'Hover must not open the document');
  // A drag turns, a click opens the document that lies there.
  await page.mouse.down();
  await page.mouse.move(...at(.02, .5), { steps: 10 });
  await page.mouse.up();
  await face(page, 2);
  await page.mouse.click(...at(.42, .5));
  await page.locator('.folio-hero[data-face="2"][data-step="0"] .paper-story').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('.folio-hero[data-step="-1"]').waitFor();
  await settled(page);
  // Off the book the desk is only a desk.
  await page.mouse.click(box.x + box.width * .1, box.y + box.height * .2);
  await page.waitForTimeout(150);
  assert.equal(await page.locator('.paper-story').count(), 0, 'The desk itself opens nothing');
  // Once round, by key, the same pictures return.
  await page.locator('.leaf-next').focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await face(page, 0);
  await settled(page);
  assert.equal(await ink(page), pages[0], 'The book closes its circle');
  // Paused, it keeps still.
  await page.locator('.play-state').click();
  await page.evaluate(() => document.activeElement.blur());
  const still = await leaf(page);
  await page.mouse.move(...at(.9, .5));
  await page.mouse.move(...at(.7, .5), { steps: 6 });
  await page.mouse.move(20, 300);
  await page.waitForTimeout(5600);
  assert.equal(await leaf(page), still, 'Paused book moved');
  await page.locator('.play-state').click();
  await page.evaluate(() => document.activeElement.blur());
  await page.mouse.move(20, 320);
  await page.waitForFunction(from => Number(document.querySelector('canvas.scene').dataset.leaf) > from + .9, still);
  console.log('mouse, keys, pause and idle turning OK');
}
async function touch() {
  const page = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.locator('.play-state').waitFor();
  await settled(page);
  const box = await page.locator('.book-hold').boundingBox();
  await page.touchscreen.tap(box.x + box.width * .4, box.y + box.height * .5);
  await page.locator('.folio-hero[data-step="0"] .paper-story').waitFor();
  console.log('touch OK');
}
async function reduced() {
  const page = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  let frames = 0;
  page.on('request', request => { if (/desk\/home\//.test(request.url())) frames++; });
  await page.waitForTimeout(1500);
  assert.equal(frames, 0, 'Moving pictures fetched against the wish of the reader');
  await page.locator('.leaf-next').focus();
  await page.keyboard.press('Enter');
  await face(page, 1);
  await page.waitForFunction(() => Number(document.querySelector('canvas.scene').dataset.leaf) === 1);
  assert(frames <= 1);
  console.log('reduced motion OK');
}
try {
  await mouse();
  await touch();
  await reduced();
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
