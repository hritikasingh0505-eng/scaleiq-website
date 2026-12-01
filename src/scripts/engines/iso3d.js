/* ISO3D — a small WebGL2 renderer for the site's isometric dioramas.
   Flat-shaded (low-poly) geometry lit by a warm sun with soft PCF shadows, a sky/ground ambient, contact darkening
   near the ground, emissive windows and screens, filmic tone mapping. The camera is a true isometric orthographic view
   whose screen space equals the 2D diorama space (x' = (X − Z)·cos30·U, y' = ((X + Z)/2 − Y)·U), so an SVG overlay with
   the same viewBox lines up exactly with the 3D picture (labels, halos, pins).
   World axes: X and Z on the ground (grid x and grid y), Y up (grid z). */
const ISO3D = (() => {
  const C30 = Math.cos(Math.PI / 6), U = 30;
  const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255); };

  /* ---------- geometry builder ---------- */
  function Mesh() { this.p = []; this.n = []; this.c = []; }
  Mesh.prototype.tri = function (a, b, c, col, e = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (const v of [a, b, c]) { this.p.push(v[0], v[1], v[2]); this.n.push(nx, ny, nz); this.c.push(col[0], col[1], col[2], e); }
  };
  Mesh.prototype.quad = function (a, b, c, d, col, e) { this.tri(a, b, c, col, e); this.tri(a, c, d, col, e); };

  /* ---------- matrices (column-major) ---------- */
  const isoVP = (vb, zc, zr) => { const [x0, y0, w, h] = vb, a = C30 * U * 2 / w, b = U * 2 / h;
    return new Float32Array([a, -.5 * b, -1 / zr, 0, 0, b, -1 / zr, 0, -a, -.5 * b, -1 / zr, 0, -x0 * 2 / w - 1, y0 * 2 / h + 1, zc / zr, 1]); };
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function lightVP(L, bb) { const f = norm(L), r = norm(cross([0, 1, 0], f)), u = cross(f, r);
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) { const p = [bb[i & 1 ? 3 : 0], bb[i & 2 ? 4 : 1], bb[i & 4 ? 5 : 2]], q = [dot(p, r), dot(p, u), dot(p, f)]; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k]); mx[k] = Math.max(mx[k], q[k]); } }
    const sx = 2 / (mx[0] - mn[0]), sy = 2 / (mx[1] - mn[1]), sz = 2 / (mx[2] - mn[2] + 2);
    const ox = -(mx[0] + mn[0]) / 2 * sx, oy = -(mx[1] + mn[1]) / 2 * sy, oz = -((mx[2] + 1) + (mn[2] - 1)) / 2 * sz;
    // rows: r·sx, u·sy, −f·sz (nearer the light = smaller depth)
    return new Float32Array([r[0] * sx, u[0] * sy, -f[0] * sz, 0, r[1] * sx, u[1] * sy, -f[1] * sz, 0, r[2] * sx, u[2] * sy, -f[2] * sz, 0, ox, oy, -oz, 1]); }
  const ident = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  const VS = `#version 300 es
  in vec3 aP; in vec3 aN; in vec4 aC; uniform mat4 uVP, uL, uM; out vec3 vN; out vec4 vC; out vec4 vLP; out vec3 vW;
  void main(){ vec4 w = uM * vec4(aP, 1.); vW = w.xyz; vN = mat3(uM) * aN; vC = aC; vLP = uL * w; gl_Position = uVP * w; }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vN; in vec4 vC; in vec4 vLP; in vec3 vW; uniform sampler2DShadow uS; uniform vec3 uLd; uniform float uTs, uGlow, uDim; uniform vec3 uBg; out vec4 o;
  float shadow(){ vec3 p = vLP.xyz / vLP.w * .5 + .5; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 1.;
    float s = 0.; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) s += texture(uS, vec3(p.xy + vec2(i, j) * uTs, p.z - .0012)); return s / 25.; }
  void main(){
    vec3 n = normalize(vN), base = pow(vC.rgb, vec3(2.2));
    float d = max(dot(n, uLd), 0.), s = d > 0. ? shadow() : 1.;
    vec3 sky = vec3(.78, .84, .93), gnd = vec3(.52, .50, .47);
    vec3 amb = mix(gnd, sky, n.y * .5 + .5) * .5;
    float ao = n.y > .6 ? 1. : mix(.58, 1., smoothstep(0., 1.6, vW.y));
    float side = n.y > .6 ? 1. : .94;
    vec3 c = base * (amb * ao + vec3(1., .95, .86) * 1.5 * d * mix(.18, 1., s)) * side;
    c += base * vC.a * 2.4 * uGlow;
    c = c / (c + vec3(.85)) * 1.5;
    vec3 g = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); float l = dot(g, vec3(.299, .587, .114)); g = mix(vec3(l), g, 1.14) * vec3(1.01, 1., .985); g = mix(g, mix(vec3(l), uBg, .55), uDim); o = vec4(g, 1.); }`;
  const SVS = `#version 300 es
  in vec3 aP; uniform mat4 uL, uM; void main(){ gl_Position = uL * uM * vec4(aP, 1.); }`;
  const SFS = `#version 300 es
  precision mediump float; out vec4 o; void main(){ o = vec4(1.); }`;

  function prog(gl, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); }
    gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aN'); gl.bindAttribLocation(p, 2, 'aC'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }

  /* ---------- renderer: one canvas, one or two worlds (two = before/after split) ---------- */
  function Renderer(canvas, opts = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opts.keep });
    if (!gl) throw new Error('webgl2');
    this.gl = gl; this.cv = canvas; this.P = prog(gl, VS, FS); this.S = prog(gl, SVS, SFS); this.worlds = []; this.vb = [0, 0, 100, 100]; this.split = null; this.glow = 1;
    const SM = this.SM = opts.shadow || 2048; this.dt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.dt);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.dt, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.L = norm([-.5, .92, .72]);
  }
  Renderer.prototype.upload = function (m) { const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [[m.p, 3], [m.n, 3], [m.c, 4]].forEach(([d, k], i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 0, 0); });
    gl.bindVertexArray(null); return { vao, n: m.p.length / 3 }; };
  // world = { mesh: Mesh, dyn: [{ mesh, at(t) → Float32Array model }], bb: [minX, minY, minZ, maxX, maxY, maxZ] }
  Renderer.prototype.add = function (w) { const W = { st: this.upload(w.mesh), dyn: w.dyn.map(d => ({ g: this.upload(d.mesh), at: d.at })), bb: w.bb }; W.LVP = lightVP(this.L, w.bb); this.worlds.push(W); return W; };
  Renderer.prototype.size = function () { const r = this.cv.getBoundingClientRect(), k = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k)); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } };
  Renderer.prototype.setView = function (vb) { this.vb = vb.slice(); };
  Renderer.prototype.drawWorld = function (W, t, scissor) { const gl = this.gl;
    const items = [[W.st, ident(), 0]].concat(W.dyn.map(d => { const r = d.at(t); return r && r.m ? [d.g, r.m, r.dim || 0] : [d.g, r, 0]; }));
    // shadow pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.SM, this.SM); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false);
    gl.useProgram(this.S); gl.uniformMatrix4fv(gl.getUniformLocation(this.S, 'uL'), false, W.LVP);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.4, 2);
    for (const [g, m] of items) { gl.uniformMatrix4fv(gl.getUniformLocation(this.S, 'uM'), false, m); gl.bindVertexArray(g.vao); gl.drawArrays(gl.TRIANGLES, 0, g.n); }
    gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // colour pass
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    if (scissor) { gl.enable(gl.SCISSOR_TEST); gl.scissor(scissor[0], 0, scissor[1], this.cv.height); } else gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.P); const P = this.P, bb = W.bb, zc = (bb[0] + bb[1] + bb[2] + bb[3] + bb[4] + bb[5]) / 2, zr = (bb[3] + bb[4] + bb[5] - bb[0] - bb[1] - bb[2]) / 2 + 2;
    gl.uniformMatrix4fv(gl.getUniformLocation(P, 'uVP'), false, isoVP(this.vb, zc, zr)); gl.uniformMatrix4fv(gl.getUniformLocation(P, 'uL'), false, W.LVP);
    gl.uniform3fv(gl.getUniformLocation(P, 'uLd'), this.L); gl.uniform1f(gl.getUniformLocation(P, 'uTs'), 1.1 / this.SM); gl.uniform1f(gl.getUniformLocation(P, 'uGlow'), this.glow);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.dt); gl.uniform1i(gl.getUniformLocation(P, 'uS'), 0); gl.uniform3fv(gl.getUniformLocation(P, 'uBg'), this.bg || [.96, .97, .98]);
    for (const [g, m, dm] of items) { gl.uniformMatrix4fv(gl.getUniformLocation(P, 'uM'), false, m); gl.uniform1f(gl.getUniformLocation(P, 'uDim'), dm || 0); gl.bindVertexArray(g.vao); gl.drawArrays(gl.TRIANGLES, 0, g.n); }
  };
  Renderer.prototype.draw = function (t = 0) { const gl = this.gl; gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); this.size();
    if (this.worlds.length > 1 && this.split != null) { const sx = Math.round(this.cv.width * this.split);
      if (sx > 0) this.drawWorld(this.worlds[0], t, [0, sx]); if (sx < this.cv.width) this.drawWorld(this.worlds[1], t, [sx, this.cv.width - sx]); }
    else this.drawWorld(this.worlds[0], t); };
  // project a grid point (x, y, z) to the 2D diorama space shared with the SVG overlay
  const P2 = (x, y, z) => [(x - y) * C30 * U, ((x + y) * .5 - z) * U];
  return { Mesh, Renderer, hex, P2, U, C30 };
})();
if (typeof window !== 'undefined') window.ISO3D = ISO3D;
