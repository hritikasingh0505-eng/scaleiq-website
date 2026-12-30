/* ScaleIQ — multi-page site (hash router). All page copy comes from content.js (scraped from scaleiqglobal.com + scaleiqglobal.ogesone.com). */
(function () {
'use strict';
const C = window.CONTENT;
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth < 980;
const E = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const A = '<span class="arrow"></span>';
const lines = (arr, g = true) => arr.map((l, i) => `<span class="ln">${g && i === arr.length - 1 ? `<em class="gold-t">${E(l)}</em>` : E(l)}</span>`).join(' ');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad = n => String(n).padStart(2, '0');

/* ---------- site map ---------- */
const SERVE = ['oil-gas', 'gccs', 'energy', 'renewables', 'energy-isvs', 'oil-service'];
const SERVE_N = { 'oil-gas': 'Oil & Gas Companies', 'gccs': 'GCCs', 'energy': 'Energy Companies', 'renewables': 'Renewables & Utilities', 'energy-isvs': 'Energy ISVs', 'oil-service': 'Oil Service Companies' };
const SVC = ['application-development-management', 'ai-enablement', 'staff-augmentation', 'product-eng', 'professional-services', 'technical-consulting'];
const SVC_N = { 'application-development-management': 'Application Development & Management', 'ai-enablement': 'AI Enablement', 'staff-augmentation': 'Staff Augmentation', 'product-eng': 'Product Engineering', 'professional-services': 'Professional Services', 'technical-consulting': 'Technical Consulting' };
const PROD = ['ogesone', 'wipa', 'hvms', 'udbhav'];
const PROD_N = { ogesone: 'OgesOne', wipa: 'WIPA', hvms: 'HVMS', udbhav: 'AI-Dynamis' };
const DEG = { 'serve/oil-gas': 0, 'serve/oil-service': 20, 'serve/energy': 72, 'serve/renewables': 144, 'serve/gccs': 36, 'serve/energy-isvs': 36,
  'products/ogesone': 0, 'products/wipa': 0, 'products/hvms': 36, 'products/udbhav': 36, 'about/model': 36, 'about/companies': 0 };
const MENU = [
  { l: 'About', href: '/about/overview' },
  { l: 'People & Culture', href: '/about/leadership', items: [['Leadership', '/about/leadership'], ['Join Us', '/about/join-us']] },
  { l: 'Portfolio', href: '/about/companies', items: [['Our Companies', '/about/companies'], ['Impact & Growth', '/about/impact']] },
  { l: 'Our Work', href: '/serve', items: [['Whom We Serve', '/serve', null, { h: 'Industries we serve', items: SERVE.map(k => [SERVE_N[k], '/serve', k]) }], ['Our Services', '/services', null, { h: 'Services we offer', items: SVC.map(k => [SVC_N[k], '/services', k]) }]] },
  { l: 'Resources', href: '/resources/case-studies', items: [['Case Studies', '/resources/case-studies'], ['Blogs', '/resources/blogs']] },
  { l: 'Contact', href: '/contact', items: [['Contact Us', '/contact'], ['For Founders', '/contact/founders'], ['For Investors', '/contact/investors'], ['For Partners', '/contact/partners']] }
];

/* ---------- animated sector icons ---------- */
const ic = i => `<svg viewBox="0 0 48 48" fill="none" stroke="#D8B25A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${i}</svg>`;
const ICON = {
  oil: ic('<path d="M6 41h36M20 41l4-21 4 21"/><g class="i-nod" style="transform-origin:24px 18px"><path d="M9 17h28M9 17v7"/><rect x="33" y="17" width="5" height="7"/></g><path d="M10 24v17"/>'),
  thermal: ic('<path d="M12 43c3-7 3-15 1-25h22c-2 10-2 18 1 25z"/><g class="i-steam"><path d="M20 13c-3-3 3-4 0-8M28 13c-3-3 3-4 0-8"/></g>'),
  wind: ic('<path d="M24 26v17M19 43h10"/><g class="i-spin" style="transform-origin:24px 22px"><path d="M24 22V5M24 22l14.7 8.5M24 22 9.3 30.5"/></g><circle cx="24" cy="22" r="2.2"/>'),
  grid: ic('<path d="M24 5 14 43M24 5l10 38M18 22h12M16 31h16M9 13h30"/><path class="i-bolt" d="M26 14l-5 9h5l-3 8 8-11h-5z" fill="#D8B25A" stroke="none"/>'),
  chip: ic('<rect x="13" y="13" width="22" height="22" rx="3"/><rect x="19" y="19" width="10" height="10" rx="1.5" class="i-bolt" fill="#D8B25A" stroke="none"/><path d="M18 7v6M24 7v6M30 7v6M18 35v6M24 35v6M30 35v6M7 18h6M7 24h6M7 30h6M35 18h6M35 24h6M35 30h6"/>'),
  building: ic('<path d="M8 42V18l14-8v32M22 42V24l18 6v12M6 42h38"/><path d="M13 22h4M13 28h4M13 34h4M28 32h4M28 37h4" class="i-bolt"/>')
};

/* ---------- shared fragments ---------- */
const sec = (inner, o = {}) => `<section class="${o.cls || ''}" data-scene="${o.scene || 'page'}"${o.id ? ` id="${o.id}"` : ''}>${inner}</section>`;
let CASES = [];
const caseBtn = (c, label, cls = 'btn btn-lt') => { CASES.push(c); return `<button class="${cls}" data-case="${CASES.length - 1}">${E(label)} ${A}</button>`; };
// breadcrumb: [name, link]; the last part is the page itself. navigate() moves it into #crumbs, so it sits in the same place on every page
const PARENT = { About: '/about/overview', 'People & Culture': '/about/leadership', Portfolio: '/about/companies', 'Our Work': '/serve', Resources: '/resources/case-studies' };
const crumb = window.SXCRUMB = items => `<div class="crumb">${items.map(([n, to], i) => i < items.length - 1 ? `<a href="#${to || PARENT[n]}">${E(n)}</a><i aria-hidden="true"></i>` : `<b aria-current="page">${E(n)}</b>`).join('')}</div>`;
// low-poly isometric diorama for this page (sections/diorama.js); every page except Home
// Contact pages use the supplied isometric graphics; the ScaleIQ sign on the building is live text in Orbitron
// (l/b = sign's left and baseline as % of the picture, w = sign width %, a = slope of the facade in degrees)
const HDIO = {
  contact: { ar: 985 / 740, alt: 'Isometric illustration of the ScaleIQ office with energy assets around it', sign: { l: 46.9, b: 40.3, w: 8.9, a: -25, dark: 1 } },
  investors: { ar: 990 / 730, alt: 'Isometric illustration of the ScaleIQ tower beside energy assets and a rising chart', sign: { l: 68.8, b: 17.8, w: 6.9, a: -18 } },
  'portfolio-companies': { ar: 1072 / 765, alt: 'Isometric illustration of the ScaleIQ hub connected to four portfolio companies', sign: { l: 46.3, b: 39.4, w: 9.8, a: -24.7, dark: 1 } },
  partners: { ar: 1015 / 750, alt: 'Isometric illustration of two offices joined by a bridge beside energy assets' } };
const heroDio = k => { const d = HDIO[k]; if (!d) return '';
  const g = d.sign ? `<span class="hd-sign${d.sign.dark ? ' dk' : ''}" style="left:${d.sign.l}%;bottom:${100 - d.sign.b}%;--w:${d.sign.w};--a:${d.sign.a}deg" aria-hidden="true">Scale<b>IQ</b></span>` : '';
  return `<div class="hd" data-hd><div class="hd-in" style="aspect-ratio:${d.ar.toFixed(4)}"><img src="img/contact/${k}.jpg" alt="${E(d.alt)}" loading="eager">${g}</div></div>`; };
const dioOr = p => { const k = window.DIORAMA && DIORAMA.forPath(p); if (!k) return ''; return DIORAMA.svg(k, 'Low-poly isometric diorama illustrating this page'); };
const phero = o => sec(`<div class="wrap ph-grid"><div class="ph-copy">${crumb(o.crumb)}<h1 class="rv">${o.titleHtml || lines(o.title)}</h1>${(o.leads || []).map(p => `<p class="lead rv">${E(p)}</p>`).join('')}${o.btns ? `<div class="phero-btns rv">${o.btns}</div>` : ''}</div>${o.viz === false ? '' : `<div class="ph-viz rv">${o.viz || dioOr(VIZ_PATH) || wireBox(modelFor(VIZ_PATH))}</div>`}</div>`, { cls: 'phero' + (o.compact ? ' compact' : '') + (o.cls ? ' ' + o.cls : ''), scene: 'phero' });
const chips = (arr, dark) => sec(`<div class="wrap"><div class="chips rv">${arr.map(x => `<span class="chip">${E(x)}</span>`).join('')}</div></div>`, { cls: 'band' + (dark ? ' dark' : ''), scene: dark ? 'none' : 'page' });
const cardsGrid = (arr, o = {}) => `<div class="cards sm">${arr.map((c, i) => `<div class="tilt rv"><article class="card${(o.navy !== false && i % 4 === 1) ? ' navy' : ''}"><span class="num">${pad(i + 1)}</span><h3>${E(c.t)}</h3><p>${E(c.d)}</p></article></div>`).join('')}</div>`;
const secHead = (h, extra = '') => `<div class="sec-head"><div><h2 class="rv">${h}</h2></div>${extra}</div>`;
const cta = () => '';
// the closing section (answers the hero: Investing today, building for tomorrow) — the same on every page; added once per page in navigate()
const rethink = () => sec(`<div class="wrap rt-in"><h2>The future,<br>built together</h2><div class="rt-side"><p class="lead">Founders ready for their next stage can talk to us about joining. Energy companies with a hard problem can tell us what they need.</p><div class="rt-btns"><a class="btn btn-line" href="#/contact/founders">Talk to us about joining ${A}</a><a class="btn btn-lt" href="#/contact">Bring us a problem ${A}</a></div></div></div>`, { cls: 'rethink', scene: 'page', id: 'rethink' });
// Previous / Next at the end of a page. The list has a first and a last page: there, the link that would go round again is faded and cannot be clicked.
const pager = (list, names, base, key) => {
  const i = list.indexOf(key), p = list[i - 1], n = list[i + 1];
  const prev = p ? `<a href="#${base}/${p}"><span><small>Previous</small>${E(names[p])}</span></a>` : '<a class="pg-off" role="link" aria-disabled="true"><span><small>Previous</small></span></a>';
  const next = n ? `<a class="r" href="#${base}/${n}"><span><small>Next</small>${E(names[n])}</span> ${A}</a>` : `<a class="r pg-off" role="link" aria-disabled="true"><span><small>Next</small></span> ${A}</a>`;
  return sec(`<div class="wrap"><div class="pager rv">${prev}${next}</div></div>`, { cls: 'pg', scene: 'page' });
};
const quote = (q, by, dark) => sec(`<div class="wrap"><div class="quote rv"><blockquote>${E(q)}</blockquote><cite>${E(by)}</cite></div></div>`, { cls: dark ? 'dark' : '', scene: dark ? 'none' : 'page' });
const METRICS = [
  ['Upstream Command', [['40', '%', 'faster executive decision-making cycle'], ['25', '%', 'reduction in unplanned downtime'], ['50', '+', 'geographically dispersed fields unified']]],
  ['AI-Based Reservoir', [['6→3', '', 'weeks to days reservoir modeling turnaround'], ['95', '%', 'production forecast accuracy']]],
  ['HVMS', [['30', '%', 'reduction in operating cost per kilometer'], ['35', '%', 'increase in asset utilization']]]
];
const metricsFor = t => { const m = METRICS.find(x => t.startsWith(x[0])); return m ? m[1] : []; };
const metricHtml = (m, sm) => `<div class="metric${sm ? ' sm' : ''} rv"><strong>${/^\d+$/.test(m[0]) ? `<span class="cnt" data-to="${m[0]}">0</span>` : E(m[0])}${E(m[1])}</strong><span>${E(m[2])}</span></div>`;
const caseCallout = (cs, id) => {
  const ms = metricsFor(cs.title);
  return sec(`<div class="wrap"><div class="tilt flip lead-card case-card rv"><article class="card" tabindex="0"><span class="glowbg" aria-hidden="true"></span><div class="case-grid"><div><h2>${E(cs.title)}</h2><p class="lead case-text">${E(cs.text)}</p>${caseBtn({ cat: 'Case study', title: cs.title, text: cs.text, meta: {} }, 'Read the full case study')}</div>${ms.length ? `<div class="big">${ms.map(m => metricHtml(m).replace(' rv"', '"')).join('')}</div>` : ''}</div></article></div></div>`, { cls: 'case', scene: 'page', id });
};

/* ---------- AI pinned section (design element, content from AI Enablement) ---------- */
const aiPin = o => sec(`<div class="ai-pin"><div class="wrap ai-grid"><div>
  <h2 class="rv">${o.h}</h2><p class="lead rv">${E(o.lead)}</p>
  <div class="gauge rv"><svg viewBox="0 0 200 200"><defs><linearGradient id="gg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#0A1726"/><stop offset=".6" stop-color="#D8B25A"/><stop offset="1" stop-color="#D8B25A"/></linearGradient></defs><circle class="trk" cx="100" cy="100" r="90"/><circle class="val" id="gval" cx="100" cy="100" r="90"/></svg><div class="gauge-c"><strong id="gnum">01</strong><small>of ${pad(o.cards.length)}</small></div></div>
  ${o.btn || ''}</div>
  <div class="pillars" id="pillars">${o.cards.map((c, i) => `<div class="pil"><i><svg viewBox="0 0 24 24">${PIL_ICONS[i % PIL_ICONS.length]}</svg></i><div><h4>${E(c.t)}</h4><p>${E(c.d)}</p></div><em>${pad(i + 1)}</em></div>`).join('')}</div>
</div></div>`, { cls: 'ai', scene: 'core', id: 'aipin' });
const PIL_ICONS = ['<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>', '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 21h16"/>', '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>', '<path d="M12 3v18M3 12h18M6 6l12 12M18 6 6 18"/>'];


/* ---------- digital engineering motion sections (added) ---------- */
const TWIN_NODES = [
  { id: 'well', x: 90, y: 228, name: 'Wellhead', desc: 'Pressure and temperature sensors stream every second from the wellhead.', m: [['Tubing pressure', 182, ' bar', 3], ['Temperature', 74, ' °C', 1]] },
  { id: 'sep', x: 265, y: 238, name: 'Separator', desc: 'Oil, gas and water split here; level sensors keep it in balance.', m: [['Liquid level', 62, ' %', 2], ['Gas out', 4.8, ' MMscf/d', .2]] },
  { id: 'comp', x: 450, y: 216, name: 'Compressor', desc: 'Vibration and bearing temperature tell the AI how healthy this machine is.', m: [['Vibration', 2.4, ' mm/s', .3], ['Bearing temp', 68, ' °C', 1.5]] },
  { id: 'pipe', x: 585, y: 264, name: 'Pipeline', desc: 'Flow and pressure along the line, watched for leaks and losses.', m: [['Flow', 12480, ' bbl/d', 140], ['Line pressure', 64, ' bar', 1.2]] },
  { id: 'proc', x: 707, y: 176, name: 'Processing', desc: 'Throughput and energy use at the processing units.', m: [['Throughput', 96, ' %', 1.5], ['Energy use', 41, ' MWh', 1]] }
];
const TWIN_MSGS = [
  ['comp', 'Compressor C-2: vibration trending above baseline. Inspection advised before failure risk rises.'],
  ['pipe', 'Pipeline segment 4: flow balance normal. No loss detected in the last 24 hours.'],
  ['sep', 'Separator V-1: level steady. Setpoint optimization could lift gas recovery.'],
  ['well', 'Wellhead W-7: pressure stable. Production forecast on track.'],
  ['proc', 'Processing: energy use per barrel down versus last week.']
];
function twinSec() {
  let grid = '';
  for (let x = 0; x <= 1000; x += 40) grid += `M${x} 0V440`;
  for (let y = 0; y <= 440; y += 40) grid += `M0 ${y}H1000`;
  const nodes = TWIN_NODES.map(n => `<g class="node${n.id === 'comp' ? ' sel' : ''}" data-node="${n.id}" tabindex="0" role="button" aria-label="Show ${E(n.name)} readings"><circle class="halo" cx="${n.x}" cy="${n.y}" r="7"/><circle class="core" cx="${n.x}" cy="${n.y}" r="7"/></g>`).join('');
  const kpis = [['Throughput', 'k1', ' bbl/d'], ['Line pressure', 'k2', ' bar'], ['Vibration C-2', 'k3', ' mm/s'], ['Asset health', 'k4', ' %']]
    .map(k => `<div class="kpi"><small>${k[0]}</small><b><span id="${k[1]}">–</span><u>${k[2].trim()}</u></b><svg class="spark" viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true"><path id="${k[1]}s" d=""/></svg></div>`).join('');
  return sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">See your operation as a <em class="gold-t">living digital twin.</em></h2></div><div><p class="lead rv">Every asset streams data. Our AI watches it all at once, spots risk early and tells your engineers what to do next. Select any sensor to see its readings.</p><p class="eng-note rv">Illustrative visual · simulated data</p></div></div>
  <div class="twin rv" id="twin">
    <div class="twin-top"><span class="live"><i></i>Live asset network</span><span class="clock" id="twclock">--:--:--</span></div>
    <svg class="twin-svg" viewBox="0 0 1000 440" role="img" aria-label="Digital twin of an oil and gas facility: wellhead, separator, compressor, pipeline and processing units feed data to an AI core, which informs the control room">
      <path class="bp" d="${grid}"/>
      <line class="scan" x1="10" y1="0" x2="10" y2="440"/>
      <path class="pipe" d="M90 300 V264 H200 M330 264 H410 M490 264 H672"/>
      <path class="flow" d="M90 300 V264 H200"/><path class="flow" d="M330 264 H410"/><path class="flow" d="M490 264 H672"/>
      <path class="flow data" d="M90 228 C120 150 380 110 470 98"/><path class="flow data" d="M265 238 C280 170 420 120 482 104"/><path class="flow data" d="M450 216 V122"/>
      <path class="flow data" d="M585 264 C600 180 540 130 520 108"/><path class="flow data" d="M707 176 C700 130 590 104 530 98"/><path class="flow data" d="M530 90 C700 70 860 110 890 196"/>
      <g><path class="eq" d="M78 330 H102 V300 H78 Z"/><path class="eqf" d="M90 300 V200 M72 240 H108 M72 214 H108"/><rect class="eq" x="80" y="190" width="20" height="12" rx="2"/></g>
      <rect class="eq" x="200" y="234" width="130" height="60" rx="30"/><path class="eqf" d="M225 294 V320 M305 294 V320 M215 320 H315"/>
      <circle class="eq" cx="450" cy="264" r="40"/><g class="fan" id="fan"><path class="eqf" d="M450 264 L450 232 M450 264 L478 280 M450 264 L422 280"/><circle cx="450" cy="264" r="5" fill="#D8B25A"/></g>
      <path class="eqf" d="M560 254 V274 M610 254 V274"/>
      <rect class="eq" x="672" y="160" width="32" height="170" rx="4"/><rect class="eq" x="716" y="196" width="32" height="134" rx="4"/><path class="eqf" d="M676 200 H700 M676 240 H700 M676 280 H700 M720 236 H744 M720 276 H744 M660 330 H760"/>
      <g class="ai"><circle class="ring" cx="500" cy="96" r="26"/><path class="eq" d="M500 66 L526 81 V111 L500 126 L474 111 V81 Z" style="fill:rgba(216,178,90,.12);stroke:#D8B25A"/><circle cx="500" cy="96" r="8" fill="#D8B25A"/></g>
      <rect class="eq" x="840" y="196" width="120" height="78" rx="6"/><path class="flow" d="M852 256 L874 238 L894 246 L916 222 L946 230" style="stroke-dasharray:none;animation:none"/><path class="eqf" d="M900 274 V292 M876 292 H924"/>
      ${nodes}
      <text class="lbl" x="48" y="352">WELLHEAD</text><text class="lbl" x="222" y="342">SEPARATOR</text><text class="lbl" x="402" y="330">COMPRESSOR</text><text class="lbl" x="552" y="296">PIPELINE</text><text class="lbl" x="664" y="352">PROCESSING</text><text class="lbl" x="472" y="50">AI CORE</text><text class="lbl" x="846" y="314">CONTROL ROOM</text>
    </svg>
    <div class="insight" aria-live="polite"><small>AI insight</small><p id="twmsg">${E(TWIN_MSGS[0][1])}</p></div>
    <div class="twin-bottom"><div class="twin-detail" id="twdetail"></div>${kpis}</div>
  </div></div>`, { cls: 'eng-sec', scene: 'page', id: 'twin-sec' });
}
function flowSec() {
  const st = [
    ['01', 'Sensors &amp; SCADA', 'Field data from wells, plants, fleets and grids, captured in real time.', '<rect x="14" y="20" width="36" height="26" rx="3"/><path d="M22 46v6M42 46v6M18 52h28"/><path class="g blink2" d="M20 38l7-8 6 5 9-10"/><circle class="gf blink2" cx="50" cy="14" r="3"/>'],
    ['02', 'Unified data platform', 'Siloed systems brought into one clean, governed source of truth.', '<ellipse cx="32" cy="16" rx="18" ry="6"/><path d="M14 16v32c0 3 8 6 18 6s18-3 18-6V16"/><path class="g" d="M14 27c0 3 8 6 18 6s18-3 18-6M14 38c0 3 8 6 18 6s18-3 18-6"/>'],
    ['03', 'AI &amp; ML models', 'Predictive models that learn your assets and flag risk before it costs you.', '<path d="M32 8 52 20v24L32 56 12 44V20z"/><circle class="gf" cx="32" cy="32" r="6"/><path class="g" d="M32 8v18M52 44 37 35M12 44l15-9"/>'],
    ['04', 'Decisions that pay back', 'Clear actions for engineers and leaders, with results you can measure.', '<g class="bars-anim"><rect class="gf" x="16" y="30" width="8" height="20"/><rect class="gf" x="28" y="22" width="8" height="28"/><rect class="gf" x="40" y="14" width="8" height="36"/></g><path d="M12 52h40"/>']
  ];
  return sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">From raw field data to <em class="gold-t">decisions that pay back.</em></h2></div><p class="lead rv">Most energy companies already have the data. The value comes from connecting it, modeling it and putting the answer in front of the right person at the right time.</p></div>
  <div class="d2d" id="d2d"><div class="d2d-line" aria-hidden="true"><svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path class="base" d="M0 20H1000"/><path class="draw" id="d2dline" d="M0 20H1000" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/><circle class="pk" r="5" cy="20"><animate attributeName="cx" from="0" to="1000" dur="3s" repeatCount="indefinite"/></circle><circle class="pk" r="4" cy="20" opacity=".6"><animate attributeName="cx" from="0" to="1000" dur="3s" begin="1s" repeatCount="indefinite"/></circle><circle class="pk" r="3" cy="20" opacity=".4"><animate attributeName="cx" from="0" to="1000" dur="3s" begin="2s" repeatCount="indefinite"/></circle></svg></div>
  ${st.map(s => `<div class="stage rv"><div class="orb"><svg viewBox="0 0 64 64" aria-hidden="true">${s[3]}</svg></div><span class="k">${s[0]}</span><h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('')}</div></div>`, { cls: 'eng-sec', scene: 'page', id: 'd2d-sec' });
}
function impactSec() {
  const rows = [
    ['Reduction in drilling non-productive time', 35, '%', 'Drilling Optimization'],
    ['Faster executive decision-making cycle', 40, '%', 'Upstream Command &amp; Control'],
    ['Reduction in unplanned downtime', 25, '%', 'Upstream Command &amp; Control'],
    ['Reduction in operating cost per kilometer', 30, '%', 'HVMS fleet intelligence'],
    ['Increase in asset utilization', 35, '%', 'HVMS fleet intelligence'],
    ['Production forecast accuracy', 95, '%', 'AI-Based Reservoir Modeling'],
    ['Less completion design time (up to)', 50, '%', 'Completion String Design'],
    ['Improvement in rate of penetration', 20, '%', 'Drilling Optimization']
  ];
  return sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">Results our clients <em class="gold-t">can measure.</em></h2></div><div><p class="lead rv">Every number below comes from a delivered ScaleIQ engagement. This is what AI looks like when it is built for real energy operations.</p><p class="eng-note rv">Source: ScaleIQ case studies</p></div></div>
  <div class="impact" id="impact">${rows.map(r => `<div class="ibar rv"><div class="ibar-top"><span>${r[0]}</span><strong><span class="icnt" data-to="${r[1]}">0</span><small>${r[2]}</small></strong></div><div class="track"><div class="fill" data-to="${r[1]}"></div></div><em>${r[3]}</em></div>`).join('')}</div></div>`, { cls: 'dark eng-sec', scene: 'none', id: 'impact-sec' });
}
function initEng() {
  clearInterval(window.__twinT);
  const tw = $('#twin');
  if (tw) {
    const det = $('#twdetail'), msg = $('#twmsg'), clock = $('#twclock'), fan = $('#fan');
    const vals = {}; TWIN_NODES.forEach(n => n.m.forEach(m => vals[n.id + m[0]] = m[1]));
    let sel = 'comp', alertOn = true, mi = 0;
    const hist = { k1: [], k2: [], k3: [], k4: [] };
    const fmt = (v, step) => step >= 1 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1);
    const renderDetail = () => { const n = TWIN_NODES.find(x => x.id === sel);
      det.innerHTML = `<h4>${E(n.name)}</h4><p>${E(n.desc)}</p><dl>${n.m.map(m => `<dt>${E(m[0])}</dt><dd>${fmt(vals[n.id + m[0]], m[3])}${E(m[2])}</dd>`).join('')}</dl>`; };
    const pick = id => { sel = id; $$('.twin-svg .node').forEach(g => g.classList.toggle('sel', g.dataset.node === id)); renderDetail(); };
    $$('.twin-svg .node').forEach(g => { g.addEventListener('click', () => pick(g.dataset.node)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.node); } }); });
    const setAlert = on => { alertOn = on; const c = $('.twin-svg .node[data-node="comp"]'); if (c) c.classList.toggle('alert', on); if (fan) fan.classList.toggle('fast', on); };
    const spark = (id, v, lo, hi) => { const h = hist[id]; h.push(v); if (h.length > 24) h.shift(); const p = $('#' + id + 's'); if (!p) return;
      p.setAttribute('d', h.map((y, i) => (i ? 'L' : 'M') + (i * 100 / 23).toFixed(1) + ' ' + (20 - (y - lo) / (hi - lo) * 18).toFixed(1)).join(' ')); };
    const tick = () => {
      TWIN_NODES.forEach(n => n.m.forEach(m => { const k = n.id + m[0]; let v = vals[k] + (Math.random() - .5) * m[3];
        if (n.id === 'comp' && m[0] === 'Vibration') v = alertOn ? Math.min(4.6, v + .08) : Math.max(2.2, v - .1);
        vals[k] = Math.max(m[1] * .9, Math.min(m[1] * 1.12 + (n.id === 'comp' ? 2 : 0), v)); }));
      const f = vals['pipeFlow'], p = vals['pipeLine pressure'], vb = vals['compVibration'], hl = Math.max(70, Math.min(99, 100 - (vb - 2) * 9));
      [['k1', f, f.toLocaleString('en-US', { maximumFractionDigits: 0 }), 11000, 14200], ['k2', p, p.toFixed(1), 58, 72], ['k3', vb, vb.toFixed(1), 1.5, 5], ['k4', hl, Math.round(hl), 65, 100]]
        .forEach(k => { const el = $('#' + k[0]); if (el) el.textContent = k[2]; spark(k[0], k[1], k[3], k[4]); });
      if (clock) clock.textContent = new Date().toTimeString().slice(0, 8);
      renderDetail();
    };
    const rotate = () => { mi = (mi + 1) % TWIN_MSGS.length; msg.classList.add('fade');
      setTimeout(() => { msg.textContent = TWIN_MSGS[mi][1]; msg.classList.remove('fade'); setAlert(TWIN_MSGS[mi][0] === 'comp'); pick(TWIN_MSGS[mi][0]); }, 350); };
    setAlert(true); pick('comp'); for (let i = 0; i < 24; i++) tick();
    if (!reduce) { let t = 0; window.__twinT = setInterval(() => { if (!document.body.contains(tw)) { clearInterval(window.__twinT); return; } tick(); if (++t % 5 === 0) rotate(); }, 1000); }
  }
  const line = $('#d2dline');
  if (line) { if (reduce) line.style.strokeDashoffset = 0; else gsap.to(line, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '#d2d', start: 'top 80%', end: 'bottom 55%', scrub: true } }); }
  const imp = $('#impact');
  if (imp) ScrollTrigger.create({ trigger: imp, start: 'top 80%', once: true, onEnter: () => {
    $$('.ibar .fill', imp).forEach((f, i) => gsap.to(f, { scaleX: +f.dataset.to / 100, duration: reduce ? 0 : 1.6, delay: reduce ? 0 : i * .08, ease: 'power3.out' }));
    $$('.icnt', imp).forEach((c, i) => { const o = { v: 0 }; gsap.to(o, { v: +c.dataset.to, duration: reduce ? 0 : 1.6, delay: reduce ? 0 : i * .08, ease: 'power3.out', onUpdate: () => c.textContent = Math.round(o.v) }); }); } });
}


