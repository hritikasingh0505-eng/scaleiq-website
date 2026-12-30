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

  /* ---------- 1 hero: drawn by growth-hero.js ---------- */
  if (window.GROWTHHERO) stops.push(GROWTHHERO(ROOT.getElementById('v-hero')));
  /* ---------- 2 what ScaleIQ adds: one panel open at a time ---------- */
  { const it = [...ROOT.querySelectorAll('.op-i')], bs = it.map(x => x.firstElementChild), open = i => it.forEach((x, k) => { x.classList.toggle('on', k === i); bs[k].setAttribute('aria-expanded', k === i); });
    bs.forEach((b, i) => { b.addEventListener('click', () => open(i)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (i + d + it.length) % it.length; open(k); bs[k].focus(); }); }); }
  /* ---------- 5 Oges: one picture for each result, all three on the same size of ground ---------- */
  const PIC = { rect: [-10.7 * U, -8.2 * U, 21.4 * U, 15.1 * U] }, ground = m => { box(m, -6, -6, -.6, 12, 12, .4, C.edge); box(m, -5.88, -5.88, -.2, 11.76, 11.76, .2, C.plate); };
  // an oil field: a pad with a pump on it
  const pump = (m, x, y) => { box(m, x - 1.15, y - .8, 0, 2.3, 1.6, .1, C.pale); box(m, x - .85, y - .24, .1, 1.5, .48, .12, C.steelD); for (const d of [-.2, .2]) { tube(m, [x - .3, y + d, .2], [x, y, 1.3], .05, C.navy2, 6); tube(m, [x + .3, y + d, .2], [x, y, 1.3], .05, C.navy2, 6); }
    tube(m, [x - .85, y, 1.18], [x + .78, y, 1.46], .085, C.navy, 8); box(m, x + .7, y - .1, 1.05, .2, .2, .56, C.gold, .15); tube(m, [x + .82, y, .1], [x + .82, y, 1.1], .025, C.steelD, 5); box(m, x - .95, y - .2, .5, .34, .4, .56, C.navy2); tube(m, [x - .82, y, .9], [x - .82, y, 1.2], .035, C.steelD, 5); };
  later('v-p1', () => { const s = new Scene('v-p1', PIC), F = [[0, -4.4], [4.4, -4.4], [4.4, 0], [4.4, 4.4], [0, 4.4], [-4.4, 4.4], [-4.4, 0], [-4.4, -4.4]];
    s.add(ground).add(m => { tower(m, -1.3, -1.3, 2.6, 2.6, 3, { glass: C.navy2, lit: .35 }); });
    F.forEach(([x, y], i) => { const q = x && y ? [[0, Math.sign(y) * 2.4], [x * .55, Math.sign(y) * 2.4], [x * .55, y], [x, y]] : [[0, 0], [x, y]]; s.add(m => pump(m, x, y)).add(m => strip(m, q, .05, .06)).flow((x && y ? [[0, 0], ...q] : q).map(([a, b]) => [a, b, .12]).reverse(), 1, .14 + (i % 3) * .02, .13); });
    s.run(); });
  later('v-p2', () => { const s = new Scene('v-p2', { rect: [-10.7 * U, -7.9 * U, 21.4 * U, 15.8 * U] }), A = 4.7, T = 1.1, H = [[0, '#D9C9A3'], [.7, '#B7A98C'], [1.45, '#8E9BAC'], [2.3, C.gold], [2.95, C.glass2], [3.5, C.navy2], [4, null]], wave = (u, k) => k === 0 || k === 6 ? 0 : Math.sin(u * .42 + .5) * .34 + Math.sin(u * .9 + k * .6) * .07;
    s.add(m => { const n = 36, at = (i, k) => { const t = i / n * 4 * A, u = t - 2 * A, z = T - H[k][0] + wave(u, k); return t < 2 * A ? [-A + t, z, A] : [A, z, A - (t - 2 * A)]; }; // the two cut faces, unrolled from the left corner to the right one
      for (let k = 0; k < 6; k++) for (let i = 0; i < n; i++) m.quad(at(i, k + 1), at(i + 1, k + 1), at(i + 1, k), at(i, k), ISO3D.hex(H[k][1]), k === 3 ? .18 : 0); box(m, -A, -A, T, 2 * A, 2 * A, .16, C.plate); });
    s.add(m => { const r = new Mesh(); rig(r, 0, 0, 5); for (let i = 0; i < r.p.length; i += 3) m.p.push(r.p[i] - 1.6, r.p[i + 1] + T + .16, r.p[i + 2] - .5); m.n.push(...r.n); m.c.push(...r.c); tank(m, 3.4, -3.2, .7, .9 + T); tank(m, 3.4, -1.4, .7, .9 + T); strip(m, [[-1.6, 1], [-1.6, A]], .07, T + .22); });
    // sensors on the ground and the well that leads to the gold layer
    s.add(m => { for (let i = 0; i < 6; i++) { cyl(m, -3.9 + i * 1.5, 3.9, T + .16, .13, .16, C.gold, 12, .4); cyl(m, 3.9, 3.9 - i * 1.5 + (i ? 0 : -9), T + .16, .13, .16, C.gold, 12, .4); } });
    const w = [[-1.6, A + .06, T + .2], [-1.6, A + .06, -1], [-1.2, A + .06, -1.45], [2.6, A + .06, -1.25]]; s.add(m => { for (let i = 0; i < 3; i++) tube(m, w[i], w[i + 1], .075, C.white, 8); }).flow(w.map(([x, y, z]) => [x, y + .06, z]).reverse(), 3, .2, .15); s.run(); });
  later('v-p3', () => { const s = new Scene('v-p3', PIC), R = 4.3, loop = [[-R, -R, 0], [R, -R, 0], [R, R, 0], [-R, R, 0], [-R, -R, 0]], turn = u => pointAt(loop, ((u % 1) + 1) % 1);
    s.add(ground).add(m => { for (let i = 0; i < 4; i++) road(m, loop[i], loop[i + 1], 2); for (let i = 0; i < 4; i++) for (let k = 1; k < 9; k++) { const [x, y] = pointAt([loop[i], loop[i + 1]], k / 9), h = i % 2; box(m, x - (h ? .04 : .26), y - (h ? .26 : .04), .03, h ? .08 : .52, h ? .52 : .08, .02, C.gold, .3); } });
    s.add(m => { tower(m, -2.5, -2.3, 2.9, 2, 2, { lit: .25 }); tank(m, 1.9, -1.4, .75, 1.3); tank(m, 1.9, .6, .75, 1.3); box(m, -2.5, .9, 0, 3, 1.5, .08, C.pale); for (let i = 0; i < 4; i++) box(m, -2.4 + i * .95, .95, .08, .05, 1.4, .02, C.gold, .3); });
    [0, .25, .5, .75].forEach(o => s.add(m => truckMesh(m), { free: 1, at: t => { const u = t * .035 + o + .1, a = turn(u - .008), b = turn(u + .008), p = turn(u); return mat(p[0], .04, p[1], .78, .78, .78, Math.atan2(a[1] - b[1], b[0] - a[0])); } })); s.run(); });

  }

  const html = `<section class="hero"><div class="wrap"><div class="txt">
  <h1><em class="gold-t">Enterprise scale</em> for specialist energy technology companies</h1>
  <p>ScaleIQ acquires established companies with proven technology and provides the market reach, investment and project capacity they need to secure larger contracts.</p>
  <div class="btns"><a class="btn gold" href="/contact/founders/">Talk to us about joining <span class="arrow"></span></a><a class="btn line" href="#oges">View the Oges example <span class="arrow"></span></a></div></div>
  <div class="viz" id="v-hero" role="img" aria-label="A specialist company's glass tower on the waterfront, with an offshore platform, a wind farm and a gas carrier around it"><canvas></canvas></div>
</div></section>

<section class="limit"><div class="wrap">
  <div class="head"><h2>Building on <em class="gold-t">specialist strength</em></h2><p>Specialist companies earn client trust through the quality of their work. Larger projects also require scale, and ScaleIQ helps each company build it.</p></div>
  <div class="op"><div class="op-row">
    <div class="op-i on"><button type="button" class="op-b" id="op-b0" aria-expanded="true" aria-controls="op-p0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/></svg><span>Scalable delivery</span></button>
      <div class="op-p" id="op-p0" role="region" aria-labelledby="op-b0"><div><h3>Scalable delivery</h3><p>AI in everyday delivery work helps teams take on larger projects and maintain consistent quality.</p></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/></svg></div></div>
    <div class="op-i"><button type="button" class="op-b" id="op-b1" aria-expanded="false" aria-controls="op-p1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/></svg><span>Enterprise market access</span></button>
      <div class="op-p" id="op-p1" role="region" aria-labelledby="op-b1"><div><h3>Enterprise market access</h3><p>ScaleIQ's sales team introduces each company to larger clients and helps it bid for major projects in new regions.</p></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/></svg></div></div>
    <div class="op-i"><button type="button" class="op-b" id="op-b2" aria-expanded="false" aria-controls="op-p2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7zM10.500 10.500h3v3h-3zM10 7V3.500M14 7V3.500M10 20.500V17M14 20.500V17M7 10H3.500M7 14H3.500M20.500 10H17M20.500 14H17"/></svg><span>AI product development</span></button>
      <div class="op-p" id="op-p2" role="region" aria-labelledby="op-b2"><div><h3>AI product development</h3><p>ScaleIQ invests in turning a company's specialist knowledge into AI products that clients across the platform can use.</p></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v10H7zM10.500 10.500h3v3h-3zM10 7V3.500M14 7V3.500M10 20.500V17M14 20.500V17M7 10H3.500M7 14H3.500M20.500 10H17M20.500 14H17"/></svg></div></div>
  </div></div>
</div></section>

<section class="keep"><div class="wrap">
  <div class="head"><h2>Expertise that <em class="gold-t">travels further</em></h2><p>Every company joins ScaleIQ with expertise its clients already trust. Growth carries that expertise into larger projects and new markets.</p></div>
  <dl class="stay">
    <div><dt>Expertise</dt><dd>The company continues the work it knows best, on larger and more complex projects.</dd></div>
    <div><dt>Leadership</dt><dd>ScaleIQ's leadership guides growth, together with the people who know the field.</dd></div>
    <div><dt>Client relationships</dt><dd>Clients can call on more specialists as their projects grow.</dd></div>
    <div><dt>Products</dt><dd>Software already proven in daily operations reaches new clients and new markets.</dd></div>
    <div><dt>Delivery</dt><dd>The people who know each project remain central to the work.</dd></div>
  </dl>
</div></section>

<section class="oges" id="oges"><div class="wrap">
  <div class="head"><h2>Oges: a specialist company <em class="gold-t">in action</em></h2><p>Oges, a ScaleIQ company, develops AI and software for oil and gas operations. Its results reflect the standard of work ScaleIQ looks for when it acquires a company. <a class="more" href="/resources/case-studies/">View Oges case studies</a></p></div>
  <ul class="proof">
    <li><div class="viz" id="v-p1" role="img" aria-label="Eight oil fields joined by gold lines to one control room"><canvas></canvas></div><b>50+ fields</b><h3>Connected operations</h3><p>A major operator now monitors performance across all its fields through a single, real-time view.</p></li>
    <li><div class="viz" id="v-p2" role="img" aria-label="A block of ground cut open to show its layers, with a well reaching the gold one"><canvas></canvas></div><b>6 weeks to 3 days</b><h3>Faster planning</h3><p>An energy operator reduced the time required to build the models that guide its field development decisions.</p></li>
    <li><div class="viz" id="v-p3" role="img" aria-label="Heavy vehicles driving a loop of road around a depot"><canvas></canvas></div><b>30% lower cost per kilometer</b><h3>Efficient fleet management</h3><p>An energy services company improved the use of its heavy vehicles and reduced its reliance on external rentals.</p></li>
  </ul>
</div></section>

<section class="end"><div class="wrap">
  <h2>The next stage of growth <em class="gold-t">starts here</em></h2>
  <p>ScaleIQ acquires profitable energy technology companies with strong leadership and a clear specialty. Each discussion begins in confidence and focuses on the founder's long-term goals for the business.</p>
  <a class="btn navy" href="/contact/founders/">Talk to us about joining <span class="arrow"></span></a>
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
  window.GROWTH = { html: () => crumb() + '<div id="growth"></div>', page: html, mount };
})();