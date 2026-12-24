// One world, in metres (WORLD, TRIP): the whole story happens at one place on the Earth, the arrivals hall of Vienna's airport, and every
// scale of it lies where it really would: the globe under the hall's floor, the nose in the head of somebody who stands on it, a cell on
// that somebody's soft palate, a virus on the cell. The view is a pose of that world (what is looked at, how wide, from where), a
// pure function of one number, S.trip_at (story seconds along the way), so the shot has no cut and a jump gives the picture playing gives.
// A helpers file, not a set.
//   WORLD.CHI                 Chicago's airport on the ground, where the story begins
//   WORLD.R, SITE, HEADING    the Earth's radius; the spot on the soft palate (metres); which way the hall looks (degrees from north)
//   WORLD.dir(la, lo)         a place's direction from the Earth's middle, in the world's frame: x right, y up at the hall, z towards you
//   WORLD.face(la, lo)        the turn that brings a place to face you, north up
//   TRIP.pose(at)             { f: what is looked at (metres, float64), lw: log10 of a view unit in metres, w: the same, q: the turn }; one object, kept
//   TRIP.level(set, o)        a level of the world: { unit: metres a unit of its own, at: its origin, metres, q: its turn, lw: [a, b, c, d] }: it comes in
//                             (going down) as a view unit falls from 10^a to 10^b, and goes from 10^c to 10^d. Gives { g, put(S), k, lw, w, eye }:
//                             g: the group to hang things in, in the level's own units; put(S): lays it for this moment, returns whether it shows;
//                             k: view units a unit of its own now; win(a, b, c, d): a part's own share
//   TRIP.drive(S)             says which levels are on for this moment, <set>_a (engine/e7_app.js, frame); a level comes and goes by melting (FX, f.uMelt), never by dimming
const WORLD = (() => {
  const D = Math.PI / 180, R = 6371000, LAT = 48.1206, LON = 16.5650, HEADING = 300;
  const ecef = (la, lo) => [Math.cos(la * D) * Math.cos(lo * D), Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D)];
  const frame = (la, lo) => ({ U: ecef(la, lo), N: [-Math.sin(la * D) * Math.cos(lo * D), -Math.sin(la * D) * Math.sin(lo * D), Math.cos(la * D)], E: [-Math.sin(lo * D), Math.cos(lo * D), 0] });
  const H = frame(LAT, LON), ch = Math.cos(HEADING * D), sh = Math.sin(HEADING * D), mix = (a, s, b, c) => a.map((v, i) => v * s + b[i] * c), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const X = mix(H.N, -sh, H.E, ch), Y = H.U, Z = mix(H.N, -ch, H.E, -sh), into = v => [dot(v, X), dot(v, Y), dot(v, Z)];
  const dir = (la, lo) => into(ecef(la, lo));
  // a rotation given by its rows, as a quaternion [x, y, z, w]
  function rows(a, b, c) {
    const m = [a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]], t = m[0] + m[4] + m[8]; let q, s;
    if (t > 0) { s = Math.sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
    else if (m[0] > m[4] && m[0] > m[8]) { s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
    else if (m[4] > m[8]) { s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
    else { s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
    return q;
  }
  const face = (la, lo) => { const F = frame(la, lo); return rows(into(F.E), into(F.N), into(F.U)); };
  // looking at the ground: down by pitch, turned by yaw (degrees; 0, 0: level, along the hall)
  const ground = (pitch, yaw = 0) => { const a = pitch * D / 2, b = yaw * D / 2, x = Math.sin(a), c = Math.cos(a), y = Math.sin(b), d = Math.cos(b); return [x * d, c * y, x * y, c * d]; };
  return { R, LAT, LON, HEADING, D, dir, face, ground, rows, X, Y, Z, C: [0, -R, 0], CHI: dir(41.98, -87.90).map((v, i) => v * R - (i === 1 ? R : 0)), SITE: [0.2500, 1.5230, 0] };
})();

const TRIP = (() => {
  const S0 = WORLD.SITE, at = (x, y, z = 0) => [S0[0] + x, S0[1] + y, S0[2] + z], UM = 1e-6, NM = 1e-9, { face, ground, C, CHI } = WORLD;
  // the way (sets/way.js): [story second, what is looked at, metres a view unit, the turn]. Between two keys the width runs evenly on a log scale and
  // what is looked at follows it, so a place one falls towards stands still in the picture; all of it is then evened out over a second or so
  const KEYS = WAY({ C, CHI, face, ground, at, UM, NM });
  const N = KEYS.length, K_ = KEYS.map(k => ({ t: k[0], f: k[1], lw: Math.log10(k[2]), q: k[3] })), END = K_[N - 1].t;
  for (let i = 1; i < N; i++) { const a = K_[i - 1].q, b = K_[i].q; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0) K_[i].q = b.map(v => -v); }
  const raw = { f: new Float64Array(3), lw: 0, q: new Float64Array(4) };
  function rawAt(t) {
    t = t < 0 ? 0 : t > END ? END : t; let i = 0, j = N - 1; while (j - i > 1) { const m = (i + j) >> 1; if (K_[m].t <= t) i = m; else j = m; }
    const a = K_[i], b = K_[j], u = (t - a.t) / (b.t - a.t), lw = a.lw + (b.lw - a.lw) * u, d = b.lw - a.lw; raw.lw = lw;
    // (how much of the way from b's place back to a's is left: exact for a fall towards a fixed point, even where the width hardly changes)
    let g; if (Math.abs(d) < 1e-3) g = 1 - u; else { const e = Math.pow(10, d); g = d < 0 ? (Math.pow(10, d * u) - e) / (1 - e) : 1 - (Math.pow(10, -d * (1 - u)) - 1 / e) / (1 - 1 / e); }
    for (let c = 0; c < 3; c++) raw.f[c] = b.f[c] + (a.f[c] - b.f[c]) * g;
    for (let c = 0; c < 4; c++) raw.q[c] = a.q[c] + (b.q[c] - a.q[c]) * u;
    const l = Math.hypot(raw.q[0], raw.q[1], raw.q[2], raw.q[3]); for (let c = 0; c < 4; c++) raw.q[c] /= l;
  }
  const SOFT = 1.0, M = 12, P = { at: NaN, f: new Float64Array(3), lw: 0, w: 1, q: new Float64Array(4) };
  function pose(t) {
    if (P.at === t) return P;
    P.at = t; let s = 0, lw = 0, sw = 0; P.f.fill(0); P.q.fill(0);
    for (let i = -M; i <= M; i++) {
      const x = i / M * 2.4, k = Math.exp(-x * x / 2); rawAt(t + x * SOFT); s += k; lw += k * raw.lw;
      const v = k * Math.pow(10, -raw.lw); sw += v; for (let c = 0; c < 3; c++) P.f[c] += v * raw.f[c]; for (let c = 0; c < 4; c++) P.q[c] += k * raw.q[c];
    }
    P.lw = lw / s; P.w = Math.pow(10, P.lw); for (let c = 0; c < 3; c++) P.f[c] /= sw;
    const l = Math.hypot(P.q[0], P.q[1], P.q[2], P.q[3]); for (let c = 0; c < 4; c++) P.q[c] /= l;
    return P;
  }
  const turn = (q, v, o) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); o[0] = v[0] + w * tx + y * tz - z * ty; o[1] = v[1] + w * ty + z * tx - x * tz; o[2] = v[2] + w * tz + x * ty - y * tx; return o; };
  const LEVELS = [], sm = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  // (o.first: { at, to }: until story second to it stands at another place: the virus the story opens on)
  const placeOf = (o, p) => (o.first && p.at < o.first.to ? o.first.at : o.at);
  // how much of a level is there: its widths, and, where it is said, how near the focus must be (metres; and view units more, far: 40)
  function share(o, p) {
    if (p.at < MARK.seed && o.unit < 1e6 && !o.first && !o.here) return 0;   // (the opening is at Chicago: what stands at Vienna is not there, nor its light)
    const [a, b, c, d] = o.lw, A = placeOf(o, p); let s = Math.min(a === b ? 1 : sm((a - p.lw) / (a - b)), c === d ? 1 : sm((p.lw - d) / (c - d)));
    if (o.near) { const r = Math.hypot(p.f[0] - A[0], p.f[1] - A[1], p.f[2] - A[2]); if (r > o.near + (o.far || 40) * p.w) s = 0; }
    // (when it is there at all, story seconds: from, to, and how long it takes to come and to go inside them)
    if (o.when) s *= Math.max(...o.when.map(([x, y, i, u]) => (p.at < x || p.at > y ? 0 : Math.min(i ? sm((p.at - x) / i) : 1, u ? sm((y - p.at) / u) : 1))));
    return s;
  }
  function level(set, o) {
    const g = new THREE.Group(), v = new Float64Array(3), d = new Float64Array(3), Q = new THREE.Quaternion(), q0 = o.q || [0, 0, 0, 1];
    o = Object.assign({ unit: 1, at: [0, 0, 0], lw: [9, 9, -12, -12] }, o); set.group.add(g);
    const L = { g, o, set, k: 1, w: 1, lw: 0, on: false, put(S) {
      const p = pose(S.trip_at || 0); L.w = p.w; L.lw = p.lw; L.k = o.unit / p.w; L.share = share(o, p); L.on = L.share > 0; g.visible = L.on; if (!L.on) return false; if (set.fx) set.fx.uMelt.value = L.share;
      { const A = placeOf(o, p); L.first = A !== o.at; for (let c = 0; c < 3; c++) { const x = A[c] - p.f[c]; d[c] = Math.abs(x) < 1e-8 && Math.abs(A[c]) > 1e4 ? 0 : x / p.w; } }   // (six thousand kilometres from the hall a number is good to a nanometre only: what stands at the focus stands there exactly)
      turn(p.q, d, v); g.position.set(v[0], v[1], v[2]); g.scale.setScalar(L.k);
      Q.set(q0[0], q0[1], q0[2], q0[3]); g.quaternion.set(p.q[0], p.q[1], p.q[2], p.q[3]).multiply(Q);
      return true;
    } };
    // a part's own share: it comes in as a view unit falls from 10^a to 10^b, goes from 10^c to 10^d (write it into the part's { value }: FX, part)
    L.win = (a, b, c = -99, d = -99) => Math.min(sm((a - L.lw) / (a - b)), c === d ? (L.lw > c ? 1 : 0) : sm((L.lw - d) / (c - d)));
    set.level = L; return L;
  }
  // (a set's own share of the world is said beside it, SETS.<name>.world: drive works before the sets are made)
  function drive(S) { const p = pose(S.trip_at || 0); S.trip_a = 1; for (const k in SETS) { const o = SETS[k].world; if (o) S[k + '_a'] = share(o, p) > 0 ? 1 : 0; } }
  return { KEYS: K_, END, pose, rawAt: t => { rawAt(t); return raw; }, level, drive, share, turn, at, UM, NM };
})();
