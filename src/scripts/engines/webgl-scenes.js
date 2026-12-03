
/* ================== SXGL: About ScaleIQ — one continuous, scroll-controlled 3D structure (WebGL2) ==================
   One structure of metallic beams, joints and faceted navy crystals. Every element has a position in four
   layouts — L0 scattered, L1 engineering lattice (About), L2 core + six independent components (Investors),
   L3 connected technical network (Partners) — and scroll progress blends between them with an angular sweep.
   Rotation, tilt, stretch and camera all follow scroll. Nothing moves on its own. */
const SXGL = (() => {
const PHI = (1 + Math.sqrt(5)) / 2;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], len = a => Math.hypot(a[0], a[1], a[2]);
const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pw = (x, pts) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * sm(clamp((x - a) / (b - a))); } return pts[pts.length - 1][1]; };

/* ---------- polyhedra ---------- */
const ICO = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map(nrm);
const DOD = (() => { const a = 1 / PHI, v = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z]);
  for (const s of [-1, 1]) for (const t of [-1, 1]) { v.push([0, s * a, t * PHI]); v.push([s * a, t * PHI, 0]); v.push([s * PHI, 0, t * a]); } return v.map(nrm); })();
const OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const edgesOf = vs => { let md = 1e9; for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) md = Math.min(md, len(sub(vs[i], vs[j])));
  const E = []; for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) if (len(sub(vs[i], vs[j])) < md * 1.05) E.push([i, j]); return E; };
const E_ICO = edgesOf(ICO), E_DOD = edgesOf(DOD), E_OCT = edgesOf(OCT);
const SIL = [.74, .52, .2], GOLD = [.92, .80, .56];   // champagne-gold beams; pale champagne links (capital, AI)
const frame = (B, verts, edges, r, c, th, col = SIL) => edges.forEach(([i, j]) => B.push({ a: add(c, mul(verts[i], r)), b: add(c, mul(verts[j], r)), t: th, c: col }));

/* ---------- the four layouts ---------- */
function layouts() {
  const L1 = { B: [], N: [] }, L2 = { B: [], N: [] }, L3 = { B: [], N: [] };
  // L1 — About: a two-shell engineering lattice around the faceted core
  const I = ICO.map(v => mul(v, 2.6)), D = DOD.map(v => mul(v, 3.55));
  frame(L1.B, ICO, E_ICO, 2.6, [0, 0, 0], .06);
  frame(L1.B, DOD, E_DOD, 3.55, [0, 0, 0], .045);
  D.forEach(d => I.map((v, k) => [len(sub(v, d)), k]).sort((x, y) => x[0] - y[0]).slice(0, 3).forEach(([, k]) => L1.B.push({ a: d, b: I[k], t: .028, c: SIL })));
  frame(L1.B, OCT, E_OCT, 1.95, [0, 0, 0], .04);
  I.forEach(p => L1.N.push({ p, s: .13 })); D.slice(0, 18).forEach(p => L1.N.push({ p, s: .085 }));
  // L2 — Investors: ScaleIQ core + six independent components, gold capital links
  const S2 = [...Array(6)].map((_, j) => { const a = j * Math.PI / 3 + .3; return [3.3 * Math.cos(a), .7 * Math.sin(2 * a + .4), 3.3 * Math.sin(a)]; });
  frame(L2.B, ICO, E_ICO, 1.2, [0, 0, 0], .042);
  S2.forEach(s => frame(L2.B, OCT, E_OCT, .78, s, .032));
  S2.forEach((s, j) => L2.B.push({ a: s, b: S2[(j + 1) % 6], t: .026, c: SIL }));
  S2.forEach(s => { const d = nrm(s); L2.B.push({ a: mul(d, 1.2), b: sub(s, mul(d, .78)), t: .055, c: GOLD }); });
  ICO.forEach(v => L2.N.push({ p: mul(v, 1.2), s: .085 })); S2.forEach(s => L2.N.push({ p: mul(s, .55), s: .11 }));
  for (let k = 0; k < 12; k++) L2.N.push({ p: [0, 0, 0], s: 0 });
  // L3 — Partners: connected technical network (inner ring, raised software layer, capabilities, operators)
  const Ii = [...Array(12)].map((_, k) => { const a = k * Math.PI / 6; return [2.45 * Math.cos(a), -.25, 2.45 * Math.sin(a)]; });
  const Ui = [...Array(12)].map((_, k) => { const a = k * Math.PI / 6 + Math.PI / 12; return [2.45 * Math.cos(a), 1.55, 2.45 * Math.sin(a)]; });
  const S3 = [...Array(6)].map((_, j) => { const a = j * Math.PI / 3 + Math.PI / 6; return [4.4 * Math.cos(a), .3, 4.4 * Math.sin(a)]; });
  const O3 = [...Array(6)].map((_, j) => { const a = j * Math.PI / 3 + Math.PI / 6; return [6.1 * Math.cos(a), -.95, 6.1 * Math.sin(a)]; });
  for (let k = 0; k < 12; k++) {
    L3.B.push({ a: Ii[k], b: Ii[(k + 1) % 12], t: .034, c: SIL }); L3.B.push({ a: Ui[k], b: Ui[(k + 1) % 12], t: .034, c: SIL });
    L3.B.push({ a: Ii[k], b: Ui[k], t: .026, c: SIL });
    L3.B.push({ a: mul(nrm(Ii[k]), .75), b: Ii[k], t: k % 2 ? .028 : .045, c: k % 2 ? SIL : GOLD });
  }
  S3.forEach((s, j) => { L3.B.push({ a: Ii[2 * j], b: s, t: .028, c: SIL }); L3.B.push({ a: Ii[(2 * j + 1) % 12], b: s, t: .028, c: SIL });
    L3.B.push({ a: s, b: S3[(j + 1) % 6], t: .026, c: SIL }); L3.B.push({ a: s, b: O3[j], t: .034, c: SIL }); frame(L3.B, OCT, E_OCT, .55, s, .024); });
  Ii.forEach(p => L3.N.push({ p, s: .09 })); Ui.forEach(p => L3.N.push({ p, s: .075 })); O3.forEach(p => L3.N.push({ p, s: .17 }));
  // equalise counts, pair by azimuth so every beam travels locally
  const M = Math.max(L1.B.length, L2.B.length, L3.B.length), R = rng(7);
  const key = b => { const m = mul(add(b.a, b.b), .5); return Math.atan2(m[2], m[0]) + m[1] * .02; };
  [L1, L2, L3].forEach(L => { const pts = L.B.flatMap(b => [b.a, b.b]);
    while (L.B.length < M) { const p = pts[Math.floor(R() * pts.length)]; L.B.push({ a: p, b: p, t: 0, c: SIL }); }
    L.B.sort((x, y) => key(x) - key(y)); });
  // L0 — scattered parts that assemble into L1
  const L0 = { B: L1.B.map(b => { const m = mul(add(b.a, b.b), .5), d = mul(sub(b.b, b.a), .18), o = add(mul(m, 1.7 + R() * 1.1), [(R() - .5) * 2.4, (R() - .5) * 2.4, (R() - .5) * 2.4]);
    return { a: sub(o, d), b: add(o, d), t: b.t * .6, c: SIL }; }), N: L1.N.map(n => ({ p: mul(n.p, 2.6), s: 0 })) };
  return { L: [L0, L1, L2, L3], M, NN: L1.N.length,
    S: [[...Array(6)].map(() => [0, 0, 0]), [...Array(6)].map(() => [0, 0, 0]), S2, S3], CORE: [.22, 1, .55, .42], SATS: [0, 0, .78, .55] };
}

/* ---------- meshes (flat-shaded, non-indexed) ---------- */
function tri(out, a, b, c) { const n = nrm(cross(sub(b, a), sub(c, a))); out.push(...a, ...n, ...b, ...n, ...c, ...n); }
function hull(verts) { // convex hull faces for small vertex sets (brute force, fine for <=20 verts)
  const out = []; const c = verts.reduce((s, v) => add(s, v), [0, 0, 0]).map(x => x / verts.length);
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) for (let k = j + 1; k < verts.length; k++) {
    let n = cross(sub(verts[j], verts[i]), sub(verts[k], verts[i])); if (len(n) < 1e-6) continue; n = nrm(n);
    let pos = 0, neg = 0; for (let m = 0; m < verts.length; m++) { const d = dot(n, sub(verts[m], verts[i])); if (d > 1e-5) pos++; else if (d < -1e-5) neg++; }
    if (pos && neg) continue; let [a, b, cc] = [verts[i], verts[j], verts[k]]; if (dot(n, sub(a, c)) < 0) [b, cc] = [cc, b]; tri(out, a, b, cc); }
  return new Float32Array(out);
}
function prism(n, r, h0, h1) { const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
  const p = [r * Math.cos(a), r * Math.sin(a)], q = [r * Math.cos(b), r * Math.sin(b)];
  tri(out, [p[0], p[1], h0], [q[0], q[1], h0], [q[0], q[1], h1]); tri(out, [p[0], p[1], h0], [q[0], q[1], h1], [p[0], p[1], h1]);
  tri(out, [0, 0, h1], [p[0], p[1], h1], [q[0], q[1], h1]); tri(out, [0, 0, h0], [q[0], q[1], h0], [p[0], p[1], h0]); } return new Float32Array(out); }
const BOX = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(v => mul(v, .62));
const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => mul(nrm(v), 1.05));
const HEXP = [...Array(12)].map((_, i) => { const a = (i % 6) / 6 * Math.PI * 2; return [.72 * Math.cos(a), i < 6 ? -.55 : .55, .72 * Math.sin(a)]; });
const OCTL = OCT.map(v => [v[0] * .8, v[1] * 1.25, v[2] * .8]);

/* ---------- shaders ---------- */
const VS = `#version 300 es
in vec3 aPos; in vec3 aNrm; in vec3 iA; in vec3 iB; in float iT; in vec3 iC;
uniform mat4 uVP; uniform mat4 uM; uniform mat3 uR; uniform int uMode; uniform float uShift;
out vec3 vW; out vec3 vN; out vec3 vC;
void main(){
  vec3 p; vec3 n;
  if (uMode == 0) { vec3 d = iB - iA; float L = length(d); vec3 f = L > 1e-5 ? d / L : vec3(0., 1., 0.);
    vec3 up = abs(f.y) < .98 ? vec3(0., 1., 0.) : vec3(1., 0., 0.); vec3 r = normalize(cross(up, f)); vec3 u = cross(f, r);
    float th = L > 1e-4 ? iT * .7 : 0.;   // rev 4: beams 30% thinner
    p = iA + r * aPos.x * th + u * aPos.y * th + f * aPos.z * L; n = r * aNrm.x + u * aNrm.y + f * aNrm.z; }
  else { p = iA + uR * (aPos * iT); n = uR * aNrm; }
  vec4 w = uM * vec4(p, 1.); vW = w.xyz; vN = mat3(uM) * n; vC = iC;
  gl_Position = uVP * w; gl_Position.x += uShift * gl_Position.w;
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vN; in vec3 vC; out vec4 o;
uniform vec3 uEye; uniform float uMetal; uniform vec3 uEmit; uniform vec2 uFog; uniform float uLight; uniform vec3 uFogCol; uniform vec3 uWarm; uniform float uDiff;
const vec3 NAVY = vec3(.0030, .0089, .0194), NAVY3 = vec3(.0080, .0290, .0710), GOLDL = vec3(.686, .445, .102);
vec3 env(vec3 r){
  if (uLight > .5) {   // white studio: navy floor below, soft white above, bright strips
    vec3 c = mix(NAVY3 * 2.2, vec3(.92), smoothstep(-.35, .45, r.y));
    c += vec3(1.) * 1.4 * smoothstep(.9, .985, dot(r, normalize(vec3(-.35, 1., .45))));
    c += vec3(1.) * .8 * smoothstep(.94, .99, dot(r, normalize(vec3(1., .12, .4))));
    c *= 1. - .55 * (1. - smoothstep(0., .07, abs(r.y - .12)));     // dark horizon band for crisp edges
    vec2 h = normalize(r.xz + 1e-4);                                  // vertical studio panels: metal stripes on round equipment
    c = mix(c, NAVY3 * 3.2, .75 * smoothstep(.9, .975, dot(h, normalize(vec2(-.8, .6)))));
    c = mix(c, NAVY3 * 2.4, .6 * smoothstep(.93, .985, dot(h, normalize(vec2(.9, .45)))));
    c += vec3(1.) * .9 * smoothstep(.95, .992, dot(h, normalize(vec2(.15, 1.))));
    return c;
  }
  vec3 c = mix(NAVY * 1.6, NAVY3 * 1.9, smoothstep(-.7, .9, r.y));
  c += vec3(1.) * 2.6 * smoothstep(.86, .975, dot(r, normalize(vec3(-.35, 1., .45))));          // overhead softbox
  c += vec3(1.) * 1.5 * smoothstep(.935, .99, dot(r, normalize(vec3(1., .12, .4))));             // side strip
  c += vec3(1.) * .9 * (1. - smoothstep(0., .05, abs(r.y - .32))) * smoothstep(-.1, .7, r.z);    // horizon strip
  c += GOLDL * .75 * smoothstep(.975, .997, dot(r, normalize(vec3(-1., -.25, .55))));            // warm kicker
  return c;
}
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(uEye - vW); if (dot(N, V) < 0.) N = -N;
  vec3 R = reflect(-V, N); float fr = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 spec = mix(env(R), env(normalize(R + N * .35)), .35);         // brushed: a little blur in the reflection
  vec3 dif = (vec3(.006, .012, .024) + env(N) * .25) * uDiff;                 // bronze shading in the shadow side
  vec3 warm = uWarm;                                                    // gold theme: warm reflections; navy theme: neutral
  vec3 c = mix(dif * vC, spec * vC * warm, uMetal) + spec * fr * .22 + uEmit + vC * .035;
  float k = pow(max(dot(R, normalize(vec3(-.4, .85, .5))), 0.), 120.); c += vec3(k * .9);   // small white highlight
  c = aces(c * 1.05);
  float fd = smoothstep(uFog.x, uFog.y, distance(vW, uEye)); c = mix(c, uFogCol, fd);
  o = vec4(pow(c, vec3(1. / 2.2)), 1.);
}`;

