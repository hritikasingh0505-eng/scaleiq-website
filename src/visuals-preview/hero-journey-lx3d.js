/* Mockup only. Small isometric 3D dioramas for the client page sections (lx-*), built from the hero city's own detailed models
   (hero-journey-detail.js), so the page speaks the same 3D language as the hero. One shared WebGL renderer draws every scene and
   copies it into each section's own canvas, so the page never holds more than one extra WebGL context.
   Art direction: white slab, matte white / steel / navy / glass, gold only on edges, links and the ScaleIQ tower.
   Motion: structures rise once when first seen; 'auto' scenes sway gently and stop while the mouse is over them;
   'hover' scenes stay still and only turn while the mouse is over them. */
const LX3D = (() => {
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => (t = cl(t), t * t * (3 - 2 * t));
  let R = null, BW = 0, BH = 0;
  const renderer = (w, h) => {
    if (!R) { R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setPixelRatio(1); R.setClearColor(0x000000, 0); R.autoClear = false; }
    if (w > BW || h > BH) { BW = Math.max(BW, w); BH = Math.max(BH, h); R.setSize(BW, BH, false); }
    return R;
  };
  const GOLD = new THREE.LineBasicMaterial({ color: 0xD8B25A }), GOLDM = new THREE.MeshBasicMaterial({ color: 0xD8B25A }), PULSE = new THREE.MeshBasicMaterial({ color: 0xFFF3D2 });

  function build(spec) {
    const sc = new THREE.Scene(), root = new THREE.Group(); sc.add(root);
    sc.add(new THREE.HemisphereLight(0xffffff, spec.dark ? 0x22385a : 0xc9d6e4, spec.dark ? .8 : .95));
    const sun = new THREE.DirectionalLight(0xffffff, .85); sun.position.set(-9, 16, 11); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const S = (spec.slab || 4) + 3; Object.assign(sun.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 60 }); sun.shadow.bias = -.0005; sc.add(sun);
    const fill = new THREE.DirectionalLight(0xdfe8f3, .35); fill.position.set(10, 6, -6); sc.add(fill);
    // the slab: a thin white plinth with a gold edge
    const sw = spec.slab || 4, slab = new THREE.Mesh(new THREE.BoxGeometry(sw * 2, .3, sw * 2), new THREE.MeshStandardMaterial({ color: 0xF4F7FB, roughness: .7, metalness: 0 }));
    slab.position.y = -.15; slab.receiveShadow = true;
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), GOLD); edge.position.copy(slab.position);
    // env: a full-cover environment instead of a plinth: a ground that runs past every edge of the frame, distance fading into navy
    if (spec.env) {
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: spec.env.ground || 0xC9D3DF, roughness: .92, metalness: 0 }));
      gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; root.add(gr);
      const lines = new THREE.MeshBasicMaterial({ color: spec.env.lines || 0xB4C1D1 });   // faint concrete joints, so the ground reads as a real surface
      for (let i = -30; i <= 30; i += 3) { [0, 1].forEach(r => { const m = new THREE.Mesh(new THREE.BoxGeometry(r ? .025 : 60, .005, r ? 60 : .025), lines); m.position.set(r ? i : 0, .003, r ? 0 : i); root.add(m); }); }
      sc.fog = new THREE.Fog(spec.env.fog || 0x1B3358, spec.env.near || 56, spec.env.far || 80);
      sun.shadow.mapSize.set(2048, 2048);
    } else { root.add(slab); root.add(edge); }
    // the models
    const items = spec.items.map(([type, x, z, ry = 0, extra = {}], k) => { const m = HJDETAIL.make({ type, h: extra.h || 3, lock: !!extra.gold });
      m.grp.position.set(x, 0, z); m.grp.rotation.y = ry; m.grp.scale.set(1, .001, 1); root.add(m.grp); return { ...m, k }; });
    // gold pathways on the ground from the hub (first item) to the others, each an L along the slab's lines, with a light running along it
    const links = (spec.links || []).map(([a, b], k) => { const A = spec.items[a], B = spec.items[b], y = .06;
      const P = [new THREE.Vector3(A[1], y, A[2]), new THREE.Vector3(B[1], y, A[2]), new THREE.Vector3(B[1], y, B[2])];
      const g = new THREE.Group(); for (let i = 0; i < 2; i++) { const d = P[i + 1].clone().sub(P[i]), L = d.length(); if (L < .01) continue;
        const m = new THREE.Mesh(new THREE.BoxGeometry(i ? .07 : L, .03, i ? L : .07), GOLDM); m.position.copy(P[i]).add(d.multiplyScalar(.5)); g.add(m); }
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), PULSE); g.add(dot); root.add(g); g.visible = false;
      const L0 = P[0].distanceTo(P[1]), L1 = P[1].distanceTo(P[2]);
      return { g, dot, P, L0, L1, k }; });
    const dir0 = new THREE.Vector3(1, .95, 1).normalize();
    // strata: a cutaway under the slab, rock layers with a gold reservoir seam and a well going down into it
    if (spec.strata) {
      const ly = [[.5, 0x2A4A75], [.32, 0x1B3358], [.22, 0xD8B25A], [.45, 0x24436E]]; let y = -.3;
      ly.forEach(([t, c]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sw * 2, t, sw * 2), new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: c === 0xD8B25A ? .3 : 0, emissive: c === 0xD8B25A ? 0x3a2a08 : 0 }));
        m.position.y = y - t / 2; root.add(m); y -= t; });
      const [wx, wz] = spec.strata.well || [0, 0], well = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, -y, 8), new THREE.MeshStandardMaterial({ color: 0xC9D2DD, metalness: .6, roughness: .3 }));
      well.position.set(wx, y / 2, wz); root.add(well);
    }
    // screen: a thin floating analytics panel above the scene (flat navy screen, gold line chart, no numbers), linked down to the hub
    if (spec.screen) {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; const x = cv.getContext('2d');
      x.fillStyle = 'rgba(244,247,251,.94)'; x.fillRect(0, 0, 512, 320); x.strokeStyle = '#D8B25A'; x.lineWidth = 6; x.strokeRect(3, 3, 506, 314);
      x.strokeStyle = 'rgba(10,23,38,.1)'; x.lineWidth = 2; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(30, 40 + i * 48); x.lineTo(482, 40 + i * 48); x.stroke(); }
      x.fillStyle = 'rgba(36,67,110,.35)'; [.5, .7, .45, .8, .62, .9].forEach((h, i) => x.fillRect(48 + i * 72, 280 - h * 120, 34, h * 120));
      x.strokeStyle = '#C99A3A'; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath(); [[30, 230], [110, 200], [190, 215], [270, 150], [350, 120], [430, 80], [482, 60]].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke();
      x.fillStyle = '#0A1726'; x.fillRect(30, 22, 150, 12); x.fillStyle = '#D8B25A'; x.fillRect(30, 42, 80, 9);
      const tex = new THREE.CanvasTexture(cv), [sx, sy, sz] = spec.screen.at || [0, 5.4, 0];
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(spec.screen.w || 4.8, (spec.screen.w || 4.8) * .625), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, fog: false }));
      pl.position.set(sx, sy, sz); pl.lookAt(pl.position.clone().add(dir0)); root.add(pl);
      const st = new THREE.Mesh(new THREE.BoxGeometry(.04, sy - 1.5, .04), GOLDM); st.position.set(sx, (sy - 1.5) / 2, sz); root.add(st);
    }
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200), dir = dir0.clone();
    cam.position.copy(dir.multiplyScalar(60)).add(new THREE.Vector3(0, spec.lift || 1.6, 0)); cam.lookAt(0, spec.lift || 1.6, 0);
    return { sc, root, items, links, cam, sun };
  }

  // mount a scene in a canvas. spec: { items: [[type, x, z, ry, {gold, h}]], links: [[i, j]], slab, fit, mode: 'auto'|'hover', dark, hover: element }
  function mount(cv, spec) {
    const s = build(spec), ctx = cv.getContext('2d'), hv = spec.hover || cv;
    let on = false, vis = false, born = 0, ph = 0, last = performance.now(), turn = 0, done = 0;
    hv.addEventListener('pointerenter', () => on = true); hv.addEventListener('pointerleave', () => on = false);
    hv.addEventListener('focusin', () => on = true); hv.addEventListener('focusout', () => on = false);
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && !born) born = performance.now(); }, { rootMargin: '80px' }).observe(cv);
    return { draw(shift = 0) {
      const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!vis) return;
      const dpr = spec.sharp ? Math.min(2, devicePixelRatio || 1) : 1, w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (w < 4 || h < 4) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; done = 0; }
      if (spec.still && done > 2) return; done++;   // a still picture only needs drawing until it has settled
      // motion: auto scenes move unless hovered; hover scenes move only while hovered
      // still: a fixed picture, fully built, no motion at all (used for the case card backs)
      const moving = spec.still ? false : spec.mode === 'hover' ? on : !on; if (moving) ph += dt;
      if (spec.still) s.root.rotation.y = spec.ry || 0;
      else if (spec.mode === 'hover') { turn += ((on ? 1 : 0) - turn) * .06; s.root.rotation.y += dt * .5 * turn; }
      else s.root.rotation.y = (spec.ry || 0) + Math.sin(ph * .18) * .32;
      const age = spec.still ? 99 : (now - born) / 1000;
      if (spec.still) s.links.forEach(l => l.dot.visible = false);
      s.items.forEach(m => { m.grp.scale.y = Math.max(.001, ease((age - .15 - m.k * .12) / .8)); if (m.spin && moving) m.spin.rotation.z -= dt * .9; });
      s.links.forEach(l => { const g = age - .5 - s.items.length * .12 - l.k * .08; l.g.visible = g > 0; const u = ((ph * .22 + l.k * .27) % 1) * (l.L0 + l.L1);
        if (u < l.L0) l.dot.position.lerpVectors(l.P[0], l.P[1], l.L0 ? u / l.L0 : 0); else l.dot.position.lerpVectors(l.P[1], l.P[2], l.L1 ? (u - l.L0) / l.L1 : 0); l.dot.position.y = .14; });
      // framing: the scene fits a circle of radius spec.fit; shift moves it right by that share of the width
      const a = w / h, f = spec.fit || 6, hh = a >= 1 ? f : f / a, hw = hh * a, c = s.cam;
      c.left = -hw - shift * 2 * hw; c.right = hw - shift * 2 * hw; c.top = hh; c.bottom = -hh; c.updateProjectionMatrix();
      const r = renderer(w, h); r.setViewport(0, BH - h, w, h); r.setScissor(0, BH - h, w, h); r.setScissorTest(true); r.clear(); r.render(s.sc, c);
      ctx.clearRect(0, 0, w, h); ctx.drawImage(r.domElement, 0, 0, w, h, 0, 0, w, h);
    } };
  }
  return { mount };
})();
