// The mitochondrion of "Inside one cell" (S7), one unit a thousandth of a millimetre. The look is the kit's proof
// (tools/forms/proofs/mitochondrion.mjs): sea green outside, two walls with a dark gap, amber folds that stop short. Here
// each kind is modelled straight; its copies are bent, stretched and turned by the set (sets/cell.js, LOAF_MOVE), so no
// two in the room are alike. field() turns a kind into a block of distances (how deep under the outer skin, how far from the
// nearest fold, how much light gets down there), which the story reads where the plane cuts: the cut is filled by what the
// body is at that place, not by what the triangles behind it suggest, so it holds at every angle and near every end.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, len, mix, mix3, smooth, clamp, bell, lin, noise3, fbm } from '../../../../tools/forms/math.mjs';

// half length, radius; the folds [x, side in degrees from upright, reach over the width, lean, bow]: no two neighbours
// alike, every third or so from across, none all the way. Widths and lengths: 0.7 to 0.8 by 1.1 to 2.5 (04, section 3)
export const KINDS = [
  { key: 'a', H: 0.60, R: 0.345, folds: [[-0.40, 84, 0.62, 0.05, -0.05], [-0.145, -88, 0.76, -0.05, 0.05], [0.11, 80, 0.80, 0.04, -0.06], [0.37, -95, 0.62, 0.02, 0.03]] },
  { key: 'b', H: 0.90, R: 0.40, folds: [[-0.68, 82, 0.60, 0.05, -0.07], [-0.47, 98, 0.80, -0.05, 0.07], [-0.265, -86, 0.72, 0.04, -0.05], [-0.05, 95, 0.84, 0.05, 0.02], [0.165, 80, 0.66, -0.05, 0.08], [0.37, -97, 0.82, -0.05, -0.02], [0.595, 84, 0.66, 0.04, -0.05]] },
  { key: 'c', H: 1.25, R: 0.35, folds: [[-1.0, -84, 0.58, 0.05, -0.05], [-0.78, 86, 0.78, -0.05, 0.06], [-0.555, 99, 0.70, 0.05, -0.05], [-0.33, -88, 0.82, 0.03, -0.05], [-0.10, 84, 0.86, -0.05, 0.03], [0.13, -96, 0.62, -0.05, 0.02], [0.33, 92, 0.80, 0.05, -0.04], [0.555, 80, 0.70, 0.05, 0.05], [0.78, -92, 0.80, -0.05, 0.03], [1.0, 88, 0.56, -0.03, 0.03]] },
];
// a wall's outer line, the dark gap, its inner line (each a depth under the outer skin); a fold's half thickness and its slot's.
// About twice life size, or they would be a grey hatch
export const SKIN = 0.024, GAP = 0.044, WALL = 0.074, FOLD = 0.030, SLOT = 0.0105;
export const VOL = { nx: 112, ny: 36, nz: 36, m: 1.06, deep: [0.04, 0.30], fold: [0.06, 0.20] };   // the block: voxels, its box over the body's, the ranges of the two distances

const nz = noise3(3);
// the round body: one profile for the three kinds in t = x / H, with a waist off its middle and two shallow dents
const prof = t => { const q = clamp(Math.abs(t)); return (1 - q ** 3.5) ** (1 / 2.05) * (1 - 0.125 * bell((t - 0.22) / 0.27) - 0.04 * bell((t + 0.55) / 0.2)) * (1 + 0.03 * t); };
const DENT = [[-0.36, 1.15, 0.080, 0.32], [0.56, 5.3, 0.080, 0.27]];
const rho = (t, a) => { let r = prof(t); for (const [x, b, d, w] of DENT) { const e = Math.atan2(Math.sin(a - b), Math.cos(a - b)) * 0.6; r -= d * bell(Math.hypot((t - x) * 1.6, e) / w) * smooth(0, 0.4, r); } return r + 0.016 * fbm(nz, t * 2.6 + 3, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 2) * Math.min(1, r * 1.6); };
// upright is a = 0: y = r cos a, z = r sin a
export const hullAt = (t, a) => { const r = rho(t, a); return [t, r * Math.cos(a), r * Math.sin(a)]; };
const packed = t => -Math.cos(Math.PI * t);                   // (rows close together at both ends, where it turns)
export const hull = (F, rows, sides) => F.loft({ rows, sides, at: (t, a) => hullAt(packed(t), a) });

