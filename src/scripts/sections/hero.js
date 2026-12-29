/* Hero "Investing today, building for tomorrow": companies join the ScaleIQ platform (Three.js, light stage).
   The city is the energy industry: rigs, turbines, tanks, solar, pylons, refineries and offices are energy companies; towers with data
   bands are energy technology companies. The gold towers, linked to each other, are the ScaleIQ platform.
   The story, by scroll (T): 1 the platform is there from the first frame, sharp, with the city soft behind it; 2 the city comes into focus and
   one gold scan finds the technology companies, which turn navy; 3 the company under the magnifier turns gold; 4 it links to the platform.
   The magnifier shows one and a half times the size and carries the only label. It moves with the visitor's mouse; left alone, it drifts slowly along the platform and tells the story. A label comes only when it reaches a company.
   Desktop: pinned, driven by scroll. Phones: the same story with a lighter city; the label stands on the company itself. Reduced motion: the last frame, still. */
const SXSEARCH = (() => {
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = cl(t), t * t * (3 - 2 * t));
  const KIND = { wind: ['WIND ENERGY COMPANY', 'WIND FARM OPERATIONS'], rig: ['DRILLING SERVICES COMPANY', 'RIGS AND DRILLING CREWS'], tanks: ['MIDSTREAM OIL & GAS COMPANY', 'STORAGE AND TRANSPORT'],
    solar: ['SOLAR ENERGY COMPANY', 'SOLAR PROJECT DELIVERY'], pylon: ['POWER GRID UTILITY', 'TRANSMISSION NETWORK'], refinery: ['DOWNSTREAM REFINING COMPANY', 'REFINING CAPACITY'] };
  const SERVICES = [['OILFIELD SERVICES COMPANY', 'WELL SITE SERVICES'], ['ENERGY ENGINEERING FIRM', 'PLANT DESIGN'], ['EPC CONTRACTOR', 'LARGE PROJECT BUILDS'], ['ENERGY TRADING COMPANY', 'MARKET ACCESS'], ['ENERGY EQUIPMENT MAKER', 'MANUFACTURING']];
  const TECH = [['UPSTREAM OIL & GAS TECHNOLOGY', 'AI FOR DRILLING'], ['UPSTREAM OIL & GAS TECHNOLOGY', 'RESERVOIR SOFTWARE'], ['POWER & UTILITIES TECHNOLOGY', 'GRID ANALYTICS'],
    ['ENERGY OPERATIONS TECHNOLOGY', 'DIGITAL TWINS'], ['ENERGY ASSET TECHNOLOGY', 'RELIABILITY AI'], ['ENERGY SAFETY TECHNOLOGY', 'SAFETY VISION AI'], ['ENERGY TRANSITION TECHNOLOGY', 'EMISSIONS DATA'],
    ['FIELD SERVICES TECHNOLOGY', 'FIELD MOBILITY APPS'], ['MIDSTREAM TECHNOLOGY', 'PIPELINE MONITORING'], ['ENERGY TRADING TECHNOLOGY', 'TRADING SOFTWARE'], ['OIL & GAS DOMAIN SPECIALISTS', 'DOMAIN CONSULTING'], ['RENEWABLES TECHNOLOGY', 'INDUSTRIAL IOT']];
  // each cluster is one part of the industry, so the city reads as a map of energy
  const CL = [[-40, -30], [-10, 10], [20, -40], [40, 20], [-35, 35], [10, 50], [60, -20], [70, 45], [-60, 0]];
  const SECTOR = [['rig', 'rig', 'tanks', 'refinery'], ['tanks', 'refinery', 'refinery', 'rig'], ['solar', 'solar', 'wind', 'pylon'], ['refinery', 'tanks', 'tanks'],
    ['solar', 'wind', 'solar', 'pylon'], ['rig', 'tanks', 'rig'], ['pylon', 'solar', 'solar'], ['refinery', 'tanks', 'rig'], ['wind', 'solar', 'pylon', 'solar']];
  // the camera: [scroll position, where it stands, what it looks at]. It steps back for the search and stays there, so every company that joins is in view
  const END = [[-14, 60, 86], [8, 2, -8]];
  const KEYS = [[0, ...END], [.05, ...END], [.24, [-18, 68, 97], [9, 1, -7]], [1, [-18, 68, 97], [9, 1, -7]]];
  // when each part of the story happens, in scroll from 0 to 1
  // gold and link: the company under the magnifier. The others follow one by one between more[0] and more[1], each taking less time
  const T = { sharp: [.05, .14], scan: [.13, .36], gold: [.4, .46], link: [.47, .57], more: [.59, .82], soft: [.54, .66], follow: .09 };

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
      if (r < .24) { c.type = 'tech'; c.tech = true; c.s = 1 + rnd() * .35; [c.d, c.str] = TECH[Math.floor(rnd() * TECH.length)]; rnd(); }
      else if (r < .42) { c.type = 'office'; c.s = 1; c.h0 = .8 + Math.pow(rnd(), 2.2) * 5; [c.d, c.str] = SERVICES[Math.floor(rnd() * SERVICES.length)]; }
      else { const S = SECTOR[c.ci]; c.type = S[Math.floor(rnd() * S.length)]; c.s = 1.35 + rnd() * .35; [c.d, c.str] = KIND[c.type]; } });
    // the few that meet the bar: technology companies placed where the last view shows them
    // (desktop: a compact group above the headline, so it reads as one group)
    let joiner = null; const joiners = [], locked = [], ringN = small ? 6 : 10;
    { const tc = new THREE.PerspectiveCamera(34, 1, 1, 700); frameCam(tc, ...(small ? [390, 844] : [4, 3])); tc.position.set(...END[0]); tc.lookAt(V(END[1])); tc.updateMatrixWorld();
      const rc = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
      const PTS = [...Array(ringN)].map((_, k) => { const a = Math.PI - k / ringN * Math.PI * 2; return small ? { x: .66 * Math.cos(a), y: .42 + .24 * Math.sin(a) } : { x: .14 + .5 * Math.cos(a), y: .3 + .21 * Math.sin(a) }; }).concat(small ? [{ x: 0, y: .42 }] : [{ x: -.02, y: .3 }, { x: .3, y: .3 }]);
      const open = c => { const q = new THREE.Vector3(c.x, 2, c.z).project(tc); return Math.abs(q.x) < .84 && q.y > .08 && q.y < .7 && locked.every(l => Math.hypot(l.x - c.x, l.z - c.z) > 9); };   // phones: on screen and not side by side
      PTS.forEach((pt, k) => { rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let best = null, bd = 1e9; field.forEach(c => { if (c.lock || (small && !open(c))) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < bd) { bd = d; best = c; } });
        if (!best.tech) { best.type = 'tech'; best.tech = true; best.s = 1.15; delete best.h0; [best.d, best.str] = TECH[(k * 5) % TECH.length]; }
        best.lock = true; locked.push(best); });
      // the ring follows the order on screen, so its links never cross
      const P = new Map(locked.map(c => { const q = new THREE.Vector3(c.x, 2, c.z).project(tc); return [c, [q.x, q.y]]; })), ring = locked.slice(0, ringN), mid = [0, 1].map(i => ring.reduce((s, c) => s + P.get(c)[i], 0) / ringN);
      const turn = c => Math.atan2(P.get(c)[1] - mid[1], P.get(c)[0] - mid[0]), t0 = turn(ring[0]), back = c => (t0 - turn(c) + Math.PI * 4) % (Math.PI * 2); ring.sort((x, y) => back(x) - back(y)); locked.splice(0, ringN, ...ring);
      // the companies that join during the story, around the platform. The first is the one the magnifier follows
      (small ? [{ x: -.1, y: -.1 }, { x: .66, y: .02 }, { x: -.6, y: .06 }] : [{ x: -.72, y: -.1 }, { x: -.02, y: -.2 }, { x: .42, y: -.14 }, { x: .88, y: .02 }, { x: .9, y: .4 }, { x: -.66, y: .34 }]).forEach(pt => {
        rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let nd = 1e9, best = null; field.forEach(c => { if (c.lock || locked.concat(joiners).some(l => Math.hypot(l.x - c.x, l.z - c.z) < 8)) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < nd) { nd = d; best = c; } });
        if (!best) return; if (small && joiners.length) { best.x = hit.x; best.z = hit.z; for (let i = field.length - 1; i >= 0; i--) if (field[i] !== best && !field[i].lock && Math.hypot(field[i].x - hit.x, field[i].z - hit.z) < 5) field.splice(i, 1); }   // phones are narrow: exactly here, so it is never cut off
        Object.assign(best, { type: 'tech', tech: true, s: 1.25, lock: true, joins: true, k: joiners.length, gd: 0, lk: 0 }); delete best.h0; joiners.push(best); });
      joiner = joiners[0]; joiner.str = 'RESERVOIR SOFTWARE'; ['METHANE MONITORING', 'POWER FORECASTING', 'INTEGRITY ANALYTICS', 'BATTERY ANALYTICS', 'SUBSURFACE IMAGING'].forEach((t, i) => { if (joiners[i + 1]) joiners[i + 1].str = t; });
      // every company of the platform has its own name, and none has the name of the one that joins
      { const free = [...TECH, ['UPSTREAM OIL & GAS TECHNOLOGY', 'WELL PLANNING SOFTWARE']].filter(t => t[1] !== joiner.str && !locked.some(c => c.str === t[1])), seen = new Set([joiner.str]); locked.forEach(c => { if (seen.has(c.str) && free.length) [c.d, c.str] = free.shift(); seen.add(c.str); }); }
      locked.push(...joiners);
      for (let i = field.length - 1; i >= 0; i--) { const c = field[i]; if (!c.lock && joiners.some(j => { const dx = c.x - j.x, dz = c.z - j.z; return Math.abs(dx) < (j.k ? 3 : 4.6) && dz > -3 && dz < (j.k ? 6 : 9); })) field.splice(i, 1); }   // nothing stands in front of them
    }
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
    const ringG = new THREE.RingGeometry(2.1, 2.4, 48);
    locked.forEach(c => { c.h = SHAPE.tech.top * c.s;
      c.bm = new THREE.MeshStandardMaterial({ color: 0xEDF2F8, metalness: .1, roughness: .45, emissive: 0xD8B25A, emissiveIntensity: 0, fog: false }); c.bandM = new THREE.MeshBasicMaterial({ color: 0x8FA6C2, fog: false });
      const g = new THREE.Group(), body = new THREE.Mesh(SHAPE.tech.geo, c.bm); body.castShadow = true; c.g = g; g.add(body, new THREE.Mesh(SHAPE.tech.bands, c.bandM)); g.position.set(c.x, 0, c.z); g.rotation.y = c.ry; g.scale.setScalar(c.s); scene.add(g);
      c.ringM = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0, depthWrite: false }); const ring = new THREE.Mesh(ringG, c.ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, .06, c.z); scene.add(ring); c.ring = ring; });
    // the group: each chosen company links to its neighbours, and light runs between them
    const rodGeo = cyl(1, 1, 1, 8), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), DV = new THREE.Vector3();
    const rod = (m, a, b, r) => { DV.subVectors(b, a); const L = DV.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, DV.normalize()); m.scale.set(r, L, r); };
    const glMat = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0 });
    const GL = [...[...Array(ringN)].map((_, k) => [k, (k + 1) % ringN]), ...(small ? [[6, 0], [6, 2], [6, 4]] : [[10, 11], [10, 0], [10, 3], [10, 7], [11, 2], [11, 5], [11, 8]]),
      // each company that joins links to its two nearest on the platform, the ones that joined before it included
      ...joiners.flatMap(j => { const n = locked.indexOf(j), D = i => Math.hypot(locked[i].x - j.x, locked[i].z - j.z); return [...Array(n).keys()].sort((a, b) => D(a) - D(b)).slice(0, 2).map(i => [n, i]); })]
      .map(([i, j]) => { const m = new THREE.Mesh(rodGeo, glMat); scene.add(m); return { a: locked[i], b: locked[j], m, A: new THREE.Vector3(), B: new THREE.Vector3() }; });
    // the gold scan that crosses the city
    const scanSet = (alongX, rev) => { const mm = p => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, ...p }), flat = w => alongX ? new THREE.PlaneGeometry(w, 300) : new THREE.PlaneGeometry(300, w);
      const wm = mm({ color: 0xD8B25A, side: THREE.DoubleSide }), wall = new THREE.Mesh(new THREE.PlaneGeometry(300, 8), wm); wall.position.y = 4; if (alongX) wall.rotation.y = Math.PI / 2;
      const tm = mm({ map: tex(alongX ? 256 : 1, alongX ? 1 : 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, alongX ? 256 : 0, alongX ? 0 : 256); g.addColorStop(rev ? 1 : 0, 'rgba(216,178,90,0)'); g.addColorStop(rev ? 0 : 1, 'rgba(216,178,90,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) });
      const wake = new THREE.Mesh(flat(22), tm); wake.rotation.x = -Math.PI / 2; wake.position.y = .05;
      const em = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0 }), edge = new THREE.Mesh(flat(.9), em); edge.rotation.x = -Math.PI / 2; edge.position.y = .07; scene.add(wall, wake, edge);
      const ax = alongX ? 'x' : 'z', off = rev ? 11 : -11;
      return (v, k) => { wall.position[ax] = edge.position[ax] = v; wake.position[ax] = v + off; wm.opacity = .42 * k; em.opacity = tm.opacity = k; wall.visible = wake.visible = edge.visible = k > 0; }; };
    const scan = scanSet(true, false);

    /* ---------- the label: what the company does on top, where it stands below. One at a time; on phones it stands on the company itself ---------- */
    const sc = t => { const x = t.toLowerCase().replace(/\bai\b/g, 'AI').replace(/\bepc\b/g, 'EPC').replace(/\biot\b/g, 'IoT'); return x[0].toUpperCase() + x.slice(1); };
    const nameOf = c => sc(c.str), PLATFORM = ['Part of the ScaleIQ platform', 'g'];
    // [words, style]: k = an energy company, g = gold, on the platform or joining it
    const statusOf = c => c.lock && !c.joins || c.joins && c.lk > .85 ? PLATFORM : c.joins && c.gd > .5 ? ['Joining the ScaleIQ platform', 'g'] : c.tech && passA(c) > 3 ? ['Energy technology company', 'k'] : ['Energy company', 'k'];
    const label = (e, c, base) => { const [t, k] = statusOf(c), key = nameOf(c) + '|' + t; if (e.dataset.k === key) return false; e.dataset.k = key; e.className = base + ' ' + k; e.firstChild.textContent = nameOf(c); e.lastChild.textContent = t; return true; };
    const note = small && !still ? document.createElement('div') : null; if (note) { note.className = 'hv-note'; note.innerHTML = '<b></b><span></span>'; (o.notes || o.hud).appendChild(note); }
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
    const KV = KEYS.map(k => [k[0], V(k[1]), V(k[2])]), look = new THREE.Vector3(), v = new THREE.Vector3(); let st = {}, lensOn = 0, copyY = H;
    const camAt = p => { let i = 0; while (i < KV.length - 2 && p > KV[i + 1][0]) i++; const t = ease((p - KV[i][0]) / (KV[i + 1][0] - KV[i][0]));
      cam.position.lerpVectors(KV[i][1], KV[i + 1][1], t); look.lerpVectors(KV[i][2], KV[i + 1][2], t); cam.lookAt(look); cam.updateMatrixWorld(); };
    const passA = c => st.sAx - c.x;
    const flash = (X, b, s) => { if (s > 0 && s < 1 && b > -5 && b < 5) X.lerp(COL.scan, .85 * (1 - Math.abs(b) / 5)); };
    const span = (p, [a, b]) => cl((p - a) / (b - a));
    function update(p, now) {
      const sA = span(p, T.scan);
      joiners.forEach(c => { const at = c.k && T.more[0] + (T.more[1] - T.more[0]) * (c.k - 1) / Math.max(1, joiners.length - 2); c.gd = ease(span(p, c.k ? [at, at + .05] : T.gold)); c.lk = ease(span(p, c.k ? [at + .04, at + .12] : T.link)); });
      focus = 1 - ease(span(p, T.sharp)) + ease(span(p, T.soft)); const pale = .5 * focus;
      st = { sAx: lerp(-110, 105, ease(sA)) }; camAt(p);
      city.forEach(c => { const bA = passA(c), tA = ease(bA / 8);
        if (!c.tech) C.copy(c.type === 'office' ? COL.office : COL.inst).lerp(COL.rest, tA); else C.copy(COL.glass).lerp(COL.found, tA);
        flash(C, bA, sA); if (pale) C.lerp(PALE, pale); IM[c.type].setColorAt(c.i, C);
        if (c.tech) { C.copy(COL.band0).lerp(COL.bandFound, tA); if (pale) C.lerp(PALE, pale); BANDS.setColorAt(c.i, C); } });
      Object.values(IM).forEach(m => { m.instanceColor.needsUpdate = true; }); if (BANDS) BANDS.instanceColor.needsUpdate = true;
      scan(st.sAx, cl(Math.min(sA * 8, (1 - sA) * 8)));
      locked.forEach(c => { const g = c.joins ? c.gd : 1, tA = ease(passA(c) / 8);
        C.copy(COL.glass).lerp(COL.found, c.joins ? tA : 1); if (c.joins) { flash(C, passA(c), sA); C.lerp(PALE, pale * (1 - g)); }
        c.bm.color.copy(C).lerp(COL.gold, g); c.bm.emissiveIntensity = .28 * g; if (c.joins) { c.bm.metalness = lerp(.35, .1, g); c.bm.roughness = lerp(.22, .45, g); } C.copy(COL.band0).lerp(COL.bandFound, c.joins ? tA : 1); if (c.joins) C.lerp(PALE, pale * (1 - g)); c.bandM.color.copy(C).lerp(COL.scan, g); c.ringM.opacity = .9 * g; });
      // once it is gold, the new company is drawn sharp with the rest of the platform
      joiners.forEach(c => { const sharp = c.gd > .02; if (c.sharp !== sharp) { c.sharp = sharp; [...c.g.children, c.ring].forEach(m => sharp ? m.layers.enable(1) : m.layers.disable(1)); } });
      GL.forEach(g => { const { a, b } = g, e = a.joins ? a.lk : 1; g.A.set(a.x, a.h + .3, a.z); g.B.set(b.x, b.h + .3, b.z); B3.lerpVectors(g.A, g.B, Math.max(e, .001));
        rod(g.m, g.A, B3, small ? .14 : .2); g.m.visible = e > .01; }); glMat.opacity = 1;
      lensOn = small || still ? 0 : 1; o.lens.style.opacity = lensOn;
    }

    /* ---------- the magnifier ---------- */
    const LS = 168, ZOOM = 1.5, pos = c => v.set(c.x, c.h * .5, c.z), scr = c => { pos(c).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    let mx = null, my = null, lastMove = -1e9, cur = null, vx = 0, vy = 0, tagW = 0, tagOn = null, tourI = 0, restT = 0, wasMouse = false, ended = false, onC = null, onAt = null;
    const move = e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; lastMove = performance.now(); }, leave = () => { lastMove = -1e9; };
    // left alone, the magnifier drifts from one company of the platform to the next (REST, in the order of a walk)
    const onScreen = [...locked].filter(c => !c.joins), REST = [], ENDS = [], TOP = 84;   // ENDS: the same walk at the end, with the companies that joined
    const clear = y => y > TOP + LS / 2 && y < copyY - LS / 2 - 10;   // between the menu and the text
    const inX = x => Math.min(W - LS / 2 - 12, Math.max(LS / 2 + 12, x)), inY = y => Math.min(copyY - LS / 2 - 10, Math.max(TOP + LS / 2, y));
    const tan = Math.tan, RAD = Math.PI / 180, lensFov = z => 2 * Math.atan(LS / H * tan(cam.fov * RAD / 2) / z) / RAD;   // z = how many times larger than the city around it, on any screen
    const DWELL = 2400, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    // who leads: the mouse while it moves (once it stops, the magnifier settles on the company beside it), then the story, then the slow walk.
    // Gives the company, where to go, the top speed in pixels a second and how eagerly it slows down
    const lead = now => {
      const mouse = now - lastMove < 2600 && mx !== null && my > TOP - 10 && my < copyY;
      if (mouse) { wasMouse = true; const soft = focus > .5; let best = null, bd = 60 * 60;
        (soft ? locked : field).forEach(c => { if (soft && c.joins && c.gd < .5) return; const [x, y] = scr(c), d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd && clear(y)) { bd = d; best = c; } });
        return { c: best, at: best && now - lastMove > 160 ? scr(best) : [inX(mx), inY(my)], top: 2600, gain: 8 }; }
      if (p <= .97) ended = false; else if (onC === joiner && now - restT > DWELL * 1.6) { ended = true; tourI = 0; restT = now; }   // once the company has joined, the walk starts again
      const walk = p < T.follow || ended, WAY = ended ? ENDS : REST;
      if (!walk) { if (p <= .97 || onC !== joiner) restT = now; wasMouse = false; return { c: joiner, at: scr(joiner), top: 460, gain: 2.4 }; }
      if (wasMouse && cur) { wasMouse = false; tourI = WAY.reduce((m, c, i) => far(scr(c), cur) < far(scr(WAY[m]), cur) ? i : m, 0); restT = now; }   // after the mouse, it carries on from the nearest company
      const c = WAY[tourI % WAY.length], at = scr(c); if (cur && far(cur, at) > 6) restT = now; else if (now - restT > DWELL) { restT = now; tourI = (tourI + 1) % WAY.length; }
      return { c, at, top: 95, gain: 1.5 }; };
    const eye = new THREE.Vector3();
    const lensAt = (now, dt) => { const { c, at, top, gain } = lead(now);
      if (!cur) { cur = [inX(at[0] - 150), inY(at[1] + 95)]; vx = vy = 0; }   // it starts beside the platform, over the city, and moves in
      else if (c && c === onC && onAt) { cur[0] += at[0] - onAt[0]; cur[1] += at[1] - onAt[1]; if (wasMouse && now - lastMove <= 160) { cur[0] -= at[0] - onAt[0]; cur[1] -= at[1] - onAt[1]; } }   // when the camera moves, it stays with its company
      onC = c; onAt = at;
      const d = far(at, cur), sp = Math.min(top, d * gain), a = 1 - Math.exp(-dt * (wasMouse ? 22 : 4)); vx += ((d ? (at[0] - cur[0]) / d : 0) * sp - vx) * a; vy += ((d ? (at[1] - cur[1]) / d : 0) * sp - vy) * a;
      cur[0] += vx * dt; cur[1] += vy * dt;
      // the label comes only when the magnifier has reached a company, and goes as it leaves
      const tag = o.tag, dc = c ? far(scr(c), cur) : 1e9, on = c && dc < (tagOn === c ? 48 : 26) && Math.hypot(vx, vy) < 220;
      if (on) { const fresh = tagOn !== c; if (fresh) tag.dataset.k = '';
        if (label(tag, c, 'hv-tag hv-note in')) { tagW = tag.offsetWidth; tag.style.animation = 'none'; void tag.offsetWidth; tag.style.animation = ''; }
        if (fresh) tag.lft = cur[0] > W - LS / 2 - tagW - 40 || (c.lock && !c.joins && cur[0] < W * .45 && cur[0] > LS / 2 + tagW + 40);   // near the right edge, and on the platform's left end, the label stands on the left
        tag.classList.toggle('lft', !!tag.lft); tagOn = c;
      } else if (tagOn) { tagOn = null; tag.classList.remove('in'); }
      o.lens.style.transform = `translate(${cur[0] - LS / 2}px, ${cur[1] - LS / 2}px)`;
      eye.set(cur[0] / W * 2 - 1, 1 - cur[1] / H * 2, .5).unproject(cam); lensCam.position.copy(cam.position); lensCam.lookAt(eye);   // it always shows what is under it
      lensCam.fov = lensFov(ZOOM); lensCam.updateProjectionMatrix();
    };

    /* ---------- sizing and drawing ---------- */
    let pT = still ? 1 : 0, p = pT, raf = 0, visible = false, last = 0, onFrame = null, dirty = true;
    // The city is redrawn only while something on it moves: the scroll catching up, the microscope gliding, or the
    // label walking on phones. When everything rests, the last frame stays on screen and the computer does no work.
    const draw = (now, force) => { const dt = Math.min(.1, last ? (now - last) / 1000 : .016); last = now;
      const p0 = p; p += (pT - p) * (still ? 1 : 1 - Math.exp(-dt * 5.7)); if (Math.abs(pT - p) < 1e-5) p = pT;
      const scrolled = force || dirty || p !== p0; dirty = false;
      if (scrolled) update(p, now);
      let glide = false; if (lensOn > 0) { const x0 = cur ? cur[0] : NaN, y0 = cur ? cur[1] : NaN; lensAt(now, dt); glide = !(Math.abs(cur[0] - x0) < .02 && Math.abs(cur[1] - y0) < .02); }
      if (note) noteAt(p, now);
      if (!scrolled && !glide) return;
      // the city itself is drawn again only when the scroll moves it; the magnifier has its own canvas
      if (scrolled || !R2) { R.setScissorTest(false); R.setViewport(0, 0, W, H); R.render(scene, cam); }
      const lens = (Rn, x, y) => { Rn.setScissorTest(true); Rn.setScissor(x, y, LS, LS); Rn.setViewport(x, y, LS, LS); Rn.render(scene, lensCam); Rn.setScissorTest(false); Rn.setViewport(0, 0, W, H); }, lx = cur ? cur[0] - LS / 2 : 0, ly = cur ? H - cur[1] - LS / 2 : 0;
      if (lensOn > 0 && !R2) lens(R, lx, ly);
      if (R2) { const on = focus > .01 || lensOn > 0; canvas.style.filter = focus > .01 ? `blur(${focus.toFixed(2)}px)` : ''; cv2.style.opacity = on ? '1' : '0';
        if (on) { if (shade2) { shade2 = false; R2.shadowMap.needsUpdate = true; R2.render(scene, lensCam); }   // the sharp canvas draws its shadows once too
          const bg = scene.background; if (focus > .01) { scene.background = null; cam.layers.set(1); R2.render(scene, cam); cam.layers.set(0); scene.background = bg; } else { R2.setClearColor(0x000000, 0); R2.clear(); } if (lensOn > 0) lens(R2, lx, ly); } }
      if (onFrame && scrolled) onFrame(p); };
    const loop = now => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
    const resize = () => { W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight); copyY = o.copyTop(); R.setSize(W, H, false); if (R2) R2.setSize(W, H, false); frameCam(cam);
      // a walk from company to company, always to the nearest one next; close neighbours are skipped, so every step is a real move
      const way = (out, cs, from) => { out.length = 0; const left = cs.map(c => [c, ...scr(c)]).filter(a => small ? a[2] > 205 : clear(a[2])), D = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
        left.sort((a, b) => from ? D(a, from) - D(b, from) : a[1] - b[1]); if (!left.length) return out.push(joiner);
        for (let a = left.shift(); a; a = left.shift()) { out.push(a[0]); for (let i = left.length - 1; i >= 0; i--) if (!small && D(left[i], a) < 120) left.splice(i, 1); left.sort((x, y) => D(x, a) - D(y, a)); } };
      camAt(1); way(ENDS, locked.filter(c => c !== joiner), [joiner, ...scr(joiner)]); camAt(0); way(REST, onScreen);
      tourI = 0; restT = performance.now(); onAt = null;
      draw(performance.now(), true); };
    if (!small && !still) { addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); }
    resize();
    return { resize, setP(x, jump) { pT = cl(x); if (jump) { p = pT; dirty = true; } }, onFrame(f) { onFrame = f; f(p); },
      show(on) { visible = on; if (on && !still && !raf) { last = 0; dirty = true; raf = requestAnimationFrame(loop); } },
      dispose() { visible = false; cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); o.hud.textContent = ''; if (o.notes) o.notes.textContent = ''; o.tag.innerHTML = '<b></b><span></span>'; delete o.tag.dataset.k;
        scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } }); sky.dispose(); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); if (R2) { R2.dispose(); if (R2.forceContextLoss) R2.forceContextLoss(); cv2.remove(); } canvas.style.filter = ''; } };
  }
  return { create };
})();

