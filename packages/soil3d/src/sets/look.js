// The light and the materials (FX; SPEC.md, section 5), from The stowaway's (packages/infection/src/sets/look.js), whose studio is taken out: this story has one light for all
// scales, the sky over the field. A MOOD says what that is at an hour or in the ground: where the sun is, its colour, the sky over you, at the horizon, and what the ground sends back;
// a set carries its mood, the moods of the sets on show are averaged by their shares, and everything is lit by the outcome. The turn of the view is taken out of it (FX.frame), so the
// sun stands still while the view looks round. A helpers file, not a set. Everything is worked out in linear light and finished by one line (fxFin).
//   FX.of(set)                    the set's own light: { uS, uSI, uGain, uFogK, fx.gain(key, fill, shine, exposure), fx.fog(near, per) }
//   FX.solid(set, o)  FX.glass(set, o)  FX.floor(set, o)                      materials for meshes
//   FX.beads(set, n, o)  FX.links(set, n, o)  FX.threads(set, curves, o)  FX.glow(set, n, o)     meshes, made ready to fill
//   FX.geo(geometry)              a plain geometry's normals and colours, checked; FX.inst(geometry, n) copies placed by hand
//   FX.lin('#hex')  FX.back('#hex')   a colour as linear light; the linear light that shows as this colour
//   FX.stage(scene)               the backdrop, added once; FX.frame(o) every frame; FX.mix(sets) the moods of the sets on show
//   FX.prep()                     the grain and the studio's reflections, drawn at the load (true when done)
// Solid things are never see-through: a set's fade takes the light off them down into the backdrop (in AR it lets the room
// through). Threads, glows and glass are laid over by blending. The curve is after Hejl and Burgess-Dawson; the split of the
// reflection after Karis 2014.
const FX = (() => {
  const v1 = x => ({ value: x }), v3 = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), v4 = (x, y, z, w) => ({ value: new THREE.Vector4(x, y, z, w) });
  const hex = h => (Array.isArray(h) ? h : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const toLin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const lin = h => hex(h).map(toLin);
  const curve = c => { const q = 6.2 * c; return c * (q + .5) / (c * (q + 1.7) + .06); };
  const uncurve = v => { v = Math.min(v, .985); const a = 6.2 * (1 - v), b = .5 - 1.7 * v; return (-b + Math.sqrt(b * b + .24 * a * v)) / (2 * a); };
  const back = h => hex(h).map(uncurve);
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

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
#ifdef FX_PANEL
uniform highp mat4 uPan; uniform highp vec3 uPanE;   // (into the text panel's own frame, metres; where you sat, in it)
float fxPanel(vec3 p, float more) { if (uPanE.z < 0.0) return 1.0; vec3 q = (uPan * vec4(p, 1.0)).xyz; if (q.z < 0.0 || q.z > uPanE.z - 0.02) return 1.0; vec2 h = abs(mix(uPanE.xy, q.xy, uPanE.z / (uPanE.z - q.z)) - vec2(0.0, -0.059)) - vec2(0.325, 0.437); return max(h.x, h.y) - more; }   // (> 0: not in front of it)
#endif
FX_LOW
vec3 fxCurve(vec3 c) { c = max(c, vec3(0.0)); vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
vec3 fxFin(vec3 c) { return uFin > 0.5 ? fxCurve(c) : c; }
// what stands behind everything, in a direction (the scene's): the sky by its height over the horizon, the light round the sun, the far ground's haze under it
vec3 fxBack(vec3 d) { vec3 e = uW * d; float y = e.y; return (y > 0.0 ? mix(uTop, uHor, exp2(-6.0 * y)) : mix(uHor, uLow, smoothstep(0.0, 0.30, -y))) + uPool * exp2((dot(e, uPoolD.xyz) - 1.0) * uPoolD.w); }
// what a mirror this rough sees (R in the set's frame): sky, ground and the sun
vec3 fxEnv(vec3 R, float a) { float w = 0.05 + 0.8 * a * a, y = dot(R, uUp), al = a * a; vec3 c = mix(uGnd, mix(uHor, uTop, clamp(y * 1.2, 0.0, 1.0)), smoothstep(-w, w, y)); return c + uKeyC * (exp2(dot(R - uKey, R - uKey) * (-0.7 / (al * al + 0.0016))) * min(0.30 / (al + 0.012), 9.0)); }
float fxOctW(float x) { return smoothstep(2.0, 1.0, x) * smoothstep(-2.5, -1.5, x); }

`;
  const VSHARED = `
uniform highp vec3 uSeat; vec3 fxSeat() { return (uSI * vec4(uSeat, 1.0)).xyz; }   // (the page's camera; in a headset where you sat as the scene was placed: a fade near the eye goes by this, never by your head)
vec3 fxEye() { return (uSI * vec4(cameraPosition, 1.0)).xyz; }
float fxFog(float d) { float x = max(d * uNear - uFogK.x, 0.0) * uFogK.y; return exp2(-x * sqrt(x)); }
vec3 fxTurn(vec4 q, vec3 v) { vec3 t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
vec3 fxOct(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0); n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t); return normalize(n); }
vec4 fxClip(vec3 P) { vec3 E = P - fxEye(); float d = length(E); if (d > 40.0) P += E * (40.0 * (1.0 + log(d / 40.0)) / d - 1.0); return projectionMatrix * (viewMatrix * (uS * vec4(P, 1.0))); }   // (what lies far off is drawn in its own direction but nearer, so the horizon is not cut off)
float fxWide(vec4 c) { return max(c.w > 40.0 ? 40.0 * exp(c.w / 40.0 - 1.0) : c.w, 0.01) / (uPx * projectionMatrix[1][1]); }   // one pixel's width there
`;
  // the light on a surface. M: colour, roughness, metal, coat (a clear skin's share), open (what baked shade leaves of the light
  // all round), sun (of the key), thin (light through it), emi (its own light), n
  const LIGHT = `
struct Mat { vec3 col; float rough, metal, coat, open, sun, thin, wrap; vec3 emi; vec3 n; };
vec3 fxLight(Mat m, vec3 V) {
  float nv = clamp(dot(m.n, V), 0.0, 1.0), nk = dot(m.n, uKey), a = m.rough;
  float w = m.wrap; vec3 k3 = clamp((vec3(nk) + w * vec3(1.0, 0.45, 0.3)) / (1.0 + w * vec3(1.0, 0.45, 0.3)), 0.0, 1.0);
  vec4 n1 = vec4(m.n, 1.0);
  vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0), dc = m.col * (1.0 - m.metal);
  vec3 open = m.open / (1.0 - 0.85 * (1.0 - m.open) * min(m.col, vec3(0.9)));   // (in a hollow light goes from wall to wall and takes their colour)
  vec3 c = dc * (uKeyC * k3 * (m.sun * uGain.x) + all * open * uGain.y);
  vec3 R = 2.0 * dot(m.n, V) * m.n - V;
  float seen = clamp(m.open * 1.25 + (nv - 1.0) * (1.0 - m.open), 0.0, 1.0) * mix(m.sun, 1.0, 0.55);
  vec4 r = a * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float f = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * f + r.zw;
  c += fxEnv(R, a) * (mix(vec3(0.04), m.col, m.metal) * ab.x + ab.y) * (seen * uGain.z);
#ifdef FX_COAT
  { float e = 1.0 - nv, fr = 0.04 + 0.96 * e * e * e * e * e; c = c * (1.0 - fr * m.coat) + fxEnv(R, 0.12) * (fr * m.coat * seen * uGain.z); }
#endif
#ifdef FX_THIN
  { float t = clamp(dot(V, -uKey) * 0.5 + 0.5, 0.0, 1.0); c += sqrt(max(m.col, 0.0)) * m.col * uKeyC * (m.thin * (0.15 + 0.85 * t * t) * uGain.x); }
#endif
  return (c + m.emi) * uGain.w;
}
`;

  // ================================================================ a mesh ==
  // geometries: a model's file (MODELS: packed, aN aCol aBake), or a plain one (position, normal, and where it has them color,
  // linear; aMat: rough, metal, open, sun). Copies: iPos (place, size), iQuat, iTint (square-root colour, a free number), or
  // THREE.InstancedMesh's own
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
#ifdef FX_NEAR
varying vec3 vSeat;
#endif
void main() {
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
#ifdef FX_NEAR
  vSeat = fxSeat() - vP;
#endif
  FX_LAST
  gl_Position = on > 0.5 ? fxClip(vP) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FMESH = `
varying vec3 vP, vV; varying MP vec3 vN, vBk; varying MP vec4 vCol, vBake; varying MP float vOn;
uniform MP vec3 uEmi; uniform MP vec4 uMore;
float fxCov = 1.0; float fxEdge(float x) { return clamp(x / max(fwidth(x), 1e-9) + 0.5, 0.0, 1.0); }
#ifdef FX_NEAR
varying vec3 vSeat; uniform vec2 uNearK;
#endif
#ifdef FX_LEAVE
uniform vec4 uGone;
#endif
#ifdef FX_HOLE
uniform vec4 uHole;
#endif
#ifdef FX_UV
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
#ifdef FX_NEAR
  { float d = length(vSeat); fxCov *= fxEdge(d - uNearK.x) * step(uNearK.x * 0.85, d); }   // (the second: a face seen along its edge has a soft edge as wide as itself)
#endif
#ifdef FX_LEAVE
  fxCov *= fxEdge(uGone.w - length(vP - uGone.xyz));
#endif
#ifdef FX_PANEL
  fxCov *= step(0.0, fxPanel(vP, -0.012));
#endif
#ifdef FX_HOLE
  fxCov *= fxEdge(length(vP - uHole.xyz) - uHole.w);
#endif
#ifdef FX_SOFT
  if (fxCov < 0.004) discard;
#endif
#ifdef FX_QUICK
  vec3 c = m.col; float cov = uMelt * uPart;   // (its body has lit it already)
#else
  m.rough = clamp(m.rough, 0.04, 1.0);
  vec3 c = fxLight(m, V); float cov = uMelt * uPart;
#endif
#ifdef FX_SOFT
  if (cov < 0.999) cov *= fxCov; else { gl_FragColor = uAR > 0.5 ? vec4(fxFin(mix(c, c * vOn + vBk * (0.4 - 0.4 * vOn), uDeep)), mix(vOn, 1.0, uDeep) * fxCov) : vec4(fxFin(mix(vBk, c, vOn)), fxCov); return; }   // (the edge is the samples' share)
#endif
#ifdef FX_FLAT
  if (uAR > 0.5) { gl_FragColor = vec4(fxFin(c * vOn + vBk * (0.4 - 0.4 * vOn)), 1.0) * cov; return; }
#endif
  gl_FragColor = (uAR > 0.5 ? vec4(fxFin(c) * vOn, vOn) : vec4(fxFin(mix(vBk, c, vOn)), 1.0)) * cov;
}
`;
  // clear shells: a mirror at the edge, a tint, and nothing in the middle. uMore: x the tint's cover face on, y at the edge, z the mirror's share
  const FGLASS = FMESH.replace(/#ifdef FX_QUICK[\s\S]*$/, `
  float nv = abs(dot(m.n, V)), e = 1.0 - nv, e2 = e * e, fr = 0.04 + 0.96 * e2 * e2 * e; vec3 R = 2.0 * dot(m.n, V) * m.n - V;
  float a = clamp(mix(uMore.x, uMore.y, e2 * e) , 0.0, 1.0); vec4 n1 = vec4(m.n, 1.0);
  vec3 all = max(vec3(dot(uShR, n1), dot(uShG, n1), dot(uShB, n1)), 0.0) + uKeyC * 0.25;
  vec3 c = m.col * all * a + fxEnv(R, m.rough) * (fr * uMore.z) + m.emi * (e2 + 0.1);
  c *= uGain.w; vec3 o = fxFin(c); a = clamp(a + fr * 0.6 * uMore.z, 0.0, 1.0);
  gl_FragColor = vec4(o, a) * (vOn * uMelt * uPart);
}
`);
  // the floor: lit in a pool, dark where something stands on it, and lost in the backdrop further out. aSh: open, sun, the pool's share
  const FFLOOR = `
