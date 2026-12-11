/* Impact (rev 6): a horizontal transformation workflow — three connected stages of one journey.
   Fragmented workflows → retained operational knowledge → real-time operational visibility.
   A gold path draws across the stages as the reader scrolls; each stage wakes when the path reaches it
   (its illustration rises in, its text follows). Illustrations supplied by ScaleIQ. Vertical on phones. */
const SXFLOW = [
  { h: 'Automate routine work', p: 'Move recurring field and office tasks from spreadsheets and phone calls into a shared digital workflow.', k3: 'automate', img: 'img/impact/stage-1.jpg', alt: 'Scattered spreadsheets and a phone feeding into one screen that runs the workflow automatically' },
  { h: 'Keep operational knowledge', p: 'Capture procedures and field experience in shared tools, so teams can use them as people and roles change.', k3: 'knowledge', img: 'img/impact/stage-2.jpg', alt: 'An engineer&#39;s knowledge flowing into a shared, layered model of an energy plant' },
  { h: 'Act on live production data', p: 'Give teams a timely view of production, so they can spot changes and respond while work is underway.', k3: 'live', img: 'img/impact/stage-3.jpg', alt: 'A live operations dashboard with a rising trend line and level indicators' }
];
const sxImpact = () => `<section class="sx sx-imp sxf" id="impact-cmp" data-scene="none" aria-labelledby="sx-imp-h"><div class="sx-imp-in">
  <div class="sx-imp-head"><span class="eyebrow">For energy companies</span><h2 id="sx-imp-h">What our companies change <em>in energy operations</em></h2></div>
  <div class="sxf-track"><div class="sxf-rail" aria-hidden="true"><i></i></div>
    <ol class="sxf-stages">${SXFLOW.map((d, i) => `<li class="sxf-stage" style="--k:${i}">
      <div class="sxf-vis"><canvas class="sxf-3d" data-k="${d.k3}" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;display:none"></canvas><img class="sxf-img" src="${d.img}" width="700" height="384" alt="${d.alt}" loading="lazy" decoding="async"></div>
      <div class="sxf-node" aria-hidden="true"><span>0${i + 1}</span></div>
      <div class="sxf-txt"><h3>${d.h}</h3><p>${d.p}</p></div></li>`).join('')}</ol>
  </div>
</div></section>`;
function sxImpactInit() {
  // Follows the scroll position both ways: scrolling down draws the gold line 01 → 02 → 03 and brings each stage to full
  // opacity as the line reaches it; scrolling up undraws it and the stages fade back. Smoothed so it never jumps.
  const root = document.getElementById('impact-cmp'); if (!root) return () => {};
  const track = root.querySelector('.sxf-track'), rail = root.querySelector('.sxf-rail'), st = [...root.querySelectorAll('.sxf-stage')], nodes = st.map(s => s.querySelector('.sxf-node'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), vert = matchMedia('(max-width: 767px)');
  const clamp = v => Math.max(0, Math.min(1, v));
  let raf = 0, live = false, p = 0, goal = 0, last = 0, F = [0, .5, 1];
  const measure = () => { const rr = rail.getBoundingClientRect();                 // where each node sits along the line (0..1)
    F = nodes.map(n => { const b = n.getBoundingClientRect(); return clamp(vert.matches ? (b.top + b.height / 2 - rr.top) / Math.max(1, rr.height) : (b.left + b.width / 2 - rr.left) / Math.max(1, rr.width)); }); };
  const target = () => { const r = track.getBoundingClientRect(), H = innerHeight;
    if (vert.matches) { const rr = rail.getBoundingClientRect(); return clamp((H * .7 - rr.top) / Math.max(1, rr.height)); }   // phones: the line fills to a reading line
    return clamp((H * .86 - r.top) / (H * .6)); };                                  // desktop: from entering low on screen to the upper part
  const apply = () => { root.style.setProperty('--p', p.toFixed(4)); st.forEach((s, i) => s.classList.toggle('on', p >= F[i] - .012)); root.classList.toggle('sxf-done', p > .995); };
  const tick = now => { raf = 0; const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    goal = target(); p += (goal - p) * (1 - Math.pow(.0009, dt)); if (Math.abs(goal - p) < .0008) p = goal; apply();
    if (live && p !== goal) raf = requestAnimationFrame(tick); else last = 0; };
  const kick = () => { if (reduce.matches) { p = 1; apply(); return; } if (!raf) raf = requestAnimationFrame(tick); };
  const onScroll = () => kick(), onResize = () => { measure(); kick(); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { live = e.isIntersecting;
    if (live) { measure(); addEventListener('scroll', onScroll, { passive: true }); kick(); } else { removeEventListener('scroll', onScroll); p = goal = target(); apply(); } }), { threshold: 0 }) : null;
  // live 3D pictures in the site's style (Dec 2026); the supplied JPGs stay as the fallback when WebGL is not available
  root.querySelectorAll('canvas.sxf-3d').forEach(cv => { if (!window.THREE || !window.IMPACT3D) return; const vis = cv.parentElement; vis.style.position = 'relative';
    cv.style.display = 'block'; let on = false; const o = 'IntersectionObserver' in window ? new IntersectionObserver(e => { on = e[0].isIntersecting; }) : null; if (o) o.observe(cv); else on = true;
    if (IMPACT3D.mount(cv, cv.dataset.k, () => on)) { const im = vis.querySelector('img'); if (im) im.style.visibility = 'hidden'; } else cv.style.display = 'none'; });
  measure(); p = reduce.matches ? 1 : target(); apply();
  if (io) io.observe(root); else { p = 1; apply(); }
  addEventListener('resize', onResize);
  return () => { if (io) io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); if (raf) cancelAnimationFrame(raf); };
}