/* ================== VIZ: digital engineering graphics (redesign) ================== */
let VIZ_PATH = '/';
/* ---- 3D wireframe engine ---- */
const W3 = (() => {
  const L = (a, b, k) => [a, b, k ? 1 : 0];
  const box = (x, y, z, w, h, d, k) => { const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2], P = [];
    for (const a of X) for (const b of Y) for (const c of Z) P.push([a, b, c]);
    return [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]].map(e => L(P[e[0]], P[e[1]], k)); };
  const ringY = (x, y, z, r, n, k) => { const s = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; s.push(L([x + r * Math.cos(a), y, z + r * Math.sin(a)], [x + r * Math.cos(b), y, z + r * Math.sin(b)], k)); } return s; };
  const ringX = (x, y, z, r, n, k) => { const s = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; s.push(L([x, y + r * Math.cos(a), z + r * Math.sin(a)], [x, y + r * Math.cos(b), z + r * Math.sin(b)], k)); } return s; };
  const ringZ = (x, y, z, r, n, k) => { const s = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; s.push(L([x + r * Math.cos(a), y + r * Math.sin(a), z], [x + r * Math.cos(b), y + r * Math.sin(b), z], k)); } return s; };
  const lattice = (h0, h1, y0, y1, lv, k) => { const s = [], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], pt = (i, c) => { const f = i / lv, h = h0 + (h1 - h0) * f; return [c[0] * h, y0 + (y1 - y0) * f, c[1] * h]; };
    for (let i = 0; i <= lv; i++) for (let c = 0; c < 4; c++) { s.push(L(pt(i, C[c]), pt(i, C[(c + 1) % 4]), k && i % 2 === 0));
      if (i < lv) { s.push(L(pt(i, C[c]), pt(i + 1, C[c]))); s.push(L(pt(i, C[c]), pt(i + 1, C[(c + 1) % 4]))); } } return s; };
  const M = {
    rig: t => { let s = lattice(3, .7, 0, 14, 8, 1); s = s.concat(box(0, 2.2, 0, 10, .4, 10, 1), box(0, 14, 0, 2, 1, 2), box(0, 6 + 3.5 * Math.sin(t * .8), 0, .9, 1, .9, 1));
      s.push(L([0, -3, 0], [0, 14, 0], 1)); for (let i = 0; i < 5; i++) s.push(L([5.2, 2.7 + i * .18, -2 + i], [9.5, 2.7 + i * .18, -2 + i])); s = s.concat(box(-6.5, 0, 0, 3, 2.2, 4)); return s; },
    turbine: t => { let s = []; for (let i = 0; i <= 5; i++) { const y = i * 2.4, r = .6 - i * .05; s = s.concat(ringY(0, y, 0, r, 10, i === 5)); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; s.push(L([.6 * Math.cos(a), 0, .6 * Math.sin(a)], [.35 * Math.cos(a), 12, .35 * Math.sin(a)])); }
      s = s.concat(box(0, 12, .5, 1.2, 1.1, 2.8)); const hx = 0, hy = 12.55, hz = -1.1; s = s.concat(ringZ(hx, hy, hz, .35, 8, 1));
      for (let b = 0; b < 3; b++) { const a = t * 1.2 + b * 2.094, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, R = 6.5;
        const tip = [hx + ca * R, hy + sa * R, hz], r1 = [hx + ca * .5 + px * .35, hy + sa * .5 + py * .35, hz], r2 = [hx + ca * .5 - px * .2, hy + sa * .5 - py * .2, hz], m1 = [hx + ca * 2 + px * .45, hy + sa * 2 + py * .45, hz];
        s.push(L(r1, m1, 1), L(m1, tip, 1), L(r2, tip, 1), L(r1, r2, 1)); }
      s = s.concat(box(0, -.4, 0, 3, .4, 3)); return s; },
    column: t => { let s = []; for (let y = 0; y <= 13; y += 1.3) s = s.concat(ringY(0, y, 0, 1.2, 14, false));
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; s.push(L([1.2 * Math.cos(a), 0, 1.2 * Math.sin(a)], [1.2 * Math.cos(a), 13, 1.2 * Math.sin(a)])); s.push(L([1.2 * Math.cos(a), 13, 1.2 * Math.sin(a)], [0, 14.4, 0])); }
      [3.9, 7.8, 11.7].forEach(y => { s = s.concat(ringY(0, y, 0, 1.75, 16, 1)); });
      for (let y = 0; y <= 8; y += 1.33) s = s.concat(ringY(3.7, y, 0, .8, 10, false));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; s.push(L([3.7 + .8 * Math.cos(a), 0, .8 * Math.sin(a)], [3.7 + .8 * Math.cos(a), 8, .8 * Math.sin(a)])); }
      s.push(L([1.2, 10.4, 0], [2.4, 10.4, 0], 1), L([2.4, 10.4, 0], [2.4, 7, 0], 1), L([2.4, 7, 0], [2.9, 7, 0], 1));
      s.push(L([-1.2, 2, 0], [-4, 2, 0], 1), L([-4, 2, 0], [-4, 0, 0], 1)); s = s.concat(box(1.5, -.3, 0, 8, .3, 4)); return s; },
    tower: t => { let s = lattice(2.6, .55, 0, 12, 8, 0); s = s.concat(box(0, 8, 0, 9, .35, .6, 1), box(0, 10.4, 0, 7, .35, .6, 1), box(0, 12, 0, 1.2, .8, .6, 1));
      [[-4.3, 8], [4.3, 8], [-3.3, 10.4], [3.3, 10.4], [0, 12.8]].forEach(p => { const top = [p[0], p[1], 0], bot = [p[0], p[1] - 1, 0]; s.push(L(top, bot, 1));
        for (const dir of [-1, 1]) { let prev = bot; for (let i = 1; i <= 6; i++) { const z = dir * i * 2.2, sag = -Math.sin(i / 6 * 3.14159) * .9 - i * .05, cur = [p[0], p[1] - 1 + sag, z]; s.push(L(prev, cur, 1)); prev = cur; } } }); return s; },
    globe: t => { let s = []; const cy = 6, R = 5.2;
      for (let la = -60; la <= 60; la += 30) { const r = R * Math.cos(la * Math.PI / 180); s = s.concat(ringY(0, cy + R * Math.sin(la * Math.PI / 180), 0, r, 28, la === 0)); }
      for (let m = 0; m < 8; m++) { const a = m / 8 * Math.PI; for (let i = 0; i < 24; i++) { const b = i / 24 * 6.2832, c = (i + 1) / 24 * 6.2832; s.push(L([R * Math.sin(b) * Math.cos(a), cy + R * Math.cos(b), R * Math.sin(b) * Math.sin(a)], [R * Math.sin(c) * Math.cos(a), cy + R * Math.cos(c), R * Math.sin(c) * Math.sin(a)])); } }
      const tilt = .5; for (let i = 0; i < 40; i++) { const b = i / 40 * 6.2832 + t * .4, c = (i + 1) / 40 * 6.2832 + t * .4, r = 7.4; if (i % 2) continue;
        s.push(L([r * Math.cos(b), cy + r * Math.sin(b) * Math.sin(tilt), r * Math.sin(b) * Math.cos(tilt)], [r * Math.cos(c), cy + r * Math.sin(c) * Math.sin(tilt), r * Math.sin(c) * Math.cos(tilt)], 1)); }
      return s; },
    truck: t => { let s = []; for (let x = -5; x <= 2.6; x += 1.27) s = s.concat(ringX(x, 2.5, 0, 1.3, 14, x < -4.9 || x > 2.5));
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; s.push(L([-5, 2.5 + 1.3 * Math.cos(a), 1.3 * Math.sin(a)], [2.6, 2.5 + 1.3 * Math.cos(a), 1.3 * Math.sin(a)])); }
      s = s.concat(box(4.6, .9, 0, 2.6, 2.9, 2.5), box(4.6, 3.8, 0, 2.6, .01, 2.5, 1));
      [-4, -2.6, 1.6, 4.6].forEach(x => [-1.3, 1.3].forEach(z => { s = s.concat(ringZ(x, .6, z, .6, 10, 1)); }));
      s.push(L([-5.8, .9, 1], [6, .9, 1]), L([-5.8, .9, -1], [6, .9, -1]));
      s.push(L([-6, 0, -3], [7, 0, -3]), L([-6, 0, 3], [7, 0, 3])); return s; }
  };
  const NAMES = { rig: 'DRILLING RIG', turbine: 'WIND TURBINE', column: 'DISTILLATION COLUMN', tower: 'TRANSMISSION TOWER', globe: 'GLOBAL NETWORK', truck: 'TANKER FLEET' };
  const items = new Set(); let raf = 0, t0 = performance.now();
  const fit = model => { const s = M[model](0); let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; s.forEach(g => [g[0], g[1]].forEach(p => { for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p[i]); b[i] = Math.max(b[i], p[i]); } }));
    return { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 }; };
  function draw(it, t) { const cv = it.cv, dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const ang = it.ang + (reduce ? 0 : t * .25), ca = Math.cos(ang), sa = Math.sin(ang), tl = -.32, ct = Math.cos(tl), st = Math.sin(tl), D = 42, sc = Math.min(w, h) * .43 / it.f.r, c = it.f.c;
    const P = p => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], x1 = x * ca - z * sa, z1 = x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct, f = D / (D + z2 * 2.2 / it.f.r * 5); return [w / 2 + x1 * sc * f, h / 2 - y1 * sc * f, z2]; };
    const segs = M[it.model](reduce ? 0 : t); g.lineCap = 'round';
    for (const s of segs) { const a = P(s[0]), b = P(s[1]), dep = Math.max(0, Math.min(1, .5 - (a[2] + b[2]) / 4 / it.f.r));
      g.globalAlpha = s[2] ? .55 + dep * .45 : .18 + dep * .5; g.strokeStyle = s[2] ? '#E3C277' : '#CFE0F2'; g.lineWidth = s[2] ? 1.4 : 1;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.globalAlpha = 1; if (it.az) it.az.textContent = 'AZ ' + String(Math.round(((ang * 180 / Math.PI) % 360 + 360) % 360)).padStart(3, '0') + '°'; }
  function loop(now) { const t = (now - t0) / 1000; let any = false; items.forEach(it => { if (!document.body.contains(it.cv)) { items.delete(it); return; } if (it.vis) { draw(it, t); any = true; } }); raf = items.size ? requestAnimationFrame(loop) : 0; }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const it = e.target.__w; if (it) it.vis = e.isIntersecting; }), { rootMargin: '80px' }) : null;
  function mount(cv) { if (cv.__w) return; const box = cv.closest('.wbox'); const it = { cv, model: cv.dataset.model || 'globe', ang: .6, vis: !io, az: box && box.querySelector('[data-az]') }; it.f = fit(it.model); cv.__w = it; items.add(it); if (io) io.observe(cv);
    let drag = null; cv.addEventListener('pointerdown', e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add('grab'); });
    cv.addEventListener('pointermove', e => { if (drag == null) return; it.ang += (e.clientX - drag) * .01; drag = e.clientX; if (reduce) draw(it, 0); });
    cv.addEventListener('pointerup', () => { drag = null; cv.classList.remove('grab'); }); cv.addEventListener('pointercancel', () => { drag = null; });
    if (reduce) requestAnimationFrame(() => draw(it, 0)); else if (!raf) raf = requestAnimationFrame(loop); }
  function set(cv, model) { const it = cv.__w; if (!it || !M[model]) return; it.model = model; it.f = fit(model); cv.dataset.model = model; const box = cv.closest('.wbox'), n = box && box.querySelector('[data-mname]'); if (n) n.textContent = NAMES[model]; if (reduce) draw(it, 0); }
  return { mount, set, NAMES };
})();
const wireBox = (model, cls = '') => `<div class="wbox ${cls}"><canvas class="wire" data-model="${model}" aria-label="Rotating 3D wireframe of a ${W3.NAMES[model].toLowerCase()}" role="img"></canvas><span class="wb tl">3D ASSET · <b data-mname>${W3.NAMES[model]}</b></span><span class="wb tr"><i></i>LIVE MODEL</span><span class="wb bl">DRAG TO ROTATE</span><span class="wb br" data-az>AZ 000°</span></div>`;
const modelFor = p => {
  const m = { '/serve/oil-gas': 'rig', '/serve/oil-service': 'rig', '/serve/renewables': 'turbine', '/serve/energy': 'column', '/serve/gccs': 'globe', '/serve/energy-isvs': 'tower',
    '/services/application-development-management': 'column', '/services/ai-enablement': 'globe', '/services/staff-augmentation': 'rig', '/services/product-eng': 'turbine', '/services/professional-services': 'tower', '/services/technical-consulting': 'column',
    '/products/wipa': 'rig', '/products/ogesone': 'column', '/products/hvms': 'truck', '/products/udbhav': 'globe', '/serve': 'turbine', '/services': 'column', '/products': 'rig', '/contact': 'tower', '/resources/case-studies': 'rig' };
  return m[p] || (p.indexOf('/about') === 0 ? 'globe' : p.indexOf('/resources') === 0 ? 'column' : 'globe'); };

/* ---- live value tags used in schematics ---- */
const lv = (base, step, unit, dec = 0) => `<tspan class="lv" data-base="${base}" data-step="${step}" data-dec="${dec}">${base.toFixed(dec)}</tspan>${unit}`;
const schemGrid = () => { let g = ''; for (let x = 0; x <= 1000; x += 40) g += `M${x} 0V460`; for (let y = 0; y <= 460; y += 40) g += `M0 ${y}H1000`; return `<path class="bp" d="${g}"/>`; };
const schemWell = () => `<svg class="twin-svg" viewBox="0 0 1000 460" role="img" aria-label="Animated well cross-section: casing strings run down from the surface, the well turns horizontal into the reservoir and downhole sensors stream pressure and temperature">${schemGrid()}
  <rect x="0" y="70" width="1000" height="140" fill="rgba(255,255,255,.025)"/><rect x="0" y="210" width="1000" height="100" fill="rgba(255,255,255,.05)"/><rect x="0" y="330" width="1000" height="80" fill="rgba(216,178,90,.10)"/>
  <path d="M0 70H1000" class="eqf"/><text class="lbl" x="16" y="100">OVERBURDEN</text><text class="lbl" x="16" y="240">CAP ROCK</text><text class="lbl" x="16" y="355">RESERVOIR</text>
  <path class="eqf" d="M270 70 L300 18 L330 70 M282 50 H318 M300 18 V8"/><path class="eqf" d="M286 70V130 M314 70V130 M290 70V210 M310 70V210 M294 70V300 M306 70V300"/>
  <path class="pipe" d="M300 70 V300 C300 350 340 368 400 368 H880" style="stroke-width:8"/>
  <path class="flow" d="M880 368 H400 C340 368 300 350 300 300 V70"/>
  <g class="fan" style="transform-box:view-box;transform-origin:892px 368px"><path d="M882 360 L904 368 L882 376 Z" fill="#D8B25A"/></g>
  ${[[500, 'PT-01', 214, 2, ' bar', 0], [640, 'TT-02', 96, .6, ' °C', 1], [780, 'FT-03', 1840, 25, ' bbl/d', 0]].map(s => `<g class="node"><circle class="halo" cx="${s[0]}" cy="368" r="6"/><circle class="core" cx="${s[0]}" cy="368" r="6"/></g><path class="flow data" d="M${s[0]} 360 V300"/><text class="lbl" x="${s[0] - 40}" y="290">${s[1]} ${lv(s[2], s[3], s[4], s[5])}</text>`).join('')}
  <path class="flow data" d="M300 60 C340 30 600 30 760 40"/><rect class="eq" x="760" y="16" width="190" height="50" rx="6"/><text class="lbl" x="776" y="46">DRILLING ANALYTICS</text>
  <text class="lbl" x="318" y="128">CONDUCTOR</text><text class="lbl" x="318" y="206">SURFACE CASING</text><text class="lbl" x="318" y="296">PRODUCTION CASING</text><text class="lbl" x="560" y="420">HORIZONTAL LATERAL · DOWNHOLE SENSORS</text></svg>`;
const schemNet = (nodes, edges, label) => `<svg class="twin-svg" viewBox="0 0 1000 460" role="img" aria-label="${label}">${schemGrid()}
  ${edges.map(e => { const a = nodes[e[0]], b = nodes[e[1]], d = `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`; return `<path class="pipe" d="${d}" style="stroke-width:3"/><path class="flow" d="${e[2] ? `M${b[0]} ${b[1]} L${a[0]} ${a[1]}` : d}"/>`; }).join('')}
  ${nodes.map(n => `<g class="node"><circle class="halo" cx="${n[0]}" cy="${n[1]}" r="${n[3] === 'hub' ? 14 : 8}"/><circle class="core" cx="${n[0]}" cy="${n[1]}" r="${n[3] === 'hub' ? 14 : 8}"/></g><text class="lbl" x="${n[0] + (n[0] > 600 ? -150 : 18)}" y="${n[1] - 14}">${n[2]}</text>${n[4] ? `<text class="lbl" x="${n[0] + (n[0] > 600 ? -150 : 18)}" y="${n[1] + 4}" style="fill:#D8B25A">${n[4]}</text>` : ''}`).join('')}</svg>`;
const schemPower = () => schemNet([[110, 110, 'WIND FARM', '', lv(186, 6, ' MW')], [110, 340, 'SOLAR PARK', '', lv(142, 5, ' MW')], [330, 60, 'GAS PLANT', '', lv(410, 4, ' MW')], [450, 220, 'SUBSTATION A', 'hub', ''], [600, 340, 'SUBSTATION B', 'hub', ''], [330, 410, 'BATTERY STORAGE', '', lv(64, 2, ' %')], [880, 90, 'CITY LOAD', '', lv(520, 8, ' MW')], [900, 250, 'INDUSTRIAL ZONE', '', lv(240, 5, ' MW')], [860, 410, 'RAIL & PORTS', '', lv(96, 3, ' MW')]],
  [[0, 3], [1, 4], [2, 3], [3, 4], [5, 4, 1], [3, 6], [4, 7], [4, 8], [3, 7]], 'Animated power grid: wind, solar and gas generation flow through substations and storage to city, industrial and port loads');
const schemGcc = () => schemNet([[470, 250, 'GCC · INDIA', 'hub', 'DELIVERY HUB'], [130, 110, 'HOUSTON', '', lv(42, 2, ' engineers')], [150, 380, 'CALGARY', '', lv(18, 1, ' engineers')], [380, 70, 'ABERDEEN', '', lv(24, 1, ' engineers')], [820, 120, 'ABU DHABI', '', lv(36, 2, ' engineers')], [860, 380, 'PERTH', '', lv(16, 1, ' engineers')], [700, 260, 'SINGAPORE', '', lv(22, 1, ' engineers')]],
  [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [6, 5]], 'Animated delivery network: a capability center in India connected to energy operations around the world');
const schemPid = () => `<svg class="twin-svg" viewBox="0 0 1000 460" role="img" aria-label="Animated piping and instrumentation diagram: a tank, pump, control valve, heat exchanger and distillation column with live instrument readings">${schemGrid()}
  <rect class="eq" x="70" y="150" width="100" height="180" rx="8"/><rect x="74" y="230" width="92" height="96" rx="4" fill="rgba(216,178,90,.25)" class="lvlfill"/><text class="lbl" x="84" y="140">TANK T-101</text>
  <path class="pipe" d="M170 320 H272 M328 330 H392 M428 330 H486 M554 330 H600 V260 H662 M700 70 V40 H880 V86 M916 110 H980 M735 380 V420 H980"/>
  <path class="flow" d="M170 320 H272"/><path class="flow" d="M328 330 H392"/><path class="flow" d="M428 330 H486"/><path class="flow" d="M554 330 H600 V260 H662"/><path class="flow" d="M700 70 V40 H880 V86"/><path class="flow" d="M916 110 H980"/><path class="flow" d="M735 380 V420 H980"/>
  <circle class="eq" cx="300" cy="330" r="28"/><g class="fan" style="transform-box:view-box;transform-origin:300px 330px"><path class="eqf" d="M300 330 L300 306 M300 330 L321 342 M300 330 L279 342"/></g><text class="lbl" x="270" y="384">PUMP P-101</text>
  <path class="eq" d="M392 316 L428 344 V316 L392 344 Z"/><path class="eqf" d="M410 330 V300 H396 M410 300 H424"/><text class="lbl" x="380" y="384">FCV-101</text>
  <circle class="eq" cx="520" cy="330" r="34"/><path class="eqf" d="M490 330 L500 316 L510 344 L520 316 L530 344 L540 316 L550 330"/><text class="lbl" x="480" y="390">E-101</text>
  <rect class="eq" x="662" y="70" width="76" height="310" rx="34"/><path class="eqf" d="M670 130 H730 M670 180 H730 M670 230 H730 M670 280 H730 M670 330 H730"/><text class="lbl" x="752" y="230">COLUMN C-201</text>
  <rect class="eq" x="840" y="86" width="96" height="48" rx="24"/><text class="lbl" x="842" y="160">DRUM D-201</text>
  ${[[230, 250, 'LT', '104', lv(58, 1.5, ' %', 1), [120, 230]], [340, 250, 'FT', '101', lv(1240, 18, ' m³/h'), [340, 330]], [560, 250, 'TT', '102', lv(186, 1.4, ' °C', 1), [540, 300]], [800, 300, 'PT', '103', lv(4.6, .08, ' bar', 2), [738, 300]]].map(i => `<path class="flow data" d="M${i[5][0]} ${i[5][1]} L${i[0]} ${i[1]}"/><circle class="eq" cx="${i[0]}" cy="${i[1]}" r="24" style="fill:#0F2236"/><path class="eqf" d="M${i[0] - 24} ${i[1]} H${i[0] + 24}"/><text class="lbl" x="${i[0] - 9}" y="${i[1] - 6}">${i[2]}</text><text class="lbl" x="${i[0] - 13}" y="${i[1] + 16}">${i[3]}</text><text class="lbl" x="${i[0] + 30}" y="${i[1] + 4}" style="fill:#D8B25A">${i[4]}</text>`).join('')}
  <path class="flow data" d="M340 250 C360 200 410 220 410 300" style="stroke-dasharray:4 6"/><text class="lbl" x="420" y="210" style="fill:#8FB8E0">CONTROL LOOP FIC-101</text></svg>`;
const SCHEM = {
  well: ['Well cross-section', 'From surface to reservoir, every meter instrumented.', 'Downhole sensors stream pressure, temperature and flow along the lateral. Our analytics turn that stream into earlier warnings and better drilling decisions. For one operator, that meant 35% less non-productive time.', schemWell],
  power: ['Grid in motion', 'Generation, storage and demand, balanced in real time.', 'Wind, solar and gas generation flow through substations and storage to the loads that depend on them. Forecasting and digital twins help keep supply and demand in balance.', schemPower],
  gcc: ['Delivery network', 'One capability center, connected to operations worldwide.', 'Engineering, data and digital teams in India working as one with field operations across time zones.', schemGcc],
  pid: ['Engineering view', 'Piping, instruments and control loops, made digital.', 'Every tag on a P&ID is a data point. We connect instruments, control loops and equipment into software your engineers can trust.', schemPid]
};
const schemFor = (kind, key) => kind === 'serve' ? ({ 'oil-gas': 'well', 'oil-service': 'well', renewables: 'power', energy: 'power', gccs: 'gcc', 'energy-isvs': 'pid' })[key] || 'pid' : (key === 'staff-augmentation' ? 'gcc' : 'pid');
const schemSec = (kind, key) => { if (kind === 'serve' && ['energy', 'energy-isvs', 'oil-service'].includes(key)) return ''; const s = SCHEM[schemFor(kind, key)], model = kind === 'serve' && window.INDMODEL && INDMODEL.has(key);
  return sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">${E(s[1])}</h2></div><div><p class="lead rv">${E(s[2])}</p><p class="eng-note rv">${model ? INDMODEL.note(key) : 'Illustrative schematic · simulated readings'}</p></div></div>${model ? INDMODEL.html(key) : kind === 'serve' && key === 'oil-gas' && window.OGWELL ? OGWELL.html() : `<div class="schem rv"><div class="twin-top"><span class="live"><i></i>${E(s[0])}</span><span class="clock" data-clock>--:--:--</span></div>${s[3]()}</div>`}</div>`, { cls: 'eng-sec', scene: 'page' }); };

/* ---- product dashboards ---- */
const DASH = {
  ogesone: { t: 'OgesOne · Operations overview', g: [['Asset availability', 96, 100, '%'], ['Production efficiency', 91, 100, '%']], line: ['Daily production', 'kbbl', 48, 3], bars: ['Open work orders by field', [['Field A', 34], ['Field B', 22], ['Field C', 41], ['Field D', 18], ['Field E', 27]]], ev: ['Work order WO-4821 closed · Field C', 'Maintenance plan synced for 12 assets', 'Spares below reorder level · gate valves', 'Daily production report published', 'Permit to work approved · Rig 2'] },
  wipa: { t: 'WIPA · Well intervention planning', g: [['Interventions on schedule', 88, 100, '%'], ['Rig utilization', 81, 100, '%']], line: ['Intervention backlog', 'jobs', 26, 2], bars: ['Jobs by type', [['Workover', 14], ['Wireline', 17], ['Coiled tubing', 11], ['Stimulation', 9], ['Slickline', 8]]], ev: ['Job plan approved · Well W-112', 'Wireline crew assigned · Pad 4', 'Cost estimate updated · Workover W-87', 'Equipment readiness confirmed', 'Post-job report filed · W-64'] },
  hvms: { t: 'HVMS · Fleet command', g: [['Fleet utilization', 78, 100, '%'], ['On-time dispatch', 94, 100, '%']], line: ['Kilometers today', 'k km', 18, 1.2], bars: ['Vehicles by status', [['In transit', 62], ['Loading', 18], ['Idle', 11], ['Maintenance', 7], ['Rental', 4]]], ev: ['Trip TR-2290 departed · Yard 3', 'Driver shift handover logged', 'Service due · Tanker HV-118', 'Rental request avoided · owned asset assigned', 'Geofence arrival · Rig site 7'] },
  udbhav: { t: 'AI-Dynamis · Innovation program', g: [['Employees mobilized', 918, 1000, ''], ['Cross-functional teams', 394, 450, '']], line: ['Ideas submitted per week', 'ideas', 40, 4], bars: ['Program funnel', [['Employees', 918], ['Teams', 394], ['Problem statements', 591], ['AI prototypes', 20]]], fixed: 1, ev: ['New problem statement · Drilling', 'Team formed · Production analytics', 'Prototype demo scheduled', 'Mentor review completed', 'Idea moved to validation'] }
};
const gaugeSvg = (g, i) => { const pct = g[1] / g[2]; return `<div class="dg"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M10 64 A50 50 0 0 1 110 64" class="dg-t"/><path d="M10 64 A50 50 0 0 1 110 64" class="dg-v" pathLength="1" style="stroke-dashoffset:${(1 - pct).toFixed(3)}" data-gauge="${i}"/></svg><b data-gnum="${i}">${g[1].toLocaleString('en-US')}</b><small>${E(g[0])}${g[3] ? ' · ' + g[3] : ''}</small></div>`; };
const dashSec = key => { const d = DASH[key]; if (!d) return ''; const mx = Math.max(...d.bars[1].map(b => b[1]));
  return sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">A control room view of <em class="gold-t">${E(C.products[key].name)}.</em></h2></div><div><p class="lead rv">The kind of live picture your teams get once operations run on one connected platform.</p><p class="eng-note rv">${d.fixed ? 'Funnel figures from the AI-Dynamis case study · other values illustrative' : 'Illustrative dashboard · simulated data'}</p></div></div>
  <div class="dash rv" data-dash="${key}"><div class="twin-top"><span class="live"><i></i>${E(d.t)}</span><span class="clock" data-clock>--:--:--</span></div>
  <div class="dash-grid"><div class="dp">${d.g.map(gaugeSvg).join('')}</div>
  <div class="dp dp-wide"><small class="dp-k">${E(d.line[0])} · ${E(d.line[1])}</small><b class="dp-big" data-lnum>${d.line[2]}</b><svg class="dl" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true"><path class="dl-a" data-larea d=""/><path class="dl-l" data-lline d=""/></svg></div>
  <div class="dp"><small class="dp-k">${E(d.bars[0])}</small><div class="db">${d.bars[1].map(b => `<div class="db-r"><span>${E(b[0])}</span><i><u style="width:${(b[1] / mx * 100).toFixed(1)}%" ${d.fixed ? '' : `data-bar="${b[1]}"`}></u></i><b>${b[1].toLocaleString('en-US')}</b></div>`).join('')}</div></div>
  <div class="dp dp-wide"><small class="dp-k">Event stream</small><ul class="dev" data-ev></ul></div></div></div></div>`, { cls: 'eng-sec', scene: 'page' }); };

/* ---- interactive explainer (index pages) ---- */
const explainer = kind => { const isServe = kind === 'serve', list = isServe ? SERVE : SVC, names = isServe ? SERVE_N : SVC_N, data = isServe ? C.serve : C.services;
  const it = list.map(k => ({ k, n: names[k], m: modelFor('/' + kind + '/' + k), t: data[k].title.join(' '), d: (data[k].intro && data[k].intro[0]) || '' }));
  return sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">${isServe ? 'Explore the industries <em class="gold-t">we engineer for.</em>' : 'Explore how each service <em class="gold-t">works.</em>'}</h2></div><p class="lead rv">Hover or select an item to see the asset it is built around, and what we do there.</p></div>
  <div class="xpl rv"><div class="xpl-list" role="tablist" aria-label="${isServe ? 'Industries' : 'Services'}">${it.map((x, i) => `<button role="tab" aria-selected="${i ? 'false' : 'true'}" data-i="${i}" data-model="${x.m}" data-title="${E(x.t)}" data-desc="${E(x.d)}" data-href="#/${kind}/${x.k}"><span>${pad(i + 1)}</span>${E(x.n)}</button>`).join('')}</div>
  <div class="xpl-view">${wireBox(it[0].m, 'big')}<div class="xpl-txt" aria-live="polite"><span class="eyebrow" data-xn>${E(it[0].n)}</span><h3 data-xt>${E(it[0].t)}</h3><p data-xd>${E(it[0].d)}</p><a class="btn btn-lt" data-xh href="#/${kind}/${it[0].k}">Learn more ${A}</a></div></div></div></div>`, { cls: 'eng-sec', scene: 'page' }); };

