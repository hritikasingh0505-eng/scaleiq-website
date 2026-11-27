/* Case studies (rev 15): the Redesign v2 cover-flow carousel, re-homed in the Navy & Gold site.
   Same layout and interaction (header with arrows + 01 / 04 counter, slide cards with metric rings, dots), with the
   active card centred on the viewport. Pencil-sketch photos replaced by clean isometric digital structures.
   Content and figures come from this site's own case-study data; each link opens that case study. */
const SXCASE = [
  { tag: 'CS-01 · Drilling', h: 'Drilling Optimization', key: 'Drilling Optimization', img: 'img/hero/s3.jpg',
    rings: [[35, '35%', 'less NPT'], [20, '20%', 'better ROP']], note: '<b>15%</b> cost savings per well' },
  { tag: 'CS-02 · Upstream', h: 'Upstream Command &amp; Control', key: 'Upstream Command', img: 'img/hero/s6.jpg',
    rings: [[40, '40%', 'faster decisions'], [25, '25%', 'less unplanned downtime']], note: '<b>50+</b> fields unified' },
  { tag: 'CS-03 · Reservoir', h: 'AI Reservoir Modeling', key: 'AI-Based Reservoir', img: 'img/hero/s4.jpg',
    rings: [[95, '95%', 'forecast accuracy']], note: '<b>6 weeks → 3 days</b> modeling time' },
  { tag: 'CS-04 · Completion', h: 'Completion String Design', key: 'Completion String Design', img: 'img/impact.jpg',
    rings: [[50, 'Up to 50%', 'less design time']], note: '' }
];
const sxCases = () => {
  const ring = (v, lab, sub) => `<div class="g1"><svg viewBox="0 0 70 70" aria-hidden="true"><circle class="bgc" cx="35" cy="35" r="26"/><circle class="fgc" cx="35" cy="35" r="26" style="--o:${(163.4 * (1 - v / 100)).toFixed(1)}"/></svg><div><b>${lab}</b><small>${sub}</small></div></div>`;
  const pad2 = i => String(i).padStart(2, '0');
  const link = c => `<button type="button" class="more sx-cs-link" data-sx-case="${c.key}">Read case study <span class="arrow"></span></button>`;
  return `<section class="sx sx-cs" id="case-studies" data-scene="none" aria-labelledby="sx-cs-h">
  <div class="sx-cs-head"><div><span class="eyebrow">From our case studies</span><h2 id="sx-cs-h">Results from live energy operations</h2></div>
    <div class="cnav"><button type="button" class="sx-cs-prev" aria-label="Previous case study"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M11 4 6 9l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button><span class="cnt2 sx-cs-cnt" aria-live="polite">01 / ${pad2(SXCASE.length)}</span><button type="button" class="sx-cs-next" aria-label="Next case study"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m7 4 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div></div>
  <div class="sx-cs-view" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Case studies"><div class="sx-cs-track">${SXCASE.map((c, i) => `<article class="cslide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SXCASE.length}"><div class="pimg"><img src="${c.img}" alt="" loading="lazy"><span>${c.tag}</span></div><div class="bd"><h4>${c.h}</h4><div class="gs">${c.rings.map(r => ring(...r)).join('')}</div>${c.note ? `<p class="note2">${c.note}</p>` : ''}${link(c)}</div></article>`).join('')}</div></div>
  <div class="cdots" aria-hidden="true">${SXCASE.map((c, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
</section>`;
};
function sxCasesInit() {
  const root = document.getElementById('case-studies'); if (!root) return () => {};
  const view = root.querySelector('.sx-cs-view'), tr = root.querySelector('.sx-cs-track'), sl = [...tr.children], dots = [...root.querySelectorAll('.cdots i')];
  const cnt = root.querySelector('.sx-cs-cnt'), pv = root.querySelector('.sx-cs-prev'), nx = root.querySelector('.sx-cs-next'), pad2 = i => String(i).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // open each case study in the site's own case-study viewer (the page's [data-case] handler and window.__cases list)
  const data = (window.CONTENT && window.CONTENT.cases) || [];
  // V2: each "Read case study" opens that case study's own page
  const cards = (window.SXCS && window.SXCS.cards) || [];
  root.querySelectorAll('[data-sx-case]').forEach(b => { const cs = cards.find(x => x.title.startsWith(b.dataset.sxCase));
    b.addEventListener('click', () => { location.hash = cs ? '#/resources/case-studies/' + cs.slug : '#/resources/case-studies'; }); });

  /* Fluid carousel (Apple "Designing Fluid Interfaces"):
     - the track follows the pointer 1:1 from where it was grabbed, with rubber-band resistance past the ends;
     - on release, the pointer's velocity projects where the throw would land; the card nearest that point is chosen;
     - a spring carries the release velocity into the settle, starting from the live position, so any motion can be
       grabbed again mid-flight. Arrows, dots, keyboard and clicks use the same spring (critically damped). */
  let cur = 0, x = 0, v = 0, target = 0, raf = 0, last = 0, zeta = 1, resp = .42;
  const targetFor = i => view.clientWidth / 2 - (sl[i].offsetLeft + sl[i].offsetWidth / 2);   // centre card i on the viewport
  const apply = () => { tr.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; };
  const step = now => {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    const k = Math.pow(2 * Math.PI / resp, 2), c = 4 * Math.PI * zeta / resp;              // Apple response/damping → stiffness/damping
    v += (-k * (x - target) - c * v) * dt; x += v * dt; apply();
    if (Math.abs(x - target) < .3 && Math.abs(v) < 4) { x = target; v = 0; apply(); raf = 0; return; }
    raf = requestAnimationFrame(step);
  };
  const run = () => { if (reduce.matches) { x = target; v = 0; apply(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const mark = () => { sl.forEach((s, k) => { s.classList.toggle('act', k === cur); s.classList.toggle('prev', k < cur); s.classList.toggle('next', k > cur); s.setAttribute('aria-hidden', k !== cur); s.querySelectorAll('a,button').forEach(b => b.tabIndex = k === cur ? 0 : -1); if (k === cur) s.classList.add('seen'); });
    dots.forEach((d, k) => d.classList.toggle('on', k === cur)); cnt.textContent = pad2(cur + 1) + ' / ' + pad2(sl.length); pv.disabled = cur === 0; nx.disabled = cur === sl.length - 1; };
  // autoplay: the next card every 3 s (desktop) / 5 s (≤767px); paused while the pointer is over the carousel, while it is dragged or
  // keyboard-focused, while it is off screen or the tab is hidden; any manual move restarts the full interval.
  const mMobile = matchMedia('(max-width: 767px)'), AUTO_D = 3000, AUTO_M = 5000, TOUCH_REST = 6000;
  const interval = () => mMobile.matches ? AUTO_M : AUTO_D; let auto = 0, onScreen = false, hoverCard = null, usingKeys = false;
  // pause only while a mouse pointer is really over a card (checked live with :hover, so a stale state can't hold it)
  const overCard = () => !!(hoverCard && hoverCard.matches(':hover'));
  // keyboard focus pauses only when the keyboard is in use (a mouse click on an arrow never pauses it)
  const kbFocus = () => { const a = document.activeElement; return usingKeys && !!(a && root.contains(a) && a !== document.body); };
  const canAuto = () => !reduce.matches && onScreen && !overCard() && !drag && !document.hidden && !kbFocus() && sl.length > 1;
  // one timer at a time; if it fires during a pause it checks again shortly instead of stopping for good
  const schedule = (delay = interval()) => { clearTimeout(auto); auto = 0; if (reduce.matches || sl.length < 2) return;
    auto = setTimeout(() => { auto = 0; if (canAuto()) set(cur >= sl.length - 1 ? 0 : cur + 1, { resp: cur >= sl.length - 1 ? .75 : .55 }); else if (onScreen) schedule(700); }, delay); };
  const set = (i, opts = {}) => { cur = Math.max(0, Math.min(sl.length - 1, i)); mark(); target = targetFor(cur);
    if (!opts.jump) { zeta = opts.zeta || 1; resp = opts.resp || .42; if (opts.v != null) v = opts.v; run(); } else { x = target; v = 0; apply(); }
    schedule(opts.rest || interval()); };
  pv.addEventListener('click', () => set(cur - 1)); nx.addEventListener('click', () => set(cur + 1));
  view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); set(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); set(cur - 1); } });

  // direct manipulation
  const rubber = (over, dim, c = .55) => (over * dim * c) / (dim + c * Math.abs(over));
  const lo = () => targetFor(sl.length - 1), hi = () => targetFor(0);
  const onDown = e => { if (e.button > 0) return; clearTimeout(auto); auto = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; }   // grab mid-flight from the live position
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: x, hist: [[performance.now(), e.clientX]], axis: null }; moved = false; };
  const onMove = e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.axis) { if (Math.hypot(dx, dy) < 8) return; drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (drag.axis === 'y') { drag = null; run(); schedule(); return; } view.setPointerCapture(e.pointerId); view.classList.add('dragging'); }
    moved = true; let nxp = drag.x0 + dx; const L = lo(), H = hi(), W = view.clientWidth;
    if (nxp > H) nxp = H + rubber(nxp - H, W); else if (nxp < L) nxp = L - rubber(L - nxp, W);
    x = nxp; apply(); drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift(); };
  const onUp = e => { if (!drag || e.pointerId !== drag.id) return; const h = drag.hist, axis = drag.axis, touch = e.pointerType !== 'mouse'; drag = null; view.classList.remove('dragging');
    if (!axis) { run(); schedule(touch ? TOUCH_REST : interval()); return; }
    const a = h[0], b = h[h.length - 1], vel = (b[0] - a[0]) > 0 ? (b[1] - a[1]) / ((b[0] - a[0]) / 1000) : 0;   // px/s
    const proj = x + (vel / 1000) * .998 / (1 - .998);                                                         // momentum projection
    let best = cur, bd = Infinity; sl.forEach((s, k) => { const d = Math.abs(targetFor(k) - proj); if (d < bd) { bd = d; best = k; } });
    if (best === cur && Math.abs(vel) > 350) best = cur + (vel < 0 ? 1 : -1);                                // a clear flick always advances
    best = Math.max(cur - 1, Math.min(cur + 1, best));                                                        // one card per throw: calm reading pace
    set(best, { v: vel, zeta: Math.abs(vel) > 350 ? .86 : 1, resp: .45, rest: touch ? TOUCH_REST : interval() }); };
  view.addEventListener('pointerdown', onDown); view.addEventListener('pointermove', onMove);
  view.addEventListener('pointerup', onUp); view.addEventListener('pointercancel', onUp);
  // a drag is not a click; a click on a side card brings it to the centre
  view.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    const card = e.target.closest('.cslide'); const k = sl.indexOf(card); if (k > -1 && k !== cur) { e.preventDefault(); e.stopPropagation(); set(k); } }, true);

  const onR = () => { target = targetFor(cur); if (!raf) { x = target; apply(); } }; addEventListener('resize', onR);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(onR) : null; if (ro) ro.observe(view);
  let drag = null, moved = false;
  set(0, { jump: true }); sl[0].classList.remove('seen');
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; if (e.isIntersecting) sl[cur].classList.add('seen'); schedule(); }), { threshold: .3 }) : null;
  if (io) io.observe(view); else { sl[cur].classList.add('seen'); onScreen = true; schedule(); }
  // pause while a mouse is over the carousel (cards, arrows, dots); resume when it leaves
  const pIn = e => { if (e.pointerType === 'mouse') { hoverCard = e.currentTarget; clearTimeout(auto); auto = 0; } };
  const pOut = e => { if (e.pointerType === 'mouse' && hoverCard === e.currentTarget) { hoverCard = null; schedule(); } };
  const keyOn = e => { if (e.key === 'Tab' || e.key.startsWith('Arrow')) usingKeys = true; }, keyOff = () => { usingKeys = false; };
  const fChange = () => setTimeout(() => schedule(), 0), vis = () => schedule();
  sl.forEach(c => { c.addEventListener('pointerenter', pIn); c.addEventListener('pointerleave', pOut); });
  document.addEventListener('keydown', keyOn, true); document.addEventListener('pointerdown', keyOff, true);
  root.addEventListener('focusin', fChange); root.addEventListener('focusout', fChange); document.addEventListener('visibilitychange', vis);
  if (document.fonts) document.fonts.ready.then(onR);
  return () => { clearTimeout(auto); document.removeEventListener('visibilitychange', vis); document.removeEventListener('keydown', keyOn, true); document.removeEventListener('pointerdown', keyOff, true); removeEventListener('resize', onR); if (ro) ro.disconnect(); if (io) io.disconnect(); if (raf) cancelAnimationFrame(raf); };
}
