// The refrigerator (data/fridge.bin, src/models/fridge.py): an open dilution refrigerator hanging from its flange, six plates, each colder
// than the one above, the coax lines from plate to plate, and at the very bottom the chip in its copper holder.
//   fridge_lit   which plate is picked out (0 the flange to 5 the coldest; the others stay darker)      fridge_dim  how much darker (0 to 1)
//   fridge_pulse seconds the microwave pulses have been running down the lines to the chip (0: none)
//   fridge_zoom  the dive into the chip (0 to 1)
SETS.fridge = function (K) {
  if (!LK.need('fridge')) return null; const { clamp } = K, set = K.newSet('fridge'), H = LK.file('fridge'), G = LK.geo('fridge', 'fridge'), PL = H.plates, C = H.chip, room = set.uRoom = { value: new Float32Array(16).fill(1) };
  const gold = [1.0, .695, .285], tint = [[.84, .845, .85], [.93, .91, .87], gold, gold, gold, gold], body = LK.show(set, new THREE.Mesh(G), LK.metal(set, { s: G.userData.s, c: G.userData.c, fine: 14, plates: PL, tint })); body.name = 'refrigerator';
  // the pulses: short sparks of light on their way down the lines, small and close together, a little lead between one line and the next
  const L = H.lines, NP = 7, pg = new THREE.BufferGeometry(), a = new Float32Array(3 * L.length * NP), b = new Float32Array(2 * L.length * NP), q = QMATH.rng(8); L.forEach((p, i) => { const o = q(); for (let k = 0; k < NP; k++) { const j = i * NP + k; a.set([p[0], 0, p[1]], 3 * j); b.set([o * 1.4 + (i % 3) * .05, k / NP], 2 * j); } });
  pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(b, 2)); const UP = { uPu: { value: 0 }, uY: { value: new THREE.Vector2(PL[0][0], PL[5][0]) } };
  const sparks = LK.show(set, new THREE.Points(pg), () => { const m = LK.mat(set, `attribute vec2 aS; uniform float uHalf, uPu, uA; uniform vec2 uY; varying vec4 vC; void main() { float t = fract((uPu - aS.x) / 1.6), on = step(aS.x, uPu), s = t * 1.12 - .016 * aS.y - .02; vec3 p = position; p.y = mix(uY.x, uY.y, s); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; float hd = 1. - aS.y; gl_PointSize = clamp(.021 * (.45 + .55 * hd) * length(modelViewMatrix[0].xyz) * projectionMatrix[1][1] * uHalf / max(-mv.z, 1e-3), 1.5, 90.); vC = vec4(vec3(1., .62, .28) * .8, .8) * uA * on * hd * hd * step(0., s) * step(s, 1.); }`,
    'varying vec4 vC; uniform float uFin; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1. || vC.a <= 0.) discard; vec3 c = vC.rgb * (exp(-d * d * 9.) * 1.6 + .25 * (1. - d)) + vec3(1.) * vC.a * .8 * exp(-d * d * 40.); gl_FragColor = vec4(uFin > .5 ? min(c, vec3(1.)) : c * 2., 0.); }', UP); m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor; return m; }); sparks.name = 'pulses'; sparks.renderOrder = 5;
  const py = i => PL[i][0], pl = i => [PL[i][1] * .86, PL[i][0] + .02, PL[i][1] * .5];
  return Object.assign(set, {
    params: { fridge_a: 0, fridge_lit: -1, fridge_dim: 0, fridge_pulse: 0, fridge_zoom: 0 }, lens: .8,
    update(S) {
      const lit = S.fridge_lit, dm = S.fridge_dim; for (let i = 0; i < 9; i++) { const near = clamp(1 - Math.abs(lit - Math.min(i, 5)), 0, 1); room.value[i] = i === 6 ? 1 - .45 * dm : 1 - .82 * dm * (1 - near) + .28 * dm * near; }
      LK.zoom(set, S.fridge_zoom, C, 22); UP.uPu.value = S.fridge_pulse; sparks.visible = S.fridge_pulse > 0;
    },
    anchors: Object.fromEntries([['p0', pl(0)], ['p1', pl(1)], ['p2', pl(2)], ['p3', pl(3)], ['p4', pl(4)], ['p5', pl(5)], ['chip', [C[0], C[1], C[2]]], ['chipL', [C[0] + .10, C[1] + .10, C[2] + .05]], ['middle', [0, 0, 0]]]),
    cam: { default: [-24, 6, 5.2, 0, .06, 0], low: [-32, -16, 3.0, 0, -.25, 0], top: [-18, 14, 3.6, 0, .85, 0], k50: [-20, 9, 2.0, 0, py(1), 0], k4: [-26, 9, 1.9, 0, py(2), 0], still: [-30, 9, 1.7, 0, py(3), 0], cp: [-34, 8, 1.55, 0, py(4), 0], mxc: [-30, 6, 1.45, 0, py(5) - .06, 0], holder: [-22, 3, 1.05, 0, C[1] + .08, 0], chip: [-6, 3, .62, 0, 0, 0], shaft: [-24, 38, 2.6, 0, .2, 0] },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Whole'], ['k4', '4 kelvin'], ['mxc', 'The coldest plate'], ['holder', 'The chip'], ['low', 'From below']] }, { key: 'pulse', label: 'Pulses', options: [['off', 'Off'], ['on', 'On']] }],
    explore(c) { return { fridge_lit: -1, fridge_dim: 0, fridge_zoom: 0 }; },
    api: () => ({ plates: PL }),
  });
};
SETS.fridge.prep = () => LK.need('fridge');