varying vec3 vP, vV, vN, vBk; varying vec4 vCol, vBake; varying float vOn; uniform vec3 uEmi; uniform vec4 uMore;
FX_HEAD
void main() {
  vec3 V = normalize(vV); float e = 1.0 - clamp(V.y, 0.0, 1.0), k = vBake.z; vec3 R = vec3(-V.x, V.y, -V.z);
  vec3 c = vCol.rgb * (uKeyC * (max(uKey.y, 0.0) * vBake.y * uGain.x) + vec3(dot(uShR, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShG, vec4(0.0, 1.0, 0.0, 1.0)), dot(uShB, vec4(0.0, 1.0, 0.0, 1.0))) * (vBake.x * uGain.y));
  c += fxEnv(R, vCol.a) * ((0.04 + 0.5 * e * e * e * e * e) * vBake.x * uMore.x);
  FX_BODY
  c *= uGain.w;
  gl_FragColor = uAR > 0.5 ? vec4(0.0, 0.0, 0.0, 0.55 * (1.0 - vBake.x) * k * vOn) : vec4(fxFin(mix(vBk, c + vBk * (1.0 - k), k * vOn)), 1.0);
}
`;

  // each set's own light. The set's matrices are taken as the scene brings them up to date, so never a frame late
  const _pan = new THREE.Matrix4();
  function of(set) {
    if (set.fx) return set.fx;
    const f = set.fx = { uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(3, 0, 1, 0), uA: set.uA, uZoom: v1(0), uAlone: v1(1), uOther: v1(0), uMelt: v1(1), uDeep: v1(0), uPan: v1(new THREE.Matrix4()), uPanE: v3(0, 0, -1),   // (f.panel = true before its materials: a set all round you leaves the headset's text panel free, seen from where you sat)
      gain(key, fill = 1, shine = 1, exposure = 1) { f.uGain.value.set(key, fill, shine, exposure); return f; }, fog(near, per) { f.uFogK.value.x = near; f.uFogK.value.y = per; return f; } };
    const up = set.group.updateMatrixWorld;
    set.group.updateMatrixWorld = function (force) { up.call(this, force); f.uS.value.copy(this.matrixWorld); f.uSI.value.copy(this.matrixWorld).invert(); if (f.panel) { const g = typeof XR !== 'undefined' && XR.on && XR.panelGroup; if (!g || !g.visible) f.uPanE.value.z = -1; else { _pan.copy(g.matrixWorld).invert(); f.uPanE.value.copy(u.uSeat.value).applyMatrix4(_pan); f.uPan.value.multiplyMatrices(_pan, this.matrixWorld); } } };
    return f;
  }
  // a level of the way comes in, and a part of it, by melting over what is there (dive3's way): for as long its solids are drawn last, laid over by their share, and still
  // write their depth. The same program: only the card's state changes. o.part: { value: 0 to 1 }, a share of a part's own, times the set's (f.uMelt)
  const ONE = v1(1);
  function melts(m, f, part, soft, pre) {
    const whole = () => f.uMelt.value * part.value > .999, get = (k, g) => Object.defineProperty(m, k, { configurable: true, enumerable: true, get: g, set() {} });
    get('blending', () => (whole() ? THREE.NoBlending : THREE.CustomBlending)); get('transparent', () => !whole()); if (soft) get('alphaToCoverage', () => whole() || 1);   // (1, not false: three.js r187 keys a program by !!alphaToCoverage and sets the card by === true, so this is off on the card and yet no second program, 50 to 90 ms in the middle of a melt)
    m.blendEquation = THREE.AddEquation; m.blendSrc = pre ? THREE.OneFactor : THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    return m;
  }
  const mark = (t, name, by) => t.split(name).join(by || '');
  function shader(set, kind, vs, fs, o, own, def) {
    const f = of(set), U = Object.assign({}, u, { uS: f.uS, uSI: f.uSI, uGain: f.uGain, uFogK: f.uFogK, uAlone: f.uAlone, uOther: f.uOther, uMelt: f.uMelt, uDeep: f.uDeep, uZoom: f.uZoom, uPart: o.part || ONE, uA: set.uA }, own, o.uniforms);
    if (typeof K !== 'undefined' && K.U) U.uPx = K.U.uPx;
    vs = SHARED + VSHARED + mark(mark(mark(mark(vs, 'FX_HEAD', (o.vhead || '') + '\n' + (o.head || '')), 'FX_MOVE', o.move), 'FX_LAST', o.last), 'FX_GSIZE', o.grainOf || '1.0');
    fs = (o.half ? '#define FX_PIX\n' : '') + SHARED + LIGHT + 'FX_FULL\n' + mark(mark(fs, 'FX_HEAD', (o.head || '') + '\n' + (o.fhead || '')), 'FX_BODY', o.body);
    const m = new THREE.ShaderMaterial({ name: 'fx-' + kind, defines: Object.assign({}, def, o.half ? { FX_HALF: 1 } : null, o.defines), uniforms: U, vertexShader: vs, fragmentShader: fs });
    m.toneMapped = false; set.mats.push(m);
    return m;
  }
  function meshDefs(o, set) {
    const g = o.geo, A = g ? g.attributes : {}, d = {};
    if (A.aN) d.FX_PACK = 1; else { if (A.color) d.FX_VCOL = 1; if (A.aMat) d.FX_VMAT = 1; }
    if (A.iPos) d.FX_COPY = 1;
    if (A.aUv && (o.map || o.uv)) d.FX_UV = 1;
    if (o.map) d.FX_MAP = 1;
    if (o.side === THREE.DoubleSide) d.FX_BOTH = 1; if (o.keep) d.FX_KEEP = 1;   // (keep: a sheet's normals are as given, whichever side one sees)
    if (o.coat) d.FX_COAT = 1;
    if (o.thin) d.FX_THIN = 1;
    if (o.grain) d.FX_GRAIN = 1; if (o.earth) d.FX_EARTH = 1;
    if (o.near) d.FX_NEAR = 1; if (o.gone) d.FX_LEAVE = 1; if (o.hole) d.FX_HOLE = 1; if (set.fx && set.fx.panel && !o.free) d.FX_PANEL = 1; if (o.near || o.gone || o.hole || o.soft || d.FX_PANEL) d.FX_SOFT = 1; if (o.flat) d.FX_FLAT = 1; if (o.quick) d.FX_QUICK = 1;
    return d;
  }
  // o: geo; col (colour over the model's own), rough, metal (plain geometries without aMat), coat 0 to 1, thin (light through),
  // wrap (how far light reaches round, soft things), emi (own light, linear), map (a texture on aUv, square-root colours),
  // grain: { tile, scale (tiles a unit), bump, col, rough }, earth: { tile, bump, min, max } (crumbs in crumbs, following the zoom), side, head (for both programs; vhead, fhead: for one), move, last, body, fhead, uniforms, defines
  // part: { value } its own share (see melts). Cuts with a clean edge, a share of the pixel's samples (each stops the card from sorting by depth first: only where needed):
  // near: nothing of it nearer than so many view units to your seat; gone: { value: Vector4 } nothing outside this ball (centre and radius in the set's frame, view units);
  // f.uDeep 1, and flat: true (no pixel ever left out: hidden ones cost nothing): in a headset the haze sinks things into the dark instead of thinning them out. What thins out
  // by the samples' share looks different in the sharp middle of the eye's picture and outside it (a box showed), and is shaded even where hidden (hairs 15 deep: 13 ms a frame on a Quest 3)
  // free: true, in a set with a panel (f.panel): never before the panel, so nothing of it is cut and what is hidden costs nothing
  // hole: { value: Vector4 } nothing inside this ball; soft: true, a cut of its own: fxCov *= fxEdge(x) in its body, x > 0 where it stays
  // quick: true, its body lights it itself (m.col is what one sees, linear): for what lies in many layers
  function meshOwn(o, set) {
    const g = o.geo, b = (g && g.userData.box) || [[0, 0, 0], [1, 1, 1]], gr = o.grain || {}, c = o.col === undefined ? [1, 1, 1] : lin(o.col), e = o.emi || [0, 0, 0];
    const U = { uCol: v3(...c), uRM: v1(new THREE.Vector2(o.rough === undefined ? .5 : o.rough, o.metal || 0)), uEmi: v3(...e), uMore: v4(o.coat || 0, o.thin || 0, o.wrap || 0, 0), uBox0: v3(...b[0]), uBox1: v3(...b[1]) };
    if (o.map) U.uMap = v1(o.map);
    if (o.near) U.uNearK = v1(new THREE.Vector2(o.near, 0)); if (o.gone) U.uGone = o.gone; if (o.hole) U.uHole = o.hole; if (set.fx && set.fx.panel) { U.uPan = set.fx.uPan; U.uPanE = set.fx.uPanE; }
    if (o.earth) { const q = o.earth === true ? {} : o.earth; U.uEarth = v4(q.tile || 0, q.bump === undefined ? .5 : q.bump, q.min === undefined ? -99 : q.min, q.max === undefined ? 99 : q.max); }
    if (o.grain) { U.uGrainK = v4(gr.scale || 3, gr.bump === undefined ? .5 : gr.bump, 0, gr.tile || 0); U.uGrainC = v4(gr.col || 0, gr.rough || 0, 0, 0); }
    return U;
  }
  function solid(set, o = {}) {
    if (o.half === undefined && !o.body && !o.fhead) o = Object.assign({}, o, { half: true });   // (nothing of its own in the pixel: safe)
    const m = shader(set, 'solid', VMESH, FMESH, o, meshOwn(o, set), meshDefs(o, set));
    m.side = o.side === undefined ? THREE.FrontSide : o.side;
    return melts(m, of(set), o.part || ONE, o.near || o.gone || o.hole || o.soft || set.fx.panel, true);
  }
  function glass(set, o = {}) {
    const U = meshOwn(o, set); U.uMore.value.set(o.cover === undefined ? .04 : o.cover, o.edge === undefined ? .35 : o.edge, o.shine === undefined ? 1 : o.shine, 0);
    const m = shader(set, 'glass', VMESH, FGLASS, o, U, Object.assign(meshDefs(o, set), { FX_BOTH: 1 }));
    m.side = o.side === undefined ? THREE.FrontSide : o.side;
    return over(m);
  }
  // laid over what is there: its own light, less what it covers (premultiplied)
  function over(m) { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; }
  // light added on. Straight to the screen it is laid on so that it never burns out (1 - (1 - a)(1 - b)); under the lens it adds up in linear light
  function add(m) {
    m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    Object.defineProperty(m, 'blendDst', { configurable: true, enumerable: true, get: () => (u.uFin.value > .5 ? THREE.OneMinusSrcColorFactor : THREE.OneFactor), set() {} });
    return m;
  }
  // o: r (its radius), y, col, rough, gloss, shade(x, z) -> [open, sun], pool(x, z) -> its share of light, 0 to 1 (else a soft disc)
  /*cut*/ function floor(set, o = {}) {
    const R = o.r || 2.2, nr = o.rings || 40, ns = o.sectors || 72, P = [], S = [], I = [], sh = o.shade || (() => [1, 1]), po = o.pool || ((x, z) => { const q = Math.min(1, Math.hypot(x, z) / R), k = 1 - q * q; return k * k * k; });
    for (let i = 0; i <= nr; i++) for (let j = 0; j < ns; j++) { const r = R * Math.pow(i / nr, 1.35), a = j / ns * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a), s = sh(x, z); P.push(x, 0, z); S.push(Math.max(0, s[0]) * 255, Math.max(0, s[1]) * 255, Math.max(0, po(x, z)) * 255, 0); if (i < nr) { const b = i * ns + j, c = i * ns + (j + 1) % ns; I.push(b, c, b + ns, c, c + ns, b + ns); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((e, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('aSh', new THREE.BufferAttribute(new Uint8Array(S), 4, true)); g.setIndex(I);
    const U = meshOwn(Object.assign({ rough: .45 }, o)); U.uMore.value.set(o.gloss === undefined ? 1 : o.gloss, 0, 0, 0);
    const m = shader(set, 'floor', VMESH.replace('FX_LAST', 'vBake = aSh; FX_LAST'), FFLOOR, Object.assign({}, o, { head: 'FX_VONLY\n' + (o.head || '') }), U, {});
    m.vertexShader = m.vertexShader.replace('FX_VONLY', 'attribute vec4 aSh;'); m.fragmentShader = m.fragmentShader.replace('FX_VONLY', '');
    over(m); Object.defineProperty(m, 'transparent', { configurable: true, get: () => u.uAR.value > .5, set() {} }); Object.defineProperty(m, 'depthWrite', { configurable: true, get: () => u.uAR.value < .5, set() {} });
    const e = new THREE.Mesh(g, m); e.position.y = o.y || 0; e.frustumCulled = false; e.renderOrder = 40;
    return e;
  }

  // =============================================================== many small things ==
  const quad = (() => { const a = [], ix = [0, 1, 2, 2, 1, 3]; for (const y of [-1, 1]) for (const x of [-1, 1]) a.push(x, y, 0); return { a, ix }; })();
  function instanced(n, corners, index, attrs, own = {}) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); g.setIndex(index); g.instanceCount = n;
    for (const [k, w, byte] of attrs) { const a = new THREE.InstancedBufferAttribute(own[k] || (byte ? new Uint8Array(n * w) : new Float32Array(n * w)), w, !!byte); g.setAttribute(k, a); }
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }
  const holder = (g, m, order) => { const e = new THREE.Mesh(g, m); e.frustumCulled = false; if (order) e.renderOrder = order; const A = g.attributes; e.at = {}; for (const k in A) if (k !== 'position') e.at[k] = A[k].array; e.sent = () => { for (const k in A) if (k !== 'position') A[k].needsUpdate = true; return e; }; return e; };
  // round beads, two triangles each, lit as solids are. at.iPos: place and radius; at.iCol (bytes): square-root colour, and how much of
  // it is the bead's own light; at.iAux (bytes): shade, then three free numbers. o: rough, metal, coat, minPx, move (may change P, r,
  // col, lit, shade, on), body, deep (its true depth: for balls that meet, dear), adds (as its set comes and goes before another, a bead is light laid
  // over what is there, not a solid turned down into the backdrop's colour: that stands as a dark spot before people or machines). A bead under about four pixels is lit at its corners
  // (FX_FAR, a second draw of the same beads), the others in every pixel: on a Quest 3 13,460 small ones cost 0.8 ms so, 2.3 ms else
  const VBEAD = `