/* ---------- matrices ---------- */
const persp = (fy, as, n, f) => { const t = 1 / Math.tan(fy / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
const look = (e, c, u) => { const z = nrm(sub(e, c)), x = nrm(cross(u, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; };
const mm = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const rot3 = (ax, ay, az) => { const [cx, sx, cy, sy, cz, sz] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay), Math.cos(az), Math.sin(az)];
  // R = Ry * Rx * Rz, column-major
  const Rx = [1, 0, 0, 0, cx, sx, 0, -sx, cx], Ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy], Rz = [cz, sz, 0, -sz, cz, 0, 0, 0, 1];
  const m3 = (a, b) => { const o = new Array(9).fill(0); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o[c * 3 + r] += a[k * 3 + r] * b[c * 3 + k]; return o; };
  return m3(Ry, m3(Rx, Rz)); };

/* ---------- renderer ---------- */
const THEMES = {
  gold: { light: 0, beam: SIL, link: GOLD, node: [.86, .70, .40], core: [.40, .24, .08], sat: [.34, .20, .07], warm: [1, .86, .62], fog: [.0030, .0089, .0194], metal: [.92, .86], clear: [10 / 255, 23 / 255, 38 / 255, 1] },
  navy: { light: 1, beam: [.03, .075, .15], link: [.003, .009, .019], node: [.55, .62, .72], core: [.005, .016, .037], sat: [.008, .029, .071], warm: [1, 1, 1], fog: [1, 1, 1], metal: [.8, .78], clear: [0, 0, 0, 0] } };
function create(canvas, opts = {}) {
  const TH = THEMES[opts.theme] || THEMES.gold;
  const THIN = opts.thin || 1, JOINT = opts.joint || 1;   // line weight: beams and corner joints scale; positions do not
  let gl = null;
  try { gl = canvas.getContext('webgl2', { antialias: true, alpha: !!TH.light, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const A = n => gl.getAttribLocation(pr, n), U = n => gl.getUniformLocation(pr, n);
  const at = { aPos: A('aPos'), aNrm: A('aNrm'), iA: A('iA'), iB: A('iB'), iT: A('iT'), iC: A('iC') };
  const un = { uVP: U('uVP'), uM: U('uM'), uR: U('uR'), uMode: U('uMode'), uShift: U('uShift'), uEye: U('uEye'), uMetal: U('uMetal'), uEmit: U('uEmit'), uFog: U('uFog'), uLight: U('uLight'), uFogCol: U('uFogCol'), uWarm: U('uWarm'), uDiff: U('uDiff') };
  const geo = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, n: data.length / 6 }; };
  const G = { beam: geo(prism(6, .5, 0, 1)), node: geo(hull(OCT)), core: geo(hull(ICO)), sats: [geo(hull(OCTL)), geo(hull(BOX)), geo(hull(TET)), geo(hull(HEXP)), geo(hull(ICO.map(v => mul(v, .8)))), geo(hull(DOD.map(v => mul(v, .78))))] };
  const LY = layouts(), M = LY.M, NN = LY.NN, STR = 10;
  const ib = gl.createBuffer(), inst = new Float32Array((M + NN + 7) * STR);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.clearColor(...TH.clear);
  const bindGeo = g => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.enableVertexAttribArray(at.aPos); gl.vertexAttribPointer(at.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(at.aPos, 0);
    gl.enableVertexAttribArray(at.aNrm); gl.vertexAttribPointer(at.aNrm, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(at.aNrm, 0); };
  const bindInst = off => { gl.bindBuffer(gl.ARRAY_BUFFER, ib); const s = STR * 4, o = off * s;
    [['iA', 3, 0], ['iB', 3, 12], ['iT', 1, 24], ['iC', 3, 28]].forEach(([k, n, b]) => { gl.enableVertexAttribArray(at[k]); gl.vertexAttribPointer(at[k], n, gl.FLOAT, false, s, o + b); gl.vertexAttribDivisor(at[k], 1); }); };
  let shift = 0, hl = -1, W = 1, H = 1;
  function resize(w, h, dpr) { W = Math.max(1, Math.round(w * dpr)); H = Math.max(1, Math.round(h * dpr)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } }
  const put = (k, a, b, t, c) => { const o = k * STR; inst[o] = a[0]; inst[o + 1] = a[1]; inst[o + 2] = a[2]; inst[o + 3] = b[0]; inst[o + 4] = b[1]; inst[o + 5] = b[2]; inst[o + 6] = t; inst[o + 7] = c[0]; inst[o + 8] = c[1]; inst[o + 9] = c[2]; };

  function draw(P, o = {}) {
    // global morph value: 0 scattered -> 1 lattice -> 2 investors -> 3 partners
    const m = o.m != null ? o.m : pw(P, [[0, 0], [.14, 1], [.24, 1], [.38, 2], [.54, 2], [.78, 3], [1, 3]]);
    const sgi = Math.min(2, Math.floor(m)), f = m - sgi, La = LY.L[sgi], Lb = LY.L[sgi + 1];
    for (let i = 0; i < M; i++) { const d = i / M, t = sm(clamp((f - d * .42) / .58)), a = La.B[i], b = Lb.B[i];
      put(i, mix(a.a, b.a, t), mix(a.b, b.b, t), lerp(a.t, b.t, t) * THIN, TH.light ? mix(a.c === GOLD ? TH.link : TH.beam, b.c === GOLD ? TH.link : TH.beam, t) : mix(a.c, b.c, t)); }
    for (let i = 0; i < NN; i++) { const d = i / NN, t = sm(clamp((f - d * .35) / .65)), a = La.N[i], b = Lb.N[i];
      put(M + i, mix(a.p, b.p, t), [0, 0, 0], lerp(a.s, b.s, t) * JOINT, TH.node); }
    const tt = sm(f), coreS = lerp(LY.CORE[sgi], LY.CORE[sgi + 1], tt) * 1.55, satS = lerp(LY.SATS[sgi], LY.SATS[sgi + 1], tt);
    put(M + NN, [0, 0, 0], [0, 0, 0], coreS, TH.core);
    for (let j = 0; j < 6; j++) put(M + NN + 1 + j, mix(LY.S[sgi][j], LY.S[sgi + 1][j], tt), [0, 0, 0], satS, TH.sat);
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst, gl.DYNAMIC_DRAW);

    // camera and structure motion — all functions of scroll
    const dist = o.dist || pw(m, [[0, 17], [1, 14.6], [2, 13.6], [3, 16.2]]), camY = o.camY != null ? o.camY : pw(m, [[0, 4], [1, 2.2], [2, 4.2], [3, 6.4]]);
    const eye = [0, camY, dist], aspect = W / H;
    const fovY = (o.fit ? 2 * Math.atan(Math.tan(17 * Math.PI / 180) / Math.min(1, aspect)) : (aspect < 1 ? 46 : 34) * Math.PI / 180);   // fit mode keeps the whole structure in narrow frames
    const VP = mm(persp(fovY, aspect, .1, 80), look(eye, [0, 0, 0], [0, 1, 0]));
    const ry = o.ry != null ? o.ry : pw(P, [[0, -.7], [.24, .2], [.52, .95], [.78, -1.55], [1, -.85]]), rx = o.rx != null ? o.rx : pw(P, [[0, .3], [.24, .34], [.52, .42], [.78, .18], [1, .3]]), rz = o.rz != null ? o.rz : pw(P, [[0, .06], [.24, .02], [.52, -.05], [.78, .1], [1, .04]]);
    const st = o.st != null ? o.st : 1 + .07 * Math.sin(P * Math.PI * 3), R = rot3(rx, ry, rz), sc = pw(m, [[0, 1], [2, 1], [3, .72]]);   // clients stage: a touch smaller so it sits clear of the text
    const a1 = st * sc, a2 = (2 - st) * sc, Mg = [R[0] * a1, R[1] * a1, R[2] * a1, 0, R[3] * a2, R[4] * a2, R[5] * a2, 0, R[6] * a1, R[7] * a1, R[8] * a1, 0, 0, 0, 0, 1];
    gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(un.uVP, false, VP); gl.uniformMatrix4fv(un.uM, false, Mg); gl.uniform3fv(un.uEye, eye);
    gl.uniform1f(un.uShift, shift); gl.uniform2f(un.uFog, dist - 2, dist + 12); gl.uniform3f(un.uEmit, 0, 0, 0);
    gl.uniform1f(un.uLight, TH.light); gl.uniform3fv(un.uFogCol, TH.fog); gl.uniform3fv(un.uWarm, TH.warm); gl.uniform1f(un.uDiff, 1);
    // beams + joints
    gl.uniform1i(un.uMode, 0); gl.uniform1f(un.uMetal, TH.metal[0]); gl.uniformMatrix3fv(un.uR, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]);
    bindGeo(G.beam); bindInst(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.beam.n, M);
    gl.uniform1i(un.uMode, 1); gl.uniformMatrix3fv(un.uR, false, rot3(P * 2, P * 3, 0));
    bindGeo(G.node); bindInst(M); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.node.n, NN);
    // faceted navy crystals: ScaleIQ core and six components
    gl.uniform1f(un.uMetal, TH.metal[1]);
    gl.uniformMatrix3fv(un.uR, false, rot3(.4 + P * 1.2, -P * 2.4, .2)); bindGeo(G.core); bindInst(M + NN); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.core.n, 1);
    if (satS > .001) for (let j = 0; j < 6; j++) { gl.uniformMatrix3fv(un.uR, false, rot3(j + P * 2.2, j * 1.7 - P * 3, j * .5));
      gl.uniform3fv(un.uEmit, hl === j ? [.28, .2, .08] : [0, 0, 0]); bindGeo(G.sats[j]); bindInst(M + NN + 1 + j); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.sats[j].n, 1); }
  }
  return { draw, resize, setShift: s => { shift = s; }, setHighlight: i => { hl = i; }, gl,
    dispose: () => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}

/* ---------- Hero: the energy-site engineering model, rendered with the same engine and shaders ----------
   Geometry follows the original hero drawing (plan units: plinth 20 x 20, z up), mapped to world space.
   Scroll story kept: solid model -> lifted wireframe digital twin + simulation grid -> compute module rises,
   opens and links to the twin. Navy/white metal on the white hero; gold only for sensors, tethers, seams, links. */
