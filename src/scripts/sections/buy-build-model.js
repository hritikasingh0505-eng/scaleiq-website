/* The buy-and-build model — an interactive 3D platform (Apple-style direct manipulation).
   Scene: ScaleIQ core standing on three stacked shared layers (permanent capital · group-wide business development ·
   network of peer founders); six portfolio companies, each a different shape on its own base, linked to the platform.
   One continuous stage value P (0 = Acquire, 1 = Build, 2 = Stay independent) drives the whole scene.
   V2: SCROLL drives P, like the About section did. The model is pinned while the page scrolls through its track;
   scrolling down moves Acquire → Build → Stay independent, scrolling up reverses it. P follows the scroll through a
   critically damped spring (no snapping, never a jump). Sideways drag still turns the platform; vertical gestures
   are left to the page so scrolling always works.
   Canvas 2D with a small perspective projection; paused off screen; one still frame for reduced motion.
   Content from ScaleIQ's own description — no figures, no company names. */
const SXBB = (() => {
  const TAU = Math.PI * 2, GOLD = '216,178,90', NAVY = '22,48,75', INK = '70,88,110';
  const LAYERS = [
    { name: 'Permanent capital', r: 300, y0: 0, h: 16, side: '#16304B', top: '#1E3A5C', edge: `rgba(${GOLD},.55)` },
    { name: 'Group-wide business development', r: 250, y0: 22, h: 14, side: 'rgba(214,222,232,.95)', top: 'rgba(246,248,250,.97)', edge: `rgba(${NAVY},.35)` },
    { name: 'Network of peer founders', r: 200, y0: 42, h: 12, side: `rgba(${GOLD},.55)`, top: 'rgba(250,244,228,.98)', edge: `rgba(${GOLD},.95)` }
  ];
  // six companies: distinct footprints (sides; 0 = round), heights and turns — each keeps its own identity
  const CO = [[0, 96], [3, 84], [4, 104], [5, 90], [6, 78], [4, 70]].map(([n, h], i) => ({ n, h, a: -Math.PI / 2 + i * TAU / 6, rot: n === 4 && i === 2 ? Math.PI / 4 : i * .3 }));
  // Build turns each company into an energy-technology structure: a stack of sections, bottom to top.
  // Each section: [sides (0 = round), radius, height, side colour, structural bands, glass mullions]
  const LT = '#E9EEF3', GL = '#D5DEE8', NV = '#16304B';
  const STRUCT = [
    { s: [[0, 34, 40, LT, 2], [0, 26, 46, GL, 2, 1], [0, 15, 18, NV, 1]], mast: 22 },          // energy column: base drum, glass core, navy crown
    { s: [[4, 40, 20, NV, 1], [4, 30, 58, LT, 3], [4, 20, 22, GL, 1, 1]] },                    // modular block: navy podium, banded body, glass top
    { s: [[6, 38, 34, LT, 2], [6, 30, 32, GL, 1, 1], [6, 21, 28, LT, 2], [6, 12, 10, NV, 0]] },  // stepped hexagonal tiers
    { s: [[4, 38, 24, LT, 1], [4, 22, 76, NV, 4], [4, 31, 5, LT, 0]] },                        // service shaft with an elevated deck
    { s: [[0, 36, 18, NV, 1], [0, 30, 56, GL, 2, 1], [0, 34, 6, LT, 0], [0, 18, 18, LT, 1]] },   // glass cylinder with a ring deck
    { s: [[4, 40, 30, LT, 2], [4, 33, 24, GL, 1, 1], [4, 25, 22, NV, 1]] }                     // low modular facility, stepped
  ];
  function create(canvas, onStep, onLayer, opts) {
    const SCROLL = !!(opts && opts.scroll);
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let W = 1, H = 1, dpr = 1, raf = 0, visible = false, last = 0;
    let yaw = -.35, vel = 0, drag = null, idle = true;
    let P = 0, pv = 0, target = null, stage = -1, introT = -1, nudgeT = -1, touched = false;   // stage progress, its velocity, spring target
    const pit = .5, cp = Math.cos(pit), sp = Math.sin(pit), F = 2600; let ca = 1, sa = 0, sc = 1, cx0 = 0, cy0 = 0;
    const pr = (x, y, z) => { const xr = ca * x + sa * z, zr = -sa * x + ca * z, yv = y - 60, dep = zr * cp - yv * sp, k = F / (F + dep);
      return [cx0 + xr * k * sc, cy0 - (yv * cp + zr * sp) * k * sc, dep, k]; };
    const facing = (nx, nz) => (-sa * nx + ca * nz) * cp < .02;           // outward normal points toward the camera
    const poly = (pts, fill, stroke, lw = 1) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
    const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    // prism / cylinder: footprint polygon (n sides, 0 = 40-sided round), sides lit by angle, then top face
    function prism(cx, cz, r, y0, h, n, rot, st) {
      const N = n || 40, base = [], top = [];
      for (let i = 0; i < N; i++) { const a = rot + i / N * TAU; base.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
      const faces = [];
      for (let i = 0; i < N; i++) { const p = base[i], q = base[(i + 1) % N], mx = (p[0] + q[0]) / 2 - cx, mz = (p[1] + q[1]) / 2 - cz, l = Math.hypot(mx, mz) || 1;
        if (!facing(mx / l, mz / l)) continue; const lit = .5 + .5 * ((mx / l) * -.55 + (mz / l) * -.83);
        faces.push({ pts: [pr(p[0], y0, p[1]), pr(q[0], y0, q[1]), pr(q[0], y0 + h, q[1]), pr(p[0], y0 + h, p[1])], lit }); }
      faces.forEach(f => { poly(f.pts, st.side); if (st.shade !== false) poly(f.pts, `rgba(10,23,38,${(.16 * (1 - f.lit)).toFixed(3)})`); if (n) poly(f.pts, null, st.edge, st.lw || 1); });
      base.forEach(p => top.push(pr(p[0], y0 + h, p[1])));
      poly(top, st.top, st.topEdge || st.edge, st.topLw || st.lw || 1.2);
      if (!n) { ctx.strokeStyle = st.edge; ctx.lineWidth = st.lw || 1; const bot = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU; if (facing(Math.cos(a), Math.sin(a))) bot.push(pr(cx + r * Math.cos(a), y0, cz + r * Math.sin(a))); else if (bot.length) { ctx.beginPath(); bot.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); bot.length = 0; } }
        if (bot.length > 1) { ctx.beginPath(); bot.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } }
      return top;
    }
    function glow(x, y, z, r, a) { const p = pr(x, y, z), rr = r * p[3] * sc; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr); g.addColorStop(0, `rgba(${GOLD},${a})`); g.addColorStop(1, `rgba(${GOLD},0)`); ctx.fillStyle = g; ctx.fillRect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); }
    // stage choreography, all as functions of P (no timers): B = Build progress, S = Stay-independent progress
    const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
    let B = 0, S = 0, now0 = 0;
    const coArrive = i => introT < 0 ? 1 : ease(((now0 - introT) / 1000 - .15 - i * .14) / .9);   // companies arrive once, on first view
    const layerLift = i => ease((B - .04 - i * .2) / .2) * (1 - ease((B - .34 - i * .2) / .3));
    const layerLit = i => ease((B - .04 - i * .2) / .22) * (1 - ease((S - .1) / .5));
    const coLift = i => ease((S - i * .07) / .55) + Math.max(0, P - 2);                     // past the last stage: a soft extra lift (rubber band)
    const morph = i => ease((B - .1 - i * .09) / .42);                                      // structures rise one after another through Build
    // structural lines on the faces that face the camera: horizontal bands, and (on glass) slim vertical mullions
    function lines(cx, cz, r, n, rot, y0, h, bands, mull, stroke) {
      const N = n || 40, v = []; for (let k = 0; k < N; k++) { const a = rot + k / N * TAU; v.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
      ctx.strokeStyle = stroke; ctx.lineWidth = .7; ctx.beginPath();
      for (let k = 0; k < N; k++) { const p = v[k], q = v[(k + 1) % N], mx = (p[0] + q[0]) / 2 - cx, mz = (p[1] + q[1]) / 2 - cz, l = Math.hypot(mx, mz) || 1;
        if (!facing(mx / l, mz / l)) continue;
        for (let j = 1; j <= bands; j++) { const y = y0 + h * j / (bands + 1), a = pr(p[0], y, p[1]), b = pr(q[0], y, q[1]); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
        if (mull && (n ? true : k % 4 === 0)) { const fs = n ? [1 / 3, 2 / 3] : [0]; fs.forEach(f => { const x = p[0] + (q[0] - p[0]) * f, z = p[1] + (q[1] - p[1]) * f, a = pr(x, y0 + 2, z), b = pr(x, y0 + h - 2, z); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }); } }
      ctx.stroke();
    }
    // an energy-technology structure on the company's base, rising section by section.
    // m = how far it has risen (0..1); g = Stay-independent gold, applied ONLY to upward-facing top planes and their upper edges
    function structure(o, spec, m, g) {
      g = Math.min(1, g); const rot = o.c.rot, total = spec.s.reduce((a, x) => a + x[2], 0); let y = o.y + 8, left = total * m, topY = y;
      const goldTop = `rgba(${GOLD},${(.22 + .5 * g).toFixed(2)})`, goldEdge = `rgba(${GOLD},${(.55 + .45 * g).toFixed(2)})`;
      for (const [n, r, h, side, bands, mull] of spec.s) {
        if (left <= 0) break; const hh = Math.min(h, left), navy = side === NV, rr = n === 4 ? r * Math.SQRT2 : r, rt = n === 4 ? rot + Math.PI / 4 : rot;
        prism(o.x, o.z, rr, y, hh, n, rt, { side, top: g > .02 ? goldTop : (navy ? '#1E3A5C' : '#F7F9FB'), edge: navy ? `rgba(${GOLD},.45)` : `rgba(${NAVY},.55)`, lw: .8,
          topEdge: g > .02 ? goldEdge : null, topLw: g > .02 ? 1.2 : null });
        if (hh > 8) lines(o.x, o.z, rr, n, rt, y, hh, hh >= h ? bands : Math.floor(bands * hh / h), mull && hh > 14, navy ? 'rgba(255,255,255,.22)' : `rgba(${NAVY},.22)`);
        y += hh; left -= hh; topY = y; }
      if (spec.mast && m > .98) { const a = pr(o.x, topY, o.z), b = pr(o.x, topY + spec.mast, o.z); ctx.strokeStyle = g > .02 ? goldEdge : `rgba(${NAVY},.55)`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      if (g > .02 && m > .9) glow(o.x, topY + 2, o.z, 64, (.3 * g).toFixed(3));   // a soft, controlled glow just above the roof
    }
    function draw(now) {
      now0 = now; B = cl(P); S = cl(P - 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ca = Math.cos(yaw); sa = Math.sin(yaw); sc = Math.min(W / 1120, H / 660) * (W < 700 ? 1.2 : 1); cx0 = W / 2; cy0 = H * .436;   // measured: the model's drawing (all stages) is centred in its frame with equal room above and below
      // soft floor shadow
      const sh = pr(0, 0, 0), rx = 520 * sh[3] * sc, g = ctx.createRadialGradient(sh[0], sh[1], 0, sh[0], sh[1], rx);
      g.addColorStop(0, `rgba(${NAVY},.12)`); g.addColorStop(1, `rgba(${NAVY},0)`); ctx.save(); ctx.translate(sh[0], sh[1]); ctx.scale(1, sp * 1.05); ctx.translate(-sh[0], -sh[1]); ctx.fillStyle = g; ctx.fillRect(sh[0] - rx, sh[1] - rx, rx * 2, rx * 2); ctx.restore();
      const cos = CO.map((c, i) => { const k = coArrive(i), R = 420 + (1 - k) * 200 + Math.max(0, -P) * 160, x = R * Math.cos(c.a), z = R * Math.sin(c.a);
        return { c, i, k, x, z, y: (1 - k) * 120 + coLift(i) * 22, d: pr(x, 0, z)[2] }; });
      const back = cos.filter(o => o.d >= 0).sort((a, b) => b.d - a.d), front = cos.filter(o => o.d < 0).sort((a, b) => b.d - a.d);
      const link = o => { if (o.k < .98) return; const ind = 1 - .65 * S, a = pr(o.x * .78, 2, o.z * .78), b = pr(LAYERS[0].r * Math.cos(o.c.a), 8, LAYERS[0].r * Math.sin(o.c.a));
        ctx.setLineDash(S > .5 ? [4, 5] : []); ctx.strokeStyle = `rgba(${GOLD},${(.85 * ind).toFixed(2)})`; ctx.lineWidth = Math.max(.8, 1.1 * sc); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
        if (!reduce.matches && S < .98) { const u = ((now / 1000) * .45 + o.i * .17) % 1, px = a[0] + (b[0] - a[0]) * (1 - u), py = a[1] + (b[1] - a[1]) * (1 - u), rr = 10 * Math.max(sc, .5), gg = ctx.createRadialGradient(px, py, 0, px, py, rr); gg.addColorStop(0, `rgba(${GOLD},${(.8 * (1 - S)).toFixed(3)})`); gg.addColorStop(1, `rgba(${GOLD},0)`); ctx.fillStyle = gg; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2); } };
      const company = o => { const { c } = o, base = { side: 'rgba(236,240,245,1)', top: '#fff', edge: `rgba(${NAVY},.35)` };
        ctx.globalAlpha = Math.min(1, .15 + o.k);
        prism(o.x, o.z, 58, o.y, 8, 0, 0, base);
        const m = morph(o.i), lift = coLift(o.i), a0 = ctx.globalAlpha;
        if (m < .999) { const st = { side: '#EEF2F6', top: lift > .02 && m < .02 ? `rgba(${GOLD},${(.25 + .55 * lift).toFixed(2)})` : '#FFFFFF', edge: `rgba(${NAVY},.8)`, lw: .95 };
          ctx.globalAlpha = a0 * (1 - ease(m * 1.4));                              // the original shape sinks away…
          prism(o.x, o.z, c.n === 3 ? 40 : 34, o.y + 8, Math.max(1, c.h * (1 - m)), c.n, c.rot, st);
          if (lift > .02 && m < .02) glow(o.x, o.y + 8 + c.h, o.z, 70, (.35 * lift).toFixed(3)); }
        if (m > .001) { ctx.globalAlpha = a0 * Math.min(1, m * 2.5); structure(o, STRUCT[o.i], m, lift); }   // …as the energy-tech structure rises in its place
        ctx.globalAlpha = 1; };
      back.forEach(link); back.forEach(company);
      // the platform: three stacked shared layers, then the ScaleIQ core
      LAYERS.forEach((L, i) => { const lift = layerLift(i) * 16, lit = layerLit(i);
        const top = prism(0, 0, L.r, L.y0 + lift, L.h, 0, 0, { side: L.side, top: L.top, edge: lit > .05 ? `rgba(${GOLD},1)` : L.edge, lw: lit > .05 ? 1.5 : .85 });
        if (i === 2) { const P = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + .13; P.push(pr(165 * Math.cos(a), L.y0 + L.h + lift + .5, 165 * Math.sin(a))); }
          ctx.strokeStyle = `rgba(${GOLD},.8)`; ctx.lineWidth = .75; ctx.beginPath(); P.forEach((p, k) => { const q = P[(k + 5) % 12]; ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }); ctx.stroke();
          P.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 2.6 * Math.max(sc, .6), 0, TAU); ctx.fillStyle = `rgba(${GOLD},1)`; ctx.fill(); }); }
        if (i === 1) { ctx.strokeStyle = `rgba(${NAVY},.18)`; ctx.lineWidth = 1; ctx.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, p = pr(205 * Math.cos(a), L.y0 + L.h + lift + .5, 205 * Math.sin(a)), q = pr(245 * Math.cos(a), L.y0 + L.h + lift + .5, 245 * Math.sin(a)); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke(); }
        if (lit > .05) glow(0, L.y0 + L.h, 0, L.r * 1.05, (.18 * lit).toFixed(3)); });
      const coreTop = prism(0, 0, 66, 54, 104, 0, 0, { side: '#0F2236', top: '#16304B', edge: `rgba(${GOLD},.9)`, lw: 1 });
      prism(0, 0, 66, 158, 4, 0, 0, { side: `rgba(${GOLD},.9)`, top: '#1E3A5C', edge: `rgba(${GOLD},1)`, lw: 1.2, shade: false });
      const cp0 = pr(0, 162, 0); ctx.fillStyle = '#D8B25A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.max(13, 22 * sc * cp0[3]).toFixed(1)}px 'Playfair Display', Georgia, serif`; ctx.fillText('ScaleIQ', cp0[0], cp0[1]);
      front.forEach(link); front.forEach(company);
      // layer names live in the HTML legend; it lights up in step with Build
      if (onLayer) onLayer(P > .02 && P < 1.5 ? LAYERS.map((_, i) => layerLit(i) > .5) : null);
      const st = Math.max(0, Math.min(2, Math.round(P))); if (onStep) onStep(st, P, st !== stage); stage = st;
    }
    // spring: critically damped (Apple default damping 1.0, response .42 s) — interruptible, starts from the live value
    const K = Math.pow(TAU / .42, 2), C = 2 * Math.sqrt(K);
    const D = () => Math.max(120, Math.min(240, H * .42));                        // drag distance for one stage
    const rubber = (o, d) => (o * d * .55) / (d + .55 * Math.abs(o));             // soft resistance past the first/last stage
    const loop = now => { raf = 0; if (!visible) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (!drag) { if (Math.abs(vel) > .002) { yaw += vel * dt; vel *= Math.pow(.06, dt); } else if (idle && !reduce.matches) yaw += .05 * dt; }
      if (!drag && target !== null) { for (let k = 0; k < 2; k++) { const h = dt / 2; pv += (-K * (P - target) - C * pv) * h; P += pv * h; }
        if (Math.abs(P - target) < .0005 && Math.abs(pv) < .01) { P = target; pv = 0; } }
      // one quiet hint on first view: the model leans a little toward Build and back, showing it moves vertically
      if (!touched && nudgeT > 0 && now > nudgeT) { const u = (now - nudgeT) / 1400; if (u >= 1) { nudgeT = -1; P = 0; } else P = .16 * Math.sin(Math.PI * ease(u)); }
      draw(now); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(loop); } };
    const settle = (to, v) => { touched = true; nudgeT = -1; target = to; pv = v || 0; if (reduce.matches) { P = to; pv = 0; draw(performance.now()); } kick(); };
    const play = () => { if (reduce.matches) { draw(performance.now()); return; } introT = performance.now(); if (!touched && !SCROLL) nudgeT = introT + 2300; kick(); };
    // direct manipulation. Vertical drag = stages (down = forward), horizontal drag = turn. Axis locks after 8 px.
    canvas.addEventListener('pointerdown', e => { if (e.button > 0) return; touched = true; nudgeT = -1;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, P0: P, h: [[performance.now(), e.clientX, e.clientY]], axis: null }; vel = 0; target = null; pv = 0; });
    canvas.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.axis) { if (Math.hypot(dx, dy) < 8) return; drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} canvas.classList.add('dragging');
        if (drag.axis === 'y' && SCROLL) { try { canvas.releasePointerCapture(e.pointerId); } catch (_) {} canvas.classList.remove('dragging'); drag = null; return; }   // vertical = page scroll
        if (drag.axis === 'x') idle = false; else { drag.y = e.clientY; drag.P0 = P; } }
      if (e.cancelable) e.preventDefault();
      drag.h.push([performance.now(), e.clientX, e.clientY]); if (drag.h.length > 6) drag.h.shift();
      if (drag.axis === 'x') yaw = drag.yaw - dx * .006;
      else { const d = D(), raw = drag.P0 + (e.clientY - drag.y) / d; P = raw < 0 ? -rubber(-raw * d, d) / d : raw > 2 ? 2 + rubber((raw - 2) * d, d) / d : raw; }
      if (reduce.matches || !raf) draw(performance.now()); });
    const up = e => { if (!drag || e.pointerId !== drag.id) return; const a = drag.h[0], b = drag.h[drag.h.length - 1], dt = (b[0] - a[0]) / 1000;
      if (drag.axis === 'x') { vel = dt > 0 ? -(b[1] - a[1]) / dt * .006 : 0; if (reduce.matches) vel = 0; }
      if (!SCROLL && (drag.axis === 'y' || drag.axis === null)) {
        const vy = drag.axis && dt > 0 && performance.now() - b[0] < 120 ? (b[2] - a[2]) / dt : 0;     // px/s at release (0 if the finger paused)
        const proj = P + (vy / 1000) * .99 / (1 - .99) / D();                                  // where the gesture is heading (Apple's projection)
        settle(Math.max(0, Math.min(2, Math.round(proj))), vy / D()); }                        // hand the finger's velocity to the spring
      canvas.classList.remove('dragging'); drag = null; kick(); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); idle = false; vel = (e.key === 'ArrowLeft' ? 1 : -1) * 1.4; kick(); }
      if (!SCROLL && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const base = target !== null ? target : Math.round(P); settle(Math.max(0, Math.min(2, base + (e.key === 'ArrowDown' ? 1 : -1))), pv); } });
    function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(W < 700 ? 1.5 : 2, devicePixelRatio || 1); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); draw(performance.now()); }
    resize();
    return { resize, play, show(v) { visible = v; if (v) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } }, dispose() { visible = false; if (raf) cancelAnimationFrame(raf); }, get progress() { return P; },
      scrub(p) { touched = true; nudgeT = -1; target = Math.max(0, Math.min(2, p)); if (reduce.matches || !visible) { P = target; pv = 0; draw(performance.now()); } kick(); } };
  }
  return { create, LAYERS };
})();

