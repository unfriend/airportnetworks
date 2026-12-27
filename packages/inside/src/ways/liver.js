// The way into the liver (src/SPEC.md, section 9). Its levels are dive3's (All the way in 3): one place, a base pair 6 mm under the liver's skin, that every one of them holds still.
// The person stands and the view goes straight in; the levels themselves turn to face it (src/wings/liver.mjs).
{
const cut = (x, y, z) => (s, v) => (s.place ? s.place(x, y, z, v) : null);     // (a place of the cut, micrometres from the middle of our cell: for the names; src/sets/lv_cut.js)
WAYS.liver = {
  hand: -1.7, melt: [-1.54, -1.72], rest: -.55, turn: 0,   // (melt: where the body goes. Any wider and the edge of the way's own liver stood in the picture beside hers; from -1.73 its skin opens and is no longer drawn before the body)
  keys: [[-.75, [0, 0, 0], 2], [-1.15, [0, 0, 0], 0], [-1.6, [0, 0, -.004], 0], [-2.5, [0, 0, -.006], 0], [-8.7, [0, 0, -.006], 0]],
  marks: [['liver', .16], ['lobule', 1.1e-3], ['cell', 2.5e-5], ['nucleus', 7e-6], ['nucleosome', 1.1e-8], ['helix', 2e-9]],
  // (the levels turn to face you: a page looks down on them at 55 degrees, round a headset's wearer they come to lie level, 70 cm under the eyes: sink, how far what is held still goes down and out from where it is
  // looked at, view units)
  tip: { page: [-1.6, -2.8, 35], xr: [-1.6, -3.4, 90] }, sink: [-1.6, -3.15, 1.556, .133],
  cards: [[-1.9, 'liver.lobule'], [-4.25, 'liver.cell'], [-5.6, 'liver.nucleus'], [-6.85, 'liver.spools'], [-7.9, 'liver.helix']],
  // (names on the things themselves: sets/tags.js)
  tags: {
    lobule: [['lv_cut', cut(206, 25, -67), 'vein', 1, -.12], ['lv_cut', cut(354, 672, -508), 'corner', 1]],
    cell: [['cell', [-.2915, .1127, -.0013], 'nucleus', -1], ['cell', [-.0804, .0276, .4514], 'power', 1]],
    nucleus: [['mol_nuc', (s, v) => s.spot('chr4', v), 'chr4', 1], ['mol_nuc', (s, v) => s.spot('skin', v), 'skin', -1]],
    spools: [['mol_fibre', (s, v) => s.spot('spool', v), 'spool', 1, .2], ['mol_gene', (s, v) => s.spot('enzyme', v), 'enzyme', 1, -.16]],
    helix: [['mol_gene', (s, v) => s.spot('dna', v), 'dna', 1, .24], ['mol_gene', (s, v) => s.spot('rna', v), 'rna', 1, -.12], ['mol_gene', (s, v) => s.spot('enzyme', v), 'enzyme', -1, -.2]],
  },
  stops: { lobule: -3.05, cell: -4.95, nucleus: -6.1, spools: -7.5, helix: -8.7 },
};
}
