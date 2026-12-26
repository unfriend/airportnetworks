// The threads of one rod of the heart's muscle (lw -5.5 to the end): thick and thin on their true lattice (39 nm between rows, 22.5 between layers), at their true lengths, sliding past one another with the beat: no thread changes its
// length, the discs come nearer (a sarcomere 2.2 um long at rest, 1.8 drawn together). The rod is broken open where the fall ends (models/ht_cell.py, `notch`): one looks along the threads and into them, at their broken ends, and behind them
// lie more of them, into a warm dark. From lw -6.4 the motors stand up out of the thick threads, each on its neck, and take hold of the thin ones and let go with the beat; round the fall's end ht_motor then sets measured proteins in their
// place (uHole), and these go on round and behind it.
// The threads: `rods` of the model: sarcomere, kind (0 thick, fast at the M line; -1, 1 thin, fast at the Z line left, right), from, to (nm from there), y, z (nm from the fall's end), how deep it lies (nm). Flat pieces that face you, round only in the pixel.
SETS.ht_rods = K => FLESH.rods(K, 'ht_rods', { model: 'ht_cell', at: HT.fall[0] - HT.mline, beat: HT.beat, glide: HT.glide, act: HT.act, mood: HT.deepMood });
SETS.ht_rods.world = { unit: 1e-9, at: HT.place(HT.mline, HT.fall[1], HT.fall[2]), q: FLESH.about([0, 0, 1], HT.roll), lw: [-5.5, -5.85, -12, -12.1] };
SETS.ht_rods.prep = ms => MODELS.prep('ht_cell', ms);
