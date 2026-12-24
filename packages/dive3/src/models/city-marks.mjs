// What one knows the city by, each made by hand about its own middle and then set on the plan: the cathedral, the town hall, the
// churches, the two museums, the palace, the towers, the stadium, the gas holders; and the bridges. Sizes are the buildings' own
// (heights from their public descriptions); shapes are simplified, windows are the shader's. Metres.
import { lin, rng, mix } from '../../../../tools/forms/math.mjs';
import { Bag, V, prism, oblong, bar, lerp, len, WALL, ROOF, FLAT, STONE, GLASS } from './city-kit.mjs';
import { ours } from './city-place.mjs';
const { PI, cos, sin, hypot, atan2, max, min, round, abs } = Math;
const SAND = lin('#b7a98d'), PALE = lin('#d9d0bc'), DARK = lin('#4c4a4d'), GREEN = lin('#8fb3a2'), SLATE = lin('#5d6166'), ASH = lin('#a39b8c'), TILES = lin('#8d5640');
// a bag made about its own middle (x its long way), laid at a place, its long way towards a bearing
export function lay(B, b, [e, n], brg = 90, y = 0, size = 1) {
  const a = (90 - brg) * PI / 180, c = cos(a), s = sin(a), o = new Bag(); Object.assign(o, b, { p: b.p.map(v => v * size), n: b.n.slice() });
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
  // the great roof: zigzags of white, green and gold tiles on dark ones, from the eaves to the ridge; four teeth and three bands of them, wider than the real ones, so that one knows them from the air
  const cols = ['#24332f', '#efe9d2', '#3f9a7c', '#e0b248'].map(lin);
  for (const s of [-1, 1]) { const at = (u, v) => V([mix(x0, x1, u), s * half * (1 - v)], H + up * v), K = 4, R = 3.4, N = (l => [0, half / l, -s * up / l])(hypot(half, up)); for (let r = -1; r < R; r++) for (let k = 0; k < 2 * K; k++) { const u0 = k / 2 / K, u1 = (k + 1) / 2 / K, a = r + (k % 2 ? 1 : 0), b = r + (k % 2 ? 0 : 1), q = v => max(0, min(1, v / R)), F = [at(u0, q(a)), at(u1, q(b)), at(u1, q(b + 1)), at(u0, q(a + 1))]; if (q(a) === q(a + 1) && q(b) === q(b + 1)) continue; B.face(s < 0 ? F : F.reverse(), cols[(r + 5) % 4], STONE, { nrm: N }); } }
  B.face([V([x0, half], H), V([x0, -half], H), V([x0, 0], H + up)], W, STONE).face([V([x1, -half], H), V([x1, half], H), V([x1, 0], H + up)], W.map(v => v * .9), STONE);
  // the choir, lower, hipped to the east
  const C = [[x1, -15], [x2 - 11, -15], [x2, -7], [x2, 7], [x2 - 11, 15], [x1, 15]]; prism(B, C, 0, 21, W, { lid: false }); const r0 = V([x1, 0], 48), r1 = V([x2 - 13, 0], 48), e = C.map(c => V(c, 21)), cr = lin('#5d6f62'), cg = lin('#a8924e');
  B.face([e[0], e[1], r1, r0], cr, ROOF).face([e[4], e[5], r0, r1], cg, ROOF).face([e[1], e[2], r1], cr, ROOF).face([e[2], e[3], r1], cg, ROOF).face([e[3], e[4], r1], cr, ROOF); for (const c of C.slice(1, 5)) { spike(B, c[0], c[1], 20, 1.3, 9, ASH); }
  // the south tower: 137 m, square, then eight-sided, then the spire, its little spires about it
  const S = [13, -half - 7]; tower(B, ...S, 4, [[0, 12.4], [31, 12], [31, 11.4], [58, 10.4]], W); tower(B, ...S, 8, [[56, 9], [74, 7.6], [84, 6.5], [128, 1.1], [136.5, .01]], W);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; spike(B, S[0] + 11.2 * cos(a), S[1] + 11.2 * sin(a), 31, 2, 18, ASH); tower(B, S[0] + 9 * cos(a), S[1] + 9 * sin(a), 4, [[50, 2.2], [64, 1.8], [84, .01]], ASH); const b = i * PI / 2; B.face([V([S[0] + 8.8 * cos(b) - 5.2 * sin(b), S[1] + 8.8 * sin(b) + 5.2 * cos(b)], 57), V([S[0] + 8.8 * cos(b) + 5.2 * sin(b), S[1] + 8.8 * sin(b) - 5.2 * cos(b)], 57), V([S[0] + 7.6 * cos(b), S[1] + 7.6 * sin(b)], 72)].reverse(), W, STONE); }
  for (let i = 0; i < 8; i++) { const a = PI / 8 + i * PI / 4; spike(B, S[0] + 6 * cos(a), S[1] + 6 * sin(a), 74, .9, 12, ASH, 3); }
  // the north tower: never finished, its small green cap
  const Nn = [13, half + 7]; tower(B, ...Nn, 4, [[0, 10.6], [31, 10.2], [31, 9.4], [57, 8.8]], W); box(B, ...Nn, 11, 11, 57, 59, W); tower(B, ...Nn, 8, [[59, 4.6], [62, 4.6], [65, 3.8], [67, 1.4], [69, 1.1], [72, .01]], GREEN);
  // the two old towers of the west front
  for (const s of [-1, 1]) { tower(B, x0 - 1, s * 9.5, 8, [[0, 5.2], [40, 4.8], [48, 4.6], [65, .01]], ASH, { roofFrom: 2, roof: lin('#7b7568') }); }
  box(B, x0 - 3, 0, 9, 13, 0, 20, ASH); return B;
}
export function townhall() {   // x along its front, the front towards +n: a heavy block round small courts, five towers over its front
  const B = new Bag(), W = lin('#cbbd9f'), r = lin('#5f656e'), dark = lin('#4a4540');
  prism(B, oblong([0, 0], 0, 148, 118), 0, 5, dark, { kind: STONE });
  for (const n of [-52, 52]) bar(B, oblong([0, n], 0, 154, 26), 27, 13, W, r, { hip: .1 }); for (const x of [-66, -25, 25, 66]) bar(B, oblong([x, 0], PI / 2, 92, 20), 24, 11, W, r, { hip: 0 });
  bar(B, oblong([0, 0], PI / 2, 92, 34), 22, 15, W, r, { hip: 0 });
  for (const x of [-69, 69]) for (const n of [-53, 53]) { box(B, x, n, 24, 25, 0, 35, W, { kind: WALL, lit: 1, lid: false }); tower(B, x, n, 4, [[35, 17], [56, .01]], r); }
  tower(B, 0, 66, 4, [[0, 15], [60, 14], [62, 15.2], [65, 15.2], [65, 12.4], [74, 11.6]], W); tower(B, 0, 66, 8, [[74, 8.6], [80, 7.4], [98, .8], [104, .01]], SAND); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; tower(B, 13.6 * cos(a), 66 + 13.6 * sin(a), 4, [[56, 2.6], [70, 2.2], [84, .01]], W); }
  for (const x of [-46, -25, 25, 46]) { tower(B, x, 66, 4, [[0, 7], [52, 6.4]], W); tower(B, x, 66, 4, [[52, 7], [71, .01]], r); } return B;
}
export function twinspires() {   // a gothic church with two open spires: x from the front (-) to the choir
  const B = new Bag(), W = lin('#c0b7a5'), r = lin('#8a7f79'); gable(B, 6, 0, 70, 17, 27, 17, W, r); gable(B, 14, 0, 17, 46, 26, 16, W, r); for (const s of [-1, 1]) for (const [x, w] of [[-12, 34], [32, 18]]) { const n0 = s * 8.5, n1 = s * 16, a = x - w / 2, b = x + w / 2, F = [V([a, n1], 11), V([b, n1], 11), V([b, n0], 17), V([a, n0], 17)]; prism(B, s < 0 ? [[a, n1], [b, n1], [b, n0], [a, n0]] : [[a, n0], [b, n0], [b, n1], [a, n1]], 0, 11, W, { lid: false }); B.face(s < 0 ? F : F.reverse(), r, ROOF); } spike(B, 14, 0, 41, 1.8, 24, GREEN, 6);
  for (const s of [-1, 1]) { tower(B, -31, s * 10.5, 4, [[0, 8.6], [47, 7.8]], W); tower(B, -31, s * 10.5, 8, [[45, 6], [62, 5.4], [99, .01]], W); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; spike(B, -31 + 7.2 * cos(a), s * 10.5 + 7.2 * sin(a), 44, 1.7, 18, ASH); } } return B;
}
export function domedchurch() {   // the domed church with its two columns; front towards -x
  const B = new Bag(), W = PALE; box(B, 6, 0, 60, 40, 0, 20, W, { kind: WALL }); box(B, 8, 0, 34, 34, 20, 26, W); tower(B, 8, 0, 16, [[25, 13.5], [44, 13.5], [44, 14.6], [46, 14.6]], W); dome(B, 8, 0, 46, 13.4, 16, GREEN); tower(B, 8, 0, 8, [[61.5, 2.3], [68, 2.1], [72, .01]], GREEN);
  box(B, -26, 0, 10, 22, 0, 15, W); tower(B, -26, 0, 4, [[15, 9], [20, .01]], W, { turn: PI / 4 }); for (const s of [-1, 1]) { tower(B, -29, s * 18, 10, [[0, 3], [2, 2.3], [41, 2], [41, 2.9], [43, 2.9], [47, 1]], lin('#cfc6b0')); dome(B, -29, s * 18, 46, 1.6, 3, lin('#b99b4a'), { k: 8, j: 2 }); box(B, -23, s * 22.5, 9, 6, 0, 15, W, { kind: WALL }); box(B, -24, s * 31, 14, 14, 0, 19, W, { kind: WALL }); tower(B, -24, s * 31, 4, [[19, 10], [28, 3.6], [31, .01]], GREEN); } return B;
}
export function museum() {   // x along its front: a heavy block, two small courts, a great dome over the middle
  const B = new Bag(), W = PALE, r = lin('#93a39d'), dark = lin('#4a4540'); prism(B, oblong([0, 0], 0, 160, 66), 0, 5, dark, { kind: STONE });
  for (const n of [-25, 25]) bar(B, oblong([0, n], 0, 170, 24), 27, 6, W, r, { hip: .6 }); for (const x of [-73, 73]) bar(B, oblong([x, 0], PI / 2, 30, 24), 27, 6, W, r, { hip: 0 }); box(B, 0, 0, 44, 60, 0, 32, W, { kind: WALL, lit: 1, roof: r });
  for (const x of [-76, 76]) for (const n of [-27, 27]) { box(B, x, n, 24, 23, 0, 33, W, { kind: WALL, lit: 1, lid: false }); tower(B, x, n, 4, [[33, 16], [41, 5], [41, .01]], GREEN); }
  tower(B, 0, 8, 12, [[32, 17], [47, 16.6], [47, 17.8], [49, 17.8]], W, { kind: WALL, lit: .8 }); dome(B, 0, 8, 49, 16.6, 21, GREEN, { k: 14, j: 4 }); tower(B, 0, 8, 6, [[69, 3], [75, 2.8], [82, .01]], lin('#d0a53e')); for (const a of [0, 1, 2, 3]) { const t = PI / 4 + a * PI / 2; tower(B, 21 * cos(t), 8 + 21 * sin(t), 6, [[32, 3.4], [42, 3.2], [48, .01]], W); } return B;
}
export function palace() {   // x along its front, the court of honour towards +n: a tall middle, long ranges, end pavilions, two wings that come forward
  const B = new Bag(), W = lin('#e6ddc8'), r = lin('#76867f'); const B1 = (x, n, w, d, h, u, c, k = .6) => bar(B, w >= d ? oblong([x, n], 0, w, d) : oblong([x, n], PI / 2, d, w), h, u, W, c, { hip: k, lit: 1 });
  B1(0, 0, 44, 30, 34, 12, GREEN, .7); for (const s of [-1, 1]) { B1(s * 48, 0, 56, 22, 24, 6, r, 0); B1(s * 84, 0, 24, 30, 30, 11, GREEN, .8); B1(s * 86, 44, 17, 62, 17, 6, r, .2); B1(s * 86, 80, 22, 18, 21, 9, GREEN, .8); } tower(B, 0, 0, 8, [[43, 5], [50, 4.6], [58, .01]], GREEN); return B;
}
export function podtower() {   // the slim tower with its turning restaurant: 252 m
  const B = new Bag(), W = lin('#b9b5ac'); tower(B, 0, 0, 12, [[0, 6.2], [60, 4.6], [150, 3.1], [170, 3.1]], W); tower(B, 0, 0, 16, [[147, 3.2], [152, 9.5], [156, 10]], W); tower(B, 0, 0, 16, [[156, 10.2], [160, 11.4]], [.10, .12, .14], { kind: GLASS, lit: 1 }); tower(B, 0, 0, 16, [[160, 11.6], [162, 11.2], [165, 8], [166, 8.4], [170, 8.6], [171, 7], [173, 3]], W); tower(B, 0, 0, 8, [[172, 2.6], [200, 1.8], [201, 1.1], [228, .9], [229, .5], [252, .2]], lin('#a8503f')); return B;
}
// a folded glass tower; a shorter one; three winged office towers about a round hall
export function towers() {
  const B = new Bag(), G = [.085, .115, .155], P = (w, d) => [[-w / 2, -d / 2], [-w * .12, -d / 2 - 2.5], [w * .16, -d / 2 + 1], [w / 2, -d / 2 - 1.5], [w / 2, d / 2], [w * .1, d / 2 + 1.5], [-w * .2, d / 2 - 1], [-w / 2, d / 2 + 1]], up = (o, Q, h, c) => { const k = max(1, round(h / 74)); for (let i = 0; i < k; i++) prism(o, Q, h * i / k, h * (i + 1) / k, c, { kind: GLASS, lit: 1, roof: DARK, lid: i === k - 1 }); return o; };
  up(B, P(59, 27), 220, G); box(B, -12, 0, 14, 10, 220, 226, DARK); spike(B, -18, 4, 226, 1.1, 24, ASH, 4); lay(B, up(new Bag(), P(56, 24), 180, G.map(v => v * 1.2)), [92, -34], 78); lay(B, up(new Bag(), oblong([0, 0], 0, 44, 24), 110, G), [-86, 30], 60); lay(B, up(new Bag(), oblong([0, 0], 0, 58, 20), 82, lin('#8f9aa6')), [-150, -20], 125); return B;
}
export function wings() {   // the curved, three-winged towers of the international centre
  const B = new Bag(), W = lin('#7f8a94'); for (const [x, n, h, a] of [[0, 0, 120, 0], [120, 40, 100, .5], [60, -110, 80, 1.1], [190, -80, 57, .2], [-95, -85, 57, .8], [-70, 95, 45, .4]]) { const P = []; for (let k = 0; k < 3; k++) { const t = a + k * 2 * PI / 3, u = [cos(t), sin(t)], v = [-u[1], u[0]], q = (s, w) => [x + u[0] * s + v[0] * w, n + u[1] * s + v[1] * w], t2 = t + PI / 3; P.push(q(46, -9), q(46, 9), [x + 13 * cos(t2), n + 13 * sin(t2)]); } prism(B, P, 0, h, W, { kind: GLASS, lit: 1, lid: false }); for (let i = 0; i < P.length; i++) B.face([V([x, n], h), V(P[i], h), V(P[(i + 1) % P.length], h)], lin('#77756f'), FLAT); } tower(B, 60, -10, 20, [[0, 28], [22, 28]], W, { kind: GLASS, lit: 1 }); dome(B, 60, -10, 22, 28, 5, lin('#8d8c88'), { k: 20, j: 2 }); return B;
}
export function slimtower() { const B = new Bag(); tower(B, 0, 0, 16, [[0, 15.5], [80, 15.5], [165, 15.5]], [.085, .11, .145], { kind: GLASS, lit: 1 }); tower(B, 20, 0, 16, [[0, 13], [75, 13], [150, 13]], [.10, .125, .155], { kind: GLASS, lit: 1 }); tower(B, 0, 0, 16, [[165, 13], [172, 12], [172, .01]], DARK); tower(B, 20, 0, 16, [[150, 13], [150, .01]], DARK); tower(B, 0, 0, 6, [[172, 1.5], [202, .4]], ASH); return B; }
export function stadium() {   // an oval bowl of 250 m under a white ring of roof
  const B = new Bag(), K = 40, a = i => 2 * PI * i / K, at = (i, s, y) => { const c = cos(a(i)), q = sin(a(i)); return [(62 + s) * Math.sign(c) * Math.abs(c) ** .86 + 0, y, -(41 + s) * Math.sign(q) * Math.abs(q) ** .86]; }, ring = (s0, y0, s1, y1, col, kind, lit = 0) => { for (let i = 0; i < K; i++) B.face([at(i, s0, y0), at(i + 1, s0, y0), at(i + 1, s1, y1), at(i, s1, y1)], col, kind, { lit, uv: [[i * 9 % 256, y0], [i * 9 % 256 + 9, y0], [i * 9 % 256 + 9, y1], [i * 9 % 256, y1]] }); };
  ring(66, 0, 66, 27, lin('#938e82'), WALL, .8); ring(69, 26.5, 69, 29, lin('#8e8b84'), STONE); for (let i = 0; i < K; i++) B.face([at(i, 69, 29), at(i + 1, 69, 29), at(i + 1, 27, 34), at(i, 27, 34)], lin(i % 2 ? '#8b8d8f' : '#7a7d80'), STONE); ring(27, 34, 27, 32.5, lin('#94928c'), STONE); ring(27, 32.5, 66, 27, lin('#55585c'), STONE); ring(46, 14, 6, 1.5, lin('#5d6f8a'), STONE); ring(66, 25, 46, 14, lin('#4f5f7c'), STONE); ring(6, 1.5, 0, .8, lin('#8a5a44'), STONE);
  B.face(Array.from({ length: K }, (_, i) => at(i, 0, .8)), lin('#4f7a34'), FLAT); return B;
}
export function gasholders() { const B = new Bag(), W = lin('#8a6350'); for (let i = 0; i < 4; i++) { tower(B, i * 88, i % 2 * 4, 14, [[0, 32], [38, 32], [38, 33], [40, 33]], W, { kind: WALL, lit: .7 }); dome(B, i * 88, i % 2 * 4, 40, 32, 17, lin('#7d8284'), { k: 14, j: 3 }); spike(B, i * 88, i % 2 * 4, 56, 3, 12, DARK, 8); } prism(B, [[90, -34], [98, -52], [140, -60], [172, -50], [168, -38], [130, -44], [104, -34]], 0, 68, [.075, .082, .09], { kind: GLASS, lit: 1, roof: DARK }); return B; }
// a parish church: a nave, a tower with a pointed or an onion roof
export function church(seed) { const r = rng(seed), B = new Bag(), W = r() < .5 ? PALE : lin('#c9b183'), R = r() < .5 ? TILES : SLATE, h = 40 + 22 * r(); gable(B, 6, 0, 34, 15, 15, 9, W, R, { lit: .4 }); tower(B, 26, 0, 6, [[0, 7], [12, 7], [18, .01]], W, { roofFrom: 1, roof: R }); tower(B, -14, 0, 4, [[0, 5], [h * .62, 4.7]], W); if (r() < .55) tower(B, -14, 0, 4, [[h * .62, 5.1], [h * 1.12, .01]], R); else tower(B, -14, 0, 8, [[h * .62, 4.4], [h * .68, 4.7], [h * .76, 3.2], [h * .8, 1.3], [h * .88, 1.5], [h, .01]], GREEN); return B; }

