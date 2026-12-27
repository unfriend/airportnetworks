// Inside one heart cell (lw -3.6 to -5.9): its skin stands torn open (sets/ht_wall.js), and in the break lie the rods of muscle in step with one another, the power plants between them, the skin's own tubes at every
// Z line, the nucleus, and at the left the stepped joint to the next cell. Its frame: the giver's cell, thousandths of a millimetre, x along the cell.
// Everything goes with the beat about the fall's end (HT.beat). How it is drawn: flesh_cell.js.
SETS.ht_cell = function (K) { return FLESH.cell(K, 'ht_cell', { model: 'ht_cell', sar: 2, beat: HT.beat, mood: HT.cave }); };
SETS.ht_cell.world = { unit: 1e-6, at: HT.place(0, 0, 0), q: FLESH.about([0, 0, 1], HT.roll), lw: [-3.83, -3.95, -6.85, -7.05] };
SETS.ht_cell.prep = ms => FLESH.file('ht_cell').prep() && !!FLESH.unit('ht_cell', ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.fur(ms || 8) && !!FLESH.store(false, ms || 8);
