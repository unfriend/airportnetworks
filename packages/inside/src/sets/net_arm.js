// The arm's engine as a network (net_small.js): as the heart's (net_heart.js), over the threads of the arm's rod (mu_rods.js), whose sarcomere is 2.6 thousandths of a millimetre long at rest.
SETS.net_small = function (K) { return netSmallSet(K, SETS.net_small.with()); };
SETS.net_small.with = () => ({ TRIP, net: 'arm', front: 90, world: SETS.net_small.world, bands: [{ x: [-1355, -1245], y: [-480, 480], z: 100, col: '#c3b8ff', a: .38, say: 'the disc', m: 1, at: [-1300, -500, 100], side: 1 }, { x: [-45, 45], y: [-480, 480], z: 100, col: '#7fe0b4', a: .34, say: 'the middle line', at: [0, -500, 100], side: 1 }], pull: (t, lw) => 1300 * (1 - MU.beat(t, lw)[0]) });
SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); };
SETS.net_small.world = Object.assign({}, SETS.mu_rods.world, { lw: [-5.65, -5.72, -6.9, -7.0] });
