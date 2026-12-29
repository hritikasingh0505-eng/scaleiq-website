/* Join Us header: navy 3D blocks at different heights behind the words and cards. They rise and settle slowly.
   Only the two navies (#16304B and #0A1726) are used, with a few thin gold edges. Drawn in WebGL by one small shader, no library.
   Without WebGL the header keeps its plain navy background. JOINHERO.mount(view) starts it; it stops by itself when the page changes. */
window.JOINHERO = { mount(view) {
  const hero = view.querySelector('.jx-hero'); if (!hero || hero.querySelector('.jx-3d')) return;
  const cv = document.createElement('canvas'); cv.className = 'jx-3d'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return;

  const FRAG = `precision highp float; uniform vec2 R; uniform float T, S, N;   // canvas size, time, pixels per CSS pixel, 1 on narrow screens
const vec3 A = vec3(.0392, .0902, .149), B = vec3(.0863, .1882, .2941), G = vec3(.847, .698, .353);
const float GAP = .035;
float rnd(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rise(vec2 c) { return mix(smoothstep(-7., 5., (c.x - c.y) * .7071), .75, N); }
float tall(vec2 c) { float k = rise(c), r = rnd(c); return .15 + k * (r * r * 2.1 + .3) + .1 * k * sin(T * .5 + r * 6.283); }
// walks the grid of blocks along a ray and returns the first block it meets
bool trace(vec3 o, vec3 d, int most, out vec3 p, out vec3 n, out vec2 c) {
  vec2 cell = floor(o.xz), st = sign(d.xz), inv = 1. / d.xz, tn = (cell + max(st, 0.) - o.xz) * inv, dt = abs(inv);
  for (int i = 0; i < 34; i++) { if (i >= most) break;
    vec3 a = (vec3(cell.x + GAP, -3., cell.y + GAP) - o) / d, b = (vec3(cell.x + 1. - GAP, tall(cell), cell.y + 1. - GAP) - o) / d, lo = min(a, b), hi = max(a, b);
    float t0 = max(max(lo.x, lo.y), lo.z), t1 = min(min(hi.x, hi.y), hi.z);
    if (t1 > max(t0, 0.) && t0 > .0005) { p = o + d * t0; n = t0 == lo.y ? vec3(0, 1, 0) : (t0 == lo.x ? vec3(-st.x, 0, 0) : vec3(0, 0, -st.y)); c = cell; return true; }
    if (tn.x < tn.y) { cell.x += st.x; tn.x += dt.x; } else { cell.y += st.y; tn.y += dt.y; } }
  return false; }
void main() {
  vec2 u = gl_FragCoord.xy / R, q = (gl_FragCoord.xy - .5 * R) / S * .0116;
  vec3 d = normalize(vec3(-1., -1.05, -1.)), r = normalize(vec3(1, 0, -1)), up = cross(r, d); up = up.y < 0. ? -up : up;
  vec3 o = r * q.x + up * q.y, p, n, col = A; vec2 c; o -= d * ((o.y - 2.8) / d.y);
  if (trace(o, d, 34, p, n, c)) {
    vec3 L = normalize(vec3(.35, .9, -.55)), sp, sn; vec2 sc; float lit = n.y > .5 ? .78 : (n.x > .5 ? .2 : .42), sh = 1., hh = tall(c);
    if (dot(n, L) > 0. && trace(p + n * .004, L, 7, sp, sn, sc)) sh = .55;
    float ao = n.y > .5 ? 1. : smoothstep(-.7, .5, p.y - hh + 1.1); vec2 f = fract(p.xz); float e = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)) - GAP, top = step(.5, n.y);
    col = mix(A * .55, B * 1.12, lit * sh * mix(.55, 1., ao));
    col += B * .42 * sh * (top > .5 ? smoothstep(.03, .006, e) : smoothstep(.03, .0, hh - p.y));
    col = mix(col, G, step(.93, rnd(c + 7.3)) * mix(smoothstep(-1., 3., (c.x - c.y) * .7071), .7, N) * top * smoothstep(.05, .03, e) * .75); }
  vec3 plain = mix(B, A, smoothstep(0., .7, length((u - .8) / vec2(.9, 1.2))));
  float m = mix(smoothstep(.18, .72, u.x + .12 * (.5 - u.y)), smoothstep(.4, .75, 1. - u.y), N);   // quiet behind the words
  col = mix(plain, mix(col, plain, .12), mix(.05, 1., m)) * mix(mix(.72, 1.08, smoothstep(1.15, .1, length(u - vec2(.8, .75)))), 1., N);
  gl_FragColor = vec4(col, 1); }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0, 1); }'], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
  gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = k => gl.getUniformLocation(prog, k), uR = U('R'), uT = U('T'), uS = U('S'), uN = U('N');
  hero.prepend(cv);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let seen = true, last = 0, raf = 0;
  const draw = t => { gl.uniform1f(uT, t / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const size = () => { const w = hero.clientWidth, h = hero.clientHeight, s = Math.min(1.25, devicePixelRatio || 1); if (!w || !h) return;
    cv.width = Math.round(w * s); cv.height = Math.round(h * s); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uS, s); gl.uniform1f(uN, w < 981 ? 1 : 0); draw(last); };
  const ro = new ResizeObserver(size), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen && !still && !raf) raf = requestAnimationFrame(loop); });
  const stop = () => { ro.disconnect(); io.disconnect(); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
  // about 30 pictures a second is enough for such slow movement
  function loop(t) { raf = 0; if (!cv.isConnected) return stop(); if (!seen) return; if (t - last > 32) { last = t; draw(t); } raf = requestAnimationFrame(loop); }
  size(); ro.observe(hero); io.observe(hero);
  addEventListener('hashchange', function gone() { setTimeout(() => { if (!cv.isConnected) { removeEventListener('hashchange', gone); stop(); } }, 1500); });
} };
