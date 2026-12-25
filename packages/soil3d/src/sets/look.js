// The light and the materials (FX; SPEC.md, section 5), on the film layer's makers (fxMakers, FXMELT; tools/engine/SPEC.md, "The film layer") but with no studio: this story has one light for all
// scales, the sky over the field. A MOOD says what that is at an hour or in the ground: where the sun is, its colour, the sky over you, at the horizon, and what the ground sends back;
// a set carries its mood, the moods of the sets on show are averaged by their shares, and everything is lit by the outcome. The turn of the view is taken out of it (FX.frame), so the
// sun stands still while the view looks round. A helpers file, not a set. Everything is worked out in linear light and finished by one line (fxFin).
const FX = (() => {
  const { v1, v3, v4, norm, back } = FXK;
  // ==================================================================== shared ==
  const u = {
    uEnv: v1(1), uGrain: v1(null), uFin: v1(1), uAR: v1(0), uHs: v1(0), uT: v1(0), uKey: v3(-.5, .6, .6), uKeyC: v3(1.02, .93, .80), uUp: v3(0, 1, 0), uW: v1(new THREE.Matrix3()),
    uShR: v4(0, 0, 0, .1), uShG: v4(0, 0, 0, .1), uShB: v4(0, 0, 0, .1), uGnd: v3(.05, .04, .03),
    uTop: v3(.004, .006, .011), uHor: v3(.02, .02, .03), uLow: v3(.003, .003, .005), uPool: v3(.018, .022, .034), uPoolD: v4(0, 0, -1, 7), uPx: v1(400), uNear: v1(1), uSeat: v3(0, 0, 4), uJoin: v1(0),
  };
  // half: true (EARTH's own, and any solid without a pixel code of its own): a pixel's light and colours are worked out at half precision, its places and what a texture is read at in full. On a Quest 3 that took the earth's pictures from 14 to 15 ms a frame to
  // under 9. In such a material's own code a place, a time or anything a hash is made of says highp (what comes from vP, vV, vEp and the like is so by itself)
  const SHARED = `
#ifdef FX_HALF
#define MP mediump
#else
#define MP highp
#endif
#ifdef FX_PIX
#define FX_LOW precision mediump float;
#define FX_FULL precision highp float;
#else
#define FX_LOW
#define FX_FULL
#endif
uniform highp mat4 uS, uSI; uniform highp vec4 uFogK; uniform MP vec4 uGain, uPoolD, uShR, uShG, uShB; uniform highp mat3 uW; uniform MP vec3 uKey, uKeyC, uUp, uGnd, uTop, uHor, uLow, uPool; uniform highp float uT, uPx, uNear; uniform MP float uA, uFin, uAR, uHs, uAlone, uOther, uMelt, uPart, uDeep;
${FXMELT.PANEL}FX_LOW
${FXK.CURVE}// what stands behind everything, in a direction (the scene's): the sky by its height over the horizon, the light round the sun, the far ground's haze under it
vec3 fxBack(vec3 d) { vec3 e = uW * d; float y = e.y; return (y > 0.0 ? mix(uTop, uHor, exp2(-6.0 * y)) : mix(uHor, uLow, smoothstep(0.0, 0.30, -y))) + uPool * exp2((dot(e, uPoolD.xyz) - 1.0) * uPoolD.w); }
// what a mirror this rough sees (R in the set's frame): sky, ground and the sun
vec3 fxEnv(vec3 R, float a) { float w = 0.05 + 0.8 * a * a, y = dot(R, uUp), al = a * a; vec3 c = mix(uGnd, mix(uHor, uTop, clamp(y * 1.2, 0.0, 1.0)), smoothstep(-w, w, y)); return c + uKeyC * (exp2(dot(R - uKey, R - uKey) * (-0.7 / (al * al + 0.0016))) * min(0.30 / (al + 0.012), 9.0)); }
float fxOctW(float x) { return smoothstep(2.0, 1.0, x) * smoothstep(-2.5, -1.5, x); }

`;
  const VSHARED = `
${FXK.EYE}${FXK.TURNS}vec4 fxClip(vec3 P) { vec3 E = P - fxEye(); float d = length(E); if (d > 40.0) P += E * (40.0 * (1.0 + log(d / 40.0)) / d - 1.0); return projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); }   // (what lies far off is drawn in its own direction but nearer, so the horizon is not cut off)
float fxWide(vec4 c) { return max(c.w > 40.0 ? 40.0 * exp(c.w / 40.0 - 1.0) : c.w, 0.01) / (uPx * projectionMatrix[1][1]); }   // one pixel's width there
`;
  // (the light on a surface: what a mirror sees is this sky, not a studio's picture)
  const light = FXK.light('fxEnv(R, a)', 'fxEnv(R, 0.12)', '');

  // ================================================================ a mesh ==
  // (the makers' own mesh, fxLight's, but for what this story adds to it: the earth's crumbs, half precision, quick, keep)
  const VMESH = `
#ifdef FX_PACK
attribute vec2 aN; attribute vec4 aCol, aBake; uniform vec3 uBox0, uBox1;
#else
#ifdef FX_VCOL
attribute vec3 color;
#endif
#ifdef FX_VMAT
attribute vec4 aMat;
#endif
#endif
#ifdef FX_COPY
attribute vec4 iPos, iQuat, iTint;
#endif
#ifdef FX_UV
attribute vec2 aUv;
varying vec2 vUv;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK;
#endif
varying vec3 vP, vV; varying MP vec3 vN, vBk; varying MP vec4 vCol, vBake; varying MP float vOn;
#ifdef FX_EARTH
varying vec3 vO, vON; flat varying vec3 vE0, vE1, vE2;
#endif
uniform vec3 uCol; uniform vec2 uRM;
FX_HEAD
${FXMELT.NEAR}void main() {
#ifdef FX_PACK
  vec3 p = uBox0 + position * uBox1, n = fxOct(aN); vCol = vec4(aCol.rgb * aCol.rgb * uCol, aCol.a); vBake = vec4(aBake.xy, 1.0 - aBake.z, uRM.y);
#else
  vec3 p = position, n = normal; vCol = vec4(uCol, uRM.x); vBake = vec4(1.0, 1.0, 0.0, uRM.y);
#ifdef FX_VCOL
  vCol.rgb *= color;
#endif
#ifdef FX_VMAT
  vCol.a = aMat.x; vBake = vec4(aMat.z, aMat.w, 0.0, aMat.y);
#endif
#endif
  float on = 1.0; vec4 tint = vec4(1.0), at = vec4(0.0, 0.0, 0.0, 1.0), q = vec4(0.0, 0.0, 0.0, 1.0);
#ifdef FX_COPY
  at = iPos; q = iQuat; tint = vec4(iTint.rgb * iTint.rgb, iTint.a);
#endif
#ifdef FX_UV
  vUv = aUv;
#endif
  FX_MOVE
  vCol.rgb *= tint.rgb;
#ifdef FX_GRAIN
  vL = p * (FX_GSIZE); vec3 an = abs(n); float ax = an.x > an.y ? (an.x > an.z ? 0.0 : 2.0) : (an.y > an.z ? 1.0 : 2.0); vGx = vec2(ax, uGrainK.w);
  vec3 g1 = ax < 0.5 ? vec3(0.0, 1.0, 0.0) : ax < 1.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0), g2 = ax < 0.5 ? vec3(0.0, 0.0, 1.0) : ax < 1.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
#endif
#ifdef FX_COPY
  p = at.xyz + fxTurn(q, p * at.w); n = fxTurn(q, n);
#ifdef FX_GRAIN
  g1 = fxTurn(q, g1); g2 = fxTurn(q, g2);
#endif
#endif
#ifdef FX_EARTH
  vO = p; vON = n;
#endif
  mat4 W = uSI * modelMatrix;
#ifdef USE_INSTANCING
  W = W * instanceMatrix;
#endif
  mat3 A = mat3(W);
#ifdef FX_EARTH
  vE0 = normalize(A[0]); vE1 = normalize(A[1]); vE2 = normalize(A[2]);
#endif
  vec3 s2 = vec3(dot(A[0], A[0]), dot(A[1], A[1]), dot(A[2], A[2]));
  vP = (W * vec4(p, 1.0)).xyz; vN = normalize(A * (n / max(s2, vec3(1e-12))));
#ifdef FX_GRAIN
  vGA = normalize(A * g1) * -uGrainK.y; vGB = normalize(A * g2) * -uGrainK.y;
#endif
  vec3 eye = fxEye(); vV = eye - vP; float d = length(vV);
  vBk = fxBack(normalize(mat3(uS) * -vV)); vOn = uA * mix(1.0, fxFog(d), uFogK.z);
${FXMELT.SEAT}FX_LAST
  gl_Position = on > 0.5 ? fxClip(vP) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FMESH = `
varying vec3 vP, vV; varying MP vec3 vN, vBk; varying MP vec4 vCol, vBake; varying MP float vOn;
uniform MP vec3 uEmi; uniform MP vec4 uMore;
${FXMELT.HEAD}#ifdef FX_UV
varying vec2 vUv;
#endif
#ifdef FX_MAP
uniform sampler2D uMap;
#endif
#ifdef FX_GRAIN
varying vec3 vL; flat varying vec3 vGA, vGB; flat varying vec2 vGx; uniform vec4 uGrainK, uGrainC; uniform highp sampler2DArray uGrain;
#endif
#ifdef FX_EARTH
varying vec3 vO, vON; flat varying vec3 vE0, vE1, vE2; uniform vec4 uEarth; uniform highp float uZoom;   // (uEarth: which tile; how deep its relief; the smallest and the largest size there is of it, log2 of the set's own units)
#ifndef FX_GRAIN
uniform highp sampler2DArray uGrain;
#endif
// crumbs in crumbs: the one tile laid over itself at four sizes that follow the zoom, each coming and going so that there is always something to see and nothing under two pixels. x: height, y: gloss, z: how
// deep one stands in it; fxSlope: which way it leans, from the tile's own slopes
vec3 fxSlope; vec3 fxEarth() {
  vec3 a = abs(vON), o = vec3(0.0); int ax = a.x > a.y ? (a.x > a.z ? 0 : 2) : (a.y > a.z ? 1 : 2); vec2 c = ax == 0 ? vO.zy : ax == 1 ? vO.xz : vO.xy, sl = vec2(0.0); float b = floor(uZoom) + 2.0;   // (from the first size that weighs nothing yet: one that came in at full weight showed as a jump at every doubling)
  for (int i = 0; i < 5; i++) { float k = b - float(i), w = fxOctW(k - uZoom) * smoothstep(uEarth.z - 0.5, uEarth.z + 0.5, k) * smoothstep(uEarth.w + 0.5, uEarth.w - 0.5, k); if (w < 0.004) continue;
    float t = k * 2.1, s = sin(t), q = cos(t); mat2 M = mat2(q, s, -s, q); vec4 g = texture(uGrain, vec3(M * c * exp2(-k - 1.6) + vec2(0.137, 0.731) * k, uEarth.x)); float h = g.z - 0.5; o += vec3(h, g.w - 0.5, min(h, 0.0)) * w; sl += (g.xy - 0.5) * M * w; }
  fxSlope = ax == 0 ? vE2 * sl.x + vE1 * sl.y : ax == 1 ? vE0 * sl.x + vE2 * sl.y : vE0 * sl.x + vE1 * sl.y; return o; }
#endif
FX_HEAD
FX_LOW
void main() {
  vec3 V = normalize(vV); Mat m;
  m.col = vCol.rgb; m.rough = vCol.a; m.open = vBake.x; m.sun = vBake.y; m.thin = vBake.z * uMore.y; m.metal = vBake.w; m.coat = uMore.x; m.wrap = uMore.z; m.emi = uEmi;
#ifdef FX_GRAIN
  vec4 g = texture(uGrain, vec3((vGx.x < 0.5 ? vL.yz : vGx.x < 1.5 ? vL.zx : vL.xy) * uGrainK.x, vGx.y));
  m.n = normalize(vN + vGA * (g.x - 0.5) + vGB * (g.y - 0.5)); m.col *= 1.0 + uGrainC.x * (g.z - 0.5); m.rough += uGrainC.y * (g.w - 0.5);
#else
  m.n = normalize(vN);
#endif
#ifdef FX_BOTH
#ifndef FX_KEEP
  if (!gl_FrontFacing) m.n = -m.n;
#endif
#endif
#ifdef FX_EARTH
  { vec3 e = fxEarth(); m.n = normalize(m.n - fxSlope * (2.6 * uEarth.y)); m.col *= clamp(1.0 + 1.1 * e.x, 0.3, 1.8); m.open *= clamp(1.0 + 1.6 * e.z, 0.25, 1.0); m.rough += 0.5 * e.y; }
#endif
#ifdef FX_MAP
  { vec3 t = texture2D(uMap, vUv).rgb; m.col *= t * t; }
#endif
  FX_BODY
${FXMELT.CUTS}#ifdef FX_QUICK
  vec3 c = m.col; float cov = uMelt * uPart;   // (its body has lit it already)
#else
  m.rough = clamp(m.rough, 0.04, 1.0);
  vec3 c = fxLight(m, V); float cov = uMelt * uPart;
#endif
${FXMELT.OUT}}
`;
  const text = { shared: SHARED, vshared: VSHARED, light, mesh: VMESH, solid: FMESH, glass: FMESH.replace(/#ifdef FX_QUICK[\s\S]*$/, FXK.shell('fxEnv(R, m.rough)', FXMELT.share)) };
  const put = (t, name, by) => t.split(name).join(by || '');
  // o besides the makers' own (fxMakers, FXMELT): earth: { tile, bump, min, max } (crumbs in crumbs, following the zoom), vhead (a head for the vertex program alone), half (above),
  // keep: true, a sheet's normals are as given, whichever side one sees; quick: true, its body lights it itself (m.col is what one sees, linear): for what lies in many layers
  const makers = fxMakers({ u, text, cuts: FXMELT, set: () => ({ uZoom: v1(0) }),
    defs(d, o) { if (o.keep) d.FX_KEEP = 1; if (o.earth) d.FX_EARTH = 1; if (o.quick) d.FX_QUICK = 1; },
    numbers(U, o) { if (o.earth) { const q = o.earth === true ? {} : o.earth; U.uEarth = v4(q.tile || 0, q.bump === undefined ? .5 : q.bump, q.min === undefined ? -99 : q.min, q.max === undefined ? 99 : q.max); } },
    shader(set, kind, vs, fs, o, mine, def) {
      vs = SHARED + VSHARED + put(put(put(put(vs, 'FX_HEAD', (o.vhead || '') + '\n' + (o.head || '')), 'FX_MOVE', o.move), 'FX_LAST', o.last), 'FX_GSIZE', o.grainOf || '1.0');
      fs = (o.half ? '#define FX_PIX\n' : '') + SHARED + light + 'FX_FULL\n' + put(put(fs, 'FX_HEAD', (o.head || '') + '\n' + (o.fhead || '')), 'FX_BODY', o.body);
      const m = new THREE.ShaderMaterial({ name: 'fx-' + kind, defines: Object.assign({}, def, o.half ? { FX_HALF: 1 } : null, o.defines), uniforms: makers.own(set, Object.assign(FXMELT.part(o), mine, o.uniforms)), vertexShader: vs, fragmentShader: fs });
      m.toneMapped = false; set.mats.push(m);
      return m;
    } });
  // (nothing of its own in the pixel: half precision is safe there)
  const solid = (set, o = {}) => makers.solid(set, o.half === undefined && !o.body && !o.fhead ? Object.assign({}, o, { half: true }) : o);

  // =========================================================== the backdrop, the frame ==
  // a mood: { sun: [x, y, z] (the world's directions: x right, y up, z towards you as the story begins), sunC: [r, g, b] (linear light), top, hor, low: '#rrggbb' as they show on a screen
  // (the sky over you, at the horizon, the haze under it), gnd: [r, g, b] (what the ground sends back up), sky: [r, g, b] (the light of the whole sky), pool: '#rrggbb', size (the light round
  // the sun, how wide), at: where that lies (a direction; the sun's when left out) }. Kept as numbers in one list, so moods can be mixed; FX.moodSet(mood, into) writes one for a set that changes it
  const MOOD0 = { sun: [-.5, .62, .6], sunC: [1.7, 1.5, 1.25], top: '#2b2019', hor: '#2a1e16', low: '#120c08', gnd: [.05, .035, .022], sky: [.16, .14, .12], pool: '#3a2a1e', size: 1, at: null, }, NM = 28, _Q2 = new THREE.Quaternion();
  const moods = new Map();
  function moodSet(m, o = new Float64Array(NM)) { const q = Object.assign({}, MOOD0, m), s = norm(q.sun), a = q.at ? norm(q.at) : s, hor = back(q.hor); o.set([...back(q.top), ...hor, ...back(q.low), ...back(q.pool).map((v, i) => Math.max(0, v - hor[i])), 7 / (q.size * q.size), ...a, ...s, ...q.sunC, ...q.gnd, ...q.sky]); return o; }
  function moodOf(m) { if (m instanceof Float64Array) return m; let r = moods.get(m); if (!r) moods.set(m, r = moodSet(m)); return r; }
  const BASE = moodOf(MOOD0), W = new Float64Array(NM), _q = new Float64Array([0, 0, 0, 1]);
  const _d = new THREE.Vector3(), _e = new THREE.Vector3(), _m4 = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _a3 = new Float64Array(3), _b3 = new Float64Array(3);
  // sets: the sets on show, each with its mood and uA. Weighted by how far each is faded in; a little of the plain dark where nothing is
  // (uOther: how much of another set is on show with this one; uAlone: 1 while a set has the picture to itself, 0 as it comes or goes before another)
  // a set's moodK: how much its mood counts (1). Sets without a mood of their own do not count
  function mix(sets) {
    let sum = 0; W.fill(0); u.uJoin.value = 0;
    for (const k in sets) { const f = sets[k].fx; if (f) { f.uOther.value = 0; f.uAlone.value = 1; } }   // (the scales of one world: none is alone, none stands before another)
    for (const k in sets) { const s = sets[k]; if (!s.mood) continue; const a = (s.group.visible ? s.uA.value * FXMELT.of(s) : 0) * (s.moodK === undefined ? 1 : s.moodK); if (a <= .003) continue; const r = moodOf(s.mood); sum += a; for (let i = 0; i < NM; i++) W[i] += a * r[i]; }
    if (sum < .05) { const k = .05 - sum; sum = .05; for (let i = 0; i < NM; i++) W[i] += k * BASE[i]; }
    for (let i = 0; i < NM; i++) W[i] /= sum;
    u.uTop.value.set(W[0], W[1], W[2]); u.uHor.value.set(W[3], W[4], W[5]); u.uLow.value.set(W[6], W[7], W[8]); u.uPool.value.set(W[9], W[10], W[11]); u.uPoolD.value.w = W[12];
    u.uKeyC.value.set(W[19], W[20], W[21]); u.uGnd.value.set(W[22] * .8, W[23] * .8, W[24] * .8);
  }
  // o: { t, ar, hs, linear, eye, at, turn, world }: the time, whether the room is behind, whether a headset shows it (uHs: with the room or without), whether the lens finishes the picture, where you (or your seat)
  // and the subject are, world; the turn of the view (a quaternion), the matrix the sets hang under
  const turnBy = (q, v, o) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); o[0] = v[0] + w * tx + y * tz - z * ty; o[1] = v[1] + w * ty + z * tx - x * tz; o[2] = v[2] + w * tz + x * ty - y * tx; return o; };
  function frame(o) {
    u.uT.value = o.t || 0; u.uAR.value = o.ar ? 1 : 0; u.uHs.value = o.hs ? 1 : 0; u.uFin.value = o.linear ? 0 : 1; u.uNear.value = 1 / (o.back || 1);   // (back: how much further off than the view was made for we stand, on a phone held upright: the haze steps back with us)
    if (o.eye) u.uSeat.value.copy(o.eye);
    // the turn of the view taken out of the light: q turns the world into the sets' frame, the scene's own turn (a headset's) comes on top for the backdrop
    const q = o.turn || _q, v = (i, to) => { _a3[0] = W[i]; _a3[1] = W[i + 1]; _a3[2] = W[i + 2]; const l = Math.hypot(_a3[0], _a3[1], _a3[2]) || 1; _a3[0] /= l; _a3[1] /= l; _a3[2] /= l; return to; };
    v(13, 0); u.uPoolD.value.set(_a3[0], _a3[1], _a3[2], u.uPoolD.value.w); v(16, 0); turnBy(q, _a3, _b3); u.uKey.value.set(_b3[0], _b3[1], _b3[2]); const kx = _b3[0], ky = _b3[1], kz = _b3[2];
    _a3[0] = 0; _a3[1] = 1; _a3[2] = 0; turnBy(q, _a3, _b3); u.uUp.value.set(_b3[0], _b3[1], _b3[2]);
    // the light of all the sky and of the ground, as a plain surface takes it: a constant and a slope, for each colour; a little more from the sun's side
    for (let c = 0; c < 3; c++) { const s = W[25 + c], g = W[22 + c], side = .22 * s; (c === 0 ? u.uShR : c === 1 ? u.uShG : u.uShB).value.set(.5 * (s - g) * _b3[0] + side * kx, .5 * (s - g) * _b3[1] + side * ky, .5 * (s - g) * _b3[2] + side * kz, .5 * (s + g)); }
    _Q.set(q[0], q[1], q[2], q[3]); if (o.world) { _m4.extractRotation(o.world); _e.set(0, 0, 0); _Q2.setFromRotationMatrix(_m4); _Q.premultiply(_Q2); } _m4.makeRotationFromQuaternion(_Q.invert()); u.uW.value.setFromMatrix4(_m4);
  }
  // the backdrop: this sky, and what is drawn on it (sets/sky.js)
  const stage = scene => FXK.stage(scene, u, SHARED, typeof SKY === 'undefined' ? {} : { uniforms: { uSky: SKY.uSky }, head: 'uniform highp sampler2DArray uGrain; uniform vec4 uSky; varying vec3 vD;\n' + SKY.shader + '\n', c: 'vec3 d = normalize(vD), c = fxFin(skyOver(fxBack(d), uW * d));' });

  // the grain (FXK.grain), its first tile this story's: crumbs of earth, lumps on lumps (fxEarth)
  const crumbs = kit => { const { near, NR, fbm } = kit; return (x, y) => { const wx = x + .07 * fbm(x, y, 6, 71, 3), wy = y + .07 * fbm(x, y, 6, 72, 3), dome = q => (q < 1 ? Math.sqrt(1 - q * q) : 0); near(wx * 6, wy * 6, 6, 3, .95); const a = dome(NR[0] / .74) * (.35 + .65 * NR[2]); near(wx * 15, wy * 15, 15, 5, .95); const b = dome(NR[0] / .70) * (.30 + .70 * NR[2]); near(x * 34, y * 34, 34, 9, .95); const c = dome(NR[0] / .66) * NR[2]; kit.gloss = .12 * (.4 - a); return Math.max(.62 * a + .22 * b, .50 * b) + .10 * c + .34 * fbm(x, y, 9, 41, 4); }; };
  let job = null;
  // (a call works about so many ms; true when the picture is made)
  function prep(ms = 8) {
    if (u.uGrain.value) return true;
    const t0 = performance.now();
    while (performance.now() - t0 < ms) { job = job || FXK.grain(crumbs); const r = job.next(); if (!r.done) continue; job = null; u.uGrain.value = FXK.grainMap(r.value); return true; }
    return false;
  }
  // (for a vertex head) fromSeat(foot, H): how many view units lie between your seat and a thing that stands at foot, H high (both in the units of its own group): what is nearer than one is not drawn, or lies down
  const FROM = `
float fromSeat(vec3 foot, float H) { mat4 W = uSI * modelMatrix; vec3 r = fxSeat() - (W * vec4(foot, 1.0)).xyz, u = W[1].xyz; float k = length(u); u /= k; float h = dot(r, u); return length(vec2(length(r - u * h), max(0.0, h - H * k))); }
`;
  const FX = Object.assign({ FROM, u, lin: FXK.lin, back, curve: FXK.curve, uncurve: FXK.uncurve, hex: FXK.hex }, makers, { solid, floor: undefined, mix, frame, stage, cap: k => FXMELT.cap(u, SHARED, k), prep, moodSet, moodOf, demo: (GL, o) => FXK.demo(FX, GL, o) });
  return FX;
})();
if (typeof module !== 'undefined') module.exports = { FX };
