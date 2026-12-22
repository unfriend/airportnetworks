// D3, a stand-in for src/sets/look.js: the same names, arguments, uniforms and shader interface (the plan's section 4), so
// a set built on it needs no change when the real one comes. src/build.mjs takes this file only while that one is absent.
// Final here, word for word the plan's shared text: the output (d3Curve, d3Fin, d3FinO), the haze (d3Haze, d3Pull), the
// decoding (d3Oct, d3Tan, d3Place), the relief (d3Ride) and the cut (d3Slab, d3Tube, d3Ball, d3CapPre, d3CapPost).
// A stand-in: the light (one lamp and a fill by the normal, for every family alike), the mood (a few rows), D3.ops (the
// plan's totals a family, nothing counted), grain and noise (none). Pasted in a scope of its own: D3 is what comes out.
const V3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), V4 = (x = 0, y = 0, z = 0, w = 0) => ({ value: new THREE.Vector4(x, y, z, w) }), F = x => ({ value: x });
const M4 = () => ({ value: new THREE.Matrix4() });
const grey = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
const u = {
  uKey: V3(0, 1, 0), uKeyC: V3(2, 2, 2), uFillA: V3(.3, .3, .3), uFillB: V3(.1, .1, .1), uSky: V3(.2, .2, .3), uRim: V3(.1, .1, .15), uThruC: V3(1, .5, .4),
  uWrap: { value: new THREE.Vector2(.8, .2) }, uWrapA: V3(.74, .86, .91), uWrapB: V3(.26, .14, .09), uStrip: V4(0, .8, .6, .75), uExp: F(1), uLamps: F(1),
  uPlane: F(.4), uCut: F(.4), uLid: F(.4), uTide: F(.4), uZ: F(7.3), uT: F(0), uSeat: V3(0, 0, 3.5), uHaze: V4(0, 3.5, 100 / 3, 1), uClose: { value: new THREE.Vector2(26.6, 33.3) },
  uMed: V4(.01, .01, .02, 0), uFin: F(1), uFarD: F(50 / (50 - .05)), uGrain: { value: null }, uNoise: { value: grey(128, 128, 128, 128) }, uShare: F(0), uCI: M4(), uRootW: M4(),
};
const lin1 = c => (c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4));
const lin = hex => [1, 3, 5].map(i => lin1(parseInt(hex.slice(i, i + 2), 16) / 255));

// the mood, a few of the plan's rows: Z, key colour and strength, bearing, up, the medium, haze a unit, exposure
const ROWS = [
  [7.3, '#ffe9d0', 3.4, 276, 27, '#0b1020', 0, .85], [6.7, '#ffd9b0', 3.3, 286, 17, '#0e1428', 0, .88], [6.0, '#ffb27a', 3.0, 302, 14, '#1b2140', .01, .95],
  [4.6, '#ffb08a', 1.8, 305, 16, '#2c2c4c', .02, 1.1], [3.6, '#ffa76e', 2.2, 290, 20, '#6a5f78', .02, 1], [2.6, '#ffc784', 3, 270, 32, '#b5afae', .02, .8], [-.6, '#ffc784', 3, 270, 32, '#b5afae', .02, .8],
  [-1.2, '#ffd9b0', 2.8, 270, 36, '#3a1616', .05, .85], [-2.5, '#ffe2c4', 2.8, 300, 46, '#3b141c', .07, .85], [-4, '#ffe6cf', 2.7, 300, 46, '#3a1a28', .08, .85],
  [-5, '#ffe0b8', 2.7, 300, 46, '#22302e', .08, .85], [-6, '#ffe4c8', 2.8, 300, 46, '#2a2240', .07, .85], [-7.3, '#fff0d4', 3, 300, 46, '#1d1d3a', .05, .85], [-8.4, '#fff3dc', 3.2, 300, 46, '#161b34', .03, .85],
].map(r => ({ Z: r[0], key: lin(r[1]).map(c => c * r[2]), az: r[3], up: r[4], med: lin(r[5]), haze: r[6], exp: r[7] }));
// (where the haze closes, units off the focus: over the opened body, and from the cells inwards)
const CLOSE = [[7.3, 26.6, 33.3], [-.3, 26.6, 33.3], [-.7, 3.5, 5.5], [-1.05, 3.3, 4.9], [-1.2, 3.3, 4.9], [-1.5, 26.6, 33.3], [-3.9, 26.6, 33.3], [-4.2, 8, 14], [-8.4, 8, 14]];
const sm = x => x * x * (3 - 2 * x), D2R = Math.PI / 180;
const at = (R, Z, zOf) => { let i = 0; while (i < R.length - 2 && Z < zOf(R[i + 1])) i++; const a = zOf(R[i]), b = zOf(R[i + 1]); return [i, sm(Math.min(1, Math.max(0, (a - Z) / (a - b || 1))))]; };
const rowZ = r => r.Z, clZ = r => r[0], MO = { aperture: .5, focusHeight: 0, air: .5, keyDir: u.uKey.value };

