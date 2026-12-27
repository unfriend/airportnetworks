// The heart's engine as a network (net_small.js): in the frame of the broken rod's threads (ht_rods.js), one half of a sarcomere, from the disc to the middle line. The discs come nearer with the beat, and those who stand on them come along.
SETS.net_small = function (K) { return netSmallSet(K, SETS.net_small.with()); };
SETS.net_small.with = () => ({ TRIP, net: 'heart', front: 90, world: SETS.net_small.world, bands: [{ x: [-1155, -1045], y: [-480, 480], z: 100, col: '#c3b8ff', a: .34, say: 'the disc', m: 1 }, { x: [-45, 45], y: [-480, 480], z: 100, col: '#7fe0b4', a: .30, say: 'the middle line' }], pull: (t, lw) => 1100 - 1000 * HT.beat(t, lw)[0] });
SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); };
SETS.net_small.world = Object.assign({}, SETS.ht_rods.world, { lw: [-5.55, -5.75, -7.45, -7.6] });