/* Hero wiring: the scene follows the scroll while the hero is pinned. */
function sxSearchInit() {
  const hero = document.getElementById('top'), $ = s => hero.querySelector(s); if (!hero || !$('.hv-cv')) return () => {};
  const track = $('.hv-track'), canvas = $('.hv-cv'), copy = $('.hv-copy');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 980px)').matches; hero.classList.toggle('hv-still', still);
  let E = null; try { E = SXSEARCH.create(canvas, { small, still, lens: $('.hv-lens'), tag: $('.hv-tag'), hud: $('.hv-hud'), notes: $('.hv-notes'), copyTop: () => copy.offsetTop }); } catch (e) { E = null; }
  if (!E) { hero.classList.add('hv-still'); return () => hero.classList.remove('hv-still'); }
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const scrollP = () => { const span = track.offsetHeight - canvas.clientHeight; return span > 0 ? cl(-track.getBoundingClientRect().top / span) : 0; };
  // the menu's "Talk to us" button comes in as the company turns gold
  const CTA_AT = .41, body = document.body, cta = () => body.classList.toggle('cta-wait', !still && scrollP() < CTA_AT);
  cta();
  const onScroll = () => { cta(); if (!still) E.setP(scrollP()); }, onResize = () => { E.resize(); onScroll(); };
  const io = new IntersectionObserver(es => E.show(es[es.length - 1].isIntersecting)); io.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize); if (document.fonts) document.fonts.ready.then(() => { if (E) E.resize(); });
  if (!still) E.setP(scrollP(), true);
  return () => { body.classList.remove('cta-wait'); io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); E.dispose(); E = null;
    canvas.replaceWith(canvas.cloneNode(false)); };   // a fresh canvas (the old one's WebGL context is gone)
}

