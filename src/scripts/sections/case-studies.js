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

  /* Endless (round) carousel. Every card is placed by its distance from the current position on a ring of n cards,
     so the card before the first one is the last one and the card after the last one is the first one, for any n.
     p = position in cards (unbounded float); card k sits at wrap(k - p) card-widths from the centre.
     A spring carries p to the target (critically damped; the release velocity of a drag is handed over). */
  const n = sl.length, md = (a, m) => ((a % m) + m) % m;
  const wrap = d => { if (n < 3) return d; return md(d + n / 2, n) - n / 2; };                      // nearest way round the ring
  let cur = 0, p = 0, v = 0, target = 0, raf = 0, last = 0, zeta = 1, resp = .7;
  const pitch = () => sl[0].offsetWidth + (parseFloat(getComputedStyle(tr).columnGap) || 24);
  const size = () => { tr.style.height = Math.max(...sl.map(s => s.offsetHeight)) + 'px'; };
  const apply = () => { const P = pitch();
    sl.forEach((s, k) => { const o = wrap(k - p), a = Math.abs(o);
      s.style.translate = `${(o * P).toFixed(2)}px 0`;
      s.style.visibility = a > n / 2 - .02 && n > 2 ? 'hidden' : '';                                  // the seam on the far side is never seen
      s.style.zIndex = String(100 - Math.round(a * 10)); }); };
  const step = now => {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    const k = Math.pow(2 * Math.PI / resp, 2), c = 4 * Math.PI * zeta / resp;
    v += (-k * (p - target) - c * v) * dt; p += v * dt; apply();
    if (Math.abs(p - target) < .0008 && Math.abs(v) < .01) { p = target; v = 0; apply(); raf = 0; return; }
    raf = requestAnimationFrame(step);
  };
  const run = () => { if (reduce.matches) { p = target; v = 0; apply(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const mark = () => { sl.forEach((s, k) => { const o = n > 2 ? wrap(k - target) : k - cur; s.classList.toggle('act', k === cur); s.classList.toggle('prev', o < 0); s.classList.toggle('next', o > 0); s.setAttribute('aria-hidden', k !== cur); s.querySelectorAll('a,button').forEach(b => b.tabIndex = k === cur ? 0 : -1); if (k === cur) s.classList.add('seen'); });
    dots.forEach((d, k) => d.classList.toggle('on', k === cur)); cnt.textContent = pad2(cur + 1) + ' / ' + pad2(n); pv.disabled = n < 2; nx.disabled = n < 2; };
  const mMobile = matchMedia('(max-width: 767px)'), AUTO_D = 4500, AUTO_M = 6000, TOUCH_REST = 7000;
  const interval = () => mMobile.matches ? AUTO_M : AUTO_D; let auto = 0, onScreen = false, hoverCard = null, usingKeys = false;
  const overCard = () => !!(hoverCard && hoverCard.matches(':hover'));
  const kbFocus = () => { const a = document.activeElement; return usingKeys && !!(a && root.contains(a) && a !== document.body); };
  const canAuto = () => !reduce.matches && onScreen && !overCard() && !drag && !document.hidden && !kbFocus() && n > 1;
  const schedule = (delay = interval()) => { clearTimeout(auto); auto = 0; if (reduce.matches || n < 2) return;
    auto = setTimeout(() => { auto = 0; if (canAuto()) go(target + 1); else if (onScreen) schedule(700); }, delay); };
  // go to position t (unbounded): moving past the last card simply continues to the first, no rewind
  const go = (t, opts = {}) => { target = n > 2 ? t : Math.max(0, Math.min(n - 1, t)); cur = md(target, n); mark();
    if (!opts.jump) { zeta = opts.zeta || 1; resp = opts.resp || .7; if (opts.v != null) v = opts.v; run(); } else { p = target; v = 0; apply(); }
    schedule(opts.rest || interval()); };
  const toCard = k => go(target + (n > 2 ? wrap(k - target) : k - cur));                               // shortest way to card k
  pv.addEventListener('click', () => go(target - 1)); nx.addEventListener('click', () => go(target + 1));
  view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(target + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(target - 1); } });

  // direct manipulation: the ring follows the pointer 1:1; release velocity picks the next card and feeds the spring
  const onDown = e => { if (e.button > 0) return; clearTimeout(auto); auto = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; }
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, p0: p, hist: [[performance.now(), e.clientX]], axis: null }; moved = false; };
  const onMove = e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.axis) { if (Math.hypot(dx, dy) < 8) return; drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (drag.axis === 'y') { drag = null; run(); schedule(); return; } view.setPointerCapture(e.pointerId); view.classList.add('dragging'); }
    moved = true; p = drag.p0 - dx / pitch(); apply(); drag.hist.push([performance.now(), e.clientX]); if (drag.hist.length > 6) drag.hist.shift(); };
  const onUp = e => { if (!drag || e.pointerId !== drag.id) return; const h = drag.hist, axis = drag.axis, touch = e.pointerType !== 'mouse'; drag = null; view.classList.remove('dragging');
    if (!axis) { run(); schedule(touch ? TOUCH_REST : interval()); return; }
    const a = h[0], b = h[h.length - 1], vel = (b[0] - a[0]) > 0 ? (b[1] - a[1]) / ((b[0] - a[0]) / 1000) : 0;   // px/s
    let best = Math.round(p); if (best === target && Math.abs(vel) > 350) best = target + (vel < 0 ? 1 : -1);
    best = Math.max(target - 1, Math.min(target + 1, best));
    go(best, { v: -vel / pitch(), zeta: 1, resp: .6, rest: touch ? TOUCH_REST : interval() }); };
  view.addEventListener('pointerdown', onDown); view.addEventListener('pointermove', onMove);
  view.addEventListener('pointerup', onUp); view.addEventListener('pointercancel', onUp);
  view.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    const card = e.target.closest('.cslide'); const k = sl.indexOf(card); if (k > -1 && k !== cur) { e.preventDefault(); e.stopPropagation(); toCard(k); } }, true);

  const onR = () => { size(); apply(); }; addEventListener('resize', onR);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(onR) : null; if (ro) ro.observe(view);
  let drag = null, moved = false;
  size(); go(0, { jump: true }); sl[0].classList.remove('seen');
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
