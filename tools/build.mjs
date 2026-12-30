#!/usr/bin/env node
// ScaleIQ production build: check → copy src/ to dist/ → add content hashes to CSS/JS links
// (so browsers always fetch the latest version after a deploy) → write one HTML file per page with its own text,
// title and description, plus 404.html, sitemap.xml and robots.txt → write build info.
// No bundler is needed: the site is plain HTML, CSS and JavaScript. No dependencies.
import { rmSync, cpSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { readSite } from './pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src'), DIST = join(ROOT, 'dist');

execSync(`node ${JSON.stringify(join(ROOT, 'tools/check.mjs'))}`, { stdio: 'inherit' });

rmSync(DIST, { recursive: true, force: true });
cpSync(SRC, DIST, { recursive: true });

const indexPath = join(DIST, 'index.html');
let html = readFileSync(indexPath, 'utf8'), n = 0;
html = html.replace(/((?:src|href)=")(\/(?:styles|scripts)\/[^"?]+\.(?:css|js))"/g, (all, attr, path) => {
  const file = join(DIST, path); if (!existsSync(file)) return all;
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10); n++;
  return `${attr}${path}?v=${hash}"`;
});

// one file per page: /services/ is dist/services/index.html
const site = readSite(SRC);
const attr = s => String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const put = (text, find, value) => { if (!find.test(text)) throw new Error('src/index.html no longer has ' + find); return text.replace(find, (all, a, b) => a + value + b); };
// the text waits hidden until the scripts have built the page, so visitors see the same opening as before; without JavaScript it simply shows
const HEAD = '<style>body.pre>*{visibility:hidden}</style>\n<noscript><style>body.pre>*{visibility:visible}.rv{opacity:1;transform:none;filter:none}</style></noscript>\n';
function pageFile(p) {
  let t = html;
  t = put(t, /(<title>)[^<]*(<\/title>)/, attr(p.title));
  for (const [name, value] of [['name="description"', p.desc], ['name="robots"', p.robots], ['property="og:url"', p.url], ['property="og:title"', p.title], ['property="og:description"', p.desc], ['property="og:image"', p.img]])
    t = put(t, new RegExp(`(<meta ${name} content=")[^"]*(")`), attr(value));
  t = put(t, /(<link rel="canonical" href=")[^"]*(")/, attr(p.url));
  t = put(t, /()(<\/head>)/, HEAD);
  t = put(t, /(<body)(>)/, ' class="pre"');
  t = put(t, /(<nav id="nav"[^>]*>)(<\/nav>)/, site.nav);
  t = put(t, /(<main id="view">)(<\/main>)/, p.html);
  return put(t, /(<footer id="footer">)(<\/footer>)/, site.footer);
}
for (const path of [...site.list, ...site.extra]) {
  const p = site.page(path); if (site.list.includes(path) && !p.robots.startsWith('index')) throw new Error(`${path} has no title or description: add it to src/scripts/data/seo.js`);
  if (!existsSync(join(DIST, p.img.slice(site.url.length)))) throw new Error(`${path} shares a missing picture: ${p.img}`);
  mkdirSync(join(DIST, path), { recursive: true }); writeFileSync(join(DIST, path, 'index.html'), pageFile(p));
}
writeFileSync(join(DIST, '404.html'), pageFile(site.page('/404')));
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${site.list.map(p => `  <url><loc>${site.url}${p === '/' ? '/' : p + '/'}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { commit = 'local'; }
writeFileSync(join(DIST, 'build-info.json'), JSON.stringify({ builtAt: new Date().toISOString(), commit: commit.slice(0, 12) }, null, 2) + '\n');

execSync(`node ${JSON.stringify(join(ROOT, 'tools/check.mjs'))} --dist`, { stdio: 'inherit' });
console.log(`✓ Built dist/ (${site.list.length} pages in the sitemap, ${n} stylesheets and scripts fingerprinted). Preview it with: npm run preview`);
