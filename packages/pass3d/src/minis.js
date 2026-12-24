// The miniature of Faster than the shark (packages/pass3d): a small round school of silver fish, one of them glowing, for its stations' icon in a
// shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/pass3d/minis.js with the kit named below by
// node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('pass3d.school', 'Faster than the shark', 'A small round school of silver fish, all swimming the same way round; one of them glows orange: it passes something on.', 636, (M, g, r) => {
    M.frame([0, .16, 0]);
    const fish = (a, y, d, s, m, c) => { const f = [-Math.sin(a), 0, Math.cos(a)], p = [d * Math.cos(a), y, d * Math.sin(a)], at = (x, u = 0) => [p[0] + f[0] * x * s, p[1] + u * s, p[2] + f[2] * x * s]; M.add(m, g.tube([at(-.16), at(.02), at(.17)], .062 * s, 2, 5), c); for (const u of [.09, -.09]) M.add(m, g.tube([at(-.13), at(-.27, u)], .026 * s, 1, 4), c); };
    const COL = ['#c9d6dc', '#8fa9b5', '#dfe8ea']; let k = 0;
    for (const [y, d, n] of [[.45, .26, 3], [.72, .44, 5], [1.0, .46, 5], [1.26, .28, 3]]) for (let i = 0; i < n; i++, k++) fish(i / n * 6.283 + y * 3, y, d, 1.05, k === 6 ? 'glow' : 'flat', k === 6 ? '#ffb43b' : COL[k % 3]);
    cellStand(M, g, .06);
  });
