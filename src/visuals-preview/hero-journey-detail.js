/* Mockup only. Detailed infrastructure for the hero journey: when the camera comes close, each simple building in the chosen ecosystem
   is replaced by a detailed model of its industry, so it reads at a glance (drilling rig, tank farm, refinery, solar farm, wind turbine,
   transmission tower and substation, engineering firm with its yard; on the founder side, technology campuses).
   Art direction: matte white, steel, navy, glass; gold only on small accents. Each model is a few merged meshes, one per material. */
const HJDETAIL = (() => {
  const UP = new THREE.Vector3(0, 1, 0);
  const std = (color, roughness, metalness, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const MATS = {
    white: std(0xF2F5F9, .62, .02), steel: std(0xBCC7D4, .42, .35), navy: std(0x2A4466, .5, .1), glass: std(0xA9BED6, .14, .55),
    panel: std(0x24395A, .25, .5), gold: std(0xD8B25A, .35, .4, { emissive: 0xD8B25A, emissiveIntensity: .18 }),
    goldGlass: std(0xE6CD8E, .2, .45, { emissive: 0xD8B25A, emissiveIntensity: .12 }) };

  function kit() {
    const parts = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1);
    const keep = (mat, g) => (parts[mat] = parts[mat] || []).push(g);
    const put = (mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { geo = geo.index ? geo.toNonIndexed() : geo; EU.set(rx, ry, rz); Q.setFromEuler(EU); M.compose(new THREE.Vector3(x, y, z), Q, ONE); geo.applyMatrix4(M); keep(mat, geo); };
    const box = (mat, w, h, d, x, y, z, ry = 0) => put(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, 0, ry, 0);      // y is the base
    const cyl = (mat, r1, r2, h, x, y, z, seg = 16) => put(mat, new THREE.CylinderGeometry(r1, r2, h, seg), x, y + h / 2, z);
    const sph = (mat, r, x, y, z, half) => put(mat, new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI), x, y, z);
    const rod = (mat, a, b, r = .04, seg = 5) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A), L = D.length(); if (L < 1e-4) return;
      const g = new THREE.CylinderGeometry(r, r, L, seg).toNonIndexed(); Q.setFromUnitVectors(UP, D.normalize()); M.compose(A.clone().add(B).multiplyScalar(.5), Q, ONE); g.applyMatrix4(M); keep(mat, g); };
    const done = () => { const g = new THREE.Group();
      Object.entries(parts).forEach(([k, list]) => { const P = []; list.forEach(x => { const a = x.attributes.position.array; for (let i = 0; i < a.length; i++) P.push(a[i]); });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, MATS[k]); m.castShadow = m.receiveShadow = true; g.add(m); });
      return g; };
    return { put, box, cyl, sph, rod, done };
  }
  // a square lattice tower (derrick, pylon): legs taper from base to top half-width, with rings and diagonals at each level
  const lattice = (K, mat, base, top, y0, y1, levels, r = .035) => {
    const C = [[1, 1], [1, -1], [-1, -1], [-1, 1]], at = (t, c) => { const w = base + (top - base) * t; return [c[0] * w, y0 + (y1 - y0) * t, c[1] * w]; };
    C.forEach(c => K.rod(mat, at(0, c), at(1, c), r * 1.4));
    for (let i = 0; i < levels; i++) { const t0 = i / levels, t1 = (i + 1) / levels; C.forEach((c, k) => { const n = C[(k + 1) % 4]; K.rod(mat, at(t1, c), at(t1, n), r); K.rod(mat, at(t0, c), at(t1, n), r * .8); }); }
  };
  const pad = (K, h = .1) => K.box('white', 3.1, h, 3.1, 0, 0, 0);

  const B = {
    // drilling services: derrick on a drill floor, doghouse, mud tanks, pipe ramp, and a pumpjack beside it
    rig(K) { pad(K, .18); K.box('steel', 1.7, .55, 1.7, 0, .18, 0); lattice(K, 'steel', .62, .14, .73, 6.3, 6); K.box('navy', .45, .3, .45, 0, 6.3, 0);
      K.box('navy', .7, .55, .6, -.95, .18, .95); K.box('steel', 1.1, .5, .45, .95, .18, -.95); K.box('steel', 1.1, .5, .45, .95, .18, -.4); K.rod('steel', [-.3, .73, -.3], [-1.35, .2, -1.35], .05);
      K.box('navy', .95, .12, .3, -.9, .18, -1.05); K.rod('navy', [-1.08, .3, -1.05], [-.88, .98, -1.05], .04); K.rod('navy', [-.66, .3, -1.05], [-.88, .98, -1.05], .04);
      K.box('navy', 1.15, .1, .12, -.88, .96, -1.05); K.box('gold', .14, .3, .14, -.33, .82, -1.05); return { h: 6.6 }; },
    // midstream: a tank farm inside a bund wall, with ringed tanks, stairs, pipework and a pump
    tanks(K) { pad(K, .12); [[0, 1.5, 3.1, .08], [0, -1.5, 3.1, .08], [1.5, 0, .08, 3.1], [-1.5, 0, .08, 3.1]].forEach(([x, z, w, d]) => K.box('steel', w, .22, d, x, .12, z));
      [[-.6, -.55, .72, 1.5], [.75, -.6, .55, 1.1], [.55, .75, .55, 1.1], [-.75, .8, .45, .9]].forEach(([x, z, r, h]) => { K.cyl('white', r, r, h, x, .12, z, 24); K.cyl('steel', r * .2, r, r * .28, x, .12 + h, z, 24);
        K.cyl('steel', r + .02, r + .02, .05, x, .12 + h * .5, z, 24); K.rod('navy', [x + r, .12, z], [x + r * .72, .12 + h, z + r * .72], .025); });
      K.rod('steel', [-.6, .35, -.55], [.75, .35, -.6], .05); K.rod('steel', [.75, .35, -.6], [.55, .35, .75], .05); K.rod('steel', [-.6, .35, -.55], [-1.5, .35, -.55], .05); K.box('navy', .35, .25, .25, -1.15, .12, -.3); return { h: 2.1 }; },
    // downstream refining: distillation columns with platforms, a flare stack, a pipe rack, a fired heater and a storage sphere
    refinery(K) { pad(K, .12);
      const col = (x, z, r, h) => { K.cyl('steel', r, r, h, x, .12, z, 18); for (let y = 1; y < h; y += 1.1) K.cyl('navy', r + .1, r + .1, .05, x, .12 + y, z, 18); K.cyl('steel', r * .6, r, .25, x, .12 + h, z, 18); K.rod('steel', [x, .12 + h, z], [x + .5, .12 + h * .55, z + .5], .04); };
      col(-.8, -.6, .32, 5.2); col(-.1, -.95, .24, 4.0);
      K.rod('steel', [1.1, .12, -1.1], [1.1, 6.6, -1.1], .06); K.rod('steel', [1.1, 2, -1.1], [1.4, .12, -1.4], .03); K.rod('steel', [1.1, 2, -1.1], [.8, .12, -1.4], .03); K.cyl('gold', .09, .05, .3, 1.1, 6.6, -1.1, 8);
      [-1.2, -.4, .4, 1.2].forEach(x => { K.rod('steel', [x, .12, .55], [x, 1.4, .55], .04); K.rod('steel', [x, .12, 1.05], [x, 1.4, 1.05], .04); });
      K.box('steel', 2.6, .06, .6, 0, 1.4, .8); [.62, .74, .86, .98].forEach(z => K.rod('navy', [-1.4, 1.5, z], [1.4, 1.5, z], .035));
      K.box('navy', .9, 1.1, .7, .85, .12, .05); K.cyl('steel', .1, .1, 1.4, .85, 1.22, .05, 10);
      K.sph('white', .45, .25, .95, -.15); [[.55, -.15], [-.05, -.15], [.25, .15], [.25, -.45]].forEach(([x, z]) => K.rod('steel', [x, .12, z], [.25 + (x - .25) * .55, .8, -.15 + (z + .15) * .55], .03));
      return { h: 6.9 }; },
    // solar: rows of tilted panels on posts, with an inverter station
    solar(K) { pad(K, .08);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { const x = -.75 + c * 1.5, z = -1.05 + r * 1.0;
        K.put('panel', new THREE.BoxGeometry(1.35, .04, .62), x, .55, z, -.45); K.put('steel', new THREE.BoxGeometry(1.4, .02, .66), x, .52, z, -.45);
        K.rod('steel', [x - .55, .08, z + .15], [x - .55, .46, z + .05], .025); K.rod('steel', [x + .55, .08, z + .15], [x + .55, .46, z + .05], .025); }
      K.box('white', .5, .45, .35, 1.2, .08, 1.3); K.box('navy', .52, .08, .37, 1.2, .53, 1.3); return { h: 1.1 }; },
    // wind: a turbine with nacelle and a slowly turning rotor, and a transformer at its foot
    wind(K) { K.box('white', 1.2, .15, 1.2, 0, 0, 0); K.cyl('white', .13, .24, 6.4, 0, .15, 0, 18); K.box('white', .75, .38, .4, 0, 6.55, 0); K.box('navy', .5, .45, .4, .9, 0, .9); K.box('steel', .5, .06, .4, .9, .45, .9);
      const R = kit(); R.sph('steel', .16, 0, 0, 0); for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; R.put('white', new THREE.BoxGeometry(.14, 2.6, .05), -Math.sin(a) * 1.4, Math.cos(a) * 1.4, 0, 0, 0, a); }
      const spin = R.done(); spin.position.set(0, 6.74, .3); return { h: 7.6, extra: [spin], spin }; },
    // power grid: a lattice transmission tower with cross-arms and insulators, and a fenced substation with transformers
    pylon(K) { pad(K, .1); lattice(K, 'steel', .55, .12, .1, 5.4, 5, .03); K.box('steel', 2.6, .07, .07, 0, 4.7, 0); K.box('steel', 2.0, .07, .07, 0, 3.9, 0);
      [[-1.2, 4.7], [1.2, 4.7], [-.9, 3.9], [.9, 3.9]].forEach(([x, y]) => K.cyl('navy', .045, .045, .36, x, y - .36, 0, 6));
      K.box('steel', 2.4, .2, .04, .15, .1, 1.45); K.box('steel', .04, .2, 1.0, -1.05, .1, .95); K.box('steel', .04, .2, 1.0, 1.35, .1, .95);
      [-.55, .2, .95].forEach(x => { K.box('navy', .4, .45, .32, x, .1, 1.0); K.box('steel', .06, .35, .3, x + .23, .15, 1.0); [-.1, 0, .1].forEach(dz => K.cyl('white', .025, .03, .28, x, .55, 1.0 + dz, 6)); });
      K.rod('steel', [-.8, .85, 1.0], [1.2, .85, 1.0], .02); return { h: 5.6 }; },
    // engineering firms and oilfield services: an office with window bands and roof plant, and a yard with containers, a crane and pipe stock
    office(K, s) { const h = Math.max(1.4, Math.min(s.h || 2, 4.5)); pad(K, .08);
      K.box('white', 1.7, h, 1.3, -.55, .08, -.6); for (let y = .5; y < h - .1; y += .55) K.box('navy', 1.74, .16, 1.34, -.55, .08 + y, -.6);
      K.box('steel', .5, .25, .4, -.8, .08 + h, -.7); K.cyl('steel', .12, .12, .2, -.2, .08 + h, -.45, 10);
      K.box('navy', 1.0, .42, .4, .85, .08, .55); K.box('steel', 1.0, .42, .4, .85, .5, .55); K.box('steel', 1.0, .42, .4, .85, .08, 1.05);
      K.rod('navy', [1.2, .08, -.9], [1.2, 2.2, -.9], .05); K.rod('navy', [1.25, 2.15, -.9], [-.05, 2.15, -.9], .04); K.rod('steel', [.2, 2.15, -.9], [.2, 1.45, -.9], .012);
      [0, .12, .24].forEach(y => K.rod('steel', [-1.35, .14 + y, 1.05], [-.2, .14 + y, 1.05], .05)); return { h: h + .45 }; },
    // energy technology companies (founder side): a glass tower with data bands, a data centre with rooftop cooling, a skybridge and a mast.
    // ScaleIQ companies carry the gold.
    tech(K, s) { const g = s.lock ? 'goldGlass' : 'glass', acc = s.lock ? 'gold' : 'steel'; pad(K, .08);
      K.box(g, 1.2, 4.0, 1.2, -.6, .08, -.5); [1, 1.8, 2.6, 3.4].forEach(y => K.box(acc, 1.24, .06, 1.24, -.6, .08 + y, -.5)); K.box('white', .5, .3, .5, -.6, 4.08, -.5);
      K.rod('steel', [-.4, 4.38, -.3], [-.4, 5.0, -.3], .025); K.sph(acc, .06, -.4, 5.04, -.3);
      K.box('white', 1.5, .9, 1.1, .65, .08, .75); K.box('navy', 1.52, .12, 1.12, .65, .5, .75);
      [[.25, .45], [.65, .45], [1.05, .45], [.25, 1.05], [.65, 1.05], [1.05, 1.05]].forEach(([x, z]) => { K.cyl('steel', .15, .15, .06, x, .98, z, 12); K.cyl('navy', .1, .1, .1, x, 1.0, z, 12); });
      K.box(g, .25, .22, .9, -.05, 1.25, .25); K.sph('white', .2, 1.15, .3, -.75, true); K.rod('steel', [1.15, .08, -.75], [1.15, .3, -.75], .03); return { h: 5.1 }; } };

  // a detailed model for one spot of the city; returns { grp, h, spin }
  function make(s) { const K = kit(), b = B[s.type] || B.office, r = b(K, s), grp = new THREE.Group(); grp.add(K.done()); (r.extra || []).forEach(x => grp.add(x)); return { grp, h: r.h, spin: r.spin || null }; }
  return { make };
})();
