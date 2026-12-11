// Client page, About ScaleIQ (Dec 2026): a wireframe structure that turns slowly behind the revolving screens.
// It stands for the group: a central column of stacked platforms (ScaleIQ, the shared core) with specialist companies as gold
// nodes on a spiral around it, each tied to the core by a thin line; now and then a light pulse runs from a company into the core.
// Steel-blue lines on navy, gold kept for the companies and pulses. Scrolling turns it further; the pointer adds a little parallax.
//   SPINE.mount(stageEl, getProgress)  -> adds a canvas behind the screens; draws only while the stage is on screen.
window.SPINE = { mount(stage, prog) {
  if (!window.THREE) return;
  const cv = document.createElement('canvas'); cv.className = 'cob-3d'; cv.setAttribute('aria-hidden', 'true'); stage.insertBefore(cv, stage.firstChild);
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { cv.remove(); return; }
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const sc = new THREE.Scene(), V = (x, y, z) => new THREE.Vector3(x, y, z), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  sc.fog = new THREE.Fog(0x0A1726, 26, 48);
  const steel = new THREE.LineBasicMaterial({ color: 0x7E9CC4, transparent: true, opacity: .38 });
  const steelFaint = new THREE.LineBasicMaterial({ color: 0x7E9CC4, transparent: true, opacity: .16 });
  const goldLine = new THREE.LineBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: .55 });
  const tie = new THREE.LineBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: .14 });
  const G = new THREE.Group(); sc.add(G);
  const rounded = (w, d, r) => { const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  // the core column: stacked platforms, wider in the middle, each a thin slab drawn as its edges; every third one gold
  const H = 22, n = 15, plats = [];
  for (let k = 0; k < n; k++) { const t = k / (n - 1), y = -H / 2 + t * H, w = 3.2 + 1.6 * Math.sin(Math.PI * t);
    const g = new THREE.ExtrudeGeometry(rounded(w, w, .35), { depth: .18, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2);
    const m = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), k % 3 === 1 ? goldLine : steel); m.position.y = y; m.rotation.y = k * .12; G.add(m); plats.push(m); }
  // four uprights through the corners, and a faint lattice of diagonals
  const up = []; [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { up.push(V(a * 1.2, -H / 2, b * 1.2), V(a * 1.2, H / 2, b * 1.2)); });
  for (let k = 0; k < n - 1; k++) { const y0 = -H / 2 + k / (n - 1) * H, y1 = -H / 2 + (k + 1) / (n - 1) * H, s = k % 2 ? 1 : -1; up.push(V(-1.2, y0, 1.2 * s), V(1.2, y1, 1.2 * s), V(1.2 * s, y0, -1.2), V(1.2 * s, y1, 1.2)); }
  G.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(up), steelFaint));
  // the companies: gold wireframe nodes on a spiral round the column, each tied to the core at its own height
  const nodes = [], ties = [], N = 22;
  for (let i = 0; i < N; i++) { const a = i * 2.39996, y = -H / 2 + 1.2 + (i / (N - 1)) * (H - 2.4), r = 5.2 + 1.4 * Math.sin(i * 1.7);
    const p = V(Math.cos(a) * r, y, Math.sin(a) * r);
    const o = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(.32 + .12 * (i % 3), 0)), goldLine); o.position.copy(p); G.add(o); nodes.push(o);
    ties.push(p.clone(), V(0, y, 0)); }
  G.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ties), tie));
  // two thin orbit rings that drift round the column
  const rings = [5.2, 7.4].map((r, i) => { const pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * Math.PI * 2; pts.push(V(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), i ? steelFaint : tie); l.rotation.x = i ? .35 : -.22; G.add(l); return l; });
  // pulses: a small gold light runs from a company along its tie into the core
  const pulses = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xFFE2A0, transparent: true })); G.add(m); return { m, i: 0, t: 1 }; });
  // a little dust, slowly rising
  const D = 70, dp = new Float32Array(D * 3); for (let k = 0; k < D; k++) { dp[k * 3] = (Math.random() - .5) * 26; dp[k * 3 + 1] = (Math.random() - .5) * H; dp[k * 3 + 2] = (Math.random() - .5) * 18; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xD8B25A, size: .07, transparent: true, opacity: .45 })); sc.add(dust);
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 100); let sw = 0, sh = 0;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || (w === sw && h === sh)) return; sw = w; sh = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  let mx = 0, my = 0, px = 0, py = 0; stage.addEventListener('pointermove', e => { const b = stage.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; });
  let t = 0, last = 0, spin = 0;
  const frame = now => { if (!cv.isConnected) { R.dispose(); return; } requestAnimationFrame(frame);
    const b = stage.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight || getComputedStyle(cv).display === 'none') { last = now; return; }
    fit(); const dt = Math.min(.1, (now - (last || now)) / 1000); last = now; if (!still) t += dt;
    const P = prog(); spin += ((P * .9 + t * .06) - spin) * .08;                                  // scroll turns it; time keeps it alive
    G.rotation.y = spin; G.position.y = -P * .9;                                                       // and it rises a little as you go through
    rings[0].rotation.y = t * .25; rings[1].rotation.y = -t * .15;
    nodes.forEach((o, i) => { o.rotation.y = t * .6 + i; o.rotation.x = t * .3; });
    plats.forEach((m, k) => { m.material === goldLine || (m.rotation.y = k * .12 + Math.sin(t * .4 + k * .5) * .05); });
    pulses.forEach((q, k) => { q.t += dt * .55; if (q.t >= 1) { q.t = still ? 1 : -k * .6; q.i = (q.i + 7 + k * 5) % N; }
      const a = nodes[q.i].position, u = Math.max(0, q.t); q.m.position.set(a.x * (1 - u), a.y, a.z * (1 - u)); q.m.visible = q.t > 0 && !still; q.m.material.opacity = Math.sin(Math.PI * u); });
    const pa = dg.attributes.position.array; if (!still) for (let k = 0; k < D; k++) { pa[k * 3 + 1] += dt * .25; if (pa[k * 3 + 1] > H / 2) pa[k * 3 + 1] = -H / 2; } dg.attributes.position.needsUpdate = true;
    px += (mx - px) * .04; py += (my - py) * .04;
    cam.position.set(px * 3, 1.5 - py * 2, 21); cam.lookAt(0, 0, 0); R.render(sc, cam); };
  requestAnimationFrame(frame);
} };
