// One world, in metres (WORLD, TRIP): the whole story happens in one field, and every scale of it lies where it really would. x right, y up, z towards you;
// the origin is the soil's surface at the foot of OUR plant. The plane z = 0 is a clean spade cut: what is behind it (z < 0) is ground, what is before it is air.
// The view is a pose of that world (what is looked at, how wide, from where), a pure function of one number, S.trip_at (story seconds along the way), so the shot
// has no cut and a jump gives the picture playing gives. A helpers file, not a set. After packages/infection/src/sets/world.js.
//   WORLD.<PLACE>             the places, metres (SPEC.md, section 3, says what stands there); WORLD.HEADING: which way the view looks (degrees from north)
//   WORLD.PIT               the open side of the spade cut: from x to x, from z to z, how deep
//   WORLD.JUMP                the borrowed arm (chapter 4): the view goes into a cell of the wild grass's root, holds on one arm of one chromosome, and draws back out
//                             of a cell of our wheat's root. From MARK.graft on the home field therefore lies at JUMP, so that the two cells are one place
//   TRIP.pose(at)             { f: what is looked at (metres, float64), h: the same in the home field's own metres, lw: log10 of a view unit in metres, w: the same, q: the turn }
//   TRIP.level(set, o)        a level of the world: { unit: metres a unit of its own, at: its origin, metres, lw: [a, b, c, d] }: it comes in (going down) as a view unit falls
//                             from 10^a to 10^b metres, and goes from 10^c to 10^d. near: only while the focus is within so many metres of it; when: [[from, to, in, out], ...]
//                             story seconds; away: it stands at the dunes (not moved by JUMP); both: it is there on both sides of the jump.
//                             Gives { g, put(S), k, lw, w, share, win }: g: the group to hang things in, in the level's own units; put(S): lays it for this moment, says
//                             whether it shows; k: view units a unit of its own now; eye(o): the seat in its own units; win(a, b, c, d): a part's own share
//   TRIP.names(L, list)     the names a set shows, at places of its level, for so many story seconds
//   TRIP.own, TRIP.wide     explore mode's: its own place to stand; the names show so many story seconds longer (below 0: not at all)
//   TRIP.fall(t, into)      where our grain is as it falls;  TRIP.left(u, d): how much of the way between two places is left
//   TRIP.drive(S)             says which levels are on for this moment, <set>_a (engine/e7_app.js, frame); a level comes and goes by melting (FX, f.uMelt), never by dimming
const WORLD = (() => {
  const D = Math.PI / 180, add = (a, b) => a.map((v, i) => v + b[i]);
  // looking at the ground: down by pitch, turned by yaw (degrees; 0, 0: level, along the rows, away from you)
  const ground = (pitch, yaw = 0) => { const a = pitch * D / 2, b = yaw * D / 2, x = Math.sin(a), c = Math.cos(a), y = Math.sin(b), d = Math.cos(b); return [x * d, c * y, x * y, c * d]; };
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
  return { D, HEADING, dir, ground, GRAIN, SITE, ROOT_R, TIP, PLANT, rootAt, ARCH, ENZ, NEXT, BOTH, CELL, DUNE, DROOT, DCELL, JUMP, PW, PL, PAIR, STEP, LANE, ROW, X0, plot, PLOTS, MID, EAR, JARS: [1.625, .372, -.23], PIT: [-1.75, 5.0, 0, 4.4, 1.15], add };
})();

