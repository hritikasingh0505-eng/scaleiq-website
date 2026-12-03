/* Round case-study carousel: cards sit on a circle seen slightly from above and turn to the front one by one.
   Styles are in redesign.css under .cr. */
(() => {
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const EVERY = 4000, TURN = 900;
const arrow = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// list: [slug, name]; the picture and the full page share the slug
const html = list => `<div class="cr" role="region" aria-label="Case studies"><div class="cr-stage"><span class="cr-floor" aria-hidden="true"></span>${list.map(([slug, name]) => `<a class="cr-card" href="#/resources/case-studies/${slug}" draggable="false"><img src="img/cases/${slug}.jpg" alt="" draggable="false" decoding="async"><span>${esc(name)}</span></a>`).join('')}</div>
  <div class="cr-nav"><button type="button" data-cr="-1" aria-label="Previous case study">${arrow('M15 5l-7 7 7 7')}</button><button type="button" data-cr="1" aria-label="Next case study">${arrow('M9 5l7 7-7 7')}</button></div></div>`;

function mount(root) { const w = (root || document).querySelector('.cr'); if (!w) return;
  const stage = w.querySelector('.cr-stage'), cards = [...w.querySelectorAll('.cr-card')], n = cards.length, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rot = 0, goal = 0, raf = 0, left = EVERY, over = false, seen = !('IntersectionObserver' in window);
  const front = () => ((Math.round(goal) % n) + n) % n;
  function place() { const W = stage.clientWidth, cw = cards[0].offsetWidth, R = Math.max(0, (W / 2 - cw * .425) / .95), lift = Math.min(70, W * .07);
    cards.forEach((c, i) => { const a = (i - rot) / n * Math.PI * 2, d = (Math.cos(a) + 1) / 2, s = .55 + .45 * d;
      c.style.transform = `translate(-50%,0) translate3d(${(Math.sin(a) * R).toFixed(1)}px,${(-(1 - d) * lift).toFixed(1)}px,0) scale(${s.toFixed(4)})`; c.style.zIndex = Math.round(d * 100) + 1; c.style.setProperty('--far', ((1 - d) * .78).toFixed(3)); });
  }
  const mark = () => cards.forEach((c, i) => c.classList.toggle('is-front', i === front()));
  function turn(to) { const from = rot, t0 = performance.now(); goal = to; left = EVERY; mark(); cancelAnimationFrame(raf); if (calm) { rot = goal; return place(); }
    const step = now => { const k = Math.min(1, Math.max(0, (now - t0) / TURN)), e = 1 - Math.pow(1 - k, 4); rot = from + (goal - from) * e; place(); if (k < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }
  // shortest way round to card i
  const to = i => { let d = ((i - goal) % n + n) % n; if (d > n / 2) d -= n; if (d) turn(goal + d); };

  w.querySelectorAll('[data-cr]').forEach(b => b.addEventListener('click', () => turn(goal + +b.dataset.cr)));
  // a side card comes to the front first; the front card opens its page
  let drag = null, moved = false;
  cards.forEach((c, i) => { c.addEventListener('click', e => { if (moved || i !== front()) { e.preventDefault(); if (!moved) to(i); } }); c.addEventListener('focus', () => { if (c.matches(':focus-visible')) to(i); }); });
  stage.addEventListener('pointerdown', e => { if (e.button) return; drag = e.clientX; moved = false; });
  addEventListener('pointermove', function mv(e) { if (!w.isConnected) return removeEventListener('pointermove', mv); if (drag === null) return; const d = e.clientX - drag; if (Math.abs(d) > 40) { drag = null; moved = true; turn(goal + (d < 0 ? 1 : -1)); } });
  addEventListener('pointerup', function up() { if (!w.isConnected) return removeEventListener('pointerup', up); drag = null; setTimeout(() => { moved = false; }, 0); });
  stage.addEventListener('pointercancel', () => { drag = null; moved = false; });

  w.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') over = true; }); w.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { over = false; left = EVERY; } });
  if (!seen) new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; left = EVERY; }, { threshold: .3 }).observe(stage);
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(stage);
  let last = performance.now(); const timer = setInterval(() => { const now = performance.now(), dt = Math.min(250, now - last); last = now; if (!w.isConnected) return clearInterval(timer);
    if (calm || over || !seen || document.hidden || drag !== null || w.querySelector(':focus-visible')) return; left -= dt; if (left <= 0) turn(goal + 1); }, 100);
  mark(); place(); }
window.CASERING = { html, mount };
})();
