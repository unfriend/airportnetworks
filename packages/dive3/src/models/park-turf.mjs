// The lawn's own picture (park.turf), drawn as a meadow is made: blade by blade in the round, each with its own height, lean, bend and green, clover, moss and
// last year's straw between them; then lit by the park's sun as it stands (west, 32 degrees), so what is dark in it is a gap or a tuft's own shade and what is light a tip. Seen
// from right above. No blade follows another: there is no direction in it. Two fields share one picture, both repeat: in its colour 1.2 m of lawn, a blade three texels
// wide; in its alpha 12 m, tussocks of a hand to an arm's length, 12 mm a texel (at half its strength: a quarter to three quarters, half the bytes). The shader reads it at both (sets/park.js, PARK_LAWN): close by the blades are crisp over
// the tussocks' soft light and shade; further off the blades go to their mean and the tussocks are crisp. Values are shares of the lawn's colour, a half: as it is.
import { TAU, clamp, mix, mix3, smooth, rng } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';

export const TURF = { n: 1024, near: 1.2, far: 12 };
const COT = Math.hypot(D3_SUN[0], D3_SUN[2]) / D3_SUN[1], SX = D3_SUN[0], SZ = D3_SUN[2], SY = D3_SUN[1];
// a number that repeats with the tile, about -1 to 1: value noise on a ring of whole cells
const lattice = (cells, seed) => { const T = new Float32Array(cells * cells), r = rng(seed); for (let i = 0; i < T.length; i++) T[i] = 2 * r() - 1; return (u, v) => { const x = (u - Math.floor(u)) * cells, y = (v - Math.floor(v)) * cells, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), at = (p, q) => T[((j + q) % cells) * cells + ((i + p) % cells)]; return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b; }; };
const octs = (cells, seed, n = 3) => { const L = Array.from({ length: n }, (_, i) => lattice(cells << i, seed + i)); return (u, v) => { let s = 0, a = 1, t = 0; for (const l of L) { s += a * l(u, v); t += a; a *= 0.55; } return 1.5 * s / t; }; };

