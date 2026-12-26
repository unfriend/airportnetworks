// The organs one goes up to and no further (WAYS.<organ>.short): a way each, from where src/build.mjs finds them in the organs' own model (SEEN). The organ comes a little forward out of its neighbours
// there (sets/organs.js, org_lift). A file of helpers, not a set.
for (const k in SEEN) {
  const f = SEEN[k], figs = ['w', 'm'].filter(w => f[w]), size = Math.max(...figs.map(w => f[w][3])), lw = Math.max(-1.2, Math.log10(size / 1.35));
  for (const w of figs) FITS[w].site[k] = [f[w][0], f[w][1], f[w][2]];
  WAYS[k] = { short: true, figs, hand: lw, rest: lw, turn: 0, keys: [[lw + .12, [0, 0, -.02], 4], [lw, [0, 0, -.02], 4]], marks: [], stops: {} };
}
