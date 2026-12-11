// Detailed isometric 3D scenes for Client home (Dec 2026): "What our companies change in energy operations" (automate, knowledge, live)
// and "Three ways to start" (build, platforms, specialists). Each scene shows the real engineering it stands for, in the site's style:
// navy and steel parts with thin dark edges, gold only for what matters (data paths, the active part), one calm movement per scene,
// no text and no figures. Transparent canvas, so the section's own background (#F3F3F1) shows through. Needs three.js r128.
//   OPS3D.mount(canvas, kind)  -> true if it started; stops by itself once the canvas leaves the page.
window.OPS3D = (() => {
  const C = { navy: 0x1B2B42, navy2: 0x2A3D57, steel: 0xA7B3C2, steelD: 0x74849A, light: 0xE9EAE6, white: 0xF8F8F5, slab: 0xE3E3DE, gold: 0xD8B25A, goldD: 0xA8842F, ink: 0x0A1726, glow: 0xFFE3A3 };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .62, metalness: .12 }, o || {}));
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const hex = c => '#' + c.toString(16).padStart(6, '0');
  const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

  function kit(scene) {
    const edgeM = new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: .26 });
    const K = {};
    K.add = (geo, m, x, y, z, parent, edges = true) => { const me = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); me.position.set(x, y, z); (parent || scene).add(me); me.castShadow = me.receiveShadow = true;
      if (edges) me.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edgeM)); return me; };
    K.box = (w, h, d, m, x, y, z, p) => K.add(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, p);            // y is the bottom
    K.cyl = (rt, rb, h, m, x, y, z, p, seg = 22) => K.add(new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y + h / 2, z, p);
    K.between = (mesh, a, b) => { const d = b.clone().sub(a); mesh.position.copy(a).addScaledVector(d, .5); mesh.scale.set(1, d.length(), 1);
      mesh.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    K.rod = (r, m) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), typeof m === 'number' ? mat(m) : m); scene.add(me); return me; };
    K.slab = () => {};   // the base slab is sized to the scene in mount()
    const goldM = () => mat(C.gold, { emissive: C.goldD, emissiveIntensity: .35, metalness: .45, roughness: .35 });
    K.pipe = (pts, r, m, tension = .02) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', tension);
      const me = new THREE.Mesh(new THREE.TubeGeometry(cv, Math.max(40, pts.length * 24), r, 10, false), m || goldM()); scene.add(me); me.curve = cv; return me; };
    K.data = pts => K.pipe(pts, .055);
    K.steelPipe = pts => K.pipe(pts, .1, mat(C.steel, { metalness: .35, roughness: .4 }));
    K.pulses = (cv, n, speed, size = .13) => { const ss = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(size, 14, 10), new THREE.MeshBasicMaterial({ color: C.glow })); scene.add(s); ss.push(s); }
      return t => ss.forEach((s, i) => s.position.copy(cv.getPointAt((t * speed + i / n) % 1))); };
    K.screen = (w, h, draw, x, y, z, ry = 0, rx = 0, parent) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
      const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4;
      const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); me.position.set(x, y, z); me.rotation.set(rx, ry, 0, 'YXZ'); (parent || scene).add(me);
      const up = t => { draw(g, cv.width, cv.height, t); tx.needsUpdate = true; }; up(0); return up; };
    K.monitor = (w, h, draw, x, y, z, ry = 0, parent) => { const gr = new THREE.Group(); gr.position.set(x, y, z); gr.rotation.y = ry; (parent || scene).add(gr);
      K.box(.1, .42, .1, C.steelD, 0, 0, -.1, gr); K.box(Math.max(.4, w * .3), .04, .4, C.steelD, 0, 0, -.1, gr);
      K.box(w + .12, h + .12, .1, C.navy, 0, .42, -.05, gr); return K.screen(w, h, draw, 0, .42 + (h + .12) / 2, .006, 0, 0, gr); };
    K.desk = (x, z, w = 2, d = 1.1, ry = 0) => { const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = ry; scene.add(gr);
      K.box(w, .1, d, C.white, 0, .95, 0, gr); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => K.box(.08, .95, .08, C.steelD, a * (w / 2 - .1), 0, b * (d / 2 - .1), gr)); return gr; };
    K.person = (x, z, body = C.steelD, ry = 0, seated = true) => { const gr = new THREE.Group(); gr.position.set(x, 0, z); gr.rotation.y = ry; scene.add(gr);
      if (seated) { K.box(.55, .08, .55, C.navy2, 0, .5, 0, gr); K.box(.08, .5, .08, C.steelD, 0, 0, 0, gr); K.box(.55, .55, .07, C.navy2, 0, .58, -.26, gr); }
      const y0 = seated ? .58 : 0; if (!seated) { K.box(.13, .8, .16, C.navy, -.1, 0, 0, gr); K.box(.13, .8, .16, C.navy, .1, 0, 0, gr); }
      K.cyl(.2, .24, .72, body, 0, y0 + (seated ? 0 : .8), 0, gr, 16); K.add(new THREE.SphereGeometry(.17, 18, 14), 0xD9CBBE, 0, y0 + (seated ? .92 : 1.72), 0, gr, false); return gr; };
    K.glow = (meshes, k) => meshes.forEach(m => { m.material.emissive = new THREE.Color(C.goldD); m.material.emissiveIntensity = k; });
    K.goldM = goldM;
    return K;
  }

  // ---------- What our companies change ----------
  const scenes = {};

  // Automate routine work: paper work orders, a clipboard, a binder and a phone on the field office desk feed a laptop running a
  // workflow board (to do / in progress / done); a task card moves across it, and the laptop syncs to a server rack.
  scenes.automate = (S, K) => {
    K.slab(15, 8);
    const desk = K.desk(-4.6, 0, 3.6, 2.4);
    const paper = (x, z, r, n) => { for (let i = 0; i < n; i++) { const p = K.box(.95, .028, 1.25, C.white, x + i * .02, 1.05 + i * .03, z - i * .015, desk); p.rotation.y = r + i * .05; } };
    paper(-1.05, -.35, .18, 5); paper(-.05, .45, -.25, 3);
    const clip = K.box(.85, .05, 1.15, C.steelD, .95, 1.05, -.45, desk); clip.rotation.y = .3; K.box(.72, .01, .95, C.white, 0, .03, .05, clip); K.box(.34, .07, .12, C.steel, 0, .03, -.5, clip);
    K.box(.3, 1.0, 1.05, C.navy, 1.45, 1.05, .55, desk); K.box(.3, 1.0, 1.05, C.navy2, 1.12, 1.05, .55, desk);
    const ph = K.box(.42, .05, .82, C.navy, .5, 1.05, .6, desk); ph.rotation.y = -.35; K.screen(.36, .72, g => { g.fillStyle = '#DDE6F2'; g.fillRect(0, 0, 512, 1024); g.fillStyle = '#9FB0C6'; for (let i = 0; i < 7; i++) rr(g, 40, 120 + i * 120, 432, 70, 14), g.fill(); }, 0, .03, 0, 0, -Math.PI / 2, ph);
    // laptop on a stand
    K.box(2.8, 1.0, 2.0, C.light, 0, 0, 0);
    K.box(2.2, .08, 1.5, C.steel, 0, 1.0, .1);
    const lid = new THREE.Group(); lid.position.set(0, 1.08, -.62); lid.rotation.x = -.22; S.add(lid); K.box(2.2, 1.45, .06, C.navy, 0, 0, 0, lid);
    let move = 0;
    const board = K.screen(2.04, 1.3, (g, w, h, t) => { g.fillStyle = '#EEF1F5'; g.fillRect(0, 0, w, h); const cw = (w - 64) / 3;
      for (let c = 0; c < 3; c++) { const x = 16 + c * (cw + 16); g.fillStyle = '#DCE2EA'; rr(g, x, 16, cw, h - 32, 10); g.fill(); g.fillStyle = c === 2 ? hex(C.goldD) : '#1B2B42'; rr(g, x + 12, 28, cw * .45, 10, 5); g.fill();
        for (let i = 0; i < 3 - (c === 1 ? 1 : 0); i++) { const y = 56 + i * 58; g.fillStyle = '#fff'; rr(g, x + 10, y, cw - 20, 46, 7); g.fill(); g.fillStyle = '#B9C4D2'; g.fillRect(x + 22, y + 14, cw * .55, 6); g.fillRect(x + 22, y + 26, cw * .35, 6);
          if (c === 2) { g.fillStyle = hex(C.gold); g.beginPath(); g.arc(x + cw - 32, y + 23, 9, 0, 7); g.fill(); } } }
      const u = (t * .16) % 1, seg = Math.min(2, Math.floor(u * 3)), f = ease(Math.min(1, (u * 3 - seg) * 1.6)), cx = 16 + (Math.min(2, seg + f * (seg < 2 ? 1 : 0))) * (cw + 16);
      const y = h - 86; g.fillStyle = '#fff'; g.strokeStyle = hex(C.gold); g.lineWidth = 4; rr(g, cx + 10, y, cw - 20, 50, 8); g.fill(); g.stroke();
      g.fillStyle = '#1B2B42'; g.fillRect(cx + 22, y + 14, cw * .5, 6); g.fillStyle = hex(C.gold); g.fillRect(cx + 22, y + 30, (cw - 44) * Math.min(1, (u * 3) / 3 + .1), 6); move = u; },
      0, 0, .035, 0, 0, lid);
    // server rack
    const rack = K.box(1.35, 3.1, 1.15, C.navy, 4.9, 0, -.2); const leds = [];
    for (let i = 0; i < 9; i++) { K.box(1.12, .2, .03, C.navy2, 0, -1.4 + i * .3, .58, rack); const l = K.box(.1, .06, .03, mat(C.gold, { emissive: C.gold, emissiveIntensity: .2 }), .4, -1.33 + i * .3, .6, rack); leds.push(l); }
    const a = K.data([[-2.7, .06, .5], [-1.4, .06, .5]]), b = K.data([[1.4, .06, .4], [4.2, .06, .4]]);
    const pa = K.pulses(a.curve, 2, .5), pb = K.pulses(b.curve, 3, .45);
    return t => { board(t); pa(t); pb(t); leds.forEach((l, i) => l.material.emissiveIntensity = (Math.sin(t * 6 + i * 1.7) > .3) ? 1 : .15); };
  };

  // Keep operational knowledge: a field engineer's tablet with the unit's P&ID; each part of the processing unit (separator,
  // pump skid, scrubber, control valve) lights up in turn as its procedure is attached, shown as a document tag linked to it.
  scenes.knowledge = (S, K) => {
    K.slab(16, 9);
    // tablet on a stand
    const st = new THREE.Group(); st.position.set(-5.8, 0, .6); st.rotation.y = .5; S.add(st); K.box(1.3, .12, .9, C.steelD, 0, 0, 0, st); K.box(.12, 1.2, .12, C.steelD, 0, .1, -.15, st);
    const tab = new THREE.Group(); tab.position.set(0, 2.1, 0); tab.rotation.x = -.32; st.add(tab); K.box(1.9, 2.5, .09, C.navy, 0, -1.25, 0, tab);
    let cur = 0;
    const pid = K.screen(1.74, 2.34, (g, w, h) => { g.fillStyle = '#F4F6F9'; g.fillRect(0, 0, w, h); const L = (c, k) => { g.strokeStyle = k ? hex(C.gold) : '#1B2B42'; g.lineWidth = k ? 7 : 3; };
      L(0, 0); g.beginPath(); g.moveTo(40, 300); g.lineTo(150, 300); g.moveTo(360, 300); g.lineTo(470, 300); g.moveTo(255, 230); g.lineTo(255, 140); g.lineTo(400, 140); g.moveTo(255, 370); g.lineTo(255, 470); g.lineTo(150, 470); g.moveTo(90, 470); g.lineTo(40, 470); g.stroke();
      L(0, cur === 0); rr(g, 150, 230, 210, 140, 70); g.stroke();
      L(0, cur === 1); g.beginPath(); g.arc(120, 470, 32, 0, 7); g.moveTo(98, 448); g.lineTo(148, 470); g.lineTo(98, 492); g.stroke();
      L(0, cur === 2); rr(g, 400, 60, 70, 160, 35); g.stroke();
      L(0, cur === 3); g.beginPath(); g.moveTo(410, 285); g.lineTo(410, 315); g.lineTo(450, 285); g.lineTo(450, 315); g.closePath(); g.moveTo(430, 300); g.lineTo(430, 270); g.moveTo(418, 270); g.lineTo(442, 270); g.stroke();
      g.fillStyle = '#C4CDD9'; for (let i = 0; i < 4; i++) g.fillRect(40, 560 + i * 26, 300 - i * 50, 10); }, 0, -1.25, .05, 0, 0, tab);
    // processing unit on a skid
    K.box(8.6, .25, 5, C.steelD, 1.2, 0, -.3);
    const vM = mat(C.steel, { metalness: .3, roughness: .45 }), comps = [];
    const sep = new THREE.Group(); sep.position.set(0.6, 1.75, -1.1); S.add(sep);
    const shell = K.add(new THREE.CylinderGeometry(.85, .85, 3.4, 28), vM.clone(), 0, 0, 0, sep); shell.rotation.z = Math.PI / 2;
    [-1.7, 1.7].forEach(x => { const e = K.add(new THREE.SphereGeometry(.85, 28, 18), shell.material, x, 0, 0, sep, false); e.scale.set(.45, 1, 1); });
    [-1, 1].forEach(x => K.box(.25, 1.0, 1.2, C.navy2, 1.5 * x + .6, .25, -1.1));
    comps.push([shell]);
    const pump = new THREE.Group(); pump.position.set(-1.6, .25, 1.2); S.add(pump); K.box(2.0, .2, 1.0, C.navy, 0, 0, 0, pump);
    const mot = K.add(new THREE.CylinderGeometry(.33, .33, .95, 22), vM.clone(), -.4, .58, 0, pump); mot.rotation.z = Math.PI / 2;
    const pb = K.add(new THREE.CylinderGeometry(.36, .36, .5, 22), mot.material, .5, .58, 0, pump); pb.rotation.x = Math.PI / 2; comps.push([mot]);
    const scr = K.cyl(.48, .48, 2.6, vM.clone(), 4.1, .25, -1.4); K.add(new THREE.SphereGeometry(.48, 22, 12, 0, 7, 0, Math.PI / 2), scr.material, 4.1, 2.85, -1.4, null, false); comps.push([scr]);
    K.steelPipe([[2.3, 1.75, -1.1], [3.1, 1.75, -1.1], [3.1, 2.4, -1.4], [3.62, 2.4, -1.4]]);
    K.steelPipe([[.6, .95, -.3], [.6, .83, 1.2], [-.8, .83, 1.2]]);
    K.steelPipe([[-2.2, .83, 1.2], [-3.1, .83, 1.2], [-3.1, .83, 2.2]]);
    K.steelPipe([[4.6, .9, -1.4], [5.4, .9, -1.4], [5.4, .9, .9], [5.9, .9, .9]]);
    const vb = K.cyl(.2, .2, .45, vM.clone(), 5.4, .7, .1); const wh = K.add(new THREE.TorusGeometry(.22, .035, 8, 24), vb.material, 5.4, 1.4, .1, null, false); wh.rotation.x = Math.PI / 2; K.rod(.03, C.steelD).position.set(5.4, 1.25, .1); comps.push([vb, wh]);
    // document tags, and the gold links from the tablet that draw on as each one is attached
    const tagTex = (() => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 320);
      g.fillStyle = hex(C.gold); g.fillRect(0, 0, 256, 26); g.fillStyle = '#B9C4D2'; for (let i = 0; i < 7; i++) g.fillRect(24, 60 + i * 34, i % 3 === 2 ? 120 : 200, 12); return new THREE.CanvasTexture(cv); })();
    const spots = [[.6, 3.6, -1.1], [-1.6, 2.4, 1.2], [4.1, 4.1, -1.4], [5.4, 2.9, .1]], tags = [], links = [];
    spots.forEach((p, i) => { const post = K.rod(.025, C.steelD); K.between(post, V(p[0], p[1] - (i === 0 ? 1.0 : i === 2 ? .8 : 1.0), p[2]), V(p[0], p[1] - .45, p[2]));
      const tg = new THREE.Mesh(new THREE.PlaneGeometry(.75, .95), new THREE.MeshBasicMaterial({ map: tagTex, toneMapped: false, transparent: true, side: THREE.DoubleSide })); tg.position.set(...p); tg.rotation.y = Math.PI / 4; S.add(tg); tags.push(tg);
      const ln = K.pipe([[-5.5, 3.1, .5], [(p[0] - 5.5) / 2, 5.2, (p[2] + .5) / 2], [p[0], p[1] + .55, p[2]]], .035, null, .5); links.push(ln); });
    return t => { const cyc = (t / 2.6) % spots.length, i = Math.floor(cyc), f = cyc - i; if (i !== cur) { cur = i; pid(t); }
      comps.forEach((c, k) => K.glow(c, k === i ? .55 + .35 * Math.sin(f * Math.PI) : 0));
      tags.forEach((tg, k) => { const on = k < i || (k === i && f > .45); const s = k === i ? Math.min(1, Math.max(0, (f - .4) * 4)) : on ? 1 : 0; tg.scale.setScalar(.001 + s); tg.material.opacity = s; });
      links.forEach((ln, k) => { const n = ln.geometry.index.count, u = k < i ? 1 : k === i ? Math.min(1, f * 2.2) : 0; ln.geometry.setDrawRange(0, Math.floor(n * u / 6) * 6); }); };
  };

  // Act on live production data: a pumpjack nods over the wellhead; oil flows through the flow meter to two storage tanks whose sight
  // gauges rise and fall; the meter and tanks report to an RTU with a telemetry mast, and the control-room screen shows the live trend.
  scenes.live = (S, K) => {
    K.slab(17, 9);
    K.box(3.6, .3, 1.1, C.navy, -5.2, 0, 0);
    const P = V(-4.6, 3.1, 0);
    [[-5.5, .3], [-3.7, .3]].forEach(([x, y]) => K.between(K.rod(.09, C.navy2), V(x, y, .25), P.clone().setZ(.25)));
    [[-5.5, .3], [-3.7, .3]].forEach(([x, y]) => K.between(K.rod(.09, C.navy2), V(x, y, -.25), P.clone().setZ(-.25)));
    const beam = new THREE.Group(); beam.position.copy(P); S.add(beam); K.box(4.5, .3, .26, C.navy, 0, -.15, 0, beam);
    K.box(.42, 1.2, .3, C.navy2, 2.35, -.85, 0, beam); const hh = K.add(new THREE.CylinderGeometry(.6, .6, .3, 22, 1, false, 0, Math.PI), C.navy2, 2.55, -.25, 0, beam); hh.rotation.x = Math.PI / 2; hh.rotation.z = -Math.PI / 2;
    K.box(1.0, .95, .85, C.steelD, -6.4, .3, 0); const Cc = V(-6.4, .78, .5);
    const crank = new THREE.Group(); crank.position.copy(Cc); S.add(crank); K.box(.22, 1.3, .1, C.navy, 0, -.65, 0, crank); K.box(.75, .5, .16, C.navy2, 0, -.95, .02, crank);
    const pitman = K.rod(.06, C.steelD), rod = K.rod(.04, C.steel);
    // wellhead and christmas tree
    K.cyl(.32, .36, .45, C.steelD, -2.25, 0, 0); K.cyl(.2, .2, .9, C.steel, -2.25, .45, 0); K.box(.6, .18, .18, C.steel, -2.25, .8, 0); [-.38, .38].forEach(x => K.cyl(.12, .12, .14, C.navy, -2.25 + x, .82, 0, null, 14));
    K.steelPipe([[-1.95, .9, 0], [-1.4, .9, 0], [-1.4, .42, 1.7], [-.4, .42, 1.7]]);
    const mt = K.add(new THREE.CylinderGeometry(.24, .24, .9, 20), mat(C.steel, { metalness: .3 }), .1, .42, 1.7); mt.rotation.z = Math.PI / 2; K.box(.5, .38, .3, C.navy, .1, .66, 1.7);
    const meterDisp = K.screen(.4, .22, (g, w, h, t) => { g.fillStyle = '#0E1A2B'; g.fillRect(0, 0, w, h); g.fillStyle = hex(C.gold); const n = 6; for (let i = 0; i < n; i++) g.fillRect(30 + i * 75, 60 + 40 * (1 + Math.sin(t * 2 + i)) / 2, 50, h - 120 - 40 * (1 + Math.sin(t * 2 + i)) / 2); }, .1, .86, 1.856);
    K.steelPipe([[.55, .42, 1.7], [1.6, .42, 1.7], [1.6, .42, .6]]); K.steelPipe([[2.5, .42, -.6], [3.3, .42, -.6]]);
    const tanks = [], gauges = [];
    [[1.6, -.4], [4.2, -.4]].forEach(([x, z]) => { const tk = K.cyl(1.0, 1.0, 2.6, mat(C.white, { roughness: .5 }), x, 0, z, null, 30); K.cyl(1.05, 1.05, .12, C.steel, x, 2.6, z, null, 30); tanks.push(tk);
      K.box(.16, 2.1, .06, C.light, x, .25, z + 1.02); const f = K.box(.1, 1, .07, mat(C.gold, { emissive: C.gold, emissiveIntensity: .4 }), x, 0, z + 1.04); f.geometry.translate(0, 0, 0); gauges.push(f); });
    // RTU, telemetry mast, control-room screen
    K.box(.9, 1.3, .55, C.light, 6.0, .25, 2.0); K.box(.06, .25, .06, C.steelD, 5.7, 0, 2.0); K.box(.06, .25, .06, C.steelD, 6.3, 0, 2.0);
    K.cyl(.05, .07, 3.8, C.steelD, 6.9, 0, 2.6, null, 10); const dish = K.add(new THREE.CylinderGeometry(.42, .05, .22, 20), C.steel, 6.9, 3.6, 2.6); dish.rotation.z = .9;
    let lv = [.6, .45];
    const ctrl = K.monitor(2.8, 1.65, (g, w, h, t) => { g.fillStyle = '#0E1A2B'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,180,205,.16)'; g.lineWidth = 1;
      for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(16, i * h / 6); g.lineTo(w * .72, i * h / 6); g.stroke(); }
      g.strokeStyle = hex(C.gold); g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 340; x += 4) { const v = .5 + .18 * Math.sin((x + t * 60) * .03) + .07 * Math.sin((x + t * 60) * .11); g.lineTo(16 + x, h * (1 - v)); } g.stroke();
      g.fillStyle = 'rgba(216,178,90,.12)'; g.fillRect(16, h * .3, 340, h * .4);
      lv.forEach((l, i) => { const x = w * .78 + i * 52; g.fillStyle = '#24364F'; rr(g, x, 26, 34, h - 52, 6); g.fill(); g.fillStyle = hex(C.gold); rr(g, x, 26 + (h - 52) * (1 - l), 34, (h - 52) * l, 6); g.fill(); });
      [0, 1, 2].forEach(i => { g.fillStyle = i === 2 ? hex(C.gold) : '#5E9E7E'; g.beginPath(); g.arc(30 + i * 22, 22, 6, 0, 7); g.fill(); }); }, 0, 1.05, -.15, 0, K.desk(6.3, -2.4, 3.3, 1.2));
    const d1 = K.data([[.1, .06, 2.1], [5.6, .06, 2.1]]), d2 = K.data([[6.0, .06, 1.6], [6.0, .06, -1.6], [6.0, .06, -1.9]]), d3 = K.data([[4.2, .06, .7], [5.6, .06, 1.8]]);
    const p1 = K.pulses(d1.curve, 3, .35), p2 = K.pulses(d2.curve, 2, .5), p3 = K.pulses(d3.curve, 1, .5);
    const flow = K.pulses(new THREE.CatmullRomCurve3([V(-1.95, .9, 0), V(-1.4, .9, 0), V(-1.4, .42, 1.7), V(1.6, .42, 1.7), V(1.6, .42, .6)], false, 'catmullrom', .02), 3, .3, .07);
    let fr = 0;
    return t => { const th = t * 1.5, a = -Math.sin(th) * .2; beam.rotation.z = a; crank.rotation.z = th;
      const B = P.clone().add(V(-2.15 * Math.cos(a), -2.15 * Math.sin(a), 0)); B.z = .2;
      K.between(pitman, V(Cc.x - Math.sin(-th) * .65, Cc.y - Math.cos(th) * .65, .6), B);
      const H = P.clone().add(V(2.7 * Math.cos(a), 2.7 * Math.sin(a), 0)); K.between(rod, V(-2.25, 1.35, 0), V(-2.25, H.y - .2, 0));
      lv = [.55 + .22 * Math.sin(t * .5), .45 + .18 * Math.sin(t * .37 + 1.3)]; gauges.forEach((g, i) => { g.scale.y = 2.0 * lv[i]; g.position.y = .3 + lv[i]; });
      p1(t); p2(t); p3(t); flow(t); if ((fr++ & 3) === 0) { ctrl(t); meterDisp(t); } };
  };

  // ---------- Three ways to start ----------

  // We build it for you: sensors on field equipment -> an edge gateway -> the data platform (storage and processing racks) -> a dashboard
  // with an AI forecast; engineers' workstations sit alongside. The path lights up in order, field to dashboard.
  scenes.build = (S, K) => {
    K.slab(17, 9);
    K.box(2.6, .22, 1.2, C.navy, -6.2, 0, .6); const mo = K.add(new THREE.CylinderGeometry(.4, .4, 1.1, 22), mat(C.steel, { metalness: .3 }), -6.8, .65, .6); mo.rotation.z = Math.PI / 2;
    const pu = K.add(new THREE.CylinderGeometry(.42, .42, .55, 22), mo.material, -5.6, .65, .6); pu.rotation.x = Math.PI / 2; K.steelPipe([[-5.6, .65, 1.0], [-5.6, .65, 2.2]]); K.steelPipe([[-5.25, .65, .6], [-4.8, .65, .6], [-4.8, 1.3, .6]]);
    const sens = [[-6.8, 1.08, .6], [-5.6, 1.1, .6], [-4.8, 1.35, .6]].map(p => K.box(.18, .14, .18, mat(C.gold, { emissive: C.gold, emissiveIntensity: .2 }), ...p));
    const gw = K.box(1.0, 1.2, .55, C.light, -2.9, .2, .7); K.box(.06, .2, .06, C.steelD, -3.3, 0, .7); K.box(.06, .2, .06, C.steelD, -2.5, 0, .7); K.cyl(.03, .03, .7, C.steelD, -3.25, 1.4, .7, null, 8); K.cyl(.03, .03, .7, C.steelD, -2.55, 1.4, .7, null, 8);
    const gl = K.box(.5, .08, .03, mat(C.gold, { emissive: C.gold, emissiveIntensity: .2 }), 0, .3, .28, gw);
    const racks = [], rl = []; [[-.2, -.2], [1.3, -.2]].forEach(([x, z]) => { const r = K.box(1.25, 2.8, 1.1, C.navy, x, 0, z); racks.push(r); for (let i = 0; i < 8; i++) { K.box(1.04, .2, .03, C.navy2, 0, -1.25 + i * .3, .56, r); rl.push(K.box(.1, .06, .03, mat(C.gold, { emissive: C.gold, emissiveIntensity: .2 }), .38, -1.2 + i * .3, .58, r)); } });
    const dk = K.desk(5.4, .6, 2.6, 1.3);
    const dash = K.monitor(2.3, 1.35, (g, w, h, t) => { g.fillStyle = '#0E1A2B'; g.fillRect(0, 0, w, h);
      [.5, .7, .45, .8, .62].forEach((v, i) => { g.fillStyle = i === 3 ? hex(C.gold) : '#5C7090'; g.fillRect(24 + i * 30, h - 24 - v * (h * .55), 20, v * (h * .55)); });
      const x0 = 200, x1 = w - 20, mid = x0 + (x1 - x0) * .6, f = x => .45 + .2 * Math.sin(x * .025 + 1) + .08 * Math.sin(x * .09);
      g.strokeStyle = '#A9B8CC'; g.lineWidth = 3; g.beginPath(); for (let x = x0; x <= mid; x += 4) g.lineTo(x, h * (1 - f(x))); g.stroke();
      g.fillStyle = 'rgba(216,178,90,.18)'; g.beginPath(); for (let x = mid; x <= x1; x += 4) g.lineTo(x, h * (1 - f(x)) - 6 - (x - mid) * .12); for (let x = x1; x >= mid; x -= 4) g.lineTo(x, h * (1 - f(x)) + 6 + (x - mid) * .12); g.fill();
      g.setLineDash([10, 8]); g.strokeStyle = hex(C.gold); g.beginPath(); const k = Math.min(1, (t % 7) / 3); for (let x = mid; x <= mid + (x1 - mid) * k; x += 4) g.lineTo(x, h * (1 - f(x))); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(169,184,204,.4)'; g.beginPath(); g.moveTo(mid, 20); g.lineTo(mid, h - 20); g.stroke(); }, 0, 1.05, -.1, 0, dk);
    // engineers' workstations behind
    const code = (g, w, h) => { g.fillStyle = '#16233A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.fillStyle = i % 4 === 1 ? hex(C.gold) : '#5C7090'; g.fillRect(24 + (i % 3) * 22, 20 + i * 22, 80 + ((i * 53) % 200), 9); } };
    [[2.6, -3.0], [5.6, -3.0]].forEach(([x, z]) => { K.desk(x, z, 2.2, 1.1); K.monitor(1.2, .72, code, x, 1.05, z - .2, 0); K.person(x, z + 1.05, C.steelD, Math.PI); });
    const a = K.data([[-4.6, 1.35, .6], [-3.4, .9, .6]]), b = K.data([[-2.4, .7, .7], [-1.0, .06, .7], [-.8, .06, .7]]), c = K.data([[1.95, .06, .6], [4.3, .06, .6]]);
    const pa = K.pulses(a.curve, 1, .6), pb = K.pulses(b.curve, 2, .5), pc = K.pulses(c.curve, 2, .45);
    let fr = 0;
    return t => { const s = (t / 1.3) % 6, on = k => s >= k && s < 5.6;
      sens.forEach(m => m.material.emissiveIntensity = on(0) ? .9 : .15); gl.material.emissiveIntensity = on(1) ? 1 : .15;
      rl.forEach((l, i) => l.material.emissiveIntensity = on(2) ? (Math.sin(t * 6 + i * 1.3) > .2 ? 1 : .3) : .12); K.glow(racks, on(2) ? .18 : 0);
      pa(t); pb(t); pc(t); if ((fr++ & 3) === 0) dash(t); };
  };

  // Use our platforms: a ready platform base with two working modules that set down into place: fleet management (a truck on its route
  // with a GPS tracker, and the route map) and safety (a site camera whose computer vision marks a worker in a hard hat).
  scenes.platforms = (S, K) => {
    K.slab(16, 9);
    K.box(12, .55, 6.6, C.navy, 0, 0, 0);
    const sockets = [-3, 3].map(x => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, .02, 5.4)), new THREE.LineBasicMaterial({ color: C.gold, transparent: true, opacity: .9 })); e.position.set(x, .57, 0); S.add(e); return e; });
    for (let i = 0; i < 6; i++) K.box(.25, .08, .14, mat(C.gold, { emissive: C.goldD, emissiveIntensity: .3 }), -5.6 + i * 2.24, .55, 3.0);
    const modA = new THREE.Group(), modB = new THREE.Group(); S.add(modA); S.add(modB);
    K.box(5, .25, 5.2, C.light, 0, 0, 0, modA); K.box(5, .25, 5.2, C.light, 0, 0, 0, modB);
    // fleet: road, truck, GPS tracker, route map
    K.box(4.6, .04, 1.4, 0x3A4658, 0, .25, .9, modA); for (let i = 0; i < 5; i++) K.box(.45, .01, .08, C.white, -1.8 + i * .9, .29, .9, modA);
    const truck = new THREE.Group(); truck.position.set(0, .29, .9); modA.add(truck);
    K.box(1.9, 1.0, .95, C.white, -.35, .25, 0, truck); K.box(.85, .9, .95, C.navy, .95, .25, 0, truck); K.box(.05, .35, .8, 0x9FB4CF, 1.38, .7, 0, truck);
    [-.9, .1, .95].forEach(x => [-1, 1].forEach(s => { const w = K.add(new THREE.CylinderGeometry(.24, .24, .16, 18), 0x26303D, x, .24, s * .44, truck); w.rotation.x = Math.PI / 2; }));
    const gps = K.cyl(.13, .13, .08, mat(C.gold, { emissive: C.gold, emissiveIntensity: .5 }), .95, 1.15, 0, truck);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .02, 8, 32), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true })); ring.rotation.x = Math.PI / 2; ring.position.set(.95, 1.3, 0); truck.add(ring);
    const pg = new THREE.Group(); pg.position.set(0, .25, -1.4); modA.add(pg); K.box(.12, .9, .12, C.steelD, 0, 0, 0, pg);
    K.box(2.3, 1.45, .1, C.navy, 0, .9, 0, pg); let tx = 0;
    const map = K.screen(2.15, 1.3, (g, w, h, t) => { g.fillStyle = '#E7ECF2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#C3CEDB'; g.lineWidth = 10;
      [[0, 80, w, 120], [0, 230, w, 190], [140, 0, 190, h], [380, 0, 340, h]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
      const pts = [[40, 250], [140, 214], [190, 160], [300, 160], [355, 95], [470, 70]]; g.strokeStyle = hex(C.gold); g.lineWidth = 6; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke();
      const u = (t * .12) % 1, k = u * (pts.length - 1), i = Math.floor(k), f = k - i, A = pts[i], B = pts[Math.min(i + 1, pts.length - 1)];
      g.fillStyle = '#1B2B42'; g.beginPath(); g.arc(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 11, 0, 7); g.fill(); }, 0, 1.62, .056, 0, 0, pg);
    // safety: camera pole, worker in a hard hat, computer-vision box, camera view monitor
    K.cyl(.07, .09, 3.0, C.steelD, -1.8, .25, -1.6, modB, 10); const cam = K.box(.55, .3, .3, C.navy, -1.55, 3.1, -1.4, modB); cam.rotation.set(0, -.6, -.35); K.box(.04, .2, .25, C.gold, .29, -.05, 0, cam);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.4, 4, 1, true), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })); cone.userData.nofit = true; modB.add(cone);
    const wk = K.person(.6, .4, C.gold, -.6, false); modB.add(wk); wk.position.y = .25;
    K.add(new THREE.SphereGeometry(.21, 18, 10, 0, 7, 0, Math.PI / 2), C.white, 0, 1.82, 0, wk, false); K.cyl(.26, .26, .03, C.white, 0, 1.8, 0, wk, 18);
    const det = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(.9, 2.15, .8)), new THREE.LineBasicMaterial({ color: C.gold })); modB.add(det);
    [[1.7, -1.6], [2.2, -1.6]].forEach(([x, z]) => K.cyl(.05, .28, .6, C.gold, x, .25, z, modB, 14));
    K.box(1.5, .08, .1, 0xE8C87A, 1.95, .55, -1.6, modB);
    const mon = K.monitor(1.4, .85, (g, w, h, t) => { g.fillStyle = '#1C2A3D'; g.fillRect(0, 0, w, h); g.fillStyle = '#2E405A'; g.fillRect(0, h * .62, w, h * .38);
      const x = 180 + 60 * Math.sin(t * .6); g.fillStyle = '#C9A24F'; rr(g, x, 120, 60, 110, 18); g.fill(); g.fillStyle = '#E9E3D8'; g.beginPath(); g.arc(x + 30, 100, 24, 0, 7); g.fill();
      g.strokeStyle = hex(C.gold); g.lineWidth = 5; g.strokeRect(x - 26, 60, 112, 186); g.fillStyle = hex(C.gold); g.fillRect(x - 26, 44, 60, 16); }, 1.6, .25, 1.6, -.4, modB);
    let fr = 0;
    return Object.assign(t => { const c = t % 11, drop = (k, d) => { const u = Math.min(1, Math.max(0, (c - d) / 1.2)), up = Math.min(1, Math.max(0, (c - 10.2) / .8)); return (1 - ease(u)) * 4.5 + ease(up) * 4.5; };
      modA.position.set(-3, .55 + drop(modA, .2), 0); modB.position.set(3, .55 + drop(modB, 1.0), 0);
      sockets.forEach((s, i) => s.material.opacity = (i ? drop(0, 1.0) : drop(0, .2)) < .05 ? .25 + .2 * Math.sin(t * 3) : .9);
      tx = Math.sin(t * .5) * 1.0; truck.position.x = tx; const r = (t * .9) % 1; ring.scale.setScalar(1 + r * 1.6); ring.material.opacity = 1 - r;
      const wx = .6 + Math.sin(t * .45) * .7; wk.position.x = wx; det.position.set(wx, 1.35, .4); det.material.opacity = 1;
      const tip = V(-1.55, 3.1, -1.4), tgt = V(wx, .8, .4), mid = tip.clone().lerp(tgt, .5), d = tgt.clone().sub(tip); cone.position.copy(mid); cone.scale.set(1, d.length() / 3.4, 1); cone.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize());
      if ((fr++ & 3) === 0) { map(t); mon(t); } }, { fitT: 5 });
  };

  // Add specialists to your team: your project room (desks, people, a wall screen with the project board) joined by a bridge to a
  // dedicated team office; task cards travel across the bridge both ways and the shared board fills in.
  scenes.specialists = (S, K) => {
    K.slab(17, 9);
    K.box(7, .2, 5.6, C.white, -4, 0, 0); K.box(7, 2.2, .14, C.light, -4, .2, -2.73); K.box(.14, 2.2, 5.6, C.light, -7.43, .2, 0);
    K.box(5.2, .2, 4.8, C.white, 5.0, 0, -.2); K.box(5.2, 2.2, .14, C.light, 5.0, .2, -2.53); K.box(.14, 2.2, 4.8, C.light, 7.53, .2, -.2);
    K.box(2.2, .14, 1.3, C.steel, .55, .06, .4);
    [-.6, .6].forEach(z => { K.between(K.rod(.03, C.gold), V(-.55, .62, .4 + z), V(1.65, .62, .4 + z)); [-.5, .55, 1.6].forEach(x => K.between(K.rod(.025, C.steelD), V(x, .2, .4 + z), V(x, .62, .4 + z))); });
    K.box(1.9, .7, .1, C.navy, 5.0, 1.2, -2.4); // office sign panel (no text)
    let moved = 0;
    const board = K.screen(4.2, 1.7, (g, w, h, t) => { g.fillStyle = '#EEF1F5'; g.fillRect(0, 0, w, h); const cw = (w - 50) / 4;
      for (let c = 0; c < 4; c++) { const x = 10 + c * (cw + 10); g.fillStyle = '#DCE2EA'; rr(g, x, 10, cw, h - 20, 8); g.fill();
        const n = [4, 2, 2, 3][c]; for (let i = 0; i < n; i++) { g.fillStyle = (c + i) % 3 === 0 ? '#F3E3B6' : '#fff'; rr(g, x + 8, 22 + i * 44, cw - 16, 36, 6); g.fill(); g.fillStyle = '#B9C4D2'; g.fillRect(x + 16, 34 + i * 44, cw * .5, 5); } }
      const u = (t * .14) % 1, cx = 10 + (1 + ease(u) * 2) * (cw + 10); g.strokeStyle = hex(C.gold); g.lineWidth = 4; g.fillStyle = '#F3E3B6'; rr(g, cx + 8, h - 60, cw - 16, 36, 6); g.fill(); g.stroke(); moved = u; },
      -4, 1.55, -2.64);
    K.box(4.4, 1.9, .06, C.navy, -4, .6, -2.68);
    [[-5.6, .4], [-2.6, .4]].forEach(([x, z]) => { K.desk(x, z, 2.0, 1.0); K.monitor(1.0, .6, (g, w, h) => { g.fillStyle = '#16233A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 3 ? '#5C7090' : '#A9B8CC'; g.fillRect(20, 20 + i * 36, 120 + (i * 67) % 260, 12); } }, x, 1.05, z - .2, 0); K.person(x, z + 1.0, C.steelD, Math.PI); });
    K.person(-6.6, -1.5, C.steelD, .6, false);
    [[4.0, .1], [6.2, .1]].forEach(([x, z]) => { K.desk(x, z, 1.9, 1.0); K.monitor(1.0, .6, (g, w, h) => { g.fillStyle = '#16233A'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 3 ? '#5C7090' : hex(C.gold); g.fillRect(20, 20 + i * 36, 120 + (i * 53) % 260, 12); } }, x, 1.05, z - .2, 0); K.person(x, z + 1.0, C.gold, Math.PI); });
    const pathA = new THREE.CatmullRomCurve3([V(-2.6, 1.08, .4), V(-.6, .3, .2), V(1.7, .3, .2), V(4.0, 1.08, .1)], false, 'catmullrom', .3);
    const pathB = new THREE.CatmullRomCurve3([V(6.2, 1.08, .1), V(1.7, .3, .65), V(-.6, .3, .65), V(-5.6, 1.08, .4)], false, 'catmullrom', .3);
    const cards = [0, 1, 2, 3].map(i => K.box(.5, .06, .36, mat(i % 2 ? C.white : C.gold, { emissive: i % 2 ? 0 : C.goldD, emissiveIntensity: .3 }), 0, 0, 0));
    let fr = 0;
    return t => { cards.forEach((c, i) => { const cv = i % 2 ? pathB : pathA, u = (t * .16 + i * .25) % 1; c.position.copy(cv.getPointAt(u)); c.rotation.y = u * 2; });
      if ((fr++ & 3) === 0) board(t); };
  };

  // One WebGL renderer for every scene on the page. Each scene is drawn into it and copied onto its own (2D) canvas, so six scenes
  // use one WebGL context instead of six: the browser allows only a few at a time and drops the oldest past that (the hero city).
  let SH = null, SW = 0, SHh = 0;
  const shared = () => { if (SH) return SH; try { SH = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), antialias: true, alpha: true }); } catch (e) { return null; }
    SH.setPixelRatio(1); SH.setClearColor(0, 0); SH.shadowMap.enabled = true; SH.shadowMap.type = THREE.PCFSoftShadowMap; SH.autoClear = false; return SH; };
  const draw = (S, cam, g2, w, h) => { const R = SH; if (w > SW || h > SHh) { SW = Math.max(SW, w); SHh = Math.max(SHh, h); R.setSize(SW, SHh, false); }
    R.setScissorTest(true); R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.clear(); R.render(S, cam); R.setScissorTest(false);
    g2.clearRect(0, 0, w, h); g2.drawImage(R.domElement, 0, SHh - h, w, h, 0, 0, w, h); };

  function mount(cv, kind) {
    if (!window.THREE || !scenes[kind]) return false;
    const R = shared(), g2 = R && cv.getContext('2d'); if (!g2) return false;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const S = new THREE.Scene(), K = kit(S);
    S.add(new THREE.HemisphereLight(0xffffff, 0xC9CCD2, .8)); const sun = new THREE.DirectionalLight(0xffffff, .7); sun.position.set(-6, 18, 10); S.add(sun); S.add(sun.target); S.add(new THREE.AmbientLight(0xffffff, .12));
    const tick = scenes[kind](S, K);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200); cam.position.set(30, 25, 30); cam.lookAt(0, .6, 0); cam.updateMatrixWorld();
    // base slab sized to what the scene holds, with a small margin; then soft shadows over that area
    const boxOf = () => { const b = new THREE.Box3(); S.updateMatrixWorld(true); S.traverse(o => { if (o.isMesh && !o.userData.nofit) b.expandByObject(o); }); return b; };
    tick(tick.fitT || 0); const inner = boxOf(), ic = inner.getCenter(V(0, 0, 0)), is = inner.getSize(V(0, 0, 0));
    K.box(is.x + 1.4, .35, is.z + 1.4, C.slab, ic.x, -.35, ic.z);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.radius = 4; sun.target.position.copy(ic).setY(0); sun.position.copy(ic).add(V(-6, 18, 10));
    const sc = sun.shadow.camera, half = Math.max(is.x, is.z) * .75 + 2; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 1; sc.far = 60; sc.updateProjectionMatrix();
    const bb = cv.dataset.tight ? inner : boxOf(), corners = [];   // tight (in an app window): frame the equipment itself, not the base around it
    [bb.min.x, bb.max.x].forEach(x => [bb.min.y, bb.max.y].forEach(y => [bb.min.z, bb.max.z].forEach(z => corners.push(V(x, y, z).applyMatrix4(cam.matrixWorldInverse)))));
    const ext = { l: Math.min(...corners.map(c => c.x)), r: Math.max(...corners.map(c => c.x)), b: Math.min(...corners.map(c => c.y)), t: Math.max(...corners.map(c => c.y)) };
    let sw = 0, sh = 0; cv._ops = { bb, S };
    const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === sw && h === sh)) return; sw = w; sh = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const cx = (ext.l + ext.r) / 2, cy = (ext.b + ext.t) / 2; let hw = (ext.r - ext.l) / 2 * (cv.dataset.tight ? 1.0 : 1.06), hh = (ext.t - ext.b) / 2 * (cv.dataset.tight ? 1.0 : 1.06); if (hw / hh > w / h) hh = hw * h / w; else hw = hh * w / h;
      cam.left = cx - hw; cam.right = cx + hw; cam.top = cy + hh; cam.bottom = cy - hh; cam.updateProjectionMatrix(); };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = true; if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => seen = e.isIntersecting)).observe(cv);
    let t = 0, last = 0;
    const frame = now => { if (!cv.isConnected) return; requestAnimationFrame(frame); const dt = Math.min(.1, (now - (last || now)) / 1000); last = now;
      if (!seen) return; fit(); if (!sw) return; if (!still) t += dt; tick(t); draw(S, cam, g2, cv.width, cv.height); };
    requestAnimationFrame(frame); return true;
  }
  return { mount, kinds: Object.keys(scenes) };
})();
