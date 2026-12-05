/* Home page, desktop: in the sections that stay pinned while their story plays (hero, About, "What it means to be a ScaleIQ company"),
   one scroll plays one change and then rests. Everywhere else the page scrolls normally, and so do the keyboard, scrollbar and touch.
   Change MS to make every step slower or faster. */
const SXSTEPS = (() => {
  const MS = 1500, NAV = 76;   // 1.5 s per step: slow enough to follow, never a jump
  // resting points of each story, as a share of its pinned scroll; 'before' and 'end' rest on the section before and after it
  const GROUPS = [[['top', [0, .21, .37, .53, .61, .95]], ['about', [0, .45, .75, .975, 'end']]], [['how', ['before', .054, .238, .417, .607, .881, 'end']]]];
  const stops = g => g.flatMap(([id, at]) => { const s = document.getElementById(id); if (!s) return []; const top = e => e.getBoundingClientRect().top + scrollY, y = top(s), span = s.offsetHeight - innerHeight;
    return at.map(a => Math.round(a === 'end' ? y + s.offsetHeight - NAV : a === 'before' ? Math.max(y - innerHeight, top(s.previousElementSibling) - NAV) : y + a * span)); });
  let moving = false;
  function init() {
    const off = matchMedia('(max-width: 980px), (prefers-reduced-motion: reduce)'); let raf = 0, tail = false, last = 0, prev = 0;
    const go = to => { const from = scrollY, t0 = performance.now(); moving = tail = true;
      const run = now => { const t = Math.min(1, Math.max(0, (now - t0) / (MS - 150))), e = -(Math.cos(Math.PI * t) - 1) / 2; scrollTo({ top: from + (to - from) * e, behavior: 'instant' });   // a gentle sine ease in and out; the scenes settle in the last 150 ms
        if (now - t0 < MS) raf = requestAnimationFrame(run); else { raf = 0; moving = false; } };
      raf = requestAnimationFrame(run); };
    const wheel = e => {
      if (off.matches || e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || !e.target.closest('#view, #nav') || getComputedStyle(document.body).overflowY === 'hidden') return;
      const d = Math.abs(e.deltaY) * (e.deltaMode ? 33 : 1), fresh = e.timeStamp - last > 260 || (d >= 40 && d >= prev); last = e.timeStamp; prev = d;
      if (moving || (tail && !fresh)) { e.preventDefault(); return; }   // the rest of the same swipe
      tail = false; const y = scrollY, down = e.deltaY > 0;
      for (const g of GROUPS) { const S = stops(g), end = S[S.length - 1]; if (!S.length) continue;
        const to = down ? (y >= S[0] - 40 && y < end - 40 ? S.find(s => s > y + 40) : undefined) : (y > S[0] + 40 && y <= end + 40 ? S.filter(s => s < y - 40).pop() : undefined);
        if (to !== undefined) { e.preventDefault(); go(to); return; } } };
    addEventListener('wheel', wheel, { passive: false });
    return () => { removeEventListener('wheel', wheel); cancelAnimationFrame(raf); moving = false; };
  }
  return { init, get moving() { return moving; } };
})();
