/* Our Companies header: a group of glass towers seen from street level, with no ground under them. Their floors sweep in on a
   wide spiral and lock into twisting towers, which keep turning slowly while a band of gold light climbs them.
   COTOWER(el) draws into the canvas inside el (Three.js) and returns the function that stops it. */
window.COTOWER = el => {
  const cv = el.querySelector('canvas'), T3 = window.THREE, still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!cv || !T3) return () => {};
  let R; try { R = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return () => {}; }
  R.outputEncoding = T3.sRGBEncoding; R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(30, 1, .1, 200);

  // reflections: a bright sky with tall light panels around the tower
  { const room = new T3.Scene(), add = (w, h, d, x, y, z, c, k = 1) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k), side: T3.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    add(40, 40, 40, 0, 0, 0, '#7E9DBD', .75); add(38, 1, 38, 0, 18, 0, '#FFFFFF', 2.2); add(38, 1, 38, 0, -18, 0, '#22364F', .7);
    add(5, 26, .5, -9, 4, 17, '#FFFFFF', 4); add(2, 26, .5, 3, 2, 17, '#FFFFFF', 2.4); add(.5, 22, 7, 17, 3, 4, '#FFE7B0', 3); add(.5, 28, 4, -17, 0, -5, '#FFFFFF', 3); add(9, 14, .5, 8, -2, -17, '#DCE8F5', 2);
    const pm = new T3.PMREMGenerator(R); scene.environment = pm.fromScene(room, .015).texture; pm.dispose(); }
  const sun = new T3.DirectionalLight('#FFF4DC', 1.1); sun.position.set(-6, 14, 12); scene.add(sun);

  // one floor: a glass body, slim vertical fins and the slab above, all with rounded corners
  const TW = [[0, 0, 40, .96, .062, 0], [-6.4, -3.6, 28, .82, -.07, .5], [5.8, -5, 20, .78, .08, .9]], N = 88, H = .46, W = 4.6,   // towers: x, z, floors, width, twist, delay
    rounded = (w, r) => { const s = new T3.Shape(), a = w / 2; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); return s; };
  const layer = (w, h, y) => { const g = new T3.ExtrudeGeometry(rounded(w, .9), { depth: h, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
  const fins = () => { const P = [], Q = [], n = 11, a = W / 2 + .02; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const g = new T3.BoxGeometry(.035, H - .08, .13).toNonIndexed(); g.translate((i / (n - 1) - .5) * (W - 1.9), (H - .08) / 2, a); g.rotateY(s * Math.PI / 2); P.push(...g.attributes.position.array); Q.push(...g.attributes.normal.array); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(Q, 3)); return g; };
  const std = o => new T3.MeshStandardMaterial(o), inst = (g, m) => { const x = new T3.InstancedMesh(g, m, N); x.frustumCulled = false; scene.add(x); return x; };
  const glass = inst(layer(W, H - .08, 0), std({ color: '#143152', metalness: .94, roughness: .2, envMapIntensity: .85 }));
  const fin = inst(fins(), std({ color: '#E9EEF4', metalness: .55, roughness: .35 }));
  const slab = inst(layer(W + .34, .08, H - .08), std({ color: '#FFFFFF', metalness: .25, roughness: .38 }));

  const O = new T3.Object3D(), C = new T3.Color(), white = new T3.Color('#F4F7FA'), gold = new T3.Color('#E0A92E'), out = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 4);
  const pose = t => { let n = 0; TW.forEach(([X, Z, F, B, turn, wait]) => { const band = ((t * .16 + wait * .4) % 1.35) * F - 4;
    for (let j = 0; j < F; j++) { const i = n++, u = j / F, k = out((t - .2 - wait - u * 1.9) / 1.7), far = 1 - k, a = j * turn + Math.sin(t * .35 - u * 2.6 + wait * 3) * .16 + far * 2.6, s = B * (1 - .36 * u * u) * (.35 + .65 * k);
      O.position.set(X + Math.cos(j * .5) * far * 9, j * H + far * 5, Z + Math.sin(j * .5) * far * 9); O.rotation.set(0, a, 0); O.scale.set(k < .01 ? .0001 : s, k < .01 ? .0001 : 1, k < .01 ? .0001 : s); O.updateMatrix();
      glass.setMatrixAt(i, O.matrix); fin.setMatrixAt(i, O.matrix); slab.setMatrixAt(i, O.matrix);
      const g = Math.max(0, 1 - Math.abs(j - band) / 2.6); slab.setColorAt(i, C.copy(white).lerp(gold, g)); fin.setColorAt(i, C.copy(white).lerp(gold, g * .9)); } });
    [glass, fin, slab].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); };

  // the camera stands low and looks up, swaying slowly; the pointer shifts it a little
  let w = 0, h = 0, T = still ? 7 : 0, last = 0, raf = 0, on = false, px = 0, x = 0;
  const size = () => { w = el.clientWidth; h = el.clientHeight; if (w && h) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  const draw = now => { raf = 0; if (last && !still) T += Math.min(.1, (now - last) / 1000); last = now; x += (px - x) * .05;
    const a = .1 + Math.sin(T * .16) * .3 + x * .25, d = 36 * Math.max(1, .95 / cam.aspect); cam.position.set(Math.sin(a) * d, 2.4, Math.cos(a) * d); cam.lookAt(-.4, 10.2, 0); pose(T); R.render(scene, cam); if (on && !still) raf = requestAnimationFrame(draw); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const io = new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting; last = 0; if (on) kick(); }); io.observe(el);
  const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(el); size();
  const move = e => { px = e.clientX / innerWidth - .5; }; if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', move, { passive: true });
  return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); R.dispose(); R.forceContextLoss(); };
};
