// DESK=/tmp/desk node scripts/desk/textures.mjs — print the artwork that lies on the desks. Needs npm run preview.
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { Buffer } from 'node:buffer';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const out = join(resolve(process.env.DESK ?? 'desk-render'), 'tex');
const origin = 'http://127.0.0.1:' + (process.env.PORT ?? 4173);
await mkdir(out, { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const server = await createServer({ configFile: false, envFile: false, appType: 'custom', logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  await server.listen();
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/__desk__.html';
  const press = await browser.newPage();
  await press.route(url, route => route.fulfill({ contentType: 'text/html', body: '<link rel="icon" href="data:,">' }));
  await press.goto(url);
  for (let kind = 0; kind < 6; kind++) {
    const data = await press.evaluate(async kind => {
      const { printFace } = await import('/src/signature/stationery.ts');
      const sheet = document.createElement('canvas');
      printFace(sheet, kind, 0, 2.4);
      return sheet.toDataURL('image/png').split(',')[1];
    }, kind);
    await writeFile(join(out, 'face' + kind + '.png'), Buffer.from(data, 'base64'));
  }

  const emblem = '<svg viewBox="0 0 46 40" fill="currentColor"><path d="M1 3.5h11.5a16.5 16.5 0 0 1 0 33H1v-8h11.5a8.5 8.5 0 0 0 0-17H1zM45 3.5H33.5a16.5 16.5 0 0 0 0 33H45v-8H33.5a8.5 8.5 0 0 1 0-17H45z"/><path d="M23 7.3A16.5 16.5 0 0 0 17 20c0 5.1 2.4 9.7 6 12.7 3.6-3 6-7.6 6-12.7s-2.4-9.7-6-12.7Z"/></svg>';
  async function print(name, width, height, html, background = 'white') {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.goto(origin + '/');
    await page.evaluate(({ html, background }) => {
      document.documentElement.style.cssText = 'overflow:hidden;scrollbar-gutter:auto;background:' + background;
      document.body.innerHTML = '<style>*{box-sizing:border-box}body{margin:0;background:none}' +
        '.pg{position:relative;height:1140px;padding:104px 92px 110px;overflow:hidden;font:400 22.5px/1.5 var(--display);color:#22211e}' +
        '.pg p{margin:0 0 .72em;text-align:justify;hyphens:auto}.pg h1{font:400 66px/1.06 var(--display);letter-spacing:-.04em;margin:70px 0 40px}' +
        '.pg h2{font:400 34px/1.15 var(--display);margin:1em 0 .5em}.pg b{position:absolute;inset:auto 0 0;height:112px;padding-top:30px;background:#fff;text-align:center;font:italic 22px var(--display)}</style>' + html;
    }, { html, background });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(out, name + '.png') });
    await page.close();
  }
  await print('mask', 900, 1200, '<div style="height:1200px;color:#fff;display:grid;place-items:center"><div style="width:250px">' + emblem + '</div></div>', 'black');
  await print('lcd', 585, 150, '<div style="height:150px;color:#1d231b;font:600 104px/150px monospace;text-align:right;padding-right:16px">2 124,30</div>', '#b9c3ad');
  await print('card', 850, 550, '<div style="height:550px;padding:62px 66px;color:#1d3a30;font-family:var(--font-sans);display:flex;flex-direction:column;justify-content:space-between">' +
    '<div style="display:flex;align-items:center;gap:22px;font-size:46px;font-weight:620;letter-spacing:-.05em"><span style="width:74px;color:#a87a35">' + emblem + '</span>Debit Credit</div>' +
    '<div><div style="font:400 52px/1.1 var(--display);letter-spacing:-.04em">Vladimir Nyman</div><div style="font:italic 400 28px/1.5 var(--display);color:#8a4a2a">Perustaja, kirjanpitäjä</div></div>' +
    '<div style="display:flex;justify-content:space-between;font-size:23px"><span>+358 40 710 9702</span><span>debitcredit.fi</span></div></div>');

  // The open book is set from a real article of the guide.
  const guide = await browser.newPage();
  await guide.goto(origin + '/opas/toiminimi-vai-oy');
  const { title, lines } = await guide.evaluate(() => ({
    title: document.querySelector('h1').innerText,
    lines: [...document.querySelectorAll('main p, main h2')].map(el => [el.tagName === 'H2' ? 'h2' : 'p', el.innerText.trim()]).filter(([, text]) => text.length > 24),
  }));
  const set = part => part.map(([tag, text]) => `<${tag}>${text}</${tag}>`).join('');
  await print('page1', 800, 1140, '<div class="pg" lang="fi"><i style="color:#8a4a2a">Yrittäjän opas</i><h1>' + title + '</h1>' + set(lines.slice(3, 12)) + '<b>12</b></div>');
  await print('page2', 800, 1140, '<div class="pg" lang="fi">' + set(lines.slice(9, 30)) + '<b>13</b></div>');

  // The client portal as the site itself shows it.
  const portal = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 });
  await portal.goto(origin + '/vaavo');
  await portal.addStyleTag({ content: '.pd-phone{transform:none!important}' });
  const phone = portal.locator('.pd-phone').first();
  await phone.scrollIntoViewIfNeeded();
  await portal.waitForTimeout(700);
  const box = await phone.boundingBox();
  await portal.screenshot({ path: join(out, 'phone.png'), clip: {
    x: box.x + box.width * .034, y: box.y + box.height * .019, width: box.width * .931, height: box.height * .963 } });
} finally {
  await browser.close();
  await server.close();
}
