// node scripts/portable.mjs builds the standalone test preview without changing v9 or dist.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = process.env.PREVIEW_DIR || '../DebitCredit-2027-M6-v10';
mkdirSync(resolve(root,folder), { recursive: true });
const output = resolve(root,folder,'DebitCredit-Leaves.html');
const mime = {
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
};

function embed(path) {
  const type = mime[extname(path).toLowerCase()];
  if (!type) throw new Error('Unsupported asset: ' + path);
  const bytes = readFileSync(join(root, 'public', path));
  return 'data:' + type + ';base64,' + bytes.toString('base64');
}

// Include responsive images and posters for every language in the file preview.
const images = {};
for (const folder of ['/images', '/video/r7']) {
  for (const file of readdirSync(join(root, 'public', folder), { recursive: true })) {
    if (!mime[extname(file).toLowerCase()]?.startsWith('image/')) continue;
    const path = folder + '/' + file;
    images[path] = embed(path);
  }
}

const portable = {
  name: 'signature-file-preview',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/src/') || !/\.tsx?$/.test(id)) return;
    if (id.endsWith('/main.tsx')) return code.replaceAll('BrowserRouter', 'HashRouter');
    if (id.endsWith('/ContactPage.tsx')) {
      code = code
        .replace(/const handleSubmit =[\s\S]*?\n  const social =/,
          'const handleSubmit = (e: FormEvent<HTMLFormElement>) => e.preventDefault();\n  const social =')
        .replace('disabled={preview || isSubmitting}', 'disabled');
      if (code.includes('/api/contact') || !code.includes('role="note"') || !/<button\b[^>]*\btype="submit"[^>]*\sdisabled(?=[\s>])/.test(code)) {
        throw new Error('The preview needs an inactive contact form. Check the ContactPage markup.');
      }
    }

    // Handle both JSX image attributes and computed URLs assigned to new Image().
    // Keep all video next to the test preview, with no external fallback.
    return code
      .replace(/url\(\s*["']?(\/images\/[\w./-]+)["']?\s*\)/g, (_, path) => 'url(' + embed(path) + ')')
      .replace(/(src|srcSet|poster)=["'](\/images\/[^"']+)["']/g, '$1={"$2"}')
      .replace(/(["'`])\/images\/[^"'`\n]+\1/g, 'window.dcImage($&)')
      .replace(/poster=\{(\w+\.poster)\}/g, 'poster={window.dcImage($1)}')
      .replace(/<source\s+src=\{(\w+\.src)\}\s+type=["']video\/mp4["']\s*\/>/g,
        '<source src={"./debitcredit-leaves/public" + $1} type="video/mp4"/>');
  },
};

// Use the site's Vite config so the guide catalog and styles match the live build.
const { output: files } = await build({
  root, mode: 'portable', plugins: [portable], envFile: false, logLevel: 'error',
  build: {
    write: false, copyPublicDir: false, modulePreload: false,
    cssCodeSplit: false, assetsInlineLimit: () => true,
    rolldownOptions: { input: join(root, 'src/main.tsx'), output: { codeSplitting: false } },
  },
});

const js = files.find(item => item.isEntry).code;
const css = files.filter(item => item.fileName.endsWith('.css')).map(item => item.source).join('\n')
  .replace(/url\(\s*["']?(\/(?:fonts|images)\/[^)"'?#\s]+)(?:[?#][^)"']*)?["']?\s*\)/g,
    (_, path) => 'url("' + embed(path) + '")');

const html = `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: data:; worker-src blob: data:; style-src 'unsafe-inline'; font-src data:; img-src data:; media-src file:; connect-src data: blob:; form-action 'none'; base-uri 'none'">
<meta name="description" content="">
<title>Debit Credit</title>
<link rel="icon" href="${embed('/favicon.svg')}">
<style>${css}</style></head>
<body><div id="root"></div><script type="module">
if (!location.hash) history.replaceState(null, '', '#/ru/');
const signatureImages = ${JSON.stringify(images)};
window.dcImage = value => signatureImages[value] ?? value.replace(/\\/images\\/[^,\\s]+/g, path => signatureImages[path.split('?')[0]] ?? path);
// Plain fragment links coexist with React Router links that start with "#/".
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]:not([href^="#/"])');
  if (!link || event.defaultPrevented) return;
  event.preventDefault();
  location.hash = location.hash.split('#').slice(0, 2).join('#') + link.getAttribute('href');
});
${js.replace(/<\/script/gi, '<\\/script')}
</script></body></html>`;
writeFileSync(output, html);
console.log('Portable preview:', output);