/* ---- home: 3D asset viewer ---- */
const VIEW3D = [['rig', 'Drilling & well construction', 'Predictive drilling analytics and well intervention planning cut non-productive time and keep wells on schedule.', '#/products/wipa', 'See WIPA'],
  ['turbine', 'Renewables & utilities', 'Digital platforms for modern, decarbonized power systems, from generation forecasting to asset health.', '#/serve/renewables', 'Renewables & Utilities'],
  ['column', 'Refining & processing', 'Instrument data, maintenance and production brought into one technical ERP for the whole facility.', '#/products/ogesone', 'See OgesOne'],
  ['tower', 'Power transmission', 'Grid assets monitored and maintained with data, so the network stays reliable as demand grows.', '#/serve/energy', 'Energy Companies'],
  ['truck', 'Fleet & logistics', 'Centralized fleet intelligence: 30% lower operating cost per kilometer and 35% higher asset utilization.', '#/products/hvms', 'See HVMS']];
const view3dSec = () => sec(`<div class="wrap"><div class="eng-head"><div><h2 class="rv">The assets we digitize, <em class="gold-t">down to the last bolt.</em></h2></div><p class="lead rv">Choose an asset and drag to rotate it. Each one is a place where ScaleIQ software is already at work.</p></div>
  <div class="v3 rv"><div class="v3-tabs" role="tablist" aria-label="Choose an asset">${VIEW3D.map((v, i) => `<button role="tab" aria-selected="${i ? 'false' : 'true'}" data-v="${i}">${E(v[1])}</button>`).join('')}</div>
  <div class="v3-body">${wireBox('rig', 'big')}<div class="v3-txt" aria-live="polite"><span class="eyebrow" data-vn>${E(W3.NAMES.rig)}</span><h3 data-vt>${E(VIEW3D[0][1])}</h3><p data-vd>${E(VIEW3D[0][2])}</p><a class="btn btn-lt" data-vh href="${VIEW3D[0][3]}"><span data-vl>${E(VIEW3D[0][4])}</span> ${A}</a></div></div></div></div>`, { cls: 'dark eng-sec', scene: 'none', id: 'view3d' });

function initViz() {
  clearInterval(window.__vizT);
  $$('canvas.wire').forEach(cv => W3.mount(cv));
  // explainers
  $$('.xpl').forEach(x => { const bs = $$('.xpl-list button', x), cv = $('canvas.wire', x); let auto = true, i = 0;
    const act = b => { bs.forEach(o => o.setAttribute('aria-selected', o === b ? 'true' : 'false')); W3.set(cv, b.dataset.model);
      $('[data-xn]', x).textContent = b.textContent.replace(/^\d+/, ''); $('[data-xt]', x).textContent = b.dataset.title; $('[data-xd]', x).textContent = b.dataset.desc; $('[data-xh]', x).setAttribute('href', b.dataset.href); };
    bs.forEach(b => { const go = () => { auto = false; act(b); }; b.addEventListener('mouseenter', go); b.addEventListener('focus', go); b.addEventListener('click', go); });
    if (!reduce) x.__t = setInterval(() => { if (!document.body.contains(x)) return clearInterval(x.__t); if (!auto) return; i = (i + 1) % bs.length; act(bs[i]); }, 4500); });
  // Whom We Serve tabs
  $$('[data-svt]').forEach(w => { const bs = $$('[role=tab]', w), ps = $$('[role=tabpanel]', w);
    const act = (b, f) => bs.forEach((o, i) => { const on = o === b; o.setAttribute('aria-selected', on ? 'true' : 'false'); o.tabIndex = on ? 0 : -1; ps[i].hidden = !on; if (on && f) o.focus(); });
    bs.forEach((b, i) => { b.addEventListener('click', () => act(b)); b.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (k) { e.preventDefault(); act(bs[(i + k + bs.length) % bs.length], 1); } }); }); });
  // 3D viewer
  const v3 = $('.v3'); if (v3) { const bs = $$('.v3-tabs button', v3), cv = $('canvas.wire', v3);
    bs.forEach(b => b.addEventListener('click', () => { const v = VIEW3D[+b.dataset.v]; bs.forEach(o => o.setAttribute('aria-selected', o === b ? 'true' : 'false')); W3.set(cv, v[0]);
      $('[data-vn]', v3).textContent = W3.NAMES[v[0]]; $('[data-vt]', v3).textContent = v[1]; $('[data-vd]', v3).textContent = v[2]; $('[data-vh]', v3).setAttribute('href', v[3]); $('[data-vl]', v3).textContent = v[4]; })); }
  // dashboards
  const dashes = $$('.dash').map(el => { const d = DASH[el.dataset.dash], ser = []; for (let i = 0; i < 30; i++) ser.push(d.line[2] + (Math.random() - .5) * d.line[3] * 2); return { el, d, ser, n: 0 }; });
  const drawDash = o => { const s = o.ser, mn = Math.min(...s) - 1, mx = Math.max(...s) + 1, pts = s.map((v, i) => [(i / (s.length - 1) * 300).toFixed(1), (84 - (v - mn) / (mx - mn) * 74).toFixed(1)]);
    const l = 'M' + pts.map(p => p.join(' ')).join(' L'); $('[data-lline]', o.el).setAttribute('d', l); $('[data-larea]', o.el).setAttribute('d', l + ' L300 90 L0 90 Z'); $('[data-lnum]', o.el).textContent = s[s.length - 1].toFixed(1); };
  const evPush = o => { const ul = $('[data-ev]', o.el), li = document.createElement('li'); li.innerHTML = `<time>${new Date().toTimeString().slice(0, 5)}</time>${E(o.d.ev[o.n++ % o.d.ev.length])}`; ul.prepend(li); while (ul.children.length > 4) ul.lastChild.remove(); };
  dashes.forEach(o => { drawDash(o); for (let i = 0; i < 4; i++) evPush(o); });
  const tick = () => { const now = new Date().toTimeString().slice(0, 8); $$('[data-clock]').forEach(c => c.textContent = now);
    $$('.lv').forEach(t => { const b = +t.dataset.base, st = +t.dataset.step, cur = +(t.__v ?? b), nv = Math.max(b - st * 4, Math.min(b + st * 4, cur + (Math.random() - .5) * st * 2)); t.__v = nv; t.textContent = (+t.dataset.dec ? nv.toFixed(+t.dataset.dec) : Math.round(nv).toLocaleString('en-US')); });
    dashes.forEach(o => { o.ser.push(o.ser[o.ser.length - 1] + (Math.random() - .5) * o.d.line[3]); o.ser.shift(); drawDash(o);
      if (!o.d.fixed) $$('[data-bar]', o.el).forEach(u => { const b = +u.dataset.bar, mx = Math.max(...o.d.bars[1].map(x => x[1])); u.style.width = Math.max(4, Math.min(100, (b + (Math.random() - .5) * b * .12) / mx * 100)) + '%'; });
      $$('[data-gauge]', o.el).forEach(p => { const g = o.d.g[+p.dataset.gauge]; if (o.d.fixed) return; const v = Math.max(0, Math.min(g[2], g[1] + (Math.random() - .5) * 3)); p.style.strokeDashoffset = (1 - v / g[2]).toFixed(3); $('[data-gnum="' + p.dataset.gauge + '"]', o.el).textContent = Math.round(v); });
      if (Math.random() < .3) evPush(o); }); };
  tick(); if (!reduce) window.__vizT = setInterval(tick, 1200);
}

/* ================== PAGES ================== */
function home() {
  const sv = C.services['ai-enablement'], og = C.serve['oil-gas'];
  const spec = [
    ['oil-gas', 0, 'oil', og.name, og.title.join(' ')], ['gccs', 36, 'building', 'GCCs', C.serve.gccs.title.join(' ')], ['energy', 72, 'thermal', 'Energy Companies', C.serve.energy.title.join(' ')],
    ['renewables', 144, 'wind', 'Renewables & Utilities', C.serve.renewables.title.join(' ')], ['energy-isvs', 216, 'chip', 'Energy ISVs', C.serve['energy-isvs'].title.join(' ')], ['oil-service', 20, 'grid', 'Oil Service Companies', C.serve['oil-service'].title.join(' ')]];
  const spCase = C.serve['oil-service'].case;
  const html = `
  ${sxHero()}
  ${sxAbout()}
  ${sxModel()}
  ${sxHow()}
  ${sxImpact()}
  ${sec(`<div class="wrap">${secHead('Companies in <em class="gold-t">the ScaleIQ group</em>')}
    <article class="company-card rv"><div class="company-image"><img src="img/oges.jpg" alt="Oges logo over an oil field at dusk" loading="lazy" decoding="async"></div><div class="company-copy"><span class="company-k">Oil &amp; gas</span><h3>Oges</h3><p>Software for oil and gas operations.</p><a href="#/about/companies">See all our companies ${A}</a></div></article></div>`, { scene: 'page', id: 'oges', cls: 'company-group' })}
  ${sxCases()}
  ${sxLeadStats()}
  ${rethink()}
  ${cta()}`;
  return { title: 'ScaleIQ | Acquiring and Scaling AI Companies for Energy', html, home: true };
}

const OG_CASES = [['drilling-optimization-predictive-analytics', 'Drilling Optimization – Predictive Intelligence for Well Construction'], ['completion-string-design-optimization', 'Completion String Design Optimization'],
  ['ai-reservoir-modelling', 'AI-Based Reservoir Modeling – From Static Studies to Real-Time Decisions'], ['upstream-command-control-center', 'Upstream Command & Control – Executive Visibility at Scale'], ['hvms-heavy-vehicle-management', 'HVMS – Transforming Fleet Operations into a Data-Driven Capability']];
// the closest case studies for each of the other industries (all 17 are oil and gas projects)
const IND_CASES = {
  gccs: ['udbhav-ai-innovation-ecosystem', 'upstream-command-control-center', 'completion-tool-standardization-multi-well', 'completion-tool-analytics-engineering', 'ai-driven-safety-intelligence-platform'],
  energy: ['upstream-command-control-center', 'ai-reservoir-modelling', 'udbhav-ai-innovation-ecosystem', 'hvms-heavy-vehicle-management', 'ai-powered-risk-detection-hseq'],
  renewables: ['predictive-safety-risk-analytics', 'hvms-heavy-vehicle-management', 'digitizing-safety-observations-computer-vision', 'upstream-command-control-center', 'ai-driven-safety-intelligence-platform'],
  'energy-isvs': ['completion-tool-inventory-intelligence', 'ai-reservoir-modelling', 'completion-string-design-optimization', 'ai-driven-safety-intelligence-platform', 'well-intervention-performance-analytics'],
  'oil-service': ['hvms-heavy-vehicle-management', 'well-intervention-planning-unit-utilization', 'digitizing-well-intervention-opportunity-management', 'completion-tool-inventory-intelligence', 'safety-card-digitization-oil-gas'] };
const indCases = key => (IND_CASES[key] || []).map(s => OG_CASES.find(c => c[0] === s) || [s, (((window.SXCS || {}).cards || []).find(c => c.slug === s) || {}).title || '']);
function topic(kind, key) {
  const d = C[kind][key], isServe = kind === 'serve';
  const base = isServe ? 'serve' : 'services', list = isServe ? SERVE : SVC, names = isServe ? SERVE_N : SVC_N;
  const gcc = isServe && key === 'gccs';   // GCCs: no map, no case studies (none is a GCC project), the reasons on white
  const ai = key === 'ai-enablement', og = isServe && key === 'oil-gas' && window.OGHERO, art = og ? OGHERO.html() : window.INDHERO ? INDHERO.html(key) : '';
  // Application Development & Management: topics as opening panels, no engineering view and no case study
  const adm = key === 'application-development-management';
  const intro = art && !isServe ? `<h2 class="sx-vh">What this service covers</h2><div class="svt-intro rv">${d.intro.map(p => `<p class="lead">${E(p)}</p>`).join('')}</div>` : '';
  let h = phero({ cls: art ? 'og-hero' + (isServe ? '' : ' svc-hero') : '', crumb: [['Home', '/'], ['Our Work'], [isServe ? 'Whom We Serve' : 'Our Services', '/' + base], [d.name]], title: d.title, leads: art && !isServe ? [] : d.intro,
    viz: art || dioOr(VIZ_PATH) || (isServe ? scene3d('eco', 'Energy site illustration') : scene3d('digital', DIG_LABEL, 'stack')) });
  if (og && d.tabs && window.OGPLATES) h += sec(`<div class="wrap"><div class="sec-head"><div><h2 class="rv">How we help at each stage of oil and gas</h2><p class="lead rv">From the field to the fuel station, we connect the data, systems and teams behind each stage.</p></div></div>${OGPLATES.html(d.tabs, E)}</div>`, { cls: 'ogp-sec' });
  else if (isServe && d.tabs && window.INDSEC && INDSEC.has(key)) h += sec(`<div class="wrap">${INDSEC.html(key, d.tabs, E)}</div>`, { cls: INDSEC.cls(key) });
  else if (adm && window.OPENPANELS) h += sec(`<div class="wrap">${intro}${OPENPANELS.html(d.tabs, E)}</div>`);
  else if (!isServe && d.tabs && window.SVCSEC && SVCSEC.has(key)) h += sec(`<div class="wrap">${intro}${SVCSEC.html(key, d.tabs, E)}</div>`);
  else if (d.tabs) h += sec(`<div class="wrap">${intro}<div class="svt rv" data-svt><div class="chips svt-tabs" role="tablist" aria-label="${E(d.name)} areas">${d.tabs.map((t, i) => `<button class="chip" role="tab" id="svt-${i}" aria-controls="svp-${i}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}">${E(t.t)}</button>`).join('')}</div>
    ${d.tabs.map((t, i) => `<div class="svt-panel" role="tabpanel" id="svp-${i}" aria-labelledby="svt-${i}"${i ? ' hidden' : ''}><div class="split"><div><h2>${E(t.title)}</h2><p class="lead">${E(t.d)}</p></div>
    <div><div class="btitle">${isServe ? 'Where We Help' : 'Typical Use Cases'}</div><ul class="checks">${t.b.map(b => `<li>${E(b)}</li>`).join('')}</ul></div></div></div>`).join('')}</div></div>`);
  else { h += chips(d.pills);
  h += sec(`<div class="wrap split"><div><h2 class="rv">${E(d.dtitle)}</h2>${d.dpara.map(p => `<p class="lead rv">${E(p)}</p>`).join('')}</div>
    <div><div class="btitle rv">${E(d.btitle || '')}</div><ul class="checks rv">${d.bullets.map(b => `<li>${E(b)}</li>`).join('')}</ul></div></div>`); }
  if (isServe && !gcc) h += schemSec(kind, key);   // service pages have no engineering view and no case study
  if (ai && window.SVCSEC) h += sec(`<div class="wrap gr"><h2 class="rv">${E(d.ctitle)}</h2>${SVCSEC.gears(d.cards, E)}</div>`);
  else if (ai) h += aiPin({ eyebrow: 'AI Enablement', h: E(d.ctitle.replace(/ AI$/, '')) + ' <em class="gold-t">AI</em>', lead: 'Outcomes-first. Demonstrable. Production-grade. Reusable.', cards: d.cards });
  else if (isServe && window.SUPRINGS) h += sec(`<div class="wrap">${secHead(E(d.ctitle))}${SUPRINGS.html(d.cards, E)}</div>`, { cls: gcc ? 'lkc-sec lkc-light' : 'dark lkc-sec', scene: 'none' });
  else if (adm) h += sec(`<div class="wrap pl"><h2 class="rv">${E(d.ctitle)}</h2><ol class="pl-r rv">${d.cards.map((c, i) => `<li style="--i:${i}"><span class="pl-g" aria-hidden="true">${i + 1}</span><h3>${E(c.t)}</h3><p>${E(c.d)}</p></li>`).join('')}</ol></div>`);
  else if (!isServe && window.SVCSEC) h += sec(`<div class="wrap ls"><h2 class="rv">${E(d.ctitle)}</h2>${SVCSEC.last(key, d.cards, E)}</div>`);
  else h += sec(`<div class="wrap">${secHead(E(d.ctitle).replace(/^(.*)$/, '<span>$1</span>'))}${cardsGrid(d.cards)}</div>`);
  if (gcc) { /* no case studies */ }
  else if (isServe && window.CASERING) h += sec(`<div class="wrap"><div class="sec-head"><div><h2 class="rv">${og ? 'Oil and gas case studies' : 'Related case studies'}</h2></div><a class="pg-link rv" href="#/resources/case-studies">See all case studies ${A}</a></div>${CASERING.html(og ? OG_CASES : indCases(key))}</div>`, { cls: 'cr-sec' });
  else if (d.case && isServe) h += caseCallout(d.case);
  if (d.quotes) h += quoteSlides(d.quotes);
  else if (d.quote) h += quote(d.quote.text, d.quote.by, !isServe);
  h += pager(list, names, '/' + base, key);
  h += cta();
  return { title: `${d.name} | ScaleIQ`, html: h, deg: DEG[base + '/' + key] };
}

function productIndex() {
  let h = phero({ crumb: [['Home', '/'], ['Products']], title: ['Products for', 'oil and gas operations'], leads: ['Four products for oil and gas workflows, analytics and operational decisions.'] });
  h += sec(`<div class="wrap"><h2 class="sx-vh">All products</h2><div class="idx idx4 dk" style="background:none">${PROD.map((k, i) => { const p = C.products[k]; return `<a class="rv" href="#/products/${k}" style="color:var(--navy);background:#fff;border-color:rgba(216,178,90,.4)"><div class="pimg"><img src="img/${k}.jpg" alt="${E(p.name)}"></div><span class="n" style="color:var(--gold-dk)">${E(p.tag)}</span><div><h3>${E(p.name)}</h3><p style="color:var(--muted)">${E(p.desc.split('. ')[0])}.</p></div><span class="more" style="color:var(--gold-deep)">See product details ${A}</span></a>`; }).join('')}</div></div>`);
  h += cta();
  return { title: 'Products | ScaleIQ', html: h, deg: 0 };
}

function product(key) {
  const p = C.products[key];
  let h = phero({ crumb: [['Home', '/'], ['Products', '/products'], [p.name]], title: [p.name], leads: [p.desc], btns: `<a class="btn btn-gold" href="#/contact">Request a Demo ${A}</a>` });
  h += chips(p.feats);
  h += sec(`<div class="wrap"><div class="photo rv" style="aspect-ratio:21/9"><img src="img/${key}.jpg" alt="${E(p.name)}"></div></div>`, { cls: 'pg', scene: 'page' });
  h += dashSec(key);
  h += sec(`<div class="wrap">${secHead(E(p.heading))}<div class="chips rv" style="margin-bottom:60px">${p.pills.map(x => `<span class="chip">${E(x)}</span>`).join('')}</div>
    <div class="split"><div><h2 class="rv">${E(p.dtitle)}</h2>${p.dsub ? `<p class="lead rv">${E(p.dsub)}</p>` : ''}${p.dpara.map(x => `<p class="lead rv">${E(x)}</p>`).join('')}</div><div><ul class="checks rv">${p.bullets.map(b => `<li>${E(b)}</li>`).join('')}</ul></div></div></div>`);
  if (p.connectors) h += sec(`<div class="wrap" style="margin-bottom:46px"><h2 class="rv">50+ Data Connectors</h2></div><div class="marq rv"><div class="marq-t">${[...p.connectors, ...p.connectors].map(c => `<span>${E(c)}</span>`).join('')}</div></div>`, { cls: 'dark', scene: 'none' });
  h += sec(`<div class="wrap">${secHead(E(p.ctitle))}${cardsGrid(p.cards)}</div>`);
  h += pager(PROD, PROD_N, '/products', key);
  h += cta();
  return { title: `${p.name} | ScaleIQ`, html: h, deg: DEG['products/' + key] };
}

/* ---------- About ---------- */
function model() {
  const m = C.model;
  let h = phero({ crumb: [['Home', '/'], ['About'], ['The ScaleIQ Model']], title: ['The ScaleIQ', 'Model'], leads: [m.intro] });
  h += chips(m.pills);
  h += sec(`<div class="wrap"><h2 class="sx-vh">What the model is built on</h2><div class="longs">${m.cards.map((c, i) => `<article class="rv"><div><span class="n">${pad(i + 1)}</span><h3>${E(c.t)}</h3></div><p>${E(c.d)}</p></article>`).join('')}</div></div>`);
  h += cta();
  return { title: 'The ScaleIQ Model | ScaleIQ', html: h, deg: 36 };
}
function grow() {
  const g = C.grow;
  let h = phero({ crumb: [['Home', '/'], ['About'], ['How We Grow']], title: [g.h], leads: [g.gm_p] });
  h += sec(`<div class="wrap split"><div><h2 class="rv">${E(g.gm_h)}</h2></div><div><span class="btitle rv">What We Look For</span><h3 class="rv" style="font-size:1.9rem;margin-bottom:18px">${E(g.look_h)}</h3><ul class="checks rv">${g.look.map(x => `<li>${E(x)}</li>`).join('')}</ul></div></div>`);
  h += sec(`<div class="wrap">${secHead(E(g.pr_h))}<div style="border-top:1px solid var(--line)">${g.principles.map((p, i) => `<div class="acc rv" data-open="${i === 0}"><button aria-expanded="${i === 0}"><span class="t">${E(p.t)}<span class="s">${E(p.s)}</span></span><svg viewBox="0 0 24 24"><path d="M4 9l8 7 8-7"/></svg></button><div class="acc-p"><div><p>${E(p.d)}</p></div></div></div>`).join('')}</div></div>`);
  h += sec(`<div class="wrap split"><div><h2 class="rv">${E(g.why_h)}</h2></div><ul class="checks rv">${g.why.map(x => `<li>${E(x)}</li>`).join('')}</ul></div>`, { cls: 'dark', scene: 'none' });
  h += sec(`<div class="wrap">${secHead(E(g.num_h))}<div class="stats4">${[['715', 'Global energy experts'], ['250', 'Years of cumulative energy tech & leadership experience'], ['378', 'Projects delivered'], ['171', 'Customers in energy and associated companies']].map(s => `<div class="rv"><strong><span class="cnt" data-to="${s[0]}">0</span>+</strong><span>${E(s[1])}</span></div>`).join('')}</div></div>`);
  return { title: 'How We Grow | ScaleIQ', html: h };
}
function founder() {
  const f = C.founder;
  let h = sec(`<div class="wrap" style="padding-top:150px">${'<div class="letter">' + crumb([['Home', '/'], ['People & Culture'], ["Founder's Note"]])}<div style="margin-top:44px"></div><h1 class="letter-h rv">A Note From Our Founder</h1><p class="letter-open rv">${E(f.h)}</p>${f.p.map(x => `<p class="rv">${E(x)}</p>`).join('')}<div class="sign rv"><strong>${E(f.by)}</strong><span>${E(f.role)}</span></div><div class="hero-ctas rv" style="margin-top:40px"><a class="btn btn-gold" href="#/about/leadership">Meet the rest of our leadership ${A}</a><a class="btn btn-line" href="#/about/overview">More about ScaleIQ</a></div></div></div>`, { scene: 'phero' });
  return { title: "Founder's Note | ScaleIQ", html: h };
}
/* ---------- Resources ---------- */
const caseImg = t => /^AI-Dynamis/i.test(t) ? 'udbhav-case.jpg' : /HVMS/i.test(t) ? 'hvms.jpg' : /Reservoir/i.test(t) ? 'digital-plant.jpg' : /Upstream Command/i.test(t) ? 'ogesone.jpg' : /Drilling/i.test(t) ? 'hero-plant.jpg' : /Well Intervention/i.test(t) ? 'wipa.jpg' : /Completion/i.test(t) ? 'wipa.jpg' : /Safety|Risk/i.test(t) ? 'impact.jpg' : 'engineers.jpg';
const BLOG_IMG = ['engineers.jpg', 'digital-plant.jpg', 'hero-plant.jpg', 'impact.jpg', 'ogesone.jpg', 'oges.jpg', 'udbhav-case.jpg'];
function caseStudies() { return SXRES.list('cases'); }   // V2: Case Studies and Blogs share one tabbed page (sections/resources.js)
function blogs() { return SXRES.list('blogs'); }
function blog(slug) {
  const b = C.blogs.find(x => x.slug === slug);
  if (!b) return notFound();
  const id = s => 's-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let h = phero({ crumb: [['Home', '/'], ['Resources'], ['Blogs', '/resources/blogs'], [b.title]], title: [b.title], leads: [b.sub], compact: true, cls: 'blog-hero',
    viz: `<div class="blog-viz"><img src="img/blog/${E(b.slug)}.jpg" alt="" decoding="async"></div>` });
  h = h.replace('</div><div class="ph-viz', `<div class="byline rv"><b>${E(b.author)}</b><span>·</span><span>${E(b.date)}</span><span>·</span><span>${E(b.mins)}</span></div></div><div class="ph-viz`);
  h += sec(`<div class="wrap article"><aside class="toc" aria-label="In this blog"><p class="toc-h">In this blog</p>${b.toc.map(t => `<a href="#/resources/blogs/${b.slug}" data-to="${id(t)}">${E(t)}</a>`).join('')}</aside><div class="prose">${b.sections.map(s => `<h2 id="${id(s.h)}" class="rv">${E(s.h)}</h2>${s.p.map(p => `<p class="rv">${E(p)}</p>`).join('')}`).join('')}</div></div>`);
  h += sec(`<div class="wrap"><div class="quote rv"><blockquote style="font-size:clamp(2rem,3.6vw,3rem)">${E(b.cta)}</blockquote><p class="lead" style="margin:24px auto 34px">${E(b.cta_p)}</p><div class="hero-ctas" style="justify-content:center"><a class="btn btn-gold" href="#/contact">Talk to us ${A}</a><a class="btn btn-line" href="#/services">See our services ${A}</a></div></div></div>`);
  return { title: b.title + ' | ScaleIQ', html: h };
}

/* ---------- Terms of Use and Privacy Policy (data/legal.js) ---------- */
function legal(k) {
  const L = window.SXLEGAL[k], id = i => 'lg-' + (i + 1);
  const block = b => typeof b === 'string' ? `<p>${E(b)}</p>` : Array.isArray(b) ? `<ul>${b.map(x => `<li>${E(x)}</li>`).join('')}</ul>`
    : b.s ? `<h3>${E(b.s)}</h3>` : b.c ? `<p><b>${E(b.c[0])}</b><br><a href="mailto:${E(b.c[1])}">${E(b.c[1])}</a></p>` : `<p><button type="button" class="lg-choice" data-cookie-choice>Change your cookie choice</button></p>`;
  let h = phero({ crumb: [['Home', '/'], [L.name]], title: L.h, leads: [L.lead], viz: false, compact: true, cls: 'lg-hero' }).replace('</p></div></div></section>', `</p><p class="lg-date rv">${E(L.updated)}</p></div></div></section>`);
  h += sec(`<div class="wrap article"><aside class="toc" aria-label="On this page"><p class="toc-h">On this page</p>${L.secs.map((s, i) => `<a href="#${L.path}" data-to="${id(i)}">${E(s.h)}</a>`).join('')}</aside><div class="prose lg-prose">${L.intro.map(block).join('')}${L.secs.map((s, i) => `<h2 id="${id(i)}">${E(s.h)}</h2>${s.b.map(block).join('')}`).join('')}</div></div>`, { cls: 'lg-body' });
  return { title: L.name + ' | ScaleIQ', html: h };
}

function notFound() {  return { title: 'Not found | ScaleIQ', html: sec(`<div class="wrap" style="padding-top:200px;text-align:center"><h1>Page not found</h1><p class="lead" style="margin:24px auto 36px">That page isn't part of this site.</p><a class="btn btn-gold" href="#/">Back to Home ${A}</a></div>`, { scene: 'phero' }) };
}

/* ---------- V2 inner pages (content: scaleiqglobal.ogesone.com via window.SXPG) ---------- */
const PG = () => window.SXPG;
const pgImgFall = "this.onerror=null;this.src='img/hero-plant.jpg'";
const pgCase = slug => { const S = window.SXCS || { cards: [], base: '' }, c = S.cards.find(x => x.slug === slug), m = PG().cases[slug]; if (!c || !m) return '';
  const src = /^(https?:|img\/)/.test(c.img) ? c.img : S.base + c.img;
  return `<a class="pg-case rv" href="#/resources/case-studies/${slug}"><div class="pg-case-img"><img src="${E(src)}" alt="" loading="lazy" decoding="async" onerror="${pgImgFall}"></div><div class="pg-case-body"><span class="pg-k">${E(m[0])}</span><h3>${E(c.title)}</h3><p>${E(m[1])}</p><span class="pg-more">Read full case study ${A}</span></div></a>`; };
