// The motor protein at the arm's way's end: packages/muscle's head, a measured protein of the HEART's muscle; the arm's own is its near twin, and the card says so (FLESH.motor; ht_motor.js has the same)
SETS.mu_motor = function (K) {
  const lit = SETS.head.lights; SETS.head.lights = FLESH.dark; const set = /*cut*/ SETS.head(K); SETS.head.lights = lit;
  return /*cut*/ FLESH.motor(K, set, 'mu_motor', MU.night, MU.turns);
};
SETS.mu_motor.world = { unit: 1e-9, at: MU.place(...HT.fall), q: MU.q, lw: [-6.72, -6.74, -12, -12.1] };
SETS.mu_motor.prep = ms => SETS.head.prep(ms) && !!FLESH.soft('head', 'head', 1, ms || 8) && !!FLESH.cord(ms || 8);
SETS.mu_motor.heavy = true;
