/* From one company to the ScaleIQ universe: a real-time 3D story (Three.js).
   The ScaleIQ core stands on a platform. Seven portfolio companies are shown by their industry, not by name:
   pump jack (onshore oil & gas), solar field, camera mast (monitoring), offshore rig, wind turbines,
   control room (software & data) and pipeline.
   01 Acquire           companies rise at the edge and glide into a ring; a gold line joins each to the core as it lands.
   02 Grow independently gold pulses carry resources out from the core; each company grows when its pulse arrives,
                         then lights its own ring while the core steps back (help, no interference).
   03 ScaleIQ universe   the camera rises and pulls back; gold arcs join companies to each other, one pair at a time,
                         with a short tag saying why, and pulses running both ways.
   Plays on its own and loops; a step card jumps to that step; drag (or arrow keys) turns the scene.
   Paused off screen. Reduced motion: the end frame of each step, no movement. */
const SXBB = (() => {
  const GOLD = 0xD8B25A, NAVY = 0x16304B, NAVY2 = 0x1E3A5C, WHITE = 0xF4F6F9, STEEL = 0xC3CDD8, WATER = 0xD2DEEA;
  const R = 8.1, TAU = Math.PI * 2;
  const KINDS = ['pump', 'solar', 'camera', 'rig', 'wind', 'control', 'pipe'];
  const INDUSTRY = { pump: 'Onshore oil & gas', solar: 'Solar', camera: 'Monitoring', rig: 'Offshore', wind: 'Wind', control: 'Software & data', pipe: 'Pipelines' };
  // which companies work together in the universe step, and why (a, b = index in KINDS)
  const PAIRS = [
    [5, 0, "Software for a sister company's clients"],
    [2, 6, 'Monitoring added to a pipeline project'],
    [1, 4, 'Solar and wind in one offer']
  ];
  // DUR is how long each step plays (ms). The story is choreographed at its original length (BASE); a shorter step plays
  // all of it faster, every movement and camera move together, so nothing overlaps or cuts short
  const BASE = [6000, 14600, 35000], DUR = [6000, 9000, 25000], SPEED = BASE.map((b, i) => b / DUR[i]);
  const ARRIVE_GAP = [0, 0, 0, 0, 0, 0, 0];   // Acquire: every company is reached and comes in at the same time
  const PULSE_GAP = [0, .3, .27, .25, .23, .21, .2];
  const cum = a => a.reduce((o, g, i) => (o.push((o[i - 1] || 0) + g), o), []);
  const ARR = cum(ARRIVE_GAP), PUL = cum(PULSE_GAP);
  const cl = t => t < 0 ? 0 : t > 1 ? 1 : t;
  const e3 = t => (t = cl(t), 1 - Math.pow(1 - t, 3));
  const eio = t => (t = cl(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eback = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const val = (from, to, t, start, dur, ease = e3) => from + (to - from) * ease((t - start) / dur);

  function tex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }

  function create(canvas, onStep) {
    if (typeof THREE === 'undefined') return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    renderer.setClearColor(0xffffff, 0);
    const stage = canvas.parentElement, ov = stage.querySelector('.sxm-ov');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 2, .5, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xD9E1EA, .95));
    const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(-6, 14, 9); scene.add(sun);
    // soft real shadows from the sun, so every part sits on its ground (a smaller map on phones)
    // the shadow map is redrawn every third frame only (see draw), which keeps the scene at full frame rate
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; sun.castShadow = true;
    { const n = matchMedia('(max-width: 700px)').matches ? 1024 : 1536, sc = sun.shadow.camera; sun.shadow.mapSize.set(n, n); sc.left = sc.bottom = -19; sc.right = sc.top = 19; sc.near = 1; sc.far = 60; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; }
    const rim = new THREE.DirectionalLight(0xFFF1D6, .25); rim.position.set(8, 5, -10); scene.add(rim);
    const world = new THREE.Group(); scene.add(world);

    // ---------- textures and materials ----------
    const glowTex = tex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(216,178,90,1)'); g.addColorStop(.35, 'rgba(216,178,90,.45)'); g.addColorStop(1, 'rgba(216,178,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const shadowTex = tex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(10,23,38,.28)'); g.addColorStop(.6, 'rgba(10,23,38,.1)'); g.addColorStop(1, 'rgba(10,23,38,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const panelTex = tex(64, 42, (c, w, h) => { c.fillStyle = '#2C5A86'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(235,242,250,.8)'; c.lineWidth = 1.2; for (let x = 0; x <= w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const screenTex = tex(128, 84, (c, w, h) => { c.fillStyle = '#0F2236'; c.fillRect(0, 0, w, h); c.strokeStyle = '#D8B25A'; c.lineWidth = 3; c.beginPath(); [[8, 60], [30, 48], [50, 54], [72, 30], [94, 36], [120, 14]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      c.fillStyle = 'rgba(200,215,232,.7)'; [[10, 18], [26, 12], [42, 22], [58, 16]].forEach(([x, hh]) => c.fillRect(x, h - 6 - hh, 10, hh)); c.fillStyle = 'rgba(216,178,90,.9)'; c.fillRect(80, 66, 38, 6); });
    const rackTex = tex(32, 96, (c, w, h) => { c.fillStyle = '#16304B'; c.fillRect(0, 0, w, h); for (let y = 6; y < h - 4; y += 9) { c.fillStyle = 'rgba(200,215,232,.25)'; c.fillRect(4, y, w - 8, 5); c.fillStyle = y % 2 ? '#D8B25A' : '#9FD0B4'; c.fillRect(w - 9, y + 1, 3, 3); } });
    const std = (color, r = .55, m = .08, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: r, metalness: m }, extra));
    const M = {
      white: std(WHITE), navy: std(NAVY, .5, .2), navy2: std(NAVY2, .45, .25), steel: std(STEEL, .35, .5), water: std(WATER, .3, .1),
      gold: std(GOLD, .35, .55, { emissive: GOLD, emissiveIntensity: .12 }),
      solar: std(0xffffff, .35, .3, { map: panelTex }), screen: new THREE.MeshBasicMaterial({ map: screenTex }), rack: new THREE.MeshBasicMaterial({ map: rackTex }),
      lamp: new THREE.MeshBasicMaterial({ color: 0xF2D48A }), lattice: new THREE.MeshBasicMaterial({ color: NAVY, wireframe: true })
    };
    const disposables = [glowTex, shadowTex, panelTex, screenTex, rackTex, ...Object.values(M)];
    const track = o => (disposables.push(o), o);

    // ---------- small builders (y is the bottom of the part) ----------
    const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
    const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
    const cyl = (rt, rb, h, m, x = 0, y = 0, z = 0, s = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, s), m, x, y + h / 2, z);
    const torus = (r, t, m, x = 0, y = 0, z = 0, s = 48) => mesh(new THREE.TorusGeometry(r, t, 8, s), m, x, y, z);
    const grp = (x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
    const flatSprite = (t, size, y = .01) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), track(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };

    // ---------- detail: finer materials, fine lines and helpers, for the architectural-model look used across the site ----------
    const winTex = tex(128, 96, (c, w, h) => { c.fillStyle = '#F4F6F9'; c.fillRect(0, 0, w, h); for (let y = 14; y < h - 8; y += 26) { c.fillStyle = '#2C4A6B'; c.fillRect(6, y, w - 12, 11); c.fillStyle = 'rgba(244,246,249,.95)'; for (let x = 6; x < w - 6; x += 20) c.fillRect(x, y, 2, 11); } });
    const padTex = tex(256, 256, (c, w) => { c.fillStyle = '#EEF1F5'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(22,48,75,.10)'; c.lineWidth = 2; for (let k = 0; k <= w; k += 32) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, w); c.stroke(); c.beginPath(); c.moveTo(0, k); c.lineTo(w, k); c.stroke(); } });
    track(winTex); track(padTex);
    Object.assign(M, {
      concrete: track(std(0xE6EBF1, .85, .02)), pad: track(std(0xffffff, .9, 0, { map: padTex })), win: track(std(0xffffff, .5, .05, { map: winTex })),
      glass: track(std(0xBFD3E6, .12, .35, { transparent: true, opacity: .62 })), dark: track(std(0x0F2236, .45, .3))
    });
    const lineM = track(new THREE.LineBasicMaterial({ color: NAVY, transparent: true, opacity: .55 })), edgeLineM = track(new THREE.LineBasicMaterial({ color: NAVY, transparent: true, opacity: .28 }));
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    // straight segments from pairs of points: braces, rails, guy wires
    const segs = (pairs, m = lineM) => new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pairs.flat().map(p => V(...p))), m);
    // a round member from point a to point b
    const rod = (a, b, r, m, s = 10) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), s), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
    // a tapered lattice tower: four legs, rings and cross bracing (w = base width, t = top width)
    const truss = (x, y, z, w, t, h, n, legR = .022, m = M.navy) => { const g = grp(x, y, z), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (k, f) => { const s = (w + (t - w) * f) / 2; return [c[k][0] * s, f * h, c[k][1] * s]; }, pr = [];
      for (let k = 0; k < 4; k++) g.add(rod(at(k, 0), at(k, 1), legR, m, 6));
      for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n; for (let k = 0; k < 4; k++) { const k2 = (k + 1) % 4; pr.push([at(k, f1), at(k2, f1)], [at(k, f0), at(k2, f1)], [at(k2, f0), at(k, f1)]); } }
      g.add(segs(pr)); return g; };
    // a railing round a rectangle at height y: posts and a top rail
    const railing = (cx, cz, w, d, y, h = .1, step = .16) => { const pr = [], pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
      for (let k = 0; k < 4; k++) { const [x0, z0] = pts[k], [x1, z1] = pts[(k + 1) % 4], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / step));
        pr.push([[cx + x0, y + h, cz + z0], [cx + x1, y + h, cz + z1]]); for (let i = 0; i < n; i++) { const f = i / n, x = cx + x0 + (x1 - x0) * f, z = cz + z0 + (z1 - z0) * f; pr.push([[x, y, z], [x, y + h, z]]); } }
      return segs(pr); };
    // fine edge lines on the solid parts, the way an architectural model reads; real shadows from the sun
    const SKIP = new Set([M.lamp, M.screen, M.rack, M.lattice, M.glass, M.water]);
    const finish = (root, cast = true) => { const add = []; root.traverse(o => { if (!o.isMesh) return; if (cast) o.castShadow = true;
      const t = o.geometry.type; if (SKIP.has(o.material) || !(t === 'BoxGeometry' || t === 'CylinderGeometry')) return;
      o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < .07) return; add.push(o); });
      add.forEach(o => o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 30), edgeLineM))); return root; };

    // ---------- the seven industry models (front faces +z, standing on y = 0) ----------
    const boxM = (w, h, d, mats, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), mats, x, y + h / 2, z);
    const disc = (r, h, m, x, y, z, s = 28) => { const o = mesh(new THREE.CylinderGeometry(r, r, h, s), m, x, y, z); o.rotation.x = Math.PI / 2; return o; };   // a wheel facing +z
    const MODELS = {
      pump() {   // onshore oil & gas: a pump jack on its skid (gear box, motor, counterweights, wellhead) that nods; storage tanks appear as it grows
        const g = grp(), beam = grp(0, 1.38, 0), crank = grp(-.82, .58, 0);
        g.add(box(2.2, .08, .72, M.concrete), box(2.0, .05, .52, M.navy2, 0, .08, 0));
        const l1 = box(.08, 1.26, .08, M.white, 0, .12, .2), l2 = box(.08, 1.26, .08, M.white, 0, .12, -.2); l1.rotation.x = -.15; l2.rotation.x = .15; g.add(l1, l2);
        g.add(box(.05, .05, .36, M.white, 0, .55, 0), box(.05, .05, .2, M.white, 0, .95, 0), box(.2, .08, .22, M.navy2, 0, 1.26, 0));   // cross braces and the saddle bearing
        beam.add(box(2.1, .12, .14, M.white, 0, -.06, 0), box(2.1, .025, .18, M.navy2, 0, .06, 0), box(.2, .62, .22, M.navy, 1.06, -.5, 0), box(.08, .2, .2, M.gold, 1.06, .07, 0), box(.18, .1, .2, M.navy2, -.92, -.16, 0)); g.add(beam);
        crank.add(box(.1, .7, .05, M.navy, 0, -.35, .19), box(.1, .7, .05, M.navy, 0, -.35, -.19), disc(.24, .06, M.navy2, 0, .26, .24), disc(.24, .06, M.navy2, 0, .26, -.24), disc(.07, .5, M.steel, 0, 0, 0, 16)); g.add(crank);
        g.add(box(.4, .36, .36, M.navy2, -.82, .13, 0), box(.24, .18, .2, M.navy2, -.36, .13, -.2), box(.34, .14, .04, M.steel, -.6, .2, -.27));   // gear box, motor and belt guard
        g.add(cyl(.08, .08, .3, M.navy, 1.06, .13, 0), cyl(.11, .11, .04, M.steel, 1.06, .2, 0), cyl(.025, .025, .5, M.steel, 1.06, .44, 0), rod([1.06, .3, 0], [1.06, .3, .24], .03, M.steel));
        const vw = torus(.05, .01, M.gold, 1.06, .3, .17, 16); g.add(vw);
        const tanks = [[-.42, .86, .7], [.36, .9, .55]].map(([x, z, h], i) => { const t = grp(x, 0, z);
          t.add(cyl(.32, .32, .03, M.concrete, 0, 0, 0, 28), cyl(.28, .28, h, M.white, 0, .03, 0, 28), cyl(.05, .285, .08, M.white, 0, h + .03, 0, 28), torus(.285, .012, M.gold, 0, h + .03, 0, 32));
          [.35, .7].forEach(f => { const b = torus(.284, .007, M.navy2, 0, .03 + h * f, 0, 32); b.rotation.x = Math.PI / 2; t.add(b); });
          const ld = [[[.27, .03, .1], [.27, h + .03, .1]], [[.27, .03, .16], [.27, h + .03, .16]]]; for (let y = .1; y < h; y += .07) ld.push([[.27, y, .1], [.27, y, .16]]); t.add(segs(ld));
          t.add(rod([0, .12, 0], i ? [1.06 - x, .12, -z] : [.78, .12, .04], .025, M.steel)); g.add(t); return t; });
        return { g, grow: tanks, tick(time) { beam.rotation.z = Math.sin(time * 1.7) * .17; crank.rotation.z = -time * 1.7; } };
      },
      solar() {  // solar: tracker rows on posts with a torque tube, an inverter skid and a cable tray; two more rows as it grows
        const g = grp(), geo = new THREE.BoxGeometry(.36, .02, .3);
        const row = z => { const r = grp(0, 0, z); r.add(rod([-.8, .3, 0], [.8, .3, 0], .016, M.steel, 8));
          [-.6, -.2, .2, .6].forEach(x => { r.add(box(.07, .03, .07, M.concrete, x, 0, 0), cyl(.018, .024, .3, M.steel, x, .03, 0, 8)); const p = mesh(geo, M.solar, x, .33, 0); p.rotation.x = .45; r.add(p); }); return r; };
        g.add(row(-.62), row(-.18));
        g.add(box(.2, .26, .36, M.white, .97, 0, -.22), box(.21, .03, .37, M.navy2, .97, .26, -.22), box(.02, .1, .14, M.dark, .865, .08, -.22), box(.16, .18, .16, M.navy2, .97, 0, .2));   // inverter and transformer
        g.add(segs([[[.8, .04, -.62], [.86, .04, -.62]], [[.8, .04, -.18], [.86, .04, -.18]], [[.86, .04, -.66], [.86, .04, -.14]]]));
        const extra = [row(.26), row(.7)]; extra.forEach(r => g.add(r));
        return { g, grow: extra, tick() {} };
      },
      camera() { // monitoring: a lattice mast with a camera that sweeps, guy wires, a solar panel and a cabinet; a second mast and a brighter scan as it grows
        const g = grp(), pan = grp(.42, 2.05, 0), coneM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide }));
        g.add(box(.6, .05, .6, M.concrete), truss(0, .05, 0, .34, .1, 1.95, 7), box(.16, .05, .16, M.navy2, 0, 1.98, 0), box(.5, .05, .05, M.white, .2, 2.02, 0));
        g.add(box(.22, .36, .18, M.white, -.38, .05, .32), box(.23, .03, .19, M.navy2, -.38, .41, .32), box(.12, .1, .01, M.dark, -.38, .2, .415), rod([-.38, .44, .26], [-.05, .7, .05], .012, M.navy));
        const sp = mesh(new THREE.BoxGeometry(.3, .02, .2), M.solar, -.2, 1.2, 0); sp.rotation.z = .55; g.add(sp, rod([-.06, 1.15, 0], [-.16, 1.2, 0], .012, M.steel));
        g.add(segs([[[0, 1.55, 0], [.88, .02, .05]], [[0, 1.55, 0], [-.48, .02, -.74]], [[0, 1.55, 0], [.3, .02, -.85]]]), box(.06, .03, .06, M.navy2, .88, 0, .05), box(.06, .03, .06, M.navy2, -.48, 0, -.74), box(.06, .03, .06, M.navy2, .3, 0, -.85));
        pan.add(box(.06, .1, .06, M.navy, 0, -.08, 0), box(.38, .17, .2, M.white, 0, -.28, 0), box(.42, .02, .24, M.navy2, .02, -.1, 0));
        const lens = mesh(new THREE.CylinderGeometry(.07, .07, .08, 16), M.navy, .22, -.195, 0); lens.rotation.z = Math.PI / 2; pan.add(lens);
        const rg = torus(.075, .014, M.gold, .265, -.195, 0, 20); rg.rotation.y = Math.PI / 2; pan.add(rg);
        const coneG = new THREE.ConeGeometry(.38, 1.5, 28, 1, true); coneG.translate(0, -.8, 0);
        const cone = mesh(coneG, coneM, .26, -.195, 0); cone.rotation.z = .95; pan.add(cone); g.add(pan);
        const m2 = grp(-.72, 0, -.3); m2.add(box(.26, .04, .26, M.concrete), truss(0, .04, 0, .16, .07, 1.15, 4, .014), box(.3, .04, .04, M.white, .12, 1.18, 0));
        const dome = mesh(new THREE.SphereGeometry(.12, 16, 8, 0, TAU, 0, Math.PI / 2), M.navy2, .24, 1.2, 0); dome.rotation.x = Math.PI; m2.add(dome); g.add(m2);
        return { g, grow: [m2], tick(time, gr) { pan.rotation.y = Math.sin(time * .7) * .6; coneM.opacity = .03 + .07 * cl(gr); } };
      },
      rig() {    // offshore oil & gas: a braced jacket, a deck with railings, living quarters, helideck, a lattice derrick and a flare boom; a crane and working lights as it grows
        const g = grp(); g.add(cyl(1.22, 1.22, .05, M.water, 0, 0, 0, 48));
        const LG = [[-.45, -.45], [.45, -.45], [.45, .45], [-.45, .45]]; LG.forEach(([x, z]) => g.add(cyl(.065, .08, 1.0, M.navy, x, .05, z, 12)));
        const br = []; for (let k = 0; k < 4; k++) { const [x0, z0] = LG[k], [x1, z1] = LG[(k + 1) % 4]; [[.12, .56], [.56, .98]].forEach(([y0, y1]) => br.push([[x0, y0, z0], [x1, y1, z1]], [[x1, y0, z1], [x0, y1, z0]], [[x0, y1, z0], [x1, y1, z1]])); } g.add(segs(br));
        g.add(box(1.25, .1, 1.25, M.white, 0, 1.0, 0), box(1.27, .04, 1.27, M.navy2, 0, 1.1, 0), railing(0, 0, 1.2, 1.2, 1.14, .08, .14));
        g.add(boxM(.62, .36, .56, [M.win, M.win, M.white, M.white, M.win, M.win], -.22, 1.14, -.25), box(.64, .05, .58, M.navy, -.22, 1.5, -.25), box(.2, .08, .16, M.steel, -.36, 1.55, -.3));
        g.add(cyl(.03, .03, .3, M.navy, .33, 1.14, -.33, 8), cyl(.3, .3, .04, M.navy, .33, 1.44, -.33, 32));
        const h = torus(.21, .017, M.gold, .33, 1.485, -.33); h.rotation.x = Math.PI / 2; g.add(h);
        g.add(box(.42, .06, .42, M.navy2, .3, 1.14, .3), truss(.3, 1.2, .3, .36, .1, 1.24, 6, .018), box(.1, .1, .1, M.gold, .3, 2.44, .3));
        g.add(rod([.58, 1.2, -.58], [.92, 1.72, -.9], .022, M.white, 8), truss(.75, 1.2, -.75, .08, .05, .62, 3, .008), mesh(new THREE.SphereGeometry(.04, 10, 8), M.lamp, .93, 1.75, -.91));
        const st = []; for (let k = 0; k < 4; k++) st.push([[.5, .2 + k * .22, .62 - (k % 2) * .16], [.5, .42 + k * .22, .46 + (k % 2) * .16]]); g.add(segs(st));   // a stair down to the water
        const crane = grp(-.42, 1.14, .42); crane.add(cyl(.06, .07, .3, M.navy, 0, 0, 0, 12), box(.14, .1, .12, M.white, 0, .28, -.04)); const boom = box(.06, .06, .95, M.white, 0, 0, .42); boom.position.y = .34; boom.rotation.x = -.5; crane.add(boom);
        const lights = grp(0, 1.14, 0); [[-.58, -.58], [.58, -.58], [-.58, .58], [.58, .58], [.3, 2.44 - 1.14 + .14]].forEach(([x, z], i) => lights.add(mesh(new THREE.SphereGeometry(.045, 10, 8), M.lamp, x, i === 4 ? z : .1, i === 4 ? .3 : z)));
        g.add(crane, lights);
        return { g, grow: [crane, lights], tick() {} };
      },
      wind() {   // wind: a turbine on its foundation with a transformer, tapered blades; two more rise as it grows
        const g = grp(), hubs = [], bladeG = new THREE.CylinderGeometry(.01, .042, .95, 6); bladeG.translate(0, .5, 0); bladeG.scale(1, 1, .35);
        const turbine = (x, z, s) => { const t = grp(x, 0, z); t.scale.setScalar(s);
          t.add(cyl(.13, .15, .05, M.concrete, 0, 0, 0, 28), cyl(.035, .085, 2.06, M.white, 0, .05, 0, 24), box(.04, .09, .01, M.navy2, 0, .06, .082), torus(.06, .006, M.navy2, 0, 1.2, 0, 24));
          t.add(box(.13, .13, .34, M.white, 0, 2.06, -.04), box(.135, .03, .3, M.navy2, 0, 2.17, -.06), box(.08, .04, .07, M.steel, 0, 2.19, -.16), box(.16, .13, .12, M.navy2, .24, 0, .14));
          const hub = grp(0, 2.125, .15); const nose = mesh(new THREE.ConeGeometry(.065, .12, 16), M.white); nose.rotation.x = Math.PI / 2; nose.position.z = .05; hub.add(mesh(new THREE.SphereGeometry(.065, 14, 10), M.navy), nose);
          for (let k = 0; k < 3; k++) { const b = grp(); b.rotation.z = k * TAU / 3; b.add(mesh(bladeG, M.white)); hub.add(b); }
          t.add(hub); hubs.push(hub); return t; };
        g.add(turbine(0, 0, 1));
        const more = [turbine(-.74, .5, .72), turbine(.72, -.48, .78)]; more.forEach(t => g.add(t));
        return { g, grow: more, tick(time) { hubs.forEach((h, i) => { h.rotation.z = -time * (1.3 + i * .15) - i; }); } };
      },
      control() { // software & data: an operations building with window bands and roof plant, live screens in front; server racks and another screen as it grows
        const g = grp(); g.add(box(1.6, .03, 1.5, M.concrete, 0, 0, 0));
        g.add(boxM(1.45, .85, .8, [M.win, M.win, M.white, M.white, M.win, M.win], 0, .03, -.35), box(1.47, .05, .82, M.navy2, 0, .88, -.35));
        g.add(box(.24, .1, .2, M.steel, -.4, .93, -.45), box(.24, .1, .2, M.steel, -.1, .93, -.45), box(.06, .06, .06, M.gold, .5, .93, -.5), rod([.5, .93, -.2], [.5, 1.35, -.2], .01, M.navy, 6), mesh(new THREE.SphereGeometry(.025, 8, 6), M.lamp, .5, 1.36, -.2));
        g.add(box(1.1, .36, .32, M.white, 0, .03, .42), box(1.12, .03, .34, M.navy2, 0, .39, .42), box(.3, .26, .02, M.glass, 0, .03, .585));
        [[-.38, .3], [0, 0], [.38, -.3]].forEach(([x, ry]) => { const s = box(.36, .24, .025, M.screen, x, .48, .36); s.rotation.y = ry; g.add(s, box(.03, .06, .03, M.navy2, x, .42, .36)); });
        const racks = grp(.92, .03, .08); racks.add(box(.26, .95, .3, M.rack, 0, 0, -.2), box(.26, .95, .3, M.rack, 0, 0, .14), box(.28, .03, .66, M.navy2, 0, .95, -.03));
        const big = grp(0, .72, .36); big.add(box(.06, .12, .04, M.navy, 0, 0, 0), box(.56, .3, .025, M.screen, 0, .12, 0), box(.6, .34, .015, M.navy2, 0, .1, -.015));
        g.add(racks, big);
        return { g, grow: [racks, big], tick() {} };
      },
      pipe() {   // pipelines: an insulated line on H-frame supports with a valve station; a second line and a pump station as it grows
        const g = grp(), hframe = (x, z, h, w) => { const f = grp(x, 0, z); f.add(box(.08, .03, w + .1, M.concrete), cyl(.018, .018, h, M.steel, 0, .03, -w / 2, 8), cyl(.018, .018, h, M.steel, 0, .03, w / 2, 8), box(.05, .04, w + .06, M.navy2, 0, h - .04, 0)); return f; };
        [-.85, -.3, .3, .85].forEach(x => g.add(hframe(x, -.2, .3, .34)));
        const p = mesh(new THREE.CylinderGeometry(.13, .13, 2.2, 24), M.steel, 0, .39, -.2); p.rotation.z = Math.PI / 2; g.add(p);
        [-.55, .55].forEach(x => { const f = torus(.15, .03, M.navy, x, .39, -.2, 24); f.rotation.y = Math.PI / 2; g.add(f); });
        [-.98, -.7, -.42, .42, .7, .98].forEach(x => { const b = torus(.132, .006, M.navy2, x, .39, -.2, 24); b.rotation.y = Math.PI / 2; g.add(b); });
        g.add(box(.2, .32, .3, M.navy2, 0, .23, -.2), cyl(.03, .03, .3, M.navy, 0, .55, -.2, 8)); const wh = torus(.13, .024, M.gold, 0, .86, -.2, 28); wh.rotation.x = Math.PI / 2; g.add(wh);
        g.add(box(.08, .08, .06, M.white, -.22, .5, -.2), disc(.03, .01, M.dark, -.22, .54, -.165, 12));   // a pressure gauge
        const line2 = grp(0, 0, .3); [-.8, -.1].forEach(x => line2.add(hframe(x, 0, .2, .24)));
        const p2 = mesh(new THREE.CylinderGeometry(.11, .11, 1.3, 20), M.steel, -.45, .3, 0); p2.rotation.z = Math.PI / 2; line2.add(p2, cyl(.11, .11, .55, M.steel, .2, .19, 0, 20));
        const fl = torus(.13, .025, M.navy, .2, .62, 0, 24); fl.rotation.x = Math.PI / 2; line2.add(fl);
        const station = grp(.62, 0, .62); station.add(box(.5, .42, .4, M.white), box(.52, .05, .42, M.navy, 0, .42, 0), box(.12, .22, .01, M.gold, 0, 0, .205), box(.3, .05, .01, M.dark, 0, .3, .205), cyl(.04, .04, .12, M.steel, .14, .47, -.08, 12));
        g.add(line2, station);
        return { g, grow: [line2, station], tick() {} };
      }
    };

    // ---------- the ScaleIQ core: a stepped octagonal hub with gold edges and a slowly turning crystal ----------
    const coreGold = std(GOLD, .3, .6, { emissive: GOLD, emissiveIntensity: .9 }); disposables.push(coreGold);
    const edgeM = track(new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: .9 }));
    const glassM = track(new THREE.MeshStandardMaterial({ color: 0xFBF6EA, roughness: .12, metalness: .15, transparent: true, opacity: .86, emissive: GOLD, emissiveIntensity: .35 }));
    const core = grp(); world.add(core);
    // the stand carries the ScaleIQ name around its white side, in the logo face
    const paintName = (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#16304B'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `700 ${Math.round(h * .5)}px Orbitron, Inter, sans-serif`; const n = 4; for (let k = 0; k < n; k++) { const x = (k + .5) * w / n; c.fillText('S C A L E I Q', x, h * .54);
        c.fillStyle = '#D8B25A'; c.beginPath(); const dx = x + w / n / 2; c.moveTo(dx, h * .4); c.lineTo(dx + 9, h * .54); c.lineTo(dx, h * .68); c.lineTo(dx - 9, h * .54); c.fill(); c.fillStyle = '#16304B'; }
      c.fillStyle = '#D8B25A'; c.fillRect(0, 0, w, 4); };
    const nameTex = tex(4096, 112, paintName); track(nameTex);
    if (document.fonts && document.fonts.load) document.fonts.load('700 56px Orbitron').then(() => { paintName(nameTex.image.getContext('2d'), 4096, 112); nameTex.needsUpdate = true; }).catch(() => {});
    const nameM = track(new THREE.MeshStandardMaterial({ map: nameTex, roughness: .6, metalness: .05 }));
    core.add(flatSprite(shadowTex, 9.5), cyl(3.17, 3.17, .06, M.navy, 0, 0, 0, 72), mesh(new THREE.CylinderGeometry(3.0, 3.06, .5, 120), [nameM, M.white, M.white], 0, .27, 0));
    const pr = torus(2.55, .028, M.gold, 0, .53, 0, 96); pr.rotation.x = Math.PI / 2; core.add(pr);
    const oct = (r, h, m, y) => { const o = cyl(r, r, h, m, 0, y, 0, 8); o.rotation.y = Math.PI / 8; core.add(o); const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry), edgeM); e.position.copy(o.position); e.rotation.copy(o.rotation); core.add(e); return o; };
    oct(1.6, .3, M.navy2, .52); oct(1.12, 1.2, M.navy, .82); oct(1.24, .07, coreGold, 2.02); oct(.82, .22, M.navy2, 2.09);
    core.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), track(new THREE.ShadowMaterial({ opacity: .09 }))); ground.rotation.x = -Math.PI / 2; ground.position.y = .004; ground.receiveShadow = true; world.add(ground);
    const crystal = mesh(new THREE.OctahedronGeometry(.55, 0), glassM, 0, 3.13, 0); crystal.scale.set(1, 1.4, 1);
    crystal.add(new THREE.LineSegments(new THREE.EdgesGeometry(crystal.geometry), edgeM)); core.add(crystal);
    const haloM = track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: .5 })), halo = new THREE.Sprite(haloM); halo.scale.setScalar(3); halo.position.set(0, 3.13, 0); core.add(halo);
    const waveM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false }));
    const wave = torus(1, .035, waveM, 0, .55, 0, 96); wave.rotation.x = Math.PI / 2; core.add(wave);

    // a faint field of navy dots across the ground: the network the companies sit in (no planets, no orbits)
    const dotPts = []; for (let r = 3.7; r < 16; r += .95) { const n = Math.round(r * TAU / .95); for (let k = 0; k < n; k++) { const a = k / n * TAU + r; dotPts.push(new THREE.Vector3(Math.cos(a) * r, .02, Math.sin(a) * r)); } }
    const dotM = track(new THREE.PointsMaterial({ color: NAVY, size: .075, transparent: true, opacity: .2, depthWrite: false }));
    world.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(dotPts), dotM));

    // ---------- companies, their links to the core, and the links between them ----------
    const linkM = [], cos = KINDS.map((kind, i) => {
      const a = -Math.PI / 2 + i * TAU / KINDS.length + .22, root = grp(), body = MODELS[kind]();
      const ringM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 }));
      const slab = mesh(new THREE.CylinderGeometry(1.66, 1.68, .16, 64), [M.concrete, M.pad, M.concrete], 0, .18, 0); slab.receiveShadow = true;   // a light site pad on a thin navy plinth
      root.add(flatSprite(shadowTex, 5), cyl(1.7, 1.74, .1, M.navy2, 0, 0, 0, 64), slab); const rimM = track(std(0xA9B6C4, .35, .5, { emissive: GOLD, emissiveIntensity: 0 })), rimT = torus(1.66, .035, rimM, 0, .26, 0, 72); rimT.rotation.x = Math.PI / 2; root.add(rimT);   // the rim turns gold when the company joins
      const ring = torus(1.9, .04, ringM, 0, .03, 0, 80); ring.rotation.x = Math.PI / 2; root.add(ring);
      body.g.position.y = .28; body.g.scale.setScalar(1.5); root.add(finish(body.g));
      root.rotation.y = Math.PI / 2 - a;   // model front (+z) faces outward
      world.add(root);
      const p0 = new THREE.Vector3(Math.cos(a) * 3.1, .22, Math.sin(a) * 3.1), p2 = new THREE.Vector3(Math.cos(a) * (R - 1.8), .22, Math.sin(a) * (R - 1.8));
      const curve = new THREE.QuadraticBezierCurve3(p0, p0.clone().lerp(p2, .5).setY(.6), p2);
      const m = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .9 })); linkM.push(m);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .045, 6, false), m); tube.geometry.setDrawRange(0, 0); world.add(tube);
      return { a, root, body, ring, ringM, rimM, curve, tube };
    });
    const arcs = PAIRS.map(([i, j]) => {
      const A = cos[i], B = cos[j], pa = new THREE.Vector3(Math.cos(A.a) * R, .3, Math.sin(A.a) * R), pb = new THREE.Vector3(Math.cos(B.a) * R, .3, Math.sin(B.a) * R);
      const dir = pb.clone().sub(pa), d = dir.length(); dir.normalize();
      const s = pa.clone().addScaledVector(dir, 1.6), e = pb.clone().addScaledVector(dir, -1.6), mid = s.clone().lerp(e, .5); mid.y = 1.8 + .52 * d;   // high enough that tags clear the core label
      const curve = new THREE.QuadraticBezierCurve3(s, mid, e), m = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .95 }));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, .04, 6, false), m); tube.geometry.setDrawRange(0, 0); world.add(tube);
      return { curve, tube, m, top: curve.getPoint(.5) };
    });

    // pulses: a small gold bead with a soft glow
    const beadG = new THREE.SphereGeometry(.1, 12, 10);
    const pulse = () => { const g = grp(), bm = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true })), sm = track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
      const sp = new THREE.Sprite(sm); sp.scale.setScalar(.95); g.add(new THREE.Mesh(beadG, bm), sp); g.visible = false; world.add(g);
      return { g, set(p, o) { g.visible = o > .01; if (!g.visible) return; g.position.copy(p); bm.opacity = o; sm.opacity = o * .9; } }; };
    const corePulses = cos.map(pulse), arcPulses = arcs.map(() => [pulse(), pulse()]);

    // ---------- energy clients: who the whole group serves. They rise outside the ring in the universe step ----------
    const RC = R + 5.4, angAt = x => -Math.PI / 2 + x * TAU / KINDS.length + .22;
    const ECL = [
      { kind: 'grid', at: 4.5, by: [2], label: '' },                                                   // shown first (with the zoom); served by one company, the usual case
      { kind: 'refinery', at: 6.5, by: [6], label: 'A refinery, served by our company' },
      { kind: 'utility', at: 1.5, by: [1, 4, 5], label: 'A power utility, served by our companies together' }   // the occasional joint case
    ];
    const lattice = (rb, h, x, y, z) => { const m = mesh(new THREE.CylinderGeometry(rb * .18, rb, h, 4, 4, true), M.lattice, x, y + h / 2, z); m.rotation.y = Math.PI / 4; return m; };
    const CLIENT_MODELS = {
      refinery() { const g = grp();
        [[-.55, -.25, .32, 2.7], [.15, -.5, .26, 2.0], [-.1, .2, .2, 1.5]].forEach(([x, z, r, h]) => { g.add(cyl(r, r, h, M.white, x, 0, z, 20)); [.35, .62, .88].forEach(f => { const q = torus(r + .02, .02, M.gold, x, h * f, z, 24); q.rotation.x = Math.PI / 2; g.add(q); }); });
        g.add(cyl(.52, .52, .62, M.white, .75, 0, .55, 28), cyl(.53, .53, .05, M.navy, .75, .62, .55, 28), cyl(.4, .4, .5, M.white, -.55, 0, .75, 24), cyl(.41, .41, .05, M.navy, -.55, .5, .75, 24));
        g.add(box(1.8, .08, .16, M.steel, 0, 1.0, .02), cyl(.05, .06, 2.4, M.navy, 1.0, 0, -.6, 8), mesh(new THREE.SphereGeometry(.09, 10, 8), M.lamp, 1.0, 2.45, -.6));
        return g; },
      utility() { const g = grp(), pts = []; for (let k = 0; k <= 12; k++) { const y = k / 12 * 2.3; pts.push(new THREE.Vector2(.5 + .32 * Math.pow((y - 1.5) / 1.5, 2), y)); }
        const tower = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), track(std(WHITE, .6, .05, { side: THREE.DoubleSide }))); tower.position.set(-.5, 0, -.25); g.add(tower);
        g.add(box(1.1, .75, .75, M.white, .55, 0, .3), box(1.12, .16, .77, M.navy, .55, .48, .3), cyl(.09, .13, 2.1, M.white, .95, 0, -.4, 14), cyl(.1, .1, .1, M.gold, .95, 2.0, -.4, 14), lattice(.3, 1.9, -.85, 0, .8));
        return g; },
      grid() { const g = grp(); g.add(lattice(.34, 2.3, -.8, 0, -.4), lattice(.34, 2.3, .8, 0, -.4));
        [[-.45, .45], [.1, .45], [.65, .45]].forEach(([x, z]) => g.add(box(.42, .5, .42, M.navy2, x, 0, z), cyl(.06, .06, .3, M.white, x, .5, z, 8), cyl(.05, .05, .05, M.gold, x, .8, z, 8)));
        const wire = track(new THREE.LineBasicMaterial({ color: NAVY, transparent: true, opacity: .55 }));
        [2.0, 1.75].forEach(y => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.4, y - .2, -.4), new THREE.Vector3(-.8, y, -.4), new THREE.Vector3(0, y - .25, -.4), new THREE.Vector3(.8, y, -.4), new THREE.Vector3(1.4, y - .2, -.4)]), wire)));
        g.add(box(1.7, .05, .05, M.steel, .1, .3, .05));
        return g; }
    };
    const eclients = ECL.map((ec, k) => {
      const a = angAt(ec.at), root = grp(Math.cos(a) * RC, 0, Math.sin(a) * RC); root.rotation.y = Math.PI / 2 - a + Math.PI;   // faces the ring
      root.add(flatSprite(shadowTex, 5.6), cyl(1.95, 2.02, .26, std(0xE7ECF1, .6, .05), 0, 0, 0, 56)); const rr = torus(1.95, .03, M.navy, 0, .26, 0, 72); rr.rotation.x = Math.PI / 2; root.add(rr);
      const body = CLIENT_MODELS[ec.kind](); body.position.y = .28; body.scale.setScalar(1.45); root.add(finish(body)); root.visible = false; world.add(root);
      const cp = new THREE.Vector3(Math.cos(a) * RC, 0, Math.sin(a) * RC);
      // ScaleIQ brings the client: a high gold arch from the hub to the client
      const c0 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 2.4, 0), new THREE.Vector3(cp.x * .5, 7.5, cp.z * .5), new THREE.Vector3(cp.x * .9, 3.2, cp.z * .9));
      const coreM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .9 })), coreTube = new THREE.Mesh(new THREE.TubeGeometry(c0, 60, .05, 6, false), coreM); coreTube.geometry.setDrawRange(0, 0); world.add(coreTube);
      // then the companies serve it: an arc from each one to the client
      const serve = ec.by.map(i => { const ca = cos[i].a, pa = new THREE.Vector3(Math.cos(ca) * R, .3, Math.sin(ca) * R), dir = cp.clone().setY(.3).sub(pa), d = dir.length(); dir.normalize();
        const s0 = pa.clone().addScaledVector(dir, 1.75), e0 = cp.clone().setY(.3).addScaledVector(dir, -2.05), mid = s0.clone().lerp(e0, .5); mid.y = 1.4 + .32 * d;
        const curve = new THREE.QuadraticBezierCurve3(s0, mid, e0), tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 60, .045, 6, false), coreM); tube.geometry.setDrawRange(0, 0); world.add(tube);
        return { curve, tube, bead: pulse() }; });
      return { root, a, cp, coreTube, c0, serve, mat: coreM, top: [cp.x, 4.6, cp.z] };
    });
    const EK = eclients.length;
    // the finale: a gold boundary draws around everything and the ground inside takes a soft gold tint
    const PR = RC + 2.7, packPts = []; for (let k = 0; k < 96; k++) { const a = k / 96 * TAU; packPts.push(new THREE.Vector3(Math.cos(a) * PR, .06, Math.sin(a) * PR)); }
    const packM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .9 })), packRing = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(packPts, true), 288, .08, 8, true), packM);
    packRing.geometry.setDrawRange(0, 0); world.add(packRing);
    const tintTex = tex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(216,178,90,.08)'); g.addColorStop(.82, 'rgba(216,178,90,.16)'); g.addColorStop(.97, 'rgba(216,178,90,.32)'); g.addColorStop(1, 'rgba(216,178,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }); track(tintTex);
    const tintM = track(new THREE.MeshBasicMaterial({ map: tintTex, transparent: true, opacity: 0, depthWrite: false })), tint = new THREE.Mesh(new THREE.CircleGeometry(PR, 128), tintM); tint.rotation.x = -Math.PI / 2; tint.position.y = .012; world.add(tint);

    // ---------- state: every channel is computed from (step, time since the step began, values when it began) ----------
    // per company: V shown out in the field, Q acquired (stand rim turns gold), A brought into the group, L linked to the core,
    //              G grown, Rg its own ring lit (independent), B a new client won
    const N = cos.length, K = arcs.length, FOC = 5;                 // FOC: the company the Grow step zooms in on (control room), chosen so the camera barely has to turn
    const P3 = (i, y) => [Math.cos(cos[i].a) * R, y, Math.sin(cos[i].a) * R], OUT = i => Math.PI / 2 - cos[i].a;
    const OTHERS = cos.map((c, i) => i).filter(i => i !== FOC), OG = cum([0, .4, .37, .34, .32, .3]);
    const GROW_AT = cos.map((c, i) => i === FOC ? 6.5 : 9.6 + OG[OTHERS.indexOf(i)] + .95);   // when each company has received its capital and grows
    const CAP_AT = cos.map((c, i) => i === FOC ? .9 : GROW_AT[i] - .95);                       // when its capital leaves the core
    const PPL_AT = [2.0, 2.15, 2.3];
    // what ScaleIQ gives, in the close-up: capital (.9), people (2.0), new clients (3.7), a network of peer companies (5.0), then it grows (6.5)
    const CLIENT_AT = cos.map((c, i) => i === FOC ? 3.7 : GROW_AT[i] + .3), PEER_AT = 5.0, PEERS = [FOC - 1, FOC + 1];
    const ARC_AT = [2.0, 5.0, 8.0];                                   // three examples of our companies working with each other, one at a time
    // energy clients, one at a time: it rises, ScaleIQ reaches it (the client comes through ScaleIQ), then its companies link in one by one
    const EC_T = [11.2, 18.4, 24.4], EC_SHOW = EC_T, EC_CORE = EC_T.map(x => x + .9), EC_SERVE = EC_T.map(x => x + 2.1), SERVE_LEN = 2.6;
    const PACK_AT = 30.6;                                              // the end: one boundary around everything, the universe packs together                     // when each link between companies starts drawing
    // out in the field: each company starts scattered beyond the ring, on its own
    const FAR = cos.map((c, i) => ({ r: R + 3.6 + (i % 3) * .6, a: c.a + (i % 2 ? .16 : -.14) }));
    const S = { V: Array(N).fill(0), Q: Array(N).fill(0), A: Array(N).fill(0), L: Array(N).fill(0), G: Array(N).fill(0), Rg: Array(N).fill(0), B: Array(N).fill(0), H: [0, 0, 0],
      P: Array(K).fill(0), Pk: 0, Cv: Array(EK).fill(0), Cl: Array(EK).fill(0), Cs: Array(EK).fill(0), D: 0, C: 0, F: 1, cy: -2.1, ce: .34, cd: .8, fx: 0, fy: 1.2, fz: 0 };
    const PER = ['V', 'Q', 'A', 'L', 'G', 'Rg', 'B'];
    let from = JSON.parse(JSON.stringify(S)), step = -1, stepT = 0, acqOff = 1.8;
    const reachT = (i, t) => t - (acqOff + ARR[i]);                // seconds since ScaleIQ reached out to company i
    function compute(t) {
      const f = from;
      if (step === 0) {                                   // Acquire
        if (acqOff > 1.8 && t < .6) { const k = 1 - eio(t / .55);  // the previous loop leaves together, quickly
          PER.forEach(n => { for (let i = 0; i < N; i++) S[n][i] = f[n][i] * k; }); for (let j = 0; j < 3; j++) S.H[j] = f.H[j] * k;
          for (let k2 = 0; k2 < K; k2++) S.P[k2] = f.P[k2] * k; for (let e = 0; e < EK; e++) { S.Cv[e] = f.Cv[e] * k; S.Cl[e] = f.Cl[e] * k; S.Cs[e] = f.Cs[e] * k; } S.Pk = f.Pk * k; S.D = f.D * k; S.C = f.C * k; S.F = 1 - (1 - f.F) * k; return; }
        const o = acqOff - 1.8;
        for (let i = 0; i < N; i++) { const r = reachT(i, t);
          S.V[i] = e3((t - o - .3 - i * .07) / .8); S.Q[i] = e3((r - .8) / .4); S.A[i] = cl((r - .95) / 1.25); S.L[i] = e3((r - 2.0) / .6);
          S.G[i] = 0; S.Rg[i] = 0; S.B[i] = 0; }
        S.H.fill(0); S.P.fill(0); S.Cv.fill(0); S.Cl.fill(0); S.Cs.fill(0); S.Pk = 0; S.D = 0; S.C = 0; S.F = 1;
      } else if (step === 1) {                            // Grow independently
        for (let i = 0; i < N; i++) {
          ['V', 'Q', 'A', 'L'].forEach(n => { S[n][i] = val(f[n][i], 1, t, 0, .5); });
          S.G[i] = Math.max(f.G[i] * (1 - e3(t / .35)), eback((t - GROW_AT[i]) / .85));
          S.Rg[i] = Math.max(f.Rg[i] * (1 - e3(t / .35)), e3((t - GROW_AT[i] - .45) / .7));
          S.B[i] = Math.max(f.B[i] * (1 - e3(t / .35)), e3((t - CLIENT_AT[i]) / .7));
        }
        for (let j = 0; j < 3; j++) S.H[j] = Math.max(f.H[j] * (1 - e3(t / .35)), cl((t - PPL_AT[j]) / 1.6));
        for (let k = 0; k < K; k++) S.P[k] = val(f.P[k], 0, t, 0, .5);
        for (let e = 0; e < EK; e++) { S.Cv[e] = val(f.Cv[e], 0, t, 0, .5); S.Cl[e] = val(f.Cl[e], 0, t, 0, .5); S.Cs[e] = val(f.Cs[e], 0, t, 0, .5); } S.Pk = val(f.Pk, 0, t, 0, .5);
        S.D = t < 12.2 ? val(f.D, 0, t, 0, .4) : val(0, 1, t, 12.2, 1.4, eio);   // once everyone has grown, the core steps back…
        S.F = t < 12.2 ? val(f.F, 1, t, 0, .6) : val(1, .45, t, 12.2, 1.4, eio);  // …and its lines fade: help, not control
        S.C = val(f.C, 0, t, 0, 1.2, eio);
      } else if (step === 2) {                            // The ScaleIQ universe
        for (let i = 0; i < N; i++) PER.forEach(n => { S[n][i] = val(f[n][i], 1, t, 0, .6); });
        for (let j = 0; j < 3; j++) S.H[j] = val(f.H[j], 1, t, 0, .6);
        for (let k = 0; k < K; k++) S.P[k] = Math.max(f.P[k] * (1 - e3(t / .3)), e3((t - ARC_AT[k]) / .9));
        for (let e = 0; e < EK; e++) { const k0 = 1 - e3(t / .3); S.Cv[e] = Math.max(f.Cv[e] * k0, e3((t - EC_SHOW[e]) / .8)); S.Cl[e] = Math.max(f.Cl[e] * k0, e3((t - EC_CORE[e]) / .9)); S.Cs[e] = Math.max(f.Cs[e] * k0, cl((t - EC_SERVE[e]) / SERVE_LEN)); }
        S.Pk = Math.max(f.Pk * (1 - e3(t / .3)), eio((t - PACK_AT) / 2.2));
        S.D = val(f.D, 1, t, 0, .6); S.C = val(f.C, 1, t, 0, 2.8, eio); S.F = val(f.F, .35, t, .5, 1);
      }
    }

    // ---------- camera: shots per step, joined by smooth moves (no cuts). A shot = [start, move time, focus, yaw, elevation, distance, drift]
    //   focus is a point, or a number = how far in front of the core to aim (keeps near companies in frame on wide shots)
    //   distance is a share of the distance that fits the ring: 1 = the ring, ~.3 = a close-up
    const pairMid = k => { const a = P3(PAIRS[k][0], 0), b = P3(PAIRS[k][1], 0); return [(a[0] + b[0]) / 2, 1.2, (a[2] + b[2]) / 2]; };
    const pairYaw = (k, ref) => { const m = pairMid(k), a = P3(PAIRS[k][0], 0), b = P3(PAIRS[k][1], 0);   // of the two sides, the one nearer the camera
      const y = Math.hypot(m[0], m[2]) > 2 ? Math.atan2(m[0], m[2]) : Math.atan2(-(b[2] - a[2]), b[0] - a[0]), d = v => Math.abs(Math.atan2(Math.sin(v - ref), Math.cos(v - ref)));
      return d(y) <= d(y + Math.PI) ? y : y + Math.PI; };
    const ecFocus = e => { const c = eclients[e].cp; return [c.x * .7, 1.4, c.z * .7]; }, ecYaw = e => Math.atan2(eclients[e].cp.x, eclients[e].cp.z);
    const SHOTS = [
      [ [0, 2.4, [0, 1.2, 0], -2.1, .34, .8, .04],                       // a calm medium view of the hub, companies already out in the field
        [.4, 2.4, 1.0, -1.85, .4, 1.3, .045],                          // ease back wide as ScaleIQ reaches out to each company
        [3.4, 2.6, 1.0, -1.45, .38, 1.0, .03] ],                        // settle in as the group forms around the hub (all land by 4.4)
      [ [0, 3.4, P3(FOC, .8), OUT(FOC) + .3, .38, .74, .025],          // glide in on one company: capital, people, new clients arrive
        [4.6, 2.6, P3(FOC, 1.0).map((v, k) => k === 1 ? v : v * .82), OUT(FOC) + .42, .44, .9, .02],   // ease out a little: its peer companies link up, then it grows
        [8.4, 3.2, 1.0, OUT(FOC) + .55, .46, 1.0, .03],                 // pull back: every company is backed the same way
        [11.8, 2.8, .8, OUT(FOC) + .75, .4, .92, .03] ],                // closer on the core as it steps back
      [ [0, 3.0, .8, -.62, .62, 1.0, -.02],                    // rise (from here the camera keeps turning one way, back to where Acquire starts)
        [1.6, 3.0, .7, -.75, .52, .86, -.02],                           // a calm medium view: our companies link up with each other, one example at a time
        [10.2, 2.8, .8, -.95, .5, 1.0, -.02],                           // pull back: the first energy client rises
        [12.4, 2.8, ecFocus(0), ecYaw(0), .46, 1.02, -.02],               // zoom: ScaleIQ reaches the grid operator, our company serves it
        [17.8, 3.0, .8, -1.4, .5, 1.0, -.03],                           // wide, slow: the refinery, then the utility
        [30.0, 3.0, .6, -1.95, .66, 1.0, -.03] ]                        // high and calm: the whole ScaleIQ universe, packed together
    ];
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    function shotAt(sh, t) { const [at, , f, cy, el, d, dr] = sh, y = cy + dr * Math.max(0, t - at);
      const fp = Array.isArray(f) ? f : [Math.sin(y) * f, .55, Math.cos(y) * f]; return { cy: y, ce: el, cd: d, fx: fp[0], fy: fp[1], fz: fp[2] }; }
    function computeCam(t) {
      if (step < 0) return; const shots = SHOTS[step]; let i = 0; while (i + 1 < shots.length && t >= shots[i + 1][0]) i++;
      Object.assign(S, camState(shots, i, t));
    }
    function camState(shots, i, t) {
      const cur = shotAt(shots[i], t), prev = i === 0 ? from : camState(shots, i - 1, shots[i][0]), k = eio((t - shots[i][0]) / shots[i][1]), o = { cy: prev.cy + wrap(cur.cy - prev.cy) * k };
      ['ce', 'cd', 'fx', 'fy', 'fz'].forEach(n => { o[n] = prev[n] + (cur[n] - prev[n]) * k; }); return o;
    }

    // ---------- the things that show the story ----------
    // Acquire: a gold line reaches from the core to each company, a bead running ahead of it
    const beamG = new THREE.CylinderGeometry(.06, .06, 1, 10); beamG.translate(0, .5, 0); beamG.rotateX(Math.PI / 2);   // unit length along +z
    const beamM = cos.map(() => track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 })));
    const beams = cos.map((c, i) => { const b = new THREE.Mesh(beamG, beamM[i]); b.visible = false; world.add(b); return b; });
    const reachPulses = cos.map(() => pulse());
    // Grow: capital (a gold block), people (three small figures), a new client (a small building that links to the company)
    const capM = track(std(GOLD, .3, .7, { emissive: GOLD, emissiveIntensity: .3 })), capG = new THREE.BoxGeometry(.42, .26, .3);
    const caps = cos.map(() => { const m = mesh(capG, capM); m.visible = false; world.add(m); return m; });
    // three engineers in coveralls and hard hats (the middle one in gold)
    const people = [0, 1, 2].map(j => { const g = grp(), suit = j === 1 ? M.gold : M.navy, hatM = j === 1 ? M.white : M.gold;
      g.add(flatSprite(shadowTex, .7), cyl(.034, .04, .34, M.navy2, -.05, 0, 0, 10), cyl(.034, .04, .34, M.navy2, .05, 0, 0, 10), cyl(.1, .085, .32, suit, 0, .32, 0, 16), cyl(.06, .1, .05, suit, 0, .63, 0, 16));
      [-1, 1].forEach(s => { const a = cyl(.026, .032, .3, suit, s * .115, .33, 0, 10); a.rotation.z = s * .12; g.add(a); });
      const hat = mesh(new THREE.SphereGeometry(.082, 16, 8, 0, TAU, 0, Math.PI / 2), hatM, 0, .77, 0);
      g.add(cyl(.035, .035, .05, M.white, 0, .66, 0, 10), mesh(new THREE.SphereGeometry(.068, 16, 12), M.white, 0, .76, 0), hat, cyl(.1, .1, .012, hatM, 0, .765, 0, 20));
      g.traverse(o => { if (o.isMesh && o.geometry.type !== 'PlaneGeometry') o.castShadow = true; });
      g.scale.setScalar(1.9); g.visible = false; world.add(g); return g; });
    // new clients: a small client building rises beside each company and links to it (business development)
    const clients = cos.map((c, i) => { const a = c.a + .3, r = R + 2.9, g = grp(Math.cos(a) * r, 0, Math.sin(a) * r);
      g.add(flatSprite(shadowTex, 1.9), box(.82, .03, .66, M.concrete), boxM(.72, .66, .56, [M.win, M.win, M.white, M.white, M.win, M.win], 0, .03, 0), box(.74, .05, .58, M.navy, 0, .69, 0), box(.2, .07, .16, M.steel, -.15, .74, -.08), box(.2, .26, .02, M.glass, 0, .03, .285), box(.26, .02, .1, M.navy2, 0, .3, .32)); finish(g); g.rotation.y = Math.PI / 2 - a; g.visible = false; world.add(g);
      const s0 = new THREE.Vector3(Math.cos(a) * (r - .35), .14, Math.sin(a) * (r - .35)), e0 = new THREE.Vector3(Math.cos(c.a + .12) * (R + 1.7), .14, Math.sin(c.a + .12) * (R + 1.7));
      const m = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .85 })), tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(s0, e0), 12, .035, 6, false), m); tube.geometry.setDrawRange(0, 0); world.add(tube);
      return { g, tube }; });
    // a network of peers: dotted gold paths from the company in the close-up to its two neighbours
    const dotG = new THREE.SphereGeometry(.07, 8, 6), peerM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 }));
    const peerPaths = PEERS.map(j => { const A = cos[FOC].a, B = cos[j].a, pa = new THREE.Vector3(Math.cos(A) * R, .35, Math.sin(A) * R), pb = new THREE.Vector3(Math.cos(B) * R, .35, Math.sin(B) * R), dir = pb.clone().sub(pa).normalize();
      const s0 = pa.clone().addScaledVector(dir, 1.85), e0 = pb.clone().addScaledVector(dir, -1.85), mid = s0.clone().lerp(e0, .5); mid.y = 1.3;
      const curve = new THREE.QuadraticBezierCurve3(s0, mid, e0), dots = []; for (let k = 0; k <= 16; k++) { const d = mesh(dotG, peerM); d.position.copy(curve.getPoint(k / 16)); d.visible = false; world.add(d); dots.push(d); }
      return { curve, dots }; });
    const steelC = new THREE.Color(0xA9B6C4), goldC = new THREE.Color(GOLD);

    // ---------- notes: short labels pinned to 3D points (only the universe step uses words) ----------
    const notes = [], note = () => {};
    // Re-rate: while a gold arc joins two companies, each of the two is named by its industry
    const tag = (stepN, txt, anchor, t0, t1) => { if (!ov) return; const el = document.createElement('span'); el.className = 'sxm-tag sxm-ind'; el.textContent = txt; ov.appendChild(el); notes.push({ stepN, el, anchor, t0, t1 }); };
    // Re-rate: every company is named by its industry from the start of the step to its end
    cos.forEach((c, i) => tag(2, INDUSTRY[KINDS[i]], () => { const p = c.root.position; return [p.x, 3.5, p.z]; }, () => .3, () => 99));
    PAIRS.forEach(([, , txt], k) => note(2, txt, () => { const p = arcs[k].top; return [p.x, p.y, p.z]; }, () => ARC_AT[k] + .8, () => (ARC_AT[k + 1] || EC_T[0]) - .3));
    note(2, 'A new client, through ScaleIQ', () => eclients[0].top, () => EC_CORE[0] + .6, () => EC_SERVE[0] + .9);
    note(2, 'Served by our company', () => eclients[0].top, () => EC_SERVE[0] + 1.4, () => EC_T[1] - .3);
    [1, 2].forEach(e => note(2, ECL[e].label, () => eclients[e].top, () => EC_SERVE[e] + 1.2, () => (EC_T[e + 1] || PACK_AT) - .3));
    const at3 = (o, dy) => () => [o.position.x, o.position.y + dy, o.position.z];
    note(1, 'Capital', at3(caps[FOC], .55), () => CAP_AT[FOC] + .1, () => CAP_AT[FOC] + 1.0);
    note(1, 'People', at3(people[1], 1.7), () => PPL_AT[0] + .25, () => PPL_AT[2] + 1.9);
    note(1, 'New clients', at3(clients[FOC].g, 1.5), () => CLIENT_AT[FOC] + .35, () => CLIENT_AT[FOC] + 1.3);
    note(1, 'Peer network', () => { const p = peerPaths[0].curve.getPoint(.5); return [p.x, p.y + .5, p.z]; }, () => PEER_AT + .5, () => PEER_AT + 1.5);
    note(2, 'The ScaleIQ universe', () => [0, 5.6, 0], () => PACK_AT + 1.4, () => 99, 'sxm-big');

    // ---------- sizing and the camera ----------
    let W = 1, H = 1, yaw = 0, vel = 0, drag = null, raf = 0, visible = false, last = 0, shadowN = -1;
    const v3 = new THREE.Vector3(), tmp = new THREE.Vector3();
    function placeCamera() {
      const el = S.ce, vf = THREE.MathUtils.degToRad(camera.fov), asp = W / H, cy = S.cy + yaw;   // a drag turns the camera around its focus
      const Rs = 12.4 + (5.8 * Math.max(...S.Cv) + 2.9 * S.Pk) * cl((S.cd - .85) / .15),   // close-ups frame the ring only; wide shots also take in the energy clients
         halfV = Rs * Math.sin(el) + 2.8 * Math.cos(el) + .8;   // how much of the scene must fit, for this angle
      const hf = 2 * Math.atan(Math.tan(vf / 2) * asp), dist = Math.max(Rs / Math.tan(hf / 2), halfV / Math.tan(vf / 2)) * S.cd * (W < 700 ? 1.12 + Math.max(0, 1 - S.cd) * 1.2 : 1), h = Math.cos(el) * dist;   // phones: a touch wider so the outer companies stay in frame
      camera.position.set(S.fx + Math.sin(cy) * h, S.fy + Math.sin(el) * dist, S.fz + Math.cos(cy) * h); camera.lookAt(S.fx, S.fy, S.fz);
    }
    const toScreen = p => { v3.set(p[0], p[1], p[2]).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; };
    const fadeEnds = u => Math.min(1, Math.sin(Math.PI * Math.min(1, u * 1.02)) * 3);

    function draw(now) {
      const time = now / 1000, t = step < 0 ? 0 : reduce.matches ? 99 : (now - stepT) / 1000 * SPEED[step], still = reduce.matches;
      if (step >= 0) compute(t); computeCam(t);
      for (let i = 0; i < N; i++) {
        const c = cos[i], v = S.V[i], k = eio(S.A[i]), sc = e3(v), fr = FAR[i], rad = fr.r + (R - fr.r) * k, ang = fr.a + (c.a - fr.a) * k;
        c.root.visible = v > .001; c.root.scale.setScalar(Math.max(.001, sc)); c.root.position.set(Math.cos(ang) * rad, -.6 * (1 - sc), Math.sin(ang) * rad);
        c.rimM.color.copy(steelC).lerp(goldC, S.Q[i]); c.rimM.emissiveIntensity = .5 * S.Q[i] + 1.2 * S.Q[i] * (1 - S.Q[i]) * 4 * (1 - k);   // flashes as it joins
        const gr = Math.max(.0001, S.G[i]); c.body.grow.forEach(p => { p.scale.setScalar(gr); p.visible = S.G[i] > .002; });
        c.ringM.opacity = .95 * S.Rg[i]; c.ring.scale.setScalar(1 + .12 * (1 - S.Rg[i]));
        c.body.tick(still ? 0 : time, S.G[i]);
        c.tube.geometry.setDrawRange(0, Math.floor(S.L[i] * 40) * 6 * 6); linkM[i].opacity = .9 * S.F;
        // Acquire: the reach line from the core to where the company is now
        const r = step === 0 && !still ? reachT(i, t) : -1, onBeam = r >= 0 && S.L[i] < .99;
        if (onBeam) { const cx = c.root.position.x, cz = c.root.position.z, d = Math.hypot(cx, cz), ux = cx / d, uz = cz / d, reach = e3(r / .8);
          const tipD = 3.1 + (d - 1.8 - 3.1) * reach, bm = beams[i];
          bm.position.set(ux * 3.1, .3, uz * 3.1); bm.lookAt(ux * tipD, .3, uz * tipD); bm.scale.set(1, 1, Math.max(.001, tipD - 3.1)); beamM[i].opacity = .95 * (1 - S.L[i]);
          reachPulses[i].set(v3.set(ux * tipD, .3, uz * tipD), r < .85 ? 1 : 0); } else { beamM[i].opacity = 0; reachPulses[i].set(v3, 0); }
        beams[i].visible = onBeam;
        // Grow: the company's capital travels out along its link as a gold block
        const cs = CAP_AT[i], cOn = step === 1 && !still && t >= cs && t <= cs + .95, cu = cOn ? eio((t - cs) / .95) : 0;
        caps[i].visible = cOn; if (cOn) { caps[i].position.copy(c.curve.getPoint(cu)); caps[i].position.y += .2; caps[i].rotation.y = -c.a; }
        // after that, support keeps flowing gently along the link
        let o = 0, u = 0;
        if (step === 1 && !still && t > GROW_AT[i]) { u = ((t - GROW_AT[i]) * .3 + i * .13) % 1; o = .5 * S.F; }
        else if (step === 2 && !still && S.L[i] > .99) { u = (time * .3 + i * .13) % 1; o = .5 * S.F; }
        corePulses[i].set(c.curve.getPoint(u), o * fadeEnds(u));
      }
      // new clients beside each company, and the dotted peer paths in the close-up
      clients.forEach((c2, i) => { const b = S.B[i]; c2.g.visible = b > .002; c2.g.scale.setScalar(Math.max(.001, eback(b))); c2.tube.geometry.setDrawRange(0, Math.floor(cl(b * 1.6 - .6) * 12) * 6 * 6); });
      const peerRev = step === 1 && !still ? cl((t - PEER_AT) / .9) : 0, peerFade = step === 1 && !still ? 1 - cl((t - PEER_AT - 1.7) / .6) : 0;
      peerM.opacity = .9 * peerFade; peerPaths.forEach(pp => pp.dots.forEach((d, k) => { d.visible = peerFade > .01 && k / 16 <= peerRev; }));
      // Grow: three people walk out along the link to the company in the close-up and stay with it
      people.forEach((p, j) => { const h = S.H[j]; p.visible = h > .001; if (!p.visible) return; const e = eio(h), c = cos[FOC];
        // out along the link, then around the stand to stand in front of the company, on the side the camera sees
        if (e < .5) p.position.copy(c.curve.getPoint(e / .5)).setY(0);
        else { const u = eio((e - .5) / .5), th = c.a + Math.PI - (Math.PI + .3) * u + (j - 1) * .26 * u, cx = Math.cos(c.a) * R, cz = Math.sin(c.a) * R; p.position.set(cx + Math.cos(th) * 2.2, 0, cz + Math.sin(th) * 2.2); }
        p.position.y = .02 + (still ? 0 : Math.abs(Math.sin(t * 9 + j)) * .06 * (1 - e)); });
      for (let k = 0; k < K; k++) {
        const a = arcs[k], p = S.P[k]; a.tube.geometry.setDrawRange(0, Math.floor(p * 72) * 6 * 6); a.tube.visible = p > .001;
        const on = p > .99 && !still, ph = (time * .28 + k * .21) % 1, pb = (time * .28 + k * .21 + .5) % 1;
        arcPulses[k][0].set(a.curve.getPoint(ph), on ? fadeEnds(ph) : 0); arcPulses[k][1].set(a.curve.getPoint(1 - pb), on ? fadeEnds(pb) : 0);
      }
      const pk = S.Pk, live = e => step === 2 && !still && t < (EC_T[e + 1] || PACK_AT);   // only the client being shown is bright; the rest wait, softer
      packRing.geometry.setDrawRange(0, Math.floor(e3(pk * 1.25) * 288) * 8 * 6); packRing.visible = pk > .001; tintM.opacity = .7 * cl(pk * 1.6 - .5); world.scale.setScalar(1 - .045 * pk);
      arcs.forEach((a, k) => { a.m.opacity = step === 2 && !still && t < (ARC_AT[k + 1] || EC_T[0]) ? .95 : .45 + .35 * pk; });   // the example being shown is bright
      eclients.forEach((ec, e) => { const v = S.Cv[e]; ec.root.visible = v > .002; ec.root.scale.setScalar(Math.max(.001, eback(v))); ec.mat.opacity = live(e) ? .95 : .4 + .4 * pk;
        ec.coreTube.geometry.setDrawRange(0, Math.floor(S.Cl[e] * 60) * 6 * 6); ec.coreTube.visible = S.Cl[e] > .001;
        ec.serve.forEach((sv, j) => { const p = e3((S.Cs[e] * SERVE_LEN - j * .65) / 1.1); sv.tube.geometry.setDrawRange(0, Math.floor(p * 60) * 6 * 6); sv.tube.visible = p > .001;
          const u = (time * .3 + j * .33 + e * .2) % 1; sv.bead.set(sv.curve.getPoint(u), p > .99 && !still ? fadeEnds(u) : 0); }); });
      coreGold.emissiveIntensity = .9 - .6 * S.D; glassM.emissiveIntensity = .45 - .3 * S.D; haloM.opacity = .55 - .35 * S.D; if (!still) crystal.rotation.y = time * .3;
      const wv = step === 1 && !still ? e3((t - .1) / 1.3) : 1; wave.scale.setScalar(1.1 + 2 * wv); waveM.opacity = step === 1 && t > .1 ? .6 * (1 - wv) : 0;
      dotM.opacity = .18 + .17 * S.C;
      placeCamera(); if (still || (shadowN = (shadowN + 1) % 3) === 0) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
      // notes follow their 3D points; each fades in, holds, then fades out
      const placed = [];   // labels already placed this frame: a label that would cover one moves up above it
      notes.forEach(n => { const t0 = n.t0(), t1 = n.t1(), o = step !== n.stepN || still ? 0 : cl((t - t0) / .3) * (1 - cl((t - t1) / .3));
        const s = toScreen(n.anchor()), off = s[2] > 1 || s[0] < 0 || s[0] > W || s[1] < 0 || s[1] > H;   // a label whose company is out of the shot hides, instead of sticking to the edge
        n.el.style.opacity = (off ? 0 : o).toFixed(3); if (o <= 0 || off) return;
        // keep every label inside the scene's frame, so none slides under the heading or off the side
        const w = n.el.offsetWidth, h = n.el.offsetHeight, x = Math.min(W - w / 2 - 8, Math.max(w / 2 + 8, s[0])); let y = Math.min(H - 8, Math.max(h + 8, s[1] - 8 + 6 * (1 - o)));
        const free = yy => yy >= h + 8 && yy <= H - 8 && !placed.some(p => Math.abs(p.x - x) < (p.w + w) / 2 + 6 && Math.abs(p.y - yy) < (p.h + h) / 2 + 4);
        const y0 = y, st = h + 6; for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4]) if (free(y0 + k * st)) { y = y0 + k * st; break; }   // its own spot, else the nearest free spot above or below
        if (o > .2) placed.push({ x, y, w, h });
        n.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`; });
    }

    const loop = now => { raf = 0; if (!visible) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (!drag) { if (Math.abs(vel) > .002) { yaw += vel * dt; vel *= Math.pow(.06, dt); } }
      draw(now); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(loop); } };
    const setStep = i => { from = JSON.parse(JSON.stringify(S)); acqOff = i === 0 && from.A.some(v => v > .5) ? 2.45 : 1.8; step = i; stepT = performance.now(); if (onStep) onStep(i, DUR[i]); kick(); if (reduce.matches) draw(performance.now()); };

    // plays like a video: Acquire -> Grow -> Universe -> Acquire ...; waits while off screen; a card restarts from its step
    let auto = null, cur = -1;
    const next = () => { if (!visible) { auto = setTimeout(next, 400); return; } cur = (cur + 1) % 3; setStep(cur); auto = setTimeout(next, DUR[cur]); };
    const play = () => { if (auto) return; if (reduce.matches) { cur = 2; setStep(2); return; } next(); };
    const jump = i => { if (auto) clearTimeout(auto); auto = null; cur = i; setStep(i); if (!reduce.matches) auto = setTimeout(next, DUR[i]); };

    // direct manipulation: horizontal drag turns the scene, release keeps its momentum
    canvas.addEventListener('pointerdown', e => { if (e.button > 0) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, h: [[performance.now(), e.clientX]], on: false }; vel = 0; });
    canvas.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } drag.on = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging'); }
      yaw = drag.yaw - dx * .006; drag.h.push([performance.now(), e.clientX]); if (drag.h.length > 6) drag.h.shift(); if (reduce.matches) draw(performance.now()); });
    const up = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.on) { const a = drag.h[0], b = drag.h[drag.h.length - 1], dt = (b[0] - a[0]) / 1000; vel = dt > 0 && !reduce.matches ? -(b[1] - a[1]) / dt * .006 : 0; }
      canvas.classList.remove('dragging'); drag = null; kick(); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
      if (reduce.matches) { yaw += (e.key === 'ArrowLeft' ? -1 : 1) * .3; draw(performance.now()); } else { vel = (e.key === 'ArrowLeft' ? -1 : 1) * 1.4; kick(); } });

    function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setPixelRatio(Math.min(W < 700 ? 1.5 : 2, devicePixelRatio || 1)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); draw(performance.now()); }
    resize();
    return { resize, setStep: jump, play, DUR,
      show(v) { visible = v; if (v) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
      dispose() { visible = false; if (raf) cancelAnimationFrame(raf); if (auto) clearTimeout(auto);
        scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); disposables.forEach(d => d.dispose && d.dispose());
        renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); if (ov) ov.textContent = ''; } };
  }
  return { create };
})();

const sxModel = () => {
  return `<section class="sx sx-model" id="model" data-scene="none" aria-labelledby="sxm-h">
  <div class="wrap">
    <div class="sxm-head"><h2 id="sxm-h">From one company to the ScaleIQ universe</h2>
      <p class="lead">We bring specialist energy AI companies into one connected group: the ScaleIQ universe. It works in three steps.</p></div>
    <div class="sxm-stage"><canvas class="sxm-cv" tabindex="0" role="img" aria-label="3D scene: the ScaleIQ core with seven portfolio companies around it, shown by industry: a pump jack, a solar field, a camera mast, an offshore rig, wind turbines, a control room and a pipeline. ScaleIQ acquires them, joins them in one group, and they move toward higher-value work together. Drag or use the arrow keys to turn it."></canvas><div class="sxm-ov" aria-hidden="true"></div></div>
  </div>
</section>`;
};
function sxModelInit() {
  const m = document.getElementById('model'); if (!m) return () => {};
  const tabs = [...m.querySelectorAll('.sxm-step')];
  // the gold bar on the active card fills over that step's length
  const desc = m.querySelector('.sxm-desc'), fill = m.querySelector('.sxm-fill');
  // one gold line for the whole story: during step i it runs from i/3 to (i+1)/3 of the rail, with a dot at its tip
  const mark = (i, ms) => { tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); b.setAttribute('aria-selected', k === i); });
    if (fill) { fill.style.setProperty('--a', (i / 3 * 100).toFixed(3) + '%'); fill.style.setProperty('--b', ((i + 1) / 3 * 100).toFixed(3) + '%'); fill.style.setProperty('--sxm-d', ms + 'ms');
      fill.classList.remove('run'); void fill.offsetWidth; fill.classList.add('run'); }
    if (desc) { desc.classList.remove('in'); void desc.offsetWidth; desc.textContent = tabs[i].querySelector('.sxm-sp').textContent; desc.classList.add('in'); } };
  let E = null; try { E = SXBB.create(m.querySelector('.sxm-cv'), mark); } catch (e) { E = null; }
  if (!E) { m.classList.add('sxm-static'); return () => {}; }
  tabs.forEach((b, i) => { b.addEventListener('click', () => E.setStep(i));
    b.addEventListener('keydown', e => { const k = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3 }[e.key]; if (k !== undefined) { e.preventDefault(); tabs[k].focus(); E.setStep(k); } }); });
  let played = false;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { E.show(e.isIntersecting); if (e.isIntersecting && !played && e.intersectionRatio > .35) { played = true; E.play(); } }), { threshold: [0, .35] }) : null;
  if (io) io.observe(m.querySelector('.sxm-stage')); else { E.show(true); E.play(); }
  const onR = () => E.resize(); addEventListener('resize', onR); if (document.fonts) document.fonts.ready.then(onR);
  return () => { if (io) io.disconnect(); removeEventListener('resize', onR); E.dispose(); };
}
