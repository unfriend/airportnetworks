// What ties a muscle fibre's skin to the felt outside and to the threads inside, as a network (net_small.js), on the cut that mu_skin.js draws and in its frame: x along the fibre (up in the picture), y into it (to the left), z out of the cut's face;
// 0 on the skin where the measured body sits in it. Every protein lies on its own part of the drawing (models/net_small.json, at)
SETS.net_skin = function (K) { return netSmallSet(K, SETS.net_skin.with()); };
SETS.net_skin.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_skin.with()); };
SETS.net_skin.with = () => ({ TRIP, name: 'net_skin', net: 'skin', front: 26, big: 1.3, hold: [.24, .26], whole: true, rest: .75, fine: .33, all: true, eye: [[0, -1, 0], [1, 0, 0]], world: SETS.net_skin.world });
SETS.net_skin.world = { unit: 1e-9, at: MU.skin.at, q: MU.skin.q, lw: [-6.1, -6.2, -7.85, -8.0] };
SETS.net_skin.prep = ms => SETS.mu_skin.prep(ms);
