// The way itself (trip_at: story seconds along it) and its ruler: true at what you look at, with a ladder of powers of ten beside it.
// CHANGE: marks, six to eleven things you know, the largest first, in metres (their names: text.json, mark.<key>); top and bot, the ladder's powers of ten.
const RULER = wayRuler(TRIP, { marks: [['paper', 1e-4], ['cell', 7.82e-6], ['bug', 1e-6], ['virus', 1.2e-7], ['globin', 6.4e-9], ['haem', 1.4e-9]], tempo: TEMPO, top: -3, bot: -9 });
SETS.trip = K => { return RULER.set(K); };
SETS.trip.prep = ms => RULER.prep(ms) && FX.prep(ms);
SETS.trip.fit = RULER.fit;
