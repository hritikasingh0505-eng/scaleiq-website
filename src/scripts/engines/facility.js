/* ScaleIQ hero — an energy facility and its digital twin (V2).
   One cohesive 3D scene on a single plot: a tank farm, spherical storage, distillation columns, a process unit,
   a pipe rack, a flare stack and a control building. The digital twin is woven into the plant itself:
   fine gold data lines run along the pipe rack and between units, sensor points sit on the equipment,
   a glass twin volume encloses the distillation unit (with a slow scan plane), and one small glass
   monitoring pane is mounted on the process unit.

   Sequence (once, when first seen): the plant rises → gold data lines trace the infrastructure →
   the glass twin layer appears → sensor points light one after another → gentle idle motion
   (data pulses travel the lines, sensors take turns to "ping"). A very small pointer parallax.
   Canvas 2D, small perspective projection, back-to-front drawing, the scene is fitted to the canvas so it
   is never cropped. Paused off screen; one still, complete frame with reduced motion. No libraries, no text. */
const SXFAC = (() => {
  const TAU = Math.PI * 2, GOLD = '216,178,90', NAVY = '10,23,38';
  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  const C = { navy: '#0F2236', navy2: '#16304B', navy3: '#1E3A5C', steel: '#6F86A1', steelLt: '#A9B8C9', white: '#FFFFFF', shell: '#E8EDF2', roof: '#F7F9FB', plot: '#F3F3F1' };

  // ---- the plant (world units: x → right, z → back, y ↑) ----
  const TANKS = [[-350, -175], [-225, -175], [-350, -45], [-225, -45]].map(([x, z]) => ({ k: 'tank', x, z, r: 54, h: 66 }));
  const SPHERES = [[-345, 160], [-220, 160]].map(([x, z]) => ({ k: 'sphere', x, z, r: 44, y: 62 }));
  const COLS = [{ x: 30, z: -170, r: 26, h: 300, c: 'navy' }, { x: 110, z: -150, r: 19, h: 228, c: 'steel' }, { x: -50, z: -150, r: 17, h: 186, c: 'steel' }].map(o => ({ k: 'col', ...o }));
  const VESSELS = [[255, -40, 16, 96], [300, -40, 16, 96], [345, -40, 16, 96]].map(([x, z, r, h]) => ({ k: 'vessel', x, z, r, h }));
  const PROC = { k: 'box', x: 45, z: 70, w: 210, d: 120, h: 58, side: C.navy, top: C.navy2, edge: `rgba(${GOLD},.35)` };
  const PROC2 = { k: 'box', x: 10, z: 60, w: 70, d: 60, y0: 58, h: 30, side: C.navy2, top: C.navy3, edge: `rgba(${GOLD},.35)` };
  const STACK = { k: 'col', x: 115, z: 85, r: 9, h: 150, c: 'steelLt', y0: 58 };
  const CTRL = { k: 'box', x: 345, z: 165, w: 150, d: 96, h: 44, side: C.white, top: C.shell, edge: `rgba(${NAVY},.28)`, glass: true };
  const FLARE = { k: 'flare', x: 420, z: -215, r: 6, h: 330 };
  const SUB = [[120, 200, 46, 30, 26], [180, 200, 46, 30, 26], [150, 238, 90, 16, 14]].map(([x, z, w, d, h]) => ({ k: 'box', x, z, w, d, h, side: C.navy2, top: C.navy3, edge: `rgba(${GOLD},.3)` }));   // substation
  const RACK = { k: 'rack', x0: -290, x1: 390, z: -110, y: 70 };            // the pipe rack runs across the plant
  const OBJS = [...TANKS, ...SPHERES, ...COLS, ...VESSELS, PROC, PROC2, STACK, CTRL, FLARE, RACK, ...SUB];
  // glass digital-twin volume around the distillation unit
  const TWIN = { k: 'twin', x0: -100, x1: 160, z0: -225, z1: -95, h: 330 };
  const PANE = { k: 'pane', x: 70, z: 128, w: 120, y0: 104, h: 56 };       // monitoring pane on the process unit
  // gold data routes, laid along the infrastructure
  const ROUTES = [
    [[-350, 70, -110], [30, 74, -110], [30, 74, -170]],                       // tank farm → rack → main column
    [[-225, 70, -45], [-225, 70, -110]],                                     // tank → rack
    [[30, 120, -150], [30, 62, -12], [45, 62, 10]],                          // column → process unit
    [[150, 62, 70], [300, 62, 70], [300, 50, 118]],
    [[120, 58, 100], [120, 30, 185]],                                      // process unit → substation                          // process unit → control building
    [[300, 74, -110], [300, 96, -40]],                                       // rack → vessels
    [[-220, 64, 120], [-220, 70, -110]],                                     // spheres → rack
    [[390, 74, -110], [420, 74, -160], [420, 120, -215]]                     // rack → flare
  ];
  const SENSORS = [[30, 300, -170], [110, 228, -150], [-50, 186, -150], [-350, 66, -175], [-225, 66, -45], [-345, 106, 160], [45, 58, 70], [10, 88, 60],
    [300, 96, -40], [345, 44, 165], [420, 330, -215], [30, 180, -170], [150, 26, 200]];

  function create(canvas) {
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let W = 1, H = 1, dpr = 1, raf = 0, visible = false, t0 = -1, sc = 1, cx0 = 0, cy0 = 0;
    const yaw0 = -.62 + Math.PI, pit = .66, cp = Math.cos(pit), sp = Math.sin(pit), F = 3400;
    let yaw = yaw0, ca = Math.cos(yaw), sa = Math.sin(yaw), px = 0, pxT = 0;
    const pr = (x, y, z) => { const xr = ca * x + sa * z, zr = -sa * x + ca * z, yv = y - 120, dep = zr * cp - yv * sp, k = F / (F + dep);
      return [cx0 + xr * k * sc, cy0 - (yv * cp + zr * sp) * k * sc, dep, k]; };
    const facing = (nx, nz) => (-sa * nx + ca * nz) * cp < .02;
    const poly = (pts, fill, stroke, lw = 1) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
    const lit = (nx, nz) => .5 + .5 * (nx * .55 + nz * .83);                  // key light from the camera side, upper left
    const shade = l => `rgba(${NAVY},${(.26 * (1 - l)).toFixed(3)})`;
    // vertical cylinder: smooth shaded wall, then the roof
    function cyl(x, z, r, y0, h, side, top, edge, lw = .7) {
      const N = 36, ring = []; for (let i = 0; i < N; i++) { const a = i / N * TAU; ring.push([x + r * Math.cos(a), z + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
      for (let i = 0; i < N; i++) { const p = ring[i], q = ring[(i + 1) % N], nx = (p[2] + q[2]) / 2, nz = (p[3] + q[3]) / 2; if (!facing(nx, nz)) continue;
        const f = [pr(p[0], y0, p[1]), pr(q[0], y0, q[1]), pr(q[0], y0 + h, q[1]), pr(p[0], y0 + h, p[1])]; poly(f, side); poly(f, shade(lit(nx, nz))); }
      const tp = ring.map(p => pr(p[0], y0 + h, p[1])); poly(tp, top, edge, lw);
      // silhouette edges
      ctx.strokeStyle = edge; ctx.lineWidth = lw; const L = pr(x - r * sa, y0, z + r * ca), R2 = pr(x + r * sa, y0, z - r * ca);
      ctx.beginPath(); ctx.moveTo(L[0], L[1]); ctx.lineTo(pr(x - r * sa, y0 + h, z + r * ca)[0], pr(x - r * sa, y0 + h, z + r * ca)[1]); ctx.moveTo(R2[0], R2[1]); ctx.lineTo(pr(x + r * sa, y0 + h, z - r * ca)[0], pr(x + r * sa, y0 + h, z - r * ca)[1]); ctx.stroke();
      return tp;
    }
    function box(x, z, w, d, y0, h, side, top, edge, lw = .7) {
      const hw = w / 2, hd = d / 2, c = [[x - hw, z - hd], [x + hw, z - hd], [x + hw, z + hd], [x - hw, z + hd]], n = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let i = 0; i < 4; i++) { if (!facing(n[i][0], n[i][1])) continue; const p = c[i], q = c[(i + 1) % 4];
        const f = [pr(p[0], y0, p[1]), pr(q[0], y0, q[1]), pr(q[0], y0 + h, q[1]), pr(p[0], y0 + h, p[1])]; poly(f, side); poly(f, shade(lit(n[i][0], n[i][1])), edge, lw); }
      poly(c.map(p => pr(p[0], y0 + h, p[1])), top, edge, lw);
      return c;
    }
    function contact(x, z, r, a = .16) {   // soft contact shadow on the plot
      const p = pr(x - 12, 0, z - 14), rr = r * 1.5 * p[3] * sc, g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr);
      g.addColorStop(0, `rgba(${NAVY},${a})`); g.addColorStop(1, `rgba(${NAVY},0)`);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, sp * 1.1); ctx.translate(-p[0], -p[1]); ctx.fillStyle = g; ctx.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); ctx.restore();
    }
    const pipe = (pts, w, col) => { const P = pts.map(p => pr(...p)); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, w * P[0][3] * sc); ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(.5, w * .3 * P[0][3] * sc); ctx.stroke(); ctx.lineCap = 'butt'; };

    // ---- one object, grown to `g` (0..1) ----
    function drawObj(o, g, T) {
      if (g <= 0) return; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, g * 1.6);
      if (o.k === 'tank') { contact(o.x, o.z, o.r); const h = o.h * g; cyl(o.x, o.z, o.r, 0, h, C.shell, C.roof, `rgba(${NAVY},.35)`);
        if (g > .98) { cyl(o.x, o.z, o.r + .5, h - 6, 4, C.navy2, C.roof, `rgba(${NAVY},.4)`, .5);       // navy wind girder
          const R = o.r * .82, rp = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU; rp.push(pr(o.x + R * Math.cos(a), h + .5, o.z + R * Math.sin(a))); }
          ctx.strokeStyle = `rgba(${NAVY},.18)`; ctx.lineWidth = .7; ctx.beginPath(); rp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } }
      else if (o.k === 'sphere') { contact(o.x, o.z, o.r, .18); const y = o.y * (.6 + .4 * g);
        ctx.strokeStyle = C.steel; ctx.lineWidth = Math.max(1, 3 * sc); ctx.beginPath();
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, fx = o.x + o.r * .85 * Math.cos(a), fz = o.z + o.r * .85 * Math.sin(a); if (!facing(Math.cos(a), Math.sin(a)) && i % 2) continue;
          const b = pr(fx, 0, fz), t = pr(fx, y, fz); ctx.moveTo(b[0], b[1]); ctx.lineTo(t[0], t[1]); } ctx.stroke();
        const c = pr(o.x, y, o.z), rr = o.r * c[3] * sc, gr = ctx.createRadialGradient(c[0] - rr * .38, c[1] - rr * .42, rr * .08, c[0], c[1], rr);
        gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.55, '#E4EAF0'); gr.addColorStop(1, '#A7B5C6');
        ctx.beginPath(); ctx.arc(c[0], c[1], rr, 0, TAU); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = `rgba(${NAVY},.3)`; ctx.lineWidth = .7; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(c[0], c[1], rr, rr * sp * .9, 0, 0, Math.PI); ctx.strokeStyle = `rgba(${NAVY},.18)`; ctx.stroke(); }
      else if (o.k === 'col' || o.k === 'vessel') { const y0 = o.y0 || 0; if (!y0) contact(o.x, o.z, o.r * 1.4); const h = o.h * g;
        const side = o.k === 'vessel' ? C.steelLt : o.c === 'navy' ? C.navy2 : o.c === 'steel' ? C.steel : C.steelLt;
        const top = o.c === 'navy' ? C.navy3 : '#C9D3DE', edge = o.c === 'navy' ? `rgba(${GOLD},.4)` : `rgba(${NAVY},.35)`;
        cyl(o.x, o.z, o.r, y0, h, side, top, edge);
        if (o.k === 'col' && !y0) for (let y = 60; y < h - 20; y += 58) cyl(o.x, o.z, o.r + 3, y, 2, 'rgba(120,140,165,.95)', 'rgba(150,168,190,.95)', `rgba(${NAVY},.35)`, .4);   // platforms
        if (o.k === 'col' && g > .98) { const a = pr(o.x, y0 + h, o.z), b = pr(o.x, y0 + h + 16, o.z); ctx.strokeStyle = `rgba(${NAVY},.5)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
      else if (o.k === 'box') { if (!o.y0) contact(o.x, o.z, Math.max(o.w, o.d) * .5, .14); const h = o.h * g, y0 = o.y0 || 0;
        box(o.x, o.z, o.w, o.d, y0, h, o.side, o.top, o.edge);
        if (o.glass && g > .98) { const hw = o.w / 2, hd = o.d / 2, y1 = 16, y2 = 32;             // a band of glazing on the faces we see
          [[[o.x - hw, o.z + hd], [o.x + hw, o.z + hd], [0, 1]], [[o.x - hw, o.z - hd], [o.x - hw, o.z + hd], [-1, 0]], [[o.x + hw, o.z - hd], [o.x + hw, o.z + hd], [1, 0]], [[o.x - hw, o.z - hd], [o.x + hw, o.z - hd], [0, -1]]]
            .forEach(([p, q, n]) => { if (!facing(n[0], n[1])) return; const e = .04; poly([pr(p[0] + (q[0] - p[0]) * e, y1, p[1] + (q[1] - p[1]) * e), pr(q[0] - (q[0] - p[0]) * e, y1, q[1] - (q[1] - p[1]) * e), pr(q[0] - (q[0] - p[0]) * e, y2, q[1] - (q[1] - p[1]) * e), pr(p[0] + (q[0] - p[0]) * e, y2, p[1] + (q[1] - p[1]) * e)], 'rgba(22,48,75,.72)', `rgba(${GOLD},.35)`, .5); }); } }
      else if (o.k === 'flare') { const h = o.h * g, b = pr(o.x, 0, o.z), t = pr(o.x, h, o.z);
        ctx.strokeStyle = `rgba(${NAVY},.22)`; ctx.lineWidth = .6; ctx.beginPath(); [[-70, -40], [60, -50], [10, 70]].forEach(([dx, dz]) => { const a = pr(o.x + dx, 0, o.z + dz); ctx.moveTo(a[0], a[1]); ctx.lineTo(...pr(o.x, h * .8, o.z).slice(0, 2)); }); ctx.stroke();   // guy wires
        cyl(o.x, o.z, o.r, 0, h, C.steel, '#C9D3DE', `rgba(${NAVY},.4)`);
        if (g > .98) { const r = 7 * t[3] * sc, gg = ctx.createRadialGradient(t[0], t[1] - r, 0, t[0], t[1] - r, r * 2.2); gg.addColorStop(0, `rgba(${GOLD},.55)`); gg.addColorStop(1, `rgba(${GOLD},0)`); ctx.fillStyle = gg; ctx.fillRect(t[0] - r * 3, t[1] - r * 4, r * 6, r * 6); } }
      else if (o.k === 'rack') { const { x0, x1, z, y } = o, xe = x0 + (x1 - x0) * g;
        for (let x = x0; x <= xe + .1; x += 68) { [z - 18, z + 18].forEach(zz => box(x, zz, 5, 5, 0, y, C.steel, C.steelLt, `rgba(${NAVY},.25)`, .4)); box(x, z, 5, 42, y - 4, 4, C.steel, C.steelLt, `rgba(${NAVY},.25)`, .4); }
        if (xe > x0 + 10) { pipe([[x0, y + 3, z - 12], [xe, y + 3, z - 12]], 6, C.steel); pipe([[x0, y + 3, z], [xe, y + 3, z]], 8, '#8FA1B6'); pipe([[x0, y + 3, z + 12], [xe, y + 3, z + 12]], 5, C.steel);
          pipe([[x0, y - 18, z + 6], [xe, y - 18, z + 6]], 4, '#B7C3D1'); }
        if (g > .98) { pipe([[-350, 40, -175 + 54], [-350, 40, -110], [-350, 73, -110]], 4, C.steel); pipe([[-225, 30, -45 - 54], [-225, 30, -110]], 4, C.steel);
          pipe([[30, 40, -150], [30, 40, -110]], 5, C.steel); pipe([[30, 30, -110], [30, 30, 10]], 5, '#8FA1B6'); pipe([[300, 73, -110], [300, 73, -56]], 4, C.steel); pipe([[-220, 30, 116], [-220, 30, -88]], 4, C.steel); } }
      ctx.globalAlpha = a0;
    }
    // glass digital-twin volume with a slow scan plane
    function drawTwin(o, v, T) {
      if (v <= 0) return; const { x0, x1, z0, z1, h } = o, c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], n = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], f = [pr(p[0], 0, p[1]), pr(q[0], 0, q[1]), pr(q[0], h, q[1]), pr(p[0], h, p[1])];
        poly(f, `rgba(232,238,245,${((facing(...n[i]) ? .16 : .08) * v).toFixed(3)})`, `rgba(${GOLD},${(.34 * v).toFixed(3)})`, .7); }
      poly(c.map(p => pr(p[0], h, p[1])), `rgba(255,255,255,${(.12 * v).toFixed(3)})`, `rgba(${GOLD},${(.42 * v).toFixed(3)})`, .7);
      // corner ticks: the twin's reference frame
      ctx.strokeStyle = `rgba(${GOLD},${(.85 * v).toFixed(3)})`; ctx.lineWidth = 1.1; ctx.beginPath();
      c.forEach(([x, z]) => [0, h].forEach(y => { const a = pr(x, y, z), b = pr(x, y + (y ? -18 : 18), z); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); })); ctx.stroke();
      if (!reduce.matches) { const u = (T % 11) / 11, y = h * (.5 - .5 * Math.cos(u * TAU)), sv = v * (.55 + .45 * Math.sin(u * Math.PI));   // up and back down, every 11 s
        poly(c.map(p => pr(p[0], y, p[1])), `rgba(${GOLD},${(.07 * sv).toFixed(3)})`, `rgba(${GOLD},${(.6 * sv).toFixed(3)})`, .8); }
    }
    function drawPane(o, v, T) {
      if (v <= 0) return; const { x, z, w, y0, h } = o, xa = x - w / 2, xb = x + w / 2;
      const s = pr(x - 40, 88, z - 30), s2 = pr(x - 40, y0, z); ctx.strokeStyle = `rgba(${GOLD},${(.6 * v).toFixed(3)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke();
      poly([pr(xa, y0, z), pr(xb, y0, z), pr(xb, y0 + h, z), pr(xa, y0 + h, z)], `rgba(246,248,251,${(.62 * v).toFixed(3)})`, `rgba(${GOLD},${(.55 * v).toFixed(3)})`, .8);
      // a quiet trend line and three level bars — no text
      const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, val = .45 + .22 * Math.sin(u * 5.2 + 1) + .1 * Math.sin(u * 13 + (reduce.matches ? 0 : T * .6)); pts.push(pr(xa + 10 + u * (w * .58), y0 + 10 + val * (h - 20), z)); }
      ctx.strokeStyle = `rgba(${GOLD},${(.95 * v).toFixed(3)})`; ctx.lineWidth = 1.1; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      [.7, .45, .85].forEach((lv, i) => { const bx = xa + w * .72 + i * 11; poly([pr(bx, y0 + 10, z), pr(bx + 6, y0 + 10, z), pr(bx + 6, y0 + 10 + lv * (h - 20), z), pr(bx, y0 + 10 + lv * (h - 20), z)], `rgba(22,48,75,${(.75 * v).toFixed(3)})`); });
    }
    // gold data routes (traced once, then pulses travel along them)
    const routeLen = ROUTES.map(r => r.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - r[i][0], p[1] - r[i][1], p[2] - r[i][2]), 0));
    function drawRoutes(trace, T, idle) {
      if (trace <= 0) return;
      ROUTES.forEach((r, ri) => { const f = ease((trace * 1.25) - ri * .04), L = routeLen[ri] * f; if (f <= 0) return; let acc = 0; const P = [pr(...r[0])];
        for (let i = 1; i < r.length && acc < L; i++) { const s = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1], r[i][2] - r[i - 1][2]), u = Math.min(1, (L - acc) / s);
          P.push(pr(r[i - 1][0] + (r[i][0] - r[i - 1][0]) * u, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * u, r[i - 1][2] + (r[i][2] - r[i - 1][2]) * u)); acc += s; }
        ctx.strokeStyle = `rgba(${GOLD},.92)`; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
        if (idle > 0 && !reduce.matches) { const u = ((T * 38 / routeLen[ri]) + ri * .37) % 1; let d = u * routeLen[ri], q = null;   // a data pulse
          for (let i = 1; i < r.length; i++) { const s = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1], r[i][2] - r[i - 1][2]); if (d <= s) { const w = d / s; q = pr(r[i - 1][0] + (r[i][0] - r[i - 1][0]) * w, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * w, r[i - 1][2] + (r[i][2] - r[i - 1][2]) * w); break; } d -= s; }
          if (q) { const rr = 7 * Math.max(.6, q[3] * sc * 1.4), g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr); g.addColorStop(0, `rgba(255,236,190,${(.95 * idle).toFixed(3)})`); g.addColorStop(.35, `rgba(${GOLD},${(.6 * idle).toFixed(3)})`); g.addColorStop(1, `rgba(${GOLD},0)`); ctx.fillStyle = g; ctx.fillRect(q[0] - rr, q[1] - rr, rr * 2, rr * 2); } } });
    }
    function drawSensors(T, start) {
      SENSORS.forEach((s, i) => { const on = ease((T - start - i * .14) / .35); if (on <= 0) return; const p = pr(...s), r = Math.max(1.8, 3 * p[3] * sc);
        const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 4); g.addColorStop(0, `rgba(${GOLD},${(.45 * on).toFixed(3)})`); g.addColorStop(1, `rgba(${GOLD},0)`); ctx.fillStyle = g; ctx.fillRect(p[0] - r * 4, p[1] - r * 4, r * 8, r * 8);
        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fillStyle = `rgba(${GOLD},${on.toFixed(3)})`; ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${(.9 * on).toFixed(3)})`; ctx.lineWidth = .8; ctx.stroke();
        if (!reduce.matches && T > start + 2.2) { const ph = ((T - start) / .9 - i) / SENSORS.length, u = (ph - Math.floor(ph)) * SENSORS.length; if (u < 1) {   // AI monitoring: sensors take turns to ping
          ctx.beginPath(); ctx.arc(p[0], p[1], r + u * 16, 0, TAU); ctx.strokeStyle = `rgba(${GOLD},${(.7 * (1 - u)).toFixed(3)})`; ctx.lineWidth = .9; ctx.stroke(); } } });
    }
    // depth order is fixed by the camera (the parallax is too small to change it)
    const depth = o => o.k === 'rack' ? pr((o.x0 + o.x1) / 2, 0, o.z)[2] : o.k === 'twin' ? pr((o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2)[2] : pr(o.x, 0, o.z)[2];
    let order = [];
    function fit() {
      yaw = yaw0; ca = Math.cos(yaw); sa = Math.sin(yaw); sc = 1; cx0 = 0; cy0 = 0;
      const pts = []; [[-450, 0, -275], [470, 0, -275], [470, 0, 260], [-450, 0, 260], [-450, -16, 260], [470, -16, 260], [-450, -16, -275], [470, -16, -275], [30, 316, -170], [420, 345, -215], [-100, 330, -225], [160, 330, -95]].forEach(p => pts.push(pr(...p)));
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys), pad = Math.min(W, H) * .05;
      sc = Math.min((W - pad * 2) / bw, (H - pad * 2) / bh); cx0 = W / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * sc; cy0 = H / 2 - (Math.max(...ys) + Math.min(...ys)) / 2 * sc;
      order = [...OBJS, TWIN, PANE].map(o => ({ o, d: depth(o) })).sort((a, b) => b.d - a.d).map(e => e.o);
    }
    function draw(now) {
      const T = reduce.matches || t0 < 0 ? 99 : (now - t0) / 1000;
      px += (pxT - px) * .06; yaw = yaw0 + px * .05; ca = Math.cos(yaw); sa = Math.sin(yaw);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      // the plot: a light slab with a fine survey grid
      const P = [[-450, -275], [470, -275], [470, 260], [-450, 260]], plotA = ease(T / .6);
      ctx.globalAlpha = plotA;
      const sh = pr(0, -16, 0), rx = 640 * sh[3] * sc, g0 = ctx.createRadialGradient(sh[0], sh[1] + 20 * sc, 0, sh[0], sh[1] + 20 * sc, rx); g0.addColorStop(0, `rgba(${NAVY},.10)`); g0.addColorStop(1, `rgba(${NAVY},0)`);
      ctx.save(); ctx.translate(sh[0], sh[1]); ctx.scale(1, sp * 1.2); ctx.translate(-sh[0], -sh[1]); ctx.fillStyle = g0; ctx.fillRect(sh[0] - rx, sh[1] - rx, rx * 2, rx * 2); ctx.restore();
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach((n, i) => { if (!facing(...n)) return; const p = P[i], q = P[(i + 1) % 4]; poly([pr(p[0], -16, p[1]), pr(q[0], -16, q[1]), pr(q[0], 0, q[1]), pr(p[0], 0, p[1])], '#E4E8EC', `rgba(${NAVY},.18)`, .6); });
      poly(P.map(p => pr(p[0], 0, p[1])), C.plot, `rgba(${NAVY},.16)`, .8);
      ctx.strokeStyle = `rgba(${NAVY},.05)`; ctx.lineWidth = .6; ctx.beginPath();
      for (let x = -440; x <= 460; x += 40) { const a = pr(x, 0, -275), b = pr(x, 0, 260); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      for (let z = -270; z <= 260; z += 40) { const a = pr(-450, 0, z), b = pr(470, 0, z); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.stroke();
      ctx.globalAlpha = 1;
      // 1 · the plant rises (back to front)  2 · data lines trace  3 · glass twin layer  4 · sensors light in turn
      const trace = ease((T - 1.5) / 1.6), twin = ease((T - 2.7) / 1.0), idle = ease((T - 3.6) / .8);
      order.forEach((o, i) => { if (o.k === 'twin') drawTwin(o, twin, T); else if (o.k === 'pane') drawPane(o, twin, T); else drawObj(o, ease((T - .2 - i * .055) / .75), T); });
      drawRoutes(trace, T, idle);
      drawSensors(T, 3.1);
    }
    const loop = now => { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(W < 700 ? 1.5 : 2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); fit(); draw(performance.now()); }
    const onMove = e => { const r = canvas.getBoundingClientRect(); pxT = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)); };
    const onLeave = () => { pxT = 0; };
    if (!reduce.matches) { canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerleave', onLeave); }
    resize();
    return { resize,
      show(v) { visible = v; if (v) { if (t0 < 0) t0 = performance.now(); if (reduce.matches) draw(performance.now()); else kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
      dispose() { visible = false; if (raf) cancelAnimationFrame(raf); canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave); } };
  }
  return { create };
})();