attribute vec4 iPos, iCol, iAux; varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
  vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, lit = iCol.a, shade = iAux.x, on = 1.0;
  FX_MOVE
  mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
  vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
  vec4 c0 = fxClip(P); float px = fxWide(c0), least = uBead.x * px, big = max(r, least); vPxr = big / px;
  float grow = min(1.0 / sqrt(max(1.0 - big * big / (d * d), 0.05)), 2.0) * (1.0 + 0.6 / vPxr);
  vQ = position.xy * grow; vN = X * vQ.x + Y * vQ.y; vF = F; vP = P + vN * big; vV = eye - vP; vCol = vec4(col, lit); vSh = shade;
  float thinned = (r * r) / (big * big);
  vBk = fxBack(normalize(mat3(uS) * -E)); vOn = uA * mix(1.0, fxFog(d), uFogK.z) * mix(thinned, 1.0, 0.35 * lit);
  FX_LAST
  vec4 c1 = fxClip(vP), c2 = fxClip(P + F * min(r, 0.5 * d)); c1.z = c2.z / c2.w * c1.w;   // (its depth is its front's: a thread's end goes in)
#ifdef FX_SPLIT
  { bool far = vPxr < 4.0;
#ifdef FX_FAR
    if (!far) on = 0.0;
#else
    if (far) on = 0.0;
#endif
    vLit = vec3(0.0);
    if (on > 0.5 && vPxr < 9.0) { Mat m; vec2 h = position.xy * 0.78; m.n = normalize(X * h.x + Y * h.y + F * 0.72); m.col = col; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = shade; m.sun = shade; m.thin = uBead2.x; m.wrap = uBead2.y; m.emi = col * (lit * 0.82 * uBead2.z); vLit = fxLight(m, F); } }
