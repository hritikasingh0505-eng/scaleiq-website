/* A section never gets taller than one screen (desktop). Styles: polish.css, "A section never gets taller than one screen".
   Two or three short strips may share one screen (GROUP). When a section's content is taller than the screen, its body
   (everything except the heading) is scaled down until it fits, never below MIN so the text stays readable. */
window.SXFIT = (() => {
  const SKIP = '#rethink, #top, #about, #ab-invest, #model, #how, .lxs, #lx-scene, .rx-head, .rx-body, .rx-hero, .lg-hero, .lg-body, .blog-hero, .blog-body, .igf-sec, .sv-sec, .pr-sec, .ib-sec, .ibk-sec, .rx-article, :has(> .article), :has(> .vs-stack)';   // scroll scenes and long reading pages
  const GROUP = '.band, .pg.sp-join, .kx-pact-sec';   // strips that share the screen with a neighbour
  const MIN = .78;
  const wide = () => innerWidth > 980;
  // the parts that may shrink: everything except headings, their text and the buttons next to them
  const body = s => { const out = [], add = e => { if (e.matches('h1, h2, .eyebrow, .lead, .btn, .rv:is(p), .phero-btns, .hero-ctas') || e.offsetHeight < 60 || getComputedStyle(e).position === 'absolute') return; if (e.matches('.wrap, .ph-grid') || e.querySelector('h1, h2')) [...e.children].forEach(add); else out.push(e); }; [...s.children].forEach(add); return out; };
  function run() {
    const view = document.getElementById('view'); if (!view) return;
    const all = [...view.children].filter(s => s.matches('section'));
    all.forEach(s => { s.classList.remove('scr', 'scr-1', 'scr-part'); s.style.removeProperty('--share'); s.style.removeProperty('--air'); s.style.removeProperty('--join'); s.querySelectorAll('.scr-z').forEach(e => { e.classList.remove('scr-z'); e.style.removeProperty('--z'); }); });
    if (!wide()) return;
    const on = all.filter(s => !s.matches(SKIP));
    on.forEach(s => { s.classList.add('scr'); if (s === all[0]) s.classList.add('scr-1'); if (s.matches(GROUP)) s.classList.add('scr-part'); });
    // strips: the neighbour gives up the height they need
    on.filter(s => s.matches('.scr-part')).forEach(p => { const i = all.indexOf(p), n = i === 1 ? all[0] : all[i + 1]; if (!n || !n.matches('.scr')) return; n.style.setProperty('--share', (parseFloat(n.style.getPropertyValue('--share')) || 0) + p.offsetHeight + 'px'); });
    // two sections on the same background: one 80px gap between them, so the second adds only what the first is short of
    const join = s => { if (s.matches('.sp-join')) s.style.setProperty('--join', Math.max(0, 80 - parseFloat(getComputedStyle(all[all.indexOf(s) - 1]).paddingBottom)) + 'px'); };
    on.forEach(s => {
      join(s); if (s.matches('.scr-part')) return;
      const room = () => (s.matches('.scr-1') ? innerHeight : innerHeight - 76) - (parseFloat(s.style.getPropertyValue('--share')) || 0);
      // short sections: the same 80px above and below everywhere, as far as the screen has room
      const h = s.offsetHeight; if (h <= room() + 1) { const pad = s.matches('.scr-1') ? 40 : parseFloat(getComputedStyle(s).paddingBottom); s.style.setProperty('--air', Math.max(0, Math.min(80 - pad, (room() - h) / 2)) + 'px'); return; }
      const parts = body(s); parts.forEach(e => e.classList.add('scr-z'));
      let lo = MIN, hi = 1; for (let i = 0; i < 6; i++) { const z = (lo + hi) / 2; parts.forEach(e => e.style.setProperty('--z', z)); if (s.offsetHeight <= room() + 1) lo = z; else hi = z; }
      parts.forEach(e => e.style.setProperty('--z', lo.toFixed(3)));
    });
  }
  // pictures and fonts that arrive late can change a height: measure again once or twice after a page opens
  const late = () => { const again = () => { const v = document.getElementById('view'); if (wide() && [...v.querySelectorAll(':scope > .scr:not(.scr-part)')].some(s => s.offsetHeight > innerHeight + 2 - (s.matches('.scr-1') ? 0 : 76) - (parseFloat(s.style.getPropertyValue('--share')) || 0))) ScrollTrigger.refresh(); }; [350, 1400].forEach(t => setTimeout(again, t)); };
  return { run, late };
})();