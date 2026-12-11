/* Mockup copy of the hero city engine (scripts/sections/hero.js) with two additions: lens(), a magnified view drawn on top of the city, and auto(), which plays the live home hero story on this manual page.
   Used only by hero-journey-lens.html. Not loaded by the site. */
/* Hero "Investing today, building for tomorrow": the search for energy technology companies (Three.js, light stage).
   The market is the energy industry. Installations (rigs, turbines, tanks, solar, pylons, refineries) and white offices are energy
   companies; glass towers with lit data bands are energy technology companies. Scrolling runs three gold scans over the city:
   strength, assessment, shortlist. The few that remain turn gold and link up as one group.
   The cursor is a microscope that snaps to the nearest company and shows what ScaleIQ has learned about it so far.
   Desktop: pinned, driven by scroll. Phones: the same story with a lighter city and no microscope. Reduced motion: the last frame, still. */
const SXSEARCH = (() => {
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = cl(t), t * t * (3 - 2 * t));
  const KIND = { wind: ['WIND ENERGY COMPANY', 'WIND FARM OPERATIONS'], rig: ['DRILLING SERVICES COMPANY', 'RIGS AND DRILLING CREWS'], tanks: ['MIDSTREAM OIL & GAS COMPANY', 'STORAGE AND TRANSPORT'],
    solar: ['SOLAR ENERGY COMPANY', 'SOLAR PROJECT DELIVERY'], pylon: ['POWER GRID UTILITY', 'TRANSMISSION NETWORK'], refinery: ['DOWNSTREAM REFINING COMPANY', 'REFINING CAPACITY'] };
  const SERVICES = [['OILFIELD SERVICES COMPANY', 'WELL SITE SERVICES'], ['ENERGY ENGINEERING FIRM', 'PLANT DESIGN'], ['EPC CONTRACTOR', 'LARGE PROJECT BUILDS'], ['ENERGY TRADING COMPANY', 'MARKET ACCESS'], ['ENERGY EQUIPMENT MAKER', 'MANUFACTURING']];
  const TECH = [['UPSTREAM OIL & GAS TECHNOLOGY', 'AI FOR DRILLING'], ['UPSTREAM OIL & GAS TECHNOLOGY', 'RESERVOIR SOFTWARE'], ['POWER & UTILITIES TECHNOLOGY', 'GRID ANALYTICS'],
    ['ENERGY OPERATIONS TECHNOLOGY', 'DIGITAL TWINS'], ['ENERGY ASSET TECHNOLOGY', 'RELIABILITY AI'], ['ENERGY SAFETY TECHNOLOGY', 'SAFETY VISION AI'], ['ENERGY TRANSITION TECHNOLOGY', 'EMISSIONS DATA'],
    ['FIELD SERVICES TECHNOLOGY', 'FIELD MOBILITY APPS'], ['MIDSTREAM TECHNOLOGY', 'PIPELINE MONITORING'], ['ENERGY TRADING TECHNOLOGY', 'TRADING SOFTWARE'], ['OIL & GAS DOMAIN SPECIALISTS', 'DOMAIN CONSULTING'], ['RENEWABLES TECHNOLOGY', 'INDUSTRIAL IOT']];
  const WHY = ['NOT YET PROFITABLE', 'DOMAIN DEPTH STILL GROWING', 'DELIVERY RECORD TOO SHORT', 'NOT A STRATEGIC FIT TODAY'];
  // each cluster is one part of the industry, so the city reads as a map of energy
  const CL = [[-40, -30], [-10, 10], [20, -40], [40, 20], [-35, 35], [10, 50], [60, -20], [70, 45], [-60, 0]];
  const SECTOR = [['rig', 'rig', 'tanks', 'refinery'], ['tanks', 'refinery', 'refinery', 'rig'], ['solar', 'solar', 'wind', 'pylon'], ['refinery', 'tanks', 'tanks'],
    ['solar', 'wind', 'solar', 'pylon'], ['rig', 'tanks', 'rig'], ['pylon', 'solar', 'solar'], ['refinery', 'tanks', 'rig'], ['wind', 'solar', 'pylon', 'solar']];
  const END = [[-14, 60, 86], [8, 2, -8]];
  const KEYS = [[0, [-30, 92, 128], [10, 0, -6]], [.06, [-28, 88, 122], [10, 0, -6]], [.3, [-16, 62, 86], [12, 0, -6]], [.52, [-10, 52, 72], [8, 1, -8]], [.64, [-10, 52, 72], [8, 2, -8]], [1, ...END]];
  // the two homepages: the camera flies from the chooser card's picture [0] into its part of the city [1]
  // clients: down among the rigs, tanks and refineries they run; founders: onto the gold group of ScaleIQ companies
  const FOCUS = { clients: [[[-46, 40, 66], [-8, 2, 4]], [[-30, 17, 36], [-8, 3, 6]]], founders: [[[-30, 92, 128], [10, 0, -6]], END] };
  const FOCUS_P = { clients: 0, founders: 1 };   // clients: the industry as it is, before any scan; founders: the chosen companies in gold, linked up

  /* o: { small: phone version, still: last frame only, lens, tag, hud: the elements over the canvas, copyTop(): where the text starts } */
  function create(canvas, o) {
    if (typeof THREE === 'undefined') return null;
    let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    const small = !!o.small, still = !!o.still, V = a => new THREE.Vector3(...a);
    let W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight);
    R.setPixelRatio(small ? Math.min(1.5, devicePixelRatio || 1) : Math.min(2, Math.max(1.5, devicePixelRatio || 1)));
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
      if (r < .24) { c.type = 'tech'; c.tech = true; c.s = 1 + rnd() * .35; [c.d, c.str] = TECH[Math.floor(rnd() * TECH.length)]; c.why = WHY[Math.floor(rnd() * WHY.length)]; }
      else if (r < .42) { c.type = 'office'; c.s = 1; c.h0 = .8 + Math.pow(rnd(), 2.2) * 5; [c.d, c.str] = SERVICES[Math.floor(rnd() * SERVICES.length)]; }
      else { const S = SECTOR[c.ci]; c.type = S[Math.floor(rnd() * S.length)]; c.s = 1.35 + rnd() * .35; [c.d, c.str] = KIND[c.type]; } });
    // the few that meet the bar: Oges, plus technology companies placed where the last view shows them
    const locked = [], ringN = small ? 6 : 10;
    { const tc = new THREE.PerspectiveCamera(34, 1, 1, 700); frameCam(tc, ...(small ? [390, 844] : [4, 3])); tc.position.set(...END[0]); tc.lookAt(V(END[1])); tc.updateMatrixWorld();
      const rc = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
      const PTS = [...Array(ringN)].map((_, k) => { const a = Math.PI - k / ringN * Math.PI * 2; return small ? { x: .66 * Math.cos(a), y: .42 + .24 * Math.sin(a) } : { x: .08 + .8 * Math.cos(a), y: .2 + .3 * Math.sin(a) }; }).concat(small ? [{ x: 0, y: .42 }] : [{ x: -.22, y: .2 }, { x: .38, y: .2 }]);
      const open = c => { const q = new THREE.Vector3(c.x, 2, c.z).project(tc); return Math.abs(q.x) < .84 && q.y > .08 && q.y < .7 && locked.every(l => Math.hypot(l.x - c.x, l.z - c.z) > 9); };   // phones: on screen and not side by side
      PTS.forEach((pt, k) => { rc.setFromCamera(pt, tc); rc.ray.intersectPlane(plane, hit);
        let best = null, bd = 1e9; field.forEach(c => { if (c.lock || (small && !open(c))) return; const d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < bd) { bd = d; best = c; } });
        if (!best.tech) { best.type = 'tech'; best.tech = true; best.s = 1.15; delete best.h0; [best.d, best.str] = TECH[(k * 5) % TECH.length]; }
        best.lock = 'SELECTED BY SCALEIQ'; locked.push(best); });
      // the ring follows the order on screen, so its links never cross
      const P = new Map(locked.map(c => { const q = new THREE.Vector3(c.x, 2, c.z).project(tc); return [c, [q.x, q.y]]; })), ring = locked.slice(0, ringN), mid = [0, 1].map(i => ring.reduce((s, c) => s + P.get(c)[i], 0) / ringN);
      const turn = c => Math.atan2(P.get(c)[1] - mid[1], P.get(c)[0] - mid[0]), t0 = turn(ring[0]), back = c => (t0 - turn(c) + Math.PI * 4) % (Math.PI * 2); ring.sort((x, y) => back(x) - back(y)); locked.splice(0, ringN, ...ring);
      const a = locked[0]; a.d = 'OGES · UPSTREAM OIL & GAS TECHNOLOGY'; a.str = 'UPSTREAM SOFTWARE AND AI'; a.lock = 'ALREADY PART OF SCALEIQ'; }
    // what ScaleIQ learns about each technology company: on its radar, good potential, or not for us; then in progress / under review
    field.forEach(c => { if (!c.tech) return; if (c.lock) { c.cat = 'pot'; return; }
      const r = rnd(); c.cat = r < .3 ? 'out' : r < .65 ? 'radar' : 'pot'; c.status = c.cat === 'pot' && rnd() < .7 ? 'IN PROGRESS' : 'UNDER REVIEW'; });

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
    const COL = Object.fromEntries(Object.entries({ office: 0xE3EAF2, inst: 0xF4F7FA, glass: 0xEDF2F8, known: 0xB6C6DA, out: 0x94A2B6, radar: 0x4E6C94, pot: 0x1F3B5E, review: 0x8095B0,
      band0: 0x8FA6C2, bandKnown: 0x5F7FA8, bandOut: 0xBAC4D1, bandRadar: 0xA9C1DE, bandPot: 0xD8B25A, scan: 0xF0D594, gold: 0xD8B25A }).map(([k, v]) => [k, new THREE.Color(v)]));
    // the chosen companies have their own meshes, so each can change colour as a scan passes it
    const ringG = new THREE.RingGeometry(2.1, 2.4, 48);
    locked.forEach(c => { c.h = SHAPE.tech.top * c.s;
      c.bm = new THREE.MeshStandardMaterial({ color: 0xEDF2F8, metalness: .1, roughness: .45, emissive: 0xD8B25A, emissiveIntensity: 0, fog: false }); c.bandM = new THREE.MeshBasicMaterial({ color: 0x8FA6C2, fog: false });
      const g = new THREE.Group(), body = new THREE.Mesh(SHAPE.tech.geo, c.bm); body.castShadow = true; g.add(body, new THREE.Mesh(SHAPE.tech.bands, c.bandM)); g.position.set(c.x, 0, c.z); g.rotation.y = c.ry; g.scale.setScalar(c.s); scene.add(g); c.grp = g;
      c.ringM = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0, depthWrite: false }); const ring = new THREE.Mesh(ringG, c.ringM); ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, .06, c.z); scene.add(ring); });
    // the group: each chosen company links to its neighbours, and light runs between them
    const rodGeo = cyl(1, 1, 1, 8), dotGeo = new THREE.SphereGeometry(.22, 10, 8), A3 = new THREE.Vector3(), B3 = new THREE.Vector3(), DV = new THREE.Vector3();
    const rod = (m, a, b, r) => { DV.subVectors(b, a); const L = DV.length(); m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, DV.normalize()); m.scale.set(r, L, r); };
    const glMat = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0 }), glDot = new THREE.MeshBasicMaterial({ color: 0xFFF3D2 });
    const GL = [...[...Array(ringN)].map((_, k) => [k, (k + 1) % ringN]), ...(small ? [[6, 0], [6, 2], [6, 4]] : [[10, 11], [10, 0], [10, 3], [10, 7], [11, 2], [11, 5], [11, 8]])]
      .map(([i, j]) => { const m = new THREE.Mesh(rodGeo, glMat), dot = new THREE.Mesh(dotGeo, glDot); scene.add(m, dot); return { a: locked[i], b: locked[j], m, dot }; });
    // three scans: strength, assessment, shortlist
    const scanSet = (alongX, rev) => { const mm = p => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, ...p }), flat = w => alongX ? new THREE.PlaneGeometry(w, 300) : new THREE.PlaneGeometry(300, w);
      const wm = mm({ color: 0xD8B25A, side: THREE.DoubleSide }), wall = new THREE.Mesh(new THREE.PlaneGeometry(300, 8), wm); wall.position.y = 4; if (alongX) wall.rotation.y = Math.PI / 2;
      const tm = mm({ map: tex(alongX ? 256 : 1, alongX ? 1 : 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, alongX ? 256 : 0, alongX ? 0 : 256); g.addColorStop(rev ? 1 : 0, 'rgba(216,178,90,0)'); g.addColorStop(rev ? 0 : 1, 'rgba(216,178,90,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) });
      const wake = new THREE.Mesh(flat(22), tm); wake.rotation.x = -Math.PI / 2; wake.position.y = .05;
      const em = new THREE.MeshBasicMaterial({ color: 0xD8B25A, transparent: true, opacity: 0 }), edge = new THREE.Mesh(flat(.9), em); edge.rotation.x = -Math.PI / 2; edge.position.y = .07; scene.add(wall, wake, edge);
      const ax = alongX ? 'x' : 'z', off = rev ? 11 : -11;
      return (v, k) => { wall.position[ax] = edge.position[ax] = v; wake.position[ax] = v + off; wm.opacity = .42 * k; em.opacity = tm.opacity = k; wall.visible = wake.visible = edge.visible = k > 0; }; };
    const scanA = scanSet(true, false), scanB = scanSet(false, false), scanC = scanSet(true, true);
    const brs = locked.map(() => { const d = document.createElement('div'); d.className = 'hv-br'; d.innerHTML = '<b></b><s></s>'; o.hud.appendChild(d); return d; });
    /* ---------- decision tags (as on the live site, Dec 2026): as each scan passes, three companies near it say what ScaleIQ decided about them ----------
       scan 1 finds out what each company is, scan 2 keeps the technology companies with potential, scan 3 makes the shortlist;
       then the chosen ones are selected. Plain words, sentence case, so a first-time visitor can follow the search. */
    const sc = t => { const x = t.toLowerCase().replace(/\bai\b/g, 'AI').replace(/\bepc\b/g, 'EPC').replace(/\biot\b/g, 'IoT'); return x[0].toUpperCase() + x.slice(1); };
    const nameOf = c => c.tech ? sc(c.str) : sc(c.d);
    const SCANS = [{ p0: .06, p1: .22, pass: c => passA(c), pick: ['tech', 'energy', 'tech'],
        say: c => [nameOf(c), c.tech ? 'Energy technology company' : 'Energy company', c.tech ? 'k' : ''] },
      { p0: .22, p1: .38, pass: c => passB(c), pick: ['energy', 'techOut', 'techGood'],
        say: c => !c.tech ? [nameOf(c), 'Not a technology company · not for us', 'x'] : c.cat === 'out' ? [nameOf(c), sc(c.why) + ' · not for us', 'x'] : [nameOf(c), c.cat === 'radar' ? 'On our radar' : 'Good potential', 'k'] },
      { p0: .38, p1: .53, pass: c => passC(c), pick: ['chosen', 'review', 'chosen'],
        say: c => [nameOf(c), c.lock ? 'Shortlisted' : c.status === 'UNDER REVIEW' ? 'Under review' : 'In progress', c.lock ? 'c' : 'k'] },
      { p0: .53, p1: .615, pass: () => 99, pick: ['chosen', 'chosen'],
        say: c => [nameOf(c), 'Selected by ScaleIQ', 'g'] }];
    const KINDS = { tech: c => c.tech && !c.lock && c.cat !== 'out', techOut: c => c.tech && !c.lock && c.cat === 'out', techGood: c => c.tech && !c.lock && c.cat !== 'out',
      energy: c => !c.tech, chosen: c => !!c.lock, review: c => c.tech && !c.lock && c.cat !== 'out' };
    const pool = (small ? [0, 1] : [0, 1, 2]).map(() => { const e = document.createElement('div'); e.className = 'hv-note'; e.innerHTML = '<b></b><span></span>'; (o.notes || o.hud).appendChild(e); return { e, c: null, k: '' }; });
    let shown3 = -1, picks = [];
    const top3 = c => v.set(c.x, (c.h || 4) + 1.2, c.z).project(cam), onScr = q => [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H];
    const choose3 = si => { const S = SCANS[si], all = field.map(c => { const q = top3(c); const [x, y] = onScr(q); return { c, x, y, ok: q.z < 1 && x > W * .06 && x < W * .9 && y > 120 && y < copyY - 70 }; }).filter(a => a.ok);
      const out = []; S.pick.forEach(kind => { let best = null, bd = -1; all.forEach(a => { if (!KINDS[kind](a.c) || out.includes(a)) return; const d = out.length ? Math.min(...out.map(b => Math.hypot(a.x - b.x, a.y - b.y))) : 1e6 - Math.abs(a.x - W * .4); if (d > bd) { bd = d; best = a; } }); if (best) out.push(best); });
      return out.slice(0, pool.length).map(a => a.c); };
    const notesAt = p => { let si = -1; if (!MAN || AUTO) SCANS.forEach((S, i) => { if (p >= S.p0 && p < S.p1) si = i; });
      if (si !== shown3) { shown3 = si; picks = si < 0 ? [] : choose3(si); pool.forEach((n, i) => { n.c = picks[i] || null; n.e.classList.remove('on'); if (!n.c) return; const [t1, t2, k] = SCANS[si].say(n.c); n.e.className = 'hv-note' + (k ? ' ' + k : ''); n.e.firstChild.textContent = t1; n.e.lastChild.textContent = t2; }); }
      pool.forEach(n => { if (!n.c || si < 0) { n.e.style.opacity = 0; return; } const S = SCANS[si], b = S.pass(n.c), fade = 1 - cl((p - (S.p1 - .012)) / .012), op = cl((b - 2) / 5) * fade;
        const [x0, y0] = onScr(top3(n.c)), y = Math.max(n.e.offsetHeight + 96, y0), hw = n.e.offsetWidth / 2 + 10, x = Math.min(W - hw, Math.max(hw, x0)); n.e.style.opacity = (y < copyY - 30 ? op : 0).toFixed(3); n.e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; }); };

    /* ---------- the scroll story ---------- */
    const KV = KEYS.map(k => [k[0], V(k[1]), V(k[2])]), look = new THREE.Vector3(), v = new THREE.Vector3(); let st = {}, lensOn = 0, copyY = H;
    const FOC = o.focus ? FOCUS[o.focus].map(k => [V(k[0]), V(k[1])]) : null; let fly0 = 0;
    let AUTO = false;   // mockup: auto(true) plays the live home hero story (its camera path, scans and microscope) even on a manual page
    const MAN = o.manual ? [V([-30, 92, 128]), V([10, 0, -6])] : null;   // a page that moves the camera itself (setView), e.g. the hero journey mockup
    const camAt = p => { if (MAN && !AUTO) { cam.position.copy(MAN[0]); cam.lookAt(MAN[1]); cam.updateMatrixWorld(); return; }
      if (FOC) { const t = still ? 1 : fly0 ? ease((performance.now() - fly0) / 2600) : 0;
        cam.position.lerpVectors(FOC[0][0], FOC[1][0], t); look.lerpVectors(FOC[0][1], FOC[1][1], t); cam.lookAt(look); cam.updateMatrixWorld(); return; }
      let i = 0; while (i < KV.length - 2 && p > KV[i + 1][0]) i++; const t = ease((p - KV[i][0]) / (KV[i + 1][0] - KV[i][0]));
      cam.position.lerpVectors(KV[i][1], KV[i + 1][1], t); look.lerpVectors(KV[i][2], KV[i + 1][2], t); cam.lookAt(look); cam.updateMatrixWorld(); };
    const passA = c => st.sAx - c.x, passB = c => st.sBz - c.z, passC = c => c.x - st.sCx;
    // each scan adds one line to the tag, and only once it has passed that company
    const verdict = c => { const L = [[c.d, '']];
      if (passA(c) < 3) return L;
      L.push(['STRENGTH · ' + c.str, '']);
      if (c.lock && st.build > .5) { L.push(['PART OF THE SCALEIQ GROUP', 'g']); return L; }
      if (passB(c) < 3) return L;
      if (!c.tech) { L.push(['NOT A TECHNOLOGY COMPANY · NOT FOR US', 'o']); return L; }
      if (c.cat === 'out') { L.push([c.why + ' · NOT FOR US', 'o']); return L; }
      if (passC(c) < 3) { L.push([c.cat === 'radar' ? 'ON OUR RADAR' : 'GOOD POTENTIAL', 'c']); return L; }
      if (c.lock) L.push(st.choose < .5 ? ['SHORTLISTED', 'c'] : [c.lock, 'g']); else L.push([c.status, c.status === 'UNDER REVIEW' ? 'o' : 'c']);
      return L; };
    const flash = (X, b, s) => { if (s > 0 && s < 1 && b > -5 && b < 5) X.lerp(COL.scan, .85 * (1 - Math.abs(b) / 5)); };
    function update(p, now) {
      const sA = cl((p - .06) / .14), sB = cl((p - .22) / .14), sC = cl((p - .38) / .14), choose = ease((p - .53) / .05), build = cl((p - .62) / .3), linkT = ease(build / .6);
      st = { sAx: lerp(-110, 105, ease(sA)), sBz: lerp(-95, 80, ease(sB)), sCx: lerp(105, -110, ease(sC)), choose, build }; camAt(p);
      city.forEach(c => { const bA = passA(c), bB = passB(c), bC = passC(c), tA = ease(bA / 8), tB = ease(bB / 8), tC = ease(bC / 8), out = !c.tech || c.cat === 'out';
        C.copy(c.type === 'office' ? COL.office : c.tech ? COL.glass : COL.inst).lerp(COL.known, tA).lerp(out ? COL.out : c.cat === 'radar' ? COL.radar : COL.pot, tB);
        if (!out && c.status === 'UNDER REVIEW') C.lerp(COL.review, tC);
        flash(C, bA, sA); flash(C, bB, sB); if (!out) flash(C, bC, sC); IM[c.type].setColorAt(c.i, C);
        if (c.tech) { C.copy(COL.band0).lerp(COL.bandKnown, tA).lerp(out ? COL.bandOut : c.cat === 'radar' ? COL.bandRadar : COL.bandPot, tB); if (!out && c.status === 'UNDER REVIEW') C.lerp(COL.bandRadar, tC); BANDS.setColorAt(c.i, C); } });
      Object.values(IM).forEach(m => { m.instanceColor.needsUpdate = true; }); if (BANDS) BANDS.instanceColor.needsUpdate = true;
      const sv = s => cl(Math.min(s * 8, (1 - s) * 8)); scanA(st.sAx, sv(sA)); scanB(st.sBz, sv(sB)); scanC(st.sCx, sv(sC));
      locked.forEach((c, k) => { const tA = ease(passA(c) / 8), tB = ease(passB(c) / 8), tC = ease(passC(c) / 8);
        C.copy(COL.glass).lerp(COL.known, tA).lerp(COL.pot, tB); flash(C, passA(c), sA); flash(C, passB(c), sB); flash(C, passC(c), sC); c.bm.color.copy(C).lerp(COL.gold, choose); c.bm.emissiveIntensity = .28 * choose;
        c.bandM.color.copy(COL.band0).lerp(COL.bandKnown, tA).lerp(COL.bandPot, tB).lerp(COL.scan, tC); c.ringM.opacity = .9 * tC;
        // brackets on the chosen, from the moment they meet the bar until the group links up
        const op = choose * (1 - cl(build * 3)), b = brs[k].style; if (op < .01) { b.display = 'none'; return; }
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of [[-.9, 0, -.9], [.9, 0, .9], [-.9, 1, -.9], [.9, 1, .9], [.9, 0, -.9], [-.9, 1, .9]]) { v.set(c.x + q[0], q[1] * c.h, c.z + q[2]).project(cam);
          const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
        Object.assign(b, { left: x0 - 9 + 'px', top: y0 - 9 + 'px', width: x1 - x0 + 18 + 'px', height: y1 - y0 + 18 + 'px', opacity: op, display: y1 + 12 > copyY ? 'none' : 'block' }); });
      GL.forEach((g, k) => { const { a, b } = g, e = cl(linkT * 1.8 - k * .05); A3.set(a.x, a.h + .3, a.z); B3.set(b.x, b.h + .3, b.z); B3.lerpVectors(A3, B3, Math.max(e, .001));
        rod(g.m, A3, B3, .09); g.m.visible = e > .01; g.dot.position.lerpVectors(A3, B3, ((now / 2200) + k * .31) % 1); g.dot.visible = e >= 1; }); glMat.opacity = .95 * linkT;
      notesAt(p);
      lensOn = EXT ? EXT.op : small || still || FOC || (MAN && !AUTO) ? 0 : 1 - cl((build - .1) / .15); o.lens.style.opacity = lensOn;
    }

    /* ---------- the microscope ---------- */
    const LS = 132, pos = c => v.set(c.x, c.h * .5, c.z), scr = c => { pos(c).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    let mx = null, my = null, lastMove = -1e9, cur = null, shown = '', tourI = 0, tourT = 0;
    const move = e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; lastMove = performance.now(); }, leave = () => { lastMove = -1e9; };
    const techs = city.filter(c => c.tech), others = city.filter(c => !c.tech), TOUR = [];
    for (let k = 0; k < 8; k++) TOUR.push(others[(k * 97 + 13) % others.length], locked[k % locked.length], techs[(k * 53 + 7) % techs.length]);
    const clear = y => y > 84 + LS / 2 && y < copyY - LS / 2 - 10;   // between the menu and the text
    const ok = c => { const [x, y] = scr(c); return x > 90 && x < W - 330 && clear(y); };
    const mouseOn = now => now - lastMove < 2600 && mx !== null && my < copyY;
    const nearest = () => { let best = null, bd = 90 * 90; field.forEach(c => { const [x, y] = scr(c), d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd && clear(y)) { bd = d; best = c; } }); return best; };
    const pick = now => {
      if (mouseOn(now)) { const best = nearest(); if (best) return best; }
      if (now - tourT > 2600 || !ok(TOUR[tourI])) { tourT = now; for (let k = 0; k < TOUR.length; k++) { tourI = (tourI + 1) % TOUR.length; if (ok(TOUR[tourI])) break; } }
      return ok(TOUR[tourI]) ? TOUR[tourI] : null; };
    const aim = new THREE.Vector3(), aimT = new THREE.Vector3();
    // a mockup tour (EXT) gives way to the mouse, as the live magnifier does: while the mouse moves, the lens snaps to the nearest
    // company and shows its tag (EXT.tagOf, else its name); 2.6 s after the mouse stops it glides back to the tour
    const lensAt = (now, k) => { const hov = EXT && mouseOn(now) ? nearest() : null, c = EXT ? hov : pick(now); let tgt = cur || [W / 2, H / 3]; if (c) { tgt = scr(c); aimT.copy(pos(c)); }
      if (EXT && !hov) { tgt = [EXT.x, EXT.y]; aimT.set(EXT.aim[0], EXT.aim[1], EXT.aim[2]); } if (!cur) { cur = tgt.slice(); aim.copy(aimT); }
      cur[0] += (tgt[0] - cur[0]) * k; cur[1] += (tgt[1] - cur[1]) * k; aim.lerp(aimT, k);
      const vd = hov ? (EXT.tagOf && EXT.tagOf(hov)) || [[hov.d, '']] : EXT ? EXT.t : c ? verdict(c) : [], key = vd.map(l => l[0]).join('|'), tag = o.tag;
      tag.classList.toggle('mute', !EXT && !(now - lastMove < 2600 && mx !== null));   // a mockup tour (EXT) always shows its tag   // as on the live site: on its own tour the magnifier stays quiet, the decision tags tell the story
      if (key !== shown) { shown = key; tag.classList.remove('in'); void tag.offsetWidth; tag.innerHTML = vd.map(l => `<span class="${l[1]}">${l[0].replace(/&/g, '&amp;')}</span>`).join(''); if (c || (EXT && vd.length)) tag.classList.add('in'); }
      tag.classList.toggle('lft', cur[0] > W - 420);   // near the right edge the tag moves to the left of the lens
      o.lens.style.transform = `translate(${cur[0] - LS / 2}px, ${cur[1] - LS / 2}px)`; lensCam.position.copy(cam.position); lensCam.lookAt(aim); };

    /* ---------- sizing and drawing ---------- */
    let EXT = null;   // mockup: the page steers the microscope itself { x, y (screen px), aim: [x, y, z], t: tag lines [[text, class]], op: opacity }
    let LZ = null;   // mockup lens: { x, y, w, h (screen px), aim: [x, y, z], fov }, drawn magnified on top of the city
    let pT = still ? 1 : 0, p = pT, raf = 0, visible = false, last = 0, onFrame = null;
    const draw = now => { const dt = Math.min(.1, last ? (now - last) / 1000 : .016); last = now; p += (pT - p) * (still ? 1 : 1 - Math.exp(-dt * (SXSTEPS.moving ? 22 : 5.7))); update(p, now);
      R.setScissorTest(false); R.setViewport(0, 0, W, H); R.render(scene, cam);
      if (lensOn > 0) { lensAt(now, 1 - Math.exp(-dt * 10.5)); const x = cur[0] - LS / 2, y = H - cur[1] - LS / 2; R.setScissorTest(true); R.setScissor(x, y, LS, LS); R.setViewport(x, y, LS, LS); R.render(scene, lensCam); R.setScissorTest(false); }
      if (LZ && LZ.w > 1 && LZ.h > 1) { const { x, y, w, h, aim: A, fov } = LZ, yb = H - y - h; lensCam.position.copy(cam.position); lensCam.lookAt(A[0], A[1], A[2]); lensCam.aspect = w / h; lensCam.fov = fov; lensCam.updateProjectionMatrix();
        R.setScissorTest(true); R.setScissor(x, yb, w, h); R.setViewport(x, yb, w, h); R.render(scene, lensCam); R.setScissorTest(false); }
      if (onFrame) onFrame(p); };
    const loop = now => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
    const resize = () => { W = Math.max(1, canvas.clientWidth); H = Math.max(1, canvas.clientHeight); copyY = o.copyTop(); R.setSize(W, H, false); frameCam(cam); draw(performance.now()); };
    if (!small && !still) { addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', leave); }
    resize();
    // a still picture of one homepage's first frame, for its chooser card (same size and camera, so the card can grow into the page)
    const shot = k => { const F = FOCUS[k][0]; update(FOCUS_P[k], performance.now()); cam.position.set(...F[0]); cam.lookAt(V(F[1])); cam.updateMatrixWorld();
      R.setScissorTest(false); R.setViewport(0, 0, W, H); R.render(scene, cam); const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H);
      c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); draw(performance.now()); return c.toDataURL('image/jpeg', .86); };
    const spots = () => field.map((c, i) => ({ i, x: c.x, z: c.z, ry: c.ry, h: c.h || 2, d: c.d, type: c.type, tech: !!c.tech, lock: c.lock || '' }));
    // shrink one simple building away (k 1 → 0), so a detailed model can take its place; add() puts that model in the scene
    const fade = (i, k) => { const c = field[i]; k = Math.max(k, .0001);
      if (c.lock) { c.grp.scale.setScalar(c.s * k); c.grp.visible = k > .01; return; }
      const m = IM[c.type], hy = c.type === 'office' ? c.h0 : c.s; Q.setFromAxisAngle(UP, c.ry); M.compose(P3.set(c.x, 0, c.z), Q, S3.set(c.s * k, hy * k, c.s * k));
      m.setMatrixAt(c.i, M); m.instanceMatrix.needsUpdate = true; if (c.type === 'tech') { BANDS.setMatrixAt(c.i, M); BANDS.instanceMatrix.needsUpdate = true; } };
    const add = obj => scene.add(obj), shadows = () => { R.shadowMap.needsUpdate = true; };    const screen = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05]; };
    const setView = (ps, lk) => { if (MAN) { MAN[0].set(...ps); MAN[1].set(...lk); } };
    return { auto(on) { AUTO = !!on; }, lens(s) { LZ = s; }, scope(s) { EXT = s; }, resize, shot, spots, screen, setView, fade, add, shadows, setP(x, jump) { pT = cl(x); if (jump) p = pT; }, onFrame(f) { onFrame = f; f(p); },
      show(on) { visible = on; if (on && FOC && !fly0) fly0 = performance.now(); if (on && !still && !raf) { last = 0; raf = requestAnimationFrame(loop); } },
      dispose() { visible = false; cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); o.hud.textContent = ''; o.tag.textContent = '';
        scene.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } }); sky.dispose(); R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); } };
  }
  return { create };
})();

