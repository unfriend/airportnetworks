// The miniatures of the picnic test scene (On the blanket): the blanket in small, for its stations' icon in a shared room
// (story.json: minis, icon; tools/packages/SPEC.md, "Miniatures"). Built into packages/picnic/minis.js with the kit named
// below (tools/lowpoly/kit-b.js, pasted before this: def, Mini's shapes M.g, NAVY ...) by node tools/lowpoly/build.mjs,
// which counts each one's triangles (the fourth argument must match). Each key is 'picnic.<set>'.
// kit: b
  // the tartan blanket on a disc of grass, the person asleep on it (linen shirt, sand shorts, sunglasses on, the head on
  // a rolled mustard jumper, the right knee up), the wicker basket, the green bottle and two apples
  def('picnic.blanket', 'Picnic blanket', 'A tartan picnic blanket on a disc of grass, a person asleep on it with sunglasses on and the head on a rolled jumper, a wicker basket, a green bottle and two apples beside them.', 864,
    (M, g) => {
      M.add('mat', g.cyl(0.5, 0.52, 0.04, 16), '#3f6a22', [0, 0.02, 0]);   // the grass
      // the tartan: red ground, cream and green bands both ways (dive's family of colours)
      // (each of the plane's 10 x 8 cells one colour: a band every fourth cell both ways, on a red ground)
      const tartan = (w, n, l) => { const u = Math.floor((l.x + 0.31) / 0.062) % 4 === 1, v = Math.floor((l.y + 0.25) / 0.0625) % 4 === 1; return u && v ? '#f1e6c8' : u || v ? '#173d24' : '#b3262e'; };
      M.add('flat', g.plane(0.62, 0.5, 10, 8), tartan, [0, 0.042, 0.02], [-PI / 2, 0, 0]);
      // the person, lying 30 degrees across, feet towards +x, head towards -x (the frame turns the parts that follow)
      M.frame([0.02, 0.05, 0.02], [0, 0.52, 0]);
      const skin = '#d9a27e', shirt = '#a9c4dc', shorts = '#c8b48a';
      M.add('mat', g.sph(0.045, 8, 6), skin, [-0.24, 0.035, 0]);   // the head
      M.add('mat', g.sph(0.047, 8, 3, 0, 2 * PI, 0, PI * 0.45), '#3a2a1e', [-0.25, 0.038, 0]);   // the hair, on the crown
      M.add('gloss', g.box(0.012, 0.012, 0.05), '#0b0d10', [-0.205, 0.05, 0]);   // the sunglasses
      M.add('mat', g.cyl(0.03, 0.03, 0.09, 8), '#d9a43a', [-0.28, 0.022, 0], [PI / 2, 0, 0]);   // the rolled jumper
      M.add('mat', g.cyl(0.018, 0.02, 0.04, 6), skin, [-0.185, 0.03, 0], [0, 0, PI / 2]);   // the neck
      M.add('mat', g.box(0.17, 0.05, 0.11), shirt, [-0.08, 0.03, 0]);   // the chest in the shirt
      M.add('mat', g.box(0.09, 0.045, 0.1), shorts, [0.045, 0.028, 0]);   // the shorts
      M.add('mat', g.rod([-0.14, 0.03, 0.065], [0.0, 0.025, 0.07], 0.016, 6, true), shirt);   // the right arm along the side
      M.add('mat', g.rod([0.0, 0.025, 0.07], [0.06, 0.02, 0.075], 0.013, 6, true), skin);
      M.add('mat', g.rod([-0.14, 0.03, -0.065], [-0.06, 0.04, -0.06], 0.016, 6, true), shirt);   // the left arm, the hand on the belly
      M.add('mat', g.rod([-0.06, 0.04, -0.06], [-0.01, 0.06, -0.01], 0.013, 6, true), skin);
      M.add('mat', g.rod([0.08, 0.025, 0.03], [0.27, 0.02, 0.03], 0.02, 6, true), skin);   // the left leg, flat
      M.add('mat', g.rod([0.08, 0.025, -0.03], [0.16, 0.12, -0.03], 0.021, 6, true), skin);   // the right knee, raised
      M.add('mat', g.rod([0.16, 0.12, -0.03], [0.21, 0.02, -0.03], 0.018, 6, true), skin);
      M.add('mat', g.box(0.06, 0.02, 0.03), skin, [0.29, 0.02, 0.03]);   // the feet
      M.add('mat', g.box(0.06, 0.02, 0.03), skin, [0.23, 0.015, -0.03]);
      M.frame();
      // the basket (wicker, its handle over the top), the bottle and two apples
      M.add('mat', g.box(0.14, 0.08, 0.1), '#a8763e', [0.22, 0.09, -0.2]);
      M.add('mat', g.tor(0.05, 0.007, 4, 10, PI), '#7a522a', [0.22, 0.13, -0.2]);
      M.add('gloss', g.cyl(0.018, 0.022, 0.1, 10), '#1f5a2c', [-0.06, 0.1, -0.2]);
      M.add('gloss', g.cyl(0.008, 0.012, 0.04, 8), '#1f5a2c', [-0.06, 0.17, -0.2]);
      M.add('gloss', g.sph(0.018, 6, 4), '#c0302a', [0.07, 0.068, -0.19]);
      M.add('gloss', g.sph(0.018, 6, 4), '#9fbf3a', [0.1, 0.068, -0.17]);
    });
