/* "What it means to be a ScaleIQ company": the four original card illustrations, rebuilt in detail (Three.js).
   Same ideas as before: a site that stays and grows, doors to larger clients, a building on a deep foundation, a network of peers.
   COSCENES.mount(box, index) draws scene 0-3 into box and returns the function that stops it. One renderer serves all four cards. */
window.COSCENES = (() => {
  const T = window.THREE, still = true;   // the pictures show the finished scene and never move
  const clamp = k => Math.max(0, Math.min(1, k)), out = k => 1 - Math.pow(1 - clamp(k), 3);
  let R = null, env = null, M = null;

  function start() {
    if (R) return true;
    try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return false; }
    R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    // soft studio reflections
    const room = new T.Scene(), add = (w, h, d, x, y, z, c, k) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    add(30, 30, 30, 0, 0, 0, '#C9D3DE', .8); add(16, .5, 16, 0, 14, 0, '#FFFFFF', 3); add(.5, 14, 8, -14, 3, 3, '#FFFFFF', 2.6); add(8, 12, .5, 5, 3, 14, '#FFF1D2', 1.8);
    const pm = new T.PMREMGenerator(R); env = pm.fromScene(room, .04).texture; pm.dispose();
    const s = (color, metalness, roughness, o) => new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), metalness, roughness, envMapIntensity: .75, ...o });
    M = { white: s('#E4E9EF', .05, .5), light: s('#C9D3DE', .1, .55), steel: s('#B4C1CF', .75, .3), navy: s('#16304F', .35, .42), deep: s('#0D2038', .3, .5), glass: s('#3B6A9C', .85, .12, { envMapIntensity: 1.1 }), gold: s('#DDA935', .55, .32), glow: new T.MeshBasicMaterial({ color: new T.Color('#F0B93C').convertSRGBToLinear() }), pale: s('#D5DDE6', 0, .7) };
    return true;
  }

  /* ---------- modelling kit: x and z are the plan, y is up; every part stands on its y ---------- */
  function kit() {
    const scene = new T.Scene(), root = new T.Group(), steps = [], lines = [], labels = [], movers = []; let g = root; scene.add(root); scene.environment = env;
    const put = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const cache = {}, plate = (w, h, d, r) => cache[[w, h, d, r]] || (cache[[w, h, d, r]] = (() => {
      const b = Math.min(.035, h / 4), a = w / 2 - b, c = d / 2 - b, q = Math.min(r, a, c), s = new T.Shape();
      s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q); s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c); s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c);
      const e = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6 }); e.rotateX(-Math.PI / 2); e.translate(0, b, 0); return e; })());
    const K = {
      scene, root, steps, lines, labels, movers, M,
      // everything made inside fn rises into place together, around the point (x, z)
      step(t, x, z, fn) { const was = g; g = new T.Group(); g.position.set(x, 0, z); was.add(g); steps.push([g, t]); fn(); const made = g; g = was; return made; },
      box: (x, y, z, w, h, d, m = M.white, r = .06) => put(plate(w, h, d, r), m, x, y, z),
      cyl: (x, y, z, r, h, m = M.steel, r2 = r, n = 40) => put(new T.CylinderGeometry(r2, r, h, n), m, x, y + h / 2, z),
      ball: (x, y, z, r, m = M.white, half) => put(half ? new T.SphereGeometry(r, 36, 16, 0, 6.2832, 0, Math.PI / 2) : new T.SphereGeometry(r, 36, 24), m, x, y, z),
      rod: (a, b, r, m = M.steel) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = put(new T.CylinderGeometry(r, r, A.distanceTo(B), 10), m, 0, 0, 0); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o; },
      pipe: (p, r = .07, m = M.steel) => p.slice(1).forEach((b, i) => { K.rod(p[i], b, r, m); K.ball(...b, r, m); }),
      // a gold path with rounded corners; light runs along it
      line(p, t, r = .055) { const V = p.map(a => new T.Vector3(...a)), q = [V[0]]; for (let i = 1; i < V.length - 1; i++) { const a = V[i].clone().lerp(V[i - 1], Math.min(.5, .5 / V[i].distanceTo(V[i - 1]))), b = V[i].clone().lerp(V[i + 1], Math.min(.5, .5 / V[i].distanceTo(V[i + 1]))); for (let k = 0; k <= 6; k++) { const u = k / 6; q.push(a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(V[i], 2 * u * (1 - u)).addScaledVector(b, u * u)); } } q.push(V[V.length - 1]);
        const path = new T.CurvePath(); q.slice(1).forEach((b, i) => path.add(new T.LineCurve3(q[i], b))); const geo = new T.TubeGeometry(path, 90, r, 8), m = put(geo, M.gold, 0, 0, 0), dot = put(new T.SphereGeometry(r * 2.1, 16, 12), M.glow, 0, 0, 0); dot.castShadow = false; lines.push({ geo, path, dot, t, n: geo.index.count }); return m; },
      text(x, y, z, w, h, str, { bg = '#16304F', fg = '#fff', ry = 0, flat = false, size = .5 } = {}) { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const k = c.getContext('2d'); if (bg) { k.fillStyle = bg; k.fillRect(0, 0, c.width, c.height); } k.fillStyle = fg; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `700 ${c.height * size}px Inter, Arial, sans-serif`; k.fillText(str, 512, c.height * .53);
        const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; const m = put(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true }), x, y, z); m.castShadow = false; if (flat) m.rotation.set(-Math.PI / 2, 0, ry); else m.rotation.y = ry; return m; },
      // a label stands dx, dy (in hundredths of the card's width and height) away from its point, joined by a thin line
      label: (x, y, z, str, t, dx, dy, phone) => labels.push({ p: new T.Vector3(x, y, z), str, t, dx, dy, phone }), // phone: [dx, dy] on narrow cards

      // ---------- buildings and plant ----------
      office(x, z, w, d, n, { h = .46, y = 0, core = M.glass } = {}) { for (let i = 0; i < n; i++) { const b = y + i * h; K.box(x, b, z, w - .16, h - .07, d - .16, core, .05); K.box(x, b + h - .08, z, w, .08, d, M.white, .06);
        const fin = (a, c, along) => { const m = put(new T.BoxGeometry(along ? .03 : .05, h - .08, along ? .05 : .03), M.white, a, b + (h - .08) / 2, c); m.castShadow = false; }; const nx = Math.round(w / .3), nz = Math.round(d / .3);
        for (let k = 1; k < nx; k++) fin(x - w / 2 + k * w / nx, z + d / 2 - .06, 1); for (let k = 1; k < nz; k++) fin(x + w / 2 - .06, z - d / 2 + k * d / nz, 0); }
        const top = y + n * h; K.box(x, top, z, w - .1, .05, d - .1, M.light, .05); K.box(x - w * .18, top + .05, z - d * .16, w * .3, .2, d * .3, M.steel, .03); return top; },
      tank(x, z, r, h, { y = 0, band = false } = {}) { K.cyl(x, y, z, r * 1.06, .06, M.light); K.cyl(x, y + .06, z, r, h, M.white, r, 48); K.cyl(x, y + .06 + h, z, r * 1.01, r * .16, M.light, r * .12, 48); [.33, .66, 1].forEach(k => { const m = put(new T.TorusGeometry(r * 1.005, .018, 6, 48), k === 1 && band ? M.gold : M.steel, x, y + .06 + h * k, z); m.rotation.x = Math.PI / 2; });
        for (let i = 0; i < 12; i++) { const a = .1 + i * .13; K.box(x + Math.cos(a) * (r + .05), y + .08 + i / 12 * h, z + Math.sin(a) * (r + .05), .1, .025, .1, M.navy, .01); } },
      column(x, z, r, h, { y = 0, n = 3 } = {}) { K.cyl(x, y, z, r * 1.25, .14, M.navy); K.cyl(x, y + .14, z, r, h, M.steel); K.ball(x, y + .14 + h, z, r, M.steel, true); for (let i = 1; i <= n; i++) { const q = y + .14 + h * i / (n + .35); K.cyl(x, q, z, r * 1.75, .035, M.navy); const t = put(new T.TorusGeometry(r * 1.7, .012, 5, 30), M.light, x, q + .16, z); t.rotation.x = Math.PI / 2; } K.rod([x, y + .14 + h, z], [x, y + h + r + .45, z], .03); },
      turbine(x, z, h, { y = 0, r = 1.1, spin = 1 } = {}) { K.cyl(x, y, z, .2, .08, M.light); K.cyl(x, y + .08, z, .085, h, M.white, .045, 18); K.box(x + .05, y + h + .03, z + .05, .18, .15, .18, M.white, .04); const b = new T.Group(); b.position.set(x + .2, y + h + .1, z + .2); b.rotation.y = Math.PI / 4; g.add(b);
        for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.ConeGeometry(.065, r, 8), M.white); m.scale.z = .35; m.position.y = r / 2; m.castShadow = true; const a = new T.Group(); a.rotation.z = i * 2.0944; a.add(m); b.add(a); } const hub = new T.Mesh(new T.SphereGeometry(.07, 16, 12), M.gold); b.add(hub); movers.push(t => { b.rotation.z = t * .7 * spin + x; }); },
      solar(x, z, nx, nz, { y = 0 } = {}) { for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const a = x + (i - (nx - 1) / 2) * .86, c = z + (k - (nz - 1) / 2) * .66, p = K.box(a, y + .2, c, .78, .035, .5, M.glass, .01); p.rotation.x = .42; K.rod([a, y, c], [a, y + .2, c], .022); } },
      rig(x, z, h, { y = 0, w = .62 } = {}) { K.box(x, y, z, w * 2.3, .22, w * 2.3, M.navy, .05); const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (i, k) => [x + c[i % 4][0] * w * (1 - .78 * k), y + .22 + h * k, z + c[i % 4][1] * w * (1 - .78 * k)];
        for (let i = 0; i < 4; i++) { K.rod(at(i, 0), at(i, 1), .035, M.navy); for (let k = 0; k < 5; k++) { K.rod(at(i, k / 5), at(i + 1, (k + 1) / 5), .015, M.steel); K.rod(at(i, (k + 1) / 5), at(i + 1, (k + 1) / 5), .015, M.steel); } } K.box(x, y + .22 + h, z, .34, .12, .34, M.gold, .02); },
      cooling(x, z, r, h, { y = 0 } = {}) { const p = []; for (let i = 0; i <= 18; i++) { const k = i / 18; p.push(new T.Vector2(r * (.62 + .38 * Math.pow(Math.abs(k - .72) / .72, 1.7)), h * k)); } const m = put(new T.LatheGeometry(p, 56), M.white.clone(), x, y + .08, z); m.material.side = T.DoubleSide; K.cyl(x, y, z, r * 1.1, .08, M.light); const t = put(new T.TorusGeometry(p[18].x, .03, 8, 56), M.navy, x, y + .08 + h, z); t.rotation.x = Math.PI / 2; },
      truck(x, z, { y = 0, ry = 0 } = {}) { const was = g; g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(1.45); was.add(g); K.box(0, .1, 0, .95, .4, .36, M.glass, .03); K.box(.64, .09, 0, .26, .32, .34, M.navy, .05); K.box(0, .07, 0, 1.5, .04, .3, M.deep, .02); [-.35, -.18, .32, .64].forEach(a => [-.17, .17].forEach(b => { const w = K.cyl(a, 0, b, .075, .05, M.deep, .075, 18); w.rotation.x = Math.PI / 2; w.position.y = .075; })); K.box(0, .24, .185, .7, .05, .012, M.gold, .002); const made = g; g = was; return made; },
      person(x, z, { y = 0, m = M.navy, s = 1 } = {}) { const p = [[0, 0], [.17, 0], [.18, .05], [.14, .5], [.2, .86], [.19, 1], [.1, 1.08], [.055, 1.12], [.055, 1.18], [0, 1.18]].map(a => new T.Vector2(a[0] * s, a[1] * s)); put(new T.LatheGeometry(p, 28), m, x, y, z); K.ball(x, y + 1.31 * s, z, .145 * s, m); },
      frame(x, y, z, w, d, m = M.gold, t = .05) { K.box(x, y, z - d / 2, w, t * .7, t, m, .01); K.box(x, y, z + d / 2, w, t * .7, t, m, .01); K.box(x - w / 2, y, z, t, t * .7, d, m, .01); K.box(x + w / 2, y, z, t, t * .7, d, m, .01); }
    };
    return K;
  }

  /* 01 Grow what you built: your own site, inside its gold outline, stays whole; a client's site beside it is joined by a gold line */
  function keep(K) {
    const { M } = K, Y = .32;
    K.box(0, 0, 0, 8.6, Y, 8, M.white, .3); K.frame(0, Y - .01, 0, 8.2, 7.6);
    K.step(.1, -1.5, -1.5, () => { const top = K.office(0, 0, 3, 2.6, 5, { y: Y }); K.rod([-1.1, top, 1.15], [-1.1, top + .35, 1.15], .035, M.navy); K.rod([1.1, top, 1.15], [1.1, top + .35, 1.15], .035, M.navy); K.box(0, top + .3, 1.15, 2.9, .74, .1, M.navy, .03); K.text(0, top + .67, 1.215, 2.76, .62, 'YOUR NAME', { size: .52 }); K.box(0, Y, 1.5, 1.2, .07, .5, M.light, .03); });
    K.step(.35, 2.3, -2.2, () => { K.column(-.4, -.4, .26, 3, { y: Y }); K.column(.6, -.6, .19, 2.2, { y: Y, n: 2 }); K.tank(.9, .9, .55, .95, { y: Y }); K.tank(-.4, .9, .5, .75, { y: Y }); K.pipe([[-.4, Y + 1, -.14], [-.4, Y + 1, .9]], .05); K.pipe([[.6, Y + .8, -.4], [.6, Y + .8, .4], [.9, Y + .8, .4]], .045); });
    K.step(.55, 2.3, 2.1, () => { K.box(0, Y, 0, 1.9, .95, 1.5, M.navy, .12); K.box(0, Y + .95, 0, 1.7, .05, 1.3, M.gold, .1); K.box(0, Y + 1, 0, 1.5, .12, 1.1, M.deep, .1); const d = K.cyl(0, 0, 0, .42, .09, M.steel, .42, 48); d.rotation.x = Math.PI / 2; d.position.set(0, Y + .48, .77); const e = K.cyl(0, 0, 0, .1, .14, M.gold, .1, 24); e.rotation.x = Math.PI / 2; e.position.set(0, Y + .48, .82); for (let i = 0; i < 3; i++) { const a = i * 2.094; K.rod([0, Y + .48, .84], [Math.cos(a) * .3, Y + .48 + Math.sin(a) * .3, .84], .025, M.gold); } });
    K.step(.75, -2, 2.4, () => { K.box(0, Y, 0, 3.2, .03, 1.9, M.light, .1); K.truck(-.45, -.42, { y: Y + .03 }); K.truck(.35, .42, { y: Y + .03 }); });
    // a client's site: beside your own, joined to it by the gold line
    K.step(1.2, 6.6, 0, () => { K.box(0, 0, 0, 3.6, Y * .8, 6.4, M.pale, .3); K.office(0, -1.6, 2.2, 1.9, 3, { y: Y * .8 }); K.tank(-.5, 1.1, .5, .7, { y: Y * .8 }); K.tank(.7, 1.1, .5, .9, { y: Y * .8 }); });
    K.line([[.1, Y + .08, -.6], [3.2, Y + .08, -.6], [3.2, Y + .08, 0], [6.6, Y + .08, 0], [6.6, Y + .08, -.5]], 1.7);
    K.label(-2.6, Y + 1.5, -.2, 'Your leaders', 1.2, -16, -8); K.label(1.9, Y + .5, 2.95, 'Your IP', 1.4, -9, 20, [10, 26]); K.label(6.6, 1.64, -1.6, 'Your clients', 1.6, 3, -17);
  }

  /* 02 Reach larger clients: one specialist company, open doors, and far larger sites behind them */
  function reach(K) {
    const { M } = K, H = [3.9, 3.9], D = [[-5.6, 3.4], [-4.4, -4.4], [3.4, -5.6]];
    K.box(H[0], 0, H[1], 2.5, .24, 2.5, M.white, .25); K.frame(H[0], .23, H[1], 2.25, 2.25);
    K.step(.1, ...H, () => { K.office(-.3, -.2, 1.15, 1.05, 2, { y: .24, h: .4 }); K.tank(.72, .6, .26, .42, { y: .24, band: true }); });
    K.step(.5, ...D[0], () => { K.box(0, 0, 0, 5, .24, 4.6, M.white, .3); K.cooling(-1.1, -1, 1, 2.5, { y: .24 }); K.cooling(1.2, -1.1, .9, 2.2, { y: .24 }); K.box(-.2, .24, 1.2, 3.4, .95, 1.1, M.navy, .06); K.box(-.2, 1.19, 1.2, 3.2, .07, .9, M.light, .04); [-1.3, -.4, .5].forEach(x => K.cyl(x, 1.2, 1.2, .1, .9, M.steel)); });
    K.step(.8, ...D[1], () => { K.box(0, 0, 0, 5.2, .24, 5.2, M.white, .3); K.column(-1.6, -1.5, .34, 4.2, { y: .24, n: 4 }); K.column(-.4, -1.7, .26, 3.2, { y: .24 }); K.column(.6, -1.6, .22, 2.6, { y: .24, n: 2 }); K.tank(1.6, .5, .72, 1.1, { y: .24 }); K.tank(.1, 1.6, .72, 1.1, { y: .24 }); K.box(-1.5, .24, .7, 1.4, 1, 1.4, M.navy, .05); [.2, .5, .8].forEach(z => K.pipe([[-1.6, 1.5, -1.1 + z * .3], [1.4, 1.5, -1.1 + z * .3]], .05)); [-1, .2, 1.3].forEach(x => K.rod([x, .24, -.9], [x, 1.5, -.9], .04, M.navy)); });
    K.step(1.1, ...D[2], () => { K.box(0, 0, 0, 4.6, .24, 5, M.white, .3); K.turbine(-1.3, -1.4, 3.8, { y: .24, r: 1.35 }); K.turbine(1.2, -1.1, 3.2, { y: .24, r: 1.15, spin: 1.2 }); K.solar(0, 1.1, 4, 3, { y: .24 }); });
    D.forEach(([x, z], i) => { const dx = x - H[0], dz = z - H[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, cx = H[0] + ux * L * .44, cz = H[1] + uz * L * .44, q = Math.atan2(ux, uz);
      const G = K.step(.35 + i * .25, cx, cz, () => { K.box(0, 0, 0, 1.9, .06, .5, M.gold, .05); [-.8, .8].forEach(a => K.box(a, .05, 0, .14, 2, .22, M.navy, .02)); K.box(0, 2.05, 0, 1.74, .16, .22, M.navy, .02); K.box(0, 2.21, 0, 1.84, .04, .28, M.gold, .01);
        [-1, 1].forEach(s => { const hinge = new T.Group(); hinge.position.set(s * .72, 0, 0); const leaf = K.box(-s * .34, .06, 0, .68, 1.94, .07, M.white, .02), pane = K.box(-s * .34, .5, .03, .44, 1.2, .03, M.glass, .02), knob = K.ball(-s * .6, 1, .07, .04, M.gold); [leaf, pane, knob].forEach(m => hinge.add(m)); K.box(0, 0, 0, .01, .01, .01, M.navy, .001).parent.add(hinge); K.movers.push((t, a) => { hinge.rotation.y = s * 1.35 * out((a - 1.1 - i * .25) / 1.2); }); }); }); G.rotation.y = q;
      K.line([[H[0] + ux * 1.35, .07, H[1] + uz * 1.35], [x - ux * 2.5, .07, z - uz * 2.5]], 1.5 + i * .25, .06); });
    K.label(H[0] + .9, .5, H[1], 'Your company', .6, 18, 3, [-27, 9]); K.label(D[0][0] - 1.1, 2.6, D[0][1] - 1, 'Power', 1.8, -4, -11); K.label(D[1][0] - 1.6, 3.6, D[1][1] - 1.5, 'Oil and gas', 2.1, -16, -2); K.label(D[2][0] + .6, 1, D[2][1] + 2, 'Renewables', 2.4, 8, 17);
  }

  /* 03 Build the next AI product: it rises on the deep foundation of what you already know, then leaves for the market */
  function build(K) {
    const { M } = K;
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) K.cyl(-2.7 + i * 1.8, -3.1, -1.9 + k * 1.9, .24, 1.7, M.navy);
    K.box(0, -1.5, 0, 7.4, 1.5, 5.8, M.navy, .2); [-.55, -1].forEach(y => K.box(0, y, 0, 7.44, .035, 5.84, M.steel, .2)); K.frame(0, -.01, 0, 7.1, 5.5); K.text(0, -.29, 2.935, 6.6, .46, 'YOUR DOMAIN EXPERTISE', { bg: null, size: .78 });
    // the product: server floors around a lit core, topped by the chip
    K.step(.2, -.2, -.5, () => { K.box(0, 0, 0, 3.1, .14, 3.1, M.white, .12); K.frame(0, .13, 0, 2.8, 2.8, M.gold, .035); });
    for (let i = 0; i < 5; i++) K.step(.45 + i * .22, -.2, -.5, () => { const y = .14 + i * .62; K.box(0, y, 0, 2.2, .5, 2.2, M.glass, .08); K.box(0, y + .5, 0, 2.5, .12, 2.5, M.white, .1);
      for (let k = 0; k < 7; k++) { const a = -.9 + k * .3; K.box(a, y + .05, 1.1, .2, .4, .06, M.deep, .01); K.box(1.1, y + .05, a, .06, .4, .2, M.deep, .01); K.box(a, y + .33, 1.135, .13, .035, .02, (k + i) % 3 ? M.steel : M.glow, .003); K.box(1.135, y + .33, a, .02, .035, .13, (k + i) % 4 ? M.steel : M.glow, .003); } });
    K.step(1.7, -.2, -.5, () => { const y = 3.24; for (let k = 0; k < 7; k++) { const a = -.84 + k * .28; [[a, 1.14, .09, .34], [a, -1.14, .09, .34], [1.14, a, .34, .09], [-1.14, a, .34, .09]].forEach(([x, z, w, d]) => K.box(x, y + .04, z, w, .06, d, M.gold, .01)); } K.box(0, y, 0, 2.1, .3, 2.1, M.deep, .1); K.box(0, y + .3, 0, 1.5, .07, 1.5, M.gold, .08); K.text(0, y + .375, 0, 1.36, 1.36, 'AI', { flat: true, bg: null, fg: '#0D2038', size: .58 }); });
    // the team and the lab beside it
    K.step(.9, -2.8, 1.3, () => { K.office(0, 0, 1.2, 2, 2, {}); }); K.step(1, 2.5, -1.6, () => { K.office(0, 0, 1.3, 1.6, 3, {}); });
    [[[-2.2, .06, 1.6], [-.8, .06, 1.6], [-.8, .06, 1.1]], [[1.85, .06, -1.4], [1.4, .06, -1.4]]].forEach((p, i) => K.line(p, 1.2 + i * .2, .045));
    // finished products travel out to customers
    K.step(1.5, 6.1, 1.5, () => { K.box(0, -.16, 0, 5, .16, 1.5, M.white, .08); for (let i = 0; i < 9; i++) K.box(-2.1 + i * .52, 0, 0, .26, .012, .05, M.gold, .004); [-.68, .68].forEach(z => K.box(0, 0, z, 4.9, .06, .05, M.steel, .01)); [-1.4, 1.4].forEach(x => K.box(x, -3.1, 0, .22, 2.95, .9, M.navy, .05));
      for (let i = 0; i < 3; i++) { const a = K.box(0, .02, 0, .62, .42, .62, M.navy, .06), b = K.box(0, .44, 0, .4, .04, .4, M.gold, .04); K.movers.push(t => { const u = (t * .09 + i / 3) % 1, s = Math.min(1, u * 8, (1 - u) * 8); a.position.x = b.position.x = -2.2 + u * 4.4; a.scale.setScalar(Math.max(.001, s)); b.scale.setScalar(Math.max(.001, s)); b.position.y = .02 + .42 * s; }); } });
    K.label(1, 3.4, -.8, 'New AI product', 2, 18, -3); K.label(7.6, .1, 1.1, 'To market', 2.3, 6, -13); K.ground = -3.1;
  }

  /* 04 Shape decisions with experienced peers: company leaders around one table, each linked to the company they run */
  function peers(K) {
    const { M } = K, N = 6, Rr = 6;
    K.cyl(0, 0, 0, 3.3, .16, M.white, 3.3, 72); { const t = new T.Mesh(new T.TorusGeometry(3.12, .035, 8, 90), M.gold); t.rotation.x = Math.PI / 2; t.position.y = .16; K.root.add(t); }
    K.cyl(0, .16, 0, .62, .75, M.navy, .4); K.cyl(0, .9, 0, 1.6, .13, M.deep, 1.65, 64); K.cyl(0, 1.03, 0, 1.56, .03, M.white, 1.56, 64); { const t = new T.Mesh(new T.TorusGeometry(1.64, .035, 8, 72), M.gold); t.rotation.x = Math.PI / 2; t.position.y = 1.02; K.root.add(t); }
    K.cyl(0, 1.06, 0, .5, .03, M.gold, .5, 48); K.cyl(0, 1.09, 0, .42, .03, M.deep, .42, 48);
    const site = [
      () => { K.office(0, 0, 1.3, 1.3, 4, { y: .2 }); },
      () => { K.tank(-.45, -.3, .5, .9, { y: .2 }); K.tank(.6, .45, .42, .7, { y: .2 }); },
      () => { K.office(0, 0, 1.5, 1.1, 2, { y: .2 }); K.box(0, 1.2, 0, .5, .3, .5, M.gold, .05); },
      () => { K.solar(0, 0, 2, 3, { y: .2 }); },
      () => { K.turbine(0, 0, 2.7, { y: .2, r: 1 }); K.box(.6, .2, -.5, .6, .4, .5, M.navy, .04); },
      () => { K.rig(0, 0, 2.6, { y: .2, w: .5 }); }];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + Math.PI / 12, x = Math.cos(a), z = Math.sin(a), you = i === 0;
      K.step(.2 + i * .14, x * Rr, z * Rr, () => { K.box(0, 0, 0, 2.3, .2, 2.3, M.white, .22); if (you) K.frame(0, .19, 0, 2.05, 2.05); site[(i + 2) % N](); });
      K.step(.9 + i * .12, x * 2.35, z * 2.35, () => { K.person(0, 0, { y: .16, m: you ? M.gold : i % 2 ? M.navy : M.steel, s: 1.2 }); });
      K.box(x * 1.22, 1.06, z * 1.22, .34, .025, .34, M.glass, .03).rotation.y = -a;
      K.line([[x * (Rr - 1.2), .06, z * (Rr - 1.2)], [x * 3.3, .06, z * 3.3]], 1.5 + i * .1, .06); }
    const at = (i, r) => { const a = i / N * Math.PI * 2 + Math.PI / 12; return [Math.cos(a) * r, Math.sin(a) * r]; };
    K.label(at(0, Rr)[0] + .76, .7, at(0, Rr)[1], 'Your company', 1.9, 17, 4);
  }

  const SCENES = [keep, reach, build, peers];

  function mount(box, index) {
    if (!T || !start()) return () => {};
    const cv = document.createElement('canvas'), x2 = cv.getContext('2d'); cv.className = 'cos-cv'; cv.setAttribute('aria-hidden', 'true'); box.append(cv);
    const K = kit(); SCENES[index](K);
    const { scene, root } = K, gy = K.ground || 0;
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .13, color: '#16304F' })); floor.rotation.x = -Math.PI / 2; floor.position.y = gy - .01; floor.receiveShadow = true; scene.add(floor);
    const sun = new T.DirectionalLight('#FFF6E6', .72); sun.position.set(-5, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 }); scene.add(sun, new T.HemisphereLight('#FFFFFF', '#C8D3DF', .18));
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100), el = .58;
    const aim = az => { cam.position.set(Math.sin(az) * Math.cos(el) * 40, Math.sin(el) * 40, Math.cos(az) * Math.cos(el) * 40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); };
    aim(Math.PI / 4); root.updateMatrixWorld(true);
    // frame the finished model exactly, whatever the size of the card
    const b = [1e9, -1e9, 1e9, -1e9], v = new T.Vector3(); root.traverse(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox; for (let c = 0; c < 8; c++) { v.set(c & 1 ? q.max.x : q.min.x, c & 2 ? q.max.y : q.min.y, c & 4 ? q.max.z : q.min.z).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse); b[0] = Math.min(b[0], v.x); b[1] = Math.max(b[1], v.x); b[2] = Math.min(b[2], v.y); b[3] = Math.max(b[3], v.y); } });
    const tags = K.labels.map(l => { const e = document.createElement('span'); e.className = 'cos-tag'; e.textContent = l.str; box.append(e); return { ...l, e }; });
    let w = 0, h = 0, age = still ? 99 : 0, last = 0, raf = 0, on = false;
    const size = () => { w = box.clientWidth; h = box.clientHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; if (!w || !h) return; const cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, k = Math.max((b[1] - b[0]) / w, (b[3] - b[2]) / h) / .92; cam.left = cx - w * k / 2; cam.right = cx + w * k / 2; cam.top = cy + h * k / 2; cam.bottom = cy - h * k / 2; cam.updateProjectionMatrix(); };
    const draw = now => { raf = 0; if (!w || !h) return; if (last && !still) age += Math.min(.1, (now - last) / 1000); last = now; const t = still ? 2 : age;
      K.steps.forEach(([g, t0]) => { const k = out((age - t0) / .9); g.visible = k > .002; g.scale.set(.6 + .4 * k, Math.max(.001, k), .6 + .4 * k); });
      K.lines.forEach(l => { const k = out((age - l.t) / 1); l.geo.setDrawRange(0, Math.floor(l.n * k / 3) * 3); l.dot.visible = k > .99 && !still; if (l.dot.visible) l.dot.position.copy(l.path.getPointAt((age * .22 + l.t) % 1)); });
      K.movers.forEach(f => f(t, age));
      const d = cv.width / w; R.setPixelRatio(1); R.setSize(cv.width, cv.height, false); R.setClearColor(0, 0); R.render(scene, cam); x2.clearRect(0, 0, cv.width, cv.height); x2.drawImage(R.domElement, 0, 0);
      tags.forEach(t => { const l = t.phone && w < 420 ? { ...t, dx: t.phone[0], dy: t.phone[1] } : t; v.copy(l.p).project(cam); const a = (v.x + 1) / 2 * w, c = (1 - v.y) / 2 * h, hw = l.e.offsetWidth / 2 + 8, p = Math.max(hw, Math.min(w - hw, a + l.dx / 100 * w)), shut = Math.abs(p - a - l.dx / 100 * w) > 4, q = Math.max(22, Math.min(h - 18, c + (l.dy + (shut ? Math.sign(l.dy) * 12 : 0)) / 100 * h)), o = out((age - l.t) / .6);
        l.e.style.transform = `translate(${p.toFixed(1)}px, ${q.toFixed(1)}px) translate(-50%, -50%)`; l.e.style.opacity = o.toFixed(2);
        x2.globalAlpha = o; x2.strokeStyle = x2.fillStyle = '#B98A24'; x2.lineWidth = 1.25 * d; x2.beginPath(); x2.moveTo(a * d, c * d); x2.lineTo(p * d, q * d); x2.stroke(); x2.beginPath(); x2.arc(a * d, c * d, 3.5 * d, 0, 7); x2.fill(); x2.globalAlpha = 1; });
      if (on && !still) raf = requestAnimationFrame(draw); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; last = 0; if (on) kick(); }, { threshold: .15 }); io.observe(box);
    const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(box); size();
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }
  return { mount };
})();
