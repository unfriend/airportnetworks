// The park's ground: two pictures about the spot (P1, 512 m wide, half a metre a texel; P2, 64 m, 12 cm), a repeating one of
// turf from above, and the mesh of rings that carries them. The pictures' alpha is the park's still sun: every tree's shadow is its own leaves'
// (the cards of its mesh thrown down along the sun, each as full as the leaf picture says), so it is dappled as the crown is.
import { TAU, D3_SUN, clamp, mix, mix3, smooth, rng, noise3, fbm, mul } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { covers } from './park-leaf.mjs';
import { outside, avenue, path, WHEEL, SOLO, woodTo } from './park-place.mjs';
import { PL } from '../sets/places.js';

const AV = PL.avenue;

const n3 = noise3(311), f = (e, n, l, o = 3, s = 0) => fbm(n3, e / l + s, n / l, 0.37 + s, o);   // -1..1
// the lawn's own colours, linear. GRASS is what the lawn is on the whole: sets/blanket.js and body.js take it as uGround
export const GRASS = [0.108, 0.176, 0.042], C = { lush: [0.070, 0.150, 0.030], dry: [0.200, 0.205, 0.070], clover: [0.078, 0.156, 0.044], worn: [0.270, 0.205, 0.120], litter: [0.080, 0.062, 0.034], wood: [0.050, 0.082, 0.024], sand: [0.42, 0.34, 0.23], far: [0.10, 0.19, 0.045] };
// the ground's colour at a place; fine: how small a thing may be to show, metres (a coarse picture is the fine one's mean)
// the wood from above: round crowns (the nearest strewn point says which), each lit from the west, dark between them
function crowns(e, n, fine) {
  const g = n3(e / 90, n / 90, 3), base = mix3([0.056, 0.104, 0.024], [0.084, 0.124, 0.036], smooth(-0.4, 0.5, g)); if (fine > 1) return mul(base, 0.9 + 0.35 * f(e, n, 120, 2, 6));
  const T = canopy(), k = 512, at = v => ((Math.floor(v * 4) % k) + k) % k, o = 3 * (at(-n) * k + at(e)); return [0, 1, 2].map(i => Math.min(0.5, base[i] * 2 * T[o + i]));
}
export function ground(e, n, fine = 0.1) {
  const o = outside(e, n) + 7 * f(e, n, 16, 2, 5), a = avenue(e, n), r = Math.hypot(e, n), w = Math.hypot(e - WHEEL[0], n - WHEEL[1]), s = Math.hypot(e - SOLO[0], n - SOLO[1]);
  const big = f(e, n, 46, 3, 1), mid = fine > 1 ? 0 : f(e, n, 11, 3, 2), low = fine < 1 ? f(e, n, 3.1, 2, 3) : 0;
  let c = mix3(C.lush, C.dry, clamp(0.36 + 0.50 * big + 0.26 * mid + 0.10 * low)); c = mul(c, 1 + 0.10 * mid + 0.06 * low);
  // round the blanket the lawn is a little lusher and lighter, out to about eight metres: what is red there is found at once
  c = mix3(c, mul(GRASS, 1.10), 0.72 * smooth(11, 4.5, r + 1.6 * f(e, n, 4, 2, 27)));
  // flowers as a light bloom in drifts
  const bloom = smooth(0.12, 0.5, f(e, n, 13, 2, 31)) * smooth(-2, -14, o); c = mix3(c, [0.55, 0.55, 0.46], bloom * 0.03);
  // the rim: rough grass, unmown, darker and duller, eight to fourteen metres of it with a torn border
  c = mix3(c, mul(mix3([0.090, 0.128, 0.040], [0.120, 0.122, 0.050], clamp(0.5 + 0.8 * mid)), 1 + 0.25 * low), 0.85 * smooth(-15, -8, o + 7 * f(e, n, 9, 3, 41)));

  // worn: the paths, the ring under the great tree, and where a hundred people sat down
  const p = path(e, n) + 0.9 * f(e, n, 3.2, 2, 11), worn = Math.max(0.92 * smooth(1.25, 0.35, p), 0.35 * smooth(2.6, 0.9, p)); c = mix3(c, C.dry, 0.55 * smooth(4.5, 1.2, p)); c = mix3(c, mul(C.worn, 1 + 0.25 * low), worn);
  c = mix3(c, mix3(C.litter, C.wood, 0.45 + 0.4 * low), 0.80 * smooth(6.8, 2.2, s + 2.2 * f(e, n, 2.6, 2, 12)));
  // the wood's floor, from a rough edge on; a little further in the wood as it is from above, crown by crown: the trees that stand there in the round are its tallest
  const edge = smooth(-3, 10, o); if (edge > 0) { const floor = mix3(mul(C.wood, 0.95 + 0.5 * mid + 0.3 * low), C.litter, 0.30 + 0.3 * f(e, n, 7, 2, 13)), top = crowns(e, n, fine); c = mix3(c, mix3(floor, top, smooth(7, 22, o)), edge); }
  // gravel: the avenue, the wheel's place
  const g = Math.max(smooth(9.6, 8.4, Math.abs(a[1])) * smooth(-34, -24, a[0]), smooth(33, 30.5, w + 1.5 * f(e, n, 5, 2, 14))); c = mix3(c, mul(C.sand, 0.94 + 0.10 * mid + 0.14 * low), g * 0.92);
  return mix3(c, C.far, smooth(760, 1010, r + 90 * f(e, n, 150, 2, 17)));
}

