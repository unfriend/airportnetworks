// The motor protein that makes the heart pull (lw -7 to the end): packages/muscle's head, its measured protein of the heart, with the thin thread it pulls and the thick one it stands on, hung so that its thin
// thread is the one the fall ends on, at its true size (FLESH.motor). All other motors and threads are ht_rods's.
SETS.ht_motor = function (K) {
  const lit = SETS.head.lights; SETS.head.lights = FLESH.dark; const set = /*cut*/ SETS.head(K); SETS.head.lights = lit;
  return /*cut*/ FLESH.motor(K, set, 'ht_motor', HT.night, HT.turns);
};
SETS.ht_motor.world = { unit: 1e-9, at: HT.place(...HT.fall), q: FLESH.about([0, 0, 1], HT.roll), lw: [-6.72, -6.74, -12, -12.1] };
SETS.ht_motor.prep = ms => SETS.head.prep(ms) && !!FLESH.soft('head', 'head', 1, ms || 8) && !!FLESH.cord(ms || 8);
SETS.ht_motor.heavy = true;