const pgCases = (h, slugs) => sec(`<div class="wrap"><div class="sec-head"><div><h2 class="rv">${h}</h2></div><a class="pg-link rv" href="#/resources/case-studies">See all 17 case studies ${A}</a></div><div class="pg-cases">${slugs.map(pgCase).join('')}</div></div>`, { cls: 'pg-cases-sec' });
const pgChecks = arr => `<ul class="checks">${arr.map(x => `<li>${E(x)}</li>`).join('')}</ul>`;
// horizontal tabs: items [{t,...}], panel(item, i) -> html (no .rv inside panels: hidden panels never reveal)
const pgTabs = (id, items, panel, cls = '') => `<div class="pg-tabs ${cls}" data-tabs><div class="pg-tablist" role="tablist">${items.map((x, i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}"${x.model ? ` data-model="${x.model}"` : ''}>${E(x.t)}</button>`).join('')}</div>${items.map((x, i) => `<div class="pg-panel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" tabindex="0"${i ? ' hidden' : ''}>${panel(x, i)}</div>`).join('')}</div>`;
// vertical tabs with one shared visual (a 3D wire model or a photo per panel)
const pgVTabs = (id, items, panel, viz) => `<div class="pg-vt rv" data-tabs><div class="pg-tablist pg-vlist" role="tablist" aria-orientation="vertical">${items.map((x, i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}"${x.model ? ` data-model="${x.model}"` : ''}><span>${pad(i + 1)}</span>${E(x.t)}</button>`).join('')}</div><div class="pg-vbody">${viz ? `<div class="pg-vviz">${viz}</div>` : ''}<div class="pg-vpanels">${items.map((x, i) => `<div class="pg-panel" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" tabindex="0"${i ? ' hidden' : ''}>${panel(x, i)}</div>`).join('')}</div></div></div>`;
const pgFlow = (steps, cls = '') => `<ol class="pg-flow ${cls} rv" style="--n:${steps.length}">${steps.map((s, i) => `<li><i class="pg-dot">${pad(i + 1)}</i><b>${E(Array.isArray(s) ? s[0] : s)}</b>${Array.isArray(s) ? `<p>${E(s[1])}</p>` : ''}</li>`).join('')}</ol>`;
// several client quotes in one place: dots to choose, moves on by itself every 7 seconds (not while pointed at or focused, not with reduced motion)
const quoteSlides = list => sec(`<div class="wrap"><h2 class="sx-vh">What clients say</h2><div class="tq rv" data-tq><div class="tq-r">${list.map((q, i) => `<figure class="pg-quote tq-s${i ? '' : ' on'}"${i ? ' aria-hidden="true"' : ''}><blockquote>${E(q[0])}</blockquote><figcaption>${E(q[1])}</figcaption></figure>`).join('')}</div>
  <div class="tq-d">${list.map((q, i) => `<button type="button" aria-label="Show testimonial ${i + 1} of ${list.length}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div></div></div>`, { cls: 'dark tq-sec', scene: 'none' });
function tqInit() {
  const w = $('#view [data-tq]'); if (!w) return;
  const S = [...w.querySelectorAll('.tq-s')], B = [...w.querySelectorAll('.tq-d button')]; let at = 0, t = 0;
  const show = n => { at = (n + S.length) % S.length; S.forEach((s, i) => { s.classList.toggle('on', i === at); i === at ? s.removeAttribute('aria-hidden') : s.setAttribute('aria-hidden', 'true'); }); B.forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  const stop = () => clearInterval(t), play = () => { stop(); if (!reduce) t = setInterval(() => { if (!w.isConnected) return stop(); if (!w.matches(':hover') && !w.contains(document.activeElement)) show(at + 1); }, 7000); };
  B.forEach((b, i) => b.addEventListener('click', () => { show(i); play(); })); play();
}
const pgQuote = (q, by) => sec(`<div class="wrap"><figure class="pg-quote rv"><blockquote>${E(q)}</blockquote><figcaption>${E(by)}</figcaption></figure></div>`, { cls: 'dark', scene: 'none' });

/* About — one page: purpose, model, what we do, how we grow, leadership, founder's note */
/* colour chosen words gold inside headings (h1-h3) of a page's HTML; only plain-text headings are touched */
const goldWords = (html, words, tags = 'h[123]') => html.replace(new RegExp('<(' + tags + ')([^>]*)>([^<]*)</\\1>', 'g'), (m, t, a, txt) => {
  let out = txt; words.forEach(w => { out = out.replace(new RegExp('(^|[^\\w-])(' + w.replace(/[-]/g, '\\-') + ')(?=[^\\w-]|$)', 'gi'), '$1<em class="gold-t">$2</em>'); });
  return `<${t}${a}>${out}</${t}>`; });
const ABI = {   // About page line icons (24x24, stroke)
  acquire: '<circle cx="13" cy="12" r="7"/><circle cx="13" cy="12" r="2.2"/><path d="M1.5 12h5"/><path d="M4.5 9.5L7 12l-2.5 2.5"/>',
  grow: '<path d="M5 20v-5M11 20v-9M17 20V5"/><path d="M14 7.5l3-3 3 3"/>',
  connect: '<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.2 8.4l2.7 7.3M15.8 8.4l-2.7 7.3M8.5 7h7"/>',
  energy: '<path d="M13 2L4.5 13.5h6.5l-1 8.5 8.5-11.5H12l1-8.5z"/>',
  founders: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M15.5 9.5l2 2 4-4"/>',
  proven: '<path d="M12 2.5l2.4 1.8 3-.1.9 2.8 2.4 1.8-.9 2.9.9 2.8-2.4 1.8-.9 2.8-3-.1L12 21.5l-2.4-1.8-3 .1-.9-2.8-2.4-1.8.9-2.8-.9-2.9 2.4-1.8.9-2.8 3 .1z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'
};
const abIco = k => `<svg class="ab-ico" viewBox="0 0 24 24" aria-hidden="true">${ABI[k]}</svg>`;
function overview() {
  // One story, top to bottom: who we are → why we exist → our model → the two sides we work with → how we invest → proof → people → next step.
  // Copy lives in copy.js (P.aboutStory).
  const s = PG().aboutStory;
  const head = (o, cls = '') => `<div class="vs-split vs-head ${cls}"><div><h2 class="rv">${E(o.h)}</h2></div>${o.p ? `<p class="lead rv">${E(o.p)}</p>` : ''}</div>`;
  let h = phero({ crumb: [['Home', '/'], ['About']], titleHtml: E(s.hero.h), leads: [s.hero.p], viz: '<div class="co-viz ab-viz" id="v-about" role="img" aria-label="Separate tiles with company buildings and energy sites come together around one tower and form a single group"><canvas></canvas></div>', cls: 'co-head ab-head' });
  // Why ScaleIQ exists: the two sides, and the bridge between them that rises from the ScaleIQ strip (.yx, polish.css)
  const side = x => `<article class="yx-side"><img src="${x[2]}" width="396" height="346" alt="${E(x[3])}" decoding="async"><h3>${E(x[0])}</h3><p>${E(x[1])}</p></article>`;
  h += sec(`<div class="wrap"><h2 class="rv">${E(s.why.h)}</h2><div class="yx" data-yx>${side(s.why.sides[0])}<div class="yx-mid" aria-hidden="true"><i class="yx-l"></i><i class="yx-r"></i><i class="yx-v"></i><b></b></div>${side(s.why.sides[1])}
    <div class="yx-close">${E(s.why.close[0])} <em>${E(s.why.close[1])}</em>${E(s.why.close[2])}</div></div></div>`, { id: 'ab-purpose', cls: 'vs-sec yx-sec' });
  // How we close the gap: one tab per side. The visitor picks theirs and reads that side's whole story.
  const sd = s.sides;
  const tabs = `<div class="ab-tabs" data-abtabs>
      <div class="ab-tablist" role="tablist" aria-label="Who we work with">${sd.tabs.map((t, i) => `<button type="button" role="tab" id="ab-t-${t.id}" aria-controls="ab-p-${t.id}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}">${E(t.k)}</button>`).join('')}</div>
      ${sd.tabs.map((t, i) => `<div class="ab-panel" role="tabpanel" id="ab-p-${t.id}" aria-labelledby="ab-t-${t.id}" tabindex="0"${i ? ' hidden' : ''}>
        <div class="ab-pn-top"><span class="ab-pn-ico">${abIco(t.id === 'f' ? 'connect' : 'energy')}</span><h3 class="ab-pn-h">${E(t.sub)}</h3></div>
        <div class="ab-pn-l"><div class="ab-pn-b"><span class="ab-pn-k">Who they are</span><p>${E(t.who)}</p></div><div class="ab-pn-b"><span class="ab-pn-k">What holds them back</span><p>${E(t.gap)}</p></div></div>
        <div class="ab-pn-r"><span class="ab-pn-k">What ScaleIQ brings</span><ul class="ab-pn-list">${t.brings.map(b => `<li><b>${E(b[0])}</b><p>${E(b[1])}</p></li>`).join('')}</ul>
          ${t.note ? `<p class="ab-pn-note">${E(t.note)}</p>` : ''}
          <div class="ab-pn-go"><p>${E(t.start)}</p><a class="btn btn-gold" href="#${t.cta[1]}">${E(t.cta[0])} ${A}</a></div></div></div>`).join('')}
    </div>`;
  h += sec(`<div class="wrap"><div class="ab-stack-head"><h2 class="rv">${E(sd.h)}</h2></div>${tabs}</div>`, { id: 'ab-sides', cls: 'vs-sec ab-sides-sec' });
  h += sec(`<div class="wrap vs-stack"><div class="vs-stack-l"><h2 class="rv">${E(s.model.h)}</h2><p class="lead rv">${E(s.model.p)}</p>
      <button type="button" class="btn btn-lt rv" data-to="ab-invest">${E(s.model.btn)} ${A}</button></div>
    <div class="vs-stack-r">${s.model.steps.map((x, i) => `<article class="vs-card ab-step" style="--i:${i}"><div class="ab-step-top"><span class="vs-n">${pad(i + 1)}</span><span class="ab-step-ico">${abIco(x[3])}</span></div><h3>${E(x[0])}</h3><p>${E(x[1])}</p><ul class="ab-chips">${x[2].map(c => `<li>${E(c)}</li>`).join('')}</ul></article>`).join('')}</div></div>`, { id: 'ab-model', cls: 'dark vs-dark', scene: 'none' });
  h += sec(`<div class="wrap"><div class="ab-stack-head"><h2 class="rv">${E(s.principles.h)}</h2>${s.principles.p ? `<p class="lead rv">${E(s.principles.p)}</p>` : ''}</div><div class="ab-look" data-ablook><div class="ab-lk-nb" aria-hidden="true"><div class="ab-lk-nr">${s.principles.items.map((p, i) => `<span>${pad(i + 1)}</span>`).join('')}</div></div><ol class="ab-lk-ls">${s.principles.items.map((p, i) => `<li class="ab-lk-it${i ? '' : ' on'}"><h3><b aria-hidden="true">${pad(i + 1)}</b>${E(p[0])}</h3><p>${E(p[1])}</p></li>`).join('')}</ol></div></div>`, { id: 'ab-invest', cls: 'vs-sec' });
  h += sec(`<div class="wrap">${secHead(E(s.proof.h))}<div class="ab-proof-n ab-live">${s.proof.nums.map(n => `<div class="ab-num rv"><strong><span class="cnt" data-to="${n[0]}">0</span><i>+</i></strong><span>${E(n[1])}</span></div>`).join('')}</div></div>`, { id: 'ab-proof', cls: 'vs-sec ab-proof-sec' });
  h += sec(`<div class="wrap"><div class="ab-lead rv"><div><h3>${E(s.lead.h)}</h3><p>${E(s.lead.p)}</p></div><div class="ab-lead-cta"><a class="btn btn-lt" href="#${s.lead.cta[1]}">${E(s.lead.cta[0])} ${A}</a><a class="btn btn-line" href="#${s.lead.cta2[1]}">${E(s.lead.cta2[0])} ${A}</a></div></div></div>`, { id: 'ab-leaders', cls: 'ab-lead-sec' });
  h = goldWords(h, ['ScaleIQ universe']);
  return { title: 'About | ScaleIQ', html: h };
}

const pgIni = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
const pgPhoto = n => PG().leadership.photos[n];
const pgFace = n => `<span class="pg-face" title="${E(n)}">${pgPhoto(n) ? `<img src="${E(pgPhoto(n))}" alt="" loading="lazy" onerror="this.remove()">` : ''}<i>${E(pgIni(n))}</i></span>`;
function leadership() {
  // Scroll scene (desktop): the first screen shows the founder's portrait large, beside his name and the opening line
  // of his note. Scrolling (pinned) shrinks the portrait into the middle of a row of five while the four other
  // leaders slide out from behind it, left and right. Phones and reduced motion get the finished row, no pinning.
  // The founder's note follows, collapsed to its opening; tapping "Read the full note" opens it in place.
  const l = C.leadership, L = PG().leadership, [f, ...rest] = l.leaders, LI = L.linkedin || {}, fn = C.founder;
  const IN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"/></svg>';
  const li = n => LI[n] ? `<a class="lxs-in" href="${E(LI[n])}" target="_blank" rel="noopener noreferrer" aria-label="${E(n)} on LinkedIn (opens in a new tab)">${IN}</a>` : '';
  const card = (p, k) => `<article class="lxs-card${k === 'f' ? ' is-f' : ''}" data-k="${k}" tabindex="0" aria-pressed="false" aria-label="${E(p[0])}, ${E(p[1])}"><div class="lxs-ph">${pgPhoto(p[0]) ? `<img src="${E(pgPhoto(p[0]))}" alt="${E(p[0])}, ${E(p[1])}" loading="${k === 'f' ? 'eager' : 'lazy'}">` : ''}${li(p[0])}</div>
      <div class="lxs-cap"><h3>${E(p[0])}</h3><p>${E(p[1])}</p></div></article>`;
  const row = [card(rest[0], 'l1'), card(rest[1], 'l0'), card(f, 'f'), card(rest[2], 'r0'), card(rest[3], 'r1')].join('');
  const bold = x => E(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  let h = sec(`<div class="lxs" id="lxs">
      <div class="wrap lxs-intro">${crumb([['Home', '/'], ['People & Culture'], ['Leadership']])}
        <p class="lxs-name">${E(f[0])}</p><p class="lxs-quote">${E(fn.h)}</p><p class="lxs-why">${E(l.why)}</p>
        <button type="button" class="btn btn-lt" data-fn-open>Read the founder's note ${A}</button></div>
      <div class="wrap lxs-head"><h1>The Leadership</h1><p class="lead">${E(l.intro)}</p></div>
      <h2 class="sx-vh">Leadership team</h2><div class="wrap lxs-row">${row}</div></div>`, { cls: 'lxs-sec', id: 'lx-scene' });
  // the founder's note: opening shown, the rest opens in place (no second portrait: his photo is in the scene above)
  h += sec(`<div class="wrap fn-wrap"><div class="fn-l"><blockquote class="rv">${E(fn.h)}</blockquote>
      <div class="fn-sig rv"><div><b>${E(fn.by)}</b><span>${E(fn.role)}</span></div>${li(f[0])}</div></div>
    <div class="fn-r"><p class="fn-first rv">${bold(fn.p[0])}</p>
      <div class="fn-more" id="fn-more" inert><div>${fn.p.slice(1).map(x => `<p>${bold(x)}</p>`).join('')}</div></div>
      <button type="button" class="fn-toggle rv" aria-expanded="false" aria-controls="fn-more" data-fn-toggle><span>Read the full note</span><i aria-hidden="true"></i></button></div></div>`, { id: 'ab-note', cls: 'dark fn-sec', scene: 'none' });
  h += sec(`<div class="wrap">${secHead(E(L.approach_h))}<div class="pg-three light">${L.approach.map(a => `<div class="rv"><h3>${E(a.t)}</h3><p>${E(a.d)}</p></div>`).join('')}</div></div>`, { cls: 'lx-approach' });
  return { title: 'Leadership | ScaleIQ', html: h };
}
/* Leadership: the founder's note opens in place; the scroll scene runs on wide screens with motion allowed */
function fnOpen(open, scroll) {
  const m = $('#fn-more'), b = $('[data-fn-toggle]'); if (!m || !b) return;
  m.classList.toggle('open', open); m.inert = !open; b.setAttribute('aria-expanded', open); b.querySelector('span').textContent = open ? 'Close the note' : 'Read the full note';
  // Re-measure the page only once nothing is moving: a refresh while a scroll is running leaves the pinned
  // scene stuck at its end offset, so the first screen shows blank when the reader scrolls back up.
  // ScrollTrigger measures by jumping the page to the top and back; with the site's CSS smooth scrolling on, that jump
  // animates and the pinned scene is measured in the wrong place. Measure with smooth scrolling switched off.
  const remeasure = () => setTimeout(() => { const de = document.documentElement, sb = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; ScrollTrigger.refresh(); de.style.scrollBehavior = sb; }, 80);
  if (!scroll) { setTimeout(remeasure, 560); return; }
  const n = $('#ab-note'), to = n.getBoundingClientRect().top + scrollY - 80;
  if (reduce) { window.scrollTo(0, to); setTimeout(remeasure, 560); return; }
  // a tween rather than native smooth scrolling, which can stall on the long pinned scene
  const de = document.documentElement, sb = de.style.scrollBehavior, o = { y: scrollY };
  de.style.scrollBehavior = 'auto';
  gsap.to(o, { y: to, duration: Math.min(1.6, Math.max(.8, Math.abs(to - scrollY) / 1800)), ease: 'power2.inOut',
    onUpdate: () => window.scrollTo(0, o.y), onComplete: () => { de.style.scrollBehavior = sb; remeasure(); } });
}
function initLeaders() {
  // every ScrollTrigger re-measure (resize included) runs with CSS smooth scrolling off, so pinned scenes are measured
  // where they really are; registered once for the whole site
  if (!window.__stSmooth) { window.__stSmooth = 1; const de = document.documentElement; let sb = '';
    ScrollTrigger.addEventListener('refreshInit', () => { sb = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; });
    ScrollTrigger.addEventListener('refresh', () => { de.style.scrollBehavior = sb; }); }
  if (!$('#lxs')) return;
  $$('[data-fn-toggle]').forEach(b => b.addEventListener('click', () => fnOpen(b.getAttribute('aria-expanded') !== 'true')));
  $$('[data-fn-open]').forEach(b => b.addEventListener('click', () => fnOpen(true, true)));
  // tap a leader to highlight them (the others step back); tap again, or anywhere else, to clear
  const row = $('.lxs-row'), cards = $$('.lxs-card', row);
  const pick = c => { const on = c && !c.classList.contains('is-active'); cards.forEach(x => { const a = on && x === c; x.classList.toggle('is-active', a); x.setAttribute('aria-pressed', a); }); row.classList.toggle('has-active', !!on); };
  cards.forEach(c => { c.addEventListener('click', e => { if (e.target.closest('a')) return; pick(c); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } }); });
  document.addEventListener('click', e => { if (row.isConnected && !e.target.closest('.lxs-card')) pick(null); });
  if (window.__lxmm) window.__lxmm.revert();
  const mm = window.__lxmm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    const box = $('#lxs'); if (!box) return;   // Leadership is no longer open: a later resize must not rebuild its scene
    const F = $('.lxs-card.is-f', box), fph = $('.lxs-ph', F);
    const others = { l0: $('[data-k=l0]', box), r0: $('[data-k=r0]', box), l1: $('[data-k=l1]', box), r1: $('[data-k=r1]', box) };
    box.classList.add('is-scene');
    // where the portrait sits on the first screen: right of the intro, filling most of the height
    // measured against the scene box (pinned at the top of the screen while it plays), never the viewport,
    // so a re-measure while the scene is scrolled away still gives the right first-screen position
    const row = $('.lxs-row', box), TOP = 150, BOTTOM = 150;
    const start = () => { const r = fph.getBoundingClientRect(), b = box.getBoundingClientRect(), right = row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight),
        img = $('img', fph), nat = (img && img.naturalHeight) || 425,
        s = Math.max(1, Math.min(nat * 1.3, innerHeight - TOP - BOTTOM) / r.height), w = r.width * s, h = r.height * s;
      return { s, x: (right - w / 2) - (r.left + r.width / 2), y: TOP - (r.top - b.top) }; };
    let st = start();
    // cards scale from their top edge, so the large portrait's top lands exactly on the 150px line;
    // each other leader starts centred behind it at 60% of its size
    gsap.set([F, ...Object.values(others)], { transformOrigin: '50% 0%' });
    const fromF = (k) => { const c = others[k].querySelector('.lxs-ph').getBoundingClientRect(), r = fph.getBoundingClientRect(), b = box.getBoundingClientRect(),
        right = row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight), w = r.width * st.s;
      return { x: (right - w / 2) - (c.left + c.width / 2), y: TOP + (r.height * st.s - c.height * st.s * .6) / 2 - (c.top - b.top) }; };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: box, start: 'top top', end: '+=220%', pin: true, scrub: 1, invalidateOnRefresh: true,
      // once the reader starts (or reverses) the hand-off and pauses, it plays through to the end, so the move is seen
      snap: { snapTo: [0, 1], directional: true, duration: { min: .8, max: 1.4 }, delay: .08, ease: 'power2.inOut' }, onRefreshInit: () => { gsap.set([F, ...Object.values(others)], { clearProps: 'transform' }); st = start(); } } });
    tl.fromTo(F, { x: () => st.x, y: () => st.y, scale: () => st.s }, { x: 0, y: 0, scale: 1, ease: 'power2.inOut', duration: .7 }, 0)
      .fromTo('.lxs-intro', { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: .2, ease: 'power1.in' }, 0)
      .fromTo('.lxs-intro', { pointerEvents: 'auto' }, { pointerEvents: 'none', duration: .01 }, .18);
    [['l0', .2, -4], ['r0', .2, 4], ['l1', .3, -7], ['r1', .3, 7]].forEach(([k, at, rot]) => {
      tl.fromTo(others[k], { x: () => fromF(k).x, y: () => fromF(k).y, scale: () => st.s * .6, rotate: rot, opacity: 0 },
        { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, ease: 'power3.out', duration: k[1] === '0' ? .54 : .58 }, at);
    });
    tl.fromTo('.lxs-head', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out' }, .45)
      .fromTo('.lxs-card .lxs-cap', { opacity: 0 }, { opacity: 1, duration: .25 }, .6)
      // the founder's LinkedIn icon would scale up with his large portrait, so it appears once his card is in the row
      .fromTo('.lxs-card.is-f .lxs-in', { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, .62)
      .to({}, { duration: .15 });
    return () => box.classList.remove('is-scene');
  });
  if (location.hash.indexOf('founders-note') > -1) setTimeout(() => fnOpen(true, false), 300);
}
/* line-art for the three "how we work" cards (drawn here, so no image files): fan, ring of rays, twisted loop */
/* Our Culture card visuals: small product-style UI scenes (layered panels, like a software site's illustrations),
   one per idea. Labels describe the idea only; there are no figures or claims in them.
   0 decisions close to the work: a team board with three people, one owned task and its progress
   1 depth in one domain: one problem taken down through layers to the root cause
   2 sharing what works: two companies in the group joined by one link */
function cxArt(k) {
  const av = (t, c = '') => `<i class="cu-av ${c}">${t}</i>`;
  const chk = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg>';
  let h = '';
  if (k === 0) {
    // Each company keeps its own way: a company profile where leaders, team, clients and IP all stay its own
    h = `<div class="cu-panel cu-main"><div class="cu-bar"><b>Company in the group</b><span class="cu-pill">Independent</span></div>
        <ul class="cu-list"><li>${chk}Its own leaders</li><li>${chk}Its own team</li><li>${chk}Its own clients and IP</li></ul></div>
      <div class="cu-panel cu-float cu-f1 cu-back"><i class="cu-mark" aria-hidden="true"></i><small>Backed by ScaleIQ</small></div>`;
  } else if (k === 1) {
    // Specialists in one part of energy: energy, narrowed step by step to one specialism
    h = `<div class="cu-depth">${['Energy', 'Upstream', 'Drilling', 'Completion design'].map((t, i) => `<div class="cu-layer${i === 3 ? ' g' : ''}" style="--i:${i}"><span>${String(i + 1).padStart(2, '0')}</span><b>${t}</b>${i === 3 ? '<em>Specialism</em>' : ''}</div>`).join('')}</div>
      <div class="cu-probe" aria-hidden="true"><i></i></div>`;
  } else {
    // Companies work together: two specialists brought onto one project for one energy company
    h = `<div class="cu-panel cu-cap"><div class="cu-bar"><b>Drilling company</b><span class="cu-dot"></span></div>
        <svg class="cu-chart" viewBox="0 0 120 50" aria-hidden="true"><path class="a" d="M0 44C20 40 30 36 46 30S78 14 120 6V50H0Z"/><path class="ln" d="M0 44C20 40 30 36 46 30S78 14 120 6"/></svg><small>Brings the domain</small></div>
      <div class="cu-link" aria-hidden="true"><i></i></div><span class="cu-share">Joint project</span>
      <div class="cu-panel cu-eng"><div class="cu-bar"><b>Data &amp; AI company</b><span class="cu-dot g"></span></div>
        <div class="cu-code"><i style="--w:70%"></i><i class="g" style="--w:46%"></i><i style="--w:84%"></i><i style="--w:58%"></i></div><small>Brings the models</small></div>`;
  }
  return `<div class="cx-art cu cu-${k}" aria-hidden="true">${h}</div>`;
}
/* Whom We Serve "Why teams choose" card visuals: icons with one-word labels.
   One large navy tile with a gold icon in the centre, four related icons around it, joined by dotted gold lines.
   0 industry understanding: energy site + operations, compliance, workflows, monitoring
   1 technical expertise and execution: engineering (code) + architecture layers, settings, launch, delivered
   2 a team that works around your requirements: your team + objectives, adapting, conversation, fit */
const WY_IC = {
  rig: '<path d="M12 3L8 19M12 3l4 16M9.6 12h4.8M7 19h10M5 21.5h14M10.4 8h3.2"/><circle cx="12" cy="2.5" r=".6"/>',
  factory: '<path d="M3 21V11l5 3v-3l5 3V7l8 4v10z"/><path d="M7 17.5h2M11.5 17.5h2M16 17.5h2"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  flow: '<rect x="3.5" y="4" width="6.5" height="5" rx="1.2"/><rect x="14" y="15" width="6.5" height="5" rx="1.2"/><path d="M6.8 9v4.5a2 2 0 0 0 2 2H14"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2"/>',
  code: '<path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.2 5.5l-2.4 13"/>',
  layers: '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12.5l8.5 4.5 8.5-4.5"/><path d="M3.5 16.5L12 21l8.5-4.5"/>',
  gear: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>',
  rocket: '<path d="M9.5 14.5C11 9 15 5 20.5 3.5 19 9 15 13 9.5 14.5z"/><path d="M9.5 14.5L7 12l2.5-3H6L3.5 11.5M9.5 14.5L12 17l3-2.5V18l-2.5 2.5"/><path d="M6 18c-1 .5-1.8 1.5-2 3 1.5-.2 2.5-1 3-2"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 4.9-5.2"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19.5c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5"/><path d="M15.5 5.3a3 3 0 0 1 0 5.4M17 14.3c2 .7 3.5 2.6 3.5 5.2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  sliders: '<path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle cx="15" cy="6.5" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  chat: '<path d="M4 5h16v10.5H10L5.5 19.5V15.5H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  puzzle: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>'
};
const WY_SET = [[['rig', 'Energy'], ['factory', 'Operations'], ['shield', 'Compliance'], ['flow', 'Workflows'], ['gauge', 'Challenges']],
  [['code', 'Engineering'], ['layers', 'Architecture'], ['gear', 'Technology'], ['rocket', 'Delivery'], ['check', 'Standards']],
  [['team', 'Client'], ['target', 'Objectives'], ['sliders', 'Flexibility'], ['chat', 'Communication'], ['puzzle', 'Partnership']]];
