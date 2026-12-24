// The miniature of the story package muscle (The living muscle), its card's icon (story.json: minis, icon; tools/packages/SPEC.md,
// "Miniatures"). Built into packages/muscle/minis.js with the kit named below (tools/lowpoly/kit-b.js, pasted before this) by
// node tools/lowpoly/build.mjs --only muscle, which counts each one's triangles (the fourth argument must match).
// kit: b
  // an arm, bent, that holds an apple up; the biceps shows red, a thread of light runs down to it
  def('muscle.arm', 'Arm with an apple', 'A bent arm on a dark plate holding up a red apple. The muscle of the upper arm shows red, and a thread of light runs down to it.', 768,
    (M, g) => {
      plinth(M, 0.5, 0.05);
      const S = [-0.24, 0.86, 0], E = [-0.20, 0.30, 0.02], W = [0.20, 0.52, 0.04];
      M.add('gloss', g.rod(S, E, 0.055, 8), '#e3d8cb'); M.add('gloss', g.sph(0.075, 8, 6), '#e3d8cb', E); M.add('gloss', g.sph(0.10, 9, 6), '#e3d8cb', S);
      M.add('gloss', g.rod(E, W, 0.052, 8), '#e3d8cb'); M.add('gloss', g.sph(0.065, 8, 6), '#e3d8cb', W);
      M.add('gloss', g.tube([[-0.21, 0.80, 0.03], [-0.13, 0.60, 0.05], [-0.15, 0.40, 0.04]], 0.075, 8, 8), '#c23a31');   // the biceps
      for (const [x, z] of [[0.27, -0.05], [0.29, 0.03], [0.26, 0.10]]) M.add('gloss', g.rod([0.21, 0.53, 0.04], [x, 0.60, z], 0.018, 5), '#e3d8cb');
      M.add('gloss', g.sph(0.105, 12, 9), '#d23b2c', [0.27, 0.69, 0.03]); M.add('gloss', g.rod([0.27, 0.78, 0.03], [0.285, 0.84, 0.03], 0.008, 4), '#5a3d28');   // the apple
      M.add('glow', g.tube([[-0.34, 0.98, -0.02], [-0.30, 0.84, 0.08], [-0.17, 0.74, 0.10], [-0.10, 0.62, 0.12]], 0.010, 10, 4), '#cfe9ff');   // the nerve
    });
