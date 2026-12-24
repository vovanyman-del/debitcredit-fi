// node scripts/forms.mjs — render the first frame of each interior sculpture.
import { Buffer } from 'node:buffer';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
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

// Give imports the same origin as Vite without mounting the app or its animation loop.
const html = `<!doctype html>
<html lang="fi">
<head>
  <meta charset="utf-8">
  <link rel="icon" href="data:,">
  <style>body{margin:0;background:#161715}canvas{display:block}</style>
</head>
<body></body>
</html>`;

try {
  await server.listen();
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/__forms__.html';
  const browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.CHROME_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1360, height: 840 }, deviceScaleFactor: 1 });
    await page.route(url, route => route.fulfill({ contentType: 'text/html', body: html }));
    await page.goto(url);
    const names = await page.evaluate(async () => {
      const { sculptures } = await import('/src/signature/sculptures.ts');
      return Object.keys(sculptures);
    });
    for (const name of names) {
      const scene = await page.evaluateHandle(async shape => {
        const { createDocuments } = await import('/src/signature/documents.ts');
        const canvas = document.createElement('canvas');
        // Square overscan matches the projection in flow.css at any header height.
        canvas.width = canvas.height = 1416;
        document.body.replaceChildren(canvas);
        const model = createDocuments(canvas, shape);
        if (!model) throw new Error('Could not initialize WebGL2 for ' + shape);
        return model;
      }, name);
      try {
        const data = await scene.evaluate(model => {
          model.still();
          model.render(1);
          // Read the complete framebuffer before the browser clears it.
          return document.querySelector('canvas').toDataURL('image/webp', .84).split(',')[1];
        });
        files.set('form-' + name + '.webp', Buffer.from(data, 'base64'));
      } finally {
        await scene.evaluate(model => model.dispose());
        await scene.dispose();
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}

// Preserve the previous set if the renderer ignored the shape parameter.
const frames = [...files.values()];
if (frames.length > 1 && frames.every(frame => frame.equals(frames[0]))) {
  throw new Error('All sculptures rendered the same frame. Check createDocuments(canvas, shape).');
}
for (const [file, frame] of files) {
  await writeFile(join(root, 'public/images', file), frame);
  console.log(file, Math.round(frame.length / 1024) + ' KiB');
}
