#!/usr/bin/env node
// ScaleIQ site checker — runs before every build and in GitHub CI.
// Fails (exit 1) on: JavaScript syntax errors, missing local files referenced from HTML/CSS/JS,
// scripts or stylesheets that index.html does not load,
// and in-site links (/services/ ...) on any page that point to a page the site doesn't have.
// No dependencies: Node 18+ only.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, extname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { readSite } from './pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, process.argv.includes('--dist') ? 'dist' : 'src');
const errors = [], warnings = [];
const rel = p => relative(ROOT, p).split('\\').join('/');

const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(SRC);
const has = webPath => existsSync(join(SRC, webPath.split('?')[0].split('#')[0]));
const isLocal = u => u && !/^(https?:|data:|mailto:|tel:|#|\/\/|javascript:)/i.test(u) && !u.includes('${');

// 1. JavaScript parses
for (const f of files.filter(f => extname(f) === '.js')) {
  try { new vm.Script(readFileSync(f, 'utf8'), { filename: rel(f) }); }
  catch (e) { errors.push(`Syntax error in ${rel(f)}: ${e.message}`); }
}

// 2. Local references exist
const html = readFileSync(join(SRC, 'index.html'), 'utf8');
for (const [, u] of html.matchAll(/(?:src|href)="([^"]+)"/g)) if (isLocal(u) && !has(u)) errors.push(`index.html references missing file: ${u}`);
for (const f of files.filter(f => extname(f) === '.css')) {
  for (const [, raw] of readFileSync(f, 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    if (!isLocal(raw)) continue;
    const target = posix.normalize(posix.join(posix.dirname(rel(f).replace(/^(src|dist)\//, '')), raw));
    if (!has(target)) errors.push(`${rel(f)} references missing file: ${raw}`);
  }
}
const imgs = new Set(files.filter(f => /\.(jpe?g|png|svg|webp|gif|avif)$/i.test(f)).map(f => rel(f).replace(/^(src|dist)\//, '')));
const imgNames = new Set([...imgs].map(p => p.split('/').pop()));
for (const f of files.filter(f => extname(f) === '.js')) {
  const code = readFileSync(f, 'utf8');
  for (const [, p] of code.matchAll(/['"`(]\/((?:img)\/[\w\-./]+\.(?:jpe?g|png|svg|webp|gif|avif))/gi)) if (!imgs.has(p)) errors.push(`${rel(f)} references missing image: ${p}`);
  for (const [, n] of code.matchAll(/['"`]([\w-]+\.(?:jpe?g|png|svg|webp|gif|avif))['"`]/gi)) if (!imgNames.has(n)) errors.push(`${rel(f)} references missing image: ${n}`);
}

// every script and stylesheet is loaded by index.html, so no unused file is left behind
for (const f of files.filter(f => /\.(js|css)$/.test(f))) { const p = rel(f).replace(/^(src|dist)\//, ''); if (!html.includes(`"/${p}`)) errors.push(`${rel(f)} is not loaded by index.html: add it there, or delete the file`); }

// 3. Every link in the menu, the footer and all pages opens a page of the site
const seen = new Set(); let pages = 0, products = [];
if (!errors.length) try {
  const site = readSite(SRC), known = new Set([...site.list, ...site.extra]);
  products = site.list.filter(p => p.startsWith('/products/')).map(p => p.split('/').pop()); pages = known.size;
  const links = (from, h) => { for (const [, u] of h.matchAll(/(?:href|data-href)="([/#][^"]*)"/g)) {
    if (u.startsWith('#/')) { errors.push(`Old kind of link on ${from}: ${u} (write ${u.slice(1)}/)`); continue; }
    if (u[0] === '#' || seen.has(u)) continue; seen.add(u);
    if (u !== '/' && !u.endsWith('/')) errors.push(`Link without / at the end on ${from}: ${u}`);
    if (!known.has(u.replace(/\/$/, '') || '/')) errors.push(`Link to an unknown page on ${from}: ${u}`);
  } };
  links('the menu', site.nav); links('the footer', site.footer);
  for (const path of known) { const p = site.page(path); links(path, p.html); if (/<h1>Page not found/.test(p.html)) errors.push(`${path} is in data/seo.js, but the site has no such page`); }
} catch (e) { errors.push('The pages could not be read: ' + (e.stack || e)); }

// every product needs its picture (the Products page builds img/<product-key>.jpg)
for (const k of products) if (!imgs.has(`img/${k}.jpg`)) errors.push(`Product "${k}" has no picture: add src/img/${k}.jpg`);

// report
const n = files.length;
if (warnings.length) console.warn(warnings.map(w => '  ! ' + w).join('\n'));
if (errors.length) { console.error(`✗ ${errors.length} problem(s) found in ${rel(SRC)}/:\n` + errors.map(e => '  - ' + e).join('\n')); process.exit(1); }
console.log(`✓ ${rel(SRC)}/: ${n} files, ${imgs.size} images, ${pages} pages, ${seen.size} in-site links — JavaScript parses, every referenced file exists, every link has a page.`);
