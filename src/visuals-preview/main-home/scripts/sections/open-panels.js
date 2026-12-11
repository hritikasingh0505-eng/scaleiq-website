/* Opening panels: a row of tall panels, one open at a time. Used for the topics on Application Development & Management.
   The open panel changes every 4 seconds and stays still while the mouse or keyboard focus is on it. Styles: redesign.css under .op */
(() => {
const EVERY = 4000, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width:981px)');
// one icon per topic, in page order
const ICONS = [
  '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  '<path d="M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4M4 13a8.1 8.1 0 0 0 15.5 2M20 19v-4h-4"/>',
  '<path d="M4 20h16M5.5 20v-7h3v7M10.5 20V5h3v15M15.5 20V9h3v11"/>',
  '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 5.6h2M12 17.6v.01"/>',
  '<path d="M9 8.5V4M15 8.5V4M6.5 8.5h11v3.5a5.5 5.5 0 0 1-11 0ZM12 17.5V21"/>',
  '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><path d="M10 10h4v4h-4ZM3.5 10h3M3.5 14h3M17.5 10h3M17.5 14h3M10 3.5v3M14 3.5v3M10 17.5v3M14 17.5v3"/>'];
const svg = i => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[i % ICONS.length]}</svg>`;
const html = (tabs, E) => `<div class="op rv" style="--n:${tabs.length}"><div class="op-row">${tabs.map((t, i) => `<div class="op-i${i ? '' : ' on'}"><button type="button" class="op-b" id="op-b${i}" aria-expanded="${!i}" aria-controls="op-p${i}">${svg(i)}<span>${E(t.t)}</span></button>
  <div class="op-p" id="op-p${i}" role="region" aria-labelledby="op-b${i}"><h3>${E(t.title)}</h3><p>${E(t.d)}</p><div class="op-l">Typical use cases</div><ul>${t.b.map(b => `<li>${E(b)}</li>`).join('')}</ul></div></div>`).join('')}</div></div>`;
function mount(root) { const w = (root || document).querySelector('.op,.svx[data-auto]'); if (!w) return; const it = [...w.querySelectorAll('.op-i,.svx-i')], bs = it.map(x => x.firstElementChild); let cur = 0, left = EVERY, over = false, seen = false;
  const open = i => { cur = i; left = EVERY; it.forEach((x, k) => { x.classList.toggle('on', k === i); bs[k].setAttribute('aria-expanded', k === i); }); w.style.setProperty('--a', (it[i].dataset.a || 0) + 'deg'); };
  w.style.setProperty('--a', (it[0].dataset.a || 0) + 'deg');
  bs.forEach((b, i) => { b.addEventListener('click', () => { open(i); if (!wide.matches) { const r = it[i].getBoundingClientRect(); if (r.top < 90) scrollBy({ top: r.top - 100, behavior: calm ? 'auto' : 'smooth' }); } });
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (i + d + it.length) % it.length; open(k); bs[k].focus(); }); });
  w.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') over = true; }); w.addEventListener('pointerleave', () => { over = false; left = EVERY; });
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; left = EVERY; }, { threshold: .3 }).observe(w);
  let last = performance.now(); const timer = setInterval(() => { const now = performance.now(), dt = Math.min(250, now - last); last = now; if (!w.isConnected) return clearInterval(timer);
    // on phones the panels are stacked, so changing by itself would move the page under the reader
    if (calm || over || !seen || document.hidden || !wide.matches || w.querySelector(':focus-visible')) return; left -= dt; if (left <= 0) open((cur + 1) % it.length); }, 100); }
window.OPENPANELS = { html, mount };
})();