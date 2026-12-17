/* About header: six separate tiles, three with a specialist company's building and three with an energy site (solar, wind, process
   plant), travel in and lock around the ScaleIQ tower until they form one group. Then gold light climbs the buildings and runs along
   the links between each tile and the middle. Same glass, light and pace as the Our Companies header (company-tower.js).
   ABOUTHERO(el) draws into the canvas inside el (Three.js) and returns the function that stops it. */
window.ABOUTHERO = el => {
  const cv = el.querySelector('canvas'), T3 = window.THREE, still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!cv || !T3) return () => {};
  let R; try { R = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return () => {}; }
  R.outputEncoding = T3.sRGBEncoding; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(22, 1, 1, 200), world = new T3.Group(); scene.add(world);

  // reflections: a bright sky with tall light panels around the model
  { const room = new T3.Scene(), add = (w, h, d, x, y, z, c, k = 1) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    add(40, 40, 40, 0, 0, 0, '#7E9DBD', .75); add(38, 1, 38, 0, 18, 0, '#FFFFFF', 2); add(38, 1, 38, 0, -18, 0, '#22364F', .7);
    add(5, 26, .5, -9, 4, 17, '#FFFFFF', 4); add(2, 26, .5, 3, 2, 17, '#FFFFFF', 2.4); add(.5, 22, 7, 17, 3, 4, '#FFE7B0', 3); add(.5, 28, 4, -17, 0, -5, '#FFFFFF', 3);
    const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromScene(room, .015).texture; pm.dispose(); }
  const sun = new T3.DirectionalLight('#FFF4DC', .95); sun.position.set(-9, 20, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); scene.add(sun);

  const std = o => new T3.MeshStandardMaterial(o), M = {
    plate: std({ color: '#DDE5EE', metalness: .05, roughness: .75, envMapIntensity: .42 }), navy: std({ color: '#16304B', metalness: .5, roughness: .42 }),
    white: std({ color: '#E6ECF3', metalness: .2, roughness: .45, envMapIntensity: .65 }), steel: std({ color: '#B9C8D8', metalness: .7, roughness: .3 }),
    panel: std({ color: '#143152', metalness: .9, roughness: .2, envMapIntensity: .9 }), gold: std({ color: new T3.Color('#D8B25A').convertSRGBToLinear(), metalness: .45, roughness: .4 }) };
  const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 4);
  const put = (g, geo, mat, x, y, z) => { const m = new T3.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d) => new T3.BoxGeometry(w, h, d), cyl = (a, b, h, n = 28) => new T3.CylinderGeometry(a, b, h, n);

  // the six-sided tiles: tile 0 is the middle, 1 to 6 stand around it
  const RAD = 3, GAP = RAD * Math.sqrt(3) + .16, TOP = .62;
  const hex = r => { const s = new T3.Shape(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; };
  const slabOf = (r, h, b) => { const g = new T3.ExtrudeGeometry(hex(r), { depth: h, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); return g; };
  const G1 = slabOf(RAD - .12, .3, .06), G2 = slabOf(RAD - .16, .12, .03);
  const rim = (() => { const s = hex(RAD - .3); s.holes.push(hex(RAD - .36)); const g = new T3.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();
  const tiles = Array.from({ length: 7 }, (_, i) => { const a = Math.PI / 6 + (i - 1) * Math.PI / 3, g = new T3.Group(), lid = new T3.Group(); world.add(g); g.add(lid);
    put(g, G1, M.navy, 0, .06, 0); put(g, G2, M.plate, 0, .45, 0);
    const edge = new T3.Mesh(rim, new T3.MeshBasicMaterial({ color: new T3.Color('#D8B25A').convertSRGBToLinear(), transparent: true, opacity: 0 })); edge.position.y = TOP + .012; g.add(edge);
    return { g, lid, edge, a, x: i ? Math.cos(a) * GAP : 0, z: i ? Math.sin(a) * GAP : 0, wait: i ? .5 + [0, 2, 0, 3, 1, 5, 4][i] * .3 : 0 }; });

  // buildings: each floor is a glass body, slim vertical fins and the slab above. Two floor plans: square with round corners, and round
  const H = .37, W = 3, rounded = (w, r) => { const s = new T3.Shape(), a = w / 2; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); return s; };
  const disc = w => { const s = new T3.Shape(); s.absarc(0, 0, w / 2, 0, Math.PI * 2); return s; };
  const layer = (s, h, y) => { const g = new T3.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 12 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
  const fins = round => { const P = [], Q = [], one = (x, z, r) => { const g = new T3.BoxGeometry(.03, H - .07, .1).toNonIndexed(); g.translate(x, (H - .07) / 2, z); g.rotateY(r); P.push(...g.attributes.position.array); Q.push(...g.attributes.normal.array); };
    if (round) for (let i = 0; i < 24; i++) one(0, W / 2 + .02, i * Math.PI / 12); else for (let s = 0; s < 4; s++) for (let i = 0; i < 7; i++) one((i / 6 - .5) * (W - 1.2), W / 2 + .02, s * Math.PI / 2);
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(Q, 3)); return g; };
  // tile, round plan, floors, width, twist per floor, narrowing, x, z, first floor
  const B = [[0, 0, 25, .86, .05, .3, 0, 0, 0], [1, 1, 12, .84, 0, 0, 0, 0, 0], [3, 0, 8, .98, 0, 0, 0, 0, 0], [3, 0, 6, .62, 0, 0, -.35, -.3, 8], [5, 0, 15, .8, -.07, .22, 0, 0, 0]];
  const plans = [0, 1].map(round => { const F = []; B.forEach((b, n) => { if (b[1] === round) for (let j = 0; j < b[2]; j++) F.push([b, j, n]); });
    const inst = (g, m) => { const x = new T3.InstancedMesh(g, m, F.length); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; world.add(x); return x; };
    return { F, m: [inst(layer(round ? disc(W) : rounded(W, .55), H - .07, 0), std({ color: '#143152', metalness: .94, roughness: .2, envMapIntensity: .85 })), inst(fins(round), std({ color: '#C9D5E2', metalness: .6, roughness: .4, envMapIntensity: .7 })), inst(layer(round ? disc(W + .24) : rounded(W + .24, .62), .07, H - .07), std({ color: '#E3EAF2', metalness: .2, roughness: .5, envMapIntensity: .6 }))] }; });

  // energy sites
  const spin = [];
  { const g = tiles[2].lid;   // solar field with its inverter cabins
    for (let r = 0; r < 4; r++) for (let c = 0; c < (r === 0 || r === 3 ? 2 : 3); c++) { const n = r === 0 || r === 3 ? 2 : 3, x = (c - (n - 1) / 2) * 1.28, z = -1.5 + r * .98, p = new T3.Group(); p.position.set(x, .42, z); p.rotation.x = .5; g.add(p);
      put(p, box(1.16, .05, .74), M.white, 0, 0, 0); for (let u = 0; u < 4; u++) for (let v = 0; v < 2; v++) put(p, box(.26, .03, .33), M.panel, -.42 + u * .28, .03, -.175 + v * .35);
      [-.4, .4].forEach(d => put(g, cyl(.025, .025, .5, 8), M.steel, x + d, .22, z)); } }
  { const g = tiles[4].lid;   // wind turbines
    [[-.9, .5, 4.6, 0], [.95, -.55, 5.6, 1.1], [.75, 1.35, 3.6, 2.1]].forEach(([x, z, h, o]) => { put(g, cyl(.34, .4, .12), M.navy, x, .06, z); put(g, cyl(.055, .13, h), M.white, x, h / 2, z); const n = new T3.Group(); n.position.set(x, h, z); n.rotation.y = .45; g.add(n);
      put(n, box(.22, .22, .62), M.white, 0, .04, -.06); const r = new T3.Group(); r.position.set(0, .04, .32); n.add(r); put(r, new T3.SphereGeometry(.12, 16, 12), M.gold, 0, 0, 0);
      const L = h * .34, s = new T3.Shape(); s.moveTo(-.04, 0); s.quadraticCurveTo(.17, L * .22, .03, L); s.lineTo(-.02, L); s.closePath(); const bl = new T3.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false });
      for (let i = 0; i < 3; i++) { const b = new T3.Group(); b.rotation.z = i * Math.PI * 2 / 3; r.add(b); put(b, bl, M.white, 0, .06, 0); } spin.push([r, o]); }); }
  { const g = tiles[6].lid;   // process plant: columns, a round tank, a vessel and the pipe rack that joins them
    [[-1.05, -.7, .34, 4.3], [-.1, -1.05, .26, 3.4], [.7, -.95, .2, 4.9]].forEach(([x, z, r, h]) => { put(g, cyl(r + .16, r + .2, .14), M.navy, x, .07, z); put(g, cyl(r, r, h), M.white, x, h / 2, z); put(g, new T3.SphereGeometry(r, 24, 12, 0, 7, 0, Math.PI / 2), M.white, x, h, z);
      for (let y = .9; y < h - .2; y += .85) { put(g, cyl(r + .13, r + .13, .035), M.steel, x, y, z); const t = put(g, new T3.TorusGeometry(r + .13, .012, 6, 28), M.steel, x, y + .16, z); t.rotation.x = Math.PI / 2; } put(g, cyl(r + .02, r + .02, .1), M.gold, x, h - .12, z); });
    put(g, new T3.SphereGeometry(.68, 36, 24), M.white, 1.15, 1.02, .55); const t = put(g, new T3.TorusGeometry(.69, .025, 8, 48), M.steel, 1.15, 1.02, .55); t.rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; put(g, cyl(.035, .035, 1, 8), M.steel, 1.15 + Math.cos(a) * .6, .5, .55 + Math.sin(a) * .6); }
    const v = put(g, cyl(.3, .3, 1.5), M.panel, -.75, .62, .95); v.rotation.z = Math.PI / 2; [-1.5, 0].forEach(x => { const s = put(g, new T3.SphereGeometry(.3, 24, 16), M.panel, x, .62, .95); s.scale.x = .5; }); [-1.2, -.3].forEach(x => put(g, box(.12, .4, .5), M.navy, x, .2, .95));
    for (let i = 0; i < 3; i++) { const p = put(g, cyl(.04, .04, 2.6, 10), i === 1 ? M.gold : M.steel, -.2, 1.05, -.02 + i * .13); p.rotation.z = Math.PI / 2; } [-1.35, -.3, .75].forEach(x => { [-.08, .32].forEach(z => put(g, box(.05, 1, .05), M.steel, x, .5, z)); put(g, box(.06, .05, .5), M.steel, x, 1, .12); }); }

  // the links: a thin gold line from the middle to every tile, with one soft light running along it
  const links = tiles.slice(1).map((t, i) => { const g = new T3.Group(); g.rotation.y = -t.a; world.add(g);
    const line = new T3.Mesh(box(1, .02, .09), new T3.MeshBasicMaterial({ color: new T3.Color('#D8B25A').convertSRGBToLinear() })), dot = new T3.Mesh(new T3.SphereGeometry(.085, 16, 12), new T3.MeshBasicMaterial({ color: new T3.Color('#F0CF82').convertSRGBToLinear(), transparent: true })); dot.scale.x = 2.2; g.add(line, dot); return { line, dot, t, i }; });
  // soft shadow under the whole group
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(16,36,60,.26)'); g.addColorStop(.6, 'rgba(16,36,60,.1)'); g.addColorStop(1, 'rgba(16,36,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    var ground = new T3.Mesh(new T3.PlaneGeometry(17.5, 17.5), new T3.MeshBasicMaterial({ map: new T3.CanvasTexture(c), transparent: true, depthWrite: false })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.5; scene.add(ground); }

  const O = new T3.Object3D(), C = new T3.Color(), white = new T3.Color('#F4F7FA'), gold = new T3.Color('#D8B25A').convertSRGBToLinear();
  const pose = t => {
    tiles.forEach((q, i) => { const k = ease((t - q.wait) / 1.9), far = 1 - k, a = q.a + far * .9, d = GAP + far * 8; q.k = k; q.y = far * 4 * (i ? 1 : -.5);
      q.px = i ? Math.cos(a) * d : 0; q.pz = i ? Math.sin(a) * d : 0; q.g.position.set(q.px, q.y, q.pz); q.g.rotation.y = -far * 1.1; q.g.scale.setScalar(Math.max(.001, .4 + .6 * k)); q.g.visible = t > q.wait;
      const up = ease((t - q.wait - .8) / 1.6); q.lid.position.y = TOP; q.lid.scale.set(1, Math.max(.001, up), 1); q.lid.visible = up > .002;
      const lit = t - q.wait - 1.5; q.edge.material.opacity = lit < 0 ? 0 : Math.min(1, lit * 2) * (.32 + .68 * Math.exp(-lit * .9)); });
    plans.forEach(({ F, m }) => { F.forEach(([b, j, n], i) => { const [ti, , fl, wd, turn, thin, x, z, base] = b, q = tiles[ti], u = j / fl, k = ease((t - q.wait - .7 - (base + j) * .055) / 1.3), far = 1 - k, vis = k > .01, s = wd * (1 - thin * u * u) * (.4 + .6 * k);
        const a = j * turn + (turn ? Math.sin(t * .35 - u * 2.2 + n) * .1 : 0) + far * 1.6;
        O.position.set(q.px + x + Math.cos(j * .5) * far * 4, q.y + TOP + .02 + (base + j) * H + far * 3.4, q.pz + z + Math.sin(j * .5) * far * 4); O.rotation.set(0, a, 0); O.scale.set(vis ? s : .0001, vis ? 1 : .0001, vis ? s : .0001); O.updateMatrix(); m.forEach(v => v.setMatrixAt(i, O.matrix));
        const band = (((t - 3) * .15 + n * .37) % 1.5) * (ti ? 14 : 25) - 3, g = t < 3 ? 0 : Math.max(0, 1 - Math.abs(base + j - band) / 1.9) * .9; m[1].setColorAt(i, C.copy(white).lerp(gold, g * .9)); m[2].setColorAt(i, C.copy(white).lerp(gold, g)); });
      m.forEach(v => { v.instanceMatrix.needsUpdate = true; if (v.instanceColor) v.instanceColor.needsUpdate = true; }); });
    spin.forEach(([r, o]) => { r.rotation.z = -t * .75 + o; });
    const A0 = 1.45, A1 = GAP - 1.5; links.forEach(({ line, dot, t: q, i }) => { const k = ease((t - q.wait - 1.7) / 1.2), len = (A1 - A0) * k; line.visible = k > .01; line.scale.x = Math.max(.001, len); line.position.set(A0 + len / 2, TOP + .02, 0);
      const p = ((t - 4) * .22 + i * .37) % 1, s = i % 2 ? p : 1 - p; dot.visible = t > 4.6; dot.position.set(A0 + (A1 - A0) * s, TOP + .06, 0); dot.material.opacity = Math.sin(Math.PI * p); });
    ground.material.opacity = ease((t - .3) / 3); };

  // the camera looks down on the model from the front; the model sways slowly and the pointer shifts it a little
  let w = 0, h = 0, T = still ? 9 : 0, last = 0, raf = 0, on = false, px = 0, x = 0;
  const size = () => { w = el.clientWidth; h = el.clientHeight; if (w && h) { R.setSize(w, h, false); cam.aspect = w / h; const d = 44.5 * Math.max(1, 1 / cam.aspect), e = .52; cam.position.set(0, 2.8 + Math.sin(e) * d, Math.cos(e) * d); cam.lookAt(0, 2.8, 0); cam.updateProjectionMatrix(); } };
  const draw = now => { raf = 0; if (last && !still) T += Math.min(.1, (now - last) / 1000); last = now; x += (px - x) * .05;
    world.rotation.y = .34 + Math.sin(T * .16) * .16 + x * .22; pose(T); R.render(scene, cam); if (on && !still) raf = requestAnimationFrame(draw); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; last = 0; if (on) kick(); }); io.observe(el);
  const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(el); size();
  const move = e => { px = e.clientX / innerWidth - .5; }; if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', move, { passive: true });
  return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); R.dispose(); R.forceContextLoss(); };
};
