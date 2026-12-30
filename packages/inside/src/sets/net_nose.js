// The map of proteins in the airway cell (net_map.js): a set of the nose's wing (src/wings/nose.mjs), over the flu story's own cell and in its frame.
SETS.net_map = function (K) { return netMapSet(K, SETS.net_map.with()); };
SETS.net_map.bits = function* (K) { return yield* netMapSet.bits(K, SETS.net_map.with()); };
SETS.net_map.with = () => ({ TRIP, cell: 'airway', world: SETS.net_map.world, fill: { at: [.6, -13, 0], grow: .058 }, ahead: .1, core: [0, 0, 3.95], rise: 2.4,
  // (the cell and its nucleus are one flat cut (sets/ns_nuc.js): everybody lies just before its face, the nearer the nearer. The cut is not pushed back in depth for them: in a headset, whose near plane is a centimetre off, it fell behind the far one and was gone)
  put(q, inside, C, tall) { if (!inside) { q[2] = .12 + .06 * Math.max(-6, Math.min(0, q[2] + .3)) + .36; return; } const x = (q[0] - C[0]) / C[3], y = (q[1] - C[1]) / C[3] / tall, d = Math.hypot(x, y), k = d > .97 ? .97 / d : 1; q[0] = C[0] + C[3] * x * k; q[1] = C[1] + C[3] * tall * y * k; q[2] = .30 + .18 * Math.max(-1, Math.min(1, (q[2] - C[2]) / C[3])); } });
SETS.net_map.world = { unit: 1e-6, at: WORLD.SITE, lw: [-4.3, -4.55, -6.0, -6.25] };
SETS.net_map.prep = ms => NETPROT.load(ms);
// The gate of the nucleus (net_small.js), on the one the way ends at (sets/ns_nuc.js), cut across as it stands there: y along its channel, out of the nucleus, 0 between the two skins (33 nm over the plates' own middle); z out of the cut, towards the eye. It lies in the cut's own plane and is only drawn before it (front): standing out of it, it was seen larger than the gate and lower.
SETS.net_small = function (K) { return netSmallSet(K, SETS.net_small.with()); };
SETS.net_small.with = () => ({ TRIP, net: 'gate', world: SETS.net_small.world, front: 80 });
SETS.net_small.bits = function* (K) { return yield* netSmallSet.bits(K, SETS.net_small.with()); };
SETS.net_small.world = { unit: 1e-9, at: TRIP.at(1.3e-6, -12.827e-6, .065e-6), q: [0, 0, 0, 1], lw: [-5.7, -5.95, -12, -12] };
