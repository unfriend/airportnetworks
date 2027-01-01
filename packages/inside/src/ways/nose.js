// The way into the nose (src/SPEC.md, section 9): the flu story's (packages/infection), from the cut head to the upper side of the lower of the nose's folds, cut open (sets/ns_cut.js), one cell of its lining, and there to one of two ends: a virus at the cell's
// door, or the nucleus. Its frame is the flu story's own about its SITE: the plinth turns until the person's left side faces us.
{
  const UM = 1e-6, NM = 1e-9, T = [-.024714, .011473284, -.010532], at = (x, y, z) => [T[0] + x, T[1] + y, T[2] + z];     // (T: the place on the lower fold, from that story's SITE: src/wings/nose.mjs, its first edit)
  const cut = (x, y, z) => (s, v) => (s.place ? s.place(x, y, z, v) : null);     // (a place of the cut, micrometres from the skin of its middle cell: for the names)
  const inside = what => (s, v) => (s.spot && s.inner ? s.spot(what, v) : null);     // (a part of the opened virus: sets/flu_in.js)
  WAYS.nose = {
    hand: -.6, rest: -.75, opens: 'head', turn: -90, face: 90, clear: -.6, melt: [-1.262, -1.33],   // (rest: the whole cut head in profile, clear of the card. From farther off one saw two people and no nose)
    keys: [[-.62, [-.045, -.012, 0], 3], [-1.02, [-.035, -.010, 0], 3], [-1.36, [-.027, .006, -.004], 5], [-1.62, at(0, .0008, .001), 7], [-1.85, at(0, .0006, .001), 9], [-2.2, at(0, -.0006, 0), 14], [-2.7, at(0, -.00028, 0), 17], [-3.2, at(0, -80 * UM, 0), 17], [-3.7, at(0, -20 * UM, 0), 14], [-4.1, at(0, -7 * UM, 0), 14], [-4.42, at(0, 1 * UM, 0), 18], [-4.68, at(0, 6 * UM, 0), 23]],
    aside: [[-1.4, 0, 0], [-2.5, .8, 1.5], [-2.75, .9, 1.45], [-3.15, .3, .85], [-4.0, 0, 0]],     // (a headset: the cut fold stands over the card and right of it)
    forks: {
      virus: { from: -4.45, keys: [[-4.7, at(0, 5 * UM, 0), 23], [-5.6, at(0, .4 * UM, 0), 16], [-6.6, at(6 * NM, 80 * NM, 0), 12], [-7.1, at(12 * NM, 72 * NM, 0), 10], [-7.28, at(17 * NM, 79 * NM, -20 * NM), 8], [-7.45, at(18 * NM, 80 * NM, -20 * NM), 8]] },
      nucleus: { from: -4.6, keys: [[-4.95, at(.4 * UM, -9 * UM, 0), 17], [-5.3, at(1.2 * UM, -15.6 * UM, 0), 14], [-5.8, at(1.3 * UM, -13.9 * UM, 0), 13], [-6.3, at(1.3 * UM, -12.95 * UM, 0), 12], [-6.95, at(1.3 * UM, -12.835 * UM, 0), 14]] },
    },
    marks: [['head', .23], ['nose', .05], ['aircell', 1.8e-5], ['hair', 7 * UM], ['virus', 1.2e-7], ['hook', 1.35e-8]],
    cards: [[-1.0, 'nose.inside'], [-2.27, 'nose.lining'], [-3.65, 'nose.carpet'], [-6.2, 'nose.virus', 'virus'], [-7.2, 'nose.parts', 'virus'], [-5.05, 'nose.nucleus', 'nucleus'], [-6.4, 'nose.gate', 'nucleus']],
    // (names on the things themselves: sets/tags.js; those of the lining on the cut's own glands, pools and cells, the others in the picture as it stands at the stop)
    tags: {
      palate: [['', [-.136, .41, .01], 'fold', 1], ['', [.637, -.167, .053], 'palate', 1, -.2]],
      lining: [['ns_cut', cut(215, -640, 0), 'glands', 1, -.10], ['ns_cut', cut(70, -1330, -30), 'pool', 1, -.12]],
      carpet: [['ns_cut', cut(-5, 3.6, -.2), 'hairs', -1, .34], ['ns_cut', cut(4, 8.4, -30), 'slime', 1, .34], ['ns_cut', cut(18.5, -6, 3.5), 'goblet', 1, -.02]],
      virus: [['virus', (s, v) => v.fromArray(s.anchors.hook()).applyMatrix4(s.group.matrixWorld), 'hook', -1, .56, .64], ['', [1.0, -.40, .12], 'sugar', 1, .34]],
      // (in the virus's own frame, nm: its skin and coat at the window's edge, a rod's back, a copier)
      parts: [['flu_in', inside('skin'), 'fluskin', 1, .30], ['flu_in', inside('coat'), 'flucoat', 1, .10], ['flu_in', inside('rod'), 'flurod', 1, -.34], ['flu_in', inside('copier'), 'copier', -1, .42]],
      nucleus: [['ns_nuc', cut(1.1, -4.6, 0), 'nucleus', 1, .1], ['ns_cut', cut(3.66, -6.95, 0), 'power', 1, .08]],
      gate: [['ns_nuc', cut(-.015, .055, .02), 'gate', -1, .24], ['ns_nuc', cut(.082, .045, .02), 'skin', 1, .2]],
    },
    stops: { palate: -1.3, lining: -3.1, carpet: -4.5, 'virus/virus': -7.1, 'virus/parts': -7.28, 'nucleus/nucleus': -5.3, 'nucleus/gate': -6.95 },
  };
}
