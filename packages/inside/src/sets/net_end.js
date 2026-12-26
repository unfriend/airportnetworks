// The nerve's ending on the muscle as a network (net_small.js): in the frame of The living muscle's own ending (mu_gap.js: x along the fibre, y out of its skin, its cut seen from +z), at the bubble that stands in front of
// the others: the nerve's proteins above, those of the felt between, those of the muscle's skin and what lies under it below.
SETS.net_end = function (K) {
  const { THREE } = K, a = MODELS.arr('gap', 'sites'), y = (a instanceof Int16Array ? a[1] / 16000 : a[1]) - .036, p = new THREE.Vector3(MODELS.meta('gap').hx, y, 0).multiplyScalar(1e-6).applyQuaternion(new THREE.Quaternion(...MU.gapQ)), at = MU.gapAt(), W = SETS.net_end.world;
  W.at = [at[0] + p.x, at[1] + p.y, at[2] + p.z]; return netSmallSet(K, { TRIP, name: 'net_end', net: 'ending', front: 60, world: W });
};
SETS.net_end.world = { unit: 1e-9, at: MU.gapAt(), q: MU.gapQ, lw: [-6.0, -6.2, -7.2, -7.4] };
SETS.net_end.prep = ms => SETS.gap.prep(ms);
