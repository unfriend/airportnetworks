// The DNA of "All the way in 3", second part: the double helix as it is carved, everywhere the same. Two strands, their middles 0.9 nm from the axis,
// stand as far apart as in B-DNA (narrow groove, wide groove: PDB 1BNA). A strand is a round matt cord where it is small and grows into a
// flat ribbon as you come near; it runs evenly, without a swelling. A letter is a flat plate as large as its base's rings (a purine's two, A and G; a
// pyrimidine's one, T and C), in the plane its atoms lie in, tipped against its partner's like a propeller, joined to its ribbon by a neck; the two of a pair meet past
// the middle. Its outline is worked out from those atoms, so it lies within them when they come out of it (dna-atoms.mjs).
// One frame a letter: x to the wide groove, y from the second strand to the first, z along the gene.
import { TAU, D2R, add, sub, mul, mad, dot, cross, norm, mix, mix3, clamp, smooth, lin, smin } from '../../../../tools/forms/math.mjs';
import { RISE, W, letter, PAIR } from './dna-way.mjs';
import { SHAPES } from './dna-shapes.mjs';

export const CREAM = lin('#dcc79c'), NECK = lin('#c3a272'), TAN = lin('#a07c66');   // the strands, and what lies in their shade; what lies between them where it is too small to have letters
export const LETTER = { A: '#74a898', T: '#c98a92', G: '#d8b077', C: '#8f9cc8' };   // (the story's four, muted, as unglazed clay)
export const OUT = 0.9, SIDE = 108.7 * D2R;   // the strands' middles: how far out, how far round from the wide groove
export const HALF = 0.34, DEEP = 0.235, FLAT = [0.29, 0.125], ROUND = 2.6;   // half their breadth and thickness far off; the same near you (a ribbon); how square their section is

// at(s) -> { p, T, N, B, w }: the axis at letter s, the way on, two directions across, and how far round the wide groove looks.
// A place in the frame of letter s:
const put = (f, x, y, z) => { const c = Math.cos(f.w), s = Math.sin(f.w), a = x * c - y * s, b = x * s + y * c; return [0, 1, 2].map(k => f.p[k] + f.N[k] * a + f.B[k] * b + f.T[k] * z); };
const way = (f, x, y, z) => { const c = Math.cos(f.w), s = Math.sin(f.w), a = x * c - y * s, b = x * s + y * c; return [0, 1, 2].map(k => f.N[k] * a + f.B[k] * b + f.T[k] * z); };
export const straight = (w0 = 0) => s => ({ p: [0, 0, s * RISE], T: [0, 0, 1], N: [1, 0, 0], B: [0, 1, 0], w: w0 + W * s });

