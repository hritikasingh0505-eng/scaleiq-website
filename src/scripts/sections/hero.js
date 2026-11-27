/* Hero (V2): words on the left; on the right an energy facility and its digital twin
   (engine: scripts/engines/facility.js). One cohesive 3D scene — no labels, no floating platforms. */
const sxHero = () => `<section class="sx sx-hero sx-hero-eco sx-hero-fac" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sx-stick">
  <div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <p class="eyebrow sx-hero-eyebrow">Energy technology ecosystem</p>
    <h1 id="sx-h1"><span class="sx-g">AI Services</span> Partner for the Energy Industry.</h1>
    <p class="sx-lede">We deliver AI services to energy operators, and back energy-technology companies with permanent capital to grow.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/products">Explore Portfolio <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">See our Work</a></div></div>
  <div class="sx-hero-visual fac"><div class="fac-stage"><canvas class="fac-cv" role="img" aria-label="A 3D energy facility — storage tanks, spherical storage, distillation columns, a process unit, a pipe rack, a flare stack and a control building — with its digital twin: fine gold data lines along the infrastructure, sensor points on the equipment and a glass monitoring layer around the distillation unit."></canvas></div></div>
  </div>
</div></section>`;
function sxHeroInit() {
  const root = document.getElementById('top'), cv = root && root.querySelector('.fac-cv'); if (!cv) return () => {};
  let E = null; try { E = SXFAC.create(cv); } catch (e) { E = null; }
  if (!E) { root.classList.add('fac-static'); return () => {}; }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => E.show(e.isIntersecting)), { threshold: .15 }) : null;
  if (io) io.observe(cv); else E.show(true);
  const onR = () => E.resize(); addEventListener('resize', onR); if (document.fonts) document.fonts.ready.then(onR);
  return () => { if (io) io.disconnect(); removeEventListener('resize', onR); E.dispose(); };
}
