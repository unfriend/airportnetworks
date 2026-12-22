// What one knows the city by, each made by hand about its own middle and then set on the plan: the cathedral, the town hall, the
// churches, the two museums, the palace, the towers, the stadium, the gas holders; and the bridges. Sizes are the buildings' own
// (heights from their public descriptions); shapes are simplified, windows are the shader's. Metres.
import { lin, rng, mix } from '../../../../tools/forms/math.mjs';
import { Bag, V, prism, oblong, bar, lerp, len, WALL, ROOF, FLAT, STONE, GLASS } from './city-kit.mjs';
import { ours } from './city-place.mjs';
const { PI, cos, sin, hypot, atan2, max, min, round } = Math;
const SAND = lin('#b7a98d'), PALE = lin('#d9d0bc'), DARK = lin('#4c4a4d'), GREEN = lin('#8fb3a2'), SLATE = lin('#5d6166'), ASH = lin('#a39b8c'), TILES = lin('#8d5640');
// a bag made about its own middle (x its long way), laid at a place, its long way towards a bearing
export function lay(B, b, [e, n], brg = 90, y = 0) {
  const a = (90 - brg) * PI / 180, c = cos(a), s = sin(a), o = new Bag(); Object.assign(o, b, { p: b.p.slice(), n: b.n.slice() });
  for (let i = 0; i < o.p.length; i += 3) for (const [k, dx, dz, dy] of [[o.p, e, -n, y], [o.n, 0, 0, 0]]) { const x = k[i], q = -k[i + 2]; k[i] = c * x - s * q + dx; k[i + 2] = -(s * x + c * q) + dz; k[i + 1] += dy; }
  return B.add(o);
}
const box = (B, x, n, w, d, y0, y1, col, o = {}) => prism(B, oblong([x, n], 0, w, d), y0, y1, col, { kind: STONE, ...o });
const gable = (B, x, n, w, d, H, rise, wall, roof, o = {}) => bar(B, w >= d || o.a ? oblong([x, n], 0, w, d) : oblong([x, n], PI / 2, d, w), H, rise, wall, roof, { hip: 0, ...o });
// rings of k sides one over another: rows [height, radius] ; turn: radians
function tower(B, x, n, k, rows, col, { turn = PI / k, kind = STONE, roofFrom = 1e9, roof = col, lit = 0 } = {}) {
  const P = r => Array.from({ length: k }, (_, i) => { const a = turn + 2 * PI * i / k; return [x + r * cos(a), n + r * sin(a)]; });
  for (let j = 1; j < rows.length; j++) { const [y0, r0] = rows[j - 1], [y1, r1] = rows[j], A = P(r0), C = P(r1), top = j - 1 >= roofFrom; for (let i = 0; i < k; i++) { const q = (i + 1) % k, w = len(A[i], A[q]); B.face(r1 < .05 ? [V(A[i], y0), V(A[q], y0), V([x, n], y1)] : [V(A[i], y0), V(A[q], y0), V(C[q], y1), V(C[i], y1)], top ? roof : col, top ? STONE : kind, { lit, uv: r1 < .05 ? undefined : [[0, y0], [w, y0], [w, y1], [0, y1]] }); } }
  return B;
}
const spike = (B, x, n, y, r, h, col, k = 4) => tower(B, x, n, k, [[y, r], [y + h, .01]], col);
// a dome: k sides, smooth
function dome(B, x, n, y, r, h, col, { k = 16, j = 5, flat = 1 } = {}) { return B.grid(k, j, (u, v) => { const a = 2 * PI * u, t = v * PI / 2 * .985, c = cos(t), s = sin(t); return { p: [x + r * c * cos(a), y + h * s, -(n + r * c * sin(a))], n: (l => [c * cos(a) / r / l, s / h / l, -c * sin(a) / r / l])(hypot(c / r, s / h)) }; }, col, STONE, { round: true }); }