// a field of size x size texels, `wide` metres, ss samples a texel's side. Heights in metres
class Field {
  constructor(size, wide, ss) { const S = this.S = size * ss; Object.assign(this, { size, wide, ss, k: S / wide }); this.z = new Float32Array(S * S); this.sm = new Float32Array(S * S); this.c = new Float32Array(3 * S * S); this.key = new Float32Array(S * S).fill(SY); }
  put(x, y, z, r, g, b, key) { const { S, k } = this, i = ((Math.floor(x * k) % S) + S) % S, j = ((Math.floor(y * k) % S) + S) % S, q = ((Math.floor((x + z * COT) * k) % S) + S) % S, m = j * S + q, o = j * S + i; if (z > this.sm[m]) this.sm[m] = z; if (z > this.z[o]) { this.z[o] = z; this.key[o] = key; this.c[3 * o] = r; this.c[3 * o + 1] = g; this.c[3 * o + 2] = b; } }
  // a blade from (x, y): towards a, `long` metres, w half its width; up: how steeply it leaves the ground (0 to 1), droop how far it falls over; t its green, lighter to the tip
  blade(x, y, a, long, w, up, droop, t, { z0 = 0, twist = 0, bend = 0 } = {}) {
    const n = Math.max(3, Math.ceil(long * this.k * 1.25)), d = long / n; let e = up * 1.45, X = x, Y = y, Z = z0, g = a;
    for (let i = 0; i < n; i++) {
      const u = i / n, ce = Math.cos(e), se = Math.sin(e), cg = Math.cos(g), sg = Math.sin(g); X += cg * ce * d; Y += sg * ce * d; Z = Math.max(0.001, Z + se * d); e -= droop * d / long * (0.4 + 1.6 * u); g += bend / n;
      // (its two halves: folded a little along the rib, and the whole turned by `twist`)
      const h = w * (u < 0.12 ? 0.6 + 3.3 * u : 1) * (1 - u ** 3.2) + 0.00012, m = Math.max(0, Math.ceil(h * this.k - 0.35)), tw = twist * (0.3 + u);
      for (let v = -m; v <= m; v++) {
        const s = m ? v / m : 0, q = tw + (s < 0 ? -0.38 : 0.38), cq = Math.cos(q), sq = Math.sin(q);
        // normal: up in the blade's own plane, turned about its line by q
        const ux = -se * cg, uy = -se * sg, uz = ce, nx = ux * cq - sg * sq, ny = uy * cq + cg * sq, nz = uz * cq, f = nz < 0 ? -1 : 1, l = f * (nx * SX + ny * SZ + nz * SY), lit = l > 0 ? l : -0.55 * l, thru = l > 0 ? 0 : 1, br = (0.62 + 0.62 * u) * (Math.abs(s) < 0.2 && m > 1 ? 1.12 : 1);
        this.put(X - sg * s * h * cq, Y + cg * s * h * cq, Z + s * h * sq, t[0] * br * (1 + 0.45 * thru), t[1] * br * (1 + 0.25 * thru), t[2] * br * (1 - 0.35 * thru), lit);
      }
    }
  }
  // a round leaflet at height z, tilted
  leaflet(x, y, z, R, a, tilt, t) { const m = Math.ceil(R * this.k * 1.1), nx = Math.cos(a) * tilt, ny = Math.sin(a) * tilt, nz = Math.sqrt(1 - tilt * tilt), l = Math.max(0.12, nx * SX + ny * SZ + nz * SY); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const X = i / this.k, Y = j / this.k, d = Math.hypot(X, Y) / R; if (d > 1) continue; const u = (X * Math.cos(a) + Y * Math.sin(a)) / R, v = Math.abs(-X * Math.sin(a) + Y * Math.cos(a)) / R; if (u > 0.72 && v < (u - 0.72) * 1.4) continue; const pale = Math.abs(u - 0.15 + 0.6 * v) < 0.10 ? 1.32 : 1, rib = v < 0.05 ? 1.1 : 1, s = pale * rib * (0.92 + 0.12 * d); this.put(x + X, y + Y, z - (nx * X + ny * Y) / nz, t[0] * s, t[1] * s, t[2] * s, l); } }
  clover(x, y, z, R, t, r) { const a = r() * TAU; for (let l = 0; l < 3; l++) { const g = a + l * TAU / 3 + 0.15 * (r() - 0.5); this.leaflet(x + 0.86 * R * Math.cos(g), y + 0.86 * R * Math.sin(g), z - 0.0016 * l, R, g, 0.06 + 0.30 * r(), t.map(v => v * (0.90 + 0.2 * r()))); } }
  // light it: the sun where nothing stands between, soft at the edge of a shade; the sky, less of it down between the blades. Then down to its size
  light({ sun = [2.7, 2.5, 2.0], sky = [0.86, 0.98, 1.22], gap = 0.03 } = {}) {
    const { S, z, sm, key, c, k, ss, size } = this, out = new Float32Array(3 * size * size);
    const box = (A, w) => { let a = A, b = new Float32Array(S * S); for (const dx of [1, 0]) { const o = new Float32Array(S * S); for (let i = 0; i < S; i++) { let s = 0; const at = dx ? j => a[i * S + ((j + S) % S)] : j => a[((j + S) % S) * S + i]; for (let j = -w; j <= w; j++) s += at(j); for (let j = 0; j < S; j++) { o[dx ? i * S + j : j * S + i] = s / (2 * w + 1); s += at(j + w + 1) - at(j - w); } } a = o; } b = a; return b; };
    const near = box(z, Math.max(1, Math.round(0.35 * gap * k))), far = box(z, Math.max(2, Math.round(1.3 * gap * k)));
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const o = j * S + i, h = z[o], q = Math.floor(i + h * COT * k); let lit = 0; for (const [a, b] of [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const d = sm[((j + b + S) % S) * S + (((q + a) % S) + S) % S] - h; lit += clamp(1.25 - d / (0.10 * gap)); } lit /= 5;
      const ao = Math.exp(-Math.max(0, near[o] - h) / (0.42 * gap)) * 0.5 + Math.exp(-Math.max(0, far[o] - h) / (0.62 * gap)) * 0.5, p = 3 * (Math.floor(j / ss) * size + Math.floor(i / ss)), w = 1 / (ss * ss);
      for (let e = 0; e < 3; e++) out[p + e] += w * c[3 * o + e] * (sun[e] * key[o] * lit + sky[e] * (0.10 + 0.90 * ao));
    }
    return out;
  }
}
// its mean a half, and nothing broader in it than `flat` metres, so that no place is found again in the next repeat; keep: how much of what is broader may stay
function level(P, size, wide, flat, keep = 0.2) {
  const n = size * size, L = new Float32Array(n), mean = [0, 0, 0]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) mean[c] += P[3 * i + c] / n; for (let i = 0; i < n; i++) L[i] = (P[3 * i] / mean[0] + P[3 * i + 1] / mean[1] + P[3 * i + 2] / mean[2]) / 3;
  const q = Math.max(1, Math.round(flat / wide * size / 2)), at = v => ((v % size) + size) % size; let A = L; for (let t = 0; t < 2; t++) for (const dx of [1, 0]) { const B = new Float32Array(n); for (let y = 0; y < size; y++) { let s = 0; const g = dx ? k => A[y * size + at(k)] : k => A[at(k) * size + y]; for (let k = -q; k <= q; k++) s += g(k); for (let x = 0; x < size; x++) { B[dx ? y * size + x : x * size + y] = s / (2 * q + 1); s += g(x + q + 1) - g(x - q); } } A = B; }
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) P[3 * i + c] = P[3 * i + c] * 0.5 / mean[c] / mix(A[i], 1, keep); return P;
}
const GREENS = [[0.092, 0.180, 0.036], [0.118, 0.196, 0.040], [0.080, 0.166, 0.046], [0.140, 0.205, 0.046]], STRAW = [0.330, 0.275, 0.140], THATCH = [0.060, 0.056, 0.028], MOSS = [0.075, 0.120, 0.024], CLOVER = [0.074, 0.156, 0.036];
const green = (r, sp, v = 0.16) => { const a = GREENS[Math.floor(clamp(sp) * 3.99)], b = GREENS[Math.floor(r() * 4)], k = 1 - v + 2 * v * r(); return mix3(a, b, 0.35).map(x => x * k); };

