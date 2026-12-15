/* Leadership · People & Culture · ScaleIQ in numbers — one section on light grey.
   Left: the Leadership and People & Culture panels share one fixed space and crossfade (opacity only) on a
   steady cycle; it pauses while hovered or focused, off screen, or in a hidden tab, and restarts cleanly from
   Leadership when it comes back into view. The small indicators show the timing and switch panels.
   Right: the four figures in a 2×2 grid, with the same count-up + drawing gold line as the Numbers section
   (sxNumsInit in numbers.js drives both; it replays whenever you scroll back down to it). */
const SXLEAD = [
  { k: 'Leadership', img: 'img/home-leadership.webp', pos: '50% 50%', h: 'Led by people from inside energy',
    p: 'Our senior team has spent decades in energy and energy technology. They guide every company in the group.', cta: ['Meet our leadership', '#/about/leadership'] },
  { k: 'People &amp; Culture', hideLabel: true, img: 'img/home-culture.webp', pos: '50% 50%', h: 'Small teams, backed by a group',
    p: 'Each company keeps small, accountable teams, with experts across the group to call on.', cta: ['Read about our culture', '#/about/join-us'] }
];
// Leadership panel: the five leaders' portraits (from scaleiqglobal.ogesone.com/people-culture/leadership); initials show if a photo can't load
const sxLeadTeam = () => { const L = (window.CONTENT && CONTENT.leadership.leaders) || [], ph = (window.SXPG && SXPG.leadership.photos) || {};
  return `<ul class="lps-team" aria-label="Leadership team">${L.map(([n, r], i) => `<li class="${i ? '' : 'lead'}"><span class="lps-ph">${ph[n] ? `<img src="${ph[n]}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}<i aria-hidden="true">${n.split(' ').map(w => w[0]).join('')}</i></span><span class="lps-cap"><b>${n}</b><small>${r.replace('&', '&amp;')}</small></span></li>`).join('')}</ul>`; };
const SXLEAD_STATS = [['715', 'Energy technology experts across the group'], ['250', 'Years of combined leadership experience in energy'], ['378', 'Projects delivered'], ['171', 'Customers in energy and related industries']];
const sxLeadStats = () => `<section class="sx lps" id="leaders" data-scene="none" aria-label="Leadership, people and culture, and ScaleIQ in numbers">
  <div class="lps-in">
    <div class="lps-left">
      <div class="lps-stack" aria-live="off">${SXLEAD.map((d, i) => `<article class="lps-panel${i ? '' : ' on'}" id="lps-p${i}"${i ? ' inert aria-hidden="true"' : ''}>
        <div class="lps-media">${d.team ? sxLeadTeam() : `<img src="${d.img}" alt="" width="1600" height="1000" loading="lazy" decoding="async" style="object-position:${d.pos}">`}</div>
        <div class="lps-body"><h2>${d.h}</h2><p>${d.p}</p><a class="btn btn-lt" href="${d.cta[1]}">${d.cta[0]} <span class="arrow"></span></a></div>
      </article>`).join('')}</div>
      <div class="lps-ind" role="group" aria-label="Choose a panel">${SXLEAD.map((d, i) => `<button type="button" class="lps-dot${i ? '' : ' on'}" aria-controls="lps-p${i}" aria-pressed="${!i}"${d.hideLabel ? ` aria-label="${d.k}"` : ''}><span class="lps-fill"></span>${d.hideLabel ? '' : `<span class="lps-dl">${d.k}</span>`}</button>`).join('')}</div>
    </div>
    <div class="lps-right" id="numbers"><h2 class="sxn-sr">ScaleIQ in numbers</h2>
      <ul class="lps-grid">${SXLEAD_STATS.map((s, i) => `<li style="--k:${i}"><span class="sxn-sr">${s[0]}+ ${s[1]}</span><strong aria-hidden="true"><span class="sxn-v" data-to="${s[0]}">${s[0]}</span>+</strong><span class="sxn-rail" aria-hidden="true"><i class="fill"></i><b class="head"></b><b class="bit"></b></span><span class="lps-lbl" aria-hidden="true">${s[1]}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>`;
function sxLeadInit() {
  const root = document.getElementById('leaders'); if (!root || !root.classList.contains('lps')) return () => {};
  const panels = [...root.querySelectorAll('.lps-panel')], dots = [...root.querySelectorAll('.lps-dot')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const HOLD = 5000;                                                     // time each panel stays before the crossfade
  let cur = 0, timer = 0, onScreen = false, held = false, t0 = 0, left = HOLD;
  const show = i => { cur = i; panels.forEach((p, k) => { const on = k === i; p.classList.toggle('on', on); p.toggleAttribute('inert', !on); p.setAttribute('aria-hidden', String(!on)); });
    dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-pressed', String(k === i)); }); };
  const running = () => onScreen && !held && !document.hidden && !reduce.matches;   // reduced motion: no automatic changes; the indicators still switch
  const arm = ms => { clearTimeout(timer); timer = 0; root.style.setProperty('--lps-hold', `${ms}ms`);
    root.classList.remove('lps-run'); void root.offsetWidth;                 // restart the indicator's fill
    if (!running()) return; root.classList.add('lps-run'); t0 = performance.now(); left = ms;
    timer = setTimeout(() => { timer = 0; show((cur + 1) % panels.length); arm(HOLD); }, ms); };
  const pause = () => { if (!timer) return; clearTimeout(timer); timer = 0; left = Math.max(400, left - (performance.now() - t0)); root.classList.add('lps-paused'); };
  const resume = () => { root.classList.remove('lps-paused'); if (running() && !timer) { if (root.classList.contains('lps-run')) { t0 = performance.now(); timer = setTimeout(() => { timer = 0; show((cur + 1) % panels.length); arm(HOLD); }, left); } else arm(HOLD); } };
  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); arm(HOLD); }));
  // held while a pointer is over the panels or keyboard focus is inside them, so nobody has to chase the text
  const stack = root.querySelector('.lps-left');
  const hold = v => { held = v; v ? pause() : resume(); };
  stack.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold(true); });
  stack.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hold(false); });
  stack.addEventListener('focusin', () => hold(true)); stack.addEventListener('focusout', e => { if (!stack.contains(e.relatedTarget)) hold(false); });
  // off screen: stop; coming back: start cleanly from Leadership
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const was = onScreen; onScreen = e.isIntersecting;
    if (onScreen && !was) { root.classList.add('lps-snap'); show(0); void root.offsetWidth; root.classList.remove('lps-snap'); arm(HOLD); }
    if (!onScreen) { clearTimeout(timer); timer = 0; root.classList.remove('lps-run', 'lps-paused'); } }), { threshold: .25 }) : null;
  if (io) io.observe(root); else { onScreen = true; arm(HOLD); }
  const vis = () => { if (document.hidden) pause(); else resume(); }; document.addEventListener('visibilitychange', vis);
  return () => { clearTimeout(timer); if (io) io.disconnect(); document.removeEventListener('visibilitychange', vis); };
}
