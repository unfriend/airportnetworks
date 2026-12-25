// Kept here as it was when data/cell.bin was made with it (All the way in 3 has since made its own anew, with other arguments): packages/dive3/src/models/cell-open.mjs, commit 466ca3b0.
// The opened mitochondria of "Inside one cell" (S7): a body cut level at y 0, seen from above, so its wall, the dark line in
// it and the folds in its hollow are the thing itself and not paint. One unit a thousandth of a millimetre, the body's middle
// line `sink` of its radius under the cut. The look is the kit's proof (tools/forms/proofs/mitochondrion.mjs): sea green
// outside, two walls with a dark gap, folds the colour of honey that stop short over an amber floor.
// VARIANTS: eight bodies, each with folds of its own.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, len, mix, mix3, smooth, clamp, bell, lin, noise3, fbm } from '../../../../tools/forms/math.mjs';

// (three helpers of its neighbour cell-loaf.mjs, as they were then)
const nzOut = noise3(3);
const prof = t => { const q = clamp(Math.abs(t)); return (1 - q ** 3.2) ** (1 / 2.05) * (1 - 0.19 * bell((t - 0.20) / 0.30) - 0.05 * bell((t + 0.58) / 0.2)) * (1 + 0.06 * t); };
const COL = { sea: lin('#63a294'), deep: lin('#2f7472'), amber: lin('#e2953c'), honey: lin('#f3bd6a'), rust: lin('#a8521f'), clay: lin('#b5835a'), loam: lin('#80503c') };
const outside = (p, seed = 0) => { const k = 0.5 + 0.5 * fbm(nzOut, p[0] * 1.7 + seed, p[1] * 1.5, p[2] * 1.5, 3), s = 0.5 + 0.5 * fbm(nzOut, p[0] * 7, p[1] * 7 + seed, p[2] * 7, 2); return { col: mul(mix3(COL.sea, COL.deep, clamp(smooth(0.22, 0.78, k) * 0.8 + 0.35 * smooth(0.62, 1, Math.abs(p[0])))), 0.86 + 0.28 * s), rough: 0.50 + 0.10 * s, wet: 0.40 }; };