// the wood's crowns alone, as shares of the wood's own colour: a picture that repeats every 128 m, seen between the trees that stand there and far off.
// Crowns as large as theirs, close together, the dark between them never black
let TOPS = null;
export function canopy() { return TOPS || (TOPS = tops(512, 128)); }
function tops(size, wide) {
  const H = new Float32Array(size * size).fill(-1), out = new Float32Array(3 * size * size).fill(0.30), mean = [0, 0, 0], r = rng(9), q = size / wide, w = v => ((v % size) + size) % size;
  const ball = (x, y, h, R, tone, red) => { for (let j = Math.floor(y - R); j <= y + R; j++) for (let i = Math.floor(x - R); i <= x + R; i++) { const u = (i - x) / R, v = (j - y) / R, e = u * u + v * v; if (e >= 1) continue; const z = h + R * Math.sqrt(1 - e), o = w(j) * size + w(i); if (z <= H[o]) continue; H[o] = z; const l = tone * clamp(0.62 - 0.42 * u + 0.24 * Math.sqrt(1 - e) - 0.08 * v, 0.30, 1.4) * (0.86 + 0.28 * r()); out[3 * o] = l * red; out[3 * o + 1] = l; out[3 * o + 2] = l * (1.5 - 0.5 * red); } };
  for (let t = 0; t < 250; t++) { const x = r() * size, y = r() * size, R = (5.4 + 3.0 * r()) * q, h = 26 * r(), tone = 0.72 + 0.42 * r(), red = 0.88 + 0.30 * r(); for (let k = 0; k < 34; k++) { const a = k * 2.39996 + r(), d = Math.sqrt((k + 0.4) / 34); ball(x + R * d * Math.cos(a), y + R * d * Math.sin(a), h + R * 0.9 * (1 - d * d), R * (0.19 + 0.12 * r()), tone * (0.82 + 0.24 * (1 - d * d) - 0.12 * d * Math.cos(a)), red); } }
  for (let i = 0; i < out.length; i++) mean[i % 3] += out[i] / (size * size);
  for (let i = 0; i < out.length; i++) out[i] = Math.min(1, out[i] * 0.46 / mean[i % 3]); return out;
}
// a lawn as it is at the size of a step, as shares of its colour (a half: as it is): cushions of moss and fescue, rounds of clover, dry places with an edge, daisies in troops, every
// one lit from the west. It repeats every 16 m, so nothing in it is large or loud enough to be known again; 512 texels, 3 cm each
let SWARD = null; const SW = { n: 512, wide: 16 };
export function sward(e, n) { const T = swards(), k = SW.n, w = v => ((Math.floor(v * k / SW.wide) % k) + k) % k, o = 3 * (w(-n) * k + w(e)); return [T[o], T[o + 1], T[o + 2]]; }
export function swards() {
  if (SWARD) return SWARD; const { n: N, wide } = SW, r = rng(414), H = new Float32Array(N * N), C = new Float32Array(3 * N * N).fill(1), px = N / wide, w = v => ((Math.round(v) % N) + N) % N;
  const blob = (x, y, R, fn) => { const q = Math.ceil(R * 1.35); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const a = Math.atan2(j, i), d = Math.hypot(i, j) / R; fn(w(y + j) * N + w(x + i), d, a); } };
  // cushions: a soft bump each, thousands, the small on the large
  for (const [n, a, b, h] of [[900, 0.16, 0.42, 1.0], [5200, 0.055, 0.15, 0.55], [15000, 0.03, 0.06, 0.32]]) for (let k = 0; k < n; k++) { const R = (a + (b - a) * r() ** 2) * px, s = h * (0.4 + 0.6 * r()), ph = r() * TAU, sx = 0.7 + 0.6 * r(); blob(r() * N, r() * N, Math.max(1, R), (o, d, g) => { const e = d * (1 + 0.18 * Math.cos(3 * g + ph)) * (Math.abs(Math.cos(g)) * (sx - 1) + 1); if (e < 1) H[o] += s * (1 - e * e) ** 2 * R / px * 2.6; }); }
  // clover: rounds of a cooler, darker green with a soft torn rim; dry patches; small bare ones
  const patch = (n, a, b, col, deep) => { for (let k = 0; k < n; k++) { const R = (a + (b - a) * r()) * px, p1 = r() * TAU, p2 = r() * TAU, m = col.map(v => v * (0.96 + 0.08 * r())); blob(r() * N, r() * N, R, (o, d, g) => { const e = d * (1 + 0.16 * Math.cos(2 * g + p1) + 0.12 * Math.cos(5 * g + p2)), f = deep * smooth(1.0, 0.72, e + 0.35 * (r() - 0.5)); for (let c = 0; c < 3; c++) C[3 * o + c] = mix(C[3 * o + c], m[c], f); }); } };
  patch(34, 0.25, 0.85, [0.74, 0.92, 1.05], 0.60); patch(30, 0.2, 0.7, [1.32, 1.12, 1.18], 0.5); patch(60, 0.1, 0.28, [0.72, 0.82, 0.76], 0.6); patch(46, 0.1, 0.35, [1.05, 1.18, 0.85], 0.7);
  for (let k = 0; k < 26; k++) { const x = r() * N, y = r() * N; for (let j = 0; j < 22; j++) { const a = r() * TAU, q = 0.7 * px * Math.sqrt(r()), o = w(y + q * Math.sin(a)) * N + w(x + q * Math.cos(a)); for (let c = 0; c < 3; c++) C[3 * o + c] = [2.6, 2.1, 3.4][c]; } }
  const out = new Float32Array(3 * N * N), mean = [0, 0, 0]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x, g = H[y * N + w(x + 1)] - H[y * N + w(x - 1)], l = clamp(1 + 1.1 * g, 0.72, 1.3) * (0.90 + 0.20 * r()); for (let c = 0; c < 3; c++) { out[3 * o + c] = l * C[3 * o + c]; mean[c] += out[3 * o + c] / (N * N); } }
  for (let i = 0; i < out.length; i++) out[i] = clamp(out[i] * 0.5 / mean[i % 3]); return (SWARD = out);
}

