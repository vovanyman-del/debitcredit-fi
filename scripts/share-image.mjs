// node scripts/share-image.mjs — the picture shown when a link to the site is shared: the first desk with our name.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const file = path => fileURLToPath(new URL('../' + path, import.meta.url));
const data = async (path, type) => 'data:' + type + ';base64,' + (await readFile(file(path))).toString('base64');
const emblem = (await readFile(file('public/favicon.svg'), 'utf8')).replace('<rect width="52" height="52" fill="#171816" rx="8"/>', '');
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family:Editorial; src:url(${await data('node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-standard-normal.woff2', 'font/woff2')}); font-weight:200 900 }
@font-face { font-family:Inter; src:url(${await data('public/fonts/inter-latin.woff2', 'font/woff2')}); font-weight:400 800 }
body { margin:0; width:1200px; height:630px; overflow:hidden; background:#1b130d; position:relative }
img { position:absolute; width:1240px; right:-40px; top:-62px }
body::after { content:""; position:absolute; inset:0; background:linear-gradient(to right,#120d09f0,#120d09d9 30%,#120d0980 44%,transparent 62%) }
svg,h1,p { position:absolute; z-index:1; margin:0; left:65px }
svg { width:72px; top:61px }
h1 { font:380 108px/1 Editorial; letter-spacing:-.05em; top:38%; color:#fffbf6 }
p { font:500 16px/1 Inter; letter-spacing:.18em; left:70px; bottom:67px; color:#edcead }
</style><img src="${await data('public/images/desk/home.webp', 'image/webp')}">${emblem}<h1>Debit Credit</h1><p>TILITOIMISTO &nbsp; / &nbsp; HELSINKI</p>`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(async () => { await document.fonts.ready; await document.querySelector('img').decode(); });
  await page.screenshot({ path: file('public/og/og-default.png') });
} finally { await browser.close(); }
