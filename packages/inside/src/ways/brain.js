// The way into the brain (src/SPEC.md, section 9): from the folds over the left hand and arm area into the cortex, to one nerve cell, one thorn on it, its synapse and the receptors in its skin.
// The branch's frame: origin SITE on the brain's skin (models/br_site.json), +z level out of the head, +y up. The skin's own way out stands 50 degrees over the level there; the cortex is cut
// open from the skin down, and as we fall the view tips by 38 degrees until it looks level at that cut, 12 degrees from above. Places: micrometres of the block (sets/br.js).
{
  const B = (x, y, z = .3) => { const a = 40 * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * 1e-6, (y * c - z * s) * 1e-6, (y * s + z * c) * 1e-6]; }, T = [110.1, -774.6];
  WAYS.brain = {
    hand: -1.0, rest: -.72, opens: 'skull', turn: -105, face: 105, size: { w: .948, m: .954 },
    keys: [[-.7, [0, -.012, -.02], 8], [-1.0, [0, -.004, -.006], 9], [-1.5, B(-600, -2600, 5000), 12], [-1.9, B(-500, -3600, 4200), 13], [-2.2, B(-300, -2900, 900), 2], [-2.6, B(0, -1900), -13], [-2.9, B(40, -1500), -23], [-3.2, B(60, -950), -28], [-3.7, B(40, -745), -28], [-4.2, B(88, -768), -28], [-4.7, B(...T), -28], [-6.4, B(...T), -28], [-7.0, B(T[0] - .035, T[1] + .004, .27), -24], [-7.5, B(T[0] - .035, T[1] + .003, .246), -21]],
    marks: [['brain', .16], ['layers', 3e-3], ['cell', 2e-5], ['thorn', 1.2e-6], ['bag', 4e-8], ['receptor', 1.3e-8]], stops: { layers: -2.6, cell: -3.95, thorn: -4.9, synapse: -5.95, gap: -7.25 },
    // (names on the things themselves, in the picture as it stands at the stop: sets/tags.js)
    tags: {
      layers: [['', [.148, .038, .003], 'grey', 1], ['', [.141, -.789, -.287], 'white', 1]],
      cell: [['', [-.5855, .0312, .1242], 'gold', 1, .25], ['', [.667, -.342, -.102], 'vessel', 1, -.15]],
      thorn: [['', [.782, -.336, 0], 'thorn', 1, -.2]],
      synapse: [['', [-.026, .372, -.012], 'bags', 1], ['', [-.027, -.529, -.185], 'thorn', 1, -.1], ['', [-.306, .78, .119], 'power', 1, .1]],
      gap: [['br_syn', (s, v) => s.spot(0, v), 'bag', 1, .16], ['br_syn', (s, v) => s.spot(1, v), 'receptor', 1, .2]],
    },
    cards: [[-2.1, 'brain.layers'], [-3.5, 'brain.cell'], [-4.5, 'brain.thorn'], [-5.35, 'brain.synapse'], [-6.6, 'brain.gap']],
  };
}
