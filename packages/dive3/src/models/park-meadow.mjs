// The lawn from a man's height to a house's (P2, 88 m about the spot, 14 cm a texel): what makes a meadow of it at that size is relief, so it is built as one: a field of heights, 3 cm a
// sample: mown turf with its tufts, the stands that are not mown, the trodden path sunk between ragged margins. The park's sun (west, 32 degrees) runs over it: every tuft has a light side
// and throws a hand of shade, every stand a front and a dark back. Troops of daisies are clumps of white in it, the path has its pebbles.
//   relief(ground) -> at(x, y): the share of light and the colour laid on, for the texel (x, y) of n: [r, g, b] to multiply the ground's own colour with, and how much white
//   coded(c, m)   the clover's place in a picture of the lawn: there is less red in it than any grass has (sets/park.js, PARK_LAWN reads it back and lays the clover's own picture there)
import { TAU, clamp, mix, smooth, rng, noise3 } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';
import { path, outside, SOLO } from './park-place.mjs';
import { high, daisies, leavesAt, cloverAt } from './park-ground.mjs';
export const coded = (c, m) => (m > 0 ? [mix(c[0], Math.min(c[0], 0.46 * c[1] - 0.026), m), c[1] * (1 - 0.05 * m), c[2] * (1 + 0.04 * m)] : c);
const TAN = D3_SUN[1] / Math.hypot(D3_SUN[0], D3_SUN[2]);
// (stands: the tufts that stand there in the round, park-grass.mjs: each has its foot and its shade in the picture)
export function relief(n = 640, wide = 88, ss = 4, stands = []) {
  const S = n * ss, k = S / wide, H = new Float32Array(S * S), T = new Float32Array(3 * S * S).fill(1), W = new Float32Array(S * S), r = rng(2207), n3 = noise3(88), G = n + 1, up = new Float32Array(G * G), way = new Float32Array(G * G), X = e => (e + wide / 2) * k, Y = v => (wide / 2 - v) * k;
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const e = x / n * wide - wide / 2, v = wide / 2 - y / n * wide; up[y * G + x] = high(e, v); way[y * G + x] = Math.min(3, path(e, v)); }
  const grid = (A, x, y) => { const i = Math.min(n - 1, Math.floor(x / ss)), j = Math.min(n - 1, Math.floor(y / ss)), a = x / ss - i, b = y / ss - j, o = j * G + i; return mix(mix(A[o], A[o + 1], a), mix(A[o + G], A[o + G + 1], a), b); };
  // the turf itself: a hand high and never even; the stands: knee high, a crowd of heads
  const R1 = new Float32Array(256 * 256).map(() => r()), rnd = (x, y) => R1[(y & 255) * 256 + (x & 255)], val = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j); return mix(mix(rnd(i, j), rnd(i + 1, j), a), mix(rnd(i, j + 1), rnd(i + 1, j + 1), a), b); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = y * S + x, u = grid(up, x, y), p = grid(way, x, y), a = val(x / 5.3, y / 5.1), b = val(x / 2.2 + 31, y / 2.3 + 7), c = rnd(x * 3 + y * 7, y * 5 + 11), worn = smooth(0.62, 0.30, p + 0.30 * (a - 0.5));
    H[o] = (0.030 + 0.050 * a + 0.035 * b + 0.012 * c) * (1 - 0.86 * worn) * (1 - u) + u * (0.30 + 0.17 * val(x / 11, y / 10) + 0.13 * a + 0.12 * b + 0.06 * c);
    if (worn > 0) { const s = 1 + worn * (0.36 * (c - 0.5) + (c > 0.93 ? 0.55 : 0)); for (let q = 0; q < 3; q++) T[3 * o + q] *= s; }
  }
  // tufts: in the turf, thick in some places and thin in others; where feet turn away from the path's edge and the mower cannot reach
  const tuft = (e, v, R, h, t) => { const cx = X(e), cy = Y(v), m = R * k, a0 = r() * TAU, p = 3 + Math.floor(3 * r()); for (let y = Math.max(0, Math.floor(cy - 1.3 * m)); y <= Math.min(S - 1, cy + 1.3 * m); y++) for (let x = Math.max(0, Math.floor(cx - 1.3 * m)); x <= Math.min(S - 1, cx + 1.3 * m); x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) / m, q = d / (1 + 0.22 * Math.sin(p * Math.atan2(dy, dx) + a0)); if (q > 1) continue; const o = y * S + x, g = h * (1 - q * q) * (0.72 + 0.5 * rnd(x * 5 + 3, y * 3 + 9)); H[o] += g; const w = 0.85 * smooth(1, 0.5, q); for (let c = 0; c < 3; c++) T[3 * o + c] *= mix(1, t[c], w); } };
  const TONE = [[0.80, 0.92, 0.80], [1.12, 1.10, 0.84], [0.88, 0.96, 0.88], [1.32, 1.14, 0.98], [0.74, 0.86, 0.80]], pick = () => TONE[Math.floor(r() * r() * 4.99)], half = wide / 2;
  for (let i = 0; i < 7.3 * wide * wide; i++) { const e = wide * (r() - 0.5), v = wide * (r() - 0.5), d = 0.5 + 0.5 * n3(e / 2.3, v / 2.3, 3) + 0.35 * n3(e / 7, v / 7, 9); if (r() > 1.25 * smooth(0.25, 0.85, d) || path(e, v) < 0.45) continue; const s = r() ** 2; tuft(e, v, 0.045 + 0.13 * s, 0.035 + 0.12 * s, pick()); }
  for (let i = 0; i < 2.6 * wide * wide; i++) { const e = wide * (r() - 0.5), v = wide * (r() - 0.5), p = path(e, v); if (p > 1.9 || p < 0.32 || r() > smooth(1.9, 0.55, p)) continue; const s = r(); tuft(e, v, 0.05 + 0.09 * s, 0.04 + 0.08 * s, pick()); }
  for (const { p, s } of stands) if (Math.max(Math.abs(p[0]), Math.abs(p[2])) < half) tuft(p[0], -p[2], 0.115 * s, 0.10 * s, [0.80, 1.04, 0.62]);
  // daisies: clumps of a few, in troops; and yellow ones
  for (let i = 0; i < 3.7 * wide * wide; i++) { const e = wide * (r() - 0.5), v = wide * (r() - 0.5); if (r() > daisies(e, v) * 0.95 + 0.012 || path(e, v) < 0.6) continue; const m = 2 + Math.floor(6 * r()); for (let j = 0; j < m; j++) { const x = Math.floor(X(e + 0.14 * (r() + r() - 1))), y = Math.floor(Y(v + 0.14 * (r() + r() - 1))); if (x < 0 || y < 0 || x >= S || y >= S) continue; W[y * S + x] = 0.55 + 0.45 * r(); } }
  // leaves: each a texel or two, ochre and rust, in drifts and a few about
  for (let i = 0; i < 26 * wide * wide; i++) { const e = wide * (r() - 0.5), v = wide * (r() - 0.5); if (r() > leavesAt(e, v) * 0.9 + 0.004) continue; const x = Math.floor(X(e)), y = Math.floor(Y(v)), t = [[4.2, 1.5, 1.1], [3.2, 1.0, 0.9], [2.4, 0.75, 0.8], [4.6, 2.1, 1.0]][Math.floor(4 * r())], a = r() < 0.5 ? 1 : 0; for (const [i2, j2] of [[0, 0], [1, 0], [a, 1 - a]]) { const p = x + i2, q = y + j2; if (p < 0 || q < 0 || p >= S || q >= S) continue; for (let c = 0; c < 3; c++) T[3 * (q * S + p) + c] = t[c]; H[q * S + p] += 0.02; } }
  // the light: a face towards the sun, the shade it throws, and how deep a place lies
  const soft = new Float32Array(S * S); { const w = 5, A = new Float32Array(S * S); for (const [I, O, d, e] of [[H, A, 1, S], [A, soft, S, 1]]) for (let i = 0; i < S; i++) { let s = 0; const at = j => I[i * e + clamp(j, 0, S - 1) * d]; for (let j = -w; j <= w; j++) s += at(j); for (let j = 0; j < S; j++) { O[i * e + j * d] = s / (2 * w + 1); s += at(j + w + 1) - at(j - w); } } }
  const step = 1 / k, light = new Float32Array(S * S), sx = Math.sqrt(1 - D3_SUN[1] ** 2) / D3_SUN[1]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = y * S + x, h = H[o], hx = (H[y * S + Math.min(S - 1, x + 1)] - H[y * S + Math.max(0, x - 1)]) / (2 * step), hy = (H[Math.min(S - 1, y + 1) * S + x] - H[Math.max(0, y - 1) * S + x]) / (2 * step), key = clamp((1 + 0.5 * sx * hx) / Math.sqrt(1 + 0.25 * (hx * hx + hy * hy)), 0.15, 1.7);
    let lit = 1; for (let d = 1; d < 30 && x - d >= 0; d++) { const q = H[o - d] - h - d * step * TAN; if (q > 0) { lit = Math.min(lit, clamp(1 - q / 0.02)); if (lit <= 0) break; } }
    light[o] = 0.34 * Math.exp(-Math.max(0, soft[o] - h) / 0.07) + 0.72 * key * lit;
  }
  let sum = 0; for (let i = 0; i < light.length; i++) sum += light[i]; const mean = sum / light.length; void outside; void SOLO; void cloverAt; void half;
  return { mean, at(x, y) { const c = [0, 0, 0]; let w = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const o = (y * ss + j) * S + x * ss + i, l = light[o] / mean; w += W[o] / (ss * ss); for (let q = 0; q < 3; q++) c[q] += T[3 * o + q] * l / (ss * ss); } return [...c, w]; } };
}