// ---- the folds: plates in the round section of the inner wall, on a foot narrower than themselves ----
const third = [0, 0, 1], up = [0, 1, 0];
export function foldAt(k, i) {
  const K = KINDS[k], [x0, side, reach, lean, bow] = K.folds[i], s = side * D2R, f0 = (34 + 5 * nz(i, 1.3, k)) * D2R, B = -1 + 2 * reach;
  return (u, v) => {
    const q = u * 2 - 1, foot = -0.93 * Math.cos(q * f0), top = B - 0.42 * (1 - Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 3.2))) * (1 + 0.12 * Math.sin(i * 2.1 + 3 * q));
    const b = mix(foot, top, v), chord = 0.90 * Math.sqrt(Math.max(0, 1 - Math.min(0.94, Math.abs(b)) ** 2)), base = Math.sin(f0), h = mix(base * 0.94, chord, smooth(-0.9, 0.05, b));
    const a = mix(Math.sin(q * f0), q * h, smooth(0, 0.22, v));
    const x = x0 + lean * v + bow * v * v + 0.022 * Math.sin(3.4 * q + 1.9 * i) * v + 0.018 * nz(3 * q + 7 * i, 2.5 * v, 1.7 + k);
    const r = Math.max(0.02, prof(x / K.H) * K.R - WALL + 0.012), e = mad(mul(up, Math.cos(s)), third, Math.sin(s)), w = mad(mul(up, -Math.sin(s)), third, Math.cos(s));
    return add([x, 0, 0], add(mul(e, -b * r), mul(w, a * r)));
  };
}
const thickAt = v => 1 + 0.55 * bell(v / 0.07) + 0.28 * smooth(0.72, 1, v);   // (a flared foot, a swollen free edge)

// ---- colours ----
export const COL = { sea: lin('#4fa69a'), deep: lin('#2b7f7c'), amber: lin('#e2953c'), honey: lin('#f3bd6a'), rust: lin('#a8521f') };
export const outside = (p, seed = 0) => { const k = 0.5 + 0.5 * fbm(nz, p[0] * 2.2 + seed, p[1] * 2.2, p[2] * 2.2, 3), s = 0.5 + 0.5 * fbm(nz, p[0] * 9, p[1] * 9 + seed, p[2] * 9, 2); return { col: mul(mix3(COL.sea, COL.deep, smooth(0.25, 0.8, k)), 0.9 + 0.2 * s), rough: 0.36 + 0.1 * s, wet: 0.7 }; };

