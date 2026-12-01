/* Hero (V3): scroll-driven digital hand presenting four industries (no globe). Pinned on desktop; driven from home.js. */
/* Hero visual: a navy-and-gold digital-engineering hand. As the visitor scrolls, it presents five industries one after
   another as gold line drawings that draw themselves in above the palm, then fade as the next one arrives.
   Driven only by scroll progress p (0..1) from home.js, so it reverses on scroll up. No photographs. */
const SX_HAND_IND = [['Oil & Gas Companies'], ['Refinery & Processing'], ['GCCs'], ['Renewables & Utilities'], ['Oil Service Companies']];
const SXHAND_ART = (() => {
  const P = (d, c = 'g') => `<path class="${c}" pathLength="1" d="${d}"/>`, C = (x, y, r, c = 'g') => `<circle class="${c}" pathLength="1" cx="${x}" cy="${y}" r="${r}"/>`, D = (x, y) => `<circle class="nd" cx="${x}" cy="${y}" r="2.6"/>`;
  const ground = P('M24 222H376', 'b');
  // a lattice tower between y0 (bottom) and y1 (top), legs from (xl..xr) narrowing to (tl..tr)
  const lattice = (xl, xr, tl, tr, y0, y1, n, c = 'g') => { let d = `M${xl} ${y0}L${tl} ${y1}M${xr} ${y0}L${tr} ${y1}`; for (let k = 0; k <= n; k++) { const t = k / n, y = y0 + (y1 - y0) * t, a = xl + (tl - xl) * t, b = xr + (tr - xr) * t; d += `M${a.toFixed(1)} ${y.toFixed(1)}H${b.toFixed(1)}`; if (k < n) { const t2 = (k + 1) / n, y2 = y0 + (y1 - y0) * t2, a2 = xl + (tl - xl) * t2, b2 = xr + (tr - xr) * t2; d += `M${a.toFixed(1)} ${y.toFixed(1)}L${b2.toFixed(1)} ${y2.toFixed(1)}M${b.toFixed(1)} ${y.toFixed(1)}L${a2.toFixed(1)} ${y2.toFixed(1)}`; } } return P(d, c); };
  const column = (x, w, top, rings) => { let d = `M${x} 222V${top}M${x + w} 222V${top}M${x} ${top}a${w / 2} ${w / 5} 0 0 1 ${w} 0`; for (let k = 1; k <= rings; k++) { const y = top + (222 - top) * k / (rings + 1); d += `M${x} ${y.toFixed(1)}H${x + w}`; } return P(d); };
  const tank = (cx, w, h) => P(`M${cx - w / 2} 222V${222 - h}M${cx + w / 2} 222V${222 - h}M${cx - w / 2} ${222 - h}a${w / 2} ${w / 7} 0 0 1 ${w} 0a${w / 2} ${w / 7} 0 0 1 ${-w} 0M${cx - w / 2} ${222 - h / 2}H${cx + w / 2}`);
  const turbine = (x, h, a0) => { const hy = 222 - h; let d = `M${x - 3} 222L${x - 1} ${hy}M${x + 3} 222L${x + 1} ${hy}`; for (let k = 0; k < 3; k++) { const a = (a0 + k * 120) * Math.PI / 180; d += `M${x} ${hy}L${(x + Math.cos(a) * h * .42).toFixed(1)} ${(hy + Math.sin(a) * h * .42).toFixed(1)}`; } return P(d) + C(x, hy, 3); };
  const screen = (x, y, w, h) => P(`M${x} ${y}h${w}v${h}h${-w}zM${x + w / 2} ${y + h}v8M${x + w / 2 - 8} ${y + h + 8}h16M${x + 5} ${y + 6}h${w * .5}M${x + 5} ${y + 11}h${w * .7}M${x + 5} ${y + 16}h${w * .35}`);
  return [
    // 1 Oil & gas: drilling derrick, pumpjack, flare and pipeline
    ground + lattice(150, 208, 172, 186, 222, 58, 7) + P('M166 58h26v-10h-26zM179 48v-14', 'g') + P('M40 206H132M40 213H132', 'b') + C(86, 209.5, 6, 'b')
      + P('M64 222V118M60 118h8', 'b') + P('M64 116c-6-10 2-16 0-26 7 6 9 15 0 26z', 'g')
      + P('M236 222H330M262 222L276 172M290 222L276 172M240 164L330 178M240 164c-9 5-9 17 0 24M240 188V222M318 176L306 204', 'g') + C(304, 207, 9, 'g')
      + D(179, 34) + D(276, 172) + D(86, 209.5),
    // 2 Refinery & processing: distillation columns, tanks, pipe rack, flare stack
    ground + column(112, 22, 78, 5) + column(146, 16, 48, 6) + column(174, 26, 112, 3) + tank(262, 46, 40) + tank(322, 40, 30)
      + P('M48 196H360M48 188H360M60 196V222M120 196V222M220 196V222M290 196V222M350 196V222', 'b') + P('M74 222V66M70 66h8', 'b') + P('M74 64c-6-9 2-15 0-24 7 6 9 14 0 24z', 'g')
      + D(123, 76) + D(154, 46) + D(262, 176) + D(322, 190),
    // 3 GCCs: engineering centre building, workstations and the network that links them
    ground + P('M112 222V70H232V222M112 92H232M112 114H232M112 136H232M112 158H232M112 180H232M112 202H232M136 70V222M160 70V222M184 70V222M208 70V222')
      + P('M232 222V122H302V222M232 144H302M232 166H302M232 188H302M255 122V222M279 122V222', 'b')
      + screen(40, 178, 44, 28) + screen(318, 178, 44, 28)
      + P('M62 176C80 120 120 96 172 70M340 176C330 140 300 126 268 122M172 70C210 44 270 60 268 122', 'g') + D(172, 70) + D(268, 122) + D(62, 176) + D(340, 176),
    // 4 Renewables & utilities: wind turbines, solar rows, transmission tower and lines
    ground + turbine(70, 150, -90) + turbine(122, 120, -70) + turbine(168, 100, -110)
      + P('M200 220l16-24h44l-16 24zM212 202h44M206 211h44M262 220l16-24h40l-16 24zM272 202h40M268 211h40', 'b')
      + lattice(326, 356, 338, 344, 222, 70, 6) + P('M318 98H364M322 120H360M318 98C270 112 230 120 190 150M364 98C372 110 378 118 386 124', 'g') + D(341, 70) + D(318, 98) + D(364, 98),
    // 5 Oil service companies: wellhead with valves, service truck, crane
    ground + P('M196 222V112M208 222V112M190 112h24v-8h-24zM202 104V92M186 160H156M218 160H248M150 152v16M254 152v16', 'g') + C(202, 138, 9) + C(202, 182, 9) + C(202, 92, 6, 'b')
      + P('M36 222V188H106V204H132V222M106 204V192h14l12 12M36 198H106', 'b') + C(56, 222, 8, 'b') + C(118, 222, 8, 'b')
      + P('M300 222V96M292 222h16M300 100L372 146M300 120L356 146M372 146V184M366 184h12', 'g') + D(202, 92) + D(300, 96) + D(372, 184)
  ];
})();
const SXHAND = {
  create(stage) {
    if (!stage) return null;
    const scenes = [...stage.querySelectorAll('.sx-hscene')], beam = stage.querySelector('.sx-hbeam');
    const nEl = stage.querySelector('.sx-hui-n'), nameEl = stage.querySelector('.sx-hui-name'), ui = stage.querySelector('.sx-hui'), ticks = [...stage.querySelectorAll('.sx-hticks li')];
    const N = scenes.length, A = .05, B = .95, S = (B - A) / N; let idx = -1;
    const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = t => t * t * (3 - 2 * t);
    const label = i => { if (i === idx) return; idx = i; nEl.textContent = `0${i + 1} / 0${N}`; nameEl.textContent = SX_HAND_IND[i][0]; ticks.forEach((t, k) => t.classList.toggle('on', k === i)); };
    requestAnimationFrame(() => stage.classList.add('in'));   // the hand fades in when the hero first shows
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // still version: the hand with the first industry, fully drawn
      stage.classList.add('still'); scenes.forEach((g, i) => { g.style.opacity = i ? 0 : 1; g.style.setProperty('--d', 1); }); ui.style.opacity = 1; label(0);
      return { draw() {}, resize() {}, setShift() {}, dispose() {} }; }
    const draw = p => {
      const x = (p - A) / S; let best = 0, bo = 0;
      scenes.forEach((g, i) => {
        const din = sm(cl((x - i + .3) / .55));                     // lines draw themselves in
        const out = i === N - 1 ? 0 : sm(cl((x - i - .62) / .32));  // then fade up and away as the next arrives
        const o = Math.min(cl((x - i + .3) / .2), 1 - out);
        g.style.setProperty('--d', din.toFixed(3)); g.style.opacity = o.toFixed(3);
        g.style.transform = `translate3d(0,${(-out * 14 + (1 - din) * 10).toFixed(1)}px,0)`; g.style.visibility = o > .002 ? 'visible' : 'hidden';
        if (o > bo) { bo = o; best = i; } });
      beam.style.opacity = (bo * .9).toFixed(3); ui.style.opacity = bo.toFixed(3); label(best);
    };
    return { draw, resize() {}, setShift() {}, dispose() {} };
  }
};
const sxHero = () => `<section class="sx sx-hero" id="top" data-scene="none" aria-labelledby="sx-h1"><div class="sx-stick"><div class="sx-grid-bg" aria-hidden="true"></div>
  <div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <h1 id="sx-h1">Investing today, <span class="sx-g">building for tomorrow</span></h1>
    <p class="sx-lede">Many energy technology companies struggle to grow alone. ScaleIQ gives them long-term capital, energy customers and engineering teams, and keeps them independent.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/contact/portfolio-companies">Discuss joining ScaleIQ <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">See our work</a></div>
    <form class="sx-ask" role="search" aria-label="Ask ScaleIQ"><label class="sx-ask-k" for="sx-ask-in">Ask ScaleIQ</label>
      <div class="sx-ask-box"><span class="sx-ask-ic" aria-hidden="true">✦</span><input id="sx-ask-in" type="text" autocomplete="off" placeholder="How do I become a ScaleIQ portfolio company?"><button type="submit" class="sx-ask-go" aria-label="Ask"><span aria-hidden="true">→</span></button></div>
      <p class="sx-ask-miss" hidden>We couldn't find a page for that. <a href="#/contact">Ask us directly</a> and a real person will reply.</p></form></div>
  <div class="sx-hero-visual sx-globe sx-handv"><div class="sx-globe-track"><div class="sx-globe-pin">
    <div class="sx-hstage" aria-hidden="true">
      <img class="sx-hand-img" src="img/hero/hand.jpg" alt="" decoding="async">
      <span class="sx-hbeam"></span>
      <svg class="sx-hsvg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMax meet">${SXHAND_ART.map((g, i) => `<g class="sx-hscene" data-i="${i}">${g}</g>`).join('')}</svg>
      <div class="sx-hui"><span class="sx-hui-n">01 / 05</span><span class="sx-hui-name">${SX_HAND_IND[0][0]}</span></div>
      <ol class="sx-hticks">${SX_HAND_IND.map(() => '<li></li>').join('')}</ol>
    </div>
    <svg id="sx-hero-svg" viewBox="0 0 580 560" aria-hidden="true" style="display:none"></svg>
    <p class="sx-vh">A digital engineering hand presents the industries we serve, one after another as you scroll: Oil &amp; Gas Companies, Refinery &amp; Processing, GCCs, Renewables &amp; Utilities, Oil Service Companies.</p>
  </div></div></div></div>
</div></section>`;
/* Ask ScaleIQ: same questions and page routing as the Ask box on scaleiqglobal.ogesone.com, pointed at this site's pages.
   The placeholder types out example questions until the visitor clicks into the box. */
