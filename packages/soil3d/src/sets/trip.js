// The way itself (trip_at: seconds along it) and its instrument, the engine's ruler (wayRuler: tools/engine/SPEC.md, "The film layer"): a ruler that is true at what you look at, a
// ladder of powers of ten from a field to an enzyme with a few things at their true sizes on it (their names: text.json, mark.*), and how fast time runs here (pace.*).
const RULER = wayRuler(TRIP, {
  marks: [['hill', 877], ['tree', 11], ['wheat', .92], ['grain', .0032], ['root', 4.2e-4], ['hair', 1.2e-5], ['archaeon', 7.8e-7], ['enzyme', 1e-8]],
  tempo: TEMPO, top: 4, bot: -9,
  hide: [[MARK.crowd, MARK.light]],   // (the crowd of lights has no length)
});
SETS.trip = K => { return RULER.set(K); };
SETS.trip.prep = ms => RULER.prep(ms) && FX.prep(ms);
SETS.trip.fit = RULER.fit;