export const SKIN = 0.022, GAP = 0.042, WALL = 0.075;             // depths under the outer skin: the outer wall, the dark gap, the inner wall
// half length, radius, how far the middle line lies under the cut (of the radius), how it leans and sags along x, and its folds: no two bodies have
// the same. A liver's are few, short and uneven: shelves and stubs that grow out of the inner wall at any angle and stop short.
// [where along the body (-1 to 1), side, the way it takes (degrees off straight across, towards +x), how long (of the radius), how it bends (degrees
// over its length), how deep its crest lies at its root and at its free end (of the radius), how thick]
export const VARIANTS = [
  { H: 0.92, R: 0.41, sink: 0.26, tilt: 5, sag: 0.05, folds: [[-0.78, 1, 28, 0.80, 40, 0.05, 0.20], [-0.40, -1, -22, 1.22, -48, 0.03, 0.10], [-0.10, 1, 14, 0.62, 30, 0.10, 0.34, 0.9], [0.24, 1, 38, 1.05, -62, 0.04, 0.14], [0.52, -1, -34, 0.90, 30, 0.03, 0.22], [0.86, 1, -18, 0.46, 0, 0.06, 0.30, 0.9]], studs: [[-0.12, -0.42, 0.9], [0.03, -0.20, 0.7]] },
  { H: 1.30, R: 0.37, sink: 0.22, tilt: -4, sag: 0.09, folds: [[-0.99, 1, 78, 1.85, -26, 0.10, 0.16, 0.9], [-0.42, -1, 24, 0.86, 36, 0.03, 0.16], [0.02, 1, -30, 1.10, 55, 0.03, 0.12], [0.40, -1, -12, 0.52, 0, 0.05, 0.30], [0.62, 1, 32, 0.78, -40, 0.04, 0.20], [0.92, -1, -40, 0.74, -20, 0.05, 0.24]], studs: [[-0.20, 0.35, 0.8], [0.22, -0.30, 0.8], [0.45, 0.25, 0.7]] },
  { H: 0.88, R: 0.40, sink: 0.30, tilt: 9, sag: 0.02, folds: [[-0.60, -1, 48, 1.30, 70, 0.04, 0.12], [0.10, 1, -40, 0.95, -58, 0.03, 0.18], [0.70, -1, -20, 0.84, 44, 0.04, 0.20]], studs: [[-0.55, 0.45, 1.0], [-0.15, 0.40, 0.8], [0.28, -0.35, 0.9], [0.45, 0.45, 0.8]] },
  { H: 1.02, R: 0.42, sink: 0.40, tilt: 14, sag: -0.05, folds: [[-0.80, 1, 10, 0.55, 30, 0.05, 0.26], [-0.50, -1, 36, 1.24, -30, 0.03, 0.12], [-0.05, 1, -26, 0.70, 20, 0.06, 0.28, 0.9], [0.16, -1, 62, 1.46, -70, 0.03, 0.12], [0.80, 1, -36, 0.95, 40, 0.03, 0.18]], studs: [[-0.62, 0.30, 0.8], [0.36, 0.42, 0.9]] },
  { H: 1.12, R: 0.36, sink: 0.18, tilt: 7, sag: 0.11, folds: [[-0.82, -1, 18, 0.66, 0, 0.05, 0.24], [-0.52, 1, 40, 1.15, -60, 0.03, 0.14], [0.05, -1, -28, 1.05, 46, 0.03, 0.14], [0.50, 1, -8, 0.60, -20, 0.08, 0.30], [0.88, -1, -52, 1.00, 30, 0.04, 0.16]], studs: [[-0.18, -0.35, 0.9], [0.24, 0.30, 0.7]] },
  { H: 0.80, R: 0.40, sink: 0.12, tilt: -9, sag: 0.0, folds: [[-0.62, 1, 30, 1.10, 50, 0.03, 0.14], [0.00, -1, 8, 0.56, -30, 0.06, 0.28], [0.46, 1, -34, 1.20, -44, 0.03, 0.12]], studs: [[-0.40, -0.45, 0.9], [0.35, -0.40, 0.9], [0.70, -0.2, 0.7]] },
  { H: 0.96, R: 0.43, sink: 0.42, tilt: -13, sag: 0.04, folds: [[-0.70, -1, -20, 0.80, 36, 0.04, 0.22], [-0.20, 1, 44, 1.34, -74, 0.03, 0.12], [0.34, -1, -30, 0.98, 30, 0.03, 0.18], [0.80, 1, -10, 0.56, 0, 0.06, 0.30]], studs: [[-0.45, 0.35, 0.8], [0.10, -0.42, 0.9], [0.55, 0.15, 0.7]] },
  { H: 0.72, R: 0.37, sink: 0.20, tilt: 3, sag: -0.03, folds: [[-0.55, 1, -20, 0.95, 60, 0.03, 0.14], [0.15, -1, 30, 1.10, -40, 0.03, 0.14], [0.75, 1, -30, 0.60, 0, 0.05, 0.26]], studs: [[-0.30, -0.40, 0.9], [0.45, 0.35, 0.8]] },
];
const nz = noise3(5), DENT = [[-0.36, 1.9, 0.085, 0.32], [0.52, 4.4, 0.085, 0.28]];
export const PIC = { cols: 2, rows: 4, w: 256, h: 96, x: 1.42, z: 0.5325 };   // the atlas: a tile a body, its half width and height