function createSite(canvas) {
  let gl = null;
  try { gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const A = n => gl.getAttribLocation(pr, n), U = n => gl.getUniformLocation(pr, n);
  const at = { aPos: A('aPos'), aNrm: A('aNrm'), iA: A('iA'), iB: A('iB'), iT: A('iT'), iC: A('iC') };
  const un = {}; ['uVP', 'uM', 'uR', 'uMode', 'uShift', 'uEye', 'uMetal', 'uEmit', 'uFog', 'uLight', 'uFogCol', 'uWarm', 'uDiff'].forEach(k => un[k] = U(k));
  const S = .32, Z = 1.4, W = (x, y, z) => [(x - 10) * S, z * S, (y - 10) * S];   // plan (x, y, z-up) -> world

  /* geometry builders, world space, outward normals */
  const quad = (o, a, b, c, d) => { tri(o, a, b, c); tri(o, a, c, d); };
  function boxG(o, x, y, z, w, d, h) {
    const p = (i, j, k) => W(x + i * w, y + j * d, z + k * h);
    quad(o, p(0, 0, 1), p(0, 1, 1), p(1, 1, 1), p(1, 0, 1)); quad(o, p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0));
    quad(o, p(0, 0, 0), p(0, 0, 1), p(1, 0, 1), p(1, 0, 0)); quad(o, p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1));
    quad(o, p(0, 0, 0), p(0, 1, 0), p(0, 1, 1), p(0, 0, 1)); quad(o, p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)); }
  function cylG(o, cx, cy, z, r, h, n = 28) {   // smooth sides, flat caps
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
      const pa = [Math.cos(a), Math.sin(a)], pb = [Math.cos(b), Math.sin(b)];
      const A0 = W(cx + r * pa[0], cy + r * pa[1], z), B0 = W(cx + r * pb[0], cy + r * pb[1], z), A1 = W(cx + r * pa[0], cy + r * pa[1], z + h), B1 = W(cx + r * pb[0], cy + r * pb[1], z + h);
      const na = nrm([pa[0], 0, pa[1]]), nb = nrm([pb[0], 0, pb[1]]);
      o.push(...A0, ...na, ...A1, ...na, ...B1, ...nb, ...A0, ...na, ...B1, ...nb, ...B0, ...nb);
      const T = W(cx, cy, z + h), Bt = W(cx, cy, z); o.push(...T, 0, 1, 0, ...B1, 0, 1, 0, ...A1, 0, 1, 0, ...Bt, 0, -1, 0, ...A0, 0, -1, 0, ...B0, 0, -1, 0); } }
  const buf = arr => { const d = new Float32Array(arr), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return { b, n: d.length / 6 }; };

  /* the energy site (as in the original hero drawing) */
  const light = [], white = [], navy = [], pipesL = [];   // material groups
  boxG(light, 0, 0, 0, 20, 20, Z);
  cylG(white, 4, 5, Z, 1.15, 6.5); cylG(white, 4, 5, Z + 6.5, .5, .5, 20);              // distillation column
  cylG(white, 2.2, 9.6, Z, .32, 7.6, 16);                                                 // flare stack
  cylG(white, 13, 4, Z, 1.9, 2.6); cylG(white, 16.8, 4.6, Z, 1.4, 2.1);                    // storage tanks
  [6, 9, 12, 15].forEach(x => { boxG(navy, x, 9.5, Z, .3, .3, 2.2); boxG(navy, x, 10.4, Z, .3, .3, 2.2); });   // pipe-rack posts
  boxG(white, 6, 9.4, Z + 2.2, 9.4, 1.4, .22);                                            // rack deck
  boxG(light, 11.5, 13, Z, 6.6, 5.2, .25);                                                // substation pad
  boxG(navy, 12.2, 13.8, Z + .25, 1.9, 1.9, 1.5); boxG(navy, 14.9, 13.8, Z + .25, 1.9, 1.9, 1.5);   // transformers
  [12.4, 14, 15.6, 17.2].forEach(x => boxG(navy, x, 16.6, Z + .25, .18, .18, 2.2));        // bus posts
  const G = { light: buf(light), white: buf(white), navy: buf(navy), node: buf(hull(OCT)), beam: buf(prism(8, .5, 0, 1)) };
  // compute module parts, built at the origin of their own offset
  const mb = [], mc = [], ml = [], MS = [6.2, 14.2];
  boxG(mb, MS[0], MS[1], Z, 3, 3, 1); boxG(mc, MS[0] + .35, MS[1] + .35, Z + 1, 2.3, 2.3, .85); boxG(ml, MS[0], MS[1], Z + 1.85, 3, 3, .45);
  G.mBase = buf(mb); G.mCore = buf(mc); G.mLid = buf(ml);

  /* line work: pipes, rings, plinth grid, dimensions, twin wireframe, grid, data paths */
  const NAVYB = [.03, .075, .15], STEEL = [.32, .40, .52], GOLDC = [.686, .445, .102], PALE = [.55, .62, .72];
  const ring = (L, cx, cy, z, r, th, c, n = 24) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; L.push([[cx + r * Math.cos(a), cy + r * Math.sin(a), z], [cx + r * Math.cos(b), cy + r * Math.sin(b), z], th, c]); } };
  const boxE = (L, x, y, z, w, d, h, th, c) => { const P = (i, j, k) => [x + i * w, y + j * d, z + k * h];
    [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]]
      .forEach(e => L.push([P(e[0], e[1], e[2]), P(e[3], e[4], e[5]), th, c])); };
  const cylE = (L, cx, cy, z, r, h, th, c) => { ring(L, cx, cy, z, r, th, c, 20); ring(L, cx, cy, z + h, r, th, c, 20); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; L.push([[cx + r * Math.cos(a), cy + r * Math.sin(a), z], [cx + r * Math.cos(a), cy + r * Math.sin(a), z + h], th, c]); } };
  const STATIC = [];
  [9.75, 10.1, 10.45].forEach(y => STATIC.push([[5.9, y, Z + 2.62], [15.5, y, Z + 2.62], .22, NAVYB]));            // process pipes on the rack
  STATIC.push([[4.9, 5.6, Z + 1.6], [4.9, 10.1, Z + 1.6], .2, NAVYB], [[4.9, 10.1, Z + 1.6], [5.9, 10.1, Z + 2.62], .2, NAVYB]);
  STATIC.push([[12.5, 16.7, Z + 2.45], [17.3, 16.7, Z + 2.45], .08, NAVYB]);                                          // busbar
  ring(STATIC, 4, 5, Z + 2.2, 1.2, .07, NAVYB); ring(STATIC, 4, 5, Z + 4.4, 1.2, .07, NAVYB); ring(STATIC, 13, 4, Z + 1.3, 1.95, .07, NAVYB);
  const GRID = []; for (let i = 2; i < 20; i += 2) { GRID.push([[i, 0, Z + .01], [i, 20, Z + .01], .035, PALE]); GRID.push([[0, i, Z + .01], [20, i, Z + .01], .035, PALE]); }
  const DIMS = [[[0, 21.6, 0], [20, 21.6, 0]], [[0, 20.4, 0], [0, 22.2, 0]], [[20, 20.4, 0], [20, 22.2, 0]], [[21.6, 0, 0], [21.6, 20, 0]], [[20.4, 0, 0], [22.2, 0, 0]], [[20.4, 20, 0], [22.2, 20, 0]], [[2.2, 6.4, Z], [2.2, 6.4, Z + 7]]].map(e => [e[0], e[1], .04, STEEL]);
  const TWIN = [];   // wireframe twin of every asset, on its own plane
  [[0, 0, 20, 20]].forEach(() => { [[0, 0, 20, 0], [20, 0, 20, 20], [20, 20, 0, 20], [0, 20, 0, 0]].forEach(e => TWIN.push([[e[0], e[1], Z], [e[2], e[3], Z], .06, NAVYB])); });
  cylE(TWIN, 4, 5, Z, 1.15, 6.5, .045, NAVYB); cylE(TWIN, 2.2, 9.6, Z, .32, 7.6, .04, NAVYB); cylE(TWIN, 13, 4, Z, 1.9, 2.6, .045, NAVYB); cylE(TWIN, 16.8, 4.6, Z, 1.4, 2.1, .045, NAVYB);
  [6, 9, 12, 15].forEach(x => { TWIN.push([[x + .15, 9.65, Z], [x + .15, 9.65, Z + 2.2], .035, NAVYB]); TWIN.push([[x + .15, 10.55, Z], [x + .15, 10.55, Z + 2.2], .035, NAVYB]); });
  boxE(TWIN, 6, 9.4, Z + 2.2, 9.4, 1.4, .22, .035, NAVYB); [9.75, 10.1, 10.45].forEach(y => TWIN.push([[6, y, Z + 2.62], [15.4, y, Z + 2.62], .035, NAVYB]));
  boxE(TWIN, 11.5, 13, Z, 6.6, 5.2, .25, .035, NAVYB); boxE(TWIN, 12.2, 13.8, Z + .25, 1.9, 1.9, 1.5, .04, NAVYB); boxE(TWIN, 14.9, 13.8, Z + .25, 1.9, 1.9, 1.5, .04, NAVYB);
  const MESH = []; for (let i = 0; i <= 20; i++) { MESH.push([[i, 0, Z], [i, 20, Z], .02, STEEL]); MESH.push([[0, i, Z], [20, i, Z], .02, STEEL]); }
  for (let i = 0; i < 20; i++) for (let k = 0; k < 20; k++) if ((i + k) % 2 === 0) MESH.push([[i, k, Z], [i + 1, k + 1, Z], .012, STEEL]);
  // simulation field shading: small navy cells around assets, the hottest cells gold
  const field = (x, y) => { let v = 0; [[4, 5, 1], [13, 4, .8], [10.6, 10, .7], [15, 15.5, .9], [16.8, 4.6, .6]].forEach(([a, b, w]) => v += w * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / 10)); return Math.min(1, v); };
  const cellsN = [], cellsG = []; for (let i = 0; i < 20; i++) for (let k = 0; k < 20; k++) { const v = field(i + .5, k + .5); if (v > .96) boxG(cellsG, i + .1, k + .1, Z - .02, .8, .8, .04); else if (v > .45) boxG(cellsN, i + .1, k + .1, Z - .02, .8, .8, .04); }
  G.cellsN = buf(cellsN); G.cellsG = buf(cellsG);
  const ASSETS = [[4, 5, 7.0], [2.2, 9.6, 7.6], [13, 4, 2.6], [10.6, 10, 2.75], [16.8, 4.6, 2.1], [15, 15.5, 1.75]];   // [x, y, top]
  const PATHS = [[[4, 5], [4, 7.5], [10.6, 7.5], [10.6, 10]], [[13, 4], [13, 7.5]], [[16.8, 4.6], [16.8, 7.5], [13, 7.5]], [[2.2, 9.6], [2.2, 12], [10.6, 12], [10.6, 10]], [[15, 15.5], [15, 12], [10.6, 12]]];

  const inst = new Float32Array(1400 * 10), ib = gl.createBuffer();
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
  const bindGeo = g => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.enableVertexAttribArray(at.aPos); gl.vertexAttribPointer(at.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(at.aPos, 0);
    gl.enableVertexAttribArray(at.aNrm); gl.vertexAttribPointer(at.aNrm, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(at.aNrm, 0); };
  const bindInst = off => { gl.bindBuffer(gl.ARRAY_BUFFER, ib); const s = 40, o = off * s;
    [['iA', 3, 0], ['iB', 3, 12], ['iT', 1, 24], ['iC', 3, 28]].forEach(([k, n, b]) => { gl.enableVertexAttribArray(at[k]); gl.vertexAttribPointer(at[k], n, gl.FLOAT, false, s, o + b); gl.vertexAttribDivisor(at[k], 1); }); };
  let n = 0; const put = (a, b, t, c) => { const o = n * 10; inst.set([a[0], a[1], a[2], b[0], b[1], b[2], t, c[0], c[1], c[2]], o); return n++; };
  let Wd = 1, Hd = 1;
  function resize(w, h, dpr) { Wd = Math.max(1, Math.round(w * dpr)); Hd = Math.max(1, Math.round(h * dpr)); if (canvas.width !== Wd || canvas.height !== Hd) { canvas.width = Wd; canvas.height = Hd; } }

  function draw(p) {
    const s1 = sm(seg(p, .04, .36)), s2 = sm(seg(p, .34, .64)), rise = sm(seg(p, .62, .82)), ex = sm(seg(p, .76, .94)), lk = sm(seg(p, .82, .98));
    const LIFT = 10 * s1, up = (q, dz) => [q[0], q[1], q[2] + dz];
    n = 0; const segs = [];   // [startIndex, count, mode, geo]
    const beams = (L, dz = 0, thMul = 1, grow = 1) => L.forEach(([a, b, t, c]) => { const A3 = W(...up(a, dz)), B3 = W(...up(b, dz)); put(A3, mix(A3, B3, grow), t * S * thMul, c); });
    const b0 = n;
    beams(STATIC); beams(GRID); if (s1 < .999) beams(DIMS, 0, 1 - s1);
    if (s1 > .001) beams(TWIN, LIFT, Math.min(1, s1 * 1.4));
    if (s2 > .001) { beams(MESH, LIFT, s2);
      PATHS.forEach(pp => { for (let i = 1; i < pp.length; i++) { const t = clamp(s2 * (pp.length - 1) - (i - 1)); if (t > 0) beams([[[pp[i - 1][0], pp[i - 1][1], Z], [pp[i][0], pp[i][1], Z], .09, NAVYB]], LIFT, 1, t); } });
      ASSETS.forEach(([x, y, top]) => { if (LIFT > top + .3) put(W(x, y, Z + top), W(x, y, Z + LIFT), .05 * S * s2, GOLDC); }); }
    // compute module: rise from the site, open, link to every twin sensor
    const tgt = [19.2, 1.6, Z + 14.6], off = [(tgt[0] - MS[0]) * rise, (tgt[1] - MS[1]) * rise, (tgt[2] - Z) * rise];
    const coreC = [MS[0] + 1.5 + off[0], MS[1] + 1.5 + off[1], Z + 1.85 + off[2] + ex * .7];
    beams([[[MS[0] + .35, MS[1] + 2.65, Z + 1.86], [MS[0] + 2.65, MS[1] + 2.65, Z + 1.86], .07, GOLDC], [[MS[0] + 2.65, MS[1] + 2.65, Z + 1.86], [MS[0] + 2.65, MS[1] + .35, Z + 1.86], .07, GOLDC]].map(([a, b, t, c]) => [[a[0] + off[0], a[1] + off[1], a[2] + off[2] + ex * .7], [b[0] + off[0], b[1] + off[1], b[2] + off[2] + ex * .7], t, c]));
    if (lk > .001) ASSETS.forEach(([x, y]) => { const A3 = W(...coreC), B3 = W(x, y, Z + LIFT); put(A3, mix(A3, B3, lk), .07 * S, GOLDC); });
    const beamCount = n - b0;
    const nodeStart = n; if (s2 > .001) ASSETS.forEach(([x, y]) => put(W(x, y, Z + LIFT), [0, 0, 0], .28 * S * s2, GOLDC));
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) put(W(MS[0] + .85 + i * .65 + off[0], MS[1] + .85 + k * .65 + off[1], Z + 1.9 + off[2] + ex * .7), [0, 0, 0], .12 * S, GOLDC);
    const nodeCount = n - nodeStart;
    const solidStart = n;
    put([0, 0, 0], [0, 0, 0], 1, [.84, .87, .91]);          // 0 light plinth/pads
    put([0, 0, 0], [0, 0, 0], 1, [.9, .92, .95]);           // 1 white metal equipment
    put([0, 0, 0], [0, 0, 0], 1, [.03, .075, .15]);         // 2 navy equipment
    const dO = [off[0] * S, off[2] * S, off[1] * S];                                          // plan offset -> world offset
    put(dO, [0, 0, 0], 1, [.025, .065, .14]);                                                  // 3 module base
    put([dO[0], dO[1] + ex * .7 * S, dO[2]], [0, 0, 0], 1, [.025, .065, .14]);                  // 4 module core
    put([dO[0], dO[1] + ex * 1.7 * S, dO[2]], [0, 0, 0], 1, [.80, .84, .9]);                    // 5 module lid
    put([0, LIFT * S - .02, 0], [0, 0, 0], s2 > .001 ? 1 : 0, [.10, .2, .34]);                  // 6 sim cells (navy)
    put([0, LIFT * S - .02, 0], [0, 0, 0], s2 > .001 ? 1 : 0, GOLDC);                            // 7 sim cells (hot, gold)
    gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst.subarray(0, n * 10), gl.DYNAMIC_DRAW);

    // camera: orbit slowly with scroll; the frame always contains the whole site (and the lifted twin)
    const aspect = Wd / Hd, ty = (1.4 + LIFT * .45 + rise * 1.2) * S, el = .56 - .06 * s1, az = -.78 + p * .42;
    const fovY = 2 * Math.atan(Math.tan(15 * Math.PI / 180) / Math.min(1, aspect * .95)), dist = 18.4 + 3 * s1 + 1.2 * rise;
    const eye = [Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist];
    const VP = mm(persp(fovY, aspect, .1, 120), look(eye, [0, ty, 0], [0, 1, 0]));
    gl.viewport(0, 0, Wd, Hd); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(un.uVP, false, VP); gl.uniformMatrix4fv(un.uM, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform3fv(un.uEye, eye);
    gl.uniform1f(un.uShift, 0); gl.uniform2f(un.uFog, dist + 2, dist + 30); gl.uniform3f(un.uEmit, 0, 0, 0);
    gl.uniform1f(un.uLight, 1); gl.uniform3fv(un.uFogCol, [1, 1, 1]); gl.uniform3fv(un.uWarm, [1, 1, 1]); gl.uniformMatrix3fv(un.uR, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]);
    const solid = (g, k, metal, diff) => { if (!g.n) return; gl.uniform1f(un.uMetal, metal); gl.uniform1f(un.uDiff, diff); bindGeo(g); bindInst(solidStart + k); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, 1); };
    gl.uniform1i(un.uMode, 1);
    solid(G.light, 0, .22, 3.7); solid(G.white, 1, .55, 3.1); solid(G.navy, 2, .8, 1.3);
    solid(G.mBase, 3, .8, 1.3); solid(G.mCore, 4, .8, 1.3); solid(G.mLid, 5, .55, 3.1);
    if (s2 > .001) { solid(G.cellsN, 6, .2, 2.2 * s2 + .4); solid(G.cellsG, 7, .5, 2.4); }
    gl.uniform1i(un.uMode, 0); gl.uniform1f(un.uMetal, .7); gl.uniform1f(un.uDiff, 1.8);
    bindGeo(G.beam); bindInst(b0); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.beam.n, beamCount);
    if (nodeCount) { gl.uniform1i(un.uMode, 1); gl.uniform1f(un.uMetal, .85); bindGeo(G.node); bindInst(nodeStart); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.node.n, nodeCount); }
  }
  return { draw, resize, setShift: () => {}, dispose: () => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}

