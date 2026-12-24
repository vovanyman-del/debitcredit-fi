// Run on a local static build, after npm run preview. Optional --shots saves review PNGs.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, webkit } from 'playwright';

const host = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173);
const dir = '../DebitCredit-2027-shots';
const save = process.argv.includes('--shots');
if (save) mkdirSync(dir, {recursive:true});
const browser = process.env.WEBKIT_PATH
  ? await webkit.launch({executablePath:process.env.WEBKIT_PATH})
  : await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'});
const faults = [];
async function review(locale, width, height) {
  const page = await browser.newPage({ viewport:{width,height}, isMobile:width<600, hasTouch:width<600 });
  const here = locale === 'fi' ? '' : '/' + locale;
  const tag = locale + '-' + width;
  const get = selector => page.locator(selector);
  page.setDefaultTimeout(11000);
  page.on('pageerror', e => faults.push([tag,e.message.slice(0,200)]));
  page.on('request', r => { if (r.method() === 'POST') faults.push([tag,r.method(),r.url()]); });
  async function visit(slug, selector) {
    await page.goto(host + here + slug);
    await get(selector).first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
    assert.equal(await get('h1').count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth+1 && innerWidth <= window.screen.width+1));
  }
  async function shot(key) {
    if (!save) return;
    await page.waitForTimeout(1020);
    await page.screenshot({path:dir+'/'+tag+'-'+key+'.png'});
  }
  async function source(id) {
    await get('#contact-form').waitFor();
    assert.equal(await get('#contact-form input[name=source]').inputValue(),id);
    assert.ok(await get('#contact-form [type=submit]').isDisabled());
  }
  try {
    await page.clock.setFixedTime(new Date('2027-01-31T21:59:58Z'));
    await visit('/', '.offer-more');
    // The local reader is not a dependency of the home page.
    assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name)
      .filter(s=>/\/(?:xlsx-|pdf[.-]|sql-wasm|CheckPage-|upload-reader-)/i.test(s))),[]);
    await shot('home');
    const offer = get('.offer-more');
    await offer.click();
    await get('.first-month[open]').waitFor();
    await shot('offer');
    await page.keyboard.press('Escape');
    await get('.first-month').waitFor({state:'hidden'});
    await offer.click();
    await get('.first-month a').click();
    await source('gift');
    await visit('/hinnasto', '#price');
    await shot('prices');
    await get('#price-oy').check();
    await get('#price-payments-number').fill('35');
    await get('#price-payroll-number').fill('2');
    await get('#price-payroll-number').blur();
    await get('#price[data-plan=basic]').waitFor();
    assert.match(await get('.pf-amount output').innerText(),/145[.,]90/);
    await get(width<600?'.pf-summary':'.pf-layout').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await shot('estimate');
    await get('.pf-contact').click();
    await source('hinnasto');
    assert.match(await get('#contact-message').inputValue(),/145[.,]90/);
    await visit('/kirjanpidon-tarkistus','.check-choose-files');
    await shot('check');
    await get('.check-example-link').click();
    await get('.check-page-example[open]').waitFor();
    await shot('example');
    const book = get('.check-page-example .report-book');
    await book.locator('.rb-light').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await shot('sections');
    for (const i of [1,3,5,0]) {
      await book.locator('.rb-tab').nth(i).click();
      assert.equal(await book.locator('.rb-choices button').nth(i).getAttribute('aria-pressed'),'true');
      assert.equal(await book.locator('.rb-sheet strong').innerText(),'0'+(i+1));
    }
    // This one opens a new tab, so that the finished report stays open.
    await page.goto(host + await get('a[href*="source=tarkistus"]').last().getAttribute('href'));
    await source('tarkistus');
    await page.clock.setFixedTime(new Date('2027-01-31T22:00:00Z'));
    await visit('/','.dc-book');
    await get('.offer-more').waitFor({state:'detached'});
    const offsets = await page.evaluate(async () => {
      const book = document.querySelector('.dc-book');
      const desk = book.querySelector('.dc-folder-desk');
      const values = [];
      const measure = () => {
        const {x,y,width,height} = desk.getBoundingClientRect();
        values.push([x,y,width,height]);
      };
      book.scrollIntoView({block:'center',behavior:'instant'});
      for(let n=0;n<16;n++){
        await new Promise(resolve=>setTimeout(resolve,65));
        if (n===3 || n===9) window.scrollBy({top:n===3?40:-40,behavior:'instant'});
        if (n<3 || n>=9) measure();
      }
      for(const button of book.querySelectorAll('button')){
        button.click();
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        measure();
        const body = book.querySelector('.dc-folder-packet-body');
        if (body.scrollHeight>body.clientHeight+1) throw Error('Clipped service book page');
      }
      return values[0].map((_,i)=>Math.max(...values.map(v=>v[i]))-Math.min(...values.map(v=>v[i])));
    });
    console.log(tag, 'book drift', offsets, 'px');
    assert.ok(offsets.every(n=>n<1.1),'Book movement above 1px');
    await shot('book');
  } finally {
    await page.close();
  }
}
try {
  for (const locale of ['ru','fi']) {
    await review(locale,1440,900);
    await review(locale,390,844);
  }
  assert.deepEqual(faults,[]);
  console.log('Checked gift deadline, source handoffs, book, layout and lazy loading.');
} finally {
  await browser.close();
}
