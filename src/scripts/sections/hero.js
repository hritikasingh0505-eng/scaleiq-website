/* Hero "Investing today, building for tomorrow": companies join the ScaleIQ platform (Three.js, light stage).
   The city is the energy industry: rigs, turbines, tanks, solar, pylons, refineries and offices are energy companies; towers with data
   bands are energy technology companies. The gold towers, linked to each other, are the ScaleIQ platform.
   The story, by scroll (T): 1 the platform is there from the first frame, sharp, with the city soft behind it; 2 the city comes into focus and
   one gold scan finds the technology companies, which turn navy; 3 a second scan turns a few of them gold and the others stay navy; 4 on the next scroll, all of those link to the platform at the same time; 5 the whole platform rises a little and floats as one group.
   The magnifier shows one and a half times the size and carries the only label. It moves with the visitor's mouse; left alone, it drifts slowly along the platform and tells the story. A label comes only when it reaches a company.
   Desktop: pinned, driven by scroll. Phones: the same story with a lighter city; the label stands on the company itself. Reduced motion: the last frame, still. */
const SXSEARCH = (() => {
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = cl(t), t * t * (3 - 2 * t));
  /* ---------- THE TAG LIST: every word the hero's label can say. Change wording here only ----------
     field: [first tag, [second tags]]. Every company shows its first tag from the start; round 1 of the radar adds the second to those it keeps;
     the third (THIRD) comes only on the companies that join ScaleIQ. All others simply keep two: never a negative or judging word. */
  const TAGS = {
    oil: ['Oil & gas technology company', ['Automated geosteering', 'AI seismic interpretation', 'Fiber-optic well sensing', 'AI production optimization', 'Digital well twins']],
    pipe: ['Pipeline technology company', ['Fiber-optic pipeline sensing', 'Inline inspection analytics', 'Pipeline digital twins', 'AI corrosion prediction']],
    refining: ['Refining technology company', ['AI crude blending', 'Advanced process control', 'Refinery digital twins', 'Predictive equipment monitoring']],
    solar: ['Solar technology company', ['AI irradiance forecasting', 'Drone thermal inspection', 'Smart tracker control', 'Inverter analytics']],
    wind: ['Wind technology company', ['AI wake steering', 'Lidar-assisted turbine control', 'Drone blade inspection', 'Turbine digital twins']],
    nuclear: ['Nuclear technology company', ['Reactor digital twins', 'AI core reload design', 'Robotic reactor inspection', 'Online plant monitoring']],
    hydrogen: ['Hydrogen technology company', ['Electrolyzer digital twins', 'AI hydrogen sensing', 'Electrolyzer health analytics', 'AI electrolyzer control']],
    grid: ['Power grid technology company', ['Dynamic line rating', 'AI load forecasting', 'Digital substations', 'Virtual power plants']],
    storage: ['Energy storage technology company', ['Battery health analytics', 'AI battery dispatch', 'Battery digital twins']],
    trading: ['Energy trading technology company', ['Algorithmic power trading', 'AI price forecasting', 'Real-time market analytics']],
    emissions: ['Emissions technology company', ['Satellite methane detection', 'AI optical gas imaging', 'Continuous emissions monitoring']],
    safety: ['Energy safety technology company', ['Computer vision safety', 'Connected safety wearables', 'Gas cloud imaging']] };
  const THIRD = { joining: 'Joining the ScaleIQ platform', part: 'Part of the ScaleIQ platform' };
  // every building has its tags. An energy shape speaks for its own field ...
  const OWN = { rig: 'oil', tanks: 'pipe', refinery: 'refining', solar: 'solar', wind: 'wind', pylon: 'grid' };
  // ... and a tower or an office works in a field that fits what it stands beside. (Nuclear and hydrogen come in with their own shapes.)
  const BESIDE = { rig: ['oil', 'oil', 'safety', 'oil', 'emissions'], tanks: ['pipe', 'pipe', 'trading', 'pipe', 'emissions'], refinery: ['refining', 'refining', 'emissions', 'refining', 'safety'],
    solar: ['solar', 'solar', 'solar', 'storage'], wind: ['wind', 'wind', 'wind', 'storage'], pylon: ['grid', 'grid', 'storage', 'grid', 'trading'] };
  // each cluster is one part of the industry, so the city reads as a map of energy
  const CL = [[-40, -30], [-10, 10], [20, -40], [40, 20], [-35, 35], [10, 50], [60, -20], [70, 45], [-60, 0]];
  const SECTOR = [['rig', 'rig', 'tanks', 'refinery'], ['tanks', 'refinery', 'refinery', 'rig'], ['solar', 'solar', 'wind', 'pylon'], ['refinery', 'tanks', 'tanks'],
    ['solar', 'wind', 'solar', 'pylon'], ['rig', 'tanks', 'rig'], ['pylon', 'solar', 'solar'], ['refinery', 'tanks', 'rig'], ['wind', 'solar', 'pylon', 'solar']];
  // the camera: [scroll position, where it stands, what it looks at]. It steps back for the search and stays there, so every company that joins is in view
  const END = [[-14, 60, 86], [8, 2, -8]];
  const KEYS = [[0, ...END], [.05, ...END], [.24, [-18, 68, 97], [9, 1, -7]], [1, [-18, 68, 97], [9, 1, -7]]];
  // when each part of the story happens, in scroll from 0 to 1
  // Two rounds of the radar. Each round is exactly one turn. Round 1 looks at every company: the ones with digital and AI technology turn navy.
  // Round 2 turns a few of the navy ones gold as the arm touches them; the others stay navy to the end. Nothing links yet.
  // Then, on the next scroll, all the new gold companies build their links to the platform at the same time (join).
  const T = { sharp: [.05, .13], one: [.1, .37], two: [.43, .7], join: [.74, .85], soft: [.86, .94], lift: [.87, .96], follow: .08 };
  // Scan speed: each scan takes SLOW times more scrolling than the rest of the story, so there is time to read it. storyAt turns scroll (0 to 1) into the story position (0 to 1).
  // To change the speed, change SLOW here and the .hv-track heights in hero.css together: 100 + 580 * (1 + (SLOW - 1) * .54) vh, and on phones 420 in place of 580
  const SLOW = 1.35, BEATS = [[0, T.one[0], 1], [...T.one, SLOW], [T.one[1], T.two[0], 1], [...T.two, SLOW], [T.two[1], 1, 1]], LONG = BEATS.reduce((n, [a, b, w]) => n + (b - a) * w, 0);
  const storyAt = x => { let left = x * LONG; for (const [a, b, w] of BEATS) { const d = (b - a) * w; if (left <= d) return a + left / w; left -= d; } return 1; };
  // At the end the whole platform rises a little, in one piece, and floats over the industry. LIFT is how high; the slow movement up and down is a plain page animation (hvFloat in hero.css), so nothing is redrawn for it
  const LIFT = { big: 4.4, small: 3.6 };
  // the scan's own small line, carried by the radar arm. It says what the scan is for, never its result: the result is in the colours and the tags
  const SAY = ['Scanning for AI and digital technology in energy', 'Scanning for potential to scale further'];

  /* o: { small: phone version, still: last frame only, lens, tag, hud: the elements over the canvas, copyTop(): where the text starts } */
  function create(canvas, o) {
    if (typeof THREE === 'undefined') return null;
    let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    const small = !!o.small, still = !!o.still, V = a => new THREE.Vector3(...a);
    let W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight);
    R.setPixelRatio(Math.min(small ? 1.5 : 2, devicePixelRatio || 1));   // as sharp as the screen, never sharper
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
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ map: gt, color: 0x7A8BA2, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    /* ---------- shapes ---------- */
    const part = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => { geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x, y, z); return geo.index ? geo.toNonIndexed() : geo; };
    const merge = parts => { const P = []; parts.forEach(g => P.push(...g.attributes.position.array)); const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.computeVertexNormals(); return m; };
    const box = (...a) => new THREE.BoxGeometry(...a), cyl = (...a) => new THREE.CylinderGeometry(...a);
    const SHAPE = {
      office: { top: 1, geo: part(box(1.7, 1, 1.7), 0, .5, 0) },
      wind: { top: 6.4, geo: merge([part(cyl(.1, .2, 5, 10), 0, 2.5, 0), part(box(.5, .3, .32), 0, 5.1, 0), ...[0, 2.094, 4.189].map(a => { const b = box(.14, 2.3, .05); b.translate(0, 1.15, 0); b.rotateZ(a); b.translate(0, 5.1, .2); return b.toNonIndexed(); })]) },
      rig: { top: 5.4, geo: merge([part(box(1.7, .35, 1.7), 0, .175, 0), part(cyl(.06, .75, 4.8, 4, 1, true), 0, 2.75, 0, 0, Math.PI / 4), part(box(.32, .3, .32), 0, 5.2, 0), part(box(.6, .7, .6), .55, .7, .5)]) },
      tanks: { top: 1.7, geo: merge([part(cyl(.62, .62, 1.5, 22), -.38, .75, -.3), part(new THREE.SphereGeometry(.62, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), -.38, 1.5, -.3), part(cyl(.45, .45, 1.1, 20), .5, .55, .5), part(cyl(.09, .09, 1.9, 8), .05, .25, .1, 0, 0, Math.PI / 2)]) },
      solar: { top: 1.2, geo: merge([part(box(1.8, .05, .72), 0, .85, -.42, -.5), part(box(1.8, .05, .72), 0, .85, .48, -.5), part(box(.08, .7, .08), -.7, .35, -.3), part(box(.08, .7, .08), .7, .35, .6)]) },
      pylon: { top: 5.8, geo: merge([part(cyl(.07, .65, 5.6, 4, 1, true), 0, 2.8, 0, 0, Math.PI / 4), part(box(2, .09, .09), 0, 4.8, 0), part(box(1.5, .09, .09), 0, 3.9, 0)]) },
      refinery: { top: 4.6, geo: merge([part(box(1.1, 1.3, 1.1), -.25, .65, -.25), part(cyl(.16, .22, 4.6, 12), .5, 2.3, .4), part(cyl(.28, .28, 3, 14), -.45, 1.5, .5)]) },
      tech: { top: 3.9, geo: merge([part(box(1.45, 3.4, 1.45), 0, 1.7, 0), part(box(.06, .5, .06), .4, 3.65, .4)]), bands: merge([.9, 1.7, 2.5, 3.15].map(y => part(box(1.5, .07, 1.5), 0, y, 0))) } };

    /* ---------- the city: seeded, so it is the same on every visit ---------- */
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const raw = []; CL.forEach((c, ci) => { for (let i = 0; i < (small ? 34 : 64); i++) { const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), .7) * 24;
      raw.push({ ci, x: Math.round((c[0] + Math.cos(a) * r) / 3.4) * 3.4, z: Math.round((c[1] + Math.sin(a) * r) / 3.4) * 3.4 }); } });
    const seen = new Set(), field = raw.filter(c => { const k = c.x + ',' + c.z; if (seen.has(k)) return false; seen.add(k); return true; });
    field.forEach(c => { const r = rnd(); c.ry = Math.floor(rnd() * 4) * Math.PI / 2 + (rnd() - .5) * .3;
      if (r < .24) { c.type = 'tech'; c.tech = true; c.s = 1 + rnd() * .35; rnd(); rnd(); }
      else if (r < .42) { c.type = 'office'; c.s = 1; c.h0 = .8 + Math.pow(rnd(), 2.2) * 5; rnd(); }
      else { const S = SECTOR[c.ci]; c.type = S[Math.floor(rnd() * S.length)]; c.s = 1.35 + rnd() * .35; } });
    // the platform: one company in the middle and the others evenly around it, so the first screen is one clear shape. Those that join stand further out: the platform grows to the full width
    let joiner = null; const joiners = [], locked = [], baseN = small ? 5 : 6;
    { const tc = new THREE.PerspectiveCamera(34, 1, 1, 700); frameCam(tc, ...(small ? [390, 844] : [4, 3])); tc.position.set(...END[0]); tc.lookAt(V(END[1])); tc.updateMatrixWorld();
      const rc = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
      const PTS = (small ? [[0, .42], [-.56, .57], [.52, .62], [.62, .27], [-.6, .24]] : [[.1, .17], [-.52, .16], [-.24, .5], [.4, .53], [.72, .2], [.3, -.16]]).map(([x, y]) => ({ x, y }));
      const exact = c => { c.x = hit.x; c.z = hit.z; for (let i = field.length - 1; i >= 0; i--) if (field[i] !== c && !field[i].lock && Math.hypot(field[i].x - hit.x, field[i].z - hit.z) < 5) field.splice(i, 1); };   // exactly here, with a little room around it
      PTS.forEach((pt, k) => { rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let best = null, bd = 1e9; field.forEach(c => { if (c.lock) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < bd) { bd = d; best = c; } });
        if (!best.tech) { best.type = 'tech'; best.tech = true; best.s = 1.15; delete best.h0; }
        best.lock = true; exact(best); best.s = small ? 1.3 : 1.45; locked.push(best); });
      // the companies that join during the story, around the platform. The first is the one the magnifier follows
      (small ? [{ x: -.1, y: -.1 }, { x: .66, y: .02 }, { x: -.6, y: .06 }] : [{ x: -.6, y: -.18 }, { x: -.94, y: .02 }, { x: -.1, y: -.26 }, { x: .78, y: -.16 }, { x: .98, y: .42 }, { x: -.78, y: .48 }]).forEach(pt => {
        rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let nd = 1e9, best = null; field.forEach(c => { if (c.lock || locked.concat(joiners).some(l => Math.hypot(l.x - c.x, l.z - c.z) < 8)) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < nd) { nd = d; best = c; } });
        if (!best) return; exact(best);
        Object.assign(best, { type: 'tech', tech: true, s: small ? 1.25 : 1.4, lock: true, joins: true, k: joiners.length, gd: 0, lk: 0 }); delete best.h0; joiners.push(best); });
      joiner = joiners[0];
      locked.push(...joiners);
      locked.forEach(c => { const q = new THREE.Vector3(c.x, 2, c.z).project(tc); c.sx = q.x * tc.aspect; c.sy = q.y; });   // where it stands on screen, so the links go to the neighbours the eye sees
      for (let i = field.length - 1; i >= 0; i--) { const c = field[i]; if (!c.lock && locked.some(j => { const dx = c.x - j.x, dz = c.z - j.z; return Math.abs(dx) < 4.8 && dz > -3 && dz < 10; })) field.splice(i, 1); }   // nothing stands in front of them
    }
    /* ---------- the words fit the place: a company beside solar panels is a solar technology company ---------- */
    { const sites = field.filter(c => BESIDE[c.type]), turn = {}, used = {}, taken = new Set();
      const beside = c => { const near = {}; sites.forEach(e => { const d2 = (e.x - c.x) ** 2 + (e.z - c.z) ** 2; if (d2 < 220) near[e.type] = (near[e.type] || 0) + 1 / (d2 + 4); }); const by = Object.keys(near).sort((a, b) => near[b] - near[a]); return by.filter(t => near[t] > near[by[0]] * .35); };   // only what clearly stands around it
      // the gold companies first: no two say the same, and their fields are as different as the places allow.
      // The first to join chooses first, so what it does is plain from what stands around it
      [joiner, ...locked.filter(c => c !== joiner)].forEach(c => { const near = beside(c), fields = [...new Set((near.length ? near.slice(0, 3) : ['pylon']).flatMap(t => BESIDE[t]))], left = f => TAGS[f][1].filter(t => !taken.has(t));
        c.field = fields.filter(f => left(f).length).sort((a, b) => (used[a] || 0) - (used[b] || 0))[0] || fields[0]; used[c.field] = (used[c.field] || 0) + 1; c.does = left(c.field)[0] || TAGS[c.field][1][0]; taken.add(c.does); });
      field.forEach(c => { if (c.lock) return; if (OWN[c.type]) c.field = OWN[c.type]; else { const t = beside(c)[0] || 'pylon', n = turn[t] = (turn[t] || 0) + 1; c.field = BESIDE[t][n % BESIDE[t].length]; }
        const all = TAGS[c.field][1], m = used[c.field] = (used[c.field] || 0) + 1; c.does = all[m % all.length]; });
    }
    /* ---------- the radar starts from the ScaleIQ company in the middle of the view. Every company knows its place on the dial (0 to 2 pi, in the order the arm meets it) ---------- */
    const LEAD = .15, TAU = Math.PI * 2, base = locked.filter(c => !c.joins), hub = base[0]; hub.s *= 1.12; hub.does = 'ScaleIQ';   // ScaleIQ itself: the same as the others, only a little taller, with a second thin ring on the ground, and its one tag is its name
    const bearing = c => (Math.atan2(c.x - hub.x, hub.z - c.z) + TAU) % TAU, dial0 = (bearing(joiner) - .9 + TAU) % TAU;   // it starts just before the company under the magnifier
    let nTech = 0; field.forEach(c => { c.dial = (bearing(c) - dial0 + TAU) % TAU; c.keep = !!c.lock || !!c.tech && ++nTech % 3 !== 0; });   // round 1 keeps some, never all
    /* ---------- meshes: one instanced mesh per shape; technology towers also get their data bands ---------- */
    const mat = new THREE.MeshStandardMaterial({ roughness: .5, metalness: .05 }), glassMat = new THREE.MeshStandardMaterial({ roughness: .22, metalness: .35 }), bandMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), C = new THREE.Color(), white = new THREE.Color(0xFFFFFF), IM = {};
    let BANDS; const city = field.filter(c => !c.lock);
    Object.keys(SHAPE).forEach(t => { const list = city.filter(c => c.type === t); if (!list.length) return;
      const mk = (g, m) => { const x = new THREE.InstancedMesh(g, m, list.length); x.frustumCulled = false; scene.add(x); return x; }, m = IM[t] = mk(SHAPE[t].geo, t === 'tech' ? glassMat : mat); m.castShadow = m.receiveShadow = true;
      if (t === 'tech') BANDS = mk(SHAPE.tech.bands, bandMat);
      list.forEach((c, i) => { c.i = i; const hy = t === 'office' ? c.h0 : c.s; c.h = SHAPE[t].top * hy; Q.setFromAxisAngle(UP, c.ry); M.compose(P3.set(c.x, 0, c.z), Q, S3.set(c.s, hy, c.s));
        m.setMatrixAt(i, M); m.setColorAt(i, white); if (t === 'tech') { BANDS.setMatrixAt(i, M); BANDS.setColorAt(i, white); } }); });
    // colour states, all from the brand palette: porcelain, steel, slate, navy, gold
    const COL = Object.fromEntries(Object.entries({ office: 0xE3EAF2, inst: 0xF4F7FA, glass: 0xEDF2F8, rest: 0xDCE4ED, found: 0x3F5F88,
      band0: 0x8FA6C2, bandFound: 0xB9CDE6, bandPot: 0xD8B25A, scan: 0xF0D594, gold: 0xD8B25A }).map(([k, v]) => [k, new THREE.Color(v)]));
    // the chosen companies have their own meshes, so each can change colour as a scan passes it
    const ringG = new THREE.RingGeometry(2.1, 2.4, 48), hubRingG = merge([part(new THREE.RingGeometry(2.1, 2.4, 48), 0, 0, 0), part(new THREE.RingGeometry(2.9, 3.02, 48), 0, 0, 0)]);
    locked.forEach(c => { c.h = SHAPE.tech.top * c.s;
      c.bm = new THREE.MeshStandardMaterial({ color: 0xEDF2F8, metalness: .1, roughness: .45, emissive: 0xD8B25A, emissiveIntensity: 0, fog: false }); c.bandM = new THREE.MeshBasicMaterial({ color: 0x8FA6C2, fog: false });
      const g = new THREE.Group(), body = new THREE.Mesh(SHAPE.tech.geo, c.bm); body.castShadow = true; c.g = g; g.add(body, new THREE.Mesh(SHAPE.tech.bands, c.bandM)); g.position.set(c.x, 0, c.z); g.rotation.y = c.ry; g.scale.setScalar(c.s); scene.add(g);
      c.ringM = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0, depthWrite: false }); const ring = new THREE.Mesh(c === hub ? hubRingG : ringG, c.ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, .06, c.z); scene.add(ring); c.ring = ring; });
    // the group: each chosen company links to its neighbours, and light runs between them
    const rodGeo = cyl(1, 1, 1, 8), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), DV = new THREE.Vector3();
    const rod = (m, a, b, r) => { DV.subVectors(b, a); const L = DV.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, DV.normalize()); m.scale.set(r, L, r); };
    const glMat = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0 });
    // the platform's links: a ring, and one from each company to the middle. Those that join link to the two nearest platform companies
    const gap = (a, b) => Math.hypot(a.sx - b.sx, a.sy - b.sy), LK = base.slice(1).flatMap((_, i) => [[0, i + 1], [i + 1, i + 2 < base.length ? i + 2 : 1]]);
    const near = c => base.map((_, i) => i).sort((a, b) => gap(base[a], c) - gap(base[b], c));
    const side = (a, b, c) => (b.sx - a.sx) * (c.sy - a.sy) - (b.sy - a.sy) * (c.sx - a.sx);
    const crosses = (i, j) => LK.some(([a, b]) => { if (a === i || a === j || b === i || b === j) return false; const [A, B, I, J] = [a, b, i, j].map(n => locked[n]); return side(A, B, I) * side(A, B, J) < 0 && side(I, J, A) * side(I, J, B) < 0; });
    joiners.forEach(c => { const n = locked.indexOf(c), to = near(c), bend = i => { const f = to[0], d = q => Math.atan2(locked[q].sy - c.sy, locked[q].sx - c.sx), g = d(i) - d(f); return Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) > .3; };
      LK.push([n, to[0]]); const second = to.slice(1, 4).find(i => bend(i) && !crosses(n, i)); if (second !== undefined) LK.push([n, second]); });   // the second link never crosses another one
    const GL = LK
      .map(([i, j]) => { const m = new THREE.Mesh(rodGeo, glMat); scene.add(m); return { a: locked[i], b: locked[j], m, A: new THREE.Vector3(), B: new THREE.Vector3() }; });
    // the radar: one arm of light with a soft trail, turning once around the platform in each round. Both fade towards the edge; two faint rings give it its scale
    const RAD_R = 125, radar = new THREE.Group(); radar.position.set(hub.x, 0, hub.z); scene.add(radar);
    const gm = p => new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0, depthWrite: false, ...p }), flat = (g, m, y) => { const x = new THREE.Mesh(g, m); x.rotation.x = -Math.PI / 2; x.position.y = y; return x; }, GOLD = al => `rgba(216,178,90,${al.toFixed(3)})`, TS = small ? 1024 : 2048;
    const rangeM = gm({ color: 0xD8B25A }), armM = gm({ map: tex(4, 256, x => { const g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, GOLD(1)); g.addColorStop(.6, GOLD(1)); g.addColorStop(1, GOLD(0)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); }) }), trailM = gm({ map: tex(TS, TS, (x, w) => { const r = w / 2, N = 220, len = 1.15; x.translate(r, r);
      for (let i = 0; i < N; i++) { const a = -Math.PI / 2 - len * (i + 1) / N; x.fillStyle = GOLD(.8 * Math.pow(1 - i / N, 1.7)); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a, a + len / N + .0015); x.fill(); }
      const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#000'); g.addColorStop(.38, '#000'); g.addColorStop(.95, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(-r, -r, w, w); }) });
    [30, 60].forEach(r => radar.add(flat(new THREE.RingGeometry(r - .14, r + .14, 160), rangeM, .055)));
    const sweep = new THREE.Group(); radar.add(sweep); const arm = flat(new THREE.PlaneGeometry(1.1, RAD_R), armM, .07); arm.position.z = -RAD_R / 2; sweep.add(flat(new THREE.PlaneGeometry(RAD_R * 2, RAD_R * 2), trailM, .05), arm);
    // the trail is paler while the arm points at the headline, so the words stay easy to read
    const turnRadar = (a, k) => { radar.visible = k > .001; sweep.rotation.y = -(dial0 + a); rangeM.opacity = .45 * k; armM.opacity = k; trailM.opacity = k * (1 - .6 * Math.pow(.5 - .5 * Math.cos(dial0 + a), 2)); };

    /* ---------- the label: up to three tags, one under the other, each added as the story reaches it ---------- */
    const thirdOf = c => c.lock && !c.joins || c.joins && c.lk > .85 ? THIRD.part : c.joins && c.lk > .02 ? THIRD.joining : '';
    const label = (e, c, base) => { const third = thirdOf(c), words = c === hub ? [hub.does, '', ''] : [TAGS[c.field][0], third || c.keep && passed(c, 0) > .1 ? c.does : '', third], key = words.join('|'); if (e.dataset.k === key) return false;
      e.dataset.k = key; e.className = base; [...e.children].forEach((x, i) => { x.textContent = words[i]; }); return true; };
    // the scan's own line: small, on the radar arm, and it turns with it
    const say = document.createElement('div'); say.className = 'hv-say'; if (!still) (o.notes || o.hud).appendChild(say); let sayOn = 0, sayBox = [0, 0, 0, 0];
    // It keeps clear of the magnifier: if the magnifier is in the way, the line slides along the arm to a free place, so it never blinks
    const SAY_R = small ? [15] : [25, 38, 13, 50]; let sayR = SAY_R[0], sayTo = SAY_R[0], sayWas = 0;
    const sayPlace = r => { const w = say.offsetWidth, h = say.offsetHeight, t = dial0 + st.a; v.set(hub.x + Math.sin(t) * r, 0, hub.z - Math.cos(t) * r).project(cam);
      const x = Math.min(W - w - 12, Math.max(12, (v.x + 1) / 2 * W - w / 2)), y = Math.min(copyY - h - 14, Math.max(TOP + 12, (1 - v.y) / 2 * H - h / 2)); return [x, y, x + w, y + h]; };
    const sayAt = () => { sayOn = st.k; if (sayOn && say.textContent !== SAY[st.round]) say.textContent = SAY[st.round]; };
    const sayStep = hit => { if (!sayOn) { say.style.opacity = 0; sayWas = 0; return; }
      if (hit(sayPlace(sayTo), 6) || (sayTo !== SAY_R[0] && !hit(sayPlace(SAY_R[0]), 40))) sayTo = SAY_R.find(r => !hit(sayPlace(r), 10)) ?? sayTo;
      sayR = sayWas ? sayR + (sayTo - sayR) * .14 : sayTo; sayWas = 1; sayBox = sayPlace(sayR); say.style.transform = `translate(${sayBox[0].toFixed(1)}px, ${sayBox[1].toFixed(1)}px)`; say.style.opacity = !hit(sayPlace(sayTo), 0) ? sayOn.toFixed(2) : 0; };
    // what each gold company brings: its technology stands beside it once it is linked, so there is little to read during the scans. At the end the companies that were there from the start show theirs too
    const at = (c, y) => { v.set(c.x, y, c.z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    const GT = []; const gtags = () => { if (still) return; GT.forEach(t => t.el.remove()); GT.length = 0; const taken = [], fields = new Set(), max = small ? 6 : 12;
      const over = (a, b, g) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g;
      const towers = locked.map(c => { const [x, y] = at(c, UPTO), [, t] = at(c, c.h + UPTO), w = (y - t) * .3; return { c, x, y, t, w, box: [x - w, t, x + w, y] }; });
      // those that join come first; then the platform's (phones: one from each field that is not on screen yet)
      [...towers.filter(t => t.c.joins), ...towers.filter(t => !t.c.joins)].forEach(t => { const { c, x, y, w } = t; if (GT.length >= max || (small && !c.joins && fields.has(c.field))) return;
        const el = document.createElement('div'); el.className = 'hv-note'; el.innerHTML = '<b></b>'; el.firstChild.textContent = c.does; (o.notes || o.hud).appendChild(el); const ew = el.offsetWidth, eh = el.offsetHeight, m = (t.t + y) / 2, pad = small ? 8 : 16;
        const spot = [[x + w + 12, m - eh / 2], [x - w - 12 - ew, m - eh / 2], [x - ew / 2, y + 8], [x - ew / 2, t.t - eh - 12]].map(([l, u]) => [l, u, l + ew, u + eh])
          .find(b => b[0] > pad && b[2] < W - pad && b[1] > 84 && b[3] < copyY - 8 && !taken.some(q => over(b, q, 6)) && !towers.some(q => q !== t && over(b, q.box, 2)));
        if (!spot) return el.remove(); taken.push(spot); fields.add(c.field); GT.push({ c, el, x, y, spot, box: spot, on: 0 }); });   // beside the company, so the air under it stays open
      const rest = GT.filter(t => !t.c.joins); rest.forEach((t, i) => { const a = T.soft[0] + .07 * i / rest.length; t.from = [a, a + .02]; }); };
    // the story line and these tags step aside while the magnifier or its label would cover them
    const stepAside = () => { const r = canvas.getBoundingClientRect(), bs = (note ? [note] : [lensOn > 0 && o.lens, tagOn && o.tag]).filter(e => e && e.style.opacity !== '0').map(e => e.getBoundingClientRect()).map(q => [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]);
      const hit = (a, g) => bs.some(b => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g);
      sayStep(hit); GT.forEach(t => { t.el.style.opacity = t.on && !hit(t.box, 8) ? t.on.toFixed(2) : 0; }); };
    const note = small && !still ? document.createElement('div') : null; if (note) { note.className = 'hv-note'; note.innerHTML = '<b></b><span></span><small></small>'; (o.notes || o.hud).appendChild(note); }
    // phones have no magnifier: on the first screen the label itself visits the platform's companies, one after the other
    let noteT = 0; const VISIT = 3400;
    const noteAt = (p, now) => { if (!noteT) noteT = now + 900; const t = now - noteT, i = Math.max(0, Math.floor(t / VISIT)), k = t < 0 ? 0 : t % VISIT;
      const c = p < T.follow ? REST[i % REST.length] : joiner, under = c.joins, gap = cl(Math.abs(p - T.follow) / .03) * (p < T.follow ? cl(k / 350) * cl((VISIT - k) / 350) : 1); label(note, c, 'hv-note'); note.classList.toggle('low', under); v.set(c.x, under ? 0 : c.h + 1.2, under ? c.z + 2.6 : c.z).project(cam);
      const hw = note.offsetWidth / 2 + 10, x = Math.min(W - hw, Math.max(hw, (v.x + 1) / 2 * W)), y = Math.max(note.offsetHeight + 96, (1 - v.y) / 2 * H + (under ? note.offsetHeight + 12 : 0)); note.style.opacity = gap.toFixed(3); note.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; };

    /* ---------- soft focus: at the start and the end the city pales a little and goes slightly soft, so the platform and its links stand out ---------- */
    const PALE = new THREE.Color(0xE9EEF4);
    // The platform and its links are also on layer 1 and are drawn a second time, sharp, on a transparent canvas laid over the city.
    // The magnifier is drawn there too, so what it shows is always sharp
    let R2 = null, cv2 = null, focus = 0, shade2 = true;
    try { cv2 = document.createElement('canvas'); cv2.className = 'hv-cv2'; canvas.after(cv2); R2 = new THREE.WebGLRenderer({ canvas: cv2, antialias: true, alpha: true }); R2.setPixelRatio(R.getPixelRatio()); R2.setClearColor(0x000000, 0); R2.shadowMap.enabled = true; R2.shadowMap.type = THREE.PCFSoftShadowMap; R2.shadowMap.autoUpdate = false; } catch (e) { R2 = null; if (cv2) cv2.remove(); cv2 = null; }
    { const fm = new Set([...locked.filter(c => !c.joins).flatMap(c => [c.bm, c.bandM, c.ringM]), glMat]); scene.traverse(x => { if (x.isLight || (x.material && fm.has(x.material))) x.layers.enable(1); }); }

    /* ---------- the scroll story ---------- */
    const KV = KEYS.map(k => [k[0], V(k[1]), V(k[2])]), look = new THREE.Vector3(), v = new THREE.Vector3(); let st = { arm: [-1, -1], a: 0, k: 0, round: 0 }, lensOn = 0, copyY = H;
    const camAt = p => { let i = 0; while (i < KV.length - 2 && p > KV[i + 1][0]) i++; const t = ease((p - KV[i][0]) / (KV[i + 1][0] - KV[i][0]));
      cam.position.lerpVectors(KV[i][1], KV[i + 1][1], t); look.lerpVectors(KV[i][2], KV[i + 1][2], t); cam.lookAt(look); cam.updateMatrixWorld(); };
    // how far the arm is past a company, in radians, in round 0 or 1. Below 0: not there yet
    const FULL = TAU + .45, passed = (c, round) => st.arm[round] - c.dial, armAt = (p, t) => lerp(-LEAD, FULL, (p - t[0]) / (t[1] - t[0])), touch = (c, t) => t[0] + (c.dial + LEAD) / (FULL + LEAD) * (t[1] - t[0]);
    const flash = (X, b, s) => { if (s > 0 && s < 1 && b > -.05 && b < .4) X.lerp(COL.scan, .95 * (b < 0 ? 1 + b / .05 : 1 - b / .4)); };   // a blip: bright as the arm touches it, then it fades
    // the height of the platform: every gold company, its links and its tag move together. Its shadow stays on the ground, which is what makes it float
    const UPTO = small ? LIFT.small : LIFT.big; let liftK = 0, liftWas = 0, up = false, floating = false, shadeN = 0, shadeDue = false; lensCam.layers.enable(1);
    const pose = () => { locked.forEach(c => { c.y = liftK * UPTO; c.g.position.y = c.y; });
      GL.forEach(g => { const { a, b } = g, e = a.joins ? a.lk : 1; g.A.set(a.x, a.h + .3 + a.y, a.z); g.B.set(b.x, b.h + .3 + b.y, b.z); B3.lerpVectors(g.A, g.B, Math.max(e, .001)); rod(g.m, g.A, B3, small ? .14 : .2); g.m.visible = e > .01; });
      GT.forEach(t => { const [x, y] = at(t.c, t.c.y), dx = x - t.x, dy = y - t.y, [l, u, r, d] = t.spot; t.box = [l + dx, u + dy, r + dx, d + dy]; t.el.style.transform = `translate(${(l + dx).toFixed(1)}px, ${(u + dy).toFixed(1)}px)`; });
      if (liftK !== liftWas) { liftWas = liftK; shadeDue = true; const end = liftK === 0 || liftK === 1; if (end) shade2 = true; if (end || ++shadeN % 3 === 0) R.shadowMap.needsUpdate = true; }   // every third frame is enough while it moves; on landing, and at full height, it is exact at once
      // in the air, the platform is drawn on the sharp canvas only: the city stays as it is, and its rings stay on the city's canvas, on the ground
      if (R2 && up !== liftK > 0) { up = liftK > 0; [...locked.flatMap(c => [...c.g.children]), ...GL.map(g => g.m)].forEach(m => up ? m.layers.disable(0) : m.layers.enable(0)); locked.forEach(c => up ? c.ring.layers.disable(1) : c.ring.layers.enable(1)); }
      const floats = !still && !!R2 && liftK > .98; if (floats !== floating) { floating = floats; canvas.parentElement.classList.toggle('hv-up', floats); } };   // the shadows are drawn again only while the platform rises or lands
    const span = (p, [a, b]) => cl((p - a) / (b - a));
    function update(p, now) {
      const s1 = span(p, T.one), s2 = span(p, T.two), round = p < (T.one[1] + T.two[0]) / 2 ? 0 : 1, sr = round ? s2 : s1;
      st = { arm: [s1 <= 0 ? -1 : armAt(Math.min(p, T.one[1]), T.one), s2 <= 0 ? -1 : armAt(Math.min(p, T.two[1]), T.two)], round, k: 0 }; st.a = Math.max(-LEAD, st.arm[round]); st.k = sr > 0 && sr < 1 ? cl(Math.min((st.a + LEAD) / .2, (TAU + .2 - st.a) / .3)) : 0;   // it fades as the turn is complete, so one turn is all there is to see
      // a company of round 2 turns gold when the arm touches it. The links come later, all at once
      joiners.forEach(c => { const at = touch(c, T.two); c.gd = ease(span(p, [at, at + .025])); c.lk = ease(span(p, T.join)); });
      focus = 1 - ease(span(p, T.sharp)) + ease(span(p, T.soft)); const pale = .5 * focus; camAt(p);
      city.forEach(c => { const b1 = passed(c, 0), b2 = passed(c, 1), t1 = ease(b1 / .2), on = c.keep ? t1 : 0, pl = pale * (1 - .8 * on);   // on: navy since round 1, and it stays so, also when the city softens at the end
        C.copy(c.tech ? COL.glass : c.type === 'office' ? COL.office : COL.inst).lerp(COL.rest, t1); if (on) C.lerp(COL.found, on);
        flash(C, b1, s1); if (c.keep) flash(C, b2, s2); if (pl) C.lerp(PALE, pl); IM[c.type].setColorAt(c.i, C);
        if (c.tech) { C.copy(COL.band0).lerp(COL.bandFound, on); if (pl) C.lerp(PALE, pl); BANDS.setColorAt(c.i, C); } });
      Object.values(IM).forEach(m => { m.instanceColor.needsUpdate = true; }); if (BANDS) BANDS.instanceColor.needsUpdate = true;
      turnRadar(st.a, st.k); if (!still) sayAt();
      GT.forEach(t => { t.on = t.c.joins ? ease((t.c.lk - .55) / .45) : ease(span(p, t.from)); });
      locked.forEach(c => { const g = c.joins ? c.gd : 1, tA = ease(passed(c, 0) / .2);
        C.copy(COL.glass).lerp(COL.found, c.joins ? tA : 1); if (c.joins) { flash(C, passed(c, 0), s1); C.lerp(PALE, pale * (1 - g)); }
        c.bm.color.copy(C).lerp(COL.gold, g); c.bm.emissiveIntensity = .28 * g; if (c.joins) { c.bm.metalness = lerp(.35, .1, g); c.bm.roughness = lerp(.22, .45, g); } C.copy(COL.band0).lerp(COL.bandFound, c.joins ? tA : 1); if (c.joins) C.lerp(PALE, pale * (1 - g)); c.bandM.color.copy(C).lerp(COL.scan, g); c.ringM.opacity = .9 * g; });
      // once it is gold, the new company is drawn sharp with the rest of the platform
      joiners.forEach(c => { const sharp = c.gd > .02; if (c.sharp !== sharp) { c.sharp = sharp; [...c.g.children, c.ring].forEach(m => sharp ? m.layers.enable(1) : m.layers.disable(1)); } });
      liftK = ease(span(p, T.lift)); pose(); glMat.opacity = 1;
      lensOn = small || still ? 0 : 1; o.lens.style.opacity = lensOn;
    }

    /* ---------- the magnifier ---------- */
    const LS = 168, ZOOM = 1.5, pos = c => v.set(c.x, c.h * .5 + (c.y || 0), c.z), scr = c => { pos(c).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    let mx = null, my = null, lastMove = -1e9, cur = null, vx = 0, vy = 0, tagW = 0, tagOn = null, tourI = 0, restT = 0, wasMouse = false, ended = false, onC = null, onAt = null;
    const move = e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; lastMove = performance.now(); }, leave = () => { lastMove = -1e9; };
    // left alone, the magnifier drifts from one company of the platform to the next (REST, in the order of a walk)
    const onScreen = [...locked].filter(c => !c.joins), REST = [], ENDS = [], TOP = 84;   // ENDS: the same walk at the end, with the companies that joined
    const clear = y => y > TOP + LS / 2 && y < copyY - LS / 2 - 10;   // between the menu and the text
    const inX = x => Math.min(W - LS / 2 - 12, Math.max(LS / 2 + 12, x)), inY = y => Math.min(copyY - LS / 2 - 10, Math.max(TOP + LS / 2, y));
    const tan = Math.tan, RAD = Math.PI / 180, lensFov = z => 2 * Math.atan(LS / H * tan(cam.fov * RAD / 2) / z) / RAD;   // z = how many times larger than the city around it, on any screen
    const DWELL = 2400, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    // who leads: the mouse while it moves (once it stops, the magnifier settles on the nearest company, so it never rests on empty ground), then the story, then the slow walk.
    // Gives the company, where to go, the top speed in pixels a second and how eagerly it slows down
    const lead = now => {
      const mouse = now - lastMove < 2600 && mx !== null && my > TOP - 10 && my < copyY;
      if (mouse) { wasMouse = true; let best = null, settled = now - lastMove > 160, bd = (settled ? 420 : 60) ** 2;
        field.forEach(c => { const [x, y] = scr(c), d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd && clear(y)) { bd = d; best = c; } });
        return { c: best, at: best && settled ? scr(best) : [inX(mx), inY(my)], top: 2600, gain: 8 }; }
      if (p <= .97) ended = false; else if (onC === joiner && now - restT > DWELL * 1.6) { ended = true; tourI = 0; restT = now; }   // once the company has joined, the walk starts again
      const walk = p < T.follow || ended, WAY = ended ? ENDS : REST;
      if (!walk) { if (p <= .97 || onC !== joiner) restT = now; wasMouse = false; return { c: joiner, at: scr(joiner), top: 460, gain: 2.4 }; }
      if (wasMouse && cur) { wasMouse = false; tourI = WAY.reduce((m, c, i) => far(scr(c), cur) < far(scr(WAY[m]), cur) ? i : m, 0); restT = now; }   // after the mouse, it carries on from the nearest company
      const c = WAY[tourI % WAY.length], at = scr(c); if (cur && far(cur, at) > 6) restT = now; else if (now - restT > DWELL) { restT = now; tourI = (tourI + 1) % WAY.length; }
      return { c, at, top: 95, gain: 1.5 }; };
    const eye = new THREE.Vector3();
    const lensAt = (now, dt) => { const { c, at, top, gain } = lead(now);
      if (!cur) { cur = [inX(at[0]), inY(at[1])]; vx = vy = 0; }   // it starts on the company in the middle, with its tags
      else if (c && c === onC && onAt) { cur[0] += at[0] - onAt[0]; cur[1] += at[1] - onAt[1]; if (wasMouse && now - lastMove <= 160) { cur[0] -= at[0] - onAt[0]; cur[1] -= at[1] - onAt[1]; } }   // when the camera moves, it stays with its company
      onC = c; onAt = at;
      const d = far(at, cur), sp = Math.min(top, d * gain), a = 1 - Math.exp(-dt * (wasMouse ? 22 : 4)); vx += ((d ? (at[0] - cur[0]) / d : 0) * sp - vx) * a; vy += ((d ? (at[1] - cur[1]) / d : 0) * sp - vy) * a;
      cur[0] += vx * dt; cur[1] += vy * dt;
      // the label comes only when the magnifier has reached a company, and goes as it leaves
      const tag = o.tag, dc = c ? far(scr(c), cur) : 1e9, on = c && dc < (tagOn === c ? 48 : 26) && Math.hypot(vx, vy) < 220;
      if (on) { const fresh = tagOn !== c; if (fresh) tag.dataset.k = '';
        if (label(tag, c, 'hv-tag hv-note in')) { tagW = tag.offsetWidth; if (fresh) { tag.style.animation = 'none'; void tag.offsetWidth; tag.style.animation = ''; } }
        if (fresh) tag.lft = cur[0] > W - LS / 2 - tagW - 40 || (c.lock && cur[0] < W * .45 && cur[0] > LS / 2 + tagW + 30);   // near the right edge, and on the platform's left end, the label stands on the left
        tag.classList.toggle('lft', !!tag.lft); tagOn = c;
      } else if (tagOn) { tagOn = null; tag.classList.remove('in'); }
      o.lens.style.transform = `translate(${cur[0] - LS / 2}px, ${cur[1] - LS / 2}px)`;
      eye.set(cur[0] / W * 2 - 1, 1 - cur[1] / H * 2, .5).unproject(cam); lensCam.position.copy(cam.position); lensCam.lookAt(eye);   // it always shows what is under it
      lensCam.fov = lensFov(ZOOM); lensCam.updateProjectionMatrix();
    };

    /* ---------- sizing and drawing ---------- */
    let pT = still ? 1 : 0, p = pT, raf = 0, visible = false, last = 0, onFrame = null, dirty = true;
    // On a slow computer the city is drawn with fewer pixels, step by step, until scrolling is smooth. The platform and the magnifier stay sharper. A fast computer never gets here
    let settle = false, lighter = false, slowT = 0, slowN = 0, wasScrolled = false; const lighten = dt => { slowT += dt; if (++slowN < 8) return; const slow = slowT / slowN > 1 / 34; slowT = slowN = 0; const r = R.getPixelRatio(); if (!slow || r <= 1) return; lighter = true;
      R.setPixelRatio(Math.max(1, r * .7)); R.setSize(W, H, false); if (R2) { R2.setPixelRatio(Math.min(R2.getPixelRatio(), 1.5)); R2.setSize(W, H, false); } dirty = true; };
    // The city is redrawn only while something on it moves: the scroll catching up, the microscope gliding, or the
    // label walking on phones. When everything rests, the last frame stays on screen and the computer does no work.
    const draw = (now, force) => { const dt = Math.min(.1, last ? (now - last) / 1000 : .016); last = now;
      const p0 = p; p += (pT - p) * (still ? 1 : 1 - Math.exp(-dt * 5.7)); if (Math.abs(pT - p) < 1e-5) p = pT;
      const scrolled = force || dirty || p !== p0; dirty = false; if (scrolled && wasScrolled && !force) lighten(dt); wasScrolled = scrolled;
      if (scrolled) update(p, now); if (shadeDue && p === pT) { shadeDue = false; shade2 = true; R.shadowMap.needsUpdate = true; settle = true; }
      let glide = false; if (lensOn > 0) { const x0 = cur ? cur[0] : NaN, y0 = cur ? cur[1] : NaN; lensAt(now, dt); glide = !(Math.abs(cur[0] - x0) < .02 && Math.abs(cur[1] - y0) < .02); }
      if (note) noteAt(p, now);
      if (!still) stepAside();
      const still1 = settle; settle = false; if (!scrolled && !glide && !still1) return;
      // the city itself is drawn again only when the scroll moves it; the magnifier has its own canvas
      if (scrolled || still1 || !R2) { R.setScissorTest(false); R.setViewport(0, 0, W, H);
        if (up && R.shadowMap.needsUpdate) { cam.layers.enable(1); R.setViewport(0, 0, 1, 1); R.render(scene, cam); R.setViewport(0, 0, W, H); cam.layers.set(0); }   // once with the platform, for its shadow on the ground
        R.render(scene, cam); }
      const lens = (Rn, x, y) => { Rn.setScissorTest(true); Rn.setScissor(x, y, LS, LS); Rn.setViewport(x, y, LS, LS); Rn.render(scene, lensCam); Rn.setScissorTest(false); Rn.setViewport(0, 0, W, H); }, lx = cur ? cur[0] - LS / 2 : 0, ly = cur ? H - cur[1] - LS / 2 : 0;
      if (lensOn > 0 && !R2) lens(R, lx, ly);
      if (R2) { const on = focus > .01 || lensOn > 0; canvas.style.filter = focus > .01 && !lighter ? `blur(${focus.toFixed(2)}px)` : ''; cv2.style.opacity = on ? '1' : '0';
        if (on) { if (shade2) { shade2 = false; R2.shadowMap.needsUpdate = true; R2.render(scene, lensCam); }   // the sharp canvas draws its shadows once too
          const bg = scene.background; if (focus > .01) { scene.background = null; cam.layers.set(1); R2.render(scene, cam); cam.layers.set(0); scene.background = bg; } else { R2.setClearColor(0x000000, 0); R2.clear(); } if (lensOn > 0) lens(R2, lx, ly); } }
      if (onFrame && scrolled) onFrame(p); };
    const loop = now => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
    const resize = () => { W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight); copyY = o.copyTop(); R.setSize(W, H, false); if (R2) R2.setSize(W, H, false); frameCam(cam);
      // a walk from company to company, always to the nearest one next; close neighbours are skipped, so every step is a real move
      const way = (out, cs, from) => { out.length = 0; const left = cs.map(c => [c, ...scr(c)]).filter(a => small ? a[2] > 205 : clear(a[2])), D = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
        left.sort((a, b) => from ? D(a, from) - D(b, from) : a[1] - b[1]); if (!left.length) return out.push(joiner);
        for (let a = left.shift(); a; a = left.shift()) { out.push(a[0]); for (let i = left.length - 1; i >= 0; i--) if (!small && D(left[i], a) < 120) left.splice(i, 1); left.sort((x, y) => D(x, a) - D(y, a)); } };
      camAt(1); gtags(); way(ENDS, locked.filter(c => c !== joiner), [joiner, ...scr(joiner)]); camAt(0); way(REST, onScreen);
      tourI = Math.max(0, REST.indexOf(hub)); restT = performance.now(); onAt = null;
      draw(performance.now(), true); };
    if (!small && !still) { addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); }
    resize();
    return { resize, setP(x, jump) { pT = cl(x); if (jump) { p = pT; dirty = true; } }, onFrame(f) { onFrame = f; f(p); },
      show(on) { visible = on; if (on && !still && !raf) { last = 0; dirty = true; raf = requestAnimationFrame(loop); } },
      dispose() { visible = false; cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); o.hud.textContent = ''; if (o.notes) o.notes.textContent = ''; o.tag.innerHTML = '<b></b><span></span><small></small>'; delete o.tag.dataset.k;
        scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } }); sky.dispose(); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); if (R2) { R2.dispose(); if (R2.forceContextLoss) R2.forceContextLoss(); cv2.remove(); } canvas.style.filter = ''; canvas.parentElement.classList.remove('hv-up'); } };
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
  return () => { body.classList.remove('cta-wait'); io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); E.dispose(); E = null;
    canvas.replaceWith(canvas.cloneNode(false)); };   // a fresh canvas (the old one's WebGL context is gone)
}

