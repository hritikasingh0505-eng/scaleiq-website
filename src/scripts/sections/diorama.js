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

  /* ---- primitives ---- */
  // box: x,y,z origin, w along x, d along y, h up. Visible faces: top, +y (left, lighter), +x (right, darker)
  function box(S, x, y, z, w, d, h, col, o = {}) {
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
  function prism(S, cx, cy, z, r, h, col, o = {}) {
    const n = o.n || 8, r2 = o.r2 != null ? o.r2 : r, rot = o.rot != null ? o.rot : Math.PI / n, faces = [];
    for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n, b = rot + (i + 1) * 2 * Math.PI / n, m = (a + b) / 2;
      if (Math.cos(m) + Math.sin(m) <= -.05) continue;
      const f = .6 + .22 * Math.sin(m) + .06 * Math.cos(m);
      faces.push(S.poly([[cx + r * Math.cos(a), cy + r * Math.sin(a), z], [cx + r * Math.cos(b), cy + r * Math.sin(b), z], [cx + r2 * Math.cos(b), cy + r2 * Math.sin(b), z + h], [cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), z + h]], sh(col, f))); }
    let top = ''; if (r2 > 0) { const t = []; for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; t.push([cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), z + h]); } top = S.poly(t, sh(o.cap || col, 1.08)); }
    S.put(o.depth != null ? o.depth : cx + cy + z * .02, faces.join('') + top);
  }
  // the diorama base: a thick slab whose top is broken into faceted triangles (the low-poly look)
  function slab(S, w, d, top, o = {}) {
    const t = o.t || .7, z = 0; let g = '';
    g += S.poly([[0, d, -t], [w, d, -t], [w, d, z], [0, d, z]], sh(o.side || K.soil, 1));
    g += S.poly([[w, 0, -t], [w, d, -t], [w, d, z], [w, 0, z]], sh(o.side || K.soil, .78));
    const zone = o.zone || (() => top);
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const c = zone(i + .5, j + .5), k1 = .94 + rnd() * .1, k2 = .94 + rnd() * .1;
      g += S.poly([[i, j, z], [i + 1, j, z], [i + 1, j + 1, z]], sh(c, k1)) + S.poly([[i, j, z], [i + 1, j + 1, z], [i, j + 1, z]], sh(c, k2)); }
    S.put(-1e6, g, true);
  }
  // flat ground patch drawn on the slab (a road, a pad, water's edge)
  function patch(S, x, y, w, d, col, z = .01) { S.put(-1e5 + x + y, S.poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], col)); }
  // a screen-space line between two 3D points (cables, data links)
  function link(S, a, b, col, o = {}) { const [x1, y1] = P(...a), [x2, y2] = P(...b), sag = o.sag || 0;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * U;
    S.put(o.depth != null ? o.depth : (a[0] + a[1] + b[0] + b[1]) / 2 + .3, `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${o.w || 1.4}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`); }

  /* ---- props ---- */
  const tree = (S, x, y, s = 1) => { prism(S, x, y, 0, .08 * s, .35 * s, '#6B5444', { n: 5 }); prism(S, x, y, .3 * s, .42 * s, .7 * s, K.tree, { n: 6, r2: 0, depth: x + y + .01 }); prism(S, x, y, .75 * s, .3 * s, .55 * s, sh(K.tree, 1.1), { n: 6, r2: 0, depth: x + y + .02 }); };
  const pine = (S, x, y, s = 1) => { prism(S, x, y, 0, .07 * s, .25 * s, '#6B5444', { n: 5 }); prism(S, x, y, .2 * s, .32 * s, 1.1 * s, sh(K.tree, .92), { n: 5, r2: 0, depth: x + y + .01 }); };
  const person = (S, x, y, col = K.navy2, hat) => { prism(S, x, y, 0, .13, .42, col, { n: 6, r2: .1 }); prism(S, x, y, .44, .1, .16, '#E2B999', { n: 6, r2: .08, depth: x + y + .01 }); if (hat) prism(S, x, y, .58, .13, .07, K.gold, { n: 6, r2: .09, depth: x + y + .02 }); };
  const tank = (S, x, y, r = .7, h = .9, col = K.white) => { prism(S, x, y, 0, r, h, col, { n: 10 }); prism(S, x, y, h, r, .18, col, { n: 10, r2: r * .55, depth: x + y + .01 }); };
  const derrick = (S, x, y, z = 0, h = 3.2, col = K.gold) => { prism(S, x, y, z, .55, h, col, { n: 4, r2: .14, rot: Math.PI / 4 }); prism(S, x, y, z + h, .22, .25, K.navy2, { n: 4, rot: Math.PI / 4, depth: x + y + .01 });
    for (let k = 1; k < 4; k++) { const zz = z + k * h / 4, rr = .55 - (.41 * k / 4); link(S, [x - rr * .7, y + rr * .7, zz], [x + rr * .7, y + rr * .7, zz], sh(K.navy, 1), { w: 1, depth: x + y + .02 }); } };
  const turbine = (S, x, y, h = 3.4, ang = 0) => { prism(S, x, y, 0, .12, h, K.white, { n: 6, r2: .06 }); box(S, x - .12, y - .3, h - .05, .24, .55, .22, K.pale, { depth: x + y + .02 });
    const [hx2, hy2] = P(x, y + .25, h + .06); let bl = '';
    for (let k = 0; k < 3; k++) { const a = ang + k * 2.0944, L = 1.55 * U, ca = Math.cos(a), sa = Math.sin(a);
      bl += `<polygon points="${hx2},${hy2} ${(hx2 + ca * L - sa * 4).toFixed(1)},${(hy2 + sa * L + ca * 4).toFixed(1)} ${(hx2 + ca * L).toFixed(1)},${(hy2 + sa * L).toFixed(1)}" fill="${sh(K.white, k ? .9 : 1)}" stroke="${sh(K.pale, .9)}" stroke-width=".5"/>`; }
    S.put(x + y + .05, `<g class="dz-rotor" style="transform-origin:${hx2.toFixed(1)}px ${hy2.toFixed(1)}px">${bl}<circle cx="${hx2}" cy="${hy2}" r="3" fill="${K.gold}"/></g>`); };
  const panel = (S, x, y, w = 1.6, d = .7) => { const z0 = .25, z1 = .65; S.put(x + y + w / 2, S.poly([[x, y + d, z0], [x + w, y + d, z0], [x + w, y, z1], [x, y, z1]], '#2D4D72') + S.poly([[x + w, y + d, z0], [x + w, y + d, 0], [x + w, y + d - .05, 0], [x + w, y, z1]], K.slate));
    for (let i = 1; i < 4; i++) link(S, [x + i * w / 4, y + d, z0], [x + i * w / 4, y, z1], 'rgba(255,255,255,.35)', { w: .6, depth: x + y + w / 2 + .01 }); };
  const ttower = (S, x, y, h = 3.6) => { prism(S, x, y, 0, .45, h, K.steel, { n: 4, r2: .08, rot: Math.PI / 4 }); box(S, x - .7, y - .06, h * .72, 1.4, .12, .08, K.steel, { depth: x + y + .01 }); box(S, x - .5, y - .06, h * .9, 1, .12, .08, K.steel, { depth: x + y + .02 }); };
  const truck = (S, x, y, col = K.gold) => { box(S, x, y, .15, 1.9, .7, .65, col); box(S, x + 1.95, y, .15, .65, .7, .8, K.white, { win: { rows: 1, col: K.glass, fy: false, z0: .4 } });
    [[.3], [1.5], [2.25]].forEach(([dx]) => prism(S, x + dx, y + .74, 0, .17, .02, K.navy, { n: 8, depth: x + dx + y + .9 })); };
  const screen = (S, x, y, z, w, h, o = {}) => { box(S, x, y, z, w, .14, h, K.navy); const bars = o.bars || [.35, .55, .45, .75, .9]; let g = '';
    bars.forEach((b, i) => { const bx = x + .25 + i * (w - .5) / bars.length, bw = (w - .5) / bars.length * .6, bh = (h - .5) * b; g += S.poly([[bx, y + .15, z + .25], [bx + bw, y + .15, z + .25], [bx + bw, y + .15, z + .25 + bh], [bx, y + .15, z + .25 + bh]], i === bars.length - 1 ? K.gold : sh(K.glass, 1.25)); });
    S.put(x + w / 2 + y + .2, g); };
  const gem = (S, x, y, z, r = .6) => { prism(S, x, y, z, r, r * .9, K.gold, { n: 6, r2: 0 }); prism(S, x, y, z, r, -r * .9, sh(K.gold, .85), { n: 6, r2: 0, depth: x + y - .01 }); };
  const office = (S, x, y, w, d, h, col = K.white) => box(S, x, y, 0, w, d, h, col, { win: { rows: Math.max(2, Math.round(h / .7)), col: K.glass } });
  const tower = (S, x, y, w, d, h) => { box(S, x, y, 0, w, d, h, K.glass, { win: { rows: Math.round(h / .45), col: sh(K.glass, 1.35), gap: .12 } }); box(S, x + w * .25, y + d * .25, h, w * .5, d * .5, .2, K.gold); };
  const cooling = (S, x, y) => { prism(S, x, y, 0, .95, 1.1, K.pale, { n: 12, r2: .62 }); prism(S, x, y, 1.1, .62, .9, K.pale, { n: 12, r2: .78, depth: x + y + .01 }); };
  const stack = (S, x, y, h = 3.2) => { prism(S, x, y, 0, .2, h, K.white, { n: 8, r2: .15 }); prism(S, x, y, h * .75, .2, .2, K.red, { n: 8, depth: x + y + .01 }); prism(S, x, y, h * .45, .21, .2, K.red, { n: 8, depth: x + y + .01 }); };
  const rack = (S, x, y) => box(S, x, y, 0, .7, .45, 1.6, K.navy2, { win: { rows: 5, col: K.gold, fx: false, gap: .12 } });
  const pumpjack = (S, x, y) => { box(S, x, y, 0, 1.6, .5, .25, K.slate); prism(S, x + .8, y + .25, .25, .18, 1.1, K.navy2, { n: 4 }); box(S, x + .05, y + .17, 1.25, 1.6, .16, .16, K.gold, { depth: x + y + 1.2 }); };
  const crane = (S, x, y, h = 3) => { box(S, x, y, 0, .3, .3, h, K.gold); box(S, x - 1.8, y + .07, h, 2.6, .16, .16, K.gold, { depth: x + y + .5 }); link(S, [x - 1.6, y + .15, h], [x - 1.6, y + .15, h - 1.2], K.navy, { w: 1 }); };
  const pipes = (S, x, y, n = 4) => { for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) box(S, x + i * .24, y, .05 + r * .2, .2, 1.6, .18, r ? sh(K.steel, 1.1) : K.steel, { depth: x + y + i * .01 + r * .1 }); };
  const laptop = (S, x, y, z = 0) => { box(S, x, y, z, 1.6, 1.1, .08, K.pale); screen(S, x, y - .02, z + .08, 1.6, 1.05, { bars: [.4, .6, .5, .8] }); };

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
    contact: S => { slab(S, 10, 10, K.grass, { zone: (i, j) => (i > 4.5 && i < 5.6) || (j > 6 && j < 7) ? K.conc : K.grass });
      tower(S, 1.4, 1.4, 2.4, 2.4, 4.4); office(S, 6.4, 1.6, 2.2, 1.8, 1.8, K.pale); ttower(S, 7.6, 8.4, 3); ttower(S, 2.6, 8.6, 3); link(S, [2, 8.6, 2.2], [7, 8.4, 2.2], K.navy, { w: 1, sag: .4 });
      [[4, 4.4], [8.8, 5], [6.8, 4.6], [1.4, 5.2]].forEach(([x, y]) => tree(S, x, y)); person(S, 5, 4, K.navy2); person(S, 5.2, 4.5, K.slate); },
    investors: S => { slab(S, 10, 10, K.conc, { zone: (i, j) => j > 7 ? K.grass : K.conc });
      tower(S, 1, 1, 1.8, 1.8, 3.4); tower(S, 3.2, 1, 1.6, 1.6, 4.6); tower(S, 1, 3.4, 1.6, 1.6, 2.4);
      [1, 1.7, 2.5, 3.4, 4.4].forEach((h, i) => box(S, 5.6 + i * .8, 5.2 - i * .3, 0, .6, .6, h, i === 4 ? K.gold : K.navy2, { top: 1.1 })); tree(S, 2, 8.6); tree(S, 3.4, 9); tree(S, 8.8, 8.8); },
    partners: S => { slab(S, 10, 10, K.grass, { zone: (i, j) => i > 4.2 && i < 5.8 ? K.sea : K.grass });
      office(S, 1, 2, 2.4, 2.4, 2.2); office(S, 6.6, 5.6, 2.4, 2.4, 1.6, K.pale); box(S, 3.4, 3.8, 1.2, 3.4, .5, .18, K.gold, { depth: 9.5 }); prism(S, 4.4, 4, 0, .12, 1.2, K.slate, { n: 6 }); prism(S, 5.6, 4, 0, .12, 1.2, K.slate, { n: 6 });
      person(S, 5, 4.05, K.navy2); [[1.4, 7.6], [2.6, 8.6], [8, 1.8], [9, 2.8]].forEach(([x, y]) => tree(S, x, y)); },
    'portfolio-companies': S => { slab(S, 10, 10, K.grass, { zone: (i, j) => Math.hypot(i - 5, j - 5) < 2.4 ? K.conc : K.grass });
      box(S, 3.4, 3.4, 0, 3.2, 3.2, .3, K.gold); office(S, 4, 4, 2, 2, 2.6);
      [[1.4, 1.4, 1], [7.8, 1.4, 1.4], [1.4, 7.8, 1.2], [7.8, 7.8, .9]].forEach(([x, y, h]) => { box(S, x - .6, y - .6, 0, 1.2, 1.2, h, K.white, { win: { rows: 1 } }); link(S, [x, y, .05], [5, 5, .05], K.gold, { w: 2.4, depth: (x + y) / 2 + 2 }); }); },
    'join-us': S => { slab(S, 10, 10, K.grass, { zone: (i, j) => j > 4.5 && j < 6 ? K.conc : K.grass });
      office(S, 1, 1, 3.2, 2.4, 2.4); tower(S, 5.4, 1.2, 1.8, 1.8, 3.2); [[2, 5.2], [2.5, 5.5], [3, 5.2], [3.5, 5.5], [4, 5.2], [6.2, 5.4], [6.7, 5.1]].forEach(([x, y], i) => person(S, x, y, [K.navy2, K.slate, K.gold][i % 3]));
      [[1.4, 7.6], [2.8, 8.6], [5, 8], [7.6, 7.6], [8.8, 8.8], [8.6, 4]].forEach(([x, y]) => tree(S, x, y)); laptop(S, 6.2, 7.4); }
  };
  // which diorama each page gets
  const forPath = p => { p = (p || '').replace(/\/+$/, '');
    const m = p.match(/^\/(serve|services|products)\/([^/]+)/); if (m && SC[m[2]]) return m[2];
    if (p === '/products') return 'products'; if (p === '/about/join-us') return 'join-us';
    const c = p.match(/^\/contact(?:\/([^/]+))?$/); if (c) return c[1] && SC[c[1]] ? c[1] : 'contact';
    return null; };

  function svg(key, label) {
    const f = SC[key]; if (!f) return '';
    seed = 7 + key.length * 131; const S = new Scene(); f(S);
    const items = S.items.sort((a, b) => a.d - b.d); const pad = 14;
    const vb = [S.minX - pad, S.minY - pad - 10, S.maxX - S.minX + pad * 2, S.maxY - S.minY + pad * 2 + 10].map(v => v.toFixed(0)).join(' ');
    let k = 0;
    const body = items.map(it => it.base ? `<g class="dz-base">${it.s}</g>` : `<g class="dz-i" style="--i:${k++}">${it.s}</g>`).join('');
    return `<div class="dz" data-dz="${key}"><svg viewBox="${vb}" role="img" aria-label="${(label || 'Low-poly isometric illustration').replace(/"/g, '&quot;')}">${body}</svg></div>`;
  }
  window.DIORAMA = { svg, forPath, keys: Object.keys(SC) };
})();
