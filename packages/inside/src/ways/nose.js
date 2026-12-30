// The way into the nose (src/SPEC.md, section 9): the flu story's (packages/infection), from the cut head to the upper side of the lower of the nose's folds, cut open (sets/ns_cut.js), one cell of its lining, and there to one of two ends: a virus at the cell's
// door, or the nucleus. Its frame is the flu story's own about its SITE: the plinth turns until the person's left side faces us.
{
  const UM = 1e-6, NM = 1e-9, T = [-.024714, .011473284, -.010532], at = (x, y, z) => [T[0] + x, T[1] + y, T[2] + z];     // (T: the place on the lower fold, from that story's SITE: src/wings/nose.mjs, its first edit)
  const cut = (x, y, z) => (s, v) => (s.place ? s.place(x, y, z, v) : null);     // (a place of the cut, micrometres from the skin of its middle cell: for the names)
  WAYS.nose = {
    hand: -.6, opens: 'head', turn: -90, face: 90, clear: -.6, melt: [-1.15, -1.27],
    keys: [[-.62, [-.045, -.012, 0], 3], [-1.02, [-.035, -.010, 0], 3], [-1.36, [-.027, .006, -.004], 5], [-1.62, at(0, .0008, .001), 7], [-1.85, at(0, .0006, .001), 9], [-2.2, at(0, -.0006, 0), 14], [-2.7, at(0, -.00028, 0), 17], [-3.2, at(0, -80 * UM, 0), 17], [-3.7, at(0, -20 * UM, 0), 14], [-4.1, at(0, -7 * UM, 0), 14], [-4.42, at(0, 1 * UM, 0), 18], [-4.68, at(0, 6 * UM, 0), 23]],
    forks: {
      virus: { from: -4.45, keys: [[-4.7, at(0, 5 * UM, 0), 23], [-5.6, at(0, .4 * UM, 0), 16], [-6.6, at(6 * NM, 80 * NM, 0), 12], [-7.1, at(12 * NM, 72 * NM, 0), 10]] },
      nucleus: { from: -4.6, keys: [[-4.95, at(0, -6 * UM, 0), 17], [-5.4, at(1.1 * UM, -13.6 * UM, .85 * UM), 11], [-5.8, at(1.35 * UM, -14.9 * UM, .55 * UM), 9], [-6.15, at(1.45 * UM, -14.1 * UM, 1.0 * UM), 2], [-6.5, at(1.5 * UM, -13.3 * UM, 1.32 * UM), -10], [-6.85, at(1.5 * UM, -13.2 * UM, 1.35 * UM), -20], [-7.0, at(1.5 * UM, -13.2 * UM, 1.35 * UM), -20]] },
    },
    marks: [['head', .23], ['nose', .05], ['aircell', 1.8e-5], ['hair', 7 * UM], ['virus', 1.2e-7], ['hook', 1.35e-8]],
    cards: [[-1.0, 'nose.inside'], [-1.85, 'nose.lining'], [-3.65, 'nose.carpet'], [-6.2, 'nose.virus', 'virus'], [-5.05, 'nose.nucleus', 'nucleus'], [-6.4, 'nose.gate', 'nucleus']],
    // (names on the things themselves: sets/tags.js; those of the lining on the cut's own glands, pools and cells, the others in the picture as it stands at the stop)
    tags: {
      palate: [['', [-.136, .41, .01], 'fold', 1], ['', [.637, -.167, .053], 'palate', 1, -.2]],
      lining: [['ns_cut', cut(215, -640, 0), 'glands', 1, -.10], ['ns_cut', cut(70, -1330, -30), 'pool', 1, -.12]],
      carpet: [['ns_cut', cut(9, 3.4, -.2), 'hairs', 1, .2], ['ns_cut', cut(34, -12, 0), 'goblet', 1, -.12]],
      virus: [['virus', (s, v) => v.fromArray(s.anchors.hook()).applyMatrix4(s.group.matrixWorld), 'hook', -1, .02], ['', [.32, -.70, .12], 'sugar', 1, .02]],
      nucleus: [['', [.122, -.483, .191], 'nucleus', 1, .1], ['ns_cut', cut(3.66, -6.95, 0), 'power', 1, .08]],
      gate: [['', [.365, .167, .202], 'gate', 1, .25], ['', [-.9, .08, -.3], 'skin', -1, .16]],
    },
    stops: { palate: -1.3, lining: -3.1, carpet: -4.5, 'virus/virus': -7.1, 'nucleus/nucleus': -5.3, 'nucleus/gate': -7.0 },
  };
}
