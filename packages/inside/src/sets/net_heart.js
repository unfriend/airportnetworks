// The heart's engine as a network (net_small.js): in the frame of the broken rod's threads (ht_rods.js), one half of a sarcomere, from the disc to the middle line. The discs come nearer with the beat, and those who stand on them come along.
SETS.net_small = function (K) { return netSmallSet(K, { TRIP, net: 'heart', front: 90, world: SETS.net_small.world, pull: (t, lw) => 1100 - 1000 * HT.beat(t, lw)[0] }); };
SETS.net_small.world = Object.assign({}, SETS.ht_rods.world, { lw: [-5.0, -5.2, -6.7, -6.95] });