function wyArt(k) {
  const ic = (n, c) => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${WY_IC[n]}</svg>`;
  const [hub, ...sat] = WY_SET[k];
  const POS = [[20, 26], [80, 26], [20, 74], [80, 74]];
  return `<div class="wy2-art wyi" aria-hidden="true">
    <svg class="wyi-lines" viewBox="0 0 100 100" preserveAspectRatio="none">${POS.map(([x, y]) => `<line x1="50" y1="50" x2="${x}" y2="${y}"/>`).join('')}</svg>
    <span class="wyi-hub">${ic(hub[0], 'wyi-ic')}<b class="wyi-lbl">${hub[1]}</b></span>
    ${sat.map((n, i) => `<span class="wyi-chip" style="left:${POS[i][0]}%;top:${POS[i][1]}%;--i:${i}">${ic(n[0], 'wyi-ic')}<b class="wyi-lbl">${n[1]}</b></span>`).join('')}
  </div>`;
}
function culture() {
  // Split header, then three stepped cards with UI scenes, then a close that leads to Join Us.
  // The founder quote band and the "Life at ScaleIQ" photo row were removed (Dec 2026): the founder's note now lives
  // on Leadership, and the photos were stand-ins, not ScaleIQ's own.
  const c = C.culture;
  let h = sec(`<div class="wrap"><div class="vs-hero cx-hero">${crumb([['Home', '/'], ['People & Culture'], ['Our Culture']])}
    <div class="vs-split"><h1 class="rv">${E(c.h)}</h1><div>${c.p.map(x => `<p class="lead rv">${E(x)}</p>`).join('')}</div></div></div></div>`, { cls: 'vs-hero-sec cx-hero-sec' });
  h += sec(`<div class="wrap"><h2 class="sx-vh">What we share</h2><div class="cx-steps">${c.items.map((x, i) => `<article class="cx-step rv" style="--s:${i}">
      <div class="cx-pic">${cxArt(i)}<span class="cx-n">${E(x.n)}</span><h3>${E(x.t)}</h3></div><p>${E(x.d)}</p></article>`).join('')}</div></div>`, { cls: 'cx-steps-sec' });
  h += sec(`<div class="wrap vs-close"><h2 class="rv">${E(c.close_h)}</h2><p class="lead rv">${E(c.close_p)}</p><a class="btn btn-gold rv" href="#/about/join-us">See open roles ${A}</a></div>`, { cls: 'vs-close-sec cx-close' });
  h = goldWords(h, ['ScaleIQ universe'], 'h[123]|p');
  return { title: 'Our Culture | ScaleIQ', html: h };
}
/* Join Us hero picture: product-style panels in the Culture-card style. A person's profile is matched to teams
   across the group; a small panel shows the group's size. Labels describe the idea; no job is claimed as open. */
function joinArt() {
  const av = (t, c = '') => `<i class="cu-av ${c}">${t}</i>`;
  const team = (t, sub, m) => `<div class="cu-panel jx-team${m ? ' m' : ''}"><div class="cu-bar"><b>${t}</b>${m ? '<span class="cu-pill">Good fit</span>' : '<span class="cu-dot"></span>'}</div><small>${sub}</small></div>`;
  return `<div class="cu jx-art" aria-hidden="true">
    <svg class="jx-lines" viewBox="0 0 400 400" preserveAspectRatio="none"><path d="M188 160C206 160 204 84 220 84"/><path d="M188 176C206 176 204 200 220 200"/><path d="M188 192C206 192 204 314 220 314"/></svg>
    <div class="cu-panel jx-me"><div class="cu-row">${av('Y', 'g')}<div><b>Your profile</b><small>Production engineer · 9 yrs</small></div></div>
      <div class="jx-chips"><span>Production</span><span>Data &amp; AI</span><span>Field ops</span></div></div>
    <div class="jx-teams">${team('Production analytics', 'A company in the group', true)}${team('Drilling software', 'A company in the group')}${team('Corporate development', 'ScaleIQ')}</div>
    <div class="cu-panel jx-stat"><b>715+</b><small>energy technology experts across the group</small></div></div>`;
}
function join() {
  const j = C.join;
  let h = phero({ crumb: [['Home', '/'], ['People & Culture'], ['Join Us']], title: [j.h], leads: [j.p], btns: `<button type="button" class="btn btn-gold" data-to="jx-roles">Find where you fit ${A}</button>`, viz: joinArt(), cls: 'jx-hero' });
  // the culture part of the page (Our Culture was merged in here, Dec 2026): three product-style card pictures
  h += sec(`<div class="wrap">${secHead(E(j.how_h))}<p class="lead rv jx-find-p">${E(j.how_p)}</p><div class="cx-steps">${j.how.map((x, i) => `<article class="cx-step rv" style="--s:${i}">
      <div class="cx-pic">${cxArt(i)}<span class="cx-n">${pad(i + 1)}</span><h3>${E(x.t)}</h3></div><p>${E(x.d)}</p></article>`).join('')}</div></div>`, { id: 'jx-how', cls: 'cx-steps-sec jx-how' });
  h = goldWords(h, ['ScaleIQ universe'], 'p');
  h += sec(`<div class="wrap">${secHead(E(j.find_h))}<p class="lead rv jx-find-p">${E(j.find_p)}</p>${pgVTabs('area', j.areas, x => `<div class="jx-area"><h3>${E(x.h)}</h3><p>${E(x.p)}</p>${pgChecks(x.b)}
      <div class="jx-open"><div class="jx-st"><i class="jx-dot" aria-hidden="true"></i><div><b>${E(j.none_h)}</b><p>${E(j.none_p)}</p></div></div><a class="btn btn-gold" href="#/contact">${E(j.none_cta)} ${A}</a></div></div>`)}
    <div class="jx-any rv"><div><b>${E(j.any_h)}</b><p>${E(j.any_p)}</p></div><a class="btn btn-line" href="#/contact">${E(j.any_cta)} ${A}</a></div></div>`, { id: 'jx-roles', cls: 'jx-roles' });
  h += sec(`<div class="wrap split"><div><h2 class="rv">${E(j.every_h)}</h2></div><div class="rv">${pgChecks(j.every)}</div></div>`, { cls: 'dark', scene: 'none' });
  return { title: 'Join Us | ScaleIQ', html: h };
}

/* Portfolio */
function companies() {
  const o = C.companies.oges, P = PG();
  const CS = ['hvms-heavy-vehicle-management', 'udbhav-ai-innovation-ecosystem', 'well-intervention-planning-unit-utilization', 'ai-reservoir-modelling', 'upstream-command-control-center'].map(s => OG_CASES.find(c => c[0] === s) || [s, (SXCS.cards.find(c => c.slug === s) || {}).title || '']);
  let h = phero({ crumb: [['Home', '/'], ['Portfolio'], ['Our Companies']], title: ['Companies that keep their name, and gain', 'everything else.'], leads: [o.intro], viz: '<div class="co-viz" id="v-company" role="img" aria-label="A glass tower comes together floor by floor and turns slowly as gold light climbs it"><canvas></canvas></div>', cls: 'stack-head co-head' });
  h += sec(`<div class="wrap"><article class="oc-oges rv"><div class="oc-txt"><span class="oc-chip">${E(o.tag)}</span><h2>${E(o.name)}</h2><p>${E(o.d)}</p><a class="oc-visit" href="https://oges.co" target="_blank" rel="noopener">Visit oges.co <span aria-hidden="true">&#8599;</span></a></div><div class="oc-img"><img src="img/portfolio/oges-visual.jpg" alt="Oges logo over a refinery at dusk" loading="lazy"></div></article></div>`, { id: 'oges' });
  // "What Oges has built": same scroll motion as "Our Model" on About: the heading stays put on the left while
  // one card per product slides up and stacks over the one before
  h += sec(`<div class="wrap"><div class="pr-head"><h2 class="rv">${E(o.built_h)}</h2></div>
    <div class="pr-stack">${P.products.map((p, i) => `<article class="pr-card" style="--i:${i}"><div class="pr-img"><img src="img/portfolio/${p.k}.jpg" alt="${E(p.n)}" loading="lazy"></div><div class="pr-body"><span class="pr-n">${pad(i + 1)}</span><h3>${E(p.n)}</h3><p>${E(p.d)}</p><ul class="pr-dots">${p.b.map(b => `<li>${E(b)}</li>`).join('')}</ul></div></article>`).join('')}</div></div>`, { cls: 'pr-sec' });
  h += sec(`<div class="wrap split stack-head"><div><h2 class="rv">${E(o.change_h)}</h2></div><div>${o.change_p.map((x, i) => `<p class="lead rv${i === o.change_p.length - 1 ? ' pg-pull' : ''}">${E(x)}</p>`).join('')}</div></div>`, { cls: 'dark oc-change', scene: 'none' });
  h += sec(`<div class="wrap"><div class="sec-head"><div><h2 class="rv">Proof, not a <em class="gold-t">pitch deck</em></h2></div><a class="pg-link rv" href="#/resources/case-studies">See all case studies ${A}</a></div>${CASERING.html(CS)}
     <div class="rv" style="margin-top:20px;text-align:center"><a class="btn btn-gold" href="#/contact/founders">See what's next for your company ${A}</a></div></div>`, { cls: 'cr-sec' });
  return { title: 'Our Companies | ScaleIQ', html: h, deg: 0 };
}

/* Impact & Growth, "For the Industry": a scroll-driven energy site (sections/diorama.js → DIORAMA.site) beside a project dashboard.
   Every figure in the dashboard comes from this site's own case studies; areas without published figures show their projects only. */
const IX_AREAS = [
  { q: 'What has ScaleIQ delivered in reservoir and subsurface work?', cases: c => c.cat === 'Upstream AI & Analytics', out: [['95%', 'production forecast accuracy'], ['6 weeks → 3 days', 'reservoir modeling turnaround']] },
  { q: 'What has ScaleIQ delivered in drilling and completions?', cases: c => c.slug === 'drilling-optimization-predictive-analytics' || c.cat === 'Completion Engineering', out: [['35%', 'less non-productive time'], ['20%', 'better rate of penetration'], ['15%', 'cost savings per well'], ['Up to 50%', 'less completion design time']] },
  { q: 'What has ScaleIQ delivered for fleet and field operations?', cases: c => c.slug === 'hvms-heavy-vehicle-management' || c.slug === 'upstream-command-control-center', out: [['30%', 'lower operating cost per kilometer'], ['35%', 'higher asset utilization'], ['40%', 'faster executive decisions'], ['25%', 'less unplanned downtime']] },
  { q: 'What has ScaleIQ delivered for safety and risk?', cases: c => c.cat === 'HSEQ', out: [] },
  { q: 'What has ScaleIQ delivered for well intervention?', cases: c => c.cat === 'Well Operations', out: [] },
  { q: 'What has ScaleIQ delivered for innovation programs?', cases: c => c.slug === 'udbhav-ai-innovation-ecosystem', out: [] }];
const ixPanel = (cats, i) => { const a = IX_AREAS[i], c = cats[i], list = ((window.SXCS && SXCS.cards) || []).filter(a.cases), n = list.length;
  const ans = `${n} delivered project${n === 1 ? '' : 's'}: ${list.slice(0, 2).map(x => x.sub).join(' and ')}${n > 2 ? `, plus ${n - 2} more` : ''}.` + (a.out.length ? ` Reported results include ${a.out[0][0]} ${a.out[0][1]}.` : ' Results are set out in each case study.');
  return `<div class="ix-p" data-i="${i}">
    <div class="ix-row"><div class="ix-tile ix-area"><small>Area ${String(i + 1).padStart(2, '0')} of ${String(cats.length).padStart(2, '0')}</small><b>${E(c.t)}</b><p>${E(c.d)}</p></div>
      <div class="ix-tile ix-count"><small>Projects delivered</small><b>${n}</b><span class="ix-meter">${Array.from({ length: 5 }, (_, k) => `<i${k < n ? ' class="on"' : ''}></i>`).join('')}</span></div></div>
    ${a.out.length ? `<div class="ix-tile"><small>Reported results</small><div class="ix-outs">${a.out.map(o => `<div><b>${E(o[0])}</b><span>${E(o[1])}</span></div>`).join('')}</div></div>` : ''}
    <div class="ix-tile ix-list"><small>Projects</small>${list.map(x => `<a href="#/resources/case-studies/${E(x.slug)}"><span>${E(x.sub)}</span><em>Delivered</em></a>`).join('')}</div>
    <div class="ix-tile ix-ai"><small>Ask ScaleIQ · example</small><p class="ix-q">${E(a.q)}</p><p class="ix-a">${E(ans)}</p><span class="ix-src">Answers come from ScaleIQ's published case studies.</span></div></div>`; };
const ixStage = cats => { if (!window.DIORAMA || !DIORAMA.site) return '';
  const st = DIORAMA.site(); window.__IX = st; const N = cats.length, pad2 = i => String(i + 1).padStart(2, '0');
  // same scroll motion as "Our Model" on About: the site stays pinned on the left while one card per area
  // slides up on the right and stacks over the one before; the site zooms to the area of the top card
  return `<div class="ix2"><div class="ix2-left"><div class="ix2-stick"><div class="ix-view" data-dz3="site">${st.svg}<span class="ix-pin-l" aria-hidden="true"><i></i><b></b></span>
      <div class="ix2-bar"><span class="ix2-cnt"><b>01</b> / ${String(N).padStart(2, '0')}</span><span class="ix2-name">${E(cats[0].t)}</span><span class="ix2-prog"><i></i></span></div></div></div></div>
    <div class="ix2-stack">${cats.map((c, i) => { const n = parseInt(c.n, 10) || 0; return `<article class="ix2-card" style="--i:${i}" data-i="${i}">
      <div class="ix2-top"><span class="ix2-n">${pad2(i)}</span><span class="ix2-k">Operational area</span></div>
      <h3>${E(c.t)}</h3><p>${E(c.d)}</p>
      <div class="ix2-foot"><div class="ix2-meter" role="img" aria-label="${E(c.n)}">${Array.from({ length: 5 }, (_, k) => `<i${k < n ? ' class="on"' : ''}></i>`).join('')}</div><span class="ix2-count"><b>${n}</b> ${n === 1 ? 'project' : 'projects'} delivered</span>
        <a class="ix2-link" href="#/resources/case-studies">Case studies <span aria-hidden="true">→</span></a></div></article>`; }).join('')}</div></div>`; };
function ixInit() {
  if (window.__ixOff) { window.__ixOff(); window.__ixOff = null; }
  const root = $('.ix2'), st = window.__IX; if (!root || !st) return;
  const svg = $('.ix-svg', root), view = $('.ix-view', root), pin = $('.ix-pin-l', root), cards = $$('.ix2-card', root), halos = $$('.ix-halo', root);
  const cnt = $('.ix2-cnt b', root), nm = $('.ix2-name', root), bar = $('.ix2-prog i', root), names = cards.map(c => c.querySelector('h3').textContent), N = cards.length, full = st.vb.slice();
  let cur = -1, vb = full.slice(), goal = full.slice(), raf = 0;
  const fit = r => { const ar = view.clientWidth / Math.max(1, view.clientHeight); let [x, y, w, h] = r; if (w / h > ar) { const nh = w / ar; y -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x -= (nw - w) / 2; w = nw; } return [x, y, w, h]; };
  const target = i => { const z = st.zones[i], m = .7; return fit([z.x - z.w * m / 2, z.y - z.h * m / 2, z.w * (1 + m), z.h * (1 + m)]); };
  const apply = () => { svg.setAttribute('viewBox', vb.map(v => v.toFixed(1)).join(' ')); const z = st.zones[cur], r = view.getBoundingClientRect(), sx = r.width / vb[2], sy = r.height / vb[3];
    pin.style.transform = `translate(${((z.pin[0] - vb[0]) * sx).toFixed(1)}px,${((z.pin[1] - vb[1]) * sy).toFixed(1)}px)`; };
  const loop = () => { let d = 0; vb = vb.map((v, k) => { const n = v + (goal[k] - v) * .085; d += Math.abs(goal[k] - n); return n; }); apply(); raf = d > .5 ? requestAnimationFrame(loop) : 0; };
  const set = (i, instant) => { if (i === cur) return; cur = i; goal = target(i);
    halos.forEach((h, k) => h.classList.toggle('on', k === i)); cards.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('past', k < i); });
    cnt.textContent = String(i + 1).padStart(2, '0'); nm.textContent = names[i]; bar.style.width = ((i + 1) / N * 100) + '%'; pin.querySelector('b').textContent = names[i]; pin.classList.add('on');
    if (instant || reduce) { vb = goal.slice(); apply(); } else if (!raf) raf = requestAnimationFrame(loop); };
  // the active area is the last card that has reached its resting place in the stack
  const onScroll = () => { let a = 0; const line = innerHeight * .5; cards.forEach((c, k) => { if (c.getBoundingClientRect().top <= line) a = k; }); set(a); };
  const onResize = () => { goal = target(cur); vb = goal.slice(); apply(); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize);
  set(0, true); onScroll();
  window.__ixOff = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); if (raf) cancelAnimationFrame(raf); };
}

/* Impact & Growth, "For the Company": one plant shown before and after joining ScaleIQ, same camera; drag the divider to compare */
const baCompare = m => { if (!window.DIORAMA || !DIORAMA.compare) return '';
  const c = DIORAMA.compare();
  // frame the plant so the ScaleIQ hub sits clearly on the After side of a centred divider: pull back 5% and move the scene right
  { const [x, y, w, h] = c.vb.split(/\s+/).map(Number), k = 1.05, W = w * k, H = h * k; c.vb = [x - (W - w) / 2 - W * .075, y - (H - h) / 2, W, H].map(v => v.toFixed(0)).join(' '); }
  const AR = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18M7.5 7.5 3 12l4.5 4.5M16.5 7.5 21 12l-4.5 4.5"/></svg>`;
  return `<div class="ba3" data-dz3="ba" style="--p:50%">
      <svg class="ba3-s ba3-a" viewBox="${c.vb}" role="img" aria-label="Energy company infrastructure before ScaleIQ: isolated server sheds, broken pipe runs, idle trucks, empty tank pads and warning beacons"><g class="dz-flat">${c.before}</g><g class="dz-ov">${c.ovA}</g></svg>
      <svg class="ba3-s ba3-b" viewBox="${c.vb}" role="img" aria-label="The same infrastructure after joining ScaleIQ: connected systems, a shared engineering and data hub, a continuous pipe rack, working fleet and added capacity"><g class="dz-flat">${c.after}</g><g class="dz-ov">${c.ovB}</g></svg>
      <span class="ba3-hub" aria-hidden="true"><b>ScaleIQ</b></span><button type="button" class="ba3-lab ba3-la" data-to="100">Before<span class="ba3-full"> ScaleIQ</span></button><button type="button" class="ba3-lab ba3-lb" data-to="0">After<span class="ba3-full"> ScaleIQ</span></button>
      <div class="ba3-h" role="slider" tabindex="0" aria-label="Drag to compare before and after ScaleIQ" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i><span>${AR}</span></div></div>
    ${m.ba ? igLedger(m.ba) : `<div class="ba3-lists"><div><h4>Before ScaleIQ</h4><ul>${m.before.map(x => `<li>${E(x)}</li>`).join('')}</ul></div><div><h4>After ScaleIQ</h4><ul>${m.after.map(x => `<li>${E(x)}</li>`).join('')}</ul></div></div>`}`; };
/* Impact & Growth: "Before ScaleIQ. After ScaleIQ." as two short films (sections/ig-movie.js, approved prototype 2 Dec 2026).
   Two wide screens play the same six chapters in step (Capital, Infrastructure, Market reach, Talent, Know-how, Delivery):
   the company alone on the left, the same company inside ScaleIQ on the right. A chapter strip sits under the screens,
   then the six points as text, then "What doesn't change". */
const igFilm = m => { const scr = (k, t) => `<figure class="igf-scr igf-${k}"><div class="igf-frame"><div class="igf-view"><canvas aria-hidden="true"></canvas><div class="mv-fade"></div>
      <span class="igf-badge">${t}</span><figcaption class="mv-cap" aria-live="polite"><i>01</i><b>${E(m.ba[0][0])}</b><span></span></figcaption></div></div></figure>`;
  return `<div class="wrap"><div class="igf-1"><header class="igf-head"><h2 class="rv">${E(m.co_h)}</h2><p class="lead rv">${E(m.co_p)}</p></header>
    <div class="igf-screens">${scr('a', 'Before · building alone')}${scr('b', 'After · inside ScaleIQ')}</div>
    <p class="igf-ill">Illustrative animation</p>
    <div class="igf-strip"><button type="button" class="igf-pp" aria-label="Pause"></button>
      <ol class="igf-chs">${m.ba.map(([k], i) => `<li><button type="button" data-i="${i}"><span class="igf-bar"><b></b></span><i>${String(i + 1).padStart(2, '0')}</i>${E(k)}</button></li>`).join('')}</ol></div>
    </div><div class="igf-2"><ol class="igf-pts" aria-label="The six points, before and after">
      <li class="igf-pts-h" aria-hidden="true"><span></span><span>Before: building alone</span><span>After: inside ScaleIQ</span></li>
      ${m.ba.map(([k, b, a], i) => `<li data-i="${i}"><b><i>${String(i + 1).padStart(2, '0')}</i>${E(k)}</b><span class="igf-pb">${E(b)}</span><span class="igf-pa">${E(a)}</span></li>`).join('')}</ol>
    <div class="ig-keep rv"><h3>${E(m.keep_h)}</h3><p>${E(m.keep_p)}</p></div></div></div>`; };
/* Impact & Growth v4, Before/After ledger: six named points, Before column white, After column navy */
const igLedger = rows => `<div class="ig-ledger rv" role="table" aria-label="Before and after joining ScaleIQ">
    <div class="ig-lg-row ig-lg-head" role="row"><span role="columnheader"><span class="ig-sr">Area</span></span><span role="columnheader">Before: building alone</span><span role="columnheader">After: inside ScaleIQ</span></div>
    ${rows.map(([k, b, a], i) => `<div class="ig-lg-row" role="row"><b role="rowheader"><i>${String(i + 1).padStart(2, '0')}</i>${E(k)}</b><span role="cell" class="ig-lg-b">${E(b)}</span><span role="cell" class="ig-lg-a">${E(a)}</span></div>`).join('')}</div>`;
function baInit() {
  const root = $('.ba3'); if (!root) return;
  const h = $('.ba3-h', root); let p = 50, drag = false;
  const set = v => { p = Math.max(0, Math.min(100, v)); root.style.setProperty('--p', p + '%'); h.setAttribute('aria-valuenow', Math.round(p)); const W = root.clientWidth, x = p / 100 * W, la = $('.ba3-la', root), lb = $('.ba3-lb', root);
    // each label fades out as the divider reaches it, so a side that is fully hidden never shows its label
    la.style.opacity = Math.max(0, Math.min(1, (x - (la.offsetLeft + la.offsetWidth + 8)) / 48)); lb.style.opacity = Math.max(0, Math.min(1, ((lb.offsetLeft - 8) - x) / 48));
    la.style.pointerEvents = +la.style.opacity < .2 ? 'none' : ''; lb.style.pointerEvents = +lb.style.opacity < .2 ? 'none' : ''; const cv = $('.dz-cv', root); if (cv && cv.__r) { cv.__r.split = p / 100; cv.__kick && cv.__kick(); } };
  const at = e => { const r = root.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  // animated moves (label clicks, first-view hint): start from the divider's current position; any grab cancels them at once
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, ez = t => { const c = [.32, .72, 0, 1]; let lo = 0, hi = 1, x = t; for (let i = 0; i < 18; i++) { x = (lo + hi) / 2; const bx = 3 * c[0] * x * (1 - x) ** 2 + 3 * c[2] * x * x * (1 - x) + x ** 3; if (bx < t) lo = x; else hi = x; } return 3 * c[1] * x * (1 - x) ** 2 + 3 * c[3] * x * x * (1 - x) + x ** 3; };
  let anim = 0; const stop = () => { if (anim) cancelAnimationFrame(anim); anim = 0; };
  const glide = (to, ms = 450, then) => { stop(); if (rm) { set(to); then && then(); return; } const from = p, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / ms); set(from + (to - from) * ez(k)); if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; then && then(); } }; anim = requestAnimationFrame(step); };
  root.addEventListener('pointerdown', stop, true); h.addEventListener('keydown', stop, true);
  h.addEventListener('pointerdown', e => { drag = true; h.setPointerCapture(e.pointerId); at(e); e.preventDefault(); });
  root.addEventListener('pointerdown', e => { if (e.target.closest('.ba3-lab,.ba3-h')) return; drag = true; root.setPointerCapture(e.pointerId); at(e); });
  root.addEventListener('pointermove', e => { if (drag) at(e); });
  ['pointerup', 'pointercancel'].forEach(n => root.addEventListener(n, () => drag = false));
  h.addEventListener('keydown', e => { const v = { ArrowLeft: p - 5, ArrowRight: p + 5, Home: 0, End: 100 }[e.key]; if (v != null) { e.preventDefault(); set(v); } });
  $$('.ba3-lab', root).forEach(b => b.addEventListener('click', () => glide(+b.dataset.to)));
  set(50);
  // first view, once per visit: a short nudge shows the picture can be dragged
  let hinted = false; try { hinted = sessionStorage.getItem('ba3-hint') === '1'; } catch (e) {}
  if (!hinted && !rm && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); try { sessionStorage.setItem('ba3-hint', '1'); } catch (e) {}
      setTimeout(() => { if (!drag && !anim && p === 50) glide(44, 380, () => glide(50, 520)); }, 500); }, { threshold: .6 }); io.observe(root); } addEventListener('resize', () => set(p));
}

/* Impact & Growth, "For the Industry": six areas as one isometric journey (DIORAMA.mountJourney), scroll-driven */
const jrHead = m => `<div class="jr-head"><div><h2 class="rv">${E(m.ind_h)}</h2></div>
    <div class="jr-side"><div class="jr-stats rv"><div><b>378+</b><span>Projects delivered across the group</span></div></div><p class="lead rv">${E(m.ind_p)}</p></div></div>`;
const jrStage = (cats, head, foot) => `<div class="jr" style="--n:${cats.length}"><div class="jr-pin"><div class="wrap">${head}
    <div class="jr-stage" role="img" aria-label="Six isometric industrial scenes in a row, one per area: a cut-away reservoir, a drilling rig, a fleet yard, a process unit with safety systems, a well-intervention spread and an innovation center with solar"></div>
    <ol class="jr-line"><i class="jr-track" aria-hidden="true"><b></b></i>${cats.map((c, i) => `<li data-i="${i}"><span class="jr-dot">${String(i + 1).padStart(2, '0')}</span><h3>${E(c.t)}</h3>${c.outs
      ? `<p class="jr-before"><small>Before</small>${E(c.d)}</p><small class="jr-after">After</small><dl class="jr-outs">${c.outs.map(o => `<div><dt>${E(o[0])}</dt><dd>${E(o[1])}</dd></div>`).join('')}</dl>`
      : `<p>${E(c.d)}</p><span class="jr-n">${E(c.n)}</span>`}</li>`).join('')}</ol>${cats.some(c => c.outs) ? '<p class="jr-cap" aria-live="polite"></p>' : ''}${foot || ''}
  </div></div></div>`;
function jrInit() {
  if (window.__jrOff) { window.__jrOff(); window.__jrOff = null; }
  const root = $('.jr'); if (!root) return;
  const stage = $('.jr-stage', root), lis = $$('.jr-line li', root), bar = $('.jr-track b', root), N = lis.length, cap = $('.jr-cap', root);
  const J = window.DIORAMA && DIORAMA.mountJourney ? DIORAMA.mountJourney(stage) : null; if (!J) root.classList.add('jr-flat');
  const wide = () => matchMedia('(min-width: 1001px)').matches;
  let cur = -1, key = '';
  const apply = (pos, act) => { const rev = Array.from({ length: N }, (_, i) => Math.min(1, Math.max(0, (pos - i) * 1.4 + 1)));
    const k = rev.map(v => v.toFixed(2)).join() + act; if (k === key) return; key = k;
    if (J) J.set(rev, act, wide() ? -1 : act);
    if (act !== cur) { cur = act; lis.forEach((li, i) => { li.classList.toggle('on', i <= act); li.classList.toggle('cur', i === act); li.classList.toggle('done', i < act); li.classList.toggle('seen', rev[i] > .5); }); bar.style.transform = `${wide() ? 'scaleX' : 'scaleY'}(${N > 1 ? act / (N - 1) : 1})`;
      // Impact v4: on desktop the active result's Before line shows once, in the caption bar under the six cards
      if (cap) { const b = lis[act] && lis[act].querySelector('.jr-before'); cap.innerHTML = b ? `<b>${lis[act].querySelector('h3').textContent}</b><span>${b.innerHTML}</span>` : ''; } } };
  const onScroll = () => {
    if (wide()) { const r = root.getBoundingClientRect(), len = root.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -r.top / Math.max(1, len))), pos = p * (N - .001); apply(pos, Math.min(N - 1, Math.floor(pos))); }
    else { let a = 0; const line = innerHeight * .62; lis.forEach((li, i) => { if (li.getBoundingClientRect().top < line) a = i; }); apply(a + .99, a); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  window.__jrOff = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
}

/* Impact & Growth, "For the Portfolio": the support system drawn as a live network — six supports wired to "Your company", lit in turn by scroll and kept lit */
const pnStage = m => { const n = m.enablers.length, cx = 260, cy = 260, R = 188;
  const pts = m.enablers.map((_, i) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const edge = ([x, y]) => { const dx = cx - x, dy = cy - y, L = Math.hypot(dx, dy), u = [dx / L, dy / L]; return [x + u[0] * 36, y + u[1] * 36, cx - u[0] * 78, cy - u[1] * 78]; };
  const svg = `<svg class="pn-net" viewBox="0 0 520 520" role="img" aria-label="Six supports connected through ScaleIQ: ${m.enablers.map(e => E(e.t)).join(', ')}">
    <circle class="pn-orbit" cx="${cx}" cy="${cy}" r="${R}"/>
    ${pts.map((p, i) => { const [a, b, c, d] = edge(p).map(v => v.toFixed(1)); return `<g class="pn-link" data-i="${i}"><line class="pn-base" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/><line class="pn-lit" x1="${a}" y1="${b}" x2="${c}" y2="${d}" pathLength="1"/><circle class="pn-pkt" r="3.5" style="offset-path:path('M${a} ${b}L${c} ${d}')"/></g>`; }).join('')}
    <circle class="pn-halo" cx="${cx}" cy="${cy}" r="96"/><circle class="pn-hub" cx="${cx}" cy="${cy}" r="76"/>
    <text class="pn-hub-t" x="${cx}" y="${cy + 8}" text-anchor="middle">ScaleIQ</text>
    ${pts.map(([x, y], i) => `<g class="pn-node" data-i="${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="32"/><text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" text-anchor="middle">${String(i + 1).padStart(2, '0')}</text></g>`).join('')}
  </svg>`;
  return `<div class="pn" style="--n:${n}"><div class="pn-pin"><div class="wrap">
    <div class="stack-head-row">${secHead(E(m.port_h), `<div>${m.port_p.map(x => `<p class="lead rv">${E(x)}</p>`).join('')}</div>`)}</div>
    <div class="pn-grid"><div class="pn-fig">${svg}</div>
      <ol class="pn-list">${m.enablers.map((a, i) => `<li data-i="${i}"><span class="pn-num">${String(i + 1).padStart(2, '0')}</span><div><h3>${E(a.t)}</h3><p>${E(a.d)}</p></div></li>`).join('')}</ol></div>
  </div></div></div>`; };
function pnInit() {
  if (window.__pnOff) { window.__pnOff(); window.__pnOff = null; }
  const root = $('.pn'); if (!root) return;
  const lis = $$('.pn-list li', root), links = $$('.pn-link', root), nodes = $$('.pn-node', root), N = lis.length;
  const wide = () => matchMedia('(min-width: 1001px)').matches; let cur = -2;
  const apply = act => { if (act === cur) return; cur = act;
    [lis, links, nodes].forEach(L => L.forEach((el, i) => { el.classList.toggle('on', i <= act); el.classList.toggle('cur', i === act); }));
    root.classList.toggle('pn-done', act >= N - 1); };
  const onScroll = () => { if (wide()) { const r = root.getBoundingClientRect(), len = root.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -r.top / Math.max(1, len)));
      apply(r.top > innerHeight * .4 ? -1 : Math.min(N - 1, Math.floor(p * N))); }
    else { let a = -1; const line = innerHeight * .62; lis.forEach((li, i) => { if (li.getBoundingClientRect().top < line) a = i; }); apply(a); } };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  window.__pnOff = () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
}
/* Impact & Growth v4: one story from the portfolio's point of view. Growth (what happens to a company inside ScaleIQ),
   then Impact (what the portfolio delivers). No "For the Company / Industry" labels. */
const igStats = m => `<div class="wrap"><div class="sec-head"><div><h2 class="rv">${E(m.stats_h)}</h2></div></div>
    <dl class="ig-stats rv">${m.stats.map(([n, sfx, l]) => `<div><dt><span class="ig-count" data-to="${n}">${n}</span>${E(sfx)}</dt><dd>${E(l)}</dd></div>`).join('')}</dl></div>`;
const igStages = m => `<div class="wrap"><div class="stack-head-row">${secHead(E(m.st_h))}</div>
    <ol class="ig-stages">${m.stages.map(([t, d], i) => `<li class="rv" style="--i:${i}"><span class="ig-st-node" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h3><small>${String(i + 1).padStart(2, '0')} —</small> ${E(t)}</h3><p>${E(d)}</p></li>`).join('')}</ol></div>`;
const igPortfolio = m => `<div class="wrap"><div class="igv-head"><h2 class="rv">${E(m.pf_h)}</h2></div>
    <div class="ig-pf">${m.pf.map(c => { const ext = /^https?:/.test(c.href);
      return `<article class="ig-pf-card rv${c.img ? '' : ' ig-pf-open'}">${c.img ? `<span class="ig-pf-logo"><img src="${c.img}" alt="${E(c.alt)}" loading="lazy"></span>` : `<span class="ig-pf-plus" aria-hidden="true">+</span>`}
        <h3>${E(c.t)}</h3><p>${E(c.d)}</p><a class="pg-link" href="${c.href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${E(c.l)} ${ext ? '<span aria-hidden="true">&#8599;</span>' : A}</a></article>`; }).join('')}</div></div>`;
