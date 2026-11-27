/* Hero (V2): a full-width refinery photograph at dusk; words on the left; on the right ScaleIQ's
   AI-connected industry network — a central AI chip on a dotted semicircle, six industry nodes on an outer arc,
   each joined to the arc by a short radial dotted connector. All geometry is real SVG/HTML (sharp, editable,
   responsive); nothing is baked into the photograph. Entry: the arc is revealed once, then the nodes settle.
   No moving particles. */
const SXNET_CATS = [
  ['oil-service', 'Oil Service Companies', 'service'], ['oil-gas', 'Oil & Gas Companies', 'pump'], ['gccs', 'GCCs', 'office'],
  ['energy', 'Energy Companies', 'plant'], ['renewables', 'Renewables & Utilities', 'wind'], ['energy-isvs', 'Energy ISVs', 'gear']];
// geometry (viewBox 1000 × 600): dotted arc centre (440, 680), radius 430; nodes at these angles (deg from vertical) on radius 560 — GCCs sits higher (600), above the chip
const SXNET = { cx: 440, cy: 680, R: 430, Rn: [560, 560, 604, 560, 560, 560], r: 72, ang: [-40, -20, 0, 20, 40, 60], W: 1000, H: 600 };
const SXNET_ICON = {
  service: '<path d="M6 13.5a6 6 0 0 1 12 0"/><path d="M4.5 13.5h15"/><path d="M12 7.5v3"/><circle cx="12" cy="16.2" r="2.4"/><path d="M6.5 22c.6-2.6 2.9-4 5.5-4s4.9 1.4 5.5 4"/>',
  pump: '<path d="M3 21h18"/><path d="M8 21l4-11 4 11"/><path d="M9.6 16.5h4.8"/><path d="M3.5 8.5 19 5.5"/><path d="M19 5.5c1.6.6 2 2.4.8 3.6L18 10.6"/><circle cx="12" cy="7.4" r="1"/><path d="M5 8.2V13"/>',
  office: '<rect x="6" y="3.5" width="12" height="17.5" rx=".6"/><path d="M3 21h18"/><path d="M9 7h1.5M13.5 7H15M9 10.5h1.5M13.5 10.5H15M9 14h1.5M13.5 14H15"/><path d="M11 21v-3.5h2V21"/>',
  plant: '<path d="M3 21V11l5 3v-3l5 3V6.5h3V21"/><path d="M16 9h3v12"/><path d="M3 21h18"/><path d="M6 17.5h1.5M10 17.5h1.5"/><path d="M17.5 4.5c.8-.9 2-1 3-.4"/>',
  wind: '<path d="M12 10.5V21"/><path d="M10 21h4"/><circle cx="12" cy="9" r="1.2"/><path d="M12 7.8 12.6 2.5"/><path d="M13 9.8l4.6 2.7"/><path d="M11 9.8 6.4 12.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>'
};
const sxNet = () => {
  const { cx, cy, R, Rn, r, ang, W, H } = SXNET, rad = a => a * Math.PI / 180;
  const pt = (rr, a) => [cx + rr * Math.sin(rad(a)), cy - rr * Math.cos(rad(a))];
  const a0 = -78, a1 = 78, [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1);
  const arc = `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  const chipY = cy - R;
  const conns = ang.map((a, i) => { const [ax, ay] = pt(Rn[i] - r - 6, a), [bx, by] = a === 0 ? [cx, chipY - 60] : pt(R + 4, a); return `<path class="sxn-c" d="M${ax.toFixed(1)} ${ay.toFixed(1)} L${bx.toFixed(1)} ${by.toFixed(1)}" style="--i:${i}"/>`; }).join('');
  const joints = ang.filter(a => a !== 0).map(a => { const [x, y] = pt(R, a); return `<circle class="sxn-j" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.2"/>`; }).join('');
  const pins = side => Array.from({ length: 7 }, (_, k) => { const o = -27 + k * 9; return side === 't' ? `M${o} -40v-14` : side === 'b' ? `M${o} 40v14` : side === 'l' ? `M-40 ${o}h-14` : `M40 ${o}h14`; }).join('');
  const nodes = SXNET_CATS.map(([k, n, ic], i) => { const [x, y] = pt(Rn[i], ang[i]);
    return `<li style="left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%;--i:${i}"><a class="sxn-n" href="#/serve/${k}"><svg class="sxn-ic" viewBox="0 0 24 24" aria-hidden="true">${SXNET_ICON[ic]}</svg><span>${n.replace('&', '&amp;')}</span></a></li>`; }).join('');
  return `<div class="sxn" role="group" aria-label="Industries we serve, each connected to ScaleIQ's AI services">
    <svg class="sxn-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <defs><radialGradient id="sxnGlow"><stop offset="0" stop-color="#D8B25A" stop-opacity=".42"/><stop offset=".55" stop-color="#D8B25A" stop-opacity=".1"/><stop offset="1" stop-color="#D8B25A" stop-opacity="0"/></radialGradient>
        <linearGradient id="sxnChip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A2A26"/><stop offset=".5" stop-color="#16140F"/><stop offset="1" stop-color="#2B2518"/></linearGradient>
        <mask id="sxnReveal" maskUnits="userSpaceOnUse"><path class="sxn-rv" d="${arc}" pathLength="1"/></mask></defs>
      <path class="sxn-arc" d="${arc}" mask="url(#sxnReveal)"/>
      ${conns}${joints}
      <g class="sxn-chip" transform="translate(${cx} ${chipY})">
        <circle r="120" fill="url(#sxnGlow)"/>
        <path class="sxn-pins" d="${pins('t')}${pins('b')}${pins('l')}${pins('r')}"/>
        <rect x="-40" y="-40" width="80" height="80" rx="9" fill="url(#sxnChip)" class="sxn-body"/>
        <rect x="-31" y="-31" width="62" height="62" rx="5" class="sxn-in"/>
        <text y="11" text-anchor="middle" class="sxn-ai">AI</text>
      </g>
    </svg>
    <ol class="sxn-nodes">${nodes}</ol>
  </div>`;
};
const sxHero = () => `<section class="sx sx-hero sx-hero-eco sx-hero-photo" id="top" data-scene="none" aria-labelledby="sx-h1">
  <div class="sxp-bg" aria-hidden="true"></div>
  <div class="sx-stick"><div class="wrap sx-hero-grid"><div class="sx-hero-copy">
    <p class="eyebrow sx-hero-eyebrow">Energy technology ecosystem</p>
    <h1 id="sx-h1"><span class="sx-g">AI Services</span> Partner for the Energy Industry.</h1>
    <p class="sx-lede">We deliver AI services to energy operators, and back energy-technology companies with permanent capital to grow.</p>
    <div class="hero-ctas"><a class="btn btn-gold" href="#/products">Explore Portfolio <span class="arrow"></span></a><a class="btn btn-line" href="#/resources/case-studies">See our Work</a></div></div>
  <div class="sx-hero-visual net">${sxNet()}</div>
  </div></div>
</section>`;
function sxHeroInit() {
  const root = document.getElementById('top'); if (!root) return () => {};
  document.body.classList.add('sx-photo-hero');
  const net = root.querySelector('.sxn');
  const io = net && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { net.classList.add('sxn-on'); io.disconnect(); } }), { threshold: .2 }) : null;
  if (io) io.observe(net); else if (net) net.classList.add('sxn-on');
  return () => { if (io) io.disconnect(); document.body.classList.remove('sx-photo-hero'); };
}