#endif
  gl_Position = on > 0.5 && r > 0.0 ? c1 : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FFAR = `
varying vec3 vP, vV, vN, vF, vBk, vLit; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
void main() {
  float a = clamp((1.0 - length(vQ)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
  #ifdef FX_ADDS
  if (uAR < 0.5) { if (dot(vLit, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(vLit * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
  a *= uMelt * uPart; gl_FragColor = uAR > 0.5 ? vec4(fxFin(vLit), vOn * a) : vec4(fxFin(mix(vBk, vLit, vOn)), a);
}
`;
  const FBEAD = `
varying vec3 vP, vV, vN, vF, vBk; varying vec4 vCol; varying vec2 vQ; varying float vOn, vPxr, vSh; uniform vec4 uBead, uBead2;
#ifdef FX_SPLIT
varying vec3 vLit;
#endif
FX_HEAD
void main() {
  float q = dot(vQ, vQ), a = clamp((1.0 - sqrt(q)) * vPxr + 0.5, 0.0, 1.0); if (a < 0.02) discard;
  float z = sqrt(max(1.0 - q, 0.0)); vec3 N = normalize(vN + vF * (z + 0.02)), V = normalize(vV); Mat m;
  m.col = vCol.rgb; m.rough = uBead.y; m.metal = uBead.z; m.coat = uBead.w; m.open = vSh; m.sun = vSh; m.thin = uBead2.x; m.wrap = uBead2.y; m.n = N;
  m.emi = vCol.rgb * (vCol.a * (0.35 + 0.65 * z) * uBead2.z);
  FX_BODY
  vec3 c = fxLight(m, V);
#ifdef FX_SPLIT
  c = mix(vLit, c, smoothstep(4.0, 9.0, vPxr));   // (never a step from the one light to the other)
#endif
#ifdef FX_ADDS
  if (uAR < 0.5) { if (dot(c, vec3(vOn)) < 0.5 * (1.0 - uAlone)) discard; gl_FragColor = vec4(fxFin(c * vOn + vBk * ((1.0 - vOn) * uAlone)), a); return; }
#endif
  a *= uMelt * uPart; gl_FragColor = uAR > 0.5 ? vec4(fxFin(c), vOn * a) : vec4(fxFin(mix(vBk, c, vOn)), a);   // (the edge is the samples' share: taken off the colour as well it would leave a dark ring)
#ifdef FX_DEEP
  gl_FragDepth = gl_FragCoord.z;
#endif
}
`;
  // (a bead too dim to be seen before another set is left out: its depth alone would cut a sharp hole into the lens's blur)
  // over what is there: all of it covered while the set is alone (no blending at all then), none of it while another set is on show
  function lay(m, f) {
    m.blendEquation = THREE.AddEquation; m.blendSrc = m.blendSrcAlpha = THREE.OneFactor; m.blendDst = m.blendDstAlpha = THREE.OneMinusConstantAlphaFactor; m.blendColor = new THREE.Color(0, 0, 0);
    Object.defineProperty(m, 'blending', { configurable: true, enumerable: true, get: () => (u.uAR.value > .5 || f.uAlone.value > .999 ? THREE.NoBlending : THREE.CustomBlending), set() {} });
    Object.defineProperty(m, 'transparent', { configurable: true, enumerable: true, get: () => u.uAR.value < .5 && f.uAlone.value <= .999, set() {} });   // (drawn then after the other set's sky too: before it they would keep it off, dark specks)
    Object.defineProperty(m, 'blendAlpha', { configurable: true, enumerable: true, get: () => f.uAlone.value, set() {} });
  }
  function beads(set, n, o = {}) {
    const g = instanced(n, quad.a, quad.ix, [['iPos', 4], ['iCol', 4, 1], ['iAux', 4, 1]]); g.attributes.iAux.array.fill(255);
    const d = {}; if (o.coat) d.FX_COAT = 1; if (o.thin) d.FX_THIN = 1;
    const split = !o.body && !o.deep && o.split !== false; if (split) d.FX_SPLIT = 1; if (o.adds) d.FX_ADDS = 1;
    const own = { uBead: v4(o.minPx === undefined ? .8 : o.minPx, o.rough === undefined ? .35 : o.rough, o.metal || 0, o.coat || 0), uBead2: v4(o.thin || 0, o.wrap || .15, o.glow === undefined ? 1.6 : o.glow, 0) };
    const m = shader(set, 'beads', split ? LIGHT + VBEAD : VBEAD, FBEAD, o, own, d); if (!o.adds) melts(m, of(set), o.part || ONE, true); else { m.blending = THREE.NoBlending; m.alphaToCoverage = true; }
    const e = holder(g, m, o.adds ? Math.max(59, o.order || 0) : o.order); if (o.adds) lay(m, of(set)); if (!split) return e;   // (59: after the backdrop, which it is laid over, and every sky; before the threads)
    const f = shader(set, 'beads-far', LIGHT + VBEAD, FFAR, o, own, Object.assign({ FX_FAR: 1 }, d)); f.uniforms = m.uniforms; if (o.adds) { f.blending = THREE.NoBlending; f.alphaToCoverage = true; lay(f, of(set)); } else melts(f, of(set), o.part || ONE, true);
    const w = new THREE.Mesh(g, f); w.frustumCulled = false; w.renderOrder = e.renderOrder; w.name = 'far'; e.add(w); return e;
  }
  // threads of light. A link is one straight piece: at.iA, at.iB: its ends, each with its half width; at.iCol (bytes): square-root
  // colour and light; at.iAux (bytes): where along the whole thread this piece begins and ends (of 255), a chance number, a free one.
  // o: minPx (half width, never under), maxPx (never over: 5; near the eye wide threads cost most), light, pulse: [turns a second, pulses a thread, how short, how bright], reveal (uniform uGrow: 0
  // to 1 along each thread), move (may change A, B, w, col, light, s), hot (a white core, 0 to 1), order
  const VLINK = `
attribute vec4 iA, iB, iCol, iAux; varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse; uniform float uGrow;
#ifdef FX_BENT
attribute vec3 iTa, iTb;
#endif
FX_HEAD
void main() {
  vec3 A = iA.xyz, B = iB.xyz, col = iCol.rgb * iCol.rgb; float k = position.x * 0.5 + 0.5, light = iCol.a * uLine.y; vec2 w2 = vec2(iA.w, iB.w), s2 = iAux.xy;
#ifdef FX_BENT
  vec3 Ta = iTa, Tb = iTb;
#else
  vec3 Ta = B - A, Tb = Ta;
#endif
  FX_MOVE
  { float sA = s2.x, sB = max(s2.y, s2.x + 1e-4), e = clamp((uGrow * 1.0001 - sA) / (sB - sA), 0.0, 1.0); if (uGrow < 1.0) { B = mix(A, B, e); s2.y = mix(sA, sB, e); if (e <= 0.0) light = 0.0; } }
  mat4 W = uSI * modelMatrix; float s = mix(s2.x, s2.y, k), w = mix(w2.x, w2.y, k) * length(W[0].xyz);
  vec3 P = (W * vec4(mix(A, B, k), 1.0)).xyz, T = mat3(W) * mix(Ta, Tb, k), eye = fxEye(), E = eye - P; float d = length(E);
  float px = fxWide(fxClip(P)), wide = max(min(w, uLine.w * px), uLine.x * px); vec3 side = cross(E, T); side /= max(length(side), 1e-6);
  light *= min(w / wide, 1.0) * uA * uMelt * uPart * mix(1.0, fxFog(d), uFogK.z);
  P += side * (wide * position.y);
  vX = vec3(position.y, s, iAux.z); vC = col * light * uGain.w;
  FX_LAST
  gl_Position = light > 1e-4 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FLINK = `
