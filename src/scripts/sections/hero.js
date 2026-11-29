/* Hero (V2): restored to the original ScaleIQ-Apple-Redesign hero graphic — an engineering model of an energy
   facility that develops into a digital twin with a simulation grid, then connects to an AI compute module.
   Drawn in 3D (scripts/engines/webgl-scenes.js · createSite) with an SVG fallback (svg-scenes.js · heroScene);
   it plays as the page scrolls. Driven from home.js. */
const sxHero = () => `<section class="sx sx-hero" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sx-stick"><div class="sx-grid-bg" aria-hidden="true"></div>
  <div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <h1 id="sx-h1"><span class="sx-g">AI Services</span> Partner for the Energy Industry.</h1>
    <p class="sx-lede">We deliver AI services to energy operators, and back energy-technology companies with permanent capital to grow.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/products">Explore our products <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">Read our case studies</a></div></div>
  <div class="sx-hero-visual"><canvas class="sx-hero-gl" role="img" aria-label="A 3D engineering model of an energy site develops into a digital twin with a simulation grid, then connects to an AI compute module"></canvas><svg id="sx-hero-svg" viewBox="0 0 580 560" role="img" aria-label="An engineering model of an energy facility develops into a digital twin with a simulation grid, then connects to an AI compute module"></svg>
</div></div>
</div></section>`;
function sxHeroInit() { return () => {}; }