// the hollow body with real folds, for the few that come close: drawn with the cut, filled by field()
export function hero(F, k) {
  const K = KINDS[k], S = [K.H, K.R, K.R], n = noise3(5 + k);
  const out = F.loft({ rows: [6, 7, 9][k] * 2, sides: 20, at: (t, a) => { const p = hullAt(packed(t), a); return p.map((v, c) => v * S[c]); } });
  F.paint(out, p => ({ ...outside([p[0] / K.H, p[1] / K.R, p[2] / K.R]), part: 0, grain: 6, strength: 0.6 }));
  // the inner skin: WALL inside the outer one along its own normal, a slab's far side
  const pt = (t, a) => hullAt(packed(t), a).map((v, c) => v * S[c]), inner = (t, a) => {
    const e = 2e-3; if (t < 1e-6 || t > 1 - 1e-6) { const p = pt(t, a); return [p[0] - Math.sign(p[0]) * WALL, p[1], p[2]]; }
    const p = pt(t, a), d1 = sub(pt(Math.min(1, t + e), a), pt(Math.max(0, t - e), a)), d2 = sub(pt(t, a + e), pt(t, a - e)); let N = norm(cross(d1, d2)); if (N[1] * p[1] + N[2] * p[2] < 0) N = mul(N, -1); return mad(p, N, -WALL);
  };
  const inn = F.loft({ rows: [6, 7, 9][k] * 2, sides: 16, inside: true, wall: WALL, at: inner });
  F.paint(inn, (p, N) => { const c = 0.5 + 0.5 * fbm(n, p[0] * 4.2, p[1] * 4.2, p[2] * 4.2, 3); return { col: mul(mix3(COL.rust, COL.amber, 0.25 + 0.6 * smooth(0.2, 0.8, c)), 0.95), rough: 0.42, wet: 0.5, part: 1, grain: 6, strength: 0.6 }; });
  const folds = K.folds.map((f, i) => {
    const m = F.sheet(foldAt(k, i), { nu: 8, nv: 5, thick: (u, v) => 2 * FOLD * thickAt(v), rimRows: 2 });
    F.paint(m, (p, N, j) => { const v = m.uv ? m.uv[2 * j + 1] : 0, c = 0.5 + 0.5 * fbm(n, p[0] * 6, p[1] * 6 + i, p[2] * 6, 3); return { col: mix3(mix3(COL.rust, COL.amber, smooth(0, 0.35, v) * (0.75 + 0.25 * c)), COL.honey, 0.65 * smooth(0.62, 1, v) + 0.2 * c), rough: 0.36 + 0.08 * c, wet: 0.55, part: 2, grain: 6, strength: 0.6 }; });
    delete m.uv; delete m.face; return m;
  });
  const m = F.merge([out, inn, ...folds]); F.light(m, { reach: 0.13, rays: 48, thick: 0.1 });
  // (closed, its inside is dark; it is only ever seen opened: what the wall over it took is given back, the creases stay)
  for (let i = 0; i < m.ao.length; i++) if (m.kind[4 * i] > 0) m.ao[i] = Math.min(1, 0.25 + 0.95 * m.ao[i]);
  return m;
}

