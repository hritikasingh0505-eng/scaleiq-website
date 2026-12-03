/* Resources (V2): Case Studies and Blogs, matching scaleiqglobal.com/case-studies.
   One page with two tabs (Case Studies | Blogs) that swap in place; the title, intro and breadcrumb follow the tab.
   Case-study cards alternate on their own between the summary and the details (Category, Sub-Category,
   Technologies Used, ROI) every ~4 s, each card on its own staggered clock — held while pointed at, paused off screen,
   and switched by hover/focus instead when reduced motion is on.
   Each case study has its own page: dark header (title, subtitle, Share, Print, photo), a sticky contents list that
   follows the reading position, Overview · The Core Business Problem · The Solution · The Business Impact, a quote,
   and a contact prompt. Content: window.SXCS (scripts/data/cases.js). */
const SXRES = (() => {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const ARW = '<svg class="rx-arw" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
  const D = () => window.SXCS || { cards: [], detail: {}, blogs: [], base: '' };
  const src = p => (/^(https?:|img\/)/.test(p) ? p : D().base + p);   // img/… = a local picture
  // a local photo stands in if a remote image cannot load
  const FALL = ['img/hero-plant.jpg', 'img/digital-plant.jpg', 'img/engineers.jpg', 'img/impact.jpg', 'img/refinery.jpg', 'img/oges.jpg'];
  const img = (p, i, alt, cls) => `<img${cls ? ` class="${cls}"` : ''} src="${esc(src(p))}" alt="${esc(alt || '')}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${FALL[i % FALL.length]}'">`;
  const TABS = {
    cases: { h: 'Case Studies', p: 'Case studies from live energy operations: the problem, what was built, and the results.', path: '/resources/case-studies', title: 'Case Studies | ScaleIQ' },
    blogs: { h: 'Blogs', p: 'Articles on AI, digital transformation and engineering in the energy industry.', path: '/resources/blogs', title: 'Blogs | ScaleIQ' }
  };
  const detRow = (label, items) => `<div class="rx-dl"><h4>${label}</h4>${items.length > 1 ? `<ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(items[0] || '')}</p>`}</div>`;
  // ---- Case-study filter taxonomy (Dec 2026) ----
  // Built the way energy companies think about their operations, not from each case study's own wording:
  //   Category     = where in the energy value chain the work sits
  //   Sub-Category = the use case, grouped under its category
  //   Industry     = the site's own industry names (Industries we serve)
  //   Technology   = technology families, mapped from each case study's tool list
  // The case data (cases.js) is untouched (the homepage reads its own categories); this layer maps each study once.
  // An option only shows when at least one case study uses it, so new case studies slot straight in.
  const TAX = {
    'ai-reservoir-modelling': ['Reservoir & Subsurface', 'Reservoir modelling'],
    'drilling-optimization-predictive-analytics': ['Drilling & Completions', 'Drilling optimization'],
    'completion-string-design-optimization': ['Drilling & Completions', 'Completion design'],
    'completion-tool-standardization-multi-well': ['Drilling & Completions', 'Completion design'],
    'completion-tool-inventory-intelligence': ['Drilling & Completions', 'Completion tool management'],
    'completion-tool-analytics-engineering': ['Drilling & Completions', 'Completion tool management'],
    'upstream-command-control-center': ['Production & Well Operations', 'Operations command centre'],
    'digitizing-well-intervention-opportunity-management': ['Production & Well Operations', 'Well intervention'],
    'well-intervention-planning-unit-utilization': ['Production & Well Operations', 'Well intervention'],
    'well-intervention-performance-analytics': ['Production & Well Operations', 'Well intervention'],
    'ai-powered-risk-detection-hseq': ['Health, Safety & Environment', 'Risk detection & prediction'],
    'predictive-safety-risk-analytics': ['Health, Safety & Environment', 'Risk detection & prediction'],
    'digitizing-safety-observations-computer-vision': ['Health, Safety & Environment', 'Safety reporting digitization'],
    'safety-card-digitization-oil-gas': ['Health, Safety & Environment', 'Safety reporting digitization'],
    'ai-driven-safety-intelligence-platform': ['Health, Safety & Environment', 'Safety intelligence'],
    'hvms-heavy-vehicle-management': ['Logistics & Fleet', 'Fleet management'],
    'udbhav-ai-innovation-ecosystem': ['Enterprise AI & Innovation', 'AI innovation programs'] };
  // value-chain order for categories (upstream to enterprise), so the list reads like the industry, not by count
  const CAT_ORDER = ['Reservoir & Subsurface', 'Drilling & Completions', 'Production & Well Operations', 'Health, Safety & Environment', 'Logistics & Fleet', 'Enterprise AI & Innovation'];
  // the client in each case study: HVMS is for an energy services company; the rest describe oil and gas operators
  const IND = { 'hvms-heavy-vehicle-management': 'Oil Service Companies' };
  const TECH = [
    ['AI & Machine Learning', /LLM|Machine Learning|Artificial Intelligence|AI Data|^AI \/|^AI &/i],
    ['Predictive Analytics', /Predictive/i],
    ['Computer Vision & OCR', /Computer Vision|Optical Character/i],
    ['Natural Language Processing', /\bNLP\b|Natural Language/i],
    ['Data Platforms & Integration', /Data Platform|Data Integration|Database|Inventory Platform/i],
    ['Dashboards & Operational Analytics', /Dashboard|Analytics Platform|Operational Analytics|Visuali[sz]ation|Monitoring|Analytics Engine|Safety Data Analytics/i],
    ['Workflow Automation & Rules', /Workflow|Rule Engine|Scheduling/i],
    ['Engineering Software', /Engineering Platform|Tool Intelligence|Tool Library|Search/i],
    ['IoT & Telematics', /IoT|Telematics/i]];
  const techFam = list => TECH.filter(([, re]) => (list || []).some(t => re.test(t))).map(([n]) => n);
  const tax = c => TAX[c.slug] || [c.cat, c.sub];
  const facets = c => ({ cat: [tax(c)[0]], sub: [tax(c)[1]], ind: [IND[c.slug] || 'Oil & Gas Companies'], tech: techFam(c.tech) });
  const FG = [['cat', 'Category'], ['sub', 'Sub-Category'], ['tech', 'Technology']];   // Industry dropped: only two values, so it added nothing
  const optRow = (v, n, x) => `<li${x ? ' class="rx-f-x"' : ''}><label><input type="checkbox" value="${esc(v)}"><span class="rx-f-box" aria-hidden="true"></span><span class="rx-f-lab">${esc(v)}</span><span class="rx-f-n">(${n})</span></label></li>`;
  const filterPanel = cards => { const all = cards.map(facets);
    const opts = k => { const m = new Map(); all.forEach(f => f[k].forEach(v => m.set(v, (m.get(v) || 0) + 1))); return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
    const catRank = v => { const i = CAT_ORDER.indexOf(v); return i < 0 ? 99 : i; };
    return `<aside class="rx-filt" aria-label="Filter case studies"><div class="rx-f-top"><b>Filters</b><button type="button" class="rx-f-clear" hidden>Clear all</button></div>
      ${FG.map(([k, h]) => { let o = opts(k), body;
        if (k === 'cat') o = o.sort((a, b) => catRank(a[0]) - catRank(b[0]));
        if (k === 'sub') {   // use cases grouped under their category, in value-chain order
          const byCat = new Map(); cards.forEach(c => { const [ct, sb] = tax(c); if (!byCat.has(ct)) byCat.set(ct, new Set()); byCat.get(ct).add(sb); });
          const n = Object.fromEntries(o);
          body = [...byCat.keys()].sort((a, b) => catRank(a) - catRank(b)).map(ct => `<li class="rx-f-h" aria-hidden="true" data-c="${esc(ct)}">${esc(ct)}</li>${[...byCat.get(ct)].map(sb => optRow(sb, n[sb], false).replace('<li', `<li data-c="${esc(ct)}"`)).join('')}`).join('');
          return `<fieldset class="rx-f-grp rx-f-grouped" data-k="${k}"><legend>${h}</legend><ul>${body}</ul></fieldset>`; }
        const many = o.length > 9;
        return `<fieldset class="rx-f-grp${many ? ' rx-f-many' : ''}" data-k="${k}"><legend>${h}</legend>
          <ul>${o.map(([v, n], j) => optRow(v, n, many && j >= 6)).join('')}</ul>
          ${many ? `<button type="button" class="rx-f-more" aria-expanded="false">+ ${o.length - 6} more</button>` : ''}</fieldset>`; }).join('')}</aside>`; };
  const card = (c, i) => `<a class="rx-card rv" href="#/resources/case-studies/${c.slug}" style="--i:${i}" data-f='${esc(JSON.stringify(facets(c))).replace(/'/g, '&#39;')}'>
      <div class="rx-img">${img(c.img, i, c.title)}</div>
      <h3>${esc(c.title)}</h3>
      <div class="rx-box"><div class="rx-sum"><p>${esc(c.summary)}</p></div>
        <div class="rx-det" aria-hidden="true">${detRow('Category', [tax(c)[0]])}${detRow('Sub-Category', [tax(c)[1]])}${detRow('Technologies Used', c.tech)}${detRow('ROI', c.roi)}</div></div>
      <div class="rx-foot"><span class="btn btn-lt rx-go">Read Full Case Study <span class="arrow"></span></span></div><i class="rx-rule" aria-hidden="true"></i></a>`;
  const blogRow = (b, x, i) => `<a class="rx-blog rv" href="#/resources/blogs/${b.slug}">
      <div class="rx-bimg">${img(x ? x.img : '', i + 2, '')}</div>
      <div class="rx-bcopy"><p class="rx-meta"><span>${esc(b.mins)}</span><i>·</i><span>${esc(b.date)}</span><i>·</i><span>${esc(b.author)}</span></p>
        <h3>${esc(b.title)}</h3><p class="rx-ex">${esc(x ? x.excerpt : b.sub)}</p><span class="btn btn-lt rx-go">Read Full Blog <span class="arrow"></span></span></div></a>`;
  function list(tab) {
    const T = TABS[tab], C = window.CONTENT || {}, S = D();
    const blogs = (C.blogs || []).map((b, i) => blogRow(b, S.blogs.find(x => x.slug === b.slug), i)).join('');
    const html = `<section class="rx-head" data-scene="none"><div class="wrap">
        <div class="rx-crumb rv" role="navigation" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">›</span><b class="rx-crumb-cur">${T.h}</b></div>
        ${typeof SXSCH !== 'undefined' ? `<div class="rx-sch" aria-hidden="false">${SXSCH.resources()}</div>` : ''}
        <h1 class="rx-h1 rv">${T.h}</h1><p class="rx-lead rv">${T.p}</p>
        <div class="rx-tabs rv"><div class="rx-tl" role="tablist" aria-label="Resources">
          <button type="button" role="tab" class="rx-tab${tab === 'cases' ? ' on' : ''}" aria-selected="${tab === 'cases'}" aria-controls="rx-p-cases" data-tab="cases">Case Studies</button>
          <button type="button" role="tab" class="rx-tab${tab === 'blogs' ? ' on' : ''}" aria-selected="${tab === 'blogs'}" aria-controls="rx-p-blogs" data-tab="blogs">Blogs</button></div>
          <div class="rx-fdd"${tab === 'cases' ? '' : ' hidden'}><button type="button" class="rx-fdd-btn" aria-expanded="false" aria-controls="rx-fdd-menu" aria-haspopup="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Filter <span class="rx-f-cnt"></span></button>
            <div class="rx-fdd-menu" id="rx-fdd-menu" hidden><div class="rx-fdd-nav" role="group" aria-label="Filter by">${FG.map(([k, h], i) => `<button type="button" class="rx-fdd-g${i === 0 ? ' on' : ''}" data-k="${k}" aria-pressed="${i === 0}">${h}<span class="rx-fdd-n"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`).join('')}</div>
            ${filterPanel(S.cards).replace('<aside class="rx-filt"', '<aside class="rx-filt rx-fdd-pane" id="rx-filt"')}</div></div></div></div></section>
      <section class="rx-body" data-scene="none"><div class="wrap">
        <div class="rx-panel" id="rx-p-cases" role="tabpanel"${tab === 'cases' ? '' : ' hidden'}>
          <div class="rx-cwrap rx-cwrap-1"><div class="rx-cmain"><div class="rx-fbar"><p class="rx-f-res" aria-live="polite">${S.cards.length} case studies</p><div class="rx-chips"></div></div>
          <h2 class="sr">All case studies</h2><div class="rx-grid">${S.cards.map(card).join('')}</div>
          <div class="rx-f-empty" hidden><p>No case study matches these filters.</p><button type="button" class="btn btn-line rx-f-clear2">Clear all filters</button></div></div>
          </div></div>
        <div class="rx-panel" id="rx-p-blogs" role="tabpanel"${tab === 'blogs' ? '' : ' hidden'}><h2 class="sr">All blogs</h2><div class="rx-blogs">${blogs}</div></div></div></section>`;
    return { title: T.title, html };
  }
  const paras = t => String(t || '').split('\n').map(s => s.trim()).filter(Boolean).map(s => `<p>${esc(s)}</p>`).join('');
  const SECS = [['overview', 'Overview'], ['problem', 'The Core Business Problem'], ['solution', 'The Solution'], ['impact', 'The Business Impact']];
  function detail(slug) {
    const d = D().detail[slug]; if (!d) return null;
    const i = D().cards.findIndex(c => c.slug === slug);
    const html = `<section class="rx-hero" data-scene="none"><div class="wrap rx-hero-in">
        <div class="rx-hero-copy"><div class="rx-crumb" role="navigation" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">›</span><a href="#/resources/case-studies">Case Studies</a><span aria-hidden="true">›</span><b>${esc(d.title)}</b></div>
          <p class="rx-kicker">Case Study</p><h1>${esc(d.title)}</h1><p class="rx-t2">${esc(d.title2)}</p><p class="rx-by">${esc(d.subtitle)}</p>
          <div class="rx-acts"><button type="button" class="rx-act" data-share><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg><span>Share</span></button>
            <button type="button" class="rx-act" data-print><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M7 17H4v-6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6h-3"/><path d="M7 14h10v7H7z"/></svg><span>Print</span></button></div></div>
        <div class="rx-hero-img">${img(d.heroImage, i < 0 ? 0 : i, d.title)}</div></div></section>
      <section class="rx-article" data-scene="none"><div class="wrap rx-art-in">
        <aside class="rx-toc" aria-label="On this page"><p>On this page</p>${SECS.map(([id, t], k) => `<a href="#/resources/case-studies/${slug}" data-to="rx-${id}"${k === 0 ? ' class="on"' : ''}>${t}</a>`).join('')}</aside>
        <div class="rx-prose">
          <div id="rx-overview" class="rx-sec"><h2>Overview</h2>${paras(d.description)}${d.secondaryText ? `<p>${esc(d.secondaryText)}</p>` : ''}</div>
          <div id="rx-problem" class="rx-sec"><h2>The Core Business Problem</h2>${paras(d.coreProblem)}<ul class="rx-ul">${[...new Set(d.problemBullets || [])].map(x => `<li>${esc(x)}</li>`).join('')}</ul>${d.extraText ? `<p class="rx-note">${esc(d.extraText)}</p>` : ''}</div>
          <div id="rx-solution" class="rx-sec"><h2>The Solution</h2>${paras(d.solutionIntro)}<div class="rx-groups">${(d.solutionGroups || []).map((g, k) => `<div class="rx-group"><span class="rx-gn">${String(k + 1).padStart(2, '0')}</span><div><h3>${esc(g.head)}</h3>${g.points.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>`).join('')}</div></div>
          <div id="rx-impact" class="rx-sec"><h2>The Business Impact</h2><ul class="rx-impact">${(d.businessImpact || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
            ${d.sidebarQuote ? `<blockquote class="rx-quote"><p>“${esc(d.sidebarQuote)}”</p></blockquote>` : ''}</div>
          <div class="rx-cta"><div><h3>Explore Similar Solutions for Your Organization</h3><p>Connect with us and get a detailed analysis of your digital transformation needs.</p></div><a class="btn btn-gold" href="#/contact">Visit Contact Page <span class="arrow"></span></a></div>
        </div></div></section>`;
    return { title: d.title + ' | ScaleIQ', html };
  }
  // ---------- behaviour ----------
  function init() {
    const off = [];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // tabs: swap in place, keep the address in step without re-rendering the page
    const tabs = [...document.querySelectorAll('.rx-tab')];
    const swap = key => {
      const T = TABS[key]; if (!T) return;
      { const f = document.querySelector('.rx-fdd'); if (f) f.hidden = key !== 'cases'; }
      tabs.forEach(b => { const on = b.dataset.tab === key; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      document.querySelectorAll('.rx-panel').forEach(p => { const on = p.id === 'rx-p-' + key; if (on) { p.hidden = false; p.classList.remove('rx-in'); void p.offsetWidth; p.classList.add('rx-in'); p.querySelectorAll('.rv').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; e.style.filter = 'none'; }); } else p.hidden = true; });
      const h1 = document.querySelector('.rx-h1'), lead = document.querySelector('.rx-lead'), cur = document.querySelector('.rx-crumb-cur');
      if (h1) h1.innerHTML = T.h; if (lead) lead.innerHTML = T.p; if (cur) cur.innerHTML = T.h;
      SXSEO.apply(T.path, T.title);
      if (location.hash !== '#' + T.path) { history.replaceState(null, '', '#' + T.path); window.__rxPath = T.path; }
      if (window.ScrollTrigger && ScrollTrigger.refresh) ScrollTrigger.refresh();
    };
    tabs.forEach((b, i) => { b.addEventListener('click', () => swap(b.dataset.tab));
      b.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + 1) % tabs.length]; n.focus(); swap(n.dataset.tab); } }); });
    // case-study filters (Myntra-style): OR inside a group, AND across groups; counts show what each tick would give
    const fp = document.querySelector('.rx-filt');
    if (fp) {
      const items = [...document.querySelectorAll('.rx-card')].map(c => ({ c, f: JSON.parse(c.dataset.f) }));
      const grps = [...fp.querySelectorAll('.rx-f-grp')], sel = {}; grps.forEach(g => sel[g.dataset.k] = new Set());
      const chips = document.querySelector('.rx-chips'), res = document.querySelector('.rx-f-res'), empty = document.querySelector('.rx-f-empty');
      const clr = fp.querySelector('.rx-f-clear'), cnt = document.querySelector('.rx-f-cnt'), opener = document.querySelector('.rx-fdd-btn');
      const hit = (f, skip) => Object.keys(sel).every(k => k === skip || !sel[k].size || f[k].some(v => sel[k].has(v)));
      const gbs2 = () => [...document.querySelectorAll('.rx-fdd-g')];
      const LAB = { cat: 'Category', sub: 'Sub-Category', ind: 'Industry', tech: 'Technology' };
      const render = () => {
        let shown = 0; items.forEach(it => { const ok = hit(it.f); it.c.hidden = !ok; if (ok) shown++;
          // a matching card is always visible: its scroll fade-in was planned for the old layout and may never fire after the grid reflows
          if (ok) { if (window.gsap) gsap.killTweensOf(it.c); it.c.style.opacity = 1; it.c.style.transform = 'none'; it.c.style.filter = 'none'; } });
        if (window.ScrollTrigger && ScrollTrigger.refresh) requestAnimationFrame(() => ScrollTrigger.refresh());
        grps.forEach(g => { const k = g.dataset.k; g.querySelectorAll('input[type=checkbox]').forEach(b => {
          const n = items.filter(it => hit(it.f, k) && it.f[k].includes(b.value)).length;
          b.closest('label').querySelector('.rx-f-n').textContent = `(${n})`; b.closest('li').classList.toggle('rx-f-zero', !n && !b.checked); }); });
        // Sub-Category follows Category: once categories are chosen, only their use cases are listed
        fp.querySelectorAll('.rx-f-grouped li[data-c]').forEach(li => { const b = li.querySelector('input');
          li.hidden = sel.cat.size > 0 && !sel.cat.has(li.dataset.c) && !(b && b.checked); });
        const on = Object.entries(sel).flatMap(([k, set]) => [...set].map(v => [k, v]));
        chips.innerHTML = on.map(([k, v]) => `<button type="button" class="rx-chip" data-k="${k}" data-v="${esc(v)}" aria-label="Remove filter ${esc(LAB[k])}: ${esc(v)}">${esc(v)}<span aria-hidden="true">×</span></button>`).join('');
        gbs2().forEach(b => { const n = sel[b.dataset.k].size; b.querySelector('.rx-fdd-n').textContent = n ? n : ''; });
        res.textContent = `${shown} case ${shown === 1 ? 'study' : 'studies'}`; empty.hidden = shown > 0; clr.hidden = !on.length; cnt.textContent = on.length ? `(${on.length})` : '';
      };
      const clearAll = () => { Object.values(sel).forEach(x => x.clear()); fp.querySelectorAll('input[type=checkbox]').forEach(b => b.checked = false); render(); };
      fp.addEventListener('change', e => { const b = e.target; if (b.type !== 'checkbox') return; const k = b.closest('.rx-f-grp').dataset.k; b.checked ? sel[k].add(b.value) : sel[k].delete(b.value); render(); });
      chips.addEventListener('click', e => { const ch = e.target.closest('.rx-chip'); if (!ch) return; sel[ch.dataset.k].delete(ch.dataset.v);
        const b = [...fp.querySelectorAll(`.rx-f-grp[data-k="${ch.dataset.k}"] input[type=checkbox]`)].find(x => x.value === ch.dataset.v); if (b) b.checked = false; render(); });
      clr.addEventListener('click', clearAll); document.querySelector('.rx-f-clear2').addEventListener('click', clearAll);
      fp.querySelectorAll('.rx-f-more').forEach(m => m.addEventListener('click', () => { const g = m.closest('.rx-f-grp'), o = g.classList.toggle('rx-f-open-all'); m.setAttribute('aria-expanded', o); m.textContent = o ? 'Show less' : `+ ${g.querySelectorAll('.rx-f-x').length} more`; }));
      fp.querySelectorAll('.rx-f-search input').forEach(q => q.addEventListener('input', () => { const g = q.closest('.rx-f-grp'), t = q.value.trim().toLowerCase();
        g.classList.toggle('rx-f-searching', !!t); g.querySelectorAll('li').forEach(li => { li.classList.toggle('rx-f-miss', !!t && !li.textContent.toLowerCase().includes(t)); }); }));
      // dropdown: Filter button opens the group list; choosing a group shows its options beside it
      const dd = document.querySelector('.rx-fdd'), menu = document.getElementById('rx-fdd-menu'), gbs = [...menu.querySelectorAll('.rx-fdd-g')];
      const pick = k => { gbs.forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); grps.forEach(g => g.classList.toggle('rx-f-cur', g.dataset.k === k)); };
      const openM = o => { menu.hidden = !o; opener.setAttribute('aria-expanded', o); dd.classList.toggle('open', o); };
      opener.addEventListener('click', e => { e.stopPropagation(); openM(menu.hidden); });
      gbs.forEach(b => { b.addEventListener('click', () => pick(b.dataset.k)); b.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) pick(b.dataset.k); }); });
      document.addEventListener('click', e => { if (!menu.hidden && !dd.contains(e.target)) openM(false); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { openM(false); opener.focus(); } });
      pick(gbs[0].dataset.k);
      render();
    }
    // case-study cards: summary ⇄ details on each card's own clock
    const cards = [...document.querySelectorAll('.rx-card')];
    const st = cards.map(() => ({ det: false, t: 0, held: false, vis: false }));
    const set = (k, det) => { const c = cards[k]; st[k].det = det; c.classList.toggle('det', det);
      c.querySelector('.rx-sum').setAttribute('aria-hidden', det); c.querySelector('.rx-det').setAttribute('aria-hidden', !det); };
    const arm = (k, first) => { clearTimeout(st[k].t); if (reduce || st[k].held || !st[k].vis || document.hidden) return;
      st[k].t = setTimeout(() => { set(k, !st[k].det); arm(k); }, first ? 600 + ((k * 977) % 3000) : 3600 + ((k * 433) % 1000)); };
    cards.forEach((c, k) => {
      const hold = () => { st[k].held = true; clearTimeout(st[k].t); if (reduce) set(k, true); };
      const go = () => { st[k].held = false; if (reduce) set(k, false); else arm(k); };
      c.addEventListener('pointerenter', hold); c.addEventListener('pointerleave', go); c.addEventListener('focus', hold); c.addEventListener('blur', go);
    });
    const io = 'IntersectionObserver' in window && cards.length ? new IntersectionObserver(es => es.forEach(e => { const k = cards.indexOf(e.target); st[k].vis = e.isIntersecting; if (e.isIntersecting) { if (!st[k].t) arm(k, true); } else { clearTimeout(st[k].t); st[k].t = 0; } }), { threshold: .25 }) : null;
    if (io) cards.forEach(c => io.observe(c)); else cards.forEach((c, k) => { st[k].vis = true; arm(k, true); });
    const onVis = () => cards.forEach((c, k) => { clearTimeout(st[k].t); st[k].t = 0; if (!document.hidden) arm(k); });
    document.addEventListener('visibilitychange', onVis);
    off.push(() => { if (io) io.disconnect(); st.forEach(s => clearTimeout(s.t)); document.removeEventListener('visibilitychange', onVis); });
    // case-study page: contents list follows the reading position; Share and Print
    const toc = [...document.querySelectorAll('.rx-toc a')], secs = toc.map(a => document.getElementById(a.dataset.to));
    toc.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.dataset.to); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 110, behavior: reduce ? 'auto' : 'smooth' }); }));
    if (toc.length) {
      let tk = false; const spy = () => { tk = false; const line = innerHeight * .35; let cur = 0; secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top <= line) cur = k; }); toc.forEach((a, k) => a.classList.toggle('on', k === cur)); };
      const onS = () => { if (!tk) { tk = true; requestAnimationFrame(spy); } }; addEventListener('scroll', onS, { passive: true }); spy();
      off.push(() => removeEventListener('scroll', onS));
    }
    const sh = document.querySelector('[data-share]');
    if (sh) sh.addEventListener('click', async () => { const url = location.href, t = document.title, lab = sh.querySelector('span');
      try { if (navigator.share) { await navigator.share({ title: t, url }); return; } await navigator.clipboard.writeText(url); lab.textContent = 'Link copied'; } catch (e) { lab.textContent = 'Copy the address bar link'; }
      setTimeout(() => { lab.textContent = 'Share'; }, 2200); });
    const pr = document.querySelector('[data-print]'); if (pr) pr.addEventListener('click', () => window.print());
    // light menu text while the menu bar sits over the dark case-study header
    if (document.querySelector('.rx-hero')) { document.body.classList.add('sx-dark-top'); off.push(() => document.body.classList.remove('sx-dark-top')); }
    return () => off.forEach(f => f());
  }
  // the case-study category for a slug (Contact Us brief builder shows related work by problem area)
  const catOf = slug => (TAX[slug] || [])[0];
  return { list, detail, init, catOf };
})();
