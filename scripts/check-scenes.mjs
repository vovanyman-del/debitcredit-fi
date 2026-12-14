// Start the static preview, then run e.g.
// PORT=5396 OUT=/tmp/dcl-scenes-v2 node scripts/check-scenes.mjs
// PORT=5397 OUT=/tmp/dcl-scenes-v3 BASE=/tmp/dcl-scenes-v2 node scripts/check-scenes.mjs
// LOCALE=fi|ru|en|et|uk. Add --report to regenerate sheets from existing captures.
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:' + Number(process.env.PORT ?? 4173);
const locale = process.env.LOCALE ?? 'ru';
assert(['ru', 'fi', 'en', 'et', 'uk'].includes(locale));
const prefix = locale === 'fi' ? '' : '/' + locale;
const out = resolve(process.env.OUT ?? '/tmp/dcl-scenes-' + locale);
const base = process.env.BASE && resolve(process.env.BASE);
assert.notEqual(out, base);
const routes = {
  palvelut: 'crown', hinnasto: 'rhythm', vaavo: 'pulse', meista: 'iris',
  opas: 'binding', yhteystiedot: 'dial', 'vaihda-tilitoimistoa': 'bridge', yrittajaksi: 'spring',
  'kirjanpidon-tarkistus': 'portfolio', 'nain-toimimme': 'bridge', 'toiminimen-verolaskuri': 'rhythm',
  'opas/kirjanpidon-hinta': 'binding', kayttoehdot: 'pulse', tietosuoja: 'iris', '404': 'crown',
};
const sizes = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
const modes = ['reduced', 'live'];
const sceneSelector = 'main :is(.page-sky,.guide-intro)';
const slug = path => path.replaceAll('/', '_');
const stem = (size, route, mode) => [size, slug(route), mode].join('-');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? 'chrome' });
await mkdir(join(out, 'shots'), { recursive: true });

function inspect(selector) {
  const section = document.querySelector(selector);
  const scene = section.querySelector('.sculpture, .rv-stage');
  const box = el => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x, y, width, height };
  };
  const nav = document.querySelector('.masthead');
  const content = section.querySelector('.check-upload-controls') ?? section.querySelector('.wrap');
  const img = scene.querySelector('img');
  const canvas = scene.querySelector('canvas');
  const control = scene.querySelector('.sculpture-pause');
  const header = box(nav);
  const offscreen = [];
  const text = [];
  const covered = [];
  const overlap = (a, b) => Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) + 2 &&
    Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y) + 2;
  const nodes = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    if (!node.textContent.trim() || node.parentElement.closest('script,style,.sr-only,[hidden]')) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (rect.width < 2 || rect.height < 2) continue;
      const name = node.textContent.trim().slice(0, 40);
      if (rect.left < -2 || rect.right > innerWidth + 2) offscreen.push(name);
      if (overlap(rect, header) || (control && overlap(rect, box(control)))) covered.push(name);
      text.push([rect.x, rect.y, rect.width, rect.height]);
    }
  }
  for (const el of section.querySelectorAll('a,button,input:not([type=hidden]),select')) {
    if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
    const rect = box(el);
    const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
    if (rect.width > 2 && rect.height > 2 && y < innerHeight && !el.contains(document.elementFromPoint(x, y))) {
      covered.push(el.getAttribute('aria-label') || el.innerText.slice(0, 40) || el.tagName);
    }
  }
  const gl = canvas.dataset.rendered === 'true' && canvas.getContext('webgl2');
  return {
    coarse: matchMedia('(pointer:coarse)').matches,
    nav: Array.from(nav.querySelectorAll('a,button')).filter(el => el.getClientRects().length).map(box),
    title: section.querySelector('h1')?.innerText, shape: scene.dataset.shape ?? 'portfolio', scene: box(scene), header,
    section: box(section), h1: box(section.querySelector('h1')), text,
    poster: img && new URL(img.currentSrc || img.src).pathname,
    staticVisible: img ? img.naturalWidth > 0 && getComputedStyle(img).visibility !== 'hidden'
      : scene.querySelectorAll('canvas').length === 3 && Array.from(scene.querySelectorAll('canvas')).every(c => c.height > 150),
    webgl: !!gl && !gl.isContextLost() && canvas.width > 0 && canvas.height > 0,
    pause: !!control && !!control.getAttribute('aria-label') && control.getBoundingClientRect().width > 0,
    overflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    offscreen: [...new Set(offscreen)], covered: [...new Set(covered)],
  };
}

