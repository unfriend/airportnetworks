// The nerve's ending on the muscle as a network (net_small.js), over the gap that mu_gap.js draws, opposite the mouth of a fold. Machine's frame (models/net_small.mjs): x along the fibre, y out of its skin (0 on the muscle's), z to the
// eye: the ending's own frame (MUE, mu_end.js), so the muscle's proteins lie under the gap and the nerve's over it, as in the picture. The gap is drawn wide on purpose, 140 for some 50 nm, so that those who work in it have room: the
// middle of the drawn one lies on the middle of the real one. The nerve's own proteins and those at the net's far end are drawn nearer to the story than they work.
SETS.net_end = function (K) { return netSmallSet(K, SETS.net_end.with()); };
SETS.net_end.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_end.with()); };
SETS.net_end.with = () => { const C = 140, over = y => (y > 100 ? 100 + .35 * (y - 100) : y);
  return { TRIP, name: 'net_end', net: 'ending', front: 60, world: SETS.net_end.world, bend: (x, y, z) => [x + 40, y, z], fill: [.4, 4], draw: p => [p[0] < -60 ? -60 + .5 * (p[0] + 60) : p[0], over(p[1]), p[2]], eye: [[1, 0, 0], [0, .94, -.34]],
    bands: [{ x: [-200, 230], y: [0, over(C)], col: '#79dfb6', a: .30 }] }; };
SETS.net_end.world = { unit: 1e-9, at: MUE.at.map((v, i) => v - 57e-9 * MU.out[i]), q: MUE.q, lw: [-5.88, -6.0, -7.45, -7.6] };
SETS.net_end.prep = ms => SETS.mu_gap.prep(ms);
