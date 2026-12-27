// The arm's engine as a network (net_small.js): as the heart's (net_heart.js), over the threads of the arm's rod (mu_rods.js), whose sarcomere is 2.6 thousandths of a millimetre long at rest.
SETS.net_small = function (K) { return netSmallSet(K, SETS.net_small.with()); };
SETS.net_small.with = () => ({ TRIP, net: 'arm', front: 90, world: SETS.net_small.world, pull: (t, lw) => 1300 * (1 - MU.beat(t, lw)[0]) });
SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); };
SETS.net_small.world = Object.assign({}, SETS.mu_rods.world, { lw: [-5.65, -5.72, -6.9, -7.0] });
