// The map of proteins in the airway cell (net_map.js): a set of the nose's wing (src/wings/nose.mjs), over the flu story's own cell and in its frame.
SETS.net_map = K => netMapSet(K, { TRIP, cell: 'airway', world: SETS.net_map.world });
SETS.net_map.bits = function* (K) { return yield* netMapSet.bits(K, { TRIP, cell: 'airway', world: SETS.net_map.world }); };
SETS.net_map.world = { unit: 1e-6, at: WORLD.SITE, lw: [-4.3, -4.55, -6.0, -6.25] };
SETS.net_map.prep = ms => NETPROT.load(ms);
