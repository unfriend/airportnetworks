// The miniature of the story package inside (Inside us), its card's icon (story.json: minis, icon; tools/packages/SPEC.md,
// "Miniatures"). Built into packages/inside/minis.js with the kit named below (tools/lowpoly/kit-b.js, pasted before this) by
// node tools/lowpoly/build.mjs --only inside, which counts each one's triangles (the fourth argument must match).
// kit: b
  // a woman and a man of glass on their plinths, the five organs of the story lit inside them
  def('inside.two', 'A woman and a man of glass', 'A woman and a man of clear glass, each on a pale round plinth, with a brain, a heart, a liver and the muscle of an arm glowing inside them.', 1136,
    (M, g) => {
      const one = (x, s, hip, bust) => {
        M.add('gloss', g.cyl(.17, .18, .05, 14), '#c9c4ba', [x, .025, 0]);
        const P = (u, v, w = 0) => [x + u * s, .05 + v * s, w * s], skin = '#bfe3f7', at = 'glass';
        M.add(at, g.sph(.066, 8, 6), skin, P(0, .93), null, [s * .92, s * 1.18, s]);
        M.add(at, g.rod(P(0, .82), P(0, .88), .028 * s, 7), skin);
        // (the trunk: rings from the neck to the hips)
        const R = [[.83, .035], [.80, .105 - hip * .2], [.70, .108 + bust], [.60, .082 - hip * .3], [.50, .098 + hip], [.45, .092 + hip]];
        for (let i = 0; i < R.length - 1; i++) { const r = g.rod([0, R[i + 1][0], 0], [0, R[i][0], 0], [R[i + 1][1], R[i][1]], 8); M.add(at, r, skin, [x, .05, 0], null, [s, s, s * .62]); }
        for (const e of [-1, 1]) {
          M.add(at, g.rod(P(.055 * e, .47), P(.05 * e, .25), [.052 * s, .038 * s], 7), skin); M.add(at, g.rod(P(.05 * e, .25), P(.048 * e, .02), [.038 * s, .023 * s], 7), skin);
          M.add(at, g.sph(.03, 5, 3), skin, P(.048 * e, .015, .025), null, [s, s * .55, s * 1.7]);
          M.add(at, g.rod(P(.108 * e, .79), P(.142 * e, .60), [.031 * s, .026 * s], 6), skin); M.add(at, g.rod(P(.142 * e, .60), P(.158 * e, .42), [.026 * s, .018 * s], 6), skin);
        }
        M.add('glow', g.sph(.045, 7, 5), '#f2b8c6', P(0, .95), null, [s * .95, s * .85, s * 1.1]);
        M.add('glow', g.sph(.032, 7, 6), '#ff3b4e', P(.018, .70, .02), [0, 0, .5], [s, s * 1.25, s]);
        M.add('glow', g.sph(.042, 7, 5), '#c4602f', P(-.03, .62, .02), [0, 0, .2], [s * 1.25, s * .7, s * .8]);
        M.add('glow', g.rod(P(.112, .775), P(.138, .625), .014 * s, 6), '#ff7a5c');
      };
      one(-.21, .86, .012, .004); one(.21, .93, 0, .006);
    });
