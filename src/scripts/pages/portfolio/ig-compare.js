/* Impact & Growth — side-by-side Before / After ScaleIQ (design preview, Dec 2026).
   One plant, one camera, drawn twice with the site's WebGL engine (engines/iso3d.js): lit, shadowed low-poly 3D.
   Every one of the six points is shown by a piece of the plant and its own animation, in the same frame:
     01 Capital         tank farm: one tank filling slowly from a thin cash-flow line  →  capital line from the group, tanks built out, crane adding more
     02 Infrastructure  three sheds each built alone, one still in scaffolding      →  sheds wired into one shared platform that is already running
     03 Market reach    road dead-ends at the company's own gate, empty plots beyond →  road reaches connected group companies, trucks moving between them
     04 Talent          small engineering office, two engineers                    →  engineering bench full, linked to engineers across the group
     05 Know-how        a stalled compressor, beacon flashing, one crew on it alone →  HQ linked to peer HQs; the fix arrives over the link, compressor runs
     06 Delivery        pipe rack with gaps, sections lying on the ground, welding  →  one continuous rack of identical modules, flow end to end
   Palette: navy, steel greys, off-whites, gold (amber only for the warning beacon). No green.
   API: IGCMP.mount(root, { onStep }) → { go(step), destroy() } or null when WebGL2 is unavailable. */
