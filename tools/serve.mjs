#!/usr/bin/env node
// Local server for the ScaleIQ site. No dependencies.
//   npm run dev      → serves src/ on http://localhost:5173 and reloads the browser when a file changes
//   npm run preview  → serves the production build in dist/ on http://localhost:4173 (run `npm run build` first)
// Options: --dir src|dist  --port <number>
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch, existsSync } from 'node:fs';
import { join, dirname, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const DIR = arg('--dir', 'src'), LIVE = DIR === 'src';
const BASE = join(ROOT, DIR), PORT = Number(arg('--port', process.env.PORT || (LIVE ? 5173 : 4173)));
if (!existsSync(join(BASE, 'index.html'))) { console.error(`No ${DIR}/index.html — ${DIR === 'dist' ? 'run `npm run build` first.' : 'is this the project folder?'}`); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8' };
const RELOAD = `<script>(()=>{const s=new EventSource('/__reload');s.onmessage=()=>location.reload();})();</script>`;
const clients = new Set();

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (LIVE && url.pathname === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write('retry: 500\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return;
  }
  let path = decodeURIComponent(url.pathname);
  const isPage = !extname(path), found = existsSync(join(BASE, path));
  // like the live server: /services goes to /services/. In src/ every page is index.html, which builds the page from the address
  if (isPage && !path.endsWith('/') && (LIVE || found)) { res.writeHead(301, { Location: path + '/' + url.search }).end(); return; }
  if (isPage) path = LIVE ? '/index.html' : path + 'index.html';
  const file = normalize(join(BASE, path));
  if (!file.startsWith(BASE + sep) && file !== BASE) { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(file)).isFile()) throw 0;
    let body = await readFile(file);
    if (LIVE && extname(file) === '.html') body = Buffer.from(body.toString().replace('</body>', RELOAD + '</body>'));
    res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    const page = join(BASE, '404.html'), own = isPage && existsSync(page);
    res.writeHead(404, { 'Content-Type': own ? TYPES['.html'] : 'text/plain' }).end(own ? await readFile(page) : `Not found: ${path}`);
  }
}).listen(PORT, () => console.log(`ScaleIQ site (${DIR}/) → http://localhost:${PORT}${LIVE ? '   — reloads when you save a file' : ''}\nPress Ctrl+C to stop.`));

if (LIVE) {
  let t = 0;
  watch(BASE, { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => clients.forEach(c => c.write('data: reload\n\n')), 120); });
}