/* ---------- How We Work: four small engineering scenes on one shared stage engine (navy/white metal, gold accents) ---------- */
function boxT(o, W, x, y, z, w, d, h) { const p = (i, j, k) => W(x + i * w, y + j * d, z + k * h), q = (a, b, c, e) => { tri(o, a, b, c); tri(o, a, c, e); };
  q(p(0, 0, 1), p(0, 1, 1), p(1, 1, 1), p(1, 0, 1)); q(p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)); q(p(0, 0, 0), p(0, 0, 1), p(1, 0, 1), p(1, 0, 0));
  q(p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)); q(p(0, 0, 0), p(0, 1, 0), p(0, 1, 1), p(0, 0, 1)); q(p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)); }
function cylT(o, W, cx, cy, z, r, h, n = 24) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const A0 = W(cx + r * ca, cy + r * sa, z), B0 = W(cx + r * cb, cy + r * sb, z), A1 = W(cx + r * ca, cy + r * sa, z + h), B1 = W(cx + r * cb, cy + r * sb, z + h), na = [ca, 0, sa], nb = [cb, 0, sb];
  o.push(...A0, ...na, ...A1, ...na, ...B1, ...nb, ...A0, ...na, ...B1, ...nb, ...B0, ...nb);
  const T = W(cx, cy, z + h), Bt = W(cx, cy, z); o.push(...T, 0, 1, 0, ...B1, 0, 1, 0, ...A1, 0, 1, 0, ...Bt, 0, -1, 0, ...A0, 0, -1, 0, ...B0, 0, -1, 0); } }

function makeStage(canvas) {
  let gl = null;
  try { gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const A = n => gl.getAttribLocation(pr, n), at = { aPos: A('aPos'), aNrm: A('aNrm'), iA: A('iA'), iB: A('iB'), iT: A('iT'), iC: A('iC') };
  const un = {}; ['uVP', 'uM', 'uR', 'uMode', 'uShift', 'uEye', 'uMetal', 'uEmit', 'uFog', 'uLight', 'uFogCol', 'uWarm', 'uDiff'].forEach(k => un[k] = gl.getUniformLocation(pr, k));
  const S = .32, W = (x, y, z) => [x * S, z * S, y * S];
  const buf = arr => { const d = new Float32Array(arr), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return { b, n: d.length / 6 }; };
  // geometry in coordinates local to an anchor (plan x, y): scaled and rotated about that point when drawn
  const mesh = (fn, ax = 0, ay = 0) => { const o = [], Wl = (x, y, z) => W(x - ax, y - ay, z); fn({ box: (...a) => boxT(o, Wl, ...a), cyl: (...a) => cylT(o, Wl, ...a) }); const g = buf(o); g.anchor = [ax, ay];
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < o.length; i += 6) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], o[i + k]); hi[k] = Math.max(hi[k], o[i + k]); }
    g.bb = []; if (o.length) for (let c = 0; c < 8; c++) g.bb.push([c & 1 ? hi[0] : lo[0], c & 2 ? hi[1] : lo[1], c & 4 ? hi[2] : lo[2]]); return g; };
  const G = { beam: buf(prism(8, .5, 0, 1)), node: buf(hull(OCT)) };
  const ib = gl.createBuffer(), inst = new Float32Array(2000 * 10);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0);
  const bindGeo = g => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.enableVertexAttribArray(at.aPos); gl.vertexAttribPointer(at.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribDivisor(at.aPos, 0);
    gl.enableVertexAttribArray(at.aNrm); gl.vertexAttribPointer(at.aNrm, 3, gl.FLOAT, false, 24, 12); gl.vertexAttribDivisor(at.aNrm, 0); };
  const bindInst = off => { gl.bindBuffer(gl.ARRAY_BUFFER, ib); const s = 40, o = off * s;
    [['iA', 3, 0], ['iB', 3, 12], ['iT', 1, 24], ['iC', 3, 28]].forEach(([k, n, b]) => { gl.enableVertexAttribArray(at[k]); gl.vertexAttribPointer(at[k], n, gl.FLOAT, false, s, o + b); gl.vertexAttribDivisor(at[k], 1); }); };
  let Wd = 1, Hd = 1, n = 0, beams = [], nodes = [], solids = [];
  const put = (a, b, t, c) => { inst.set([a[0], a[1], a[2], b[0], b[1], b[2], t, c[0], c[1], c[2]], n * 10); return n++; };
  const F = {
    beam: (a, b, t, c, grow = 1) => { if (t <= 0 || grow <= 0) return; const A3 = W(...a), B3 = W(...b); beams.push([A3, mix(A3, B3, grow), t * S, c]); },
    node: (p, s, c) => { if (s > 0) nodes.push([W(...p), s * S, c]); },
    solid: (g, sc, c, metal = .55, diff = 3.1, rotY = 0, lift = 0) => { if (sc > .001) solids.push([g, W(g.anchor[0], g.anchor[1], lift), sc, c, metal, diff, rotY]); }
  };
  return { mesh, F,
    resize: (w, h, dpr) => { Wd = Math.max(1, Math.round(w * dpr)); Hd = Math.max(1, Math.round(h * dpr)); if (canvas.width !== Wd || canvas.height !== Hd) { canvas.width = Wd; canvas.height = Hd; } },
    render: cam => {
      n = 0; beams.forEach(b => put(...b)); const nb = n; nodes.forEach(([p, s, c]) => put(p, [0, 0, 0], s, c)); const nn = n - nb;
      const s0 = n; solids.forEach(([g, a, sc, c]) => put(a, [0, 0, 0], sc, c));
      gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, inst.subarray(0, Math.max(1, n) * 10), gl.DYNAMIC_DRAW);
      const aspect = Wd / Hd, tg = W(...cam.target), el = cam.el, az = cam.az, d = cam.dist;
      const eye = [tg[0] + Math.sin(az) * Math.cos(el) * d, tg[1] + Math.sin(el) * d, tg[2] + Math.cos(az) * Math.cos(el) * d];
      const fovY = 2 * Math.atan(Math.tan(15 * Math.PI / 180) / Math.min(1, aspect));
      gl.viewport(0, 0, Wd, Hd); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      let VP = mm(persp(fovY, aspect, .1, 200), look(eye, tg, [0, 1, 0]));
      // auto-frame: project every part of the finished composition and zoom/centre it so nothing is ever cut off
      { const pts = []; if (cam.pts) cam.pts.forEach(p => pts.push(W(...p))); else { beams.forEach(b => { pts.push(b[0], b[1]); }); nodes.forEach(nd => pts.push(nd[0])); }
        if (!cam.pts) solids.forEach(([g, a, sc, , , , ry]) => { const c = Math.cos(ry), sn = Math.sin(ry); (g.bb || []).forEach(v => pts.push([a[0] + (c * v[0] + sn * v[2]) * sc, a[1] + v[1] * sc, a[2] + (-sn * v[0] + c * v[2]) * sc])); });
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        pts.forEach(p => { const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; if (w <= .01) return; const x = (VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12]) / w, y = (VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13]) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
        if (x1 > x0 && y1 > y0) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, mx = .84, my = .8, z = clamp(Math.min(mx / ((x1 - x0) / 2), my / ((y1 - y0) / 2)), .45, 1.7) * (cam.zoom || 1);
          VP = mm([z, 0, 0, 0, 0, z, 0, 0, 0, 0, 1, 0, -z * cx, -z * cy, 0, 1], VP); } }
      gl.uniformMatrix4fv(un.uVP, false, VP); gl.uniformMatrix4fv(un.uM, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
      gl.uniform3fv(un.uEye, eye); gl.uniform1f(un.uShift, 0); gl.uniform2f(un.uFog, d + 4, d + 40); gl.uniform3f(un.uEmit, 0, 0, 0);
      gl.uniform1f(un.uLight, 1); gl.uniform3fv(un.uFogCol, [1, 1, 1]); gl.uniform3fv(un.uWarm, [1, 1, 1]);
      gl.uniform1i(un.uMode, 1);
      solids.forEach(([g, , , , metal, diff, rotY], i) => { gl.uniform1f(un.uMetal, metal); gl.uniform1f(un.uDiff, diff); gl.uniformMatrix3fv(un.uR, false, rot3(0, rotY, 0)); bindGeo(g); bindInst(s0 + i); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.n, 1); });
      gl.uniformMatrix3fv(un.uR, false, [1, 0, 0, 0, 1, 0, 0, 0, 1]);
      if (nn) { gl.uniform1f(un.uMetal, .85); gl.uniform1f(un.uDiff, 1.8); bindGeo(G.node); bindInst(nb); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.node.n, nn); }
      if (nb) { gl.uniform1i(un.uMode, 0); gl.uniform1f(un.uMetal, .7); gl.uniform1f(un.uDiff, 1.8); bindGeo(G.beam); bindInst(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, G.beam.n, nb); }
      beams = []; nodes = []; solids = [];
    },
    dispose: () => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}

const CW = { light: [.84, .87, .91], white: [.9, .92, .95], navy: [.03, .075, .15], pipe: [.03, .075, .15], gold: [.686, .445, .102], pale: [.55, .62, .72] };
const win = (q, a, b) => sm(seg(q, a, b));

/* 01 — Keep building what you already built: the original site stays; connected units are added beside it */
function sceneGrowth(st) {
  const Z = 1.4, base = st.mesh(B => {
    B.box(0, 0, 0, 20, 20, Z); B.cyl(4, 5, Z, 1.15, 6.5); B.cyl(4, 5, Z + 6.5, .5, .5, 16); B.cyl(2.2, 9.6, Z, .32, 7.6, 14);
    B.cyl(13, 4, Z, 1.9, 2.6); B.cyl(16.8, 4.6, Z, 1.4, 2.1); B.box(6, 9.4, Z + 2.2, 9.4, 1.4, .22); B.box(11.5, 13, Z, 6.6, 5.2, .25); });
  const baseN = st.mesh(B => { [6, 9, 12, 15].forEach(x => { B.box(x, 9.5, Z, .3, .3, 2.2); B.box(x, 10.4, Z, .3, .3, 2.2); });
    B.box(12.2, 13.8, Z + .25, 1.9, 1.9, 1.5); B.box(14.9, 13.8, Z + .25, 1.9, 1.9, 1.5); B.box(6.2, 14.2, Z, 3, 3, 1.6); });
  const U = [
    [st.mesh(B => B.box(20.8, 0, 0, 11, 20, Z), 26.3, 10), CW.light, 0, .02, .22],
    [st.mesh(B => { B.cyl(24, 4, Z, 1.8, 2.6); B.cyl(28.4, 4, Z, 1.5, 2.2); }, 26.2, 4), CW.white, 0, .18, .4],
    [st.mesh(B => { B.box(22.6, 10.5, Z, 4.2, 3, 2.2); B.cyl(29.6, 12, Z, .95, 5.6); B.cyl(29.6, 12, Z + 5.6, .45, .5, 14); }, 26, 12), CW.white, 0, .32, .56],
    [st.mesh(B => { B.box(23.6, 15.6, Z, 2, 2, 1.5); B.box(26.8, 15.6, Z, 2, 2, 1.5); }, 26.2, 16.6), CW.navy, 0, .46, .66],
    [st.mesh(B => B.box(0, 20.8, 0, 15, 9, Z), 7.5, 25.3), CW.light, 0, .56, .74],
    [st.mesh(B => { B.cyl(3.6, 25, Z, 1.6, 3); B.cyl(8, 25, Z, 1.6, 3); }, 5.8, 25), CW.white, 0, .66, .84],
    [st.mesh(B => { B.box(11, 23, Z, 2.6, 4, 1.7); }, 12.3, 25), CW.navy, 0, .72, .9]];
  const PIPES = [[[13, 5.9, Z + 1.2], [24, 4, Z + 1.2], .36, .52], [[15.5, 10.1, Z + 2.62], [22.6, 12, Z + 2.62], .5, .68], [[17.3, 16.7, Z + 2.2], [23.6, 16.6, Z + 1.4], .62, .8], [[4.9, 10.1, Z + 1.6], [4.9, 22, Z + 1.6], .8, .92], [[4.9, 22, Z + 1.6], [11, 25, Z + 1.6], .86, .98]];
  return q => {
    const F = st.F;
    F.solid(base, 1, CW.white, .45, 3.3); F.solid(baseN, 1, CW.navy, .8, 1.3);
    [9.75, 10.1, 10.45].forEach(y => F.beam([5.9, y, Z + 2.62], [15.5, y, Z + 2.62], .22, CW.pipe));
    F.beam([4.9, 5.6, Z + 1.6], [4.9, 10.1, Z + 1.6], .2, CW.pipe);
    [[0, 0, 20, 0], [20, 0, 20, 20], [20, 20, 0, 20], [0, 20, 0, 0]].forEach(e => F.beam([e[0], e[1], Z + .02], [e[2], e[3], Z + .02], .06, CW.navy));   // the original site keeps its outline
    U.forEach(([g, c, , a, b]) => F.solid(g, win(q, a, b), c, c === CW.navy ? .8 : .5, c === CW.navy ? 1.3 : 3.2));
    PIPES.forEach(([a, b, s0, s1]) => F.beam(a, b, .2, CW.gold, win(q, s0, s1)));
    const g = win(q, 0, .9);
    return { target: [13 + 4 * g, 12 + 4 * g, 2], dist: 15.5 + 8 * g, el: .6, az: -.85 + q * .3 };
  };
}