function apply(Z, t, o) {
  const [i, f] = at(ROWS, Z, rowZ), a = ROWS[i], b = ROWS[i + 1], m = (x, y) => x + (y - x) * f, ex = m(a.exp, b.exp), e = o.eye, ar = !!(o.xr && o.ar);
  const view = sm(Math.min(1, Math.max(0, (-1.2 - Z) / 1.3))), az = (m(a.az, b.az) + (o.az || 0) * view) * D2R, up = m(a.up, b.up) * D2R;   // (from the liver in, the light holds to the view)
  u.uKey.value.set(Math.sin(az) * Math.cos(up), Math.sin(up), -Math.cos(az) * Math.cos(up));
  u.uKeyC.value.set(m(a.key[0], b.key[0]) * ex, m(a.key[1], b.key[1]) * ex, m(a.key[2], b.key[2]) * ex);
  u.uFillA.value.set(.34 * ex, .33 * ex, .38 * ex); u.uFillB.value.set(.10 * ex, .13 * ex, .20 * ex);
  u.uMed.value.set(m(a.med[0], b.med[0]) * ex, m(a.med[1], b.med[1]) * ex, m(a.med[2], b.med[2]) * ex, ar ? 1 : 0);
  const [j, g] = at(CLOSE, Z, clZ), c = CLOSE[j], d = CLOSE[j + 1];
  u.uClose.value.set(c[1] + (d[1] - c[1]) * g, c[2] + (d[2] - c[2]) * g);
  u.uHaze.value.set(m(a.haze, b.haze), Math.hypot(e[0], e[1], e[2]), 100 / 3, Math.min(1, Math.max(0, (Z - .95) / .35)));
  u.uSeat.value.set(e[0], e[1], e[2]);
  const s = PL.slab(Z); u.uCut.value = s.cut; u.uLid.value = s.lid; u.uTide.value = s.tide;
  u.uExp.value = ex; u.uLamps.value = Math.min(1, Math.max(0, (Z - 2.6) / 1.4)); u.uZ.value = Z; u.uT.value = t; u.uFin.value = o.linear ? 0 : 1;
}