function body(v) {
  const V = VARIANTS[v], sl = Math.tan(V.tilt * D2R), mid = x => -V.sink * V.R + sl * x + V.sag * x * x;
  // the radius d under the skin at x and angle a (0 up); the same shape a size smaller stands for the inner wall
  const rad = (x, a, d) => { const t = clamp(x / (V.H - d), -1, 1); let r = prof(t); if (a !== null) for (const [q, b, k, w] of DENT) { const e = Math.atan2(Math.sin(a - b - v), Math.cos(a - b - v)) * 0.6; r -= k * bell(Math.hypot((t - q) * 1.5, e) / w) * smooth(0, 0.4, r); } return r * (V.R - d); };
  // where the opening ends on side s (-1, 1): the root of |mid| = radius nearest that end; shut: the body goes on under its own skin there
  const ends = d => [-1, 1].map(s => { const g = x => rad(x, null, d) - Math.abs(mid(x)); let a = 0, b = s * (V.H - d) * 0.99999; if (g(b) > 0) return { x: b, shut: false }; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return { x: a, shut: mid(a) < 0 }; });
  const E = {}, end = d => E[d] || (E[d] = ends(d));
  // the ring at x: the angle of its edge on the cut, and a place on it
  const phi = (x, d) => Math.acos(clamp(-mid(x) / Math.max(1e-6, rad(x, null, d)), -1, 1)), spot = (x, a, d) => { const r = rad(x, a, d); return [x, mid(x) + r * Math.cos(a), r * Math.sin(a)]; };
  // (dents move the edge: found again along the ring's own angle)
  const edge = (x, s, d) => { let a = phi(x, d); for (let i = 0; i < 6; i++) { const r = rad(x, s * a, d); a = Math.acos(clamp(-mid(x) / Math.max(1e-6, r), -1, 1)); } return a; };
  return { V, mid, rad, end, spot, edge, H: V.H };
}
const cosine = u => (1 - Math.cos(Math.PI * u)) / 2;

