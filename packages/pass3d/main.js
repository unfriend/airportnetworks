//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('pass3d', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'pass3d';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// The light, the materials and the model files of One wrong letter. A helpers file, not a set. Grown from The living cell's
// look (packages/ppicell3d on its branch): its light, its grain, its molecules and threads; new here: the lamps, the haze, the brain's three states.
//   LK.U            the shared uniforms (every material holds these very objects); LK.frame writes them, once a frame
//   LK.need(name)   a model file (data/<name>.bin, "CEL1", written by src/models/kit.py): false until it is here
//   LK.file(name)   its head and arrays; LK.geo(name, mesh) one of its meshes as a geometry
//   LK.solid(set, o)   the surface material (o.morph: the brain's three states); LK.balls(set, o) many lit balls, a point each; LK.copies(set, o) copies of a shape
//   LK.lamps(set, o)   glowing points, CDK5's light: green while it goes on and off, red when it is stuck
//   LK.show(set, mesh, make)   a mesh whose set fades by a fine dissolve: make(true) is its material while it does
// All light is worked out in linear light in the shaders here: no three.js lights. A model carries its own baked light, a
// byte each a corner: how open it lies (ao), how much sky it sees, how much of the key light, how thin it is. On the page the scene is
// drawn linear into the lens's target (sets/lens.js); in a headset the same shaders end with the film curve themselves (uFin).
const storyLabels = () => (typeof ST !== 'undefined' && ST.labels) || [];   // (inside LK, ST is its own)
const LK = (() => {
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const V3 = a => new THREE.Vector3(...a), key = V3([-.52, .74, .43]).normalize();
  const U = {
    uT: { value: 0 }, uSway: { value: .0020 }, uFin: { value: 1 }, uAr: { value: 0 }, uArV: { value: 0 }, uExp: { value: 1 }, uHalf: { value: 400 },
    uKey: { value: key }, uKeyC: { value: V3([2.55, 2.28, 1.95]) }, uSkyC: { value: V3([.50, .66, .92]) }, uGndC: { value: V3([.20, .15, .24]) },
    uRimC: { value: V3([.42, .58, .85]) }, uThru: { value: V3([1.0, .42, .28]) }, uDet: { value: 1 }, uDf: { value: 105 }, uGr: { value: 1 }, uPial: { value: 0 }, uRound: { value: new THREE.Vector4(0, 0, 0, 1e6) },
  };

  // a computer, or a headset or a phone (HI false: lighter shaders, smaller pictures, fewer triangles)
  const HI = !/OculusBrowser|Quest|Pico|Wolvic|Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && (navigator.deviceMemory || 8) >= 4;
  // =========================================================== the shaders ==
  // everything of the cell sways together, a few thousandths, so that what touches goes on touching
  const SWAY = `uniform float uT, uSway;
vec3 sway(vec3 p) { return p + uSway * vec3(sin(p.y * 3.1 + uT * .50) + .5 * sin(p.z * 5.3 - uT * .37), sin(p.z * 2.7 + uT * .43) + .5 * sin(p.x * 4.9 + uT * .31), sin(p.x * 3.3 - uT * .47) + .5 * sin(p.y * 5.1 + uT * .41)); }
`;
  const FIN = `uniform float uFin, uExp, uAr;
// a set coming or going: on a page and in VR its light comes up out of the dark; over your own room (AR) a fine dissolve
vec3 dusk(vec3 c, float a) { a = uAr > .5 ? 1. : a * a * (3. - 2. * a); return mix(vec3(.0050, .0058, .0125), c, a); }
vec4 fin(vec3 c, float a) {
  c *= uExp; if (uFin < .5) return vec4(c, a);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06); return vec4(c, a);
}
float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
  // where a scene floats in front of you (a headset), it ends in a round edge, as a specimen does, before it gets to the panel: how much is left of a part at p (in the set's own
  // space; k: a larger or smaller round). It goes by the view alone (e2_scene.js), never by where your head is
  const ROUND = `uniform vec4 uRound; float round_(vec3 p, float k) { return uRound.w > 1e5 ? 1. : smoothstep(uRound.w * k, uRound.w * k * .87, length(p - uRound.xyz)); }
`;
  const HAZE = `uniform vec4 uHz, uLamp; uniform vec3 uEdge; uniform float uArV; varying float vHz; varying vec3 vLp;
void haze(vec4 mv) { vLp = ((modelViewMatrix * vec4(uLamp.xyz, 1.)).xyz - mv.xyz) / (length(modelViewMatrix[0].xyz) * max(uLamp.w, 1e-4)); vHz = clamp((length(mv.xyz) / length(modelViewMatrix[0].xyz) - uHz.x) * uHz.y, 0., 1.) * uHz.z; vHz = max(vHz, smoothstep(uEdge.x, uEdge.y, length(mv.xyz - modelViewMatrix[3].xyz) / length(modelViewMatrix[0].xyz)) * uEdge.z * (1. - uArV)); }   // (uEdge: a scene that goes on past what is modelled sinks into the dark there)
`;
  // the light on one place: colour, normal, towards the eye, the key's way and up (all in the eye's frame), what was baked
  const LIGHT = `uniform vec3 uKeyC, uSkyC, uGndC, uRimC, uThru; uniform vec4 uHz; uniform vec2 uMood; uniform vec3 uLampC; varying float vHz; varying vec3 vLp;
${HI ? `vec3 lit(vec3 alb, vec3 N, vec3 V, vec3 K, vec3 Y, float ao, float sky, float kv, float thin, float gloss) {
  float nl = dot(N, K), nv = max(dot(N, V), 0.), d = clamp((nl + .22) / 1.22, 0., 1.), f = 1. - nv; f *= f * f * f * f; d *= d * (1.5 - .5 * d);
  vec3 a = alb * (.9 + .1 * alb), occ = max(vec3(ao), ((ao * (2.04 * a - .33) - (4.795 * a - .642)) * ao + (2.755 * a + .69)) * ao);   // (light bounced in the hollows takes the colour)
  vec3 c = alb * (uKeyC * uMood.x * d * kv + uMood.y * mix(uGndC, uSkyC, N.y * Y.y + N.x * Y.x + N.z * Y.z > -2. ? dot(N, Y) * .5 + .5 : 0.) * occ);
  float back = max(dot(V, -K), 0.); c += alb * uThru * thin * (.16 + .5 * back * back + .35 * max(-nl, 0.)) * (.35 + .65 * sky);
  vec3 H = normalize(K + V); float nh = max(dot(N, H), 0.), s = mix(14., 110., gloss);
  float strip = smoothstep(.80, .99, dot(reflect(-V, N), normalize(vec3(.55, .62, .56))));
  c += (uKeyC * pow(nh, s) * (s + 8.) * .0050 * kv * smoothstep(-.05, .15, nl) + uSkyC * strip * .20 * sky) * gloss * (.5 + 2. * f);
  float ld = dot(vLp, vLp), lw = max(0., 1. - ld); if (lw > 0.) c += alb * uLampC * lw * lw * (.18 + .82 * max(dot(N, normalize(vLp + V * .05)), 0.)) * (.4 + .6 * ao) / (.38 + ld * 2.0);   // (the lamp of the set: CDK5's own light on what is round it)
  return c + uRimC * f * (.25 + .5 * gloss) * sky * ao;
}
` : `// (a headset's and a phone's: the same light with fewer steps and half the digits)
mediump vec3 lit(mediump vec3 alb, mediump vec3 N, mediump vec3 V, mediump vec3 K, mediump vec3 Y, mediump float ao, mediump float sky, mediump float kv, mediump float thin, mediump float gloss) {
  mediump float nl = dot(N, K), nv = max(dot(N, V), 0.), d = clamp((nl + .22) / 1.22, 0., 1.), f = 1. - nv, f2 = f * f; d *= d * (1.5 - .5 * d); f *= f2 * f2;
  mediump vec3 R = 2. * nv * N - V, kc = uKeyC, sc = uSkyC, c = alb * (kc * (uMood.x * d * kv) + uMood.y * mix(uGndC, sc, dot(N, Y) * .5 + .5) * (ao + ao * (1. - ao) * 1.5 * alb) + uThru * (thin * (.18 + .35 * max(-nl, 0.)) * (.35 + .65 * sky)));
  mediump float s = 14. + 96. * gloss, st = clamp((dot(R, vec3(.550, .620, .560)) - .80) * 5.26, 0., 1.), g = gloss * (.5 + 2. * f);
  c += kc * (exp2((max(dot(R, K), 0.) - 1.) * s * .36) * (s + 8.) * .0050 * kv * clamp(nl * 5. + .25, 0., 1.) * g) + sc * (st * st * .20 * sky * g) + uRimC * (f * (.25 + .5 * gloss) * sky * ao);
  float ld = dot(vLp, vLp), lw = 1. - ld; if (lw > 0.) c += alb * uLampC * (lw * lw * (.18 + .82 * max(dot(N, normalize(vLp + V * .05)), 0.)) * (.4 + .6 * ao) / (.38 + ld * 2.0));
  return c;
}
`}vec3 veil(vec3 c) { return mix(c, vec3(.0085, .0115, .0230), vHz); }
`;
  // the grain of a surface seen close to: a soft noise in the thing's own space, its slope turning the normal a little and its value
  // the colour; it fades out before it is finer than the picture (uDet: how strong, 0 where there is no time for it)
  const GRAIN = `uniform float uDet, uDf, uGr, uPial; varying vec3 vO;
vec4 hsh(vec4 n) { n = fract(n * .1031); n *= n + 33.33; n *= n + n; return fract(n); }
const mat3 GR = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);
vec4 grain0(vec3 p) {
  vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.), du = 30. * f * f * (f - 1.) * (f - 1.); vec4 h = i.x + i.y * 57.13 + i.z * 113.71 + vec4(0., 1., 57.13, 58.13) + 211.3, a = hsh(h), b = hsh(h + 113.71);
  vec4 z = mix(a, b, u.z), dz = b - a; vec2 y = mix(z.xy, z.zw, u.y), dy = z.zw - z.xy, dq = mix(dz.xy, dz.zw, u.y); return vec4(mix(y.x, y.y, u.x) - .5, du.x * (y.y - y.x), du.y * mix(dy.x, dy.y, u.x), du.z * mix(dq.x, dq.y, u.x));
}
vec4 grain(vec3 p) { vec3 q = GR * p; q += .30 * sin(q.yzx * 1.9 + 1.); vec4 g = grain0(q); return vec4(g.x, g.yzw * GR); }   // (turned and bent, so that its lattice never lines up with anything)
`;
  const ROUGH = `float dt = uDet * uGr; if (dt > .001) { vec3 q = vO * uDf; vec3 w3 = fwidth(q); float w1 = max(w3.x, max(w3.y, w3.z)), k1 = dt * (1. - smoothstep(.30, .85, w1)); if (k1 > .004) { vec4 g = grain(q); float k2 = dt * (1. - smoothstep(.13, .38, w1)); if (k2 > .004) { vec4 g2 = grain(q.zxy * 2.31 + 7.7).xzwy; g += g2 * vec4(.6, .8, .8, .8) * (k2 / k1); } N = normalize(N - TURN(g.yzw) * .42 * k1); alb *= 1. + .34 * k1 * g.x; } }
#ifdef PIAL
  if (uDet > .5) { vec3 q = vO * uDf * .55; vec4 a = grain(q * .5 + 3.1), g = grain(q + a.yzw * .55), h = grain(q * 2.3 + a.yzw * .8 + 9.); float w = fwidth(g.x), v = (1. - smoothstep(.006, .010 + w * 1.6, abs(g.x))) * smoothstep(-.05, .2, a.x) + .6 * (1. - smoothstep(.004, .012 + fwidth(h.x) * 1.5, abs(h.x))) * smoothstep(.0, .25, -a.x); alb = mix(alb, alb * vec3(.80, .30, .27), v * uPial * (1. - smoothstep(.25, .8, w * 6.))); }   // (the finest vessels of the brain's skin, drawn on it)
#endif`;
  const SOLID_V = `varying vec3 vO; attribute vec4 aLit, aCol, aN; attribute vec4 aP; uniform float uS, uHalf, uFat;
#ifdef LESS
uniform float uLess;
#endif
#ifdef GROW
uniform float uGrow;
#endif
 uniform float uRoom[16];
#ifdef PARTS
uniform vec4 uPt[16], uBeat; uniform float uPart, uFt, uSee[16]; varying float vSee;
#endif
 uniform vec3 uKey, uOff;
varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${SWAY}${HAZE}
#ifdef MORPH
attribute vec4 aP1, aP2, aN1, aN2, aL1, aL2; uniform vec2 uMo;
#endif
void main() {
  vO = aP.xyz * uS;
#ifdef MORPH
  float w0 = 1. - uMo.x - uMo.y; vO = (aP.xyz * w0 + aP1.xyz * uMo.x + aP2.xyz * uMo.y) * uS; vec3 nn = aN.xyz * w0 + aN1.xyz * uMo.x + aN2.xyz * uMo.y; vec4 ll = aLit * w0 + aL1 * uMo.x + aL2 * uMo.y;
#else
  vec3 nn = aN.xyz; vec4 ll = aLit;
#endif
  vec3 o3 = vO;
#ifdef PARTS
  { int rm = int(aP.w * 32767. + .5); vec4 q = uPt[rm]; vSee = uSee[rm]; if (rm == 3 && uBeat.w > 0.) { float be = fract(uT * 1.05 + .10 * smoothstep(-.03, .04, vO.y - uBeat.y)), sy = smoothstep(0., .10, be) * (1. - smoothstep(.22, .48, be)); o3 -= (vO - uBeat.xyz) * sy * uBeat.w * (1. - .5 * smoothstep(.015, .06, vO.y - uBeat.y)); } if (rm == 12) o3 = mix(vec3(0., .16, .03), o3, uFt); o3 += uPart * q.xyz * vec3(q.w > .5 ? sign(vO.x - .004) : 1., 1., 1.); }   // (w 1: one on each side, each goes its own way; 12, the fat, would hide the others: it comes with the stepping apart)
#endif
#ifdef LESS
  o3.y -= uLess * aN.w;
#endif
#ifdef GROW
  o3 += nn * uGrow * aN.w;   // (what grows from a wall into the opening)
#endif
  vec3 p = sway(o3 + uOff); vec4 mv = modelViewMatrix * vec4(p, 1.);
#ifdef FAT
  { float sc = length(modelViewMatrix[0].xyz), px = -mv.z / (uHalf * projectionMatrix[1][1] * sc); p += nn * px * uFat * smoothstep(.12, .6, aCol.a); mv = modelViewMatrix * vec4(p, 1.); }   // (what is thin never gets thinner than the picture can hold)
#endif
  gl_Position = projectionMatrix * mv; vP = mv.xyz;
  
#ifdef PARTS
  if (vSee < .004) gl_Position = vec4(2., 2., 2., 1.);
#endif
  haze(mv); vN = normalMatrix * nn; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb;
#ifdef PARTS
  if (int(aP.w * 32767. + .5) == 11) vC *= 1. - .80 * smoothstep(.655, .725, vO.y);   // (the neck's bones go back into the dark where the face stands before them)
#endif
  vL = ll; vM = vec3(aN.w, aCol.a, uRoom[int(aP.w * 32767. + .5)]);
}`;
  // vM.x: the place across a membrane, -1 its inside face, 1 its outside: between them only on a cut edge, where it shows
  // as in an electron microscope: two dark lines and a light middle
  const SOLID_F = `uniform mat3 normalMatrix; uniform float uA, uInk, uIrisG; uniform vec4 uIris;
#ifdef FLOW
uniform vec3 uFlow;
#endif
#ifdef PARTS
varying float vSee; uniform float uBurn;
#endif

#ifdef MOLQ
varying vec4 vQ;
#define TURN(g) (normalMatrix * (g + 2. * cross(vQ.xyz, cross(vQ.xyz, g) + vQ.w * g)))
#else
#define TURN(g) (normalMatrix * (g))
#endif
 varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${FIN}${LIGHT}${GRAIN}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
#ifdef IRIS
  float ih = length(vO - uIris.xyz) + .045 * sin(vO.x * 15. + 2.5 * sin(vO.y * 11.)) + .03 * sin(vO.z * 27. + vO.y * 21.) + .012 * sin(vO.x * 61. - vO.y * 53.) - uIris.w; if (ih < 0.) discard;
#endif
#ifdef PARTS
  float burn = 0.; if (vSee < .996) { float n = grain(vO * 34.).x * .9 + .35 * grain(vO * 88. + 5.).x + .5, s = vSee * 1.5 - .25; if (uBurn < .5) n = grid(gl_FragCoord.xy); if (n > (uBurn < .5 ? vSee : s)) discard; burn = uBurn * exp(-(s - n) * 16.) * smoothstep(1., .86, vSee); }   // (an organ goes back into its light, or comes out of it: grain by grain, its edge aglow)
#endif
  vec3 V = normalize(-vP), N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float m = abs(vM.x), w = fwidth(vM.x) * 1.2, line = smoothstep(.42 - w, .52 + w, m) * (1. - smoothstep(.90 - w, .985 + w, m)), mid = 1. - smoothstep(.36 - w, .50 + w, m);
  vec3 alb = vC * (1. - uInk * .62 * line) + uInk * mid * (vec3(.62, .54, .46) * (.35 + .65 * vC) - vC) * .45; ${ROUGH}
  vec3 c = lit(alb, N, V, vK, vY, vL.x, vL.y, vL.z, vM.y, vL.w);
#ifdef FLOW
  { float sa = uFlow.x - (vM.x * .5 + .5); if (sa > 0.) { float g = (exp(-sa * 26.) * 2.6 + uFlow.y) * smoothstep(0., .004, sa); c = c * (1. - .6 * min(g, 1.)) + vec3(1.35, .50, .085) * g * (.45 + .55 * max(dot(N, V), 0.)) + vec3(.5, .42, .3) * exp(-sa * 90.); } }   // (when the sugar gets here is in the place across a membrane, which a vessel has not)
#endif
  float q = clamp(vM.z, 0., 1.), over = max(vM.z - 1., 0.); c = mix(vec3(dot(c, vec3(.3, .5, .2))) * vec3(.20, .23, .32), c, q); { float h1 = 1. - vL.x, r1 = pow(1. - max(dot(N, V), 0.), 2.5); c += vC * over * (.05 + 1.5 * h1 * h1 + .75 * r1) + vC * vC * over * h1 * h1 * 1.1; }   // (lit from within: its light comes out of its hollows and round its edge, so that its shape is still read)
#ifdef IRIS
  c += vec3(1.0, .55, .42) * (exp(-ih * 60.) * .9 + exp(-ih * 14.) * .22) * uIrisG;
#endif
#ifdef PARTS
  c = mix(c, vec3(1.5, .42, .07), burn);
#endif
#ifdef GLASSY
  gl_FragColor = fin(veil(c), uAr > .5 ? 1. : uA);
#else
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
#endif
}`;
  // A surface with a painted cut on it (src/models/paint.py): its colour (uCo: square roots of linear colours), how high it stands (uZ; 0: a hole)
  // and what it is (uD: 16 times its district). uMap 0 to 1: the districts take their colours, one after the other. aN.w: the part of the soft layer below (uLess: what age takes)
  const PIC_V = `attribute vec4 aP, aN, aCol, aLit; attribute vec2 aUv; uniform float uS, uLess; uniform vec3 uKey; varying vec2 vU; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; ${SWAY}${HAZE}
void main() { vO = aP.xyz * uS; vU = aUv; vec3 p = vO; p.y -= uLess * aN.w; vec4 mv = modelViewMatrix * vec4(sway(p), 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * aN.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vL = aLit; }`;
  const PIC_F = `uniform float uA, uMap, uBump; uniform vec2 uTiles; uniform sampler2D uCo, uZ, uD; uniform vec3 uDist[7]; varying vec2 vU; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; ${FIN}${LIGHT}
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float z = texture2D(uZ, vU).r; if (z < .055) discard; vec3 alb = texture2D(uCo, vU).rgb; alb *= alb;
  vec3 V = normalize(-vP), N = normalize(vN), sx = dFdx(vP), sy = dFdy(vP); if (!gl_FrontFacing) N = -N;
  { vec3 r1 = cross(sy, N), r2 = cross(N, sx); float det = dot(sx, r1), sc = length(vP) / 3.; vec3 g = sign(det) * (dFdx(z) * r1 + dFdy(z) * r2) * uBump; N = normalize(abs(det) * N - g); }
  alb *= .80 + .26 * z;
  if (uMap > 0.) { int q = int(texture2D(uD, vU).r * 255. + .5) >> 4; float a = q == 1 ? 0. : q == 4 ? .22 : q == 2 ? .42 : .70, s = smoothstep(a, a + .30, uMap); alb = mix(alb, uDist[q] * (.22 + .95 * dot(alb, vec3(.35, .45, .20))) * 1.25, s * .86); }   // (one district after the other takes its colour; the tissue stays to be seen)
  gl_FragColor = fin(dusk(veil(lit(alb, N, V, vK, vY, vL.x, vL.y, vL.z, .3, vL.w * (.5 + .5 * z))), uA), 1.);
}`;
  // o: { s, file, pic: the pictures' name, bump, less, look: { stain, map, dye } shared by the parts of a set, tiles: [across, up] }
  // the same with two states side by side in one picture (src/models/aged.py), and when each place turns from the first into the second (uTm: 0 to 1; 1: never): uAge
  const AGED_F = PIC_F.replace('uniform float uA,', 'uniform sampler2D uTm; uniform float uAge, uFresh; uniform vec3 uNew; uniform float uA,').replace(/float z = texture2D\(uZ, vU\)\.r;/, `float tt = texture2D(uTm, vU).r * 1.0667 - .0167, o = step(tt, uAge * .985); vec2 gx = dFdx(vU) * vec2(.5, 1.), gy = dFdy(vU) * vec2(.5, 1.), vV = vec2(clamp(vU.x, .001, .999) * .5 + .5 * o, vU.y); float z = textureGrad(uZ, vV, gx, gy).r;`).replace('texture2D(uCo, vU)', 'textureGrad(uCo, vV, gx, gy)').replace('texture2D(uD, vU)', 'textureGrad(uD, vV, gx, gy)').replace('  gl_FragColor', '  if (uFresh > 0.) alb = mix(alb, uNew * (.6 + .5 * z), uFresh * o * smoothstep(.14, .0, uAge - tt));\n  gl_FragColor');
  const pict = (set, o) => (soft => { const t = c => ({ value: pic(o.file, o.pic + '_' + c) }), L = o.look; return mat(set, PIC_V, o.age ? AGED_F : PIC_F, { ...(o.age ? { uTm: t('t'), uAge: o.age, uFresh: { value: o.fresh || 0 }, uNew: { value: V3(rgb(o.fresh ? '#f3e6d6' : '#ffffff')) } } : {}), uS: { value: o.s || 1 }, uLess: L.less, uMap: L.map, uTiles: { value: new THREE.Vector2(...(o.tiles || [80, 54])) }, uBump: { value: o.bump || .006 }, uCo: t('c'), uZ: t('z'), uD: t('d'), uDist: { value: o.dist }, uSway: { value: 0 }, uRimC: DULL }, { side: o.side, defines: soft ? { DISSOLVE: 1 } : {} }); });
  // balls: a point each, lit as spheres, their edge smoothed by the samples (alphaToCoverage): no depth of their own, so
  // the depth test comes first
  const BALL_V = `attribute vec4 aBall; attribute vec4 aTint; attribute vec2 aLt; uniform float uHalf, uGrow; uniform vec3 uKey; uniform float uRoom[16];
varying vec3 vC, vK, vY; varying vec3 vL; varying float vSd; ${SWAY}${HAZE}
void main() {
  vSd = fract(aBall.x * 91.7 + aBall.y * 57.3) * 6.28; vec4 mv = modelViewMatrix * vec4(sway(aBall.xyz), 1.); haze(mv); gl_Position = projectionMatrix * mv; float px = 2. * aBall.w * uGrow * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.6, 900.);
  gl_PointSize = s + 1.; vL = vec3(aLt, min(1., px / 1.6)); vC = aTint.rgb * aTint.rgb * mix(.16, 1., clamp(uRoom[int(aTint.a * 255. + .5)], 0., 1.)); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
}`;
  const BALL_F = `uniform float uA, uGlow; varying vec3 vC, vK, vY; varying vec3 vL; varying float vSd; ${FIN}${LIGHT}
void main() {
  vec2 c = gl_PointCoord * 2. - 1.; c.y = -c.y; float d = dot(c, c), w = fwidth(d) + 1e-4, a = clamp((1. - d) / w + .5, 0., 1.) * (uAr > .5 ? uA : 1.) * vL.z; if (a < .02) discard;
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))), al = vC;
#ifdef BUMP
  { vec3 b = N * 6.5 + vSd; float k = 1. - smoothstep(.10, .45, fwidth(c.x) * 6.5); b += .7 * sin(b.zxy * 1.7 + vSd * 2.); vec3 h = sin(b); float m = h.x * h.y + h.y * h.z + h.z * h.x; N = normalize(N + k * .30 * (cos(b) * (h.yzx + h.zxy))); al *= 1. + k * .20 * m; }   // (studded with proteins, as a real vesicle is)
#endif
  vec3 q = lit(al, N, vec3(0., 0., 1.), vK, vY, vL.x * (.55 + .45 * max(N.z, 0.)), vL.x, vL.y, .3, .32); gl_FragColor = fin(dusk(veil(q + vC * uGlow), uA), a);
}`;
  // copies of one small shape, each with its place, its way out and its size: vec3 iP, vec3 iD, vec2 iS (along, across), iL its light
  const COPY_V = `attribute vec3 iP, iD; attribute vec2 iS, iL; attribute vec3 aCol; uniform float uRoom[16], uRm; uniform vec3 uKey, uOff; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${SWAY}${HAZE}
void main() {
  vec3 z = normalize(iD), x = normalize(abs(z.y) < .9 ? cross(vec3(0., 1., 0.), z) : cross(vec3(1., 0., 0.), z)), y = cross(z, x); mat3 B = mat3(x, y, z);
  vec3 q = position * vec3(iS.y, iS.y, iS.x); 
#ifdef BEND
  q.xy += sin(uT * .9 + iP.zx * 23.) * q.z * q.z * 1.6; 
#endif
  vO = iP + B * q; vec4 mv = modelViewMatrix * vec4(sway(iP + uOff) + B * q, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vN = normalMatrix * (B * normal); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol; vL = vec4(iL.x, iL.x, iL.y, .5); vM = vec3(1., .35, uRoom[int(uRm)]);
}`;
  // copies of a molecule (data/mols.bin and pore.bin, src/models/mols.py): each its place and group (iA: nm), its turn (iQ), how open it lies
  // and which way (iO), whether the key light reaches it, its phase and its mark (iK); it tumbles a little
  const MOL_V = `attribute vec4 aP, aN, aCol, aLit, iA, iQ, iO; attribute vec3 iK; uniform float uS, uNm, uTum, uT, uMark, uRest, uGl; uniform vec3 uC, uKey; uniform vec4 uTint; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL, vQ; varying vec3 vM; ${HAZE}
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  float ph = iK.y * 6.2832, k = uTum * (iA.w > .5 ? .06 : 1.), an = k * (sin(uT * (.35 + .3 * iK.y) + ph * 3.) + .5 * sin(uT * .83 + ph * 7.)); vec3 ax = normalize(vec3(sin(ph * 5.), cos(ph * 3.), sin(ph * 11.) + .1)); vec4 w = vec4(ax * sin(an * .5), cos(an * .5));
  vO = aP.xyz * uS + uC; vQ = iQ; vec3 l = vO, p = rot(iQ, rot(w, l)) + iA.xyz + k * .9 * vec3(sin(uT * .41 + ph * 9.), sin(uT * .37 + ph * 4.), sin(uT * .45 + ph * 13.)), n = rot(iQ, rot(w, aN.xyz));
  vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vC = mix(vC, uTint.rgb * (.55 + .9 * dot(vC, vec3(.3, .5, .2))), uTint.a);
  float o = clamp(iO.w + dot(iO.xyz, n), .05, 1.); vL = vec4(aLit.x * (.18 + .82 * o), o, iK.x * mix(aLit.z, 1., .15), aLit.w); vM = vec3(1., aCol.a * .8, mix(1., iK.z > .9 ? 1.6 : iK.z > .5 ? 1.12 : uRest, uMark) + uGl);
}`;
  // lamps: a point each: a small bright heart in a soft glow, added to the picture. It is drawn a little nearer than it is (uPull), so that one
  // just under a skin shines through it and one on the far side does not. iS: phase, kind (0 goes on and off, 1 follows uRed), size, delay
  const LAMP_V = `attribute vec4 aLamp; uniform float uHalf, uSize, uPull, uOn, uRed, uBeat, uMin; varying vec3 vC; varying float vB; ${SWAY}${HAZE}
#ifdef LMOVE
attribute vec3 aP1, aP2; uniform vec2 uMo;
#endif
void main() {
  vec3 p = position;
#ifdef LMOVE
  p = p * (1. - uMo.x - uMo.y) + aP1 * uMo.x + aP2 * uMo.y;
#endif
  float h = aLamp.x, on = clamp(uOn * 1.6 - aLamp.w * .6, 0., 1.), red = clamp(uRed * 1.5 - aLamp.y * .5, 0., 1.), w = uT * (.16 + .22 * fract(h * 7.3)) + h * 9., b = smoothstep(.10, .20, fract(w)) * (1. - smoothstep(.42, .72, fract(w)));
  b = mix(1., b, uBeat * (1. - red)); vB = on * mix(.04 + .96 * b, 1., red);
  vec4 mv = modelViewMatrix * vec4(sway(p), 1.); haze(mv); float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz); mv.xyz *= max(.2, 1. - uPull * sc / l); gl_Position = projectionMatrix * mv;
  float px = uSize * aLamp.z * sc * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3) * (.7 + .3 * vB); gl_PointSize = clamp(px, uMin, 700.); vB *= min(1., px / uMin) * (1. - vHz * .8); vC = mix(vec3(.10, 1.0, .22), vec3(1.0, .075, .045), red); if (vB < .004) gl_Position = vec4(2., 2., 2., 1.);
}`;
  const LAMP_F = `uniform float uA, uGain; varying vec3 vC; varying float vB; ${FIN}
void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d, g = k * k * k * .22 + exp(-d * 26.) * 1.4, h = exp(-d * 90.); vec3 q = (vC * g + vec3(.75, .9, .75) * vC.g * h * 1.6 + vec3(1., .62, .5) * vC.r * h * 1.4) * vB * uA * uGain; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .55); gl_FragColor = vec4(q, uFin > .5 ? 0. : clamp(max(q.r, q.g) * 1.6, 0., 1.)); }`;
  // o: { pos: Float32Array(3n), size, seed, p1, p2 (the brain's other states), pull, beat, min }
  function lamps(set, o) {
    const g = new THREE.BufferGeometry(), n = o.pos.length / 3, L = new Float32Array(4 * n); let s = o.seed || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) L.set([r(), r(), .6 + .8 * r() * r() + (o.even ? .3 : 0), o.delay ? o.delay[i] : r()], 4 * i);
    g.setAttribute('position', new THREE.BufferAttribute(o.pos, 3)); g.setAttribute('aLamp', new THREE.BufferAttribute(L, 4)); if (o.p1) { g.setAttribute('aP1', new THREE.BufferAttribute(o.p1, 3)); g.setAttribute('aP2', new THREE.BufferAttribute(o.p2, 3)); }
    const u = { uSize: { value: o.size || .05 }, uPull: { value: o.pull || 0 }, uOn: { value: 1 }, uRed: { value: 0 }, uBeat: { value: o.beat === undefined ? 1 : o.beat }, uMin: { value: o.min || 3 }, uGain: { value: o.gain || 1 } }; if (o.p1) u.uMo = set.uMo;
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uni(set, u), vertexShader: LAMP_V, fragmentShader: LAMP_F, defines: o.p1 ? { LMOVE: 1 } : {}, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 5; m.userData.u = u; set.group.add(m); return m;
  }
  // soft lights moved by hand: put(i, x, y, z, how bright, how large), then done(); added to the picture. o: { n, size, min, pull, core, over (nothing hides them) }
  const GLOW_V = `attribute vec2 aB; attribute vec3 aC; uniform float uHalf, uSize, uPull, uMin; varying vec3 vC; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz); mv.xyz *= max(.2, 1. - uPull * sc / l); gl_Position = projectionMatrix * mv; float px = uSize * aB.y * sc * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3); gl_PointSize = clamp(px, uMin, 900.); vC = aC * aB.x * min(1., px * px / (uMin * uMin)); if (aB.x < .002) gl_Position = vec4(2., 2., 2., 1.); }`;
  const GLOW_F = `uniform float uA, uCore; varying vec3 vC; ${FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = (vC * (k * k * k * .20 + exp(-d * 20.) * .9) + dot(vC, vec3(.4)) * vec3(1., .95, .85) * exp(-d * 90.) * uCore) * uA; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .5); gl_FragColor = vec4(q, 0.); }`;
  const ADD = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  const OVER = { ...ADD, blendSrcAlpha: THREE.OneFactor }, SHARP = 'uFin > .5 ? 0. : clamp(max(q.r, max(q.g, q.b)) * 1.5, 0., 1.)';   // (on a page a light that nothing hides says so in its alpha: the lens then keeps it sharp, whatever stands behind it)
  function glows(set, o) {
    const n = o.n, g = new THREE.BufferGeometry(), P = new Float32Array(3 * n), B = new Float32Array(2 * n), C = new Float32Array(3 * n), c = rgb(o.col || '#ff9a2e'); for (let i = 0; i < n; i++) C.set(c, 3 * i);
    const at = [['position', P, 3], ['aB', B, 2], ['aC', C, 3]].map(([k, a, w]) => { const q = new THREE.BufferAttribute(a, w); if (k !== 'aC') q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }), u = { uSize: { value: o.size || .1 }, uPull: { value: o.pull || 0 }, uMin: { value: o.min || 2.5 }, uCore: { value: o.core === undefined ? .8 : o.core }, ...(o.uA ? { uA: o.uA } : {}) };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uni(set, u), vertexShader: GLOW_V, fragmentShader: o.over ? GLOW_F.replace('vec4(q, 0.)', `vec4(q, ${SHARP})`) : GLOW_F, ...(o.over ? OVER : ADD), depthTest: !o.over })); m.frustumCulled = false; m.renderOrder = 6; m.name = o.name || 'lights'; (o.parent || set.group).add(m);
    return { m, u, n, C, put(i, x, y, z, b, s = 1) { const j = 3 * i; P[j] = x; P[j + 1] = y; P[j + 2] = z; B[2 * i] = b; B[2 * i + 1] = s; }, col(i, h) { C.set(rgb(h), 3 * i); at[2].needsUpdate = true; }, done() { at[0].needsUpdate = at[1].needsUpdate = true; } };
  }
  // straight rays of light, each from its middle outwards: put(i, ax, ay, az, bx, by, bz, where it began 0..1, how far it has run 0..1, how bright, how wide)
  const BEAM_V = `attribute vec3 iA, iB; attribute vec4 iW; uniform float uHalf, uMin; varying vec3 vQ; varying vec2 vB; void main() { float r = position.x, x = r < 0. ? iW.x * (1. + r * iW.y) : iW.x + (1. - iW.x) * r * iW.y; vec3 p = mix(iA, iB, x); vec4 a = modelViewMatrix * vec4(p, 1.), b = modelViewMatrix * vec4(iB - iA, 0.); vec3 s = normalize(cross(b.xyz, a.xyz)); float sc = length(modelViewMatrix[0].xyz), w = iW.w * sc, px = w * projectionMatrix[1][1] * uHalf / max(-a.z, 1e-3), k = max(1., uMin / max(px, 1e-3)); a.xyz += s * position.y * w * k; vQ = vec3(abs(r), position.y, length(b.xyz) * (r < 0. ? iW.x : 1. - iW.x) * iW.y / sc); vB = vec2(iW.z / k, iW.y); gl_Position = projectionMatrix * a; if (iW.z < .003) gl_Position = vec4(2., 2., 2., 1.); }`;
  const BEAM_F = `uniform float uA; uniform vec3 uCol; varying vec3 vQ; varying vec2 vB; ${FIN} void main() { float w = max(0., 1. - vQ.y * vQ.y), h = (1. - vQ.x) * vQ.z, run = 1. - smoothstep(.985, 1., vB.y); vec3 c = (uCol * w * w * (.55 + .9 * exp(-h * 5.) * run) + vec3(.8, .95, 1.) * pow(w, 6.) * (.40 + 2.4 * exp(-h * 22.) * run)) * vB.x * uA; gl_FragColor = vec4(uFin > .5 ? c / (1. + max(c.b, c.r) * .4) : c, 0.); }`;
  function beams(set, o) {
    const n = o.n, g = new THREE.InstancedBufferGeometry(), S = 12, p = [], ix = []; for (let i = 0; i <= S; i++) { const x = i / S * 2 - 1; p.push(x, -1, 0, x, 1, 0); if (i) { const k = 2 * i; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.instanceCount = n;
    const A = new Float32Array(3 * n), B = new Float32Array(3 * n), W = new Float32Array(4 * n), at = [['iA', A, 3], ['iB', B, 3], ['iW', W, 4]].map(([k, a, w]) => { const q = new THREE.InstancedBufferAttribute(a, w); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; });
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni(set, { uCol: { value: V3(rgb(o.col || '#4aa8ff')) }, uMin: { value: o.min || 1.1 } }), vertexShader: BEAM_V, fragmentShader: o.over ? BEAM_F.replace('gl_FragColor = vec4(uFin > .5 ? c / (1. + max(c.b, c.r) * .4) : c, 0.)', `vec3 q = uFin > .5 ? c / (1. + max(c.b, c.r) * .4) : c; gl_FragColor = vec4(q, ${SHARP})`) : BEAM_F, ...(o.over ? OVER : ADD), side: THREE.DoubleSide, depthTest: !o.over })); m.frustumCulled = false; m.renderOrder = 7; m.name = o.name || 'rays'; set.group.add(m);
    return { m, n, put(i, ax, ay, az, bx, by, bz, x, run, b, w) { const j = 3 * i, k = 4 * i; A[j] = ax; A[j + 1] = ay; A[j + 2] = az; B[j] = bx; B[j + 1] = by; B[j + 2] = bz; W[k] = x; W[k + 1] = run; W[k + 2] = b; W[k + 3] = w; }, done() { for (const q of at) q.needsUpdate = true; } };
  }
  const none = () => ({ value: new Float32Array(16).fill(1) });
  const uni = (set, more) => Object.assign({ uA: set.uA, uRoom: set.uRoom || (set.uRoom = none()), uInk: { value: 0 }, uHz: set.uHz || (set.uHz = { value: new THREE.Vector4(1e6, 0, 0, 0) }), uEdge: set.uEdge || (set.uEdge = { value: new THREE.Vector3(1e5, 2e5, 0) }), uMood: set.uMood || (set.uMood = { value: new THREE.Vector2(1, 1) }), uLamp: set.uLamp || (set.uLamp = { value: new THREE.Vector4(0, 0, 0, 1e-3) }), uLampC: set.uLampC || (set.uLampC = { value: V3([0, 0, 0]) }) }, U, more);
  // colour, light and normal are read inside the triangle even where a pixel only touches its edge (centroid): read outside it they give stray blue and black specks.
  // Computers only: in a headset it costs a sixth to a third of the frame (the growth cone 8.6 ms without, 12.3 with; Quest 3, 23 December 2026)
  const INSIDE = ['vC', 'vL', 'vN', 'vQ'], edge = (s, more = []) => !hi() ? s : s.replace(/\bvarying (vec[234]) ([^;]+);/g, (m, t, l) => { const all = l.split(',').map(q => q.trim()), a = all.filter(q => INSIDE.includes(q) || more.includes(q)), b = all.filter(q => !a.includes(q)); return (a.length ? `centroid varying ${t} ${a.join(', ')};` : '') + (b.length ? ` varying ${t} ${b.join(', ')};` : ''); });
  const DULL = { value: V3([.13, .11, .12]) };   // (cut tissue seen along its face: hardly a shine at its edge)
  const mat = (set, v, f, more, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: uni(set, more), vertexShader: edge(v, o.inside), fragmentShader: edge(f, o.inside), defines: o.defines || {}, side: o.side || THREE.FrontSide }); if (o.cover) m.alphaToCoverage = true; if (o.glassy) m.transparent = true; return m; };
  const solid = (set, o = {}) => (soft => mat(set, SOLID_V, SOLID_F, { uS: { value: o.s || 1 }, uOff: o.off || { value: V3([0, 0, 0]) }, ...o.own, ...o.iris, ...(o.morph ? { uMo: set.uMo } : {}), ...(o.df ? { uDf: { value: o.df } } : {}), ...(o.sway === 0 ? { uSway: { value: 0 } } : {}), ...(o.grain !== undefined ? { uGr: { value: o.grain } } : {}), ...(o.pial ? { uPial: { value: o.pial } } : {}), ...(o.fat ? { uFat: { value: o.fat } } : {}), ...(o.grow ? { uGrow: o.grow } : {}) }, { glassy: o.glassy && soft, side: o.side, defines: Object.assign(o.pial ? { PIAL: 1 } : {}, o.grow ? { GROW: 1 } : {}, o.fat ? { FAT: 1 } : {}, o.glassy && soft ? { GLASSY: 1 } : {}, o.iris ? { IRIS: 1 } : {}, o.morph ? { MORPH: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }));
  const wallSolid = (set, o) => (soft => mat(set, SOLID_V, SOLID_F, { uS: { value: o.s }, uOff: { value: V3([0, 0, 0]) }, uLess: o.look.less, uSway: { value: 0 }, uDf: { value: o.df }, uGr: { value: o.grain }, uRimC: DULL }, { defines: soft ? { LESS: 1, DISSOLVE: 1 } : { LESS: 1 } }));
  const copies = (set, o = {}) => (soft => mat(set, COPY_V, SOLID_F, { uRm: { value: o.room || 0 }, uOff: { value: V3([0, 0, 0]) }, ...o.iris, ...(o.sway === 0 ? { uSway: { value: 0 } } : {}), ...(o.grain !== undefined ? { uGr: { value: o.grain } } : {}) }, { side: o.side, defines: Object.assign(o.bend ? { BEND: 1 } : {}, o.iris ? { IRIS: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }));
  // file, kind: the molecule; arr: 16 numbers a copy (closeups.py: place 3, group, turn 4, light 4, key, phase, mark, 0); o: { nm (units a nanometre), tum }
  function mols(set, file, kind, arr, o) {
    const base = geo(file, kind), g = new THREE.InstancedBufferGeometry(), n = arr.length / 16; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); const ib = new THREE.InstancedInterleavedBuffer(arr, 16); if (o.live) ib.setUsage(THREE.DynamicDrawUsage);
    for (const [k, w, at] of [['iA', 4, 0], ['iQ', 4, 4], ['iO', 4, 8], ['iK', 3, 12]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, w, at)); g.instanceCount = n; const u = { uS: { value: base.userData.s * (o.size || 1) }, uC: { value: V3(base.userData.c.map(v => v * (o.size || 1))) }, uDf: { value: o.fine || (HI ? 3.4 : 2.1) }, uGr: { value: HI ? .45 : .8 }, uNm: { value: o.nm }, uTint: o.tint || { value: new THREE.Vector4(0, 0, 0, 0) }, uGl: o.glow || { value: 0 }, uTum: set.uTum || (set.uTum = { value: .35 }), uMark: set.uMark || (set.uMark = { value: 0 }), uRest: set.uRest || (set.uRest = { value: .3 }) };
    if (o.tum !== undefined) u.uTum = { value: o.tum }; const m = show(set, new THREE.Mesh(g), soft => mat(set, MOL_V, SOLID_F, u, { defines: soft ? { MOLQ: 1, DISSOLVE: 1 } : { MOLQ: 1 } })); m.name = kind; m.userData.ib = ib; return m;
  }
  // one row of the 16 for a molecule set out by hand: place (nm), turn (THREE.Quaternion or null), group, mark
  const row = (p, q, g = 1, mark = 0, ph = .3) => [p[0], p[1], p[2], g, q ? q.x : 0, q ? q.y : 0, q ? q.z : 0, q ? q.w : 1, 0, .25, 0, .75, 1, ph, mark, 0];
  // soft threads that wander: a copy each: root 3, seed, end 3, thickness, colour 3; drawn as ribbons lit as if they were round
  const THR_V = `attribute vec4 iA, iB; attribute vec3 iC; uniform float uT, uHalf, uNm, uWag, uPin; uniform vec3 uKey; varying vec3 vC, vS, vK, vY, vP; varying float vX, vW; ${HAZE}
#ifdef ROUND
varying float vE;
#endif
#ifdef BEAD
uniform float uBead; varying vec3 vT; varying float vH;
#endif
vec3 way(float t) { float s = iA.w * 6.2832, a = uWag * mix(t * (1.15 - .4 * t), 2.6 * t * (1. - t), uPin); vec3 d = iB.xyz - iA.xyz; float l = length(d);
  return iA.xyz + d * t + l * a * (vec3(sin(t * 5.1 + s * 3. + uT * .50), sin(t * 4.3 + s * 5. - uT * .43), sin(t * 5.7 + s * 7. + uT * .47)) * .26 + vec3(sin(t * 13. + s * 11. - uT * .9), sin(t * 11.7 + s * 2. + uT * .8), sin(t * 14.3 + s * 13. + uT * .7)) * .09); }
void main() { float t = position.x; vec4 a = modelViewMatrix * vec4(way(t) * uNm, 1.), b = modelViewMatrix * vec4(way(t + .02) * uNm, 1.); vec3 s = normalize(cross(b.xyz - a.xyz, a.xyz)); float px = -a.z / (uHalf * projectionMatrix[1][1]), w = iB.w * uNm * length(modelViewMatrix[0].xyz), ww = max(w, px * .7);
#ifdef BEAD
  { float h = t * uBead, f = fract(h) * 2. - 1., e = sqrt(max(1. - f * f, 0.)), k = floor(h + .0001); vH = h; vT = normalize(b.xyz - a.xyz); ww *= (.42 + .62 * e) * (.88 + .24 * fract(sin(k * 12.9898 + iA.w * 40.) * 43758.5)); }   // (a chain of its links: each a small ball, a little to one side or the other)
#endif
#ifdef ROUND
  vE = (1. - t) * length(iB.xyz - iA.xyz) * uNm * length(modelViewMatrix[0].xyz) / ww;   // (how far to its end, in its own widths)
#endif
  a.xyz += s * position.y * ww; gl_Position = projectionMatrix * a; vP = a.xyz; haze(a); vX = position.y; vW = w / ww; vS = s; vC = iC; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }`;
  const THR_F = `uniform float uA, uLit; varying vec3 vC, vS, vK, vY, vP; varying float vX, vW; ${FIN}${LIGHT}
#ifdef ROUND
varying float vE;
#endif
#ifdef BEAD
varying vec3 vT; varying float vH;
#endif
void main() {
#ifdef ROUND
  { float e = max(1. - vE, 0.); if (e * e + vX * vX > 1.) discard; }
#endif
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vS * vX + V * sqrt(max(1. - vX * vX, 0.)) + 1e-5); float oc = .8;
#ifdef BEAD
  { float f = fract(vH) * 2. - 1.; N = normalize(N + vT * f * 1.0); oc = .85 - .45 * f * f * f * f; }
#endif
  gl_FragColor = fin(dusk(veil(lit(vC, N, V, vK, vY, oc, .8, .8, .5, .4) * uLit), uA), 1.); }`;
  function threads(set, arr, o) {
    const g = new THREE.InstancedBufferGeometry(), q = [], ix = [], SEG = o.seg || 14, n = arr.length / 11; for (let i = 0; i <= SEG; i++) q.push(i / SEG, -1, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) { const a = 2 * i; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); g.setIndex(ix); const ib = new THREE.InstancedInterleavedBuffer(arr, 11); for (const [k, w, at] of [['iA', 4, 0], ['iB', 4, 4], ['iC', 3, 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, w, at)); g.instanceCount = n;
    const u = { uNm: { value: o.nm }, uWag: { value: o.wag === undefined ? 1 : o.wag }, uPin: { value: o.pin || 0 }, uLit: { value: 1 }, uBead: { value: o.bead || 0 } }, m = show(set, new THREE.Mesh(g), soft => mat(set, THR_V, THR_F, u, { side: THREE.DoubleSide, defines: Object.assign(o.bead ? { BEAD: 1 } : {}, o.round ? { ROUND: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o.name || 'threads'; m.userData.u = u; m.userData.ib = ib; return m;
  }
  // the app's font, asked for once; true when it is there (or will not come)
  let fontOk = 0; const font = () => { if (!fontOk) { fontOk = 1; const f = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('700 40px B612'), document.fonts.load('400 40px B612')]) : Promise.resolve(); f.catch(() => 0).then(() => { fontOk = 2; }); } return fontOk > 1; };
  // names written into the scene, in light: o: { list: [text, place, how far it leans back (0 upright .. 1 flat)], h: a name's height, col }; on(i, how much)
  function signs(set, o, par) {
    const n = o.list.length, CW = 512, CH = 64, cols = 4, rows = Math.ceil(n / cols), cv = document.createElement('canvas'); cv.width = CW * cols; cv.height = CH * rows; const g2 = cv.getContext('2d'); g2.fillStyle = '#000'; g2.fillRect(0, 0, cv.width, cv.height); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    o.list.forEach(([t], i) => { let px = 44; g2.font = `700 ${px}px B612, sans-serif`; while (g2.measureText(t).width > CW - 24 && px > 20) g2.font = `700 ${px -= 2}px B612, sans-serif`; g2.fillText(t, (i % cols + .5) * CW, (Math.floor(i / cols) + .53) * CH); });
    const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 8; (set.own = set.own || []).push(tx); const A = new Float32Array(4 * n), B = new Float32Array(3 * n), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    o.list.forEach(([, p, l], i) => { A.set([...p, l || 0], 4 * i); B.set([i % cols / cols, Math.floor(i / cols) / rows, 1], 3 * i); }); const bA = new THREE.InstancedBufferAttribute(B, 3); bA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', bA); g.instanceCount = n;
    const m = new THREE.Mesh(g, mat(set, `attribute vec4 iA; attribute vec3 iB; uniform vec3 uSz; uniform vec2 uCl; varying vec2 vU; varying float vB; ${HAZE} void main() { float a = iA.w * 1.5708; vec3 p = iA.xyz + vec3(position.x * uSz.x, position.y * uSz.y * cos(a), -position.y * uSz.y * sin(a)); vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vU = iB.xy + vec2(position.x + .5, .5 - position.y) * uCl; vB = iB.z * (1. - vHz * .75); if (iB.z < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; uniform vec3 uCol; uniform sampler2D uTx; varying vec2 vU; varying float vB; ${FIN} void main() { float a = texture2D(uTx, vU).r; if (a < .12) discard; gl_FragColor = vec4(uCol * a * vB * uA * uA, 0.); }`, { uSz: { value: V3([o.h * CW / CH, o.h, 0]) }, uCl: { value: new THREE.Vector2(1 / cols, 1 / rows) }, uCol: { value: V3(rgb(o.col || '#dfe6f4')) }, uTx: { value: tx } }, {})); Object.assign(m.material, ADD, { depthWrite: true }); m.frustumCulled = false; m.renderOrder = 4; m.name = 'names';   // (its depth too: the page's lens would blur it with what lies behind)
    (par || set.group).add(m);
    return { m, on(i, v) { B[3 * i + 2] = v; bA.needsUpdate = true; } };
  }
  // letters written in ink on round things, always towards the eye: put(i, which of the texts, place, how much); near: how far before its place towards the eye (what covers the thing covers its letter)
  function inks(set, o, par) {
    const n = o.n, W = o.text.length, cv = document.createElement('canvas'); cv.width = 128 * W; cv.height = 128; const g2 = cv.getContext('2d'), draw = () => { g2.fillStyle = '#000'; g2.fillRect(0, 0, cv.width, 128); g2.fillStyle = '#fff'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '700 104px B612, sans-serif'; o.text.forEach((t, i) => g2.fillText(t, 128 * (i + .5), 70)); };
    draw(); const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4; (set.own = set.own || []).push(tx); const A = new Float32Array(4 * n), B = new Float32Array(2 * n), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const bA = new THREE.InstancedBufferAttribute(A, 4), bB = new THREE.InstancedBufferAttribute(B, 2); bA.setUsage(THREE.DynamicDrawUsage); bB.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', bA); g.setAttribute('iB', bB); g.instanceCount = n;
    const m = new THREE.Mesh(g, mat(set, `attribute vec4 iA; attribute vec2 iB; uniform vec2 uSz; varying vec2 vU; varying float vB; void main() { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(iA.xyz, 1.); mv.xyz += normalize(-mv.xyz) * uSz.y * sc; mv.xy += position.xy * uSz.x * sc * iB.y; gl_Position = projectionMatrix * mv; vU = vec2((iB.x + position.x + .5) / ${W}., .5 - position.y); vB = iA.w; if (iA.w < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; uniform vec3 uCol; uniform sampler2D uTx; varying vec2 vU; varying float vB; void main() { float a = smoothstep(.25, .75, texture2D(uTx, vU).r) * vB * uA * uA; if (a < .02) discard; gl_FragColor = vec4(uCol * a, a); }`, { uSz: { value: new THREE.Vector2(o.h * 1.23, o.near || 0) }, uCol: { value: V3(rgb(o.col || '#070b16')) }, uTx: { value: tx } }, {})); Object.assign(m.material, OVER, { depthWrite: true, blendDst: THREE.OneMinusSrcAlphaFactor }); m.frustumCulled = false; m.renderOrder = 7; m.name = 'inks'; (par || set.group).add(m); let fresh = false;
    return { m, put(i, k, x, y, z, v, size = 1) { A[4 * i] = x; A[4 * i + 1] = y; A[4 * i + 2] = z; A[4 * i + 3] = v; B[2 * i] = k; B[2 * i + 1] = size; }, done(any) { m.visible = any !== false; if (!fresh && font()) { fresh = true; draw(); tx.needsUpdate = true; } bA.needsUpdate = bB.needsUpdate = true; } };
  }
  // short texts in light, each letter in its own colour, always towards the eye: o: { list: [[[letter, colour] ..], [x, y, z]], h: a letter's height }; on(i, how much)
  function words(set, o, par) {
    const n = o.list.length, W = Math.max(...o.list.map(w => w[0].length)), cv = document.createElement('canvas'); cv.width = 48 * W; cv.height = 64 * n; const g2 = cv.getContext('2d'), draw = () => { g2.fillStyle = '#000'; g2.fillRect(0, 0, cv.width, cv.height); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '700 52px B612, sans-serif'; o.list.forEach(([w], i) => { const wide = w.map(([c]) => (c === ' ' ? 12 : g2.measureText(c).width + 4)); let x = 24 * W - wide.reduce((a, b) => a + b, 0) / 2; w.forEach(([c, col], k) => { g2.fillStyle = col; g2.fillText(c, x + wide[k] / 2, 64 * i + 35); x += wide[k]; }); }); };
    draw(); const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 4; (set.own = set.own || []).push(tx); const A = new Float32Array(4 * n), B = new Float32Array(n), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    o.list.forEach(([, p], i) => { A.set([...p, 0], 4 * i); B[i] = i; }); const bA = new THREE.InstancedBufferAttribute(A, 4); bA.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', bA); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 1)); g.instanceCount = n;
    const m = new THREE.Mesh(g, mat(set, `attribute vec4 iA; attribute float iB; uniform vec2 uSz; varying vec2 vU; varying float vB; ${HAZE} void main() { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(iA.xyz, 1.); mv.xy += position.xy * uSz * sc; haze(mv); gl_Position = projectionMatrix * mv; vU = vec2(position.x + .5, (iB + .5 - position.y) / ${n}.); vB = iA.w * (1. - vHz * .6); if (iA.w < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; uniform sampler2D uTx; varying vec2 vU; varying float vB; ${FIN} void main() { vec3 a = texture2D(uTx, vU).rgb, b = texture2D(uTx, vU, 2.6).rgb; float h = smoothstep(.02, .26, max(b.r, max(b.g, b.b))) * .72; if (max(h, max(a.r, max(a.g, a.b))) < .03) discard; gl_FragColor = vec4(a * vB * uA * uA * 1.25, h * min(1., vB * 1.2) * uA); }`, { uSz: { value: new THREE.Vector2(o.h * .75 * W * 1.25, o.h * 1.25) }, uTx: { value: tx } }, {})); Object.assign(m.material, OVER, { depthWrite: true, blendDst: THREE.OneMinusSrcAlphaFactor });   // (a soft dark edge round each letter: it reads in front of a bright branch, too)
    m.frustumCulled = false; m.renderOrder = 5; m.name = 'words'; (par || set.group).add(m); let fresh = false;
    return { m, on(i, v) { A[4 * i + 3] = v; }, done() { let any = false; for (let i = 0; i < n; i++) if (A[4 * i + 3] > .004) any = true; m.visible = any; if (!fresh && font()) { fresh = true; draw(); tx.needsUpdate = true; } bA.needsUpdate = true; } };
  }
  // fine lines that point: from a label's place to what it names, with a dot at the end; drawn out while its label comes, drawn in as it goes. Or a mark of its own (on)
  //   items: { key: the label's place (anchors), a: from, b: to, dash, dot (its size), w (half its width), col, on: P => 0..1 (else: as the story's label at that place shows) }
  function pins(set, name, items, par) {
    const n = items.length, A = new Float32Array(4 * n), B = new Float32Array(4 * n), O = new Float32Array(4 * n), g = new THREE.InstancedBufferGeometry(), q = [0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 1], at = [], own = items.map(() => null); let had = -1;
    g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex([0, 1, 2, 1, 3, 2, 4, 5, 6, 5, 7, 6]); items.forEach((e, i) => { A.set([...e.a, e.w || .0016], 4 * i); B.set([...e.b, e.dot === undefined ? .013 : e.dot], 4 * i); O.set([0, ...rgb(e.col || '#e9eef8')], 4 * i); });
    for (const [k, a] of [['iA', A], ['iB', B], ['iO', O]]) { const t = new THREE.InstancedBufferAttribute(a, 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, t); at.push(t); } const D = new Float32Array(items.map(e => e.dash || 0)); g.setAttribute('iD', new THREE.InstancedBufferAttribute(D, 1)); g.instanceCount = n;
    const m = show(set, new THREE.Mesh(g), soft => mat(set, `attribute vec4 iA, iB, iO; attribute float iD; uniform float uHalf; varying vec3 vC, vD; void main() { vec4 a = modelViewMatrix * vec4(iA.xyz, 1.), b = modelViewMatrix * vec4(iB.xyz, 1.); float o = smoothstep(0., 1., iO.x), sc = length(modelViewMatrix[0].xyz); vC = iO.yzw; vec4 p; if (position.z < .5) { p = mix(b, a, position.x * o); vec3 s = normalize(cross(b.xyz - a.xyz, p.xyz)); p.xyz += s * position.y * max(iA.w * sc, -p.z * .8 / (uHalf * projectionMatrix[1][1])); vD = vec3(position.x * o * length(iB.xyz - iA.xyz) * iD, 0., 0.); } else { p = b; p.xy += position.xy * iB.w * sc * smoothstep(0., .4, o); vD = vec3(position.xy, 1.); } gl_Position = projectionMatrix * p; if (iO.x < .004) gl_Position = vec4(2., 2., 2., 1.); }`, `uniform float uA; varying vec3 vC, vD; ${FIN} void main() { if (vD.z > .5) { float d = length(vD.xy); if (d > 1. || (d > .56 && d < .74)) discard; } else if (vD.x > 0. && fract(vD.x) > .56) discard;
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  gl_FragColor = fin(dusk(vC * .8, uA), 1.); }`, {}, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} })); m.name = 'pins'; if (par) par.add(m);
    // (a place that moves: set its ends with put, then tick)
    return { m, put(i, a, b) { if (a) A.set(a, 4 * i); if (b) B.set(b, 4 * i); at[0].needsUpdate = at[1].needsUpdate = true; }, tick(P) {
      const story = typeof APP !== 'undefined' && APP.mode === 'story' && typeof storyT === 'function', ts = story ? storyT(APP.t) : 0; if (story && had !== storyLabels().length) { had = storyLabels().length; items.forEach((e, i) => { own[i] = e.on ? null : storyLabels().filter(L => L.set === name && L.at === e.key); }); }
      let any = false; for (let i = 0; i < n; i++) { let o = 0; if (items[i].on) o = items[i].on(P); else if (story && own[i]) for (let k = 0; k < own[i].length; k++) { const L = own[i][k]; o = Math.max(o, Math.min(1, Math.max(0, Math.min((ts - L.tIn) / .6, (L.tOut - ts) / .5)))); } O[4 * i] = o; any = any || o > .004; } m.visible = any; if (any) at[2].needsUpdate = true; } };
  }
  // a mesh of a set that fades: the plain material while the set is whole, the dissolving one between (both compiled at the load)
  function show(set, mesh, make) {
    const a = make(false), b = make(true); mesh.material = a; mesh.userData.alt = [b]; mesh.frustumCulled = false; (set.swap = set.swap || []).push([mesh, a, b]); set.group.add(mesh);
    if (!set.swapOn) { set.swapOn = true; const was = set.setAlpha; set.setAlpha = x => { was(x); const soft = x < .995; for (const s of set.swap) s[0].material = soft ? s[2] : s[1]; }; }
    return mesh;
  }
  // o: { ball: Float32Array(4n), tint: Uint8Array(4n) (square roots of linear colours; the room), light: Uint8Array(2n), glow, grow }
  function balls(set, o) {
    const g = new THREE.BufferGeometry(), n = o.ball.length / 4; const at = new THREE.BufferAttribute(o.ball, 4); g.setAttribute('position', at); g.setAttribute('aBall', at); g.setAttribute('aTint', new THREE.BufferAttribute(o.tint, 4, true)); g.setAttribute('aLt', new THREE.BufferAttribute(o.light, 2, true)); g.setDrawRange(0, n);
    const m = new THREE.Points(g, mat(set, BALL_V, BALL_F, { uGlow: { value: o.glow || 0 }, uGrow: { value: 1 } }, { cover: true, defines: o.bump ? { BUMP: 1 } : {} })); m.frustumCulled = false; set.group.add(m); return m;
  }

  // ============================================================= the files ==
  // the triangles' corners as src/models/kit.py steps_ wrote them: how far each lies behind (even) or before (odd) the next new one, 7 bits a byte
  const corners = (f, m) => { if (m.ia) return m.ia; const a = m.ia = new (m.big ? Uint32Array : Uint16Array)(m.i), b = new Uint8Array(f.buf, f.at + m.ix, m.ib); for (let i = 0, p = 0, hi = 0; i < a.length; i++) { let q = b[p++], c = q & 127, s = 7; while (q > 127) { q = b[p++]; c |= (q & 127) << s; s += 7; } const x = hi - (c & 1 ? -(c + 1) / 2 : c / 2); a[i] = x; if (x >= hi) hi = x + 1; } return a; };
  const F = {}, KIND = { int16: Int16Array, uint8: Uint8Array, float32: Float32Array, uint16: Uint16Array, int32: Int32Array, uint32: Uint32Array, int8: Int8Array };
  function need(...names) {
    let ok = true;
    for (const n of names) {
      if (!F[n]) { const f = F[n] = {}; fetch(pkgUrl('data/' + n + '.bin')).then(r => { if (!r.ok) throw new Error(n + '.bin: HTTP ' + r.status); return r.arrayBuffer(); }).then(b => { f.head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, new DataView(b).getUint32(4, true)))); f.at = 8 + new DataView(b).getUint32(4, true); f.buf = b; }).catch(e => { f.err = e; }); }
      if (F[n].err) { const e = F[n].err; delete F[n]; throw e; }
      if (!F[n].buf) ok = false;
    }
    return ok;
  }
  // pictures packed in a file (WebP), decoded while the story loads (from The living tissue, packages/topo3d on its branch): one number a pixel (R8).
  // o: { near: numbers that are names, not to be mixed; rgb: a colour picture (square roots of linear colours) }
  const PT = {};
  function pics(n, list) {
    let ok = true;
    for (const [k, o] of list) {
      const id = n + '/' + k; let p = PT[id];
      if (!p) { p = PT[id] = {}; createImageBitmap(new Blob([array(n, k)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.premultiplyAlpha = false; if (!(o && o.rgb)) t.format = THREE.RedFormat; t.unpackAlignment = 1; if (o && o.near) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; } else t.anisotropy = HI ? 8 : 4; if (o && o.tile) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; p.t = t; }).catch(e => { p.err = e; }); }
      if (p.err) { const e = p.err; delete PT[id]; throw e; }
      if (!p.t) ok = false;
    }
    return ok;
  }
  const pic = (n, k) => PT[n + '/' + k].t;
  // everything a set draws, sent to the graphics card in the load and not in the frame that first shows it (its pictures, its meshes: drawn once, unseen, with a plain
  // material into a picture of one pixel); true while some is left
  const ST = { list: null, i: 0, rt: null, cam: null, mat: null };
  function settle(r, group) {
    if (!ST.list) { ST.list = []; ST.i = 0; group.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isLine) return; for (const m of [o.material, ...(o.userData.alt || [])]) for (const k in m.uniforms || {}) { const t = m.uniforms[k].value; if (t && t.isTexture && !t.isRenderTargetTexture && t.image && !ST.list.includes(t)) ST.list.push(t); } if (o.isMesh) ST.list.push(o); }); if (!ST.rt) { ST.rt = new THREE.WebGLRenderTarget(1, 1); ST.cam = new THREE.PerspectiveCamera(); ST.mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); } }
    const t0 = performance.now(), was = r.getRenderTarget(), xr = r.xr.enabled; r.xr.enabled = false;
    try { while (ST.i < ST.list.length && performance.now() - t0 < 30) { const o = ST.list[ST.i++]; if (o.isTexture) { r.initTexture(o); continue; } const m = o.material, v = o.visible, p = o.parent, k = o.children; o.material = ST.mat; o.visible = true; o.children = []; try { r.setRenderTarget(ST.rt); r.render(o, ST.cam); } finally { o.material = m; o.visible = v; o.parent = p; o.children = k; } } }
    catch (e) { ST.i = ST.list.length; } finally { r.setRenderTarget(was); r.xr.enabled = xr; }
    if (ST.i < ST.list.length) return true; ST.list = null; return false;
  }
  const array = (n, k) => { const f = F[n], a = f.head.arrays[k]; return new KIND[a.t](f.buf, f.at + a.o, a.n); };
  function geo(n, k) {
    const f = F[n], m = f.head.meshes[k], g = new THREE.BufferGeometry(), A = (T, o, c, norm) => new THREE.BufferAttribute(new T(f.buf, f.at + o, m.n * 4), 4, norm);
    g.setAttribute('aP', A(Int16Array, m.p, 4, true)); g.setAttribute('aN', A(Int8Array, m.nr, 4, true)); g.setAttribute('aCol', A(Uint8Array, m.co, 4, true)); g.setAttribute('aLit', A(Uint8Array, m.l, 4, true)); if (m.uv !== undefined) g.setAttribute('aUv', new THREE.BufferAttribute(new Uint16Array(f.buf, f.at + m.uv, m.n * 2), 2, true));
    g.setIndex(new THREE.BufferAttribute(corners(f, m), 1)); g.userData = { s: m.s, c: m.c }; return g;
  }
  // a copied shape: its corners, normals and colours, and the copies' places
  function copyGeo(shape, o) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(shape.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(shape.n), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(shape.c), 3)); g.setIndex(shape.i);
    for (const [k, w] of [['iP', 3], ['iD', 3], ['iS', 2], ['iL', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(o[k], w)); g.instanceCount = o.iP.length / 3; return g;
  }
  // a turned shape: rows of [r, z], sides round; bump(k, sides, row) a factor on r; colour a row
  function turned(rows, sides, col, bump) {
    const p = [], n = [], c = [], i = [], w = sides + 1;
    rows.forEach(([r, z], j) => {
      const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], tr = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tr, tz) || 1, q = rgb(Array.isArray(col) ? col[j] : col);
      for (let k = 0; k < w; k++) { const t = k / sides * Math.PI * 2, s = bump ? bump(k % sides, sides, j) : 1; p.push(r * s * Math.cos(t), r * s * Math.sin(t), z); n.push(tz / l * Math.cos(t), tz / l * Math.sin(t), -tr / l); c.push(...q); if (j && k < sides) { const x = (j - 1) * w + k, y = x + w; i.push(x, x + 1, y, x + 1, y + 1, y); } }
    });
    return { p, n, c, i };
  }

  // a ball as a shape to copy
  const sphere = (col, n) => { const rows = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; rows.push([Math.max(1e-4, Math.sin(t)), -Math.cos(t)]); } return turned(rows, 2 * n, col); };   // (rows run upwards: outwards is out)

  // the dive from one scale into the next: the set grows (z 0 to 1) or shrinks (0 to -1) while the point P of it comes to the middle
  // (big: how much, less in a headset, where nothing may come up to the head)
  const zoom = (set, z, P, big = 5) => { if (typeof XR !== 'undefined' && XR.on) big = Math.min(big, 2.2); const g = set.group, k = Math.exp(z * Math.log(big)), m = 1 - Math.min(Math.abs(z), 1), c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), x = P[0] * (m - k), y = P[1] * (m - k), w = P[2] * (m - k); g.scale.setScalar(k); g.position.set(c * x + n * w, y, c * w - n * x); };

  // ============================================================= the frame ==
  // t: the story's time; o: { linear (the lens draws after), half (half the picture's height, px), ar }
  function frame(t, o) { U.uT.value = t % 5000; U.uFin.value = o.linear ? 0 : 1; U.uAr.value = U.uArV.value = o.ar ? 1 : 0; U.uHalf.value = o.half; U.uExp.value = o.exp === undefined ? 1 : o.exp; U.uDet.value = o.det === undefined ? 1 : o.det; }
  // the finer models are a computer's; a headset and a phone take the lighter ones
  const hi = () => HI, mol = HI ? 'mols_hi' : 'mols';   // (the molecules' file)
  // a cubic curve between a and d, pulled towards b and c
  class Bez extends THREE.Curve { constructor(a, b, c, d) { super(); this.v = [a, b, c, d]; } getPoint(t, o = new THREE.Vector3()) { const [a, b, c, d] = this.v, s = 1 - t; return o.copy(a).multiplyScalar(s * s * s).addScaledVector(b, 3 * s * s * t).addScaledVector(c, 3 * s * t * t).addScaledVector(d, t * t * t); } }
  return { Bez, U, pics, pic, settle, pict, glows, beams, ADD, OVER, hi, mol, rgb, lin, zoom, need, file: n => F[n].head, array, geo, solid, wallSolid, lamps, copies, copyGeo, turned, sphere, show, mols, row, threads, pins, signs, inks, words, font, balls, mat, uni, frame, GLSL: { ROUND, SWAY, FIN, LIGHT, HAZE }, V3, drop() { if (ST.rt) { ST.rt.dispose(); ST.mat.dispose(); ST.rt = null; } ST.list = null; for (const k in F) delete F[k]; for (const k in PT) { const t = PT[k].t; if (t) { t.dispose(); if (t.image && t.image.close) t.image.close(); } delete PT[k]; } } };
})();
// What stands behind: a dark, quiet room. A little cool light high up and far away, warmer and darker towards the floor; in AR (your own room behind it)
// nothing. k: how much of it shows (a set's `back`).
const BACK = { on: null, k: { value: 1 }, make(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({ uK: BACK.k }, LK.U),
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uK; ${LK.GLSL.FIN}
void main() { vec3 d = normalize(vD); vec3 c = mix(vec3(.0030, .0030, .0062), vec3(.0060, .0086, .0165), smoothstep(-.35, .75, d.y)); float a = max(0., dot(d, normalize(vec3(-.55, .42, -.72)))), b = max(0., dot(d, normalize(vec3(.72, -.05, -.62)))); c += uK * (vec3(.010, .017, .030) * pow(a, 6.) + vec3(.013, .008, .010) * pow(b, 5.)); c += (grid(gl_FragCoord.xy) - .5) * .0008; gl_FragColor = fin(c, 1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), m); s.renderOrder = -100; s.frustumCulled = false; scene.add(s); BACK.on = s;
}, frame(t, ar) { if (BACK.on) BACK.on.visible = !ar; } };

// The page's lens: what a camera adds to the picture, on a page only. The scene is drawn linear into a target of our own;
// then what is out of focus is blurred, bright things glow a little, and the film curve, a vignette and a fine grain
// finish it. Nothing of it is needed to read the picture; a headset draws none of it, and whatever fails the frame is
// drawn straight (LENS.draw says false).
//   LENS.draw(renderer, scene, camera, focus, t)   true: it drew the frame
//   LENS.step   3 all, 2 a lighter blur, 1 glow and grade only, 0 off; LENS.auto: steps down by itself where frames are slow
//   LENS.warm(renderer)   compiles one program a call, true while there are more; LENS.dispose()
const LENS = (() => {
  const T = { ok: true, w: 0, h: 0, rt: null, half: null, blur: null, glow: [], aim: null, turn: 0, at: -1, foc: 0, ms: 0, ps: null, sc: null, cam: null, tri: null, i: 0 }, SZ = new THREE.Vector2(), MAXPX = 2.6e6;
  const L = { step: 3, auto: true, aperture: 1, glow: 1, grade: 1, mid: new THREE.Vector2(.5, .5), sky: .1, why: '', slow: 0, last: 0, n: 0 };
  const VS = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  // where it is sharp: about as far as the story asks (uLens.y), drawn to what really stands in the middle of the picture (a block's face, not the block's heart): the middle's
  // places, each by its nearness; what lies far behind counts for nothing. Kept in a picture of one point as a share of the story's own distance, and it glides there
  // (uK: how much of the way in this frame), as a camera operator's hand would: a thread that crosses the middle does not pull it
  const VS_AIM = `varying float vFo; uniform sampler2D uDep, uB; uniform vec4 uLens; uniform vec2 uNF, uMid; uniform float uK;
void main() { gl_Position = vec4(position.xy, 0., 1.); float s = 0., w = 0., f = uLens.y;
  for (int i = 0; i < 63; i++) { vec2 g = vec2(float(i % 9) - 4., float(i / 9) - 3.) / vec2(4., 3.); float d = textureLod(uDep, uMid + g * vec2(.22, min(.26, uMid.y * .52)), 0.).r * 2. - 1., z = 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)), k = exp(-dot(g, g) * 1.2) * smoothstep(1.9, 1.35, z / f); s += k / max(z, f * .2); w += k; }
  float r = mix(1., w / max(s, 1e-5) / f, .85 * smoothstep(.0, 8., w)); vFo = uK > .999 ? r : mix(textureLod(uB, vec2(.5), 0.).r, r, uK); }`;
  const VS_HALF = `varying vec2 vUv; varying float vFo; uniform sampler2D uB; uniform vec4 uLens; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); vFo = uLens.y * textureLod(uB, vec2(.5), 0.).r; }`;
  const HEAD = `varying vec2 vUv; uniform sampler2D uPic, uDep, uB, uG; uniform vec4 uPx, uLens; uniform vec2 uNF; uniform float uSky, uT, uGlow, uOn;/*F*/
float dist(vec2 u) { float d = texture2D(uDep, u).r * 2. - 1.; return 2. * uNF.x * uNF.y / (uNF.y + uNF.x - d * (uNF.y - uNF.x)); }
float coc(float z) { float c = uLens.x * (z - uLens.y) / max(z, .02) * (z > uNF.y * .9 ? uSky : 1.); return clamp(sign(c) * max(abs(c) - uLens.w, 0.), -uLens.z, uLens.z); }   // (px of the half picture; behind the focus above 0)
vec3 ok(vec3 c) { return dot(c, vec3(1.)) < 1e4 ? clamp(c, 0., 24.) : vec3(0.); }
`;
  const FS = {
    aim: 'varying float vFo; void main() { gl_FragColor = vec4(vFo, 0., 0., 1.); }',
    // half size: colour, and how far out of focus: the nearest of four, so that a near thing's edge keeps its blur
    half: HEAD.replace('/*F*/', ' varying float vFo;').replace('z - uLens.y', 'z - vFo') + `void main() { vec2 o = uPx.zw * .5; vec3 c = vec3(0.); float k = 0., w = 0.; for (int i = 0; i < 4; i++) { vec2 u = vUv + o * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); vec4 pq = texture2D(uPic, u); vec3 q = ok(pq.rgb) * (1. - .85 * clamp(pq.a - 1., 0., 1.)); float z = coc(dist(u)), a = 1. / (1. + max(q.r, max(q.g, q.b))); c += q * a; w += a; if (i == 0 || z < k) k = z; } gl_FragColor = vec4(c / w, k); }`,
    // the blur: places on a spiral; a place counts where its own blur reaches this pixel (what is behind never spreads over what is sharp)
    blur: HEAD + `uniform float uN; void main() { vec4 m = texture2D(uPic, vUv); float own = abs(m.a), W = 1., an = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283; vec3 c = m.rgb; float near = 0.;
  for (int i = 1; i < 44; i++) { if (float(i) >= uN) break; float r = sqrt(float(i) / uN), t = float(i) * 2.39996 + an; vec4 q = texture2D(uPic, vUv + vec2(cos(t), sin(t)) * r * uLens.z * uPx.zw); float R = r * uLens.z, reach = q.a > m.a ? min(abs(q.a), max(own, .5)) : abs(q.a), w = smoothstep(R - 1., R + 1., reach); c += q.rgb * w; W += w; if (q.a < 0.) near = max(near, w * min(-q.a / 3., 1.)); }
  gl_FragColor = vec4(c / W, max(smoothstep(.35, 1.4, own), near)); }`,
    // the blur's grain, taken out: its places are turned from pixel to pixel so that nine neighbours together make one full disc
    calm: HEAD + `void main() { vec3 c = vec3(0.); float a = 0., W = 0.; for (int i = 0; i < 9; i++) { vec4 q = texture2D(uPic, vUv + (vec2(float(i % 3), float(i / 3)) - 1.) * uPx.zw); float w = q.a + .02; c += q.rgb * w; a += q.a; W += w; } gl_FragColor = vec4(c / W, min(a / 9., texture2D(uPic, vUv).a * 1.5 + .25 * step(.5, a / 9.))); }`,
    down: HEAD + `uniform float uFirst; void main() { vec2 o = uPx.zw; vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 13; i++) { vec2 d = i < 9 ? vec2(float(i % 3) - 1., float(i / 3) - 1.) * 2. : vec2(i % 2 == 0 ? -1. : 1., i < 11 ? -1. : 1.); float k = i < 9 ? (i == 4 ? .125 : (i % 2 == 0 ? .03125 : .0625)) : .125; vec3 q = ok(texture2D(uPic, vUv + d * o).rgb); if (uFirst > .5) { float l = max(q.r, max(q.g, q.b)); q *= smoothstep(.55, 1.8, l) / (1. + .25 * l); } c += q * k; w += k; } gl_FragColor = vec4(c / w, 1.); }`,
    up: HEAD + `void main() { vec2 o = uPx.zw; vec3 c = texture2D(uPic, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 s = vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.); c += texture2D(uPic, vUv + s * o).rgb + texture2D(uPic, vUv + vec2(s.x * (i < 2 ? 1. : 0.), s.y * (i < 2 ? 0. : 1.)) * o * 1.).rgb * 2.; } gl_FragColor = vec4(c / 16. + texture2D(uB, vUv).rgb, 1.); }`,
    // (right beside something sharp the half picture knows only the sharp thing: there each point asks its own depth, and takes the blurred ground from a few points further out)
    end: HEAD.replace('z - uLens.y', 'z - fo').replace('/*F*/', ' uniform sampler2D uAim; float fo = 1.;') + `float far(vec2 u) { return smoothstep(.35, 1.4, coc(dist(u))); }
void main() { vec4 s = texture2D(uPic, vUv); vec3 c = ok(s.rgb); float a = s.a; if (uOn > .5) { vec4 b = texture2D(uB, vUv); b.a *= 1. - .85 * clamp(s.a - 1., 0., 1.); fo = uLens.y * textureLod(uAim, vec2(.5), 0.).r; vec2 px = uPx.zw; float e = (.5 * far(vUv) + .125 * (far(vUv + vec2(px.x, 0.)) + far(vUv - vec2(px.x, 0.)) + far(vUv + vec2(0., px.y)) + far(vUv - vec2(0., px.y)))) * (1. - clamp(s.a - 1., 0., 1.));
  vec3 p0 = c; c = mix(c, b.rgb, b.a);
  if (e > b.a + .01) { vec4 g = vec4(0.); float fr = 0.; for (int i = 0; i < 12; i++) { float t = float(i) * 2.39996; vec2 u = vUv + vec2(cos(t), sin(t)) * (2.5 + float(i) * .5) * px; vec4 q = texture2D(uB, u); float w = q.a * q.a * far(u); g += vec4(q.rgb * w, w); fr = max(fr, smoothstep(.1, .5, -coc(dist(u)))); } c = mix(c, mix(p0, g.rgb / max(g.a, 1e-3), e), smoothstep(.01, .30, e - b.a) * smoothstep(.2, 1., g.a) * (1. - fr)); }
  // (a lamp, marked by its alpha above 1, stays sharp whatever stands behind it)
  a = max(a, b.a * step(.004, dot(b.rgb, vec3(1.)))); }
  c += texture2D(uG, vUv).rgb * uGlow; vec2 q = vUv - .5; c *= 1. - .42 * smoothstep(.12, .62, dot(q, q) * 1.35);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06);
  float l = dot(c, vec3(.3, .5, .2)); c = mix(c, c * vec3(.985, 1., 1.03), (1. - l) * .8);
  float n = fract(sin(dot(floor(gl_FragCoord.xy) + mod(floor(uT * 24.), 97.) * vec2(3.7, 9.1), vec2(12.9898, 78.233))) * 43758.5453); gl_FragColor = vec4(c + (n - .5) * .018 * (.4 + .6 * (1. - l)) , 1.); }`,
  };
  const V4 = () => ({ value: new THREE.Vector4() });
  function programs() {
    if (T.ps) return; T.ps = {}; T.U = { uPic: { value: null }, uDep: { value: null }, uB: { value: null }, uG: { value: null }, uAim: { value: null }, uPx: V4(), uLens: V4(), uNF: { value: new THREE.Vector2() }, uT: { value: 0 }, uGlow: { value: 0 }, uOn: { value: 0 }, uN: { value: 32 }, uFirst: { value: 0 }, uK: { value: 1 }, uMid: { value: L.mid }, uSky: { value: .1 } };
    for (const k in FS) T.ps[k] = new THREE.ShaderMaterial({ uniforms: T.U, vertexShader: k === 'half' ? VS_HALF : k === 'aim' ? VS_AIM : VS, fragmentShader: FS[k], depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); T.tri = new THREE.Mesh(g, T.ps.end); T.tri.frustumCulled = false; T.sc = new THREE.Scene(); T.sc.add(T.tri); T.cam = new THREE.Camera();
  }
  const target = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; };
  function sizes(r) {
    r.getDrawingBufferSize(SZ); let w = SZ.x, h = SZ.y; const k = Math.min(1, Math.sqrt(MAXPX / Math.max(1, w * h))); w = Math.max(2, Math.round(w * k)); h = Math.max(2, Math.round(h * k)); if (T.rt && T.w === w && T.h === h) return; drop(); T.w = w; T.h = h;
    T.rt = target(w, h, { depthBuffer: true, samples: 4 }); T.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); T.half = target(w >> 1, h >> 1); T.blur = target(w >> 1, h >> 1); T.aim = [0, 1].map(() => target(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); T.at = -1; T.glow = []; for (let i = 0; i < 5; i++) T.glow.push([target(w >> (i + 1), h >> (i + 1)), target(w >> (i + 1), h >> (i + 1))]);
  }
  function drop() { for (const t of [T.rt, T.half, T.blur, ...(T.aim || []), ...T.glow.flat()]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); } T.rt = T.half = T.blur = T.aim = null; T.glow = []; T.w = 0; }
  function pass(r, k, to, pic, b) { const U = T.U, i = pic.image || {}; U.uPic.value = pic; U.uB.value = b || null; const w = i.width || T.w, h = i.height || T.h; U.uPx.value.set(w, h, 1 / w, 1 / h); T.tri.material = T.ps[k]; r.setRenderTarget(to); r.render(T.sc, T.cam); }
  // frames slower than 24 ms for a second and a half: a step lower; never up again by itself
  function pace(now) { const d = now - L.last; L.last = now; if (!L.auto || d <= 0 || d > 400) return; L.n++; if (L.n < 90) return; L.slow = L.slow * .96 + (d > 24 ? 1 : 0) * .04; if (L.slow > .8 && L.step > 1) { L.step--; L.slow = 0; L.n = 0; } }
  L.draw = (r, scene, cam, focus, t) => {
    if (!T.ok || !L.step) return false;
    try {
      pace(performance.now()); programs(); sizes(r); const U = T.U, was = r.getRenderTarget(), H = T.h >> 1, blur = L.step > 1 && L.aperture > .01;
      r.setRenderTarget(T.rt); r.render(scene, cam);
      U.uDep.value = T.rt.depthTexture; U.uNF.value.set(cam.near, cam.far); U.uT.value = t % 1000; U.uSky.value = L.sky; U.uLens.value.set(H * .030 * L.aperture, focus, Math.min(15, H * .030), .35);
      if (blur) {   // (a jump in the story, or a cut to another scene: the focus is there at once)
        const now = performance.now(), ds = t - T.at, dt = ds > 1e-4 ? ds : Math.min((now - T.ms) / 1000, .1), cut = T.at < 0 || ds < -.001 || ds > .6 || Math.abs(focus / T.foc - 1) > .25; T.at = t; T.ms = now; T.foc = focus;
        U.uK.value = cut ? 1 : 1 - Math.exp(-dt / .45); T.turn = 1 - T.turn; pass(r, 'aim', T.aim[T.turn], T.rt.texture, T.aim[1 - T.turn].texture);
        pass(r, 'half', T.half, T.rt.texture, T.aim[T.turn].texture); U.uAim.value = T.aim[T.turn].texture; U.uN.value = L.step > 2 ? 44 : 22; pass(r, 'blur', T.blur, T.half.texture); pass(r, 'calm', T.half, T.blur.texture); }
      U.uFirst.value = 1; T.glow.forEach((g, i) => { pass(r, 'down', g[0], i ? T.glow[i - 1][0].texture : T.rt.texture); U.uFirst.value = 0; });
      for (let i = T.glow.length - 2; i >= 0; i--) pass(r, 'up', T.glow[i][1], i === T.glow.length - 2 ? T.glow[i + 1][0].texture : T.glow[i + 1][1].texture, T.glow[i][0].texture);
      U.uG.value = T.glow[0][1].texture; U.uGlow.value = .085 * L.glow; U.uOn.value = blur ? 1 : 0; pass(r, 'end', was, T.rt.texture, blur ? T.half.texture : null); r.setRenderTarget(was); return true;
    } catch (e) { T.ok = false; L.why = String(e && e.message || e); console.error(e); r.setRenderTarget(null); return false; }
  };
  L.warm = r => { programs(); const ks = Object.keys(T.ps); if (T.i >= ks.length) return false; T.tri.material = T.ps[ks[T.i++]]; try { r.compile(T.sc, T.cam); } catch (e) { return false; } return true; };
  L.dispose = () => { drop(); if (T.ps) for (const k in T.ps) T.ps[k].dispose(); if (T.tri) T.tri.geometry.dispose(); T.ps = null; T.i = 0; };
  return L;
})();

// The sea's light. A helpers file, not a set. One function says how bright the water is in every direction, and everything in the scene uses the same one: the
// water behind the fish (WATER.dome), what a fish's silver side mirrors, the haze a far thing sinks into. So a fish swimming upright mirrors the blue beside it
// and is hard to see (Denton 1970, how fish hide), and a fish that rolls mirrors the bright surface: a flash.
//   WATER.GLSL   sea(d): the water's light from the direction d; caust(p): the net of light the waves throw on what is below them; fog(c, p, V): the haze
//   WATER.U      its uniforms: uT (the sea's own time, which slows down with the fish), uSun (towards the sun as seen from under water), uTop (how high the surface is above the scene's middle), uSea (0: no water, your own room)
const WATER = (() => {
  const { FIN } = LK.GLSL, U = { uSun: { value: new THREE.Vector3(.34, .84, -.42).normalize() }, uTop: { value: 7.5 }, uSea: { value: 1 }, uDim: { value: 1 }, uT: { value: 0 } };
  const SEA = `uniform vec3 uSun; uniform float uTop, uSea, uDim;
vec3 sea(vec3 d) {
  float y = d.y, s = max(dot(d, uSun), 0.), s2 = s * s, s8 = s2 * s2 * s2 * s2;
  vec3 c = mix(vec3(.0016, .0105, .0300), vec3(.0062, .0560, .1230), smoothstep(-.95, .10, y));
  c = mix(c, vec3(.016, .165, .300), smoothstep(-.05, .62, y)); c = mix(c, vec3(.050, .33, .47), smoothstep(.45, 1., y));
  return c + vec3(.10, .36, .42) * s2 * s2 * .32 + vec3(.42, .92, .94) * s8 * s8 * .75 + vec3(1.5, 1.6, 1.4) * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s8 * s2 * 1.6;
}
float h21(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }
float caust(vec2 p, float t) { vec2 q = p * 1.5; q += .55 * vec2(vn(q * .9 + t * .35), vn(q * .9 + 7.3 - t * .31)); float a = 1. - abs(2. * vn(q + vec2(t * .28, -t * .2)) - 1.), b = 1. - abs(2. * vn(q * 1.37 + 3.1 - vec2(t * .22, t * .30)) - 1.); a *= a; b *= b; return a * a * b * 3.4 + a * b * .35; }
`;
  // the haze: red goes first, then green; far away only the water itself is left
  const FOG = `vec3 fog(vec3 c, float l, vec3 d) { vec3 a = exp(-l * vec3(.130, .062, .050) * uSea); return c * a + sea(d) * uDim * (1. - a); }
`;
  // the water behind everything: from below, the surface with its waves (within about 49 degrees of straight up the sky comes through, outside it the surface is a mirror
  // of the dark water below), the shafts of light that the waves send down along the sun's way
  const DOME_F = `varying vec3 vD; uniform vec3 uEye; uniform float uA, uT; ${FIN}${SEA}
// how steep the surface is at p: seven waves with sharp crests, long across the wind, from five metres down to a hand; those finer than a pixel (fw) left out
vec2 wave(vec2 p, float t, float fw) { const vec2 W = vec2(.83, .56); vec2 q = vec2(dot(p, W), dot(p, vec2(-W.y, W.x)) * .52), g = vec2(0.), D = vec2(1., 0.); float k = 1.15, s = .27;
  for (int i = 0; i < 7; i++) { float x = dot(D, q) * k + t * sqrt(9.8 * k) * .8 + float(i) * 1.7, a = exp(sin(x) - 1.) * cos(x); g += D * a * s / (1. + fw * fw * k * k * .6); q -= D * a * .34 / k; k *= 1.62; s *= .93; D = mat2(-.42, .9075, -.9075, -.42) * D; }
  g.y *= .52; return vec2(g.x * W.x - g.y * W.y, g.x * W.y + g.y * W.x); }
void main() {
  vec3 d = normalize(vD); vec3 c = sea(d);
  float l = (uTop - uEye.y) / max(d.y, .045); vec2 p = uEye.xz + d.xz * l; float fw = length(fwidth(p)), far = exp(-max(l - 6., 0.) * .060) * smoothstep(.045, .16, d.y);
  if (far > .01 && l > 0.) {
    vec2 g = wave(p, uT, fw); vec3 n = normalize(vec3(g.x, 1., g.y)); float ct = dot(d, n), win = smoothstep(.655, .735, ct); vec3 r = refract(d, -n, 1.333), up = normalize(r + vec3(0., 1e-3, 0.)); float sg = max(dot(up, normalize(vec3(uSun.x * 1.33, .72, uSun.z * 1.33))), 0.);
    vec3 sky = mix(vec3(.30, .66, .74), vec3(.10, .42, .60), smoothstep(.05, .85, up.y)) + vec3(.9, .95, .85) * pow(sg, 9.) * .45 + vec3(2.8, 2.7, 2.2) * (pow(sg, 40.) * .8 + pow(sg, 320.) * 6.), under = sea(reflect(d, -n)) * .9 + vec3(.0, .012, .02);
    sky *= clamp(1. + 1.5 * dot(g, uSun.xz) + .5 * (g.x - g.y), .55, 1.7);   // (each slope gathers or thins the light)
    c = mix(c, mix(under, sky, win), far); }
  // the shafts: bright and dark by the direction round the sun
  float s = dot(d, uSun); vec3 e1 = normalize(cross(uSun, vec3(0., 0., 1.))), e2 = cross(uSun, e1); vec2 a = vec2(dot(d, e1), dot(d, e2)); float al = length(a) + 1e-4; vec2 u = a / al; float t = uT * .16;
  float r1 = vn(u * 9. + vec2(t, -t * .7)), r2 = vn(u * 23. + vec2(-t * 1.3, t)), r3 = vn(u * 61. + vec2(t * 1.7, t * .9)), ray = smoothstep(.30, .92, r1 * .5 + r2 * .34 + r3 * .22 * smoothstep(.1, .5, al)); ray *= ray; c += vec3(.050, .250, .300) * ray * smoothstep(-.45, .80, s) * smoothstep(1.02, .78, s) * smoothstep(.02, .30, al) * .95;
  c *= uDim; c += (grid(gl_FragCoord.xy) - .5) * .0016; gl_FragColor = fin(dusk(c, uA), 1.);
}`;
  function dome(set) {
    const u = { uA: set.uA, uEye: { value: new THREE.Vector3() }, ...U }, m = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({}, LK.U, u), vertexShader: 'varying vec3 vD; void main() { vD = mat3(modelMatrix) * normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * mat3(modelMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: DOME_F }));
    m.renderOrder = 40; m.frustumCulled = false; set.group.add(m); return { m, u };
  }
  return { U, GLSL: SEA + FOG, dome };
})();

// The school: 3,214 fish, each swimming by its neighbours alone. A helpers file, not a set (sets/sea.js draws it).
// Each fish turns the way the k fish nearest to it swim, keeps with them and a little off them (k: 1 to 12, 7 as a rule). No fish leads and none knows
// the school. Besides its neighbours a fish minds the shark near it, the school's place in the sea (a weak pull from outside it) and a slow round about the
// middle, as real schools mill. A warning: a fish that sees a neighbour start starts itself a moment later (REACT), once, then rests; so the start runs through
// the school along the lines of sight, and its speed comes out of that: test-data.mjs measures it. A live simulation: update depends on what came before.
const SCHOOL = (() => {
  const N = 3214, KM = 12, REACT = .025, REST = 1.6, CELL = .42, GX = 44, GY = 30, GZ = 44, NG = GX * GY * GZ;
  const f = n => new Float32Array(n), S = { N, KM, P: f(3 * N), D: f(3 * N), sp: f(N), roll: f(N), ph: f(N), al: f(N).fill(99), st: f(N), bend: f(N), size: f(N), seed: f(N), nb: new Uint16Array(KM * N), nk: new Uint8Array(N), k: 7, C: [0, 0, 0], R: 2.2, gap: .375, pull: .60, time: 0,
    shark: { on: 0, p: [99, 0, 0], d: [1, 0, 0] }, eye: null, look: null, warned: 0 };
  const E = f(3 * N), rs = f(N), cell = new Int32Array(N), head = new Int32Array(NG + 1), list = new Int32Array(N), bd = f(KM + 1), bi = new Int32Array(KM + 1); let cn = 0, cf = 0, rnd = 1;
  const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647), clampi = (v, m) => (v < 0 ? 0 : v >= m ? m - 1 : v | 0);
  const W = S.wave = { t0: -9, t1: -9, tn: -9, n: 0, id: 0 }, told = new Int32Array(N);   // (the last warning: when it set out, last frightened a fish and last reached a new one; how many it reached; the warning each fish heard last)
  // the start: a round flat school, turning about its middle
  S.reset = seed => {
    rnd = seed || 41; S.time = 0; S.wave.t1 = -9; cn = cf = 0;
    for (let i = 0; i < N; i++) {
      let x, y, z, r; do { x = 2 * rand() - 1; y = 2 * rand() - 1; z = 2 * rand() - 1; r = x * x + y * y + z * z; } while (r > 1); const j = 3 * i; S.P[j] = S.C[0] + x * S.R * 1.04; S.P[j + 1] = S.C[1] + y * S.R * .74; S.P[j + 2] = S.C[2] + z * S.R * 1.04;
      const l = Math.hypot(x, z) || 1; S.D[j] = -z / l; S.D[j + 1] = .1 * (rand() - .5); S.D[j + 2] = x / l; E[j] = S.D[j]; E[j + 1] = S.D[j + 1]; E[j + 2] = S.D[j + 2]; S.sp[i] = .8; S.roll[i] = 0; S.ph[i] = rand() * 6.283; S.al[i] = 99; S.st[i] = 0; S.bend[i] = 0; S.size[i] = .86 + .28 * rand(); S.seed[i] = rand(); S.nk[i] = 0;
    }
    grid(); for (let i = 0; i < N; i++) near(i);
  };
  // the fish by cells of the sea about the school
  function grid() {
    head.fill(0); const ox = S.C[0] - GX * CELL / 2, oy = S.C[1] - GY * CELL / 2, oz = S.C[2] - GZ * CELL / 2, P = S.P;
    for (let i = 0, j = 0; i < N; i++, j += 3) { const c = clampi((P[j] - ox) / CELL, GX) + GX * (clampi((P[j + 1] - oy) / CELL, GY) + GY * clampi((P[j + 2] - oz) / CELL, GZ)); cell[i] = c; head[c + 1]++; }
    for (let c = 0; c < NG; c++) head[c + 1] += head[c]; for (let i = N - 1; i >= 0; i--) list[--head[cell[i] + 1]] = i;   // (head[c + 1] is where cell c begins now)
  }
  // the k fish nearest to fish i, out of the 27 cells about it
  function near(i) {
    const P = S.P, j = 3 * i, x = P[j], y = P[j + 1], z = P[j + 2], c = cell[i], cx = c % GX, cy = ((c / GX) | 0) % GY, cz = (c / (GX * GY)) | 0, k = S.k; let n = 0, far = 1e9;
    for (let dz = cz > 0 ? cz - 1 : 0; dz <= cz + 1 && dz < GZ; dz++) for (let dy = cy > 0 ? cy - 1 : 0; dy <= cy + 1 && dy < GY; dy++) for (let dx = cx > 0 ? cx - 1 : 0; dx <= cx + 1 && dx < GX; dx++) {
      const q = dx + GX * (dy + GY * dz), e = q + 2 > NG ? N : head[q + 2]; for (let a = head[q + 1]; a < e; a++) {
        const o = list[a]; if (o === i) continue; const b = 3 * o, u = P[b] - x, v = P[b + 1] - y, w = P[b + 2] - z, d = u * u + v * v + w * w; if (d >= far) continue;
        let m = n < k ? n++ : k - 1; while (m > 0 && bd[m - 1] > d) { bd[m] = bd[m - 1]; bi[m] = bi[m - 1]; m--; } bd[m] = d; bi[m] = o; if (n === k) far = bd[k - 1];
      } }
    S.nk[i] = n; for (let a = 0; a < n; a++) S.nb[KM * i + a] = bi[a];
  }
  // which way fish i would like to go now
  function want(i, h) {
    const P = S.P, D = S.D, j = 3 * i, x = P[j], y = P[j + 1], z = P[j + 2], n = S.nk[i], al = S.al[i]; let ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, sx = 0, sy = 0, sz = 0;
    for (let a = 0; a < n; a++) { const b = 3 * S.nb[KM * i + a], u = P[b] - x, v = P[b + 1] - y, w = P[b + 2] - z, d = Math.sqrt(u * u + v * v + w * w) + 1e-5; ax += D[b]; ay += D[b + 1]; az += D[b + 2]; cx += u; cy += v; cz += w; if (d < S.gap) { const q = (S.gap / d - 1) / d * S.gap; sx -= u * q; sy -= v * q; sz -= w * q; } }
    const m = n ? 1 / n : 0; let gx = 1.15 * ax * m + .55 * cx * m + 1.5 * sx, gy = 1.15 * ay * m + .55 * cy * m + 1.5 * sy, gz = 1.15 * az * m + .55 * cz * m + 1.5 * sz;
    const ux = x - S.C[0], uy = y - S.C[1], uz = z - S.C[2], r = Math.sqrt(ux * ux + 1.9 * uy * uy + uz * uz) + 1e-5, l = Math.sqrt(ux * ux + uz * uz) + 1e-3, hold = Math.min(S.k / 4, 1), wob = S.time * .11, edge = S.R * (1 + .13 * Math.sin(2.6 * ux / r + 1.7 * uy / r + wob) + .11 * Math.sin(3.4 * uz / r - 2.9 * uy / r - 1.3 * wob)), out = Math.max(0, r - edge) * (.30 + .75 * hold) + S.pull * hold * r / S.R, mill = .24 * hold * Math.min(1, l / 1.2);
    gx += -ux / r * out - uz / l * mill; gy += -1.6 * uy / r * out; gz += -uz / r * out + ux / l * mill;
    // a little will of its own: slow, smooth, more of it with few neighbours to mind
    const s = S.seed[i] * 97, T = S.time, own = .16 + .30 * (1 - hold); gx += own * Math.sin(T * .7 + s) + own * .6 * Math.sin(T * 1.9 + s * 3.1); gy += own * .55 * Math.sin(T * .6 + s * 5.3); gz += own * Math.cos(T * .8 + s * 7.7) + own * .6 * Math.sin(T * 1.7 + s * 2.3);
    let go = .72 + .16 * Math.sin(s * 11); const K = S.shark;
    if (K.on > .5) { const u = x - K.p[0], v = y - K.p[1], w = z - K.p[2], a = u * K.d[0] + v * K.d[1] + w * K.d[2], q = Math.max(-1.0, Math.min(.8, a)), e = u - K.d[0] * q, g = v - K.d[1] * q, o = w - K.d[2] * q, d = Math.sqrt(e * e + g * g + o * o) + 1e-4; if (d < 1.9) { const c = (1 - d / 1.9), f1 = 7 * c * c + 2.2 * c; gx += e / d * f1; gy += g / d * f1; gz += o / d * f1; go += 3.6 * c; if (d < 1.15 && al > REST) { warn(i, 1); } } }
    if (S.eye) { const u = x - S.eye[0], v = y - S.eye[1], w = z - S.eye[2], d = Math.sqrt(u * u + v * v + w * w) + 1e-4; if (d < .75) { const c = (.75 - d) * 9; gx += u / d * c; gy += v / d * c; gz += w / d * c; } }
    if (al < .9) { const c = Math.max(0, 1 - al / .55) * S.st[i]; gx += E[j] * 2.6 * c; gy += E[j + 1] * 2.6 * c; gz += E[j + 2] * 2.6 * c; go += 1.7 * c; }
    gy *= .72; gx += D[j] * .55; gy += D[j + 1] * .3; gz += D[j + 2] * .55; const q = 1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-6); gx *= q; gy *= q; gz *= q;
    const turn = Math.min(1, (al < .3 ? 13 : go > 1.4 ? 7 : 2.6) * h), ox = D[j], oz = D[j + 2]; let nx = ox + (gx - ox) * turn, ny = D[j + 1] + (gy - D[j + 1]) * turn, nz = oz + (gz - oz) * turn; const w = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6); nx *= w; ny *= w; nz *= w; D[j] = nx; D[j + 1] = ny; D[j + 2] = nz;
    const side = (ox * nz - oz * nx) / Math.max(h, 1e-3); S.bend[i] += (Math.max(-3.5, Math.min(3.5, side)) - S.bend[i]) * Math.min(1, 9 * h); S.sp[i] += (go - S.sp[i]) * Math.min(1, (go > S.sp[i] ? 9 : 1.6) * h);
  }
  // fish i starts: away from where the start came from and to one side, rolling so that its flank turns up to the light
  function warn(i, st, from) {
    S.al[i] = 0; S.st[i] = st; S.warned++; if (S.time - W.t1 > .7) { W.t0 = S.time; W.n = 0; W.id++; } W.t1 = S.time; if (told[i] !== W.id) { told[i] = W.id; W.n++; W.tn = S.time; } const j = 3 * i, P = S.P, D = S.D; let x, y, z; if (from !== undefined) { x = P[j] - P[3 * from]; y = P[j + 1] - P[3 * from + 1]; z = P[j + 2] - P[3 * from + 2]; } else { x = P[j] - S.shark.p[0]; y = P[j + 1] - S.shark.p[1]; z = P[j + 2] - S.shark.p[2]; }
    const l = 1 / (Math.sqrt(x * x + y * y + z * z) + 1e-5), g = S.seed[i] > .5 ? 1 : -1; E[j] = x * l * .8 + D[j] * .5 - D[j + 2] * .45 * g; E[j + 1] = y * l * .4 - .10; E[j + 2] = z * l * .8 + D[j + 2] * .5 + D[j] * .45 * g; const q = 1 / (Math.hypot(E[j], E[j + 1], E[j + 2]) + 1e-5); E[j] *= q; E[j + 1] *= q; E[j + 2] *= q; rs[i] = E[j] * D[j + 2] - E[j + 2] * D[j] > 0 ? 1 : -1;
  }
  S.warn = warn; S.part = part;
  // the school opens: no fish stays within an arm's length of the shark, nor on the line from the eye to the fish it is shown (S.look: from, to)
  function part(h) {
    const P = S.P, K = S.shark, L = S.look, f = Math.min(1, 16 * h), E = h >= 1 ? S.eye : null; if (K.on < .5 && !L && !E) return;
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      if (K.on > .5) { const u = P[j] - K.p[0], v = P[j + 1] - K.p[1], w = P[j + 2] - K.p[2], a = u * K.d[0] + v * K.d[1] + w * K.d[2]; if (a > -2.6 && a < 2.1) { const R = .60 * Math.min(1, (2.1 - a) / .8, (a + 2.6) / 1.6), q = Math.max(-1.3, Math.min(1.3, a)) , e = u - K.d[0] * q, g = v - K.d[1] * q, o = w - K.d[2] * q, d = Math.sqrt(e * e + g * g + o * o) + 1e-4; if (d < R) { const m = (R - d) / d * f; P[j] += e * m; P[j + 1] += g * m; P[j + 2] += o * m; } } }
      if (E) { const u = P[j] - E[0], v = P[j + 1] - E[1], w = P[j + 2] - E[2], d = Math.sqrt(u * u + v * v + w * w) + 1e-4; if (d < .9) { const m = (.9 - d) / d; P[j] += u * m; P[j + 1] += v * m; P[j + 2] += w * m; } }
      if (L && i !== L[6] && !S.kin(i)) { const x = L[3] - L[0], y = L[4] - L[1], z = L[5] - L[2], l2 = x * x + y * y + z * z, u = P[j] - L[0], v = P[j + 1] - L[1], w = P[j + 2] - L[2], a = (u * x + v * y + w * z) / l2; if (a > -.1 && a < 1.06) { const e = u - x * a, g = v - y * a, o = w - z * a, d = Math.sqrt(e * e + g * g + o * o) + 1e-4, R = a < .55 ? .58 : .58 - .50 * (a - .55); if (d < R) { const m = (R - d) / d * Math.min(1, 4.5 * h); P[j] += e * m; P[j + 1] += g * m; P[j + 2] += o * m; } } }
    }
  }
  // is fish i one of those that the fish being looked at watches?
  S.kin = i => { const L = S.look; if (!L) return false; for (let a = KM * L[6], e = a + S.nk[L[6]]; a < e; a++) if (S.nb[a] === i) return true; return false; };
  // a step of h seconds
  S.step = h => {
    const P = S.P, D = S.D, al = S.al; S.time += h; grid();
    let m = Math.ceil(N * Math.min(1, h * 9)); while (m-- > 0) { near(cn); cn = (cn + 1) % N; }
    const rate = 18; m = Math.ceil(N * Math.min(1, h * rate)); const hh = Math.max(1 / rate, h); while (m-- > 0) { want(cf, hh); cf = (cf + 1) % N; }
    for (let i = 0; i < N; i++) if (al[i] < 90) al[i] += h;
    for (let i = 0; i < N; i++) { if (al[i] <= REST) continue; for (let a = KM * i, e = a + S.nk[i]; a < e; a++) { const o = S.nb[a], t = al[o]; if (t >= REACT && t < REACT + .16 && S.st[o] > .16) { warn(i, S.st[o] * .988, o); break; } } }
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      const v = S.sp[i] * h; P[j] += D[j] * v; P[j + 1] += D[j + 1] * v; P[j + 2] += D[j + 2] * v; const t = al[i], q = t < .55 ? S.st[i] * Math.min(1, t / .06) * (t < .16 ? 1 : 1 - (t - .16) / .39) : 0, to = -.30 * S.bend[i] + 1.25 * q * rs[i];
      S.roll[i] += (to - S.roll[i]) * Math.min(1, (q > 0 ? 34 : 6) * h); S.ph[i] += (7 + 15 * S.sp[i]) * h;
    }
    part(h);
  };
  return S;
})();

// A sardine, 3,214 times. A helpers file, not a set (sets/sea.js draws it). One shape in two finenesses; each fish swims by a wave that runs down its body, rolls
// and bends as the simulation says (sets/school.js). Its flank is a mirror: the little silver plates in it stand upright however round the body is, so it shows the
// water beside it, and the bright surface once the fish rolls. Sardinops sagax: a dark blue-green back, silver sides with a row of dark spots, a deeply forked tail.
const FISH = (() => {
  const { FIN } = LK.GLSL;
  // the outline: where along the body (0 the nose), how high above and below its middle line, how wide; in body lengths
  const PR = [[0, .004, .004, .003], [.02, .017, .016, .012], [.06, .037, .035, .025], [.12, .058, .056, .037], [.20, .076, .078, .046], [.30, .088, .096, .050], [.42, .088, .102, .049], [.54, .076, .090, .042], [.66, .056, .064, .031], [.76, .037, .039, .020], [.84, .025, .025, .011], [.885, .023, .023, .006]];
  function shape(fine) {
    const p = [], n = [], k = [], ix = [], rows = fine ? PR : [PR[0], PR[3], PR[6], PR[9], PR[11]], sides = fine ? 10 : 6, V = (x, y, z, a, b, c, q) => { p.push(x, y, z); n.push(a, b, c); k.push(q); return p.length / 3 - 1; };
    rows.forEach(([s, up, dn, w], j) => { const a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)], sl = ((b[1] + b[2]) - (a[1] + a[2])) / 2 / (b[0] - a[0] || 1); for (let i = 0; i <= sides; i++) { const t = i / sides * 2 * Math.PI + Math.PI / 2, c = Math.cos(t), y = Math.sin(t), h = y > 0 ? up : dn, l = Math.hypot(c / w, y / h); V(.5 - s, y * h, c * w, sl, y / h / l, c / w / l, 0); if (j && i < sides) { const e = (j - 1) * (sides + 1) + i, f = e + sides + 1; ix.push(e, e + 1, f, e + 1, f + 1, f); } } });
    // the fins: thin, seen from both sides (k: 1 the tail, 2 the others)
    const fin = (pts, z, q, nz = 1, ny = 0) => { const o = pts.map(([s, y, dz]) => V(.5 - s, y, z + (dz || 0), 0, ny, nz, q)); for (let i = 1; i < o.length - 1; i++) ix.push(o[0], o[i], o[i + 1], o[0], o[i + 1], o[i]); };   // (both ways round: a body is drawn from outside only, or its far side would glint at its edge)
    if (fine) { for (const g of [1, -1]) fin([[.865, 0], [.875, .022 * g], [.925, .062 * g], [.985, .112 * g], [1.0, .118 * g], [.972, .066 * g], [.948, .026 * g], [.938, 0]], 0, 1); fin([[.395, .084], [.428, .138], [.442, .143], [.458, .124], [.492, .098], [.535, .076]], 0, 2); fin([[.72, -.044], [.76, -.060], [.84, -.034], [.84, -.022]], 0, 2); for (const g of [1, -1]) { fin([[.205, -.062], [.232, -.074, .012 * g], [.282, -.094, .034 * g], [.325, -.106, .046 * g], [.337, -.103, .047 * g], [.302, -.079, .034 * g], [.246, -.056, .012 * g]], .038 * g, 2, .5 * g, .8); fin([[.52, -.090], [.57, -.108, .012 * g], [.575, -.086]], .018 * g, 2); } }
    else { for (const g of [1, -1]) fin([[.87, 0], [.99, .115 * g], [.94, .012 * g]], 0, 1); fin([[.40, .084], [.45, .140], [.52, .074]], 0, 2); }
    return { p, n, k, ix };
  }
  const VS = `attribute float aK; attribute vec4 i0, i1, i2; uniform float uHalf, uT, uThin; uniform vec3 uBall; ${LK.GLSL.ROUND}/*SEA*/
#ifdef LITE
uniform vec3 uCam; varying vec3 vN, vS, vV, vT, vH; varying vec4 vB, vK;
#ifdef SCALES
varying vec3 vU, vF;
#endif
#else
varying vec3 vN, vS, vU, vF, vW; varying vec3 vB; varying vec4 vK; varying float vSh;
#endif
void main() {
  float ph = i2.y, sz = .262 * i2.z, fast = step(1., i2.w), sd = i2.w - fast; vec3 p = position, n = normal; float rd = round_(i0.xyz, 1.12); if (rd < .02) { gl_Position = vec4(2., 2., 2., 1.); return; } sz *= rd;
  // the swimming wave: small at the head, wide at the tail, faster and wider at a start; and the bend of a turn
  float s = .5 - p.x, am = (.010 + .012 * s + .092 * s * s) * (1. + .55 * fast), w = 7.2 * s - ph, off = am * sin(w), sl = -(am * 7.2 * cos(w) + (.012 + .184 * s) * sin(w)); float bd = clamp(i1.w, -3., 3.) * .13; off += bd * (s - .35) * (s - .35); sl -= 2. * bd * (s - .35);
  p.z += off; n = normalize(vec3(n.x - n.z * sl, n.y, n.z + n.x * sl * .3)); vec3 side = vec3(-sl, 0., 1.);
  // its own frame: forwards, up and to the right, turned by its roll about its own length
  vec3 f = normalize(i1.xyz), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f); float ro = i0.w + (.10 + .16 * fract(sd * 7.)) * sin(uT * (.8 + 1.4 * fract(sd * 13.)) + sd * 61.), c = cos(ro), z = sin(ro); vec3 r2 = r * c + u * z, u2 = u * c - r * z;
  mat3 M = mat3(f, u2, r2); vec3 q = M * (p * sz) + i0.xyz; vec4 mv = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv;
  vN = mat3(modelMatrix) * (M * n); vS = mat3(modelMatrix) * (M * normalize(side));
  // how much of the school lies between this fish and the sun: so the ball has a dark side and a dark heart
  vec3 bq = i0.xyz / uBall, bd3 = uSun / uBall; float ba = dot(bd3, bd3), bb = dot(bq, bd3), bc = dot(bq, bq) - 1., bh = bb * bb - ba * bc, sh = bh > 0. ? exp(-.80 * max(0., (sqrt(bh) - bb) / ba)) : 1., l = length(mv.xyz) / length(modelViewMatrix[0].xyz); vec3 W = (modelMatrix * vec4(q, 1.)).xyz; vK = vec4(aK, i2.x, sd, l);
#ifdef LITE
  // (a headset, a phone: the haze, the shadow and the net of light by corner, not by pixel)
  vec3 tr = exp(-l * vec3(.130, .062, .050) * uSea); vV = uCam - W; vT = tr * uDim * (.30 + .82 * sh); vH = sea(-normalize(vV)) * uDim * (1. - tr); vB = vec4(s, position.y, position.z, caust(W.xz - uSun.xz / uSun.y * W.y, uT) * uSea);
#ifdef SCALES
  vU = mat3(modelMatrix) * u2; vF = mat3(modelMatrix) * f;
#endif
#else
  vU = mat3(modelMatrix) * u2; vF = mat3(modelMatrix) * f; vW = W; vB = vec3(s, position.y, position.z); vSh = sh;
#endif
}`;
  const FS = `uniform float uA, uT, uShow, uPick; uniform vec3 uCam; varying vec3 vN, vS, vU, vF, vW; varying vec3 vB; varying vec4 vK; varying float vSh; ${FIN}/*SEA*/
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(uCam - vW), N = normalize(vN); if (vK.x > .5 && dot(N, V) < 0.) N = -N; vec3 S = normalize(vS); if (dot(S, N) < 0.) S = -S; vec3 U = normalize(vU);
  float s = vB.x, y = vB.y, al = vK.y, down = .5 + .5 * N.y; vec3 c;
  float cs = caust(vW.xz - uSun.xz / uSun.y * vW.y, uT) * smoothstep(.1, .9, N.y) * uSea;
  vec3 top = vec3(.10, .42, .56), low = vec3(.008, .050, .095), amb = mix(low, top, down * down) + vec3(.9, 1.0, .92) * max(dot(N, uSun), 0.) * (.55 + cs * .9);
  if (vK.x < .5) {
    float d1 = fwidth(s) + fwidth(y), fine = 1. - smoothstep(.006, .03, d1), h = y / (.09 * smoothstep(-.03, .25, s) * smoothstep(1.02, .55, s) + .012);
    // the mirror: upright plates, a little uneven from scale to scale
    // (the scales lie like tiles, each over the next one behind it, its free edge round)
    vec2 g = vec2(s * 46., y * 66.), sc; float ci = floor(g.x) - 1., of = .5 * mod(ci, 2.), ri = floor(g.y - of); sc = vec2((g.x - ci) / 1.6, (g.y - of - ri - .5) / .72); if (dot(sc, sc) > 1.) { ci += 1.; of = .5 - of; ri = floor(g.y - of); sc = vec2((g.x - ci) / 1.6, (g.y - of - ri - .5) / .72); }
    float se = length(sc), hs = h21(vec2(ci, ri) + vK.z * 77.); vec3 P = normalize(mix(N, S, .80) + (U * ((hs - .5) * .055 + sc.y * .07) + normalize(vF) * ((h21(vec2(ci, ri) + 9.1) - .5) * .05 + (sc.x - .5) * .10)) * fine * step(.17, s));
    vec3 R = reflect(-V, P), m = sea(R) * vec3(.93, .97, 1.) * (1. - .30 * fine * step(.17, s) * smoothstep(.80, 1., se)); float sl = max(dot(R, uSun), 0.); m += vec3(.62, .92, .92) * uSea * (sl * sl * .16 + sl * sl * sl * sl * 1.1) * (.55 + 1.3 * caust(vW.xz * 1.3 - uSun.xz / uSun.y * vW.y, uT));
    float back = smoothstep(.34, .62, h + .10 * sin(s * 31. + vK.z * 40.) * fine * .4), bel = smoothstep(-.45, -.95, h);
    // a thin yellow-green line between back and side, dark spots along the side
    vec3 bk = mix(vec3(.018, .060, .066), vec3(.008, .030, .042), smoothstep(.5, .95, h)); c = m + amb * vec3(.030, .040, .044); c = mix(c, bk * amb * 2.2 + sea(reflect(-V, N)) * (.035 + .4 * pow(1. - max(dot(N, V), 0.), 5.)), back);
    c = mix(c, vec3(.55, .60, .60) * amb + m * .25, bel * .7); float gx = (s - .27) * 13.5, sp = length(vec2(fract(gx) - .5, (y - .030) * 13.5 * 1.1)) ; c *= 1. - .72 * smoothstep(.27, .15, sp + .10 * h21(vec2(floor(gx), vK.z * 31.))) * step(.27, s) * step(s, .78 - .2 * vK.z) * (1. - .4 * smoothstep(.02, .06, d1));
    // the head: gill cover, eye, mouth
    float gl = abs(length((vec2(s, y) - vec2(.085, .0)) * vec2(1., .92)) - .092); c *= 1. - .45 * smoothstep(.006, .001, gl) * step(.13, s) * fine; vec2 e = vec2(s, y) - vec2(.075, .012); float el = length(e); c = mix(c, vec3(.30, .34, .32) * amb + m * .35, smoothstep(.0205, .0185, el)); c = mix(c, vec3(.002) + sea(R) * .06, smoothstep(.0125, .0105, el)); c *= 1. - .5 * smoothstep(.0035, .001, abs(y + .006 - s * .16)) * step(s, .048) * fine;
  } else { float ry = vK.x < 1.5 ? .5 + .5 * sin((y / max(s - .80, .02)) * 60.) : .5 + .5 * sin(s * 420.); c = amb * vec3(.10, .155, .16) * (.75 + .25 * ry) + sea(-V) * .45; c *= vK.x < 1.5 ? 1. - .35 * smoothstep(.96, 1., s) : 1.; }
  c *= .30 + .82 * vSh;
  // the warning, painted for those who want to follow it (uShow)
  c *= uDim; c = fog(c, vK.w, -V); float li = dot(c, vec3(.2, .5, .3)), me = max(-al, 0.); c = mix(c, c * .62 + vec3(2.5, .74, .07) * (.25 + .75 * al) * (.12 + min(1.6, 2.6 * li)) * exp(-vK.w * .03), uShow * smoothstep(.04, .55, al)); c = mix(c, c * mix(vec3(.42), vec3(1.75, 1.15, .62), step(.01, me)) + vec3(.85, .36, .05) * me * (.08 + min(1., 1.2 * li)), uPick); gl_FragColor = fin(dusk(c, uA), 1.);
}`;
  // the same fish for a headset or a phone: what changes slowly over a fish comes from its corners; its scales only on the near ones (SCALES)
  const FL = `uniform float uA, uShow, uPick; varying vec3 vN, vS, vV, vT, vH; varying vec4 vB, vK; ${FIN}/*SEA*/
#ifdef SCALES
varying vec3 vU, vF;
#endif
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(vV), N = normalize(vN); if (vK.x > .5 && dot(N, V) < 0.) N = -N; float s = vB.x, y = vB.y, al = vK.y, cs = vB.w, down = .5 + .5 * N.y; vec3 c;
  vec3 amb = mix(vec3(.008, .050, .095), vec3(.10, .42, .56), down * down) + vec3(.9, 1.0, .92) * max(dot(N, uSun), 0.) * (.55 + cs * .9 * smoothstep(.1, .9, N.y));
  if (vK.x < .5) {
    vec3 S = normalize(vS); if (dot(S, N) < 0.) S = -S; vec3 P = mix(N, S, .80); float h = y / (.09 * smoothstep(-.03, .25, s) * smoothstep(1.02, .55, s) + .012), edge = 1.;
#ifdef SCALES
    float fine = 1. - smoothstep(.006, .03, fwidth(s) + fwidth(y)); vec2 g = vec2(s * 46., y * 66.), sc; float ci = floor(g.x) - 1., of = .5 * mod(ci, 2.), ri = floor(g.y - of); sc = vec2((g.x - ci) / 1.6, (g.y - of - ri - .5) / .72); if (dot(sc, sc) > 1.) { ci += 1.; of = .5 - of; ri = floor(g.y - of); sc = vec2((g.x - ci) / 1.6, (g.y - of - ri - .5) / .72); }
    fine *= step(.17, s); P += (vU * ((h21(vec2(ci, ri) + vK.z * 77.) - .5) * .055 + sc.y * .07) + vF * (sc.x - .5) * .10) * fine; edge = 1. - .30 * fine * smoothstep(.80, 1., length(sc));
#endif
    P = normalize(P); vec3 R = reflect(-V, P), m = sea(R) * vec3(.93, .97, 1.) * edge; float sl = max(dot(R, uSun), 0.); sl *= sl; m += vec3(.62, .92, .92) * uSea * (sl * .16 + sl * sl * 1.1) * (.55 + 1.3 * cs);
    float back = smoothstep(.34, .62, h), bel = smoothstep(-.45, -.95, h), fr = 1. - max(dot(N, V), 0.); fr *= fr;
    c = m + amb * vec3(.030, .040, .044); c = mix(c, mix(vec3(.018, .060, .066), vec3(.008, .030, .042), smoothstep(.5, .95, h)) * amb * 2.2 + sea(reflect(-V, N)) * (.035 + .4 * fr * fr), back); c = mix(c, vec3(.55, .60, .60) * amb + m * .25, bel * .7);
    float gx = (s - .27) * 13.5; vec2 sq = vec2(fract(gx) - .5, (y - .030) * 14.85); c *= 1. - .72 * smoothstep(.27, .15, length(sq) + .10 * fract(floor(gx) * .618 + vK.z * 31.)) * step(.27, s) * step(s, .78 - .2 * vK.z) * (1. - .5 * smoothstep(3., 8., vK.w));
    vec2 e = vec2(s, y) - vec2(.075, .012); float el = length(e); c = mix(c, vec3(.30, .34, .32) * amb + m * .35, smoothstep(.0205, .0185, el)); c = mix(c, vec3(.004, .006, .010), smoothstep(.0125, .0105, el));
#ifdef SCALES
    float gl = abs(length((vec2(s, y) - vec2(.085, .0)) * vec2(1., .92)) - .092); c *= 1. - .45 * smoothstep(.006, .001, gl) * step(.13, s); c *= 1. - .5 * smoothstep(.0035, .001, abs(y + .006 - s * .16)) * step(s, .048);
#endif
  } else { c = amb * vec3(.088, .136, .14);
#ifdef SCALES
    c *= 1. + .25 * sin(vK.x < 1.5 ? y / max(s - .80, .02) * 60. : s * 420.);
#endif
    c += sea(-V) * .40; }
  c = c * vT + vH; float li = dot(c, vec3(.2, .5, .3)), me = max(-al, 0.); c = mix(c, c * .62 + vec3(2.5, .74, .07) * (.25 + .75 * al) * (.12 + min(1.6, 2.6 * li)) * exp(-vK.w * .03), uShow * smoothstep(.04, .55, al)); c = mix(c, c * mix(vec3(.42), vec3(1.75, 1.15, .62), step(.01, me)) + vec3(.85, .36, .05) * me * (.08 + min(1., 1.2 * li)), uPick); gl_FragColor = fin(dusk(c, uA), 1.);
}`;
  // max: how many of each fineness at most; own uniforms: uShow, uCam (the eye, in the world)
  function make(set, N, own) {
    const HI = LK.hi(), src = { near: shape(true), far: shape(false) }, out = {}, u = Object.assign({ uShow: { value: 0 }, uPick: { value: 0 }, uBall: { value: new THREE.Vector3(2.4, 1.75, 2.4) }, uCam: { value: new THREE.Vector3() } }, WATER.U, own);
    for (const k in src) {
      const q = src[k], g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(q.k, 1)); g.setIndex(q.ix);
      const a = new Float32Array(12 * N), ib = new THREE.InstancedInterleavedBuffer(a, 12); ib.setUsage(THREE.DynamicDrawUsage); ['i0', 'i1', 'i2'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, 4, 4 * i))); g.instanceCount = 0;
      const m = new THREE.Mesh(g); m.name = 'fish ' + k; LK.show(set, m, soft => LK.mat(set, VS.replace('/*SEA*/', WATER.GLSL), (HI ? FS : FL).replace('/*SEA*/', WATER.GLSL), u, { inside: ['vS', 'vU', 'vF', 'vW', 'vB', 'vK'], defines: Object.assign(HI ? {} : k === 'near' ? { LITE: 1, SCALES: 1 } : { LITE: 1 }, soft ? { DISSOLVE: 1 } : {}) })); m.renderOrder = k === 'near' ? -2 : -1; out[k] = { m, g, a, ib, n: 0, tris: q.ix.length / 3 };
    }
    out.u = u; return out;
  }
  return { make, shape };
})();

// The 3,214 lights that fly from one scene into the next: a fish's glint becomes an airport, an airport a cell, a cell a point of light in the last picture. A helpers file, not a set.
//   DOTS.fly(set, o)   { from, to: Float32Array(3n) to fill, done() after filling, col(i, hex)?, put(go, glow) }: go 0 to 1 the way, each light setting out a little after the last
const DOTS = (() => {
  const N = 3214, { FIN } = LK.GLSL;
  function fly(set, o = {}) {
    const n = o.n || N, g = new THREE.BufferGeometry(), A = new Float32Array(3 * n), B = new Float32Array(3 * n), R = new Float32Array(2 * n); let s = o.seed || 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 2 * n; i++) R[i] = r();
    const at = [['position', A, 3], ['aTo', B, 3], ['aR', R, 2]].map(([k, a, w]) => { const q = new THREE.BufferAttribute(a, w); g.setAttribute(k, q); return q; }), u = { uGo: { value: 0 }, uGl: { value: 0 }, uC0: { value: LK.V3(LK.rgb(o.c0 || '#a8e6ee')) }, uC1: { value: LK.V3(LK.rgb(o.c1 || '#ffc27a')) }, uSz: { value: new THREE.Vector2(o.s0 || .05, o.s1 || .03) }, uSwirl: { value: o.swirl === undefined ? .35 : o.swirl } };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: LK.uni(set, u), vertexShader: `attribute vec3 aTo; attribute vec2 aR; uniform float uGo, uGl, uHalf, uSwirl, uT; uniform vec3 uC0, uC1; uniform vec2 uSz; varying vec3 vC; varying float vS;
void main() { float t = clamp((uGo * 1.55 - .55 * aR.x) , 0., 1.); t = t * t * t * (t * (t * 6. - 15.) + 10.); vec3 d = aTo - position; float l = length(d) + 1e-4, a = 6.283 * (aR.y + .35 * t), k = sin(3.14159 * t); vec3 f = d / l, e = normalize(cross(f, vec3(.31, .93, -.18))), h = cross(f, e); vec3 p = mix(position, aTo, t) + (e * cos(a) + h * sin(a)) * k * l * uSwirl * (.35 + .65 * aR.y);
  vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float sc = length(modelViewMatrix[0].xyz), px = mix(uSz.x, uSz.y, t) * 2. * projectionMatrix[1][1] * uHalf * sc / max(-mv.z, 1e-3); gl_PointSize = clamp(px, 2.2, 240.); vS = min(1., px * px / 4.84); float tw = .75 + .25 * sin(uT * (3. + 5. * aR.y) + 40. * aR.x); vC = mix(uC0, uC1, t) * uGl * tw * (1. + 1.2 * k); if (uGl < .003) gl_Position = vec4(2., 2., 2., 1.); }`,
      fragmentShader: `uniform float uA; varying vec3 vC; varying float vS; ${FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = (vC * (k * k * k * .30 + exp(-d * 16.) * 1.3) + vec3(1., .96, .9) * dot(vC, vec3(.33)) * exp(-d * 60.)) * vS * uA; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .5); gl_FragColor = vec4(q, 0.); }`, ...LK.ADD, depthTest: o.over ? false : true })); m.frustumCulled = false; m.renderOrder = 8; m.name = o.name || 'glints'; (o.parent || set.group).add(m);
    return { m, u, n, from: A, to: B, done() { at[0].needsUpdate = at[1].needsUpdate = true; }, put(go, glow) { u.uGo.value = go; u.uGl.value = glow; m.visible = glow > .003; } };
  }
  // which light goes where, so that they do not all cross in the middle: both lists put in order by height and then round, and paired by their places in it
  function pair(P, Q, n = N) { const order = X => { const id = Array.from({ length: n }, (_, i) => i).sort((a, b) => X[3 * a + 1] - X[3 * b + 1]), w = Math.ceil(Math.sqrt(n)), out = []; for (let i = 0; i < n; i += w) out.push(...id.slice(i, i + w).sort((a, b) => Math.atan2(X[3 * a + 2], X[3 * a]) - Math.atan2(X[3 * b + 2], X[3 * b]))); return out; }; const a = order(P), b = order(Q), to = new Uint16Array(n); for (let i = 0; i < n; i++) to[b[i]] = a[i]; return to; }   // (to[j]: which of P becomes j of Q)
  // stars, far out (not in a room of your own: AR): gives back how bright they are
  function stars(set, n, k) { const a = new Float32Array(3 * n), b = new Float32Array(n), c = new Float32Array(3 * n); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const z = 2 * r() - 1, o = 6.283 * r(), q = Math.sqrt(1 - z * z), l = 22 + 8 * r(), h = r(); a.set([l * q * Math.cos(o), l * z, l * q * Math.sin(o)], 3 * i); b[i] = .12 + 1.0 * h ** 6; c.set(h > .6 ? [.75, .85, 1] : [1, .92, .8], 3 * i); }
    const g = new THREE.BufferGeometry(), u = { value: k }; g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('aB', new THREE.BufferAttribute(b, 1)); g.setAttribute('aC', new THREE.BufferAttribute(c, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: LK.uni(set, { uSt: u }), vertexShader: 'attribute float aB; attribute vec3 aC; varying vec3 vC; void main() { vC = aC * aB; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = 1.4 + 1.6 * aB; }', fragmentShader: `uniform float uA, uSt; varying vec3 vC; ${FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; gl_FragColor = vec4(vC * max(0., 1. - dot(c, c)) * uA * uSt * (1. - uAr), 0.); }`, ...LK.ADD })); m.renderOrder = -50; m.frustumCulled = false; m.name = 'stars'; set.group.add(m); return u; }
  return { N, fly, pair, stars };
})();
// a set's controls in the language on show: [[key, [option, ...], more?], ...]; their words are text.json's c.<set>.<key> and c.<set>.<key>.<option> (an option that is a number and has none is its own name)
const CTLS = (set, k, list) => { let l = null, out = []; Object.defineProperty(set, 'controls', { enumerable: true, configurable: true, get() { if (l !== LANG) { l = LANG; out = list.map(([key, opts, more]) => ({ key, label: T('c.' + k + '.' + key), options: opts.map(o => [o, TEXT.strings['c.' + k + '.' + key + '.' + o] ? T('c.' + k + '.' + key + '.' + o) : o]), ...more })); } return out; } }); return set; };

// The outbreak: a simple model of how an illness travels along the flight routes, day by day. A helpers file, not a set; pure (src/test-data.mjs tests it in Node,
// src/models/net.mjs runs it for the story, explore mode runs it live). The rules are those of Pass it on (packages/pass, sets/globe.js): every infectious city
// passes it over each of its routes with a small chance a day; a city reached can pass it on after some days (INC), for some days (INF). No forecast, no real illness.
//   SPREAD.net(ll, edges)          { N, E, eu, ev, s, adj }: who has a route to whom
//   SPREAD.run(net, start, seed)   { at: the day each city is reached (1e6: never), from: by whom, end }
//   SPREAD.mean(net, start, runs)  { day: the mean day over many runs (a city missed in a run counts as LATE there), hit: in how many runs it was reached }
const SPREAD = (() => {
  const INC = 5, INF = 7, P = .06, NEVER = 1e6, LATE = 60;
  const hash = (a, b, c) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c + 0x1b873593, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  function net(N, edges) { const E = edges.length / 2, s = new Int32Array(N + 1), adj = new Uint16Array(2 * E), f = new Int32Array(N); for (let e = 0; e < 2 * E; e++) s[edges[e] + 1]++; for (let i = 0; i < N; i++) { s[i + 1] += s[i]; f[i] = s[i]; } for (let e = 0; e < E; e++) { const a = edges[2 * e], b = edges[2 * e + 1]; adj[f[a]++] = b; adj[f[b]++] = a; } return { N, E, edges, s, adj }; }
  function run(G, start, seed = 1, p = P) {
    const { N, s, adj } = G, at = new Float32Array(N).fill(NEVER), on = new Float32Array(N).fill(NEVER), off = new Float32Array(N).fill(NEVER), from = new Int16Array(N).fill(-1), cnt = new Int32Array(N), best = new Float32Array(N), bf = new Int16Array(N), hit = [];
    const dur = (j, b, k) => Math.max(1, Math.round(b * (.7 + .6 * hash(seed, j, k)))), take = (j, d, f) => { at[j] = d; on[j] = d + dur(j, INC, 1); off[j] = on[j] + dur(j, INF, 2); from[j] = f; }; take(start, 0, -1); on[start] = 0; off[start] = 14;
    let act = [start], d = 0; for (; d < 400 && act.length; d++) {
      for (const i of act) { if (!(on[i] <= d && d < off[i])) continue; for (let k = s[i]; k < s[i + 1]; k++) { const j = adj[k]; if (at[j] !== NEVER) continue; if (!cnt[j]) { hit.push(j); best[j] = -1; } cnt[j]++; const w = hash(seed, i * 7919 + j, d); if (w > best[j]) { best[j] = w; bf[j] = i; } } }
      for (const j of hit) { if (hash(seed + 101, j, d) < 1 - Math.pow(1 - p, cnt[j])) { take(j, d + 1, bf[j]); act.push(j); } cnt[j] = 0; } hit.length = 0; act = act.filter(i => off[i] > d + 1);
    }
    return { at, from, end: d };
  }
  function mean(G, start, runs = 40, seed0 = 1000) { const N = G.N, day = new Float32Array(N), hit = new Uint16Array(N); for (let r = 0; r < runs; r++) { const { at } = run(G, start, seed0 + r); for (let i = 0; i < N; i++) { const v = at[i] < LATE ? at[i] : LATE; day[i] += v / runs; if (at[i] < NEVER) hit[i]++; } } return { day, hit }; }
  const count = (at, d) => { let n = 0; for (let i = 0; i < at.length; i++) if (at[i] <= d) n++; return n; };
  return { net, run, mean, count, NEVER, LATE, INC, INF, P };
})();

// The sea: a school of 3,214 sardines off South Africa (sets/school.js swims it, sets/fish.js draws a fish, sets/water.js the light) and a copper shark. One unit is a metre.
//   sea_k       how many neighbours each fish watches (1 to 12)
//   sea_shark   how far along its way the shark is, in metres (the story's); sea_steer 1: it swims where sea_x, sea_y, sea_z say (explore mode)
//   sea_rate    how fast time runs (1: as in life; .2: five times slower); sea_warn: each whole number passed, a warning starts at the school's edge
//   sea_foc     0 to 1: the lens looks at the shark, not at what the camera is aimed at
//   sea_links   0 to 1: the lines of sight, from each fish to the ones it watches; sea_show: the warning painted; sea_dim: the water's light
// A live simulation: what one sees depends on what came before. A jump in time finds the school at rest, or as it was when the story last passed there (SNAP).
SETS.sea = function (K) {
  const { clamp } = K, set = K.newSet('sea'), S = SCHOOL, N = S.N, V3 = THREE.Vector3, U = WATER.U, HI = LK.hi(), XRON = () => typeof XR !== 'undefined' && XR.on;
  const dome = WATER.dome(set), fish = FISH.make(set, N), cam = new V3(), loc = new V3(), dir = new V3(), inv = new THREE.Matrix4();
  S.reset(41); for (let i = 0; i < 260; i++) S.step(1 / 30);
  // ------------------------------------------------------------------------------------------------ the shark --
  const LEN = 2.6, SV = `attribute vec4 aP, aN, aCol, aLit; uniform float uS, uPh, uBend, uAm; uniform mat3 uR; uniform vec3 uP; varying vec3 vN, vW, vC, vO; varying vec4 vL;
void main() { vec3 p = aP.xyz * uS, n = aN.xyz; vO = p; float s = .5 - p.x, k = 5.2, am = uAm * (.012 + .10 * s * s), w = k * s - uPh, off = am * sin(w) + uBend * (s - .28) * (s - .28), sl = -(am * k * cos(w) + uAm * .2 * s * sin(w) + 2. * uBend * (s - .28)); p.z += off; n = normalize(vec3(n.x + n.z * sl, n.y, n.z - n.x * sl)); vec3 q = uR * (p * ${LEN.toFixed(2)}) + uP; vW = (modelMatrix * vec4(q, 1.)).xyz; vN = mat3(modelMatrix) * (uR * n); vC = aCol.rgb * aCol.rgb; vL = vec4(aLit.xy, aCol.a, aLit.w); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
  const SF = `uniform float uA, uT; uniform vec3 uCam; uniform mat4 modelMatrix; varying vec3 vN, vW, vC, vO; varying vec4 vL; ${LK.GLSL.FIN}${WATER.GLSL}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = uCam - vW; float l = length(V); V /= l; vec3 N = normalize(vN); float ao = vL.x, cs = caust(vW.xz * 1.15 - uSun.xz / uSun.y * vW.y, uT) * smoothstep(.05, .75, N.y) * uSea; float dn = .5 + .5 * N.y;
  vec3 am = mix(vec3(.010, .058, .105), vec3(.10, .40, .54), dn * dn) * (.35 + .65 * ao) + vec3(.95, 1.02, .92) * max(dot(N, uSun), 0.) * (.42 + cs * 1.25) * vL.y; vec3 c = vC * am * 1.25; float gr = vn(vO.xy * vec2(260., 420.)) * .5 + vn(vO.xz * 330.) * .5; c *= .90 + .20 * gr;
  float f = pow(1. - max(dot(N, V), 0.), 5.); c += sea(reflect(-V, N)) * (.030 + .42 * f) * (.4 + .6 * vL.w) * ao; float eye = step(.9, vL.w); c += eye * sea(reflect(-V, N)) * .12;
  gl_FragColor = fin(dusk(fog(c * uDim, l / length(modelMatrix[0].xyz), -V), uA), 1.);
}`;
  const sg = LK.geo('sea', 'shark'), su = { uS: { value: sg.userData.s }, uPh: { value: 0 }, uBend: { value: 0 }, uAm: { value: 1 }, uR: { value: new THREE.Matrix3() }, uP: { value: new V3() }, uCam: fish.u.uCam, ...U };
  // (kit.py centres a mesh: its middle goes back in)
  { const a = sg.attributes.aP, c = sg.userData.c, s = sg.userData.s; for (let i = 0; i < a.count; i++) for (let k = 0; k < 3; k++) a.array[4 * i + k] = clamp(Math.round((a.array[4 * i + k] / 32767 * s + c[k]) / 1.1 * 32767), -32767, 32767); su.uS.value = 1.1; }
  const shark = new THREE.Mesh(sg); shark.name = 'shark'; LK.show(set, shark, soft => LK.mat(set, SV, SF, su, { defines: soft ? { DISSOLVE: 1 } : {} }));
  // its way in the story: in from the dark, past us and round, then into the school, out towards us and away
  // (written as seen by the story's camera, which stands at 30 degrees: how far right, how high, how near)
  const WAY = new THREE.CatmullRomCurve3([[-17, -3.0, -7], [-11, -2.0, -1], [-6.5, -1.3, 2.2], [-2.2, -.85, 3.4], [1.6, -.55, 3.5], [4.8, -.25, 2.6], [6.9, 0, .7], [6.6, .1, -.9], [5.0, .1, -1.0], [3.2, .05, -.6], [1.4, 0, -.1], [-.1, -.1, .8], [-.6, -.25, 2.1], [.3, -.45, 3.3], [2.4, -.75, 3.8], [5.6, -1.2, 3.0], [9.5, -2.0, 0], [14, -3.2, -6]].map(a => new V3(.866 * a[0] + .5 * a[2], a[1], .866 * a[2] - .5 * a[0])), false, 'centripetal'), WL = WAY.getLength();
  const K3 = { p: new V3(-17, -3.5, -12), d: new V3(1, 0, 0), v: 0, ph: 0, bend: 0, on: false }, tg = new V3(), t0 = new V3(), t1 = new V3(), right = new V3(), up = new V3(), Y = new V3(0, 1, 0), m4 = new THREE.Matrix4();
  function swim(P, dt) {
    const steer = P.sea_steer > .5, on = steer || (P.sea_shark > .01 && P.sea_shark < WL - .01); shark.visible = on; S.shark.on = on ? 1 : 0; if (!on) { K3.on = false; return; }
    t0.copy(K3.p); t1.copy(K3.d);
    if (steer) {   // (it swims after the point; near it it circles)
      if (!K3.on) { K3.p.set(-9, -1.5, 3); K3.d.set(1, 0, -.2).normalize(); K3.v = 1; }
      tg.set(P.sea_x, P.sea_y, P.sea_z).sub(K3.p); const l = tg.length(); tg.multiplyScalar(1 / Math.max(l, 1e-3)); const go = clamp(l * 1.7, .9, 5); K3.v += (go - K3.v) * Math.min(1, 2.5 * dt); if (l < .7) tg.set(-K3.d.z, 0, K3.d.x); if (S.eye) { t0.set(K3.p.x - EY[0], (K3.p.y - EY[1]) * .4, K3.p.z - EY[2]); const e = t0.length(); if (e < 2.4) tg.addScaledVector(t0, (2.4 - e) * 1.6 / Math.max(e, .1)); t0.copy(K3.p); } tg.y = clamp(tg.y, -.6, .6); K3.d.lerp(tg, Math.min(1, (1.1 + .5 * K3.v) * dt)).normalize(); K3.p.addScaledVector(K3.d, K3.v * dt);
    } else { const u = clamp(P.sea_shark / WL, 0, 1); WAY.getPointAt(u, K3.p); WAY.getTangentAt(u, K3.d); K3.v = dt > 0 && K3.on ? K3.v + (Math.min(8, t0.distanceTo(K3.p) / dt) - K3.v) * Math.min(1, 6 * dt) : 1.5; }
    const side = K3.on && dt > 0 ? clamp((t1.x * K3.d.z - t1.z * K3.d.x) / dt, -2, 2) : 0; K3.bend += (side - K3.bend) * Math.min(1, 4 * dt); K3.ph += (2.2 + 2.1 * K3.v) * dt; K3.on = true;
    right.crossVectors(K3.d, Y).normalize(); up.crossVectors(right, K3.d); const rl = -.32 * K3.bend, c = Math.cos(rl), z = Math.sin(rl); tg.copy(right).multiplyScalar(c).addScaledVector(up, z); up.multiplyScalar(c).addScaledVector(right, -z); m4.makeBasis(K3.d, up, tg); su.uR.value.setFromMatrix4(m4); su.uP.value.copy(K3.p); su.uPh.value = K3.ph; su.uBend.value = K3.bend * .16; su.uAm.value = .8 + .12 * K3.v;
    for (let k = 0; k < 3; k++) { S.shark.p[k] = K3.p.getComponent(k); S.shark.d[k] = K3.d.getComponent(k); }
  }
  // --------------------------------------------------------------------------------------- the lines of sight --
  const LW = 64, LH = Math.ceil(N / LW), pos = new THREE.DataTexture(new Float32Array(4 * LW * LH), LW, LH, THREE.RGBAFormat, THREE.FloatType), nbT = new THREE.DataTexture(new Float32Array(LW * LH * S.KM), LW, LH * S.KM, THREE.RedFormat, THREE.FloatType);
  const LV = `attribute vec2 iL; uniform sampler2D uPos, uNb; uniform float uHalf, uMin, uW, uLk, uOne, uPick, uK; varying vec2 vQ; varying vec3 vC; varying float vB, vS; ${LK.GLSL.ROUND}
vec4 at(float i) { return texelFetch(uPos, ivec2(int(mod(i, ${LW}.)), int(i / ${LW}.)), 0); }
void main() { vec4 a = at(iL.x); float o = texelFetch(uNb, ivec2(int(mod(iL.x, ${LW}.)), int(iL.x / ${LW}.) + ${LH} * int(iL.y)), 0).r; vec4 b = o < 0. ? a : at(o); float mine = step(abs(iL.x - uOne), .5), seen = o < 0. ? 0. : max(smoothstep(0., 1., uLk * 1.6 - .6 * fract(iL.x * .618034)), mine * smoothstep(0., 1., uPick * 2.4 - .22 * iL.y));
  seen *= round_(a.xyz, 1.1) * round_(b.xyz, 1.1); float gr = smoothstep(0., 1., clamp(seen * 1.5, 0., 1.)); vec3 p = mix(a.xyz, mix(a.xyz, b.xyz, gr), position.x); vec4 c = modelViewMatrix * vec4(p, 1.), d = modelViewMatrix * vec4(b.xyz - a.xyz, 0.); vec3 s = normalize(cross(d.xyz + vec3(1e-5), c.xyz)); float sc = length(modelViewMatrix[0].xyz), w = uW * (1. - .25 * mine) * sc, px = w * projectionMatrix[1][1] * uHalf / max(-c.z, 1e-3), k = max(1., uMin / max(px, 1e-3)); c.xyz += s * position.y * w * k; gl_Position = projectionMatrix * c; vQ = position.xy;
  float al = max(a.w * (1. - position.x), b.w); float l = -c.z / sc, far = exp(-max(0., l - 1.8) * .42) * smoothstep(.3, 1.2, l) * mix(1., .5, step(1.5, uK)); far = max(far, .10 + .55 * step(.02, al)); vC = mix(vec3(.075, .34, .42) * mix(1., .45, uPick), vec3(1.6, .55, .07), clamp(al * 1.4, 0., 1.)) * (1. + 1.6 * al) * far; vC = mix(vC, vec3(2.4, 1.5, .35), mine); vB = seen / k * (1. + 1.6 * mine); vS = mine; if (seen < .004) gl_Position = vec4(2., 2., 2., 1.); }`;
  const LF = `uniform float uA; varying vec2 vQ; varying vec3 vC; varying float vB, vS; ${LK.GLSL.FIN} void main() { float w = 1. - vQ.y * vQ.y; vec3 c = vC * w * vB * uA; gl_FragColor = vec4(uFin > .5 ? c / (1. + max(c.b, c.r) * .5) : c, uFin > .5 ? 0. : vS * clamp(c.r * 1.2, 0., 1.)); }`;
  const nl = HI ? 3 : 2, lg = new THREE.InstancedBufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3)); lg.setIndex([0, 1, 2, 1, 3, 2]); { const a = new Float32Array(2 * N * S.KM); let q = 0; for (let j = 0; j < S.KM; j++) for (let i = 0; i < N; i++) { a[q++] = i; a[q++] = j; } lg.setAttribute('iL', new THREE.InstancedBufferAttribute(a, 2)); } lg.instanceCount = N;
  const lu = { uPos: { value: pos }, uNb: { value: nbT }, uMin: { value: .55 }, uW: { value: .0024 }, uLk: { value: 0 }, uK: { value: 7 }, uOne: { value: -1 }, uPick: { value: 0 } }, links = new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: LK.uni(set, lu), vertexShader: LV, fragmentShader: LF, ...LK.OVER, side: THREE.DoubleSide })); links.frustumCulled = false; links.renderOrder = 6; links.name = 'lines of sight'; links.visible = false; set.group.add(links);
  // ------------------------------------------------------------------------------- what drifts in the water --
  const SN = HI ? 1500 : 700, sp = new Float32Array(3 * SN); { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3 * SN; i++) sp[i] = r(); }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const nu = { uEyeL: { value: loc }, uTs: { value: 0 }, ...U };
  const snow = new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: LK.uni(set, nu), vertexShader: `uniform float uHalf, uTs; uniform vec3 uEyeL; varying float vB; void main() { vec3 q = position + vec3(uTs * .006 + .012 * sin(uTs * .3 + position.y * 40.), -uTs * .004, uTs * .003), e = uEyeL / 9.; vec3 p = (fract(q - e) - .5 + e) * 9.; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float sc = length(modelViewMatrix[0].xyz), l = length(mv.xyz) / sc, px = (.0022 + .0035 * fract(position.x * 91.)) * projectionMatrix[1][1] * uHalf * sc / max(-mv.z, 1e-3); gl_PointSize = clamp(px * 2., 1.5, 14.); vB = min(1., px * px * 1.2) * smoothstep(4.5, 2.2, l) * smoothstep(.12, .5, l) * (.35 + .65 * fract(position.z * 57.)); }`, fragmentShader: `uniform float uA; varying float vB; ${LK.GLSL.FIN}${WATER.GLSL} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float w = (1. - d); vec3 q = vec3(.20, .42, .44) * w * w * vB * uA * uDim * uSea * .8; gl_FragColor = vec4(q, 0.); }`, ...LK.ADD })); snow.frustumCulled = false; snow.renderOrder = 5; snow.name = 'snow'; set.group.add(snow);
  // -------------------------------------------------------------------------------------------------- a frame --
  const SNAP = []; let last = -1, warned = 0, lastWarn = 0, was = 0, rest = null;
  const pack = t => ({ t, P: S.P.slice(), D: S.D.slice(), sp: S.sp.slice(), al: S.al.slice(), st: S.st.slice(), roll: S.roll.slice(), bend: S.bend.slice(), time: S.time, k: S.k }), unpack = q => { S.P.set(q.P); S.D.set(q.D); S.sp.set(q.sp); S.al.set(q.al); S.st.set(q.st); S.roll.set(q.roll); S.bend.set(q.bend); S.time = q.time; };
  rest = pack(-1);
  function run(dt, P) { if (dt <= 0) return; let n = Math.min(5, Math.max(1, Math.ceil(dt * 72 * .999 / 1.35))); const h = dt / n; while (n--) S.step(h); }
  function eyes() { const c = GL.camera; if (XRON() && GL.renderer.xr.isPresenting) c.getWorldPosition(cam); else cam.setFromMatrixPosition(c.matrixWorld); set.group.updateWorldMatrix(true, false); inv.copy(set.group.matrixWorld).invert(); loc.copy(cam).applyMatrix4(inv); dir.set(0, 0, -1).transformDirection(c.matrixWorld).transformDirection(inv); }
  // who is drawn how: the near ones finely, the far ones plainly, those behind the eye not at all
  // (the nearest first, in shells of a quarter of a metre: then a fish behind another costs nothing)
  const SH = 72, shell = new Uint8Array(N), first = new Uint16Array(SH + 1), turn = new Uint16Array(N);
  function draw() {
    const A = fish.near.a, B = fish.far.a, P = S.P, D = S.D, xr = XRON(), fine = HI && !xr, lim = fine ? 5.2 : 1.9, most = fine ? 1400 : 260, ex = loc.x, ey = loc.y, ez = loc.z, dx = dir.x, dy = dir.y, dz = dir.z, cone = xr ? -.05 : .25; let a = 0, b = 0; first.fill(0);
    for (let i = 0, j = 0; i < N; i++, j += 3) { const x = P[j] - ex, y = P[j + 1] - ey, z = P[j + 2] - ez, l = Math.sqrt(x * x + y * y + z * z); if (l > .55 && x * dx + y * dy + z * dz < cone * l) { shell[i] = 255; continue; } const q = Math.min(SH - 1, l * 4 | 0); shell[i] = q; first[q + 1]++; }
    for (let q = 0; q < SH; q++) first[q + 1] += first[q]; const all = first[SH]; for (let i = N - 1; i >= 0; i--) if (shell[i] < 255) turn[--first[shell[i] + 1]] = i;
    for (let k = 0; k < all; k++) {
      const i = turn[k], j = 3 * i, T = shell[i] < lim * 4 && a < most ? A : B, o = 12 * (T === A ? a++ : b++), al = S.al[i]; T[o] = P[j]; T[o + 1] = P[j + 1]; T[o + 2] = P[j + 2]; T[o + 3] = S.roll[i]; T[o + 4] = D[j]; T[o + 5] = D[j + 1]; T[o + 6] = D[j + 2]; T[o + 7] = S.bend[i]; T[o + 8] = al < 1.4 ? S.st[i] * Math.min(1, al / .03) * Math.exp(-al * 5.2) : 0; if (one >= 0 && (i === one || S.kin(i))) T[o + 8] = -lu.uPick.value * (i === one ? 1 : .8); T[o + 9] = S.ph[i] % 6.2831853; T[o + 10] = S.size[i]; T[o + 11] = S.seed[i] * .999 + (S.sp[i] > 1.3 ? 1 : 0);
    }
    for (const [q, n] of [[fish.near, a], [fish.far, b]]) { q.g.instanceCount = n; q.m.visible = n > 0; q.ib.clearUpdateRanges(); if (n) { q.ib.addUpdateRange(0, 12 * n); q.ib.needsUpdate = true; } }
  }
  function lines(P) {
    const v = clamp(P.sea_links, 0, 1), o1 = clamp(P.sea_one, 0, 1); lu.uLk.value = v; lu.uK.value = S.k; if (o1 > .003 && one < 0) { let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const x = S.P[3 * i] - loc.x - dir.x * 2.3, y = S.P[3 * i + 1] - loc.y - dir.y * 2.3, z = S.P[3 * i + 2] - loc.z - dir.z * 2.3, d = x * x + y * y + z * z; if (d < m) { m = d; b = i; } } one = b; } else if (o1 <= .003) one = -1; if (one < 0) S.look = null; else { S.look = LK3; LK3[0] = loc.x; LK3[1] = loc.y; LK3[2] = loc.z; LK3[3] = S.P[3 * one]; LK3[4] = S.P[3 * one + 1]; LK3[5] = S.P[3 * one + 2]; LK3[6] = one; } fish.u.uPick.value = o1; lu.uOne.value = one; lu.uPick.value = o1; links.visible = v > .003 || o1 > .003; if (!links.visible) return; const a = pos.image.data, b = nbT.image.data, k = S.k; for (let i = 0; i < N; i++) { const al = S.al[i]; a[4 * i] = S.P[3 * i]; a[4 * i + 1] = S.P[3 * i + 1]; a[4 * i + 2] = S.P[3 * i + 2]; a[4 * i + 3] = al < 1.4 ? S.st[i] * Math.min(1, al / .03) * Math.exp(-al * 3.1) : 0; for (let j = 0; j < k; j++) b[j * LW * LH + i] = j < S.nk[i] ? S.nb[S.KM * i + j] : -1; }
    lg.instanceCount = N * Math.min(k, XRON() ? nl + 1 : 7); pos.needsUpdate = nbT.needsUpdate = true;
  }
  // the fish a ray (in the set's own space) goes nearest to
  function fishAt(O, D) { let b = -1, m = .30; const P = S.P; for (let i = 0; i < N; i++) { const x = P[3 * i] - O.x, y = P[3 * i + 1] - O.y, z = P[3 * i + 2] - O.z, u = x * D.x + y * D.y + z * D.z; if (u < .2) continue; const d = Math.sqrt(Math.max(0, x * x + y * y + z * z - u * u)) + .02 * u; if (d < m) { m = d; b = i; } } return b; }
  const EY = [0, 0, 0], LK3 = [0, 0, 0, 0, 0, 0, -1]; let one = -1, told = 0, sought = 14; const edgeFish = () => { let b = 0, m = -1e9; const s = S.shark; for (let i = 0; i < N; i++) { const q = s.on ? -((S.P[3 * i] - s.p[0]) ** 2 + (S.P[3 * i + 1] - s.p[1]) ** 2 + (S.P[3 * i + 2] - s.p[2]) ** 2) : S.P[3 * i] + S.P[3 * i + 2] * .12; if (q > m) { m = q; b = i; } } return b; };
  // the fish for a warning that gets stuck: one right in front of you that some few others watch, one behind the other
  function nearFish() { const kid = Array.from({ length: N }, () => []); for (let i = 0; i < N; i++) kid[S.nb[S.KM * i]].push(i); let b = 0, m = -1e9; const rx = -dir.z, rz = dir.x, rl = Math.hypot(rx, rz) || 1;
    for (let i = 0; i < N; i++) { const x = S.P[3 * i] - loc.x - dir.x * 2.1 - rx / rl * .35, y = S.P[3 * i + 1] - loc.y - dir.y * 2.1, z = S.P[3 * i + 2] - loc.z - dir.z * 2.1, d = Math.sqrt(x * x + y * y + z * z); if (d > .75) continue; const seen = new Set([i]); for (const j of seen) for (const c of kid[j]) seen.add(c); const q = Math.min(seen.size, 9) - 4 * d; if (q > m) { m = q; b = i; } } return m < -1e8 ? edgeFish() : b; }
  return CTLS(Object.assign(set, { school: S, sharp: [3, 0], fishAt, scare(i) { S.warn(told = i < 0 ? edgeFish() : i, 1); }, at: i => [S.P[3 * i], S.P[3 * i + 1] + .1, S.P[3 * i + 2]], fish, WL, links: lu,
    params: { sea_a: 0, sea_k: 7, sea_shark: 0, sea_steer: 0, sea_x: 0, sea_y: 0, sea_z: 0, sea_rate: 1, sea_warn: 0, sea_links: 0, sea_one: 0, sea_show: 0, sea_dim: 1, sea_foc: 0 },
    update(P, t) {
      S.k = clamp(Math.round(P.sea_k), 1, S.KM); const story = APP.mode === 'story', now = t, d = last < 0 ? 0 : now - last; last = now;
      if (d < -.02 || d > .6) { let q = rest; if (story) for (const s of SNAP) if (s.t <= now && s.t > now - 6 && (q === rest || s.t > q.t)) q = s; unpack(q); sought = 6; K3.on = false; warned = Math.floor(P.sea_warn + 1e-6); swim(P, 0); if (q !== rest) run(Math.min(.06, now - q.t), P); }
      else if (d > 0) { const dt = d * clamp(P.sea_rate, 0, 1); swim(P, dt); run(dt, P); if (story && (!SNAP.length || now - was > 4 || now < was)) { was = now; const i = SNAP.findIndex(s => Math.abs(s.t - now) < 2); if (i >= 0) SNAP[i] = pack(now); else if (SNAP.length < 40) SNAP.push(pack(now)); } }
      else swim(P, 0);
      const w = Math.floor(P.sea_warn + 1e-6); if (w > warned) S.warn(told = S.k < 3 ? nearFish() : edgeFish(), 1); warned = w;
      eyes(); fish.u.uCam.value.copy(cam); fish.u.uShow.value = clamp(P.sea_show, 0, 1); dome.u.uEye.value.copy(loc); S.eye = EY; EY[0] = loc.x; EY[1] = loc.y; EY[2] = loc.z; const ar = XRON() && !XR.clear; U.uSea.value = ar ? 0 : 1; U.uDim.value = P.sea_dim; U.uT.value = S.time % 4096; nu.uTs.value = U.uT.value; dome.m.visible = !ar; snow.visible = !ar; lines(P); if (sought > 0) { sought--; if (P.sea_one > .003) { one = -1; lines(P); } S.part(1); lines(P); } /* (after a jump: the camera arrives a frame later; then the fish to be shown is chosen again and the way to it cleared at once) */ draw(); set.back = 0; { const o1 = one < 0 ? 0 : lu.uPick.value, f = P.sea_foc > .001 && shark.visible ? clamp(P.sea_foc, 0, 1) : 0; set.sharp[1] = Math.max(o1, f); if (f > o1) set.sharp[0] = tg.copy(K3.p).sub(loc).dot(dir) - .2; else if (o1 > 0) set.sharp[0] = tg.set(S.P[3 * one], S.P[3 * one + 1], S.P[3 * one + 2]).sub(loc).dot(dir); } set.lens = .4 * (1 - .8 * lu.uLk.value);
    },
    anchors: { mid: [0, 0, 0], told: () => [S.P[3 * told], S.P[3 * told + 1] + .12, S.P[3 * told + 2]], one: () => (one < 0 ? [0, 0, 0] : [S.P[3 * one], S.P[3 * one + 1] + .1, S.P[3 * one + 2]]), shark: () => [K3.p.x, K3.p.y, K3.p.z] },
    cam: { default: [28, -6, 7.4, 0, .1, 0], wide: [50, -14, 10.5, 0, .4, 0], low: [18, -34, 6.6, 0, .4, 0], under: [20, -60, 6.2, 0, .4, 0], near: [70, -3, 3.6, .9, .2, .5], in: [60, -8, 2.0, .4, .2, .3], hunt: [30, -9, 9.2, .87, -.2, -.5], meet: [30, -5, 7.6, 1.65, .05, -.95], race: [32, -6, 8.8, .75, .05, -.45], out: [30, -13, 8.6, .55, -.15, -.3], front: [30, -5, 7.6, .2, .05, .4], edge: [30, -5, 5.0, 1.3, .1, -.4], far: [34, -7, 4.6, -.9, .1, .9] },
    explore(c) { return { sea_k: +c.k, sea_steer: c.shark === 'no' ? 0 : 1, sea_show: c.show === 'off' ? 0 : 1, sea_links: c.links === 'on' ? 1 : 0, sea_rate: c.rate === 'slow' ? .14 : 1, sea_shark: 0, sea_warn: 0, sea_one: 0, sea_dim: 1, sea_foc: 0 }; },
  }), 'sea', [['shark', ['me', 'own', 'no']], ['k', ['7', '5', '3', '2', '1']], ['show', ['on', 'off']], ['links', ['off', 'on']], ['rate', ['1', 'slow']]]);
};
SETS.sea.prep = () => LK.need('sea');

// The Earth at night with its 3,214 airports and 18,858 routes (OpenFlights 2014), and an outbreak on them (sets/spread.js). The maps are The living globe's (packages/airports3d: NASA Blue
// Marble and Black Marble, NOAA ETOPO 2022, NASA VIIRS clouds), read here by a plainer shader.
//   world_in     0 to 1: the lights fly up from the school (sets/school.js) to their airports; world_earth how much the Earth is there
//   world_routes 0 to 1: the routes; world_day the outbreak's day (-1: none); world_out 0 to 1 how much it is shown
//   world_days   0 to 1: every airport leaves the ground and stands as far from the middle as it takes days, on average, until the illness gets there; the direction stays (sets/spread.js, mean)
//   world_ring   0 to 1: the rings at 10, 20 and 30 days; world_warn 0 to 1: the warning that runs ahead of it
SETS.world = function (K) {
  const { clamp } = K, set = K.newSet('world'), V3 = THREE.Vector3, H = LK.file('net'), N = H.n, E = H.e, HI = LK.hi(), R = 2.25, DAY = .098, LON = 14 * Math.PI / 180, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x));
  const ll = LK.array('net', 'll'), deg = LK.array('net', 'deg'), edges = LK.array('net', 'edges'), day0 = LK.array('net', 'day'), from0 = LK.array('net', 'from'), mean0 = LK.array('net', 'mean'), [code, city, country, name] = new TextDecoder().decode(LK.array('net', 'text')).split('\0').map(p => p.split('\n'));
  const P = new Float32Array(3 * N); for (let i = 0; i < N; i++) { const a = ll[2 * i] * Math.PI / 18000, o = ll[2 * i + 1] * Math.PI / 18000 - LON; P[3 * i] = Math.cos(a) * Math.sin(o); P[3 * i + 1] = Math.sin(a); P[3 * i + 2] = Math.cos(a) * Math.cos(o); }
  // the outbreak on show: the story's (from Vienna), or explore mode's own from any airport
  const OUT = { start: H.vie, at: Float32Array.from(day0, v => (v >= 65535 ? 1e6 : v)), from: Int16Array.from(from0), mean: Float32Array.from(mean0, v => v / 500), net: null };
  const far = d => (d < 30 ? d : 30 + (d - 30) * .22);   // (what is hardly ever reached stands on the last shell, not out of sight)
  // one picture of numbers for all the shaders: a row of three points an airport: its direction and its mean day; the day it is reached in this run, its routes, who from; spare
  const TW = 64, TH = Math.ceil(N / TW), TB = new Float32Array(4 * TW * TH * 2), tab = new THREE.DataTexture(TB, TW, TH * 2, THREE.RGBAFormat, THREE.FloatType);
  function write() { for (let i = 0; i < N; i++) { const a = 4 * i, b = 4 * (TW * TH + i); TB[a] = P[3 * i]; TB[a + 1] = P[3 * i + 1]; TB[a + 2] = P[3 * i + 2]; TB[a + 3] = far(OUT.mean[i]); TB[b] = OUT.at[i]; TB[b + 1] = Math.sqrt(deg[i]); TB[b + 2] = OUT.from[i]; } tab.needsUpdate = true; }
  write();
  const u = { uTab: { value: tab }, uDays: { value: 0 }, uDay: { value: -1 }, uOut: { value: 0 }, uIn: { value: 1 }, uR: { value: R }, uSc: { value: DAY }, uRt: { value: 0 }, uWarn: { value: 0 }, uTurn: { value: 0 }, uPk: { value: -1 }, uVis: { value: 1 } };
  const AT = `uniform sampler2D uTab; uniform float uDays, uDay, uOut, uR, uSc, uWarn; vec4 row(float i, int k) { return texelFetch(uTab, ivec2(int(mod(i, ${TW}.)), int(i / ${TW}.) + ${TH} * k), 0); }
float leave(float i) { return clamp(uDays * 1.5 - .5 * fract(i * .618034), 0., 1.); } float eas(float t) { return t * t * t * (t * (t * 6. - 15.) + 10.); }
vec3 place(vec4 a, float i) { return a.xyz * mix(uR * 1.004, a.w * uSc, eas(leave(i))); }
`;
  // ------------------------------------------------------------------------------------------------- the Earth --
  const tex = {}, U = { tCol: { value: null }, tDat: { value: null }, tSky: { value: null }, uE: { value: 1 }, uSun: { value: new V3(-.86, .22, -.46).normalize() }, uRot: { value: new THREE.Vector2(Math.cos(LON), Math.sin(LON)) } };
  for (const k of ['col', 'dat', 'sky']) { const t = new THREE.CubeTexture(MAPS[k]); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.anisotropy = HI ? 8 : 2; t.needsUpdate = true; tex[k] = t; U['t' + k[0].toUpperCase() + k.slice(1)].value = t; }
  const EF = `uniform samplerCube tCol, tDat, tSky; uniform vec3 uSun; uniform vec2 uRot; uniform float uE, uA; varying vec3 vP, vV; ${LK.GLSL.FIN}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 q = normalize(vP), V = normalize(vV), p = vec3(q.z * uRot.x - q.x * uRot.y, q.y, -(q.x * uRot.x + q.z * uRot.y)), e = normalize(vec3(q.z, 0., -q.x) + vec3(1e-4, 0., 0.)), nn = cross(q, e);
  vec4 d = textureCube(tDat, p), s = textureCube(tSky, p); vec3 raw = textureCube(tCol, p).rgb; raw *= raw; vec2 g = (d.rg * 255. - 128.) * (1.6 / 127.); float coast = (d.b * 255. - 128.) / 127., px = fwidth(coast) + 1e-3, sea = smoothstep(-px, px, coast);
  float mu = dot(q, uSun), nv = max(dot(q, V), 0.), night = 1. - smoothstep(-.14, .08, mu); vec3 n = normalize(q - (e * g.x + nn * g.y) * 1.5), mn = normalize(V + vec3(.5, .75, .1));
  vec3 day = vec3(2.5, 2.2, 1.85) * max(dot(n, uSun), 0.) * smoothstep(-.06, .20, mu) + vec3(1.6, .62, .25) * exp(-mu * mu * 160.) * .16, moon = vec3(.090, .145, .235) * (.18 + .82 * pow(max(dot(n, mn) * .5 + .5, 0.), 3.));
  vec3 land = (raw * .9 + .012) * (day + moon * 1.05), h = normalize(mn + V); float sp = pow(max(dot(q, h), 0.), 90.); vec3 water = mix(vec3(.0032, .0115, .0270), vec3(.0050, .0230, .0340), smoothstep(.5, .25, s.g)) * (.75 * day + moon * 7.) * .62 + vec3(.10, .15, .22) * sp * .35 * (.4 + s.g);
  vec3 c = mix(land, water, sea); c += vec3(.012, .030, .045) * exp(-abs(coast) * 26.) * (.5 + night);   // (the shores a little lit, so that the lands are read by night too)
  float li = s.r * s.r * night; c += mix(vec3(1., .44, .13), vec3(1., .70, .36), smoothstep(.10, .60, li)) * li * .85;
  float cl = s.b * s.b * (3. - 2. * s.b); c = mix(c, vec3(.60, .66, .72) * (day * .8 + moon * .55), cl * (.60 - .42 * night));
  float f = 1. - nv, rim = f * f * f; c += (vec3(.04, .13, .34) * (.20 + 1.1 * smoothstep(-.35, .5, mu)) + vec3(.9, .35, .10) * exp(-(mu + .02) * (mu + .02) * 90.) * .35) * rim; c *= .55 + .45 * smoothstep(0., .25, nv);
  gl_FragColor = fin(dusk(c * uE, uA), 1.);
}`;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 72)); earth.name = 'the Earth'; LK.show(set, earth, soft => LK.mat(set, 'varying vec3 vP, vV; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.); vV = transpose(mat3(modelMatrix)) * (cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }', EF, U, { defines: soft ? { DISSOLVE: 1 } : {} }));
  const air = new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 40), new THREE.ShaderMaterial({ uniforms: LK.uni(set, U), side: THREE.BackSide, vertexShader: 'varying vec3 vP, vV; void main() { vP = position; vec4 w = modelMatrix * vec4(position, 1.); vV = transpose(mat3(modelMatrix)) * (cameraPosition - w.xyz) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 uSun; uniform float uE, uA; varying vec3 vP, vV; ${LK.GLSL.FIN} void main() { vec3 v = normalize(vV), c = vP - v * dot(vP, v); float b = length(c), mu = dot(c / b, uSun), k = exp(-max(b - 1., 0.) * 34.) * smoothstep(1.16, 1.06, b) * smoothstep(.985, 1.002, b); vec3 q = (vec3(.05, .17, .42) * (.20 + 2.2 * smoothstep(-.45, .55, mu)) + vec3(1., .42, .14) * exp(-(mu + .05) * (mu + .05) * 40.) * .35) * k * uE * uA * .8; gl_FragColor = vec4(uFin > .5 ? q / (1. + q.b * .5) : q, 0.); }`, ...LK.ADD })); air.renderOrder = 3; air.frustumCulled = false; air.name = 'the air'; set.group.add(air);
  // --------------------------------------------------------------------------------------------- the airports --
  const pg = new THREE.BufferGeometry(); { const a = new Float32Array(3 * N); for (let i = 0; i < N; i++) a[3 * i] = i; pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); }
  const ports = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: LK.uni(set, u), vertexShader: `${AT}uniform float uHalf, uIn, uPk, uT, uVis; varying vec3 vC; varying float vS, vK;
void main() { float i = position.x; vec4 a = row(i, 0), b = row(i, 1); vec3 p = place(a, i); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float sc = length(modelViewMatrix[0].xyz), lv = eas(leave(i));
  float age = uDay - b.x, hit = uOut * smoothstep(0., .5, age), fl = hit * exp(-max(age, 0.) * .9), old = smoothstep(10., 20., age), z = .0075 + .0021 * b.y; z *= 1. + .30 * hit * (1. - .5 * old) + 1.1 * fl;
  vec3 c = mix(vec3(1., .72, .38), vec3(.55, .78, 1.), lv * .55) * (.42 + .055 * b.y); c = mix(c, c * .50, uOut * (1. - hit)); c = mix(c, mix(vec3(2.3, .22, .05), vec3(.80, .10, .06), old) + vec3(1.6, 1.0, .5) * fl, hit);
  float wn = uWarn * smoothstep(0., 3., a.w - (uDay - 2.)) * (1. - hit); c = mix(c, vec3(1.5, .95, .22) * (.9 + .3 * sin(uT * 4. - a.w * .9)), wn);
  float px = z * 2. * projectionMatrix[1][1] * uHalf * sc / max(-mv.z, 1e-3), pk = step(abs(i - uPk), .5); float big = uHalf * .011; px = px > big ? big + (px - big) * .30 : px;   /* (close by, a dot stays a dot) */ px *= 1. + pk; gl_PointSize = clamp(px * 2.2, 2.4, 260.); vS = min(1., px * px / 1.6); vC = c * uIn * uVis; vK = pk; if (b.x > 1e7) vC *= 0.; }`,
    fragmentShader: `uniform float uA; varying vec3 vC; varying float vS, vK; ${LK.GLSL.FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 q = (vC * (k * k * k * .26 + smoothstep(.20, .10, d) * 1.15) + vec3(1., .94, .85) * dot(vC, vec3(.33)) * exp(-d * 60.) * .5) * vS * uA; if (uFin > .5) q = q / (1. + max(q.r, max(q.g, q.b)) * .45); gl_FragColor = vec4(q, 0.); }`, ...LK.ADD, blendEquation: THREE.MaxEquation })); ports.frustumCulled = false; ports.renderOrder = 6; ports.name = 'airports'; set.group.add(ports);
  // ----------------------------------------------------------------------------------------------- the routes --
  // a line each, its bows in as many pieces as it is long; between the days it is straight
  const EN = HI ? E : 7000, seg = []; let nv = 0; for (let e = 0; e < EN; e++) { const a = edges[2 * e], b = edges[2 * e + 1], c = P[3 * a] * P[3 * b] + P[3 * a + 1] * P[3 * b + 1] + P[3 * a + 2] * P[3 * b + 2], n = clamp(Math.ceil(Math.acos(clamp(c, -1, 1)) / (HI ? .075 : .14)), 2, HI ? 26 : 14); seg.push(n); nv += n + 1; }
  const rp = new Float32Array(3 * nv), ri = new Uint32Array(2 * (nv - EN)); { let v = 0, q = 0; for (let e = 0; e < EN; e++) for (let k = 0; k <= seg[e]; k++, v++) { rp[3 * v] = edges[2 * e]; rp[3 * v + 1] = edges[2 * e + 1]; rp[3 * v + 2] = k / seg[e]; if (k) { ri[q++] = v - 1; ri[q++] = v; } } }
  const ARC = `vec3 arc(vec4 a, vec4 b, float x, float i, float j) { float c = clamp(dot(a.xyz, b.xyz), -1., 1.), w = acos(c), s = max(sin(w), 1e-3); vec3 g = (a.xyz * sin((1. - x) * w) + b.xyz * sin(x * w)) / s * uR * (1.004 + .30 * min(w, 1.7) * w * .42 * x * (1. - x) * 4. * .5); float l = eas(clamp(uDays * 1.5 - .25, 0., 1.)); return mix(g, mix(place(a, i), place(b, j), x), l); }
`;
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setIndex(new THREE.BufferAttribute(ri, 1));
  const routes = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ uniforms: LK.uni(set, u), vertexShader: `${AT}${ARC}uniform float uRt, uIn, uVis; varying vec3 vC; void main() { float i = position.x, j = position.y, x = position.z; vec4 a = row(i, 0), b = row(j, 0), c = row(i, 1), d = row(j, 1); vec3 p = arc(a, b, x, i, j); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
  float on = smoothstep(0., 1., clamp(uRt * 2.2 - 1.2 * fract((i + j) * .618034), 0., 1.)), dr = step(x, on + .001), hit = uOut * smoothstep(0., 2., uDay - max(c.x, d.x)), w = length(b.xyz - a.xyz); vC = (vec3(.030, .100, .170) * (.16 + .030 * min(c.y, d.y)) * mix(1., .10, uOut) * mix(1., .40, eas(uDays)) + vec3(.090, .0125, .0022) * hit * mix(.15 + .75 * smoothstep(.03, .45, w), .26, eas(uDays))) * on * dr * uIn * uVis * (.55 + .45 * smoothstep(1.4, .2, w)) * (.45 + .55 * smoothstep(.02, .30, w)); if (uRt < .003) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform float uA; varying vec3 vC; ${LK.GLSL.FIN} void main() { gl_FragColor = vec4(vC * uA * .9, 0.); }`, ...LK.ADD })); routes.frustumCulled = false; routes.renderOrder = 5; routes.name = 'routes'; set.group.add(routes);
  // the ways it took: from the city it came from, during the days before it arrives
  const SG = 14, wp = [], wi = []; for (let k = 0; k <= SG; k++) { wp.push(k / SG, -1, 0, k / SG, 1, 0); if (k) { const q = 2 * k; wi.push(q - 2, q - 1, q, q - 1, q + 1, q); } } const wg = new THREE.InstancedBufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setIndex(wi); { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = i; wg.setAttribute('iJ', new THREE.InstancedBufferAttribute(a, 1)); } wg.instanceCount = N;
  const ways = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: LK.uni(set, { ...u, uMin: { value: 1.3 } }), side: THREE.DoubleSide, vertexShader: `${AT}${ARC}attribute float iJ; uniform float uHalf, uMin, uVis; varying vec3 vQ; varying float vB; void main() { vec4 d = row(iJ, 1); float i = d.z, age = uDay - d.x + 1.3, x = position.x; if (i < 0. || age < 0. || age > 12. || uOut < .01) { gl_Position = vec4(2., 2., 2., 1.); vQ = vec3(0.); vB = 0.; return; }
  vec4 a = row(i, 0), b = row(iJ, 0); vec3 p = arc(a, b, x, i, iJ), q = arc(a, b, x + .02, i, iJ); vec4 m = modelViewMatrix * vec4(p, 1.), n = modelViewMatrix * vec4(q, 1.); vec3 s = normalize(cross(n.xyz - m.xyz + vec3(1e-6), m.xyz)); float sc = length(modelViewMatrix[0].xyz), w = .0050 * sc, px = w * projectionMatrix[1][1] * uHalf / max(-m.z, 1e-3), k = max(1., uMin / max(px, 1e-3)); m.xyz += s * position.y * w * k; gl_Position = projectionMatrix * m; vQ = vec3(x, position.y, min(age / 1.3, 1.)); vB = uOut * uVis / k * (age < 1.3 ? 1. : exp(-(age - 1.3) * .42) * .8 + .05) * mix(1., .62, eas(uDays)); }`,
    fragmentShader: `uniform float uA; varying vec3 vQ; varying float vB; ${LK.GLSL.FIN} void main() { if (vQ.x > vQ.z) discard; float w = 1. - vQ.y * vQ.y, h = vQ.z - vQ.x; vec3 q = (vec3(1.0, .13, .035) * w * (.30 + .9 * exp(-h * 3.5)) + vec3(1.5, .9, .5) * w * w * exp(-h * 26.) * step(vQ.z, .999) * 1.6) * vB * uA; if (uFin > .5) q = q / (1. + q.r * .5); gl_FragColor = vec4(q, 0.); }`, ...LK.ADD, blendEquation: THREE.MaxEquation })); ways.frustumCulled = false; ways.renderOrder = 7; ways.name = 'ways'; set.group.add(ways);
  // ------------------------------------------------------------------------------- the days as rings, the front --
  const rings = []; for (const d of [10, 20, 30]) { const m = new THREE.Mesh(new THREE.TorusGeometry(d * DAY, .0032, 4, 160), new THREE.ShaderMaterial({ uniforms: LK.uni(set, { uV: { value: 0 } }), vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uA, uV; ${LK.GLSL.FIN} void main() { gl_FragColor = vec4(vec3(.26, .42, .55) * uV * uA, 0.); }`, ...LK.ADD })); m.rotation.x = Math.PI / 2; m.renderOrder = 4; m.name = 'ring ' + d; set.group.add(m); rings.push(m); }
  const fu = { uV: { value: 0 }, uCl: { value: new V3(1.1, .16, .07) } }, front = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({ uniforms: LK.uni(set, fu), vertexShader: 'varying vec3 vN, vV, vO; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); vO = position; vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }', fragmentShader: `uniform float uA, uV; uniform vec3 uCl; varying vec3 vN, vV, vO; ${LK.GLSL.FIN} float net(float x) { float w = fwidth(x); return w > .4 ? 0. : 1. - smoothstep(.6, 1.6, abs(fract(x + .5) - .5) / max(w, 1e-4)); }
void main() { float f = 1. - abs(dot(normalize(vN), normalize(vV))), e = f * f * smoothstep(1., .72, f); vec3 o = normalize(vO); float g = max(net(asin(clamp(o.y, -1., 1.)) * 3.8197), net(atan(o.x, o.z) * 3.8197) * smoothstep(.985, .90, abs(o.y))); gl_FragColor = vec4(uCl * (e * .25 + .010 + g * (.040 + .13 * f * f)) * uV * uA, 0.); }`, ...LK.ADD })); front.renderOrder = 4; front.name = 'front'; set.group.add(front);
  // each day's shell as its outline, the circle a ball shows to whoever looks (each eye its own), softly lit inwards: a thin band, no large see-through ball
  const og = new THREE.BufferGeometry(), NO = 144; { const p = [], ix = []; for (let d = 0; d < 3; d++) for (let k = 0; k <= NO; k++) { p.push(k / NO * 6.283185, 0, d, k / NO * 6.283185, 1, d); if (k) { const q = 2 * (d * (NO + 1) + k); ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } } og.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); og.setIndex(ix); }
  const shells = new THREE.Mesh(og, new THREE.ShaderMaterial({ uniforms: LK.uni(set, { uV: { value: 0 } }), side: THREE.DoubleSide, vertexShader: `varying float vI; varying float vG; void main() { float r = (position.z + 1.) * ${(10 * DAY).toFixed(4)} * length(modelViewMatrix[0].xyz); vec3 c = modelViewMatrix[3].xyz, w = normalize(c); float D = length(c), q = r / D; vI = position.y; vG = position.z; vec3 s = normalize(cross(w, abs(w.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), t = cross(s, w); float h = r * sqrt(max(1. - q * q, 0.)) * (1. - .085 * position.y); vec4 m = vec4(c - w * r * q + (s * cos(position.x) + t * sin(position.x)) * h, 1.); gl_Position = q > .96 ? vec4(2., 2., 2., 1.) : projectionMatrix * m; }`,
    fragmentShader: `uniform float uA, uV; varying float vI, vG; ${LK.GLSL.FIN} void main() { float k = 1. - vI, e = smoothstep(0., .06, vI); gl_FragColor = vec4(vec3(.20, .36, .52) * (k * k * k * .30 * e + smoothstep(.10, .03, abs(vI - .05)) * .35) * (1. - .22 * vG) * uV * uA, 0.); }`, ...LK.ADD })); shells.frustumCulled = false; shells.renderOrder = 4; shells.name = 'shells of ten days'; set.group.add(shells);
  // --------------------------------------------------------------------- the towns that are named: a pin and a ring --
  const pinP = new Float32Array(18), pinG = new THREE.BufferGeometry(), pinO = Float32Array.from([0, 0, 1, 1, 2, 2]); pinG.setAttribute('position', new THREE.BufferAttribute(pinP, 3)); pinG.setAttribute('aO', new THREE.BufferAttribute(pinO, 1)); const pu = { uM: { value: new V3() } };
  const pins = new THREE.LineSegments(pinG, new THREE.ShaderMaterial({ uniforms: LK.uni(set, pu), vertexShader: 'attribute float aO; uniform vec3 uM; varying float vB; void main() { vB = aO < .5 ? uM.x : aO < 1.5 ? uM.y : uM.z; gl_Position = vB < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform float uA; varying float vB; ${LK.GLSL.FIN} void main() { gl_FragColor = fin(vec3(.80, .84, .88), uA * vB); }`, ...LK.OVER })); pins.frustumCulled = false; pins.renderOrder = 9; pins.name = 'pins'; set.group.add(pins);
  const pinR = new THREE.Points(pinG, new THREE.ShaderMaterial({ uniforms: LK.uni(set, pu), vertexShader: 'attribute float aO; uniform vec3 uM; uniform float uHalf; varying float vB, vP; void main() { vB = aO < .5 ? uM.x : aO < 1.5 ? uM.y : uM.z; vec4 mv = modelViewMatrix * vec4(position, 1.); vP = clamp(.052 * 2. * projectionMatrix[1][1] * uHalf * length(modelViewMatrix[0].xyz) / max(-mv.z, 1e-3), 11., 64.); gl_PointSize = vP; gl_Position = vB < .01 || (gl_VertexID & 1) == 1 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv; }', fragmentShader: `uniform float uA; varying float vB, vP; ${LK.GLSL.FIN} void main() { float r = length(gl_PointCoord * 2. - 1.), w = 3.2 / vP, k = smoothstep(w, w * .35, abs(r - .74)); if (k < .02) discard; gl_FragColor = fin(vec3(.92, .95, .98), k * uA * vB); }`, ...LK.OVER })); pinR.frustumCulled = false; pinR.renderOrder = 9; pinR.name = 'rings round the towns'; set.group.add(pinR);
  set.stars = DOTS.stars(set, HI ? 1800 : 900, 1);
  // ------------------------------------------------------------------------------- the lights, out of the sea --
  const fly = DOTS.fly(set, { c0: '#bfeef2', c1: '#ffc27a', s0: .055, s1: .020, swirl: .22 }), who = new Uint16Array(N); let paired = false;
  for (let i = 0; i < 3 * N; i++) fly.to[i] = P[i] * R * 1.004;
  const where = (i, D) => { const a = Math.max(0, Math.min(1, D * 1.5 - .5 * ((i * .618034) % 1))), e = a * a * a * (a * (a * 6 - 15) + 10); return R * 1.004 * (1 - e) + far(OUT.mean[i]) * DAY * e; };
  const S0 = { days: 0 }, at = (i, up = 1.02) => { const r = where(i, S0.days) * up; return [P[3 * i] * r, P[3 * i + 1] * r, P[3 * i + 2] * r]; }, find = c => code.indexOf(c), port = c => { const i = find(c); return () => at(i); };
  // the airport a ray (in the set's own space) goes nearest to; on the globe only those this side of it
  const PIN = [find('VIE'), find('IAD'), find('BTS')], pinTop = (c, d) => { const i = find(c); return () => { const r = where(i, S0.days) + d; return [P[3 * i] * r, P[3 * i + 1] * r, P[3 * i + 2] * r]; }; };
  function portAt(O, D) { let b = -1, m = .05; const flat = S0.days < .5; for (let i = 0; i < N; i++) { const r = where(i, S0.days), px = P[3 * i] * r, py = P[3 * i + 1] * r, pz = P[3 * i + 2] * r, x = px - O.x, y = py - O.y, z = pz - O.z, u = x * D.x + y * D.y + z * D.z; if (u < .1 || (flat && px * x + py * y + pz * z > 0)) continue; const d = Math.sqrt(Math.max(0, x * x + y * y + z * z - u * u)) - .0016 * Math.sqrt(deg[i]); if (d < m) { m = d; b = i; } } return b; }
  const kmFrom = i => { const a = 3 * OUT.start, b = 3 * i; return 6371 * Math.acos(clamp(P[a] * P[b] + P[a + 1] * P[b + 1] + P[a + 2] * P[b + 2], -1, 1)); };
  // the outbreak from another airport: its run at once, the mean of many runs one more a frame
  const AV = { left: 0, n: 0, sum: null };
  function average() { if (!AV.left) return; const o = SPREAD.run(OUT.net, OUT.start, 1000 + AV.left), k = ++AV.n; for (let i = 0; i < N; i++) { AV.sum[i] += Math.min(o.at[i], SPREAD.LATE); OUT.mean[i] = AV.sum[i] / k; } if (!--AV.left || AV.n % 4 === 0) write(); }
  // whose outbreak is on show: -1 the story's
  let mine = -1; const want = i => { if (i === mine) return; mine = i; if (i < 0) story(); else start(i, 1); };
  function start(i, seed) { OUT.net = OUT.net || SPREAD.net(N, edges); OUT.start = i; const o = SPREAD.run(OUT.net, i, seed || 1); OUT.at.set(o.at); OUT.from.set(o.from); AV.sum = AV.sum || new Float32Array(N); for (let j = 0; j < N; j++) OUT.mean[j] = AV.sum[j] = Math.min(o.at[j], SPREAD.LATE); AV.n = 1; AV.left = 19; write(); }
  function story() { AV.left = 0; OUT.start = H.vie; for (let i = 0; i < N; i++) { OUT.at[i] = day0[i] >= 65535 ? 1e6 : day0[i]; OUT.from[i] = from0[i]; OUT.mean[i] = mean0[i] / 500; } write(); }
  return CTLS(Object.assign(set, { OUT, P, code, city, country, name, deg, at, find, portAt, kmFrom, want, start, story, R, DAY, N, E, lon: LON, u, tex, far, count: d => SPREAD.count(OUT.at, d), where: () => S0.days,
    params: { world_a: 0, world_in: 1, world_earth: 1, world_routes: 1, world_day: -1, world_out: 0, world_days: 0, world_ring: 0, world_warn: 0, world_glow: 1, world_turn: 0, world_mark: 0 },
    update(S, t) {
      if (APP.mode !== 'explore') want(-1); average(); S0.days = S.world_days; const inn = clamp(S.world_in, 0, 1); if (inn < .999) { if (!paired) { const w = DOTS.pair(SCHOOL.P, P); who.set(w); paired = true; } const F = fly.from, Q = SCHOOL.P; if (inn < .55 || fly.stale !== false) { for (let j = 0; j < N; j++) { const a = 3 * who[j]; F[3 * j] = Q[a]; F[3 * j + 1] = Q[a + 1]; F[3 * j + 2] = Q[a + 2]; } fly.done(); fly.stale = inn < .55; } } else { paired = false; fly.stale = true; }
      fly.put(inn, inn < .999 ? S.world_glow * (1 - sm((inn - .86) / .14)) : 0); u.uIn.value = sm((inn - .80) / .20);
      const eOn = clamp(S.world_earth, 0, 1), k = Math.max(1e-3, R * (1 - sm(S.world_days * 1.25))); earth.visible = air.visible = eOn > .003 && k > .02; earth.scale.setScalar(k); air.scale.setScalar(k); U.uE.value = eOn * (1 - .55 * S.world_out * (1 - S.world_days)) ;
      u.uDays.value = clamp(S.world_days, 0, 1); u.uDay.value = S.world_day; u.uOut.value = clamp(S.world_out, 0, 1); u.uRt.value = clamp(S.world_routes, 0, 1); u.uWarn.value = clamp(S.world_warn, 0, 1); set.stars.value = clamp(S.world_earth, 0, 1) * 1.6;
      for (const r of rings) r.material.uniforms.uV.value = clamp(S.world_ring, 0, 1); const fr = Math.max(0, S.world_day + 2) * DAY; fu.uV.value = clamp(S.world_ring, 0, 1) * u.uOut.value * sm(fr * 3); front.scale.setScalar(Math.max(.001, fr)); front.visible = fu.uV.value > .003; for (const r of rings) r.visible = S.world_ring > .003; shells.visible = S.world_ring > .003; shells.material.uniforms.uV.value = clamp(S.world_ring, 0, 1);
      const mk = S.world_mark; pins.visible = pinR.visible = mk > .003; if (mk > .003) { pu.uM.value.set(clamp(mk, 0, 1), clamp(mk - 1, 0, 1), clamp(mk - 2, 0, 1)); for (let q = 0; q < 3; q++) { const i = PIN[q], r = where(i, S0.days), h = r + (q === 2 ? .20 : .13) * (1 - .35 * clamp(S0.days, 0, 1)); for (let k = 0; k < 3; k++) { pinP[6 * q + k] = P[3 * i + k] * r; pinP[6 * q + 3 + k] = P[3 * i + k] * h; } } pinG.attributes.position.needsUpdate = true; }
      set.group.rotation.y = S.world_turn; set.back = .5; set.lens = .15;
    },
    anchors: { vie: pinTop('VIE', .16), jfk: port('JFK'), nrt: port('NRT'), bts: pinTop('BTS', .23), iad: pinTop('IAD', .16), dxb: port('DXB'), syd: port('SYD'), grz: port('GRZ'), brq: port('BRQ'), fra: port('FRA'), top: [0, R * 1.1, 0], d10: [10 * DAY * .7, 0, 10 * DAY * .714], d20: [20 * DAY * .7, 0, 20 * DAY * .714], d30: [30 * DAY * .7, 0, 30 * DAY * .714] },
    cam: { default: [0, 22, 7.6, 0, 0, 0], school: [30, -4, 8.6, 0, .1, 0], europe: [2, 38, 4.6, 0, 1.0, .9], atlantic: [-46, 36, 6.1, .1, .55, .3], far: [-20, 20, 8.6, 0, 0, 0], days: [24, 18, 8.0, 0, 0, 0], inside: [40, 20, 7.0, 0, 0, 0] },
    explore(c) { const d = c.map === 'days' ? 1 : 0, q = c.t % 32, day = c.day === 'no' ? -1 : c.day === 'run' ? Math.min(40, q * 1.7) : +c.day; return { world_in: 1, world_earth: 1, world_routes: c.routes === 'off' ? 0 : 1, world_days: d, world_ring: d, world_day: day, world_out: c.day === 'no' ? 0 : 1, world_warn: c.warn === 'on' && c.day !== 'no' ? 1 : 0, world_glow: 1, world_turn: 0, world_mark: 1 }; },
  }), 'world', [['map', ['map', 'days'], { like: true }], ['day', ['run', '10', '20', '30', 'no']], ['warn', ['off', 'on'], { when: c => c.day !== 'no' }], ['routes', ['on', 'off']]]);
};
// the maps: six pictures each, decoded while the story loads
const MAPS = { col: [], dat: [], sky: [], n: 0, went: false, err: null };
SETS.world.prep = () => {
  if (MAPS.err) { const e = MAPS.err; MAPS.err = null; MAPS.went = false; MAPS.n = 0; throw e; }
  if (!MAPS.went) { MAPS.went = true; for (const k of ['col', 'dat', 'sky']) for (let f = 0; f < 6; f++) fetch(pkgUrl(`data/${k}1024-${f}.avif`)).then(r => { if (!r.ok) throw new Error('the Earth: HTTP ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(x => { MAPS[k][f] = x; MAPS.n++; }).catch(e => { MAPS.err = e; }); }
  return LK.need('net') && MAPS.n >= 18;
};

// Skin from above: 3,214 cells side by side, a scratch, and the message that runs from cell to cell and closes it. Each cell is a low dome; where two domes meet the
// higher one hides the other, so the cells share out the ground between them by themselves, as cobblestones do. One unit is about 160 micrometres, a cell about 18 across.
//   skin_in     0 to 1: the lights come down out of the net before and go into the cells' nuclei
//   skin_cut    0 to 1: the scratch runs through, from left to right; the cells in its way come off
//   skin_h      hours since then: the message (the ERK wave: about 1.5 micrometres a minute, Hiratsuka 2015 eLife) runs from the edge into the skin, wave after wave; the cells creep in
//   skin_msg    how brightly it is shown
//   skin_stuck  0 to 1: one cell in which the switch is stuck, and its daughters: skin_mound 0 to 1 how far they have piled up; skin_cure 0 to 1: they fall silent
SETS.skin = function (K) {
  const { clamp } = K, set = K.newSet('skin'), HI = LK.hi(), N = 3214, A = .113, V3 = THREE.Vector3, sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  // the cells' places: the 3,214 nearest to the middle of a loose honeycomb, then pushed a little apart
  const pts = []; { const h = A * Math.sqrt(3) / 2; for (let j = -45; j <= 45; j++) for (let i = -45; i <= 45; i++) { const x = (i + (j & 1) * .5) * A + (rnd() - .5) * A * .62, z = j * h + (rnd() - .5) * A * .62; pts.push([x, z, x * x + z * z]); } pts.sort((a, b) => a[2] - b[2]); pts.length = N; }
  { const G = 90, L = 9, c = L / G, cell = p => clamp(Math.floor((p[0] + L / 2) / c), 0, G - 1) + G * clamp(Math.floor((p[1] + L / 2) / c), 0, G - 1); for (let it = 0; it < 4; it++) { const B = Array.from({ length: G * G }, () => []); pts.forEach((p, i) => B[cell(p)].push(i)); const mv = pts.map(() => [0, 0]); pts.forEach((p, i) => { const q = cell(p), x = q % G, y = (q / G) | 0; for (let v = Math.max(0, y - 1); v <= Math.min(G - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(G - 1, x + 1); u++) for (const j of B[u + G * v]) { if (j === i) continue; const a = p[0] - pts[j][0], b = p[1] - pts[j][1], d = Math.hypot(a, b); if (d < A * .98 && d > 1e-6) { const k = (A * .98 - d) / d * .26; mv[i][0] += a * k; mv[i][1] += b * k; } } }); pts.forEach((p, i) => { p[0] += mv[i][0]; p[1] += mv[i][1]; }); } }
  const WW = .62, WV = x => .16 * Math.sin(x * 1.25 + .5) + .06 * Math.sin(x * 3.1 + 1.7), hill = (x, z) => .13 * Math.sin(x * .9 + .6) * Math.cos(z * .8) + .07 * Math.sin(x * 1.7 - z * 1.3 + 2.);
  const GL_ = `float wv(float x) { return .16 * sin(x * 1.25 + .5) + .06 * sin(x * 3.1 + 1.7); } float hill(vec2 p) { return .13 * sin(p.x * .9 + .6) * cos(p.y * .8) + .07 * sin(p.x * 1.7 - p.y * 1.3 + 2.); }
`;
  // the mound of the cells that never stop: places in a heap round SQ, the innermost first
  const SQ = [1.30, 1.02], NM = 520, heap = []; for (let i = 0; i < NM; i++) { const u = (i + .5) / NM, a = i * 2.39996, r = .62 * Math.cbrt(u), y = 1 - ((i * .7548777) % 1), q = Math.sqrt(1 - y * y); heap.push([r * q * Math.cos(a), r * y * .72, r * q * Math.sin(a), r]); }
  const NT = N + NM, iA = new Float32Array(4 * NT), iB = new Float32Array(4 * NT); let lost = 0;
  pts.forEach((p, i) => { const d = p[1] - WV(p[0]), off = Math.abs(d) < WW / 2 + (rnd() - .5) * .03; if (off) lost++; iA.set([p[0], p[1], d, off ? 1 : 0], 4 * i); iB.set([rnd(), rnd(), rnd(), 0], 4 * i); }); heap.forEach((p, i) => { iA.set([p[0], p[2], p[1], 2], 4 * (N + i)); iB.set([rnd(), rnd(), rnd(), p[3] / .62], 4 * (N + i)); });
  const rows = HI ? [.28, .52, .74, .90, 1] : [.45, .78, 1], sides = HI ? 20 : 11, dp = [0, 0, 0], di = []; rows.forEach((r, j) => { for (let k = 0; k < sides; k++) { const a = (k + (j & 1) * .5) / sides * 6.28318; dp.push(r * Math.cos(a), 0, r * Math.sin(a)); } const s = 1 + j * sides; for (let k = 0; k < sides; k++) { const n = (k + 1) % sides; if (!j) di.push(0, s + n, s + k); else { const o = s - sides; di.push(o + k, o + n, s + k, o + n, s + n, s + k); } } });
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); g.setIndex(di); g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 4)); g.instanceCount = NT;
  const u = { uCut: { value: 0 }, uH: { value: 0 }, uMsg: { value: 0 }, uIn: { value: 1 }, uStuck: { value: 0 }, uMound: { value: 0 }, uCure: { value: 0 }, uSQ: { value: new THREE.Vector2(...SQ) }, uPt: { value: new THREE.Vector4(9, 9, 0, 0) } };
  // where a cell is and how awake: closing in, the message's waves (the first one sharp, those after it broader and weaker), and how far each has come
  const MOVE = `uniform float uCut, uH, uMsg, uIn, uStuck, uMound, uCure, uT; uniform vec2 uSQ; uniform vec4 uPt; ${GL_}
float shut(float h) { return smoothstep(.4, 7.6, h); }
float wave(float d, float h, float j) { float a = 0.; for (int k = 0; k < 4; k++) { float t = h - .05 - float(k) * 2.35, f = t * .56 - d + j * .11, on = smoothstep(0., .07, f) * exp(-max(f, 0.) * (k == 0 ? 3.0 : 3.8)); a = max(a, step(0., t) * on * (k == 0 ? 1. : .82) * exp(-d * .20)); } return a; }
`;
  // a soft noise: worked out on a computer, looked up in a small picture on a headset or a phone (the same noise, a sixth of the work)
  const NOISE = HI ? `float h1(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }` : 'uniform sampler2D uNs; float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return texture2D(uNs, (i + f + .5) / 128.).r; }';
  if (!HI) { const a = new Uint8Array(128 * 128).map(() => rnd() * 256), t = new THREE.DataTexture(a, 128, 128, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; u.uNs = { value: t }; }
  const VS = `attribute vec4 iA, iB; uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec4 vQ; varying vec4 vW; varying float vR; varying vec3 vT; ${MOVE}${LK.GLSL.ROUND}${LK.GLSL.HAZE}
void main() {
  float kind = iA.w, r = length(position.xz), e = 0., act = 0., bad = 0., s = 1., rad = .098; vec2 c = iA.xy, l = position.xz; vec3 q; float lift = 0., spin = 0.;
  if (kind < 1.5) {
    float d = abs(iA.z) - ${(WW / 2).toFixed(3)}, sg = sign(iA.z), cut = smoothstep(-3.6, 3.6, c.x) , gone = clamp((uCut * 1.3 - cut) * 5., 0., 1.);
    if (kind > .5) { lift = gone * (1. - .45 * gone) * (.10 + .34 * iB.x * iB.x); s = 1. - smoothstep(.30, .95, gone); spin = gone * (iB.y - .35) * 4.; c += gone * vec2(.35 + .5 * iB.z, sg * (.05 + .22 * iB.x)) * .8; if (s < .01) { gl_Position = vec4(2., 2., 2., 1.); return; } }
    else { float op = step(.5, gone), cl = shut(uH) * op, k = exp(-max(d, 0.) * 1.15); e = op * exp(-max(d, 0.) * 9.) * (1. - smoothstep(6.4, 7.8, uH)); c.y -= sg * cl * ${(WW / 2 + .012).toFixed(3)} * k; float st = 1. + .85 * cl * k; rad *= 1. + .30 * cl * k + .25 * e; l.y *= mix(1., st, .7); l.y -= sg * e * .30 * smoothstep(0., 1., -sg * position.z); act = wave(max(d, 0.), uH, iB.x) * op * uMsg; }
    float pd = length(iA.xy - uPt.xy); if (uPt.z > 0.) act = max(act, smoothstep(0., .07, uPt.z * .9 - pd + iB.x * .11) * exp(-max(uPt.z * .9 - pd, 0.) * 3.2) * exp(-pd * .35) * uPt.w);
    float sq = length(iA.xy - uSQ); bad = uStuck * smoothstep(.075, .045, sq); act = max(act, uStuck * (1. - uCure) * smoothstep(.0, .5, uStuck) * .35 * exp(-sq * 3.2) * (.6 + .4 * sin(uT * 2.2 + sq * 9.)));
    if (uMound > .01 && sq < .62 * uMound * .92) lift -= .03;
  } else { float on = smoothstep(iB.w - .06, iB.w + .03, uMound * 1.04) * step(.004, uMound); s = on * (.95 + .2 * iB.x); bad = uStuck; c = uSQ + iA.xy * (.90 + .10 * on); lift = iA.z * on - .02; rad = .088; if (s < .02) { gl_Position = vec4(2., 2., 2., 1.); return; } }
  { float rd = round_(vec3(c.x, hill(c) + lift, c.y), 1.); s *= rd; if (rd < .02) { gl_Position = vec4(2., 2., 2., 1.); return; } }
  float hh = .058 * (kind > 1.5 ? .80 + .5 * iB.y : .52 + 1.05 * iB.y * iB.y), a = kind > 1.5 ? 1.15 : .46; float bl = kind > 1.5 ? 1. - r * r : 1. - r * r * (.35 + .65 * r * r); vec2 of = l * rad * s; vec2 w = c + of; float y = hill(w) + lift + (hh * bl * a * 1.25 + .012 * act - .035 * r * r * r * r) * s - e * .034 * smoothstep(.2, 1., -sign(iA.z) * position.z);
  if (kind > 1.5) { vec3 o = normalize(vec3(iA.x, iA.z + .10, iA.y) + 1e-4), t1 = normalize(cross(o, vec3(.1, .2, 1.))), t2 = cross(o, t1); q = vec3(c.x, hill(c) + lift, c.y) + (t1 * position.x + t2 * position.z) * rad * s * 1.05 + o * (bl * .058) * s; vN = normalMatrix * normalize(o + (t1 * position.x + t2 * position.z) * .85); }
  else { float cs = cos(spin), sn = sin(spin); float sl = (.30 + 1.15 * r * r) * (.75 + .5 * iB.y); vec3 n = normalize(vec3(l.x * sl, 1., l.y * sl)); if (kind > .5) { q = vec3(c.x + of.x * cs, y + of.x * sn, c.y + of.y); n = vec3(n.x * cs - n.y * sn, n.x * sn + n.y * cs, n.z); } else q = vec3(w.x, y, w.y); float hx = hill(c + vec2(.05, 0.)) - hill(c - vec2(.05, 0.)), hz = hill(c + vec2(0., .05)) - hill(c - vec2(0., .05)); n = normalize(n - vec3(hx, 0., hz) * 10.); vN = normalMatrix * n; }
  vec4 mv = modelViewMatrix * vec4(q, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vQ = vec4(position.xz, iB.xy); vW = vec4(act, bad, e, kind); vR = iB.z; vT = normalize(-mv.xyz * mat3(modelViewMatrix));
}`;
  const FS = `uniform float uA, uT, uCure, uIn; uniform vec3 uCam; varying vec3 vN, vP, vK, vY; varying vec4 vQ; varying vec4 vW; varying float vR; varying vec3 vT; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
${NOISE}
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 l = vQ.xy; float r = length(l), px = fwidth(r), fine = 1. - smoothstep(.02, .09, px); vec3 V = normalize(-vP), N = normalize(vN); vec2 sd = vQ.zw * 37.;
  // the skin of a cell: tiny short ridges, a labyrinth
  float w1 = ns(l * 2.6 + sd), w2 = ns(l * 5.1 - sd), rg = abs(ns(l * 19. + w2 * 2.4 + sd) * 2. - 1.) * 1.6, rn = fine * (1. - smoothstep(.75, 1., r)); vec2 gd = vec2(dFdx(rg), dFdy(rg)); N = normalize(N + (gd.x * normalize(dFdx(vP)) + gd.y * normalize(dFdy(vP))) * .10 * rn * smoothstep(.6, .05, length(gd)));
  float ao = 1. - .80 * smoothstep(.42, .80, r), act = vW.x, bad = vW.y, quiet = bad * uCure; vec3 base = mix(vec3(.205, .066, .070), vec3(.285, .108, .098), vR); base = mix(base, vec3(.15, .042, .066), .45 * w1); base *= .86 + .30 * smoothstep(.45, .8, ns(l * 15. - sd)) * fine; base = mix(base, base * vec3(1.35, 1.12, 1.10), smoothstep(.45, .85, r));
  // (its nucleus lies deep inside: it shifts against the skin as you move, and has no hard edge)
  float nz = ns(l * 9. + sd); vec3 T = normalize(vT); vec2 nc = l - (vQ.zw - .5) * .30 - T.xz / max(T.y, .42) * .26 * (1. - r * r) * step(vW.w, 1.5); nc *= mat2(.9, .35, -.35, .9); float nd = length(nc * vec2(1., 1.16 + .2 * vR)) + .05 * (w2 - .5), nu = 0.; vec3 alb = base; if (nd < .42) { float nl = smoothstep(.085, .035, length(nc - vec2(.07, .04))) + smoothstep(.06, .02, length(nc + vec2(.09, .03))); nu = smoothstep(.42, .13, nd); alb = mix(alb, vec3(.105, .040, .082) * (.75 + .7 * nz), nu * .62) * (1. - .35 * nl * fine); } alb *= .93 + .10 * rg * rn;
  alb = mix(alb, vec3(.26, .026, .024) * (.8 + .4 * w1), bad * .75 * (1. - uCure)); alb = mix(alb, vec3(.13, .12, .15), quiet * .8);
  vec3 c = lit(alb, N, V, vK, vY, ao, .5 + .5 * ao, .35 + .65 * ao, .35 * (1. - nu * .5) * (.35 + .65 * smoothstep(.3, .9, r)), .42);
  // the message: a warm light that fills the cell, brightest in its nucleus (where the signal ends)
  float in0 = smoothstep(.95, .2, r); c += (vec3(1.7, .56, .065) * (.22 * in0 + .85 * nu) + vec3(.9, .24, .02) * .20) * act * (.55 + .45 * ao) * 1.25; c += vec3(1.5, .13, .045) * (.55 * nu + .16 * in0) * bad * (1. - uCure) * (.75 + .25 * sin(uT * 3. + vQ.z * 20.)); c += vec3(1., .72, .42) * nu * (1. - uIn) * 1.2;
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
}`;
  const cells = new THREE.Mesh(g); cells.name = 'cells'; cells.renderOrder = -2; LK.show(set, cells, soft => LK.mat(set, VS, FS, u, { side: THREE.DoubleSide, defines: soft ? { DISSOLVE: 1 } : {} }));
  // what lies under them: wet, red, with fibres every way
  const bg = new THREE.PlaneGeometry(7.6, 7.6, 72, 72); bg.rotateX(-Math.PI / 2); const bed = new THREE.Mesh(bg); bed.name = 'the layer below'; bed.renderOrder = -1;
  LK.show(set, bed, soft => LK.mat(set, `uniform vec3 uKey; varying vec3 vN, vP, vK, vY; varying vec2 vO; ${GL_}${LK.GLSL.HAZE} void main() { vec3 p = position; float d = abs(p.z - wv(p.x)); p.y = hill(p.xz) - .045 - .055 * smoothstep(.36, .10, d); vO = p.xz; vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * vec3(0., 1., 0.); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); }`,
    `uniform float uA; varying vec3 vN, vP, vK, vY; varying vec2 vO; ${LK.GLSL.ROUND}${LK.GLSL.FIN}${LK.GLSL.LIGHT}
${NOISE}
float fb(vec2 p) { float a = 0.; vec2 q = p + .25 * vec2(ns(p * 3.), ns(p * 3. + 9.)); for (int i = 0; i < 4; i++) { float t = float(i) * 1.13 + .4; vec2 d = vec2(cos(t), sin(t)), e = vec2(-d.y, d.x); float v = ns(vec2(dot(q, d) * 5., dot(q, e) * 70.) + float(i) * 17.); a = max(a, smoothstep(.55, .95, v)); } return a; }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (length(vO - uRound.xz) > uRound.w * .93) discard;
  float f = fb(vO), n = ns(vO * 9.); vec3 N = normalize(vN + (dFdx(f) * normalize(dFdx(vP)) + dFdy(f) * normalize(dFdy(vP))) * -.5), V = normalize(-vP); vec3 alb = mix(vec3(.085, .008, .010), vec3(.30, .075, .060), f * .75) * (.7 + .6 * n); vec3 c = lit(alb, N, V, vK, vY, .55 + .45 * f, .7, .8, .1, .85); gl_FragColor = fin(dusk(veil(c), uA), 1.); }`, u, { defines: soft ? { DISSOLVE: 1 } : {} }));
  // ------------------------------------------------------------------------------------------------ the lights --
  const fly = DOTS.fly(set, { c0: '#ff9a5a', c1: '#ffd9a0', s0: .030, s1: .034, swirl: .30, seed: 23 }), T = fly.to; pts.forEach((p, i) => { T[3 * i] = p[0]; T[3 * i + 1] = hill(p[0], p[1]) + .06; T[3 * i + 2] = p[1]; }); let paired = false;
  const base = i => { const p = pts[i]; return [p[0], hill(p[0], p[1]) + .06, p[1]]; }, cellAt = (x, z) => { let b = -1, m = 1e9; for (let i = 0; i < N; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < m) { m = d; b = i; } } return m < A * A ? b : -1; };
  set.uHz = set.uHz || { value: new THREE.Vector4(1e6, 0, 0, 0) }; set.uEdge.value.set(2.35, 3.6, .97); set.uMood.value.set(.92, .62);
  const PT = { x: 0, z: 0, t0: -99, on: false };
  return CTLS(Object.assign(set, { N, lost, pts, base, cellAt, hill, tap(x, z) { PT.x = x; PT.z = z; PT.t0 = -1; PT.on = true; }, groundAt(O, D) { let q = -O.y / D.y; if (!(q > 0)) return null; for (let i = 0; i < 3; i++) q = (hill(O.x + D.x * q, O.z + D.z * q) + .05 - O.y) / D.y; return [O.x + D.x * q, O.y + D.y * q, O.z + D.z * q]; },
    params: { skin_a: 0, skin_in: 1, skin_cut: 0, skin_h: 0, skin_msg: 1, skin_stuck: 0, skin_mound: 0, skin_cure: 0 },
    update(S, t) {
      if (PT.on && PT.t0 < 0) PT.t0 = t;
      u.uCut.value = clamp(S.skin_cut, 0, 1); u.uH.value = Math.max(0, S.skin_h); u.uMsg.value = clamp(S.skin_msg, 0, 1); u.uStuck.value = clamp(S.skin_stuck, 0, 1); u.uMound.value = clamp(S.skin_mound, 0, 1); u.uCure.value = clamp(S.skin_cure, 0, 1); const inn = clamp(S.skin_in, 0, 1); u.uIn.value = sm((inn - .7) / .3);
      if (inn < .999) { if (!paired) { paired = true; const W = GL.sets.world, F = fly.from, Q = new Float32Array(3 * N); for (let i = 0; i < N; i++) { const q = W.at(i, 1); Q[3 * i] = q[0]; Q[3 * i + 1] = q[1]; Q[3 * i + 2] = q[2]; } const w = DOTS.pair(Q, T); for (let j = 0; j < N; j++) for (let k = 0; k < 3; k++) F[3 * j + k] = Q[3 * w[j] + k]; fly.done(); } } else paired = false;
      fly.put(inn, inn < .999 ? 1 - sm((inn - .88) / .12) : 0); const p = PT.on && APP.mode === 'explore' ? t - PT.t0 : 99; u.uPt.value.set(PT.x, PT.z, p < 14 && p >= 0 ? p * .45 : 0, p < 14 ? 1 : 0); set.back = .6; set.lens = 1;
    },
    anchors: { mid: [0, .1, 0], edge: [.25, .15, .55], wound: [0, .05, WV(0)], far: [-.4, .1, 1.6], stuck: [SQ[0], .35, SQ[1]] },
    cam: { default: [16, 34, 4.3, 0, -.1, .2], over: [10, 62, 5.6, 0, 0, .1], edge: [62, 30, 2.35, .05, -.04, -.05], low: [40, 15, 2.6, 0, .05, .3], stuck: [30, 24, 2.3, 1.2, .16, .95], close: [18, 34, .9, .25, .05, .7] },
    explore(c) { const h = c.what === 'heal', s = c.what === 'stuck'; return { skin_in: 1, skin_cut: h ? clamp((c.t - .4) / .75, 0, 1) : 0, skin_h: h ? clamp((c.t - 1.4) * .46, 0, 8.4) : 0, skin_msg: 1, skin_stuck: s ? 1 : 0, skin_mound: s ? 1 : 0, skin_cure: s && c.cure === 'yes' ? 1 : 0 }; },
  }), 'skin', [['what', ['heal', 'calm', 'stuck'], { like: true }], ['cure', ['no', 'yes'], { when: c => c.what === 'stuck' }]]);
};

// Molecules drawn atom by atom, each a true lit ball. A helpers file, not a set.
//   ATOM.HEAD, ATOM.FRAG   the two shaders' common parts: ball(place, radius, which way it is open, the turn) puts a point, the fragment part lights it
// One drawing call for all of them: a point an atom. On a computer every ball writes its own depth, so that two atoms that touch meet in a clean line, as in a molecule's model; elsewhere
// the nearer ball simply covers the other. Each atom knows how open it lies and to which side (worked out in the model), so the hollows between the atoms are dark on their own side.
const ATOM = (() => {
  const { FIN, LIGHT, HAZE } = LK.GLSL;
  const HEAD = `uniform float uHalf, uNm; uniform vec3 uKey; varying vec3 vC, vK, vY, vO, vP, vE; varying vec4 vR; varying float vG; ${HAZE}
void ball(vec3 p, float r, vec3 bent, mat3 R) { float sc = length(modelViewMatrix[0].xyz); vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; float rv = r * uNm * sc, px = 2. * rv * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.7, 900.); gl_PointSize = s + 1.5; vR = vec4(rv, 0., (s + 1.5) / s, min(1., px * px / 2.9)); vO = R * bent; vK = normalize(R * uKey); vY = R * vec3(0., 1., 0.); }
`;
  const FRAG = `uniform float uA; uniform mat4 projectionMatrix; varying vec3 vC, vK, vY, vO, vP, vE; varying vec4 vR; varying float vG; ${FIN}${LIGHT}
void main() {
  vec2 c = (gl_PointCoord * 2. - 1.) * vR.z; c.y = -c.y; float d = dot(c, c), w = fwidth(d) + 1e-4, a = clamp((1. - d) / w + .5, 0., 1.) * (uAr > .5 ? uA : 1.) * vR.w; if (a < .02) discard;
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))), V = normalize(vec3(0., 0., 1.) - .35 * vec3(vP.xy / max(-vP.z, .1), 0.));
#ifdef DEEP
  float z = vP.z + N.z * vR.x; gl_FragDepth = .5 * (projectionMatrix[2][2] * z + projectionMatrix[3][2]) / -z + .5;
#endif
  float o = clamp(abs(vR.y) + .667 * dot(vO, N), .015, 1.), k = clamp(o * 1.35, 0., 1.) * vG;
  vec3 q = lit(vC, N, V, vK, vY, o, o, k, .12, .36) + vE * (.45 + .55 * N.z) * (.35 + .65 * o); gl_FragColor = fin(dusk(veil(q), uA), a);
}`;
  return { HEAD, FRAG, defs: () => (LK.hi() ? { DEEP: 1 } : {}) };
})();

// Inside one cell of the skin: how the message gets from the cell's surface to its nucleus, handed from one protein to the next, every one of them a measured structure (src/models/relay.py).
//   relay_go    where the message is: 0 nothing yet; 1 EGF holds on to its receptors and they open; 2 the two join and wake one another; 3 GRB2 and SOS come and open RAS; 4 RAS takes GTP and closes its
//               arms on it: on; 5 RAF takes RAS's hand, wakes, and passes a phosphate to MEK; 6 MEK passes two to ERK; 7 ERK is off to the nucleus; 8 RAS has let go, all is quiet
//   relay_stuck 0 to 1: RAS has one wrong letter and never lets go: everything in red
//   relay_run   0 to 1: ERK after ERK is sent off, on the story's clock
//   relay_drug  0 to 1: sotorasib comes, waits for the short moment in which RAS has let go, and holds it off for good
SETS.relay = function (K) {
  const { clamp } = K, set = K.newSet('relay'), HI = LK.hi(), H = LK.file('relay'), NT = H.note, NM = .105, V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, G = new THREE.Group(); set.group.add(G);
  const sm = (x, a = 0, b = 1) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  // the parts: the pieces of the file, the receptor's twice; then the phosphates that are passed on
  const LIST = [['topA', 'top'], ['baseA', 'base'], ['topB', 'top'], ['baseB', 'base'], ['egfA', 'egf'], ['egfB', 'egf'], ['tmA', 'tm'], ['tmB', 'tm'], ['kinA', 'kin'], ['kinB', 'kin'], ['grb', 'grb'], ['sos', 'sos'], ['ras', 'ras'], ['gdp', 'gdp'], ['gtp', 'gtp'], ['raf', 'raf'], ['braf', 'braf'], ['mek', 'mek'], ['erk', 'erk'], ['drug', 'drug'], ['p0'], ['p1'], ['p2'], ['p3']], NP = LIST.length, ID = {}; LIST.forEach((l, i) => { ID[l[0]] = i; });
  const COL = { topA: '#7b93bd', baseA: '#6f88b4', topB: '#8a86bd', baseB: '#7f7cb5', egfA: '#ffb24a', egfB: '#ffb24a', tmA: '#6f88b4', tmB: '#7f7cb5', kinA: '#6a93b8', kinB: '#7a82bc', grb: '#79a59c', sos: '#8b97a6', ras: '#c08ba6', gdp: '#b8bcc8', gtp: '#e8d6b0', raf: '#7ea886', braf: '#7ea886', mek: '#b0a06c', erk: '#a489c4', drug: '#38d6c6', p0: '#ffb347', p1: '#ffb347', p2: '#ffb347', p3: '#ffb347' };
  const PO = [[0, 0, 0, .19], [.09, .09, .09, .155], [-.09, -.09, .09, .155], [-.09, .09, -.09, .155], [.09, -.09, -.09, .155]];
  let n = 0; for (const [, k] of LIST) n += k ? H.parts[k].n : 5; const pos = new Float32Array(3 * n), aux = new Float32Array(2 * n), mov = new Float32Array(3 * n), lit = new Int8Array(4 * n), wh = new Uint8Array(4 * n); { const B = LK.array('relay', 'ball'), M = LK.array('relay', 'move'), L = LK.array('relay', 'light'), W = LK.array('relay', 'what'); let o = 0;
    LIST.forEach(([, k], p) => { if (!k) { PO.forEach((q, i) => { pos.set([q[0] * 1.5, q[1] * 1.5, q[2] * 1.5], 3 * o); aux.set([q[3] * 1.25, p], 2 * o); lit.set([0, 0, 0, 127], 4 * o); wh.set([5, 255, 0, 120], 4 * o); o++; }); return; } const h = H.parts[k]; for (let i = h.i; i < h.i + h.n; i++, o++) { for (let j = 0; j < 3; j++) { pos[3 * o + j] = B[4 * i + j] * .001; mov[3 * o + j] = M[3 * i + j] * .001; } aux[2 * o] = B[4 * i + 3] * .001; aux[2 * o + 1] = p; for (let j = 0; j < 4; j++) { lit[4 * o + j] = L[4 * i + j]; wh[4 * o + j] = W[4 * i + j]; } } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aX', new THREE.BufferAttribute(aux, 2)); g.setAttribute('aM', new THREE.BufferAttribute(mov, 3)); g.setAttribute('aL', new THREE.BufferAttribute(lit, 4, true)); g.setAttribute('aW', new THREE.BufferAttribute(wh, 4, true));
  const u = { uNm: { value: NM }, uM: { value: Array.from({ length: NP }, () => new M4()) }, uS: { value: Array.from({ length: NP }, () => new THREE.Vector4(-1, 0, 0, 1)) }, uPal: { value: LIST.map(([k]) => LK.V3(LK.rgb(COL[k]))) }, uStuck: { value: 0 }, uGam: { value: 1 }, uMsgC: { value: new V3(1.65, .62, .10) }, uPtc: { value: 0 }, uRed: { value: new V3(1.75, .13, .05) } };
  const VS = `attribute vec2 aX; attribute vec3 aM; attribute vec4 aL, aW; uniform mat4 uM[${NP}]; uniform vec4 uS[${NP}]; uniform vec3 uPal[${NP}], uMsgC, uRed; uniform float uStuck, uGam, uT, uPtc; ${LK.GLSL.ROUND}${ATOM.HEAD}
void main() { int k = int(aX.y + .5), w = int(aW.x * 255. + .5); vec4 s = uS[k]; mat4 M = uM[k]; float size = s.w * round_(M[3].xyz * uNm + vec3(0., .35, 0.), 1.04); if (w == 1) size *= 1. + .35 * uStuck * uPtc; if (w == 4) size *= uGam; if (w == 2) size *= smoothstep(.55, .75, s.z);
  if (size < .02) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; }
  mat3 R = mat3(M), T = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz); vec3 p = (M * vec4(position + aM * s.z, 1.)).xyz; ball(p, aX.x * mix(.6, 1., size) * step(.02, size), R * aL.xyz, T); vR.y = aL.w; vR.w *= smoothstep(.02, .5, size); vG = mix(aW.y, 1., .25);
  vec3 c = uPal[k] * (.84 + .30 * aW.w); float ras = step(abs(aX.y - ${ID.ras}.), .5) * uStuck * uPtc; vec3 on = mix(uMsgC, uRed, uStuck * uPtc * step(${ID.ras - .5}, aX.y)) * (1. - .72 * ras); c *= 1. - .30 * ras; float d = aW.z, f = s.x - d, band = smoothstep(-.10, .02, f) * exp(-max(f, 0.) * 2.6), rest = smoothstep(-.05, .1, f); vec3 e = on * s.y * (band * .70 + rest * .040); c = mix(c, c * .72 + on * .055, s.y * rest * .62);
  if (w == 3) c = mix(c, vec3(.62, .66, .72), .7); if (w == 5 || w == 4 || w == 2) { c = vec3(.75, .36, .07); e += mix(uMsgC, on, step(.5, uStuck)) * (w == 4 ? .75 : w == 2 ? .8 : k >= ${ID.p0} ? 1.0 : .22); } if (w == 1) { c = mix(c, vec3(.75, .04, .03), uStuck); e += uRed * uStuck * (1.15 + .35 * sin(uT * 3.2)); } vC = c; vE = e; }`;
  const mol = new THREE.Points(g, LK.mat(set, VS, ATOM.FRAG, u, { cover: true, defines: ATOM.defs() })); mol.frustumCulled = false; mol.name = 'proteins'; G.add(mol);
  // ---------------------------------------------------------------------------------------------- the membrane --
  // two layers of fat molecules, head beside head; their tails are drawn only where one looks into the cut edge
  const ZF = 5.4, ZB = HI ? -17 : -11, XW = HI ? 34 : 29, ld = []; { const a = .80, rnd = K.rng(5); for (let s = 1; s > -2; s -= 2) for (let x = -XW; x < XW; x += a) for (let z = ZF, j = 0; z > ZB; z -= a * .866, j++) { const px = x + (j & 1) * a / 2 + (rnd() - .5) * .3, pz = z + (rnd() - .5) * .3, h = (rnd() - .5) * .26, w = rnd(); const b = (dx, y, dz, r, k) => ld.push(px + dx, s * y + h, pz + dz, r, k, w, px, pz); b(0, 2.05, 0, .30, 0); b(.20 * (w - .5), 2.36, .22 * (.5 - w), .25, 1); if (j < (HI ? 4 : 2)) for (const e of [-1, 1]) { const m = (HI ? 8 : 4) + (rnd() < .5 ? 1 : 0), dv = HI ? .195 : .40, tx = (rnd() - .5) * .50, tz = (rnd() - .5) * .40, f1 = rnd() * 6.28, f2 = rnd() * 6.28, kk = 2.2 + 1.6 * rnd(), sh = rnd(); for (let q = 0; q < m; q++) { const v = q * dv, l = v / 1.6; ld.push(px + e * .19 + tx * l + .16 * l * Math.sin(kk * v + f1), s * (1.72 - v * .97) + h, pz + tz * l + .16 * l * Math.cos(kk * v * .9 + f2), HI ? .172 : .24, 2 + .9 * sh, w, px, pz); } } } }
  const nl = ld.length / 8, lp = new Float32Array(4 * nl), lq = new Float32Array(4 * nl), lo = Array.from({ length: nl }, (_, i) => 8 * i).sort((a, b) => ld[b + 2] - ld[a + 2]); /* (the front row first: what lies behind it is then not worked out) */ for (let i = 0; i < nl; i++) for (let k = 0; k < 4; k++) { lp[4 * i + k] = ld[lo[i] + k]; lq[4 * i + k] = ld[lo[i] + 4 + k]; } const lg = new THREE.BufferGeometry(); { const ib = new THREE.InterleavedBuffer(lp, 4); lg.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); lg.setAttribute('aRad', new THREE.InterleavedBufferAttribute(ib, 1, 3)); lg.setAttribute('aQ', new THREE.BufferAttribute(lq, 4)); }
  const lu = { uNm: { value: NM }, uRod: { value: [new V3(), new V3(), new V3()] } };
  const lip = new THREE.Points(lg, LK.mat(set, `attribute float aRad; attribute vec4 aQ; uniform vec3 uRod[3]; uniform float uT; ${LK.GLSL.ROUND}${ATOM.HEAD} void main() { mat3 T = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz); vec3 p = position; float s = sign(p.y - 0.), t = uT * .9 + aQ.y * 40.; p.xz += .07 * vec2(sin(t), cos(t * 1.13 + aQ.y * 9.)); p.y += .05 * sin(t * .8) + .16 * sin(p.x * .28 + uT * .35) * cos(p.z * .31 - uT * .27) - .022 * pow(max(0., abs(p.x + 5.) - 9.), 1.6) - .010 * pow(max(0., -p.z - 3.), 1.7); float open = 1.;
  for (int i = 0; i < 3; i++) { vec2 d = p.xz - uRod[i].xz; float l = length(d); p.xz += d / max(l, .05) * uRod[i].y * exp(-l * l * .55); open = min(open, smoothstep(.2, 1.3, l)); }
  float tail = step(1.5, aQ.x), side = s; float rd = round_(p * uNm + vec3(0., .35, 0.), 1.); if (rd < .02) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; } ball(p, aRad * rd, vec3(0., side * mix(.75, .10, tail), tail * .55), T); vR.y = mix(.52, .20 + .20 * smoothstep(.2, 1.7, abs(position.y)) , tail) * mix(1., smoothstep(-2.2, .4, position.z - 4.6), tail) * mix(.6, 1., open); vG = mix(.8, .55, tail); vC = (tail > .5 ? mix(vec3(.300, .205, .110), vec3(.215, .165, .120), fract(aQ.x) / .9) : aQ.x > .5 ? vec3(.225, .200, .275) : vec3(.170, .150, .215)) * mix(.82 + .36 * aQ.y, .92, tail); vE = vec3(0.); }`, ATOM.FRAG, lu, { cover: true, defines: ATOM.defs() })); lip.frustumCulled = false; lip.name = 'membrane'; G.add(lip);
  // ---------------------------------------------------------------------------------- the strings between them --
  // parts of proteins without a fixed shape: beads on a bent line that never quite rests (0, 1 the receptors' tails, 2 GRB2 to SOS, 3 RAS into the membrane, 4 RAF's own link, 5, 6 the receptors' links above and below)
  const SN = [70, 70, 24, 14, 54], sb = []; SN.forEach((m, k) => { for (let i = 0; i < m; i++) sb.push((i + .5) / m, k, (i * .618) % 1); }); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sb, 3)); const NS = SN.length, su = { uNm: { value: NM }, uP: { value: Array.from({ length: NS }, () => new V3()) }, uQ: { value: Array.from({ length: NS }, () => new V3()) }, uB: { value: Array.from({ length: NS }, () => new V3()) }, uE: { value: Array.from({ length: NS }, () => new THREE.Vector4(-1, 0, 1, 1)) }, uSC: { value: [COL.kinA, COL.kinB, COL.grb, COL.ras, COL.raf].map(c => LK.V3(LK.rgb(c))) }, uRd: { value: 0 } };
  const str = new THREE.Points(sg, LK.mat(set, `uniform vec3 uP[${NS}], uQ[${NS}], uB[${NS}], uSC[${NS}]; uniform vec4 uE[${NS}]; uniform float uT, uRd; ${LK.GLSL.ROUND}${ATOM.HEAD} void main() { int k = int(position.y + .5); float s = position.x, t = uT * .5 + position.y * 3.; vec3 a = uP[k], b = uQ[k], m = uB[k]; vec3 p = mix(mix(a, m, s), mix(m, b, s), s); float w = uE[k].z * min(1., 4. * min(s, uE[k].w > .5 ? 1. - s : 1.)); p += w * vec3(sin(s * 19. + t) + .6 * sin(s * 41. - t * 1.4), cos(s * 23. - t * .9) + .6 * sin(s * 37. + t), sin(s * 29. + t * 1.2)) * .42; mat3 T = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz);
  if (uE[k].y < -.5) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; } float rd = round_(p * uNm + vec3(0., .35, 0.), 1.); if (rd < .02) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; } ball(p, .235 * rd, vec3(0.), T); vR.y = .62; vG = .85; float f = uE[k].x - s, on = smoothstep(-.08, .02, f) * exp(-max(f, 0.) * 2.) ; vC = uSC[k] * (.85 + .3 * position.z); vE = mix(vec3(1.65, .62, .10), vec3(1.75, .13, .05), uRd * step(2.5, position.y)) * uE[k].y * (on * .7 + .08 * step(0., f)); }`, ATOM.FRAG, su, { cover: true, defines: ATOM.defs() })); str.frustumCulled = false; str.name = 'strings'; G.add(str);
  // ------------------------------------------------------------------------------------ the crowd round about --
  { const h = H.parts.mek, B = LK.array('relay', 'ball'), L = LK.array('relay', 'light'), W = LK.array('relay', 'what'), st = HI ? 3 : 6, m = Math.floor(h.n / st), p = new Float32Array(4 * m), l = new Int8Array(4 * m); for (let i = 0; i < m; i++) { const a = h.i + i * st; for (let j = 0; j < 3; j++) p[4 * i + j] = B[4 * a + j] * .001; p[4 * i + 3] = B[4 * a + 3] * .001 * (HI ? 1.5 : 2.0); for (let j = 0; j < 4; j++) l[4 * i + j] = L[4 * a + j]; }
    const cg = new THREE.InstancedBufferGeometry(), ib = new THREE.InterleavedBuffer(p, 4); cg.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); cg.setAttribute('aRad', new THREE.InterleavedBufferAttribute(ib, 1, 3)); cg.setAttribute('aL', new THREE.BufferAttribute(l, 4, true)); const rnd = K.rng(8), A = [], Q = [], q = new Q4(), NC = HI ? 74 : 26; let guard = 0; while (A.length < 4 * NC && guard++ < 9000) { const x = -30 + 62 * rnd(), y = -27 + 23 * rnd(), z = -21 + 15 * rnd(); let ok = z < -7.5 - .10 * Math.max(0, 8 + y); for (let i = 0; i < A.length && ok; i += 4) if (Math.hypot(A[i] - x, A[i + 1] - y, A[i + 2] - z) < 5.4) ok = false; if (!ok) continue; A.push(x, y, z, .75 + .5 * rnd()); q.set(rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5).normalize(); Q.push(q.x, q.y, q.z, q.w); }
    cg.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); cg.setAttribute('iQ', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); cg.instanceCount = A.length / 4;
    const cr = new THREE.Points(cg, LK.mat(set, `attribute float aRad; attribute vec4 aL, iA, iQ; uniform float uT; ${LK.GLSL.ROUND}${ATOM.HEAD} vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); } void main() { float rd = round_(iA.xyz * uNm + vec3(0., .35, 0.), 1.04); if (rd < .02) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 1.; return; } mat3 T = mat3(modelViewMatrix) / length(modelViewMatrix[0].xyz); float t = uT * .21 + iA.w * 60.; vec3 p = iA.xyz + .55 * vec3(sin(t), cos(t * .83), sin(t * 1.21 + 2.)) + rot(iQ, position) * iA.w * rd; ball(p, aRad * iA.w * rd, rot(iQ, aL.xyz), T); vR.y = aL.w; vG = .5; vC = mix(vec3(.055, .085, .135), vec3(.090, .070, .125), fract(iA.w * 7.3)); vE = vec3(0.); }`, ATOM.FRAG, { uNm: { value: NM } }, { cover: true, defines: ATOM.defs() })); cr.frustumCulled = false; cr.name = 'crowd'; G.add(cr); }
  const gl = LK.glows(set, { n: 8, size: 1, col: '#ffb040', min: 2, core: .25, parent: G }); set.uHz.value.set(4.9, .16, .85, 0); set.uMood.value.set(1.0, .72);
  // --------------------------------------------------------------------------------------- where everything is --
  const xR = -13.5, RAS = new V3(1.6, -2.35 - NT.rasTop[0], 0), RASs = new V3(1.6, -2.35 - NT.sosTop[0], 0), MEK = new V3(9.6, -13.2, 0), QI = new Q4(), qa = new Q4(), qb = new Q4(), qc = new Q4(), va = new V3(), vb = new V3(), vc = new V3(), one = new V3(1, 1, 1), m1 = new M4(), m2 = new M4(), m3 = new M4();
  const rigid = a => new M4().set(a[0], a[1], a[2], a[9], a[3], a[4], a[5], a[10], a[6], a[7], a[8], a[11], 0, 0, 0, 1), q9 = a => new Q4().setFromRotationMatrix(new M4().set(a[0], a[1], a[2], 0, a[3], a[4], a[5], 0, a[6], a[7], a[8], 0, 0, 0, 0, 1)), c = k => new V3(...H.parts[k].c), C = {}; for (const [k, p] of LIST) C[k] = p ? c(p) : new V3();
  const mB = rigid(NT.pairB), mT = rigid(NT.tmB), mK = rigid(NT.kinB), fold = q9(NT.fold), hinge = new V3(...NT.hinge), qSos = q9(NT.sosTurn), ax = new V3(), foldA = 2 * Math.acos(clamp(Math.abs(fold.w), 0, 1)); ax.set(fold.x, fold.y, fold.z).normalize(); if (fold.w < 0) ax.negate();
  // M[part] = where (a matrix in the frame the file was written in) times the piece's own centre
  const M = u.uM.value, S = u.uS.value, put = (k, m) => { const i = ID[k]; M[i].copy(m); va.copy(C[k]).applyMatrix4(m); M[i].elements[12] = va.x; M[i].elements[13] = va.y; M[i].elements[14] = va.z; }, wake = (k, front, level) => { const s = S[ID[k]]; s.x = front; s.y = level; }, bob = (o, seed, a, t) => o.set(a * Math.sin(t * .43 + seed * 3.1), a * Math.sin(t * .37 + seed * 5.7), a * Math.sin(t * .31 + seed * 1.9)), rock = (q, seed, a, t) => q.set(a * Math.sin(t * .29 + seed * 2.3), a * Math.sin(t * .33 + seed * 4.1), a * Math.sin(t * .39 + seed * .7), 1).normalize();
  const L = {}; for (const k of ['egf', 'rec', 'kin', 'grb', 'sos', 'ras', 'raf', 'mek', 'erk', 'g12', 'let', 'drug']) L[k] = new V3();
  const at = k => { const v = L[k]; return [v.x * NM + G.position.x, v.y * NM + G.position.y, v.z * NM + G.position.z]; }, siteK = new V3(...NT.kinC), siteG = new V3(...NT.grbIn), endG = new V3(...NT.grbOut), endS = new V3(...NT.sosEnd), loopM = new V3(...NT.mekLoop), siteB = new V3(...NT.brafSite), siteM = new V3(...NT.mekSite), siteE = new V3(...NT.erkSite), endR = new V3(...NT.rafEnd), nB = new V3(...NT.brafN), tailR = new V3(...NT.rasTail);
  const ZZ = new V3(0, 0, 1), PK = ['p0', 'p1', 'p2', 'p3']; gl.col(7, '#ff4a2a'); G.position.set(0, .35, 0); set.lens = 1; set.back = .5;
  function pose(P, t) {
    const go = clamp(P.relay_go, 0, 8), stuck = clamp(P.relay_stuck, 0, 1), run = clamp(P.relay_run, 0, 1), drug = clamp(P.relay_drug, 0, 1), s = (a, b) => sm(go, a, b), calm = 1 - s(7.1, 7.9); u.uStuck.value = stuck; u.uPtc.value = stuck > .02 ? 1 : 0; su.uRd.value = stuck;
    // 0 to 2: the receptors. Folded at first, each holds its EGF, opens, and the two come together
    const bind = [s(0, .5), s(.12, .62)], open = [s(.45, 1.05), s(.6, 1.2)], join = s(1.05, 1.7), wk = s(1.6, 2.0), sig = calm;
    for (let i = 0; i < 2; i++) { const A = i ? 'B' : 'A', sg = i ? 1 : -1, apart = (1 - join) * 4.6; bob(vb, i + 1, .16 * (1.6 - join), t); rock(qb, join > .9 ? 1 : i + 1, .02 + .03 * (1 - join), t); m1.compose(vc.set(xR - sg * apart * -1, 0, 0).add(vb), qb, one); if (i) m1.multiply(mB); put('base' + A, m1);
      const f = foldA * (1 - open[i]); m2.makeTranslation(hinge.x, hinge.y, hinge.z).multiply(m3.makeRotationAxis(ax, f)).multiply(m3.makeTranslation(-hinge.x, -hinge.y, -hinge.z)); m2.premultiply(m1); put('top' + A, m2); S[ID['top' + A]].z = S[ID['base' + A]].z = 1 - open[i];
      // EGF rides on the head it has taken hold of; before that it comes down through the water
      const e = 1 - bind[i]; m3.copy(m2); if (e > 0) { m3.elements[12] += e * (i ? 7 : -5) + .5 * e * Math.sin(t * .8 + i); m3.elements[13] += e * 9 + .5 * e * Math.sin(t * .6 + 2 * i); m3.elements[14] += e * (i ? 5 : 4); } put('egf' + A, m3); wake('egf' + A, 2, .9 * sig + .12); const fr = -.1 + 1.4 * sm(go, .4 + .1 * i, 1.0 + .1 * i) ; wake('top' + A, fr, sig * .8); wake('base' + A, -.1 + 1.4 * s(.9, 1.65), sig * .8);
      m2.compose(vc.set(xR + sg * apart * 1 , 0, 0).add(vb), QI, one); if (i) m2.multiply(mT); put('tm' + A, m2); lu.uRod.value[i].set(M[ID['tm' + A]].elements[12], .9, M[ID['tm' + A]].elements[14]); wake('tm' + A, -.1 + 1.4 * s(1.45, 1.8), sig * .8);
      m2.compose(vc.set(xR + sg * apart * 1.15, -.3, 0).add(bob(vb, 3 + (join > .9 ? 0 : i), .14, t)), rock(qb, 5 + (join > .9 ? 0 : i), .03 + .10 * (1 - join), t), one); if (i) m2.multiply(mK); put('kin' + A, m2); wake('kin' + A, -.1 + 1.4 * sm(go, 1.6 + .12 * (1 - i), 2.05 + .1 * (1 - i)), sig);
      su.uP.value[i].copy(siteK).applyMatrix4(m2); }
    L.rec.set(xR, 10.5, 2); L.egf.set(M[ID.egfA].elements[12], M[ID.egfA].elements[13], M[ID.egfA].elements[14] + .8); L.kin.set(xR, -7.2, 2.4);
    // 2 to 4: GRB2 takes hold of the receptor's tail, SOS with it, and SOS opens RAS
    const come = s(2.0, 2.65), sosIn = s(2.25, 2.95), sosOut = s(4.0, 4.7); bob(vb, 9, .15, t); m1.compose(vc.set(-7.4 - 5 * (1 - come), -9.4 - 5 * (1 - come), .6 + 3 * (1 - come)).add(vb), rock(qb, 9, .05, t).multiply(qa.setFromAxisAngle(ZZ, .5 * (1 - come))), one); put('grb', m1); wake('grb', -.1 + 1.4 * s(2.5, 2.85), sig * (1 - .6 * sosOut)); L.grb.set(M[ID.grb].elements[12], M[ID.grb].elements[13], M[ID.grb].elements[14] + 1.6);
    su.uQ.value[0].copy(siteG).applyMatrix4(m1).lerp(vb.set(xR + 2.5, -15.5, 3.5).addScaledVector(bob(vc, 17, .8, t), 1), 1 - come); su.uB.value[0].copy(su.uP.value[0]).add(su.uQ.value[0]).multiplyScalar(.5).add(vb.set(-.5, -4.2, 1.6)); su.uQ.value[1].set(xR - 5.0, -14.5, 1.5).add(bob(vb, 19, 1.0, t)); su.uB.value[1].copy(su.uP.value[1]).add(su.uQ.value[1]).multiplyScalar(.5).add(vb.set(2.0, -1.5, 1.0)); su.uE.value[0].set(-.1 + 1.4 * s(1.95, 2.3), sig, 1, 1); su.uE.value[1].set(-.1 + 1.4 * s(1.95, 2.3), sig, 1, 0); su.uP.value[2].copy(endG).applyMatrix4(m1);
    // RAS: with SOS it stands one way, with RAF another
    const turnS = s(2.05, 2.5) * (1 - s(4.05, 4.6)); bob(vb, 12, .10, t); rock(qb, 12, .025, t); qa.slerpQuaternions(QI, qSos, turnS); vc.lerpVectors(RAS, RASs, turnS).add(vb); m1.compose(vc, qb.multiply(qa), one); const cyc = drug > 0 ? sm(drug, .30, .50) : 0, on = s(3.35, 3.85) * (1 - s(7.05, 7.5) * (1 - stuck)) * (1 - cyc); put('ras', m1); S[ID.ras].z = 1 - on; wake('ras', -.1 + 1.4 * s(3.5, 3.95), on * (1 - .25 * run)); L.ras.copy(vc); L.ras.z += 1.6;
    const out1 = s(3.0, 3.35), in2 = s(3.3, 3.62); const back = go > 7 && stuck < .5 ? s(7.2, 7.5) : 0; m2.copy(m1); m2.elements[12] += 5 * out1 * (1 - back); m2.elements[13] -= 4 * out1 * (1 - back); m2.elements[14] += 5 * out1 * (1 - back); put('gdp', m2); S[ID.gdp].w = Math.max((1 - sm(out1, .5, 1)) * (go < 3.4 ? 1 : 0), back, sm(cyc, .5, .9)); m2.copy(m1); m2.elements[12] += 4 * (1 - in2); m2.elements[13] -= 6 * (1 - in2); m2.elements[14] += 6 * (1 - in2); put('gtp', m2); S[ID.gtp].w = sm(in2, .02, .3) * (1 - back) * (1 - sm(cyc, .5, .9)); wake('gtp', 2, .35); u.uGam.value = (1 - s(7.05, 7.25) * (1 - stuck)) * (1 - sm(cyc, .1, .4)); if (go > 3.4) { m2.copy(m1); put('gdp', m2); }
    L.g12.set(-.71, -1.03, -.18).applyMatrix4(m1); L.let.set(L.g12.x - .9, L.g12.y - 1.15, L.g12.z - 1.9); su.uP.value[3].copy(tailR).applyMatrix4(m1); su.uQ.value[3].set(su.uP.value[3].x + .4, -.3, su.uP.value[3].z); su.uB.value[3].copy(su.uP.value[3]).add(su.uQ.value[3]).multiplyScalar(.5).add(vb.set(.9, .3, .3)); su.uE.value[3].set(-1, 0, .25, 1); lu.uRod.value[2].set(su.uQ.value[3].x, .25, su.uQ.value[3].z);
    // SOS: rides on RAS while it holds it
    const away = Math.max(1 - sosIn, sosOut); m2.compose(vb.copy(RASs), qa.copy(qSos), one); m3.compose(vc.set(-6.5 * away, -5.5 * away - 9 * away * stuck, 4 * away - 3 * away * stuck).add(bob(va, 11, .14, t)), rock(qc, 11, .03 + .1 * away, t), one).multiply(m2); if (away < .001 && turnS > .999) m3.copy(m1); else if (away < .001) m3.compose(vb.copy(RASs).add(bob(va, 12, .10, t)), qa.copy(rock(qc, 12, .025, t)).multiply(qSos), one); put('sos', m3); wake('sos', -.1 + 1.4 * s(2.75, 3.1), sig * (1 - .7 * sosOut)); S[ID.sos].w = S[ID.grb].w = 1; su.uQ.value[2].copy(endS).applyMatrix4(m3); su.uB.value[2].copy(su.uP.value[2]).add(su.uQ.value[2]).multiplyScalar(.5).add(vb.set(0, -1.8, .5)); su.uE.value[2].set(-.1 + 1.4 * s(2.7, 2.95), sig * (1 - .7 * sosOut), .8, 1); L.sos.set(M[ID.sos].elements[12], M[ID.sos].elements[13], M[ID.sos].elements[14] + 2);
    // 4 to 5: RAF's hands on RAS; its other half, already holding MEK, comes with it
    const raf = s(4.05, 4.65) * (1 - s(7.45, 8.0) * (1 - stuck)) * (1 - sm(drug, .55, .85)), far = 1 - raf; m2.copy(m1); m2.compose(vb.copy(RAS).add(bob(va, 12, .10, t)), rock(qb, 12, .025, t), one); m3.makeRotationZ(-.5 * far); m2.multiply(m3); m2.elements[12] += 9 * far; m2.elements[13] -= 6.5 * far; m2.elements[14] += 2.5 * far; put('raf', m2); wake('raf', -.1 + 1.4 * s(4.5, 4.8), raf); L.raf.set(M[ID.raf].elements[12], M[ID.raf].elements[13], M[ID.raf].elements[14] + 1.4); su.uP.value[4].copy(endR).applyMatrix4(m2);
    bob(vb, 14, .16, t); m2.compose(vc.set(MEK.x + 5.5 * far, MEK.y - 4 * far, MEK.z - 1 * far).add(vb), rock(qb, 14, .035, t), one); put('braf', m2); put('mek', m2); const pul = run > 0 ? run : 0; wake('braf', -.1 + 1.4 * s(4.7, 5.05), raf); wake('mek', -.1 + 1.4 * s(5.1, 5.4), Math.max(raf, .0) * (go > 5 ? 1 : 1)); su.uQ.value[4].copy(nB).applyMatrix4(m2); su.uB.value[4].copy(su.uP.value[4]).add(su.uQ.value[4]).multiplyScalar(.5).add(vb.set(2.6, 1.2, 1.6)); su.uE.value[4].set(-.1 + 1.4 * s(4.6, 4.9), raf, 1, 1); L.mek.set(M[ID.mek].elements[12], M[ID.mek].elements[13] - 1, M[ID.mek].elements[14] + 2.6);
    // the phosphates: two from RAF to MEK, two from MEK to ERK
    const pass = (i, from, to, f, show, off) => { const m = M[ID[PK[i]]]; va.copy(from).applyMatrix4(m2); vb.copy(to).applyMatrix4(m2); va.lerp(vb, f); va.x += off; va.y += .9 * Math.sin(3.14 * f) * .4 + off * .6; va.z += .9 * Math.sin(3.14 * f) + .15; m.makeRotationY(t * .6 + i); m.elements[12] = va.x; m.elements[13] = va.y; m.elements[14] = va.z; S[ID[PK[i]]].w = show; };
    const g1 = s(4.95, 5.25); pass(0, siteB, loopM, g1, s(4.85, 4.95) * raf, -.25); pass(1, siteB, loopM, s(5.05, 5.35), s(4.95, 5.05) * raf, .30);
    // 5 to 7: ERK. In a stuck cell, or while the message runs, one after another: each comes asleep and leaves awake
    let e = go, live = 1; if (run > .01) { const q = (t * .30) % 1, r = 5.15 + 1.95 * q; e = r; live = run; } const E = (a, b) => sm(e, a, b), dock = E(5.15, 5.65), swing = E(5.72, 5.98), leave = e > 6 ? sm(e, 6.05, 7.05) : 0, alive = raf > .5 ? 1 : 0; const hand = E(5.60, 5.82); pass(2, siteM, siteE, hand, E(5.52, 5.6) * (1 - E(5.80, 5.86)) * alive, -.2); pass(3, siteM, siteE, E(5.66, 5.88), E(5.58, 5.66) * (1 - E(5.86, 5.92)) * alive, .2);
    bob(vb, 16, .18, t); const w1 = 1 - dock;
    { const p0 = vb.copy(C.erk).applyMatrix4(m2), x = p0.x + 9.5 * w1 + 9 * leave * leave, y = p0.y + 3.5 * w1 - 12 * leave, z = p0.z + 2.2 * w1 + 3.4 * leave * (1 - .45 * leave); qa.setFromRotationMatrix(m2); qb.setFromAxisAngle(ZZ, -.9 * w1 - 1.1 * leave).multiply(qa); M[ID.erk].compose(vc.set(x, y, z), qb, one); } const se = S[ID.erk]; se.z = 1 - swing; se.w = (run > .01 ? sm(e, 5.15, 5.25) * (1 - sm(e, 6.75, 7.05)) : 1 - s(6.95, 7.3)); wake('erk', -.1 + 1.4 * E(5.74, 6.05), 1.1 * live * (go < 7 || run > .01 ? 1 : 1 - s(7, 7.3))); if (run > .01 && raf < .5) { se.w *= raf * 2; }
    L.erk.set(M[ID.erk].elements[12], M[ID.erk].elements[13], M[ID.erk].elements[14] + 2.6);
    // the medicine: small, it drifts by until the arms are open, then it goes into the pocket beneath them
    const dg = sm(drug, .42, .70); m2.compose(vb.copy(RAS).add(bob(va, 12, .10, t)), rock(qb, 12, .025, t), one); m2.elements[12] -= (1 - dg) * 4.5; m2.elements[13] -= (1 - dg) * 5 - .3 * (1 - dg) * Math.sin(t * .9); m2.elements[14] += (1 - dg) * 5.5 ; put('drug', m2); S[ID.drug].w = sm(drug, .02, .2); wake('drug', -1, 0); L.drug.set(M[ID.drug].elements[12], M[ID.drug].elements[13], M[ID.drug].elements[14] + .6);
    // soft light round what is on its way
    const lamp = (i, k, sz, b, dz = 0) => { const m = M[ID[k]].elements; gl.put(i, m[12] * NM, m[13] * NM, (m[14] + dz) * NM, b, sz); }; lamp(0, 'egfA', .42, .16 * (sig + .2)); lamp(1, 'egfB', .42, .16 * (sig + .2)); for (let i = 0; i < 4; i++) lamp(2 + i, PK[i], .20, .55 * S[ID[PK[i]]].w, .3); lamp(6, 'erk', .75, .16 * swing * se.w); gl.put(7, L.g12.x * NM, L.g12.y * NM, L.g12.z * NM, .5 * stuck * (1 - sm(drug, .6, .9)), .22); gl.done();
  }
  // the protein a ray (in the set's own space) meets first: a ball about each
  const RAD = LIST.map(([k, p]) => { if (!p) return 0; const h = H.parts[p]; let r = 0, B = LK.array('relay', 'ball'); for (let i = h.i; i < h.i + h.n; i += 7) r = Math.max(r, Math.hypot(B[4 * i], B[4 * i + 1], B[4 * i + 2]) * .001); return r * .80 * NM; }), WHO = { topA: 'rec', baseA: 'rec', topB: 'rec', baseB: 'rec', egfA: 'egf', egfB: 'egf', kinA: 'rec', kinB: 'rec', grb: 'grb', sos: 'sos', ras: 'ras', raf: 'raf', braf: 'raf', mek: 'mek', erk: 'erk', drug: 'drug' };
  function partAt(O, D) { let b = null, m = 1e9; for (let i = 0; i < NP; i++) { const w = WHO[LIST[i][0]]; if (!w || S[i].w < .3) continue; const e = M[i].elements, x = e[12] * NM + G.position.x - O.x, y = e[13] * NM + G.position.y - O.y, z = e[14] * NM + G.position.z - O.z, u = x * D.x + y * D.y + z * D.z; if (u < 0 || x * x + y * y + z * z - u * u > RAD[i] * RAD[i]) continue; if (u < m) { m = u; b = { w, p: [x + O.x, y + O.y + RAD[i] * .8, z + O.z] }; } } return b; }
  return CTLS(Object.assign(set, { G, NM, partAt, parts: ID, L, at,
    params: { relay_a: 0, relay_go: 0, relay_stuck: 0, relay_run: 0, relay_drug: 0 },
    update(P, t) { pose(P, t); },
    anchors: { ...Object.fromEntries(Object.keys(L).map(k => [k, () => at(k)])), out: [.55, .35 + 5.5 * NM, .3], in: [.55, .35 - 5.5 * NM, .3] },
    cam: { default: [8, -4, 5.4, 0, .1, 0], rec: [10, 4, 3.6, -1.25, .98, 0], kin: [14, -6, 2.4, -1.25, -.25, 0], ras: [6, -8, 2.0, .05, -.15, 0], raf: [0, -6, 2.6, .7, -.65, 0], erk: [-8, -4, 2.8, 1.35, -.95, 0], close: [-66, 3, 1.05, .10, -.15, 0], alarm: [-40, 0, 2.5, .55, -.45, 0], all: [6, -6, 5.6, 0, .0, 0] },
    explore(c) { const s = c.ras === 'stuck', d = s && c.drug === 'yes' ? 1 : 0; return { relay_go: s ? 5 : c.step === 'run' ? Math.min(8, c.t * .30 % 9.4) : +c.step, relay_stuck: s ? (d && c.t > 3.2 ? .25 : 1) : 0, relay_run: s && !(d && c.t > 2.8) ? 1 : 0, relay_drug: d }; },
  }), 'relay', [['step', ['run', '0', '1', '2', '4', '5', '7', '8'], { when: c => c.ras !== 'stuck' }], ['ras', ['ok', 'stuck'], { like: true }], ['drug', ['no', 'yes'], { when: c => c.ras === 'stuck' }]]);
};
SETS.relay.prep = () => LK.need('relay');

// The last picture: 3,214 people on a snowy hillside at night, a candle in everyone's hands; you are the one in the middle. A flame is passed on from neighbour to neighbour, by the same rule
// as the school's warning. The people are made up (src/models/people.py). Lengths in metres; U turns them into the scene's units.
//   you_in    0 to 1: the lights come down out of the picture before and go into the hands
//   you_red   seconds since a rumour set out at the edge (0: none): a red flame. Too few pass it on, and it dies out
//   you_t     seconds since you lit your candle (0: not yet): everybody passes it on
SETS.you = function (K) {
  const { clamp } = K, set = K.newSet('you'), HI = LK.hi(), H = LK.file('people'), N = 3214, U = .075, V3 = THREE.Vector3, G = new THREE.Group(), sm = x => (x = clamp(x, 0, 1), x * x * (3 - 2 * x)); set.group.add(G); G.position.y = -.42; let sd = 515; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, TAU = 6.283185;
  const RIM = 96, EDGE = 38, hill = (x, z) => { let r = Math.hypot(x, z); if (r > 36) r = 36 + 10 * (1 - Math.exp((36 - r) / 10)); return 8.2 * Math.pow(r / 34, 2.1) * (1 + .16 * Math.sin(Math.atan2(z, x) * 2 + 1.1)) + .28 * Math.sin(x * .19 + 1.3) * Math.cos(z * .23); };
  const HILL = `float hill(vec2 p) { float r = length(p); if (r > 36.) r = 36. + 10. * (1. - exp((36. - r) / 10.)); return 8.2 * pow(max(r, 1e-3) / 34., 2.1) * (1. + .16 * sin(atan(p.y, p.x) * 2. + 1.1)) + .28 * sin(p.x * .19 + 1.3) * cos(p.y * .23); }
`;
  // the places: a loose crowd round the one in the middle, here and there two or three close together. On one side of them (STAND: where the camera comes close, and
  // where you stand in a headset) nobody stands in the way
  const FRONT = 17 * Math.PI / 180, STAND = [2.65 * Math.sin(FRONT), 2.65 * Math.cos(FRONT)];
  const P = [[0, 0]]; { const a = 1.12, h = a * Math.sqrt(3) / 2, q = []; for (let j = -46; j <= 46; j++) for (let i = -46; i <= 46; i++) { const x = (i + (j & 1) * .5) * a + (rnd() - .5) * a * .75, z = j * h + (rnd() - .5) * a * .75, r = Math.hypot(x, z); if (r > 1.45 && Math.hypot(x - STAND[0], z - STAND[1]) > 1.05 && !(r < 2.9 && Math.cos(Math.atan2(x, z) - FRONT) > .86) && !(r < 6 && x * STAND[0] + z * STAND[1] > 0 && Math.abs(x * STAND[1] - z * STAND[0]) < .95 * 2.65)) q.push([x, z, r + 1.6 * Math.sin(Math.atan2(z, x) * 5 + 2) + rnd() * 1.5]); } q.sort((u, v) => u[2] - v[2]); q.length = N - 1;
    /* people stand in groups, with ways between them: the even places are drawn together here and apart there */ for (const p of q) { const r = Math.hypot(p[0], p[1]), k = .95 * sm((r - 5.5) / 5), x = p[0], z = p[1]; p[0] += k * (Math.sin(x * .92 + 1.7 * Math.sin(z * .41)) + .7 * Math.sin(z * .63 + x * .37 + 2)); p[1] += k * (Math.sin(z * .87 + 1.9 * Math.sin(x * .36) + 1) + .7 * Math.sin(x * .58 - z * .33)); }
    for (let it = 0; it < 5; it++) for (let i = 0; i < q.length; i++) for (let j = i + 1; j < Math.min(q.length, i + 420); j++) { const x = q[i][0] - q[j][0], z = q[i][1] - q[j][1], d = x * x + z * z; if (d < .49 && d > 1e-6) { const l = Math.sqrt(d), k = (.70 - l) / l * .5; q[i][0] += x * k; q[i][1] += z * k; q[j][0] -= x * k; q[j][1] -= z * k; } } for (const p of q) P.push([p[0], p[1]]); }
  const nb = []; { const c = 2, W = 48, B = Array.from({ length: W * W }, () => []), cell = p => clamp(Math.floor(p[0] / c + W / 2), 0, W - 1) + W * clamp(Math.floor(p[1] / c + W / 2), 0, W - 1); P.forEach((p, i) => B[cell(p)].push(i)); P.forEach((p, i) => { const l = [], q = cell(p), x = q % W, y = (q / W) | 0; for (let v = Math.max(0, y - 1); v <= Math.min(W - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(W - 1, x + 1); u++) for (const j of B[u + W * v]) if (j !== i) l.push([(P[j][0] - p[0]) ** 2 + (P[j][1] - p[1]) ** 2, j]); l.sort((a, b) => a[0] - b[0]); nb.push(l.slice(0, 7).filter((e, k) => !k || e[0] < 4).map(e => e[1])); });
    /* a group that stands apart gets its flame over the gap: the nearest one outside it turns to it */ for (let it = 0; it < 40; it++) { const got = new Uint8Array(N), st = [0]; got[0] = 1; while (st.length) for (const j of nb[st.pop()]) if (!got[j]) { got[j] = 1; st.push(j); } let a = -1, b = -1, m = 1e9; for (let i = 0; i < N; i++) if (!got[i]) for (let j = 1; j < N; j++) if (got[j]) { const d = (P[i][0] - P[j][0]) ** 2 + (P[i][1] - P[j][1]) ** 2; if (d < m) { m = d; a = j; b = i; } } if (b < 0) break; if (nb[a].length > 6) nb[a].pop(); nb[a].push(b); }
    const to = j => Math.cos(Math.atan2(P[j][0], P[j][1]) - FRONT - 1.15); nb[0].sort((a, b) => to(b) - to(a)); }   // (you give yours first to the one at your left hand, to the right in the picture)
  const kind = new Uint8Array(N), size = new Float32Array(N), face = new Float32Array(N), hr = Float32Array.from({ length: N }, rnd), pick = Float32Array.from({ length: N }, rnd); for (let i = 0; i < N; i++) { const r = rnd(); kind[i] = i === 0 ? 0 : r < .30 ? 0 : r < .60 ? 1 : r < .83 ? 2 : r < .985 ? 3 : 4; size[i] = kind[i] === 3 ? .82 + .36 * rnd() : .93 + .13 * rnd(); face[i] = Math.atan2(-P[i][0], -P[i][1]) + (rnd() - .5) * .9; } face[0] = FRONT + Math.PI - .95; hr[0] = .5695; pick[0] = .1826;   // (you: a mustard coat, a pale scarf, brown hair; seen half from behind, so that you look past yourself at the others)
  // who has it when: every one that passes it on gives it to its nearest seven, a breath later; share: how many do
  const HOLD = 7; function spread(from, share, seed) { const at = new Float32Array(N).fill(1e6), by = new Int32Array(N).fill(-1), to = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = []; let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, push = (t, i) => { heap.push([t, i]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } }, pop = () => { const a = heap[0], b = heap.pop(); if (heap.length) { heap[0] = b; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[k][0]) break; [heap[c], heap[k]] = [heap[k], heap[c]]; k = c; } } return a; };
    for (const i of [].concat(from)) { at[i] = 0; push(0, i); } let count = 0; while (heap.length) { const [t, i] = pop(); if (done[i]) continue; done[i] = 1; count++; if (at[i] > 0 && pick[i] > share) continue; let k = 0; for (const j of nb[i]) { const a = t + .50 + .34 * k + .5 * r(); if (a < at[j]) { at[j] = a; by[j] = i; push(a, j); k++; } } } for (let i = N - 1; i > 0; i--) if (by[i] >= 0) { const b = by[i]; if (to[b] < 0 || at[i] < at[to[b]]) to[b] = i; } let last = 0; for (let i = 0; i < N; i++) if (at[i] < 1e5) last = Math.max(last, at[i]); return { at, by, to, count, last }; }
  const yawTo = (i, j) => (j < 0 ? face[i] : Math.atan2(P[j][0] - P[i][0], P[j][1] - P[i][1])), edge = (() => { let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const d = Math.hypot(P[i][0] - 9.5, P[i][1] + 5.5); if (d < m) { m = d; b = i; } } return b; })();
  // the table the shaders read: a row of texels each for place, light run, rumour's run, looks
  const TW = 64, TH = Math.ceil(N / TW), TB = new Float32Array(4 * TW * TH * 4), tab = new THREE.DataTexture(TB, TW, TH * 4, THREE.RGBAFormat, THREE.FloatType), wrap = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  function run(row, o) { for (let i = 0; i < N; i++) { const b = 4 * (row * TW * TH + i); TB[b] = o.at[i]; TB[b + 1] = o.by[i] < 0 ? 0 : wrap(yawTo(i, o.by[i]) - face[i]); TB[b + 2] = o.to[i] < 0 ? 0 : wrap(yawTo(i, o.to[i]) - face[i]); TB[b + 3] = (o.by[i] < 0 ? 0 : 1) + (o.to[i] < 0 ? 0 : 2); } tab.needsUpdate = true; }
  for (let i = 0; i < N; i++) { TB[4 * i] = P[i][0]; TB[4 * i + 1] = P[i][1]; TB[4 * i + 2] = face[i]; TB[4 * i + 3] = size[i]; const c = 4 * (3 * TW * TH + i); TB[c] = hr[i]; TB[c + 1] = pick[i]; TB[c + 2] = kind[i]; TB[c + 3] = hill(P[i][0], P[i][1]); }
  const LIGHT_ = spread(0, 1, 7), SHARE = .42, RUM = spread(edge, SHARE, 5); run(1, LIGHT_); run(2, RUM);
  const u = { uTab: { value: tab }, uRow: { value: 1 }, uTm: { value: -1 }, uOutAt: { value: 1e6 }, uFlC: { value: new V3(1.0, .50, .17) }, uIn: { value: 1 }, uU: { value: U }, uMoon: { value: 1 } };
  const MOVE = `${LK.GLSL.ROUND}uniform sampler2D uTab; uniform float uRow, uTm, uOutAt, uT, uU, uIn; ${HILL}vec4 row(float i, float k) { return texelFetch(uTab, ivec2(int(mod(i, ${TW}.)), int(i / ${TW}.) + ${TH} * int(k)), 0); }
float bump(float t, float a, float b, float c, float d) { return smoothstep(a, b, t) * (1. - smoothstep(c, d, t)); }
// where a point of a person is: turned to the one it gets the flame from, then to the one it gives it to, half a step and a lean each time
vec4 lit_(float i) { vec4 l = row(i, uRow); float on = smoothstep(-.12, .25, uTm - l.x) * (1. - smoothstep(uOutAt, uOutAt + .8, uTm - l.x)); return vec4(on, l.x, smoothstep(-.6, 1.6, uTm - l.x) * (1. - smoothstep(uOutAt, uOutAt + 1.5, uTm - l.x)), 0.); }
float inn_(vec4 a, vec4 q) { return round_(vec3(a.x * uU, q.w * uU - .42, a.y * uU), 1.); }
vec3 stand(vec3 p, inout vec3 n, float i, vec4 a, vec4 q) { a.w *= inn_(a, q); vec4 l = row(i, uRow); float t = uTm - l.x, w1 = bump(t, -1.0, -.35, .12, .7) * mod(l.w, 2.), w2 = bump(t, .15, .55, 1.0, 1.7) * step(1.5, l.w), w = max(w1, w2), sit = step(3.5, q.z), y = a.z + w1 * l.y + w2 * l.z * (1. - w1) + .05 * sin(uT * .5 + q.x * 40.), le = (.10 * w + .012 * sin(uT * .7 + q.x * 90.)) * (1. - .6 * sit); float c = cos(le), s = sin(le); p *= a.w; p = vec3(p.x, p.y * c - p.z * s, p.z * c + p.y * s); n = vec3(n.x, n.y * c - n.z * s, n.z * c + n.y * s); p.z += .17 * w; float c2 = cos(y), s2 = sin(y); p = vec3(p.x * c2 + p.z * s2, p.y, p.z * c2 - p.x * s2); n = vec3(n.x * c2 + n.z * s2, n.y, n.z * c2 - n.x * s2); return p + vec3(a.x, q.w, a.y); }
`;
  // --------------------------------------------------------------------------------------------- the people --
  const PS = `attribute vec4 aP, aN, aCol, aLit; attribute float iN; uniform float uS; uniform vec3 uKey; varying vec3 vN, vP, vC, vK, vY; varying vec4 vL, vW; flat varying float vKd; varying float vR;
#ifdef CLOSE
uniform vec3 uFlm; varying vec3 vO, vF;
#endif
${MOVE}${LK.GLSL.HAZE}
vec3 pal(float h, int k) { h = fract(h); if (k == 0) return mix(vec3(.60, .345, .235), vec3(.105, .050, .030), smoothstep(.30, 1., h)); if (k == 3) return h < .30 ? vec3(.020, .014, .011) : h < .6 ? vec3(.075, .036, .018) : h < .78 ? vec3(.24, .125, .042) : h < .85 ? vec3(.21, .060, .018) : vec3(.33, .33, .34);
  if (k == 1) return h < .20 ? vec3(.030, .040, .070) : h < .34 ? vec3(.17, .115, .065) : h < .46 ? vec3(.16, .020, .024) : h < .58 ? vec3(.025, .070, .062) : h < .70 ? vec3(.060, .060, .068) : h < .80 ? vec3(.30, .165, .035) : h < .90 ? vec3(.055, .045, .10) : vec3(.30, .275, .24);
  if (k == 4) return h < .25 ? vec3(.36, .040, .034) : h < .45 ? vec3(.42, .39, .34) : h < .62 ? vec3(.40, .235, .035) : h < .80 ? vec3(.035, .115, .18) : vec3(.055, .135, .070); if (k == 2) return h < .5 ? vec3(.022, .032, .062) : vec3(.028, .026, .030); if (k == 5) return vec3(.80, .76, .68); if (k == 9) return vec3(.5); if (k == 7) return vec3(.82, .72, .50); if (k == 6) return vec3(.045, .026, .017); return vec3(.055, .060, .068); }
void main() { vec4 a = row(iN, 0.), q = row(iN, 3.), l = lit_(iN); int k = int(aP.w * 32767. + .5); vec3 n = normalize(aN.xyz), p = stand(aP.xyz * uS, n, iN, a, q); vec4 mv = modelViewMatrix * vec4(p * uU, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vL = aLit; float hh = q.x * (k == 1 ? 7.3 : k == 4 ? 13.7 : k == 3 ? 5.1 : k == 2 ? 3.7 : 9.1) + q.y * 3.; vec3 c = pal(hh, k); if (k == 1 || k == 2 || k == 4) { float lu = dot(c, vec3(.25, .6, .15)); c = mix(vec3(lu), c, .74) * .92; } vC = c * (aCol.rgb * aCol.rgb) * 2.; float fl = 1. + .07 * sin(uT * 11. + q.x * 70.) + .05 * sin(uT * 23.7 + q.y * 50.); vW = vec4(l.x * fl, l.z, 0., aCol.a); vKd = float(k); vR = p.y;
#ifdef CLOSE
  vO = aP.xyz * uS; vec3 fn = vec3(0., 1., 0.); vF = (modelViewMatrix * vec4(stand(uFlm, fn, iN, a, q) * uU, 1.)).xyz;
#endif
  if (uIn < .02) gl_Position = vec4(2., 2., 2., 1.); }`;
  const PF = `uniform float uA, uMoon, uIn; uniform vec3 uFlC; varying vec3 vN, vP, vC, vK, vY; varying vec4 vL, vW; flat varying float vKd; varying float vR; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
#ifdef CLOSE
varying vec3 vO, vF; uniform float uU;
float h1(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
#endif
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 N = normalize(vN), V = normalize(-vP); float ao = vL.x, k = vL.z * vL.z * 60., grain = 1.;
#ifdef CLOSE
  // up close: the wool's weave and the knitting, as small hills in the light
  float px = length(fwidth(vO)), a_ = atan(vO.x, vO.z) * .13; vec2 w = vec2(a_, vO.y); float hh = 0., am = 0.;
  if (vKd > .5 && vKd < 1.5) { am = 1. - smoothstep(.0006, .0022, px); hh = ns(w * vec2(420., 700.)) * .6 + ns(w * 1300.) * .4; grain = 1. + (hh - .5) * .42 * am; }
  if (vKd > 3.5 && vKd < 4.5) { am = 1. - smoothstep(.0008, .0028, px); vec2 g = vec2(w.x * 210., w.y * 230.); float c = abs(fract(g.x) - .5) * 2.; hh = (1. - pow(abs(fract(g.y + .55 * c) - .5) * 2., 2.)) * (1. - .75 * pow(1. - c, 6.)) * (1. - .7 * pow(c, 8.)); grain = mix(1., .55 + .70 * hh, am); }
  if (vKd > 2.5 && vKd < 3.5) { am = 1. - smoothstep(.0005, .0018, px); hh = ns(vec2(a_ * 1500., vO.y * 60.)); grain = 1. + (hh - .5) * .8 * am; }
  if (am > .01) { vec2 gd = vec2(dFdx(hh), dFdy(hh)); N = normalize(N - (gd.x * normalize(dFdx(vP)) + gd.y * normalize(dFdy(vP))) * .35 * am); }
#endif
  float mo = max(dot(N, vK) * .8 + .2, 0.), rim = pow(1. - max(dot(N, V), 0.), 3.), up = dot(N, vY) * .5 + .5;
  float lm = dot(vC, vec3(.22, .62, .16)); vec3 c = mix(vec3(lm), vC, .50) * uMoon * (vec3(.34, .47, .72) * mo * (.35 + .65 * vL.y) + vec3(.060, .085, .14) * (ao * (.4 + .6 * up)) + vec3(.12, .15, .20) * (1. - up) * ao * .8) + vec3(.10, .15, .24) * rim * ao * .20 * uMoon;
  vec3 warm = uFlC * vW.x; float ce = min(k, 14.) * (1. / (1. + .045 * k)); c += vC * warm * ce * (vKd < .5 ? .50 : .50 - .17 * smoothstep(2., 9., ce)); c += vC * uFlC * vW.y * ao * (.16 + .22 * (1. - up)) * 1.2;   // (its own flame; then the neighbours', from all sides, and the lit snow's from below)
  if (vKd < .5) c += vec3(.55, .10, .035) * warm * min(k, 6.) * .045 * (1. - vC * .8);   // (skin lets some through)
  if (vKd > 4.5 && vKd < 5.5) c += vec3(1.0, .50, .17) * vW.x * (.55 + .75 * vW.w) * .75 * uFlC / vec3(1., .5, .17); if (vKd > 6.5 && vKd < 7.5) c += warm * vec3(1., .8, .55) * 1.6 * vL.z;
#ifdef CLOSE
  c *= grain; vec3 Lf = vF - vP; float dl = length(Lf); Lf /= max(dl, 1e-5); vec3 Hf = normalize(Lf + V), Hm = normalize(vK + V); float vis = smoothstep(.02, .20, vL.z), nh = max(dot(N, Hf), 0.), nm = max(dot(N, Hm), 0.);
  if (vKd < .5) c += (warm * pow(nh, 22.) * .10 * vis + vec3(.34, .47, .72) * uMoon * pow(nm, 30.) * .035 * ao) * (.7 + .6 * ns(vO.xy * 900.));
  if (vKd > 8.5) c += warm * pow(nh, 420.) * 2.4 + vec3(.5, .65, .9) * uMoon * (pow(nm, 500.) * .5 + pow(1. - max(dot(N, V), 0.), 4.) * .05);
  if (vKd > 5.5 && vKd < 8.5) c += warm * pow(nh, 40.) * .10 * vis;
#endif
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
}`;
  const LOD = [], NL = 4, cap = HI ? [14, 120, 1400, N] : [3, 9, 130, N]; H.kinds.forEach((k, ki) => { const total = kind.reduce((a, b) => a + (b === ki), 0); for (let l = 0; l < NL; l++) { const b = LK.geo('people', k + l), g = new THREE.InstancedBufferGeometry(); for (const a in b.attributes) g.setAttribute(a, b.attributes[a]); g.setIndex(b.index); const at = new THREE.InstancedBufferAttribute(new Float32Array(Math.min(total, cap[l])), 1); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iN', at); g.instanceCount = 0; const m = new THREE.Mesh(g); m.frustumCulled = false; m.name = k + l; LK.show(set, m, soft => LK.mat(set, PS, PF, { ...u, uS: { value: H.frame }, ...(l ? {} : { uFlm: { value: new V3(...H.flames[ki]) } }) }, { defines: { ...(soft ? { DISSOLVE: 1 } : {}), ...(l ? {} : { CLOSE: 1 }) } })); G.add(m); LOD.push({ g, at, ki, l, m, n: 0 }); } });
  const eye = new V3(), dirv = new V3(), m4 = new THREE.Matrix4(), last = new V3(1e9, 0, 0), ld = new V3();
  let lr = 0; function lods() { const c = GL.camera; if (!c) return; G.updateWorldMatrix(true, false); m4.copy(G.matrixWorld).invert(); if (typeof XR !== 'undefined' && XR.on && GL.renderer.xr.isPresenting) c.getWorldPosition(eye); else eye.setFromMatrixPosition(c.matrixWorld); eye.applyMatrix4(m4).multiplyScalar(1 / U); dirv.set(0, 0, -1).transformDirection(c.matrixWorld).transformDirection(m4); const RD = LK.U.uRound.value, rs = RD.x + RD.y * 3.1 + RD.z * 7.3 + RD.w; if (Math.abs(rs - lr) < .01 && Math.abs(eye.x - last.x) + Math.abs(eye.y - last.y) + Math.abs(eye.z - last.z) < .04 && Math.abs(dirv.x - ld.x) + Math.abs(dirv.y - ld.y) + Math.abs(dirv.z - ld.z) < .01) return; last.copy(eye); ld.copy(dirv); lr = rs; const rw = RD.w > 1e5 ? 1e9 : (RD.w / U + 1) ** 2;
    const nn = HI ? 4.2 : 2.5, n0 = HI ? 10 : 4.4, n1 = HI ? 26 : 9.5; for (const L of LOD) L.n = 0; for (let i = 0; i < N; i++) { const x = P[i][0] - eye.x, y = TB[4 * (3 * TW * TH + i) + 3] + .9 - eye.y, z = P[i][1] - eye.z, d = Math.sqrt(x * x + y * y + z * z); if (rw < 1e9 && (P[i][0] - RD.x / U) ** 2 + (P[i][1] - RD.z / U) ** 2 > rw) continue; if (d > 2.5 && x * dirv.x + y * dirv.y + z * dirv.z < .15 * d) continue; let l = d < nn ? 0 : d < n0 ? 1 : d < n1 ? 2 : 3; for (; l < NL; l++) { const L = LOD[NL * kind[i] + l]; if (L.n < L.at.array.length) { L.at.array[L.n++] = i; break; } } } for (const L of LOD) { L.g.instanceCount = L.n; L.m.visible = L.n > 0; L.at.needsUpdate = true; } }
  // the winter sky and the snow that goes on to it: a last light along the edge of the land, dark overhead. Over your own room (AR) there is none, and the snow just ends
  const SKY = `vec3 sky(vec3 d) { float y = d.y; vec3 c = mix(vec3(.026, .040, .078), vec3(.0030, .0058, .0165), smoothstep(.04, .60, y)); vec2 h = normalize(d.xz + 1e-5); float w = max(0., dot(h, vec2(-.42, -.907))), e = (y - .13) * 5.; c += vec3(.066, .040, .022) * exp(-e * e) * w * w * w; return mix(c, vec3(.0125, .0195, .0390), smoothstep(.05, -.22, y)); }
`, over = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: LK.uni(set, {}), vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); gl_Position = p.xyww; }', fragmentShader: `uniform float uA; varying vec3 vD; ${LK.GLSL.FIN}${SKY}void main() { vec3 c = sky(normalize(vD)) + (grid(gl_FragCoord.xy) - .5) * .0012; gl_FragColor = fin(dusk(c, uA), 1.); }` }));
  over.name = 'the sky'; over.renderOrder = 40; over.frustumCulled = false; set.group.add(over);
  // ------------------------------------------------------------------------------------------------ the snow --
  { const nr = HI ? 60 : 36, na = HI ? 144 : 90, p = [], ix = []; for (let j = 0; j <= nr; j++) { const r = RIM * Math.pow(j / nr, 1.25); for (let k = 0; k <= na; k++) { const a = k / na * TAU; p.push(r * Math.cos(a), 0, r * Math.sin(a)); if (j && k) { const w = na + 1, q = j * w + k; ix.push(q - w - 1, q - w, q - 1, q - w, q, q - 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g); m.name = 'snow'; m.frustumCulled = false;
    LK.show(set, m, soft => LK.mat(set, `uniform float uU; uniform vec3 uKey; varying vec3 vP, vK, vN, vE; varying vec2 vO; ${HILL}${LK.GLSL.HAZE} void main() { vec3 p = position; p.y = hill(p.xz); vO = p.xz; float e = .25; vec3 n = normalize(vec3(hill(p.xz - vec2(e, 0.)) - hill(p.xz + vec2(e, 0.)), 2. * e, hill(p.xz - vec2(0., e)) - hill(p.xz + vec2(0., e)))); vec4 mv = modelViewMatrix * vec4(p * uU, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vE = p * uU - (inverse(modelViewMatrix) * vec4(0., 0., 0., 1.)).xyz; }`,
      `uniform float uA, uMoon, uT, uU; varying vec3 vP, vK, vN, vE; ${LK.GLSL.ROUND} varying vec2 vO; ${LK.GLSL.FIN}${LK.GLSL.LIGHT} float h1(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float ns(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
${SKY}void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (uRound.w < 1e5 && length(vO * uU - uRound.xz) > uRound.w * .95) discard;
  if (uAr > .5 && length(vO) > ${(EDGE * .995).toFixed(1)}) discard;
  float px = length(fwidth(vO)), fine = 1. - smoothstep(.02, .12, px), b = ns(vO * 2.2) * .5 + ns(vO * 6.1) * .3 * (1. - smoothstep(.05, .3, px)) + ns(vO * 23.) * .2 * fine, r = length(vO); vec3 N = normalize(vN + (dFdx(b) * normalize(dFdx(vP)) + dFdy(b) * normalize(dFdy(vP))) * -.10 / max(px, .004) * .12);
  vec3 c = vec3(.055, .085, .150) * (.30 + .85 * max(dot(N, vK), 0.)) * (.82 + .30 * b) * uMoon; float out_ = uAr > .5 ? smoothstep(${(EDGE * .82).toFixed(1)}, ${(EDGE * .985).toFixed(1)}, r + 1.4 * ns(vO * .4)) : smoothstep(34., ${(RIM * .97).toFixed(1)}, r); if (uAr < .5) c *= .82 + .36 * ns(vO * .11 + 7.); c = uAr > .5 ? c * (1. - .92 * out_) : mix(c, sky(normalize(vE)), out_); gl_FragColor = fin(dusk(veil(c), uA), 1.); }`, { ...u }, { defines: soft ? { DISSOLVE: 1 } : {} })); G.add(m); }
  // the light each flame throws on the snow, but for where its bearer stands in the way
  const quad = (n, w) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, -w, w, 0, -w, w, 0, w, -w, 0, w, 0, 0, 0], 3)); g.setIndex([0, 4, 1, 1, 4, 2, 2, 4, 3, 3, 4, 0]); const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setAttribute('iN', new THREE.InstancedBufferAttribute(a, 1)); g.instanceCount = n; return g; };
  const pool = new THREE.Mesh(quad(N, 1.9), new THREE.ShaderMaterial({ uniforms: LK.uni(set, u), side: THREE.DoubleSide, vertexShader: `attribute float iN; varying vec2 vQ; varying float vB; ${MOVE} void main() { vec4 a = row(iN, 0.), q = row(iN, 3.), l = lit_(iN); vec2 p = position.xz * a.w, w = vec2(p.x * cos(a.z) + p.y * sin(a.z), p.y * cos(a.z) - p.x * sin(a.z)) + a.xy; vQ = position.xz; vB = l.x * (1. + .07 * sin(uT * 11. + q.x * 70.)) * inn_(a, q); gl_Position = projectionMatrix * modelViewMatrix * vec4(vec3(w.x, hill(w) + .015, w.y) * uU, 1.); if (l.x < .01) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform float uA; uniform vec3 uFlC; varying vec2 vQ; varying float vB; ${LK.GLSL.FIN} void main() { vec2 d = vQ - vec2(0., .305); float r2 = dot(d, d), e = 1.26 * 1.26 * 1.26 / pow(1.5876 + r2, 1.5) * smoothstep(1.9, .9, length(vQ)); float bh = smoothstep(.34, .02, abs(vQ.x) - .16 * max(0., -vQ.y)) * smoothstep(.30, -.10, vQ.y), ft = smoothstep(.30, .08, length(vQ * vec2(1., 1.2))); e *= (1. - .88 * bh) * (1. - .75 * ft); vec3 q = uFlC * vec3(.55, .56, .58) * e * vB * .24 * uA; if (uFin > .5) q = q / (1. + q.r); gl_FragColor = vec4(q, 0.); }`, ...LK.ADD, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); pool.frustumCulled = false; pool.renderOrder = 2; pool.name = 'light on the snow'; G.add(pool);
  // ----------------------------------------------------------------------------------------------- the flames --
  const fg = new THREE.BufferGeometry(); { const a = new Float32Array(3 * N); for (let i = 0; i < N; i++) a[3 * i] = i; fg.setAttribute('position', new THREE.BufferAttribute(a, 3)); } const fls = { uFl: { value: H.flames.map(f => new V3(...f)) } };
  const flames = new THREE.Points(fg, new THREE.ShaderMaterial({ uniforms: LK.uni(set, { ...u, ...fls }), vertexShader: `uniform vec3 uFl[5]; uniform float uHalf; varying float vB, vS, vF, vE; ${MOVE} void main() { float i = position.x; vec4 a = row(i, 0.), q = row(i, 3.), l = lit_(i); vec3 n = vec3(0., 1., 0.), p = stand(uFl[int(q.z + .5)] + vec3(0., .012, 0.), n, i, a, q); vec4 mv = modelViewMatrix * vec4(p * uU, 1.); gl_Position = projectionMatrix * mv; float sc = length(modelViewMatrix[0].xyz) * uU, px = .30 * 2. * projectionMatrix[1][1] * uHalf * sc / max(-mv.z, 1e-3); gl_PointSize = clamp(px, 3.2, 420.); vS = px / 3.2; vS = min(1., vS); vB = l.x * (1. + .08 * sin(uT * 11. + q.x * 70.) + .05 * sin(uT * 23.7 + q.y * 50.)); vF = smoothstep(26., 60., px); vE = uT * 5. + q.x * 60.; if (l.x < .004 || inn_(a, q) < .5) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform float uA; uniform vec3 uFlC; varying float vB, vS, vF, vE; ${LK.GLSL.FIN} void main() { vec2 c = gl_PointCoord * 2. - 1.; c.y = -c.y; float d = dot(c, c); if (d > 1.) discard; float k = 1. - d; vec3 halo = uFlC * (k * k * k * .16 + exp(-d * 26.) * .9); vec2 f = (c - vec2(.012 * sin(vE + c.y * 14.) * smoothstep(0., .2, c.y), .0)) / vec2(.040, .115); float v = clamp((f.y + .48) / 1.48, 0., 1.), w = 2.38 * sqrt(v) * pow(1. - v, .85), s = abs(f.x) / max(w, .02), body = smoothstep(1.05, .55, s) * step(.001, v) * step(v, .999); vec3 fl = mix(uFlC * 1.5, vec3(1.7, 1.35, .75), smoothstep(.9, .2, s) * smoothstep(-.3, .3, f.y)) * body * (.6 + .9 * smoothstep(-.4, .5, f.y)); vec3 dot_ = (uFlC * 1.5 + vec3(.5, .36, .2)) * exp(-d * 7.) * 1.1; vec3 q = mix(dot_, halo + fl * 1.5, vF) * vB * vS * uA; if (uFin > .5) q = q / (1. + max(q.r, q.g) * .45); gl_FragColor = vec4(q, uFin > .5 ? 0. : smoothstep(.15, .6, body) * vF * vB * uA); }`, ...LK.OVER })); flames.frustumCulled = false; flames.renderOrder = 6; flames.name = 'flames'; G.add(flames);
  DOTS.stars(set, HI ? 2200 : 900, 1.7);
  // the lights, out of the picture before into the hands
  const fly = DOTS.fly(set, { c0: '#ffd9a0', c1: '#ffb45a', s0: .034, s1: .014, swirl: .22, seed: 41 }), hand = (i, up = 0) => { const f = H.flames[kind[i]], c = Math.cos(face[i]), s = Math.sin(face[i]), z = f[2] * size[i]; return [(P[i][0] + z * s) * U, (hill(P[i][0], P[i][1]) + f[1] * size[i] + up) * U + G.position.y, (P[i][1] + z * c) * U]; }; for (let i = 0; i < N; i++) fly.to.set(hand(i), 3 * i); let paired = false;
  const S0 = { run: null, t0: -1, t: 0, red: 0, told: true }; set.uHz = set.uHz || { value: new THREE.Vector4(1e6, 0, 0, 0) }; set.uEdge.value.set(1e5, 2e5, 0);
  // whom a ray (in the set's own space) meets
  const who = (O, D) => { let b = -1, m = .05; for (let i = 0; i < N; i++) { const x = P[i][0] * U - O.x, y = (hill(P[i][0], P[i][1]) + .95 * size[i]) * U + G.position.y - O.y, z = P[i][1] * U - O.z, t = x * D.x + y * D.y + z * D.z; if (t < 0) continue; const d = Math.sqrt(Math.max(0, x * x + y * y + z * z - t * t)), k = d / (.055 + .004 * t) * .05 + t * .0004; if (k < m) { m = k; b = i; } } return b; };
  // where the eyes are of somebody who stands in the crowd (a headset), in the scene's own units
  const eyeAt = (az, r, h) => { const x = r * Math.sin(az), z = r * Math.cos(az); return [x * U, G.position.y + (hill(x, z) + h) * U, z * U]; };
  return CTLS(Object.assign(set, { N, P, U, FRONT, eyeAt, SHARE, LIGHT: LIGHT_, RUM, nb, who, hand, spread, start(i, share, red) { S0.run = spread(i, share, 11 + i); S0.t0 = -1; S0.red = red; S0.told = false; run(1, S0.run); }, story() { if (S0.run) { S0.run = null; run(1, LIGHT_); } }, now: () => S0,
    params: { you_a: 0, you_in: 1, you_red: 0, you_t: 0, you_moon: 1 },
    update(S, t) {
      if (S0.run && S0.t0 < 0) S0.t0 = t; S0.t = t; if (S0.run && APP.mode !== 'explore') { S0.run = null; run(1, LIGHT_); } const ex = APP.mode === 'explore' && S0.run, red = ex ? S0.red : S.you_t <= 0 && S.you_red > 0; u.uRow.value = ex ? 1 : red ? 2 : 1; u.uTm.value = ex ? t - S0.t0 : red ? S.you_red : S.you_t > 0 ? S.you_t : -50; u.uOutAt.value = red ? HOLD : 1e6; u.uFlC.value.set(1.0, red ? .10 : .50, red ? .05 : .17); u.uMoon.value = S.you_moon;
      const inn = clamp(S.you_in, 0, 1); u.uIn.value = 1; if (inn < .999) { if (!paired) { paired = true; const W = GL.sets.skin, Q = new Float32Array(3 * N); for (let i = 0; i < N; i++) Q.set(W.base(i), 3 * i); const w = DOTS.pair(Q, fly.to), F = fly.from; for (let j = 0; j < N; j++) for (let k = 0; k < 3; k++) F[3 * j + k] = Q[3 * w[j] + k]; fly.done(); } } else paired = false; fly.put(inn, inn < .999 ? 1 - sm((inn - .80) / .20) : 0); lods(); over.visible = !(typeof XR !== 'undefined' && XR.on && !XR.clear); set.back = .55; set.lens = 1;
    },
    anchors: { you: () => hand(0, .95), rumour: () => hand(edge, .8), mid: [0, 0, 0] },
    cam: { default: [18, 17, 5.2, 0, -.15, 0], you: [15, 3, .205, .012, -.318, 0], near: [22, 17, 1.35, 0, -.30, 0], crowd: [18, 23, 3.0, 0, -.30, 0], rumour: [30, 16, 2.0, .5, -.28, -.3], over: [30, 36, 6.4, 0, -.2, 0] },
    explore(c) { return { you_in: 1, you_red: 0, you_t: 0, you_moon: 1 }; },
  }), 'you', [['share', ['100', '75', '60', '50', '30']], ['what', ['light', 'rumour']]]);
};
SETS.you.prep = () => LK.need('people');

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"The school","a":0,"b":28.2},{"key":"shark","name":"The shark","a":28.2,"b":59.4},{"key":"few","name":"How many neighbours?","a":59.4,"b":85.8},{"key":"world","name":"The world","a":85.8,"b":116.8},{"key":"near","name":"Near is not near","a":116.8,"b":153},{"key":"skin","name":"A scratch","a":153,"b":183.3},{"key":"relay","name":"From hand to hand","a":183.3,"b":227.5},{"key":"stuck","name":"The alarm that never stops","a":227.5,"b":260.2},{"key":"end","name":"You","a":260.2,"b":303.8}],"start":{"sea_k":7,"sea_shark":0,"sea_rate":1,"sea_warn":0,"sea_links":0,"sea_one":0,"sea_show":0,"sea_dim":1,"sea_foc":0,"world_in":0,"world_earth":0,"world_routes":0,"world_day":-1,"world_out":0,"world_days":0,"world_ring":0,"world_warn":0,"world_glow":1,"world_turn":0,"world_mark":0,"skin_in":0,"skin_cut":0,"skin_h":0,"skin_msg":1,"skin_stuck":0,"skin_mound":0,"skin_cure":0,"relay_go":0,"relay_stuck":0,"relay_run":0,"relay_drug":0,"you_in":0,"you_red":0,"you_t":0,"you_moon":1},"ev":[{"t":0,"on":"camera","what":"cam","set":"sea","view":"wide","spin":10},{"t":0.1,"on":"sea","what":"show","dur":2.6},{"t":0.5,"on":"panel","what":"line","line":"title.h"},{"t":2.4,"on":"panel","what":"line","line":"title.a"},{"t":11.35,"on":"panel","what":"line","line":"title.b"},{"t":11.5,"on":"camera","what":"cam","set":"sea","view":"default","spin":2},{"t":17.55,"on":"camera","what":"cam","set":"sea","view":"near","spin":4},{"t":19.58,"on":"panel","what":"line","line":"title.c"},{"t":19.68,"on":"camera","what":"cam","set":"sea","view":"near","spin":5.3,"ease":"spin"},{"t":22.58,"on":"sea_one","what":"ramp","dur":2,"from":0,"to":1},{"t":22.58,"on":"sound","what":"cue","name":"link","set":"sea","at":"one","opt":{"gain":0.5},"note":"the lines to its seven neighbours"},{"t":23.68,"on":"camera","what":"cam","set":"sea","view":"in","spin":4},{"t":24.18,"on":"labels","what":"label","set":"sea","at":"one","html":"<b>{lbl.one}</b>","dur":3.343},{"t":28.7,"on":"panel","what":"line","line":"shark.h"},{"t":28.8,"on":"sea_one","what":"ramp","dur":0.8,"from":1,"to":0},{"t":28.9,"on":"camera","what":"cam","set":"sea","view":"in","spin":6.6,"ease":"spin"},{"t":29,"on":"sea_shark","what":"ramp","dur":0.397,"from":14.9,"to":15.897},{"t":29.2,"on":"sea_foc","what":"ramp","dur":1.2,"from":0,"to":1},{"t":29.4,"on":"sea_shark","what":"ramp","dur":0.397,"from":15.897,"to":16.937},{"t":29.79,"on":"sea_shark","what":"ramp","dur":0.397,"from":16.937,"to":17.936},{"t":29.8,"on":"panel","what":"line","line":"shark.a"},{"t":30.19,"on":"sea_shark","what":"ramp","dur":0.397,"from":17.936,"to":18.812},{"t":30.59,"on":"sea_shark","what":"ramp","dur":0.397,"from":18.812,"to":19.497},{"t":30.98,"on":"sea_shark","what":"ramp","dur":0.397,"from":19.497,"to":20.061},{"t":31,"on":"sound","what":"cue","name":"heart","set":"sea","at":"shark","opt":{"gain":0.6},"note":"the shark comes out of the dark"},{"t":31.3,"on":"camera","what":"cam","set":"sea","view":"hunt","spin":-8},{"t":31.38,"on":"sea_shark","what":"ramp","dur":0.397,"from":20.061,"to":20.546},{"t":31.78,"on":"sea_shark","what":"ramp","dur":0.397,"from":20.546,"to":20.977},{"t":32.18,"on":"sea_shark","what":"ramp","dur":0.397,"from":20.977,"to":21.366},{"t":32.57,"on":"sea_shark","what":"ramp","dur":0.397,"from":21.366,"to":21.716},{"t":32.97,"on":"sea_shark","what":"ramp","dur":0.397,"from":21.716,"to":22.045},{"t":33.37,"on":"sea_shark","what":"ramp","dur":0.397,"from":22.045,"to":22.367},{"t":33.76,"on":"sea_shark","what":"ramp","dur":0.397,"from":22.367,"to":22.7},{"t":34.66,"on":"panel","what":"line","line":"shark.b"},{"t":34.66,"on":"sea_shark","what":"ramp","dur":0.404,"from":22.7,"to":23.191},{"t":35.07,"on":"sea_shark","what":"ramp","dur":0.404,"from":23.191,"to":23.664},{"t":35.36,"on":"camera","what":"cam","set":"sea","view":"hunt","spin":1},{"t":35.47,"on":"sea_shark","what":"ramp","dur":0.404,"from":23.664,"to":24.206},{"t":35.63,"on":"sea_foc","what":"ramp","dur":1.6,"from":1,"to":0},{"t":35.87,"on":"sea_shark","what":"ramp","dur":0.404,"from":24.206,"to":24.921},{"t":36.12,"on":"camera","what":"cam","set":"sea","view":"hunt","spin":1.6,"ease":"spin"},{"t":36.28,"on":"sea_shark","what":"ramp","dur":0.404,"from":24.921,"to":25.967},{"t":36.68,"on":"sea_shark","what":"ramp","dur":0.404,"from":25.967,"to":27.192},{"t":37.09,"on":"sea_shark","what":"ramp","dur":0.404,"from":27.192,"to":28.386},{"t":37.49,"on":"sea_shark","what":"ramp","dur":0.404,"from":28.386,"to":29.371},{"t":37.9,"on":"sea_shark","what":"ramp","dur":0.404,"from":29.371,"to":30.28},{"t":38.3,"on":"sea_shark","what":"ramp","dur":0.404,"from":30.28,"to":31.122},{"t":38.71,"on":"sea_shark","what":"ramp","dur":0.404,"from":31.122,"to":31.845},{"t":39.03,"on":"sea_rate","what":"ramp","dur":1.2,"from":1,"to":0.1},{"t":39.11,"on":"sea_shark","what":"ramp","dur":0.404,"from":31.845,"to":32.414},{"t":39.35,"on":"sound","what":"cue","name":"rush","set":"sea","at":"shark","opt":{"gain":0.4},"note":"time slows down"},{"t":39.51,"on":"sea_shark","what":"ramp","dur":0.404,"from":32.414,"to":32.866},{"t":39.92,"on":"sea_shark","what":"ramp","dur":0.404,"from":32.866,"to":33.036},{"t":40.32,"on":"sea_shark","what":"ramp","dur":0.404,"from":33.036,"to":33.112},{"t":40.32,"on":"camera","what":"cam","set":"sea","view":"meet","spin":0},{"t":40.73,"on":"sea_shark","what":"ramp","dur":0.404,"from":33.112,"to":33.17},{"t":41.13,"on":"sea_shark","what":"ramp","dur":0.404,"from":33.17,"to":33.217},{"t":41.54,"on":"sea_shark","what":"ramp","dur":0.404,"from":33.217,"to":33.258},{"t":41.94,"on":"sea_shark","what":"ramp","dur":0.404,"from":33.258,"to":33.301},{"t":42.34,"on":"sea_shark","what":"ramp","dur":0.404,"from":33.301,"to":33.35},{"t":43.25,"on":"panel","what":"line","line":"shark.c"},{"t":43.25,"on":"sea_show","what":"ramp","dur":0.4,"from":0,"to":1},{"t":43.25,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.35,"to":33.446},{"t":43.35,"on":"sea_warn","what":"jump","from":0,"to":1},{"t":43.35,"on":"sound","what":"cue","name":"flutter","set":"sea","at":"mid","opt":{"dur":3.5,"gain":0.7},"note":"the warning runs through the school"},{"t":43.64,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.446,"to":33.541},{"t":43.85,"on":"camera","what":"cam","set":"sea","view":"meet","spin":2.1,"ease":"spin"},{"t":44.04,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.541,"to":33.636},{"t":44.43,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.636,"to":33.73},{"t":44.83,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.73,"to":33.824},{"t":45.22,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.824,"to":33.919},{"t":45.62,"on":"sea_shark","what":"ramp","dur":0.395,"from":33.919,"to":34.014},{"t":46.01,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.014,"to":34.109},{"t":46.41,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.109,"to":34.205},{"t":46.8,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.205,"to":34.302},{"t":47.2,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.302,"to":34.4},{"t":47.59,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.4,"to":34.499},{"t":47.99,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.499,"to":34.6},{"t":48.38,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.6,"to":34.702},{"t":48.78,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.702,"to":34.807},{"t":48.85,"on":"camera","what":"cam","set":"sea","view":"race","spin":4},{"t":49.17,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.807,"to":34.912},{"t":49.57,"on":"sea_shark","what":"ramp","dur":0.395,"from":34.912,"to":35.019},{"t":49.96,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.019,"to":35.127},{"t":50.36,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.127,"to":35.236},{"t":50.75,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.236,"to":35.345},{"t":51.15,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.345,"to":35.454},{"t":51.54,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.454,"to":35.564},{"t":51.94,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.564,"to":35.674},{"t":52.33,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.674,"to":35.783},{"t":52.73,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.783,"to":35.892},{"t":53.12,"on":"sea_shark","what":"ramp","dur":0.395,"from":35.892,"to":36},{"t":53.42,"on":"sea_rate","what":"ramp","dur":1,"from":0.1,"to":0.14},{"t":53.42,"on":"camera","what":"cam","set":"sea","view":"race","spin":7.7,"ease":"spin"},{"t":54.02,"on":"panel","what":"line","line":"shark.d"},{"t":54.02,"on":"sea_shark","what":"ramp","dur":0.394,"from":36,"to":36.15},{"t":54.41,"on":"sea_shark","what":"ramp","dur":0.394,"from":36.15,"to":36.283},{"t":54.81,"on":"sea_shark","what":"ramp","dur":0.394,"from":36.283,"to":36.42},{"t":55.2,"on":"sea_shark","what":"ramp","dur":0.394,"from":36.42,"to":36.583},{"t":55.6,"on":"sea_shark","what":"ramp","dur":0.394,"from":36.583,"to":36.793},{"t":55.98,"on":"sea_show","what":"ramp","dur":1,"from":1,"to":0},{"t":55.99,"on":"sea_shark","what":"ramp","dur":0.394,"from":36.793,"to":37.194},{"t":56.02,"on":"camera","what":"cam","set":"sea","view":"far","spin":4},{"t":56.15,"on":"sea_rate","what":"ramp","dur":1,"from":0.14,"to":1},{"t":56.37,"on":"sea_foc","what":"ramp","dur":1,"from":0,"to":1},{"t":56.38,"on":"sea_shark","what":"ramp","dur":0.394,"from":37.194,"to":38.062},{"t":56.58,"on":"sound","what":"cue","name":"whoosh","set":"sea","at":"shark","opt":{"gain":0.5},"note":"time runs on"},{"t":56.78,"on":"sea_shark","what":"ramp","dur":0.394,"from":38.062,"to":39.008},{"t":57.17,"on":"sea_shark","what":"ramp","dur":0.394,"from":39.008,"to":40.061},{"t":57.57,"on":"sea_shark","what":"ramp","dur":0.394,"from":40.061,"to":41.205},{"t":57.96,"on":"sea_shark","what":"ramp","dur":0.394,"from":41.205,"to":42.422},{"t":58.35,"on":"sea_shark","what":"ramp","dur":0.394,"from":42.422,"to":43.694},{"t":58.47,"on":"camera","what":"cam","set":"sea","view":"out","spin":-2},{"t":58.75,"on":"sea_shark","what":"ramp","dur":0.394,"from":43.694,"to":45.031},{"t":59.14,"on":"sea_shark","what":"ramp","dur":0.394,"from":45.031,"to":46.437},{"t":59.54,"on":"sea_shark","what":"ramp","dur":0.394,"from":46.437,"to":47.899},{"t":59.9,"on":"panel","what":"line","line":"few.h"},{"t":59.93,"on":"sea_shark","what":"ramp","dur":0.394,"from":47.899,"to":49.406},{"t":60.32,"on":"sea_shark","what":"ramp","dur":0.394,"from":49.406,"to":50.944},{"t":60.49,"on":"sea_foc","what":"ramp","dur":1.2,"from":1,"to":0},{"t":60.72,"on":"sea_shark","what":"ramp","dur":0.394,"from":50.944,"to":52.503},{"t":61,"on":"panel","what":"line","line":"few.a"},{"t":61.11,"on":"sea_shark","what":"ramp","dur":0.394,"from":52.503,"to":54.069},{"t":61.51,"on":"sea_shark","what":"ramp","dur":0.394,"from":54.069,"to":55.63},{"t":61.9,"on":"sea_shark","what":"ramp","dur":0.394,"from":55.63,"to":57.175},{"t":61.9,"on":"camera","what":"cam","set":"sea","view":"out","spin":1.1,"ease":"spin"},{"t":62,"on":"sea_links","what":"ramp","dur":2.4,"from":0,"to":1},{"t":62.29,"on":"sea_shark","what":"ramp","dur":0.394,"from":57.175,"to":58.69},{"t":65.58,"on":"sea_k","what":"jump","from":7,"to":1},{"t":65.69,"on":"labels","what":"label","set":"sea","at":"mid","html":"<b>{lbl.k1}</b>","dur":4.145},{"t":66.9,"on":"camera","what":"cam","set":"sea","view":"default","spin":-4},{"t":67.22,"on":"panel","what":"line","line":"few.b"},{"t":68.68,"on":"camera","what":"cam","set":"sea","view":"default","spin":-2.4,"ease":"spin"},{"t":69.88,"on":"sea_show","what":"ramp","dur":0.5,"from":0,"to":1},{"t":70.01,"on":"sea_rate","what":"ramp","dur":0.7,"from":1,"to":0.07},{"t":70.67,"on":"sea_warn","what":"jump","from":1,"to":2},{"t":70.67,"on":"sound","what":"cue","name":"thud","set":"sea","at":"told","opt":{"gain":0.5},"note":"the warning gets stuck"},{"t":72.08,"on":"camera","what":"cam","set":"sea","view":"edge","spin":-4},{"t":72.13,"on":"labels","what":"label","set":"sea","at":"told","html":"<b>{lbl.told}</b>","dur":2.325},{"t":74.36,"on":"panel","what":"line","line":"few.c"},{"t":74.36,"on":"sea_rate","what":"ramp","dur":0.7,"from":0.07,"to":1},{"t":74.46,"on":"sea_k","what":"jump","from":1,"to":7},{"t":74.66,"on":"camera","what":"cam","set":"sea","view":"edge","spin":-1.7,"ease":"spin"},{"t":76.86,"on":"sea_rate","what":"ramp","dur":0.5,"from":1,"to":0.18},{"t":77.25,"on":"sea_warn","what":"jump","from":2,"to":3},{"t":77.25,"on":"sound","what":"cue","name":"flutter","set":"sea","at":"mid","opt":{"dur":2.5,"gain":0.6},"note":"it runs again"},{"t":78.26,"on":"camera","what":"cam","set":"sea","view":"front","spin":4},{"t":79.67,"on":"panel","what":"line","line":"few.d"},{"t":79.72,"on":"sea_rate","what":"ramp","dur":0.6,"from":0.18,"to":1},{"t":79.77,"on":"camera","what":"cam","set":"sea","view":"front","spin":5.4,"ease":"spin"},{"t":79.87,"on":"sea_links","what":"ramp","dur":1.6,"from":1,"to":0},{"t":81.55,"on":"sea_rate","what":"ramp","dur":0.3,"from":1,"to":0.3},{"t":81.68,"on":"sea_warn","what":"jump","from":3,"to":4},{"t":81.68,"on":"sound","what":"cue","name":"flutter","set":"sea","at":"mid","opt":{"dur":2,"gain":0.4},"note":"once more, seen from below"},{"t":83.35,"on":"sea_dim","what":"ramp","dur":1.498,"from":1,"to":0.1},{"t":83.6,"on":"sea_show","what":"ramp","dur":1,"from":1,"to":0},{"t":85.58,"on":"sea","what":"hide","dur":0.8},{"t":85.77,"on":"camera","what":"cam","set":"sea","view":"under","spin":24},{"t":86.3,"on":"panel","what":"line","line":"world.h"},{"t":86.45,"on":"camera","what":"cam","set":"sea","view":"under","spin":24.7,"ease":"spin"},{"t":86.48,"on":"camera","what":"cam","set":"world","view":"school","spin":6},{"t":86.5,"on":"world","what":"show","dur":1.4},{"t":87.3,"on":"world_in","what":"ramp","dur":6.479,"from":0,"to":1},{"t":87.5,"on":"sound","what":"cue","name":"whoosh","set":"world","at":"top","opt":{"gain":0.7},"note":"the lights rise out of the sea"},{"t":87.8,"on":"panel","what":"line","line":"world.a"},{"t":89.65,"on":"world_earth","what":"ramp","dur":3,"from":0,"to":1},{"t":89.96,"on":"camera","what":"cam","set":"world","view":"school","spin":8.8,"ease":"spin"},{"t":94.48,"on":"panel","what":"line","line":"world.b"},{"t":94.58,"on":"world_routes","what":"ramp","dur":5.471,"from":0,"to":1},{"t":94.63,"on":"camera","what":"cam","set":"world","view":"default","spin":-6},{"t":94.78,"on":"sound","what":"cue","name":"patter","set":"world","at":"top","opt":{"dur":3,"gain":0.5},"note":"route after route"},{"t":102.49,"on":"camera","what":"cam","set":"world","view":"default","spin":10},{"t":102.79,"on":"panel","what":"line","line":"world.c"},{"t":105.61,"on":"world_mark","what":"ramp","dur":0.6,"from":0,"to":1},{"t":106.29,"on":"world_out","what":"ramp","dur":1.2,"from":0,"to":1},{"t":106.29,"on":"world_day","what":"ramp","dur":2.641,"from":-1,"to":2},{"t":106.51,"on":"labels","what":"label","set":"world","at":"vie","html":"<b>{lbl.vie}</b>","dur":4.415},{"t":106.51,"on":"sound","what":"cue","name":"thud","set":"world","at":"vie","opt":{"gain":0.6},"note":"it starts"},{"t":107.49,"on":"camera","what":"cam","set":"world","view":"europe","spin":2},{"t":108.93,"on":"panel","what":"line","line":"world.d"},{"t":108.98,"on":"world_day","what":"ramp","dur":1.6,"from":2,"to":10},{"t":109.03,"on":"camera","what":"cam","set":"world","view":"europe","spin":2.8,"ease":"spin"},{"t":109.13,"on":"sound","what":"cue","name":"rise","set":"world","at":"top","opt":{"dur":4,"gain":0.6},"note":"it runs round the world"},{"t":110.63,"on":"world_day","what":"ramp","dur":1.8,"from":10,"to":20},{"t":112.43,"on":"camera","what":"cam","set":"world","view":"default","spin":6},{"t":112.53,"on":"world_day","what":"ramp","dur":3.434,"from":20,"to":34},{"t":117.3,"on":"panel","what":"line","line":"near.h"},{"t":118,"on":"camera","what":"cam","set":"world","view":"default","spin":23.8,"ease":"spin"},{"t":118.4,"on":"panel","what":"line","line":"near.a"},{"t":120.82,"on":"world_mark","what":"ramp","dur":0.6,"from":1,"to":2},{"t":121.48,"on":"labels","what":"label","set":"world","at":"iad","html":"<b>{lbl.iad}</b>","dur":7.918},{"t":122,"on":"camera","what":"cam","set":"world","view":"atlantic","spin":46},{"t":124.56,"on":"world_mark","what":"ramp","dur":0.6,"from":2,"to":3},{"t":125.22,"on":"labels","what":"label","set":"world","at":"bts","html":"<b>{lbl.bts}</b>","dur":4.579},{"t":129.7,"on":"world_out","what":"ramp","dur":1.2,"from":1,"to":0},{"t":129.9,"on":"panel","what":"line","line":"near.b"},{"t":130,"on":"camera","what":"cam","set":"world","view":"atlantic","spin":50,"ease":"spin"},{"t":130.6,"on":"world_days","what":"ramp","dur":5.578,"from":0,"to":1},{"t":130.7,"on":"sound","what":"cue","name":"whoosh","set":"world","at":"top","opt":{"gain":0.6},"note":"the airports leave the map"},{"t":131.2,"on":"world_day","what":"jump","from":34,"to":-1},{"t":132.6,"on":"world_mark","what":"ramp","dur":0.8,"from":3,"to":1},{"t":134.85,"on":"world_ring","what":"ramp","dur":1.6,"from":0,"to":1},{"t":135.5,"on":"camera","what":"cam","set":"world","view":"days","spin":-10},{"t":136.02,"on":"labels","what":"label","set":"world","at":"d10","html":"<b>{lbl.d10}</b>","dur":4.879},{"t":136.92,"on":"labels","what":"label","set":"world","at":"d20","html":"<b>{lbl.d20}</b>","dur":3.979},{"t":137.81,"on":"labels","what":"label","set":"world","at":"d30","html":"<b>{lbl.d30}</b>","dur":3.08},{"t":139.39,"on":"panel","what":"line","line":"near.c"},{"t":139.44,"on":"world_out","what":"ramp","dur":0.6,"from":0,"to":1},{"t":139.49,"on":"camera","what":"cam","set":"world","view":"days","spin":-3.6,"ease":"spin"},{"t":139.69,"on":"world_day","what":"ramp","dur":5.288,"from":-1,"to":18},{"t":139.79,"on":"sound","what":"cue","name":"grow","set":"world","at":"top","opt":{"dur":5.088181818181818,"gain":0.6},"note":"the ball grows"},{"t":144.58,"on":"camera","what":"cam","set":"world","view":"days","spin":10},{"t":144.88,"on":"world_day","what":"ramp","dur":6.961,"from":18,"to":24},{"t":144.98,"on":"panel","what":"line","line":"near.d"},{"t":147.27,"on":"world_warn","what":"ramp","dur":1.4,"from":0,"to":1},{"t":147.53,"on":"sound","what":"cue","name":"ping","set":"world","at":"top","opt":{"gain":0.6},"note":"the warning runs ahead"},{"t":151.08,"on":"camera","what":"cam","set":"world","view":"inside","spin":4},{"t":152.58,"on":"world","what":"hide","dur":0.8},{"t":153.45,"on":"camera","what":"cam","set":"world","view":"inside","spin":8.3,"ease":"spin"},{"t":153.48,"on":"camera","what":"cam","set":"skin","view":"over","spin":16},{"t":153.5,"on":"panel","what":"line","line":"skin.h"},{"t":153.5,"on":"skin","what":"show","dur":1.4},{"t":154.2,"on":"skin_in","what":"ramp","dur":5.234,"from":0,"to":1},{"t":154.4,"on":"sound","what":"cue","name":"whoosh","set":"skin","at":"mid","opt":{"gain":0.6},"note":"the lights settle on the cells"},{"t":154.8,"on":"panel","what":"line","line":"skin.a"},{"t":156.98,"on":"camera","what":"cam","set":"skin","view":"over","spin":18.5,"ease":"spin"},{"t":162.32,"on":"camera","what":"cam","set":"skin","view":"default","spin":2},{"t":162.57,"on":"panel","what":"line","line":"skin.b"},{"t":162.67,"on":"skin_cut","what":"ramp","dur":0.75,"from":0,"to":1},{"t":162.69,"on":"sound","what":"cue","name":"rush","set":"skin","at":"mid","opt":{"gain":0.9},"note":"a scratch"},{"t":163.37,"on":"camera","what":"cam","set":"skin","view":"default","spin":6},{"t":165.09,"on":"skin_h","what":"ramp","dur":10.197,"from":0,"to":5.2},{"t":165.29,"on":"panel","what":"line","line":"skin.c"},{"t":165.49,"on":"camera","what":"cam","set":"skin","view":"default","spin":7.3,"ease":"spin"},{"t":165.89,"on":"sound","what":"cue","name":"pulse","set":"skin","at":"edge","opt":{"gain":0.6},"note":"the first wave"},{"t":169.79,"on":"sound","what":"cue","name":"pulse","set":"skin","at":"edge","opt":{"gain":0.5},"note":"the second wave"},{"t":170.49,"on":"camera","what":"cam","set":"skin","view":"edge","spin":-36},{"t":175.79,"on":"panel","what":"line","line":"skin.d"},{"t":175.79,"on":"skin_h","what":"ramp","dur":5.47,"from":5.2,"to":8.4},{"t":175.89,"on":"camera","what":"cam","set":"skin","view":"edge","spin":-32.2,"ease":"spin"},{"t":181.13,"on":"sound","what":"cue","name":"lock","set":"skin","at":"mid","opt":{"gain":0.6},"note":"closed"},{"t":181.39,"on":"camera","what":"cam","set":"skin","view":"over","spin":20},{"t":182.78,"on":"skin","what":"hide","dur":0.8},{"t":183.65,"on":"camera","what":"cam","set":"skin","view":"over","spin":21.8,"ease":"spin"},{"t":183.68,"on":"camera","what":"cam","set":"relay","view":"default","spin":6},{"t":183.7,"on":"relay","what":"show","dur":1.4},{"t":183.8,"on":"panel","what":"line","line":"relay.h"},{"t":185,"on":"panel","what":"line","line":"relay.a"},{"t":185.4,"on":"camera","what":"cam","set":"relay","view":"default","spin":7,"ease":"spin"},{"t":190.98,"on":"labels","what":"label","set":"relay","at":"out","html":"<b>{lbl.out}</b>","dur":3.363},{"t":191.9,"on":"camera","what":"cam","set":"relay","view":"all","spin":2},{"t":192.18,"on":"labels","what":"label","set":"relay","at":"in","html":"<b>{lbl.in}</b>","dur":2.367},{"t":193.84,"on":"camera","what":"cam","set":"relay","view":"all","spin":3,"ease":"spin"},{"t":194.04,"on":"panel","what":"line","line":"relay.b"},{"t":194.44,"on":"relay_go","what":"ramp","dur":3.702,"from":0,"to":1},{"t":194.84,"on":"labels","what":"label","set":"relay","at":"egf","html":"<b>{lbl.egf}</b>","dur":2.997},{"t":195.45,"on":"sound","what":"cue","name":"grab","set":"relay","at":"egf","opt":{"gain":0.6},"note":"it takes hold"},{"t":198.04,"on":"camera","what":"cam","set":"relay","view":"rec","spin":2},{"t":198.1,"on":"relay_go","what":"ramp","dur":4.055,"from":1,"to":2.1},{"t":199.86,"on":"camera","what":"cam","set":"relay","view":"rec","spin":2.9,"ease":"spin"},{"t":200.39,"on":"sound","what":"cue","name":"join","set":"relay","at":"kin","opt":{"gain":0.6},"note":"the two wake one another"},{"t":203.26,"on":"camera","what":"cam","set":"relay","view":"kin","spin":-4},{"t":203.36,"on":"panel","what":"line","line":"relay.c"},{"t":203.36,"on":"relay_go","what":"ramp","dur":3.059,"from":2.1,"to":3},{"t":204.8,"on":"labels","what":"label","set":"relay","at":"sos","html":"<b>{lbl.sos}</b>","dur":3.239},{"t":206.42,"on":"labels","what":"label","set":"relay","at":"ras","html":"<b>{lbl.ras}</b>","dur":5.938},{"t":206.6,"on":"relay_go","what":"ramp","dur":4.859,"from":3,"to":4},{"t":207.66,"on":"camera","what":"cam","set":"relay","view":"ras","spin":-2},{"t":210.56,"on":"sound","what":"cue","name":"snap","set":"relay","at":"ras","opt":{"gain":0.7},"note":"RAS closes its arms: on"},{"t":212.76,"on":"relay_go","what":"ramp","dur":2.345,"from":4,"to":5},{"t":212.86,"on":"panel","what":"line","line":"relay.d"},{"t":212.86,"on":"camera","what":"cam","set":"relay","view":"ras","spin":0.1,"ease":"spin"},{"t":213.46,"on":"labels","what":"label","set":"relay","at":"raf","html":"<b>{lbl.raf}</b>","dur":3.126},{"t":213.64,"on":"sound","what":"cue","name":"step","set":"relay","at":"raf","opt":{"gain":0.6,"pitch":1},"note":"RAF wakes"},{"t":214.26,"on":"labels","what":"label","set":"relay","at":"mek","html":"<b>{lbl.mek}</b>","dur":3.517},{"t":214.5,"on":"relay_go","what":"ramp","dur":2.345,"from":5,"to":6.05},{"t":214.73,"on":"sound","what":"cue","name":"step","set":"relay","at":"mek","opt":{"gain":0.6,"pitch":1.12},"note":"MEK wakes"},{"t":215.51,"on":"labels","what":"label","set":"relay","at":"erk","html":"<b>{lbl.erk}</b>","dur":3.439},{"t":215.83,"on":"sound","what":"cue","name":"step","set":"relay","at":"erk","opt":{"gain":0.6,"pitch":1.24},"note":"ERK wakes"},{"t":215.86,"on":"camera","what":"cam","set":"relay","view":"raf","spin":-2},{"t":217.7,"on":"relay_go","what":"ramp","dur":3.126,"from":6.05,"to":7},{"t":218.01,"on":"sound","what":"cue","name":"whoosh","set":"relay","at":"erk","opt":{"gain":0.6},"note":"ERK is off"},{"t":219.14,"on":"camera","what":"cam","set":"relay","view":"erk","spin":-2},{"t":221.17,"on":"panel","what":"line","line":"relay.e"},{"t":221.17,"on":"camera","what":"cam","set":"relay","view":"erk","spin":-1.2,"ease":"spin"},{"t":223,"on":"labels","what":"label","set":"relay","at":"ras","html":"<b>{lbl.ras}</b>","dur":3.562},{"t":223.21,"on":"relay_go","what":"ramp","dur":2.951,"from":7,"to":8},{"t":223.82,"on":"sound","what":"cue","name":"leave","set":"relay","at":"ras","opt":{"gain":0.6},"note":"RAS lets go"},{"t":224.57,"on":"camera","what":"cam","set":"relay","view":"ras","spin":-4},{"t":228,"on":"panel","what":"line","line":"stuck.h"},{"t":228.7,"on":"relay_go","what":"ramp","dur":1.9,"from":8,"to":6.9},{"t":228.7,"on":"camera","what":"cam","set":"relay","view":"ras","spin":-2.3,"ease":"spin"},{"t":229.1,"on":"panel","what":"line","line":"stuck.a"},{"t":231.64,"on":"relay_stuck","what":"ramp","dur":1.2,"from":0,"to":1},{"t":232.1,"on":"camera","what":"cam","set":"relay","view":"close","spin":0},{"t":232.28,"on":"labels","what":"label","set":"relay","at":"let","html":"<b>{lbl.letter}</b>","dur":3.98},{"t":232.28,"on":"sound","what":"cue","name":"thud","set":"relay","at":"g12","opt":{"gain":0.6},"note":"one wrong letter"},{"t":233.04,"on":"relay_go","what":"ramp","dur":1.6,"from":6.9,"to":8},{"t":233.3,"on":"relay_run","what":"ramp","dur":1,"from":0,"to":1},{"t":233.3,"on":"camera","what":"cam","set":"relay","view":"close","spin":0.5,"ease":"spin"},{"t":234.06,"on":"relay","what":"hide","dur":0.8},{"t":234.88,"on":"skin_h","what":"jump","from":8.4,"to":0},{"t":234.88,"on":"skin_cut","what":"jump","from":1,"to":0},{"t":234.88,"on":"skin_stuck","what":"jump","from":0,"to":1},{"t":234.91,"on":"camera","what":"cam","set":"relay","view":"alarm","spin":0},{"t":234.93,"on":"camera","what":"cam","set":"relay","view":"alarm","spin":0},{"t":234.96,"on":"camera","what":"cam","set":"skin","view":"stuck","spin":-4},{"t":234.98,"on":"skin","what":"show","dur":1.4},{"t":236.28,"on":"panel","what":"line","line":"stuck.b"},{"t":236.48,"on":"labels","what":"label","set":"skin","at":"stuck","html":"<b>{lbl.stuck}</b>","dur":2.8},{"t":236.68,"on":"skin_mound","what":"ramp","dur":8.497,"from":0,"to":1},{"t":238.28,"on":"sound","what":"cue","name":"pulse","set":"skin","at":"stuck","opt":{"gain":0.5},"note":"divide"},{"t":239.53,"on":"sound","what":"cue","name":"pulse","set":"skin","at":"stuck","opt":{"gain":0.55},"note":"divide"},{"t":240.68,"on":"sound","what":"cue","name":"pulse","set":"skin","at":"stuck","opt":{"gain":0.6},"note":"divide"},{"t":241.68,"on":"camera","what":"cam","set":"skin","view":"stuck","spin":1.4,"ease":"spin"},{"t":241.78,"on":"panel","what":"line","line":"stuck.c"},{"t":244.83,"on":"skin","what":"hide","dur":0.8},{"t":245.65,"on":"relay_go","what":"jump","from":8,"to":5},{"t":245.68,"on":"camera","what":"cam","set":"skin","view":"stuck","spin":10},{"t":245.7,"on":"camera","what":"cam","set":"skin","view":"stuck","spin":10},{"t":245.73,"on":"camera","what":"cam","set":"relay","view":"close","spin":4},{"t":245.75,"on":"relay","what":"show","dur":1.4},{"t":247.05,"on":"panel","what":"line","line":"stuck.d"},{"t":249.53,"on":"relay_drug","what":"ramp","dur":6.987,"from":0,"to":1},{"t":250.88,"on":"labels","what":"label","set":"relay","at":"drug","html":"<b>{lbl.drug}</b>","dur":4.508},{"t":253.81,"on":"relay_run","what":"ramp","dur":1,"from":1,"to":0},{"t":253.81,"on":"sound","what":"cue","name":"lock","set":"relay","at":"g12","opt":{"gain":0.7},"note":"it fits"},{"t":254.03,"on":"relay_stuck","what":"ramp","dur":2,"from":1,"to":0.25},{"t":256.74,"on":"labels","what":"label","set":"relay","at":"ras","html":"<b>{lbl.off}</b>","dur":2.378},{"t":259.78,"on":"relay","what":"hide","dur":0.8},{"t":260.65,"on":"camera","what":"cam","set":"relay","view":"close","spin":10,"ease":"spin"},{"t":260.68,"on":"camera","what":"cam","set":"you","view":"over","spin":4},{"t":260.7,"on":"panel","what":"line","line":"end.h"},{"t":260.7,"on":"you","what":"show","dur":1.4},{"t":261.4,"on":"you_in","what":"ramp","dur":3.718,"from":0,"to":1},{"t":261.7,"on":"sound","what":"cue","name":"whoosh","set":"you","at":"mid","opt":{"gain":0.5},"note":"the lights come down into the hands"},{"t":262,"on":"panel","what":"line","line":"end.a"},{"t":263.68,"on":"camera","what":"cam","set":"you","view":"over","spin":5.8,"ease":"spin"},{"t":266.68,"on":"labels","what":"label","set":"you","at":"you","html":"<b>{lbl.you}</b>","dur":2.719},{"t":268.5,"on":"panel","what":"line","line":"end.b"},{"t":269.68,"on":"camera","what":"cam","set":"you","view":"near","spin":2},{"t":271.2,"on":"camera","what":"cam","set":"you","view":"near","spin":2.9,"ease":"spin"},{"t":272.46,"on":"you_red","what":"ramp","dur":12,"from":0,"to":12},{"t":272.64,"on":"sound","what":"cue","name":"flutter","set":"you","at":"rumour","opt":{"dur":2,"gain":0.4},"note":"whispers"},{"t":273,"on":"labels","what":"label","set":"you","at":"rumour","html":"<b>{lbl.rumour}</b>","dur":2.519},{"t":275.2,"on":"camera","what":"cam","set":"you","view":"rumour","spin":4},{"t":279.29,"on":"camera","what":"cam","set":"you","view":"rumour","spin":6.9,"ease":"spin"},{"t":279.49,"on":"panel","what":"line","line":"end.c"},{"t":281,"on":"you_t","what":"ramp","dur":30,"from":0,"to":30},{"t":281,"on":"sound","what":"cue","name":"spark","set":"you","at":"you","opt":{"gain":0.8},"note":"you light your candle"},{"t":283.09,"on":"camera","what":"cam","set":"you","view":"you","spin":0},{"t":284.76,"on":"panel","what":"line","line":"end.d"},{"t":284.96,"on":"camera","what":"cam","set":"you","view":"you","spin":0.6,"ease":"spin"},{"t":285.06,"on":"sound","what":"cue","name":"patter","set":"you","at":"mid","opt":{"dur":3.5,"gain":0.4},"note":"from hand to hand"},{"t":289.56,"on":"camera","what":"cam","set":"you","view":"near","spin":8},{"t":290.31,"on":"panel","what":"line","line":"end.e"},{"t":290.41,"on":"camera","what":"cam","set":"you","view":"near","spin":8.8,"ease":"spin"},{"t":294.4,"on":"panel","what":"line","line":"end.go"},{"t":294.95,"on":"camera","what":"cam","set":"you","view":"default","spin":24},{"t":297.9,"on":"panel","what":"line","line":"end.credits"},{"t":303.75,"on":"camera","what":"cam","set":"you","view":"over","spin":34}],"fp":"85afdf16","narration":{"sync":[[0,0],[303.8,303.8]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en","de"],"strings":{"ch.title":{"en":"The school","de":"Der Schwarm"},"title.h":{"en":"Faster than the shark","de":"Schneller als der Hai"},"title.a":{"en":"The sea off South Africa. <b>{0} sardines</b>, one school.","de":"Das Meer vor Südafrika. <b>{0} Sardinen</b>, ein Schwarm."},"title.a.say":{"en":"This is the sea off South Africa. And these are sardines. Three thousand, two hundred and fourteen of them. Keep that number in mind, it comes back.","de":"Das ist das Meer vor Südafrika. Und das sind Sardinen. Dreitausendzweihundertvierzehn Stück. Merk dir die Zahl, sie kommt wieder."},"title.b":{"en":"They turn as if they were one animal. But nobody leads them, and there is no plan.","de":"Sie drehen sich, als wären sie ein einziges Tier. Aber niemand führt sie, und einen Plan gibt es nicht."},"title.b.say":{"en":"They turn together, as if they were one big animal. But nobody leads them. There is no boss, and there is no plan.","de":"Sie drehen sich zusammen, als wären sie ein einziges großes Tier. Aber niemand führt sie an. Es gibt keinen Chef, und es gibt keinen Plan."},"title.c":{"en":"Each fish watches only the <b>few nearest to it</b>, and swims the way they swim.","de":"Jeder Fisch achtet nur auf die <b>paar nächsten</b> neben sich und schwimmt, wie sie schwimmen."},"title.c.say":{"en":"Each fish does just one thing. It watches the few fish right next to it, and swims the way they swim. That is all. And it is enough.","de":"Jeder Fisch macht nur eines. Er achtet auf die paar Fische direkt neben sich, und schwimmt so, wie sie schwimmen. Das ist alles. Und es reicht."},"ch.shark":{"en":"The shark","de":"Der Hai"},"shark.h":{"en":"A message on the run","de":"Eine Nachricht läuft los"},"shark.a":{"en":"A <b>copper shark</b>. It hunts the sardines, and it is much faster than they are.","de":"Ein <b>Bronzehai</b>. Er jagt die Sardinen, und er ist viel schneller als sie."},"shark.a.say":{"en":"Then a shark comes. It is hungry. And it is much faster than a sardine.","de":"Dann kommt ein Hai. Er hat Hunger. Und er ist viel schneller als eine Sardine."},"shark.b":{"en":"The first fish sees it and darts away. Its neighbour sees <i>that</i>, and darts away too.","de":"Der erste Fisch sieht ihn und zuckt weg. Sein Nachbar sieht <i>das</i> und zuckt auch weg."},"shark.b.say":{"en":"The first fish sees it, and darts away. The fish next to it sees that, and darts away too. We slow the sea down now, so that you can watch.","de":"Der erste Fisch sieht ihn, und zuckt weg. Der Fisch daneben sieht das, und zuckt auch weg. Wir machen das Meer jetzt ganz langsam, damit du zusehen kannst."},"shark.c":{"en":"The warning runs at about <b>7.5 metres a second</b> (measured in schools of anchovies). A mako shark was clocked at 5, a white shark at 6.7.","de":"Die Warnung läuft mit etwa <b>7,5 Metern in der Sekunde</b> (gemessen in Schwärmen von Sardellen). Bei einem Makohai wurden 5 gemessen, bei einem Weißen Hai 6,7."},"shark.c.say":{"en":"There! A warning runs through the whole school. In real schools, researchers have measured seven metres a second. And the sharks that somebody has timed? They were slower.","de":"Da! Eine Warnung läuft durch den ganzen Schwarm. In echten Schwärmen haben Forschende sieben Meter in der Sekunde gemessen. Und die Haie, bei denen jemand mitgestoppt hat? Die waren langsamer."},"shark.d":{"en":"On the far side they turn away from a shark they have <b>never seen</b>.","de":"Auf der anderen Seite weichen sie einem Hai aus, den sie <b>nie gesehen</b> haben."},"shark.d.say":{"en":"And on the far side, they turn away from a shark that they have never even seen.","de":"Und auf der anderen Seite weichen sie einem Hai aus, den sie nicht einmal gesehen haben."},"ch.few":{"en":"How many neighbours?","de":"Wie viele Nachbarn?"},"few.h":{"en":"How many neighbours does it take?","de":"Wie viele Nachbarn braucht es?"},"few.a":{"en":"A test: from now on, everyone watches <b>only one</b> other fish.","de":"Ein Versuch: Ab jetzt achtet jeder <b>nur auf einen</b> anderen."},"few.a.say":{"en":"How many neighbours does a fish need? Let's try it. From now on, everyone watches only one other fish.","de":"Wie viele Nachbarn braucht ein Fisch? Probieren wir es aus. Ab jetzt achtet jeder nur noch auf einen einzigen."},"few.b":{"en":"The school frays. The warning reaches a handful of fish, and there it is <b>stuck</b>.","de":"Der Schwarm franst aus. Die Warnung erreicht eine Handvoll Fische, und dort <b>bleibt sie stecken</b>."},"few.b.say":{"en":"The school begins to fray. And look what happens to the warning now. A handful of fish get it, and then it is stuck.","de":"Der Schwarm franst aus. Und schau, was jetzt mit der Warnung passiert. Eine Handvoll Fische bekommt sie, und dann bleibt sie stecken."},"few.c":{"en":"Seven again, about as many as starlings watch in a real flock. The warning reaches <b>everyone</b>.","de":"Wieder sieben, etwa so viele wie bei Staren in einem echten Schwarm. Die Warnung erreicht <b>alle</b>."},"few.c.say":{"en":"So, seven again. The school closes up. And the warning gets through to everyone.","de":"Also, wieder sieben. Der Schwarm schließt sich. Und die Warnung kommt bei allen an."},"few.d":{"en":"No fish knows the whole school. But the whole school <b>knows</b>.","de":"Kein Fisch kennt den ganzen Schwarm. Aber der ganze Schwarm <b>weiß Bescheid</b>."},"few.d.say":{"en":"No fish knows the whole school. And still, the whole school knows.","de":"Kein Fisch kennt den ganzen Schwarm. Und trotzdem weiß der ganze Schwarm Bescheid."},"ch.world":{"en":"The world","de":"Die Welt"},"world.h":{"en":"The same net, in the sky","de":"Dasselbe Netz, am Himmel"},"world.a":{"en":"<b>{0} airports</b> of the world’s air traffic (OpenFlights, 2014).","de":"<b>{0} Flughäfen</b> des weltweiten Flugverkehrs (OpenFlights, 2014)."},"world.a.say":{"en":"Three thousand, two hundred and fourteen. There is another net with exactly that many points. These are airports.","de":"Dreitausendzweihundertvierzehn. Es gibt noch ein Netz mit genau so vielen Punkten. Das hier sind Flughäfen."},"world.b":{"en":"<b>{0} routes</b>. Each airport knows only its own neighbours: the places you can fly to from there.","de":"<b>{0} Strecken</b>. Jeder Flughafen kennt nur seine eigenen Nachbarn: die Orte, zu denen man von dort fliegen kann."},"world.b.say":{"en":"Nearly nineteen thousand routes join them. And again, each one knows only its own neighbours. The places you can fly to from there.","de":"Fast neunzehntausend Strecken verbinden sie. Und wieder kennt jeder nur seine eigenen Nachbarn. Die Orte, zu denen man von dort fliegen kann."},"world.c":{"en":"An illness can run through it too. This one is made up: a simple model, not a forecast.","de":"Auch eine Krankheit kann hindurchlaufen. Diese ist ausgedacht: ein einfaches Modell, keine Vorhersage."},"world.c.say":{"en":"What else can run through a net like this? An illness. We have made one up. And it starts in Vienna.","de":"Was kann durch so ein Netz noch laufen? Eine Krankheit. Wir haben uns eine ausgedacht. Und sie beginnt in Wien."},"world.d":{"en":"After 10 days it is at {0} airports, after 20 at {1}, after 30 at {2}. This time, what is passed on is <b>the shark</b>.","de":"Nach 10 Tagen ist sie an {0} Flughäfen, nach 20 an {1}, nach 30 an {2}. Diesmal wird <b>der Hai</b> weitergegeben."},"world.d.say":{"en":"Ten days. Twenty days. Thirty. This time, it isn't the warning that is passed on. It is the shark.","de":"Zehn Tage. Zwanzig Tage. Dreißig. Diesmal wird nicht die Warnung weitergegeben. Sondern der Hai."},"ch.near":{"en":"Near is not near","de":"Nah ist nicht nah"},"near.h":{"en":"Near is not always near","de":"Nah ist nicht immer nah"},"near.a":{"en":"Washington, {0} km away: day {1}. Bratislava, {2} km away: day {3}.","de":"Washington, {0} km weit weg: Tag {1}. Bratislava, {2} km weit weg: Tag {3}."},"near.a.say":{"en":"On the map, it looks like chaos. Washington is seven thousand kilometres away, and it is reached on day six. Bratislava is right next to Vienna, and has to wait until day fifteen.","de":"Auf der Karte sieht das nach Chaos aus. Washington ist siebentausend Kilometer weit weg, und dort ist sie am sechsten Tag. Bratislava liegt gleich neben Wien, und wartet bis zum fünfzehnten."},"near.b":{"en":"So we leave the map. Each airport moves as far from the middle as the illness takes to get there, in <b>days</b>.","de":"Also weg mit der Karte. Jeder Flughafen rückt so weit von der Mitte weg, wie die Krankheit bis dorthin braucht, in <b>Tagen</b>."},"near.b.say":{"en":"So, let's forget the map. We move every airport as far from the middle as the illness takes to get there. Ten days. Twenty. Thirty.","de":"Also vergessen wir die Karte. Wir stellen jeden Flughafen so weit weg von der Mitte, wie die Krankheit bis dorthin braucht. Zehn Tage. Zwanzig. Dreißig."},"near.c":{"en":"The chaos becomes a <b>ball that grows</b>. (An idea of Dirk Brockmann and Dirk Helbing, 2013.)","de":"Aus dem Chaos wird eine <b>Kugel, die wächst</b>. (Eine Idee von Dirk Brockmann und Dirk Helbing, 2013.)"},"near.c.say":{"en":"And now, once more from the start. The chaos is gone. It is simply a ball that grows.","de":"Und jetzt noch einmal von vorn. Das Chaos ist weg. Es ist einfach eine Kugel, die wächst."},"near.d":{"en":"You can see who is next. And a <b>warning</b> travels faster than any plane.","de":"Man sieht, wer als Nächstes dran ist. Und eine <b>Warnung</b> ist schneller als jedes Flugzeug."},"near.d.say":{"en":"So you can see who is next. And a warning is faster than any plane. One phone call is enough.","de":"So sieht man, wer als Nächstes dran ist. Und eine Warnung ist schneller als jedes Flugzeug. Ein Anruf genügt."},"ch.skin":{"en":"A scratch","de":"Ein Kratzer"},"skin.h":{"en":"The same net, in your skin","de":"Dasselbe Netz, in deiner Haut"},"skin.a":{"en":"<b>{0} cells</b> of skin, side by side: a patch about as big as the head of a pin.","de":"<b>{0} Hautzellen</b> nebeneinander: ein Fleckchen, etwa so groß wie ein Stecknadelkopf."},"skin.a.say":{"en":"And once more, the same number. Three thousand, two hundred and fourteen cells of skin. A patch no bigger than the head of a pin.","de":"Und noch einmal dieselbe Zahl. Dreitausendzweihundertvierzehn Zellen Haut. Ein Fleckchen, nicht größer als ein Stecknadelkopf."},"skin.b":{"en":"A scratch.","de":"Ein Kratzer."},"skin.b.say":{"en":"And then, a scratch.","de":"Und dann, ein Kratzer."},"skin.c":{"en":"The message runs from cell to cell, wave after wave, about <b>a tenth of a millimetre an hour</b> (measured in the skin of mice).","de":"Die Nachricht läuft von Zelle zu Zelle, Welle um Welle, etwa <b>ein Zehntelmillimeter in der Stunde</b> (gemessen in der Haut von Mäusen)."},"skin.c.say":{"en":"The cells at the edge notice it first, and they call their neighbours. The message runs from cell to cell, wave after wave. It is a slow one. A tenth of a millimetre an hour.","de":"Die Zellen am Rand merken es zuerst, und sie rufen ihre Nachbarn. Die Nachricht läuft von Zelle zu Zelle, Welle um Welle. Eine langsame. Ein Zehntelmillimeter in der Stunde."},"skin.d":{"en":"Where it has been, the cells stretch and creep towards the gap, until it is <b>closed</b>.","de":"Wo sie war, strecken sich die Zellen und kriechen auf die Lücke zu, bis sie <b>zu</b> ist."},"skin.d.say":{"en":"And where it has been, the cells stretch, and creep towards the gap. All of them together, with no boss, until it is closed.","de":"Und wo sie war, strecken sich die Zellen, und kriechen auf die Lücke zu. Alle zusammen, ohne Chef, bis sie zu ist."},"ch.relay":{"en":"From hand to hand","de":"Von Hand zu Hand"},"relay.h":{"en":"From hand to hand","de":"Von Hand zu Hand"},"relay.a":{"en":"The wall of one cell, cut open. Each ball is <b>an atom</b>, or a few.","de":"Die Hülle einer Zelle, aufgeschnitten. Jede Kugel ist <b>ein Atom</b> oder ein paar."},"relay.a.say":{"en":"But how does a cell hear such a call? We go inside. This is the wall of one single cell, cut open. Above is outside. Below is inside.","de":"Aber wie hört eine Zelle so einen Ruf? Wir gehen hinein. Das ist die Hülle einer einzigen Zelle, aufgeschnitten. Oben ist draußen. Unten ist drinnen."},"relay.b":{"en":"The call is a small protein, <b>EGF</b>. Two receivers take hold of it, open, and join hands.","de":"Der Ruf ist ein kleines Protein, <b>EGF</b>. Zwei Empfänger halten es fest, klappen auf und tun sich zusammen."},"relay.b.say":{"en":"The call is this small protein. It takes hold of a receiver. The receiver opens up, finds a partner, and the two of them wake each other. Right through the wall.","de":"Der Ruf ist dieses kleine Protein. Es packt einen Empfänger. Der klappt auf, findet einen Partner, und die beiden wecken sich gegenseitig. Durch die Hülle hindurch."},"relay.c":{"en":"Helpers open the protein <b>RAS</b>. It takes in a fresh GTP, a small molecule, and closes its arms round it: on.","de":"Helfer öffnen das Protein <b>RAS</b>. Es holt sich ein frisches GTP, ein kleines Molekül, und schließt die Arme darum: an."},"relay.c.say":{"en":"Inside, helpers are waiting. They open a protein called Rass. It takes in a small, fresh molecule, closes its arms round it, and now it is switched on.","de":"Drinnen warten Helfer. Sie öffnen ein Protein namens Rass. Es holt sich ein kleines, frisches Molekül, schließt die Arme darum, und jetzt ist es eingeschaltet."},"relay.d":{"en":"RAS wakes <b>RAF</b>, RAF wakes <b>MEK</b>, MEK wakes <b>ERK</b>. And ERK takes the message to the cell’s nucleus.","de":"RAS weckt <b>RAF</b>, RAF weckt <b>MEK</b>, MEK weckt <b>ERK</b>. Und ERK bringt die Nachricht in den Zellkern."},"relay.d.say":{"en":"Rass wakes Raff. Raff wakes Meck. Meck wakes Erk. And Erk carries the message to the middle of the cell. There is a gap! Get moving!","de":"Rass weckt Raff. Raff weckt Meck. Meck weckt Erk. Und Erk trägt die Nachricht in die Mitte der Zelle. Da ist eine Lücke! Los!"},"relay.e":{"en":"Then RAS <b>lets go</b>, and it is quiet again. That matters just as much.","de":"Dann lässt RAS <b>wieder los</b>, und es ist still. Das ist genauso wichtig."},"relay.e.say":{"en":"And then comes what matters just as much. Rass lets go. And it is quiet again.","de":"Und dann kommt etwas, das genauso wichtig ist. Rass lässt wieder los. Und es ist still."},"ch.stuck":{"en":"The alarm that never stops","de":"Der Alarm, der nie aufhört"},"stuck.h":{"en":"The alarm that never stops","de":"Der Alarm, der nie aufhört"},"stuck.a":{"en":"<b>One wrong letter</b> in the recipe for RAS, and it can hardly let go any more.","de":"<b>Ein falscher Buchstabe</b> im Rezept für RAS, und es kann kaum noch loslassen."},"stuck.a.say":{"en":"Rass is built from a recipe, hundreds of letters long. If just one of them is wrong, it cannot let go any more.","de":"Rass wird nach einem Rezept gebaut, hunderte Buchstaben lang. Ist davon nur einer falsch, kann es nicht mehr loslassen."},"stuck.b":{"en":"The message never stops: divide, divide, divide.","de":"Die Nachricht hört nie auf: teile dich, teile dich, teile dich."},"stuck.b.say":{"en":"Now the message never stops. Divide, it says. Divide. Divide.","de":"Jetzt hört die Nachricht nie mehr auf. Teile dich, sagt sie. Teile dich. Teile dich."},"stuck.c":{"en":"A changed RAS is found in about <b>19 of 100 people</b> with cancer.","de":"Ein verändertes RAS findet man bei etwa <b>19 von 100 Menschen</b> mit Krebs."},"stuck.c.say":{"en":"A Rass that is stuck is found in about one in five people with cancer.","de":"Ein Rass, das klemmt, findet man bei ungefähr jedem fünften Menschen mit Krebs."},"stuck.d":{"en":"<b>Sotorasib</b> (approved in 2021) fits one of the wrong forms, G12C, and holds it off. It helps some people, often only for a while.","de":"<b>Sotorasib</b> (zugelassen seit 2021) passt in eine der falschen Formen, G12C, und hält sie ausgeschaltet. Es hilft manchen, oft nur eine Zeit lang."},"stuck.d.say":{"en":"For forty years, nobody could get hold of it. Then researchers found a tiny pocket, and a molecule that fits. It helps only some people, and often only for a while. But it holds Rass switched off.","de":"Vierzig Jahre lang bekam es niemand zu fassen. Dann fanden Forschende eine winzige Tasche, und ein Molekül, das hineinpasst. Es hilft nur manchen, und oft nur eine Zeit lang. Aber es hält Rass ausgeschaltet."},"ch.end":{"en":"You","de":"Du"},"end.h":{"en":"And you?","de":"Und du?"},"end.a":{"en":"<b>{0} people</b> on a winter night. The one in the middle is you.","de":"<b>{0} Menschen</b> in einer Winternacht. In der Mitte, das bist du."},"end.a.say":{"en":"And now, people. Three thousand, two hundred and fourteen of them, on a winter night. The one in the middle is you.","de":"Und jetzt Menschen. Dreitausendzweihundertvierzehn, in einer Winternacht. In der Mitte, das bist du."},"end.b":{"en":"Somebody starts a rumour. Only {0} in 100 would pass it on. That is too few, and it <b>goes out</b>.","de":"Jemand setzt ein Gerücht in die Welt. Nur {0} von 100 würden es weitergeben. Das sind zu wenige, und es <b>geht aus</b>."},"end.b.say":{"en":"You don't know most of them. But what gets passed on here depends on you, too. Over there, somebody starts a rumour. Too few pass it on, and it goes out.","de":"Die meisten kennst du nicht. Aber was hier weitergegeben wird, hängt auch von dir ab. Da drüben setzt jemand ein Gerücht in die Welt. Zu wenige geben es weiter, und es geht aus."},"end.c":{"en":"You light a candle, and give the flame to the one beside you.","de":"Du zündest eine Kerze an und gibst die Flamme an den Menschen neben dir."},"end.c.say":{"en":"And now, you light a candle. And you give the flame to the one beside you.","de":"Und jetzt zündest du eine Kerze an. Und du gibst die Flamme an den Menschen neben dir."},"end.d":{"en":"No boss, no plan. Only you, and the few right next to you.","de":"Kein Chef, kein Plan. Nur du, und die paar direkt neben dir."},"end.d.say":{"en":"No boss. No plan. Only you, and the few right next to you.","de":"Kein Chef. Kein Plan. Nur du, und die paar direkt neben dir."},"end.e":{"en":"What will <b>you</b> pass on?","de":"Was gibst <b>du</b> weiter?"},"end.e.say":{"en":"So. What will you pass on?","de":"Also. Was gibst du weiter?"},"end.go":{"en":"","de":""},"end.credits":{"en":"","de":""},"lbl.one":{"en":"Only these seven","de":"Nur diese sieben"},"lbl.told":{"en":"Stuck","de":"Hier bleibt sie stecken"},"lbl.k1":{"en":"Everyone watches one","de":"Jeder achtet auf einen"},"lbl.vie":{"en":"Vienna","de":"Wien"},"lbl.iad":{"en":"Washington: day 6","de":"Washington: Tag 6"},"lbl.bts":{"en":"Bratislava: day 15","de":"Bratislava: Tag 15"},"lbl.d10":{"en":"10 days","de":"10 Tage"},"lbl.d20":{"en":"20 days","de":"20 Tage"},"lbl.d30":{"en":"30 days","de":"30 Tage"},"lbl.egf":{"en":"The call: EGF","de":"Der Ruf: EGF"},"lbl.rec":{"en":"Receivers","de":"Empfänger"},"lbl.sos":{"en":"A helper: SOS","de":"Ein Helfer: SOS"},"lbl.ras":{"en":"RAS","de":"RAS"},"lbl.raf":{"en":"RAF","de":"RAF"},"lbl.mek":{"en":"MEK","de":"MEK"},"lbl.erk":{"en":"ERK","de":"ERK"},"lbl.out":{"en":"Outside","de":"Draußen"},"lbl.in":{"en":"Inside","de":"Drinnen"},"lbl.letter":{"en":"One wrong letter","de":"Ein falscher Buchstabe"},"lbl.drug":{"en":"Sotorasib","de":"Sotorasib"},"lbl.off":{"en":"Off","de":"Aus"},"lbl.you":{"en":"You","de":"Du"},"lbl.rumour":{"en":"A rumour","de":"Ein Gerücht"},"lbl.stuck":{"en":"A cell with a stuck RAS","de":"Eine Zelle, in der RAS klemmt"},"name":{"en":"Faster than the shark","de":"Schneller als der Hai"},"go":{"en":"Explore now","de":"Jetzt ausprobieren"},"credits":{"en":"Told again in 3D after <i>Pass it on</i>, an outreach piece of the Ludwig Boltzmann Institute for Network Medicine. Airports and routes: OpenFlights (2014). The Earth: NASA Blue Marble, Black Marble and VIIRS, NOAA ETOPO 2022. The proteins: Protein Data Bank, 11 structures. How fast a warning runs: Gerlotto and others 2006. Days instead of miles: Brockmann and Helbing, Science 2013. Changed RAS: Prior and others, Cancer Research 2020. The outbreak is a simple model, the people are made up.","de":"Neu in 3D erzählt nach <i>Weitergeben</i>, einem Stück Wissenschaft für alle vom Ludwig Boltzmann Institute for Network Medicine. Flughäfen und Strecken: OpenFlights (2014). Die Erde: NASA Blue Marble, Black Marble und VIIRS, NOAA ETOPO 2022. Die Proteine: Protein Data Bank, 11 Strukturen. Wie schnell eine Warnung läuft: Gerlotto und andere 2006. Tage statt Kilometer: Brockmann und Helbing, Science 2013. Verändertes RAS: Prior und andere, Cancer Research 2020. Der Ausbruch ist ein einfaches Modell, die Menschen sind ausgedacht."},"tab.scenes":{"en":"Scenes","de":"Szenen"},"scene.sea":{"en":"The school","de":"Der Schwarm"},"scene.sea.about":{"en":"3,214 sardines, live. You are the shark: they flee from wherever you point.","de":"3.214 Sardinen, live. Du bist der Hai: Sie fliehen vor dem Punkt, auf den du zeigst."},"scene.world":{"en":"The world","de":"Die Welt"},"scene.world.about":{"en":"3,214 airports. Press one, and the made-up illness starts there.","de":"3.214 Flughäfen. Drück auf einen, und die ausgedachte Krankheit beginnt dort."},"scene.skin":{"en":"Your skin","de":"Deine Haut"},"scene.skin.about":{"en":"3,214 cells. Press one, and it passes the message on.","de":"3.214 Zellen. Drück auf eine, und sie gibt die Nachricht weiter."},"scene.relay":{"en":"In a cell","de":"In einer Zelle"},"scene.relay.about":{"en":"How the message gets in, from hand to hand. Press a protein to find out what it does.","de":"Wie die Nachricht hineinkommt, von Hand zu Hand. Drück auf ein Protein, und du erfährst, was es tut."},"scene.you":{"en":"You","de":"Du"},"scene.you.about":{"en":"3,214 people. Press one, and a candle is lit there. How far does the light get?","de":"3.214 Menschen. Drück auf einen, und dort geht eine Kerze an. Wie weit kommt das Licht?"},"c.sea.shark":{"en":"The shark","de":"Der Hai"},"c.sea.shark.me":{"en":"You","de":"Du"},"c.sea.shark.own":{"en":"By itself","de":"Von selbst"},"c.sea.shark.no":{"en":"Not here","de":"Nicht da"},"c.sea.k":{"en":"Each fish watches this many","de":"So viele Nachbarn beachtet jeder Fisch"},"c.sea.show":{"en":"The warning","de":"Die Warnung"},"c.sea.show.on":{"en":"Painted","de":"Eingefärbt"},"c.sea.show.off":{"en":"As in life","de":"Wie in echt"},"c.sea.links":{"en":"Who watches whom","de":"Wer auf wen achtet"},"c.sea.links.off":{"en":"Hidden","de":"Versteckt"},"c.sea.links.on":{"en":"Shown","de":"Gezeigt"},"c.sea.rate":{"en":"Time","de":"Zeit"},"c.sea.rate.1":{"en":"As in life","de":"Wie in echt"},"c.sea.rate.slow":{"en":"Slowed down","de":"Verlangsamt"},"c.world.map":{"en":"The airports stand","de":"Die Flughäfen stehen"},"c.world.map.map":{"en":"On the map","de":"Auf der Karte"},"c.world.map.days":{"en":"By days","de":"Nach Tagen"},"c.world.day":{"en":"Day","de":"Tag"},"c.world.day.run":{"en":"Runs","de":"Läuft"},"c.world.day.no":{"en":"No illness","de":"Keine Krankheit"},"c.world.warn":{"en":"A warning by phone","de":"Eine Warnung per Telefon"},"c.world.warn.off":{"en":"No","de":"Nein"},"c.world.warn.on":{"en":"Yes","de":"Ja"},"c.world.routes":{"en":"The routes","de":"Die Strecken"},"c.world.routes.on":{"en":"Shown","de":"Gezeigt"},"c.world.routes.off":{"en":"Hidden","de":"Versteckt"},"c.skin.what":{"en":"What happens","de":"Was passiert"},"c.skin.what.heal":{"en":"A scratch","de":"Ein Kratzer"},"c.skin.what.calm":{"en":"Nothing","de":"Nichts"},"c.skin.what.stuck":{"en":"RAS is stuck","de":"RAS klemmt"},"c.skin.cure":{"en":"The medicine","de":"Das Medikament"},"c.skin.cure.no":{"en":"No","de":"Nein"},"c.skin.cure.yes":{"en":"Yes","de":"Ja"},"c.relay.step":{"en":"Step","de":"Schritt"},"c.relay.step.run":{"en":"Runs","de":"Läuft"},"c.relay.step.0":{"en":"Quiet","de":"Ruhe"},"c.relay.step.1":{"en":"EGF","de":"EGF"},"c.relay.step.2":{"en":"Receivers","de":"Empfänger"},"c.relay.step.4":{"en":"RAS","de":"RAS"},"c.relay.step.5":{"en":"RAF, MEK","de":"RAF, MEK"},"c.relay.step.7":{"en":"ERK","de":"ERK"},"c.relay.step.8":{"en":"Quiet again","de":"Wieder Ruhe"},"c.relay.ras":{"en":"RAS","de":"RAS"},"c.relay.ras.ok":{"en":"Works","de":"Funktioniert"},"c.relay.ras.stuck":{"en":"Is stuck","de":"Klemmt"},"c.relay.drug":{"en":"Sotorasib","de":"Sotorasib"},"c.relay.drug.no":{"en":"No","de":"Nein"},"c.relay.drug.yes":{"en":"Yes","de":"Ja"},"c.you.share":{"en":"This many in 100 pass it on","de":"So viele von 100 geben es weiter"},"c.you.what":{"en":"What is passed on","de":"Was weitergegeben wird"},"c.you.what.light":{"en":"Light","de":"Licht"},"c.you.what.rumour":{"en":"A rumour","de":"Ein Gerücht"},"x.scare":{"en":"Give one a fright","de":"Einen erschrecken"},"x.from":{"en":"It starts in","de":"Sie beginnt in"},"x.start.light":{"en":"Light it","de":"Anzünden"},"x.start.rumour":{"en":"Start it","de":"Loslassen"},"x.point":{"en":".","de":","},"x.sea":{"en":"The last warning reached {0} of {1} fish, in {2} seconds.","de":"Die letzte Warnung erreichte {0} von {1} Fischen, in {2} Sekunden."},"x.sea.none":{"en":"How many fish does a warning reach? The number comes here.","de":"Wie viele Fische erreicht eine Warnung? Die Zahl kommt hierher."},"x.sea.few":{"en":"The last warning got stuck after {0} fish.","de":"Die letzte Warnung blieb nach {0} Fischen stecken."},"x.sea.one":{"en":"The last warning went no further than one fish.","de":"Die letzte Warnung kam nicht über einen Fisch hinaus."},"x.world":{"en":"From {0}: after 10 days at {1} airports, after 20 at {2}, after 30 at {3}. A simple model, not a forecast.","de":"Von {0} aus: nach 10 Tagen an {1} Flughäfen, nach 20 an {2}, nach 30 an {3}. Ein einfaches Modell, keine Vorhersage."},"x.world.none":{"en":"3,214 airports and the routes between them, as of 2014.","de":"3.214 Flughäfen und die Strecken zwischen ihnen, Stand 2014."},"x.skin":{"en":"The waves run at the speed measured in the skin of mice, about a tenth of a millimetre an hour. Here an hour takes about two seconds.","de":"Die Wellen laufen so schnell, wie es in der Haut von Mäusen gemessen wurde, etwa ein Zehntelmillimeter in der Stunde. Hier dauert eine Stunde etwa zwei Sekunden."},"x.relay":{"en":"Every protein here has its measured shape (Protein Data Bank). The loose threads between them have none; they are drawn.","de":"Jedes Protein hier hat seine gemessene Form (Protein Data Bank). Die losen Fäden dazwischen haben keine feste; sie sind gezeichnet."},"x.you":{"en":"It reached {0} of {1} people.","de":"Es erreichte {0} von {1} Menschen."},"x.you.wait":{"en":"It is on its way …","de":"Es ist unterwegs …"},"x.you.none":{"en":"Click somebody.","de":"Klick auf jemanden."},"x.you.none.xr":{"en":"Point at somebody and press.","de":"Zeig auf jemanden und drück."},"p.fish":{"en":"A sardine","de":"Eine Sardine"},"p.fish.what":{"en":"Press, and it gets a fright","de":"Drück, und sie erschrickt"},"p.cell":{"en":"A skin cell","de":"Eine Hautzelle"},"p.cell.what":{"en":"Press, and it passes the message on","de":"Drück, und sie gibt die Nachricht weiter"},"p.one":{"en":"Somebody","de":"Jemand"},"p.one.you":{"en":"You","de":"Du"},"p.one.what":{"en":"Press, and it starts here","de":"Drück, und es beginnt hier"},"p.port.day":{"en":"day {0}, {1} km away","de":"Tag {0}, {1} km entfernt"},"p.port.never":{"en":"not reached this time","de":"diesmal nicht erreicht"},"p.port.here":{"en":"it starts here","de":"hier beginnt sie"},"p.port.start":{"en":"press, and it starts here","de":"drück, und sie beginnt hier"},"p.egf":{"en":"EGF","de":"EGF"},"p.egf.what":{"en":"The call from outside: “grow, move!”","de":"Der Ruf von draußen: „Wachse, beweg dich!“"},"p.rec":{"en":"The receiver (EGFR)","de":"Der Empfänger (EGFR)"},"p.rec.what":{"en":"Reaches through the wall: hears outside, speaks inside","de":"Reicht durch die Hülle: hört draußen, spricht drinnen"},"p.grb":{"en":"GRB2","de":"GRB2"},"p.grb.what":{"en":"Holds SOS to the receiver","de":"Hält SOS am Empfänger fest"},"p.sos":{"en":"SOS","de":"SOS"},"p.sos.what":{"en":"Opens RAS, so that it can take a fresh GTP","de":"Öffnet RAS, damit es ein frisches GTP nehmen kann"},"p.ras":{"en":"RAS","de":"RAS"},"p.ras.what":{"en":"The switch: on with GTP, off without","de":"Der Schalter: an mit GTP, aus ohne"},"p.raf":{"en":"RAF","de":"RAF"},"p.raf.what":{"en":"Takes RAS by the hand and wakes MEK","de":"Nimmt RAS bei der Hand und weckt MEK"},"p.mek":{"en":"MEK","de":"MEK"},"p.mek.what":{"en":"Wakes ERK with two phosphates","de":"Weckt ERK mit zwei Phosphaten"},"p.erk":{"en":"ERK","de":"ERK"},"p.erk.what":{"en":"Carries the message to the nucleus","de":"Bringt die Nachricht zum Zellkern"},"p.drug":{"en":"Sotorasib","de":"Sotorasib"},"p.drug.what":{"en":"Holds RAS with the wrong letter G12C switched off","de":"Hält RAS mit dem falschen Buchstaben G12C ausgeschaltet"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['sea', 'world', 'skin', 'relay', 'you'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, LK) and lens (sets/lens.js, LENS): engine/e7_app.js calls it.
// (every set stands alone)
const FRAME = {};
const LOOK = { on: false, focus: 3.5, o: { linear: false, half: 400, exp: 1 }, v: new THREE.Vector3(), w: new THREE.Vector3(), sz: new THREE.Vector2() };
// a frame, the sets being up to date: the time, whether the lens finishes the picture, how large a point is, where the camera
// is focused (what it looks at, or nearer: a set says how far in front of that, params lens_near)
function lookFrame(t, xr) {
  if (!LOOK.on) { LOOK.on = true; const bin = new THREE.BufferGeometry(); bin.addEventListener('dispose', () => { LENS.dispose(); LK.drop(); }); const m = new THREE.Mesh(bin, new THREE.MeshBasicMaterial()); m.visible = false; GL.scene.add(m); BACK.make(GL.scene); }
  GL.stars.visible = false; const o = LOOK.o; o.linear = !xr && LENS.step > 0 && LENS.ok !== false;
  if (xr) o.half = (typeof XR !== 'undefined' && XR.viewH ? XR.viewH : 1800) / 2; else { GL.renderer.getDrawingBufferSize(LOOK.sz); o.half = LOOK.sz.y / 2; LOOK.focus = Math.max(.05, LOOK.v.copy(_vt).sub(GL.camera.position).length() * LOOK.near); LOOK.w.copy(_vt).project(GL.camera); LENS.mid.set(.5, GL.wide ? .5 : clamp(LOOK.w.y * .5 + .5, .5, .85)); const W_ = GL.sets.sea; LENS.sky = W_ && W_.group.visible && W_.uA && W_.uA.value > .5 ? 1 : .1; let a = 0, w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; a += b * (q.lens === undefined ? 1 : q.lens); w += b; bk += b * (q.back === undefined ? 1 : q.back); if (q.skin && b > .5) LOOK.focus = Math.max(.3, q.group.getWorldPosition(LOOK.w).sub(GL.camera.position).length() - q.skin); if (q.sharp && b > .5) LOOK.focus += (Math.max(.3, q.sharp[0]) - LOOK.focus) * q.sharp[1]; } LENS.aperture = LOOK.ap * (w > .01 ? a / w : 1); BACK.k.value += ((w > .01 ? bk / w : 0) - BACK.k.value) * .06; }
  { const r = LK.U.uRound.value; if (xr && !XR.inW) r.set(XR.target.x, XR.target.y, XR.target.z, .47 * XR.size / Math.max(XR.R, 1e-4)); else r.w = 1e6; }
  if (xr) { let w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; w += b; bk += b * (q.back === undefined ? 1 : q.back); } if (w > .01) BACK.k.value += (bk / w - BACK.k.value) * .03; }
  o.ar = xr && !XR.clear; LK.frame(t, o); BACK.frame(t, xr && !XR.clear, xr);
}
// (the page's own look, engine/e7_app.js: the chapters' names under the timeline, the card)
const NAMES = { k: '', at: '', els: null, w: null };
const CARD = { on: false, ch: null, n: -1, w: 0, h: 0, s: '', t: 0 };
LOOK.near = .93; LOOK.ap = 1;
// Every part of every scene drawn once while the story loads, with both its materials (sets/look.js, show), unseen: into a small target by a camera
// that looks away. A Quest finishes a program and takes a part's buffers at its first draw: 192 ms at the switch's first frame before this
// (headset run 23 December 2026). SIGHT.step() does 40 ms of it and is true while there is more.
const SIGHT = { q: null, rt: null, cam: null, off: false, sc: null,
  step() {
    if (SIGHT.off) return false; const r = GL.renderer, t0 = performance.now(), F = SIGHT;
    if (!F.q) { F.q = []; for (const k of SET_ORDER) GL.sets[k].group.traverse(o => { if (!o.geometry || !o.material || !(o.isMesh || o.isPoints || o.isLine)) return; for (const m of new Set([].concat(o.material, o.userData.alt || []))) F.q.push([o, m]); }); F.rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4 }); F.cam = new THREE.PerspectiveCamera(50, 1, .1, 10); F.cam.position.set(0, 1e5, 0); F.cam.lookAt(0, 2e5, 0); F.cam.updateMatrixWorld(); F.sc = new THREE.Scene(); }
    const was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;
    try {
      r.xr.enabled = false; r.autoClear = false; r.setRenderTarget(F.rt);
      while (F.q.length && performance.now() - t0 < 40) { const [o, m] = F.q.shift(), par = o.parent, m0 = o.material, vis = o.visible, cull = o.frustumCulled; F.sc.add(o); o.material = m; o.visible = true; o.frustumCulled = false; try { r.render(F.sc, F.cam); } finally { o.material = m0; o.visible = vis; o.frustumCulled = cull; F.sc.remove(o); par.add(o); } }
      if (F.q.length) return true; r.getContext().finish();
    } catch (e) { console.warn('first: stopped', e); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; }
    F.q = null; if (F.rt) F.rt.dispose(); F.rt = F.sc = null; return false;
  } };
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is shared (the group
// @story-std: tools/engine/SPEC.md, "The standard story and explore mode"). The chapters and the timed changes are data: timeline.json in this
// folder; the words are data too: text.json, English and German, each line's spoken words beside it (<line>.say). The sets are listed once, in build.mjs.
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = {};
// Each chapter's text, a function of the language on show. A line's name, data-line="<chapter>.<name>", is its line event's in timeline.json.
// The panel holds the key points and the exact numbers, the voice its own words: text.json's <line>.say
const line = (k, v = [], tag = 'p', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-line="${k}" data-say="${TEXT.strings[k + '.say'] ? esc(T(k + '.say', ...v)) : ''}">${T(k, ...v)}</${tag}>`;
const STORY_AMBER = new Set([]);
LIN.add('sea_shark');   // (its way is written in short even steps: the shark never stops between two of them)
// {0} and on, by line: worked out from the data, never written into the words
const kmTo = (W, c) => { const a = 3 * W.OUT.start, b = 3 * W.find(c), d = W.P[a] * W.P[b] + W.P[a + 1] * W.P[b + 1] + W.P[a + 2] * W.P[b + 2]; return 6371 * Math.acos(Math.max(-1, Math.min(1, d))); };
const STORY_NUMS = k => { const W = GL.sets.world, n = num(SCHOOL.N); if (!W || !GL.sets.you) return [n]; const d = (c, v) => (v ? num(Math.round(kmTo(W, c) / v) * v) : num(Math.floor(W.OUT.at[W.find(c)]))); return k === 'world.b' ? [num(W.E)] : k === 'world.d' ? [10, 20, 30].map(x => num(W.count(x))) : k === 'near.a' ? [d('IAD', 100), d('IAD'), d('BTS', 10), d('BTS')] : k === 'end.b' ? [num(Math.round(100 * GL.sets.you.SHARE))] : [n]; };
function storyHTML() {
  const out = {};
  for (const c of TIMELINE.chapters) {
    const k = c.key, ls = TIMELINE.ev.filter(e => e.what === 'line' && e.line.startsWith(k + '.') && e.line !== k + '.h').map(e => e.line);
    out[k] = `${k === 'title' ? `<h1 data-line="title.h" data-say="">${T('name')}</h1>` : `<h2 data-line="${k}.h" data-say="">${T(k + '.h')}</h2>`}${ls.map((l, i) => (l === 'end.go' ? `<p data-line="end.go" data-say=""><button id="btnGoExplore" class="btn primary">${T('go')}</button></p>` : l === 'end.credits' ? `<p class="credits" data-line="end.credits" data-say="">${T('credits')}</p>` : line(l, STORY_NUMS(l), 'p', k === 'title' && !i ? 'lede' : STORY_AMBER.has(l) ? 'amber' : ''))).join('')}`;
  }
  return out;
}
// what timeline.json names as $name
function storyVals() { return {}; }
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls, and something to do in it with the pointer or the controller's ray.
//   the school    you are the shark: it swims after your pointer; a fish pressed gets a fright; how far the last warning got is said below
//   the world     press an airport: the outbreak starts there; the map, or the days
//   the skin      press a cell: it passes the message on
//   in a cell     step by step, or press a protein; RAS stuck, the medicine
//   you           press somebody: they light a candle, and it is passed on by as many as you say
// The rest is shared: the group @explore-std (tools/engine/SPEC.md, "The standard story and explore mode"), less the parts this story writes itself.
const SCENES = SET_ORDER.map(k => [k, T('scene.' + k), T('scene.' + k + '.about')]);
const TABS = [['scenes', T('tab.scenes')]];
const NALL = SCHOOL.N, isOne = i => Number.isInteger(i) && i >= 0 && i < NALL;
// the shared state beyond the scene and the controls: the airport it starts from (-1 Vienna, the story's own run), who lit the first candle (-1 nobody yet)
const XDEF = { ap: { first: -1, kind: 'int', ok: i => i === -1 || isOne(i), set: (i, ui) => setPort(i, ui) }, who: { first: -1, kind: 'int', ok: i => i === -1 || isOne(i), set: (i, ui) => setWho(i, ui) } };
// the shape of the shared state (the build records it in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
const cv = (k, c) => ctlValue(k, ctlOf(k, c));
// what has come of it: words under a scene's controls
const SEEN = { n: 0, s: 0, id: 0, at: 0, pick: null };
function sceneNote() {
  const k = X.scene, S = GL.sets[k];
  if (k === 'sea') return SEEN.n && SEEN.n < 300 ? T(SEEN.n === 1 ? 'x.sea.one' : 'x.sea.few', num(SEEN.n)) : SEEN.n ? T('x.sea', num(SEEN.n), num(NALL), SEEN.s.toFixed(1).replace('.', T('x.point'))) : T('x.sea.none');
  if (k === 'world') { const c = d => num(S.count(d)); return cv(k, 'day') === 'no' ? T('x.world.none') : T('x.world', S.city[S.OUT.start], c(10), c(20), c(30)); }
  if (k === 'you') { const q = S.now(); return isOne(X.who) && q.run ? (q.told ? T('x.you', num(q.run.count), num(NALL)) : T('x.you.wait')) : T(XR.on ? 'x.you.none.xr' : 'x.you.none'); }
  if (k === 'relay' && SEEN.pick) return T('p.' + SEEN.pick) + '. ' + T('p.' + SEEN.pick + '.what');
  return T('x.' + k);
}
const FROM = ['VIE', 'JFK', 'DXB', 'PEK', 'SYD', 'GRZ'];
const PANES = {
  scenes: () => {
    const k = X.scene, W = GL.sets.world, r = sceneRows(), n = sceneNote();
    if (k === 'sea') r.push({ chips: () => [{ id: 'scare', label: T('x.scare'), on: false, act: () => { GL.sets.sea.scare(-1); sfxAct('flutter', 'sea', 'mid', { dur: 1.2 }); } }] });
    if (k === 'world') r.push({ head: T('x.from'), chips: () => FROM.map(c => { const i = W.find(c); return { id: 'from:' + c, label: W.city[i], on: W.OUT.start === i, act: () => setPort(i, true) }; }) });
    if (k === 'you') r.push({ chips: () => [{ id: 'light', label: T(cv('you', 'what') === 'rumour' ? 'x.start.rumour' : 'x.start.light'), on: false, act: () => setWho(isOne(X.who) ? X.who : 0, true) }] });
    return [...r, ...(n ? [{ note: n, room: 40, lines: 4 }] : []), ...langRows()];
  },
};
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState setCtl showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter
//#use _rc pickAt bindCanvas
// params that jump to their new value instead of easing towards it: they are clocks and places of their own (SLEW below moves the slow ones)
const SLEW = { relay_go: [1.05, 5], relay_drug: [.24, 2], skin_mound: [.13, 2], skin_cure: [.35, 2], skin_h: [4, 40] }, SLK = Object.keys(SLEW), SLV = {};
const STEP = new Set([...SLK, 'sea_x', 'sea_y', 'sea_z', 'sea_k', 'sea_steer', 'sea_rate', 'sea_shark', 'sea_warn', 'world_day', 'skin_cut']);
// (each scene's own view; in the cell the view goes with the step)
const HOME = { sea: 'front', relay: 'all', you: 'crowd' }, STEPV = { 0: 'all', 1: 'rec', 2: 'kin', 4: 'ras', 5: 'raf', 7: 'erk', 8: 'ras', run: 'all' }, homeOf = k => (k === 'relay' ? (cv(k, 'ras') === 'stuck' ? 'ras' : STEPV[cv(k, 'step')]) : k === 'skin' && cv(k, 'what') === 'stuck' ? 'stuck' : k === 'world' && cv(k, 'map') === 'days' ? 'days' : HOME[k]) || 'default';
// the view a scene opens on: the globe with the airport it starts from in front
const homeView = k => (k === 'world' && cv(k, 'map') === 'map' && GL.sets.world ? portView(isOne(X.ap) ? X.ap : GL.sets.world.find('VIE')) : view(k, homeOf(k)));
function ctlSound(k, key, v) {
  if (APP.mode === 'explore' && X.scene === k) { SEEN.pick = null; if (k === 'you') NEXT.push(() => { if (GL.sets.you && isOne(X.who)) setWho(X.who, false, true); }); if (((k === 'relay' && key !== 'drug') || (k === 'skin' && key === 'what') || (k === 'world' && key === 'map')) && !XR.on && !SWAP.on) NEXT.push(() => { if (X.scene === k && !SWAP.on) flyTo(homeView(k), 1.8); }); }
  if (k === 'skin' && v === 'heal') sfxAct('rush', k, null, { dur: .7 }); else if (k === 'world') sfxAct('whoosh', k, null, { dur: .7 }); else sfxAct('step', k, null);
}
// the shark's way: after the pointer (or the controller's ray); left alone for a while, or by itself: a round that goes through the school now and then
const HUNT = { x: 0, y: 0, last: -1e9, ray: new THREE.Ray(), m: new THREE.Matrix4(), at: new THREE.Vector3() };
function hunt(tg, now) {
  const G = GL.sets.sea.group, me = cv('sea', 'shark') === 'me'; let ray = null;
  if (me && XR.on) { for (const c of XR.ctrls) if (c.src && c.src.handedness === 'right' && c.src.targetRayMode !== 'screen' && !(c.hover && c.hover.kind === 'panel')) { HUNT.ray.set(c.o, c.d); ray = HUNT.ray; } }
  else if (me && now - HUNT.last < 7000) { _m2.set(HUNT.x / window.innerWidth * 2 - 1, 1 - HUNT.y / window.innerHeight * 2); _rc.setFromCamera(_m2, GL.camera); HUNT.ray.copy(_rc.ray); ray = HUNT.ray; }
  if (ray) { ray.applyMatrix4(HUNT.m.copy(G.matrixWorld).invert()); ray.direction.normalize(); const u = Math.max(.5, -ray.origin.dot(ray.direction)); HUNT.at.copy(ray.direction).multiplyScalar(u).add(ray.origin); if (HUNT.at.length() > 5.5) HUNT.at.setLength(5.5); HUNT.at.y = clamp(HUNT.at.y, -2.6, 2.6); }
  else { const t = now / 1000; HUNT.at.set(4.2 * Math.sin(t * .31), .7 * Math.sin(t * .23), 4.2 * Math.sin(t * .43 + 1.1)); }
  tg.sea_x = HUNT.at.x; tg.sea_y = HUNT.at.y; tg.sea_z = HUNT.at.z;
}
let moreT = 0, moreK = '';
function exploreMore(tg) {
  const now = performance.now(), dt = clamp((now - moreT) / 1000, 0, .1), k = X.scene; moreT = now; swapStep(tg);
  if (k === 'sea') { hunt(tg, now); const w = SCHOOL.wave; if (w.id !== SEEN.id && SCHOOL.time - w.t1 > .45 && w.n > 0 && now - SEEN.at > 900) { SEEN.id = w.id; SEEN.n = w.n; SEEN.s = w.tn - w.t0; SEEN.at = now; renderPanes(); } }
  if (k === 'world') GL.sets.world.want(X.ap);
  if (k === 'you') { const q = GL.sets.you.now(); if (q.run && !q.told && q.t0 >= 0 && q.t - q.t0 > q.run.last + .8) { q.told = true; renderPanes(); } if (isOne(X.who) && !q.run) setWho(X.who, false, true); }
  if (k === 'relay' && tg.relay_go < .02 && cv(k, 'step') === 'run' && XS.relay_go > 7.5) SLV.relay_go = 0;
  if (moreK !== k) { moreK = k; for (const n of SLK) SLV[n] = XS[n]; }
  for (let i = 0; i < SLK.length; i++) { const n = SLK[i], v = tg[n]; if (v === undefined) continue; const s = SLV[n] === undefined ? v : SLV[n], r = SLEW[n]; SLV[n] = tg[n] = s + clamp(v - s, -r[1] * dt, r[0] * dt); }
}
// Another scene: the one on show goes first, the camera moves in the dark and the new one comes with a short push in, as in the story (two at
// once would cut into each other). SWAP.on: the camera is still to come; SWAP.v: where to, if not the scene's own view
const SWAP = { on: false, v: null, a: SET_ORDER.map(k => [k, k + '_a']) };
function openScene(k, fly = true) {
  if (!GL.sets[k] || !SCENES.some(s => s[0] === k)) return;
  const same = X.scene === k; X.scene = k; $('#tip').style.opacity = 0; X.t0 = performance.now(); SEEN.pick = null; if (fly && !same) { SWAP.on = true; SWAP.v = null; sfxAct('whoosh', k, null, { dur: .8 }); } renderAll();
}
function swapStep(tg) {
  let busy = false; for (let i = 0; i < SWAP.a.length; i++) { const [k, a] = SWAP.a[i]; if (k === X.scene || !(XS[a] > 0)) continue; if (XS[a] < .06) XS[a] = 0; else busy = true; }
  if (busy) { tg[X.scene + '_a'] = 0; return; } if (!SWAP.on) return;
  const vn = homeOf(X.scene), v = SWAP.v || homeView(X.scene), f = fitShift(X.scene, vn); SWAP.on = false; SWAP.v = null; orbit.cur = [v[0] - 7, v[1], v[2] * 1.13, v[3], v[4], v[5]]; flyTo(v, 2.2); for (let i = 0; i < 3; i++) EXV[7 + i] = f[i]; GL.nf = narrowOf(X.scene, vn);
}
// --------------------------------------------------------------- actions --
// the globe turned so that airport i faces you
const portView = i => { const P = GL.sets.world.P, v = view('world', 'default'); return [Math.atan2(P[3 * i], P[3 * i + 2]) * 180 / Math.PI, clamp(Math.asin(P[3 * i + 1]) * 57.3 * .6 + 6, -35, 45), v[2], v[3], v[4], v[5]]; };
function setPort(i, ui) { i = isOne(i) ? i : -1; if (GL.sets.world && i === GL.sets.world.find('VIE')) i = -1; if (i === X.ap && !ui) return; X.ap = i; if (ui) { X.t0 = performance.now(); sfxAct('thud', 'world', null, { vol: .7 }); if (X.scene !== 'world') openScene('world'); if (!XR.on && cv('world', 'map') === 'map') { const v = portView(i < 0 ? GL.sets.world.find('VIE') : i); if (SWAP.on) SWAP.v = v; else flyTo(v, 1.9); } } if (GL.sets.world) GL.sets.world.want(i); renderAll(); }
// (again: with the same one, when how many pass it on has changed)
function setWho(i, ui, again) { i = isOne(i) ? i : -1; if (i === X.who && !ui && !again) return; X.who = i; const Y = GL.sets.you; if (Y) { if (i < 0) Y.story(); else Y.start(i, +cv('you', 'share') / 100, cv('you', 'what') === 'rumour' ? 1 : 0); } if (ui) { sfxAct('spark', 'you', null, { vol: .8 }); if (X.scene !== 'you') openScene('you'); } renderAll(); }
// ---------------------------------------------------------------- picking --
// what a ray (a THREE.Raycaster in world coordinates) points at
const PICK = { r: new THREE.Ray(), m: new THREE.Matrix4() };
function pickWith(rc) {
  const k = X.scene, M = GL.sets[k]; if (APP.mode !== 'explore' || !M || M.uA.value < .5) return null; PICK.r.copy(rc.ray).applyMatrix4(PICK.m.copy(M.group.matrixWorld).invert()); const O = PICK.r.origin, D = PICK.r.direction.normalize();
  if (k === 'sea') { if (cv(k, 'shark') !== 'no') return null; const i = M.fishAt(O, D); return i < 0 ? null : { k: 'fish', i, p: M.at(i) }; }
  if (k === 'world') { const i = M.portAt(O, D); return i < 0 ? null : { k: 'port', i, p: M.at(i, 1.02) }; }
  if (k === 'skin') { const p = M.groundAt(O, D), i = p ? M.cellAt(p[0], p[2]) : -1; return i < 0 ? null : { k: 'cell', i, p }; }
  if (k === 'relay') { const h = M.partAt(O, D); return h ? { k: 'prot', i: 0, w: h.w, p: h.p } : null; }
  if (k === 'you') { const i = M.who(O, D); return i < 0 ? null : { k: 'one', i, p: M.hand(i, .9) }; }
  return null;
}
function pickPos(h) { return h ? h.p : null; }
const pickText = h => {
  if (h.k === 'prot') return [T('p.' + h.w), T('p.' + h.w + '.what')];
  if (h.k === 'port') { const W = GL.sets.world, d = W.OUT.at[h.i]; return [W.city[h.i], cv('world', 'day') === 'no' ? T('p.port.start') : h.i === W.OUT.start ? T('p.port.here') : d < 1e5 ? T('p.port.day', num(Math.floor(d)), num(Math.round(W.kmFrom(h.i) / 10) * 10)) : T('p.port.never')]; }
  return h.k === 'one' ? [T(h.i ? 'p.one' : 'p.one.you'), T('p.one.what')] : [T('p.' + h.k), T('p.' + h.k + '.what')];
};
function choosePick(h) {
  if (!h) return;
  if (h.k === 'fish') { GL.sets.sea.scare(h.i); sfxAct('flutter', 'sea', null, { dur: 1.2 }); }
  else if (h.k === 'port') setPort(h.i, true);
  else if (h.k === 'cell') { GL.sets.skin.tap(h.p[0], h.p[2]); sfxAct('pulse', 'skin', null); }
  else if (h.k === 'one') setWho(h.i, true);
  else if (h.k === 'prot') { SEEN.pick = h.w; sfxAct('pick', 'relay', null); if (!XR.on) flyTo([orbit.cur[0], orbit.cur[1], Math.min(orbit.cur[2], 2.6), h.p[0], h.p[1] - .2, h.p[2]], 1.6); renderPanes(); }
}
// the names that stay: where the outbreak started; the protein pressed
function updateExtraLabels() {
  LBL.extra.forEach(L => { L.el.remove(); dropSprite(L); }); LBL.extra = []; const k = X.scene, add = (set, at, b, sub = '', cls = '') => { const el = labelEl(`<b>${esc(b)}</b>${sub}`, cls); LBL.extra.push({ kind: 'extra', el, set, at, o: -1, txt: [b, sub, cls] }); };
  if (k === 'world' && GL.sets.world) add(k, () => GL.sets.world.at(GL.sets.world.OUT.start, 1.02), GL.sets.world.city[isOne(X.ap) ? X.ap : GL.sets.world.find('VIE')], '', '');
  if (k === 'relay' && SEEN.pick) add(k, SEEN.pick, T('p.' + SEEN.pick), '', 'amb');
}
window.addEventListener('pointermove', ev => { if (ev.target === GL.canvas) { HUNT.x = ev.clientX; HUNT.y = ev.clientY; HUNT.last = performance.now(); } }); window.addEventListener('pointerdown', ev => { if (ev.target === GL.canvas) { HUNT.x = ev.clientX; HUNT.y = ev.clientY; HUNT.last = performance.now(); } });
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
// the panel's title in the language on show (drawMain draws xrTitle() where the story states one)
function xrTitle() { return T('name'); }
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle LOAD loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
// The default app (tools/engine/defaults/e7_app.js) with two of its parts as this story's own copies (a change to the engine's
// parts is brought over by hand), each with its own lines marked: frame, for the light and the lens (engine/e2_scene.js,
// sets/lens.js), and init, for a load step in which the lens compiles its shaders.
// a frame of the story or of explore mode. The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden)
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts, storyOwn()); tSet = ts;   // (the frame's own object, filled again: M5)
    const v = storyCam(ts);
    GL.nf = v[6];
    if (xr) xrPlace(v, dt); else { applyCamera(v); keepCamera(S, ts); }
    updateStoryDOM(ts); cardFit(ST.items.find(x => x.ch === curCh), ts);   // (this story's own: the card's height)
    updateTimeline(APP.t, APP.playing); if (!xr) namesFit();
  } else {
    const pn = performance.now();
    if (CARD.on) cardFit();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    // (a wide view stands further back on a phone held upright, and its target's shift clear of the side panel, FIT,
    // goes back where there is none: both eased as the views change)
    // (neither for a life-size view: the story's frameLife; and the story's own eased views: frameLow)
    const vn = viewCam(X.scene) || 'default', life = frameLife(), fs = life ? [0, 0, 0] : fitShift(X.scene, vn), ke = 1 - Math.exp(-dt * 3);
    GL.nf += ((life ? 1 : narrowOf(X.scene, vn)) - GL.nf) * ke;
    for (let i = 0; i < 3; i++) EXV[7 + i] += (fs[i] - EXV[7 + i]) * ke;
    frameLow(vn, ke);
    orbitStep(xr ? pn : now);
    for (let i = 0; i < 6; i++) EXV[i] = orbit.cur[i];
    if (xr) xrPlace(orbit.cur, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  // (this story's own lines: the light's uniforms and the page's lens, engine/e2_scene.js; a headset is always drawn straight)
  lookFrame(tSet, xr);
  if (xr || !LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, tSet)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

// The page's own look, a film's (from The living network, packages/airports3d): dark glass and light words whichever of the shell's looks the
// device has, the card as tall as what it says so far. The rules stand in #labels, which the shell empties when the story goes.
function pageCss() { return `
#top, #panel, #bar, #tip { --panel: rgba(9, 14, 24, 0.7); --panel-solid: #0c1420; --ink: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12);
  --cyan: #46d9ff; --magenta: #ff5ad9; --violet: #b3a4ff; --teal: #38e6c7; --amber: #ffb43b; --red: #ff6a5b; --green: #3ee08f; --focus: #46d9ff; color: var(--ink); color-scheme: dark; }
#panel { backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15); }
#panel, #top .btn, #play { box-shadow: inset 0 0 0 1px rgba(160, 178, 202, 0.1); }
#top .btn, #play { border-color: transparent; }
#story p { text-wrap: pretty; } #story h2 { text-wrap: balance; }
@media (min-width: 900px) {
  body:not(.focus) #panel { width: clamp(330px, 29vw, 412px); padding: 20px 22px 20px; font-size: 15.5px; line-height: 1.5; }
  body:not(.focus):not(.arr-ed) #panel { bottom: auto; max-height: calc(100dvh - 150px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); }
  body:not(.focus):not(.exploring) #panel { transition: height 0.55s cubic-bezier(0.3, 0, 0.2, 1), opacity 0.6s; }
  body:not(.focus) #panel[data-card] { overflow: hidden; overflow: clip; }   /* (clip: nothing can scroll it; hidden for an old browser) */
  body:not(.focus) #panel[data-card] #slides { position: absolute; left: 22px; right: 22px; bottom: 14px; margin: 0; padding: 0; border: 0; }
  #story h1 { font-size: 40px; margin: 4px 0 12px; } #story h2 { font-size: 28px; margin: 0 0 12px; } #story .lede { font-size: 18px; margin-bottom: 14px; }
  #story .credits { font-size: 12px; margin: 0; }
  #btnSlides { background: none; border-color: transparent; padding: 4px 0; opacity: 0.8; } #btnSlides:hover, #btnSlides:focus-visible { opacity: 1; color: var(--ink); }
}
@media (min-width: 900px) and (max-height: 730px) {
  body:not(.focus) #panel { padding: 15px 18px 14px; font-size: 14px; line-height: 1.42; }
  body:not(.focus) #panel[data-card] #slides { left: 18px; right: 18px; bottom: 8px; }
  #story h1 { font-size: 34px; } #story h2 { font-size: 24px; margin-bottom: 8px; } #story .lede { font-size: 16px; } #story p { margin-bottom: 9px; }
}
@media (prefers-reduced-motion: reduce) { #panel { transition: none !important; } }
#track .name { transform: none; transition: opacity 0.25s; }
`; }
function pageLook() {
  const el = document.createElement('div'), css = document.createElement('style'); css.textContent = pageCss();
  el.style.cssText = 'position: absolute; inset: 0; background: linear-gradient(to top, rgba(3, 3, 9, 0.86), rgba(3, 3, 9, 0.70) 44px, rgba(3, 3, 9, 0.28) 92px, rgba(3, 3, 9, 0) 150px), linear-gradient(to bottom, rgba(3, 3, 9, 0.6), rgba(3, 3, 9, 0.32) 40px, rgba(3, 3, 9, 0) 90px)';
  $('#labels').prepend(css, el); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { NAMES.at = ''; CARD.n = -1; PAGE.wake = 1; });
}
// The chapters' names under the timeline, none over another: each at its tick, moved left where the next one's needs the
// room, and left out where there is still none (the chapter on show keeps its name)
function namesFit() {
  const tr = $('#track'), W = tr.clientWidth, cur = (CH.find(c => APP.t >= c.na && APP.t < c.nb) || CH[CH.length - 1]).key;
  if (!W || CH.length < 2) return;
  if (cur === NAMES.k && NAMES.at === W + LANG && NAMES.els && NAMES.els[0].isConnected) return;
  if (NAMES.at !== W + LANG || !NAMES.els || !NAMES.els[0].isConnected) { NAMES.els = [...tr.querySelectorAll('.name')]; NAMES.w = NAMES.els.map(e => e.offsetWidth * 1.06 + 2); }   // (the one on show is bold, a little wider)
  NAMES.k = cur; NAMES.at = W + LANG;
  const E = NAMES.els, w = NAMES.w, x = E.map(e => parseFloat(e.style.left) / 100 * W), at = x.map(v => v + 4), on = E.map(() => true), gap = 9;
  for (let i = E.length - 1, end = W; i >= 0; i--) { at[i] = Math.max(x[i] - w[i] * 0.72, Math.min(at[i], end - w[i])); end = at[i] - gap; }
  const now = E.findIndex(e => e.dataset.k === cur);
  for (let i = 0, end = -1e9; i < E.length; i++) { on[i] = i === now || (at[i] >= end - 1 && !(now > i && at[i] + w[i] + gap > at[now] + 1)); if (on[i]) end = at[i] + w[i] + gap; }
  E.forEach((e, i) => { e.style.transform = `translateX(${(at[i] - x[i]).toFixed(1)}px)`; e.style.opacity = on[i] ? '' : 0; });
}
// the card: its height the last line's foot, a moment before the voice gets there
function cardFit(it, t) {
  const p = $('#panel'), on = APP.mode === 'story' && GL.wide && !GL.bare && !document.body.classList.contains('arr-ed'), C = CARD;
  if (!on) { if (C.on) { C.on = false; C.n = -1; delete p.dataset.card; p.style.height = p.style.opacity = ''; } return; }
  const leap = Math.abs(t - C.t) > 0.6; C.t = t;      // (a jump along the timeline: the new card stands at once)
  // (the card is half a second ahead of the voice: it has made room by the time a line comes in)
  const due = e => e.o > 0 || (t > e.at - 0.5 && t < e.at);
  let n = 0;
  for (const e of it.els) if (due(e)) n++;
  const row = $('#slides'), s = (row && row.dataset.s) || '', w = window.innerWidth, h = window.innerHeight;
  if (C.on && C.ch === it && C.n === n && C.w === w && C.h === h && C.s === s) return;
  const first = !C.on || leap; Object.assign(C, { on: true, ch: it, n, w, h, s });
  p.dataset.card = '';
  const cs = getComputedStyle(p), most = parseFloat(cs.maxHeight) || 1e9, foot = parseFloat(cs.paddingBottom) + (row && !row.hidden ? row.offsetHeight + 10 : 0), end = el => { const b = el.closest('ul') || el; return b.offsetTop + b.offsetHeight; };
  let to = 0, all = 0;
  for (const e of it.els) { const y = end(e.el); all = Math.max(all, y); if (due(e)) to = Math.max(to, y); }
  if (to + foot > most + 1) delete p.dataset.card;   // (too low a window: it scrolls)
  if (first) p.style.transition = 'none';
  if (to) p.style.height = Math.round(Math.min(p.dataset.card === undefined ? all + foot + 40 : to + foot, most)) + 'px';
  p.style.opacity = to ? 1 : 0;
  if (first) { void p.offsetHeight; p.style.transition = ''; }
}

function applyTheme() {
  if (!GL.renderer) return;
  if (XR.on && !XR.clear) GL.renderer.setClearColor(0x000000, 0); else GL.renderer.setClearColor(0x030309, 1);
}
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)], [l, () => LK.settle(GL.renderer, GL.sets[k].group)]); });   // (settle: this story's own step)
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => LENS.warm(GL.renderer) === true, true],   // (this story's own step)
    ['Getting every scene ready', () => SIGHT.step(), true],   // (this story's own step)
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); exploreGlide(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); pageLook(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
// (explore mode opens on the camera of the story, and says which view it is: a slow glide there, so that both are true)
function exploreGlide() { const enter = APP.enterExplore; APP.enterExplore = function () { const was = this.mode; enter.call(this); if (was !== 'explore') { for (const c of ctlsOf(X.scene)) if (!c.like) X.ctl[X.scene][c.key] = c.options[0][0]; renderAll(); } if (was !== 'explore' && !XR.on) flyTo(homeView(X.scene), 3.4); }; }
// ------------------------------------------------------- standing in it --
// In a headset two scenes are as big as in life, and you stand in them (the engine's xrStandIn, at once: the scenes change in the dark): the school,
// 6.4 m from its middle, where the shark passes two metres in front of you; and the crowd at night, in the gap in front of the one with the first candle. In
// passthrough, and in every other scene, the scene floats in front of you as in the other stories.
let XR_IN = 1, standK = '';
const STAND = { sea: [30, 0, 6.4, 0, -.35, 0], you: null };
function xrStand() {
  XR.inW = 0; if (!XR.clear) return false;
  let b = 0; for (const k in GL.sets) { const s = GL.sets[k], a = s.group.visible && s.uA ? s.uA.value : 0; if (a > b) { b = a; standK = k; } }
  const Y = GL.sets.you; if (!STAND.you && Y) { const e = Y.eyeAt(Y.FRONT, 2.65, 1.62); STAND.you = [Y.FRONT * 57.29578, 0, Math.hypot(e[0], e[2]), 0, e[1], 0]; }
  const v = STAND[standK]; if (!v) return false; XR.inW = 1; XR_IN = standK === 'you' ? 1 / Y.U : 1; return v;
}
});
