// The miniature of The living city (packages/micro3d): a small block of tissue with its layers, its free-standing tubes and its pipes, for its stations' icon in a
// shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/micro3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('micro3d.city', 'Living city', 'A small block cut out of the wall of the bowel: rows of pink tubes on top, some of them standing free, a pale soft layer with a red and a blue pipe, and dark red muscle at the foot.', 1196, (M, g, r) => {
    const ROSE = '#ff8fa6', PALE = '#f1d9c8', FLESH = '#c4564e', DARK = '#8f3a3c'; M.frame([0, .16, 0]);
    M.add('flat', g.box(1.5, .16, 1.0), DARK, [0, .08, 0]); for (let i = 0; i < 7; i++) M.add('flat', g.cyl(.1, .1, 1.0, 5), FLESH, [-.64 + i * .213, .235, 0], [Math.PI / 2, 0, 0]);
    M.add('flat', g.box(1.5, .40, 1.0), PALE, [0, .50, 0]); M.add('flat', g.tube([[-.78, .52, .30], [-.2, .56, .52], [.3, .50, .51], [.8, .54, .40]], .045, 5, 5), '#e0463f'); M.add('flat', g.tube([[-.78, .42, .42], [-.1, .40, .53], [.78, .44, .50]], .062, 5, 5), '#5a5fae'); M.add('flat', g.box(1.5, .04, 1.0), FLESH, [0, .72, 0]);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = -.60 + i * .29 + (j % 2) * .06, z = -.36 + j * .24; M.add('glow', g.cyl(.10, .088, .52, 6), ROSE, [x, 1.0, z]); if (i + j) M.add('flat', g.cyl(.04, .04, .012, 5), '#5a1626', [x, 1.266, z]); }
    cellStand(M, g, .06);
  });
