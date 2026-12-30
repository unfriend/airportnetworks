// The map of proteins in the airway cell (net_map.js): a set of the nose's wing (src/wings/nose.mjs), over the flu story's own cell and in its frame.
SETS.net_map = function (K) { return netMapSet(K, SETS.net_map.with()); };
SETS.net_map.bits = function* (K) { return yield* netMapSet.bits(K, SETS.net_map.with()); };
// (way: where the path's nine ought to stand, micrometres: from the cell's wall on the left up and over the nucleus and in from the right; low enough that the view need not lean up to where the cell's skin and all the hairs on it would be drawn)
SETS.net_map.with = () => ({ TRIP, cell: 'airway', world: SETS.net_map.world, fill: { at: [.6, -13, 0], grow: .058 }, ahead: .1, core: [0, 0, 3.95],
  // (the cell is a flat cut, its nucleus half a ball on it: who is at home in the nucleus lies on that ball, all others just before the cut's face, the nearer the nearer. The cut is not pushed back in depth for them: in a headset, whose near plane is a centimetre off, it fell behind the far one and was gone)
  put(q, inside, C, tall) { if (!inside) { q[2] = .12 + .06 * Math.max(-6, Math.min(0, q[2] + .3)) + .36; return; } const x = (q[0] - C[0]) / C[3], y = (q[1] - C[1]) / C[3] / tall, d = Math.hypot(x, y), k = d > .97 ? .97 / d : 1; q[0] = C[0] + C[3] * x * k; q[1] = C[1] + C[3] * tall * y * k; q[2] = C[2] + C[3] * 1.015 * Math.sqrt(1 - Math.min(.94, d * d)) + .03; },
  way: [[-4.3, -14.2, .3], [-3.9, -11.3, .3], [-2.5, -9, .3], [.2, -8, .3], [2.8, -8.6, .3], [4.2, -10.6, .3], [4.1, -13, .3], [2.6, -15, 3], [.3, -16.8, 3.2]] });
SETS.net_map.world = { unit: 1e-6, at: WORLD.SITE, lw: [-4.3, -4.55, -6.0, -6.25] };
SETS.net_map.prep = ms => NETPROT.load(ms);
// The gate of the nucleus (net_small.js), at the one of the flu story's gates the way ends at: y along its channel, out of the nucleus; z towards the eye, which looks at it from the side there.
SETS.net_small = function (K) { return netSmallSet(K, SETS.net_small.with()); };
SETS.net_small.with = () => ({ TRIP, net: 'gate', world: SETS.net_small.world, front: 62, fill: [.5, 2] });
SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); };
{
  const y = new THREE.Vector3(.0815716, .81688651, .57100132), e = new THREE.Vector3(0, -.342, .940), z = e.addScaledVector(y, -e.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  SETS.net_small.world = { unit: 1e-9, at: TRIP.at(1.5e-6, -13.2e-6, 1.35e-6), q: [q.x, q.y, q.z, q.w], lw: [-5.7, -5.95, -12, -12] };
}
