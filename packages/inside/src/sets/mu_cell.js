// Inside one fibre of the arm's muscle (lw -3.4 to -6.6): its skin stands torn open (sets/mu_fibre.js), and in the break lie its rods, thinner than the heart's and in better step, with two of the skin's tubes a sarcomere, where
// the bands meet, a denser lace of the calcium store, few and small power plants beside the Z lines, and a nucleus at the edge. How it is drawn: flesh_cell.js; its numbers: notes/mu_cell.md
SETS.mu_cell = function (K) { return /*cut*/ FLESH.cell(K, 'mu_cell', { model: 'mu_cell', sar: 2.6, beat: MU.beat, mood: MU.cave, soft: true, arm: true, brush: 3 * FLESH.file('mu_cell').meta.brush }); };
SETS.mu_cell.world = { unit: 1e-6, at: MU.place(0, 0, 0), q: MU.q, lw: [-3.54, -3.6, -6.58, -6.78] };
SETS.mu_cell.prep = ms => FLESH.file('mu_cell').prep() && !!FLESH.unit('mu_cell', ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.fur(ms || 8) && !!FLESH.store(true, ms || 8);
