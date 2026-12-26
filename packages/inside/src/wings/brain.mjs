// The brain: from the folds over the hand area into the cortex, to one nerve cell, one thorn, its synapse and the receptors in its skin. The sets are ours (src/sets/br*.js; their notes src/notes/br_*.md),
// in the branch's own metres. The nerve cell's skin is read from The living neuron's folder (packages/cdk5live/data/neuron.bin: H01 release, Shapson-Coe et al., Science 2024, CC BY 4.0).
export default {
  organ: 'brain',
  files: ['own:br', 'own:br_fold', 'own:br_block', 'own:br_cell', 'own:br_syn', 'own:net_touch', 'own:net_syn'],
  data: ['br_cell', 'br_fold', 'br_syn'],
  sets: {
    br_fold: { lw: [-.92, -1.05, -3.2, -3.35] },
    br_block: { lw: [-.95, -1.08, -99, -100] },
    br_cell: { lw: [-2.55, -2.95, -5.0, -5.3] },
    br_syn: { lw: [-5.45, -5.6, -99, -100] },
    net_touch: { lw: [-2.5, -2.72, -5.0, -5.2], net: true },
    net_small: { lw: [-6.35, -6.57, -7.45, -7.6], net: true },
  },
  // (whose head it is in: the brain's pose at the top of the way)
  params(S, V) { S.brain_who = V.who === 'm' ? 1 : 0; },
};
