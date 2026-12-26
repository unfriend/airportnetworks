// The brain: from the folds over the hand area into the cortex, to one nerve cell, one thorn, its synapse and the receptors in its skin. The sets are ours (src/sets/br*.js; their notes src/notes/br_*.md),
// in the branch's own metres. The nerve cell's skin is read from The living neuron's folder (packages/cdk5live/data/neuron.bin: H01 release, Shapson-Coe et al., Science 2024, CC BY 4.0).
export default {
  organ: 'brain',
  files: ['own:br', 'own:br_block', 'own:br_cell', 'own:net_touch'],
  data: ['br_cell'],
  sets: {
    br_block: { lw: [-1.9, -2.3, -99, -100] },
    br_cell: { lw: [-2.55, -2.95, -5.0, -5.3] },
    net_touch: { lw: [-2.4, -2.7, -4.8, -5.05], net: true },
  },
};
