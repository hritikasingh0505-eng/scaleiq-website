/* The section under the hero on the service pages, one layout per service:
   AI Enablement = dial, Staff Augmentation = badges, Product Engineering = four modules, Professional Services = plug and connect,
   Technical Consulting = building floors. Application Development & Management uses open-panels.js, which also drives the changing
   topics here (every 4 seconds, still while hovered). Below 981px the changing ones become a stacked list. Styles: redesign.css under .svx */
(() => {
const f = n => +n.toFixed(1);
const body = (t, E) => `<h3>${E(t.title)}</h3><p>${E(t.d)}</p><div class="svx-l">Typical use cases</div><ul>${t.b.map(b => `<li>${E(b)}</li>`).join('')}</ul>`;
// topics with one open at a time; o.item(i) adds a style, o.mark(i) the part drawn on the button, o.extra(i) anything beside it
const topics = (cls, tabs, E, o, decor = '') => `<div class="svx svx-${cls} rv" data-auto style="--n:${tabs.length}">${decor}${tabs.map((t, i) => { const s = o.item ? o.item(i) : ''; return `<div class="svx-i${i ? '' : ' on'}" style="--i:${i};${s}"${o.angle ? ` data-a="${o.angle(i)}"` : ''}><button type="button" class="svx-b" id="svx-b${i}" aria-expanded="${!i}" aria-controls="svx-p${i}">${o.mark || ''}<span>${E(t.t)}</span>${o.after || ''}</button>${o.extra ? o.extra(i) : ''}<div class="svx-p" id="svx-p${i}" role="region" aria-labelledby="svx-b${i}">${body(t, E)}</div></div>`; }).join('')}</div>`;

/* ---------- AI dial ---------- */
function dial(tabs, E) { const n = tabs.length, r = 215, step = 66, y = i => (i - (n - 1) / 2) * step, x = i => Math.sqrt(r * r - y(i) ** 2), a = i => f(Math.atan2(y(i), x(i)) * 180 / Math.PI), Y = y(n - 1), X = x(n - 1);
  const hub = `<svg class="svx-hub" viewBox="-110 -230 340 460" aria-hidden="true"><defs><linearGradient id="svx-m" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#C3CDD9"/><stop offset="1" stop-color="#7F90A6"/></linearGradient><radialGradient id="svx-n" cx=".36" cy=".28" r=".85"><stop stop-color="#4A6F9C"/><stop offset=".5" stop-color="#1F3860"/><stop offset="1" stop-color="#0B1830"/></radialGradient><linearGradient id="svx-g" x2="1" y2="1"><stop stop-color="#F0D998"/><stop offset=".5" stop-color="#D8B25A"/><stop offset="1" stop-color="#A37D2C"/></linearGradient></defs>
    <path d="M${f(X)},${f(-Y)}A${r},${r} 0 0 1 ${f(X)},${f(Y)}" fill="none" stroke="#B9C4D1" stroke-width="5"/><path d="M${f(X)},${f(-Y)}A${r},${r} 0 0 1 ${f(X)},${f(Y)}" fill="none" stroke="#F1F4F8" stroke-width="2.4"/>
    <ellipse cx="8" cy="16" rx="94" ry="92" fill="#0A1726" opacity=".16"/><circle r="94" fill="url(#svx-m)"/><circle r="84" fill="#DCE3EB"/>${Array.from({ length: 60 }, (_, i) => `<path d="M0,-82V-${i % 5 ? 77 : 73}" stroke="${i % 5 ? '#8FA0B5' : '#1A2F52'}" stroke-width="${i % 5 ? 1 : 2}" transform="rotate(${i * 6})"/>`).join('')}
    <g class="svx-hand"><path d="M60,-13L104,0L60,13Z" fill="url(#svx-g)" stroke="#8A6C28" stroke-width="1"/></g><circle r="66" fill="url(#svx-g)"/><circle r="61" fill="url(#svx-n)"/><path d="M-44,-28A52,52 0 0 1 6,-51" fill="none" stroke="#A9C2DC" stroke-width="3" stroke-linecap="round" opacity=".5"/><text text-anchor="middle" y="15" font-family="Orbitron,sans-serif" font-weight="700" font-size="42" fill="#E9CB84">AI</text></svg>`;
  return topics('dial', tabs, E, { item: i => `--x:${f(x(i))}px;--y:${f(y(i))}px`, angle: a, mark: '<i aria-hidden="true"></i>' }, hub); }

/* ---------- plug and connect ---------- */
function plug(tabs, E) { const n = tabs.length, h = 72, g = 14, H = n * h + (n - 1) * g;
  const cable = i => { const y = f((i * (h + g) + h / 2) / H * 100), d = `M0,${y}C55,${y} 45,50 100,50`, p = (c, w) => `<path d="${d}" pathLength="1" stroke="${c}" stroke-width="${w}"/>`; return `<svg class="svx-cable" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${p('#8A6C28', 11)}${p('#D8B25A', 8)}${p('#F6E7BD', 2)}</svg>`; };
  return topics('plug', tabs, E, { item: i => `--r:${i + 1}`, after: '<i aria-hidden="true"></i>', extra: cable }); }

/* ---------- building floors, first topic on the ground floor ---------- */
const floors = (tabs, E) => topics('floors', tabs, E, { item: i => `--r:${tabs.length - i}`, after: '<i aria-hidden="true"></i>' }, '<div class="svx-base" aria-hidden="true"></div>');

/* ---------- specialist badges ---------- */
const ICONS = ['<path d="M14.5 6.2a4 4 0 0 0-5.3 5L3.6 16.800a1.900 1.900 0 0 0 0 2.700l.9.900a1.900 1.900 0 0 0 2.700 0l5.600-5.600a4 4 0 0 0 5-5.300l-2.600 2.600-2.600-.700-.700-2.600Z"/>', '<circle cx="5.500" cy="17" r="2"/><circle cx="10" cy="9.500" r="2"/><circle cx="15" cy="14" r="2"/><circle cx="19" cy="6" r="2"/><path d="M6.500 15.300l2.500-4.100M11.500 10.900l2 1.800M16 12.300l2.100-4.500"/>', '<path d="M3 17.500h18M5 17.500v-2.500a7 7 0 0 1 14 0v2.500M9.800 8.400V13M14.200 8.400V13M9.800 7.500a2.200 2.200 0 0 1 4.400 0"/>'];
const badges = (tabs, E) => `<div class="svx-badges rv">${tabs.map((t, i) => `<article class="svx-badge"><div class="svx-top"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[i % 3]}</svg><h3>${E(t.title)}</h3></div><p>${E(t.d)}</p><ul>${t.b.map(b => `<li>${E(b)}</li>`).join('')}</ul></article>`).join('')}</div>`;

/* ---------- four modules, one product ---------- */
const modules = (tabs, E) => `<div class="svx-mods rv">${tabs.map(t => `<article class="svx-mod"><h3>${E(t.title)}</h3><p>${E(t.d)}</p><ul>${t.b.map(b => `<li>${E(b)}</li>`).join('')}</ul></article>`).join('')}<div class="svx-core" aria-hidden="true"><b>Your<br>product</b></div></div>`;

/* ---------- AI Enablement, how we deliver value: four slim gears that turn each other, with the step's title inside; every second one starts half a tooth on and turns the other way ---------- */
const wheel = turn => { const d = []; for (let i = 0; i < 24; i++) for (const [o, q] of [[-.3, 75.5], [-.18, 83.5], [.18, 83.5], [.3, 75.5]]) { const a = (i + turn + o) * Math.PI / 12; d.push(`${f(Math.cos(a) * q)},${f(Math.sin(a) * q)}`); } return `M${d.join('L')}Z`; };
const WHEELS = [wheel(0), wheel(.5)], GEAR = [['#27406A', '#0F2140'], ['#5478A4', '#34537C'], ['#27406A', '#0F2140'], ['#D8B25A', '#9A7730']];
const gear = i => { const c = GEAR[i % 4], w = s => `<path class="gr-a${i % 2 ? ' gr-b' : ''}" d="${WHEELS[i % 2]}" fill="${s}"/>`; return `<g transform="translate(0 3)">${w(c[1])}</g>${w(c[0])}<circle r="64" fill="${c[1]}"/><circle cy="1.5" r="62.5" fill="#fff"/>`; };
const gears = (cards, E) => `<div class="gr-w rv"><svg class="gr-row" viewBox="0 0 640 172" aria-hidden="true">${cards.map((c, i) => `<g transform="translate(${80 + i * 160} 86)">${gear(i)}</g>`).join('')}</svg>
  <ol class="gr-r">${cards.map((c, i) => `<li><svg viewBox="-85 -85 170 174" aria-hidden="true">${gear(i)}</svg><div class="gr-h"><span class="gr-n" aria-hidden="true">${i + 1}</span><h3>${E(c.t)}</h3></div><p>${E(c.d)}</p></li>`).join('')}</ol></div>`;

/* ---------- last section on the other services: one 3D picture beside a list of short points ---------- */
const pt = (x, y, z) => `${f((x - y) * .866)},${f((x + y) * .5 - z)}`;
const box = (x, y, z, w, d, h, c) => { const X = x + w, Y = y + d, q = (s, ...p) => `<path d="M${p.join('L')}Z" fill="${s}"/>`;
  return q(c[1], pt(x, Y, z), pt(X, Y, z), pt(X, Y, z + h), pt(x, Y, z + h)) + q(c[2], pt(X, y, z), pt(X, Y, z), pt(X, Y, z + h), pt(X, y, z + h)) + q(c[0], pt(x, y, z + h), pt(X, y, z + h), pt(X, Y, z + h), pt(x, Y, z + h)); };
const NAVY = ['#2F4E7C', '#1B3157', '#0F2140'], BLUE = ['#7FA0C6', '#5478A4', '#3D5F8A'], PALE = ['#C9D8E8', '#A3B8CE', '#8BA3BD'], GOLD = ['#F0D998', '#D8B25A', '#B08A38'];
const plate = `<ellipse cy="26" rx="112" ry="56" fill="#0A1726" opacity=".07"/>${box(-66, -66, -10, 132, 132, 4, GOLD)}${box(-66, -66, -6, 132, 132, 6, ['#EEF2F7', '#C9D3DF', '#AAB8C9'])}`;
// flat shapes [path, x, y, colours] raised to height h, all pieces layer by layer so that they sit inside each other
const raise = (list, h) => Array.from({ length: h + 1 }, (_, j) => list.map(([d, x, y, c]) => `<path d="${d}" transform="translate(${f((x - y) * .866)} ${f((x + y) * .5 - j)}) matrix(.866 .5 -.866 .5 0 0)" fill="${c[j === h ? 0 : 1]}"/>`).join('')).join('');
const jig = (top, right, bottom, left) => `M0,0${top ? 'H20C17,5 18,13 27,13C36,13 37,5 34,0' : ''}H54${right ? 'V20C59,17 67,18 67,27C67,36 59,37 54,34' : ''}V54${bottom ? 'H34C37,59 36,67 27,67C18,67 17,59 20,54' : ''}H0${left ? 'V34C5,37 13,36 13,27C13,18 5,17 0,20' : ''}Z`;
const HEX = 'M0,-22L19,-11V11L0,22L-19,11V-11Z';
const ART = {
  'staff-augmentation': () => raise([[jig(0, 1, 1, 0), -55, -55, NAVY], [jig(0, 0, 1, 1), 1, -55, BLUE], [jig(1, 1, 0, 0), -55, 1, PALE]], 12) + `<g class="ls-up">${raise([[jig(1, 0, 0, 1), 1, 1, GOLD]], 12)}</g>`,
  'product-eng': () => [[-56, 72, GOLD], [-27, 54, PALE], [2, 36, BLUE], [31, 18, NAVY]].map(([y, h, c]) => box(-14, y, 0, 28, 25, h, c)).join(''),
  'professional-services': () => box(-60, -28, 0, 34, 56, 44, NAVY) + box(-26, -18, 30, 52, 36, 7, PALE) + `<g class="ls-go">${box(-22, -8, 37, 16, 16, 13, GOLD)}</g>` + box(26, -28, 0, 34, 56, 44, BLUE),
  'technical-consulting': () => raise([[HEX, -20, -18, NAVY], [HEX, 20, -18, BLUE], [HEX, -40, 17, PALE], [HEX, 0, 17, GOLD], [HEX, 40, 17, NAVY]], 18) };
const last = (k, cards, E) => `<div class="ls-w rv"><svg viewBox="-118 -100 236 184" aria-hidden="true">${plate}${ART[k]()}</svg><ul class="ls-r">${cards.map(c => `<li><h3>${E(c.t)}</h3><p>${E(c.d)}</p></li>`).join('')}</ul></div>`;

const KINDS = { 'ai-enablement': dial, 'staff-augmentation': badges, 'product-eng': modules, 'professional-services': plug, 'technical-consulting': floors };
window.SVCSEC = { has: k => !!KINDS[k], html: (k, tabs, E) => KINDS[k](tabs, E), gears, last, kit: { pt, box, plate, NAVY, BLUE, PALE, GOLD } };
})();
