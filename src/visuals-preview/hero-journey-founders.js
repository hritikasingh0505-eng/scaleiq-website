// Mockup only. The Technology Innovators (founders) hero visual: independent companies joining the ScaleIQ universe.
// FOUNDERHERO.mount(canvas, hoverEl, active) builds the scene once; it renders only while active() is true.
// It plays by itself (no scroll): the four company platforms arrive one by one, the ScaleIQ hub rises, bridges reach out
// to every platform, the shared advantages appear over the hub, then the wider universe shows around them. After that it
// keeps a quiet loop (light on the bridges, lit windows, the hub's rings). Hover pauses the loop; reduced motion gets the end picture.
window.FOUNDERHERO = { mount(cv, hero, active) {
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.style.display = 'none'; return; }
  R.setPixelRatio(Math.min(1.75, devicePixelRatio || 1)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.06;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog(0xffffff, 40, 72);
  const GOLD = 0xD8B25A, NAVY = 0x1B2B42, V = (x, y, z) => new THREE.Vector3(x, y, z);

  // studio environment drawn in code, so glass and metal pick up soft highlights (same recipe as the client hero)
  const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256; const ex = ec.getContext('2d');
  const eg = ex.createLinearGradient(0, 0, 0, 256); eg.addColorStop(0, '#fff'); eg.addColorStop(.42, '#eef1f5'); eg.addColorStop(.5, '#5d6a7a'); eg.addColorStop(.6, '#b7c1cc'); eg.addColorStop(1, '#3a4554');
  ex.fillStyle = eg; ex.fillRect(0, 0, 512, 256); ex.fillStyle = '#fff'; ex.fillRect(50, 26, 110, 70); ex.fillRect(310, 20, 150, 46); ex.fillStyle = 'rgba(232,190,100,.9)'; ex.fillRect(150, 120, 140, 12);
  const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.encoding = THREE.sRGBEncoding;
  sc.environment = new THREE.PMREMGenerator(R).fromEquirectangular(et).texture;

  sc.add(new THREE.HemisphereLight(0xffffff, 0xe3e8ef, .6));
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(-9, 18, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 12, bottom: -12, near: 1, far: 60 }); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sc.add(sun);
  const hubLight = new THREE.PointLight(0xF2C56A, 0, 18, 2); hubLight.position.set(0, 3, .5); sc.add(hubLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0xDCE4EF, roughness: .9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);

  // materials
  const white = new THREE.MeshStandardMaterial({ color: 0x2A4466, roughness: .5, metalness: .05 });
  const slabM = new THREE.MeshStandardMaterial({ color: 0x1B2B42, roughness: .45, metalness: .1 });
  const roofM = new THREE.MeshStandardMaterial({ color: 0x14233A, roughness: .6 });
  const glassDk = new THREE.MeshStandardMaterial({ color: 0x2B4466, metalness: .6, roughness: .12, envMapIntensity: 1.2 });
  const glassLt = new THREE.MeshPhysicalMaterial({ color: 0xF9D98E, roughness: .05, transparent: true, opacity: .55, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const gold = new THREE.MeshStandardMaterial({ color: 0xF2B632, metalness: 1, roughness: .2 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xDDE2E9, metalness: 1, roughness: .2 });
  const navyM = new THREE.MeshStandardMaterial({ color: NAVY, metalness: .3, roughness: .4 });
  const lawn = new THREE.MeshStandardMaterial({ color: 0x243B5A, roughness: .9 });
  const leafA = new THREE.MeshStandardMaterial({ color: 0xC9A24A, roughness: .85 }), leafB = new THREE.MeshStandardMaterial({ color: 0xA8842F, roughness: .85 });
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x8A7A62, roughness: .9 });
  const pathM = new THREE.MeshStandardMaterial({ color: 0x3A5578, roughness: .8 });
  const edgeG = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0 });

  const rounded = (w, d, h, r) => { const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); return g; };
  const mesh = (geo, mat, x, y, z, par, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) { m.castShadow = true; m.receiveShadow = true; } par.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, par) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z, par);

  // lit windows: small gold panes that twinkle on and off
  const litPanes = [];
  // a modern building block: white floor slabs with ribbon windows between them, a roof cap; some panes lit
  const block = (par, x, z, w, d, floors, fh = .5, y0 = 0) => {
    const g = new THREE.Group(); g.position.set(x, y0, z); par.add(g);
    for (let f = 0; f < floors; f++) { const y = f * fh; box(w, fh * .3, d, white, 0, y, 0, g); box(w - .06, fh * .7, d - .06, glassDk, 0, y + fh * .3, 0, g);
      // mullions on the front and the two sides
      const n = Math.max(2, Math.round(w / .42)); for (let i = 1; i < n; i++) box(.04, fh * .7, .04, white, -w / 2 + i * w / n, y + fh * .3, d / 2 - .02, g);
      const m = Math.max(2, Math.round(d / .42)); for (let i = 1; i < m; i++) { box(.04, fh * .7, .04, white, w / 2 - .02, y + fh * .3, -d / 2 + i * d / m, g); box(.04, fh * .7, .04, white, -w / 2 + .02, y + fh * .3, -d / 2 + i * d / m, g); }
      for (let i = 0; i < n; i++) if ((f * 5 + i * 3 + floors) % 4 === 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w / n - .08, fh * .56), new THREE.MeshBasicMaterial({ color: 0xF3D58A, transparent: true, opacity: .9, toneMapped: false }));
        p.position.set(-w / 2 + (i + .5) * w / n, y + fh * .3 + fh * .35, d / 2 + .001); g.add(p); litPanes.push({ p, ph: Math.random() * 9 }); } }
    box(w + .08, .14, d + .08, roofM, 0, floors * fh, 0, g); return g; };
  const tree = (par, x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g);
    mesh(new THREE.CylinderGeometry(.04, .05, .45, 8), trunkM, 0, .22, 0, g); mesh(new THREE.SphereGeometry(.32, 14, 10), leafA, 0, .62, 0, g); mesh(new THREE.SphereGeometry(.22, 12, 8), leafB, .14, .5, .1, g); return g; };

  // name tags: a white pill with a gold mark and navy text
  const tag = (txt, x, y, z, small) => { const c = document.createElement('canvas'), g = c.getContext('2d'), F = '600 30px Inter, Arial, sans-serif'; g.font = F;
    const w = Math.ceil(g.measureText(txt).width) + 82; c.width = w; c.height = 64; g.font = F;
    g.fillStyle = '#fff'; g.strokeStyle = '#E3D6B4'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 2); g.arcTo(w - 2, 2, w - 2, 62, 30); g.arcTo(w - 2, 62, 2, 62, 30); g.arcTo(2, 62, 2, 2, 30); g.arcTo(2, 2, w - 2, 2, 30); g.fill(); g.stroke();
    g.fillStyle = '#D8B25A'; g.save(); g.translate(36, 32); g.rotate(Math.PI / 4); g.fillRect(-8, -8, 16, 16); g.restore(); g.fillStyle = '#1B2B42'; g.fillText(txt, 58, 43);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, toneMapped: false, depthTest: false, transparent: true, opacity: 0 })); s.renderOrder = 10;
    const k = small ? .5 : .58; s.scale.set(w / 64 * k, k, 1); s.position.set(x, y, z); s.userData.k = s.scale.clone(); sc.add(s); return s; };

  // ── four independent companies, each on its own platform with its own kind of building
  const SPOTS = [[-12.6, 1.6], [-6.4, -3.6], [6.4, -3.6], [12.6, 1.6]], PW = 5.6, PD = 4.2;
  const companies = SPOTS.map(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g);
    const slab = mesh(rounded(PW, PD, .32, .4), slabM, 0, 0, 0, g); slab.castShadow = false;
    const rim = new THREE.LineSegments(new THREE.EdgesGeometry(rounded(PW + .1, PD + .1, .34, .42), 30), edgeG.clone()); rim.position.y = -.01; g.add(rim);
    mesh(rounded(PW - .5, PD - .5, .02, .3), lawn, 0, .34, 0, g, false).receiveShadow = true;
    const top = new THREE.Group(); top.position.y = .36; g.add(top);
    // a path from the front edge to the door, and a few trees
    mesh(new THREE.BoxGeometry(.7, .02, 1.3), pathM, i < 2 ? .6 : -.6, 0, PD / 2 - .75, top, false);
    [[-2.3, -1.6], [2.3, -1.6], [-2.3, 1.5], [2.2, 1.6], [-1.6, 1.75]].forEach(([u, v], k) => tree(top, u, v, .9 + (k % 3) * .12));
    return { g, top, rim, spot: [x, z], tag: null };
  });
  // A: a glass office tower on a podium, a gold crown and a mast
  { const t = companies[0].top; block(t, .9, .5, 2.2, 1.6, 1, .9); block(t, -.3, -.1, 1.8, 1.8, 11, .5, .0);
    box(1.9, .12, 1.9, gold, -.3, 5.6, -.1, t); box(1.4, .4, 1.4, roofM, -.3, 5.72, -.1, t); mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 8), steel, -.3, 6.7, -.1, t);
    mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xF3D58A, toneMapped: false }), -.3, 7.3, -.1, t); }
  // B: a research campus: a long low lab with a glass dome and a dish on the roof, and a small annexe
  { const t = companies[1].top; block(t, -.2, 0, 3.6, 2, 3, .55); block(t, 1.95, .55, 1.1, 1, 2, .5);
    const dome = mesh(new THREE.SphereGeometry(.85, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glassLt, -.9, 1.79, 0, t, false); dome.renderOrder = 3;
    mesh(new THREE.TorusGeometry(.86, .04, 8, 48), gold, -.9, 1.8, 0, t).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.05, .07, .5, 10), steel, .9, 2.0, -.3, t);
    const dish = mesh(new THREE.SphereGeometry(.42, 24, 10, 0, Math.PI * 2, 0, Math.PI / 3.2), new THREE.MeshStandardMaterial({ color: 0xF7F8FA, roughness: .4, side: THREE.DoubleSide }), .9, 2.55, -.3, t);
    dish.rotation.set(-.9, .4, 0); companies[1].dish = dish; }
  // C: a design and build studio: a workshop with a saw-tooth roof of glass, rows of solar panels, a small office wing
  { const t = companies[2].top; const w = 3.6, d = 2.2; block(t, -.3, .1, w, d, 2, .55);
    const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(.9, 0); tri.lineTo(0, .55); tri.lineTo(0, 0);
    const tg = new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }); tg.translate(0, 0, -d / 2);
    for (let k = 0; k < 4; k++) { const m = mesh(tg, white, -.3 - w / 2 + k * .9, 1.24, .1, t); const gl = mesh(new THREE.PlaneGeometry(d, .55), glassDk, -.3 - w / 2 + k * .9 + .005, 1.24 + .275, .1, t, false); gl.rotation.y = -Math.PI / 2; }
    block(t, 2.05, .6, .9, 1.1, 4, .5);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const p = mesh(new THREE.BoxGeometry(.7, .04, .42), navyM, -1.6 + k * .85, .16, -1.55 + r * .5, t); p.rotation.x = -.35; } }
  // D: two towers of different height joined by a gold skybridge, with a pavilion at their feet
  { const t = companies[3].top; block(t, -.75, -.2, 1.4, 1.4, 8, .5); block(t, .95, .2, 1.4, 1.4, 10, .5);
    box(1.3, .36, .5, gold, .1, 2.6, 0, t); box(1.2, .28, .42, glassDk, .1, 2.64, 0, t);
    block(t, -.1, 1.2, 1.4, .7, 1, .55); mesh(new THREE.CylinderGeometry(.03, .03, .9, 8), steel, .95, 5.6, .2, t); }
  companies.forEach((c, i) => { c.tag = tag('Company ' + 'ABCD'[i], c.spot[0] + [0, -.6, .6, 0][i], [7.9, 3.3, 3.1, 6.6][i], c.spot[1] + (i % 3 ? 1.2 : 0)); });

  // ── the ScaleIQ hub: a stepped round plaza, a gold ring, a glass pavilion with the name on its roof, two slow rings
  const hub = new THREE.Group(); hub.position.set(0, 0, .5); sc.add(hub);
  const hubIn = new THREE.Group(); hub.add(hubIn);
  mesh(new THREE.CylinderGeometry(3.3, 3.4, .3, 72), slabM, 0, .15, 0, hubIn).castShadow = false;
  mesh(new THREE.CylinderGeometry(2.6, 2.7, .26, 72), slabM, 0, .43, 0, hubIn);
  mesh(new THREE.CylinderGeometry(2.05, 2.05, .14, 72), gold, 0, .63, 0, hubIn);
  const drum = mesh(new THREE.CylinderGeometry(1.55, 1.55, 2.1, 64, 1, true), glassLt, 0, 1.75, 0, hubIn, false); drum.renderOrder = 3;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; mesh(new THREE.BoxGeometry(.05, 2.1, .05), white, Math.cos(a) * 1.55, 1.75, Math.sin(a) * 1.55, hubIn); }
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.7, 40), new THREE.MeshBasicMaterial({ color: 0xF4CF7E, transparent: true, opacity: .3, toneMapped: false, depthWrite: false })); glow.position.y = 1.7; hubIn.add(glow);
  mesh(new THREE.CylinderGeometry(1.75, 1.75, .16, 64), white, 0, 2.88, 0, hubIn); mesh(new THREE.TorusGeometry(1.75, .05, 8, 72), gold, 0, 2.96, 0, hubIn).rotation.x = Math.PI / 2;
  { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#F8F9FB'; g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
    g.font = '700 118px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1B2B42'; g.fillText('Scale', 214, 262); g.fillStyle = '#C99A3A'; g.fillText('IQ', 396, 262);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 2.97; hubIn.add(m); }
  const rings = [[2.25, NAVY, 2.2], [2.45, GOLD, 1.3]].map(([r, col, y]) => mesh(new THREE.TorusGeometry(r, .03, 8, 120), new THREE.MeshStandardMaterial({ color: col, metalness: .6, roughness: .3 }), 0, y, 0, hubIn));
  rings.forEach(r => r.rotation.x = Math.PI / 2);
  const hubRim = new THREE.Mesh(new THREE.RingGeometry(3.6, 3.64, 120), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, toneMapped: false })); hubRim.rotation.x = -Math.PI / 2; hubRim.position.y = .02; hub.add(hubRim);

  // ── bridges from the hub to every platform: a white deck on slim piers, low rails, a gold line down the middle
  const H0 = V(0, 0, .5);
  const bridges = companies.map((c, i) => {
    const P = V(c.spot[0], 0, c.spot[1]), dir = P.clone().sub(H0); dir.y = 0; const full = dir.length(); dir.normalize();
    const a = H0.clone().add(dir.clone().multiplyScalar(3.25));
    const edge = Math.abs(dir.x) / (PW / 2) > Math.abs(dir.z) / (PD / 2) ? (PW / 2) / Math.abs(dir.x) : (PD / 2) / Math.abs(dir.z);
    const L = full - 3.25 - edge + .1;
    const g = new THREE.Group(); g.position.copy(a); g.rotation.y = Math.atan2(dir.x, dir.z); sc.add(g);
    const deck = new THREE.Group(); g.add(deck);
    box(.9, .1, L, slabM, 0, .24, L / 2, deck); box(.06, .14, L, white, -.44, .34, L / 2, deck); box(.06, .14, L, white, .44, .34, L / 2, deck);
    mesh(new THREE.BoxGeometry(.08, .012, L), new THREE.MeshBasicMaterial({ color: GOLD, toneMapped: false }), 0, .345, L / 2, deck, false);
    for (let k = 1; k < Math.floor(L / 1.6); k++) box(.22, .24, .22, roofM, 0, 0, k * 1.6, deck);
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(.11, 14, 10), new THREE.MeshBasicMaterial({ color: 0xFFF3D2, toneMapped: false, fog: false })); pulse.visible = false; g.add(pulse);
    pulse.add(new THREE.Mesh(new THREE.SphereGeometry(.28, 14, 10), new THREE.MeshBasicMaterial({ color: 0xF6D58C, transparent: true, opacity: .35, depthWrite: false, toneMapped: false })));
    const back = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 8), new THREE.MeshBasicMaterial({ color: NAVY, toneMapped: false })); back.visible = false; g.add(back);
    return { g, deck, L, pulse, back }; });

  // ── the shared advantages: five tags over the hub, each tied to it by a thin gold line
  const ADV = ['Capital', 'People', 'Business development', 'Engineering expertise', 'Industry network'];
  const advY = j => 7.6 - Math.abs(j - 2) * .35;   // a gentle arch, wide enough that no two tags touch
  const adv = ADV.map((n, j) => { const x = (j - 2) * 4.1, y = advY(j), z = .5 - Math.abs(j - 2) * .4;
    const s = tag(n, x, y, z, true); const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 3.1, .5), V(x, y - .3, z)]), new THREE.LineDashedMaterial({ color: GOLD, dashSize: .12, gapSize: .1, transparent: true, opacity: 0 }));
    ln.computeLineDistances(); sc.add(ln); return { s, ln }; });

  // ── the wider universe: more company platforms further back, and a gold dashed ring that holds them all
  const farSpots = [[-18.5, -6], [-11, -9.5], [0, -11], [11, -9.5], [18.5, -6]];
  const far = farSpots.map(([x, z], k) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g);
    mesh(rounded(3.6, 2.8, .26, .3), slabM, 0, 0, 0, g).castShadow = false; mesh(rounded(3.1, 2.3, .02, .25), lawn, 0, .28, 0, g, false);
    const t = new THREE.Group(); t.position.y = .3; g.add(t); block(t, -.3, 0, 1.4, 1.2, 3 + (k % 3) * 2, .5); block(t, .9, .3, .9, .8, 2, .5); tree(t, -1.3, .8, .8); tree(t, 1.3, -.8, .8);
    g.scale.setScalar(.001); g.visible = false; return g; });
  const ringPts = Array.from({ length: 200 }, (_, i) => { const a = i / 200 * Math.PI * 2; return V(Math.cos(a) * 21, .03, .5 + Math.sin(a) * 13.5); });
  const uRing = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineDashedMaterial({ color: GOLD, dashSize: .5, gapSize: .35, transparent: true, opacity: 0 })); uRing.computeLineDistances(); sc.add(uRing);
  // a soft gold beam rising from the hub, and gold dust drifting up over the whole universe
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.4, 9, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xF4CF7E, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  beam.position.set(0, 7.5, .5); sc.add(beam);
  const DN = 110, dpos = new Float32Array(DN * 3); for (let k = 0; k < DN; k++) { dpos[k * 3] = (Math.random() - .5) * 38; dpos[k * 3 + 1] = Math.random() * 10; dpos[k * 3 + 2] = (Math.random() - .5) * 20; }
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xE8C26A, size: .14, transparent: true, opacity: 0, depthWrite: false })); sc.add(dust);

  // camera: a low three-quarter view, closer than before so the scene fills the hero area like the client scene does
  const cam = new THREE.PerspectiveCamera(31, 1, .1, 220), look = V(0, 4.8, 0);
  let base = V(0, 12, 30), wide = 1, sw = 0, sh = 0;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight, narrow = w < 860; if (!w || !h || (w === sw && h === sh)) return; sw = w; sh = h; R.setSize(w, h, false); cam.aspect = w / h;
    wide = Math.max(1, 1.75 / cam.aspect); base = V(0, 12 * wide, 30 * wide); look.set(0, !narrow ? 2.2 : cam.aspect < 1 ? 1.4 : 0, -1);
    sc.fog.near = 42 * wide; sc.fog.far = 76 * wide; cam.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();

  // timeline (seconds from the first frame shown): companies 0–2.6, hub 2.4–3.8, bridges 3.6–5.6, advantages 5.4–7, universe 7–9.4
  let paused = false, px = 0, py = 0, tx = 0, ty = 0, t = 0, last = performance.now(), t0 = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  hero.addEventListener('pointerenter', () => paused = true); hero.addEventListener('pointerleave', () => { paused = false; tx = ty = 0; });
  hero.addEventListener('pointermove', e => { const b = hero.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; });
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = v => { v = cl(v); return v * v * (3 - 2 * v); }, back = v => { v = cl(v); const c = 1.4; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  let shadowT = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!active()) { last = now; return; }
    fit(); if (!t0) t0 = now;
    const dt = Math.min(.1, Math.max(0, (now - last) / 1000) || 0); last = now; const I = still ? 99 : (now - t0) / 1000; if (!paused && !still) t += dt; const T = still ? 9 : t;
    companies.forEach((c, i) => { const a = ease((I - .2 - i * .08) / .8), b = back((I - .2 - i * .08) / .8);
      c.g.visible = a > 0; c.g.position.y = (1 - a) * -1.2; c.top.scale.set(1, Math.max(.001, b), 1);
      c.tag.material.opacity = 0; c.rim.material.opacity = .9 * ease((I - 1.4 - i * .08) / .6); });
    const h = back((I - 1.2) / 1.0); hub.visible = h > 0; hubIn.scale.set(1, Math.max(.001, h), 1); hubRim.material.opacity = .9 * ease((I - 2.2) / .6);
    hubLight.intensity = (2 + .8 * (.5 + .5 * Math.sin(T * 1.1))) * ease((I - 2) / 1);
    glow.material.opacity = (.4 + .15 * (.5 + .5 * Math.sin(T * 1.1))) * ease((I - 1.8) / 1);
    rings[0].rotation.z = T * .25; rings[1].rotation.z = -T * .18; rings[0].position.y = 2.2 + .05 * Math.sin(T); rings[1].position.y = 1.3 + .05 * Math.cos(T);
    bridges.forEach((b, i) => { const e = ease((I - 2.2 - i * .08) / 1.0); b.g.visible = e > 0; b.deck.scale.set(1, 1, Math.max(.001, e));
      const cyc = 4.2, u = ((T + i * 1.05) % cyc) / cyc, on = I > 3.4 && !still && u < .7; b.pulse.visible = on; if (on) b.pulse.position.set(0, .45, b.L * (u / .7));
      const u2 = ((T + i * 1.05 + 2.1) % cyc) / cyc, on2 = I > 4.2 && !still && u2 < .7; b.back.visible = on2; if (on2) b.back.position.set(.22, .42, b.L * (1 - u2 / .7)); });
    adv.forEach((a, j) => { const e = ease((I - 5.4 - j * .25) / .6); a.s.material.opacity = 0; a.ln.material.opacity = 0;
    });
    far.forEach((g, k) => { const e = back((I - 3.8 - k * .1) / .8); g.visible = e > 0; g.scale.setScalar(Math.max(.001, e)); });
    uRing.material.opacity = .9 * ease((I - 4.6) / 1.2);
    beam.material.opacity = (.1 + .06 * Math.sin(T * 1.3)) * ease((I - 2.4) / 1.2);
    dust.material.opacity = .75 * ease((I - 3) / 1.5);
    if (!still) { const pa = dgeo.attributes.position.array; for (let k = 0; k < DN; k++) { pa[k * 3 + 1] += dt * .4; if (pa[k * 3 + 1] > 10) pa[k * 3 + 1] = 0; } dgeo.attributes.position.needsUpdate = true; }
    if (companies[1].dish && !still) companies[1].dish.rotation.y = .4 + .5 * Math.sin(T * .3);
    litPanes.forEach(l => { l.p.material.opacity = still ? .9 : .45 + .5 * (Math.sin(T * .6 + l.ph) > -.2 ? 1 : 0); });
    // the shadows follow the build while it moves, then stay still
    if (I < 10 && now - shadowT > 90) { shadowT = now; R.shadowMap.needsUpdate = true; }
    const pull = ease((I - 4.8) / 2.0);   // the camera eases back a little as the universe appears
    px += ((paused ? tx : 0) - px) * .05; py += ((paused ? ty : 0) - py) * .05;
    const sway = still ? 0 : Math.sin(T * .14) * 2.6 * ease((I - 5) / 2);   // after the build, the camera drifts slowly side to side
    cam.position.set(base.x + px * 2.4 + sway, base.y * (1 + .1 * pull) - py * 1.2, base.z * (1 + .1 * pull)); cam.lookAt(look);
    R.render(sc, cam);
  }
  requestAnimationFrame(frame);
} };
