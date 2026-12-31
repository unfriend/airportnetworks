// The way into the biceps (src/SPEC.md, section 9): from the whole muscle through a surgeon's cut across it, over the wet face of the cut to one bundle that stands out of it, down its flank to one fibre, through the
// window in its skin and along one rod to one motor protein; or, beside the window, to where the nerve ends on the same fibre (the fork `nerve`), or to its flank, where its skin is cut across (the fork `skin`). Its frame: the origin on the muscle's skin, +z out of the arm, +y up along it
// (sets/flesh.js, MU: where the fall ends, how the fibre lies there: the same three numbers stand here).
{
  const F = [2.2511e-3, 2.8543e-3, -7.6771e-3], X = [-.0005, 1, -.0015], Z = [0, .0015, 1], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]], mix = (a, b, c) => [0, 1, 2].map(i => X[i] * a + Y[i] * b + Z[i] * c);
  const end = (x, y, z) => [F[0] + x, F[1] + y, F[2] + z], um = (x, y, z) => mix(x, y, z + 1.75).map((v, i) => F[i] + v * 1e-6 - Z[i] * 1.75e-6);     // (um: from the fibre's skin over the fall's end, in the fibre's own frame: x along it, z out of it; deep: from the fall's end itself, the top of a rod, 1.75 um under the skin)
  const deep = (x, y, z) => um(x, y, z - 1.75);
  const side = (lw, d, x = 0) => { const w = 4.4e6 * Math.pow(10, lw); return um(x - .05 * w, .13 * w, -d); };     // (a place so far aside of the fall that this stands at the right: um)
  // from where one looks at the fibre: so many degrees up along it, so many across it, from straight before it
  const D = Math.PI / 180, from = (up, over = 0) => { const n = mix(Math.sin(up * D) * Math.cos(over * D), Math.sin(over * D), Math.cos(up * D) * Math.cos(over * D)); return [Math.atan2(n[1], Math.hypot(n[0], n[2])) / D, -Math.atan2(n[0], n[2]) / D]; };
  const TURN = 28, on = (lw, p, look) => [lw, p, ...look];     // (the figure stands turned by TURN, and the branch with it, so that the arm is before nothing but the hall)
  const spot = (x, y, z) => (s, v) => (s.level ? v.set(x, y, z).applyMatrix4(s.level.g.matrixWorld) : null);     // (a place in a set's own frame, for a name)
  const NERVE = from(4, -30), END = [64, 0, 1.39834], ONE = [64.256, -24.997, -4.6], hero = (x, y) => um(END[0] + (ONE[0] + x) / 1e3, -ONE[2] / 1e3, END[2] + (ONE[1] + y) / 1e3), NTIP = { page: [-3.62, -4.9, 100], xr: [-3.62, -4.9, 100] };     // (the nerve's end: how the way stands, where the ending's own frame lies, um, and how far it turns)
  const SK = (x, y, z) => um(8 + x, -28.4 + .803 * y + .596 * z, -15.3 - .596 * y + .803 * z);     // (from the middle of the cut through the skin, in its own frame, um: x along the fibre, y into it, z out of the cut's face: MU.skin)
  WAYS.muscle = {
    hand: -1.0, melt: [-1.92, -1.96], leave: [-.95, -1.15], rest: -.75, opens: 'arm', turn: TURN,
    // (what one comes to see stands right of the panel and over its middle: aside, so far to the left and down one looks, in widths of the picture, 4.4 units)
    keys: [on(-.55, [-.02, -.02, 0], [2, 0]), on(-.95, [-.012, -.02, 0], [4, 0]), on(-1.25, [-7e-3, -8e-3, -6e-3], [16, -2]), on(-1.75, [-8e-3, -5e-3, -14e-3], [38, -6]), on(-2.05, end(-3.2e-3, -2e-3, -3e-3), [40, -10]), on(-2.5, end(-1.5e-3, -.4e-3, -.6e-3), [30, -14]), on(-3, side(-3, 0, -400), [8, -26]), on(-3.6, side(-3.6, 0), from(4, -30)),
      on(-4.4, side(-4.4, 1.75), from(8, -22)), on(-5, side(-5, 1.75), from(20, -14)), on(-5.6, side(-5.6, 1.75), from(30, -10)), on(-6.05, side(-6.05, 1.75, .20), from(30, -10)), on(-6.4, side(-6.4, 1.75, .05), from(22, -12)), on(-6.8, deep(.02, .01, 0), from(16, -13)), on(-7.25, deep(1e-3, -1e-3, 0), from(16, -10)),
      on(-7.6, deep(1.8e-3, -1e-3, 0), from(16, -5)), on(-8.0, deep(-.6e-3, -1.4e-3, 0), from(12, -4)), on(-8.2, deep(-1e-3, -2e-3, 0), from(12, -4))],
    forks: { nerve: { from: -3.6, stand: NERVE, tip: NTIP, keys: [[-3.6, side(-3.6, 0), ...NERVE], [-4.2, um(58, 0, 0), ...NERVE], [-4.9, um(62, 2, 1), ...NERVE], [-5.5, um(...END), ...NERVE], [-6.6, um(...END), ...NERVE], [-7.0, hero(-28, 4), ...NERVE], [-7.5, hero(-7, 1), ...NERVE], [-8.05, hero(0, 1), ...NERVE]] },     // (the turn from there on is the ending's own: sets/mu_end.js)
      skin: { from: -4.4, keys: [[-4.4, side(-4.4, 1.75), ...from(8, -22)], [-4.75, SK(-1, 7, 0), ...from(10, -23)], [-5.15, SK(-.3, 1.4, 0), ...from(12, -22)], [-5.6, SK(.0, .45, 0), ...from(11, -20)], [-6.05, SK(.05, .10, 0), ...from(10, -18)], [-6.5, SK(.0, .020, 0), ...from(9, -17)], [-7.05, SK(-.010, .004, .002), ...from(8, -16)], [-7.45, SK(-.003, -.002, .004), ...from(8, -14)], [-7.8, SK(-.0008, -.0028, .0045), ...from(7, -10)], [-8.1, SK(-.0004, -.0032, .0045), ...from(6, -8)]] } },     // (one looks between the skin's bare face and the cut's: the figure stands turned by TURN)
    marks: [['biceps', .2], ['bundle', 2.6e-3], ['fibre', 5.3e-5], ['sarcomere', 2.6e-6], ['motor', 1.9e-8]],
    stops: { cut: -1.75, bundle: -2.55, fibre: -3.7, inside: -4.6, rod: -6.05, motors: -6.62, motor: -8.12, 'nerve/nerve': -4.9, 'nerve/channel': -7.75, 'skin/skin': -5.55, 'skin/chain': -7.05, 'skin/post': -7.98 },
    // (names on the things themselves: sets/tags.js; at the motor the heart's way has the place, whose set is the same)
    tags: {
      cut: [['mu_cut', spot(2.25, 3.05, -7.9), 'bundle', 1, .22], ['mu_cut', spot(-2.72, 1.0, -6.62), 'twig', 1, .62], ['mu_cut', spot(-4.42, .8, -6.02), 'vessel', -1, .50]],     // (mm, in the wound's own frame: models/mu_cut.py, SITES)
      bundle: [['', [.352, .38, .1], 'fibres', 1, .40], ['', [.28, -.245, .1], 'sleeve', 1, -.12], ['mu_cut', spot(2.05, 1.08, -6.78), 'fat', 1, -.36], ['mu_cut', spot(8.62, .75, -8.18), 'twig', 1, .62]],
      fibre: [['', [.55, 1.45, .05], 'fibre', 1, .25], ['mu_fibre', spot(60, 48, -32), 'vessel', -1, .75]],
      inside: [['mu_cell', spot(-6.4, -3.9, 7.05), 'nucleus', 1, .40], ['mu_cell', spot(-27, 1.5, 6.6), 'rods', 1, -.30]],
      rod: [['mu_rods', spot(-1235, -60, 60), 'disc', 1, -.16], ['mu_rods', spot(400, -200, 20), 'thick', 1, .1], ['mu_rods', spot(1010, -240, 20), 'thin', 1, .1], ['mu_rods', spot(0, -330, 10), 'middle', 1, .06]],
      motors: [['mu_rods', spot(-340, -14, 8), 'motor', 1, -.2], ['mu_rods', spot(-235, 0, 4), 'thin', 1, .22], ['mu_rods', spot(-270, -27, 11), 'thick', 1, .05]],
      motor: [['mu_motor', WAYS.heart.tags.motor[0][1], 'motor', 1, -.2], ['mu_rods', spot(-290, 0, 4), 'thin', -1, -.12], ['mu_rods', spot(-275.8, 6.3, 1), 'swing', -1, .40]],
      nerve: [['mu_gap', spot(-19.5, 8.4, -17.5), 'nerve', 1, .22], ['mu_gap', spot(10.8, 1.75, -5.6), 'ending', 1, .30]],
      skin: [['mu_skin', spot(1.35, -.215, 0), 'coat', 1, .30], ['mu_skin', spot(.55, -.05, -.02), 'felt', 1, .16], ['mu_skin', spot(-1.24, .02, 0), 'powers', 1, -.12], ['mu_skin', spot(-1.75, .62, 0), 'rods', -1, -.05]],
      chain: [['mu_skin', spot(.086, .0145, .008), 'springy', -1, .30], ['mu_skin', spot(.044, .099, .006), 'thread', -1, .16], ['mu_skin', spot(.006, -.016, .004), 'post', 1, -.30], ['mu_skin', spot(.0165, -.060, .007), 'cross', 1, .40]],
      post: [['mu_skin', spot(-.0006, -.0140, .0055), 'grip', 1, -.42], ['mu_skin', spot(.0022, -.0086, .0052), 'three', 1, .62], ['mu_skin', spot(-.0105, .0, .0015), 'coat', 1, -.20], ['mu_skin', spot(.0010, .0062, .0042), 'rodend', -1, .34]],
      channel: [['mu_gap', spot(ONE[0] / 1e3, (ONE[1] + 5) / 1e3, 0), 'channel', 1, .62]],
    },
    cards: [[-1.0, 'muscle.whole'], [-1.5, 'muscle.cut'], [-2.2, 'muscle.bundle'], [-3.0, 'muscle.fibre'], [-4.1, 'muscle.inside'], [-5.45, 'muscle.rod'], [-6.35, 'muscle.motors'], [-7.5, 'muscle.motor'], [-4.0, 'muscle.nerve', 'nerve'], [-7.0, 'muscle.channel', 'nerve'], [-4.85, 'muscle.skin', 'skin'], [-6.2, 'muscle.chain', 'skin'], [-7.55, 'muscle.post', 'skin']],
  };
}
