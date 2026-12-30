// The threads of one rod of the heart's muscle (lw -5.3 to the end): thick and thin on their true lattice (39 nm between rows, 22.5 between layers), at their true lengths, sliding past one another with the beat: no thread changes its
// length, the discs come nearer (a sarcomere 2.2 um long at rest, 1.8 drawn together). The rod is broken open where the fall ends (models/ht_cell.py, `notch`): one looks along the threads and into them, at their broken ends, and behind them
// lie more of them, into a warm dark. From lw -6.4 the motors stand up out of the thick threads, each on its neck, and take hold of the thin ones and let go with the beat: in the end one of them, with its two threads, is the measured protein (ht_motor), and
// these go on round and behind it, in the dusk.
// The threads as the model writes them (`thA`, `thB`, `moA`, `moB`): flat pieces that face you, round only in the pixel. They come out of the painted rod one by one, from the break outwards.
SETS.ht_rods = function (K) {
  return /*cut*/ FLESH.rods(K, 'ht_rods', { model: 'ht_cell', at: HT.fall[0] - HT.mline, sar: 2000, rest: 2200, beat: HT.beat, glide: HT.glide, act: HT.act, mood: HT.night });
};
SETS.ht_rods.world = { unit: 1e-9, at: HT.place(HT.mline, HT.fall[1], HT.fall[2]), q: FLESH.about([0, 0, 1], HT.roll), lw: [-5.3, -5.5, -12, -12.1] };
SETS.ht_rods.prep = ms => FLESH.file('ht_cell').prep() && !!FLESH.unit('ht_cell', ms || 8) && !!FLESH.tile(ms || 8) && !!FLESH.ropes(ms || 8) && MODELS.prep('head', ms) && FLESH.near.prep(ms || 8);
