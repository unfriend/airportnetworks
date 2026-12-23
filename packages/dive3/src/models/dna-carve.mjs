// The DNA of "All the way in 3", second part: the double helix as it is carved, everywhere the same. Two ribbons, their
// middles 0.9 nm from the axis and 0.66 nm broad, stand as far apart as in B-DNA (narrow groove 0.53 nm clear, wide groove 1.16:
// PDB 1BNA has 0.57 and 1.17); a letter is a slab 0.29 nm thick on a rise of 0.34, long (A, G) or short (T, C), its
// partner meets it past the middle, and the two are turned against each other like a propeller by 16 degrees.
// One frame a letter: x to the wide groove, y from the second strand to the first, z along the gene.
import { TAU, D2R, add, sub, mul, mad, dot, cross, len, norm, mix, mix3, clamp, smooth, lin } from '../../../../tools/forms/math.mjs';
import { RISE, W, letter, PAIR } from './dna-way.mjs';

export const CREAM = lin('#e6d2a6'), TAN = lin('#cbb186');   // the ribbons; what lies between them where it is too small to have letters
export const LETTER = { A: '#2f8571', T: '#b34459', G: '#c07f2c', C: '#465cb0' };   // (the story's four, as dark enamel)
export const OUT = 0.9, HALF = 0.33, DEEP = 0.165, SIDE = 108.7 * D2R;   // the ribbons: how far out, half their breadth, half their thickness, how far round from the wide groove
const TILT = 8 * D2R, THICK = 0.145;

// at(s) -> { p, T, N, B, w }: the axis at letter s, the way on, two directions across, and how far round the wide groove looks.
// A place in the frame of letter s:
const put = (f, x, y, z) => { const c = Math.cos(f.w), s = Math.sin(f.w), a = x * c - y * s, b = x * s + y * c; return [0, 1, 2].map(k => f.p[k] + f.N[k] * a + f.B[k] * b + f.T[k] * z); };
const way = (f, x, y, z) => { const c = Math.cos(f.w), s = Math.sin(f.w), a = x * c - y * s, b = x * s + y * c; return [0, 1, 2].map(k => f.N[k] * a + f.B[k] * b + f.T[k] * z); };
export const straight = (w0 = 0) => s => ({ p: [0, 0, s * RISE], T: [0, 0, 1], N: [1, 0, 0], B: [0, 1, 0], w: w0 + W * s });

