/* Impact & Growth header: a specialist company's glass tower on the waterfront, seen from the water. Its gold lines reach an offshore
   platform, a wind farm and a gas carrier. The scene stands on a pale reflecting surface with no edge.
   GROWTHHERO(el) draws into the canvas inside el (Three.js) and returns the function that stops it. */
window.GROWTHHERO = el => {
  const cv = el.querySelector('canvas'), T3 = window.THREE, still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!cv || !T3) return () => {};
  let R; try { R = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return () => {}; }
  R.outputEncoding = T3.sRGBEncoding; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(28, 1, 1, 400), world = new T3.Group(); scene.add(world);

  // reflections: a bright sky with tall light panels around the model
  { const room = new T3.Scene(), add = (w, h, d, x, y, z, c, k = 1) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    add(40, 40, 40, 0, 0, 0, '#7E9DBD', .75); add(38, 1, 38, 0, 18, 0, '#FFFFFF', 1.9); add(38, 1, 38, 0, -18, 0, '#22364F', .7);
    add(5, 26, .5, -9, 4, 17, '#FFFFFF', 4); add(2, 26, .5, 3, 2, 17, '#FFFFFF', 2.4); add(.5, 22, 7, 17, 3, 4, '#FFE7B0', 3); add(.5, 28, 4, -17, 0, -5, '#FFFFFF', 3);
    const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromScene(room, .015).texture; pm.dispose(); }
  const sun = new T3.DirectionalLight('#FFF1D6', 1.25); sun.position.set(-9, 17, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); scene.add(sun);

  const std = (c, metalness, roughness, envMapIntensity = 1, o = {}) => new T3.MeshStandardMaterial({ color: new T3.Color(c).convertSRGBToLinear(), metalness, roughness, envMapIntensity, ...o });
  const M = { land: std('#E4E9EF', 0, .85, .62), kerb: std('#C3CDD8', 0, .8, .6), road: std('#B4C0CD', 0, .9, .6), navy: std('#16304B', .45, .42), white: std('#F3F6F9', .1, .42, .72), steel: std('#A9B8C8', .75, .32),
    dark: std('#2A4058', .6, .38), glass: std('#3C6C9E', .92, .13, .95), gold: std('#D8B25A', .5, .32, 1.05), sea: std('#52809F', .3, .24, .62), deep: std('#2F5F82', .25, .45, .65), lit: std('#F2CF7C', .2, .5, 1, { emissive: new T3.Color('#7A5312') }) };
  const cl = v => Math.max(0, Math.min(1, v)), ease = k => 1 - Math.pow(1 - cl(k), 4);

  // a part of the model: its pieces are joined by material, so each part draws in a few calls
  const parts = [], Q = new T3.Quaternion(), V1 = new T3.Vector3(1, 1, 1);
  const part = (wait, x, y, z, build, size = 1) => { const g = new T3.Group(), bag = new Map(); g.position.set(x, y, z); world.add(g);
    const add = (geo, mat, px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0) => { const q = geo.index ? geo.toNonIndexed() : geo.clone(); q.applyMatrix4(new T3.Matrix4().compose(new T3.Vector3(px, py, pz), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), V1)); if (!bag.has(mat)) bag.set(mat, [[], []]); const b = bag.get(mat); for (const v of q.attributes.position.array) b[0].push(v); for (const v of q.attributes.normal.array) b[1].push(v); };
    const k = { add, box: (mat, a, b, c, w, h, d) => add(new T3.BoxGeometry(w, h, d), mat, a + w / 2, b + h / 2, c + d / 2), cyl: (mat, a, b, c, r, h, r2 = r, n = 32) => add(new T3.CylinderGeometry(r2, r, h, n), mat, a, b + h / 2, c),
      rod: (mat, p, q, r = .05, n = 8) => { const A = new T3.Vector3(...p), B = new T3.Vector3(...q), D = B.clone().sub(A), e = new T3.Euler().setFromQuaternion(Q.setFromUnitVectors(new T3.Vector3(0, 1, 0), D.clone().normalize())), c = A.add(B).multiplyScalar(.5); add(new T3.CylinderGeometry(r, r, D.length(), n), mat, c.x, c.y, c.z, e.x, e.y, e.z); } };
    build(k, g); bag.forEach(([p, n], mat) => { const q = new T3.BufferGeometry(); q.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new T3.Float32BufferAttribute(n, 3)); const m = new T3.Mesh(q, mat); m.castShadow = m.receiveShadow = true; g.add(m); });
    const o = { g, wait, y, size }; parts.push(o); return o; };
  const rounded = (w, d, r) => { const s = new T3.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const slab = (s, h, bevel = 0) => { const g = new T3.ExtrudeGeometry(s, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g; };

  // the surface: white, slightly see-through so the mirrored scene shows in it, with soft blue water that fades out
  const floor = new T3.Mesh(new T3.PlaneGeometry(600, 600), new T3.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .74, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = -2; scene.add(floor);
  const fade = document.createElement('canvas'); fade.width = fade.height = 256; { const c = fade.getContext('2d'), g = c.createRadialGradient(128, 128, 20, 128, 128, 127); g.addColorStop(0, '#999'); g.addColorStop(.5, '#666'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
  const sea = new T3.Mesh(new T3.PlaneGeometry(20.5, 21), new T3.MeshStandardMaterial({ color: '#4E86B0', metalness: .1, roughness: .5, envMapIntensity: .6, transparent: true, alphaMap: new T3.CanvasTexture(fade), depthWrite: false })); sea.rotation.x = -Math.PI / 2; sea.position.set(.5, .005, .5); sea.renderOrder = -1; sea.receiveShadow = true; scene.add(sea);
  // the quay
  part(-9, -4.3, 0, -1.2, k => { k.add(slab(rounded(8.2, 5.4, .5), .34, .04), M.white, 0, -.02, 0); k.add(slab(rounded(8.3, 5.5, .52), .07), M.gold, 0, .1, 0); });

  // the company's tower: a tall glass sail. Each floor is a glass body, slim fins and the slab above, and narrows towards the top
  const FL = 27, FH = .4, LA = 1.95, LB = 1.15, arc = x => LB * (1 - (x / LA) ** 2) + .12;
  const lens = o => { const p = [], n = 28; for (let i = 0; i <= n; i++) { const x = -LA + 2 * LA * i / n; p.push(new T3.Vector2(x * (1 + o / LA), -arc(x) - o)); } for (let i = n; i >= 0; i--) { const x = -LA + 2 * LA * i / n; p.push(new T3.Vector2(x * (1 + o / LA), arc(x) + o)); } return new T3.Shape(p); };
  const finGeo = (() => { const p = [], q = []; for (let i = 0; i < 19; i++) for (const e of [-1, 1]) { const x = (i / 18 - .5) * 2 * LA * .97, g = new T3.BoxGeometry(.035, FH - .07, .12).toNonIndexed(); g.translate(x, (FH - .07) / 2, e * (arc(x) + .02)); p.push(...g.attributes.position.array); q.push(...g.attributes.normal.array); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(q, 3)); return g; })();
  const plain = (color, metalness, roughness, envMapIntensity = 1) => new T3.MeshStandardMaterial({ color, metalness, roughness, envMapIntensity });
  const tower = [[slab(lens(0), FH - .07), plain('#143152', .94, .2, .85)], [finGeo, plain('#E9EEF4', .55, .35)], [slab(lens(.17), .07).translate(0, FH - .07, 0), plain('#FFFFFF', .25, .38)]].map(([g, m]) => { const x = new T3.InstancedMesh(g, m, FL); x.frustumCulled = false; x.castShadow = x.receiveShadow = true; world.add(x); return x; });
  const O = new T3.Object3D(), C = new T3.Color(), pale = new T3.Color('#F4F7FA'), amber = new T3.Color('#E0A92E');
  const raise = t => { const band = ((t * .15) % 1.4) * FL - 4; for (let j = 0; j < FL; j++) { const u = j / FL, k = ease((t - .1 - u * 1.7) / 1.4), w = 1 - .5 * Math.pow(u, 2.1), hid = k < .01;
      O.position.set(-3.7 + (1 - w) * LA, .33 + j * FH + (1 - k) * 5, -1.5); O.rotation.set(0, (1 - k) * 1.6, 0); O.scale.set(hid ? 1e-4 : w * (.5 + .5 * k), hid ? 1e-4 : 1, hid ? 1e-4 : (1 - .3 * u) * (.5 + .5 * k)); O.updateMatrix(); tower.forEach(m => m.setMatrixAt(j, O.matrix)); const g = Math.max(0, 1 - Math.abs(j - band) / 2.4); C.copy(pale).lerp(amber, g); tower[1].setColorAt(j, C); tower[2].setColorAt(j, C); }
    tower.forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); };
  part(1.9, -2.75, .33 + FL * FH, -1.5, k => { k.rod(M.steel, [0, 0, 0], [0, 1.5, 0], .05); k.add(new T3.SphereGeometry(.12, 20, 14), M.lit, 0, 1.5, 0); });
  // storage tanks
  [[-7.05, .1, .5], [-7.05, -2.6, .7]].forEach(([x, z, w]) => part(w, x, .32, z, k => { k.cyl(M.kerb, 0, 0, 0, 1.24, .08, 1.24, 56); k.cyl(M.white, 0, .08, 0, 1, 1.55, 1, 56); k.cyl(M.white, 0, 1.63, 0, 1, .2, .12, 56); for (const y of [.35, .8, 1.25, 1.6]) k.add(new T3.TorusGeometry(1.012, .022, 8, 64), M.steel, 0, y, 0, Math.PI / 2);
    for (let i = 0; i < 26; i++) { const a = 1.9 - i * .085; k.box(M.gold, Math.cos(a) * 1.1 - .07, .1 + i * .06, Math.sin(a) * 1.1 - .07, .14, .025, .14); if (i % 3 === 0) k.rod(M.gold, [Math.cos(a) * 1.17, .1 + i * .06, Math.sin(a) * 1.17], [Math.cos(a) * 1.17, .42 + i * .06, Math.sin(a) * 1.17], .012, 5); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; k.rod(M.gold, [Math.cos(a) * .95, 1.62, Math.sin(a) * .95], [Math.cos(a) * .95, 1.95, Math.sin(a) * .95], .011, 5); } k.add(new T3.TorusGeometry(.95, .013, 6, 56), M.gold, 0, 1.95, 0, Math.PI / 2); }));
  // offshore platform: legs, braces, deck, living block, helipad and derrick
  part(1.2, 3, 0, 1.4, k => { const A = 1.45, dy = 1.25, L = [[-A, -A], [A, -A], [A, A], [-A, A]]; L.forEach(([x, z], i) => { const [u, v] = L[(i + 1) % 4]; k.cyl(M.gold, x, -.6, z, .17, 1.9, .14); k.cyl(M.dark, x, -.14, z, .23, .16); k.rod(M.steel, [x, .05, z], [u, 1.1, v], .045); k.rod(M.steel, [u, .05, v], [x, 1.1, z], .045); });
    k.add(slab(rounded(3.7, 3.7, .18), .2), M.white, 0, dy, 0); k.box(M.navy, -1.72, dy - .08, -1.72, 3.44, .08, 3.44); const t = dy + .2;
    k.box(M.navy, -1.6, t, .15, 1.5, .85, 1.4); k.box(M.glass, -1.62, t + .42, .25, 1.54, .22, 1.2); k.box(M.lit, -1.5, t + .12, 1.54, 1.3, .16, .02); k.box(M.white, -1.66, t + .85, .1, 1.62, .07, 1.5);
    k.cyl(M.white, -.95, t + .3, -1.15, .82, .07, .82, 48); k.cyl(M.gold, -.95, t + .37, -1.15, .56, .012, .56, 48); k.cyl(M.white, -.95, t + .38, -1.15, .46, .012, .46, 48); k.cyl(M.steel, -.95, t, -1.15, .1, .3);
    const cx = .85, cz = .1, h = 3.3, P = (a, b, u) => [cx + a * (.72 - .56 * u), t + .12 + u * h, cz + b * (.72 - .56 * u)], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], N = 7; k.box(M.dark, cx - .85, t, cz - .85, 1.7, .12, 1.7);
    C.forEach(([a, b], i) => { const [c, d] = C[(i + 1) % 4]; k.rod(M.navy, P(a, b, 0), P(a, b, 1), .05); for (let j = 0; j < N; j++) { k.rod(M.dark, P(a, b, j / N), P(c, d, (j + 1) / N), .02, 5); k.rod(M.dark, P(c, d, j / N), P(a, b, (j + 1) / N), .02, 5); k.rod(M.dark, P(a, b, (j + 1) / N), P(c, d, (j + 1) / N), .02, 5); } });
    k.box(M.gold, cx - .24, t + .12 + h, cz - .24, .48, .26, .48); k.rod(M.steel, [cx, t, cz], [cx, t + h, cz], .035); k.cyl(M.steel, 1.35, t, 1.35, .12, .7); k.rod(M.gold, [1.35, t + .7, 1.35], [.1, t + 1.5, 1.6], .05);
    for (let i = 0; i <= 12; i++) { const u = -1.75 + i * .2917; for (const e of [-1.76, 1.76]) { k.rod(M.gold, [u, t, e], [u, t + .22, e], .01, 4); k.rod(M.gold, [e, t, u], [e, t + .22, u], .01, 4); } } for (const e of [-1.76, 1.76]) { k.rod(M.gold, [-1.76, t + .22, e], [1.76, t + .22, e], .013, 5); k.rod(M.gold, [e, t + .22, -1.76], [e, t + .22, 1.76], .013, 5); } }, 1.35);

  // wind farm: towers on gold footings, with turning blades
  const rotors = [], blade = (() => { const s = new T3.Shape(); s.moveTo(-.04, 0); s.lineTo(-.1, .32); s.quadraticCurveTo(-.05, 1.2, -.008, 1.9); s.lineTo(.02, 1.9); s.quadraticCurveTo(.05, 1.1, .055, .3); s.lineTo(.04, 0); s.closePath(); return new T3.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 10 }); })();
  [[.8, -6.6], [4.2, -7.6], [7.4, -6.2]].forEach(([x, z], i) => part(1.9 + i * .3, x, 0, z, (k, g) => { k.cyl(M.gold, 0, -.5, 0, .36, .85, .33); k.cyl(M.white, 0, .35, 0, .42, .06); k.cyl(M.white, 0, .4, 0, .17, 4.3, .09); k.box(M.white, -.15, 4.68, -.42, .3, .28, .78);
    const r = new T3.Group(); r.position.set(0, 4.82, .46); const hub = new T3.Mesh(new T3.SphereGeometry(.12, 20, 14), M.gold); hub.castShadow = true; r.add(hub); for (let b = 0; b < 3; b++) { const m = new T3.Mesh(blade, M.white); m.rotation.z = b * 2.0944; m.castShadow = true; r.add(m); } r.userData.a = i * .7; g.rotation.y = .3; g.add(r); rotors.push(r); }, 1.85));

  // gas carrier at the jetty
  const ship = part(2.7, -2.9, -.02, 4.3, k => { const hull = (a, b, w) => { const s = new T3.Shape(); s.moveTo(-a, -w); s.lineTo(b - 1.1, -w); s.quadraticCurveTo(b - .25, -w * .8, b, 0); s.quadraticCurveTo(b - .25, w * .8, b - 1.1, w); s.lineTo(-a, w); s.quadraticCurveTo(-a - .12, 0, -a, -w); return s; };
    k.add(slab(hull(2.35, 2.55, .62), .62, .03), M.navy, 0, -.35, 0); k.add(slab(hull(2.37, 2.6, .645), .055, .02), M.gold, 0, .12, 0); k.add(slab(hull(2.3, 2.5, .6), .06), M.white, 0, .29, 0);
    for (const x of [-.75, .3, 1.35]) { k.cyl(M.steel, x, .33, 0, .5, .12, .5, 40); k.add(new T3.SphereGeometry(.47, 36, 22), M.white, x, .5, 0); k.add(new T3.TorusGeometry(.475, .018, 8, 48), M.gold, x, .5, 0, Math.PI / 2); } k.box(M.white, -.9, .98, -.05, 2.4, .035, .1);
    k.box(M.white, -2.2, .35, -.5, .85, .75, 1); k.box(M.glass, -2.22, .8, -.52, .89, .17, 1.04); k.box(M.white, -2.25, 1.08, -.62, .8, .06, 1.24); k.box(M.gold, -2.1, 1.14, -.17, .34, .4, .34); }, 1.25);

  // gold lines from the company to all three, with light running along them
  const flows = [], route = (wait, p) => { const v = p.map(a => new T3.Vector3(...a)); let L = 0; const seg = v.slice(1).map((b, i) => { const l = b.distanceTo(v[i]), s = { a: v[i], b, l, at: L }; L += l; return s; });
    const tubes = seg.map(s => { const m = new T3.Mesh(new T3.CylinderGeometry(.06, .06, s.l, 10), M.gold); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), s.b.clone().sub(s.a).normalize()); m.castShadow = true; world.add(m); const j = new T3.Mesh(new T3.SphereGeometry(.085, 14, 10), M.gold); j.position.copy(s.b); world.add(j); return { m, j, ...s }; });
    const dots = [0, .5].map(() => { const d = new T3.Mesh(new T3.SphereGeometry(.13, 18, 12), M.lit); world.add(d); return d; }); flows.push({ wait, tubes, dots, L }); };
  route(1, [[-.3, .1, .6], [1.2, .1, .6]]); route(1.7, [[-.3, .1, -2.6], [.9, .1, -2.6], [.9, .1, -6.6], [4.7, .1, -6.6], [7.4, .1, -6.6]]); route(2.4, [[-3.4, .1, 1.5], [-3.4, .1, 3.5]]);

  const pose = t => { raise(t);
    parts.forEach(p => { const k = ease((t - p.wait) / 1.3); p.g.visible = k > .002; p.g.scale.set(p.size, p.size * Math.max(.001, k), p.size); });
    ship.g.position.y = ship.y + Math.sin(t * .9) * .025; ship.g.rotation.x = Math.sin(t * .7) * .012;
    rotors.forEach((r, i) => { r.rotation.z = r.userData.a + t * (.75 + i * .08); });
    flows.forEach(f => { const go = cl((t - f.wait) / 1.5) * f.L; f.tubes.forEach(s => { const l = Math.max(0, Math.min(s.l, go - s.at)), u = l / s.l; s.m.visible = l > .01; s.m.scale.y = Math.max(.001, u); s.m.position.copy(s.a).lerp(s.b, u / 2); s.j.visible = u >= 1; });
      f.dots.forEach((d, i) => { const e = ((t * .13 + i / 2) % 1) * f.L, s = f.tubes.find(q => e <= q.at + q.l) || f.tubes[f.tubes.length - 1]; d.visible = go >= f.L; d.position.copy(s.a).lerp(s.b, (e - s.at) / s.l); }); }); };

  // the camera stands low over the water and sways slowly; the pointer shifts it a little
  let w = 0, h = 0, T = still ? 9 : 0, last = 0, raf = 0, on = false, px = 0, x = 0;
  const size = () => { w = el.clientWidth; h = el.clientHeight; if (w && h) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  const draw = now => { raf = 0; if (last && !still) T += Math.min(.1, (now - last) / 1000); last = now; x += (px - x) * .05;
    const a = .12 + Math.sin(T * .18) * .2 + x * .22, d = 35 * Math.max(1, 1.16 / cam.aspect); cam.position.set(Math.sin(a) * d, 4.6, Math.cos(a) * d); cam.lookAt(.5, 4.3, 0); pose(T);
    // first the scene upside down, seen through the surface, then the scene itself
    R.clear(); floor.visible = sea.visible = false; world.scale.y = -1; sun.position.y = -17; R.render(scene, cam); R.clearDepth(); floor.visible = sea.visible = true; world.scale.y = 1; sun.position.y = 17; R.render(scene, cam); if (on && !still) raf = requestAnimationFrame(draw); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; last = 0; if (on) kick(); }); io.observe(el);
  const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(el); size();
  const move = e => { px = e.clientX / innerWidth - .5; }; if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', move, { passive: true });
  return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); R.dispose(); R.forceContextLoss(); };
};