// ---- the shared text (the plan's, unchanged) -----------------------------------------------------------------------------
const HAZE_V = `
uniform vec3 uSeat; uniform vec4 uHaze, uMed; uniform vec2 uClose; uniform float uShare;
varying vec2 vHz;
void d3Haze(vec3 p) {
  float h = 1.0 - exp2(-uHaze.x * max(distance(p, uSeat) - uHaze.y, 0.0));
  h = max(1.0 - (1.0 - h) * (1.0 - smoothstep(uClose.x, uClose.y, length(p))), uShare);
  vHz = uMed.w > 0.5 ? vec2(0.0, 1.0 - h) : vec2(h, 1.0);
}
vec3 d3Pull(vec3 p) {
  vec3 e = p - uSeat; float d = length(e), k = 0.86 * uHaze.z, x = max(d - k, 0.0);
  float h = min(1.0 - exp2(-uHaze.x * max(d - uHaze.y, 0.0)), 0.6);
  vHz = uMed.w > 0.5 ? vec2(0.0, (1.0 - h) * uHaze.w) : vec2(h, 1.0);
  return uSeat + e * ((d - x + 0.12 * uHaze.z * x / (x + k)) / d);
}`;
const PLACE_V = `
uniform vec3 uBox0, uBox1; uniform float uPlane, uScale, uField;
vec3 d3Oct(vec2 e) {
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.0);
  n.xy += vec2(n.x < 0.0 ? t : -t, n.y < 0.0 ? t : -t);
  return normalize(n);
}
vec3 d3Tan(vec3 n, float b) {
  float s = n.z < 0.0 ? -1.0 : 1.0, k = -1.0 / (s + n.z), m = n.x * n.y * k, a = b * 6.2586416;
  return cos(a) * vec3(1.0 + s * n.x * n.x * k, s * m, -s * n.x) + sin(a) * vec3(m, s + n.y * n.y * k, -n.y);
}
vec3 d3Place(vec3 position) { return uBox0 + position * uBox1; }
float d3Relief(float r) { return 1.0 - smoothstep(0.8 * uField, uField, r); }
vec3 d3Ride(vec2 xz, float depth, float s) { return vec3(xz.x * s, uPlane - depth * s * d3Relief(length(xz) * s), xz.y * s); }`;
const FIN_F = `
vec3 d3Curve(vec3 c) { vec3 q = 6.2 * c; return c * (q + 0.5) / (c * (q + 1.7) + 0.06); }
struct Surf { vec3 alb; float rough; vec3 N; float ao; float thin; float sun; float wet; vec3 glow; };
uniform vec3 uKey, uKeyC, uFillA, uFillB;
uniform vec4 uMed;
uniform float uFin, uCut, uFarD, uPlane, uLamps;
varying vec3 vP, vV, vL, vLV;
varying vec2 vHz;
vec4 d3Fin(vec3 c, float a) {
  c = mix(c, uMed.rgb * a, vHz.x);
  float b = 1.0 - a;   // (glass is laid over what is finished already: right where that is of a middling tone)
  c = uFin > 0.5 ? d3Curve(c + 0.12 * b) - 0.4234 * b : min(c, vec3(8.0));
  return vec4(c, a) * vHz.y;
}
vec4 d3FinO(vec3 c) {
  c = mix(c, uMed.rgb, vHz.x);
  c = uFin > 0.5 ? d3Curve(c) : min(c, vec3(8.0));
  return vec4(c * vHz.y, vHz.y);
}
vec3 d3Back(vec3 p) {
  vec3 D = normalize(p); float k = clamp(dot(D, uKey) * 0.5 + 0.5, 0.0, 1.0);
  return uMed.rgb * (0.75 + 0.6 * k * k + 0.25 * D.y);
}`;
const CUT_F = `
float d3Slab(vec3 d, vec3 N, float T) { float k = -dot(d, N); return step(0.0, k) * step(k, 1.25 * T); }
float d3Tube(vec3 d, vec3 N, vec3 D, float r, vec2 R) {
  vec3 a = d + N * r; a = a - D * dot(a, D); float q = dot(a, a);
  return step(R.x * R.x, q) * step(q, R.y * R.y);
}
float d3Ball(vec3 d, vec3 N, float r, vec2 R) { vec3 a = d + N * r; float q = dot(a, a); return step(R.x * R.x, q) * step(q, R.y * R.y); }
void d3CapPre(out float s, out vec3 d) {
  if (vP.y > uCut) discard;
  s = (vV.y + vP.y - uCut) / vV.y; d = vV * (1.0 - s);
}
void d3CapPost(float s, float isIn, inout vec3 L, inout vec3 N) {
  gl_FragDepth = gl_FragCoord.z;
  if (isIn > 0.5) { gl_FragDepth = uFarD + (gl_FragCoord.z - uFarD) / s; L = vL + vLV * (1.0 - s); N = vec3(0.0, 1.0, 0.0); }
}
varying vec4 vCut; varying vec3 vT;`;   // (vCut: this surface's signed radius, the solid's inner and outer, its thickness, view units; vT: the tube's axis)
const IN = {
  slab: 'float d3In(vec3 d, vec3 N) { return d3Slab(d, N, vCut.w); }', ball: 'float d3In(vec3 d, vec3 N) { return d3Ball(d, N, vCut.x, vCut.yz); }',
  tube: 'float d3In(vec3 d, vec3 N) { return d3Tube(d, N, normalize(vT), vCut.x, vCut.yz); }',
  mixed: 'float d3In(vec3 d, vec3 N) { return vCut.x != 0.0 ? d3Tube(d, N, normalize(vT), vCut.x, vCut.yz) : d3Slab(d, N, vCut.w); }',
};
const VERT = `${HAZE_V}${PLACE_V}
uniform mat4 uCI, uRootW; uniform float uZ, uT, uBorn, uMorph, uThickMax;
attribute vec2 aN, aUv; attribute vec4 aCol, aBake, aKind;
#ifdef D3_MORPH
attribute vec3 aFrom; attribute vec2 aFromN;
#endif
#ifdef D3_CROWD
attribute vec4 iPos, iQuat, iTint; attribute vec2 iWin;
#endif
#ifdef D3_CAP
attribute vec2 aCut; varying vec4 vCut; varying vec3 vT;
#endif
varying vec3 vP, vV, vL, vLV, vN; varying vec4 vCol, vBake, vKind; varying vec2 vUv;
vec3 d3Q(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
//MOVE
void main() {
  vec3 p = d3Place(position), n = d3Oct(aN); float b = uBorn, s = 1.0;
#ifdef D3_MORPH
  p = mix(d3Place(aFrom), p, uMorph); n = normalize(mix(d3Oct(aFromN), n, uMorph));
#endif
  vCol = vec4(aCol.rgb * aCol.rgb, aCol.a); vBake = aBake; vKind = aKind; vUv = aUv; vL = p;
#ifdef D3_CROWD
  b = min(b, clamp((iWin.x - uZ) / 0.3, 0.0, 1.0)) * step(iWin.y, uZ);
  vec4 q = normalize(iQuat); s = iPos.w; vCol.rgb *= iTint.rgb * iTint.rgb; vBake.x *= iTint.a;
#endif
#ifdef D3_MOVE
#ifdef D3_CROWD
  d3Move(p, n, iPos, q);
#else
  d3Move(p, n, vec4(0.0, 0.0, 0.0, 1.0), vec4(0.0, 0.0, 0.0, 1.0));
#endif
#endif
  p *= vec3(smoothstep(0.0, 0.5, b), b, smoothstep(0.0, 0.5, b));
#ifdef D3_CROWD
  p = iPos.xyz + d3Q(q, p) * s; n = d3Q(q, n);
#endif
#ifdef D3_RIDE
  vP = d3Ride(p.xz, p.y, uScale); float k = uScale; mat3 T = mat3(1.0);
#else
  mat4 M = uCI * modelMatrix; vP = (M * vec4(p, 1.0)).xyz; float k = length(M[0].xyz); mat3 T = mat3(M) / k;
#endif
  vN = T * n;
  vV = (uCI * vec4(cameraPosition, 1.0)).xyz - vP;
  vLV = (vV * T) / (k * s);
#ifdef D3_CROWD
  vLV = d3Q(vec4(-q.xyz, q.w), vLV);
#endif
#ifdef D3_CAP
  float mx = max(uBox1.x, max(uBox1.y, uBox1.z)) * k * s; vec2 c = aCut * mx, ac = abs(c);
  vCut = vec4(c.x, min(ac.x, ac.y), max(ac.x, ac.y), aBake.z * uThickMax * k * s);
  vec3 tn = d3Tan(d3Oct(aN), aBake.w);
#ifdef D3_CROWD
  tn = d3Q(q, tn);
#endif
  vT = T * tn;
#endif
  vec3 o = vP;
#ifdef D3_PULL
  o = d3Pull(vP);
#else
  d3Haze(vP);
#endif
  gl_Position = projectionMatrix * viewMatrix * uRootW * vec4(o, 1.0);
}`;
const FRAG = `${FIN_F}
varying vec3 vN; varying vec4 vCol, vBake, vKind; varying vec2 vUv;
#ifdef D3_CAP
${CUT_F}
//IN
#endif
//BODY
void main() {
#ifdef D3_BACK
  gl_FragColor = vec4(uFin > 0.5 ? d3Curve(d3Back(vP)) : d3Back(vP), 1.0); return;
#endif
  vec3 L = vL, N = normalize(vN); float in1 = 0.0;
#ifdef D3_PLANE
  if (vP.y > uPlane) discard;
#endif
#ifdef D3_CAP
  float s; vec3 d; d3CapPre(s, d);
  if (!gl_FrontFacing) in1 = d3In(d, N);
  d3CapPost(s, in1, L, N);
#endif
  if (!gl_FrontFacing && in1 < 0.5) N = -N;
  Surf S = Surf(vCol.rgb, vCol.a, N, vBake.x, 0.0, vBake.y, 1.0, vec3(0.0));
#ifdef D3_CAP
  if (!gl_FrontFacing && in1 < 0.5) S.ao *= 0.45;
#endif
  d3Body(S, L);
  vec3 c = S.alb * (uKeyC * (clamp(dot(S.N, uKey) * 0.8 + 0.2, 0.0, 1.0) * S.sun) + (uFillA + uFillB * S.N.y) * S.ao) + S.glow;
#ifdef D3_LAMP
  gl_FragColor = vec4(min(vCol.rgb * uLamps, vec3(1.0)) * (1.0 - vHz.x) * vHz.y, 0.0);
#elif defined(D3_GLASS)
  float e = 1.0 - abs(dot(S.N, normalize(vV))); float a = clamp((S.thin + 0.12) * (0.25 + 0.75 * e * e), 0.0, 1.0);
  gl_FragColor = d3Fin(c * a, a);
#else
  gl_FragColor = d3FinO(c);
#endif
}`;

