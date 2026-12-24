// The hall inside a ripe follicle: you float in it. A lit lantern of living tissue: a wall of small round cells in loose piles, some three layers of them, with
// light coming through from outside and the tree of vessels behind them, in deep folds, near on your left and far on your right; the egg in its cloud on
// its hill; the roof that thins, opens and lets the egg out. Written in metres, your seat at the origin (models/room.mjs says how big what is), and hung into the ovary
// at the ovary's own size: its ripe follicle's hollow and this hall are one place, so that one goes in and nothing changes but how near one is.
// room_in: from the ovary's hollow to the hall (a page's camera goes by itself, a headset's seat comes by xr.in); room_thin: the roof grows thin; room_tear: it opens;
// room_out: the egg's way, 0 on its hill, .38 in the opening, 1 inside the tube's mouth; room_go: your own way after it in a headset (a page's camera has its views), 0 in
// the hall, 1 outside before the fringe; room_take: the fringe folds over the egg. room_turn 1: the hall stands turned about its middle, so that its opening looks at the
// tube's mouth. The story turns it at one moment, the camera with it, while nothing but the hall is on show: so nobody sees it. From then on the hall, the ovary round it and the
// fringe outside are one place at one size, and the ovary's own set is what one sees through the opening. A small wet wound (its own mesh) lies on the ovary's skin over the opening.
SETS.room = function (K) {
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
  const Q = { uG: { value: BK.clone().normalize() }, uO: { value: O }, uU0: { value: U0 }, uIn: v1(1), uKeyK: v1(1), uThin: v1(0), uTear: v1(0), uOpen: v1(0), uTile: { value: SETS.room.tile }, uTree: { value: SETS.room.tree },
    uX1: v3(M.X1), uY1: v3(M.Y1), uC: v3(M.C), uPole: v3(M.POLE), uQ1: v3(M.Q1), uQ2: v3(M.Q2), uOut: v1(0), uSmall: v1(0), uGo: v1(0), uShow: v1(1), uPx: { get value() { return K.U.uPx.value * KO; } }, uEgg: { value: V(...M.egg) }, uLamp: v1(1),
    uSh0: { value: new THREE.Vector4(0, 0, 0, .34) }, uSd0: v3([0, 1, 0]) };
  // (a mesh that takes its pixel's width from the shared uniform would take the ovary's: here a pixel is so much wider)
  const mine = e => { for (const m of [].concat(e.material, e.userData.alt || [])) m.uniforms.uPx = Q.uPx; return e; };
  // ---- the light. One key, and the rest is dark: where the wall will open it is thin, and the light of the place outside comes through (O); it falls into the fluid as a wide soft shaft,
  // on to the hill, and lights the haze round it. The far wall goes into that haze; behind you it is deep wine, and quiet. All of it is worked out at the corners (keyed, fluid)
  const SHAFT = `
uniform vec4 uSh0; uniform vec3 uSd0;   // (the broad shaft of light in the fluid: a point and its width, and its way)
float fxErf(float x) { x = clamp(x, -2.6, 2.6); return tanh(1.2 * x + 0.12 * x * x * x); }
float shaft(vec3 o, vec3 d, float t, vec4 c, vec3 ax) { vec3 w = o - c.xyz, a = w - ax * dot(w, ax), b = d - ax * dot(d, ax); float A = max(dot(b, b), 1e-4), k = dot(a, b), s = c.w, r = sqrt(A) * s; return exp(-max(dot(a, a) - k * k / A, 0.0) / (s * s)) * 0.8862 * s / sqrt(A) * (fxErf((t * A + k) / r) - fxErf(k / r)); }
uniform vec3 uEgg, uO, uU0, uC; uniform float uLamp, uIn, uKeyK;
const vec3 KEYC = vec3(1.0, 0.66, 0.36);
// how much of the key comes through the wall at P: all of it round O and down towards the hill, next to nothing on the far side
float keyed(vec3 P) { vec3 q = P - uO; float u = dot(q, uU0), a = dot(q, KX), b = dot(q, KY) + 0.40; return exp(-(a * a * 0.80 + b * b * (b < 0.0 ? 0.42 : 0.95) + u * u * 0.10)); }
// where the shaft comes down: a pool of light on the hill
float pool(vec3 P) { vec3 w = P - uSh0.xyz; w -= uSd0 * dot(w, uSd0); return exp(-dot(w, w) / (uSh0.w * uSh0.w * 2.6)); }
// the fluid between your eye and a place: how much of it, and its light: next to none of its own, the key's halo (all that lies between, summed), and the shafts
vec4 fluid(vec3 eye, vec3 P) {
  vec3 d = P - eye; float t = length(d); d /= max(t, 1e-3); { float i = -dot(eye - uO, uU0), o = -dot(P - uO, uU0); vec3 ax = vec3(3.1, 3.0, 3.35), e = (eye - uC) / ax, f = d / ax; float A = dot(f, f), B = dot(e, f), D = B * B - A * (dot(e, e) - 1.0), t0 = D > 0.0 ? max((-B - sqrt(D)) / A, 0.0) : 0.0; t = max(t - t0, 0.0) * (max(i, 0.0) + max(o, 0.0)) / (abs(i) + abs(o) + 1e-3); eye += d * t0; }   // (only as far as the hall goes: outside there is none)
  float a = 1.0 - exp(-0.105 * max(t - 0.6, 0.0)); vec3 q = uO - uU0 * 0.25 - eye; float b = dot(q, d), w = sqrt(max(dot(q, q) - b * b, 0.0) + 0.16), g = (atan((t - b) / w) + atan(b / w)) / w;
  g *= g; vec3 c = vec3(0.034, 0.0070, 0.0070) * a + vec3(1.0, 0.54, 0.25) * (0.020 * g / (1.0 + 0.035 * g) * uKeyK); c += vec3(1.0, 0.60, 0.30) * (uKeyK * 0.165 * shaft(eye, d, t, uSh0, uSd0));
  return vec4(c * uIn, a); }
// the same for a small thing in it, in few words
vec4 haze(vec3 eye, vec3 P) { float a = 1.0 - exp(-0.105 * clamp(length(P - eye) - 0.6, 0.0, 4.0)); return vec4((vec3(0.034, 0.0070, 0.0070) + vec3(0.40, 0.21, 0.095) * (uKeyK * keyed(P))) * (a * uIn), a); }
`.replace('KX', 'vec3(' + M.X1.map(x => x.toFixed(4)) + ')').replace('KY', 'vec3(' + M.Y1.map(x => x.toFixed(4)) + ')');
  // ---- the wall. In a pixel: one look at the picture of piled cells (two where its charts meet), and one at the vessels behind them where light comes through
  const VW = `
attribute vec2 aN; attribute vec4 aCol, aBake, aX; uniform vec3 uBox0, uBox1;
#ifdef ROOF
attribute vec3 aD; attribute vec4 aDn, aOr; varying vec3 vN0; varying float vEdge;
#endif
varying vec3 vN, vR, vE, vTr, vDd, vV; varying vec4 vM, vH;
${SHAFT}
uniform float uTear, uOpen; uniform vec3 uRose;
void main() {
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); vR = p;
#ifdef ROOF
  vN0 = n; float o1 = clamp((uTear * 1.55 - aOr.x * 0.55), 0.0, 1.0); o1 = o1 * o1 * (3.0 - 2.0 * o1); p += aD * (2.0 * o1); n = normalize(mix(n, aDn.xyz, o1)); vEdge = aOr.y;
#endif
  vN = n; vec3 eye = fxEye(); vV = eye - p; float k = keyed(p), ao = aCol.a;
  // through the wall: the tissue's own light (thick and thin, worked out in models/room.mjs), pale where the key is, wine red where only a little finds its way
  vec3 T = aBake.rgb * aBake.rgb * TOP; float deep = smoothstep(0.50, 0.97, ao); vTr = (T * vec3(1.05, 0.98, 0.90) + vec3(0.50, 0.26, 0.10)) * (1.25 * uKeyK * k) + T * vec3(0.050, 0.0085, 0.0105); vTr *= (0.30 + 0.70 * deep) * uIn;
  // on it, from within: the key, from O; the egg's own faint light on its hill; and as it opens the rose light of outside
  vec3 l = uO - uU0 * (0.45 - 0.75 * uOpen) - p; float l2 = dot(l, l); l /= sqrt(l2 + 1e-4); vDd = l; float f = max(dot(n, l) * 0.75 + 0.25, 0.0);
  float po = pool(p) * uKeyK; vE = KEYC * (uKeyK * 1.0 * ao * ao / (0.35 + 0.85 * l2)); { float a = po * 1.5 * max(dot(n, uSd0), 0.0) * (0.25 + 0.75 * ao); vE += KEYC * a; vDd = normalize(mix(vDd, uSd0, min(a * 2.0, 1.0))); } vE = mix(vE, uRose * (0.85 * ao / (0.40 + 1.1 * l2)), 0.75 * uOpen * f); vE += vec3(1.0, 0.62, 0.32) * (aX.z * aX.z * 2.6 * uLamp) + aCol.rgb * aCol.rgb * (TOP * 0.016) * vec3(1.0, 0.36, 0.38); vE *= uIn;
  vH = fluid(eye, p); vec3 V = normalize(vV); float far = uIn * smoothstep(0.12, 0.34, vH.a); vec3 pq = p;
  { vec3 e = eye - uC; float m = length(e); e /= m; p += e * (4.0 * step(2.6, m) * step(dot(e, uU0), 0.4) * smoothstep(0.62, 0.72, dot(normalize(p - uC), e))); }   // (a page's camera may stand outside: the wall just before it, seen from its back, goes out of its way, its folds too)
  vec4 c = fxClip(p); gl_Position = c;
  vM = vec4(log2(max(fxWide(fxClip(pq)) * (2048.0 * SIDE), 1e-3)) - 0.5 * log2(max(abs(dot(n, V)), 0.09)) - 0.35 + 0.8 * far, k, aX.y, far);   // (which of the picture's sizes fits, how much key, how thin, how far)
}`;
  const FW = `
#ifdef ROOF
varying vec3 vN0; varying float vEdge; uniform float uTear;
#endif
varying vec3 vN, vR, vE, vTr, vDd, vV; varying vec4 vM, vH; uniform sampler2D uTile; uniform samplerCube uTree; uniform float uSmall, uIn, uShow, uThin, uKeyK; uniform vec3 uO, uC, uRose, uX1, uY1;
// for one of the six: the two directions along its picture, and a place on it
void laid(vec4 q, out vec3 t, out vec3 b) { t = q.xzy; vec3 a = q.x > 0.5 ? vec3(0.0, 0.5257311, 0.8506508 * q.w) : q.y > 0.5 ? vec3(0.5257311, 0.8506508 * q.w, 0.0) : vec3(0.8506508 * q.w, 0.0, 0.5257311); b = cross(a, t); }
vec4 cellsAt(vec4 q, out vec3 s) { vec3 t, b; laid(q, t, b); vec4 a = textureLod(uTile, vec2(dot(vR, t), dot(vR, b)) * SIDE + q.xy * vec2(0.37, 0.61) + q.w * 0.19, vM.x); s = t * (a.r * 2.0 - 1.0) + b * (a.g * 2.0 - 1.0); return a; }
void main() {
  vec3 V = normalize(vV), n = normalize(vN), n0 = n;
#ifdef ROOF
  if (!gl_FrontFacing) n = -n; n0 = normalize(vN0);
#endif
  // the cells: which way each faces there (red, green), how open the place is between them (blue), its own tint and nucleus. Their picture is laid on along the
  // one of six directions (an icosahedron's) nearest to the wall's own there, so that no fold stretches it; where two are as near, cell by cell the higher wins
  vec3 A = n0.yxz + 1.6180340 * n0.zyx, D6 = n0.yxz - 1.6180340 * n0.zyx, aA = abs(A), aD = abs(D6), m3 = max(aA, aD); float w1 = max(m3.x, max(m3.y, m3.z)); vec3 e1 = step(vec3(w1), m3); e1.y *= 1.0 - e1.x; e1.z *= (1.0 - e1.x) * (1.0 - e1.y);
  vec4 q1 = vec4(e1, dot(e1, aA - aD) > 0.0 ? 1.0 : -1.0); vec3 sl; vec4 a = cellsAt(q1, sl);
  if (vM.w < 0.98) { vec3 a1 = aA - e1 * (q1.w > 0.0 ? 9.0 : 0.0), d1 = aD - e1 * (q1.w > 0.0 ? 0.0 : 9.0), m = max(a1, d1); float w = max(m.x, max(m.y, m.z)); w1 = (w1 - w) * 2.6;
    if (w1 < 1.0) { vec3 e2 = step(vec3(w), m), s2; e2.y *= 1.0 - e2.x; e2.z *= (1.0 - e2.x) * (1.0 - e2.y); vec4 b = cellsAt(vec4(e2, dot(e2, a1 - d1) > 0.0 ? 1.0 : -1.0), s2); float k = max(clamp((a.b - b.b + w1) * 5.0 + 0.5, 0.0, 1.0), w1); sl = mix(s2, sl, k); a = mix(b, a, k); } }
  float fz = vM.w, thin = vM.z * uThin; sl -= n * dot(sl, n); sl *= (1.0 - 0.55 * fz) * (1.0 - 0.45 * thin); float h = mix(a.b, 0.80, 0.60 * fz), nu = mix(a.a, 0.72, 0.5 * fz); vec3 N = normalize(n + sl); float nv = clamp(dot(N, V), 0.0, 1.0);
  // in a gap light goes from cell to cell and takes their color: the gap is wine, not black
  vec3 gap = h * mix(vec3(1.0, 0.46, 0.36), vec3(1.0), h), thr = vTr * gap * ((0.42 + 0.66 * nv) * (0.66 + 0.44 * nu));
  float ve = 0.0; if (vTr.r > 0.05) {   // (the vessels, close behind the membrane: they slide against the cells as you move, and each cell bends what is seen through it; where the wall grows thin they slide aside)
    vec3 q = vR - uC - sl * 0.016 - V * (0.15 / max(dot(n, V), 0.38)); if (thin > 0.0) { vec3 k0 = vR - uO; float g = smoothstep(0.05, 0.8, thin); q -= (uX1 * (0.30 * sign(dot(k0, uX1) + 0.02)) + uY1 * (0.45 * dot(k0, uY1))) * g; }
    vec2 v = textureLod(uTree, q, max(vM.x - 1.6, 0.0)).rg; ve = 1.0 - (1.0 - smoothstep(0.02, 0.50, v.r) * 0.92) * (1.0 - smoothstep(0.03, 0.42, v.g) * 0.80); ve *= smoothstep(0.05, 0.25, vTr.r) * (1.0 - smoothstep(0.45, 0.95, thin)); }
  if (thin > 0.02) {   // (grown thin it lets the outside through: soft light, and before it the shapes of the fringe, dark and slow)
    vec3 k0 = vR - uO; vec2 g = vec2(dot(k0, uX1), dot(k0, uY1)) - vec2(0.30, -1.25) + 0.10 * V.xy; float t = atan(g.x, g.y), l = length(g), b = t * 11.0 + 0.9 * sin(l * 2.6 - uT * 0.42) + 0.6, z = smoothstep(0.25, 0.80, thin) * smoothstep(0.15, 0.95, 0.5 + 0.5 * sin(b)) * smoothstep(2.5, 1.9, l);
    thr = mix(thr, mix(vec3(1.25, 0.66, 0.32), vec3(0.22, 0.030, 0.032), z) * (gap * ((0.55 + 0.45 * nv) * (0.03 + 0.97 * uKeyK * uKeyK))), smoothstep(0.0, 0.75, thin)); }
  thr *= mix(vec3(1.0), vec3(0.34, 0.060, 0.060), ve);
  // what falls on it, from within; wet: a small hard glint on a cell here and there, a broad sheen on the whole, a line of light where a fold's edge stands before the key
  float lam = max(dot(N, vDd) * 0.82 + 0.18, 0.0), s = max(dot(N, normalize(vDd + V)), 0.0), u1 = 1.0 - nv; s *= s; s *= s; s *= s; float s8 = s; s *= s; s *= s; s *= s;
  vec3 c = mix(vec3(0.56, 0.17, 0.125), vec3(0.95, 0.50, 0.33), nu) * vE * gap * lam + thr; c += vE * (h * h * (s * 1.5 * (1.0 - 0.9 * fz) + s8 * 0.09 + u1 * u1 * u1 * 0.50 * max(-dot(V, vDd), 0.0)));
#ifdef ROOF
  { float k = uTear * smoothstep(0.45, 0.96, vEdge + 0.25 * (h - 0.5)); c = mix(c, vec3(0.23, 0.022, 0.020) * (0.30 + 0.9 * h) + uRose * (0.07 * s8 * h + 0.10 * u1 * u1 * h), 0.90 * k); }   // (torn, its lips are wine red and wet)
#endif
  c = c * (1.0 - vH.a) + vH.rgb;
  // as it comes in over the ovary's hollow it has that hollow's color and its lamp's light; then the light behind it comes up
  if (uSmall > 0.0) { float lam = max(dot(mix(n, N, 0.3), vec3(-0.576, 0.613, 0.540)), 0.0); vec3 old = (vec3(0.66, 0.31, 0.12) * (0.10 + 0.82 * lam) + vec3(0.24, 0.135, 0.085) * max(dot(n, vec3(0.92, 0.1, 0.38)), 0.0)) * (0.66 + 0.34 * h); c = mix(c, old, uSmall); }
  c *= uGain.w;
  float here = uShow;
  if (uAR > 0.5) {   // in your own room the hall is an open bowl before you: to the sides the wall comes apart, cell by cell, its creases first
    float m = max(uSmall, smoothstep(0.02, 0.62, dot(normalize(vR), vec3(0.062, 0.139, -0.988)))), on = here * smoothstep(0.0, 0.30, m * 1.35 - 0.46 + (h - 0.45) * 0.75 * (1.0 - m)); gl_FragColor = vec4(fxFin(c) * on, on); return; }
  gl_FragColor = vec4(fxFin(c), here);
}`;
  const SIDE0 = 1 / 2.2, SIDE = 1 / 1.35, W4 = { uRose: v3([1.0, .76, .60]) };
  // (while the hall comes in over the ovary it is laid over what is there: for some tenths of a second, in that place's own colors, since these are two whole pictures at once)
  const fades = [], fade = m => { m.toneMapped = false; m.blending = THREE.NoBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.SrcAlphaFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; set.mats.push(m); fades.push(m); return m; };
  const wallMat = (geo, roof) => { const b = geo.userData.box, U = FX.own(set, Object.assign({ uBox0: v3(b[0]), uBox1: v3(b[1]) }, Q, W4)), m = new THREE.ShaderMaterial({ name: roof ? 'room-roof' : 'room-wall', defines: Object.assign({ TOP: M.top.toFixed(3), SIDE: SIDE.toFixed(4) }, roof ? { ROOF: 1 } : {}), uniforms: U, vertexShader: FX.code.shared + FX.code.vshared + VW, fragmentShader: FX.code.shared + FW }); m.side = roof ? THREE.DoubleSide : THREE.FrontSide; return fade(m); };
  const gw = MODELS.geo('room', 'wall').clone(), gr = MODELS.geo('room', 'roof').clone(); gw.userData = MODELS.geo('room', 'wall').userData; gr.userData = MODELS.geo('room', 'roof').userData;
  const B4 = (n, w, nor = true) => new THREE.BufferAttribute(MODELS.arr('room', n), w, nor); gw.setAttribute('aX', B4('wx', 4)); gr.setAttribute('aX', B4('rx', 4)); gr.setAttribute('aD', B4('rd', 3)); gr.setAttribute('aDn', B4('rn', 4)); gr.setAttribute('aOr', B4('ro', 4));
  const wall = new THREE.Mesh(gw, wallMat(gw)), roof = new THREE.Mesh(gr, wallMat(gr, true)); for (const e of [wall, roof]) { e.frustumCulled = false; e.renderOrder = 41; set.group.add(e); }
  let fading = false; wall.onBeforeRender = q => { if (fading) q.clearDepth(); };   // (as it comes in, what is on show with it lies behind it, whatever its depth: the ovary's own egg stands in front of this wall)
  // ---- the way out: off the hill, up in a slow bow, through the middle of the opening (at SO) and on into the tube's mouth (at SO + SE). The same line here and in the shaders
  const E0 = V(...M.egg), W1 = E0.clone().add(V(-.20, .52, .42)), W2 = W3.clone().addScaledVector(U0, -1.05).add(V(-.601, -.006, .073)), SO = .74, SE = .86, SM = SO + SE, MO = bk(FR.e), MA = bv(FR.ax), N4 = W3.clone().addScaledVector(W3.clone().sub(W2), SE / SO), N5 = MO.clone().addScaledVector(MA, 1.75), N6 = MO.clone().addScaledVector(MA, 1.2);
  const way = (s, out) => { if (s <= SO) { const t = s / SO, u = 1 - t; return out.set(0, 0, 0).addScaledVector(E0, u * u * u).addScaledVector(W1, 3 * u * u * t).addScaledVector(W2, 3 * u * t * t).addScaledVector(W3, t * t * t); } const t = Math.min((s - SO) / SE, 1), u = 1 - t; return out.set(0, 0, 0).addScaledVector(W3, u * u * u).addScaledVector(N4, 3 * u * u * t).addScaledVector(N5, 3 * u * t * t).addScaledVector(N6, t * t * t); };
  Object.assign(Q, { uE0: { value: E0 }, uW1: { value: W1 }, uW2: { value: W2 }, uW3: { value: W3 }, uW4: { value: N4 }, uW5: { value: N5 }, uW6: { value: N6 }, uSpin: { value: new THREE.Vector4(0, 0, 0, 1) }, uMc: { value: E0.clone() }, uMt: { value: V(0, 1, 0) }, uMk: { value: new THREE.Vector4(.4, .3, 0, 0) }, uFlow: v1(0) });
  // what goes with the egg goes as one: its place now, the way it goes, its turn (all from here). fo: from 0 on the hill to 1 with the egg; between them the sticky cloud is drawn out a
  // little, and then each cell of it is with the one or with the other: none is left on the way
  const GO = `uniform vec3 uE0, uMc, uMt; uniform vec4 uSpin, uMk;
float with(float fo) { return smoothstep(uMk.x - uMk.y, uMk.x + uMk.y, fo); }
vec3 drawn(vec3 P, float k) { vec3 r = fxTurn(uSpin, P - uE0); float a = dot(r, uMt); r += uMt * (a * (a < 0.0 ? 0.35 : -0.10) * uMk.z); return mix(P, uMc + r, k); }
`;
  // ---- the egg on its hill, and every cell that stands free
  const go = new THREE.Group(); set.group.add(go); const ball = EGGK.ball(set, { order: 44 }), U = ball.material.uniforms, ES = M.es; const uB = U.uA = { value: 1 }; ball.scale.setScalar(ES); go.add(ball); go.position.set(...M.egg);
  { const l = V(.13, .80, -.58).normalize(); U.uLit.value.set(l.x, l.y, l.z, 1.9); }   // (from the thin place in the wall: above it and behind)
  U.uLitC.value.set(1, .78, .50); U.uFront.value.set(.24, .155, .085); U.uDense.value = .72; U.uBody.value.set(.62, .66, .42).normalize(); U.uSheen.value = .14; U.uWarm.value.set(1.62, 1.24, .92); U.uShell.value = .36;
  const uLit2 = { value: U.uLit.value.clone() }, cells = mine(EGGK.cells(set, M.n, { uniforms: Object.assign({}, Q, { uA: v1(1), uTo: Q.uEgg, uLit: uLit2, uLitC: U.uLitC, uFront: v3([.17, .105, .060]) }), head: '#define CELL ' + (SIDE0 / SIDE).toFixed(3) + '\nuniform float uShow, uSmall, uGo;\n#ifdef attribute\n' + GO + SHAFT + 'uniform float uOut, uOpen;\n#endif\nvarying float vBaked; varying vec3 vAt; uniform vec3 uTo;\n', last: `{ vec4 h = haze(eye, P); vBk = h.rgb / max(h.a, 1e-4); vOn = 1.0 - h.a; }`, move: `
  vBaked = step(rb, 0.0); rb = abs(rb); { float kk = keyed(P); if (vBaked > 0.5) { ra *= CELL; rb *= CELL; col *= vec3(1.0, 0.80, 0.66); S.y *= 0.46 + 0.62 * max(kk, pool(P)); } else S.y *= 0.70; } vAt = P; if (vBaked < 0.5) { vec3 g = P - uEgg; S.y += 0.45 * uLamp * (1.0 - uOpen) / (1.0 + 24.0 * dot(g, g)); } { vec3 e = fxSeat(), q = e - uC; float lq = length(q), w = length(e - P); ra *= smoothstep(0.45, 0.95, w); if (S.w > 0.002 && S.w < 0.006 || vBaked > 0.5) ra *= 1.0 - smoothstep(2.3, 2.6, lq) * smoothstep(0.35, 0.55, dot(P - uC, q) / (lq * length(P - uC))); } { float ap = S.w > 0.01 && vBaked < 0.5 ? smoothstep(0.0, 0.2, uShow) : smoothstep(0.55, 1.0, uShow); if (vBaked > 0.5) { ap *= 1.0 - smoothstep(0.1, 0.8, uSmall); if (uAR > 0.5) ap *= smoothstep(0.10, 0.45, dot(normalize(P), vec3(0.062, 0.139, -0.988))); } ra *= ap; rb *= ap; if (uGo > 0.5 && S.w < 0.5) { ra = 0.0; rb = 0.0; } }   // (once you are outside only the egg's own cloud is left; small things come and go by their size; the egg's own cells at once: the ovary's egg wears the same ones, sets/organ.js)
  if (S.w > 0.006 && S.w < 0.01) { float a = S.x * 39.0; P += sin(uT * vec3(0.061, 0.047, 0.053) + a * vec3(1.0, 2.3, 1.7)) * 0.09; ax = normalize(ax + 0.6 * sin(uT * vec3(0.09, 0.11, 0.07) + a)); }   // (adrift, a clump together)
  { float fo = S.w; if (fo > 0.01) { float k = with(fo); P = drawn(P, k); ax = normalize(mix(ax, fxTurn(uSpin, ax), k) + uMt * (0.8 * uMk.z * k * (1.0 - fo)));
      { vec3 e = fxSeat(), d = uMc - e, v = P - e; float l = length(d); d /= l; float al = dot(v, d), of = length(v - d * al), w = smoothstep(0.42, 0.80, length(v)) * (1.0 - smoothstep(0.0, 0.05, l - al) * (1.0 - smoothstep(0.10, 0.20, of)) * smoothstep(0.35, 0.7, uOut)); ra *= w; rb *= w; }   // (none stands between you and the egg, nor near you)
      S.y = mix(S.y, mix(0.34, 0.62, smoothstep(0.60, 0.95, fo)), 0.6 * uOpen * smoothstep(0.0, 0.1, uOut)); col = mix(col, vec3(1.0, 0.74, 0.46), 0.6 * smoothstep(0.15, 0.55, uOut) * smoothstep(0.60, 0.95, fo)); } }`, dense: .58, shine: .07, body: `
  if (vBaked > 0.5) {   // (a cell of the wall, or one that has let go: it has the light worked out for its place)
    float e = 0.5 + 0.5 * dot(n, normalize(uTo - vAt)); c = vCol * (vS.y * vS.y * 4.4) * ((0.56 + 0.40 * nv + 0.40 * e * e) * (0.55 + 0.45 * vS.z) * (0.80 + 0.45 * g.r) * (1.0 - 0.14 * nu)); c += vec3(1.0, 0.72, 0.42) * (vS.y * (0.10 * rim * e + 0.16 * pow(max(dot(n, normalize(normalize(uTo - vAt) + V)), 0.0), 40.0)));
  } else {
    c = c * (0.58 + 0.62 * side) + vCol * uLitC * (vS.y * (0.05 + 0.20 * nv) * (0.35 + 0.65 * side)); c *= mix(vec3(1.50, 1.02, 0.76), vec3(1.46, 1.16, 0.98), side);
  }
  if (uSmall > 0.0) c = mix(c, vec3(0.92, 0.60, 0.29) * (0.34 + 0.60 * max(dot(n, vec3(-0.576, 0.613, 0.540)), 0.0) + 0.12 * nv), uSmall);` })); { const p = MODELS.arr('room', 'cp'), q = MODELS.arr('room', 'ca'), P = cells.at.iP, A = cells.at.iQ; for (let i = 0; i < p.length; i++) { const w = i % 4 === 3; P[i] = p[i] * (w ? M.sw : M.sp); A[i] = q[i] * (w ? M.sw : 1 / 32767); } } cells.at.iS.set(MODELS.arr('room', 'cs')); cells.at.iC.set(MODELS.arr('room', 'cc')); set.group.add(cells);
  // the cloud's sticky stuff: fine threads from the hill into the cloud, drawn out behind the egg as it goes
  { const sn = MODELS.arr('room', 'sn'), sp = MODELS.arr('room', 'sp'), L = []; for (let i = 0, o = 0; i < sn.length; i++) { const pts = []; for (let k = 0; k < sn[i]; k++, o += 3) pts.push([sp[o] * M.sp, sp[o + 1] * M.sp, sp[o + 2] * M.sp]); L.push({ pts, w: .0022, light: .5 + .5 * ((i * 37 % 100) / 100), col: '#ffd9a8' }); }
    // (and a few faint threads of the fluid's own that hang in it and stir with it, none nearer to your seat than a meter and a half)
    { let sd = 11; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }, CC = V(...M.C);
    for (let i = 0; i < 18; i++) { let p, d = V(r() - .5, r() - .5, r() - .5).normalize(), b = V(r() - .5, r() - .5, r() - .5), pts = []; do p = V(4.6 * (r() - .5) + M.C[0] * .6, 4.2 * (r() - .5) + M.C[1] * .5, 4.8 * (r() - .5) + M.C[2]); while (p.length() < 1.5);
      for (let k = 0; k < 22; k++) { pts.push([p.x, p.y, p.z]); b.x += .5 * (r() - .5); b.y += .5 * (r() - .5); b.z += .5 * (r() - .5); d.addScaledVector(b, .16).normalize(); const l = p.length(); if (l < 1.5) d.addScaledVector(p, .35 / l).normalize(); if (Math.hypot((p.x - M.C[0]) / 3.1, (p.y - M.C[1]) / 3, (p.z - M.C[2]) / 3.35) > .78) d.addScaledVector(p.clone().sub(CC), -.12).normalize(); p.addScaledVector(d, .075); } L.push({ pts, w: .0013, light: .10 + .16 * r(), col: '#ffdcae', free: 1 }); } }
    const silk = mine(FX.threads(set, L, { light: .30, minPx: .55, maxPx: 1.7, order: 45, depth: false, uniforms: Q, head: '#ifdef attribute\nuniform float uShow, uGo, uOut, uOpen;\n' + GO + '#endif\n', move: `if (iAux.w > 0.5) { A += 0.07 * sin(uT * 0.11 + A * 1.3 + 2.0); B += 0.07 * sin(uT * 0.11 + B * 1.3 + 2.0); light *= smoothstep(0.5, 1.0, uShow) * (1.0 - uGo) * smoothstep(0.7, 1.3, length(0.5 * (A + B) - fxSeat())); } else { float a = with(s2.x), b = with(s2.y); A = drawn(A, a); B = drawn(B, b); light *= smoothstep(0.0, 0.10, s2.x) * (0.35 + 0.65 * uOpen) * smoothstep(0.45, 1.7, length(0.5 * (A + B) - fxSeat())) * (1.0 - smoothstep(0.02, 0.16, uOut)); }` })); set.group.add(silk); set.silk = silk; }
  // ---- the fluid: motes that drift, light up in the beam and go with it; and threads of its own silk, almost nothing
  const motes = mine(FX.beads(set, 430, { rough: .5, minPx: .7, glow: 1.5, split: false, order: 48, uniforms: Q, head: 'uniform vec3 uU0, uW3; uniform float uFlow, uShow;', move: `
  { float a = iAux.y * 6.283, b = iAux.z, w = iAux.w; P += vec3(sin(uT * 0.05 + a), 0.8 * sin(uT * 0.037 + a * 2.3) , cos(uT * 0.043 + a * 1.7)) * (0.10 + 0.16 * b);
    float s = clamp((uFlow - 0.55 * w) / 0.45, 0.0, 1.0); s = s * s * (3.0 - 2.0 * s); vec3 E = uW3 + uU0 * 0.5; P = mix(P, E + (P - E) * 0.10, s); P += cross(uU0, P - E) * (0.5 * s * (1.0 - s)); }
  r *= smoothstep(0.55, 1.0, uShow) * smoothstep(0.42, 0.70, length(P - fxSeat()));`, last: 'vBk = vec3(0.62, 0.27, 0.11);' }));
  { let sd = 7; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; }; for (let i = 0; i < 430; i++) { let x, y, z; do { x = 6.2 * (r() - .5); y = 6 * (r() - .5); z = 6.7 * (r() - .5); } while (Math.hypot(x / 3.1, y / 3, z / 3.35) > .84 || Math.hypot(x + M.C[0], y + M.C[1], z + M.C[2]) < .85); const b = r(); motes.at.iPos.set([x + M.C[0], y + M.C[1], z + M.C[2], .0013 + .0022 * b * b], 4 * i); motes.at.iCol.set([255, 200 + 40 * r(), 120 + 50 * r(), 40 + 50 * r()], 4 * i); motes.at.iAux.set([120, 255 * r(), 255 * r(), 255 * r()], 4 * i); }
    motes.sent(); set.group.add(motes); }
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
  const spin = new THREE.Quaternion(), axis = V(.5, .3, .8).normalize(), P0 = V(0, 0, 0), dir = V(0, 0, 0), l0 = V(U.uLit.value.x, U.uLit.value.y, U.uLit.value.z);
  const vec = a => `vec3(${a.toArray().map(x => x.toFixed(4)).join(', ')})`, KEYH = bv(FX.u.uKey.value.toArray()), LOUT = bv([.42, .76, -.50]).normalize();   // (the ovary's light, in the turned hall; and the light on the egg out there, from behind)
  // The ovary's set as one sees it from the turned hall and outside it: its closed skin has no hole where the wall opens, so it is not drawn while one is in the hall (from within nobody
  // sees it, and one goes out through it); its fringe gives way to the one below (taken out by their layer: `visible` stays the ovary's own); and the place outside is dim, without the studio's cold gleams, further things lost in it
  const OG = { s: undefined, skin: [], leaf: [], dots: [], was: 0, k: [0, 0] }, seen = (l, on) => { for (let i = 0; i < l.length; i++) l[i].layers.mask = on ? 1 : 0; }, outside = how => {   // how: 0 not mine, 1 in the turned hall, 2 outside it, 3 on the way in (from in there nobody sees the fringe, and soon not the small grains), 4 a little later
    if (OG.s === undefined) { OG.s = typeof GL !== 'undefined' && GL.sets && GL.sets.organ || null; const a = ['lid', 'back'].map(k => MODELS.geo('organskin', k)); if (OG.s) { OG.s.group.traverse(e => { if (a.includes(e.geometry)) OG.skin.push(e); else if (e.geometry && e.geometry.attributes.aLa) OG.leaf.push(e); else if (e.material && /^fx-beads/.test(e.material.name)) OG.dots.push(e); }); const f = OG.s.fx.uFogK.value; OG.k = [f.x, f.y]; } }
    if (!OG.s || !(how || OG.was)) return; const f = OG.s.fx, all = how === 1 || how === 2, was = OG.was === 1 || OG.was === 2; if (all) seen(OG.skin, how === 2); else if (was) seen(OG.skin, true);
    if (how) seen(OG.leaf, false); else seen(OG.leaf, true); if (how === 1 || how === 4) seen(OG.dots, false); else if (OG.was === 1 || OG.was === 4) seen(OG.dots, true);
    if (all) { f.gain(.62, .62, .35, .92); f.fog(5.0, .16); } else if (was) { f.gain(1, 1, 1, 1); f.fog(OG.k[0], OG.k[1]); } OG.was = how; };
  // ---- on the ovary's skin, over the opening: the wound, small, dark and wet, its lips drawn together, a bead of the fluid on it. It lies on the skin as the skin is (looked up
  // here, along the lines from the follicle's middle) and goes in with it as the follicle falls together (organ_ripe, the organ's own rule)
  const wound = (() => {
    const c0 = PL.slice(0, 3), dir0 = V(...tu(W3.x, W3.y, W3.z)).sub(V(...c0)).normalize(), e1 = V(0, 1, 0).cross(dir0).normalize(), e2 = dir0.clone().cross(e1), NR = 15, NA = 72, P = [], B = [], A = [], I = [], tris = [];
    for (const k of ['lid', 'back']) { const g = MODELS.geo('organskin', k), p = g.attributes.position.array, ix = g.index.array, b = g.userData.box, q = i => [0, 1, 2].map(j => b[0][j] + p[3 * i + j] / 65535 * b[1][j] - c0[j]); for (let i = 0; i < ix.length; i += 3) { const a = q(ix[i]), l = Math.hypot(...a); if ((a[0] * dir0.x + a[1] * dir0.y + a[2] * dir0.z) / l > .62) tris.push(a, q(ix[i + 1]), q(ix[i + 2])); } }
    const hit = d => { let best = 1e3; for (let i = 0; i < tris.length; i += 3) { const a = tris[i], b = tris[i + 1], c = tris[i + 2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], hx = d.y * v[2] - d.z * v[1], hy = d.z * v[0] - d.x * v[2], hz = d.x * v[1] - d.y * v[0], t = u[0] * hx + u[1] * hy + u[2] * hz; if (Math.abs(t) < 1e-9) continue; const s = [-a[0], -a[1], -a[2]], U1 = (s[0] * hx + s[1] * hy + s[2] * hz) / t; if (U1 < -.01 || U1 > 1.01) continue; const qx = s[1] * u[2] - s[2] * u[1], qy = s[2] * u[0] - s[0] * u[2], qz = s[0] * u[1] - s[1] * u[0], V1 = (d.x * qx + d.y * qy + d.z * qz) / t; if (V1 < -.01 || U1 + V1 > 1.01) continue; const k = (v[0] * qx + v[1] * qy + v[2] * qz) / t; if (k > .05 && k < best) best = k; } return best < 1e3 ? best : .35; };
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const r = i / NR, a = j / NA * 2 * Math.PI, w = .21 * Math.pow(r, 1.25), d = dir0.clone().addScaledVector(e1, Math.cos(a) * w * 1.25).addScaledVector(e2, Math.sin(a) * w).normalize(), k = j === NA ? A[4 * (i * (NA + 1)) + 2] : hit(d), l = bv([d.x, d.y, d.z]); P.push(l.x, l.y, l.z); B.push(l.x * k, l.y * k, l.z * k); A.push(r, a, k, 0); if (i < NR && j < NA) { const o = i * (NA + 1) + j, n = o + NA + 1; I.push(o, n, o + 1, o + 1, n, n + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I);
    { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(B, 3)); b.setIndex(I); b.computeVertexNormals(); g.setAttribute('normal', b.attributes.normal); }   // (the skin's own slope under it; the lips' is worked out for each pixel)
    const FORM = `float wk(float r, float a) { return r * (1.0 + 0.16 * sin(3.0 * a + 1.0) + 0.10 * sin(5.0 * a) + 0.06 * sin(9.0 * a + 2.0)); }
float wh(float k, float a) { float e = (k - 0.40) / 0.13; return 0.018 * exp(-e * e) * (1.0 + 0.35 * sin(7.0 * a + 0.8 * sin(3.0 * a))) - 0.004 * (1.0 - smoothstep(0.08, 0.34, k)); }
`;
    const m = FX.over(new THREE.ShaderMaterial({ name: 'room-wound', uniforms: FX.own(set, { uC: Q.uC, uRipe: v1(.5), uFresh: v1(1), uKeyH: { value: KEYH }, uEnv: FX.u.uEnv }), vertexShader: FX.code.shared + FX.code.vshared + `attribute vec4 aW; uniform vec3 uC; uniform float uRipe; varying vec3 vP, vV, vN; varying vec2 vW;
` + FORM + `void main() { float d = pow(max(aW.z * aW.z * aW.z + uRipe * uRipe * uRipe - 0.001, 1e-6), 0.3333333), r = aW.x, a = aW.y; d += 0.004 + wh(wk(r, a), a); vW = vec2(r, a); vN = normal; vP = uC + position * (d * ${(1 / KO).toFixed(4)}); vV = fxEye() - vP; gl_Position = fxClip(vP); }`,
      fragmentShader: FX.code.shared + `uniform vec3 uKeyH; uniform float uFresh; uniform highp samplerCube uEnv; varying vec3 vP, vV, vN; varying vec2 vW;
` + FORM + `void main() { vec3 N = normalize(vN), V = normalize(vV); if (dot(N, V) < 0.0) N = -N; float k = wk(vW.x, vW.y), a = vW.y, fold = sin(a * 13.0 + 1.6 * sin(a * 4.0) + k * 5.0);
  { float h = (wh(k, a) + 0.0013 * fold * smoothstep(0.06, 0.30, k) * smoothstep(0.85, 0.5, k)) * ${(1 / KO).toFixed(4)}; vec3 sx = dFdx(vP), sy = dFdy(vP), r1 = cross(sy, N), r2 = cross(N, sx); float q = dot(sx, r1); N = normalize(abs(q) * N - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) + 1e-9 * N); }   // (its lips and folds, smooth however near one stands)
  float red = 1.0 - smoothstep(0.42, 0.95, k + 0.05 * fold);
  vec3 col = mix(vec3(0.60, 0.33, 0.27), vec3(0.42, 0.055, 0.05), red); col = mix(col, vec3(0.13, 0.010, 0.014), smoothstep(0.36, 0.14, k + 0.03 * fold)); col *= 0.90 + 0.12 * fold * smoothstep(0.1, 0.4, k);
  float nk = clamp(dot(N, uKeyH) * 0.8 + 0.2, 0.0, 1.0), nv = clamp(dot(N, V), 0.0, 1.0); vec3 c = col * (uKeyC * nk + 0.20) + col * vec3(0.10, 0.03, 0.02); vec3 H = normalize(uKeyH + V); c += vec3(1.0, 0.88, 0.76) * (pow(max(dot(N, H), 0.0), 60.0) * 0.55 * smoothstep(0.75, 0.25, k)) + vec3(0.30, 0.14, 0.11) * pow(1.0 - nv, 3.0) * red;
  float on = (1.0 - smoothstep(0.55, 0.98, k + 0.06 * fold)) * uA; gl_FragColor = vec4(fxFin(c * uGain.w), 1.0) * on; }` })); m.toneMapped = false; m.depthWrite = false; set.mats.push(m);
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 40.5; e.visible = false; set.group.add(e); return e;
  })();
  const IN = [3, -4, 2.6, .28, .0, -1.9], HILL = [-9, -3, 1.45, .10, -.26, -1.95];
  // ---- your own way out, after the egg: up through the opening (at .5 of room_go) and on. In a headset your seat goes, to a place before the fringe; on a page the camera, from the
  // view 'watch' to the view 'taken' (keepOut, the engine's word for a set that says where the camera may be), its look on the egg. One line each, in the hall's meters
  const EL = Math.PI / 180, eyeOf = ([az, el, d, x, y, z]) => [x + d * Math.cos(el * EL) * Math.sin(az * EL), y + d * Math.sin(el * EL), z + d * Math.cos(el * EL) * Math.cos(az * EL)], WATCH = [2, -15, 6.8, .16, 1.21, -2.35], TAKEN = [4, -9, 1.22, 1.24, .15, .10], WOUND = [24, 10, 1.25, 1.12, .13, .08];
  const bez = (A, B, C, D, t, out) => { const u = 1 - t; return out.set(0, 0, 0).addScaledVector(A, u * u * u).addScaledVector(B, 3 * u * u * t).addScaledVector(C, 3 * u * t * t).addScaledVector(D, t * t * t); };
  const line = (A, a, D, out, e, w, w1 = w) => { const m = W3.clone().add(V(0, -.05, 0)), L = [V(...A), V(...A).add(V(...a)), m.clone().addScaledVector(U0, -w), m, m.clone().addScaledVector(U0, w1), V(...D).add(V(...e)), V(...D)]; return (g, o) => (g < .5 ? bez(L[0], L[1], L[2], L[3], g * 2, o) : bez(L[3], L[4], L[5], L[6], g * 2 - 1, o)); };
  const S0 = V(.02, -.10, -.66), seatEnd = V(-.585, 3.198, -2.544), pageAt = line(eyeOf(WATCH), [0, .25, -1.8], bk(eyeOf(TAKEN)).toArray(), null, bv([-1.6, -.3, -4.4]).toArray(), .9);
  // (your seat's two bows are laid out by their length: you go at one pace, under a meter a second, with a soft start and a soft stop, the egg always ahead of you and a little to the
  // right of the panel. room_go runs on 7.7 s of the story, eased: UNX takes that ease off; the seat has the first 7.6 s of it, the page's camera the last 6.8 s)
  const UNX = y => .5 - Math.sin(Math.asin(clamp(1 - 2 * y, -1, 1)) / 3), pageGo = y => st(.117, 1, UNX(y)), SEAT = (() => { const m = W3.clone().addScaledVector(V(...M.X1), -.198).addScaledVector(V(...M.Y1), .100), d = V(-.118, .172, -.978), B = [[S0, V(-.547, .191, -1.351), m.clone().addScaledVector(d, -2.299), m], [m, m.clone().addScaledVector(d, .894), seatEnd.clone().add(V(0, -.059, -.761)), seatEnd]], N = 128, L = new Float32Array(2 * N + 1), p = V(0, 0, 0), q = V(0, 0, 0); for (let i = 1; i <= 2 * N; i++) { const k = i > N ? 1 : 0; bez(...B[k], (i - k * N) / N, p); L[i] = L[i - 1] + p.distanceTo(q); q.copy(p); } return { B, N, L }; })();
  // (how far along it one is: 0 .. .5 the opening .. 1 there)
  const seatGo = y => { const x = clamp(UNX(y) / .987, 0, 1), a = .158, e = u => a * (u * u * u - u * u * u * u / 2), w = (e(clamp(x / a, 0, 1)) + Math.max(x - a, 0) - (x > 1 - a ? (x - 1 + a) - (a / 2 - e(clamp((1 - x) / a, 0, 1))) : 0)) / (1 - a), { L, N } = SEAT, l = clamp(w, 0, 1) * L[2 * N]; let i = 0, j = 2 * N; while (j - i > 1) { const k = i + j >> 1; if (L[k] <= l) i = k; else j = k; } return (i + (l - L[i]) / Math.max(L[j] - L[i], 1e-6)) / (2 * N); };
  const seatAt = (g, o) => bez(...SEAT.B[g < .5 ? 0 : 1], g < .5 ? g * 2 : g * 2 - 1, o), seated = () => (typeof XR !== 'undefined' && XR.on) || (typeof GL !== 'undefined' && !!GL.seat);
  const LW = V(...WATCH.slice(3)), LT = bk(TAKEN.slice(3)), cp = V(0, 0, 0), lp = V(0, 0, 0), keep = [0, 0, 0], tu3 = (p, o) => { const x = p.x - M.C[0], z = p.z - M.C[2]; o[0] = PL[0] + KO * (x * CP + z * SP); o[1] = PL[1] + KO * (p.y - M.C[1]); o[2] = PL[2] + KO * (z * CP - x * SP); return o; }; let now = null; const look = [0, 0, 0];
  // ---- the fringe that takes the egg in. The ovary's own (sets/organ.js) only sways; while one is in the turned hall and outside it this one stands in its place, at the same mouth, in the
  // same colors: three rows of soft leaves and a long one that reaches the ovary. Each is a strip along a bow of four points: open and waiting, turned
  // towards the opening; then (room_take, one after another) round behind the egg; then folded over it into the mouth, the egg's light coming through them
  const MU = bv(FR.u), MV = bv(FR.v), MR = FR.e[3] / KO, take = (() => {
    const nu = 24, nv = 10, P = [], N = [], I = [], A = [], B = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(i / nu, Math.sin((2 * j / nv - 1) * 1.25) / Math.sin(1.25), 0); N.push(0, 0, 1); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
    let sd = 77; const r = () => { sd = Math.imul(sd, 48271) % 2147483647; if (sd < 0) sd += 2147483647; return sd / 2147483647; };
    // (angle round the mouth, distance from its middle, height over it, length; seed, half width, how often its lip folds, row)
    for (const [n, r0, h, L, w, k] of [[14, 1.60, 1.16, 2.20, .34, 0], [10, 1.28, 1.05, 1.85, .30, 1], [6, .80, .45, 1.45, .24, 2], [7, 1.66, 1.10, 1.9, .30, 4]]) for (let i = 0; i < n; i++) { A.push((i + .75 * r() + .37 * k) / n * 2 * Math.PI, r0 * MR * .95, h, L * (.78 + .5 * r())); B.push(r(), w * (.75 + .55 * r()), 7 + 6 * r(), k); }
    { const q = O.clone().sub(MO); /* (the long one) */ A.push(Math.atan2(q.dot(MV), q.dot(MU)) + .75, 1.42 * MR, 1.05, 3.3); B.push(.37, .30, 9, 3); }
    const nl = B.length / 4, g = new THREE.InstancedBufferGeometry(), IA = (a, k) => new THREE.InstancedBufferAttribute(a, k); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.instanceCount = nl; g.setAttribute('aL', IA(new Float32Array(A), 4)); g.setAttribute('aM', IA(new Float32Array(B), 4));
    // each leaf's bow: four points, worked out here once a frame (38 leaves), not at each of its corners
    const bows = [0, 1, 2, 3].map(k => { const a = IA(new Float32Array(3 * nl), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aB' + k, a); return a; }), n3 = () => V(0, 0, 0), [b0, b1, b2, b3, sw, t2, t3, f, ew, d, s, c, away] = Array.from({ length: 13 }, n3), CC = V(...M.C), Z1 = seatEnd, Z2 = pageAt(.57, n3()), Z3 = pageAt(.80, n3());
    const leaves = Array.from({ length: nl }, (_, i) => { const [a, r, h, L] = A.slice(4 * i), [sd, , , row] = B.slice(4 * i), D = MU.clone().multiplyScalar(Math.cos(a)).addScaledVector(MV, Math.sin(a)); return { a, r, h, L, sd, D, S: MA.clone().cross(D), lg: row === 3, sk: row === 4, row: row === 4 ? 0 : row }; });
    const off = (p, a, b, r) => { ew.subVectors(b, a); d.subVectors(p, a); d.addScaledVector(ew, -clamp(d.dot(ew) / ew.lengthSq(), 0, 1)); const l = Math.max(d.length(), 1e-3); if (l < r) p.addScaledVector(d, (r - l) / l); };
    const clear = p => { off(p, O, Z1, 1.25); off(p, Z2, Z3, 1.35); d.subVectors(p, CC); const l = d.length(); if (l < 4) p.copy(CC).addScaledVector(d, 4 / l); };   // (none stands in the ovary, nor in the way of the egg, of your seat, of the page's camera)
    // (until the fringe closes no leaf stands in the egg's cloud, nor between it and you: each gives way to the side it grows on; nor does one come round behind you or into your face)
    const shy = (b, see) => { s.subVectors(b0, see).normalize(); d.subVectors(b, see); b.addScaledVector(s, st(1.35, .85, d.length()) * Math.max(.85 - d.dot(s), 0)); };
    const give = (b, eg, see, R, k) => { ew.subVectors(eg, see); const L2 = Math.max(ew.lengthSq(), 1e-3), t = clamp(d.subVectors(b, see).dot(ew) / L2, 0, 1), t0 = s.subVectors(b0, see).dot(ew) / L2; s.addScaledVector(ew, -t0).normalize(); d.addScaledVector(ew, -t); const r = R * lerp(.30, 1, t); b.addScaledVector(s, k * st(1.5 * r, .9 * r, d.length()) * Math.max(r - d.dot(s), 0)); };
    const bow = (t, tk, eg, see) => { for (let i = 0; i < nl; i++) {
      const { a, r, h, L, sd, D, S, lg, sk, row } = leaves[i]; let o = (row < 1 ? 1 : row < 2 ? .62 : row < 3 ? .30 : .15) * (.75 + .5 * sd);
      sw.set(0, 0, 0).addScaledVector(D, .10 * Math.sin(t * .50 + a - 1) + .04 * Math.sin(t * .93 + 3 * a)).addScaledVector(S, .12 * Math.sin(t * .41 + 2 * a)).addScaledVector(MA, .06 * Math.sin(t * .37 + a * 1.7));
      b0.copy(MO).addScaledVector(MA, h).addScaledVector(D, r);
      if (lg) { f.copy(O).addScaledVector(U0, .75).addScaledVector(S, .55); b1.copy(b0).addScaledVector(MA, .30 * L).addScaledVector(D, .12 * L).addScaledVector(sw, .4); b2.copy(b0).lerp(f, .72).addScaledVector(D, .35).addScaledVector(sw, .7); b3.copy(f).add(sw); }
      else { b1.copy(b0).addScaledVector(D, .36 * o * L).addScaledVector(MA, (.24 + .10 * row) * L).addScaledVector(sw, .3); b2.copy(b1).addScaledVector(D, .26 * o * L).addScaledVector(MA, .24 * L).addScaledVector(sw, .48 * L); b2.y -= .08 * L; b3.copy(b2).addScaledVector(MA, .20 * L).addScaledVector(D, -.16 * (1 - sd) * L).addScaledVector(S, .3 * (sd - .5) * L).addScaledVector(sw, .84 * L); b3.y -= .20 * L; }
      clear(b1); clear(b2); clear(b3);
      // behind the egg: from its own side round it, to its far side as the mouth sees it; and folded: a closed bud over the mouth, its tips turned in
      s.subVectors(eg, MO); s.addScaledVector(MA, -s.dot(MA)).normalize(); const q = clamp(tk * 1.55 - .30 * (.5 + .5 * s.dot(D)) - .25 * sd, 0, 1), c1 = st(0, .60, q) * (lg ? .6 : 1) * (sk ? .25 : 1), c2 = st(.40, 1, q) * (sk ? .45 : 1);
      if (c1 > 0) { away.subVectors(eg, MO).addScaledVector(MA, -.3).normalize(); t2.copy(eg).addScaledVector(D, .62 - .2 * c2).addScaledVector(away, .28); t3.copy(eg).addScaledVector(away, .46 + .10 * sd).addScaledVector(D, -.10 - .25 * sd).addScaledVector(S, .35 * (sd - .5)); c.copy(b0).lerp(t2, .42).addScaledVector(D, .35).addScaledVector(MA, .25); b1.lerp(c, c1); b2.lerp(t2, c1); b3.lerp(t3, c1); }
      if (c2 > 0) { const u = .8 + .4 * sd; if (lg) { b1.lerp(f.copy(b0).addScaledVector(MA, .9).addScaledVector(D, .3).addScaledVector(sw, .15), c2); b2.lerp(f.copy(b0).addScaledVector(MA, 1.5).addScaledVector(D, -.5).addScaledVector(sw, .3), c2); b3.lerp(f.copy(b0).addScaledVector(MA, 1.2).addScaledVector(D, -1.5).addScaledVector(sw, .3), c2); }
        else { b1.lerp(f.copy(b0).addScaledVector(MA, .62 * u).addScaledVector(D, .10).addScaledVector(sw, .15), c2); b2.lerp(f.copy(MO).addScaledVector(MA, 1.95 * u).addScaledVector(D, r * .42).addScaledVector(S, .4 * (sd - .5)).addScaledVector(sw, .3), c2); b3.lerp(f.copy(MO).addScaledVector(MA, 1.55 * u).addScaledVector(D, .10 - .25 * sd).addScaledVector(S, .5 * (sd - .5)).addScaledVector(sw, .3), c2); } }
      const k = 1 - st(.13, .42, tk); for (const b of [b1, b2, b3]) { off(b, O, Z1, .95); off(b, Z2, Z3, .95); if (k > 0) give(b, eg, see, .80, k); shy(b, see); }   // (nor does one swing through your seat or the page's camera on its way round the egg)
      // (and between its four points too it keeps clear of you, by its own half width more)
      { const R = .56 + 1.15 * B[4 * i + 1]; for (let j = 0; j < 3; j++) for (let q = 2; q <= 8; q++) { const v = q / 8, u = 1 - v, w1 = 3 * u * u * v, w2 = 3 * u * v * v, w3 = v * v * v; f.set(0, 0, 0).addScaledVector(b0, u * u * u).addScaledVector(b1, w1).addScaledVector(b2, w2).addScaledVector(b3, w3).sub(see); const l = f.length(), e = R - l; if (e > 0) { f.multiplyScalar(.7 * e / Math.max(l, 1e-3)); b1.addScaledVector(f, w1); b2.addScaledVector(f, w2); b3.addScaledVector(f, w3); } } }
      b0.toArray(bows[0].array, 3 * i); b1.toArray(bows[1].array, 3 * i); b2.toArray(bows[2].array, 3 * i); b3.toArray(bows[3].array, 3 * i); } for (const a of bows) a.needsUpdate = true; };
    const rot = c => { const w = c.value; return { value: new THREE.Vector4(w.x * CP - w.z * SP, w.y, w.x * SP + w.z * CP, w.w) }; };
    const m = FX.solid(set, { geo: g, side: THREE.DoubleSide, rough: .46, wrap: .45, thin: 1, uniforms: { uMA: { value: MA }, uMU: { value: MU }, uMV: { value: MV }, uEg: { value: V(0, 0, 0) }, uGlow: v1(0), uGain: { value: new THREE.Vector4(.82, .74, .05, .95) }, uKey: { value: KEYH }, uShR: rot(FX.u.uShR), uShG: rot(FX.u.uShG), uShB: rot(FX.u.uShB) }, head: 'centroid varying vec4 vKw;', fhead: 'uniform float uGlow; uniform vec3 uEg;', move: `
  { float t = p.x, s = p.y, h; vec3 P0 = leaf(t, s, h), P1 = put(t + 0.03, s) , P2 = put(t, s + 0.08); n = normalize(cross(P2 - P0, P1 - P0)); vKw = vec4(t, s, aM.x, h); p = P0; vBake = vec4(mix(0.30, 1.0, smoothstep(0.02, 0.55, t)), mix(0.30, 1.0, smoothstep(0.05, 0.6, t)), 0.35, 0.0); vCol = vec4(1.0, 1.0, 1.0, 0.46); }`,
      // the skin: a soft short pile (cilia), wine red in the hollows, rose where it stands out, thin and lit through at the lip; slow waves run through the pile, from the lip towards the mouth
      body: `
  { float t = vKw.x, s = vKw.y, sd = vKw.z, face = gl_FrontFacing ? 1.0 : -1.0, edge = max(smoothstep(0.55, 1.0, abs(s)), smoothstep(0.78, 1.0, t)), val = smoothstep(-0.9, 0.9, face * vKw.w), r = 1.0 - clamp(abs(dot(m.n, V)), 0.0, 1.0);
    m.col = mix(vec3(0.33, 0.050, 0.058), vec3(0.64, 0.185, 0.165), smoothstep(0.0, 0.75, t) * (0.40 + 0.60 * val)); m.col = mix(m.col, vec3(0.80, 0.36, 0.29), 0.50 * edge * edge);
    { float q = sd * 17.0 + s * 5.0, ve = abs(sin(q + 1.3 * sin(t * 5.0 + sd * 9.0) + 0.6 * sin(t * 13.0 + s * 4.0))); m.col = mix(m.col, vec3(0.42, 0.045, 0.055), 0.30 * smoothstep(0.10, 0.02, ve) * smoothstep(0.05, 0.3, t) * (1.0 - edge)); }
    float w = 0.5 + 0.5 * sin(t * 17.0 + 4.0 * s * s + 2.2 * sin(s * 2.6 + sd * 20.0) + uT * 1.5); m.open *= 0.50 + 0.50 * val; m.sun *= 0.62 + 0.38 * val; m.thin = 0.30 + 0.85 * edge; m.emi += m.col * vec3(0.10, 0.03, 0.03) + vec3(0.62, 0.27, 0.21) * (r * r * (0.10 + 0.20 * w + 0.18 * edge) * m.open);
    vec3 g = vP - uEg; float g2 = dot(g, g); m.emi += vec3(1.0, 0.40, 0.20) * (0.30 + m.col) * (uGlow * (0.50 + 0.55 * edge) * (2.1 * exp(-g2 * 1.5) + 0.05 / (0.10 + g2))); }` });
    m.vertexShader = m.vertexShader.replace(/(centroid )?varying vec3 vP, vV/, q => `attribute vec4 aL, aM; attribute vec3 aB0, aB1, aB2, aB3; uniform vec3 uMA, uMU, uMV;
vec3 lC, lG, lT, lS, lN; float lt;   // (the leaf's middle line at this corner, how it goes on, and its three directions there)
// how far it stands off its own plane: broad folds that run down it, no two as wide; and its lip's, loose and uneven, more the farther out
float fold(float t, float s, out float c) { float sd = aM.x, a = 3.1 * t + 9.0 * sd, b = s * (2.4 + 1.8 * sd), far = max(s * s * (1.0 - 0.6 * smoothstep(0.80, 1.0, t)), 0.32 * smoothstep(0.72, 1.0, t)), ph = aM.z * (t + 0.15 * sin(5.3 * t + 20.0 * sd) + 0.06 * sin(11.7 * t + 33.0 * sd)) + 60.0 * sd + 1.9 * s; c = cos(ph) * far;
  return 0.24 * sin(b + 1.3 * sin(a) + 5.0 * sd) + 0.10 * sin(2.3 * b - 1.7 * t + 1.1 * sin(a * 1.7) + 21.0 * sd) + far * (0.34 * sin(ph) + 0.15 * sin(1.83 * ph + 2.0)) * (0.70 + 0.45 * sin(4.1 * t + 50.0 * sd)); }
vec3 leaf(float t, float s, out float h) {
  float sd = aM.x, W = aM.y, c, in1 = smoothstep(0.04, 0.45, t), w = W * (0.10 + 0.32 * smoothstep(0.0, 0.16, t) + 0.78 * smoothstep(0.0, 0.55, t)) * sqrt(max(1.0 - pow(smoothstep(0.62, 1.02, t), 2.0), 0.0)) * (1.0 + 0.13 * sin(t * 9.0 + sd * 50.0)); h = fold(t, s, c);
  return lC + lG * (t - lt) + lS * (s * w + s * c * W * 0.13 * in1) + lT * ((1.0 - s * s) * 0.22 * W * t * t + 0.10 * W * c * smoothstep(0.7, 1.0, t)) + lN * (h * W * in1 - 0.45 * w * s * s); }
vec3 put(float t, float s) { float h; return leaf(t, s, h); }
void stand(float t) {
  float u = 1.0 - t, L = aL.w, sd = aM.x; lt = t; lC = aB0 * (u * u * u) + aB1 * (3.0 * u * u * t) + aB2 * (3.0 * u * t * t) + aB3 * (t * t * t); lG = 3.0 * (u * u * (aB1 - aB0) + 2.0 * u * t * (aB2 - aB1) + t * t * (aB3 - aB2)); lT = normalize(lG + 1e-5);
  vec3 D = uMU * cos(aL.x) + uMV * sin(aL.x), S = cross(uMA, D); S = normalize(S - lT * dot(S, lT)); vec3 N = cross(lT, S); float q = (sd - 0.5) * 1.8 * t * t, c = cos(q), z = sin(q); lS = S * c + N * z; lN = N * c - S * z;
  lC += lN * (L * 0.05 * t * sin(6.0 * t + sd * 40.0 - uT * 0.55)) + lS * (L * 0.05 * t * sin(4.3 * t + sd * 71.0 + uT * 0.21)); }
` + q).replace('float t = p.x, s = p.y, h; vec3 P0', 'float t = p.x, s = p.y, h; stand(t); vec3 P0');
    const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = -5; e.visible = false; set.group.add(e); e.userData.bow = bow;
    // (folded, many leaves lie one behind another: their depth goes in first, with no color, so that each pixel is worked out once)
    const m0 = m.clone(); m0.uniforms = m.uniforms; m0.colorWrite = false; const dm = new THREE.Mesh(g, m0); dm.frustumCulled = false; dm.renderOrder = -6; e.add(dm); return e;
  })(), TK = take.material.uniforms;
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
      const past = go1 > (seated() ? .735 : .64), a1 = set.uA.value > .003; outside(!a1 ? 0 : on === 1 ? (past ? 2 : 1) : S.room_in > .62 && S.room_in < .999 ? (S.room_in > .74 ? 4 : 3) : 0);
      // going in: first your place in it (a headset's: xr.in), then, with nothing but lining before you, the hall itself over the ovary's own hollow
      const here = set.uA.value * st(.64, .78, S.room_in), show = past ? 0 : here; set.xr.in = st(0, .90, S.room_in); Q.uShow.value = here; Q.uGo.value = past ? 1 : 0; set.xr.over = go1 > 0 ? 1 / Math.max(set.uA.value, .004) : set.uA.value; Q.uSmall.value = .92 * (1 - st(.69, .97, S.room_in));
      fading = show > .002 && !on && (here < .998 || !!OG.s && OG.s.uA.value > .002); for (const m of fades) { m.transparent = fading; m.blending = show > .998 ? THREE.NoBlending : THREE.CustomBlending; } cells.material.transparent = fading; cells.renderOrder = fading ? 42 : go1 > .5 ? 4 : -5; wall.visible = roof.visible = show > .002; wall.renderOrder = fading ? 40.9 : -4; roof.renderOrder = fading ? 41 : -4; take.renderOrder = go1 > .5 ? -6 : -2; take.children[0].renderOrder = take.renderOrder - 1; cells.visible = go.visible = here > .002; set.silk.visible = here > .002 && S.room_take < .8; motes.visible = show > .002; soft.visible = show > .5 && go1 < .5;
      { const a = t * .021, c = Math.cos(a) * .06, d = Math.sin(a * 1.37) * .05; Q.uSd0.value.copy(O).sub(lp.set(.12 + c, -.62, -2.02 + d)).normalize(); Q.uSh0.value.set(O.x - .08, O.y, O.z, .30); }   // (from where the wall is thin down on to the hill; it wanders a little)
      Q.uIn.value = (.70 + .30 * st(.69, .97, S.room_in)) * (1 - .25 * Math.min(1, op * 1.5)); Q.uThin.value = S.room_thin; Q.uTear.value = op; Q.uOut.value = out; Q.uFlow.value = Math.min(1, .35 * op + .75 * out); Q.uOpen.value = Math.min(1, op * 1.6); Q.uKeyK.value = 1 - .74 * st(.25, 1, op);   // (open, the hole is the light, and the wall round it falls back)
     
      Q.uLamp.value = 1 - .8 * st(0, .35, out); Q.uEgg.value.copy(E0);
      way(out, P0); go.position.copy(P0); ball.material.depthWrite = here > .98; uB.value = here; go.position.y += .004 * Math.sin(t * .5); spin.setFromAxisAngle(axis, .9 * out); go.quaternion.copy(spin); Q.uSpin.value.set(spin.x, spin.y, spin.z, spin.w); Q.uMc.value.copy(P0); way(out + .02, Q.uMt.value).sub(way(Math.max(out - .02, 0), lp)).normalize(); Q.uMk.value.set(.40, lerp(.34, .03, st(0, .30, out)), st(0, .12, out) * (1 - .6 * st(.7, 1.2, out)), 0);
      // the light on the egg: the hall's, then a little of what comes in at the opening, then the light of the place outside, from above and behind it
      const w = st(.35, .85, out); dir.copy(l0).lerp(LOUT, w).normalize(); uLit2.value.set(dir.x, dir.y, dir.z, 2.0 + .3 * w); dir.z -= .95 * (1 - w); dir.normalize(); U.uLit.value.set(dir.x, dir.y, dir.z, 1.75 + .75 * w); U.uDense.value = .72 + .22 * w; U.uShell.value = .36 + .64 * w; U.uWarm.value.set(1.62 - .24 * w, 1.24 - .12 * w, .92 - .12 * w); U.uFront.value.set(.24 - .13 * w, .155 - .085 * w, .085 - .025 * w);   // (the egg itself is lit a little more from behind than the hall's light comes: that makes it glow; the cells round it keep the true direction)
      // outside
      take.visible = here > .004 && op > .001; TK.uEg.value.copy(P0); if (take.visible) take.userData.bow(t, clamp(S.room_take, 0, 1), P0, seated() ? sp : pageAt(go1, lp)); TK.uGlow.value = st(.75, 1.1, out) * (.35 + .65 * st(.2, .8, S.room_take)) * (1 - .55 * st(.90, 1, S.room_take)); wound.visible = past && here > .002; { const k = S.organ_ripe === undefined ? 1 : clamp(S.organ_ripe, 0, 1); wound.material.uniforms.uRipe.value = .1 * (.5 + 4.5 * k); }
    },
    // (in the hall's own meters: a label's place goes through the set's own matrix)
    anchors: { egg: () => [go.position.x, go.position.y + .11, go.position.z], hill: [M.crown[0] + .1, M.crown[1] - .25, M.crown[2] + .2], opening: W3.clone().addScaledVector(V(...M.X1), .40).add(V(.08, -.34, .05)).toArray(), wall: [-1.35, .75, -2.4], fluid: [.62, .30, -1.75], center: [0, 0, -1.6], mouth: MO.toArray() },
    labels: [], idle() { outside(0); return false; },
    // (the page's camera on its way out. now: the story's own numbers of this frame; _vt: what the camera looks at, engine/e2_scene.js)
    keepOut(p) {
      if (!now || !(now.room_go > 0) || now.room_turn < .5 || typeof _vt === 'undefined') return p; const g = pageGo(clamp(now.room_go, 0, 1)), w = st(0, .10, g) * (1 - st(.92, 1, g)), k = st(.62, 1, g);
      pageAt(g, cp); tu3(cp, keep); for (let i = 0; i < 3; i++) keep[i] = p[i] + (keep[i] - p[i]) * w;
      way(Math.pow(clamp(now.room_out, 0, 1), .8) * SM, P0); lp.copy(LW).lerp(P0, st(0, .34, g)).lerp(LT, k); tu3(lp, look); _vt.x += (look[0] - _vt.x) * w; _vt.y += (look[1] - _vt.y) * w; _vt.z += (look[2] - _vt.z) * w; return keep;
    },
    // (in, hill: the page's camera, which may stand behind you, outside: a wall seen from its back is not drawn; then, the hall turned: hill2 is hill again, watch looks up at the wall, the
    // egg low in the picture; taken: outside, the fringe from the side, the ovary with its wound beside it; seat: where you are in a headset)
    cam: { default: view(IN), in: view(IN), hill: view(HILL), hill2: view2(HILL), watch: view2(WATCH), taken: TAKEN, wound: WOUND, seat: seatV },
    xr: { unit: 1 / KO, seat: 'seat', in: 1, over: 1 },   // (in: how far a headset has gone from the picture before to its seat in the hall; over: how much of what is on show with it counts as this scene, engine/e5_xr.js)
    controls: [],
    explore: () => ({ room_in: 1, room_thin: 0, room_tear: 0, room_out: 0, room_turn: 0, room_go: 0, room_take: 0 }),
    api: () => ({ cells: M.n }),
  });
};
// what is made at the load, a slice a step: the picture of the piled cells and the cube with the vessels
SETS.room.prep = ms => {
  if (!(EGGK.prep(ms) && MODELS.prep('room', ms) && MODELS.prep('organskin', ms) && MODELS.prep('organplace', ms))) return false;
  if (!SETS.room.tile) { const g = AWAY.take('room cells', ms); if (g) SETS.room.tile = SETS.room.picture(g.d); return false; }
  if (SETS.room.tree) return true; const g = SETS.room.job || (SETS.room.job = SETS.room.vessels()), r = g.next(); if (r.done) { SETS.room.tree = r.value; SETS.room.job = null; } return !!r.done;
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
// the vessels: two gray pictures of a cube's six sides, three across, into the red and green of a cube
SETS.room.vessels = function* () {
  const read = k => { const b = MODELS.tex('room', k).image, c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return [x.getImageData(0, 0, b.width, b.height).data, b.width]; }, [A, W] = read('trunks'), n = W / 3; yield 0; const [E] = read('twigs'), F = []; yield 0;
  for (let f = 0; f < 6; f++) { const d = new Uint8Array(2 * n * n), x0 = (f % 3) * n, y0 = Math.floor(f / 3) * n; for (let y = 0, o = 0; y < n; y++) for (let x = 0; x < n; x++, o += 2) { const k = 4 * (x0 + x + W * (y0 + y)); d[o] = A[k]; d[o + 1] = E[k]; } const q = new THREE.DataTexture(d, n, n, THREE.RGFormat); q.needsUpdate = true; F.push(q); }
  const cu = new THREE.CubeTexture(F); cu.format = THREE.RGFormat; cu.type = THREE.UnsignedByteType; cu.flipY = false; cu.generateMipmaps = true; cu.minFilter = THREE.LinearMipmapLinearFilter; cu.magFilter = THREE.LinearFilter; cu.needsUpdate = true; cu.name = 'room vessels';
  return cu;
};
