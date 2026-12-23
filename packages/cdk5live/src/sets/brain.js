// The brain (src/models/brain.py, data/brain.bin): one skin in three states on the same corners: whole, smooth (brain_smooth: a brain that
// never folded) and thin (brain_thin: shrunken, as in Alzheimer's disease). In its grey matter the lamps: CDK5 going on and off
// (brain_on, 0 dark), stuck on red (brain_red). brain_zoom: 0 to 1 the dive into the grey matter at DIVE.
SETS.brain = function (K) {
  const { clamp } = K, set = K.newSet('brain'), F = LK.hi() ? 'brain_hi' : 'brain', H = LK.file(F), A = k => LK.array(F, k); set.back = 0; set.lens = .8; set.uMo = { value: new THREE.Vector2() };
  const g = LK.geo(F, 'brain'), n = H.meshes.brain.n, at = (k, w, norm) => new THREE.BufferAttribute(A(k), 4, norm);
  g.setAttribute('aP1', at('p1', 4, true)); g.setAttribute('aP2', at('p2', 4, true)); g.setAttribute('aN1', at('n1', 4, true)); g.setAttribute('aN2', at('n2', 4, true)); g.setAttribute('aL1', at('l1', 4, true)); g.setAttribute('aL2', at('l2', 4, true));
  const skin = LK.show(set, new THREE.Mesh(g), LK.solid(set, { s: H.frame, morph: true, df: 34, sway: 0, grain: .34, pial: .5 })); skin.name = 'skin';
  const L = A('lamps'), m = L.length / 9, P = [0, 1, 2].map(k => { const o = new Float32Array(3 * m); for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = L[9 * i + 3 * k + j]; return o; });
  const lamps = LK.lamps(set, { pos: P[0], p1: P[1], p2: P[2], size: .085, pull: .05, seed: 11 }), u = lamps.userData.u, DIVE = [.42, .52, .52];
  return Object.assign(set, {
    params: { brain_a: 0, brain_smooth: 0, brain_thin: 0, brain_on: 0, brain_red: 0, brain_zoom: 0 },
    update(S) { set.uMo.value.set(clamp(S.brain_smooth, 0, 1), clamp(S.brain_thin, 0, 1)); u.uOn.value = clamp(S.brain_on, 0, 1); u.uRed.value = clamp(S.brain_red, 0, 1); LK.zoom(set, S.brain_zoom, DIVE); },
    anchors: { cortex: [.62, .62, .35], cerebellum: [.3, -.62, -.72], centre: [0, 0, 0] },
    cam: { default: [52, 12, 3.7, 0, -.03, 0], far: [24, 10, 4.6, 0, -.03, 0], side: [84, 6, 3.7, 0, -.03, 0], front: [8, 12, 3.7, 0, 0, 0], top: [40, 62, 3.9, 0, 0, 0], close: [48, 30, 1.7, .32, .32, .32], back: [150, 14, 3.8, 0, 0, 0] },
    controls: [{ key: 'state', label: 'The brain', options: [['whole', 'Healthy'], ['smooth', 'Never folded'], ['thin', 'Shrunken']] }, { key: 'lamps', label: 'CDK5', options: [['on', 'On and off'], ['red', 'Stuck on'], ['off', 'Hidden']] }, { key: 'view', label: 'View', options: [['default', 'Side'], ['front', 'Front'], ['top', 'Above'], ['back', 'Behind'], ['close', 'Close']] }],
    explore(c) { return { brain_smooth: c.state === 'smooth' ? 1 : 0, brain_thin: c.state === 'thin' ? 1 : 0, brain_on: c.lamps === 'off' ? 0 : 1, brain_red: c.lamps === 'red' ? 1 : 0 }; },
  });
};
SETS.brain.prep = () => LK.need(LK.hi() ? 'brain_hi' : 'brain');
