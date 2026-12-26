// The end of every wing's program (src/wings.mjs pastes it after the sets): where the view stands, told to this wing's own TRIP in its own metres, and what each set is given to show.
//   WING.drive(V)     each frame, before the sets are laid: V, the story's TRIP.view with V.f, V.q, V.lw: the view in the branch's frame (sets/wings.js)
//   WING.S[k], .on[k] what set k's update is given; whether it shows.  A set stands still at a second of its giver's story (sets.<k>.at), so its life runs by the clock t alone
const WING = yield* (function* () {
  const { sets, tracks, site, turn, unit, params } = WING_D, order = Object.keys(sets), S = {}, on = {}, own = TRIP.own, un = Math.log10(unit), v = [0, 0, 0], d = [0, 0, 0], names = Object.keys(tracks), was = {};
  for (const k of order) {
    if (!SETS[k]) throw Error(`a wing's description names the set ${k}, and none of its files gives it`);
    const D = sets[k], w = SETS[k].world = SETS[k].world || {}; w.lw = D.lw; w.when = null; for (const f of ['near', 'far']) if (D[f] !== undefined) w[f] = D[f]; S[k] = { trip_at: 0 }; on[k] = 0;
  }
  const ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), track = (T, t) => { let r = T[0]; for (let i = 1; i < T.length; i++) { const e = T[i]; if (t < e[0]) break; r = e[2] + (e[3] - e[2]) * ease((t - e[0]) / (e[1] || 1e-9)); } return r; };
  // the second of the giver's story a set shows at this width: one, or a list over lw
  const second = (a, lw) => { if (!Array.isArray(a)) return a || 0; if (lw >= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (lw >= a[i][0]) { const p = a[i - 1], q = a[i]; return p[1] + (q[1] - p[1]) * (p[0] - lw) / (p[0] - q[0]); } return a[a.length - 1][1]; };
  const lay = (k, V) => { const s = S[k], t = second(sets[k].at, V.lw); if (was[k] !== t) { was[k] = s.trip_at = t; } for (let i = 0; i < names.length; i++) s[names[i]] = track(tracks[names[i]], t); if (sets[k].net) { if (V.nets) Object.assign(s, V.nets); } else if (params) params(s, V, k); return s; };   // (a network's: the switch's own numbers)
  yield; for (const k of order) lay(k, { lw: 0, who: 'w', organ: '', fork: '', look: 'closed', net: false, netOn: 0, xr: false, t: 0, dt: 0 });
  return {
    order, S, on, SETS, models: typeof MODELS === 'object' ? MODELS : null,
    drive(V) {
      // (a place of the branch in the giver's own metres, and the view's turn over the giver's frame)
      for (let c = 0; c < 3; c++) d[c] = V.f[c] / unit; wayPath.back(turn, d, v); const [ax, ay, az, aw] = V.q, [bx, by, bz, bw] = turn;
      own.u = 1; own.n++; for (let c = 0; c < 3; c++) own.f[c] = site[c] + v[c]; own.lw = V.lw - un; own.q[0] = aw * bx + ax * bw + ay * bz - az * by; own.q[1] = aw * by - ax * bz + ay * bw + az * bx; own.q[2] = aw * bz + ax * by - ay * bx + az * bw; own.q[3] = aw * bw - ax * bx - ay * by - az * bz;
      for (const k of order) { const l = sets[k].lw; if (V.lw >= l[0] || V.lw <= l[3] || (sets[k].fork && sets[k].fork !== V.fork)) { on[k] = 0; continue; } const s = lay(k, V); on[k] = TRIP.share(SETS[k].world, TRIP.pose(s.trip_at)) > 0 ? 1 : 0; }
    },
  };
})();