export function cathedral() {   // x: from the west front (-) to the choir (+); south is n under 0
  const B = new Bag(), W = SAND, H = 24, half = 17.5, x0 = -48, x1 = 26, x2 = 60, up = 38;
  // the nave's walls with their buttresses
  prism(B, [[x0, -half], [x1, -half], [x1, half], [x0, half]], 0, H, W, { kind: STONE, lid: false });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = x0 + 9 + i * 11.4; if (x > 6 && x < 22) continue; box(B, x, s * (half + 1.2), 1.8, 2.8, 0, H - 2, ASH, { top: STONE }); spike(B, x, s * (half + 1.2), H - 2, 1.5, 8, ASH);
    // (its steep gables along the eaves)
    const g = x + 5.7; if (i < 5 && !(g > 6 && g < 22)) B.face([V([g - s * -4.6, s * (half + .1)], H - .1), V([g + s * -4.6, s * (half + .1)], H - .1), V([g, s * (half + .1)], H + 9)].reverse(), W, STONE); }
  // the great roof: zigzags of white, green and gold tiles on dark ones, from the eaves to the ridge
  const cols = ['#4d5a56', '#c9c7b4', '#5f7a62', '#b99b4a'].map(lin);
  for (const s of [-1, 1]) { const at = (u, v) => V([mix(x0, x1, u), s * half * (1 - v)], H + up * v), K = 9, R = 6, N = (l => [0, half / l, -s * up / l])(hypot(half, up)); for (let r = -1; r < R; r++) for (let k = 0; k < 2 * K; k++) { const u0 = k / 2 / K, u1 = (k + 1) / 2 / K, a = r + (k % 2 ? 1 : 0), b = r + (k % 2 ? 0 : 1), q = v => max(0, min(1, v / R)), F = [at(u0, q(a)), at(u1, q(b)), at(u1, q(b + 1)), at(u0, q(a + 1))]; const c = cols[[0, 1, 2, 0, 3, 0, 1][(r + 1) % 7]]; B.face(s < 0 ? F : F.reverse(), c, STONE, { nrm: N }); } }
  B.face([V([x0, half], H), V([x0, -half], H), V([x0, 0], H + up)], W, STONE).face([V([x1, -half], H), V([x1, half], H), V([x1, 0], H + up)], W.map(v => v * .9), STONE);
  // the choir, lower, hipped to the east
  const C = [[x1, -15], [x2 - 11, -15], [x2, -7], [x2, 7], [x2 - 11, 15], [x1, 15]]; prism(B, C, 0, 21, W, { lid: false }); const r0 = V([x1, 0], 48), r1 = V([x2 - 13, 0], 48), e = C.map(c => V(c, 21)), cr = lin('#6a6f60'), cg = lin('#a08a4c');
  B.face([e[0], e[1], r1, r0], cr, ROOF).face([e[4], e[5], r0, r1], cg, ROOF).face([e[1], e[2], r1], cr, ROOF).face([e[2], e[3], r1], cg, ROOF).face([e[3], e[4], r1], cr, ROOF); for (const c of C.slice(1, 5)) { spike(B, c[0], c[1], 20, 1.3, 9, ASH); }
  // the south tower: 137 m, square, then eight-sided, then the spire, its little spires about it
  const S = [13, -half - 7]; tower(B, ...S, 4, [[0, 10.6], [31, 10.2], [31, 9.6], [58, 8.8]], W); tower(B, ...S, 8, [[56, 7.4], [76, 5.9], [84, 4.6], [131, .5], [136.5, .01]], W.map(v => v * .96));
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; spike(B, S[0] + 9.6 * cos(a), S[1] + 9.6 * sin(a), 31, 1.7, 16, ASH); tower(B, S[0] + 7.6 * cos(a), S[1] + 7.6 * sin(a), 4, [[50, 1.7], [63, 1.4], [80, .01]], ASH); const b = i * PI / 2; B.face([V([S[0] + 7.4 * cos(b) - 4.4 * sin(b), S[1] + 7.4 * sin(b) + 4.4 * cos(b)], 57), V([S[0] + 7.4 * cos(b) + 4.4 * sin(b), S[1] + 7.4 * sin(b) - 4.4 * cos(b)], 57), V([S[0] + 6.4 * cos(b), S[1] + 6.4 * sin(b)], 72)].reverse(), W, STONE); }
  for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; spike(B, S[0] + 6 * cos(a), S[1] + 6 * sin(a), 74, .9, 12, ASH, 3); }
  // the north tower: never finished, its small green cap
  const Nn = [13, half + 7]; tower(B, ...Nn, 4, [[0, 10.6], [31, 10.2], [31, 9.4], [57, 8.8]], W); box(B, ...Nn, 11, 11, 57, 59, W); tower(B, ...Nn, 8, [[59, 4.6], [62, 4.6], [65, 3.8], [67, 1.4], [69, 1.1], [72, .01]], GREEN);
  // the two old towers of the west front
  for (const s of [-1, 1]) { tower(B, x0 - 1, s * 9.5, 8, [[0, 5.2], [40, 4.8], [48, 4.6], [65, .01]], ASH, { roofFrom: 2, roof: lin('#7b7568') }); }
  box(B, x0 - 3, 0, 9, 13, 0, 20, ASH); return B;
}
export function townhall() {   // x along its front, the front towards +n
  const B = new Bag(), W = lin('#bfb49d'), r = SLATE;
  for (const n of [-56, 56]) bar(B, oblong([0, n], 0, 150, 16), 26, 13, W, r, { hip: .1 }); for (const x of [-68, -24, 24, 68]) bar(B, oblong([x, 0], PI / 2, 98, 13), 24, 11, W, r, { hip: 0 });
  bar(B, oblong([0, 0], PI / 2, 98, 34), 18, 13, W, r, { hip: 0 });
  for (const x of [-68, 68]) for (const n of [-56, 56]) { box(B, x, n, 18, 19, 0, 33, W, { kind: WALL, lit: 1, lid: false }); tower(B, x, n, 4, [[33, 13], [49, .01]], r); }
  tower(B, 0, 62, 4, [[0, 11], [58, 10.4], [60, 11.4], [63, 11.4], [63, 9.6], [74, 8.8]], W); tower(B, 0, 62, 8, [[74, 6.4], [79, 5.6], [97, .5], [104, .01]], SAND); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; tower(B, 10.4 * cos(a), 62 + 10.4 * sin(a), 4, [[54, 2], [68, 1.8], [81, .01]], W); }
  for (const x of [-20, 20]) tower(B, x, 63, 4, [[0, 5], [45, 4.6], [61, .01]], W); return B;
}
export function twinspires() {   // a gothic church with two open spires: x from the front (-) to the choir
  const B = new Bag(), W = lin('#b3aa99'), r = lin('#6c5f57'); gable(B, 6, 0, 70, 17, 27, 17, W, r); gable(B, 14, 0, 17, 46, 26, 16, W, r); bar(B, oblong([6, 0], 0, 70, 30), 12, 6, W, r, { hip: 0 }); spike(B, 14, 0, 41, 1.6, 22, GREEN, 6);
  for (const s of [-1, 1]) { tower(B, -31, s * 10.5, 4, [[0, 8], [47, 7.2]], W); tower(B, -31, s * 10.5, 8, [[45, 5.2], [62, 4.6], [99, .01]], W); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; spike(B, -31 + 6.6 * cos(a), s * 10.5 + 6.6 * sin(a), 44, 1.3, 17, ASH); } } return B;
}
export function domedchurch() {   // the domed church with its two columns; front towards -x
  const B = new Bag(), W = PALE; box(B, 6, 0, 60, 40, 0, 20, W, { kind: WALL }); box(B, 8, 0, 34, 34, 20, 26, W); tower(B, 8, 0, 16, [[25, 13.5], [44, 13.5], [44, 14.6], [46, 14.6]], W); dome(B, 8, 0, 46, 13.4, 16, GREEN); tower(B, 8, 0, 8, [[61.5, 2.3], [68, 2.1], [72, .01]], GREEN);
  box(B, -26, 0, 10, 22, 0, 15, W); tower(B, -26, 0, 4, [[15, 9], [20, .01]], W, { turn: PI / 4 }); for (const s of [-1, 1]) { tower(B, -29, s * 18, 10, [[0, 3], [2, 2.3], [41, 2], [41, 2.9], [43, 2.9], [47, 1]], lin('#cfc6b0')); dome(B, -29, s * 18, 46, 1.6, 3, lin('#b99b4a'), { k: 8, j: 2 }); box(B, -24, s * 31, 14, 14, 0, 19, W, { kind: WALL }); tower(B, -24, s * 31, 4, [[19, 10], [28, 3.6], [31, .01]], GREEN); } return B;
}
export function museum() {   // x along its front
  const B = new Bag(), W = PALE, r = lin('#7d8a86'); for (const n of [-29, 29]) bar(B, oblong([0, n], 0, 168, 15), 27, 4.5, W, r, { hip: .6 }); for (const x of [-77, 77]) bar(B, oblong([x, 0], PI / 2, 44, 15), 27, 4.5, W, r, { hip: 0 }); box(B, 0, 0, 27, 50, 0, 30, W, { kind: WALL, lit: 1 });
  for (const x of [-77, 77]) for (const n of [-29, 29]) box(B, x, n, 17, 17, 0, 32, W, { kind: WALL, lit: 1 }); tower(B, 0, 14, 8, [[30, 13.5], [41, 13]], W); dome(B, 0, 14, 41, 12.4, 15, GREEN, { k: 16 }); tower(B, 0, 14, 8, [[55, 2.2], [59, 2], [64, .01]], GREEN); for (const a of [0, 1, 2, 3]) { const t = PI / 4 + a * PI / 2; tower(B, 15 * cos(t), 14 + 15 * sin(t), 8, [[30, 2.6], [38, 2.5], [42, .01]], W); } return B;
}
export function palace() {   // x along its front: a long house of many roofs
  const B = new Bag(), W = PALE; for (const [x, w, h, d, u] of [[0, 34, 21, 27, 10], [-32, 30, 16, 22, 8], [32, 30, 16, 22, 8], [-58, 22, 12, 20, 6], [58, 22, 12, 20, 6]]) bar(B, oblong([x, 0], 0, w, d), h, u, W, GREEN, { hip: .8, lit: 1 }); for (const x of [-74, 74]) { tower(B, x, 0, 8, [[0, 9.5], [15, 9.5]], W, { kind: WALL }); dome(B, x, 0, 15, 9.6, 9, GREEN, { k: 8, j: 3 }); } return B;
}
export function podtower() {   // the slim tower with its turning restaurant: 252 m
  const B = new Bag(), W = lin('#b9b5ac'); tower(B, 0, 0, 12, [[0, 6.2], [60, 4.6], [150, 3.1], [170, 3.1]], W); tower(B, 0, 0, 16, [[147, 3.2], [152, 9.5], [156, 10]], W); tower(B, 0, 0, 16, [[156, 10.2], [160, 11.4]], [.10, .12, .14], { kind: GLASS, lit: 1 }); tower(B, 0, 0, 16, [[160, 11.6], [162, 11.2], [165, 8], [166, 8.4], [170, 8.6], [171, 7], [173, 3]], W); tower(B, 0, 0, 8, [[172, 2.6], [200, 1.8], [201, 1.1], [228, .9], [229, .5], [252, .2]], lin('#a8503f')); return B;
}
// a folded glass tower; a shorter one; three winged office towers about a round hall
export function towers() {
  const B = new Bag(), G = [.055, .062, .072], P = (w, d) => [[-w / 2, -d / 2], [-w * .12, -d / 2 - 2.5], [w * .16, -d / 2 + 1], [w / 2, -d / 2 - 1.5], [w / 2, d / 2], [w * .1, d / 2 + 1.5], [-w * .2, d / 2 - 1], [-w / 2, d / 2 + 1]];
  prism(B, P(59, 27), 0, 220, G, { kind: GLASS, lit: 1, roof: DARK }); box(B, -12, 0, 14, 10, 220, 226, DARK); spike(B, -18, 4, 226, .8, 24, ASH, 4); lay(B, prism(new Bag(), P(56, 24), 0, 180, G.map(v => v * 1.25), { kind: GLASS, lit: 1, roof: DARK }), [92, -34], 78); lay(B, prism(new Bag(), oblong([0, 0], 0, 44, 24), 0, 110, G, { kind: GLASS, lit: 1, roof: DARK }), [-86, 30], 60); lay(B, prism(new Bag(), oblong([0, 0], 0, 58, 20), 0, 82, lin('#8f949a'), { kind: GLASS, lit: 1, roof: DARK }), [-150, -20], 125); return B;
}
export function wings() {   // the curved, three-winged towers of the international centre
  const B = new Bag(), W = lin('#8b887f'); for (const [x, n, h, a] of [[0, 0, 120, 0], [120, 40, 100, .5], [60, -110, 80, 1.1], [190, -80, 57, .2], [-95, -85, 57, .8], [-70, 95, 45, .4]]) { const P = []; for (let k = 0; k < 3; k++) { const t = a + k * 2 * PI / 3, u = [cos(t), sin(t)], v = [-u[1], u[0]], q = (s, w) => [x + u[0] * s + v[0] * w, n + u[1] * s + v[1] * w], t2 = t + PI / 3; P.push(q(46, -9), q(46, 9), [x + 13 * cos(t2), n + 13 * sin(t2)]); } prism(B, P, 0, h, W, { kind: GLASS, lit: 1, lid: false }); for (let i = 0; i < P.length; i++) B.face([V([x, n], h), V(P[i], h), V(P[(i + 1) % P.length], h)], lin('#77756f'), FLAT); } tower(B, 60, -10, 20, [[0, 28], [22, 28]], W, { kind: GLASS, lit: 1 }); dome(B, 60, -10, 22, 28, 5, lin('#8d8c88'), { k: 20, j: 2 }); return B;
}
export function slimtower() { const B = new Bag(); tower(B, 0, 0, 16, [[0, 15.5], [165, 15.5]], [.06, .07, .08], { kind: GLASS, lit: 1 }); tower(B, 20, 0, 16, [[0, 13], [150, 13]], [.075, .08, .085], { kind: GLASS, lit: 1 }); tower(B, 0, 0, 16, [[165, 13], [172, 12], [172, .01]], DARK); tower(B, 20, 0, 16, [[150, 13], [150, .01]], DARK); tower(B, 0, 0, 6, [[172, 1.5], [202, .4]], ASH); return B; }
export function stadium() {   // an oval bowl of 250 m under a white ring of roof
  const B = new Bag(), K = 40, a = i => 2 * PI * i / K, at = (i, s, y) => { const c = cos(a(i)), q = sin(a(i)); return [(62 + s) * Math.sign(c) * Math.abs(c) ** .86 + 0, y, -(41 + s) * Math.sign(q) * Math.abs(q) ** .86]; }, ring = (s0, y0, s1, y1, col, kind, lit = 0) => { for (let i = 0; i < K; i++) B.face([at(i, s0, y0), at(i + 1, s0, y0), at(i + 1, s1, y1), at(i, s1, y1)], col, kind, { lit, uv: [[i * 9 % 256, y0], [i * 9 % 256 + 9, y0], [i * 9 % 256 + 9, y1], [i * 9 % 256, y1]] }); };
  ring(66, 0, 66, 27, lin('#a9a498'), WALL, .8); ring(69, 26.5, 69, 29, lin('#b2aea4'), STONE); ring(69, 29, 27, 34, lin('#a6a7a6'), STONE); ring(27, 34, 27, 32.5, lin('#bdbbb4'), STONE); ring(27, 32.5, 66, 27, lin('#55585c'), STONE); ring(46, 14, 6, 1.5, lin('#5d6f8a'), STONE); ring(66, 25, 46, 14, lin('#4f5f7c'), STONE); ring(6, 1.5, 0, .8, lin('#8a5a44'), STONE);
  B.face(Array.from({ length: K }, (_, i) => at(i, 0, .8)), lin('#4f7a34'), FLAT); return B;
}
export function gasholders() { const B = new Bag(), W = lin('#8d5a45'); for (let i = 0; i < 4; i++) { tower(B, i * 88, i % 2 * 4, 14, [[0, 32], [38, 32], [38, 33], [40, 33]], W, { kind: WALL, lit: .7 }); dome(B, i * 88, i % 2 * 4, 40, 32, 17, lin('#7d8284'), { k: 14, j: 3 }); spike(B, i * 88, i % 2 * 4, 56, 3, 12, DARK, 8); } prism(B, [[90, -34], [98, -52], [140, -60], [172, -50], [168, -38], [130, -44], [104, -34]], 0, 68, [.075, .082, .09], { kind: GLASS, lit: 1, roof: DARK }); return B; }
// a parish church: a nave, a tower with a pointed or an onion roof
export function church(seed) { const r = rng(seed), B = new Bag(), W = r() < .5 ? PALE : lin('#c9b183'), R = r() < .5 ? TILES : SLATE, h = 40 + 22 * r(); gable(B, 6, 0, 34, 15, 15, 9, W, R, { lit: .4 }); tower(B, 26, 0, 6, [[0, 7], [12, 7], [18, .01]], W, { roofFrom: 1, roof: R }); tower(B, -14, 0, 4, [[0, 5], [h * .62, 4.7]], W); if (r() < .55) tower(B, -14, 0, 4, [[h * .62, 5.1], [h * 1.12, .01]], R); else tower(B, -14, 0, 8, [[h * .62, 4.4], [h * .68, 4.7], [h * .76, 3.2], [h * .8, 1.3], [h * .88, 1.5], [h, .01]], GREEN); return B; }

