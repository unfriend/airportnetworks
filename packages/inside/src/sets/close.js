// The organs one goes up to and no further (WAYS.<organ>.short): a way each, from where src/build.mjs finds them in the organs' own model (SEEN). The organ comes a little forward out of its neighbours
// there (sets/organs.js, org_lift). A file of helpers, not a set.
// CLOSENAMES: what is named there: the organ itself, and what comes with it and could be taken for it; [the place, shares of the organ's box from its middle, the word, its side, how much higher]
const CLOSENAMES = {
  lungs: [[[-.56, .02, .70], 'organ.lungs', -1, .16], [[.02, .62, .08], 'tag.windpipe', 1, .30]], stomach: [[[.35, .10, .9], 'organ.stomach', 1, .16], [[-.14, .94, -.33], 'tag.gullet', 1, .10]], spleen: [[[.10, .15, .9], 'organ.spleen', 1, .20]],
  pancreas: [[[.45, .42, .5], 'organ.pancreas', 1, .18], [[-.72, -.55, .5], 'tag.firstbowel', -1, -.16]], kidneys: [[[.66, .57, -.19], 'organ.kidneys', 1, .16], [[.32, -.16, 0], 'tag.ureter', 1, 0], [[0, -.72, .7], 'tag.bladder', 1, -.10]],
  gut: [[[.55, .30, .9], 'organ.gut', 1, .18]], colon: [[[.76, .15, .02], 'organ.colon', 1, .18]], bladder: [[[.35, .35, .9], 'organ.bladder', 1, .20]], uterus: [[[.10, .20, .9], 'organ.uterus', 1, .30], [[.80, .25, .4], 'tag.ovary', 1, .10]],
  prostate: [[[.13, -.22, .45], 'organ.prostate', 1, -.10], [[.35, .50, .8], 'tag.bladder', 1, .16]],
};
for (const k in SEEN) {
  const f = SEEN[k], figs = ['w', 'm'].filter(w => f[w]), size = Math.max(...figs.map(w => f[w][3])), lw = Math.max(-1.24, Math.log10(size / 1.62)) + (k === 'pancreas' ? .045 : 0);   // (it is long and flat: as near as the others it had his whole trunk round it, .90 of the chip)
  for (const w of figs) FITS[w].site[k] = [f[w][0], f[w][1], f[w][2]];
  WAYS[k] = { short: true, figs, hand: lw, rest: lw, turn: 0, keys: [[lw + .12, [0, 0, -.02], 4], [lw, [0, 0, -.02], 4]], marks: [], stops: {}, tags: { [k]: (CLOSENAMES[k] || []).map(q => ['organs', (s, v) => s.where(k, q[0], v), q[1], q[2], q[3]]) } };
}
