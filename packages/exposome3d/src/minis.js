// The miniature of the story package exposome3d (One ordinary morning), its card's icon (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/exposome3d/minis.js
// with the kit named below (tools/lowpoly/kit-b.js, pasted before this) by node tools/lowpoly/build.mjs --only exposome3d, which counts each one's triangles (the fourth argument must match).
// kit: b
  // a small table with a cup, a slice of toast and a lemon; behind them an orb web with drops
  def('exposome3d.table', 'Breakfast and a web', 'A small round table with a cup, a slice of toast and a lemon, and behind them a spider\'s web with drops of dew.', 696,
    (M, g) => {
      plinth(M, 0.5, 0.05);
      M.add('gloss', g.rod([-0.26, 0.05, 0.16], [-0.26, 0.21, 0.16], 0.085, 10), '#e8e2d6'); M.add('gloss', g.rod([-0.26, 0.205, 0.16], [-0.26, 0.215, 0.16], 0.07, 10), '#4a2a18');
      M.add('gloss', g.tube([[-0.34, 0.18, 0.18], [-0.40, 0.16, 0.20], [-0.39, 0.10, 0.20], [-0.33, 0.09, 0.18]], 0.012, 6, 4), '#e8e2d6');
      M.add('gloss', g.rod([0.02, 0.05, 0.26], [0.02, 0.085, 0.26], 0.10, 4), '#b9702f'); M.add('gloss', g.sph(0.075, 10, 7), '#f0c62e', [0.27, 0.125, 0.18]);
      const C = [0.06, 0.62, -0.12], P = (k, r) => [C[0] + r * Math.cos(k * Math.PI / 4 + 0.2), C[1] + r * Math.sin(k * Math.PI / 4 + 0.2), C[2]];
      for (let k = 0; k < 8; k++) { M.add('glow', g.rod(C, P(k, 0.40), 0.006, 3), '#dcebf5'); for (const r of [0.13, 0.23, 0.33]) M.add('glow', g.rod(P(k, r), P(k + 1, r), 0.005, 3), '#dcebf5'); }
      for (const [k, r] of [[0, 0.23], [1, 0.33], [2, 0.13], [3, 0.33], [4, 0.23], [5, 0.33], [6, 0.23], [7, 0.13]]) M.add('glow', g.sph(0.018, 5, 4), '#f2c271', P(k, r));
    });