// ---- the bridges ----
// a deck from a to b (metres), its top at h in the middle; arches: flat bows of stone under it, a side face each; else piers under a
// thick beam; bow: a steel bow on each side; mast: one pylon with stays
export function bridge(B, a, b, { w = 24, h = 11, end = 5, piers = 3, thick = 3, bow = 0, arches = 0, col = lin('#ab9f8b'), top = lin('#8f897b'), way = lin('#605e57'), mast = 0 } = {}) {
  const L = len(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], K = arches ? 4 * arches : max(2, min(10, round(L / 60))), P = (s, o) => [a[0] + u[0] * s + v[0] * o, a[1] + u[1] * s + v[1] * o], y = t => mix(end, h, sin(PI * min(1, max(0, t))) ** .6), under = t => { if (!arches) return y(t) - thick; const x = 2 * (t * arches % 1) - 1; return t <= 0 || t >= 1 || abs(abs(x) - 1) < 1e-6 ? 0 : y(t) - 1.6 - (y(t) - 2.2) * x * x * .9; };
  for (let i = 0; i < K; i++) { const t0 = i / K, t1 = (i + 1) / K, s0 = t0 * L, s1 = t1 * L, y0 = y(t0), y1 = y(t1), W = w / 2, R = W - 3.4; for (const [p, q, c] of L < 260 && w > 14 ? [[-W, -R, top], [-R, R, way], [R, W, top]] : [[-W, W, way.map((v, i) => (v + top[i]) / 2)]]) B.face([V(P(s0, p), y0), V(P(s1, p), y1), V(P(s1, q), y1), V(P(s0, q), y0)], c, STONE, { lit: .10 }); for (const o of [-1, 1]) { const F = [V(P(s0, o * W), under(t0)), V(P(s1, o * W), under(t1)), V(P(s1, o * W), y1 + 1.2), V(P(s0, o * W), y0 + 1.2)]; B.face(o < 0 ? F : F.reverse(), col, STONE); } }
  if (!arches) for (let i = 1; i <= piers; i++) { const t = i / (piers + 1), q = P(t * L, 0); prism(B, oblong(q, atan2(v[1], v[0]), w * .96, 6), -1, y(t) - thick, ASH, { lid: false }); }
  if (bow) for (const o of [-1, 1]) { const N = 10, at = i => { const t = i / N; return [P(mix(.12, .88, t) * L, o * (w / 2 - .5)), y(mix(.12, .88, t)) + bow * sin(PI * t)]; }; for (let i = 0; i < N; i++) { const [p, y0] = at(i), [q, y1] = at(i + 1), F = [V(p, y0), V(q, y1), V(q, y1 + 4), V(p, y0 + 4)]; B.face(F, PALE, STONE).face(F.slice().reverse(), PALE, STONE); } }
  if (mast) { const q = P(.38 * L, 0); tower(B, ...q, 4, [[0, 5], [mast, 2.6]], PALE); for (const s of [-1, 1]) for (const k of [.12, .25]) { const e = P((.38 + s * k) * L, 0), F = [V(q, mast - 4), V(q, mast - 10), V(e, y(.38 + s * k)), V(e, y(.38 + s * k) + 2.4)]; B.face(F, PALE, STONE).face(F.slice().reverse(), PALE, STONE); } }
  return B;
}
export const DANUBE = [   // the crossings of river, island and flood channel, from the town's bank
  { a: [-1430, 4170], b: [-620, 4640], w: 30 }, { a: [-1000, 3350], b: [-250, 3870], w: 32 }, { a: [-600, 2960], b: [-30, 3400], w: 15, bow: 26 }, { a: [-190, 2320], b: [380, 2700], w: 30 },
  { a: [770, 1130], b: [1270, 1520], w: 27 }, { a: [2800, -930], b: [3330, -400], w: 15, mast: 62 }, { a: [2900, -1120], b: [3480, -560], w: 36 }, { a: [3480, -1730], b: [4030, -1160], w: 15, bow: 28 },
];
// where each stands: a real place moved with the plan (ours); its maker; the bearing of its long way
export const MARKS = [
  { name: 'cathedral', at: [-1601, -780], brg: 125, make: cathedral, r: 78, size: 1.35 }, { name: 'town hall', at: [-2774, -523], brg: 172, turn: true, make: townhall, r: 92 }, { name: 'two spires', at: [-2674, -22], brg: 300, make: twinspires, r: 48 },
  { name: 'domed church', at: [-1685, -1913], brg: 155, make: domedchurch, r: 46 }, { name: 'museum', at: [-2575, -1145], brg: 37, make: museum, r: 92 }, { name: 'museum', at: [-2441, -1301], brg: 217, make: museum, r: 92 }, { name: 'palace', at: [-1018, -2669], brg: 100, make: palace, r: 104 },
  { name: 'tower with a pod', at: [1146, 2769], brg: 0, make: podtower, r: 16 }, { name: 'glass towers', at: [1368, 1846], brg: 140, make: towers, r: 60 }, { name: 'winged towers', at: [1690, 2180], brg: 40, make: wings, r: 150 }, { name: 'slim tower', at: [-560, 2735], brg: 60, make: slimtower, r: 30 },
  { name: 'stadium', at: [1917, -923], brg: 120, make: stadium, r: 135 }, { name: 'gas holders', at: [1790, -3385], brg: 62, make: gasholders, r: 60, far: 270 },
].map(m => ({ ...m, at: ours(...m.at) }));
