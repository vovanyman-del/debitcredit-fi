// Run against the local production preview after npm run build.
// PORT=4173 node scripts/check-cover-controls.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173);
const screens = [[320,568], [390,844], [768,1024], [812,375], [1180,720], [1440,900]];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--disable-webgl'], // Measure the HTML controls separately from the GPU scene.
});
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  page.on('pageerror', error => errors.push(error.message));
  for (const locale of ['ru', 'fi', 'en', 'uk', 'et']) {
    await page.goto(origin + (locale === 'fi' ? '/' : '/' + locale));
    await page.waitForFunction(() => document.querySelector('.masthead')?.style.getPropertyValue('--reading'));
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of screens) {
      await page.setViewportSize({width, height});
      const result = await page.evaluate(async () => {
        const paint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const click = async (selector, index = 0) => {
          document.querySelectorAll(selector)[index].click();
          await paint();
        };
        const position = (selector, axis = 'top') => {
          const rect = document.querySelector(selector).getBoundingClientRect();
          return Math.round(axis === 'top' ? rect.top + scrollY : rect.left);
        };
        const tabs = [], docs = [], actions = [], rewind = [];
        await paint();
        for (let i = 0; i < 3; i++) {
          await click('.chapters button', i);
          tabs.push(position('.binding'));
        }
        await click('.pull-slip');
        for (let i = 0; i < 3; i++) {
          await click('.paper-choice button', i);
          for (let phase = 0; phase < 3; phase++) {
            if (phase) await click('.story-actions .pill');
            if (Number(document.querySelector('.folio-hero').dataset.step) !== phase) throw Error('Wrong document step');
            tabs.push(position('.binding'));
            docs.push(position('.paper-choice'));
            actions.push(position('.story-actions'));
            rewind.push(position('.rewind', 'left'));
          }
        }
        await click('.close-story');
        tabs.push(position('.binding'));
        const range = a => Math.max(...a) - Math.min(...a);
        return [tabs, docs, actions, rewind].map(range);
      });
      console.log(locale, width, 'tabs / documents / actions / rewind, px', ...result);
      if (result.some(delta => delta > 1)) errors.push({locale, width, result});
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
