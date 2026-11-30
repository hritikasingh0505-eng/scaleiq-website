/* Technical schematics (V2): line drawings that draw themselves in, then carry slow data pulses.
   Used at the top of Case Studies & Blogs, Whom We Serve and Our Services, and for each service on Our Services.
   Everything is plain SVG + CSS (redesign.css, "Schematics"): drawn lines use pathLength=1 so one keyframe draws any shape;
   motion runs only while the drawing is on screen (.run) and is replaced by the finished still under reduced motion. */
const SXSCH = (() => {
  // ---- primitives (all paths, so every element can be drawn in) ----
  const n = v => Math.round(v * 10) / 10;
  const rr = (x, y, w, h, r = 8) => `M${n(x + r)} ${n(y)}H${n(x + w - r)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}V${n(y + h - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}H${n(x + r)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}V${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z`;
  const ci = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  let T = 0;   // running delay, so a drawing builds in reading order
  const at = d => (d == null ? (T = Math.min(T + .035, 1.1)) : d);   // drawings finish within ~2.5 s
  // drawn line · fade-in fill · flowing data line · travelling pulse
  const D = (d, o = {}) => `<path class="d${o.g ? ' g' : ''}${o.w ? ' w' : ''}" pathLength="1" d="${d}" style="--d:${at(o.t).toFixed(2)}s${o.sw ? `;stroke-width:${o.sw}` : ''}"/>`;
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
    // Product Engineering: build → test → deploy, released into cloud, data centre and field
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
  const SVC_LABEL = ['Diagram: an operator interface built on application services and databases', 'Diagram: field sensors feeding a data pipeline into an AI model that drives a KPI', 'Diagram: two specialists joining an existing engineering team', 'Diagram: a build, test and deploy cycle releasing to cloud, data centre and field devices', 'Diagram: one integration hub joining plant systems, ERP, products and legacy servers', 'Diagram: moving from the current system to the target design in stages while production continues uninterrupted'];
  const service = i => { T = 0; return wrap('0 0 640 400', SVC[i](), SVC_LABEL[i], 'sch-panel sch-svc'); };
  const serviceSet = () => `<div class="sch-set">${SVC.map((_, i) => `<div class="sch-slot"${i ? ' hidden' : ''}>${service(i)}</div>`).join('')}</div>`;

  /* ---------- behaviour ---------- */
  let io = null;
  function mount(root) {
    const els = [...(root || document).querySelectorAll('[data-sch]')];
    if (!els.length) return;
    if (io) io.disconnect();
    io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle('run', e.isIntersecting);
      if (e.isIntersecting) e.target.classList.add('on');
    }), { threshold: .15 }) : null;
    els.forEach(el => io ? io.observe(el) : el.classList.add('on', 'run'));
  }
  // show one drawing of a set (Our Services tabs): the new one draws itself in again
  function show(set, i) {
    [...set.children].forEach((s, j) => { s.hidden = j !== i; const sc = s.firstElementChild; if (j === i && sc) { sc.classList.remove('on'); void sc.getBoundingClientRect(); sc.classList.add('on', 'run'); } });
  }
  return { resources, serve, services, service, serviceSet, mount, show };
})();
