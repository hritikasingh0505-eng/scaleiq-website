/* How we build the ScaleIQ platform: a real-time 3D story (Three.js).
   The ScaleIQ core stands on a platform. Seven portfolio companies are shown by their industry, not by name:
   pump jack (onshore oil & gas), solar field, camera mast (monitoring), offshore rig, wind turbines,
   control room (software & data) and pipeline.
   01 Acquire           (about 3 s) companies rise at the edge and glide into a ring; a gold line joins each to the core as it lands.
   02 Federate          (about 10 s) in one wide view and without words, every company gets people, then capital (gold coins that land in
                         a stack), then links to its peers, then new clients (a colleague walks out to
                         a client building, a gold line joins them and a gold ring closes round it). Then the core steps back (help, no interference).
   03 ScaleIQ universe   (about 17 s) three examples of our companies working together draw at once. Energy
                         clients rise one after another, ScaleIQ reaches them, our companies serve them, and
                         one gold boundary closes around the whole ScaleIQ universe.
   Plays on its own and loops; a step card jumps to that step; drag (or arrow keys) turns the scene.
   Paused off screen. Reduced motion: the end frame of each step, no movement. */
const SXBB = (() => {
  const GOLD = 0xD8B25A, NAVY = 0x16304B, NAVY2 = 0x1E3A5C, WHITE = 0xF4F6F9, STEEL = 0xC3CDD8, WATER = 0xD2DEEA;
  const R = 8.1, TAU = Math.PI * 2;
  const KINDS = ['pump', 'solar', 'camera', 'rig', 'wind', 'control', 'pipe'];
  // which companies work together in the universe step, and why (a, b = index in KINDS)
  const PAIRS = [
    [5, 0]   /* software for a sister company's clients */,
    [2, 6]   /* monitoring added to a pipeline project */,
    [1, 4]   /* solar and wind in one offer */
  ];
  const DUR = [3300, 9800, 14000];   // ms per step; each ends as its last action settles: no dead time before the next
  const ARRIVE_GAP = [0, .1, .1, .1, .1, .1, .1];   // a light ripple: the seven arrivals read as one wave, at a natural speed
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

    // ---------- the seven industry models (front faces +z, standing on y = 0) ----------
    const MODELS = {
      pump() {   // onshore oil & gas: a pump jack that nods, storage tanks appear as it grows
        const g = grp(), beam = grp(0, 1.38, 0), crank = grp(-.82, .58, 0);
        g.add(box(2.1, .12, .62, M.steel));
        const l1 = box(.1, 1.26, .1, M.white, 0, .12, .2), l2 = box(.1, 1.26, .1, M.white, 0, .12, -.2); l1.rotation.x = -.15; l2.rotation.x = .15; g.add(l1, l2);
        beam.add(box(2.1, .14, .16, M.white, 0, -.07, 0), box(.2, .62, .22, M.navy, 1.06, -.5, 0), box(.08, .2, .2, M.gold, 1.06, .07, 0)); g.add(beam);
        crank.add(box(.14, .7, .24, M.navy, 0, -.35, 0), box(.46, .22, .28, M.navy2, 0, .2, 0)); g.add(crank);
        g.add(cyl(.08, .08, .34, M.navy, 1.06, .12, 0), cyl(.025, .025, .5, M.steel, 1.06, .44, 0));
        const tanks = [[-.42, .86, .7], [.36, .9, .55]].map(([x, z, h]) => { const t = grp(x, 0, z); t.add(cyl(.28, .28, h, M.white, 0, 0, 0, 24), cyl(.29, .29, .05, M.gold, 0, h, 0, 24)); g.add(t); return t; });
        return { g, grow: tanks, tick(time) { beam.rotation.z = Math.sin(time * 1.7) * .17; crank.rotation.z = -time * 1.7; } };
      },
      solar() {  // solar: rows of panels, two more rows as it grows
        const g = grp(), geo = new THREE.BoxGeometry(.54, .035, .34);
        const row = z => { const r = grp(0, 0, z); [-.6, 0, .6].forEach(x => { r.add(cyl(.025, .025, .24, M.steel, x, 0, 0, 8)); const p = mesh(geo, M.solar, x, .28, 0); p.rotation.x = .5; r.add(p); }); return r; };
        g.add(row(-.62), row(-.18));
        const extra = [row(.26), row(.7)]; extra.forEach(r => g.add(r));
        return { g, grow: extra, tick() {} };
      },
      camera() { // monitoring: a camera mast that sweeps; a second mast and a brighter scan as it grows
        const g = grp(), pan = grp(.42, 2.05, 0), coneM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .08, depthWrite: false, side: THREE.DoubleSide }));
        g.add(box(.36, .1, .36, M.white), cyl(.05, .075, 2.0, M.navy, 0, .1, 0), box(.5, .06, .06, M.white, .2, 2.02, 0));
        pan.add(box(.06, .1, .06, M.navy, 0, -.08, 0), box(.38, .17, .2, M.white, 0, -.28, 0));
        const lens = mesh(new THREE.CylinderGeometry(.07, .07, .08, 16), M.navy, .22, -.195, 0); lens.rotation.z = Math.PI / 2; pan.add(lens);
        const rg = torus(.075, .014, M.gold, .265, -.195, 0, 20); rg.rotation.y = Math.PI / 2; pan.add(rg);
        const coneG = new THREE.ConeGeometry(.38, 1.5, 28, 1, true); coneG.translate(0, -.8, 0);
        const cone = mesh(coneG, coneM, .26, -.195, 0); cone.rotation.z = .95; pan.add(cone); g.add(pan);
        const m2 = grp(-.72, 0, .55); m2.add(box(.26, .08, .26, M.white), cyl(.035, .05, 1.15, M.navy, 0, .08, 0), box(.3, .05, .05, M.white, .12, 1.2, 0));
        const dome = mesh(new THREE.SphereGeometry(.12, 16, 8, 0, TAU, 0, Math.PI / 2), M.navy2, .24, 1.2, 0); dome.rotation.x = Math.PI; m2.add(dome); g.add(m2);
        return { g, grow: [m2], tick(time, gr) { pan.rotation.y = Math.sin(time * .7) * .6; coneM.opacity = .03 + .07 * cl(gr); } };
      },
      rig() {    // offshore oil & gas: platform, derrick, helideck; a crane and working lights as it grows
        const g = grp(); g.add(cyl(1.22, 1.22, .05, M.water, 0, 0, 0, 40));
        [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]].forEach(([x, z]) => g.add(cyl(.07, .085, 1.0, M.navy, x, .05, z, 12)));
        g.add(box(1.25, .14, 1.25, M.white, 0, 1.0, 0), box(.62, .36, .56, M.white, -.22, 1.14, -.25), box(.63, .07, .57, M.navy, -.22, 1.34, -.25));
        g.add(cyl(.03, .03, .3, M.navy, .33, 1.14, -.33, 8), cyl(.3, .3, .05, M.navy, .33, 1.44, -.33, 28));
        const h = torus(.21, .017, M.gold, .33, 1.495, -.33); h.rotation.x = Math.PI / 2; g.add(h);
        const der = mesh(new THREE.CylinderGeometry(.05, .27, 1.3, 4, 4, true), M.lattice, .3, 1.14 + .65, .3); der.rotation.y = Math.PI / 4; g.add(der, box(.1, .1, .1, M.gold, .3, 2.44, .3));
        const crane = grp(-.42, 1.14, .42); crane.add(cyl(.06, .07, .3, M.navy, 0, 0, 0, 12)); const boom = box(.06, .06, .95, M.white, 0, 0, .42); boom.position.y = .34; boom.rotation.x = -.5; crane.add(boom);
        const lights = grp(0, 1.14, 0); [[-.58, -.58], [.58, -.58], [-.58, .58], [.58, .58], [.3, 2.44 - 1.14 + .14]].forEach(([x, z], i) => lights.add(mesh(new THREE.SphereGeometry(.045, 10, 8), M.lamp, x, i === 4 ? z : .03, i === 4 ? .3 : z)));
        g.add(crane, lights);
        return { g, grow: [crane, lights], tick() {} };
      },
      wind() {   // wind: a turbine; two more rise as it grows
        const g = grp(), hubs = [];
        const turbine = (x, z, s) => { const t = grp(x, 0, z); t.scale.setScalar(s); t.add(cyl(.045, .09, 2.1, M.white, 0, 0, 0, 14), box(.13, .13, .34, M.white, 0, 2.06, -.04));
          const hub = grp(0, 2.125, .15); hub.add(mesh(new THREE.SphereGeometry(.065, 12, 8), M.navy)); for (let k = 0; k < 3; k++) { const b = grp(); b.rotation.z = k * TAU / 3; b.add(box(.07, .95, .025, M.white, 0, .03, 0)); hub.add(b); }
          t.add(hub); hubs.push(hub); return t; };
        g.add(turbine(0, 0, 1));
        const more = [turbine(-.74, .5, .72), turbine(.72, -.48, .78)]; more.forEach(t => g.add(t));
        return { g, grow: more, tick(time) { hubs.forEach((h, i) => { h.rotation.z = -time * (1.3 + i * .15) - i; }); } };
      },
      control() { // software & data: a control room with live screens; server racks and another screen as it grows
        const g = grp(); g.add(box(1.45, .85, .8, M.white, 0, 0, -.35), box(1.46, .18, .81, M.navy, 0, .5, -.35), box(.06, .3, .06, M.gold, .5, .85, -.45));
        g.add(box(1.1, .38, .32, M.white, 0, 0, .42));
        [[-.38, .3], [0, 0], [.38, -.3]].forEach(([x, ry]) => { const s = box(.36, .24, .025, M.screen, x, .46, .36); s.rotation.y = ry; g.add(s); });
        const racks = grp(.92, 0, .08); racks.add(box(.26, .95, .3, M.rack, 0, 0, -.2), box(.26, .95, .3, M.rack, 0, 0, .14));
        const big = grp(0, .7, .36); big.add(box(.06, .12, .04, M.navy, 0, 0, 0), box(.56, .3, .025, M.screen, 0, .12, 0));
        g.add(racks, big);
        return { g, grow: [racks, big], tick() {} };
      },
      pipe() {   // pipelines: a pipe with a valve; a second line and a pump station as it grows
        const g = grp(); [-.85, -.3, .3, .85].forEach(x => g.add(box(.1, .26, .36, M.steel, x, 0, -.2)));
        const p = mesh(new THREE.CylinderGeometry(.13, .13, 2.2, 20), M.steel, 0, .39, -.2); p.rotation.z = Math.PI / 2; g.add(p);
        [-.55, .55].forEach(x => { const f = torus(.15, .03, M.navy, x, .39, -.2, 24); f.rotation.y = Math.PI / 2; g.add(f); });
        g.add(cyl(.03, .03, .3, M.navy, 0, .5, -.2, 8)); const wh = torus(.13, .024, M.gold, 0, .82, -.2, 28); wh.rotation.x = Math.PI / 2; g.add(wh);
        const line2 = grp(0, 0, .3); [-.8, -.1].forEach(x => line2.add(box(.1, .2, .3, M.steel, x, 0, 0)));
        const p2 = mesh(new THREE.CylinderGeometry(.11, .11, 1.3, 18), M.steel, -.45, .3, 0); p2.rotation.z = Math.PI / 2; line2.add(p2, cyl(.11, .11, .55, M.steel, .2, .19, 0, 18));
        const fl = torus(.13, .025, M.navy, .2, .62, 0, 24); fl.rotation.x = Math.PI / 2; line2.add(fl);
        const station = grp(.62, 0, .62); station.add(box(.5, .42, .4, M.white), box(.52, .06, .42, M.navy, 0, .42, 0), box(.12, .2, .01, M.gold, 0, 0, .205));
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
      root.add(flatSprite(shadowTex, 5), cyl(1.66, 1.74, .26, M.navy2, 0, 0, 0, 56)); const rimM = track(std(0xA9B6C4, .35, .5, { emissive: GOLD, emissiveIntensity: 0 })), rimT = torus(1.66, .035, rimM, 0, .26, 0, 72); rimT.rotation.x = Math.PI / 2; root.add(rimT);   // the rim turns gold when the company joins
      const ring = torus(1.9, .04, ringM, 0, .03, 0, 80); ring.rotation.x = Math.PI / 2; root.add(ring);
      body.g.position.y = .28; body.g.scale.setScalar(1.5); root.add(body.g);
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
      { kind: 'grid', at: 4.5, by: [2] },                                                   // shown first (with the zoom); served by one company, the usual case
      { kind: 'refinery', at: 6.5, by: [6] },
      { kind: 'utility', at: 1.5, by: [1, 4, 5] }   // the occasional joint case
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
      const body = CLIENT_MODELS[ec.kind](); body.position.y = .28; body.scale.setScalar(1.45); root.add(body); root.visible = false; world.add(root);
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
    const N = cos.length, K = arcs.length;
    const P3 = (i, y) => [Math.cos(cos[i].a) * R, y, Math.sin(cos[i].a) * R];
    // Grow: every company is backed at once, in one wide view. Capital leaves the core in a quick ripple (not a queue),
    // people walk out, new clients rise, peers link up; then the core steps back
    const GYAW = -1.15;                                                // the camera's side in the Grow shot
    // one resource at a time, so each can be seen arriving: people, then capital, then the peer network, then new clients
    const CAP_AT = cos.map((c, i) => 2.4 + i * .05), CAPT = 1.7, COIN_GAP = .26, GROW_AT = CAP_AT.map(x => x + 1.3);
    const PPL_AT = (i, j) => .2 + i * .05 + j * .18, PPL_LEN = 1.8;   // people walk out along each gold link to the company
    const CLIENT_AT = cos.map((c, i) => 6.2 + i * .05), WALK_AT = CLIENT_AT.map(x => x + .45), WALK_LEN = 1.7, PEER_AT = 5.0, PEERS = cos.map((c, i) => [i, (i + 1) % N]), BACK_AT = 8.3;
    // Connect: the three examples of our companies working together draw together, with their tags
    const ARC_AT = [.8, 1.1, 1.4];
    // energy clients rise one after another (no tags), ScaleIQ reaches them, then our companies serve them (their tags together)
    const EC_T = [3.6, 3.9, 4.2], EC_SHOW = EC_T, EC_CORE = [4.6, 4.8, 5.0], EC_SERVE = [6.2, 6.4, 6.6], SERVE_LEN = 2.6;
    const PACK_AT = 10.2;                                              // the end: one boundary around everything, the universe packs together
    // out in the field: each company starts scattered beyond the ring, on its own
    const FAR = cos.map((c, i) => ({ r: R + 3.6 + (i % 3) * .6, a: c.a + (i % 2 ? .16 : -.14) }));
    const S = { V: Array(N).fill(0), Q: Array(N).fill(0), A: Array(N).fill(0), L: Array(N).fill(0), G: Array(N).fill(0), Rg: Array(N).fill(0), B: Array(N).fill(0), W: Array(N).fill(0), H: Array(N * 3).fill(0), M: Array(N * 3).fill(0),
      P: Array(K).fill(0), Pk: 0, Cv: Array(EK).fill(0), Cl: Array(EK).fill(0), Cs: Array(EK).fill(0), D: 0, C: 0, F: 1, cy: -2.1, ce: .34, cd: .8, fx: 0, fy: 1.2, fz: 0 };
    const PER = ['V', 'Q', 'A', 'L', 'G', 'Rg', 'B', 'W'];
    const ACQ0 = .35, ACQ_LOOP = .75;   // when ScaleIQ starts reaching out: at once, or after the previous loop has cleared
    let from = JSON.parse(JSON.stringify(S)), peerO = 0, step = -1, stepT = 0, acqOff = ACQ0;
    const reachT = (i, t) => t - (acqOff + ARR[i]);                // seconds since ScaleIQ reached out to company i
    function compute(t) {
      const f = from;
      if (step === 0) {                                   // Acquire
        if (acqOff > ACQ0 && t < .45) { const k = 1 - eio(t / .4);  // the previous loop leaves together, quickly
          PER.forEach(n => { for (let i = 0; i < N; i++) S[n][i] = f[n][i] * k; }); for (let j = 0; j < S.H.length; j++) { S.H[j] = f.H[j] * k; S.M[j] = f.M[j] * k; }
          for (let k2 = 0; k2 < K; k2++) S.P[k2] = f.P[k2] * k; for (let e = 0; e < EK; e++) { S.Cv[e] = f.Cv[e] * k; S.Cl[e] = f.Cl[e] * k; S.Cs[e] = f.Cs[e] * k; } S.Pk = f.Pk * k; S.D = f.D * k; S.C = f.C * k; S.F = 1 - (1 - f.F) * k; return; }
        const o = acqOff - ACQ0;
        for (let i = 0; i < N; i++) { const r = reachT(i, t);
          S.V[i] = e3((t - o - i * .03) / .5); S.Q[i] = e3((r - .55) / .4); S.A[i] = cl((r - .6) / 1.05); S.L[i] = e3((r - 1.5) / .5);
          S.G[i] = 0; S.Rg[i] = 0; S.B[i] = 0; S.W[i] = 0; }
        S.H.fill(0); S.M.fill(0); S.P.fill(0); S.Cv.fill(0); S.Cl.fill(0); S.Cs.fill(0); S.Pk = 0; S.D = 0; S.C = 0; S.F = 1;
      } else if (step === 1) {                            // Grow independently
        for (let i = 0; i < N; i++) {
          ['V', 'Q', 'A', 'L'].forEach(n => { S[n][i] = val(f[n][i], 1, t, 0, .5); });
          S.G[i] = Math.max(f.G[i] * (1 - e3(t / .35)), eback((t - GROW_AT[i]) / .85));
          S.Rg[i] = Math.max(f.Rg[i] * (1 - e3(t / .35)), e3((t - GROW_AT[i] - .45) / .7));
          S.B[i] = Math.max(f.B[i] * (1 - e3(t / .35)), e3((t - CLIENT_AT[i]) / .7));
          S.W[i] = Math.max(f.W[i] * (1 - e3(t / .35)), cl((t - WALK_AT[i]) / WALK_LEN));
        }
        for (let j = 0; j < S.H.length; j++) { const i = Math.floor(j / 3), k = j % 3, off = 1 - e3(t / .35);
          S.H[j] = Math.max(f.H[j] * off, cl((t - PPL_AT(i, k)) / PPL_LEN)); S.M[j] = Math.max(f.M[j] * off, cl((t - CAP_AT[i] - k * COIN_GAP) / CAPT)); }
        for (let k = 0; k < K; k++) S.P[k] = val(f.P[k], 0, t, 0, .5);
        for (let e = 0; e < EK; e++) { S.Cv[e] = val(f.Cv[e], 0, t, 0, .5); S.Cl[e] = val(f.Cl[e], 0, t, 0, .5); S.Cs[e] = val(f.Cs[e], 0, t, 0, .5); } S.Pk = val(f.Pk, 0, t, 0, .5);
        S.D = t < BACK_AT ? val(f.D, 0, t, 0, .4) : val(0, 1, t, BACK_AT, 1.0, eio);   // once everyone has grown, the core steps back…
        S.F = t < BACK_AT ? val(f.F, 1, t, 0, .6) : val(1, .45, t, BACK_AT, 1.0, eio);  // …and its lines fade: help, not control
        S.C = val(f.C, 0, t, 0, 1.2, eio);
      } else if (step === 2) {                            // The ScaleIQ universe
        for (let i = 0; i < N; i++) PER.forEach(n => { S[n][i] = val(f[n][i], 1, t, 0, .6); });
        for (let j = 0; j < S.H.length; j++) { S.H[j] = val(f.H[j], 1, t, 0, .6); S.M[j] = val(f.M[j], 1, t, 0, .6); }
        for (let k = 0; k < K; k++) S.P[k] = Math.max(f.P[k] * (1 - e3(t / .3)), e3((t - ARC_AT[k]) / 1.3));   // each link draws at an easy pace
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
    const ecFocus = e => { const c = eclients[e].cp; return [c.x * .72, 1.4, c.z * .72]; }, ecYaw = e => Math.atan2(eclients[e].cp.x, eclients[e].cp.z);
    const SHOTS = [
      [ [0, .8, 1.0, -1.95, .4, 1.3, .04],                               // wide: the hub, companies out in the field around it
        [.6, 2.7, 1.0, -1.5, .38, 1.0, .03] ],                          // one slow move round as the group forms around the hub
      [ [0, 1.4, .8, GYAW, .46, 1.1, .02],                           // wide: every company is backed at once
        [BACK_AT, 1.4, .7, GYAW + .25, .44, 1.04, .02] ],               // a touch closer on the core as it steps back
      [ [0, 2.0, .8, -.62, .62, 1.0, -.02],                            // rise (from here the camera keeps turning one way, back to where Acquire starts)
        [1.0, 2.2, .7, -.75, .52, .9, -.02],                            // our companies link up with each other: three examples at once
        [3.4, 2.4, .8, -1.0, .52, 1.0, -.03],                           // pull back wide: energy clients rise, ScaleIQ reaches them, our companies serve them
        [9.8, 2.6, .6, -1.6, .66, 1.0, -.03] ]                         // high and calm: the whole ScaleIQ universe, packed together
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
    // Federate: capital (gold coins), people (three small figures), new clients (a small building that a colleague walks out to)
    const capM = track(std(0xE2B94F, .28, .6, { emissive: GOLD, emissiveIntensity: .38 })), capRimM = track(std(0xB98A2E, .35, .6, { emissive: GOLD, emissiveIntensity: .12 }));
    const coins = cos.flatMap(() => [0, 1, 2]).map(() => { const g = grp(), r1 = torus(.4, .035, capRimM, 0, .085, 0, 32), r2 = torus(.22, .025, capRimM, 0, .085, 0, 28); r1.rotation.x = r2.rotation.x = Math.PI / 2;
      g.add(cyl(.44, .44, .17, capM, 0, -.085, 0, 32), r1, r2); g.visible = false; world.add(g); return g; });
    const coinPath = cos.map(c => { const at = (u, r, y) => { const th = c.a + Math.PI + u * (Math.PI - .8); return new THREE.Vector3(Math.cos(c.a) * R + Math.cos(th) * r, y, Math.sin(c.a) * R + Math.sin(th) * r); };
      const on = u => c.curve.getPoint(u).add(new THREE.Vector3(0, .16, 0));
      return new THREE.CatmullRomCurve3([on(0), on(.25), on(.5), at(.2, 2.95, .3), at(.45, 2.95, .18), at(.75, 2.8, .12), at(1, 2.5, .1)]); });
    const person = gold => { const g = grp(); g.add(flatSprite(shadowTex, .9), cyl(.13, .17, .5, gold ? M.gold : M.navy, 0, .02, 0, 14), cyl(.17, .17, .05, gold ? M.gold : M.navy, 0, .47, 0, 14), mesh(new THREE.SphereGeometry(.13, 14, 10), M.white, 0, .68, 0)); g.scale.setScalar(1.5); g.visible = false; world.add(g); return g; };
    const people = cos.flatMap(() => [0, 1, 2]).map(j => person(j === 1));
    // business development: a client building rises, a colleague in navy walks out to it from the company, a gold line joins the two,
    // and a gold ring like the companies' own closes round the client
    const clients = cos.map((c, i) => { const a = c.a + .3, r = R + 2.9, g = grp(Math.cos(a) * r, 0, Math.sin(a) * r);
      g.add(flatSprite(shadowTex, 1.9), box(.72, .66, .56, M.white), box(.74, .07, .58, M.navy, 0, .66, 0), box(.72, .12, .57, M.navy2, 0, .38, 0), box(.16, .26, .01, M.gold, 0, 0, .285)); g.rotation.y = Math.PI / 2 - a; g.visible = false; world.add(g);
      const cx = Math.cos(c.a) * R, cz = Math.sin(c.a) * R, th = Math.atan2(g.position.z - cz, g.position.x - cx), dist = Math.hypot(g.position.x - cx, g.position.z - cz);
      const at = (off, d, y = 0) => new THREE.Vector3(cx + Math.cos(th + off) * d, y, cz + Math.sin(th + off) * d), s0 = at(0, 1.95, .14), e0 = at(0, dist - .86, .14);
      const m = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .85 })), tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(s0, e0), 12, .035, 6, false), m); tube.geometry.setDrawRange(0, 0); world.add(tube);
      const ringM = track(std(GOLD, .4, .4, { emissive: GOLD, emissiveIntensity: .35 })), ring = torus(.62, .045, ringM, 0, .05, 0, 40); ring.rotation.x = Math.PI / 2; g.add(ring);
      const walk = new THREE.CatmullRomCurve3([at(1.75, 2.15), at(1.2, 2.4), at(.65, 2.5), at(.36, 2.75), at(.27, dist - 1.05)]);
      return { g, tube, ring, ringM, walk, rep: person(false) }; });
    // the peer network: gold lines between neighbouring companies, all the way round, with a bead travelling along each
    const peerM = track(new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 }));
    const peerPaths = PEERS.map(([i, j]) => { const A = cos[i].a, B = cos[j].a, pa = new THREE.Vector3(Math.cos(A) * R, .35, Math.sin(A) * R), pb = new THREE.Vector3(Math.cos(B) * R, .35, Math.sin(B) * R), dir = pb.clone().sub(pa).normalize();
      const s0 = pa.clone().addScaledVector(dir, 1.85), e0 = pb.clone().addScaledVector(dir, -1.85), mid = s0.clone().lerp(e0, .5); mid.y = 2.3;
      const curve = new THREE.QuadraticBezierCurve3(s0, mid, e0), tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .06, 8, false), peerM); tube.geometry.setDrawRange(0, 0); tube.visible = false; world.add(tube);
      return { curve, tube, bead: pulse() }; });
    const steelC = new THREE.Color(0xA9B6C4), goldC = new THREE.Color(GOLD);

    // ---------- notes: short labels pinned to 3D points (only step 03 uses words; step 02 shows each resource instead) ----------
    const notes = [], note = (stepN, text, anchor, t0, t1, cls) => { const el = document.createElement('span'); el.className = 'sxm-tag' + (cls ? ' ' + cls : ''); el.textContent = text; if (ov) ov.appendChild(el); notes.push({ stepN, el, anchor, t0, t1 }); };
    // Re-rate, in order: clients arrive, companies join up for the larger ones, the group is worth more, and it closes as one universe
    note(2, 'New clients', () => eclients[0].top, () => EC_T[0] + .5, () => EC_SERVE[0] + .6);
    note(2, 'Bigger projects', () => eclients[2].top, () => EC_SERVE[2] + .5, () => PACK_AT - 1.1);   // the client served by several companies together
    note(2, 'Higher value', () => [0, 5.6, 0], () => PACK_AT - .5, () => PACK_AT + 1.1);
    note(2, 'The ScaleIQ universe', () => [0, 5.6, 0], () => PACK_AT + 1.6, () => 99);

    // ---------- sizing and the camera ----------
    let W = 1, H = 1, yaw = 0, vel = 0, drag = null, raf = 0, visible = false, last = 0;
    const v3 = new THREE.Vector3(), tmp = new THREE.Vector3();
    function placeCamera() {
      const el = S.ce, vf = THREE.MathUtils.degToRad(camera.fov), asp = W / H, cy = S.cy + yaw;   // a drag turns the camera around its focus
      const Rs = 10.4 + (5.8 * Math.max(...S.Cv) + 2.9 * S.Pk) * cl((S.cd - .85) / .15),   // close-ups frame the ring only; wide shots also take in the energy clients
         halfV = Rs * Math.sin(el) + 2.8 * Math.cos(el) + .8;   // how much of the scene must fit, for this angle
      const hf = 2 * Math.atan(Math.tan(vf / 2) * asp), dist = Math.max(Rs / Math.tan(hf / 2), halfV / Math.tan(vf / 2)) * S.cd * (W < 700 ? 1.12 : 1), h = Math.cos(el) * dist;   // phones: a touch wider so the outer companies stay in frame
      camera.position.set(S.fx + Math.sin(cy) * h, S.fy + Math.sin(el) * dist, S.fz + Math.cos(cy) * h); camera.lookAt(S.fx, S.fy, S.fz);
    }
    const toScreen = p => { v3.set(p[0], p[1], p[2]).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; };
    const fadeEnds = u => Math.min(1, Math.sin(Math.PI * Math.min(1, u * 1.02)) * 3);

    function draw(now) {
      const time = now / 1000, t = step < 0 ? 0 : reduce.matches ? 99 : (now - stepT) / 1000 , still = reduce.matches;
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
        if (onBeam) { const cx = c.root.position.x, cz = c.root.position.z, d = Math.hypot(cx, cz), ux = cx / d, uz = cz / d, reach = e3(r / .55);
          const tipD = 3.1 + (d - 1.8 - 3.1) * reach, bm = beams[i];
          bm.position.set(ux * 3.1, .3, uz * 3.1); bm.lookAt(ux * tipD, .3, uz * tipD); bm.scale.set(1, 1, Math.max(.001, tipD - 3.1)); beamM[i].opacity = .95 * (1 - S.L[i]);
          reachPulses[i].set(v3.set(ux * tipD, .3, uz * tipD), r < .6 ? 1 : 0); } else { beamM[i].opacity = 0; reachPulses[i].set(v3, 0); }
        beams[i].visible = onBeam;
        // Federate: three coins glide out along the gold link, round the side of the company's stand, and settle in a stack beside it
        for (let j = 0; j < 3; j++) { const o = coins[i * 3 + j], h = S.M[i * 3 + j]; o.visible = h > .001; if (!o.visible) continue;
          const e = eio(h); o.position.copy(coinPath[i].getPointAt(e)); o.position.y += j * .19 * cl(e * 1.3); }
        // after that, support keeps flowing gently along the link
        let o = 0, u = 0;
        if (step === 1 && !still && t > GROW_AT[i]) { u = ((t - GROW_AT[i]) * .3 + i * .13) % 1; o = .5 * S.F; }
        else if (step === 2 && !still && S.L[i] > .99) { u = (time * .3 + i * .13) % 1; o = .5 * S.F; }
        corePulses[i].set(c.curve.getPoint(u), o * fadeEnds(u));
      }
      // new clients beside each company, and the peer network
      clients.forEach((c2, i) => { const b = S.B[i], w = S.W[i], e = eio(w), won = cl((w - .86) / .14);
        c2.g.visible = b > .002; c2.g.scale.setScalar(Math.max(.001, 1.4 * eback(b))); c2.tube.geometry.setDrawRange(0, Math.floor(cl((e - .5) / .5) * 12) * 6 * 6);
        c2.ring.visible = won > .01; c2.ring.scale.setScalar(Math.max(.001, eback(won))); c2.ringM.emissiveIntensity = .35 + 1.4 * won * (1 - won);
        c2.rep.visible = w > .001; if (!c2.rep.visible) return; c2.rep.scale.setScalar(1.5 * e3(w / .12)); c2.rep.position.copy(c2.walk.getPointAt(e));
        c2.rep.position.y = .02 + (still ? 0 : Math.abs(Math.sin(w * 16)) * .06 * (1 - e)); });
      if (step === 1) peerO = t > PEER_AT || still ? 1 : 0; else peerO = Math.min(peerO, 1 - cl(t / .5));   // the network stays to the end of its step, then gives way
      const peerRev = still ? 1 : step === 1 ? e3((t - PEER_AT) / 1.3) : 1;
      peerM.opacity = .9 * peerO; peerPaths.forEach((pp, k) => { pp.tube.visible = peerO > .01; pp.tube.geometry.setDrawRange(0, Math.floor(peerRev * 40) * 8 * 6);
        const u = (time * .45 + k * .17) % 1; pp.bead.set(pp.curve.getPoint(u), !still && peerRev > .98 ? fadeEnds(u) * peerO : 0); });
      // Grow: three people walk out along each company's gold link and step aside onto the edge of its stand, beside the link
      people.forEach((p, n) => { const h = S.H[n]; p.visible = h > .001; if (!p.visible) return; const i = Math.floor(n / 3), j = n % 3, e = eio(h), c = cos[i];
        if (e < .8) p.position.copy(c.curve.getPoint(e / .8)).setY(0);
        else { const u = eio((e - .8) / .2), th = c.a + Math.PI + (j - 1) * .42 * u, rr = 1.8 + .4 * u, cx = Math.cos(c.a) * R, cz = Math.sin(c.a) * R; p.position.set(cx + Math.cos(th) * rr, 0, cz + Math.sin(th) * rr); }
        p.position.y = .02 + (still ? 0 : Math.abs(Math.sin(t * 9 + j)) * .06 * (1 - e)); });
      for (let k = 0; k < K; k++) {
        const a = arcs[k], p = S.P[k]; a.tube.geometry.setDrawRange(0, Math.floor(p * 72) * 6 * 6); a.tube.visible = p > .001;
        const on = p > .99 && !still, ph = (time * .28 + k * .21) % 1, pb = (time * .28 + k * .21 + .5) % 1;
        arcPulses[k][0].set(a.curve.getPoint(ph), on ? fadeEnds(ph) : 0); arcPulses[k][1].set(a.curve.getPoint(1 - pb), on ? fadeEnds(pb) : 0);
      }
      const pk = S.Pk, live = e => step === 2 && !still && t < PACK_AT;   // clients stay bright until the universe closes
      packRing.geometry.setDrawRange(0, Math.floor(e3(pk * 1.25) * 288) * 8 * 6); packRing.visible = pk > .001; tintM.opacity = .7 * cl(pk * 1.6 - .5); world.scale.setScalar(1 - .045 * pk);
      arcs.forEach((a, k) => { a.m.opacity = step === 2 && !still && t < EC_T[0] ? .95 : .45 + .35 * pk; });   // bright while the three examples are shown
      eclients.forEach((ec, e) => { const v = S.Cv[e]; ec.root.visible = v > .002; ec.root.scale.setScalar(Math.max(.001, eback(v))); ec.mat.opacity = live(e) ? .95 : .4 + .4 * pk;
        ec.coreTube.geometry.setDrawRange(0, Math.floor(S.Cl[e] * 60) * 6 * 6); ec.coreTube.visible = S.Cl[e] > .001;
        ec.serve.forEach((sv, j) => { const p = e3((S.Cs[e] * SERVE_LEN - j * .65) / 1.1); sv.tube.geometry.setDrawRange(0, Math.floor(p * 60) * 6 * 6); sv.tube.visible = p > .001;
          const u = (time * .3 + j * .33 + e * .2) % 1; sv.bead.set(sv.curve.getPoint(u), p > .99 && !still ? fadeEnds(u) : 0); }); });
      coreGold.emissiveIntensity = .9 - .6 * S.D; glassM.emissiveIntensity = .45 - .3 * S.D; haloM.opacity = .55 - .35 * S.D; if (!still) crystal.rotation.y = time * .3;
      const wv = step === 1 && !still ? e3((t - .1) / 1.3) : 1; wave.scale.setScalar(1.1 + 2 * wv); waveM.opacity = step === 1 && t > .1 ? .6 * (1 - wv) : 0;
      dotM.opacity = .18 + .17 * S.C;
      placeCamera(); renderer.render(scene, camera);
      // notes follow their 3D points; each fades in, holds, then fades out
      const shown = [];
      notes.forEach(n => { const t0 = n.t0(), t1 = n.t1(), o = step !== n.stepN || still ? 0 : eio((t - t0) / .5) * (1 - eio((t - t1) / .45));   // a gentle fade in and out
        n.el.style.opacity = o.toFixed(3); if (o <= 0) return; const s = toScreen(n.anchor());
        // keep every label inside the scene's frame, so none slides under the heading or off the side
        const w = n.el.offsetWidth, h = n.el.offsetHeight, x = Math.min(W - w / 2 - 8, Math.max(w / 2 + 8, s[0])), y = Math.min(H - 8, Math.max(h + 8, s[1] - 8 + 6 * (1 - o)));
        shown.push({ n, x, y, w, h }); });
      // several tags show at once: where two would overlap, the lower one moves down just below the other
      shown.sort((p, q) => p.y - q.y).forEach((q, j) => { for (let i = 0; i < j; i++) { const p = shown[i];
        if (Math.abs(p.x - q.x) < (p.w + q.w) / 2 + 6 && q.y - p.y < q.h + 6) q.y = p.y + q.h + 6; } });
      shown.forEach(({ n, x, y }) => { n.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`; });
    }

    const loop = now => { raf = 0; if (!visible) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (!drag) { if (Math.abs(vel) > .002) { yaw += vel * dt; vel *= Math.pow(.06, dt); } }
      draw(now); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(loop); } };
    const setStep = i => { from = JSON.parse(JSON.stringify(S)); acqOff = i === 0 && from.A.some(v => v > .5) ? ACQ_LOOP : ACQ0; step = i; stepT = performance.now(); if (onStep) onStep(i, DUR[i]); kick(); if (reduce.matches) draw(performance.now()); };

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
  const STEPS = [['01', 'Acquire'], ['02', 'Federate'], ['03', 'Re-rate']];   // the model's names (docs/content/messaging-guide.md)
  return `<section class="sx sx-model" id="model" data-scene="none" aria-labelledby="sxm-h">
  <div class="wrap">
    <div class="sxm-head"><h2 id="sxm-h">How we build the ScaleIQ platform</h2></div>
    <div class="sxm-body">
    <div class="sxm-stage"><canvas class="sxm-cv" tabindex="0" role="img" aria-label="3D scene: the ScaleIQ core with seven portfolio companies around it, shown by industry: a pump jack, a solar field, a camera mast, an offshore rig, wind turbines, a control room and a pipeline. ScaleIQ acquires them, helps each grow on its own, and they connect with each other. Drag or use the arrow keys to turn it."></canvas><div class="sxm-ov" aria-hidden="true"></div></div>
    <div class="sxm-rail">
      <div class="sxm-track" aria-hidden="true"><i class="sxm-fill"><b class="sxm-knob"></b></i></div>
      <div class="sxm-steps" role="tablist" aria-label="How the model works">${STEPS.map((s, i) => `<button type="button" role="tab" class="sxm-step" id="sxm-t${i}" aria-selected="false"><i class="sxm-dot" aria-hidden="true"></i><span class="sxm-n">${s[0]}</span><span class="sxm-st">${s[1]}</span></button>`).join('')}</div>
    </div>
    </div>
  </div>
</section>`;
};
function sxModelInit() {
  const m = document.getElementById('model'); if (!m) return () => {};
  const tabs = [...m.querySelectorAll('.sxm-step')];
  // the gold bar on the active card fills over that step's length
  const fill = m.querySelector('.sxm-fill');
  // one gold line for the whole story: during step i it runs from i/3 to (i+1)/3 of the rail, with a dot at its tip
  const mark = (i, ms) => { tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); b.setAttribute('aria-selected', k === i); });
    if (fill) { fill.style.setProperty('--a', (i / 3 * 100).toFixed(3) + '%'); fill.style.setProperty('--b', ((i + 1) / 3 * 100).toFixed(3) + '%'); fill.style.setProperty('--sxm-d', ms + 'ms');
      fill.classList.remove('run'); void fill.offsetWidth; fill.classList.add('run'); }
  };
  let E = null; try { E = SXBB.create(m.querySelector('.sxm-cv'), mark); } catch (e) { E = null; }
  if (!E) { m.classList.add('sxm-static'); return () => {}; }
  tabs.forEach((b, i) => { b.addEventListener('click', () => E.setStep(i));
    b.addEventListener('keydown', e => { const k = { ArrowRight: (i + 1) % 3, ArrowDown: (i + 1) % 3, ArrowLeft: (i + 2) % 3, ArrowUp: (i + 2) % 3 }[e.key]; if (k !== undefined) { e.preventDefault(); tabs[k].focus(); E.setStep(k); } }); });
  let played = false;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { E.show(e.isIntersecting); if (e.isIntersecting && !played && e.intersectionRatio > .35) { played = true; E.play(); } }), { threshold: [0, .35] }) : null;
  if (io) io.observe(m.querySelector('.sxm-stage')); else { E.show(true); E.play(); }
  const onR = () => E.resize(); addEventListener('resize', onR); if (document.fonts) document.fonts.ready.then(onR);
  return () => { if (io) io.disconnect(); removeEventListener('resize', onR); E.dispose(); };
}
