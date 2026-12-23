// The miniature of The living neuron (packages/cdk5live): its pyramidal cell with the switches along its branches, for its stations' icon in a
// shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/cdk5live/minis.js with the kit named
// below by node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('cdk5live.neuron', 'Living neuron', 'A pyramidal nerve cell: a pale cell body, one tall branch that forks at the top, a skirt of branches below with small thorns on them, and the switches called CDK5 glowing green along its skin.', 1045, (M, g, r) => {
    const cy = 1.0, SKIN = '#e8c3a2', DEEP = '#c98f72', GO = '#4dff7a', limb = (pts, a, seg) => M.add('flat', g.tube(pts.map(p => [p[0], p[1] + cy, p[2]]), a, seg || 5, 4), SKIN); M.frame([0, 0, 0]);
    M.add('flat', g.ball(.17, 1), SKIN, [0, cy - .16, 0], 0, [1, 1.12, 1]); M.add('flat', g.cone(.125, .40, 7), SKIN, [0, cy + .10, 0]);
    limb([[0, .1, 0], [.02, .42, .01], [-.01, .70, 0]], .036, 5);
    for (const [x, y, z] of [[-.34, .92, .10], [.30, .95, -.08], [.05, .98, .20]]) limb([[-.01, .66, 0], [x * .45, .80, z * .5], [x, y, z]], .017, 4);
    for (const [y, x, z] of [[.22, .40, .12], [.34, -.38, .10], [.46, .30, -.16]]) limb([[0, y, 0], [x * .5, y + .06, z * .6], [x, y + .16, z]], .015, 4);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 2 * PI + .3, l = .58 + .16 * r(), c = Math.cos(a), s = Math.sin(a), dn = -.34 - .16 * r(), P = [[c * .1, -.22, s * .1], [c * .32, -.26 + dn * .2, s * .32], [c * l, dn, s * l]];
      limb(P, .024, 4);
      const at = v => P[1].map((p, j) => p + (P[2][j] - p) * v + (j === 1 ? .10 * v * (1 - v) : 0));
      for (const [v, u] of [[.15, 1], [.5, -1], [.8, 1]]) { const q = at(v); M.add('flat', g.oct(.024), DEEP, [q[0] - s * .016 * u, q[1] + cy + .026, q[2] + c * .016 * u]); }
      const q = at(.34); M.add('glow', g.ball(.030, 0), GO, [q[0] + s * .012, q[1] + cy + .012, q[2] - c * .012]);
    }
    for (const [x, y, z] of [[.10, .02, .12], [-.12, -.12, .13], [.05, .50, .05], [.20, .30, .08], [-.20, .40, .07], [.02, -.28, .16]]) M.add('glow', g.ball(.034, 0), GO, [x, y + cy, z]);
    cellStand(M, g, cy - .02);
  });
