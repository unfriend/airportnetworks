// The way itself (trip_at: story seconds along it) and its ruler: true at what you look at, with a ladder of powers of ten beside it (their names: text.json, mark.<key>).
const RULER = wayRuler(TRIP, { marks: [['hair', 7e-5], ['grain', 5.6e-6], ['bug', 1e-6], ['wave', 5.3e-7], ['virus', 1.2e-7], ['protein', 7.3e-9]], tempo: TEMPO, top: -3, bot: -9 });
SETS.trip = RULER.set;
