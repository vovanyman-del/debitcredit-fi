import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const browser = process.env.WEBKIT_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH })
  : await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
const origin = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173);
const portable = pathToFileURL(resolve('../DebitCredit-Leaves.html')).href;
const errors = [];

async function checkDocuments(prefix, width, height, file, reduce) {
  const mobile = width < 600;
  const narrow = width <= 760 || width <= height;
  const label = [prefix || 'fi', width, file ? 'file' : 'site', reduce ? 'reduced' : 'motion'].join(' ');
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(30000);
  page.on('pageerror', error => errors.push(label + ' ' + error.message));
  page.on('request', request => { if (request.method() === 'POST') errors.push(label + ' unexpected POST'); });
  await page.route('**/_vercel/insights/script.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }));
  const el = selector => page.locator(selector);
  const scene = el('.folio-art canvas.scene');
  const face = (kind, phase = -1) =>
    el('.folio-hero[data-face="' + kind + '"][data-step="' + phase + '"]').waitFor();
  const amount = [/86[.,]00/, /148[.,]00/, /[-−].*234[.,]00/];
  const target = [
    'nain-toimimme?example=receipt#documents',
    'nain-toimimme?example=invoice#documents',
    'nain-toimimme#payments',
  ];

  async function press(selector, key = 'Enter') {
    // The cover keeps its keyboard controls off the artwork until focused.
    const control = el(selector);
    await control.focus();
    await control.press(key);
  }

  async function checkStep(kind, phase) {
    await face(kind, phase);
    await el('.paper-story').waitFor();
    assert.equal(await el('.paper-choice button').count(), 6);
    assert.equal(await el('.paper-choice button').nth(kind).getAttribute('aria-pressed'), 'true');
    const total = await el('.paper-total').innerText();
    assert.match(total, amount[kind]);
    if (kind !== 2 && phase !== 2) {
      assert(total.includes(kind === 1 && phase === 1 ? '28.10.2026' : '14.10.2026'), total);
    }
    const copy = await el('.paper-body p').innerText();
    assert(copy.trim().length > 0);
    if (kind === 2 && phase === 2) assert.match(copy, /Vaavo/);
    if (phase === 2) {
      const link = await el('.story-actions a').getAttribute('href');
      assert(link.endsWith(prefix + '/' + target[kind]), link);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow');
    if (narrow) {
      // Read both boxes in the same frame, including during a return scroll.
      const offset = await page.evaluate(() => {
        const rail = document.querySelector('.story-caption').getBoundingClientRect();
        const stage = document.querySelector('.folio-art').getBoundingClientRect();
        return (rail.y - stage.y) / stage.height;
      });
      assert(offset > .435, 'Mobile overlap at ' + kind + '/' + phase + ' (' + offset + ')');
    }
    return copy;
  }

  async function advance(kind, phase) {
    await el('.story-actions button.pill').click();
    return checkStep(kind, phase);
  }

  async function escape(kind) {
    await page.keyboard.press('Escape');
    await face(kind);
    await el('.paper-story').waitFor({ state: 'detached' });
    await el('.pull-slip:focus').waitFor({ state: 'attached' });
  }

  async function follow(kind) {
    await el('.story-actions a').click();
    await page.waitForURL(url => url.href.endsWith(prefix + '/' + target[kind]));
    if (kind === 2) await el('#payments').waitFor();
    else await el('.case-sheet[data-document="' + kind + '"]').waitFor();
    await page.goBack();
    await el('.folio-hero').waitFor();
  }

  try {
    await page.goto(file ? portable : origin + prefix);
    await el('.pull-slip').waitFor({ state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(lang => document.documentElement.lang === lang, prefix.slice(1) || 'fi');
    const webgl = !reduce && await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    if (webgl) await el('.folio-art canvas.scene[data-rendered="true"]').waitFor();
    else {
      assert.equal(await scene.getAttribute('data-rendered'), null);
      await page.waitForFunction(() => document.querySelector('.folio-art .still')?.naturalWidth > 0);
    }
    await face(0);
    // Hit the document itself, avoiding the navigation, copy and masked edges.
    const box = await scene.boundingBox();
    const x = box.x + box.width * .76;
    const y = box.y + box.height * (narrow ? .235 : .47);
    assert(await scene.evaluate((canvas, { x, y }) => document.elementFromPoint(x, y) === canvas, { x, y }),
      'Canvas is not hit-testable');
    await page.mouse.move(x, y);
    await page.mouse.down();
    // Tap immediately after release, even if the sheet is still turning.
    await page.mouse.move(x - Math.min(width * .25, 290), y, { steps: 10 });
    await page.mouse.up();
    await face(1);
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    // The live stack opens the very sheet under the cursor, of any kind.
    await el('.paper-story').waitFor();
    if (webgl) await el('.paper-choice button').nth(1).click();
    await checkStep(1, 0);
    assert.equal(await el('dialog.print-view[open]').count(), 0, 'First tap should open only the story');
    const expand = el('.inspect-print');
    if (mobile) await expand.tap();
    else await expand.click();
    const sheet = el('dialog.print-view[open] .proof');
    await sheet.waitFor();
    assert.equal(await sheet.locator('canvas').evaluate(canvas => canvas.height), 2176);
    await sheet.click();
    assert.equal(await sheet.getAttribute('aria-pressed'), 'true');
    if (mobile) await el('.print-close').tap();
    else await page.keyboard.press('Escape');
    await el('dialog.print-view').waitFor({state:'hidden'});
    await checkStep(1, 0);
    await escape(1);

    await press('.leaf-next');
    await face(2);
    await press('.leaf-prev');
    await face(1);
    await press('.pull-slip', 'ArrowLeft');
    await face(0);
    await press('.pull-slip');
    await checkStep(0, 0);
    await advance(0, 1);
    await el('.rewind').click();
    await checkStep(0, 0);
    await el('.paper-choice button').nth(1).click();
    await checkStep(1, 0);
    await advance(1, 1);
    await advance(1, 2);
    await escape(1);

    // The payslip, the agreement and the VAT calculation have a single page.
    await press('.pull-slip');
    await el('.paper-story').waitFor();
    for (const [kind, total, path] of [[3, /2.?124[.,]30/, '/palvelut#payroll'], [4, /1\.10\.2026/, '/hinnasto'], [5, /1.?700[.,]00/, '/palvelut#tax']]) {
      await el('.paper-choice button').nth(kind).click();
      await face(kind, 0);
      assert.match(await el('.paper-total').innerText(), total);
      assert((await el('.story-actions a').getAttribute('href')).endsWith(prefix + path));
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow');
    }
    await escape(5);

    await el('.chapters button').nth(0).click();
    await face(0);
    await el('.chapters button').nth(1).click();
    await face(1);
    await press('.pull-slip');
    await checkStep(1, 0);
    await advance(1, 1);
    await advance(1, 2);
    await follow(1);

    await el('.chapters button').nth(2).click();
    await face(2);
    await press('.pull-slip');
    const statement = [await checkStep(2, 0), await advance(2, 1), await advance(2, 2)];
    assert.equal(new Set(statement).size, 3, 'Missing statement explanation');
    await follow(2);

    await el('.chapters button').nth(0).click();
    await face(0);
    await press('.pull-slip');
    await checkStep(0, 0);
    await advance(0, 1);
    await advance(0, 2);
    await follow(0);

    await el('.dc-folder-sections').waitFor();
    for (const i of [1, 3, 2, 4, 0]) {
      const tab = el('.dc-folder-sections button').nth(i);
      if (mobile) {
        await tab.evaluate(button => button.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await tab.tap();
      } else await tab.click();
      await el('.directory details').nth(i).locator('div').waitFor();
      assert.equal(await el('.directory details[open]').count(), 1);
      assert.equal(await el('.dc-folder-packet-title').textContent(),
        await el('.dc-folder-sections button').nth(i).getAttribute('title'));
    }
    console.log(label, 'drag, document controls, three stories and service book passed.');
  } catch (error) {
    console.error(label, page.url());
    throw error;
  } finally { await page.close(); }
}

try {
  for (const scenario of [
    ['/ru', 1440, 900, false, false],
    ['/ru', 390, 844, true, false],
    ['/en', 412, 915, false, false],
    ['', 320, 640, false, true],
    ['/uk', 360, 800, false, true],
    ['/en', 768, 1024, false, true],
    ['/et', 1024, 768, false, true],
  ]) await checkDocuments(...scenario);
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
