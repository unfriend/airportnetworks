// One real nerve cell and its real neighbours (src/models/neuron.py; H01, Shapson-Coe et al. 2024): neuron_wood: how much of the
// neighbours is there; neuron_on: the lamps on its skin, at its real synapses (CDK5 where it should be, going on and off); neuron_red: they turn
// red; neuron_loose: 0 to 1 the red ones leave the branches for the body and the nucleus; neuron_nuc: the body glassy, its nucleus seen.
// The page takes the finer models (data/neuron_hi.bin, wood_hi.bin), a headset the lighter.
SETS.neuron = function (K) {
  const { clamp } = K, set = K.newSet('neuron'), mood = set.uMood = { value: new THREE.Vector2(1, 1) }, hi = LK.hi() ? '_hi' : '', H = LK.file('neuron' + hi), W = LK.file('wood' + hi); set.lens = .7; set.uHz = { value: new THREE.Vector4(3.0, .34, .8, 0) };
  const at = H.at, hero = LK.show(set, new THREE.Mesh(LK.geo('neuron' + hi, 'hero')), LK.solid(set, { s: H.frame, df: 260, sway: 0, fat: .42 })); hero.name = 'hero';
  // the neighbours: their own set in the engine's eyes no more than a part here, with a fade of their own
  const wood = K.newSet('wood'); wood.uHz = set.uHz; wood.group.name = 'wood'; const wm = LK.show(wood, new THREE.Mesh(LK.geo('wood' + hi, 'wood')), LK.solid(wood, { s: W.frame, df: 200, sway: 0, fat: .55, glassy: true })); wm.name = 'neighbours'; set.group.add(wood.group);
  const S0 = LK.array('neuron' + hi, 'syn'), n = Math.min(900, S0.length / 3), P = S0.slice(0, 3 * n), Q = new Float32Array(3 * n), D = new Float32Array(n), r = K.rng(5);
  // where each goes when it is loose: along the inside of its branch to the body, then into it (two of three) or into the nucleus; the way
  // is a tree of points, each with the next one towards the body (way: x, y, z, next; dn: how far it still is)
  const way = LK.array('neuron' + hi, 'way'), from = LK.array('neuron' + hi, 'from'), nw = way.length / 4, dn = new Float32Array(nw), cur = new Int32Array(n), far = new Float32Array(n), DOOR = .020;
  for (let k = 1; k < nw; k++) { const q = way[4 * k + 3]; dn[k] = dn[q] + Math.hypot(way[4 * k] - way[4 * q], way[4 * k + 1] - way[4 * q + 1], way[4 * k + 2] - way[4 * q + 2]); }
  for (let i = 0; i < n; i++) { const u = K.unit(r), k = Math.cbrt(r()), nu = r() < .4, s = nu ? .0125 : .026; Q.set([at[0] + u[0] * k * s, at[1] + u[1] * k * s * 1.25 + (nu ? .002 : .008), at[2] + u[2] * k * s], 3 * i); cur[i] = from[i]; const f = from[i]; far[i] = dn[f] + Math.hypot(P[3 * i] - way[4 * f], P[3 * i + 1] - way[4 * f + 1], P[3 * i + 2] - way[4 * f + 2]); D[i] = Math.min(1, far[i] / .8) * .8 + .2 * r(); }
  const lamps = LK.lamps(set, { pos: P.slice(), size: .028, pull: .006, seed: 5, min: 2.5 }), u = lamps.userData.u, pa = lamps.geometry.attributes.position; let last = -1;
  const ez = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  // lamp i, k of its way done (k 0: at its synapse; 1: at its place in the body): where on the tree it is
  function step(a, i, k) {
    const j = 3 * i, f = from[i]; if (k <= 0) { a[j] = P[j]; a[j + 1] = P[j + 1]; a[j + 2] = P[j + 2]; return; }
    const total = far[i] + .03, left = total * (1 - k), d = left - .03; let c = cur[i];   // (d: how far to the body's middle, along the way)
    if (d > dn[f]) { const x = far[i] - dn[f], q = x > 1e-6 ? clamp((d - dn[f]) / x, 0, 1) : 0; for (let e = 0; e < 3; e++) a[j + e] = way[4 * f + e] + (P[j + e] - way[4 * f + e]) * q; cur[i] = f; return; }
    const g = Math.max(d, DOOR); if (dn[c] < g) c = f; while (c > 0 && dn[way[4 * c + 3]] >= g) c = way[4 * c + 3]; cur[i] = c;
    const b = way[4 * c + 3], x = dn[c] - dn[b], q = x > 1e-6 && dn[c] > g ? clamp((g - dn[b]) / x, 0, 1) : 1, m = d < DOOR ? ez(1 - (d + .03) / (DOOR + .03)) : 0;
    for (let e = 0; e < 3; e++) { const w = way[4 * b + e] + (way[4 * c + e] - way[4 * b + e]) * q; a[j + e] = w + (Q[j + e] - w) * m; }
  }
  return Object.assign(set, {
    params: { neuron_a: 0, neuron_wood: 1, neuron_on: 0, neuron_red: 0, neuron_loose: 0, neuron_zoom: 0 },
    update(S) {
      const w = clamp(S.neuron_wood, 0, 1) * clamp(S.neuron_a, 0, 1); wood.setAlpha(w); wood.group.visible = w > .004; u.uOn.value = clamp(S.neuron_on, 0, 1); u.uRed.value = clamp(S.neuron_red, 0, 1); LK.zoom(set, S.neuron_zoom, at);
      const l = clamp(S.neuron_loose, 0, 1); if (l !== last) { last = l; const a = pa.array; for (let i = 0; i < n; i++) step(a, i, ez(clamp((l * 1.6 - D[i] * .6), 0, 1))); pa.needsUpdate = true; } const heap = ez((l - .45) / .5), on = clamp(S.neuron_on, 0, 1); u.uOn.value = on * (1 - .62 * heap); set.uLamp.value.set(at[0], at[1] + .004, at[2], .16); const red = heap * on * clamp(S.neuron_red, 0, 1); set.uLampC.value.set(1.9, .05, .035).multiplyScalar(red); mood.value.set(1 - .62 * red, 1 - .45 * red);   // (gathered, they light the body red from inside)
    },
    anchors: { body: [at[0], at[1] - .02, at[2] + .04], trunk: [at[0], at[1] + .3, at[2]], thorns: [.1714, -.4625, -.0285] },
    cam: { default: [6, 4, 3.9, 0, .06, 0], wood: [-22, 2, 4.4, .25, .2, 0], whole: [8, 2, 4.15, 0, .15, 0], body: [20, 2, .62, 0, at[1] + .03, 0], heart: [24, 3, .30, 0, at[1] + .012, 0], thorns: [14, 4, .30, .12, at[1] - .01, 0], skirt: [16, -2, 1.25, 0, at[1], 0], nucleus: [24, 4, .22, 0, at[1] + .005, 0] },
    controls: [{ key: 'wood', label: 'Neighbours', options: [['1', 'Shown'], ['0', 'Hidden']] }, { key: 'state', label: 'CDK5', options: [['on', 'In place'], ['loose', 'Loose'], ['off', 'Hidden']] }, { key: 'view', label: 'View', options: [['default', 'Whole'], ['skirt', 'Nearer'], ['body', 'Cell body'], ['thorns', 'Thorns']] }],
    explore(c) { return { neuron_wood: +c.wood, neuron_on: c.state === 'off' ? 0 : 1, neuron_red: c.state === 'loose' ? 1 : 0, neuron_loose: c.state === 'loose' ? 1 : 0 }; },
  });
};
SETS.neuron.prep = () => (h => LK.need('neuron' + h, 'wood' + h))(LK.hi() ? '_hi' : '');
