// The other organs (organs.rest), seen through the glass: lungs, heart, the diaphragm's dome over liver and stomach, stomach, large
// bowel, small bowel, each lying against its neighbours. A step greyer than the liver, so that it stays the one you look at.
// Millimetres of P; sizes of a standard adult.
import { D2R, liverFront, COL, lin, clamp, mix, smooth, bell, noise3, mad, norm, add, mul, sub, cross } from './organs-base.mjs';
import { mix3, fbm, rng, dist, dot } from '../../../../tools/forms/math.mjs';
import { station, wallZ, inside } from './organs-cage.mjs';

export const REST = { lung: 11, heart: 12, fat: 1, vessel: 9, dia: 6, stomach: 13, colon: 14, gut: 15 };
const CX = 30, nz = noise3(211), n2 = noise3(213), C = Object.fromEntries(Object.entries({ lung: '#b97a77', lungDeep: '#935858', heart: '#8d3b36', heartDeep: '#6d2a2a', fat: '#e2bd78', aorta: '#c9776a', lungArtery: '#7f6f94', stomach: '#bb7568', stomachDeep: '#9a564e', colon: '#b9826e', colonDeep: '#945c4d', band: '#e6c6b2', gut: '#c48271', gutDeep: '#a15a4e', fine: '#a03c38' }).map(([k, v]) => [k, lin(v)]));
const drop = m => { delete m.uv; return m; };
// hair-fine vessels: where a slow noise passes through zero, thinner where a second one is low
const twig = (p, s, w, o = 0) => bell(nz(p[0] / s + o, p[1] / s, p[2] / s) / w) * smooth(-0.3, 0.3, n2(p[0] / s / 2, p[1] / s / 2 + o, p[2] / s / 2));

// the diaphragm: how high (towards the head) it stands over a place (x, z)
const cap = (x, z, c, r, h) => h - 46 * (((x - c[0]) / r[0]) ** 2 + ((z - c[1]) / r[1]) ** 2);
export const domeY = (x, z) => { const a = cap(x, z, [-42, 8], [84, 92], 352), b = cap(x, z, [92, -8], [66, 84], 341), k = 14, h = clamp(0.5 + (a - b) / (2 * k)); return mix(b, a, h) + k * h * (1 - h); };

