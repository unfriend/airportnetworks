// The opened mitochondria of "Inside one cell" (S7): a body cut level at y 0, seen from above, so its wall, the dark line in
// it and the folds in its hollow are the thing itself and not paint. One unit a thousandth of a millimetre, the body's middle
// line `sink` of its radius under the cut. The look is the kit's proof (tools/forms/proofs/mitochondrion.mjs): sea green
// outside, two walls with a dark gap, folds the colour of honey that stop short over an amber floor.
// VARIANTS bodies share one net of triangles a level (LEVELS), so the story draws them all as one crowd: which of them a copy
// is it reads from a table by the vertex's number (sets/cell.js, OPEN_MOVE). What a body has less of lies folded to a point.
// The coarsest level has a flat face; its picture is taken of the finest one from above (atlas).
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, len, mix, mix3, smooth, clamp, bell, lin, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { COL, prof, outside } from './cell-loaf.mjs';

export const SKIN = 0.022, GAP = 0.042, WALL = 0.075;             // depths under the outer skin: the outer wall, the dark gap, the inner wall
export const NF = 7;                                              // folds a body, at most
// half length, radius, how far the middle line lies under the cut (of the radius), how it leans and sags along x, its folds
// [x of the half length, side, reach of the width, lean towards +x at the free edge, bow, how deep its top edge lies]: four to seven, uneven, a
// pair that all but meets, some that end under the cut
export const VARIANTS = [
  { H: 0.92, R: 0.41, sink: 0.26, tilt: 5, sag: 0.05, folds: [[-0.74, 1, 0.52, 0.06, 0], [-0.46, -1, 0.80, 0.08, -0.06], [-0.22, 1, 0.62, -0.07, 0.05, 0.10], [0.10, -1, 0.70, -0.05, 0.08], [0.24, 1, 0.50, 0.10, 0], [0.52, 1, 0.82, -0.04, 0.05], [0.80, -1, 0.50, -0.06, 0]] },
  { H: 1.30, R: 0.37, sink: 0.22, tilt: -4, sag: 0.09, folds: [[-0.82, -1, 0.55, 0.06, 0], [-0.60, 1, 0.80, 0.10, -0.05], [-0.30, -1, 0.66, -0.09, 0.05], [-0.10, 1, 0.58, 0.06, 0.05, 0.12], [0.22, 1, 0.84, 0.09, -0.08], [0.50, -1, 0.72, -0.10, 0], [0.78, 1, 0.55, -0.05, 0.03]] },
  { H: 0.66, R: 0.38, sink: 0.30, tilt: 9, sag: 0.02, folds: [[-0.60, 1, 0.55, 0.05, 0], [-0.22, -1, 0.80, 0.09, -0.04], [0.16, 1, 0.70, -0.08, 0.05], [0.56, -1, 0.60, -0.05, 0.02]] },
  { H: 1.02, R: 0.42, sink: 0.42, tilt: 17, sag: -0.05, folds: [[-0.62, 1, 0.60, 0.07, 0], [-0.36, -1, 0.72, 0.06, 0.06], [-0.08, 1, 0.84, 0.09, -0.06], [0.24, -1, 0.56, -0.09, 0, 0.14], [0.36, 1, 0.70, 0.06, 0.04], [0.66, -1, 0.66, -0.07, 0]] },
  { H: 1.18, R: 0.36, sink: 0.18, tilt: 7, sag: 0.11, folds: [[-0.78, 1, 0.60, 0.05, 0.02], [-0.54, 1, 0.76, -0.07, 0.04], [-0.24, -1, 0.82, 0.08, -0.04], [0.06, 1, 0.55, 0.08, 0, 0.10], [0.30, -1, 0.70, 0.06, 0.05], [0.44, 1, 0.46, -0.03, 0], [0.74, -1, 0.62, -0.09, 0.03]] },
  { H: 0.80, R: 0.40, sink: 0.12, tilt: -9, sag: 0.0, folds: [[-0.66, -1, 0.62, 0.08, 0], [-0.30, 1, 0.80, 0.06, 0.05], [0.02, -1, 0.56, 0.10, 0, 0.12], [0.22, 1, 0.66, 0.10, -0.05], [0.62, -1, 0.74, -0.08, 0.04]] },
  { H: 0.96, R: 0.43, sink: 0.50, tilt: -15, sag: 0.04, folds: [[-0.60, -1, 0.70, 0.05, 0.04], [-0.26, 1, 0.58, 0.08, 0, 0.10], [-0.02, -1, 0.82, -0.08, 0.06], [0.30, 1, 0.76, 0.09, -0.05], [0.62, -1, 0.56, -0.06, 0]] },
  { H: 0.72, R: 0.36, sink: 0.20, tilt: 3, sag: -0.03, folds: [[-0.68, 1, 0.50, 0.04, 0], [-0.32, 1, 0.78, 0.09, -0.05], [0.02, -1, 0.72, -0.07, 0.05], [0.40, 1, 0.60, 0.07, 0.03], [0.70, -1, 0.52, -0.05, 0]] },
];
// rows of the opening, rows of a covered end, sides round the shell, the hollow's; a fold: along, down, round its free edge; grains
export const LEVELS = [
  { open: 20, tail: 3, sides: 11, inOpen: 11, inTail: 1, inSides: 8, nu: 5, nv: 2, cap: 4, grains: 5 },
  { open: 12, tail: 1, sides: 8, inOpen: 6, inTail: 1, inSides: 6, nu: 3, nv: 1, cap: 2, grains: 0 },
  { open: 8, tail: 1, sides: 4, flat: true },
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
  // ---- a skin: rings along x, each from its edge on the cut round under the body to the other edge ----
  const skin = (d, nOpen, nTail, sides, inner, part, paint, w) => {
    const [e0, e1] = end(d), X = [], h = V.H - d; for (let i = nTail; i > 0; i--) X.push([e0.shut ? mix(e0.x, -h, Math.sin(Math.PI / 2 * i / nTail)) : e0.x, e0.shut]); for (let i = 0; i <= nOpen; i++) X.push([mix(e0.x, e1.x, cosine(i / nOpen)), false]); for (let i = 1; i <= nTail; i++) X.push([e1.shut ? mix(e1.x, h, Math.sin(Math.PI / 2 * i / nTail)) : e1.x, e1.shut]);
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
  const ring = d => { const [e0, e1] = end(d), P = [], m = L.open; for (let i = 0; i <= m; i++) { const x = mix(e0.x, e1.x, cosine(i / m)); P.push([x, 0, rad(x, edge(x, 1, d), d) * Math.sin(edge(x, 1, d))]); } for (let i = m - 1; i > 0; i--) { const x = mix(e0.x, e1.x, cosine(i / m)); P.push([x, 0, -rad(x, -edge(x, -1, d), d) * Math.sin(edge(x, -1, d))]); } return P; };
  const out = p => norm([p[0] / V.H * 0.8, 0, p[2] / V.R]), lines = (d, c, up, part = 1, y = 0) => ring(d).map(p => put([p[0], y, p[2]], norm(add([0, 1, 0], mul(out(p), up))), part, c, 0.5));
  const band = (A, B) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; quad(A[i], A[j], B[j], B[i]); } };
  const MINT = lin('#8fcdbb'), DARK = lin('#6a3216'), HONEY = lin('#f3c988'), HONEY2 = lin('#e9ac58');
  if (L.flat) {
    const A = lines(0, MINT, 0, 3), c = put([(end(0)[0].x + end(0)[1].x) / 2, 0, 0], [0, 1, 0], 3, MINT); for (let i = 0; i < A.length; i++) tri(c, A[i], A[(i + 1) % A.length]);
    return finish(F, { pos, nrm, kind, col, wet, idx }, V);
  }
  band(lines(0, mix3(COL.sea, MINT, 0.45), 0.9), lines(SKIN, MINT, 0)); band(lines(SKIN, DARK, 0, 1), lines(GAP, DARK, 0, 1)); band(lines(GAP, HONEY, 0, 1), lines(WALL, HONEY2, -0.8, 1));
  // ---- the hollow ----
  skin(WALL, L.inOpen, L.inTail, L.inSides, true, 2, p => amber(p), 0.45);
  // ---- the folds: plates that stand on the hollow's floor and reach in from one side, their free edge round ----
  const h0 = V.H - WALL, [q0, q1] = end(WALL).map(e => e.x), lo = Math.max(q0, -h0 * 0.93) + 0.05, hi = Math.min(q1, h0 * 0.93) - 0.05;
  for (let f = 0; f < NF; f++) {
    const G = V.folds[f], g = G || [0, 1, 0.5, 0, 0], [fx, s, reach, lean, bow, low = 0] = g, x0 = (lo + hi) / 2 + fx * (hi - lo) / 2, T = G ? 0.046 + 0.008 * n(f, 1.7, 0) : 0, live = !!G;
    const xAt = (u, w) => x0 + lean * u + bow * u * u * 1.4 + 0.020 * Math.sin(3.1 * u + 2.3 * f + v) * u + 0.05 * Math.sin(1.7 * f + v) * w * (0.4 + 0.6 * u), dip = u => low * smooth(0.15, 1, u) + (u > 0.999 ? 0 : 0);
    const place = (u, w) => {   // u: from the wall to the free edge; w: down
      const x = clamp(xAt(u, w), lo, hi), r = rad(x, null, WALL) + 0.006, m = mid(x); if (r < Math.abs(m) + 0.02) { const z = s * Math.max(0.02, Math.sqrt(Math.max(0, r * r - m * m))); return [x, Math.max(-dip(u) * V.R, m - r) - w * 0.02, z * (1 - u)]; }
      const top = Math.sqrt(r * r - m * m), ze = top * (1 - 2 * reach), zt = mix(top, ze, u), y0 = -dip(u) * V.R, yb = Math.min(m - Math.sqrt(Math.max(0, r * r - zt * zt)), y0 - 0.01), a0 = Math.acos(clamp(-m / r, -1, 1)), a1 = Math.PI - a0, a = mix(a0, a1, w), wy = m + r * Math.cos(a), wz = r * Math.sin(a), k = (1 - u) ** 2, slant = 0.10 * w * (1 - w) * 4 * u;
      return [x, mix(y0, yb, w) + k * (wy - mix(0, 2 * m, w)), s * (zt + k * (wz - top) + slant * top)];
    };
    const half = (u, w) => T / 2 * (1 + 0.9 * bell(u / 0.10) + 0.55 * bell((1 - u) / 0.16)) * (1 + 0.25 * bell((1 - w) / 0.25));
    const normalAt = (u, w) => { const e = 0.02, a = sub(place(Math.min(1, u + e), w), place(Math.max(0, u - e), w)), b = sub(place(u, Math.min(1, w + e)), place(u, Math.max(0, w - e))); let N = norm(cross(a, b)); if (N[0] < 0) N = mul(N, -1); return len(N) > 0.5 ? N : [1, 0, 0]; };
    const paint = (p, w, u) => { const c = 0.5 + 0.5 * fbm(n, p[0] * 6, p[1] * 6 + f, p[2] * 6, 3); return mix3(mix3(COL.amber, COL.honey, smooth(1, 0.1, w) * (0.75 + 0.25 * c)), COL.rust, 0.5 * smooth(0.45, 1, w)); };
    const Z = [0, 0, 0], X = put, face = sg => Array.from({ length: L.nv + 1 }, (_, j) => Array.from({ length: L.nu + 1 }, (_, i) => { const u = 1 - (1 - i / L.nu) ** 1.15, w = j / L.nv, p = place(u, w), N = normalAt(u, w), q = mad(p, N, sg * half(u, w)); if (!j) q[1] = p[1]; return live ? X(q, mul(N, sg), 4, paint(q, w, u), 0.5) : X(Z, [0, 1, 0], 4, COL.amber); }));
    // (a fold from the other side: its two faces change places, so that the triangles are the same in every body)
    const P = face(s), M = face(-s), flip = true;
    for (let j = 0; j < L.nv; j++) for (let i = 0; i < L.nu; i++) { const a = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], b = [M[j][i], M[j + 1][i], M[j + 1][i + 1], M[j][i + 1]]; if (flip) { quad(...a.slice().reverse()); quad(...b.slice().reverse()); } else { quad(...a); quad(...b); } }
    // the free edge, round
    const lip = Array.from({ length: L.nv + 1 }, (_, j) => Array.from({ length: L.cap + 1 }, (_, i) => { const w = j / L.nv, p = place(1, w), N = normalAt(1, w), a = Math.PI * i / L.cap, r = half(1, w), t = [0, 0, -s], d = add(mul(N, s * Math.cos(a)), mul(t, Math.sin(a))), q = mad(p, d, r); q[1] = j ? q[1] : p[1]; return live ? X(q, d, 4, mix3(paint(q, w, 1), COL.honey, 0.4), 0.55) : X(Z, [0, 1, 0], 4, COL.amber); }));
    for (let j = 0; j < L.nv; j++) for (let i = 0; i < L.cap; i++) { const a = [lip[j][i], lip[j][i + 1], lip[j + 1][i + 1], lip[j + 1][i]]; quad(...(flip ? a.reverse() : a)); }
    // its face on the cut: honey round a dark slot (a fold that ends under the cut is honey all over)
    const O = [], I = [], cutHere = !low, c1 = cutHere ? HONEY : mix3(COL.honey, HONEY, 0.5), c2 = cutHere ? DARK : mix3(COL.honey, HONEY, 0.8), rim = (p, d, r, k) => { const q = mad(p, d, r * k); q[1] = p[1] + (cutHere ? 0.0015 : (1 - k) * r * 0.8); return q; };
    const walk = []; for (let i = 0; i <= L.nu; i++) { const u = 1 - (1 - i / L.nu) ** 1.15; walk.push([place(u, 0), mul(normalAt(u, 0), s), half(u, 0)]); } { const p = place(1, 0), N = normalAt(1, 0); for (let i = 1; i < L.cap; i++) { const a = Math.PI * i / L.cap; walk.push([p, add(mul(N, s * Math.cos(a)), mul([0, 0, -s], Math.sin(a))), half(1, 0)]); } } for (let i = L.nu; i >= 0; i--) { const u = 1 - (1 - i / L.nu) ** 1.15; walk.push([place(u, 0), mul(normalAt(u, 0), -s), half(u, 0)]); }
    for (const [p, d, r] of walk) { const D = norm([d[0], 0, d[2]]); O.push(live ? X(rim(p, D, r, 1), norm([D[0] * 0.8, 1, D[2] * 0.8]), 5, c1, 0.5) : X(Z, [0, 1, 0], 5, c1)); I.push(live ? [X(rim(p, D, r, 0.42), [0, 1, 0], 5, c1, 0.5), X(rim(p, D, r, 0.36), [0, 1, 0], 5, c2, 0.4)] : [X(Z, [0, 1, 0], 5, c1), X(Z, [0, 1, 0], 5, c2)]); }
    const up = (a, b, c, d) => (flip ? quad(a, b, c, d) : quad(d, c, b, a)); for (let i = 0; i + 1 < O.length; i++) up(O[i], O[i + 1], I[i + 1][0], I[i][0]);
    for (let i = 0, j = I.length - 1; i < j - 1; i++, j--) up(I[i][1], I[i + 1][1], I[j - 1][1], I[j][1]);
  }
  // ---- a few dark grains lying in it, for the size of things ----
  for (let k = 0; k < L.grains; k++) {
    const x = V.H * (0.55 * Math.sin(2.4 * k + v * 1.3)), m = mid(x), r = rad(x, null, WALL), z = r * 0.45 * Math.sin(1.9 * k + 2 * v), y = m - Math.sqrt(Math.max(0, r * r - z * z)) + 0.02, q = 0.024 + 0.008 * Math.sin(3 * k + v), c = lin('#5d3a52');
    const O = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1], [0, 1, 0], [0, -1, 0]].map(d => put(mad([x, y, z], d, q), d, 6, c, 0.4)); for (let i = 0; i < 4; i++) { tri(O[i], O[4], O[(i + 1) % 4]); tri(O[(i + 1) % 4], O[5], O[i]); }
  }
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

