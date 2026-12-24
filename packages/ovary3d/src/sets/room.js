// The hall inside a ripe follicle: you float in it. A lit lantern of living tissue: a wall of small round cells in loose piles, some three layers of them, with
// light coming through from outside and the tree of vessels behind them, in deep folds, near on your left and far on your right; the egg in its cloud on
// its hill; the roof that thins, opens and lets the egg out. Written in metres, your seat at the origin (models/room.mjs says how big what is), and hung into the ovary
// at the ovary's own size: its ripe follicle's hollow and this hall are one place, so that one goes in and nothing changes but how near one is.
// room_in: from the ovary's hollow to the hall (a page's camera goes by itself, a headset's seat comes by xr.in); room_thin: the roof grows thin; room_tear: it opens;
// room_out: the egg's way out, 0 on its hill, 1 outside.
SETS.room = function (K) {
  const { THREE, clamp, lerp } = K, PL = OVARY3D_DATA.place.ripe, st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, set = K.newSet('room'), M = MODELS.meta('room'), f = FX.of(set), v3 = a => ({ value: new THREE.Vector3(...a) }), v1 = x => ({ value: x }), V = (...a) => new THREE.Vector3(...a);
  // the hall's size in the ovary, and a view given in the hall's metres as one in the ovary's
  const KO = PL[3] / M.RO, AT = [0, 1, 2].map(i => PL[i] - M.C[i] * KO), view = ([az, el, d, x, y, z]) => [az, el, d * KO, AT[0] + x * KO, AT[1] + y * KO, AT[2] + z * KO], u3 = p => [AT[0] + p[0] * KO, AT[1] + p[1] * KO, AT[2] + p[2] * KO];
  f.fog(1e4, 0);
  // ---- light: G towards the ovary's skin, from where most of it comes through; the opening O, its light and where its beam falls
  const O = V(...M.T), U0 = V(...M.u0), G = V(...M.glow), BK = V(...M.back);
  const Q = { uG: { value: BK.clone().normalize() }, uO: { value: O }, uU0: { value: U0 }, uIn: v1(1), uThin: v1(0), uTear: v1(0), uOpen: v1(0), uBeam: { value: V(0, 1, 0) }, uWide: v1(.1), uTile: { value: SETS.room.tile }, uTree: { value: SETS.room.tree },
    uC: v3(M.C), uPole: v3(M.POLE), uQ1: v3(M.Q1), uQ2: v3(M.Q2), uOut: v1(0), uSmall: v1(0), uWash: v1(0), uShow: v1(1), uPx: { get value() { return K.U.uPx.value * KO; } }, uEgg: { value: V(...M.egg) }, uLamp: v1(1),
    uSh0: { value: new THREE.Vector4(0, 0, 0, .34) }, uSd0: v3([0, 1, 0]), uSh1: { value: new THREE.Vector4(0, 0, 0, .22) }, uSd1: v3([0, 1, 0]) };
  // (a mesh that takes its pixel's width from the shared uniform would take the ovary's: here a pixel is so much wider)
  const mine = e => { for (const m of [].concat(e.material, e.userData.alt || [])) m.uniforms.uPx = Q.uPx; return e; };
  const IN_HOLE = `
uniform vec3 uO, uU0, uC, uPole, uQ1, uQ2, uBeam; uniform float uThin, uTear, uOpen, uWide;
// what the opening's light does at P with normal N: x its straight beam, y the soft light of it all round
vec2 opened(vec3 P, vec3 N) {
  vec3 q = P - uO; float a = dot(q, uU0), b = dot(uBeam, uU0); vec3 s = q - uBeam * (a / b); float r = length(s) / uWide, d2 = dot(q, q);
  vec3 l = q / sqrt(d2 + 1e-4); float face = clamp(dot(N, uBeam) * 0.8 + 0.2, 0.0, 1.0);
  return vec2((1.0 - smoothstep(0.25, 1.45, r)) * face * step(a, 0.05), clamp(-dot(N, l) * 0.7 + 0.3, 0.0, 1.0) * clamp(0.25 - dot(l, uU0), 0.0, 1.0) * uWide * uWide * 5.5 / (0.35 + d2)) * uOpen;
}
`;
  // ---- the wall. All light is worked out before (models/room.mjs): what comes through (T) and what falls on it (E, mostly from D), the egg's own
  // light and the opening's. In a pixel: one look at the picture of piled cells (two where its two charts meet) and two at the vessels behind them
  const SHAFT = `
uniform vec4 uSh0, uSh1; uniform vec3 uSd0, uSd1;   // (two broad shafts of light in the fluid: a point and the width of each, and its way)
float fxErf(float x) { x = clamp(x, -2.6, 2.6); return tanh(1.2 * x + 0.12 * x * x * x); }
float shaft(vec3 o, vec3 d, float t, vec4 c, vec3 ax) { vec3 w = o - c.xyz, a = w - ax * dot(w, ax), b = d - ax * dot(d, ax); float A = max(dot(b, b), 1e-4), k = dot(a, b), s = c.w, r = sqrt(A) * s; return exp(-max(dot(a, a) - k * k / A, 0.0) / (s * s)) * 0.8862 * s / sqrt(A) * (fxErf((t * A + k) / r) - fxErf(k / r)); }
// the fluid between your eye and a place: how much of it, and its light: pale gold towards the bright side, and the shafts
uniform vec3 uG, uEgg; uniform float uLamp, uIn;
vec4 fluid(vec3 eye, vec3 P) { vec3 d = P - eye; float t = length(d); d /= max(t, 1e-3); float a = 1.0 - exp(-0.080 * max(t - 0.9, 0.0)), g = 0.5 + 0.5 * dot(d, uG); g *= g;
  vec3 c = mix(vec3(0.66, 0.31, 0.145), vec3(1.10, 0.56, 0.24), g * g) * a; c += vec3(1.0, 0.50, 0.19) * (0.050 * (shaft(eye, d, t, uSh0, uSd0) + 0.7 * shaft(eye, d, t, uSh1, uSd1)));
  { vec3 e = uEgg - eye; float k = clamp(dot(e, d), 0.0, t), m = length(e - d * k); c += vec3(1.0, 0.62, 0.28) * (uLamp * 0.013 / (0.08 + m * m * 3.0) * smoothstep(0.0, 0.8, k)); }
  return vec4(c * uIn, a); }
`;
  const VW = `
attribute vec2 aN; attribute vec4 aCol, aBake, aX, aL; uniform vec3 uBox0, uBox1;
#ifdef ROOF
attribute vec3 aD; attribute vec4 aDn, aOr; varying vec3 vN0;
#endif
varying vec3 vP, vN, vR, vE, vTr, vDd, vV; varying vec3 vM; varying vec4 vL, vH; varying float vEdge;
${IN_HOLE}${SHAFT}
void main() {
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); float edge = 0.0;
  vR = p;
#ifdef ROOF
  vN0 = n; float o1 = clamp((uTear * 1.55 - aOr.x * 0.55), 0.0, 1.0); o1 = o1 * o1 * (3.0 - 2.0 * o1); p += aD * (2.0 * o1); n = normalize(mix(n, aDn.xyz, o1)); edge = aOr.y;
#endif
  vN = n; vP = p;
  vec3 eye = fxEye(); vV = eye - p; float dist = length(vV);
  vE = aCol.rgb * aCol.rgb * TOP; vTr = aBake.rgb * aBake.rgb * TOP; vM.y = aCol.a; vM.z = aX.y; vEdge = edge;
  vDd = fxOct(aL.xy * 2.0 - 1.0) * aL.z; vec2 op = opened(p, n); vL = vec4(op.x, aX.w * aX.w * 1.5 * uOpen, aX.z * aX.z * 12.0 * uLamp, 0.0);
  vH = fluid(eye, p);
  gl_Position = fxClip(p);
}`;
  const FW = `
#ifdef ROOF
varying vec3 vN0;
#endif
varying vec3 vP, vN, vR, vE, vTr, vDd, vV; varying vec3 vM; varying vec4 vL, vH; varying float vEdge; uniform sampler2D uTile; uniform samplerCube uTree; uniform float uSmall, uWash, uLamp, uIn, uShow;
${IN_HOLE}
uniform vec3 uRose, uEgg;
const float SIDE = 1.0 / 2.2;
// for one of the six: the two directions along its picture, and a place on it
void laid(vec4 q, out vec3 t, out vec3 b) { t = q.xzy; vec3 a = q.x > 0.5 ? vec3(0.0, 0.5257311, 0.8506508 * q.w) : q.y > 0.5 ? vec3(0.5257311, 0.8506508 * q.w, 0.0) : vec3(0.8506508 * q.w, 0.0, 0.5257311); b = cross(a, t); }
vec2 on6(vec3 p, vec3 t, vec3 b, vec4 q) { return vec2(dot(p, t), dot(p, b)) * SIDE + q.xy * vec2(0.37, 0.61) + q.w * 0.19; }
void main() {
  vec3 V = normalize(vV), n = normalize(vN);
#ifdef ROOF
  if (!gl_FrontFacing) n = -n;
#endif
  // the cells: which way each faces there (red, green), how open the place is between them (blue), its own tint and nucleus. Their picture is laid on along the
  // one of six directions (an icosahedron's) nearest to the wall's own there, so that no fold stretches it; where two are as near, cell by cell the higher wins
  vec3 n0 = n;
#ifdef ROOF
  n0 = normalize(vN0);
#endif
  vec3 A = n0.yxz + 1.6180340 * n0.zyx, D6 = n0.yxz - 1.6180340 * n0.zyx, aA = abs(A), aD = abs(D6); vec3 m3 = max(aA, aD); float w1 = max(m3.x, max(m3.y, m3.z)); vec4 q1 = vec4(0.0), q2 = q1; float sg = 1.0;
  if (m3.x == w1) { sg = aA.x > aD.x ? 1.0 : -1.0; q1 = vec4(1.0, 0.0, 0.0, sg); } else if (m3.y == w1) { sg = aA.y > aD.y ? 1.0 : -1.0; q1 = vec4(0.0, 1.0, 0.0, sg); } else { sg = aA.z > aD.z ? 1.0 : -1.0; q1 = vec4(0.0, 0.0, 1.0, sg); }
  { vec3 a1 = aA - q1.xyz * (sg > 0.0 ? 9.0 : 0.0), d1 = aD - q1.xyz * (sg > 0.0 ? 0.0 : 9.0), m = max(a1, d1); float w = max(m.x, max(m.y, m.z)), g; if (m.x == w) { g = a1.x > d1.x ? 1.0 : -1.0; q2 = vec4(1.0, 0.0, 0.0, g); } else if (m.y == w) { g = a1.y > d1.y ? 1.0 : -1.0; q2 = vec4(0.0, 1.0, 0.0, g); } else { g = a1.z > d1.z ? 1.0 : -1.0; q2 = vec4(0.0, 0.0, 1.0, g); } w1 = (w1 - w) * 2.6; }
  vec3 px = dFdx(vR), py = dFdy(vR), ta, tb, ua, ub; laid(q1, ta, tb); vec4 a = textureGrad(uTile, on6(vR, ta, tb, q1), vec2(dot(px, ta), dot(px, tb)) * SIDE, vec2(dot(py, ta), dot(py, tb)) * SIDE); vec3 sl = ta * (a.r * 2.0 - 1.0) + tb * (a.g * 2.0 - 1.0);
  if (w1 < 1.0) { laid(q2, ua, ub); vec4 b = textureGrad(uTile, on6(vR, ua, ub, q2), vec2(dot(px, ua), dot(px, ub)) * SIDE, vec2(dot(py, ua), dot(py, ub)) * SIDE); float k = clamp((a.b - b.b + w1) * 5.0 + 0.5, 0.0, 1.0); k = max(k, w1); sl = mix(ua * (b.r * 2.0 - 1.0) + ub * (b.g * 2.0 - 1.0), sl, k); a = mix(b, a, k); }
  sl -= n * dot(sl, n); float h = a.b, nu = a.a;
  float thin = vM.z * uThin, ao = vM.y; sl *= 1.0 - 0.45 * thin; vec3 N = normalize(sl + n * sqrt(max(1.0 - dot(sl, sl), 0.05))); float nv = clamp(dot(N, V), 0.0, 1.0), fv = max(dot(n, V), 0.0);
  // in a gap light goes from cell to cell and takes their color: the gap is wine, not black
  vec3 gap = pow(vec3(h), vec3(0.75, 1.30, 1.55));
  // the vessels: twigs close behind the membrane, trunks deeper; both slide against the cells as you move, and each cell bends what is seen through it
  vec3 q = vR - uC - sl * 0.016; float iv = 1.0 / max(fv, 0.38); float v1 = textureCube(uTree, q - V * (0.26 * iv)).r, v2 = textureCube(uTree, q - V * (0.085 * iv)).g;
  float lt = dot(vTr, vec3(0.40, 0.45, 0.15)), see = smoothstep(0.01, 0.20, lt), ve = 1.0 - (1.0 - smoothstep(0.02, 0.50, v1) * 0.92) * (1.0 - smoothstep(0.03, 0.42, v2) * 0.80); ve *= see * (1.0 - smoothstep(0.10, 0.45, thin));
  // through the wall
  vec3 thr = vTr * uIn; thr = mix(thr, vec3(1.75, 1.02, 0.42) * (0.55 + 0.45 * uIn), smoothstep(0.0, 0.85, thin)); thr *= mix(vec3(1.0), vec3(0.34, 0.060, 0.060), ve);
  float deep = smoothstep(0.50, 0.97, ao); thr *= (0.30 + 0.70 * deep) * (0.50 + 0.62 * nv) * (0.72 + 0.36 * nu) * mix(vec3(1.0), gap, 0.85);
  // what falls on it, from within
  vec3 e = vE * uIn * max(1.0 + 1.7 * dot(N - n, vDd), 0.0); vec3 Lp = uEgg - vP; Lp = normalize(Lp); float lp = max(dot(N, Lp) + 0.25, 0.0) / max(dot(n, Lp) + 0.25, 0.30);
  e += vec3(1.0, 0.72, 0.42) * (vL.z * lp * 0.32);
  vec3 lo = normalize(uO - vP); e += uRose * (vL.y * 1.9 * max(dot(N, lo) + 0.2, 0.0) / max(dot(n, lo) + 0.2, 0.3) + vL.x * 1.3 * clamp(dot(N, uBeam) + 0.15, 0.0, 1.0));
  vec3 skin = mix(vec3(0.80, 0.47, 0.34), vec3(0.98, 0.77, 0.58), nu) * mix(vec3(1.0), vec3(0.86, 0.62, 0.55), ve * 0.6);
  vec3 c = skin * e * gap * (0.26 * ao * ao) + thr * 1.55;
  // wet: a small hard glint on a cell here and there, a broad sheen on the whole
  { float dl = length(vDd); vec3 D = vDd / max(dl, 1e-3), H1 = normalize(D + V), H2 = normalize(Lp + V), m = normalize(mix(N, n, 0.6)); float s1 = pow(max(dot(N, H1), 0.0), 90.0), s2 = pow(max(dot(N, H2), 0.0), 110.0), s3 = pow(max(dot(m, H1), 0.0), 14.0), u1 = 1.0 - nv, fr = 0.05 + 0.6 * u1 * u1 * u1 * u1;
    c += (vE * uIn + 0.05) * (dl * (s1 * 2.2 * smoothstep(0.66, 0.80, nu) + s3 * 0.10) * h * h) + vec3(1.0, 0.78, 0.50) * (vL.z * s2 * 0.55 * h * h) + vE * uIn * (fr * 0.35 * h * ao); c += uRose * (pow(max(dot(N, normalize(lo + V)), 0.0), 70.0) * vL.y * 6.0 * h); }
#ifdef ROOF
  c += uRose * (0.55 * uTear * pow(vEdge, 5.0) * (0.5 + 0.8 * h));
#endif
  c = c * (1.0 - vH.a) + vH.rgb;
  // as it comes in over the ovary's hollow it has that hollow's color and its lamp's light; then the light behind it comes up
  if (uSmall > 0.0) { float lam = max(dot(mix(n, N, 0.3), vec3(-0.576, 0.613, 0.540)), 0.0); vec3 old = (vec3(0.66, 0.31, 0.12) * (0.10 + 0.82 * lam) + vec3(0.24, 0.135, 0.085) * max(dot(n, vec3(0.92, 0.1, 0.38)), 0.0)) * ((0.66 + 0.34 * h) * (0.35 + 0.65 * ao)); c = mix(c, old, uSmall); }
  c *= uGain.w;
  if (uWash > 0.0) { float u = 0.5 + 0.5 * dot(normalize(vP), uU0); c = mix(c, mix(vec3(0.36, 0.110, 0.038), vec3(1.7, 0.86, 0.40), u * u * u) * (0.30 + 0.95 * h * ao), 0.84 * clamp(uWash * (0.55 + 0.75 * u * u), 0.0, 1.0)); }
  float here = uShow;
  if (uAR > 0.5) {   // in your own room the hall is an open bowl before you: to the sides the wall comes apart, cell by cell, its creases first
    float m = max(uSmall, smoothstep(0.02, 0.62, dot(normalize(vP), vec3(0.062, 0.139, -0.988)))), on = here * smoothstep(0.0, 0.30, m * 1.35 - 0.46 + (h - 0.45) * 0.75 * (1.0 - m)); gl_FragColor = vec4(fxFin(c) * on, on); return; }
  gl_FragColor = vec4(fxFin(c), here);
}`;
  const W4 = { uRose: v3([1.0, .76, .60]) };
  // (while the hall comes in over the ovary it is laid over what is there; its folds stand before its wall, so its depth goes in first, once, with no color)
  const fades = [], fade = m => { m.toneMapped = false; m.blending = THREE.NoBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.SrcAlphaFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; set.mats.push(m); fades.push(m); return m; };
  const wallMat = (geo, roof) => { const b = geo.userData.box, U = FX.own(set, Object.assign({ uBox0: v3(b[0]), uBox1: v3(b[1]) }, Q, W4)), m = new THREE.ShaderMaterial({ name: roof ? 'room-roof' : 'room-wall', defines: Object.assign({ TOP: M.top.toFixed(3) }, roof ? { ROOF: 1 } : {}), uniforms: U, vertexShader: FX.code.shared + FX.code.vshared + VW, fragmentShader: FX.code.shared + FW }); m.side = roof ? THREE.DoubleSide : THREE.FrontSide; return fade(m); };
  const gw = MODELS.geo('room', 'wall').clone(), gr = MODELS.geo('room', 'roof').clone(); gw.userData = MODELS.geo('room', 'wall').userData; gr.userData = MODELS.geo('room', 'roof').userData;
  const B4 = (n, w, nor = true) => new THREE.BufferAttribute(MODELS.arr('room', n), w, nor); gw.setAttribute('aX', B4('wx', 4)); gw.setAttribute('aL', B4('wd', 4)); gr.setAttribute('aX', B4('rx', 4)); gr.setAttribute('aL', B4('rdr', 4)); gr.setAttribute('aD', B4('rd', 3)); gr.setAttribute('aDn', B4('rn', 4)); gr.setAttribute('aOr', B4('ro', 4));
  const wall = new THREE.Mesh(gw, wallMat(gw)), roof = new THREE.Mesh(gr, wallMat(gr, true)); for (const e of [wall, roof]) { e.frustumCulled = false; e.renderOrder = 41; set.group.add(e); }
  const firstM = new THREE.ShaderMaterial({ name: 'room-first', uniforms: wall.material.uniforms, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, transparent: true, vertexShader: FX.code.shared + FX.code.vshared + `uniform vec3 uBox0, uBox1; void main() { gl_Position = fxClip(uBox0 + position * uBox1); }`, fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }' }); firstM.toneMapped = false; set.mats.push(firstM);
  const first = new THREE.Mesh(gw, firstM); first.frustumCulled = false; first.renderOrder = 40; first.onBeforeRender = r => r.clearDepth();   // (what is on show with it lies behind it, whatever its depth: the ovary's own egg stands in front of this wall)
  set.group.add(first);
  // ---- outside: rose light and, against it, the frilled fringe of the tube, soft as a thing out of focus
  const outM = new THREE.ShaderMaterial({ name: 'room-outside', side: THREE.DoubleSide, uniforms: FX.own(set, Object.assign({ uBox0: { value: null }, uBox1: { value: null } }, Q)), vertexShader: FX.code.shared + FX.code.vshared + `
attribute vec2 aN; attribute vec4 aA, aB; uniform vec3 uBox0, uBox1, uO, uU0; varying vec4 vA, vB; varying vec3 vN, vP; varying float vIn;
void main() {
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); float v = aA.y, ph = aA.w * 6.2831853;
  if (aA.x > 0.5) { vec3 q = p - uO; q -= uU0 * dot(q, uU0); vec3 r = normalize(q), w = cross(uU0, r); float b = v * v; p += uU0 * (b * 0.13 * sin(uT * 0.42 + ph + v * 2.4)) + w * (b * 0.17 * sin(uT * 0.31 + ph * 1.7 + v * 1.6)) + n * (0.028 * v * sin(uT * 0.8 + ph + v * 9.0 + aA.z * 5.0)); }
  vA = aA; vB = aB; vN = n; vP = p; { vec3 e = fxEye(), d = p - e; vec3 q = e + d * (dot(uO - e, uU0) / max(dot(d, uU0), 1e-3)) - uO; vIn = length(q); } gl_Position = fxClip(p);
}`, fragmentShader: FX.code.shared + `
varying vec4 vA, vB; varying vec3 vN, vP; varying float vIn; uniform float uOpen, uWash; uniform vec3 uO, uU0;
void main() {
  vec3 q = vP - uO; float z = dot(q, uU0); q -= uU0 * z; float r = length(q - vec3(0.15, 0.10, 0.0)), g = exp(-r * r * 0.55);
  vec3 sky = mix(vec3(0.30, 0.085, 0.070), vec3(3.4, 2.35, 1.70), g * g), c = sky;
  if (vA.x > 0.5) { float e = vB.z, k = vB.y; vec3 rose = mix(vec3(0.44, 0.070, 0.060), vec3(0.95, 0.34, 0.24), 0.25 + 0.75 * e); float thru = 0.30 + 0.70 * abs(dot(normalize(vN), uU0)); c = rose * (0.16 + 0.75 * g * thru * (0.5 + 0.7 * vB.x)) * (0.45 + 0.55 * k); c += min(sky, vec3(1.25, 0.74, 0.56)) * (0.42 * pow(e, 5.0)); c *= 0.86 + 0.14 * sin(vA.z * 46.0 + 5.0 * sin(vA.y * 6.0)); c = mix(c, min(sky, vec3(1.25, 0.74, 0.56)), 0.05 + 0.18 * smoothstep(0.4, 1.6, z)); }
  float al = vA.x > 0.5 ? smoothstep(0.0, 0.75, vB.w) : 1.0; c *= mix(vec3(0.34, 0.27, 0.24), vec3(1.0), smoothstep(0.15, 0.95, uOpen)); c = mix(c, vec3(2.6, 1.85, 1.18), 0.85 * uWash); al *= 1.0 - (uAR > 0.5 ? smoothstep(0.80, 1.0, vIn) : smoothstep(1.02, 1.12, vIn));   // (nothing of it beside the hall, for an eye that stands behind you or on a narrow page)
   gl_FragColor = vec4(fxFin(c * uGain.w), 1.0) * al;
}` }); outM.toneMapped = false; FX.over(outM); set.mats.push(outM);
  const go1 = MODELS.geo('room', 'outer').clone(); { const b = MODELS.geo('room', 'outer').userData.box; outM.uniforms.uBox0.value = V(...b[0]); outM.uniforms.uBox1.value = V(...b[1]); } go1.setAttribute('aA', B4('oa', 4)); go1.setAttribute('aB', B4('ob', 4));
  const outside = new THREE.Mesh(go1, outM); outside.renderOrder = 5; outside.frustumCulled = false; set.group.add(outside);
  // ---- the way out: off the hill, up in a slow bow, through the middle of the opening and on. The same line here and in the shaders
  const E0 = V(...M.egg), W1 = E0.clone().add(V(-.20, .52, .42)), W3 = O.clone().add(V(...M.X1).multiplyScalar(M.mid[0])).addScaledVector(V(...M.Y1), M.mid[1]), W2 = W3.clone().addScaledVector(U0, -1.05).add(V(-.06, -.10, .10)), SO = .74, W4a = W3.clone().sub(W2).multiplyScalar(3 / SO);
  const way = (s, out) => { if (s <= SO) { const t = s / SO, u = 1 - t; return out.set(0, 0, 0).addScaledVector(E0, u * u * u).addScaledVector(W1, 3 * u * u * t).addScaledVector(W2, 3 * u * t * t).addScaledVector(W3, t * t * t); } return out.copy(W3).addScaledVector(W4a, s - SO); };
  Object.assign(Q, { uE0: { value: E0 }, uW1: { value: W1 }, uW2: { value: W2 }, uW3: { value: W3 }, uW4: { value: W4a }, uSpin: { value: new THREE.Vector4(0, 0, 0, 1) }, uFlow: v1(0), uCut1: v3([0, 0, 0]), uCut2: v3([0, 0, 0]), uX1: v3(M.X1), uY1: v3(M.Y1) });
  const WAY = `uniform vec3 uE0, uW1, uW2, uW3, uW4, uO, uU0; uniform vec4 uSpin; uniform float uOut, uFlow, uOpen;
vec3 way(float s) { if (s > ${SO}) return uW3 + uW4 * (s - ${SO}); float t = s / ${SO}, u = 1.0 - t; return uE0 * (u * u * u) + uW1 * (3.0 * u * u * t) + uW2 * (3.0 * u * t * t) + uW3 * (t * t * t); }
`, PULL = `float parted(float fo) { return smoothstep(0.50, 0.92, uOut) * (1.0 - smoothstep(0.34, 0.52, fo)); }
// a place p of the cloud (or on the strings below it: fo from 0 on the hill to 1 with the egg) on its way out
vec3 pulled(vec3 P, float fo) {
  vec3 r = P - uE0; float s = max(uOut - (1.0 - fo) * 0.26, 0.0) * smoothstep(0.05, 0.85, fo); s *= 1.0 - 0.62 * parted(fo); s += (uOut - s) * 0.55 * smoothstep(0.50, 0.92, uOut) * smoothstep(0.36, 0.60, fo); vec3 T = normalize(way(s + 0.02) - way(max(s - 0.02, 0.0)) + 1e-5); float back = max(-dot(r, T), 0.0), mv = smoothstep(0.0, 0.22, s);
  s = max(s - mv * back * 0.22 * fo * fo, 0.0); vec4 q = uSpin; q.xyz *= fo; q = normalize(q); vec3 r1 = fxTurn(q, r), a1 = T * dot(r1, T); r1 = mix(r1, a1 * 1.3 + (r1 - a1) * mix(0.45, 1.0, fo), mv);
  { float b = fo * (1.0 - fo) * 4.0 * mv, a = P.x * 23.0 + P.z * 17.0; vec3 w = cross(T, vec3(0.2, 0.3, 1.0)); r1 += (w * sin(fo * 5.0 + 0.35 * a + uT * 0.33) + cross(T, w) * cos(fo * 6.3 + 0.27 * a - uT * 0.27)) * (0.050 * b); }
  return way(s) + r1 + 0.012 * sin(uT * vec3(0.31, 0.37, 0.29) + P.zxy * 9.0) * (0.4 + length(r) * 3.0) * smoothstep(0.02, 0.4, fo);
}
`;
  // ---- the egg on its hill, and every cell that stands free
  const go = new THREE.Group(); set.group.add(go); const ball = EGGK.ball(set, { order: 44 }), U = ball.material.uniforms, ES = M.es; const uB = U.uA = { value: 1 }; ball.scale.setScalar(ES); go.add(ball); go.position.set(...M.egg);
  { const l = V(...M.glow); U.uLit.value.set(l.x, l.y, l.z, 1.9); } U.uLitC.value.set(1, .78, .50); U.uFront.value.set(.24, .155, .085); U.uDense.value = .72; U.uBody.value.set(.62, .66, .42).normalize(); U.uSheen.value = .14; U.uWarm.value.set(1.62, 1.24, .92); U.uShell.value = .36;
  const uLit2 = { value: U.uLit.value.clone() }, cells = mine(EGGK.cells(set, M.n, { uniforms: Object.assign({}, Q, { uA: v1(1), uTo: Q.uEgg, uLit: uLit2, uLitC: U.uLitC, uFront: v3([.17, .105, .060]) }), head: 'uniform float uWash, uShow, uSmall;\n#ifdef attribute\n' + WAY + PULL + SHAFT + 'uniform vec3 uC; float gone = 0.0;\n#endif\nvarying float vBaked; varying vec3 vAt; uniform vec3 uTo;\n', last: `{ vec4 h = fluid(eye, P); vBk = h.rgb / max(h.a, 1e-4); vOn = 1.0 - h.a; } vBk = mix(vBk, vec3(1.25, 0.80, 0.62), step(0.001, gone)); vOn *= 1.0 - gone;`, move: `
  vBaked = step(rb, 0.0); rb = abs(rb); vAt = P; if (vBaked < 0.5) { vec3 g = P - uEgg; S.y += 0.45 * uLamp * (1.0 - uOpen) / (1.0 + 24.0 * dot(g, g)); } { vec3 e = fxSeat(), q = e - uC; float lq = length(q), w = length(e - P); ra *= smoothstep(0.45, 0.95, w); if (S.w > 0.002 && S.w < 0.006 || vBaked > 0.5) ra *= 1.0 - smoothstep(2.3, 2.6, lq) * smoothstep(0.35, 0.55, dot(P - uC, q) / (lq * length(P - uC))); } { float ap = S.w > 0.01 && vBaked < 0.5 ? smoothstep(0.0, 0.2, uShow) : smoothstep(0.55, 1.0, uShow); if (vBaked > 0.5) { ap *= 1.0 - smoothstep(0.1, 0.8, uSmall); if (uAR > 0.5) ap *= smoothstep(0.10, 0.45, dot(normalize(P), vec3(0.062, 0.139, -0.988))); } ra *= ap; rb *= ap; }   // (small things come and go by their size; the egg's own cells at once: the ovary's egg wears the same ones, sets/organ.js)
  if (S.w > 0.006 && S.w < 0.01) { float a = S.x * 39.0; P += vec3(sin(uT * 0.061 + a), 0.8 * sin(uT * 0.047 + a * 2.3), cos(uT * 0.053 + a * 1.7)) * 0.09; ax = normalize(ax + 0.6 * vec3(sin(uT * 0.09 + a), cos(uT * 0.11 + a), sin(uT * 0.07 - a))); }   // (adrift, a clump together)
  { float fo = S.w; if (fo > 0.01) { vec3 P1 = pulled(P, fo), d1 = pulled(P + ax * 0.01, fo) - P1; float mv = smoothstep(0.0, 0.10, uOut) * (1.0 - smoothstep(0.75, 1.0, fo)); vec3 f1 = pulled(P, min(fo + 0.03, 1.0)) - P1; ax = normalize(mix(normalize(d1), normalize(f1 + 1e-5), mv)); rb *= 1.0 + 0.5 * mv; P = P1; S.y = mix(S.y, mix(0.34, 0.62, smoothstep(0.60, 0.95, fo)), 0.6 * uOpen * smoothstep(0.0, 0.1, uOut)); col = mix(col, vec3(1.0, 0.74, 0.46), 0.6 * smoothstep(0.15, 0.55, uOut) * smoothstep(0.60, 0.95, fo)); gone = 0.85 * smoothstep(0.05, 0.9, dot(P - uW3, uU0)); } else if (fo < 0.002) { if (vBaked < 0.5) S.y = max(S.y, 0.42 * uOpen); if (vBaked < 0.5) col = mix(col, vec3(0.74, 0.46, 0.25), 0.55 * uOpen); } }`, dense: .58, shine: .07, body: `
  if (vBaked > 0.5) {   // (a cell of the wall, or one that has let go: it has the light worked out for its place)
    float e = 0.5 + 0.5 * dot(n, normalize(uTo - vAt)); c = vCol * (vS.y * vS.y * 4.4) * ((0.56 + 0.40 * nv + 0.40 * e * e) * (0.55 + 0.45 * vS.z) * (0.80 + 0.45 * g.r) * (1.0 - 0.14 * nu)); c += vec3(1.0, 0.72, 0.42) * (vS.y * (0.10 * rim * e + 0.5 * pow(max(dot(n, normalize(normalize(uTo - vAt) + V)), 0.0), 60.0)));
  } else {
    c = c * (0.58 + 0.62 * side) + vCol * uLitC * (vS.y * (0.05 + 0.20 * nv) * (0.35 + 0.65 * side)); c *= mix(vec3(1.50, 1.02, 0.76), vec3(1.46, 1.16, 0.98), side);
  }
  c = mix(c, vec3(1.0, 0.52, 0.27) * (0.55 + 0.60 * nv), 0.75 * uWash); if (uSmall > 0.0) c = mix(c, vec3(0.60, 0.36, 0.17) * (0.10 + 0.75 * max(dot(n, vec3(-0.576, 0.613, 0.540)), 0.0) + 0.12 * nv), uSmall);` })); { const p = MODELS.arr('room', 'cp'), q = MODELS.arr('room', 'ca'), P = cells.at.iP, A = cells.at.iQ; for (let i = 0; i < p.length; i++) { const w = i % 4 === 3; P[i] = p[i] * (w ? M.sw : M.sp); A[i] = q[i] * (w ? M.sw : 1 / 32767); } } cells.at.iS.set(MODELS.arr('room', 'cs')); cells.at.iC.set(MODELS.arr('room', 'cc')); set.group.add(cells);
  // the cloud's sticky stuff: fine threads from the hill into the cloud, drawn out behind the egg as it goes
  { const sn = MODELS.arr('room', 'sn'), sp = MODELS.arr('room', 'sp'), L = []; for (let i = 0, o = 0; i < sn.length; i++) { const pts = []; for (let k = 0; k < sn[i]; k++, o += 3) pts.push([sp[o] * M.sp, sp[o + 1] * M.sp, sp[o + 2] * M.sp]); L.push({ pts, w: .0022, light: .5 + .5 * ((i * 37 % 100) / 100), col: '#ffd9a8' }); }
    const silk = mine(FX.threads(set, L, { light: .30, minPx: .55, maxPx: 2.2, order: 45, depth: false, uniforms: Q, head: '#ifdef attribute\n' + WAY + PULL + '#endif\n', move: `{ float e = 0.02, a = s2.x, b = s2.y; vec3 a0 = pulled(A, a), b0 = pulled(B, b); Ta = pulled(A + Ta * e, a) - a0; Tb = pulled(B + Tb * e, b) - b0; A = a0; B = b0; if (uOut > 0.001) { Ta = mix(Ta, normalize(B - A) * e, 0.7); Tb = mix(Tb, normalize(B - A) * e, 0.7); } light *= smoothstep(0.0, 0.10, a) * (0.35 + 0.65 * uOpen) * (1.0 - smoothstep(0.48, 0.74, uOut) * smoothstep(0.20, 0.36, a) * smoothstep(0.66, 0.46, a)); }` })); set.group.add(silk); }
  // ---- the fluid: motes that drift, light up in the beam and go with it; and threads of its own silk, almost nothing
  const motes = mine(FX.beads(set, 560, { rough: .5, minPx: .7, glow: 1.5, split: false, order: 48, uniforms: Q, head: '#ifdef attribute\n' + WAY + '#endif\nuniform vec3 uBeam, uX1, uY1, uCut1, uCut2, uC; uniform float uWide, uTear, uShow;', move: `
  if (iCol.a < 0.01) {
    float l = P.y, w = P.x, a = w < 0.5 ? 3.75 : 0.35, go = smoothstep(l * 0.8, l * 0.8 + 0.2, clamp(uTear * 1.7 - 0.45, 0.0, 1.0)) * (1.0 - smoothstep(0.55, 0.9, uOut));
    vec3 rim = w < 0.5 ? uCut1 : uCut2, d = uU0 * (0.40 * l) - (uX1 * cos(a) + uY1 * sin(a)) * (0.10 * l + 0.34 * l * l); vec3 c = vec3(sin(l * 6.0 + uT * 0.21 + w * 2.0), sin(l * 5.0 - uT * 0.17 + 1.0), cos(l * 7.0 + uT * 0.13)) * (0.07 * l);
    P = rim + d + c + (vec3(iAux.y, iAux.z, iAux.w) - 0.5) * (0.006 + 0.15 * l * l * l); r *= go * (1.0 - 0.7 * l); on = go > 0.01 ? 1.0 : 0.0; lit = 0.0;
  } else { float a = iAux.y * 6.283, b = iAux.z, w = iAux.w; P += vec3(sin(uT * 0.05 + a), 0.8 * sin(uT * 0.037 + a * 2.3) , cos(uT * 0.043 + a * 1.7)) * (0.10 + 0.16 * b);
    float s = clamp((uFlow - 0.55 * w) / 0.45, 0.0, 1.0); s = s * s * (3.0 - 2.0 * s); vec3 E = uW3 + uU0 * 0.5; P = mix(P, E + (P - E) * 0.10, s); P += cross(uU0, P - E) * (0.5 * s * (1.0 - s));
    vec3 q = P - uO; q -= uBeam * (dot(q, uU0) / dot(uBeam, uU0)); float in1 = (1.0 - smoothstep(0.6, 1.3, length(q) / uWide)) * uOpen; lit = mix(lit, 1.0, in1); col = mix(col, vec3(1.0, 0.82, 0.70), in1 * 0.8) * (1.0 + 0.5 * in1); }
  r *= smoothstep(0.55, 1.0, uShow);`, last: 'vBk = vec3(0.62, 0.27, 0.11);' }));
  { let sd = 7; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }; for (let i = 0; i < 430; i++) { let x, y, z; do { x = 6.2 * (r() - .5); y = 6 * (r() - .5); z = 6.7 * (r() - .5); } while (Math.hypot(x / 3.1, y / 3, z / 3.35) > .84 || Math.hypot(x + M.C[0], y + M.C[1], z + M.C[2]) < .85); const b = r(); motes.at.iPos.set([x + M.C[0], y + M.C[1], z + M.C[2], .0013 + .0022 * b * b], 4 * i); motes.at.iCol.set([255, 200 + 40 * r(), 120 + 50 * r(), 40 + 50 * r()], 4 * i); motes.at.iAux.set([120, 255 * r(), 255 * r(), 255 * r()], 4 * i); }
    // (the last 130 are red blood cells: two capillaries at the edge that bleed a little, a thread each, drawn out with the fluid)
    for (let i = 0; i < 130; i++) { const k = 430 + i, w = i < 84 ? 0 : 1; motes.at.iPos.set([w, (i % 84) / 84 + .01 * r(), r(), .0050 + .0022 * r()], 4 * k); motes.at.iCol.set([214, 38, 28, 0], 4 * k); motes.at.iAux.set([235, 255 * r(), 255 * r(), 255 * r()], 4 * k); }
    motes.sent(); set.group.add(motes); }
  // the beam in the fluid: a soft round of light, brightest along its middle
  const beamM = FX.add(new THREE.ShaderMaterial({ name: 'room-beam', uniforms: FX.own(set, Q), vertexShader: FX.code.shared + FX.code.vshared + `uniform vec3 uBeam, uO, uU0, uW3; uniform float uWide; varying vec3 vN, vV; varying vec2 vQ;
void main() { vec3 a = normalize(cross(uBeam, vec3(0.3, 0.1, 1.0))), b = cross(uBeam, a); float l = position.y, w = uWide * (1.05 + 0.55 * l); vec3 r = a * position.x + b * position.z, p = uW3 - uBeam * (l * 3.6 - 0.25) + r * w; vN = r; vV = fxEye() - p; vQ = vec2(l, atan(position.z, position.x)); gl_Position = fxClip(p); }`,
    fragmentShader: FX.code.shared + `varying vec3 vN, vV; varying vec2 vQ; uniform float uOpen; void main() { float f = abs(dot(normalize(vN), normalize(vV))); f = f * f * f * f; float l = vQ.x, s = 0.75 + 0.25 * sin(vQ.y * 5.0 + 1.3 * sin(vQ.y * 3.0 + uT * 0.1) + uT * 0.07); vec3 c = vec3(1.0, 0.76, 0.55) * (0.27 * f * s * smoothstep(0.0, 0.10, l) * exp(-l * 1.7) * (1.0 - smoothstep(0.75, 1.0, l)) * uOpen); gl_FragColor = vec4(fxFin(c), 0.0) * uA; }` })); beamM.toneMapped = false; set.mats.push(beamM);
  const bg = new THREE.CylinderGeometry(1, 1, 1, 40, 12, true); bg.translate(0, .5, 0); const beam = new THREE.Mesh(bg, beamM); beam.frustumCulled = false; beam.renderOrder = 47; set.group.add(beam);
  const flood = mine(FX.glow(set, 1, { light: 2.4, fall: 3.2, order: 49 })); flood.material.depthTest = false; flood.at.iPos.set([W3.x, W3.y, W3.z, 1]); flood.at.iCol.set([255, 214, 164, 0]); set.group.add(flood);
  const ro = MODELS.arr('room', 'ro'), rd = MODELS.arr('room', 'rd'), rp = gr.attributes.position.array, [bp, bs] = gr.userData.box, cuts = [Q.uCut1.value, Q.uCut2.value];
  const spin = new THREE.Quaternion(), axis = V(.5, .3, .8).normalize(), P0 = V(0, 0, 0), dir = V(0, 0, 0), l0 = V(U.uLit.value.x, U.uLit.value.y, U.uLit.value.z);
  // a few faint threads of its own silk hang in the fluid and stir with it, none nearer to your seat than a meter
  { let sd = 11; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }, L = [], CC = V(...M.C);
    for (let i = 0; i < 18; i++) { let p, d = V(r() - .5, r() - .5, r() - .5).normalize(), b = V(r() - .5, r() - .5, r() - .5), pts = []; do p = V(4.6 * (r() - .5) + M.C[0] * .6, 4.2 * (r() - .5) + M.C[1] * .5, 4.8 * (r() - .5) + M.C[2]); while (p.length() < 1.5);
      for (let k = 0; k < 22; k++) { pts.push([p.x, p.y, p.z]); b.x += .5 * (r() - .5); b.y += .5 * (r() - .5); b.z += .5 * (r() - .5); d.addScaledVector(b, .16).normalize(); const l = p.length(); if (l < 1.5) d.addScaledVector(p, .35 / l).normalize(); if (Math.hypot((p.x - M.C[0]) / 3.1, (p.y - M.C[1]) / 3, (p.z - M.C[2]) / 3.35) > .78) d.addScaledVector(p.clone().sub(CC), -.12).normalize(); p.addScaledVector(d, .075); } L.push({ pts, w: .0016, light: .4 + .6 * r(), col: '#ffdcae' }); }
    const hang = mine(FX.threads(set, L, { light: .10, minPx: .5, maxPx: 1.6, order: 46, uniforms: Q, head: '#ifdef attribute\nuniform float uShow, uWash;\n#endif\n', move: '{ vec3 w = 0.05 * sin(uT * 0.07 + A * 1.3 + 2.0), v = 0.05 * sin(uT * 0.07 + B * 1.3 + 2.0); A += w; B += v; light *= smoothstep(0.5, 1.0, uShow) * (1.0 - uWash); }' })); set.group.add(hang); set.hang = hang; }
  // the light the egg goes into: at the end it is all there is, wherever you look, and the next picture comes out of it (never over your own room); brighter towards the opening, and quite even once it is all there is: the page's camera changes its place behind it
  const veilM = FX.over(new THREE.ShaderMaterial({ name: 'room-veil', side: THREE.BackSide, uniforms: FX.own(set, { uVeil: v1(0), uEven: v1(0), uU0: Q.uU0 }), vertexShader: FX.code.shared + FX.code.vshared + 'uniform vec3 uU0; varying float vG; void main() { vG = dot(normalize(position), uU0); gl_Position = fxClip(position); }', fragmentShader: FX.code.shared + 'uniform float uVeil, uEven; varying float vG; void main() { float g = clamp(0.5 + 0.5 * vG, 0.0, 1.0); g *= g; g = mix(g, 0.62, uEven); gl_FragColor = vec4(fxFin(mix(vec3(0.62, 0.36, 0.20), vec3(2.3, 1.62, 1.02), g)), 1.0) * uVeil; }' })); veilM.toneMapped = false; veilM.depthTest = false; set.mats.push(veilM);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(45, 24, 12), veilM); veil.frustumCulled = false; veil.renderOrder = 49.5; veil.visible = false; set.group.add(veil);
  outside.renderOrder = 43; set.group.scale.setScalar(KO); set.group.position.set(...AT);
  return Object.assign(set, { mood: { top: '#22100b', low: '#0d0405', pool: '#74401a', size: 1.0, up: .42 }, params: { room_in: 1, room_thin: 0, room_tear: 0, room_out: 0 },
    update(S, t) {
      // going in: first your place in it (a headset's: xr.in), then, with nothing but lining before you, the hall itself over the ovary's own hollow
      const ar = FX.u.uAR.value > .5, end = st(.955, .992, S.room_out), here = set.uA.value * st(.64, .86, S.room_in), show = ar ? here * (1 - end) : end > .998 ? 0 : here; set.xr.in = st(0, .90, S.room_in) * (1 - st(.992, 1, S.room_out)); veil.visible = !ar && end > .002; veilM.uniforms.uEven.value = st(.3, 1, end); veilM.uniforms.uVeil.value = end * set.uA.value ** 1.6; Q.uShow.value = show; set.xr.over = S.room_out < .5 ? set.uA.value : 0; Q.uSmall.value = .92 * (1 - st(.69, .97, S.room_in));
      first.visible = show > .002 && (S.room_in < .985 || set.uA.value < .998); for (const m of fades) { m.transparent = first.visible; m.blending = show > .998 ? THREE.NoBlending : THREE.CustomBlending; } cells.material.transparent = first.visible; cells.renderOrder = first.visible ? 42 : 4; wall.visible = roof.visible = cells.visible = go.visible = show > .002; set.hang.visible = show > .5;
      { const a = t * .021, c = Math.cos(a) * .10, d = Math.sin(a * 1.37) * .08; Q.uSd0.value.set(-.52 + c, .62, -.50 + d).normalize(); Q.uSd1.value.set(-.60 - d, .60, -.34 + c).normalize(); Q.uSh0.value.set(1.0, .2, -2.3, .36); Q.uSh1.value.set(2.35, .1, -1.5, .20); }
      const op = Math.max(0, S.room_tear), out = Math.max(0, S.room_out); Q.uIn.value = (.70 + .30 * st(.69, .97, S.room_in)) * (1 - .25 * Math.min(1, op * 1.5)); Q.uThin.value = S.room_thin; Q.uTear.value = op; Q.uOut.value = out; Q.uFlow.value = Math.min(1, .35 * op + .75 * out); Q.uOpen.value = Math.min(1, op * 1.6); Q.uWash.value = st(.74, .97, out) ** 2;   // (squared: an eye goes by ratios)
       Q.uWide.value = .05 + .58 * op;
      // the beam comes in steeply, falls on the hill and slides back over the floor towards you
      Q.uBeam.value.copy(W3).sub(E0).normalize(); { const q = 1 - Math.min(1, op * 1.15), b = Q.uBeam.value; b.x += -.55 * q * q - .30 * out * out; b.z += .30 * q * q + .55 * out * out; b.normalize(); } outside.visible = beam.visible = op > .001 && show > .5; Q.uLamp.value = 1 - .8 * st(0, .35, out); Q.uEgg.value.copy(E0);
      if (op > .1) for (let i = 0; i < 2; i++) { const v = M.bleed[i], o = clamp(op * 1.55 - ro[4 * v] / 255 * .55, 0, 1), e = 2 * o * o * (3 - 2 * o) / 32767; cuts[i].set(bp[0] + rp[3 * v] / 65535 * bs[0] + rd[3 * v] * e, bp[1] + rp[3 * v + 1] / 65535 * bs[1] + rd[3 * v + 1] * e, bp[2] + rp[3 * v + 2] / 65535 * bs[2] + rd[3 * v + 2] * e); }
      { const k = st(.74, .97, out) ** 2; const h = .085 * st(.1, 1, op); flood.visible = h > .002 && show > .002; if (flood.visible) { flood.at.iPos[3] = 1.15 + .9 * h + 9 * Math.sqrt(k); flood.at.iCol[3] = 255 * Math.min(1, h * (1 + 1.2 * Math.sqrt(k)) + k * .10); flood.sent(); } }
      way(out, P0); go.position.copy(P0); ball.material.depthWrite = show > .98 && out < .7; uB.value = show * (1 - .62 * st(.3, 1.6, dir.copy(P0).sub(W3).dot(U0))); go.position.y += .004 * Math.sin(t * .5); spin.setFromAxisAngle(axis, .9 * out); go.quaternion.copy(spin); Q.uSpin.value.set(spin.x, spin.y, spin.z, spin.w);
      dir.copy(W3).sub(P0); const near = dir.length(); if (near > .02) dir.multiplyScalar(1 / near); else dir.copy(U0); const w = Math.min(1, op * op * .8 + out); dir.lerp(l0, 1 - w); if (out > .6) dir.lerp(U0, Math.min(1, (out - .6) * 4)); dir.normalize(); uLit2.value.set(dir.x, dir.y, dir.z, 2.0 + .5 * w);
      dir.z -= .95; dir.normalize(); U.uLit.value.set(dir.x, dir.y, dir.z, 1.75 + .35 * w);   // (the egg itself is lit a little more from behind than the hall's light comes: that makes it glow; the cells round it keep the true direction)
    },
    anchors: (o => { for (const k in o) { const g = o[k]; o[k] = typeof g === 'function' ? () => u3(g()) : u3(g); } return o; })({ egg: () => [go.position.x, go.position.y + .11, go.position.z], hill: [M.crown[0] + .1, M.crown[1] - .25, M.crown[2] + .2], opening: W3.clone().addScaledVector(V(...M.X1), .62).add(V(.10, -.42, .05)).toArray(), wall: [-1.35, .75, -2.4], fluid: [-.55, .25, -1.5], center: [0, 0, -1.6] }),
    labels: [],
    // (in, hill, tear: the page's camera, which may stand behind you, outside: a wall seen from its back is not drawn; out: close under the opening, after the egg; seat: where you are in a headset)
    cam: { default: view([6, 3, 3.9, .40, .10, -1.7]), in: view([6, 3, 3.9, .40, .10, -1.7]), hill: view([-7, 7, 2.3, .06, -.36, -1.95]), tear: view([4, -14, 3.9, .22, 1.30, -2.0]), out: view([22, -34, 1.7, W3.x + .10, W3.y, W3.z]), gone: view([24, -40, .24, W3.x + .06, W3.y + .05, W3.z - .05]), seat: view([0, 0, .01, 0, 0, 0]) },
    xr: { unit: 1 / KO, seat: 'seat', in: 1, over: 1 },   // (in: how far a headset has gone from the picture before to its seat in the hall; over: how much of what is on show with it counts as this scene, engine/e5_xr.js)
    controls: [],
    explore: () => ({ room_in: 1, room_thin: 0, room_tear: 0, room_out: 0 }),
    api: () => ({ cells: M.n }),
  });
};
// what is made at the load, a slice a step: the picture of the piled cells and the cube with the vessels
SETS.room.prep = ms => {
  if (!(EGGK.prep(ms) && MODELS.prep('room', ms))) return false;
  if (!SETS.room.tile) { const g = AWAY.take('room cells', ms); if (g) SETS.room.tile = SETS.room.picture(g.d); return false; }
  if (SETS.room.tree) return true; const g = SETS.room.job || (SETS.room.job = SETS.room.vessels()), r = g.next(); if (r.done) { SETS.room.tree = r.value; SETS.room.job = null; } return !!r.done;
};
// The wall's cells: three layers of round cells, no two alike, thrown on a square that closes on itself, seen from above: at each place the topmost
// cell. Red and green: which way its skin faces; blue: how open the place is (dark between cells, by how far the pile round it stands above it); alpha: the
// cell's own tint, its nucleus a little darker. 2.2 m of wall a side
AWAY.add('room cells', function* () {
  const N = 2048, m = N - 1, Z = new Float32Array(N * N).fill(-9), I = new Uint16Array(N * N); let sd = 4711; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; };
  // a soft height that closes on itself: where the pile stands in clumps
  const L = [[5, .55], [11, .30], [23, .15]].map(([p, w]) => { const g = new Float32Array(p * p); for (let i = 0; i < g.length; i++) g[i] = r(); return { p, w, g }; }), q3 = t => t * t * (3 - 2 * t);
  const soft = (x, y) => { let s = 0; for (const { p, w, g } of L) { const X = x / N * p, Y = y / N * p, i = Math.floor(X), j = Math.floor(Y), a = q3(X - i), b = q3(Y - j), v = (e, f) => g[(i + e) % p + p * ((j + f) % p)]; s += w * ((v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b); } return s; };
  const R0 = 16.4, C = [], G = 40, cell = N / G; yield 0;
  for (let l = 0; l < 3; l++) {
    const grid = Array.from({ length: G * G }, () => []), gap = [1.50, 1.62, 1.72][l]; let miss = 0;
    for (let t = 0; t < 60000 && miss < 900; t++) {
      const x = r() * N, y = r() * N, s = soft(x, y); if (l === 2 && s < .40 + .22 * r()) { miss += .2; continue; }
      const a = R0 * (.66 + .36 * r() + .50 * r() * r() * r()), gi = Math.floor(x / cell), gj = Math.floor(y / cell); let ok = true;
      for (let e = -1; e < 2 && ok; e++) for (let f = -1; f < 2 && ok; f++) for (const c of grid[(gi + e + G) % G + G * ((gj + f + G) % G)]) { let dx = Math.abs(c.x - x), dy = Math.abs(c.y - y); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; if (dx * dx + dy * dy < ((c.a + a) * .5 * gap) ** 2) { ok = false; break; } }
      if (!ok) { miss++; continue; } miss = 0; const th = r() * Math.PI, e = 1 + .22 * r() * r(), c = { x, y, z: (s - .5) * 58 + (l - 1) * 11 + 7 * (r() - .5), a, cs: Math.cos(th), sn: Math.sin(th), ax: 1 / (a * e), ay: Math.sqrt(e) / a, hz: a * (.86 + .22 * r()), t: r(), nx: (r() - .5) * .7, ny: (r() - .5) * .7 };
      grid[gi + G * gj].push(c); C.push(c);
    }
    yield 0;
  }
  for (let q = 0; q < C.length; q++) {
    const c = C[q], b = Math.ceil(c.a * 1.32), x0 = Math.floor(c.x), y0 = Math.floor(c.y);
    for (let j = y0 - b; j <= y0 + b; j++) for (let i = x0 - b; i <= x0 + b; i++) { const dx = i + .5 - c.x, dy = j + .5 - c.y, u = (dx * c.cs + dy * c.sn) * c.ax, v = (dy * c.cs - dx * c.sn) * c.ay, h = 1 - u * u - v * v; if (h <= 0) continue; const z = c.z + c.hz * Math.sqrt(h), k = (i & m) + N * (j & m); if (z > Z[k]) { Z[k] = z; I[k] = q; } }
    if (q % 700 === 699) yield 0;
  }
  // how open: against the pile's mean height near by and further off, at a quarter of the size
  const Q = N >> 2, mq = Q - 1, S = new Float32Array(Q * Q); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) S[(i >> 2) + Q * (j >> 2)] += Math.max(Z[i + N * j], -40) / 16; yield 0;
  const blur = (A, w) => { let B = A; for (let k = 0; k < 2; k++) { const O = new Float32Array(Q * Q); for (let j = 0; j < Q; j++) { let s = 0; for (let i = -w; i <= w; i++) s += B[(i & mq) + Q * j]; for (let i = 0; i < Q; i++) { O[j + Q * i] = s / (2 * w + 1); s += B[((i + w + 1) & mq) + Q * j] - B[((i - w) & mq) + Q * j]; } } B = O; } return B; };   // (each pass turns the picture over its corner, so two passes blur both ways)
  const B1 = blur(blur(S, 3), 3), B2 = blur(blur(S, 9), 9); yield 0;
  const D = new Uint8Array(4 * N * N), lin = (A, x, y) => { const X = x / 4 - .375, Y = y / 4 - .375, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j; return (A[(i & mq) + Q * (j & mq)] * (1 - a) + A[((i + 1) & mq) + Q * (j & mq)] * a) * (1 - b) + (A[(i & mq) + Q * ((j + 1) & mq)] * (1 - a) + A[((i + 1) & mq) + Q * ((j + 1) & mq)] * a) * b; };
  for (let j = 0, o = 0; j < N; j++) {
    for (let i = 0; i < N; i++, o += 4) {
      const k = o >> 2, z = Z[k], c = C[I[k]]; let dx = i + .5 - c.x, dy = j + .5 - c.y; if (dx > N / 2) dx -= N; else if (dx < -N / 2) dx += N; if (dy > N / 2) dy -= N; else if (dy < -N / 2) dy += N;
      const u = (dx * c.cs + dy * c.sn) * c.ax, v = (dy * c.cs - dx * c.sn) * c.ay, h = Math.sqrt(Math.max(1 - u * u - v * v, .002)), gx = u * c.ax * c.cs - v * c.ay * c.sn, gy = u * c.ax * c.sn + v * c.ay * c.cs, gz = h / c.hz, l = 1 / Math.sqrt(gx * gx + gy * gy + gz * gz);
      const d1 = (lin(B1, i, j) - z) / 16, d2 = (lin(B2, i, j) - z) / 16, op = 1 / (1 + Math.exp(d1 * 2.6 + .1)) * 1.30 - Math.max(0, d2) * .20 + .08, nu = (u - c.nx) ** 2 + (v - c.ny) ** 2;
      D[o] = 127.5 + 127 * gx * l; D[o + 1] = 127.5 + 127 * gy * l; D[o + 2] = 255 * Math.min(1, Math.max(0, op)); D[o + 3] = 255 * Math.min(1, (.50 + .50 * c.t) * (1 - .26 / (1 + Math.exp((nu - .11) * 38))));
    }
    if (j % 128 === 127) yield 0;
  }
  return { d: D };
});
SETS.room.picture = d => {
  const t = new THREE.DataTexture(d, 2048, 2048, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.name = 'room cells';
  return t;
};
// the vessels: two gray pictures of a cube's six sides, three across, into the red and green of a cube
SETS.room.vessels = function* () {
  const read = k => { const b = MODELS.tex('room', k).image, c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return [x.getImageData(0, 0, b.width, b.height).data, b.width]; }, [A, W] = read('trunks'), n = W / 3; yield 0; const [E] = read('twigs'), F = []; yield 0;
  for (let f = 0; f < 6; f++) { const d = new Uint8Array(2 * n * n), x0 = (f % 3) * n, y0 = Math.floor(f / 3) * n; for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o += 2) { const k = 4 * (x0 + x + W * (y0 + y)); d[o] = A[k]; d[o + 1] = E[k]; } const q = new THREE.DataTexture(d, n, n, THREE.RGFormat); q.needsUpdate = true; F.push(q); }
  const cu = new THREE.CubeTexture(F); cu.format = THREE.RGFormat; cu.type = THREE.UnsignedByteType; cu.flipY = false; cu.generateMipmaps = true; cu.minFilter = THREE.LinearMipmapLinearFilter; cu.magFilter = THREE.LinearFilter; cu.needsUpdate = true; cu.name = 'room vessels';
  return cu;
};
