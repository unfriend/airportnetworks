// The miniature of The living body (packages/pet3d): a small person of glass with the organs that shine in a PET scan, for its stations' icon in a shared
// room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/pet3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('pet3d.body', 'Living body', 'A small standing person in dark glass, with the organs glowing warm inside: the brain brightest, then the heart, the liver, the kidneys and the bladder.', 1012, (M, g, r) => {
    const SK = '#33466b', DP = '#263655', HOT = '#ffb347', MID = '#ff7a1f', LOW = '#c9480e', limb = (pts, a, c) => M.add('flat', g.tube(pts, a, 6, 3), c || SK); M.frame([0, 0, 0]);
    const y = v => .98 + v * 1.02;
    M.add('flat', g.ball(.105, 1), SK, [0, y(.80), 0], 0, [.86, 1.14, .98]); limb([[0, y(.70), 0], [0, y(.64), 0], [0, y(.58), 0]], .045);
    limb([[0, y(.60), 0], [0, y(.42), 0], [0, y(.16), 0]], .150); M.add('flat', g.ball(.165, 1), SK, [0, y(.52), 0], 0, [1.18, .62, .66]); M.add('flat', g.ball(.16, 1), SK, [0, y(.08), 0], 0, [1.05, .72, .72]);
    for (const s of [-1, 1]) { limb([[.19 * s, y(.55), 0], [.245 * s, y(.33), .01], [.285 * s, y(.08), .05]], .042); M.add('flat', g.ball(.045, 0), DP, [.295 * s, y(.02), .06]); limb([[.085 * s, y(.05), 0], [.105 * s, y(-.32), .01], [.115 * s, y(-.78), -.01]], .066); M.add('flat', g.ball(.06, 0), DP, [.12 * s, y(-.83), .04], 0, [.8, .5, 1.5]); }
    M.add('glow', g.ball(.088, 1), HOT, [0, y(.815), .035], 0, [.86, .90, 1.0]); M.add('glow', g.ball(.052, 1), HOT, [.035, y(.47), .13], 0, [1, 1.1, .8]);
    M.add('glow', g.ball(.085, 1), MID, [-.075, y(.345), .11], 0, [1.15, .66, .62]); for (const s of [-1, 1]) M.add('glow', g.ball(.034, 0), HOT, [.075 * s, y(.24), .125], 0, [.8, 1.4, .7]); M.add('glow', g.ball(.034, 1), HOT, [0, y(.04), .115]);
    for (let i = 0; i < 7; i++) { const a = i * .9; M.add('glow', g.oct(.018), LOW, [.07 * Math.cos(a), y(.16 + .015 * i), .135]); }
    cellStand(M, g, .06);
  });