const sxModel = () => {
  const STEPS = [
    ['01', 'Acquire', 'We acquire energy-technology companies and bring them into the ScaleIQ group.'],
    ['02', 'Build', 'Each company gains permanent capital, group-wide business development and a network of peer founders.'],
    ['03', 'Stay independent', 'Portfolio companies keep their names, their leadership and their operational independence.']
  ];
  return `<section class="sx sx-model" id="model" data-scene="none" aria-labelledby="sxm-h">
  <div class="wrap">
    <div class="sxm-head"><h2 id="sxm-h">One group. Independent companies.</h2>
      <p class="lead">ScaleIQ is a private equity firm focused on energy technology. We acquire and build energy-technology companies, and back them for the long term.</p></div>
    <div class="sxm-track"><div class="sxm-pin"><div class="sxm-vis">
    <div class="sxm-stage"><canvas class="sxm-cv" tabindex="0" role="img" aria-label="3D model: the ScaleIQ core stands on three shared layers — permanent capital, group-wide business development and a network of peer founders — linked to six portfolio companies, each a different shape on its own base. Scroll to move through the three stages; drag sideways or use the left and right arrow keys to turn it."></canvas><p class="sxm-live" aria-live="polite"></p></div>
    <ul class="sxm-legend" aria-label="The three shared layers, from the base up">${SXBB.LAYERS.map((l, i) => `<li class="l${i}"><i aria-hidden="true"></i>${l.name}</li>`).join('')}</ul></div>
    <ol class="sxm-steps" aria-label="The three stages of the model">${STEPS.map((s, i) => `<li class="sxm-step" id="sxm-t${i}"><span class="sxm-n">${s[0]}</span><span class="sxm-st">${s[1]}</span><span class="sxm-sp">${s[2]}</span></li>`).join('')}</ol>
    </div></div>
  </div>
</section>`;
};
function sxModelInit() {
  const m = document.getElementById('model'); if (!m) return () => {};
  const cards = [...m.querySelectorAll('.sxm-step')], live = m.querySelector('.sxm-live'), NAMES = ['Acquire', 'Build', 'Stay independent'];
  // the cards are labels now: the active one is marked, and each card's gold bar fills as the drag moves into that stage
  let lastF = '';
  const mark = (i, P, changed) => { const f = cards.map((_, k) => Math.max(0, Math.min(1, P - k + 1)).toFixed(3)), key = f.join() + i; if (key === lastF) return; lastF = key;
    cards.forEach((c, k) => { c.style.setProperty('--f', f[k]); if (changed) { c.classList.toggle('on', k === i); if (k === i) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current'); } });
    if (changed && live && P !== 0) live.textContent = `Stage ${i + 1} of 3: ${NAMES[i]}`; };
  const lis = [...m.querySelectorAll('.sxm-legend li')]; let lk = '';
  const lay = on => { const k = on ? on.join() : ''; if (k === lk) return; lk = k; m.classList.toggle('sxm-building', !!on); lis.forEach((li, i) => li.classList.toggle('lit', !!(on && on[i]))); };
  let E = null; try { E = SXBB.create(m.querySelector('.sxm-cv'), mark, lay, { scroll: true }); } catch (e) { E = null; }
  if (!E) { m.classList.add('sxm-static'); return () => {}; }
  let played = false;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { E.show(e.isIntersecting); if (e.isIntersecting && !played && e.intersectionRatio > .35) { played = true; E.play(); } }), { threshold: [0, .35] }) : null;
  if (io) io.observe(m.querySelector('.sxm-stage')); else { E.show(true); E.play(); }
  // scroll → stage. Wide screens: the stage is pinned while the page scrolls through a tall track (like About).
  // Narrow screens: the model stays pinned at the top while the three cards scroll past a reading line below it.
  const track = m.querySelector('.sxm-track'), pin = m.querySelector('.sxm-pin'), stage = m.querySelector('.sxm-stage'), narrow = matchMedia('(max-width: 980px)');
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const progress = () => {
    if (!narrow.matches) { const r = track.getBoundingClientRect(), span = track.offsetHeight - innerHeight; const a = span > 0 ? cl(-r.top / span) : 0; return 2 * cl((a - .06) / .86); }
    const top = stage.getBoundingClientRect().bottom, line = top + (innerHeight - top) * .42;
    const c = cards.map(el => { const r = el.getBoundingClientRect(); return r.top + Math.min(r.height / 2, 90); });
    if (line <= c[0]) return 0; for (let k = 0; k < 2; k++) if (line <= c[k + 1]) return k + (line - c[k]) / (c[k + 1] - c[k]); return 2; };
  let tk = false; const onS = () => { if (tk) return; tk = true; requestAnimationFrame(() => { tk = false; const r = m.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) E.scrub(progress()); }); };
  addEventListener('scroll', onS, { passive: true });
  const onR = () => { E.resize(); onS(); }; addEventListener('resize', onR); if (document.fonts) document.fonts.ready.then(onR); narrow.addEventListener('change', onR);
  onS();
  return () => { if (io) io.disconnect(); removeEventListener('resize', onR); removeEventListener('scroll', onS); narrow.removeEventListener('change', onR); E.dispose(); };
}