const SX_ASK_ROUTES = [
  [['how many', 'portfolio companies does', 'number of companies'], '/about/companies'],
  [['how do i become', 'become a scaleiq', 'become a portfolio', 'join scaleiq', 'want to join', 'sell my company', 'acquire my company'], '/contact/portfolio-companies'],
  [['receive', 'after joining', 'what happens', 'benefit', 'what do i get'], '/about/impact'],
  [['what we look for', 'look for', 'criteria', 'qualify', 'does scaleiq acquire', 'what kind of companies'], '/about/companies'],
  [['majority stake', 'how much equity', 'ownership'], '/about/companies'],
  [['how long does', 'how long will', 'process take'], '/contact/portfolio-companies'],
  [['investment policy', 'how does scaleiq invest', 'investment approach', 'how we grow'], '/about/overview'],
  [['oges', 'wipa', 'hvms', 'udbhav'], '/about/companies'],
  [['founder', 'who started', 'ceo'], '/about/founders-note'],
  [['leadership', 'management team', 'who runs'], '/about/leadership'],
  [['build software', 'digital partner', 'engineering partner', 'ai services', 'ai partner'], '/serve'],
  [['what services', 'operations offer'], '/services'],
  [['serve', 'clients', 'who do you work with'], '/serve'],
  [['who is scaleiq', 'what is scaleiq', 'tell me about scaleiq', 'what does scaleiq do', 'your business model'], '/about/overview'],
  [['culture', 'work environment', "what's it like to work there"], '/about/culture'],
  [['careers', 'jobs', 'hiring', 'open roles', 'join the team'], '/about/join-us'],
  [['case study', 'case studies', 'examples of your work', 'past projects'], '/resources/case-studies'],
  [['blog', 'articles', 'insights'], '/resources/blogs'],
  [['invest in scaleiq', 'investor', 'funding scaleiq'], '/contact/investors'],
  [['partner with scaleiq', 'partnership', 'reseller', 'alliance'], '/contact/partners'],
  [['contact', 'get in touch', 'talk to someone'], '/contact']
];
const SX_ASK_Q = ['How many portfolio companies does ScaleIQ have?', 'How do I become a ScaleIQ portfolio company?', 'What do portfolio companies receive after joining?', 'What does ScaleIQ look for in a portfolio company?', 'Does ScaleIQ take a majority stake?', 'Tell me about Oges', "What's ScaleIQ's investment approach?", "Tell me about ScaleIQ's founder", "Who's on ScaleIQ's leadership team?", 'Can ScaleIQ build software for my energy company?', 'Is ScaleIQ hiring?'];
function sxHeroInit() {
  const f = document.querySelector('.sx-ask'); if (!f) return () => {};
  const inp = f.querySelector('input'), miss = f.querySelector('.sx-ask-miss');
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let q = 0, n = 0, back = false, timer = 0, stopped = still;
  const tick = () => { if (stopped) return; const s = SX_ASK_Q[q];
    if (back) { n--; if (n <= 0) { back = false; q = (q + 1) % SX_ASK_Q.length; } } else { n++; if (n >= s.length) { back = true; inp.placeholder = s; timer = setTimeout(tick, 1400); return; } }
    inp.placeholder = s.slice(0, Math.max(n, 0)); timer = setTimeout(tick, back ? 22 : 45); };
  const stop = () => { if (stopped) return; stopped = true; clearTimeout(timer); inp.placeholder = SX_ASK_Q[q]; };
  const go = e => { e.preventDefault(); stop(); const t = (inp.value.trim() || inp.placeholder).toLowerCase(); if (!t) return;
    const hit = SX_ASK_ROUTES.find(r => r[0].some(k => t.includes(k)));
    if (hit) { miss.hidden = true; location.hash = '#' + hit[1]; } else miss.hidden = false; };
  inp.addEventListener('focus', stop); f.addEventListener('submit', go);
  if (!still) { inp.placeholder = ''; tick(); }
  return () => { stopped = true; clearTimeout(timer); f.removeEventListener('submit', go); inp.removeEventListener('focus', stop); };
}
