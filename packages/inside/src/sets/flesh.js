// What the ways down the heart and the arm's muscle share (flesh.js): the two branches' own frames and ways, the beat that runs through every level, how a set of packages/muscle is hung into a
// branch at its true size, and the few numbers of that story its sets ask for. A file of helpers, not a set. (Where each number comes from: notes/ht_cell.md, notes/mu_cut.md)
const FLESH = (() => {
  const D = Math.PI / 180, smooth = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  // the heart's rhythm in every level of its way: the giver's own curve at 62 beats a minute (0 rest, 1 drawn together); the arm's: a soft pull and let go, every 3.2 seconds
  const B = { c: 0, w: 0, a: 0, v: 0, s: 0, p: 0 };
  const heart = t => (SETS.heart && SETS.heart.curves ? SETS.heart.curves(B, t, 62) : B);
  const arm = t => { const x = (t / 3.2) % 1; return smooth(x / .16) * (1 - smooth((x - .34) / .34)); };
  const quat = (x, y, z, w) => [x, y, z, w], about = (ax, deg) => { const a = deg * D / 2, s = Math.sin(a); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(a)]; };
  const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  // a giver's set, hung so that a point of it lies where it should in the branch, at its true size, however large the giver draws it: inner: the matrix the giver gave its group; want: the one it should have
  // (in the level's own frame); the wrapper takes the difference
  const _i = typeof THREE !== 'undefined' ? new THREE.Matrix4() : null;
  const fitTo = (wrap, want, inner) => { wrap.matrixAutoUpdate = false; wrap.matrix.multiplyMatrices(want, _i.copy(inner).invert()); wrap.matrixWorldNeedsUpdate = true; };
  return { D, smooth, heart, arm, quat, about, times, fitTo };
})();
// the heart's way. roll: how far the wall's fibres are turned from the branch's x (degrees; reckoned from the giver's focus and its turn in the chest). deep: how far under the skin the last sheet's cells lie (m).
// open: the window torn into our own cell, in its own frame (x along it, z out of the wall, um, the giver's `tis`): middle, half axes; at: where the fall ends, on one rod of its muscle
const HT = (() => {
  const roll = 17.797, deep = 2.6e-3, open = [-20.5, -2.25, 27, 7.9], slant = .11, fall = [-19, -2.9, 5.6], c = Math.cos(roll * FLESH.D), s = Math.sin(roll * FLESH.D);
  const place = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - deep];
  // how far outside the window's torn edge a place of the skin is (um; under 0: open)
  const TEAR = `float htTear(vec2 p, vec4 o) { vec2 q = p - o.xy; q.y -= ${slant.toFixed(3)} * q.x; float a = atan(q.y / o.w, q.x / o.z), r = length(q / o.zw), e = 1.0 + 0.07 * sin(a * 5.0 + 1.3) + 0.05 * sin(a * 11.0 + 0.4) + 0.025 * sin(a * 23.0 + 2.0); return (r - e) * o.w; }
`;
  // the way down as [place, metres a view unit, turn]: the turn lies the cells level as we come among them, and tips the view a little so that one looks along the wall and not only at it
  const flat = -roll, T = (yaw, pitch, r) => FLESH.times(FLESH.about([1, 0, 0], pitch), FLESH.times(FLESH.about([0, 1, 0], yaw), FLESH.about([0, 0, 1], r)));
  const rail = [[[0, 0, 0], 10 ** -1.0, T(0, 0, 0)], [[0, 0, -.5e-3], 10 ** -2, T(0, 0, 0)], [place(0, 0, 0), 10 ** -3, T(0, 0, flat * .6)], [place(-19, -2.4, 6), 10 ** -4, T(0, 0, flat)], [place(...fall), 10 ** -5, T(0, 0, flat)], [place(...fall), 10 ** -8, T(0, 0, flat)]];
  // the squeeze of a cell with the beat: along it and across it, about the fall's end: a sarcomere 2.2 um long at rest and 1.8 drawn together (its bulk kept)
  const beat = (t, lw = -9) => { const c = FLESH.heart(t).c, g = FLESH.smooth((-3.5 - lw) / .7), x = (1 - .07 * c) * (1 - g) + (1.1 - .2 * c) * g; return [x, 1 / Math.sqrt(x)]; }, mood = { top: '#04130f', low: '#020605', pool: '#123b38', size: 1.1, up: .05 };
  return { roll, deep, open, fall, place, TEAR, rail, beat, mood };
})();
