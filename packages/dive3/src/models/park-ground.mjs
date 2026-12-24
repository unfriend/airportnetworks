// The park's ground: two pictures about the spot (P1, 512 m wide, half a metre a texel; P2, 88 m, 14 cm), a repeating one of
// turf from above, and the mesh of rings that carries them. The pictures' alpha is the park's still sun: every tree's shadow is its own leaves'
// (the cards of its mesh thrown down along the sun, each as full as the leaf picture says), so it is dappled as the crown is.
import { TAU, clamp, mix, mix3, smooth, rng, noise3, fbm, mul } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { covers } from './park-leaf.mjs';
import { outside, avenue, path, trees, tintOf, HIGH, WHEEL, SOLO } from './park-place.mjs';
import { parkEdge, way, roof, west, PLAN, BOX } from './park-map.mjs';
import { houses } from './park-fair.mjs';

const n3 = noise3(311), f = (e, n, l, o = 3, s = 0) => fbm(n3, e / l + s, n / l, 0.37 + s, o), T3 = (a, b, x) => smooth(a, b, x);   // -1..1
// the lawn's own colours, linear. GRASS is what the lawn is on the whole: sets/blanket.js and body.js take it as uGround
export const GRASS = [0.108, 0.176, 0.042], C = {
  lush: [0.066, 0.138, 0.026], mown: [0.132, 0.196, 0.046], dry: [0.232, 0.214, 0.086], rough: [0.092, 0.122, 0.036], straw: [0.256, 0.236, 0.104], clover: [0.066, 0.140, 0.046],
  worn: [0.226, 0.192, 0.130], litter: [0.080, 0.062, 0.034], wood: [0.050, 0.076, 0.023], gravel: [0.262, 0.240, 0.172], road: [0.142, 0.140, 0.112], paving: [0.194, 0.186, 0.146], rail: [0.112, 0.102, 0.078], park: [0.122, 0.158, 0.050], field: [0.205, 0.202, 0.076],
};
// ---- our own meadow ----
// where it is mown, 0 to 1: the middle, where people lie; round it, and in a few islands, the grass stands high until July. A mower's path leads through
const ISLES = [[31, 27, 15, 7, 0.5], [-20, 33, 11, 6, -0.3], [24, -36, 17, 7, -0.35], [-27, -33, 13, 8, 0.6], [58, -8, 12, 7, 1.2], [-70, 36, 16, 9, 0.2], [66, 62, 19, 9, -0.6], [2, -66, 22, 9, 0.15], [82, -78, 24, 13, 0.7], [-72, -72, 20, 11, -0.8]];
export function high(e, n) {
  const w = 3.4 * f(e, n, 8, 2, 41) + 1.3 * f(e, n, 2.3, 2, 42); let k = T3(-27, -17, outside(e, n) + 9 * f(e, n, 24, 2, 5) + w);
  for (const [x, y, a, b, t] of ISLES) { const c = Math.cos(t), s = Math.sin(t), u = ((e - x) * c + (n - y) * s) / a, v = (-(e - x) * s + (n - y) * c) / b, d = (Math.hypot(u, v) - 1) * b; k = Math.max(k, T3(0.7, -0.7, d + w)); }
  return k * T3(1.2, 2.2, path(e, n)) * T3(6.5, 9, Math.hypot(e, n));
}
// clover in rounds and drifts, daisies in troops: how much of each a place has
// (the clover: rounds a hand to two metres wide, by two noises of its own sizes, nowhere bound to the turf's repeat)
export const cloverAt = (e, n) => T3(0.17, 0.30, 0.62 * f(e, n, 1.9, 2, 7) + 0.50 * f(e, n, 0.62, 2, 71) + 0.40 * f(e, n, 11, 2, 8)) * (1 - high(e, n)) * T3(0.7, 1.3, path(e, n)), daisyAt = (e, n) => T3(0.05, 0.42, f(e, n, 4.6, 3, 31)) * T3(-0.25, 0.25, f(e, n, 21, 2, 32)) * (1 - high(e, n));
// round the place where we come down, 3 to 20 m off: two long drifts of daisies and one of last week's leaves, blown together by the west wind along the shade of the great tree
const along = (e, n, x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), u = (e - x) * c + (n - y) * s, v = -(e - x) * s + (n - y) * c + 0.9 * Math.sin(0.7 * u); return Math.exp(-((u / l) ** 2) - (v / w) ** 2); };
export const daisies = (e, n) => Math.max(daisyAt(e, n), clamp(1.5 * Math.max(along(e, n, -5.4, -1.6, 0.35, 4.6, 1.3), along(e, n, 7.0, 6.6, -0.5, 5.2, 1.6), along(e, n, 2.6, -4.9, 0.1, 3.4, 0.8), along(e, n, -13, -4.4, 0.5, 6, 1.7)) * T3(-0.35, 0.25, f(e, n, 1.5, 2, 33))) * (1 - high(e, n)) * T3(2.2, 3.0, Math.hypot(e, n)));
export const leavesAt = (e, n) => clamp(Math.max(along(e, n, -1.5, 9.6, 0.12, 8.5, 1.5), 0.55 * along(e, n, -8.6, 9.0, -0.2, 5, 2.6), 0.55 * along(e, n, 5.6, -3.0, 0.4, 3.2, 0.8)) * T3(-0.45, 0.35, f(e, n, 1.3, 2, 35))) * T3(2.4, 3.4, Math.hypot(e, n));
function lawn(e, n, fine) {
  const big = f(e, n, 46, 2, 1), six = f(e, n, 6.5, 2, 2), two = fine > 3 ? 0 : f(e, n, 2.1, 2, 3), small = fine > 0.6 ? 0 : f(e, n, 0.62, 2, 4), r = Math.hypot(e, n), up = high(e, n);
  // tone at three sizes, and the mower's bands, a little lighter and a little darker, that turn with the meadow
  const band = Math.sin((Math.hypot(e + 210, n - 160) + 3 * f(e, n, 40, 1, 9)) * Math.PI / 1.9), dry = T3(0.05, 0.62, f(e, n, 17, 3, 21) + 0.35 * six + 0.16 * two) * mix(0.35, 1, T3(6, 18, r));
  let c = mix3(C.lush, C.mown, clamp(0.62 + 0.42 * big + 0.34 * six + 0.20 * two)); c = mix3(c, C.dry, (0.20 + 0.40 * T3(-0.25, 0.35, f(e, n, 70, 2, 23))) * dry);
  c = mul(c, 1 + (fine > 1.4 ? 0 : (0.055 + 0.055 * T3(60, 30, r) * T3(2.5, 5, r)) * clamp(2.4 * band, -1, 1) * T3(0.45, 0.1, up)) + 0.17 * two + 0.24 * small);
  c = mix3(c, [0.62, 0.62, 0.52], 0.030 * daisyAt(e, n) * T3(6, 16, r) + 0.055 * T3(24, 18, r) * daisies(e, n)); c = mix3(c, [0.235, 0.120, 0.040], 0.16 * T3(24, 18, r) * leavesAt(e, n));   // (the clover: coded, park-meadow.mjs)
  // round the blanket the lawn is a little lusher and lighter, out to about eight metres: what is red there is found at once
  c = mix3(c, [0.100, 0.188, 0.040].map(v => v * (1.06 + 0.40 * two + 0.34 * small)), 0.45 * T3(11, 4, r + 1.6 * f(e, n, 4, 2, 27)));
  // (trodden round the wool where they came and sat down: a little flatter, yellower, uneven)
  if (r < 5) c = mix3(c, mul(C.mown, 1.12 + 0.2 * small), 0.5 * T3(0.9, 0.2, Math.hypot(Math.max(Math.abs(e) - 1.05, 0), Math.max(Math.abs(n) - 0.75, 0)) + 0.5 * f(e, n, 1.3, 2, 61)) * T3(4.4, 2.4, r + 0.8 * two));
  // (the high grass: green in its hollows, straw where the heads stand thick, by stands two to four metres wide, and ragged at its edge: from the air a meadow, no stain)
  if (up > 0) { const st = f(e, n, 3.6, 3, 43), heads = T3(-0.30, 0.42, st + 0.35 * f(e, n, 13, 2, 44)), t = mul(mix3(C.rough, C.straw, 0.02 + mix(0.24, 0.15, T3(38, 56, r)) * heads), 1.06 + 0.30 * T3(-0.4, 0.4, st) + 0.42 * two + 0.30 * small); c = mix3(c, t, 0.84 * T3(0.02, 0.95, up + 0.62 * two + 0.30 * st)); }
  return c;
}
// the paved ground, and the green of the real plan
const KIND = { a: 'road', b: 'paving', g: 'gravel', r: 'rail' };
// how much of the ground within d metres of a place is paved, 0 to 1 (its edge: worn grass, a ragged rim, dust and leaves along it)
const RIM = [[1, 0], [-.5, .87], [-.5, -.87], [.5, .87], [-1, 0], [.5, -.87]], by = (e, n, d) => { let k = 0; for (const [x, y] of RIM) if (way(e + d * x, n + d * y)) k += 1 / 6; return k; };
function paved(w, e, n, fine) {
  const lin2 = w.c.map(v => v * v), m = 0.3 * lin2[0] + 0.6 * lin2[1] + 0.1 * lin2[2], k = 1 + 0.10 * f(e, n, 5, 2, 14) + (fine < 1 ? 0.06 * f(e, n, 0.9, 2, 15) : 0);
  if (w.k === 's') { const red = w.c[0] > w.c[2] + 0.08, blue = w.c[2] > w.c[0] + 0.08; return mul(red ? [0.330, 0.128, 0.060] : blue ? [0.060, 0.120, 0.235] : [0.120, 0.170, 0.060], k); }
  // asphalt: mended in long patches, paler where feet and wheels have worn it, dusty at its rim; gravel: trodden pale in the middle, with a little green coming through
  const c = C[KIND[w.k]], p = f(e, n, 26, 2, 81), q = f(e, n, 7, 2, 82), rim = 1 - by(e, n, 2.6), s = fine < 1.4 ? f(e, n, 1.3, 2, 83) : 0, mend = w.k === 'a' && f(e, n, 13, 1, 84) > 0.34 ? 0.74 : 1;
  let g = mul(mix3(c, mul(c, clamp(m / 0.16, 0.62, 1.35)), 0.4), k * mend * (1 + 0.16 * p + 0.10 * q + 0.10 * s)); if (w.k === 'g') g = mix3(g, C.park, 0.30 * T3(0.05, 0.5, q + 0.4 * s));
  return mix3(g, mix3(C.worn, C.park, clamp(0.45 + 0.9 * q + 0.5 * s)), (w.k === 'r' ? 0.3 : 0.75) * T3(0.10, 0.55, rim + 0.30 * s + 0.12 * q));
}
export function ground(e, n, fine = 0.1) {
  const o = outside(e, n), d = Math.hypot(e, n), w0 = Math.hypot(e - WHEEL[0], n - WHEEL[1]), s = Math.hypot(e - SOLO[0], n - SOLO[1]); let c;
  const jag = 7 * f(e, n, 16, 2, 5) + (fine < 2 ? 1.5 * f(e, n, 2.4, 2, 6) : 0);
  if (o + jag < 10) c = lawn(e, n, fine);
  if (o + jag > -3) {
    // under the trees: litter and shade plants; between them, where the plan is open, the green of a town park, lighter where the picture is
    const cov = west(e, n) > -8 ? 0.35 : PLAN.cover(e, n), big = f(e, n, 60, 2, 61), mid = f(e, n, 9, 2, 62), low = fine > 2 ? 0 : f(e, n, 2.2, 2, 63), tone = west(e, n) > -8 ? 0.5 : PLAN.tone(e, n), belt = T3(66, 48, o);
    let g = mix3(C.wood, C.litter, 0.35 + 0.3 * mid); const open = mix3(mix3(mul(C.park, 0.72), C.park, clamp(0.55 + 0.5 * mid + 0.4 * big)), C.field, clamp(1.5 * (tone - 0.42) + 0.45 * big + 0.25 * mid)); g = mix3(g, open, (1 - 0.85 * belt) * T3(0.62, 0.25, cov)); g = mul(g, 1 + 0.10 * mid + 0.12 * low);
    c = c ? mix3(c, g, T3(-3, 10, o + jag)) : g;
  }
  // worn: the paths, the ring under the great tree
  const p = path(e, n), pw = p + 0.55 * f(e, n, 2.2, 2, 11) + (fine < 0.5 ? 0.12 * f(e, n, 0.35, 2, 12) : 0), worn = Math.max(0.94 * T3(0.62, 0.18, pw), 0.42 * T3(1.9, 0.5, pw)); if (worn > 0) { c = mix3(c, C.dry, 0.5 * T3(3.2, 0.8, pw)); c = mix3(c, mul(C.worn, 1 + 0.16 * f(e, n, 1.7, 2, 16)), worn); }
  c = mix3(c, mix3(C.litter, C.wood, 0.45 + 0.4 * f(e, n, 3.1, 2, 3)), 0.80 * T3(6.8, 2.2, s + 2.2 * f(e, n, 2.6, 2, 12)));
  if (o > -2 && w0 > 30) { const w = way(e, n); if (w && T3(-2, 6, o) > 0.5 * (1 + f(e, n, 6, 2, 18))) c = paved(w, e, n, fine); else if (w) c = mix3(c, C.worn, 0.4); if (!w) { const k = T3(-2, 6, o) * by(e, n, 1.7); if (k > 0) c = mix3(c, C.worn, 0.62 * k * (0.7 + 0.8 * f(e, n, 2.6, 2, 86))); } if (!w && roof(e, n)) c = mul(C.paving, 0.7); }
  // gravel: the wheel's place
  c = mix3(c, mul(C.gravel, 0.96 + 0.10 * f(e, n, 6, 2, 17)), 0.94 * T3(33.5, 31, w0 + 1.2 * f(e, n, 5, 2, 14))); void d; return c;
}

