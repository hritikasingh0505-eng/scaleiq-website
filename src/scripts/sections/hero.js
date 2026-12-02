/* Hero (V7) "Investing today, building for tomorrow": a full-screen 3D growth skyline (Three.js).
   A light stage with a fine navy grid floor that fades into depth. A glowing gold ribbon (the investment) rises
   across it from today to tomorrow, compounding. Seven company towers stand low along its path; as the ribbon's head
   reaches each one, a gold ripple runs across the floor and the tower rises to meet the ribbon, its industry badge
   lighting above it. The camera rides with the ribbon's head, then pulls back to reveal the whole skyline.
   Fine gold dust drifts in the light. Navy for structure, white for the companies, gold only for capital.
   Desktop: pinned, driven by scroll with a soft lag. Phones: plays once by itself. Reduced motion: the skyline, still. */
const SXRISE = (() => {
  const TAU = Math.PI * 2;
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const e3 = t => 1 - Math.pow(1 - cl(t), 3), eio = t => (t = cl(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), lerp = (a, b, t) => a + (b - a) * t;
  // the companies along the way: position (0..1) and their industry symbol
  const COS = [[.1, 'drop'], [.23, 'pipe'], [.36, 'eye'], [.49, 'chip'], [.62, 'bolt'], [.75, 'sun'], [.88, 'wind']];
  // the investment: slow at first, then compounding
  const f = t => (Math.exp(2.5 * t) - 1) / (Math.exp(2.5) - 1) * .9 + .1 * t;
  const P = t => [lerp(-60, 60, t), 2 + 30 * f(t), -9 * Math.sin(t * Math.PI)];   // a gentle bend gives depth
  const ICON = {
    drop(c) { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(5, -2, 7, 2, 7, 4); c.arc(0, 4, 7, 0, Math.PI); c.bezierCurveTo(-7, 2, -5, -2, 0, -9); c.stroke(); },
    pipe(c) { c.beginPath(); c.moveTo(-10, -3); c.lineTo(10, -3); c.moveTo(-10, 3); c.lineTo(10, 3); c.stroke(); c.strokeRect(-3, -6, 6, 12); c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -10); c.moveTo(-3, -10); c.lineTo(3, -10); c.stroke(); },
    eye(c) { c.strokeRect(-9, -6, 13, 10); c.beginPath(); c.arc(-2.5, -1, 2.6, 0, 7); c.moveTo(4, -3); c.lineTo(9, -6); c.lineTo(9, 4); c.lineTo(4, 1); c.moveTo(-3, 4); c.lineTo(-3, 9); c.stroke(); },
    chip(c) { c.strokeRect(-6, -6, 12, 12); c.strokeRect(-2.5, -2.5, 5, 5); c.beginPath(); [-3, 0, 3].forEach(k => { c.moveTo(k, -6); c.lineTo(k, -9); c.moveTo(k, 6); c.lineTo(k, 9); c.moveTo(-6, k); c.lineTo(-9, k); c.moveTo(6, k); c.lineTo(9, k); }); c.stroke(); },
    bolt(c) { c.beginPath(); c.moveTo(2, -10); c.lineTo(-5, 1); c.lineTo(0, 1); c.lineTo(-2, 10); c.lineTo(5, -1); c.lineTo(0, -1); c.closePath(); c.stroke(); },
    sun(c) { c.beginPath(); c.arc(0, 0, 4, 0, 7); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5); c.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); } c.stroke(); },
    wind(c) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 10); for (let k = 0; k < 3; k++) { const a = k * 2.094 - 1.571; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); } c.stroke(); c.beginPath(); c.arc(0, 0, 1.4, 0, 7); c.fill(); }
  };
  function tex(w, h, paint) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }

  function create(canvas, opts) {
    if (typeof THREE === 'undefined') return null;
    let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    const small = !!opts.small, still = !!opts.still, disp = [], T = o => (disp.push(o), o);
    const BG = new THREE.Color(0xFAF8F4); renderer.setClearColor(BG); renderer.shadowMap.enabled = !small; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(BG, 110, 340);
    const camera = new THREE.PerspectiveCamera(34, 2, .5, 600);

    // light: soft white sky, a warm key from the upper left, and the ribbon's own gold light at its head
    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xE9E4DA, .78));
    const key = new THREE.DirectionalLight(0xFFF3E0, .85); key.position.set(-60, 90, 70); key.target.position.set(0, 0, 0); scene.add(key, key.target);
    if (!small) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -90, right: 90, top: 70, bottom: -70, near: 10, far: 260 }); key.shadow.bias = -.0004; key.shadow.radius = 4; }
    const headLight = new THREE.PointLight(0xF0C36A, 0, 46, 2); scene.add(headLight);

    // the floor: a fine navy grid that fades away into the light; a shadow catcher under the towers
    const grid = new THREE.Mesh(T(new THREE.PlaneGeometry(480, 480)), T(new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      uniforms: { c: { value: new THREE.Color(0x16304B) } },
      vertexShader: 'varying vec2 vP; void main(){ vP = (modelMatrix * vec4(position,1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 c; varying vec2 vP;
        float line(vec2 p, float s, float w){ vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s); return 1.0 - min(min(g.x, g.y) / w, 1.0); }
        void main(){ float minor = line(vP, 4.0, 1.0) * 0.10, major = line(vP, 20.0, 1.2) * 0.2; float fade = 1.0 - smoothstep(40.0, 150.0, length(vP - vec2(0.0, -10.0)));
          gl_FragColor = vec4(c, max(minor, major) * fade); }`, extensions: { derivatives: true } })));
    grid.rotation.x = -Math.PI / 2; grid.position.y = .01; scene.add(grid);
    const catcher = new THREE.Mesh(T(new THREE.PlaneGeometry(480, 480)), T(new THREE.ShadowMaterial({ opacity: .1 }))); catcher.rotation.x = -Math.PI / 2; catcher.receiveShadow = true; scene.add(catcher);

    // the ribbon: a glossy gold tube with a soft halo, drawn out as the story runs
    const pts = []; for (let i = 0; i <= 200; i++) pts.push(new THREE.Vector3(...P(i / 200)));
    const curve = new THREE.CatmullRomCurve3(pts), SEGS = 600, RAD = 10;
    const goldM = T(new THREE.MeshStandardMaterial({ color: 0xD8B25A, metalness: .75, roughness: .22, emissive: 0xC9A04A, emissiveIntensity: .35 }));
    const ribbon = new THREE.Mesh(T(new THREE.TubeGeometry(curve, SEGS, .42, RAD, false)), goldM); ribbon.castShadow = !small; scene.add(ribbon);
    const haloM = T(new THREE.MeshBasicMaterial({ color: 0xE6C27A, transparent: true, opacity: .16, depthWrite: false }));
    const halo = new THREE.Mesh(T(new THREE.TubeGeometry(curve, SEGS, 1.25, 12, false)), haloM); scene.add(halo);
    // where the ribbon is heading: a faint dotted path
    const ahead = []; for (let i = 0; i <= 120; i++) ahead.push(curve.getPoint(i / 120));
    const aheadM = T(new THREE.LineDashedMaterial({ color: 0xC9A04A, dashSize: .9, gapSize: 1.4, transparent: true, opacity: .7 }));
    const aheadL = new THREE.Line(T(new THREE.BufferGeometry().setFromPoints(ahead)), aheadM); aheadL.computeLineDistances(); aheadL.visible = false; scene.add(aheadL);
    const DOTS = 150, dotM = T(new THREE.MeshBasicMaterial({ color: 0xCDA453, transparent: true, opacity: .75 })), dots = new THREE.InstancedMesh(T(new THREE.SphereGeometry(.2, 8, 6)), dotM, DOTS), dmx = new THREE.Object3D();
    for (let i = 0; i < DOTS; i++) { dmx.position.copy(curve.getPoint(i / (DOTS - 1))); dmx.updateMatrix(); dots.setMatrixAt(i, dmx.matrix); } scene.add(dots);
    // its head: a bright orb with a soft glow
    const glowTex = T(tex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,236,196,1)'); g.addColorStop(.25, 'rgba(240,198,110,.6)'); g.addColorStop(1, 'rgba(240,198,110,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }));
    const head = new THREE.Group(); head.add(new THREE.Mesh(T(new THREE.SphereGeometry(.85, 24, 16)), T(new THREE.MeshBasicMaterial({ color: 0xFFF1D2 }))));
    const headGlow = new THREE.Sprite(T(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }))); headGlow.scale.setScalar(9); head.add(headGlow); scene.add(head);

    // the companies: white towers with window grids that light up once backed, a band of light that runs up them at the
    // moment of investment, a rooftop that says what they do, and a badge with their industry symbol
    const facade = () => { const m = tex(64, 256, (c, w, h) => { c.fillStyle = '#FBFAF7'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(22,48,75,.1)';
      for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 14) c.fillRect(x, y, 9, 6); }); m.wrapT = THREE.RepeatWrapping; return T(m); };
    const glowMap = () => { const m = tex(64, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 14) { c.fillStyle = Math.sin(x * 3.1 + y * 7.7) > -.3 ? '#fff' : '#2a2a2a'; c.fillRect(x, y, 9, 6); } }); m.wrapT = THREE.RepeatWrapping; return T(m); };
    const boxG = T(new THREE.BoxGeometry(1, 1, 1)), edgeG = T(new THREE.EdgesGeometry(boxG));
    const R_W = T(new THREE.MeshStandardMaterial({ color: 0xF4F3F0, roughness: .5 })), R_G = T(new THREE.MeshStandardMaterial({ color: 0xC9CFD6, roughness: .45, metalness: .3 })), R_N = T(new THREE.MeshStandardMaterial({ color: 0x22395A, roughness: .5 })), R_P = T(new THREE.MeshStandardMaterial({ color: 0x5E7896, roughness: .3, metalness: .4 }));
    const rm = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !small; return o; };
    const ROOF = {   // a small rooftop detail per industry, built on a 3.6-wide roof
      drop(g) { g.add(rm(T(new THREE.CylinderGeometry(1, 1, 1.3, 20)), R_W, -.6, .65, .3), rm(T(new THREE.CylinderGeometry(1.02, 1.02, .12, 20)), R_G, -.6, 1.3, .3)); },
      pipe(g) { const pp = rm(T(new THREE.CylinderGeometry(.3, .3, 3, 12)), R_G, 0, .8, 0); pp.rotation.z = Math.PI / 2; g.add(pp, rm(boxG, R_N, -1, .3, 0), rm(boxG, R_N, 1, .3, 0)); g.children.slice(-2).forEach(o => o.scale.set(.2, .6, .4)); },
      eye(g) { g.add(rm(T(new THREE.CylinderGeometry(.07, .07, 3, 6)), R_N, .8, 1.5, -.6)); const cam = rm(boxG, R_W, 1.15, 2.9, -.6); cam.scale.set(.7, .35, .4); g.add(cam); },
      chip(g) { [-1, 0, 1].forEach(k => { const b = rm(boxG, R_G, k * 1, .45, 0); b.scale.set(.7, .9, 2); g.add(b); }); },
      bolt(g) { [-1, 1].forEach(k => { const b = rm(boxG, R_N, k * .9, 1.2, 0); b.scale.set(.12, 2.4, .12); g.add(b); }); const bar = rm(boxG, R_N, 0, 2.3, 0); bar.scale.set(2.2, .1, .1); g.add(bar); const tr = rm(boxG, R_G, 0, .5, .9); tr.scale.set(1.2, 1, .8); g.add(tr); },
      sun(g) { [-1.1, 0, 1.1].forEach(k => { const pn = rm(boxG, R_P, k, .55, 0); pn.scale.set(.95, .06, 2.4); pn.rotation.z = .45; g.add(pn); }); },
      wind(g, spin) { g.add(rm(T(new THREE.CylinderGeometry(.06, .1, 3.2, 8)), R_W, 0, 1.6, 0)); const hub = new THREE.Group(); hub.position.set(0, 3.2, .2);
        for (let k = 0; k < 3; k++) { const b = rm(boxG, R_W, 0, .8, 0); b.scale.set(.16, 1.6, .05); const a = new THREE.Group(); a.rotation.z = k * 2.094; a.add(b); hub.add(a); } g.add(hub); spin.push(hub); }
    };
    const badge = icon => T(tex(128, 128, (c, w) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#C9A04A'; c.stroke();
      c.translate(64, 64); c.scale(3, 3); c.strokeStyle = '#16304B'; c.fillStyle = '#16304B'; c.lineWidth = 1.7; c.lineJoin = c.lineCap = 'round'; ICON[icon](c); }));
    const spins = [];
    const towers = COS.map(([t, icon]) => {
      const [x, , z] = P(t), top = P(t)[1] - 2.6, w = 3.6, g = new THREE.Group(); g.position.set(x, 0, z);
      const bodyM = T(new THREE.MeshStandardMaterial({ map: facade(), emissiveMap: glowMap(), emissive: 0xF0C36A, emissiveIntensity: 0, roughness: .4, metalness: .05 }));
      const body = new THREE.Mesh(boxG, bodyM); body.castShadow = body.receiveShadow = !small;
      const edges = new THREE.LineSegments(edgeG, T(new THREE.LineBasicMaterial({ color: 0xC9A04A, transparent: true, opacity: .25 })));
      const cap = new THREE.Mesh(boxG, T(new THREE.MeshStandardMaterial({ color: 0xD6B467, metalness: .4, roughness: .42, emissive: 0xC9A04A, emissiveIntensity: .1 })));
      const roof = new THREE.Group(); ROOF[icon](roof, spins);
      const bandM = T(new THREE.MeshBasicMaterial({ color: 0xF2CB7A, transparent: true, opacity: 0, depthWrite: false })), band = new THREE.Mesh(boxG, bandM);
      g.add(body, edges, cap, roof, band); scene.add(g);
      const bm = T(new THREE.SpriteMaterial({ map: badge(icon), transparent: true, depthWrite: false, opacity: 0 })), b = new THREE.Sprite(bm); b.scale.setScalar(4.4); scene.add(b);
      const rmM = T(new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })), rip = new THREE.Mesh(T(new THREE.RingGeometry(2.6, 3, 64)), rmM);
      rip.rotation.x = -Math.PI / 2; rip.position.set(x, .05, z); scene.add(rip);
      const ringM = T(new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })), ring = new THREE.Mesh(T(new THREE.RingGeometry(4.2, 4.35, 72)), ringM);
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, .04, z); scene.add(ring);
      return { t, x, z, w, top, body, bodyM, edges, cap, roof, band, bandM, b, bm, rip, rm: rmM, ringM };
    });
    const setTower = (o, hgt) => { const { body, edges, cap, roof, w } = o; body.scale.set(w, hgt, w); body.position.y = hgt / 2; edges.scale.copy(body.scale); edges.position.copy(body.position);
      cap.scale.set(w + .14, .22, w + .14); cap.position.y = hgt + .11; roof.position.y = hgt + .22; const rep = Math.max(.2, hgt / 14); o.bodyM.map.repeat.set(1, rep); o.bodyM.emissiveMap.repeat.set(1, rep); };

    // far behind, softened by the haze: the energy world these companies work in
    const BGM = T(new THREE.MeshStandardMaterial({ color: 0xD3DAE2, roughness: .9 })), BGL = T(new THREE.LineBasicMaterial({ color: 0xB4BFCB, transparent: true, opacity: .9 }));
    const bgSpin = []; let bs = 5; const brnd = () => (bs = (bs * 16807) % 2147483647) / 2147483647;
    const bgAt = (g, x, z) => { g.position.set(x, 0, z); scene.add(g); return g; };
    const bgTurbine = (x, z, s) => { const g = bgAt(new THREE.Group(), x, z); g.scale.setScalar(s); g.add(rm(T(new THREE.CylinderGeometry(.35, .7, 26, 10)), BGM, 0, 13, 0)); const hub = new THREE.Group(); hub.position.set(0, 26, 1);
      for (let k = 0; k < 3; k++) { const b = rm(boxG, BGM, 0, 6, 0); b.scale.set(.45, 12, .15); const a = new THREE.Group(); a.rotation.z = k * 2.094; a.add(b); hub.add(a); } g.add(hub); bgSpin.push([hub, .25 + brnd() * .2]); };
    const bgPylon = (x, z) => { const g = bgAt(new THREE.Group(), x, z), h = 20, v = []; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => v.push(a * 2.4, 0, b * 2.4, a * .5, h, b * .5));
      for (let k = 1; k <= 4; k++) { const y = k / 5 * h, w = 2.4 - 1.9 * k / 5; v.push(-w, y, -w, w, y, -w, w, y, -w, w, y, w, w, y, w, -w, y, w, -w, y, w, -w, y, -w); } v.push(-4.5, h - 1, 0, 4.5, h - 1, 0);
      const lg = T(new THREE.BufferGeometry()); lg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.add(new THREE.LineSegments(lg, BGL)); return [x, h - 1, z]; };
    const bgRefinery = (x, z) => { const g = bgAt(new THREE.Group(), x, z); [[0, 0, 1.8, 24], [4, 2, 1.3, 18], [-4, 1, 1.1, 15], [8, -1, .6, 30]].forEach(([a, b, r, h]) => g.add(rm(T(new THREE.CylinderGeometry(r, r, h, 14)), BGM, a, h / 2, b))); [[-9, 3], [-14, 3]].forEach(([a, b]) => g.add(rm(T(new THREE.CylinderGeometry(3.2, 3.2, 4, 20)), BGM, a, 2, b))); };
    const bgSolar = (x, z) => { const g = bgAt(new THREE.Group(), x, z); for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const pn = rm(boxG, BGM, c * 2.6 - 10, 1, r * 3); pn.scale.set(2.3, .1, 1.6); pn.rotation.x = -.5; g.add(pn); } };
    const bgData = (x, z) => { const g = bgAt(new THREE.Group(), x, z); [[0, 0, 14, 7, 10], [16, 2, 10, 5, 8]].forEach(([a, b, w, h, d]) => { const m = rm(boxG, BGM, a, h / 2, b); m.scale.set(w, h, d); g.add(m); }); };
    const ZB = -150;
    bgTurbine(-150, ZB - 10, 1); bgTurbine(-132, ZB - 18, .9); bgTurbine(-115, ZB - 6, 1.05);
    const py = [bgPylon(-40, ZB + 4), bgPylon(-8, ZB + 2), bgPylon(24, ZB + 4)];
    for (let i = 0; i < py.length - 1; i++) { const a = new THREE.Vector3(...py[i]), b = new THREE.Vector3(...py[i + 1]); [-4.5, 4.5].forEach(o => { const pts2 = []; for (let k = 0; k <= 14; k++) { const t2 = k / 14, q = a.clone().lerp(b, t2); q.x += o * 0; q.y -= Math.sin(Math.PI * t2) * 2.4; q.z += 0; pts2.push(q.clone().add(new THREE.Vector3(o, 0, 0))); } scene.add(new THREE.Line(T(new THREE.BufferGeometry().setFromPoints(pts2)), BGL)); }); }
    bgData(46, ZB - 4); bgSolar(90, ZB + 6); bgTurbine(130, ZB - 12, 1); bgTurbine(150, ZB - 4, .85); bgRefinery(178, ZB - 10);
    // the light of tomorrow: a soft warm glow high on the right, growing as the story moves on
    const sunM = T(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: .2, fog: false })), sunS = new THREE.Sprite(sunM); sunS.position.set(110, 80, -190); sunS.scale.setScalar(170); scene.add(sunS);

    // fine gold dust drifting up through the light
    const DN = small ? 160 : 420, dg = T(new THREE.BufferGeometry()), dpos = new Float32Array(DN * 3); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < DN; i++) { dpos[i * 3] = -70 + rnd() * 140; dpos[i * 3 + 1] = rnd() * 44; dpos[i * 3 + 2] = -40 + rnd() * 60; }
    dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    const dust = new THREE.Points(dg, T(new THREE.PointsMaterial({ color: 0xD3AA55, size: small ? 2.2 : 2.6, sizeAttenuation: false, transparent: true, opacity: .55, depthWrite: false }))); scene.add(dust);

    // ---------- the camera rides with the ribbon's head, then pulls back to show the skyline ----------
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const KEYS = [
      [0, V(-78, 30, 70), V(-24, 2, -10)],    // today: the orb and the road ahead in the middle of the screen; the bottom is quiet floor
      [.34, V(-44, 17, 48), V(-6, 10, -6)],
      [.6, V(2, 26, 56), V(28, 18, -6)],
      [.8, V(-8, 42, 152), V(14, 14, -4)],
      [1, V(-10, 43, 155), V(14, 14, -4)]
    ];
    const cr = (p0, p1, p2, p3, t, o) => { const t2 = t * t, t3 = t2 * t, k = a => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3); return o.set(k('x'), k('y'), k('z')); };
    const along = (k, p, o) => { let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++; const t = eio((p - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0])), g = j => KEYS[Math.max(0, Math.min(KEYS.length - 1, j))][k]; return cr(g(i - 1), g(i), g(i + 1), g(i + 2), t, o); };

    function story(p) {
      const h = ss(.08, .78, p), n = Math.max(1, Math.round(h * SEGS));
      ribbon.geometry.setDrawRange(0, n * RAD * 6); halo.geometry.setDrawRange(0, n * 12 * 6);
      const hp = curve.getPoint(h); head.position.copy(hp); head.visible = true; headLight.position.copy(hp).add(V(0, 2, 4)); headLight.intensity = h > .002 ? 1.6 : 0;
      dots.count = DOTS; dots.geometry.setDrawRange(0, Infinity); const first = Math.min(DOTS, Math.round(h * (DOTS - 1)) + 1);   // only the dots still ahead of the head
      for (let i = 0; i < first; i++) { dmx.position.set(0, -999, 0); dmx.updateMatrix(); dots.setMatrixAt(i, dmx.matrix); } for (let i = first; i < DOTS; i++) { dmx.position.copy(curve.getPoint(i / (DOTS - 1))); dmx.updateMatrix(); dots.setMatrixAt(i, dmx.matrix); } dots.instanceMatrix.needsUpdate = true;
      towers.forEach(o => { const grow = still ? 1 : e3((h - o.t) / .16), inv = still ? 1 : e3((h - o.t) / .04), hgt = lerp(1.4, o.top, grow);
        setTower(o, hgt); o.cap.material.emissiveIntensity = .1 + .18 * inv; o.edges.material.opacity = .25 + .5 * inv; o.bodyM.emissiveIntensity = .55 * ss(.2, 1, grow);
        o.b.position.set(o.x, hgt + (o.roof.children.length ? 6.2 : 3.8), o.z); o.bm.opacity = ss(.3, .8, grow); o.ringM.opacity = .55 * inv;
        const k = (h - o.t) / .08; o.rm.opacity = still || k <= 0 || k >= 1 ? 0 : .7 * (1 - k); o.rip.scale.setScalar(1 + k * 5);
        const kb = (h - o.t) / .07; o.band.visible = !still && kb > 0 && kb < 1; if (o.band.visible) { o.band.scale.set(o.w + .3, .35, o.w + .3); o.band.position.y = hgt * e3(kb); o.bandM.opacity = .85 * Math.sin(Math.PI * kb); } });
      sunM.opacity = .18 + .62 * ss(.2, .85, p);
    }

    // ---------- sizing, loop ----------
    let W = 1, Hh = 1, raf = 0, visible = false, pT = 0, pN = 0, last = 0, clock = 0, onFrame = null, mx = 0, my = 0, mxs = 0, mys = 0;
    const cpos = V(0, 0, 0), look = V(0, 0, 0);
    function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); Hh = Math.max(1, r.height);
      renderer.setPixelRatio(Math.min(small ? 1.5 : 1.75, devicePixelRatio || 1)); renderer.setSize(W, Hh, false); camera.aspect = W / Hh; camera.fov = W / Hh < 1 ? 50 : 34; camera.updateProjectionMatrix(); frame(performance.now()); }
    function frame(now) {
      const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now; clock += dt;
      pN = still ? pT : pN + (pT - pN) * (1 - Math.exp(-dt * 2.4)); if (Math.abs(pT - pN) < 1e-5) pN = pT;
      mxs += (mx - mxs) * (1 - Math.exp(-dt * 1.6)); mys += (my - mys) * (1 - Math.exp(-dt * 1.6));
      along(1, pN, cpos); along(2, pN, look); camera.position.set(cpos.x + mxs * 3, cpos.y - mys * 2 + (still ? 0 : Math.sin(clock * .4) * .3), cpos.z); camera.lookAt(look);
      if (small) camera.clearViewOffset(); else camera.setViewOffset(W, Hh, -W * (.2 + .1 * ss(.72, .86, pN)), 0, W, Hh);   // the scene sits right of the headline
      story(pN);
      if (!still) { spins.forEach((h2, i) => { h2.rotation.z = -clock * 1.6 - i; }); bgSpin.forEach(([h2, sp]) => { h2.rotation.z = -clock * sp; }); headGlow.scale.setScalar(9 + Math.sin(clock * 2.4) * .8); const a = dg.attributes.position; for (let i = 0; i < DN; i++) { let y = a.getY(i) + dt * (.6 + (i % 7) * .08); if (y > 46) y = 0; a.setY(i, y); } a.needsUpdate = true; }
      renderer.render(scene, camera); if (onFrame) onFrame(pN);
    }
    const loop = now => { raf = 0; if (!visible) return; frame(now); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible && !still) { last = 0; raf = requestAnimationFrame(loop); } };
    resize();
    return {
      resize, setP(p) { pT = cl(p); if (still) frame(performance.now()); else kick(); }, pointer(x, y) { mx = x; my = y; }, onFrame(fn) { onFrame = fn; },
      show(v) { visible = v; if (v) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
      dispose() { visible = false; if (raf) cancelAnimationFrame(raf); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); disp.forEach(d => d.dispose && d.dispose()); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); }
    };
  }
  return { create };
})();

/* Hero wiring. Desktop: pinned; a slow scroll draws the line and the headline completes beat by beat
   ("building" as the badges grow, "for tomorrow" as the line reaches the end), then a held ending.
   Phones: the text first, then the chart plays once by itself. Reduced motion: the finished chart, still. */
function sxScapeInit() {
  const hero = document.getElementById('top'); if (!hero || !hero.classList.contains('sxh')) return () => {};
  const track = hero.querySelector('.sxh-track'), canvas = hero.querySelector('.sxh-cv');
  const w1 = hero.querySelector('.sxh-w1'), w2 = hero.querySelector('.sxh-w2'), later = hero.querySelector('.sxh-later');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width: 980px)').matches, scroll = !narrow && !reduce;
  let E = null; try { E = SXRISE.create(canvas, { small: narrow, still: reduce }); } catch (e) { E = null; }
  if (!E) { hero.classList.add('sxh-static'); return () => {}; }
  hero.classList.add('sxh-on'); hero.classList.toggle('sxh-scroll', scroll);
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const fade = (el, o, dy) => { if (!el) return; el.style.opacity = o.toFixed(3); el.style.transform = `translate3d(0,${(dy * (1 - o)).toFixed(1)}px,0)`; el.style.visibility = o < .01 ? 'hidden' : 'visible'; };
  const lede = later && later.querySelector('.sx-lede'), ctas = later && later.querySelector('.hero-ctas'), subs = [...hero.querySelectorAll('.sxh-sub')];
  // each line gets its own moment: "building" once a few companies are growing, "for tomorrow" as the line nears the top,
  // then the paragraph, then the buttons, then a long hold
  // the first screen is the animation and the Ask ScaleIQ box; the headline starts with the first scroll,
  // each part arriving with its moment in the animation: "Investing today," as the ribbon sets off,
  // "building" as the first tower rises, "for tomorrow" as the ribbon reaches the last one; then the paragraph and the buttons
  const l1 = hero.querySelector('.sxh-l1'), askPos = hero.querySelector('.sxh-askpos'), h1 = hero.querySelector('#sx-h1');
  // Ask ScaleIQ: centred at the bottom of the first screen; once the story starts it glides into the text column (bottom left), clear of the animation
  const dock = on => { if (!askPos || askPos.classList.contains('docked') === on) return;
    const r0 = askPos.getBoundingClientRect(); askPos.style.transition = 'none';
    askPos.style.left = on ? Math.round(h1.getBoundingClientRect().left) + 'px' : ''; askPos.classList.toggle('docked', on);
    const r1 = askPos.getBoundingClientRect(), base = on ? '' : 'translateX(-50%) ';   // glide from where it was to its new place
    askPos.style.transform = `${base}translate(${(r0.left - r1.left).toFixed(1)}px,${(r0.top - r1.top).toFixed(1)}px)`; void askPos.offsetWidth;
    askPos.style.transition = ''; askPos.style.transform = ''; };
  const BEATS = [[.03, .15], [.17, .66], [.71, .79]];
  const lit = (el, k) => { if (el) el.style.opacity = (.24 + .76 * k).toFixed(3); };   // pale until its moment, then full colour
  E.onFrame(p => { if (!scroll) return; dock(p > .03); lit(l1, ss(.03, .08, p)); lit(w1, ss(.16, .22, p)); lit(w2, ss(.69, .75, p));
    if (later) { later.style.visibility = 'visible'; later.style.opacity = 1; }
    subs.forEach((el, i) => { const [a, b] = BEATS[i]; fade(el, ss(a, a + .04, p) * (1 - ss(b, b + .03, p)), 10); });
    fade(lede, ss(.81, .86, p), 12); fade(ctas, ss(.86, .91, p), 12); });
  let autoRaf = 0, t0 = 0, played = false;
  const scrollP = () => { const r = track.getBoundingClientRect(), span = track.offsetHeight - innerHeight; return span > 0 ? cl(-r.top / span) : 0; };
  const onScroll = () => { if (scroll) E.setP(scrollP()); };
  const DUR = 26;   // phones: the whole chart in under half a minute, once
  const auto = now => { autoRaf = 0; const x = cl((now - t0) / 1000 / DUR); E.setP(.5 - .5 * Math.cos(x * Math.PI)); if (x < 1) autoRaf = requestAnimationFrame(auto); };
  const onResize = () => { E.resize(); onScroll(); };
  const onMove = e => { const r = canvas.getBoundingClientRect(); E.pointer((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5); };
  if (scroll && matchMedia('(hover: hover) and (pointer: fine)').matches) hero.addEventListener('pointermove', onMove);
  const io = new IntersectionObserver(es => es.forEach(en => { E.show(en.isIntersecting); if (narrow && !reduce && en.isIntersecting && !played) { played = true; t0 = performance.now(); autoRaf = requestAnimationFrame(auto); } }), { threshold: .2 });
  io.observe(canvas); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize);
  if (document.fonts) document.fonts.ready.then(() => E.resize());
  E.setP(reduce ? 1 : scroll ? scrollP() : 0); E.show(true);
  return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); hero.removeEventListener('pointermove', onMove); if (autoRaf) cancelAnimationFrame(autoRaf); E.dispose();
    canvas.replaceWith(canvas.cloneNode(false));   // a fresh canvas (the old one's WebGL context is gone)
    hero.classList.remove('sxh-on', 'sxh-scroll'); hero.querySelectorAll('.sxh-copy [style]').forEach(el => el.removeAttribute('style')); };
}

const sxHero = () => `<section class="sx sxh sxh-chart" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sxh-track"><div class="sxh-stage">
  <div class="sxh-scene" aria-hidden="true"><canvas class="sxh-cv"></canvas></div>
  <div class="wrap sxh-copy">
    <div class="sxh-head">
    <h1 id="sx-h1"><span class="sxh-l1">Investing today,</span> <span class="sxh-l2 sx-g"><span class="sxh-w1">building</span> <span class="sxh-w2">for tomorrow</span></span></h1>
    <div class="sxh-stack"><p class="sxh-sub">Long-term capital for energy technology companies.</p><p class="sxh-sub">Energy customers and engineering teams to help them grow.</p><p class="sxh-sub">A portfolio built for the long term.</p>
    <div class="sxh-later"><p class="sx-lede">Many energy technology companies struggle to grow alone. ScaleIQ gives them long-term capital, energy customers and engineering teams, and keeps them independent.</p>
      <div class="hero-ctas"><a class="btn btn-gold" href="#/contact/portfolio-companies">Discuss joining ScaleIQ <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">See our work</a></div></div></div></div>
  </div>
  <div class="sxh-askpos">
    <form class="sx-ask sxh-ask" role="search" aria-label="Ask ScaleIQ"><label class="sx-ask-k" for="sx-ask-in">Ask ScaleIQ</label>
      <div class="sx-ask-box"><span class="sx-ask-ic" aria-hidden="true">✦</span><input id="sx-ask-in" type="text" autocomplete="off" placeholder="How do I become a ScaleIQ portfolio company?"><button type="submit" class="sx-ask-go" aria-label="Ask"><span aria-hidden="true">→</span></button></div>
      <p class="sx-ask-miss" hidden>We couldn't find a page for that. <a href="#/contact">Ask us directly</a> and a real person will reply.</p></form>
  </div>
  <p class="sx-vh">A gold ribbon of investment rises across a grid from today to tomorrow. As it reaches each energy-technology company on its path (oil and gas, pipelines, monitoring, software and AI, grid and power, solar, wind), that company's tower rises to meet it, until the companies stand as a skyline.</p>
  <svg id="sx-hero-svg" aria-hidden="true" style="display:none"></svg>
</div></div>
</section>`;

/* Ask ScaleIQ: same questions and page routing as the Ask box on scaleiqglobal.ogesone.com, pointed at this site's pages.
   The placeholder types out example questions until the visitor clicks into the box. */
const SX_ASK_ROUTES = [
  [['how many', 'portfolio companies does', 'number of companies'], '/about/companies'],
  [['how do i become', 'become a scaleiq', 'become a portfolio', 'join scaleiq', 'want to join', 'sell my company', 'acquire my company'], '/contact/portfolio-companies'],
  [['receive', 'after joining', 'what happens', 'benefit', 'what do i get'], '/about/impact'],
  [['what we look for', 'look for', 'criteria', 'qualify', 'does scaleiq acquire', 'what kind of companies'], '/about/companies'],
  [['majority stake', 'how much equity', 'ownership'], '/about/companies'],
  [['how long does', 'how long will', 'process take'], '/contact/portfolio-companies'],
  [['investment policy', 'how does scaleiq invest', 'investment approach', 'how we grow'], '/about/overview'],
  [['oges', 'wipa', 'hvms', 'udbhav'], '/about/companies'],
  [['founder', 'who started', 'ceo'], '/about/founders-note'],
  [['leadership', 'management team', 'who runs'], '/about/leadership'],
  [['build software', 'digital partner', 'engineering partner', 'ai services', 'ai partner'], '/serve'],
  [['what services', 'operations offer'], '/services'],
  [['serve', 'clients', 'who do you work with'], '/serve'],
  [['who is scaleiq', 'what is scaleiq', 'tell me about scaleiq', 'what does scaleiq do', 'your business model'], '/about/overview'],
  [['culture', 'work environment', "what's it like to work there"], '/about/culture'],
  [['careers', 'jobs', 'hiring', 'open roles', 'join the team'], '/about/join-us'],
  [['case study', 'case studies', 'examples of your work', 'past projects'], '/resources/case-studies'],
  [['blog', 'articles', 'insights'], '/resources/blogs'],
  [['invest in scaleiq', 'investor', 'funding scaleiq'], '/contact/investors'],
  [['partner with scaleiq', 'partnership', 'reseller', 'alliance'], '/contact/partners'],
  [['contact', 'get in touch', 'talk to someone'], '/contact']
];
const SX_ASK_Q = ['How many portfolio companies does ScaleIQ have?', 'How do I become a ScaleIQ portfolio company?', 'What do portfolio companies receive after joining?', 'What does ScaleIQ look for in a portfolio company?', 'Does ScaleIQ take a majority stake?', 'Tell me about Oges', "What's ScaleIQ's investment approach?", "Tell me about ScaleIQ's founder", "Who's on ScaleIQ's leadership team?", 'Can ScaleIQ build software for my energy company?', 'Is ScaleIQ hiring?'];
function sxHeroInit() {
  // the hero animation; set up again when the screen crosses between phone and desktop layouts
  let scOff = sxScapeInit(); const mq = matchMedia('(max-width: 980px)'), remode = () => { scOff(); scOff = sxScapeInit(); };
  if (mq.addEventListener) mq.addEventListener('change', remode); const stopMq = () => { if (mq.removeEventListener) mq.removeEventListener('change', remode); scOff(); };
  const f = document.querySelector('.sx-ask'); if (!f) return stopMq;
  const inp = f.querySelector('input'), miss = f.querySelector('.sx-ask-miss');
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let q = 0, n = 0, back = false, timer = 0, stopped = still;
  const tick = () => { if (stopped) return; const s = SX_ASK_Q[q];
    if (back) { n--; if (n <= 0) { back = false; q = (q + 1) % SX_ASK_Q.length; } } else { n++; if (n >= s.length) { back = true; inp.placeholder = s; timer = setTimeout(tick, 1400); return; } }
    inp.placeholder = s.slice(0, Math.max(n, 0)); timer = setTimeout(tick, back ? 22 : 45); };
  const stop = () => { if (stopped) return; stopped = true; clearTimeout(timer); inp.placeholder = SX_ASK_Q[q]; };
  const go = e => { e.preventDefault(); stop(); const t = (inp.value.trim() || inp.placeholder).toLowerCase(); if (!t) return;
    const hit = SX_ASK_ROUTES.find(r => r[0].some(k => t.includes(k)));
    if (hit) { miss.hidden = true; location.hash = '#' + hit[1]; } else miss.hidden = false; };
  inp.addEventListener('focus', stop); f.addEventListener('submit', go);
  if (!still) { inp.placeholder = ''; tick(); }
  return () => { stopMq(); stopped = true; clearTimeout(timer); f.removeEventListener('submit', go); inp.removeEventListener('focus', stop); };
}
