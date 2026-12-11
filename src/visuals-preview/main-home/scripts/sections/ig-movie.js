/* Impact & Growth — "Before ScaleIQ / After ScaleIQ" as two short films (design prototype, Dec 2026).
   Two frames play in step, one chapter per point (Capital, Infrastructure, Market reach, Talent, Know-how, Delivery).
   The same company building, with its own sign, is the main character in every chapter. Before tells the struggle of
   doing it alone; After tells how the same thing goes with ScaleIQ's capital, shared platform, network and standards.
   Every movement explains its chapter: nothing moves for decoration. Each chapter has a slow camera move; a short fade
   marks the cut. Reduced motion: no autoplay, each chapter shown at its end state.
   API: IGMOVIE.mount(viewA, viewB, { onChapter }) → { go(i), play(), pause(), destroy() } or null without WebGL2. */
(function () {
  if (!window.ISO3D || !window.IGCMP || !IGCMP.lib) return;
  const { Mesh, Renderer, hex } = ISO3D;
  const { K, box, cyl, cone, tube, tank, building, fence, person, desk, truckMesh, mat, pointAt, P2, mix, FOG } = IGCMP.lib;
  // chapters are written on a 5.6 s story clock and played in 4.6 s (STORY / DUR scales them)
  const Z = new Float32Array(16), I = mat(0, 0, 0), DUR = 4.6, STORY = 5.6, FADE = .4;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ramp = (t, a, b) => cl((t - a) / (b - a)), ease = k => k * k * (3 - 2 * k);
  const M = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => mat(x, z, y, sx, sz, sy, ry); // grid order (x, y, z up)

  /* ---------- the stage: open land fading into the white frame (Hritika, 2 Dec 2026: white frames) ---------- */
  const SKY = '#FFFFFF', GROUND = '#E4EAF1', LINE = K.goldD; // deeper gold for glowing lines so they read on white
  function land(m, r = 64) { const S = 4;
    for (let x = -r; x < r; x += S) for (let y = -r; y < r; y += S) { const d = Math.hypot(x + 2, (y + 2) * 1.15), k = cl((d - 12) / 46);
      box(m, x, y, -.36, S, S, .3, mix(GROUND, SKY, k * k * (3 - 2 * k))); } }
  // the company: same building, same sign, in every chapter
  function hq(m, x, y, floors = 2) { const h = floors * 1.2;
    box(m, x - .3, y - .3, -.06, 4.6, 4.6, .08, K.conc2); building(m, x, y, 4, 4, h, K.white, K.glass, 1.2);
    box(m, x + .6, y + 4, .2, 2.4, .12, .7, K.navy); box(m, x + .8, y + 4.12, .32, 2, .02, .44, K.gold, .5); }
  const slab = (m, x, y, w, d, c = K.conc) => box(m, x, y, -.08, w, d, .1, c);
  const road = (m, pts, w = 1.6) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; box(m, Math.min(a[0], b[0]) - w / 2, Math.min(a[1], b[1]) - w / 2, -.07, Math.abs(b[0] - a[0]) + w, Math.abs(b[1] - a[1]) + w, .05, K.lane); } };
  const coin = m => { cyl(m, 0, 0, 0, .55, .16, K.gold, 14, .35); };
  const spark = m => box(m, -.1, -.1, -.1, .2, .2, .2, LINE, 1);
  const pulse = (m, r = .16) => box(m, -r, -r, -r, r * 2, r * 2, r * 2, LINE, 1);
  const arcPts = (a, b, h, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + Math.sin(u * Math.PI) * h]; });
  const drawArc = (m, pts, c = LINE, r = .05) => { for (let i = 0; i < pts.length - 1; i++) tube(m, pts[i], pts[i + 1], r, c, 5, .8); };
  const along = (pts, u) => pointAt(pts, cl(u, 0, .9999));
  const fan = m => { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; box(m, -.06, -.06, 0, .12, .12, .05, K.navy); tube(m, [0, 0, .03], [.55 * Math.cos(a), .55 * Math.sin(a), .03], .09, K.navy, 4); } cyl(m, 0, 0, 0, .12, .1, K.gold, 8, .5); };
  const beacon = (m, c) => cyl(m, 0, 0, 0, .16, .26, c, 8, 1);
  const crane = (m, x, y, h, jib, c = K.steelD) => { for (const d of [-.2, .2]) tube(m, [x + d, y, 0], [x + d, y, h], .07, c, 5); for (let z = .6; z < h; z += .9) tube(m, [x - .2, y, z], [x + .2, y, z + .45], .03, c, 4);
    tube(m, [x, y, h], [x + jib, y, h], .09, c, 5); tube(m, [x, y, h], [x - 2.4, y, h], .09, c, 5); box(m, x - 3, y - .35, h - .6, .9, .7, .6, K.dark); };

  /* ---------- the six chapters ---------- */
  // each: build(m) static, dyn: [build, at(tl, t) → matrix | Z | {m, dim}], cam: [cx, cy, cz, zoom0, zoom1]
  const CH = [
    { k: 'capital', t: 'Capital', b: 'Own cash flow runs out', a: 'Permanent capital, your name stays',
      before: { cam: [-3, -2, 2.5, 1.02, .9], build(m) { land(m); hq(m, -2, -2, 2); slab(m, 3.4, -1, 3, 3);
          // scaffold for the third floor the company can't finish
          for (const [x, y] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) tube(m, [x, y, 2.4], [x, y, 4.2], .04, K.steel, 4);
          tube(m, [-2.2, 2.2, 4.2], [2.2, 2.2, 4.2], .04, K.steel, 4); tube(m, [2.2, -2.2, 4.2], [2.2, 2.2, 4.2], .04, K.steel, 4);
          crane(m, -9, -5, 8, 6.4, K.navy2); box(m, -12.5, -7, 0, 3, 3, 3.6, K.navy2); box(m, -12.3, -4, 1, 2.6, .05, 1.8, K.glass); // the outside investor
          person(m, 4, 3.6, K.gold); },
        dyn: [
          // the cash pile: eight coins, spent one by one on the new floor
          ...Array.from({ length: 8 }, (_, i) => [coin, tl => i < 8 - Math.floor(ramp(tl, .4, 4.4) * 7) ? M(4.9, .5, .1 + i * .17) : Z]),
          [coin, tl => { const n = Math.floor(ramp(tl, .4, 4.4) * 7); if (tl < .4 || n >= 7) return Z; const u = (ramp(tl, .4, 4.4) * 7) % 1, p = along(arcPts([4.9, .5, 1.4], [0, 0, 2.6], 2), u); return M(p[0], p[1], p[2]); }],
          // the floor rises a little and stalls when the cash is gone
          [m => box(m, -2, -2, 0, 4, 4, 1.1, K.pale), tl => M(0, 0, 2.4, 1, 1, .05 + .45 * ease(ramp(tl, .4, 4.4)))],
          // the investor's crane lifts a slice of the building away: equity and control given up
          [m => { box(m, -1, -1, 0, 2, 2, 2.3, K.white); box(m, -1.02, -1.02, 2.3, 2.04, 2.04, .08, K.gold, .4); tube(m, [0, 0, 2.38], [0, 0, 7.6], .03, K.dark, 4); },
            tl => { const k = ease(ramp(tl, 2.6, 5.2)); return M(-1 - k * 7.4, -1 - k * 4, .05 + k * 3.2); }]] },
      after: { cam: [-4, -3, 3, .92, 1.04], build(m) { land(m); hq(m, -2, -2, 2);
          // ScaleIQ's capital reserve, and the line that feeds the company
          cyl(m, -11, -6, 0, 3, 4.6, K.navy2, 20, 0, false); cone(m, -11, -6, 4.6, 3, .9, K.navy3 || K.navy2, 20); for (let z = 1; z < 4.6; z += 1.1) cyl(m, -11, -6, z, 3.04, .12, K.gold, 20, .4, false);
          tube(m, [-8, -4.6, .5], [-3, -4.6, .5], .14, K.gold, 8, .4); tube(m, [-3, -4.6, .5], [-3, -1, .5], .14, K.gold, 8, .4); tube(m, [-3, -1, .5], [-2, -1, .5], .14, K.gold, 8, .4); },
        dyn: [
          ...Array.from({ length: 6 }, (_, i) => [coin, (tl, t) => { const p = along([[-8, -4.6, .62], [-3, -4.6, .62], [-3, -1, .62], [-2, -1, .62]], ((t * .35) + i / 6) % 1); return M(p[0], p[1], p[2], .5, .5, .5); }]),
          // the company grows, floor by floor, under its own name
          ...[0, 1, 2].map(i => [m => building(m, -2, -2, 4, 4, 1.2, K.white, K.glass, 1.2), tl => { const k = ease(ramp(tl, .6 + i * 1.3, 1.6 + i * 1.3)); return k <= 0 ? Z : M(0, 0, 2.4 + i * 1.2, 1, 1, k); }])] } },

    { k: 'infra', t: 'Infrastructure', b: 'Built alone, from zero', a: 'Shared and already running',
      before: { cam: [1, 0, 1.5, .9, .8], build(m) { land(m); hq(m, -6, -3, 2); slab(m, 0, -3, 9, 7);
          for (let i = 0; i < 3; i++) { const x = 1 + i * 2.8; for (const [dx, dy] of [[-.3, -.3], [1.7, -.3], [-.3, 1.5], [1.7, 1.5]]) tube(m, [x + dx, -1 + dy, 0], [x + dx, -1 + dy, 2.8], .035, K.steel, 4); }
          [[1.2, 3], [4, 3.2], [7, 3]].forEach(([x, y]) => { box(m, x, y, 0, 1, .8, .6, K.sand); box(m, x + .2, y + .1, .6, .6, .6, .4, K.sand); });
          person(m, 2.6, 2.4); person(m, 5.4, 2.6); person(m, 8.4, 2.2); },
        dyn: [
          // server racks, put together one at a time by the company's own crew
          ...[0, 1, 2].map(i => [m => { box(m, 0, 0, 0, 1.4, 1.2, 2.4, K.navy); for (let z = .3; z < 2.3; z += .35) box(m, .1, 1.2, z, 1.2, .02, .12, K.glass, .3); }, tl => M(1 + i * 2.8, -1, 0, 1, 1, cl(.08 + ramp(tl, i * 1.3, 2.6 + i * 1.3) * (i === 2 ? .45 : 1)))]),
          ...[0, 1, 2].map(i => [m => beacon(m, K.amber), (tl, t) => ((t + i * .4) % 1) < .5 ? M(1.7 + i * 2.8, -.4, 2.9) : Z])] },
      after: { cam: [-5, -3, 2, .9, 1], build(m) { land(m); hq(m, 3, -1, 2);
          // ScaleIQ's shared platform, already running for the group
          slab(m, -16, -9, 12, 10); building(m, -15, -8, 9, 7, 4, K.navy2, K.glass, .9);
          for (let i = 0; i < 6; i++) box(m, -14.5 + i * 1.45, -7.5, 4.2, 1, 6, .3, K.navy), box(m, -14.45 + i * 1.45, -7.45, 4.52, .9, 5.9, .04, K.gold, .3);
          for (let i = 0; i < 3; i++) building(m, -15 + i * 3.2, 0, 2.6, 1.6, 1.4, K.white, K.glass, .8);
          for (let x = -6; x < 3; x += 1.5) box(m, x, .2, -.05, .9, .5, .06, K.steel); },
        dyn: [
          // one cable from the company into the platform: no build-out, it is plugged in
          [m => tube(m, [0, 0, 0], [1, 0, 0], .16, K.gold, 8, .5), tl => M(-6, .45, .25, 9 * ease(ramp(tl, .5, 1.8)) + .001, 1, 1)],
          ...Array.from({ length: 6 }, (_, i) => [pulse, (tl, t) => tl < 1.8 ? Z : M(-6 + ((t * 2.2 + i * 1.5) % 9), .45, .25)]),
          [m => beacon(m, K.gold), tl => tl < 2 ? Z : M(5, 1, 2.5)]] } },

    { k: 'reach', t: 'Market reach', b: 'Your own team only', a: 'Group-wide reach',
      before: { cam: [5, 0, 1, .9, .8], build(m) { land(m); hq(m, -2, -2, 2); road(m, [[2, 0], [11, 0]]);
          slab(m, 11, -2, 4, 4); building(m, 11.5, -1.5, 3, 3, 1.8, K.pale, K.glass, .9);
          fence(m, -9, 6, -4, 6); fence(m, 6, 7, 11, 7); },
        dyn: [[m => truckMesh(m), (tl, t) => { const u = (t * .16) % 2, x = u < 1 ? 2.6 + u * 7.6 : 2.6 + (2 - u) * 7.6; return M(x, 0, 0, 1, 1, 1, u < 1 ? 0 : Math.PI); }]] },
      after: { cam: [0, 0, 1, .8, 1.2], build(m) { land(m, 80); hq(m, -2, -2, 2);
          const sites = [[14, -2], [-4, -14], [-15, 3], [8, 12], [12, -13]];
          sites.forEach(([x, y], i) => { road(m, [[0, 0], [x, 0], [x, y]]); slab(m, x - 2.5, y - 2.5, 5, 5);
            if (i === 0) for (let j = 0; j < 3; j++) cyl(m, x - 1.4 + j * 1.4, y, 0, .5, 4 + j, K.white, 10);
            if (i === 1) { cyl(m, x, y, 0, 1.8, 4, K.pale, 14, 0, false); }
            if (i === 2) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => tank(m, x + a, y + b, .8, 1.4));
            if (i === 3) building(m, x - 2, y - 1.5, 4, 3, 3, K.white, K.glass, .9);
            if (i === 4) { building(m, x - 2, y - 2, 2.4, 4, 2, K.white, K.glass, .8); tank(m, x + 1.2, y, 1, 2); } }); },
        dyn: [
          // the group's business development opens one client after another: gold link, then trucks
          ...[[14, -2], [-4, -14], [-15, 3], [8, 12], [12, -13]].map(([x, y], i) => { const pts = arcPts([0, 0, 3.4], [x, y, 3], 3.4);
            return [m => drawArc(m, pts), tl => tl > .5 + i * .7 ? I : Z]; }),
          ...[[14, -2], [-4, -14], [-15, 3], [8, 12], [12, -13]].map(([x, y], i) => [m => truckMesh(m), (tl, t) => { if (tl < 1 + i * .7) return Z; const pth = [[1, 0, 0], [x, 0, 0], [x, y, 0]], u = (t * .12 + i * .2) % 1, p = along(pth, u), q = along(pth, u + .01); return M(p[0], p[1], 0, .8, .8, .8, Math.atan2(-(q[1] - p[1]), q[0] - p[0])); }])] } },

    { k: 'talent', t: 'Talent', b: 'Whoever will relocate', a: 'Engineers wherever they are',
      before: { cam: [0, 1, 1, .8, .72], build(m) { land(m); hq(m, -6, -4, 2); slab(m, -1, -2, 8, 6); road(m, [[-12, 6], [12, 6]]);
          for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) desk(m, i * 1.8, -1 + j * 2.2); },
        dyn: [
          // one bus, one engineer: hiring is limited to whoever will move
          [m => { box(m, -2.2, -.6, .3, 4.4, 1.2, 1.3, K.white); box(m, -2.1, -.62, .9, 4.2, .02, .4, K.glass); box(m, -2.2, -.6, 1.6, 4.4, 1.2, .08, K.gold); }, tl => M(-14 + 13 * ease(ramp(tl, 0, 2.2)), 6, 0)],
          [m => person(m, 0, 0, K.white), tl => { if (tl < 2.2) return Z; const k = ease(ramp(tl, 2.4, 4)); return M(-.6 + k * 1.1, 5 - k * 5.2, 0); }]] },
      after: { cam: [0, 0, 2, .78, 1.08], build(m) { land(m, 80); hq(m, -6, -4, 2); slab(m, -1, -2, 8, 6);
          for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) desk(m, i * 1.8, -1 + j * 2.2);
          // engineering teams across the group, wherever they are
          [[16, -10], [-16, 10], [14, 12]].forEach(([x, y]) => { slab(m, x - 3, y - 2, 6, 4); building(m, x - 2.5, y - 1.5, 5, 2, 1.6, K.white, K.glass, .8); for (let i = 0; i < 3; i++) person(m, x - 1.6 + i * 1.6, y + 1.2, K.gold); }); },
        dyn: [
          ...[[16, -10], [-16, 10], [14, 12]].map(([x, y], i) => [m => drawArc(m, arcPts([x, y, 2], [3, 1, 1.4], 4)), tl => tl > .4 + i * .5 ? I : Z]),
          ...Array.from({ length: 8 }, (_, n) => { const i = n % 4, j = n >> 2; return [m => person(m, 0, 0, n % 2 ? K.gold : K.white), tl => { const k = ease(ramp(tl, 1.2 + n * .35, 1.6 + n * .35)); return k <= 0 ? Z : M(i * 1.8 + .45, -1 + j * 2.2 + .9, 0, 1, 1, k); }]; })] } },

    { k: 'know', t: 'Know-how', b: 'First to face it', a: 'Peers who have solved it',
      before: { cam: [-3, -2, 1, .72, .64], build(m) { land(m); hq(m, -9, -6, 2); slab(m, -3, -3, 6, 6);
          box(m, -1.6, -1, 0, 3.2, 2, .3, K.steelD); box(m, -1.4, -.8, .3, 2.8, 1.6, 1.4, K.pale); cyl(m, 0, 0, 1.7, .7, .15, K.steelD, 14); tube(m, [-1.4, 0, .8], [-6, 0, .8], .12, K.steel, 6); },
        dyn: [
          [fan, () => M(0, 0, 1.86)],
          [m => beacon(m, K.amber), (tl, t) => (t % 1) < .5 ? M(1.3, .8, 1.7) : Z],
          // the company's own team circles the problem, alone, and it stays stuck
          ...[0, 1, 2].map(i => [m => person(m, 0, 0, K.gold), (tl, t) => { const a = t * .45 + i * 2.1; return M(Math.cos(a) * 2.6, Math.sin(a) * 2.2, 0); }])] },
      after: { cam: [0, -1, 2, .76, 1.06], build(m) { land(m, 80); hq(m, -9, -6, 2); slab(m, -3, -3, 6, 6);
          box(m, -1.6, -1, 0, 3.2, 2, .3, K.steelD); box(m, -1.4, -.8, .3, 2.8, 1.6, 1.4, K.white); cyl(m, 0, 0, 1.7, .7, .15, K.steelD, 14); tube(m, [-1.4, 0, .8], [-6, 0, .8], .12, K.steel, 6);
          // peer companies in the group that have already solved this
          [[-14, 10], [14, -12], [15, 9]].forEach(([x, y]) => { slab(m, x - 2.3, y - 2.3, 4.6, 4.6); building(m, x - 2, y - 2, 4, 4, 2.4 + (x > 0 ? 1.2 : 0), K.white, K.glass, 1.2); });
          person(m, 2.4, 1.6, K.gold); person(m, 2.9, -.8, K.gold); },
        dyn: [
          ...[[-14, 10], [14, -12], [15, 9]].map(([x, y], i) => [m => drawArc(m, arcPts([x, y, 3.2], [0, 0, 2.2], 4.5)), tl => tl > .3 + i * .35 ? I : Z]),
          ...[[-14, 10], [14, -12], [15, 9]].map(([x, y], i) => [pulse, tl => { const u = ramp(tl, .6 + i * .35, 2 + i * .35); if (u <= 0 || u >= 1) return Z; const p = along(arcPts([x, y, 3.2], [0, 0, 2.2], 4.5), u); return M(p[0], p[1], p[2], 1.4, 1.4, 1.4); }]),
          // the fix arrives: the machine runs again
          [fan, (tl, t) => { const k = ramp(tl, 2.4, 3.4); return M(0, 0, 1.86, 1, 1, 1, k * k * 4 + (t * 7) * k); }],
          [m => beacon(m, K.amber), (tl, t) => tl < 2.4 && (t % 1) < .5 ? M(1.3, .8, 1.7) : Z],
          [m => beacon(m, K.gold), tl => tl >= 2.4 ? M(1.3, .8, 1.7) : Z]] } },

    { k: 'delivery', t: 'Delivery', b: 'Written from scratch', a: 'A proven standard',
      before: { cam: [-2, 0, 1.4, .82, .74], build(m) { land(m); hq(m, -15, -8, 2);
          // a pipeline built piece by piece, every piece different, with gaps still open
          [[-12, -7, .2, K.steel], [-5, -1, .26, K.pale], [2, 6.4, .16, K.steelD], [9, 13, .22, K.sand]].forEach(([a, b, r, c]) => { tube(m, [a, 0, 1.4], [b, 0, 1.4], r, c, 10); tube(m, [a + .5, 0, 0], [a + .5, 0, 1.4], .06, K.steelD, 5); tube(m, [b - .5, 0, 0], [b - .5, 0, 1.4], .06, K.steelD, 5); });
          tube(m, [-3, 2.2, .2], [1, 2.6, .2], .2, K.steel, 10); person(m, -6, 1.2); person(m, 1.4, -1.3); person(m, 7.6, 1.3); },
        dyn: [
          ...[[-7, 0], [-1, 1], [6.6, 2]].map(([x, i]) => [spark, (tl, t) => ((t * 3 + i * .37) % 1) < .45 ? M(x, 0, 1.4 + ((t * 2.3 + i) % 1) * .4) : Z]),
          ...Array.from({ length: 3 }, (_, i) => [pulse, (tl, t) => M(-12 + ((t * 1.6 + i * 1.6) % 5), 0, 1.4)])] },
      after: { cam: [-2, 0, 1.4, .82, .9], build(m) { land(m); hq(m, -15, -8, 2); },
        dyn: [
          // identical, proven modules slide in one after another; the line is finished quickly
          ...Array.from({ length: 7 }, (_, i) => [m => { tube(m, [0, 0, 1.4], [3.6, 0, 1.4], .2, K.white, 10); tube(m, [0, 0, 1.4], [.12, 0, 1.4], .23, K.gold, 10, .3); tube(m, [.4, 0, 0], [.4, 0, 1.4], .07, K.steelD, 5); tube(m, [3.2, 0, 0], [3.2, 0, 1.4], .07, K.steelD, 5); tube(m, [.4, -.5, 0], [.4, .5, 0], .05, K.steelD, 4); },
            tl => { const k = ease(ramp(tl, .2 + i * .32, .7 + i * .32)); return k <= 0 ? Z : M(-12.6 + i * 3.6 + (1 - k) * 10, 0, (1 - k) * 2); }]),
          ...Array.from({ length: 10 }, (_, i) => [pulse, (tl, t) => tl < 2.7 ? Z : M(-12.4 + ((t * 3 + i * 2.52) % 25.2), 0, 1.4)])] } }];

  /* ---------- mount: two frames, one clock ---------- */
  function world(spec) { const S = new Mesh(); spec.build(S); const dyn = spec.dyn.map(([b, at]) => { const m = new Mesh(); b(m); return { mesh: m, at }; });
    return { mesh: S, dyn, bb: [-18, -1, -16, 18, 9, 16] }; }
  function mount(viewA, viewB, opt = {}) {
    const views = [viewA, viewB], R = []; try { views.forEach(v => R.push(new Renderer(v.querySelector('canvas'), { shadow: 2048 }))); } catch (e) { return null; }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = views.map((v, s) => CH.map(c => { const w = R[s].add(world(s ? c.after : c.before)); w.bb = [-90, -2, -90, 90, 30, 90]; w.sp = s ? c.after : c.before; return w; }));
    R.forEach(r => { r.bg = hex(SKY); });
    const fades = views.map(v => v.querySelector('.mv-fade')), caps = views.map(v => v.querySelector('.mv-cap'));
    let ch = 0, start = performance.now(), paused = reduce, pausedAt = 0, raf = 0, visible = true, t0 = performance.now();
    const setCap = () => { caps.forEach((c, s) => { c.querySelector('i').textContent = String(ch + 1).padStart(2, '0'); c.querySelector('b').textContent = CH[ch].t; c.querySelector('span').textContent = s ? CH[ch].a : CH[ch].b; }); opt.onChapter && opt.onChapter(ch); };
    const frame = now => { raf = 0; const t = (now - t0) / 1000; let tl = paused ? (reduce ? DUR : pausedAt) : (now - start) / 1000;
      if (!paused && tl >= DUR) { ch = (ch + 1) % CH.length; start = now; tl = 0; setCap(); }
      const fo = paused ? 0 : Math.max(cl(1 - tl / FADE), cl((tl - (DUR - FADE)) / FADE)); fades.forEach(f => f.style.opacity = fo.toFixed(3));
      // each chapter's story runs on its own clock (tl); loops inside it (wheels, fans, flow) use the page clock (t)
      W.forEach(ws => ws.forEach(w => w.dyn.forEach(d => d.tl = tl)));
      views.forEach((v, s) => { const w = W[s][ch], [cx, cy, cz, z0, z1] = w.sp.cam, z = z0 + (z1 - z0) * ease(cl(tl / DUR)), cw = v.clientWidth, chh = v.clientHeight;
        const vw = 44 * 26 * z, vh = vw * chh / Math.max(1, cw), [px, py] = P2(cx, cy, cz);
        R[s].worlds = [w]; R[s].setView([px - vw / 2, py - vh / 2, vw, vh]); R[s].draw(t); });
      if (visible && (!paused || !raf)) raf = paused ? 0 : requestAnimationFrame(frame); };
    // wrap every moving part so it receives (chapter time, page time)
    W.forEach(ws => ws.forEach(w => w.dyn.forEach((d, i) => { const at = w.sp.dyn[i][1]; d.tl = 0; d.at = t => at(d.tl * STORY / DUR, t); })));
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible) kick(); }) : null; io && views.forEach(v => io.observe(v));
    const ro = new ResizeObserver(kick); views.forEach(v => ro.observe(v));
    setCap(); kick();
    return { go(i) { ch = i; start = performance.now(); if (paused) pausedAt = DUR; setCap(); kick(); },
      play() { if (reduce) return; paused = false; start = performance.now() - pausedAt * 1000; kick(); }, pause() { pausedAt = (performance.now() - start) / 1000; paused = true; },
      get chapter() { return ch; }, chapters: CH.map(c => ({ k: c.k, t: c.t, b: c.b, a: c.a })), destroy() { if (raf) cancelAnimationFrame(raf); io && io.disconnect(); ro.disconnect(); } };
  }
  window.IGMOVIE = { mount, chapters: CH.map(c => ({ k: c.k, t: c.t, b: c.b, a: c.a })), DUR };
})();
