/* Technical schematics (V2): line drawings that draw themselves in, then carry slow data pulses.
   Used at the top of Case Studies & Blogs, Whom We Serve and Our Services, and for each service on Our Services.
   Everything is plain SVG + CSS (redesign.css, "Schematics"): drawn lines use pathLength=1 so one keyframe draws any shape;
   motion runs only while the drawing is on screen (.run) and is replaced by the finished still under reduced motion. */
const SXSCH = (() => {
  // ---- primitives (all paths, so every element can be drawn in) ----
  const n = v => Math.round(v * 10) / 10;
  const rr = (x, y, w, h, r = 8) => `M${n(x + r)} ${n(y)}H${n(x + w - r)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}V${n(y + h - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}H${n(x + r)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}V${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z`;
  const ci = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  let T = 0, CAP = 1.1;   // running delay, so a drawing builds in reading order
  const at = d => (d == null ? (T = Math.min(T + .035, CAP)) : d);   // drawings finish within ~2.5 s
  // drawn line · fade-in fill · flowing data line · travelling pulse
  const D = (d, o = {}) => `<path class="d${o.g ? ' g' : ''}${o.w ? ' w' : ''}" pathLength="1" d="${d}" style="--d:${at(o.t).toFixed(2)}s${o.sw ? `;stroke-width:${o.sw}` : ''}${o.dur ? `;--dur:${o.dur}s` : ''}"/>`;
  const Fi = (d, cls = '', t) => `<path class="fi ${cls}" d="${d}" style="--d:${at(t).toFixed(2)}s"/>`;
  const Fl = (d, t) => `<path class="fl" pathLength="1" d="${d}" style="--d:${(t == null ? T : t).toFixed(2)}s"/>`;
  const Pu = (d, t, dur = 4.8) => `<path class="pu" pathLength="1" d="${d}" style="--d:${t.toFixed(2)}s;--u:${dur}s"/>`;
  const wrap = (vb, body, label, cls = '') => `<div class="sch ${cls}" data-sch><svg viewBox="${vb}" role="img" aria-label="${label}" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg></div>`;

  // ---- small pictograms (x, y = base centre) ----
  const column = (x, y, h, w = 22) => D(rr(x - w / 2, y - h, w, h, w / 2)) + D(`M${x - w / 2} ${y - h * .66}H${x + w / 2}M${x - w / 2} ${y - h * .33}H${x + w / 2}`) + D(`M${x} ${y - h}V${y - h - 18}`, { g: 1 });
  const tank = (x, y, r = 30, h = 34) => D(`M${x - r} ${y}V${y - h}Q${x} ${y - h - 12} ${x + r} ${y - h}V${y}`) + D(`M${x - r} ${y - h * .5}H${x + r}`);
  const pumpjack = (x, y, s = 1) => D(`M${x - 40 * s} ${y}H${x + 46 * s}M${x - 14 * s} ${y}L${x} ${y - 44 * s}L${x + 14 * s} ${y}`) + D(`M${x - 44 * s} ${y - 50 * s}L${x + 40 * s} ${y - 40 * s}M${x - 44 * s} ${y - 50 * s}q-12 4 -8 22`) + D(`M${x + 30 * s} ${y}V${y - 16 * s}H${x + 44 * s}V${y}`);
  const derrick = (x, y, h = 120, w = 44) => D(`M${x - w / 2} ${y}L${x - 5} ${y - h}H${x + 5}L${x + w / 2} ${y}M${x - w * .38} ${y - h * .25}H${x + w * .38}M${x - w * .26} ${y - h * .55}H${x + w * .26}M${x - w / 2} ${y}L${x + w * .38} ${y - h * .25}L${x - w * .26} ${y - h * .55}`) + D(`M${x} ${y - h}V${y - h - 14}`, { g: 1 });
  const turbine = (x, y, h = 120) => D(`M${x - 3} ${y}L${x - 1.5} ${y - h}H${x + 1.5}L${x + 3} ${y}`) + `<g class="rot" style="transform-origin:${x}px ${y - h}px">${D(`M${x} ${y - h}L${x} ${y - h - 46}M${x} ${y - h}L${x + 40} ${y - h + 23}M${x} ${y - h}L${x - 40} ${y - h + 23}`, { w: 1 })}</g>`;
  const pylon = (x, y, h = 120) => D(`M${x - 20} ${y}L${x} ${y - h}L${x + 20} ${y}M${x - 30} ${y - h * .72}H${x + 30}M${x - 22} ${y - h * .5}H${x + 22}M${x - 14} ${y - h * .5}L${x + 10} ${y - h * .2}M${x + 14} ${y - h * .5}L${x - 10} ${y - h * .2}`);
  const solar = (x, y, w = 70) => D(`M${x} ${y}L${x + 14} ${y - 26}H${x + w + 14}L${x + w} ${y}Z`) + D(`M${x + w * .33 + 5} ${y - 26}L${x + w * .33 - 4} ${y}M${x + w * .66 + 9} ${y - 26}L${x + w * .66} ${y}M${x + 7} ${y - 13}H${x + w + 7}`);
  const screen = (x, y, w, h, bars) => D(rr(x, y, w, h, 8)) + D(`M${x + 12} ${y + 16}H${x + w * .45}`) + (bars ? bars.map((v, i) => { const bw = (w - 30) / bars.length, bx = x + 15 + i * bw, bh = v * (h - 40); return Fi(rr(bx + bw * .2, y + h - 12 - bh, bw * .6, bh, 2), i === bars.length - 1 ? 'gold' : 'soft'); }).join('') : '');
  const person = (x, y, s = 1, gold) => D(ci(x, y - 40 * s, 10 * s), { g: gold }) + D(`M${x - 18 * s} ${y}Q${x - 18 * s} ${y - 26 * s} ${x} ${y - 26 * s}Q${x + 18 * s} ${y - 26 * s} ${x + 18 * s} ${y}`, { g: gold });
  const cyl = (x, y, w = 50, h = 40) => D(`M${x - w / 2} ${y - h}V${y}Q${x} ${y + 12} ${x + w / 2} ${y}V${y - h}`) + D(`M${x - w / 2} ${y - h}Q${x} ${y - h + 12} ${x + w / 2} ${y - h}Q${x} ${y - h - 12} ${x - w / 2} ${y - h}`) + D(`M${x - w / 2} ${y - h / 2}Q${x} ${y - h / 2 + 12} ${x + w / 2} ${y - h / 2}`);
  const node = (x, y, r = 6, gold) => Fi(ci(x, y, r), gold ? 'gold' : 'dot');

  /* ---------- top-of-page drawings ---------- */
  // Case Studies & Blogs: field infrastructure on the left, the digital record of it on the right, linked beneath the heading
  function resources() {
    T = 0; let b = '';
    b += D('M16 236H1424', { sw: 1 });
    b += derrick(54, 236, 128) + pumpjack(140, 236, 1) + tank(222, 236, 24, 30) + column(272, 236, 116, 20) + column(300, 236, 88, 16);
    const R = 1132;
    b += screen(R, 74, 150, 104, [.35, .5, .42, .7]) + screen(R + 166, 52, 120, 84) + D(`M${R + 178} 112q20 -22 38 -8t36 -14t34 -4`, { g: 1 }) + D(rr(R + 166, 150, 120, 62, 8)) + D(`M${R + 180} 172H${R + 250}M${R + 180} 190H${R + 230}`);
    // field data runs along the ground to the reports on the right
    const drops = ['M54 108V236', 'M272 102V236'], rise = [`M${R + 75} 236V178`, `M${R + 226} 236V212`];
    b += [...drops, ...rise].map(d => Fl(d, 1)).join('') + Fl('M60 236H1380', 1.1);
    b += Pu('M54 108V236H1207V178', 1.8, 7) + Pu('M272 102V236H1358V212', 4.6, 7);
    return wrap('0 0 1440 250', b, 'Line drawing: oil and gas field equipment on the left whose data runs along the ground line to dashboards and reports on the right', 'sch-wide');
  }
  // Whom We Serve: the energy value chain, from the well to the grid, with the digital layer above it
  function serve() {
    T = 0; let b = '';
    b += D('M24 360H616', { sw: 1 });
    b += derrick(70, 360, 120) + pumpjack(150, 360, .9);
    b += D('M190 352H262M190 344H262') + D(rr(218, 336, 14, 24, 3)); // pipeline
    b += tank(300, 360, 26, 30) + column(352, 360, 112, 20) + column(382, 360, 84, 16);
    b += pylon(440, 360, 112) + D('M410 280Q470 300 540 270', { sw: 1 }) + turbine(540, 360, 108) + solar(560, 360, 46);
    const layer = [[70, 160], [190, 120], [330, 150], [450, 120], [560, 160]];
    b += D(rr(40, 70, 560, 60, 14)) + layer.map(([x]) => node(x, 100, 5, x === 330)).join('');
    b += D('M70 100H560', { sw: 1 });
    const ups = [['M70 216V106', 70], ['M190 330V106', 190], ['M352 236V106', 352], ['M440 236V106', 440], ['M540 236V106', 540]];
    b += ups.map(([d]) => Fl(d, 1.4)).join('') + ups.map(([d], i) => Pu(d, 2 + i * .9, 3.6)).join('') + Pu('M70 100H560', 3.1, 5.6);
    return wrap('0 0 640 400', b, 'Line drawing of the energy value chain: a drilling rig and pump jack, pipeline, refinery, transmission tower, wind turbine and solar panels, linked by data lines to one digital layer', 'sch-panel');
  }
  // Our Services: the energy technology stack, from field equipment up to applications and AI
  function services() {
    T = 0; let b = '';
    const L = [[300, 'field'], [222, 'data'], [144, 'platform'], [66, 'ai']];
    L.forEach(([y], i) => { b += D(`M${120 - i * 6} ${y}L320 ${y + 54}L${520 + i * 6} ${y}L320 ${y - 54}Z`, { g: i === 3 }); });
    b += pumpjack(250, 300, .55) + column(330, 300, 52, 12) + tank(398, 300, 18, 18);
    b += cyl(260, 226, 34, 22) + cyl(330, 240, 34, 22) + cyl(392, 222, 34, 22);
    b += D(rr(232, 118, 58, 36, 5)) + D(rr(306, 128, 66, 40, 5)) + D(rr(382, 116, 48, 32, 5));
    const nn = [[268, 62], [300, 44], [300, 80], [340, 62], [372, 46], [372, 80]];
    b += D('M268 62L300 44L340 62L300 80ZM340 62L372 46M340 62L372 80', { g: 1 }) + nn.map(([x, y]) => node(x, y, 4, 1)).join('');
    const ups = ['M200 300V66', 'M320 354V8', 'M440 300V66'];
    b += ups.map(d => Fl(d, 1.6)).join('') + ups.map((d, i) => Pu(d, 2.2 + i * 1.3, 4.4)).join('');
    return wrap('0 0 640 400', b, 'Line drawing of a four-layer technology stack: field equipment, data stores, applications and AI models, with data moving up through the layers', 'sch-panel');
  }

  /* ---------- one drawing per service (Our Services tabs) ---------- */
  const SVC = [
    // Application Development & Management: operator interface over services over data
    () => { let b = screen(150, 30, 340, 120, [.3, .55, .45, .62, .8]) + D('M330 60q24 -16 46 -4t46 -12t46 6', { g: 1 });
      b += [170, 280, 390].map(x => D(rr(x, 200, 80, 50, 8)) + D(`M${x + 14} 218H${x + 60}M${x + 14} 232H${x + 46}`)).join('');
      b += cyl(250, 360, 70, 44) + cyl(390, 360, 70, 44);
      const c = ['M210 150V200', 'M320 150V200', 'M430 150V200', 'M210 250L250 316', 'M320 250L250 316', 'M320 250L390 316', 'M430 250L390 316'];
      return b + c.map(d => Fl(d, 1.3)).join('') + c.map((d, i) => Pu(d, 2 + i * .55, 3.2)).join(''); },
    // AI Enablement: field sensors → data pipeline → model → KPI
    () => { let b = pumpjack(70, 150, .7) + derrick(70, 330, 90, 34) + D(rr(40, 214, 60, 34, 6)) + D('M54 231H86', { g: 1 });
      const cols = [[230, [110, 190, 270]], [320, [80, 160, 240, 320]], [410, [130, 230]]];
      cols.forEach(([x, ys], k) => { if (k) cols[k - 1][1].forEach(y0 => ys.forEach(y1 => { b += D(`M${cols[k - 1][0]} ${y0}L${x} ${y1}`, { sw: .8 }); })); });
      cols.forEach(([x, ys]) => ys.forEach(y => { b += node(x, y, 7, x === 410); }));
      b += D(rr(470, 120, 140, 130, 12), { g: 1 }) + D('M490 214l26 -26 22 14 28 -40 26 12', { g: 1 }) + D('M490 150H560');
      const c = ['M110 128C 170 128, 180 110, 230 110', 'M100 231C 170 231, 180 190, 230 190', 'M110 300C 170 300, 180 270, 230 270', 'M410 130H470', 'M410 230C 440 230, 450 200, 470 200'];
      return b + c.map(d => Fl(d, 1.6)).join('') + c.map((d, i) => Pu(d, 2 + i * .6, 3)).join(''); },
    // Staff Augmentation: specialists joining an existing team
    () => { let b = D(rr(110, 90, 290, 230, 26));
      [[180, 190], [260, 190], [340, 190], [220, 290], [300, 290]].forEach(([x, y]) => { b += person(x, y, 1.1); });
      [[520, 160], [520, 290]].forEach(([x, y]) => { b += person(x, y, 1.2, 1); });
      b += D('M410 205H460M410 205l12 -9M410 205l12 9', { g: 1 }) + D('M410 285H460M410 285l12 -9M410 285l12 9', { g: 1 });
      const c = ['M180 160C 220 120, 300 120, 340 160', 'M220 260C 240 230, 280 230, 300 260', 'M500 120C 450 60, 260 60, 180 140'];
      return b + c.map(d => Fl(d, 1.6)).join('') + c.map((d, i) => Pu(d, 2 + i * .9, 3.6)).join(''); },
    // Product Engineering: build → test → deploy, released into cloud, data center and field
    () => { let b = D(ci(190, 200, 110)) + [[190, 90], [285, 255], [95, 255]].map(([x, y], i) => node(x, y, 12, i === 2)).join('');
      b += D('M232 98l12 -6 -4 13', { g: 1 }) + D('M268 300l-4 13 -10 -9', { g: 1 }) + D('M84 196l-4 -13 12 4', { g: 1 });
      b += D('M470 108q-6 -34 30 -34q10 -26 40 -16q30 -4 34 28q24 6 18 26z') + D(rr(470, 170, 110, 60, 8)) + D('M486 190H560M486 210H540') + D(rr(500, 270, 64, 96, 10)) + D('M516 290H548M516 306H540', { g: 1 });
      const c = ['M300 200C 380 200, 400 110, 470 100', 'M300 200H470', 'M300 200C 380 200, 420 300, 500 316'];
      return b + c.map(d => Fl(d, 1.6)).join('') + c.map((d, i) => Pu(d, 2 + i * .8, 3)).join(''); },
    // Professional Services: one integration hub between plant systems, ERP, products and legacy servers
    () => { let b = D('M320 140L372 170V230L320 260L268 230V170Z', { g: 1 }) + node(320, 200, 9, 1);
      b += column(120, 140, 80, 16) + tank(160, 140, 18, 20) + D(rr(470, 70, 120, 74, 10)) + D('M486 92H560M486 108H540M486 124H520');
      b += D(rr(470, 270, 120, 84, 10)) + D('M470 292H590') + D(rr(70, 280, 100, 80, 8)) + D('M70 306H170M70 332H170') + node(84, 293, 3) + node(84, 319, 3);
      const c = ['M180 120C 230 120, 240 170, 268 180', 'M470 106C 420 106, 400 160, 372 172', 'M470 310C 420 310, 400 240, 372 228', 'M170 320C 220 320, 240 240, 268 226'];
      return b + c.map(d => Fl(d, 1.5)).join('') + c.map((d, i) => Pu(d, 2 + i * .7, 3.2)).join(''); },
    // Technical Consulting: current state → staged roadmap → target state, while production runs on uninterrupted
    () => { let b = D('M60 110L120 160L80 200L150 230L100 130L170 120L130 200') + [[60, 110], [120, 160], [80, 200], [150, 230], [170, 120]].map(([x, y]) => node(x, y, 5)).join('');
      [[470, 110], [540, 110], [470, 180], [540, 180], [470, 250], [540, 250]].forEach(([x, y]) => { b += D(rr(x - 22, y - 18, 44, 36, 6)); });
      b += D('M470 128V162M540 128V162M470 198V232M540 198V232M492 110H518M492 180H518M492 250H518');
      b += D('M190 180C 250 180, 260 120, 320 120S 390 180, 430 180', { g: 1 }) + [[250, 158], [320, 120], [390, 162]].map(([x, y]) => node(x, y, 7, 1)).join('');
      b += D('M40 340H600', { g: 1, sw: 2.4 }) + D('M40 340l0 -10M600 340l0 -10', { g: 1 });
      const c = ['M190 180C 250 180, 260 120, 320 120S 390 180, 430 180', 'M40 340H600'];
      return b + c.map(d => Fl(d, 1.4)).join('') + Pu(c[0], 2.2, 3.4) + Pu(c[1], 1.6, 6); }
  ];
  const SVC_LABEL = ['Diagram: an operator interface built on application services and databases', 'Diagram: field sensors feeding a data pipeline into an AI model that drives a KPI', 'Diagram: two specialists joining an existing engineering team', 'Diagram: a build, test and deploy cycle releasing to cloud, data center and field devices', 'Diagram: one integration hub joining plant systems, ERP, products and legacy servers', 'Diagram: moving from the current system to the target design in stages while production continues uninterrupted'];
  const service = i => { T = 0; return wrap('0 0 640 400', SVC[i](), SVC_LABEL[i], 'sch-panel sch-svc'); };
  const serviceSet = () => `<div class="sch-set">${SVC.map((_, i) => `<div class="sch-slot"${i ? ' hidden' : ''}>${service(i)}</div>`).join('')}</div>`;

  /* ---------- Whom We Serve, "Why teams choose": a refinery in isometric line work, linked to the systems that run it ---------- */
  function why() {
    T = 0;
    const S = 3.3, OX = 250, OY = 262, c30 = .866;
    const P = (x, y, z = 0) => [OX + (x - y) * c30 * S, OY + (x + y) * .5 * S - z * S];
    const pt = p => `${n(p[0])} ${n(p[1])}`;
    const poly = ps => 'M' + ps.map(pt).join('L') + 'Z';
    const line = (...ps) => 'M' + ps.map(pt).join('L');
    const RX = 1.2247 * S, RY = .7071 * S;   // a ground-plane circle seen in isometric view
    const faces = [];   // filled surfaces (also reused for the moving highlight)
    const face = (d, cls) => { faces.push(d); return Fi(d, cls); };
    // isometric box: x0..x1, y0..y1, z0..z1 — the two front faces and the top
    const box = (x0, x1, y0, y1, z0, z1) => {
      const top = poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]);
      const fx = poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]);
      const fy = poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]);
      return face(fx, 'sh') + face(fy, 'mid') + face(top, 'lt') + D(top) + D(line(P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y1, z1))) + D(line(P(x1, y1, z0), P(x1, y1, z1)));
    };
    // vertical cylinder at (x,y), radius r, from z0 to z1, with platform rings
    const cyl = (x, y, r, z0, z1, rings = []) => {
      const b = P(x, y, z0), t = P(x, y, z1), rx = r * RX, ry = r * RY;
      const body = `M${n(b[0] - rx)} ${n(t[1])}V${n(b[1])}A${n(rx)} ${n(ry)} 0 0 0 ${n(b[0] + rx)} ${n(b[1])}V${n(t[1])}A${n(rx)} ${n(ry)} 0 0 1 ${n(b[0] - rx)} ${n(t[1])}Z`;
      const top = `M${n(t[0] - rx)} ${n(t[1])}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0`;
      let o = face(body, 'mid') + face(top, 'lt') + D(`M${n(b[0] - rx)} ${n(t[1])}V${n(b[1])}A${n(rx)} ${n(ry)} 0 0 0 ${n(b[0] + rx)} ${n(b[1])}V${n(t[1])}`) + D(top);
      rings.forEach(z => { const q = P(x, y, z); o += D(`M${n(q[0] - rx * 1.25)} ${n(q[1])}A${n(rx * 1.25)} ${n(ry * 1.25)} 0 0 0 ${n(q[0] + rx * 1.25)} ${n(q[1])}`, { sw: 1.2 }); });
      return o;
    };
    let b = '';
    // site plate and survey grid
    b += face(poly([P(-14, -12), P(96, -12), P(96, 56), P(-14, 56)]), 'gr') + D(poly([P(-14, -12), P(96, -12), P(96, 56), P(-14, 56)]), { sw: 1 });
    for (let x = 0; x <= 90; x += 15) b += `<path class="gl" d="${line(P(x, -12), P(x, 56))}"/>`;
    for (let y = 0; y <= 50; y += 14) b += `<path class="gl" d="${line(P(-14, y), P(96, y))}"/>`;
    // back row: distillation columns and flare
    b += cyl(4, 2, 4.2, 0, 50, [14, 28, 40]) + cyl(16, -2, 3.2, 0, 38, [12, 26]) + cyl(-6, 18, .9, 0, 62);
    // process unit with a smaller unit on top
    b += box(26, 48, 0, 16, 0, 13) + box(32, 42, 4, 12, 13, 20);
    // pipe rack along the site, with supports
    const rack = [[10, 27], [74, 27]];
    for (let x = 12; x <= 72; x += 12) b += D(line(P(x, 25, 0), P(x, 25, 9), P(x, 29, 9), P(x, 29, 0)), { sw: 1.2 });
    b += D(line(P(12, 25, 9), P(72, 25, 9)), { sw: .9 }) + D(line(P(12, 29, 9), P(72, 29, 9)), { sw: .9 });
    const pipeA = line(P(8, 26, 8), P(76, 26, 8)), pipeB = line(P(8, 28, 6), P(76, 28, 6));
    b += D(pipeA, { sw: 2.4 }) + D(pipeB, { sw: 2.4 });
    // storage tanks
    b += cyl(66, 44, 8, 0, 11) + cyl(86, 40, 7, 0, 10);
    // pipes from the columns and the unit into the rack, and from the rack to the tanks
    const feeds = [line(P(4, 2, 18), P(4, 26, 18), P(4, 26, 8), P(8, 26, 8)), line(P(37, 16, 6), P(37, 28, 6)), line(P(66, 28, 6), P(66, 36, 6), P(66, 36, 4)), line(P(76, 26, 8), P(86, 26, 8), P(86, 33, 8))];
    feeds.forEach(d => { b += D(d, { sw: 1.8 }); });
    // sensors on the equipment (small gold squares) and the operations layer they report to
    const sens = [P(4, 2, 50), P(16, -2, 38), P(37, 8, 20), P(66, 44, 11), P(86, 40, 10)];
    sens.forEach(q => { b += Fi(`M${n(q[0] - 3)} ${n(q[1] - 3)}h6v6h-6z`, 'gold'); });
    const L0 = [P(58, -40, 70), P(104, -40, 70), P(104, 4, 70), P(58, 4, 70)];
    b += face(poly(L0), 'pn') + D(poly(L0), { g: 1, sw: 1.4 });
    const nodes = [P(66, -32, 70), P(80, -32, 70), P(94, -30, 70), P(70, -14, 70), P(86, -10, 70), P(98, -6, 70)];
    b += D(line(nodes[0], nodes[1], nodes[2]) + line(nodes[3], nodes[4], nodes[5]) + line(nodes[0], nodes[3]) + line(nodes[1], nodes[4]) + line(nodes[2], nodes[5]), { g: 1, sw: 1 });
    nodes.forEach(q => { b += Fi(`M${n(q[0] - 2.6)} ${n(q[1] - 1.5)}l2.6 -1.5 2.6 1.5 -2.6 1.5z`, 'gold'); });
    // gold links from each sensor up to the operations layer
    const ups = [[0, 0], [1, 1], [2, 4], [3, 5], [4, 5]].map(([s, k]) => { const a = sens[s], z = nodes[k]; return `M${pt(a)}C${n(a[0])} ${n(a[1] - 40)} ${n(z[0])} ${n(z[1] + 50)} ${pt(z)}`; });
    b += ups.map((d, i) => D(d, { g: 1, sw: 1.1, t: 1.25 + i * .08 })).join('');
    // moving light along the pipe rack and the links; a slow highlight across the steelwork
    b += Pu(pipeA, 2.2, 6) + Pu(line(P(76, 28, 6), P(8, 28, 6)), 5.2, 6) + ups.map((d, i) => Pu(d, 3 + i * 1.1, 4.4)).join('');
    const uid = 'wsh' + Math.random().toString(36).slice(2, 7);
    const sheen = `<defs><linearGradient id="${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="640" y2="220"><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-700 0;-700 0;700 0" keyTimes="0;.45;1" dur="9s" repeatCount="indefinite"/></linearGradient></defs>`;
    b += `<g class="sheen" style="fill:url(#${uid})">${faces.map(d => `<path d="${d}"/>`).join('')}</g>`;
    return `<div class="sch sch-light sch-why" data-sch data-replay data-tilt data-fit><svg viewBox="0 0 640 470" preserveAspectRatio="xMinYMin meet" role="img" aria-label="Isometric line drawing of a refinery: distillation columns, a process unit, a pipe rack and storage tanks, with sensors on the equipment linked by gold lines to the operations systems above" focusable="false">${sheen}<g fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</g></svg></div>`;
  }

  /* ---------- Leadership hero: the leadership team at the centre, linked to the parts of the energy industry they've worked in ---------- */
  function leaders(people) {
    T = 0;
    const C0 = [300, 300], RL = 146, RD = 236;
    const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const LP = [210, 330, 30, 150].map(a => [C0[0] + RL * Math.cos(a * Math.PI / 180), C0[1] + RL * Math.sin(a * Math.PI / 180)]);
    // six parts of the energy industry, each a small line pictogram on a white chip
    const DOM = [
      ['Drilling', (x, y) => `M${x - 9} ${y + 11}L${x - 2} ${y - 12}H${x + 2}L${x + 9} ${y + 11}M${x - 6} ${y + 2}H${x + 6}M${x - 4} ${y - 5}H${x + 4}`],
      ['Refining', (x, y) => `M${x - 10} ${y + 11}V${y - 8}a3 3 0 0 1 6 0V${y + 11}M${x - 1} ${y + 11}V${y - 1}a3 3 0 0 1 6 0V${y + 11}M${x + 5} ${y + 11}h6V${y + 3}h-6M${x - 12} ${y + 11}H${x + 12}`],
      ['Pipelines', (x, y) => `M${x - 12} ${y - 3}H${x + 12}M${x - 12} ${y + 4}H${x + 12}M${x - 5} ${y - 6}V${y + 7}M${x + 5} ${y - 6}V${y + 7}`],
      ['Power', (x, y) => `M${x - 7} ${y + 12}L${x} ${y - 12}L${x + 7} ${y + 12}M${x - 10} ${y - 4}H${x + 10}M${x - 7} ${y + 2}H${x + 7}`],
      ['Renewables', (x, y) => `M${x} ${y + 12}V${y - 2}M${x} ${y - 2}L${x} ${y - 13}M${x} ${y - 2}L${x + 10} ${y + 4}M${x} ${y - 2}L${x - 10} ${y + 4}`],
      ['Digital', (x, y) => `M${x - 11} ${y - 8}h22v14h-22zM${x - 4} ${y + 10}h8M${x - 7} ${y + 2}l4 -4 4 3 6 -6`]];
    const DP = DOM.map((_, i) => { const a = (-120 + i * 60) * Math.PI / 180; return [C0[0] + RD * Math.cos(a), C0[1] + RD * Math.sin(a)]; });
    // which industries each leader is linked to (two each, so every part of the ring is reached)
    const REACH = [[5, 0], [1, 2], [2, 3], [4, 5]];
    let b = '';
    b += D(ci(C0[0], C0[1], RD), { sw: 1 }) + D(ci(C0[0], C0[1], RL), { sw: .8 });
    LP.forEach(p => { b += D(`M${n(C0[0])} ${n(C0[1])}L${n(p[0])} ${n(p[1])}`, { g: 1, sw: 1.4, t: .6 }); });
    const links = [];
    REACH.forEach((ds, i) => ds.forEach(d => { const a = LP[i], z = DP[d], m = [(a[0] + z[0]) / 2 + (C0[0] - (a[0] + z[0]) / 2) * -.18, (a[1] + z[1]) / 2 + (C0[1] - (a[1] + z[1]) / 2) * -.18];
      links.push(`M${n(a[0])} ${n(a[1])}Q${n(m[0])} ${n(m[1])} ${n(z[0])} ${n(z[1])}`); }));
    b += links.map((d, i) => D(d, { g: 1, sw: 1.1, t: 1 + i * .06 })).join('') + links.map((d, i) => Pu(d, 2.4 + i * .7, 4.2)).join('');
    DP.forEach(p => { b += Fi(ci(p[0], p[1], 4.5), 'gold'); });
    const pct = v => (v / 6).toFixed(3) + '%';
    const face = (p, x, y, big, up) => `<figure class="ldv-p${big ? ' big' : ''}${up ? ' up' : ''}" style="left:${pct(x)};top:${pct(y)}">${p[2] ? `<img src="${esc(p[2])}" alt="" decoding="async">` : `<i>${esc(p[0].split(' ').map(w => w[0]).slice(0, 2).join(''))}</i>`}<figcaption><b>${esc(p[0])}</b>${big ? `<span>${esc(p[1])}</span>` : ''}</figcaption></figure>`;
    const [f, ...rest] = people;
    const faces = face(f, C0[0], C0[1], 1) + rest.slice(0, 4).map((p, i) => face(p, LP[i][0], LP[i][1])).join('');
    const chips = DOM.map((d, i) => `<span class="ldv-d" style="left:${pct(DP[i][0])};top:${pct(DP[i][1])};--k:${i}">${d[0]}</span>`).join('');
    const label = 'The ScaleIQ leadership team, ' + people.map(p => p[0]).join(', ') + ', linked to the parts of the energy industry they have worked in: ' + DOM.map(d => d[0].toLowerCase()).join(', ');
    return `<div class="ldv sch sch-light" data-sch data-replay role="img" aria-label="${esc(label)}"><svg viewBox="0 0 600 600" aria-hidden="true" focusable="false"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</g></svg>${faces}${chips}<span class="ldv-ring" aria-hidden="true"></span></div>`;
  }

  /* ---------- Leadership hero: one continuous gold path through a career inside energy —
     drilling, refining, pipelines, power, renewables, digital — each stage drawing itself as the path reaches it ---------- */
  function career() {
    T = 0; CAP = 6;
    const PATH = 'M60 140H500A80 80 0 0 1 500 300H100A80 80 0 0 0 100 460H540', LEN = 1782, T0 = .3, DUR = 3.6;
    const reach = s => T0 + s / LEN * DUR;            // when the drawing path reaches distance s
    const at0 = s => { T = reach(s) - .035; };          // the next pictogram starts there
    let b = '';
    // faint guide rails for the three rows
    [140, 300, 460].forEach(y => { b += `<path class="gl" d="M40 ${y + 22}H560"/>`; });
    b += D(PATH, { g: 1, sw: 2.2, t: T0, dur: DUR });
    // stations (pictogram + a gold point on the path)
    const node = (x, y, s) => Fi(ci(x, y, 5.5), 'gold', reach(s) + .1);
    at0(90);  b += derrick(150, 140, 104, 46) + node(150, 140, 90);
    at0(300); b += column(340, 140, 92, 22) + column(368, 140, 66, 16) + tank(410, 140, 22, 26) + node(368, 140, 300);
    at0(771); b += D('M352 288H488M352 274H488', { sw: 2.2 }) + D('M378 268V294M384 268V294M456 268V294M462 268V294') + D('M420 274V254') + D(ci(420, 246, 9)) + D('M411 246H429M420 237V255', { sw: 1.2 }) + node(420, 300, 771);
    at0(991); b += pylon(200, 300, 110) + node(200, 300, 991);
    at0(1432); b += turbine(170, 460, 104) + solar(214, 460, 56) + node(190, 460, 1432);
    at0(1662); b += screen(372, 384, 104, 66, [.35, .55, .42, .74]) + D('M424 450V460M404 460H444') + node(424, 460, 1662);
    // after the path is complete, light keeps travelling along it
    b += Pu(PATH, T0 + DUR + .4, 9);
    CAP = 1.1;
    return wrap('0 0 600 560', b, 'Animation: a single gold path winds through drilling, refining, pipelines, power, renewables and digital technology, the parts of the energy industry the ScaleIQ leadership team has worked in', 'sch-panel sch-career').replace('data-sch>', 'data-sch data-fit data-replay>');
  }

  // text helpers for the labelled panels (fade in at a set time)
  const Tx = (x, y, t, o = {}) => `<text class="tx${o.g ? ' g' : ''}${o.b ? ' b' : ''}" x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" style="--d:${(o.t == null ? T : o.t).toFixed(2)}s${o.s ? `;font-size:${o.s}px` : ''}">${t}</text>`;
  const chip = (cx, cy, label, o = {}) => { const w = Math.round(label.length * 7.2 + 26), h = 32;
    return `<path class="chip${o.g ? ' g' : ''}${o.dim ? ' dim' : ''}" d="${rr(cx - w / 2, cy - h / 2, w, h, 14)}" style="--d:${(o.t || 0).toFixed(2)}s"/>` + Tx(cx, cy + 4.5, label, { t: o.t, g: o.g && !o.dim, s: 12.5 }); };

  /* ---------- Our Companies hero: one shared foundation, companies that keep their own identity on top of it —
     Oges first (with its products), room for the companies that come next ---------- */
  function portfolio(found, products) {
    T = 0; CAP = 5;
    let b = '';
    // the shared foundation, built first
    b += D(rr(50, 420, 500, 82, 12), { g: 1, sw: 1.6, t: .2, dur: 1.4 });
    found.slice(0, 4).forEach((t, i) => { b += Tx(i % 2 ? 420 : 180, i < 2 ? 452 : 480, t, { t: 1.2 + i * .1, s: 11.5 }); });
    // Oges: its own building, its own name, its own products
    b += D(rr(60, 120, 250, 270, 14), { g: 1, sw: 1.8, t: 1.3, dur: 1.2 });
    b += Tx(80, 156, 'Oges', { a: 'start', b: 1, s: 20, t: 2 }) + Tx(80, 176, 'First portfolio company', { a: 'start', s: 11, t: 2.1 });
    products.slice(0, 4).forEach((p, i) => { const x = 78 + (i % 2) * 112, y = 200 + Math.floor(i / 2) * 88;
      b += D(rr(x, y, 102, 74, 10), { sw: 1.2, t: 2.2 + i * .15 }) + D(`M${x + 14} ${y + 52}l14 -12 12 8 16 -18 14 6`, { g: 1, sw: 1.2, t: 2.4 + i * .15 }) + Tx(x + 14, y + 26, p, { a: 'start', s: 12, b: 1, t: 2.4 + i * .15 }); });
    // the companies that come next: same foundation, their own shape, not yet drawn in
    [[338, 226, 92, 164], [452, 196, 92, 194]].forEach(([x, y, w, h], i) => { b += `<path class="sdash" d="${rr(x, y, w, h, 12)}" style="--d:${(2.6 + i * .2).toFixed(2)}s"/>` + D(`M${x + w / 2 - 8} ${y + h / 2}h16M${x + w / 2} ${y + h / 2 - 8}v16`, { sw: 1.2, t: 2.8 + i * .2 }); });
    // what the foundation gives every company, rising into each one
    const ups = ['M120 420V390', 'M185 420V390', 'M250 420V390', 'M384 420V390', 'M498 420V390'];
    b += ups.map((d, i) => D(d, { g: 1, sw: 1.4, t: 1.6 + i * .08 })).join('') + ups.map((d, i) => Pu(`M${d.slice(1).split('V')[0]}V350`.replace(/^/, ''), 3.4 + i * .6, 2.6)).join('');
    CAP = 1.1;
    return wrap('0 0 600 540', b, 'Animation: a shared ScaleIQ foundation, with shared infrastructure, a peer network, business development and engineering standards, supports Oges, the first portfolio company, with its products OgesOne, WIPA, HVMS and AI-Dynamis, and has room for the companies that join next', 'sch-panel sch-label').replace('data-sch>', 'data-sch data-fit data-replay>');
  }

  /* ---------- Impact & Growth hero: the same company alone, and with ScaleIQ behind it ---------- */
  function growth(before, after) {
    T = 0; CAP = 5;   // left: x 0–300, right: x 300–600
    let b = '';
    b += Tx(150, 120, 'On its own', { s: 15, b: 1, t: .2 }) + Tx(460, 120, 'With ScaleIQ', { s: 15, b: 1, g: 1, t: 1.4 });
    b += `<path class="sdash" d="M300 100V470" style="--d:.3s"/>`;
    // alone: four things the company has to do by itself, none of them reaching it
    const L = [236, 290], R = [548, 290], ys = [180, 252, 324, 396], CW2 = l => (l.length * 7.2 + 26) / 2;
    ys.forEach((y, i) => { b += chip(100, y, before[i], { dim: 1, t: .6 + i * .1 }); const x0 = 100 + CW2(before[i]);
      b += `<path class="sdash" d="M${n(x0 + 6)} ${y}L${n(L[0] - 44)} ${n(y + (L[1] - y) * .5)}" style="--d:${(.8 + i * .1).toFixed(2)}s"/>`; });
    b += D(ci(L[0], L[1], 30), { sw: 1.6, t: .3 }) + Tx(L[0], L[1] + 4, 'Company', { s: 12, t: .5 });
    // with ScaleIQ: the same four, each one now flowing into the company
    const links = ys.map((y, i) => { const x0 = 396 + CW2(after[i]); return `M${n(x0 + 4)} ${y}C${n(x0 + 40)} ${y} ${n(R[0] - 60)} ${R[1]} ${R[0] - 30} ${R[1]}`; });
    ys.forEach((y, i) => { b += chip(396, y, after[i], { g: 1, t: 1.6 + i * .12 }); });
    b += links.map((d, i) => D(d, { g: 1, sw: 1.4, t: 1.8 + i * .12 })).join('');
    b += Fi(ci(R[0], R[1], 30), 'core', 2.2) + D(ci(R[0], R[1], 30), { g: 1, sw: 2, t: 1.9 }) + Tx(R[0], R[1] + 4, 'Company', { s: 12, b: 1, t: 2.3 });
    b += links.map((d, i) => Pu(d, 3 + i * .5, 2.4)).join('');
    b += `<circle class="grow" cx="${R[0]}" cy="${R[1]}" r="30"/>`;
    CAP = 1.1;
    return wrap('0 0 600 540', b, 'Animation: on its own, a company has its own cash, builds alone, relies on its own team and has no peers to learn from; with ScaleIQ the same company gets permanent capital, shared infrastructure, group business development and peer companies', 'sch-panel sch-label').replace('data-sch>', 'data-sch data-fit data-replay>');
  }

  /* ---------- Portfolio pages: a faint industrial frame — an offshore platform on the left edge, a refinery on the
     right, slow gold engineering waves along the bottom. Shaded SVG, shown at very low opacity behind the content. ---------- */
  function portfolioBg(left = 'offshore-platform', right = 'refinery', cls = '') {
    const g = (id, a, b, x2 = 1, y2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const steel = 'url(#pbS)', side = 'url(#pbD)', top = '#E8EDF3', ln = '#0A1726';
    // ---- offshore platform (viewBox 420 x 760)
    let p = '';
    p += `<path d="M0 640Q105 628 210 640T420 640V760H0Z" fill="url(#pbW)"/>`;
    [[70, 300], [150, 300], [270, 300], [350, 300]].forEach(([x]) => { p += `<path d="M${x - 14} 690L${x - 9} 390H${x + 9}L${x + 14} 690Z" fill="${steel}" stroke="${ln}" stroke-width=".8"/>`; });
    p += `<path d="M64 520L156 560M156 520L64 560M264 520L356 560M356 520L264 560M64 600L156 640M156 600L64 640M264 600L356 640M356 600L264 640" stroke="${ln}" stroke-width="1.4"/>`;
    p += `<path d="M40 390H380L400 372H60Z" fill="${top}" stroke="${ln}" stroke-width=".8"/><path d="M40 390H380V418H40Z" fill="${side}" stroke="${ln}" stroke-width=".8"/>`;
    p += `<path d="M58 330H362L380 314H76Z" fill="${top}" stroke="${ln}" stroke-width=".8"/><path d="M58 330H362V372H58Z" fill="url(#pbF)" stroke="${ln}" stroke-width=".8"/>`;
    for (let x = 74; x < 352; x += 26) p += `<rect x="${x}" y="340" width="16" height="12" fill="#3A5677" opacity=".6"/>`;
    p += `<path d="M90 314H250V268H90Z" fill="url(#pbF)" stroke="${ln}" stroke-width=".8"/><path d="M90 268H250L264 256H104Z" fill="${top}" stroke="${ln}" stroke-width=".8"/>`;
    // derrick lattice
    p += `<path d="M268 314L292 90H312L336 314" fill="none" stroke="${ln}" stroke-width="2.2"/>`;
    for (let k = 0; k < 7; k++) { const y1 = 314 - k * 32, y2 = y1 - 32, w1 = 34 - k * 3.2, w2 = 34 - (k + 1) * 3.2; p += `<path d="M${302 - w1} ${y1}L${302 + w2} ${y2}M${302 + w1} ${y1}L${302 - w2} ${y2}M${302 - w2} ${y2}H${302 + w2}" stroke="${ln}" stroke-width="1"/>`; }
    p += `<path d="M296 90V64M308 90V64" stroke="${ln}" stroke-width="1.6"/>`;
    // crane, helideck, flare boom
    p += `<path d="M120 256V200M120 200L30 120M120 200L104 160L30 120" stroke="${ln}" stroke-width="1.8" fill="none"/><path d="M30 120V170" stroke="${ln}" stroke-width=".8"/>`;
    p += `<ellipse cx="360" cy="300" rx="52" ry="12" fill="${top}" stroke="${ln}" stroke-width=".8"/><path d="M340 300L352 330M380 300L368 330" stroke="${ln}" stroke-width="1"/>`;
    p += `<path d="M60 372L-10 250" stroke="${ln}" stroke-width="2"/><path d="M-14 244q-6 -16 4 -28q2 12 10 14q-2 8 -14 14z" fill="#D8B25A"/>`;
    // ---- refinery (viewBox 440 x 760)
    let r = '';
    r += `<path d="M0 690H440" stroke="${ln}" stroke-width="1.2"/>`;
    const col = (x, w, h, rings) => { let o = `<path d="M${x} 690V${690 - h}Q${x + w / 2} ${680 - h} ${x + w} ${690 - h}V690Z" fill="${steel}" stroke="${ln}" stroke-width=".9"/>`;
      rings.forEach(y => { o += `<path d="M${x - 6} ${690 - y}H${x + w + 6}" stroke="${ln}" stroke-width="2"/><path d="M${x - 6} ${690 - y}V${676 - y}M${x + w + 6} ${690 - y}V${676 - y}" stroke="${ln}" stroke-width=".8"/>`; }); return o + `<path d="M${x + w / 2} ${684 - h}V${650 - h}" stroke="${ln}" stroke-width="1.4"/>`; };
    r += col(70, 44, 420, [120, 220, 320]) + col(140, 34, 340, [100, 200, 280]) + col(196, 26, 250, [90, 170]);
    const tank = (cx, rx, h) => `<path d="M${cx - rx} 690V${690 - h}A${rx} ${rx * .28} 0 0 1 ${cx + rx} ${690 - h}V690Z" fill="url(#pbT)" stroke="${ln}" stroke-width=".9"/><ellipse cx="${cx}" cy="${690 - h}" rx="${rx}" ry="${rx * .28}" fill="${top}" stroke="${ln}" stroke-width=".9"/><path d="M${cx - rx} ${690 - h * .5}H${cx + rx}" stroke="${ln}" stroke-width=".6" opacity=".6"/>`;
    r += tank(300, 58, 90) + tank(400, 46, 74);
    r += `<path d="M10 600H260M10 612H260" stroke="${ln}" stroke-width="3"/>`;
    for (let x = 20; x < 260; x += 40) r += `<path d="M${x} 600V690M${x + 10} 612V690" stroke="${ln}" stroke-width="1"/>`;
    r += `<path d="M114 470H160M174 520H196M222 560H260V600" stroke="${ln}" stroke-width="2.4" fill="none"/>`;
    r += `<path d="M380 690V180" stroke="${ln}" stroke-width="3"/><path d="M372 180h16l-4 -16h-8z" fill="${ln}"/><path d="M380 164q-8 -22 4 -40q2 16 12 20q-2 12 -16 20z" fill="#D8B25A"/>`;
    // ---- gold engineering waves (bottom)
    let w = '';
    for (let k = 0; k < 4; k++) { const y = 70 + k * 18, a = 14 - k * 2.5; w += `<path d="M0 ${y}${Array.from({ length: 12 }, (_, i) => `q60 ${i % 2 ? a : -a} 120 0`).join('')}" stroke="#D8B25A" stroke-width="${1.4 - k * .2}" fill="none" opacity="${.9 - k * .18}"/>`; }
    const defs = `<defs>${g('pbS', '#F3F5F8', '#9AAABD')}${g('pbD', '#B9C4D1', '#7E8EA2')}${g('pbF', '#DCE3EA', '#AEBBCA')}${g('pbT', '#EEF1F5', '#A7B4C4')}${g('pbW', '#C9D6E3', '#FFFFFF', 0, 1)}</defs>`;
    // the two structures are pictures (img/bg/), from the reference the client supplied; the drawn versions above stay as a fallback-free source
    return `<div class="pf-bg${cls ? ' ' + cls : ''}" aria-hidden="true"><img class="pf-l" src="/img/bg/${left}.jpg" alt="" decoding="async"><img class="pf-r" src="/img/bg/${right}.jpg" alt="" decoding="async">`
      + `<div class="pf-w"><svg viewBox="0 0 1440 140" preserveAspectRatio="none">${w}</svg><svg viewBox="0 0 1440 140" preserveAspectRatio="none">${w}</svg></div></div>`;
  }

  /* ---------- behaviour ---------- */
  let io = null;
  function mount(root) {
    const els = [...(root || document).querySelectorAll('[data-sch]')];
    if (!els.length) return;
    if (io) io.disconnect();
    io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle('run', e.isIntersecting);
      if (e.isIntersecting) e.target.classList.add('on');
      else if ('replay' in e.target.dataset && e.boundingClientRect.top > innerHeight) e.target.classList.remove('on');   // draws again when it comes back into view from below
    }), { threshold: .15 }) : null;
    tilt(els.filter(el => 'tilt' in el.dataset));
    // fit drawings marked data-fit to their own content, so no empty margin is left around them
    els.filter(el => 'fit' in el.dataset).forEach(el => { const sv = el.querySelector('svg'), g = sv && sv.querySelector('g[fill]'); if (!g) return; try { const bb = g.getBBox(), pd = 2; if (bb.width) sv.setAttribute('viewBox', `${n(bb.x - pd)} ${n(bb.y - pd)} ${n(bb.width + pd * 2)} ${n(bb.height + pd * 2)}`); } catch (e) {} });
    els.forEach(el => io ? io.observe(el) : el.classList.add('on', 'run'));
  }
  // drawings that settle into place as their section scrolls into view (progress 0 → 1 written to --p)
  let tiltOff = null;
  function tilt(els) {
    if (tiltOff) tiltOff();
    if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(el => el.style.setProperty('--p', 1)); return; }
    let raf = 0;
    const upd = () => { raf = 0; els.forEach(el => { if (!el.isConnected) return; const r = el.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .75))); el.style.setProperty('--p', p.toFixed(3)); }); };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
    tiltOff = () => { removeEventListener('scroll', on); removeEventListener('resize', on); if (raf) cancelAnimationFrame(raf); };
  }
  // show one drawing of a set (Our Services tabs): the new one draws itself in again
  function show(set, i) {
    [...set.children].forEach((s, j) => { s.hidden = j !== i; const sc = s.firstElementChild; if (j === i && sc) { sc.classList.remove('on'); void sc.getBoundingClientRect(); sc.classList.add('on', 'run'); } });
  }
  return { resources, serve, services, why, leaders, career, portfolio, growth, portfolioBg, service, serviceSet, mount, show };
})();
