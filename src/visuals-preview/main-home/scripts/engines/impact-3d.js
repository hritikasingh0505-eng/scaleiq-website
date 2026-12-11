// Mockup only (Dec 2026). Three live 3D pictures for "What our companies change in energy operations", replacing the supplied JPGs,
// in the site's visual language (see hero-journey-eco.js): isometric miniature models on glass platforms, matte white and steel,
// navy screens, thin gold paths with light pulses, soft studio light and contact shadows. No numbers anywhere.
//   IMPACT3D.mount(canvas, kind, active)   kind: 'automate' | 'knowledge' | 'live'; active() says whether it is on screen.
// Motion: the models rise in once, the gold paths draw on, then light travels along them; screens update. Reduced motion: still.
window.IMPACT3D = { mount(cv, kind, active) {
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.style.display = 'none'; return; }
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), V = (x, y, z) => new THREE.Vector3(x, y, z), GOLD = 0xD8B25A, NAVY = 0x0F2036;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // studio light (the same set-up as the hero visual)
  const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256; const ex = ec.getContext('2d'), eg = ex.createLinearGradient(0, 0, 0, 256);
  eg.addColorStop(0, '#fff'); eg.addColorStop(.42, '#eef1f5'); eg.addColorStop(.5, '#5d6a7a'); eg.addColorStop(.6, '#b7c1cc'); eg.addColorStop(1, '#3a4554');
  ex.fillStyle = eg; ex.fillRect(0, 0, 512, 256); ex.fillStyle = '#fff'; ex.fillRect(50, 26, 110, 70); ex.fillRect(310, 20, 150, 46);
  const et = new THREE.CanvasTexture(ec); et.mapping = THREE.EquirectangularReflectionMapping; et.encoding = THREE.sRGBEncoding;
  sc.environment = new THREE.PMREMGenerator(R).fromEquirectangular(et).texture;
  sc.add(new THREE.HemisphereLight(0xffffff, 0xe3e8ef, .6));
  const sun = new THREE.DirectionalLight(0xffffff, .95); sun.position.set(-6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 40 }); sun.shadow.radius = 6; sun.shadow.bias = -.0005; sc.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .12 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);

  // materials
  const white = new THREE.MeshStandardMaterial({ color: 0xF7F8FA, roughness: .55 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xE6EAF0, metalness: 1, roughness: .2 });
  const steelDk = new THREE.MeshStandardMaterial({ color: 0x9AA6B4, metalness: 1, roughness: .28 });
  const navy = new THREE.MeshStandardMaterial({ color: NAVY, metalness: 0, roughness: .45, envMapIntensity: .35 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xE2B04A, metalness: 1, roughness: .22 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xEEF4FA, roughness: .05, transparent: true, opacity: .45, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide, depthWrite: false });
  const edgeW = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95 }), edgeG = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: .85 });
  const rounded = (w, d, h, r) => { const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); return g; };
  const mesh = (g, m, x = 0, y = 0, z = 0, p = sc) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // a glass plinth with a white edge and a thin gold rim on the floor
  const plinth = (x, z, w, d, h = .18, p = sc) => { const g = rounded(w, d, h, .22), m = mesh(g, glass, x, .01, z, p); m.castShadow = false; m.renderOrder = 2;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), edgeW));
    const rl = new THREE.LineSegments(new THREE.EdgesGeometry(rounded(w + .1, d + .1, .01, .26), 30), edgeG); rl.position.set(x, .005, z); p.add(rl); return m; };
  // a screen: a canvas texture redrawn by draw(g, T)
  const screen = (w, h, draw, pw = 512) => { const c = document.createElement('canvas'); c.width = pw; c.height = Math.round(pw * h / w); const g = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); m.upd = T => { draw(g, c.width, c.height, T); tx.needsUpdate = true; }; m.upd(0); return m; };
  // a thin gold path (draws on once) with a light pulse that runs along it
  const paths = [];
  const path = (pts, off = 0, r = .045) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .2);
    const tube = mesh(new THREE.TubeGeometry(c, 120, r, 8), new THREE.MeshStandardMaterial({ color: 0xE2B04A, metalness: .8, roughness: .3, emissive: 0x5a4210, emissiveIntensity: .4 })); tube.castShadow = false;
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(r * 2.6, 14, 10), new THREE.MeshBasicMaterial({ color: 0xFFE7A8, toneMapped: false }));
    pulse.add(new THREE.Mesh(new THREE.SphereGeometry(r * 6, 14, 10), new THREE.MeshBasicMaterial({ color: 0xF6D58C, transparent: true, opacity: .28, depthWrite: false, toneMapped: false }))); sc.add(pulse);
    const P = { c, tube, pulse, off, arrived: 0, last: 0 }; paths.push(P); return P; };
  const rise = [];   // groups that rise in on the first view: [group, delay]
  const grp = (x, z, delay) => { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); rise.push([g, delay]); return g; };
  const ticks = [];   // per-frame updates
  let look = V(0, .9, 0), dist = 15.5;

  if (kind === 'automate') {
    // routine work: paper forms, a binder and a desk phone on the left feed one workflow console on the right; each arrival ticks a step
    const L = grp(-3.2, 0, 0); plinth(-3.2, 0, 3.6, 3.4, .16);
    const docTex = screen(1, 1.3, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#0F2036'; g.fillRect(36, 40, 200, 18); g.fillStyle = '#C9D1DC';
      for (let i = 0; i < 9; i++) g.fillRect(36, 96 + i * 52, i % 3 === 2 ? 280 : 420, 12); g.strokeStyle = '#DCE2EA'; g.lineWidth = 3; g.strokeRect(300, 30, 180, 60); }, 512).material;
    [[-.7, .9, -.4, .0], [-.55, .96, -.25, .14], [-.4, 1.02, -.1, .28]].forEach(([x, y, z, r], i) => { const s = mesh(new THREE.BoxGeometry(1.15, .03, 1.5), white, x - .2, .22 + i * .035, z + .3, L); s.rotation.y = r;
      const top = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.45), docTex); top.rotation.x = -Math.PI / 2; top.position.y = .018; s.add(top); });
    const binder = mesh(rounded(.42, 1.3, .95, .05), navy, .95, .17, -.7, L); binder.rotation.y = -.25; mesh(new THREE.BoxGeometry(.03, .7, .9), gold, 1.13, .55, -.75, L).rotation.y = -.25;
    const phone = new THREE.Group(); phone.position.set(.6, .17, .85); phone.rotation.y = -.5; L.add(phone);
    mesh(rounded(1, .8, .22, .12), white, 0, 0, 0, phone); const kp = mesh(new THREE.BoxGeometry(.42, .02, .4), steelDk, .12, .24, .08, phone); kp.rotation.x = -.15;
    const hs = mesh(new THREE.CylinderGeometry(.09, .09, .85, 12), navy, -.28, .34, 0, phone); hs.rotation.x = Math.PI / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.32, .015, 6, 40), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(-.28, .36, 0); phone.add(ring);
    // the console: a monitor on a stand with a checklist that ticks step by step, and a small server unit with a gold status strip
    const Rg = grp(2.9, -.1, .25); plinth(2.9, -.1, 3.6, 3.2, .16);
    mesh(rounded(1.1, .7, .08, .1), steel, 0, .17, .1, Rg); mesh(new THREE.BoxGeometry(.14, 1.1, .1), steel, 0, .75, -.05, Rg);
    const mon = new THREE.Group(); mon.position.set(0, 1.85, 0); mon.rotation.x = -.06; Rg.add(mon); mesh(new THREE.BoxGeometry(2.9, 1.8, .1), navy, 0, 0, 0, mon);
    let step = 0;
    const chk = screen(2.7, 1.62, (g, w, h) => { g.fillStyle = '#0F2036'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(30, 26, 160, 12);
      for (let i = 0; i < 4; i++) { const y = 74 + i * 56, on = i < step; g.strokeStyle = on ? '#D8B25A' : 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.strokeRect(34, y, 30, 30);
        if (on) { g.beginPath(); g.moveTo(40, y + 15); g.lineTo(48, y + 24); g.lineTo(60, y + 6); g.stroke(); } g.fillStyle = on ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.3)'; g.fillRect(84, y + 9, [260, 220, 300, 190][i], 12); }
      g.strokeStyle = '#D8B25A'; g.lineWidth = 6; g.beginPath(); g.arc(w - 90, 130, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * step / 4); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.arc(w - 90, 130, 46, -Math.PI / 2 + Math.PI * 2 * step / 4, Math.PI * 1.5); g.stroke(); });
    chk.position.set(0, 0, .055); mon.add(chk);
    const srv = new THREE.Group(); srv.position.set(1.45, .17, .85); Rg.add(srv); mesh(rounded(.9, .8, .9, .06), white, 0, 0, 0, srv);
    const strip = [0, 1, 2].map(i => mesh(new THREE.BoxGeometry(.6, .05, .02), new THREE.MeshBasicMaterial({ color: 0x9AA6B4, toneMapped: false }), 0, .25 + i * .22, .41, srv));
    path([[-3.5, .24, .6], [-2, .2, .9], [0, .2, 1.1], [1.6, .2, .6], [2.9, .2, .2]], 0);
    path([[-2.3, .24, -.7], [-1, .2, -.9], [.6, .2, -.6], [2, .2, -.3], [2.9, .2, -.1]], .33);
    path([[-2.6, .24, .9], [-1.2, .2, 1.6], [.8, .2, 1.5], [2.2, .2, 1.1], [2.9, .2, .3]], .66);
    ticks.push((T, arrivals) => { step = still ? 3 : Math.floor(arrivals) % 5; chk.upd(T); strip.forEach((s, i) => s.material.color.setHex(i < step ? GOLD : 0x9AA6B4));
      const k = (T % 4) / 4; ring.material.opacity = still ? 0 : Math.max(0, .7 - k * 1.4); ring.scale.setScalar(1 + k * 1.6); });
    look = V(0, 1, 0); dist = 15;
  }

  if (kind === 'knowledge') {
    // knowledge kept: a field helmet and a procedure tablet pass what they hold into a layered model of the plant, layer by layer
    const S = grp(.8, 0, .1); const layers = [];
    [0, .42, .84].forEach((y, i) => { const g = rounded(4.6 - i * .5, 3.6 - i * .4, .3, .3), m = mesh(g, glass, 0, .01 + y, 0, S); m.castShadow = false; m.renderOrder = 2;
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), edgeW));
      const glow = new THREE.Mesh(rounded(4.3 - i * .5, 3.3 - i * .4, .06, .26), new THREE.MeshBasicMaterial({ color: 0xE9B957, transparent: true, opacity: .06, depthWrite: false, toneMapped: false })); glow.position.y = y + .14; S.add(glow);
      const rim = new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0 })); rim.position.copy(m.position); S.add(rim); glow.rim = rim; layers.push(glow); });
    const P = new THREE.Group(); P.position.y = 1.2; S.add(P);   // the plant on top, in white and steel
    mesh(rounded(3.4, 2.5, .06, .12), white, 0, 0, 0, P);
    [[-1.1, -.55, 1.5], [-.65, -.65, 1.15]].forEach(([x, z, h]) => { mesh(new THREE.CylinderGeometry(.2, .22, h, 20), steel, x, .06 + h / 2, z, P); for (let k = 1; k < 5; k++) mesh(new THREE.TorusGeometry(.215, .018, 6, 24), steelDk, x, .06 + h * k / 5, z, P).rotation.x = Math.PI / 2; mesh(new THREE.SphereGeometry(.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), steel, x, .06 + h, z, P); });
    [[.45, -.6], [1.05, -.6], [.75, .15]].forEach(([x, z]) => { mesh(new THREE.CylinderGeometry(.34, .34, .5, 28), white, x, .31, z, P); mesh(new THREE.SphereGeometry(.34, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), white, x, .56, z, P).scale.y = .35; mesh(new THREE.TorusGeometry(.345, .012, 6, 40), gold, x, .5, z, P).rotation.x = Math.PI / 2; });
    mesh(new THREE.CylinderGeometry(.035, .05, 1.9, 10), steelDk, 1.4, 1, .85, P); const flame = mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshBasicMaterial({ color: GOLD, toneMapped: false }), 1.4, 1.98, .85, P);
    for (let i = 0; i < 4; i++) { mesh(new THREE.BoxGeometry(.05, .5, .05), steelDk, -1.2 + i * .45, .31, .75, P); } mesh(new THREE.BoxGeometry(1.5, .04, .22), steel, -.52, .56, .75, P);
    [[-1.1, .55, -.55, .3], [-.65, .45, -.65, .3]].forEach(([x, y, z]) => mesh(new THREE.CylinderGeometry(.03, .03, 1.2, 8), steel, x + .6, y, z + .65, P).rotation.set(0, 0, Math.PI / 2));
    // the sources: a hard hat on a plinth, a procedure tablet on another
    const A = grp(-3.6, .9, .3); plinth(-3.6, .9, 1.6, 1.4, .14);
    const hat = mesh(new THREE.SphereGeometry(.42, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, .15, 0, A); hat.scale.y = .85;
    mesh(new THREE.CylinderGeometry(.56, .56, .03, 32), white, 0, .16, .06, A); mesh(new THREE.BoxGeometry(.07, .1, .7), gold, 0, .42, 0, A);
    const B = grp(-3.4, -1.3, .4); plinth(-3.4, -1.3, 1.8, 1.4, .14);
    const tab = new THREE.Group(); tab.position.set(0, .5, 0); tab.rotation.x = -.55; B.add(tab); mesh(new THREE.BoxGeometry(1.2, .85, .05), navy, 0, 0, 0, tab);
    const tsc = screen(1.1, .76, (g, w, h, T) => { g.fillStyle = '#0F2036'; g.fillRect(0, 0, w, h); g.fillStyle = '#D8B25A'; g.fillRect(24, 22, 110, 10);
      for (let i = 0; i < 5; i++) { g.fillStyle = i === Math.floor(T * .8) % 5 ? 'rgba(216,178,90,.9)' : 'rgba(255,255,255,.3)'; g.fillRect(24, 58 + i * 34, 18, 18); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(56, 62 + i * 34, [300, 240, 330, 200, 270][i], 10); } }, 512);
    tsc.position.z = .03; tab.add(tsc); ticks.push(T => { if (Math.floor(T * 8) !== tsc.k) { tsc.k = Math.floor(T * 8); tsc.upd(T); } });
    path([[-3.6, .45, .9], [-2.4, .25, .9], [-1.4, .2, .5]], 0); path([[-3.4, .35, -1.3], [-2.4, .22, -1.1], [-1.4, .2, -.6]], .5);
    ticks.push((T, arrivals) => { const fill = still ? 3 : arrivals % 4; layers.forEach((l, i) => { const on = fill > i; l.material.opacity += ((on ? .5 : .06) - l.material.opacity) * .06; l.rim.material.opacity += ((on ? .95 : 0) - l.rim.material.opacity) * .06; });
      flame.scale.setScalar(1 + .25 * Math.sin(T * 6)); });
    look = V(-.4, 1.1, 0); dist = 15.5;
  }

  if (kind === 'live') {
    // live production: a pumpjack at a wellhead sends readings along a gold line to a live operations screen that keeps updating
    const J = grp(-3, 0, 0); plinth(-3, 0, 4.2, 2.6, .14);
    mesh(new THREE.BoxGeometry(3.4, .14, .8), steelDk, 0, .21, 0, J);
    [[-.35, .32], [-.35, -.32]].forEach(([x, z]) => { const leg = mesh(new THREE.BoxGeometry(.09, 1.9, .09), steel, x, 1.12, z * .7, J); leg.rotation.x = z > 0 ? .16 : -.16; });
    mesh(new THREE.BoxGeometry(.09, 1.6, .09), steel, .05, 1, 0, J).rotation.z = -.22;
    const beam = new THREE.Group(); beam.position.set(-.35, 2.05, 0); J.add(beam); mesh(new THREE.BoxGeometry(3, .16, .14), navy, .25, 0, 0, beam);
    const hh = new THREE.Shape(); hh.absarc(0, 0, .55, -Math.PI / 2.4, Math.PI / 2.4, false); hh.lineTo(-.12, .2); hh.lineTo(-.12, -.2); hh.closePath();
    const head = mesh(new THREE.ExtrudeGeometry(hh, { depth: .2, bevelEnabled: false, curveSegments: 16 }), navy, 1.55, 0, -.1, beam);
    const crank = new THREE.Group(); crank.position.set(-1.4, .75, 0); J.add(crank); mesh(new THREE.BoxGeometry(.3, .5, .3), steelDk, -1.4, .5, 0, J);
    const cw = mesh(new THREE.BoxGeometry(.9, .26, .16), gold, .3, 0, .22, crank); mesh(new THREE.BoxGeometry(.9, .26, .16), gold, .3, 0, -.22, crank);
    const pitman = mesh(new THREE.BoxGeometry(.05, 1, .05), steel, 0, 0, 0, J);
    const rod = mesh(new THREE.CylinderGeometry(.025, .025, 1, 8), steel, 1.65 - .35 + .55, 1, 0, J);
    const wh = new THREE.Group(); wh.position.set(1.85, .2, 0); J.add(wh); mesh(new THREE.CylinderGeometry(.16, .2, .5, 16), steel, 0, .25, 0, wh); mesh(new THREE.CylinderGeometry(.12, .12, .3, 16), white, 0, .62, 0, wh);
    mesh(new THREE.TorusGeometry(.14, .025, 8, 24), gold, .2, .45, 0, wh).rotation.y = Math.PI / 2; mesh(new THREE.CylinderGeometry(.05, .05, .7, 10), steel, .45, .35, 0, wh).rotation.z = Math.PI / 2;
    // a flow meter on the line
    const M = grp(.2, .9, .2); plinth(.2, .9, 1.2, 1.1, .12); mesh(new THREE.CylinderGeometry(.32, .32, .3, 28), white, 0, .45, 0, M).rotation.x = Math.PI / 2;
    const dial = screen(.5, .5, (g, w, h, T) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#DCE2EA'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * .36, Math.PI * .8, Math.PI * 2.2); g.stroke();
      const a = Math.PI * .8 + Math.PI * 1.4 * (.55 + .2 * Math.sin(T * 1.3)); g.strokeStyle = '#D8B25A'; g.beginPath(); g.arc(w / 2, h / 2, w * .36, Math.PI * .8, a); g.stroke();
      g.strokeStyle = '#0F2036'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * w * .3, h / 2 + Math.sin(a) * w * .3); g.stroke(); }, 128);
    const dm = new THREE.Mesh(new THREE.CircleGeometry(.27, 32), dial.material); dm.position.set(0, .45, .16); M.add(dm);
    // the live screen
    const D = grp(3.1, -.2, .35); plinth(3.1, -.2, 3.4, 2.2, .14); mesh(rounded(.9, .6, .08, .08), steel, 0, .15, .1, D); mesh(new THREE.BoxGeometry(.12, .9, .1), steel, 0, .65, -.05, D);
    const scr = new THREE.Group(); scr.position.set(0, 1.75, 0); scr.rotation.x = -.05; D.add(scr); mesh(new THREE.BoxGeometry(3.1, 1.85, .1), navy, 0, 0, 0, scr);
    const series = Array.from({ length: 40 }, (_, i) => .5 + .18 * Math.sin(i * .5) + .06 * Math.sin(i * 1.7));
    const dash = screen(2.9, 1.66, (g, w, h, T) => { g.fillStyle = '#0F2036'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(26, 22, 150, 11);
      g.fillStyle = '#D8B25A'; g.beginPath(); g.arc(w - 36, 28, 7 + 2 * Math.sin(T * 4), 0, Math.PI * 2); g.fill();
      const cw2 = w * .62, ch = h * .55, x0 = 26, y0 = h * .28; g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0, y0 + i * ch / 3); g.lineTo(x0 + cw2, y0 + i * ch / 3); g.stroke(); }
      const sh = (T * 6) % 1, n = series.length; g.strokeStyle = '#D8B25A'; g.lineWidth = 4; g.beginPath();
      series.forEach((v, i) => { const x = x0 + (i - sh) / (n - 1) * cw2, y = y0 + ch - v * ch; if (x < x0) return; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      const gx = w * .82, gy = h * .5; g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(gx, gy, 46, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = '#D8B25A'; g.beginPath(); g.arc(gx, gy, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * (1.3 + .25 * Math.sin(T * .9))); g.stroke();
      [.45, .62, .38, .7].forEach((v, i) => { g.fillStyle = i === 3 ? '#D8B25A' : 'rgba(255,255,255,.35)'; const bh = (v + .08 * Math.sin(T * 1.4 + i)) * 60; g.fillRect(gx - 44 + i * 24, h - 26 - bh, 14, bh); }); });
    dash.position.z = .055; scr.add(dash);
    let tick = 0; ticks.push(T => { if (++tick % 3 === 0) { if (Math.floor(T * 6) !== dash.k) { dash.k = Math.floor(T * 6); series.push(.5 + .18 * Math.sin(T * 1.1) + .08 * Math.sin(T * 3.1)); series.shift(); } dash.upd(T); dial.upd(T); } });
    // the pumpjack nods: the crank turns, the beam rocks, the pitman arm and the rod follow

    ticks.push(T => { const a = still ? .6 : T * 1.6; crank.rotation.z = -a; const tilt = .16 * Math.sin(a); beam.rotation.z = tilt;
      const cx = -1.4 + Math.cos(-a) * .55, cy = .75 + Math.sin(-a) * .55, bx = -.35 - 1.15 * Math.cos(tilt), by = 2.05 - 1.15 * Math.sin(tilt);
      pitman.position.set((cx + bx) / 2, (cy + by) / 2, .3); pitman.scale.y = Math.hypot(bx - cx, by - cy); pitman.rotation.z = Math.atan2(bx - cx, by - cy) * -1;
      const hx = -.35 + 2.1 * Math.cos(tilt), hy = 2.05 + 2.1 * Math.sin(tilt) - .5; rod.scale.y = Math.max(.2, hy - .65); rod.position.set(1.85, .65 + (hy - .65) / 2, 0); });
    path([[-.8, .2, .1], [-.2, .2, .7], [.2, .2, .9]], 0); path([[.6, .2, .9], [1.6, .2, .6], [2.4, .2, .1], [3.1, .2, -.2]], .5);
    look = V(0, 1, 0); dist = 15.5;
  }

  // camera: an elevated three-quarter view, like the hero visual
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 100); let sw = 0, sh = 0, k = 1;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === sw && h === sh)) return; sw = w; sh = h; R.setSize(w, h, false); cam.aspect = w / h; k = Math.max(1, 1.8 / cam.aspect); cam.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  let t = 0, t0 = 0, last = 0, arrivals = 0;
  function frame(now) {
    if (!cv.isConnected) { R.dispose(); return; }   /* the page was re-rendered: stop */
    requestAnimationFrame(frame); if (!active()) { last = now; return; } fit(); if (!t0) t0 = now;
    const dt = Math.min(.1, (now - (last || now)) / 1000); last = now; t += dt; const intro = still ? 9 : (now - t0) / 1000, T = still ? 4 : t;
    rise.forEach(([g, d]) => { const e = ease((intro - d) / 1.1); g.scale.set(1, Math.max(.001, e), 1); g.visible = e > .002; });
    paths.forEach(p => { const dr = ease((intro - .9 - p.off * .3) / 1.2); p.tube.geometry.setDrawRange(0, Math.ceil(p.tube.geometry.index.count * dr / 6) * 6);
      const cyc = 3.2, u = ((T + p.off * cyc) % cyc) / cyc, on = !still && intro > 2.2 && u < .8; p.pulse.visible = on; if (on) p.pulse.position.copy(p.c.getPointAt(u / .8));
      if (intro > 2.2 && p.last < .8 && u >= .8) arrivals += 1; p.last = u; });
    ticks.forEach(f => f(T, arrivals));
    const sway = still ? 0 : Math.sin(T * .25) * .35;
    cam.position.set(look.x + 6.2 * k + sway, look.y + 6 * k, look.z + dist * .68 * k); cam.lookAt(look);
    R.render(sc, cam); }
  requestAnimationFrame(frame); return true;
} };