// ---- the park from above, painted (P0): the ground, its shade, and every crown where it stands, lit from the sun's side. As a tree comes up in the round
// (sets/park.js) it covers its own picture ----
export const P0 = { w: 768, h: 640, e0: BOX.e0, n1: 688, m: (BOX.e1 - BOX.e0) / 768 };
const TANSUN = Math.sqrt(1 - D3_SUN[1] ** 2) / D3_SUN[1];
export function fromAbove(sunNear) {
  const SS = 3, W = P0.w * SS, H = P0.h * SS, m = P0.m / SS, col = new Float32Array(3 * W * H), sun = new Float32Array(W * H).fill(1), top = new Float32Array(W * H), r = rng(31), X = e => (e - P0.e0) / m, Y = n => (P0.n1 - n) / m;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = P0.e0 + (x + 0.5) * m, n = P0.n1 - (y + 0.5) * m; if (Math.hypot(e, n) > parkEdge(e, n) + 24) continue; const c = ground(e, n, 2.1), o = y * W + x; for (let k = 0; k < 3; k++) col[3 * o + k] = c[k]; }
  // shade: each crown thrown down along the sun (it comes from the west), soft; the houses' too
  const blot = (x, y, a, b, deep) => { for (let j = Math.max(0, Math.floor(y - 1.25 * b)); j <= Math.min(H - 1, y + 1.25 * b); j++) for (let i = Math.max(0, Math.floor(x - 1.25 * a)); i <= Math.min(W - 1, x + 1.25 * a); i++) { const d = Math.hypot((i + 0.5 - x) / a, (j + 0.5 - y) / b); if (d < 1.25) sun[j * W + i] *= 1 - deep * T3(1.22, 0.82, d); } };
  const L = trees(), tall = t => HIGH[t.kind] * t.s * (1 + t.tall); for (const t of L) { const h = tall(t), R = t.wide / 2, c = 0.58 * h; blot(X(t.e + c * TANSUN), Y(t.n), (0.42 * h * TANSUN + 0.6 * R) / m, 0.92 * R / m, 0.72); blot(X(t.e), Y(t.n), R / m, R / m, 0.55); }
  const fill = (P, d, f) => { const y0 = Math.floor(Y(Math.max(...P.map(p => p[1])))), y1 = Math.ceil(Y(Math.min(...P.map(p => p[1])))); for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) { const N = P0.n1 - (y + 0.5) * m, Q = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > N) !== (P[j][1] > N)) Q.push(P[i][0] + (N - P[i][1]) / (P[j][1] - P[i][1]) * (P[j][0] - P[i][0])); Q.sort((a, b) => a - b); for (let q = 0; q + 1 < Q.length; q += 2) for (let x = Math.max(0, Math.ceil(X(Q[q] + d) - 0.5)); x <= Math.min(W - 1, X(Q[q + 1] + d) - 0.5); x++) f(y * W + x); } };
  for (const h of PLAN.houses) { const S = Math.max(1, Math.round(h.h * TANSUN / 1.4)); for (let k = 1; k <= S; k++) fill(h.R[0], h.h * TANSUN * k / S, o => { sun[o] = Math.min(sun[o], 0.10); }); }
  // near the spot the true shade is there already (the wheel's too)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = P0.e0 + (x + 0.5) * m, n = P0.n1 - (y + 0.5) * m, q = Math.max(Math.abs(e), Math.abs(n)); if (q < 254) { const k = T3(252, 236, q), o = y * W + x; sun[o] = sun[o] * (1 - k) + k * sunNear(e, n)[0]; } }
  // the roofs in the sun, till the houses rise out of them (sets/park.js, Z 3.42)
  for (const h of PLAN.houses) fill(h.R[0], 0, o => { sun[o] = 0.97; });
  for (const [P, c] of houses().roofs) fill(P, 0, o => { for (let k = 0; k < 3; k++) col[3 * o + k] = c[k]; sun[o] = 0.97; });
  // the crowns, low ones first: a dozen clumps each, round, the sunny side light, the other deep; a dark rim under them
  const up = [-D3_SUN[0], D3_SUN[1], -D3_SUN[2]]; void up;
  const ball = (x, y, h, R, tint, k) => { for (let j = Math.max(0, Math.floor(y - R)); j <= Math.min(H - 1, y + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(W - 1, x + R); i++) { const u = (i + 0.5 - x) / R, v = (j + 0.5 - y) / R, q = u * u + v * v; if (q >= 1) continue; const z = Math.sqrt(1 - q), g = h + R * m * z, o = j * W + i; if (g <= top[o]) continue; top[o] = g; const nl = Math.max(0, u * D3_SUN[0] + z * D3_SUN[1] + v * D3_SUN[2]), l = k * (0.34 + 0.78 * nl / D3_SUN[1] * 0.62 + 0.10 * z); for (let c = 0; c < 3; c++) col[3 * o + c] = tint[c] * l; sun[o] = 0.92; } };
  for (const t of [...L].sort((a, b) => tall(a) - tall(b))) { const tint = tintOf(t), R = t.wide / 2, h = tall(t), x = X(t.e), y = Y(t.n), a0 = t.yaw, N = R < 2.6 ? 5 : 13; for (let k = 0; k < N; k++) { const a = a0 + k * 2.39996, d = R * 0.74 * Math.sqrt((k + 0.3) / N); ball(x + d * Math.cos(a) / m, y + d * Math.sin(a) / m, h - 0.55 * R * (d / R) ** 2 - 0.4 * R, R * (N < 6 ? 0.52 : 0.34 + 0.12 * r()) / m, tint, 0.86 + 0.28 * r()); } }
  return { at(u, v) { const x = Math.min(P0.w - 1, Math.floor(u * P0.w)), y = Math.min(P0.h - 1, Math.floor(v * P0.h)), c = [0, 0, 0]; let s = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const o = (y * SS + j) * W + x * SS + i; for (let k = 0; k < 3; k++) c[k] += col[3 * o + k] / (SS * SS); s += sun[o] / (SS * SS); } return [...c, s]; } };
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