// how far out from (x0, z0) along an angle until a set of walls is met, the corners eased: a lung fills what is left for it
const fill = (x0, z0, a, walls, k = 9) => { const c = Math.cos(a), s = Math.sin(a); const hit = f => { let lo = 0, hi = 160; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (f(x0 + c * m, z0 + s * m) > 0) lo = m; else hi = m; } return lo; }; const d = walls.map(hit); let w = 0; for (const v of d) w += Math.exp(-v / k); return -k * Math.log(w) + 0; };
// a lung: a soft cone, its base hollowed over the diaphragm's dome, its top round, its front edge sharp. Its rows follow the slanting
// cleft (high at the back, low in front), so the cleft is a clean line; the right one has a second, level one in front
function lung(F, sd) {
  const wall = y => { const [w, f, b, n] = station(y); return (x, z) => 1 - (Math.abs(x - CX) / (w - 19)) ** n - (Math.abs(z - (f + b) / 2) / ((f - b) / 2 - 19)) ** n; };
  // the middle: spine and great vessels, the heart in front, more of it on the left
  const mid = y => (x, z) => sd * (x - CX) - 14 - smooth(462, 408, y) * bell((z - 50) / 56) * (sd > 0 ? 52 : 30) - 10 * bell((z + 70) / 24);
  const T = 0.42, B = [0, 0.4, 0.78, 0.95, 1], S = [0.03, 0.10, 0.2, 0.3, 0.385, 0.408, T, 0.432, 0.455, 0.52, 0.6, 0.655, 0.675, 0.69, 0.705, 0.73, 0.8, 0.87, 0.93, 0.97, 0.99, 1], rows = B.length + S.length - 1, x0 = CX + sd * 74, z0 = -14, N = sd > 0 ? 42 : 40;
  const m = F.loft({ rows, sides: N, at: (tt, a, j) => {
    const base = j < B.length, t = base ? 0 : S[j - B.length], c = Math.cos(a), s = Math.sin(a), X0 = mix(x0, CX + sd * 58, smooth(0.6, 1, t)); let x = X0, z = z0, y = 370, r = 0;
    for (let i = 0; i < 4; i++) { const lo = domeY(x, z) + 2.5 + (base ? 0 : 3), cl = Math.max(414 - 0.78 * (z + 14), lo + 16 + 0.25 * (60 - z) * 0.3); y = t <= T ? mix(lo, cl, t / T) : mix(cl, 514, (t - T) / (1 - T)); const top = Math.sqrt(Math.max(0, 1 - clamp((y - 392) / 122) ** 2.3)); r = fill(X0, z0, a, [wall(Math.min(y, 505)), mid(y)], 5) * top; if (base) r *= B[j]; if (t === 1) r = 0; x = X0 + c * r; z = z0 + s * r; }
    const level = sd < 0 ? bell((t - 0.69) / 0.011) * smooth(-6, 14, z) : 0, cut = Math.max(bell((t - T) / 0.010), level); r = Math.max(0, r - 3.5 * cut); return [X0 + c * r, y, z0 + s * r, 1 - 0.5 * cut];
  } });
  F.paint(m, p => { const s = 0.5 + 0.5 * fbm(nz, p[0] / 22, p[1] / 22, p[2] / 22, 2), v = Math.abs(n2(p[0] / 7, p[1] / 7, p[2] / 7)); return { col: mix3(mix3(C.lungDeep, C.lung, 0.45 + 0.55 * s), C.lungDeep, 0.22 * bell(v / 0.10)), rough: 0.46, wet: 0.40, part: REST.lung, grain: 6, strength: 0.2 }; }); return drop(m);
}
// the heart: a cone lying on its side, its point to the left and forward, a groove with fat between the two halves
function heart(F) {
  const path = [[4, 432, 12], [24, 417, 26], [50, 400, 36], [78, 384, 43], [99, 374, 45]], g = (t, a) => bell((Math.sin((a - 1.15 - 0.5 * t) / 2)) / 0.10) * smooth(0.02, 0.2, t) * smooth(1, 0.8, t);
  const m = F.limb(path, [[-0.13, 0, 0], [-0.10, 20, 17], [0, 36, 31], [0.13, 42, 37], [0.3, 43, 37], [0.5, 38, 33], [0.72, 28, 25], [0.9, 18, 16.5], [1.02, 9, 8.5], [1.07, 0, 0]], { sides: 30, rows: 26, up: [0, 0, 1], shape: (t, a, r) => r * (1 - 0.035 * g(t, a) - 0.05 * bell((t - 0.16) / 0.03)) }), tb = m.uv;
  const ang = i => m.cut && m.cut.length ? Math.atan2(m.cut[2 * i + 1], m.cut[2 * i]) : 0, tt = i => -0.13 + 1.2 * tb[2 * i + 1];
  F.paint(m, (p, n, i) => { const t = tt(i), f = Math.max(bell((t - 0.16) / 0.05), g(t, ang(i))) * smooth(-0.25, 0.25, 0.4 + nz(p[0] / 9, p[1] / 9, p[2] / 9)), s = 0.5 + 0.5 * fbm(nz, p[0] / 15, p[1] / 15, p[2] / 15, 2); return { col: mix3(mix3(mix3(C.heartDeep, C.heart, s), C.fat, 0.8 * clamp(f)), C.fine, 0.5 * twig(p, 15, 0.05) * (1 - f)), rough: 0.27, wet: 0.8, part: f > 0.5 ? REST.fat : REST.heart, grain: 5, strength: 0.2 }; }); drop(m);
  const tube = (pts, r, col) => { const q = F.sweep(pts, { sides: 14, rows: 12, section: () => r, taper: [2, 2] }); F.paint(q, () => ({ col, rough: 0.3, wet: 0.7, part: REST.vessel, grain: 6, strength: 0.15 })); return drop(q); };
  return F.merge([m, tube([[34, 416, 40], [28, 440, 40], [22, 462, 28], [30, 482, 4], [44, 484, -24], [48, 462, -46]], 11.5, C.aorta), tube([[52, 416, 44], [48, 440, 42], [40, 458, 18], [16, 462, -8]], 11, C.lungArtery), tube([[2, 420, 10], [-2, 446, 8], [-2, 476, 0], [2, 506, -10]], 9, C.lungArtery)]);
}
function dome(F) {
  const m = F.sheet((u, v) => { const a = u * 2 * Math.PI, r = Math.sqrt(v), y0 = 318, p = inside(y0, a, 13), x = CX + (p[0] - CX) * r, zf = Math.min(p[2], 62), z = -8 + (mix(p[2], zf, 0.5 + 0.5 * Math.sin(a)) + 8) * r; return [x, Math.max(domeY(x, z), 292) + 0.4, z]; }, { nu: 32, nv: 5, thick: 2.4, rim: 1.2 });
  F.paint(m, p => { const x = p[0], c = Math.min(1, Math.hypot((x - 30) / 48, (p[2] + 5) / 26)); return { col: mix3(COL.sheath, mix3(COL.dia, COL.diaPale, 0.25 + 0.2 * nz(p[0] / 4, p[1] / 20, p[2] / 9)), smooth(0.7, 1, c)), rough: 0.34, wet: 0.7, part: REST.dia, grain: 5, strength: 0.25 }; }); drop(m); delete m.face; return m;
}
// the stomach: a bag like a J. Its dome lies high under the left of the diaphragm; the outer curve swells, the inner one is
// flatter; it narrows to a pinch at its gate, then goes on as the duodenum, a thinner C round to behind the large bowel
const STOM = [[86, 304, -24], [97, 290, -17], [102, 264, -2], [96, 237, 17], [79, 216, 32], [56, 206, 40], [34, 207, 40], [16, 213, 33], [2, 219, 22], [-12, 219, 10], [-23, 206, 0], [-27, 186, -8], [-22, 166, -18], [-4, 154, -28]];
const STOM_R = [[-0.095, 0, 0], [-0.085, 14, 13], [-0.06, 25, 23], [-0.02, 33, 30], [0.04, 36.5, 34], [0.14, 37, 34], [0.26, 34, 30], [0.38, 29, 26], [0.48, 24, 22], [0.56, 19, 18], [0.605, 14.5, 14], [0.63, 10, 10], [0.655, 13, 13], [0.70, 13.5, 13.5], [0.85, 12.5, 12.5], [1.0, 12, 12], [1.02, 0, 0]];
function stomach(F) {
  const outer = -Math.PI / 2, m = F.limb(STOM, STOM_R, { sides: 26, rows: 60, up: [0, 0, 1], shape: (t, a, r) => { const o = Math.cos(a - outer), big = smooth(0.62, 0.45, t); return r * (1 + 0.11 * o * big + 0.018 * nz(t * 6, Math.cos(a) * 1.5, Math.sin(a) * 1.5) + 0.022 * big * smooth(0.12, 0.3, t) * bell((o - 0.45) / 0.5) * Math.cos(5 * (a - outer) + 6 * nz(t * 3, 1, 2))); } });
  F.paint(m, (p, n) => { const s = 0.5 + 0.5 * fbm(nz, p[0] / 22, p[1] / 22, p[2] / 22, 2); return { col: mix3(mix3(C.stomachDeep, C.stomach, 0.3 + 0.7 * s), C.fine, 0.55 * Math.max(twig(p, 24, 0.045), 0.7 * twig(p, 12, 0.045, 7))), rough: 0.25, wet: 0.7, part: REST.stomach, grain: 5, strength: 0.15 }; }); drop(m);
  // along the outer curve: a frill of fat with its vessels, from half way down to the gate
  const c = F.curve(STOM), Q = []; for (let i = 0; i <= 26; i++) { const u = mix(0.10, 0.60, i / 26), p = c(u), t = c.tangent(u), o = norm(cross([0, 0, 1], t)), k = Math.max(0, STOM_R.findIndex(q => q[0] > u)), A = STOM_R[k - 1], B = STOM_R[k], R = mix(A[1], B[1], (u - A[0]) / (B[0] - A[0])); Q.push(mad(mad(p, o, R * 1.03 + 1.5), [0, 0, 1], 3 + 2.5 * nz(u * 9, 3, 1))); }
  const e = F.sweep(Q, { sides: 8, rows: 66, up: [0, 0, 1], taper: [8, 6], section: (u, a) => { const w = 1 + 0.28 * Math.sin(u * 62 + 3 * nz(u * 9, 2, 2)); return [3.6 * w * Math.cos(a), 5.2 * w * Math.sin(a)]; } });
  F.paint(e, p => ({ col: mix3(mix3(C.fat, COL.fatPale, 0.4 + 0.3 * nz(p[0] / 5, p[1] / 5, p[2] / 5)), C.fine, 0.5 * twig(p, 9, 0.07, 2)), rough: 0.36, wet: 0.45, part: REST.fat, grain: 6, strength: 0.1 })); return F.merge([m, drop(e)]);
}
// large bowel: up the right side, across under liver and stomach, down the left, one S to the middle. Puckered into pouches by three bands
const COLON = [[-54, -24, -4], [-64, 6, -4], [-68, 50, -2], [-68, 92, 0], [-67, 122, 0], [-61, 146, 9], [-42, 156, 26], [-18, 147, 45], [6, 134, 56], [32, 129, 58], [58, 138, 54], [86, 155, 43], [107, 182, 20], [119, 204, -4], [127, 206, -28], [131, 184, -40], [131, 148, -35], [129, 100, -26], [128, 50, -20], [122, 4, -14], [108, -28, -4], [82, -46, 6], [56, -48, 0], [48, -34, -22], [44, -30, -52]];
const colonR = u => mix(26, 18.5, smooth(0.05, 0.75, u)) + 7 * smooth(0.055, 0.015, u);
function colon(F) {
  const c = F.curve(COLON), Lc = c.length, n = Math.round(Lc / 29), M = n * 6, rows = Array.from({ length: M + 1 }, (_, i) => i / M), r = rng(9), jit = Array.from({ length: n + 2 }, () => (r() - 0.5) * 0.9), phase = u => { const x = u * n; return x + mix(jit[Math.floor(x)], jit[Math.floor(x) + 1], smooth(0, 1, x % 1)) * 0.5; };
  const m = F.sweep(c, { sides: 18, rows, up: [0, 0, 1], taper: [24, 8], section: (u, a) => { const x = phase(u), f = Math.abs(((x % 1) + 1) % 1 - 0.5) * 2, crease = smooth(0.62, 1, f), band = Math.max(...[0.25, 2.35, 4.45].map(q => bell(Math.sin((a - q) / 2) / 0.09))); return colonR(u) * (1 - 0.21 * crease * (1 - band) - 0.06 * band + 0.03 * Math.cos(3 * (a - 0.25) + 3.1)); } });
  const at = m.cut; F.paint(m, (p, q, i) => { const u = m.uv[2 * i + 1], x = phase(u), f = Math.abs(((x % 1) + 1) % 1 - 0.5) * 2, k = c(u), fr = norm([0, 0, 1]), t = c.tangent(u), A = norm(mad(fr, t, -dot(fr, t))), B = cross(t, A), d = sub(p, k), a = Math.atan2(dot(d, B), dot(d, A)), band = Math.max(...[0.25, 2.35, 4.45].map(z => bell(Math.sin((a - z) / 2) / 0.07))), s = 0.5 + 0.5 * fbm(nz, p[0] / 14, p[1] / 14, p[2] / 14, 2); void at; return { col: mix3(mix3(mix3(C.colonDeep, C.colon, 0.35 + 0.65 * s), C.band, 0.8 * band), C.fine, 0.5 * twig(p, 14, 0.05) * (1 - band)), rough: 0.28, wet: 0.8, part: REST.colon, grain: 5, strength: 0.18, ao: 1 - 0.4 * smooth(0.6, 1, f) * (1 - band) }; }); drop(m);
  const x = F.sweep([[-50, -40, 8], [-38, -50, 16], [-24, -51, 20], [-13, -43, 19], [-11, -32, 14]], { sides: 8, rows: 14, taper: [2, 3], section: () => 3.6 }); F.paint(x, () => ({ col: C.colon, rough: 0.28, wet: 0.7, part: REST.colon, grain: 5, strength: 0.15 })); return F.merge([m, drop(x)]);   // (and the appendix)
}
// the small bowel is one tube: a rope laid in loops into the colon's frame and left to settle (stiff, never through itself, held by
// the frame, the wall in front and the back). Its middles, 6.5 mm apart
const Rg = 14;
let ROPE = null; export function rope() {
  if (ROPE) return ROPE; const N = 560, step = 6.6, r = rng(41), P = [], c = []; { const q = 90; for (let i = 0; i <= q; i++) c.push(i / q); }
  // laid out: three storeys, each two stacks of short turns side by side, no two alike
  const way = []; for (let k = 0; k < 3; k++) for (let h = 0; h < 2; h++) { const z = [-34, 2, 38][k], cx = (h + k) % 2 ? 60 : 2; for (let i = 0; i < 10; i++) { const y = -28 + 14.4 * ((h % 2 ? i : 9 - i)) , sgn = i % 2 ? 1 : -1; way.push([cx + sgn * (22 + 8 * r()), y + (r() - 0.5) * 20, z + (r() - 0.5) * 24]); if (r() < 0.6) way.push([cx + sgn * (4 + 16 * r()), y + 9 + (r() - 0.5) * 26, z + (r() - 0.5) * 30]); } }
  const l = []; for (let i = 0; i + 1 < way.length; i++) { const d = dist(way[i], way[i + 1]), n = Math.max(1, Math.round(d / step)); for (let k = 0; k < n; k++) l.push(mix3(way[i], way[i + 1], k / n)); } for (let i = 0; i < Math.min(N, l.length); i++) P.push(l[i].slice());
  const cl = []; { const K = 90; for (let i = 0; i <= K; i++) { const u = i / K, j = u * (COLON.length - 1), a = Math.min(COLON.length - 2, Math.floor(j)); cl.push([mix3(COLON[a], COLON[a + 1], j - a), colonR(u)]); } } for (const p of STOM) cl.push([p, 24]);
  const n = P.length, D = 2 * Rg - 0.8; for (let it = 0; it < 520; it++) {
    const push = P.map(() => [0, 0, 0]), heat = 1 - it / 520;
    for (let i = 0; i < n; i++) for (let j = i + 5; j < n; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], dz = P[i][2] - P[j][2], q = dx * dx + dy * dy + dz * dz; if (q > D * D || q < 1e-9) continue; const d = Math.sqrt(q), f = (D - d) / d * 0.34; push[i][0] += dx * f; push[i][1] += dy * f; push[i][2] += dz * f; push[j][0] -= dx * f; push[j][1] -= dy * f; push[j][2] -= dz * f; }
    for (let i = 0; i < n; i++) { const p = P[i], f = push[i]; for (const [q, R] of cl) { const e = sub(p, q), d = Math.hypot(...e), k = R + Rg - 1; if (d < k && d > 1e-6) for (let a = 0; a < 3; a++) f[a] += e[a] / d * (k - d) * 0.4; }
      const zf = wallZ(p[0], clamp(p[1], -90, 200), 13 + Rg), zb = -78; if (p[2] > zf) f[2] += (zf - p[2]) * 0.5; if (p[2] < zb) f[2] += (zb - p[2]) * 0.5; if (p[1] < -48) f[1] += (-48 - p[1]) * 0.5; if (p[0] < -22 && i < n - 8) f[0] += (-22 - p[0]) * 0.6; if (p[0] > 97) f[0] += (97 - p[0]) * 0.6; f[1] += (p[1] - 40) * 0.002 * heat; f[0] += (p[0] - 32) * 0.003 * heat; f[2] += 0.10 * heat;
      if (i > 1 && i < n - 2) for (let a = 0; a < 3; a++) f[a] += 0.22 * (-(P[i - 2][a] + P[i + 2][a]) / 6 + (P[i - 1][a] + P[i + 1][a]) * 2 / 3 - p[a]); }
    for (const [i, q] of [[0, [92, 122, -52]], [1, [87, 118, -50]], [n - 1, [-50, 18, -22]], [n - 2, [-43.6, 18, -22]]]) for (let a = 0; a < 3; a++) push[i][a] += (q[a] - P[i][a]) * 0.35;   // (its two ends: from behind the stomach, into the large bowel)
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) P[i][a] += clamp(push[i][a], -4, 4);
    for (let e = 0; e < 2; e++) for (const [g, m] of [[4, 24], [6, 31], [2, 12.6]]) for (let i = 0; i + g < n; i++) { const a = P[i], b = P[i + g], d = dist(a, b); if (d >= m || d < 1e-6) continue; const f = (m - d) / d * 0.25; for (let k = 0; k < 3; k++) { const v = (b[k] - a[k]) * f; a[k] -= v; b[k] += v; } }   // (never bent sharper than its own width)
    for (let e = 0; e < 6; e++) for (let i = 0; i + 1 < n; i++) { const a = P[i], b = P[i + 1], d = dist(a, b), f = (d - step) / d * 0.5; for (let k = 0; k < 3; k++) { const v = (b[k] - a[k]) * f; a[k] += v; b[k] -= v; } }
  }
  for (let e = 0; e < 3; e++) { const Q = P.map(p => p.slice()); for (let i = 1; i < n - 1; i++) for (let a = 0; a < 3; a++) P[i][a] = 0.5 * Q[i][a] + 0.25 * (Q[i - 1][a] + Q[i + 1][a]); }
  let near = 1e9; for (let i = 0; i < n; i++) for (let j = i + 7; j < n; j++) near = Math.min(near, dist(P[i], P[j])); ROPE = { P, near }; return ROPE;
}
function gutTube(F, sides = 18, every = 1) {
  const { P } = rope(), c = F.curve(P, { steps: 4 }), w = noise3(77), M = P.length - 1;
  // rows close together where it bends sharply, wide apart where it runs straight
  const need = i => { const a = P[Math.max(0, i - 2)], b = P[i], q = P[Math.min(M, i + 2)], u = norm(sub(b, a)), v = norm(sub(q, b)), k = Math.max(1e-4, Math.acos(clamp(dot(u, v), -1, 1)) / 13.2); return 1 / Math.min(11, Math.sqrt(2.0 / (k * (1 + 14 * k)))); };
  const sum = [0]; for (let i = 1; i <= M; i++) sum.push(sum[i - 1] + 6.6 * (need(i - 1) + need(i)) / 2 / every); const cnt = Math.round(sum[M]), rows = []; for (let j = 0, i = 0; j <= cnt; j++) { const t = j / cnt * sum[M]; while (i < M - 1 && sum[i + 1] < t) i++; rows.push((i + clamp((t - sum[i]) / (sum[i + 1] - sum[i]))) / M); }
  const m = F.sweep(c, { sides, rows, up: [0, 0, 1], section: (u, a) => Rg * (0.985 + 0.05 * w(u * 60, 1, 2) - 0.035 * bell((((u * 58 + 2 * w(u * 20, 4, 1)) % 1 + 1) % 1 - 0.5) / 0.2)) });
  F.paint(m, (p, n, i) => { const u = m.uv[2 * i + 1], s = 0.5 + 0.5 * fbm(nz, p[0] / 12, p[1] / 12, p[2] / 12, 2), t = 0.5 + 0.5 * w(u * 14, 7, 3); return { col: mix3(mix3(C.gutDeep, C.gut, 0.3 + 0.5 * s + 0.2 * t), C.fine, 0.5 * twig(p, 11, 0.06, 3)), rough: 0.22, wet: 0.95, part: REST.gut, grain: 5, strength: 0.15 }; }); return drop(m);
}
export function gut(F) { return { lungR: lung(F, -1), lungL: lung(F, 1), heart: heart(F), dome: dome(F), stomach: stomach(F), colon: colon(F), small: gutTube(F) }; }
void D2R; void liverFront; void add; void mul;
