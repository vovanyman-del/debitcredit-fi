// Run with node scripts/posters.mjs. The same renderer supplies both the
// live scene and these stills. Nothing needs to be built or running first.
import { Buffer } from 'node:buffer';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const desktop = { viewport: { width: 2535, height: 845 }, deviceScaleFactor: 1.45 };
const mobile = { viewport: { width: 390, height: 234 }, deviceScaleFactor: 2 };
const names = ['leaf', 'open', 'turn'];
const files = new Map();

const server = await createServer({
  root,
  configFile: false,
  envFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});

// Use a blank same-origin document so Chrome loads the real TypeScript module
// graph through Vite, without mounting React or starting a second animation loop.
const html = `<!doctype html>
<html lang="fi">
<head>
  <meta charset="utf-8">
  <link rel="icon" href="data:,">
  <style>
    @font-face { font-family:Editorial; src:url('/node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-standard-normal.woff2'); font-weight:200 900 }
    @font-face { font-family:Inter; src:url('/fonts/inter-latin.woff2'); font-weight:400 800 }
    body { margin:0; background:radial-gradient(ellipse at 68% 48%,#4a4239,#1d1e1c 52%,#121413); }
    canvas { display:block; width:100vw; height:100vh; background:transparent; }
    svg { position:absolute; width:72px; top:61px; left:65px; }
    h1 { font:380 108px/1 Editorial; letter-spacing:-.05em; position:absolute; left:65px; top:38%; margin:0; color:#fffbf6; }
    p { font:16px/1 system-ui; letter-spacing:.18em; position:absolute; left:70px; bottom:67px; color:#edcead; }
  </style>
</head>
<body><canvas></canvas></body>
</html>`;

async function render(scene, turn, portrait, time = 1, social = false) {
  const size=portrait ? mobile : desktop;
  const width=social ? 1200 : Math.round(size.viewport.width*size.deviceScaleFactor);
  const height=social ? 630 : Math.round(size.viewport.height*size.deviceScaleFactor);
  return scene.evaluate((model,args)=>{
    const canvas=document.querySelector('canvas');
    canvas.width=args.width;
    canvas.height=args.height;
    model.still();
    model.render(args.time,0,0,args.turn,0,0,args.turn,args.portrait);
    if(!args.social)return canvas.toDataURL('image/webp',args.portrait ? .875 : .90).split(',')[1];
    // Keep the social image composited in the page for the type and logo.
    return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(null))));
  },{turn,portrait,time,width,height,social});
}

async function capture(browser, url, portrait) {
  const page = await browser.newPage(portrait ? mobile : desktop);
  try {
    await page.route(url, route => route.fulfill({ contentType: 'text/html', body: html }));
    await page.goto(url);
    const scene = await page.evaluateHandle(async () => {
      const canvas = document.querySelector('canvas');
      canvas.width = Math.round(innerWidth * devicePixelRatio);
      canvas.height = Math.round(innerHeight * devicePixelRatio);
      const { createDocuments } = await import('/src/signature/documents.ts');
      await Promise.all([document.fonts.load('500 16px Inter'), document.fonts.load('380 108px Editorial')]);
      const model = createDocuments(canvas);
      if (!model) throw new Error('Could not initialize the document renderer. Check WebGL2 support.');
      return model;
    });
    try {
      for (const [turn, name] of names.entries()) {
        const data = await render(scene, turn, portrait);
        files.set('images/' + name + (portrait ? '-mobile' : '') + '.webp', Buffer.from(data, 'base64'));
      }
      if (!portrait) {
        const emblem = (await readFile(join(root, 'public/favicon.svg'), 'utf8'))
          .replace('<rect width="52" height="52" fill="#171816" rx="8"/>', '');
        await page.setViewportSize({ width: 1200, height: 630 });
        await page.evaluate(async logo => {
          document.body.insertAdjacentHTML('beforeend', logo + '<h1>Debit Credit</h1><p>TILITOIMISTO &nbsp; / &nbsp; HELSINKI</p>');
          await document.fonts.ready;
        }, emblem);
        await render(scene, 0, false, 1.2, true);
        files.set('og/og-default.png', await page.screenshot({ type: 'png', scale: 'css',clip:{x:0,y:0,width:1200,height:630} }));
      }
    } finally {
      await scene.evaluate(model => model.dispose());
      await scene.dispose();
    }
  } finally {
    await page.close();
  }
}

try {
  await server.listen();
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/__posters__.html';
  const browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.CHROME_CHANNEL || 'chrome' });
  try {
    await capture(browser, url, false);
    await capture(browser, url, true);
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}

// Keep the existing set intact if one of the render passes fails.
for (const [name, data] of files) {
  await writeFile(join(root, 'public', name), data);
  console.log(name, Math.round(data.length / 1024) + ' KiB');
}
