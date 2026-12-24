// The hall inside a ripe follicle: you float in it. A lit lantern of living tissue: a wall of small round cells in loose piles, some three layers of them, with
// light coming through from outside and the tree of vessels behind them, in deep folds, near on your left and far on your right; the egg in its cloud on
// its hill; the roof that thins, opens and lets the egg out. Written in metres, your seat at the origin (models/room.mjs says how big what is), and hung into the ovary
// at the ovary's own size: its ripe follicle's hollow and this hall are one place, so that one goes in and nothing changes but how near one is.
// room_in: from the ovary's hollow to the hall (a page's camera goes by itself, a headset's seat comes by xr.in); room_thin: the roof grows thin; room_tear: it opens;
// room_out: the egg's way, 0 on its hill, .38 in the opening, 1 inside the tube's mouth; room_go: your own way after it in a headset (a page's camera has its views), 0 in
// the hall, 1 outside before the fringe; room_take: the fringe folds over the egg. room_turn 1: the hall stands turned about its middle, so that its opening looks at the
// tube's mouth. The story turns it at one moment, the camera with it, while nothing but the hall is on show: so nobody sees it. From then on the hall, the ovary round it and the
// fringe outside are one place at one size, and the ovary's own set is what one sees through the opening. A small wet wound (its own mesh) lies on the ovary's skin over the opening.
SETS.room = calmParts(function* (K) {
  const { THREE, clamp, lerp } = K, PL = OVARY3D_DATA.place.ripe, st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, set = K.newSet('room'), M = MODELS.meta('room'), f = FX.of(set), v3 = a => ({ value: new THREE.Vector3(...a) }), v1 = x => ({ value: x }), V = (...a) => new THREE.Vector3(...a);
  // the hall's size in the ovary, and a view given in the hall's metres as one in the ovary's
  const KO = PL[3] / M.RO, AT = [0, 1, 2].map(i => PL[i] - M.C[i] * KO), view = ([az, el, d, x, y, z]) => [az, el, d * KO, AT[0] + x * KO, AT[1] + y * KO, AT[2] + z * KO];
  // the turned hall: PSI the turn; tu: a place of the hall in the ovary's own units, so turned; bk: the other way round; bv: a direction there, in the hall's; view2: a view, so turned
  const FR = MODELS.meta('organplace').fringe, W3 = V(...M.T).addScaledVector(V(...M.X1), M.mid[0]).addScaledVector(V(...M.Y1), M.mid[1]), PSI = Math.atan2(FR.e[0] - PL[0], FR.e[2] - PL[2]) - Math.atan2(W3.x - M.C[0], W3.z - M.C[2]), CP = Math.cos(PSI), SP = Math.sin(PSI);
  const tu = (x, y, z) => [PL[0] + KO * ((x - M.C[0]) * CP + (z - M.C[2]) * SP), PL[1] + KO * (y - M.C[1]), PL[2] + KO * ((z - M.C[2]) * CP - (x - M.C[0]) * SP)], bv = a => V(a[0] * CP - a[2] * SP, a[1], a[0] * SP + a[2] * CP), bk = a => bv([a[0] - PL[0], a[1] - PL[1], a[2] - PL[2]]).multiplyScalar(1 / KO).add(V(...M.C));
  const view2 = ([az, el, d, x, y, z]) => [az + PSI * 180 / Math.PI, el, d * KO, ...tu(x, y, z)];
  f.fog(1e4, 0);
  // ---- light: G towards the ovary's skin, from where most of it comes through; the opening O, its light and where its beam falls
  const O = V(...M.T), U0 = V(...M.u0), G = V(...M.glow), BK = V(...M.back);
  const Q = { uG: { value: BK.clone().normalize() }, uO: { value: O }, uU0: { value: U0 }, uIn: v1(1), uLit1: v1(1), uThin: v1(0), uTear: v1(0), uOpen: v1(0), uTile: { value: SETS.room.tile }, uTree: { value: SETS.room.tree },
    uX1: v3(M.X1), uY1: v3(M.Y1), uC: v3(M.C), uPole: v3(M.POLE), uQ1: v3(M.Q1), uQ2: v3(M.Q2), uOut: v1(0), uSmall: v1(0), uGo: v1(0), uShow: v1(1), uPx: { get value() { return K.U.uPx.value * KO; } }, uEgg: { value: V(...M.egg) }, uLamp: v1(1),
    uSh0: { value: new THREE.Vector4(0, 0, 0, .34) }, uSd0: v3([0, 1, 0]), uSh1: { value: new THREE.Vector4(0, 0, 0, .22) }, uSd1: v3([0, 1, 0]) };
  // (a mesh that takes its pixel's width from the shared uniform would take the ovary's: here a pixel is so much wider)
  const mine = e => { for (const m of [].concat(e.material, e.userData.alt || [])) m.uniforms.uPx = Q.uPx; return e; };
  const IN_HOLE = `
uniform vec3 uO, uU0, uC, uPole, uQ1, uQ2; uniform float uThin, uTear, uOpen;
// the soft rose light that comes in at the opening, at P with normal N
float opened(vec3 P, vec3 N) { vec3 q = P - uO; float d2 = dot(q, q); vec3 l = q / sqrt(d2 + 1e-4); return clamp(-dot(N, l) * 0.7 + 0.3, 0.0, 1.0) * clamp(0.25 - dot(l, uU0), 0.0, 1.0) * 1.1 / (0.35 + d2) * uOpen; }
`;
  // ---- the wall. All light is worked out before (models/room.mjs): what comes through (T) and what falls on it (E, mostly from D), the egg's own
  // light and the opening's. In a pixel: one look at the picture of piled cells (two where its two charts meet) and two at the vessels behind them
  const SHAFT = `
#define HALL 3.1, 3.0, 3.35
uniform vec4 uSh0, uSh1; uniform vec3 uSd0, uSd1;   // (two broad shafts of light in the fluid: a point and the width of each, and its way)
float fxErf(float x) { x = clamp(x, -2.6, 2.6); return tanh(1.2 * x + 0.12 * x * x * x); }
float shaft(vec3 o, vec3 d, float t, vec4 c, vec3 ax) { vec3 w = o - c.xyz, a = w - ax * dot(w, ax), b = d - ax * dot(d, ax); float A = max(dot(b, b), 1e-4), k = dot(a, b), s = c.w, r = sqrt(A) * s; return exp(-max(dot(a, a) - k * k / A, 0.0) / (s * s)) * 0.8862 * s / sqrt(A) * (fxErf((t * A + k) / r) - fxErf(k / r)); }
// the fluid between your eye and a place: how much of it, and its light: pale gold towards the bright side, and the shafts
uniform vec3 uG, uEgg, uO, uU0, uC; uniform float uLamp, uIn;
vec4 fluid(vec3 eye, vec3 P) { vec3 d = P - eye; float t = length(d); d /= max(t, 1e-3); { float i = -dot(eye - uO, uU0), o = -dot(P - uO, uU0); vec3 ax = vec3(HALL), e = (eye - uC) / ax, f = d / ax; float A = dot(f, f), B = dot(e, f), D = B * B - A * (dot(e, e) - 1.0), t0 = D > 0.0 ? max((-B - sqrt(D)) / A, 0.0) : 0.0; t = max(t - t0, 0.0) * (max(i, 0.0) + max(o, 0.0)) / (abs(i) + abs(o) + 1e-3); eye += d * t0; }   // (only as far as the hall goes: outside there is none)
  float a = 1.0 - exp(-0.066 * max(t - 0.8, 0.0)), g = 0.5 + 0.5 * dot(d, uG); g *= g;
  vec3 c = mix(vec3(0.34, 0.110, 0.055), vec3(0.80, 0.33, 0.115), smoothstep(0.02, 0.80, g)) * a; for (int i = 0; i < 2; i++) c += vec3(1.0, 0.50, 0.19) * ((i == 0 ? 0.050 : 0.035) * shaft(eye, d, t, i == 0 ? uSh0 : uSh1, i == 0 ? uSd0 : uSd1));
  { vec3 e = uEgg - eye; float k = clamp(dot(e, d), 0.0, t), m = length(e - d * k); c += vec3(1.0, 0.62, 0.28) * (uLamp * 0.013 / (0.08 + m * m * 3.0) * smoothstep(0.0, 0.8, k)); }
  return vec4(c * uIn, a); }
`;
  const VW = `
attribute vec2 aN; attribute vec4 aCol, aBake, aX, aL; uniform vec3 uBox0, uBox1;
#ifdef ROOF
attribute vec3 aD; attribute vec4 aDn, aOr; varying vec3 vN0;
#endif
varying vec3 vP, vN, vR, vE, vTr, vDd, vV; varying vec3 vM; varying vec4 vL, vH; varying float vEdge;
${IN_HOLE}${SHAFT.replace('uEgg, uO, uU0, uC;', 'uEgg;')}
void main() {
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); float edge = 0.0;
  vR = p;
#ifdef ROOF
  vN0 = n; float o1 = clamp((uTear * 1.55 - aOr.x * 0.55), 0.0, 1.0); o1 = o1 * o1 * (3.0 - 2.0 * o1); p += aD * (2.0 * o1); n = normalize(mix(n, aDn.xyz, o1)); edge = aOr.y;
#endif
  vN = n; vP = p;
  vec3 eye = fxEye(); vV = eye - p; float dist = length(vV);
  vE = aCol.rgb * aCol.rgb * TOP; vTr = aBake.rgb * aBake.rgb * TOP; vM.y = aCol.a; vM.z = aX.y; vEdge = edge;
  vDd = fxOct(aL.xy * 2.0 - 1.0) * aL.z; vL = vec4(0.0, opened(p, n) + aX.w * aX.w * 0.5 * uOpen, aX.z * aX.z * 12.0 * uLamp, 0.0);
  vH = fluid(eye, p);
  { vec3 e = eye - uC; float l = length(e); e /= l; p += e * (4.0 * step(2.6, l) * step(dot(e, uU0), 0.4) * smoothstep(0.62, 0.72, dot(normalize(p - uC), e))); }   // (a page's camera may stand outside: the wall just before it, seen from its back, goes out of its way, its folds too)
  gl_Position = fxClip(p);
}`;
  const FW = `
#ifdef ROOF
varying vec3 vN0;
#endif
varying vec3 vP, vN, vR, vE, vTr, vDd, vV; varying vec3 vM; varying vec4 vL, vH; varying float vEdge; uniform sampler2D uTile; uniform samplerCube uTree; uniform float uSmall, uLamp, uIn, uShow, uLit1;
${IN_HOLE}
uniform vec3 uRose, uEgg, uX1, uY1;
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
  float fz = uIn * smoothstep(0.085, 0.27, vH.a); vec3 px = dFdx(vR) * (1.0 + 2.6 * fz), py = dFdy(vR) * (1.0 + 2.6 * fz), ta, tb, ua, ub; laid(q1, ta, tb); vec4 a = textureGrad(uTile, on6(vR, ta, tb, q1), vec2(dot(px, ta), dot(px, tb)) * SIDE, vec2(dot(py, ta), dot(py, tb)) * SIDE); vec3 sl = ta * (a.r * 2.0 - 1.0) + tb * (a.g * 2.0 - 1.0);
  if (w1 < 1.0) { laid(q2, ua, ub); vec4 b = textureGrad(uTile, on6(vR, ua, ub, q2), vec2(dot(px, ua), dot(px, ub)) * SIDE, vec2(dot(py, ua), dot(py, ub)) * SIDE); float k = clamp((a.b - b.b + w1) * 5.0 + 0.5, 0.0, 1.0); k = max(k, w1); sl = mix(ua * (b.r * 2.0 - 1.0) + ub * (b.g * 2.0 - 1.0), sl, k); a = mix(b, a, k); }
  sl -= n * dot(sl, n); sl *= 1.0 - 0.45 * fz; float h = mix(a.b, 0.84, 0.50 * fz), nu = a.a;
  float thin = vM.z * uThin, ao = vM.y; sl *= 1.0 - 0.45 * thin; vec3 N = normalize(sl + n * sqrt(max(1.0 - dot(sl, sl), 0.05))); float nv = clamp(dot(N, V), 0.0, 1.0), fv = max(dot(n, V), 0.0);
  // in a gap light goes from cell to cell and takes their color: the gap is wine, not black
  vec3 gap = pow(vec3(h), vec3(0.75, 1.30, 1.55));
  // the vessels: twigs close behind the membrane, trunks deeper; both slide against the cells as you move, and each cell bends what is seen through it
  float gone = smoothstep(0.05, 0.8, thin); vec3 k0 = vR - uO; vec2 kp = vec2(dot(k0, uX1), dot(k0, uY1)); vec3 q = vR - uC - sl * 0.016 - (uX1 * (0.30 * sign(kp.x + 0.02)) + uY1 * (0.45 * kp.y)) * gone; float iv = 1.0 / max(fv, 0.38); float v1 = textureCube(uTree, q - V * (0.26 * iv)).r, v2 = textureCube(uTree, q - V * (0.085 * iv)).g;
  float lt = dot(vTr, vec3(0.40, 0.45, 0.15)), see = smoothstep(0.01, 0.20, lt), ve = 1.0 - (1.0 - smoothstep(0.02, 0.50, v1) * 0.92) * (1.0 - smoothstep(0.03, 0.42, v2) * 0.80); ve *= see * (1.0 - smoothstep(0.45, 0.95, thin));   // (where the wall grows thin a vessel slides aside)
  // through the wall
  float sh = 0.0; vec3 thr = vTr * uIn; { float o = max(thr.r - 1.7 * thr.g, 0.0); thr += o * vec3(-0.18, 0.06, 0.12); }   // (a fold's thin lip is rose, not orange)
  { // (grown thin it lets the outside through: soft light, and before it the shapes of the fringe, dark and slow)
    vec2 g = kp - vec2(0.30, -1.25) + 0.10 * V.xy; float a = atan(g.x, g.y), l = length(g), b = a * 11.0 + 0.9 * sin(l * 2.6 - uT * 0.42) + 0.5 * sin(a * 3.0 + uT * 0.23) + 0.6, w = 0.5 + 0.5 * sin(b), z = smoothstep(0.25, 0.80, thin) * smoothstep(0.25 + 0.2 * sin(b * 0.37), 0.85, w) * smoothstep(2.5, 1.9, l + 0.3 * sin(b * 0.5 + 1.0));
    sh = z; thr = mix(thr, mix(vec3(1.05, 0.52, 0.24), vec3(0.20, 0.026, 0.030), z) * (0.55 + 0.45 * uIn), smoothstep(0.0, 0.75, thin)); } thr *= mix(vec3(1.0), vec3(0.34, 0.060, 0.060), ve);
  float deep = smoothstep(0.50, 0.97, ao); thr *= (0.30 + 0.70 * deep) * (0.50 + 0.62 * nv) * (0.72 + 0.36 * nu) * mix(vec3(1.0), gap, 0.85);
  // what falls on it, from within
  vec3 e = vE * uIn * vec3(0.86, 0.80, 0.96) * max(1.0 + 1.7 * dot(N - n, vDd), 0.0); vec3 Lp = uEgg - vP; Lp = normalize(Lp); float lp = max(dot(N, Lp) + 0.25, 0.0) / max(dot(n, Lp) + 0.25, 0.30);
  e += vec3(1.0, 0.72, 0.42) * (vL.z * lp * 0.32);
  vec3 lo = normalize(uO - vP); e += uRose * (vL.y * 1.9 * max(dot(N, lo) + 0.2, 0.0) / max(dot(n, lo) + 0.2, 0.3));
  vec3 skin = mix(vec3(0.80, 0.47, 0.34), vec3(0.98, 0.77, 0.58), nu) * mix(vec3(1.0), vec3(0.86, 0.62, 0.55), ve * 0.6);
  vec3 c = skin * e * gap * (0.26 * ao * ao) * mix(vec3(1.0), vec3(0.30, 0.10, 0.10), sh) * (1.0 - 0.45 * smoothstep(0.0, 0.75, thin)) + thr * vec3(1.26, 1.20, 1.20);
  // wet: a small hard glint on a cell here and there, a broad sheen on the whole
  { float dl = length(vDd); vec3 D = vDd / max(dl, 1e-3), H1 = normalize(D + V), H2 = normalize(Lp + V), m = normalize(mix(N, n, 0.6)); float s1 = pow(max(dot(N, H1), 0.0), 90.0), s2 = pow(max(dot(N, H2), 0.0), 110.0), s3 = pow(max(dot(m, H1), 0.0), 14.0), u1 = 1.0 - nv, fr = 0.05 + 0.6 * u1 * u1 * u1 * u1;
    c += (vE * uIn + 0.05) * (dl * (s1 * 1.5 * (1.0 - 0.85 * fz) * smoothstep(0.66, 0.80, nu) + s3 * 0.10) * h * h) + vec3(1.0, 0.78, 0.50) * (vL.z * s2 * 0.55 * h * h) + vE * uIn * (fr * 0.35 * h * ao); c += uRose * (pow(max(dot(N, normalize(lo + V)), 0.0), 70.0) * vL.y * 2.5 * (1.0 - 0.9 * fz) * h * h); }
#ifdef ROOF
  { float k = uTear * smoothstep(0.12, 0.60, vEdge + 0.25 * (h - 0.5)); c = mix(c, vec3(0.42, 0.060, 0.045) * (0.35 + 0.9 * h) + uRose * (0.10 * nv * nv * h), 0.85 * k * k); }   // (torn, it is wine red and wet)
#endif
  c = c * (1.0 - vH.a) + vH.rgb;
  // as it comes in over the ovary's hollow it has that hollow's color and its lamp's light; then the light behind it comes up
  if (uSmall > 0.0) { float lam = max(dot(mix(n, N, 0.3), vec3(-0.576, 0.613, 0.540)), 0.0); vec3 old = (vec3(0.66, 0.31, 0.12) * (0.10 + 0.82 * lam) + vec3(0.24, 0.135, 0.085) * max(dot(n, vec3(0.92, 0.1, 0.38)), 0.0)) * ((0.66 + 0.34 * h) * (0.35 + 0.65 * ao)); c = mix(c, old, uSmall); }
  c *= uGain.w;
  float here = uShow;
  if (uAR > 0.5) {   // in your own room the hall is an open bowl before you: to the sides the wall comes apart, cell by cell, its creases first
    float m = max(uSmall, smoothstep(0.02, 0.62, dot(normalize(vP), vec3(0.062, 0.139, -0.988)))), on = here * smoothstep(0.0, 0.30, m * 1.35 - 0.46 + (h - 0.45) * 0.75 * (1.0 - m)); gl_FragColor = vec4(fxFin(c) * on, on); return; }
  gl_FragColor = vec4(fxFin(c * uLit1), here);
}`;
  const W4 = { uRose: v3([1.0, .76, .60]) };
  // (while the hall comes in over the ovary it is laid over what is there: for some tenths of a second, in that place's own colors, since these are two whole pictures at once)
  const fades = [], fade = m => { m.toneMapped = false; m.blending = THREE.NoBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.SrcAlphaFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; set.mats.push(m); fades.push(m); return m; };
  const wallMat = (geo, roof) => { const b = geo.userData.box, U = FX.own(set, Object.assign({ uBox0: v3(b[0]), uBox1: v3(b[1]) }, Q, W4)), m = new THREE.ShaderMaterial({ name: roof ? 'room-roof' : 'room-wall', defines: Object.assign({ TOP: M.top.toFixed(3) }, roof ? { ROOF: 1 } : {}), uniforms: U, vertexShader: FX.code.shared + FX.code.vshared + VW, fragmentShader: FX.code.shared + FW }); m.side = roof ? THREE.DoubleSide : THREE.FrontSide; return fade(m); };
  yield;
  const twin = k => { const g = MODELS.geo('room', k), q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(g.index); q.userData = g.userData; return q; }, gw = twin('wall'), gr = twin('roof');   // (the file's own numbers, not a second copy of them)
  const B4 = (n, w, nor = true) => new THREE.BufferAttribute(MODELS.arr('room', n), w, nor); gw.setAttribute('aX', B4('wx', 4)); gw.setAttribute('aL', B4('wd', 4)); gr.setAttribute('aX', B4('rx', 4)); gr.setAttribute('aL', B4('rdr', 4)); gr.setAttribute('aD', B4('rd', 3)); gr.setAttribute('aDn', B4('rn', 4)); gr.setAttribute('aOr', B4('ro', 4));
  yield;
  const wall = new THREE.Mesh(gw, wallMat(gw)), roof = new THREE.Mesh(gr, wallMat(gr, true)); for (const e of [wall, roof]) { e.frustumCulled = false; e.renderOrder = 41; set.group.add(e); }
  let fading = false; wall.onBeforeRender = q => { if (fading) q.clearDepth(); };   // (as it comes in, what is on show with it lies behind it, whatever its depth: the ovary's own egg stands in front of this wall)
  yield;
  // ---- the way out: off the hill, up in a slow bow, through the middle of the opening (at SO) and on into the tube's mouth (at SO + SE). The same line here and in the shaders
  const E0 = V(...M.egg), W1 = E0.clone().add(V(-.20, .52, .42)), W2 = W3.clone().addScaledVector(U0, -1.05).add(V(-.601, -.006, .073)), SO = .74, SE = .86, SM = SO + SE, MO = bk(FR.e), MA = bv(FR.ax), N4 = W3.clone().addScaledVector(W3.clone().sub(W2), SE / SO), N5 = MO.clone().addScaledVector(MA, 1.75), N6 = MO.clone().addScaledVector(MA, 1.2);
  const way = (s, out) => { if (s <= SO) { const t = s / SO, u = 1 - t; return out.set(0, 0, 0).addScaledVector(E0, u * u * u).addScaledVector(W1, 3 * u * u * t).addScaledVector(W2, 3 * u * t * t).addScaledVector(W3, t * t * t); } const t = Math.min((s - SO) / SE, 1), u = 1 - t; return out.set(0, 0, 0).addScaledVector(W3, u * u * u).addScaledVector(N4, 3 * u * u * t).addScaledVector(N5, 3 * u * t * t).addScaledVector(N6, t * t * t); };
  Object.assign(Q, { uE0: { value: E0 }, uW1: { value: W1 }, uW2: { value: W2 }, uW3: { value: W3 }, uW4: { value: N4 }, uW5: { value: N5 }, uW6: { value: N6 }, uSpin: { value: new THREE.Vector4(0, 0, 0, 1) }, uFlow: v1(0), uCut1: v3([0, 0, 0]), uCut2: v3([0, 0, 0]) });
  const WAY = `uniform vec3 uE0, uW1, uW2, uW3, uW4, uW5, uW6, uO, uU0; uniform vec4 uSpin; uniform float uOut, uFlow, uOpen;
vec3 way(float s) { bool on = s > ${SO}; float t = on ? min((s - ${SO}) / ${SE}, 1.0) : s / ${SO}, u = 1.0 - t; return (on ? uW3 : uE0) * (u * u * u) + (on ? uW4 : uW1) * (3.0 * u * u * t) + (on ? uW5 : uW2) * (3.0 * u * t * t) + (on ? uW6 : uW3) * (t * t * t); }
`, PULL = `float parted(float fo) { return smoothstep(0.50, 0.92, uOut) * (1.0 - smoothstep(0.34, 0.52, fo)); }
// a place p of the cloud (or on the strings below it: fo from 0 on the hill to 1 with the egg) on its way out
vec3 pulled(vec3 P, float fo) {
  vec3 r = P - uE0; float s = max(uOut - (1.0 - fo) * 0.26, 0.0) * smoothstep(0.05, 0.85, fo); s *= 1.0 - 0.62 * parted(fo); s += (uOut - s) * 0.55 * smoothstep(0.50, 0.92, uOut) * smoothstep(0.36, 0.60, fo); vec3 T = vec3(1e-5); for (int i = 0; i < 2; i++) T += way(max(s + (i == 0 ? 0.02 : -0.02), 0.0)) * (i == 0 ? 1.0 : -1.0); T = normalize(T); float back = max(-dot(r, T), 0.0), mv = smoothstep(0.0, 0.22, s);
  s = max(s - mv * back * 0.22 * fo * fo, 0.0); vec4 q = uSpin; q.xyz *= fo; q = normalize(q); vec3 r1 = fxTurn(q, r), a1 = T * dot(r1, T); r1 = mix(r1, a1 * 1.3 + (r1 - a1) * mix(0.45, 1.0 + 0.30 * smoothstep(0.55, 1.1, uOut), fo), mv);
  { float b = fo * (1.0 - fo) * 4.0 * mv, a = P.x * 23.0 + P.z * 17.0; vec3 w = cross(T, vec3(0.2, 0.3, 1.0)); r1 += (w * sin(fo * 5.0 + 0.35 * a + uT * 0.33) + cross(T, w) * cos(fo * 6.3 + 0.27 * a - uT * 0.27)) * (0.050 * b); }
  return way(s) + r1 + 0.012 * sin(uT * vec3(0.31, 0.37, 0.29) + P.zxy * 9.0) * (0.4 + length(r) * 3.0) * smoothstep(0.02, 0.4, fo);
}
`;
  yield;
  // ---- the egg on its hill, and every cell that stands free
  const go = new THREE.Group(); set.group.add(go); const ball = EGGK.ball(set, { order: 44 }), U = ball.material.uniforms, ES = M.es; const uB = U.uA = { value: 1 }; ball.scale.setScalar(ES); go.add(ball); go.position.set(...M.egg);
  { const l = V(...M.glow); U.uLit.value.set(l.x, l.y, l.z, 1.9); } U.uLitC.value.set(1, .78, .50); U.uFront.value.set(.24, .155, .085); U.uDense.value = .72; U.uBody.value.set(.62, .66, .42).normalize(); U.uSheen.value = .14; U.uWarm.value.set(1.62, 1.24, .92); U.uShell.value = .36;
  const uLit2 = { value: U.uLit.value.clone() }, cells = mine(EGGK.cells(set, M.n, { uniforms: Object.assign({}, Q, { uA: v1(1), uTo: Q.uEgg, uLit: uLit2, uLitC: U.uLitC, uFront: v3([.17, .105, .060]) }), head: 'uniform float uShow, uSmall, uGo;\n#ifdef attribute\n' + WAY + PULL + SHAFT.replace('uEgg, uO, uU0, uC;', 'uEgg, uC;') + '\n#endif\nvarying float vBaked; varying vec3 vAt; uniform vec3 uTo;\n', last: `{ vec4 h = fluid(eye, P); vBk = h.rgb / max(h.a, 1e-4); vOn = 1.0 - h.a; }`, move: `
  vBaked = step(rb, 0.0); rb = abs(rb); vAt = P; if (vBaked < 0.5) { vec3 g = P - uEgg; S.y += 0.45 * uLamp * (1.0 - uOpen) / (1.0 + 24.0 * dot(g, g)); } { vec3 e = fxSeat(), q = e - uC; float lq = length(q), w = length(e - P); ra *= smoothstep(0.45, 0.95, w); if (S.w > 0.002 && S.w < 0.006 || vBaked > 0.5) ra *= 1.0 - smoothstep(2.3, 2.6, lq) * smoothstep(0.35, 0.55, dot(P - uC, q) / (lq * length(P - uC))); } { float ap = S.w > 0.01 && vBaked < 0.5 ? smoothstep(0.0, 0.2, uShow) : smoothstep(0.55, 1.0, uShow); if (vBaked > 0.5) { ap *= 1.0 - smoothstep(0.1, 0.8, uSmall); if (uAR > 0.5) ap *= smoothstep(0.10, 0.45, dot(normalize(P), vec3(0.062, 0.139, -0.988))); } ra *= ap; rb *= ap; if (uGo > 0.5 && S.w < 0.5) { ra = 0.0; rb = 0.0; } }   // (once you are outside only the egg's own cloud is left; small things come and go by their size; the egg's own cells at once: the ovary's egg wears the same ones, sets/organ.js)
  if (S.w > 0.006 && S.w < 0.01) { float a = S.x * 39.0; P += vec3(sin(uT * 0.061 + a), 0.8 * sin(uT * 0.047 + a * 2.3), cos(uT * 0.053 + a * 1.7)) * 0.09; ax = normalize(ax + 0.6 * vec3(sin(uT * 0.09 + a), cos(uT * 0.11 + a), sin(uT * 0.07 - a))); }   // (adrift, a clump together)
  { float fo = S.w; if (fo > 0.01) { vec3 P1, d1, f1; for (int i = 0; i < uThree; i++) { vec3 h = pulled(P + ax * (i == 1 ? 0.01 : 0.0), i == 2 ? min(fo + 0.03, 1.0) : fo); if (i == 0) P1 = h; else if (i == 1) d1 = h - P1; else f1 = h - P1; } float mv = smoothstep(0.0, 0.10, uOut) * (1.0 - smoothstep(0.75, 1.0, fo)); ax = normalize(mix(normalize(d1), normalize(f1 + 1e-5), mv)); rb *= 1.0 + 0.5 * mv; P = P1; { vec3 e = fxSeat(), c = way(uOut), d = c - e, v = P - e; float l = length(d); d /= l; float al = dot(v, d), of = length(v - d * al), k = smoothstep(0.0, 0.05, l - al) * (1.0 - smoothstep(0.10, 0.20, of)) * smoothstep(0.35, 0.7, uOut); ra *= 1.0 - k; rb *= 1.0 - k; }   /* (none stands between you and the egg) */ { float w = smoothstep(0.42, 0.80, length(fxSeat() - P)); ra *= w; rb *= w; } S.y = mix(S.y, mix(0.34, 0.62, smoothstep(0.60, 0.95, fo)), 0.6 * uOpen * smoothstep(0.0, 0.1, uOut)); col = mix(col, vec3(1.0, 0.74, 0.46), 0.6 * smoothstep(0.15, 0.55, uOut) * smoothstep(0.60, 0.95, fo)); } else if (fo < 0.002) { if (vBaked < 0.5) S.y = max(S.y, 0.42 * uOpen); if (vBaked < 0.5) col = mix(col, vec3(0.74, 0.46, 0.25), 0.55 * uOpen); } }`, dense: .58, shine: .07, body: `
  if (vBaked > 0.5) {   // (a cell of the wall, or one that has let go: it has the light worked out for its place)
    float e = 0.5 + 0.5 * dot(n, normalize(uTo - vAt)); c = vCol * (vS.y * vS.y * 4.4) * ((0.56 + 0.40 * nv + 0.40 * e * e) * (0.55 + 0.45 * vS.z) * (0.80 + 0.45 * g.r) * (1.0 - 0.14 * nu)); c += vec3(1.0, 0.72, 0.42) * (vS.y * (0.10 * rim * e + 0.5 * pow(max(dot(n, normalize(normalize(uTo - vAt) + V)), 0.0), 60.0)));
  } else {
    c = c * (0.58 + 0.62 * side) + vCol * uLitC * (vS.y * (0.05 + 0.20 * nv) * (0.35 + 0.65 * side)); c *= mix(vec3(1.50, 1.02, 0.76), vec3(1.46, 1.16, 0.98), side);
  }
  if (uSmall > 0.0) c = mix(c, vec3(0.60, 0.36, 0.17) * (0.10 + 0.75 * max(dot(n, vec3(-0.576, 0.613, 0.540)), 0.0) + 0.12 * nv), uSmall);` })); { const p = MODELS.arr('room', 'cp'), q = MODELS.arr('room', 'ca'), P = cells.at.iP, A = cells.at.iQ; for (let i = 0; i < p.length; i++) { const w = i % 4 === 3; P[i] = p[i] * (w ? M.sw : M.sp); A[i] = q[i] * (w ? M.sw : 1 / 32767); } } cells.at.iS.set(MODELS.arr('room', 'cs')); cells.at.iC.set(MODELS.arr('room', 'cc')); set.group.add(cells);
  yield;
  // the cloud's sticky stuff: fine threads from the hill into the cloud, drawn out behind the egg as it goes
  { const sn = MODELS.arr('room', 'sn'), sp = MODELS.arr('room', 'sp'), L = []; for (let i = 0, o = 0; i < sn.length; i++) { const pts = []; for (let k = 0; k < sn[i]; k++, o += 3) pts.push([sp[o] * M.sp, sp[o + 1] * M.sp, sp[o + 2] * M.sp]); L.push({ pts, w: .0022, light: .5 + .5 * ((i * 37 % 100) / 100), col: '#ffd9a8' }); }
    // (and a few faint threads of the fluid's own that hang in it and stir with it, none nearer to your seat than a meter and a half)
    { let sd = 11; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }, CC = V(...M.C);
    for (let i = 0; i < 18; i++) { let p, d = V(r() - .5, r() - .5, r() - .5).normalize(), b = V(r() - .5, r() - .5, r() - .5), pts = []; do p = V(4.6 * (r() - .5) + M.C[0] * .6, 4.2 * (r() - .5) + M.C[1] * .5, 4.8 * (r() - .5) + M.C[2]); while (p.length() < 1.5);
      for (let k = 0; k < 22; k++) { pts.push([p.x, p.y, p.z]); b.x += .5 * (r() - .5); b.y += .5 * (r() - .5); b.z += .5 * (r() - .5); d.addScaledVector(b, .16).normalize(); const l = p.length(); if (l < 1.5) d.addScaledVector(p, .35 / l).normalize(); if (Math.hypot((p.x - M.C[0]) / 3.1, (p.y - M.C[1]) / 3, (p.z - M.C[2]) / 3.35) > .78) d.addScaledVector(p.clone().sub(CC), -.12).normalize(); p.addScaledVector(d, .075); } L.push({ pts, w: .0016, light: .22 + .30 * r(), col: '#ffdcae', free: 1 }); } }
    const silk = mine(FX.threads(set, L, { light: .30, minPx: .55, maxPx: 1.7, order: 45, depth: false, uniforms: Q, head: '#ifdef attribute\nuniform float uShow, uGo;\n' + WAY + PULL + '#endif\n', move: `if (iAux.w > 0.5) { A += 0.07 * sin(uT * 0.11 + A * 1.3 + 2.0); B += 0.07 * sin(uT * 0.11 + B * 1.3 + 2.0); light *= smoothstep(0.5, 1.0, uShow) * (1.0 - uGo) * smoothstep(0.7, 1.3, length(0.5 * (A + B) - fxSeat())); } else { float e = 0.02, a = s2.x, b = s2.y; vec3 a0, b0; for (int i = 0; i < uFour; i++) { bool j = i == 1 || i == 3; vec3 h = pulled((j ? B : A) + (i < 2 ? vec3(0.0) : j ? Tb * e : Ta * e), j ? b : a); if (i == 0) a0 = h; else if (i == 1) b0 = h; else if (i == 2) Ta = h - a0; else Tb = h - b0; } A = a0; B = b0; if (uOut > 0.001) { Ta = mix(Ta, normalize(B - A) * e, 0.7); Tb = mix(Tb, normalize(B - A) * e, 0.7); } light *= smoothstep(0.0, 0.10, a) * (0.35 + 0.65 * uOpen) * smoothstep(0.45, 1.7, length(0.5 * (A + B) - fxSeat())) * (1.0 - smoothstep(0.48, 0.74, uOut) * smoothstep(0.20, 0.36, a) * smoothstep(0.66, 0.46, a)); } if (light < 0.004) { A = vec3(0.0, -99.0, 0.0); B = A; }` })); set.group.add(silk); set.silk = silk; }
  yield;
  // ---- the fluid: motes that drift, light up in the beam and go with it; and threads of its own silk, almost nothing
  const motes = mine(FX.beads(set, 560, { rough: .5, minPx: .7, glow: 1.5, split: false, order: 48, uniforms: Q, head: '#ifdef attribute\n' + WAY + '#endif\nuniform vec3 uX1, uY1, uCut1, uCut2, uC; uniform float uTear, uShow;', move: `
  if (iCol.a < 0.01) {
    float l = P.y, w = P.x, a = w < 0.5 ? 3.75 : 0.35, go = smoothstep(l * 0.8, l * 0.8 + 0.2, clamp(uTear * 1.7 - 0.45, 0.0, 1.0)) * (1.0 - smoothstep(0.55, 0.9, uOut));
    vec3 rim = w < 0.5 ? uCut1 : uCut2, d = uU0 * (0.40 * l) - (uX1 * cos(a) + uY1 * sin(a)) * (0.10 * l + 0.34 * l * l); vec3 c = vec3(sin(l * 6.0 + uT * 0.21 + w * 2.0), sin(l * 5.0 - uT * 0.17 + 1.0), cos(l * 7.0 + uT * 0.13)) * (0.07 * l);
    P = rim + d + c + (vec3(iAux.y, iAux.z, iAux.w) - 0.5) * (0.006 + 0.15 * l * l * l); r *= go * (1.0 - 0.7 * l); on = go > 0.01 ? 1.0 : 0.0; lit = 0.0;
  } else { float a = iAux.y * 6.283, b = iAux.z, w = iAux.w; P += vec3(sin(uT * 0.05 + a), 0.8 * sin(uT * 0.037 + a * 2.3) , cos(uT * 0.043 + a * 1.7)) * (0.10 + 0.16 * b);
    float s = clamp((uFlow - 0.55 * w) / 0.45, 0.0, 1.0); s = s * s * (3.0 - 2.0 * s); vec3 E = uW3 + uU0 * 0.5; P = mix(P, E + (P - E) * 0.10, s); P += cross(uU0, P - E) * (0.5 * s * (1.0 - s)); }
  r *= smoothstep(0.55, 1.0, uShow) * smoothstep(0.42, 0.70, length(P - fxSeat()));`, last: 'vBk = vec3(0.62, 0.27, 0.11);' }));
  { let sd = 7; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }; for (let i = 0; i < 430; i++) { let x, y, z; do { x = 6.2 * (r() - .5); y = 6 * (r() - .5); z = 6.7 * (r() - .5); } while (Math.hypot(x / 3.1, y / 3, z / 3.35) > .84 || Math.hypot(x + M.C[0], y + M.C[1], z + M.C[2]) < .85); const b = r(); motes.at.iPos.set([x + M.C[0], y + M.C[1], z + M.C[2], .0013 + .0022 * b * b], 4 * i); motes.at.iCol.set([255, 200 + 40 * r(), 120 + 50 * r(), 40 + 50 * r()], 4 * i); motes.at.iAux.set([120, 255 * r(), 255 * r(), 255 * r()], 4 * i); }
    // (the last 130 are red blood cells: two capillaries at the edge that bleed a little, a thread each, drawn out with the fluid)
    for (let i = 0; i < 130; i++) { const k = 430 + i, w = i < 84 ? 0 : 1; motes.at.iPos.set([w, (i % 84) / 84 + .01 * r(), r(), .0050 + .0022 * r()], 4 * k); motes.at.iCol.set([214, 38, 28, 0], 4 * k); motes.at.iAux.set([235, 255 * r(), 255 * r(), 255 * r()], 4 * k); }
    motes.sent(); set.group.add(motes); }
  yield;
  // some cells that have let go and float close by: large, and soft as things are that one does not look at. (Seen from further off, as a page's camera may, they are cells like others)
  const soft = (() => {
    const L = [[-25, 13, .95, .036], [-37, -15, 1.25, .046], [31, 15, 1.10, .044], [47, -7, .85, .032], [20, -30, 1.30, .048], [-11, 35, 1.20, .036], [72, 22, 1.20, .046], [-78, 9, .80, .034], [112, -10, 1.10, .046], [-122, 16, .90, .040], [166, 2, 1.20, .048], [9, -62, 1.10, .046], [62, -46, 1.10, .040], [-52, -52, .95, .036], [4, 66, 1.20, .046]].map(([a, e, d, r]) => [d * Math.sin(a * Math.PI / 180) * Math.cos(e * Math.PI / 180), d * Math.sin(e * Math.PI / 180), -d * Math.cos(a * Math.PI / 180) * Math.cos(e * Math.PI / 180), r]).concat([[.30, .60, 1.0, .042], [1.33, .00, .95, .036], [.52, -.16, .72, .030], [1.22, .66, .60, .040], [.02, .16, 1.10, .030]]), n = L.length;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = n; g.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(L.flat()), 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    const m = FX.over(new THREE.ShaderMaterial({ name: 'room-soft', uniforms: FX.own(set, Object.assign({}, Q)), vertexShader: FX.code.shared + FX.code.vshared + `attribute vec4 iPos; uniform vec3 uG; uniform float uShow, uSmall; varying vec2 vQ; varying vec4 vS; varying vec2 vG;
void main() { float a = float(gl_InstanceID) * 2.4; vec3 P = iPos.xyz + 0.10 * vec3(sin(uT * 0.071 + a), 0.8 * sin(uT * 0.053 + a * 2.3), cos(uT * 0.061 + a * 1.7)), E = fxEye() - P; float d = length(E), near = 0.45 + 0.55 * smoothstep(2.2, 1.0, d), r = iPos.w * (0.25 + 1.15 * near) * smoothstep(0.35, 0.60, d); vec3 F = E / d, X = normalize(cross(vec3(0.0, 1.0, 0.0), F)), Y = cross(F, X);
  float el = 1.0 + 0.22 * sin(a * 3.1), w = a + uT * 0.05; vec2 q = position.xy, k = vec2(q.x * el, q.y / el); k = vec2(k.x * cos(w) - k.y * sin(w), k.x * sin(w) + k.y * cos(w)); vQ = q; vec2 g = vec2(dot(uG, X), dot(uG, Y)); vG = vec2(dot(g, vec2(cos(w), sin(w))) * el, dot(g, vec2(-sin(w), cos(w))) / el); vS = vec4(near, fract(a * 0.37), 0.5 + 0.5 * dot(-F, uG), smoothstep(2.8, 1.7, d) * smoothstep(0.7, 1.0, uShow) * (1.0 - uSmall)); gl_Position = fxClip(P + (X * k.x + Y * k.y) * r); }`,
      fragmentShader: FX.code.shared + `varying vec2 vQ; varying vec4 vS; varying vec2 vG; uniform float uIn;
void main() { float q = length(vQ), near = vS.x, on = smoothstep(1.0, mix(0.93, 0.25, near), q) * mix(0.85, 0.60, near) * vS.w; float s = dot(vQ, vG), rim = q * q * (0.5 + 0.5 * s / max(q, 1e-3)), nu = smoothstep(0.55, 0.15, length(vQ + 0.12));
  vec3 c = mix(vec3(0.74, 0.21, 0.090), vec3(0.88, 0.33, 0.120), vS.y) * (0.48 + 0.45 * vS.z + 0.24 * s) * (1.0 - 0.10 * nu) + vec3(0.95, 0.42, 0.16) * (rim * (0.10 + 0.55 * vS.z)); c *= uIn; gl_FragColor = vec4(fxFin(c * uGain.w), 1.0) * on; }` })); m.toneMapped = false; set.mats.push(m);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 47; set.group.add(e); return e; })();
  const ro = MODELS.arr('room', 'ro'), rd = MODELS.arr('room', 'rd'), rp = gr.attributes.position.array, [bp, bs] = gr.userData.box, cuts = [Q.uCut1.value, Q.uCut2.value];
  const spin = new THREE.Quaternion(), axis = V(.5, .3, .8).normalize(), P0 = V(0, 0, 0), dir = V(0, 0, 0), l0 = V(U.uLit.value.x, U.uLit.value.y, U.uLit.value.z);
  const vec = a => `vec3(${a.toArray().map(x => x.toFixed(4)).join(', ')})`, KEYH = bv(FX.u.uKey.value.toArray()), LOUT = bv([.42, .76, -.50]).normalize();   // (the ovary's light, in the turned hall; and the light on the egg out there, from behind)
  // The ovary's set as one sees it from the turned hall and outside it: its closed skin has no hole where the wall opens, so it is not drawn while one is in the hall (from within nobody
  // sees it, and one goes out through it); its fringe gives way to the one below (taken out by their layer: `visible` stays the ovary's own); and the place outside is dim, without the studio's cold gleams, further things lost in it
  const OG = { s: undefined, skin: [], leaf: [], dots: [], was: 0, k: [0, 0], lit: 1 }, seen = (l, on) => { for (let i = 0; i < l.length; i++) l[i].layers.mask = on ? 1 : 0; }, outside = how => {   // how: 0 not mine, 1 in the turned hall, 2 outside it, 3 on the way in (from in there nobody sees the fringe, and soon not the small grains), 4 a little later
    if (OG.s === undefined) { OG.s = typeof GL !== 'undefined' && GL.sets && GL.sets.organ || null; const a = ['lid', 'back'].map(k => MODELS.geo('organskin', k)); if (OG.s) { OG.s.group.traverse(e => { if (a.includes(e.geometry)) OG.skin.push(e); else if (e.geometry && e.geometry.attributes.aLa) OG.leaf.push(e); else if (e.material && /^fx-beads/.test(e.material.name)) OG.dots.push(e); }); const f = OG.s.fx.uFogK.value; OG.k = [f.x, f.y]; } }
    if (!OG.s || !(how || OG.was)) return; const f = OG.s.fx, all = how === 1 || how === 2, was = OG.was === 1 || OG.was === 2; if (all) seen(OG.skin, how === 2); else if (was) seen(OG.skin, true);
    if (how) seen(OG.leaf, false); else seen(OG.leaf, true); if (how === 1 || how === 4) seen(OG.dots, false); else if (OG.was === 1 || OG.was === 4) seen(OG.dots, true);
    if (all) { f.gain(.62, .62, .35, .92); OG.s.skinLit = OG.lit; f.fog(5.0, .16); } else if (was) { f.gain(1, 1, 1, 1); f.fog(OG.k[0], OG.k[1]); OG.s.skinLit = 1; } OG.was = how; };
  yield;
  // ---- on the ovary's skin, over the opening: the wound, small, dark and wet, its lips drawn together, a bead of the fluid on it. It lies on the skin as the skin is (looked up
  // here, along the lines from the follicle's middle) and goes in with it as the follicle falls together (organ_ripe, the organ's own rule)
  const wound = yield* (function* () {
    const c0 = PL.slice(0, 3), dir0 = V(...tu(W3.x, W3.y, W3.z)).sub(V(...c0)).normalize(), e1 = V(0, 1, 0).cross(dir0).normalize(), e2 = dir0.clone().cross(e1), NR = 15, NA = 72, P = [], B = [], A = [], I = [], tris = [];
    for (const k of ['lid', 'back']) { const g = MODELS.geo('organskin', k), p = g.attributes.position.array, ix = g.index.array, b = g.userData.box, q = i => [0, 1, 2].map(j => b[0][j] + p[3 * i + j] / 65535 * b[1][j] - c0[j]); for (let i = 0; i < ix.length; i += 3) { const a = q(ix[i]), l = Math.hypot(...a); if ((a[0] * dir0.x + a[1] * dir0.y + a[2] * dir0.z) / l > .62) tris.push(a, q(ix[i + 1]), q(ix[i + 2])); } yield; }
    const hit = d => { let best = 1e3; for (let i = 0; i < tris.length; i += 3) { const a = tris[i], b = tris[i + 1], c = tris[i + 2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], hx = d.y * v[2] - d.z * v[1], hy = d.z * v[0] - d.x * v[2], hz = d.x * v[1] - d.y * v[0], t = u[0] * hx + u[1] * hy + u[2] * hz; if (Math.abs(t) < 1e-9) continue; const s = [-a[0], -a[1], -a[2]], U1 = (s[0] * hx + s[1] * hy + s[2] * hz) / t; if (U1 < -.01 || U1 > 1.01) continue; const qx = s[1] * u[2] - s[2] * u[1], qy = s[2] * u[0] - s[0] * u[2], qz = s[0] * u[1] - s[1] * u[0], V1 = (d.x * qx + d.y * qy + d.z * qz) / t; if (V1 < -.01 || U1 + V1 > 1.01) continue; const k = (v[0] * qx + v[1] * qy + v[2] * qz) / t; if (k > .05 && k < best) best = k; } return best < 1e3 ? best : .35; };
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { if (j === 36 || !j) yield; const r = i / NR, a = j / NA * 2 * Math.PI, w = .21 * Math.pow(r, 1.25), d = dir0.clone().addScaledVector(e1, Math.cos(a) * w * 1.25).addScaledVector(e2, Math.sin(a) * w).normalize(), k = j === NA ? A[4 * (i * (NA + 1)) + 2] : hit(d), l = bv([d.x, d.y, d.z]); P.push(l.x, l.y, l.z); B.push(l.x * k, l.y * k, l.z * k); A.push(r, a, k, 0); if (i < NR && j < NA) { const o = i * (NA + 1) + j, n = o + NA + 1; I.push(o, n, o + 1, o + 1, n, n + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(B, 3)); b.setIndex(I); b.computeVertexNormals(); g.setAttribute('normal', b.attributes.normal); }   // (the skin's own slope under it; the lips' is worked out for each pixel)
    const FORM = `float wk(float r, float a) { return r * (1.0 + 0.16 * sin(3.0 * a + 1.0) + 0.10 * sin(5.0 * a) + 0.06 * sin(9.0 * a + 2.0)); }
float wh(float k, float a) { float e = (k - 0.40) / 0.13; return 0.018 * exp(-e * e) * (1.0 + 0.35 * sin(7.0 * a + 0.8 * sin(3.0 * a))) - 0.004 * (1.0 - smoothstep(0.08, 0.34, k)); }
`;
    const m = FX.over(new THREE.ShaderMaterial({ name: 'room-wound', uniforms: FX.own(set, { uC: Q.uC, uRipe: v1(.5), uLit1: Q.uLit1, uKeyH: { value: KEYH }, uEnv: FX.u.uEnv }), vertexShader: FX.code.shared + FX.code.vshared + `attribute vec4 aW; uniform vec3 uC; uniform float uRipe; varying vec3 vP, vV, vN; varying vec2 vW;
` + FORM + `void main() { float d = pow(max(aW.z * aW.z * aW.z + uRipe * uRipe * uRipe - 0.001, 1e-6), 0.3333333), r = aW.x, a = aW.y; d += 0.004 + wh(wk(r, a), a); vW = vec2(r, a); vN = normal; vP = uC + position * (d * ${(1 / KO).toFixed(4)}); vV = fxEye() - vP; gl_Position = fxClip(vP); }`,
      fragmentShader: FX.code.shared + `uniform vec3 uKeyH; uniform float uLit1; uniform highp samplerCube uEnv; varying vec3 vP, vV, vN; varying vec2 vW;
` + FORM + `void main() { vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.0) N = -N; float k = wk(vW.x, vW.y), a = vW.y, fold = sin(a * 13.0 + 1.6 * sin(a * 4.0) + k * 5.0);
  { float h = (wh(k, a) + 0.0013 * fold * smoothstep(0.06, 0.30, k) * smoothstep(0.85, 0.5, k)) * ${(1 / KO).toFixed(4)}; vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float q = dot(sx, r1); N = normalize(abs(q) * N - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) + 1e-9 * N); }   // (its lips and folds, smooth however near one stands)
  float red = 1.0 - smoothstep(0.42, 0.95, k + 0.05 * fold);
  vec3 col = mix(vec3(0.60, 0.33, 0.27), vec3(0.42, 0.055, 0.05), red); col = mix(col, vec3(0.13, 0.010, 0.014), smoothstep(0.36, 0.14, k + 0.03 * fold)); col *= 0.90 + 0.12 * fold * smoothstep(0.1, 0.4, k);
  float nk = clamp(dot(N, uKeyH) * 0.8 + 0.2, 0.0, 1.0), nv = clamp(dot(N, V), 0.0, 1.0); vec3 c = col * (uKeyC * nk + 0.20) + col * vec3(0.10, 0.03, 0.02); vec3 H = normalize(uKeyH + V); c += vec3(1.0, 0.88, 0.76) * (pow(max(dot(N, H), 0.0), 60.0) * 0.55 * smoothstep(0.75, 0.25, k)) + vec3(0.30, 0.14, 0.11) * pow(1.0 - nv, 3.0) * red;
  float on = (1.0 - smoothstep(0.55, 0.98, k + 0.06 * fold)) * uA; gl_FragColor = vec4(fxFin(c * (uGain.w * uLit1)), 1.0) * on; }` })); m.toneMapped = false; m.depthWrite = false; set.mats.push(m);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 40.5; e.visible = false; set.group.add(e); return e;
  })();
  yield;
  // ---- your own way out, after the egg: up through the opening (at .5 of room_go) and on. In a headset your seat goes, to a place before the fringe; on a page the camera, from the
  // view 'watch' to the view 'taken' (keepOut, the engine's word for a set that says where the camera may be), its look on the egg. One line each, in the hall's meters
  const EL = Math.PI / 180, eyeOf = ([az, el, d, x, y, z]) => [x + d * Math.cos(el * EL) * Math.sin(az * EL), y + d * Math.sin(el * EL), z + d * Math.cos(el * EL) * Math.cos(az * EL)], WATCH = [2, -15, 6.8, .16, 1.21, -2.35], TAKEN = [4, -9, 1.22, 1.24, .15, .10], WOUND = [24, 10, 1.25, 1.12, .13, .08];
  const bez = (A, B, C, D, t, out) => { const u = 1 - t; return out.set(0, 0, 0).addScaledVector(A, u * u * u).addScaledVector(B, 3 * u * u * t).addScaledVector(C, 3 * u * t * t).addScaledVector(D, t * t * t); };
  const line = (A, a, D, out, e, w, w1 = w) => { const m = W3.clone().add(V(0, -.05, 0)), L = [V(...A), V(...A).add(V(...a)), m.clone().addScaledVector(U0, -w), m, m.clone().addScaledVector(U0, w1), V(...D).add(V(...e)), V(...D)]; return (g, o) => (g < .5 ? bez(L[0], L[1], L[2], L[3], g * 2, o) : bez(L[3], L[4], L[5], L[6], g * 2 - 1, o)); };
  const seatEnd = V(-.585, 3.198, -2.544), pageAt = line(eyeOf(WATCH), [0, .25, -1.8], bk(eyeOf(TAKEN)).toArray(), null, bv([-1.6, -.3, -4.4]).toArray(), .9);
  // (your seat's two bows are laid out by their length: you go at one pace, under a meter a second, with a soft start and a soft stop, the egg always ahead of you and a little to the
  // right of the panel. room_go runs on 7.7 s of the story, eased: UNX takes that ease off; the seat has the first 7.6 s of it, the page's camera the last 6.8 s)
  const UNX = y => .5 - Math.sin(Math.asin(clamp(1 - 2 * y, -1, 1)) / 3), pageGo = y => st(.117, 1, UNX(y)), SEAT = (() => { const m = W3.clone().addScaledVector(V(...M.X1), -.198).addScaledVector(V(...M.Y1), .100), d = V(-.118, .172, -.978), B = [[V(0, 0, 0), V(-.547, .191, -1.201), m.clone().addScaledVector(d, -2.299), m], [m, m.clone().addScaledVector(d, .894), seatEnd.clone().add(V(0, -.059, -.761)), seatEnd]], N = 128, L = new Float32Array(2 * N + 1), p = V(0, 0, 0), q = V(0, 0, 0); for (let i = 1; i <= 2 * N; i++) { const k = i > N ? 1 : 0; bez(...B[k], (i - k * N) / N, p); L[i] = L[i - 1] + p.distanceTo(q); q.copy(p); } return { B, N, L }; })();
  // (how far along it one is: 0 .. .5 the opening .. 1 there)
  const seatGo = y => { const x = clamp(UNX(y) / .987, 0, 1), a = .158, e = u => a * (u * u * u - u * u * u * u / 2), w = (e(clamp(x / a, 0, 1)) + Math.max(x - a, 0) - (x > 1 - a ? (x - 1 + a) - (a / 2 - e(clamp((1 - x) / a, 0, 1))) : 0)) / (1 - a), { L, N } = SEAT, l = clamp(w, 0, 1) * L[2 * N]; let i = 0, j = 2 * N; while (j - i > 1) { const k = i + j >> 1; if (L[k] <= l) i = k; else j = k; } return (i + (l - L[i]) / Math.max(L[j] - L[i], 1e-6)) / (2 * N); };
  const seatAt = (g, o) => bez(...SEAT.B[g < .5 ? 0 : 1], g < .5 ? g * 2 : g * 2 - 1, o), seated = () => (typeof XR !== 'undefined' && XR.on) || (typeof GL !== 'undefined' && !!GL.seat);
  const LW = V(...WATCH.slice(3)), LT = bk(TAKEN.slice(3)), cp = V(0, 0, 0), lp = V(0, 0, 0), keep = [0, 0, 0], tu3 = (p, o) => { const x = p.x - M.C[0], z = p.z - M.C[2]; o[0] = PL[0] + KO * (x * CP + z * SP); o[1] = PL[1] + KO * (p.y - M.C[1]); o[2] = PL[2] + KO * (z * CP - x * SP); return o; }; let now = null; const look = [0, 0, 0];
  yield;
  // ---- the fringe that takes the egg in. The ovary's own (sets/organ.js) only sways; while one is in the turned hall and outside it this one stands in its place, at the same mouth, in the
  // same colors: three rows of soft leaves and a long one that reaches the ovary. Each is a strip along a bow of four points, worked out here once a leaf and frame (bows; the leaf round it in the vertex shader): open and waiting, turned
  // towards the opening; then (room_take, one after another) round behind the egg; then folded over it into the mouth, the egg's light coming through them
  const MU = bv(FR.u), MV = bv(FR.v), MR = FR.e[3] / KO, take = (() => {
    const nu = 26, nv = 12, P = [], N = [], I = [], A = [], B = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(i / nu, Math.sin((2 * j / nv - 1) * 1.25) / Math.sin(1.25), 0); N.push(0, 0, 1); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    let sd = 77; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; };
    // (angle round the mouth, distance from its middle, height over it, length; seed, half width, frill, row)
    for (const [n, r0, h, L, w, k] of [[14, 1.60, 1.16, 2.20, .34, 0], [10, 1.28, 1.05, 1.85, .30, 1], [6, .80, .45, 1.45, .24, 2], [7, 1.66, 1.10, 1.9, .30, 4]]) for (let i = 0; i < n; i++) { A.push((i + .75 * r() + .37 * k) / n * 2 * Math.PI, r0 * MR * .95, h, L * (.78 + .5 * r())); B.push(r(), w * (.75 + .55 * r()), 7 + 6 * r(), k); }
    { const q = O.clone().sub(MO); /* (the long one) */ A.push(Math.atan2(q.dot(MV), q.dot(MU)) + .75, 1.42 * MR, 1.05, 3.3); B.push(.37, .30, 9, 3); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.instanceCount = B.length / 4; g.setAttribute('aL', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aM', new THREE.InstancedBufferAttribute(new Float32Array(B), 4));
    // the bows. see: where one stands; e: the egg; T: room_take; t: the time
    const nl = B.length / 4, bow = [0, 1, 2, 3].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(3 * nl), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('b' + k, a); return a; });
    const Z2 = pageAt(.57, V(0, 0, 0)), Z3 = pageAt(.80, V(0, 0, 0)), MC = V(...M.C), [D, S, sw, b0, b1, b2, b3, x, y, z, aw, t2, t3] = Array.from({ length: 13 }, () => V(0, 0, 0)), mix = lerp, into = (v, w, k) => v.lerp(w, k);
    const off = (p, a, b, r) => { x.subVectors(b, a); y.subVectors(p, a); y.addScaledVector(x, -clamp(y.dot(x) / x.dot(x), 0, 1)); const l = Math.max(y.length(), 1e-3); return p.addScaledVector(y, Math.max(r - l, 0) / l); };
    const free = p => { off(p, O, seatEnd, 1.25); off(p, Z2, Z3, 1.35); y.subVectors(p, MC); return p.copy(MC).addScaledVector(y, Math.max(1, 4 / y.length())); };   // (none stands in the ovary, nor in the way of the egg, of your seat, of the page's camera)
    // (until the fringe closes no leaf stands in the egg's cloud, nor between it and you: each gives way to the side it grows on)
    const give = (b, see, e, R, k) => { x.subVectors(e, see); const L2 = Math.max(x.dot(x), 1e-3), t = clamp(y.subVectors(b, see).dot(x) / L2, 0, 1), r = R * mix(.30, 1, t); y.addScaledVector(x, -t); z.subVectors(b0, see); z.addScaledVector(x, -z.dot(x) / L2).normalize(); return b.addScaledVector(z, k * st(1.5 * r, .9 * r, y.length()) * Math.max(r - y.dot(z), 0)); };
    const shy = (b, see) => { y.subVectors(b, see); z.subVectors(b0, see).normalize(); return b.addScaledVector(z, st(1.35, .85, y.length()) * Math.max(.85 - y.dot(z), 0)); };   // (nor does one come round behind you or into your face)
    const bows = (see, e, T, t) => {
      for (let i = 0; i < nl; i++) {
        const a = A[4 * i], R = A[4 * i + 1], L = A[4 * i + 3], sd = B[4 * i], r4 = B[4 * i + 3], skirt = r4 > 3.5, lg = r4 > 2.5 && !skirt, row = skirt ? 0 : r4;
        D.copy(MU).multiplyScalar(Math.cos(a)).addScaledVector(MV, Math.sin(a)); S.crossVectors(MA, D);
        sw.copy(D).multiplyScalar(.10 * Math.sin(t * .50 + a - 1) + .04 * Math.sin(t * .93 + 3 * a)).addScaledVector(S, .12 * Math.sin(t * .41 + 2 * a)).addScaledVector(MA, .06 * Math.sin(t * .37 + a * 1.7));
        b0.copy(MO).addScaledVector(MA, A[4 * i + 2]).addScaledVector(D, R); const o = (row < .5 ? 1 : row < 1.5 ? .62 : row < 2.5 ? .30 : .15) * (.75 + .5 * sd);
        b1.copy(b0).addScaledVector(D, .36 * o * L).addScaledVector(MA, (.24 + (lg ? 0 : .10 * row)) * L).addScaledVector(sw, .3); b2.copy(b1).addScaledVector(D, .26 * o * L).addScaledVector(MA, .24 * L).addScaledVector(sw, .48 * L); b2.y -= .08 * L;
        b3.copy(b2).addScaledVector(MA, .20 * L).addScaledVector(D, -.16 * (1 - sd) * L).addScaledVector(S, .3 * (sd - .5) * L).addScaledVector(sw, .84 * L); b3.y -= .20 * L;
        if (lg) { aw.copy(O).addScaledVector(U0, .75).addScaledVector(S, .55); b1.copy(b0).addScaledVector(MA, .30 * L).addScaledVector(D, .12 * L).addScaledVector(sw, .4); b2.copy(b0).lerp(aw, .72).addScaledVector(D, .35).addScaledVector(sw, .7); b3.copy(aw).add(sw); }
        free(b1); free(b2); free(b3);
        x.subVectors(e, MO); x.addScaledVector(MA, -x.dot(MA)); x.x += 1e-4; x.y += 1e-4; x.z += 1e-4; const near = x.normalize().dot(D), q = clamp(T * 1.55 - .30 * (.5 + .5 * near) - .25 * sd, 0, 1); let c1 = st(0, .60, q), c2 = st(.40, 1, q); if (lg) c1 *= .6; if (skirt) { c1 *= .25; c2 *= .45; }
        // (behind the egg: from its own side round it, to its far side as the mouth sees it)
        aw.subVectors(e, MO).addScaledVector(MA, -.3).normalize(); t2.copy(e).addScaledVector(D, .62 - .2 * c2).addScaledVector(aw, .28); t3.copy(e).addScaledVector(aw, .46 + .10 * sd).addScaledVector(D, -(.10 + .25 * sd)).addScaledVector(S, .35 * (sd - .5));
        x.copy(b0).lerp(t2, .42).addScaledVector(D, .35).addScaledVector(MA, .25); into(b1, x, c1); into(b2, t2, c1); into(b3, t3, c1);
        // (and folded: a closed bud over the mouth, its tips turned in)
        const u = .8 + .4 * sd;
        if (lg) { t2.copy(b0).addScaledVector(MA, .9).addScaledVector(D, .3); t3.copy(b0).addScaledVector(MA, 1.5).addScaledVector(D, -.5); aw.copy(b0).addScaledVector(MA, 1.2).addScaledVector(D, -1.5); }
        else { t2.copy(b0).addScaledVector(MA, .62 * u).addScaledVector(D, .10); t3.copy(MO).addScaledVector(MA, 1.95 * u).addScaledVector(D, R * .42).addScaledVector(S, .4 * (sd - .5)); aw.copy(MO).addScaledVector(MA, 1.55 * u).addScaledVector(D, .10 - .25 * sd).addScaledVector(S, .5 * (sd - .5)); }
        into(b1, t2.addScaledVector(sw, .15), c2); into(b2, t3.addScaledVector(sw, .3), c2); into(b3, aw.addScaledVector(sw, .3), c2);
        // (nor does one swing through your seat or the page's camera on its way round the egg)
        const k = 1 - st(.13, .42, T); for (let j = 1; j < 4; j++) { const b = j === 1 ? b1 : j === 2 ? b2 : b3; off(b, O, seatEnd, .95); off(b, Z2, Z3, .95); if (k > 0) give(b, see, e, .80, k); shy(b, see); b.toArray(bow[j].array, 3 * i); }
        b0.toArray(bow[0].array, 3 * i);
      }
      for (const a of bow) a.needsUpdate = true;
    };
    const rot = c => { const w = c.value; return { value: new THREE.Vector4(w.x * CP - w.z * SP, w.y, w.x * SP + w.z * CP, w.w) }; };
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, rough: .50, wrap: .35, thin: 1, coat: .25, uniforms: { uMA: { value: MA }, uMU: { value: MU }, uMV: { value: MV }, uEg: { value: V(0, 0, 0) }, uGlow: v1(0), uGain: { value: new THREE.Vector4(.78, .68, .35, .95) }, uKey: { value: KEYH }, uShR: rot(FX.u.uShR), uShG: rot(FX.u.uShG), uShB: rot(FX.u.uShB) }, head: 'centroid varying vec4 vKw; varying vec3 vNn;', fhead: 'uniform float uGlow; uniform vec3 uEg;', last: 'vNn = vN;', move: `
  { float wv, w2; vec3 P0, P1, P2; for (int i = 0; i < uThree; i++) { vec3 q = leaf(p.x + (i == 1 ? 0.02 : 0.0), p.y + (i == 2 ? 0.06 : 0.0), w2); if (i == 0) { P0 = q; wv = w2; } else if (i == 1) P1 = q; else P2 = q; } n = normalize(cross(P2 - P0, P1 - P0)); vKw = vec4(p.x, p.y, aM.x, wv); p = P0; float t = vKw.x; vBake = vec4(mix(0.30, 1.0, smoothstep(0.02, 0.55, t)), mix(0.30, 1.0, smoothstep(0.05, 0.6, t)), 0.35, 0.0); vCol = vec4(1.0, 1.0, 1.0, 0.44); }`,
      body: `
  { float t = vKw.x, s = vKw.y, sd = vKw.z, face = gl_FrontFacing ? 1.0 : -1.0; vec3 nn = normalize(vNn);
    float w = s * (8.0 + 5.0 * sd) + 1.1 * sin(t * 4.0 + sd * 30.0) * (0.3 + s * s) + sd * 40.0, h = sin(w), k = smoothstep(0.0, 0.12, t) * (1.0 - 0.75 * smoothstep(0.78, 1.0, abs(s))) * (1.0 - 0.6 * smoothstep(0.85, 1.0, t));
    vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(w) * cos(w), hy = dFdy(w) * cos(w); vec3 r1 = cross(dy, m.n), r2 = cross(m.n, dx); float det = dot(dx, r1); m.n = normalize(abs(det) * m.n - face * sign(det) * (hx * r1 + hy * r2) * (0.0085 * k));
    float edge = max(smoothstep(0.70, 1.0, abs(s)), smoothstep(0.86, 1.0, t)), val = clamp(0.5 + 0.5 * face * (vKw.w + 0.55 * h * k), 0.0, 1.0);
    m.col = mix(vec3(0.42, 0.085, 0.095), vec3(0.66, 0.22, 0.205), smoothstep(0.0, 0.7, t)); m.col = mix(m.col, vec3(0.76, 0.40, 0.35), 0.60 * smoothstep(0.35, 0.9, val)); m.col = mix(m.col, vec3(0.90, 0.60, 0.51), 0.70 * edge);
    { float r = sd * 17.0 + s * 9.0, ve = abs(sin(r + 1.3 * sin(t * 7.0 + sd * 9.0) + 0.6 * sin(t * 19.0 + s * 5.0))); m.col = mix(m.col, vec3(0.46, 0.05, 0.06), 0.45 * smoothstep(0.12, 0.02, ve) * smoothstep(0.05, 0.3, t) * (1.0 - edge)); }
    m.open *= 0.62 + 0.38 * val; m.sun *= 0.70 + 0.30 * val; m.thin = 0.45 + 0.55 * edge; m.emi += m.col * vec3(0.12, 0.035, 0.032); m.coat *= 0.5 + 0.5 * val; m.n = normalize(m.n + V * max(0.0, 0.22 - dot(m.n, V)));
    vec3 g = vP - uEg; float g2 = dot(g, g); m.emi += vec3(1.0, 0.40, 0.20) * (0.35 + m.col) * (uGlow * (0.55 + 0.45 * edge + 0.25 * h * k) * (2.1 * exp(-g2 * 1.5) + 0.05 / (0.10 + g2))); }` });
    m.vertexShader = m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/, q => `attribute vec4 aL, aM; attribute vec3 b0, b1, b2, b3; uniform vec3 uMA, uMU, uMV;
vec3 leaf(float t, float s, out float wave) {
  float u = 1.0 - t, L = aL.w; vec3 P = b0 * (u * u * u) + b1 * (3.0 * u * u * t) + b2 * (3.0 * u * t * t) + b3 * (t * t * t), T = normalize(u * u * (b1 - b0) + 2.0 * u * t * (b2 - b1) + t * t * (b3 - b2) + 1e-5);
  vec3 D = uMU * cos(aL.x) + uMV * sin(aL.x), S = cross(uMA, D); S = normalize(S - T * dot(S, T)); vec3 N = cross(T, S); float sd = aM.x, W = aM.y, q = (sd - 0.5) * 1.8 * t * t, c = cos(q), z = sin(q); vec3 S1 = S * c + N * z; N = N * c - S * z; S = S1;
  P += N * (L * 0.05 * t * sin(6.0 * t + sd * 40.0 - uT * 0.55)) + S * (L * 0.05 * t * sin(4.3 * t + sd * 71.0 + uT * 0.21));
  float w = W * (0.10 + 0.32 * smoothstep(0.0, 0.16, t) + 0.78 * smoothstep(0.0, 0.55, t)) * sqrt(max(1.0 - pow(smoothstep(0.50, 1.03, t), 2.0), 0.0)) * (1.0 + 0.16 * sin(t * 9.0 + sd * 50.0)), far = max(s * s, 0.8 * smoothstep(0.70, 1.0, t)), am = W * 0.36 * smoothstep(0.12, 0.62, t) * far * (1.0 - 0.55 * smoothstep(0.72, 1.0, t));
  float ph = aM.z * (t * 1.4 + 0.10 * sin(7.0 * t + sd * 20.0)) + sd * 60.0 + s * (2.4 + 2.6 * smoothstep(0.6, 1.0, t)); wave = (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far) * far * smoothstep(0.05, 0.4, t); float lobe = cos(ph) * am * 0.40;
  return P + S * (s * (w + lobe)) + T * ((1.0 - s * s) * 0.55 * W * t * t + lobe * smoothstep(0.6, 1.0, t)) + N * (-0.50 * w * s * s + am * (sin(ph) + 0.28 * sin(1.7 * ph + sd * 33.0) * far)); }
` + q);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = -5; e.visible = false; set.group.add(e);
    // (folded, many leaves lie one behind another: their depth goes in first, with no color, so that each pixel is worked out once)
    const m0 = m.clone(); m0.uniforms = m.uniforms; m0.colorWrite = false; const d = new THREE.Mesh(g, m0); d.frustumCulled = false; d.renderOrder = -6; e.add(d); e.bows = bows; return e;
  })(), TK = take.material.uniforms;
  yield;
  const seatV = view([0, 0, .01, 0, 0, 0]), sp = V(0, 0, 0); let yawIn = 0, yawOut = null;
  set.group.scale.setScalar(KO);
  return Object.assign(set, { mood: { top: '#2a0d12', low: '#12050a', pool: '#6e2c26', size: 1.0, up: .42 }, params: { room_in: 1, room_thin: 0, room_tear: 0, room_out: 0, room_turn: 0, room_go: 0, room_take: 0 },
    update(S, t) {
      // where it stands: hung into the ovary, turned or not (the turn a story gives every set, setYaw, comes first)
      const G0 = set.group, on = S.room_turn > .5 ? 1 : 0; if (G0.rotation.y !== yawOut) yawIn = G0.rotation.y; yawOut = yawIn + on * PSI; G0.rotation.y = yawOut;
      { const x = on ? PL[0] - KO * (M.C[0] * CP + M.C[2] * SP) : AT[0], z = on ? PL[2] - KO * (M.C[2] * CP - M.C[0] * SP) : AT[2], c = Math.cos(yawIn), s = Math.sin(yawIn); G0.position.set(x * c + z * s, AT[1], z * c - x * s); }
      now = S; const op = clamp(S.room_tear, 0, 1), sg = seatGo(clamp(S.room_go, 0, 1)), go1 = seated() ? sg : pageGo(clamp(S.room_go, 0, 1)), out = Math.pow(clamp(S.room_out, 0, 1), .8) * SM; seatAt(sg, sp);
      { const c = on ? CP : 1, s = on ? SP : 0, x = sp.x - M.C[0], z = sp.z - M.C[2]; seatV[0] = on * PSI * 180 / Math.PI; seatV[3] = PL[0] + KO * (x * c + z * s); seatV[4] = PL[1] + KO * (sp.y - M.C[1]); seatV[5] = PL[2] + KO * (z * c - x * s); }
      // (the ovary's skin lies a little further out than the opening; until you are past it the hall is what lies behind you, from then on the ovary with its wound)
      // (in a headset one may look back at that: so what lies behind you goes into the dark just before and comes out of it as the ovary)
      const past = go1 > (seated() ? .735 : .64), a1 = set.uA.value > .003, lit = OG.lit = on && seated() ? 1 - .96 * (past ? st(.90, .74, go1) : st(.56, .73, go1)) : 1; outside(!a1 ? 0 : on === 1 ? (past ? 2 : 1) : S.room_in > .62 && S.room_in < .999 ? (S.room_in > .74 ? 4 : 3) : 0);
      // going in: first your place in it (a headset's: xr.in), then, with nothing but lining before you, the hall itself over the ovary's own hollow
      const here = set.uA.value * st(.64, .78, S.room_in), show = past ? 0 : here; set.xr.in = st(0, .90, S.room_in); Q.uShow.value = here; Q.uGo.value = past ? 1 : 0; set.xr.over = go1 > 0 ? 1 / Math.max(set.uA.value, .004) : set.uA.value; Q.uSmall.value = .92 * (1 - st(.69, .97, S.room_in));
      fading = show > .002 && !on && (here < .998 || !!OG.s && OG.s.uA.value > .002); for (const m of fades) { m.transparent = fading; m.blending = show > .998 ? THREE.NoBlending : THREE.CustomBlending; } cells.material.transparent = fading; cells.renderOrder = fading ? 42 : go1 > .5 ? 4 : -5; wall.visible = roof.visible = show > .002; wall.renderOrder = fading ? 40.9 : -4; roof.renderOrder = fading ? 41 : -4; take.renderOrder = go1 > .5 ? -6 : -2; take.children[0].renderOrder = take.renderOrder - 1; cells.visible = go.visible = here > .002; set.silk.visible = here > .002 && S.room_take < .8; motes.visible = show > .002; soft.visible = show > .5 && go1 < .5;
      { const a = t * .021, c = Math.cos(a) * .10, d = Math.sin(a * 1.37) * .08; Q.uSd0.value.set(-.52 + c, .62, -.50 + d).normalize(); Q.uSd1.value.set(-.60 - d, .60, -.34 + c).normalize(); Q.uSh0.value.set(1.0, .2, -2.3, .36); Q.uSh1.value.set(2.35, .1, -1.5, .20); }
      Q.uIn.value = (.70 + .30 * st(.69, .97, S.room_in)) * (1 - .25 * Math.min(1, op * 1.5)) * lit; Q.uLit1.value = lit; Q.uThin.value = S.room_thin; Q.uTear.value = op; Q.uOut.value = out; Q.uFlow.value = Math.min(1, .35 * op + .75 * out); Q.uOpen.value = Math.min(1, op * 1.6);
      Q.uLamp.value = 1 - .8 * st(0, .35, out); Q.uEgg.value.copy(E0);
      if (op > .1) for (let i = 0; i < 2; i++) { const v = M.bleed[i], o = clamp(op * 1.55 - ro[4 * v] / 255 * .55, 0, 1), e = 2 * o * o * (3 - 2 * o) / 32767; cuts[i].set(bp[0] + rp[3 * v] / 65535 * bs[0] + rd[3 * v] * e, bp[1] + rp[3 * v + 1] / 65535 * bs[1] + rd[3 * v + 1] * e, bp[2] + rp[3 * v + 2] / 65535 * bs[2] + rd[3 * v + 2] * e); }
      way(out, P0); go.position.copy(P0); ball.material.depthWrite = here > .98; uB.value = here; go.position.y += .004 * Math.sin(t * .5); spin.setFromAxisAngle(axis, .9 * out); go.quaternion.copy(spin); Q.uSpin.value.set(spin.x, spin.y, spin.z, spin.w);
      // the light on the egg: the hall's, then a little of what comes in at the opening, then the light of the place outside, from above and behind it
      const w = st(.35, .85, out); dir.copy(l0).lerp(LOUT, w).normalize(); uLit2.value.set(dir.x, dir.y, dir.z, 2.0 + .3 * w); dir.z -= .95 * (1 - w); dir.normalize(); U.uLit.value.set(dir.x, dir.y, dir.z, 1.75 + .75 * w); U.uDense.value = .72 + .22 * w; U.uShell.value = .36 + .64 * w; U.uWarm.value.set(1.62 - .50 * w, 1.24 - .20 * w, .92 + .04 * w); U.uFront.value.set(.24 - .13 * w, .155 - .085 * w, .085 - .025 * w);   // (the egg itself is lit a little more from behind than the hall's light comes: that makes it glow; the cells round it keep the true direction)
      // outside
      take.visible = here > .004 && op > .001; TK.uEg.value.copy(P0); if (take.visible) take.bows(seated() ? sp : pageAt(go1, cp), P0, clamp(S.room_take, 0, 1), t); TK.uGlow.value = st(.75, 1.1, out) * (.35 + .65 * st(.2, .8, S.room_take)) * (1 - .55 * st(.90, 1, S.room_take)); wound.visible = past && here > .002; { const k = S.organ_ripe === undefined ? 1 : clamp(S.organ_ripe, 0, 1); wound.material.uniforms.uRipe.value = .1 * (.5 + 4.5 * k); }
    },
    // (in the hall's own meters: a label's place goes through the set's own matrix)
    anchors: { egg: () => [go.position.x, go.position.y + .11, go.position.z], hill: [M.crown[0] + .1, M.crown[1] - .25, M.crown[2] + .2], opening: W3.clone().addScaledVector(V(...M.X1), .40).add(V(.08, -.34, .05)).toArray(), wall: [-1.35, .75, -2.4], fluid: [-.55, .25, -1.5], center: [0, 0, -1.6], mouth: MO.toArray() },
    labels: [], idle() { outside(0); return false; },
    // (the page's camera on its way out. now: the story's own numbers of this frame; _vt: what the camera looks at, engine/e2_scene.js)
    keepOut(p) {
      if (!now || !(now.room_go > 0) || now.room_turn < .5 || typeof _vt === 'undefined') return p; const g = pageGo(clamp(now.room_go, 0, 1)), w = st(0, .10, g) * (1 - st(.92, 1, g)), k = st(.62, 1, g);
      pageAt(g, cp); tu3(cp, keep); for (let i = 0; i < 3; i++) keep[i] = p[i] + (keep[i] - p[i]) * w;
      way(Math.pow(clamp(now.room_out, 0, 1), .8) * SM, P0); lp.copy(LW).lerp(P0, st(0, .34, g)).lerp(LT, k); tu3(lp, look); _vt.x += (look[0] - _vt.x) * w; _vt.y += (look[1] - _vt.y) * w; _vt.z += (look[2] - _vt.z) * w; return keep;
    },
    // (in, hill: the page's camera, which may stand behind you, outside: a wall seen from its back is not drawn; then, the hall turned: hill2 is hill again, watch looks up at the wall, the
    // egg low in the picture; taken: outside, the fringe from the side, the ovary with its wound beside it; seat: where you are in a headset)
    cam: { default: view([6, 3, 3.9, .40, .10, -1.7]), in: view([6, 3, 3.9, .40, .10, -1.7]), hill: view([-7, 7, 2.3, .06, -.36, -1.95]), hill2: view2([-7, 7, 2.3, .06, -.36, -1.95]), watch: view2(WATCH), taken: TAKEN, wound: WOUND, seat: seatV },
    xr: { unit: 1 / KO, seat: 'seat', in: 1, over: 1 },   // (in: how far a headset has gone from the picture before to its seat in the hall; over: how much of what is on show with it counts as this scene, engine/e5_xr.js)
    controls: [],
    explore: () => ({ room_in: 1, room_thin: 0, room_tear: 0, room_out: 0, room_turn: 0, room_go: 0, room_take: 0 }),
    api: () => ({ cells: M.n }),
  });
});
// what is made at the load, a slice a step: the picture of the piled cells and the cube with the vessels
SETS.room.prep = ms => {
  if (!(EGGK.prep(ms) && MODELS.prep('room', ms) && MODELS.prep('organskin', ms) && MODELS.prep('organplace', ms))) return false;
  if (!SETS.room.tile) { const g = AWAY.take('room cells', ms); if (g) SETS.room.tile = SETS.room.picture(g.d); return false; }
  const v = SETS.room.sides; if (v && v.e) throw v.e; if (!SETS.room.tree) { if (!v) return false; SETS.room.tree = SETS.room.vessels(v); SETS.room.sides = null; } return true;
};
// The wall's cells: three layers of cells of three kinds (many plain ones; small round ones in nests; here and there a large one that stands out), no two alike, thrown on a square that closes on itself, seen from above: at each place the topmost
// cell. Red and green: which way its skin faces; blue: how open the place is (dark between cells, by how far the pile round it stands above it); alpha: the
// cell's own tint, its nucleus a little darker. 2.2 m of wall a side
AWAY.add('room cells', function* () {
  const N = 2048, m = N - 1, Z = new Float32Array(N * N).fill(-9), I = new Uint16Array(N * N); let sd = 4711; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; };
  // a soft height that closes on itself: where the pile stands in clumps
  const L = [[5, .55], [11, .30], [23, .15]].map(([p, w]) => { const g = new Float32Array(p * p); for (let i = 0; i < g.length; i++) g[i] = r(); return { p, w, g }; }), q3 = t => t * t * (3 - 2 * t);
  const soft = (x, y) => { let s = 0; for (const { p, w, g } of L) { const X = x / N * p, Y = y / N * p, i = Math.floor(X), j = Math.floor(Y), a = q3(X - i), b = q3(Y - j), v = (e, f) => g[(i + e) % p + p * ((j + f) % p)]; s += w * ((v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b); } return s; };
  const R0 = 16.4, C = [], G = 30, cell = N / G; yield 0;
  for (let l = 0; l < 3; l++) {
    const grid = Array.from({ length: G * G }, () => []), gap = [1.50, 1.62, 1.72][l]; let miss = 0;
    for (let t = 0; t < 60000 && miss < 900; t++) {
      const x = r() * N, y = r() * N, s = soft(x, y); if (l === 2 && s < .40 + .22 * r()) { miss += .2; continue; }
      const nest = soft((x * 2 + 700) % N, (y * 2 + 300) % N), kq = r(), kind = kq < (nest > .55 ? .72 : .14) ? 0 : kq > (nest < .47 ? .84 : .955) ? 2 : 1, a = R0 * (kind === 0 ? .46 + .20 * r() : kind === 2 ? 1.45 + .60 * r() : .78 + .38 * r()), gi = Math.floor(x / cell), gj = Math.floor(y / cell); let ok = true;
      for (let e = -1; e < 2 && ok; e++) for (let f = -1; f < 2 && ok; f++) for (const c of grid[(gi + e + G) % G + G * ((gj + f + G) % G)]) { let dx = Math.abs(c.x - x), dy = Math.abs(c.y - y); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; if (dx * dx + dy * dy < ((c.a + a) * .5 * gap) ** 2) { ok = false; break; } }
      if (!ok) { miss++; continue; } miss = 0; const th = r() * Math.PI, e = kind === 0 ? 1 + .15 * r() : kind === 2 ? 1 + .30 * r() : 1 + .62 * r() * r(), c = { x, y, z: (s - .5) * 58 + (l - 1) * 11 + 7 * (r() - .5) + (kind === 2 ? 3 : kind === 0 ? -1 : 0), a, cs: Math.cos(th), sn: Math.sin(th), ax: 1 / (a * e), ay: Math.sqrt(e) / a, hz: a * (kind === 2 ? .72 + .16 * r() : .86 + .22 * r()), t: r(), nx: (r() - .5) * .7, ny: (r() - .5) * .7 };
      grid[gi + G * gj].push(c); C.push(c);
    }
    yield 0;
  }
  for (let q = 0; q < C.length; q++) {
    const c = C[q], b = Math.ceil(c.a * 1.66), x0 = Math.floor(c.x), y0 = Math.floor(c.y);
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
// the vessels: two gray pictures of a cube's six sides, three across, into the red and green of a cube (in the clerk, as soon as they are here: they are used for nothing else)
{ const sides = AWAY.clerk(async ([a, b], rest) => {
  const read = b => { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(b.width, b.height) : Object.assign(document.createElement('canvas'), { width: b.width, height: b.height }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height).data; };
  const W = a.width, n = W / 3, A = read(a); await rest(); const E = read(b), F = []; await rest();
  for (let f = 0; f < 6; f++) { const d = new Uint8Array(2 * n * n), x0 = (f % 3) * n, y0 = Math.floor(f / 3) * n; for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o += 2) { const k = 4 * (x0 + x + W * (y0 + y)); d[o] = A[k]; d[o + 1] = E[k]; } F.push(d); }
  return { d: F, n };
}); MODELS.when('room', () => { const p = ['trunks', 'twigs'].map(k => MODELS.tex('room', k).image); sides(p, p).then(v => { SETS.room.sides = v; }, e => { SETS.room.sides = { e }; }); }); }
SETS.room.vessels = F => {
  F = F.d.map(d => { const q = new THREE.DataTexture(d, F.n, F.n, THREE.RGFormat); q.needsUpdate = true; return q; });
  const cu = new THREE.CubeTexture(F); cu.format = THREE.RGFormat; cu.type = THREE.UnsignedByteType; cu.flipY = false; cu.generateMipmaps = true; cu.minFilter = THREE.LinearMipmapLinearFilter; cu.magFilter = THREE.LinearFilter; cu.needsUpdate = true; cu.name = 'room vessels';
  return cu;
};
