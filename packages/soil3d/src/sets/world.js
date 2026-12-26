// One world, in metres (WORLD, TRIP): the whole story happens in one field, and every scale of it lies where it really would. x right, y up, z towards you;
// the origin is the soil's surface at the foot of OUR plant. The plane z = 0 is a clean spade cut: what is behind it (z < 0) is ground, what is before it is air.
// The view is a pose of that world (what is looked at, how wide, from where), a pure function of one number, S.trip_at (story seconds along the way), so the shot
// has no cut and a jump gives the picture playing gives. A helpers file, not a set. After packages/infection/src/sets/world.js.
//   WORLD.<PLACE>             the places, metres (SPEC.md, section 3, says what stands there); WORLD.HEADING: which way the view looks (degrees from north)
//   WORLD.PIT               the open side of the spade cut: from x to x, from z to z, how deep
//   WORLD.JUMP                the borrowed arm (chapter 4): the view goes into a cell of the wild grass's root, holds on one arm of one chromosome, and draws back out
//                             of a cell of our wheat's root. From MARK.graft on the home field therefore lies at JUMP, so that the two cells are one place
//   TRIP                      the way of the view through it: pose, level, names, drive, own ... (the engine's wayPath: tools/engine/SPEC.md, "The film layer"), and
//   TRIP.fall(t, into)        where our grain is as it falls; TRIP.UM, NM: a millionth and a thousand-millionth of a metre
const WORLD = (() => {
  const D = Math.PI / 180, add = (a, b) => a.map((v, i) => v + b[i]);
  // a direction by the compass (degrees from north) and its height over the horizon
  const HEADING = 30, dir = (az, el) => { const a = (az - HEADING) * D, e = el * D; return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; };
  // ---- the places. The root that passes our crumb is the only one with a fixed way: ROOT(y), its middle at a depth
  const GRAIN = [.0340, .0030, -.0075], SITE = [.0300, -.0420, -.0016], ROOT_R = 2.1e-4, TIP = [.0271, -.0508, -.0017], PLANT = [0, 0, -.045];
  const lerp = (a, b, t) => a + (b - a) * t, sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const rootAt = y => { const u = sm(-y / .046), v = sm((-.042 - y) / (-.042 - TIP[1])), k = sm(-y / .014), m = sm((-.034 - y) / .008); return [lerp(0, .02905, u) + (TIP[0] - .02905) * v + .0006 * Math.sin(y * 420) * u * (1 - v), y, lerp(lerp(PLANT[2] + .012, .0012, k), -.0021, m) + (TIP[2] + .0021) * v]; };
  const ARCH = add(SITE, [0, 4.0e-7, 0]), ENZ = add(SITE, [0, 7.84e-7, 0]), NEXT = add(SITE, [2.35e-6, 3.6e-7, -5.5e-7]), BOTH = add(SITE, [-3.1e-6, 3.0e-7, -2.2e-6]);
  const CELL = add(TIP, [0, 4.6e-4, 0]);                       // (a cell of the wheat's root tip, as it divides)
  const DUNE = [900, 0, -2300], DROOT = add(DUNE, [.05, -.28, -.02]), DCELL = add(DROOT, [.0004, -.0121, 0]), JUMP = DCELL.map((v, i) => v - CELL[i]);
  // ---- the trial: 24 plots, two wheats by three feeds by four repeats (their places are ours: the plot map is not known). line 0 the new wheat, 1 the same without the piece; fert 0 none, 1 fed, 2 fed and DCD
  const PW = 3, PL = 4, PAIR = .5, STEP = 7.5, LANE = 1, ROW = .25, X0 = -1.625;
  const plot = (line, fert, rep) => { const x = X0 + (fert === 1 ? 0 : fert === 0 ? -1 : 1) * STEP + line * (PW + PAIR), z = -rep * (PL + LANE); return { x0: x, x1: x + PW, z0: z - PL, z1: z, i: (line * 3 + fert) * 4 + rep, line, fert, rep }; };
  const PLOTS = []; for (let l = 0; l < 2; l++) for (let f = 0; f < 3; f++) for (let r = 0; r < 4; r++) PLOTS.push(plot(l, f, r));
  const MID = [1.625, 0, -9.5], EAR = [0, .835, -.045];
  return { D, HEADING, dir, GRAIN, SITE, ROOT_R, TIP, PLANT, rootAt, ARCH, ENZ, NEXT, BOTH, CELL, DUNE, DROOT, DCELL, JUMP, PW, PL, PAIR, STEP, LANE, ROW, X0, plot, PLOTS, MID, EAR, JARS: [1.625, .372, -.23], PIT: [-1.75, 5.0, 0, 4.4, 1.15], add };
})();

// the way (sets/way.js, written from src/script.mjs) through that world
const TRIP = (() => {
  const UM = 1e-6, NM = 1e-9, { SITE, TIP, CELL, DUNE, DROOT, DCELL, JUMP, GRAIN, MID, EAR, ENZ, JARS } = WORLD, from = p => (x, y, z = 0) => [p[0] + x, p[1] + y, p[2] + z], sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const way = WAY({ ground: wayPath.ground, GRAIN, SITE, TIP, MID, EAR, ENZ, JARS, at: from(SITE), tip: from(TIP), cell: from(CELL), dune: from(DUNE), droot: from(DROOT), dcell: from(DCELL), UM, NM });
  const T = wayPath(way, { soft: .9, jump: { at: MARK.graft, by: JUMP } });
  // where our grain is while it falls: with the view, a little off its middle, then on its own crumb of ground (slower than life)
  function fall(t, o) {
    const p = T.pose(t), e = sm((t - MARK.land + 2.6) / 2.6), u = sm((t - MARK.cast - .8) / 1.8), up = (1 - u) * (1 - u) * 1.5 * p.w, off = up * .9; for (let c = 0; c < 3; c++) o[c] = (p.h[c] + p.w * [.10, .06, 0][c]) * (1 - e) + GRAIN[c] * e; o[1] += up; o[0] += off; return o;   // (it comes over from the right with the others: sets/sack.js)
  }
  return Object.assign(T, { fall, UM, NM });
})();
