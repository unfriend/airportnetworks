// The miniature of the story package soil3d (The one that got away), its card's icon (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/soil3d/minis.js with the
// kit named below (tools/lowpoly/kit-b.js, pasted before this) by node tools/lowpoly/build.mjs --only soil3d, which counts each one's triangles (the fourth argument must match).
// kit: b
  // a block of earth cut clean, a white grain on it, wheat behind, a root going down to a point of warm light
  def('soil3d.grain', 'A grain on the ground', 'A block of dark earth cut clean at the front, with a few stalks of green wheat, one white grain of fertiliser on top, and a pale root going down to a small warm light between the crumbs.', 1094,
    (M, g) => {
      plinth(M, 0.5, 0.05); const top = 0.46, B = 0.05;
      M.add('mat', g.box(0.74, top - B, 0.46), '#4a3222', [0, (top + B) / 2, -0.04]);
      for (let i = 0; i < 16; i++) { const a = i * 2.399963, x = 0.33 * Math.cos(a) * Math.sqrt((i + 0.5) / 16), y = B + 0.06 + (top - B - 0.12) * ((i * 7) % 16) / 15; M.add('mat', g.oct(0.022 + 0.02 * ((i * 5) % 7) / 6), i % 3 ? '#6b4a32' : '#8a6a4a', [x, y, 0.19]); }
      const root = [[-0.12, top, 0.05], [-0.08, 0.38, 0.17], [-0.02, 0.30, 0.20], [0.03, 0.22, 0.205], [0.04, 0.16, 0.205]]; M.add('gloss', g.tube(root, 0.013, 14, 5), '#d9c49a');
      M.add('glow', g.sph(0.028, 8, 6), '#ffe9c0', [0.10, 0.20, 0.215]);
      M.add('gloss', g.sph(0.045, 10, 8), '#f6f1e4', [0.16, top + 0.035, 0.08]);
      for (let i = 0; i < 7; i++) { const x = -0.30 + 0.10 * i, z = -0.12 - 0.08 * (i % 2), h = 0.40 + 0.07 * ((i * 3) % 4), l = 0.05 * ((i % 3) - 1); M.add('mat', g.rod([x, top, z], [x + l, top + h, z], 0.008, 4), '#5d8f3a'); for (const s of [-1, 1]) M.add('mat', g.tube([[x + l * 0.4, top + h * 0.35, z], [x + l * 0.4 + 0.06 * s, top + h * 0.62, z + 0.02], [x + l * 0.4 + 0.13 * s, top + h * 0.50, z + 0.03]], 0.008, 5, 3), '#6fa544'); M.add('mat', g.rod([x + l, top + h, z], [x + l * 1.2, top + h + 0.09, z], 0.017, 5), '#c9b25a'); }
    });