// ---- the mesh: rings about the spot, wider as they go, from r0 (0: a middle point) to r1; the rims' numbers of sides given, so that neighbours share every
// corner. edge: the last ring runs along the park's own edge, on the city's 96 looks, and a little on under the city's ground. How much of the repeating
// picture a corner wears: aKind.y ----
export function rings(radii, sides, { edge = false, over = 2, wear = () => 1 } = {}) {
  const p = [], id = radii.map((r, j) => { const n = r ? sides[j] : 1, a = []; for (let i = 0; i < n; i++) { const w = i / n * TAU, x = Math.sin(w), y = Math.cos(w); a.push(p.length); let q = r, h = 0; if (edge) { const R = parkEdge(500 * x, 500 * y), k = (r - radii[0]) / (radii[radii.length - 1] - radii[0]); if (j === radii.length - 1) { q = R + over; h = -0.4; } else q = radii[0] + (R - radii[0]) * k; } p.push([q * x, h, -q * y]); } return a; }), idx = [];
  for (let j = 0; j + 1 < id.length; j++) { const a = id[j], b = id[j + 1], n = b.length, k = a.length, tri = (x, y, z) => { const [A, B, C2] = [p[x], p[y], p[z]], up = (B[2] - A[2]) * (C2[0] - A[0]) - (B[0] - A[0]) * (C2[2] - A[2]); up > 0 ? idx.push(x, y, z) : idx.push(x, z, y); }; if (k === 1) { for (let i = 0; i < n; i++) tri(a[0], b[i], b[(i + 1) % n]); continue; } if (n === k) { for (let i = 0; i < n; i++) { const m = (i + 1) % n; if ((i + j) % 2) { tri(a[i], b[i], b[m]); tri(a[i], b[m], a[m]); } else { tri(a[i], b[i], a[m]); tri(a[m], b[i], b[m]); } } } else for (let i = 0; i < k; i++) { const m = (i + 1) % k; tri(a[i], b[2 * i], b[2 * i + 1]); tri(a[i], b[2 * i + 1], a[m]); tri(a[m], b[2 * i + 1], b[(2 * i + 2) % n]); } }
  const n = p.length, m = mesh(p.flat(), idx, { nrm: p.flatMap(() => [0, 1, 0]) });
  for (let i = 0; i < n; i++) { m.col.set(GRASS, 3 * i); m.thick[i] = 0; m.kind[4 * i + 1] = Math.round(255 * wear(Math.hypot(p[i][0], p[i][2]))); m.rough[i] = 1; m.sun[i] = 1; }
  m.thickMax = 1; return m;
}
export const steps = (a, b, g) => { const n = Math.max(1, Math.round(Math.log(b / a) / Math.log(g))); return Array.from({ length: n + 1 }, (_, i) => a * (b / a) ** (i / n)); };