const sxHero = () => `<section class="sx sxh hv" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="hv-track"><div class="hv-stage">
  <div class="hv-scene" aria-hidden="true"><canvas class="hv-cv"></canvas><i class="hv-vig"></i><i class="hv-fade"></i><div class="hv-hud"></div><div class="hv-notes"></div><div class="hv-lens"><div class="hv-br"><b></b><s></s></div><i class="hv-x"></i><div class="hv-tag hv-note"><b></b><span></span><small></small></div></div></div>
  <div class="hv-copy"><div class="wrap hv-grid">
    <h1 id="sx-h1"><span class="hv-l1">Investing today,</span> <em class="gold-t hv-l2">building for tomorrow</em></h1>
  </div></div>
  <p class="sx-vh">An aerial view over the energy industry: rigs, wind turbines, tanks, solar arrays, pylons, refineries and engineering offices, with glass towers among them for energy technology companies. Some of them, in gold and linked to each other, are the ScaleIQ platform. As you scroll, a gold radar turns around the platform twice. The first round scans for AI and digital technology in energy, and the companies that have it turn dark blue. The second scans for potential to scale further: a few of the dark blue companies turn gold and show the technology they bring. Then those link to the platform at the same time, and the whole platform rises a little and floats as one group.</p>
  <svg id="sx-hero-svg" aria-hidden="true" style="display:none"></svg>
</div></div>
</section>`;

/* Hero start-up: the animation, set up again when the screen crosses between phone and desktop layouts */
function sxHeroInit() {
  let off = sxSearchInit(); const mq = matchMedia('(max-width: 980px)'), remode = () => { off(); off = sxSearchInit(); }; mq.addEventListener('change', remode);
  return () => { mq.removeEventListener('change', remode); off(); };
}
