// One real nerve cell and its real neighbours (src/models/neuron.py; H01, Shapson-Coe et al. 2024): neuron_wood: how much of the
// neighbours is there; neuron_on: the lamps on its skin, at its real synapses (CDK5 where it should be, going on and off); neuron_red: they turn
// red; neuron_loose: 0 to 1 the red ones leave the branches for the body and the nucleus; neuron_nuc: the body glassy, its nucleus seen.
// The page takes the finer models (data/neuron_hi.bin, wood_hi.bin), a headset the lighter.
const NEURON_HI = () => !/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent);
SETS.neuron = function (K) {
  const { clamp } = K, set = K.newSet('neuron'), hi = NEURON_HI() ? '_hi' : '', H = LK.file('neuron' + hi), W = LK.file('wood' + hi); set.lens = .7; set.uHz = { value: new THREE.Vector4(3.0, .34, .8, 0) };
  const at = H.at, hero = LK.show(set, new THREE.Mesh(LK.geo('neuron' + hi, 'hero')), LK.solid(set, { s: H.frame, df: 260, sway: 0 })); hero.name = 'hero';
  // the neighbours: their own set in the engine's eyes no more than a part here, with a fade of their own
  const wood = K.newSet('wood'); wood.uHz = set.uHz; wood.group.name = 'wood'; const wm = LK.show(wood, new THREE.Mesh(LK.geo('wood' + hi, 'wood')), LK.solid(wood, { s: W.frame, df: 200, sway: 0 })); wm.name = 'neighbours'; set.group.add(wood.group);
  const S0 = LK.array('neuron' + hi, 'syn'), n = Math.min(900, S0.length / 3), P = S0.slice(0, 3 * n), Q = new Float32Array(3 * n), D = new Float32Array(n), r = K.rng(5);
  // where each goes when it is loose: into the body (two of three) or the nucleus; the far ones set out last
  for (let i = 0; i < n; i++) { const u = K.unit(r), k = Math.cbrt(r()), nu = r() < .4, s = nu ? .0125 : .026; Q.set([at[0] + u[0] * k * s, at[1] + u[1] * k * s * 1.25 + (nu ? .002 : .008), at[2] + u[2] * k * s], 3 * i); D[i] = Math.min(1, Math.hypot(P[3 * i] - at[0], P[3 * i + 1] - at[1], P[3 * i + 2] - at[2]) / .75); }
  const lamps = LK.lamps(set, { pos: P.slice(), size: .034, pull: .006, seed: 5, min: 2.5 }), u = lamps.userData.u, pa = lamps.geometry.attributes.position; let last = -1;
  const ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  return Object.assign(set, {
    params: { neuron_a: 0, neuron_wood: 1, neuron_on: 0, neuron_red: 0, neuron_loose: 0, neuron_zoom: 0 },
    update(S) {
      const w = clamp(S.neuron_wood, 0, 1) * clamp(S.neuron_a, 0, 1); wood.setAlpha(w); wood.group.visible = w > .004; u.uOn.value = clamp(S.neuron_on, 0, 1); u.uRed.value = clamp(S.neuron_red, 0, 1); LK.zoom(set, S.neuron_zoom, at);
      const l = clamp(S.neuron_loose, 0, 1); if (l !== last) { last = l; const a = pa.array; for (let i = 0; i < n; i++) { const k = ez((l * 1.7 - D[i] * .7) / 1); for (let j = 0; j < 3; j++) a[3 * i + j] = P[3 * i + j] + (Q[3 * i + j] - P[3 * i + j]) * k; } pa.needsUpdate = true; }
    },
    anchors: { body: [at[0], at[1] - .02, at[2] + .04], trunk: [at[0], at[1] + .3, at[2]], thorns: [.2, -.44, 0] },
    cam: { default: [6, 4, 3.9, 0, .06, 0], wood: [-22, 2, 4.4, .25, .2, 0], whole: [8, 2, 3.7, 0, .12, 0], body: [20, 2, .62, 0, at[1] + .03, 0], thorns: [14, 4, .30, .12, at[1] - .01, 0], skirt: [16, -2, 1.25, 0, at[1], 0], nucleus: [24, 4, .22, 0, at[1] + .005, 0] },
    controls: [{ key: 'wood', label: 'Neighbours', options: [['1', 'Shown'], ['0', 'Hidden']] }, { key: 'state', label: 'CDK5', options: [['on', 'In place'], ['loose', 'Loose'], ['off', 'Hidden']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['skirt', 'Nearer'], ['body', 'Cell body'], ['thorns', 'Thorns']] }],
    explore(c) { return { neuron_wood: +c.wood, neuron_on: c.state === 'off' ? 0 : 1, neuron_red: c.state === 'loose' ? 1 : 0, neuron_loose: c.state === 'loose' ? 1 : 0 }; },
  });
};
SETS.neuron.prep = () => (h => LK.need('neuron' + h, 'wood' + h))(NEURON_HI() ? '_hi' : '');
