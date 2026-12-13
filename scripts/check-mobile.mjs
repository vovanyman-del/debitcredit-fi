// Start the static preview, then PORT=4173 RUNS=3 node scripts/check-mobile.mjs.
// Use the same Chrome, machine, locale, port settings and bandwidth for both
// builds. Start the server with COMPRESSION=0 for an uncompressed baseline.
// Byte totals count encoded response bodies, excluding HTTP headers.
import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright';

const port = Number(process.env.PORT ?? 4173);
const origin = 'http://127.0.0.1:' + port;
const locale = process.env.LOCALE ?? 'ru';
assert(['ru', 'fi', 'en', 'uk', 'et'].includes(locale));
const prefix = locale === 'fi' ? '' : '/' + locale;
const runs = Number(process.env.RUNS ?? 3);
assert(Number.isInteger(runs) && runs >= 1 && runs <= 10);
const profile = {
  phone: 'Pixel 7', downloadMbps: 4, uploadMbps: 1, latencyMs: 120, cpuSlowdown: 4,
  observeAfterLoadMs: 2300,
};
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? 'chrome' });

// Keep the maximum session window (up to 5s with no gap of 1s or more).
function observe() {
  const vitals = window.mobileVitals = { lcpMs: 0, lcpElement: '', cls: 0 };
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) {
      vitals.lcpMs = Math.round(entry.startTime);
      const el = entry.element;
      vitals.lcpElement = el ? (el.tagName + '.' + el.className).slice(0, 100) : '';
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  let first = 0, last = 0, score = 0;
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) {
      if (entry.hadRecentInput) continue;
      if (!score || entry.startTime - last >= 1000 || entry.startTime - first >= 5000) {
        first = entry.startTime;
        score = 0;
      }
      last = entry.startTime;
      score += entry.value;
      vitals.cls = Math.max(vitals.cls, score);
    }
  }).observe({ type: 'layout-shift', buffered: true });
}

const isFilm = path => path.endsWith('.mp4');
const isPoster = path => /-poster\.(?:jpg|jpeg|webp|avif)$/.test(path);

async function measure(path, testPlayback) {
  const context = await browser.newContext({ ...devices[profile.phone], serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await context.route(url => /^https?:/.test(url.protocol) && url.origin !== origin, route => {
      errors.push('External URL ' + route.request().url());
      return route.abort();
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: profile.latencyMs, connectionType: 'cellular4g',
      downloadThroughput: profile.downloadMbps * 125000,
      uploadThroughput: profile.uploadMbps * 125000,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpuSlowdown });
    const requests = [];
    cdp.on('Network.requestWillBeSent', ({ request: { url } }) => {
      if (url.startsWith(origin + '/')) requests.push(new URL(url).pathname);
    });
    await page.addInitScript(observe);
    const response = await page.goto(origin + path, { waitUntil: 'load', timeout: 90000 });
    assert(response?.ok(), 'Failed to load ' + path);
    await page.waitForTimeout(profile.observeAfterLoadMs);
    const vitals = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const assets = [nav, ...performance.getEntriesByType('resource')]
        .filter(r => r.name.startsWith(location.origin + '/'))
        .map(r => ({ path: new URL(r.name).pathname, bytes: r.encodedBodySize }));
      return {
        ...window.mobileVitals, cls: Number(window.mobileVitals.cls.toFixed(5)),
        ttfbMs: Math.round(nav.responseStart), loadMs: Math.round(nav.loadEventEnd),
        fcpMs: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0),
        viewport: [innerWidth, innerHeight],
        webgl: !!document.querySelector('.scene[data-rendered=true]'), assets,
      };
    });
    const { assets, ...metrics } = vitals;
    const sum = predicate => assets.reduce((n, r) => n + (predicate(r.path) ? r.bytes : 0), 0);
    const sample = {
      ...metrics, htmlEncoding: response.headers()['content-encoding'] ?? 'identity', requests: requests.length, bytes: sum(() => true),
      jsBytes: sum(p => /\.(m?js)$/.test(p)), cssBytes: sum(p => p.endsWith('.css')),
      fontBytes: sum(p => /\.woff2?$/.test(p)), imageBytes: sum(p => /\.(webp|avif|png|jpe?g|svg)$/.test(p)),
      posters: requests.filter(isPoster).length, posterBytes: sum(isPoster),
      videos: requests.filter(isFilm).length, videoBytes: sum(isFilm),
    };
    assert(sample.lcpMs > 0 && sample.fcpMs > 0 && sample.jsBytes > 0, 'Missing measurements for ' + path);
    assert.equal(sample.videos, 0, 'A film was fetched above the fold on ' + path);
    if (process.env.VERBOSE) console.log({ path, assets });
    if (testPlayback) {
      const video = page.locator('main video:visible').first();
      await video.evaluate(el => {
        el.muted = true;
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
      await page.waitForFunction(() => {
        const video = document.querySelector('main video');
        return video?.poster && performance.getEntriesByName(video.poster).length > 0;
      }, null, { timeout: 15000 });
      assert.equal(requests.filter(isFilm).length, 0, 'A film started before tapping play');
      const started = Date.now();
      await video.locator('..').getByRole('button').first().tap();
      await page.waitForFunction(() => {
        const video = document.querySelector('main video');
        return video && !video.paused && video.currentTime > 0.1 && video.videoWidth > 0;
      }, null, { timeout: 30000 });
      const src = await video.evaluate(el => { el.pause(); return el.currentSrc; });
      const films = [...new Set(requests.filter(isFilm))];
      assert.deepEqual(films, [new URL(src).pathname]);
      assert(films[0].includes('-' + locale + '-main.mp4'));
      sample.playback = { film: films[0], tapToPlaybackMs: Date.now() - started, rangeRequests: requests.filter(isFilm).length };
    }
    assert.deepEqual(errors, [], path);
    return sample;
  } finally {
    await context.close();
  }
}

function medians(samples) {
  const values = {};
  for (const key of Object.keys(samples[0])) {
    if (typeof samples[0][key] !== 'number') continue;
    const sorted = samples.map(sample => sample[key]).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    values[key] = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return values;
}

try {
  console.log(JSON.stringify({ origin, runs, chrome: browser.version(), profile }));
  for (const path of [prefix || '/', prefix + '/vaavo']) {
    const samples = [];
    for (let i = 0; i < runs; i++) {
      const sample = await measure(path, i === runs - 1);
      console.log(JSON.stringify({ path, run: i + 1, ...sample }));
      samples.push(sample);
    }
    console.log(JSON.stringify({ path, median: medians(samples) }));
  }
} finally {
  await browser.close();
}
