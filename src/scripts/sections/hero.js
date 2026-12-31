/* Hero "Investing today, building for tomorrow": companies join the ScaleIQ platform (Three.js, light stage).
   The city is the energy industry: rigs, turbines, tanks, solar, pylons, refineries and offices are energy companies; towers with data
   bands are digital companies serving the energy industry. The gold towers, linked to each other, are the ScaleIQ platform.
   The story, by scroll (T): 1 only the gold companies are there, each with its tags; 2 a first gold scan finds the digital companies, which turn navy; 3 after a pause, a second scan turns a few of them gold;
   4 ScaleIQ grows a little, gold lines run from its roof to every company, and a thin line closes around the group; 5 the view moves in on the group and the city goes out of focus.
   The magnifier shows one and a half times the size and carries the tags. It moves with the visitor's mouse; left alone, it follows the scan.
   Desktop: pinned, driven by scroll. Phones: the same story with a lighter city; the label stands on the company itself. Reduced motion: the last frame, still. */
const SXSEARCH = (() => {
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = cl(t), t * t * (3 - 2 * t));
  /* ---------- THE TAG LIST: every word the hero's label can say. Change wording here only ----------
     Every building has the same first tag, FIRST plus its field: one wording everywhere, on every screen, so no tag hints at what a scan will find.
     field: [the field, [second tags]]. Round 1 of the radar adds the second tag to the companies it finds; the third (THIRD) comes only as a company joins ScaleIQ.
     Never "X technology company" and never "service company"; never a negative or judging word. */
  const FIRST = 'Digital company serving ';
  const TAGS = {
    oil: ['oil & gas', ['AI reservoir modeling', 'AI seismic interpretation', 'Real-time drilling analytics', 'AI production optimization', 'Virtual flow metering']],
    pipe: ['pipelines', ['Fiber-optic leak detection', 'AI crack detection', 'Ultrasonic pipeline inspection']],
    refining: ['refineries', ['Closed-loop AI optimization', 'Advanced process control', 'Refinery digital twins']],
    solar: ['solar power', ['AI drone thermography', 'Terrain-aware tracker control', 'AI cloud forecasting']],
    wind: ['wind power', ['Wake steering control', 'Autonomous blade inspection', 'Lidar wind sensing']],
    nuclear: ['nuclear power', ['Robotic reactor inspection', 'Reactor digital twins']],
    hydrogen: ['hydrogen', ['Electrolyzer digital twins', 'Hydrogen leak sensing']],
    hydro: ['hydropower', ['Satellite dam monitoring', 'AI inflow forecasting', 'Hydropower digital twins']],
    grid: ['power grids', ['Dynamic line rating', 'Grid topology optimization', 'Virtual power plants']],
    storage: ['energy storage', ['AI battery dispatch', 'Battery digital twins', 'Battery health analytics']],
    trading: ['energy trading', ['Algorithmic power trading', 'AI price forecasting']],
    emissions: ['emissions monitoring', ['Aerial methane lidar', 'Satellite methane detection', 'Laser gas monitoring']] };
  const CORE = 'Core technology: ';   // before the second tag of every gold company, and of a company that the radar has passed: the scan's own words, so it reads as the scan's result, and it looks like it too (.res in hero.css)
  const THIRD = { joining: 'Joining the ScaleIQ platform', part: 'Part of the ScaleIQ platform' };
  // every building has its tags. An energy shape speaks for its own field ...
  const OWN = { rig: 'oil', tanks: 'pipe', refinery: 'refining', solar: 'solar', wind: 'wind', pylon: 'grid', nuclear: 'nuclear', hydrogen: 'hydrogen', battery: 'storage', dam: 'hydro' };
  // ... a tower or an office serves the energy shape nearest to it, and beside each gold company stand the shapes of its own field. So a tag and what stands there always say the same
  const WITH = { oil: 'rig', pipe: 'tanks', refining: 'refinery', solar: 'solar', wind: 'wind', grid: 'pylon', emissions: 'refinery', trading: 'pylon', nuclear: 'nuclear', hydrogen: 'hydrogen', storage: 'battery' };
  // each area of the city: [x, z, how full it is]. The areas in front, near the headline, are emptier, and the last four fill the far part, so the city is spread evenly over the screen
  const CL = [[-42, -32, .8], [-10, 8, .85], [20, -40, 1], [40, 12, .95], [-35, 32, .5], [12, 46, .5], [60, -20, 1.1], [66, 38, .6], [-62, -4, .7], [-66, -58, .6], [-24, -72, .6], [28, -70, .6], [80, -58, .6]];
  const SECTOR = [['rig', 'rig', 'tanks', 'refinery'], ['tanks', 'refinery', 'refinery', 'rig'], ['solar', 'solar', 'wind', 'pylon'], ['refinery', 'tanks', 'tanks'],
    ['solar', 'wind', 'solar', 'pylon'], ['rig', 'tanks', 'rig'], ['pylon', 'solar', 'wind'], ['refinery', 'tanks', 'rig'], ['wind', 'solar', 'pylon', 'wind'],
    ['rig', 'tanks', 'pylon'], ['wind', 'pylon', 'refinery'], ['solar', 'tanks', 'refinery'], ['wind', 'solar', 'tanks']];
  // nuclear plants, hydrogen sites, battery parks and dams are few and large, so they have chosen places (on phones, with less room, a rig and tanks too, so no part of the industry is missing) on open ground: [shape, x, z, size]
  const SITES = { big: [['nuclear', -30, -51, 2.2], ['hydrogen', 51, -29, 2], ['hydrogen', 31, 10, 2], ['dam', -12, -.5, 1.7], ['dam', -28, -38, 1.8], ['dam', 54, -58, 1.9], ['battery', -43, -69, 2.1], ['battery', -36, -20, 2]], small: [['nuclear', 1.5, 8, 1.9], ['hydrogen', 17, 14, 1.7], ['battery', 15, 4, 1.7], ['dam', 19, -20, 1.15], ['tanks', 14, -46, 1.4], ['rig', 8, -28, 1.4]] };
  // the camera: [scroll position, where it stands, what it looks at]. It steps back for the search and stays there, so every company that joins is in view
  const END = [[-14, 60, 86], [8, 2, -8]];
  const KEYS = [[0, ...END], [.05, ...END], [.24, [-18, 68, 97], [9, 1, -7]], [.87, [-18, 68, 97], [9, 1, -7]]];
  // the last view: once the platform is linked, the camera moves in on it (groupView finds the place for every screen) and the city around it goes out of focus. BLUR: pixels, on the first screen and at the end. LAST is a view the city's layout is planned for, so nothing in it is cut or hidden
  const LAST = { big: [[-13.5, 62, 91], [9.7, 2.5, -9]], small: [[-15, 64, 92], [8.5, 3, -11.5]] }, BLUR = [1, 4], NEAR = .7;   // NEAR: how far the camera may move in at the end, as a part of its usual distance
  // when each part of the story happens, in scroll from 0 to 1
  // Two rounds of the radar. Each round is exactly one turn. Round 1 looks at every company: the ones with digital and AI technology turn navy.
  // Round 2 turns a few of the navy ones gold as the arm touches them; the others stay navy to the end. Until here nothing is linked: there are only the gold companies.
  // Then, on the next scroll, the links are drawn from ScaleIQ outwards, until every gold company is part of one platform (join).
  const T = { sharp: [.05, .13], one: [.1, .37], two: [.43, .7], join: [.73, .86], soft: [.87, .95], clear: [.87, .91], follow: .08 };
  // clear: as the camera moves in, all the tags fade out, and so does the magnifier: the last view is only the linked group. They come back when the visitor moves the mouse over it
  // Scan speed: each scan takes SLOW times more scrolling than the rest of the story, so there is time to read it. The first one takes longest: the magnifier stops at several companies. storyAt turns scroll (0 to 1) into the story position (0 to 1).
  // To change the speed, change SLOW here and the .hv-track heights in hero.css together: 100 + 580 * (1 + (SLOW[0] - 1) * .27 + (SLOW[1] - 1) * .27 + (GAP - 1) * .06) vh, and on phones 420 in place of 580
  // GAP: the same for the quiet stretch between the two scans, when no radar is on screen. PAUSE: that quiet lasts at least this long (in milliseconds), also when the visitor scrolls fast, so the second scan is clearly a new one
  const SLOW = [2, 1.35], GAP = 2.6, PAUSE = 850, BEATS = [[0, T.one[0], 1], [...T.one, SLOW[0]], [T.one[1], T.two[0], GAP], [...T.two, SLOW[1]], [T.two[1], 1, 1]], LONG = BEATS.reduce((n, [a, b, w]) => n + (b - a) * w, 0);
  const storyAt = x => { let left = x * LONG; for (const [a, b, w] of BEATS) { const d = (b - a) * w; if (left <= d) return a + left / w; left -= d; } return 1; };
  // the scan's own message, carried by the radar arm: what it looks for, and quietly below it where. It says what the scan is for, never its result: the result is in the colours and the tags
  const SAY = [['Scanning for core technology', 'in companies serving energy'], ['Scanning for potential to scale further', 'in companies serving energy']];   // the message, and quietly below it where

  /* o: { small: phone version, still: last frame only, lens, tag, hud: the elements over the canvas, copyTop(): where the text starts } */
  function create(canvas, o) {
    if (typeof THREE === 'undefined') return null;
    let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    const small = !!o.small, still = !!o.still, V = a => new THREE.Vector3(...a);
    let W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight);
    const FULL_R = Math.min(small ? 1.5 : 2, devicePixelRatio || 1); let cityR = Math.min(FULL_R, 1.25);   // FULL_R: as sharp as the screen, for the magnifier and the platform. cityR: how sharp the city is drawn, so that every frame is ready in time. It is chosen once, at the start (tryOut), because changing it freezes the picture for a moment
    R.setPixelRatio(cityR);
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;   // nothing moves, so the shadows are drawn once
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xC9D6E4, 160, 360);
    const tex = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c); };
    const sky = scene.background = tex(4, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#A9BDD3'); g.addColorStop(.45, '#C9D6E4'); g.addColorStop(1, '#DDE5EE'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); });
    const cam = new THREE.PerspectiveCamera(34, 1, 1, 700), lensCam = new THREE.PerspectiveCamera(4.6, 1, 1, 700);
    // phones: a wider view, with the city in the upper half above the text
    const frameCam = (c, w = W, h = H) => { c.aspect = w / h; c.fov = small ? 46 : 34; if (small) c.setViewOffset(w, h, 0, h * .2, w, h); else c.setViewOffset(w, h, -w * .08, h * .02, w, h); c.updateProjectionMatrix(); };
    scene.add(new THREE.HemisphereLight(0xF2F6FF, 0x8FA0B6, .5));
    const sun = new THREE.DirectionalLight(0xFFEBCB, 1.2); sun.position.set(-60, 90, 40); sun.castShadow = true; const sm = small ? 2048 : 4096;
    sun.shadow.mapSize.set(sm, sm); Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 320 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; scene.add(sun);
    const gt = tex(512, 512, g => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(22,48,75,.16)'; g.lineWidth = 2;
      for (let k = 0; k <= 512; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); } });
    gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(40, 40); gt.anisotropy = R.capabilities.getMaxAnisotropy();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: gt, color: 0x7A8BA2, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.renderOrder = 1; scene.add(ground);   // the ground is drawn after the buildings, so what stands in front of it is not drawn twice

    /* ---------- shapes ---------- */
    const part = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x, y, z); return geo.index ? geo.toNonIndexed() : geo; };
    const merge = parts => { const P = []; parts.forEach(g => P.push(...g.attributes.position.array)); const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.computeVertexNormals(); return m; };
    // the last part of a shape in its own tone: the water behind the dam, in the palette's steel blue (#8FA6C2)
    const tint = (g, n, rgb) => { const N = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: N }, (_, i) => i < N - n ? [1, 1, 1] : rgb).flat(), 3)); return g; };
    const box = (...a) => new THREE.BoxGeometry(...a), cyl = (...a) => new THREE.CylinderGeometry(...a);
    const SHAPE = {
      office: { top: 1, geo: part(box(1.7, 1, 1.7), 0, .5, 0) },
      wind: { top: 7, geo: merge([part(cyl(.13, .3, 5.4, 12), 0, 2.7, 0), part(box(.5, .44, .8), 0, 5.5, -.05), part(cyl(.2, .2, .3, 12), 0, 5.5, .45, Math.PI / 2), ...[.35, 2.444, 4.539].map(a => { const b = new THREE.CylinderGeometry(.06, .24, 2.7, 4); b.scale(1, 1, .4); b.translate(0, 1.4, 0); b.rotateZ(a); b.translate(0, 5.5, .5); return b.toNonIndexed(); })]) },
      rig: { top: 5.4, geo: merge([part(box(1.7, .35, 1.7), 0, .175, 0), part(cyl(.06, .75, 4.8, 4, 1, true), 0, 2.75, 0, 0, Math.PI / 4), part(box(.32, .3, .32), 0, 5.2, 0), part(box(.6, .7, .6), .55, .7, .5)]) },
      tanks: { top: 1.7, geo: merge([part(cyl(.62, .62, 1.5, 22), -.38, .75, -.3), part(new THREE.SphereGeometry(.62, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), -.38, 1.5, -.3), part(cyl(.45, .45, 1.1, 20), .5, .55, .5), part(cyl(.09, .09, 1.9, 8), .05, .25, .1, 0, 0, Math.PI / 2)]) },
      solar: { top: 1.2, geo: merge([part(box(1.8, .05, .72), 0, .85, -.42, -.5), part(box(1.8, .05, .72), 0, .85, .48, -.5), part(box(.08, .7, .08), -.7, .35, -.3), part(box(.08, .7, .08), .7, .35, .6)]) },
      pylon: { top: 5.8, geo: merge([part(cyl(.07, .65, 5.6, 4, 1, true), 0, 2.8, 0, 0, Math.PI / 4), part(box(2, .09, .09), 0, 4.8, 0), part(box(1.5, .09, .09), 0, 3.9, 0)]) },
      refinery: { top: 4.6, geo: merge([part(box(1.1, 1.3, 1.1), -.25, .65, -.25), part(cyl(.16, .22, 4.6, 12), .5, 2.3, .4), part(cyl(.28, .28, 3, 14), -.45, 1.5, .5)]) },
      // two cooling towers, open at the top, and the round reactor building
      nuclear: { top: 2.7, geo: merge([...[[-.85, -.35], [.6, -.85]].flatMap(([x, z]) => [part(new THREE.LatheGeometry([[.92, 0], [.78, .6], [.65, 1.2], [.58, 1.8], [.6, 2.3], [.66, 2.7], [.58, 2.7], [.5, 2]].map(q => new THREE.Vector2(...q)), 28), x, 0, z), part(cyl(.52, .52, .05, 28), x, 1.98, z)]),
        part(cyl(.46, .46, .95, 24), .75, .475, .75), part(new THREE.SphereGeometry(.46, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), .75, .95, .75), part(box(1.1, .55, .6), -.2, .275, .85)]) },
      // two round pressure tanks on legs, and a rack of storage tubes
      hydrogen: { top: 1.75, geo: merge([...[[-.75, -.45], [.75, -.45]].flatMap(([x, z]) => [part(new THREE.SphereGeometry(.68, 24, 16), x, 1.07, z), ...[0, 1, 2, 3, 4, 5].map(i => part(cyl(.045, .045, 1.05, 6), x + Math.cos(i * Math.PI / 3) * .56, .525, z + Math.sin(i * Math.PI / 3) * .56))]),
        ...[[.16, .62], [.16, .96], [.45, .79]].map(([y, z]) => part(cyl(.15, .15, 2, 12), 0, y, z, 0, 0, Math.PI / 2))]) },
      // two rows of battery containers, each with its cooling unit, and the transformer beside them
      battery: { top: .75, geo: merge([...[0, 1, 2, 3].flatMap(i => [-.65, .65].flatMap(z => [part(box(.42, .62, 1.1), -1.05 + i * .62, .31, z), part(box(.26, .1, .34), -1.05 + i * .62, .67, z - .25)])), part(box(.45, .5, .6), 1.45, .25, .6), part(box(.1, .3, .1), 1.45, .62, .6)]) },
      // a curved dam between two hills, with the water behind it, its gates, and the power house at its foot
      dam: { top: 1.75, geo: tint(merge([...[-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap(i => { const a = i * .21, at = R => [R * Math.sin(a), 1.6 - R * Math.cos(a)], on = (g, R, y) => { const [x, z] = at(R); return part(g, x, y, z, 0, -a); };
          return [on(box(.44, 1.5, .24), 1.95, .75), on(box(.4, .75, .3), 1.75, .375), on(box(.46, .09, .4), 1.92, 1.54), ...(Math.abs(i) < 3 ? [on(box(.09, .42, .22), 1.72, 1.28)] : [])]; }),
        part(cyl(.5, 1.25, 1.75, 6), -2.25, .875, .1, 0, .3), part(cyl(.5, 1.25, 1.75, 6), 2.25, .875, .1, 0, .8), part(box(1.1, .4, .42), 0, .2, .75), part(cyl(.35, .95, 1.5, 6), -1.5, .75, -1.75, 0, .5), part(cyl(.35, .95, 1.45, 6), 1.5, .725, -1.75), part(cyl(.3, .9, 1.42, 6), 0, .71, -2.1, 0, .9), part(box(3.2, 1.25, 1.5), 0, .625, -1.05)]), 36, [.274, .381, .539]) },
      tech: { top: 3.9, geo: merge([part(box(1.45, 3.4, 1.45), 0, 1.7, 0), part(box(.06, .5, .06), .4, 3.65, .4)]), bands: merge([.9, 1.7, 2.5, 3.15].map(y => part(box(1.5, .07, 1.5), 0, y, 0))) } };

    /* ---------- the city: seeded, so it is the same on every visit ---------- */
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const raw = []; CL.forEach((c, ci) => { for (let i = 0; i < Math.round(small ? (ci > 8 ? 12 : 34) : 64 * c[2]); i++) { const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .7) * 24;
      raw.push({ ci, x: c[0] + Math.cos(a) * r, z: c[1] + Math.sin(a) * r }); } });   // no rows and no columns: every place is free
    const field = raw;
    field.forEach(c => { const r = rnd(); c.ry = Math.floor(rnd() * 4) * Math.PI / 2 + (rnd() - .5) * 1.1;
      if (r < .24) { c.type = 'tech'; c.tech = true; c.s = 1 + rnd() * .35; rnd(); rnd(); }
      else if (r < .42) { c.type = 'office'; c.s = 1; c.h0 = .8 + Math.pow(rnd(), 2.2) * 5; rnd(); }
      else { const S = SECTOR[c.ci]; c.type = S[Math.floor(rnd() * S.length)]; c.s = 1.35 + rnd() * .35; } });
    // the platform: one company in the middle and the others around it at uneven distances, never in rows, so the group looks scattered over the industry. Those that join stand further out: the platform grows to the full width
    let joiner = null; const joiners = [], locked = [], baseN = small ? 5 : 6;
    { const tc = new THREE.PerspectiveCamera(34, 1, 1, 700); frameCam(tc, ...(small ? [390, 844] : [4, 3])); tc.position.set(...END[0]); tc.lookAt(V(END[1])); tc.updateMatrixWorld();
      const rc = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
      // each point: where on the first screen, and the field of the company there (the first is ScaleIQ itself). Together they cover the industry; only oil & gas has two, one here and one that joins
      const PTS = (small ? [[.04, .4], [-.48, .6, 'wind'], [.46, .66, 'solar'], [.64, .33, 'storage'], [-.62, .3, 'grid']] : [[.08, .2], [-.4, .14, 'oil'], [-.3, .48, 'grid'], [.27, .6, 'wind'], [.66, .36, 'hydrogen'], [.42, -.03, 'refining']]).map(([x, y, f]) => ({ x, y, f }));
      const exact = c => { c.x = hit.x; c.z = hit.z; for (let i = field.length - 1; i >= 0; i--) if (field[i] !== c && !field[i].lock && Math.hypot(field[i].x - hit.x, field[i].z - hit.z) < 5) field.splice(i, 1); };   // exactly here, with a little room around it
      PTS.forEach((pt, k) => { rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let best = null, bd = 1e9; field.forEach(c => { if (c.lock) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < bd) { bd = d; best = c; } });
        if (!best.tech) { best.type = 'tech'; best.tech = true; best.s = 1.15; delete best.h0; }
        best.lock = true; best.field = pt.f; exact(best); best.s = small ? 1.3 : 1.45; locked.push(best); });
      // the companies that join during the story, around the platform. The first is the one the magnifier follows
      (small ? [{ x: -.12, y: -.1, f: 'refining' }, { x: .58, y: .0, f: 'hydrogen' }, { x: -.56, y: .1, f: 'nuclear' }] : [{ x: -.64, y: -.16, f: 'oil' }, { x: -.95, y: .19, f: 'emissions' }, { x: .1, y: -.23, f: 'pipe' }, { x: .87, y: .04, f: 'trading' }, { x: 1.0, y: .52, f: 'solar' }, { x: -.7, y: .56, f: 'storage' }]).forEach(pt => {
        rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let nd = 1e9, best = null; field.forEach(c => { if (c.lock || locked.concat(joiners).some(l => Math.hypot(l.x - c.x, l.z - c.z) < 8)) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < nd) { nd = d; best = c; } });
        if (!best) return; exact(best);
        Object.assign(best, { type: 'tech', tech: true, s: small ? 1.25 : 1.4, lock: true, field: pt.f, joins: true, k: joiners.length, gd: 0, lk: 0 }); delete best.h0; joiners.push(best); });
      joiner = joiners[0];
      locked.push(...joiners);
      locked.forEach(c => { const q = new THREE.Vector3(c.x, 2, c.z).project(tc); c.sx = q.x * tc.aspect; c.sy = q.y; });   // where it stands on screen, so the links go to the neighbours the eye sees
      for (let i = field.length - 1; i >= 0; i--) { const c = field[i]; if (!c.lock && locked.some(j => { const dx = c.x - j.x, dz = c.z - j.z; return Math.abs(dx) < 5.6 && dz > -3 && dz < 14; })) field.splice(i, 1); }   // nothing stands in front of them
    }
    // room around each one, and nothing tall between it and the camera
    SITES[small ? 'small' : 'big'].forEach(([type, x, z, s]) => { for (let i = field.length - 1; i >= 0; i--) if (!field[i].lock && (Math.hypot(field[i].x - x, field[i].z - z) < (type === 'dam' ? 4.4 * s : 6) || Math.abs(field[i].x - x + (field[i].z - z) * .45) < (type === 'dam' ? 7 : 5) && field[i].z > z && field[i].z < z + 15)) field.splice(i, 1); field.push({ type, x, z, s, ry: .15, big: true }); });
    // The city ends softly below the menu, with clear ground above it: no building is ever cut by the menu, in any view of the story. And each building has room around it
    let hides, crowds, parts;
    { const EDGE = .72, eyes = [END, KEYS[2].slice(1), LAST[small ? 'small' : 'big']].map(([a, b]) => { const c = new THREE.PerspectiveCamera(34, 1, 1, 700); frameCam(c, ...(small ? [390, 844] : [4, 3])); c.position.set(...a); c.lookAt(V(b)); c.updateMatrixWorld(); return c; }), q = new THREE.Vector3(), room = small ? 3.4 : 3.7,
      // the space each building keeps around it changes slowly from place to place, so some stand in close groups and others alone on open ground (CLOSE and OPEN: the smallest and largest space)
      [CLOSE, OPEN] = small ? [3.4, 8.5] : [3.7, 13], loose = (x, z) => { const n = Math.sin(x * .19 + 1.1 + Math.sin(z * .13) * 1.6) * Math.sin(z * .23 + .6 + Math.sin(x * .11) * 1.5); return CLOSE + (OPEN - CLOSE) * Math.pow((n + 1) / 2, 1.7) + (small ? 0 : Math.max(0, -25 - z) * .04); }, high = (c, roof, max) => eyes.some(e => q.set(c.x, roof, c.z).project(e).y > max);   // EDGE: how high on the screen a roof may reach, from -1 (bottom) to 1 (top)
      const kept = field.filter(c => c.lock || c.big);
      field.forEach((c, i) => { if (c.lock || c.big) return; const soft = (i * .618 % 1) ** 2 * .22, roof = SHAPE[c.type].top * (c.type === 'office' ? c.h0 : c.s);   // soft: the edge is uneven, not a straight line
        const own = loose(c.x, c.z); if (kept.some(k => (k.x - c.x) ** 2 + (k.z - c.z) ** 2 < own * own) || high(c, roof, EDGE - soft)) return; kept.push(c); });
      field.length = 0; field.push(...kept);
      let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      // beside each gold company stand the shapes of its own field: the ones already there take its shape, and where fewer than two are close, more are added at its sides
      const gold = locked.slice(1), far = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2), fits = c => { while (high(c, SHAPE[c.type].top * c.s, EDGE)) if ((c.s -= .1) < .95) return false; return true; };   // fits: a shape close to the menu is made a little smaller, or left out
      gold.forEach(g => { const t = WITH[g.field], site = field.filter(c => c.big && c.type === t).sort((a, b) => far(a, g) - far(b, g))[0];
        if (site) { for (let i = field.length - 1; i >= 0; i--) { const c = field[i]; if (OWN[c.type] && !c.big && far(c, g) < far(site, g) + 1) field.splice(i, 1); } return; }
        for (let i = field.length - 1; i >= 0; i--) { const c = field[i]; if (OWN[c.type] && !c.big && far(c, g) < 11 && gold.every(o => far(c, o) >= far(c, g))) { c.type = t; if (!fits(c)) field.splice(i, 1); } }
        let n = field.filter(c => c.type === t && far(c, g) < 10).length;
        for (let k = 0; k < 90; k++) { if (n >= 2) break; const a = rn() * Math.PI * 2, d = 5.8 + rn() * 4, dx = Math.cos(a) * d, dz = Math.sin(a) * d, c = { type: t, ci: 0, x: g.x + dx, z: g.z + dz, s: 1.5, ry: 0 };
          if (!fits(c) || field.some(o => (o.lock || o.big || OWN[o.type]) && far(o, c) < (o.type === 'dam' ? 4.4 * o.s : o.big ? 7 : room)) || locked.some(o => Math.abs(c.x - o.x) < 5.6 && c.z - o.z > -3 && c.z - o.z < 14)) continue;
          for (let i = field.length - 1; i >= 0; i--) if (!field[i].lock && far(field[i], c) < room) field.splice(i, 1);
          field.push(c); n++; } });
      // then the ground is filled in the same loose and close way, always with the shape that is rarest around that spot (MIX: how common each one is; windmills lead). Close to a gold company only its own shape is added, or a plain company
      const MIX = { wind: 3.4, solar: 1.8, pylon: 1.3, rig: 1.7, tanks: 1.8, refinery: 1.8, tech: 3.2, office: 1.3 };
      crowds = (o, c, space) => { const dx = c.x - o.x, dz = c.z - o.z, d = o.big ? 3.4 * o.s + 1.6 : space; return dx * dx + dz * dz < d * d || o.big && dz > 0 && dz < 13 && Math.abs(dx + dz * .45) < (o.type === 'dam' ? 4.2 : 2.6) * o.s; };   // is this spot too close to that building, or in front of a large one?
      const spot = () => ({ ci: 0, x: -80 + rn() * 175, z: -90 + rn() * 125, ry: Math.floor(rn() * 4) * Math.PI / 2 + (rn() - .5) * 1.1 }), add = (c, k, space) => {
        if (locked.some(o => Math.abs(c.x - o.x) < 5.6 && c.z - o.z > -3 && c.z - o.z < 14) || field.some(o => crowds(o, c, space))) return false;
        const g = gold.find(o => far(o, c) < 14), own = g && WITH[g.field], near = {}; field.forEach(o => { if (far(o, c) < 30) near[o.type] = (near[o.type] || 0) + 1; });
        c.type = Object.keys(MIX).filter(t => !own || t === own || t === 'tech' || t === 'office').sort((a, b) => MIX[b] / ((near[b] || 0) + .5) - MIX[a] / ((near[a] || 0) + .5))[0];
        if (c.type === 'tech') { c.tech = true; c.s = 1 + k * .35; } else if (c.type === 'office') { c.s = 1; c.h0 = 1 + k * 3; } else c.s = 1.4 + k * .3;
        if (c.type === 'office' ? high(c, SHAPE.office.top * c.h0, EDGE) : !fits(c)) return false; field.push(c); return true; };
      for (let i = 0; i < 5000; i++) { const c = spot(); add(c, rn(), loose(c.x, c.z)); }
      // away from the gold companies, a refinery or tanks with no windmill around becomes a windmill, so wind is seen in every part of the city
      field.forEach(c => { if (c.big || c.type !== 'refinery' && c.type !== 'tanks' || gold.some(o => far(o, c) < 9.5) || field.some(o => o.type === 'wind' && far(o, c) < 9)) return; const was = [c.type, c.s]; c.type = 'wind'; c.s = 1.5; if (!fits(c)) [c.type, c.s] = was; });
      // nothing stands between a gold company and the eye: taller shapes are checked further in front of it
      hides = c => { const roof = SHAPE[c.type].top * (c.type === 'office' ? c.h0 : c.s), side = c.type === 'wind' ? 5.6 : 3.6; return !c.lock && !c.big && locked.some(o => { const dz = c.z - o.z; return dz > 0 && dz < roof * 2.1 && Math.abs(c.x - o.x - (END[0][0] - o.x) * dz / (END[0][2] - o.z)) < side; }); };
      for (let i = field.length - 1; i >= 0; i--) if (hides(field[i])) field.splice(i, 1);
      // a few more companies on the open ground of the first screen (extra: how many, how far to the sides, how far down and up, how close), again at random and never in front of a gold company
      // and it never comes between a gold company and the shape of its own field
      parts = c => OWN[c.type] && gold.some(o => c.type !== WITH[o.field] && !field.some(e => e !== c && !e.cut && e.type === WITH[o.field] && far(e, o) < far(c, o)));
      const open = c => Math.min(...field.map(o => far(o, c) - (o.big ? 3 * o.s : 0)));   // how much free ground there is around a spot
      const extra = (n, wide, low, top, close, of = 1) => { let best = null, seen = 0; for (let i = 0; i < 6000 && n; i++) { let c = spot(); q.set(c.x, 0, c.z).project(eyes[0]); if (Math.abs(q.x) > wide || q.y < low || q.y > top(i, n)) continue;
        if (of > 1) { if (!best || open(c) > open(best)) best = c; if (++seen < of) continue; c = best; best = null; seen = 0; }   // of: the emptiest one of so many spots is taken
        if (add(c, rn(), Math.max(room + .6, loose(c.x, c.z) * close))) { if (hides(c) || parts(c)) field.pop(); else n--; } } };
      extra(small ? 5 : 18, small ? .85 : 1.1, -.42, (i, n) => i < 1200 && n > (small ? 2 : 9) ? -.08 : .6, .62);   // the first half goes to the front, where the ground is emptiest
      extra(small ? 3 : 10, small ? .8 : 1.05, small ? -.4 : -.44, () => small ? -.1 : -.12, .5, 7);   // and these all stand at the front, above the headline, where it is emptiest
      field.forEach((c, i) => { if (c.type === 'wind') { c.ry = -.15 + (i * .618 % 1 - .5) * .7; } }); }   // the windmills turn their blades to the viewer
    /* ---------- the words fit the place: a company beside solar panels serves solar power ---------- */
    const words = () => { const sites = field.filter(c => OWN[c.type] && !c.out), used = {}, nearest = c => sites.reduce((a, e) => { const d = (e.x - c.x) ** 2 + (e.z - c.z) ** 2; return d < a[1] ? [e, d] : a; }, [null, 1e9])[0];
      // the gold companies: their fields are chosen above (PTS and the list after it), and each shows the first tag of its field. Where two share a field, the one the magnifier follows has the first tag and the other the second
      [joiner, ...locked.slice(1).filter(c => c !== joiner)].forEach(c => { const n = used[c.field] || 0; used[c.field] = n + 1; c.does = TAGS[c.field][1][n]; });
      field.forEach(c => { if (c.lock) return; c.field = OWN[c.type] || OWN[nearest(c).type];
        const all = TAGS[c.field][1], m = used[c.field] = (used[c.field] || 0) + 1; c.does = all[m % all.length]; }); };
    /* ---------- the radar starts from the ScaleIQ company in the middle of the view. Every company knows its place on the dial (0 to 2 pi, in the order the arm meets it) ---------- */
    const LEAD = .15, TAU = Math.PI * 2, base = locked.filter(c => !c.joins), hub = base[0]; hub.s *= 1.12; hub.does = 'SCALEIQ';   // ScaleIQ itself: the same as the others, only a little taller, with a second thin ring on the ground, and its one tag is its name, set like the logo (.me in hero.css)
    const bearing = c => (Math.atan2(c.x - hub.x, hub.z - c.z) + TAU) % TAU, dial0 = (bearing(joiner) + .3) % TAU;   // it starts right after the company under the magnifier and reaches it last: first the scan and its message, then the result
    let nTech = 0; field.forEach(c => { c.dial = (bearing(c) - dial0 + TAU) % TAU; c.keep = !!c.lock || !!c.tech && ++nTech % 3 !== 0; });   // round 1 keeps some, never all
    /* ---------- meshes: one instanced mesh per shape; technology towers also get their data bands ---------- */
    const mat = new THREE.MeshStandardMaterial({ roughness: .5, metalness: .05 }), damMat = new THREE.MeshStandardMaterial({ roughness: .5, metalness: .05, vertexColors: true }), glassMat = new THREE.MeshStandardMaterial({ roughness: .22, metalness: .35 }), bandMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color(), white = new THREE.Color(0xFFFFFF), IM = {};
    let BANDS; const city = field.filter(c => !c.lock);
    const stand = c => { if (c.out) M.makeScale(0, 0, 0); else { Q.setFromAxisAngle(UP, c.ry); M.compose(P3.set(c.x, 0, c.z), Q, S3.set(c.s, c.type === 'office' ? c.h0 : c.s, c.s)); }
      IM[c.type].setMatrixAt(c.i, M); IM[c.type].instanceMatrix.needsUpdate = true; if (c.type === 'tech') { BANDS.setMatrixAt(c.i, M); BANDS.instanceMatrix.needsUpdate = true; } };
    Object.keys(SHAPE).forEach(t => { const list = city.filter(c => c.type === t); if (!list.length) return;
      const mk = (g, m) => { const x = new THREE.InstancedMesh(g, m, list.length); x.frustumCulled = false; scene.add(x); return x; }, m = IM[t] = mk(SHAPE[t].geo, t === 'tech' ? glassMat : t === 'dam' ? damMat : mat); m.castShadow = m.receiveShadow = true;
      if (t === 'tech') BANDS = mk(SHAPE.tech.bands, bandMat);
      SHAPE[t].geo.computeBoundingBox(); const bb = SHAPE[t].geo.boundingBox;
      list.forEach((c, i) => { c.i = i; const hy = t === 'office' ? c.h0 : c.s; c.h = SHAPE[t].top * hy; const ex = Math.max(-bb.min.x, bb.max.x), ez = Math.max(-bb.min.z, bb.max.z), co = Math.abs(Math.cos(c.ry)), si = Math.abs(Math.sin(c.ry)); c.r = c.s * Math.max(ex * co + ez * si, ex * si + ez * co); stand(c); m.setColorAt(i, white); if (t === 'tech') BANDS.setColorAt(i, white); }); });
    // colour states, all from the brand palette: porcelain, steel, slate, navy, gold
    const COL = Object.fromEntries(Object.entries({ office: 0xE3EAF2, inst: 0xF4F7FA, glass: 0xEDF2F8, rest: 0xDCE4ED, found: 0x3F5F88,
      band0: 0x8FA6C2, bandFound: 0xB9CDE6, bandPot: 0xD8B25A, scan: 0xF0D594, gold: 0xD8B25A }).map(([k, v]) => [k, new THREE.Color(v)]));
    // the chosen companies have their own meshes, so each can change colour as a scan passes it
    const ringG = new THREE.RingGeometry(2.1, 2.4, 48), hubRingG = merge([part(new THREE.RingGeometry(2.1, 2.4, 48), 0, 0, 0), part(new THREE.RingGeometry(2.9, 3.02, 48), 0, 0, 0)]);
    locked.forEach(c => { c.h = SHAPE.tech.top * c.s;
      c.bm = new THREE.MeshStandardMaterial({ color: 0xEDF2F8, metalness: .1, roughness: .45, emissive: 0xD8B25A, emissiveIntensity: 0, fog: false }); c.bandM = new THREE.MeshBasicMaterial({ color: 0x8FA6C2, fog: false });
      const g = new THREE.Group(), body = new THREE.Mesh(SHAPE.tech.geo, c.bm); body.castShadow = true; c.g = g; g.add(body, new THREE.Mesh(SHAPE.tech.bands, c.bandM)); g.position.set(c.x, 0, c.z); g.rotation.y = c.ry; g.scale.setScalar(c.s); scene.add(g);
      c.ringM = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0, depthWrite: false }); const ring = new THREE.Mesh(c === hub ? hubRingG : ringG, c.ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, .06, c.z); scene.add(ring); c.ring = ring; });
    // the platform's links, all at roof height: a straight line from ScaleIQ to every company (its spokes), and a thin line around the whole group (its rim)
    const rodGeo = cyl(1, 1, 1, 8), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), DV = new THREE.Vector3();
    const rod = (m, a, b, r) => { DV.subVectors(b, a); const L = DV.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, DV.normalize()); m.scale.set(r, L, r); };
    const glMat = new THREE.MeshBasicMaterial({ color: 0xD8B25A }), others = locked.filter(c => c !== hub), away = c => Math.hypot(c.x - hub.x, c.z - hub.z), most = Math.max(...others.map(away));
    // rim: the outermost companies in order round the group, so its line never cuts through the middle
    const rim = (() => { const side = (o, a, b) => (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x), half = list => { const h = []; list.forEach(c => { while (h.length > 1 && side(h[h.length - 2], h[h.length - 1], c) <= 0) h.pop(); h.push(c); }); h.pop(); return h; }, list = others.slice().sort((a, b) => a.x - b.x || a.z - b.z); return [...half(list), ...half(list.slice().reverse())]; })();
    // from, to: when each one is drawn. The spokes leave ScaleIQ together and the nearest company is reached first; then the rim closes
    const GL = [...others.map(c => ({ a: hub, b: c, from: .08, to: .3 + .4 * away(c) / most, r: small ? .17 : .24 })), ...rim.map((c, i) => ({ a: c, b: rim[(i + 1) % rim.length], from: .68, to: 1, r: small ? .08 : .11 }))];
    GL.forEach(g => { g.m = new THREE.Mesh(rodGeo, glMat); g.m.visible = false; scene.add(g.m); });
    // the radar: one arm of light with a soft trail, turning once around the platform in each round. Both fade towards the edge; two faint rings give it its scale
    const RAD_R = 125, radar = new THREE.Group(); radar.position.set(hub.x, 0, hub.z); scene.add(radar);
    const gm = p => new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false, ...p }), flat = (g, m, y) => { const x = new THREE.Mesh(g, m); x.rotation.x = -Math.PI / 2; x.position.y = y; return x; }, GOLD = al => `rgba(216,178,90,${al.toFixed(3)})`, TS = small ? 1024 : 2048;
    const rangeM = gm({ color: 0xD8B25A }), armM = gm({ map: tex(4, 256, x => { const g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, GOLD(1)); g.addColorStop(.6, GOLD(1)); g.addColorStop(1, GOLD(0)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); }) }), trailM = gm({ map: tex(TS, TS, (x, w) => { const r = w / 2, N = 220, len = 1.15; x.translate(r, r);
      for (let i = 0; i < N; i++) { const a = -Math.PI / 2 - len * (i + 1) / N; x.fillStyle = GOLD(.8 * Math.pow(1 - i / N, 1.7)); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a, a + len / N + .0015); x.fill(); }
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#000'); g.addColorStop(.55, '#000'); g.addColorStop(.98, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(-r, -r, w, w); }) });
    [30, 60].forEach(r => radar.add(flat(new THREE.RingGeometry(r - .14, r + .14, 160), rangeM, .055)));
    const sweep = new THREE.Group(); radar.add(sweep); const arm = flat(new THREE.PlaneGeometry(1.1, RAD_R), armM, .07); arm.position.z = -RAD_R / 2; sweep.add(flat(new THREE.PlaneGeometry(RAD_R * 2, RAD_R * 2), trailM, .05), arm);
    // the trail is a touch paler while the arm points at the headline; all the way round it stays easy to see
    const turnRadar = (a, k) => { radar.visible = k > .001; sweep.rotation.y = -(dial0 + a); rangeM.opacity = .45 * k; armM.opacity = k; trailM.opacity = k * (1 - .15 * Math.pow(.5 - .5 * Math.cos(dial0 + a), 2)); };

    /* ---------- the label: up to three tags, one under the other, each added as the story reaches it ---------- */
    const thirdOf = c => c.lock && !c.joins || c.joins && c.lk > .85 ? THIRD.part : c.joins && passed(c, 1) > .06 ? THIRD.joining : '';   // for a company that joins it comes as the second scan touches it: it is that scan's result
    // look: the newest result has the gold outline. After the first scan that is the core technology; once the second scan starts it turns quiet, and then the third tag is the new result
    const label = (e, c, base) => { const third = thirdOf(c), res = !(c.lock && !c.joins) && c.keep && passed(c, 0) > .06, look = !res ? '' : third ? 'res2' : st.arm[1] > -LEAD ? 'res old' : 'res', words = c === hub ? [hub.does, '', ''] : [FIRST + TAGS[c.field][0], res || third ? CORE + c.does : '', third], key = words.join('|') + look; if (e.dataset.k === key) return false;
      e.dataset.k = key; e.className = base; e.classList.toggle('me', c === hub); if (look) e.classList.add(...look.split(' ')); [...e.children].forEach((x, i) => { x.textContent = words[i]; }); return true; };
    // the scan's own message, on the radar arm. It is no company tag: larger, in two lines, with the arm's gold outline
    const say = document.createElement('div'); say.className = 'hv-say'; say.innerHTML = '<b></b><small></small>'; if (!still) (o.notes || o.hud).appendChild(say); let sayOn = 0, sayA = 0;
    const sayText = k => { if (say.dataset.k === String(k)) return; say.dataset.k = k; say.querySelector('b').textContent = SAY[k][0]; say.querySelector('small').textContent = SAY[k][1]; };
    // It rides round with the arm on one smooth line and never changes side. The line is chosen once for each turn (planSay): it swings gently in or out so that it never meets the magnifier and covers the gold companies as little as possible. way2: its distance from the centre at SN angles of the turn. On phones there is no such room, so it stands still in the free space under the company's tags
    const saySize = [[0, 0], [0, 0]], SN = 60, way2 = [Array(SN).fill(30), Array(SN).fill(30)], clearOf = [[0, TAU], [0, TAU]], planCam = cam.clone(), ringAt = (way, a) => { const x = cl(a / TAU) * (SN - 1), i = Math.min(SN - 2, Math.floor(x)); return lerp(way[i], way[i + 1], x - i); };
    const sayPlace = (r, a, w, h, c) => { if (small) { v.set(joiner.x, 0, joiner.z + 2.6).project(c); const y = Math.min(copyY - h - 14, (1 - v.y) / 2 * H + 78); return [(W - w) / 2, y, (W + w) / 2, y + h, 0]; }
      const t = dial0 + a; v.set(hub.x + Math.sin(t) * r, 0, hub.z - Math.cos(t) * r).project(c);
      const x0 = (v.x + 1) / 2 * W - w / 2, y0 = (1 - v.y) / 2 * H - h / 2, x = Math.min(W - w - 12, Math.max(12, x0)), y = Math.min(copyY - h - 14, Math.max(TOP + 4, y0)); return [x, y, x + w, y + h, Math.abs(x - x0) + Math.abs(y - y0)]; };
    const boxOf = (c, cm) => { v.set(c.x, c.h, c.z).project(cm); const x = (v.x + 1) / 2 * W, y0 = (1 - v.y) / 2 * H; v.set(c.x, 0, c.z).project(cm); const y1 = (1 - v.y) / 2 * H, half = c.s * (y1 - y0) / c.h * .85; return [x - half, y0, x + half, y1 + 4]; };
    // In round 1 the magnifier follows the arm: from its own company to a few companies the arm has just passed, each of another field, and back to its own company well before the arm gets there.
    // Each leg (LEGS) starts at one angle of the arm (a0) and is over well before another (a1). STOP_AT: where on the turn to look for a stop, from 0 to 1. The rest is in radians of the turn.
    // AFTER: how far the arm is past a stop when the magnifier has arrived, TRIP: the length of a leg (PACE: the pairs to try, the first is the one we like best), STAY: the least time at a stop, EARLY: how long before the arm it is back. Phones have only the tags, which change at once
    const STOP_AT = small ? [.1, .4, .7] : [.14, .42], PACE = small ? [[.12, 0]] : [[.6, 1], [.6, .8], [.6, 1.25], [.8, 1], [.8, .8], [.45, 1], [.45, .8], [1, 1], [1, .8], [1.2, .8]], [AFTER, TRIP] = PACE[0], STAY = small ? .8 : .55, EARLY = small ? .2 : 1; let STOPS = [], LEGS = [];
    const planLegs = (AFTER = PACE[0][0], TRIP = PACE[0][1]) => { let from = joiner, free = 0; LEGS = [...STOPS, joiner].map(to => { const a1 = to === joiner ? Math.max(to.dial - EARLY, Math.min(to.dial - .65, free + TRIP * .7)) : Math.max(to.dial + AFTER, free + TRIP * .6), a0 = Math.max(free, a1 - TRIP), leg = { from, to, a0, a1 }; from = to; free = a1 + STAY; return leg; }); };
    // where it is while the arm is at angle a: at a company (c), or on its way (t, from 0 to 1)
    const legAt = a => { let c = joiner; for (const g of LEGS) { if (a < g.a0) break; if (a < g.a1) return { ...g, t: ease((a - g.a0) / (g.a1 - g.a0)) }; c = g.to; } return { c }; };
    const storyOf = p => p < T.one[0] || p > T.one[1] ? { c: joiner } : legAt(armAt(p, T.one));
    const lensBoxes = (c, cm, side = c.side) => { const [x0, y0, x1, y1] = boxOf(c, cm), x = inX((x0 + x1) / 2), y = winY((y0 + y1) / 2), m = Math.min(copyY - 14, Math.max(TOP + 14, (y0 + y1) / 2)), L = LS / 2; return [[x - L - 8, y - L - 8, x + L + 8, y + L + 8], side === 'l' ? [x - L - 280, m - 32, x - L, m + 32] : [x + L, m - 32, x + L + 280, m + 32]]; };
    const lensNow = (g, cm) => { if (g.c) return lensBoxes(g.c, cm); const [a, b] = [g.from, g.to].map(c => lensBoxes(c, cm)[0]); return [a.map((n, i) => lerp(n, b[i], g.t)), ...lensBoxes(g.to, cm)]; };   // on a slow scroll it has long arrived, on a quick one it is still on its way
    const pickStops = () => { STOPS = []; const seen = new Set([joiner.field]), c = cam.clone(), base = locked.filter(g => !g.joins), hit = (b, u) => Math.max(0, Math.min(b[2], u[2]) - Math.max(b[0], u[0])) * Math.max(0, Math.min(b[3], u[3]) - Math.max(b[1], u[1])); camAt((T.one[0] + T.one[1]) / 2, c); const gold = base.map(g => boxOf(g, c)), own = boxOf(joiner, c), tall = own[3] - own[1];   // tall: a company far away is small, so a near one is preferred
      STOP_AT.forEach(f => { let best = null, least = 1e12;
        field.forEach(q => { const off = Math.abs(q.dial / TAU - f); if (q.out || !(q.keep || small && q.tech) || q === joiner || q.lock && !q.joins || seen.has(q.field) || off > (small ? .19 : .13) || STOPS.some(s => q.dial < s.dial + STAY + TRIP) || q.dial + AFTER + STAY + TRIP * .7 > joiner.dial - EARLY) return; const [x0, y0, x1, y1] = boxOf(q, c), y = (y0 + y1) / 2; if (y0 < (small ? 164 : TOP + 4) || !clear(y)) return;
          for (const side of small ? ['r'] : ['l', 'r']) { const bs = lensBoxes(q, c, side); if (!small && (bs[1][0] < 8 || bs[1][2] > W - 8)) continue; const n = off * 9000 + Math.max(0, 1 - (y1 - y0) / tall) * 6000 + (small ? 0 : bs.reduce((m, b) => m + gold.reduce((k, u) => k + hit(b, u), 0), 0) + Math.abs(inX((x0 + x1) / 2) - (x0 + x1) / 2) * 60); if (n < least) { least = n; best = q; best.side = side; } } });
        if (best) { best.keep = true; STOPS.push(best); seen.add(best.field); } }); planLegs(); };
    const planSay = () => { pickStops(); const was = say.dataset.k; if (small) { [0, 1].forEach(k => { sayText(k); saySize[k] = [say.offsetWidth, say.offsetHeight]; }); if (was) sayText(was); return; } [T.one, T.two].forEach((t, k) => { sayText(k); const w = say.offsetWidth, h = say.offsetHeight; saySize[k] = [w, h]; const over = (b, u, g) => { const ox = Math.min(b[2], u[2]) - Math.max(b[0], u[0]) + g, oy = Math.min(b[3], u[3]) - Math.max(b[1], u[1]) + g; return ox > 0 && oy > 0 ? Math.min(ox, oy) : 0; };
        const stops = Array.from({ length: SN }, (_, i) => { const a = TAU * i / (SN - 1), c = cam.clone(); camAt(t[0] + (a + LEAD) / (FULL + LEAD) * (t[1] - t[0]), c); const at = k ? { c: joiner } : legAt(a), [x0, , x1] = boxOf(joiner, c); joiner.side = (x0 + x1) / 2 > LS / 2 + 280 ? 'l' : 'r';
          return { a, c, home: at.c === joiner, gold: locked.filter(g => g !== joiner && (!g.joins || k)).map(g => boxOf(g, c)), lens: lensNow(at, c), hub: joiner.side }; });
        // the cheapest line through all the angles, step by step: what it covers at each distance, plus a little for every change of distance. In round 1 the magnifier's own timing gives way too (PACE), until the two never meet
        const RS = Array.from({ length: 27 }, (_, i) => 12 + i * 3), spots = stops.map(q => RS.map(r => { const b = sayPlace(r, q.a, w, h, q.c); let n = b[4] * 3 + Math.abs(r - 34) * .3; for (const u of q.gold) n += over(b, u, 4) * 1.5; return { b, n }; }));
        const line = () => { const cost = stops.map((q, i) => spots[i].map(({ b, n }) => { for (const u of q.lens) { const m = over(b, u, 14); if (m) n += 600 + m * 20; } return n; }));
          const sum = [cost[0]], from = [[]]; for (let i = 1; i < SN; i++) { sum.push([]); from.push([]); RS.forEach((_, j) => { let n = 1e12, at = j; for (let m = Math.max(0, j - 2); m <= Math.min(RS.length - 1, j + 2); m++) { const x = sum[i - 1][m] + (m - j) ** 2 * 40; if (x < n) { n = x; at = m; } } sum[i][j] = n + cost[i][j]; from[i][j] = at; }); }
          const least = Math.min(...sum[SN - 1]); let at = sum[SN - 1].indexOf(least), way = []; for (let i = SN - 1; i >= 0; i--) { way[i] = RS[at]; at = from[i][at]; }
          for (let n = 0; n < 8; n++) way = way.map((r, i) => (way[Math.max(0, i - 1)] + 2 * r + way[Math.min(SN - 1, i + 1)]) / 4); return { least, way }; };
        const aim = pace => { planLegs(...pace); stops.forEach(q => { joiner.side = q.hub; const at = legAt(q.a); q.home = at.c === joiner; q.lens = lensNow(at, q.c); }); };
        if (k) way2[k] = line().way; else { let best = null; PACE.forEach((pace, i) => { aim(pace); const x = line(); x.least += i * 40; if (!best || x.least < best.least) best = { ...x, pace }; }); aim(best.pace); way2[k] = best.way; }
        // it shows only on the part of the ring that is clear of the magnifier's own company and its tags: it comes in after them and leaves before them, once each
        const free = stops.map(q => { const b = sayPlace(ringAt(way2[k], q.a), q.a, w, h, q.c); return !q.home || !q.lens.some(u => over(b, u, 6)); }), mid = free.length >> 1; let i = mid, j = mid; while (i > 0 && free[i - 1]) i--; while (j < free.length - 1 && free[j + 1]) j++; clearOf[k] = [stops[i].a, stops[j].a]; }); if (was) sayText(was); };
    const sayAt = () => { const [from, to] = small ? [-1, TAU + 1] : clearOf[st.round]; sayOn = st.k * cl(Math.min((st.a - from) / .16, (to - st.a) / .16)); if (sayOn) sayText(st.round); };
    const sayStep = (hit, dt) => { if (!sayOn) { say.style.opacity = sayA = 0; return; }
      const sayBox = sayPlace(ringAt(way2[st.round], st.a), st.a, ...saySize[st.round], cam); sayA += ((hit(sayBox, 0) ? 0 : 1) - sayA) * (1 - Math.exp(-dt * 12));   // only if the visitor moves the magnifier over it, it makes room
      say.style.transform = `translate(${sayBox[0].toFixed(1)}px, ${sayBox[1].toFixed(1)}px)`; say.style.opacity = (sayOn * sayA).toFixed(2); };
    // the scan's line steps aside while the magnifier or its label would cover them
    const stepAside = dt => { let bs = []; if (note) { if (note.style.opacity !== '0') { const r = canvas.getBoundingClientRect(), q = note.getBoundingClientRect(); bs = [[q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]]; } }
      else if (lensOn && lensShown && cur) { const x = cur[0], y = winY(cur[1]), L = LS / 2; bs = [[x - L, y - L, x + L, y + L]]; if (tagOn) { const n = [...o.tag.children].filter(e => e.textContent).length * 15.5; bs.push(o.tag.lft ? [x - L - 18 - tagW, y - n, x - L, y + n] : [x + L, y - n, x + L + 18 + tagW, y + n]); } }
      const hit = (a, g) => bs.some(b => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g);
      sayStep(hit, dt); };
    const note = small && !still ? document.createElement('div') : null; if (note) { note.className = 'hv-note'; note.innerHTML = '<b></b><span></span><small></small>'; (o.notes || o.hud).appendChild(note); }
    // phones have no magnifier: on the first screen the label itself visits the platform's companies, one after the other, and in round 1 it stops where the magnifier would
    let noteT = 0; const VISIT = 3400;
    const noteAt = (p, now) => { if (!noteT) noteT = now + 900; const t = now - noteT, i = Math.max(0, Math.floor(t / VISIT)), k = t < 0 ? 0 : t % VISIT;
      const c = p < T.follow ? REST[i % REST.length] : storyOf(p).c, under = c === joiner, turn = armAt(p, T.one), gap = cl(Math.abs(p - T.follow) / .03) * (p < T.follow ? cl(k / 350) * cl((VISIT - k) / 350) : LEGS.reduce((n, g) => Math.min(n, cl((Math.abs(turn - g.a1) - .02) / .12)), 1)); label(note, c, 'hv-note'); note.classList.toggle('low', under); v.set(c.x, under ? 0 : c.h + 1.2, under ? c.z + 2.6 : c.z).project(cam);
      const hw = note.offsetWidth / 2 + 10, x = Math.min(W - hw, Math.max(hw, (v.x + 1) / 2 * W)), y = Math.max(note.offsetHeight + 96, (1 - v.y) / 2 * H + (under ? note.offsetHeight + 12 : 0)); note.style.opacity = (gap * (1 - ease(span(p, T.clear)))).toFixed(3); note.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; };

    /* ---------- soft focus: at the start and the end the city pales a little and goes slightly soft, so the platform and its links stand out ---------- */
    const PALE = new THREE.Color(0xE9EEF4), LS = 168, ZOOM = 1.5;   // LS: the magnifier's size in pixels. ZOOM: how many times larger it shows things
    // The platform and its links are also on layer 1 and are drawn a second time, sharp, on a transparent canvas laid over the city.
    // The magnifier has a small canvas of its own, as large as its window, so moving it costs very little
    let R2 = null, cv2 = null, R3 = null, cv3 = null, focus = 0, blur = 0, shade3 = true;
    try { cv2 = document.createElement('canvas'); cv2.className = 'hv-cv2'; canvas.after(cv2); R2 = new THREE.WebGLRenderer({ canvas: cv2, antialias: true, alpha: true }); R2.setPixelRatio(FULL_R); R2.setClearColor(0x000000, 0); } catch (e) { R2 = null; if (cv2) cv2.remove(); cv2 = null; }
    if (!small && !still) try { cv3 = document.createElement('canvas'); cv3.className = 'hv-cv3'; o.lens.prepend(cv3); R3 = new THREE.WebGLRenderer({ canvas: cv3, antialias: true }); R3.setPixelRatio(FULL_R); R3.setSize(LS, LS, false); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; R3.shadowMap.autoUpdate = false; } catch (e) { R3 = null; if (cv3) cv3.remove(); cv3 = null; }
    { const fm = new Set([...locked.filter(c => !c.joins).flatMap(c => [c.bm, c.bandM, c.ringM]), glMat]); scene.traverse(x => { if (x.isLight || (x.material && fm.has(x.material))) x.layers.enable(1); }); }

    /* ---------- the scroll story ---------- */
    const KV = [...KEYS, [.97, ...LAST[small ? 'small' : 'big']], [1, ...LAST[small ? 'small' : 'big']]].map(k => [k[0], V(k[1]), V(k[2])]), look = new THREE.Vector3(), v = new THREE.Vector3(); const wide = KV[3].slice(1).map(v => v.clone()), closer = LAST[small ? 'small' : 'big'].map(V); let st = { arm: [-1, -1], a: 0, k: 0, round: 0 }, lensShown = false, copyY = H; const lensOn = !small && !still && !!R3;
    const camAt = (p, c = cam) => { let i = 0; while (i < KV.length - 2 && p > KV[i + 1][0]) i++; const t = ease((p - KV[i][0]) / (KV[i + 1][0] - KV[i][0]));
      c.position.lerpVectors(KV[i][1], KV[i + 1][1], t); look.lerpVectors(KV[i][2], KV[i + 1][2], t); c.lookAt(look); c.updateMatrixWorld(); };
    // how far the arm is past a company, in radians, in round 0 or 1. Below 0: not there yet
    const FULL = TAU + .45, passed = (c, round) => st.arm[round] - c.dial, armAt = (p, t) => lerp(-LEAD, FULL, (p - t[0]) / (t[1] - t[0])), touch = (c, t) => t[0] + (c.dial + LEAD) / (FULL + LEAD) * (t[1] - t[0]);
    const flash = (X, b, s) => { if (s > 0 && s < 1 && b > -.05 && b < .4) X.lerp(COL.scan, .95 * (b < 0 ? 1 + b / .05 : 1 - b / .4)); };   // a blip: bright as the arm touches it, then it fades
    // the links of the platform at a point of the story: none before the second scan is over
    let linksAt = -1, apart = false; const A4 = new THREE.Vector3(); lensCam.layers.enable(1);
    // ScaleIQ grows a little as its lines start (HUB_UP), so it leads the group in the last view
    const HUB_UP = .3, hubH = hub.h, setLinks = k => { if (k === linksAt) return; linksAt = k; const up = 1 + HUB_UP * ease(cl(k / .3)); hub.g.scale.setScalar(hub.s * up); hub.h = hubH * up;
      GL.forEach(({ a, b, m, from, to, r }) => { const e = ease(cl((k - from) / (to - from))); m.visible = e > .01; if (!m.visible) return; A3.set(a.x, a.h + .15, a.z); A4.set(b.x, b.h + .15, b.z); B3.lerpVectors(A3, A4, e); rod(m, A3, B3, r); }); };
    // in the last view the platform is drawn on the sharp canvas only, so no soft copy of it shows around its edges. Its rings and shadows stay with the city
    const setApart = on => { if (!R2 || on === apart) return; apart = on; [...locked.flatMap(c => [...c.g.children]), ...GL.map(g => g.m)].forEach(m => on ? m.layers.disable(0) : m.layers.enable(0)); locked.forEach(c => on ? c.ring.layers.disable(1) : c.ring.layers.enable(1)); };
    const span = (p, [a, b]) => cl((p - a) / (b - a));
    function update(p, now) {
      const s1 = span(p, T.one), s2 = span(p, T.two), round = p < (T.one[1] + T.two[0]) / 2 ? 0 : 1, sr = round ? s2 : s1;
      st = { arm: [s1 <= 0 ? -1 : armAt(Math.min(p, T.one[1]), T.one), s2 <= 0 ? -1 : armAt(Math.min(p, T.two[1]), T.two)], round, k: 0 }; st.a = Math.max(-LEAD, st.arm[round]); st.k = sr > 0 && sr < 1 ? cl(Math.min((st.a + LEAD) / .2, (TAU + .2 - st.a) / .3)) : 0;   // it fades as the turn is complete, so one turn is all there is to see
      // a company of round 2 turns gold when the arm touches it. The links come later, all at once
      joiners.forEach(c => { const at = touch(c, T.two); c.gd = ease(span(p, [at, at + .025])); c.lk = ease(span(p, T.join)); });
      focus = 1 - ease(span(p, T.sharp)) + ease(span(p, T.soft)); blur = BLUR[0] * (1 - ease(span(p, T.sharp))) + BLUR[1] * ease(span(p, T.soft)); const pale = .5 * focus; camAt(p);
      city.forEach(c => { const b1 = passed(c, 0), b2 = passed(c, 1), t1 = ease(b1 / .2), on = c.keep ? t1 : 0, pl = pale * (1 - .8 * on);   // on: navy since round 1, and it stays so, also when the city softens at the end
        C.copy(c.tech ? COL.glass : c.type === 'office' ? COL.office : COL.inst).lerp(COL.rest, t1); if (on) C.lerp(COL.found, on);
        flash(C, b1, s1); if (c.keep) flash(C, b2, s2); if (pl) C.lerp(PALE, pl); IM[c.type].setColorAt(c.i, C);
        if (c.tech) { C.copy(COL.band0).lerp(COL.bandFound, on); if (pl) C.lerp(PALE, pl); BANDS.setColorAt(c.i, C); } });
      Object.values(IM).forEach(m => { m.instanceColor.needsUpdate = true; }); if (BANDS) BANDS.instanceColor.needsUpdate = true;
      turnRadar(st.a, st.k); if (!still) sayAt();
      locked.forEach(c => { const g = c.joins ? c.gd : 1, tA = ease(passed(c, 0) / .2);
        C.copy(COL.glass).lerp(COL.found, c.joins ? tA : 1); if (c.joins) { flash(C, passed(c, 0), s1); C.lerp(PALE, pale * (1 - g)); }
        c.bm.color.copy(C).lerp(COL.gold, g); c.bm.emissiveIntensity = .28 * g; if (c.joins) { c.bm.metalness = lerp(.35, .1, g); c.bm.roughness = lerp(.22, .45, g); } C.copy(COL.band0).lerp(COL.bandFound, c.joins ? tA : 1); if (c.joins) C.lerp(PALE, pale * (1 - g)); c.bandM.color.copy(C).lerp(COL.scan, g); c.ringM.opacity = .9 * g; });
      // once it is gold, the new company is drawn sharp with the rest of the platform
      joiners.forEach(c => { const sharp = c.gd > .02; if (c.sharp !== sharp) { c.sharp = sharp; [...c.g.children, c.ring].forEach(m => sharp ? m.layers.enable(1) : m.layers.disable(1)); } });
      setLinks(span(p, T.join)); setApart(ease(span(p, T.soft)) > .02);
    }

    /* ---------- the magnifier ---------- */
    const pos = c => v.set(c.x, c.h * .5, c.z), scr = c => { pos(c).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    let mx = null, my = null, lastMove = -1e9, cur = null, vx = 0, vy = 0, tagW = 0, tagOn = null, tourI = 0, restT = 0, wasMouse = false, onC = null, onAt = null;
    const move = e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; lastMove = performance.now(); }, leave = () => { lastMove = -1e9; };
    // left alone, the magnifier drifts from one company of the platform to the next (REST, in the order of a walk)
    const onScreen = [...locked].filter(c => !c.joins), REST = [], TOP = 84;
    const clear = y => y > TOP + 14 && y < copyY - 14;   // between the menu and the text
    const inX = x => Math.min(W - LS / 2 - 12, Math.max(LS / 2 + 12, x)), inY = y => Math.min(copyY - 14, Math.max(TOP + 14, y)), winY = y => Math.min(copyY - LS / 2 - 10, Math.max(TOP + LS / 2, y));   // winY: for a company close to the menu or the headline the window stays between them, and still shows that company in its middle
    const tan = Math.tan, RAD = Math.PI / 180, lensFov = z => 2 * Math.atan(LS / H * tan(cam.fov * RAD / 2) / z) / RAD;   // z = how many times larger than the city around it, on any screen
    const DWELL = 2800, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    // who leads: the mouse while it moves (once it stops, the magnifier settles on the nearest company, so it never rests on empty ground), then the story, then the slow walk.
    // Gives the company, where to go, the top speed in pixels a second and how eagerly it slows down
    const lead = now => {
      const mouse = now - lastMove < 2600 && mx !== null && my > TOP - 10 && my < copyY;
      if (mouse) { wasMouse = true; let best = null, settled = now - lastMove > 160, bd = (settled ? 420 : 60) ** 2;
        field.forEach(c => { if (c.out) return; const [x, y] = scr(c), d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd && clear(y)) { bd = d; best = c; } });
        return { c: best, at: best && settled ? scr(best) : [inX(mx), inY(my)], top: 2600, gain: 8 }; }
      const walk = p < T.follow, WAY = REST;
      if (!walk) { restT = now; wasMouse = false; const g = storyOf(p), c = g.c || g.to; return { c, at: scr(c), ride: true }; }
      if (wasMouse && cur) { wasMouse = false; tourI = WAY.reduce((m, c, i) => far(scr(c), cur) < far(scr(WAY[m]), cur) ? i : m, 0); restT = now; }   // after the mouse, it carries on from the nearest company
      const c = WAY[tourI % WAY.length], at = scr(c); if (cur && far(cur, at) > 6) restT = now; else if (now - restT > DWELL) { restT = now; tourI = (tourI + 1) % WAY.length; }
      return { c, at, top: 520, gain: 3.4 }; };   // a quick, soft move, then a rest on the company: it spends its time on companies, not between them
    const eye = new THREE.Vector3();
    // ride: in the story it goes to its next company in one soft move of its own, however the visitor scrolls: it never stops halfway and never jerks with the wheel. GLIDE: how long that takes, in seconds (about a third of the whole move)
    const GLIDE = .36, soft = (from, to, v, dt) => { const w = 2 / GLIDE, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = from - to, t = (v + w * d) * dt; return [to + (d + t) * e, (v - w * t) * e]; };
    const lensAt = (now, dt) => { const { c, at, top, gain, ride } = lead(now), used = now - lastMove < 2600;
      const show = p < T.clear[0] || used; if (show !== lensShown) { if (show && used && mx !== null) cur = null; lensShown = show; o.lens.style.opacity = show ? 1 : 0; }   // the last view belongs to the group: the magnifier comes back only where the visitor points
      if (!cur) { cur = [inX(at[0]), inY(at[1])]; vx = vy = 0; }   // it starts on the company in the middle, with its tags
      else if (c && c === onC && onAt) { cur[0] += at[0] - onAt[0]; cur[1] += at[1] - onAt[1]; if (wasMouse && now - lastMove <= 160) { cur[0] -= at[0] - onAt[0]; cur[1] -= at[1] - onAt[1]; } }   // when the camera moves, it stays with its company
      onC = c; onAt = at;
      if (ride) { const x = soft(cur[0], at[0], vx, dt), y = soft(cur[1], at[1], vy, dt); cur = [x[0], y[0]]; vx = x[1]; vy = y[1]; }
      else { const d = far(at, cur), sp = Math.min(top, d * gain), a = 1 - Math.exp(-dt * (wasMouse ? 22 : 4)); vx += ((d ? (at[0] - cur[0]) / d : 0) * sp - vx) * a; vy += ((d ? (at[1] - cur[1]) / d : 0) * sp - vy) * a;
      cur[0] += vx * dt; cur[1] += vy * dt; }
      // the label comes only when the magnifier has reached a company, and goes as it leaves
      const tag = o.tag, dc = c ? far(scr(c), cur) : 1e9, quiet = !lensShown, on = c && !quiet && dc < (tagOn === c ? 48 : 26) && Math.hypot(vx, vy) < 220;
      if (on) { const fresh = tagOn !== c; if (fresh) tag.dataset.k = '';
        if (fresh) tag.replaceChildren(...['b', 'span', 'small'].map(n => document.createElement(n)));   // new tags at every stop, so the result is drawn anew
        if (label(tag, c, 'hv-tag hv-note in')) tagW = c === hub ? 150 : Math.max(...[...tag.children].map(x => x.textContent.length)) * 6.4 + 22;   // worked out from the text: asking the page to measure it would hold up the picture just as the magnifier arrives
        if (fresh) tag.lft = !wasMouse && STOPS.includes(c) && p >= T.follow ? c.side === 'l' : cur[0] > W - LS / 2 - tagW - 40 || (c.lock && cur[0] < W * .45 && cur[0] > LS / 2 + tagW + 26);   // near the right edge, and on the platform's left end, the label stands on the left
        tag.classList.toggle('lft', !!tag.lft); tagOn = c;
      } else if (tagOn) { tagOn = null; tag.classList.remove('in'); }
      o.lens.style.transform = `translate(${cur[0] - LS / 2}px, ${winY(cur[1]) - LS / 2}px)`;
      eye.set(cur[0] / W * 2 - 1, 1 - cur[1] / H * 2, .5).unproject(cam); lensCam.position.copy(cam.position); lensCam.lookAt(eye);   // it always shows the company it points at
      lensCam.fov = lensFov(ZOOM); lensCam.updateProjectionMatrix();
    };

    /* ---------- sizing and drawing ---------- */
    let pT = still ? 1 : 0, p = pT, raf = 0, visible = false, last = 0, onFrame = null, dirty = true;
    // The size of the picture never changes while something moves. At the start tryOut draws the city a few times, with the radar, and picks the sharpness this computer can keep up with. That also prepares the radar, so it does not hold anything up when it first appears.
    // If the frames still come late, the next smaller size is noted (wantR) and used only once everything has rested for a while (REST_MS)
    let lensN = 0, pauseT = 0, slowT = 0, slowN = 0, wasScrolled = false, movedAt = 0, wantR = cityR; const REST_MS = 900, sharpness = r => { if (Math.abs(R.getPixelRatio() - r) < .01) return false; R.setPixelRatio(cityR = wantR = r); R.setSize(W, H, false); return true; };
    const lighten = dt => { slowT += dt; if (++slowN < 40) return; if (slowT / slowN > 1 / 34) wantR = Math.max(Math.min(1, FULL_R), cityR * .88); slowT = slowN = 0; };
    const tryOut = () => { const g = R.getContext(), px = new Uint8Array(4), one = () => { const t = performance.now(); R.render(scene, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - t; }; turnRadar(1, 1); one(); const ms = Math.min(one(), one(), one()) * (1.25 / cityR) ** 2; turnRadar(0, 0); sharpness(Math.min(FULL_R, ms < 5 ? 2 : ms < 8 ? 1.5 : ms < 14 ? 1.25 : 1.1)); };
    // The city is redrawn only while something on it moves: the scroll catching up, the microscope gliding, or the
    // label walking on phones. When everything rests, the last frame stays on screen and the computer does no work.
    const draw = (now, force) => { const real = last ? (now - last) / 1000 : .016, dt = Math.min(.05, real); last = now;   // after a late frame the picture catches up softly, over the next frames, instead of jumping
      const p0 = p, quiet = (T.one[1] + T.two[0]) / 2; p += (pT - p) * (still ? 1 : 1 - Math.exp(-dt * 5.7)); if (p0 < T.one[1] && p >= T.one[1]) pauseT = now; if (!still && p0 <= quiet && p > quiet && now - pauseT < PAUSE) p = quiet; if (Math.abs(pT - p) < 4e-5) p = pT;
      const scrolled = force || dirty || p !== p0; dirty = false; if (scrolled && wasScrolled && !force) lighten(Math.min(.1, real)); wasScrolled = scrolled;
      if (p !== p0) movedAt = now;
      const settle = p === p0 && now - movedAt > REST_MS && !(lensOn && lensShown && Math.hypot(vx, vy) > 2) && sharpness(wantR);
      if (scrolled) update(p, now);
      let glide = false; if (lensOn) { const x0 = cur ? cur[0] : NaN, y0 = cur ? cur[1] : NaN; lensAt(now, dt); glide = !(Math.abs(cur[0] - x0) < .02 && Math.abs(cur[1] - y0) < .02); }
      if (note) noteAt(p, now);
      if (!still) stepAside(dt);
      const city = scrolled || settle || R.shadowMap.needsUpdate;
      if (!city && !glide) return;
      // the city itself is drawn again only when the scroll moves it
      if (city) {
        if (apart && R.shadowMap.needsUpdate) { cam.layers.enable(1); R.setViewport(0, 0, 1, 1); R.render(scene, cam); R.setViewport(0, 0, W, H); cam.layers.set(0); }   // once with the platform, for its shadow on the ground
        R.render(scene, cam); }
      if (R2 && city) { const on = focus > .01; canvas.style.filter = on ? `blur(${blur.toFixed(2)}px)` : ''; canvas.parentElement.style.background = on ? '#ACBACB' : ''; cv2.style.visibility = on ? 'visible' : 'hidden';   // the ground's own tone behind the canvas, so the blur has no pale edge
        if (on) { const bg = scene.background; scene.background = null; cam.layers.set(1); R2.render(scene, cam); cam.layers.set(0); scene.background = bg; } }
      if (R3 && lensOn && lensShown && (glide || p === pT || force || ++lensN % 2 === 0)) { if (shade3) { shade3 = false; R3.shadowMap.needsUpdate = true; } R3.render(scene, lensCam); }
      if (onFrame && scrolled) onFrame(p); };
    const loop = now => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
    // only whole buildings: one that the side of the screen would cut, or that would sink into the pale ground under the headline, at any moment of the story, is left out on this screen
    // One that only just sinks into it is moved to the emptiest ground close by instead, where there is room, so the front of the city stays full
    let fitted = ''; const whole = () => { const size = [W, H, copyY].join(); if (size === fitted) return; fitted = size; const low = Math.min(copyY - 10, H * (small ? .62 : .8)), views = Array.from({ length: 13 }, (_, i) => { camAt(i / 12, planCam); return new THREE.Matrix4().multiplyMatrices(planCam.projectionMatrix, planCam.matrixWorldInverse); });
      const cut = c => { let sinks = false; for (const m of views) for (const dx of [-c.r, c.r]) for (const y of [0, c.h]) { v.set(c.x + dx, y, c.z + c.r).applyMatrix4(m); const x = (v.x + 1) / 2 * W; if (x < 14 || x > W - 14) return 'side'; if ((1 - v.y) / 2 * H > low) sinks = true; } return sinks && 'low'; };
      city.forEach(c => { c.x0 ??= c.x; c.z0 ??= c.z; c.moved = c.x !== c.x0 || c.z !== c.z0; c.x = c.x0; c.z = c.z0; c.cut = cut(c); });
      city.forEach(c => { if (c.cut !== 'low' || c.big) return; let best = null, room = small ? 4 : 5.2; c.z = c.z0 - 10; const far = cut(c); c.z = c.z0; if (far === 'low') return;   // too far down to be saved
        for (let dz = 0; dz <= 10; dz += 2) for (let dx = -15; dx <= 15; dx += 3) { c.x = c.x0 + dx; c.z = c.z0 - dz; let free = 1e9; for (const o of field) if (o !== c && !o.cut) { const x = o.x - c.x, z = o.z - c.z; free = Math.min(free, Math.sqrt(x * x + z * z) - (o.big ? 3 * o.s : 0)); if (free <= room) break; }
          if (free > room && !hides(c) && !cut(c) && !field.some(o => o !== c && !o.cut && crowds(o, c, 0)) && !parts(c)) { room = free; best = [c.x, c.z]; } }
        [c.x, c.z] = best || [c.x0, c.z0]; if (best) { c.cut = false; c.moved = true; } });
      city.forEach(c => { if (!!c.cut !== !!c.out || c.moved) { c.out = !!c.cut; stand(c); } }); words(); hub.does = 'SCALEIQ'; R.shadowMap.needsUpdate = shade3 = true; };
    // the last view: the camera moves in on the platform until it fills the room between the menu and the headline, on every screen
    const groupView = () => { const eye = wide[0].clone().sub(wide[1]), at = wide[1].clone(), ray = new THREE.Vector3(), L = small ? 26 : W * .1, top = TOP + (small ? 26 : 34), low = Math.min(copyY - 34, H * (small ? .6 : .8));
      const ground = (x, y) => { ray.set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(planCam).sub(planCam.position); return ray.multiplyScalar(-planCam.position.y / ray.y).add(planCam.position).clone(); };
      const box = () => { const b = [1e9, 1e9, -1e9, -1e9]; locked.forEach(c => [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([k, up]) => { v.set(c.x + k * 3 * c.s, up ? c.h + .5 : 0, c.z).project(planCam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); })); return b; };
      for (let k = NEAR; k <= 1.3; k += .02) { let b; for (let i = 0; i < 4; i++) { planCam.position.copy(at).addScaledVector(eye, k); planCam.lookAt(at); planCam.updateMatrixWorld(); b = box(); const d = ground((b[0] + b[2]) / 2, (b[1] + b[3]) / 2).sub(ground(W / 2, (top + low) / 2)); if (i < 3) at.add(d); }
        if (b[0] >= L && b[2] <= W - L && b[1] >= top && b[3] <= low) break; }
      [4, 5].forEach(k => { KV[k][1].copy(planCam.position); KV[k][2].copy(at); }); };
    const resize = () => { W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight); copyY = o.copyTop(); R.setSize(W, H, false); if (R2) R2.setSize(W, H, false); frameCam(cam); frameCam(planCam);
      const step = small ? 1 : cl((W / H - 1.25) / .3); [4, 5].forEach(k => [0, 1].forEach(j => KV[k][j + 1].lerpVectors(wide[j], closer[j], step)));
      whole(); groupView();
      // a walk from company to company, always to the nearest one next; close neighbours are skipped, so every step is a real move
      const way = (out, cs) => { out.length = 0; const left = cs.map(c => [c, ...scr(c)]).filter(a => small ? a[2] > 205 : clear(a[2])), D = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
        left.sort((a, b) => a[1] - b[1]); if (!left.length) return out.push(joiner);
        for (let a = left.shift(); a; a = left.shift()) { out.push(a[0]); for (let i = left.length - 1; i >= 0; i--) if (!small && D(left[i], a) < 120) left.splice(i, 1); left.sort((x, y) => D(x, a) - D(y, a)); } };
      camAt(0); way(REST, onScreen);
      if (!still) planSay(); tourI = Math.max(0, REST.indexOf(hub)); restT = performance.now(); onAt = null;
      draw(performance.now(), true); };
    if (!small && !still) { addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); }
    resize(); if (!still) { tryOut(); draw(performance.now(), true); }
    return { resize, setP(x, jump) { pT = cl(x); if (jump) { p = pT; dirty = true; } }, onFrame(f) { onFrame = f; f(p); },
      show(on) { visible = on; if (on && !still && !raf) { last = 0; dirty = true; raf = requestAnimationFrame(loop); } },
      dispose() { visible = false; cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); o.hud.textContent = ''; if (o.notes) o.notes.textContent = ''; o.tag.innerHTML = '<b></b><span></span><small></small>'; delete o.tag.dataset.k;
        scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } }); sky.dispose(); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); [[R2, cv2], [R3, cv3]].forEach(([X, c]) => { if (X) { X.dispose(); if (X.forceContextLoss) X.forceContextLoss(); c.remove(); } }); canvas.style.filter = canvas.parentElement.style.background = ''; } };
  }
  return { create, storyAt };
})();

