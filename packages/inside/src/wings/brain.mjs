// The brain: from the folds over the hand area into the cortex, to one nerve cell, one thorn, its synapse and the receptors in its skin. The sets are ours (src/sets/br*.js; their notes src/notes/br_*.md),
// in the branch's own metres. The nerve cell's skin is read from The living neuron's folder (packages/cdk5live/data/neuron.bin: H01 release, Shapson-Coe et al., Science 2024, CC BY 4.0).
export default {
  organ: 'brain',
  files: ['own:br', 'own:br_fold', 'own:br_rim', 'own:br_pia', 'own:br_lit', 'own:br_block', 'own:br_grove', 'own:br_cell', 'own:br_syn', 'own:net_touch', 'own:net_syn', 'own:net_regions'],
  data: ['br_cell', 'br_syn', 'net_regions'],
  sets: {
    br_fold: { lw: [-.92, -1.05, -3.74, -3.80] },
    br_rim: { lw: [-.95, -1.08, -3.93, -3.94] },
    br_block: { lw: [-3.9, -3.93, -99, -100] },
    br_pia: { lw: [-2.26, -2.30, -3.34, -3.36] },
    br_lit: { lw: [-2.3, -2.34, -3.86, -3.9] },
    br_grove: { lw: [-3.02, -3.06, -5.37, -5.376] },
    br_cell: { lw: [-2.3, -2.34, -5.492, -5.5] },
    br_syn: { lw: [-6.1, -6.22, -99, -100] },
    net_regions: { lw: [0, -.3, -1.5, -1.7], net: true },
    net_touch: { lw: [-2.9, -3.0, -5.0, -5.2], net: true },
    net_small: { lw: [-6.35, -6.57, -7.62, -7.8], net: true },
  },
  // (whose head it is in: the brain's pose at the top of the way)
  params(S, V) { S.brain_who = V.who === 'm' ? 1 : 0; },
};
