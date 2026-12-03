/* Low-poly 3D in an isometric diorama style, drawn as flat-shaded SVG (no images, no WebGL).
   Each inner page gets a small "diorama": a thick base slab with a faceted top, and low-poly props
   that match the page's topic. Colours stay inside the brand: navy #0A1726, gold #D8B25A, slate #46586E,
   with off-whites, a muted sea blue and a muted grass green for terrain only.
   API: DIORAMA.svg(key) → '<div class="dz">…</div>'; DIORAMA.forPath(path) → key or null. */
(function () {
  const C30 = Math.cos(Math.PI / 6), U = 30;
  const P = (x, y, z) => [(x - y) * C30 * U, ((x + y) * .5 - z) * U];

  /* ---- colour ---- */
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const sh = (c, f) => '#' + hx(c).map(v => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))).toString(16).padStart(2, '0')).join('');
  const K = { navy: '#0A1726', navy2: '#1C3350', slate: '#46586E', steel: '#8C9BAD', white: '#F4F6F9', pale: '#DCE3EC', gold: '#D8B25A', gold2: '#B8902F',
    glass: '#5D7FA6', sea: '#3B6E96', grass: '#8DAA7E', sand: '#E3D5B8', conc: '#D5DBE3', soil: '#2A3F57', red: '#C2563E', tree: '#5F8A5A' };

  /* ---- a deterministic random so every render is identical ---- */
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function Scene() { this.items = []; this.minX = 1e9; this.minY = 1e9; this.maxX = -1e9; this.maxY = -1e9; }
  Scene.prototype.poly = function (pts, fill, extra = '') {
    const s = pts.map(p => { const [a, b] = P(p[0], p[1], p[2]); if (a < this.minX) this.minX = a; if (a > this.maxX) this.maxX = a; if (b < this.minY) this.minY = b; if (b > this.maxY) this.maxY = b; return a.toFixed(1) + ',' + b.toFixed(1); }).join(' ');
    return `<polygon points="${s}" fill="${fill}" stroke="${fill}" stroke-width=".7" stroke-linejoin="round"${extra}/>`;
  };
  Scene.prototype.put = function (depth, svg, base) { this.items.push({ d: depth, s: svg, base }); };

  /* ===================== 3D branch (WebGL2, engines/iso3d.js) =====================
     The same scene functions build a real 3D model when S is a Scene3: every primitive below has a lit, shadowed,
     fully modelled version with more structural detail than the flat drawing. Overlay items (labels, halos) stay SVG. */
  const W3 = (x, y, z) => [x, z, y];
  const rgb = c => { if (!c) return [1, 1, 1]; if (c[0] === '#') return ISO3D.hex(c); const m = c.match(/[\d.]+/g) || [255, 255, 255]; return [m[0] / 255, m[1] / 255, m[2] / 255]; };
  const shc = (c, f) => rgb(sh(c, f));
  function Scene3() { this.g3 = true; this.m = new ISO3D.Mesh(); this.dyn = []; this.ov = []; this.items = []; }
  // generic polygon (used by props drawn as faces); oriented toward the viewer
  Scene3.prototype.poly = function (pts, fill) { if (pts.length >= 3) face(this.m, pts.map(p => W3(p[0], p[1], p[2])), rgb(fill), 0); return ''; };
  Scene3.prototype.put = function (d, s) { if (d >= 2e5) this.ov.push({ d, s }); };
  Scene3.prototype.world = function () { const p = this.m.p, bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9;
    const acc = (x, y, z) => { bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.min(bb[2], z); bb[3] = Math.max(bb[3], x); bb[4] = Math.max(bb[4], y); bb[5] = Math.max(bb[5], z);
      const a = (x - z) * C30 * U, b = ((x + z) * .5 - y) * U; mx = Math.min(mx, a); Mx = Math.max(Mx, a); my = Math.min(my, b); My = Math.max(My, b); };
    for (let i = 0; i < p.length; i += 3) acc(p[i], p[i + 1], p[i + 2]);
    this.dyn.forEach(d => (d.ext || []).forEach(q => acc(q[0], q[1], q[2])));
    return { mesh: this.m, dyn: this.dyn, bb, b2: [mx, my, Mx, My] }; };
  function face(m, pts, col, e = 0, nd) { // triangle fan; normal flipped to nd (or toward the viewer)
    const a = pts[0], b = pts[1], c = pts[2]; const n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
    const ref = nd || [1, 1.2, 1]; const flip = n[0] * ref[0] + n[1] * ref[1] + n[2] * ref[2] < 0; const q = flip ? pts.slice().reverse() : pts;
    for (let i = 1; i < q.length - 1; i++) m.tri(q[0], q[i], q[i + 1], col, e); }
  // closed box in grid coordinates; windows (warm, emissive) on the two faces the viewer sees
  function box3(S, x, y, z, w, d, h, col, o = {}) { const m = S.m, c = rgb(col), ct = o.top ? shc(col, o.top) : c, e = o.e || 0;
    const v = (i, j, k) => W3(x + i * w, y + j * d, z + k * h);
    face(m, [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)], ct, e, [0, 1, 0]);
    face(m, [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)], c, e, [0, 0, 1]); face(m, [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)], c, e, [0, 0, -1]);
    face(m, [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)], c, e, [1, 0, 0]); face(m, [v(0, 0, 0), v(0, 1, 0), v(0, 1, 1), v(0, 0, 1)], c, e, [-1, 0, 0]);
    if (o.win) { const { rows, gap = .2, col: wc = K.glass, fx = true, fy = true, z0 = .28 } = o.win, rh = (h - z0 - .16) / rows, warm = wc !== K.gold && wc !== K.glass ? rgb(wc) : rgb(wc === K.gold ? K.gold : '#F3D9A0');
      const lit = wc === K.gold ? .5 : .32, fr = shc(col, .7);
      for (let r = 0; r < rows; r++) { const zz = z + z0 + r * rh, hh = rh * .58, on = (r * 7 + Math.floor(x * 3 + y * 5)) % 3 !== 0;
        if (fy) for (let k = 0; ; k++) { const xx = x + gap + k * .5; if (xx + .32 > x + w - gap + .01) break; const q = [[xx, zz], [xx + .32, zz], [xx + .32, zz + hh], [xx, zz + hh]];
          face(m, q.map(([a, b]) => W3(a, y + d + .006, b)), fr, 0, [0, 0, 1]); face(m, [[xx + .03, zz + .03], [xx + .29, zz + .03], [xx + .29, zz + hh - .03], [xx + .03, zz + hh - .03]].map(([a, b]) => W3(a, y + d + .012, b)), on ? warm : rgb('#41556E'), on ? lit : 0, [0, 0, 1]); }
        if (fx) for (let k = 0; ; k++) { const yy = y + gap + k * .5; if (yy + .32 > y + d - gap + .01) break;
          face(m, [[yy, zz], [yy + .32, zz], [yy + .32, zz + hh], [yy, zz + hh]].map(([a, b]) => W3(x + w + .006, a, b)), fr, 0, [1, 0, 0]); face(m, [[yy + .03, zz + .03], [yy + .29, zz + .03], [yy + .29, zz + hh - .03], [yy + .03, zz + hh - .03]].map(([a, b]) => W3(x + w + .012, a, b)), on ? warm : rgb('#41556E'), on ? lit * .8 : 0, [1, 0, 0]); } }
      if (h > .9 && w > .8 && d > .8 && !o.noRoof) { // parapet and rooftop plant
        const t = .06, pc = sh(col, .92); [[x, y, w, t], [x, y + d - t, w, t], [x, y, t, d], [x + w - t, y, t, d]].forEach(([a, b, ww, dd]) => box3(S, a, b, z + h, ww, dd, .12, pc));
        box3(S, x + w * .2, y + d * .25, z + h, Math.min(.6, w * .3), Math.min(.45, d * .3), .22, K.pale); box3(S, x + w * .6, y + d * .55, z + h, Math.min(.4, w * .2), Math.min(.4, d * .25), .16, K.steel); } } }
  function prism3(S, cx, cy, z, r, h, col, o = {}) { const m = S.m, n = o.n || 8, r2 = o.r2 != null ? o.r2 : r, rot = o.rot != null ? o.rot : Math.PI / n, c = rgb(col), e = o.e || 0;
    for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n, b = rot + (i + 1) * 2 * Math.PI / n, mm = (a + b) / 2;
      face(m, [W3(cx + r * Math.cos(a), cy + r * Math.sin(a), z), W3(cx + r * Math.cos(b), cy + r * Math.sin(b), z), W3(cx + r2 * Math.cos(b), cy + r2 * Math.sin(b), z + h), W3(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), z + h)], c, e, [Math.cos(mm), (r - r2) / Math.max(.01, Math.abs(h)) * Math.sign(h || 1), Math.sin(mm)]); }
    if (r2 > 0) { const t = []; for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; t.push(W3(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), z + h)); } face(m, t, o.cap ? rgb(o.cap) : shc(col, 1.06), o.capE || e, [0, h >= 0 ? 1 : -1, 0]); } }
  // round bar between two grid points (pipes, braces, rails, cables)
  function tube3(S, a, b, r, col, n = 6, e = 0) { const A = W3(...a), B = W3(...b), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d) || 1e-3, f = d.map(v => v / L);
    const up = Math.abs(f[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let s = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(v => v / sl);
    const t = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]], c = rgb(col);
    for (let i = 0; i < n; i++) { const a1 = i * 2 * Math.PI / n, a2 = (i + 1) * 2 * Math.PI / n, o1 = s.map((v, k) => (v * Math.cos(a1) + t[k] * Math.sin(a1)) * r), o2 = s.map((v, k) => (v * Math.cos(a2) + t[k] * Math.sin(a2)) * r), mid = s.map((v, k) => v * Math.cos((a1 + a2) / 2) + t[k] * Math.sin((a1 + a2) / 2));
      face(S.m, [A.map((v, k) => v + o1[k]), A.map((v, k) => v + o2[k]), B.map((v, k) => v + o2[k]), B.map((v, k) => v + o1[k])], c, e, mid); } }
  const rail3 = (S, a, b, h = .5, col = K.gold) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .5)); for (let i = 0; i <= n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2]]; tube3(S, p, [p[0], p[1], p[2] + h], .018, col, 4); }
    tube3(S, [a[0], a[1], a[2] + h], [b[0], b[1], b[2] + h], .022, col, 4); tube3(S, [a[0], a[1], a[2] + h * .55], [b[0], b[1], b[2] + h * .55], .018, col, 4); };
  const ladder3 = (S, x, y, z0, z1) => { [-.12, .12].forEach(o => tube3(S, [x + o, y, z0], [x + o, y, z1], .02, K.gold, 4)); for (let z = z0 + .2; z < z1; z += .22) tube3(S, [x - .12, y, z], [x + .12, y, z], .014, K.gold, 4); };
  // lattice tower between two heights: four legs, horizontal ties and X bracing
  function lattice3(S, x, y, z0, h, w0, w1, n, col) { const corner = (t, i) => { const w = (w0 + (w1 - w0) * t) / 2, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i]; return [x + c[0] * w, y + c[1] * w, z0 + h * t]; };
    for (let i = 0; i < 4; i++) tube3(S, corner(0, i), corner(1, i), .055, col, 5);
    for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) { const t = k / n, u = (k + 1) / n, j = (i + 1) % 4; tube3(S, corner(t, i), corner(u, j), .022, col, 4); tube3(S, corner(u, i), corner(u, j), .028, col, 4); } }
  function slab3(S, w, d, top, o = {}) { const t = o.t || .7, side = o.side || K.navy, zone = o.zone || (() => top), J = o.jit != null ? o.jit : .05;
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const c = zone(i + .5, j + .5), k1 = 1 - J * .5 + rnd() * J, k2 = 1 - J * .5 + rnd() * J;
      face(S.m, [W3(i, j, 0), W3(i + 1, j, 0), W3(i + 1, j + 1, 0)], shc(c, k1), 0, [0, 1, 0]); face(S.m, [W3(i, j, 0), W3(i + 1, j + 1, 0), W3(i, j + 1, 0)], shc(c, k2), 0, [0, 1, 0]); }
    // layered edge: light concrete lip, a gold hairline, then the navy body with two strata bands
    const band = (z0, z1, col) => { box3(S, 0, 0, z0, w, d, z1 - z0, col); };
    band(-.1, -.001, '#DCE2EA'); band(-.13, -.1, K.gold); band(-t, -.13, side); band(-t * .62, -t * .58, sh(side, 1.25)); band(-t * .32, -t * .29, sh(side, 1.18));
    // site dressing that every diorama shares: a kerb round the edge, a security fence on the two far edges, lamp posts at the corners
    const kc = '#D6DCE4'; [[0, 0, w, .1], [0, d - .1, w, .1], [0, 0, .1, d], [w - .1, 0, .1, d]].forEach(([a, b, ww, dd]) => box3(S, a, b, 0, ww, dd, .06, kc));
    if (!o.noFence) { for (let i = .5; i < w; i += 1) tube3(S, [i, .06, .06], [i, .06, .42], .016, K.steel, 4); for (let j = .5; j < d; j += 1) tube3(S, [.06, j, .06], [.06, j, .42], .016, K.steel, 4);
      [.24, .4].forEach(z => { tube3(S, [.3, .06, z], [w - .3, .06, z], .01, K.steel, 3); tube3(S, [.06, .3, z], [.06, d - .3, z], .01, K.steel, 3); }); }
    [[.25, d - .25], [w - .25, .25], [w - .25, d - .25]].forEach(([x, y]) => { box3(S, x - .08, y - .08, 0, .16, .16, .06, K.slate); tube3(S, [x, y, .06], [x, y, 1.5], .028, K.navy2, 6); tube3(S, [x, y, 1.5], [x - .22, y - .22, 1.56], .02, K.navy2, 4); box3(S, x - .3, y - .3, 1.48, .16, .16, .06, '#FFF1C9', { e: 1 }); }); }
  function route3(S, pts, o = {}) { const wd = .16, back = !!o.back;
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], x0 = Math.min(a[0], b[0]) - wd, x1 = Math.max(a[0], b[0]) + wd, y0 = Math.min(a[1], b[1]) - wd, y1 = Math.max(a[1], b[1]) + wd;
      box3(S, x0, y0, 0, x1 - x0, y1 - y0, .03, back ? sh(K.pale, .9) : (o.bed || '#E6D6AC'));
      const cw = .035; box3(S, (a[0] + b[0]) / 2 - (a[0] === b[0] ? cw : Math.abs(a[0] - b[0]) / 2), (a[1] + b[1]) / 2 - (a[1] === b[1] ? cw : Math.abs(a[1] - b[1]) / 2), .03, a[0] === b[0] ? cw * 2 : Math.abs(a[0] - b[0]), a[1] === b[1] ? cw * 2 : Math.abs(a[1] - b[1]), .012, back ? K.slate : (o.tint || K.gold), { e: back ? 0 : .6 }); }
    const n = o.packets == null ? 2 : o.packets, dur = o.dur || 3.2; if (!n) return;
    const segs = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push([pts[i - 1], pts[i], L, l]); L += l; }
    for (let k = 0; k < n; k++) { const pm = new ISO3D.Mesh(), T = { m: pm }; box3(T, -.11, -.11, 0, .22, .22, .22, back ? K.slate : (o.tint || K.gold), { e: back ? .1 : .75, top: 1.15 });
      const start = (o.at || 0) + 1.2, off = k / n;
      S.dyn.push({ mesh: pm, at: t => { let u = t < start ? -1 : ((t - start) / dur + off) % 1; if (u < 0) return new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -50, 0, 1]);
        const dd = u * L, sgm = segs.find(q => dd <= q[2] + q[3]) || segs[segs.length - 1], f = (dd - sgm[2]) / (sgm[3] || 1), gx = sgm[0][0] + (sgm[1][0] - sgm[0][0]) * f, gy = sgm[0][1] + (sgm[1][1] - sgm[0][1]) * f;
        return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, gx, .05, gy, 1]); } }); } }
  const translateM = (X, Y, Z, s = 1) => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, X, Y, Z, 1]);
  // detailed props
  const tank3 = (S, x, y, r, h, col) => { prism3(S, x, y, 0, r * 1.06, .08, K.conc, { n: 16 }); prism3(S, x, y, .08, r, h, col, { n: 16 }); for (let z = .3; z < h; z += .32) prism3(S, x, y, .08 + z, r * 1.015, .035, sh(col, .82), { n: 16 });
    prism3(S, x, y, .08 + h, r, .16, col, { n: 16, r2: r * .5 }); prism3(S, x, y, .24 + h, r * .2, .08, K.steel, { n: 8 });
    const pts = []; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 4 + i * Math.PI / 8; pts.push([x + r * .98 * Math.cos(a), y + r * .98 * Math.sin(a), .08 + h]); } for (let i = 0; i < 8; i++) rail3(S, pts[i], pts[i + 1], .22);
    ladder3(S, x + r + .03, y, .08, h + .08); };
  const derrick3 = (S, x, y, z, h, col) => { box3(S, x - .75, y - .75, z, 1.5, 1.5, .28, K.navy2); rail3(S, [x - .75, y + .75, z + .28], [x + .75, y + .75, z + .28], .3); rail3(S, [x + .75, y - .75, z + .28], [x + .75, y + .75, z + .28], .3);
    lattice3(S, x, y, z + .28, h, .95, .28, Math.max(5, Math.round(h / .55)), col); box3(S, x - .22, y - .22, z + .28 + h, .44, .44, .2, K.navy2);
    box3(S, x - .5, y + .4, z + .28, .55, .45, .5, K.white, { win: { rows: 1 } }); [-.18, .18].forEach(o => tube3(S, [x + o, y, z + .28 + h], [x + o, y, z + .5], .012, K.navy, 3)); };
  const pumpjack3 = (S, x, y) => { box3(S, x, y, 0, 1.7, .55, .14, K.conc); box3(S, x + .05, y + .1, .14, 1.6, .35, .1, K.slate);
    [[.65, .12], [.65, .43], [.95, .12], [.95, .43]].forEach(([dx, dy]) => tube3(S, [x + dx, y + dy, .24], [x + .8, y + .275, 1.15], .035, K.navy2, 5));
    box3(S, x + .05, y + .2, 1.12, 1.55, .15, .13, K.gold); box3(S, x - .05, y + .18, .75, .16, .19, .5, K.gold, { top: 1.1 }); box3(S, x + 1.35, y + .17, .45, .3, .21, .35, K.navy2);
    tube3(S, [x + 1.5, y + .27, .8], [x + 1.55, y + .27, 1.15], .03, K.steel, 5); tube3(S, [x + .03, y + .27, .75], [x + .03, y + .27, .2], .012, K.navy, 3); prism3(S, x + .03, y + .27, .14, .08, .14, K.red, { n: 8 }); };
  const truck3 = (S, x, y, col) => { box3(S, x, y + .05, .22, 2.7, .6, .1, K.navy2);     [.3, .55, 1.6, 2.3].forEach(dx => [-.03, .73].forEach(dy => tube3(S, [x + dx, y + dy, .2], [x + dx, y + dy - (dy < 0 ? -.1 : .1), .2], .17, '#1B2230', 10)));
    box3(S, x + .05, y, .32, 1.85, .7, .62, col, { top: 1.08 }); [.45, .9, 1.35].forEach(dx => box3(S, x + dx, y - .01, .32, .04, .72, .62, sh(col, .85)));
    box3(S, x + 1.95, y, .32, .7, .7, .55, K.white); box3(S, x + 2.0, y + .02, .87, .55, .66, .3, K.white); face(S.m, [[x + 2.56, y + .08, .9], [x + 2.56, y + .62, .9], [x + 2.56, y + .62, 1.12], [x + 2.56, y + .08, 1.12]].map(p => W3(...p)), rgb('#22354D'), .08, [1, 0, 0]); };
  const turbine3 = (S, x, y, h, ang) => { prism3(S, x, y, 0, .3, .1, K.conc, { n: 10 }); prism3(S, x, y, .1, .13, h, K.white, { n: 10, r2: .07 }); box3(S, x - .12, y - .34, h + .02, .24, .6, .24, K.pale); prism3(S, x, y + .26, h + .14, .08, .14, K.white, { n: 8 });
    const bm = new ISO3D.Mesh(), T = { m: bm }; for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a), Lb = 1.55, wb = .09;
      const p = (u, v) => [ca * u - sa * v, sa * u + ca * v, 0]; face(bm, [p(.05, -wb), p(Lb, -.02), p(Lb, .02), p(.05, wb)], rgb(K.white), 0, [0, 0, 1]); face(bm, [p(.05, -wb), p(Lb, -.02), p(Lb, .02), p(.05, wb)].map(q => [q[0], q[1], -.02]), rgb(K.white), 0, [0, 0, -1]); }
    prism3({ m: bm }, 0, 0, 0, .09, .14, K.gold, { n: 8 });   // hub (drawn in its own frame)
    const X = x, Y = h + .2, Z = y + .42, a0 = ang || 0;
    S.dyn.push({ mesh: bm, ext: [[X - 1.6, Y - 1.6, Z], [X + 1.6, Y + 1.6, Z]], at: t => { const a = a0 + t * .9, c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, X, Y, Z, 1]); } }); };
  const crane3 = (S, x, y, h) => { box3(S, x - .3, y - .3, 0, .9, .9, .25, K.navy2); lattice3(S, x + .15, y + .15, .25, h, .32, .32, Math.round(h / .5), K.gold); box3(S, x - .05, y - .05, .25 + h, .4, .4, .3, K.gold, { win: { rows: 1, col: K.glass, fx: false } });
    // boom (lattice, horizontal) and counter-jib
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) tube3(S, [x + .15 - .12 + .24 * i, y + .15 - .12 + .24 * j, .55 + h + .24 * j], [x + .15 - 2.6 + .24 * i, y + .15 - .12 + .24 * j, .55 + h], .03, K.gold, 4);
    for (let k = 0; k < 8; k++) tube3(S, [x + .15 - .3 * k, y + .15, .55 + h + .24], [x + .15 - .3 * (k + 1), y + .15, .55 + h], .015, K.gold, 3);
    box3(S, x + .4, y, .55 + h, .9, .3, .14, K.gold); box3(S, x + .9, y - .05, .3 + h, .4, .4, .32, K.slate); };
  const rack3 = (S, x, y) => { box3(S, x, y, 0, .7, .5, 1.65, K.navy2); for (let r = 0; r < 7; r++) { box3(S, x + .06, y + .505, .2 + r * .2, .58, .01, .12, '#16263C'); for (let k = 0; k < 3; k++) box3(S, x + .1 + k * .06, y + .515, .24 + r * .2, .03, .01, .03, (r + k) % 4 ? K.gold : '#5FD39B', { e: .9 }); } };
  const tree3 = (S, x, y, s) => { prism3(S, x, y, 0, .07 * s, .4 * s, '#5B4636', { n: 5 }); prism3(S, x, y, .3 * s, .44 * s, .62 * s, '#4F7A4E', { n: 7, r2: .1 * s }); prism3(S, x, y, .78 * s, .34 * s, .5 * s, '#5E8A58', { n: 7, r2: .06 * s }); prism3(S, x, y, 1.15 * s, .2 * s, .42 * s, '#6E9963', { n: 6, r2: 0 }); };
  const person3 = (S, x, y, col, hat) => { [-.05, .05].forEach(o => tube3(S, [x + o, y, 0], [x + o, y, .26], .035, '#22303F', 5)); box3(S, x - .1, y - .07, .26, .2, .14, .22, col); prism3(S, x, y, .5, .07, .1, '#D9A984', { n: 8 }); prism3(S, x, y, .6, .1, .06, hat ? K.gold : '#2B2B2B', { n: 8, r2: .07 }); };
  const office3 = (S, x, y, w, d, h, col) => { box3(S, x - .08, y - .08, 0, w + .16, d + .16, .1, K.conc); box3(S, x, y, .1, w, d, h - .1, col, { win: { rows: Math.max(2, Math.round(h / .62)), col: K.glass } }); box3(S, x + w * .35, y + d, .1, w * .3, .3, .45, sh(col, .95), { noRoof: 1 }); box3(S, x + w * .3, y + d + .25, .55, w * .4, .15, .05, K.gold); };
  const tower3 = (S, x, y, w, d, h) => { box3(S, x - .1, y - .1, 0, w + .2, d + .2, .12, K.conc); box3(S, x, y, .12, w, d, h * .78, K.glass, { win: { rows: Math.round(h * .78 / .38), col: '#F3D9A0', gap: .1 }, noRoof: 1 });
    box3(S, x + w * .12, y + d * .12, .12 + h * .78, w * .76, d * .76, h * .22, sh(K.glass, 1.08), { win: { rows: Math.max(1, Math.round(h * .22 / .38)), col: '#F3D9A0', gap: .1 }, noRoof: 1 }); box3(S, x + w * .3, y + d * .3, .12 + h, w * .4, d * .4, .14, K.gold, { top: 1.12 });
    [0, w].forEach(dx => tube3(S, [x + dx, y + d, .12], [x + dx, y + d, .12 + h * .78], .02, K.navy2, 4)); };
  const screen3 = (S, x, y, z, w, h, bars) => { box3(S, x, y, z, w, .14, h, K.navy); box3(S, x + .08, y + .141, z + .08, w - .16, .005, h - .16, '#13243A');
    bars.forEach((b, i) => { const bx = x + .22 + i * (w - .44) / bars.length, bw = (w - .44) / bars.length * .6; box3(S, bx, y + .147, z + .18, bw, .01, (h - .4) * b, i === bars.length - 1 ? K.gold : '#7FA7D6', { e: .55 }); }); };
  const gem3 = (S, x, y, z, r) => { prism3(S, x, y, z, r, r * .9, K.gold, { n: 8, r2: 0, e: .12 }); prism3(S, x, y, z, r, -r * .9, sh(K.gold, .8), { n: 8, r2: 0 }); };
  const core3 = (S, x, y, h) => { prism3(S, x, y, .27, .66, .12, K.navy, { n: 16 }); prism3(S, x, y, .39, .58, h, K.navy2, { n: 16, r2: .5 }); for (let z = .6; z < h; z += .35) prism3(S, x, y, .39 + z, .585 - z * .06, .04, K.gold, { n: 16, e: .35 });
    prism3(S, x, y, .39 + h, .52, .1, K.gold, { n: 16, r2: .46, e: .4 }); prism3(S, x, y, .49 + h, .3, .05, '#FFE7A8', { n: 16, e: 1 }); };
  const disc3 = (S, x, y, r, hub) => { prism3(S, x, y, 0, r + .06, .06, K.conc, { n: 24 }); prism3(S, x, y, .06, r, .16, hub ? K.navy : K.pale, { n: 24, cap: hub ? K.navy2 : K.white });
    if (hub) { prism3(S, x, y, .22, r * .86, .03, K.gold, { n: 24, r2: r * .8, cap: K.navy2, e: .35 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; prism3(S, x + r * .93 * Math.cos(a), y + r * .93 * Math.sin(a), .22, .04, .14, '#FFE7A8', { n: 6, e: .9 }); } }
    else { prism3(S, x, y, .22, r * .9, .012, '#E3E8EF', { n: 24 }); const pts = []; for (let i = 0; i <= 6; i++) { const a = Math.PI * 1.05 + i * Math.PI * .5 / 6; pts.push([x + r * .9 * Math.cos(a), y + r * .9 * Math.sin(a), .22]); } for (let i = 0; i < 6; i++) rail3(S, pts[i], pts[i + 1], .32, K.navy2);
      box3(S, x - r * .62, y + r * .28, .22, .24, .2, .42, K.slate); box3(S, x - r * .62 + .05, y + r * .28 + .201, .4, .14, .01, .1, '#6FD4A0', { e: .8 }); } };
  const frame3 = (S, x, y, w, d, h, col) => { const t = .08; box3(S, x - .05, y - .05, .22, w + .1, d + .1, .06, K.slate);
    [[0, 0], [w, 0], [0, d], [w, d]].forEach(([dx, dy]) => box3(S, x + dx - t / 2, y + dy - t / 2, .28, t, t, h, col));
    [[x, y, w, t], [x, y + d, w, t], [x, y, t, d], [x + w, y, t, d]].forEach(([a, b, ww, dd]) => box3(S, a - (ww === t ? t / 2 : 0), b - (dd === t ? t / 2 : 0), .28 + h - t, ww === t ? t : ww, dd === t ? t : dd, t, col));
    tube3(S, [x, y + d, .28], [x + w, y + d, .28 + h], .02, col, 4); tube3(S, [x + w, y, .28], [x + w, y + d, .28 + h], .02, col, 4); box3(S, x + .15, y + .15, .28, w - .3, d - .3, h * .45, K.white); };
  const gate3 = (S, x, y, h) => { [-.75, .55].forEach(o => box3(S, x - .1, y + o, .22, .2, .2, h, K.navy2)); box3(S, x - .12, y - .75, .22 + h, .24, 1.5, .16, K.navy2); box3(S, x - .03, y - .6, .22 + h - .05, .06, 1.2, .04, K.gold, { e: .9 });
    box3(S, x - .4, y - .55, .22, .8, 1.1, .06, K.slate); };
  const console3 = (S, x, y) => { box3(S, x - .45, y - .3, .22, .9, .6, .5, K.white); box3(S, x - .4, y - .25, .72, .8, .08, .55, K.navy); box3(S, x - .2, y - .16, .85, .4, .02, .28, K.gold, { e: .6 }); };
  const antenna3 = (S, x, y) => { lattice3(S, x, y, .22, 2, .45, .1, 6, K.steel); [1.2, 1.6, 2].forEach(z => prism3(S, x, y, .22 + z, .09, .1, K.gold, { n: 8, e: .7 })); };

  /* ---- primitives ---- */
  // box: x,y,z origin, w along x, d along y, h up. Visible faces: top, +y (left, lighter), +x (right, darker)
  function box(S, x, y, z, w, d, h, col, o = {}) { if (S.g3) return box3(S, x, y, z, w, d, h, col, o);
    let g = S.poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], sh(col, o.top || 1.06))
      + S.poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], sh(col, .84))
      + S.poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], sh(col, .66));
    if (o.win) { const { rows, gap = .22, col: wc = K.gold, fx = true, fy = true, z0 = .3 } = o.win, rh = (h - z0 - .2) / rows;
      for (let r = 0; r < rows; r++) { const zz = z + z0 + r * rh, hh = rh * .55;
        if (fy) for (let c = 0; c < Math.max(1, Math.floor(w / .55)); c++) { const xx = x + gap + c * .55; if (xx + .3 > x + w - gap + .01) break; g += S.poly([[xx, y + d + .01, zz], [xx + .3, y + d + .01, zz], [xx + .3, y + d + .01, zz + hh], [xx, y + d + .01, zz + hh]], sh(wc, .95)); }
        if (fx) for (let c = 0; c < Math.max(1, Math.floor(d / .55)); c++) { const yy = y + gap + c * .55; if (yy + .3 > y + d - gap + .01) break; g += S.poly([[x + w + .01, yy, zz], [x + w + .01, yy + .3, zz], [x + w + .01, yy + .3, zz + hh], [x + w + .01, yy, zz + hh]], sh(wc, .72)); } } }
    S.put(o.depth != null ? o.depth : x + w / 2 + y + d / 2 + z * .02, g);
  }
  // low-poly prism / frustum / cone: n sides, radius r at the bottom and r2 at the top (0 = cone)
  function prism(S, cx, cy, z, r, h, col, o = {}) { if (S.g3) return prism3(S, cx, cy, z, r, h, col, o);
    const n = o.n || 8, r2 = o.r2 != null ? o.r2 : r, rot = o.rot != null ? o.rot : Math.PI / n, faces = [];
    for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n, b = rot + (i + 1) * 2 * Math.PI / n, m = (a + b) / 2;
      if (Math.cos(m) + Math.sin(m) <= -.05) continue;
      const f = .6 + .22 * Math.sin(m) + .06 * Math.cos(m);
      faces.push(S.poly([[cx + r * Math.cos(a), cy + r * Math.sin(a), z], [cx + r * Math.cos(b), cy + r * Math.sin(b), z], [cx + r2 * Math.cos(b), cy + r2 * Math.sin(b), z + h], [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), z + h]], sh(col, f))); }
    let top = ''; if (r2 > 0) { const t = []; for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; t.push([cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), z + h]); } top = S.poly(t, sh(o.cap || col, 1.08)); }
    S.put(o.depth != null ? o.depth : cx + cy + z * .02, faces.join('') + top);
  }
  // the diorama base: a thick slab whose top is broken into faceted triangles (the low-poly look)
  function slab(S, w, d, top, o = {}) { if (S.g3) return slab3(S, w, d, top, o);
    const t = o.t || .7, z = 0; let g = '';
    g += S.poly([[0, d, -t], [w, d, -t], [w, d, z], [0, d, z]], sh(o.side || K.soil, 1));
    g += S.poly([[w, 0, -t], [w, d, -t], [w, d, z], [w, 0, z]], sh(o.side || K.soil, .78));
    const zone = o.zone || (() => top);
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const c = zone(i + .5, j + .5), J = o.jit != null ? o.jit : .1, k1 = 1 - J * .6 + rnd() * J, k2 = 1 - J * .6 + rnd() * J;
      g += S.poly([[i, j, z], [i + 1, j, z], [i + 1, j + 1, z]], sh(c, k1)) + S.poly([[i, j, z], [i + 1, j + 1, z], [i, j + 1, z]], sh(c, k2)); }
    S.put(-1e6, g, true);
  }
  // flat ground patch drawn on the slab (a road, a pad, water's edge)
  function patch(S, x, y, w, d, col, z = .01) { if (S.g3) return box3(S, x, y, 0, w, d, .015, col); S.put(-1e5 + x + y, S.poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], col)); }
  // a screen-space line between two 3D points (cables, data links)
  function link(S, a, b, col, o = {}) { if (S.g3) { const sag = o.sag || 0, r = (o.w || 1.4) * .012, N = sag ? 6 : 1, pt = k => { const u = k / N; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - sag * 4 * u * (1 - u) * .6]; }; for (let k = 0; k < N; k++) tube3(S, pt(k), pt(k + 1), r, col.startsWith('rgba') ? K.pale : col, 4, col === K.gold ? .35 : 0); return; } const [x1, y1] = P(...a), [x2, y2] = P(...b), sag = o.sag || 0;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * U;
    S.put(o.depth != null ? o.depth : (a[0] + a[1] + b[0] + b[1]) / 2 + .3, `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${o.w || 1.4}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`); }

  /* ---- props ---- */
  const tree = (S, x, y, s = 1) => { if (S.g3) return tree3(S, x, y, s); prism(S, x, y, 0, .08 * s, .35 * s, '#6B5444', { n: 5 }); prism(S, x, y, .3 * s, .42 * s, .7 * s, K.tree, { n: 6, r2: 0, depth: x + y + .01 }); prism(S, x, y, .75 * s, .3 * s, .55 * s, sh(K.tree, 1.1), { n: 6, r2: 0, depth: x + y + .02 }); };
  const pine = (S, x, y, s = 1) => { if (S.g3) { prism3(S, x, y, 0, .06 * s, .3 * s, '#5B4636', { n: 5 }); [0, 1, 2].forEach(k => prism3(S, x, y, (.25 + k * .32) * s, (.36 - k * .09) * s, .5 * s, k % 2 ? '#4C7650' : '#456E4A', { n: 7, r2: .02 })); return; } prism(S, x, y, 0, .07 * s, .25 * s, '#6B5444', { n: 5 }); prism(S, x, y, .2 * s, .32 * s, 1.1 * s, sh(K.tree, .92), { n: 5, r2: 0, depth: x + y + .01 }); };
  const person = (S, x, y, col = K.navy2, hat) => { if (S.g3) return person3(S, x, y, col, hat); prism(S, x, y, 0, .13, .42, col, { n: 6, r2: .1 }); prism(S, x, y, .44, .1, .16, '#E2B999', { n: 6, r2: .08, depth: x + y + .01 }); if (hat) prism(S, x, y, .58, .13, .07, K.gold, { n: 6, r2: .09, depth: x + y + .02 }); };
  const tank = (S, x, y, r = .7, h = .9, col = K.white) => { if (S.g3) return tank3(S, x, y, r, h, col); prism(S, x, y, 0, r, h, col, { n: 10 }); prism(S, x, y, h, r, .18, col, { n: 10, r2: r * .55, depth: x + y + .01 }); };
  const derrick = (S, x, y, z = 0, h = 3.2, col = K.gold) => { if (S.g3) return derrick3(S, x, y, z, h, col); prism(S, x, y, z, .55, h, col, { n: 4, r2: .14, rot: Math.PI / 4 }); prism(S, x, y, z + h, .22, .25, K.navy2, { n: 4, rot: Math.PI / 4, depth: x + y + .01 });
    for (let k = 1; k < 4; k++) { const zz = z + k * h / 4, rr = .55 - (.41 * k / 4); link(S, [x - rr * .7, y + rr * .7, zz], [x + rr * .7, y + rr * .7, zz], sh(K.navy, 1), { w: 1, depth: x + y + .02 }); } };
  const turbine = (S, x, y, h = 3.4, ang = 0) => { if (S.g3) return turbine3(S, x, y, h, ang); prism(S, x, y, 0, .12, h, K.white, { n: 6, r2: .06 }); box(S, x - .12, y - .3, h - .05, .24, .55, .22, K.pale, { depth: x + y + .02 });
    const [hx2, hy2] = P(x, y + .25, h + .06); let bl = '';
    for (let k = 0; k < 3; k++) { const a = ang + k * 2.0944, L = 1.55 * U, ca = Math.cos(a), sa = Math.sin(a);
      bl += `<polygon points="${hx2},${hy2} ${(hx2 + ca * L - sa * 4).toFixed(1)},${(hy2 + sa * L + ca * 4).toFixed(1)} ${(hx2 + ca * L).toFixed(1)},${(hy2 + sa * L).toFixed(1)}" fill="${sh(K.white, k ? .9 : 1)}" stroke="${sh(K.pale, .9)}" stroke-width=".5"/>`; }
    S.put(x + y + .05, `<g class="dz-rotor" style="transform-origin:${hx2.toFixed(1)}px ${hy2.toFixed(1)}px">${bl}<circle cx="${hx2}" cy="${hy2}" r="3" fill="${K.gold}"/></g>`); };
  const panel = (S, x, y, w = 1.6, d = .7) => { if (S.g3) { [[0, 0], [w, 0]].forEach(([dx]) => { tube3(S, [x + dx + .05, y + d - .05, 0], [x + dx + .05, y + d - .05, .3], .025, K.steel, 4); tube3(S, [x + dx + .05, y + .1, 0], [x + dx + .05, y + .1, .66], .025, K.steel, 4); }); face(S.m, [[x, y + d, .28], [x + w, y + d, .28], [x + w, y, .68], [x, y, .68]].map(q => W3(...q)), rgb('#24456B'), .04, [0, 1, 1]); for (let i = 1; i < 4; i++) tube3(S, [x + i * w / 4, y + d, .29], [x + i * w / 4, y, .69], .008, '#9FB4CC', 3); tube3(S, [x, y + d / 2, .485], [x + w, y + d / 2, .485], .008, '#9FB4CC', 3); return; } const z0 = .25, z1 = .65; S.put(x + y + w / 2, S.poly([[x, y + d, z0], [x + w, y + d, z0], [x + w, y, z1], [x, y, z1]], '#2D4D72') + S.poly([[x + w, y + d, z0], [x + w, y + d, 0], [x + w, y + d - .05, 0], [x + w, y, z1]], K.slate));
    for (let i = 1; i < 4; i++) link(S, [x + i * w / 4, y + d, z0], [x + i * w / 4, y, z1], 'rgba(255,255,255,.35)', { w: .6, depth: x + y + w / 2 + .01 }); };
  const ttower = (S, x, y, h = 3.6) => { if (S.g3) { lattice3(S, x, y, 0, h, .9, .16, Math.round(h / .5), K.steel); [h * .72, h * .9].forEach((z, i) => { tube3(S, [x - .75 + i * .2, y, z], [x + .75 - i * .2, y, z], .03, K.steel, 4); [-.7 + i * .2, .7 - i * .2].forEach(o => prism3(S, x + o, y, z - .14, .03, .14, '#C9D3DF', { n: 6 })); }); return; } prism(S, x, y, 0, .45, h, K.steel, { n: 4, r2: .08, rot: Math.PI / 4 }); box(S, x - .7, y - .06, h * .72, 1.4, .12, .08, K.steel, { depth: x + y + .01 }); box(S, x - .5, y - .06, h * .9, 1, .12, .08, K.steel, { depth: x + y + .02 }); };
  const truck = (S, x, y, col = K.gold) => { if (S.g3) return truck3(S, x, y, col); box(S, x, y, .15, 1.9, .7, .65, col); box(S, x + 1.95, y, .15, .65, .7, .8, K.white, { win: { rows: 1, col: K.glass, fy: false, z0: .4 } });
    [[.3], [1.5], [2.25]].forEach(([dx]) => prism(S, x + dx, y + .74, 0, .17, .02, K.navy, { n: 8, depth: x + dx + y + .9 })); };
  const screen = (S, x, y, z, w, h, o = {}) => { if (S.g3) return screen3(S, x, y, z, w, h, o.bars || [.35, .55, .45, .75, .9]); box(S, x, y, z, w, .14, h, K.navy); const bars = o.bars || [.35, .55, .45, .75, .9]; let g = '';
    bars.forEach((b, i) => { const bx = x + .25 + i * (w - .5) / bars.length, bw = (w - .5) / bars.length * .6, bh = (h - .5) * b; g += S.poly([[bx, y + .15, z + .25], [bx + bw, y + .15, z + .25], [bx + bw, y + .15, z + .25 + bh], [bx, y + .15, z + .25 + bh]], i === bars.length - 1 ? K.gold : sh(K.glass, 1.25)); });
    S.put(x + w / 2 + y + .2, g); };
  const gem = (S, x, y, z, r = .6) => { if (S.g3) return gem3(S, x, y, z, r); prism(S, x, y, z, r, r * .9, K.gold, { n: 6, r2: 0 }); prism(S, x, y, z, r, -r * .9, sh(K.gold, .85), { n: 6, r2: 0, depth: x + y - .01 }); };
  const office = (S, x, y, w, d, h, col = K.white) => S.g3 ? office3(S, x, y, w, d, h, col) : box(S, x, y, 0, w, d, h, col, { win: { rows: Math.max(2, Math.round(h / .7)), col: K.glass } });
  const tower = (S, x, y, w, d, h) => { if (S.g3) return tower3(S, x, y, w, d, h); box(S, x, y, 0, w, d, h, K.glass, { win: { rows: Math.round(h / .45), col: sh(K.glass, 1.35), gap: .12 } }); box(S, x + w * .25, y + d * .25, h, w * .5, d * .5, .2, K.gold); };
  const cooling = (S, x, y) => { if (S.g3) { prism3(S, x, y, 0, 1, .2, K.conc, { n: 20 }); prism3(S, x, y, .2, .95, 1, K.pale, { n: 20, r2: .64 }); prism3(S, x, y, 1.2, .64, .9, K.pale, { n: 20, r2: .8, cap: '#C7CED8' }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; tube3(S, [x + .98 * Math.cos(a), y + .98 * Math.sin(a), 0], [x + .9 * Math.cos(a + .3), y + .9 * Math.sin(a + .3), .22], .03, K.steel, 4); } return; } prism(S, x, y, 0, .95, 1.1, K.pale, { n: 12, r2: .62 }); prism(S, x, y, 1.1, .62, .9, K.pale, { n: 12, r2: .78, depth: x + y + .01 }); };
  const stack = (S, x, y, h = 3.2) => { if (S.g3) { prism3(S, x, y, 0, .32, .12, K.conc, { n: 10 }); prism3(S, x, y, .12, .2, h, K.white, { n: 12, r2: .15 }); [.45, .75].forEach(f => prism3(S, x, y, h * f, .205 - f * .05, .22, K.red, { n: 12 })); ladder3(S, x + .24, y, .12, h * .9); return; } prism(S, x, y, 0, .2, h, K.white, { n: 8, r2: .15 }); prism(S, x, y, h * .75, .2, .2, K.red, { n: 8, depth: x + y + .01 }); prism(S, x, y, h * .45, .21, .2, K.red, { n: 8, depth: x + y + .01 }); };
  const rack = (S, x, y) => S.g3 ? rack3(S, x, y) : box(S, x, y, 0, .7, .45, 1.6, K.navy2, { win: { rows: 5, col: K.gold, fx: false, gap: .12 } });
  const pumpjack = (S, x, y) => { if (S.g3) return pumpjack3(S, x, y); box(S, x, y, 0, 1.6, .5, .25, K.slate); prism(S, x + .8, y + .25, .25, .18, 1.1, K.navy2, { n: 4 }); box(S, x + .05, y + .17, 1.25, 1.6, .16, .16, K.gold, { depth: x + y + 1.2 }); };
  const crane = (S, x, y, h = 3) => { if (S.g3) return crane3(S, x, y, h); box(S, x, y, 0, .3, .3, h, K.gold); box(S, x - 1.8, y + .07, h, 2.6, .16, .16, K.gold, { depth: x + y + .5 }); link(S, [x - 1.6, y + .15, h], [x - 1.6, y + .15, h - 1.2], K.navy, { w: 1 }); };
  const pipes = (S, x, y, n = 4) => { if (S.g3) { [y, y + 1.4].forEach(yy => { box3(S, x - .15, yy, 0, .1, .1, .5, K.navy2); box3(S, x + n * .24, yy, 0, .1, .1, .5, K.navy2); box3(S, x - .15, yy, .5, n * .24 + .25, .1, .08, K.navy2); }); for (let i = 0; i < n; i++) { tube3(S, [x + .07 + i * .24, y - .3, .66], [x + .07 + i * .24, y + 1.9, .66], .085, i % 2 ? K.steel : '#C8CFD8', 8); [y + .3, y + 1.2].forEach(yy => tube3(S, [x + .07 + i * .24, yy, .66], [x + .07 + i * .24, yy + .05, .66], .11, K.navy2, 8)); } return; } for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) box(S, x + i * .24, y, .05 + r * .2, .2, 1.6, .18, r ? sh(K.steel, 1.1) : K.steel, { depth: x + y + i * .01 + r * .1 }); };
  const laptop = (S, x, y, z = 0) => { box(S, x, y, z, 1.6, 1.1, .08, K.pale); screen(S, x, y - .02, z + .08, 1.6, 1.05, { bars: [.4, .6, .5, .8] }); };

  /* ---- workflow language (Contact pages): stations on discs, gold routes on the ground, packets moving along them ---- */
  let RID = 0, KEY = '';
  // a station platform: low-poly disc, white top, navy rim; hub = navy with a gold ring
  const disc = (S, x, y, r = 1.2, hub) => { if (S.g3) return disc3(S, x, y, r, hub); prism(S, x, y, 0, r, .22, hub ? K.navy : K.pale, { n: 12, cap: hub ? K.navy2 : K.white, depth: x + y - 2 });
    if (hub) prism(S, x, y, .22, r * .82, .05, K.gold, { n: 12, r2: r * .78, cap: K.navy2, depth: x + y - 1.9 }); };
  // a route on the ground between stations (axis-aligned points), plus the screen path used for motion
  function route(S, pts, o = {}) { if (S.g3) return route3(S, pts, o); const z = .23, wd = .16; let g = '';
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], x0 = Math.min(a[0], b[0]) - wd, x1 = Math.max(a[0], b[0]) + wd, y0 = Math.min(a[1], b[1]) - wd, y1 = Math.max(a[1], b[1]) + wd;
      g += S.poly([[x0, y0, .02], [x1, y0, .02], [x1, y1, .02], [x0, y1, .02]], o.back ? sh(K.pale, .9) : '#E9DDBE'); }
    const d = pts.map((p, i) => { const [a, b] = P(p[0], p[1], z); return (i ? 'L' : 'M') + a.toFixed(1) + ',' + b.toFixed(1); }).join(' ');
    const id = 'dzr-' + KEY + '-' + (++RID);
    g += `<path id="${id}" class="dz-line${o.back ? ' dz-back' : ''}" d="${d}" pathLength="1" fill="none" stroke="${o.back ? K.slate : K.gold}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="--rd:${o.at || 0}s"/>`;
    S.put(-1e5 + (o.order || 0), g);
    // packets travelling the route
    const n = o.packets == null ? 2 : o.packets, dur = o.dur || 3.2;
    let pk = ''; for (let k = 0; k < n; k++) pk += `<g class="dz-pk" visibility="hidden"><set attributeName="visibility" to="visible" begin="${((o.at || 0) + 1.2 + k * dur / n).toFixed(2)}s"/><rect x="-4" y="-4" width="8" height="8" rx="1.5" transform="rotate(45)" fill="${o.back ? K.slate : K.gold}" stroke="#fff" stroke-width="1.2"/><animateMotion dur="${dur}s" begin="${((o.at || 0) + 1.2 + k * dur / n).toFixed(2)}s" repeatCount="indefinite" rotate="0"><mpath href="#${id}"/></animateMotion></g>`;
    S.put(1e5, pk); }
  // label pill above a 3D point
  function label(S, x, y, z, txt, num, o = {}) { const [a, b] = P(x, y, z); const w = txt.length * 7.9 + (num ? 36 : 20), h = 26, bx = a - w / 2 + (o.dx || 0), by = o.below ? b + 8 : b - h - 8;
    S.put(2e5 + b, `<g class="dz-lab" style="--i:${o.i || 0}"><line x1="${a}" y1="${b}" x2="${a + (o.dx || 0)}" y2="${o.below ? by : by + h}" stroke="${K.steel}" stroke-width="1"/><rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="13" fill="${o.hub ? K.navy : '#fff'}" stroke="${o.hub ? K.gold : 'rgba(10,23,38,.14)'}"/>`
      + (num ? `<text x="${(bx + 12).toFixed(1)}" y="${(by + 17.5).toFixed(1)}" fill="${K.gold2}" font-size="13" font-weight="700" font-family="Inter,sans-serif">${num}</text>` : '')
      + `<text x="${(bx + (num ? 33 : 10)).toFixed(1)}" y="${(by + 17.5).toFixed(1)}" fill="${o.hub ? K.gold : K.navy}" font-size="${o.hub ? 14 : 13.5}" font-weight="${o.hub ? 700 : 600}" font-family="${o.hub ? "'Orbitron',Inter,sans-serif" : 'Inter,sans-serif'}">${txt}</text></g>`); }
  // structural frame: four columns and a top ring of beams (an engineering skid / truss)
  const frame = (S, x, y, w, d, h, col = K.navy2) => { if (S.g3) return frame3(S, x, y, w, d, h, col); const t = .09;
    [[0, 0], [w, 0], [0, d], [w, d]].forEach(([dx, dy]) => box(S, x + dx - t / 2, y + dy - t / 2, .22, t, t, h, col, { depth: x + dx + y + dy }));
    box(S, x, y - t / 2, .22 + h, w, t, t, col, { depth: x + y + w / 2 - .2 }); box(S, x - t / 2, y, .22 + h, t, d, t, col, { depth: x + y + d / 2 - .2 });
    box(S, x, y + d - t / 2, .22 + h, w, t, t, col, { depth: x + w / 2 + y + d + .05 }); box(S, x + w - t / 2, y, .22 + h, t, d, t, col, { depth: x + w + y + d / 2 + .05 });
    link(S, [x, y + d, .22], [x + w, y + d, .22 + h], col, { w: 1, depth: x + w / 2 + y + d + .06 }); link(S, [x + w, y, .22], [x + w, y + d, .22 + h], col, { w: 1, depth: x + w + y + d / 2 + .06 }); };
  // the ScaleIQ hub: navy core with a gold ring that pulses
  const core = (S, x, y, h = 1.4) => { if (S.g3) return core3(S, x, y, h); prism(S, x, y, .27, .62, h, K.navy2, { n: 10, r2: .55, cap: K.navy }); prism(S, x, y, .27 + h, .58, .12, K.gold, { n: 10, r2: .5, depth: x + y + .1 });
    const [a, b] = P(x, y, .27 + h + .12); S.put(x + y + .2, `<ellipse class="dz-pulse" cx="${a}" cy="${b}" rx="${(.9 * U).toFixed(1)}" ry="${(.45 * U).toFixed(1)}" fill="none" stroke="${K.gold}" stroke-width="1.5"/>`); };
  const console1 = (S, x, y) => { if (S.g3) return console3(S, x, y); box(S, x - .45, y - .3, .22, .9, .6, .5, K.white); box(S, x - .4, y - .25, .72, .8, .08, .55, K.navy, { depth: x + y }); const [a, b] = P(x, y - .16, 1.0);
    S.put(x + y + .1, `<g class="dz-blink"><rect x="${(a - 9).toFixed(1)}" y="${(b - 6).toFixed(1)}" width="18" height="12" rx="1.5" fill="${K.gold}"/><path d="M${(a - 9).toFixed(1)},${(b - 6).toFixed(1)} l9,7 l9,-7" fill="none" stroke="${K.navy}" stroke-width="1.4"/></g>`); };
  const gate = (S, x, y, h = 1.5) => { if (S.g3) return gate3(S, x, y, h); box(S, x - .1, y - .75, .22, .2, .2, h, K.navy2); box(S, x - .1, y + .55, .22, .2, .2, h, K.navy2, { depth: x + y + .7 }); box(S, x - .12, y - .75, .22 + h, .24, 1.5, .16, K.navy2, { depth: x + y + .3 });
    const [a1, b1] = P(x, y - .6, .22 + h - .05), [a2, b2] = P(x, y + .6, .22 + h - .05); S.put(x + y + .35, `<line class="dz-scan" x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}" stroke="${K.gold}" stroke-width="3" stroke-linecap="round"/>`); };
  const person2 = (S, x, y, col = K.navy2) => person(S, x, y, col);
  const blocks = (S, x, y, n = 3) => { for (let i = 0; i < n; i++) box(S, x - .35 + (i % 2) * .4, y - .3 + Math.floor(i / 2) * .4, .22 + Math.floor(i / 2) * 0, .34, .34, .3 + i * .12, K.gold, { top: 1.12 }); };
  const company = (S, x, y, h, col = K.white, roof = K.navy2) => { box(S, x - .4, y - .4, .22, .8, .8, h, col, { win: { rows: Math.max(1, Math.round(h / .6)), col: K.glass, gap: .14 } }); box(S, x - .4, y - .4, .22 + h, .8, .8, .08, roof, { depth: x + y + .05 }); };
  const bar = (S, x, y, h, i) => { if (S.g3) { prism3(S, x, y, .22, .32, .05, K.conc, { n: 4, rot: Math.PI / 4 }); return box3(S, x - .22, y - .22, .27, .44, .44, h, i === 3 ? K.gold : K.navy2, { top: 1.1, e: i === 3 ? .12 : 0 }); } S.put(x + y, `<g class="dz-grow" style="--g:${i}">` + (() => { const T = new Scene(); box(T, x - .22, y - .22, .27, .44, .44, h, i === 3 ? K.gold : K.navy2, { top: 1.1 }); return T.items.map(t => t.s).join(''); })() + '</g>'); };
  const antenna = (S, x, y) => { if (S.g3) return antenna3(S, x, y); prism(S, x, y, .22, .3, 1.8, K.steel, { n: 4, r2: .05, rot: Math.PI / 4 }); [1, 1.4, 1.8].forEach((z, i) => { const [a, b] = P(x, y, .22 + z); S.put(x + y + .1 + i * .01, `<circle class="dz-wave" style="--w:${i}" cx="${a}" cy="${b}" r="6" fill="none" stroke="${K.gold}" stroke-width="1.2"/>`); }); };
  const gear = (S, x, y, z) => { prism(S, x, y, z, .45, .14, K.gold, { n: 12 }); prism(S, x, y, z + .14, .2, .06, K.navy2, { n: 8, depth: x + y + .02 }); };
  const docs = (S, x, y) => { for (let i = 0; i < 3; i++) box(S, x - .35, y - .45, .22 + i * .06, .7, .9, .05, i === 2 ? K.gold : K.white, { top: 1.02 }); box(S, x + .5, y - .2, .22, .5, .4, .35, K.navy2); };
  const base12 = S => slab(S, 12, 12, '#EEF1F5', { side: K.navy, t: .55, jit: .025, zone: () => '#EEF1F5' });

  /* ---- scenes: one per page, built from the props above ---- */
  const water = (i, j, lim) => (i + j < lim ? K.sea : null);
  const SC = {
    'oil-gas': S => { slab(S, 10, 10, K.sand, { zone: (i, j) => j < 5.5 ? K.sea : K.sand, side: K.soil });
      [[2, 2], [4.4, 2], [2, 4.4], [4.4, 4.4]].forEach(([x, y]) => prism(S, x, y, 0, .22, 1.3, K.slate, { n: 6 }));
      box(S, 1.6, 1.6, 1.3, 3.3, 3.3, .3, K.navy2); box(S, 1.8, 1.8, 1.6, 1.6, 1.4, .9, K.white, { win: { rows: 1 } }); derrick(S, 4, 2.6, 1.6, 2.8); crane(S, 4.3, 4.1, 1.6 + 1.2);
      prism(S, 2.2, 4.3, 1.6, .25, 1.7, K.white, { n: 8 }); link(S, [4.5, 5, .1], [7, 7.5, .1], K.gold, { w: 3 }); tank(S, 7.6, 7.8, .75, 1.1); tank(S, 8.6, 6.6, .6, .9); box(S, 6, 8.2, 0, 1.4, 1, 1, K.white, { win: { rows: 1 } }); pine(S, 9, 9); pine(S, 5.4, 9.2, .8); },
    gccs: S => { slab(S, 10, 10, K.grass, { zone: (i, j) => (j > 4 && j < 6) || (i > 5 && i < 6.2) ? K.conc : K.grass });
      tower(S, 1.2, 1.2, 1.8, 1.8, 4.2); tower(S, 3.6, 1.2, 1.6, 1.6, 3); tower(S, 1.2, 6.6, 1.6, 1.6, 2.6); office(S, 6.8, 1.4, 2.4, 1.6, 1.6); office(S, 6.8, 6.8, 2.2, 2.2, 1.2, K.pale);
      [[4, 7], [4.8, 8.6], [8.6, 4], [3.2, 4.4], [9.2, 9.2]].forEach(([x, y]) => tree(S, x, y)); [[5.6, 5], [6, 5.3], [5.3, 5.6]].forEach(([x, y], i) => person(S, x, y, i ? K.navy2 : K.slate)); },
    energy: S => { slab(S, 10, 10, K.conc, { zone: (i, j) => i > 7.5 ? K.grass : K.conc });
      cooling(S, 2, 2); cooling(S, 4.2, 1.6); box(S, 1.2, 4.2, 0, 3.2, 1.8, 1.4, K.white, { win: { rows: 2 } }); stack(S, 5, 4.6, 3.6); stack(S, 5.6, 5.3, 3);
      box(S, 1.4, 6.8, 0, 2, 1.6, .9, K.slate); ttower(S, 8.4, 2); ttower(S, 8.6, 6.6, 3.2); link(S, [7.8, 2, 2.6], [8.1, 6.6, 2.3], K.navy, { w: 1, sag: .5 }); link(S, [9, 2, 2.6], [9.1, 6.6, 2.3], K.navy, { w: 1, sag: .5 }); pine(S, 9.2, 9.2); },
    renewables: S => { slab(S, 10, 10, K.grass);
      turbine(S, 2, 2.2, 3.6, .3); turbine(S, 4.6, 1.6, 3.2, 1.1); turbine(S, 2, 5, 3, 2.1);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) panel(S, 5.2 + c * 2, 4.4 + r * 1.4); box(S, 7.6, 1.4, 0, 1.6, 1.4, 1, K.white, { win: { rows: 1 } }); ttower(S, 8.4, 8.6, 2.6); [[1.2, 8.6], [3, 9], [2.2, 7.8]].forEach(([x, y]) => tree(S, x, y)); },
    'energy-isvs': S => { slab(S, 10, 10, K.conc);
      for (let i = 0; i < 4; i++) rack(S, 1.2 + i * .9, 1.4); for (let i = 0; i < 4; i++) rack(S, 1.2 + i * .9, 3);
      screen(S, 5.2, 2, 0, 3.6, 2.6, { bars: [.3, .5, .42, .66, .58, .9] }); box(S, 5.2, 2.14, 0, 3.6, .2, .05, K.slate);
      link(S, [2, 5.5, .2], [8, 8, .2], K.gold, { w: 4 }); prism(S, 5, 6.7, 0, .35, .9, K.steel, { n: 8 }); prism(S, 5, 6.7, .9, .55, .12, K.red, { n: 10, depth: 5 + 6.7 + .1 }); tank(S, 8.4, 8.2, .7, 1); person(S, 4.2, 6.2); person(S, 4.6, 5.8, K.slate); },
    'oil-service': S => { slab(S, 10, 10, K.sand);
      derrick(S, 7.4, 2.2, 0, 4); box(S, 6.4, 1.2, 0, 2, 2, .3, K.slate, { depth: 7.4 + 2.2 - .5 }); truck(S, 1.4, 5.2); truck(S, 1.8, 7.4, K.white); pipes(S, 5.6, 6.4, 5); tank(S, 8.6, 7.6, .6, .9); box(S, 1.4, 1.6, 0, 2.4, 1.4, 1, K.white, { win: { rows: 1 } }); person(S, 5.2, 4.2, K.navy2, 1); person(S, 5.6, 4.6, K.slate, 1); },
    'application-development-management': S => { slab(S, 10, 10, K.conc, { zone: (i, j) => i < 4.5 ? K.grass : K.conc });
      office(S, 1, 1.2, 2.6, 2.2, 2.4); laptop(S, 5, 2.4, 0); screen(S, 5.2, 1.6, 1.15, 2.6, 1.8, { bars: [.5, .3, .7, .45, .85] });
      for (let i = 0; i < 3; i++) rack(S, 5.4 + i * .9, 6.4); link(S, [3.6, 4.4, .2], [5.4, 6.4, .2], K.gold, { w: 2, dash: '5 5' }); [[1.6, 6], [2.6, 8.2], [1, 8.8]].forEach(([x, y]) => tree(S, x, y)); person(S, 4.4, 5, K.navy2); },
    'ai-enablement': S => { slab(S, 10, 10, K.conc);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rack(S, 1.2 + i * .9, 1.4 + j * 1.5); prism(S, 6.4, 4.6, 0, 1, .45, K.navy2, { n: 8 }); gem(S, 6.4, 4.6, 2, 1);
      [[2, 4.6], [3.8, 4.6]].forEach(([a, b]) => link(S, [a, b, .4], [6.4, 4.6, 1.2], K.gold, { w: 1.4, dash: '3 4', depth: 9 })); prism(S, 2.2, 7.6, 0, .45, 3, K.white, { n: 8, r2: .38 }); prism(S, 3.4, 8, 0, .38, 2.2, K.white, { n: 8 }); tank(S, 8, 8, .75, 1.1); person(S, 5, 7.4, K.navy2); },
    'staff-augmentation': S => { slab(S, 10, 10, K.conc, { zone: (i, j) => j > 6.5 ? K.grass : K.conc });
      office(S, 1, 1, 3, 2.4, 2); [[5, 1.6], [6.2, 1.6], [7.4, 1.6], [5, 3], [6.2, 3], [7.4, 3]].forEach(([x, y]) => { box(S, x, y, 0, .9, .55, .42, K.pale); person(S, x + .45, y + .85, K.navy2); });
      [[2, 5], [2.5, 5.4], [3, 5], [3.5, 5.4], [4, 5]].forEach(([x, y], i) => person(S, x, y, i % 2 ? K.slate : K.navy2, 1)); pumpjack(S, 6.4, 7.4); [[1.2, 8.6], [2.6, 9]].forEach(([x, y]) => tree(S, x, y)); },
    'product-eng': S => { slab(S, 10, 10, K.conc);
      box(S, 1, 1, 0, 3.4, 2.6, 1.6, K.white, { win: { rows: 1 } }); box(S, 1, 1, 1.6, 3.4, 2.6, .3, K.gold, { top: 1.02 }); stack(S, 1.6, 4.4, 2.4);
      box(S, 4.8, 2.4, 0, 4, .7, .35, K.slate); [5.2, 6.4, 7.6].forEach(x => box(S, x, 2.5, .35, .6, .5, .5, K.gold)); prism(S, 3.2, 6.6, 0, 1.1, .5, K.navy2, { n: 10 }); prism(S, 3.2, 6.6, .5, .7, .35, K.gold, { n: 10, depth: 3.2 + 6.6 + .1 }); screen(S, 6, 6, 0, 2.6, 2, { bars: [.4, .55, .7, .9] }); },
    'professional-services': S => { slab(S, 10, 10, K.sand, { zone: (i, j) => i < 5 ? K.conc : K.sand });
      office(S, 1, 1.2, 2.8, 2, 1.6); screen(S, 1.2, 4, 0, 2.4, 1.6, { bars: [.6, .45, .8] }); pumpjack(S, 6.2, 2); pumpjack(S, 6.6, 5); tank(S, 8, 8, .7, 1.1);
      link(S, [3.8, 2.2, 1.4], [6.8, 2.2, 1.2], K.gold, { w: 1.4, dash: '4 4', sag: -.6 }); link(S, [3.8, 3, 1.2], [7.2, 5.2, 1.2], K.gold, { w: 1.4, dash: '4 4', sag: -.6 }); person(S, 4.8, 7.2, K.navy2, 1); person(S, 5.2, 7.6, K.slate, 1); },
    'technical-consulting': S => { slab(S, 10, 10, K.conc);
      tank(S, 2, 2, .9, 1.4); tank(S, 4, 2, .9, 1.4); tank(S, 2, 4.2, .9, 1.4); prism(S, 6.6, 2.2, 0, .45, 3.8, K.white, { n: 8, r2: .38 }); prism(S, 7.7, 2.6, 0, .35, 2.8, K.white, { n: 8 });
      link(S, [4.6, 2.4, 1], [6.3, 2.4, 1.2], K.steel, { w: 3 }); box(S, 5.4, 5.8, 0, 2.4, 1.8, 1.2, K.white, { win: { rows: 1 } }); [[3.4, 6.6], [3.9, 7], [4.4, 6.6]].forEach(([x, y], i) => person(S, x, y, i === 1 ? K.gold : K.navy2, 1)); pine(S, 8.8, 8.8); },
    products: S => { slab(S, 10, 10, K.conc, { zone: (i, j) => Math.hypot(i - 5, j - 5) < 2.2 ? K.pale : K.conc });
      prism(S, 5, 5, 0, 1.8, .35, K.navy2, { n: 12 }); prism(S, 5, 5, .35, 1.1, 1.6, K.white, { n: 12, r2: .9 }); prism(S, 5, 5, 1.95, 1, .15, K.gold, { n: 12, depth: 10.1 });
      [[1.8, 1.8, 'rig'], [8.2, 1.8, 'tank'], [1.8, 8.2, 'truck'], [8.2, 8.2, 'gem']].forEach(([x, y, k]) => { link(S, [x, y, .1], [5, 5, .3], K.gold, { w: 2, dash: '6 4', depth: (x + y) / 2 + 4 });
        if (k === 'rig') derrick(S, x, y, 0, 2.6); else if (k === 'tank') { tank(S, x, y, .7, 1.1); } else if (k === 'truck') truck(S, x - 1.2, y - .3); else gem(S, x, y, 1, .55); }); },
    ogesone: S => { slab(S, 10, 10, K.conc);
      prism(S, 2, 2, 0, .5, 4.2, K.white, { n: 8, r2: .42 }); prism(S, 3.3, 2, 0, .4, 3.2, K.white, { n: 8 }); prism(S, 2.6, 3.4, 0, .45, 2.4, K.white, { n: 8 }); link(S, [2.4, 2.1, 3.6], [3.1, 2.1, 2.8], K.steel, { w: 2 });
      tank(S, 6, 2, .9, 1.2); tank(S, 8, 2.2, .8, 1); tank(S, 7, 4, .8, 1); box(S, 1.4, 6, 0, 3, 2.2, 1.4, K.white, { win: { rows: 1 } }); screen(S, 5.6, 6.6, 0, 3, 2, { bars: [.35, .6, .5, .75, .9] }); },
    wipa: S => { slab(S, 10, 10, K.sand, { zone: (i, j) => j < 3.5 ? K.sea : K.sand });
      derrick(S, 4.6, 4.8, 0, 4.2); box(S, 3.6, 3.8, 0, 2, 2, .35, K.slate, { depth: 4.6 + 4.8 - .5 }); crane(S, 7.4, 4.6, 3); pipes(S, 6.6, 7.2, 4); box(S, 1.2, 6.4, 0, 2.2, 1.6, 1.1, K.white, { win: { rows: 1 } }); person(S, 4.4, 7.6, K.navy2, 1); person(S, 4.8, 8, K.slate, 1); tank(S, 8.6, 8.6, .55, .8); },
    hvms: S => { slab(S, 10, 10, K.conc, { zone: (i, j) => (j > 3.3 && j < 5) ? K.slate : K.conc });
      truck(S, .8, 3.5); truck(S, 4.4, 3.5, K.white); truck(S, 1.6, 6.4, K.white); truck(S, 5, 6.6); box(S, 1, .6, 0, 3, 2, 1.4, K.pale, { win: { rows: 1 } }); box(S, 5, .6, 0, 2.4, 2, 1, K.white, { win: { rows: 1 } });
      prism(S, 9, 2, 0, .1, 2.8, K.steel, { n: 6 }); gem(S, 9, 2, 3.2, .35); pine(S, 9.2, 9.2); },
    udbhav: S => { slab(S, 10, 10, K.grass, { zone: (i, j) => i > 3 && i < 7 && j > 3 && j < 7 ? K.conc : K.grass });
      box(S, 3.4, 3.4, 0, 3.2, 3.2, 1, K.white, { win: { rows: 1 } }); gem(S, 5, 5, 2.4, 1.2); [[3, 8], [4, 8.3], [5, 8], [6, 8.3]].forEach(([x, y], i) => person(S, x, y, i % 2 ? K.slate : K.navy2));
      [[1.2, 1.4], [8.6, 1.6], [1.4, 8.8], [8.8, 8.6], [8.4, 5]].forEach(([x, y]) => tree(S, x, y)); laptop(S, 1, 4.6); },
    // Contact: enquiry → reviewed → routed to the right conversation → ScaleIQ team → reply
    contact: S => { base12(S);
      disc(S, 2, 9.6, 1.15); console1(S, 2, 9.6); disc(S, 5.6, 9.6, 1); gate(S, 5.6, 9.6); disc(S, 9.4, 9.6, 1); frame(S, 8.95, 9.15, .9, .9, 1); gear(S, 9.4, 9.6, 1.25);
      disc(S, 9.4, 3.6, 1.4, 1); core(S, 9.4, 3.6, 1.1); person2(S, 8.3, 4.6); person2(S, 8.7, 5, K.slate); person2(S, 10.4, 4.4, K.slate);
      route(S, [[2, 9.6], [9.4, 9.6]], { at: .6, dur: 3 }); route(S, [[9.4, 9.6], [9.4, 3.6]], { at: 1, dur: 2.6 }); route(S, [[9.4, 3.6], [2, 3.6], [2, 9.6]], { at: 1.4, back: 1, packets: 1, dur: 4.4 });
      label(S, 2, 9.6, 1.4, 'Your brief', '01', { i: 0 }); label(S, 5.6, 9.6, 1.9, 'Matched', '02', { i: 1 }); label(S, 9.4, 9.6, 1.6, 'Right company', '03', { i: 2 }); label(S, 9.4, 3.6, 2.2, 'ScaleIQ', '', { hub: 1, i: 3 }); label(S, 2, 3.6, .4, 'Specialists on your problem', '04', { i: 4 }); },
    // Investors: permanent capital → evaluate → acquire → companies grow together around the group
    investors: S => { base12(S);
      disc(S, 2, 9.6, 1.15); blocks(S, 2, 9.6, 5); disc(S, 5.6, 9.6, 1); gate(S, 5.6, 9.6); prism(S, 6.3, 10.3, .22, .12, .7, K.steel, { n: 6 });
      disc(S, 9.4, 9.6, 1); frame(S, 8.9, 9.1, 1, 1, .9); company(S, 9.4, 9.6, .6);
      disc(S, 7.6, 3.6, 1.2, 1); core(S, 7.6, 3.6, 1);
      [[4.9, 3.6, .5, 0], [7.6, 6.3, .9, 1], [10.3, 3.6, 1.3, 2], [7.6, .9, 1.8, 3]].forEach(([x, y, h, i]) => { disc(S, x, y, .7); bar(S, x, y, h, i); route(S, x === 7.6 ? [[7.6, 3.6], [x, y]] : [[7.6, 3.6], [x, y]], { at: 1.2 + i * .15, packets: 1, dur: 2.2 }); });
      route(S, [[2, 9.6], [9.4, 9.6]], { at: .6, dur: 3 }); route(S, [[9.4, 9.6], [9.4, 7.4], [7.6, 7.4], [7.6, 6.3]], { at: 1, dur: 2.4, packets: 1 });
      label(S, 2, 9.6, 1.4, 'Acquire', '01', { i: 0 }); label(S, 5.6, 9.6, 1.9, 'Federate', '02', { i: 1 }); label(S, 9.4, 9.6, 1.6, 'Re-rate', '03', { i: 2 }); label(S, 7.6, 3.6, 2.1, 'Scale as a group', '04', { i: 3, dx: -40 }); },
    // Founders: your company stays independent and plugs into ScaleIQ's shared engineering, infrastructure and business development
    'portfolio-companies': S => { base12(S);
      disc(S, 2.6, 9.2, 1.4); company(S, 2.6, 9.2, 1.4, K.white, K.gold);
      disc(S, 7.6, 5.6, 1.3, 1); core(S, 7.6, 5.6, 1.1);
      disc(S, 4.2, 2.2, 1); frame(S, 3.75, 1.75, .9, .9, 1.1); gear(S, 4.2, 2.2, 1.35);
      disc(S, 10.4, 2.4, 1); for (let i = 0; i < 2; i++) rack(S, 9.85 + i * .62, 2.05);
      disc(S, 10.4, 9.4, 1); antenna(S, 10.4, 9.4);
      route(S, [[4.2, 2.2], [4.2, 5.6], [7.6, 5.6]], { at: .8, dur: 3 }); route(S, [[10.4, 2.4], [7.6, 2.4], [7.6, 5.6]], { at: 1, dur: 3 }); route(S, [[10.4, 9.4], [10.4, 5.6], [7.6, 5.6]], { at: 1.2, dur: 3 });
      route(S, [[7.6, 5.6], [7.6, 9.2], [2.6, 9.2]], { at: 1.6, dur: 3.4, packets: 3 });
      label(S, 2.6, 9.2, 2, 'Your company, your name', '', { i: 0 }); label(S, 7.6, 5.6, 2.2, 'ScaleIQ', '', { hub: 1, i: 1 }); label(S, 4.2, 2.2, 1.9, 'AI investment', '', { i: 2 }); label(S, 10.4, 2.4, 2.2, 'One sales team', '', { i: 3 }); label(S, 10.4, 9.4, .3, 'New markets', '', { i: 4, below: 1 }); },
    // Partners: advisors, technology partners and domain experts feed into ScaleIQ, which delivers to energy companies
    partners: S => { base12(S);
      disc(S, 2, 2.4, 1); docs(S, 2, 2.4); disc(S, 2, 6.2, 1); for (let i = 0; i < 2; i++) rack(S, 1.5 + i * .62, 5.9); disc(S, 2, 10, 1); [[1.6, 9.7], [2.1, 10.2], [2.5, 9.7]].forEach(([x, y], i) => prism(S, x, y, .22, .16, .55, i === 1 ? K.gold : K.navy2, { n: 6, r2: .12 }) || prism(S, x, y, .78, .12, .18, '#E2B999', { n: 6, depth: x + y + .01 })); prism(S, 2.4, 9.5, .22, .12, .8, K.steel, { n: 6 });
      disc(S, 6.6, 6.2, 1.3, 1); core(S, 6.6, 6.2, 1.1);
      disc(S, 10.6, 6.2, 1.1); derrick(S, 10.6, 6.2, .22, 2.4); tank(S, 11.2, 7, .35, .6);
      route(S, [[2, 2.4], [4.4, 2.4], [4.4, 6.2], [6.6, 6.2]], { at: .7, dur: 3 }); route(S, [[2, 6.2], [6.6, 6.2]], { at: .9, dur: 2.4 }); route(S, [[2, 10], [4.4, 10], [4.4, 6.2], [6.6, 6.2]], { at: 1.1, dur: 3 });
      route(S, [[6.6, 6.2], [10.6, 6.2]], { at: 1.6, dur: 2.2, packets: 2 });
      label(S, 2, 2.4, 1.2, 'Technology platforms', '', { i: 0 }); label(S, 2, 6.2, 2.1, 'AI and models', '', { i: 1 }); label(S, 2, 10, 1.3, 'Market partners', '', { i: 2 }); label(S, 6.6, 6.2, 2.2, 'ScaleIQ', '', { hub: 1, i: 3 }); label(S, 10.6, 6.2, 3, 'Energy companies', '', { i: 4 }); },
    'join-us': S => { slab(S, 10, 10, K.grass, { zone: (i, j) => j > 4.5 && j < 6 ? K.conc : K.grass });
      office(S, 1, 1, 3.2, 2.4, 2.4); tower(S, 5.4, 1.2, 1.8, 1.8, 3.2); [[2, 5.2], [2.5, 5.5], [3, 5.2], [3.5, 5.5], [4, 5.2], [6.2, 5.4], [6.7, 5.1]].forEach(([x, y], i) => person(S, x, y, [K.navy2, K.slate, K.gold][i % 3]));
      [[1.4, 7.6], [2.8, 8.6], [5, 8], [7.6, 7.6], [8.8, 8.8], [8.6, 4]].forEach(([x, y]) => tree(S, x, y)); laptop(S, 6.2, 7.4); }
  };
  // which diorama each page gets
  const forPath = p => { p = (p || '').replace(/\/+$/, '');
    const m = p.match(/^\/(serve|services|products)\/([^/]+)/); if (m && SC[m[2]]) return m[2];
    if (p === '/products') return 'products'; if (p === '/about/join-us') return 'join-us';
    const c = p.match(/^\/contact(?:\/([^/]+))?$/); if (c) { const k = c[1] === 'founders' ? 'portfolio-companies' : c[1]; return k && SC[k] ? k : 'contact'; }
    return null; };


  /* ---- Impact & Growth: one integrated energy site with six operational areas (scroll-driven) ---- */
  // zone rectangles on a 20 × 14 slab: [x0, y0, x1, y1]
  const ZONES = [[0.6, 8.6, 6.6, 13.6], [0.6, 0.6, 6.6, 6.6], [8.8, 0.6, 13.4, 6.4], [8.8, 8.4, 13.4, 13.4], [14.2, 0.6, 19.4, 6.4], [14.2, 8.4, 19.4, 13.4]];
  function drawSite(S) { const W = 20, D = 14;
    slab(S, W, D, '#EEF1F5', { side: K.navy, t: .7, jit: .02, zone: (i, j) => (Math.abs(j - 7.5) < .9 && i > .2) || Math.abs(i - 7.7) < .9 ? '#C9D0DA' : '#EEF1F5' });
    // reservoir cut-away on the front-left face: strata and a gold reservoir layer under the reservoir zone
    { let g = ''; const lay = [[0, -.18, '#8C9BAD'], [-.18, -.34, '#B9A98A'], [-.34, -.48, K.gold], [-.48, -.7, '#46586E']];
      lay.forEach(([z0, z1, c]) => { g += S.poly([[0.6, D + .002, z1], [6.6, D + .002, z1], [6.6, D + .002, z0], [0.6, D + .002, z0]], c); });
      S.put(-9e5, g, true); }
    // zone pads
    ZONES.forEach(([x0, y0, x1, y1]) => patch(S, x0, y0, x1 - x0, y1 - y0, '#F7F9FB'));
    // A · Reservoir & Subsurface: pump jacks over the reservoir, a sensor well and a model screen
    pumpjack(S, 1.4, 9.4); pumpjack(S, 3.4, 11.4); prism(S, 5.4, 9.6, 0, .14, 1.8, K.steel, { n: 6 }); gem(S, 5.4, 9.6, 2, .28); screen(S, 1.6, 12.4, 0, 2.2, 1.3, { bars: [.4, .55, .7, .85] });
    // B · Drilling & Completions: derrick on a pad, pipe racks, mud tanks
    box(S, 2.2, 1.6, 0, 2.4, 2.4, .35, K.slate); derrick(S, 3.4, 2.8, .35, 4.2); pipes(S, 1, 4.6, 5); box(S, 5, 1.2, 0, 1.2, 2.4, .7, K.white, { win: { rows: 1 } }); tank(S, 5.6, 5.2, .45, .7);
    const [bx, by] = P(3.4, 2.8, 2.6); S.put(3.4 + 2.8 + .3, `<g class="ix-block"><rect x="${(bx - 5).toFixed(1)}" y="${(by - 4).toFixed(1)}" width="10" height="8" rx="1.5" fill="${K.navy}"/></g>`);
    // C · Fleet & Field Operations: depot, control centre, trucks on the site road
    box(S, 9.2, 1, 0, 2.6, 1.8, 1.2, K.pale, { win: { rows: 1 } }); office(S, 11.8, 3.4, 1.4, 1.6, 1.6); prism(S, 9.8, 4.6, 0, .08, 2.4, K.steel, { n: 6 }); gem(S, 9.8, 4.6, 2.6, .22);
    // D · Safety & Risk Intelligence: camera mast with a scan cone, muster point, cones, crew
    prism(S, 11, 10.8, 0, .1, 2.6, K.steel, { n: 6 }); box(S, 10.8, 10.6, 2.6, .4, .4, .3, K.navy2);
    { const [a, b] = P(11, 10.8, 2.7); S.put(11 + 10.8 + 2, `<g class="ix-scan" style="transform-origin:${a.toFixed(1)}px ${b.toFixed(1)}px"><path d="M${a},${b} l90,40 a95,95 0 0 1 -30,40 z" fill="${K.gold}" opacity=".22"/></g>`); }
    box(S, 9.2, 8.8, 0, 1.4, 1.2, .9, K.white, { win: { rows: 1 } }); [[12.4, 9.4], [12.9, 10.2], [12.2, 11.4]].forEach(([x, y]) => prism(S, x, y, 0, .18, .45, '#D8752E', { n: 6, r2: .03 }));
    [[10.2, 12.2], [10.8, 12.6], [11.6, 12.3]].forEach(([x, y], i) => S.put(x + y, `<g class="ix-walk" style="--d:${i * .7}s">` + (() => { const T = new Scene(); person(T, x, y, i === 1 ? K.slate : K.navy2, 1); return T.items.map(t => t.s).join(''); })() + '</g>'));
    // E · Well Intervention: wellhead, coiled-tubing unit, crane with a hook that lifts
    prism(S, 16.2, 3, 0, .5, .3, K.slate, { n: 8 }); prism(S, 16.2, 3, .3, .22, 1.2, K.red, { n: 8 }); prism(S, 16.2, 3, 1.5, .3, .15, K.steel, { n: 8 });
    truck(S, 14.6, 4.8, K.white); prism(S, 15.4, 5.15, 1, .45, .28, K.navy2, { n: 10 }); crane(S, 18.6, 2.2, 3.2);
    { const [a, b] = P(17, 2.35, 2.2); S.put(18.6 + 2.2 + 1, `<g class="ix-hook"><line x1="${a}" y1="${(b - 30).toFixed(1)}" x2="${a}" y2="${b}" stroke="${K.navy}" stroke-width="1"/><rect x="${(a - 5).toFixed(1)}" y="${b}" width="10" height="8" fill="${K.gold}"/></g>`); }
    // F · Innovation Ecosystem: the lab hub with ScaleIQ core and idea nodes feeding it
    disc(S, 16.8, 10.8, 1.5, 1); core(S, 16.8, 10.8, 1.2);
    [[14.8, 9.2], [18.8, 9], [14.8, 12.6], [18.9, 12.6]].forEach(([x, y]) => { disc(S, x, y, .45); gem(S, x, y, .9, .22); link(S, [x, y, .3], [16.8, 10.8, .4], K.gold, { w: 1.2, dash: '3 4', depth: (x + y + 27.6) / 2 - 1.2 }); });
    // site road with trucks, pipeline and data links joining every area
    route(S, [[0.2, 7.5], [19.8, 7.5]], { packets: 0 }); route(S, [[7.7, 0.2], [7.7, 13.8]], { packets: 0 });
    const roadA = 'dzr-site-1', roadB = 'dzr-site-2';
    [[roadA, 9, 0], [roadA, 9, 4.5], [roadB, 7, 1.5]].forEach(([id, dur, b], i) => { const T = new Scene(); truck(T, -1.3, -.35, i ? K.white : K.gold);
      S.put(1e5 - 10, `<g class="ix-truck"><g transform="translate(0,-6) scale(.55)">${T.items.sort((a, c) => a.d - c.d).map(t => t.s).join('')}</g><animateMotion dur="${dur}s" begin="${b}s" repeatCount="indefinite" rotate="0" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"><mpath href="#${id}"/></animateMotion></g>`); });
    route(S, [[3.4, 6.6], [3.4, 7.1], [16.2, 7.1], [16.2, 6.4]], { at: .2, dur: 5, packets: 3 });   // drilling ↔ well intervention pipeline
    route(S, [[5.4, 9.6], [5.4, 8.2], [16.8, 8.2], [16.8, 9.4]], { at: .4, dur: 6, packets: 3 });     // reservoir data → innovation hub
    route(S, [[11, 10.8], [11, 8.6]], { at: .6, dur: 2.5, packets: 1 }); route(S, [[11, 4.6], [11, 6.6]], { at: .6, dur: 2.5, packets: 1 });
    [[1, 13.2], [6.2, 13], [13.6, 13.6], [19.4, 7.9], [0.5, 6.9], [13.8, 0.4]].forEach(([x, y]) => pine(S, x, y, .8));
    if (S.g3) site3(S);
  }
  // 3D-only moving parts of the energy site: trucks on the roads, the rig's travelling block, the crane hook, the crew
  function site3(S) {
    const mover = (build, path, dur, off) => { const m = new ISO3D.Mesh(), T = { m, g3: true }; build(T); let L = 0; const seg = []; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push([path[i - 1], path[i], L, l]); L += l; }
      S.dyn.push({ mesh: m, at: t => { let u = ((t / dur + off) % 2); u = u > 1 ? 2 - u : u; const d = u * L, q = seg.find(z => d <= z[2] + z[3]) || seg[seg.length - 1], f = (d - q[2]) / (q[3] || 1), gx = q[0][0] + (q[1][0] - q[0][0]) * f, gy = q[0][1] + (q[1][1] - q[0][1]) * f;
        const along = Math.abs(q[1][0] - q[0][0]) > Math.abs(q[1][1] - q[0][1]); return along ? new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, gx, 0, gy, 1]) : new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, gx, 0, gy, 1]); } }); };
    mover(T => truck3(T, -1.4, -.35, K.gold), [[1.5, 7.5], [18.5, 7.5]], 14, 0); mover(T => truck3(T, -1.4, -.35, K.white), [[2, 7.5], [18, 7.5]], 11, .9); mover(T => truck3(T, -1.4, -.35, K.white), [[7.7, 1.2], [7.7, 12.8]], 9, .4);
    const bob = (build, X, Y, Z, amp, dur) => { const m = new ISO3D.Mesh(); build({ m, g3: true }); S.dyn.push({ mesh: m, at: t => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, X, Y + amp * (.5 - .5 * Math.cos(t * 2 * Math.PI / dur)), Z, 1]) }); };
    bob(T => { box3(T, -.2, -.2, 0, .4, .4, .3, K.navy); tube3(T, [0, 0, .3], [0, 0, 1.4], .012, K.navy, 3); }, 3.4, 1.6, 2.8, 1.6, 4);
    bob(T => { tube3(T, [0, 0, 0], [0, 0, 1.2], .01, K.navy, 3); box3(T, -.15, -.15, -.25, .3, .3, .25, K.gold); }, 16.1, 1.9, 2.35, .7, 3.6);
    [[10.2, 12.2], [10.8, 12.6], [11.6, 12.3]].forEach(([x, y], i) => { const m = new ISO3D.Mesh(); person3({ m, g3: true }, 0, 0, i === 1 ? K.slate : K.navy2, 1); S.dyn.push({ mesh: m, at: t => { const u = Math.sin(t * .8 + i * 2) * .35; return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x + u, 0, y + u * .4, 1]); } }); });
  }
  function site() {
    seed = 99; RID = 0; KEY = 'site'; const S = new Scene(); drawSite(S);
    // render
    const items = S.items.sort((a, b) => a.d - b.d); const pad = 16;
    const vb = [S.minX - pad, S.minY - pad - 20, S.maxX - S.minX + pad * 2, S.maxY - S.minY + pad * 2 + 20];
    let k = 0; const body = items.map(it => it.base ? `<g class="dz-base">${it.s}</g>` : `<g class="dz-i" style="--i:${Math.min(40, k++)}">${it.s}</g>`).join('');
    // zone frames in screen space: centre, size and the halo drawn under the active area
    const zones = ZONES.map(([x0, y0, x1, y1]) => { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(q => P(q[0], q[1], 0)), xs = c.map(q => q[0]), ys = c.map(q => q[1]);
      return { x: Math.min(...xs), y: Math.min(...ys) - 4.2 * U, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) + 4.2 * U, poly: c.map(q => q.map(v => v.toFixed(1)).join(',')).join(' '), pin: P((x0 + x1) / 2, (y0 + y1) / 2, 0) }; });
    const halos = zones.map((z, i) => `<polygon class="ix-halo" data-z="${i}" points="${z.poly}" fill="rgba(216,178,90,.10)" stroke="${K.gold}" stroke-width="2" stroke-dasharray="6 5"/>`).join('');
    const baseEnd = body.indexOf('</g>') + 4;   // halos sit on the slab, under everything else
    return { vb, zones, svg: `<svg class="ix-svg" viewBox="${vb.map(v => v.toFixed(0)).join(' ')}" role="img" aria-label="Low-poly isometric energy site with six operational areas: reservoir and subsurface, drilling and completions, fleet and field operations, safety and risk intelligence, well intervention, and the innovation ecosystem"><g class="dz-flat">${body.slice(0, baseEnd)}</g><g class="ix-halos">${halos}</g><g class="dz-flat">${body.slice(baseEnd)}</g></svg>` };
  }

  function svg(key, label) {
    const f = SC[key]; if (!f) return '';
    seed = 7 + key.length * 131; RID = 0; KEY = key.replace(/[^a-z]/g, ''); const S = new Scene(); f(S);
    const items = S.items.sort((a, b) => a.d - b.d); const pad = 18;
    const vb = [S.minX - pad, S.minY - pad - 14, S.maxX - S.minX + pad * 2, S.maxY - S.minY + pad * 2 + 14].map(v => v.toFixed(0)).join(' ');
    let k = 0; const flat = [], ov = [];
    items.forEach(it => { if (it.d >= 2e5) ov.push(it.s); else flat.push(it.base ? `<g class="dz-base">${it.s}</g>` : `<g class="dz-i" style="--i:${k++}">${it.s}</g>`); });
    return `<div class="dz" data-dz="${key}" data-dz3="${key}"><svg viewBox="${vb}" role="img" aria-label="${(label || 'Low-poly isometric illustration').replace(/"/g, '&quot;')}"><g class="dz-flat">${flat.join('')}</g><g class="dz-ov">${ov.join('')}</g></svg></div>`;
  }

  /* ---------- Before / After ScaleIQ: one plant, two states, same camera ---------- */

  /* Before ScaleIQ, in 3D: the same yard, fully built but worn and disconnected — every zone has real, older kit, not placeholders */
  const RUST = '#9A6447', RUST2 = '#7C4F3A', FADE = '#CFC8BA', CARD = '#B9A27A';
  const drums = (S, x, y, n, col) => { for (let k = 0; k < n; k++) { const dx = (k % 3) * .26, dy = Math.floor(k / 3) * .26; prism3(S, x + dx, y + dy, 0, .11, .3, k % 2 ? col : RUST, { n: 10 }); prism3(S, x + dx, y + dy, .3, .115, .025, '#5A4A3E', { n: 10 }); } };
  const cartons = (S, x, y, n) => { for (let k = 0; k < n; k++) { const z = k > 3 ? .3 : 0, dx = (k % 2) * .34 + (k > 3 ? .12 : 0), dy = (Math.floor(k / 2) % 2) * .3; box3(S, x + dx, y + dy, z, .3, .26, .28, k % 3 ? CARD : '#A88F66'); box3(S, x + dx + .13, y + dy, z + .281, .04, .26, .005, '#D8C6A0'); } };
  const portacabin = (S, x, y, w, d, col) => { box3(S, x, y, 0, w, d, .12, '#8C8577'); box3(S, x + .03, y + .03, .12, w - .06, d - .06, .72, col, { win: { rows: 1, col: '#7A8796' }, noRoof: 1 }); box3(S, x, y, .84, w, d, .05, sh(col, .82)); for (let k = .2; k < w; k += .22) box3(S, x + k, y + d - .02, .14, .03, .02, .68, sh(col, .9)); };
  function before3(S) {
    // cracked, patched ground and dirt tracks
    [[1.2, 5.2, 1.4, .5], [7.6, 7.6, 2.2, .45], [14.2, 5.3, 1.6, .4], [19.4, 7.5, 1.8, .5], [9.4, 11.2, 1.6, .5]].forEach(([x, y, w, d]) => box3(S, x, y, 0, w, d, .018, '#D2C4A4'));
    [[3.1, 6.4], [8.2, 6.9], [16.6, 6.3], [21.2, 6.9], [11.4, 9.4]].forEach(([x, y], k) => prism3(S, x, y, 0, .18 + (k % 2) * .08, .02, '#9E9684', { n: 7 }));
    // HQ: a tired two-storey block with AC units, a rooftop water tank and a site portacabin
    box3(S, 1, 1, 0, 2.6, 2, 1.25, FADE, { win: { rows: 2, col: '#8494A6' } }); box3(S, .95, .95, 1.25, 2.7, 2.1, .06, '#B8B0A0');
    [[1.3, 1.4], [1.9, 1.4]].forEach(([x, y]) => box3(S, x, y, 1.31, .4, .3, .22, '#A39C8E')); prism3(S, 3.1, 2.3, 1.31, .26, .42, RUST, { n: 10 });
    portacabin(S, 3.9, 1.2, 1, .7, '#C8BFA9'); portacabin(S, 3.9, 2.3, 1, .7, '#BDB49E');
    // field: two working pump jacks, a manual gauge board and a crew logging readings by hand
    drums(S, 9, 1.3, 6, '#56636F'); box3(S, 9.3, 3.3, 0, .06, .06, .7, '#6B6457'); box3(S, 9.05, 3.32, .5, .56, .04, .36, '#F2EDE1'); [0, 1, 2].forEach(k => box3(S, 9.12 + k * .16, 3.31, .6, .1, .01, .12, k === 1 ? '#C2563E' : '#56636F'));
    person3(S, 9.9, 3.7, '#C9A24E', 0); person3(S, 7.9, 4.6, '#7A6E5D', 0); box3(S, 9.98, 3.55, .33, .14, .02, .17, '#F4F0E6');
    // tank farm: two tanks in service, the second pair still bare pads with abandoned scaffold
    frame3(S, 13.2, 3.4, 1.2, 1.1, 1.3, RUST2); for (let k = 0; k < 3; k++) box3(S, 13.2, 3.4 + k * .37, .65, 1.2, .06, .03, '#8B7A63');
    drums(S, 15.6, 3.6, 5, '#6A7783'); box3(S, 16.6, 4.6, 0, .6, .4, .22, '#A39C8E');
    // process: one column, patched pipe runs on timber sleepers, a diesel generator
    [[13, 15.4], [17.4, 19], [20.8, 22]].forEach(([a, b]) => { tube3(S, [a, 5.6, .45], [b, 5.6, .45], .07, '#8E8A80', 7); [a + .2, b - .2].forEach(x => box3(S, x - .1, 5.45, 0, .2, .3, .38, '#7D6A52')); });
    [15.6, 19.3].forEach(x => { box3(S, x, 5.45, 0, .5, .3, .08, '#B9A27A'); tube3(S, [x, 5.6, .1], [x + .5, 5.6, .15], .06, RUST, 6); });
    box3(S, 21.3, 3.6, 0, 1.1, .7, .55, '#C9A24E'); box3(S, 21.3, 3.6, .55, 1.1, .7, .04, '#8D7432'); tube3(S, [22.2, 3.8, .59], [22.2, 3.8, .95], .04, '#3A3A3A', 6);
    // bottom-left: paper office — portacabin, filing cartons stacked outside, a whiteboard of handwritten schedules
    portacabin(S, 1.2, 8.5, 1.8, .9, '#D0C7B1'); cartons(S, 3.3, 8.6, 6); cartons(S, 1.4, 10.2, 4);
    box3(S, 3.4, 10.4, 0, .05, .05, .75, '#6B6457'); box3(S, 3.1, 10.42, .45, .9, .03, .55, '#F4F2EC'); for (let k = 0; k < 3; k++) box3(S, 3.2, 10.45, .62 + k * .12, .5 + (k % 2) * .2, .005, .03, '#5A6E8A');
    // bottom-middle: an idle older tanker and a stack of worn tyres next to the parked trucks
    for (let k = 0; k < 4; k++) { prism3(S, 9.8 + (k % 2) * .03, 8.6, k * .15, .25, .13, '#2C2F35', { n: 14 }); prism3(S, 9.8 + (k % 2) * .03, 8.6, k * .15 + .131, .11, .005, '#4A4E56', { n: 12 }); }
    // bottom-right: a lone CCTV pole and a fuel bowser, neither connected to anything
    tube3(S, [19.2, 10.6, 0], [19.2, 10.6, 1.9], .045, '#6B6457', 6); box3(S, 19.05, 10.5, 1.9, .34, .2, .14, '#D6D1C6'); box3(S, 19.36, 10.55, 1.93, .05, .1, .08, '#2A2A2A');
    tube3(S, [22, 9.2, .35], [23.3, 9.2, .35], .3, '#B7AE9A', 12); [22.2, 23.1].forEach(x => tube3(S, [x, 8.95, .12], [x, 9.45, .12], .12, '#2C2F35', 10)); box3(S, 21.9, 8.95, 0, .12, .5, .3, '#8C8577');
    [[5.6, 11.4], [12.8, 7.6], [23.4, 11.2], [.6, 7.7]].forEach(([x, y]) => prism3(S, x, y, 0, .24, .14, '#A6987A', { n: 6, r2: .14 }));
  }
  function plant(S, after) {
    const W = 24, D = 12, A = after;
    slab(S, W, D, A ? '#EEF1F5' : '#E4DCCB', { side: K.navy, t: .6, jit: .03, zone: (i, j) => Math.abs(j - 6.6) < .8 || Math.abs(i - 11.6) < .7 ? (A ? '#5C6B7E' : '#B9B4A8') : (A ? ((i < 1 || j < 1 || i > W - 2 || j > D - 2) ? '#8FB27A' : '#EEF1F5') : '#E4DCCB') });
    [[0.4, 0.4, 4.6, 4.8], [5.4, 0.4, 5.4, 4.8], [12.6, 0.4, 4.8, 4.8], [18, 0.4, 5.6, 4.8], [0.4, 8, 4.6, 3.6], [5.4, 8, 5.4, 3.6], [12.6, 8, 4.8, 3.6], [18, 8, 5.6, 3.6]].forEach(([x, y, w, d], k) => patch(S, x, y, w, d, A ? (k === 4 || k === 7 ? '#A6C390' : '#F7F9FB') : (k % 3 ? '#E9E1CF' : '#D9CDB3')));
    // road markings
    for (let x = .6; x < W; x += 1.2) if (Math.abs(x - 11.6) > 1) box(S, x, 6.56, 0, .6, .08, .012, A ? '#F2C45A' : '#F4F6F9');
    // HQ
    if (A) { office(S, 1, 1, 2.6, 2, 1.9); tower(S, 3.7, 1.2, 1.1, 1.1, 3.4); [0, 1].forEach(r => panel(S, .9 + r * 1.7, 3.6, 1.5, .7)); }
    else if (!S.g3) { box(S, 1, 1, 0, 2.6, 2, 1.2, '#D5D8DC', { win: { rows: 1, col: K.glass } }); box(S, 3.9, 1.4, 0, .7, .6, .6, '#BFC4CA'); }
    // field: pump jacks
    pumpjack(S, 6, 1.2); pumpjack(S, 6, 3.2); if (A) { pumpjack(S, 8.6, 1.2); pumpjack(S, 8.6, 3.2); [[8, 2.6], [10.6, 2.6]].forEach(([x, y]) => { prism(S, x, y, 0, .06, 1.6, K.steel, { n: 6 }); prism(S, x, y, 1.6, .12, .12, K.gold, { n: 8, e: .8 }); }); }
    else if (!S.g3) { box(S, 8.8, 1.4, 0, .6, .5, .5, '#BFC4CA'); box(S, 9, 3.4, 0, .5, .5, .25, '#A9AFB7'); }
    // tank farm
    tank(S, 13.8, 1.8, .8, 1.3); tank(S, 16, 1.8, .8, 1.3); if (A) { tank(S, 13.8, 4, .8, 1.3); tank(S, 16, 4, .8, 1.3); } else { prism(S, 13.8, 4, 0, .85, .08, '#C9CDD2', { n: 16 }); prism(S, 16, 4, 0, .85, .08, '#C9CDD2', { n: 16 }); }
    // process unit
    prism(S, 19.6, 2, 0, .5, A ? 3.4 : 2.8, A ? K.white : '#D8D2C6', { n: 12, r2: .42 }); stack(S, 22.6, 1.4, 2.8);
    if (A) { prism(S, 21, 2.4, 0, .42, 2.7, K.white, { n: 12 }); cooling(S, 21.6, 4.1); frame(S, 18.6, 3.4, 1.4, 1.2, 1.1); }
    else { frame(S, 18.6, 3.4, 1.4, 1.2, .8, '#7E8794'); }
    // pipe rack: continuous after, broken runs before
    if (A) { for (let i = 0; i < 3; i++) { link(S, [13, 5.6 + i * .14, .7], [23, 5.6 + i * .14, .7], i ? K.steel : K.gold, { w: 7 }); } for (let x = 13; x <= 23; x += 2) { box(S, x - .05, 5.45, 0, .1, .1, .7, K.navy2); box(S, x - .05, 5.45, .62, .1, .5, .06, K.navy2); } }
    else if (!S.g3) { link(S, [13, 5.6, .5], [15.4, 5.6, .5], '#9AA3AE', { w: 7 }); link(S, [17.4, 5.6, .5], [19, 5.6, .5], '#9AA3AE', { w: 7 }); link(S, [20.8, 5.6, .5], [22, 5.6, .5], '#9AA3AE', { w: 7 }); }
    // bottom row
    if (A) { frame(S, 1.2, 8.8, 1.6, 1.4, 1.3); gear(S, 2, 9.5, 1.6); box(S, 3.2, 8.7, 0, 1.4, 1.6, 1, K.white, { win: { rows: 1 } }); [[1.4, 10.9], [1.9, 11.1], [2.6, 10.9]].forEach(([x, y], i) => person(S, x, y, i === 1 ? K.gold : K.navy2, 1)); }
    else if (!S.g3) { [[1.4, 9], [2.1, 9.3], [1.7, 9.9], [3.3, 10.4]].forEach(([x, y], i) => box(S, x, y, 0, .5, .45, .35 + (i % 2) * .2, '#B8A88C')); box(S, 2.4, 8.8, 0, .8, .6, .5, '#BFC4CA'); }
    if (A) { box(S, 6, 8.6, 0, 2.6, 1.6, 1.2, K.pale, { win: { rows: 1 } }); } else { truck(S, 6.2, 9.2, '#B9BEC5'); truck(S, 6.6, 10.6, '#C7CBD0'); }
    if (A) { disc(S, 14.9, 9.8, 1.6, 1); core(S, 14.9, 9.8, 1.4); [[13, 8.5], [13, 10.6], [16.4, 8.5]].forEach(([x, y]) => rack(S, x, y)); label(S, 14.9, 9.8, 2.4, 'ScaleIQ', '', { hub: 1 }); }
    else { docs(S, 13.6, 9.2); docs(S, 15, 10.2); screen(S, 15.8, 8.8, 0, 1.4, 1, { bars: [.3, .4, .2] }); }
    if (A) { antenna(S, 19.4, 9.6); office(S, 20.6, 8.6, 2.2, 1.6, 1.3, K.pale); turbine(S, 22.8, 11, 3.2, .4); }
    else if (!S.g3) { box(S, 20.6, 8.6, 0, 2.2, 1.6, .9, '#D5D8DC', { win: { rows: 1, col: K.glass } }); } else { box3(S, 20.4, 8.4, 0, 1.3, 1.1, .85, FADE, { win: { rows: 1, col: '#8494A6' } }); box3(S, 20.35, 8.35, .85, 1.4, 1.2, .05, '#B8B0A0'); }
    // isolated server sheds and warning beacons (before) / connected data routes (after)
    if (!A) { [[4.2, 3.6], [10.2, 4.2], [17.6, 3], [11, 10.8]].forEach(([x, y]) => { box(S, x - .3, y - .25, 0, .6, .5, .55, '#A9AFB7'); prism(S, x, y, .55, .05, .5, K.steel, { n: 6 }); prism(S, x, y, 1.05, .1, .12, '#D9483B', { n: 8, e: .9 }); }); }
    else { route(S, [[3.6, 4.6], [3.6, 6.1], [14.9, 6.1], [14.9, 8.2]], { at: .2, dur: 5, packets: 3, tint: '#27A9C9', bed: '#CFE6EE' }); route(S, [[10.4, 4.6], [10.4, 6.1]], { at: .3, dur: 2, packets: 1 }); route(S, [[16.9, 5], [16.9, 7.2], [16.2, 7.2], [16.2, 8.4]], { at: .4, dur: 2.5, packets: 1 });
      route(S, [[2.4, 8.6], [2.4, 7.2], [13.4, 7.2]], { at: .5, dur: 4, packets: 2, tint: '#27A9C9', bed: '#CFE6EE' }); route(S, [[19.4, 8.6], [19.4, 7.2], [16.6, 7.2]], { at: .6, dur: 2.6, packets: 1 }); }
    [[.6, 5.6], [4.8, 5.4], [11.2, .6], [17.6, 11.6], [23.4, 6], [10.8, 11.4]].forEach(([x, y]) => (A ? tree : pine)(S, x, y, A ? .8 : .7));
    if (A) [[1.2, 11.5], [4.4, 11.5], [9.4, 11.5], [12.2, 11.5], [18.2, 11.5], [.5, 7.6], [23.5, 4.2], [23.5, 9.2], [7.2, .5], [12.2, .5]].forEach(([x, y], k) => tree(S, x, y, .62 + (k % 3) * .14));
    else [[3.4, 11.4], [9.6, .7], [21.4, 11.4]].forEach(([x, y]) => prism(S, x, y, 0, .22, .12, '#B5A77F', { n: 6, r2: .12 }));
    if (!A && S.g3) before3(S);
    if (A && S.g3) { const m = new ISO3D.Mesh(), T = { m, g3: true }; truck3(T, -1.4, -.35, K.gold); S.dyn.push({ mesh: m, at: t => { let u = (t / 12) % 2; u = u > 1 ? 2 - u : u; return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 2 + u * 19, 0, 6.7, 1]); } }); }
  }
  const compare = () => { seed = 31; const A = new Scene(); plant(A, 0); const B = new Scene(); seed = 31; plant(B, 1);
    const mn = [Math.min(A.minX, B.minX), Math.min(A.minY, B.minY)], mx = [Math.max(A.maxX, B.maxX), Math.max(A.maxY, B.maxY)], pad = 20;
    const vb = [mn[0] - pad, mn[1] - pad, mx[0] - mn[0] + pad * 2, mx[1] - mn[1] + pad * 2].map(v => v.toFixed(0)).join(' ');
    const flat = S => S.items.sort((a, b) => a.d - b.d).filter(i => i.d < 2e5).map(i => i.s).join(''), ov = S => S.items.filter(i => i.d >= 2e5).map(i => i.s).join('');
    return { vb, before: flat(A), after: flat(B), ovA: ov(A), ovB: ov(B) }; };

  /* ---------- mounting: swap each flat drawing for the lit 3D model when WebGL2 is available ---------- */
  const reduceM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fitVB = (vb, w, h) => { let [x, y, W, H] = vb; const ar = w / Math.max(1, h); if (W / H > ar) { const nh = W / ar; y -= (nh - H) / 2; H = nh; } else { const nw = H * ar; x -= (nw - W) / 2; W = nw; } return [x, y, W, H]; };

  /* Before/After as a horizontal band: turn the 24 × 12 plant 45° about its centre so its long side runs straight across the screen */
  // BK stretches the ground's depth before the turn: the same as raising the camera, so the yard reads from above, square and clear
  const RA = Math.SQRT1_2, BK = 1.7, RM = new Float32Array([RA, 0, -RA, 0, 0, 1, 0, 0, BK * RA, 0, BK * RA, 0, RA * (-12 - 6 * BK), 0, RA * (12 - 6 * BK), 1]);
  const rotP = (x, y, z) => { const X = x - 12, Z = (z - 6) * BK; return [(X + Z) * RA, y, (-X + Z) * RA]; };
  function turnWorld(w) { const m = w.mesh, P = m.p, N = m.n;
    for (let i = 0; i < P.length; i += 3) { const r = rotP(P[i], P[i + 1], P[i + 2]); P[i] = r[0]; P[i + 2] = r[2]; }
    if (N) for (let i = 0; i < N.length; i += 3) { let x = N[i], y = N[i + 1], z = N[i + 2] / BK; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; N[i] = (x + z) * RA; N[i + 1] = y; N[i + 2] = (-x + z) * RA; }
    const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = v; } return o; };
    (w.dyn || []).forEach(d => { const f = d.at; d.at = t => { const r = f(t); return r && r.m ? { m: mul(RM, r.m), dim: r.dim } : r ? mul(RM, r) : r; }; });
    w.bb = [-24, -1, -24, 24, 6, 24]; return w; }
  const baScreen = (gx, gy, h) => { const r = rotP(gx, h, gy); return [(r[0] - r[2]) * C30 * U, ((r[0] + r[2]) * .5 - h) * U]; };
  // frame: inside the yard's side fences, from just behind the back fence to just in front of the front edge — the site fills the box
  const BA_VB = [-438, -268, 876, 474];
  const coverVB = (vb, w, h) => { let [x, y, W, H] = vb; const ar = w / Math.max(1, h); if (W / H > ar) { const nw = H * ar; x += (W - nw) / 2; W = nw; } else { const nh = W / ar; y += (H - nh) * .7; H = nh; } return [x, y, W, H]; };
  function build3(key) { const S = new Scene3(); RID = 0; KEY = key.replace(/[^a-z]/g, '');
    if (key === 'site') { seed = 99; drawSite(S); } else if (key === 'ba-before' || key === 'ba-after') { seed = 31; plant(S, key === 'ba-after'); } else { seed = 7 + key.length * 131; SC[key](S); }
    return S.world(); }
  function mount(root) {
    if (typeof ISO3D === 'undefined') return;
    (root || document).querySelectorAll('[data-dz3]:not([data-dz3-on])').forEach(el => {
      const key = el.dataset.dz3, svgEl = el.querySelector('svg'); el.setAttribute('data-dz3-on', '1'); if (!svgEl) return;
      const cv = document.createElement('canvas'); cv.className = 'dz-cv'; cv.setAttribute('aria-hidden', 'true'); el.insertBefore(cv, el.firstChild);
      let R; try { R = new ISO3D.Renderer(cv); if (key === 'ba') { R.add(turnWorld(build3('ba-before'))); R.add(turnWorld(build3('ba-after'))); R.split = .5; } else R.add(build3(key)); } catch (e) { console.warn('dz3', key, e && e.message); cv.remove(); return; }
      cv.__r = R; el.classList.add('dz3-on');
      const place = () => { const a = el.getBoundingClientRect(), b = svgEl.getBoundingClientRect(); Object.assign(cv.style, { left: (b.left - a.left) + 'px', top: (b.top - a.top) + 'px', width: b.width + 'px', height: b.height + 'px' }); return b; };
      const vbOf = () => key === 'ba' ? BA_VB.slice() : svgEl.getAttribute('viewBox').split(/[\s,]+/).map(Number);
      const hub = key === 'ba' ? el.querySelector('.ba3-hub') : null, hubP = baScreen(14.9, 9.8, 1.9);
      let raf = 0, t0 = performance.now(), seen = true;
      const frame = now => { raf = 0; const b = place(); const v = key === 'ba' ? coverVB(vbOf(), b.width, b.height) : fitVB(vbOf(), b.width, b.height); R.setView(v);
        if (hub) { const x = (hubP[0] - v[0]) / v[2] * b.width, y = (hubP[1] - v[1]) / v[3] * b.height; hub.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; hub.style.opacity = x - (R.split || 0) * b.width > (hub.firstChild.offsetWidth / 2 + 34) ? 1 : 0; } R.draw(reduceM ? 0 : (now - t0) / 1000); if (!reduceM && seen && cv.isConnected) raf = requestAnimationFrame(frame); };
      const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) kick(); }).observe(el);
      if ('ResizeObserver' in window) new ResizeObserver(kick).observe(el);
      cv.__kick = kick; kick(); });
  }

  /* ===================== For the Industry: six platforms, one journey (WebGL2) =====================
     Each area is its own 6 × 6 platform, modelled in local coordinates; the six sit corner to corner along one
     isometric diagonal, which reads as a single horizontal row on screen. Scroll drives reveal, activation and the
     quieter state of the scenes already passed; only the active scene's machinery moves. */
  const JS = 6.35, JW = 6;                         // spacing along the diagonal (grid units) and platform size
  const mmul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = v; } return o; };
  const TR = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const SCL = (sx, sy, sz) => new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1]);
  const ROT = (ax, a) => { const c = Math.cos(a), s = Math.sin(a); return ax === 'y' ? new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]) : ax === 'x' ? new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]) : new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  // world position of grid point (x, y, z) → model translation
  const at3 = (x, y, z) => TR(x, z, y);
  // a mover: geometry built at the origin, placed by a function of time
  const mv = (S, build, place) => { const m = new ISO3D.Mesh(); build({ m, g3: true }); S.dyn.push({ mesh: m, at: place }); };
  function plinth(S, top, o = {}) { const t = o.t || .55, side = o.side || K.navy;
    for (let i = 0; i < JW; i++) for (let j = 0; j < JW; j++) { const c = typeof top === 'function' ? top(i + .5, j + .5) : top, k1 = .985 + rnd() * .03, k2 = .985 + rnd() * .03;
      face(S.m, [W3(i, j, 0), W3(i + 1, j, 0), W3(i + 1, j + 1, 0)], shc(c, k1), 0, [0, 1, 0]); face(S.m, [W3(i, j, 0), W3(i + 1, j + 1, 0), W3(i, j + 1, 0)], shc(c, k2), 0, [0, 1, 0]); }
    box3(S, -.02, -.02, -.09, JW + .04, JW + .04, .088, '#DCE2EA'); box3(S, -.02, -.02, -.12, JW + .04, JW + .04, .03, K.gold); box3(S, 0, 0, -t, JW, JW, t - .12, side);
    box3(S, .03, .03, -t * .6, JW - .06, JW - .06, .02, sh(side, 1.3)); }
  const grate = (S, x, y, w, d, z) => { box3(S, x, y, z, w, d, .05, '#5B6B80'); for (let i = .15; i < w; i += .18) box3(S, x + i, y, z + .05, .02, d, .012, '#41546C'); };
  const skid = (S, x, y, w, d) => { box3(S, x, y, 0, w, d, .1, K.navy2); [[x, y], [x + w - .08, y], [x, y + d - .08], [x + w - .08, y + d - .08]].forEach(([a, b]) => box3(S, a, b, .1, .08, .08, .04, K.slate)); };
  const valveTree = (S, x, y, z = 0) => { prism3(S, x, y, z, .28, .12, K.navy2, { n: 8 }); prism3(S, x, y, z + .12, .13, .5, K.red, { n: 8 }); [.25, .45].forEach(h => { prism3(S, x, y, z + h, .17, .06, K.steel, { n: 8 }); tube3(S, [x - .32, y, z + h + .03], [x + .32, y, z + h + .03], .045, K.red, 6); prism3(S, x + .36, y, z + h - .04, .1, .02, K.gold, { n: 8, rot: 0 }); });
    prism3(S, x, y, z + .62, .1, .25, K.steel, { n: 8 }); prism3(S, x, y, z + .87, .14, .06, K.navy2, { n: 8 }); };
  const cabin = (S, x, y, w, d, h, col = K.white) => { box3(S, x, y, 0, w, d, .08, K.slate); box3(S, x + .04, y + .04, .08, w - .08, d - .08, h, col, { win: { rows: 1, col: K.glass }, noRoof: 1 }); box3(S, x, y, .08 + h, w, d, .07, sh(col, .85)); box3(S, x + w * .55, y + d * .2, .15 + h, .28, .24, .14, K.steel); };
  const beacon = (S, x, y, z, i) => mv(S, T => prism3(T, 0, 0, 0, .07, .1, '#E8563F', { n: 8, e: 1 }), t => { const k = .7 + .5 * Math.max(0, Math.sin(t * 5 + i)); return mmul(at3(x, y, z), SCL(k, k, k)); });


  // site dressing shared by the journey platforms: planted bed, perimeter handrail, lamp posts and crew — placed per scene in free ground
  const BEDS = [[.2, 4.7, 1.6, 1.1], [4.4, 4.2, 1.4, 1.5], [4.1, 1.3, .75, 1.9], [5.15, 2.2, .7, 1.5], [.3, 4.75, 2, 1], [3.7, 4.9, .75, .9]];
  const CREW = [[2.3, 2.9], [3.3, 4.6], [4.5, 4.5], [2.6, 4.2], [2.8, 2.7], [3.9, 3.3]];
  function dress(S, i) { const [x, y, w, d] = BEDS[i];
    box3(S, x, y, 0, w, d, .05, K.conc); box3(S, x + .05, y + .05, .05, w - .1, d - .1, .04, '#86A86F');
    const n = Math.max(2, Math.round(w * d * 1.6)); for (let k = 0; k < n; k++) { const tx = x + .25 + rnd() * (w - .5), ty = y + .25 + rnd() * (d - .5); tree3(S, tx, ty, .55 + rnd() * .45); }
    box3(S, x + .08, y + d - .22, .09, w - .16, .14, .16, '#4E7347');
    if (i) { rail3(S, [.15, JW - .06, 0], [JW - .15, JW - .06, 0], .3, K.gold); tube3(S, [.15, JW - .06, .3], [JW - .15, JW - .06, .3], .02, K.gold, 4); rail3(S, [JW - .06, .15, 0], [JW - .06, JW - .15, 0], .3, K.gold); tube3(S, [JW - .06, .15, .3], [JW - .06, JW - .15, .3], .02, K.gold, 4); }
    [[JW - .25, .25], [.25, JW - .25]].forEach(([a, b]) => { tube3(S, [a, b, 0], [a, b, 1.1], .025, K.navy2, 5); box3(S, a - .09, b - .05, 1.06, .18, .1, .05, '#FFF1C9', { e: 1 }); });
    const [px, py] = CREW[i]; person3(S, px, py, '#E8A33A', 1); person3(S, px + .35, py + .15, '#F2F4F7', 1); }
  const AREAS3 = [
    // 01 Reservoir & Subsurface — a cut-away block: strata, a gold reservoir layer and a wellbore with a lateral
    S => { const L = [[0, -.32, '#8E7656'], [-.32, -.7, '#B49B76'], [-.7, -.98, '#BAC1CA'], [-.98, -1.42, '#C9A24E'], [-1.42, -1.72, '#6B7787'], [-1.72, -2.3, K.navy]];
      const quads = [[0, 0, 6, 3], [0, 3, 3, 3]]; L.forEach(([z0, z1, c], i) => quads.forEach(([x, y, w, d]) => box3(S, x, y, z1, w, d, z0 - z1, i === 3 ? c : c, { e: i === 3 ? .18 : 0 })));
      box3(S, 3, 3, -2.3, 3, 3, .08, K.navy); box3(S, -.02, -.02, -.07, 6.04, 6.04, .07, '#DCE2EA');
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (!(i >= 3 && j >= 3)) { const c = (i + j) % 2 ? '#E7E2D6' : '#E2DCCD'; face(S.m, [W3(i, j, .001), W3(i + 1, j, .001), W3(i + 1, j + 1, .001), W3(i, j + 1, .001)], rgb((i + j) % 2 ? '#93B27B' : '#8DAD75'), 0, [0, 1, 0]); }
      // wellbore down the cut face and a horizontal lateral through the reservoir
      tube3(S, [3.02, 4.4, 0], [3.02, 4.4, -1.15], .05, '#2B3A4E', 6); tube3(S, [3.02, 4.4, -1.15], [3.02, 4.9, -1.2], .05, '#2B3A4E', 6); tube3(S, [3.05, 4.9, -1.2], [3.05, 5.95, -1.2], .05, K.gold, 6, .6);
      [4.9, 5.3, 5.7].forEach(y => prism3(S, 3.06, y, -1.27, .09, .14, '#F4D58A', { n: 6, e: .9 }));
      valveTree(S, 2.6, 4.4); skid(S, 2, 3.7, .5, 1.3); cabin(S, .5, 3.6, 1.2, .9, .7);
      // seismic receivers in a survey grid, monitoring mast
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { prism3(S, .7 + i * 1.3, .6 + j * .8, 0, .05, .16, K.navy2, { n: 6 }); prism3(S, .7 + i * 1.3, .6 + j * .8, .16, .06, .03, K.gold, { n: 6 }); }
      lattice3(S, 5.2, 1.6, 0, 1.8, .3, .1, 4, K.steel); box3(S, 5.05, 1.45, 1.8, .3, .3, .16, K.navy2);
      mv(S, T => { prism3(T, 0, 0, 0, .5, .015, K.gold, { n: 20, r2: .5, e: .7 }); }, t => mmul(at3(5.2, 1.6, 1.98), SCL(.4 + (t * .6 % 1) * 1.6, 1, .4 + (t * .6 % 1) * 1.6)));
      mv(S, T => box3(T, -.06, -.06, 0, .12, .12, .12, K.gold, { e: .8 }), t => { const u = (t * .35) % 1; return at3(3.05, 4.9 + u * 1.05, -1.26); }); },

    // 02 Drilling & Completions — rig on a substructure, pipe deck and catwalk, mud tanks, doghouse, BOP under the floor
    S => { plinth(S, (i, j) => (i < 1 || j > 5) ? '#9BB884' : '#E2D6BC');
      box3(S, 1.2, 1.2, 0, 2.6, 2.6, .12, K.slate); [[1.3, 1.3], [3.5, 1.3], [1.3, 3.5], [3.5, 3.5]].forEach(([x, y]) => box3(S, x, y, .12, .2, .2, .95, K.navy2));
      [[1.3, 1.3, 3.5, 3.5], [3.5, 1.3, 1.3, 3.5]].forEach(([a, b, c, d]) => tube3(S, [a + .1, b + .1, .15], [c + .1, d + .1, 1.05], .03, K.navy2, 4));
      grate(S, 1.2, 1.2, 2.6, 2.6, 1.07); prism3(S, 2.5, 2.5, .12, .28, .55, K.red, { n: 10 }); prism3(S, 2.5, 2.5, .67, .34, .14, K.navy2, { n: 10 }); prism3(S, 2.5, 2.5, .81, .22, .26, K.red, { n: 10 });
      lattice3(S, 2.5, 2.5, 1.12, 3.9, 1.45, .38, 8, K.gold); box3(S, 2.2, 2.2, 5.02, .6, .6, .22, K.navy2); rail3(S, [1.2, 3.8, 1.12], [3.8, 3.8, 1.12], .4, K.gold); rail3(S, [3.8, 1.2, 1.12], [3.8, 3.8, 1.12], .4, K.gold);
      box3(S, 3.9, 2.9, .12, 1, .8, .9, K.white, { win: { rows: 1, col: K.glass }, noRoof: 1 }); box3(S, 3.85, 2.85, 1.02, 1.1, .9, .06, K.slate);
      // pipe deck, catwalk (V-door ramp) and tubulars
      box3(S, 2.3, 4, 0, .45, 1.7, .32, K.slate); face(S.m, [W3(2.3, 3.8, 1.07), W3(2.75, 3.8, 1.07), W3(2.75, 4.2, .32), W3(2.3, 4.2, .32)], rgb('#5B6B80'), 0, [0, 1, 1]);
      for (let i = 0; i < 5; i++) tube3(S, [.4 + i * .17, 4.2, .2], [.4 + i * .17, 5.7, .2], .07, i % 2 ? '#B9C1CC' : '#9AA5B3', 7); [4.4, 5.5].forEach(y => box3(S, .3, y, 0, .95, .08, .14, K.navy2));
      // mud system
      [0, 1].forEach(k => { box3(S, 4.3 + k * .02, .4 + k * 1.05, 0, 1.3, .95, .75, '#7E8A99', { top: 1.05 }); rail3(S, [4.3, .4 + k * 1.05, .75], [5.6, .4 + k * 1.05, .75], .3, K.gold); prism3(S, 4.95, .87 + k * 1.05, .75, .12, .3, K.steel, { n: 8 }); });
      tube3(S, [4.3, 1.4, .5], [3.7, 1.4, .5], .05, K.steel, 6);
      mv(S, T => { box3(T, -.22, -.22, 0, .44, .44, .38, K.navy); box3(T, -.12, -.12, -.3, .24, .24, .3, K.gold, { e: .2 }); tube3(T, [-.12, 0, .38], [-.12, 0, 1.6], .01, K.navy, 3); tube3(T, [.12, 0, .38], [.12, 0, 1.6], .01, K.navy, 3); },
        t => at3(2.5, 2.5, 2.1 + 1.6 * (.5 - .5 * Math.cos(t * 1.4)))); },

    // 03 Fleet & Field Operations — a yard road loop, tanker and flatbed on the move, canopy depot, container stack, light tower
    S => { plinth(S, (i, j) => (i < 1 || i > 5 || j < 1 || j > 5) ? '#C9D0DA' : '#A3BF8C');
      // the loop road with kerbs and centre dashes
      [[.15, .15, 5.7, .7], [.15, 5.15, 5.7, .7], [.15, .15, .7, 5.7], [5.15, .15, .7, 5.7]].forEach(([x, y, w, d]) => box3(S, x, y, 0, w, d, .02, '#3E4C5E'));
      for (let k = .6; k < 5.4; k += .7) { box3(S, k, .48, .02, .35, .04, .005, '#E9EDF2'); box3(S, k, 5.48, .02, .35, .04, .005, '#E9EDF2'); box3(S, .48, k, .02, .04, .35, .005, '#E9EDF2'); box3(S, 5.48, k, .02, .04, .35, .005, '#E9EDF2'); }
      // canopy depot with fuel islands
      [[1.4, 1.4], [3.6, 1.4], [1.4, 2.6], [3.6, 2.6]].forEach(([x, y]) => box3(S, x, y, 0, .1, .1, 1.05, K.navy2)); box3(S, 1.25, 1.25, 1.05, 2.6, 1.55, .14, K.white); box3(S, 1.25, 2.78, 1.05, 2.6, .02, .14, K.gold, { e: .3 });
      [1.9, 3.1].forEach(x => { box3(S, x, 1.9, 0, .3, .2, .45, K.slate); box3(S, x + .05, 2.101, .25, .2, .01, .12, '#6FD4A0', { e: .7 }); });
      // container stack and light tower
      [[1.3, 3.8, 0, K.navy2], [2.45, 3.8, 0, '#7E8A99'], [1.3, 3.8, .62, '#9FB0C3'], [1.85, 4.5, 0, K.gold]].forEach(([x, y, z, c]) => { box3(S, x, y, z, 1.1, .6, .6, c); for (let k = .12; k < 1.1; k += .14) box3(S, x + k, y + .601, z + .04, .03, .005, .52, sh(c, .8)); });
      box3(S, 3.9, 3.9, 0, .7, .5, .25, '#D9A43A'); tube3(S, [4.25, 4.15, .25], [4.25, 4.15, 1.9], .035, K.steel, 6); box3(S, 3.95, 4, 1.9, .6, .3, .18, K.navy2); [0, 1, 2].forEach(k => box3(S, 4 + k * .18, 4.301, 1.93, .14, .005, .12, '#FFF1C9', { e: 1 }));
      const loop = [[.5, .5], [5.5, .5], [5.5, 5.5], [.5, 5.5], [.5, .5]], segs = []; let L = 0; for (let i = 1; i < loop.length; i++) { const l = Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]); segs.push([loop[i - 1], loop[i], L, l]); L += l; }
      const along = u => { const d = (u % 1) * L, q = segs.find(z => d <= z[2] + z[3]) || segs[3], f = (d - q[2]) / q[3]; return [q[0][0] + (q[1][0] - q[0][0]) * f, q[0][1] + (q[1][1] - q[0][1]) * f, Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0])]; };
      const veh = (T, tank) => { box3(T, -.7, -.2, .12, 1.4, .4, .06, K.navy2); [-.5, -.25, .45].forEach(x => [-.24, .24].forEach(y => tube3(T, [x, y - .04, .11], [x, y + .04, .11], .1, '#1B2230', 10)));
        box3(T, .3, -.2, .18, .45, .4, .42, K.white); box3(T, .72, -.17, .26, .03, .34, .2, '#22354D', { e: .06 });
        if (tank) { tube3(T, [-.68, 0, .42], [.25, 0, .42], .22, '#C9CFD7', 12); [-.45, -.05].forEach(x => tube3(T, [x, 0, .42], [x + .04, 0, .42], .235, K.gold, 12)); } else { box3(T, -.7, -.2, .18, .98, .4, .05, '#7E8A99'); for (let i = 0; i < 3; i++) tube3(T, [-.65, -.12 + i * .12, .29], [.22, -.12 + i * .12, .29], .05, '#9AA5B3', 6); } };
      [[0, 1], [.5, 0]].forEach(([off, tank]) => mv(S, T => veh(T, tank), t => { const [x, y, a] = along(off + t * .05); return mmul(at3(x, y, 0), ROT('y', -a)); })); },

    // 04 Safety & Risk Intelligence — process train, flare, gas detectors with beacons, CCTV mast, muster point
    S => { plinth(S, (i, j) => (j > 5 || i > 5) ? '#9BB884' : '#E1E6EC');
      grate(S, .5, .6, 3, 2.2, 0);
      [[1, 1.2, .38, 2.6], [1.9, 1.3, .3, 2.1], [2.7, 1.2, .34, 2.4]].forEach(([x, y, r, h]) => { prism3(S, x, y, .05, r, h, K.white, { n: 14 }); prism3(S, x, y, .05 + h, r, .18, K.white, { n: 14, r2: r * .4 }); for (let z = .6; z < h; z += .55) { prism3(S, x, y, z, r + .07, .03, '#5B6B80', { n: 14 }); } ladder3(S, x + r + .04, y, .05, h); });
      for (let i = 0; i < 3; i++) tube3(S, [.6, 2.2 + i * .14, .7], [3.4, 2.2 + i * .14, .7], .05, i ? '#B9C1CC' : K.gold, 6); [.7, 1.7, 2.7].forEach(x => { box3(S, x, 2.1, .05, .08, .5, .08, K.navy2); box3(S, x, 2.1, .6, .08, .5, .06, K.navy2); });
      tube3(S, [.5, 3.3, .35], [2.1, 3.3, .35], .22, '#C9CFD7', 12); [.6, 2].forEach(x => box3(S, x - .1, 3.15, 0, .2, .3, .15, K.navy2));
      // flare stack and flame
      lattice3(S, 4.9, 1.1, 0, 3.6, .5, .18, 7, K.steel); prism3(S, 4.9, 1.1, 0, .06, 3.75, '#C9CFD7', { n: 8 });
      mv(S, T => { prism3(T, 0, 0, 0, .16, .45, '#F29A38', { n: 8, r2: 0, e: 1 }); prism3(T, 0, 0, .05, .09, .3, '#FFE08A', { n: 8, r2: 0, e: 1 }); }, t => mmul(at3(4.9, 1.1, 3.78), SCL(1, .85 + .25 * Math.sin(t * 9) * Math.sin(t * 3.3), 1)));
      // gas detectors with beacons
      [[3.9, 3.1], [1.2, 4.4], [3.2, 5.2], [5.3, 4.2]].forEach(([x, y], i) => { tube3(S, [x, y, 0], [x, y, .75], .025, K.steel, 5); box3(S, x - .07, y - .05, .55, .14, .1, .14, K.gold); beacon(S, x, y, .77, i); });
      // CCTV mast with a sweeping camera and a translucent watch cone
      tube3(S, [4.6, 4.6, 0], [4.6, 4.6, 2.2], .05, K.navy2, 6); box3(S, 4.45, 4.45, 0, .3, .3, .1, K.slate);
      mv(S, T => { box3(T, -.06, -.1, 0, .32, .2, .16, K.white); box3(T, .26, -.06, .03, .05, .12, .1, '#22354D', { e: .2 }); prism3(T, .9, 0, -.6, .55, .02, K.gold, { n: 16, e: .25 }); }, t => mmul(at3(4.6, 4.6, 2.2), ROT('y', 2.2 + .9 * Math.sin(t * .8))));
      // muster point and a fire monitor
      box3(S, .9, 4.6, 0, 1.2, .9, .02, '#2E7D57'); box3(S, 1.4, 5.35, 0, .06, .06, .8, K.navy2); box3(S, 1.2, 5.38, .62, .46, .03, .3, '#2E7D57'); prism3(S, 2.7, 4.3, 0, .1, .5, K.red, { n: 8 }); tube3(S, [2.7, 4.3, .5], [2.95, 4.1, .62], .05, K.red, 6); },

    // 05 Well Intervention — wellhead with an injector head held by a crane, coiled-tubing reel trailer, control cab, pump skid
    S => { plinth(S, (i, j) => j > 4.6 && i < 2.6 ? '#93B27B' : '#DDD3BE');
      box3(S, 3.2, 3, 0, 1.6, 1.6, .1, K.conc); valveTree(S, 4, 3.8, .1); prism3(S, 4, 3.8, 1.05, .16, .9, '#C9CFD7', { n: 8 }); box3(S, 3.72, 3.52, 1.95, .56, .56, .55, K.gold); box3(S, 3.66, 3.46, 2.5, .68, .68, .08, K.navy2);
      // goose-neck guiding the tubing down into the injector
      for (let k = 0; k < 6; k++) { const a1 = Math.PI * k / 6, a2 = Math.PI * (k + 1) / 6; tube3(S, [4 - .45 + .45 * Math.cos(a1), 3.8, 2.6 + .45 * Math.sin(a1)], [4 - .45 + .45 * Math.cos(a2), 3.8, 2.6 + .45 * Math.sin(a2)], .04, K.navy2, 5); }
      tube3(S, [3.1, 3.8, 2.6], [1.6, 3.8, 1.2], .03, '#2B3A4E', 5);
      // reel trailer
      box3(S, .3, 3.2, .25, 2.2, 1.2, .1, K.navy2); [.6, 1.0, 2.1].forEach(x => [3.18, 4.42].forEach(y => tube3(S, [x, y - .04, .24], [x, y + .04, .24], .2, '#1B2230', 10)));
      [3.35, 4.25].forEach(y => { face(S.m, [W3(.8, y, .35), W3(1.9, y, .35), W3(1.35, y, 1.45)], rgb(K.navy2), 0, [0, 0, 1]); });
      mv(S, T => { tube3(T, [0, -.42, 0], [0, .42, 0], .62, K.gold, 16); tube3(T, [0, -.46, 0], [0, -.4, 0], .78, K.navy, 16); tube3(T, [0, .4, 0], [0, .46, 0], .78, K.navy, 16); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; tube3(T, [0, -.47, 0], [.7 * Math.cos(a), -.47, .7 * Math.sin(a)], .02, K.steel, 3); } },
        t => mmul(at3(1.35, 3.8, 1.2), ROT('z', t * .9)));
      // control cab and pump skid
      cabin(S, .4, .5, 1.5, 1.1, .85, K.white); skid(S, 2.6, .6, 1.6, .9); [0, 1, 2].forEach(k => prism3(S, 2.9 + k * .5, 1.05, .1, .18, .5, K.red, { n: 10 })); tube3(S, [3.9, 1.05, .45], [4.4, 1.05, .45], .05, K.steel, 6); tank3(S, 5.1, 1.2, .45, .9, K.white);
      // crane holding the injector
      box3(S, 5, 4.6, 0, .9, .9, .3, K.navy2); lattice3(S, 5.45, 5.05, .3, 2.7, .34, .34, 5, K.gold); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) tube3(S, [5.33 + .24 * i, 4.93 + .24 * j, 3 + .2 * j], [4.0 + .24 * i, 3.78 + .24 * j, 3.05], .025, K.gold, 4);
      mv(S, T => { tube3(T, [0, 0, 0], [0, 0, .5], .01, K.navy, 3); box3(T, -.08, -.08, -.12, .16, .16, .12, K.gold); }, t => at3(4.1, 3.9, 2.95 + .08 * Math.sin(t * 1.6))); },

    // 06 Innovation Ecosystems — glass engineering centre with a solar roof, solar field, data modules, connected lab
    S => { plinth(S, (i, j) => j > 3.5 ? '#9BBB84' : (i > 3.5 && j > 2.6 ? '#9BBB84' : '#E8EBEF'));
      box3(S, .5, .5, 0, 3, 2.2, .12, K.conc); box3(S, .6, .6, .12, 2.8, 2, 1.7, '#5F7FA5', { win: { rows: 4, col: '#F3D9A0', gap: .1 }, noRoof: 1 });
      box3(S, .55, .55, 1.82, 2.9, 2.1, .08, K.white); box3(S, 2.2, .6, 1.9, 1.2, 1.2, .75, K.white, { win: { rows: 1, col: K.glass }, noRoof: 1 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) face(S.m, [[.75 + i * .38, .75 + j * .55, 1.95], [1.08 + i * .38, .75 + j * .55, 1.95], [1.08 + i * .38, 1.2 + j * .55, 2.1], [.75 + i * .38, 1.2 + j * .55, 2.1]].map(q => W3(...q)), rgb('#24456B'), .05, [0, 1, 1]);
      box3(S, 1.4, 2.8, .12, .9, .25, .05, K.gold, { e: .4 });
      // solar field
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = .5 + c * 1.6, y = 3.7 + r * .65; tube3(S, [x + .2, y + .4, 0], [x + .2, y + .4, .3], .02, K.steel, 4); tube3(S, [x + 1.1, y + .4, 0], [x + 1.1, y + .4, .3], .02, K.steel, 4);
        face(S.m, [[x, y + .5, .26], [x + 1.35, y + .5, .26], [x + 1.35, y, .5], [x, y, .5]].map(q => W3(...q)), rgb('#24456B'), .05, [0, 1, 1]); for (let k = 1; k < 4; k++) tube3(S, [x + k * 1.35 / 4, y + .5, .265], [x + k * 1.35 / 4, y, .505], .006, '#9FB4CC', 3); }
      // data modules with a cooling deck
      [0, 1].forEach(k => { box3(S, 4, .6 + k * 1.2, 0, 1.5, .95, .9, K.navy2); for (let r = 0; r < 4; r++) box3(S, 4.1 + r * .32, .6 + k * 1.2 + .951, .2, .22, .005, .55, '#16263C'); for (let r = 0; r < 4; r++) box3(S, 4.18 + r * .32, .6 + k * 1.2 + .956, .65, .06, .005, .04, '#5FD39B', { e: 1 });
        [4.3, 4.85].forEach(x => prism3(S, x, 1.07 + k * 1.2, .9, .16, .08, K.steel, { n: 10 })); });
      // connected lab pods with data links to the centre
      [[4.4, 4.1], [5.2, 5.1]].forEach(([x, y]) => { prism3(S, x, y, 0, .45, .08, K.conc, { n: 16 }); prism3(S, x, y, .08, .38, .55, K.white, { n: 16 }); prism3(S, x, y, .63, .38, .12, K.gold, { n: 16, r2: .2, e: .2 }); });
      tube3(S, [3.4, 2.7, .05], [4.4, 3.7, .05], .035, '#27A9C9', 4, .9); tube3(S, [4.4, 4.5, .05], [5.2, 4.7, .05], .035, '#27A9C9', 4, .9);
      [[3.4, 2.7, 4.4, 3.7], [4.4, 4.5, 5.2, 4.7]].forEach(([a, b, c, d], i) => mv(S, T => box3(T, -.07, -.07, 0, .14, .14, .14, '#5FD0EA', { e: 1 }), t => { const u = (t * .5 + i * .5) % 1; return at3(a + (c - a) * u, b + (d - b) * u, .06); }));
      // small vertical-axis wind turbine on the roof
      tube3(S, [3, .9, 2.65], [3, .9, 3.3], .03, K.steel, 5);
      mv(S, T => { for (let k = 0; k < 3; k++) { const a = k * 2.094; tube3(T, [.28 * Math.cos(a), .28 * Math.sin(a), 0], [.28 * Math.cos(a), .28 * Math.sin(a), .55], .025, K.white, 5); tube3(T, [0, 0, .27], [.28 * Math.cos(a), .28 * Math.sin(a), .27], .012, K.steel, 3); } }, t => mmul(at3(3, .9, 3.05), ROT('y', t * 1.6))); }
  ];
  function journeyWorld() {
    const S = new Scene3(); seed = 57; const parts = [];
    AREAS3.forEach((f, i) => { const P = { m: new ISO3D.Mesh(), dyn: [], g3: true }; f(P); dress(P, i); parts.push(P); });
    // links between platforms: a low gold-edged cable tray from each corner to the next
    const link3 = new ISO3D.Mesh(), L = { m: link3, g3: true };
    for (let i = 0; i < 5; i++) { const ax = i * JS + JW, ay = -i * JS, bx = (i + 1) * JS, by = -(i + 1) * JS + JW; box3(L, ax, ay - .14, -.2, bx - ax, .28, .08, K.navy2); box3(L, ax, ay - .03, -.12, bx - ax, .06, .02, K.gold, { e: .6 });
      // the tray runs along x then y, meeting the next platform's far corner
    }
    return { parts, link3 };
  }
  const EASE = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
  function mountJourney(el, opt = {}) {
    if (typeof ISO3D === 'undefined' || el.dataset.jOn) return null; el.dataset.jOn = '1';
    const cv = document.createElement('canvas'); cv.className = 'jr-cv'; cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv);
    let R; try { R = new ISO3D.Renderer(cv, { shadow: 4096 }); } catch (e) { cv.remove(); return null; }
    R.bg = [.97, .975, .98];
    const { parts } = journeyWorld(), dyn = [], state = { rev: [0, 0, 0, 0, 0, 0], goal: [0, 0, 0, 0, 0, 0], act: 0, tl: [0, 0, 0, 0, 0, 0], focus: -1 };
    const base = i => { const r = EASE(state.rev[i]); return mmul(TR(i * JS, (1 - r) * -1.2, -i * JS), SCL(1, Math.max(.002, r), 1)); };
    const dimOf = i => state.rev[i] < .02 ? 1 : (i <= state.act ? 0 : .55);
    parts.forEach((P, i) => { dyn.push({ mesh: P.m, at: () => ({ m: base(i), dim: dimOf(i) }) }); P.dyn.forEach(d => dyn.push({ mesh: d.mesh, at: () => ({ m: mmul(base(i), d.at(state.tl[i])), dim: dimOf(i) }) })); });
    const bb = [-1, -2.4, -5 * JS - 1, 5 * JS + JW + 1, 5.6, JW + 1];
    const lm = new ISO3D.Mesh(), LS = { m: lm, g3: true };   // the journey line: a gold-capped tray from each platform's corner to the next
    for (let i = 0; i < 5; i++) { const a = [i * JS + JW, -i * JS, -.22], b = [(i + 1) * JS, -(i + 1) * JS + JW, -.22]; tube3(LS, a, b, .09, K.navy2, 8); tube3(LS, [a[0], a[1], -.1], [b[0], b[1], -.1], .028, K.gold, 6, .7); for (let k = 1; k < 4; k++) { const u = k / 4, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; prism3(LS, x, y, -.6, .07, .38, K.slate, { n: 6 }); } }
    R.add({ mesh: lm, dyn, bb });
    // view: one column per platform, centres evenly spaced across the canvas
    const cx = i => (i * JS + JW / 2 - (-i * JS + JW / 2)) * C30 * U, sp = cx(1) - cx(0);
    const viewFor = (w, h) => { if (state.focus >= 0) { const c = cx(state.focus), W = sp * Math.max(1.4, w / 250), H = W * h / w; return [c - W / 2, 85 - H * .5, W, H]; }
      const W = sp * 6, H = W * h / w; return [cx(0) - sp / 2, 95 - H * .54, W, H]; };
    let raf = 0, last = performance.now(), seen = true, vb = null;
    const frame = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; let moving = false;
      for (let i = 0; i < 6; i++) { const d = state.goal[i] - state.rev[i]; if (Math.abs(d) > .002) { state.rev[i] += d * Math.min(1, dt * 5); moving = true; } else state.rev[i] = state.goal[i]; if (i <= state.act && !reduceM) { state.tl[i] += dt; moving = true; } }
      const r = cv.getBoundingClientRect(); const goalVB = viewFor(r.width, r.height); vb = vb ? vb.map((v, k) => v + (goalVB[k] - v) * Math.min(1, dt * 6)) : goalVB; if (vb.some((v, k) => Math.abs(v - goalVB[k]) > .5)) moving = true;
      R.setView(vb); R.draw(0); if (moving && seen) raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) kick(); }).observe(el);
    if ('ResizeObserver' in window) new ResizeObserver(kick).observe(el);
    return { set(p, act, focus) { for (let i = 0; i < 6; i++) state.goal[i] = p[i]; state.act = act; state.focus = focus == null ? -1 : focus; kick(); }, kick };
  }

  window.DIORAMA = { svg, forPath, site, compare, mount, build3, mountJourney, keys: Object.keys(SC) };
})();