/* Growth that compounds: Hritika's supplied illustration (sections/ig-compound.js, from growth-compounds_2.svg), four plinths
   joined by a gold line (Company joins → Platform → Network → Standards), text on the right, on navy */
const igCompound = m => `<div class="wrap igv-comp"><div class="igc3 rv" role="img" aria-label="${E(`${m.comp_cycle.join(', then ')}: what each company brings in strengthens what the next one starts with`)}">
      <div class="igc3-view">${window.IGCOMP_SVG || ''}</div><div class="igc3-ls" aria-hidden="true">${m.comp_cycle.map(c => `<span class="igc3-l">${E(c)}</span>`).join('')}</div></div>
    <div class="igv-comp-t"><h2 class="rv">${E(m.comp_h)}</h2><p class="lead rv">${E(m.comp_p)}</p></div></div>`;
/* Portfolio impact (design v5): heading and source, then one card per result (the six-scene journey strip was removed at Hritika's request, 2 Dec 2026) */
/* Portfolio impact: Hritika's project cards (photo with its data card, number, title and icon, Before line, gold figures) */
const IGV_IC = {layers:'<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',drill:'<path d="M12 2v6"/><path d="M8 8h8l-2 9h-4L8 8Z"/><path d="M12 17v5"/>',truck:'<path d="M2 7h11v9H2z"/><path d="M13 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',string:'<path d="M3 12h18"/><rect x="6" y="9" width="4" height="6" rx="1"/><rect x="14" y="9" width="4" height="6" rx="1"/>',screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><path d="m7 12 3-3 2 2 4-4"/>',bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',bars:'<path d="M5 20V14"/><path d="M10 20V10"/><path d="M15 20V6"/><path d="M20 20V3"/>',sun:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/>',db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2.2 5 5"/>'};
const igvIc = k => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IGV_IC[k] || ''}</svg>`;
// the six results take two screens: the heading with the first three, then the other three with the link
const igResults = (m, half) => `${half ? '' : `<div class="wrap igv-head"><h2 class="rv">${E(m.ind_h)}</h2><p class="rv">${E(m.ind_src)}</p></div>`}
  <div class="wrap"><div class="igv-res">${m.res_cards.map(([t, b, f, img, alt, ic, fi], i) => Math.floor(i / 3) !== half ? '' : `<article class="igv-rc rv">
      <div class="igv-rc-m"><img src="img/impact/results/${img}.jpg" alt="${E(alt)}" loading="lazy" decoding="async"><span class="igv-rc-n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></div>
      <div class="igv-rc-b"><div class="igv-rc-h"><h3>${E(t)}</h3><span class="igv-rc-i">${igvIc(ic)}</span></div><p>${E(b)}</p>
      <b class="igv-rc-f">${igvIc(fi)}<span>${E(f)}</span></b></div></article>`).join('')}</div>
    ${half ? `<a class="pg-link igv-more rv" href="#/resources/case-studies">Read the case studies ${A}</a>` : ''}</div>`;
function igFilmInit() {
  if (window.__igfOff) { window.__igfOff(); window.__igfOff = null; }
  const root = $('.igf-sec'); if (!root) return;
  const views = $$('.igf-view', root), btns = $$('.igf-chs button', root), rows = $$('.igf-pts li[data-i]', root), pp = $('.igf-pp', root);
  let t0 = performance.now(), playing = !reduce, raf = 0;
  const V = window.IGMOVIE && IGMOVIE.mount(views[0], views[1], { onChapter(i) { t0 = performance.now();
    btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); $('.igf-bar b', b).style.width = k < i ? '100%' : '0'; });
    rows.forEach((r, k) => r.classList.toggle('on', k === i)); } });
  if (!V) { root.classList.add('igf-off'); return; }   // no WebGL2: the six points below still carry the content
  const icon = () => { pp.innerHTML = playing ? '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>'; pp.setAttribute('aria-label', playing ? 'Pause' : 'Play'); };
  pp.addEventListener('click', () => { playing = !playing; playing ? V.play() : V.pause(); icon(); }); icon();
  btns.forEach((b, i) => b.addEventListener('click', () => V.go(i)));
  rows.forEach((r, i) => r.addEventListener('click', () => V.go(i)));
  const tick = () => { const b = btns[V.chapter]; if (b && playing) $('.igf-bar b', b).style.width = Math.min(100, (performance.now() - t0) / (IGMOVIE.DUR * 10)).toFixed(1) + '%'; raf = requestAnimationFrame(tick); };
  if (!reduce) tick();
  window.__igfOff = () => { cancelAnimationFrame(raf); V.destroy(); };
}
function igInit() {
  // stats: count up once when the band is first seen; reduced motion keeps the final figures
  const els = $$('.ig-count'); if (!els.length || reduce || !('IntersectionObserver' in window)) return;
  els.forEach(el => { el.textContent = '0'; });
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, t0 = performance.now(), D = 1200;
    const step = now => { const k = Math.min(1, (now - t0) / D), v = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * v); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); }), { threshold: .6 });
  els.forEach(el => io.observe(el));
  // stages: the gold line between the three stages draws once when the list comes into view
  const st = $('.ig-stages'); if (st) { const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { st.classList.add('on'); io2.disconnect(); } }, { threshold: .4 }); io2.observe(st); }
}
function impact() { return { title: 'Impact & Growth | ScaleIQ', html: GROWTH.html() }; }   // the page is in sections/growth-page.js

/* Our Work — Whom We Serve / Our Services */
/* Whom We Serve: industries as pill tabs across the top; below, one panel per industry — photograph left, heading, description and points right */
const WS_IMG = { 'oil-gas': ['oil-gas', '50% 55%', 'Offshore oil platform with a supply vessel at sunset'], gccs: ['gccs', '50% 40%', 'A team of engineers and leaders at sunset beside offshore wind turbines'],
  energy: ['energy', '50% 45%', 'Wind turbines, battery storage and a solar farm'], renewables: ['renewables', '50% 40%', 'Field engineer with a laptop beside solar panels, wind turbines and transmission towers'],
  'energy-isvs': ['energy-isvs', '45% 30%', 'Engineer using a software dashboard on a tablet at an offshore platform'], 'oil-service': ['oil-service', '50% 25%', 'Processing plant with columns, a storage sphere and pipelines'] };
const wsTabs = (items, kind = 'serve', visual = null) => `<h2 class="sx-vh">${kind === 'serve' ? 'Industries we serve' : 'Our services'}</h2><div class="ws ws-${kind}" data-tabs>
  <div class="ws-tabs" role="tablist" aria-label="${kind === 'serve' ? 'Industries' : 'Services'}">${items.map((x, i) => `<button type="button" role="tab" id="ws-t${i}" aria-controls="ws-p${i}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}">${E(x.t)}</button>`).join('')}</div>
  <div class="ws-panels">${items.map((x, i) => { const m = WS_IMG[x.k] || ['oil-gas', '50% 50%', '']; return `<div class="ws-panel" role="tabpanel" id="ws-p${i}" aria-labelledby="ws-t${i}" tabindex="0"${i ? ' hidden' : ''}>
    ${visual ? `<div class="ws-viz">${visual(i)}</div>` : `<div class="ws-img"><img src="img/serve/${m[0]}.jpg" alt="${E(m[2])}" style="object-position:${m[1]}" loading="${i ? 'lazy' : 'eager'}" decoding="async"></div>`}
    <div class="ws-copy"><h3>${E(x.t)}</h3><p>${E(x.c.d)}</p><ul class="ws-list">${x.c.b.map(b => `<li>${E(b)}</li>`).join('')}</ul><a class="ws-more" href="#/${kind}/${x.k}">See ${E(x.t)} in detail ${A}</a></div></div>`; }).join('')}</div></div>`;
/* Whom We Serve / Our Services, laid out like a partnerships page: a strip of the six items, then one row per item
   (icon · small label · title · description · tags · link). Icons are simple line pictograms (48 × 48). */
const WR_ICON = {
  'oil-gas': 'M14 42L21 8h6l7 34M17 30h14M19 20h10M15 42h18M24 8V4', gccs: 'M8 42V14h18v28M26 42V22h14v20M12 20h4M18 20h4M12 27h4M18 27h4M12 34h4M18 34h4M30 28h6M30 34h6M4 42h40',
  energy: 'M10 42V12h5v30M20 42c2-10 2-18-1-24h14c-3 6-3 14-1 24M6 42h36M22 10c2-3 6-3 8 0', renewables: 'M24 42V20M24 20l-2-14M24 20l13 5M24 20l-11 8M18 42h12M24 20a2 2 0 1 0 0 .1',
  'energy-isvs': 'M6 10h36v24H6zM16 42h16M24 34v8M15 19l-4 4 4 4M33 19l4 4-4 4M27 17l-6 12', 'oil-service': 'M8 40l14-14M22 26l4-4a7 7 0 0 0 9-9l-5 5-4-1-1-4 5-5a7 7 0 0 0-9 9l-4 4M8 40l2 2',
  'application-development-management': 'M6 8h36v28H6zM6 15h36M12 22h12M12 28h8M30 22h6v8h-6zM18 42h12', 'ai-enablement': 'M10 14a3 3 0 1 0 0 .1M10 34a3 3 0 1 0 0 .1M24 24a3 3 0 1 0 0 .1M38 14a3 3 0 1 0 0 .1M38 34a3 3 0 1 0 0 .1M13 15l8 7M13 33l8-7M27 22l8-7M27 26l8 7',
  'staff-augmentation': 'M16 16a5 5 0 1 0 0 .1M32 16a5 5 0 1 0 0 .1M6 40c0-8 4-12 10-12s10 4 10 12M24 40c1-7 4-12 8-12 6 0 10 4 10 12', 'product-eng': 'M24 6l16 9v18l-16 9-16-9V15zM24 24l16-9M24 24v18M24 24L8 15',
  'why-know': 'M8 10h13a3 3 0 0 1 3 3v29a3 3 0 0 0-3-3H8zM40 10H27a3 3 0 0 0-3 3v29a3 3 0 0 1 3-3h13zM12 18h7M12 24h7M29 18h7M29 24h7', 'why-std': 'M24 5l15 6v11c0 10-6 17-15 21C15 39 9 32 9 22V11zM17 24l5 5 9-10',
  'professional-services': 'M18 6v10M30 6v10M14 16h20v8a10 10 0 0 1-20 0zM24 34v8', 'technical-consulting': 'M6 38h36M10 38V28M18 38V22M26 38V16M34 38V10M10 28l8-6 8-6 8-6'
};
/* Engineering icon tiles: navy tile with a faint circuit grid, a white line drawing (b) and gold accents (a) */
const WR_ICON2 = {
  'oil-gas': { b: 'M17 40L22 10h4l5 30M19 30h10M20.5 21h7M24 10V6M12 40h24M33 40v-6h6v6', a: 'M24 40v-6M22 34h4l-2-4zM36 31a3 3 0 1 0 0 .1' },
  gccs: { b: 'M9 40V15l12-5v30M21 40V20h12v20M13 18h4M13 24h4M13 30h4M25 25h4M25 31h4M6 40h30', a: 'M38 22a7 7 0 1 0 0 .1M31 22h14M38 15c-3 4-3 10 0 14M38 15c3 4 3 10 0 14' },
  energy: { b: 'M8 40V14h5v26M18 40c2-9 2-16-1-22h14c-3 6-3 13-1 22M5 40h31', a: 'M38 10l-5 9h5l-4 9M19 12c2-3 5-3 7 0' },
  renewables: { b: 'M16 40V19M16 19l-2-12M16 19l11 4M16 19l-9 7M11 40h10M24 40l4-10h14l-4 10z', a: 'M16 19a2 2 0 1 0 0 .1M38 10a4 4 0 1 0 0 .1M38 3v2M38 15v2M43 10h2M31 10h2M27 35h13' },
  'energy-isvs': { b: 'M5 9h34v22H5zM15 39h14M22 31v8M14 16l-4 4 4 4M30 16l4 4-4 4', a: 'M36 30h9v9h-9zM38 28v2M43 28v2M38 39v2M43 39v2M19 25l6-10' },
  'oil-service': { b: 'M8 38l13-13M21 25l4-4a7 7 0 0 0 9-9l-5 5-4-1-1-4 5-5a7 7 0 0 0-9 9l-4 4M8 38l2 2', a: 'M37 34a4 4 0 1 0 0 .1M37 27v3M37 38v3M30 34h3M41 34h3M32 29l2 2M40 37l2 2M42 29l-2 2M34 37l-2 2' },
  'application-development-management': { b: 'M5 8h38v30H5zM5 15h38M9 11.5h.1M13 11.5h.1M17 11.5h.1M10 21h12M10 27h8M10 33h10', a: 'M27 20h12v13H27zM27 25h12' },
  'ai-enablement': { b: 'M9 12a3 3 0 1 0 0 .1M9 36a3 3 0 1 0 0 .1M39 12a3 3 0 1 0 0 .1M39 36a3 3 0 1 0 0 .1M11 14l9 7M11 34l9-7M37 14l-9 7M37 34l-9-7', a: 'M18 18h12v12H18zM22 14v4M26 14v4M22 30v4M26 30v4M14 22h4M14 26h4M30 22h4M30 26h4' },
  'staff-augmentation': { b: 'M15 15a5 5 0 1 0 0 .1M29 15a5 5 0 1 0 0 .1M5 39c0-8 4-12 10-12s10 4 10 12M21 39c1-7 4-12 8-12 3 0 6 1 7 4', a: 'M39 30v12M33 36h12' },
  'product-eng': { b: 'M24 5l16 9v18l-16 9-16-9V14zM24 23v18M24 23L8 14', a: 'M24 5l16 9-16 9-16-9zM40 14v18' },
  'professional-services': { b: 'M6 16h36v22H6zM17 16v-5h14v5M6 25h36', a: 'M18 31l4 4 8-8' },
  'technical-consulting': { b: 'M6 40h36M10 40V30M18 40V24M26 40V28M34 40V18', a: 'M8 26l10-8 8 5 14-13M34 10h6v6' }
};
const wrIcon = k => { const d = WR_ICON2[k] || { b: WR_ICON[k] || 'M8 8h32v32H8z', a: '' };
  return `<span class="wr-tile" aria-hidden="true"><svg class="wr-ic2" viewBox="0 0 48 48"><path class="b" d="${d.b}"/><path class="a" d="${d.a}"/></svg></span>`; };
const wrStrip = (kind, items) => `<div class="wr-strip" role="list">${items.map((x, i) => `<button type="button" role="listitem" class="wr-cell rv" data-to="wr-${x.k}">${wrIcon(x.k)}<span>${E(x.t)}</span></button>`).join('')}</div>`;
const SV_ART = { 'application-development-management': 'svc-app.svg', 'ai-enablement': 'svc-ai.jpg', 'staff-augmentation': 'svc-staff.jpg', 'product-eng': 'svc-product.svg', 'professional-services': 'svc-pro.svg', 'technical-consulting': 'svc-tech.svg' };
const wrRows = (kind, items, label) => `<div class="wr-rows">${items.map((x, i) => `<article class="wr-row rv" id="wr-${x.k}">
    <div class="wr-logo">${wrIcon(x.k)}</div>
    <div class="wr-body"><span class="wr-k">${pad(i + 1)} · ${E(label)}</span><h3>${E(x.t)}</h3><p>${E(x.c.d)}</p>
      <ul class="wr-tags">${x.c.b.map(b => `<li>${E(b)}</li>`).join('')}</ul>
      <a class="wr-more" href="#/${kind}/${x.k}">See ${E(x.t)} in detail ${A}</a></div></article>`).join('')}</div>`;
function indexPage(kind) {
  const isServe = kind === 'serve', list = isServe ? SERVE : SVC, names = isServe ? SERVE_N : SVC_N, ix = isServe ? C.serve_index : C.services_index, P = PG(), copy = isServe ? P.serve : P.services;
  const items = list.map(k => ({ t: names[k], k, model: modelFor('/' + kind + '/' + k), c: copy[k] }));
  const SCH = typeof SXSCH !== 'undefined' ? SXSCH : null;
  // wrap one word or phrase of a heading in gold (the rest stays navy)
  const goldW = (t, w) => { const i = t.indexOf(w); return i < 0 ? E(t) : E(t.slice(0, i)) + `<span class="gold-t">${E(w)}</span>` + E(t.slice(i + w.length)); };
  let h = phero({ crumb: [['Home', '/'], ['Our Work'], [isServe ? 'Whom We Serve' : 'Our Services']], title: [ix.h], titleHtml: isServe ? goldW(ix.h, "industry's language") : goldW(ix.h, 'full AI program'), leads: [ix.p], viz: isServe ? `<div class="wr-viz wr-viz-serve"><img data-live src="img/serve/hero-industries.svg" alt="An animated energy landscape: power, midstream, renewables, GCCs, offshore and oil services, each linked by a gold line to the ScaleIQ hub and highlighted in turn"></div>` : `<div class="wr-viz wr-viz-svc"><img data-live src="img/services-carousel.svg" alt="Six ScaleIQ service cards turning on a gold ring: staff augmentation, app development and management, AI enablement, product engineering, professional services and technical consulting"></div>`, cls: isServe ? 'wr-hero wr-hero-pic wr-hero-svc2' : 'wr-hero wr-hero-pic wr-hero-svc2', btns: `<a class="btn btn-gold" href="#/contact">Talk to us ${A}</a>` });
  if (isServe) {
    // bento (ref: databahn "Smart Edge capabilities"): tall · short-over-centre · tall, then a row of three; hover opens the description
    const first = d => { const m = d.match(/^.+?[.!?](\s|$)/); return m ? m[0].trim() : d; };
    const POS = ['a', 'b', 'c', 'd', 'e', 'f'];
    const IB_TXT = {};
    const bc = (x, i) => `<a class="ib-card ib-${POS[i]} rv" id="wr-${x.k}" href="#/${kind}/${x.k}">
        <span class="ib-art" aria-hidden="true"><img src="img/serve/ind/${x.k}.svg" alt="" loading="lazy"></span>
        <span class="ib-bot"><h3>${E(x.t)}</h3><span class="ib-more"><span class="ib-more-in"><p>${E(IB_TXT[x.k] || first(x.c.d))}</p><span class="ib-go">Explore industry <span aria-hidden="true">→</span></span></span></span></span></a>`;
    h += sec(`<div class="wrap"><div class="ib-head"><h2 class="rv">${goldW('Industries we serve', 'Industries')}</h2></div>
      <div class="ib-grid">${items.map(bc).join('')}<div class="ib-core rv" aria-hidden="true"><span>ScaleIQ</span></div></div></div>`, { cls: 'wr-sec ib-sec' });
  } else {
    // Our Services: a vertical list of the six services on the left (stays in view), the service cards on the right
    h += sec(`<div class="wrap"><div class="wr-head"><h2 class="rv">${goldW('Services we offer', 'Services')}</h2></div><div class="sv-layout">
      <nav class="sv-rail" aria-label="Services"><ol>${items.map((x, i) => `<li><button type="button" data-to="wr-${x.k}">${wrIcon(x.k)}<span>${E(x.t)}</span></button></li>`).join('')}</ol></nav>
      <div class="sv-cards">${items.map((x, i) => `<article class="sv-card rv" id="wr-${x.k}">
        <div class="sv-top"><span class="sv-n">${pad(i + 1)}</span>${wrIcon(x.k)}</div>
        <h3>${E(x.t)}</h3><p>${E(x.c.d)}</p>
        <ul class="wr-tags">${x.c.b.map(b => `<li>${E(b)}</li>`).join('')}</ul>
        <a class="sv-more" href="#/${kind}/${x.k}">Explore service <span class="sv-ar" aria-hidden="true">→</span><span class="sx-vh">: ${E(x.t)}</span></a></article>`).join('')}</div></div></div>`, { cls: 'wr-sec sv-sec' });
  }
  if (isServe) {
    const w = P.serve_why;
    // problem-card format (ref: databahn "Your SIEM bill…"): centred heading + intro, then 3 cards whose title sits in a raised tab over the card's top edge
    const p0 = w.p[0], cut = p0.indexOf('safety.') + 7;
    const CARDS = w.cards || [['Industry knowledge from day one', p0.slice(cut).trim()], ['The same standard as our own companies', w.p[1]], ['Your language, not a learning curve', w.close]];
    h += sec(`<div class="wrap"><div class="wy-head"><h2 class="rv">${goldW(w.h, 'ScaleIQ')}</h2>${w.lead ? `<p class="lead rv">${E(w.lead)}</p>` : ''}</div>
      <div class="wy2-grid">${CARDS.map((c, i) => `<article class="cx-step wy2 rv" style="--s:0;--i:${i}">${wyArt(i)}<div class="wy2-body"><span class="cx-n">${pad(i + 1)}</span><h3>${E(c[0])}</h3><p>${E(c[1])}</p></div></article>`).join('')}</div></div>`, { cls: 'wr-sec wy-sec' });
    // the round case study carousel from Home (sections/case-studies.js)
    h += sxCases({ h: goldW(ix.proof_h || 'Proof, not promises', 'Proof'), link: `<a class="pg-link" href="#/resources/case-studies">See all 17 case studies ${A}</a>`,
      list: [['drilling-optimization-predictive-analytics', 'Drilling Optimization'], ['ai-powered-risk-detection-hseq', 'AI-Powered Risk Detection'], ['well-intervention-planning-unit-utilization', 'Well Intervention Planning']].map(([k, t]) => ({ key: k, img: SXPHOTO(k), h: t, text: E(PG().cases[k][1].split('. ')[0] + '.') })) });
  } else {
    h += sec(`<div class="wrap"><div class="stats4 pg-stats3">${ix.metrics.map(m => `<div class="rv"><strong>${E(m[0])}</strong><span>${E(m[1])}</span></div>`).join('')}</div><p class="lead rv svc-close">${E(P.services_close)}</p></div>`, { cls: 'svc-metrics', scene: 'none' });
  }
  return { title: (isServe ? 'Whom We Serve' : 'Our Services') + ' | ScaleIQ', html: h };
}

/* ---------- Contact pages (Dec 2026): Contact Us, For Investors, For Founders, For Partners ----------
   Story per page: the hero scene shows the page's message (no interaction) → sections that answer the reader's next questions →
   a letter to the right inbox instead of a form → the FAQ.
   The scenes use the homepage's language: a light grid floor, white tiles with gold tops, navy line-work and gold signals.
   Copy: data/contact.js (SXCT). Reasons and sources: docs/content/pages/contact.md. */
const CT = window.SXCT;
const ctGold = (t, g) => { const i = g ? t.indexOf(g) : -1; return i < 0 ? E(t) : `${E(t.slice(0, i))}<span class="gold-t">${E(g)}</span>${E(t.slice(i + g.length))}`; };
const kxMail = m => `<a href="mailto:${m}">${E(m).replace('@', '<wbr>@')}</a>`;

/* ---- hero scenes: an isometric board of tiles joined by gold signal routes ---- */
const KS_U = 17, KS_C = .866;
const ksP = (x, y, z = 0) => [(x - y) * KS_C * KS_U, (x + y) * .5 * KS_U - z * KS_U];
const ksPts = a => a.map(p => ksP(...p).map(n => n.toFixed(1)).join(',')).join(' ');
// line icons drawn on top of a tile, in screen space around (0, 0)
const KS_ICON = {
  rig: '<path d="M-7 0L0-26L7 0M-4.6-9h9.2M-3-16h6M0-26v-5"/><path d="M-10 0h20"/>',
  tank: '<ellipse cx="0" cy="-15" rx="8" ry="3"/><path d="M-8-15v12a8 3 0 0 0 16 0v-12"/><path d="M10-6h5v-14"/>',
  turbine: '<path d="M0 0v-26"/><g class="ks-spin"><path d="M0-26l-1-13M0-26l11 6.5M0-26l-10 6.5"/></g>',
  grid: '<path d="M-6 0l6-28 6 28M-8-18h16M-10-10h20"/>',
  people: '<circle cx="-5" cy="-14" r="3"/><circle cx="5" cy="-14" r="3"/><path d="M-11-3a6 6 0 0 1 12 0M-1-3a6 6 0 0 1 12 0"/>',
  chip: '<rect x="-8" y="-20" width="16" height="16" rx="2"/><rect x="-3.5" y="-15.5" width="7" height="7" class="ks-g"/><path d="M-4-23v3M4-23v3M-4-4v3M4-4v3M-11-15h3M-11-9h3M8-15h3M8-9h3"/>',
  globe: '<circle cx="0" cy="-13" r="9"/><path d="M-9-13h18M0-22c-5 5-5 13 0 18M0-22c5 5 5 13 0 18"/>',
  chart: '<path d="M-10-2v-8M-4-2v-13M2-2v-11M8-2v-20"/><path d="M-11-14l6-5 6 3 8-9" class="ks-gl"/>',
  link: '<path d="M-9-12a5 5 0 0 1 0-8h6M9-12a5 5 0 0 0 0-8h-6M-4-16h8"/>'
};
function ksScene(sp, label) {
  const T = {}; sp.tiles.forEach(t => { T[t.id] = t; });
  const top = t => { const [x, y] = ksP(t.x + t.w / 2, t.y + t.d / 2, t.h); return [x, y]; };
  const base = t => ksP(t.x + t.w / 2, t.y + t.d / 2, 0);
  let xs = [], ys = [];
  sp.tiles.forEach(t => [[t.x, t.y, 0], [t.x + t.w, t.y, 0], [t.x, t.y + t.d, 0], [t.x + t.w, t.y + t.d, 0], [t.x, t.y, t.h + 2.6]].forEach(p => { const q = ksP(...p); xs.push(q[0]); ys.push(q[1]); }));
  const box = c => { const t = T[c.at], w = c.text.length * 6.4 + 22, sd = c.side || 'b'; let x, y;
    if (sd === 'l') { const v = ksP(t.x, t.y + t.d, t.h * .5); x = v[0] - 12 - w; y = v[1] - 11; }
    else if (sd === 'r') { const v = ksP(t.x + t.w, t.y, t.h * .5); x = v[0] + 12; y = v[1] - 11; }
    else if (sd === 't') { const v = top(t); x = v[0] - w / 2; y = v[1] - (t.icon ? 56 : 34) - 22; }
    else { const v = ksP(t.x + t.w, t.y + t.d, 0); x = v[0] - w / 2; y = v[1] + 12; }
    return [x + (c.dx || 0), y + (c.dy || 0), w]; };
  (sp.chips || []).forEach(c => { const [x, y, w] = box(c); xs.push(x, x + w); ys.push(y, y + 22); });
  const pad = 26, minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad, minY = Math.min(...ys) - pad - 10, maxY = Math.max(...ys) + pad;
  // routes run along the floor between tile bases, as smooth curves through each stop
  const seg = (a, b) => { const p = base(a), q = base(b), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 + 10; return `Q${mx.toFixed(1)},${my.toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`; };
  const routeD = r => { const p0 = base(T[r[0]]); let d = `M${p0[0].toFixed(1)},${p0[1].toFixed(1)}`; for (let i = 1; i < r.length; i++) d += ' ' + seg(T[r[i - 1]], T[r[i]]); return d; };
  const routes = sp.routes.map((r, i) => ({ d: routeD(r.p), dur: r.dur || 4, beg: (r.beg != null ? r.beg : i * .9) + .8, back: r.back }));
  const tile = t => { const { x, y, w, d, h } = t, k = t.k || 'co';
    const P4 = (z) => [[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]];
    const tp = top(t), ic = t.icon ? `<g class="ks-ic" transform="translate(${tp[0].toFixed(1)} ${tp[1].toFixed(1)})">${KS_ICON[t.icon]}</g>` : '';
    const ring = t.ring ? `<polygon class="ks-ring" points="${ksPts([[x - .5, y - .5, h], [x + w + .5, y - .5, h], [x + w + .5, y + d + .5, h], [x - .5, y + d + .5, h]])}"/>` : '';
    // the hub's front face carries the ScaleIQ wordmark, set along the face (gold Orbitron on white, like the site logo)
    const fl = ksP(x, y + d, h * .5), iq = k === 'hub' ? `<text class="ks-logo" transform="translate(${(fl[0] + w * KS_C * KS_U * .5).toFixed(1)} ${(fl[1] + w * .5 * KS_U * .5 + 4).toFixed(1)}) skewY(30)">SCALE<tspan>IQ</tspan></text>` : '';
    return `<g class="ks-t ks-${k}" style="--d:${(t.delay || 0).toFixed(2)}s"><polygon class="ks-l" points="${ksPts([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]])}"/>
      <polygon class="ks-r" points="${ksPts([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]])}"/><polygon class="ks-top" points="${ksPts(P4(h))}"/>${ring}${iq}${ic}</g>`; };
  // labels stand on the floor just below the front corner of their tile, so nothing covers the scene
  const chip = c => { const t = T[c.at], [x, y, w] = box(c);
    return `<g class="ks-chip${c.g ? ' g' : ''}" style="--d:${((t.delay || 0) + .5).toFixed(2)}s"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11"/><text x="${(x + w / 2).toFixed(1)}" y="${(y + 15).toFixed(1)}">${E(c.text)}</text></g>`; };
  const order = sp.tiles.slice().sort((a, b) => (a.x + a.y + a.w + a.d) - (b.x + b.y + b.w + b.d));
  return `<svg class="ks" viewBox="${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}" role="img" aria-label="${E(label)}">
    <g class="ks-rt">${routes.map(r => `<path d="${r.d}"/>`).join('')}</g>
    <g class="ks-pk">${routes.map(r => `<circle r="4.5"><animateMotion dur="${r.dur}s" begin="${r.beg.toFixed(2)}s" repeatCount="indefinite" path="${r.d}"${r.back ? ' keyPoints="1;0" keyTimes="0;1" calcMode="linear"' : ''}/></circle>`).join('')}</g>
    ${order.map(tile).join('')}${(sp.chips || []).map(chip).join('')}</svg>`;
}
const KS = {
  contact: s => ksScene({ tiles: [{ id: 'a1', x: 0, y: 0, w: 2, d: 2, h: .6, k: 'as', icon: 'rig' }, { id: 'a2', x: 0, y: 3.4, w: 2, d: 2, h: .6, k: 'as', icon: 'tank', delay: .1 }, { id: 'a3', x: 0, y: 6.8, w: 2, d: 2, h: .6, k: 'as', icon: 'turbine', delay: .2 },
      { id: 'hub', x: 5, y: 3, w: 4, d: 4, h: 1.5, k: 'hub', delay: .35 },
      { id: 'c1', x: 10.5, y: 0, w: 2, d: 2, h: .9, icon: 'chip', delay: .5 }, { id: 'c2', x: 10.5, y: 3.4, w: 2, d: 2, h: .9, icon: 'people', delay: .6 }, { id: 'c3', x: 10.5, y: 6.8, w: 2, d: 2, h: .9, icon: 'grid', delay: .7 }],
    routes: [{ p: ['a1', 'hub', 'c1'] }, { p: ['a2', 'hub', 'c2'] }, { p: ['a3', 'hub', 'c3'] }],
    chips: [{ at: 'a3', text: s.you, side: 'l' }, { at: 'c1', text: s.to, g: 1, side: 'r' }] }, 'Illustration: energy assets with a problem send a signal to ScaleIQ, which routes it to the right specialist company in the group'),
  investors: s => ksScene({ tiles: [{ id: 'hub', x: 4.2, y: 4.2, w: 4, d: 4, h: 1.5, k: 'hub' },
      { id: 'c1', x: 0, y: 1, w: 2, d: 2, h: .9, icon: 'rig', delay: .4 }, { id: 'c2', x: 1, y: 8.6, w: 2, d: 2, h: .9, icon: 'chip', delay: .8 }, { id: 'c3', x: 9, y: 0, w: 2, d: 2, h: .9, icon: 'turbine', delay: 1.2 }, { id: 'c4', x: 8.6, y: 8.6, w: 2, d: 2, h: .9, icon: 'people', delay: 1.6 },
      { id: 'b1', x: 13.2, y: 5.2, w: 1, d: 1, h: 1, k: 'bar', delay: 2 }, { id: 'b2', x: 14.6, y: 5.2, w: 1, d: 1, h: 2.1, k: 'bar', delay: 2.2 }, { id: 'b3', x: 16, y: 5.2, w: 1, d: 1, h: 3.6, k: 'bar', delay: 2.4 }],
    routes: [{ p: ['c1', 'hub', 'c4'] }, { p: ['c3', 'hub', 'c2'], beg: 1.4 }, { p: ['c2', 'hub', 'c3'], beg: 2.6 }, { p: ['hub', 'b2'], beg: 3.2, dur: 2.6 }],
    chips: [{ at: 'c1', text: s.a, side: 'l' }, { at: 'c2', text: s.f, g: 1, side: 'l' }, { at: 'b3', text: s.r, side: 'r' }] }, 'Illustration: specialist companies join ScaleIQ one by one, connect with each other, and their value rises'),
  founders: s => ksScene({ tiles: [{ id: 'hub', x: 1.4, y: 1.4, w: 4, d: 4, h: 1.5, k: 'hub' },
      { id: 'k1', x: 7.2, y: 0, w: 1.8, d: 1.8, h: .7, k: 'cap', icon: 'globe', delay: .3 }, { id: 'k2', x: 7.2, y: 3.6, w: 1.8, d: 1.8, h: .7, k: 'cap', icon: 'chip', delay: .45 }, { id: 'k3', x: 0, y: 7.4, w: 1.8, d: 1.8, h: .7, k: 'cap', icon: 'chart', delay: .6 },
      { id: 'you', x: 7.6, y: 8, w: 2.8, d: 2.8, h: 1, k: 'you', ring: 1, icon: 'rig', delay: .9 }],
    routes: [{ p: ['k1', 'hub', 'you'] }, { p: ['k2', 'hub', 'you'], beg: 1.6 }, { p: ['k3', 'hub', 'you'], beg: 2.4 }],
    chips: [{ at: 'you', text: s.you, g: 1, side: 'b' }, { at: 'k1', text: s.caps[0], side: 'r' }, { at: 'k2', text: s.caps[1], side: 'r' }, { at: 'k3', text: s.caps[2], side: 'l' }] }, 'Illustration: your company keeps its own identity while ScaleIQ connects it to global sales, AI investment and new markets'),
  partners: s => ksScene({ tiles: [{ id: 'y1', x: 0, y: 1.4, w: 2, d: 2, h: .9, k: 'you', icon: 'chip' }, { id: 'y2', x: 0, y: 5.2, w: 2, d: 2, h: .9, k: 'you', icon: 'globe', delay: .1 },
      { id: 'mid', x: 5.2, y: 3.4, w: 2.6, d: 1.6, h: .5, k: 'bridge', icon: 'link', delay: .4 },
      { id: 'w1', x: 11, y: 0, w: 2, d: 2, h: .9, icon: 'rig', delay: .6 }, { id: 'w2', x: 11, y: 3.4, w: 2, d: 2, h: .9, icon: 'people', delay: .7 }, { id: 'w3', x: 11, y: 6.8, w: 2, d: 2, h: .9, icon: 'turbine', delay: .8 }],
    routes: [{ p: ['y1', 'mid', 'w1'] }, { p: ['y2', 'mid', 'w3'], beg: 1.2 }, { p: ['y1', 'mid', 'w2'], beg: 2, back: 1 }, { p: ['y2', 'mid', 'w2'], beg: 3, back: 1 }],
    chips: [{ at: 'y2', text: s.you, side: 'l' }, { at: 'mid', text: s.both, g: 1, side: 't' }, { at: 'w1', text: s.we, side: 'r' }] }, 'Illustration: your strengths and the ScaleIQ group joined by a bridge, with value flowing in both directions')
};
const kxHero = (c, key, last, to) => phero({ crumb: last === 'Contact Us' ? [['Home', '/'], [last]] : [['Home', '/'], ['Contact', '/contact'], [last]], titleHtml: ctGold(c.h, c.gold), leads: [c.p],
  btns: `<button type="button" class="btn btn-gold" data-to="${to}">${E(c.cta)} ${A}</button>`, viz: `<div class="ks-wrap">${KS[key](c.scene)}</div>`, cls: 'kx-hero' })
  .replace('<div class="wrap ph-grid">', '<canvas class="kx-bg" aria-hidden="true"></canvas><div class="wrap ph-grid">');