// ---- shadows ----
// a square of the ground, k texels a side, the light that reaches each: shade(m, place) throws a mesh down on it
export class Shade {
  constructor(half, k) { this.half = half; this.k = k; this.T = new Float32Array(k * k).fill(1); this.A = new Float32Array(k * k).fill(1); this.sx = -D3_SUN[0] / D3_SUN[1]; this.sz = -D3_SUN[2] / D3_SUN[1]; }
  // place: { e, n, yaw, s, tall }; leaf(part): whether a triangle is cut out by the leaf picture; thru: what a leaf lets by
  cast(m, t, { leafy = p => p === 2, thru = 0.22, core = 0.35, low = -9 } = {}) {
    const { half, k, T } = this, P = m.pos, q = k / (2 * half), c = Math.cos(t.yaw || 0), s = Math.sin(t.yaw || 0), S = t.s || 1, G = (i) => { const x = P[3 * i] * S, y = P[3 * i + 1] * S * (1 + (t.tall || 0)), z = P[3 * i + 2] * S, X = x * c + z * s, Z = -x * s + z * c, h = Math.max(0, y); return [(t.e + X + h * this.sx + half) * q, (-t.n + Z + h * this.sz + half) * q, y]; };
    for (let b = 0; b < m.idx.length; b += 3) {
      const v = [m.idx[b], m.idx[b + 1], m.idx[b + 2]], [A, B, D] = v.map(G); if (Math.max(A[2], B[2], D[2]) < low) continue; const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], D[0]))), x1 = Math.min(k - 1, Math.ceil(Math.max(A[0], B[0], D[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], D[1]))), y1 = Math.min(k - 1, Math.ceil(Math.max(A[1], B[1], D[1]))); if (x0 > x1 || y0 > y1) continue;
      const den = (B[1] - D[1]) * (A[0] - D[0]) + (D[0] - B[0]) * (A[1] - D[1]); if (Math.abs(den) < 1e-9) continue; const cut = m.uv && leafy(m.kind[4 * v[0]]);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, a = ((B[1] - D[1]) * (X - D[0]) + (D[0] - B[0]) * (Y - D[1])) / den, g = ((D[1] - A[1]) * (X - D[0]) + (A[0] - D[0]) * (Y - D[1])) / den, h = 1 - a - g; if (a < 0 || g < 0 || h < 0) continue; let o = 1; if (cut) o = covers(a * m.uv[2 * v[0]] + g * m.uv[2 * v[1]] + h * m.uv[2 * v[2]], a * m.uv[2 * v[0] + 1] + g * m.uv[2 * v[1] + 1] + h * m.uv[2 * v[2] + 1]) > 0.42 ? 1 : 0; if (o) T[y * k + x] *= cut ? thru : m.uv && m.kind[4 * v[0]] === 1 ? core : 0.02; }
    }
  }
  // the sky a crown takes from the ground under it
  under(e, n, r, deep) { const { half, k, A } = this, q = k / (2 * half), x = (e + half) * q, y = (half - n) * q, R = r * 1.5 * q; for (let j = Math.max(0, Math.floor(y - R)); j < Math.min(k, y + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(k, x + R); i++) A[j * k + i] *= 1 - deep * Math.exp(-(((i - x) ** 2 + (j - y) ** 2) / (r * r * q * q)) * 1.6); }
  // the sun is half a degree wide: evened out over w texels (three times a box: near enough round)
  soft(w) { const { k } = this; let a = this.T, b = new Float32Array(k * k); for (let q = 0; q < 2; q++) for (const [d, o] of [[1, k], [k, 1]]) { for (let i = 0; i < k; i++) { let s = 0; const at = j => a[i * o + clamp(j, 0, k - 1) * d]; for (let j = -w; j <= w; j++) s += at(j); for (let j = 0; j < k; j++) { b[i * o + j * d] = s / (2 * w + 1); s += at(j + w + 1) - at(j - w); } } [a, b] = [b, a]; } this.T = a; return this; }
  at(e, n) { const { half, k, T, A } = this, x = clamp((e + half) / (2 * half) * k - 0.5, 0, k - 1.001), y = clamp((half - n) / (2 * half) * k - 0.5, 0, k - 1.001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, g = Q => mix(mix(Q[j * k + i], Q[j * k + i + 1], u), mix(Q[(j + 1) * k + i], Q[(j + 1) * k + i + 1], u), v); return [g(T), g(A)]; }
}

// ---- turf from above: short close blades, their tips towards you, darker between; it repeats, and holds nothing larger than a hand ----
export function turf(size = 512, wide = 1.3) {
  const SS = 2, W = size * SS, col = new Float32Array(3 * W * W), r = rng(808), k = W / wide, n3 = noise3(23); for (let i = 0; i < W * W; i++) { col[3 * i] = 0.21; col[3 * i + 1] = 0.21; col[3 * i + 2] = 0.19; }
  // (they lie mostly one way, turning slowly: a lawn and not hay; tighter whorls make knots that the eye finds again in every repeat)
  const lay = (x, y) => { const a = x / W * TAU, b = y / W * TAU; return 2.2 * n3(1.6 * Math.cos(a), 1.6 * Math.sin(a), 1.6 * Math.cos(b)) + 2.2 * n3(1.6 * Math.sin(b), 1.6 * Math.cos(a), 5 + 1.6 * Math.sin(a)); };
  const N = 30000; for (let q = 0; q < N; q++) {
    const lift = q / N, x0 = r() * W, y0 = r() * W, a = 0.9 * lay(x0, y0) + 2.6 * (r() - 0.5), L = (0.012 + 0.022 * r()) * k, w0 = (0.0015 + 0.0011 * r()) * k, bend = (r() - 0.5) * 1.2, b = (0.34 + 0.24 * lift) * (0.84 + 0.32 * r()), dry = r() < 0.025, t = dry ? [1.35, 1.08, 0.85] : [0.94 + 0.16 * r(), 1, 0.88 + 0.2 * r()], side = r() < 0.5 ? -1 : 1, n = Math.ceil(L * 1.3);
    for (let i = 0; i < n; i++) { const u = i / n, g = a + bend * u, x = x0 + Math.cos(g) * u * L, y = y0 + Math.sin(g) * u * L, w = w0 * (1 - u ** 2.2) + 0.3, nx = -Math.sin(g), ny = Math.cos(g); for (let v = -Math.ceil(w); v <= Math.ceil(w); v++) { if (Math.abs(v) > w) continue; const X = ((Math.round(x + nx * v) % W) + W) % W, Y = ((Math.round(y + ny * v) % W) + W) % W, o = 3 * (Y * W + X), s = b * (0.62 + 0.52 * u) * (1 + 0.14 * side * v / w); for (let c = 0; c < 3; c++) col[o + c] = s * t[c]; } }
  }
  const out = new Float32Array(3 * size * size), mean = [0, 0, 0]; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) s += col[3 * ((y * SS + j) * W + x * SS + i) + c]; s /= SS * SS; out[3 * (y * size + x) + c] = s; mean[c] += s / (size * size); }
  // nothing broader than a few centimetres may differ from place to place, or the repeat shows as a pattern: each texel against the mean round it
  const q = Math.round(0.03 * size / wide), L = new Float32Array(size * size), T = new Float32Array(size * size), B = new Float32Array(size * size), at = v => ((v % size) + size) % size; for (let i = 0; i < L.length; i++) L[i] = (out[3 * i] + out[3 * i + 1] + out[3 * i + 2]) / (mean[0] + mean[1] + mean[2]);
  for (const [A, D, dx] of [[L, T, 1], [T, B, 0]]) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let s = 0; for (let k = -q; k <= q; k++) s += dx ? A[y * size + at(x + k)] : A[at(y + k) * size + x]; D[y * size + x] = s / (2 * q + 1); }
  for (let i = 0; i < out.length; i++) out[i] = clamp(out[i] * 0.5 / mean[i % 3] / B[Math.floor(i / 3)]); return out;
}

