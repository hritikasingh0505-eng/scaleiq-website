// Mockup only. The Energy Leaders hero visual (from hero-ecosystem-preview.html): a connected engineering and intelligence ecosystem.
// ECOHERO.mount(canvas, hoverEl, active) builds the scene once; it renders only while active() is true.
// Self-running motion stops while the mouse is over hoverEl; reduced-motion users get a still picture.
window.ECOHERO = { mount(cv, hero, active) {
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.style.display = 'none'; return; }
  R.setPixelRatio(Math.min(1.75, devicePixelRatio || 1)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.06;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog(0xffffff, 40, 70);
  const GOLD = 0xD8B25A, V = (x, y, z) => new THREE.Vector3(x, y, z);

  // studio environment, drawn in code, so glass and metal pick up soft highlights
  const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256; const ex = ec.getContext('2d');
  const eg = ex.createLinearGradient(0, 0, 0, 256); eg.addColorStop(0, '#fff'); eg.addColorStop(.42, '#eef1f5'); eg.addColorStop(.5, '#5d6a7a'); eg.addColorStop(.6, '#b7c1cc'); eg.addColorStop(1, '#3a4554');
  ex.fillStyle = eg; ex.fillRect(0, 0, 512, 256); ex.fillStyle = '#fff'; ex.fillRect(50, 26, 110, 70); ex.fillRect(310, 20, 150, 46); ex.fillStyle = 'rgba(232,190,100,.9)'; ex.fillRect(150, 120, 140, 12);
  const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.encoding = THREE.sRGBEncoding;
  sc.environment = new THREE.PMREMGenerator(R).fromEquirectangular(et).texture;

  sc.add(new THREE.HemisphereLight(0xffffff, 0xe3e8ef, .55));
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(-8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 10, bottom: -10, near: 1, far: 50 }); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sc.add(sun);
  const coreLight = new THREE.PointLight(0xF2C56A, 1.2, 14, 2); coreLight.position.set(0, 2.6, .5); sc.add(coreLight);

  // floor, with faint rings around the core and a warm glow under it
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0xF5F7FA, roughness: .9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  [6.5, 9, 12.5].forEach((r, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(r, r + .03, 160), new THREE.MeshBasicMaterial({ color: i === 1 ? 0xE6D3A4 : 0xDCE2EA, transparent: true, opacity: .8 }));
    m.rotation.x = -Math.PI / 2; m.position.set(0, .006, .5); sc.add(m); });
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d'), gg = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gg.addColorStop(0, 'rgba(240,200,110,.55)'); gg.addColorStop(.5, 'rgba(240,205,130,.16)'); gg.addColorStop(1, 'rgba(240,205,130,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 256, 256);
  const glowTex = new THREE.CanvasTexture(gc);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, .01, .5); sc.add(pool);

  // materials
  const steel = new THREE.MeshStandardMaterial({ color: 0xE6EAF0, metalness: 1, roughness: .18 });
  const steelDk = new THREE.MeshStandardMaterial({ color: 0x9AA6B4, metalness: 1, roughness: .25 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xE2B04A, metalness: 1, roughness: .2 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xEEF4FA, roughness: .05, transparent: true, opacity: .42, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide, depthWrite: false });
  const edgeW = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95 });
  const edgeG = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: .9 });
  const cad = new THREE.LineBasicMaterial({ color: 0x8C9BB0, transparent: true, opacity: .35 });

  const rounded = (w, d, h, r) => { const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); return g; };
  // a platform: a glass slab with a white edge, a thin gold rim line just above the floor
  const platform = (x, z, w, d, y = 0, h = .22, rim = true) => { const g = rounded(w, d, h, .35), m = new THREE.Mesh(g, glass); m.position.set(x, y + .02, z); m.renderOrder = 2; sc.add(m);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), edgeW));
    if (rim) { const rg = rounded(w + .12, d + .12, .02, .4), rl = new THREE.LineSegments(new THREE.EdgesGeometry(rg, 30), edgeG); rl.position.set(x, y + .01, z); sc.add(rl); }
    return m; };

  // ── 1 · the intelligence core: stacked platforms, a gold plate, a glass cube with an inner glow and the ScaleIQ mark on top
  const core = new THREE.Group(); core.position.set(0, 0, .5); sc.add(core);
  platform(0, .5, 7.4, 5.6, 0, .26); platform(0, .5, 6, 4.6, .32, .24); platform(0, .5, 4.8, 3.7, .62, .2);
  const plate = new THREE.Mesh(rounded(4, 3.1, .14, .3), gold); plate.position.y = .9; plate.castShadow = true; core.add(plate);
  const cube = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.5, 2.5), glass); cube.position.y = 2.32; cube.renderOrder = 3; core.add(cube);
  cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry), new THREE.LineBasicMaterial({ color: 0xD7DEE7 })));
  const inner = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.7, 1.7), new THREE.MeshBasicMaterial({ color: 0xF4CF7E, transparent: true, opacity: .28, toneMapped: false, depthWrite: false })); inner.position.y = 2.25; core.add(inner);
  // circuit lines inside the cube (gold), so it reads as a processor, not a box
  const tr = new THREE.Group(); tr.position.y = 1.15; core.add(tr);
  [[-1, 0, .9, 0], [-.3, 0, .9, 0], [.4, 0, .9, 0], [1, 0, .9, 0], [0, -1, 0, .6], [0, 1, 0, .6]].forEach(([x, z, lx, lz]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(lx ? .03 : 2.4, .02, lz ? .03 : 1.8), new THREE.MeshBasicMaterial({ color: GOLD, toneMapped: false })); m.position.set(x * (lx ? 1 : 0), 0, z * (lz ? .6 : 0)); tr.add(m); });
  const die = new THREE.Mesh(new THREE.BoxGeometry(1.2, .5, 1), gold); die.position.y = 1.4; core.add(die);
  // the mark on top: a white tile with a navy "IQ"
  const mc = document.createElement('canvas'); mc.width = mc.height = 256; const mx = mc.getContext('2d');
  mx.fillStyle = '#F7F8FA'; mx.fillRect(0, 0, 256, 256); mx.strokeStyle = '#D8B25A'; mx.lineWidth = 8; mx.strokeRect(14, 14, 228, 228);
  mx.fillStyle = '#0A1726'; mx.font = '700 120px Inter, Arial, sans-serif'; mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.fillText('IQ', 128, 136);
  const mt = new THREE.CanvasTexture(mc); mt.encoding = THREE.sRGBEncoding;
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: mt, toneMapped: false })); mark.rotation.x = -Math.PI / 2; mark.position.y = 3.585; core.add(mark);

  // ── 2 · engineering: a precision rotor (blades, gold shroud, shaft) with faint CAD construction lines
  platform(-12.6, 1.6, 6.4, 4.4);
  const eng = new THREE.Group(); eng.position.set(-12.6, 2.05, 1.6); eng.rotation.y = .5; sc.add(eng);
  const rotor = new THREE.Group(); eng.add(rotor);
  const blade = new THREE.BoxGeometry(.05, 1.05, .55);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, b = new THREE.Mesh(blade, steel); b.position.set(0, Math.cos(a) * 1.05, Math.sin(a) * 1.05); b.rotation.x = -a; b.rotation.y = .5; b.castShadow = true; rotor.add(b); }
  const hubM = new THREE.Mesh(new THREE.CylinderGeometry(.55, .62, 1.1, 40), steel); hubM.rotation.z = Math.PI / 2; hubM.castShadow = true; rotor.add(hubM);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.55, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), steel); nose.rotation.z = -Math.PI / 2; nose.position.x = .55; rotor.add(nose);
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(1.62, .09, 16, 96), gold); shroud.rotation.y = Math.PI / 2; eng.add(shroud);
  const shroud2 = new THREE.Mesh(new THREE.TorusGeometry(1.62, .05, 12, 96), steel); shroud2.rotation.y = Math.PI / 2; shroud2.position.x = -.45; eng.add(shroud2);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 2.8, 24), steelDk); shaft.rotation.z = Math.PI / 2; shaft.position.x = -1.3; eng.add(shaft);
  const bear = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .5, 32), gold); bear.rotation.z = Math.PI / 2; bear.position.x = -2.3; eng.add(bear);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.6, .9), steelDk); stand.position.set(-2.3, -1.1, 0); stand.castShadow = true; eng.add(stand);
  [1.85, 2.3].forEach(r => { const c = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => V(0, Math.cos(i / 96 * Math.PI * 2) * r, Math.sin(i / 96 * Math.PI * 2) * r))), cad); c.position.x = .3; eng.add(c); });
  const casing = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.95, 1.95, 2.6, 24, 1, true)), cad); casing.rotation.z = Math.PI / 2; casing.position.x = -.4; eng.add(casing);

  // ── 3 · data: a translucent dashboard (minimal bars, one trend line, a ring) standing on its platform
  platform(-6.4, -3.6, 5.6, 3.2);
  const dc = document.createElement('canvas'); dc.width = 640; dc.height = 380; const dx = dc.getContext('2d');
  dx.fillStyle = 'rgba(250,251,253,.82)'; dx.fillRect(0, 0, 640, 380); dx.strokeStyle = 'rgba(10,23,38,.18)'; dx.lineWidth = 3; dx.strokeRect(2, 2, 636, 376);
  dx.fillStyle = 'rgba(10,23,38,.8)'; dx.fillRect(30, 28, 150, 12); dx.fillStyle = 'rgba(10,23,38,.25)'; dx.fillRect(30, 50, 100, 8);
  dx.strokeStyle = 'rgba(10,23,38,.08)'; dx.lineWidth = 2; for (let i = 0; i < 4; i++) { dx.beginPath(); dx.moveTo(30, 120 + i * 60); dx.lineTo(420, 120 + i * 60); dx.stroke(); }
  [.3, .42, .38, .55, .5, .7, .82].forEach((h, i) => { dx.fillStyle = i > 4 ? '#D8B25A' : 'rgba(26,48,82,.75)'; dx.fillRect(44 + i * 54, 330 - h * 210, 30, h * 210); });
  dx.strokeStyle = '#C99A3A'; dx.lineWidth = 5; dx.beginPath(); [[40, 280], [100, 262], [160, 270], [220, 230], [280, 214], [340, 168], [410, 128]].forEach(([a, b], i) => i ? dx.lineTo(a, b) : dx.moveTo(a, b)); dx.stroke();
  dx.lineWidth = 22; dx.strokeStyle = 'rgba(26,48,82,.2)'; dx.beginPath(); dx.arc(530, 150, 58, 0, Math.PI * 2); dx.stroke();
  dx.strokeStyle = '#D8B25A'; dx.beginPath(); dx.arc(530, 150, 58, -Math.PI / 2, Math.PI * 1.05); dx.stroke();
  dx.fillStyle = 'rgba(10,23,38,.2)'; [250, 280, 310].forEach(y => dx.fillRect(470, y, 120, 9));
  const dt = new THREE.CanvasTexture(dc); dt.encoding = THREE.sRGBEncoding;
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.85), new THREE.MeshBasicMaterial({ map: dt, transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
  dash.position.set(-6.4, 1.95, -3.7); dash.rotation.y = .14; dash.renderOrder = 4; sc.add(dash);
  dash.add(new THREE.LineSegments(new THREE.EdgesGeometry(dash.geometry), new THREE.LineBasicMaterial({ color: 0xffffff })));
  const leg = new THREE.Mesh(new THREE.BoxGeometry(3.6, .1, .3), steel); leg.position.set(-6.4, .32, -3.7); leg.rotation.y = .14; sc.add(leg);

  // ── 4 · software infrastructure: three stacked glass layers with gold traces and nodes, joined by thin risers
  platform(6.6, -3.6, 4.8, 3.2);
  const stack = new THREE.Group(); stack.position.set(6.6, 0, -3.6); sc.add(stack);
  [.9, 1.65, 2.4].forEach((y, i) => { const g = rounded(3.4 - i * .3, 2.3 - i * .2, .08, .25), m = new THREE.Mesh(g, glass); m.position.y = y; m.renderOrder = 2; stack.add(m);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), i === 1 ? edgeG : edgeW));
    [[-1, -.5, 1.2, 0], [.2, -.5, 0, .9], [.2, .4, .9, 0], [-1, .2, .7, 0]].forEach(([x, z, lx, lz]) => { const t = new THREE.Mesh(new THREE.BoxGeometry(lx || .03, .015, lz || .03), new THREE.MeshBasicMaterial({ color: GOLD, toneMapped: false }));
      t.position.set(x * (1 - i * .1) + (lx / 2), y + .1, z * (1 - i * .1) + (lz / 2)); stack.add(t); });
    [[-1, -.5], [.2, .4], [1.1, .4]].forEach(([x, z]) => { const n = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .04, 16), gold); n.position.set(x * (1 - i * .1), y + .11, z * (1 - i * .1)); stack.add(n); }); });
  [[-1.4, -.85], [1.4, -.85], [-1.4, .85], [1.4, .85]].forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.6, 8), steel); p.position.set(x * .8, 1.65, z * .8); stack.add(p); });

  // ── 5 · AI: a model surface in a glass case, drawn as a fine wireframe with gold points on its peaks
  platform(12.8, 1.6, 6.2, 4.4);
  const ai = new THREE.Group(); ai.position.set(12.8, 0, 1.6); ai.rotation.y = -.35; sc.add(ai);
  const box = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, 3.2), glass); box.position.y = 1.4; box.renderOrder = 3; ai.add(box);
  box.add(new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: 0xD7DEE7 })));
  const sg = new THREE.PlaneGeometry(4.3, 2.9, 30, 20); sg.rotateX(-Math.PI / 2); const sp = sg.attributes.position, peaks = [];
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), y = .9 * Math.exp(-((x - .9) ** 2 + (z + .3) ** 2) / .9) + .55 * Math.exp(-((x + 1.1) ** 2 + (z - .5) ** 2) / .7) + .12 * Math.sin(x * 2.2) * Math.cos(z * 2.6); sp.setY(i, y); }
  sg.computeVertexNormals();
  const surf = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0x6F829C, wireframe: true, transparent: true, opacity: .55 })); surf.position.y = .55; ai.add(surf);
  const surfFill = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0xF3F6FA, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); surfFill.position.y = .55; ai.add(surfFill);
  [[.9, -.3, 1.45], [-1.1, .5, 1.1], [1.7, .9, .72], [-.2, -1, .68], [-1.8, -.8, .62]].forEach(([x, z, y]) => { const n = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), gold); n.position.set(x, y, z); ai.add(n); peaks.push(n); });

  // ── gold pathways: an engineered network with rounded right-angle turns, every route ending at the core
  const route = (pts, r = .6) => { const P = pts.map(p => V(p[0], .07, p[1])), out = [P[0]];
    for (let i = 1; i < P.length - 1; i++) { const a = P[i].clone().sub(P[i - 1]).normalize(), b = P[i + 1].clone().sub(P[i]).normalize(), rr = Math.min(r, P[i].distanceTo(P[i - 1]) / 2, P[i].distanceTo(P[i + 1]) / 2);
      out.push(P[i].clone().sub(a.clone().multiplyScalar(rr)), P[i].clone().add(b.clone().sub(a).multiplyScalar(rr * .15)), P[i].clone().add(b.clone().multiplyScalar(rr))); }
    out.push(P[P.length - 1]); return new THREE.CatmullRomCurve3(out, false, 'centripetal'); };
  const ROUTES = [
    [[-9.3, 1.8], [-6.2, 1.8], [-6.2, 2.4], [-3.75, 2.4]],          // engineering → core
    [[-6.4, -1.95], [-6.4, -.8], [-3.75, -.8]],                     // data → core
    [[6.6, -1.95], [6.6, -.8], [3.75, -.8]],                        // infrastructure → core
    [[9.6, 1.8], [6.2, 1.8], [6.2, 2.4], [3.75, 2.4]],              // AI → core
    [[-12.6, 3.85], [-12.6, 5.4], [-1.2, 5.4], [-1.2, 3.35]],       // engineering → core, front loop
    [[12.8, 3.85], [12.8, 5.4], [1.2, 5.4], [1.2, 3.35]],           // AI → core, front loop
    [[-10.4, -.65], [-10.4, -3.6], [-9.25, -3.6]],                  // engineering ↔ data
    [[9.25, -3.6], [10.8, -3.6], [10.8, -.65]]];                    // infrastructure ↔ AI
  // the wires are navy (a solid core and a soft navy edge, no glow); the light that runs along them stays gold
  const coreM = new THREE.MeshBasicMaterial({ color: 0x1A2F52, toneMapped: false });
  const glowCol = [[.075, .55, 0x2A4466], [.15, .12, 0x6F829C]];
  const navyN = new THREE.MeshStandardMaterial({ color: 0x1A2F52, metalness: .4, roughness: .35 });
  const nodeGeo = new THREE.CylinderGeometry(.2, .2, .06, 28), haloGeo = new THREE.RingGeometry(.28, .42, 32);
  const paths = ROUTES.map((pts, k) => { const c = route(pts), L = c.getLength(), seg = Math.max(60, Math.round(L * 24));
    const tubes = [new THREE.Mesh(new THREE.TubeGeometry(c, seg, .035, 8), coreM)].concat(glowCol.map(([r, o, col]) => new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 10), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, toneMapped: false, fog: false }))));
    tubes.forEach(t => { t.renderOrder = 1; sc.add(t); });
    const nodes = [0, 1].map(e => { const p = c.getPointAt(e), n = new THREE.Mesh(nodeGeo, navyN); n.position.copy(p).setY(.05); sc.add(n);
      const h = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ color: 0xF2C96E, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); h.rotation.x = -Math.PI / 2; h.position.copy(p).setY(.09); sc.add(h); return { n, h, f: 0 }; });
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xFFF7E2, toneMapped: false, fog: false })); sc.add(pulse);
    const ph = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), new THREE.MeshBasicMaterial({ color: 0xF6D58C, transparent: true, opacity: .35, depthWrite: false, toneMapped: false })); pulse.add(ph);
    const back = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 10), new THREE.MeshBasicMaterial({ color: 0x2A4466, toneMapped: false })); back.visible = false; sc.add(back);   // a small navy packet goes back out to the asset
    return { c, L, tubes, seg, nodes, pulse, back, off: k * .37, last: 0 }; });

  // ── more detail on each part (Dec 2026): a label over each, and small working parts that move
  const label = (txt, num, x, y, z) => { const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '600 30px Inter, Arial, sans-serif';
    const w = Math.ceil(g.measureText(txt).width) + (num ? 96 : 52); c.width = w; c.height = 64; g.font = '600 30px Inter, Arial, sans-serif';
    g.fillStyle = '#0A1726'; g.beginPath(); g.moveTo(32, 0); g.arcTo(w, 0, w, 64, 32); g.arcTo(w, 64, 0, 64, 32); g.arcTo(0, 64, 0, 0, 32); g.arcTo(0, 0, w, 0, 32); g.fill();
    let xx = 26; if (num) { g.fillStyle = '#D8B25A'; g.fillText(num, 26, 43); xx = 72; } g.fillStyle = '#fff'; g.fillText(txt, xx, 43);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, toneMapped: false, depthTest: false, transparent: true })); s.renderOrder = 10;
    s.scale.set(w / 64 * .62, .62, 1); s.position.set(x, y, z); sc.add(s); return s; };
  const labels = [label('Engineering', '01', -12.6, 4.6, 1.6), label('Data and dashboards', '02', -6.4, 4.1, -3.7), label('ScaleIQ intelligence core', '', 0, 5.1, .5),
    label('Software platforms', '03', 6.6, 3.8, -3.6), label('AI models', '04', 12.8, 3.7, 1.6)];
  labels.forEach(s => { s.visible = false; });   // labels hidden at Hritika's request (Dec 2026); kept here in case they come back
  // engineering: bolts round the gold shroud, a motor housing behind the bearing, a coolant line to the floor
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .12, 10), steelDk); b.rotation.z = Math.PI / 2; b.position.set(.08, Math.cos(a) * 1.62, Math.sin(a) * 1.62); eng.add(b); }
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 1.1, 36), steel); motor.rotation.z = Math.PI / 2; motor.position.x = -3.1; motor.castShadow = true; eng.add(motor);
  for (let i = 0; i < 6; i++) { const fin = new THREE.Mesh(new THREE.TorusGeometry(.64, .025, 8, 40), steelDk); fin.rotation.y = Math.PI / 2; fin.position.x = -2.7 - i * .16; eng.add(fin); }
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-3.1, .55, 0), V(-3.1, 1.1, .7), V(-3.5, .4, 1.4), V(-3.6, -1.9, 1.4)]), 40, .07, 10), new THREE.MeshStandardMaterial({ color: 0x2A4466, metalness: .4, roughness: .35 })); eng.add(pipe);
  // data: three KPI tiles in front of the screen, and the screen keeps updating (the trend line moves, the last bar grows)
  const kpis = [-1.5, 0, 1.5].map((dx, i) => { const k = new THREE.Mesh(rounded(1.2, .6, .12, .1), i === 1 ? gold : steel); k.position.set(-6.4 + dx, .3, -2.4); k.castShadow = true; sc.add(k); return k; });
  const series = [280, 262, 270, 230, 214, 168, 128];
  const drawDash = T => { dx.clearRect(0, 0, 640, 380); dx.fillStyle = 'rgba(250,251,253,.86)'; dx.fillRect(0, 0, 640, 380); dx.strokeStyle = 'rgba(10,23,38,.18)'; dx.lineWidth = 3; dx.strokeRect(2, 2, 636, 376);
    dx.fillStyle = 'rgba(10,23,38,.8)'; dx.fillRect(30, 28, 150, 12); dx.fillStyle = 'rgba(10,23,38,.25)'; dx.fillRect(30, 50, 100, 8);
    dx.fillStyle = '#D8B25A'; dx.beginPath(); dx.arc(596, 34, 7 + 2 * Math.sin(T * 4), 0, Math.PI * 2); dx.fill(); dx.fillStyle = 'rgba(10,23,38,.7)'; dx.font = '600 18px Inter, Arial'; dx.fillText('LIVE', 532, 41);
    dx.strokeStyle = 'rgba(10,23,38,.08)'; dx.lineWidth = 2; for (let i = 0; i < 4; i++) { dx.beginPath(); dx.moveTo(30, 120 + i * 60); dx.lineTo(420, 120 + i * 60); dx.stroke(); }
    [.3, .42, .38, .55, .5, .7, .74 + .1 * (.5 + .5 * Math.sin(T * 1.3))].forEach((h, i) => { dx.fillStyle = i > 4 ? '#D8B25A' : 'rgba(26,48,82,.75)'; dx.fillRect(44 + i * 54, 330 - h * 210, 30, h * 210); });
    dx.strokeStyle = '#1A2F52'; dx.lineWidth = 5; dx.beginPath(); series.forEach((b, i) => { const y = b + 8 * Math.sin(T * 1.6 + i * .9); i ? dx.lineTo(40 + i * 61.7, y) : dx.moveTo(40, y); }); dx.stroke();
    dx.lineWidth = 22; dx.strokeStyle = 'rgba(26,48,82,.2)'; dx.beginPath(); dx.arc(530, 150, 58, 0, Math.PI * 2); dx.stroke();
    dx.strokeStyle = '#D8B25A'; dx.beginPath(); dx.arc(530, 150, 58, -Math.PI / 2, -Math.PI / 2 + Math.PI * (1.4 + .3 * Math.sin(T * .8))); dx.stroke();
    dx.fillStyle = 'rgba(10,23,38,.2)'; [250, 280, 310].forEach(y => dx.fillRect(470, y, 120, 9)); dt.needsUpdate = true; };
  // software: status lights on each layer that blink in turn, and a packet that climbs the risers
  const leds = []; [.9, 1.65, 2.4].forEach((y, i) => [0, 1, 2].forEach(j => { const l = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xD8B25A, toneMapped: false })); l.position.set(-1.2 + i * .1 + j * .22, y + .12, .95 - i * .08); stack.add(l); leds.push(l); }));
  const climb = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0x1A2F52, toneMapped: false })); stack.add(climb);
  // AI: a thin gold scan plane sweeps through the model surface
  const scan = new THREE.Mesh(new THREE.PlaneGeometry(.02 + 2.9, 1.9), new THREE.MeshBasicMaterial({ color: 0xE6C47A, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  scan.rotation.y = Math.PI / 2; scan.position.y = 1.35; ai.add(scan);
  const scanEdge = new THREE.LineSegments(new THREE.EdgesGeometry(scan.geometry), new THREE.LineBasicMaterial({ color: 0xD8B25A })); scan.add(scanEdge);
  // core: two thin rings turn round the glass cube, one navy, one gold
  const rings = [[1.95, 0x1A2F52, 2.7], [2.15, 0xD8B25A, 1.9]].map(([r, col, y]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .025, 8, 120), new THREE.MeshStandardMaterial({ color: col, metalness: .6, roughness: .3 })); m.rotation.x = Math.PI / 2; m.position.y = y; core.add(m); return m; });
  // camera: low three-quarter view; the scene sits in the lower half, the headline keeps the top
  const cam = new THREE.PerspectiveCamera(31, 1, .1, 200), look = V(0, 5.2, 0);
  let base = V(0, 14, 30), wide = 1;
  // on narrow screens the canvas is a band under the text (see CSS), so the camera just frames the scene in that band
  let sw = 0, sh = 0;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight, narrow = w < 860; if (!w || !h || (w === sw && h === sh)) return; sw = w; sh = h; R.setSize(w, h, false); cam.aspect = w / h;
    wide = Math.max(1, 1.75 / cam.aspect);                   // keeps all five parts in view
    base = V(0, 12 * wide, 32 * wide); look.set(0, !narrow ? 4.6 : cam.aspect < 1 ? 1.4 : 0, 0);
    sc.fog.near = 40 * wide; sc.fog.far = 70 * wide;   // the fog moves back with the camera, so a far camera doesn't wash the scene out
    cam.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();

  // motion: paths draw on once, then light runs along them into the core; nodes flash as light arrives; the core breathes a little.
  // All of it pauses while the mouse is over the hero; pointer position only adds a gentle parallax.
  let paused = false, px = 0, py = 0, tx = 0, ty = 0, t = 0, intro = 0, last = performance.now();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.addEventListener('pointerenter', () => paused = true); hero.addEventListener('pointerleave', () => { paused = false; tx = ty = 0; });
  hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; });
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  let t0 = 0;   // the paths draw on from the first frame the visual is shown
  function frame(now) {
    requestAnimationFrame(frame);
    if (!active()) { last = now; return; }
    fit(); if (!t0) t0 = now;
    const dt = Math.min(.1, Math.max(0, (now - last) / 1000) || 0); last = now; intro = (now - t0) / 1000; if (!paused && !still) t += dt; const T = still ? 99 : t + 2.2;
    paths.forEach((p, k) => {
      const draw = still ? 1 : ease((intro - .3 - k * .12) / 1.6);                    // draw on once, staggered (not paused by hover)
      p.tubes.forEach(m => m.geometry.setDrawRange(0, Math.ceil(m.geometry.index.count * draw / 6) * 6));
      const cyc = 5.5, u = ((T - 2.2 + p.off * cyc) % cyc) / cyc;                     // one trip every ~5.5 s, towards the core
      const on = T > 2.2 && !still && u < .62; p.pulse.visible = on;
      if (on) p.pulse.position.copy(p.c.getPointAt(Math.min(1, u / .62)));
      if (p.last < .62 && u >= .62 && T > 2.2) p.nodes[1].f = 1;                      // arrival: the end node flashes
      if (p.last > u && T > 2.2) p.nodes[0].f = .7;                                   // departure: the start node lights
      p.last = u;
      p.nodes.forEach(n => { n.f = Math.max(0, n.f - dt * .9); n.h.material.opacity = (still ? .25 : n.f * .9) * draw; n.h.scale.setScalar(1 + n.f * .8); });
    });
    const breath = still ? .5 : .5 + .5 * Math.sin(T * 1.1);
    inner.material.opacity = .34 + .14 * breath; coreLight.intensity = 1 + .5 * breath; pool.material.opacity = .85 + .15 * breath;
    // the extra detail moving
    if (!still) { if (Math.floor(T * 8) !== drawDash.k) { drawDash.k = Math.floor(T * 8); drawDash(T); } } else if (!drawDash.k) { drawDash.k = 1; drawDash(2); }
    leds.forEach((l, i) => { const on = still ? 1 : (Math.floor(T * 3) % leds.length === i || Math.sin(T * 2 + i) > .6) ? 1 : 0; l.material.color.setHex(on ? 0xD8B25A : 0x9AA6B4); });
    const cu = still ? .5 : (T * .35) % 1, cx = [-1.12, 1.12][Math.floor(cu * 2)] ; climb.position.set(cx, .9 + ((cu * 2) % 1) * 1.6, -.68);
    scan.position.x = still ? 0 : Math.sin(T * .7) * 2;
    rings[0].rotation.z = T * .25; rings[1].rotation.z = -T * .18; rings[0].position.y = 2.7 + .05 * Math.sin(T); rings[1].position.y = 1.9 + .05 * Math.cos(T);
    kpis.forEach((k, i) => { k.position.y = .3 + (still ? 0 : .06 * Math.max(0, Math.sin(T * 1.5 - i * 1.1))); });
    paths.forEach(p => { const cyc = 5.5, u = ((T - .4 + p.off * cyc) % cyc) / cyc, on = T > 3 && !still && u < .55; p.back.visible = on; if (on) p.back.position.copy(p.c.getPointAt(1 - u / .55)).setY(.16); });    rotor.rotation.x = T * .12;                                                       // the rotor turns very slowly
    peaks.forEach((n, i) => n.scale.setScalar(1 + .35 * Math.max(0, Math.sin(T * 1.4 - i * 1.2))));
    px += ((paused ? tx : 0) - px) * .05; py += ((paused ? ty : 0) - py) * .05;
    cam.position.set(base.x + px * 2.4, base.y - py * 1.2, base.z); cam.lookAt(look);
    R.render(sc, cam);
  }
  requestAnimationFrame(frame);
} };