// ---- the block of distances ----
// four bytes a place, x fastest, then y, then z, the three kinds one behind the other along z:
// [distance to the nearest fold (fold[0] added, over fold[1]), light that gets down there, nothing, depth under the outer skin]
export function field(k) {
  const K = KINDS[k], { nx, ny, nz: nzz, m, deep, fold } = VOL, out = new Uint8Array(4 * nx * ny * nzz), S = [K.H, K.R, K.R];
  const at = (i, j, l) => [((i + 0.5) / nx * 2 - 1) * m * K.H, ((j + 0.5) / ny * 2 - 1) * m * K.R, ((l + 0.5) / nzz * 2 - 1) * m * K.R];
  // the outer skin as points with normals; the depth is measured to the plane of the nearest
  const P = [], nr = 72, na = 64; for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const t = packed(j / nr), a = i / na * TAU, f = (t, a) => hullAt(clamp(t, -1, 1), a).map((v, c) => v * S[c]), p = f(t, a); let N; if (j === 0 || j === nr) N = [Math.sign(t), 0, 0]; else { const e = 1e-3; N = norm(cross(sub(f(t + e, a), f(t - e, a)), sub(f(t, a + e), f(t, a - e)))); if (N[1] * p[1] + N[2] * p[2] < 0) N = mul(N, -1); } P.push([p, N]); if (j === 0 || j === nr) break; }
  const SH = K.folds.map((_, i) => { const f = foldAt(k, i), L = [], a = 30, b = 26; for (let v = 0; v <= b; v++) for (let u = 0; u <= a; u++) { const p = f(u / a, v / b), n = norm(cross(sub(f(Math.min(1, u / a + 0.01), v / b), f(Math.max(0, u / a - 0.01), v / b)), sub(f(u / a, Math.min(1, v / b + 0.01)), f(u / a, Math.max(0, v / b - 0.01))))); L.push([p, n, v / b]); } let x0 = 9, x1 = -9; for (const [p] of L) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); } return { L, x0, x1 }; });
  const FD = new Float32Array(nx * ny * nzz), DD = new Float32Array(nx * ny * nzz), HO = new Float32Array(nx * ny * nzz);
  for (let l = 0; l < nzz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = i + nx * (j + ny * l), q = at(i, j, l); let b = Infinity, B = null; for (const s of P) { const x = q[0] - s[0][0], y = q[1] - s[0][1], z = q[2] - s[0][2], d = x * x + y * y + z * z; if (d < b) { b = d; B = s; } }
    DD[o] = -dot(sub(q, B[0]), B[1]);
    let f = 0.2, ho = 0; for (const s of SH) { if (q[0] < s.x0 - 0.2 || q[0] > s.x1 + 0.2) continue; let c = Infinity, C = null; for (const e of s.L) { const x = q[0] - e[0][0], y = q[1] - e[0][1], z = q[2] - e[0][2], d = x * x + y * y + z * z; if (d < c) { c = d; C = e; } } const w = sub(q, C[0]), n = Math.abs(dot(w, C[1])), tan = Math.max(0, Math.sqrt(Math.max(0, c - n * n)) - 0.012), d = Math.hypot(n, tan) - FOLD * thickAt(C[2]); if (d < f) { f = d; ho = C[2]; } }
    FD[o] = f; HO[o] = ho;
  }
  // the light: how much sky a place in the hollow sees through a cut at its own height would be 1 everywhere; what is wanted is
  // the floor seen from there: down from each place to the first fold or wall, dark with the way, darker close to a side
  for (let l = 0; l < nzz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = i + nx * (j + ny * l); let y = j; while (y > 0 && DD[i + nx * (y + ny * l)] > WALL && FD[i + nx * (y + ny * l)] > 0) y--;
    const way = (j - y) / ny * 2 * m * K.R, side = Math.min(FD[o], Math.max(0, DD[o] - WALL)), g = mix(0.32, 1, Math.exp(-way / 0.20)) * mix(0.62, 1, smooth(0, 0.075, side));
    const c = (v, r) => Math.round(255 * clamp((v + r[0]) / r[1]));
    out[4 * o] = c(FD[o], fold); out[4 * o + 1] = Math.round(255 * g); out[4 * o + 2] = 0; out[4 * o + 3] = c(DD[o], deep);
  }
  return out;
}
// the paint of a cut by its two distances: how deep under the skin, how far from the nearest fold (under 0: in it) ->
// [colour, 1 where nothing solid is: the light down there darkens it]. sets/cell.js, cellPaint, is the same in the page
const PA = ['#a9d8c6', '#7a3518', '#ffdc9c', '#cf6f2b', '#f0b05a'].map(lin), step3 = (x, w = 0.0012) => clamp(x / w + 0.5);
export function paint(deep, fold) {
  let c = mix3(PA[0], PA[1], step3(deep - SKIN)); c = mix3(c, mix3(PA[2], PA[4], clamp((deep - GAP) * 40)), step3(deep - GAP));
  const open = step3(fold) * step3(deep - WALL), f = mix3(mix3(PA[1], PA[2], step3(fold + 0.0195)), mix3(PA[4], PA[3], smooth(0, 0.06, fold)), step3(fold)); return [...mix3(c, f, step3(deep - WALL)), open];
}
// a block as one string: each byte the step from the one before it along x, a letter a step (gzip then does the rest);
// sets/cell.js, cellBlock, reads it back
export function letters(b) {
  const out = []; for (let c = 0; c < 4; c++) for (let i = 0; i < b.length / 4; i++) { const v = (b[4 * i + c] - (i % VOL.nx ? b[4 * (i - 1) + c] : 0)) << 24 >> 24, z = v < 0 ? -2 * v - 1 : 2 * v; out.push(z + (z < 57 ? 35 : 36)); }   // (never a quote or a backslash)
  let s = ''; for (let i = 0; i < out.length; i += 8192) s += String.fromCharCode(...out.slice(i, i + 8192)); return s;
}
