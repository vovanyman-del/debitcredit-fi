// DESK=/tmp/desk node scripts/desk/still.mjs — photograph the first desk with its leaves, as the page draws them.
// Needs a build that holds the pictures of pack.py, and npm run preview; run pack.py once more afterwards.
import { chromium } from 'playwright';
import { join, resolve } from 'node:path';

const desk = resolve(process.env.DESK ?? 'desk-render');
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1200 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.route('**/plate.png', route => route.fulfill({ path: join(desk, 'plate.png') }));
  await page.goto('http://127.0.0.1:' + (process.env.PORT ?? 4173) + '/');
  // Once round, so that the leaves are drawn and the first document lies open again.
  await page.locator('.leaf-next').focus();
  await page.keyboard.press('Enter');
  await page.locator('canvas.scene[data-ready]').waitFor({ timeout: 50000 });
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => Number(document.querySelector('canvas.scene').dataset.leaf) === 0);
  await page.addStyleTag({ content: `.book-plate{position:fixed!important;inset:0!important;width:1920px!important;height:1200px!important;transform:none!important;transition:none!important;z-index:9999}
    .book-plate .still{content:url(/images/desk/plate.png)} .book-plate>.scene[data-ready]{background:none}` });
  await page.evaluate(() => document.body.replaceChildren(document.querySelector('.book-plate')));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: join(desk, 'home.png') });
} finally { await browser.close(); }
