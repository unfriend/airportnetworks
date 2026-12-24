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