varying vec3 vC; varying vec3 vX; uniform vec4 uLine, uPulse;
FX_HEAD
void main() {
  float x = max(1.0 - vX.x * vX.x, 0.0), g = x * x; vec3 c = vC;
#ifdef FX_CORE
  if (x < 0.55 || dot(c, vec3(1.0)) < 0.02 + 0.8 * (1.0 - uAlone)) discard;   // (before another set only what burns brightly keeps the lens's focus: a dim thread's depth would cut a sharp dark line into the blur behind it)
#endif
#ifdef FX_PULSE
  { float p = fract(vX.y * uPulse.y - uT * uPulse.x + vX.z) - 0.5; c *= 1.0 + uPulse.w * exp2(-p * p * uPulse.z); }
#endif
  FX_BODY
  c = c * g + vec3(dot(c, vec3(0.3, 0.5, 0.2))) * (uLine.z * g * g * g * x);
  vec3 o = fxFin(c); float m = max(o.r, max(o.g, o.b));
  if (uAR > 0.5) { float k = min(1.9 * m, 0.92); gl_FragColor = vec4(o / max(m, 1e-4) * mix(0.40, 0.88, m * m) * k, k); return; }   // (light cannot be seen before a bright wall: in a room a thread is a dyed one, deep in colour, bright only where it burns)
  gl_FragColor = vec4(o, 0.0);
}
`;
  function line(set, g, o, d) {
    const p = o.pulse || [0, 1, 200, 0]; if (o.pulse) d.FX_PULSE = 1;
    const m = add(shader(set, 'threads', VLINK, FLINK, o, { uLine: v4(o.minPx === undefined ? .8 : o.minPx, o.light === undefined ? 1 : o.light, o.hot || 0, o.maxPx || 5), uPulse: v4(...p), uGrow: v1(1) }, d));
    const e = holder(g, m, o.order === undefined ? 60 : o.order);
    if (o.depth === false) return e;
    // (light leaves no depth, so the page's lens would blur a thread as the wall behind it: under the lens its middle is drawn once more, depth alone)
    const q = new THREE.ShaderMaterial({ name: 'fx-threads-depth', defines: Object.assign({ FX_CORE: 1 }, m.defines), uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, transparent: true, depthWrite: true, colorWrite: false, toneMapped: false }); set.mats.push(q);
    const w = new THREE.Mesh(g, q); w.frustumCulled = false; w.renderOrder = 900; Object.defineProperty(w, 'visible', { configurable: true, get: () => u.uFin.value < .5, set() {} }); e.add(w);
    return e;
  }
  // (o.own: { iA, iB, iCol, iAux }, the numbers themselves where a set has made them already: taken as they are, not copied)
  const links = (set, n, o = {}) => { const e = line(set, instanced(n, quad.a, quad.ix, [['iA', 4], ['iB', 4], ['iCol', 4, 1], ['iAux', 4, 1]], o.own), o, {}); const x = e.at.iAux; if (!o.own || !o.own.iAux) for (let i = 0; i < n; i++) x[4 * i + 1] = 255; return e; };
  // curves: [{ pts: [[x, y, z], ...], w (half width) or [w0, w1], col: '#hex' or [r, g, b] linear, light: 0 to 1, seed }]: bent threads. A number: so many pieces, for a set to write itself
  /*cut*/ function threads(set, curves, o = {}) {
    let n = 0; if (typeof curves === 'number') { n = curves; curves = []; } for (const c of curves) n += c.pts.length - 1;
    const g = instanced(n, quad.a, quad.ix, [['iA', 4], ['iB', 4], ['iCol', 4, 1], ['iAux', 4, 1], ['iTa', 3], ['iTb', 3]]), A = g.attributes, q = v => Math.max(0, Math.min(255, Math.round(255 * v)));
    let i = 0; const r = (() => { let s = 7; return () => { s = Math.imul(s, 48271) % 2147483647; return (s & 0xffff) / 65536; }; })();
    for (const c of curves) {
      const P = c.pts, m = P.length, L = [0], wa = Array.isArray(c.w) ? c.w[0] : c.w, wb = Array.isArray(c.w) ? c.w[1] : c.w, col = (Array.isArray(c.col) ? c.col : lin(c.col)).map(Math.sqrt), seed = c.seed === undefined ? r() : c.seed;
      for (let k = 1; k < m; k++) L.push(L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1], P[k][2] - P[k - 1][2]));
      const T = k => { const a = P[Math.max(0, k - 1)], b = P[Math.min(m - 1, k + 1)]; return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); }, all = L[m - 1] || 1;
      let t0 = T(0);
      for (let k = 0; k < m - 1; k++, i++) {
        const t1 = T(k + 1), s0 = L[k] / all, s1 = L[k + 1] / all;
        A.iA.array.set([...P[k], wa + (wb - wa) * s0], 4 * i); A.iB.array.set([...P[k + 1], wa + (wb - wa) * s1], 4 * i); A.iTa.array.set(t0, 3 * i); A.iTb.array.set(t1, 3 * i);
        A.iCol.array.set([q(col[0]), q(col[1]), q(col[2]), q(c.light === undefined ? 1 : c.light)], 4 * i); A.iAux.array.set([q(s0), q(s1), q(seed), q(c.free || 0)], 4 * i); t0 = t1;
      }
    }
    return line(set, g, o, { FX_BENT: 1 });
  }
  // soft lights: at.iPos: place and radius; at.iCol (bytes): square-root colour and light. o: light, fall (how fast it falls off), move
  const VGLOW = `