// ---- the mesh: rings about the spot, wider as they go. from r0 (0: a middle point) to r1; the rims' numbers of sides given, so that
// neighbours share every corner. thick 0 where the picture holds, 1 where the vertex's own colour does ----
export function rings(radii, sides, wood) {
  const p = [], id = radii.map((r, j) => { const n = r ? sides[j] : 1, a = []; for (let i = 0; i < n; i++) { const w = i / n * TAU; a.push(p.length); p.push([r * Math.sin(w), 0, -r * Math.cos(w)]); } return a; }), idx = [];
  for (let j = 0; j + 1 < id.length; j++) { const a = id[j], b = id[j + 1], n = b.length, k = a.length, tri = (x, y, z) => { const [A, B, C2] = [p[x], p[y], p[z]], up = (B[2] - A[2]) * (C2[0] - A[0]) - (B[0] - A[0]) * (C2[2] - A[2]); up > 0 ? idx.push(x, y, z) : idx.push(x, z, y); }; if (k === 1) { for (let i = 0; i < n; i++) tri(a[0], b[i], b[(i + 1) % n]); continue; } if (n === k) { for (let i = 0; i < n; i++) { const m = (i + 1) % n; if ((i + j) % 2) { tri(a[i], b[i], b[m]); tri(a[i], b[m], a[m]); } else { tri(a[i], b[i], a[m]); tri(a[m], b[i], b[m]); } } } else for (let i = 0; i < k; i++) { const m = (i + 1) % k; tri(a[i], b[2 * i], b[2 * i + 1]); tri(a[i], b[2 * i + 1], a[m]); tri(a[m], b[2 * i + 1], b[(2 * i + 2) % n]); } }
  const n = p.length, m = mesh(p.flat(), idx, { nrm: p.flatMap(() => [0, 1, 0]) });
  for (let i = 0; i < n; i++) { const e = p[i][0], q = -p[i][2], r = Math.hypot(e, q), c = ground(e, q, r > 180 ? 2 : 0.5); m.col.set(c, 3 * i); m.thick[i] = smooth(236, 254, r); m.kind[4 * i + 1] = Math.round(255 * (wood ? smooth(236, 254, r) * smooth(woodTo(e, q) + 10, woodTo(e, q) - 95, r) : !radii[0] ? 1 - 0.75 * smooth(17, 30, r) : 0.25 + 0.75 * smooth(30, 46, r))); m.rough[i] = 1; m.sun[i] = 1; }
  if (wood) avenueOn(m); m.thickMax = 1; return m;
}
// the avenue past the first picture: a strip of gravel, a hand over the ground
function avenueOn(m) {
  const b = AV.bearing * Math.PI / 180, d = [Math.sin(b), Math.cos(b)], S = [], I = [], n0 = m.pos.length / 3; let k = 0; for (let t = 60; t <= 800; t += 74) { for (const q of [-1, 1]) { const o = AV.from + t; S.push([AV.points[0][0] + d[0] * o + d[1] * 9 * q, 0.5, -(AV.points[0][1] + d[1] * o - d[0] * 9 * q)]); } if (t > 60) { const a = n0 + k; I.push(a - 2, a - 1, a, a, a - 1, a + 1); } k += 2; }
  const A = (o, L, T) => { const r = new T(o.length + L.length); r.set(o); r.set(L, o.length); return r; }, n = S.length, f = (c, v) => Array(n * c).fill(v); const e = mesh(S.flat(), I.map(i => i - n0), { nrm: S.flatMap(() => [0, 1, 0]) }); const up = e.pos, P = i => [up[3 * i], up[3 * i + 2]], [x, y, z] = I.slice(0, 3).map(i => P(i - n0)), flip = (y[1] - x[1]) * (z[0] - x[0]) - (y[0] - x[0]) * (z[1] - x[1]) < 0; if (flip) for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
  m.pos = A(m.pos, S.flat(), Float64Array); m.nrm = A(m.nrm, S.flatMap(() => [0, 1, 0]), Float32Array); m.col = A(m.col, S.flatMap(() => mul(C.sand, 0.86)), Float32Array); for (const [c, v] of [['rough', 1], ['ao', 0.8], ['sun', 0.8], ['thick', 1], ['pig', 0]]) if (m[c]) m[c] = A(m[c], f(m[c].length / n0, v), Float32Array); m.kind = A(m.kind, f(4, 0), Uint8Array); m.idx = A(m.idx, I, Uint32Array); for (const c of Object.keys(m)) if (ArrayBuffer.isView(m[c]) && c !== 'idx' && m[c].length % (n0 + n)) delete m[c];
}
export const steps = (a, b, g) => { const n = Math.max(1, Math.round(Math.log(b / a) / Math.log(g))); return Array.from({ length: n + 1 }, (_, i) => a * (b / a) ** (i / n)); };
