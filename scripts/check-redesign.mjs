// Run npm run build and npm run preview first. Optional argument: an older build's dist/
// for route, copy, video and link comparisons. Uses only the local static preview.
// CHROME_CHANNEL=chrome node scripts/check-redesign.mjs /tmp/dc3d-baseline-H6oMMo/dist
import { chromium, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const previous = process.argv[2];
const origin = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173);
const load = async path => {
  const response = await fetch(origin + path);
  assert(response.ok, path + ' returned ' + response.status);
  return response.text();
};
const pathsOf = xml => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname).sort();
const paths = pathsOf(await load('/sitemap.xml'));
assert(paths.length > 0 && paths.length === new Set(paths).size, 'Empty or duplicate sitemap');
// The former accounting-firms page is now a client guide to our bookkeeping service.
const currentPath = href => href.replace(/\/tilitoimistoille(?=$|[/?#])/, '/nain-toimimme');
const formerPaths = new Map();
if (previous) {
  const old = pathsOf(readFileSync(join(previous, 'sitemap.xml'), 'utf8'));
  const expected = new Set(old.map(currentPath));
  for (const prefix of ['', '/en', '/ru', '/et', '/uk']) expected.add(prefix + '/kirjanpidon-tarkistus');
  assert.deepEqual(paths, [...expected].sort(), 'Sitemap changed');
  for (const path of old) formerPaths.set(currentPath(path), path);
}
for (const prefix of ['', '/en', '/ru', '/et', '/uk']) {
  assert(paths.includes(prefix + '/kirjanpidon-tarkistus'), 'Missing check page ' + prefix);
  const dest = prefix + '/nain-toimimme';
  assert(paths.includes(dest), 'Missing client guide ' + dest);
  const old = await fetch(origin + prefix + '/tilitoimistoille?from=bookmark', { redirect: 'manual' });
  assert.equal(old.status, 308);
  assert.equal(old.headers.get('location'), dest + '?from=bookmark');
}
const browser = process.env.WEBKIT_PATH
  ? await webkit.launch({ executablePath: process.env.WEBKIT_PATH })
  : await chromium.launch({ channel: process.env.CHROME_CHANNEL });
const failures = [];
const changes = [];
const links = new Set();
const films = new Set();
const formerFilms = new Set();
const ids = new Map();
const anchors = new Set();
const widths = [1440, 390, 320, 768, 1024];

function check(condition, message) {
  if (!condition) failures.push(message);
}

async function newPage(width, reducedMotion = 'reduce') {
  const page = await browser.newPage({
    viewport: { width, height: 900 }, reducedMotion, isMobile: width < 600, hasTouch: width < 600,
  });
  page.on('pageerror', e => failures.push(page.url() + ' ' + e.message));
  page.on('console', m => {
    if (m.type() === 'error') failures.push(page.url() + ' ' + m.text());
  });
  // The host injects analytics in production only. Don't send test traffic there.
  await page.route('**/_vercel/insights/script.js', r => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.route('**/api/**', route => {
    failures.push('Unexpected request to ' + route.request().url());
    return route.abort();
  });
  page.setDefaultTimeout(12000);
  page.setDefaultNavigationTimeout(30000);
  return page;
}

// Inspect static HTML too, so missing prerendered content can't go unnoticed after hydration.
function snapshot(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const strings = [];
  const nodes = doc.createTreeWalker(doc.querySelector('main'), NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    if (nodes.currentNode.parentElement?.closest("style,script")) continue;
    const text = nodes.currentNode.textContent.replace(/\s+/gu, ' ').trim();
    if (text) strings.push(text);
  }
  return {
    lang: doc.documentElement.lang,
    title: doc.title,
    metadata: [...doc.querySelectorAll('meta[name=description],meta[property="og:description"],script[type="application/ld+json"]')]
      .map(e => e.content || e.textContent).join(' '),
    heroRates: doc.querySelector('.hero-rates')?.textContent,
    canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    translations: [...doc.querySelectorAll('link[hreflang]')].map(e => e.getAttribute('href')).sort(),
    headings: [...doc.querySelectorAll('main h1')].map(h => h.textContent.trim()),
    links: [...new Set([...doc.links].map(a => a.getAttribute('href')))],
    ids: [...doc.querySelectorAll('[id]')].map(e => e.id),
    films: [...doc.querySelectorAll('video source, video[src]')].map(e => e.getAttribute('src')),
    // Guide content and FAQs are independent of calls to action and related links.
    article: [...doc.querySelectorAll('main article > :is(h2,h3,p,ul,ol), main article dl')]
      .map(e => e.textContent.replace(/\s+/gu, ' ').trim()).join('\n'),
    development: doc.querySelector('[aria-labelledby="vaavo-partner"]')?.textContent.replace(/\s+/gu, ' ') || '',
    strings,
  };
}

// The Vaavo film picker now lists one overview and three short guides.
const filmPickerLabels = new Map([
  [
    "Kolme lyhyttä videota — valitse sinua kiinnostava aihe.",
    "Katso esittely tai valitse yksi kolmesta lyhyestä ohjeesta."
  ],
  [
    "Три коротких ролика — выберите свою задачу.",
    "Посмотрите обзор или выберите один из трёх коротких роликов."
  ],
  [
    "Three short videos — choose the task you have in mind.",
    "Watch the overview or choose one of three short guides."
  ],
  [
    "Три короткі ролики — виберіть своє завдання.",
    "Перегляньте огляд або виберіть одне з трьох коротких відео."
  ],
  [
    "Kolm lühikest videot — vali endale oluline teema.",
    "Vaata tutvustust või vali üks kolmest lühijuhendist."
  ]
]);

function revisedText(path, value) {
  return path.endsWith('/vaavo') ? filmPickerLabels.get(value) ?? value : value;
}

async function audit(page, path) {
  const response = await page.goto(origin + path);
  assert(response.ok(), path);
  const current = await page.evaluate(snapshot, await response.text());
  const pricingGuide = /\/opas\/(kirjanpidon-hinta|venajankielinen-tilitoimisto)$/.test(path);
  const published = [current.title, current.metadata, ...current.strings].join(' ');
  check(!/\b(?:Mini|Maxi)\b|\b(?:34[.,]90|544[.,]50)\b/.test(published), path + ' outdated prices or plan');
  const lang = /^\/(en|ru|et|uk)(?:\/|$)/.exec(path)?.[1] ?? 'fi';
  const home = /^\/(?:(?:en|ru|et|uk)\/?)?$/.test(path);
  check(current.lang === lang && current.title, path + ' language/title');
  check(current.headings.length === 1 && current.headings[0], path + ' H1');
  check(current.canonical === 'https://debitcredit.fi' + path && current.translations.length === 6, path + ' canonical/hreflang');
  ids.set(path, new Set(current.ids));
  for (const href of current.links) {
    const url = new URL(href, origin + path);
    if (url.origin !== origin && url.origin !== 'https://debitcredit.fi') continue;
    const target = url.pathname.replace(/\/$/, '') || '/';
    links.add(target);
    check(paths.includes(target), path + ' broken link ' + href);
    if (url.hash) anchors.add(target + url.hash);
  }
  for (const film of current.films) {
    films.add(film);
    check(film.includes('-' + lang + '-'), path + ' wrong language ' + film);
  }
  if (home) {
    check(current.ids.includes('price'), path + ' missing price section');
    assert.deepEqual(amounts(current.heroRates || ''), [3990, 5990], path + ' initial prices');
    await page.locator('.folio-hero').waitFor();
    await page.waitForFunction(() => [...document.querySelectorAll('.folio-hero img')].some(img =>
      img.complete && img.naturalWidth && img.getBoundingClientRect().width > 0 &&
      getComputedStyle(img).visibility !== 'hidden' && getComputedStyle(img).opacity !== '0'));
    check(!await page.locator('.folio-hero canvas[data-rendered="true"]').count(), path + ' motion enabled with reduced motion');
  } else if (path.endsWith('/kirjanpidon-tarkistus')) {
    check(await page.locator('main input[type=file]').count() > 0, path + ' upload missing');
    check(await page.locator('main .check-page-example').count() === 1, path + ' example missing');
  } else if (path.endsWith('/vaavo')) {
    check(new Set(current.films).size === 4, path + ' expected four Vaavo films');
  } else if (path.endsWith('/nain-toimimme')) {
    check(await page.locator('main ol li h2').count() >= 4, path + ' service overview');
  }
  if (previous && formerPaths.has(path)) {
    const formerPath = formerPaths.get(path);
    const old = await page.evaluate(snapshot, readFileSync(join(previous, formerPath, 'index.html'), 'utf8'));
    for (const href of old.links) {
      if (current.links.includes(currentPath(href))) continue;
      // The guide index still has to link to every article, even if the front page rotates its selection.
      const featured = home && href.includes('/opas/');
      const replacedContact = path.endsWith('/hinnasto') && href.includes('/yhteystiedot') &&
        current.links.some(link => link.includes('/yhteystiedot?') && link.includes('source=hinnasto'));
      (featured || replacedContact ? changes : failures).push(path + ' missing link ' + href);
    }
    for (const film of old.films) {
      formerFilms.add(film);
      if (!home) check(current.films.includes(film), path + ' missing film ' + film);
    }
    if (path.includes('/opas/') && !pricingGuide) {
      check(!!current.article && current.article === revisedText(path, old.article), path + ' guide content changed');
    }
    check(current.translations.join() === old.translations.map(currentPath).sort().join(), path + ' hreflang changed');
    const text = current.strings.join(' ');
    const lost = old.strings.filter(s => !text.includes(s) && (s.length >= 35 || /\d,\d\d.*€/.test(s)));
    if (lost.length) {
      for (const value of lost) {
        const updated = revisedText(path, value);
        const revised = updated !== value && current.strings.includes(updated);
        const edited = home || formerPath !== path || revised || pricingGuide || path.endsWith('/hinnasto') ||
          (path.endsWith('/palvelut') && old.development.includes(value));
        (edited ? changes : failures).push(path + ' changed text: ' + value.slice(0, 70));
      }
    }
  }
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const report = await page.evaluate(async () => {
      await document.fonts.ready;
      const scroll = document.documentElement.scrollWidth;
      const visibleTitle = document.querySelector('main h1')?.getBoundingClientRect().height > 0;
      const outside = scroll > innerWidth + 1
        ? [...document.body.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > innerWidth + 1)
          .slice(0, 4).map(el => el.tagName + '.' + el.getAttribute('class')).join(' / ')
        : '';
      return { scroll, visibleTitle, outside };
    });
    check(report.visibleTitle, path + ' hidden H1 at ' + width);
    check(report.scroll <= width + 1, path + ' overflow ' + width + '→' + report.scroll + ' ' + report.outside);
  }
}

async function checkFolio(page, width) {
  const hero = page.locator('.folio-hero');
  await hero.waitFor();
  const supported = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  if (supported) {
    const canvas = hero.locator('canvas[data-rendered="true"]');
    await canvas.waitFor({ timeout: 15000 });
    check(await canvas.evaluate(el => el.width > 0 && el.height > 0 &&
      el.getContext('webgl2')?.isContextLost() === false), 'Invalid WebGL surface at ' + width);
  } else {
    await hero.locator('img').first().waitFor();
    check(await hero.locator('img').first().evaluate(img => img.naturalWidth > 0 &&
      getComputedStyle(img).opacity !== '0'), 'Missing static hero at ' + width);
    console.log('WebGL2 unavailable, checked static image at ' + width);
  }

  await checkAutomaticEstimate(page);
}

// Independent reference amounts in integer cents. The included volume is
// an allowance, not a threshold: every eligible package competes each month.
const catalogue = [
  { id: 'toiminimi', base: 3990, docs: 15, payroll: 0, extra: 164, extraPayroll: 1490 },
  { id: 'start', base: 5990, docs: 15, payroll: 0, extra: 250, extraPayroll: 2490 },
  { id: 'basic', base: 9350, docs: 20, payroll: 1, extra: 250, extraPayroll: 1490 },
  { id: 'medium', base: 16500, noPayroll: 13900, docs: 50, payroll: 2, extra: 212, extraPayroll: 1490 },
  { id: 'large', base: 29700, noPayroll: 23900, docs: 100, payroll: 4, extra: 206, extraPayroll: 1490 },
];
const serviceFees = [
  890, 890, 1090, 6500, 1490, 1090, 1090, 1090, 1090, 5500, 1640, 1640, 3840, 6500, 109,
  8250, 8690, 6500,
  8250, 19800, 6500,
  8690, 8690, 8690, 8690, 6500,
];
const onRequest = {
  fi: 'Tarjouksen mukaan', ru: 'По запросу', en: 'On request', et: 'Pakkumise alusel', uk: 'За запитом',
};
const examples = [
  ['tmi', 10, 0, 'toiminimi', 3990],
  ['tmi', 30, 1, 'toiminimi', 7940],
  ['oy', 10, 0, 'start', 5990],
  ['oy', 35, 2, 'basic', 14590],
  ['oy', 50, 0, 'medium', 13900],
  ['oy', 50, 2, 'medium', 16500],
  ['oy', 120, 3, 'medium', 32710],
  ['oy', 20, 1, 'basic', 9350, true],
  ['oy', 250, 0, 'custom', null],
];
const initial = ['oy', 20, 1, 'basic', 9350];

function amounts(text) {
  return [...text.matchAll(/€\s*\d+(?:,\d{3})*\.\d{2}|\d+(?:\s\d{3})*,\d{2}\s*€/g)]
    .map(match => Number(match[0].replace(/\D/g, '')));
}
function priceCents(text) {
  const [first] = amounts(text);
  assert.notEqual(first, undefined, 'Missing price in ' + text);
  return first;
}

function checkLink(href, lang, form, docs, payslips, plan, src, irregular = false) {
  const link = new URL(href, origin);
  assert.equal(link.origin, origin);
  assert.equal(link.pathname, (lang === 'fi' ? '' : '/' + lang) + '/yhteystiedot');
  assert.equal(link.hash, '#message');
  const selection = { plan, form, docs: String(docs), payslips: String(payslips), src };
  if (irregular) selection.irregular = '1';
  assert.deepEqual(Object.fromEntries(link.searchParams), { ...selection, aloitus: '1', source: 'hinnasto' }, href);
  return selection;
}

async function verifyEstimate(page, form, documents, payslips, plan, cents, irregular = false) {
  const values = await page.locator('#price.price-finder').evaluate(el => ({
    lang: document.documentElement.lang,
    form: el.querySelector('input[name="price-form"]:checked')?.value,
    irregular: el.querySelector('#price-irregular')?.checked,
    plan: el.dataset.plan,
    name: el.querySelector('.pf-tier strong')?.innerText.trim().toLowerCase(),
    included: el.querySelector('.pf-tier span')?.innerText,
    counts: ['payments', 'payroll'].map(field => {
      const selector = '#price-' + field;
      return [el.querySelector(selector).valueAsNumber, el.querySelector(selector + '-number').valueAsNumber];
    }),
    total: el.querySelector('.pf-summary output').innerText.trim(),
    rows: [...el.querySelectorAll('.pf-breakdown dd')].map(dd => dd.innerText),
    href: el.querySelector('.pf-contact').href,
    annual: document.querySelector('#annual-total')?.innerText.trim(),
  }));
  const label = [page.url(), form, documents + ' docs', payslips + ' payslips', irregular ? 'occasional' : 'regular'].join(' ');
  assert.equal(values.form, form, label);
  assert.equal(values.irregular, form === 'oy' && payslips > 0 ? irregular : undefined, label);
  assert.equal(values.plan, plan, label);
  assert.deepEqual(values.counts, [[documents, documents], [payslips, payslips]], label);
  const selection = checkLink(values.href, values.lang, form, documents, payslips, plan, 'hinnasto-calc', irregular);
  if (cents === null) {
    assert.equal(values.total, onRequest[values.lang], label);
    assert.equal(values.name, undefined, label);
    assert.deepEqual(values.rows, [], label);
    if (values.annual !== undefined) assert.equal(values.annual, values.total, label);
  } else {
    const row = catalogue.find(item => item.id === plan);
    assert.equal(values.name, plan, label);
    assert.equal(parseInt(values.included, 10), row.docs, label);
    assert.equal(priceCents(values.total), cents, label);
    const base = !payslips && row.noPayroll ? row.noPayroll : row.base;
    // Graduated (founder 13.12.2026): each document number pays its own tier's price.
    let docsCents = 0;
    for (let n = row.docs + 1; n <= documents; n += 1) docsCents += form === 'tmi' ? 164 : n <= 50 ? 250 : n <= 100 ? 212 : 206;
    const breakdown = [base, docsCents, Math.max(0, payslips - row.payroll) * row.extraPayroll];
    assert.deepEqual(values.rows.map(priceCents), breakdown, label);
    assert.equal(breakdown.reduce((sum, amount) => sum + amount, 0), cents, label);
  }
  return selection;
}

async function setEstimate(page, ...example) {
  const [form, docs, payslips, , , irregular = false] = example;
  const price = page.locator('#price.price-finder');
  await price.locator('#price-' + form).check();
  for (const [field, n] of [['payments', docs], ['payroll', payslips]]) {
    const input = price.locator('#price-' + field + '-number');
    await input.fill(String(n));
    await input.blur();
  }
  if (form === 'oy' && payslips) await price.locator('#price-irregular').setChecked(irregular);
  await verifyEstimate(page, ...example);
}

async function checkExamples(page, annual) {
  for (const example of examples) {
    await setEstimate(page, ...example);
    if (!annual) continue;
    const year = page.locator('#annual-total');
    if (example[0] === 'tmi' && example[1] === 10) {
      assert.equal(priceCents(await year.innerText()), 56130);
      await page.locator('#turnover-over').check();
      assert.equal(priceCents(await year.innerText()), 69605);
      await page.locator('#turnover-under').check();
    } else if (example[1] === 50) {
      assert.equal(priceCents(await year.innerText()), example[4] * 12 + 4 * 8690);
    }
  }
}

async function checkContactSelection(page, example) {
  const prior = page.url();
  const expected = await verifyEstimate(page, ...example);
  await page.locator('#price .pf-contact').click();
  await page.waitForURL(url => url.pathname === '/yhteystiedot' && url.hash === '#message');
  const raw = await page.locator('#contact-form input[name=selection]').inputValue();
  assert.deepEqual(Object.fromEntries(new URLSearchParams(raw)), expected);
  const draft = await page.locator('#contact-message').inputValue();
  const [, documents, payslips, plan, cents] = example;
  assert.match(draft, new RegExp('\\b' + documents + '\\b'));
  assert.match(draft, new RegExp('\\b' + payslips + '\\b'));
  if (cents === null) {
    assert(draft.includes(onRequest.fi) && !draft.includes('€'), draft);
  } else {
    assert(draft.toLowerCase().includes(plan), draft);
    assert.equal(priceCents(draft), cents, draft);
  }
  await page.goBack();
  await page.waitForURL(prior);
  await verifyEstimate(page, ...example);
}

async function checkAutomaticEstimate(page) {
  const price = page.locator('#price.price-finder');
  await price.scrollIntoViewIfNeeded();
  const button = field => price.locator('button[aria-controls="price-' + field + '-number"]');
  assert.equal(await price.locator('input[name="monthly-plan"]').count(), 0, 'Manual package selector');
  await verifyEstimate(page, ...initial);
  await button('payments').last().click();
  await verifyEstimate(page, 'oy', 21, 1, 'basic', 9600);
  await button('payroll').last().click();
  await verifyEstimate(page, 'oy', 21, 2, 'basic', 11090);
  await price.locator('#price-payroll').press('ArrowRight');
  await verifyEstimate(page, 'oy', 21, 3, 'basic', 12580);
  await button('payments').first().click();
  await verifyEstimate(page, 'oy', 20, 3, 'basic', 12330);
  await price.locator('.pf-reset').click();
  await verifyEstimate(page, ...initial);

  await checkExamples(page, false);
  await price.locator('.pf-full').click();
  await page.waitForURL(origin + '/hinnasto#compare');
  await page.locator('#compare .price-finder').waitFor();
  await verifyEstimate(page, ...examples.at(-1));
  await checkExamples(page, true);
  await checkContactSelection(page, examples.at(-1));

  // Edge conditions supplement the nine reference amounts on both pages.
  for (const example of [
    ['oy', 10, 1, 'start', 8480, true],
    ['oy', 10, 1, 'basic', 9350],
    ['oy', 51, 0, 'medium', 14112],
    ['oy', 100, 0, 'large', 23900],
    ['oy', 101, 4, 'large', 29906],
    ['oy', 200, 4, 'large', 50300],
    ['oy', 201, 9, 'custom', null],
    ['tmi', 201, 0, 'custom', null],
    ['oy', 999, 200, 'custom', null],
  ]) await setEstimate(page, ...example);
  const selected = ['oy', 35, 2, 'basic', 14590];
  await setEstimate(page, ...selected);
  await checkContactSelection(page, selected);
  await page.goBack();
  await page.waitForURL(origin + '/');
  await verifyEstimate(page, ...selected);
  await price.locator('.pf-full').click();
  await page.waitForURL(origin + '/hinnasto#compare');
  await checkCatalogue(page);
}

async function checkCatalogue(page) {
  await page.locator('#plan-details').waitFor();
  const lang = await page.locator('html').getAttribute('lang');
  const rows = page.locator('#plan-details .pc-row');
  assert.equal(await rows.count(), catalogue.length);
  for (const { id, base, noPayroll, extra, extraPayroll, docs, payroll } of catalogue) {
    const row = page.locator('#plan-details .pc-row#' + id);
    const summary = row.locator('summary');
    assert.equal(parseInt(await summary.locator('.pc-range').innerText(), 10), docs, id + ' docs');
    assert.deepEqual(amounts(await summary.locator('.pc-base').innerText()), noPayroll ? [base, noPayroll] : [base], id + ' base fee');
    const included = await summary.locator('.pc-payroll').innerText();
    assert.deepEqual(included.match(/\d+/g), [String(payroll)], id + ' included payroll');
    if (!await row.evaluate(el => el.open)) await summary.press('Enter');
    const details = row.locator('#pc-' + id);
    await details.waitFor();
    assert((await details.locator('ul').innerText()).includes(docs + ' '), id + ' contents');
    assert.deepEqual(amounts(await details.locator('.pc-extra').innerText()), [extra, extraPayroll], id + ' reference fee');
    const choose = details.locator('a.pc-choose');
    for (const n of noPayroll ? [0, payroll] : [payroll]) {
      if (noPayroll) await details.locator('input[value="' + (n ? 'payroll' : 'none') + '"]').check();
      checkLink(await choose.getAttribute('href'), lang, id === 'toiminimi' ? 'tmi' : 'oy', docs, n, id, 'hinnasto-card');
    }
    await verifyEstimate(page, 'oy', 35, 2, 'basic', 14590);
  }
  const docFees = await page.locator('#lisat dl dd').allInnerTexts();
  assert.equal(docFees.length, 5);
  assert.deepEqual(docFees.slice(0, 4).map(priceCents), [164, 250, 212, 206]);
  assert(!docFees[4].includes('€'));
  const otherFees = await page.locator('.pc-rates > div > span').allInnerTexts();
  assert.deepEqual(otherFees.map(priceCents), [1490, 49, 8690]);
}

async function checkVideo(page, width) {
  const videos = page.locator('main video');
  await videos.first().waitFor();
  check(await videos.count() === 4, 'Vaavo video player count at ' + width);
  const video = videos.first();
  await video.scrollIntoViewIfNeeded();
  const playable = await video.evaluate(el => {
    el.muted = true;
    return !!el.canPlayType('video/mp4; codecs="avc1.42E01E"');
  });
  if (!playable) {
    console.log('MP4 decoder unavailable, checked files only at ' + width);
    return;
  }
  await video.locator('..').getByRole('button').first().click();
  await page.waitForFunction(() => document.querySelector('main video').currentTime > 0, null, { timeout: 15000 });
  await video.evaluate(el => el.pause());
}

async function navigate(width) {
  const page = await newPage(width, 'no-preference');
  await page.goto(origin + '/');
  await checkFolio(page, width);
  const header = page.locator('.masthead');
  async function go(to) {
    const link = header.locator('a[href="' + to + '"]:visible').first();
    if (!await link.isVisible()) await header.locator('button[aria-controls="mobile-nav"]:visible').click();
    await link.click();
    await page.waitForURL(origin + to);
  }
  for (const [label, code] of [['Русский', 'ru'], ['English', 'en'], ['Eesti', 'et'], ['Українська', 'uk'], ['Suomi', 'fi']]) {
    await header.locator('button[aria-haspopup="menu"]:visible').first().click();
    await header.getByText(label, { exact: true }).last().click();
    await page.waitForURL(origin + (code === 'fi' ? '' : '/' + code) + '/hinnasto#compare');
    await page.waitForFunction(lang => document.documentElement.lang === lang, code);
    await page.locator('#suosittele').waitFor();
    await checkCatalogue(page);
    const accordions = page.locator('main button[aria-expanded]:has(+.pc-fold)');
    assert.equal(await accordions.count(), 14);
    assert.equal(await page.locator('#faq .pc-fold').count(), 10);
    for (const trigger of await accordions.all()) {
      if (await trigger.getAttribute('aria-expanded') === 'false') await trigger.click();
    }
    const services = await page.locator('.pc-fold[aria-hidden="false"] .tabular-nums').allInnerTexts();
    assert.deepEqual(services.map(priceCents), serviceFees, 'Additional service prices at ' + code + ' ' + width);
    const prices = await page.locator('main').innerText();
    assert.equal(await page.locator('#faq .pc-fold[aria-hidden="false"]').count(), 10);
    check(!/\{[A-Za-z]+\}/.test(prices), 'Unresolved price labels at ' + code + ' ' + width);
    if (code === 'ru') check(!/\bALV\b/i.test(prices), 'Russian VAT label at ' + width);
  }
  await go('/opas');
  const search = page.locator('main input[type=search]');
  const articles = page.locator('main a[href^="/opas/"]');
  await search.waitFor();
  const total = await articles.count();
  check(total === paths.filter(p => p.startsWith('/opas/')).length, 'Guide hub incompleteness');
  await search.fill('nothing-matches-this-391749');
  check(await articles.count() === 0, 'Guide search failed to filter');
  await search.fill('YEL');
  check(await articles.count() > 0 && await articles.count() < total, 'Guide search for YEL');
  await search.clear();
  check(await articles.count() === total, 'Cannot clear guide search');
  await articles.first().click();
  await page.locator('article').waitFor();
  await go('/opas');
  await page.locator('main a[href="/toiminimen-verolaskuri"]').first().click();
  const result = page.locator('[data-calc-net]');
  const initial = await result.innerText();
  await page.locator('#calc-profit').fill('62000');
  check(await result.innerText() !== initial, 'Calculator at ' + width);
  await go('/vaavo');
  await checkVideo(page, width);
  await go('/yhteystiedot');
  await page.locator('#contact-name').waitFor();
  const form = page.locator('main form');
  check(!await form.evaluate(f => f.checkValidity()), 'Empty form considered valid');
  await page.locator('#contact-name').fill('Demo');
  await page.locator('#contact-email').fill('demo@example.invalid');
  await page.locator('#contact-message').fill('Local preview');
  await page.locator('#contact-source').selectOption('referral');
  await page.locator('#contact-referrer').fill('Demo');
  check(await form.evaluate(f => f.checkValidity()), 'Unable to fill form');
  await page.locator('#contact-source').selectOption('');
  await page.locator('#contact-referrer').waitFor({ state: 'hidden' });
  await page.close();
}

try {
  const queue = [...paths];
  await Promise.all(Array.from({ length: 3 }, async () => {
    const page = await newPage(widths[0]);
    while (queue.length) await audit(page, queue.shift());
    await page.close();
  }));
  for (const a of anchors) {
    const [path, anchor] = a.split('#');
    check(ids.get(path)?.has(decodeURIComponent(anchor)), 'Broken anchor ' + a);
  }
  for (const path of paths) check(links.has(path), 'No internal links to ' + path);
  for (const film of formerFilms) check(films.has(film), 'Missing film ' + film);
  check(films.size === 20, 'Expected 4 films for each of 5 locales');
  for (const film of films) {
    const result = await fetch(origin + film, { headers: { Range: 'bytes=0-63' } });
    const data = Buffer.from(await result.arrayBuffer());
    check(result.status === 206 && data.toString('ascii', 4, 8) === 'ftyp' &&
      Number(result.headers.get('content-range')?.split('/')[1]) > 10000, 'Invalid video or range response ' + film);
  }
  console.log(paths.length + ' prerendered routes, ' + links.size + ' internal targets, ' + films.size + ' films. Widths ' + widths.join(', '));
  for (const width of widths.slice(0, 2)) {
    const before = failures.length;
    await navigate(width);
    if (failures.length === before) console.log('Hero, 9 price examples on both pages, navigation, 5 languages, pricing, guide search, calculator, videos and form passed at ' + width);
  }
} finally {
  await browser.close();
  if (changes.length) console.log('Review revised copy:\n' + changes.join('\n'));
  if (failures.length) {
    console.error(failures.length + ' issues:\n' + failures.join('\n'));
    process.exitCode = 1;
  }
}
