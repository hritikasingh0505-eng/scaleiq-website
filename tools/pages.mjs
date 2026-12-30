// Reads the site without a browser: runs the scripts index.html loads, in the same order, and returns the page list,
// the menu and footer, and each page's text and search details. Used by build.mjs and check.mjs. No dependencies.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

// stands in for anything a browser has (canvas, styles, observers): every property and call gives the same harmless object
const blank = () => { const f = function () {}; const p = new Proxy(f, {
  get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : k === 'length' ? 0 : k in t && k !== 'name' ? t[k] : p,
  set: (t, k, v) => { t[k] = v; return true; }, apply: () => p, construct: () => p }); return p; };

export function readSite(dir) {
  const els = {}, el = s => els[s] || (els[s] = blank());
  const w = { console, URL, Math, JSON, Date, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {},
    location: { pathname: '/', hash: '', origin: '' }, innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, scrollY: 0, matchMedia: () => ({ matches: false, addEventListener() {} }), getComputedStyle: blank, performance: { now: () => 0 },
    localStorage: { getItem: () => null, setItem() {} }, navigator: { userAgent: '' }, history: {}, gsap: blank(), ScrollTrigger: blank(), THREE: blank(), Image: blank(), IntersectionObserver: blank(), ResizeObserver: blank(), Path2D: blank(), CustomEvent: blank(), Event: blank(),
    document: { querySelector: el, getElementById: id => el('#' + id), querySelectorAll: () => [], createElement: blank, createElementNS: blank, addEventListener() {}, removeEventListener() {}, body: blank(), documentElement: blank(), head: blank(), fonts: blank(), readyState: 'loading' },
    SXBUILD: {} };
  w.window = w.self = w.globalThis = w; vm.createContext(w);
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  for (const [, src] of html.matchAll(/<script src="\/(scripts\/[^"?]+)/g)) vm.runInContext(readFileSync(join(dir, src), 'utf8'), w, { filename: src });
  w.SXBUILD.chrome();
  const { list, extra } = w.SXSEO.pages();
  // drawings are left out of the page files: they are made again in the browser, and would make each file many times larger
  const text = h => { for (let b; b !== h;) { b = h; h = h.replace(/<svg\b(?:(?!<svg\b)[\s\S])*?<\/svg>/g, ''); } return h; };
  const page = path => { const p = w.SXBUILD.page(path); return { path, html: text(p.html.replace('<div id="growth"></div>', () => `<div id="growth">${w.GROWTH.page}</div>`)), ...w.SXSEO.meta(path, p.title) }; };
  return { url: w.SITE.url, list, extra, nav: text(els['#nav'].innerHTML), footer: text(els['#footer'].innerHTML), page };
}
