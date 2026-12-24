// The miniature of the story package infection (The stowaway), its card's icon (story.json: minis, icon; tools/packages/SPEC.md,
// "Miniatures"). Built into packages/infection/minis.js with the kit named below (tools/lowpoly/kit-b.js, pasted before this) by
// node tools/lowpoly/build.mjs --only infection, which counts each one's triangles (the fourth argument must match).
// kit: b
  // a round virus with its hooks, a small plane going round it
  def('infection.virus', 'A virus and a plane', 'A round red virus studded with little hooks on a dark plate, and a small white plane circling it on a thread of light.', 548,
    (M, g) => {
      plinth(M, 0.5, 0.05);
      const C = [0, 0.52, 0]; M.add('gloss', g.sph(0.24, 12, 8), '#b8303f', C);
      for (let i = 0; i < 24; i++) { const y = 1 - 2 * (i + 0.5) / 24, r = Math.sqrt(1 - y * y), a = i * 2.399963, d = [r * Math.cos(a), y, r * Math.sin(a)], p = k => d.map((v, j) => C[j] + v * k); M.add('gloss', g.rod(p(0.23), p(0.32), 0.016, 4), '#ff8a97'); }
      const ring = []; for (let i = 0; i <= 20; i++) { const a = -0.4 + i / 20 * 4.6; ring.push([0.45 * Math.cos(a), 0.52 + 0.16 * Math.sin(a), 0.45 * Math.sin(a)]); } M.add('glow', g.tube(ring, 0.007, 20, 3), '#ffd9a0');
      const T = [0.45 * Math.cos(-0.4), 0.52 + 0.16 * Math.sin(-0.4), 0.45 * Math.sin(-0.4)]; M.add('gloss', g.rod([T[0], T[1], T[2] - 0.09], [T[0], T[1], T[2] + 0.09], 0.02, 6), '#f4f4f0'); M.add('gloss', g.rod([T[0] - 0.1, T[1], T[2] - 0.03], [T[0] + 0.1, T[1], T[2] - 0.03], 0.009, 4), '#f4f4f0');
    });
