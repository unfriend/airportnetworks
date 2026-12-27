// The way into the heart (src/SPEC.md, section 9): from the front wall of the left ventricle, in its fat and vessels, through the net of its cells into one of them, along one rod of its muscle and into the break
// in it, to one motor protein that pulls. Its frame: the origin on the wall's skin, +z out of it, +y up; the wall's fibres run there 17.8 degrees up to the right (sets/flesh.js, HT).
{
  const roll = 17.797 * Math.PI / 180, c = Math.cos(roll), s = Math.sin(roll), at = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - 2.6e-3];     // (um in our cell's own frame: HT.place)
  const end = (x, y, z) => at(-20.28 + x, -2.9 + y, 5.6 + z);     // (from the fall's end: HT.fall)
  // the middle of the one motor's body as it swings: its first bone, which the measured protein is bent by (packages/muscle's head: uBone), in nanometres as it was measured
  let body = null; const motorAt = (set, v) => {
    if (!body || body.of !== set) { body = { of: set, m: null }; set.group.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.uHero && u.uBone && !o.geometry.attributes.iN0) body.m = o; }); }
    const m = body.m; if (!m) return null; const [q, p] = m.material.uniforms.uBone.value; m.updateWorldMatrix(true, false); return v.set(-2, -6.5, -.4).applyQuaternion(q).add(p).applyMatrix4(m.matrixWorld);
  };
  WAYS.heart = {
    hand: -1.2, rest: -.75, turn: 0,
    keys: [[-.7, [0, 0, 0], 2, 0], [-1.1, [0, 0, 0], 2, 0], [-2, [0, 0, -.5e-3], 0, 0], [-3, at(0, 0, 0), 0, 0], [-4, at(-19, -2.4, 6), 4, 8], [-5, end(0, 0, .1), 8, 20], [-5.9, end(.16, 0, .04), 10, 30], [-6.2, end(.10, 0, .03), 10, 32], [-6.7, end(.02, -.01, 0), 10, 32], [-7.25, end(0, -5e-3, 0), 8, 26],
      [-7.62, end(-1.5e-3, -2.0e-3, 1e-3), 5, 16], [-7.98, end(3.8e-3, -2.6e-3, 2e-3), 4, 12], [-8.15, end(4.4e-3, -3.4e-3, 2e-3), 4, 12]],
    marks: [['heart', .12], ['heartcell', 1.1e-4], ['sarcomere', 2.2e-6], ['motor', 1.9e-8]],
    // (names on the things themselves, in the picture as it stands at the stop: sets/tags.js)
    tags: {
      wall: [['', [.449, .770, .019], 'fat', 1], ['', [.960, .470, -.283], 'vessel', 1, -.12], ['', [-.067, -.5, -.119], 'muscle', 1, -.14]],
      net: [['', [-.01, .01, .03], 'one', 1, .2]],
      cell: [['', [.125, .372, .126], 'vessel', 1, .19], ['', [.098, .098, -.029], 'powers', 1, -.3]],
      rod: [['', [-.174, .303, -.29], 'threads', 1, .3], ['', [1.631, .049, -.95], 'power', -1, -.2]],
      motors: [['', [-.523, .016, .265], 'motor', -1], ['', [0, .352, .1], 'thin', 1, .17], ['', [-.266, .388, .1], 'thick', -1, .15]],
      motor: [['ht_motor', motorAt, 'motor', -1, -.2], ['', [1.0, .66, -.028], 'thin', 1, -.2]],
    },
    stops: { wall: -1.9, net: -3.35, cell: -4.45, rod: -5.9, motors: -6.85, motor: -7.98 },
    cards: [[-1.6, 'heart.wall'], [-2.75, 'heart.net'], [-4.1, 'heart.cell'], [-5.55, 'heart.rod'], [-6.4, 'heart.motors'], [-7.15, 'heart.motor']],
  };
}
