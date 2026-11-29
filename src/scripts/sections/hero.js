/* Hero (V2): restored to the original ScaleIQ-Apple-Redesign hero graphic — an engineering model of an energy
   facility that develops into a digital twin with a simulation grid, then connects to an AI compute module.
   Drawn in 3D (scripts/engines/webgl-scenes.js · createSite) with an SVG fallback (svg-scenes.js · heroScene);
   it plays as the page scrolls. Driven from home.js. */
const sxHero = () => `<section class="sx sx-hero" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sx-stick"><div class="sx-grid-bg" aria-hidden="true"></div>
  <div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <h1 id="sx-h1">We buy and grow <span class="sx-g">energy technology</span> companies</h1>
    <p class="sx-lede">Many energy technology companies struggle to grow alone. ScaleIQ gives them long-term capital, energy customers and engineering teams, and keeps them independent.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/contact/portfolio-companies">Discuss joining ScaleIQ <span class="arrow"></span></a><a class="btn btn-line" href="#/about/companies">Meet Oges, our first company</a></div>
    <p class="sx-hero-small">Need help with a technology project for your energy business? <a href="#/contact">Talk to our team &rarr;</a></p>
    <p class="sx-hero-proof">Our companies' software runs at <b>ONGC</b>, <b>OIL India</b> and <b>Cairn</b>.</p></div>
  <div class="sx-hero-visual"><canvas class="sx-hero-gl" role="img" aria-label="A 3D engineering model of an energy site develops into a digital twin with a simulation grid, then connects to an AI compute module"></canvas><svg id="sx-hero-svg" viewBox="0 0 580 560" role="img" aria-label="An engineering model of an energy facility develops into a digital twin with a simulation grid, then connects to an AI compute module"></svg>
</div></div>
</div></section>`;
function sxHeroInit() { return () => {}; }
