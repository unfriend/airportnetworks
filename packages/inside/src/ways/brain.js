// The way into the brain (src/SPEC.md, section 9): from the folds over the left hand and arm area into the cortex, to one nerve cell, one thorn on it, its synapse and the receptors in its skin.
// The branch's frame: origin SITE on the brain's skin (models/br_site.json), +z level out of the head, +y up. The skin's own way out stands 50 degrees over the level there; the cortex is cut
// open from the skin down, and as we fall the view tips until it looks level at that cut, 12 degrees from above: slowly at first (a few degrees down to lw -2.7), so that one looks over the cut's edge along the moist skin and never at a ruled line, and the rest from -2.9 to -3.7, when the edge has left the picture; the one cell stands in the middle from lw -2.9 on. Places: micrometres of the block (sets/br.js).
{
  const B = (x, y, z = .3) => { const a = 40 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * 1e-6, (y * c - z * s) * 1e-6, (y * s + z * c) * 1e-6]; }, T = [110.1, -774.6];
  const at = (x, y, h, word, side, dy) => [h < .1 ? 'br_block' : 'br_cell', (s, v) => s.spot(v, x, y, h), word, side, dy], cut = (x, y, word, side, dy) => ['br_block', (s, v) => s.spot(v, x, y, .02), word, side, dy], on = (x, y, word, side, dy) => ['br_rim', (s, v) => s.spot(v, x, y, 20), word, side, dy];   // (a thing among the cells; h under .1: one on the cut itself, whose picture stays when the cells have gone; or on the cut across the fold: where it lies, micrometres, and how high)
  WAYS.brain = {
    hand: -1.0, rest: -.72, opens: 'skull', melt: [-1.98, -2.08], turn: -105, face: 105, size: { w: .89011, m: .97 },   // (size: the brain's own scale in each figure, data/organs_brain.bin; the folds one comes to lie on that very brain)
   
    keys: [[-.7, [0, -.045, -.02], 8], [-1.0, [0, -.034, -.010], 8], [-1.3, [0, -.016, -.002], 6], [-1.6, B(-3000, -3600, 6500), 1], [-1.9, B(-3200, -3600, 2200), -3], [-2.2, B(-2300, -2300), -3], [-2.45, B(-900, -1300), -4], [-2.65, B(-150, -900), -5], [-2.9, B(20, -640), -8], [-3.2, B(6, -640), -14], [-3.45, B(5, -760), -21], [-3.7, B(4, -845), -28], [-3.95, B(2, -816), -28], [-4.25, B(6, -788), -28], [-4.5, B(28, -775), -28], [-4.76, B(111, -783), -28], [-4.95, B(112.2, -780.4), -28], [-5.15, B(111, -777.2), -28], [-5.4, B(...T), -28], [-5.95, B(T[0] - .02, T[1]), -28], [-6.45, B(T[0] - .085, T[1] - .030), -28], [-7.0, B(T[0] - .062, T[1] - .012, .27), -24], [-7.5, B(T[0] - .042, T[1] - .0015, .246), -21]],
    marks: [['brain', .16], ['layers', 3e-3], ['cell', 2e-5], ['thorn', 1.2e-6], ['bag', 4e-8], ['receptor', 1.3e-8]], stops: { layers: -2.6, cell: -3.95, thorn: -5.12, synapse: -5.95, gap: -7.25 },
    // (names on the things themselves, in the picture as it stands at the stop: sets/tags.js)
    tags: {
      layers: [on(1300, -1500, 'grey', 1), on(1100, -3700, 'white', 1)],
      cell: [at(2, -752, 6, 'gold', 1, .30), ['br_grove', (s, v) => s.spot(v, 'beside'), 'beside', 1, .20], ['br_grove', (s, v) => s.spot(v, 'vessel'), 'smallvessel', 1, -.2], ['br_grove', (s, v) => s.spot(v, 'star'), 'support', -1, .2]],
      thorn: [at(110.44, -774.96, .1, 'thorn', 1, -.24), at(110.46, -773.94, .1, 'axon', 1, .34), ['br_cell', (s, v) => (TRIP.own.lw > -5.15 ? s.spot(v, 103.5, -774.9, 1.2) : null), 'branch', -1, -.42]],
      synapse: [cut(110.36, -774.46, 'bags', 1, .02), cut(109.82, -773.99, 'power', -1, .2)],
      gap: [['br_syn', (s, v) => s.spot(0, v), 'bag', -1, .20], ['br_syn', (s, v) => s.spot(1, v), 'receptor', 1, .2]],
    },
    cards: [[-1.42, 'brain.cut'], [-2.48, 'brain.layers'], [-3.5, 'brain.cell'], [-4.5, 'brain.thorn'], [-5.35, 'brain.synapse'], [-6.6, 'brain.gap']],
  };
}