async function capture(size) {
  const mobile = size === 'mobile';
  const page = await browser.newPage({
    viewport: sizes[size], deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile,
    reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(url => /^https?:/.test(url.protocol) && url.origin !== origin, route => {
    errors.push('External request ' + route.request().url());
    return route.abort();
  });
  try {
    for (const [route, expected] of Object.entries(routes)) {
      errors.length = 0;
      const path = route === '404' ? '/__not-found__' : prefix + '/' + route;
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const response = await page.goto(origin + path, { waitUntil: 'load', timeout: 35000 });
      const status = response.status();
      const host = page.locator(sceneSelector);
      await host.waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (expected === 'portfolio') {
        await page.waitForFunction(() => document.querySelector('.rv-stage canvas')?.height > 150);
      } else {
        await host.locator('.sculpture img').evaluate(img => img.decode());
      }
      const data = { path, expected, status, size, errors };
      for (const mode of modes) {
        if (mode === 'live') {
          await page.emulateMedia({ reducedMotion: 'no-preference' });
          if (expected !== 'portfolio') {
            try { await host.locator('canvas[data-rendered=true]').waitFor({ timeout: 8000 }); }
            catch { errors.push('No WebGL frame'); }
          }
          // The top-level arrival transition is unrelated to the paper animation.
          await page.evaluate(async selector => {
            for (const a of document.querySelector(selector).getAnimations({ subtree: true })) {
              if (a.animationName === 'turn-in' || a.animationName === 'enter-heading') a.finish();
            }
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          }, sceneSelector);
        }
        await page.evaluate(() => document.fonts.ready);
        const state = data[mode] = await page.evaluate(inspect, sceneSelector);
        const file = join(out, 'shots', stem(size, route, mode));
        // A fullPage capture can clear Chrome's touch emulation and change
        // pointer media queries for the following frame.
        const height = Math.min(sizes[size].height, Math.ceil(state.section.y + state.section.height));
        const shot = {
          type: 'png', scale: 'css', clip: { x: 0, y: 0, width: sizes[size].width, height },
        };
        await page.screenshot({ ...shot, path: file + '.png' });
        // Keep the masks, gradients and geometry, remove only the copy to
        // measure how much illuminated paper actually lies beneath each line.
        const hide = await page.addStyleTag({ content:
          '.masthead, :is(.page-sky:not(.check-sky),.guide-intro)>.wrap, .check-upload-controls, .sculpture-pause {visibility:hidden!important}' });
        await page.screenshot({ ...shot, path: file + '-paper.png' });
        await hide.evaluate(el => el.remove());
      }
      await writeFile(join(out, 'shots', stem(size, route, 'info') + '.json'), JSON.stringify(data));
      console.log(size, route, data.live.shape, data.live.webgl ? 'WebGL' : 'static', errors.join(', '));
    }
  } finally { await page.close(); }
}

const templates = Object.keys(routes).filter(route => route !== '404').concat('404');
const representatives = templates.filter((route, i) => routes[route] !== 'portfolio' &&
  templates.findIndex(other => routes[other] === routes[route]) === i);
function frame(dir, size, route, mode, plate = false) {
  const name = stem(size, route, mode) + (plate ? '-paper' : '') + '.png';
  return pathToFileURL(join(dir, 'shots', name)).href;
}
async function sheet(page, name, width, title, content) {
  const file = join(out, name + '.html');
  await writeFile(file, '<!doctype html><meta charset="utf-8"><title>' + title + '</title><style>' +
    '*{box-sizing:border-box}body{background:#eeeae2;color:#292821;margin:0;padding:16px;font:14px/1.3 system-ui}' +
    'h1{font-size:20px;margin:0 0 14px}a{display:block;color:inherit;text-decoration:none}' +
    'img{width:100%;display:block}main{display:grid;gap:12px;align-items:start}' +
    'label{display:flex;align-items:baseline;justify-content:space-between;font-size:12px;padding:4px 0}' +
    'label b{color:#874521;font-size:11px;text-transform:uppercase;letter-spacing:.03em}' +
    '.models{grid-template-columns:88px 1.53fr 1.53fr 1fr 1fr;gap:5px;align-items:center;font-size:13px}' +
    '.models a{position:relative;height:154px;background:#161715;overflow:hidden}' +
    '.models img{position:absolute;height:auto;max-width:none;clip-path:inset(0 0 1px)}' +
    '.models b{font-size:13px;font-weight:600}.models span{padding:6px 0;color:#6b6257}' +
    '</style><h1>' + title + '</h1>' + content);
  await page.setViewportSize({ width, height: 900 });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode())));
  await page.screenshot({ fullPage: true, path: join(out, name + '.png') });
}

