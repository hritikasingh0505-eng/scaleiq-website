/* Oil & Gas page, "From surface to reservoir": a 3D cutaway of a horizontal well with its rig, casing, downhole sensors and analytics center.
   Uses the drawing kit in oil-gas-hero.js; styles and timing are in redesign.css under .ogw. Assembles once when it comes on screen, then stays live. */
(() => {
const kit = window.OGHERO && OGHERO.kit; if (!kit) return;
const { P, pt, poly, line, box, cyl, pipe, vessel, lattice, rail, tree, sh, K, f, defs, rnd, shadow, van } = kit;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// the cut face looks straight at the reader and sits level; the top and right side give the depth
const S = 30, VIEW = { ax: S, ay: 0, bx: -S * .2588, by: S * .483, r: S, e: S * .5 };
const D = 8, YW = 6.5, YB = 5.9, ZL = -8, BOT = -10.4;
const lay = (z, c, n) => ({ z, c, n });
const LAYERS = [lay(0, '#C9D2DC'), lay(-.35, '#A9B8C9', 'Overburden'), lay(-2.1, '#6F9AC6', 'Groundwater'), lay(-3, '#8093AB'), lay(-4.8, '#33496B', 'Cap rock'), lay(-6.1, '#D9C9A0', 'Reservoir'), lay(-9.3, '#1B2E4E')];
const bz = (i, x, y) => i === 0 ? 0 : i === LAYERS.length ? BOT : LAYERS[i].z + (i === 1 ? .05 : .13) * Math.sin(x * .34 + i * 1.3 + y * .22) + .04 * Math.sin(x * .95 + i);
// one rock face: at(u) gives the ground position along it
const strata = (at, n, k) => LAYERS.map((l, i) => { const a = [], b = []; for (let u = 0; u <= n; u++) { const [x, y] = at(u / n); a.push([x, y, bz(i, x, y)]); b.unshift([x, y, bz(i + 1, x, y)]); } return poly(a.concat(b), sh(l.c, k), `stroke="${sh(l.c, k)}" stroke-width=".7"`) + (i ? line(a, '#fff', .9, 'opacity=".35"') : ''); }).join('');
// rock symbols as used on geological sections
function symbols(x0, x1, y) { const M = [null, ['d', 1.1], ['w', 1.5], ['dd', 1.1], ['b', 1.6], ['p', 3.4], ['+', .8]]; let s = '';
  M.forEach((m, i) => { if (!m) return; const top = LAYERS[i].z - .24, bot = (LAYERS[i + 1] ? LAYERS[i + 1].z : BOT) + .2, n = (x1 - x0) * (top - bot) * m[1]; let d = '';
    const L = (x, z, w, h = 0) => { const [a, b] = P(x, y, z), [c, e] = P(x + w, y, z + h); d += `M${f(a)},${f(b)}L${f(c)},${f(e)}`; };
    for (let k = 0; k < n; k++) { const x = x0 + .2 + rnd() * (x1 - x0 - .8), z = bot + rnd() * (top - bot);
      if (m[0] === 'd') L(x, z, .22); else if (m[0] === 'dd') { L(x, z, .34); L(x + .08, z - .12, .2); } else if (m[0] === 'b') { L(x, z, .6); L(x + .3, z, 0, .16); } else if (m[0] === 'p') L(x, z, .02); else if (m[0] === '+') { L(x, z, .2); L(x + .1, z - .1, 0, .2); }
      else { const [a, b] = P(x, y, z); d += `M${f(a)},${f(b)}q3,-3 6,.8t6,.8`; } }
    s += `<path d="${d}" fill="none" stroke="${i === 5 ? '#8A7440' : i === 4 || i === 6 ? '#9DB2CE' : i === 2 ? '#EAF3FB' : '#4E627E'}" stroke-width="${m[0] === 'p' ? 2 : 1}" stroke-linecap="round" opacity="${i === 5 ? .5 : .38}"/>`; });
  return s; }
// text lying on the cut face
const faceText = (x, z, t, size, c, y = D, w = 600) => { const [a, b] = P(x, y, z); return `<text transform="translate(${f(a)} ${f(b)})" font-size="${size}" font-weight="${w}" fill="${c}">${t}</text>`; };

// a round bar lying along x, shaded like turned steel
const ring = (x, y, z, r, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [x, y + r * Math.cos(t), z + r * Math.sin(t)]; });
function hull(a) { const q = a.map(p => P(...p)).sort((m, n) => m[0] - n[0] || m[1] - n[1]), half = l => { const h = []; l.forEach(p => { while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (p[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (p[0] - h[h.length - 2][0]) <= 0) h.pop(); h.push(p); }); h.pop(); return h; };
  return half(q).concat(half(q.reverse())).map(p => p.map(f).join()).join(' '); }
let gid = 0;
function bar(x0, x1, y, z, r, c, r1 = r) { const id = 'og-b' + gid++, [a, b] = P(x0, y, z), R = Math.max(r, r1) * S, g = k => `x${k}="${f(a)}" y${k}="${f(b + (k === 1 ? -R : R))}"`;
  defs[id] = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${g(1)} ${g(2)}><stop stop-color="${sh(c, .82)}"/><stop offset=".26" stop-color="${sh(c, 1.5)}"/><stop offset=".52" stop-color="${c}"/><stop offset="1" stop-color="${sh(c, .5)}"/></linearGradient>`;
  return `<polygon points="${hull(ring(x0, y, z, r).concat(ring(x1, y, z, r1)))}" fill="url(#${id})" stroke="${sh(c, .45)}" stroke-width=".6"/>` + poly(ring(x1, y, z, r1), sh(c, .9), `stroke="${sh(c, .5)}" stroke-width=".5"`); }

const seq = (d, s, c = 'ogw-in') => `<g class="${c}" style="--d:${d}s">${s}</g>`;

/* ---------- the drilling rig ---------- */
function rig(x, y) { const F = 1.15, T = F + .3, H = 6.4; let s = shadow(x - 1.5, y - 1.3, 3, 2.6, .3);
  const leg = (a, b) => box(a, b, 0, .22, .22, F, K.navy);
  s += leg(x - 1.5, y - 1.3) + leg(x + 1.3, y - 1.3) + line([[x - 1.4, y - 1.2, 0], [x + 1.4, y - 1.2, F]], K.steel, 1.4) + cyl(x, y, 0, .2, F, K.gold, { bands: [.35, .7], bc: K.navy }) + leg(x - 1.5, y + 1.08) + leg(x + 1.3, y + 1.08);
  s += line([[x - 1.4, y + 1.3, 0], [x - .5, y + 1.3, F]], K.steel, 1.8) + line([[x + 1.4, y + 1.3, 0], [x + .5, y + 1.3, F]], K.steel, 1.8);
  s += box(x - 1.65, y - 1.45, F, 3.3, 2.9, .3, K.navy, { top: '#D3DAE3', trim: 1.5 }) + rail([[x - 1.6, y + 1.4, T], [x - 1.6, y - 1.4, T], [x + 1.6, y - 1.4, T]], '#8FA0B5', .36);
  s += box(x - 1.5, y - 1.25, T, 1, 1.1, .95, K.white, { win: { rows: 1, cw: .34, lit: .6 }, trim: 1 }) + box(x + .65, y - 1.2, T, .75, .8, .6, K.blue, { trim: .8 });
  s += lattice(x, y, T, 1, .34, H, 9, K.navy);
  // the travelling block lifts and lowers the drill string
  const [a, b] = P(x, y, T + H), [, m] = P(x, y, T + 1.2);
  s += `<path d="M${f(a - 3)},${f(b)}V${f(m)}M${f(a + 3)},${f(b)}V${f(m)}" stroke="#7F90A6" stroke-width=".8"/><g class="ogw-hoist">` + line([[x, y, T + 3.2], [x, y, T + .1]], '#8A98AA', 3) + box(x - .22, y - .22, T + 3.2, .44, .44, .62, K.gold) + '</g>';
  s += box(x - .48, y - .48, T + H, .96, .96, .34, K.navy, { trim: 1.3 }) + line([[x, y, T + H + .34], [x, y, T + H + 1.2]], K.steel, 1.6) + `<circle class="ogw-blink" cx="${f(a)}" cy="${f(b - 31)}" r="3" fill="${K.gold}"/>`;
  return s + rail([[x - 1.6, y + 1.4, T], [x + 1.6, y + 1.4, T], [x + 1.6, y - 1.4, T]], '#E3E8EE', .36); }

/* ---------- the analytics center ---------- */
function centre(x, y, w, big) { const d = 2.7, h = 1.9, Y = y + d; let s = shadow(x, y, w, d, .3) + box(x - .3, y - .3, 0, w + .6, d + .6, .14, K.white, { trim: 1 }) + box(x, y, .14, w, d, h, K.deep, { top: '#E3E9F0', trim: 2, para: 1 });
  const n = Math.floor((w - .5) / .62); for (let i = 0; i < n; i++) { const a = x + .3 + i * .62; s += poly([[a, Y, .34], [a + .5, Y, .34], [a + .5, Y, 1.02], [a, Y, 1.02]], rnd() < .45 ? '#E9CB84' : '#6F8FB5'); }
  for (let i = 0; i < 4; i++) { const a = Y - .3 - i * .6; s += poly([[x + w, a, .34], [x + w, a - .45, .34], [x + w, a - .45, 1.5], [x + w, a, 1.5]], i % 2 ? '#E9CB84' : '#6F8FB5'); }
  s += faceText(x + .32, 1.3, 'DRILLING ANALYTICS', big ? 15.5 : 16, K.gold, Y, 700);
  s += box(x + .5, y + .5, h + .14, 1.2, 1, .4, K.steel) + box(x + 2.1, y + .5, h + .14, 1.2, 1, .28, K.blue);
  // dish that takes the well data
  const q = x + w - 1.1, v = y + 1.3, [a, b] = P(q, v, h + 1.15); s += cyl(q, v, h + .14, .2, .7, K.navy) + `<g transform="rotate(-32 ${f(a)} ${f(b)})"><ellipse cx="${f(a)}" cy="${f(b)}" rx="22" ry="11" fill="#C3CDD9" stroke="#7F8DA0" stroke-width=".8"/><ellipse cx="${f(a)}" cy="${f(b - 1.5)}" rx="19" ry="8.5" fill="#F4F6F9"/><path d="M${f(a - 11)},${f(b - 3)}L${f(a)},${f(b - 17)}L${f(a + 11)},${f(b - 3)}" fill="none" stroke="${K.navy}" stroke-width="1"/><circle cx="${f(a)}" cy="${f(b - 17)}" r="2.8" fill="${K.gold}"/></g>`;
  return s; }

/* ---------- the whole model; wide for desktop, narrow for phones ---------- */
const WIDE = { L: 34, xw: 7.2, xe: 31, sens: [15.2, 20.8, 26.4], cx: 22.6, cw: 6.6, fs: 14.5 };
const TALL = { L: 20, xw: 6.5, xe: 17.6, sens: [10.4, 12.9, 15.4], cx: 11.8, cw: 6.6, fs: 21, tall: 1 };
const READ = [['Pressure', 214, 2, ' bar', 0], ['Temperature', 96, .6, ' °C', 1], ['Flow rate', 1840, 25, ' bbl/d', 0]];
const val = (r, tag) => `<${tag} class="lv" data-base="${r[1]}" data-step="${r[2]}" data-dec="${r[4]}">${r[4] ? r[1].toFixed(r[4]) : r[1].toLocaleString('en-US')}</${tag}>${r[3]}`;

function model(o, pre) { const { L, xw, xe, sens, tall } = o; kit.view(VIEW); kit.reseed(17); gid = 0; Object.keys(defs).forEach(k => delete defs[k]);
  const x0 = xw - 1.1, x1 = xw + 1.25, xr = xe + 1.3, ZT = -6.45, ZB = -8.95;
  let s = `<polygon points="${pt([[.6, D + .8, BOT], [L + .8, D + .8, BOT], [L + 1.4, 1, BOT], [2, 1, BOT]])}" fill="#0A1726" opacity=".3" filter="url(#og-wide)"/>`;
  // block of ground
  s += strata(u => [L, D * (1 - u)], 10, .78) + strata(u => [L * u, D], 60, 1) + symbols(0, L, D);
  s += poly([[0, 0], [L, 0], [L, D], [0, D]], '#F3F5F8', 'stroke="#C6CFDA" stroke-width="1"'); for (let i = 2; i < L; i += 2) s += line([[i, 0], [i, D]], '#E2E7ED', .7); for (let i = 2; i < D; i += 2) s += line([[0, i], [L, i]], '#E2E7ED', .7);
  // trench cut into the block, so the well can be seen in place
  const hole = [[x0, D, 0], [x1, D, 0], [x1, D, ZT], [xr, D, ZT], [xr, D, ZB], [x0, D, ZB]], mouth = [[x0, YB, 0], [x1, YB, 0], [x1, D, 0], [x0, D, 0]];
  let t = strata(u => [x0 - 1 + (xr - x0 + 2) * u, YB], 50, .66) + strata(u => [x0, YB + (D - YB) * u], 6, .82);
  t += poly([[x0, YB, ZB], [xr + 1, YB, ZB], [xr + 1, D, ZB], [x0, D, ZB]], '#C6B486') + line([[x0, YB, ZB], [xr, YB, ZB]], '#7C693C', 1, 'opacity=".6"') + line([[x0, YB, 0], [x0, YB, ZB]], '#0A1726', 1, 'opacity=".4"');
  t += `<polygon points="${pt([[x1, D, ZT + .2], [xr + .4, D, ZT + .2], [xr + .4, D, ZT - .28], [x1, D, ZT - .28]])}" fill="#0A1726" opacity=".5" filter="url(#og-soft)"/><polygon points="${pt([[xw, YW + .3, ZB], [xe, YW + .3, ZB], [xe, YW + .9, ZB], [xw, YW + .9, ZB]])}" fill="#0A1726" opacity=".42" filter="url(#og-soft)"/>`;
  // casing strings, lowered one inside the other
  const str = (r, z, c, d) => seq(d, cyl(xw, YW, z, r + .05, .2, K.gold) + cyl(xw, YW, z + .2, r, -z - .2, c, { bands: Array.from({ length: Math.floor(-z) }, (_, i) => i + .8), bc: sh(c, .68), bw: .9 }), 'ogw-drop');
  const bend = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI / 2; bend.push([xw + 1.5 - 1.5 * Math.cos(a), YW, ZL + 1.5 - 1.5 * Math.sin(a)]); }
  const tube = (a, cls, d, dur) => [[1, '#4F5F76', 0], [.86, '#8E9DB0', 0], [.5, '#C3CDD9', 1.6], [.16, '#FFFFFF', 3.4]].map(([k, c, q]) => `<path class="${cls}" style="--d:${d}s;--t:${dur}s" pathLength="1" d="M${a.map(p => P(...p).map(f).join()).join('L')}" fill="none" stroke="${c}" stroke-width="${f(17 * k)}" transform="translate(${-q * .7} ${-q})"/>`).join('');
  const run = [[xw + 1.48, YW, ZL], [xe - .9, YW, ZL]];
  t += tube(bend, 'ogw-draw', 2.5, .5) + tube(run, 'ogw-draw ogw-lin', 3, 2.4);
  t += str(.28, ZL + 1.5, '#B4C0CE', 1.5).replace(/<path[^>]*fill="url\(#og-mD8B25A\)"[^>]*>/, '') + str(.42, -4, '#8FA6C2', .9) + str(.58, -1.7, '#5D789B', .3);
  // oil and data on their way to the surface
  const up = [[xe - .9, YW, ZL], ...bend.slice().reverse(), [xw, YW, 0]];
  t += seq(5.5, line(up, '#0F2140', 6.4) + line(up, K.gold, 3.8) + line(up, '#FFF6DC', 2.6, 'class="ogw-flow" stroke-dasharray="3 15"'));
  // sensor collars
  sens.forEach((x, i) => { const [a, b] = P(x, YW + .3, ZL + .1); t += seq(3.2 + (x - xw) / (xe - xw) * 2.2, bar(x - .42, x + .42, YW, ZL, .4, K.navy) + bar(x - .3, x - .2, YW, ZL, .43, K.gold) + bar(x + .2, x + .3, YW, ZL, .43, K.gold) + `<circle class="ogw-halo" style="--k:${i * .6}s" cx="${f(a)}" cy="${f(b)}" r="9" fill="none" stroke="${K.gold}" stroke-width="2"/><circle cx="${f(a)}" cy="${f(b)}" r="5" fill="${K.gold}" stroke="#fff" stroke-width="1.6"/>`); });
  // drill bit: moves with the pipe, then keeps turning
  const [p0, p1] = [P(xw + 1.5, YW, ZL), P(xe - .9, YW, ZL)]; let bit = bar(xe - 1, xe - .55, YW, ZL, .36, K.steel) + bar(xe - .55, xe + .05, YW, ZL, .36, K.navy, .56) + bar(xe + .05, xe + .42, YW, ZL, .56, K.gold, .26);
  const edge = (q, a, b) => [[xe - .5, q, .39], [xe + .05, q - 18, .58], [xe + .4, q - 30, .28]].map(([x, g, r]) => { g = Math.max(-59, Math.min(121, g)) * Math.PI / 180; return [x, YW + r * Math.cos(g), ZL + r * Math.sin(g)]; });
  for (let j = 0; j < 4; j++) { const v = Array.from({ length: 10 }, (_, k) => pt(edge(136 - j * 52 - k / 9 * 52))); bit += `<polyline points="${v[0]}" fill="none" stroke="#F5E3B5" stroke-width="2" stroke-linecap="round">${calm ? '' : `<animate attributeName="points" dur=".9s" repeatCount="indefinite" values="${v.join(';')}"/>`}</polyline>`; }
  t += `<g class="ogw-bit" style="--bx:${f(p0[0] - p1[0])}px;--by:${f(p0[1] - p1[1])}px">${bit}</g>`;
  s += `<clipPath id="og-cut"><polygon points="${pt(hole)}"/><polygon points="${pt(mouth)}"/></clipPath><g clip-path="url(#og-cut)">${t}</g>` + line([...hole, hole[0]].slice(1, 6), '#fff', 1.6, 'opacity=".9"') + line([[x0, D, 0], [x0, D, ZB]], '#fff', 1.6, 'opacity=".9"') + line([[x0, D, 0], [x0, YB, 0], [x1, YB, 0], [x1, D, 0]], '#9AA8B9', 1.2);

  // names on the rock
  const dark = { Overburden: '#1A2F52', Groundwater: '#fff', 'Cap rock': '#fff', Reservoir: '#4A3A12' };
  LAYERS.forEach((l, i) => { if (l.n) { const lo = LAYERS[i + 1].z; s += faceText(.45, (l.z + lo) / 2 - (tall ? .28 : .2) + (i === 5 ? .6 : 0), l.n, o.fs + (tall ? -1 : 1), dark[l.n]); } });
  if (!tall) { [['Conductor', -1.5, '#1A2F52'], ['Surface casing', -3.8, '#0F2140'], ['Production casing', -5.6, '#fff']].forEach(([n, z, c], i) => s += seq(.9 + i * .6, faceText(x1 + .3, z, n, 13.5, c)));
    s += faceText(sens[0] - 2.6, -9.95, 'Horizontal section with downhole sensors', 13.5, '#C9D6E6');
    // depth scale
    for (let m = 0; m <= 10; m++) { const [a, b] = P(0, D, -m); s += `<path d="M${f(a - (m % 2 ? 7 : 12))},${f(b)}H${f(a - 2)}" stroke="#7F8DA0" stroke-width="1.2"/>` + (m % 2 ? '' : `<text x="${f(a - 17)}" y="${f(b + 4.5)}" text-anchor="end" font-size="13" font-weight="500" fill="#4A5B72">${(m * 400).toLocaleString('en-US')} m</text>`); } }

  // data cable from the well to the analytics center
  const cb = [[xw + 1.6, 7.35, .04], [o.cx + 1.5, 7.35, .04], [o.cx + 1.5, 5, .04]]; s += line(cb, '#C3CCD7', 6) + line(cb, '#fff', 3.6) + line(cb, K.gold, 2.6, 'class="ogw-draw" style="--d:5.8s;--t:1s" pathLength="1"') + line(cb, '#8A6C28', 4, 'class="ogw-pulse" pathLength="1" stroke-dasharray=".05 .95"');
  // surface site, back to front
  const tank = (x, y, r, h) => shadow(x - r, y - r, r * 2, r * 2, .22) + cyl(x, y, 0, r + .1, .1, K.steel) + cyl(x, y, .1, r, h, K.white, { bands: [h * .33, h * .66], bc: '#C2CBD6', bw: 1, lid: '#C9D3DF' });
  [1, 4.6, 8.4, 12.2, 18.6, 21, 31.4, 32.8].forEach((x, i) => { if (x < L - .6 && !(tall && x > 11)) s += tree(x, .7, .8 + i % 3 * .14); });
  s += shadow(1, 1.9, 3.6, 1.3, .22) + box(1, 1.9, 0, 3.6, 1.3, .9, K.blue, { top: '#274468', trim: 1 }) + rail([[1, 3.2, .9], [4.6, 3.2, .9]], '#8FA0B5', .3);
  if (!tall) s += tank(12.8, 2.5, 1.05, 1.9) + tank(15.5, 2.5, 1.05, 1.9) + tank(18.2, 2.5, 1.05, 1.9);
  s += centre(o.cx, 2.1, o.cw, !tall);
  s += shadow(1.2, 4.9, 2.2, 1.2, .24) + box(1.2, 4.9, 0, 2.2, 1.2, 1, K.navy, { win: { rows: 1, lit: .4 }, trim: 1 }) + cyl(1.8, 5.4, 1, .13, .6, K.steel) + cyl(2.5, 5.4, 1, .13, .6, K.steel);
  if (!tall) { s += shadow(13.4, 4.8, 3.6, .9, .24) + box(13.8, 5, 0, .3, .5, .3, K.navy) + box(16.3, 5, 0, .3, .5, .3, K.navy) + bar(13.3, 17, 5.25, .72, .42, K.white) + pipe([[17, 5.25, .7], [18.2, 5.25, .7], [18.2, 5.25, .05], [18.2, 3.6, .05]], K.gold, 3); s += van(30, 5.6); }
  s += rig(xw, YW);
  if (!tall) { s += box(9.6, 5.1, 0, .16, 1.5, .34, K.navy) + box(12, 5.1, 0, .16, 1.5, .34, K.navy); for (let i = 0; i < 7; i++) s += bar(9.2, 12.5, 5.2 + i * .2, .43, .09, i % 3 ? K.steel : K.gold); }

  // live readings
  if (!tall) sens.forEach((x, i) => { const [a, b] = P(x, YW + .3, ZL + .1), y = b - 116, w = 136; s += seq(5.6 + i * .25, `<path d="M${f(a)},${f(b - 9)}V${f(y + 50)}" stroke="${K.gold}" stroke-width="1.6"/><rect x="${f(a - w / 2)}" y="${f(y)}" width="${w}" height="50" rx="8" fill="#fff" stroke="#D8B25A" stroke-width="1.2"/><text x="${f(a)}" y="${f(y + 19)}" text-anchor="middle" font-size="12.5" font-weight="500" fill="#4A5B72">${READ[i][0]}</text><text x="${f(a)}" y="${f(y + 39)}" text-anchor="middle" font-size="17" font-weight="700" fill="#0A1726">${val(READ[i], 'tspan')}</text>`); });
  const vx = tall ? -78 : -144, rt = P(L, 0, 0)[0] + 16, top = P(xw, YW, 9.3)[1] - 12, bt = P(L, D, BOT)[1] + 26;
  kit.view();
  return `<svg class="ogw-${tall ? 'tall' : 'wide'}" viewBox="${[vx, top, rt - vx, bt - top].map(f).join(' ')}" font-family="Inter,system-ui,sans-serif" role="img" aria-label="3D cutaway of a horizontal well: a drilling rig on the surface, casing running down through the rock layers, and a horizontal section in the reservoir whose sensors send pressure, temperature and flow to an analytics center"><defs><filter id="og-soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="5"/></filter><filter id="og-wide" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>${Object.values(defs).join('')}</defs>${s}</svg>`.replace(/(id="|url\(#)og-/g, `$1${pre}-`); }

function mount(root) { const w = (root || document).querySelector('.ogw'); if (!w) return; const svgs = [...w.querySelectorAll('svg')], set = on => { w.classList.toggle('ogw-off', !on); svgs.forEach(s => on ? s.unpauseAnimations() : s.pauseAnimations()); };
  if (!('IntersectionObserver' in window)) { w.classList.add('ogw-play'); return; }
  new IntersectionObserver(es => { const e = es[es.length - 1]; if (e.intersectionRatio >= .3) w.classList.add('ogw-play'); set(e.isIntersecting); }, { threshold: [0, .3] }).observe(w); }
window.OGWELL = { html: () => `<div class="ogw">${model(WIDE, 'ogww')}${model(TALL, 'ogwt')}<dl class="ogw-read">${READ.map(r => `<div><dt>${r[0]}</dt><dd>${val(r, 'span')}</dd></div>`).join('')}</dl></div>`, mount };
})();