const TRIP = (() => {
  const UM = 1e-6, NM = 1e-9, { ground, SITE, TIP, CELL, DUNE, DROOT, DCELL, JUMP, GRAIN, MID, EAR, ENZ, JARS, add } = WORLD, from = p => (x, y, z = 0) => [p[0] + x, p[1] + y, p[2] + z];
  // the way (sets/way.js): [story second, what is looked at, metres a view unit, the turn]. Between two keys the width runs evenly on a log scale and
  // what is looked at follows it, so a place one falls towards stands still in the picture; all of it is then evened out over a second or so
  const KEYS = WAY({ ground, GRAIN, SITE, TIP, MID, EAR, ENZ, JARS, at: from(SITE), tip: from(TIP), cell: from(CELL), dune: from(DUNE), droot: from(DROOT), dcell: from(DCELL), UM, NM });
  const N = KEYS.length, K_ = KEYS.map(k => ({ t: k[0], f: k[0] >= MARK.graft ? add(k[1], JUMP) : k[1], lw: Math.log10(k[2]), q: k[3] })), END = K_[N - 1].t;
  for (let i = 1; i < N; i++) { const a = K_[i - 1].q, b = K_[i].q; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0) K_[i].q = b.map(v => -v); }
  const raw = { f: new Float64Array(3), lw: 0, q: new Float64Array(4) };
  function rawAt(t) {
    t = t < 0 ? 0 : t > END ? END : t; let i = 0, j = N - 1; while (j - i > 1) { const m = (i + j) >> 1; if (K_[m].t <= t) i = m; else j = m; }
    const a = K_[i], b = K_[j], u = (t - a.t) / (b.t - a.t), lw = a.lw + (b.lw - a.lw) * u, d = b.lw - a.lw; raw.lw = lw;
    // (how much of the way from b's place back to a's is left: exact for a fall towards a fixed point, even where the width hardly changes)
    const g = left(u, d);
    for (let c = 0; c < 3; c++) raw.f[c] = b.f[c] + (a.f[c] - b.f[c]) * g;
    for (let c = 0; c < 4; c++) raw.q[c] = a.q[c] + (b.q[c] - a.q[c]) * u;
    const l = Math.hypot(raw.q[0], raw.q[1], raw.q[2], raw.q[3]); for (let c = 0; c < 4; c++) raw.q[c] /= l;
  }
  const SOFT = .9, M = 32, P = { at: NaN, f: new Float64Array(3), h: new Float64Array(3), lw: 0, w: 1, q: new Float64Array(4) };
  // between two places as the view goes between them: how much of the way from b back to a is left, u of the time on, d: log10 of how much wider the view is at b (atom.js goes by it too)
  const left = (u, d) => { if (Math.abs(d) < 1e-3) return 1 - u; const e = Math.pow(10, d); return d < 0 ? (Math.pow(10, d * u) - e) / (1 - e) : 1 - (Math.pow(10, -d * (1 - u)) - 1 / e) / (1 - 1 / e); };
  // (explore mode's own place to stand, engine/e4_explore.js: TRIP.own { u: how much of it holds, 0 in the story; n: counted on at each change; f, lw, q: as a pose's })
  const own = { u: 0, n: 0, f: [0, 0, 0], lw: 0, q: [0, 0, 0, 1] }; let ownN = 0;
  function pose(t) {
    if (P.at === t && ownN === own.n) return P;
    P.at = t; ownN = own.n; if (own.u > 0) { const J = t >= MARK.graft; P.lw = own.lw; P.w = Math.pow(10, P.lw); for (let c = 0; c < 3; c++) { P.h[c] = own.f[c]; P.f[c] = own.f[c] + (J ? JUMP[c] : 0); } for (let c = 0; c < 4; c++) P.q[c] = own.q[c]; return P; }
    let s = 0, lw = 0, sw = 0; P.f.fill(0); P.q.fill(0);
    for (let i = -M; i <= M; i++) {
      const x = i / M * 2.4, k = Math.exp(-x * x / 2); rawAt(t + x * SOFT); s += k; lw += k * raw.lw;
      const v = k * Math.pow(10, -raw.lw); sw += v; for (let c = 0; c < 3; c++) P.f[c] += v * raw.f[c]; for (let c = 0; c < 4; c++) P.q[c] += k * raw.q[c];
    }
    P.lw = lw / s; P.w = Math.pow(10, P.lw); const J = t >= MARK.graft; for (let c = 0; c < 3; c++) { P.f[c] /= sw; P.h[c] = P.f[c] - (J ? JUMP[c] : 0); }
    const l = Math.hypot(P.q[0], P.q[1], P.q[2], P.q[3]); for (let c = 0; c < 4; c++) P.q[c] /= l;
    return P;
  }
  // where our grain is while it falls: with the view, a little off its middle, then on its own crumb of ground (slower than life)
  function fall(t, o) {
    const p = pose(t), e = sm((t - MARK.land + 2.6) / 2.6), u = sm((t - MARK.cast - .8) / 1.8), up = (1 - u) * (1 - u) * 1.5 * p.w, off = up * .9; for (let c = 0; c < 3; c++) o[c] = (p.h[c] + p.w * [.10, .06, 0][c]) * (1 - e) + GRAIN[c] * e; o[1] += up; o[0] += off; return o;   // (it comes over from the right with the others: sets/sack.js)
  }
  const turn = (q, v, o) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); o[0] = v[0] + w * tx + y * tz - z * ty; o[1] = v[1] + w * ty + z * tx - x * tz; o[2] = v[2] + w * tz + x * ty - y * tx; return o; };
  const back = (() => { const c = new Float64Array(4); return (q, v, o) => { c[0] = -q[0]; c[1] = -q[1]; c[2] = -q[2]; c[3] = q[3]; return turn(c, v, o); }; })();
  const sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)), rampIn = (a, b, x) => (a === b ? 1 : sm((a - x) / (a - b))), rampOut = (c, d, x) => (c === d ? 1 : sm((x - d) / (c - d)));
  const placeOf = (o, p) => (o.both || (!o.away && p.at >= MARK.graft) ? o.at2 || (o.at2 = add(o.at, JUMP)) : o.at);
  // how much of a level is there: its widths, and, where it is said, how near the focus must be (metres), and when (story seconds: from, to, how long it takes to come and to go inside them)
  function share(o, p) {
    const lw = o.lw || ALL; let s = Math.min(rampIn(lw[0], lw[1], p.lw), rampOut(lw[2], lw[3], p.lw));
    if (s && o.near) { const A = placeOf(o, p), r = Math.hypot(p.f[0] - A[0], p.f[1] - A[1], p.f[2] - A[2]); if (r > o.near) s = 0; }
    if (s && o.when) { let m = 0; for (let i = 0; i < o.when.length; i++) { const [x, y, a, b] = o.when[i]; if (p.at >= x && p.at <= y) m = Math.max(m, Math.min(a ? sm((p.at - x) / a) : 1, b ? sm((y - p.at) / b) : 1)); } s *= m; }
    return s;
  }
  const ALL = [9, 9, -12, -12];
  function level(set, o) {
    const g = new THREE.Group(), v = new Float64Array(3), d = new Float64Array(3), e = new Float64Array(3); set.group.add(g);
    if (!o.at) o.at = [0, 0, 0]; const L = { g, o, set, k: 1, w: 1, lw: 0, share: 0, on: false, put(S) {
      const p = pose(S.trip_at || 0); L.w = p.w; L.lw = p.lw; L.k = o.unit / p.w; L.share = share(o, p); L.on = L.share > 0; g.visible = L.on; if (!L.on) return false;
      if (set.fx) { set.fx.uMelt.value = L.share; set.fx.uZoom.value = Math.log2(p.w / o.unit); }
      const A = placeOf(o, p); for (let c = 0; c < 3; c++) d[c] = (A[c] - p.f[c]) / p.w;
      if (o.late) L.late(o.late); turn(p.q, d, v); g.position.set(v[0], v[1], v[2]); g.scale.setScalar(L.k); g.quaternion.set(p.q[0], p.q[1], p.q[2], p.q[3]); return true;
    },
    // where the seat is, and where the focus is, in the level's own units (an array of three, the caller's)
    eye(out) { const p = P; e[0] = 0; e[1] = 0; e[2] = 3.6; back(p.q, e, out); const A = placeOf(o, p); for (let c = 0; c < 3; c++) out[c] = (out[c] * p.w + p.f[c] - A[c]) / o.unit; return out; },
    focus(out) { const A = placeOf(o, P); for (let c = 0; c < 3; c++) out[c] = (P.f[c] - A[c]) / o.unit; return out; },
    // a part's own share: it comes in as a view unit falls from 10^a to 10^b, goes from 10^c to 10^d (write it into the part's { value }: FX, part)
    // what of it is drawn later than it says, by n (parts: their names; all of it without): what hides the rest goes first, or a headset paints the rest for nothing
    late(n, parts) { for (const m of g.children) if (!parts || parts.includes(m.name)) { const was = m.userData.late || 0; if (was !== n) { m.renderOrder += n - was; m.userData.late = n; } } },
    win: (a, b, c = -99, f = -99) => Math.min(rampIn(a, b, L.lw), c === f ? (L.lw > c ? 1 : 0) : rampOut(c, f, L.lw)) };
    set.level = L; return L;
  }
  // the names a set shows: [[its words' key (lbl.<key> in text.json) or a function that gives them, where (the level's own units; or a function), from, to (story seconds)], ...]. Gives { anchors, labels }
  function names(L, list) {
    const anchors = { origin: [0, 0, 0] }, v = new THREE.Vector3(), has = k => Object.prototype.hasOwnProperty.call(TEXT.strings, k), labels = list.map(([k, at, a, b], i) => { const id = 'n' + i, o = [0, 0, 0]; anchors[id] = () => { const p = typeof at === 'function' ? at() : at; v.set(p[0], p[1], p[2]).multiplyScalar(L.g.scale.x).applyQuaternion(L.g.quaternion).add(L.g.position); o[0] = v.x; o[1] = v.y; o[2] = v.z; return o; };
      return { text: typeof k === 'function' ? k : () => (has('lbl.' + k + '.is') ? [T('lbl.' + k), T('lbl.' + k + '.is')] : [T('lbl.' + k)]), at: id, alpha: S => { const t = S.trip_at || 0; const e = TRIP.wide; return L.on && e >= 0 ? sm((t - a + e) / .6) * (1 - sm((t - b - e + .6) / .6)) : 0; } }; });
    return { anchors, labels };
  }
  // (a set's own share of the world is said beside it, SETS.<name>.world: drive works before the sets are made)
  function drive(S) { const p = pose(S.trip_at || 0); S.trip_a = 1; for (const k in SETS) { const o = SETS[k].world; if (o) S[k + '_a'] = share(o, p) > 0 ? 1 : 0; } }
  return { KEYS: K_, END, last: P, own, wide: 0, pose, rawAt: t => { rawAt(t); return raw; }, left, fall, names, level, drive, share, turn, back, UM, NM };
})();