async function sheets(page) {
  for (const [size, { width }] of Object.entries(sizes)) {
    const phone = size === 'mobile';
    for (const mode of modes) {
      const tiles = templates.map(route => {
        const src = frame(out, size, route, mode);
        return '<a href="' + src + '"><label>' + route + '<b>' + routes[route] + '</b></label><img src="' + src + '"></a>';
      });
      const name = size + (mode === 'live' ? '' : '-reduced');
      const title = 'Debit Credit · ' + locale.toUpperCase() + ' · ' + width + ' px · ' + (mode === 'live' ? 'Живые сцены' : 'Без движения');
      await sheet(page, name, phone ? 1370 : 1512, title, '<main style="grid-template-columns:repeat(' +
        (phone ? 5 : 3) + ',1fr)">' + tiles.join('') + '</main>');
    }
  }
  for (const before of base ? [false, true] : [false]) {
    const left = before ? 'До' : 'Без движения';
    const right = before ? 'После' : 'WebGL';
    const headings = ['Форма', left + ' · 1440', right + ' · 1440', left + ' · 390', right + ' · 390'];
    const rows = [headings.map(h => '<span>' + h + '</span>').join('')];
    for (const route of representatives) {
      rows.push('<b>' + routes[route] + '</b>');
      for (const size of Object.keys(sizes)) {
        for (const isFirst of [true, false]) {
          const dir = before && isFirst ? base : out;
          const mode = !before && isFirst ? 'reduced' : 'live';
          const info = await infoFor(dir, size, route);
          const { scene, section } = info[mode];
          const x = Math.max(0, scene.x), y = Math.max(0, scene.y);
          const w = Math.min(section.width, scene.x + scene.width) - x;
          const h = Math.min(section.height, scene.y + scene.height) - y;
          const scale = Math.min((size === 'desktop' ? 312 : 204) / w, 154 / h);
          const style = 'width:' + (section.width * scale) + 'px;left:calc(50% - ' +
            ((x + w / 2) * scale) + 'px);top:calc(50% - ' + ((y + h / 2) * scale) + 'px)';
          const url = frame(dir, size, route, mode, true);
          rows.push('<a href="' + url + '"><img style="' + style + '" src="' + url + '"></a>');
        }
      }
    }
    await sheet(page, before ? 'before-after' : 'models', 1172, 'Восемь моделей · ' + left + ' / ' + right,
      '<main class="models">' + rows.join('') + '</main>');
  }
}

async function infoFor(dir, size, route) {
  return JSON.parse(await readFile(join(dir, 'shots', stem(size, route, 'info') + '.json'), 'utf8'));
}

// Measure a soft silhouette, not literal pixel equality. These are moving
// surfaces. Compute overlap in viewport coordinates with the same CSS masks.
// A bright background behind a line is a review flag, distinct from a DOM
// control actually intercepting clicks, which is an error.
async function compare({ data, images }) {
  const size = 184;
  const h = Math.round(size * Math.min(data.size === 'mobile' ? 844 : 900, data.live.section.height) / data.live.section.width);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const result = {};
  const masks = [];
  for (const [mode, bytes] of Object.entries(images)) {
    const frame = data[mode];
    const img = new Image();
    img.src = 'data:image/png;base64,' + bytes;
    await img.decode();
    ctx.drawImage(img, 0, 0, size, h);
    const pixels = ctx.getImageData(0, 0, size, h).data;
    // Average the fine ridges first. Two adjacent edges of the same fan
    // can otherwise occupy disjoint pixels as it rotates between frames.
    ctx.save();
    ctx.filter = 'blur(1.4px)';
    ctx.drawImage(canvas, 0, 0);
    ctx.restore();
    const blurred = ctx.getImageData(0, 0, size, h).data;
    const mask = new Uint8Array(size * h);
    masks.push(mask);
    let count = 0, cx = 0, cy = 0;
    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < size; x++) {
        const pos = y * size + x;
        if (blurred[pos * 4] < 38 || blurred[pos * 4 + 1] < 32) continue;
        mask[pos] = 1;
        count++;
        cx += x;
        cy += y;
      }
    }
    function brightArea([left, top, width, height]) {
      let seen = 0, bright = 0;
      const scale = size / img.width;
      const endX = Math.min(size, (left + width) * scale), endY = Math.min(h, (top + height) * scale);
      for (let y = Math.max(0, Math.ceil(top * scale)); y < endY; y++) {
        for (let x = Math.max(0, Math.ceil(left * scale)); x < endX; x++) {
          const index = (y * size + x) * 4;
          const luma = pixels[index] * .2126 + pixels[index + 1] * .7152 + pixels[index + 2] * .0722;
          seen++;
          if (luma > 68) bright++;
        }
      }
      return seen < 6 ? 0 : bright / seen;
    }
    const nav = (frame.nav ?? []).map(({ x, y, width, height }) => [x, y, width, height]);
    result[mode] = {
      area: count / mask.length, x: cx / (count || 1) / size, y: cy / (count || 1) / h,
      brightBehindText: Math.max(0, ...frame.text.map(brightArea)),
      brightBehindNav: Math.max(0, ...nav.map(brightArea)),
    };
  }
  let intersection = 0, union = 0;
  for (let i = 0; i < masks[0].length; i++) {
    if (masks[0][i] && masks[1][i]) intersection++;
    if (masks[0][i] || masks[1][i]) union++;
  }
  result.iou = intersection / (union || 1);
  result.offset = Math.hypot(result.live.x - result.reduced.x, result.live.y - result.reduced.y);
  return JSON.parse(JSON.stringify(result, (_, v) => typeof v === 'number' ? Number(v.toFixed(3)) : v));
}