// ---- the materials --------------------------------------------------------------------------------------------------------
const TOTAL = { dry: 69, leaf: 89, wet: 191, lacquer: 166, water: 131, glass: 96, haze: 42, lamp: 12 }, EXTRA = { slab: 28, ball: 35, tube: 46, mixed: 46 };
const BODY0 = 'void d3Body(inout Surf s, vec3 L) {}';
const zero = [0, 0, 0], one = [1, 1, 1];
function mat(family, o = {}) {
  if (!(family in TOTAL)) throw new Error('D3.mat: no family ' + family);
  const g = o.geo && o.geo.userData, box = (g && g.box) || [zero, one], cut = o.cut || 'none', glass = family === 'glass', lamp = family === 'lamp', back = family === 'haze';
  const own = { uBox0: V3(...box[0]), uBox1: V3(...box[1]), uThickMax: F((g && g.thickMax) || 1), uBorn: F(1), uMorph: F(1), uScale: F(1), uField: F(5) };
  const def = {};
  if (o.morph) def.D3_MORPH = 1; if (o.crowd) def.D3_CROWD = 1; if (o.move) def.D3_MOVE = 1; if (o.pull) def.D3_PULL = 1;
  if (cut === 'ride') def.D3_RIDE = 1; if (cut === 'plane') def.D3_PLANE = 1; if (cut === 'cap') def.D3_CAP = 1;
  if (glass) def.D3_GLASS = 1; if (lamp) def.D3_LAMP = 1; if (back) def.D3_BACK = 1;
  const ins = o.inside || 'slab';
  const m = new THREE.ShaderMaterial({
    defines: def, uniforms: Object.assign({}, u, own, o.uniforms),
    vertexShader: VERT.replace('//MOVE', o.move || ''),
    fragmentShader: FRAG.replace('//IN', IN[ins] || ins).replace('//BODY', o.body || BODY0),
    side: back ? THREE.BackSide : cut === 'cap' ? THREE.DoubleSide : o.side !== undefined ? o.side : THREE.FrontSide,
    transparent: glass || lamp, depthWrite: !(glass || lamp || back),
  });
  if (glass) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; }
  if (lamp) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; }
  m.userData.d3 = { family, cut, gloss: !!o.gloss, f: (family === 'dry' && o.gloss ? 135 : TOTAL[family]) + (cut === 'cap' ? EXTRA[ins] || 50 : 0) };
  return m;
}
const D3 = {
  stub: true, u, apply, mat, lin,
  mood: () => MO,
  // a thing's width seen from the seat: at in the content's frame, size too, both view units; 25 pixels a degree
  px(p, size) { const s = u.uSeat.value, x = p.x !== undefined ? p.x : p[0], y = p.y !== undefined ? p.y : p[1], z = p.z !== undefined ? p.z : p[2]; return 1430 * size / Math.max(1e-6, Math.hypot(x - s.x, y - s.y, z - s.z)); },
  ops: m => ({ v: 0, f: m.userData.d3 ? m.userData.d3.f : 0, reads: 0 }),
  first: (z, order = 0) => order + Math.min(.9, Math.max(0, z) / 100),
};
