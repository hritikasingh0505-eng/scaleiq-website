/* Cookie choice: a small banner with Accept and Reject. The choice is kept in the browser (localStorage) so it shows once.
   Non-essential scripts (analytics, marketing) must be listed in OPTIONAL: they load only after "Accept".
   There are none today. The Three.js, GSAP and font files are essential: the pages need them to work. */
window.SXCONSENT = (() => {
  const KEY = 'scaleiq-cookie-choice';
  const OPTIONAL = [];   // e.g. 'https://example.com/analytics.js'
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: the choice lasts for this visit */ } };
  let loaded = false;
  const loadOptional = () => { if (loaded) return; loaded = true; OPTIONAL.forEach(src => { const s = document.createElement('script'); s.src = src; s.async = true; document.head.appendChild(s); }); };
  const close = () => { const b = document.getElementById('cookies'); if (b) b.remove(); };
  const choose = v => { const before = read(); save(v); close(); if (v === 'accepted') loadOptional(); else if (before === 'accepted' && loaded && OPTIONAL.length) location.reload(); };
  function open() {
    close();
    const b = document.createElement('section'); b.id = 'cookies'; b.setAttribute('aria-label', 'Cookie choice');
    b.innerHTML = '<p>With your consent, we may use cookies to understand how this site is used. Read our <a href="#/privacy">Privacy Policy</a>.</p><div class="ck-btns"><button type="button" class="ck-btn" data-ck="rejected">Reject</button><button type="button" class="ck-btn" data-ck="accepted">Accept</button></div>';
    b.addEventListener('click', e => { const t = e.target.closest('[data-ck]'); if (t) choose(t.dataset.ck); });
    document.body.appendChild(b);
  }
  // "Change cookie choice" on the Privacy Policy page
  document.addEventListener('click', e => { if (e.target.closest('[data-cookie-choice]')) open(); });
  const c = read();
  if (c === 'accepted') loadOptional(); else if (c !== 'rejected') open();
  return { open };
})();
