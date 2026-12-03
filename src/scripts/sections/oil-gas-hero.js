/* Oil & Gas page hero: the value chain as one isometric site (upstream, midstream, downstream, retail, ScaleIQ control centre).
   Drawn as SVG; styles and timing are in redesign.css under .og-fig. Plays once when it comes on screen. */
(() => {
/* ---------- isometric drawing kit ---------- */
const U = 26, CX = .8660254, f = n => n.toFixed(1);
// the camera: isometric unless another section sets its own (kit.view)
const ISO = { ax: CX * U, ay: .5 * U, bx: -CX * U, by: .5 * U, r: U * 1.2247, e: U * .7071 }; let V = ISO;
const P = (x, y, z = 0) => [x * V.ax + y * V.bx, x * V.ay + y * V.by - z * U];
const pt = a => a.map(p => P(...p).map(f).join()).join(' ');
const path = a => 'M' + a.map(p => P(...p).map(f).join()).join('L');
const K = { navy: '#1A2F52', deep: '#0F2140', blue: '#4A6F9C', mist: '#A9BDD3', white: '#F4F6F9', pale: '#DDE3EB', steel: '#B9C3D0', gold: '#D8B25A', glass: '#7FA0C4' };
const sh = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.substr(i, 2), 16); return Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k).toString(16).padStart(2, '0'); }).join('');
const defs = {}; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const metal = c => { const id = 'og-m' + c.slice(1); defs[id] = `<linearGradient id="${id}"><stop offset="0" stop-color="${sh(c, .8)}"/><stop offset=".26" stop-color="${sh(c, 1.38)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${sh(c, .58)}"/></linearGradient>`; return `url(#${id})`; };
const face = (a, b, c) => { const id = 'og-f' + a.slice(1) + b.slice(1); defs[id] = `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`; return `url(#${id})`; };
const poly = (a, fill, x = '') => `<polygon points="${pt(a)}" fill="${fill}" ${x}/>`;
const line = (a, c, w = 1, x = '') => `<path d="${path(a)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

// windows on the two visible walls
function wins(x, y, z, w, d, h, o) { let s = ''; const r = o.rows || 1, pad = .16, zh = (h - pad) / r;
  const wall = (len, at) => { const n = Math.max(1, Math.round(len / (o.cw || .5))), cw = (len - pad) / n;
    for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const a = pad + i * cw, b = a + cw - pad * .8, lo = z + pad + j * zh, hi = lo + zh - pad * 1.1;
      s += poly([at(a, lo), at(b, lo), at(b, hi), at(a, hi)], rnd() < (o.lit ?? .3) ? '#E9CB84' : (o.glass || '#6F8FB5')); } };
  wall(w, (a, b) => [x + a, y + d, b]); if (!o.leftOnly) wall(d, (a, b) => [x + w, y + d - a, b]);
  return s; }
function box(x, y, z, w, d, h, c, o = {}) { const X = x + w, Y = y + d, Z = z + h, e = `stroke="${sh(c, .62)}" stroke-width=".6" stroke-linejoin="round"`;
  let s = poly([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], face(sh(c, 1.04), sh(c, .86)), e) + poly([[X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z]], face(sh(c, .78), sh(c, .62)), e) + poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], o.top || sh(c, 1.22), e);
  if (o.win) s += wins(x, y, z, w, d, h, o.win);
  if (o.trim) s += line([[x, Y, Z], [X, Y, Z], [X, y, Z]], K.gold, o.trim);
  if (o.para) s += line([[x + .14, y + .14, Z], [X - .14, y + .14, Z], [X - .14, Y - .14, Z], [x + .14, Y - .14, Z], [x + .14, y + .14, Z]], sh(c, .8), .7);
  return s; }
function cyl(x, y, z, r, h, c, o = {}) { const [a, b] = P(x, y, z), rx = r * V.r, ry = r * V.e, t = b - h * U, e = `stroke="${sh(c, .55)}" stroke-width=".6"`;
  let s = `<path d="M${f(a - rx)},${f(t)}V${f(b)}A${f(rx)},${f(ry)} 0 0 0 ${f(a + rx)},${f(b)}V${f(t)}Z" fill="${metal(c)}" ${e}/>`;
  (o.bands || []).forEach(q => { const yy = b - q * U; s += `<path d="M${f(a - rx)},${f(yy)}A${f(rx)},${f(ry)} 0 0 0 ${f(a + rx)},${f(yy)}" fill="none" stroke="${o.bc || K.gold}" stroke-width="${o.bw || 1.5}"/>`; });
  // walkway rings with a handrail
  (o.decks || []).forEach(q => { const yy = b - q * U, R = rx + 4, Q = ry + 2.4; s += `<path d="M${f(a - R)},${f(yy)}A${f(R)},${f(Q)} 0 0 0 ${f(a + R)},${f(yy)}L${f(a + rx)},${f(yy)}A${f(rx)},${f(ry)} 0 0 1 ${f(a - rx)},${f(yy)}Z" fill="${K.navy}" stroke="${K.navy}" stroke-width=".8"/><path d="M${f(a - R)},${f(yy - 5)}A${f(R)},${f(Q)} 0 0 0 ${f(a + R)},${f(yy - 5)}" fill="none" stroke="${K.gold}" stroke-width=".8"/>`; });
  s += o.dome ? `<path d="M${f(a - rx)},${f(t)}A${f(rx)},${f(rx * .62)} 0 0 1 ${f(a + rx)},${f(t)}A${f(rx)},${f(ry)} 0 0 1 ${f(a - rx)},${f(t)}Z" fill="${metal(o.top || c)}" ${e}/>` : `<ellipse cx="${f(a)}" cy="${f(t)}" rx="${f(rx)}" ry="${f(ry)}" fill="${o.top || sh(c, 1.3)}" ${e}/>`;
  if (o.lid) s += `<ellipse cx="${f(a)}" cy="${f(t + 1)}" rx="${f(rx * .86)}" ry="${f(ry * .86)}" fill="${o.lid}" stroke="${sh(c, .7)}" stroke-width=".6"/><ellipse cx="${f(a)}" cy="${f(t + 1)}" rx="${f(rx * .2)}" ry="${f(ry * .2)}" fill="${K.gold}"/>`;
  return s; }
const pipe = (a, c = K.steel, w = 3.4) => line(a, sh(c, .55), w + 1.1) + line(a, c, w) + line(a, sh(c, 1.6), w * .3, 'transform="translate(-.5 -.7)"');
// horizontal pressure vessel lying along x
const vessel = (x, y, z, l, r, c) => { const a = [[x, y, z], [x + l, y, z]], w = r * 2 * U; return line(a, sh(c, .55), w + 1) + line(a, sh(c, .86), w) + line(a, sh(c, 1.12), w * .62, `transform="translate(0 ${f(-w * .12)})"`) + line(a, sh(c, 1.6), w * .16, `transform="translate(0 ${f(-w * .26)})"`); };
function lattice(x, y, z, b, t, h, n, c) { const cs = (k, q) => { const r = b + (t - b) * k / n, s = [[-1, -1], [1, -1], [1, 1], [-1, 1]][q % 4]; return [x + s[0] * r, y + s[1] * r, z + h * k / n]; }; let s = '';
  [[0, .5], [3, .5], [1, 1], [2, 1]].forEach(([q, op]) => { let d = ''; for (let k = 0; k < n; k++) d += path([cs(k, q), cs(k + 1, q + 1)]) + path([cs(k, q + 1), cs(k + 1, q)]) + path([cs(k + 1, q), cs(k + 1, q + 1)]); s += `<path d="${d}" fill="none" stroke="${c}" stroke-width=".9" opacity="${op}"/>`; });
  for (let q = 0; q < 4; q++) s += line([cs(0, q), cs(n, q)], q === 2 ? sh(c, 1.2) : c, 1.9); return s; }
function rail(a, c = K.steel, h = .34) { let s = line(a.map(p => [p[0], p[1], p[2] + h]), c, 1) + line(a.map(p => [p[0], p[1], p[2] + h / 2]), c, .5);
  for (let i = 1; i < a.length; i++) { const [p, q] = [a[i - 1], a[i]], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .5); for (let k = 0; k <= n; k++) { const g = [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, p[2]]; s += line([g, [g[0], g[1], g[2] + h]], c, .6); } } return s; }
const ground = (x, y, w, d) => `<polygon points="${pt([[x + .5, y + .2], [x + w + .9, y + .2], [x + w + .9, y + d + .5], [x + .5, y + d + .5]])}" fill="#0A1726" opacity=".26" filter="url(#og-soft)"/>`;
const pad = (x, y, w, d) => poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], '#EDF0F4', 'stroke="#CDD5DF" stroke-width=".8"');
const tree = (x, y, s = 1) => { const [a, b] = P(x, y), h = 25 * s, w = 8 * s; return `<ellipse cx="${f(a + 4)}" cy="${f(b + 1)}" rx="${f(w)}" ry="${f(w * .45)}" fill="#0A1726" opacity=".12"/><path d="M${f(a)},${f(b)}v-6" stroke="#6E7C8F" stroke-width="2"/><path d="M${f(a - w)},${f(b - 5)}L${f(a)},${f(b - 5 - h)}V${f(b - 1.5)}Z" fill="#9FB0C4"/><path d="M${f(a + w)},${f(b - 5)}L${f(a)},${f(b - 5 - h)}V${f(b - 1.5)}Z" fill="#7389A3"/>`; };

/* ---------- 1 upstream: offshore production platform ---------- */
function upstream() { const z = 2.1, D = z + .5; let s = '';
  s += poly([[0, 13.6], [10.2, 13.6], [10.2, 24], [0, 24]], face('#5F86B0', '#41678F'), 'stroke="#35587F" stroke-width=".8"');
  for (let i = 0; i < 26; i++) { const x = .6 + rnd() * 8, y = 14.2 + rnd() * 9.2; s += line([[x, y], [Math.min(9.9, x + .5 + rnd()), y]], '#A9C2DC', .8, 'opacity=".6"'); }
  s += `<polygon points="${pt([[2.6, 16.4], [9, 16.4], [9, 22.8], [2.6, 22.8]])}" fill="#0A1726" opacity=".32" filter="url(#og-soft)"/>`;
  const L = [[2.7, 16.4], [7.5, 16.4], [2.7, 21.2], [7.5, 21.2]], leg = ([x, y]) => `<ellipse cx="${f(P(x, y)[0])}" cy="${f(P(x, y)[1])}" rx="17" ry="9" fill="none" stroke="#C6D8EA" stroke-width="1" opacity=".8"/>` + cyl(x, y, 0, .34, z, K.steel, { bands: [.4, .62] });
  s += leg(L[0]) + line([[2.7, 21.2, .4], [2.7, 16.4, 1.9]], K.steel, 1.6) + line([[2.7, 16.4, .4], [7.5, 16.4, 1.9]], K.steel, 1.6) + leg(L[1]) + leg(L[2]);
  s += line([[2.7, 21.2, .3], [7.5, 21.2, 2]], K.mist, 2) + line([[7.5, 21.2, .3], [2.7, 21.2, 2]], K.mist, 2) + line([[7.5, 21.2, .3], [7.5, 16.4, 2]], K.steel, 2) + line([[7.5, 16.4, .3], [7.5, 21.2, 2]], K.steel, 2) + leg(L[3]);
  s += box(1.9, 15.6, z, 6.4, 6.4, .5, K.navy, { top: '#D3DAE3', trim: 1.6 });
  for (let i = 0; i < 13; i++) s += line([[2.1 + i * .5, 22, z + .05], [2.1 + i * .5, 22, z + .42]], '#4B6288', .8) + line([[8.3, 21.8 - i * .5, z + .05], [8.3, 21.8 - i * .5, z + .42]], '#3A4F74', .8);
  s += rail([[1.95, 22, D], [1.95, 15.6, D], [8.3, 15.6, D]], '#AEB9C7');
  s += box(2.3, 16, D, 3, 2.1, 1.6, K.navy, { win: { rows: 2 }, trim: 1 }) + box(2.7, 16.3, D + 1.6, 1.1, 1.1, .4, K.steel) + cyl(4.6, 16.8, D + 1.6, .24, .9, K.white, { bands: [.6] });
  s += box(5.7, 16, D, 2.2, 2.2, .8, K.deep, { trim: 1 }) + rail([[5.7, 18.2, D + .8], [7.9, 18.2, D + .8], [7.9, 16, D + .8]], '#8FA0B5', .25) + lattice(6.8, 17.1, D + .8, .88, .24, 5, 8, K.gold) + box(6.46, 16.76, D + 5.8, .68, .68, .34, K.navy, { trim: 1 });
  s += line([[6.8, 17.1, D + 5.8], [6.8, 17.1, D + 1]], K.deep, 1.4);
  s += box(2.2, 19, D, 2.6, 2.6, 1.7, K.white, { win: { rows: 3, cw: .52, lit: .22 }, para: 1 });
  s += cyl(3.5, 20.3, D + 1.9, 1.42, .14, K.navy, { top: '#27406A' }); { const [a, b] = P(3.5, 20.3, D + 2.04); s += `<ellipse cx="${f(a)}" cy="${f(b)}" rx="30" ry="17.3" fill="none" stroke="${K.gold}" stroke-width="1.6"/>` + line([[3.1, 20.8, D + 2.05], [3.1, 19.8, D + 2.05]], '#fff', 2) + line([[3.9, 20.8, D + 2.05], [3.9, 19.8, D + 2.05]], '#fff', 2) + line([[3.1, 20.3, D + 2.05], [3.9, 20.3, D + 2.05]], '#fff', 2); }
  s += vessel(5.7, 19.2, D + .42, 1.7, .32, K.white) + vessel(5.7, 20.1, D + .42, 1.7, .32, K.white) + pipe([[5.2, 18.7, D + .2], [7.9, 18.7, D + .2], [7.9, 20.6, D + .2]], K.gold, 1.8);
  s += cyl(7.6, 21.3, D, .22, 1.5, K.gold) + box(7.35, 21.05, D + 1.5, .5, .5, .45, K.navy) + line([[7.6, 21.3, D + 1.8], [5.6, 23.3, D + 3]], K.gold, 2.6) + line([[7.6, 21.3, D + 2.4], [5.6, 23.3, D + 3]], K.gold, .8) + line([[5.6, 23.3, D + 3], [5.6, 23.3, D + .6]], K.navy, .8);
  return s + rail([[1.95, 22, D], [8.3, 22, D], [8.3, 15.6, D]], '#E3E8EE'); }

/* ---------- 2 midstream: tank farm and pumping ---------- */
function midstream() { let s = '';
  const T = (x, y, r, h) => { let k = ground(x - r, y - r, r * 2, r * 2) + cyl(x, y, 0, r + .12, .12, K.steel) + cyl(x, y, .12, r, h, K.white, { bands: [h * .33, h * .66], bc: '#C2CBD6', bw: 1, lid: '#C9D3DF' });
    const st = []; for (let i = 0; i <= 14; i++) { const a = 2.15 - i * .1; st.push([x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, .12 + h * i / 14]); } return k + line(st, K.navy, 2) + line(st.map(p => [p[0], p[1], p[2] + .22]), K.gold, .9); };
  s += T(3, 2.9, 1.35, 2.1) + T(6.9, 2.9, 1.35, 2.1) + T(3, 6.7, 1.35, 2.1) + T(6.9, 6.7, 1.35, 2.1);
  return s; }

/* ---------- 3 downstream: refinery ---------- */
function downstream() { let s = ground(14.8, 1.8, 7.8, 3.2) + ground(15, 6, 7.4, 3);
  s += box(14.8, 1.7, 0, 2.5, 1.7, 1.7, K.navy, { win: { rows: 2 }, trim: 1 });
  s += cyl(18.3, 2.2, 0, .3, 6.9, K.white, { bands: [5.9, 6.4], bw: 3 });
  s += cyl(19.9, 2.5, 0, .72, .4, K.steel) + cyl(19.9, 2.5, .4, .56, 6.1, K.steel, { dome: 1, decks: [1.5, 2.9, 4.3, 5.6], bands: [.9, 2.2, 3.6, 5] });
  s += cyl(21.8, 2.6, 0, .66, .4, K.steel) + cyl(21.8, 2.6, .4, .5, 4.5, K.white, { dome: 1, decks: [1.5, 3, 4.1], bands: [2.2] });
  s += pipe([[19.9, 2.9, 6.1], [20.9, 2.9, 6.1], [20.9, 2.9, 3.2], [21.6, 2.9, 3.2]], K.gold, 2);
  // pipe rack
  for (let i = 0; i < 6; i++) { const x = 14.9 + i * 1.45; s += line([[x, 4.5, 0], [x, 4.5, 1.2]], K.navy, 2) + line([[x, 5.5, 0], [x, 5.5, 1.2]], K.navy, 2) + line([[x, 4.5, 1.2], [x, 5.5, 1.2]], K.navy, 2); }
  [4.6, 4.86, 5.12, 5.38].forEach((y, i) => s += pipe([[14.5, y, 1.3], [22.6, y, 1.3]], i === 2 ? K.gold : K.steel, 2.6));
  s += pipe([[18.3, 5.4, 1.3], [18.3, 6.3, 1.3], [18.3, 6.3, .5]], K.steel, 2.4);
  s += cyl(15.9, 7.3, 0, .62, 3.4, K.navy, { dome: 1, top: K.gold, decks: [1.4, 2.7], bands: [.7, 2.1] });
  s += box(17.2, 6.2, 0, 2.2, 2, 1.1, K.blue, { win: { rows: 1, lit: .6 }, trim: 1 }) + cyl(17.8, 7, 1.1, .2, 1.5, K.white, { bands: [1.2] }) + cyl(18.7, 7, 1.1, .2, 1.5, K.white, { bands: [1.2] });
  // storage spheres
  [[20.7, 7], [22.1, 7.6]].forEach(([x, y]) => { const [a, b] = P(x, y, 1.1), R = 18; [-12, -5, 5, 12].forEach(q => s += `<path d="M${f(a + q)},${f(b + 4)}V${f(b + 29 - Math.abs(q) * .35)}" stroke="${K.navy}" stroke-width="1.8"/>`); s += `<circle cx="${f(a)}" cy="${f(b)}" r="${R}" fill="url(#og-ball)" stroke="#8795A8" stroke-width=".6"/><path d="M${f(a - R)},${f(b)}A${R},7 0 0 0 ${f(a + R)},${f(b)}" fill="none" stroke="${K.gold}" stroke-width="1.6"/>`; });
  return s; }

/* ---------- 4 distribution and retail: fuel station and tanker ---------- */
function retail() { let s = '';
  s += ground(15, 15, 2.6, 5) + box(14.8, 14.9, 0, 2.5, 5, 1.6, K.white, { win: { rows: 1, cw: .72, lit: .45 }, trim: 1.4, para: 1 }) + box(15.4, 15.7, 1.6, 1, 1, .35, K.steel) + box(15.4, 17.6, 1.6, 1, 1.4, .25, K.steel);
  s += `<polygon points="${pt([[18.4, 15.2], [22.6, 15.2], [22.6, 20.2], [18.4, 20.2]])}" fill="#0A1726" opacity=".2" filter="url(#og-soft)"/>`;
  const post = (x, y) => box(x, y, 0, .2, .2, 2.2, K.steel);
  const pump = (x, y) => box(x - .2, y - .2, 0, .85, 1, .1, K.pale) + box(x, y, .1, .45, .6, .85, K.navy, { trim: .9 }) + poly([[x + .45, y + .5, .5], [x + .45, y + .1, .5], [x + .45, y + .1, .8], [x + .45, y + .5, .8]], '#E9CB84');
  s += post(18.7, 15.5) + post(21.7, 15.5) + pump(19, 16.4) + pump(21, 16.4) + pump(19, 18.3) + pump(21, 18.3) + post(18.7, 19.4) + post(21.7, 19.4);
  s += box(18, 14.9, 2.2, 4.4, 5.1, .42, K.navy, { top: '#EEF1F5', trim: 2, para: 1 });
  // fuel tanker
  const x = 15.2, y = 21.4; s += `<polygon points="${pt([[x, y], [x + 5.6, y], [x + 5.6, y + 1.2], [x, y + 1.2]])}" fill="#0A1726" opacity=".3" filter="url(#og-soft)"/>`;
  s += box(x, y + .1, .34, 4.1, .8, .14, K.deep) + vessel(x + .45, y + .5, .98, 3.2, .42, K.white) + line([[x + .3, y + .95, .86], [x + 3.8, y + .95, .86]], K.gold, 2);
  s += box(x + 4.3, y + .05, .3, 1.1, .9, 1.05, K.navy, { trim: 1 }) + poly([[x + 5.4, y + .85, .8], [x + 5.4, y + .15, .8], [x + 5.4, y + .15, 1.22], [x + 5.4, y + .85, 1.22]], K.mist) + poly([[x + 4.6, y + .95, .8], [x + 5.2, y + .95, .8], [x + 5.2, y + .95, 1.22], [x + 4.6, y + .95, 1.22]], K.mist);
  [.5, 1.1, 2.9, 3.5, 4.85].forEach(q => { const [a, b] = P(x + q, y + .95, .24); s += `<ellipse cx="${f(a)}" cy="${f(b)}" rx="5.4" ry="6.6" fill="#0A1628"/><ellipse cx="${f(a)}" cy="${f(b)}" rx="2.3" ry="2.9" fill="${K.steel}"/>`; });
  return s; }

/* ---------- 5 the ScaleIQ control centre ---------- */
function hub() { let s = ground(9.9, 9.9, 4.4, 4.4) + box(9.4, 9.4, 0, 5.2, 5.2, .3, K.white, { trim: 1.4 });
  s += box(9.9, 9.9, .3, 4.2, 4.2, 1.7, K.deep, { trim: 2, para: 1, top: '#DDE4EC' });
  seed = 91; for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = 13.95 - i * .67, lo = .55 + j * .7; s += poly([[14.1, a, lo], [14.1, a - .5, lo], [14.1, a - .5, lo + .52], [14.1, a, lo + .52]], rnd() < .4 ? '#E9CB84' : '#6F8FB5'); }
  const [a, b] = P(10.2, 14.1, .78); s += `<text transform="matrix(.866 .5 0 1 ${f(a)} ${f(b)})" font-family="Orbitron,sans-serif" font-weight="700" font-size="17" textLength="94" lengthAdjust="spacingAndGlyphs" fill="${K.gold}">SCALEIQ</text>`;
  s += box(10.3, 10.3, 2, 1, 1, .45, K.steel) + box(10.4, 12.6, 2, .8, .9, .35, K.steel);
  s += cyl(12.3, 12.1, 2, 1.15, .18, K.navy, { bands: [.1] }) + cyl(12.3, 12.1, 2.18, .92, 1.5, K.blue, { bands: [.35, .75, 1.15], bw: 1.2, top: K.navy }) + cyl(12.3, 12.1, 3.68, 1.02, .22, K.gold, { top: '#E7CB8B' });
  s += cyl(12.3, 12.1, 3.9, .5, .16, K.navy) + line([[12.3, 12.1, 4], [12.3, 12.1, 5.2]], K.steel, 1.8) + `<circle cx="${f(P(12.3, 12.1, 5.2)[0])}" cy="${f(P(12.3, 12.1, 5.2)[1])}" r="3" fill="${K.gold}"/>`;
  return s; }

/* ---------- the site and the routes ---------- */
function base() { const t = .7; let s = `<polygon points="${pt([[1, 1, -1.6], [25, 1, -1.6], [25, 25, -1.6], [1, 25, -1.6]])}" fill="#0A1726" opacity=".13" filter="url(#og-wide)"/>`;
  s += poly([[0, 24, -t], [24, 24, -t], [24, 24, 0], [0, 24, 0]], '#D3DAE3') + poly([[24, 24, -t], [24, 0, -t], [24, 0, 0], [24, 24, 0]], '#BCC6D2') + poly([[0, 0], [24, 0], [24, 24], [0, 24]], '#F8F9FB', 'stroke="#CBD3DD" stroke-width=".8"');
  for (let i = 2; i < 24; i += 2) s += line([[i, 0], [i, 24]], '#E9EDF2', .7) + line([[0, i], [24, i]], '#E9EDF2', .7);
  s += line([[0, 24, -.08], [24, 24, -.08], [24, 0, -.08]], K.gold, 1.2, 'opacity=".75"');
  [[11.6, 2], [12.6, 5.8], [23, 12], [21.6, 12.4], [12, 22.6], [12.4, 19.4]].forEach(([x, y], i) => s += tree(x, y, .8 + i % 3 * .12)); return s; }
const R = { a: [[4.95, 15.8], [4.95, 4.8]], b: [[4.95, 4.8], [14.6, 4.8]], c: [[18.6, 9], [18.6, 15]] };
const route = (a, d, t) => line(a, '#C3CCD7', 5) + line(a, '#EEF1F5', 3) + line(a, K.gold, 2.6, `class="og-draw" pathLength="1" style="--d:${d}s;--t:${t}s"`) + line(a, '#FFF3D0', 3.4, 'class="og-pulse" pathLength="1" stroke-dasharray=".05 .95"');
const link = a => line(a, '#D6DDE6', 1.2, 'stroke-dasharray="2 5"') + line(a, K.gold, 1.8, 'class="og-draw" pathLength="1" style="--d:7.1s;--t:.9s"');
let zi = 0; const zone = (d, art) => { const id = 'og-z' + zi++, [s, live = ''] = [].concat(art); return `<use href="#${id}" filter="url(#og-white)"/><g class="og-zone" style="--d:${d}s"><g id="${id}">${s}</g>${live}</g>`; };

// one site: a centre building with four areas around it. Each area is a function returning its drawing, or [drawing, moving parts]
function site(o) { seed = 7; zi = 0; Object.keys(defs).forEach(k => delete defs[k]);
  const ground0 = base(), routes = route(R.a, 1.3, 1.1) + route(R.b, 2.9, 1) + route(R.c, 4.6, .9) + link([[9.4, 13], [8, 13], [8, 15.6]]) + link([[11, 9.4], [11, 7.4], [9.8, 7.4]]) + link([[14.8, 11], [16.4, 11], [16.4, 9.6]]) + link([[13, 14.8], [13, 17], [14.2, 17]]);
  const left = o.left(), back = o.back(), right = o.right(), front = o.front(), mid = (o.mid || hub)();
  const body = ground0 + pad(1.2, 1.2, 8.6, 7.4) + pad(14.2, 1.2, 8.8, 8.4) + pad(14.2, 14.4, 8.6, 8.4) + (o.water ? '' : pad(1, 14.4, 8.6, 8.4)) + routes + zone(2.1, back) + zone(.5, left) + zone(3.8, right) + zone(6.2, mid) + zone(5.4, front);
  return `<svg viewBox="-560 -20 1120 725" role="img" aria-label="${o.alt}"><defs><filter id="og-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><filter id="og-wide" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="20"/></filter><filter id="og-white" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix values="0 0 0 0 .98  0 0 0 0 .985  0 0 0 0 .99  0 0 0 1 0"/></filter><radialGradient id="og-ball" cx=".34" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#D5DCE5"/><stop offset="1" stop-color="#8694A8"/></radialGradient>${Object.values(defs).join('')}</defs>${body}</svg>`; }
const draw = () => site({ water: 1, left: upstream, back: midstream, right: downstream, front: retail, alt: 'Isometric oil and gas site: an offshore platform, storage tanks, a refinery and a fuel station, joined by a gold pipeline around a ScaleIQ control centre' });
/* ---------- the four tab pictures: one stage each, with the ground running past every edge of the frame ---------- */
const shadow = (x, y, w, d, o = .24) => `<polygon points="${pt([[x + .3, y + .3], [x + w + .8, y + .3], [x + w + .8, y + d + .6], [x + .3, y + d + .6]])}" fill="#0A1726" opacity="${o}" filter="url(#og-soft)"/>`;
const flow = a => pipe(a, K.gold, 3.4) + line(a, '#FFF6DC', 3, 'class="og-pulse" pathLength="1" stroke-dasharray=".04 .96"');
const plane = (vb, a, b, grid) => { const [x, y, w, h] = vb, cx = (x + w / 2) / (CX * U), cy = (y + h / 2) / (.5 * U), gx = Math.round((cx + cy) / 2), gy = Math.round((cy - cx) / 2); let s = `<rect x="${x - 900}" y="${y - 900}" width="${w + 1800}" height="${h + 1800}" fill="${a}"/><rect x="${x - 900}" y="${y}" width="${w + 1800}" height="${h}" fill="${face(a, b)}"/><rect x="${x - 900}" y="${y + h}" width="${w + 1800}" height="900" fill="${b}"/>`;
  if (grid) for (let i = -24; i <= 24; i += 2) s += line([[gx + i, gy - 30], [gx + i, gy + 30]], grid, .8) + line([[gx - 30, gy + i], [gx + 30, gy + i]], grid, .8); return s; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dot = (x, y, z, rx, ry, c, e = '') => { const [a, b] = P(x, y, z); return `<ellipse cx="${f(a)}" cy="${f(b)}" rx="${rx}" ry="${ry}" fill="${c}" ${e}/>`; };
// a shape that moves: fn(turn) gives its 3D points for one full turn of the machine
const moving = (fn, fill, x = '', still) => { const fr = still || calm ? 1 : 25, v = Array.from({ length: fr }, (_, k) => pt(fn(k / 24 * Math.PI * 2))); return `<polygon points="${v[0]}" fill="${fill}" ${x}>${fr > 1 ? `<animate attributeName="points" dur="5s" repeatCount="indefinite" values="${v.join(';')}"/>` : ''}</polygon>`; };
// a flat side profile (x, z) given thickness from y0 to y1; corners run clockwise as seen on screen
const slabXZ = (fn, y0, y1, c, still) => { const p0 = fn(0), n = p0.length, e = `stroke="${sh(c, .6)}" stroke-width=".5" stroke-linejoin="round"`, es = [];
  for (let i = 0; i < n; i++) { const a = p0[i], b = p0[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; es.push([i, -(b[1] - a[1]) / l, (b[0] - a[0]) / l]); }
  return es.sort((a, b) => a[1] + a[2] - b[1] - b[2]).map(([i, nx, nz]) => moving(t => { const q = fn(t), a = q[i], b = q[(i + 1) % n]; return [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]; }, nz > .6 ? sh(c, 1.25) : sh(c, .7), e, still)).join('') + moving(t => fn(t).map(q => [q[0], y1, q[1]]), c, e, still); };

/* upstream: a working pumpjack. The crank turns, the beam rocks and the rod lifts in step */
function pumpjack(still) { const H = 5, tilt = t => Math.asin(-.9 * Math.sin(t) / 3.3), rot = (t, l) => { const a = tilt(t), c = Math.cos(a), k = Math.sin(a); return l.map(([x, z]) => [x * c - z * k, H + x * k + z * c]); };
  const pin = t => [-2.9 + .9 * Math.cos(t), 1.95 + .9 * Math.sin(t)], bar = (a, b, w, y) => { const g = t => { const p = a(t), q = b(t), l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[1] - p[1]) / l * w, uz = -(q[0] - p[0]) / l * w; return [[p[0] - ux, p[1] - uz], [q[0] - ux, q[1] - uz], [q[0] + ux, q[1] + uz], [p[0] + ux, p[1] + uz]]; }; return slabXZ(g, y, y + .16, K.steel, still); };
  const tail = t => rot(t, [[-3.3, -.36]])[0], tie = (a, b) => slabXZ(t => rot(t, [[-3.5, -.2], [-3.1, -.2], [-3.1, -.5], [-3.5, -.5]]), a, b, K.navy, still), crank = y => slabXZ(t => { const c = Math.cos(t), k = Math.sin(t); return [[-.35, .3], [.7, .34], [.95, .72], [1.75, .62], [1.95, 0], [1.75, -.62], [.95, -.72], [.7, -.34], [-.35, -.3]].map(([x, z]) => [-2.9 + x * c - z * k, 1.95 + x * k + z * c]); }, y, y + .26, K.gold, still);
  const leg = (x, y, y2) => line([[x, y, .3], [x * .1, y2, H - .25]], '#0B1830', 7) + line([[x, y, .3], [x * .1, y2, H - .25]], K.navy, 5.4) + line([[x, y, .3], [x * .1, y2, H - .25]], '#5C7399', 1.3, 'transform="translate(-1.2 0)"');
  let s = shadow(-4.6, -.2, 8, 2.4, .3) + box(-4.9, -.2, 0, 8, 2.4, .16, K.pale) + box(-4.6, .1, .16, 7, 1.8, .18, K.navy, { trim: .8 });
  s += box(-4.5, .6, .34, .75, .8, .7, K.blue) + crank(.05) + bar(pin, tail, .1, .36) + box(-3.5, .55, .34, 1.25, .9, 1.9, K.navy, { trim: 1, para: 1 });
  s += leg(-1.5, .3, .8) + leg(1.5, .3, .8) + tie(.3, 1.22) + slabXZ(t => rot(t, [[-3.7, .3], [3.3, .34], [3.3, -.26], [-3.7, -.2]]), .78, 1.22, K.gold, still);
  // horsehead: its curved face keeps the cable exactly above the well
  s += moving(t => [[4.1, .97, H], [4.1, 1.03, H], [4.1, 1.03, 2 + 4.1 * tilt(t)], [4.1, .97, 2 + 4.1 * tilt(t)]], '#0B1830', 'stroke="#0B1830" stroke-width="1.2"', still);
  s += slabXZ(t => rot(t, [[2.9, .62], [3.5, 1.5], [3.82, 1.5], [4.02, .8], [4.1, 0], [4.02, -.8], [3.72, -1.6], [3.3, -1.3], [2.9, -.5]]), .7, 1.3, K.navy, still);
  s += leg(-1.5, 1.7, 1.2) + leg(1.5, 1.7, 1.2) + [[.3, .9], [.55, .55]].map(([k]) => line([[-1.5 * (1 - k * .9), 1.7 - k * .5, .3 + (H - .55) * k], [1.5 * (1 - k * .9), 1.7 - k * .5, .3 + (H - .55) * k]], K.navy, 3)).join('') + box(-.35, .7, H - .42, .7, .62, .3, K.steel);
  s += bar(pin, tail, .1, 1.5) + crank(1.62);
  // wellhead
  s += tie(1.22, 1.74);
  return s + box(3.4, .3, 0, 1.4, 1.4, .14, K.pale) + cyl(4.1, 1, .14, .34, .34, K.steel) + cyl(4.1, 1, .48, .2, .7, K.navy, { bands: [.2, .5] }) + cyl(4.1, 1, 1.18, .28, .14, K.gold) + moving(t => [[4.1, .96, 1.3], [4.1, 1.04, 1.3], [4.1, 1.04, 2 + 4.1 * tilt(t)], [4.1, .96, 2 + 4.1 * tilt(t)]], '#E8EDF3', 'stroke="#8E9AAA" stroke-width="1.6"', still); }

const van = (x, y, c = K.white) => shadow(x, y, 2.6, 1, .32) + box(x, y, .26, 1.9, 1.05, 1.25, c, { para: 1 }) + line([[x, y + 1.05, .62], [x + 1.9, y + 1.05, .62]], K.gold, 3) + box(x + 1.9, y + .06, .26, .8, .93, .85, K.navy) + poly([[x + 2.7, y + .88, .68], [x + 2.7, y + .16, .68], [x + 2.7, y + .16, 1.02], [x + 2.7, y + .88, 1.02]], '#B9D0E6') + poly([[x + 2.08, y + .99, .68], [x + 2.56, y + .99, .68], [x + 2.56, y + .99, 1.02], [x + 2.08, y + .99, 1.02]], '#B9D0E6') + [.45, 2.2].map(q => dot(x + q, y + 1.07, .24, 5.4, 6.6, '#0A1628') + dot(x + q, y + 1.07, .24, 2.2, 2.8, K.steel)).join('');
const house = (x, y, c = K.navy) => { const w = 2.1, d = 1.9, h = 1.15, r = .85, X = x + w, Y = y + d; return shadow(x, y, w, d, .2) + box(x, y, 0, w, d, h, K.white) + poly([[X, Y, h], [X, y, h], [X, y + d / 2, h + r]], '#C3CDD9') + poly([[x + .3, Y, .35], [x + .8, Y, .35], [x + .8, Y, .85], [x + .3, Y, .85]], '#E9CB84') + poly([[x + 1.2, Y, 0], [x + 1.65, Y, 0], [x + 1.65, Y, .85], [x + 1.2, Y, .85]], K.blue) + poly([[X, y + 1.2, .4], [X, y + .7, .4], [X, y + .7, .85], [X, y + 1.2, .85]], '#E9CB84') + poly([[x - .12, Y + .16, h - .1], [X + .14, Y + .16, h - .1], [X + .14, y + d / 2, h + r], [x - .12, y + d / 2, h + r]], c, `stroke="${sh(c, .6)}" stroke-width=".7"`) + line([[x - .12, y + d / 2, h + r], [X + .14, y + d / 2, h + r]], K.gold, 1.2); };
const marker = (x, y, z) => { const [a, b] = P(x, y, z); return `<path d="M${f(a)},${f(b)}c-4,-8 -9,-11 -9,-18a9,9 0 0 1 18,0c0,7 -5,10 -9,18Z" fill="${K.gold}" stroke="#9A7526" stroke-width=".7"/><circle cx="${f(a)}" cy="${f(b - 18)}" r="3.4" fill="#fff"/>`; };
const waves = (vb, n) => { let s = ''; for (let i = 0; i < n; i++) { const a = vb[0] - 40 + rnd() * (vb[2] + 80), b = vb[1] - 20 + rnd() * (vb[3] + 40), l = 8 + rnd() * 20; s += `<path d="M${f(a)},${f(b)}l${f(l)},${f(l * .577)}" stroke="#CFE0F0" stroke-width=".9" opacity="${f(.2 + rnd() * .35)}" stroke-linecap="round"/>`; } return s; };

const SCENES = [
  { vb: [-192, -296, 350, 443], alt: 'Working oil pump lifting from a well, with more pumps in the distance', art(vb) { let s = plane(vb, '#F1F4F8', '#C9D4E0', '#DCE3EB');
    const far = (x, y, k, o) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}">${pumpjack(true)}</g>`;
    s += far(14, -232, .25, .45) + far(104, -186, .34, .6);
    s += pad(-6, -1.4, 12.4, 5) + flow([[4.4, 1, .12], [4.4, 14, .12]]) + pumpjack();
    // well monitoring cabinet with its own aerial
    return s + shadow(-.4, 4.6, 1.5, 1, .26) + box(-.6, 4.4, 0, 1.9, 1.3, .12, K.pale) + box(-.4, 4.6, .12, 1.4, .85, 1, K.white, { win: { rows: 1, cw: .5, lit: .6 }, trim: 1.2 }) + line([[.1, 4.9, 1.12], [.1, 4.9, 2.2]], K.steel, 1.6) + dot(.1, 4.9, 2.2, 2.8, 2.8, K.gold); } },

  { vb: [-212, -232, 380, 481], alt: 'Gas carrier ship loading at a jetty, with a tug boat alongside', art(vb) { let s = plane(vb, '#86A8CA', '#31587F') + waves(vb, 150);
    // jetty, approach road and loading pipeline
    const pile = (x, y) => cyl(x, y, 0, .13, .9, K.steel); for (let y = -13; y < -3; y += 1.6) s += pile(.5, y) + pile(2.1, y);
    s += box(.2, -16, .9, 2.2, 13, .2, K.pale) + pipe([[.65, -16, 1.25], [.65, -2.4, 1.25]], K.steel, 4) + pipe([[1.75, -16, 1.25], [1.75, -1.8, 1.25]], K.gold, 4) + line([[1.75, -16, 1.3], [1.75, -1.8, 1.3]], '#FFF6DC', 3, 'class="og-pulse" pathLength="1" stroke-dasharray=".07 .93"');
    [-2.6, -.8, 1.2, 3.2, 4.8].forEach(x => s += pile(x, -.9)); s += box(-3, -3.2, .9, 8.2, 2.5, .26, K.pale, { trim: 1.2 }) + box(-2.6, -2.8, 1.16, 1.5, 1.4, 1, K.white, { win: { rows: 1, lit: .5 }, trim: 1 });
    // hull
    const z = 1.55, x0 = -5.4, x1 = 4.6, top = [[x0, 0, z], [x1, 0, z], [6.5, 1.5, z], [x1, 3, z], [x0, 3, z]], lo = [[x1, 3, 0], [6.1, 1.5, 0]];
    s += `<polygon points="${pt([[x0, .6], [6, .6], [7.4, 2.3], [6, 4.4], [x0, 4.4]])}" fill="#0A1726" opacity=".38" filter="url(#og-soft)"/>`;
    s += poly([[x0, 3, 0], lo[0], top[3], top[4]], face('#223B63', '#12233F')) + poly([lo[0], lo[1], top[2], top[3]], face('#172A49', '#0B1830')) + poly([[x0, 3, 0], lo[0], [x1, 3, .3], [x0, 3, .3]], '#A98436') + poly([lo[0], lo[1], [6.18, 1.5, .3], [x1, 3, .3]], '#8A6C28');
    s += poly(top, '#D3DCE6', `stroke="${K.gold}" stroke-width="1.4" stroke-linejoin="round"`) + rail([[x0, 0, z], [x1, 0, z], [6.5, 1.5, z]], '#EEF2F6', .24);
    s += box(-5.2, .35, z, 1.5, 2.3, 1.9, K.white, { win: { rows: 3, cw: .42, lit: .25 }, para: 1 }) + box(-5, .1, z + 1.9, 1.1, 2.8, .42, K.navy, { top: '#EEF1F5', trim: 1 }) + cyl(-4.7, 1.5, z + 2.32, .28, .7, K.gold, { bands: [.35], bc: K.navy, bw: 3 }) + line([[-4.2, 1.5, z + 2.3], [-4.2, 1.5, z + 3.6]], K.steel, 1.6);
    // loading arms from the jetty to the ship
    [.9, 1.5].forEach(x => s += line([[x, -1.4, 1.16], [x, -1.4, 4]], '#8A6C28', 4) + line([[x, -1.4, 1.16], [x, -1.4, 4]], K.gold, 2.8) + line([[x, -1.4, 4], [x, .1, 3.2], [x, .3, z + .3]], '#8A6C28', 3.4) + line([[x, -1.4, 4], [x, .1, 3.2], [x, .3, z + .3]], K.gold, 2.2));
    // insulated cargo domes
    [-2.35, 0, 2.35].forEach(x => { const r = 1.08, [a, b] = P(x, 1.5, z + .32), R = r * U * 1.2247, q = r * U * .7071; s += cyl(x, 1.5, z, r + .06, .32, K.steel) + `<path d="M${f(a - R)},${f(b)}A${f(R)},${f(R)} 0 0 1 ${f(a + R)},${f(b)}A${f(R)},${f(q)} 0 0 1 ${f(a - R)},${f(b)}Z" fill="url(#og-ball)" stroke="#7D8CA0" stroke-width=".7"/><path d="M${f(a - R * .93)},${f(b - 12)}A${f(R * .93)},${f(q * .93)} 0 0 0 ${f(a + R * .93)},${f(b - 12)}" fill="none" stroke="${K.gold}" stroke-width="1.5"/>` + box(x - .16, 1.34, z + 1.62, .32, .32, .16, K.navy); });
    s += pipe([[-3.4, 2.75, z + .2], [4.2, 2.75, z + .2]], K.gold, 2) + box(4, 1.1, z, .8, .8, .34, K.navy) + rail([[x0, 3, z], [x1, 3, z], [6.5, 1.5, z]], '#EEF2F6', .24);
    // tug boat and channel buoy
    const t = 1.9, u = 6.8; s += line([[t - 2, u], [t, u + .2]], '#DCE9F5', 1.3, 'opacity=".6"') + line([[t - 2, u + 1.4], [t, u + 1.1]], '#DCE9F5', 1.3, 'opacity=".6"') + shadow(t, u, 2.4, 1, .32) + poly([[t, u + 1.2, 0], [t + 1.9, u + 1.2, 0], [t + 1.9, u + 1.2, .55], [t, u + 1.2, .55]], K.navy) + poly([[t + 1.9, u + 1.2, 0], [t + 2.6, u + .6, 0], [t + 2.6, u + .6, .55], [t + 1.9, u + 1.2, .55]], K.deep) + poly([[t, u, .55], [t + 1.9, u, .55], [t + 2.6, u + .6, .55], [t + 1.9, u + 1.2, .55], [t, u + 1.2, .55]], '#DDE4EC', `stroke="${K.gold}" stroke-width="1.2"`) + box(t + .8, u + .25, .55, .8, .7, .75, K.white, { win: { rows: 1, cw: .34 }, trim: 1 }) + cyl(t + .45, u + .6, .55, .14, .6, K.gold);
    return s + cyl(8.6, 7.6, 0, .26, .22, K.navy) + cyl(8.6, 7.6, .22, .12, .7, K.gold, { dome: 1 }); } },

  { vb: [-196, -252, 366, 463], alt: 'Processing unit with reactors in a steel frame, cooling fans, heat exchangers and a flare', art(vb) { let s = plane(vb, '#F1F4F8', '#C9D4E0', '#DCE3EB'); const W = 5.6, D = 4.4, L = 1.75;
    s += pad(-1.6, -1.2, 10.4, 11.2);
    // flare in the background
    { const [a, b] = P(-3.4, 1.2, 7.1); s += shadow(-3.8, .8, .8, .8, .2) + lattice(-3.4, 1.2, 0, .55, .14, 6.8, 9, '#8FA0B5') + cyl(-3.4, 1.2, 0, .1, 7, K.steel) + `<path d="M${f(a)},${f(b)}c-9,-6 -6,-14 1,-25c2,8 10,14 5,22c-1,3 -4,4 -6,3Z" fill="${K.gold}"/><path d="M${f(a)},${f(b)}c-4,-4 -2,-8 1,-13c2,5 4,8 2,11Z" fill="#FFF3D0"/>`; }
    s += shadow(0, 0, W, D, .34) + box(-.2, -.2, 0, W + .4, D + .4, .14, K.steel);
    const col = (x, y, z) => box(x - .1, y - .1, z, .2, .2, L, K.navy);
    const T = L + .14, lv = [0, 1, 2].map(k => .14 + k * T), beam = (x, y, z, w, d) => box(x, y, z + L, w, d, .16, K.navy, { top: '#5C7399' });
    lv.forEach((z, k) => { s += col(.1, .1, z) + col(W / 2, .1, z) + col(W - .1, .1, z) + col(.1, D / 2, z); if (k < 2) s += beam(0, 0, z, W, .2) + beam(0, 0, z, .2, D); });
    // three reactors run the full height of the frame
    [[1.5, 2.1, .85, K.white], [.95, 3.5, .5, K.gold], [4.15, 2.05, .85, K.blue]].forEach(([x, y, r, c]) => s += cyl(x, y, .14, r + .12, .22, K.navy) + cyl(x, y, .36, r, 4.9, c, { bands: [.6, 1.7, 2.8, 3.9], bc: c === K.gold ? K.navy : K.gold, bw: 1.6 }));
    s += pipe([[2.75, 3.3, 5], [2.75, 3.3, .9], [2.3, 2.6, .9]], K.gold, 3.4);
    lv.forEach((z, k) => { s += col(W - .1, D / 2, z) + col(.1, D - .1, z) + col(W / 2, D - .1, z) + col(W - .1, D - .1, z); if (k < 2) s += beam(W - .2, 0, z, .2, D) + beam(0, D - .2, z, W, .2) + line([[0, D, z + L + .16], [W, D, z + L + .16], [W, 0, z + L + .16]], K.gold, 1); });
    s += line([[.1, D, .14], [W / 2, D, .14 + L]], K.steel, 1.8) + line([[W, D - .1, .14], [W, D / 2, .14 + L]], K.steel, 1.8) + line([[W, D / 2, .14], [W, .1, .14 + L]], K.steel, 1.8);
    s += box(-.1, -.1, lv[2] + L, W + .2, D + .2, .14, K.navy, { top: '#CBD4DF', trim: 1 }) + rail([[-.1, D + .1, lv[2] + T], [-.1, -.1, lv[2] + T], [W + .1, -.1, lv[2] + T]], '#8FA0B5', .4);
    // cooling fans on the roof
    const zt = .14 + 3 * (L + .14); [[.35, .5], [2.95, .5], [.35, 2.45], [2.95, 2.45]].forEach(([x, y]) => { s += box(x, y, zt, 2.3, 1.65, .5, K.white, { trim: .9 }) + cyl(x + 1.15, y + .82, zt + .5, .68, .16, K.steel, { top: '#1A2F52' }); const [a, b] = P(x + 1.15, y + .82, zt + .67), r = .6 * U;
      s += `<g transform="matrix(.866 .5 -.866 .5 ${f(a)} ${f(b)})"><g>${[0, 90, 180, 270].map(q => `<path d="M0,0L${f(r)},-3.2L${f(r)},4Z" fill="#C9D3DF" transform="rotate(${q})"/>`).join('')}<circle r="3" fill="${K.gold}"/>${calm ? '' : '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite"/>'}</g></g>`; });
    s += rail([[-.1, D + .1, zt], [W + .1, D + .1, zt], [W + .1, -.1, zt]], '#8FA0B5', .4);
    // heat exchangers in front
    [5.9, 7.1, 8.3].forEach((y, i) => { s += shadow(.6, y - .4, 4, .8, .22); [1.4, 3.8].forEach(x => s += box(x, y - .3, 0, .3, .6, .5, K.navy)); s += vessel(.9, y, .8, 3.6, .4, i === 1 ? '#8FB0D2' : K.white); [1.6, 3.9].forEach(x => { const [a, b] = P(x, y, .8); s += `<path d="M${f(a + 5)},${f(b - 10.5)}q-11,7 -8,21" fill="none" stroke="${K.gold}" stroke-width="2"/>`; }); });
    s += flow([[5.3, 5.4, .1], [5.3, 20, .1]]);
    return s + shadow(6.2, 5.8, 2, 1.8, .26) + box(5.9, 5.6, 0, 2.4, 2.1, .12, K.pale) + box(6.1, 5.8, .12, 1.9, 1.6, 1.1, K.navy, { win: { rows: 1, lit: .6 }, trim: 1.3, para: 1 }); } },

  { vb: [-194, -222, 372, 471], alt: 'LPG depot with gas cylinders, delivery vans and nearby homes on the delivery route', art(vb) { let s = plane(vb, '#F1F4F8', '#CFD9E4', '#DCE3EB');
    // delivery route out to the homes
    const r = [[30, -1.6], [-30, -1.6]]; s += line(r, '#B9C4D1', 17) + line(r, '#D5DDE6', 14.5) + line(r, K.gold, 2, 'stroke-dasharray="7 6"') + line(r, '#FFFFFF', 5, 'class="og-pulse" pathLength="1" stroke-dasharray=".03 .97"');
    s += house(-3.5, -7, K.blue) + house(-7, -4.4) + house(-3.2, -4.4) + house(.4, -4.4) + marker(-5.9, -3.4, 2.1) + marker(-2.1, -3.4, 2.1) + marker(1.5, -3.4, 2.1) + tree(-4.1, -2.6, .7) + tree(-.4, -2.6, .7);
    s += pad(-1, -.4, 9, 8.6);
    // depot building with loading doors
    s += shadow(0, .2, 6, 3.2, .3) + box(0, .2, 0, 6, 3.2, 2.1, K.navy, { top: '#E6EBF1', trim: 2, para: 1 }); [.4, 2.25, 4.1].forEach((x, i) => { s += poly([[x, 3.4, .15], [x + 1.5, 3.4, .15], [x + 1.5, 3.4, 1.45], [x, 3.4, 1.45]], i === 1 ? '#E9CB84' : '#DCE4EC', `stroke="${K.gold}" stroke-width="1"`); for (let z = .4; z < 1.4; z += .25) s += line([[x, 3.4, z], [x + 1.5, 3.4, z]], i === 1 ? '#C9A24A' : '#A9B6C5', .8); });
    for (let i = 0; i < 4; i++) s += poly([[6, 3.1 - i * .75, 1], [6, 2.6 - i * .75, 1], [6, 2.6 - i * .75, 1.6], [6, 3.1 - i * .75, 1.6]], i % 2 ? '#6F8FB5' : '#E9CB84');
    s += box(.7, .9, 2.1, 1.1, 1.1, .4, K.steel) + box(3, .8, 2.1, 1.8, .5, .22, K.blue) + box(3, 1.7, 2.1, 1.8, .5, .22, K.blue);
    // gas cylinders in cages
    [[-.3, 4.5], [-.3, 6.3]].forEach(([x, y], g) => { s += shadow(x, y, 2.8, 1.3, .24) + box(x, y, 0, 3, 1.4, .12, K.steel); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const a = x + .42 + i * .72, b = y + .38 + j * .64; s += cyl(a, b, .12, .25, .62, g ? K.blue : K.gold, { dome: 1, bands: [.3], bc: g ? K.gold : '#FFF3D0', bw: 1.2 }) + cyl(a, b, .86, .1, .1, K.navy); } });
    s += van(3.4, 4.5) + van(3.2, 6.5, '#8FB0D2');
    s += poly([[-30, 8.8], [40, 8.8], [40, 11.6], [-30, 11.6]], '#8494A8') + line([[-30, 8.8], [40, 8.8]], '#F4F6F9', 2) + line([[-30, 11.6], [40, 11.6]], '#F4F6F9', 2) + line([[-30, 10.2], [40, 10.2]], K.gold, 1.8, 'stroke-dasharray="16 14"');
    return s; } }];