// ---- a ribbon: strand i from letter s0 to s1. rows: the letters where its rings stand; sides round it. Its section is a soft
// oblong: the broad outside a little rounded, so that one long light lies along it
const SEC = w => { const c = Math.cos(w), s = Math.sin(w), e = 0.86; return [Math.sign(c) * Math.abs(c) ** e, Math.sign(s) * Math.abs(s) ** e]; };
export function ribbon(F, at, i, rows, sides, o = {}) {
  const sg = i ? -1 : 1, mid = s => { const f = at(s); return put(f, OUT * Math.cos(SIDE), sg * OUT * Math.sin(SIDE), 0); }, S = rows, a = S[0], b = S[S.length - 1], half = o.half || HALF, deep = o.deep || DEEP;
  const A = Array.from({ length: sides }, (_, k) => (k + (o.turn || 0)) / sides * TAU);
  const m = F.loft({ rows: S.map(s => (s - a) / (b - a)), sides: A, at: (t, w) => {
    const s = a + (b - a) * t, f = at(s), p = mid(s), d = norm(sub(mid(s + 0.06), mid(s - 0.06))), out0 = sub(p, f.p), out = norm(mad(out0, d, -dot(out0, d))), c = cross(d, out), [u, v] = SEC(w);
    const end = o.shut ? Math.sqrt(clamp(Math.min(s - a, b - s) / o.shut)) : o.tuck && Math.min(s - a, b - s) < 1e-6 ? 1 - o.tuck : 1;   // (tuck: its last ring a little thinner, so that it dips under the next piece's)
    return mad(mad(p, c, half * u * end), out, deep * v * end * (1 - 0.06 * u * u));   // (its two edges a little lower than its middle)
  }, ...(o.caps === false ? { caps: [0, 0] } : {}) });
  return F.paint(m, () => ({ col: CREAM, rough: 0.42, wet: 1, part: 0, grain: 7, strength: 0 }));
}
// ---- a letter's slab. The outline in its plane, from the partner outwards, as on the first strand, with the neck that runs into the
// ribbon's inside (the sugar's place); the narrow groove at x < 0
const LONG = [[-0.27, -0.075], [0.02, -0.095], [0.27, -0.06], [0.31, 0.10], [0.25, 0.27], [0.21, 0.42], [0.10, 0.53], [-0.04, 0.575], [-0.17, 0.80], [-0.37, 0.76], [-0.335, 0.5], [-0.325, 0.18]];
const SHORT = [[-0.28, 0.125], [0.0, 0.11], [0.26, 0.14], [0.315, 0.27], [0.25, 0.43], [0.11, 0.525], [-0.04, 0.575], [-0.17, 0.80], [-0.37, 0.76], [-0.335, 0.5], [-0.325, 0.29]];
const BLOCK = { long: [[-0.29, -0.085], [0.28, -0.085], [0.12, 0.62], [-0.37, 0.78]], short: [[-0.29, 0.12], [0.29, 0.12], [0.12, 0.62], [-0.37, 0.78]] };
// as: the next coarser level: the same corners, each where it lies on that one's outline (what a finer letter grows out of)
const outline = (big, lv) => (lv === 0 ? (big ? LONG : SHORT) : lv === 1 ? (big ? LONG : SHORT).filter((_, k) => (big ? [0, 2, 4, 6, 8, 9] : [0, 2, 4, 5, 7, 8]).includes(k)) : big ? BLOCK.long : BLOCK.short);
const outward = P => { const n = P.length, sg = Math.sign(P.reduce((s, p, k) => { const q = P[(k + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)); return P.map((p, k) => { const a = P[(k + n - 1) % n], b = P[(k + 1) % n], t = norm([b[0] - a[0], b[1] - a[1], 0]); return [sg * t[1], -sg * t[0]]; }); };
const onLine = (P, o, p) => { let best = null, d = 1e9; for (let k = 0; k < P.length; k++) { const e = (k + 1) % P.length, a = P[k], b = P[e], v = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / (v[0] * v[0] + v[1] * v[1])), q = [a[0] + v[0] * t, a[1] + v[1] * t], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < d) { d = l; const m = norm([mix(o[k][0], o[e][0], t), mix(o[k][1], o[e][1], t), 0]); best = [q, [m[0], m[1]]]; } } return best; };
export function slab(F, f, i, L, lv, as) {
  const big = L === 'A' || L === 'G', own = outline(big, lv), coarse = as ? outline(big, as) : null, lie = as ? own.map(p => onLine(coarse, outward(coarse), p)) : null, P0 = as ? lie.map(q => q[0]) : own, n = P0.length, h = THICK, bev = 0.05;
  const mid = P0.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), out = as ? lie.map(q => q[1]) : outward(P0);
  // (tipped about its own length: the propeller. The second strand is the first turned about x by half a turn)
  const c = Math.cos(TILT), s = Math.sin(TILT), W3 = (x, y, z) => { const X = x * c + z * s, Z = -x * s + z * c; return i ? [X, -y, -Z] : [X, y, Z]; };
  const pos = [], nrm = [], idx = [], P = (q, z, d) => { pos.push(...put(f, ...W3(q[0], q[1], z))); nrm.push(...norm(way(f, ...W3(...d)))); return pos.length / 3 - 1; }, flip = i ? 1 : -1;
  const ring = (inn, z, up) => P0.map((p, k) => P([p[0] - out[k][0] * inn, p[1] - out[k][1] * inn], z, [out[k][0] * (1 - Math.abs(up)), out[k][1] * (1 - Math.abs(up)), up]));
  const band = (A, B) => { for (let k = 0; k < n; k++) { const e = (k + 1) % n; tri(A[k], A[e], B[e]); tri(A[k], B[e], B[k]); } };
  const tri = (a, b, d) => { const at = q => [pos[3 * q], pos[3 * q + 1], pos[3 * q + 2]], N = q => [nrm[3 * q], nrm[3 * q + 1], nrm[3 * q + 2]], g = cross(sub(at(b), at(a)), sub(at(d), at(a))); idx.push(...(dot(g, add(add(N(a), N(b)), N(d))) < 0 ? [a, d, b] : [a, b, d])); }; void flip;
  const S = lv === 0 ? [[bev, h, 1], [0, h - bev, 0], [0, bev - h, 0], [bev, -h, -1]] : lv === 1 ? [[0.02, h, 0.42], [0, -h, -0.42]] : [[0, h, 0.35], [0, -h, -0.35]];
  const flat = as ? S.map(([inn, z, u]) => [inn, z, Math.abs(u) === 1 ? u : (as === 1 ? 0.42 : 0.35) * z / h]) : S, R = flat.map(q => ring(...q)); for (let k = 1; k < R.length; k++) band(R[k - 1], R[k]);
  for (const [r, z, u, inn] of [[R[0], h, 1, S[0][0]], [R[R.length - 1], -h, -1, S[S.length - 1][0]]]) { const Q = lv === 0 ? r : ring(inn, z, u); if (lv === 0) { const m = P(mid, z, [0, 0, u]); for (let k = 0; k < n; k++) tri(m, Q[k], Q[(k + 1) % n]); } else for (let k = 1; k < n - 1; k++) tri(Q[0], Q[k], Q[k + 1]); }
  const col = lin(LETTER[L]), m = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) });
  return F.paint(m, () => ({ col, rough: 0.34, wet: 1, part: 2, grain: 7, strength: 0 }));
}
// ---- where the letters are too small to tell apart, what stands between the ribbons is one round body, a little darker than they are
export const inner = (F, at, rows, sides) => { const a = rows[0], b = rows[rows.length - 1]; return F.paint(F.loft({ rows: rows.map(s => (s - a) / (b - a)), sides, at: (t, w) => { const f = at(a + (b - a) * t); return mad(mad(f.p, f.N, 0.74 * Math.cos(w)), f.B, 0.74 * Math.sin(w)); }, caps: [0, 0] }), () => ({ col: TAN, rough: 0.8, wet: 0, part: 1, grain: 7, strength: 0 })); };
// the letter's two, whole. seq(s): what stands there on the first strand
export function letters(F, at, list, lv, seq = letter) {
  const o = []; for (const s of list) { const f = at(s), L = seq(s); for (let i = 0; i < 2; i++) o.push(slab(F, f, i, i ? PAIR[L] : L, lv)); } return o;
}
// what the carved thread grows out of: the round cord it is further off. How far from the axis a point starts that ends l from it (kind 0 a ribbon's, else a letter's)
export const cordR = (kind, l) => (kind === 0 ? 1 + 0.35 * (l - OUT) : Math.min(0.84, l));
export const rowsOf = (s0, s1, per) => { const n = Math.max(1, Math.round((s1 - s0) * per)); return Array.from({ length: n + 1 }, (_, k) => s0 + (s1 - s0) * k / n); };
void mul; void len; void mix3; void smooth;
