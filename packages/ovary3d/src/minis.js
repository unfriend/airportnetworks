// The miniature of The living ovary (packages/ovary3d), a first simple one: an ovary cut open, follicles in it, one ripe with its egg, a white scar, the tube bending
// over it (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/ovary3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('ovary3d.organ', 'Living ovary', 'An ovary cut open: a pale almond with golden follicles in it, the largest with its egg, one white scar, and the tube with its fringe bending over it.', 1185, (M, g, r) => {
    const cy = .72, SKIN = '#e6b9a8', CUT = '#cf7f72', GOLD = '#f0b44c', EGG = '#fff1cf', SCAR = '#f2ebdd', TUBE = '#e08f8c'; M.frame([0, 0, 0]);
    M.add('flat', g.ball(.5, 2), SKIN, [0, cy, -.06], 0, [1.25, .80, .58]);
    M.add('flat', g.ball(.5, 1), CUT, [0, cy, .13], 0, [1.12, .70, .26]);
    for (const [x, y, s] of [[-.27, .10, .17], [.20, .17, .085], [.38, -.02, .07], [.06, -.18, .075], [-.40, -.14, .05], [.02, .22, .045]]) { M.add('flat', g.ball(s, 1), GOLD, [x, cy + y, .235], 0, [1, 1, .55]); if (s > .1) M.add('glow', g.ball(.05, 1), EGG, [x + .04, cy + y - .05, .34]); }
    M.add('flat', g.ball(.085, 1), SCAR, [.26, cy - .17, .235], 0, [1, .9, .6]);
    M.add('flat', g.tube([[.95, cy + .30, -.1], [.55, cy + .56, -.06], [0, cy + .62, 0], [-.52, cy + .50, .05], [-.74, cy + .22, .10]], .05, 10, 6), TUBE);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; M.add('flat', g.cone(.035, .20, 5), TUBE, [-.76 + .08 * Math.cos(a), cy + .12, .11 + .08 * Math.sin(a)], [0, 0, Math.PI]); }
    cellStand(M, g, cy - .42);
  });
