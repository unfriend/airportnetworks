// The human egg itself, shared by the sets egg and room (EGGK). A helpers file, not a set. One ball, worked out in every pixel by
// where the line of sight runs: the clear shell (zona pellucida), the narrow gap, the cell with its grain and vesicles at their own
// depths, the polar body and a hint of the spindle under it. Lit from behind: light gets weaker and warmer the more cell it crosses.
//   EGGK.prep()               the grain in depth, made at the load, a slice a call (true when done)
//   EGGK.ball(set, o)         a mesh (its set turns material.depthWrite on while it stands there whole: the page's lens takes its focus from the depth); its cell has radius .5, the shell .552 to .70 (a cell of 104 micrometers, a shell of 15 to 17)
//     .material.uniforms: uLit (towards the light behind, xyz, and its strength), uLitC (its color), uFront (light from the seat's side),
//     uShell (0 to 1: the shell and its gap), uDense (how much light the cell takes: 1), uSheen (how much of the surroundings it mirrors: 1), uSolid (in AR: 1 solid, 0 only its light), uTurn (the grain's slow turn), uBody (towards the polar body), uHeart (0: a gold light of its own, from its middle), uWarm (the color of the place it is in: 1 1 1)
// Sizes: refs/life.md of the design (cell about 115 micrometers with its shell's inner edge, shell about 17, gap 5 to 7, no round
// nucleus in an egg this ripe: it is stopped in its second division, the spindle under the polar body).
const EGGK = (() => {
  const N = 64; let tex = null;
  // r: fine grain, g: vesicles (round, with a rim), b: soft clouds, a: a felt of fibers
  AWAY.add('egg grain', function* (N) {
    const A = new Float32Array(N * N * N * 4), M = N - 1; let s = 20261; const r = () => { s = Math.imul(s, 48271) % 2147483647; if (s < 0) s += 2147483647; return s / 2147483647; };
    const each = (x, y, z, R, f) => { const e = Math.ceil(R); for (let k = -e; k <= e; k++) for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const X = Math.floor(x) + i, Y = Math.floor(y) + j, Z = Math.floor(z) + k, d = Math.hypot(X - x, Y - y, Z - z); if (d < R) f(4 * ((X & M) + N * ((Y & M) + N * (Z & M))), d / R); } };
    for (let n = 0; n < 11000; n++) { const w = .35 + .65 * r() * r(); each(r() * N, r() * N, r() * N, 1.3 + 1.1 * r(), (o, d) => { A[o] += w * (1 - d * d) * (1 - d * d); }); if (n % 700 === 0) yield 0; }
    for (let n = 0; n < 46; n++) { const R = 2.4 + 3.6 * r() * r(), w = .6 + .4 * r(); each(r() * N, r() * N, r() * N, R + 1, (o, d) => { const e = d * (R + 1) / R, v = e < .72 ? .34 : Math.max(0, 1 - Math.abs(e - .86) * 5.5); A[o + 1] = Math.max(A[o + 1], w * v); }); }
    yield 0;
    // soft clouds and fibers: a few octaves of a lattice that closes on itself
    const L = [4, 8, 16].map((p, q) => { const g = new Float32Array(p * p * p); for (let i = 0; i < g.length; i++) g[i] = r(); return { p, g }; }), F = [6, 12, 20].map(p => { const g = new Float32Array(p * p * p); for (let i = 0; i < g.length; i++) g[i] = r(); return { p, g }; });
    const at = (l, x, y, z) => { const p = l.p, X = x * p / N, Y = y * p / N, Z = z * p / N, i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), q = t => t * t * (3 - 2 * t), a = q(X - i), b = q(Y - j), c = q(Z - k), g = l.g, v = (e, f, h) => g[(i + e) % p + p * ((j + f) % p + p * ((k + h) % p))], m = (u, w, t) => u + (w - u) * t; return m(m(m(v(0, 0, 0), v(1, 0, 0), a), m(v(0, 1, 0), v(1, 1, 0), a), b), m(m(v(0, 0, 1), v(1, 0, 1), a), m(v(0, 1, 1), v(1, 1, 1), a), b), c); };
    for (let z = 0, o = 0; z < N; z++) { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { A[o + 2] = .55 * at(L[0], x, y, z) + .3 * at(L[1], x, y, z) + .15 * at(L[2], x, y, z); let f = 0; for (let i = 0; i < 3; i++) f = Math.max(f, (1 - Math.abs(2 * at(F[i], x, y, z) - 1) * 3.2) * [1, .85, .7][i]); A[o + 3] = Math.max(0, f); } if (z % 4 === 3) yield 0; }
    const B = new Uint8Array(A.length); let hi = 0; for (let i = 0; i < A.length; i += 4) hi = Math.max(hi, A[i]); for (let i = 0; i < A.length; i++) B[i] = Math.min(255, 255 * (i % 4 === 0 ? A[i] / (hi * .62) : A[i])); yield 0;
    return { d: B };
  }, N);
  function picture(B) {
    const t = new THREE.Data3DTexture(B, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.name = 'egg grain';
    return t;
  }
  function prep(ms = 8) { if (!FX.prep(ms)) return false; if (!tex) { const g = AWAY.take('egg grain', ms); if (g) tex = picture(g.d); } return !!tex; }

  const VS = `
varying vec3 vO, vD; varying float vOn, vNear; varying vec3 vBk; uniform float uAhead;
void main() {
  mat4 W = uSI * modelMatrix; vec3 P = (W * vec4(position, 1.0)).xyz, eye = fxEye();
  vO = (inverse(W) * vec4(eye, 1.0)).xyz; vD = position - vO; vec3 V = eye - P; float d = length(V);
  vBk = fxBack(normalize(mat3(uS) * -V)); vOn = uA * mix(1.0, fxFog(d), uFogK.z); vNear = d;
  // (one depth for the whole ball, a third of the way to its front: a cell that stands before it is drawn whole, one behind it not at all)
  vec3 M = W[3].xyz, F = eye - M; float m = length(F); vec4 c = fxClip(P), c2 = fxClip(M + F / m * min(0.70 * 0.35 * length(W[0].xyz) + uAhead, 0.5 * m)); c.z = c2.z / c2.w * c.w; gl_Position = c;
}`;
  const FS = `
precision highp sampler3D;
varying vec3 vO, vD; varying float vOn, vNear; varying vec3 vBk;
uniform sampler3D uVol; uniform vec4 uLit, uTurn; uniform vec3 uLitC, uFront, uBody, uWarm; uniform float uShell, uStepN, uDense, uSheen, uSolid, uHeart;
const float RC = 0.5, RI = 0.552, RO = 0.70;
vec2 ball(vec3 o, vec3 d, float r) { float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.0) return vec2(1e3, -1e3); h = sqrt(h); return vec2(-b - h, -b + h); }
vec2 egg3(vec3 o, vec3 d, vec3 c, vec3 ax, vec2 r) {   // a flattened (or drawn-out) ball: r.x across, r.y along ax
  vec3 p = o - c; float pa = dot(p, ax), da = dot(d, ax); p += ax * pa * (r.x / r.y - 1.0); vec3 e = d + ax * da * (r.x / r.y - 1.0); float A = dot(e, e), b = dot(p, e), h = b * b - A * (dot(p, p) - r.x * r.x); if (h < 0.0) return vec2(1e3, -1e3); h = sqrt(h); return vec2(-b - h, -b + h) / A; }
mat3 turned() { vec3 a = 2.0 * uTurn.xyz, x = uTurn.x * a, w = uTurn.w * a; float yy = uTurn.y * a.y, yz = uTurn.y * a.z, zz = uTurn.z * a.z; return mat3(1.0 - yy - zz, x.y + w.z, x.z - w.y, x.y - w.z, 1.0 - x.x - zz, yz + w.x, x.z + w.y, yz - w.x, 1.0 - x.x - yy); }
float out1(vec3 q, vec3 d, float r) { float b = dot(q, d); return -b + sqrt(max(b * b - dot(q, q) + r * r, 0.0)); }
void main() {
  mat3 TU = turned(); vec3 o = vO, d = normalize(vD), L = uLit.xyz; vec3 col = vec3(0.0), z = vec3(0.0); float a = 0.0, whole = 1.0;   // (each layer goes through the curve first, then its share of the pixel: the other way round makes hard edges)
  vec2 h0 = ball(o, d, RO * 1.02); if (h0.y < 0.0 || h0.x > 1e2) discard;
  // the shell's outside: a spongy felt, no clean ball
  vec3 p0 = o + d * max(h0.x, 0.0), n0 = normalize(p0), nb = normalize(o - d * dot(o, d)); vec3 t0 = TU * n0; vec4 f0 = textureLod(uVol, t0 * 1.35, 0.0), f1 = textureLod(uVol, t0 * 5.3 + 0.3, 0.0);
  vec4 fb = textureLod(uVol, TU * nb * 1.35, 0.0); float ro = RO * (0.974 + 0.028 * (fb.a * 0.4 + fb.b * 0.6));
  float bO = length(o - d * dot(o, d)), fw = max(fwidth(bO), 1e-5), limb = clamp((ro - bO) / fw * 0.62, 0.0, 1.0);
  vec2 h = ball(o, d, ro); float mu = 0.5 + 0.5 * dot(d, L), fwd = 0.30 + 1.05 * mu * mu * mu; vec3 KL = uLitC * uLit.w, KF = KL * fwd;
  if (h.x < 1e2 && uShell > 0.001) {
    vec3 p = o + d * max(h.x, 0.0), n = normalize(p + 0.022 * (vec3(f0.a, f1.a, f0.b) - 0.4)); vec3 e = refract(d, n, 0.955); if (dot(e, e) < 0.1) e = d;
    vec2 hi = ball(p, e, RI); float len = hi.x < 1e2 ? hi.x : out1(p, e, ro);
    // light that meets the shell's stuff on the way: at three places, each in the shade of the cell where the cell stands before the light
    // (along a straight way the turned place, how far from the middle and how far along the light are all known from the start)
    float sum = 0.0, seen = 0.0, pp = dot(p, p), pe = 2.0 * dot(p, e), pL = dot(p, L), eL = dot(e, L); vec3 tp = TU * p * 3.7, te = TU * e * 3.7;
    for (int i = 0; i < 3; i++) {
      float t = (float(i) + 0.5) / 3.0 * len, rr = pp + t * (pe + t), r = sqrt(rr), felt = textureLod(uVol, tp + te * t, 0.0).a;
      float bq = pL + eL * t, miss = sqrt(max(rr - bq * bq, 0.0)), sh = bq > 0.0 ? 1.0 : smoothstep(RC * 0.80, RC * 1.06, miss);
      float ring = 0.24 + 1.9 * smoothstep(RI + 0.030, RI, r) + 1.1 * smoothstep(ro - 0.055, ro - 0.012, r), w = len / 3.0 * ring * (0.62 + 1.1 * felt) * (0.25 + 0.75 * smoothstep(ro, ro - 0.03, r));
      sum += w; seen += w * mix(0.07, 1.0, sh);
    }
    vec3 lit = KF * seen + uFront * (0.5 * sum); if (hi.x < 1e2) { lit *= 2.0; sum *= 2.0; }
    float wm = smoothstep(-0.75, 0.75, dot(nb, normalize(L - d * dot(L, d) + 1e-4))); col += lit * mix(vec3(0.66, 0.84, 1.22), vec3(1.10, 0.98, 0.84), wm) * (0.30 + 0.34 * wm) * uShell; a = (1.0 - exp(-3.4 * sum)) * 0.76 * uShell;
    { float x = clamp((ro - bO) / 0.030, 0.0, 1.0); x = 1.0 - x; col += KL * mix(vec3(0.10, 0.15, 0.24), vec3(1.0, 0.92, 0.78), wm * wm) * (x * x * (0.10 + 0.95 * wm * wm) * uShell); }
    // what of the light behind comes round through the clear shell, bent: an upside-down gleam on the far limb
    if (hi.x > 1e2) { vec3 x = p + e * len, g = refract(e, -normalize(x), 1.0 / 0.955); if (dot(g, g) > 0.1) { float k = max(dot(normalize(g + (g - d) * 2.2), L), 0.0); k *= k; k *= k; k *= k; col += KL * (0.55 * k * k * smoothstep(0.0, 0.10, len) * uShell); } }
    { float nv = max(-dot(d, normalize(p)), 0.0), u1 = 1.0 - nv, fr = 0.03 + 0.5 * u1 * u1 * u1 * u1 * u1; vec3 R = reflect(d, normalize(p + 0.05 * (vec3(f1.a, f0.a, f1.b) - 0.4))); col += textureLod(uEnv, R, 2.2).rgb * (fr * 0.55 * uShell * smoothstep(0.0, 0.16, len) * uSheen); }
    whole = limb; o = p; d = e;
  }
  col += vec3(1.0, 0.66, 0.34) * (uHeart * 0.13 * uShell * exp(-max(bO - RC, 0.0) * 9.0));
  z = fxFin(col * uWarm * uGain.w);
  // the cell: a hair off the middle, away from the polar body
  vec3 c0 = -uBody * 0.020, O = o - c0; vec2 hc = ball(O, d, RC); float bC = length(O - d * dot(O, d));
  // the polar body, a small lentil in the gap
  vec3 pc = uBody * 0.512; vec2 hp = egg3(o, d, pc, uBody, vec2(0.092, 0.050));
  if (hc.x < 1e2) {
    vec3 p = O + d * hc.x, n = p / RC; vec3 e = refract(d, n, 0.985); float len = out1(p, e, RC), nv = max(-dot(d, n), 0.0);
    const int S = 8; vec3 T = vec3(1.0), sum = vec3(0.0), fr = vec3(0.0);   // (sum: of the light from behind; fr: of the light from the front)
    float reach = min(len, 0.72), pp = dot(p, p), pe = 2.0 * dot(p, e), pL = dot(p, L), eL = dot(e, L); vec3 tp = TU * p, te = TU * e;
    // the spindle's place: smooth, clear of grain, faint threads from pole to pole
    vec2 hs = egg3(p, e, uBody * 0.405 , uBody, vec2(0.052, 0.066)); float sp = hs.x < 1e2 ? smoothstep(0.0, 0.09, hs.y - max(hs.x, 0.0)) : 0.0;
    for (int i = 0; i < S; i++) {
      float u = (float(i) + 0.35) / float(S), t = reach * u * (0.35 + 0.65 * u), dt = reach * (0.35 + 1.3 * u) / float(S); vec4 v = texture(uVol, (tp + te * t) * 3.7 + uStepN * float(i));
      float rr = pp + t * (pe + t), bq = pL + eL * t, r = sqrt(rr) / RC, clear = sp * (hs.x < 1e2 && t > hs.x - 0.02 && t < hs.y + 0.02 ? 1.0 : 0.0);
      float grain = mix(v.r, 0.32, clear), ves = v.g * (1.0 - clear), cort = smoothstep(0.90, 0.985, r) * v.r * 1.1;
      float dens = 2.6 + 4.6 * grain + 2.0 * v.b + 2.2 * cort - 2.4 * ves * step(0.3, 1.0 - ves) ;
      float lq = sqrt(max(bq * bq - rr + RC * RC, 0.0)) - bq; vec3 tl = exp(-lq * uDense * vec3(2.45, 3.25, 4.35) * (0.72 + 0.6 * v.b));
      sum += T * tl * (dt * (0.42 + 1.55 * grain + 2.1 * ves + 0.6 * cort)); fr += T * (dt * (0.35 + 0.9 * grain + 0.9 * ves) * exp(-t * 3.0)); T *= exp(-dt * dens * vec3(0.72, 0.86, 1.06));
    }
    vec3 c = (KF * sum + uFront * fr) * (3.1 * vec3(1.04, 0.99, 0.88));
    if (sp > 0.0) { vec3 q = p + e * max(0.5 * (hs.x + hs.y), 0.0) - uBody * 0.405, s1 = normalize(cross(uBody, vec3(0.3, 1.0, 0.2))), s2 = cross(uBody, s1); float w = max(1.0 - pow(abs(dot(q, uBody)) / 0.07, 2.0), 0.05), g = 0.5 + 0.5 * sin(dot(q, s1) / w * 330.0 + dot(q, s2) / w * 120.0); c *= 1.0 + sp * (0.28 + 0.22 * g); }
    { vec4 f = texture(uVol, tp * 8.7 + 0.41); c *= 0.84 + 0.46 * f.r + 0.30 * f.g; c += vec3(1.0, 0.60, 0.21) * (uHeart * exp(-bC * bC * 7.5) * (0.35 + 0.95 * f.r + 0.5 * f.g)); }
    // the skin of the cell: a fine line of light at its limb
    { float w = 1.0 - nv, wl = w * w * w; float sh = 0.25 + 0.75 * smoothstep(-0.35, 0.25, pL); float lm = max(dot(nb, normalize(L - d * dot(L, d) + 1e-4)), 0.0); c += KF * (0.34 * sh + 1.5 * lm * lm * lm) * wl * wl; vec3 R = reflect(d, normalize(n + 0.06 * (texture(uVol, tp * (1.7 / RC)).rgb - 0.45))); c += textureLod(uEnv, R, 2.6).rgb * ((0.02 + 0.22 * wl * w) * uSheen); }
    float cov = clamp((RC - bC) / fw * 0.6, 0.0, 1.0); col = col * 0.32 + c; z = mix(z, fxFin(col * uWarm * uGain.w), cov); a = mix(a, 1.0, cov);
  }
  if (hp.x < 1e2 && hp.x < hc.x) {
    vec3 p = o + d * hp.x, w = p - pc, n = normalize(w + uBody * dot(w, uBody) * 3.2); float len = hp.y - hp.x, nv = max(-dot(d, n), 0.0), u1 = 1.0 - nv; vec3 q = p + d * min(len * 0.4, 0.03); vec4 v = texture(uVol, TU * q * 3.9 + 0.2), v2 = texture(uVol, TU * p * 1.9 + 0.6);
    vec2 hl = egg3(q, L, pc, uBody, vec2(0.092, 0.050)); float lq = max(hl.y, 0.0), cov = smoothstep(0.0, 0.022, len), core = smoothstep(0.036, 0.016, length(p + d * len * 0.5 - pc - uBody * 0.004));
    vec3 c = KF * exp(-lq * vec3(7.0, 9.5, 13.0)) * (0.20 + 0.42 * v.r + 0.5 * v.g + 0.25 * v2.b) * (1.0 - 0.45 * core) + uFront * (0.35 + 0.5 * v.r); c += KF * 0.34 * u1 * u1 * u1 * (0.3 + 0.7 * smoothstep(-0.4, 0.4, dot(n, L)));
    z = mix(z, fxFin((col * 0.15 + c * vec3(1.08, 0.98, 0.88)) * uGain.w), cov); a = mix(a, 1.0, cov);
  }
  z *= whole; a = clamp(a, 0.0, 1.0) * whole;
  if (uAR > 0.5) { float y = max(z.r, max(z.g, z.b)); gl_FragColor = vec4(z, max(a * mix(min(1.0, y * 1.5), 1.0, uSolid), 0.75 * y)) * vOn; return; }
  gl_FragColor = vec4(z * vOn, a * vOn);
}`;
  function ball(set, o = {}) {
    const v3 = a => ({ value: new THREE.Vector3(...a) });
    const U = FX.own(set, { uVol: { value: tex }, uLit: { value: new THREE.Vector4(-.42, .50, -.76, 1) }, uLitC: v3([1, .80, .56]), uFront: v3([.026, .025, .040]), uBody: v3([.5, .72, .48]), uWarm: v3([1, 1, 1]), uShell: { value: 1 }, uDense: { value: 1 }, uSheen: { value: 1 }, uSolid: { value: 1 }, uAhead: { value: 0 }, uTurn: { value: new THREE.Vector4(0, 0, 0, 1) }, uStepN: { value: .137 }, uHeart: { value: 0 } });
    { const l = U.uLit.value, k = Math.hypot(l.x, l.y, l.z); l.x /= k; l.y /= k; l.z /= k; U.uBody.value.normalize(); }
    const m = new THREE.ShaderMaterial({ name: 'egg-ball', uniforms: U, vertexShader: FX.code.shared + FX.code.vshared + VS, fragmentShader: FX.code.shared + 'uniform highp samplerCube uEnv;\n' + FS }); m.toneMapped = false; FX.over(m); set.mats.push(m);
    const e = new THREE.Mesh(new THREE.IcosahedronGeometry(.70 * 1.045, 5), m); e.renderOrder = o.order === undefined ? 41 : o.order; e.name = 'egg'; return e;
  }

  // ------------------------------------------------------------------ the cells round it --
  // soft living cells, two triangles each, worked out in every pixel: a ball drawn out along its own line and made uneven by the grain
  // picture, so that no two are alike; light from behind shines through them, a nucleus inside. iP: place and half width; iQ: its long line and its half length;
  // iS (bytes): chance, light from behind that reaches it, openness, a free one; iC (bytes): square-root color, how strong its nucleus is
  const VC = `
attribute vec4 iP, iQ, iS, iC; varying vec3 vO, vD, vAx, vBk, vCol, vLL, vN0; varying vec4 vS; varying float vOn, vPxr, vK, vNu; uniform vec4 uLit; uniform vec4 uCell; uniform float uAhead;
CELL_HEAD
void main() {
  vec3 P = iP.xyz, ax = iQ.xyz; float ra = iP.w, rb = iQ.w, on = 1.0, seed = iS.x; vec4 S = iS; vec3 col = iC.rgb * iC.rgb;
  CELL_MOVE
  mat4 W = uSI * modelMatrix; float s = length(W[0].xyz); ra *= s; rb *= s; P = (W * vec4(P, 1.0)).xyz; ax = normalize(mat3(W) * ax);
  vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = ax - F * dot(ax, F); float ls = length(X); X = ls > 1e-3 ? X / ls : normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)); vec3 Y = cross(F, X);   // (the card lies along the cell, and is no longer or wider than it looks from here)
  float big = max(ra, rb) * 1.12, px = fxWide(fxClip(P)); vPxr = ra / px; vec2 hs = 1.12 * vec2(sqrt(mix(ra * ra, rb * rb, min(ls * ls, 1.0))), ra);   // (and half a pixel round it for its soft edge, no more: thousands of cells are a pixel or two wide, and the card's empty rim costs too)
  vec2 c = position.xy * (hs * min(1.0 / sqrt(max(1.0 - big * big / (d * d), 0.05)), 2.0) + 0.55 * px);
  vec3 q = X * c.x + Y * c.y, D = q - E; float k = ra / rb - 1.0;
  vO = (E + ax * dot(E, ax) * k) / ra; vD = (D + ax * dot(D, ax) * k) / ra; vec3 l = uLit.xyz; vLL = (l + ax * dot(l, ax) * k); vK = k; vAx = ax; vS = S; vCol = col; vNu = iC.a; vN0 = F;
  CELL_BACK vOn = uA * mix(1.0, fxFog(d), uFogK.z) * on;
  CELL_LAST
  vec4 c1 = fxClip(P + q), c2 = fxClip(P + F * min(ra * 0.8 + uAhead, 0.5 * d)); c1.z = c2.z / c2.w * c1.w;
  gl_Position = on > 0.002 && ra > 0.10 * px ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}`;
  const FC = `
precision highp sampler3D;
varying vec3 vO, vD, vAx, vBk, vCol, vLL, vN0; varying vec4 vS; varying float vOn, vPxr, vK, vNu;
uniform sampler3D uVol; uniform vec4 uLit, uCell; uniform vec3 uLitC, uFront; uniform float uSolid;
CELL_HEAD
void main() {
  vec3 o = vO, d = vD; float A = dot(d, d), b = dot(o, d), cc = dot(o, o), m2 = cc - b * b / A; if (m2 > 1.7) discard;
  // the ball met once, its skin there read off the grain picture, and met again
  float h = sqrt(max((1.0 - m2) / A, 0.0)); vec3 n1 = normalize(o + d * (-b / A - h)); vec3 sd = vec3(vS.x * 7.31, vS.x * 3.7, vS.x * 11.9);
  vec4 v = textureLod(uVol, n1 * 0.15 + sd, 0.0); float r = 0.88 + (0.40 + 0.34 * vS.w) * (v.b - 0.5) + 0.42 * dot(n1, vAx) * (vS.x - 0.42);
  float miss = sqrt(m2), al = clamp((r - miss) * vPxr + 0.5, 0.0, 1.0); if (al < 0.03) discard;
  h = sqrt(max((r * r - m2) / A, 0.0)); vec3 p = o + d * (-b / A - h); float len = 2.0 * h * sqrt(A);
  vec3 n = normalize(p); n = normalize(n + vAx * dot(n, vAx) * vK); vec4 g = texture(uVol, p * uCell.x + sd); n = normalize(n + uCell.y * (vec3(g.b, g.a, v.a) - vec3(0.5, 0.2, 0.2)));
  vec3 V = -normalize(d - vAx * dot(d, vAx) * (vK / (1.0 + vK))); float nv = clamp(dot(n, V), 0.0, 1.0), u1 = 1.0 - nv, mu = dot(-V, uLit.xyz), fwd = 0.44 + 0.92 * pow(0.5 + 0.5 * mu, 3.0);
  // light from behind, weaker and redder with the way it had inside; the nucleus takes a little more of it
  vec3 q = p + normalize(d) * min(len * 0.35, 0.45); float bl = dot(q, vLL), AL = dot(vLL, vLL), lq = (-bl + sqrt(max(bl * bl - AL * (dot(q, q) - r * r), 0.0))) / AL;
  float nu = 0.0; { vec3 c0 = 0.16 * (vec3(vS.x, v.b, v.a) - 0.4); vec3 oc = o - c0; float bn = dot(oc, d), mn = dot(oc, oc) - bn * bn / A; nu = smoothstep(0.30, 0.20, mn) * vNu; }
  vec3 tl = exp(-lq * uCell.z * vec3(0.42, 0.92, 1.36) * (1.0 + 0.45 * nu));
  vec3 L3 = uLitC * (uLit.w * fwd * vS.y); float side = smoothstep(-0.75, 0.85, dot(n, uLit.xyz)), rim = u1 * u1;
  vec3 c = vCol * L3 * tl * (0.32 + 0.46 * g.r + 0.40 * g.g + 0.22 * v.b) * (1.0 - 0.22 * nu);
  c += mix(vCol, vec3(1.0, 0.95, 0.88), 0.55) * L3 * (rim * (0.02 + 0.98 * side * side * side) * 1.35);
  c += vCol * uFront * (vS.z * (1.6 + 1.6 * nv + 0.6 * g.r));
  c += textureLod(uEnv, reflect(-V, n), 2.2).rgb * ((0.02 + 0.30 * rim * u1) * uCell.w * vS.z);
  CELL_BODY
  c *= uGain.w;
  bool ar = uAR > 0.5; c = fxFin(ar ? c : mix(vBk, c, vOn)); if (ar) al *= vOn * mix(min(1.0, 1.5 * max(c.r, max(c.g, c.b))), 1.0, uSolid); gl_FragColor = vec4(c, al);
}`;
  // o: { move, head, body, last (after the backdrop's share is known), uniforms (shared with a ball's: pass ball.material.uniforms), grain (3), bump (.35), dense (1.5), shine (1) }
  function cells(set, n, o = {}) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const at = {}; for (const k of ['iP', 'iQ']) g.setAttribute(k, new THREE.InstancedBufferAttribute(at[k] = new Float32Array(4 * n), 4)); for (const k of ['iS', 'iC']) g.setAttribute(k, new THREE.InstancedBufferAttribute(at[k] = new Uint8Array(4 * n).fill(255), 4, true));
    const U = FX.own(set, Object.assign({ uVol: { value: tex }, uSolid: { value: 1 }, uAhead: { value: 0 }, uCell: { value: new THREE.Vector4(o.grain || .95, o.bump === undefined ? .30 : o.bump, o.dense || .80, o.shine === undefined ? 1 : o.shine) } }, o.uniforms));
    const put = t => t.split('CELL_HEAD').join(o.head || '').split('CELL_MOVE').join(o.move || '').split('CELL_BODY').join(o.body || '').split('CELL_LAST').join(o.last || '').split('CELL_BACK').join(/\bvBk = /.test(o.last || '') ? '' : 'vBk = fxBack(normalize(mat3(uS) * -E));'), m = new THREE.ShaderMaterial({ name: 'egg-cells', uniforms: U, vertexShader: FX.code.shared + FX.code.vshared + put(VC), fragmentShader: FX.code.shared + 'uniform highp samplerCube uEnv;\n' + put(FC) });
    m.toneMapped = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor; m.alphaToCoverage = true;   // (color as it is; alpha adds up, so a soft edge before the wall lets nothing of your own room through)
    set.mats.push(m); const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.at = at; e.name = 'cells'; return e;
  }
  return { prep, ball, cells, get tex() { return tex; } };
})();
if (typeof module !== 'undefined') module.exports = { EGGK };
