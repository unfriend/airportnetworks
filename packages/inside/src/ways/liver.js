// The way into the liver (src/SPEC.md, section 9): one place, the gene that is copied, 9 mm under the liver's skin, that every level of it holds still (src/wings/liver.js).
// The person stands and the view goes straight in; the levels themselves turn to face it.
{
const IN = [.0009, .0134, -.0032];     // (the gene, 9 mm under the skin: models/lv_cut.py, CELL)
const cut = (x, y, z) => (s, v) => (s.place ? s.place(x, y, z, v) : null), spot = k => (s, v) => (s.spot ? s.spot(k, v) : null);     // (a place of the cut, micrometres from the gene; or one of a set's own by its name: for the names; src/sets/lv_cut.js)
WAYS.liver = {
  hand: -1.7, melt: [-1.872, -1.885], rest: -.55, turn: 0,   // (melt: where the body goes. Its own liver is laid open, sets/organs.js, SLAB, and the cut, sets/lv_cut.js, takes over from it unseen: by then no edge of that liver is in the picture)
  keys: [[-.75, [0, 0, 0], 2], [-1.05, IN, 0], [-1.6, IN, 0], [-8.6, IN, 0]],
  marks: [['liver', .16], ['lobule', 1.1e-3], ['cell', 2.5e-5], ['nucleus', 7e-6], ['nucleosome', 1.1e-8], ['helix', 2e-9]],
  // (the levels turn to face you: a page looks down on them at 55 degrees, a headset's wearer from as high, for the cut comes up towards the far side. sink: how far what is held still goes down and out from where it is
  // looked at, view units)
  tip: { page: [-1.6, -2.8, 35], xr: [-2.1, -3.4, 46] }, sink: [-2.1, -3.2, 1.08, .1],
  cards: [[-1.9, 'liver.lobule'], [-4.25, 'liver.cell'], [-5.6, 'liver.nucleus'], [-6.85, 'liver.spools'], [-7.7, 'liver.helix']],
  // (names on the things themselves: sets/tags.js)
  tags: {
    lobule: [['lv_cut', cut(35, -20, -365), 'vein', 1, .2], ['lv_cut', spot('pv'), 'portal', 1, -.16], ['lv_cut', spot('ha'), 'artery', 1, .2], ['lv_cut', spot('bd'), 'bile', -1, .1]],
    cell: [['lv_cut', cut(-2.9, .1, -4.2), 'nucleus', -1], ['lv_cut', spot('power'), 'power', -1, -.2]],
    nucleus: [['mol_nuc', cut(2.117, .03, -1.199), 'gate', -1, .1], ['mol_nuc', spot('thread'), 'chr4', -1]],
    spools: [['mol_fibre', spot('spool'), 'spool', 1, .2], ['mol_gene', spot('enzyme'), 'enzyme', 1, -.16]],
    helix: [['mol_gene', spot('dna'), 'dna', 1, .24], ['mol_gene', spot('face'), 'enzyme', -1, -.12], ['mol_gene', spot('rna'), 'rna', -1, -.1]],
  },
  stops: { lobule: -3.15, cell: -4.95, nucleus: -6.1, spools: -7.4, helix: -8 },
};
}