const sxHero = () => `<section class="sx sxh hv" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="hv-track"><div class="hv-stage">
  <div class="hv-scene" aria-hidden="true"><canvas class="hv-cv"></canvas><i class="hv-vig"></i><i class="hv-fade"></i><div class="hv-hud"></div><div class="hv-notes"></div><div class="hv-lens"><div class="hv-br"><b></b><s></s></div><i class="hv-x"></i><div class="hv-tag hv-note"><b></b><span></span></div></div></div>
  <div class="hv-copy"><div class="wrap hv-grid">
    <h1 id="sx-h1"><span class="hv-l1">Investing today,</span> <em class="gold-t hv-l2">building for tomorrow</em></h1>
  </div></div>
  <p class="sx-vh">An aerial view over the energy industry: rigs, wind turbines, tanks, solar arrays, pylons, refineries and engineering offices, with glass towers among them for energy technology companies. Some of them, in gold and linked to each other, are the ScaleIQ platform. As you scroll, a gold light crosses the city and finds the technology companies; one by one, several of them turn gold and link to the platform.</p>
  <svg id="sx-hero-svg" aria-hidden="true" style="display:none"></svg>
</div></div>
</section>`;

/* Hero start-up: the animation, set up again when the screen crosses between phone and desktop layouts */
function sxHeroInit() {
  let off = sxSearchInit(); const mq = matchMedia('(max-width: 980px)'), remode = () => { off(); off = sxSearchInit(); }; mq.addEventListener('change', remode);
  return () => { mq.removeEventListener('change', remode); off(); };
}
