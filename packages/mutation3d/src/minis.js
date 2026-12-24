// The miniature of One wrong letter (packages/mutation3d): a short piece of double helix, its rungs in the letters' colours and one of them wrong, for its stations' icon in a
// shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/mutation3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('mutation3d.helix', 'One wrong letter', 'A short piece of DNA standing upright: two pale strands wind round each other, joined by rungs in orange, pink, blue and yellow; one rung glows and does not quite meet.', 520, (M, g, r) => {
    const COL = ['#e69f00', '#56b4e9', '#f0e442', '#cc79a7'], PAIR = [3, 2, 1, 0], T = 'ACGTGAGC', N = 9; M.frame([0, .16, 0]);
    const at = (i, s) => { const a = i * .60 + s * 2.5; return [.40 * Math.cos(a), .24 + i * .135, .40 * Math.sin(a)]; };
    for (const s of [0, 1]) { const p = []; for (let i = 0; i < N; i++) p.push(at(i, s)); M.add('flat', g.tube(p, .062, 14, 5), s ? '#f2eee4' : '#8f98a8'); }
    for (let i = 0; i < N; i++) { const a = at(i, 0), b = at(i, 1), k = 'ACGT'.indexOf(T[i % 8]), bad = i === 4, m = [0, 1, 2].map(q => (a[q] + b[q]) / 2), d = (bad ? .10 : 0); for (const [p, c, o] of [[a, k, d], [b, bad ? 3 : PAIR[k], -d]]) M.add(bad ? 'glow' : 'flat', g.tube([p, [0, 1, 2].map(q => m[q] + (q === 1 ? o : 0) + (p[q] - m[q]) * (bad ? .18 : .02))], .045, 1, 5), COL[c]); }
    cellStand(M, g, .06);
  });
