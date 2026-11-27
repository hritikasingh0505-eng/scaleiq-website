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
  const root = document.getElementById('numbers'); if (!root) return () => {};
  const items = [...root.querySelectorAll('.sx-nums-row li')], reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const out = t => 1 - Math.pow(1 - t, 3.2);                        // eases into the final value: no last-moment jump
  const DUR = 2000, STAG = 160; let raf = 0, io = null;
  const finish = () => { items.forEach(li => { const v = li.querySelector('.sxn-v'); v.textContent = v.dataset.to; li.style.setProperty('--c', 1); }); root.classList.add('sxn-on', 'sxn-done'); };
  if (reduce.matches || !('IntersectionObserver' in window)) { finish(); return () => {}; }
  items.forEach(li => { li.querySelector('.sxn-v').textContent = '0'; li.style.setProperty('--c', 0); });
  const run = () => { root.classList.add('sxn-on'); const t0 = performance.now();
    const tick = now => { let all = true;
      items.forEach((li, i) => { const v = li.querySelector('.sxn-v'), to = +v.dataset.to, t = Math.max(0, Math.min(1, (now - t0 - i * STAG) / DUR)), e = out(t);
        const n = Math.round(to * e); if (v.textContent !== String(n)) v.textContent = n; li.style.setProperty('--c', e.toFixed(4)); if (t < 1) all = false; });
      if (all) { raf = 0; root.classList.add('sxn-done'); } else raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); };
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); run(); } }), { threshold: .35 });
  io.observe(root);
  return () => { if (io) io.disconnect(); if (raf) cancelAnimationFrame(raf); finish(); };
}
