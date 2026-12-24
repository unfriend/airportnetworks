// The chip (data/chip.bin, src/models/chip.py): three crosses of aluminum on a dark crystal, in a line, q2, q1, q0 from the left; over each a
// winding line that reads it out, from below two lines, one for its pulses and one that shifts it. The pulses are the six gates of one
// round (QMATH's toolbox for the example network), played one after another; a cross glows as brightly as it is likely to be found a 1.
//   chip_t     gates played, 6 a round (as cube_t when cube_src is 1)      chip_on  the crosses glow (0 to 1)
//   chip_play  the pulses are drawn (0 to 1)       chip_name  one after another picked out (1 q2, 2 q1, 3 q0; 0 none)
//   chip_grow  it comes out of the dive (0 small to 1)                         chip_up  it stands upright, as in its holder (1), or lies (0)
SETS.chip = function (K) {
  if (!LK.need('chip') || !LK.pics('chip', [['sdf', {}]])) return null; const { clamp } = K, set = K.newSet('chip'), H = LK.file('chip'), G = LK.geo('chip', 'chip'), A = QW.net(QW.DEFAULT), GA = A.trotter.odd, T = QW.rounds(GA, QW.START, CUBE_ROUNDS), mo = QW.moment(), SD = H.side, QB = H.qubits;
  const body = LK.show(set, new THREE.Mesh(G), LK.metal(set, { s: G.userData.s, c: G.userData.c, fine: 30, def: { MILL: 1 } })); body.name = 'board, frame and wires';
  const U = { uS2: { value: LK.pic('chip', 'sdf') }, uP1: { value: LK.V3([0, 0, 0]) }, uPick: { value: LK.V3([0, 0, 0]) }, uL: { value: new Float32Array(6) }, uLp: { value: new Float32Array(6) }, uZZ: { value: new THREE.Vector2(0, 0) } };
  const g = new THREE.PlaneGeometry(SD, SD); g.rotateX(-Math.PI / 2); g.translate(0, .0012, 0);
  const RG = H.range.toFixed(5), HALF = (SD / 2).toFixed(5);
  const face = LK.show(set, new THREE.Mesh(g), soft => LK.mat(set, `varying vec3 vO, vE; varying vec2 vU; ${LK.GLSL.EYE} void main() { vO = position; vU = uv; vE = eyeOf(modelViewMatrix); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    `uniform float uA, uL[6], uLp[6]; uniform vec3 uP1, uPick; uniform vec2 uZZ; uniform sampler2D uS2; varying vec3 vO, vE; varying vec2 vU; ${LK.GLSL.FIN}${LK.GLSL.ENV}${LK.GLSL.GRAIN}
void main() {
#ifdef DISSOLVE
  if (grid(gl_FragCoord.xy) >= uA * 1.05) discard;
#endif
  vec2 uv = vec2(vU.x, 1. - vU.y); vec4 s = texture2D(uS2, uv); int idc = int(texelFetch(uS2, ivec2(uv * vec2(textureSize(uS2, 0))), 0).g * 255. + .5), id = idc >> 4; bool own = (idc & 8) != 0; float d = (s.r - .5) * ${RG}, w = max(length(vec2(dFdx(vO.x), dFdy(vO.x))) + length(vec2(dFdx(vO.z), dFdy(vO.z))), 1e-5) * .5, m = smoothstep(-w, w, d);
  vec3 V = normalize(vE - vO), N = vec3(0., 1., 0.); vec2 e = 1.5 / vec2(textureSize(uS2, 0)), gr = vec2(texture2D(uS2, uv + vec2(e.x, 0.)).r - texture2D(uS2, uv - vec2(e.x, 0.)).r, texture2D(uS2, uv + vec2(0., e.y)).r - texture2D(uS2, uv - vec2(0., e.y)).r); float edge = exp(-abs(d) / ${(.0032 * .62).toFixed(5)}); N = normalize(vec3(-gr.x * 6. * edge, 1., -gr.y * 6. * edge));
  vec4 g4 = grain(vO * 34.); float hole = 0., lod = clamp(1.3 - w * 420., 0., 1.); vec2 q = vO.xz / ${(.030 * .62).toFixed(5)}, h = abs(fract(q) - .5); vec2 far = abs(vO.xz); if (d > ${(.030 * .62).toFixed(5)} && max(far.x, far.y) < ${(1.58 * .62).toFixed(4)}) hole = (1. - smoothstep(.07, .07 + w * 60., max(h.x, h.y))) * lod * .7;
  float m0 = m; m *= 1. - hole; vec3 al = vec3(.80, .81, .83) * (1. + .05 * g4.x), si = vec3(.050, .062, .098); vec3 N2 = normalize(N + g4.yzw * .0035);
  vec3 c = shade(mix(si, al, m), 1., mix(.05, .16, m), N2, V, mix(.72, 1., m), 1., 1., vec3(0.), 0.) + mix(vec3(.0010, .0016, .0042), vec3(0.), m); c *= mix(1., .40 + .60 * smoothstep(.10, 1.1, c.g), max(m, step(.01, hole))) * (1. - .8 * hole);   // (a dark room over it)
 
  // light: a cross as likely as it is a 1; the pulses on their lines; between two crosses while they act on each other
  float gap = exp(-max(-d, 0.) / ${(.010 * .62).toFixed(5)}), on = own ? mix(gap * .85, .55 + .45 * smoothstep(0., ${(.010 * .62).toFixed(5)}, d), m0) : mix(gap * .85, .22 * exp(-max(d, 0.) / ${(.012 * .62).toFixed(5)}) * smoothstep(1., .80, s.r), m0) * (1. - hole);
  if (id >= 1 && id <= 3) { float p = id == 1 ? uP1.x : id == 2 ? uP1.y : uP1.z, k = id == 1 ? uPick.x : id == 2 ? uPick.y : uPick.z; c += on * (vec3(1., .47, .08) * p * p * 2.4 + vec3(1., .85, .6) * p * p * p * .7 + vec3(.08, .36, 1.) * k * .9); }
  if (id >= 4 && id <= 9) { int j = id - 4; float x = s.b, a = uL[j], z = uLp[j]; float env2 = exp(-pow((x - z) * 7., 2.)); if (a > 0. && x > .004) c += on * a * env2 * (.62 + .38 * cos((x - z) * 70.)) * (j < 3 ? vec3(1., .34, .10) : vec3(.10, .46, 1.)) * 4.6; }
  float zy = vO.z - ${(+QB[0][1]).toFixed(5)}; vec2 zx = vec2(vO.x - ${((QB[0][0] + QB[1][0]) / 2).toFixed(5)}, vO.x - ${((QB[1][0] + QB[2][0]) / 2).toFixed(5)}); vec2 zz = exp(-(zx * zx + zy * zy) * 900.); c += dot(zz, uZZ) * vec3(.20, .55, 1.) * 1.6 * (1. - .5 * m);
  gl_FragColor = fin(c, 1.);
}`, Object.assign({}, U), { defines: soft ? { DISSOLVE: 1 } : {} })); face.name = 'chip';
  const pos = i => [QB[i][0], .03, QB[i][1]];
  return Object.assign(set, {
    params: { chip_a: 0, chip_t: 0, chip_on: 0, chip_play: 0, chip_name: 0, chip_grow: 1, chip_up: 0 }, lens: .9,
    update(S) {
      QW.at(T, S.chip_t, mo); let p2 = 0, p1 = 0, p0 = 0; for (let c = 0; c < 8; c++) { if (c & 4) p2 += mo.p[c]; if (c & 2) p1 += mo.p[c]; if (c & 1) p0 += mo.p[c]; } U.uP1.value.set(p2, p1, p0).multiplyScalar(S.chip_on);
      const n = S.chip_name; U.uPick.value.set(clamp(1 - Math.abs(n - 1), 0, 1), clamp(1 - Math.abs(n - 2), 0, 1), clamp(1 - Math.abs(n - 3), 0, 1));
      // the gate being played: its pulse runs down its line and is spent on the cross
      const t = Math.max(0, S.chip_t), k = Math.floor(t) % GA.length, f = t - Math.floor(t), L = U.uL.value, Z = U.uLp.value, ga = GA[k]; L.fill(0); U.uZZ.value.set(0, 0); const amp = S.chip_play * clamp(f * 10, 0, 1) * clamp((1 - f) * 6, 0, 1);
      if (amp > 0) { for (const q of ga.qubits) { const j = (ga.type === 'RX' ? 0 : 3) + 2 - q; L[j] = amp; Z[j] = -.1 + 1.25 * Math.min(1, f * 1.35); } if (ga.type === 'RZZ') { const v = S.chip_play * Math.sin(Math.PI * clamp((f - .45) / .55, 0, 1)); if (ga.qubits.includes(2)) U.uZZ.value.x = v; else U.uZZ.value.y = v; } }
      const s = .05 + .95 * S.chip_grow; set.group.scale.setScalar(s); set.group.rotation.x = S.chip_up * Math.PI / 2; set.group.position.z = .014 * S.chip_up;
    },
    anchors: { q2: pos(0), q1: pos(1), q0: pos(2), middle: [0, 0, 0], line: [0, .05, -.88], xy: [-1.0, .03, 1.1] },
    cam: { default: [-14, 40, 2.9, 0, .02, .12], near: [-16, 38, 1.5, 0, 0, .02], close: [-20, 34, .72, 0, 0, .02], cubeUp: [-16, 24, 3.4, 0, .36, .05], work: [-20, 27, 2.45, 0, .27, 0], up: [-6, 3, .62, 0, 0, 0], flat: [0, 74, 3.2, 0, 0, .05], bond: [-34, 20, 1.5, -.3, 0, .9] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['near', 'The three qubits'], ['close', 'Close'], ['bond', 'The wires']] }],
    explore() { return { chip_grow: 1, chip_on: 1, chip_play: 1 }; },
    api: () => ({ gates: GA, T, moment: mo }),
  });
};
SETS.chip.prep = () => LK.need('chip') && LK.pics('chip', [['sdf', {}]]);