/* Hero wiring: the scene follows the scroll while the hero is pinned, "building for tomorrow" goes from 35% to full colour. */
function sxSearchInit() {
  const hero = document.getElementById('top'), $ = s => hero.querySelector(s); if (!hero || !$('.hv-cv')) return () => {};
  const track = $('.hv-track'), canvas = $('.hv-cv'), copy = $('.hv-copy'), l2 = $('.hv-l2');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 980px)').matches; hero.classList.toggle('hv-still', still);
  const focus = hero.dataset.focus || null;   // the client or founder homepage: no scroll story, the camera flies into that part of the city
  let E = null; try { E = SXSEARCH.create(canvas, { small, still, focus, lens: $('.hv-lens'), tag: $('.hv-tag'), hud: $('.hv-hud'), copyTop: () => copy.offsetTop }); } catch (e) { E = null; }
  if (!E) { hero.classList.add('hv-still'); return () => hero.classList.remove('hv-still'); }
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = t => (t = cl(t), t * t * (3 - 2 * t));
  if (l2 && !focus) E.onFrame(p => { l2.style.opacity = (.35 + .65 * ease(p / .9)).toFixed(3); });
  const scrollP = () => { const span = track.offsetHeight - canvas.clientHeight; return span > 0 ? cl(-track.getBoundingClientRect().top / span) : 0; };
  const onScroll = () => { if (!still && !focus) E.setP(scrollP()); }, onResize = () => { E.resize(); onScroll(); };
  const io = new IntersectionObserver(es => E.show(es[es.length - 1].isIntersecting)); io.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize); if (document.fonts) document.fonts.ready.then(() => { if (E) E.resize(); });
  if (focus) E.setP(focus === 'clients' ? 0 : 1, true); else if (!still) E.setP(scrollP(), true);
  if (!focus) sxPathsInit(E);
  return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); E.dispose(); E = null;
    if (l2) l2.removeAttribute('style'); canvas.replaceWith(canvas.cloneNode(false)); };   // a fresh canvas (the old one's WebGL context is gone)
}

