// The nerve's ending on the muscle as a network (net_small.js), on The living muscle's own ending as mu_gap.js lays it on our fibre: at the bubble that stands in front of the others. Machine's frame (models/net_small.mjs):
// x along the fibre, y out of its skin (0 on the muscle's; the gap is drawn wide on purpose, 140 for some 88 nm there, so that those who work in it have room; then the nerve). In the picture the fibre stands upright and the nerve lies left of it, so the net is laid so too: its own x to the right (into the muscle), its own y up the fibre; the nerve's own proteins and those at the net's lower end are drawn nearer to the story than they work.
// (One looks at the skin slantwise, down on it from the nerve's side, and at the muscle's cut face: who stands deeper in the muscle stands as much further out before that face, each at its true distance from the skin.)
SETS.net_end = function (K) { return netSmallSet(K, SETS.net_end.with()); };
SETS.net_end.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_end.with()); };
SETS.net_end.with = () => {
  const a = MODELS.arr('gap', 'sites'), hx = MODELS.meta('gap').hx, skin = (a instanceof Int16Array ? a[1] / 16000 : a[1]) - .036 - MODELS.meta('gap').cleft, bend = SETS.mu_gap.bend, p = bend([hx, skin, 0]), q = bend([hx, skin + .1, 0]), Q = new THREE.Quaternion(...MU.gapQ), at = MU.gapAt(), W = SETS.net_end.world, C = 140;
  const out = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), up = new THREE.Vector3(1, 0, 0), right = out.clone().negate(), face = new THREE.Vector3().crossVectors(right, up), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, face)), o = new THREE.Vector3(...p).multiplyScalar(1e-6).applyQuaternion(Q);
  W.at = [at[0] + o.x, at[1] + o.y, at[2] + o.z]; W.q = Q.multiply(turn).toArray(); return { TRIP, name: 'net_end', net: 'ending', front: 60, world: W, bend: (x, y, z) => [-y, x + 40, z - .12 * y], fill: [.4, 4], draw: p => [p[0] < -100 ? -100 + .35 * (p[0] + 100) : p[0], p[1] < -60 ? -60 + .5 * (p[1] + 60) : p[1], p[2]], eye: [[.59, 0, .80], [0, 1, 0]],
    bands: [{ x: [-100 + .35 * (100 - C), 0], y: [-200, 230], col: '#79dfb6', a: .30 }] };
};
SETS.net_end.world = { unit: 1e-9, at: MU.gapAt(), q: MU.gapQ, lw: [-5.88, -6.0, -7.45, -7.6] };
SETS.net_end.prep = ms => SETS.mu_gap.prep(ms);
