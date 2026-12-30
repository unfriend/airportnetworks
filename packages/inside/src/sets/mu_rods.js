// The threads of one rod of the arm's muscle (lw -5.3 to the end): as in the heart (ht_rods.js), but a sarcomere is 2.6 um long at rest and its thin threads 1.25 (flesh_rods.js; notes/mu_cell.md)
SETS.mu_rods = function (K) {
  return /*cut*/ FLESH.rods(K, 'mu_rods', { model: 'mu_cell', at: HT.fall[0] - HT.mline, sar: 2600, rest: 2600, beat: MU.beat, glide: MU.glide, act: MU.act, mood: MU.night, low: .34 });
};
SETS.mu_rods.world = { unit: 1e-9, at: MU.place(HT.mline, HT.fall[1], HT.fall[2]), q: MU.q, lw: [-5.3, -5.5, -12, -12.1] };
SETS.mu_rods.prep = ms => FLESH.file('mu_cell').prep() && !!FLESH.unit('mu_cell', ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.ropes(ms || 8) && MODELS.prep('head', ms) && FLESH.near.prep(ms || 8);
