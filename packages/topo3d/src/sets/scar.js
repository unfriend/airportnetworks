// A new slide (src/models/scar.py, data/scar.bin): the window of 1.5 mm with its 6,716 cells, a pebble each, cut from its own region.
// Their tops carry the painted slice; coloured by topocyte's own score of every cell (TDATA.slide), they rise and sink with it.
// One cell's surroundings (every cell within 50 um) lift out, grow, become a land of their own and are flooded.
//   scar_lift  0 in its place, 1 up and large     scar_grow, scar_r, scar_line  that piece's land and water (sets/land.js)
//   scar_peb   0 one whole slice, 1 its cells come apart as pebbles
//   scar_one   the piece takes its cell's colour  scar_all  the colour runs out over the whole window from that cell
//   scar_high  how far the score lifts and sinks the pebbles     scar_100  the scores from 100 um round each cell
const SCAR_UM = 1 / 620, SCAR_AT = [0, .86, .30], SCAR_K = 1 / 100;
SETS.scar = function (K) {
  const { clamp, lerp } = K, set = K.newSet('scar'), H = LK.file('scar'), side = H.side, UM = SCAR_UM, site = LK.array('scar', 'site'), n = site.length / 2, count = LK.array('scar', 'count'), ring = LK.array('scar', 'ring'), own = LK.array('scar', 'own'), lo50 = TDATA.slide.lo50, lo100 = TDATA.slide.lo100, me = H.cell, C = [site[2 * me], site[2 * me + 1]];
  const mine = new Uint8Array(n); own.forEach(i => { mine[i] = 1; });
  // every pebble: its middle, a round shoulder, its foot
  const nR = ring.length / 2, nV = n + 2 * nR, V = new Float32Array(4 * nV), Q = new Float32Array(4 * nV), P = new Float32Array(2 * nV), ix = new Uint32Array(9 * nR), r = K.rng(5); let v = 0, q = 0, o = 0;
  for (let i = 0; i < n; i++) {
    const m = count[i], c = v, a = r(), sx = site[2 * i], sz = site[2 * i + 1], s0 = lo50[i], s1 = lo100[i], put = (x, z, k) => { V.set([x, z, k, a], 4 * v); Q.set([sx, sz, s0 === s0 ? s0 : 0, s1 === s1 ? s1 : 0], 4 * v); P[2 * v] = mine[i]; P[2 * v + 1] = s0 === s0 ? 1 : 0; v++; }; let mx = 0, mz = 0; for (let k = 0; k < m; k++) { mx += ring[2 * (q + k)]; mz += ring[2 * (q + k) + 1]; } put(mx / m / 65535 * side, mz / m / 65535 * side, 0);
    for (let k = 0; k < m; k++) put(ring[2 * (q + k)] / 65535 * side, ring[2 * (q + k) + 1] / 65535 * side, 1); for (let k = 0; k < m; k++) put(ring[2 * (q + k)] / 65535 * side, ring[2 * (q + k) + 1] / 65535 * side, 2);
    let ar = 0; for (let k = 0; k < m; k++) { const x0 = ring[2 * (q + k)], z0 = ring[2 * (q + k) + 1], x1 = ring[2 * (q + (k + 1) % m)], z1 = ring[2 * (q + (k + 1) % m) + 1]; ar += x0 * z1 - x1 * z0; }
    for (let k = 0; k < m; k++) { const a0 = c + 1 + k, a1 = c + 1 + (k + 1) % m, b0 = a0 + m, b1 = a1 + m; if (ar < 0) { ix[o++] = c; ix[o++] = a0; ix[o++] = a1; ix[o++] = a0; ix[o++] = b0; ix[o++] = a1; ix[o++] = a1; ix[o++] = b0; ix[o++] = b1; } else { ix[o++] = c; ix[o++] = a1; ix[o++] = a0; ix[o++] = a0; ix[o++] = a1; ix[o++] = b0; ix[o++] = a1; ix[o++] = b1; ix[o++] = b0; } } q += m;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('aV', new THREE.BufferAttribute(V, 4)); g.setAttribute('aQ', new THREE.BufferAttribute(Q, 4)); g.setAttribute('aM', new THREE.BufferAttribute(P, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1));
  const U = { uPic: { value: LK.pic('scar', 'pic') }, uNear: { value: LK.pic('scar', 'near') }, uAt: { value: new THREE.Vector4(H.nearAt[0], H.nearAt[1], 1 / H.nearAt[2], 1 / side) }, uC: { value: new THREE.Vector3(C[0], C[1], UM) }, uAll: { value: 0 }, uHigh: { value: 0 }, uLift: { value: 0 }, u100: { value: 0 }, uPeb: { value: 0 }, uDim: { value: 0 }, uKey: { value: LK.V3([-.80, .52, -.10]).normalize() }, uKeyC: { value: LK.V3([1.75, 1.42, 1.12]) }, uSkyC: { value: LK.V3([.27, .31, .46]) }, uGndC: { value: LK.V3([.12, .07, .10]) } };
  const TINT = `vec3 tint(float s) { float k = smoothstep(.0, 12.5, abs(s)); return mix(vec3(.60, .52, .47), s > 0. ? vec3(.66, .050, .026) : vec3(.026, .14, .60), k); }
`;
  const VERT = `attribute vec4 aV, aQ; attribute vec2 aM; uniform vec4 uAt; uniform vec3 uC, uKey; uniform float uAll, uHigh, uLift, u100, uT, uPeb; varying vec3 vN, vP, vK, vY; varying vec4 vO; varying vec4 vS;
void main() {
  float d = distance(aQ.xy, uC.xy), s = mix(aQ.z, aQ.w, u100), wv = uAll * 1500. * 1.05 - d - 60. * aV.w, on = smoothstep(0., 90., wv) * aM.y, hop = exp(-pow((wv - 60.) / 70., 2.)) * step(.001, uAll) * step(uAll, .999);
  float pb = max(uPeb, on), h = 6.5 + (2.5 * aV.w - 1.) * pb + on * uHigh * clamp(s, -16., 20.) * 1.9 + hop * 9.; vec2 dir = normalize(aV.xy - aQ.xy + 1e-4); float y = aV.z > 1.5 ? -34. : aV.z > .5 ? h - 1.6 * pb : h; vec2 xz = aV.xy + dir * mix(.42, aV.z > 1.5 ? .3 : aV.z > .5 ? -.5 : 0., pb);
  vec3 p = vec3(xz.x - ${(side / 2).toFixed(1)}, y, xz.y - ${(side / 2).toFixed(1)}) * uC.z; vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz;
  vec3 n = aV.z > 1.5 ? vec3(dir.x, .1, dir.y) : aV.z > .5 ? vec3(dir.x * .85, .75, dir.y * .85) : vec3(0., 1., 0.); vN = normalMatrix * normalize(mix(vec3(0., 1., 0.), n, aV.z > 1.5 ? 1. : pb)); vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vO = vec4(aV.xy, y, aM.x); vS = vec4(s, on, hop, h);
}`;
  const FRAG = `uniform sampler2D uPic, uNear; uniform vec4 uAt; uniform float uA, uLift, uDim; varying vec3 vN, vP, vK, vY; varying vec4 vO, vS; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}${TINT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  if (vO.w > .5 && uLift > .001) discard;
  vec3 N = normalize(vN), V = normalize(-vP); vec2 a = vO.xy * uAt.w, b = (vO.xy - uAt.xy) * uAt.z; vec3 pic = texture2D(uPic, a).rgb; vec2 e = smoothstep(vec2(.5), vec2(.42), abs(b - .5)); pic = mix(pic, texture2D(uNear, clamp(b, 0., 1.)).rgb, e.x * e.y); float lum = dot(pic, vec3(.35, .5, .15));
  float down = vS.w - vO.z, foot = exp(-max(down - 1.6, 0.) * .10); vec3 c1 = tint(vS.x) * (.42 + .75 * lum); vec3 alb = mix(pic * vec3(.90, .80, .84), c1, vS.y * .92); alb = mix(mix(vec3(.24, .07, .10), alb * .45, vS.y), alb, foot);
  float ao = mix(.18, 1., foot); vec3 c = lit(alb, N, V, vK, vY, ao, ao, mix(.45, 1., foot), 0., .22);
  float s = abs(vS.x); c += vS.y * foot * (c1 * .22 + (vS.x > 0. ? vec3(1.0, .20, .035) : vec3(.04, .24, .95)) * .55 * smoothstep(6., 17., s) * (.6 + .8 * lum)); c += mix(vec3(.9, .8, .75), c1 * 2.2, .5) * vS.z * .8 * foot; c *= 1. - uDim * .72; gl_FragColor = fin(c, 1.);
}`;
  const mesh = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, VERT, FRAG, U, { defines: soft ? { DISSOLVE: 1 } : {} })); mesh.name = 'pebbles';
  // the glass it lies on
  const gl = LK.show(set, new THREE.Mesh(new THREE.BoxGeometry(side * UM + .34, .035, side * UM + .34)), soft => glassMat(set, soft)); gl.position.y = -.034 * 1.0 - 34 * UM; gl.name = 'glass'; gl.renderOrder = -1;
  // the piece, and the light in the hole it came from
  const land = landOf(K, set, 'scar', 'o_', H.o, SCAR_K), v2 = { lamp: 0, isle: 1, dry: 0, gold: 0, tree: 0, top: 0 }, home = [(land.mid[0] - side / 2) * UM, 6.5 * UM, (land.mid[1] - side / 2) * UM], s0 = UM / SCAR_K, st = k => k * k * (3 - 2 * k);
  return Object.assign(set, {
    params: { scar_a: 0, scar_peb: 0, scar_lift: 0, scar_grow: 0, scar_r: 0, scar_line: 0, scar_one: 0, scar_all: 0, scar_high: 1, scar_100: 0, scar_dim: 0 }, land,
    update(S) {
      const l = clamp(S.scar_lift, 0, 1), up = st(clamp(l * 1.25, 0, 1)), ac = st(clamp(l * 1.4 - .4, 0, 1)), k = Math.exp(lerp(Math.log(s0), 0, st(l)));
      U.uAll.value = S.scar_all; U.uHigh.value = S.scar_high; U.uPeb.value = S.scar_peb; U.uLift.value = l; U.u100.value = S.scar_100; U.uDim.value = S.scar_dim; land.G.visible = l > .001; land.G.scale.setScalar(k); land.G.position.set(lerp(home[0], SCAR_AT[0], ac), lerp(home[1], SCAR_AT[1], up), lerp(home[2], SCAR_AT[2], ac));
      v2.grow = S.scar_grow; v2.r = S.scar_r; v2.line = S.scar_line; v2.lamp = S.scar_grow; v2.dusk = S.scar_a; if (land.G.visible) land.tick(v2);
    },
    anchors: { cell: [(C[0] - side / 2) * UM, .06, (C[1] - side / 2) * UM], piece: [SCAR_AT[0], SCAR_AT[1] + .55, SCAR_AT[2]], front: [0, .05, side * UM / 2] },
    cam: { default: [-10, 38, 4.2, 0, .10, 0], near: [-14, 40, 1.6, (C[0] - side / 2) * UM, .05, (C[1] - side / 2) * UM], piece: [-14, 24, 2.7, 0, .80, .25], low: [-32, 16, 3.3, 0, .10, .1] },
    controls: [], explore() { return {}; },
  });
};
SETS.scar.prep = () => LK.need('scar') && LK.pics('scar', [['pic', { srgb: 1 }], ['near', { srgb: 1 }], ['o_pic', { srgb: 1 }], ['o_nrm', {}], ['o_inf', {}]]);
