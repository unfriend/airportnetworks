// The motor protein that makes the heart pull, and the crowd it works in (lw -6.5 to -8): packages/muscle's head as it is (measured proteins of the heart), hung so that its thin thread is the one the fall ends on, at its true size at any
// width (FLESH.motor). Its points of light and its marks are left out: here it lies in the light of the way.
SETS.ht_motor = K => FLESH.motor(K, 'ht_motor', HT.mood, HT.turns);
SETS.ht_motor.world = { unit: 1e-9, at: HT.place(...HT.fall), q: FLESH.about([0, 0, 1], HT.roll), lw: [-7.02, -7.18, -12, -12.1] };
SETS.ht_motor.prep = ms => SETS.head.prep(ms);
SETS.ht_motor.heavy = true;
