const sxStats = () => {
  const S = [['715', 'Global energy experts'], ['250', 'Years of cumulative energy tech &amp; leadership experience'], ['378', 'Projects delivered'], ['171', 'Customers in energy and associated companies']];
  return `<section class="sx sx-nums" id="numbers" data-scene="none" aria-label="ScaleIQ in numbers">
  <div class="sx-nums-in">
    <ul class="sx-nums-row">${S.map((s, i) => `<li style="--k:${i}"><span class="sxn-sr">${s[0]}+ ${s[1]}</span><strong aria-hidden="true"><span class="sxn-v" data-to="${s[0]}">${s[0]}</span>+</strong><span class="sxn-rail" aria-hidden="true"><i class="fill"></i><b class="head"></b><b class="bit"></b></span><span class="sx-nums-lbl" aria-hidden="true">${s[1]}</span></li>`).join('')}</ul>
  </div>
</section>`;
};
/* ScaleIQ in numbers (rev 6): each figure counts up from 0 once per visit when the section comes into view;
   its gold line draws left to right in step with the count; labels rise in after; afterwards a single data point
   travels the line now and then. Reduced motion: final values, no movement. */
function sxNumsInit() {
  // Counts up from 0 whenever the section comes into view while scrolling down. When you scroll back up and it
  // leaves the bottom of the screen, it quietly returns to its starting state (off screen, so nothing flickers),
  // ready to play again. Reduced motion: final values, no movement.
  const root = document.getElementById('numbers'); if (!root) return () => {};
  const items = [...root.querySelectorAll('.sx-nums-row li')], reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const out = t => 1 - Math.pow(1 - t, 3.2);
  const DUR = 2000, STAG = 160; let raf = 0, state = 'ready';                    // ready → playing → done
  const paint = e => items.forEach((li, i) => { const v = li.querySelector('.sxn-v'), n = Math.round(+v.dataset.to * e(i)); if (v.textContent !== String(n)) v.textContent = n; li.style.setProperty('--c', e(i).toFixed(4)); });
  const finish = () => { if (raf) cancelAnimationFrame(raf); raf = 0; paint(() => 1); root.classList.add('sxn-on', 'sxn-done'); state = 'done'; };
  const reset = () => { if (raf) cancelAnimationFrame(raf); raf = 0; paint(() => 0); root.classList.remove('sxn-on', 'sxn-done'); state = 'ready'; };
  const play = () => { if (state !== 'ready') return; state = 'playing'; root.classList.add('sxn-on'); const t0 = performance.now();
    const tick = now => { let all = true; paint(i => { const t = Math.max(0, Math.min(1, (now - t0 - i * STAG) / DUR)); if (t < 1) all = false; return out(t); });
      if (all) { raf = 0; root.classList.add('sxn-done'); state = 'done'; } else raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); };
  if (reduce.matches || !('IntersectionObserver' in window)) { finish(); return () => {}; }
  reset();
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio >= .35) play();
    else if (!e.isIntersecting && e.boundingClientRect.top > 0) reset();            // left through the bottom = scrolled back up past it
  }), { threshold: [0, .35] });
  io.observe(root);
  return () => { io.disconnect(); finish(); };
}