/* ---- the letter: a short letter with blanks, addressed to the right inbox ---- */
function kxLetter(key, c) {
  const L = c.letter;
  const fld = t => t.s ? `<span class="kl-pick"><select class="kl-in kl-sel" data-k="${t.s}" aria-label="${E(t.s)}"><option value="" selected></option>${t.o.map(o => `<option>${E(o)}</option>`).join('')}<option value="__o">other, type your own</option></select><input class="kl-in kl-oth" data-o="${t.s}" placeholder="type your answer" aria-label="Your own answer" autocomplete="off" hidden><button type="button" class="kl-back" aria-label="Back to the list" hidden><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></span>`
    : `<input class="kl-in${t.w ? ' w' : ''}" data-k="${t.i}" placeholder="${E(t.p)}" aria-label="${E(t.p)}" autocomplete="off">`;
  // keep punctuation with the blank before it, so a line never starts with a comma or full stop
  const line = toks => { let h = ''; for (let i = 0; i < toks.length; i++) { const t = toks[i];
    if (typeof t === 'string') { h += E(t); continue; }
    const nx = toks[i + 1], m = typeof nx === 'string' && nx.match(/^[.,:;]+/);
    if (m) { h += `<span class="kl-nb">${fld(t)}${E(m[0])}</span>`; toks = toks.slice(); toks[i + 1] = nx.slice(m[0].length); } else h += fld(t); }
    return `<p class="kl-l">${h}</p>`; };
  const now = new Date(), today = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  // reference for the team's records: page code + date sent (YYMMDD); a running number can replace the date once the backend exists
  const ref = `SIQ-${L.ref}-${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  return `<form class="kl" data-kl="${key}" novalidate><div class="kl-doc">
    <div class="kl-lh"><span class="kl-mark">SCALE<b>IQ</b></span><address>${CT.HQ.map(E).join('<br>')}<br>scaleiqglobal.com</address></div>
    <div class="kl-ref"><span>Ref. ${ref}</span>${L.conf ? '<span class="kl-conf">Confidential</span>' : ''}<span>${today}</span></div>
    <div class="kl-to"><b>${E(L.toName)}</b><span>${E(L.to)}</span></div>
    <p class="kl-subj"><span>Subject:</span> <b data-kl-sub></b></p>
    <div class="kl-body"><p class="kl-l kl-dear">${E(L.dear)}</p>${L.lines.map(line).join('')}
      <div class="kl-sig"><p class="kl-l">${E(L.sign)}</p><input class="kl-in kl-name" data-k="name" placeholder="Your name" aria-label="Your name" autocomplete="name" required>
        <p class="kl-auto" data-kl-auto></p><input class="kl-in" data-k="email" type="email" placeholder="Work email" aria-label="Work email" autocomplete="email" required></div></div>
    <div class="kl-df"><em>Let’s scale with intelligence.</em><span>scaleiqglobal.com</span><i aria-hidden="true">·</i><span>contact@scaleiqglobal.com</span><i aria-hidden="true">·</i><span>Page 1 of 1</span></div></div>
    <div class="kl-act"><div class="kl-route" aria-hidden="true"><span>Your letter</span><i><s></s></i><span>ScaleIQ</span><i><s></s></i><span class="g" data-kl-route></span></div>
      <p class="kl-err" role="alert" hidden></p><p class="kl-ok" role="status" hidden></p><button type="submit" class="btn btn-gold">${E(L.btn)} ${A}</button></div></form>`;
}
function kxLetterInit(f) {
  const L = CT[f.dataset.kl].letter, ins = $$('.kl-in', f), err = $('.kl-err', f), ok = $('.kl-ok', f);
  // a choice set to 'other' takes the visitor's own words from the blank beside it
  const valOf = i => i.matches('.kl-sel') && i.value === '__o' ? i.parentElement.querySelector('.kl-oth').value.trim() : i.value.trim();
  const vals = () => { const v = {}; ins.forEach(i => { if (i.dataset.k) v[i.dataset.k] = valOf(i); }); return v; };
  $$('.kl-pick', f).forEach(pk => { const sel = $('.kl-sel', pk), oth = $('.kl-oth', pk), back = $('.kl-back', pk);
    sel.addEventListener('change', () => { if (sel.value !== '__o') return; sel.hidden = true; oth.hidden = false; back.hidden = false; oth.focus(); });
    back.addEventListener('click', () => { sel.selectedIndex = 0; sel.hidden = false; oth.hidden = true; back.hidden = true; oth.value = ''; sel.focus(); upd(); }); });
  // blanks and choices are as wide as their text; an empty choice is a short line
  const fit = i => { if (i.tagName === 'SELECT') { const t = i.value && i.value !== '__o' ? i.options[i.selectedIndex].text : ''; i.style.width = `calc(${Math.max(t.length, 9)}ch + 30px)`; return; }
    const n = Math.max((i.value || i.placeholder).length, 6); i.style.width = `calc(${n}ch + 14px)`; };
  const upd = () => { const v = vals(); $('[data-kl-sub]', f).textContent = L.sub(v); $('[data-kl-route]', f).textContent = L.route(v);
    $('[data-kl-auto]', f).textContent = [v.role, v.co].filter(Boolean).join(', ') || 'Role, organization'; $('[data-kl-auto]', f).classList.toggle('set', !!(v.role || v.co));
    f.classList.remove('run'); void f.offsetWidth; f.classList.add('run'); };
  ins.forEach(i => { fit(i); i.addEventListener('input', () => { fit(i); err.hidden = true; i.classList.remove('bad'); upd(); }); i.addEventListener('change', () => { fit(i); upd(); }); });
  upd();
  f.addEventListener('submit', e => { e.preventDefault(); const v = vals();
    const bad = !v.name ? ['name', 'Add your name to sign the letter.'] : !/^\S+@\S+\.\S+$/.test(v.email) ? ['email', 'Add your work email under your name.'] : null;
    if (bad) { const i = $(`[data-k="${bad[0]}"]`, f); i.classList.add('bad'); i.focus(); err.textContent = bad[1]; err.hidden = false; return; }
    // the letter as plain text, exactly as written
    const txt = p => p.querySelectorAll ? [...p.childNodes].map(n => n.nodeType === 3 ? n.textContent : n.matches('.kl-nb') ? txt(n) : n.matches('.kl-pick') ? (valOf($('.kl-sel', n)) || '…') : n.matches('.kl-in') ? (n.value.trim() || '…') : n.textContent).join('') : '';
    const body = `Ref. ${$('.kl-ref span', f).textContent.replace('Ref. ', '')}\nTo: ${L.toName}\nSubject: ${L.sub(v)}\n\n` + [...$$('.kl-body > .kl-l', f)].map(txt).join('\n') + `\n\n${L.sign}\n${v.name}\n${[v.role, v.co].filter(Boolean).join(', ')}\n${v.email}`;
    const refId = $('.kl-ref span', f).textContent.replace('Ref. ', '');
    location.href = `mailto:${L.to}?subject=${encodeURIComponent(`[${refId}] ${L.sub(v)}`)}&body=${encodeURIComponent(body)}`;
    f.classList.add('sent'); ok.textContent = `Your email app is opening with the letter addressed to ${L.to}.`; ok.hidden = false; });
}
const kxLetterSec = (key, c, id) => sec(`<div class="wrap kx-talk"><div class="kx-talk-copy"><h2 class="rv">${E(c.lh)}</h2><p class="lead rv">${E(c.lp)}</p>
    ${c.side.length ? `<dl class="kx-lines rv">${c.side.map(l => `<div><dt>${E(l[0])}</dt><dd>${Array.isArray(l[1]) ? l[1].map(E).join('<br>') : kxMail(l[1])}${l[2] ? `<span class="kx-ph">Phone <a href="tel:${CT.PHONE[1]}">${E(CT.PHONE[0])}</a></span>` : ''}</dd></div>`).join('')}</dl>` : ''}</div>
  <div class="kx-paper rv">${kxLetter(key, c)}</div></div>`, { id, cls: 'kx-sec kx-alt kx-letter-sec' });
const kxFaq = (c, id) => sec(`<div class="wrap kx-faq"><div class="kx-faq-head"><h2 class="rv">${E(c.faqH)}</h2></div>
  <div class="kx-faq-list rv">${c.faq.map(f => `<div class="acc" data-open="false"><button aria-expanded="false"><span class="t">${E(f[0])}</span><i class="kx-plus" aria-hidden="true"></i></button><div class="acc-p"><div><p>${E(f[1])}</p></div></div></div>`).join('')}</div></div>`, { id: id + '-faq', cls: 'kx-sec' });
const kxSteps = (k, h, steps) => sec(`<div class="wrap">${secHead(E(h))}${pgFlow(steps)}</div>`, { cls: 'kx-sec' });

function contact() {
  const c = CT.contact;
  let h = kxHero(c, 'contact', 'Contact Us', 'ct-write');
  h += kxSteps(c.hk, c.hh, c.how);
  h += kxLetterSec('contact', c, 'ct-write');
  h += kxFaq(c, 'ct');
  return { title: 'Contact ScaleIQ', html: h };
}
function investors() {
  const c = CT.investors;
  let h = kxHero(c, 'investors', 'For Investors', 'inv-talk');
  h += sec(`<div class="wrap">${secHead(E(c.wh))}<ol class="kx-thesis">${c.thesis.map((t, i) => `<li class="rv"><span class="kx-n">${pad(i + 1)}</span><h3>${E(t[0])}</h3><p>${E(t[1])}</p></li>`).join('')}</ol></div>`, { cls: 'kx-sec' });
  h += kxSteps(c.nk, c.nh, c.next);
  h += kxLetterSec('investors', c, 'inv-talk');
  h += kxFaq(c, 'inv');
  return { title: 'For Investors | ScaleIQ', html: h };
}
function founders() {
  const c = CT.founders;
  let h = kxHero(c, 'founders', 'For Founders', 'fd-talk');
  h += sec(`<div class="wrap"><ul class="kx-pact">${c.pact.map(p => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><div><b>${E(p[0])}</b><span>${E(p[1])}</span></div></li>`).join('')}</ul></div>`, { cls: 'kx-sec kx-pact-sec' });
  const ico = { keep: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', add: '<path d="M12 5v14M5 12h14"/>' };
  const col = (k, cls, arr) => `<div class="kx-col ${cls} rv"><span class="kx-k">${E(k)}</span><ul>${arr.map(x => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ico[cls]}</svg><div><b>${E(x[0])}</b><p>${E(x[1])}</p></div></li>`).join('')}</ul></div>`;
  h += sec(`<div class="wrap">${secHead(E(c.sh))}<div class="kx-split">${col('Stays with the company', 'keep', c.stays)}${col('ScaleIQ adds', 'add', c.adds)}</div></div>`, { cls: 'kx-sec' });
  h += kxSteps(c.hk, c.hh, c.how);
  h += kxLetterSec('founders', c, 'fd-talk');
  h += kxFaq(c, 'fd');
  return { title: 'For Founders | ScaleIQ', html: h };
}
function partners() {
  const c = CT.partners;
  let h = kxHero(c, 'partners', 'For Partners', 'pt-talk');
  const side = (s, cls) => `<div class="kx-side ${cls}"><span class="kx-k">${E(s.k)}</span><ul>${s.items.map(x => `<li>${E(x)}</li>`).join('')}</ul></div>`;
  h += sec(`<div class="wrap">${secHead(E(c.bh))}<div class="kx-xchg rv">${side(c.you, 'you')}
      <div class="kx-mid"><span class="kx-flow l" aria-hidden="true"><i></i><i></i><i></i></span><span class="kx-flow r" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="kx-both"><span class="kx-k">${E(c.both.k)}</span><ul>${c.both.items.map(x => `<li>${E(x)}</li>`).join('')}</ul></div></div>
      ${side(c.we, 'we')}</div></div>`, { cls: 'kx-sec' });
  h += sec(`<div class="wrap">${secHead(E(c.th))}<ol class="kx-cards">${c.types.map((t, i) => `<li class="rv"><span class="kx-n">${pad(i + 1)}</span><h3>${E(t[0])}</h3><p>${E(t[1])}</p></li>`).join('')}</ol></div>`, { cls: 'kx-sec' });
  h += kxLetterSec('partners', c, 'pt-talk');
  h += kxFaq(c, 'pt');
  return { title: 'For Partners | ScaleIQ', html: h };
}

/* ---- hero background: the homepage's light grid floor in perspective, with drifting gold dust ---- */
function kxBg(cv) {
  const ctx = cv.getContext('2d'), sec = cv.parentElement; let W = 0, H = 0, dpr = 1, raf = 0, on = true; const t0 = performance.now();
  const dots = Array.from({ length: 40 }, () => ({ x: .45 + Math.random() * .55, y: Math.random(), r: .8 + Math.random() * 1.5, s: .2 + Math.random() * .8, p: Math.random() * 6.28 }));
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = sec.clientWidth; H = sec.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
  const draw = now => { const t = (now - t0) / 1000; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const hz = H * .3, vx = W * .7, base = H * 1.08; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(10,23,38,.1)';
    for (let k = 0; k < 16; k++) { const f = Math.pow(k / 15, 2.1), y = hz + (base - hz) * f; ctx.globalAlpha = .2 + .8 * f; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.globalAlpha = .7; for (let k = -22; k <= 22; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 14, hz); ctx.lineTo(vx + k * 150, base); ctx.stroke(); } ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(0, 0, W * .6, 0); g.addColorStop(0, 'rgba(249,248,246,1)'); g.addColorStop(.72, 'rgba(249,248,246,.92)'); g.addColorStop(1, 'rgba(249,248,246,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createLinearGradient(0, hz - 40, 0, hz + 120); g2.addColorStop(0, 'rgba(249,248,246,1)'); g2.addColorStop(1, 'rgba(249,248,246,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, hz + 120);
    dots.forEach(d => { const y = ((d.y - t * d.s * .015) % 1 + 1) % 1, a = .22 + .3 * Math.sin(t * 1.3 + d.p); ctx.fillStyle = `rgba(201,162,74,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x * W, y * H, d.r, 0, 6.28); ctx.fill(); });
    if (on && !reduce) raf = requestAnimationFrame(draw); };
  size(); draw(performance.now());
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { size(); if (reduce || !on) draw(performance.now()); }) : null; if (ro) ro.observe(sec);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { on = es[0].isIntersecting; cancelAnimationFrame(raf); if (on && !reduce) raf = requestAnimationFrame(draw); }) : null; if (io) io.observe(sec);
  return () => { on = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); };
}

/* contact pages: letters, hero background and scene motion; stop the previous page's animation */
let KX_STOP = [];
function kxInit() {
  KX_STOP.forEach(f => f()); KX_STOP = [];
  $$('[data-kl]').forEach(kxLetterInit);
  $$('.kx-bg').forEach(cv => KX_STOP.push(kxBg(cv)));
  $$('svg.ks').forEach(s => { if (reduce && s.pauseAnimations) s.pauseAnimations(); });
  const el = $$('.kx-xchg'); if (!el.length) return;
  if (!('IntersectionObserver' in window)) { el.forEach(x => x.classList.add('on')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .3 });
  el.forEach(x => io.observe(x));
}

/* a small gold circuit line that draws itself in above each section heading on the grouped pages */
function addTraces(view, grp) {
  if (!grp) return;
  const tr = '<span class="trace sch" data-sch data-replay aria-hidden="true"><svg viewBox="0 0 168 16" focusable="false"><g fill="none" stroke-linecap="round">'
    + '<path class="d g" pathLength="1" d="M2 8H58L66 2H104L112 8H166" style="--d:.1s;--dur:1.1s"/><path class="d" pathLength="1" d="M66 2V14M104 2V14" style="--d:.7s;--dur:.5s"/>'
    + '<path class="fi gold" d="M2 8m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" style="--d:.1s"/><path class="fi gold" d="M166 8m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" style="--d:1s"/>'
    + '<path class="pu" pathLength="1" d="M2 8H58L66 2H104L112 8H166" style="--d:1.6s;--u:3.6s"/></g></svg></span>';
  [...view.querySelectorAll('section:not(.phero):not(.rethink) h2')].forEach(h => { if (h.closest('.ws-copy,.pg-ppanel,.ld-founder,.lx-founder,.cx-pic,.cx-state,.oc-oges,.pg-quote,.letter') || h.classList.contains('sx-vh')) return;
    let host = h.previousElementSibling && h.previousElementSibling.classList.contains('eyebrow') ? h.previousElementSibling : h;
    if (host.parentElement && host.parentElement.matches('.oc-head,.sec-head,.split,.wr-head2,.vs-split')) host = host.parentElement;   // keep grid layouts intact: the line goes above the whole heading row
    host.insertAdjacentHTML('beforebegin', tr); });
}
/* Whom We Serve hero: the energy-site animation (engines/webgl-scenes.js createEcosystem), a continuous loop that runs only while on screen */
let ECO = null;
function ecoInit() {
  if (ECO) { ECO.stop(); ECO = null; }
  const cv = $('canvas.eco-gl'); if (!cv) return;
  const box = cv.parentElement;
  const make = { group: 'createGroup', growth: 'createGrowth', digital: 'createDigital' }[cv.dataset.scene] || 'createEcosystem';
  let G = null; try { G = (typeof SXGL !== 'undefined' && SXGL[make]) ? SXGL[make](cv, { still: reduce, variant: cv.dataset.variant }) : null; } catch (e) { G = null; }
  if (!G) { box.classList.add('eco-none'); return; }
  box.classList.add('eco-on');
  let raf = 0, t0 = 0, acc = 0, onScreen = true, alive = true;
  const size = () => { const r = cv.getBoundingClientRect(); G.resize(r.width || 600, r.height || 375, Math.min(innerWidth < 700 ? 1.5 : 2, devicePixelRatio || 1)); G.draw(acc); };
  const tick = now => { raf = 0; if (!alive || !cv.isConnected) return stop();
    if (t0) acc += Math.min(.1, (now - t0) / 1000); t0 = now; G.draw(acc);
    if (onScreen && !document.hidden) raf = requestAnimationFrame(tick); else t0 = 0; };
  const go = () => { if (!raf && !reduce && onScreen && !document.hidden) raf = requestAnimationFrame(tick); };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(size) : null; if (ro) ro.observe(cv); size();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { onScreen = es[0].isIntersecting; if (onScreen) go(); }) : null; if (io) io.observe(cv);
  const vis = () => go(); document.addEventListener('visibilitychange', vis);
  function stop() { alive = false; if (raf) cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); document.removeEventListener('visibilitychange', vis); try { G.dispose(); } catch (e) {} }
  ECO = { stop }; go();
}
/* tabs, About sub-navigation, flows and the compounding cycle */
function initPg() {
  if (window.DIORAMA && DIORAMA.mount) DIORAMA.mount($('#view'));
  if (window.JOINHERO) JOINHERO.mount($('#view')); if (window.OGHERO) OGHERO.mount($('#view')); if (window.OGPLATES) OGPLATES.mount($('#view')); if (window.INDSEC) INDSEC.mount($('#view')); if (window.OGWELL) OGWELL.mount($('#view')); if (window.INDMODEL) INDMODEL.mount($('#view')); if (window.OPENPANELS) OPENPANELS.mount($('#view')); if (window.SUPRINGS) SUPRINGS.mount($('#view')); if (window.CASERING) CASERING.mount($('#view')); if (window.GROWTH) GROWTH.mount();
  tqInit();
  baInit();
  ixInit();
  jrInit();
  pnInit();
  igInit();
  igFilmInit();
  // contact heroes: idle float (CSS) plus a gentle tilt toward the pointer, eased each frame
  $$('[data-hd]').forEach(h => { if (reduce || !matchMedia('(hover:hover)').matches) return; const inn = h.firstElementChild; let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; inn.style.setProperty('--rx', cy.toFixed(3) + 'deg'); inn.style.setProperty('--ry', cx.toFixed(3) + 'deg'); raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .01 ? requestAnimationFrame(loop) : 0; };
    h.addEventListener('pointermove', e => { const r = h.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 6; ty = -((e.clientY - r.top) / r.height - .5) * 5; if (!raf) raf = requestAnimationFrame(loop); });
    h.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); }); });
  // equal spacing: a section that sits on the same background as the one before it drops its top padding,
  // so the gap between two sections is always one spacing step (see "Section rhythm" in redesign.css)
  { const bgOf = s => { const c = getComputedStyle(s); return c.backgroundImage !== 'none' ? 'img:' + s.className : (c.backgroundColor === 'rgba(0, 0, 0, 0)' ? 'page' : c.backgroundColor); };
    let prev = null; $$('#view > section').forEach(s => { s.classList.remove('sp-join'); const b = bgOf(s); if (prev && b === prev && !s.matches('.phero,.wr-strip-sec,.band,.rx-body')) s.classList.add('sp-join'); prev = b; }); }
  $$('[data-tabs]').forEach(t => {
    const bs = $$('[role="tab"]', t), ps = $$('[role="tabpanel"]', t), cv = $('canvas.wire', t);
    const act = (i, focus) => { bs.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
      ps.forEach((p, j) => { if (j === i) { p.hidden = false; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } else p.hidden = true; });
      if (focus) bs[i].focus(); if (cv && bs[i].dataset.model) W3.set(cv, bs[i].dataset.model);
      const set = $('.sch-set', t); if (set) SXSCH.show(set, i); else { const sc = $('[data-sch]', ps[i]); if (sc) { sc.classList.remove('on'); void sc.getBoundingClientRect(); sc.classList.add('on', 'run'); } } if (t.pgGlobe) t.pgGlobe(i, bs[i].textContent.replace(/^\d+/, '')); };
    const vert = !!$('[aria-orientation="vertical"]', t);
    bs.forEach((b, i) => { b.addEventListener('click', () => act(i));
      b.addEventListener('keydown', e => { const nx = (vert ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight']).includes(e.key) ? 1 : (vert ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft']).includes(e.key) ? -1 : 0;
        if (nx) { e.preventDefault(); act((i + nx + bs.length) % bs.length, true); } else if (e.key === 'Home') { e.preventDefault(); act(0, true); } else if (e.key === 'End') { e.preventDefault(); act(bs.length - 1, true); } }); });
  });
  if (typeof SXSCH !== 'undefined') SXSCH.mount($('#view'));
  ecoInit();
  kxInit();
  // Our Culture: draw each card's line art when it scrolls into view
  // Our Services: highlight the service in the left list whose card is in view
  { const rb = $$('.sv-rail button'); if (rb.length && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) rb.forEach(b => b.classList.toggle('on', b.dataset.to === e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' }); $$('.sv-card').forEach(c => io.observe(c)); } }
  { const wc = $$('.wy-card'); if (wc.length) { if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .2 }); wc.forEach(x => io.observe(x)); } else wc.forEach(x => x.classList.add('on')); } }
  { const lr = $$('.lx-rev'); if (lr.length) { if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .25 }); lr.forEach(x => io.observe(x)); } else lr.forEach(x => x.classList.add('on')); } }
  { const st = $$('.cx-step'); if (st.length) { if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .3 }); st.forEach(x => io.observe(x)); } else st.forEach(x => x.classList.add('on')); } }
  // About: in-page navigation and scroll spy
  $$('[data-to]').forEach(b => { if (b.closest('.toc')) return; b.addEventListener('click', () => { const s = document.getElementById(b.dataset.to); if (!s) return; const y = s.getBoundingClientRect().top + scrollY - 128; window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }); });
  const sub = $('.pg-subnav'); if (sub) $$('.pg-subnav button').forEach(b => { const s = document.getElementById(b.dataset.to); if (s) ScrollTrigger.create({ trigger: s, start: 'top 45%', end: 'bottom 45%', onToggle: st => { if (st.isActive) $$('.pg-subnav button').forEach(o => o.classList.toggle('on', o === b)); } }); });
  // flows draw their line when they come into view; the cycle turns only on screen
  $$('.pg-flow, .pg-cycle').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => el.classList.add('on') }));
  const cy = $('.pg-cycle'); if (cy && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => cy.classList.toggle('run', e.isIntersecting))); io.observe(cy); }
}