// 1.2 m of mown lawn, three weeks after the mower: low blades every way, some long ones it missed, tufts, clover in patches, straw, moss
export function near() {
  const { n, near: w } = TURF, F = new Field(n, w, 2), r = rng(4711), tuft = octs(5, 11), clo = () => -1, dry = octs(4, 37), A = w * w;   // (no clover in it: it would be found again every 1.2 m; it has its own picture, below)
  for (let j = 0; j < F.S; j++) for (let i = 0; i < F.S; i++) { const o = 3 * (j * F.S + i), m = smooth(-0.1, 0.5, dry(i / F.S + 0.3, j / F.S)), k = 0.7 + 0.6 * r(); for (let c = 0; c < 3; c++) F.c[o + c] = mix(THATCH[c], MOSS[c], m) * k; }
  const spot = () => { const x = r() * w, y = r() * w; return [x, y, tuft(x / w, y / w), clo(x / w, y / w), dry(x / w, y / w)]; };
  for (let q = 0; q < 900 * A; q++) { const [x, y, , , d] = spot(); if (d > 0.35 && r() < 0.6) continue; F.blade(x, y, r() * TAU, 0.03 + 0.05 * r(), 0.0007 + 0.0006 * r(), 0.10, 0.1, STRAW.map(v => v * (0.55 + 0.6 * r())), { z0: 0.004 + 0.016 * r(), bend: 1.2 * (r() - 0.5) }); }
  for (let q = 0; q < 15000 * A; q++) { const [x, y, t, c] = spot(); if (c > 0.34 && r() < 0.55) continue; const s = r(), h = 0.030 + 0.034 * r() + 0.020 * Math.max(0, t); F.blade(x, y, r() * TAU, h, 0.0010 + 0.0010 * r(), 0.35 + 0.6 * s, 0.5 + 1.5 * r(), green(r, 0.5 + 0.45 * t + 0.2 * (r() - 0.5)), { twist: 1.6 * (r() - 0.5), bend: 1.4 * (r() - 0.5) }); }
  for (let q = 0; q < 5200 * A; q++) { const [x, y, , c] = spot(); if (c < 0.10 + 0.55 * r()) continue; const h = r(); F.clover(x, y, 0.012 + 0.036 * h, 0.0046 + 0.0040 * r(), CLOVER.map(v => v * (0.66 + 0.55 * h)), r); }
  // tufts: a sheaf that falls open to all sides
  for (let q = 0; q < 46 * A; q++) { const [x, y, t] = spot(); if (t < -0.25) continue; const R = 0.012 + 0.030 * r() ** 1.5, m = Math.round(12 + 700 * R), sp = r(), H = 0.050 + 0.045 * r(); for (let i = 0; i < m; i++) { const a = r() * TAU, d = R * Math.sqrt(r()); F.blade(x + d * Math.cos(a), y + d * Math.sin(a), a + 0.9 * (r() - 0.5), H * (0.6 + 0.6 * r()), 0.0013 + 0.0011 * r(), 0.45 + 0.5 * r(), 0.9 + 1.6 * r(), green(r, sp, 0.13).map(v => v * 1.08), { twist: 1.4 * (r() - 0.5), bend: 0.9 * (r() - 0.5) }); } }
  // the odd long blade and dry one over all
  for (let q = 0; q < 420 * A; q++) { const [x, y] = spot(), s = r() < 0.22; F.blade(x, y, r() * TAU, 0.06 + 0.07 * r(), 0.0011 + 0.0011 * r(), 0.30 + 0.45 * r(), 1.0 + 1.2 * r(), s ? STRAW.map(v => v * (0.8 + 0.4 * r())) : green(r, r()), { twist: 1.2 * (r() - 0.5), bend: 1.6 * (r() - 0.5), z0: 0.01 }); }
  return level(F.light({ gap: 0.030 }), n, w, 0.55, 0.25);
}
// 12 m of it, 12 mm a texel: the same meadow a size up, where the tussocks, the clover's mats, worn and mossy places and the odd plantain make the picture
export function far() {
  const { n, far: w } = TURF, F = new Field(n, w, 3), r = rng(1215), tuft = octs(9, 51), clo = () => -1, dry = octs(11, 77), fine = octs(38, 83, 2), A = w * w;
  for (let i = 0; i < F.S * F.S; i++) { const k = 0.8 + 0.4 * r(); for (let c = 0; c < 3; c++) F.c[3 * i + c] = THATCH[c] * k * 1.5; }
  const spot = () => { const x = r() * w, y = r() * w; return [x, y, tuft(x / w, y / w), clo(x / w, y / w), dry(x / w, y / w)]; };
  for (let q = 0; q < 3400 * A; q++) { const [x, y, t, c, d] = spot(), g = fine(x / w, y / w), cl = c + 0.12 * g > 0.42; if (d + 0.2 * g > 0.60 && r() < 0.6) continue; F.blade(x, y, r() * TAU, (cl ? 0.042 : 0.040 + 0.050 * r()) * (1 + 0.5 * Math.max(-0.6, g)), (cl ? 0.0042 : 0.0022 + 0.0018 * r()), cl ? 0.12 : 0.30 + 0.6 * r(), 0.4 + 1.6 * r(), cl ? CLOVER.map(v => v * (0.86 + 0.24 * r())) : r() < 0.05 + 0.25 * smooth(0.2, 0.7, d) ? STRAW.map(v => v * (0.6 + 0.4 * r())) : green(r, 0.5 + 0.5 * t, 0.12), { twist: 1.4 * (r() - 0.5) }); }
  for (let q = 0; q < 15 * A; q++) { const [x, y, t, c, d] = spot(); if (t < -0.15 && r() < 0.8 || c > 0.44 || d > 0.6) continue; const R = 0.018 + 0.075 * r() ** 2.2, m = Math.round(10 + 620 * R), sp = r(), H = 0.055 + 0.6 * R + 0.045 * r(), tone = 0.86 + 0.34 * r(); for (let i = 0; i < m; i++) { const a = r() * TAU, s = R * Math.sqrt(r()); F.blade(x + s * Math.cos(a), y + s * Math.sin(a), a + 0.9 * (r() - 0.5), H * (0.6 + 0.6 * r()), 0.0026 + 0.0018 * r(), 0.5 + 0.45 * r(), 0.8 + 1.4 * r(), green(r, sp, 0.10).map(v => v * tone), { twist: 1.2 * (r() - 0.5) }); } }
  const P = F.light({ gap: 0.045 }), Q = new Float32Array(P.length), at = v => (v + n) % n; for (const [A, B, dx] of [[P, Q, 1], [Q, P, 0]]) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 3; c++) { const g = k => A[3 * (dx ? y * n + at(x + k) : at(y + k) * n + x) + c]; B[3 * (y * n + x) + c] = 0.52 * g(0) + 0.24 * (g(-1) + g(1)); }   // (a little soft: close by it is read larger than life, and so it weighs half as much)
  return level(P, n, w, 2.2, 0.35);
}
// the clover's own: half a metre of it, close leaves at three heights, a few blades between. Its alpha: how high each place stands, so that at a patch's edge the tall leaves
// come first, between the grass. Where it lies the lawn's picture says (park-meadow.mjs, coded), so nothing repeats but the leaves
export function cloverTile(img) {
  const n = 384, w = 0.5, F = new Field(n, w, 2), r = rng(909), t = octs(4, 71), A = w * w;
  for (let i = 0; i < F.S * F.S; i++) { const k = 0.7 + 0.6 * r(); for (let c = 0; c < 3; c++) F.c[3 * i + c] = THATCH[c] * k; }
  for (let q = 0; q < 5200 * A; q++) F.blade(r() * w, r() * w, r() * TAU, 0.030 + 0.030 * r(), 0.0010 + 0.0008 * r(), 0.35 + 0.5 * r(), 0.5 + 1.2 * r(), green(r, r()), { twist: 1.4 * (r() - 0.5) });
  for (let q = 0; q < 12500 * A; q++) { const x = r() * w, y = r() * w, h = clamp(r() * 0.8 + 0.25 * t(x / w, y / w)); F.clover(x, y, 0.012 + 0.036 * h, 0.0048 + 0.0044 * r(), CLOVER.map((v, i) => v * (0.62 + 0.58 * h) * [1 + 0.3 * (r() - 0.5), 1, 1][i]), r); }
  for (let q = 0; q < 260 * A; q++) F.blade(r() * w, r() * w, r() * TAU, 0.05 + 0.05 * r(), 0.0011 + 0.0009 * r(), 0.4 + 0.4 * r(), 1.0 + 1.0 * r(), green(r, r()), { twist: 1.2 * (r() - 0.5), z0: 0.02 });
  const P = level(F.light({ gap: 0.034 }), n, w, 0.3, 0.3), H = (x, y) => { let s = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) s += F.z[(2 * y + j) * F.S + 2 * x + i] / 4; return clamp(s / 0.052); };
  return { col: img.image(n, n, (u, v, x, y) => { const o = 3 * (y * n + x); return [P[o], 0.99 * P[o + 1], 1.07 * P[o + 2], H(x, y)]; }), q: 0.45 };
}
let KEEP = null; export const turf = () => KEEP || (KEEP = { near: near(), far: far() });
