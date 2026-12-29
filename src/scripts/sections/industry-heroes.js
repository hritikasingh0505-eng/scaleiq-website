/* Heroes of the other "Whom We Serve" pages: one isometric site per industry, in the same style as the Oil & Gas hero.
   Uses the drawing kit and the site layout in oil-gas-hero.js. On every site x runs down to the right and y down to the left;
   the four areas are back (x 1-10, y 1-9), right (x 14-23, y 1-10), left (x 1-10, y 14-23) and front (x 14-23, y 14-23). */
(() => {
const kit = window.OGHERO && OGHERO.kit; if (!kit) return;
const { P, pt, poly, line, box, cyl, pipe, vessel, lattice, rail, tree, sh, K, f, rnd, shadow, van, house, dot, face, metal, ground, site, calm } = kit;
const GLASS = '#7C9CC2', TALL = { cw: .46, lit: .22 };

/* ---------- flat artwork placed on a 3D face; 26 units of artwork = 1 unit of the site ---------- */
const at = (m, x, y, z, s) => { const [a, b] = P(x, y, z); return `<g transform="matrix(${m} ${f(a)} ${f(b)})">${s}</g>`; };
const onY = (x, y, z, s) => at('.866 .5 0 1', x, y, z, s);      // left-hand face
const onX = (x, y, z, s) => at('.866 -.5 0 1', x, y, z, s);     // right-hand face, starting at its front corner
const onZ = (x, y, z, s) => at('.866 .5 -.866 .5', x, y, z, s); // lying flat
// the ScaleIQ name is set in the logo face; every other word is Inter, centered in the same space
const word = (t, w, h, c = K.gold) => t === 'SCALEIQ' ? `<text y="${h}" font-family="Orbitron,sans-serif" font-weight="700" font-size="${h * 1.35}" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${c}">${t}</text>`
  : `<text x="${w / 2}" y="${h}" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="${h * 1.35}" fill="${c}">${t}</text>`;
const R = (x, y, w, h, c, r = 0) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}"/>`;
// a software dashboard: side menu, line chart, two figures and bars
function ui(w, h) { const b = [.35, .55, .42, .7, .6, .88, .76], p = [.75, .58, .64, .4, .48, .22, .3]; let s = R(0, 0, w, h, '#0F2140', 1.5) + R(0, 0, w, h * .11, '#27406A') + R(w * .03, h * .17, w * .1, h * .76, '#1A2F52');
  for (let i = 0; i < 5; i++) s += R(w * .05, h * (.22 + i * .13), w * .06, h * .05, i === 1 ? K.gold : '#5C7BA5');
  s += R(w * .17, h * .17, w * .5, h * .4, '#1A2F52') + `<polyline points="${p.map((v, i) => f(w * (.2 + i * .073)) + ',' + f(h * (.2 + v * .34))).join(' ')}" fill="none" stroke="${K.gold}" stroke-width="1.8" stroke-linejoin="round"/>`;
  s += R(w * .71, h * .17, w * .25, h * .17, '#27406A') + R(w * .74, h * .22, w * .12, h * .06, '#E9CB84') + R(w * .71, h * .4, w * .25, h * .17, '#27406A') + R(w * .74, h * .45, w * .15, h * .06, '#A9BDD3') + R(w * .17, h * .63, w * .79, h * .3, '#1A2F52');
  b.forEach((v, i) => s += R(w * (.21 + i * .105), h * (.9 - v * .24), w * .06, h * v * .24, i % 3 === 2 ? K.gold : '#7FA0C4')); return s; }

/* ---------- shared objects ---------- */
const tower = (x, y, w, d, h, c, o = {}) => ground(x, y, w, d) + box(x, y, o.z || 0, w, d, h, c, { win: { rows: Math.round(h / .62), glass: GLASS, ...TALL }, trim: 1.2, para: 1 }) + box(x + w * .25, y + d * .25, (o.z || 0) + h, w * .45, d * .4, .35, K.steel);
// wind turbine: [tower, turning blades]
let spin = 0;
function turbine(x, y, h, r, z = 0) { const [a, b] = P(x, y, z), t = b - h * 26, w = 2.2 + h * .42, [p, q] = P(x, y + .42, z + h + .14), l = r * 26, k = spin++ * 37;
  const blade = [0, 120, 240].map(g => `<path transform="rotate(${g + k})" d="M-1.4,0L${f(-l * .075)},${f(-l * .24)}L-.5,${f(-l)}L.7,${f(-l)}L1.5,0Z" fill="#F7F9FB" stroke="#7E90A8" stroke-width=".7"/><path transform="rotate(${g + k})" d="M-.9,${f(-l * .86)}L.8,${f(-l * .86)}" stroke="${K.gold}" stroke-width="2.4"/>`).join('');
  return [`<path d="M${f(a - w)},${f(b)}L${f(a - 1.7)},${f(t)}H${f(a + 1.7)}L${f(a + w)},${f(b)}A${f(w)},${f(w * .5)} 0 0 1 ${f(a - w)},${f(b)}Z" fill="${metal(K.white)}" stroke="#8494A8" stroke-width=".6"/>` + box(x - .15, y - .55, z + h, .3, .92, .3, K.white),
    `<g transform="matrix(.866 .5 0 1 ${f(p)} ${f(q)})"><g>${blade}<circle r="3.2" fill="${K.navy}"/>${calm ? '' : `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${11 + spin % 3}s" repeatCount="indefinite"/>`}</g></g>`]; }
// tilted solar table
function solar(x, y, w, d = 1.35) { const n = Math.round(w / .5), hi = .95, lo = .22, g = (u, v) => [x + w * u, y + d * v, hi + (lo - hi) * v]; let s = `<polygon points="${pt([[x + .3, y + .4], [x + w + .5, y + .4], [x + w + .5, y + d + .3], [x + .3, y + d + .3]])}" fill="#0A1726" opacity=".2" filter="url(#og-soft)"/>`;
  [.12, .88].forEach(u => s += line([[x + w * u, y + .25, 0], [x + w * u, y + .25, .8]], K.steel, 1.6)); s += poly([g(0, 0), g(1, 0), g(1, 1), g(0, 1)], face('#42689A', '#183055'), 'stroke="#E9EEF4" stroke-width="1.3" stroke-linejoin="round"');
  for (let i = 1; i < n; i++) s += line([g(i / n, 0), g(i / n, 1)], '#A9C2DC', .6); return s + line([g(0, .5), g(1, .5)], '#A9C2DC', .8); }
const wheels = (x, y, a) => a.map(q => dot(x + q, y, .24, 5, 6.2, '#0A1628') + dot(x + q, y, .24, 2.1, 2.6, K.steel)).join('');
const car = (x, y, c = K.white) => shadow(x, y, 1.5, .6, .26) + box(x, y, .16, 1.9, .9, .36, c) + box(x + .42, y + .08, .52, 1, .74, .3, K.navy, { top: sh(c, 1.1) }) + [.42, 1.48].map(q => dot(x + q, y + .92, .17, 3.6, 4.4, '#0A1628')).join('');
// lorry with its cab at the right-hand end; load draws what it carries
const truck = (x, y, l, load, c = K.navy) => shadow(x, y, l - .5, .8, .32) + box(x, y + .1, .34, l - 1.2, .85, .14, K.deep) + load(x, y, .48) + box(x + l - 1.1, y + .05, .3, 1.1, .95, 1.05, c, { trim: 1 }) + poly([[x + l, y + .88, .8], [x + l, y + .16, .8], [x + l, y + .16, 1.22], [x + l, y + .88, 1.22]], '#B9D0E6') + poly([[x + l - .8, y + 1, .8], [x + l - .2, y + 1, .8], [x + l - .2, y + 1, 1.22], [x + l - .8, y + 1, 1.22]], '#B9D0E6') + wheels(x, y + 1, [.5, 1.1, l - .5]);
const unit = (x, y, w, d, h, c, z = 0) => { let s = box(x, y, z, w, d, h, c, { trim: 1 }); for (let i = .3; i < w - .1; i += .3) s += line([[x + i, y + d, z + .12], [x + i, y + d, z + h - .12]], sh(c, .72), .8); return s; };
const racks = (x, y, n, c = K.navy) => { let s = ground(x, y, n * .82, .9); for (let i = 0; i < n; i++) { const a = x + i * .82; s += box(a, y, 0, .76, .95, 1.75, c); for (let j = 0; j < 6; j++) s += line([[a + .12, y + .95, .28 + j * .24], [a + .5, y + .95, .28 + j * .24]], '#6F8FB5', 1.3) + dot(a + .63, y + .95, .28 + j * .24, 1.1, 1.1, rnd() < .5 ? K.gold : '#A9C2DC'); } return s; };
const sag = (a, b, d = 12) => { const p = P(...a), q = P(...b); return `<path d="M${p.map(f)}Q${f((p[0] + q[0]) / 2)},${f((p[1] + q[1]) / 2 + d)} ${q.map(f)}" fill="none" stroke="#5C7399" stroke-width=".9"/>`; };
const sphere = (x, y, z, r) => { const [a, b] = P(x, y, z); return [a, b, `<circle cx="${f(a)}" cy="${f(b)}" r="${r}" fill="url(#og-ball)" stroke="#8795A8" stroke-width=".7"/>`]; };
const bush = (x, y) => tree(x, y, .6);
const join = a => [a.map(t => t[0]).join(''), a.map(t => t[1]).join('')];

/* ================= GCCs: a capability center linked to global headquarters ================= */
const gccs = { alt: 'Isometric site of a global capability center: the GCC tower in the middle, with global headquarters, an open office floor, a data center and a new building going up around it',
  mid() { let s = ground(9, 9, 6, 6) + box(8.9, 8.9, 0, 6.2, 6.2, .3, K.white, { trim: 1.4 });
    s += box(9.5, 9.5, .3, 2.5, 2.6, 5.4, K.navy, { win: { rows: 9, glass: GLASS, ...TALL } }) + box(9.4, 9.4, 5.7, 2.7, 2.8, .95, K.deep, { trim: 1.8, para: 1, top: '#DDE4EC' }) + onY(9.72, 12.2, 6.46, word('GCC', 54, 14)) + line([[10.4, 10.4, 6.65], [10.4, 10.4, 7.8]], K.steel, 1.7) + dot(10.4, 10.4, 7.8, 2.8, 2.8, K.gold);
    s += box(12, 10.3, 2.9, .7, 1.2, .8, GLASS, { trim: 1.2 }) + box(12.6, 9.5, .3, 2.1, 2.6, 3.9, K.blue, { win: { rows: 6, glass: '#B2C8DF', ...TALL }, trim: 1.4, para: 1 }) + box(13.1, 10.1, 4.2, 1, 1, .3, K.steel);
    s += box(9.5, 12.8, .3, 5.2, 1.9, 1.35, K.deep, { trim: 1.8, para: 1, top: '#DDE4EC' }) + onY(9.95, 14.7, 1.28, word('SCALEIQ', 108, 14)); for (let i = 0; i < 3; i++) s += poly([[14.7, 14.45 - i * .56, .55], [14.7, 14.05 - i * .56, .55], [14.7, 14.05 - i * .56, 1.35], [14.7, 14.45 - i * .56, 1.35]], i === 1 ? '#E9CB84' : '#6F8FB5'); return s; },
  // global headquarters and a globe
  back() { let s = tower(4.4, 1.5, 1.8, 1.8, 2.3, K.blue) + tower(1.6, 4, 1.8, 1.8, 2.4, K.white) + tower(7.3, 1.4, 1.9, 1.8, 3.7, K.navy) + tower(7.8, 4.2, 1.7, 1.9, 2.7, K.white);
    const [a, b, g] = sphere(3.2, 7.4, 1.75, 29); s += ground(2.3, 6.5, 1.8, 1.8) + cyl(3.2, 7.4, 0, 1.05, .22, K.navy, { top: '#E6EBF1' }) + cyl(3.2, 7.4, .22, .16, .6, K.gold) + g;
    s += `<g fill="none" stroke="${K.blue}" stroke-width=".9" opacity=".75"><ellipse cx="${f(a)}" cy="${f(b)}" rx="12" ry="29"/><ellipse cx="${f(a)}" cy="${f(b)}" rx="23" ry="29"/><path d="M${f(a - 26)},${f(b - 12)}A26,8 0 0 0 ${f(a + 26)},${f(b - 12)}M${f(a - 26)},${f(b + 12)}A26,8 0 0 0 ${f(a + 26)},${f(b + 12)}"/></g><path d="M${f(a - 29)},${f(b)}A29,9 0 0 0 ${f(a + 29)},${f(b)}" fill="none" stroke="${K.gold}" stroke-width="1.8"/>`;
    return s + bush(8.2, 7.8); },
  // open engineering floor
  left() { let s = ground(1.3, 14.9, 7.8, 7.4) + box(1.2, 14.8, 0, 8.2, 7.8, .28, K.pale, { trim: 1.4, top: '#EEF1F5' }) + box(1.2, 14.8, .28, 8.2, .16, 2.1, K.white, { top: K.navy }) + box(1.2, 14.96, .28, .16, 7.64, 2.1, K.white, { top: K.navy });
    s += onY(2.2, 14.97, 2.1, ui(70, 40)) + onY(5.6, 14.97, 2.1, ui(70, 40)) + [0, 1, 2].map(i => onX(1.37, 22.1 - i * 2.4, 2, R(0, 0, 44, 32, i === 1 ? '#E9CB84' : '#B9D0E6', 1) + R(21, 0, 2, 32, '#fff'))).join('');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 2.3 + i * 2.4, y = 16.2 + j * 2.1; s += box(x, y, .28, .1, .8, .55, K.steel) + box(x + 1.5, y, .28, .1, .8, .55, K.steel) + box(x, y, .83, 1.6, .85, .08, i + j === 2 ? K.mist : K.white) + box(x + .3, y + .18, .95, .95, .07, .58, K.navy) + onY(x + .34, y + .26, 1.49, R(0, 0, 23, 13, '#1A2F52') + `<path d="M3,10l5,-5l4,3l7,-6" stroke="${K.gold}" stroke-width="1.4" fill="none"/>`) + cyl(x + .8, y + 1.22, .28, .24, .42, j === 1 ? K.gold : K.blue) + box(x + .55, y + 1.4, .62, .5, .1, .42, j === 1 ? K.gold : K.blue); }
    return s; },
  // data center
  right() { let s = ground(14.8, 1.8, 7.6, 3.2) + box(14.7, 1.7, 0, 7.9, 3.3, 2, K.white, { trim: 1.8, para: 1 }); for (let i = 0; i < 9; i++) s += poly([[15 + i * .84, 5, .3], [15.5 + i * .84, 5, .3], [15.5 + i * .84, 5, 1.7], [15 + i * .84, 5, 1.7]], i % 4 === 2 ? '#E9CB84' : '#1A2F52');
    for (let j = 0; j < 4; j++) s += line([[22.6, 4.6, .4 + j * .36], [22.6, 2.1, .4 + j * .36]], '#8FA0B5', 1.6);
    [15.2, 17.1, 19, 20.9].forEach(x => { s += box(x, 2.3, 2, 1.4, 1.9, .5, K.steel, { trim: .8 }) + cyl(x + .7, 3.25, 2.5, .48, .14, K.navy, { top: '#27406A' }); });
    return s + racks(15.1, 6.1, 9) + racks(15.1, 8, 9, K.blue); },
  // the next building going up
  front() { let s = ground(16.7, 16.7, 4.6, 4.6) + box(16.4, 16.4, 0, 5.2, 5.2, .16, K.steel), z = .16; const C = [[16.8, 16.8], [18.85, 16.8], [20.9, 16.8], [16.8, 18.85], [20.9, 18.85], [16.8, 20.9], [18.85, 20.9], [20.9, 20.9]];
    // crane mast stands behind the building
    const jib = (a, b) => line([[21.9, 15.4, 4.6], [a, b, 4.6]], K.gold, 3.2);
    s += box(21.4, 14.9, 0, 1, 1, .2, K.pale) + lattice(21.9, 15.4, .2, .2, .2, 4.9, 10, K.gold);
    for (let k = 0; k < 3; k++) { C.forEach(([x, y]) => s += box(x, y, z, .22, .22, .86, K.steel)); if (k < 2) for (let i = 0; i < 4; i++) { const a = 17.1 + i * .98; s += poly([[a, 21.05, z + .08], [a + .86, 21.05, z + .08], [a + .86, 21.05, z + .78], [a, 21.05, z + .78]], i === 1 ? '#E9CB84' : GLASS, 'opacity=".92"') + poly([[21.1, a + .86, z + .08], [21.1, a, z + .08], [21.1, a, z + .78], [21.1, a + .86, z + .78]], '#4A6F9C', 'opacity=".92"'); }
      z += .86; s += box(16.6, 16.6, z, 4.7, 4.7, .16, k === 2 ? K.white : K.pale, { trim: k === 2 ? 1.6 : .6 }); z += .16; }
    s += C.slice(0, 5).map(([x, y]) => line([[x + .1, y + .1, z], [x + .1, y + .1, z + .4]], K.gold, 1.4)).join('') + jib(18.4, 19.64) + jib(22.8, 14.31) + line([[21.9, 15.4, 5.1], [19, 18.91, 4.6]], K.navy, .8) + line([[21.9, 15.4, 5.1], [22.7, 14.43, 4.6]], K.navy, .8) + box(22.5, 14, 4.2, .6, .6, .4, K.navy) + line([[19.2, 18.67, 4.6], [19.2, 18.67, 3.8]], K.navy, .9) + box(18.7, 18.3, 3.6, 1.1, .7, .2, K.blue);
    return s + truck(16.2, 22, 4.4, (x, y, q) => [0, .3, .6].map(i => line([[x + .2, y + .2 + i, q + .16], [x + 3, y + .2 + i, q + .16]], K.gold, 4)).join('')); } };

/* ================= Energy companies: conventional fuels, power, new energy and new business ================= */
const coolingTower = (x, y, r, h) => { const [a, b] = P(x, y), e = .5774, R0 = r * 31.8, R1 = R0 * .62, R2 = R0 * .7, t = b - h * 26, m = b - h * 26 * .72; return ground(x - r, y - r, r * 2, r * 2) + `<path d="M${f(a - R0)},${f(b)}C${f(a - R0 * .74)},${f(b - h * 9)} ${f(a - R1)},${f(m + 14)} ${f(a - R1)},${f(m)}S${f(a - R2)},${f(t + 8)} ${f(a - R2)},${f(t)}H${f(a + R2)}C${f(a + R2)},${f(t + 8)} ${f(a + R1)},${f(m - 12)} ${f(a + R1)},${f(m)}S${f(a + R0 * .74)},${f(b - h * 9)} ${f(a + R0)},${f(b)}A${f(R0)},${f(R0 * e)} 0 0 1 ${f(a - R0)},${f(b)}Z" fill="${metal(K.white)}" stroke="#8494A8" stroke-width=".7"/><ellipse cx="${f(a)}" cy="${f(t)}" rx="${f(R2)}" ry="${f(R2 * e)}" fill="#52698A" stroke="#E3E9F0" stroke-width="2.4"/><path d="M${f(a - R2)},${f(t + 5)}A${f(R2)},${f(R2 * e)} 0 0 0 ${f(a + R2)},${f(t + 5)}" fill="none" stroke="${K.gold}" stroke-width="1.6"/>`; };
const energy = { alt: 'Isometric energy site: gas storage, a power station with cooling towers, wind turbines with solar panels, and an electric vehicle charging station, connected to a ScaleIQ control center',
  // gas storage domes
  back() { let s = pipe([[5.3, 1.6, .3], [5.3, 8.1, .3]], K.steel, 2.6); [[3.4, 3.2, K.white], [7.2, 3.2, K.white], [3.4, 6.6, K.white]].forEach(([x, y, c]) => { s += ground(x - 1.4, y - 1.4, 2.8, 2.8) + cyl(x, y, 0, 1.52, .14, K.steel) + cyl(x, y, .14, 1.4, 1.5, c, { dome: 1, bands: [.5, 1.1], bw: 1.4 }); const st = []; for (let i = 0; i <= 12; i++) { const a = 2.1 - i * .1; st.push([x + Math.cos(a) * 1.44, y + Math.sin(a) * 1.44, .14 + i * .125]); } s += line(st, K.steel, 1.8); });
    s += pipe([[3.4, 8.3, .3], [9.3, 8.3, .3]], K.gold, 2.6); return s + ground(6.4, 5.6, 2.4, 2) + box(6.3, 5.5, 0, 2.6, 2, 1.3, K.navy, { win: { rows: 1, lit: .5 }, trim: 1.4, para: 1 }) + cyl(7, 6.2, 1.3, .16, 1, K.steel, { bands: [.8] }) + cyl(8, 6.2, 1.3, .16, 1, K.steel, { bands: [.8] }); },
  // power station
  right() { let s = cyl(22, 2, 0, .34, 6.2, K.white, { bands: [5, 5.5], bw: 4 }) + coolingTower(16.7, 3.1, 1.6, 4.3) + coolingTower(20.4, 4, 1.6, 4.3);
    s += ground(15, 6.6, 7, 2.2) + box(14.9, 6.6, 0, 5, 2.4, 1.9, K.navy, { win: { rows: 2, lit: .35 }, trim: 1.6, para: 1 }) + box(19.9, 6.9, 0, 2.5, 2.1, 1.2, K.blue, { win: { rows: 1, lit: .6 }, trim: 1 }); [15.5, 17, 18.5].forEach(x => s += box(x, 7.1, 1.9, .9, 1.2, .32, K.steel, { trim: .6 })); return s + pipe([[20.4, 8, 1.4], [20.4, 8, 2], [19.2, 8, 2]], K.gold, 2.6); },
  // wind and solar
  left() { const t = join([turbine(2.4, 15.4, 5.4, 2.4), turbine(6.2, 15.2, 4.9, 2.2)]); let s = ground(1.8, 14.9, 1, 1) + ground(5.7, 14.7, 1, 1) + cyl(2.4, 15.4, 0, .5, .12, K.steel) + cyl(6.2, 15.2, 0, .5, .12, K.steel) + t[0];
    [17, 19, 21].forEach(y => s += solar(1.5, y, 3.3) + solar(5.3, y, 3.3)); return [s, t[1]]; },
  // charging station for electric cars
  front() { let s = `<polygon points="${pt([[16.4, 16.2], [22.4, 16.2], [22.4, 20], [16.4, 20]])}" fill="#0A1726" opacity=".18" filter="url(#og-soft)"/>`; const post = x => box(x, 16.1, 0, .18, .18, 2.25, K.navy);
    const plug = (x, y) => box(x, y, 0, .4, .34, 1.05, K.white, { trim: .8 }) + poly([[x + .07, y + .34, .62], [x + .33, y + .34, .62], [x + .33, y + .34, .92], [x + .07, y + .34, .92]], K.gold);
    s += post(16.6) + post(19.3) + post(22) + [16.5, 18.5, 20.5].map(x => plug(x + .7, 16.3)).join('');
    s += car(16.3, 17.3) + car(18.5, 17.3, K.blue) + car(20.7, 17.3, K.gold);
    s += poly([[16.2, 15.6, 2.6], [22.5, 15.6, 2.6], [22.5, 17.3, 2.15], [16.2, 17.3, 2.15]], face('#42689A', '#183055'), 'stroke="#F4F6F9" stroke-width="1.8" stroke-linejoin="round"') + poly([[16.2, 17.3, 2.15], [22.5, 17.3, 2.15], [22.5, 17.3, 2], [16.2, 17.3, 2]], K.gold); for (let i = 1; i < 12; i++) s += line([[16.2 + i * .525, 15.6, 2.6], [16.2 + i * .525, 17.3, 2.15]], '#A9C2DC', .6); s += line([[16.2, 16.45, 2.375], [22.5, 16.45, 2.375]], '#A9C2DC', .8);
    // battery storage and a hydrogen lorry
    s += [0, 1, 2].map(i => ground(16.4 + i * 2.05, 19.3, 1.7, .9) + unit(16.4 + i * 2.05, 19.3, 1.8, 1, 1.05, i === 1 ? K.blue : K.white)).join('');
    return s + truck(16, 21.5, 5.4, (x, y, z) => vessel(x + .4, y + .28, z + .32, 3, .22, K.white) + vessel(x + .4, y + .74, z + .32, 3, .22, K.white) + vessel(x + .4, y + .52, z + .74, 3, .22, '#8FB0D2')); } };

/* ================= Renewables and utilities: generation, grid and customers ================= */
const renewables = { water: 1, alt: 'Isometric renewable energy site: offshore wind turbines, a solar field, a grid substation with pylons, and homes with rooftop solar, connected to a ScaleIQ control center',
  // offshore wind
  left() { let s = poly([[0, 13.6], [10.2, 13.6], [10.2, 24], [0, 24]], face('#5F86B0', '#41678F'), 'stroke="#35587F" stroke-width=".8"'); for (let i = 0; i < 30; i++) { const x = .5 + rnd() * 8.4, y = 14.1 + rnd() * 9.4; s += line([[x, y], [Math.min(9.9, x + .5 + rnd()), y]], '#C6D8EA', .8, 'opacity=".6"'); }
    const T = [[2.3, 15.8, 5.8, 2.5], [7.4, 15.6, 5.2, 2.3], [3.4, 20.6, 5, 2.2]], live = []; T.forEach(([x, y, h, r]) => { const [a, b] = P(x, y), t = turbine(x, y, h, r, .7); s += `<ellipse cx="${f(a)}" cy="${f(b)}" rx="21" ry="11" fill="none" stroke="#DCE9F5" stroke-width="1" opacity=".8"/>` + cyl(x, y, 0, .42, .6, K.gold) + cyl(x, y, .6, .56, .12, K.navy) + t[0]; live.push(t[1]); });
    // service boat
    const t = 6, u = 19.6; s += line([[t - 1.8, u], [t, u + .2]], '#DCE9F5', 1.3, 'opacity=".7"') + line([[t - 1.8, u + 1.5], [t, u + 1.2]], '#DCE9F5', 1.3, 'opacity=".7"') + shadow(t, u, 2.4, 1, .3) + poly([[t, u + 1.2, 0], [t + 2, u + 1.2, 0], [t + 2, u + 1.2, .5], [t, u + 1.2, .5]], K.navy) + poly([[t + 2, u + 1.2, 0], [t + 2.8, u + .6, 0], [t + 2.9, u + .6, .5], [t + 2, u + 1.2, .5]], K.deep) + poly([[t, u, .5], [t + 2, u, .5], [t + 2.9, u + .6, .5], [t + 2, u + 1.2, .5], [t, u + 1.2, .5]], '#E3E9F0', `stroke="${K.gold}" stroke-width="1.2"`) + box(t + .9, u + .2, .5, .9, .8, .75, K.white, { win: { rows: 1, cw: .36 }, trim: 1 });
    return [s, live.join('')]; },
  back() { let s = ''; [1.6, 3.35, 5.1, 6.85].forEach(y => s += solar(1.6, y, 3.6) + (y > 6 ? '' : solar(5.7, y, 3.6))); return s + ground(6, 6.9, 2.8, 1.2) + unit(5.9, 6.9, 1.4, 1.1, 1, K.white) + unit(7.6, 6.9, 1.4, 1.1, 1, K.blue); },
  // substation
  right() { let s = ''; const py = (x, y) => { let q = ground(x - .4, y - .4, .8, .8) + lattice(x, y, 0, .55, .1, 5.6, 9, '#4A6488'); [3.7, 4.6, 5.4].forEach((z, i) => { const a = 1.15 - i * .2; q += line([[x, y - a, z], [x, y + a, z]], '#4A6488', 2.2) + [-a, a].map(o => line([[x, y + o, z], [x, y + o, z - .28]], K.gold, 2)).join(''); }); return q; };
    s += py(15.4, 2.8); [3.7, 4.6, 5.4].forEach((z, i) => [-1, 1].forEach(o => { const a = o * (1.15 - i * .2); s += sag([15.4, 2.8 + a, z - .28], [21.6, 2.8 + a, z - .28], 16); })); s += py(21.6, 2.8);
    // switching frame and transformers
    [15.2, 18.5, 21.8].forEach(x => s += line([[x, 5.1, 0], [x, 5.1, 2.1]], K.steel, 2.6)); s += line([[15.2, 5.1, 2.1], [21.8, 5.1, 2.1]], K.steel, 3); for (let x = 15.8; x < 21.8; x += 1.1) s += line([[x, 5.1, 2.1], [x, 5.1, 1.6]], K.gold, 2.4);
    [15.1, 17.7, 20.3].forEach(x => { s += ground(x, 6.1, 1.9, 1.7) + box(x - .1, 6, 0, 2.1, 1.9, .12, K.pale) + box(x + .1, 6.2, .12, 1.6, 1.3, 1.1, K.blue, { trim: 1 }); for (let i = 0; i < 6; i++) s += box(x + .18 + i * .25, 7.5, .22, .13, .3, .8, K.navy); [.4, .9, 1.4].forEach(i => s += cyl(x + i, 6.7, 1.22, .13, .14, K.navy) + cyl(x + i, 6.7, 1.36, .09, .6, K.white, { bands: [.12, .28, .44], bw: 1.3 }) + sag([x + i, 6.7, 1.96], [x + i, 5.1, 2.1], 3)); });
    return s + rail([[14.6, 9.2, 0], [22.6, 9.2, 0], [22.6, 1.6, 0]], '#8FA0B5', .6); },
  // homes with rooftop solar
  front() { const home = (x, y, c, p) => { const d = 1.9, h = 1.15, r = .85, g = (u, v) => [x + .3 + u * 1.6, y + d + .16 - v * (d / 2 + .16), h - .1 + v * (r + .1)]; let s = house(x, y, c); if (p) { s += poly([g(0, .2), g(1, .2), g(1, .85), g(0, .85)], '#27508A', 'stroke="#EEF2F6" stroke-width="1"') + [.25, .5, .75].map(u => line([g(u, .2), g(u, .85)], '#A9C2DC', .6)).join(''); } return s; };
    let s = tower(19.9, 15, 2.2, 1.8, 2.5, K.white) + home(16.7, 15.2, K.blue, 1) + home(16.7, 18.1, K.navy, 1) + home(19.9, 18.1, K.blue, 1) + bush(19.3, 17.6) + bush(22.6, 17.6) + bush(19.4, 20.4);
    const r = [[15, 21.9], [22.8, 21.9]]; s += line(r, '#B9C4D1', 23) + line(r, '#D5DDE6', 20) + line(r, K.gold, 1.6, 'stroke-dasharray="7 6"'); return s + car(16.4, 21.1) + car(20, 21.1, K.blue); } };

/* ================= Energy ISVs: a software product, the systems behind it and the plant it runs on ================= */
const isvs = { alt: 'Isometric software site: a layered product platform in the middle, with a large dashboard screen, server and database systems, a live energy plant, and a tablet and phone showing the same product',
  // layered product platform
  mid() { let s = ground(9.2, 9.2, 5.6, 5.6) + box(9, 9, 0, 6, 6, .3, K.white, { trim: 1.4 }); const post = z => [[9.9, 9.9], [13.9, 9.9], [9.9, 13.9], [13.9, 13.9]].map(([x, y]) => cyl(x, y, z, .13, .75, K.gold)).join('');
    for (let i = 0; i < 8; i++) s += line([[9.4 + i * .74, 15, .12], [9.4 + i * .74, 15.5, .02]], K.gold, 2) + line([[15, 9.4 + i * .74, .12], [15.5, 9.4 + i * .74, .02]], K.gold, 2);
    s += box(9.5, 9.5, .3, 5, 5, .95, K.deep, { trim: 1.8, top: '#27406A' }) + onY(10.05, 14.5, 1.06, word('SCALEIQ', 101, 14)) + post(1.25) + box(9.5, 9.5, 2, 5, 5, .42, K.blue, { trim: 1.2, top: '#A9C2DC' }) + post(2.42) + box(9.5, 9.5, 3.17, 5, 5, .42, K.white, { trim: 1.8 });
    const C = [K.navy, K.gold, K.blue, K.blue, K.white, K.navy, K.gold, K.navy, K.blue], H = [1.5, .8, 1.1, .9, .55, .75, .6, .9, .5];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += box(9.9 + i * 1.5, 9.9 + j * 1.5, 3.59, 1.2, 1.2, H[j * 3 + i], C[j * 3 + i], { para: 1 }); return s; },
  // the product on a large screen, with keyboard
  left() { let s = ground(1.4, 16, 7.6, 1.4) + box(3.6, 15.5, 0, 3, 2, .16, K.steel) + box(4.6, 16, .16, 1, .4, 1, K.steel) + box(1.3, 16.1, .9, 7.8, .35, 4.7, K.navy, { trim: 1.6 }) + onY(1.52, 16.45, 5.4, ui(191, 112));
    s += ground(2, 19, 4.6, 1.6) + box(1.9, 19, 0, 4.9, 1.8, .22, K.white, { trim: 1 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) s += onZ(2.08 + i * .42, 19.14 + j * .4, .23, R(0, 0, 8.6, 8, j === 3 && i > 2 && i < 8 ? '#A9BDD3' : i === 10 && j === 1 ? K.gold : '#C3CDD9', 1));
    s += ground(7.4, 19.4, .8, 1.1) + box(7.4, 19.3, 0, .85, 1.25, .26, K.navy, { trim: 1 }); return s + ground(2, 21.5, 3, .8) + [0, 1, 2].map(i => box(2.1 + i * .06, 21.4, i * .16, 2.4, 1.1, .16, [K.blue, K.white, K.gold][i])).join(''); },
  // legacy systems: servers and databases
  back() { const db = (x, y, c) => { let s = ground(x - 1, y - 1, 2, 2); for (let i = 0; i < 3; i++) s += cyl(x, y, i * .62, 1, .52, c, { bands: [.26], bw: 1.2 }); return s; }; return racks(1.8, 1.8, 8) + racks(1.8, 4, 8, K.blue) + db(3, 7, K.white) + db(5.7, 7, K.blue) + db(8.3, 7, K.white); },
  // live operations
  right() { let s = ground(15, 1.9, 7, 3) + cyl(16, 2.7, 0, .78, .4, K.steel) + cyl(16, 2.7, .4, .6, 5.2, K.white, { dome: 1, decks: [1.4, 2.9, 4.4], bands: [.8, 2.2, 3.7] }) + cyl(18.3, 2.8, 0, .7, .4, K.steel) + cyl(18.3, 2.8, .4, .52, 3.7, K.blue, { dome: 1, decks: [1.5, 3], bands: [2.2] }) + pipe([[16, 3.1, 4.6], [17.3, 3.1, 4.6], [17.3, 3.1, 2.6], [18, 3.1, 2.6]], K.gold, 2.4);
    s += cyl(21.1, 3.1, 0, 1.3, 1.9, K.white, { bands: [.6, 1.3], bc: '#C2CBD6', lid: '#C9D3DF' });
    [5.3, 6.3].forEach((y, i) => { s += ground(15, y - .3, 4, .6) + [15.4, 18].map(x => box(x, y - .25, 0, .3, .5, .45, K.navy)).join('') + vessel(15, y, .74, 3.8, .36, i ? '#8FB0D2' : K.white); }); s += ground(20, 5.6, 2.2, 2) + box(19.9, 5.5, 0, 2.6, 2.2, 1.5, K.navy, { win: { rows: 2, lit: .4 }, trim: 1.4, para: 1 });
    s += pipe([[14.8, 8.1, .4], [22.6, 8.1, .4]], K.steel, 3) + pipe([[14.8, 8.6, .4], [22.6, 8.6, .4]], K.gold, 3);
    // sensors sending live readings
    [[16, 2.7, 6.2], [21.1, 3.1, 2.1], [21.2, 6.6, 1.6]].forEach(([x, y, z]) => { const [a, b] = P(x, y, z + .8); s += line([[x, y, z], [x, y, z + .8]], K.navy, 1.4) + dot(x, y, z + .8, 3, 3, K.gold) + [7, 12].map(r => `<path d="M${f(a - r * .7)},${f(b - r * .7)}A${r},${r} 0 0 1 ${f(a + r * .7)},${f(b - r * .7)}" fill="none" stroke="${K.gold}" stroke-width="1.5"/>`).join(''); }); return s; },
  // the same product on a tablet and a phone
  front() { let s = ground(16.6, 16.2, 5.6, 3.8) + box(16.4, 16, 0, 6, 4.2, .26, K.navy, { trim: 1.6, top: '#1A2F52' }) + onZ(16.65, 16.25, .27, ui(143, 96)); s += ground(16.4, 21, 3.6, 1.6) + box(16.3, 20.9, 0, 3.7, 1.8, .24, K.white, { trim: 1.4, top: '#1A2F52' }) + onZ(16.5, 21.05, .25, R(0, 0, 86, 39, '#0F2140', 2) + R(4, 4, 36, 31, '#27406A', 1.5) + `<path d="M8,27l8,-10l7,5l12,-13" fill="none" stroke="${K.gold}" stroke-width="2"/>` + R(46, 4, 34, 8, K.gold, 1.5) + R(46, 16, 34, 8, '#7FA0C4', 1.5) + R(46, 28, 22, 7, '#A9BDD3', 1.5));
    return s + ground(20.9, 21.2, .8, 1) + cyl(21.6, 21.8, 0, .46, .8, K.white, { bands: [.4], bw: 2.4, top: '#8A6C4A' }); } };

/* ================= Oil service companies: rig, pipe yard, pumping spread and service base ================= */
const service = { alt: 'Isometric oil service site: a land drilling rig, a pipe yard with a workshop, pump trucks connected to a wellhead, and a service base with a crane, connected to a ScaleIQ control center',
  // land drilling rig
  left() { let s = ground(1.4, 15, 7.6, 7); const z = 1.7; s += box(1.3, 14.9, 0, 2.2, 1.5, 1, K.white, { win: { rows: 1 }, trim: 1 }) + unit(4, 14.8, 2.4, 1.3, 1, K.blue) + unit(6.8, 14.8, 2.2, 1.3, 1, K.navy);
    // raised drill floor
    [[2.1, 17.2], [5.1, 17.2], [2.1, 20], [5.1, 20]].forEach(([x, y]) => s += box(x, y, 0, .35, .35, z, K.navy)); s += line([[2.1, 20.35, .1], [5.4, 20.35, z]], K.steel, 2.2) + line([[5.4, 20.35, .1], [2.1, 20.35, z]], K.steel, 2.2) + line([[5.45, 20.3, .1], [5.45, 17.2, z]], K.steel, 2.2) + cyl(3.8, 18.8, 0, .3, z, K.gold, { bands: [.5, 1], bc: K.navy });
    s += box(1.8, 16.9, z, 4, 3.8, .3, K.navy, { trim: 1.8, top: '#D3DAE3' }); const D = z + .3; s += rail([[1.8, 20.7, D], [1.8, 16.9, D], [5.8, 16.9, D]], '#8FA0B5') + box(2, 17.1, D, 1.2, 1.5, 1, K.white, { win: { rows: 1, lit: .6 }, trim: 1 }) + lattice(4, 18.8, D, 1.15, .32, 6, 9, K.navy) + box(3.6, 18.4, D + 6, .8, .8, .34, K.gold) + line([[4, 18.8, D + 6], [4, 18.8, D + .4]], K.steel, 1.2) + box(3.8, 18.6, D + 2.6, .44, .44, .6, K.gold) + line([[4, 18.8, D + 2.6], [4, 18.8, D]], K.steel, 2.6) + box(4.8, 19.4, D, .7, .9, .5, K.gold) + rail([[1.8, 20.7, D], [5.8, 20.7, D], [5.8, 16.9, D]], '#E3E8EE');
    // pipe ramp and rack
    s += poly([[5.8, 18.2, z + .2], [5.8, 19.2, z + .2], [8.6, 19.2, .3], [8.6, 18.2, .3]], '#A9BDD3', `stroke="${K.navy}" stroke-width="1"`) + line([[5.8, 18.5, z + .3], [8.6, 18.5, .4]], K.steel, 2.6) + line([[5.8, 18.9, z + .3], [8.6, 18.9, .4]], K.gold, 2.6);
    s += [6.4, 8.6].map(x => box(x, 20, 0, .16, 2, .34, K.navy)).join('') + [0, 1, 2, 3, 4, 5].map(i => pipe([[6.1, 20.2 + i * .32, .46], [9.2, 20.2 + i * .32, .46]], i % 3 === 2 ? K.gold : K.steel, 4.4)).join('');
    return s + unit(1.6, 21.6, 3.8, 1.1, .8, K.white); },
  // workshop and pipe yard
  back() { const w = 2.4; let s = ground(1.8, 1.8, 7.2, 2.8) + box(1.7, 1.7, 0, 7.4, 2.9, 1.5, K.white, { trim: 1 }); [0, 1, 2].forEach(i => { const x = 1.7 + i * 2.467, X = x + 2.467; s += poly([[x, 1.7, 1.5], [X, 1.7, 2.3], [X, 4.6, 2.3], [x, 4.6, 1.5]], face('#D7DFE8', '#AEBCCC'), 'stroke="#7C8EA5" stroke-width=".8"') + poly([[x, 4.6, 1.5], [X, 4.6, 1.5], [X, 4.6, 2.3]], K.navy) + poly([[X, 4.6, 1.5], [X, 1.7, 1.5], [X, 1.7, 2.3], [X, 4.6, 2.3]], GLASS, 'stroke="#4A6488" stroke-width=".6"') + poly([[x + .4, 4.6, 0], [x + 2, 4.6, 0], [x + 2, 4.6, 1.15], [x + .4, 4.6, 1.15]], i === 1 ? '#E9CB84' : K.navy) + [.3, .6, .9].map(z => line([[x + .4, 4.6, z], [x + 2, 4.6, z]], i === 1 ? '#C9A24A' : '#4A6488', .9)).join(''); });
    // stacked pipe
    [[1.8, K.steel], [5.6, '#8FB0D2']].forEach(([x, c]) => { s += ground(x, 5.8, 3, 2.2) + [x + .4, x + 2.6].map(a => box(a, 5.6, 0, .16, 2.5, .2, K.navy)).join(''); for (let k = 0; k < 4; k++) for (let i = 0; i < 6 - k; i++) { const y = 5.9 + i * .38 + k * .19, z = .38 + k * .3; s += pipe([[x, y, z], [x + w + .9, y, z]], c, 8.4) + dot(x + w + .95, y, z, 2.9, 3.4, K.navy) + (i + k === 2 ? line([[x + .3, y, z + .05], [x + .6, y, z + .05]], K.gold, 8) : ''); } }); return s; },
  // pumping spread around a wellhead
  right() { const pump = (x, y, c) => truck(x, y, 4.9, (a, b, z) => box(a + .2, b + .12, z, 1.1, .76, .7, K.steel) + box(a + 1.5, b + .12, z, 1, .76, .86, c, { trim: .9 }) + cyl(a + 2, b + .5, z + .86, .1, .5, K.steel) + box(a + 2.7, b + .16, z, .7, .68, .5, K.gold), K.navy); let s = '';
    [[15.5, 2.1], [17.2, 2.1], [18.9, 2.1], [20.6, 2.1]].forEach(([x, y], i) => { s += ground(x - .6, y - .6, 1.2, 1.2) + cyl(x, y, 0, .74, .3, K.navy) + cyl(x, y, .3, .66, 2.7, i % 2 ? K.blue : K.white, { dome: 1, bands: [.8, 1.8] }); });
    s += pump(14.6, 3.7, K.blue) + pump(14.6, 5.5, K.white) + pump(14.6, 7.3, K.blue);
    // manifold and wellhead
    s += pipe([[20.3, 3.9, .3], [20.3, 8.2, .3]], K.gold, 3.4) + [4.4, 6.2, 8].map(y => pipe([[19.6, y, .3], [20.3, y, .3]], K.steel, 2.8)).join('') + pipe([[20.3, 6.2, .3], [21.8, 6.2, .3], [21.8, 6.2, 1]], K.gold, 3.4);
    return s + ground(21.2, 5.6, 1.2, 1.2) + box(21.1, 5.5, 0, 1.5, 1.5, .16, K.pale) + cyl(21.8, 6.2, .16, .4, .3, K.steel) + cyl(21.8, 6.2, .46, .2, 1.9, K.navy, { bands: [.4, .9, 1.4] }) + pipe([[21.2, 6.2, 1.5], [22.4, 6.2, 1.5]], K.steel, 4) + pipe([[21.8, 5.6, 1], [21.8, 6.8, 1]], K.gold, 4) + cyl(21.8, 6.2, 2.36, .3, .12, K.gold); },
  // service base with a mobile crane
  front() { let s = ground(16.9, 16, 5.4, 2) + box(16.8, 15.9, 0, 5.6, 2, 1.5, K.navy, { win: { rows: 1, cw: .7, lit: .5 }, trim: 1.8, para: 1, top: '#E6EBF1' }) + box(17.4, 16.4, 1.5, .9, .9, .3, K.steel) + box(20.4, 16.4, 1.5, 1.4, .8, .24, K.blue);
    s += ground(16.4, 18.9, 2.4, 1.2) + unit(16.3, 18.8, 2.5, 1.1, .95, K.white) + unit(19.2, 18.8, 2.5, 1.1, .95, K.blue) + unit(19.5, 18.8, 2.5, 1.1, .85, K.gold, .95);
    s += truck(15.6, 21.2, 5.6, (x, y, z) => box(x + 1.2, y + .05, z, 1.5, .95, .7, K.gold, { win: { rows: 1, cw: .5, lit: 0, glass: '#1A2F52' } }) + line([[x + 1.5, y + .5, z + .7], [x + 5, y - 1.2, 4.2]], '#8A6C28', 5.4) + line([[x + 1.5, y + .5, z + .7], [x + 5, y - 1.2, 4.2]], K.gold, 4) + line([[x + 5, y - 1.2, 4.2], [x + 5, y - 1.2, 2.3]], K.navy, 1) + box(x + 4.8, y - 1.4, 2.1, .4, .4, .24, K.navy)); return s; } };

/* ================= Application Development & Management (service page): an application being assembled, with automation, modernisation, run support and field use around it ================= */
const ICON = {
  chart: (w, h, c) => `<polyline points="${[.7, .5, .6, .32, .42, .15].map((v, i) => f(w * (.1 + i * .16)) + ',' + f(h * (.12 + v * .8))).join(' ')}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>` + R(w * .1, h * .86, w * .8, 1.4, c),
  list: (w, h, c) => [.2, .45, .7].map(v => `<path d="M${f(w * .12)},${f(h * v + 2)}l2.4,2.6l4.4,-5" fill="none" stroke="${K.gold}" stroke-width="1.7"/>` + R(w * .4, h * v, w * .46, 3, c, 1)).join(''),
  gear: (w, h, c) => `<g transform="translate(${f(w / 2)} ${f(h / 2)})">${[0, 45, 90, 135].map(a => `<rect x="-2.2" y="-12" width="4.4" height="24" rx="1" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="8.6" fill="${c}"/><circle r="3.6" fill="${K.navy}"/></g>`,
  bars: (w, h, c) => [.4, .65, .5, .85].map((v, i) => R(w * (.14 + i * .19), h * (.88 - v * .7), w * .13, h * v * .7, i === 3 ? K.gold : c)).join(''),
  data: (w, h, c) => [.66, .44, .22].map(v => `<path d="M${f(w * .26)},${f(h * v)}v6a${f(w * .24)},4 0 0 0 ${f(w * .48)},0v-6Z" fill="${c}"/><ellipse cx="${f(w / 2)}" cy="${f(h * v)}" rx="${f(w * .24)}" ry="4" fill="${c}" stroke="${K.navy}" stroke-width="1"/>`).join(''),
  pin: (w, h, c) => `<path d="M${f(w / 2)},${f(h * .84)}c-5,-9 -10,-12 -10,-18a10,10 0 0 1 20,0c0,6 -5,9 -10,18Z" fill="${c}"/><circle cx="${f(w / 2)}" cy="${f(h * .84 - 18)}" r="3.8" fill="#fff"/>`,
  link: (w, h, c) => `<path d="M${f(w * .25)},${f(h * .7)}L${f(w * .5)},${f(h * .28)}L${f(w * .75)},${f(h * .7)}Z" fill="none" stroke="${c}" stroke-width="2"/>` + [[.25, .7], [.5, .28], [.75, .7]].map(([a, b]) => `<circle cx="${f(w * a)}" cy="${f(h * b)}" r="4.2" fill="${c}"/>`).join('') };
const tile = (x, y, z, w, h, c, i, ic) => box(x, y, z, w, .38, h, c) + onY(x, y + .38, z + h, ICON[i](w * 26, h * 26, ic));
const anim = (tag, o) => calm ? '' : `<${tag} repeatCount="indefinite" ${o}/>`;
const apps = { alt: 'Isometric software site: an application window being assembled from modules, with a robot arm and conveyor, old computer cabinets moving to new ones, a round-the-clock operations room, and a field team using a mobile app',
  // the application, with its last module sliding into place
  mid() { const y = 11.3, slot = (x, z, w, h) => onY(x, y, z + h, `<rect x=".8" y=".8" width="${f(w * 26 - 1.6)}" height="${f(h * 26 - 1.6)}" fill="#0A1730" stroke="${K.gold}" stroke-width="1.2" stroke-dasharray="4 3"/>`);
    let s = ground(9, 9, 6, 6) + box(8.8, 8.8, 0, 6.4, 6.4, .3, K.white, { trim: 1.4 }) + box(10, 9.2, .3, 4.3, 1.6, 3.4, K.blue, { win: { rows: 4, cw: .42, lit: .3 } }) + box(9.2, 10.8, .3, 5.7, .5, 5.9, K.deep, { trim: 2 });
    s += onY(9.2, y, 6.2, R(3, 3, 142, 17, '#27406A', 2) + [10, 18, 26].map((a, i) => `<circle cx="${a}" cy="11.5" r="2.5" fill="${i ? '#A9BDD3' : K.gold}"/>`).join('') + R(36, 7, 102, 9, '#0F2140', 4) + `<g transform="translate(42 8.8)">${word('SCALEIQ', 34, 5.4)}</g>`);
    s += tile(9.42, y, 3.78, 3.3, 1.5, K.white, 'chart', K.blue) + tile(12.9, y, 3.78, 1.78, 1.5, K.blue, 'gear', K.white) + tile(9.42, y, 2.1, 1.65, 1.5, K.blue, 'data', K.white) + slot(11.25, 2.1, 1.65, 1.5) + tile(13.03, y, 2.1, 1.65, 1.5, K.white, 'list', '#7F97B5') + tile(9.42, y, .46, 1.65, 1.46, K.white, 'pin', K.blue) + tile(11.25, y, .46, 3.43, 1.46, K.navy, 'bars', '#A9C2DC');
    s += line([[9.2, 13.3, .31], [14.9, 13.3, .31]], K.gold, 1.4);
    const [a, b] = P(0, 1.7);
    return [s, `<g>${tile(11.25, y, 2.1, 1.65, 1.5, K.gold, 'link', K.navy)}${anim('animateTransform', `attributeName="transform" type="translate" dur="8s" calcMode="spline" keyTimes="0;.12;.34;.86;1" keySplines="0 0 1 1;.77 0 .18 1;0 0 1 1;.77 0 .18 1" values="${f(a)},${f(b)};${f(a)},${f(b)};0,0;0,0;${f(a)},${f(b)}"`)}</g>`]; },
  // process automation: a robot arm fits a gold part to each module on the line
  left() { const D = '4s', S = 1.75, B = .95, Y = 18.2, n = 4, at0 = i => 1.9 + i * S, sx = at0(2); let s = ground(1.4, 17.8, 7.8, 1.8);
    [2, 4.6, 7.2].forEach(x => s += box(x, Y + .1, 0, .3, 1.4, .7, K.navy)); s += box(1.2, Y, .62, 8.2, 1.6, .3, K.steel, { trim: 1.6, top: '#33496B' }); for (let x = 1.6; x < 9.3; x += .42) s += line([[x, Y + .06, .93], [x, Y + 1.54, .93]], '#54698B', .9);
    s += box(1, Y - .25, 0, 1.7, 2.1, 2.3, K.navy, { trim: 1.6, para: 1 }) + onX(2.7, Y + 1.6, 1.95, R(0, 0, 42, 27, '#0A1730'));
    // arm base and the control cabinet
    s += ground(4.4, 15, 1.8, 1.8) + cyl(5.6, 16, 0, .85, .25, K.steel) + cyl(5.6, 16, .25, .62, .9, K.navy, { bands: [.2, .7] }) + unit(1.6, 15, 1.6, 1.1, 1.5, K.white) + onY(1.8, 16.11, 1.3, R(0, 0, 30, 15, '#0F2140', 1) + `<path d="M3,11l7,-6l6,4l10,-6" fill="none" stroke="${K.gold}" stroke-width="1.6"/>`);
    const cap = (x, y, z) => box(x, y, z, .7, .7, .26, K.gold), cubes = [];
    for (let i = 0; i < n; i++) { const x = at0(i), on = i > 1; cubes.push(box(x - .5, Y + .3, B, 1, 1, .72, K.white) + onY(x - .5, Y + 1.3, B + .72, ICON.bars(26, 19, K.blue)) + (on ? cap(x - .35, Y + .45, B + .72) : i === 1 ? `<g opacity="0">${cap(x - .35, Y + .45, B + .72)}${anim('animate', `attributeName="opacity" dur="${D}" calcMode="discrete" keyTimes="0;.72" values="0;1"`)}</g>` : '')); }
    const [dx, dy] = P(S, 0);
    const clip = [[2.7, Y + 1.6, B - .1], [8.8, Y + 1.6, B - .1], [8.8, Y, B - .1], [8.8, Y, B + 1.3], [2.7, Y, B + 1.3], [2.7, Y + 1.6, B + 1.3]];
    let live = `<clipPath id="og-belt"><polygon points="${pt(clip)}"/></clipPath><g clip-path="url(#og-belt)"><g>${cubes.join('')}${anim('animateTransform', `attributeName="transform" type="translate" dur="${D}" calcMode="spline" keyTimes="0;.42;1" keySplines=".65 0 .35 1;0 0 1 1" values="0,0;${f(dx)},${f(dy)};${f(dx)},${f(dy)}"`)}</g></g>`;
    live += box(7.9, Y - .25, 0, 1.6, 2.1, 2.3, K.white, { trim: 1.6, para: 1 }) + onY(8.1, Y + 1.86, 2, ICON.gear(31, 36, K.blue));
    // the arm: up while the line moves, down to fit the part
    const hi = 1.25, joint = d => { const w = [sx, Y + .8, B + 1.5 + (1 - d) * hi]; return { e: [5.55, 16.2 + d * .5, 4.5 - d * .55], w, t: [w[0], w[1], w[2] - .45] }; }, U0 = joint(0), D0 = joint(1), sh0 = [5.6, 16, 1.2];
    const path = a => 'M' + a.map(q => P(...q).map(f).join()).join('L'), T = `dur="${D}" calcMode="spline" keyTimes="0;.46;.7;.76;1" keySplines="0 0 1 1;.65 0 .35 1;0 0 1 1;.65 0 .35 1"`;
    const seg = (g, c, w) => `<path d="${path(g(U0))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${anim('animate', `attributeName="d" ${T} values="${[U0, U0, D0, D0, U0].map(j => path(g(j))).join(';')}"`)}</path>`;
    const pin = (g, r) => { const u = P(...g(U0)), d = P(...g(D0)); return `<g><circle cx="${f(u[0])}" cy="${f(u[1])}" r="${r}" fill="${K.navy}" stroke="${K.gold}" stroke-width="1.8"/>${anim('animateTransform', `attributeName="transform" type="translate" ${T} values="0,0;0,0;${f(d[0] - u[0])},${f(d[1] - u[1])};${f(d[0] - u[0])},${f(d[1] - u[1])};0,0"`)}</g>`; };
    const drop = P(0, 0, -hi), hold = `<g>${cap(sx - .35, Y + .45, U0.t[2] - .33)}${anim('animateTransform', `attributeName="transform" type="translate" ${T} values="0,0;0,0;0,${f(drop[1])};0,${f(drop[1])};0,0"`)}${anim('animate', `attributeName="opacity" dur="${D}" calcMode="discrete" keyTimes="0;.74;.98" values="1;0;1"`)}</g>`;
    live += hold + seg(j => [sh0, j.e], '#7C8DA3', 14) + seg(j => [sh0, j.e], K.white, 12) + seg(j => [j.e, j.w], '#7C8DA3', 11) + seg(j => [j.e, j.w], K.white, 9) + seg(j => [j.w, j.t], K.navy, 7) + pin(j => j.e, 6.5) + pin(j => j.w, 5) + dot(...sh0, 7.5, 7.5, K.navy, `stroke="${K.gold}" stroke-width="1.8"`);
    return [s + [0, 1, 2].map(i => box(2 + i * 1.5, 21.2, 0, 1.2, 1.1, .7, [K.blue, K.white, K.navy][i], { trim: .8 })).join(''), live]; },
  // modernisation: old tape cabinets hand over to new systems
  back() { const old = '#C3C7CC', reel = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="7.6" fill="#6C7788"/><circle cx="${cx}" cy="${cy}" r="5.4" fill="#E3E6EA"/><circle cx="${cx}" cy="${cy}" r="1.9" fill="#6C7788"/>`; let s = ground(1.7, 1.7, 7, 1.4);
    for (let i = 0; i < 5; i++) { const x = 1.6 + i * 1.48; s += box(x, 1.6, 0, 1.4, 1.3, 2.7, old) + onY(x, 2.9, 2.7, R(3, 4, 30.4, 41, '#8D97A5', 1.5) + reel(11, 14) + reel(25, 14) + R(8, 27, 20, 12, '#4B586B', 1) + [0, 1, 2, 3].map(k => R(5 + k * 7, 51, 5, 3, '#8D97A5')).join('')); }
    [2.8, 5.2].forEach(x => { const a = [[x, 2.9, .06], [x, 5.1, .06]]; s += line(a, '#B99442', 4) + line(a, K.gold, 2.6) + line(a, '#FFF6DC', 3, 'class="og-pulse" pathLength="1" stroke-dasharray=".14 .86"'); });
    s += ground(1.6, 5.2, 5.2, 2.4) + box(1.4, 5, 0, 5.3, 2.8, .22, K.white, { trim: 1.4 });
    for (let i = 0; i < 2; i++) { const x = 1.7 + i * 2.45; s += box(x, 5.3, .22, 2.2, 2, 2, i === 1 ? K.blue : K.navy, { trim: 1.8, para: 1 }) + onY(x, 7.3, 2.22, R(5, 6, 47, 40, '#0F2140', 2.5) + [0, 1, 2, 3].map(k => R(10, 12 + k * 8.4, 26 - k % 2 * 7, 3, '#7FA0C4', 1.5) + `<circle cx="46" cy="${f(13.5 + k * 8.4)}" r="1.9" fill="${K.gold}"/>`).join('')); }
    return s; },
  // run engineering: the operations room, open so you can see in
  right() { let s = ground(14.8, 1.8, 7.6, 7.2) + box(14.5, 1.5, 0, 8.2, 7.8, .2, K.white, { trim: 1.4, top: '#E6EBF1' }) + box(14.5, 1.5, .2, .24, 7.6, 3.5, K.navy, { top: '#DDE4EC' }) + box(14.5, 1.5, .2, 8, .24, 3.5, K.navy, { top: '#DDE4EC' }) + line([[14.74, 9.1, 3.7], [14.74, 1.74, 3.7], [22.5, 1.74, 3.7]], K.gold, 1.6);
    // screens along the back wall
    const scr = (x, w, g) => onY(x, 1.75, 3.4, R(0, 0, w, 58, '#0A1730', 1.5) + g);
    s += scr(15.1, 44, ICON.bars(44, 52, '#7FA0C4')) + scr(17, 88, R(4, 4, 80, 50, '#1A2F52', 1) + `<path d="M8,32h12l4,-9l6,20l6,-27l5,20l4,-4h34" fill="none" stroke="${K.gold}" stroke-width="2.2" stroke-linejoin="round"/>` + [12, 28, 44].map((x, i) => R(x, 46, 11, 3, i ? '#7FA0C4' : K.gold, 1)).join('')) + scr(20.6, 44, ICON.list(44, 52, '#A9BDD3'));
    // round-the-clock dial on the side wall
    s += onX(14.75, 5.6, 3.2, R(0, 0, 86, 50, '#0A1730', 1.5) + R(4, 4, 78, 42, '#1A2F52', 1) + [0, 1, 2].map(i => R(9, 10 + i * 11, 44 - i * 9, 5, i ? '#7FA0C4' : K.gold, 1) + `<circle cx="72" cy="${12.5 + i * 11}" r="3" fill="${i === 1 ? K.gold : '#A9C2DC'}"/>`).join('')) + onX(14.75, 8.3, 3.2, `<g transform="translate(26 25)"><circle r="20" fill="#F4F6F9" stroke="${K.gold}" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0,-16.5V-13.5" stroke="#1A2F52" stroke-width="1.6" transform="rotate(${i * 30})"/>`).join('')}<path d="M0,0L7,5" stroke="#1A2F52" stroke-width="2.6" stroke-linecap="round"/><g><path d="M0,0V-13" stroke="#1A2F52" stroke-width="2" stroke-linecap="round"/>${anim('animateTransform', 'attributeName="transform" type="rotate" from="0" to="360" dur="60s"')}</g></g>`);
    const desk = (x, y) => box(x, y, .2, 2, .95, .62, K.white, { top: '#F7F9FB', trim: .8 }) + [.12, 1.06].map(i => box(x + i, y + .2, .86, .82, .1, .62, K.navy) + onY(x + i + .05, y + .31, 1.43, R(0, 0, 18.6, 13, '#27508A', .8) + `<path d="M2,9l4,-4l4,2l6,-5" fill="none" stroke="#E9CB84" stroke-width="1.2"/>`)).join('') + box(x + .68, y + 1.25, .5, .62, .55, .12, K.blue) + line([[x + 1, y + 1.5, .2], [x + 1, y + 1.5, .5]], K.steel, 2.4) + box(x + .68, y + 1.72, .62, .62, .1, .55, K.blue);
    [3.6, 6.4].forEach(y => [15.4, 17.75, 20.1].forEach(x => s += desk(x, y))); return s; },
  // enterprise mobility: the field team's app, beside the equipment it reports on
  front() { let s = ground(18, 15.4, 4.4, 3.4) + box(17.8, 15.2, 0, 4.8, 3.9, .16, K.pale, { trim: .8 }) + cyl(19.2, 16.5, .16, .98, 2.5, K.white, { bands: [.7, 1.7], lid: '#C9D3DF' }) + cyl(21.5, 16.4, .16, .7, 1.9, K.blue, { bands: [.6, 1.3], dome: 1 });
    s += pipe([[19.2, 17.5, .55], [19.2, 18.5, .55], [21.5, 18.5, .55], [21.5, 17.1, .55]], K.gold, 3.6) + box(20, 18.1, .16, .9, .7, .8, K.navy, { trim: .9 });
    // the phone, with a job list
    s += ground(14.9, 17, 2.4, 1) + box(14.8, 16.7, 0, 2.6, 1.2, .2, K.steel, { trim: 1 }) + box(15, 17, .2, 2.2, .34, 4, K.deep, { trim: 2 }) + onY(15, 17.34, 4.2, R(3.4, 5, 50.4, 93, '#F4F6F9', 3) + R(20, 7.4, 17, 2.4, '#1A2F52', 1.2) + R(7, 13, 43, 24, '#1A2F52', 2) + `<path d="M11,30l8,-7l7,4l9,-9l10,4" fill="none" stroke="${K.gold}" stroke-width="2"/>` + [42, 54, 66].map((y, i) => R(7, y, 43, 9.6, '#DDE5EE', 1.5) + `<circle cx="13" cy="${y + 4.8}" r="3" fill="${i < 2 ? K.gold : '#A9BDD3'}"/>` + R(19, y + 3.4, 24 - i * 4, 2.8, '#7F97B5', 1)).join('') + R(12, 82, 33, 10, K.gold, 5));
    // live signal from the equipment to the phone
    const c = P(21.5, 16.4, 3.5), arcs = [8, 14].map(r => `<path d="M${f(c[0] - r * .7)},${f(c[1] - r * .7)}A${r},${r} 0 0 1 ${f(c[0] + r * .7)},${f(c[1] - r * .7)}" fill="none" stroke="${K.gold}" stroke-width="1.8"/>`).join(''); s += line([[21.5, 16.4, 2.5], [21.5, 16.4, 3.5]], K.navy, 1.6) + dot(21.5, 16.4, 3.5, 3, 3, K.gold);
    return [s + van(17.4, 20.9) + box(15, 20.9, 0, 1, .8, .6, K.navy, { trim: .9 }) + box(15.1, 21, .6, .7, .6, .4, K.gold), `<g>${arcs}${anim('animate', 'attributeName="opacity" dur="4s" values="1;.25;1"')}</g>`]; } };
const SITES = { gccs, energy, renewables, 'energy-isvs': isvs, 'oil-service': service, 'application-development-management': apps };
window.INDHERO = { kit: { onY, onX, onZ, ui, R, turbine, solar, racks, unit, bush, join, truck, sag, word, tower, anim, ICON, tile }, sites: SITES, html: k => SITES[k] ? `<div class="og-fig">${site(SITES[k])}</div>` : '' };
})();
