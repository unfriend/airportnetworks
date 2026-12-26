// The light, the materials and the model files of Down to the roots. A helpers file, not a set.
//   LK.U            the shared uniforms (every material holds these very objects); LK.frame writes them, once a frame
//   LK.need(name)   a model file (data/<name>.bin, "CEL1", written by tools/forms/kit.py): false until it is here
//   LK.file(name)   its head and arrays; LK.geo(name, mesh) one of its meshes as a geometry
//   LK.solid(set, o)   the surface material; LK.balls(set, o) many lit balls, a point each; LK.copies(set, o) copies of a shape
//   LK.show(set, mesh, make)   a mesh whose set fades by a fine dissolve: make(true) is its material while it does
// All light is worked out in linear light in the shaders here: no three.js lights. A model carries its own baked light, a
// byte each a corner: how open it lies (ao), how much sky it sees, how much of the key light, how thin it is; so a cell of
// a third of a million triangles throws soft shadows on itself at the price of a few sums a pixel. On the page the scene is
// drawn linear into the lens's target (sets/lens.js); in a headset the same shaders end with the film curve themselves (uFin).
const LK = (() => {
  const lin = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  const rgb = h => [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255));
  const V3 = a => new THREE.Vector3(...a), key = V3([-.52, .74, .43]).normalize();
  const U = {
    uT: { value: 0 }, uSway: { value: .0032 }, uFin: { value: 1 }, uPage: { value: 1 }, uExp: { value: 1 }, uHalf: { value: 400 },
    uKey: { value: key }, uKeyC: { value: V3([2.55, 2.28, 1.95]) }, uSkyC: { value: V3([.50, .66, .92]) }, uGndC: { value: V3([.20, .15, .24]) },
    uRimC: { value: V3([.42, .58, .85]) }, uThru: { value: V3([1.0, .42, .28]) }, uAir: { value: new THREE.Vector4(.030, .036, .060, 0) }, uDet: { value: 1 }, uDf: { value: 105 }, uGr: { value: null },
  };

  // =========================================================== the shaders ==
  // everything of the cell sways together, a few thousandths, so that what touches goes on touching
  const SWAY = `uniform float uT, uSway;
vec3 sway(vec3 p) { return p + uSway * vec3(sin(p.y * 3.1 + uT * .50) + .5 * sin(p.z * 5.3 - uT * .37), sin(p.z * 2.7 + uT * .43) + .5 * sin(p.x * 4.9 + uT * .31), sin(p.x * 3.3 - uT * .47) + .5 * sin(p.y * 5.1 + uT * .41)); }
`;
  const GRID = 'float grid(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';
  const FIN = `uniform float uFin, uExp, uLum;
vec4 fin(vec3 c, float a) {
  c = (c * uLum + vec3(.0068, .0084, .0176) * (1. - uLum)) * uExp; if (uFin < .5) return vec4(c, a);
  c = mix(c, vec3(dot(c, vec3(.27, .60, .13))), .06); c = max(c - .0015, 0.); c = c * (6.2 * c + .5) / (c * (6.2 * c + 1.7) + .06); return vec4(c, a);
}
${GRID}
`;
  // the light on one place: colour, normal, towards the eye, the key's way and up (all in the eye's frame), what was baked
  const LIGHT = `uniform vec3 uKeyC, uSkyC, uGndC, uRimC, uThru; uniform vec4 uAir;
vec3 lit(vec3 alb, vec3 N, vec3 V, vec3 K, vec3 Y, float ao, float sky, float kv, float thin, float gloss) {
  float nl = dot(N, K), nv = clamp(dot(N, V), 0., 1.), d = clamp((nl + .22) / 1.22, 0., 1.); d *= d * (1.5 - .5 * d);
  vec3 a = alb * (.9 + .1 * alb), occ = max(vec3(ao), ((ao * (2.04 * a - .33) - (4.795 * a - .642)) * ao + (2.755 * a + .69)) * ao);   // (light bounced in the hollows takes the colour)
  vec3 c = alb * (uKeyC * d * kv + mix(uGndC, uSkyC, N.y * Y.y + N.x * Y.x + N.z * Y.z > -2. ? dot(N, Y) * .5 + .5 : 0.) * occ);
  float back = max(dot(V, -K), 0.); c += alb * uThru * thin * (.16 + .5 * back * back + .35 * max(-nl, 0.)) * (.35 + .65 * sky);
  vec3 H = normalize(K + V); float nh = clamp(dot(N, H), 0., 1.), f = pow(1. - nv, 5.), s = mix(14., 110., gloss);
  float strip = smoothstep(.80, .99, dot(reflect(-V, N), normalize(vec3(.55, .62, .56))));
  c += (uKeyC * pow(nh, s) * (s + 8.) * .0050 * kv * smoothstep(-.05, .15, nl) + uSkyC * strip * .20 * sky) * gloss * (.5 + 2. * f);
  return c + uRimC * f * (.25 + .5 * gloss) * sky * ao;
}
`;
  // the grain of a surface seen close to: a soft noise in the thing's own space, its slope turning the normal a little and its value
  // the colour. It is baked once into a small block that repeats (32 a side, 8 grains), whose smaller copies fade it out before it is
  // finer than the picture (measured on a Quest 3: worked out for every pixel it was 2.5 to 4 ms of a frame)
  const GRAIN = `uniform float uDet, uDf; uniform highp sampler3D uGr; varying vec3 vO;
const mat3 GM = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);   // (turned, so that no flat thing shows the block repeating)
vec4 grain(vec3 q) { q = GM * q; vec4 a = texture(uGr, q * .125) - .5, b = texture(uGr, q.zxy * .28875 + .37) - .5; return vec4(a.x + b.x * .6, ((a.yzw + b.zwy * .8) * GM) * 3.); }
`;
  const ROUGH = `
#ifdef MOLQ
  vec4 g = texture(uGr, GM * (vO * uDf) * .17) - .5; g.yzw = (g.yzw * GM) * 3.8; float gk = uDet * .36;
#else
  vec4 g = grain(vO * uDf); float gk = uDet;
#endif
  N = normalize(N - TURN(g.yzw) * .42 * gk); alb *= 1. + .34 * gk * g.x;`;
  const GR = (() => {
    const L = 8, W = 32, h = new Float32Array(L * L * L), d = new Uint8Array(4 * W * W * W); let e = 7; for (let i = 0; i < h.length; i++) { e = (e * 16807) % 2147483647; h[i] = e / 2147483647; }
    const H = (x, y, z) => h[(x % L) + L * (y % L) + L * L * (z % L)];
    for (let k = 0, o = 0; k < W; k++) for (let j = 0; j < W; j++) for (let i = 0; i < W; i++, o += 4) {
      const p = [i, j, k].map(v => (v + .5) * L / W), c = p.map(Math.floor), f = p.map((v, n) => v - c[n]), u = f.map(v => v * v * (3 - 2 * v)), du = f.map(v => 6 * v * (1 - v)); let v = 0, gx = 0, gy = 0, gz = 0;
      for (let q = 0; q < 8; q++) { const a = q & 1, b = q >> 1 & 1, t = q >> 2, w = H(c[0] + a, c[1] + b, c[2] + t), A = a ? u[0] : 1 - u[0], B = b ? u[1] : 1 - u[1], C = t ? u[2] : 1 - u[2]; v += w * A * B * C; gx += w * (a ? 1 : -1) * du[0] * B * C; gy += w * (b ? 1 : -1) * du[1] * A * C; gz += w * (t ? 1 : -1) * du[2] * A * B; }
      [v, gx / 3 + .5, gy / 3 + .5, gz / 3 + .5].forEach((x, n) => { d[o + n] = Math.max(0, Math.min(255, Math.round(x * 255))); });
    }
    const t = U.uGr.value = new (THREE.Data3DTexture || THREE.DataTexture3D)(d, W, W, W); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  // a set that can fall quiet (set.uHue): its colours go to slate, and a room of it lights in a colour of its own (uHue: colour, how much)
  const QUIET = `
#ifdef QUIET
uniform float uQuiet; uniform vec4 uHue[16];
vec3 quiet(vec3 c, int r) { float g = dot(c, vec3(.3, .52, .18)); vec4 h = uHue[r]; return mix(mix(c, vec3(.052, .066, .098) * (.35 + 2.1 * g) , uQuiet), h.rgb * (.16 + 1.25 * sqrt(g)), h.a); }
#endif
`;
  const SOLID_V = `${QUIET}varying vec3 vO; attribute vec4 aLit, aCol, aN; attribute vec4 aP; uniform float uS; uniform float uRoom[16]; uniform vec3 uKey, uOff;
varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${SWAY}
void main() {
  vO = aP.xyz * uS; vec3 p = sway(vO + uOff); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vN = normalMatrix * aN.xyz; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb; vL = aLit; vM = vec3(aN.w, aCol.a, uRoom[int(aP.w * 32767. + .5)]);
#ifdef QUIET
  { int r_ = int(aP.w * 32767. + .5); vC = quiet(vC, r_); float q_ = uQuiet * (1. - uHue[r_].a); vM.y *= 1. - .5 * uQuiet; vL.w *= 1. - .85 * q_; vM.z *= 1. - .22 * q_; }   // (what keeps quiet is matt, and a little in the shade)
#endif
}`;
  // vM.x: the place across a membrane, -1 its inside face, 1 its outside: between them only on a cut edge, where it shows
  // as in an electron microscope: two dark lines and a light middle
  const SOLID_F = `uniform mat3 normalMatrix; uniform float uA, uInk, uIrisG; uniform vec4 uIris;
#ifdef MOLQ
varying vec4 vQ;
#define TURN(g) (normalMatrix * (g + 2. * cross(vQ.xyz, cross(vQ.xyz, g) + vQ.w * g)))
#else
#define TURN(g) (normalMatrix * (g))
#endif
 varying vec3 vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${FIN}${LIGHT}${GRAIN}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
#ifdef IRIS
  float ih = length(vO - uIris.xyz) + .045 * sin(vO.x * 15. + 2.5 * sin(vO.y * 11.)) + .03 * sin(vO.z * 27. + vO.y * 21.) + .012 * sin(vO.x * 61. - vO.y * 53.) - uIris.w; if (ih < 0.) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec4 vl = clamp(vL, 0., 1.);   // (at the rim of a sliver of a triangle what is handed over runs far past its ends: single white points)
  float m = abs(vM.x), w = fwidth(vM.x) * 1.2, line = smoothstep(.42 - w, .52 + w, m) * (1. - smoothstep(.90 - w, .985 + w, m)), mid = 1. - smoothstep(.36 - w, .50 + w, m);
  vec3 alb = clamp(vC, 0., 4.) * (1. - uInk * .62 * line) + uInk * mid * (vec3(.62, .54, .46) * (.35 + .65 * vC) - vC) * .45; ${ROUGH}
  vec3 c = lit(alb, N, V, vK, vY, vl.x, vl.y, vl.z, clamp(vM.y, 0., 1.), vl.w);
  float q = clamp(vM.z, 0., 1.), over = clamp(vM.z - 1., 0., 6.); c = mix(vec3(dot(c, vec3(.3, .5, .2))) * vec3(.20, .23, .32), c, q); c += vC * over * (.05 + 1.5 * pow(1. - clamp(dot(N, V), 0., 1.), 2.));
#ifdef IRIS
  c *= mix(vec3(.085, .060, .15), vec3(1.05), smoothstep(-.30, .92, dot(normalize(vO), vec3(-.70, .55, .35))));   // (the closed cell has a lit side and a shaded one)
  c += vec3(1.0, .55, .42) * (exp(-ih * 60.) * .9 + exp(-ih * 14.) * .22) * uIrisG;
#endif
  gl_FragColor = fin(c, 1.);
}`;
  // balls: a point each (vS: its size in pixels, half a pixel of it round the ball for the soft edge, or small ones come out square),
  // lit as spheres, their edge smoothed by the samples (alphaToCoverage): no depth of their own, so
  // the depth test comes first
  const BALL_V = `${QUIET}attribute vec4 aBall; attribute vec4 aTint; attribute vec2 aLt; uniform float uHalf, uGrow; uniform vec3 uKey; uniform float uRoom[16];
varying vec3 vC, vK, vY; varying vec3 vL; varying float vS; ${SWAY}
void main() {
  vec4 mv = modelViewMatrix * vec4(sway(aBall.xyz), 1.); gl_Position = projectionMatrix * mv; float px = 2. * aBall.w * uGrow * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), s = clamp(px, 1.6, 900.);
  gl_PointSize = vS = s + 1.6; vL = vec3(aLt, min(1., px / 1.6)); vC = aTint.rgb * aTint.rgb * mix(.16, 1., clamp(uRoom[int(aTint.a * 255. + .5)], 0., 1.)); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
#ifdef QUIET
  vC = quiet(vC, int(aTint.a * 255. + .5));
#endif
}`;
  const BALL_F = `uniform float uA, uGlow; varying vec3 vC, vK, vY; varying vec3 vL; varying float vS; ${FIN}${LIGHT}
void main() {
  if (uA < .995 && grid(gl_FragCoord.xy) >= uA * 1.05) discard; vec2 c = gl_PointCoord * 2. - 1.; c.y = -c.y; float a = clamp(vS * .5 * (1. - length(c)), 0., 1.) * vL.z; if (a < .02) discard; c *= vS / (vS - 1.); float d = dot(c, c);
  vec3 N = vec3(c, sqrt(max(1. - d, 0.))); vec3 q = lit(vC, N, vec3(0., 0., 1.), vK, vY, vL.x * (.55 + .45 * N.z), vL.x, vL.y, .3, .5); gl_FragColor = fin(q + vC * uGlow, a);
}`;
  // copies of one small shape, each with its place, its way out and its size: vec3 iP, vec3 iD, vec2 iS (along, across), iL its light
  const COPY_V = `attribute vec3 iP, iD; attribute vec2 iS, iL; attribute vec3 aCol; uniform float uRoom[16], uRm; uniform vec3 uKey, uOff; varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL; varying vec3 vM; ${SWAY}
void main() {
  vec3 z = normalize(iD), x = normalize(abs(z.y) < .9 ? cross(vec3(0., 1., 0.), z) : cross(vec3(1., 0., 0.), z)), y = cross(z, x); mat3 B = mat3(x, y, z);
  vec3 q = position * vec3(iS.y, iS.y, iS.x); 
#ifdef BEND
  q.xy += (sin(uT * .9 + iP.zx * 23.) * 1.4 + 6. * vec2(sin(iP.x * 91. + iP.y * 57.), cos(iP.z * 83. + iP.y * 71.))) * q.z * q.z; 
#endif
  vO = iP + B * q; vec4 mv = modelViewMatrix * vec4(sway(iP + uOff) + B * q, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vN = normalMatrix * (B * normal); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol; vL = vec4(iL.x, iL.x, iL.y, .5); vM = vec3(1., .35, uRoom[int(uRm)]);
}`;
  // (a molecule with a second shape: aX is each corner's way there, iE when its copy opens and its number among them, 0 to 1)
  const MOVE = `
#ifdef MOVES
attribute vec4 aX; attribute vec3 iE; uniform float uGo, uHold, uHave, uSwing, uAch;
uniform float uWorn, uTire;   // (how long a receptor bears its messengers before it gives up: it closes and goes grey with them still on it; uTire: how much it does)
float worn(float t) { return uTire * step(iE.z, uAch) * smoothstep(uWorn, uWorn + .8, uGo - t); }
float opens(float t) { return step(iE.z, uAch) * smoothstep(0., .22, uGo - t) * (1. - smoothstep(0., .5, uGo - t - uHold)) * (1. - worn(t)); }
#endif
`;
  // copies of a molecule (data/mols.bin and pore.bin, src/models/mols.py): each its place and group (iA: nm), its turn (iQ), how open it lies
  // (the marked one keeps its light when the others step back: uMark, uRest) and which way (iO), whether the key light reaches it, its phase and its mark (iK); it tumbles a little
  const MOL_V = `attribute vec4 aP, aN, aCol, aLit, iA, iQ, iO; attribute vec3 iK; uniform float uS, uNm, uTum, uT, uMark, uRest; uniform vec3 uC, uKey; ${MOVE} varying vec3 vO, vN, vP, vC, vK, vY; varying vec4 vL, vQ; varying vec3 vM;
vec3 rot(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  float ph = iK.y * 6.2832, k = uTum * (iA.w > .5 ? .06 : 1.), an = k * (sin(uT * (.35 + .3 * iK.y) + ph * 3.) + .5 * sin(uT * .83 + ph * 7.)); vec3 ax = normalize(vec3(sin(ph * 5.), cos(ph * 3.), sin(ph * 11.) + .1)); vec4 w = vec4(ax * sin(an * .5), cos(an * .5));
  float big = length(iQ); vec4 iq = iQ / max(big, 1e-4);   // (its turn, and by its length how large it is: 1 but for what comes and goes)
  vO = aP.xyz * uS + uC; vQ = iq; float lit_ = 0.;
#ifdef MOVES
  float op = opens(iE.x), in_ = 1. - smoothstep(uHave - .04, uHave + .04, iE.y); vO += aX.xyz * uS * op * uSwing; vO *= max(in_, .001); vO.y -= (1. - in_) * 6.; lit_ = op * in_;
#endif
  vec3 l = vO, p = rot(iq, rot(w, l)) * big + iA.xyz + k * .9 * vec3(sin(uT * .41 + ph * 9.), sin(uT * .37 + ph * 4.), sin(uT * .45 + ph * 13.)), n = rot(iq, rot(w, aN.xyz));
  vec4 mv = modelViewMatrix * vec4(p * uNm, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vC = aCol.rgb * aCol.rgb;
  float o = clamp(iO.w + dot(iO.xyz, n), .05, 1.); float he = iK.z > .9 ? uMark : 0.; o = mix(o, .75, he); vL = vec4(aLit.x * (.18 + .82 * o), o, mix(iK.x * mix(aLit.z, 1., .15), aLit.z * 1.05, he), aLit.w); vM = vec3(1., aCol.a * .8, (iK.z > .9 ? mix(uRest, 1., uMark) : uRest) + lit_ * .42);
#ifdef MOVES
  { float g = dot(vC, vec3(.3, .5, .2)); vC = mix(mix(vec3(g), vC, .52) * vec3(.70, .50, .62), vC * vec3(1.05, .84, .56), lit_); vC = mix(vC, vec3(g) * vec3(.30, .35, .45), worn(iE.x)); }
#endif
 
}`;
  const none = () => ({ value: new Float32Array(16).fill(1) });
  // (uS: how much of a set its own materials leave out while it fades; 1 while the mask below does it for them)
const share = set => { const d = set.group.userData; if (!d.set) { d.set = set; set.uS = { value: 1 }; } return d.set === set ? set.uS : set.uA; };
  // (set.lum: between which shares it brightens; set.fly: what flies from one set into the other, uLumF, keeps its light)
  const LUM = [.12, .92], CROSS = [.46, .97];
  // (uLum: a set comes out of the dark and goes back into it, whatever share of the points is its own)
  const uni = (set, more) => Object.assign({ uA: share(set), uLum: set.uLum || (set.uLum = { value: 1 }), uRoom: set.uRoom || (set.uRoom = none()), uInk: { value: 1 } }, set.uHue ? { uHue: set.uHue, uQuiet: set.uQuiet } : {}, U, more);
  const mat = (set, v, f, more, o = {}) => { const m = new THREE.ShaderMaterial({ uniforms: uni(set, more), vertexShader: v, fragmentShader: f, defines: Object.assign(set.uHue ? { QUIET: 1 } : {}, o.defines), side: o.side || THREE.FrontSide }); if (o.cover) m.alphaToCoverage = true; return m; };
  const solid = (set, o = {}) => (soft => mat(set, SOLID_V, SOLID_F, { uS: { value: o.s || 1 }, uOff: o.off || { value: V3([0, 0, 0]) }, ...o.iris }, { side: o.side, defines: Object.assign(o.iris ? { IRIS: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }));
  const copies = (set, o = {}) => (soft => mat(set, COPY_V, SOLID_F, { uRm: { value: o.room || 0 }, uOff: { value: V3([0, 0, 0]) }, ...o.iris }, { side: o.side, defines: Object.assign(o.bend ? { BEND: 1 } : {}, o.iris ? { IRIS: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) }));
  // file, kind: the molecule; arr: 16 numbers a copy (closeups.py: place 3, group, turn 4, light 4, key, phase, mark, 0); o: { nm (units a nanometre), tum }
  function mols(set, file, kind, arr, o) {
    const base = geo(file, kind), g = new THREE.InstancedBufferGeometry(), n = arr.length / 16; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]); g.setIndex(base.index); g.setDrawRange(0, base.userData.full); g.userData = base.userData; const ib = new THREE.InstancedInterleavedBuffer(arr, 16); if (o.live) ib.setUsage(THREE.DynamicDrawUsage);
    for (const [k, w, at] of [['iA', 4, 0], ['iQ', 4, 4], ['iO', 4, 8], ['iK', 3, 12]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, w, at)); g.instanceCount = n; const u = { uS: { value: base.userData.s }, uC: { value: V3(base.userData.c) }, uDf: { value: o.fine || 2.1 }, uNm: { value: o.nm }, uTum: set.uTum || (set.uTum = { value: .35 }), uMark: set.uMark || (set.uMark = { value: 0 }), uRest: set.uRest || (set.uRest = { value: .3 }) };
    const D = {}; if (o.move) { const f = F[file], q = f.head.meshes[kind]; g.setAttribute('aX', new THREE.BufferAttribute(new Int16Array(f.buf, f.at + q.x, q.n * 4), 4, true)); g.setAttribute('iE', new THREE.InstancedBufferAttribute(o.move.e, 3)); Object.assign(u, o.move.u); D.MOVES = 1; }
    if (o.tum !== undefined) u.uTum = { value: o.tum }; const m = show(set, new THREE.Mesh(g), soft => mat(set, MOL_V, SOLID_F, u, { defines: Object.assign(soft ? { MOLQ: 1, DISSOLVE: 1 } : { MOLQ: 1 }, D) })); m.name = kind; m.userData.ib = ib; return m;
  }
  // one row of the 16 for a molecule set out by hand: place (nm), turn (THREE.Quaternion or null), group, mark
  const row = (p, q, g = 1, mark = 0, ph = .3) => [p[0], p[1], p[2], g, q ? q.x : 0, q ? q.y : 0, q ? q.z : 0, q ? q.w : 1, 0, .25, 0, .75, 1, ph, mark, 0];
  // soft threads that wander: a copy each: root 3, seed, end 3, thickness, colour 3; drawn as ribbons lit as if they were round
  // (cap: with rounded ends, position.z along the thread there)
  const THR_V = `${QUIET}uniform float uRm; attribute vec4 iA, iB; attribute vec3 iC; uniform float uT, uHalf, uNm, uWag, uPin; uniform vec3 uKey; varying vec3 vC, vS, vK, vY, vP; varying float vX, vW; ${''}
vec3 way(float t) { float s = iA.w * 6.2832, a = uWag * mix(t * (1.15 - .4 * t), 2.6 * t * (1. - t), uPin); vec3 d = iB.xyz - iA.xyz; float l = length(d);
  return iA.xyz + d * t + l * a * (vec3(sin(t * 5.1 + s * 3. + uT * .50), sin(t * 4.3 + s * 5. - uT * .43), sin(t * 5.7 + s * 7. + uT * .47)) * .26 + vec3(sin(t * 13. + s * 11. - uT * .9), sin(t * 11.7 + s * 2. + uT * .8), sin(t * 14.3 + s * 13. + uT * .7)) * .09); }
#ifdef PUSH
uniform float uAp, uTh; vec3 way_(float t) { vec3 p = way(t); float r = length(p.xz), q = sqrt(r * r + uAp * uAp); if (p.y > 0.) { p.xz *= q / max(r, .01); p.y += exp(-max(q - uAp, 0.) / 3.2) * smoothstep(0., 6., uAp) * smoothstep(3.1, 1.6, uTh) * 2.6; } return p; }
#define way way_
#endif
#ifdef BALL
// (what stands in the skin of a bubble that opens: iA its share of the skin from the top down, the way round, which side and its number, iB how far along the skin from and to; see SETS.gap)
uniform float uTh, uCy, uRc, uIn; vec3 way_(float t) { float cs = 1. - iA.x * (1. + cos(uTh)), sn = sqrt(max(1. - cs * cs, 0.)); vec3 e = vec3(cos(iA.y), 0., sin(iA.y)), n = e * sn + vec3(0., cs, 0.), g = vec3(e.x * cs, -sn, 0.); float arc = uRc * (acos(clamp(-cos(uTh), -1., 1.)) - acos(clamp(cs, -1., 1.))), rim = exp(-max(arc, 0.) / 3.2) * smoothstep(.05, .5, uTh) * smoothstep(3.1, 1.6, uTh);
  return n * (uRc + iA.z * mix(1.5, .1, t)) + vec3(0., uCy, 0.) + g * mix(iB.x, iB.y, t) + e * rim * 2.4; }
#define way way_
#endif

void main() { float t = position.x;
#ifdef BALL
  if (iA.w > uIn) { gl_Position = vec4(2., 2., 2., 1.); return; }
#endif
  vec4 a = modelViewMatrix * vec4(way(t) * uNm, 1.), b = modelViewMatrix * vec4(way(t + .02) * uNm, 1.); vec3 s = normalize(cross(b.xyz - a.xyz, a.xyz)); float px = -a.z / (uHalf * projectionMatrix[1][1]), w = iB.w * uNm * length(modelViewMatrix[0].xyz), ww = max(w, px * .7);
  a.xyz += s * position.y * ww * sqrt(1. - position.z * position.z) + normalize(b.xyz - a.xyz) * position.z * ww; gl_Position = projectionMatrix * a; vP = a.xyz; vX = position.y; vW = w / ww; vS = s; vC = iC; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.));
#ifdef QUIET
  vC = quiet(vC, int(uRm + .5));
#endif
}`;
  const THR_F = `uniform float uA, uLit; varying vec3 vC, vS, vK, vY, vP; varying float vX, vW; ${FIN}${LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vS * vX + V * sqrt(max(1. - vX * vX, 0.)) + 1e-5); gl_FragColor = fin(lit(vC, N, V, vK, vY, .8, .8, .8, .5, .4) * uLit, 1.); }`;
  function threads(set, arr, o) {
    const g = new THREE.InstancedBufferGeometry(), q = [], ix = [], SEG = o.seg || 14, n = arr.length / 11, row = (t, e) => q.push(t, -1, e, t, 1, e); if (o.cap) { row(0, -1); row(0, -.7); } for (let i = 0; i <= SEG; i++) row(i / SEG, 0); if (o.cap) { row(1, .7); row(1, 1); } for (let i = 0; i < SEG + (o.cap ? 4 : 0); i++) { const a = 2 * i; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q), 3)); g.setIndex(ix); const ib = new THREE.InstancedInterleavedBuffer(arr, 11); for (const [k, w, at] of [['iA', 4, 0], ['iB', 4, 4], ['iC', 3, 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, w, at)); g.instanceCount = n;
    const u = { uNm: { value: o.nm }, uWag: { value: o.wag === undefined ? 1 : o.wag }, uPin: { value: o.pin || 0 }, uLit: { value: 1 }, uRm: { value: o.room || 0 }, ...o.push }, m = show(set, new THREE.Mesh(g), soft => mat(set, THR_V, THR_F, u, { side: THREE.DoubleSide, defines: Object.assign(o.push ? { [o.ball ? 'BALL' : 'PUSH']: 1 } : {}, soft ? { DISSOLVE: 1 } : {}) })); m.name = o.name || 'threads'; m.userData.u = u; m.userData.ib = ib; return m;
  }
  // a mesh of a set that fades: the plain material while the set is whole, the dissolving one between (both compiled at the load)
  function show(set, mesh, make) {
    const a = make(false), b = make(true); mesh.material = a; mesh.userData.alt = [b]; mesh.frustumCulled = false; (set.swap = set.swap || []).push([mesh, a, b]); set.group.add(mesh);
    return mesh;
  }
  // A set that comes or goes is not blended: a part of the picture's points is its own (grid, how many: its uA). A surface that leaves
  // points out itself (DISSOLVE) hides nothing behind it, and with two sets at once a Quest 3 needed 15 to 22 ms a frame. So a mask
  // goes first, a depth right before the eye at every point that is not the set's, and its plain materials are skipped there; then
  // the other set's points, and at the end the mask is wiped to the far end. For that second what is real hides nothing at the wiped
  // points. A third set at once (never in the story) leaves its points out itself
  const FD = { m: null, on: [], n: 0 };
  function maskMake() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    FD.m = [0, 1, 2].map(i => {
      const m = new THREE.ShaderMaterial({ uniforms: { uLo: { value: 0 }, uK: { value: V3([0, 0, 0]) } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', colorWrite: false, depthFunc: THREE.AlwaysDepth,
        fragmentShader: `uniform float uLo; uniform vec3 uK; ${GRID} void main() { float k = grid(gl_FragCoord.xy) < uLo ? uK.x : uK.y; if (k < 0.) discard; gl_FragDepth = k; gl_FragColor = vec4(0.); }` });
      const q = new THREE.Mesh(g, m), G = new THREE.Group(); q.frustumCulled = false; G.add(q); G.renderOrder = [-30, -28, -26][i]; G.visible = false; G.name = 'fade mask'; GL.scene.add(G); return { G, u: m.uniforms };
    });
  }
  const mask = (i, lo, below, above) => { const q = FD.m[i]; q.G.visible = true; q.u.uLo.value = lo; q.u.uK.value.set(below, above, 0); };
  // (on: not where the page's lens finishes the picture: it reads the depths for its blur, and a computer has the time)
  // on a page and in VR a set comes and goes by its light alone, all of it drawn, and where two overlap only the one with more of
  // itself is there (they change over in the dark; what flies from one into the other is the same in both). Points left out one by
  // one (below) are for your own room, where there is no dark to go into
  function dark() {
    let A = null, B = null; for (const k in GL.sets) { const s = GL.sets[k]; if (s.uLum && s.group.visible) { if (!A || s.uA.value > A.uA.value) { B = A; A = s; } else B = s; } }
    for (const k in GL.sets) { const s = GL.sets[k]; if (!s.uLum) continue; const [lo, hi] = s.lum || LUM, l = Math.min(Math.max((s.uA.value - lo) / (hi - lo), 0), 1); s.uLum.value = l * l * (3 - 2 * l); if (s.uLumF) s.uLumF.value = s.fly ? 1 : s.uLum.value; if (s.uS) s.uS.value = 1; if (s !== A) s.group.visible = false; s.group.renderOrder = 0; if (s.swap && s.soft) { s.soft = false; for (const x of s.swap) x[0].material = x[1]; } if (s.less) { s.less = false; for (const x of s.swap) { const g = x[0].geometry; if (g.userData.full) g.setDrawRange(0, g.userData.full); } } }
    if (FD.m) for (const q of FD.m) q.G.visible = false; if (BACK.group) BACK.group.renderOrder = 0;
  }
  function fades(on) {
    if (!FD.m) { if (!GL.scene) return; maskMake(); }
    for (const q of FD.m) q.G.visible = false; let n = 0, A = null, B = null, any = false;
    for (const k in GL.sets) { const s = GL.sets[k]; if (s.swap && s.group.visible) { const a = s.uA.value; if (a < .995) any = true; if (n === 0) A = s; else if (n === 1) B = s; n++; } }
    const one = on && any && n < 3;
    if (one) {
      const a = A.uA.value; if (!B) { mask(0, a, -1, 0); mask(2, a, -1, 1); }
      else { const lo = Math.max(a, 1 - B.uA.value); mask(0, a, -1, 0); mask(1, lo, 0, 1); mask(2, lo, 1, -1); }
    }
    if (BACK.group) BACK.group.renderOrder = one && B ? -40 : 0;   // (behind everything: first while the mask forgets how far away the first set was)
    for (const k in GL.sets) { const s = GL.sets[k], a = s.uA.value, m = one && !!s.swap, soft = !m && a < .995; if (s.uS) s.uS.value = m ? 1 : a; if (s.uLum) s.uLum.value = 1; if (s.uLumF) s.uLumF.value = 1; s.group.renderOrder = !m ? 0 : s === A ? -29 : s === B ? -27 : 0; if (s.swap && s.soft !== soft) { s.soft = soft; for (const x of s.swap) x[0].material = soft ? x[2] : x[1]; }
      const less = m && !!B && a < .8; if (s.swap && s.less !== less) { s.less = less; for (const x of s.swap) { const g = x[0].geometry, d = g.userData; if (d.full) if (d.less < d.full) g.setDrawRange(less ? d.full : 0, less ? d.less : d.full); } } }
  }

  // o: { ball: Float32Array(4n), tint: Uint8Array(4n) (square roots of linear colours; the room), light: Uint8Array(2n), glow, grow }
  function balls(set, o) {
    // (the nearest first: what they hide is thrown away before it is lit)
    const g = new THREE.BufferGeometry(), n = o.ball.length / 4, by = Array.from({ length: n }, (_, i) => i).sort((a, b) => o.ball[4 * b + 2] - o.ball[4 * a + 2]), sorted = (a, k) => { const r = new a.constructor(k * n); by.forEach((i, j) => { for (let c = 0; c < k; c++) r[k * j + c] = a[k * i + c]; }); return r; };
    o = { ...o, ball: sorted(o.ball, 4), tint: sorted(o.tint, 4), light: sorted(o.light, 2) }; const at = new THREE.BufferAttribute(o.ball, 4); g.setAttribute('position', at); g.setAttribute('aBall', at); g.setAttribute('aTint', new THREE.BufferAttribute(o.tint, 4, true)); g.setAttribute('aLt', new THREE.BufferAttribute(o.light, 2, true)); g.setDrawRange(0, n);
    const m = new THREE.Points(g, mat(set, BALL_V, BALL_F, { uGlow: { value: o.glow || 0 }, uGrow: { value: 1 } }, { cover: true })); m.frustumCulled = false; set.group.add(m); return m;
  }

  // ============================================================= the files ==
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
  const array = (n, k) => { const f = F[n], a = f.head.arrays[k]; return new KIND[a.t](f.buf, f.at + a.o, a.n); };
  // pictures packed in a file (WebP): decoded while the story loads, then textures. o: { srgb: a colour, else numbers; data: no smaller copies }
  const PT = {};
  function pics(n, list) {
    let ok = true;
    for (const [k, o] of list) {
      const id = n + '/' + k; let p = PT[id];
      if (!p) { p = PT[id] = {}; createImageBitmap(new Blob([array(n, k)], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { const t = new THREE.Texture(b); t.flipY = false; t.premultiplyAlpha = false; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; p.t = t; }).catch(e => { p.err = e; }); }
      if (p.err) { const e = p.err; delete PT[id]; throw e; }
      if (!p.t) ok = false;
    }
    return ok;
  }
  const pic = (n, k) => PT[n + '/' + k].t;
  // The same surface in about a third of its triangles, for the second a scene changes into another and both are drawn: corners that
  // lie in one small box and look the same way become one of them. Its list stands behind the full one, so nothing has to be sent then
  function lite(p, nr, ix) {
    const nv = p.length / 4, nt = ix.length / 3; let e = 0, c = 0; for (let i = 0; i < ix.length; i += 3 * Math.max(1, nt >> 9)) { const a = 4 * ix[i], b = 4 * ix[i + 1]; e += Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]); c++; }
    const h = 1 / (2.1 * e / c), size = 1 << Math.ceil(Math.log2(nv * 2)), key = new Int32Array(size), at = new Int32Array(size).fill(-1), rep = new Uint32Array(nv);
    for (let i = 0; i < nv; i++) {
      const j = 4 * i, x = Math.floor((p[j] + 32768) * h), y = Math.floor((p[j + 1] + 32768) * h), z = Math.floor((p[j + 2] + 32768) * h), ax = Math.abs(nr[j]), ay = Math.abs(nr[j + 1]), az = Math.abs(nr[j + 2]), f = ax > ay && ax > az ? (nr[j] > 0 ? 0 : 1) : ay > az ? (nr[j + 1] > 0 ? 2 : 3) : nr[j + 2] > 0 ? 4 : 5;
      const q = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(f, 2654435761)) | 0; let s = (q ^ (q >>> 15)) & (size - 1); while (at[s] >= 0 && key[s] !== q) s = (s + 1) & (size - 1);
      if (at[s] < 0) { at[s] = i; key[s] = q; } rep[i] = at[s];
    }
    const o = new ix.constructor(ix.length); let n = 0; for (let i = 0; i < ix.length; i += 3) { const a = rep[ix[i]], b = rep[ix[i + 1]], d = rep[ix[i + 2]]; if (a !== b && b !== d && d !== a) { o[n++] = a; o[n++] = b; o[n++] = d; } }
    if (n > .7 * ix.length) return ix;   // (thin rods hardly get lighter)
    const all = new ix.constructor(ix.length + n); all.set(ix); all.set(o.subarray(0, n), ix.length); return all;
  }
  function geo(n, k) {
    const f = F[n], m = f.head.meshes[k], g = new THREE.BufferGeometry(), A = (T, o, c, norm) => new THREE.BufferAttribute(new T(f.buf, f.at + o, m.n * 4), 4, norm);
    g.setAttribute('aP', A(Int16Array, m.p, 4, true)); g.setAttribute('aN', A(Int8Array, m.nr, 4, true)); g.setAttribute('aCol', A(Uint8Array, m.co, 4, true)); g.setAttribute('aLit', A(Uint8Array, m.l, 4, true));
    const L = f.lite || (f.lite = {}), ix = L[k] || (L[k] = lite(g.attributes.aP.array, g.attributes.aN.array, new (m.big ? Uint32Array : Uint16Array)(f.buf, f.at + m.ix, m.i)));
    g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, m.i); g.userData = { s: m.s, c: m.c, full: m.i, less: ix.length - m.i || m.i }; return g;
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

  // the dive from one scale into the next: the set grows (z 0 to 1) or shrinks (0 to -1) while the point P of it comes to the middle
  // (big: how much, less in a headset, where nothing may come up to the head)
  const zoom = (set, z, P, big = 5) => { if (typeof XR !== 'undefined' && XR.on) big = Math.min(big, 2.2); const g = set.group, k = Math.exp(z * Math.log(big)), m = 1 - Math.min(Math.abs(z), 1), c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), x = P[0] * (m - k), y = P[1] * (m - k), w = P[2] * (m - k); g.scale.setScalar(k); g.position.set(c * x + n * w, y, c * w - n * x); };

  // ============================================================= the frame ==
  // t: the story's time; o: { linear (the lens draws after), half (half the picture's height, px), ar }
  function frame(t, o) { if (o.ar) fades(!o.linear); else dark(); U.uT.value = t % 5000; U.uFin.value = o.linear ? 0 : 1; U.uPage.value = o.xr ? 0 : 1; U.uHalf.value = o.half; U.uExp.value = o.exp === undefined ? 1 : o.exp; U.uDet.value = o.det === undefined ? 1 : o.det; }
  return { CROSS, U, rgb, lin, zoom, need, file: n => F[n].head, raw: n => F[n].buf, at: n => F[n].at, array, pics, pic, geo, solid, copies, copyGeo, turned, show, mols, row, threads, balls, mat, uni, frame, GLSL: { SWAY, FIN, LIGHT, GRAIN, ROUGH, SOLID_F, FADE: ' bool gone(float a) { return a < .995 && 1. - grid(gl_FragCoord.xy) >= a * 1.05; } ' }, V3, drop() { GR.dispose(); for (const k in F) delete F[k]; for (const k in PT) { if (PT[k].t) { PT[k].t.dispose(); if (PT[k].t.image && PT[k].t.image.close) PT[k].t.image.close(); } delete PT[k]; } } };
})();

