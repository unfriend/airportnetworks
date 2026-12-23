// The healthy tile, 640 um of a slide, on glass (src/models/slice.py, data/slice.bin): a slice painted from where its cells sit.
//   slice_found  the computer's line runs over it, 0 to 1, and leaves a light at every cell it found
//   slice_zoom   1: the square of the poster's patch fills the view, just as sets/land.js draws it flat
//   slice_cut    a line of light runs round that square (to .5), then the rest falls away (to 1)
//   slice_only   0 the picture, 1 only the places
const SLICE_UM = 1 / 230;
SETS.slice = function (K) {
  const { clamp, lerp } = K, set = K.newSet('slice'), H = LK.file('slice'), side = H.side, cell = LK.array('slice', 'cell'), n = cell.length / 3, m = H.margin, sq = [H.patch[0] - m, H.patch[1] - m, H.patch[2] + 2 * m], mid = side / 2;
  const U = { uPic: { value: LK.pic('slice', 'pic') }, uFine: { value: LK.pic('land', 'pic') }, uSq: { value: new THREE.Vector4(sq[0], sq[1], 1 / sq[2], 1 / side) }, uFound: { value: 0 }, uZoom: { value: 0 }, uCut: { value: 0 }, uOnly: { value: 0 }, uKey: { value: LK.V3(LK.file('land').sun) }, uKeyC: { value: LK.V3(LAND_DAY[0]) }, uSkyC: { value: LK.V3(LAND_DAY[1]) }, uGndC: { value: LK.V3(LAND_DAY[2]) } };
  const VERT = `uniform vec3 uKey; uniform vec4 uSq; varying vec3 vN, vP, vK, vY; varying vec2 vO; varying float vSd; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * normal; vK = normalize(normalMatrix * uKey); vY = normalize(normalMatrix * vec3(0., 1., 0.)); vO = position.xz + ${mid.toFixed(3)}; vSd = normal.y; }`;
  const FRAG = `uniform sampler2D uPic, uFine; uniform vec4 uSq; uniform float uA, uFound, uZoom, uCut, uOnly; uniform highp sampler3D uGr; varying vec3 vN, vP, vK, vY; varying vec2 vO; varying float vSd; ${LK.GLSL.FIN}${LK.GLSL.LIGHT}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 b = (vO - uSq.xy) * uSq.z, e = abs(b - .5); float out1 = max(e.x, e.y) - .5, inside = step(out1, 0.), go = clamp(uCut * 2. - 1., 0., 1.);
  float ns = texture(uGr, vec3(vO * .006, .4)).x * .5 + texture(uGr, vec3(vO * .02, .7)).x * .3; if (out1 > 0. && go > 0. && ns + out1 * -.18 < go * 1.15 - .12) discard;
  vec3 N = normalize(vN), V = normalize(-vP); vec3 pic = texture2D(uPic, vO * uSq.w).rgb; pic = mix(pic, texture2D(uFine, clamp(b, 0., 1.)).rgb, inside * smoothstep(.0, .35, uZoom)); 
  if (vSd < .5) pic = vec3(.55, .22, .34) * (.7 + .3 * pic); 
  vec3 c = lit(pic, N, V, vK, vY, 1., 1., 1., 0., .10);
  float x = vO.x * uSq.w, ln = uFound * 1.08 - .04, on = step(.002, uFound) * step(uFound, .998); c *= 1. - .30 * uOnly - on * .12 * step(ln, x); c += on * vec3(.10, .75, .70) * (exp(-abs(x - ln) * 260.) * 1.6 + exp(-max(ln - x, 0.) * 26.) * step(x, ln) * .28);
  // the cut: a bright point that runs round the square and leaves a line
  float w = max(fwidth(b.x), fwidth(b.y)), rim = 1. - smoothstep(w * 1.2, w * 2.6 + .0016, abs(out1)); vec2 d = b - .5; float an = d.y < -abs(d.x) ? .125 + d.x * .25 : d.x > abs(d.y) ? .375 + d.y * .25 : d.y > abs(d.x) ? .625 - d.x * .25 : .875 - d.y * .25; float at = min(uCut * 2.06, 1.03), run = step(.001, uCut) * smoothstep(0., .01, at - an);
  float hot = run * exp(-max(at - an, 0.) * 14.); c = mix(c, vec3(.10, .62, .58) * 1.5 + vec3(1.2, 1.1, .9) * hot * 2., rim * run * (1. - go * .999)); c += exp(-abs(out1) * 60.) * run * vec3(.05, .4, .38) * (.25 + hot) * (1. - go);
  c = mix(c, c * .30, uOnly); gl_FragColor = fin(c, 1.);
}`;
  const G = new THREE.Group(); set.group.add(G); const top = 0, sl = LK.show(set, new THREE.Mesh(new THREE.BoxGeometry(side, 5, side)), soft => LK.mat(set, VERT, FRAG, U, { defines: soft ? { DISSOLVE: 1 } : {} })); sl.name = 'slice'; sl.position.y = -2.5; G.add(sl);
  const gl = LK.show(set, new THREE.Mesh(new THREE.BoxGeometry(side + 90, 11, side + 90)), soft => glassMat(set, soft)); gl.name = 'glass'; gl.position.y = -10.6; gl.renderOrder = -1; G.add(gl);
  // a light at every cell found
  const g = new THREE.InstancedBufferGeometry(), ico = new THREE.IcosahedronGeometry(1, 2); g.setAttribute('position', ico.attributes.position); { const p = new Float32Array(4 * n), r = K.rng(8); for (let i = 0; i < n; i++) p.set([cell[3 * i], cell[3 * i + 1], 1.55 + .35 * r(), r()], 4 * i); g.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 4)); g.instanceCount = n; } ico.dispose();
  const dots = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, `attribute vec4 iP; uniform vec4 uSq; uniform float uFound, uCut; varying vec3 vN, vP; varying float vF; void main() { float x = iP.x * uSq.w, ln = uFound * 1.08 - .04, k = clamp((ln - x) * 26., 0., 1.); vF = exp(-max(ln - x, 0.) * 26.); vec2 e = abs((iP.xy - uSq.xy) * uSq.z - .5); float go = clamp(uCut * 2. - 1., 0., 1.); if (max(e.x, e.y) > .5) k *= 1. - smoothstep(.0, .6, go - .3 * iP.w); k = k * (1. + .9 * sin(k * 3.1416)); vec4 mv = modelViewMatrix * vec4(vec3(iP.x - ${mid.toFixed(3)}, iP.z * .5, iP.y - ${mid.toFixed(3)}) + position * iP.z * 1.35 * k, 1.); gl_Position = projectionMatrix * mv; vP = mv.xyz; vN = normalMatrix * position; }`,
    `uniform float uA; varying vec3 vN, vP; varying float vF; ${LK.GLSL.FIN} void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  float f = max(dot(normalize(vN), normalize(-vP)), 0.); vec3 c = mix(vec3(.10, .72, .66), vec3(.95, .97, 1.), .30 + .35 * f * f) * (.55 + 1.5 * f * f) * (1. + vF * 1.2); gl_FragColor = fin(c, 1.); }`, U, { defines: soft ? { DISSOLVE: 1 } : {} })); dots.name = 'cells found'; G.add(dots);
  const st = k => k * k * (3 - 2 * k), c0 = [sq[0] + sq[2] / 2 - mid, sq[1] + sq[2] / 2 - mid];
  return Object.assign(set, {
    params: { slice_a: 0, slice_found: 0, slice_zoom: 0, slice_cut: 0, slice_only: 0 }, n,
    update(S) { const z = st(clamp(S.slice_zoom, 0, 1)), k = Math.exp(lerp(Math.log(SLICE_UM), Math.log(LAND_UM), z)), q = (k - SLICE_UM) / (LAND_UM - SLICE_UM); G.scale.setScalar(k); G.position.set(-c0[0] * k * q, 0, -c0[1] * k * q); U.uFound.value = S.slice_found; U.uZoom.value = z; U.uCut.value = S.slice_cut; U.uOnly.value = S.slice_only; dots.visible = S.slice_found > .001; gl.visible = S.slice_cut < .52; },
    anchors: { patch: [c0[0] * SLICE_UM, .02, c0[1] * SLICE_UM], edge: [0, .02, mid * SLICE_UM], vein: [-.02, .05, .02] },
    cam: { default: [-12, 46, 3.9, 0, .02, 0], low: [-30, 24, 3.0, 0, .04, 0], flat: [0, 62, 3.4, 0, 0, 0], near: [-10, 40, 2.4, 0, 0, 0] },
    controls: [], explore() { return {}; },
  });
};
SETS.slice.prep = () => LK.need('slice', 'land') && LK.pics('slice', [['pic', { srgb: 1 }]]) && LK.pics('land', [['pic', { srgb: 1 }]]);