// ---- a strand: i, from letter s0 to s1. rows: the letters where its rings stand; sides round it. o.half, o.deep: its section
const SEC = (w, half, deep) => { const u = Math.cos(w), v = Math.sin(w), e = 2 / ROUND; return [half * Math.sign(u) * Math.abs(u) ** e, deep * Math.sign(v) * Math.abs(v) ** e]; };
const secN = (a, b, half, deep) => { const n = [Math.sign(a) * Math.abs(a / half) ** (ROUND - 1) / half, Math.sign(b) * Math.abs(b / deep) ** (ROUND - 1) / deep], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l]; };
const frameAt = (at, i) => { const sg = i ? -1 : 1, mid = s => { const f = at(s); return put(f, OUT * Math.cos(SIDE), sg * OUT * Math.sin(SIDE), 0); }; return s => { const p = mid(s), d = norm(sub(mid(s + 0.06), mid(s - 0.06))), o = sub(p, at(s).p), out = norm(mad(o, d, -dot(o, d))); return { p, d, out, c: cross(d, out) }; }; };
export function ribbon(F, at, i, rows, sides, o = {}) {
  const S = rows, a = S[0], b = S[S.length - 1], half = o.half || HALF, deep = o.deep || DEEP, on = frameAt(at, i), had = new Map(), fr = s => { const k = s.toFixed(5); if (!had.has(k)) had.set(k, on(s)); return had.get(k); };
  const A = Array.from({ length: sides }, (_, k) => (k + (o.turn === undefined ? 0.5 : o.turn)) / sides * TAU);
  const big = s => (o.shut ? Math.sqrt(clamp(Math.min(s - a, b - s) / o.shut)) : o.tuck && Math.min(s - a, b - s) < 1e-6 ? 1 - o.tuck : 1);   // (tuck: its last ring a little thinner, so that it dips under the next piece's)
  const m = F.loft({ rows: S.map(s => (s - a) / (b - a)), sides: A, at: (t, w) => { const s = a + (b - a) * t, f = fr(s), [x, y] = SEC(w, half, deep), g = big(s); return mad(mad(f.p, f.c, x * g), f.out, y * g); }, ...(o.caps === false ? { caps: [0, 0] } : {}) });
  // (the way it looks is the section's own, not that of so few corners)
  if (!o.shut && !m.cap) for (let v = 0; v < m.pos.length / 3; v++) { const s = a + (b - a) * m.uv[2 * v + 1], f = fr(s), d = sub([m.pos[3 * v], m.pos[3 * v + 1], m.pos[3 * v + 2]], f.p), [x, y] = secN(dot(d, f.c), dot(d, f.out), half, deep); m.nrm.set(norm(add(mul(f.c, x), mul(f.out, y))), 3 * v); }
  return F.paint(m, () => ({ col: CREAM, rough: 0.8, wet: 0, part: 0, grain: 7, strength: 0 }));
}
// the first strand of a straight helix: its frame at letter s, and the corner of its near ribbon (FLAT) at the angle w of its section: [place, normal]
const STRAIGHT = s => ({ p: [0, 0, s * RISE], T: [0, 0, 1], N: [1, 0, 0], B: [0, 1, 0], w: W * s });
export const strandFrame = frameAt(STRAIGHT, 0);
export const ribbonOf = (s, w, [half, deep] = FLAT) => { const f = strandFrame(s), [x, y] = SEC(w, half, deep), n = secN(x, y, half, deep); return [mad(mad(f.p, f.c, x), f.out, y), norm(add(mul(f.c, n[0]), mul(f.out, n[1])))]; };
// ---- a letter's plate. Its plane and its outline are its atoms' (as on the first strand; the second is the first turned about x by half a turn)
const means = (a, b, same) => { const A = SHAPES.base[a], B = SHAPES.base[b], o = {}; for (const [k, l, name] of same) o[name || k] = mul(add(A[k], B[l || k]), 0.5); return o; };
export const PURINE = means('A', 'G', [['N9'], ['C8'], ['N7'], ['C5'], ['C6'], ['N6', 'O6', 'N6'], ['N1'], ['C2'], ['N3'], ['C4']]), PYRIMIDINE = means('T', 'C', [['N1'], ['C2'], ['O2'], ['N3'], ['C4'], ['O4', 'N4', 'O4'], ['C5'], ['C6']]);   // (what A and G share, and T and C: the mean of both)
export const THICK = 0.112, RIM = 0.14, SQUARE = 3.4;   // half a plate's thickness, how far it reaches past its rings' atoms, how square its rim is
const plate = (() => {
  const make = (own, ring) => {
    const P = Object.values(own), n0 = P.length, c = mul(P.reduce(add), 1 / n0); let xx = 0, xy = 0, yy = 0, xz = 0, yz = 0; for (const q of P) { const [x, y, z] = sub(q, c); xx += x * x; xy += x * y; yy += y * y; xz += x * z; yz += y * z; }
    const D = xx * yy - xy * xy, a = (xz * yy - yz * xy) / D, b = (yz * xx - xz * xy) / D, n = norm([-a, -b, 1]), e1 = norm(mad([1, 0, 0], n, -n[0])), e2 = cross(n, e1), flat = q => { const d = sub(q, c); return [dot(d, e1), dot(d, e2)]; };
    const R = ring.map(k => flat(own[k])), sugar = flat(SHAPES.back["C1'"]), root = flat([0.8 * Math.cos(SIDE), 0.8 * Math.sin(SIDE), 0]), side = Object.keys(own).filter(k => !ring.includes(k)).map(k => flat(own[k]));
    const seg = (x, y, p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - p[0] - dx * t, y - p[1] - dy * t); };
    const f = (x, y) => { let v = 9; ring.forEach((_, k) => { const q = R[(k + 1) % ring.length]; v = Math.min(v, seg(x, y, R[k], q)); }); v -= RIM; for (const s of side) v = smin(v, Math.hypot(x - s[0], y - s[1]) - 0.8 * RIM, 0.14); return smin(v, seg(x, y, sugar, root) - 0.1, 0.2); };
    const T = Array.from({ length: 180 }, (_, k) => { const w = k / 180 * TAU, u = Math.cos(w), v = Math.sin(w); let r = 1.2; while (r > 0.02 && f(r * u, r * v) > 0) r -= 0.002; return r; });
    return { c, n, e1, e2, r: w => { const x = ((w / TAU) % 1 + 1) % 1 * 180, i = Math.floor(x); return T[i % 180] + (T[(i + 1) % 180] - T[i % 180]) * (x - i); } };
  };
  return [make(PYRIMIDINE, ['N1', 'C2', 'N3', 'C4', 'C5', 'C6']), make(PURINE, ['N9', 'C8', 'N7', 'C5', 'C6', 'N1', 'C2', 'N3', 'C4'])];
})();
// where a place near a base lies on its plate, and which way that looks (big: a purine's)
export function plateAt(p, big) {
  const L = plate[big ? 1 : 0], d = sub(p, L.c), x = dot(d, L.e1), y = dot(d, L.e2), z = dot(d, L.n), w = Math.atan2(y, x), r = Math.hypot(x, y), R = L.r(w), k = ((r / R) ** SQUARE + Math.abs(z / THICK) ** SQUARE) ** (-1 / SQUARE);
  const dR = (L.r(w + 0.02) - L.r(w - 0.02)) / 0.04, out = norm([Math.cos(w) + dR / R * Math.sin(w), Math.sin(w) - dR / R * Math.cos(w), 0]), a = (r * k / R) ** (SQUARE - 1) / R, b = Math.sign(z) * Math.abs(z * k / THICK) ** (SQUARE - 1) / THICK;
  return [add(L.c, add(add(mul(L.e1, x * k), mul(L.e2, y * k)), mul(L.n, z * k))), norm(add(add(mul(L.e1, out[0] * a), mul(L.e2, out[1] * a)), mul(L.n, b)))];
}
// how far a corner p of a large plate goes back along its pair, towards its own strand, to stand on a small one's outline (at most far)
export const shortBy = (p, far) => { const L = plate[0], out = h => { const d = sub([p[0], p[1] + h, p[2]], L.c), x = dot(d, L.e1), y = dot(d, L.e2); return Math.hypot(x, y) - L.r(Math.atan2(y, x)); }; let best = 0, least = 9; for (let h = 0; h <= far; h += 0.004) { const o = out(h); if (o <= 0) return h; if (o < least - 1e-4) { least = o; best = h; } } return best; };
export const plateFrame = big => plate[big ? 1 : 0];
// n corners round it (their angles), where it bends most: from the finer outline the corner that is missed least goes first, so every coarser one's corners are the finer one's too
const CORNERS = [10, 8, 6, 4], pick = (() => { const had = {}, M = 180; return (big, n) => { const key = big + ' ' + n; if (had[key]) return had[key]; const L = plateFrame(big), P = k => { const w = k / M * TAU, r = L.r(w); return [r * Math.cos(w), r * Math.sin(w)]; }; if (n >= M) return (had[key] = Array.from({ length: M }, (_, k) => k));
  const q = [...pick(big, n < 40 ? n + 1 : M)]; while (q.length > n) { let best = 1e9, at = 0; for (let i = 0; i < q.length; i++) { const a = P(q[(i + q.length - 1) % q.length]), b = P(q[i]), c = P(q[(i + 1) % q.length]), l = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); if (l < best) { best = l; at = i; } } q.splice(at, 1); } return (had[key] = q); }; })();