// ---- pictures from above: a z buffer over triangles, each corner's colour by the light it gets. put(x, z, y, colour) a dot ----
export function above(W, H, box) {
  const C = new Float32Array(3 * W * H), Y = new Float32Array(W * H).fill(-1e9), sx = W / (box[2] - box[0]), sz = H / (box[3] - box[1]);
  return { W, H, C, Y, mesh(m, at = p => p, tone = (i, c) => c) {
    const n = m.pos.length / 3, P = [], K = []; for (let i = 0; i < n; i++) { P.push(at([m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]])); const a = m.ao[i], g = 0.22 + 0.78 * a, s = 0.66 + 0.34 * clamp(m.nrm[3 * i + 1]); K.push(tone(i, [0, 1, 2].map(c => m.col[3 * i + c] * g * s))); }
    for (let f = 0; f < m.idx.length; f += 3) {
      const [a, b, c] = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], x = [a, b, c].map(i => (P[i][0] - box[0]) * sx - 0.5), z = [a, b, c].map(i => (P[i][2] - box[1]) * sz - 0.5), D = (x[1] - x[0]) * (z[2] - z[0]) - (x[2] - x[0]) * (z[1] - z[0]); if (Math.abs(D) < 1e-9) continue;
      for (let j = Math.max(0, Math.ceil(Math.min(...z))); j <= Math.min(H - 1, Math.max(...z)); j++) for (let i = Math.max(0, Math.ceil(Math.min(...x))); i <= Math.min(W - 1, Math.max(...x)); i++) {
        const u = ((x[1] - i) * (z[2] - j) - (x[2] - i) * (z[1] - j)) / D, v = ((x[2] - i) * (z[0] - j) - (x[0] - i) * (z[2] - j)) / D, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
        const y = u * P[a][1] + v * P[b][1] + w * P[c][1], o = j * W + i; if (y <= Y[o]) continue; Y[o] = y; for (let k = 0; k < 3; k++) C[3 * o + k] = u * K[a][k] + v * K[b][k] + w * K[c][k];
      }
    }
  } };
}
// the far level's faces: every body from above, twice as fine and evened out, what lies past its edge filled with the edge's colour
export function atlas(F) {
  const { cols, rows, w, h, x, z } = PIC, S = 3, out = new Float32Array(3 * cols * w * rows * h);
  VARIANTS.forEach((_, v) => {
    const A = above(w * S, h * S, [-x, -z, x, z]); A.mesh(open(F, v, LEVELS[0]), p => p);
    const a = new Float32Array(4 * w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let n = 0; for (let q = 0; q < S; q++) for (let r = 0; r < S; r++) { const o = (j * S + q) * w * S + i * S + r; if (A.Y[o] < -1e8) continue; n++; for (let k = 0; k < 3; k++) a[4 * (j * w + i) + k] += A.C[3 * o + k]; } const o = 4 * (j * w + i); if (n) for (let k = 0; k < 3; k++) a[o + k] /= n; a[o + 3] = n ? 1 : 0; }
    for (let pass = 0; pass < 14; pass++) { const b = a.slice(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = 4 * (j * w + i); if (b[o + 3]) continue; let n = 0; const s = [0, 0, 0]; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + p, J = j + q; if (I < 0 || J < 0 || I >= w || J >= h) continue; const e = 4 * (J * w + I); if (b[e + 3]) { n++; for (let k = 0; k < 3; k++) s[k] += b[e + k]; } } if (n) { for (let k = 0; k < 3; k++) a[o + k] = s[k] / n; a[o + 3] = 1; } } }
    const cx = (v % cols) * w, cy = Math.floor(v / cols) * h; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = 4 * (j * w + i), t = 3 * ((cy + j) * cols * w + cx + i), e = a[o + 3] ? a.subarray(o, o + 3) : COL.sea; for (let k = 0; k < 3; k++) out[t + k] = e[k]; }
  });
  return out;
}