/* 02 — Open doors you couldn't reach alone: paths from the company pass through opening doors to five sectors */
function sceneDoors(st) {
  const Z = 1.2, home = st.mesh(B => { B.box(-4.5, -4.5, 0, 9, 9, Z); B.cyl(-2, -1.5, Z, .9, 4.8); B.cyl(1.8, -2, Z, 1.3, 2); }), homeN = st.mesh(B => B.box(-.2, 1.2, Z, 3, 2.2, 1.4));
  const R = 18, DOOR = 9, dest = [...Array(5)].map((_, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5 + .3; return [Math.cos(a) * R, Math.sin(a) * R, a]; });
  const pads = st.mesh(B => dest.forEach(([x, y]) => B.box(x - 3.2, y - 3.2, 0, 6.4, 6.4, .6)));
  const [d0, d1, d2, d3, d4] = dest;
  const sectors = st.mesh(B => {
    B.cyl(d0[0], d0[1], .6, .28, 7.5, 14); B.box(d0[0] - .4, d0[1] - .9, 8.1, .8, 1.8, .8);                               // wind turbine
    B.cyl(d2[0] - 1.2, d2[1], .6, 1.4, 2.2); B.cyl(d2[0] + 1.6, d2[1] + .5, .6, 1.1, 1.8);                                // storage
    for (let i = 0; i < 3; i++) B.box(d3[0] - 2.4 + i * 1.7, d3[1] - 1.5, 1.2, 1.4, 3, .12);                               // solar rows
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) B.box(d3[0] - 1.8 + i * 1.7, d3[1] - 1 + k * 2, .6, .12, .12, .6); });
  const sectorsN = st.mesh(B => { B.box(d4[0] - 2, d4[1] - 1, .6, 1.6, 1.6, 1.3); B.box(d4[0] + .4, d4[1] - 1, .6, 1.6, 1.6, 1.3); B.box(d1[0] - 1.4, d1[1] - 1.4, .6, 2.8, 2.8, .4); });
  const leaf = st.mesh(B => B.box(0, -.09, 0, 1.25, .18, 3.4));
  return q => {
    const F = st.F;
    F.solid(home, 1, CW.white, .45, 3.3); F.solid(homeN, 1, CW.navy, .8, 1.3); F.solid(pads, 1, CW.light, .25, 3.6); F.solid(sectors, 1, CW.white, .5, 3.2); F.solid(sectorsN, 1, CW.navy, .8, 1.3);
    // turbine blades and the drilling rig's lattice as fine engineering lines
    const hub = [d0[0], d0[1] - 1, 8.5]; for (let b = 0; b < 3; b++) { const a = b * 2.094 + q * 1.2; F.beam(hub, [hub[0] + Math.cos(a) * 3.4, hub[1] - .2, hub[2] + Math.sin(a) * 3.4], .16, CW.white); }
    const rb = [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]; rb.forEach(([x, y], i) => { const [x2, y2] = rb[(i + 1) % 4];
      F.beam([d1[0] + x, d1[1] + y, 1], [d1[0] + x * .25, d1[1] + y * .25, 9], .12, CW.navy);
      for (let h = 0; h < 4; h++) { const f = h / 4, f2 = (h + 1) / 4, s = 1 - .75 * f, s2 = 1 - .75 * f2; F.beam([d1[0] + x * s, d1[1] + y * s, 1 + 8 * f], [d1[0] + x2 * s2, d1[1] + y2 * s2, 1 + 8 * f2], .06, CW.navy); } });
    dest.forEach(([x, y, a], k) => {
      const t0 = .06 + k * .15, p = win(q, t0, t0 + .32), dir = [Math.cos(a), Math.sin(a)], perp = [-dir[1], dir[0]];
      const from = [dir[0] * 5, dir[1] * 5, .15], to = [x - dir[0] * 3.2, y - dir[1] * 3.2, .15], door = [dir[0] * DOOR, dir[1] * DOOR];
      // door frame: two posts and a lintel across the path
      const L = [door[0] + perp[0] * 1.4, door[1] + perp[1] * 1.4], Rr = [door[0] - perp[0] * 1.4, door[1] - perp[1] * 1.4];
      F.beam([L[0], L[1], 0], [L[0], L[1], 3.8], .32, CW.navy); F.beam([Rr[0], Rr[1], 0], [Rr[0], Rr[1], 3.8], .32, CW.navy); F.beam([L[0], L[1], 3.8], [Rr[0], Rr[1], 3.8], .32, CW.navy);
      const open = sm(clamp((p - .3) / .25)) * 1.45, ang = -Math.atan2(perp[1], perp[0]);
      F.solid({ ...leaf, anchor: [L[0], L[1]] }, 1, CW.white, .45, 3.2, ang + Math.PI - open);
      F.solid({ ...leaf, anchor: [Rr[0], Rr[1]] }, 1, CW.white, .45, 3.2, ang + open);
      F.beam(from, to, .26, CW.gold, p); if (p > .98) F.node([x, y, 1.4], .9, CW.gold);
    });
    return { target: [0, 1, 1.5], dist: 27, el: .72, az: -.4 + q * .35 };
  };
}

/* 03 — Grow with permanent capital behind you: a deep foundation, a building rising floor by floor, wings and a runway */
function sceneCapital(st) {
  const found = st.mesh(B => { B.box(-9, -7, -3, 18, 14, 3); }), piles = st.mesh(B => { for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) B.cyl(-6.5 + i * 4.3, -4.5 + k * 4.5, -9, .55, 6, 14); });
  const floors = [...Array(9)].map((_, i) => st.mesh(B => B.box(-4, -3, i * 1.05, 8, 6, .8), 0, 0));
  const bands = [...Array(9)].map((_, i) => st.mesh(B => B.box(-4.1, -3.1, i * 1.05 + .8, 8.2, 6.2, .25), 0, 0));
  const wings = [st.mesh(B => B.box(4.4, -3, 0, 4.4, 4.2, 2.6), 6.6, -.9), st.mesh(B => B.box(-8.6, -1.2, 0, 4.2, 5, 3.6), -6.5, 1.3), st.mesh(B => B.box(-2.6, 3.4, 0, 5.2, 2.6, 1.8), 0, 4.7)];
  const runway = st.mesh(B => B.box(0, -1.1, 0, 18, 2.2, .12), 9, 0);
  return q => {
    const F = st.F;
    F.solid(piles, 1, CW.navy, .8, 1.2); F.solid(found, 1, CW.navy, .8, 1.3);
    [[-9, -7, 9, -7], [9, -7, 9, 7], [9, 7, -9, 7], [-9, 7, -9, -7]].forEach(e => F.beam([e[0], e[1], .02], [e[2], e[3], .02], .2, CW.gold));   // permanent capital: the gold-edged foundation
    floors.forEach((g, i) => { const a = .04 + i * .065, s = win(q, a, a + .1); F.solid(g, 1, CW.white, .45, 3.3, 0, (1 - s) * -8); F.solid(bands[i], s > .02 ? 1 : 0, CW.navy, .8, 1.3, 0, (1 - s) * -8); });
    wings.forEach((g, i) => F.solid(g, win(q, .58 + i * .1, .72 + i * .1), CW.white, .45, 3.2));
    const r = win(q, .2, .95); F.solid(runway, r, CW.light, .25, 3.6);
    for (let i = 0; i < 8; i++) F.beam([2 + i * 2.2, 0, .14], [3.2 + i * 2.2, 0, .14], .14, CW.navy, clamp(r * 8 - i));
    return { target: [3.5, 0, 2.5], dist: 21, el: .5, az: -.95 + q * .35 };
  };
}

/* 04 — Join a network of founders already playing at this level: peer companies, yours joins, links form */
function sceneNetwork(st) {
  const R = 12.5, P = [...Array(6)].map((_, k) => { const a = k * Math.PI / 3 + Math.PI / 6; return [Math.cos(a) * R, Math.sin(a) * R]; });
  const pad = (x, y) => B => B.box(x - 3, y - 3, 0, 6, 6, .7);
  const peers = P.slice(0, 5).map(([x, y], k) => st.mesh(B => { pad(x, y)(B);
    if (k === 0) { B.cyl(x - 1, y, .7, .8, 4.5); B.cyl(x + 1.4, y + .8, .7, .9, 1.6); }
    if (k === 1) { B.cyl(x - 1, y - .6, .7, 1.3, 2); B.cyl(x + 1.4, y + .9, .7, 1, 1.6); }
    if (k === 2) { B.box(x - 1.5, y - 1.5, .7, 3, 3, 3.6); }
    if (k === 3) { B.cyl(x, y, .7, .25, 6, 12); B.box(x - .9, y - .4, 6.7, 1.8, .8, .7); }
    if (k === 4) { B.box(x - 2.2, y - 1, .7, 4.4, 2, .2); B.box(x - 2.2, y - 1, 2.3, 4.4, 2, .2); } }, x, y));
  const peersN = P.slice(0, 5).map(([x, y], k) => st.mesh(B => { if (k === 1 || k === 4) B.box(x - .8, y - .8 + (k === 4 ? 1.6 : 0), .7, 1.6, 1.6, 1.4); if (k === 2) B.box(x - 1.6, y - 1.6, 4.3, 3.2, 3.2, .3); }, x, y));
  const [yx, yy] = P[5], yours = st.mesh(B => { pad(yx, yy)(B); B.cyl(yx - 1.2, yy - .4, .7, 1, 5); B.cyl(yx + 1.3, yy + .6, .7, 1.2, 2.2); }, yx, yy);
  const yoursN = st.mesh(B => B.box(yx + .2, yy - 2.2, .7, 2.2, 1.6, 1.3), yx, yy);
  const pairs = []; for (let i = 0; i < 6; i++) for (let k = i + 1; k < 6; k++) pairs.push([i, k]);
  return q => {
    const F = st.F;
    peers.forEach(g => F.solid(g, 1, CW.white, .45, 3.3)); peersN.forEach(g => F.solid(g, 1, CW.navy, .8, 1.3));
    const j = win(q, .05, .35), off = (1 - j) * 14, dx = Math.cos(Math.PI * 11 / 6) * off, dy = Math.sin(Math.PI * 11 / 6) * off;
    F.solid({ ...yours, anchor: [yx + dx, yy + dy] }, 1, CW.white, .45, 3.3); F.solid({ ...yoursN, anchor: [yx + dx, yy + dy] }, 1, CW.navy, .8, 1.3);
    pairs.forEach(([a, b], i) => { const t0 = .34 + i * .035, g = win(q, t0, t0 + .14); if (g <= 0) return;
      const pa = [P[a][0] + (a === 5 ? dx : 0), P[a][1] + (a === 5 ? dy : 0), 1.2], pb = [P[b][0] + (b === 5 ? dx : 0), P[b][1] + (b === 5 ? dy : 0), 1.2];
      const near = Math.abs(a - b) === 1 || Math.abs(a - b) === 5; F.beam(pa, pb, near ? .2 : .1, near ? CW.gold : CW.navy, g); });
    P.forEach(([x, y], k) => F.node([x + (k === 5 ? dx : 0), y + (k === 5 ? dy : 0), 1.3], .55 * win(q, .3, .5), CW.gold));
    return { target: [0, 0, 1.5], dist: 24, el: .78, az: -.3 + q * .4 };
  };
}

function createWorks(canvas, kind) {
  const st = makeStage(canvas); if (!st) return null;
  const scene = ({ growth: sceneGrowth, doors: sceneDoors, capital: sceneCapital, network: sceneNetwork })[kind](st);
  return { draw: q => st.render(scene(clamp(q))), resize: st.resize, dispose: st.dispose };
}

/* ---------- Hero — industry globe: seven miniature energy environments on one plate inside a wire globe.
   draw(q), q = scroll progress 0..1. Each environment rises from the plate as the previous one sinks into it,
   in a wave from the centre outwards; the globe turns slowly. Fully reversible: every frame is a pure function of q. */