async function audit(page) {
  const checks = [];
  const failures = [];
  const flags = [];
  for (const size of Object.keys(sizes)) {
    for (const route of templates) {
      const row = await infoFor(out, size, route);
      const label = size + ' ' + row.path;
      const fail = message => failures.push(label + ' ' + message);
      const note = message => flags.push(label + ' ' + message);
      if (row.status !== (route === '404' ? 404 : 200)) fail('HTTP ' + row.status);
      for (const error of row.errors) fail(error);
      const folder = row.expected === 'portfolio';
      const { reduced, live } = row;
      for (const mode of modes) {
        const value = row[mode];
        if (!value.title || value.h1.width < 5 || value.h1.height < 5) fail(mode + ' missing heading');
        if (value.shape !== routes[route]) fail(mode + ' expected ' + routes[route] + ', got ' + value.shape);
        if (value.overflow > 1) fail(mode + ' horizontal overflow ' + value.overflow);
        if (value.coarse !== (size === 'mobile')) fail(mode + ' incorrect pointer emulation');
        if (value.offscreen.length) fail(mode + ' text clipped ' + value.offscreen.join(' / '));
        if (value.covered.length) fail(mode + ' blocked text or control ' + value.covered.join(' / '));
        if (value.scene.width < 50 || value.scene.height < 50) fail(mode + ' scene collapsed');
      }
      if (!reduced.staticVisible || reduced.pause || reduced.webgl) fail('reduced motion');
      if (folder ? !live.staticVisible : !live.webgl || !live.pause || live.staticVisible) fail('live rendering');
      for (const key of ['x', 'y', 'width', 'height']) {
        if (Math.abs(live.h1[key] - reduced.h1[key]) > 2) fail('heading moved in ' + key);
        if (Math.abs(live.scene[key] - reduced.scene[key]) > 2) fail('scene moved in ' + key);
      }
      let metrics = null;
      if (!folder) {
        const images = {};
        for (const mode of modes) images[mode] =
          await readFile(join(out, 'shots', stem(size, route, mode) + '-paper.png'), 'base64');
        metrics = await page.evaluate(compare, { data: row, images });
        if (Math.min(metrics.live.area, metrics.reduced.area) < .02) fail('empty or very dark scene');
        if (metrics.iou < .3 || metrics.offset > .18) fail('poster and live scene differ substantially');
        else if (metrics.iou < .65 || metrics.offset > .08) note('compare silhouettes, IoU ' + metrics.iou);
        for (const mode of modes) {
          const { brightBehindNav, brightBehindText } = metrics[mode];
          if (brightBehindText > .04) note(mode + ' bright surface behind text ' + brightBehindText);
          if (brightBehindNav > .08) note(mode + ' bright surface behind menu ' + brightBehindNav);
        }
      }
      checks.push({ size, path: row.path, shape: row.expected, poster: reduced.poster, metrics });
    }
  }
  await writeFile(join(out, 'results.json'), JSON.stringify({ locale, checks, flags, failures }, null, 2));
  console.log(templates.length + ' templates, ' + representatives.length + ' WebGL forms, ' +
    checks.length + ' pairs. Sheets in ' + out);
  if (flags.length) console.log('Visual review\n' + flags.join('\n'));
  if (failures.length) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  }
}

try {
  if (!process.argv.includes('--report')) await Promise.all(Object.keys(sizes).map(capture));
  const page = await browser.newPage();
  await audit(page);
  await sheets(page);
} finally { await browser.close(); }
