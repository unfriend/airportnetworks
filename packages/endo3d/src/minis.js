// The miniature of Down to the roots (packages/endo3d): its tree in small, the ball of roots still on it and a few of its boughs in
// their own colours, for its stations' icon in a shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built
// into packages/endo3d/minis.js with the kit named below by node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('endo3d.tree', 'Tree with its roots', 'A small tree lifted out of the ground, its ball of earth and roots under it, each bough in its own colour.', 956, (M, g, r) => {
    const cr = [[-.42, 1.62, .16, .30, '#a98bea'], [-.55, 1.92, -.16, .32, '#3cc4e6'], [-.20, 2.24, .14, .30, '#5d86f0'], [.10, 2.52, .02, .27, '#34d1a8'], [.36, 2.20, .20, .32, '#e3a03c'], [.52, 1.84, -.12, .40, '#e070d0'], [.34, 1.56, .28, .26, '#f07b5a'], [.02, 1.98, -.34, .28, '#58d06a']];
    for (const [x, y, z, q, c] of cr) M.add('mat', g.ball(q, 1), c, [x, y, z]);
    for (const [a, b, q] of [[[0, .66, 0], [.03, 1.38, 0], [.17, .10]], [[.02, 1.28, 0], [-.44, 1.72, .04], [.09, .05]], [[.02, 1.34, 0], [.42, 1.80, .02], [.09, .05]], [[.03, 1.36, 0], [.04, 2.20, .02], [.08, .04]]]) M.add('mat', g.rod(a, b, q, 7), '#6d5442');
    M.add('mat', g.ball(.62, 1), '#4a3a30', [0, .46, 0], null, [1, .62, 1]);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, x = Math.cos(a) * .52, z = Math.sin(a) * .52; M.add('mat', g.ball(.055, 0), i % 3 ? '#e6c795' : '#ffb43b', [x, .38 + .16 * Math.sin(i * 1.7), z]); }
  });