const GLOBE_INDUSTRIES = ['Oil & Gas', 'GCCs', 'Energy Companies', 'Renewables & Utilities', 'Energy ISVs', 'Oil Service', 'Thermal & Power'];
function createGlobe(canvas, opts = {}) {
  const st = makeStage(canvas); if (!st) return null;
  const C = CW, R = 12.6, CZ = 1.9, DR = 11.6, N = GLOBE_INDUSTRIES.length, still = !!opts.still;
  const glass = [.70, .76, .84], steel = [.78, .82, .87], dark = [.09, .15, .25];
  const plate = st.mesh(B => B.cyl(0, 0, -1.2, DR, 1.2, 72));
  const plateTop = st.mesh(B => B.cyl(0, 0, 0, DR - .45, .05, 72));
  const P = [], L = [];
  // part: geometry (world plan coords) that scales about its base point (ax, ay); i = industry index
  const part = (i, ax, ay, col, fn, metal = .5, diff = 3.2) => P.push({ i, g: st.mesh(fn, ax, ay), col, metal, diff, d: clamp(Math.hypot(ax, ay) / DR) });
  const line = (i, a, b, t, c) => L.push({ i, a, b, t, c, d: clamp(Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) / DR) });
  const dome = (B, cx, cy, z, r, n = 7) => { for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI / 2, a1 = (k + 1) / n * Math.PI / 2; B.cyl(cx, cy, z + r * Math.sin(a0), r * Math.cos((a0 + a1) / 2), r * (Math.sin(a1) - Math.sin(a0)) + .01, 28); } };
  const sphere = (B, cx, cy, z, r) => { for (let k = -6; k < 6; k++) { const a0 = k / 6 * Math.PI / 2, a1 = (k + 1) / 6 * Math.PI / 2; B.cyl(cx, cy, z + r * Math.sin(a0), r * Math.cos((a0 + a1) / 2), r * (Math.sin(a1) - Math.sin(a0)) + .01, 28); } };
  const hyper = (B, cx, cy, r0, h) => { const n = 12; for (let k = 0; k < n; k++) { const t = (k + .5) / n, r = r0 * (0.62 + .38 * Math.pow(Math.abs(t - .72) / .72, 1.6) * (t < .72 ? 1 : .9)); B.cyl(cx, cy, k / n * h, r, h / n + .01, 30); } };
  const lattice = (i, x, y, h, w, c) => { const b = w / 2, top = .35; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], k, A) => { const [nx, ny] = A[(k + 1) % 4]; line(i, [x + sx * b, y + sy * b, 0], [x + sx * top, y + sy * top, h], .1, c);
      for (let z = 0; z < h - 1; z += h / 6) { const f0 = z / h, f1 = Math.min(1, (z + h / 6) / h), w0 = b + (top - b) * f0, w1 = b + (top - b) * f1; line(i, [x + sx * w0, y + sy * w0, z], [x + nx * w1, y + ny * w1, z + h / 6], .045, c); } }); };

  /* 01 Oil & Gas — distillation columns, storage tanks, process unit, pipe rack, flare */
  part(0, -4, -2, C.white, B => { B.cyl(-4, -2, 0, .95, 9.5); B.cyl(-4, -2, 9.5, .55, 1.4); [2, 4, 6, 8].forEach(z => B.cyl(-4, -2, z, 1.12, .14)); });
  part(0, -1.6, -3.4, C.white, B => { B.cyl(-1.6, -3.4, 0, .72, 7.2); [2.4, 4.8].forEach(z => B.cyl(-1.6, -3.4, z, .86, .12)); });
  part(0, -2.2, .4, C.light, B => { B.cyl(-2.2, .4, 0, .55, 5.6); });
  part(0, 4.4, 3.4, C.white, B => { B.cyl(4.4, 3.4, 0, 2.1, 2.3, 32); B.cyl(4.4, 3.4, 2.3, 2.15, .12, 32); });
  part(0, 4.6, -1.6, C.white, B => { B.cyl(4.6, -1.6, 0, 2.1, 2.3, 32); B.cyl(4.6, -1.6, 2.3, 2.15, .12, 32); });
  part(0, 8.2, 1, C.white, B => { B.cyl(8.2, 1, 0, 1.4, 1.9, 28); });
  part(0, -6.4, 3.6, C.light, B => { B.box(-8.6, 2.2, 0, 4.6, 3, 2.1); B.box(-8.2, 2.6, 2.1, 1.6, 1.6, 1.2); });
  part(0, -1, 4.4, dark, B => { B.box(-5, 4, 1.7, 8.4, .7, .22); [-4.6, -2.6, -.6, 1.4, 3].forEach(x => B.box(x, 4, 0, .2, .7, 1.7)); }, .8, 1.4);
  part(0, -6.8, -5.2, steel, B => { B.cyl(-6.8, -5.2, 0, .22, 10.5); });
  [[[-4, -2, .9], [-1.6, -3.4, .9]], [[-1.6, -3.4, .6], [2.5, -1.6, .6]], [[-2.2, .4, .7], [2.4, 3.4, .7]], [[-6.4, 2.6, 1.2], [-4, -1.1, 1.2]], [[-4, 4.4, 1.95], [3.3, 4.4, 1.95]]]
    .forEach(([a, b]) => line(0, a, b, .2, C.pipe));
  line(0, [-6.8, -5.2, 10.5], [-6.8, -5.2, 10.9], .5, C.gold);

  /* 02 GCCs — capability-centre campus: office towers with floor bands, podium, engineering block */
  part(1, -3.4, -2.6, glass, B => B.box(-5.4, -4.6, 0, 4, 4, 10.5), .7, 2.6);
  part(1, -3.4, -2.6, C.white, B => { for (let z = 1.2; z < 10.5; z += 1.3) B.box(-5.5, -4.7, z, 4.2, 4.2, .2); B.box(-5.6, -4.8, 10.5, 4.4, 4.4, .35); });
  part(1, 2.8, -3.6, glass, B => B.box(1.1, -5.3, 0, 3.4, 3.4, 7.6), .7, 2.6);
  part(1, 2.8, -3.6, C.white, B => { for (let z = 1.1; z < 7.6; z += 1.3) B.box(1, -5.4, z, 3.6, 3.6, .2); B.box(.9, -5.5, 7.6, 3.8, 3.8, .3); });
  part(1, 3.4, 2.6, C.light, B => { B.box(.4, 1, 0, 6.4, 3.2, 3.6); B.box(.2, .8, 3.6, 6.8, 3.6, .3); });
  part(1, 3.4, 2.6, glass, B => { [1.2, 2.4].forEach(z => B.box(.35, .95, z, 6.5, 3.3, .5)); }, .7, 2.6);
  part(1, -4.6, 3.6, C.white, B => { B.box(-8, 2.2, 0, 6.8, 3.4, 1.6); B.box(-7.6, 2.6, 1.6, 2.2, 2.6, 1.6); });
  part(1, -.4, 6.4, steel, B => { [-3, -1.2, .6, 2.4].forEach(x => B.cyl(x, 6.6, 0, .45, 1)); });
  line(1, [-8.6, .4, .08], [7.6, .4, .08], .14, C.gold);

  /* 03 Energy Companies — gas processing terminal: spherical storage, process trains, control building, export line */
  part(2, -4.2, -2.4, C.white, B => { sphere(B, -4.2, -2.4, 3, 2.3); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => B.cyl(-4.2 + a * 1.4, -2.4 + b * 1.4, 0, .16, 2.4, 10)); });
  part(2, .6, -4.4, C.white, B => { sphere(B, .6, -4.4, 2.6, 2); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => B.cyl(.6 + a * 1.2, -4.4 + b * 1.2, 0, .14, 2, 10)); });
  part(2, 4.4, 1.6, C.light, B => { B.box(2, -.4, 0, 5, 4, 2.6); B.cyl(3, .6, 2.6, .5, 3.4); B.cyl(5.4, 1.8, 2.6, .5, 2.2); B.box(6.6, -.2, 0, 1.6, 1.6, 4.2); });
  part(2, -3.4, 4.6, C.white, B => { B.box(-6, 3.4, 0, 5.2, 2.4, 3); B.box(-5.6, 3.8, 3, 1.4, 1.4, .9); });
  part(2, 1.4, 5.4, dark, B => { B.box(0, 4.6, 0, 3, 1.6, 1.2); }, .8, 1.4);
  part(2, -7.6, .6, steel, B => { B.cyl(-7.6, .6, 0, .35, 8.6); });
  [[[-4.2, -2.4, .5], [2, 1.2, .5]], [[.6, -4.4, .5], [3, -.4, .5]], [[7, 1.6, .9], [9.8, 1.6, .9]], [[-2.2, -1, .5], [-3.4, 3.4, .5]]].forEach(([a, b]) => line(2, a, b, .2, C.pipe));

  /* 04 Renewables & Utilities — wind turbines, solar farm, substation, transmission line */
  const TURB = [[-5.6, -4.4, 10], [-1.4, -6.6, 8.6], [-7.6, .6, 9]];
  TURB.forEach(([x, y, h]) => { part(3, x, y, C.white, B => { B.cyl(x, y, 0, .3, h, 18); B.cyl(x, y, h - .15, .17, .1, 12); B.box(x - .45, y - .2, h - .1, 1.6, .8, .7); }); });
  part(3, 3.6, -1.6, dark, B => { for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) B.box(.6 + c * 3.4, -5.6 + r * 1.55, .6, 3, 1, .1); }, .85, 1.2);
  part(3, 3.6, -1.6, steel, B => { for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) B.box(1.9 + c * 3.4, -5.3 + r * 1.55, 0, .15, .15, .6); });
  part(3, 3.4, 4.6, C.light, B => { B.box(1.6, 3.4, 0, 3.6, 2.6, .3); [2.4, 3.6, 4.8].forEach(x => B.cyl(x, 4.7, .3, .45, 1.4)); B.box(5.6, 3.8, 0, 1.8, 1.4, 1.8); });
  lattice(3, -1.8, 5.6, 7, 1.4, C.navy); lattice(3, -6.4, 6.2, 6.4, 1.3, C.navy);
  line(3, [-1.8, 5.6, 6.6], [-6.4, 6.2, 6], .05, C.navy); line(3, [-1.8, 5.6, 6.6], [3.4, 4.6, 1.7], .05, C.navy);

  /* 05 Energy ISVs — data center halls with rooftop cooling, software engineering office, comms mast, fibre */
  part(4, -3.6, -3, C.white, B => { B.box(-7.4, -5, 0, 7.6, 4, 2.6); B.box(-7.4, -.4, 0, 7.6, 3, 2.2); });
  part(4, -3.6, -3, dark, B => { for (let k = 0; k < 5; k++) B.box(-6.9 + k * 1.45, -4.3, 2.6, 1, 2.6, .5); for (let k = 0; k < 5; k++) B.box(-6.9 + k * 1.45, .2, 2.2, 1, 1.8, .4); }, .8, 1.4);
  part(4, 4, 2.4, glass, B => B.box(2, .4, 0, 4.2, 4, 6.4), .7, 2.6);
  part(4, 4, 2.4, C.white, B => { for (let z = 1.2; z < 6.4; z += 1.3) B.box(1.9, .3, z, 4.4, 4.2, .18); B.box(1.8, .2, 6.4, 4.6, 4.4, .3); });
  part(4, 4.2, -4, C.light, B => { [[2.6, -5.4], [4.4, -5.4], [2.6, -3.4], [4.4, -3.4]].forEach(([x, y]) => B.cyl(x, y, 0, .75, 1.4)); });
  lattice(4, 7.4, -1, 9, 1, C.navy);
  [[[-3.6, -1, .08], [2, 2.4, .08]], [[-3.6, -1, .08], [3.4, -4.4, .08]], [[6, 2.4, .08], [7.4, -1, .08]], [[-7.6, 1.6, .08], [-3.6, -1, .08]]].forEach(([a, b]) => line(4, a, b, .12, C.gold));

  /* 06 Oil Service — drilling rig with derrick, pipe yard, mud tanks, service sheds, field trucks */
  part(5, -1.4, -1.4, C.light, B => { B.box(-3.4, -3.4, 0, 4, 4, 1.8); B.box(-3.8, -3.8, 1.8, 4.8, 4.8, .3); B.box(-.4, -2.8, 2.1, 1.4, 1.2, 1); });
  lattice(5, -1.4, -1.4, 12, 3.2, C.navy);
  line(5, [-1.4, -1.4, 12], [-1.4, -1.4, 12.6], .3, C.gold);
  part(5, 4.6, -3, steel, B => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) B.box(2.4 + r * .25, -4.6 + k * .55 + r * .27, r * .42, 4.6, .42, .4); });
  part(5, 3.8, 2.8, C.white, B => { [1.6, 3.4, 5.2].forEach(x => B.box(x, 2, 0, 1.5, 2.6, 1.5)); });
  part(5, -5.6, 3.6, C.white, B => { B.box(-8, 2.4, 0, 4.8, 2.8, 2.4); B.box(-8.2, 2.2, 2.4, 5.2, 3.2, .25); });
  part(5, -6.4, -4.6, dark, B => { B.box(-7.6, -5, 0, 1.2, 1, 1.1); B.box(-6.3, -5, 0, 2.8, 1, 1.2); }, .8, 1.4);
  part(5, 1.6, 6.2, dark, B => { B.box(.6, 5.8, 0, 1.1, 1, 1.1); B.box(1.8, 5.8, 0, 2.6, 1, 1.3); }, .8, 1.4);
  [[[-1.4, -1.4, .3], [3.4, 2.4, .3]], [[.6, 1.2, .2], [1.6, 3, .2]]].forEach(([a, b]) => line(5, a, b, .18, C.pipe));

  /* 07 Thermal & Power — cooling towers, turbine hall, boiler house, chimney, transmission pylons */
  part(6, -4.4, -3.4, C.white, B => hyper(B, -4.4, -3.4, 2.6, 8));
  part(6, .8, -5.2, C.white, B => hyper(B, .8, -5.2, 2.3, 7));
  part(6, 3.6, .8, C.light, B => { B.box(1, -1.2, 0, 6.4, 3.6, 3.4); B.box(1, 2.4, 0, 3, 3, 6.2); B.box(.9, 2.3, 6.2, 3.2, 3.2, .3); });
  part(6, 6.8, 3.6, steel, B => { B.cyl(6.8, 3.6, 0, .55, 11); B.cyl(6.8, 3.6, 10.4, .62, .3); });
  part(6, -4.4, 3.2, dark, B => { B.box(-6.4, 2, 0, 4, 2.4, .3); [-5.6, -4.2, -2.8].forEach(x => B.box(x, 2.5, .3, .9, 1.4, 1.3)); }, .8, 1.4);
  lattice(6, -7.6, 6, 7, 1.4, C.navy); lattice(6, -1.4, 6.6, 7.4, 1.4, C.navy);
  line(6, [-7.6, 6, 6.6], [-1.4, 6.6, 7], .05, C.navy); line(6, [-1.4, 6.6, 7], [3.6, 2.6, 3.4], .05, C.navy);
  line(6, [-4.4, 3.2, .6], [1, -.4, .6], .2, C.pipe);

  // globe: latitude rings and meridians (rotation-invariant, so the turning camera reads as the globe turning)
  const ringPts = (f, n = 56) => { const o = []; for (let k = 0; k <= n; k++) o.push(f(k / n * Math.PI * 2)); return o; };
  const LAT = [-.62, -.3, .3, .62, .9].map(a => ringPts(t => [R * Math.cos(a) * Math.cos(t), R * Math.cos(a) * Math.sin(t), CZ + R * Math.sin(a)]));
  const MER = Array.from({ length: 8 }, (_, m) => { const ph = m / 8 * Math.PI; return ringPts(t => [R * Math.cos(t) * Math.cos(ph), R * Math.cos(t) * Math.sin(ph), CZ + R * Math.sin(t)]); });
  const EQ = ringPts(t => [DR * Math.cos(t), DR * Math.sin(t), .02], 72);

  const wOf = (f, i, d) => { const s = d * .14, a = i === 0 ? 1 : sm(seg(f, i - .62 + s, i - .28 + s)), b = i === N - 1 ? 1 : 1 - sm(seg(f, i + .24 + s, i + .56 + s)); return a * b; };
  const scene = (q, fx) => {
    const F = st.F, f = fx != null ? fx : (N - 1) * sm(seg(q, .03, .93));
    F.solid(plate, 1, C.light, .35, 3.4); F.solid(plateTop, 1, C.white, .3, 3.6);
    EQ.forEach((p, k) => k && F.beam(EQ[k - 1], p, .09, C.gold));
    [...LAT, ...MER].forEach(r => r.forEach((p, k) => k && F.beam(r[k - 1], p, .045, C.pale)));
    P.forEach(o => { const w = wOf(f, o.i, o.d); if (w > .002) F.solid(o.g, w, o.col, o.metal, o.diff); });
    L.forEach(o => { const w = wOf(f, o.i, o.d); if (w > .002) F.beam(o.a, o.b, o.t * (.4 + .6 * w), o.c, w); });
    // turbine blades turn with scroll
    const wt = wOf(f, 3, .5); if (wt > .002) TURB.forEach(([x, y, h], k) => { const hub = [x - .55, y + .2, h + .25]; F.node(hub, .5 * wt, C.white);
      for (let b = 0; b < 3; b++) { const a = f * 2.2 + k * .7 + b * 2.094; F.beam(hub, [hub[0], hub[1] + Math.cos(a) * 3.6 * wt, hub[2] + Math.sin(a) * 3.6 * wt], .16 * wt, C.white); } });
    return { target: [0, 0, CZ - .6], dist: 21, el: .36, az: still ? -.62 : -.95 + f * .14 };
  };
  let last = 0;
  return { draw: q => { last = clamp(q); st.render(scene(last)); },
    // show industry position f directly (0 = Oil & Gas … N-1); fractional values blend between neighbours
    drawAt: f => st.render(scene(0, Math.max(0, Math.min(N - 1, f)))),
    resize: st.resize, dispose: st.dispose, setShift: () => {},
    index: q => Math.round((N - 1) * sm(seg(clamp(q), .03, .93))), names: GLOBE_INDUSTRIES };
}


/* Whom We Serve hero: one energy site that builds itself — refinery, processing plant, pipelines, power station,
   transmission line, wind and solar — then lights up the gold links of the digital systems that run it, while the
   camera drifts round the finished site. Loops every P seconds; draw(t) is a pure function of time. */
