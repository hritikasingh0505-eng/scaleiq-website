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
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const c = zone(i + .5, j + .5), J = o.jit != null ? o.jit : .1, k1 = 1 - J * .6 + rnd() * J, k2 = 1 - J * .6 + rnd() * J;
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

  /* ---- workflow language (Contact pages): stations on discs, gold routes on the ground, packets moving along them ---- */
  let RID = 0, KEY = '';
  // a station platform: low-poly disc, white top, navy rim; hub = navy with a gold ring
  const disc = (S, x, y, r = 1.2, hub) => { prism(S, x, y, 0, r, .22, hub ? K.navy : K.pale, { n: 12, cap: hub ? K.navy2 : K.white, depth: x + y - 2 });
    if (hub) prism(S, x, y, .22, r * .82, .05, K.gold, { n: 12, r2: r * .78, cap: K.navy2, depth: x + y - 1.9 }); };
  // a route on the ground between stations (axis-aligned points), plus the screen path used for motion
  function route(S, pts, o = {}) { const z = .23, wd = .16; let g = '';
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
  const frame = (S, x, y, w, d, h, col = K.navy2) => { const t = .09;
    [[0, 0], [w, 0], [0, d], [w, d]].forEach(([dx, dy]) => box(S, x + dx - t / 2, y + dy - t / 2, .22, t, t, h, col, { depth: x + dx + y + dy }));
    box(S, x, y - t / 2, .22 + h, w, t, t, col, { depth: x + y + w / 2 - .2 }); box(S, x - t / 2, y, .22 + h, t, d, t, col, { depth: x + y + d / 2 - .2 });
    box(S, x, y + d - t / 2, .22 + h, w, t, t, col, { depth: x + w / 2 + y + d + .05 }); box(S, x + w - t / 2, y, .22 + h, t, d, t, col, { depth: x + w + y + d / 2 + .05 });
    link(S, [x, y + d, .22], [x + w, y + d, .22 + h], col, { w: 1, depth: x + w / 2 + y + d + .06 }); link(S, [x + w, y, .22], [x + w, y + d, .22 + h], col, { w: 1, depth: x + w + y + d / 2 + .06 }); };
  // the ScaleIQ hub: navy core with a gold ring that pulses
  const core = (S, x, y, h = 1.4) => { prism(S, x, y, .27, .62, h, K.navy2, { n: 10, r2: .55, cap: K.navy }); prism(S, x, y, .27 + h, .58, .12, K.gold, { n: 10, r2: .5, depth: x + y + .1 });
    const [a, b] = P(x, y, .27 + h + .12); S.put(x + y + .2, `<ellipse class="dz-pulse" cx="${a}" cy="${b}" rx="${(.9 * U).toFixed(1)}" ry="${(.45 * U).toFixed(1)}" fill="none" stroke="${K.gold}" stroke-width="1.5"/>`); };
  const console1 = (S, x, y) => { box(S, x - .45, y - .3, .22, .9, .6, .5, K.white); box(S, x - .4, y - .25, .72, .8, .08, .55, K.navy, { depth: x + y }); const [a, b] = P(x, y - .16, 1.0);
    S.put(x + y + .1, `<g class="dz-blink"><rect x="${(a - 9).toFixed(1)}" y="${(b - 6).toFixed(1)}" width="18" height="12" rx="1.5" fill="${K.gold}"/><path d="M${(a - 9).toFixed(1)},${(b - 6).toFixed(1)} l9,7 l9,-7" fill="none" stroke="${K.navy}" stroke-width="1.4"/></g>`); };
  const gate = (S, x, y, h = 1.5) => { box(S, x - .1, y - .75, .22, .2, .2, h, K.navy2); box(S, x - .1, y + .55, .22, .2, .2, h, K.navy2, { depth: x + y + .7 }); box(S, x - .12, y - .75, .22 + h, .24, 1.5, .16, K.navy2, { depth: x + y + .3 });
    const [a1, b1] = P(x, y - .6, .22 + h - .05), [a2, b2] = P(x, y + .6, .22 + h - .05); S.put(x + y + .35, `<line class="dz-scan" x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}" stroke="${K.gold}" stroke-width="3" stroke-linecap="round"/>`); };
  const person2 = (S, x, y, col = K.navy2) => person(S, x, y, col);
  const blocks = (S, x, y, n = 3) => { for (let i = 0; i < n; i++) box(S, x - .35 + (i % 2) * .4, y - .3 + Math.floor(i / 2) * .4, .22 + Math.floor(i / 2) * 0, .34, .34, .3 + i * .12, K.gold, { top: 1.12 }); };
  const company = (S, x, y, h, col = K.white, roof = K.navy2) => { box(S, x - .4, y - .4, .22, .8, .8, h, col, { win: { rows: Math.max(1, Math.round(h / .6)), col: K.glass, gap: .14 } }); box(S, x - .4, y - .4, .22 + h, .8, .8, .08, roof, { depth: x + y + .05 }); };
  const bar = (S, x, y, h, i) => { S.put(x + y, `<g class="dz-grow" style="--g:${i}">` + (() => { const T = new Scene(); box(T, x - .22, y - .22, .27, .44, .44, h, i === 3 ? K.gold : K.navy2, { top: 1.1 }); return T.items.map(t => t.s).join(''); })() + '</g>'); };
  const antenna = (S, x, y) => { prism(S, x, y, .22, .3, 1.8, K.steel, { n: 4, r2: .05, rot: Math.PI / 4 }); [1, 1.4, 1.8].forEach((z, i) => { const [a, b] = P(x, y, .22 + z); S.put(x + y + .1 + i * .01, `<circle class="dz-wave" style="--w:${i}" cx="${a}" cy="${b}" r="6" fill="none" stroke="${K.gold}" stroke-width="1.2"/>`); }); };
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
      label(S, 2, 9.6, 1.4, 'Your enquiry', '01', { i: 0 }); label(S, 5.6, 9.6, 1.9, 'Reviewed', '02', { i: 1 }); label(S, 9.4, 9.6, 1.6, 'Right team', '03', { i: 2 }); label(S, 9.4, 3.6, 2.2, 'ScaleIQ', '', { hub: 1, i: 3 }); label(S, 2, 3.6, .4, 'Reply in 1–2 business days', '04', { i: 4 }); },
    // Investors: permanent capital → evaluate → acquire → companies grow together around the group
    investors: S => { base12(S);
      disc(S, 2, 9.6, 1.15); blocks(S, 2, 9.6, 5); disc(S, 5.6, 9.6, 1); gate(S, 5.6, 9.6); prism(S, 6.3, 10.3, .22, .12, .7, K.steel, { n: 6 });
      disc(S, 9.4, 9.6, 1); frame(S, 8.9, 9.1, 1, 1, .9); company(S, 9.4, 9.6, .6);
      disc(S, 7.6, 3.6, 1.2, 1); core(S, 7.6, 3.6, 1);
      [[4.9, 3.6, .5, 0], [7.6, 6.3, .9, 1], [10.3, 3.6, 1.3, 2], [7.6, .9, 1.8, 3]].forEach(([x, y, h, i]) => { disc(S, x, y, .7); bar(S, x, y, h, i); route(S, x === 7.6 ? [[7.6, 3.6], [x, y]] : [[7.6, 3.6], [x, y]], { at: 1.2 + i * .15, packets: 1, dur: 2.2 }); });
      route(S, [[2, 9.6], [9.4, 9.6]], { at: .6, dur: 3 }); route(S, [[9.4, 9.6], [9.4, 7.4], [7.6, 7.4], [7.6, 6.3]], { at: 1, dur: 2.4, packets: 1 });
      label(S, 2, 9.6, 1.4, 'Permanent capital', '01', { i: 0 }); label(S, 5.6, 9.6, 1.9, 'Evaluate', '02', { i: 1 }); label(S, 9.4, 9.6, 1.6, 'Acquire', '03', { i: 2 }); label(S, 7.6, 3.6, 2.1, 'Grow as a group', '04', { i: 3, dx: -40 }); },
    // Founders: your company stays independent and plugs into ScaleIQ's shared engineering, infrastructure and business development
    'portfolio-companies': S => { base12(S);
      disc(S, 2.6, 9.2, 1.4); company(S, 2.6, 9.2, 1.4, K.white, K.gold);
      disc(S, 7.6, 5.6, 1.3, 1); core(S, 7.6, 5.6, 1.1);
      disc(S, 4.2, 2.2, 1); frame(S, 3.75, 1.75, .9, .9, 1.1); gear(S, 4.2, 2.2, 1.35);
      disc(S, 10.4, 2.4, 1); for (let i = 0; i < 2; i++) rack(S, 9.85 + i * .62, 2.05);
      disc(S, 10.4, 9.4, 1); antenna(S, 10.4, 9.4);
      route(S, [[4.2, 2.2], [4.2, 5.6], [7.6, 5.6]], { at: .8, dur: 3 }); route(S, [[10.4, 2.4], [7.6, 2.4], [7.6, 5.6]], { at: 1, dur: 3 }); route(S, [[10.4, 9.4], [10.4, 5.6], [7.6, 5.6]], { at: 1.2, dur: 3 });
      route(S, [[7.6, 5.6], [7.6, 9.2], [2.6, 9.2]], { at: 1.6, dur: 3.4, packets: 3 });
      label(S, 2.6, 9.2, 2, 'Your company, your name', '', { i: 0 }); label(S, 7.6, 5.6, 2.2, 'ScaleIQ', '', { hub: 1, i: 1 }); label(S, 4.2, 2.2, 1.9, 'Engineering', '', { i: 2 }); label(S, 10.4, 2.4, 2.2, 'Shared infrastructure', '', { i: 3 }); label(S, 10.4, 9.4, .3, 'Business development', '', { i: 4, below: 1 }); },
    // Partners: advisors, technology partners and domain experts feed into ScaleIQ, which delivers to energy companies
    partners: S => { base12(S);
      disc(S, 2, 2.4, 1); docs(S, 2, 2.4); disc(S, 2, 6.2, 1); for (let i = 0; i < 2; i++) rack(S, 1.5 + i * .62, 5.9); disc(S, 2, 10, 1); [[1.6, 9.7], [2.1, 10.2], [2.5, 9.7]].forEach(([x, y], i) => prism(S, x, y, .22, .16, .55, i === 1 ? K.gold : K.navy2, { n: 6, r2: .12 }) || prism(S, x, y, .78, .12, .18, '#E2B999', { n: 6, depth: x + y + .01 })); prism(S, 2.4, 9.5, .22, .12, .8, K.steel, { n: 6 });
      disc(S, 6.6, 6.2, 1.3, 1); core(S, 6.6, 6.2, 1.1);
      disc(S, 10.6, 6.2, 1.1); derrick(S, 10.6, 6.2, .22, 2.4); tank(S, 11.2, 7, .35, .6);
      route(S, [[2, 2.4], [4.4, 2.4], [4.4, 6.2], [6.6, 6.2]], { at: .7, dur: 3 }); route(S, [[2, 6.2], [6.6, 6.2]], { at: .9, dur: 2.4 }); route(S, [[2, 10], [4.4, 10], [4.4, 6.2], [6.6, 6.2]], { at: 1.1, dur: 3 });
      route(S, [[6.6, 6.2], [10.6, 6.2]], { at: 1.6, dur: 2.2, packets: 2 });
      label(S, 2, 2.4, 1.2, 'M&A advisors', '', { i: 0 }); label(S, 2, 6.2, 2.1, 'Technology partners', '', { i: 1 }); label(S, 2, 10, 1.3, 'Domain experts', '', { i: 2 }); label(S, 6.6, 6.2, 2.2, 'ScaleIQ', '', { hub: 1, i: 3 }); label(S, 10.6, 6.2, 3, 'Energy companies', '', { i: 4 }); },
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


  /* ---- Impact & Growth: one integrated energy site with six operational areas (scroll-driven) ---- */
  // zone rectangles on a 20 × 14 slab: [x0, y0, x1, y1]
  const ZONES = [[0.6, 8.6, 6.6, 13.6], [0.6, 0.6, 6.6, 6.6], [8.8, 0.6, 13.4, 6.4], [8.8, 8.4, 13.4, 13.4], [14.2, 0.6, 19.4, 6.4], [14.2, 8.4, 19.4, 13.4]];
  function site() {
    seed = 99; RID = 0; KEY = 'site'; const S = new Scene(), W = 20, D = 14;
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
    // render
    const items = S.items.sort((a, b) => a.d - b.d); const pad = 16;
    const vb = [S.minX - pad, S.minY - pad - 20, S.maxX - S.minX + pad * 2, S.maxY - S.minY + pad * 2 + 20];
    let k = 0; const body = items.map(it => it.base ? `<g class="dz-base">${it.s}</g>` : `<g class="dz-i" style="--i:${Math.min(40, k++)}">${it.s}</g>`).join('');
    // zone frames in screen space: centre, size and the halo drawn under the active area
    const zones = ZONES.map(([x0, y0, x1, y1]) => { const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(q => P(q[0], q[1], 0)), xs = c.map(q => q[0]), ys = c.map(q => q[1]);
      return { x: Math.min(...xs), y: Math.min(...ys) - 4.2 * U, w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) + 4.2 * U, poly: c.map(q => q.map(v => v.toFixed(1)).join(',')).join(' '), pin: P((x0 + x1) / 2, (y0 + y1) / 2, 0) }; });
    const halos = zones.map((z, i) => `<polygon class="ix-halo" data-z="${i}" points="${z.poly}" fill="rgba(216,178,90,.10)" stroke="${K.gold}" stroke-width="2" stroke-dasharray="6 5"/>`).join('');
    const baseEnd = body.indexOf('</g>') + 4;   // halos sit on the slab, under everything else
    return { vb, zones, svg: `<svg class="ix-svg" viewBox="${vb.map(v => v.toFixed(0)).join(' ')}" role="img" aria-label="Low-poly isometric energy site with six operational areas: reservoir and subsurface, drilling and completions, fleet and field operations, safety and risk intelligence, well intervention, and the innovation ecosystem">${body.slice(0, baseEnd)}<g class="ix-halos">${halos}</g>${body.slice(baseEnd)}</svg>` };
  }

  function svg(key, label) {
    const f = SC[key]; if (!f) return '';
    seed = 7 + key.length * 131; RID = 0; KEY = key.replace(/[^a-z]/g, ''); const S = new Scene(); f(S);
    const items = S.items.sort((a, b) => a.d - b.d); const pad = 14;
    const vb = [S.minX - pad, S.minY - pad - 10, S.maxX - S.minX + pad * 2, S.maxY - S.minY + pad * 2 + 10].map(v => v.toFixed(0)).join(' ');
    let k = 0;
    const body = items.map(it => it.base ? `<g class="dz-base">${it.s}</g>` : `<g class="dz-i" style="--i:${k++}">${it.s}</g>`).join('');
    return `<div class="dz" data-dz="${key}"><svg viewBox="${vb}" role="img" aria-label="${(label || 'Low-poly isometric illustration').replace(/"/g, '&quot;')}">${body}</svg></div>`;
  }
  window.DIORAMA = { svg, forPath, site, keys: Object.keys(SC) };
})();
