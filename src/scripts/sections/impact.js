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
  const root = document.getElementById('impact-cmp'); if (!root) return () => {};
  const track = root.querySelector('.sxf-track'), rail = root.querySelector('.sxf-rail'), st = [...root.querySelectorAll('.sxf-stage')], nodes = st.map(s => s.querySelector('.sxf-node'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), vert = matchMedia('(max-width: 767px)');
  const clamp = v => Math.max(0, Math.min(1, v));
  let raf = 0, done = false, seen = false;
  const update = () => { raf = 0;
    if (reduce.matches) { root.style.setProperty('--p', 1); st.forEach(s => s.classList.add('on')); root.classList.add('sxf-done'); return; }
    const r = track.getBoundingClientRect(), H = innerHeight, rr = rail.getBoundingClientRect();
    // the path draws while the stages travel from low on the screen to the upper third
    // desktop: the path draws while the stages travel from low on the screen to the upper third;
    // phones: the path fills down to a reading line at 70% of the screen, and each stage wakes as it crosses it
    const p = vert.matches ? clamp((H * .7 - rr.top) / Math.max(1, rr.height)) : clamp((H * .82 - r.top) / (H * .5));
    const cur = Math.max(p, parseFloat(root.style.getPropertyValue('--p')) || 0);   // the path never undraws
    root.style.setProperty('--p', cur.toFixed(4));
    nodes.forEach((n, i) => { const b = n.getBoundingClientRect(); const f = vert.matches ? (b.top + b.height / 2 - rr.top) / Math.max(1, rr.height) : (b.left + b.width / 2 - rr.left) / Math.max(1, rr.width);
      if (cur >= f - .015) st[i].classList.add('on'); });
    if (cur >= .999 && !done) { done = true; root.classList.add('sxf-done'); }
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (!seen) { seen = true; root.classList.add('sxf-in'); } addEventListener('scroll', onScroll, { passive: true }); onScroll(); } else removeEventListener('scroll', onScroll); }), { threshold: 0 }) : null;
  if (io) io.observe(root); else { root.classList.add('sxf-in'); root.style.setProperty('--p', 1); st.forEach(s => s.classList.add('on')); }
  addEventListener('resize', onScroll);
  // off screen, the quiet loops stop
  const loopIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => root.classList.toggle('sxf-paused', !e.isIntersecting))) : null;
  if (loopIO) loopIO.observe(root);
  return () => { if (io) io.disconnect(); if (loopIO) loopIO.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
}
