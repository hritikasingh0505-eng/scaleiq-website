/* 3D models for two "Whom We Serve" pages, in the same style as the Oil & Gas well (oil-gas-well.js):
   renewables: a cutaway coast where offshore wind, solar, gas and storage feed a city through underground cables
   gccs: a raised world map with the capability center in India linked to energy sites; every site shows its real local time
   Uses the drawing kit in oil-gas-hero.js. The frame, timing and start on scroll are shared with the well (.ogw in redesign.css). */
(() => {
const kit = window.OGHERO && OGHERO.kit; if (!kit) return;
const { P, pt, poly, line, box, cyl, lattice, rail, tree, sh, K, f, defs, rnd, shadow, face, metal, calm } = kit;
const seq = (d, s, c = 'ogw-in') => `<g class="${c}" style="--d:${d}s">${s}</g>`;
const draw = (d, t) => `class="ogw-draw" style="--d:${d}s;--t:${t}s" pathLength="1"`;
const text = (x, y, t, size, c, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-weight="${o.w || 600}" fill="${c}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.sp ? ` letter-spacing="${o.sp}"` : ''}>${t}</text>`;
const on = (x, y, z, t, size, c, o) => { const [a, b] = P(x, y, z); return text(a, b, t, size, c, o); };
// white reading card: cx = middle, y = top
const card = (cx, y, w, name, value) => `<rect x="${f(cx - w / 2)}" y="${f(y)}" width="${w}" height="50" rx="8" fill="#fff" stroke="#D8B25A" stroke-width="1.2"/>` + text(cx, y + 19, name, 12.5, '#4A5B72', { a: 'middle', w: 500 }) + text(cx, y + 39, value, 17, '#0A1726', { a: 'middle', w: 700 });
function start(view, n) { kit.view(view); kit.reseed(n); Object.keys(defs).forEach(k => delete defs[k]); }
function finish(cls, vb, alt, s, pre) { kit.view();
  return `<svg class="${cls}" viewBox="${vb.map(f).join(' ')}" font-family="Inter,system-ui,sans-serif" role="img" aria-label="${alt}"><defs><filter id="og-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter><filter id="og-wide" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>${Object.values(defs).join('')}</defs>${s}</svg>`.replace(/(id="|url\(#|href="#)og-/g, `$1${pre}-`); }

/* ================= Renewables & utilities ================= */
const S = 30, COAST = { ax: S, ay: 0, bx: -S * .2588, by: S * .483, r: S, e: S * .5 }, D = 8, BOT = -7, SEA = -.3;
const POWER = [['Offshore wind', 186, 4, ' MW'], ['Solar park', 142, 3, ' MW'], ['Battery storage', 64, 1, '%'], ['City demand', 310, 4, ' MW']];
const lv = (r, tag) => `<${tag} class="lv" data-base="${r[1]}" data-step="${r[2]}" data-dec="0">${r[1]}</${tag}>${r[3]}`;

// wind turbine facing the reader; base at height z
function turbine(x, y, z, h, r, i, far) { const [a, b] = P(x, y, z), t = b - h * 26, w = 2 + h * .5, l = r * 26;
  const blades = [0, 120, 240].map(g => `<g transform="rotate(${g + i * 37})"><path d="M-2,0L${f(-l * .08)},${f(-l * .22)}L-.6,${f(-l)}L.9,${f(-l)}L2,0Z" fill="#F9FAFC" stroke="#7E90A8" stroke-width=".8"/><path d="M-1.2,${f(-l * .86)}L1,${f(-l * .86)}" stroke="${K.gold}" stroke-width="3"/></g>`).join('');
  return `<g${far ? ' opacity=".62"' : ''}><path d="M${f(a - w)},${f(b)}L${f(a - 2.4)},${f(t)}H${f(a + 2.4)}L${f(a + w)},${f(b)}A${f(w)},${f(w * .5)} 0 0 1 ${f(a - w)},${f(b)}Z" fill="${metal(K.white)}" stroke="#8494A8" stroke-width=".7"/><rect x="${f(a - 5)}" y="${f(t - 6)}" width="12" height="9" rx="2" fill="#DDE3EB" stroke="#8494A8" stroke-width=".7"/><g transform="translate(${f(a)} ${f(t - 2)})"><g>${blades}${calm ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${12 + i * 1.7}s" repeatCount="indefinite"/>`}</g><circle r="4.6" fill="${K.navy}"/><circle r="1.8" fill="${K.gold}"/></g></g>`; }
function solar(x, y, w, d = 1.25) { const hi = 1.05, lo = .22, n = Math.round(w / .55), g = (u, v) => [x + w * u, y + d * v, hi + (lo - hi) * v]; let s = shadow(x, y + .1, w, d, .22);
  [.1, .5, .9].forEach(u => s += line([[x + w * u, y + .15, 0], [x + w * u, y + .15, .95]], K.steel, 1.8)); s += poly([g(0, 0), g(1, 0), g(1, 1), g(0, 1)], face('#4A73A8', '#183055'), 'stroke="#E9EEF4" stroke-width="1.5" stroke-linejoin="round"');
  for (let i = 1; i < n; i++) s += line([g(i / n, 0), g(i / n, 1)], '#A9C2DC', .7); return s + line([g(0, .5), g(1, .5)], '#A9C2DC', .9); }
const tower = (x, y, w, d, h, c, lit = .3) => shadow(x, y, w, d, .24) + box(x, y, 0, w, d, h, c, { win: { rows: Math.round(h / .6), cw: .42, lit, glass: c === K.white ? '#8FAAC8' : '#6F8FB5' }, trim: 1.1, para: 1 }) + box(x + w * .3, y + d * .3, h, w * .4, d * .4, .26, K.steel);
// transformers, switchgear and the steel frame the lines hang from
function substation(x, y) { let s = shadow(x, y, 3.2, 3, .2) + box(x, y, 0, 3.2, 3, .1, K.pale, { top: '#E6EBF1', trim: 1 });
  const frame = q => [x + .3, x + 1.6, x + 2.9].map(a => line([[a, q, .1], [a, q, 2.3]], K.navy, 2.6)).join('') + line([[x + .3, q, 2.3], [x + 2.9, q, 2.3]], K.navy, 2.6) + line([[x + .3, q, 2.05], [x + 2.9, q, 2.05]], '#4A6F9C', 1) + [x + .75, x + 1.15, x + 2.05, x + 2.45].map(a => line([[a, q, 2.25], [a, q, 1.75]], K.gold, 2.6)).join('');
  s += frame(y + .4);
  [0, 1.5].forEach(i => { const a = x + .3 + i; s += box(a, y + 1.35, .1, 1.15, .95, .85, K.blue, { trim: .9 }); for (let k = 0; k < 6; k++) s += line([[a + .12 + k * .18, y + 2.3, .2], [a + .12 + k * .18, y + 2.3, .84]], '#27406A', 1.4); [.25, .58, .9].forEach(k => s += cyl(a + k, y + 1.8, .95, .07, .42, K.white, { bands: [.14, .28], bc: '#8FA0B5', bw: 1, top: K.gold })); });
  return s + rail([[x + .05, y + 2.95, .1], [x + 3.15, y + 2.95, .1], [x + 3.15, y + .05, .1]], '#8FA0B5', .4); }
function battery(x, y, w) { let s = shadow(x, y, w, 2.9, .2); for (let j = 0; j < 3; j++) { const b = y + j * 1.05; s += box(x, b, 0, w, .72, .95, K.white, { trim: 1 }); const n = Math.round(w / .55); for (let i = 1; i < n; i++) s += line([[x + w * i / n, b + .72, .12], [x + w * i / n, b + .72, .84]], '#AEB9C7', .9); for (let i = 0; i < n; i += 2) s += line([[x + w * (i + .3) / n, b + .72, .72], [x + w * (i + .7) / n, b + .72, .72]], i % 4 ? '#6F8FB5' : K.gold, 2.4); } return s; }
function gas(x, y) { let s = shadow(x, y, 3.6, 1.6, .22) + cyl(x + 3.3, y + .5, 0, .24, 4.1, K.white, { bands: [3.1, 3.6], bc: K.gold, bw: 2 }) + cyl(x + 4.1, y + .5, 0, .24, 4.1, K.white, { bands: [3.1, 3.6], bc: K.gold, bw: 2 }) + box(x, y, 0, 2.9, 1.6, 1.5, K.navy, { win: { rows: 1, cw: .5, lit: .4 }, trim: 1.3, para: 1 }); return s + box(x + 2.9, y + .3, 0, 1.5, 1, .8, K.steel, { trim: .8 }); }
function control(x, y, w, size) { const d = 2.2, h = 1.9, Y = y + d; let s = shadow(x, y, w, d, .26) + box(x, y, 0, w, d, h, K.deep, { top: '#E3E9F0', trim: 2, para: 1 }); const n = Math.floor((w - .4) / .6);
  for (let i = 0; i < n; i++) { const a = x + .25 + i * .6; s += poly([[a, Y, .28], [a + .48, Y, .28], [a + .48, Y, .95], [a, Y, .95]], rnd() < .45 ? '#E9CB84' : '#6F8FB5'); }
  return s + on(x + .28, Y, 1.24, 'GRID CONTROL', size, K.gold, { w: 700 }) + box(x + .5, y + .5, h, 1.1, .9, .34, K.steel) + cyl(x + w - 1, y + 1, h, .07, 1.2, K.navy) + cyl(x + w - 1, y + 1, h + 1.2, .34, .08, K.gold); }
function pylon(x, y, h) { const arm = (z, w) => line([[x - w, y, z], [x, y, z + .28], [x + w, y, z]], K.navy, 1.7) + line([[x - w, y, z], [x - w, y, z - .28]], K.gold, 2) + line([[x + w, y, z], [x + w, y, z - .28]], K.gold, 2); return lattice(x, y, 0, .5, .1, h, 8, K.blue) + arm(h * .72, .9) + arm(h * .9, .7); }
const wire = (a, b, d = 14) => { const p = P(...a), q = P(...b); return `<path d="M${p.map(f)}Q${f((p[0] + q[0]) / 2)},${f((p[1] + q[1]) / 2 + d)} ${q.map(f)}" fill="none" stroke="#5C7399" stroke-width="1"/>`; };

const CW = { L: 34, r0: 7.4, r1: 13.4, front: [[2.7, 8.6, 3.2], [8.3, 8.6, 3.2]], back: [[5.4, 2.4, 6.6, 2.3], [10.4, 1.6, 6.6, 2.3]], solar: [14.3, 5, [4.3, 6.2]], gas: [15, .9], sub: [20.3, 4.5], ctl: [23.7, 1, 5, 17], bat: [24.6, 4.5, 3.4], city: 29, py: [20.1, 28], fs: 15.5 };
const CT = { L: 20, r0: 4.6, r1: 7.1, front: [[3.6, 7.8, 2.6]], back: [[5.7, 1.8, 6, 2]], solar: [7.3, 3.4, [4.3, 6.2]], sub: [11.1, 4.5], bat: [8, .8, 2.9], city: 14.9, py: [], fs: 21, tall: 1 };

function coast(o, pre) { const { L, r0, r1, tall } = o; start(COAST, 23);
  const seabed = x => { const t = Math.max(0, Math.min(1, (x - r0) / (r1 - r0))), q = t * t * (3 - 2 * t); return -4.1 * (1 - q) + (t < 1 ? .07 * Math.sin(x * 1.7) * (1 - q) : 0); };
  const XS = []; for (let i = 0; i <= 90; i++) XS.push(L * i / 90);
  let xs = r0; while (seabed(xs) < SEA) xs += .02;
  const low = x => seabed(x) - 1.25 - .08 * Math.sin(x * .9), rock = x => -5.75 + .14 * Math.sin(x * .42 + 1);
  const band = (a, b, c) => poly(XS.map(x => [x, D, a(x)]).concat(XS.slice().reverse().map(x => [x, D, b(x)])), c, `stroke="${c}" stroke-width=".7"`);
  let s = `<polygon points="${pt([[.6, D + .8, BOT], [L + .8, D + .8, BOT], [L + 1.4, 1, BOT], [2, 1, BOT]])}" fill="#0A1726" opacity=".3" filter="url(#og-wide)"/>`;
  // right-hand side of the block
  [[0, -1.2, '#D9C9A0'], [-1.2, rock(L), '#8093AB'], [rock(L), BOT, '#33496B']].forEach(([a, b, c]) => s += poly([[L, 0, a], [L, D, a], [L, D, b], [L, 0, b]], sh(c, .78)));
  // cut face
  s += band(rock, () => BOT, '#33496B') + band(low, rock, '#8093AB') + band(seabed, low, '#D9C9A0');
  [['#B59F6B', seabed, low, 80], ['#4E627E', low, rock, 60], ['#9DB2CE', rock, () => BOT, 40]].forEach(([c, a, b, n]) => { let d = ''; for (let i = 0; i < n * L / 34; i++) { const x = .3 + rnd() * (L - .8), t = a(x) - .2, u = b(x) + .2; if (t <= u) continue; const [p, q] = P(x, D, u + rnd() * (t - u)); d += `M${f(p)},${f(q)}h${c === '#B59F6B' ? 1 : 8}`; } s += `<path d="${d}" stroke="${c}" stroke-width="${c === '#B59F6B' ? 2.2 : 1.1}" stroke-linecap="round" opacity=".5" fill="none"/>`; });
  const wx = XS.filter(x => x < xs).concat(xs);
  s += poly([[0, D, SEA], [xs, D, SEA]].concat(wx.slice().reverse().map(x => [x, D, seabed(x)])), face('#86AFD6', '#3C6898'));
  // surface: land, beach and sea
  s += poly([[r1, 0], [L, 0], [L, D], [r1, D]], '#F3F5F8', 'stroke="#C6CFDA" stroke-width="1"'); for (let i = Math.ceil(r1 / 2) * 2; i < L; i += 2) s += line([[i, 0], [i, D]], '#E2E7ED', .7); for (let i = 2; i < D; i += 2) s += line([[r1, i], [L, i]], '#E2E7ED', .7);
  s += poly([[xs, 0, SEA], [r1, 0], [r1, D], [xs, D, SEA]], '#E9DDBC') + poly([[0, 0, SEA], [xs, 0, SEA], [xs, D, SEA], [0, D, SEA]], face('#8FB4D8', '#6A97C5'));
  for (let i = 0; i < L * 1.4; i++) { const x = .3 + rnd() * (xs - 1.6), y = .3 + rnd() * (D - .6); s += line([[x, y, SEA], [x + .4 + rnd() * .7, y, SEA]], '#E4EFF9', 1, 'opacity=".7"'); }
  s += line([[xs, 0, SEA], [xs, D, SEA]], '#fff', 2.4, 'opacity=".9"') + line([[0, D, SEA], [xs, D, SEA]], '#EAF3FB', 1.6);

  // back of the site
  o.back.forEach(([x, y, h, r], i) => s += seq(.5 + i * .2, turbine(x, y, SEA, h, r, i + 3, 1)));
  if (o.py.length) { const [a, b] = o.py, h = 5.4; s += seq(1.8, wire([a + .9, .5, h * .72 - .28], [b - .9, .5, h * .72 - .28], 20) + wire([a + .7, .5, h * .9 - .28], [b - .7, .5, h * .9 - .28], 20) + pylon(a, .5, h) + pylon(b, .5, h)); }
  if (o.gas) s += seq(1.4, gas(...o.gas));
  if (o.ctl) s += seq(2.4, control(...o.ctl));
  if (tall) s += seq(2.1, battery(...o.bat));
  const c = o.city, T = tall ? .88 : .9;
  s += seq(2.8, tower(c + .2, .9, 1.3 * T, 1.2, 4.6, K.navy) + tower(c + 1.9 * T, .7, 1.2 * T, 1.2, 6, K.blue) + tower(c + 3.5 * T, .9, 1.3 * T, 1.2, 3.8, K.white));
  s += seq(3, tower(c + .9, 3.1, 1.4 * T, 1.2, 3.2, K.white) + tower(c + 2.9 * T, 3.1, 1.5 * T, 1.2, 4.2, K.navy, .5));
  // front of the site
  o.solar[2].forEach((y, i) => s += seq(1 + i * .2, solar(o.solar[0], y, o.solar[1])));
  s += seq(1.7, substation(...o.sub)); if (!tall) s += seq(2.1, battery(...o.bat));
  s += seq(3.2, tower(c + .3, 5.5, 1.3 * T, 1.1, 1.9, K.blue) + tower(c + 2.1 * T, 5.4, 1.1 * T, 1.1, 2.5, K.white) + tower(c + 3.6 * T, 5.5, 1.2 * T, 1.1, 1.6, K.navy, .5) + tree(c + 1.9 * T, 7.2, .7) + tree(c + 3.4 * T, 7.3, .7));
  [r1 + .6, o.sub[0] - .4].forEach(x => s += tree(x, .6, .8));

  // offshore turbines: foundations seen through the water, down into the seabed
  o.front.forEach(([x, h, r], i) => { const g = seabed(x); s += seq(i * .25, cyl(x, D - .05, g - 1.1, .34, SEA - g + 1.1, '#8FA6C2', { bands: [1.1], bc: '#5D789B' }) + cyl(x, D - .05, SEA, .42, .5, K.gold) + poly([[x - .9, D, g + .02], [x + .9, D, g + .02], [x + .55, D, g + .34], [x - .55, D, g + .34]], '#B9A878') + turbine(x, D - .05, SEA + .5, h, r, i)); });

  // cables in the ground: sources run to the substation, the substation feeds storage and the city
  const cz = x => Math.min(-.75, seabed(x) - .62), along = (a, b) => { const r = []; for (let i = 0; i <= 50; i++) { const x = a + (b - a) * i / 50; r.push([x, D, cz(x)]); } return r; };
  const si = o.sub[0] + .9, so = o.sub[0] + 2.3, cx = c + 2.2 * T, sx = o.solar[0] + o.solar[1] / 2, w0 = o.front[0][0], cable = (a, d, t) => line(a, '#0F2140', 10, draw(d, t)) + line(a, '#6F8FB5', 7, draw(d, t)) + seq(d + t, line(a, K.gold, 3.6) + line(a, '#FFF8E4', 2.6, 'class="ogw-flow" stroke-dasharray="3 15"'));
  s += cable([...along(w0 + .34, si), [si, D, 0]], 3.4, 2) + cable([[sx, D, 0], [sx, D, cz(sx)]], 3.9, .4) + cable([[so, D, 0], ...along(so, cx), [cx, D, 0]], 5.4, 1.2);
  const bx = tall ? 0 : o.bat[0] + o.bat[2] / 2; if (bx) s += cable([[bx, D, cz(bx)], [bx, D, 0]], 6, .4);
  [sx, si, so, cx, bx].forEach(x => { if (x) { const [a, b] = P(x, D, 0); s += `<circle cx="${f(a)}" cy="${f(b)}" r="5" fill="${K.gold}" stroke="#fff" stroke-width="1.6"/>`; } });

  // names on the cut face
  const n = tall ? o.fs - 1 : o.fs; s += on(.4, D, SEA - (tall ? 1.1 : .95), 'Sea', n, '#0F2140') + on(.4, D, -5.02, 'Seabed', n, '#4A3A12') + on(.4, D, -6.6, 'Bedrock', n, '#fff');
  if (!tall) { s += on(9.3, D, -5.3, 'Subsea cable', 14, '#0F2140') + on(si - .5, D, -1.95, 'Underground cable', 14, '#0F2140');
    [[(o.front[0][0] + o.front[1][0]) / 2, -1.1, 0], [sx, -2.5, 1], [bx, -2.5, 2], [cx, -2.5, 3]].forEach(([x, z, i]) => { const [a, b] = P(x, D, z), to = i ? P(x, D, cz(x))[1] + 5 : 0; s += seq(5.4 + i * .25, (i ? `<path d="M${f(a)},${f(b)}V${f(to)}" stroke="${K.gold}" stroke-width="1.6"/>` : '') + card(a, b, 122, POWER[i][0], lv(POWER[i], 'tspan'))); }); }
  const x0 = P(0, D, 0)[0] - 24, x1 = P(L, 0, 0)[0] + 16, t = o.front[0], y0 = P(0, D, SEA + .5 + t[1] + t[2])[1] - 14, y1 = P(0, D, BOT)[1] + 26;
  return finish('ogw-' + (tall ? 'tall' : 'wide'), [x0, y0, x1 - x0, y1 - y0], '3D cutaway of a coast: offshore wind turbines, a solar park, a gas plant and battery storage feed a substation and a city through cables under the sea and the ground', s, pre); }

/* ================= GCCs ================= */
// coastlines as [longitude, latitude], simplified
const LAND = [
  '-168,66 -162,70 -156,71 -141,70 -128,70 -115,68 -108,68 -95,69 -94,72 -88,69 -82,69 -82,67 -87,65 -94,61 -94,58.5 -88,56.5 -82.5,55 -82,52.5 -79.5,51.5 -78.5,54.5 -77,57 -78,62 -73,62 -69.5,59 -65,60 -61.5,56.5 -56,53 -56,51.5 -60,50 -66.5,50 -65,48.5 -64.5,46.5 -60,46 -64,44 -67,45 -70.5,43.5 -70,41.7 -74,40.5 -75.5,37 -76,35 -81,31.5 -80,27 -80.5,25.2 -82,27 -83,29.5 -85,30 -89.5,29.5 -94,29.5 -97,27.5 -97.5,22.5 -96,19 -94,18.2 -91,18.6 -90.3,21 -87,21.4 -88,17.5 -88.5,15.8 -83.5,15 -83.7,11 -81.5,9 -79.5,9.5 -77.3,8.5 -78,7.5 -80,7.3 -83,8.3 -85.8,10.5 -87.5,13 -91.5,14 -94.5,16.2 -100,17 -105.5,20 -106,23 -109.3,26.5 -112.5,30 -114.8,31.7 -112,27.5 -109.8,23 -112,25 -115,28.5 -117,32.5 -120.6,34.6 -122.5,37.5 -124.3,40.5 -124,46 -123,48.7 -127.5,51 -130.5,54.5 -134,58 -139.5,59.7 -146,60.8 -151.5,59.3 -154,58 -158.5,56 -163.5,54.8 -158,58.5 -162,59 -165.5,61.5 -161,64 -166,64.5',
  '-70,77 -55,79 -22,79 -20,75 -24,70.5 -32,68 -40,65 -43,60 -48,61 -53.5,66 -54,70 -58,75', '-61.5,66.5 -68,63 -73,64.5 -78,65 -73,68 -80,70.5 -89,71.5 -88,73.5 -80,73.5 -72,71 -67,69', '-117,70 -110,68.7 -102,69 -105,72.5 -115,73',
  '-77.3,8.5 -75,11 -71.5,12.2 -67,10.6 -62,10.6 -60,8.5 -55,6 -51,4 -50,0 -44,-2.7 -38.5,-3.7 -35,-6 -35,-9 -39,-13.5 -39,-18 -41,-22 -45,-23.5 -48.5,-26 -49,-28.7 -52.3,-32.5 -54.5,-34.8 -57.5,-34.5 -57,-36.5 -58,-38.3 -62,-39 -65,-41 -63.7,-42.7 -67,-45.5 -66,-48 -69,-51 -68.5,-52.5 -65.5,-54.8 -70,-55 -74,-52 -75.5,-47 -73,-42 -73.5,-37 -71.5,-32 -70.3,-25 -70.2,-18.5 -76,-14 -79,-8 -81.2,-5.5 -80,-3 -80.5,0 -78.7,1.8 -77.3,4 -77.7,7',
  '-6,35.8 -2,35.1 3,36.8 10,37.3 11,34.5 15,32.3 20,31 20.5,32.8 25,31.7 31,31.5 32.5,30 33.5,28 35.5,24 37.2,20 39.5,15.5 43,12 44.5,10.6 51,12 50.5,9 47.5,4 43,-1 39.5,-4.5 39,-7.5 40.6,-11 40.5,-15 36.5,-18 34.8,-20.5 35.4,-24 32.7,-26 32.5,-28.5 30,-31.5 26,-34 20,-34.8 18,-33 17,-29 14.8,-25 14,-21.5 11.8,-17 13.5,-12.5 13,-8.5 12,-5 9,-1 9.5,3 8.5,4.6 6,4.3 4,6.4 -2,4.8 -7.5,4.4 -11,6.8 -13.3,9 -16.7,12.5 -17.4,14.7 -16.2,19 -17,21 -14.8,25.8 -11.5,28.3 -9.8,30 -9.5,32.5',
  '-9.3,38.7 -8.8,42 -9,43.2 -1.8,43.4 -1.2,46 -4.5,48 -1.5,48.7 1.6,50.5 4.5,52.3 8,53.7 8.2,57 10.5,57.5 10.5,55 11,54 14,54 18.5,54.6 21,55.5 22,57.5 24,57.2 24,59.3 30,60 25,60.2 22,60.5 21.5,63 25.3,65 22,65.7 17.5,62 18.5,60 16.5,57.5 14,55.5 12.8,55.6 11,59 8,58.1 5.3,59.5 5.3,62 12,65.5 16,69 25.5,71 31,70 41,67 40,64.5 35,64.3 37.5,64 40,65 44,66.3 44,68.3 53,68.5 60,69 67,69 67.5,72.5 73,72 74,69 80,73 87,75 104,77.5 113,74 128,72.5 140,72.5 160,70 170,70 179,69 179,65.5 177.5,62.5 170,60 163.5,59.7 162,56.5 156.8,51 155.7,57 163,61.5 155,59.3 142.5,59.3 135.5,54.7 141,53 140.3,48 135,43.5 130.7,42.3 127.5,39.5 129.4,36 126.5,34.5 125,38 121.5,39 122,40.5 118,39 122.4,37 119.5,35 121.8,31.5 121.5,28.5 118,24.5 113.5,22.2 110,20.5 108,21.5 105.7,19 109,13 106.7,10.3 105,8.7 102,12.5 100.3,13.4 99.3,10 101,6.8 103.5,3.5 104,1.4 101,3 100,6.5 98.5,10 97.5,16.5 94.3,16 94,19 91.8,22.5 88,21.7 86.8,20.5 82.3,16.7 80.2,15 80,12 79.3,10.3 77.5,8.1 76.2,10 74.5,14 72.8,19 72.6,21.5 70.5,20.8 69,22.3 67,24.8 62,25.2 57.2,26 56,27.2 51.5,27.9 50,30 48,30 48.5,28 50.3,26.5 51.5,24.3 54.5,24.3 56.3,26 57,24 59.8,22.5 57,18.8 52,15.6 45,12.8 43.3,13 42.5,16.7 39,21.5 35,28 34.4,29.5 32.5,30 34.3,31.3 36,35 36,36.8 30.5,36.4 27.3,37 26.3,40 29,41.2 35,42 41,41.3 37.5,44.7 38,47 35,46.2 33.5,44.6 31,46.6 28.5,44 28,41.7 26,40.7 23,40.3 24,37.8 22.5,36.6 19.5,41 13.6,45.5 12.4,44.2 18.4,40 16,38 14.5,40.6 10,43.9 7,43.5 3.1,43 0,39.5 -2,36.8 -5.6,36',
  '-5.5,50 1.3,51.2 1.6,52.8 0,53.5 -1.6,55.5 -2,57.6 -5,58.6 -6,56.5 -3,54.5 -4.6,52', '-10,52 -6.3,52.2 -5.8,54.6 -8,55.2 -10,53.7', '-24,65.5 -22.5,63.9 -18.5,63.4 -13.7,65 -16,66.5', '49.3,-12 50.3,-15.8 47,-25 44,-24.5 44,-17', '80,9.7 81.8,7.5 80.5,6 79.8,7.8',
  '95.3,5.6 98,4 103.5,-1 106,-3 105.7,-5.8 102,-4 98.7,1.5', '105.3,-6.8 108.5,-6.7 114.4,-7.8 114.3,-8.7 108,-7.8', '109,1.5 111.5,2.5 115.5,5.5 117,7 119,5 117.7,2 116.5,-1.5 115.5,-4 111.5,-3.3 110,-1.3', '119,-5.5 120.5,-5.5 120.8,-2.7 123,-4.3 122,-1.5 123.3,-.8 121,-.9 120.2,.5 125,1.6 120,1.2 119,-3',
  '131,-.8 134,-.8 135,-3.3 138,-1.7 144,-3.9 147.8,-6 150.7,-10.5 147,-9.5 143,-9 138.5,-8.3 138,-5.5 133,-4', '120.6,18.5 122.2,18.4 121.6,14.5 124,13 120.6,13.8', '122,7.5 125.5,9.7 126.3,7 125.3,5.8', '130.9,34 135.5,35.6 137,37 139.5,38.5 140,41.3 141.9,39.5 140.8,35.8 137,34.6 135.5,33.6', '140,42 141.7,45.4 145.3,43.3 143,42', '130,33.3 131.7,33.4 130.7,31.2',
  '114,-22 113.5,-26 115.7,-32 115,-34.3 118,-35 123.5,-33.9 129,-31.6 134,-32.8 135.7,-34.9 137.8,-33 138,-35.6 140.5,-38 146.3,-39 150,-37.5 153,-31.5 153.2,-26 149.5,-22 146.3,-19 145.5,-15 142.6,-10.8 141.6,-13 140.8,-17.5 137,-16 135.5,-14.8 136.8,-12.3 132.5,-11.4 130.8,-12.4 129.3,-15 125.5,-14.2 122.2,-17.5 118,-20.4', '144.8,-40.8 148.2,-40.9 147.5,-43.5 146,-43.5', '172.8,-34.5 178.4,-37.7 175.3,-41.6 174,-39.2', '172.7,-40.6 174.2,-41.7 169,-46.6 166.5,-46 171,-42.5',
  '-84.9,21.9 -80.5,23.1 -74.2,20.2 -77.7,19.9', '-74.4,18.4 -72,19.9 -68.5,18.6 -71,17.7', '-59.3,47.8 -55.6,51.4 -53,47.2'].map(s => s.split(' ').map(p => p.split(',').map(Number)));
const LAKE = '49,46.5 53,46.8 51,44.5 53.8,41 53.8,37 49.5,37.3 49,41 47,43.5'.split(' ').map(p => p.split(',').map(Number));
// rounds the corners of a coastline
const soften = a => a.flatMap((p, i) => { const q = a[(i + 1) % a.length]; return [[p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]]; });

const HUB = { n: 'GCC India', tz: 'Asia/Kolkata', at: [78.3, 18.5] };
// name, time zone, place, card position (from the site), phone label position, model
const SITES = [
  { n: 'Houston', tz: 'America/Chicago', at: [-97, 31.5], c: [-118, 22], t: [-16, 8, 'end'], m: 'city' }, { n: 'Calgary', tz: 'America/Edmonton', at: [-114, 52], c: [-112, -34], t: [-14, 4, 'end'], m: 'derrick' },
  { n: 'Aberdeen', tz: 'Europe/London', at: [-1, 60], c: [-94, -20], t: [-16, 4, 'end'], m: 'platform' }, { n: 'Abu Dhabi', tz: 'Asia/Dubai', at: [52, 22.5], c: [-116, 26], t: [-20, 12, 'end'], m: 'tanks' },
  { n: 'Singapore', tz: 'Asia/Singapore', at: [103.5, 2], c: [128, -18], t: [20, 2, 'start'], m: 'columns' }, { n: 'Perth', tz: 'Australia/Perth', at: [118, -29.5], c: [-122, -8], t: [0, 34, 'middle'], m: 'domes' }];
const now = tz => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date());
const clock = (p, tag) => `<${tag} data-tz="${p.tz}">${now(p.tz)}</${tag}>`;
const MINI = {
  city: (x, y, z) => box(x - .7, y - .5, z, .5, .5, 1.5, K.blue, { win: { rows: 3, cw: .24 }, trim: .8 }) + box(x - .1, y - .6, z, .55, .5, 2.1, K.navy, { win: { rows: 4, cw: .26 }, trim: .9 }) + box(x + .35, y + .05, z, .5, .45, 1.1, K.white, { win: { rows: 2, cw: .24 }, trim: .8 }),
  derrick: (x, y, z) => box(x - .55, y - .45, z, 1.1, .9, .3, K.navy, { trim: 1 }) + lattice(x, y, z + .3, .34, .09, 1.9, 5, K.navy) + box(x - .14, y - .14, z + 2.2, .28, .28, .16, K.gold),
  platform: (x, y, z) => [[-.5, -.35], [.5, -.35], [-.5, .35], [.5, .35]].map(([a, b]) => line([[x + a, y + b, z - .3], [x + a, y + b, z + .5]], K.gold, 3)).join('') + box(x - .75, y - .5, z + .5, 1.5, 1, .28, K.navy, { trim: 1 }) + box(x - .65, y - .4, z + .78, .6, .7, .55, K.white, { win: { rows: 1, cw: .24 } }) + lattice(x + .35, y, z + .78, .26, .08, 1.5, 4, K.gold),
  tanks: (x, y, z) => [[-.5, -.2], [.4, -.3], [-.05, .4]].map(([a, b]) => cyl(x + a, y + b, z, .38, .75, K.white, { bands: [.25, .5], bc: '#C2CBD6', bw: 1, lid: '#C9D3DF' })).join(''),
  columns: (x, y, z) => cyl(x - .5, y, z, .17, 1.9, K.white, { bands: [.6, 1.3], bw: 1.4 }) + cyl(x, y - .1, z, .22, 1.4, K.steel, { bands: [.5, 1], bw: 1.4 }) + cyl(x + .5, y + .1, z, .17, 1, K.white, { bands: [.5], bw: 1.4 }),
  domes: (x, y, z) => cyl(x - .42, y, z, .42, .55, K.white, { dome: 1, bands: [.3] }) + cyl(x + .55, y + .1, z, .42, .55, K.white, { dome: 1, bands: [.3] }) };

const MW = { L: 36, DM: 20, by: 21.5, z: .38 }, MT = { L: 21, DM: 21, by: 22, z: .3, tall: 1 };
function world(o, pre) { const { L, DM, tall } = o, VIEW = { ax: S, ay: 0, bx: -4.6, by: o.by, r: S, e: S * .56 }; start(VIEW, 31);
  const M = ([a, b]) => [1 + (a + 171) / 352 * (L - 2), .9 + (80 - b) / 137 * (DM - 1.8)], Z = o.z;
  const shape = a => 'M' + soften(a).map(p => P(...M(p)).map(f).join()).join('L') + 'Z';
  let s = `<polygon points="${pt([[.6, DM + .6, -1.4], [L + .8, DM + .6, -1.4], [L + 1.2, 1, -1.4], [2, 1, -1.4]])}" fill="#0A1726" opacity=".34" filter="url(#og-wide)"/>` + box(0, 0, -1.4, L, DM, 1.4, K.deep, { top: face('#4A6F9C', '#233F69'), trim: 2 });
  for (let a = -150; a <= 180; a += 30) s += line([M([a, 80]), M([a, -57])], '#A9C2DC', .7, 'opacity=".28"'); for (let b = -40; b <= 80; b += 20) s += line([M([-171, b]), M([181, b])], '#A9C2DC', .7, 'opacity=".28"');
  // raised continents
  const d = LAND.map(shape).join(''), up = k => `<use href="#og-land" transform="translate(0 ${f(-Z * 26 * k)})"`;
  s += `<path id="og-land" d="${d}" stroke-linejoin="round"/>`.replace('<path', '<defs><path').replace('/>', '/></defs>') + `<use href="#og-land" transform="translate(7 6)" fill="#0A1726" opacity=".4" filter="url(#og-soft)"/>`;
  for (let k = 0; k < 8; k++) s += up(k / 8) + ` fill="${k < 2 ? '#7388A3' : '#93A5BB'}" stroke="${k < 2 ? '#7388A3' : '#93A5BB'}" stroke-width=".8"/>`;
  s += up(1) + ` fill="#F1F4F7" stroke="#fff" stroke-width="1"/>` + `<path d="${shape(LAKE)}" transform="translate(0 ${f(-Z * 26)})" fill="#4A6F9C"/>`;

  const h = M(HUB.at), far = p => Math.hypot(p[0] - h[0], (p[1] - h[1]) * .6), pts = SITES.map(q => ({ ...q, p: M(q.at) }));
  // gold rings around the centre
  const [ha, hb] = P(...h, Z); [1.5, 2.3].forEach((r, i) => s += `<ellipse cx="${f(ha)}" cy="${f(hb)}" rx="${f(r * S)}" ry="${f(r * S * .56)}" fill="${i ? 'none' : '#D8B25A'}" fill-opacity=".16" stroke="${K.gold}" stroke-width="${i ? 1 : 1.6}" opacity="${i ? .6 : 1}"/>`);
  // links: an arc through the air from the centre to each site
  const arc = q => { const r = [], top = .7 + far(q.p) * (tall ? .3 : .35), hz = Z + 1.1; for (let i = 0; i <= 44; i++) { const t = i / 44; r.push([h[0] + (q.p[0] - h[0]) * t, h[1] + (q.p[1] - h[1]) * t, hz + (Z + .5 - hz) * t + top * 4 * t * (1 - t)]); } return r; };
  const site = q => seq(1.2 + far(q.p) * .05, tall ? `<circle class="ogw-halo" cx="${f(P(...q.p, Z)[0])}" cy="${f(P(...q.p, Z)[1])}" r="9" fill="none" stroke="${K.gold}" stroke-width="2"/><circle cx="${f(P(...q.p, Z)[0])}" cy="${f(P(...q.p, Z)[1])}" r="7" fill="${K.gold}" stroke="${K.navy}" stroke-width="2"/>` : shadow(q.p[0] - .7, q.p[1] - .4, 1.4, .8, .3) + MINI[q.m](...q.p, Z));
  // the capability center
  const hub = () => { const [x, y] = h, k = tall ? 1.15 : 1; return box(x - 1.15 * k, y - .75 * k, Z, 2.3 * k, 1.5 * k, .55, K.white, { trim: 1.4, para: 1, win: { rows: 1, cw: .34, lit: .5, glass: '#8FAAC8' } }) + box(x - .75 * k, y - .55 * k, Z + .55, .8 * k, .9 * k, 3.1, K.navy, { win: { rows: 7, cw: .28, lit: .35 }, trim: 1.4, para: 1 }) + box(x + .05 * k, y - .4 * k, Z + .55, .75 * k, .8 * k, 2, K.blue, { win: { rows: 4, cw: .28, lit: .3, glass: '#B2C8DF' }, trim: 1.2, para: 1 }) + line([[x - .35 * k, y, Z + 3.65], [x - .35 * k, y, Z + 4.4]], K.steel, 1.8); };
  // farther north is drawn first
  let peak = 0; const links = pts.map(q => { const a = arc(q); a.forEach(p => { peak = Math.min(peak, P(...p)[1]); }); const t = .7 + far(q.p) * .05; return line([[...h, Z], [...q.p, Z]], '#0A1726', 2, `opacity=".16"`) + line(a, '#8A6C28', 4, draw(2.2, t)) + line(a, '#E9C56F', 2.6, draw(2.2, t)) + line(a, '#fff', 4.4, 'class="ogw-pulse" pathLength="1" stroke-dasharray=".05 .95"'); });
  const all = pts.map(q => [q.p[1], site(q)]).concat([[h[1], seq(.4, hub())]]).sort((a, b) => a[0] - b[0]).map(q => q[1]).join('');
  s += links.join('') + all;

  if (tall) pts.forEach(q => { const [a, b] = P(...q.p, Z), [x, y, e] = q.t; s += `<text x="${f(a + x)}" y="${f(b + y)}" text-anchor="${e}" font-size="24" font-weight="700" fill="#0A1726" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${q.n}</text>`; });
  else { pts.forEach((q, i) => { const [a, b] = P(...q.p, Z), cx = a + q.c[0], cy = b + q.c[1]; s += seq(3 + i * .2, `<path d="M${f(a)},${f(b)}L${f(cx)},${f(cy)}" stroke="${K.gold}" stroke-width="1.6"/><circle cx="${f(a)}" cy="${f(b)}" r="4.5" fill="${K.gold}" stroke="#fff" stroke-width="1.5"/>` + card(cx, cy - 25, 112, q.n, clock(q, 'tspan'))); }); }
  const top = P(...h, Z + 4.4), cw = tall ? 168 : 136; s += seq(1, tall ? `<rect x="${f(top[0] - cw / 2)}" y="${f(top[1] - 40)}" width="${cw}" height="40" rx="8" fill="#0F2140" stroke="${K.gold}" stroke-width="1.6"/>` + text(top[0], top[1] - 12, HUB.n, 23, '#fff', { a: 'middle', w: 700 }) : `<rect x="${f(top[0] - cw / 2)}" y="${f(top[1] - 52)}" width="${cw}" height="52" rx="8" fill="#0F2140" stroke="${K.gold}" stroke-width="1.6"/>` + text(top[0], top[1] - 32, HUB.n, 14, '#E9CB84', { a: 'middle' }) + text(top[0], top[1] - 11, clock(HUB, 'tspan'), 18, '#fff', { a: 'middle', w: 700 }));
  // the three teams named on the front of the model
  ['ENGINEERING', 'DATA', 'DIGITAL'].forEach((t, i) => s += on(L * (i + .5) / 3, DM, -.95, t, tall ? 19 : 16, K.gold, { a: 'middle', w: 700, sp: 2 }));
  const x0 = P(0, DM, 0)[0] - 22, x1 = P(L, 0, 0)[0] + 18, y0 = Math.min(P(0, 0, 0)[1] - 30, top[1] - 70, peak - 16), y1 = P(0, DM, -1.4)[1] + 28;
  return finish('ogw-' + (tall ? 'tall' : 'wide'), [x0, y0, x1 - x0, y1 - y0], 'Raised 3D world map: a capability center in India linked by gold lines to energy sites in Houston, Calgary, Aberdeen, Abu Dhabi, Singapore and Perth', s, pre); }

const list = a => `<dl class="ogw-read">${a.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const ALL = {
  renewables: { note: 'Illustrative schematic · simulated readings', html: () => coast(CW, 'imrw') + coast(CT, 'imrt') + list(POWER.map(r => [r[0], lv(r, 'span')])) },
  gccs: { note: 'Illustrative map · live local times', html: () => world(MW, 'imgw') + world(MT, 'imgt') + list([HUB, ...SITES].map(p => [p.n, clock(p, 'span')])) } };
// keeps the local times right; starting and pausing the model is done by OGWELL.mount
function mount(root) { const c = [...(root || document).querySelectorAll('[data-tz]')]; if (!c.length) return; const t = setInterval(() => { if (!c[0].isConnected) return clearInterval(t); c.forEach(e => { e.textContent = now(e.dataset.tz); }); }, 10000); }
window.INDMODEL = { has: k => !!ALL[k], note: k => ALL[k].note, html: k => `<div class="ogw ogw-ind">${ALL[k].html()}</div>`, mount };
})();