// one SVG per tab; its ids get their own prefix so a hidden tab can never switch off another picture's colours
const scene = i => { const c = SCENES[i]; if (!c) return ''; seed = 31 + i; Object.keys(defs).forEach(k => delete defs[k]); const art = c.art(c.vb);
  return `<svg class="og-scene" viewBox="${c.vb.join(' ')}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${c.alt}"><defs><filter id="og-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><radialGradient id="og-ball" cx=".34" cy=".28" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#D5DCE5"/><stop offset="1" stop-color="#8694A8"/></radialGradient>${Object.values(defs).join('')}</defs>${art}</svg>`.replace(/(id="|url\(#)og-/g, `$1ogs${i}-`); };

  // start when the visual is on screen, and pause it while it is off screen
  function mount(root) { const fig = (root || document).querySelector('.og-fig'); if (!fig) return;
    if (!('IntersectionObserver' in window)) { fig.classList.add('og-play'); return; }
    new IntersectionObserver(es => { const e = es[es.length - 1]; if (e.intersectionRatio >= .3) fig.classList.add('og-play'); fig.classList.toggle('og-off', !e.isIntersecting); const v = fig.querySelector('svg'); e.isIntersecting ? v.unpauseAnimations() : v.pauseAnimations(); }, { threshold: [0, .3] }).observe(fig); }
  window.OGHERO = { html: () => `<div class="og-fig">${draw()}</div>`, scene, mount,
    kit: { P, pt, poly, line, box, cyl, pipe, vessel, lattice, rail, tree, sh, K, f, defs, rnd, shadow, van, house, dot, face, metal, ground, site, calm, view: v => { V = v || ISO; }, reseed: n => { seed = n; } } };
})();