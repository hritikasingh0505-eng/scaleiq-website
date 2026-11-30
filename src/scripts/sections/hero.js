/* Hero (V2): scroll-driven industry globe — seven miniature energy environments inside one 3D globe
   (scripts/engines/webgl-scenes.js · createGlobe). The globe stays pinned while the industries play;
   scrolling back reverses them. Driven from home.js. The SVG stays as the no-WebGL fallback. */
const sxHero = () => `<section class="sx sx-hero" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sx-stick"><div class="sx-grid-bg" aria-hidden="true"></div>
  <div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <h1 id="sx-h1">Investing today, <span class="sx-g">building for tomorrow</span></h1>
    <p class="sx-lede">Many energy technology companies struggle to grow alone. ScaleIQ gives them long-term capital, energy customers and engineering teams, and keeps them independent.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/contact/portfolio-companies">Discuss joining ScaleIQ <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">See our work</a></div>
    <p class="sx-hero-small">Need help with a technology project for your energy business? <a href="#/contact">Talk to our team &rarr;</a></p></div>
  <div class="sx-hero-visual sx-globe"><div class="sx-globe-track"><div class="sx-globe-pin">
    <canvas class="sx-hero-gl" aria-hidden="true"></canvas><svg id="sx-hero-svg" viewBox="0 0 580 560" aria-hidden="true"></svg>
    <div class="sx-globe-ui" aria-hidden="true"><span class="sx-globe-n">01 / 07</span><span class="sx-globe-name">Oil &amp; Gas</span><ol class="sx-globe-ticks"><li></li><li></li><li></li><li></li><li></li><li></li><li></li></ol></div>
    <p class="sx-vh">Industries we serve, shown one after another in the globe as you scroll: Oil &amp; Gas, GCCs, Energy Companies, Renewables &amp; Utilities, Energy ISVs, Oil Service, Thermal &amp; Power.</p>
  </div></div></div></div>
</div></section>`;
function sxHeroInit() { return () => {}; }
