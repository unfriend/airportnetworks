// The miniature of The living cell (packages/ppicell3d): the cell of its second chapter, its front off, for its stations'
// icon in a shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into
// packages/ppicell3d/minis.js with the kit named below by node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('ppicell3d.cell', 'Living cell', 'A human cell with its front off: the nucleus with its pink nucleolus in green folds of ER, the yellow Golgi, orange mitochondria, a few vesicles.', 1146, (M, g, r) => {
    const cy = 1.0; M.frame([0, cy, 0]);
    M.add('flat', g.sph(1, 12, 7, CUT[0], CUT[1]), '#d79ab4', 0, 0, [1, .8, 1]); M.add('flat', g.sph(.955, 11, 6, CUT[0], CUT[1]), '#4a3f7a', 0, 0, [1, .8, 1]);
    M.add('flat', g.sph(.38, 10, 6, CUT[0], CUT[1]), '#8d7fd0', [-.16, .02, -.02]); M.add('gloss', g.ball(.27, 1), '#5a45b8', [-.16, .02, -.06]); M.add('gloss', g.ball(.11, 1), '#f08aa8', [-.10, .05, .16]);
    for (let k = 0; k < 3; k++) M.add('flat', g.cyl(.45 + .075 * k, .45 + .075 * k, .34 - .07 * k, 16, true, PI * .5 + .5, PI - .2), k % 2 ? '#2f8a76' : '#3fa58c', [-.16, .02, -.02]);
    for (let k = 0; k < 4; k++) M.add('gloss', g.tor(.20 + .055 * k, .026, 3, 6, 1.7), '#f2c95c', [.20, -.02, .10], [0, 0, -.85], [1, 1, 3.2]);
    for (const [x, y, z, t] of [[.62, .34, .16, .5], [.70, -.10, .22, 1.7], [.44, -.44, .26, -.5], [-.05, -.60, .20, .2], [-.62, -.34, .26, .9], [.16, .60, .16, -.3], [-.58, .40, .20, -.8]]) M.add('gloss', g.sph(1, 6, 4), '#ee7f4b', [x, y, z], [0, 0, t], [.17, .066, .066]);
    for (const [x, y, z, c, s] of [[.42, .16, .30, '#6fb4ea', .045], [.84, .16, .10, '#f4d970', .04], [-.36, -.55, .28, '#b06ad0', .045], [.62, -.36, .28, '#6fb4ea', .035]]) M.add('glow', g.ball(s), c, [x, y, z]);
    cellStand(M, g, cy);
  });
