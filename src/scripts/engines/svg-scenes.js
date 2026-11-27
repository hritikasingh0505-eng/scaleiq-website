/* ================== SX: digital-engineering Hero + About (Phase 1 redesign) ==================
   Hero: solid CAD model -> lifted digital twin + simulation grid -> AI compute module connects.
   About: section A-A cross-section, then a pinned Investors -> Partners sequence.
   Colours: #0A1726 / #0F2236 / #16304B navy, #D8B25A gold, white and navy tints only. */
const SX = (() => {
const NS = 'http://www.w3.org/2000/svg', K = 0.8660254;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
/* ---------- isometric drawing kit ---------- */
function kit(svg, S, ox, oy, id) {
  const P = (x, y, z) => [ox + (x - y) * K * S, oy + (x + y) * 0.5 * S - z * S];
  const E = (p, tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const pt = arr => arr.map(q => P(...q).map(v => v.toFixed(1)).join(',')).join(' ');
  const d = arr => 'M' + arr.map(q => P(...q).map(v => v.toFixed(1)).join(' ')).join('L');
  // materials: light (white engineered surface), navy (machined), core
  const defs = E(svg, 'defs');
  const grad = (gid, stops, x2 = 0, y2 = 1) => { const g = E(defs, 'linearGradient', { id: id + gid, x1: 0, y1: 0, x2, y2 }); stops.forEach(([o, c]) => E(g, 'stop', { offset: o, 'stop-color': c })); };
  grad('lT', [[0, '#FFFFFF'], [1, '#F4F5F7']]);
  grad('lL', [[0, '#ECEEF1'], [1, '#DADEE2']]);
  grad('lR', [[0, '#C2C9D0'], [1, '#ABB4BE']]);
  grad('nT', [[0, '#16304B'], [1, '#0F2236']]);
  grad('nL', [[0, '#16304B'], [1, '#0F2236']]);
  grad('nR', [[0, '#0F2236'], [1, '#0A1726']]);
  grad('cy', [[0, '#C2C9D0'], [.32, '#FFFFFF'], [.62, '#ECEEF1'], [1, '#ABB4BE']], 1, 0);
  grad('cn', [[0, '#0F2236'], [.35, '#16304B'], [1, '#0A1726']], 1, 0);
  const f = E(defs, 'filter', { id: id + 'sh', x: '-20%', y: '-20%', width: '140%', height: '140%' });
  E(f, 'feGaussianBlur', { stdDeviation: 10 });
  const M = { lt: ['lT', 'lL', 'lR', 'cy'], nv: ['nT', 'nL', 'nR', 'cn'] };

  function box(p, x, y, z, w, dd, h, m = 'lt') {
    const g = E(p, 'g');
    const L = [[x, y + dd, z], [x + w, y + dd, z], [x + w, y + dd, z + h], [x, y + dd, z + h]];
    const R = [[x + w, y, z], [x + w, y + dd, z], [x + w, y + dd, z + h], [x + w, y, z + h]];
    const T = [[x, y, z + h], [x + w, y, z + h], [x + w, y + dd, z + h], [x, y + dd, z + h]];
    if (m === 'wire') {
      E(g, 'path', { d: d([[x + w, y, z], [x, y, z], [x, y + dd, z]]) + 'M' + P(x, y, z).join(' ') + 'L' + P(x, y, z + h).join(' '), class: 'sx-wh' });
      E(g, 'polygon', { points: pt(L), class: 'sx-wf' }); E(g, 'polygon', { points: pt(R), class: 'sx-wf' }); E(g, 'polygon', { points: pt(T), class: 'sx-wf' });
    } else {
      const [t, l, r] = M[m];
      E(g, 'polygon', { points: pt(L), fill: `url(#${id}${l})`, class: 'sx-ed' });
      E(g, 'polygon', { points: pt(R), fill: `url(#${id}${r})`, class: 'sx-ed' });
      E(g, 'polygon', { points: pt(T), fill: `url(#${id}${t})`, class: 'sx-ed' });
    }
    return g;
  }
  function cyl(p, cx, cy, z, r, h, m = 'lt', meridians = 2) {
    const g = E(p, 'g');
    const [bx, by] = P(cx, cy, z), [tx, ty] = P(cx, cy, z + h);
    const rx = 1.2247 * r * S, ry = 0.7071 * r * S;
    if (m === 'wire') {
      E(g, 'ellipse', { cx: bx, cy: by, rx, ry, class: 'sx-wh' });
      E(g, 'path', { d: `M${bx - rx} ${by}A${rx} ${ry} 0 0 0 ${bx + rx} ${by}L${tx + rx} ${ty}L${tx - rx} ${ty}Z`, class: 'sx-wf' });
      E(g, 'ellipse', { cx: tx, cy: ty, rx, ry, class: 'sx-wf' });
      for (let i = 1; i <= meridians; i++) { const a = Math.PI * i / (meridians + 1), xx = -Math.cos(a) * rx, yy = Math.sin(a) * ry;
        E(g, 'path', { d: `M${bx + xx} ${by + yy}L${tx + xx} ${ty + yy}`, class: 'sx-wm' }); }
    } else {
      const k = M[m];
      E(g, 'path', { d: `M${bx - rx} ${by}A${rx} ${ry} 0 0 0 ${bx + rx} ${by}L${tx + rx} ${ty}L${tx - rx} ${ty}Z`, fill: `url(#${id}${k[3]})`, class: 'sx-ed' });
      E(g, 'ellipse', { cx: tx, cy: ty, rx, ry, fill: `url(#${id}${k[0]})`, class: 'sx-ed' });
    }
    return g;
  }
  function ring(p, cx, cy, z, r, cls = 'sx-ed') { const [x0, y0] = P(cx, cy, z); return E(p, 'path', { d: `M${x0 - 1.2247 * r * S} ${y0}A${1.2247 * r * S} ${0.7071 * r * S} 0 0 0 ${x0 + 1.2247 * r * S} ${y0}`, class: cls, fill: 'none' }); }
  const line = (p, pts, cls, extra = {}) => E(p, 'path', Object.assign({ d: d(pts), class: cls }, extra));
  const drawLine = (p, pts, cls) => line(p, pts, cls + ' sx-draw', { pathLength: 1 });
  const dot = (p, q, r = 2.6, fill = '#D8B25A') => { const [x, y] = P(...q); return E(p, 'circle', { cx: x, cy: y, r, fill }); };
  const text = (p, q, s, cls, dx = 0, dy = 0, anchor = 'start') => { const [x, y] = P(...q); const t = E(p, 'text', { x: x + dx, y: y + dy, class: cls, 'text-anchor': anchor }); t.textContent = s; return t; };
  const shadow = (p, x, y, w, dd, o = .22) => E(p, 'polygon', { points: pt([[x + 1, y + 2, 0], [x + w + 3, y + 2, 0], [x + w + 3, y + dd + 4, 0], [x + 1, y + dd + 4, 0]]), fill: `rgba(10,23,38,${o})`, filter: `url(#${id}sh)` });
  return { P, E, pt, d, box, cyl, ring, line, drawLine, dot, text, shadow, S };
}
const setDraw = (els, t) => els.forEach(e => e.style.strokeDashoffset = (1 - t).toFixed(4));
const op = (el, v) => { el.style.opacity = v.toFixed(3); };
const tr = (el, x, y) => el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);

/* =========================================================
   HERO SCENE
   ========================================================= */
function heroScene(svg) {
  const k = kit(svg, 12.6, 290, 236, 'h'), S = k.S, Z = 1.4, LIFT = 10;
  const { box, cyl, ring, line, drawLine, dot, text, E } = k;
  const root = E(svg, 'g');
  k.shadow(root, 0, 0, 20, 20, .16);

  // ---- physical model (solid) ----
  const solid = E(root, 'g');
  box(solid, 0, 0, 0, 20, 20, Z);
  const grid = E(solid, 'g', { opacity: .55 });
  for (let i = 2; i < 20; i += 2) { line(grid, [[i, 0, Z], [i, 20, Z]], 'sx-wm'); line(grid, [[0, i, Z], [20, i, Z]], 'sx-wm'); }

  // asset geometry (shared by solid model and wireframe twin)
  const assets = [
    { id: 'col', c: [4, 5], top: 6.5, draw: (g, z0, m) => { cyl(g, 4, 5, z0, 1.15, 6.5, m, 3); if (m !== 'wire') { ring(g, 4, 5, z0 + 2.2, 1.15); ring(g, 4, 5, z0 + 4.4, 1.15); } cyl(g, 4, 5, z0 + 6.5, .5, .5, m, 1); } },
    { id: 'flare', c: [2.2, 9.6], top: 7.6, draw: (g, z0, m) => { cyl(g, 2.2, 9.6, z0, .32, 7.6, m, 1); } },
    { id: 'tk1', c: [13, 4], top: 2.6, draw: (g, z0, m) => { cyl(g, 13, 4, z0, 1.9, 2.6, m, 3); if (m !== 'wire') ring(g, 13, 4, z0 + 1.3, 1.9); } },
    { id: 'rack', c: [10.6, 10], top: 2.75, draw: (g, z0, m) => {
        [6, 9, 12, 15].forEach(x => { box(g, x, 9.5, z0, .3, .3, 2.2, m); box(g, x, 10.4, z0, .3, .3, 2.2, m); });
        box(g, 6, 9.4, z0 + 2.2, 9.4, 1.4, .22, m);
        if (m === 'wire') { [9.75, 10.1, 10.45].forEach(y => line(g, [[6, y, z0 + 2.62], [15.4, y, z0 + 2.62]], 'sx-wl')); }
        else { [9.75, 10.1, 10.45].forEach(y => { line(g, [[6, y, z0 + 2.62], [15.4, y, z0 + 2.62]], 'sx-pipe'); line(g, [[6, y, z0 + 2.72], [15.4, y, z0 + 2.72]], 'sx-pipe-hi'); });
               line(g, [[4.9, 5.6, z0 + 1.6], [4.9, 10.1, z0 + 1.6], [6, 10.1, z0 + 2.62]], 'sx-pipe'); } } },
    { id: 'tk2', c: [16.8, 4.6], top: 2.1, draw: (g, z0, m) => { cyl(g, 16.8, 4.6, z0, 1.4, 2.1, m, 2); } },
    { id: 'sub', c: [15, 15.5], top: 1.75, draw: (g, z0, m) => {
        box(g, 11.5, 13, z0, 6.6, 5.2, .25, m);
        box(g, 12.2, 13.8, z0 + .25, 1.9, 1.9, 1.5, m === 'wire' ? 'wire' : 'nv');
        box(g, 14.9, 13.8, z0 + .25, 1.9, 1.9, 1.5, m === 'wire' ? 'wire' : 'nv');
        [12.4, 14, 15.6, 17.2].forEach(x => box(g, x, 16.6, z0 + .25, .18, .18, 2.2, m));
        line(g, [[12.5, 16.7, z0 + 2.45], [17.3, 16.7, z0 + 2.45]], m === 'wire' ? 'sx-wl' : 'sx-nl'); } }
  ];
  assets.forEach(a => { a.g = E(solid, 'g'); a.draw(a.g, Z, 'lt'); });

  // compute module (C) — sits on the site, rises and explodes in stage 3
  const modStart = [6.2, 14.2], MW = 3;
  const mod = E(root, 'g'); const mBase = E(mod, 'g'), mCore = E(mod, 'g'), mLid = E(mod, 'g');
  box(mBase, modStart[0], modStart[1], Z, MW, MW, 1, 'nv');
  box(mCore, modStart[0] + .35, modStart[1] + .35, Z + 1, MW - .7, MW - .7, .85, 'nv');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) dot(mCore, [modStart[0] + .85 + i * .65, modStart[1] + .85 + j * .65, Z + 1.85], 1.6);
  line(mCore, [[modStart[0] + .35, modStart[1] + MW - .35, Z + 1.85], [modStart[0] + MW - .35, modStart[1] + MW - .35, Z + 1.85], [modStart[0] + MW - .35, modStart[1] + .35, Z + 1.85]], 'sx-gt');
  box(mLid, modStart[0], modStart[1], Z + 1.85, MW, MW, .45, 'lt');
  line(mLid, [[modStart[0], modStart[1] + MW, Z + 2.3], [modStart[0] + MW, modStart[1] + MW, Z + 2.3]], 'sx-gt');

  // CAD dimensions on the physical model (premium resting state)
  const dims = E(root, 'g');
  line(dims, [[0, 21.6, 0], [20, 21.6, 0]], 'sx-dim'); line(dims, [[0, 20.4, 0], [0, 22.2, 0]], 'sx-dim'); line(dims, [[20, 20.4, 0], [20, 22.2, 0]], 'sx-dim');
  text(dims, [10, 21.6, 0], '20 000', 'sx-dimt', -8, 16, 'middle');
  line(dims, [[21.6, 0, 0], [21.6, 20, 0]], 'sx-dim'); line(dims, [[20.4, 0, 0], [22.2, 0, 0]], 'sx-dim'); line(dims, [[20.4, 20, 0], [22.2, 20, 0]], 'sx-dim');
  text(dims, [21.6, 10, 0], '20 000', 'sx-dimt', 10, 16, 'start');
  line(dims, [[2.2, 6.4, Z], [2.2, 6.4, Z + 7]], 'sx-dim'); text(dims, [2.2, 6.4, Z + 3.5], 'H 6 500', 'sx-dimt', -8, 0, 'end');

  // ---- digital twin (wireframe) + simulation grid — lifts off the model ----
  const tethers = E(root, 'g');
  const twin = E(root, 'g'); const twinBody = E(twin, 'g'), mesh = E(twin, 'g'), net = E(twin, 'g');
  // plane
  E(twinBody, 'polygon', { points: k.pt([[0, 0, Z], [20, 0, Z], [20, 20, Z], [0, 20, Z]]), fill: 'rgba(255,255,255,.78)', stroke: '#16304B', 'stroke-width': .8 });
  // simulation mesh: quad grid with diagonals + field shading (navy tints, gold hotspots)
  const field = (x, y) => { let v = 0; [[4, 5, 1], [13, 4, .8], [10.6, 10, .7], [15, 15.5, .9], [16.8, 4.6, .6]].forEach(([a, b, w]) => v += w * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / 10)); return Math.min(1, v); };
  const bands = [[], [], [], []], hot = [];
  for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) { const v = field(i + .5, j + .5); const q = [[i, j, Z], [i + 1, j, Z], [i + 1, j + 1, Z], [i, j + 1, Z]];
    if (v > .96) hot.push(q); else if (v > .2) bands[clamp(Math.floor(v * 4.4) - 1, 0, 3)].push(q); }
  const qd = qs => qs.map(q => k.d(q) + 'Z').join('');
  bands.forEach((b, i) => b.length && E(mesh, 'path', { d: qd(b), fill: '#16304B', 'fill-opacity': .05 + i * .045 }));
  if (hot.length) E(mesh, 'path', { d: qd(hot), fill: '#D8B25A', 'fill-opacity': .4 });
  let md = ''; for (let i = 0; i <= 20; i++) md += k.d([[i, 0, Z], [i, 20, Z]]) + k.d([[0, i, Z], [20, i, Z]]);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) if ((i + j) % 2 === 0) md += k.d([[i, j, Z], [i + 1, j + 1, Z]]);
  E(mesh, 'path', { d: md, class: 'sx-wm' });
  // wireframe twin of each asset
  assets.forEach(a => { a.tw = E(twinBody, 'g'); a.draw(a.tw, Z, 'wire'); });
  // data pathways on the twin plane, routed orthogonally between asset nodes
  const nodes = assets.map(a => [a.c[0], a.c[1], Z]);
  const paths = [
    [[4, 5, Z], [4, 7.5, Z], [10.6, 7.5, Z], [10.6, 10, Z]],
    [[13, 4, Z], [13, 7.5, Z]], [[16.8, 4.6, Z], [16.8, 7.5, Z], [13, 7.5, Z]],
    [[2.2, 9.6, Z], [2.2, 12, Z], [10.6, 12, Z], [10.6, 10, Z]],
    [[15, 15.5, Z], [15, 12, Z], [10.6, 12, Z]]
  ].map(pp => drawLine(net, pp, 'sx-nl'));
  const nodeDots = nodes.map(n => dot(net, n, 2.8));
  const tags = [text(net, [4, 5, Z], 'TT-101', 'sx-tag', -50, -8), text(net, [13, 4, Z], 'LT-204', 'sx-tag', 10, -8), text(net, [15, 15.5, Z], 'PT-310', 'sx-tag', 10, -8)];
  // tethers: physical asset ↔ its twin
  const tetherEls = assets.map(a => E(tethers, 'path', { class: 'sx-gt' }));

  // AI links (stage 3)
  const links = E(root, 'g');
  const linkEls = nodes.map(() => E(links, 'path', { class: 'sx-gl sx-draw', pathLength: 1 }));
  root.appendChild(mod); // module draws on top

  const modTarget = [19.2, 1.6, Z + 14.6];
  function update(p) {
    const s1 = ease(seg(p, .04, .36)), s2 = ease(seg(p, .34, .64)), s3 = ease(seg(p, .62, .94));
    const lift = LIFT * s1;
    tr(twin, 0, -lift * S); op(twin, Math.min(1, s1 * 1.6));
    op(dims, 1 - s1);
    op(mesh, s2); op(net, .25 + .75 * s2); setDraw(paths, s2);
    nodeDots.forEach(n => op(n, s2)); tags.forEach(t => op(t, s2));
    assets.forEach((a, i) => {
      const [x, y] = k.P(a.c[0], a.c[1], Z + a.top), [, y2] = k.P(a.c[0], a.c[1], Z + lift);
      tetherEls[i].setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${Math.min(y, y2).toFixed(1)}`);
      op(tetherEls[i], lift > a.top + .3 ? s2 : 0);
    });
    // module: rise from the site to above the twin, then explode (lid and core separate)
    const [sx, sy] = k.P(modStart[0], modStart[1], Z), [txp, typ] = k.P(modTarget[0], modTarget[1], modTarget[2]);
    const rise = ease(seg(p, .62, .82)), ex = ease(seg(p, .76, .94));
    tr(mod, lerp(0, txp - sx, rise), lerp(0, typ - sy, rise));
    tr(mCore, 0, -ex * .7 * S); tr(mLid, 0, -ex * 1.7 * S);
    // links from the exposed core down to every twin node
    const [cx, cy] = [sx + lerp(0, txp - sx, rise) + 0, sy + lerp(0, typ - sy, rise) - (1.6 + ex * .7) * S + MW * .5 * S];
    nodes.forEach((n, i) => { const [nx, ny] = k.P(n[0], n[1], n[2] + lift);
      linkEls[i].setAttribute('d', `M${cx.toFixed(1)} ${cy.toFixed(1)}L${cx.toFixed(1)} ${(cy + (ny - cy) * .45).toFixed(1)}L${nx.toFixed(1)} ${ny.toFixed(1)}`); });
    setDraw(linkEls, ease(seg(p, .82, .98)));
    return [s1, s2, s3];
  }
  return update;
}

/* =========================================================
   ABOUT SCENE — Investors (ownership platform) → Partners (capability systems)
   ========================================================= */
function armsScene(svg, idp, cfg = {}) {
  const k = kit(svg, cfg.S || 12.4, cfg.ox || 320, cfg.oy || 252, idp), S = k.S, Z = 1.6, DECK = 13.4;
  const { box, cyl, line, drawLine, dot, E } = k;
  const cam = E(svg, 'g');
  const intro = {};
  if (cfg.intro) { // engineering field: faint simulation grid across the whole scene
    const fld = E(cam, 'g'); let fd = '';
    for (let i = -14; i <= 34; i += 2) { fd += k.d([[i, -14, 0], [i, 34, 0]]) + k.d([[-14, i, 0], [34, i, 0]]); }
    E(fld, 'path', { d: fd, class: 'sx-wm', opacity: .45 }); intro.field = fld;
  }
  const root = E(cam, 'g');
  k.shadow(root, 0, 0, 20, 20, .15);
  // foundation (ScaleIQ's long-term platform)
  box(root, 0, 0, 0, 20, 20, Z);
  const fg = E(root, 'g', { opacity: .5 });
  for (let i = 2; i < 20; i += 2) { line(fg, [[i, 0, Z], [i, 20, Z]], 'sx-wm'); line(fg, [[0, i, Z], [20, i, Z]], 'sx-wm'); }
  line(root, [[0, 20, Z], [20, 20, Z], [20, 0, Z]], 'sx-gt', { opacity: .9 });
  if (cfg.intro) { // STAGE 1: a detailed industrial site in CAD, with a simulation mesh and instrument tags
    const mesh = E(root, 'g'); intro.mesh = mesh;
    const field = (x, y) => { let v = 0; [[4, 5, 1], [13, 4, .8], [10.6, 10, .7], [15, 15.5, .9], [16.8, 4.6, .6]].forEach(([a, b, w]) => v += w * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / 10)); return Math.min(1, v); };
    const bands = [[], [], [], []];
    for (let i = 0; i < 20; i++) for (let jj = 0; jj < 20; jj++) { const v = field(i + .5, jj + .5); if (v > .2) bands[clamp(Math.floor(v * 4.4) - 1, 0, 3)].push([[i, jj, Z], [i + 1, jj, Z], [i + 1, jj + 1, Z], [i, jj + 1, Z]]); }
    bands.forEach((b, i) => b.length && E(mesh, 'path', { d: b.map(q => k.d(q) + 'Z').join(''), fill: '#16304B', 'fill-opacity': .04 + i * .035 }));
    let md = ''; for (let i = 0; i < 20; i++) for (let jj = 0; jj < 20; jj++) if ((i + jj) % 2 === 0) md += k.d([[i, jj, Z], [i + 1, jj + 1, Z]]);
    E(mesh, 'path', { d: md, class: 'sx-wm', opacity: .6 });
    const site = E(root, 'g'); intro.site = site;
    cyl(site, 4, 5, Z, 1.15, 7, 'lt', 3); k.ring(site, 4, 5, Z + 2.3, 1.15); k.ring(site, 4, 5, Z + 4.6, 1.15); cyl(site, 4, 5, Z + 7, .5, .5, 'lt', 1);
    cyl(site, 6.6, 3.2, Z, .8, 5.2, 'lt', 2); k.ring(site, 6.6, 3.2, Z + 2.6, .8);
    cyl(site, 2.2, 9.6, Z, .32, 8.4, 'lt', 1);
    cyl(site, 13, 4, Z, 1.9, 2.6, 'lt', 3); k.ring(site, 13, 4, Z + 1.3, 1.9);
    cyl(site, 16.8, 4.6, Z, 1.4, 2.1, 'lt', 2);
    [6, 9, 12, 15].forEach(x => { box(site, x, 9.5, Z, .3, .3, 2.2); box(site, x, 10.4, Z, .3, .3, 2.2); });
    box(site, 6, 9.4, Z + 2.2, 9.4, 1.4, .22);
    [9.75, 10.1, 10.45].forEach(y => { line(site, [[6, y, Z + 2.62], [15.4, y, Z + 2.62]], 'sx-pipe'); line(site, [[6, y, Z + 2.72], [15.4, y, Z + 2.72]], 'sx-pipe-hi'); });
    line(site, [[4.9, 5.6, Z + 1.6], [4.9, 10.1, Z + 1.6], [6, 10.1, Z + 2.62]], 'sx-pipe');
    box(site, 6.2, 14.2, Z, 3, 3, 1, 'nv'); box(site, 6.55, 14.55, Z + 1, 2.3, 2.3, .7, 'nv'); line(site, [[6.55, 16.85, Z + 1.7], [8.85, 16.85, Z + 1.7], [8.85, 14.55, Z + 1.7]], 'sx-gt');
    box(site, 11.5, 13, Z, 6.6, 5.2, .25);
    box(site, 12.2, 13.8, Z + .25, 1.9, 1.9, 1.5, 'nv'); box(site, 14.9, 13.8, Z + .25, 1.9, 1.9, 1.5, 'nv');
    [12.4, 14, 15.6, 17.2].forEach(x => box(site, x, 16.6, Z + .25, .18, .18, 2.2)); line(site, [[12.5, 16.7, Z + 2.45], [17.3, 16.7, Z + 2.45]], 'sx-nl');
    const ann = E(root, 'g'); intro.ann = ann;
    line(ann, [[0, 21.8, 0], [20, 21.8, 0]], 'sx-dim'); line(ann, [[0, 20.4, 0], [0, 22.4, 0]], 'sx-dim'); line(ann, [[20, 20.4, 0], [20, 22.4, 0]], 'sx-dim');
    k.text(ann, [10, 21.8, 0], '20 000', 'sx-dimt', -8, 16, 'middle');
    line(ann, [[21.8, 0, 0], [21.8, 20, 0]], 'sx-dim'); line(ann, [[20.4, 0, 0], [22.4, 0, 0]], 'sx-dim'); line(ann, [[20.4, 20, 0], [22.4, 20, 0]], 'sx-dim');
    k.text(ann, [21.8, 10, 0], '20 000', 'sx-dimt', 10, 16, 'start');
    [[4, 5, Z + 7.5, 'TT-101'], [13, 4, Z + 2.6, 'LT-204'], [15.8, 14.8, Z + 1.75, 'PT-310'], [10.6, 10, Z + 2.9, 'FT-115']].forEach(([x, y, z, t]) => { dot(ann, [x, y, z], 2.6); k.text(ann, [x, y, z], t, 'sx-tag', 8, -6); });
  }

  // capital lines on the foundation: from the central structure to each company
  const capG = E(root, 'g');
  const cap = [
    [[8, 10, Z], [3.8, 10, Z], [3.8, 5.6, Z]],
    [[12, 10, Z], [16.6, 10, Z], [16.6, 5.4, Z]],
    [[10, 12, Z], [10, 14, Z], [3.6, 14, Z], [3.6, 15, Z]],
    [[12, 12, Z], [16.6, 12, Z], [16.6, 15, Z]],
    [[10, 12, Z], [10, 16.4, Z]]
  ].map(pp => drawLine(capG, pp, 'sx-gl'));
  const capDots = [[8, 10, Z], [12, 10, Z], [10, 12, Z], [12, 12, Z]].map(q => dot(capG, q, 2.4));

  // portfolio companies: distinct engineered forms (each keeps its own identity)
  const blocks = [
    { c: [3.75, 3.75], top: 3.0, draw: (g, m) => { box(g, 2, 2, Z, 3.5, 3.5, 2.1, m); box(g, 2.6, 2.6, Z + 2.1, 2.3, 2.3, .9, m); } },
    null, // tower slot (drawn in order)
    { c: [16.5, 3.5], top: 6.3, draw: (g, m) => { box(g, 15, 2, Z, 3, 3, 5.3, m); box(g, 15.5, 2.5, Z + 5.3, 2, 2, 1, m); } },
    { c: [3.6, 16.6], top: 3.4, draw: (g, m) => { cyl(g, 3.6, 16.6, Z, 1.6, 3.4, m, 3); cyl(g, 3.6, 16.6, Z + 3.4, .7, .5, m, 1); } },
    { c: [10.5, 17.6], top: 2.0, draw: (g, m) => { box(g, 9, 16.4, Z, 3, 2.4, 2, m); } },
    { c: [16.5, 16.6], top: 4.0, draw: (g, m) => { box(g, 15, 15, Z, 1.5, 3.2, 4, m); box(g, 17, 15, Z, 1.5, 3.2, 2.8, m); } }
  ];
  const blockG = [];
  let towerSolid, towerWire;
  blocks.forEach((b, i) => {
    if (!b) { // central ScaleIQ structure: stepped, machined navy — becomes a wireframe hub for Partners
      towerSolid = E(root, 'g'); towerWire = E(root, 'g');
      box(towerSolid, 8, 8, Z, 4, 4, 6.6, 'nv'); box(towerSolid, 8.5, 8.5, Z + 6.6, 3, 3, 3, 'nv'); box(towerSolid, 9, 9, Z + 9.6, 2, 2, 1.6, 'nv');
      line(towerSolid, [[9, 11, Z + 11.2], [11, 11, Z + 11.2], [11, 9, Z + 11.2]], 'sx-gl');
      line(towerSolid, [[8.5, 11.5, Z + 9.6], [11.5, 11.5, Z + 9.6], [11.5, 8.5, Z + 9.6]], 'sx-gt');
      box(towerWire, 8, 8, Z, 4, 4, 6.6, 'wire'); box(towerWire, 8.5, 8.5, Z + 6.6, 3, 3, 3, 'wire'); box(towerWire, 9, 9, Z + 9.6, 2, 2, 1.6, 'wire');
      op(towerWire, 0);
      return;
    }
    const g = E(root, 'g'); if (cfg.intro) box(g, b.c[0] - 2.3, b.c[1] - 2.3, Z - .02, 4.6, 4.6, .22); b.draw(g, 'lt'); blockG.push({ g, b });
  });

  // operator sites outside the platform (appear for Partners)
  const sites = E(root, 'g');
  const s1 = E(sites, 'g'); box(s1, 22.5, 3, 0, 4.6, 4, .3); cyl(s1, 24, 5, .3, 1.2, 1.9, 'lt', 2); cyl(s1, 26.1, 4.2, .3, .45, 4.2, 'lt', 1);
  const s2 = E(sites, 'g'); box(s2, 3, 22.5, 0, 4, 4.6, .3); box(s2, 3.5, 23, .3, 1.6, 1.6, 1.4, 'nv'); cyl(s2, 6, 25.4, .3, 1, 1.6, 'lt', 2);
  const ground = E(root, 'g');
  const gLinks = [drawLine(ground, [[20, 5, .02], [22.5, 5, .02]], 'sx-gl'), drawLine(ground, [[5, 20, .02], [5, 22.5, .02]], 'sx-gl')];

  // tethers: capability modules ↔ companies below
  const tethers = E(root, 'g');
  // capability deck with six engineering systems (lifts above the platform)
  const deck = E(root, 'g');
  E(deck, 'polygon', { points: k.pt([[1, 1, Z], [19, 1, Z], [19, 19, Z], [1, 19, Z]]), fill: 'rgba(255,255,255,.8)', stroke: '#16304B', 'stroke-width': .8 });
  const dg = E(deck, 'g', { opacity: .6 });
  for (let i = 3; i < 19; i += 2) { line(dg, [[i, 1, Z], [i, 19, Z]], 'sx-wm'); line(dg, [[1, i, Z], [19, i, Z]], 'sx-wm'); }
  const deckLinks = [
    [[3.8, 3.8, Z], [10, 3.8, Z], [16.2, 3.8, Z]], [[3.8, 16.2, Z], [10, 16.2, Z], [16.2, 16.2, Z]],
    [[3.8, 3.8, Z], [3.8, 16.2, Z]], [[16.2, 3.8, Z], [16.2, 16.2, Z]], [[10, 3.8, Z], [10, 16.2, Z]]
  ].map(pp => drawLine(deck, pp, 'sx-gl'));
  const P0 = [[2.5, 2.5], [8.7, 2.5], [14.9, 2.5], [2.5, 14.9], [8.7, 14.9], [14.9, 14.9]];
  const mods = P0.map(([x, y], i) => {
    const g = E(deck, 'g'); const w = 2.6;
    if (i === 0) { box(g, x, y, Z, w, w, .7, 'nv'); box(g, x + .35, y + .35, Z + .7, w - .7, w - .7, .5, 'nv');
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) dot(g, [x + .75 + a * .55, y + .75 + b * .55, Z + 1.2], 1.4); }         // AI enablement: compute module
    if (i === 1) { [0, .55, 1.1].forEach((z, j) => box(g, x, y, Z + z, w, w, .25, j === 2 ? 'nv' : 'lt')); }                          // App dev & management: software layers
    if (i === 2) { cyl(g, x + 1.3, y + 1.3, Z, 1.2, .8, 'lt', 3); cyl(g, x + 1.3, y + 1.3, Z + .8, .62, .9, 'nv', 1);
      for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2; dot(g, [x + 1.3 + Math.cos(t) * .92, y + 1.3 + Math.sin(t) * .92, Z + .8], 1.2, '#16304B'); } } // Product engineering: mechanical assembly
    if (i === 3) { [0, .9, 1.8].forEach(o => box(g, x + o, y, Z, .7, w, 1.1, 'lt')); }                                                   // Staff augmentation: modular units
    if (i === 4) { box(g, x, y, Z, w, w, 1.6, 'wire'); line(g, [[x, y + w, Z], [x + w, y + w, Z + 1.6]], 'sx-wl'); line(g, [[x + w, y, Z], [x + w, y + w, Z + 1.6]], 'sx-wl'); } // Professional services: frame
    if (i === 5) { box(g, x, y, Z, w, w, 1.3, 'wire'); line(g, [[x, y + w + .6, Z], [x + w, y + w + .6, Z]], 'sx-dim'); line(g, [[x + w + .6, y, Z], [x + w + .6, y + w, Z]], 'sx-dim'); } // Technical consulting: dimensioned model
    const hl = E(g, 'polygon', { points: k.pt([[x - .3, y - .3, Z], [x + w + .3, y - .3, Z], [x + w + .3, y + w + .3, Z], [x - .3, y + w + .3, Z]]), fill: 'none', stroke: '#D8B25A', 'stroke-width': 1.4, class: 'sx-mod-hl', opacity: 0 });
    return { g, hl, c: [x + 1.3, y + 1.3] };
  });
  // tether targets: company tops (module 1 lands on the platform itself)
  const tTop = [blocks[0].top, null, blocks[2].top, blocks[3].top, blocks[4].top, blocks[5].top];
  const tC = [blocks[0].c, [10, 4], blocks[2].c, blocks[3].c, blocks[4].c, blocks[5].c];
  const tEls = mods.map(() => E(tethers, 'path', { class: 'sx-gt' }));
  const dirs = blockG.map(({ b }) => { const dx = b.c[0] - 10, dy = b.c[1] - 10, L = Math.hypot(dx, dy) || 1; const [a0, a1] = k.P(0, 0, 0), [b0, b1] = k.P(dx / L * 6, dy / L * 6, 0); return [b0 - a0, b1 - a1]; });

  function update(p) {
    // Investors
    const tw = ease(seg(p, 0, .16));
    tr(towerSolid, 0, (1 - tw) * 3 * S); op(towerSolid, tw);
    blockG.forEach(({ g }, i) => { const t = ease(seg(p, .06 + i * .045, .24 + i * .045)); tr(g, dirs[i][0] * (1 - t), dirs[i][1] * (1 - t)); op(g, t); });
    const cl = ease(seg(p, .22, .42)); setDraw(cap, cl); capDots.forEach(d => op(d, cl));
    // Partners
    const lift = ease(seg(p, .5, .7)), md = ease(seg(p, .56, .76)), te = ease(seg(p, .66, .84)), st = ease(seg(p, .72, .9));
    tr(deck, 0, -DECK * lift * S); op(deck, Math.min(1, lift * 1.5));
    mods.forEach((m, i) => { const t = ease(seg(p, .56 + i * .025, .7 + i * .025)); op(m.g, t); tr(m.g, 0, -(1 - t) * 1.2 * S); });
    setDraw(deckLinks, ease(seg(p, .7, .86)));
    op(towerSolid, tw * (1 - .82 * ease(seg(p, .5, .66)))); op(towerWire, ease(seg(p, .52, .68)));
    op(capG, 1 - .55 * ease(seg(p, .5, .66)));
    op(sites, st); setDraw(gLinks, ease(seg(p, .78, .94)));
    tEls.forEach((el, i) => { const [x, yTop] = k.P(tC[i][0], tC[i][1], tTop[i] == null ? Z : Z + tTop[i]); const [, yDeck] = k.P(tC[i][0], tC[i][1], Z + DECK * lift);
      const yEnd = lerp(yDeck, yTop, te); el.setAttribute('d', `M${x.toFixed(1)} ${yDeck.toFixed(1)}L${x.toFixed(1)} ${Math.max(yDeck, yEnd).toFixed(1)}`); op(el, lift > .9 ? 1 : 0); });
    return lift;
  }
  update.highlight = i => mods.forEach((m, j) => m.hl.setAttribute('opacity', j === i || i === 6 ? 1 : 0));
  update.intro = intro; update.cam = cam;
  return update;
}


function filmScene(svg, idp, cfg) {
  const arms = armsScene(svg, idp, Object.assign({ intro: true }, cfg)), it = arms.intro, S = cfg.S;
  const pw = (P, pts) => { for (let i = 1; i < pts.length; i++) if (P <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * clamp((P - a) / (b - a)); } return pts[pts.length - 1][1]; };
  function update(P, camOn = true) {
    // Stage 1: the site develops (mesh, then annotations), then dissolves into the platform
    op(it.mesh, (.2 + .8 * ease(seg(P, 0, .16))) * (1 - ease(seg(P, .24, .36))));
    op(it.ann, ease(seg(P, .06, .2)) * (1 - ease(seg(P, .22, .3))));
    const out = ease(seg(P, .24, .38)); op(it.site, 1 - out); tr(it.site, 0, out * 1.6 * S);
    op(it.field, .55 + .45 * (1 - ease(seg(P, .5, .8))));
    // Stage 2 -> 3: investors then partners, on one continuous timeline
    arms(pw(P, [[0, 0], [.26, 0], [.5, .44], [.58, .48], [.92, 1], [1, 1]]));
    if (camOn) { const s = 1 + .035 * ease(P), cx = cfg.ox, cy = cfg.oy; arms.cam.setAttribute('transform', `translate(${(-28 * ease(P)).toFixed(1)} ${(14 * ease(P)).toFixed(1)}) translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`); }
  }
  update.highlight = arms.highlight;
  return update;
}
return { heroScene, armsScene, filmScene, seg, ease, clamp };
})();
