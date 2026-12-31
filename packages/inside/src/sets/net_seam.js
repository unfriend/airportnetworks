// The seam between two heart cells as a network (net_small.js), over the one corner of it that ht_seam.js draws in all its parts, and in its frame: x along the cells, y across them, 0 the corner where the seam turns; every protein lies on its own
// part of the drawing (models/net_small.json, at): the rivets' on the rivet, the ropes' where the thin threads end, the doors' at the rim of the field of doors.
SETS.net_seam = function (K) { return netSmallSet(K, SETS.net_seam.with()); };
SETS.net_seam.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_seam.with()); };
SETS.net_seam.with = () => ({ TRIP, name: 'net_seam', net: 'seam', front: 30, big: 1.3, hold: [.24, .26], rest: .7, fine: .26, all: true, world: SETS.net_seam.world });
SETS.net_seam.world = { unit: 1e-9, at: HT.seam.at, q: HT.seam.q, lw: [-5.85, -5.95, -7.25, -7.4] };
SETS.net_seam.prep = ms => SETS.ht_seam.prep(ms);
