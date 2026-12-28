// Static pre-rendering for the Vite SPA.
//
// Runs after the client build (`vite build`) and the SSR build
// (`vite build --ssr src/entry-server.tsx --outDir dist-ssr`). For every route
// in every locale it renders the app to HTML and writes a ready-to-serve
// dist/<route>/index.html, so each URL returns real text without executing JS.

import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { render, getHead, get404Head, buildSitemap, ALL_PATHS, bookkeepingCheckPath, freeInvoicePath } = await import(
  pathToFileURL(join(process.cwd(), 'dist-ssr/entry-server.js')).href
);

// Let Safari discover the main stylesheet before it spends the first
// connection slots on scripts. Keep the order of CSS files intact.
const shell = readFileSync('dist/index.html', 'utf-8');
const styleLink = /<link rel="stylesheet" [^>]+>/g;
const styles = shell.match(styleLink);
const template = styles && shell.includes('<script type="module"')
  ? shell.replace(styleLink, '').replace('<script type="module"', () =>
      styles.map(tag => tag.replace('rel="stylesheet"', 'rel="stylesheet" fetchpriority="high"'))
        .join('\n    ') + '\n    <script type="module"')
  : shell;
const ROOT_MARKER = '<div id="root"></div>';
const SEO_MARKER = '<!--seo-head-->';
for (const marker of [ROOT_MARKER, SEO_MARKER, '<html lang="fi">']) {
  if (!template.includes(marker)) {
    throw new Error(`Could not find "${marker}" in dist/index.html`);
  }
}

// Lazy pages already have server-rendered content. Its layout must not
// depend on how quickly the route's script and stylesheet arrive.
const manifestFile = 'dist/.vite/manifest.json';
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
function initialStyles(url) {
  const path = url.replace(/^\/(en|ru|et|uk)(?=\/|$)/, '');
  const page = path === '/opas' ? 'GuideHubPage' : path.startsWith('/opas/') ? 'GuidePage'
    : path === '/hinnasto' ? 'PricingPage' : path === '/yhteystiedot' ? 'ContactPage'
    : path === '/kayttoehdot' ? 'TermsPage' : path === bookkeepingCheckPath ? 'CheckPage'
    : path === freeInvoicePath ? 'FreeInvoicePage' : null;
  if (!page) return '';
  const seen = new Set(['index.html']);
  const css = new Set();
  function visit(key) {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    for (const dep of chunk.imports ?? []) visit(dep);
    for (const file of chunk.css ?? []) css.add(file);
  }
  visit('src/pages/' + page + '.tsx');
  return Array.from(css, file => `<link rel="stylesheet" crossorigin href="/${file}">\n    `).join('');
}

function headingFonts(lang, url) {
  // Spaces, punctuation and numbers in a Cyrillic heading use the Latin
  // subset. A late swap can rewrap the whole title by a line.
  const display = subset => manifest[`src/typography/source-serif-4-${subset}-display-normal.woff2`].file;
  const fonts = [display('latin')];
  if (lang === 'ru' || lang === 'uk') fonts.push(display('cyrillic'), 'fonts/inter-latin.woff2');
  // These pages lead with italic figures, prices or step numbers.
  if (/\/(meista|hinnasto|toiminimen-verolaskuri|nain-toimimme|palvelut|opas|yhteystiedot)$/.test(url)) {
    fonts.push(manifest['src/typography/source-serif-4-latin-display-italic.woff2'].file);
  }
  return fonts.map(file => `<link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin />`).join('\n    ');
}

// Build a route's full HTML: per-locale <html lang>, unique <title>/<meta
// description>, then the canonical/hreflang/OG/JSON-LD block, then the app body.
function injectHead(html, { lang, title, description, head }, url = '') {
  return html
    .replace('<html lang="fi">', `<html lang="${lang}">`)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${description}" />`)
    .replace(SEO_MARKER, () => headingFonts(lang, url) + '\n' + head);
}

// Route table from seo.ts (base pages + guide hub/articles); 404 is handled separately.
const basePaths = ALL_PATHS;

// fi has no prefix; the other locales are path-prefixed (see i18n/context.tsx).
const localePrefixes = ['', '/en', '/ru', '/et', '/uk'];

const urls = [];
for (const prefix of localePrefixes) {
  for (const base of basePaths) {
    if (prefix === '') urls.push(base);
    else urls.push(base === '/' ? prefix : prefix + base);
  }
}

let count = 0;
for (const url of urls) {
  const appHtml = await render(url);
  if (!appHtml.trim()) {
    throw new Error(`Empty render output for ${url}`);
  }
  const headData = getHead(url);
  const shellForRoute = template.replace('<script type="module"', () => initialStyles(url) + '<script type="module"');
  const html = injectHead(shellForRoute, headData, url).replace(
    ROOT_MARKER,
    `<div id="root">${appHtml}</div>`,
  );
  const outDir = url === '/' ? 'dist' : join('dist', url);
  mkdirSync(outDir, { recursive: true });
  const outFile = join(outDir, 'index.html');
  writeFileSync(outFile, html);
  count += 1;
  console.log(`  prerendered ${url}  →  ${outFile}  (lang=${headData.lang})`);
}

// Static 404 page: the host serves dist/404.html with a real 404 status for any
// URL that doesn't match a prerendered file (noindex, so junk URLs aren't indexed).
{
  const appHtml = await render('/__not-found__');
  const headData = get404Head();
  const html = injectHead(template, headData).replace(ROOT_MARKER, `<div id="root" data-missing>${appHtml}</div>`);
  writeFileSync(join('dist', '404.html'), html);
  console.log('  wrote dist/404.html  (noindex)');
}

// Regenerate sitemap.xml from the same route table (all 55 localized URLs),
// stamping today's build date as <lastmod>.
const lastmod = new Date().toISOString().slice(0, 10);
writeFileSync(join('dist', 'sitemap.xml'), buildSitemap(lastmod));
console.log(`  wrote dist/sitemap.xml  (lastmod=${lastmod})`);

// The published form must call the live project and nothing else.
if (process.env.VERCEL_ENV === 'production') {
  const code = readFileSync(join('dist', manifest['src/pages/FreeInvoicePage.tsx'].file), 'utf8');
  if (!code.includes('elycnagcxbeleosrzqgm') || code.includes('mzmebakvxphofmklcqon')) {
    throw new Error('Free invoice: the production build does not call the live project.');
  }
}

// The compilation metadata can include local paths and is not public.
unlinkSync(manifestFile);

console.log(`\n✓ Pre-rendered ${count} routes.`);
