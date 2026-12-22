// The lobules of the liver as the cutting plane shows them: where each lobule's middle is, its outline, the vessels at its
// corners, the larger veins, the blood's channels and the seeds of the cells. layout.mjs writes the result for our own
// lobule and the whole plan into src/sets/places-data.js; tissue.mjs (S6) calls net() for every other lobule.
// All lengths here are micrometres in the cutting plane, [x, z] about the middle of OUR lobule's central vein: x to the
// right, z towards you. The focus stands at x = FOCUS_X (dive's DLOB: the cell 340 out, the focus 2.88 past its middle).
// Illustrative: every place; the counts and sizes are the plan's (03-body.md, 3.11, with its sources).
export const FOCUS_X = 342.88, LOB_UM = 1000, VEIN_R = 65, APART = 38.148, OWN_Z = 19.07, CELL_X = 340, PLATE_Z = 14.07;
const TAU = 2 * Math.PI, { min, max, abs, hypot, cos, sin, atan2, floor, round, sqrt, PI } = Math;
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wrap = a => a - TAU * floor((a + PI) / TAU);   // to -pi .. pi
export const area = P => P.reduce((s, a, k) => { const b = P[(k + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

// ---- the middles: dive's 1 mm lattice, moved -------------------------------------------------------------------------
// ours exact, its six neighbours by 16 (standard deviation), the next ring by 210, all others by 280
export function middles(seed, reach) {
  const r = rng(seed * 77), out = [], far = reach + 2600, nb = Math.ceil(far / 866);
  for (let b = -nb; b <= nb; b++) for (let a = -nb - Math.ceil(nb / 2); a <= nb + Math.ceil(nb / 2); a++) {
    const x = 1000 * a + 500 * b, z = 1000 * sqrt(3) / 2 * b, d = hypot(x, z);
    if (d > far) continue;
    // (a sum of three uniform numbers less their mean has a standard deviation of a half: never a stray far one)
    const s = d < 1 ? 0 : d < 1100 ? 16 : d < 2100 ? 210 : 280, g = () => (r() + r() + r() - 1.5) * 2 * s;
    out.push([x + g(), z + g(), d]);
  }
  // (one gentle step of the outer ones towards the middle of what they cover: no slivers of three sides, still no two alike)
  const M = out.map((p, i) => {
    if (p[2] < 2100) return [p[0], p[1]];
    const Q = cellOf(out, i, 3600), A = area(Q), c = [0, 1].map(m => Q.reduce((s, a, k) => { const b = Q[(k + 1) % Q.length]; return s + (a[m] + b[m]) * (a[0] * b[1] - b[0] * a[1]); }, 0) / (6 * A));
    return p[2] > far - 1300 ? [p[0], p[1]] : [p[0] + 0.3 * (c[0] - p[0]), p[1] + 0.3 * (c[1] - p[1])];
  });
  return M.sort((p, q) => hypot(...p) - hypot(...q));
}

// ---- the outlines: each corner once, so neighbours share it to the bit ------------------------------------------------
// one seed's cell by clipping: its corners as pairs of the neighbours that make them
export function cellOf(P, i, reach) {
  const [ax, az] = P[i], R = reach * 4;
  let Q = [[ax - R, az - R, -1, -2], [ax + R, az - R, -2, -3], [ax + R, az + R, -3, -4], [ax - R, az + R, -4, -1]];   // [x, z, side in, side out]
  for (let j = 0; j < P.length; j++) {
    const dx = P[j][0] - ax, dz = P[j][1] - az;
    if (j === i || dx * dx + dz * dz > reach * reach) continue;
    const c = (P[j][0] * P[j][0] + P[j][1] * P[j][1] - ax * ax - az * az) / 2, f = q => q[0] * dx + q[1] * dz - c, O = [];
    for (let k = 0; k < Q.length; k++) {
      const a = Q[k], b = Q[(k + 1) % Q.length], fa = f(a), fb = f(b);
      if (fa <= 0) O.push(a);
      if (fa * fb < 0) { const t = fa / (fa - fb), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; O.push(fa <= 0 ? [x, z, a[3], j] : [x, z, j, a[3]]); }
    }
    Q = O;
  }
  return Q;
}
const centreOf3 = (a, b, c) => {   // the point as far from three
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), q = p => p[0] * p[0] + p[1] * p[1];
  return [(q(a) * (b[1] - c[1]) + q(b) * (c[1] - a[1]) + q(c) * (a[1] - b[1])) / d, (q(a) * (c[0] - b[0]) + q(b) * (a[0] - c[0]) + q(c) * (b[0] - a[0])) / d];
};
// the plan of the lobules within reach of our middle: { seeds, polys: [[corner, ..]], corners: [{ at, of }] }
export function plan(seed, reach) {
  const P = middles(seed, reach), n = P.filter(p => hypot(...p) <= reach).length, corners = [], key = new Map(), polys = [];
  for (let i = 0; i < n; i++) polys.push(cellOf(P, i, 3600).map(v => {
    const of = [i, v[2], v[3]].sort((a, b) => a - b), k = of.join();
    if (!key.has(k)) { key.set(k, corners.length); corners.push({ at: centreOf3(...of.map(m => P[m])), of }); }
    return key.get(k);
  }));
  return { seeds: P.slice(0, n), all: P, polys, corners };
}
// how our own six corners stand against the even hexagon's (03: none off by more than 37)
export function ownCorners(pl) {
  const C = pl.polys[0].map(k => pl.corners[k].at), ideal = [0, 1, 2, 3, 4, 5].map(k => [LOB_UM / sqrt(3) * cos(PI / 6 + k * PI / 3), LOB_UM / sqrt(3) * sin(PI / 6 + k * PI / 3)]);
  return { sides: C.length, off: max(...C.map(c => min(...ideal.map(q => hypot(c[0] - q[0], c[1] - q[1]))))) };
}

// ---- the vessel groups at the corners ----------------------------------------------------------------------------------
// one corner in four bare, one in nine larger; two arteries or two ducts in one of three. Ours all carry vessels (the
// words: "Blood comes in at the six corners"), the three nearest the focus one plain group each.
export function vessels(pl, seed) {
  const r = rng(seed * 991 + 5), C = pl.corners, own = pl.polys[0], F = [FOCUS_X, 0], d = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
  const near = own.slice().sort((a, b) => d(C[a].at, F) - d(C[b].at, F)).slice(0, 3);
  C.forEach((c, i) => {
    c.gap = min(...C.map((q, j) => (j === i ? 1e9 : d(c.at, q.at))));   // to the next corner: two close ones share one group
    c.ours = own.includes(i); c.near = near.includes(i); c.turn = r() * TAU; c.u = r(); c.w = r(); c.v = r();
  });
  const free = C.map((c, i) => i).filter(i => !C[i].ours), bare = round(C.length / 4), large = round(C.length / 9);
  // the bare ones: the second of every pair closer than 230 first, then by chance
  const isBare = new Set();
  for (const i of free.slice().sort((a, b) => C[a].gap - C[b].gap)) { if (C[i].gap > 230 || isBare.size >= bare) break; if (!C.some((q, j) => isBare.has(j) && d(q.at, C[i].at) < 230)) isBare.add(i); }
  for (const i of free.slice().sort((a, b) => C[a].u - C[b].u)) { if (isBare.size >= bare) break; isBare.add(i); }
  const isLarge = new Set(free.filter(i => !isBare.has(i) && C[i].gap > 300).sort((a, b) => C[a].v - C[b].v).slice(0, large));
  C.forEach((c, i) => {
    c.kind = isBare.has(i) ? 'bare' : isLarge.has(i) ? 'large' : 'plain';
    c.scale = c.kind === 'bare' ? 0 : c.kind === 'large' ? 1.25 + 0.25 * c.w : c.near ? 0.95 + 0.1 * c.w : 0.7 + 0.45 * c.w;
    // (an island never wider than the room to the next one)
    if (c.kind !== 'bare' && !c.ours) c.scale = max(0.7, min(c.scale, c.gap / 170));
    c.two = c.kind === 'bare' || c.near || c.v > 1 / 3 ? 0 : c.v > 1 / 6 ? 1 : 2;   // 0 one of each, 1 two arteries, 2 two ducts
  });
  return pl;
}

// ---- the larger veins: every 5 mm or so one 0.4 to 0.8 mm wide, along the borders between lobules ------------------------
export function veins(pl, seed, reach) {
  const r = rng(seed * 313 + 9), C = pl.corners, at = [[3900 + FOCUS_X, -2700]], out = [], next = C.map(() => []);
  pl.polys.forEach(P => P.forEach((a, k) => { const b = P[(k + 1) % P.length]; if (!next[a].includes(b)) next[a].push(b); if (!next[b].includes(a)) next[b].push(a); }));
  for (let t = 0; t < 4000; t++) {   // (places at least 4.3 mm apart and 3.4 mm from ours; the first, behind you to the right at 125 s, by hand)
    const a = r() * TAU, q = sqrt(r()) * (reach - 1200), p = [q * cos(a), q * sin(a)];
    if (hypot(p[0] - FOCUS_X, p[1]) > 3400 && at.every(o => hypot(o[0] - p[0], o[1] - p[1]) > 4300)) at.push(p);
  }
  for (const p of at) {
    let i = 0; C.forEach((c, j) => { if (hypot(c.at[0] - p[0], c.at[1] - p[1]) < hypot(C[i].at[0] - p[0], C[i].at[1] - p[1])) i = j; });
    const ang = r() * TAU, dir = [cos(ang), sin(ang)], w = 200 + 200 * r(), walk = s => {   // a walk from corner to corner, each step the one nearest to its way
      const W = []; let k = i, was = -1;
      for (let m = 0; m < 2; m++) {
        const o = next[k].filter(j => j !== was).map(j => { const u = [C[j].at[0] - C[k].at[0], C[j].at[1] - C[k].at[1]], l = hypot(...u); return { j, q: s * (u[0] * dir[0] + u[1] * dir[1]) / l, l }; }).sort((a, b) => b.q - a.q)[0];
        if (!o || o.q < 0.2) break;
        W.push(C[o.j].at); was = k; k = o.j;
      }
      return W;
    };
    const W = walk(-1).reverse().concat([C[i].at], walk(1)), path = W.length > 3 ? [W[0], W[W.length >> 1], W[W.length - 1]] : W;
    if (path.length < 2) continue;
    out.push({ d: 2 * w, path: curve(path, 7).map((q, k, A) => { const u = k / (A.length - 1); return [q[0], q[1], w * (0.35 + 0.65 * sqrt(max(0, sin(PI * min(1, max(0, 0.06 + 0.88 * u))))))]; }) });
  }
  return out;
}
// a smooth curve through points (centripetal Catmull-Rom), m steps a span; also the ring road's and the river's
export function curve(P, m, closed = false) {
  const n = P.length, out = [], g = i => (closed ? P[(i % n + n) % n] : i < 0 ? P[0].map((v, k) => 2 * v - P[1][k]) : i >= n ? P[n - 1].map((v, k) => 2 * v - P[n - 2][k]) : P[i]);
  const spans = closed ? n : n - 1;
  for (let i = 0; i < spans; i++) {
    const p = [g(i - 1), g(i), g(i + 1), g(i + 2)], t = [0];
    for (let k = 0; k < 3; k++) t.push(t[k] + max(1e-9, sqrt(hypot(...p[k + 1].map((v, c) => v - p[k][c])))));
    const steps = typeof m === 'function' ? max(1, Math.ceil(m(p[1], p[2]))) : m;
    for (let s = 0; s < steps; s++) {
      const u = t[1] + (t[2] - t[1]) * s / steps, L = (a, b, ta, tb) => a.map((v, c) => ((tb - u) * v + (u - ta) * b[c]) / (tb - ta));
      const A1 = L(p[0], p[1], t[0], t[1]), A2 = L(p[1], p[2], t[1], t[2]), A3 = L(p[2], p[3], t[2], t[3]);
      const B1 = L(A1, A2, t[0], t[2]), B2 = L(A2, A3, t[1], t[3]);
      out.push(L(B1, B2, t[1], t[2]));
    }
  }
  if (!closed) out.push(P[n - 1].slice());
  return out;
}

// ---- one lobule's channels and cells -----------------------------------------------------------------------------------
// Flow lines from the border to the vein, about 38 apart: heads along the border and the corner islands, marched inwards
// ring by ring; neighbours keep apart, and where the rings hold fewer lines the closest pair becomes one (the larger order
// goes on). Our own lobule's two channels beside the focus are set by hand along x (i = 0).
// -> { lines: [{ order, into, at, pts: [[x, z, flow]] }], links: [{ a, b, half, flow: [fa, fb] }], cells: [[x, z, plate]] }
//    order 0 the seven trunks, 1 the next 21 (28 in all), 2 the rest; into: the line it joins (-1: the vein), its last
//    point that line's own; flow: along the channel from the border, the same where two meet, so a pattern runs through
const NOISE = (seed => { const r = rng(seed), G = new Float64Array(4096 * 2).map(() => r() * 2 - 1); return (x, z, c) => {
  const i = floor(x), j = floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => G[((a & 63) * 64 + (b & 63)) * 2 + c];
  return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; }; })(4711);
const DR = 6;
export function net(pl, i) {
  const own = i === 0, r = rng(i * 131 + 17), M = pl.seeds[i], poly = pl.polys[i].map(k => pl.corners[k]);
  const V = poly.map(c => [c.at[0] - M[0], c.at[1] - M[1]]), ang = V.map(v => atan2(v[1], v[0])), k0 = ang.indexOf(min(...ang));
  const pts = V.map((v, k) => V[(k + k0) % V.length]), grp = poly.map((c, k) => poly[(k + k0) % V.length]);   // (from the first corner past -pi, turning up)
  // the border, walked in steps of about APART, a head at each corner's middle
  const heads = [];
  pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, round(l / APART));
    for (let m = 0; m < n; m++) {
      const t = min(1, max(0, (m + (m ? (r() - 0.5) * 0.3 : 0)) / n)), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      let back = 7;   // how far in from the border: the island of a corner's vessels keeps its room
      [[a, grp[k]], [b, grp[(k + 1) % pts.length]]].forEach(([q, g]) => { if (g.scale) back = max(back, 52 * g.scale * (1 - smooth(20 * g.scale, 100 * g.scale, hypot(p[0] - q[0], p[1] - q[1])))); });
      const R = hypot(...p); heads.push({ th: atan2(p[1], p[0]), r: R - back, corner: m === 0 ? k : -1 });
    }
  });
  heads.sort((a, b) => a.th - b.th);
  if (own) {   // the two by hand take the place of the heads nearest to them
    const near = s => heads.filter(h => !h.pin).sort((a, b) => abs(wrap(a.th) - s * 0.04) - abs(wrap(b.th) - s * 0.04))[0];
    const at = R => Math.asin(OWN_Z / R);
    for (const s of [1, -1]) { const h = near(s); h.pin = s; h.th = s * at(h.r); }
    heads.sort((a, b) => a.th - b.th);
  }
  // orders: a trunk at each corner and one more in the widest gap (ours: the near one of the two by hand), then 21 even ones
  heads.forEach((h, k) => { h.order = 2; h.k = k; });
  const N = heads.length, corner = heads.filter(h => h.corner >= 0), apart = (a, b) => { const q = abs(a - b); return min(q, N - q); };
  const far = set => heads.filter(h => h.order === 2).sort((a, b) => min(...set.map(s => apart(s.k, b.k))) - min(...set.map(s => apart(s.k, a.k))) || a.k - b.k)[0];
  const trunk = corner.slice();
  if (own) trunk.push(heads.find(h => h.pin === 1));
  while (trunk.length > 7) { let a = 1; trunk.forEach((h, k) => { const q = m => apart(trunk[m].k, trunk[(m + 1) % trunk.length].k); if (q(k) < q(a)) a = k; }); trunk.splice(a, 1); }
  trunk.forEach(h => { h.order = 0; });
  while (trunk.length < 7) { const h = far(trunk); h.order = 0; trunk.push(h); }
  const some = trunk.slice();
  while (some.length < min(28, N)) { const h = far(some); h.order = 1; some.push(h); }
  // the march inwards, on rings that go from the border (0) to the vein's wall (K)
  const lines = heads.map(h => ({ order: h.order, pin: h.pin || 0, th: [], into: -1, end: 0, now: h.th })), K = round((min(...heads.map(h => h.r)) + 40 - VEIN_R) / DR);
  const rim = th => { const n = heads.length; let m = 0; while (m < n && heads[m].th <= th) m++; const a = heads[(m + n - 1) % n], b = heads[m % n], d = b.th - a.th + (b.th <= a.th ? TAU : 0), q = th - a.th + (th < a.th ? TAU : 0); return a.r + (b.r - a.r) * q / d; };
  const Rat = (th, k) => VEIN_R + (rim(wrap(th)) - VEIN_R) * (1 - k / K);
  const pinAt = (s, k) => { let th = 0; for (let q = 0; q < 6; q++) th = s * Math.asin(min(1, OWN_Z / Rat(th, k))); return th; };
  const live = lines.map((L, j) => j), plates = heads.map(() => ({ mid: [] }));
  for (let k = 0; k <= K; k++) {
    const per = m => { const j = live[m], q = live[(m + 1) % live.length], g = lines[q].now - lines[j].now + (m === live.length - 1 ? TAU : 0); return { g, w: g * (Rat(lines[j].now, k) + Rat(lines[q].now, k)) / 2 }; };
    live.sort((a, b) => lines[a].now - lines[b].now);
    // (a few gentle steps towards even widths of the plates, never steeper than about 25 degrees)
    const was = live.map(j => lines[j].now), n0 = live.length;
    for (let s = 0; k && s < 6; s++) { const W = live.map((j, m) => per(m).w); live.forEach((j, m) => { lines[j].q = lines[j].now + 0.17 * (W[m] - W[(m + n0 - 1) % n0]) / Rat(lines[j].now, k); }); live.forEach(j => { lines[j].now = lines[j].q; }); }
    if (k) live.forEach((j, m) => {
      const L = lines[j], lim = 0.5 * (rim(wrap(was[m])) - VEIN_R) / K / Rat(was[m], k); L.now = was[m] + max(-lim, min(lim, L.now - was[m]));
      if (own && L.pin) { const R = Rat(L.now, k), w = smooth(150, 200, R) * (1 - smooth(440, 480, R)); L.now += (pinAt(L.pin, k) - L.now) * w; }
    });
    // (as many lines as the ring holds)
    const round1 = live.reduce((s, j, m) => s + per(m).w, 0), cap = max(14, floor(round1 / APART));
    while (k > 4 && live.length > cap) {
      const n = live.length; let best = null;
      for (let m = 0; m < n; m++) {
        const a = live[m], b = live[(m + 1) % n], A = lines[a], B = lines[b], R = Rat(A.now, k);
        if (A.order === 0 && B.order === 0) continue;
        if (own && R > 212 && R < 425 && (A.pin || B.pin)) continue;   // (nothing joins beside our cell)
        if (k - (A.last || 0) < 6 || k - (B.last || 0) < 6) continue;   // (no two joins into one line within 36)
        const cost = per(m).w + 5 * NOISE(a * 0.37 + 0.5 + i, k * 0.11, 0);
        if (!best || cost < best.cost) best = { cost, a, b };
      }
      if (!best) break;
      const { a, b } = best, keep = lines[a].order !== lines[b].order ? (lines[a].order < lines[b].order ? a : b) : lines[a].pin ? a : lines[b].pin ? b : r() < 0.5 ? a : b, go = keep === a ? b : a;
      lines[go].into = keep; lines[go].end = k; lines[go].th[k] = lines[go].now; lines[keep].last = k; live.splice(live.indexOf(go), 1);
    }
    live.forEach(j => { lines[j].th[k] = lines[j].now; });
    // the plates between: from line j to the next
    live.forEach((j, m) => { plates[j].mid[k] = live[(m + 1) % live.length]; });
  }
  lines.forEach(L => { if (L.into < 0) L.end = K; });
  // smoothed along their way (none beside our cell), and a line that joins another bends into it over its last fourteen rings
  lines.forEach(L => { for (let s = 0; s < 30; s++) { const q = L.th.slice(); for (let k = 1; k < L.end; k++) if (!(L.pin && q[k] !== undefined && Rat(q[k], k) > 200 && Rat(q[k], k) < 440)) L.th[k] = q[k] + 0.5 * ((q[k - 1] + q[k + 1]) / 2 - q[k]); } });
  // a gentle wander (none beside our cell, at the vein, at the border)
  const place = (th, k) => {
    const R = Rat(th, k), x = R * cos(th), z = R * sin(th), X = x + M[0], Z = z + M[1];
    const m = own ? smooth(60, 130, hypot(x - FOCUS_X, z)) : 1, w = 10 * m * smooth(VEIN_R, 130, R) * smooth(0, 10, k);
    const off = w * NOISE(X / 95, Z / 95, 0) + 0.4 * w * NOISE(X / 41 + 7, Z / 41, 1);
    return [x - sin(th) * off + M[0], z + cos(th) * off + M[1]];
  };
  const order = lines.map((L, j) => j).sort((a, b) => (lines[b].into < 0) - (lines[a].into < 0) || lines[b].end - lines[a].end || a - b);
  for (const j of order) {   // (what it joins is ready before it)
    const L = lines[j], e = L.end, span = min(14, L.end); L.raw = []; L.k0 = 0; L.thx = [];
    for (let k = 0; k <= e; k++) {
      let th = L.th[k];
      if (L.into >= 0 && k > e - span) { const q = (k - e + span) / span; th += wrap(lines[L.into].thx[k] - th) * q * q * (3 - 2 * q); }
      L.thx[k] = th; L.raw[k] = place(th, k);
    }
    if (L.into >= 0) L.raw[e] = lines[L.into].raw[e].slice();   // (that one is rounded already)
    // (rounded where it bends; not beside our cell, whose two channels run straight)
    for (let s = 0; s < 10; s++) for (let k = 1; k < e; k++) { const q = L.raw[k], a = L.raw[k - 1], b = L.raw[k + 1], w = L.pin && hypot(q[0] - FOCUS_X, q[1]) < 62 ? 0 : 0.5; L.raw[k] = [q[0] + w * ((a[0] + b[0]) / 2 - q[0]), q[1] + w * ((a[1] + b[1]) / 2 - q[1])]; }
  }
  // the flow: how far to the vein along the channel, turned round, so that lines agree where they meet
  for (const j of order) {
    const L = lines[j], e = L.end; L.left = []; L.left[e] = L.into < 0 ? 0 : lines[L.into].left[e];
    for (let k = e - 1; k >= L.k0; k--) L.left[k] = L.left[k + 1] + hypot(L.raw[k][0] - L.raw[k + 1][0], L.raw[k][1] - L.raw[k + 1][1]);
  }
  const most = max(...lines.map(L => L.left[L.k0]));
  const flow = (L, k) => most - L.left[k];
  // points: every third ring (every one within 160 of the focus), the ends and wherever another joins
  const joins = lines.map(() => new Set()); lines.forEach(L => { if (L.into >= 0) joins[L.into].add(L.end); });
  const outLines = lines.map((L, j) => { const e = L.end, p = []; for (let k = 0; k <= e; k++) if (k === e || k % 3 === 0 || joins[j].has(k) || (own && hypot(L.raw[k][0] - FOCUS_X, L.raw[k][1]) < 160)) p.push([...L.raw[k], flow(L, k)]); return { order: L.order, into: L.into, pin: L.pin, pts: p }; });
  // the cells: one row in every plate, 25 apart, jittered 12 % along and 6 % across; ours exact
  const cells = [], links = [], G = new Map(), gk = (x, z) => floor(x / 30) * 4096 + floor(z / 30), near = (p, d) => {
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of G.get(gk(p[0] + 30 * a, p[1] + 30 * b)) || []) if (hypot(p[0] - q[0], p[1] - q[1]) < d) return true;
    return false;
  };
  const add = c => { if (near(c, 15)) return; cells.push(c); const k = gk(c[0], c[1]); (G.get(k) || G.set(k, []).get(k)).push(c); };
  if (own) add([CELL_X, 0, lines.findIndex(L => L.pin === -1)]);   // (ours first)
  plates.forEach((P, j) => {
    const ks = Object.keys(P.mid).map(Number); if (!ks.length) return;
    const line = ks.map(k => { const q = P.mid[k], A = lines[j].raw[k], B = lines[q].raw[k]; return A && B ? { p: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], n: [B[0] - A[0], B[1] - A[1]], w: hypot(B[0] - A[0], B[1] - A[1]), k, b: q } : null; }).filter(Boolean);
    if (line.length < 2) return;
    const s = [0]; for (let m = 1; m < line.length; m++) s.push(s[m - 1] + hypot(line[m].p[0] - line[m - 1].p[0], line[m].p[1] - line[m - 1].p[1]));
    const at = q => { let m = 0; while (m < s.length - 2 && s[m + 1] < q) m++; const t = (q - s[m]) / (s[m + 1] - s[m] || 1), a = line[m], b = line[m + 1]; return { p: [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t], n: a.n, w: a.w + (b.w - a.w) * t, k: t < 0.5 ? a.k : b.k, b: a.b }; };
    const total = s[s.length - 1], ours = own && lines[j].pin === -1 && line.some(q => abs(q.p[1]) < 0.01 && abs(q.p[0] - CELL_X) < 6);
    let first = 5 + 20 * r(), me = -1;
    if (ours) { let best = 0; for (let q = 0; q < total; q += 0.25) if (abs(at(q).p[0] - CELL_X) < abs(at(best).p[0] - CELL_X)) best = q; first = best % 25; me = round((best - first) / 25); }
    let since = 80 * r();
    for (let c = 0, q = first; q < total - 6; c++, q += 25) {
      const e = at(q); if (e.w < 18) continue;
      const l = hypot(...e.n) || 1, isMe = c === me, a = ours && abs(c - me) < 2 ? 0 : 0.12 * 25 * (2 * r() - 1), x = isMe ? 0 : 0.06 * APART * (2 * r() - 1), g = at(max(0, min(total, q + a)));
      if (!isMe) add([g.p[0] + e.n[0] / l * x, g.p[1] + e.n[1] / l * x, j]);
      // a slanted link through the plate every 60 to 90, at the border of two cells; none beside our cell
      since += 25;
      const h = at(min(total, q + 12.5));
      if (since > 60 + 30 * r() && h.w > 26 && q + 30 < total && !(own && hypot(h.p[0] - CELL_X, h.p[1]) < 62)) {
        const A = lines[j], B = lines[h.b], up = r() < 0.5 ? 1 : -1, ka = h.k + up, kb = h.k - up;
        if (A.raw[ka] && B.raw[kb] && kb >= B.k0 && ka >= A.k0) { links.push({ a: A.raw[ka], b: B.raw[kb], flow: [flow(A, ka), flow(B, kb)], half: 3.2 + r() }); since = 0; }
      }
    }
  });
  // where a plate widens at a fork one row leaves a hole: cells there too (off the channels, 25 from the next)
  const H = new Map(), hk = (x, z) => floor(x / 24) * 4096 + floor(z / 24);
  lines.forEach(L => L.raw.forEach(q => { const k = hk(...q); (H.get(k) || H.set(k, []).get(k)).push(q); }));
  const blood = p => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const q of H.get(hk(p[0] + 24 * a, p[1] + 24 * b)) || []) if (hypot(p[0] - q[0], p[1] - q[1]) < 13) return true; return false; };
  const inside = q => { let s = false; for (let a = 0, b = V.length - 1; a < V.length; b = a++) if ((V[a][1] > q[1]) !== (V[b][1] > q[1]) && q[0] < (V[b][0] - V[a][0]) * (q[1] - V[a][1]) / (V[b][1] - V[a][1]) + V[a][0]) s = !s; return s; };
  for (let a = -120; a <= 120; a++) for (let b = -120; b <= 120; b++) {
    const q = [a * 8 + 3 * NOISE(a * 0.7, b * 0.7, 0), b * 8 + 3 * NOISE(a * 0.7, b * 0.7, 1)], p = [q[0] + M[0], q[1] + M[1]];
    if (hypot(...q) > VEIN_R + 12 && inside(q) && !near(p, 25) && !blood(p) && !grp.some((g, k) => g.scale && hypot(q[0] - pts[k][0], q[1] - pts[k][1]) < 60 * g.scale)) add([...p, -1]);
  }
  return { lines: outLines, links, cells, most };
}

// the plan as PL has it, in this file's frame: what tissue.mjs gives to net() for every other lobule
export const planOf = PL => {
  const um = p => [p[0] * 1e6 + FOCUS_X, p[1] * 1e6];
  return { seeds: PL.lob.seeds.map(um), polys: PL.lob.seeds.map((s, i) => PL.lob.sides(i)), corners: PL.lob.corners.map((c, i) => Object.assign({ at: um(c) }, PL.lob.vessels[i])) };
};
