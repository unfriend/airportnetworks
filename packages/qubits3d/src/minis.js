// The miniature of The coldest map (packages/qubits3d): its cube in small, eight glass bulbs joined by tubes, one of them lit, over a gold
// plate, for its stations' icon in a shared room (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into
// packages/qubits3d/minis.js with the kit named below by node tools/lowpoly/build.mjs, which counts its triangles.
// kit: b
  def('qubits3d.cube', 'Cube over a gold plate', 'A cube of eight glass bulbs joined by tubes, light running from one corner to the one across, over the gold plate it is cooled by.', 1008, (M, g, r) => {
    const S = .56, Y = 1.28, c = i => [i >> 2 & 1 ? S : -S, Y + (i & 1 ? S : -S), i >> 1 & 1 ? S : -S], lit = { 0: '#ff9a2e', 7: '#4fd0ff', 3: '#9a6bff' };
    for (let i = 0; i < 8; i++) M.add(lit[i] ? 'glow' : 'gloss', g.ball(.19, 1), lit[i] || '#9fc3dc', c(i));
    for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) M.add('gloss', g.tube([c(a), c(b)], a & 1 ^ b & 1 ? .075 : .055, 1, 5), '#6f94b5');
    M.add('gloss', g.cyl(.98, .98, .11, 20), '#e2a53c', [0, .10, 0]); M.add('mat', g.cyl(.90, .90, .05, 12), '#8a5a1c', [0, .03, 0]);
    for (let k = 0; k < 6; k++) { const t = k / 6 * 2 * PI + .5; M.add('gloss', g.cyl(.045, .045, .16, 5), '#d9dde4', [.84 * Math.cos(t), .22, .84 * Math.sin(t)]); }
  });