/* Hero wiring: the scene follows the scroll while the hero is pinned. */
function sxSearchInit() {
  const hero = document.getElementById('top'), $ = s => hero.querySelector(s); if (!hero || !$('.hv-cv')) return () => {};
  const track = $('.hv-track'), canvas = $('.hv-cv'), copy = $('.hv-copy');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 980px)').matches; hero.classList.toggle('hv-still', still);
  let E = null; try { E = SXSEARCH.create(canvas, { small, still, lens: $('.hv-lens'), tag: $('.hv-tag'), hud: $('.hv-hud'), notes: $('.hv-notes'), copyTop: () => copy.offsetTop }); } catch (e) { E = null; }
  if (!E) { hero.classList.add('hv-still'); return () => hero.classList.remove('hv-still'); }
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const scrollP = () => { const span = track.offsetHeight - canvas.clientHeight; return span > 0 ? SXSEARCH.storyAt(cl(-track.getBoundingClientRect().top / span)) : 0; };
  // the menu's "Talk to us" button comes in as the company turns gold
  const CTA_AT = .46, body = document.body, cta = () => body.classList.toggle('cta-wait', !still && scrollP() < CTA_AT);
  cta();
  const onScroll = () => { cta(); if (!still) E.setP(scrollP()); }, onResize = () => { E.resize(); onScroll(); };
  const io = new IntersectionObserver(es => E.show(es[es.length - 1].isIntersecting)); io.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize); if (document.fonts) document.fonts.ready.then(() => { if (E) E.resize(); });
  if (!still) E.setP(scrollP(), true);
  return () => { pick?.remove(); body.classList.remove('cta-wait'); io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); E.dispose(); E = null;
    canvas.replaceWith(canvas.cloneNode(false)); };   // a fresh canvas (the old one's WebGL context is gone)
}

