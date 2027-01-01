// The way into the heart (src/SPEC.md, section 9): from the front wall of the left ventricle, in its fat and vessels, through the net of its cells into one of them, along one rod of its muscle and into the break
// in it, to one motor protein that pulls. Its frame: the origin on the wall's skin, +z out of it, +y up; the wall's fibres run there 17.8 degrees up to the right (sets/flesh.js, HT).
{
  const roll = 17.797 * Math.PI / 180, c = Math.cos(roll), s = Math.sin(roll), at = (x, y, z) => [(x * c - y * s) * 1e-6, (x * s + y * c) * 1e-6, z * 1e-6 - 2.6e-3];     // (um in our cell's own frame: HT.place)
  const SEAM = (x, y, z) => at(-7.6 + x, -22.6 + y, 4.75 + z);     // (from the corner of the seam between two cells: HT.seam)
  const end = (x, y, z) => at(-20.28 + x, -2.9 + y, 5.6 + z);     // (from the fall's end: HT.fall)
  // the middle of the one motor's body as it swings: its first bone, which the measured protein is bent by (packages/muscle's head: uBone), in nanometres as it was measured
  let body = null; const motorAt = (set, v) => {
    if (!body || body.of !== set) { body = { of: set, m: null }; set.group.traverse(o => { const u = o.material && o.material.uniforms; if (u && u.uHero && u.uBone && !u.uShade && !o.geometry.attributes.iN0) body.m = o; }); }
    const m = body.m; if (!m) return null; const [q, p] = m.material.uniforms.uBone.value; m.updateWorldMatrix(true, false); return v.set(-2, -6.5, -.4).applyQuaternion(q).add(p).applyMatrix4(m.matrixWorld);
  };
  const on = (x, y, z) => (s, v) => (s.level ? v.set(x, y, z).applyMatrix4(s.level.g.matrixWorld) : null);     // (a place in a set's own frame, for a name)
  const wall = (x, y, z) => (s, v) => (s.wallAt && TRIP.view.lw < -1.83 ? s.wallAt(v, x, y, z) : null);     // (a place of the heart's wall, mm: sets/ht_wall.js; named once its window is wide enough)
  WAYS.heart = {
    hand: -.97, melt: [-1.495, -1.50], leave: [-1.02, -1.17], rest: -.75, turn: 0,     // (melt: the opened chest stays round the heart till the heart fills the picture; what is left of it at the picture's edge has fallen into the dark then, sets/ht_wall.js, shade; leave: the hall goes before it, or the heart would hang in it alone)
    // (what one comes to see stands straight ahead: in a headset the panel hangs low on the left, the scale low on the right. From one cell to the pulling piece it stands a fifth to a third of a view unit higher, over the panel's edge)
    keys: [[-.7, [0, 0, 0], 2, 0], [-1.1, [-6e-3, -8e-3, 0], 2, 0], [-1.5, [-8e-3, -12e-3, -.2e-3], 1, 0], [-1.9, [-4.6e-3, -4.2e-3, -.5e-3], 0, 0], [-2.2, [-2.0e-3, -2.6e-3, -.8e-3], 1, 0], [-2.5, [-.3e-3, -2.2e-3, -1.4e-3], 3, 0], [-2.8, [.2e-3, -1.85e-3, -2.2e-3], 2, 0], [-3.15, at(0, 0, 0), 1, 0], [-3.5, at(-8, -1, 0), 1, 4], [-4, at(-19, -2.4, 6), 4, 8], [-4.5, at(-20.9, -8.5, 6), 6, 14], [-5, end(-.61, -1.9, .1), 8, 20], [-5.6, end(.28, -.40, 0), 12, 24], [-6, end(.30, -.33, .02), 12, 22], [-6.35, end(.12, -.05, .02), 11, 28], [-6.8, end(.02, -.01, 0), 10, 30], [-7.25, end(1e-3, -4e-3, 0), 8, 24],
      [-7.6, end(.6e-3, -2.6e-3, 0), 5, 14], [-8.0, end(.6e-3, -3.4e-3, 0), 5, 12], [-8.2, end(.2e-3, -4.0e-3, 0), 5, 12]],
    // (beside our own cell, on the one under it: the seam between two of them, torn open and then cut; the heart stands still there. sets/ht_seam.js, whose corner stands in the picture's lower left)
    through: true,     // (pressed again when there: down the trunk, not aside)
    forks: { seam: { from: -4.0, keys: [[-4.0, at(-19, -2.4, 6), 4, 8], [-4.35, SEAM(.3, .2, 1), 4, 12], [-4.8, SEAM(-1.2, -2.0, 0), 2, 16], [-5.3, SEAM(-.1, .2, 0), -4, 20], [-5.6, SEAM(.25, .75, 0), -8, 23], [-5.9, SEAM(.25, .22, 0), -11, 25], [-6.2, SEAM(.19, .04, 0), -14, 26], [-6.5, SEAM(.105, .09, 0), -15, 27], [-6.75, SEAM(.06, .11, 0), -15, 28]] } },
    marks: [['heart', .12], ['heartcell', 1.1e-4], ['sarcomere', 2.2e-6], ['motor', 1.9e-8]],
    // (names on the things themselves, in the picture as it stands at the stop: sets/tags.js)
    tags: {
      wall: [['ht_wall', wall(-.3, 14.5, .8), 'fat', -1, .30], ['ht_wall', wall(7.5, 11, .8), 'vessel', 1, .16], ['ht_wall', wall(.6, -1.6, -2.6), 'muscle', 1, -.42]],
      net: [['', [.14, .02, .03], 'one', 1, .30]],
      cell: [['', [-.25, .49, .126], 'vessel', 1, .26], ['', [-.24, 0, -.029], 'powers', 1, -.46]],
      rod: [['ht_rods', on(1000, 250, 40), 'disc', 1, .30], ['ht_rods', on(260, 60, 20), 'thick', 1, .62], ['ht_rods', on(850, -110, 20), 'thin', 1, -.22], ['ht_rods', on(0, -330, 10), 'middle', 1, -.36]],
      seam: [['ht_seam', on(-.02, 2.05, 0), 'seam', -1, .30], ['ht_seam', on(1.12, .0, -.13), 'step', 1, -.30], ['ht_seam', on(-1.5, 1.32, 0), 'powers', -1, .22], ['ht_seam', on(3.0, -.56, -.2), 'rods', 1, -.34]],
      doors: [['ht_seam', on(-.05, .37, 0), 'rivet', -1, .20], ['ht_seam', on(-.09, .11, 0), 'rope', -1, .05], ['ht_seam', on(.32, .004, -.08), 'doors', 1, .34]],
      motors: [['ht_rods', on(-215, -14, 8), 'motor', 1, -.34], ['ht_rods', on(-250, 0, 4), 'thin', 1, .42], ['ht_rods', on(-345, 27, 11), 'thick', 1, .30]],
      motor: [['ht_motor', motorAt, 'motor', -1, -.2], ['ht_rods', on(-268, 0, 4), 'thin', 1, -.55], ['ht_rods', on(-275.8, 6.3, 1), 'swing', -1, .22]],
    },
    stops: { wall: -1.9, net: -3.9, cell: -4.5, rod: -6.12, motors: -6.62, motor: -8.12, 'seam/seam': -5.6, 'seam/doors': -6.55 },
    cards: [[-1.6, 'heart.wall'], [-3.42, 'heart.net'], [-4.1, 'heart.cell'], [-5.55, 'heart.rod'], [-6.4, 'heart.motors'], [-7.5, 'heart.motor'], [-4.95, 'heart.seam', 'seam'], [-5.9, 'heart.doors', 'seam']],
  };
}