// ---- the bridges ----
// a deck from a to b (metres), its top at h in the middle; piers under it; arch: a steel bow on each side
export function bridge(B, a, b, { w = 24, h = 11, end = 5, piers = 3, thick = 2.2, bow = 0, col = lin('#a29b8d'), top = lin('#6b6863'), mast = 0 } = {}) {
  const L = len(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], K = max(2, min(10, round(L / 60))), P = (s, o) => [a[0] + u[0] * s + v[0] * o, a[1] + u[1] * s + v[1] * o], y = t => mix(end, h, sin(PI * min(1, max(0, t))) ** .6);
  for (let i = 0; i < K; i++) { const t0 = i / K, t1 = (i + 1) / K, s0 = t0 * L, s1 = t1 * L, y0 = y(t0), y1 = y(t1), W = w / 2; B.face([V(P(s0, -W), y0), V(P(s1, -W), y1), V(P(s1, W), y1), V(P(s0, W), y0)], top, FLAT); for (const o of [-1, 1]) { const F = [V(P(s0, o * W), y0 - thick), V(P(s1, o * W), y1 - thick), V(P(s1, o * W), y1 + 1), V(P(s0, o * W), y0 + 1)]; B.face(o < 0 ? F : F.reverse(), col, STONE); } }
  for (let i = 1; i <= piers; i++) { const t = i / (piers + 1), q = P(t * L, 0); prism(B, oblong(q, atan2(v[1], v[0]), w * .96, 4.5), -1, y(t) - thick, ASH, { lid: false }); }
  if (bow) for (const o of [-1, 1]) { const N = 10, at = i => { const t = i / N; return [P(mix(.12, .88, t) * L, o * (w / 2 - .5)), y(mix(.12, .88, t)) + bow * sin(PI * t)]; }; for (let i = 0; i < N; i++) { const [p, y0] = at(i), [q, y1] = at(i + 1), F = [V(p, y0), V(q, y1), V(q, y1 + 2.6), V(p, y0 + 2.6)]; B.face(F, col, STONE).face(F.slice().reverse(), col, STONE); } }
  if (mast) { const q = P(.38 * L, 0); tower(B, ...q, 4, [[0, 4], [mast, 2]], col); for (const s of [-1, 1]) for (const k of [.12, .25]) { const e = P((.38 + s * k) * L, 0), F = [V(q, mast - 4), V(q, mast - 8), V(e, y(.38 + s * k)), V(e, y(.38 + s * k) + 1.4)]; B.face(F, PALE, STONE).face(F.slice().reverse(), PALE, STONE); } }
  return B;
}
export const DANUBE = [   // the crossings of river, island and flood channel, from the town's bank
  { a: [-1430, 4170], b: [-620, 4640], w: 30 }, { a: [-1000, 3350], b: [-250, 3870], w: 32 }, { a: [-600, 2960], b: [-30, 3400], w: 12, bow: 16 }, { a: [-190, 2320], b: [380, 2700], w: 30 },
  { a: [770, 1130], b: [1270, 1520], w: 27 }, { a: [2800, -930], b: [3330, -400], w: 11, mast: 62 }, { a: [2900, -1120], b: [3480, -560], w: 36 }, { a: [3480, -1730], b: [4030, -1160], w: 12, bow: 18 },
];
// where each stands: a real place moved with the plan (ours); its maker; the bearing of its long way
export const MARKS = [
  { name: 'cathedral', at: [-1601, -780], brg: 125, make: cathedral, r: 64 }, { name: 'town hall', at: [-2774, -523], brg: 172, turn: true, make: townhall, r: 92 }, { name: 'two spires', at: [-2674, -22], brg: 300, make: twinspires, r: 48 },
  { name: 'domed church', at: [-1685, -1913], brg: 155, make: domedchurch, r: 46 }, { name: 'museum', at: [-2575, -1145], brg: 37, make: museum, r: 92 }, { name: 'museum', at: [-2441, -1301], brg: 217, make: museum, r: 92 }, { name: 'palace', at: [-1018, -2669], brg: 100, make: palace, r: 88 },
  { name: 'tower with a pod', at: [1146, 2769], brg: 0, make: podtower, r: 16 }, { name: 'glass towers', at: [1368, 1846], brg: 140, make: towers, r: 60 }, { name: 'winged towers', at: [1690, 2180], brg: 40, make: wings, r: 150 }, { name: 'slim tower', at: [-560, 2735], brg: 60, make: slimtower, r: 30 },
  { name: 'stadium', at: [1917, -923], brg: 120, make: stadium, r: 135 }, { name: 'gas holders', at: [1790, -3385], brg: 62, make: gasholders, r: 60, far: 270 },
].map(m => ({ ...m, at: ours(...m.at) }));