attribute vec4 iPos, iCol; varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() {
  vec3 P = iPos.xyz, col = iCol.rgb * iCol.rgb; float r = iPos.w, light = iCol.a * uLine.x;
  FX_MOVE
  mat4 W = uSI * modelMatrix; r *= length(W[0].xyz); P = (W * vec4(P, 1.0)).xyz;
  vec3 eye = fxEye(), E = eye - P; float d = length(E); vec3 F = E / max(d, 1e-4), X = normalize(cross(vec3(0.0, 1.0, 0.0), F) + vec3(1e-5, 0.0, 0.0)), Y = cross(F, X);
  float big = max(r, 1.2 * fxWide(fxClip(P))); vQ = position.xy; vC = col * (light * (r * r) / (big * big) * uA * uMelt * uPart * mix(1.0, fxFog(d), uFogK.z) * uGain.w);
  P += (X * vQ.x + Y * vQ.y) * big;
  gl_Position = light > 1e-4 && r > 0.0 ? fxClip(P) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
  const FGLOW = `
varying vec3 vC; varying vec2 vQ; uniform vec4 uLine;
FX_HEAD
void main() { float q = dot(vQ, vQ), e = max(1.0 - q, 0.0); vec3 c = vC * (e * e * (0.12 + exp2(-q * uLine.y)));
  FX_BODY
  vec3 o = fxFin(c); gl_FragColor = vec4(o, uAR * 0.5 * max(o.r, max(o.g, o.b))); }
`;
  function glow(set, n, o = {}) {
    const g = instanced(n, quad.a, quad.ix, [['iPos', 4], ['iCol', 4, 1]]);
    return holder(g, add(shader(set, 'glow', VGLOW, FGLOW, o, { uLine: v4(o.light === undefined ? 1 : o.light, o.fall === undefined ? 14 : o.fall, 0, 0) }, {})), o.order === undefined ? 62 : o.order);
  }
  // copies of a model placed by hand: at.iPos, at.iQuat, at.iTint on the returned geometry's arrays
  function inst(geometry, n) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geometry.index; for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]); g.userData = geometry.userData; g.instanceCount = n;
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(4 * n), 4)); const q = new Float32Array(4 * n); for (let i = 3; i < 4 * n; i += 4) q[i] = 1;
    g.setAttribute('iQuat', new THREE.InstancedBufferAttribute(q, 4)); g.setAttribute('iTint', new THREE.InstancedBufferAttribute(new Uint8Array(4 * n).fill(255), 4, true));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }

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
  const meltOf = s => (s.fx ? s.fx.uMelt.value : 1);
  function mix(sets) {
    let sum = 0; W.fill(0); u.uJoin.value = 0;
    for (const k in sets) { const f = sets[k].fx; if (f) { f.uOther.value = 0; f.uAlone.value = 1; } }   // (the scales of one world: none is alone, none stands before another)
    for (const k in sets) { const s = sets[k]; if (!s.mood) continue; const a = (s.group.visible ? s.uA.value * meltOf(s) : 0) * (s.moodK === undefined ? 1 : s.moodK); if (a <= .003) continue; const r = moodOf(s.mood); sum += a; for (let i = 0; i < NM; i++) W[i] += a * r[i]; }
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
  // a cap of haze in a headset, behind all there is of a set that sinks into the dark (f.uDeep 1): the last of the solids, at the far end of the depth, so it costs only where nothing stands
  function cap(k = 1) {   // (k: brighter, where the haze lies thick on what it closes)
    return new THREE.ShaderMaterial({ name: 'fx-cap', uniforms: Object.assign({}, u, { uA: v1(1), uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(0, 0, 0, 0), uAlone: v1(1), uOther: v1(0) }), side: THREE.BackSide, depthWrite: false, toneMapped: false, blending: THREE.NoBlending,
      vertexShader: SHARED + 'varying vec3 vC; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vC = fxFin(' + (0.4 * k).toFixed(3) + ' * fxBack(normalize(w.xyz - cameraPosition))); vec4 c = projectionMatrix * viewMatrix * w; c.z = c.w * 0.999999; gl_Position = c; }',
      fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }' });
  }
  let stageMesh = null;
  function stage(scene) {
    const U = Object.assign({}, u, { uA: v1(1), uS: v1(new THREE.Matrix4()), uSI: v1(new THREE.Matrix4()), uGain: v4(1, 1, 1, 1), uFogK: v4(0, 0, 0, 0), uAlone: v1(1), uOther: v1(0), uSky: typeof SKY !== 'undefined' ? SKY.uSky : v4(0, 0, 0, 0) });
    const m = new THREE.ShaderMaterial({ name: 'fx-back', uniforms: U, side: THREE.BackSide, depthWrite: false, toneMapped: false, blending: THREE.NoBlending,
      vertexShader: SHARED + 'varying vec3 vD; void main() { vD = position; vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); c.z = c.w * 0.999999; gl_Position = uAR > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : c; }',
      fragmentShader: SHARED + 'uniform highp sampler2DArray uGrain; uniform vec4 uSky; varying vec3 vD;\n' + (typeof SKY !== 'undefined' ? SKY.shader : 'vec3 skyOver(vec3 c, vec3 d) { return c; }') + '\nvoid main() { vec3 d = normalize(vD), c = fxFin(skyOver(fxBack(d), uW * d)); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(c + (n - 0.5) / 255.0 * uFin, 1.0); }' });
    const g = new THREE.IcosahedronGeometry(1, 3);
    stageMesh = new THREE.Mesh(g, m); stageMesh.frustumCulled = false; stageMesh.renderOrder = 50; stageMesh.name = 'fx-back'; scene.add(stageMesh);
    return stageMesh;
  }

  // ============================================================ the grain ==
  // small tiles that repeat, drawn at the load: slope (RG), height (B), gloss (A), about 0.5. 0 crumbs of earth, lumps on lumps (fxEarth), 1 brushed metal and leaf (long lines), 2 pores
  // and stone, 3 wet tissue, 4 membrane, 5 protein, 6 weave, 7 paper
  const N = 256, sat = x => (x < 0 ? 0 : x > 1 ? 1 : x), soft = x => { x = sat(x); return x * x * (3 - 2 * x); };
  const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 1911520717); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
  function vn(x, y, px, py, s) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), i0 = (i % px + px) % px, j0 = (j % py + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py;
    const q = hash(i0, j0, s), r = hash(i1, j0, s), t = hash(i0, j1, s), w = hash(i1, j1, s);
    return q + (r - q) * f + (t - q) * g + (q - r - t + w) * f * g;
  }
  const NR = [0, 0, 0];
  function near(x, y, p, s, jit) {
    const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const ci = ((i + di) % p + p) % p, cj = ((j + dj) % p + p) % p, px = i + di + .5 + jit * (hash(ci, cj, s) - .5) - x, py = j + dj + .5 + jit * (hash(ci, cj, s + 7) - .5) - y, q = px * px + py * py; if (q < a) { b = a; a = q; id = hash(ci, cj, s + 13); } else if (q < b) b = q; }
    NR[0] = Math.sqrt(a); NR[1] = Math.sqrt(b); NR[2] = id;
  }
  const fbm = (x, y, p, s, n) => { let v = 0, a = .5, k = 0; for (let i = 0; i < n; i++) { v += a * vn(x * p, y * p, p, p, s + i * 31); k += a; a *= .5; p *= 2; } return v / k; };
  let gloss = 0;
  const TILES = [
    (x, y) => { const wx = x + .07 * fbm(x, y, 6, 71, 3), wy = y + .07 * fbm(x, y, 6, 72, 3), dome = q => (q < 1 ? Math.sqrt(1 - q * q) : 0); near(wx * 6, wy * 6, 6, 3, .95); const a = dome(NR[0] / .74) * (.35 + .65 * NR[2]); near(wx * 15, wy * 15, 15, 5, .95); const b = dome(NR[0] / .70) * (.30 + .70 * NR[2]); near(x * 34, y * 34, 34, 9, .95); const c = dome(NR[0] / .66) * NR[2]; gloss = .12 * (.4 - a); return Math.max(.62 * a + .22 * b, .50 * b) + .10 * c + .34 * fbm(x, y, 9, 41, 4); },
    (x, y) => { const v = .6 * vn(x * 5, y * 128, 5, 128, 5) + .3 * vn(x * 9, y * 64, 9, 64, 6) + .25 * vn(x * 3, y * 32, 3, 32, 7); gloss = .5 * (v - .55); return v; },
    (x, y) => { near(x * 11, y * 11, 11, 23, .95); const pit = NR[2] > .55 ? 1 - soft(NR[0] / (.12 + .16 * NR[2])) : 0; gloss = .3 * pit; return .8 * fbm(x, y, 7, 41, 5) - .5 * pit; },
    (x, y) => { near((x + .05 * fbm(x, y, 8, 71, 1)) * 8, y * 8, 8, 73, .9); const g = 1 - NR[0] * NR[0] * 1.3; gloss = .22 * (fbm(x, y, 5, 79, 2) - .5) - .1 * g; return .6 * soft(g) + .5 * fbm(x, y, 6, 83, 3); },
    (x, y) => { const m = fbm(x, y, 5, 91, 2); near(x * 30, y * 30, 30, 97, .8); const b = NR[2] > .3 ? soft(1 - NR[0] / .52) : 0; gloss = -.12 * b; return .9 * m + .28 * b * (.6 + .6 * NR[2]); },
    (x, y) => { near(x * 13, y * 13, 13, 101, .85); const r = .5 + .2 * NR[2], k = NR[0] / r, a = k < 1 ? Math.sqrt(1 - k * k) * r : 0; near(x * 24, y * 24, 24, 107, .9); const l = NR[0] / .5, c = l < 1 ? Math.sqrt(1 - l * l) * .27 : 0; gloss = a > c + .12 ? -.1 : .15; return Math.max(a, c + .12); },
    (x, y) => { const X = x * 32, Y = y * 32, i = Math.floor(X), j = Math.floor(Y), a = X - i - .5, b = Y - j - .5, P = Math.PI, w = .5 * Math.cos(P * a) + .3 * Math.cos(P * (b + i + j)), f = .5 * Math.cos(P * b) - .3 * Math.cos(P * (a + i + j)); gloss = .1; return Math.max(w, f) + .15 * vn(x * 128, y * 128, 128, 128, 9); },
    (x, y) => { let v = 0; for (let i = 0; i < 3; i++) { const p = [14, 23, 41][i]; v += Math.abs(2 * vn((x + .3 * vn(x * 4, y * 4, 4, 4, i)) * p, y * p, p, p, 60 + i) - 1) * [.5, .35, .25][i]; } gloss = .1 * v; return .7 * v + .4 * fbm(x, y, 16, 77, 3); },
  ];
  function* grains() {
    const out = new Uint8Array(N * N * 4 * TILES.length), h = new Float32Array(N * N), gl = new Float32Array(N * N);
    for (let k = 0; k < TILES.length; k++) {
      for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) { h[y * N + x] = TILES[k](x / N, y / N); gl[y * N + x] = gloss; } if (y % 8 === 7) yield 0; }
      const at = (x, y) => h[(y & 255) * N + (x & 255)]; let sum = 0, lo = 1e9, hi = -1e9, av = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(x + 1, y) - at(x - 1, y), b = at(x, y + 1) - at(x, y - 1), v = h[y * N + x]; sum += a * a + b * b; av += v; if (v < lo) lo = v; if (v > hi) hi = v; }
      yield 0;
      const s = .30 / Math.sqrt(sum / (2 * N * N)), mean = av / (N * N), r = .5 / Math.max(hi - mean, mean - lo), b8 = v => Math.max(0, Math.min(255, Math.round(255 * v)));
      for (let y = 0, i = k * N * N * 4; y < N; y++) { for (let x = 0; x < N; x++, i += 4) { out[i] = b8(.5 + .5 * s * (at(x + 1, y) - at(x - 1, y))); out[i + 1] = b8(.5 + .5 * s * (at(x, y + 1) - at(x, y - 1))); out[i + 2] = b8(.5 + r * (h[y * N + x] - mean)); out[i + 3] = b8(.5 + gl[y * N + x]); } if (y % 64 === 63) yield 0; }
    }
    const t = new THREE.DataArrayTexture(out, N, N, TILES.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.name = 'fx grain';
    return t;
  }
  let job = null;
  // (a call works about so many ms; true when the picture is made)
  function prep(ms = 8) {
    if (u.uGrain.value) return true;
    const t0 = performance.now();
    while (performance.now() - t0 < ms) {
      job = job || grains(); const r = job.next(); if (!r.done) continue;
      job = null; u.uGrain.value = r.value; return true;
    }
    return false;
  }
  // for pictures of a set by itself (src/look.mjs, the harness): the backdrop, the moods and the lens round every frame it draws
  function demo(GL, o = {}) {
    const r = GL.renderer, real = r.render.bind(r), eye = new THREE.Vector3(), at = new THREE.Vector3(...(o.at || [0, 0, 0])); let busy = false; stage(GL.scene);
    r.render = (s, c) => {
      if (busy || s !== GL.scene) return real(s, c);
      busy = true; const lens = o.lens && typeof LENS !== 'undefined' && LENS.can && !o.ar; if (lens) { LENS.auto = false; LENS.step = LENS.top = 3; LENS.at.copy(at); LENS.aperture = o.aperture || 0; }
      for (const k in GL.sets) if (GL.sets[k].look) GL.sets[k].look(GL.lastS || {});
      mix(GL.sets); eye.setFromMatrixPosition(c.matrixWorld); frame({ t: K.U.uTime.value, eye, at, linear: lens, ar: o.ar });
      if (!lens || !LENS.draw(r, s, c, K.U.uTime.value, .016)) { u.uFin.value = 1; if (o.ar) r.setClearColor(o.room || 0x9a958c, 1); real(s, c); }
      busy = false;
    };
  }
  // (for a vertex head) fromSeat(foot, H): how many view units lie between your seat and a thing that stands at foot, H high (both in the units of its own group): what is nearer than one is not drawn, or lies down
  const FROM = `
float fromSeat(vec3 foot, float H) { mat4 W = uSI * modelMatrix; vec3 r = fxSeat() - (W * vec4(foot, 1.0)).xyz, u = W[1].xyz; float k = length(u); u /= k; float h = dot(r, u); return length(vec2(length(r - u * h), max(0.0, h - H * k))); }
`;
  return { FROM, u, demo, lin, back, curve, uncurve, hex, of, solid, glass, floor, over, add, beads, links, threads, glow, inst, mix, frame, stage, cap, prep, moodSet, moodOf, TILES };
})();
if (typeof module !== 'undefined') module.exports = { FX };