export function open(F, v, L) {
  const B = body(v), { V, mid, rad, end, spot, edge } = B, pos = [], nrm = [], kind = [], col = [], wet = [], idx = [], n = noise3(9 + v);
  const put = (p, N, part, c, w = 0.4) => { pos.push(...p); nrm.push(...N); kind.push(part); col.push(c); wet.push(w); return kind.length - 1; };
  const tri = (a, b, c) => idx.push(a, b, c), quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
  const clothe = (p, k) => { const o = outside([p[0] / V.H, p[1] / V.R, p[2] / V.R], v * 3.1).col, u = smooth(-0.95 * V.R, 0.1 * V.R, p[1]); return mul(o, 0.62 + 0.42 * u); };
  const amber = p => { const c = 0.5 + 0.5 * fbm(n, p[0] * 4.2, p[1] * 4.2, p[2] * 4.2, 3); return mix3(COL.rust, COL.amber, 0.30 + 0.45 * smooth(0.2, 0.8, c)); };
  // (where the rings stand: evenly along the opening's outline, closer where it turns, or its ends would show their corners)
  const step = (() => { const [a, b] = end(0).map(e => e.x), M = 720, P = Array.from({ length: M + 1 }, (_, i) => { const x = mix(a, b, cosine(i / M)); return [x, rad(x, edge(x, 1, 0), 0) * Math.sin(edge(x, 1, 0))]; }), S = [0]; for (let i = 1; i <= M; i++) { const p = P[i - 1], q = P[i], r = P[Math.min(M, i + 1)], w = Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); S.push(S[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.55 * V.R * Math.min(0.5, Math.abs(Math.atan2(Math.sin(w), Math.cos(w))))); }
    return Array.from({ length: 241 }, (_, k) => { const s = S[M] * k / 240; let i = 1; while (i < M && S[i] < s) i++; return cosine((i - 1 + (s - S[i - 1]) / (S[i] - S[i - 1] || 1)) / M); }); })();
  // ---- a skin: rings along x, each from its edge on the cut round under the body to the other edge ----
  const skin = (d, nOpen, nTail, sides, inner, part, paint, w) => {
    const [e0, e1] = end(d), X = [], h = V.H - d; for (let i = nTail; i > 0; i--) X.push([e0.shut ? mix(e0.x, -h, Math.sin(Math.PI / 2 * i / nTail)) : e0.x, e0.shut]); for (let i = 0; i <= nOpen; i++) X.push([mix(e0.x, e1.x, step[Math.round(i / nOpen * 240)]), false]); for (let i = 1; i <= nTail; i++) X.push([e1.shut ? mix(e1.x, h, Math.sin(Math.PI / 2 * i / nTail)) : e1.x, e1.shut]);
    const at = (x, k, tail) => { const a0 = tail ? 0 : edge(x, 1, d), a1 = tail ? 0 : edge(x, -1, d); return spot(x, mix(a0, TAU - a1, k), d); };
    const rows = X.map(([x, tail], j) => Array.from({ length: sides + 1 }, (_, i) => {
      const k = i / sides, p = at(x, k, tail), e = 2e-3, a = mix(tail ? 0 : edge(x, 1, d), TAU - (tail ? 0 : edge(x, -1, d)), k), x0 = clamp(x - e, -h * 0.99999, h), x1 = clamp(x + e, -h, h * 0.99999);
      let N = norm(cross(sub(spot(x, a + e, d), spot(x, a - e, d)), sub(spot(x1, a, d), spot(x0, a, d)))); if (!(len(N) > 0.5) || Math.abs(x) > h * 0.9985) N = [Math.sign(x), 0, 0]; if (dot(N, sub(p, [x * 0.96, mid(x), 0])) < 0) N = mul(N, -1);
      return put(p, inner ? mul(N, -1) : N, part, paint(p, k, N), w);
    }));
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < sides; i++) { const [a, b, c, e] = [rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]]; if (inner) quad(a, b, c, e); else quad(a, e, c, b); }
  };
  skin(0, L.open, L.tail, L.sides, false, 0, clothe, 0.38);
  // ---- the rim on the cut: closed lines round the opening, each its own depth under the skin ----
  const ring = d => { const [e0, e1] = end(d), P = [], m = L.open; for (let i = 0; i <= m; i++) { const x = mix(e0.x, e1.x, step[Math.round(i / m * 240)]); P.push([x, 0, rad(x, edge(x, 1, d), d) * Math.sin(edge(x, 1, d))]); } for (let i = m - 1; i > 0; i--) { const x = mix(e0.x, e1.x, step[Math.round(i / m * 240)]); P.push([x, 0, -rad(x, -edge(x, -1, d), d) * Math.sin(edge(x, -1, d))]); } return P; };
  const out = p => norm([p[0] / V.H * 0.8, 0, p[2] / V.R]), lines = (d, c, up, part = 1, y = 0) => ring(d).map(p => put([p[0], y, p[2]], norm(add([0, 1, 0], mul(out(p), up))), part, c, 0.5));
  const band = (A, B) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; quad(A[i], A[j], B[j], B[i]); } };
  const MINT = lin('#8fcdbb'), DARK = lin('#6a3216'), HONEY = lin('#f3c988'), HONEY2 = lin('#e9ac58');
  band(lines(0, mix3(COL.sea, MINT, 0.45), 0.9), lines(SKIN, MINT, 0)); band(lines(SKIN, DARK, 0, 1), lines(GAP, DARK, 0, 1)); band(lines(GAP, HONEY, 0, 1), lines(WALL, HONEY2, -0.8, 1));
  // ---- the hollow ----
  skin(WALL, L.inOpen, L.inTail, L.inSides, true, 2, p => amber(p), 0.45);
  // ---- the folds: soft shelves that stand on the hollow's floor. Each grows out of the inner wall, thick at its root, bends, and ends round ----
  const h0 = V.H - WALL, [q0, q1] = end(WALL).map(e => e.x), lo = Math.max(q0, -h0 * 0.95), hi = Math.min(q1, h0 * 0.95), ri = x => rad(clamp(x, -h0 * 0.999, h0 * 0.999), null, WALL);
  const wide = x => { const r = ri(x), m = mid(x); return Math.sqrt(Math.max(1e-6, r * r - m * m)); }, floor = (x, z) => { const r = ri(x); return mid(x) - Math.sqrt(Math.max(0, r * r - z * z)); };
  // (a net of rows, its normals from its own faces, right way round by the crest: it looks up)
  const net = (rows, paint, crest) => {
    const P = [], I = [], w = rows[0].length; for (const r of rows) for (const q of r) P.push(...q); for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < w; i++) { const a = j * w + i; I.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); }
    const m = F.mesh(P, I), k = Math.floor(rows.length / 2) * w + crest, turn = m.nrm[3 * k + 1] < 0, at = Array.from({ length: P.length / 3 }, (_, i) => { const N = [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]; return put(P.slice(3 * i, 3 * i + 3), turn ? mul(N, -1) : N, 4, paint(i % w, Math.floor(i / w)), 0.5); });
    for (let i = 0; i < I.length; i += 3) if (turn) tri(at[I[i]], at[I[i + 2]], at[I[i + 1]]); else tri(at[I[i]], at[I[i + 1]], at[I[i + 2]]);
  };
  const CR = mix3(COL.honey, HONEY, 0.55), shade = (k, p) => { const c = 0.5 + 0.5 * fbm(n, p[0] * 6, p[1] * 6, p[2] * 6, 3); return mix3(mix3(CR, COL.amber, smooth(0, 0.45, k) * (0.8 + 0.2 * c)), COL.rust, 0.75 * smooth(0.4, 1, k)); };
  for (const [f, s, dir, long, bend, y0, y1, fat = 1] of V.folds) {
    const x0 = (lo + hi) / 2 + f * (hi - lo) / 2, L0 = long * V.R, T0 = 0.043 * fat, N0 = 24, path = []; let x = x0, z = s * (wide(x0) + 0.035), a = -s * Math.PI / 2 + s * dir * D2R;
    for (let i = 0; i <= N0; i++) { path.push([x, z, a]); const d = L0 / N0; x += Math.cos(a) * d; z += Math.sin(a) * d; a += s * bend * D2R / N0; if ((z * Math.sin(a) > 0 && Math.abs(z) > wide(x) - 0.085) || (x < lo + 0.06 && Math.cos(a) < 0) || (x > hi - 0.06 && Math.cos(a) > 0)) break; } if (path.length < 6) continue;
    const len0 = (path.length - 1) * L0 / N0, at = u => { const t = clamp(u) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(t)), g = t - i; return [0, 1, 2].map(k => mix(path[i][k], path[i + 1][k], g)); };
    const E = L.nu > 4 ? [0.10, 0.045, 0.014, 0] : [0.05, 0], U = []; for (let i = 0; i <= L.nu; i++) U.push((i / L.nu) ** 1.15 * (1 - E[0] / len0)); for (const e of E.slice(1)) U.push(1 - e / len0);
    const across = L.nu > 4 ? [[-1.9, 1, 0], [-1.05, 0.62, 0], [-0.98, 0.2, 0.55], [-0.62, 0, 0.16], [0, 0, 0], [0.62, 0, 0.16], [0.98, 0.2, 0.55], [1.05, 0.62, 0], [1.9, 1, 0]] : [[-1.5, 1, 0], [-0.8, 0, 0.35], [0, 0, 0], [0.8, 0, 0.35], [1.5, 1, 0]], deep = [];
    const rows = U.map(u => {
      const [px, pz, pa] = at(u), e = (1 - u) * len0, b = 1 - clamp(e / 0.10), c = 1 - clamp(e / (1.5 * T0)), thick = T0 * (1 + 0.95 * Math.exp(-((u * len0 / 0.055) ** 2)) + 0.16 * Math.sin(9 * u + 7 * f)) * Math.sqrt(Math.max(0.0001, 1 - c * c)), topY = -V.R * mix(y0, y1, smooth(0, 1, u)) * smooth(-0.02, 0.10, u * len0) - 0.004 - 0.09 * (1 - Math.sqrt(Math.max(0, 1 - b * b))), Q = [-Math.sin(pa), Math.cos(pa)];
      return across.map(([o, w, r]) => { const X = clamp(px + Q[0] * o * thick, -h0 * 0.99, h0 * 0.99), Z = pz + Q[1] * o * thick, fl = Math.min(floor(X, clamp(Z, -ri(X) * 0.98, ri(X) * 0.98)), topY - 0.02), y = mix(topY - r * T0, fl, w); deep.push(clamp((topY - y) / (0.8 * V.R))); const in0 = Math.sqrt(Math.max(0, ri(X) ** 2 - (y - mid(X)) ** 2)) + 0.012; return [X, y, clamp(Z, -in0, in0)]; });
    });
    net(rows, (i, j) => shade(deep[j * across.length + i], rows[j][i]), across.length >> 1);
  }
  // ---- stubs: folds seen end on, round knobs on the floor; and a few dark grains lying in it, for the size of things ----
  const knob = (c, r, up, col, nr, ns) => net(Array.from({ length: nr + 1 }, (_, j) => Array.from({ length: ns + 1 }, (_, i) => { const w = Math.PI * 0.62 * j / nr, a = -TAU * i / ns; return [c[0] + r * Math.sin(w) * Math.cos(a), c[1] + up * Math.cos(w), c[2] + r * Math.sin(w) * Math.sin(a)]; })), (i, j) => col(j / nr), 0);
  if (L.nu > 2) for (const [f, zf, k] of V.studs) { const x = (lo + hi) / 2 + f * (hi - lo) / 2, z = zf * wide(x), r = 0.055 * k; knob([x, floor(x, z) + 0.10 * k, z], r, 0.11 * k, t => mix3(mix3(CR, COL.amber, smooth(0, 0.5, t)), COL.rust, 0.7 * smooth(0.45, 1, t)), L.nu > 4 ? 5 : 3, L.nu > 4 ? 9 : 6); }
  for (let k = 0; k < L.grains; k++) { const x = (lo + hi) / 2 + (hi - lo) * 0.42 * Math.sin(2.4 * k + v * 1.3), z = wide(x) * 0.62 * Math.sin(1.9 * k + 2 * v), q = 0.017 + 0.007 * Math.sin(3 * k + v); knob([x, floor(x, z) + 0.7 * q, z], q, q, () => lin('#5d3a35'), 3, 6); }
  return finish(F, { pos, nrm, kind, col, wet, idx }, V);
}
function finish(F, { pos, nrm, kind, col, wet, idx }, V) {
  const m = F.mesh(pos, idx, { nrm }); F.paint(m, (p, N, i) => ({ col: col[i], rough: [0.50, 0.42, 0.48, 0.5, 0.42, 0.42, 0.45][kind[i]], wet: wet[i], part: kind[i], grain: 6, strength: [0.6, 0, 0.5, 0, 0.4, 0, 0][kind[i]] }));
  F.light(m, { reach: 0.42, rays: 64, thick: 0, bounce: 0.35 });
  for (let i = 0; i < kind.length; i++) { const k = kind[i]; if (k === 1 || k === 3 || k === 5) m.ao[i] = 1; else if (k === 0) m.ao[i] *= 0.62 + 0.38 * smooth(-0.9, 0.2, nrm[3 * i + 1]); else m.ao[i] = 0.10 + 0.95 * m.ao[i]; m.thick[i] = 0.1; }
  // (a corner's place in the picture is its own number: the story's table goes by it)
  m.uv = new Float32Array(2 * kind.length); for (let i = 0; i < kind.length; i++) m.uv[2 * i] = i / 65535;
  m.patched = true; return m;
}
