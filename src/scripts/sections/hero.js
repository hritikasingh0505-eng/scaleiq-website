/* Hero (V3): scroll-driven digital hand presenting four industries (no globe). Pinned on desktop; driven from home.js. */
const SX_HAND_IND = [['Oil & Gas Companies', 'ind-oil-gas'], ['GCCs', 'ind-gccs'], ['Renewables & Utilities', 'ind-renewables'], ['Oil Service Companies', 'ind-oil-service']];
/* Hero visual: a navy-and-gold digital-engineering hand; as the visitor scrolls, it presents four industries one after
   another (fade + rise out of the palm). Driven only by scroll progress p (0..1) from home.js; reverses on scroll up. */
const SXHAND = {
  create(stage) {
    if (!stage) return null;
    const figs = [...stage.querySelectorAll('.sx-hind')], beam = stage.querySelector('.sx-hbeam'), hand = stage.querySelector('.sx-hand-img');
    const nEl = stage.querySelector('.sx-hui-n'), nameEl = stage.querySelector('.sx-hui-name'), ui = stage.querySelector('.sx-hui'), ticks = [...stage.querySelectorAll('.sx-hticks li')];
    const N = figs.length, A = .06, B = .94, S = (B - A) / N; let idx = -1;
    const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = t => t * t * (3 - 2 * t);
    requestAnimationFrame(() => stage.classList.add('in'));   // the hand fades in when the hero first shows
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {   // still version: the hand with the first industry
      stage.classList.add('still'); ticks[0] && ticks[0].classList.add('on'); return { draw() {}, resize() {}, setShift() {}, dispose() {} }; }
    const draw = p => {
      const x = Math.min((p - A) / S, N - .5); let best = 0, bo = 0;
      figs.forEach((f, i) => { const dd = x - (i + .5), o = sm(cl((.62 - Math.abs(dd)) / .24));
        const ty = dd > 0 ? -(1 - o) * 26 : (1 - o) * 46, sc = .93 + .07 * o;
        f.style.opacity = o.toFixed(3); f.style.transform = `translate3d(0,${ty.toFixed(1)}px,0) scale(${sc.toFixed(3)})`; f.style.visibility = o > .002 ? 'visible' : 'hidden';
        if (o > bo) { bo = o; best = i; } });
      beam.style.opacity = (bo * .9).toFixed(3); ui.style.opacity = bo.toFixed(3);
      if (best !== idx) { idx = best; nEl.textContent = `0${best + 1} / 0${N}`; nameEl.textContent = SX_HAND_IND[best][0]; ticks.forEach((t, k) => t.classList.toggle('on', k === best)); }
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
      ${SX_HAND_IND.map((d, i) => `<figure class="sx-hind" data-i="${i}"><img src="img/hero/${d[1]}.jpg" alt="" decoding="async"></figure>`).join('')}
      <div class="sx-hui"><span class="sx-hui-n">01 / 04</span><span class="sx-hui-name">${SX_HAND_IND[0][0]}</span></div>
      <ol class="sx-hticks">${SX_HAND_IND.map(() => '<li></li>').join('')}</ol>
    </div>
    <svg id="sx-hero-svg" viewBox="0 0 580 560" aria-hidden="true" style="display:none"></svg>
    <p class="sx-vh">A digital engineering hand presents the industries we serve, one after another as you scroll: Oil &amp; Gas Companies, GCCs, Renewables &amp; Utilities, Oil Service Companies.</p>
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
