/* Impact (rev 6): a horizontal transformation workflow — three connected stages of one journey.
   Fragmented workflows → retained operational knowledge → real-time operational visibility.
   A gold path draws across the stages as the reader scrolls; each stage wakes when the path reaches it
   (its illustration rises in, its text follows). Illustrations supplied by ScaleIQ. Vertical on phones. */
const SXFLOW = [
  { h: 'Fewer manual workflows', p: 'Field and back-office processes that used to run on spreadsheets and phone calls, automated end to end.', img: 'img/impact/stage-1.jpg', alt: 'Scattered spreadsheets and a phone feeding into one screen that runs the workflow automatically' },
  { h: 'Knowledge that stays', p: 'Operational knowledge captured and shared, instead of leaving the company when an engineer does.', img: 'img/impact/stage-2.jpg', alt: 'An engineer&#39;s knowledge flowing into a shared, layered model of an energy plant' },
  { h: 'Real-time visibility', p: 'Production data operators can actually see and act on, not just report on after the fact.', img: 'img/impact/stage-3.jpg', alt: 'A live operations dashboard with a rising trend line and level indicators' }
];
const sxImpact = () => `<section class="sx sx-imp sxf" id="impact-cmp" data-scene="none" aria-labelledby="sx-imp-h"><div class="sx-imp-in">
  <div class="sx-imp-head"><span class="eyebrow">Impact</span><h2 id="sx-imp-h">What changes when energy companies get <em>resources</em> they&#39;ve never had.</h2></div>
  <div class="sxf-track"><div class="sxf-rail" aria-hidden="true"><i></i></div>
    <ol class="sxf-stages">${SXFLOW.map((d, i) => `<li class="sxf-stage" style="--k:${i}">
      <div class="sxf-vis"><img class="sxf-img" src="${d.img}" width="700" height="384" alt="${d.alt}" loading="lazy" decoding="async"></div>
      <div class="sxf-node" aria-hidden="true"><span>0${i + 1}</span></div>
      <div class="sxf-txt"><h3>${d.h}</h3><p>${d.p}</p></div></li>`).join('')}</ol>
  </div>
</div></section>`;
function sxImpactInit() {
  // Plays once, automatically, when the section comes into view (no scrolling, dragging or clicking needed):
  // 01 appears → the gold line draws 01→02 → 02 appears → the line draws 02→03 → 03 appears → the completed state holds.
  const root = document.getElementById('impact-cmp'); if (!root) return () => {};
  const rail = root.querySelector('.sxf-rail'), st = [...root.querySelectorAll('.sxf-stage')], nodes = st.map(s => s.querySelector('.sxf-node'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), vert = matchMedia('(max-width: 767px)');
  const T = { reveal: 600, pause: 500, line: 900 };
  let started = false, raf = 0, p = 0; const timers = [];
  const setP = v => { p = v; root.style.setProperty('--p', v.toFixed(4)); };
  const at = i => { const rr = rail.getBoundingClientRect(), b = nodes[i].getBoundingClientRect();   // where node i sits along the line (0..1)
    return Math.max(0, Math.min(1, vert.matches ? (b.top + b.height / 2 - rr.top) / Math.max(1, rr.height) : (b.left + b.width / 2 - rr.left) / Math.max(1, rr.width))); };
  const on = i => st[i].classList.add('on');
  const draw = (to, ms, done) => { const from = p, t0 = performance.now(), e = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;   // ease-in-out
    const tick = now => { const k = Math.min(1, (now - t0) / ms); setP(from + (to - from) * e(k)); if (k < 1) raf = requestAnimationFrame(tick); else { raf = 0; if (done) done(); } };
    raf = requestAnimationFrame(tick); };
  const wait = (ms, fn) => timers.push(setTimeout(fn, ms));
  const finish = () => { st.forEach((s, i) => on(i)); setP(1); root.classList.add('sxf-done'); };
  const play = () => {
    if (started) return; started = true;                                           // one sequence per visit, never two at once
    if (reduce.matches) { finish(); return; }
    setP(at(0)); on(0);                                                            // Stage 01
    wait(T.reveal + T.pause, () => draw(at(1), T.line, () => { on(1);              // line 01 → 02, Stage 02
      wait(T.reveal + T.pause, () => draw(at(2), T.line, () => { on(2);            // line 02 → 03, Stage 03
        wait(T.reveal, () => draw(1, 500, () => root.classList.add('sxf-done'))); })); })); };   // complete the line and hold
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); play(); } }), { threshold: .35 }) : null;
  if (io) io.observe(root.querySelector('.sxf-track')); else finish();
  const onR = () => { if (root.classList.contains('sxf-done')) setP(1); }; addEventListener('resize', onR);
  return () => { if (io) io.disconnect(); timers.forEach(clearTimeout); if (raf) cancelAnimationFrame(raf); removeEventListener('resize', onR); };
}
