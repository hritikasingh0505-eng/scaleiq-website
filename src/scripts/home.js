function initSxHome(page) {
  if (window.__sxOff) { window.__sxOff(); window.__sxOff = null; }
  document.body.classList.toggle('sx-home', !!page.home);
  const heroSvg = document.getElementById('sx-hero-svg');
  if (!page.home && document.getElementById('case-studies')) window.__sxOff = sxCasesInit();   // the same carousel on Whom We Serve
  if (!page.home || !heroSvg) return;
  const heOff = sxHeroInit(); const imOff = sxImpactInit(); const nmOff = sxNumsInit(); const ldOff = sxLeadInit(); const csOff = sxCasesInit(); const mdOff = sxModelInit();
  const { seg, ease, clamp } = SX, root = document.documentElement;
  const mReduce = matchMedia('(prefers-reduced-motion: reduce)'), mNarrow = matchMedia('(max-width: 980px)');
  const heroUpd = () => {};   // V4: the hero runs its own live landscape (sections/hero.js)
  // hero: the original energy-site model, rendered with the About section's 3D engine
  const heroCanvas = document.querySelector('.sx-hstage'); let HG = null;
  // industry label beside the globe follows the same scroll progress as the 3D scene
  const gUI = document.querySelector('.sx-globe-ui'), gName = gUI && gUI.querySelector('.sx-globe-name'), gNum = gUI && gUI.querySelector('.sx-globe-n'), gTicks = gUI ? [...gUI.querySelectorAll('.sx-globe-ticks li')] : [];
  const GN = ['Oil & Gas', 'GCCs', 'Energy Companies', 'Renewables & Utilities', 'Energy ISVs', 'Oil Service', 'Thermal & Power']; let gIdx = -1;
  const gLabel = p => { if (!gUI) return; const i = Math.round((GN.length - 1) * SX.ease(seg(p, .03, .93))); if (i === gIdx) return; gIdx = i; gName.classList.remove('in'); void gName.offsetWidth; gName.textContent = GN[i]; gName.classList.add('in'); gNum.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(GN.length).padStart(2, '0'); gTicks.forEach((t, k) => t.classList.toggle('on', k <= i)); };
  const gTrack = document.querySelector('.sx-globe-track');
  document.getElementById('top').classList.toggle('sx-gl-on', !!HG);
  let hT = 0, hC = 0, hRun = false;
  const hSize = () => {};
  const hDraw = p => { HG.draw(p); gLabel(p); };
  const hTick = () => { hRun = false; if (!HG) return; hC += (hT - hC) * .16; if (Math.abs(hT - hC) < .0005) hC = hT; hDraw(hC); if (hC !== hT) { hRun = true; requestAnimationFrame(hTick); } };
  const hSet = p => { hT = p; if (!hRun) { hRun = true; requestAnimationFrame(hTick); } };
  const FILM = { S: 22, ox: 900, oy: 500 };
  const hero = document.getElementById('top'), about = document.getElementById('about');   // V2: the About section is removed; everything below is guarded
  const filmUpd = about ? SX.filmScene(document.getElementById('sx-film-svg'), 'sxf', FILM) : Object.assign(() => {}, { highlight() {} });
  const figs = about ? [['intro', .14], ['investors', .55], ['partners', 1]].map(([n, p]) => { const f = SX.filmScene(document.querySelector(`.sx-fig[data-fig="${n}"]`), 'sx' + n[0], FILM); f(p, false); return f; }) : [];
  // real 3D film (WebGL2); the SVG film stays as the fallback when 3D is unavailable
  const glCanvas = about ? about.querySelector('.sx-film-gl') : null, figImgs = about ? [...about.querySelectorAll('.sx-fig-img')] : [];
  let G3 = null; if (about) { try { G3 = (typeof SXGL !== 'undefined') ? SXGL.create(glCanvas, { thin: .5, joint: .62 }) : null; } catch (e) { G3 = null; } about.classList.toggle('sx-gl', !!G3); }
  let gT = 0, gC = 0, gRun = false, snapped = false;
  const gSize = () => { if (!G3) return; const r = glCanvas.getBoundingClientRect(); G3.resize(r.width || innerWidth, r.height || innerHeight, Math.min(1.75, devicePixelRatio || 1)); }; const shiftOf = P => SXGL.pw(P, [[0, 0], [.22, 0], [.36, .42], [.54, .42], [.76, -.45], [1, -.45]]);   // investors: right of the text; clients: left of it
  const gTick = () => { gRun = false; if (!G3) return; gC += (gT - gC) * .16; if (Math.abs(gT - gC) < .0005) gC = gT; G3.setShift(innerWidth > 980 ? shiftOf(gC) * Math.min(1, innerWidth / 1440 + .2) : 0); G3.draw(gC); if (gC !== gT) { gRun = true; requestAnimationFrame(gTick); } };
  const gSet = P => { gT = P; if (!gRun) { gRun = true; requestAnimationFrame(gTick); } };
  const snap = () => { if (!G3 || snapped) return; snapped = true; G3.resize(960, 720, 1); G3.setShift(0);
    [.14, .46, .97].forEach((p, i) => { G3.draw(p); figImgs[i].src = glCanvas.toDataURL('image/jpeg', .9); }); gSize(); G3.setShift(shiftOf(gC)); G3.draw(gC); };
  const rail = about ? [...about.querySelectorAll('.sx-film-rail li')] : [], railBars = rail.map(l => l.querySelector('i'));
  const chs = about ? ['intro', 'investors', 'partners'].map(n => about.querySelector(`.sx-ch[data-arm="${n}"]`)) : [];
  const conclusion = about ? about.querySelector('.sx-conclusion') : null;
  // How we work: heading converges, then cards travel an S-path with their own 3D scenes
  const how = document.getElementById('how');
  const hCards = how ? [...how.querySelectorAll('.sx-card')] : [];
  const hTabs = hCards.map(c => c.querySelector('.sx-card-tab'));   // the numbered tab on top of each card fades in as the card joins the stack
  const HW = [];   // the card illustrations draw themselves (sections/company-cards.js)
  if (how) how.classList.add('sx-gl');
  const coOff = how && window.COSCENES ? [...how.querySelectorAll('.sx-card-vis')].map((v, i) => COSCENES.mount(v, i)) : [];   // card illustrations (sections/company-cards.js)
  const hwSize = () => HW.forEach((r, i) => { if (!r) return; const b = hCards[i].querySelector('canvas').getBoundingClientRect(); r.resize(b.width || 560, b.height || 420, Math.min(1.75, devicePixelRatio || 1)); });
  const hwQ = []; const hwDraw = i => { if (!HW[i] || hwQ[i]) return; hwQ[i] = 1; HW[i].draw(1); };   // completed, static composition
  let wT = 0, wC = 0, wRun = false;   // gently smoothed section progress for fluid card slides
  // card geometry: the stack tabs, the featured card and the button row share the screen height below the nav.
  // The card is sized to its tallest text (measured), so nothing is ever clipped; type only steps down on very short screens.
  const HL = { TAB: 46, Tf: 240, hc: 440, cta: 88 };
  function howSize() {
    if (!how || linear) return;
    const H = innerHeight, NAV = 76, TAB = HL.TAB, cta = 92, cards = how.querySelector('.sx-cards');
    const hs = getComputedStyle(how.querySelector('.sx-how-head')), cw = how.clientWidth - parseFloat(hs.paddingLeft) - parseFloat(hs.paddingRight);   // the front card fills the shared content width
    how.style.setProperty('--cw', cw.toFixed(0) + 'px');
    const room = H - NAV - 20 - 3 * TAB - cta - 12;                 // what is left for the featured card
    const need = fs => { how.style.setProperty('--fs', fs.toFixed(3)); cards.classList.add('sx-measure');
      const m = Math.max(...hCards.map(c => c.offsetHeight)); cards.classList.remove('sx-measure'); return m; };
    let fs = 1, n = need(fs); while (n > room && fs > .78) { fs -= .04; n = need(fs); }
    const hc = Math.min(Math.max(n, Math.min(room, 560)), H - NAV - 20 - 3 * TAB - 24);
    const block = 3 * TAB + hc + cta, top = Math.max(NAV + 20, NAV + (H - NAV - block) / 2);
    Object.assign(HL, { Tf: top + 3 * TAB, hc, cta });
    how.style.setProperty('--ch', hc.toFixed(0) + 'px');
  }
  function howLayout(P) {
    P *= .84;   // the sequence completes (card 04 + buttons) just before the pin releases; normal scrolling then carries it on
    const E = .84 * innerHeight / Math.max(1, how.offsetHeight - innerHeight);   // P runs from -E (section top at the bottom of the screen) to 0 (pinned)
    const w1 = how.querySelector('.sx-w1'), w2 = how.querySelector('.sx-w2'), w3 = how.querySelector('.sx-w3'), head = how.querySelector('.sx-how-head');
    const hin = ease(seg(P, -E * .85, .03)), hout = ease(seg(P, .055, .085));   // the headline slides in while the section scrolls into view, so the screen is never blank
    w1.style.transform = `translateX(${(-62 * (1 - hin)).toFixed(2)}vw)`; w3.style.transform = `translateX(${(62 * (1 - hin)).toFixed(2)}vw)`; w2.style.opacity = ease(seg(P, -E * .25, .04)).toFixed(3);
    head.style.opacity = (1 - hout).toFixed(3); head.style.transform = `translateY(${(-6 * hout).toFixed(2)}vh)`; head.style.visibility = hout > .99 ? 'hidden' : 'visible';
    // featured card slides in (01 L, 02 R, 03 L, 04 R) to one position; the card it replaces scales down and tucks in
    // ABOVE it, behind, leaving its numbered tab visible. Older cards sit higher and slightly smaller.
    const H = innerHeight, X = innerWidth * .95, { TAB, Tf, hc } = HL, cyF = Tf + hc / 2;
    const st = hCards.map((c, i) => { const u = (P - (.2 + i * .16)) / .15; return { u, enter: ease(clamp(i ? (u + 1) / .7 : (u + .92) / .8)), stack: i < 3 ? ease(clamp((u - .25) / .6)) : 0 }; });
    const out = 0;
    hCards.forEach((c, i) => {
      const s = i % 2 ? 1 : -1, e = st[i].enter, k = st[i].stack;
      const depth = st.slice(i + 1, 3).reduce((a, o) => a + o.stack, 0);   // later cards that have joined the stack in front of it
      const sc = 1 - .04 * (1 + depth) * k, top = Tf - (1 + depth) * TAB, cyS = top + hc * sc / 2;
      const y = (cyF + (cyS - cyF) * k) - H / 2 - out * H * .6, x = s * X * (1 - e);
      const op = (1 - ease(clamp((out - .25) / .75))), vis = e > .002 && op > .003;
      c.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      c.style.opacity = vis ? op.toFixed(3) : '0'; c.style.visibility = vis ? 'visible' : 'hidden';
      c.style.zIndex = String(k > .01 ? 60 - Math.round(depth * 10) : 100 + i); if (hTabs[i]) hTabs[i].style.opacity = k.toFixed(3);   // set on the tab itself: a variable on the card would restyle everything inside it each frame
      c.inert = !vis || k > .5 || out > .5;
      if (vis) hwDraw(i);
    });
    // the two buttons settle under card 04 once it is in place, then leave with the stack
    const cta = how.querySelector('.sx-how-cta'), ct = ease(seg(P, .67, .73));
    cta.style.top = (Tf + hc + 24).toFixed(0) + 'px';
    cta.style.opacity = ct.toFixed(3); cta.style.transform = `translate(-50%, ${(14 * (1 - ct) - out * H * .6).toFixed(1)}px)`; cta.style.visibility = ct < .01 ? 'hidden' : 'visible'; cta.inert = ct < .5;
  }
  const wTick = () => { wRun = false; if (linear || !document.body.contains(how)) return; wC += (wT - wC) * .085; if (Math.abs(wT - wC) < .0002) wC = wT; howLayout(wC); if (wC !== wT) { wRun = true; requestAnimationFrame(wTick); } };
  function howFrame() {
    if (!how) return;
    if (linear) { hCards.forEach((c, i) => { const r = c.getBoundingClientRect(); if (r.bottom > -50 && r.top < innerHeight + 50) hwDraw(i); }); return; }
    const r = how.getBoundingClientRect(), span = Math.max(1, how.offsetHeight - innerHeight), hp = clamp(-r.top / span, -innerHeight / span, 1);   // negative while the section is still scrolling in
    if (r.bottom < -200 || r.top > innerHeight + 200) { wT = wC = hp; return; }
    wT = hp; if (!wRun) { wRun = true; requestAnimationFrame(wTick); }
  }
  let linear = false;
  // ScaleIQ in numbers: one quiet fade when it first appears; the blueprint's 3D drift runs on its own clock while on screen
  const nums = document.getElementById('numbers'); let numsIO = null, BP = null;
  if (nums) { const bpc = nums.querySelector('.sx-nums-cv'); BP = null;   // the numbers section no longer has a canvas scene
    const vis = on => { if (on) nums.classList.add('bp-on'); if (BP) on ? BP.start() : BP.stop(); };
    if (!('IntersectionObserver' in window)) vis(true);
    else { numsIO = new IntersectionObserver(es => es.forEach(e => vis(e.isIntersecting)), { threshold: .1 }); numsIO.observe(nums); } }
  const prog = el => { const r = el.getBoundingClientRect(), span = el.offsetHeight - innerHeight; return span > 0 ? clamp(-r.top / span) : 0; };
  function frame() {
    if (!document.body.contains(heroSvg)) return;
    let hp;
    if (linear && gTrack) { const r = gTrack.getBoundingClientRect(), pin = gTrack.firstElementChild, top = parseFloat(getComputedStyle(pin).top) || 0, span = gTrack.offsetHeight - pin.offsetHeight; hp = span > 0 ? clamp((top - r.top) / span) : 0; }
    else hp = prog(hero);
    if (HG) { const hr = hero.getBoundingClientRect(); if (hr.bottom > 0) hSet(hp); } else { heroUpd(hp); gLabel(hp); }
    if (!linear && about) {
      const ap = prog(about);
      if (G3) { const r = about.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) gSet(ap); } else filmUpd(ap);
      // About ScaleIQ centred first; then For Investors alone (left); then For Partners alone (right)
      const closeIn = ease(seg(ap, .78, .86)), closeOut = ease(seg(ap, .99, 1)), closeVis = closeIn * (1 - closeOut);
      const vis = [1 - ease(seg(ap, .2, .27)), ease(seg(ap, .28, .35)) * (1 - ease(seg(ap, .55, .62))), ease(seg(ap, .66, .73)) * (1 - ease(seg(ap, .77, .84)))];
      const tf = [v => `translateY(${(-28 * (1 - v)).toFixed(1)}px) scale(${(.97 + .03 * v).toFixed(4)})`, v => `translateX(${(-48 * (1 - v)).toFixed(1)}px)`, v => `translateX(${(48 * (1 - v)).toFixed(1)}px)`];
      chs.forEach((c, i) => { const v = vis[i]; c.style.opacity = v.toFixed(3); c.style.transform = tf[i](v); c.style.visibility = v < .01 ? 'hidden' : 'visible'; c.inert = v < .5; });
      if (conclusion) {
        conclusion.style.opacity = closeVis.toFixed(3);
        conclusion.style.transform = `translate3d(-50%, calc(-50% + ${(18 * (1 - closeIn)).toFixed(1)}px), 0)`;
        conclusion.style.visibility = closeVis < .01 ? 'hidden' : 'visible';
        conclusion.inert = closeVis < .5; conclusion.setAttribute('aria-hidden', closeVis < .5 ? 'true' : 'false');
        const brand = conclusion.querySelector('.sx-conclusion-brand'), brandIn = ease(seg(ap, .78, .85));
        if (brand) { brand.style.opacity = brandIn.toFixed(3); brand.style.transform = `translateY(${(16 * (1 - brandIn)).toFixed(1)}px) scale(${(.96 + .04 * brandIn).toFixed(3)})`; }
        conclusion.querySelectorAll('.sx-conclusion-words>span').forEach((word, i) => {
          const wordIn = ease(seg(ap, .82 + i * .024, .86 + i * .024));
          word.style.opacity = wordIn.toFixed(3); word.style.transform = `translateY(${(12 * (1 - wordIn)).toFixed(1)}px)`;
        });
        const line = conclusion.querySelector('i'); if (line) line.style.transform = `scaleX(${ease(seg(ap, .90, .97)).toFixed(3)})`;
      }
      about.style.setProperty('--si', vis[0].toFixed(3)); about.style.setProperty('--sl', vis[1].toFixed(3)); about.style.setProperty('--sr', vis[2].toFixed(3));
      [[0, .25], [.28, .6], [.66, .84]].forEach(([a, b], i) => railBars[i].style.transform = `scaleX(${seg(ap, a, b).toFixed(3)})`);
      const act = ap < .275 ? 0 : ap < .64 ? 1 : 2; rail.forEach((l, i) => l.classList.toggle('on', i === act));
    }
    howFrame();
    if (linear) { chs.forEach(c => { c.inert = false; c.style.opacity = ''; c.style.transform = ''; c.style.visibility = ''; }); if (conclusion) { conclusion.inert = false; conclusion.setAttribute('aria-hidden', 'false'); conclusion.removeAttribute('style'); conclusion.querySelectorAll('.sx-conclusion-brand,.sx-conclusion-words>span,i').forEach(e => e.removeAttribute('style')); } snap(); }
  }
  const setMode = () => { linear = mReduce.matches || mNarrow.matches; root.classList.toggle('sx-linear', linear); if (how && linear) how.querySelectorAll('.sx-card,.sx-card-tab,.sx-how-head,.sx-w1,.sx-w3,.sx-how-cta').forEach(e => e.removeAttribute('style')); hwQ.length = 0; howSize(); hwSize(); hSize(); if (HG) hDraw(hC); frame(); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  const onResize = () => { if (BP) BP.resize(); howSize(); hwSize(); hwQ.length = 0; gSize(); if (G3) G3.draw(gC); hSize(); if (HG) hDraw(hC); frame(); };
  let tk = false; const onScroll = () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; frame(); }); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize);
  mReduce.addEventListener('change', setMode); mNarrow.addEventListener('change', setMode);
  if (about) about.querySelectorAll('.sx-points li[data-mod]').forEach(li => { const i = +li.dataset.mod, on = () => { filmUpd.highlight(i); figs[2].highlight(i); if (G3) { G3.setHighlight(i); G3.draw(gC); } }, off = () => { filmUpd.highlight(-1); figs[2].highlight(-1); if (G3) { G3.setHighlight(-1); G3.draw(gC); } };
    li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off); li.addEventListener('focus', on); li.addEventListener('blur', off); });
  linear = mReduce.matches || mNarrow.matches; root.classList.toggle('sx-linear', linear); howSize(); gSize(); hSize(); hwSize(); frame(); if (document.fonts) document.fonts.ready.then(() => { if (!document.body.contains(heroSvg)) return; if (BP) BP.resize(); howSize(); hwQ.length = 0; hwSize(); frame(); }); if (HG) { hC = hT; hDraw(hC); } if (G3 && !linear) { gC = gT; G3.setShift(shiftOf(gC)); G3.draw(gC); }
  window.__sxOff = () => { coOff.forEach(f => f()); if (G3) G3.dispose(); if (HG) HG.dispose(); HW.forEach(r => r && r.dispose()); if (how) { how.querySelectorAll('.sx-card,.sx-card-tab,.sx-how-head,.sx-w1,.sx-w3,.sx-how-cta').forEach(e => e.removeAttribute('style')); how.removeAttribute('style'); } if (numsIO) numsIO.disconnect(); if (BP) BP.dispose(); csOff(); mdOff(); imOff(); nmOff(); ldOff(); heOff(); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); mReduce.removeEventListener('change', setMode); mNarrow.removeEventListener('change', setMode); root.classList.remove('sx-linear'); };
}