function createEcosystem(canvas, opts = {}) {
  const st = makeStage(canvas); if (!st) return null;
  const C = CW, Z = 1, P = 32, still = !!opts.still, BASE = [.07, .13, .22], STEEL = [.6, .66, .74], PANEL = [.16, .26, .4];
  const parts = [];          // [mesh, colour, metal, diffuse, start, end]
  const part = (fn, ax, ay, col, t0, metal = .5, diff = 3.2) => parts.push([st.mesh(fn, ax, ay), col, metal, diff, t0]);
  // site plate
  const plate = st.mesh(B => B.box(0, 0, 0, 64, 38, Z), 32, 19);
  // refinery: columns with platforms, a process unit, storage tanks, a flare
  part(B => { B.cyl(6, 7, Z, 1.25, 10, 28); [3, 6, 8.5].forEach(h => B.cyl(6, 7, Z + h, 1.55, .14, 28)); B.cyl(6, 7, Z + 10, .45, 1.8, 14); }, 6, 7, C.white, 1.6);
  part(B => { B.cyl(9.6, 5.6, Z, .95, 7.6, 24); [2.6, 5.2].forEach(h => B.cyl(9.6, 5.6, Z + h, 1.22, .14, 24)); }, 9.6, 5.6, C.white, 1.9);
  part(B => { B.box(4, 10.5, Z, 8, 4.4, 2.6); B.box(5.4, 11.2, Z + 2.6, 4, 3, 1.4); }, 8, 12.7, C.light, 2.3);
  part(B => B.cyl(2.2, 15.5, Z, .22, 13, 10), 2.2, 15.5, C.white, 2.6);
  part(B => { B.cyl(16, 6, Z, 2.3, 2.9, 32); B.cyl(16, 6, Z + 2.9, 2.36, .12, 32); }, 16, 6, C.white, 2.8);
  part(B => { B.cyl(21, 6, Z, 2.1, 2.6, 32); B.cyl(21, 6, Z + 2.6, 2.16, .12, 32); }, 21, 6, C.white, 3.1);
  part(B => { B.cyl(16, 11.8, Z, 1.6, 2.2, 28); }, 16, 11.8, C.white, 3.3);
  // processing facility: two halls, a stack, and equipment skids
  part(B => { B.box(27, 4, Z, 9, 7, 4.2); B.box(27.6, 4.6, Z + 4.2, 4, 3, 1.2); }, 31.5, 7.5, C.light, 3.6);
  part(B => { B.box(27, 12.6, Z, 6, 4, 2.6); B.cyl(34.6, 14.4, Z, .55, 9, 14); }, 30, 14.6, C.white, 4.1);
  part(B => { [0, 2.4, 4.8].forEach(d => B.box(37.4, 4.2 + d, Z, 1.8, 1.6, 1.3)); }, 38.3, 6.8, STEEL, 4.5, .7, 2);
  // power station: turbine hall, chimney, two cooling towers
  part(B => { B.box(42, 4, Z, 8, 6, 5.2); B.box(42, 10, Z, 4, 3, 3); }, 46, 7, C.light, 7.4);
  part(B => B.cyl(51.5, 6, Z, .75, 15, 16), 51.5, 6, C.white, 7.8);
  [[56, 6.6, 8.2], [56.6, 13.4, 8.6]].forEach(([x, y, t0]) => part(B => { [[2.9, 0], [2.55, 1.3], [2.3, 2.6], [2.2, 3.9], [2.3, 5.2], [2.5, 6.3]].forEach(([r, z]) => B.cyl(x, y, Z + z, r, 1.3, 36)); }, x, y, C.white, t0));
  // solar field
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) part(B => { B.box(37 + c * 4.6, 26 + r * 2.6, Z + .7, 4, 1.6, .16); B.box(38.8 + c * 4.6, 26.6 + r * 2.6, Z, .2, .2, .7); }, 39 + c * 4.6, 26.8 + r * 2.6, PANEL, 9.6 + (r * 3 + c) * .08, .85, 1.6);
  // wind turbine towers and nacelles (blades are drawn as moving beams)
  const TURB = [[7, 28, 13], [15.5, 31.5, 14], [24, 27.5, 13.5]];
  TURB.forEach(([x, y, h], k) => part(B => { B.cyl(x, y, Z, .3, h, 14); B.box(x - .5, y - .35, Z + h - .2, 1.6, .7, .7); }, x, y, C.white, 10.4 + k * .35));
  const ix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // pipelines (navy): a rack along the site, with branches into each unit
  const PIPE = [
    [[4, 19, Z + 1.2], [60, 19, Z + 1.2]], [[4, 19.8, Z + .8], [60, 19.8, Z + .8]],
    [[8, 14.9, Z + 1.2], [8, 19, Z + 1.2]], [[16, 8.3, Z + 1.2], [16, 19, Z + 1.2]], [[21, 8.1, Z + 1.2], [21, 19, Z + 1.2]],
    [[30, 16.6, Z + 1.2], [30, 19, Z + 1.2]], [[38.3, 11, Z + .8], [38.3, 19.8, Z + .8]], [[46, 13, Z + 1.2], [46, 19, Z + 1.2]]];
  const RACK = []; for (let x = 6; x <= 58; x += 4) RACK.push(x);
  // transmission line from the power station out to the grid edge
  const PYL = [[48, 33], [55, 33], [62, 33]];
  // digital layer: a gold network above the site, linked down to every facility
  const NET = [[8, 9, 17], [18, 7, 15], [31, 9, 16], [46, 8, 17], [56, 10, 16], [16, 30, 16], [43, 30, 15]];
  const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 3], [2, 6]];
  const DROPS = [[[6, 7, Z + 11.8], 0], [[16, 6, Z + 3], 1], [[31.5, 7.5, Z + 5.4], 2], [[51.5, 6, Z + 15], 3], [[56, 6.6, Z + 7.6], 4], [[15.5, 31.5, Z + 12.4], 5], [[43, 29, Z + .9], 6]];
  const FRAME = [[0, 0, 0], [64, 0, 0], [64, 38, 0], [0, 38, 0], [0, 0, 18], [64, 0, 18], [64, 38, 12], [0, 38, 12]];
  // timeline helpers: build in, hold, settle back (in reverse order) at the end of the loop
  const up = (t, t0, d = 1.4) => { const a = sm(seg(t, t0, t0 + d)), b = 1 - sm(seg(t, P - 3.6 + (20 - t0) * .06, P - 2 + (20 - t0) * .06)); return Math.min(a, b); };   // settles in reverse: digital links first, refinery last
  const scene = t => {
    const F = st.F;
    F.solid(plate, 1, BASE, .55, 2.2);
    // survey grid on the plate (always there: the clean starting environment)
    for (let x = 0; x <= 64; x += 8) F.beam([x, 0, Z + .01], [x, 38, Z + .01], .04, [.2, .3, .44]);
    for (let y = 0; y <= 38; y += 6.33) F.beam([0, y, Z + .01], [64, y, Z + .01], .04, [.2, .3, .44]);
    parts.forEach(([g, c, m, d, t0]) => { const w = up(t, t0); if (w > .002) F.solid(g, w, c, m, d); });
    const pw = k => up(t, 5.2 + k * .35, 1.6);
    PIPE.forEach(([a, b], k) => { const w = pw(k); if (w > .002) F.beam(a, b, .34, STEEL, w); });
    RACK.forEach((x, k) => { const w = up(t, 5 + k * .05, 1); if (w > .002) { F.beam([x, 18.6, Z], [x, 18.6, Z + 1.5 * w], .12, STEEL); F.beam([x, 20.2, Z], [x, 20.2, Z + 1.5 * w], .12, STEEL); F.beam([x, 18.6, Z + 1.5 * w], [x, 20.2, Z + 1.5 * w], .1, STEEL); } });
    PYL.forEach(([x, y], k) => { const w = up(t, 9 + k * .3, 1.2); if (w <= .002) return; const h = 9 * w, top = [x, y, Z + h];
      [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]].forEach(([dx, dy]) => F.beam([x + dx, y + dy, Z], top, .12, C.white));
      F.beam([x, y - 2.4, Z + h * .78], [x, y + 2.4, Z + h * .78], .14, C.white); F.beam([x, y - 1.8, Z + h * .55], [x, y + 1.8, Z + h * .55], .12, C.white); });
    const wire = up(t, 10.6, 1.4); if (wire > .002) [[51.5, 18.8, Z + 4]].concat(PYL.map(([x, y]) => [x, y - 2.4, Z + 9 * .78])).forEach((p, k, a) => { if (k) F.beam(a[k - 1], p, .05, STEEL, wire); });
    // turbine blades, turning slowly (their rotation never stops, so the loop has no seam)
    TURB.forEach(([x, y, h], k) => { const w = up(t, 10.4 + k * .35); if (w <= .02) return; const hub = [x - .6, y, Z + h * w + .15]; F.node(hub, .4 * w, C.white);
      for (let b = 0; b < 3; b++) { const a = (t / P) * Math.PI * 2 * 3 + k * .9 + b * 2.094; F.beam(hub, [hub[0], hub[1] + Math.cos(a) * 5.4 * w, hub[2] + Math.sin(a) * 5.4 * w], .3 * w, C.white); } });
    // gold: the digital systems light up last, link by link, then a slow pulse runs along them
    NET.forEach((p, k) => { const w = up(t, 14 + k * .2, 1); if (w > .002) F.node(p, .62 * w, C.gold); });
    LINKS.forEach(([a, b], k) => { const w = up(t, 14.6 + k * .22, 1.3); if (w > .002) F.beam(NET[a], NET[b], .1, C.gold, w); });
    DROPS.forEach(([p, k], i) => { const w = up(t, 16 + i * .25, 1.4); if (w > .002) F.beam(p, NET[k], .07, C.gold, w); });
    const lit = up(t, 18.5, 1); if (lit > .02) LINKS.forEach(([a, b], k) => { const q = ((t * .16 + k * .37) % 1); F.node(ix(NET[a], NET[b], q), .34 * lit, C.gold); });
    // camera: a slow drift round the site, closing in a little once it is complete
    const ph = (t / P) * Math.PI * 2;
    return { target: [32, 19, 4], dist: 60, el: .52 + .05 * Math.sin(ph), az: still ? -.72 : -.72 + .34 * Math.sin(ph), pts: FRAME, zoom: 1.14 + .06 * sm(seg(t, 12, 22)) * (1 - sm(seg(t, P - 4, P))) };
  };
  return { draw: t => st.render(scene(still ? 24 : ((t % P) + P) % P)), resize: st.resize, dispose: st.dispose, period: P };
}

/* Shared loop helpers for the build-up scenes below: parts rise in, hold, and settle back in reverse before the loop restarts */
function buildLoop(st, P, opts) {
  const parts = [], still = !!opts.still;
  // part(fn, ax, ay, colour, t0, metal, diffuse, lift): geometry is drawn from z = 0 and lifted to 'lift'
  const part = (fn, ax, ay, col, t0, metal = .5, diff = 3.2, lift = 0) => parts.push([st.mesh(fn, ax, ay), col, metal, diff, t0, lift]);
  const up = (t, t0, d = 1.4) => Math.min(sm(seg(t, t0, t0 + d)), 1 - sm(seg(t, P - 3.4 + (18 - t0) * .06, P - 1.8 + (18 - t0) * .06)));
  const drawParts = t => parts.forEach(([g, c, m, d, t0, lift]) => { const w = up(t, t0); if (w > .002) st.F.solid(g, w, c, m, d, 0, lift); });
  const time = t => still ? P * .72 : ((t % P) + P) % P;
  return { part, up, drawParts, time };
}
const ix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const BASE = [.07, .13, .22], STEEL = [.6, .66, .74], RACK = [.12, .2, .32];

/* Our Companies: the ScaleIQ group as one campus — a central platform, and around it company sites that each keep their
   own shape: Oges first (offices, engineering hall, server racks, an energy unit), the next companies built in turn,
   and one plot still marked out for the company that joins next. Gold links carry data from the centre to each site. */
