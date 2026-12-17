/* Impact & Growth page. Isometric scenes use the site's own 3D engine (iso3d.js) and shared parts (ig-compare.js).
   GROWTH.html() is the page; GROWTH.mount() runs on every page change and first stops the scenes of the page before. */
(() => {
  if (!window.ISO3D || !window.IGCMP || !IGCMP.lib) return;
  const { box, cyl, tube, person, desk, tank, mat, pointAt, fitTo, truckMesh } = IGCMP.lib, { Mesh, Renderer, U, C30 } = ISO3D;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { plate: '#EDF1F5', edge: '#CBD4DF', road: '#D2DAE3', white: '#F7F9FB', pale: '#DCE3EC', steel: '#9AA7B6', steelD: '#5F7088', navy: '#12263D', navy2: '#1F3A5A', glass: '#2D4F76', glass2: '#4A6E96', gold: '#D8B25A' };
  const cl = v => Math.max(0, Math.min(1, v)), ease = k => 1 - Math.pow(1 - cl(k), 3), rnd = n => { const s = Math.sin(n * 91.7) * 4371.3; return s - Math.floor(s); };
  const I = mat(0, 0, 0), OFF = new Float32Array(16);
  let ROOT = document; const stops = [];   // what has to stop when the page changes

  /* ---------- modelling ---------- */
  function lathe(m, cx, cy, prof, c, seg = 28) { const q = ISO3D.hex(c);
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < seg; i++) { const a = i / seg * 6.28319, b = (i + 1) / seg * 6.28319, [r, z] = prof[k], [s, y] = prof[k + 1], p = (R, A, Z) => [cx + R * Math.cos(A), Z, cy + R * Math.sin(A)];
      m.quad(p(r, a, z), p(s, a, y), p(s, b, y), p(r, b, z), q, 0); } }
  function plate(m, x, y, w, d, c = C.plate) { box(m, x, y, -.5, w, d, .34, C.edge); box(m, x + .12, y + .12, -.16, w - .24, d - .24, .16, c); }
  // an office tower: glass walls, floor edges, mullions, a few lit rooms, parapet and roof plant
  function tower(m, x, y, w, d, n, o = {}) { const fh = o.fh || .95, g = o.glass || C.glass, f = o.frame || C.white; let id = x * 7 + y * 3;
    box(m, x - .25, y - .25, 0, w + .5, d + .5, .12, C.pale);
    for (let k = 0; k < n; k++) { const z = .12 + k * fh, h = fh - .13;
      box(m, x + .07, y + .07, z, w - .14, d - .14, h, g); box(m, x - .05, y - .05, z + h, w + .1, d + .1, .13, f);
      for (const [len, sx] of [[w, 1], [d, 0]]) { const c = Math.round(len / .46), s = len / c;
        for (let i = 0; i <= c; i++) { const u = Math.min(len - .04, i * s); sx ? box(m, x + u, y + d - .07, z, .04, .08, h, f) : box(m, x + w - .07, y + u, z, .08, .04, h, f);
          if (i < c && rnd(++id) < (o.lit == null ? .13 : o.lit)) sx ? box(m, x + u + .06, y + d - .07, z + .12, s - .08, .02, h - .24, C.gold, .25) : box(m, x + w - .07, y + u + .06, z + .12, .02, s - .08, h - .24, C.gold, .25); } } }
    const z = .12 + n * fh; box(m, x + w - .1, y, z, .1, d, .24, f); box(m, x, y + d - .1, z, w, .1, .24, f); box(m, x, y, z, .1, d, .24, f); box(m, x, y, z, w, .1, .24, f);
    box(m, x + w * .15, y + d * .15, z, w * .34, d * .3, .4, C.steel); box(m, x + w * .58, y + d * .2, z, w * .24, d * .24, .3, C.pale); cyl(m, x + w * .7, y + d * .32, z + .3, w * .08, .05, C.steelD, 14); return z; }
  const GL = { A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110', E: '111 100 110 100 111', G: '0111 1000 1011 1001 0111', I: '1 1 1 1 1', L: '100 100 100 100 111', Q: '0110 1001 1001 1011 0111', M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001', O: '0110 1001 1001 1001 0110', P: '110 101 110 100 100', R: '110 101 110 101 101', S: '011 100 010 001 110', U: '101 101 101 101 111', Y: '101 101 010 010 010' };
  const textW = t => [...t].reduce((a, ch) => a + (ch === ' ' ? 2 : GL[ch].split(' ')[0].length + 1), -1);
  function letters(m, t, x, y, z, p) { for (const ch of t) { if (ch === ' ') { x += 2 * p; continue; } const g = GL[ch].split(' '); g.forEach((r, j) => [...r].forEach((b, i) => +b && box(m, x + i * p, y, z + (4 - j) * p, p, .05, p, C.gold, .45))); x += (g[0].length + 1) * p; } }
  function sign(m, t, cx, y, z, p) { const w = textW(t) * p; box(m, cx - w / 2 - p * 2, y, z, w + p * 4, .14, p * 9, C.navy); letters(m, t, cx - w / 2, y + .14, z + p * 2, p); }
  function rig(m, x, y, h = 8) { box(m, x - 1.5, y - 1.5, 0, 3, 3, .18, C.pale); for (const a of [-1, 1]) for (const b of [-1, 1]) tube(m, [x + a, y + b, .1], [x + a, y + b, 1.5], .11, C.steelD, 6);
    box(m, x - 1.3, y - 1.3, 1.4, 2.6, 2.6, .2, C.navy2); const P = (a, b, k) => [x + a * (1 - k * .74), y + b * (1 - k * .74), 1.6 + k * (h - 1.6)], N = 7;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { tube(m, P(a, b, 0), P(a, b, 1), .06, C.navy2, 6); const [c, d] = [-b, a]; for (let i = 0; i < N; i++) { tube(m, P(a, b, i / N), P(c, d, (i + 1) / N), .03, C.steelD, 4); tube(m, P(a, b, (i + 1) / N), P(c, d, (i + 1) / N), .03, C.steelD, 4); } }
    box(m, x - .35, y - .35, h, .7, .7, .3, C.gold); tube(m, [x, y, .2], [x, y, h], .04, C.steel, 6); box(m, x + 1.7, y - 1, 0, 1.6, 2.2, 1, C.white); for (let i = 0; i < 5; i++) tube(m, [x - 2.9, y + 1.8 + i * .16, .16], [x + .8, y + 1.8 + i * .16, .16], .06, C.steel, 6); }
  function column(m, x, y, r, h) { lathe(m, x, y, [[r + .12, 0], [r + .12, .25], [r, .3], [r, h], [r * .7, h + r * .4], [0, h + r * .55]], C.white); for (let z = 1.6; z < h; z += 1.7) { cyl(m, x, y, z, r + .2, .07, C.steelD, 20); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; tube(m, [x + (r + .18) * Math.cos(a), y + (r + .18) * Math.sin(a), z], [x + (r + .18) * Math.cos(a), y + (r + .18) * Math.sin(a), z + .35], .015, C.gold, 3); } }
    tube(m, [x + r + .1, y + r * .4, 0], [x + r + .1, y + r * .4, h], .05, C.steel, 6); }
  function refinery(m, x, y, k = 1) { column(m, x - 2.2, y - 1.6, .55, 6.8 * k); column(m, x - .6, y - 1.8, .42, 5 * k); column(m, x + .8, y - 1.7, .6, 4 * k); tank(m, x + 2.2, y + 1.4, 1.05, 1.3); tank(m, x - .3, y + 1.8, .9, 1.1);
    for (let i = 0; i < 5; i++) { const a = x - 3 + i * 1.4; tube(m, [a, y - .2, 0], [a, y - .2, 1.3], .05, C.steelD, 5); tube(m, [a, y + .4, 0], [a, y + .4, 1.3], .05, C.steelD, 5); tube(m, [a, y - .2, 1.3], [a, y + .4, 1.3], .05, C.steelD, 5); } for (let i = 0; i < 4; i++) tube(m, [x - 3.1, y - .15 + i * .17, 1.4], [x + 2.8, y - .15 + i * .17, 1.4], .055, i === 1 ? C.gold : C.steel, 6); }
  function cooling(m, x, y, s = 1) { lathe(m, x, y, [[1.55, 0], [1.3, 1], [1.08, 2.1], [1, 3], [1.05, 3.6], [1.13, 4]].map(([r, z]) => [r * s, z * s]), C.white, 36); lathe(m, x, y, [[1.13 * s, 4 * s], [1 * s, 4 * s], [.9 * s, 3.2 * s]], C.steel, 36); }
  function solar(m, x, y, a, b) { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const u = x + i * 1.5, v = y + j * 1.25, q = ISO3D.hex(C.glass), p = (X, Y, Z) => [X, Z, Y]; tube(m, [u + .6, v + .4, 0], [u + .6, v + .4, .4], .04, C.steelD, 4);
    m.quad(p(u, v, .62), p(u, v + .85, .22), p(u + 1.3, v + .85, .22), p(u + 1.3, v, .62), q, 0); for (let k = 0; k <= 3; k++) tube(m, [u + k * .43, v, .64], [u + k * .43, v + .85, .24], .014, C.pale, 3); } }
  function rack(m, x, y, h = 1.7) { box(m, x, y, 0, .8, .8, h, C.navy); for (let z = .18; z < h - .1; z += .2) { box(m, x + .08, y + .8, z, .64, .02, .1, C.glass2); box(m, x + .6, y + .82, z + .03, .06, .015, .05, C.gold, .9); } }
  const road = (m, a, b, w = 1.2) => box(m, Math.min(a[0], b[0]) - w / 2, Math.min(a[1], b[1]) - w / 2, 0, Math.abs(a[0] - b[0]) + w, Math.abs(a[1] - b[1]) + w, .03, C.road);
  const strip = (m, p, r = .07, z = .08) => { for (let i = 0; i < p.length - 1; i++) box(m, Math.min(p[i][0], p[i + 1][0]) - r, Math.min(p[i][1], p[i + 1][1]) - r, z - .05, Math.abs(p[i][0] - p[i + 1][0]) + 2 * r, Math.abs(p[i][1] - p[i + 1][1]) + 2 * r, .07, C.gold, .35); };
  const arcPts = (a, b, h, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u + (k === 2 ? Math.sin(u * Math.PI) * h : 0)); });
  const line3 = (m, p, r = .06) => { for (let i = 0; i < p.length - 1; i++) tube(m, p[i], p[i + 1], r, C.gold, 6, .45); };

  /* ---------- scene runner ---------- */
  function Scene(id, o = {}) { this.el = ROOT.getElementById(id); this.parts = []; this.o = o; }
  // part: built once. rise = seconds until it grows from the ground; dim = 0..1 or a function; at = own movement
  Scene.prototype.add = function (build, p = {}) { const m = new Mesh(); build(m); this.parts.push({ m, ...p }); return this; };
  Scene.prototype.flow = function (pts, n = 2, sp = .16, r = .15, p = {}) { const P = pts.map(q => [q[0], q[1], q[2] == null ? .14 : q[2]]); for (let i = 0; i < n; i++) this.add(m => cyl(m, 0, 0, -r * .5, r, r, C.gold, 10, 1), { free: 1, ...p, at: t => { const [x, y, z] = pointAt(P, (t * sp + i / n) % 1); return mat(x, z, y); } }); return this; };
  Scene.prototype.run = function () { const { el, parts, o } = this, cv = el.querySelector('canvas'); let R; try { R = new Renderer(cv, { shadow: 2048, keep: o.still }); } catch (e) { return this; }
    let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], r = [1e9, 1e9, -1e9, -1e9];
    parts.forEach(({ m, free }) => { if (free) return; for (let i = 0; i < m.p.length; i += 3) { const [x, y, z] = [m.p[i], m.p[i + 1], m.p[i + 2]], u = (x - z) * C30 * U, v = ((x + z) / 2 - y) * U; b = [Math.min(b[0], x), Math.min(b[1], y), Math.min(b[2], z), Math.max(b[3], x), Math.max(b[4], y), Math.max(b[5], z)]; r = [Math.min(r[0], u), Math.min(r[1], v), Math.max(r[2], u), Math.max(r[3], v)]; } });
    b[4] += .6; const rect = o.rect || [r[0], r[1], r[2] - r[0], r[3] - r[1]]; let T = reduce || o.still ? 30 : 0, last = 0, on = false, raf = 0;
    const dims = parts.map(() => null); R.bg = o.bg || [1, 1, 1];
    R.add({ mesh: new Mesh(), bb: b, dyn: parts.map((p, i) => ({ mesh: p.m, at: () => {
      const want = typeof p.dim === 'function' ? p.dim(T) : p.dim || 0; dims[i] = dims[i] == null || reduce ? want : dims[i] + (want - dims[i]) * .09;
      if (p.hide && p.hide(T)) return OFF; let M = p.at ? p.at(T) : I; if (p.rise != null) { const k = ease((T - p.rise) / 1.3); if (k <= 0) return OFF; M = mat(0, 0, 0, 1, k, 1); }
      return { m: M, dim: dims[i] }; } })) });
    const tags = [...el.querySelectorAll('.tag')];
    const frame = now => { raf = 0; if (last && !reduce) T += Math.min(.5, (now - last) / 1000); last = now; const w = cv.clientWidth, h = cv.clientHeight; if (w && h) { const vb = o.view && o.view(w, h) || fitTo(rect, w / h, .02); R.setView(vb); R.draw(T);
        tags.forEach(g => { const [x, y, z] = o.tags[g.dataset.at], u = ((x - y) * C30 * U - vb[0]) / vb[2] * w, v = (((x + y) / 2 - z) * U - vb[1]) / vb[3] * h; g.style.transform = `translate(${u.toFixed(1)}px,${v.toFixed(1)}px) translate(-50%,-100%)`; }); }
      if (on && !(o.still && T > 31)) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(e => { on = e[0].isIntersecting; last = 0; if (on && !raf) raf = requestAnimationFrame(frame); }, { threshold: o.still ? [0, .3, .6, .9] : 0 }); io.observe(el); // a still picture is drawn again as it scrolls into view and when the tab is opened
    const vis = () => { if (on && !raf && !document.hidden) raf = requestAnimationFrame(frame); }; if (o.still) document.addEventListener('visibilitychange', vis);
    const ro = new ResizeObserver(() => { if (on && !raf) raf = requestAnimationFrame(frame); }); ro.observe(el);
    stops.push(() => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', vis); const x = R.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }); return this; };

  // each scene is built just before it comes on screen
  const later = (id, f) => { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); f(); } }, { rootMargin: '350px' }); io.observe(ROOT.getElementById(id)); stops.push(() => io.disconnect()); };

  function growth() {

  /* ---------- 1 hero: a specialist company on the coast; its gold lines reach three energy markets, which then come to life ---------- */
  later('v-hero', () => { const s = new Scene('v-hero'), SEA = '#6C8FB2', grow = (b, rise) => s.add(b, { rise });
    s.add(m => { box(m, -8, -6, -1, 16, 12, .5, C.navy2); box(m, -8, -6, -.5, 16, 12, .3, SEA); box(m, -8, -6, -.2, 5.4, 12, .2, C.plate); box(m, -2.6, -6, -.2, .16, 12, .26, C.edge); road(m, [-3.5, -5.4], [-3.5, 5.4], .8); box(m, -2.6, 3.5, -.1, 3.4, .7, .24, C.pale); for (let x = -2; x < 1; x += .9) for (const y of [3.6, 4.1]) tube(m, [x, y, -.2], [x, y, 0], .06, C.steelD, 5); });
    // the company: workshop, yard and mast
    s.add(m => { tower(m, -7.2, .6, 2.9, 3, 2, { glass: C.navy2, lit: .2 }); box(m, -7.2, 3.62, 1.55, 2.9, .06, .32, C.gold, .4); tube(m, [-6.6, 1.2, 2], [-6.6, 1.2, 4.4], .05, C.steelD, 5); cyl(m, -6.6, 1.2, 4.3, .14, .18, C.gold, 10, .6); tank(m, -6.2, -2, .9, 1.2); tank(m, -6.2, -4.3, .9, 1.2); });
    // gold lines leave the company one after another
    const L = [[[-4.2, 2.4], [-1, 2.4], [-1, .2], [2, .2]], [[-4.2, 1.6], [-1.8, 1.6], [-1.8, -4.4], [6.4, -4.4]], [[-4.2, 3.1], [-3, 3.1], [-3, 3.85], [.7, 3.85]]], at = [.5, 1.7, 2.9], Z = [-.12, -.12, .22];
    L.forEach((p, i) => { const q = p.map(([x, y]) => [x, y, i === 2 ? .2 : .06]), len = 14; for (let k = 0; k < len; k++) { const a = pointAt(q, k / len), b = pointAt(q, (k + 1) / len), st = at[i] + k * .07, c = []; // keep corners square
        c.push(a); p.forEach(([x, y]) => { if ((x - a[0]) * (x - b[0]) <= 0 && (y - a[1]) * (y - b[1]) <= 0 && Math.abs(a[0] - b[0]) > .01 && Math.abs(a[1] - b[1]) > .01) c.push([x, y, a[2]]); }); c.push(b); s.add(m => strip(m, c, .06, a[2] + .02), { hide: t => t < st }); }
      s.flow(q.map(v => [v[0], v[1], v[2] + .1]), 2, .13, .15, { hide: t => t < at[i] + 1.4 }); });
    // offshore platform
    grow(m => { const x = 3.6, y = .2; for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) tube(m, [x + a * 1.15, y + b * 1.15, -.2], [x + a, y + b, 2], .13, C.gold, 8); for (const a of [-1.2, 1.2]) { tube(m, [x - 1.3, y + a * 1.1, .2], [x + 1.2, y + a, 1.8], .05, C.steelD, 5); tube(m, [x + a * 1.1, y - 1.3, .2], [x + a, y + 1.2, 1.8], .05, C.steelD, 5); }
      box(m, x - 1.7, y - 1.7, 1.9, 3.4, 3.4, .24, C.white); box(m, x - 1.5, y - 1.5, 2.14, 1.3, 2.6, .9, C.navy2); box(m, x - 1.5, y + 1.12, 2.5, 1.3, .04, .26, C.gold, .5); box(m, x - 1.7, y - 1.7, 3.04, 1.7, 1.7, .12, C.pale); cyl(m, x - .85, y - .85, 3.17, .6, .04, C.gold, 24);
      const P = (a, b, k) => [x + .8 + a * .6 * (1 - k * .7), y + b * .6 * (1 - k * .7), 2.14 + k * 3.6]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { tube(m, P(a, b, 0), P(a, b, 1), .05, C.navy2, 5); for (let i = 0; i < 5; i++) { tube(m, P(a, b, i / 5), P(-b, a, (i + 1) / 5), .025, C.steelD, 4); tube(m, P(a, b, (i + 1) / 5), P(-b, a, (i + 1) / 5), .025, C.steelD, 4); } } box(m, x + .55, y - .25, 5.7, .5, .5, .22, C.gold); }, at[0] + 1);
    // wind farm: the blades keep turning
    [.6, 3.5, 6.4].forEach((x, i) => { const y = -4.4, h = 5.2, st = at[1] + .7 + i * .35; grow(m => { cyl(m, x, y, -.2, .42, .4, C.gold, 18); lathe(m, x, y, [[.17, 0], [.09, h]], C.white, 14); box(m, x - .14, y - .4, h - .05, .28, .8, .28, C.white); }, st);
      s.add(m => { const q = ISO3D.hex('#8FA3BA'); for (let k = 0; k < 3; k++) { const a = k * 2.0944, c = Math.cos(a), n = Math.sin(a), p = (u, v) => [u * c - v * n, u * n + v * c, 0]; m.quad(p(0, -.07), p(.7, -.17), p(.7, .1), p(0, .07), q, .12); m.quad(p(.7, -.17), p(2.15, -.03), p(2.15, .03), p(.7, .1), q, .12); } cyl(m, 0, 0, -.13, .12, .26, C.gold, 12, .3); },
        { free: 1, hide: t => t < st + .9, at: t => { const k = ease((t - st - .9) / .7), a = t * 1.1 + i * .8, c = Math.cos(a) * k, n = Math.sin(a) * k; return new Float32Array([c, n, 0, 0, -n, c, 0, 0, 0, 0, 1, 0, x, h + .1, y + .5, 1]); } }); });
    s.add(m => box(m, .6, -4.4, 7.4, .1, .1, .1, C.white), { hide: () => true }); // room for the blade tips
    // gas carrier comes in to the jetty
    s.add(m => { const q = ISO3D.hex(C.navy), g = ISO3D.hex(C.white), H = [[-2.3, -.65], [1.6, -.65], [2.6, 0], [1.6, .65], [-2.3, .65]]; H.forEach(([a, b], i) => { const [c, d] = H[(i + 1) % 5]; m.quad([a, -.2, b], [c, -.2, d], [c, .55, d], [a, .55, b], q, 0); m.tri([0, .55, 0], [c, .55, d], [a, .55, b], g, 0); }); box(m, -2.25, .655, .25, 3.8, .02, .1, C.gold, .4);
      for (const x of [-.7, .35, 1.4]) lathe(m, x, 0, [[.46, .5], [.46, .72], [.38, .95], [.2, 1.1], [0, 1.15]], C.pale, 20); box(m, -2.1, -.5, .55, .8, 1, .9, C.white); box(m, -1.29, -.42, 1.1, .02, .84, .18, C.glass); box(m, -1.95, -.2, 1.45, .35, .4, .4, C.gold); }, { free: 1, at: t => mat(5.2 - 1.6 * ease((t - 1) / 4), Math.sin(t * .9) * .03, 4.3) });
    s.run(); });
  /* ---------- 3 identity: one panel open at a time ---------- */
  { const it = [...ROOT.querySelectorAll('.op-i')], bs = it.map(x => x.firstElementChild), open = i => it.forEach((x, k) => { x.classList.toggle('on', k === i); bs[k].setAttribute('aria-expanded', k === i); });
    bs.forEach((b, i) => { b.addEventListener('click', () => open(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (i + d + it.length) % it.length; open(k); bs[k].focus(); }); }); }

  /* ---------- 4 capabilities: two gold lines weave past the three points, across on wide screens and down on small ones ---------- */
  { const ul = ROOT.querySelector('.abc'), li = [...ul.querySelectorAll('li')], svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('aria-hidden', 'true'); ul.prepend(svg);
    const draw = () => { const tall = innerWidth < 1000, [g, G, rc, rb] = tall ? [11, 21, 30, 17] : [18, 36, 40, 25], W = ul.clientWidth, H = ul.clientHeight;
      // u runs along the row of points, v runs across it
      const box = li.map(x => { const a = [x.offsetLeft, x.offsetLeft + x.offsetWidth], b = [x.offsetTop, x.offsetTop + x.offsetHeight]; return tall ? [...b, ...a] : [...a, ...b]; });
      const P = (u, v) => tall ? `${v} ${u}` : `${u} ${v}`, ring = (i, o) => { const [a, b, c, d] = box[i]; return { a: a - o, b: b + o, c: c - o, d: d + o, r: rc + o }; }, arc = (r, s, u, v) => `A${r} ${r} 0 0 ${tall ? 1 - s : s} ${P(u, v)}`;
      const weave = (o, from, to) => { const [x, y, z] = o.map((k, i) => ring(i, k)); return `M${P(from, x.d)}L${P(x.a + x.r, x.d)}` + arc(x.r, 1, x.a, x.d - x.r) + `L${P(x.a, x.c + x.r)}` + arc(x.r, 1, x.a + x.r, x.c) + `L${P(x.b - x.r, x.c)}` + arc(x.r, 1, x.b, x.c + x.r)
        + `L${P(y.a, y.d - y.r)}` + arc(y.r, 0, y.a + y.r, y.d) + `L${P(y.b - y.r, y.d)}` + arc(y.r, 0, y.b, y.d - y.r)
        + `L${P(z.a, z.c + z.r)}` + arc(z.r, 1, z.a + z.r, z.c) + `L${P(z.b - z.r, z.c)}` + arc(z.r, 1, z.b, z.c + z.r) + `L${P(z.b, z.d - z.r)}` + arc(z.r, 1, z.b - z.r, z.d) + `L${P(to, z.d)}`; };
      const mid = i => (box[i][0] + box[i][1]) / 2, s = box[0][1] - rc, t = box[2][0] + rc, at = (u, v) => { const [x, y] = P(u, v).split(' '); return `cx="${x}" cy="${y}"`; };
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      svg.innerHTML = `<path d="${weave([g, G, g], s, t)}"/><path d="${weave([G, g, G], mid(0), mid(2))}"/><circle class="dot" ${at(s, box[0][3] + g)} r="6"/><circle class="dot" ${at(t, box[2][3] + g)} r="6"/>`
        + [0, 1, 2].map(i => { const [x, y] = P(mid(i), box[i][3] + G).split(' '), k = i === 1 ? ' b' : ''; return `<circle class="let${k}" cx="${x}" cy="${y}" r="${rb}"/><text class="${k.trim()}" x="${x}" y="${+y + 8}">${'ABC'[i]}</text>`; }).join(''); };
    const ro = new ResizeObserver(draw); ro.observe(ul); stops.push(() => ro.disconnect()); }
  /* ---------- 5 Oges: raised map, north at the top ---------- */
  later('v-map', () => { const L = { africa: [[-17, 21], [-16, 15], [-17, 12.5], [-13, 9], [-8, 4.5], [-3, 5], [2, 6], [5, 4.5], [9, 4], [9.5, 1], [9, -1], [12, -5], [13.5, -9], [12, -17], [15, -27], [18, -33], [20, -35], [26, -34], [31, -30], [33, -26], [35.5, -24], [35, -20], [40.5, -15.5], [40.5, -10.5], [39, -6], [41.5, -2], [46, 2.5], [51, 11.5], [44, 11], [43, 12], [39.5, 15.5], [37, 21], [34, 27], [32.5, 30], [32, 31.3], [25, 31.7], [20, 31], [19, 30.3], [15, 32.3], [11, 33.5], [10.5, 37], [3, 37], [-2, 35.2], [-6, 35.8], [-9.5, 31], [-13, 27.7]],
      mada: [[44, -25], [47, -25], [50, -16], [49.3, -12], [44.5, -17], [43.5, -22]],
      me: [[34.5, 31], [36, 36.5], [42, 37.2], [45, 39], [48.5, 38.5], [50, 37], [54, 37], [60.5, 36.5], [61, 31], [61.5, 25.2], [57, 27], [52, 27.5], [49, 30], [48, 29.8], [50, 26.5], [51.5, 24.5], [54, 24.2], [56, 26], [56.5, 24.5], [59.8, 22.5], [57.5, 19], [52, 15.5], [45, 12.8], [43, 13], [42.5, 16.5], [39, 21], [35, 28]],
      india: [[68.5, 23.7], [71, 24.5], [70, 28], [74, 31.5], [73, 36.8], [80, 35.8], [79, 31], [81, 30], [84, 27.5], [88, 26.5], [92, 27.8], [97, 28.5], [95, 26], [93, 22.5], [91.5, 23], [92, 25], [89, 25.5], [88.5, 22], [87, 21], [82, 16.5], [80, 13.5], [79.8, 10.3], [77.5, 8], [76, 10], [73, 16], [72.7, 20.5], [70, 21]] };
    const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
    const K = .25, g = (lon, lat, z = 0) => { const e = (lon - 38) * K, n = -lat * K * 1.25; return [(e + n) * .7071, (n - e) * .7071, z]; }; // turned so that north points up the screen
    const H = { india: [1.15, C.gold], me: [.7, C.glass], africa: [.5, '#9FB0C4'], mada: [.5, '#9FB0C4'] }, s = new Scene('v-map', { still: true, tags: { india: g(88, 34, 1.4), me: g(46, 33, 1.6), africa: g(12, 14, 1.2) } });
    Object.keys(L).forEach((k, n) => s.add(m => { let r = 0; for (let y = -36; y < 40; y += 1.5, r++) for (let x = -18 + (r % 2) * .95; x < 98; x += 1.9) if (inside(L[k], x, y)) { const [a, b] = g(x, y); cyl(m, a, b, 0, .235, H[k][0] + rnd(x * 3 + y) * .14, H[k][1], 6, k === 'india' ? .1 : 0); } }, { rise: k === 'india' ? 0 : .8 + n * .35 }));
    [[[51, 25], .75, 1.6], [[32, 2], .55, 2.4]].forEach(([q, z, st]) => { const p = arcPts(g(77, 20, 1.3), g(...q, z), 2.6); s.add(m => line3(m, p, .045), { hide: t => t < st }); }); s.run(); });

  /* ---------- 6 the ScaleIQ universe: the parent company at the center, its companies around it ---------- */
  later('v-uni', () => { const S = [[0, 0], [10.5, -3], [-3, -10.5], [-10.5, 3], [3, 10.5]], T = [4.4, 5.6, 5.2, 4.6, 3.6], s = new Scene('v-uni', { still: true, bg: [.07, .13, .2], tags: { scaleiq: [0, 0, 9.8], oges: [-10.5, 3, 6.9], you: [10.5, -3, 7.2] } });
    S.forEach(([x, y], i) => s.add(m => { cyl(m, x, y, -.7, 3.7, .5, C.navy2, 48); cyl(m, x, y, -.2, 3.5, .2, i < 2 || i === 3 ? C.plate : '#8C9DB1', 48); cyl(m, x, y, -.26, 3.74, .07, C.gold, 48, i < 2 || i === 3 ? .4 : 0, false);
      if (i === 0) { tower(m, x - 1.9, y - 1.9, 3.8, 3.8, 8, { glass: C.navy2, lit: .25 }); sign(m, 'SCALEIQ', x, y + 1.96, 6.5, .12); } if (i === 1) { tower(m, x - 1.4, y - 1.6, 2.2, 3, 5); tower(m, x + .8, y - 1, 1.4, 2.4, 3, { glass: C.navy2 }); }
      if (i === 2) { tower(m, x - 1.8, y - 1.4, 3.6, 2, 4); } if (i === 3) { tower(m, x - 1.5, y - 1.5, 3, 3, 5, { glass: C.glass, lit: .2 }); sign(m, 'OGES', x, y + 1.56, 3.8, .12); } if (i === 4) { tower(m, x - 2, y - 1.2, 4, 2.4, 2); } }, { rise: i * .4, dim: i < 2 || i === 3 ? 0 : .5 }));
    [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]].forEach(([a, b], i) => { const A = S[a], B = S[b], l = Math.hypot(A[0] - B[0], A[1] - B[1]), u = (B[0] - A[0]) / l * 3.6, v = (B[1] - A[1]) / l * 3.6, p = [[A[0] + u, A[1] + v, -.1], [B[0] - u, B[1] - v, -.1]], st = 1.6 + i * .25; s.add(m => line3(m, p, .06), { hide: t => t < st }); }); s.run(); });
  }

  const html = `<section class="hero"><div class="wrap"><div class="txt">
  <h1><em class="gold-t">Enterprise scale</em> for specialist energy technology companies</h1>
  <p>ScaleIQ acquires specialist energy technology companies and gives them the reach, investment and delivery strength to compete for enterprise work. Each company keeps its name and its leaders.</p>
  <div class="btns"><a class="btn gold" href="#/contact/founders">Become a portfolio company <span class="arrow"></span></a><a class="btn line" href="#oges">View the Oges example <span class="arrow"></span></a></div></div>
  <div class="viz" id="v-hero" role="img" aria-label="A specialist energy company on the coast, with gold lines reaching out to an offshore platform, a wind farm and a gas carrier"><canvas></canvas></div>
</div></section>

<section class="limit"><div class="wrap">
  <div class="head"><h2>From specialist strength <em class="gold-t">to enterprise scale</em></h2><p>Deep domain expertise earns client trust. Competing for major energy programs also demands commercial scale, market coverage and AI investment, which are difficult to build independently.</p></div>
  <div class="grow"><svg class="art" viewBox="0 0 570 462" aria-hidden="true"><circle cx="230" cy="235" r="224" fill="#fff" class="rim"/><circle cx="230" cy="290" r="170" fill="#EEF2F7"/><circle cx="230" cy="345" r="115" fill="#F5E6C1"/><circle cx="230" cy="400" r="60" fill="#D8B25A"/><text x="230" y="395">Specialist</text><text x="230" y="417">strength</text><path d="M264 65H560"/><circle cx="560" cy="65" r="5" fill="#D8B25A"/><svg x="209" y="44" width="42" height="42" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 43h38M9 43V25h9v18M19.500 43V15h9v28M30 43V5h9v38M33 12h3M33 19h3M33 26h3M33 33h3M22.500 22h3M22.500 29h3"/></svg><path d="M264 175H560"/><circle cx="560" cy="175" r="5" fill="#D8B25A"/><svg x="209" y="154" width="42" height="42" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M5 24h38M24 5c6 5 8.500 12 8.500 19S30 38 24 43c-6-5-8.500-12-8.500-19S18 10 24 5zM8 14.500h32M8 33.500h32"/></svg><path d="M264 285H560"/><circle cx="560" cy="285" r="5" fill="#D8B25A"/><svg x="209" y="264" width="42" height="42" viewBox="0 0 48 48" aria-hidden="true"><rect x="11" y="11" width="26" height="26" rx="4"/><path d="M18 4v7M24 4v7M30 4v7M18 37v7M24 37v7M30 37v7M4 18h7M4 24h7M4 30h7M37 18h7M37 24h7M37 30h7M17 30l4-12 4 12M18.500 26.500h5M30 18v12"/></svg><path d="M300 400H560"/><circle cx="560" cy="400" r="5" fill="#D8B25A"/></svg><ol>
    <li><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 43h38M9 43V25h9v18M19.500 43V15h9v28M30 43V5h9v38M33 12h3M33 19h3M33 26h3M33 33h3M22.500 22h3M22.500 29h3"/></svg><h3>Commercial scale</h3><p>Large energy companies award work through major tenders and look for partners with the scale to deliver.</p></li>
    <li><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M5 24h38M24 5c6 5 8.500 12 8.500 19S30 38 24 43c-6-5-8.500-12-8.500-19S18 10 24 5zM8 14.500h32M8 33.500h32"/></svg><h3>Market coverage</h3><p>An enterprise sales organization with international reach takes years to establish.</p></li>
    <li><svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><rect x="11" y="11" width="26" height="26" rx="4"/><path d="M18 4v7M24 4v7M30 4v7M18 37v7M24 37v7M30 37v7M4 18h7M4 24h7M4 30h7M37 18h7M37 24h7M37 30h7M17 30l4-12 4 12M18.500 26.500h5M30 18v12"/></svg><h3>AI investment</h3><p>New AI products require sustained capital before they generate commercial returns.</p></li>
    <li class="core">ScaleIQ brings these capabilities to specialist companies while preserving the strengths that differentiate them.</li>
  </ol></div>
</div></section>

<section class="keep"><div class="wrap">
  <div class="head"><h2>Growth that <em class="gold-t">preserves identity</em></h2><p>Portfolio companies join ScaleIQ with established market credibility. The foundations of that credibility remain in place.</p></div>
  <div class="op"><div class="op-row">
    <div class="op-i on"><button type="button" class="op-b" id="op-b0" aria-expanded="true" aria-controls="op-p0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h9l7 8-8 8-8-7zM8.5 8.5h.01"/></svg><span>Brand</span></button>
      <div class="op-p" id="op-p0" role="region" aria-labelledby="op-b0"><div><h3>Brand</h3><p>The company continues to serve the market under its established name.</p><b>What stays in place</b><ul><li>Company name</li><li>Market presence</li></ul></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h9l7 8-8 8-8-7zM8.5 8.5h.01"/></svg></div></div>
    <div class="op-i"><button type="button" class="op-b" id="op-b1" aria-expanded="false" aria-controls="op-p1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.6-4 3.3-6 7-6s6.400 2 7 6"/></svg><span>Leadership</span></button>
      <div class="op-p" id="op-p1" role="region" aria-labelledby="op-b1"><div><h3>Leadership</h3><p>The existing leadership team continues to run the business.</p><b>What stays in place</b><ul><li>Existing leadership team</li><li>Day-to-day direction of the business</li></ul></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.6-4 3.3-6 7-6s6.400 2 7 6"/></svg></div></div>
    <div class="op-i"><button type="button" class="op-b" id="op-b2" aria-expanded="false" aria-controls="op-p2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-4 4v-4H4zM8 9.500h8M8 12.500h5"/></svg><span>Client relationships</span></button>
      <div class="op-p" id="op-p2" role="region" aria-labelledby="op-b2"><div><h3>Client relationships</h3><p>Accounts remain with the teams that understand each client's operations.</p><b>What stays in place</b><ul><li>Established account teams</li><li>Knowledge of each client's operations</li></ul></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H11l-4 4v-4H4zM8 9.500h8M8 12.500h5"/></svg></div></div>
    <div class="op-i"><button type="button" class="op-b" id="op-b3" aria-expanded="false" aria-controls="op-p3"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15.200 10"/></svg><span>Intellectual property</span></button>
      <div class="op-p" id="op-p3" role="region" aria-labelledby="op-b3"><div><h3>Intellectual property</h3><p>Proprietary products and technical knowledge remain with the company.</p><b>What stays in place</b><ul><li>Proprietary products</li><li>Technical knowledge</li></ul></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7.500 3v5.500c0 4.500-3 7.700-7.500 9.500-4.500-1.800-7.500-5-7.500-9.500V6zM9 12l2.200 2.200L15.200 10"/></svg></div></div>
    <div class="op-i"><button type="button" class="op-b" id="op-b4" aria-expanded="false" aria-controls="op-p4"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/></svg><span>Delivery</span></button>
      <div class="op-p" id="op-p4" role="region" aria-labelledby="op-b4"><div><h3>Delivery</h3><p>Domain specialists retain leadership of project delivery.</p><b>What stays in place</b><ul><li>Specialist-led projects</li><li>Domain expertise within delivery teams</li></ul></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/></svg></div></div>
  </div></div>
</div></section>

<section class="adds"><div class="wrap">
  <div class="head"><h2>Shared capabilities <em class="gold-t">for enterprise growth</em></h2><p>ScaleIQ complements domain expertise with coordinated investment in market access, AI and delivery.</p></div>
  <ul class="abc"><!-- the gold lines are drawn by the script -->
    <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><h3>Enterprise market access</h3><p>Coordinated go-to-market and technology partnerships support access to larger accounts, major tenders and new regions.</p></li>
    <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6zM10 10h4v4h-4zM9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3"/></svg><h3>AI-led product development</h3><p>Investment turns proprietary expertise into AI-enabled products that can serve clients across the group.</p></li>
    <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/></svg><h3>Scalable delivery</h3><p>AI embedded in delivery workflows supports consistent execution, efficient projects and capacity to scale.</p></li>
  </ul>
</div></section>

<section class="oges" id="oges"><div class="wrap">
  <div class="head"><h2>Oges: extending <em class="gold-t">an established upstream business</em></h2><p>Oges brings deep expertise in upstream oil and gas. As part of ScaleIQ, it now takes that expertise to new regions, new client segments and new AI services. <a class="more" href="#/resources/case-studies">View Oges case studies</a></p></div>
  <div class="viz map" id="v-map" role="img" aria-label="Raised map showing India linked to the Middle East and Africa"><canvas></canvas><span class="tag hot" data-at="india">India</span><span class="tag" data-at="me">Middle East</span><span class="tag" data-at="africa">Africa</span></div>
  <dl class="shift">
    <div><dt>Geographic reach</dt><dd>India</dd><dd>India, the Middle East and Africa</dd></div>
    <div><dt>Client segments</dt><dd>Exploration and production</dd><dd>Drilling contractors, downstream and renewables added</dd></div>
    <div><dt>Go-to-market</dt><dd>Direct engagement and smaller tenders</dd><dd>Partner-supported engagement on larger opportunities</dd></div>
    <div><dt>Service portfolio</dt><dd>Upstream domain expertise</dd><dd>High-complexity AI services delivered as software</dd></div>
  </dl>
</div></section>

<section class="uni"><div class="wrap two">
  <div class="viz" id="v-uni" role="img" aria-label="ScaleIQ, the parent company, at the center, joined by gold lines to Oges and other companies on their own platforms"><canvas></canvas></div>
  <div class="txt">
    <h2>Collective strength <em class="gold-t">across the group</em></h2>
    <p>The ScaleIQ universe connects specialist energy technology companies under one parent company, with 715+ energy experts, 378+ projects delivered and 171+ customers. As the group expands, so do the opportunities available to each company.</p>
    <ul>
      <li><h3>Cross-portfolio growth</h3><p>Solutions developed by one company can be introduced to clients across the group.</p></li>
      <li><h3>Integrated expertise</h3><p>Companies can combine complementary capabilities to address complex client requirements.</p></li>
      <li><h3>Shared AI knowledge</h3><p>Methods proven in one company can inform product development and delivery in others.</p></li>
    </ul>
  </div>
</div></section>

<section class="end"><div class="wrap">
  <h2>Explore <em class="gold-t">a strategic partnership</em></h2>
  <p>ScaleIQ works with founders and leadership teams of profitable, domain-focused energy technology companies. The process begins with a confidential discussion of growth priorities.</p>
  <a class="btn gold" href="#/contact/founders">Become a portfolio company <span class="arrow"></span></a>
</div></section>`;
  const crumb = () => SXCRUMB([['Home', '/'], ['Portfolio'], ['Impact & Growth']]);
  function mount() { stops.splice(0).forEach(f => f()); ROOT = document;
    const co = document.getElementById('v-company'); if (co && window.COTOWER) { stops.push(COTOWER(co)); return; }
    const ab = document.getElementById('v-about'); if (ab && window.ABOUTHERO) { stops.push(ABOUTHERO(ab)); return; }
    const host = document.getElementById('growth'); if (!host) return;
    const css = document.querySelector('link[href*="growth-page.css"]').getAttribute('href');   // the link in index.html carries the build's ?v= version, so visitors always get the latest file
    ROOT = host.attachShadow({ mode: 'open' }); ROOT.innerHTML = `<link rel="stylesheet" href="${css}"><div class="igp" style="visibility:hidden">${html}</div>`;
    ROOT.querySelector('a[href="#oges"]').addEventListener('click', e => { e.preventDefault(); ROOT.getElementById('oges').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    growth(); }
  window.GROWTH = { html: () => crumb() + '<div id="growth"></div>', mount };
})();