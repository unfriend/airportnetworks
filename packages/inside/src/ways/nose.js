// The way into the nose (src/SPEC.md, section 9): the flu story's (packages/infection), from the cut head to the soft palate, one cell of its carpet, and there to one of two ends: a virus at the cell's
// door, or the nucleus. Its frame is the flu story's own about its SITE: the plinth turns until the person's left side faces us.
{
  const UM = 1e-6, NM = 1e-9;
  WAYS.nose = {
    hand: -.6, opens: 'head', turn: -90, face: 90, clear: -.6,
    keys: [[-.62, [-.045, -.012, 0], 3], [-1.02, [-.035, -.012, 0], 3], [-1.36, [-.024, .002, 0], 5], [-1.9, [-.004, .002, 0], 8], [-2.5, [0, .0004, 0], 12], [-3.9, [0, 0, 0], 25], [-4.4, [0, 5 * UM, 0], 25], [-4.68, [0, 6 * UM, 0], 23]],
    forks: {
      virus: { from: -4.45, keys: [[-4.7, [0, 5 * UM, 0], 23], [-5.6, [0, .4 * UM, 0], 16], [-6.6, [6 * NM, 80 * NM, 0], 12], [-7.1, [12 * NM, 72 * NM, 0], 10]] },
      nucleus: { from: -4.6, keys: [[-4.95, [0, -6 * UM, -1 * UM], 17], [-5.4, [1.1 * UM, -13.6 * UM, -3.1 * UM], 11], [-5.8, [1.35 * UM, -14.9 * UM, -3.4 * UM], 9], [-6.15, [1.45 * UM, -14.1 * UM, -2.95 * UM], 2], [-6.5, [1.5 * UM, -13.35 * UM, -2.65 * UM], -10], [-6.85, [1.5 * UM, -13.2 * UM, -2.6 * UM], -20]] },
    },
    marks: [['head', .23], ['nose', .05], ['aircell', 1.8e-5], ['hair', 7 * UM], ['virus', 1.2e-7], ['hook', 1.35e-8]],
    cards: [[-1.0, 'nose.inside'], [-2.4, 'nose.carpet'], [-5.15, 'nose.virus', 'virus'], [-5.0, 'nose.nucleus', 'nucleus']],
    stops: { palate: -1.3, carpet: -4.5, 'virus/virus': -7.1, 'nucleus/nucleus': -5.8, 'nucleus/gate': -6.85 },
  };
}