const sxHero = () => `<section class="sx sxh hv" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="hv-track"><div class="hv-stage">
  <div class="hv-scene" aria-hidden="true"><canvas class="hv-cv"></canvas><i class="hv-vig"></i><i class="hv-fade"></i><div class="hv-hud"></div><div class="hv-notes"></div><div class="hv-lens"><div class="hv-br"><b></b><s></s></div><i class="hv-x"></i><div class="hv-tag hv-note"><b></b><span></span><small></small></div></div></div>
  <div class="hv-copy"><div class="wrap hv-grid">
    <h1 id="sx-h1"><span class="hv-l1">Investing today,</span> <em class="gold-t hv-l2">building for tomorrow</em></h1>
  </div></div>
  <p class="sx-vh">An aerial view over the energy industry: rigs, wind turbines, tanks, solar arrays, pylons, refineries, nuclear plants, hydrogen sites, battery parks, dams and engineering offices, with glass towers among them for digital companies serving the energy industry. Some of them, in gold, are the ScaleIQ platform. As you scroll, a gold radar turns around the platform twice. The first round scans for core technology in companies serving energy: as the radar passes, companies turn dark blue and their core technology is named. The second scans for potential to scale further: a few of the dark blue companies turn gold and join the ScaleIQ platform. Then gold lines are drawn from ScaleIQ to all of them, the view moves in on the linked group, and the city around it goes out of focus.</p>
  <svg id="sx-hero-svg" aria-hidden="true" style="display:none"></svg>
</div></div>
</section>`;

/* Hero start-up: the animation, set up again when the screen crosses between phone and desktop layouts */
function sxHeroInit() {
  let off = sxSearchInit(); const mq = matchMedia('(max-width: 980px)'), remode = () => { off(); off = sxSearchInit(); }; mq.addEventListener('change', remode);
  return () => { mq.removeEventListener('change', remode); off(); };
}