export const plateCorners = (big, n) => pick(big ? 1 : 0, n).map(k => k / 180 * TAU);
const corners = (big, lv) => plateCorners(big, CORNERS[lv]).map(w => { const r = plateFrame(big).r(w); return [r * Math.cos(w), r * Math.sin(w)]; });
const outward = P => { const n = P.length, sg = Math.sign(P.reduce((s, p, k) => { const q = P[(k + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)); return P.map((p, k) => { const a = P[(k + n - 1) % n], b = P[(k + 1) % n], t = norm([b[0] - a[0], b[1] - a[1], 0]); return [sg * t[1], -sg * t[0]]; }); };
const onLine = (P, o, p) => { let best = null, d = 1e9; for (let k = 0; k < P.length; k++) { const e = (k + 1) % P.length, a = P[k], b = P[e], v = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / (v[0] * v[0] + v[1] * v[1])), q = [a[0] + v[0] * t, a[1] + v[1] * t], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < d) { d = l; const m = norm([mix(o[k][0], o[e][0], t), mix(o[k][1], o[e][1], t), 0]); best = [q, [m[0], m[1]]]; } } return best; };
// an outline as triangles, corner by corner (it has hollows: a fan would fold)
const ears = P => { const X = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]), sg = Math.sign(P.reduce((s, p, k) => s + X(0, k, (k + 1) % P.length), 0)), I = P.map((_, k) => k), o = []; while (I.length > 3) { let best = -1e9, at = 0; for (let i = 0; i < I.length; i++) { const a = I[(i + I.length - 1) % I.length], b = I[i], c = I[(i + 1) % I.length], area = sg * X(a, b, c), full = I.some(q => q !== a && q !== b && q !== c && sg * X(a, b, q) >= -1e-9 && sg * X(b, c, q) >= -1e-9 && sg * X(c, a, q) >= -1e-9), l = Math.hypot(P[a][0] - P[c][0], P[a][1] - P[c][1]), v = area <= 0 ? -1e6 + area : full ? -1e3 + area : -l; if (v > best) { best = v; at = i; } } o.push([I[(at + I.length - 1) % I.length], I[at], I[(at + 1) % I.length]]); I.splice(at, 1); } return [...o, I]; };
// lv: its level; as: the next coarser one: the same corners, each where it lies on that one's outline (what a finer letter grows out of); far: thick as the step to the next, as it stands far off
const HIGH = [THICK, THICK, 0.122, 0.155];
export function slab(F, f, i, L, lv, as) {
  const big = L === 'A' || L === 'G', E = plate[big ? 1 : 0], own = corners(big, lv), coarse = as ? corners(big, as) : null, lie = as ? own.map(p => onLine(coarse, outward(coarse), p)) : null, P0 = as ? lie.map(q => q[0]) : own, n = P0.length, h = HIGH[as || lv], out = as ? lie.map(q => q[1]) : outward(P0);
  const W3 = (x, y, z, o) => { const v = add(add(mul(E.e1, x), mul(E.e2, y)), mul(E.n, z)), p = o ? v : add(E.c, v); return i ? [p[0], -p[1], -p[2]] : p; };
  const pos = [], nrm = [], idx = [], P = (q, z, d) => { pos.push(...put(f, ...W3(q[0], q[1], z))); nrm.push(...norm(way(f, ...W3(...d, true)))); return pos.length / 3 - 1; };
  const tri = (a, b, d) => { const at = q => [pos[3 * q], pos[3 * q + 1], pos[3 * q + 2]], N = q => [nrm[3 * q], nrm[3 * q + 1], nrm[3 * q + 2]], g = cross(sub(at(b), at(a)), sub(at(d), at(a))); idx.push(...(dot(g, add(add(N(a), N(b)), N(d))) < 0 ? [a, d, b] : [a, b, d])); };
  // (two rings, one at each face's edge, a little rounded in how they look; the plainest, 3: no side towards its partner, which nobody sees)
  const up = lv < 2 ? 0.55 : 0.4, ring = z => P0.map((p, k) => P(p, z, [out[k][0] * (1 - up), out[k][1] * (1 - up), up * Math.sign(z)])), A = ring(h), B = ring(-h), half = P0.map((p, k) => (p[1] + P0[(k + 1) % n][1]) / 2), hide = lv === 3 ? half.indexOf(Math.min(...half)) : -1;
  for (let k = 0; k < n; k++) if (k !== hide) { const e = (k + 1) % n; tri(A[k], A[e], B[e]); tri(A[k], B[e], B[k]); }
  for (const [a, b, c] of ears(P0)) for (const r of [A, B]) tri(r[a], r[b], r[c]);
  const col = lin(LETTER[L]), m = F.mesh(Float64Array.from(pos), Uint32Array.from(idx), { nrm: Float32Array.from(nrm) });
  return F.paint(m, () => ({ col, rough: 0.8, wet: 0, part: 2, grain: 7, strength: 0 }));
}
// the letter's two, whole. seq(s): what stands there on the first strand
export function letters(F, at, list, lv, seq = letter) {
  const o = []; for (const s of list) { const f = at(s), L = seq(s); for (let i = 0; i < 2; i++) o.push(slab(F, f, i, i ? PAIR[L] : L, lv)); } return o;
}
export const rowsOf = (s0, s1, per) => { const n = Math.max(1, Math.round((s1 - s0) * per)); return Array.from({ length: n + 1 }, (_, k) => s0 + (s1 - s0) * k / n); };
