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
