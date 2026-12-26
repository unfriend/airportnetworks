// The way itself (trip_at: seconds along it) and its instrument, the engine's ruler (wayRuler: tools/engine/SPEC.md, "The film layer"): a ruler that is true at what you look at, a
// ladder of powers of ten from the Earth to a protein with a few things at their true sizes on it (their names: text.json, mark.*), and how fast time runs here (pace.*).
const RULER = wayRuler(TRIP, {
  marks: [['earth', 12.742e6], ['hop', 7.6e6], ['vienna', 3e4], ['fog', 300], ['plane', 64], ['person', 1.7], ['nose', .05], ['spit', 2e-5], ['cell', 9e-6], ['virus', 1.2e-7], ['hook', 1.35e-8]],
  tempo: TEMPO, top: 7, bot: -9,
  hide: [[MARK.bare, MARK.fly + 2], [MARK.net, MARK.out]],   // (nothing has a length there: the map folded by days, the net of proteins)
  flat: [[MARK.wave + 5.5, MARK.bare + 1]],                  // (nor on the flat map, whose rings have their own kilometres)
});
SETS.trip = K => { return RULER.set(K); };
SETS.trip.prep = ms => RULER.prep(ms) && FX.prep();
SETS.trip.fit = RULER.fit;
