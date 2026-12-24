// The miniature of The living ovary (packages/ovary3d), the story's own ovary cut open: the ripe one's hollow with its egg, smaller ones, the yellow body,
// white scars, the vessels at the top (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/ovary3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('ovary3d.organ', 'Living ovary', 'An ovary cut open: a pale almond with a rosy cut face, one large hollow with its egg on a small hill, smaller hollows, a yellow body, white scars, and the vessels coming in at the top.', 1131, (M, g, r) => {
    const cy = .70, SKIN = '#efd2c0', FACE = '#d99a86', RIM = '#c8685f', HOLE = '#8a5a34', FLOOR = '#e3bd84', EGG = '#fff1cf', HILL = '#e8913a', GOLD = '#f2b51f', CORE = '#8d5a48', SCAR = '#f7f0e4', ART = '#c2473f', VEIN = '#6d3a55';
    M.frame([0, cy, 0], [0, 0, 0]);
    // the back half, and the cut face a little proud of it (the outline is the story's own: rounder at the ripe one's end)
    const out = [], n = 26; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, c = Math.cos(a), s = Math.sin(a); out.push([.80 * c * (1 + .04 * s), (.46 - .05 * c * (s > 0 ? 1 : -1)) * s]); }
    M.add('flat', g.sph(1, 12, 6, PI, PI), SKIN, [0, 0, .02], 0, [.81, .475, .40]);
    M.add('flat', g.ext(out, .035), FACE, [0, 0, .015]);
    // the hollows: a rosy wall round a dark ground, its lit floor below
    for (const [x, y, s] of [[.42, -.14, .215], [-.30, -.20, .125], [-.44, .17, .062], [.11, -.27, .058], [.55, .20, .046], [-.62, -.09, .036]]) {
      if (s > .1) M.add('flat', g.tor(s, s * .13 + .006, 3, 16), RIM, [x, y, .055]); else M.add('flat', g.disc(s * 1.25, 9), RIM, [x, y, .0515]); M.add('flat', g.disc(s, s > .1 ? 16 : 9), HOLE, [x, y, .053]);
      M.add('flat', g.disc(s * .97, s > .1 ? 10 : 6, PI * 1.08, PI * .84), FLOOR, [x, y, .056]);
    }
    M.add('flat', g.ball(.068, 0), HILL, [.33, -.20, .075], 0, [1.1, .75, .8]); M.add('gloss', g.ball(.046, 1), EGG, [.34, -.145, .115]);
    // the yellow body, folded round its core
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; M.add('flat', g.ball(.052, 0), GOLD, [.16 + .115 * Math.cos(a) * .9 + .03 * Math.sin(a), .15 + .085 * Math.sin(a) + .04 * Math.cos(a), .062], [0, 0, a], [1.15, 1, .7]); }
    M.add('flat', g.disc(.075, 7), CORE, [.16, .15, .074], 0, [1.1, .7, 1]);
    for (const [x, y, s] of [[-.20, .08, .05], [-.12, -.12, .036], [.12, -.08, .042], [-.47, -.02, .028]]) M.add('flat', g.oct(s), SCAR, [x, y, .056], [0, 0, x * 9], [1.2, .9, .4]);
    // the vessels come in along the top
    for (let i = 0; i < 8; i++) { const x = -.42 + i * .112, h = .12 + .05 * r(), k = (r() - .5) * .12; M.add('gloss', g.tube([[x * .96, .34 - .12 * Math.abs(x), .0], [x + k, .44 + h * .35, -.03], [x - k * .6, .46 + h, .01]], .019, 4, 3), i % 2 ? ART : VEIN); }
    cellStand(M, g, cy + .23);
  });