(function () {
  if (!window.ISO3D) return;
  const { Mesh, Renderer, hex, C30, U } = ISO3D;
  const P2 = (x, y, z) => [(x - y) * C30 * U, ((x + y) * .5 - z) * U];
  const W = (x, y, z) => [x, z, y]; // grid (x, y ground; z up) → world (X, Y up, Z)
  const K = { conc: '#E3E7ED', conc2: '#D3D9E1', lane: '#BBC4CF', slab: '#16304B', slab2: '#0A1726', white: '#F4F6F9', pale: '#DCE3EC',
    steel: '#9AA7B6', steelD: '#5B6B80', navy: '#0A1726', navy2: '#1C3350', glass: '#2B4A6E', gold: '#D8B25A', goldD: '#B8902F', amber: '#D98A2B',
    sand: '#CFC6B4', dark: '#2B3A4E' };
  const col = c => hex(c);

  /* ---------- primitives (grid coordinates) ---------- */
  function box(m, x, y, z, w, d, h, c, e = 0) {
    const C = col(c), x1 = x + w, y1 = y + d, z1 = z + h, v = (a, b, cc) => W(a, b, cc);
    m.quad(v(x, y, z1), v(x, y1, z1), v(x1, y1, z1), v(x1, y, z1), C, e);       // top
    m.quad(v(x, y1, z), v(x1, y1, z), v(x1, y1, z1), v(x, y1, z1), C, e);       // +y
    m.quad(v(x1, y, z), v(x1, y, z1), v(x1, y1, z1), v(x1, y1, z), C, e);       // +x
    m.quad(v(x, y, z), v(x, y, z1), v(x1, y, z1), v(x1, y, z), C, e);           // -y
    m.quad(v(x, y, z), v(x, y1, z), v(x, y1, z1), v(x, y, z1), C, e);           // -x
  }
  function cyl(m, cx, cy, z, r, h, c, seg = 16, e = 0, top = true) {
    const C = col(c), pts = Array.from({ length: seg }, (_, i) => { const a = i / seg * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    for (let i = 0; i < seg; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % seg]; m.quad(W(ax, ay, z), W(bx, by, z), W(bx, by, z + h), W(ax, ay, z + h), C, e);
      if (top) m.tri(W(cx, cy, z + h), W(bx, by, z + h), W(ax, ay, z + h), C, e); }
  }
  function cone(m, cx, cy, z, r, h, c, seg = 16) { const C = col(c);
    for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2; m.tri(W(cx + r * Math.cos(a), cy + r * Math.sin(a), z), W(cx + r * Math.cos(b), cy + r * Math.sin(b), z), W(cx, cy, z + h), C); } }
  // tube between two grid points (pipes, cables, rails)
  function tube(m, p, q, r, c, seg = 8, e = 0) {
    const a = W(...p), b = W(...q), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, f = d.map(v => v / L);
    const up = Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0], s = norm(cross(f, up)), t = cross(s, f), C = col(c);
    const ring = o => Array.from({ length: seg }, (_, i) => { const k = i / seg * Math.PI * 2, cs = Math.cos(k) * r, sn = Math.sin(k) * r; return [o[0] + s[0] * cs + t[0] * sn, o[1] + s[1] * cs + t[1] * sn, o[2] + s[2] * cs + t[2] * sn]; });
    const A = ring(a), B = ring(b); for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; m.quad(A[i], A[j], B[j], B[i], C, e); }
  }
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /* ---------- props ---------- */
  function tank(m, cx, cy, r, h, c = K.white) {
    cyl(m, cx, cy, 0, r + .25, .25, K.conc2, 20);                       // bund ring
    cyl(m, cx, cy, .25, r, h, c, 20, 0, false); cone(m, cx, cy, .25 + h, r, r * .28, K.pale, 20);
    for (let k = 1; k < 4; k++) cyl(m, cx, cy, .25 + h * k / 4, r + .03, .06, K.steel, 20, 0, false);  // weld bands
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; tube(m, [cx + (r - .05) * Math.cos(a), cy + (r - .05) * Math.sin(a), .25 + h + .2], [cx + (r - .05) * Math.cos(a), cy + (r - .05) * Math.sin(a), .25 + h + .65], .03, K.gold, 4); }
    const a = Math.PI * .35, lx = cx + r * Math.cos(a) + .12, ly = cy + r * Math.sin(a) + .12;  // ladder
    tube(m, [lx, ly - .18, .25], [lx, ly - .18, .25 + h + .6], .035, K.gold, 4); tube(m, [lx, ly + .18, .25], [lx, ly + .18, .25 + h + .6], .035, K.gold, 4);
    for (let z = .6; z < h; z += .45) tube(m, [lx, ly - .18, .25 + z], [lx, ly + .18, .25 + z], .025, K.gold, 4);
  }
  function pad(m, cx, cy, r) { cyl(m, cx, cy, 0, r + .25, .18, K.conc2, 20); cyl(m, cx, cy, .18, r - .2, .04, K.lane, 20); }
  function building(m, x, y, w, d, h, c = K.white, win = K.glass, band = 3) {
    box(m, x, y, 0, w, d, h, c); box(m, x - .08, y - .08, h, w + .16, d + .16, .22, K.pale);   // parapet
    for (let z = 1; z < h - .4; z += band === 3 ? 1.1 : band) {          // window strips on both visible faces
      box(m, x + .25, y + d, z, w - .5, .06, .42, win, win === K.gold ? .6 : 0); box(m, x + w, y + .25, z, .06, d - .5, .42, win, win === K.gold ? .6 : 0); }
    box(m, x + w * .2, y + d * .25, h + .22, w * .22, d * .3, .45, K.steel); box(m, x + w * .55, y + d * .2, h + .22, w * .2, d * .22, .35, K.steel); // rooftop units
  }
  function fence(m, x0, y0, x1, y1, c = K.steelD) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.2));
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; tube(m, [x, y, 0], [x, y, .7], .03, c, 4); }
    tube(m, [x0, y0, .65], [x1, y1, .65], .025, c, 4); tube(m, [x0, y0, .35], [x1, y1, .35], .025, c, 4);
  }
  function person(m, x, y, vest = K.gold) { cyl(m, x, y, 0, .13, .5, K.navy2, 8); cyl(m, x, y, .5, .16, .32, vest, 8); cyl(m, x, y, .84, .11, .16, K.sand, 8); cyl(m, x, y, 1, .13, .07, K.white, 8); }
  function desk(m, x, y) { box(m, x, y, 0, .9, .5, .42, K.pale); box(m, x + .15, y + .05, .42, .55, .06, .38, K.navy, 0); box(m, x + .18, y + .07, .45, .49, .02, .3, K.glass, .5); }
  function rackModule(m, x, y0, len, gap) { // one pipe-rack bay: two portal frames + beams
    [x, x + len].forEach(px => { tube(m, [px, y0, 0], [px, y0, 2.6], .09, K.steelD, 6); tube(m, [px, y0 + 1.6, 0], [px, y0 + 1.6, 2.6], .09, K.steelD, 6); tube(m, [px, y0, 2.6], [px, y0 + 1.6, 2.6], .08, K.steelD, 6); tube(m, [px, y0, 1.6], [px, y0 + 1.6, 1.6], .07, K.steelD, 6); });
  }
  function shed(m, x, y, built = 1) { // small single-company server shed with its own generator
    box(m, x, y, 0, 2.2, 1.6, 1.6 * built, K.pale); if (built < 1) return;
    box(m, x - .05, y - .05, 1.6, 2.3, 1.7, .14, K.steelD);
    for (let i = 0; i < 3; i++) box(m, x + .3 + i * .6, y + 1.6, .3, .35, .05, .9, K.navy, 0);
    box(m, x + 2.4, y + .2, 0, 1, .9, .7, K.steel); tube(m, [x + 3.1, y + .65, .7], [x + 3.1, y + .65, 1.6], .07, K.steelD, 6);
  }

  /* ---------- the plant ---------- */
  const GX = 42, GY = 28;
  const ZONES = [ // focus point (grid) and the camera rectangle half-size for each step
    { k: 'capital', at: [6, 18, 2], r: 12 }, { k: 'infra', at: [17, 11, 2], r: 11 }, { k: 'reach', at: [33, 15, 1], r: 14.5 },
    { k: 'talent', at: [16, 20.5, 1], r: 10.5 }, { k: 'know', at: [29, 13, 2], r: 13 }, { k: 'delivery', at: [20, 2, 2], r: 15.5 }];

  function plant(after) {
    // geometry is kept per point (zone) so each point can be lit, dimmed or hidden on its own
    let S = new Mesh(), ZC = null; const base = S, ZM = {}, dyn = [];
    const zone = k => { ZC = k; S = ZM[k] = ZM[k] || new Mesh(); };
    const D = (build, at, ext, kind) => { const m = new Mesh(); build(m); dyn.push({ mesh: m, at, ext, zone: ZC, kind: kind || 'move' }); };
    // ground: navy slab with concrete top, roads, lanes
    box(S, -.4, -.4, -1.4, GX + .8, GY + .8, 1.2, K.slab); box(S, 0, 0, -.2, GX, GY, .2, K.conc);
    box(S, 0, 24.2, -.19, GX, 2.6, .2, K.lane);                                      // front road
    for (let x = 1; x < GX; x += 2.4) box(S, x, 25.42, .01, 1.2, .16, .02, K.white);
    box(S, 11.2, 6.5, -.19, 1.6, 17.8, .2, K.lane);                                    // internal road
    box(S, 1, 13, 0, 11, .08, .02, K.conc2); box(S, 22.5, 6.5, 0, .08, 17.7, .02, K.conc2);
    // the company's own HQ and sign (same name on both sides)
    building(S, 23.5, 13.8, 5.6, 4.2, 4.4, K.white, K.glass, 1.1);
    box(S, 23.7, 18.2, 0, 2.4, .2, .9, K.navy); box(S, 23.9, 18.4, .25, 2, .02, .4, K.gold, .5);

    zone('capital');
    /* 01 Capital — tank farm, left */
    const tanks = [[4, 16.2], [8.2, 16.2], [4, 20.4], [8.2, 20.4]];
    if (!after) {
      tank(S, ...tanks[0], 1.6, 2.2); tanks.slice(1).forEach(p => pad(S, p[0], p[1], 1.6));
      D(m => cyl(m, 0, 0, 0, 1.45, 1, K.goldD, 20), t => { const lv = .35 + .25 * ((t * .05) % 1); return mat(4, .3, 16.2, 1, lv * 2.2, 1); }, [[2.5, 0, 14.7], [5.5, 2.5, 17.7]]);
      // thin "own cash flow" line from HQ to the farm with sparse pulses
      const pth = [[23.5, 15, .4], [12.4, 15, .4], [12.4, 18.3, .4], [9.9, 18.3, .4]]; pipeRun(S, pth, .07, K.steel);
      pulses(D, pth, 2, .07, .12);
    } else {
      tanks.slice(0, 3).forEach(p => tank(S, p[0], p[1], 1.6, 3.4)); pad(S, 8.2, 20.4, 1.6);
      // capital line from the group: a gold main into the farm, steady pulses
      const pth = [[0, 13.4, .5], [12.4, 13.4, .5], [12.4, 18.3, .5], [9.9, 18.3, .5]]; pipeRun(S, pth, .14, K.gold);
      pulses(D, pth, 7, .14, .35);
      // expansion: two new pads under construction, a crane lifting the next tank ring
      for (const yy of [20.2, 20.6]) tube(S, [1, yy, 0], [1, yy, 7.4], .07, K.gold, 6); for (let z = .6; z < 7.4; z += .8) tube(S, [1, 20.2, z], [1, 20.6, z + .4], .03, K.gold, 4); box(S, .5, 19.9, 0, 1, 1, .3, K.steelD);
      tube(S, [1, 20.4, 7.4], [9.4, 20.4, 7.4], .1, K.gold, 6); tube(S, [1, 20.4, 7.4], [-1.6, 20.4, 7.4], .1, K.gold, 6); box(S, -2, 20.1, 6.8, .8, .6, .6, K.steelD);
      D(m => { tube(m, [0, 0, 0], [0, 0, 1.6], .02, K.dark, 4); cyl(m, 0, 0, -.9, 1.2, .9, K.white, 16); }, t => { const k = .5 + .5 * Math.sin(t * .5); return mat(8.2, 7.2 - (prog('capital') < 1 ? 1.6 : 1 + k) * 1.4, 20.4); }, [[7, 3, 19.2], [9.4, 7.4, 21.6]]);
      // a fourth tank going up: ring by ring
      D(m => cyl(m, 0, 0, 0, 1.6, 1, K.white, 20, 0, false), t => mat(8.2, .25, 20.4, 1, .1 + 3.3 * prog('capital', t), 1), [[6.6, 0, 18.8], [9.8, 3.6, 22]]);
    }

    zone('infra');
    /* 02 Infrastructure — centre */
    if (!after) {
      shed(S, 14, 7.6); shed(S, 18.6, 9.6); shed(S, 14.6, 13.2, .55);
      // scaffolding round the unfinished one: built alone, from zero
      for (let i = 0; i <= 3; i++) for (const yy of [13, 15]) tube(S, [14.4 + i * .8, yy, 0], [14.4 + i * .8, yy, 2.2], .03, K.steel, 4);
      for (const z of [.8, 1.6, 2.2]) { tube(S, [14.4, 13, z], [16.8, 13, z], .03, K.steel, 4); tube(S, [14.4, 15, z], [16.8, 15, z], .03, K.steel, 4); }
      [[16.1, 7.1], [20.7, 9.1]].forEach(([x, y], i) => D(m => cyl(m, 0, 0, 0, .14, .22, K.amber, 8, 1), t => blink(t + i * .7, 1.4, mat(x, 1.75, y)), [[x - .2, 1.7, y - .2], [x + .2, 2, y + .2]]));
      D(m => box(m, -.08, -.08, 0, .16, .16, .16, K.gold, 1), t => ((t * 3) % 1) < .5 ? mat(15.6, 1.2 + ((t * 2) % 1) * .6, 15.05, 1, 1, 1) : Z, [[15, 1, 15], [16, 2, 15.2]]);  // welding spark on the scaffold
      person(S, 16.9, 15.6, K.gold);
    } else {
      shed(S, 14, 7.6); shed(S, 18.6, 9.6); shed(S, 14.6, 13.2);
      // the shared platform, already running
      building(S, 17.2, 13.4, 4.2, 3.2, 3.2, K.navy2, K.glass, .7); box(S, 17.1, 16.6, 1.6, 4.4, .08, .08, K.gold, .3); box(S, 21.4, 13.3, 1.6, .08, 3.4, .08, K.gold, .3);
      for (let i = 0; i < 4; i++) { box(S, 17.6 + i * .95, 13.8, 3.42, .6, 2.4, .3, K.navy, 0); box(S, 17.65 + i * .95, 13.85, 3.72, .5, 2.3, .04, K.gold, .25); }
      tube(S, [20.6, 14.2, 3.4], [20.6, 14.2, 5.6], .05, K.steel, 6); cyl(S, 20.6, 14.2, 5.6, .18, .12, K.gold, 8, .8);
      // cable trays from each shed into the platform, data moving
      const runs = [[[16.2, 8.4, .9], [16.2, 12.2, .9], [18, 12.2, .9], [18, 13.4, .9]], [[20.8, 11.2, .9], [20.8, 13.4, .9]], [[16.8, 14, .9], [17.2, 14, .9]]];
      runs.forEach(p => { pipeRun(S, p, .08, K.gold); pulses(D, p, 3, .1, .5, 'infra'); });
    }

    zone('reach');
    /* 03 Market reach — the road to the right, and the group's other companies */
    const peers = [[33.2, 6.4], [35.4, 15.6]];
    if (!after) {
      box(S, 29.6, 23.6, 0, .25, .25, 1.6, K.steelD); box(S, 29.7, 21.8, 1.3, .1, 2.0, .12, K.amber);  // own gate, closed
      box(S, 30.2, 24.2, -.18, GX - 30.2, 2.6, .2, K.conc);                                        // road ends at the gate
      peers.forEach(([x, y]) => { fence(S, x, y, x + 5.6, y); fence(S, x + 5.6, y, x + 5.6, y + 5.2); fence(S, x, y + 5.2, x + 5.6, y + 5.2); fence(S, x, y, x, y + 5.2); });
      [[22.2, 24.7], [26, 24.7]].forEach(([x, y]) => truck(S, x, y, 0));                         // trucks parked, going nowhere
    } else {
      peers.forEach(([x, y], i) => { building(S, x + .4, y + .4, 3, 2.6, 2.8 + i, K.white, K.glass); box(S, x + .4, y + 3.4, 0, 4.6, 1.4, .02, K.lane); tank(S, x + 4.4, y + 1.6, .9, 1.8); fence(S, x, y + 5.2, x + 5.6, y + 5.2); });
      box(S, 34.4, 11.6, -.18, 1.4, 12.8, .19, K.lane);                                          // spur road into the group
      const loop = [[12, 25, .3], [34.8, 25, .3], [34.8, 12.2, .3], [34.8, 25, .3], [42, 25, .3]];
      [0, .33, .66].forEach(o => D(m => truckMesh(m), t => along(loop, (t * .045 + o) % 1, true), [[33, 0, 11], [42, 1.6, 26]]));
      // group-wide business development: gold links between HQ and each company
      peers.forEach(([x, y]) => arc(D, [26.3, 16, 4.6], [x + 1.9, y + 1.7, 3.2 + .3], 'reach'));
    }

    zone('talent');
    /* 04 Talent — engineering office, front-left */
    building(S, 13.6, 17.6, 5.8, 4.4, 2.2, K.white, K.glass, 1);
    box(S, 13.6, 22, 0, 5.8, 1.6, .05, K.conc2);
    if (!after) { for (let i = 0; i < 5; i++) desk(S, 13.8 + i * 1.15, 22.3); person(S, 14.25, 23.15, K.white); }  // desks waiting for specialists who won't relocate
    else {
      for (let i = 0; i < 5; i++) { desk(S, 13.8 + i * 1.15, 22.3); person(S, 14.25 + i * 1.15, 23.15, i % 2 ? K.gold : K.white); }
      // the network of engineers across the group, linked to this bench
      peers.forEach(([x, y]) => arc(D, [16.5, 19.8, 2.6], [x + 1.6, y + 1.4, 3.2], 'talent'));
      arc(D, [16.5, 19.8, 2.6], [17.6, 2.2, 3.2], 'talent');
    }

    zone('know');
    /* 05 Know-how — the compressor by the HQ */
    box(S, 29.4, 14.6, 0, 2.6, 1.6, .3, K.steelD); box(S, 29.6, 14.8, .3, 2.2, 1.2, 1.2, after ? K.white : K.pale); tube(S, [29.6, 15.4, .9], [23.5, 15.4, .9], .09, K.steel, 6);
    cyl(S, 30.7, 15.4, 1.5, .55, .15, K.steelD, 14);
    if (!after) {
      D(m => cyl(m, 0, 0, 0, .14, .24, K.amber, 8, 1), t => blink(t, 1, mat(31.6, 1.5, 14.8)), [[31.4, 1.5, 14.6], [31.8, 1.9, 15]]);
      person(S, 28.9, 16.6, K.gold); person(S, 32.4, 15.2, K.gold);
      D(m => fan(m), () => mat(30.7, 1.66, 15.4), [[30, 1.6, 14.7], [31.4, 1.8, 16.1]]);   // fan stopped
    } else {
      D(m => fan(m), t => mat(30.7, 1.66, 15.4, 1, 1, 1, t * 6), [[30, 1.6, 14.7], [31.4, 1.8, 16.1]]);   // fan running
      peers.forEach(([x, y]) => arc(D, [x + 1.9, y + 1.7, 3.5], [30.7, 15.4, 2.2], 'know', true));
    }

    zone('delivery');
    /* 06 Delivery — pipe rack along the back */
    const y0 = .8;
    for (let i = 0; i < 9; i++) { const x = 3 + i * 3.8; if (!after && (i === 3 || i === 6)) continue; rackModule(S, x, y0, 3.8); }
    if (!after) {
      [[3, 14.4], [18.2, 22], [26.6, 33.2], [37.4, 37.2]].forEach(([a, b]) => { if (b <= a) return; tube(S, [a, y0 + .5, 2.75], [b, y0 + .5, 2.75], .18, K.steel, 10); tube(S, [a, y0 + 1.1, 2.75], [b, y0 + 1.1, 2.75], .14, K.pale, 10); });
      // sections lying on the ground, waiting to be fitted by hand
      tube(S, [14.6, y0 + 2.6, .2], [18.2, y0 + 2.6, .2], .18, K.steel, 10); tube(S, [26.8, y0 + 2.8, .2], [30.6, y0 + 2.8, .2], .18, K.steel, 10);
      person(S, 14.8, y0 + 1.9); person(S, 22.4, y0 + 2.2);
      [[14.4, y0 + .5], [26.6, y0 + .5]].forEach(([x, y], i) => D(m => box(m, -.1, -.1, -.1, .2, .2, .2, K.gold, 1), t => ((t * 4 + i) % 1) < .45 ? mat(x, 2.75 + ((t * 3) % 1) * .3, y) : Z, [[x - .3, 2.4, y - .3], [x + .3, 3.2, y + .3]]));
      const flow = [[3, y0 + .5, 2.75], [14.4, y0 + .5, 2.75]]; pulses(D, flow, 3, .1, .18);
    } else {
      tube(S, [3, y0 + .5, 2.75], [37.2, y0 + .5, 2.75], .18, K.steel, 10); tube(S, [3, y0 + 1.1, 2.75], [37.2, y0 + 1.1, 2.75], .14, K.pale, 10);
      tube(S, [3, y0 + .8, 1.75], [37.2, y0 + .8, 1.75], .12, K.gold, 10);
      const flow = [[3, y0 + .5, 2.75], [37.2, y0 + .5, 2.75]]; pulses(D, flow, 10, .1, .28, 'delivery');
    }
    const all = [base].concat(Object.values(ZM)), items = [{ mesh: base, zone: null, kind: 'static' }].concat(Object.keys(ZM).map(k => ({ mesh: ZM[k], zone: k, kind: 'static' })));
    return { mesh: new Mesh(), dyn: items.concat(dyn), all, bb: bbox(all, dyn) };
  }

  /* ---------- moving parts ---------- */
  const Z = new Float32Array(16);
  function mat(x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) { const c = Math.cos(ry), s = Math.sin(ry); // world translate (x, y up, z) · rotY · scale
    return new Float32Array([c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, x, y, z, 1]); }
  const blink = (t, per, M) => ((t / per) % 1) < .5 ? M : Z;
  let PROG = {}; // per-zone build progress for the After side, 0 → 1 when a step is opened
  const prog = k => PROG[k] == null ? 1 : PROG[k];
  function pipeRun(m, pth, r, c) { for (let i = 0; i < pth.length - 1; i++) tube(m, pth[i], pth[i + 1], r, c, 8, c === K.gold ? .25 : 0); }
  function pulses(D, pth, n, r, speed, zone) { const L = segLen(pth);
    for (let i = 0; i < n; i++) D(m => box(m, -r * 1.3, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6, r * 2.6, K.gold, 1), t => { if (zone && prog(zone) < .15) return Z; const u = ((t * speed * 6 / L) + i / n) % 1, [x, y, z] = pointAt(pth, u); return mat(x, z, y); }, pathExt(pth), 'flow'); }
  function arc(D, a, b, zone, rev) { const pts = Array.from({ length: 19 }, (_, i) => { const u = i / 18, h = Math.sin(u * Math.PI) * 3.2; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + h]; });
    D(m => { for (let i = 0; i < 18; i++) tube(m, pts[i], pts[i + 1], .035, K.gold, 5, .7); }, t => { const k = prog(zone); return k <= 0 ? Z : mat(0, 0, 0); }, pathExt(pts), 'flow');
    const run = rev ? pts.slice().reverse() : pts;
    for (let i = 0; i < 2; i++) D(m => box(m, -.12, -.12, -.12, .24, .24, .24, K.gold, 1), t => { if (prog(zone) < .5) return Z; const [x, y, z] = pointAt(run, ((t * .22) + i / 2) % 1); return mat(x, z, y); }, pathExt(pts), 'flow'); }
  function fan(m) { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; m.quad(W(0, 0, 0), W(.5 * Math.cos(a - .25), .5 * Math.sin(a - .25), 0), W(.5 * Math.cos(a + .25), .5 * Math.sin(a + .25), .04), W(0, 0, .04), col(K.navy)); } cyl(m, 0, 0, 0, .1, .08, K.gold, 8); }
  function truckMesh(m) { box(m, .8, -.55, .25, 1, 1.1, 1, K.white); box(m, 1.6, -.5, .7, .22, 1, .4, K.glass); box(m, -1.8, -.5, .25, 2.6, 1, .12, K.steelD); tube(m, [-1.7, 0, .95], [.6, 0, .95], .5, K.pale, 12);
    tube(m, [-1.75, 0, .95], [-1.6, 0, .95], .52, K.gold, 12); [[-1.3], [-.6], [1.3]].forEach(([x]) => { tube(m, [x, -.6, .25], [x, -.45, .25], .25, K.dark, 8); tube(m, [x, .45, .25], [x, .6, .25], .25, K.dark, 8); }); }
  function truck(S, x, y) { const m = new Mesh(); truckMesh(m); const M = mat(x, 0, y); for (let i = 0; i < m.p.length; i += 3) { const px = m.p[i], py = m.p[i + 1], pz = m.p[i + 2]; S.p.push(px * M[0] + pz * M[8] + M[12], py + M[13], px * M[2] + pz * M[10] + M[14]); } S.n.push(...m.n); S.c.push(...m.c); }
  function along(pth, u, turn) { const [x, y] = pointAt(pth, u), [x2, y2] = pointAt(pth, Math.min(.9999, u + .003)); const ry = Math.atan2(-(y2 - y), x2 - x); return mat(x, 0, y, 1, 1, 1, turn ? ry : 0); }
  const segLen = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1], q[2] - p[i][2]), 0);
  function pointAt(p, u) { const L = segLen(p); let d = u * L; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d <= l || i === p.length - 2) { const k = l ? Math.min(1, d / l) : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } d -= l; } return p[0]; }
  const pathExt = p => { const xs = p.map(q => q[0]), ys = p.map(q => q[1]), zs = p.map(q => q[2]); return [[Math.min(...xs), Math.min(...zs), Math.min(...ys)], [Math.max(...xs), Math.max(...zs) + .3, Math.max(...ys)]]; };
  function bbox(all, dyn) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], acc = (x, y, z) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); };
    all.forEach(S => { for (let i = 0; i < S.p.length; i += 3) acc(S.p[i], S.p[i + 1], S.p[i + 2]); }); dyn.forEach(d => (d.ext || []).forEach(q => acc(...q))); return b; }

  /* ---------- camera: a 2D view box in diorama space (shared by both screens) ---------- */
  function contentRect(Wd) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const M of Wd.all) { const p = M.p;
    for (let i = 0; i < p.length; i += 3) { const a = (p[i] - p[i + 2]) * C30 * U, b = ((p[i] + p[i + 2]) * .5 - p[i + 1]) * U; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } }
    return [x0, y0, x1 - x0, y1 - y0]; }
  const fitTo = (r, ar, pad = .04) => { let [x, y, w, h] = r; x -= w * pad; y -= h * pad; w *= 1 + 2 * pad; h *= 1 + 2 * pad; if (w / h > ar) { const nh = w / ar; y -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x -= (nw - w) / 2; w = nw; } return [x, y, w, h]; };
  const zoneRect = (z, k = 1) => { const [x, y, zz] = z.at, [a, b] = P2(x, y, zz), r = z.r * k * U; return [a - r * C30 * 1.15, b - r * .62, r * C30 * 2.3, r * 1.24]; };

  /* ---------- mount ---------- */
  function mount(root, opt = {}) {
    const cvs = [...root.querySelectorAll('canvas.igc-cv')], ovs = [...root.querySelectorAll('svg.igc-ov')]; if (cvs.length !== 2) return null;
    let R; try { R = cvs.map(c => new Renderer(c, { shadow: 2048 })); } catch (e) { return null; }
    PROG = {}; const worlds = [plant(0), plant(1)];
    /* three ways to show the six points (design options):
       A  one point at a time: the active point keeps its colour and moves; the rest of the plant is quiet grey and still
       B  six close-ups: only the active point's equipment is shown, on a faded ground
       C  the full plant, everything moving, slower and with fewer lines */
    const ST = { mode: opt.mode || 'A' }, I = mat(0, 0, 0), T0 = 2.5;
    worlds.forEach(w => w.dyn.forEach(d => { const a0 = d.at; d.at = t => {
      const act = step >= 0 ? ZONES[step].k : null, z = d.zone, mine = z && z === act, md = ST.mode;
      let dim = 0, tt = t, show = true;
      if (md === 'A') { if (act) { if (!z) dim = .55; else if (!mine) { dim = .78; tt = T0; if (d.kind === 'flow') show = false; } } else { tt = T0; if (d.kind === 'flow') show = false; } }
      else if (md === 'B') { if (!z) dim = .82; else if (!mine) show = false; }
      else { tt = t * .6; if (act && d.kind === 'flow' && !mine) show = false; }
      if (!show) return Z; const r = a0 ? a0(tt) : I; if (r === Z) return Z; return dim ? { m: r, dim } : r; }; })); worlds.forEach((w, i) => { R[i].add(w); R[i].bg = [.97, .975, .985]; });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const full = contentRect(worlds[0]); let ar = 1.5, vb = null, goal = null, step = -1, raf = 0, t0 = performance.now(), visible = true, pan = 0, drag = null;
    // layout size, not the on-screen box: the screens are tilted in 3D, which would skew a bounding-box ratio
    const aspect = () => cvs[0].clientWidth / Math.max(1, cvs[0].clientHeight) || 1.5;
    const fullView = () => fitTo(full, ar);
    const target = () => { const base = step < 0 ? fullView() : fitTo(zoneRect(ZONES[step], ST.mode === 'B' ? .8 : 1), ar, 0); const F = fullView(), w = base[2]; let x = base[0] + pan;
      x = Math.max(F[0], Math.min(F[0] + F[2] - w, x)); return [x, base[1], base[2], base[3]]; };
    const pin = () => ovs.forEach(o => { o.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' ')); const g = o.querySelector('.igc-pin'); if (!g) return;
      if (step < 0) { g.style.opacity = 0; return; } const z = ZONES[step], [a, b] = P2(z.at[0], z.at[1], z.at[2] + 2.6), s = vb[2] / 900; g.style.opacity = 1; g.setAttribute('transform', `translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s.toFixed(3)})`); g.querySelector('text').textContent = String(step + 1).padStart(2, '0'); });
    const frame = now => { raf = 0; const t = reduce ? 4 : (now - t0) / 1000;
      ar = aspect(); goal = target(); if (!vb) vb = goal.slice(); const k = reduce || drag ? 1 : .09; let moving = false;
      vb = vb.map((v, i) => { const n = v + (goal[i] - v) * k; if (Math.abs(goal[i] - n) > .3) moving = true; return n; });
      if (step >= 0 && !reduce) { const kz = ZONES[step].k, p = Math.min(1, (now - opened) / 1600); PROG[kz] = 1 - Math.pow(1 - p, 3); }
      R.forEach(r => { r.setView(vb); r.draw(t); }); pin();
      if (visible && (!reduce || moving)) raf = requestAnimationFrame(frame); };
    let opened = 0; const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    function go(i) { if (i === step) return; step = i; pan = 0; opened = performance.now(); if (i >= 0) PROG[ZONES[i].k] = reduce ? 1 : 0; root.dataset.step = i; opt.onStep && opt.onStep(i); kick(); }
    // drag or horizontal scroll pans both screens together, never past the plant's edges
    const onDown = e => { drag = { x: e.clientX, p: pan, w: e.currentTarget.getBoundingClientRect().width }; e.currentTarget.setPointerCapture(e.pointerId); root.classList.add('igc-drag'); };
    const onMove = e => { if (!drag) return; pan = drag.p - (e.clientX - drag.x) / drag.w * vb[2]; kick(); };
    const onUp = () => { if (!drag) return; drag = null; root.classList.remove('igc-drag'); const g = target(); pan = g[0] - (step < 0 ? fullView() : fitTo(zoneRect(ZONES[step], ST.mode === 'B' ? .8 : 1), ar, 0))[0]; kick(); };
    const onWheel = e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); pan += e.deltaX / cvs[0].clientWidth * vb[2]; const g = target(); pan = g[0] - (step < 0 ? fullView() : fitTo(zoneRect(ZONES[step], ST.mode === 'B' ? .8 : 1), ar, 0))[0]; kick(); };
    cvs.forEach(c => { c.addEventListener('pointerdown', onDown); c.addEventListener('pointermove', onMove); c.addEventListener('pointerup', onUp); c.addEventListener('pointercancel', onUp); c.addEventListener('wheel', onWheel, { passive: false }); });
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }) : null; io && io.observe(root);
    const onResize = () => kick(); addEventListener('resize', onResize);
    kick();
    return { go, setMode(m) { ST.mode = m; if (m === 'B' && step < 0) go(0); else { if (step >= 0) { opened = performance.now(); PROG[ZONES[step].k] = reduce ? 1 : 0; } kick(); } }, get step() { return step; }, fit() { pan = 0; go(ST.mode === 'B' ? 0 : -1); }, destroy() { if (raf) cancelAnimationFrame(raf); io && io.disconnect(); removeEventListener('resize', onResize); } };
  }
  /* ---------- central sweep (Dec 2026 direction): one framed plant between the Before and After columns ----------
     The Before plant is drawn underneath and the After plant on top of it, in the same camera. A ScaleIQ line sweeps
     across: everything on its right is already inside ScaleIQ. All six points stay visible together as floating glass
     tags on their equipment; each tag reads its Before line until the sweep reaches it, then its After line.
     Visitors can drag the line; it resumes on its own after a pause. Reduced motion: the line rests at the centre. */
  // where each glass tag floats, as a share of the frame (left, top): in the open space round the plant, near its equipment
  const TAGPOS = { capital: [.02, .2], infra: [.3, .05], delivery: [.62, .05], reach: [.8, .5], know: [.62, .8], talent: [.12, .78] };
  function mountSweep(root, opt = {}) {
    const cA = root.querySelector('.igs-cv-a'), cB = root.querySelector('.igs-cv-b'), view = root.matches('.igs-view') ? root : root.querySelector('.igs-view'); if (!cA || !cB) return null;
    let R; try { R = [new Renderer(cA, { shadow: 2048 }), new Renderer(cB, { shadow: 2048 })]; } catch (e) { return null; }
    PROG = {}; const worlds = [plant(0), plant(1)], I0 = mat(0, 0, 0);
    worlds.forEach((w, i) => { w.dyn.forEach(d => { if (!d.at) d.at = () => I0; }); R[i].add(w); R[i].bg = [1, 1, 1]; });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, full = contentRect(worlds[0]);
    const tags = ZONES.map(z => ({ z, el: root.querySelector(`.igs-tag[data-k="${z.k}"]`), ln: root.querySelector(`.igs-lead[data-k="${z.k}"]`), on: null }));
    const line = root.querySelector('.igs-line'), lead = root.querySelector('.igs-leads'), handle = root.querySelector('.igs-handle');
    let split = reduce ? .5 : .98, dir = -1, hold = 0, drag = false, idle = 0, raf = 0, visible = true, last = performance.now(), t0 = last, vb;
    const place = () => { const w = view.clientWidth, h = view.clientHeight; vb = fitTo(full, w / Math.max(1, h), .02);
      lead.setAttribute('viewBox', `0 0 ${w} ${h}`);
      tags.forEach(T => { const [a, b] = P2(T.z.at[0], T.z.at[1], T.z.at[2] + 1.2), x = (a - vb[0]) / vb[2] * w, y = (b - vb[1]) / vb[3] * h, o = TAGPOS[T.z.k];
        T.x = x / w; const tw = T.el.offsetWidth, th = T.el.offsetHeight, tx = Math.max(8, Math.min(w - tw - 8, o[0] * w)), ty = Math.max(8, Math.min(h - th - 8, o[1] * h));
        T.el.style.transform = `translate(${tx.toFixed(0)}px, ${ty.toFixed(0)}px)`;
        const ex = Math.max(tx + 10, Math.min(tx + tw - 10, x)), ey = y < ty ? ty : y > ty + th ? ty + th : ty + th / 2, ex2 = y >= ty && y <= ty + th ? (x < tx ? tx : tx + tw) : ex;
        T.ln.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)} L${ex2.toFixed(1)} ${ey.toFixed(1)}`); T.ln.nextElementSibling && T.ln.nextElementSibling.setAttribute('cx', x.toFixed(1)), T.ln.nextElementSibling && T.ln.nextElementSibling.setAttribute('cy', y.toFixed(1)); }); };
    const apply = () => { const p = (split * 100).toFixed(2); cB.style.clipPath = `inset(0 0 0 ${p}%)`; line.style.left = p + '%'; handle && (handle.style.transform = `translateX(${(-split * 100).toFixed(1)}%)`); line.setAttribute('aria-valuenow', Math.round((1 - split) * 100));
      tags.forEach(T => { const on = T.x > split; if (on !== T.on) { T.on = on; T.el.classList.toggle('is-after', on); T.ln.classList.toggle('is-after', on); opt.onZone && opt.onZone(T.z.k, on); } }); };
    const frame = now => { raf = 0; const dt = Math.min(.25, (now - last) / 1000); last = now;
      if (!reduce && !drag && now > idle) { if (hold > 0) hold -= dt; else { split += dir * dt / 9; if (split <= .02 || split >= .98) { split = Math.max(.02, Math.min(.98, split)); dir *= -1; hold = 2.6; } } }
      vb || place(); R.forEach(r => { r.setView(vb); r.draw(reduce ? 4 : (now - t0) / 1000); }); apply();
      if (visible && !reduce) raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const at = e => { const r = view.getBoundingClientRect(); return Math.max(.02, Math.min(.98, (e.clientX - r.left) / r.width)); };
    const down = e => { drag = true; split = at(e); view.setPointerCapture(e.pointerId); root.classList.add('igs-drag'); kick(); };
    const move = e => { if (!drag) return; split = at(e); kick(); };
    const up = () => { if (!drag) return; drag = false; idle = performance.now() + 4000; root.classList.remove('igs-drag'); kick(); };
    view.addEventListener('pointerdown', down); view.addEventListener('pointermove', move); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    line.addEventListener('keydown', e => { const k = e.key === 'ArrowLeft' ? -.05 : e.key === 'ArrowRight' ? .05 : 0; if (!k) return; e.preventDefault(); split = Math.max(.02, Math.min(.98, split + k)); idle = performance.now() + 6000; kick(); });
    const ro = new ResizeObserver(() => { vb = null; kick(); }); ro.observe(view);
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); kick(); } }) : null; io && io.observe(root);
    kick();
    return { destroy() { if (raf) cancelAnimationFrame(raf); ro.disconnect(); io && io.disconnect(); } };
  }
  /* ---------- pair (Dec 2026, chosen direction): content in the middle, the Before plant on the left, the After plant on the right ----------
     Each side shows the whole plant with every point's equipment working; all six points float on it as glass tags,
     three above the plant and three below, each tied to its equipment by a leader line. highlight(k) lights one point on both sides. */
  const PAIRPOS = { capital: [.03, .035], infra: [.355, .035], delivery: [.68, .035], talent: [.03, .815], know: [.355, .815], reach: [.68, .815] };
  function mountPair(root, opt = {}) {
    const sides = ['a', 'b'].map((s, i) => { const view = root.querySelector(`.igp-${s} .igp-view`), cv = view && view.querySelector('canvas'); return { view, cv, i }; });
    if (sides.some(s => !s.cv)) return null;
    let R; try { R = sides.map(s => new Renderer(s.cv, { shadow: 2048 })); } catch (e) { return null; }
    PROG = {}; const worlds = [plant(0), plant(1)], I0 = mat(0, 0, 0);
    worlds.forEach((w, i) => { w.dyn.forEach(d => { if (!d.at) d.at = () => I0; }); R[i].add(w); R[i].bg = [1, 1, 1]; });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, full = contentRect(worlds[0]);
    sides.forEach(S => { S.tags = ZONES.map(z => ({ z, el: S.view.querySelector(`.igp-tag[data-k="${z.k}"]`), ln: S.view.querySelector(`.igp-lead[data-k="${z.k}"]`) })); S.svg = S.view.querySelector('.igp-leads'); });
    let raf = 0, visible = true, t0 = performance.now(), placed = false;
    const place = () => sides.forEach(S => { const w = S.view.clientWidth, h = S.view.clientHeight;
      // the plant sits in the middle band of the frame; the tags use the space above and below it
      S.vb = fitTo(full, w / Math.max(1, h * .56), .02); const k = S.vb[3] / .56; S.vb = [S.vb[0], S.vb[1] - (k - S.vb[3]) / 2 - k * .02, S.vb[2], k];
      S.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      S.tags.forEach(T => { const [a, b] = P2(T.z.at[0], T.z.at[1], T.z.at[2] + 1), x = (a - S.vb[0]) / S.vb[2] * w, y = (b - S.vb[1]) / S.vb[3] * h, o = PAIRPOS[T.z.k];
        const tw = T.el.offsetWidth, th = T.el.offsetHeight, tx = Math.max(6, Math.min(w - tw - 6, o[0] * w)), ty = Math.max(6, Math.min(h - th - 6, o[1] * h));
        T.el.style.transform = `translate(${tx.toFixed(0)}px, ${ty.toFixed(0)}px)`;
        const ex = Math.max(tx + 12, Math.min(tx + tw - 12, x)), ey = y < ty ? ty : ty + th;
        T.ln.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`); const dot = T.ln.nextElementSibling; dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); }); });
    const frame = now => { raf = 0; if (!placed) { place(); placed = true; }
      R.forEach((r, i) => { r.setView(sides[i].vb); r.draw(reduce ? 4 : (now - t0) / 1000); });
      if (visible && !reduce) raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(() => { placed = false; kick(); }); sides.forEach(S => ro.observe(S.view));
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible) kick(); }) : null; io && sides.forEach(S => io.observe(S.view));
    kick();
    return { highlight(k) { sides.forEach(S => S.tags.forEach(T => { const on = T.z.k === k; T.el.classList.toggle('is-hi', on); T.ln.classList.toggle('is-hi', on); T.el.classList.toggle('is-lo', !!k && !on); })); },
      destroy() { if (raf) cancelAnimationFrame(raf); ro.disconnect(); io && io.disconnect(); } };
  }
  /* ---------- cinematic screens (Dec 2026 exploration) ----------
     Each frame is filled edge to edge: the company's site stands in open land that runs past the frame and fades into
     navy dusk. Before: the site alone; roads stop at its gate, the land around is empty, the camera slowly pushes in.
     After: the same site as one part of the ScaleIQ landscape; group companies across the land, roads with trucks
     between them, gold network lines into the shared hub; the camera pulls back to reveal the network, then returns. */
  const FOG = '#0E1F33', LAND = '#33475E', LAND2 = '#33475E';
  const SITES = [ // group companies around the plant (After only): [x, y, kind]
    [-16, 1, 'columns'], [50, -11, 'tanks'], [52, 30, 'campus'], [-5, 38, 'power']];
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.slice(0, 3).map((v, i) => Math.round((v + (B[i] - v) * k) * 255).toString(16).padStart(2, '0')).join(''); };
  function cineWorld(after) {
    const P = plant(after), I0 = mat(0, 0, 0), items = P.dyn.map(d => (d.at || (d.at = () => I0), d)), all = P.all.slice();
    const add = (build, dim = 0, at) => { const m = new Mesh(); build(m); all.push(m); items.push({ mesh: m, at: at || (() => dim ? { m: I0, dim } : I0) }); return m; };
    const D = (build, at, ext, kind) => { const m = new Mesh(); build(m); items.push({ mesh: m, at, ext, kind }); };
    const C0 = [21, 14], dist = (x, y) => Math.hypot(x - C0[0], (y - C0[1]) * 1.2);
    // land: small cells, each one fading towards navy with distance (the fog), slightly checked like survey plots
    add(m => { const S = 6; for (let x = -150; x < 192; x += S) for (let y = -138; y < 168; y += S) {
      if (x >= -.4 && x + S <= 42.4 && y >= -.4 && y + S <= 28.4) continue;
      const k = Math.min(1, Math.max(0, (dist(x + 2, y + 2) - 20) / 70)), c = mix(((x / S + y / S) & 1) ? LAND : LAND2, FOG, k * k * (3 - 2 * k));
      box(m, x, y, -.36, S, S, .3, c); } });
    // nearer the site the land is cut finer so the fog fades smoothly; the 6-unit cells are far away and already in fog
    if (!after) {
      // the road out stops a little way past the gate; power line ends with it; empty fenced plots nobody shares
      add(m => { box(m, 42, 24.2, -.05, 10, 2.6, .035, K.lane); box(m, 51.6, 23.8, 0, .3, 3.4, .9, K.amber); box(m, -9, 24.2, -.05, 9, 2.6, .035, K.lane); box(m, -9.4, 23.8, 0, .3, 3.4, .9, K.amber);
        for (let i = 0; i < 4; i++) { const x = 44 + i * 2.4; tube(m, [x, 28, 0], [x, 28, 3.2], .08, K.steelD, 5); tube(m, [x - .5, 28, 3], [x + .5, 28, 3], .05, K.steelD, 4); } });
      SITES.forEach(([x, y]) => add(m => { fence(m, x, y, x + 9, y); fence(m, x + 9, y, x + 9, y + 8); fence(m, x, y + 8, x + 9, y + 8); fence(m, x, y, x, y + 8); box(m, x, y, -.05, 9, 8, .035, "#4C607A"); }, Math.min(.7, dist(x, y) / 90)));
    } else {
      const hub = [19.3, 15, 4.2];
      SITES.forEach(([x, y, kind], si) => {
        const dim = Math.min(.45, dist(x, y) / 120);
        add(m => { box(m, x - 1, y - 1, -.12, 11, 10, .1, K.conc); fence(m, x - 1, y + 9, x + 10, y + 9);
          if (kind === 'columns') { for (let i = 0; i < 3; i++) { cyl(m, x + 2 + i * 2.6, y + 3, 0, .8, 7 + i * 1.5, K.white, 12); for (let z = 2; z < 7 + i; z += 2) cyl(m, x + 2 + i * 2.6, y + 3, z, .95, .15, K.gold, 12); } building(m, x + 1, y + 6, 6, 2.4, 2, K.white, K.glass); tube(m, [x + 9, y + 1, 0], [x + 9, y + 1, 9], .2, K.steelD, 6); }
          if (kind === 'tanks') { [[2, 2], [6, 2], [2, 6], [6, 6]].forEach(([a, b]) => tank(m, x + a, y + b, 1.6, 2.6)); }
          if (kind === 'campus') { building(m, x, y, 5, 4, 5, K.white, K.glass); building(m, x + 5.6, y + 1, 3.6, 6, 3, K.navy2, K.glass); for (let i = 0; i < 3; i++) box(m, x + 6, y + 1.5 + i * 1.8, 3.1, 2.8, 1.2, .3, K.navy); }
          if (kind === 'power') { cyl(m, x + 3, y + 3, 0, 2.6, 6, K.pale, 14, 0, false); cyl(m, x + 3, y + 3, 6, 2.2, .3, K.steel, 14); building(m, x + 6, y + 1, 3.4, 6, 3, K.white, K.glass); }
          building(m, x + 1, y + 7.4, 3, 1.4, 1.6, K.white, K.glass); }, dim);
        // a road from the plant's front road to each company, with trucks moving along it
        const door = [x + 4.5, y + (y < 14 ? 9.5 : -1.5)], start = [door[0] < 21 ? 2 : 40, 25.5];
        const road = [[start[0], start[1], .02], [start[0], door[1], .02], [door[0], door[1], .02]];
        add(m => { for (let i = 0; i < road.length - 1; i++) { const [a, b] = [road[i], road[i + 1]], x0 = Math.min(a[0], b[0]) - .8, y0 = Math.min(a[1], b[1]) - .8; box(m, x0, y0, -.05, Math.abs(b[0] - a[0]) + 1.6, Math.abs(b[1] - a[1]) + 1.6, .035, K.lane); } }, dim * .6);
        const loop = road.concat(road.slice(0, -1).reverse());
        [0, .5].forEach(o => D(m => truckMesh(m), t => along(loop, (t * .03 + o + si * .17) % 1, true), [[-30, 0, -20], [80, 2, 60]]));
        // the gold network line from this company into the shared hub, with data moving both ways
        const top = [x + 4, y + 4, 8], pts = Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [top[0] + (hub[0] - top[0]) * u, top[1] + (hub[1] - top[1]) * u, top[2] + (hub[2] - top[2]) * u + Math.sin(u * Math.PI) * 6]; });
        D(m => { for (let i = 0; i < 24; i++) tube(m, pts[i], pts[i + 1], .06, K.gold, 5, .8); }, () => I0, [[-30, 0, -20], [80, 14, 60]]);
        [0, .5].forEach(o => D(m => box(m, -.18, -.18, -.18, .36, .36, .36, K.gold, 1), t => { const q = pointAt(si & 1 ? pts : pts.slice().reverse(), (t * .12 + o) % 1); return mat(q[0], q[2], q[1]); }, [[-30, 0, -20], [80, 14, 60]]));
      });
    }
    return { mesh: new Mesh(), dyn: items, all, bb: bbox([P.all[0]].concat(P.all.slice(1)), []) };
  }
  const CINEPOS = { tall: { capital: [.03, .03], infra: [.355, .03], delivery: [.68, .03], talent: [.03, .84], know: [.355, .84], reach: [.68, .84] },
    wide: { capital: [.02, .04], infra: [.215, .04], delivery: [.41, .04], talent: [.02, .82], know: [.215, .82], reach: [.41, .82] } };
  function mountCine(view, after, opt = {}) {
    const cv = view.querySelector('canvas'); let R; try { R = new Renderer(cv, { shadow: 2048 }); } catch (e) { return null; }
    PROG = {}; const W0 = cineWorld(after), RW = R.add(W0); R.bg = hex(FOG).slice(0, 3);
    // shadows stay sharp on the site (light box from the plant), but the camera's depth range covers the whole land
    RW.bb = [-150, -2, -138, 192, 40, 168];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, plantRect = contentRect({ all: plant(0).all.slice(0, 1).concat([]) });
    const tags = ZONES.map(z => ({ z, el: view.querySelector(`.cn-tag[data-k="${z.k}"]`), ln: view.querySelector(`.cn-lead[data-k="${z.k}"]`) })), svg = view.querySelector('.cn-leads');
    let raf = 0, visible = true, t0 = performance.now(), base = null;
    // the camera: Before pushes in on the lone site; After pulls back to show the network, then returns (ping-pong, eased)
    const zoomAt = t => { if (reduce) return after ? 1.55 : .92; const per = 18, u = (t % per) / per, k = u < .5 ? u * 2 : 2 - u * 2, e = k * k * (3 - 2 * k);
      return after ? 1.3 + e * .8 : 1.04 - e * .18; };
    const frame = now => { raf = 0; const w = view.clientWidth, h = view.clientHeight, ar = w / Math.max(1, h), t = (now - t0) / 1000;
      if (!base || base.ar !== ar) { base = { r: fitTo(plantRect, ar, .08), ar }; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); }
      const z = zoomAt(t), [bx, by, bw, bh] = base.r, cx = bx + bw / 2, cy = by + bh / 2 + bh * .04, vb = [cx - bw * z / 2, cy - bh * z / 2, bw * z, bh * z];
      R.setView(vb); R.draw(reduce ? 4 : t);
      const pos = CINEPOS[ar > 1.25 ? 'wide' : 'tall'];
      tags.forEach(T => { const [a, b] = P2(T.z.at[0], T.z.at[1], T.z.at[2] + 1), x = (a - vb[0]) / vb[2] * w, y = (b - vb[1]) / vb[3] * h, o = pos[T.z.k], tw = T.el.offsetWidth, th = T.el.offsetHeight;
        let fx = o[0]; if (ar > 1.25 && after) fx = o[0] + .39;   // wide After screen: the same tag block, on the right-hand side
        const tx = Math.max(6, Math.min(w - tw - 6, fx * w)), ty = Math.max(6, Math.min(h - th - 6, o[1] * h));
        T.el.style.transform = `translate(${tx.toFixed(0)}px, ${ty.toFixed(0)}px)`;
        const ex = Math.max(tx + 12, Math.min(tx + tw - 12, x)), ey = y < ty ? ty : ty + th;
        T.ln.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`); const d = T.ln.nextElementSibling; d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); });
      if (visible && !reduce) raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const ro = new ResizeObserver(() => { base = null; kick(); }); ro.observe(view);
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }) : null; io && io.observe(view);
    kick();
    return { highlight(k) { tags.forEach(T => { const on = T.z.k === k; T.el.classList.toggle('is-hi', on); T.ln.classList.toggle('is-hi', on); T.el.classList.toggle('is-lo', !!k && !on); }); },
      destroy() { if (raf) cancelAnimationFrame(raf); ro.disconnect(); io && io.disconnect(); } };
  }
  window.IGCMP = { mount, mountSweep, mountPair, mountCine, zones: ZONES.map(z => z.k) };
  // building blocks shared with the Impact & Growth page (growth-page.js)
  window.IGCMP.lib = { K, box, cyl, cone, tube, tank, building, fence, person, desk, truckMesh, mat, pointAt, P2, fitTo, mix, FOG };
})();
