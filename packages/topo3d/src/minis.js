// The miniature of The living tissue (packages/topo3d): its land in small, a cut block whose ground rises with the distance to
// the nearest cell, the water halfway up, for its stations' icon in a shared room (story.json: minis, icon;
// tools/packages/SPEC.md, "Miniatures"). Built into packages/topo3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('topo3d.land', 'Land of the cells', 'A square of land on a stand: a glowing cell at the bottom of every valley, snow on the highest ground, turquoise water in the valleys.', 798, (M, g, r) => {
    const S = 0.92, N = 14, Y0 = 0.42, UP = 1.75, W = 0.17, cells = [[-.70, -.62], [-.30, -.78], [.16, -.70], [.62, -.74], [-.80, -.18], [.78, -.24], [-.74, .30], [-.42, .62], [.02, .74], [.44, .56], [.76, .22], [-.40, -.34], [.80, .74], [-.80, .80]];
    const near = (x, z) => Math.min(...cells.map(c => Math.hypot(c[0] - x, c[1] - z))), hy = (x, z) => Y0 + UP * near(x, z), rock = ['#6d3f5e', '#a8627f', '#e9d6de'].map(c => M.rgb(c));
    const top = g.plane(2 * S, 2 * S, N, N); top.rotateX(-PI / 2); const p = top.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hy(p.getX(i), p.getZ(i))); top.computeVertexNormals();
    M.add('flat', top, w => { const h = near(w.x, w.z); return h < .20 ? lerp(rock[0], rock[1], h / .20) : lerp(rock[1], rock[2], Math.min(1, (h - .20) / .14)); });
    for (const [t, s] of [[0, S], [PI / 2, S], [PI, S], [-PI / 2, S]]) {   // the cut sides, down to the stand
      const w = g.plane(2 * S, 1, N, 1), q = w.attributes.position, c = Math.round(Math.cos(t)), e = Math.round(Math.sin(t)); for (let i = 0; i < q.count; i++) { const u = q.getX(i), x = u * c + s * e, z = s * c - u * e; q.setXYZ(i, x, q.getY(i) > 0 ? hy(x, z) : .16, z); } w.computeVertexNormals(); M.add('flat', w, v => (Math.floor(v.y * 9) % 2 ? '#a56a86' : '#bd829c'));
    }
    const water = g.plane(2 * S - .01, 2 * S - .01, 1, 1); water.rotateX(-PI / 2); M.add('gloss', water, '#17a3a6', [0, Y0 + UP * W, 0]);
    for (const [x, z] of cells) M.add('glow', g.ball(.042, 0), '#a8fff0', [x, Y0 + UP * W + .012, z]);
    M.add('mat', g.box(2.06, .12, 2.06), NAVY, [0, .10, 0]);
  });
