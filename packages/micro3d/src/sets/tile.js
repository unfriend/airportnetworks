// The tiles of a slice as the blocks of a small city: a helpers file, not a set (city.js, atlas.js). Each block is one tile: on its roof the piece of the slice it was cut
// from, or the colour of what it was found to be; its height is a mix of up to four numbers of its own.
//   TILE.make(set, o)   o: { n, w: a tile's width, pic: [file, name], du: [a tile's part of the picture], pos (3 a tile: its middle, at the ground), uv (2: its corner in the picture),
//                       hts (4: its heights, 0 to 1), nb (4: the same of what stands round it, for the shade), key (4: of what stands towards the light), tag (4: colour, group, number of its own 0..1, 0),
//                       side (4: what runs along its four sides, right, down, left, up: 0 nothing, 1 a street, 2 and 3 a street of its own), pal: colours, groups }
//   its uniforms (mesh.userData.u): uMix (how much of each height), uUp (how high 1 is), uFlat (the slab's own thickness), uStain, uDye, uMap (the colours: 0 to 1, tile by tile),
//                       uWave (a tile's place, how many rings round it have been asked, 1 on: within them uMix, outside still uMix0), uGlow (street 1, 2, 3), uWin (lit windows on the walls), uGrp (a group: how high, how bright, how much colour, how much alone)
const TILE = (() => {
  // a block: its roof with a small slope round it (computers), four walls, no floor. a: 0 roof, 1 slope, 2 wall
  function block(fine) {
    const p = [], n = [], i = [], b = fine ? .07 : 0, quad = (a, m) => { const o = p.length / 3; for (const q of a) p.push(...q), n.push(...m); i.push(o, o + 1, o + 2, o, o + 2, o + 3); }, t = 1 - b;
    quad([[-t, 1, t], [t, 1, t], [t, 1, -t], [-t, 1, -t]], [0, 1, 0]); const d = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (const [x, z] of d) { const r = (s, y, k = 1) => [x * k - z * s, y, z * k + x * s], h = fine ? -1 : 1; quad([r(1, 0), r(-1, 0), r(-1, h), r(1, h)], [x, 0, z]); if (fine) quad([r(1, -1), r(-1, -1), r(-t, 1, t), r(t, 1, t)], [x * .7, .7, z * .7]); }
    return { p, n, i };   // (y -1: at the top, less the slope)
  }
  const V = `attribute vec3 iP; attribute vec2 iU; attribute vec4 iH, iN, iK, iT, iE; uniform vec4 uMix, uMix0, uWave, uGrp[32]; uniform vec3 uKey; uniform float uW, uUp, uFlat, uMap, uGap; uniform vec2 uDu; varying vec2 vU, vR; varying vec3 vN, vP, vK, vY, vQ; varying vec4 vL; flat varying vec4 vT, vE, vG; flat varying float vW, vD; ${LK.GLSL.SWAY}${LK.GLSL.HAZE}
void main() {
  vG = uGrp[int(iT.y + .5)]; vec4 mx = uMix; vW = 0.; vD = 1. - .45 * uWave.w; if (uWave.w > 0.) { vec2 wd = abs(iP.xz - uWave.xy) / uW; float k = floor(max(wd.x, wd.y) + .5), q = uWave.z - k; mx = mix(uMix0, uMix, smoothstep(0., .9, q - .1)); vW = uWave.w * smoothstep(-.05, .25, q) * (k < .5 ? 1.6 : exp(-max(q - .9, 0.) * 1.1)); }
  float h = uFlat + uUp * dot(iH, mx) * vG.x, nb = uFlat + uUp * dot(iN, mx) * vG.x, kh = uFlat + uUp * dot(iK, mx) * vG.x, w = uW * .5 * (1. - uGap), y = position.y < 0. ? h - .035 * uW : position.y * h; vec3 p = iP + vec3(position.x * w, y, position.z * w), n = normal;
  vec4 mv = modelViewMatrix * vec4(p, 1.); haze(mv); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * n; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vR = position.xz; vU = iU + (position.xz * .5 + .5) * uDu; vQ = vec3(abs(normal.x) > .5 ? position.z : position.x, y / uW, h / uW); vT = iT; vE = iE;
  float up = normal.y, open = up > .5 ? 1. - .55 * smoothstep(0., 2.2, (nb - h) / uW) : mix(.22, 1., smoothstep(-1.6, .3, (y - nb) / uW)), kv = 1. - .85 * smoothstep(0., .8, (kh - y) / uW); vL = vec4(open, open, kv, up);
  if (vG.x < .002) gl_Position = vec4(2., 2., 2., 1.);
}`;
  const F = `uniform float uA, uStain, uMap, uPale; uniform vec2 uDye; uniform vec3 uGlow, uPal[14], uStr[3]; uniform vec2 uWin, uType; uniform float uT; uniform sampler2D uH, uE, uZ; varying vec2 vU, vR; varying vec3 vN, vP, vK, vY, vQ; varying vec4 vL; flat varying vec4 vT, vE, vG; flat varying float vW, vD; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 one(float k) { return k > 2.5 ? uStr[2] * uGlow.z : k > 1.5 ? uStr[1] * uGlow.y : k > .5 ? uStr[0] * uGlow.x : vec3(0.); }
void main() {
#ifdef DISSOLVE
  if (uAr > .5 && grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec3 V = normalize(-vP), N = normalize(vN), pal = uPal[int(vT.x + .5)]; float h = texture2D(uH, vU).r * 1.3, e = texture2D(uE, vU).r * 1.3, z = texture2D(uZ, vU).r, m = smoothstep(0., .10, uMap * vG.z * 1.12 - vT.z), wall = 1. - smoothstep(.4, .6, vL.w);
  float off = max(vG.w, vT.x > uType.x - .5 && vT.x < uType.x + .5 ? 0. : uType.y * .97 * step(.5, uType.x));
  vec3 dy = .50 * exp(-1.35 * (h * uDye.x * vec3(1.22, 1.62, .62) + e * uDye.y * 1.6 * vec3(.075, .56, .33))) * vec3(.93, .90, .92), pale = vec3(.36, .345, .355) * (.55 + .6 * z), top = mix(pale, dy, uStain), mean = mix(vec3(.34, .22, .36), dy * dy * 1.9, .55) * (.30 + .85 * smoothstep(0., 7., vQ.y));   // (the walls: darker towards the street)
  top *= .86; vec3 al = mix(mix(top, mean * .62, wall), pal * mix(.26 + .50 * z - .16 * h, .42, wall), m); al *= mix(1., .035, off);
  vec3 c = lit(al, N, V, vK, vY, vL.x, vL.y, vL.z, .15, wall > .5 ? .35 : .25) * mix(1., .55, off);
  // the walls' lit windows: one here and there, warm; gone before they are finer than the picture
  if (wall > .5 && uWin.x > 0.) { vec2 g = vec2(vQ.x * 1.5 + 1.5, vQ.y * 3.2), f = fract(g), w = fwidth(g); float k = (1. - smoothstep(.25, .6, max(w.x, w.y))), r = h12(floor(g) + vT.z * 91.7), s = smoothstep(.22, .30, f.x) * smoothstep(.78, .70, f.x) * smoothstep(.25, .33, f.y) * smoothstep(.78, .70, f.y) * step(vQ.y, vQ.z - .25); c += mix(vec3(1., .62, .30), pal * 1.6, .45) * step(uWin.y, r) * s * k * uWin.x * (.4 + r) * (1. - off); }
  // the streets: a line of light along the sides where another district begins, and its shine on the walls there
  { vec2 a = vR; float wd = .30, w = fwidth(a.x) + fwidth(a.y); vec3 s = one(vE.x) * smoothstep(1. - wd - w, 1. - wd * .3, a.x) + one(vE.y) * smoothstep(1. - wd - w, 1. - wd * .3, a.y) + one(vE.z) * smoothstep(1. - wd - w, 1. - wd * .3, -a.x) + one(vE.w) * smoothstep(1. - wd - w, 1. - wd * .3, -a.y); c += s * (1. - .75 * off) * mix(1., .8 * exp(-(vQ.z - vQ.y) * 2.2), wall); }
  c += pal * (vG.y + .45 * uType.y * step(.5, uType.x) * (1. - off)) * (.22 + .5 * z * (1. - wall)) * m;
  if (vW > 0.) { float ed = smoothstep(.62, .95, max(abs(vR.x), abs(vR.y))); c = mix(c * .55, (.30 + 1.1 * dot(c, vec3(.33))) * mix(vec3(1.25, .56, .13), vec3(1.5, 1.0, .5), ed * (1. - wall)) * mix(1., .75, wall), min(vW, 1.)); } else c *= vD;   // (the ones that ask, and are asked)
  gl_FragColor = fin(dusk(veil(c), uA), 1.);
}`;
  function make(set, o) {
    const b = block(LK.hi()), g = new THREE.InstancedBufferGeometry(), P = new Float32Array(b.p); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.n), 3)); g.setIndex(b.i); g.instanceCount = o.n;
    for (const [k, a, w, nm] of [['iP', o.pos, 3], ['iU', o.uv, 2], ['iH', o.hts, 4], ['iN', o.nb, 4], ['iK', o.key, 4], ['iT', o.tag, 4], ['iE', o.side, 4]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, w));
    const t = c => ({ value: LK.pic(o.pic[0], o.pic[1] + '_' + c) }), C = h => LK.V3(LK.rgb(h)), grp = Array.from({ length: 32 }, () => new THREE.Vector4(1, 0, 1, 0)), pal = Array.from({ length: 14 }, (_, i) => C(o.pal[i] || '#808080'));
    const u = { uW: { value: o.w }, uDu: { value: new THREE.Vector2(...o.du) }, uMix: { value: new THREE.Vector4(1, 0, 0, 0) }, uMix0: { value: new THREE.Vector4(1, 0, 0, 0) }, uWave: { value: new THREE.Vector4(0, 0, 0, 0) }, uUp: { value: 1 }, uFlat: { value: o.w * .5 }, uGap: { value: .04 }, uStain: { value: 1 }, uDye: { value: new THREE.Vector2(1, 1) }, uMap: { value: 0 }, uPale: { value: 0 }, uGlow: { value: LK.V3([0, 0, 0]) }, uStr: { value: ['#ffd9a0', '#ffb454', '#ff6a4a'].map(C) }, uWin: { value: new THREE.Vector2(0, .72) }, uType: { value: new THREE.Vector2(0, 0) }, uGrp: { value: grp }, uPal: { value: pal }, uH: t('h'), uE: t('e'), uZ: t('z'), uSway: { value: 0 } };
    const m = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, V, F, u, { defines: soft ? { DISSOLVE: 1 } : {} })); m.name = o.name || 'tiles'; m.userData.u = u; return m;
  }
  // what stands round each tile and towards the light, and where another district begins: from a grid: at(x, y, i) the tile's number or -1 (i: whose neighbour is asked for); H its four heights (4 a tile); kind(i) its district; street(a, b) what runs between two districts
  function round(n, xy, at, H, kind, street) {
    const nb = new Float32Array(4 * n), key = new Float32Array(4 * n), side = new Float32Array(4 * n), D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let i = 0; i < n; i++) { const x = xy[2 * i], y = xy[2 * i + 1]; for (let d = 0; d < 4; d++) { const j = at(x + D[d][0], y + D[d][1], i); if (j < 0) continue; for (let k = 0; k < 4; k++) nb[4 * i + k] += H[4 * j + k] / 4; if (kind(j) !== kind(i)) side[4 * i + d] = street(kind(i), kind(j)); } for (const [dx, dy, w] of [[-1, 0, .4], [0, 1, .3], [-1, 1, .3]]) { const j = at(x + dx, y + dy, i); if (j >= 0) for (let k = 0; k < 4; k++) key[4 * i + k] += H[4 * j + k] * w; } }
    return { nb, key, side };
  }
  return { make, round };
})();