/* ---------- router ---------- */
/* page groups: each has its own layout (styles: redesign.css "Page-group layouts"). Home, Resources and Contact have none. */
const grpOf = p => /^\/about\/overview/.test(p) ? 'about' : /^\/about\/(leadership|culture|join-us|founders-note)/.test(p) ? 'people'
  : /^\/about\/(companies|impact)/.test(p) ? 'portfolio' : /^\/(serve|services)(\/|$)/.test(p) ? 'work' : '';
// a 3D hero scene (engines/webgl-scenes.js), started by ecoInit()
const scene3d = (scene, label, variant) => `<div class="eco"><canvas class="eco-gl" data-scene="${scene}"${variant ? ` data-variant="${variant}"` : ''} role="img" aria-label="${E(label)}"></canvas></div>`;
const DIG_LABEL = '3D animation of a digital engineering centre: an engineering floor with desks, screens and a video wall, a server hall, and the drilling rig, refinery unit and tanks it supports, joined by gold data links';
function resolve(path) {
  const p = path.replace(/\/+$/, '') || '/';
  VIZ_PATH = p;
  let m;
  if (p === '/') return home();
  if ((m = p.match(/^\/serve\/([\w-]+)$/)) && C.serve[m[1]]) return topic('serve', m[1]);
  if ((m = p.match(/^\/services\/([\w-]+)$/)) && C.services[m[1]]) return topic('services', m[1]);
  if ((m = p.match(/^\/products\/([\w-]+)$/)) && C.products[m[1]]) return product(m[1]);
  if (p === '/serve') return indexPage('serve');
  if (p === '/services') return indexPage('services');
  if (p === '/products') return productIndex();
  if (p === '/about/overview') return overview();
  if (p === '/about/model') return model();
  if (p === '/about/how-we-grow') return grow();
  if (p === '/about/leadership') return leadership();
  if (p === '/about/culture') return join();   // Our Culture merged into Join Us (Dec 2026); old links still work
  if (p === '/about/join-us') return join();
  if (p === '/about/founders-note') return Object.assign(leadership(), { title: "Founder's Note | ScaleIQ" });
  if (p === '/about/companies') return companies();
  if (p === '/about/impact') return impact();
  if (p === '/resources/case-studies') return caseStudies();
  if (p === '/resources/blogs') return blogs();
  if ((m = p.match(/^\/resources\/blogs\/([\w-]+)$/))) return blog(m[1]);
  if ((m = p.match(/^\/resources\/case-studies\/([\w-]+)$/))) return SXRES.detail(m[1]) || notFound();
  if (p === '/terms') return legal('terms');
  if (p === '/privacy') return legal('privacy');
  if (p === '/contact') return contact();
  if (p === '/contact/investors') return investors();
  if (p === '/contact/partners') return partners();
  if (p === '/contact/founders' || p === '/contact/portfolio-companies') return founders();   // old path kept for links already shared
  return notFound();
}

/* ---------- chrome: nav, drawer, footer ---------- */
function buildChrome() {
  const dd = m => m.cols ? `<div class="dd cols">${m.cols.map(c => `<div><h6>${E(c.h)}</h6>${c.items.map(i => `<a href="#${i[1]}">${E(i[0])}</a>`).join('')}</div>`).join('')}</div>` : `<div class="dd">${m.items.map(i => i[3] ? `<div class="dd-has"><a href="#${i[1]}" aria-haspopup="true">${E(i[0])}<span class="dd-chev" aria-hidden="true">›</span></a><div class="dd-fly" role="menu" aria-label="${E(i[3].h)}"><h6>${E(i[3].h)}</h6>${i[3].items.map(j => `<a href="#${j[1]}" data-ind="${j[2]}" role="menuitem">${E(j[0])}</a>`).join('')}</div></div>` : `<a href="#${i[1]}">${E(i[0])}</a>`).join('')}</div>`;
  $('#nav').innerHTML = `<div class="wrap nav-in"><a class="logo" href="#/" aria-label="ScaleIQ home">SCALEIQ</a>
    <ul class="links" role="menubar">${MENU.map((m, i) => `<li class="${(m.items && m.items.length > 1) || m.cols ? 'has' : ''}" data-i="${i}"><a href="#${m.href || m.cols[0].items[0][1]}">${E(m.l)}</a>${(m.items && m.items.length > 1) || m.cols ? dd(m) : ''}</li>`).join('')}</ul>
    <a class="btn btn-lt nav-cta" href="#/contact">Talk to us ${A}</a><button class="menu-btn" id="menuBtn" aria-label="Open menu">MENU</button></div>`;
  $('#drawer').innerHTML = `<button class="x" id="drawerX">CLOSE ✕</button>${MENU.map(m => !(m.items || m.cols) ? `<a class="dr-solo" href="#${m.href}">${E(m.l)}</a>` : `<details><summary>${E(m.l)}</summary>${(m.cols ? m.cols.flatMap(c => c.items) : m.items).map(i => `<a href="#${i[1]}">${E(i[0])}</a>` + (i[3] ? `<details class="dr-nest"><summary>${E(i[3].h)}</summary>${i[3].items.map(j => `<a class="dr-sub" href="#${j[1]}" data-ind="${j[2]}">${E(j[0])}</a>`).join('')}</details>` : '')).join('')}</details>`).join('')}`;
  // the footer lists are the header's menus
  const col = (h, items) => `<div><p class="foot-h">${h}</p>${items.map(i => `<a href="#${i[1]}">${E(i[0])}</a>`).join('')}</div>`;
  $('#footer').innerHTML = `<div class="wrap"><div class="foot">
    ${MENU.map(m => col(E(m.l), m.items || [['Home', '/'], ['About ScaleIQ', m.href]])).join('')}</div>
    <div class="wordmark"><p id="wordmark" aria-hidden="true">SCALEIQ</p></div>
    <div class="copy"><a href="#/terms">Terms of Use</a><span>© 2026 ScaleIQ Private Limited. All Rights Reserved.</span><a href="#/privacy">Privacy Policy</a></div></div>`;
  initToTop();
}
// Back to top: a small pill fixed at the bottom right. It shows once the reader is a screen down, and its gold ring
// fills with how far down the page they are. Click: long pages jump to about 1.5 screens from the top (gliding through
// every 3D scene drops to ~12 fps), then glide the last stretch in 0.7 s. Any wheel or touch stops the glide.
function initToTop() {
  if (document.getElementById('toTop')) return;
  const C = 2 * Math.PI * 16;
  const b = document.createElement('button'); b.id = 'toTop'; b.type = 'button'; b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = `<span class="tt-dial" aria-hidden="true"><svg viewBox="0 0 36 36"><circle class="tt-track" cx="18" cy="18" r="16"/><circle class="tt-fill" cx="18" cy="18" r="16" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><svg class="tt-arrow" viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg></span><span class="tt-label">Top</span>`;
  document.body.appendChild(b);
  const fill = b.querySelector('.tt-fill'); let queued = false, shown = false, lastOff = -1, lastLift = 0, aside = false;
  const update = () => { queued = false; const de = document.documentElement, max = de.scrollHeight - innerHeight, y = scrollY;
    const on = y > innerHeight * .9; if (on !== shown) { shown = on; b.classList.toggle('show', on); b.tabIndex = on ? 0 : -1; }
    const off = Math.round(C * (1 - (max > 0 ? Math.min(1, y / max) : 0)) * 10) / 10; if (off !== lastOff) { lastOff = off; fill.setAttribute('stroke-dashoffset', off); }
    // at the very end, sit just above the footer's last line (Terms · © · Privacy) instead of covering it
    const row = document.querySelector('#footer .copy'), gap = parseFloat(getComputedStyle(b).bottom) || 0;
    const lift = row ? Math.max(0, Math.round(innerHeight - row.getBoundingClientRect().top + 12 - gap)) : 0;
    if (lift !== lastLift) { lastLift = lift; b.style.translate = lift ? `0 ${-lift}px` : ''; }
    // never on top of the hero line or the footer logo: step aside while they meet
    const r = b.getBoundingClientRect(), hit = [...document.querySelectorAll('#sx-h1 > *, #wordmark')].some(e => { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(); return q.width && q.right > r.left - 8 && q.left < r.right + 8 && q.bottom > r.top - 8 && q.top < r.bottom + 8; });
    // Our Companies and Impact & Growth: never on top of text. It leaves at once and comes back a moment after the text has passed
    const text = !hit && on && overText(r); if (hit || text) { clearTimeout(back); back = 0; if (!aside) { aside = true; b.classList.add('aside'); } }
    else if (aside && !back) back = setTimeout(() => { back = 0; aside = false; b.classList.remove('aside'); }, 250); };
  let back = 0;
  const overText = r => { if (!/^#\/about\/(companies|impact)\/?$/.test(location.hash)) return false;
    const seen = new Set();
    for (const fx of [0, .5, 1]) for (const fy of [0, .5, 1]) { const x = r.left + r.width * fx, y = r.top + r.height * fy;
      let e = document.elementsFromPoint(x, y).find(n => !b.contains(n)); if (e && e.shadowRoot) e = e.shadowRoot.elementFromPoint(x, y);
      const t = e && e.closest('p, li, h1, h2, h3, dt, dd, a, button'); if (!t || seen.has(t) || t.closest('#footer')) continue; seen.add(t);
      const g = document.createRange(); g.selectNodeContents(t);
      if ([...g.getClientRects()].some(q => q.width && q.right > r.left - 6 && q.left < r.right + 6 && q.bottom > r.top - 6 && q.top < r.bottom + 6)) return true; }
    return false; };
  setInterval(() => { if (shown && !document.hidden && /^#\/about\/(companies|impact)/.test(location.hash)) update(); }, 400);   // cards there also move on their own
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update, { passive: true }); addEventListener('hashchange', () => setTimeout(update, 60)); update();
  b.addEventListener('click', () => {
    const de = document.documentElement, sb = de.style.scrollBehavior;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { toTop(); return; }
    de.style.scrollBehavior = 'auto';
    const near = innerHeight * 1.5; if (scrollY > near) window.scrollTo(0, near);
    const o = { y: scrollY };
    const done = () => { de.style.scrollBehavior = sb; removeEventListener('wheel', stop); removeEventListener('touchstart', stop); };
    const tw = gsap.to(o, { y: 0, duration: .7, ease: 'power2.inOut', onUpdate: () => window.scrollTo(0, o.y), onComplete: done });
    const stop = () => { tw.kill(); done(); };
    addEventListener('wheel', stop, { passive: true, once: true }); addEventListener('touchstart', stop, { passive: true, once: true });
  });
}
function markNav(path) {
  // the active top item is the one whose page or dropdown contains this page (sub-pages count: /serve/oil-gas → Our Work)
  const hit = (m, p) => m.href === p || (m.items || []).some(it => p === it[1] || (it[1] !== '/' && p.indexOf(it[1] + '/') === 0));
  let act = MENU.findIndex(m => hit(m, path));
  // pages outside the dropdowns (e.g. the Founder's Note) light up their own group, not About
  if (act < 0) { const g = { about: 'About', people: 'People & Culture', portfolio: 'Portfolio' }[grpOf(path)]; if (g) act = MENU.findIndex(m => m.l === g); }
  $$('.links>li').forEach((li, i) => li.classList.toggle('act', act === i));
  $$('.dd a').forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + path));
}

/* ---------- page lifecycle ---------- */
let navigating = false, curPath = null;

/* Header → Our Work → Whom We Serve → an industry: go to /serve (or stay there), scroll to "Industries we serve", open that industry's card */
let indTarget = null;
function showIndustry(k) {
  // Our Services: scroll straight to that service's card (same offset as the left service list) and highlight it
  if (curPath === '/services') { const s = document.getElementById('wr-' + k); if (!s) return;
    window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - 128, behavior: reduce ? 'auto' : 'smooth' });
    $$('.sv-card.ib-pick').forEach(c => c.classList.remove('ib-pick')); s.classList.add('ib-pick'); clearTimeout(showIndustry.t); showIndustry.t = setTimeout(() => s.classList.remove('ib-pick'), 4000); return; }
  const sec = $('.ib-sec'), card = document.getElementById('wr-' + k); if (!sec) return;
  // wide screens: the whole grid fits, so land on the section; stacked phone/tablet layout: land on the chosen card
  (innerWidth > 1000 || !card ? sec : card).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  $$('.ib-card.ib-pick').forEach(c => c.classList.remove('ib-pick'));
  if (card) { card.classList.add('ib-pick'); clearTimeout(showIndustry.t); showIndustry.t = setTimeout(() => card.classList.remove('ib-pick'), 4000); }
}
document.addEventListener('click', e => { const j = e.target.closest('a[data-jump]'); if (j) { e.preventDefault(); const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } });
document.addEventListener('click', e => { const a = e.target.closest('a[data-ind]'); if (!a) return;
  const k = a.dataset.ind; $('#drawer').classList.remove('open');
  const li = a.closest('.links>li'); if (li) { li.classList.add('dd-x'); li.addEventListener('mouseleave', () => li.classList.remove('dd-x'), { once: true }); } document.activeElement && document.activeElement.blur && document.activeElement.blur();
  if (curPath === a.getAttribute('href').slice(1)) { e.preventDefault(); showIndustry(k); } else indTarget = k; });
async function navigate(first) {
  const path = (location.hash.slice(1) || '/');
  if (path === curPath && !first) return;
  if (navigating) return; navigating = true;
  const view = $('#view');
  if (!first) { view.classList.add('out'); await sleep(reduce ? 0 : 200); }
  CASES = [];
  const page = resolve(path);
  view.innerHTML = page.html + (page.html.indexOf('id="rethink"') < 0 ? rethink() : '');
  SXGOLD.apply(view);
  const cr = $('.crumb', view); $('#crumbs').replaceChildren(...(cr ? [cr] : []));
  curPath = path;
  const grp = grpOf(path.replace(/\/+$/, '') || '/'); if (grp) document.body.dataset.grp = grp; else delete document.body.dataset.grp; document.body.dataset.route = path.replace(/\/+$/, '') || '/';
  // gold circuit lines above headings removed at the client's request (addTraces kept for reference)
  SXSEO.apply(path, page.title);
  ScrollTrigger.clearMatchMedia();
  ScrollTrigger.getAll().forEach(t => t.kill());
  toTop();
  $('#drawer').classList.remove('open');
  markNav(path);
  window.__cases = CASES;
  initPage(page); SXFIT.late();
  requestAnimationFrame(() => { ScrollTrigger.refresh(); toTop(); view.classList.remove('out'); if (indTarget && (path === '/serve' || path === '/services')) { const k = indTarget; indTarget = null; setTimeout(() => showIndustry(k), 120); } else indTarget = null; });
  if (path === '/about/culture') setTimeout(() => { const n = document.getElementById('jx-how'); if (n) window.scrollTo({ top: n.getBoundingClientRect().top + scrollY - 90, behavior: 'auto' }); }, 450);
  if (path === '/about/founders-note') setTimeout(() => { const n = document.getElementById('ab-note'); if (n) window.scrollTo({ top: n.getBoundingClientRect().top + scrollY - 90, behavior: reduce ? 'auto' : 'smooth' }); }, 450);
  navigating = false;
  // a link clicked while this page was being swapped in: open it now
  if ((location.hash.slice(1) || '/') !== curPath) navigate(false);
}
// every newly opened page starts at the top, instantly (the site's smooth scrolling is for in-page links only)
function toTop() { const de = document.documentElement, b = de.style.scrollBehavior; de.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); de.scrollTop = 0; document.body.scrollTop = 0; de.style.scrollBehavior = b; }
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function initPage(page) {
  const S = window.Scene;
  if (window.__rxOff) { window.__rxOff(); window.__rxOff = null; }
  if (document.querySelector('.rx-head, .rx-hero')) window.__rxOff = SXRES.init();
  // reveals
  gsap.set('.rv', { y: 12 });
  ScrollTrigger.batch('.rv', { start: 'top 93%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, filter: 'blur(0px)', duration: reduce ? 0 : .9, stagger: .08, ease: 'power3.out', overwrite: true }) });
  // About: who-we-work-with tabs (click, or arrow keys between the two tabs)
  $$('[data-abtabs]').forEach(box => { const tabs = $$('[role=tab]', box), pick = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(t)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; pick(n); n.focus(); } }); }); });
  // About, What we look for: the number stays in the middle of the screen and rolls to the row level with it
  $$('[data-ablook]').forEach(box => { const rows = $$('.ab-lk-it', box), nr = box.querySelector('.ab-lk-nr');
    const pick = () => { if (!box.isConnected) { removeEventListener('scroll', pick); removeEventListener('resize', pick); return; }
      const mid = innerHeight / 2; let best = 0, bd = Infinity;
      rows.forEach((r, k) => { const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - mid); if (d < bd) { bd = d; best = k; } });
      rows.forEach((r, k) => r.classList.toggle('on', k === best)); nr.style.setProperty('--n', best); };
    addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick(); });
  // About, Why ScaleIQ exists: the bridge joins the two sides once both can be seen
  $$('[data-yx]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 55%', once: true, onEnter: () => el.classList.add('is-in') }));
  // About: diagrams and accents that start when they scroll into view
  $$('.ab-live').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 82%', once: true, onEnter: () => el.classList.add('is-in') }));
  // counters
  $$('.cnt').forEach(el => { const o = { v: 0 }, to = +el.dataset.to; ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: to, duration: reduce ? 0 : 2, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) }) }); });
  initEng();
  initViz();
  initLeaders();                  // Leadership scroll scene (pins; set up before later triggers)
  if ($('#aipin')) initAIPin();   // pin first so later triggers include the pin spacer
  // scene presets per section
  if (S) {
    const first = page.home ? 'none' : 'phero';
    S.go(first);
    if (page.deg != null && !page.home) S.focus(page.deg);
    $$('[data-scene]').forEach(el => {
      const name = el.dataset.scene;
      ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onEnter: () => S.go(name, name === 'phero' && page.deg != null), onEnterBack: () => S.go(name, name === 'phero' && page.deg != null) });
    });
  }
  if (page.home) initSpectrum();
  initSxHome(page);
  initOrbit();
  initWordmark();
  initFlip();
  initStatHero(); initHeroShow();
  initBand();
  initLiveSvg();
  initPg();
  // blog toc
  $$('.toc a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.getElementById(a.dataset.to); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $$('.prose h2').forEach(h2 => ScrollTrigger.create({ trigger: h2, start: 'top 40%', end: 'bottom 40%', onToggle: s => { if (s.isActive) $$('.toc a').forEach(a => a.classList.toggle('on', a.dataset.to === h2.id)); } }));
}
/* Animated SVG pictures marked img[data-live]: as an <img>, any small motion makes the browser redraw the whole detailed
   picture every frame, which made scrolling stutter. Drawn inline (in a shadow root, so its styles stay inside), only the
   moving parts redraw, and the motion pauses while the page scrolls and while the picture is off screen. */
function initLiveSvg() {
  $$('img[data-live]').forEach(async img => {
    let txt; try { const r = await fetch(img.getAttribute('src')); if (!r.ok) return; txt = await r.text(); } catch (e) { return; }
    if (!img.isConnected) return;
    const host = document.createElement('div'); host.className = 'live-svg'; host.setAttribute('role', 'img'); host.setAttribute('aria-label', img.alt);
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>:host{display:block;width:100%;height:100%}svg{display:block;width:100%;height:100%}:host(.zz) *{animation-play-state:paused!important}</style>${txt}`;
    const svg = root.querySelector('svg'); if (!svg) return;
    svg.removeAttribute('width'); svg.removeAttribute('height');
    img.replaceWith(host);
    let seen = true, scrolling = false, t = 0;
    const apply = () => { const off = reduce || !seen || scrolling; host.classList.toggle('zz', off); try { off ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (e) {} };
    const onScroll = () => { if (!host.isConnected) { removeEventListener('scroll', onScroll); return; } if (!scrolling) { scrolling = true; apply(); } clearTimeout(t); t = setTimeout(() => { scrolling = false; apply(); }, 180); };
    addEventListener('scroll', onScroll, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; apply(); }).observe(host);
    apply();
  });
}
function initBand() { const b = $('#bandImg'); if (b && !reduce) gsap.fromTo(b, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } }); }
function initHeroShow() { clearInterval(window.__heroT); const sl = [...document.querySelectorAll('.hero-bg .hs')]; if (!sl.length) return; let cur = 0, z = 1;
  const kb = el => { if (!reduce) gsap.fromTo(el, { scale: 1.04 }, { scale: 1.14, duration: 8.5, ease: 'none', overwrite: 'auto' }); };
  gsap.set(sl, { opacity: 0 }); gsap.set(sl[0], { opacity: 1, zIndex: z }); kb(sl[0]);
  if (reduce) return;
  window.__heroT = setInterval(() => { if (!document.body.contains(sl[0])) { clearInterval(window.__heroT); return; }
    const prev = sl[cur]; cur = (cur + 1) % sl.length; const nx = sl[cur];
    gsap.set(nx, { zIndex: ++z, opacity: 0 }); kb(nx);
    gsap.to(nx, { opacity: 1, duration: 1.8, ease: 'power2.inOut' });
    gsap.to(prev, { opacity: 0, duration: 1.8, ease: 'power2.inOut', delay: .2 }); }, 6000); }
function initStatHero() { const h = $('.stat-hero'); if (!h) return; const img = $('#statImg'), kids = $$('.stat-copy>*');
  if (reduce) { gsap.set(kids, { opacity: 1, y: 0, filter: 'blur(0px)' }); return; }
  gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'bottom top', scrub: true } });
  ScrollTrigger.create({ trigger: h, start: 'top 70%', once: true, onEnter: () => gsap.to(kids, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .9, stagger: .14, ease: 'power3.out' }) }); }
function initFlip() { $$('.flip').forEach(f => f.addEventListener('touchstart', () => { $$('.flip').forEach(o => o.classList.toggle('is-on', o === f && !f.classList.contains('is-on'))); }, { passive: true })); }
function initWordmark() { const w = $('#wordmark'); if (!w) return; const fit = () => { const box = w.parentElement; w.style.fontSize = '100px'; w.style.width = 'max-content'; const tw = w.getBoundingClientRect().width / (gsap.getProperty(w, 'scaleX') || 1), cw = box.clientWidth; w.style.width = ''; if (tw && cw) w.style.fontSize = Math.min(900, 100 * cw / tw * 0.985) + 'px'; }; fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); }); if (!window.__wmFit) { window.__wmFit = 1; addEventListener('resize', () => { const el = $('#wordmark'); if (el) { el.style.fontSize = '100px'; el.style.width = 'max-content'; const tw = el.getBoundingClientRect().width / (gsap.getProperty(el, 'scaleX') || 1), cw = el.parentElement.clientWidth; el.style.width = ''; if (tw && cw) el.style.fontSize = Math.min(900, 100 * cw / tw * 0.985) + 'px'; } }); } if (reduce) { gsap.set(w, { opacity: .9, scaleX: 1 }); return; }
  // the name stretches to full width and fades in while the end of the page arrives; read from the live scroll position, so it holds when the page height changes
  gsap.set(w, { transformOrigin: 'left center' });
  const play = () => { const b = w.parentElement.getBoundingClientRect(), left = document.documentElement.scrollHeight - innerHeight - scrollY, k = Math.max(0, Math.min(1, 1 - left / Math.max(1, left + innerHeight - b.top)));
    gsap.to(w, { scaleX: .8 + .2 * k, opacity: Math.min(1, k * 1.6), duration: .5, ease: 'power2.out', overwrite: true }); };
  if (window.__wmPlay) removeEventListener('scroll', window.__wmPlay); window.__wmPlay = play; addEventListener('scroll', play, { passive: true }); gsap.set(w, { opacity: 0, scaleX: .8 }); play(); }
function initOrbit() { gsap.set('.orbit-r', { xPercent: -50, yPercent: -50, x: 0, y: 0 }); if (!reduce) gsap.to('.orbit-r', { scale: 1.06, duration: 4, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: 1 }); }

function initSpectrum() {
  const li = $$('#spec li'); if (!li.length) return;
  const S = window.Scene; let touched = false, idx = 0, inView = false;
  const set = i => { li.forEach((l, k) => l.classList.toggle('on', k === i)); S && S.focus(+li[i].dataset.deg); };
  li.forEach((l, i) => { ['pointerenter', 'focus'].forEach(ev => l.addEventListener(ev, () => { touched = true; idx = i; set(i); })); l.addEventListener('click', () => { location.hash = '#' + l.dataset.href; }); l.addEventListener('keydown', e => { if (e.key === 'Enter') location.hash = '#' + l.dataset.href; }); });
  ScrollTrigger.create({ trigger: '#spectrum', start: 'top 60%', end: 'bottom 40%', onToggle: s => { inView = s.isActive; if (inView) set(idx); else li.forEach(l => l.classList.remove('on')); } });
  const iv = setInterval(() => { if (!document.body.contains(li[0])) return clearInterval(iv); if (inView && !touched && !reduce) { idx = (idx + 1) % li.length; set(idx); } }, 3200);
}

function initAIPin() {
  const pil = $$('.pil'), gv = $('#gval'), gn = $('#gnum'), n = pil.length, Cc = 565.5, gs = { v: 0 };
  const setG = v => { gv.style.strokeDashoffset = Cc * (1 - v); };
  setG(0);
  const activate = i => { pil.forEach((p, k) => p.classList.toggle('on', k <= i)); gn.textContent = pad(i + 1); gsap.to(gs, { v: (i + 1) / n, duration: reduce ? 0 : 1, ease: 'power3.out', overwrite: true, onUpdate: () => setG(gs.v) }); };
  ScrollTrigger.matchMedia({
    '(min-width: 981px)': () => { let last = -1; ScrollTrigger.create({ trigger: '.ai-pin', start: 'top top', end: '+=' + (n * 450), pin: true, scrub: true, onUpdate: s => { const i = Math.min(n - 1, Math.floor(s.progress * n)); if (i !== last) { last = i; activate(i); } } }); },
    '(max-width: 980px)': () => { pil.forEach((p, i) => ScrollTrigger.create({ trigger: p, start: 'top 75%', onEnter: () => activate(i), onLeaveBack: () => p.classList.remove('on') })); }
  });
}

/* ---------- global delegated interactions ---------- */
function bindGlobal() {
  window.addEventListener('hashchange', () => navigate(false));
  // tilt
  document.addEventListener('pointermove', e => {
    const w = e.target.closest && e.target.closest('.tilt'); if (!w || reduce || e.pointerType === 'touch') return;
    const c = $('.card', w), r = w.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.style.setProperty('--ry', ((px - .5) * 14).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - py) * 14).toFixed(2) + 'deg');
    c.style.setProperty('--gx', px * 100 + '%'); c.style.setProperty('--gy', py * 100 + '%'); w.classList.add('is-tilting');
  });
  document.addEventListener('pointerout', e => { const w = e.target.closest && e.target.closest('.tilt'); if (w && !w.contains(e.relatedTarget)) { w.classList.remove('is-tilting'); const c = $('.card', w); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); } });
  document.addEventListener('click', e => {
    const acc = e.target.closest('.acc button'); if (acc) { const a = acc.parentElement, o = a.dataset.open === 'true'; a.dataset.open = !o; acc.setAttribute('aria-expanded', !o); return; }
    const cs = e.target.closest('[data-case]'); if (cs) { openModal(window.__cases[+cs.dataset.case]); return; }
    const f = e.target.closest('.filters button'); if (f) { $$('.filters button').forEach(b => b.classList.toggle('on', b === f)); $$('.cs').forEach(c => c.classList.toggle('hide', !!f.dataset.f && c.dataset.cat !== f.dataset.f)); ScrollTrigger.refresh(); return; }
    if (e.target.closest('#menuBtn')) $('#drawer').classList.add('open');
    if (e.target.closest('#drawerX') || e.target.closest('#drawer a')) $('#drawer').classList.remove('open');
    if (e.target.closest('.modal-x') || e.target.id === 'modal') closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#drawer').classList.remove('open'); } });
  // forms → open mail client with prefilled message (no backend in this static site)
  document.addEventListener('submit', e => {
    const f = e.target.closest('.form'); if (!f) return; e.preventDefault();
    if (!f.checkValidity()) { f.classList.add('tried'); const bad = f.querySelector(':invalid'); if (bad) bad.focus(); return; }
    const fd = new FormData(f); const body = [...fd.entries()].filter(x => x[1]).map(x => `${x[0]}: ${x[1]}`).join('\n');
    f.classList.remove('tried'); f.classList.add('sent');
    location.href = `mailto:${f.dataset.to || 'contact@scaleiqglobal.com'}?subject=${encodeURIComponent(f.dataset.subject)}&body=${encodeURIComponent(body)}`;
  });
  // the menu stays fixed at the top; it turns solid after 40px
  addEventListener('scroll', () => $('#nav').classList.toggle('solid', scrollY > 40), { passive: true });
}
function openModal(c) {
  if (!c) return;
  const m = c.meta || {}, keys = Object.keys(m).filter(k => k !== 'Category' && m[k] && m[k].length);
  $('#modal-body').innerHTML = `<button class="modal-x">CLOSE ✕</button><span class="cat">${E(c.cat || '')}</span><h3>${E(c.title)}</h3><p>${E(c.text)}</p>${keys.length ? `<div class="meta">${keys.map(k => `<div><h6>${E(k)}</h6><ul>${m[k].map(x => `<li>${E(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}<a class="btn btn-gold" href="#/contact" onclick="document.getElementById('modal').classList.remove('open')">Start a Conversation ${A}</a>`;
  $('#modal').classList.add('open');
}
function closeModal() { $('#modal').classList.remove('open'); }

/* ---------- boot ---------- */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.addEventListener('refreshInit', SXFIT.run);   // before every measure: page opened, window resized, fonts loaded
buildChrome(); bindGlobal();
navigate(true);
addEventListener('load', () => ScrollTrigger.refresh());
})();

