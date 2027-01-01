// The tree of places and the ways between them: a pure file (no three.js, no clock), so test-tree.mjs walks the same ways the story does. A file of helpers, not a set.
// One world in metres (src/SPEC.md, section 2). A POSE is where the view stands: a Float64Array of
//   [0..2] f, what is looked at (metres);  3 lw, log10 of the metres a view unit is;  4 pitch, how steeply down, 5 yaw, how far to the right (degrees);
//   6, 7 tw, tm, how far each figure's base is turned (degrees; the hall never turns);  8, 9 aw, am, how much what is looked at belongs to that figure (1: it turns and rises with it);
//   10 up, how far both bases are risen (metres: a headset's stop As figurines)
// A RAIL is one way from the living globe down to one end, a pose for every lw, always narrowing. The rails of a figure share the trunk (TRUNK) down to the hall and part there;
// ends of one organ share its rail and part where the way file says (src/ways/<organ>.js: WAYS.<organ>).
//   TREE = treeOf({ fit, ways, xr, eye, trunk })  eye: metres from the real floor to your eyes, which is where a headset looks; trunk({ xr, eye }): the way from the globe to the hall, [[lw, what is looked at, pitch, yaw], ...]
//                           (wings/outside.js, OUTSIDE.keys: the outdoors' own)
//   TREE.rail(end)          the rail to 'w.liver', 'm.nose.nucleus' ... or 'hall' (the trunk alone): { id, who, organ, end, bottom, at(lw, out) }
//   TREE.path(P0, r0, r1, lw)   the way from a pose on rail r0 to rail r1 at lw and on to r1's bottom: up until the seat is clear of the skin, across (van Wijk and Nuij's shortest way of zooming and panning,
//                           Proc. IEEE InfoVis 2003), down: { n, s, P, goal, half, rail(s), at(s, out), rate(s, out) }; s is its length: 1 is a tenfold of zoom, 2.3 view units of pan, 60 degrees of turn, or 90 of a plinth
const WAYS = {};
const TREE_POSE = 11;
function treeOf({ fit, ways, xr = false, eye = 1.6, trunk = null }) {
  const D = Math.PI / 180, { min, max, abs, log10, hypot, pow, exp, cos, sin } = Math, cl = (v, a, b) => (v < a ? a : v > b ? b : v), sm = x => { x = cl(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
  const N = TREE_POSE, pose = () => new Float64Array(N), R = 6371000;
  // ------------------------------------------------------------------- the trunk --
  // [lw, what is looked at, pitch, yaw]: the living globe about its middle; it turns until Vienna is on top and only then the picture narrows; the meadow, the hall. (the hall looks to bearing 47: with yaw 47 north is up; it comes round at 8 degrees a tenfold, as in
  // All the way in 3; round a headset's wearer the ground never turns)
  const yaw = lw => (xr ? 0 : cl(8 * (lw - 1.1), 0, 47)), HALL = xr ? [[0, eye / .45, 0], 0, 0] : [[0, .97, 0], .04, 3.5], NEAR = 1.75, HOME = xr ? [[-.28, eye, NEAR], -.35, 0] : null;   // (NEAR: what one looks at in the hall lies 1.25 m ahead, the two 3 m, and their middle .28 m to the right: between the panel's edge, 12 degrees to the left, and the scale's, 24 to the right, there is just room for both; the small pair, lw 0, moves aside as far: TRUNK below)
  // (in a headset the hall's floor is the real floor at both its stops. As figurines, a view unit a metre: the two stand 75 and 82 cm tall, their bases risen until her head is at your eyes)
  const RISE = xr ? eye / .45 - 1.6 : 0, rise = lw => RISE * sm((lw + .33) / .33) * sm((.55 - lw) / .5);
  const TRUNK = trunk ? trunk({ xr, eye }) : [[6.95, [0, -R, 0], 42], [6.7, [0, -R, 0], 90], [6.0, [0, 0, 0], 90], [5.7, [0, 0, 0], 90], [3.7, [0, 0, 0], 55], [2.6, [0, 0, 0], 52], [1.5, [0, .4, 0], 42], [.75, [0, xr ? 2 : 1, 0], 29], [.3, [0, xr ? 2.6 : .97, 0], xr ? 8 : 12], [HALL[1], HALL[0], HALL[2]]];
  const TOP = TRUNK[0][0], CLEAR = -.95;   // (the picture 22 cm wide: the seat is then some 28 cm before the skin in the figure's own measure, more than a metre in yours)
  const SLOW = [[.75, .28, .6]];   // (through the roof light: edges pass close there)

  // ------------------------------------------------------------------- the rails --
  const rails = new Map(), fig = w => fit[w], turnY = (v, d, o) => { const c = cos(d * D), s = sin(d * D), x = v[0], z = v[2]; o[0] = c * x + s * z; o[1] = v[1]; o[2] = c * z - s * x; return o; };
  // where a point of a branch (metres from its SITE, +z out of the body, +y up) is in its figure's own frame (feet at 0): out = the branch's +z in the figure, degrees from the front towards the person's left
  const intoFig = (w, W, organ, p, o) => { const S = fig(w).site[organ], k = (W.size && W.size[w]) || 1; turnY(p, W.face || 0, o); for (let c = 0; c < 3; c++) o[c] = S[c] + k * o[c]; return o; };
  // ... and a point of a figure's own frame in the world, its plinth turned by d degrees
  const intoWorld = (w, p, d, o, up = 0) => { turnY(p, d, o); o[0] += fig(w).x; o[1] += fit.plinth + up; return o; };
  function rail(id) {
    let r = rails.get(id); if (r) return r;
    const [who, organ, fork] = id.split('.'), W = organ && ways[organ], one = who === 'w' || who === 'm';
    if (one && organ && !W) throw Error('no way to ' + id);
    const keys = TRUNK.map(k => ({ lw: k[0], f: xr && k[0] < .3 ? [k[1][0] - .27 * sm((.3 - k[0]) / .3), k[1][1], k[1][2]] : k[1], p: k[2], y: k.length > 3 ? k[3] : yaw(k[0]), a: 0 })); if (HOME) keys.push({ lw: HOME[1], f: HOME[0], p: HOME[2], y: 0, a: 0 });
    const home = keys[keys.length - 1].lw, hand = W ? W.hand : 0, t0 = min(home, .02) - .02, turn = W ? W.turn || 0 : 0, t1 = max(hand + .04, min(t0 - .3, hand + .25, t0 - abs(turn) / 160)), T0 = t0;   // (the base turns from the hall on, and is still before the organ takes over)
    if (one) {
      const F = fig(who), at = (q, a) => ({ lw: q[0], l: intoFig(who, W, organ, q[1], [0, 0, 0]), p: q[2], y: q[3] || 0, a });
      if (!W) keys.push({ lw: xr ? -.36 : -.12, l: xr ? [0, eye - fit.plinth, NEAR] : [0, .56 * F.tall, 0], p: xr ? 0 : 3, y: 0, a: 1 });
      else {
        const f = fork && W.forks && W.forks[fork]; if (fork && !f) throw Error('no way to ' + id);
        for (const q of W.keys) if (!f || q[0] > f.from) keys.push(at(q, 1)); if (f) for (const q of f.keys) keys.push(at(q, 1));
      }
    }
    // (a key given at the same lw as the one before it is a mistake in a way file: said at once)
    keys.forEach((k, i) => { if (i && !(k.lw < keys[i - 1].lw)) throw Error(`the way to ${id}: its key at lw ${k.lw} does not narrow (after ${keys[i - 1].lw})`); });
    const n = keys.length, bottom = keys[n - 1].lw, wt = [0, 0, 0], a3 = [0, 0, 0], b3 = [0, 0, 0], raw = pose();
    const theta = lw => (W ? turn * sm((T0 - lw) / (T0 - t1)) : 0);
    // the view at lw between its keys: the width runs evenly and what is looked at follows it, so a place one falls towards stands still in the picture
    function rawAt(lw) {
      const x = cl(lw, bottom, TOP), th = theta(x); let i = 0; while (i < n - 2 && keys[i + 1].lw > x) i++;
      const a = keys[i], b = keys[i + 1], d = b.lw - a.lw, u = (x - a.lw) / d, g = (pow(10, d * u) - pow(10, d)) / (1 - pow(10, d)), A = a.l ? intoWorld(who, a.l, th, a3, rise(x)) : a.f, B = b.l ? intoWorld(who, b.l, th, b3, rise(x)) : b.f;
      for (let c = 0; c < 3; c++) raw[c] = B[c] + (A[c] - B[c]) * g;
      raw[4] = a.p + (b.p - a.p) * u; raw[5] = a.y + (b.y - a.y) * u; raw[8] = a.a + (b.a - a.a) * (1 - g); return raw;
    }
    // (evened out over a quarter of a tenfold, as the film layer's way is; near an end the window closes, so that the end is the key itself. Worked out once, at places evenly spread from the top to the bottom, a few at a
    // time where there is time (tree.warm), and read between them by a cubic: worked out at each asking, a press on an organ held the picture up for a third of a second on a headset)
    const M = 9, n2 = 2 * Math.ceil((TOP - bottom) / .0266), g = (TOP - bottom) / n2, G = new Float64Array(n2 * N + N), Q = new Float64Array((n2 + 1) * 7), ks = Array.from({ length: 2 * M + 1 }, (_, i) => { const x = (i - M) / M * 2.4; return exp(-x * x / 2); }), vs = ks.map((k, i) => k * pow(10, 2 * g * (i - M))); let made = 0, seen = 0;
    const node = i => { const q = rawAt(TOP - g * i), k = 7 * i; Q[k] = q[0]; Q[k + 1] = q[1]; Q[k + 2] = q[2]; Q[k + 3] = q[4]; Q[k + 4] = q[5]; Q[k + 5] = q[8]; };
    function even(i) {
      const near = min(1, min(i, n2 - i) / (2 * M)), o = i * N; let s = 0, sw = 0, p = 0, y = 0, a = 0; wt[0] = wt[1] = wt[2] = 0;
      for (let j = -M; j <= M; j++) { const z = i + 2 * j * near, z0 = min(n2 - 1, Math.floor(z)), u = z - z0, k = ks[j + M], v = near === 1 ? vs[j + M] : k * pow(10, 2 * g * j * near), A = 7 * z0, B = A + 7; s += k; sw += v; for (let c = 0; c < 3; c++) wt[c] += v * (Q[A + c] + (Q[B + c] - Q[A + c]) * u); p += k * (Q[A + 3] + (Q[B + 3] - Q[A + 3]) * u); y += k * (Q[A + 4] + (Q[B + 4] - Q[A + 4]) * u); a += k * (Q[A + 5] + (Q[B + 5] - Q[A + 5]) * u); }
      const lw = TOP - g * i, th = theta(lw); for (let c = 0; c < 3; c++) G[o + c] = wt[c] / sw; G[o + 3] = lw; G[o + 4] = p / s; G[o + 5] = y / s; G[o + 6] = who === 'w' ? th : 0; G[o + 7] = who === 'm' ? th : 0; G[o + 8] = who === 'w' ? a / s : 0; G[o + 9] = who === 'm' ? a / s : 0; G[o + 10] = rise(lw);
      // (a headset: what is held still sinks from straight ahead to under the eyes, where a way says so)
      if (xr && W && W.sink) { const k = sm((W.sink[0] - lw) / (W.sink[0] - W.sink[1])) * pow(10, lw), e = G[o + 5] * D; G[o + 1] += k * W.sink[2]; G[o] += k * W.sink[3] * sin(e); G[o + 2] -= k * W.sink[3] * cos(e); }
      // (and where the card and the scale would lie on what the way shows, it stands so far to the right and so far up: W.aside [[lw, right, up], ...], widths of the view)
      if (xr && W && W.aside) { const L = W.aside; let j = 0; while (j < L.length - 2 && L[j + 1][0] > lw) j++; const a = L[j], b = L[j + 1], u = sm((a[0] - lw) / (a[0] - b[0])), k = pow(10, lw), x = k * (a[1] + (b[1] - a[1]) * u), e = G[o + 5] * D; G[o] -= x * cos(e); G[o + 2] -= x * sin(e); G[o + 1] -= k * (a[2] + (b[2] - a[2]) * u); }
    }
    r = { id, who: one ? who : '', organ: W ? organ : '', fork: fork || '', end: id, bottom, home, turn, W, theta, G, n: n2,
      // (so many of its places more; true while there are more)
      make(most) { let k = most; while (seen <= n2 && k-- > 0) node(seen++); if (seen > n2) while (made <= n2 && k-- > 0) even(made++); return made <= n2; },
      at(lw, o) {
        if (made <= n2) this.make(Infinity); lw = cl(lw, bottom, TOP); const x = (TOP - lw) / g, i = min(n2 - 1, Math.floor(x)), u = x - i, v = 1 - u, A = i * N, B = A + N, Z = i ? A - N : A, C = i < n2 - 1 ? B + N : B, hz = i ? .5 : 1, hc = i < n2 - 1 ? .5 : 1;
        for (let c = 0; c < N; c++) { const a = G[A + c], b = G[B + c], d = b - a, ta = (b - G[Z + c]) * hz, tb = (G[C + c] - a) * hc; o[c] = a + d * u * u * (3 - 2 * u) + u * v * (ta * v - tb * u); }
        o[3] = lw; return o;
      } };
    // (how far the branch's own levels have tipped at lw, degrees: W.tip { page, xr: [from, to, degrees] })
    { const f = fork && W && W.forks && W.forks[fork], t = (f && f.tip) || (W && W.tip), T = t && t[xr ? 'xr' : 'page']; r.tip = T ? lw => T[2] * sm((T[0] - lw) / (T[0] - T[1])) : () => 0; }
    rails.set(id, r); return r;
  }

  // ------------------------------------------------------------------- the ways --
  // how far apart two poses are, by the measure above (between neighbours: the width at their middle)
  const _r = new Float64Array(4);
  function apart(a, b, o = _r) { const w = pow(10, (a[3] + b[3]) / 2); o[0] = b[3] - a[3]; o[1] = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / w; o[2] = hypot(b[4] - a[4], b[5] - a[5]); o[3] = max(abs(b[6] - a[6]), abs(b[7] - a[7])); return hypot(o[0], o[1] / 2.3, o[2] / 60, o[3] / 90); }
  // a pose with its plinths turned otherwise: what it looks at turns with the figure it belongs to
  const _t = [0, 0, 0], _u = [0, 0, 0];
  function turned(p, tw, tm, o) {
    if (o !== p) o.set(p);
    for (const [w, i, d] of [['w', 8, tw - p[6]], ['m', 9, tm - p[7]]]) if (p[i] > 0 && d) { _t[0] = p[0] - fig(w).x; _t[1] = 0; _t[2] = p[2]; turnY(_t, d, _u); o[0] += p[i] * (_u[0] - _t[0]); o[2] += p[i] * (_u[2] - _t[2]); }
    o[6] = tw; o[7] = tm; return o;
  }
  // van Wijk and Nuij: from width w0 to w1 over d metres (widths and d in one unit); rho: how gladly it zooms out to pan. at(t, out), t 0 to 1: [how far across, width]
  function over(w0, w1, d, rho = 1.25) {
    if (d < 1e-6 * min(w0, w1)) { const k = Math.log(w1 / w0); return (t, o) => { o[0] = t; o[1] = w0 * exp(k * t); return o; }; }
    const r2 = rho * rho, b = i => (w1 * w1 - w0 * w0 + (i ? -1 : 1) * r2 * r2 * d * d) / (2 * (i ? w1 : w0) * r2 * d), r = i => { const x = b(i); return x > 0 ? -Math.log(x + Math.sqrt(x * x + 1)) : Math.log(-x + Math.sqrt(x * x + 1)); }, r0 = r(0), r1 = r(1), S = (r1 - r0) / rho;
    return (t, o) => { const s = t * S; o[0] = cl(w0 / r2 * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0)) / d, 0, 1); o[1] = w0 * Math.cosh(r0) / Math.cosh(rho * s + r0); return o; };
  }
  const STEP = .02, H = 2.2;
  // (what is long is a generator, resting after so many poses: a way is worked out beside a running picture, tree.walk)
  const all = it => { let r; while (!(r = it.next()).done); return r.value; };
  function* finish(L, goalAt, halfAt, ra, rb) {
    // (the poses as one list, and the length up to each)
    const n = L.length, P = new Float64Array(n * N), s = new Float64Array(n); L.forEach((p, i) => { P.set(p, i * N); s[i] = i ? s[i - 1] + max(1e-7, apart(L[i - 1], p)) : 0; });
    // (and how sharply it bends there: the change of its direction, all of it by the same measure, a unit of length)
    const K = new Float64Array(n), U = [2.3, 2.3, 2.3, 1, 60, 60, 90, 90], dirAt = (i, k, o) => { const w = pow(10, (P[i * N + 3] + P[k * N + 3]) / 2), d = s[k] - s[i] || 1; for (let c = 0; c < 8; c++) o[c] = (P[k * N + c] - P[i * N + c]) / (c < 3 ? w : 1) / U[c] / d; return o; }, d0 = new Float64Array(8), d1 = new Float64Array(8);
    yield; for (let i = 1; i < n - 1; i++) { if (!(i % 40)) yield; let a = i - 1, b = i + 1; while (a > 0 && s[i] - s[a] < .03) a--; while (b < n - 1 && s[b] - s[i] < .03) b++; dirAt(a, i, d0); dirAt(i, b, d1); let q = 0; for (let c = 0; c < 8; c++) q += (d1[c] - d0[c]) ** 2; K[i] = Math.sqrt(q) / ((s[b] - s[a]) / 2); }
    let j = 0; const a = pose(), b = pose();
    const find = x => { if (!(s[j] <= x && (j >= n - 2 || x < s[j + 1]))) { let i = 0, k = n - 1; while (k - i > 1) { const m = (i + k) >> 1; if (s[m] <= x) i = m; else k = m; } j = i; } return min(j, n - 2); };
    return { n, s, P, len: s[n - 1], goal: s[goalAt], half: s[halfAt], from: ra, to: rb, rail: x => (x < s[halfAt] ? ra : rb),
      // (smooth between its poses too, by Hermite's cubic: a way made of straight pieces would shake)
      at(x, o) {
        x = cl(x, 0, s[n - 1]); const i = find(x), h = s[i + 1] - s[i], u = (x - s[i]) / h, v = 1 - u, A = i * N, B = A + N, Z = i ? A - N : A, C = i < n - 2 ? B + N : B, hz = s[i + 1] - s[i ? i - 1 : 0], hc = s[i < n - 2 ? i + 2 : i + 1] - s[i];
        for (let c = 0; c < N; c++) { const a = P[A + c], b = P[B + c], ta = (b - P[Z + c]) / hz * h, tb = (P[C + c] - a) / hc * h, d = b - a; o[c] = a + d * u * u * (3 - 2 * u) + u * v * (ta * v - tb * u); }
        return o;
      },
      bend(x) { const i = find(cl(x, 0, s[n - 1])); return max(K[i], K[i + 1]); },
      // how fast things change along it, a unit of length: [tenfolds (below 0: narrowing), view units across, degrees of the view, degrees of a plinth]
      rate(x, o) { const h = .03, x0 = cl(x - h, 0, s[n - 1]), x1 = cl(x + h, 0, s[n - 1]), d = x1 - x0 || 1; this.at(x0, a); this.at(x1, b); apart(a, b, o); for (let c = 0; c < 4; c++) o[c] /= d; return o; },
      // where on it (from its middle on) the view is lw wide
      where(lw) { let i = halfAt, k = n - 1; if (P[k * N + 3] >= lw) return s[k]; while (k - i > 1) { const m = (i + k) >> 1; if (P[m * N + 3] > lw) i = m; else k = m; } const x = P[i * N + 3], y = P[k * N + 3]; return s[i] + (s[k] - s[i]) * cl((x - lw) / (x - y || 1), 0, 1); } };
  }
  const whole = new Map();
  // the ways worked out before anybody goes there, so many rests a call; true while there is more
  function* warming() { for (const e of ends()) { const r = rail(e); yield; while (r.make(16)) yield; yield* lining(r); } }
  let warmed = null; function warm(most) { warmed = warmed || warming(); for (let i = 0; i < most; i++) if (warmed.next().done) return false; return true; }
  // a rail as a way of its own, from the top to its bottom
  function* lining(r) { let L = whole.get(r.id); if (L) return L; const P = []; while (r.make(16)) yield; for (let i = 0; i <= r.n; i += 2) P.push(r.G.subarray(i * N, i * N + N)); L = yield* finish(P, 0, 0, r, r); L.whole = true; whole.set(r.id, L); return L; }
  const line = r => whole.get(r.id) || all(lining(r));
  const on = (p, r, most = 1e-3) => { if (p[3] < r.bottom - 1e-6 || p[3] > TOP + 1e-6) return false; const q = r.at(p[3], pose()); return apart(p, q) < most; };
  // where the ways of two ends of one organ are still in one picture; else where the seat is clear of the skin
  function clear(ra, rb) {
    if (ra.organ && ra.who === rb.who && ra.organ === rb.organ) { const a = pose(), b = pose(); for (let lw = max(ra.bottom, rb.bottom); lw < CLEAR; lw += .05) { ra.at(lw, a); rb.at(lw, b); if (apart(a, b) < .35) return lw; } }
    return CLEAR;
  }
  // (the way, worked out at once; walk: the same, a little at each next())
  const path = (P0, r0, r1, lw) => all(walk(P0, r0, r1, lw)), walk = (P0, r0, r1, lw) => walking(Float64Array.from(P0), r0, r1, lw);
  function* walking(P0, r0, r1, lw) {
    while (r0.make(16) || r1.make(16)) yield;
    lw = cl(lw, r1.bottom, TOP); if (r0 !== r1 && on(P0, r0) && !on(P0, r1) && lw >= r0.bottom && on(r1.at(lw, pose()), r0)) r1 = r0;   // (to a place on the way one came by: back up that way)
    // (as good as on it: the hand lets what is between them die away)
    if (on(P0, r1, .1)) { const L = yield* lining(r1); return Object.assign(Object.create(L), { goal: L.where(lw), start: L.where(P0[3]), goalOf: L.where }); }
    const L = [Float64Array.from(P0)], c = clear(r0, r1), up = on(P0, r0) && P0[3] < c ? c : P0[3];
    if (up > P0[3]) for (let i = 1, n = Math.ceil((up - P0[3]) / STEP); i <= n; i++) { if (!(i % 40)) yield; L.push(r0.at(P0[3] + (up - P0[3]) * i / n, pose())); }
    const j0 = L.length - 1, A = L[j0], lb = max(lw, min(c, A[3] + 9)), B = r1.at(lb, pose()), t0 = [A[6], A[7]], t1 = [B[6], B[7]], a = pose(), b = pose(), w = [0, 0];
    // (across: what is looked at goes from A's place to B's, each on its own base while that turns)
    const go = over(H * pow(10, A[3]), H * pow(10, B[3]), hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])), m = 160, C = [];
    for (let i = 0; i <= m; i++) { if (!(i % 20)) yield; const t = i / m, e = sm(t), tw = t0[0] + (t1[0] - t0[0]) * e, tm = t0[1] + (t1[1] - t0[1]) * e, q = pose(); go(t, w); turned(A, tw, tm, a); turned(B, tw, tm, b); for (let k = 0; k < N; k++) q[k] = a[k] + (b[k] - a[k]) * (k < 3 ? w[0] : k > 7 ? w[0] : e); q[3] = log10(w[1] / H); q[6] = tw; q[7] = tm; C.push(q); }
    for (let i = 1; i <= m; i++) L.push(C[i]);
    const j1 = L.length - 1, more = Math.ceil((lb - r1.bottom) / STEP); for (let i = 1; i <= more; i++) { if (!(i % 40)) yield; L.push(r1.at(lb + (r1.bottom - lb) * i / more, pose())); }
    const raw = yield* finish(L, j1, (j0 + j1) >> 1, r0, r1), out = yield* round(raw, [raw.s[j0], raw.s[j1]]), there = out.goal, off = (s, x) => abs(out.at(s, a)[3] - x); out.goalOf = x => { const s = x < lb + 1e-6 ? out.where(x) : there; return x < lb - 1e-6 || off(s, x) < off(there, x) - 1e-3 ? s : there; };   // (the corner's rounding moves the place itself a little)
    out.goal = out.goalOf(lw); settle(out, out.goal, r1.at(lw, B)); out.start = 0; return out;
  }
  // (who stops at a rounded corner, or close by, stands where he was sent: the rounding moved that place, so it is put back, and what lies half a length either side of it with it, less and less)
  function settle(W, g, B) { const p = W.at(g, pose()), k = pow(10, p[3]); if (apart(p, B) > 1e-4) for (let i = 0; i < W.n; i++) { const u = (W.s[i] - g) / .5, h = abs(u) < 1 ? (1 - u * u) * (1 - u * u) : 0, A = i * N; if (h) for (let c = 0; c < N; c++) W.P[A + c] += h * (B[c] - p[c]) * (c < 3 ? min(1, pow(10, W.P[A + 3]) / k) : 1); } }
  // the corners where one part of a way joins the next, rounded: each pose there becomes the middle of its neighbours', over up to half a length either side and less and less further off
  function* round(W, at) {
    let src = W; const G = 10, D = .02; for (const j of at) {
      const w = min(.45, j / 2, (W.len - j) / 2); if (w < .02) continue; const L = [], q = pose(); let half = 0, goal = 0; const n = Math.ceil(src.len / D);
      for (let i = 0, c = 0; i <= n; i++) {
        const x = src.len * i / n, u = (x - j) / (2 * w), h = abs(u) < 1 ? w * (1 - u * u) * (1 - u * u) : 0, p = src.at(x, pose()); if (x <= src.half) half = i; if (x <= src.goal) goal = i; c += h > 0 ? 12 : 1; if (c > 40) { c = 0; yield; }
        if (h > 0) { const lw = p[3]; let g = 0, sw = 0; p.fill(0); for (let k = -G; k <= G; k++) { const y = k / (G + 1), e = (1 - y * y) * (1 - y * y), z = src.at(x + h * y, q), v = e * pow(10, lw - z[3]); g += e; sw += v; for (let c = 0; c < N; c++) p[c] += (c < 3 ? v : e) * z[c]; } for (let c = 0; c < N; c++) p[c] /= c < 3 ? sw : g; }
        L.push(p);
      }
      src = yield* finish(L, goal, half, W.from, W.to);
    }
    return src;
  }
  // every end there is, and what a place is called for the address: [id, who, organ, fork]
  const ends = () => { const o = []; for (const w of ['w', 'm']) for (const k in ways) { if (ways[k].figs && !ways[k].figs.includes(w)) continue; o.push(`${w}.${k}`); for (const f in ways[k].forks || {}) o.push(`${w}.${k}.${f}`); } return o; };
  return { N, TOP, CLEAR, SLOW, HALL, HOME, home: xr ? HOME[1] : HALL[1], figurines: xr ? HALL[1] : null, rise, rail, line, path, walk, warm, turned, apart, over, ends, pose, intoFig, intoWorld, xr, eye };
}
if (typeof module !== 'undefined') module.exports = { treeOf, WAYS, TREE_POSE };