/* "Where would you like to start?": two cards under the hero. Each card shows the first frame of its homepage; choosing one grows that
   picture to fill the screen, and the homepage's camera carries on into its part of the city. */
function sxPathsInit(E) {
  const box = document.getElementById('paths'); if (!box) return;
  const cards = [...box.querySelectorAll('.hp-card')], reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the pictures are drawn once the page has settled, so the first frames of the hero stay smooth
  const paint = () => { if (!document.body.contains(box)) return; cards.forEach(c => { const img = c.querySelector('.hp-img img'); try { img.src = E.shot(c.dataset.path); c.classList.add('hp-shot'); } catch (e) {} }); };
  (window.requestIdleCallback || (f => setTimeout(f, 400)))(paint, { timeout: 1500 });
  if (box.dataset.on) return; box.dataset.on = '1';   // set up again on a phone/desktop switch: new pictures, same click handling
  cards.forEach(c => c.addEventListener('click', e => {
    const img = c.querySelector('.hp-img img'); if (reduce || !c.classList.contains('hp-shot') || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); const r = img.getBoundingClientRect(), z = document.createElement('div'); z.className = 'hp-zoom'; z.setAttribute('aria-hidden', 'true');
    z.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background-image:url(${img.src})`; document.body.appendChild(z);
    requestAnimationFrame(() => requestAnimationFrame(() => z.classList.add('on')));
    setTimeout(() => { location.hash = c.getAttribute('href'); setTimeout(() => { z.classList.add('off'); setTimeout(() => z.remove(), 600); }, 520); }, 760); }));
}

/* The two homepages' heroes: the same city, flown into from the chooser card. Labels for the two audiences are placeholders until ScaleIQ names them. */
const SX_FOCUS = {
  clients: { k: 'For clients', h: ['Specialist technology', 'for energy operations'], p: 'Software, AI and engineering from companies that each know one part of energy deeply.',
    btns: [['Bring us a problem', '/contact'], ['See our services', '/services']], other: ['Building energy technology? Start here', '/founders'],
    vh: 'The camera comes down into the energy industry, among the rigs, tanks, refineries and offices of the companies ScaleIQ works for.' },
  founders: { k: 'For founders', h: ['Your company,', 'in the ScaleIQ universe'], p: 'Keep your name and your focus. Gain capital, people, business development and a network across energy.',
    btns: [['Talk to us about joining', '/contact/founders'], ['See our companies', '/about/companies']], other: ['Running an energy business? Start here', '/clients'],
    vh: 'The camera settles over the energy industry on the ScaleIQ companies, lit in gold and linked as one group.' } };
const sxHeroFocus = k => { const f = SX_FOCUS[k];
  return `<section class="sx sxh hv hv-focus" id="top" data-scene="none" data-focus="${k}" aria-labelledby="sx-h1"><div class="hv-track"><div class="hv-stage">
  <div class="hv-scene" aria-hidden="true"><canvas class="hv-cv"></canvas><i class="hv-vig"></i><i class="hv-fade"></i><div class="hv-hud"></div><div class="hv-lens"><div class="hv-tag"></div></div></div>
  <div class="hv-copy"><div class="wrap hv-fgrid">
    <div><span class="hv-k">${f.k}</span><h1 id="sx-h1"><span class="hv-l1">${f.h[0]}</span> <span class="hv-l2">${f.h[1]}</span></h1></div>
    <div class="hv-fside"><p class="hv-lead">${f.p}</p><div class="hv-btns">${f.btns.map((b, i) => `<a class="btn ${i ? 'btn-lt' : 'btn-gold'}" href="#${b[1]}">${b[0]} <span aria-hidden="true">→</span></a>`).join('')}</div>
      <a class="hv-other" href="#${f.other[1]}">${f.other[0]} <span aria-hidden="true">→</span></a></div>
  </div></div>
  <p class="sx-vh">${f.vh}</p>
  <svg id="sx-hero-svg" aria-hidden="true" style="display:none"></svg>
</div></div>
</section>`; };

/* The landing page's chooser, right under the hero */
const sxPaths = () => `<section class="sx hp" id="paths" data-scene="none" aria-labelledby="hp-h"><div class="wrap">
  <div class="hp-head"><span class="hp-k">Where would you like to start?</span><h2 id="hp-h">Two ways to work with <em class="gold-t">ScaleIQ</em></h2></div>
  <div class="hp-grid">
    <a class="hp-card" href="#" data-path="clients"><div class="hp-img"><img alt="" decoding="async"></div>
      <div class="hp-body"><span class="hp-tag">For clients</span><h3>I run an energy business</h3><p>Services, solutions and results for energy operations.</p><span class="hp-go">Explore as a client <span aria-hidden="true">→</span></span></div></a>
    <a class="hp-card" href="#" data-path="founders"><div class="hp-img"><img alt="" decoding="async"></div>
      <div class="hp-body"><span class="hp-tag">For founders</span><h3>I build energy technology</h3><p>Joining ScaleIQ, partnerships and how we grow companies.</p><span class="hp-go">Explore as a founder <span aria-hidden="true">→</span></span></div></a>
  </div></div></section>`;

const sxHero = () => `<section class="sx sxh hv" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="hv-track"><div class="hv-stage">
  <div class="hv-scene" aria-hidden="true"><canvas class="hv-cv"></canvas><i class="hv-vig"></i><i class="hv-fade"></i><div class="hv-hud"></div><div class="hv-lens"><div class="hv-br"><b></b><s></s></div><i class="hv-x"></i><div class="hv-tag"></div></div></div>
  <div class="hv-copy"><div class="wrap hv-grid">
    <h1 id="sx-h1"><span class="hv-l1">Investing today,</span> <span class="hv-l2">building for tomorrow</span></h1>
    <form class="sx-ask hv-ask" role="search" aria-label="Ask ScaleIQ"><label class="sx-ask-k" for="sx-ask-in">Ask ScaleIQ</label>
      <div class="sx-ask-box"><span class="sx-ask-ic" aria-hidden="true">✦</span><input id="sx-ask-in" type="text" autocomplete="off" placeholder="How many portfolio companies does ScaleIQ have?"><button type="submit" class="sx-ask-go" aria-label="Ask"><span aria-hidden="true">→</span></button></div>
      <p class="sx-ask-miss" hidden>We couldn't find a page for that. <a href="#/contact">Ask us directly</a> and a real person will reply.</p></form>
  </div></div>
  <p class="sx-vh">An aerial view over the energy industry: rigs, wind turbines, tanks, solar arrays, pylons, refineries and engineering offices, with glass towers among them for energy technology companies. As you scroll, three gold scans pass over the city and narrow it down to a few companies, which turn gold and link up as one group.</p>
  <svg id="sx-hero-svg" aria-hidden="true" style="display:none"></svg>
</div></div>
</section>`;

/* Ask ScaleIQ: same questions and page routing as the Ask box on scaleiqglobal.ogesone.com, pointed at this site's pages. The questions type themselves in the box. */
const SX_ASK_Q = ['How many portfolio companies does ScaleIQ have?', 'How do I become a ScaleIQ portfolio company?', 'What do portfolio companies receive after joining?', 'What does ScaleIQ look for in a portfolio company?', 'Does ScaleIQ take a majority stake?', 'Tell me about Oges', "What's ScaleIQ's investment approach?", "Tell me about ScaleIQ's founder", "Who's on ScaleIQ's leadership team?", 'Can ScaleIQ build software for my energy company?', 'Is ScaleIQ hiring?'];
const SX_ASK_ROUTES = [
  [['how many', 'portfolio companies does', 'number of companies'], '/about/companies'],
  [['how do i become', 'become a scaleiq', 'become a portfolio', 'join scaleiq', 'want to join', 'sell my company', 'acquire my company'], '/contact/founders'],
  [['receive', 'after joining', 'what happens', 'benefit', 'what do i get'], '/about/impact'],
  [['what we look for', 'look for', 'look at', 'company strong', 'criteria', 'qualify', 'does scaleiq acquire', 'what kind of companies'], '/about/companies'],
  [['majority stake', 'how much equity', 'ownership'], '/about/companies'],
  [['how long does', 'how long will', 'process take'], '/contact/founders'],
  [['investment policy', 'how does scaleiq invest', 'investment approach', 'how we grow'], '/about/overview'],
  [['oges', 'wipa', 'hvms', 'udbhav'], '/about/companies'],
  [['founder', 'who started', 'ceo'], '/about/founders-note'],
  [['leadership', 'management team', 'who runs'], '/about/leadership'],
  [['build software', 'digital partner', 'engineering partner', 'ai services', 'ai partner'], '/serve'],
  [['what services', 'operations offer'], '/services'],
  [['serve', 'clients', 'who do you work with'], '/serve'],
  [['who is scaleiq', 'what is scaleiq', 'tell me about scaleiq', 'what does scaleiq do', 'your business model'], '/about/overview'],
  [['culture', 'work environment', "what's it like to work there"], '/about/join-us'],
  [['careers', 'jobs', 'hiring', 'open roles', 'join the team'], '/about/join-us'],
  [['case study', 'case studies', 'examples of your work', 'past projects'], '/resources/case-studies'],
  [['blog', 'articles', 'insights'], '/resources/blogs'],
  [['invest in scaleiq', 'investor', 'funding scaleiq'], '/contact/investors'],
  [['partner with scaleiq', 'partnership', 'reseller', 'alliance'], '/contact/partners'],
  [['contact', 'get in touch', 'talk to someone'], '/contact']
];
function sxHeroInit() {
  // the hero animation; set up again when the screen crosses between phone and desktop layouts
  let off = sxSearchInit(); const mq = matchMedia('(max-width: 980px)'), remode = () => { off(); off = sxSearchInit(); }; mq.addEventListener('change', remode);
  const f = document.querySelector('#top .sx-ask'); if (!f) return () => { mq.removeEventListener('change', remode); off(); };   // the client and founder homepages have no Ask box
  const inp = f.querySelector('input'), miss = f.querySelector('.sx-ask-miss');
  // the questions type themselves; hovering holds the current one, clicking into the box stops them
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, pen = document.createElement('canvas').getContext('2d'); let q = 0, n = 0, back = false, timer = 0, off2 = still;
  const put = s => { const c = getComputedStyle(inp), p = getComputedStyle(inp, '::placeholder'); pen.font = `${p.fontWeight} ${p.fontSize} ${p.fontFamily}`; inp.placeholder = s;
    const room = inp.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 4; inp.style.textIndent = Math.min(0, room - pen.measureText(s).width) + 'px'; };   // narrow phones: the line slides along as it types
  const tick = () => { if (off2) return; const s = SX_ASK_Q[q];
    if (back) { n--; if (n <= 0) { back = false; q = (q + 1) % SX_ASK_Q.length; } } else if (++n >= s.length) { back = true; put(s); timer = setTimeout(tick, 1400); return; }
    put(s.slice(0, Math.max(n, 0))); timer = setTimeout(tick, back ? 22 : 45); };
  const hold = () => { if (off2) return; clearTimeout(timer); n = SX_ASK_Q[q].length; back = true; put(SX_ASK_Q[q]); }, free = () => { if (off2) return; clearTimeout(timer); timer = setTimeout(tick, 600); };
  const stop = () => { if (off2) return; off2 = true; clearTimeout(timer); inp.placeholder = SX_ASK_Q[q]; inp.style.textIndent = ''; };
  inp.addEventListener('focus', stop); f.addEventListener('mouseenter', hold); f.addEventListener('mouseleave', free); tick();
  const go = e => { e.preventDefault(); stop(); const t = (inp.value.trim() || inp.placeholder).toLowerCase(); if (!t) return;
    const hit = SX_ASK_ROUTES.find(r => r[0].some(k => t.includes(k)));
    if (hit) { miss.hidden = true; location.hash = '#' + hit[1]; } else miss.hidden = false; };
  f.addEventListener('submit', go);
  return () => { mq.removeEventListener('change', remode); off(); off2 = true; clearTimeout(timer); };
}
