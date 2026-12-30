// Where the nerve ends on the fibre: the frame it is built in, and how the view turns on the way down to it (sets/mu_gap.js draws it; notes/mu_gap.md). A file of helpers, not a set.
// The ending's frame G (thousandths of a millimetre): the origin in the gap, over the mouth of one fold of the fibre's skin; x along the fibre, y out of it, z towards the eye. Everything is cut open along the plane z = 0.
const MUE = (() => {
  const D = Math.PI / 180, sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const X = MU.axis, Y = MU.out, Z = cross(X, Y), O = [64, 0, 1.39834];     // (O: the origin in the fibre's own frame, um along it, across it, out of its skin over the fall's end; ways/muscle.js has the same three)
  const at = MU.place(HT.fall[0] + O[0], HT.fall[1] + O[1], HT.fall[2] + 1.75 + O[2]);
  // a turn told by its three rows (what is right, up, towards the eye) as a quaternion
  const quat = (a, b, c) => { const t = a[0] + b[1] + c[2]; let q; if (t > 0) { const s = 2 * Math.sqrt(1 + t); q = [(c[1] - b[2]) / s, (a[2] - c[0]) / s, (b[0] - a[1]) / s, s / 4]; } else if (a[0] > b[1] && a[0] > c[2]) { const s = 2 * Math.sqrt(1 + a[0] - b[1] - c[2]); q = [s / 4, (b[0] + a[1]) / s, (a[2] + c[0]) / s, (c[1] - b[2]) / s]; } else if (b[1] > c[2]) { const s = 2 * Math.sqrt(1 + b[1] - a[0] - c[2]); q = [(b[0] + a[1]) / s, s / 4, (c[1] + b[2]) / s, (a[2] - c[0]) / s]; } else { const s = 2 * Math.sqrt(1 + c[2] - a[0] - b[1]); q = [(a[2] + c[0]) / s, (c[1] + b[2]) / s, s / 4, (b[0] - a[1]) / s]; } return q; };
  const col = (a, b, c, i) => [a[i], b[i], c[i]];
  // the view: so many degrees up from the fibre's skin, so many to the right of straight before the cut; from the branch's frame into the picture's
  const view = (up, side) => { const cu = Math.cos(up * D), su = Math.sin(up * D), ca = Math.cos(side * D), sa = Math.sin(side * D), w = [0, 1, 2].map(i => cu * (ca * Z[i] + sa * X[i]) + su * Y[i]), r = [0, 1, 2].map(i => ca * X[i] - sa * Z[i]); return quat(r, cross(w, r), w); };
  const q = quat(col(X, Y, Z, 0), col(X, Y, Z, 1), col(X, Y, Z, 2));     // (the frame G as it is turned in the branch)
  const inv = a => [-a[0], -a[1], -a[2], a[3]], mix = (a, b, t) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, w = Math.acos(Math.min(1, Math.abs(d))), k = Math.sin(w), u = k < 1e-6 ? 1 - t : Math.sin((1 - t) * w) / k, v = (k < 1e-6 ? t : Math.sin(t * w) / k) * s; return a.map((e, i) => u * e + v * b[i]); };
  // The way's own pitch and yaw stand still on this fork (ways/muscle.js, NERVE); the whole turn is made here, so that a hand still turns the picture as it does anywhere: from the fibre upright before us to the fibre lying across
  // the picture, the nerve on it, and down to the height of its skin. [lw, degrees up, degrees aside]
  const KEY = [[-4.9, 50, 14], [-5.35, 30, 10], [-5.8, 20, 6], [-6.6, 19, 4], [-7.2, 24, 0], [-8, 30, -4]], TURN = [-3.62, -4.9];
  const told = (lw, i) => { let k = 0; while (k < KEY.length - 1 && lw < KEY[k + 1][0]) k++; if (lw >= KEY[0][0]) return KEY[0][i]; if (k === KEY.length - 1) return KEY[k][i]; const n = KEY.length, p = j => KEY[Math.max(0, Math.min(n - 1, j))], a = p(k), b = p(k + 1), h = b[0] - a[0], u = (lw - a[0]) / h, m = j => { const c = p(j - 1), d = p(j + 1), e = p(j); if (j <= 0 || j >= n - 1) return 0; const s0 = (e[i] - c[i]) / (e[0] - c[0]), s1 = (d[i] - e[i]) / (d[0] - e[0]); return s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); }; const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[i] + (u3 - 2 * u2 + u) * h * m(k) + (3 * u2 - 2 * u3) * b[i] + (u3 - u2) * h * m(k + 1); };
  const from = (up, over) => { const a = Math.sin(up * D) * Math.cos(over * D), b = Math.sin(over * D), c = Math.cos(up * D) * Math.cos(over * D), n = [0, 1, 2].map(i => X[i] * a - Z[i] * b + Y[i] * c); return wayPath.ground(Math.atan2(n[1], Math.hypot(n[0], n[2])) / D, -Math.atan2(n[0], n[2]) / D); };     // (as ways/muscle.js has it)
  const base = from(4, -30), back = inv(base), one = [0, 0, 0, 1];
  const turn = lw => { const s = sm((TURN[0] - lw) / (TURN[0] - TURN[1])); if (s <= 0) return one; return FLESH.times(back, mix(base, view(told(lw, 1), told(lw, 2)), s)); };
  let last = -1; const roll = (own, lw) => { if (own.n === last) return; last = own.n; const r = FLESH.times(own.q, turn(lw)); for (let i = 0; i < 4; i++) own.q[i] = r[i]; };
  // (the arm draws itself together, slowly, and the whole fibre with it; on the way to the nerve's end it comes to rest, so that what lies on it stands still under one's eyes)
  const beat = MU.beat, MUE = { still: 0, O, at, q, view, turn, told, roll, KEY }; MU.beat = (t, lw) => { const b = beat(t, lw), x = 1 + (b[0] - 1) * (1 - MUE.still); return MUE.still ? [x, 1 / Math.sqrt(x)] : b; };
  return MUE;
})();