function createGroup(canvas, opts = {}) {
  const st = makeStage(canvas); if (!st) return null;
  const C = CW, Z = .8, P = 30, L = buildLoop(st, P, opts), part = L.part;
  const plate = st.mesh(B => B.box(0, 0, 0, 64, 42, Z), 32, 21);
  // centre: the ScaleIQ platform and its core
  part(B => { B.cyl(32, 21, Z, 5.4, .7, 40); }, 32, 21, C.light, .8);
  part(B => { B.cyl(32, 21, Z + .7, 2.4, 5.5, 28); B.cyl(32, 21, Z + 6.2, 2.7, .3, 28); B.cyl(32, 21, Z + 6.5, 1.7, 2.2, 24); }, 32, 21, C.white, 1.3);
  const site = (x, y, t0) => part(B => B.box(x - 8, y - 5.5, Z, 16, 11, .35), x, y, C.light, t0, .35, 3.4);
  // Oges (front left): offices, an engineering hall with server racks, a control screen, and an energy unit
  site(12, 31, 2.2);
  part(B => { B.box(5.5, 27, Z + .35, 6, 4.5, 4.8); B.box(6.5, 27.8, Z + 5.15, 4, 3, 1.4); }, 8.5, 29.2, C.white, 3);
  part(B => B.box(12.5, 27, Z + .35, 6.5, 4.4, 2.4), 15.7, 29.2, C.light, 3.4);
  part(B => { for (let i = 0; i < 6; i++) B.box(12.8 + i * 1.05, 32.4, Z + .35, .7, 1.8, 2.6); }, 15.7, 33.3, RACK, 3.8, .85, 1.6);
  part(B => { B.cyl(17.6, 34.2, Z + .35, .55, 7, 16); B.cyl(19.2, 34.2, Z + .35, 1.1, 1.6, 22); }, 18.4, 34.2, C.white, 4.2);
  // second company (front right): two towers and a data hall
  site(52, 31, 6);
  part(B => { B.box(45, 27, Z + .35, 4, 4, 7.6); B.box(49.6, 27.6, Z + .35, 3.4, 3.4, 5.2); }, 48.6, 29, C.white, 6.8);
  part(B => { B.box(54.5, 27, Z + .35, 6, 4.4, 2.2); for (let i = 0; i < 5; i++) B.box(45.2 + i * 1.1, 32.6, Z + .35, .75, 1.8, 2.4); }, 52, 30.4, RACK, 7.3, .85, 1.6);
  // third company (back left): a long engineering hall and storage
  site(12, 11, 9);
  part(B => { B.box(5, 7.5, Z + .35, 10, 4.5, 2.8); B.box(6, 8.2, Z + 3.15, 8, 3, .8); }, 10, 9.7, C.white, 9.8);
  part(B => { B.cyl(17.2, 9, Z + .35, 1.5, 2.2, 24); B.cyl(17.2, 13, Z + .35, 1.5, 2.2, 24); B.box(5.5, 12.8, Z + .35, 8, 1.4, 1.2); }, 14, 11, C.light, 10.4);
  // the next company (back right): a plot marked out, nothing built yet
  site(52, 11, 12);
  const SITES = [[12, 31], [52, 31], [12, 11], [52, 11]], CORE = [32, 21, Z + 4];
  const ARR = [[12, 31, 3.6], [52, 31, 7.4], [12, 11, 10.6], [52, 11, 12.8]];
  const FRAME = [[0, 0, 0], [64, 0, 0], [64, 42, 0], [0, 42, 0], [0, 0, 12], [64, 0, 12], [64, 42, 9], [0, 42, 9]];
  const scene = t => {
    const F = st.F, up = L.up;
    F.solid(plate, 1, BASE, .55, 2.2);
    for (let x = 0; x <= 64; x += 8) F.beam([x, 0, Z + .01], [x, 42, Z + .01], .04, [.2, .3, .44]);
    for (let y = 0; y <= 42; y += 7) F.beam([0, y, Z + .01], [64, y, Z + .01], .04, [.2, .3, .44]);
    L.drawParts(t);
    // gold links from the core to each company, and light travelling along them
    ARR.forEach(([x, y, t0], k) => { const w = up(t, t0, 1.6); if (w <= .002) return; const a = CORE, b = [x + (x < 32 ? 6 : -6), y + (y < 21 ? 4 : -4), Z + 1.2];
      F.beam(a, b, .1, C.gold, w); if (w > .9) { const q = ((t * .22 + k * .27) % 1); F.node(ix3(a, b, q), .3, C.gold); } });
    // the plot for the next company: gold corner posts and an outline, waiting
    const o = up(t, 13.2, 1.6); if (o > .002) { [[44, 5.5], [60, 5.5], [60, 16.5], [44, 16.5]].forEach(([x, y], k, a) => { F.beam([x, y, Z + .36], [x, y, Z + .36 + 2.6 * o], .22, C.gold); const n2 = a[(k + 1) % 4]; F.beam([x, y, Z + .42], [n2[0], n2[1], Z + .42], .14, C.gold, o); }); }
    // the core's gold crown
    const c = up(t, 1.6); if (c > .002) F.node([32, 21, Z + 9.2], .75 * c, C.gold);
    const ph = (t / P) * Math.PI * 2;
    return { target: [32, 21, 3], dist: 60, el: .55 + .04 * Math.sin(ph), az: opts.still ? -.6 : -.6 + .3 * Math.sin(ph), pts: FRAME, zoom: 1.08 };
  };
  return { draw: t => st.render(scene(L.time(t))), resize: st.resize, dispose: st.dispose, period: P };
}

/* Impact & Growth: digital engineering on top of real operations — field equipment on the ground, an engineering
   platform above it with server racks, and six columns rising from it, one for each area of energy operations the
   group has delivered projects in (heights follow the number of projects). Gold links carry data up through the layers. */
function createGrowth(canvas, opts = {}) {
  const st = makeStage(canvas); if (!st) return null;
  const C = CW, Z = .8, H = 8.5, P = 30, L = buildLoop(st, P, opts), part = L.part;
  const plate = st.mesh(B => B.box(0, 0, 0, 50, 34, Z), 25, 17);
  // ground: field equipment
  part(B => { B.cyl(9, 26, Z, 1.1, 7, 20); B.cyl(12, 25, Z, .8, 5.2, 18); for (let r = 2; r < 7; r += 2) B.cyl(9, 26, Z + r, 1.4, .12, 20); }, 10.5, 25.5, C.white, .8);
  part(B => { B.cyl(38, 27, Z, 2.3, 2.6, 30); B.cyl(43.5, 27.5, Z, 2, 2.3, 30); }, 40.7, 27.2, C.white, 1.2);
  part(B => { B.box(18, 24, Z, 7, 4, 2.4); B.box(27, 25, Z, 5, 3, 1.6); }, 24, 26, C.light, 1.5);
  // the engineering platform, raised on columns
  part(B => B.box(8, 3, 0, 34, 15, .55), 25, 10.5, C.light, 3.2, .35, 3.4, H);
  const PLAT = [8, 3];   // platform corner in plan
  // server racks along the back of the platform
  part(B => { for (let i = 0; i < 10; i++) B.box(11 + i * 2.8, 4, 0, 1.6, 2.2, 2.6); }, 24.4, 5.1, RACK, 4.2, .85, 1.6, H + .55);
  // six columns, one per area, heights by projects delivered (1, 5, 2, 5, 3, 1)
  const N = [1, 5, 2, 5, 3, 1];
  const colXY = i => [PLAT[0] + 5 + i * 4.8, PLAT[1] + 10];
  N.forEach((k, i) => { const [x, y] = colXY(i); part(B => B.box(x - 1.3, y - 1.3, 0, 2.6, 2.6, 2.2 + k * 1.6), x, y, C.white, 5.2 + i * .45, .5, 3.2, H + .55); });
  const FRAME = [[0, 0, 0], [50, 0, 0], [50, 34, 0], [0, 34, 0], [8, 3, H + 12], [42, 3, H + 12], [42, 18, H + 12], [8, 18, H + 12]];
  const scene = t => {
    const F = st.F, up = L.up;
    F.solid(plate, 1, BASE, .55, 2.2);
    for (let x = 0; x <= 50; x += 6.25) F.beam([x, 0, Z + .01], [x, 34, Z + .01], .04, [.2, .3, .44]);
    for (let y = 0; y <= 34; y += 6.8) F.beam([0, y, Z + .01], [50, y, Z + .01], .04, [.2, .3, .44]);
    // platform legs
    const lg = up(t, 2.6, 1.2); if (lg > .002) [[8.6, 3.6], [41.4, 3.6], [41.4, 17.4], [8.6, 17.4]].forEach(([x, y]) => F.beam([x, y, Z], [x, y, Z + (H - Z) * lg], .34, STEEL));
    L.drawParts(t);
    // gold data links: from the field equipment up to the platform, and from the racks to each column
    const src = [[9, 26, Z + 7], [21.5, 24, Z + 2.4], [38, 27, Z + 2.6]], dst = [[13, 18, H + .3], [25, 18, H + .3], [37, 18, H + .3]];
    src.forEach((a, k) => { const w = up(t, 7.8 + k * .3, 1.6); if (w <= .002) return; F.beam(a, dst[k], .09, C.gold, w); if (w > .9) F.node(ix3(a, dst[k], ((t * .25 + k * .3) % 1)), .28, C.gold); });
    N.forEach((k, i) => { const [x, y] = colXY(i), w = up(t, 9.4 + i * .2, 1.2); if (w <= .002) return; const top = [x, y, H + .55 + 2.2 + k * 1.6];
      F.beam([x, 6.2, H + 3.2], [x, y - 1.3, H + 2], .07, C.gold, w); F.node(top, .55 * w, C.gold); });
    const ph = (t / P) * Math.PI * 2;
    return { target: [25, 15, 6], dist: 60, el: .42 + .05 * Math.sin(ph), az: opts.still ? -.55 : -.55 + .3 * Math.sin(ph), pts: FRAME, zoom: 1.38 };
  };
  return { draw: t => st.render(scene(L.time(t))), resize: st.resize, dispose: st.dispose, period: P };
}

/* Digital engineering centre: an engineering floor (desks with screens and a video wall), a server hall, and the field
   assets they run (a drilling rig, a refinery unit, tanks), joined by gold data links. Variants frame different parts:
   'wide' (whole site, panoramic), 'team' (the engineering floor), 'hall' (the server hall), 'stack' (field to hall). */
function createDigital(canvas, opts = {}) {
  const st = makeStage(canvas); if (!st) return null;
  const C = CW, Z = .8, P = 30, L = buildLoop(st, P, opts), part = L.part, v = opts.variant || 'wide';
  const plate = st.mesh(B => B.box(0, 0, 0, 66, 36, Z), 33, 18);
  // engineering floor (left): a floor slab, four rows of desks with twin screens, and a video wall
  part(B => B.box(3, 4, Z, 22, 18, .3), 14, 13, C.light, .8, .35, 3.4);
  for (let r = 0; r < 4; r++) part(B => { for (let c = 0; c < 3; c++) { const x = 5 + c * 6.6, y = 8 + r * 3.6; B.box(x, y, Z + .3, 4.6, 1.4, .9); B.box(x + .5, y + .1, Z + 1.2, 1.6, .16, 1.1); B.box(x + 2.4, y + .1, Z + 1.2, 1.6, .16, 1.1); } }, 13, 8.7 + r * 3.6, C.white, 1.6 + r * .3);
  part(B => { B.box(5, 4.6, Z + .3, 17, .5, 4.8); }, 13.5, 4.85, RACK, 1.3, .85, 1.6);
  // server hall (centre back): a building with rows of racks inside, cooling units on the roof
  part(B => { B.box(29, 3, Z, 15, 11, .3); }, 36.5, 8.5, C.light, 2.6, .35, 3.4);
  for (let r = 0; r < 3; r++) part(B => { for (let c = 0; c < 6; c++) B.box(30.2 + c * 2.25, 4.4 + r * 3.3, Z + .3, 1.5, 2.2, 3.4); }, 36.5, 5.5 + r * 3.3, RACK, 3.2 + r * .3, .85, 1.6);
  part(B => { B.box(29, 14.6, Z, 15, 3.2, 2.4); B.cyl(32, 16.2, Z + 2.4, .9, .8, 16); B.cyl(36.5, 16.2, Z + 2.4, .9, .8, 16); B.cyl(41, 16.2, Z + 2.4, .9, .8, 16); }, 36.5, 16.2, C.white, 4.2);
  // field (right): drilling rig, refinery unit, tanks
  part(B => { B.cyl(54, 8, Z, 1.2, 9, 22); B.cyl(57, 7, Z, .9, 6.5, 18); [3, 6].forEach(h => B.cyl(54, 8, Z + h, 1.5, .14, 22)); B.box(52, 11, Z, 7, 3.6, 2.2); }, 55, 9.5, C.white, 5.6);
  part(B => { B.cyl(52, 26, Z, 2.4, 2.6, 30); B.cyl(58, 27, Z, 2.1, 2.3, 30); }, 55, 26.5, C.white, 6.2);
  const RIG = [62, 18];
  const FR = { wide: [[0, 0, 0], [66, 0, 0], [66, 36, 0], [0, 36, 0], [0, 0, 10], [66, 0, 14], [66, 36, 8], [0, 36, 6]],
    team: [[2, 3, 0], [26, 3, 0], [26, 23, 0], [2, 23, 0], [2, 3, 6], [26, 3, 6], [26, 23, 3], [2, 23, 3]],
    hall: [[27, 1, 0], [46, 1, 0], [46, 19, 0], [27, 19, 0], [27, 1, 7], [46, 1, 7], [46, 19, 6], [27, 19, 6]],
    stack: [[26, 0, 0], [66, 0, 0], [66, 34, 0], [26, 34, 0], [26, 0, 9], [66, 0, 15], [66, 34, 8], [26, 34, 8]] }[v] || null;
  const CAM = { wide: [-.62, .4, 1.5], team: [-.5, .55, 1.75], hall: [-.75, .55, 1.75], stack: [-.9, .48, 1.35] }[v] || [-.62, .4, 1.5];
  const links = [[[54, 8, Z + 9], [36.5, 10, Z + 4.6]], [[55, 26.5, Z + 2.6], [40, 14, Z + 3.5]], [[RIG[0], RIG[1], Z + 12], [44, 9, Z + 4]], [[30, 9, Z + 4], [14, 5, Z + 5]], [[31, 13, Z + 3.6], [20, 16, Z + 2.4]]];
  const scene = t => {
    const F = st.F, up = L.up;
    F.solid(plate, 1, BASE, .55, 2.2);
    for (let x = 0; x <= 66; x += 6) F.beam([x, 0, Z + .01], [x, 36, Z + .01], .04, [.2, .3, .44]);
    for (let y = 0; y <= 36; y += 6) F.beam([0, y, Z + .01], [66, y, Z + .01], .04, [.2, .3, .44]);
    L.drawParts(t);
    // drilling rig: a lattice mast built from beams
    const rw = up(t, 5, 1.6); if (rw > .002) { const [x, y] = RIG, h = 12 * rw, top = [x, y, Z + h];
      [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]].forEach(([dx, dy]) => F.beam([x + dx, y + dy, Z], top, .16, C.white));
      [.3, .55, .78].forEach(f => { const s2 = 1.6 * (1 - f); F.beam([x - s2, y - s2, Z + h * f], [x + s2, y - s2, Z + h * f], .1, C.white); F.beam([x - s2, y + s2, Z + h * f], [x + s2, y + s2, Z + h * f], .1, C.white); }); }
    // pipe rack from the field to the hall
    const pr = up(t, 6.6, 1.6); if (pr > .002) { F.beam([47, 20, Z + 1.4], [62, 20, Z + 1.4], .3, STEEL, pr); F.beam([47, 21, Z + 1], [62, 21, Z + 1], .3, STEEL, pr); }
    // gold data links, then light along them
    links.forEach(([a, b], k) => { const w = up(t, 8 + k * .4, 1.5); if (w <= .002) return; F.beam(a, b, .09, C.gold, w); if (w > .9) F.node(ix3(a, b, ((t * .22 + k * .23) % 1)), .3, C.gold); });
    const vw = up(t, 10, 1); if (vw > .002) F.beam([5.6, 4.6, Z + 5.4], [21.4, 4.6, Z + 5.4], .08, C.gold, vw);   // the video wall's gold edge
    const ph = (t / P) * Math.PI * 2;
    return { target: [33, 18, 3], dist: 60, el: CAM[1] + .04 * Math.sin(ph), az: opts.still ? CAM[0] : CAM[0] + .28 * Math.sin(ph), pts: FR, zoom: CAM[2] };
  };
  return { draw: t => st.render(scene(L.time(t))), resize: st.resize, dispose: st.dispose, period: P };
}

return { create, createSite, createWorks, createGlobe, createEcosystem, createGroup, createGrowth, createDigital, seg, pw };
})();


