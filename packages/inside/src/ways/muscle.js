// The way into the biceps (src/SPEC.md, section 9): from the whole muscle through a surgeon's cut across it, over the wet face of the cut to one bundle that stands out of it, down its flank to one fibre, through the
// window in its skin and along one rod to one motor protein; or, beside the window, to where the nerve ends on the same fibre (the fork `nerve`). Its frame: the origin on the muscle's skin, +z out of the arm, +y up along it
// (sets/flesh.js, MU: where the fall ends, how the fibre lies there: the same three numbers stand here).
{
  const F = [2.3195e-3, -4.6314e-3, -5.9817e-3], X = [-.0024, .9989, -.0461], Z = [.0175, .0462, .9988], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]], mix = (a, b, c) => [0, 1, 2].map(i => X[i] * a + Y[i] * b + Z[i] * c);
  const end = (x, y, z) => [F[0] + x, F[1] + y, F[2] + z], um = (x, y, z) => mix(x, y, z + 1.75).map((v, i) => F[i] + v * 1e-6 - Z[i] * 1.75e-6);     // (um: from the fibre's skin over the fall's end, in the fibre's own frame: x along it, z out of it; deep: from the fall's end itself, the top of a rod, 1.75 um under the skin)
  const deep = (x, y, z) => um(x, y, z - 1.75);
  // from where one looks at the fibre: so many degrees up along it, so many across it, from straight before it
  const D = Math.PI / 180, from = (up, over = 0) => { const n = mix(Math.sin(up * D) * Math.cos(over * D), Math.sin(over * D), Math.cos(up * D) * Math.cos(over * D)); return [Math.atan2(n[1], Math.hypot(n[0], n[2])) / D, -Math.atan2(n[0], n[2]) / D]; };
  const TURN = 28, left = (u, lw, p, [, over]) => { const w = u * Math.pow(10, lw), a = (over - TURN) * D; return [p[0] - w * Math.cos(a), p[1], p[2] + w * Math.sin(a)]; }, on = (lw, u, p, look) => [lw, left(u, lw, p, look), ...look];     // (a place u view units to the right of the picture's middle: the panel stands on the left. The figure stands turned by TURN, and the branch with it)
  const CH = [64.09, .017, -.889], by = d => [CH[0], CH[1], CH[2] + d];     // the one channel (um), as the ending is laid on our fibre (sets/mu_gap.js); by: so far before it, to the left in the picture
  const spot = (x, y, z) => (s, v) => (s.level ? v.set(x, y, z).applyMatrix4(s.level.g.matrixWorld) : null);     // (a place in a set's own frame, for a name)
  WAYS.muscle = {
    hand: -1.0, rest: -.75, opens: 'arm', turn: TURN,
    keys: [on(-.55, .45, [0, 0, 0], [2, 0]), on(-.95, .60, [0, 0, 0], [2, 0]), on(-1.3, .55, [0, -2e-3, -4e-3], [14, 0]), on(-1.8, .50, [1e-3, -8e-3, -8e-3], [30, -6]), on(-2.4, .45, end(0, .5e-3, -.8e-3), [34, -14]), on(-3, .45, end(0, .1e-3, 0), [4, -16]), on(-3.6, .45, um(0, 0, 0), from(4, 8)),
      on(-4.4, .45, deep(0, 0, 0), from(8, 6)), on(-5, .45, deep(0, 0, .1), from(20, -8)), on(-5.6, .50, deep(.28, 0, 0), from(30, -10)), on(-6.12, .50, deep(.28, 0, .02), from(30, -10)), on(-6.42, .55, deep(.10, 0, .02), from(32, -10)), on(-6.8, .50, deep(.02, -.01, 0), from(30, -10)), on(-7.25, .45, deep(1e-3, -4e-3, 0), from(24, -8)),
      on(-7.6, .45, deep(2.5e-3, -5e-3, 0), from(16, -5)), on(-7.95, .46, deep(3e-3, -5e-3, 0), from(12, -4)), on(-8.05, .46, deep(3e-3, -5e-3, 0), from(12, -4))],
    forks: { nerve: { from: -3.6, keys: [on(-3.6, .45, um(0, 0, 0), from(4, 8)), [-4.15, um(52, 0, 2.5), ...from(-2, -16)], [-4.6, um(63.5, 0, .8), ...from(-4, -42)], [-5.7, um(64, 0, -.1), ...from(-3, -58)], [-6.6, um(64.05, 0, -.42), ...from(-2, -62)], [-7.1, um(...by(.16)), ...from(-2, -63)], [-7.5, um(...by(.030)), ...from(0, -64)], [-7.95, um(...by(.007)), ...from(2, -64)]] } },     // (from the right, where the ending is cut open)
    marks: [['biceps', .2], ['bundle', 2.6e-3], ['fibre', 5.3e-5], ['sarcomere', 2.6e-6], ['motor', 1.9e-8]],
    stops: { cut: -1.75, bundle: -2.55, fibre: -3.5, inside: -4.6, rod: -6.12, motors: -6.75, motor: -7.97, 'nerve/nerve': -4.9, 'nerve/channel': -7.75 },
    // (names on the things themselves: sets/tags.js; at the motor the heart's way has the place, whose set is the same)
    tags: {
      cut: [['', [.61, .196, .05], 'bundle', 1, .36], ['', [.347, -.237, 0], 'fat', 1, -.5]],
      bundle: [['', [.347, .306, .1], 'fibres', 1, .40], ['', [.28, -.86, .1], 'sleeve', 1, .12]],
      fibre: [['', [.41, .07, .05], 'fibre', 1, .25], ['', [.498, -.62, .05], 'vessel', 1, .1]],
      inside: [['', [.34, .515, 0], 'nucleus', 1, .25], ['', [.55, -.41, 0], 'rods', 1, -.25]],
      rod: [['mu_rods', spot(1290, -200, 40), 'disc', 1, .16], ['mu_rods', spot(400, -200, 20), 'thick', 1, .1], ['mu_rods', spot(-1000, -240, 20), 'thin', 1, -.1], ['mu_rods', spot(0, -330, 10), 'middle', 1, .06]],
      motors: [['mu_rods', spot(-340, -14, 8), 'motor', 1, -.2], ['mu_rods', spot(-235, 0, 4), 'thin', 1, .22], ['mu_rods', spot(-270, -27, 11), 'thick', 1, .05]],
      motor: [['mu_motor', WAYS.heart.tags.motor[0][1], 'motor', 1, -.2], ['mu_rods', spot(-290, 0, 4), 'thin', -1, -.12], ['mu_rods', spot(-275.8, 6.3, 1), 'swing', 1, .62]],
      nerve: [['', [-.42, -.71, .05], 'nerve', 1, -.12], ['', [-.2, .29, .05], 'ending', 1, .3]],
      channel: [['', [.12, -.04, 0], 'channel', 1, .42]],
    },
    cards: [[-1.0, 'muscle.whole'], [-1.5, 'muscle.cut'], [-2.2, 'muscle.bundle'], [-3.0, 'muscle.fibre'], [-4.1, 'muscle.inside'], [-5.45, 'muscle.rod'], [-6.35, 'muscle.motors'], [-7.15, 'muscle.motor'], [-4.0, 'muscle.nerve', 'nerve'], [-6.42, 'muscle.channel', 'nerve']],
  };
}
