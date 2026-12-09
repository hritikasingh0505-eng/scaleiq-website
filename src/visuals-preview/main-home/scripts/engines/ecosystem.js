/* ScaleIQ hero — the energy-technology ecosystem in 3D (Direction A, architectural).
   A layered navy-and-gold AI core with a slowly turning gold crystal; six floating platforms for the six
   categories ScaleIQ serves, linked to the core by fine gold lines with travelling data points.
   The whole ecosystem revolves slowly around the core; drag (or arrow keys) to turn it, it carries the
   momentum and then settles back into its own revolve. Labels are real HTML positioned on the projected
   platforms, so they stay crisp, readable by screen readers, focusable and clickable.
   Canvas 2D with a small perspective projection and back-to-front drawing. Paused off screen;
   one still frame with reduced motion. No libraries. */
const SXECO = (() => {
  const TAU = Math.PI * 2, GOLD = '216,178,90', NAVY = '10,23,38', INK = '22,48,75';
  const R = 390, PS = 74, PH = 24, PY = 52;              // platform orbit radius, half-size, thickness, float height
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);
  const OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const OE = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]];

  function create(canvas, labels, opts = {}) {
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const N = labels.length;
    let W = 1, H = 1, dpr = 1, sc = 1, cx0 = 0, cy0 = 0, raf = 0, visible = false, last = 0, t0 = performance.now();
    let yaw = -.42, vel = 0, drag = null, hl = -1, ca = 1, sa = 0, spd = 1;   // spd eases to 0 while a category is pointed at, so it holds still to be read and clicked
    const AUTO = .085;                                      // revolve speed, rad/s — one turn every ~74 s
    const pit = .56, cp = Math.cos(pit), sp = Math.sin(pit), F = 2800;
    const pr = (x, y, z) => { const xr = ca * x + sa * z, zr = -sa * x + ca * z, yv = y - 70, dep = zr * cp - yv * sp, k = F / (F + dep);
      return [cx0 + xr * k * sc, cy0 - (yv * cp + zr * sp) * k * sc, dep, k]; };
    const facing = (nx, nz) => (-sa * nx + ca * nz) * cp < .02;
    const poly = (pts, fill, stroke, lw = 1) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
    const line = (a, b, style, lw) => { ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    // n-sided prism (n = 4 square slab, 8 octagon tier); sides shaded by their angle to a key light
    function prism(cx, cz, r, y0, h, n, rot, st) {
      const v = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; v.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
      for (let i = 0; i < n; i++) { const p = v[i], q = v[(i + 1) % n], mx = (p[0] + q[0]) / 2 - cx, mz = (p[1] + q[1]) / 2 - cz, l = Math.hypot(mx, mz) || 1;
        if (!facing(mx / l, mz / l)) continue;
        const lit = .5 + .5 * ((mx / l) * -.6 + (mz / l) * -.8), f = [pr(p[0], y0, p[1]), pr(q[0], y0, q[1]), pr(q[0], y0 + h, q[1]), pr(p[0], y0 + h, p[1])];
        poly(f, st.side); poly(f, `rgba(${NAVY},${(.28 * (1 - lit)).toFixed(3)})`, st.edge, st.lw || .6); }
      const top = v.map(p => pr(p[0], y0 + h, p[1])); poly(top, st.top, st.rim || st.edge, st.rimW || .8); return top;
    }
    const plat = labels.map((el, i) => ({ el, i, a: -Math.PI / 2 + i * TAU / N }));

    function draw(now) {
      const t = (now - t0) / 1000, still = reduce.matches;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ca = Math.cos(yaw); sa = Math.sin(yaw);
      // floor: a quiet orbit ring and the core's gold ring
      [[R, `rgba(${INK},.16)`, [2, 5]], [R * .52, `rgba(${GOLD},.5)`, []]].forEach(([r, s, d]) => {
        ctx.setLineDash(d); ctx.strokeStyle = s; ctx.lineWidth = .8; ctx.beginPath();
        for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU, p = pr(r * Math.cos(a), 0, r * Math.sin(a)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.stroke(); ctx.setLineDash([]); });
      // platforms (reveal one after another), their links to the core and the data points on them
      const P = plat.map(p => { const rev = still ? 1 : ease(clamp((t - .25 - p.i * .16) / .7)), bob = still ? 0 : Math.sin(t * .9 + p.i * 1.1) * 5;
        const x = R * Math.cos(p.a), z = R * Math.sin(p.a); return { ...p, x, z, rev, y: PY + bob - (1 - rev) * 30, d: pr(x, 0, z)[2] }; });
      P.forEach(p => { if (p.rev <= 0) return; const on = hl === p.i, from = pr(Math.cos(p.a) * 128, 30, Math.sin(p.a) * 128), to = pr(p.x - Math.cos(p.a) * PS, p.y, p.z - Math.sin(p.a) * PS);
        const end = [from[0] + (to[0] - from[0]) * p.rev, from[1] + (to[1] - from[1]) * p.rev];
        line(from, end, `rgba(${GOLD},${hl > -1 && !on ? .25 : on ? 1 : .7})`, on ? 1.6 : .9);
        if (!still && p.rev >= 1 && !(hl > -1 && !on)) { const u = (t * .32 + p.i / N) % 1, q = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
          ctx.fillStyle = `rgba(${GOLD},${Math.sin(u * Math.PI).toFixed(2)})`; ctx.beginPath(); ctx.arc(q[0], q[1], on ? 3 : 2.3, 0, TAU); ctx.fill(); } });
      // soft floor shadows: the platforms float above the floor
      P.forEach(p => { if (p.rev <= 0) return; const sh = []; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; sh.push(pr(p.x + Math.cos(a) * PS * 1.15, 0, p.z + Math.sin(a) * PS * 1.15)); }
        poly(sh, `rgba(${NAVY},${(.045 * p.rev).toFixed(3)})`); });
      const order = [...P].sort((a, b) => b.d - a.d), coreDepth = pr(0, 0, 0)[2];
      const drawPlat = p => { if (p.rev <= 0) return; ctx.globalAlpha = p.rev; const on = hl === p.i;
        prism(p.x, p.z, PS * Math.SQRT2, p.y, PH, 4, Math.PI / 4, { side: '#16304B', top: '#FFFFFF', edge: `rgba(${NAVY},.55)`, rim: on ? `rgba(${GOLD},1)` : `rgba(${NAVY},.55)`, rimW: on ? 1.6 : .8 });
        const ins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => pr(p.x + a * PS * .55, p.y + PH + .5, p.z + b * PS * .55));
        poly(ins, on ? `rgba(${GOLD},.22)` : `rgba(${GOLD},.07)`, `rgba(${GOLD},${on ? 1 : .8})`, .8);
        const c = pr(p.x, p.y + PH + 1, p.z); ctx.fillStyle = `rgba(${GOLD},1)`; ctx.beginPath(); ctx.arc(c[0], c[1], 2.6 * Math.max(.7, sc * c[3] * 1.4), 0, TAU); ctx.fill();
        ctx.globalAlpha = 1; };
      order.filter(p => p.d >= coreDepth).forEach(drawPlat);
      // the AI core: three machined tiers, a breathing gold ring, a turning gold crystal above
      prism(0, 0, 150, 0, 30, 8, TAU / 16, { side: '#0F2236', top: '#1E3A5C', edge: `rgba(${GOLD},.55)`, rim: `rgba(${GOLD},.8)` });
      prism(0, 0, 112, 30, 26, 8, TAU / 16, { side: '#16304B', top: '#24456B', edge: `rgba(${GOLD},.45)`, rim: `rgba(${GOLD},.7)` });
      prism(0, 0, 76, 56, 18, 8, TAU / 16, { side: '#1E3A5C', top: '#FFFFFF', edge: `rgba(${GOLD},.6)`, rim: `rgba(${GOLD},1)`, rimW: 1.1 });
      const br = still ? 0 : (Math.sin(t * 1.3) + 1) / 2;
      ctx.strokeStyle = `rgba(${GOLD},${(.25 + .35 * br).toFixed(2)})`; ctx.lineWidth = .9; ctx.beginPath();
      for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU, r = 44 + 10 * br, p = pr(r * Math.cos(a), 74.5, r * Math.sin(a)); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
      const cy = 175 + (still ? 0 : Math.sin(t * 1.1) * 6), spin = still ? .5 : t * .45, s = 54 * (1 + .04 * br);
      line(pr(0, 74, 0), pr(0, cy - s * 1.1, 0), `rgba(${GOLD},.55)`, .8);
      const V = OCT.map(([x, y, z]) => pr((x * Math.cos(spin) - z * Math.sin(spin)) * s, cy + y * s * 1.25, (x * Math.sin(spin) + z * Math.cos(spin)) * s));
      OE.forEach(([a, b]) => line(V[a], V[b], `rgba(${GOLD},.95)`, 1));
      const c0 = pr(0, cy, 0); ctx.fillStyle = '#0A1726'; ctx.beginPath(); ctx.arc(c0[0], c0[1], 4.2, 0, TAU); ctx.fill(); ctx.strokeStyle = `rgba(${GOLD},1)`; ctx.lineWidth = 1; ctx.stroke();
      order.filter(p => p.d < coreDepth).forEach(drawPlat);
      // labels follow their platforms; nearer ones are fuller, further ones recede a little
      const lw = canvas.clientWidth, pad = 6;
      P.forEach(p => { const el = p.el, q = pr(p.x, p.y + PH + 34, p.z), depth = clamp(.5 - p.d / (R * 2.2), 0, 1);
        const w = el.offsetWidth, h = el.offsetHeight, x = clamp(q[0] - w / 2, pad, lw - w - pad), y = q[1] - h;
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        el.style.opacity = (p.rev * (hl > -1 && hl !== p.i ? .45 : .62 + .38 * depth)).toFixed(3);
        el.style.zIndex = String(10 + Math.round(depth * 10)); });
    }
    const loop = now => { raf = 0; if (!visible) return; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (!drag) { if (Math.abs(vel) > .004) { yaw += vel * dt; vel *= Math.pow(.08, dt); } spd += ((hl > -1 ? 0 : 1) - spd) * (1 - Math.pow(.02, dt)); if (!reduce.matches) yaw += AUTO * spd * dt * (1 - clamp(Math.abs(vel) / .6)); }
      draw(now); raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(loop); } };
    // direct manipulation: horizontal drag turns the ecosystem 1:1; on release it keeps the throw, then settles into the revolve
    canvas.addEventListener('pointerdown', e => { if (e.button > 0) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, h: [[performance.now(), e.clientX]], on: false }; vel = 0; });
    canvas.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } drag.on = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging'); }
      yaw = drag.yaw - dx * .006; drag.h.push([performance.now(), e.clientX]); if (drag.h.length > 6) drag.h.shift(); if (reduce.matches) draw(performance.now()); });
    const up = e => { if (!drag || e.pointerId !== drag.id) return;
      if (drag.on && !reduce.matches) { const a = drag.h[0], b = drag.h[drag.h.length - 1], dt = (b[0] - a[0]) / 1000; vel = dt > 0 ? clamp(-(b[1] - a[1]) / dt * .006, -4, 4) : 0; }
      canvas.classList.remove('dragging'); drag = null; kick(); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
      if (reduce.matches) { yaw += (e.key === 'ArrowLeft' ? 1 : -1) * .3; draw(performance.now()); } else { vel = (e.key === 'ArrowLeft' ? 1 : -1) * 1.6; kick(); } });
    function resize() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(W < 700 ? 1.6 : 2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); sc = Math.min(W / 990, H / 700); cx0 = W / 2; cy0 = H * .5; draw(performance.now()); }
    resize();
    return { resize, highlight(i) { hl = i; if (reduce.matches || !visible) draw(performance.now()); },
      show(v) { visible = v; if (v) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
      dispose() { visible = false; if (raf) cancelAnimationFrame(raf); } };
  }
  return { create };
})();
