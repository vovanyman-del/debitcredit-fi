// Local production preview server. Mirrors how Vercel serves this project:
// filesystem-first with clean URLs (GET /foo -> dist/foo/index.html), so every
// route is hydrated against ITS OWN pre-rendered HTML — exactly like prod.
//
// This is deliberately NOT `vite preview`: vite preview applies an SPA
// history-fallback and serves dist/index.html (the home page) for every clean
// URL, so non-home routes hydrate against the wrong markup and throw React #418
// (hydration mismatch). That is a preview-only artifact, not a production bug.
//
// For unknown page paths show the pre-rendered 404.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';

const DIST = join(process.cwd(), 'dist');
const PORT = Number(process.env.PORT || 4180);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.wasm': 'application/wasm',
  '.zip': 'application/zip',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.txt': 'text/plain',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

// COMPRESSION=0 serves the same files uncompressed for a repeatable comparison.
const compressible = new Set(['.html', '.js', '.mjs', '.json', '.css', '.svg', '.xml']);
const brotli = promisify(brotliCompress);
const encode = {
  br: bytes => brotli(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } }),
  gzip: promisify(gzip),
};

function negotiate(header = '') {
  const qualities = new Map();
  for (const token of header.toLowerCase().split(',')) {
    const [name, q = '1'] = token.trim().split(/\s*;\s*q\s*=\s*/);
    qualities.set(name, Number(q));
  }
  const wildcard = qualities.get('*');
  const quality = name => qualities.get(name) ?? wildcard ?? 0;
  const preferred = quality('br') >= quality('gzip') ? 'br' : 'gzip';
  const identity = qualities.get('identity') ?? (wildcard === 0 ? 0 : undefined);
  if (quality(preferred) > 0 && quality(preferred) >= (identity ?? 0)) return preferred;
  return identity === 0 ? null : 'identity';
}

async function tryFiles(pathname) {
  const candidates = [];
  if (pathname.endsWith('/')) candidates.push(join(DIST, pathname, 'index.html'));
  else candidates.push(join(DIST, pathname), join(DIST, pathname + '.html'), join(DIST, pathname, 'index.html'));
  for (const c of candidates) {
    try {
      if ((await stat(c)).isFile()) return c;
    } catch {
      /* next */
    }
  }
  return null;
}

createServer(async (req, res) => {
  const { pathname, search } = new URL(req.url, 'http://localhost');
  // This is a read-only local preview, without the Vercel functions or analytics.
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const legacy = pathname.match(/^(\/(?:en|ru|et|uk))?\/tilitoimistoille\/?$/);
  if (legacy) {
    res.writeHead(308, { Location: (legacy[1] ?? '') + '/nain-toimimme' + search }).end();
    return;
  }
  if (pathname === '/_vercel/insights/script.js') {
    res.writeHead(204, { 'Content-Type': 'text/javascript' }).end();
    return;
  }
  const file = (await tryFiles(pathname)) ?? (!extname(pathname) && join(DIST, '404.html'));
  if (!file || (file === join(DIST, '404.html') && !(await tryFiles('/404.html')))) {
    res.writeHead(404).end('Not found');
    return;
  }
  if (file === join(DIST, '404.html')) res.statusCode = 404;
  const extension = extname(file);
  res.setHeader('Content-Type', TYPES[extension] || 'application/octet-stream');
  if (compressible.has(extension)) {
    res.setHeader('Vary', 'Accept-Encoding');
    const encoding = process.env.COMPRESSION === '0' ? 'identity' : negotiate(req.headers['accept-encoding']);
    if (!encoding) return res.writeHead(406).end();
    let body = await readFile(file);
    if (extension === '.html') body = Buffer.from(body.toString('utf8').replace('<html ', '<html data-preview '));
    if (encoding !== 'identity') {
      body = await encode[encoding](body);
      res.setHeader('Content-Encoding', encoding);
    }
    res.setHeader('Content-Length', body.length);
    return res.end(req.method === 'HEAD' ? undefined : body);
  }
  const { size } = await stat(file);
  let start = 0,
    end = size - 1;
  if (extension === '.mp4') {
    res.setHeader('Accept-Ranges', 'bytes');
    const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
    if (range && (range[1] || range[2])) {
      start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
      end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
        return;
      }
      res.statusCode = 206;
      res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    }
  }
  res.setHeader('Content-Length', end - start + 1);
  if (req.method === 'HEAD' || !size) {
    res.end();
    return;
  }
  const stream = createReadStream(file, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}).listen(PORT, '127.0.0.1', () => console.log(`Preview on http://127.0.0.1:${PORT}`));
