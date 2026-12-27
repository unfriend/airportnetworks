// The way into the heart (src/SPEC.md, section 9): from the front wall of the left ventricle, in its fat and vessels, through the net of its cells into one of them, along one rod of its muscle and into the break
// in it, to one motor protein that pulls. Its frame: the origin on the wall's skin, +z out of it, +y up; the wall's fibres run there 17.8 degrees up to the right (sets/flesh.js, HT).
{
  const roll = 17.797 * Math.PI / 180, c = Math.cos(roll), s = Math.sin(roll), at = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - 2.6e-3];     // (um in our cell's own frame: HT.place)
  const end = (x, y, z) => at(-20.28 + x, -2.9 + y, 5.6 + z);     // (from the fall's end: HT.fall)
  const off = (u, lw, yaw, p) => { const w = u * Math.pow(10, lw), a = yaw * Math.PI / 180; return [p[0] - w * Math.cos(a), p[1], p[2] + w * Math.sin(a)]; }, by = (u, lw, yaw, x, y, z) => off(u, lw, yaw, end(x, y, z));     // (a place, u view units to the right of the picture's middle: the panel stands on the left)
  // the middle of the one motor's body as it swings: its first bone, which the measured protein is bent by (packages/muscle's head: uBone), in nanometres as it was measured
  let body = null; const motorAt = (set, v) => {
    if (!body || body.of !== set) { body = { of: set, m: null }; set.group.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.uHero && u.uBone && !u.uShade && !o.geometry.attributes.iN0) body.m = o; }); }
    const m = body.m; if (!m) return null; const [q, p] = m.material.uniforms.uBone.value; m.updateWorldMatrix(true, false); return v.set(-2, -6.5, -.4).applyQuaternion(q).add(p).applyMatrix4(m.matrixWorld);
  };
  const on = (x, y, z) => (s, v) => (s.level ? v.set(x, y, z).applyMatrix4(s.level.g.matrixWorld) : null);     // (a place in a set's own frame, for a name)
  WAYS.heart = {
    hand: -1.2, rest: -.75, turn: 0,
    keys: [[-.7, [0, 0, 0], 2, 0], [-1.1, [0, 0, 0], 2, 0], [-1.5, off(.25, -1.5, 0, [0, 0, -.2e-3]), 1, 0], [-1.9, off(.55, -1.9, 0, [0, 0, -.5e-3]), 0, 0], [-2.5, off(.55, -2.5, 0, [0, .8e-3, -1.2e-3]), 3, 0], [-3, off(.45, -3, 0, at(0, 0, 0)), 1, 0], [-3.5, off(.40, -3.5, 4, at(-8, -1, 0)), 1, 4], [-4, off(.45, -4, 8, at(-19, -2.4, 6)), 4, 8], [-4.5, off(.50, -4.5, 14, at(-19, -2.5, 6)), 6, 14], [-5, by(.50, -5, 20, 0, 0, .1), 8, 20], [-5.6, by(.50, -5.6, 26, .28, 0, 0), 12, 26], [-6.15, by(.46, -6.15, 22, .28, 0, .02), 12, 22], [-6.45, by(.45, -6.45, 28, .10, 0, .02), 11, 28], [-6.8, by(.45, -6.8, 30, .02, -.01, 0), 10, 30], [-7.25, by(.45, -7.25, 24, 1e-3, -4e-3, 0), 8, 24],
      [-7.6, by(.42, -7.6, 14, 2e-3, -3.5e-3, 0), 5, 14], [-7.95, by(.38, -7.95, 10, 3e-3, -1.8e-3, 0), 4, 10], [-8.05, by(.38, -8.05, 10, 3e-3, -1.8e-3, 0), 4, 10]],
    marks: [['heart', .12], ['heartcell', 1.1e-4], ['sarcomere', 2.2e-6], ['motor', 1.9e-8]],
    // (names on the things themselves, in the picture as it stands at the stop: sets/tags.js)
    tags: {
      wall: [['', [.449, .770, .019], 'fat', 1], ['', [.960, .470, -.283], 'vessel', 1, -.12], ['', [-.067, -.5, -.119], 'muscle', 1, -.14]],
      net: [['', [-.01, .01, .03], 'one', 1, .2]],
      cell: [['', [.125, .372, .126], 'vessel', 1, .19], ['', [.098, .098, -.029], 'powers', 1, -.3]],
      rod: [['ht_rods', on(1090, 250, 40), 'disc', 1, .30], ['ht_rods', on(260, 60, 20), 'thick', 1, .62], ['ht_rods', on(-930, -210, 20), 'thin', 1, -.42], ['ht_rods', on(0, -330, 10), 'middle', 1, -.36]],
      motors: [['ht_rods', on(-215, -14, 8), 'motor', 1, -.34], ['ht_rods', on(-250, 0, 4), 'thin', 1, .42], ['ht_rods', on(-345, 27, 11), 'thick', 1, .30]],
      motor: [['ht_motor', motorAt, 'motor', -1, -.2], ['ht_rods', on(-268, 0, 4), 'thin', 1, -.55], ['ht_rods', on(-275.8, 6.3, 1), 'swing', 1, .34]],
    },
    stops: { wall: -1.9, net: -3.35, cell: -4.45, rod: -6.15, motors: -6.85, motor: -7.97 },
    cards: [[-1.6, 'heart.wall'], [-2.75, 'heart.net'], [-4.1, 'heart.cell'], [-5.55, 'heart.rod'], [-6.4, 'heart.motors'], [-7.15, 'heart.motor']],
  };
}
