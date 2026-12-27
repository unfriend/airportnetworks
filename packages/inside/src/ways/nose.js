// The way into the nose (src/SPEC.md, section 9): the flu story's (packages/infection), from the cut head to the upper side of the lower of the nose's folds, cut open (sets/ns_cut.js), one cell of its lining, and there to one of two ends: a virus at the cell's
// door, or the nucleus. Its frame is the flu story's own about its SITE: the plinth turns until the person's left side faces us.
{
  const UM = 1e-6, NM = 1e-9, T = [-.0260, .010718881, -.0090], at = (x, y, z) => [T[0] + x, T[1] + y, T[2] + z];     // (T: the place on the lower fold, from that story's SITE: src/wings/nose.mjs, its first edit)
  WAYS.nose = {
    hand: -.6, opens: 'head', turn: -90, face: 90, clear: -.6,
    keys: [[-.62, [-.045, -.012, 0], 3], [-1.02, [-.035, -.010, 0], 3], [-1.36, [-.028, .003, -.002], 5], [-1.8, at(0, -.0022, .001), 9], [-2.2, at(0, -.0011, 0), 14], [-2.7, at(0, -.00028, 0), 19], [-3.3, at(0, -65 * UM, 0), 23], [-3.9, at(0, -16 * UM, 0), 25], [-4.4, at(0, 1 * UM, 0), 25], [-4.68, at(0, 6 * UM, 0), 23]],
    forks: {
      virus: { from: -4.45, keys: [[-4.7, at(0, 5 * UM, 0), 23], [-5.6, at(0, .4 * UM, 0), 16], [-6.6, at(6 * NM, 80 * NM, 0), 12], [-7.1, at(12 * NM, 72 * NM, 0), 10]] },
      nucleus: { from: -4.6, keys: [[-4.95, at(0, -6 * UM, -1 * UM), 17], [-5.4, at(1.1 * UM, -13.6 * UM, -3.1 * UM), 11], [-5.8, at(1.35 * UM, -14.9 * UM, -3.4 * UM), 9], [-6.15, at(1.45 * UM, -14.1 * UM, -2.95 * UM), 2], [-6.5, at(1.5 * UM, -13.35 * UM, -2.65 * UM), -10], [-6.85, at(1.5 * UM, -13.2 * UM, -2.6 * UM), -20]] },
    },
    marks: [['head', .23], ['nose', .05], ['aircell', 1.8e-5], ['hair', 7 * UM], ['virus', 1.2e-7], ['hook', 1.35e-8]],
    cards: [[-1.0, 'nose.inside'], [-1.85, 'nose.fold'], [-3.65, 'nose.carpet'], [-5.15, 'nose.virus', 'virus'], [-5.0, 'nose.nucleus', 'nucleus']],
    stops: { palate: -1.3, carpet: -4.5, 'virus/virus': -7.1, 'nucleus/nucleus': -5.8, 'nucleus/gate': -6.85 },
  };
}
