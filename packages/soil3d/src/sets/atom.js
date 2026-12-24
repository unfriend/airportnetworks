// The one atom the story follows, a warm white light at every scale: the only thing in the story that glows by itself in the ground. Unit: view units, round what is looked at. Its way is a list of places in the
// world with their times, all of them MARKs or seconds from one; between two of them it goes as the view does (TRIP.left), so that it stays in the picture whatever the scale does. A second one, lilac, is the
// gas; from MARK.hair on it is an atom that did not get away.
SETS.atom = function (K) {
  const { THREE } = K, set = K.newSet('atom'), f = FX.of(set), L = TRIP.level(set, SETS.atom.world), W = WORLD, UM = 1e-6, NM = 1e-9, s = (x, y, z) => [W.SITE[0] + x * UM, W.SITE[1] + y * UM, W.SITE[2] + z * UM], e = (x, y, z) => [W.ENZ[0] + x * NM, W.ENZ[1] + y * NM, W.ENZ[2] + z * NM], D = ENZ_DOCK, m = MARK, top = (x, z, r) => s(x, CRUMB.height(x, z) + r, z);
  const N0 = [(W.NEXT[0] - W.SITE[0]) / UM, 0, (W.NEXT[2] - W.SITE[2]) / UM], root = (y, dx = 0, dz = 0) => { const p = W.rootAt(y); return [p[0] + dx, p[1], p[2] + dz]; };
  // (a place in the picture, view units from what is looked at then: where the view goes along with it)
  const by = (t, x, y, z = .1) => { const p = TRIP.rawAt(t), w = Math.pow(10, p.lw); return [t, [p.f[0] + x * w, p.f[1] + y * w, p.f[2] + z * w]]; };
  const GOES = [
    // melted out of the grain, down through the hall onto our crumb
    [m.gone - .4, W.add(W.GRAIN, [0, -.001, .001])], [m.gone + 2.6, [.0392, -.016, .0012]], [m.about - 3.4, [.0366, -.0335, .0004]], [m.about + 1.5, [.0336, -.0398, -.0024]], [m.clings - 5, [.0301, -.0412, -.0014]], [m.clings - 1, s(20, 45, 10)], [m.clings + .8, top(3, 2, .05)], [m.taken - 9, top(2.2, 1.2, .03)], [m.taken - 4, s(.62, .55, .32)],
    // into the skin, to the enzyme's copper, changed there, out again
    [m.taken - .6, e(16, 16, 9)], [m.dock, e(D[0] + .3, D[1] + .6, D[2] + 1.7)], [m.spent, e(D[0], D[1], D[2] + 1.1)], [m.drop, e(D[0] + .6, D[1] + 1.8, D[2] + 2.6)], [m.passed - 1.6, e(9, 14, 8)],
    [m.passed, s(N0[0] - .35, .75, N0[2] + .32)], [m.nitrate, s(N0[0] + .1, .62, N0[2] + .3)], [m.wash - .4, s(.9, 1.5, .7)],
    // down with the water, past the last root
    by(m.wash + 1.4, -.12, .10), by(m.lost - 5, 0, -.15), by(m.lost - 4, .05, -.20), by(m.lost - 3, -.05, -.22), by(m.lost - 2, .04, -.25), by(m.lost - 1, .02, -.32), by(m.lost, .05, -.75), [m.lost + 2.6, W.add(TRIP.rawAt(m.lost).f, [.004, -.14, .004])],
  ], LAST = [[m.hair - 2.4, s(420, 900, 300)], [m.hair + 1.2, s(-90, 330, 40)], [m.root - .2, s(-330, 300, -60)], [m.root + 1.2, root(-.0410, 1.2e-4, 1.4e-4)], [m.root + 3.6, root(-.030, 0, 3e-4)], [m.stem - 1, root(-.012, 0, 1.2e-3)], [m.stem, [0, .01, W.PLANT[2] + .003]], [m.stem + 2.4, [0, .55, W.PLANT[2] + .003]], [m.ear, [W.EAR[0], W.EAR[1] - .045, W.EAR[2] + .007]], [m.ear + 2, [W.EAR[0], W.EAR[1], W.EAR[2] + .008]], [TRIP.END + 1, [W.EAR[0], W.EAR[1], W.EAR[2] + .008]]],
  // the gas: at a hand-over, up through the hall and out between the leaves
  GAS = [by(m.gas - 1.4, -.35, -.2), by(m.gas, -.22, -.12), by(m.gas + 1, -.10, .08), by(m.gas + 2, -.05, .12), by(m.gas + 3, .02, .12), by(m.out - .4, .05, .16, -.2), [m.out + 2, [.06, .40, -.24]], [m.out + 4.4, [.9, 3.2, -4.6]], [m.out + 7, [6, 12, -12]]];
  const lw = t => TRIP.rawAt(t).lw, plan = l => l.map(([t, p]) => ({ t, p: p.map((v, c) => v + (t >= m.graft ? W.JUMP[c] : 0)), lw: lw(t) })), A = plan(GOES), B = plan(LAST), Q = plan(GAS), v = new Float64Array(3), d = new Float64Array(3), o = [0, 0, 0];
  function where(P, t, out) { let i = 0; while (i < P.length - 2 && t > P[i + 1].t) i++; const a = P[i], b = P[i + 1], u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), g = TRIP.left(u, b.lw - a.lw), p = TRIP.last; for (let c = 0; c < 3; c++) d[c] = (b.p[c] + (a.p[c] - b.p[c]) * g - p.f[c]) / p.w; TRIP.turn(p.q, d, v); out[0] = v[0]; out[1] = v[1]; out[2] = v[2]; return t >= P[0].t && t <= P[P.length - 1].t; }
  const glow = FX.glow(set, 2, { light: 1, fall: 9, order: 64, vhead: FX.FROM, move: 'r *= smoothstep(1.0, 1.8, fromSeat(iPos.xyz, 0.0));' }), bead = FX.beads(set, 2, { minPx: 1.4, rough: .5, glow: 3, order: 63 }); glow.material.depthTest = true; set.group.add(glow, bead); glow.name = 'light'; bead.name = 'atom'; const ends = (t, a, b, i, j) => FORM.sm(a, a + i, t) * (1 - FORM.sm(b - j, b, t));
  function write(i, p, r, on, col) { glow.at.iPos.set([p[0], p[1], p[2], .19 * r], 4 * i); glow.at.iCol.set([col[0], col[1], col[2], 255 * .85 * on], 4 * i); bead.at.iPos.set([p[0], p[1], p[2], on > .02 ? .021 * r : 0], 4 * i); bead.at.iCol.set([col[0], col[1], col[2], 255], 4 * i); }
  const WARM = [255, 236, 196], LILAC = [205, 160, 250], T0 = [0, 0, 0], sw = [0, 0, 0];
  return Object.assign(set, { params: { trip_at: 0 }, anchors: { origin: [0, 0, 0] }, labels: [], cam: { default: [0, 0, 3.6, 0, 0, 0] },
    update(S, tt) {
      if (!L.put(S)) return; if (TRIP.own.u) { glow.visible = bead.visible = false; return; } f.fog(400, 0); const t = S.trip_at, P = t < m.graft ? A : B; let on = 0, r = 1;
      if (t < m.gone - .4) { TRIP.fall(t, T0); const p = TRIP.last; for (let c = 0; c < 3; c++) d[c] = (T0[c] - p.f[c]) / p.w; TRIP.turn(p.q, d, v); o[0] = v[0]; o[1] = v[1]; o[2] = v[2] + .02; on = ends(t, m.cast + 1.2, m.gone + 9, 1.4, 1); r = .55 + .45 * FORM.sm(m.melt, m.gone, t); }
      else { where(P, t, o); on = P === A ? ends(t, m.gone - 1, m.lost + 2.2, .3, 1.8) : ends(t, m.hair - 1.6, TRIP.END + 20, 1.2, 1); if (P === B) r = 1 + .25 * FORM.sm(m.ear, m.ear + 2, t); }
      if (P === B && t > m.stem) { const H = TRIAL.height(70), up = Math.min(W.EAR[1], W.EAR[1] * (t - m.stem) / (m.ear - m.stem)) / H; FIELD.sway(tt, FIELD.wind(S), H, up, sw); for (let c = 0; c < 3; c++) d[c] = sw[c] / TRIP.last.w; TRIP.turn(TRIP.last.q, d, v); for (let c = 0; c < 3; c++) o[c] += v[c]; }
      write(0, o, r, on, WARM); const g = t < m.graft ? ends(t, m.gas - 1.2, m.out + 6, 1, 2.4) : 0; where(Q, t, o); write(1, o, .9, g, LILAC); glow.sent(); bead.sent(); glow.visible = bead.visible = on > .003 || g > .003;
    } });
};
SETS.atom.world = { unit: 1, at: [0, 0, 0], both: true, when: [[MARK.cast, MARK.fly + 1, .1, .1], [MARK.graft + 6, 1e4, .1, 0]] };