// What stands behind: on a page and in VR a dark room that turns into an evening sky while the land is there (dusk, sets/land.js); in AR
// (your own room behind it) nothing
const BACK = { on: null, want: 0, dusk: { value: 0 }, make(scene) {
  const g = new THREE.SphereGeometry(60, 32, 24), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({}, LK.U, { uLum: { value: 1 }, uDusk: BACK.dusk, uSun: { value: LK.V3([-.80, -.06, -.30]).normalize() } }),
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uDusk; uniform vec3 uSun; uniform highp sampler3D uGr; ${LK.GLSL.FIN}
void main() {
  vec3 d = normalize(vD); float h = d.y * .5 + .5, s = max(dot(d, uSun), 0.), az = .5 + .5 * dot(normalize(d.xz + 1e-4), normalize(uSun.xz)); vec3 c = mix(vec3(.0050, .0055, .0120), vec3(.0095, .0125, .0260), smoothstep(.15, .8, h));
  float u = d.y + .17; vec3 e = mix(vec3(.330, .108, .092), vec3(.120, .044, .104), smoothstep(.0, .10, u)); e = mix(e, vec3(.026, .026, .082), smoothstep(.07, .27, u)); e = mix(e, vec3(.0055, .0085, .030), smoothstep(.20, .72, u)); e = mix(vec3(.0095, .0070, .0190), e, smoothstep(-.24, .0, u));
  e *= mix(.44, .95, az * az); e += vec3(.62, .22, .10) * pow(s, 14.) * .34 + vec3(.9, .42, .18) * pow(s, 90.) * .30;
  // a few thin clouds, long and low, lit from under the horizon
  if (uDusk > .01) { vec3 q = vec3(d.x, d.y * 6.5, d.z); float n = texture(uGr, q * .11 + vec3(.2, .0, .6)).x * .60 + texture(uGr, q * .29 + .4).y * .28 + texture(uGr, q * .83).z * .14, k = smoothstep(.53, .72, n) * smoothstep(-.17, -.04, d.y) * (1. - smoothstep(.16, .52, d.y)); e = mix(e, mix(vec3(.46, .160, .105), vec3(.085, .042, .085), smoothstep(-.05, .30, d.y)) * mix(.24, 1.15, az * az) * (1. + .8 * smoothstep(.60, .53, n)), k * .62); }
  c = mix(c, e, uDusk); c += (grid(gl_FragCoord.xy) - .5) * .0012; gl_FragColor = fin(c, 1.); }` });
  const s = new THREE.Mesh(g, m); s.renderOrder = -100; s.frustumCulled = false; const G = BACK.group = new THREE.Group(); G.add(s); scene.add(G); BACK.on = s;
}, frame(t, ar) { if (BACK.on) BACK.on.visible = !ar; BACK.dusk.value = BACK.want; BACK.want = 0; } };
