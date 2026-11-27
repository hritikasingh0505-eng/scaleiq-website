/* Hero: words on the left; on the right the energy-technology ecosystem — ScaleIQ's AI core linked to the six
   categories it serves, revolving slowly in 3D (engine: scripts/engines/ecosystem.js). Each label opens its page. */
const SXECO_CATS = [['oil-gas', 'Oil & Gas Companies'], ['gccs', 'GCCs'], ['energy', 'Energy Companies'], ['renewables', 'Renewables & Utilities'], ['energy-isvs', 'Energy ISVs'], ['oil-service', 'Oil Service Companies']];
const sxHero = () => `<section class="sx sx-hero sx-hero-eco" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sx-stick">
  <div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <h1 id="sx-h1"><span class="sx-g">AI Services</span> Partner for the Energy Industry.</h1>
    <p class="sx-lede">We deliver AI services to energy operators, and back energy-technology companies with permanent capital to grow.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/products">Explore Portfolio <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">See our Work</a></div></div>
  <div class="sx-hero-visual eco" aria-labelledby="eco-h">
    <p class="eyebrow eco-h" id="eco-h">Energy technology ecosystem</p>
    <div class="eco-stage"><canvas class="eco-cv" tabindex="0" role="img" aria-label="ScaleIQ's AI core at the centre, linked by fine gold lines to the six categories it serves, slowly revolving in 3D. Drag or use the arrow keys to turn it."></canvas>
      <ol class="eco-labels">${SXECO_CATS.map(([k, n], i) => `<li><a class="eco-l" href="#/serve/${k}" data-i="${i}"><span class="ix">0${i + 1}</span><span class="nm">${n.replace('&', '&amp;')}</span></a></li>`).join('')}</ol></div>
    <ol class="eco-list">${SXECO_CATS.map(([k, n], i) => `<li><a href="#/serve/${k}"><span class="ix">0${i + 1}</span>${n.replace('&', '&amp;')}</a></li>`).join('')}</ol>
  </div></div>
</div></section>`;
function sxHeroInit() {
  const root = document.getElementById('top'), cv = root && root.querySelector('.eco-cv'); if (!cv) return () => {};
  const links = [...root.querySelectorAll('.eco-l')];
  let E = null; try { E = SXECO.create(cv, links); } catch (e) { E = null; }
  if (!E) { root.classList.add('eco-static'); return () => {}; }
  links.forEach((a, i) => { ['pointerenter', 'focus'].forEach(ev => a.addEventListener(ev, () => E.highlight(i))); ['pointerleave', 'blur'].forEach(ev => a.addEventListener(ev, () => E.highlight(-1))); });
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => E.show(e.isIntersecting))) : null;
  if (io) io.observe(cv); else E.show(true);
  const onR = () => E.resize(); addEventListener('resize', onR); if (document.fonts) document.fonts.ready.then(onR);
  return () => { if (io) io.disconnect(); removeEventListener('resize', onR); E.dispose(); };
}
