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
function lung(F, sd) {
  const wall = y => { const [w, f, b, n] = station(y); return (x, z) => 1 - (Math.abs(x - CX) / (w - 19)) ** n - (Math.abs(z - (f + b) / 2) / ((f - b) / 2 - 19)) ** n; };
  // the middle: spine and great vessels, the heart in front, more of it on the left
  const mid = y => (x, z) => { const q = sd * (x - CX), h = smooth(455, 400, y) * bell((z - 26) / 46) * (sd > 0 ? 44 : 20); return q - 14 - h - 10 * bell((z + 70) / 24); };
  const R = [0, 0.015, 0.05, 0.12, 0.2, 0.285, 0.31, 0.325, 0.34, 0.37, 0.45, 0.53, 0.575, 0.592, 0.61, 0.64, 0.72, 0.8, 0.87, 0.93, 0.97, 0.99, 1], cuts = sd > 0 ? [0.325] : [0.325, 0.592];
  const m = F.loft({ rows: R, sides: 44, at: (t, a) => {
    const y0 = mix(338, 512, t), y = Math.max(342, y0), x0 = CX + sd * mix(74, 62, t), z0 = -14, lay = Math.max(1e-3, Math.min(1, Math.sqrt(1 - (1 - Math.min(1, t / 0.05)) ** 2 * 0.97), Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.62) / 0.38) ** 2.4))));
    let r = fill(x0, z0, a, [wall(y), mid(y)]) * lay; for (const c of cuts) r -= 6.5 * bell((t - c) / 0.012); r = Math.max(0, r); if (t === 0 || t === 1) r = 0;
    const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, fl = 1 - smooth(0, 0.5, t); return [x, Math.max(y0 + (z - z0) * 0.30 * smooth(0.02, 0.3, t) * smooth(1, 0.8, t), 0) * (1 - fl) + fl * mix(domeY(x, z) + 2.5 + (y0 - 338) * 1.0, y0 + (z - z0) * 0.30, smooth(0, 0.5, t) * 0.8), z, 1 - 0.45 * Math.max(...cuts.map(c => bell((t - c) / 0.014)))];
  } });
  F.paint(m, p => { const s = 0.5 + 0.5 * fbm(nz, p[0] / 16, p[1] / 16, p[2] / 16, 2), v = Math.abs(n2(p[0] / 7, p[1] / 7, p[2] / 7)); return { col: mix3(mix3(C.lungDeep, C.lung, 0.35 + 0.65 * s), C.lungDeep, 0.35 * bell(v / 0.12)), rough: 0.46, wet: 0.45, part: REST.lung, grain: 6, strength: 0.3 }; }); return drop(m);
}
// the heart: a cone lying on its side, its point to the left and forward, a groove with fat between the two halves
function heart(F) {
  const path = [[8, 436, -6], [26, 420, 6], [52, 402, 18], [82, 385, 28], [104, 374, 33]], g = (t, a) => bell((Math.sin((a - 1.15 - 0.5 * t) / 2)) / 0.10) * smooth(0.02, 0.2, t) * smooth(1, 0.8, t);
  const m = F.limb(path, [[-0.13, 0, 0], [-0.10, 20, 17], [0, 36, 31], [0.13, 42, 37], [0.3, 43, 37], [0.5, 38, 33], [0.72, 28, 25], [0.9, 18, 16.5], [1.02, 9, 8.5], [1.07, 0, 0]], { sides: 30, rows: 26, up: [0, 0, 1], shape: (t, a, r) => r * (1 - 0.035 * g(t, a) - 0.05 * bell((t - 0.16) / 0.03)) }), tb = m.uv;
  const ang = i => m.cut && m.cut.length ? Math.atan2(m.cut[2 * i + 1], m.cut[2 * i]) : 0, tt = i => -0.13 + 1.2 * tb[2 * i + 1];
  F.paint(m, (p, n, i) => { const t = tt(i), f = Math.max(bell((t - 0.16) / 0.05), g(t, ang(i))) * smooth(-0.25, 0.25, 0.4 + nz(p[0] / 9, p[1] / 9, p[2] / 9)), s = 0.5 + 0.5 * fbm(nz, p[0] / 15, p[1] / 15, p[2] / 15, 2); return { col: mix3(mix3(mix3(C.heartDeep, C.heart, s), C.fat, 0.8 * clamp(f)), C.fine, 0.5 * twig(p, 15, 0.05) * (1 - f)), rough: 0.27, wet: 0.8, part: f > 0.5 ? REST.fat : REST.heart, grain: 5, strength: 0.2 }; }); drop(m);
  const tube = (pts, r, col) => { const q = F.sweep(pts, { sides: 14, rows: 12, section: () => r, taper: [2, 2] }); F.paint(q, () => ({ col, rough: 0.3, wet: 0.7, part: REST.vessel, grain: 6, strength: 0.15 })); return drop(q); };
  return F.merge([m, tube([[34, 418, 24], [28, 440, 24], [22, 462, 16], [30, 482, -2], [44, 484, -26], [48, 462, -46]], 11.5, C.aorta), tube([[52, 420, 30], [48, 440, 30], [40, 458, 12], [16, 462, -8]], 11, C.lungArtery), tube([[4, 420, -6], [0, 446, -4], [-2, 476, -4], [2, 506, -10]], 9, C.lungArtery)]);
}
function dome(F) {
  const m = F.sheet((u, v) => { const a = u * 2 * Math.PI, r = Math.sqrt(v), y0 = 318, p = inside(y0, a, 13), x = CX + (p[0] - CX) * r, zf = Math.min(p[2], 62), z = -8 + (mix(p[2], zf, 0.5 + 0.5 * Math.sin(a)) + 8) * r; return [x, Math.max(domeY(x, z), 292) + 0.4, z]; }, { nu: 32, nv: 5, thick: 2.4, rim: 1.2 });
  F.paint(m, p => { const x = p[0], c = Math.min(1, Math.hypot((x - 30) / 48, (p[2] + 5) / 26)); return { col: mix3(COL.sheath, mix3(COL.dia, COL.diaPale, 0.25 + 0.2 * nz(p[0] / 4, p[1] / 20, p[2] / 9)), smooth(0.7, 1, c)), rough: 0.34, wet: 0.7, part: REST.dia, grain: 5, strength: 0.25 }; }); drop(m); delete m.face; return m;
}
const STOM = [[84, 332, -26], [98, 318, -20], [104, 292, -8], [101, 262, 8], [90, 236, 24], [70, 217, 36], [46, 208, 42], [24, 208, 38], [8, 212, 28]];
function stomach(F) {
  const m = F.limb(STOM, [[-0.13, 0, 0], [-0.09, 19, 17], [0.0, 31, 29], [0.12, 35, 33], [0.3, 34, 31], [0.46, 30, 27], [0.6, 25, 23], [0.74, 20, 19], [0.86, 15, 14], [0.95, 10.5, 10], [1.02, 9, 9], [1.05, 0, 0]], { sides: 26, rows: 34, up: [0, 0, 1], shape: (t, a, r) => r * (1 + 0.02 * nz(t * 6, Math.cos(a) * 1.5, Math.sin(a) * 1.5) - 0.07 * bell((t - 0.63) / 0.035)) });
  F.paint(m, p => { const s = 0.5 + 0.5 * fbm(nz, p[0] / 22, p[1] / 22, p[2] / 22, 2); return { col: mix3(mix3(C.stomachDeep, C.stomach, 0.3 + 0.7 * s), C.fine, 0.62 * Math.max(twig(p, 24, 0.05), 0.7 * twig(p, 12, 0.05, 7))), rough: 0.25, wet: 0.85, part: REST.stomach, grain: 5, strength: 0.18 }; }); return drop(m);
}
// large bowel: up the right side, across under liver and stomach, down the left, one S to the middle. Puckered into pouches by three bands
const COLON = [[-58, -18, -8], [-66, 10, -4], [-68, 50, -2], [-68, 92, 0], [-67, 130, 2], [-58, 152, 14], [-36, 150, 38], [-8, 136, 54], [24, 128, 58], [58, 138, 54], [90, 160, 40], [112, 190, 14], [122, 214, -16], [129, 196, -34], [130, 150, -32], [129, 100, -26], [128, 50, -20], [122, 4, -14], [106, -30, -6], [78, -42, 4], [56, -30, 0], [46, -46, -22], [38, -72, -44]];
const colonR = u => mix(26, 18.5, smooth(0.05, 0.75, u));
function colon(F) {
  const c = F.curve(COLON), Lc = c.length, n = Math.round(Lc / 29), M = n * 6, rows = Array.from({ length: M + 1 }, (_, i) => i / M), r = rng(9), jit = Array.from({ length: n + 2 }, () => (r() - 0.5) * 0.5), phase = u => { const x = u * n; return x + mix(jit[Math.floor(x)], jit[Math.floor(x) + 1], smooth(0, 1, x % 1)) * 0.5; };
  const m = F.sweep(c, { sides: 18, rows, up: [0, 0, 1], section: (u, a) => { const x = phase(u), f = Math.abs(((x % 1) + 1) % 1 - 0.5) * 2, crease = smooth(0.62, 1, f), band = Math.max(...[0.25, 2.35, 4.45].map(q => bell(Math.sin((a - q) / 2) / 0.09))); return colonR(u) * (1 - 0.17 * crease * (1 - band) - 0.06 * band + 0.03 * Math.cos(3 * (a - 0.25) + 3.1)); } });
  const at = m.cut; F.paint(m, (p, q, i) => { const u = m.uv[2 * i + 1], x = phase(u), f = Math.abs(((x % 1) + 1) % 1 - 0.5) * 2, k = c(u), fr = norm([0, 0, 1]), t = c.tangent(u), A = norm(mad(fr, t, -dot(fr, t))), B = cross(t, A), d = sub(p, k), a = Math.atan2(dot(d, B), dot(d, A)), band = Math.max(...[0.25, 2.35, 4.45].map(z => bell(Math.sin((a - z) / 2) / 0.07))), s = 0.5 + 0.5 * fbm(nz, p[0] / 14, p[1] / 14, p[2] / 14, 2); void at; return { col: mix3(mix3(mix3(C.colonDeep, C.colon, 0.35 + 0.65 * s), C.band, 0.55 * band), C.fine, 0.5 * twig(p, 14, 0.05) * (1 - band)), rough: 0.28, wet: 0.8, part: REST.colon, grain: 5, strength: 0.18, ao: 1 - 0.4 * smooth(0.6, 1, f) * (1 - band) }; }); return drop(m);
}
// the small bowel is one tube: a rope laid in loops into the colon's frame and left to settle (stiff, never through itself, held by
// the frame, the wall in front and the back). Its middles, 6.5 mm apart
const Rg = 12.6;
let ROPE = null; export function rope() {
  if (ROPE) return ROPE; const N = 430, step = 6.6, r = rng(41), P = [], c = []; { const q = 90; for (let i = 0; i <= q; i++) c.push(i / q); }
  // laid out: three storeys of loops from the back to the front, their turns uneven
  const way = []; for (let k = 0; k < 3; k++) { const z = [-30, 2, 34][k]; for (let i = 0; i < 10; i++) { const y = (k % 2 ? i : 9 - i) * 14.5 - 22, x = [-24, 84][(i + k) % 2], t = r(), far = 0.35 + 0.65 * t, turn = (r() - 0.5) * 34; way.push([30 + (x - 30) * far, y + turn * 0.6, z + (r() - 0.5) * 16], [30 + (x - 30) * far * 0.75 + (r() - 0.5) * 26, y + turn + (r() - 0.5) * 30, z + (r() - 0.5) * 22]); } }
  const l = []; for (let i = 0; i + 1 < way.length; i++) { const d = dist(way[i], way[i + 1]), n = Math.max(1, Math.round(d / step)); for (let k = 0; k < n; k++) l.push(mix3(way[i], way[i + 1], k / n)); } for (let i = 0; i < Math.min(N, l.length); i++) P.push(l[i].slice());
  const cl = []; { const K = 90; for (let i = 0; i <= K; i++) { const u = i / K, j = u * (COLON.length - 1), a = Math.min(COLON.length - 2, Math.floor(j)); cl.push([mix3(COLON[a], COLON[a + 1], j - a), colonR(u)]); } } for (const p of STOM) cl.push([p, 24]);
  const n = P.length, D = 2 * Rg - 0.8; for (let it = 0; it < 520; it++) {
    const push = P.map(() => [0, 0, 0]), heat = 1 - it / 520;
    for (let i = 0; i < n; i++) for (let j = i + 5; j < n; j++) { const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], dz = P[i][2] - P[j][2], q = dx * dx + dy * dy + dz * dz; if (q > D * D || q < 1e-9) continue; const d = Math.sqrt(q), f = (D - d) / d * 0.34; push[i][0] += dx * f; push[i][1] += dy * f; push[i][2] += dz * f; push[j][0] -= dx * f; push[j][1] -= dy * f; push[j][2] -= dz * f; }
    for (let i = 0; i < n; i++) { const p = P[i], f = push[i]; for (const [q, R] of cl) { const e = sub(p, q), d = Math.hypot(...e), k = R + Rg - 1; if (d < k && d > 1e-6) for (let a = 0; a < 3; a++) f[a] += e[a] / d * (k - d) * 0.4; }
      const zf = wallZ(p[0], clamp(p[1], -90, 200), 13 + Rg), zb = -78; if (p[2] > zf) f[2] += (zf - p[2]) * 0.5; if (p[2] < zb) f[2] += (zb - p[2]) * 0.5; if (p[1] < -52) f[1] += (-52 - p[1]) * 0.4; f[1] += (p[1] - 40) * 0.002 * heat; f[0] += (p[0] - 32) * 0.003 * heat; f[2] += 0.10 * heat;
      if (i > 1 && i < n - 2) for (let a = 0; a < 3; a++) f[a] += 0.22 * (-(P[i - 2][a] + P[i + 2][a]) / 6 + (P[i - 1][a] + P[i + 1][a]) * 2 / 3 - p[a]); }
    for (const [i, q] of [[0, [92, 122, -52]], [1, [87, 118, -50]], [n - 1, [-50, 18, -22]], [n - 2, [-43.6, 18, -22]]]) for (let a = 0; a < 3; a++) push[i][a] += (q[a] - P[i][a]) * 0.35;   // (its two ends: from behind the stomach, into the large bowel)
    for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) P[i][a] += clamp(push[i][a], -4, 4);
    for (let e = 0; e < 6; e++) for (let i = 0; i + 1 < n; i++) { const a = P[i], b = P[i + 1], d = dist(a, b), f = (d - step) / d * 0.5; for (let k = 0; k < 3; k++) { const v = (b[k] - a[k]) * f; a[k] += v; b[k] -= v; } }
  }
  let near = 1e9; for (let i = 0; i < n; i++) for (let j = i + 7; j < n; j++) near = Math.min(near, dist(P[i], P[j])); ROPE = { P, near }; return ROPE;
}
function gutTube(F, sides = 18, every = 0.9) {
  const { P } = rope(), c = F.curve(P, { steps: 4 }), rows = Math.round((P.length - 1) * 0.86 / every), w = noise3(77);
  const m = F.sweep(c, { sides, rows, up: [0, 0, 1], section: (u, a) => Rg * (0.985 + 0.05 * w(u * 60, 1, 2) - 0.035 * bell((((u * 58 + 2 * w(u * 20, 4, 1)) % 1 + 1) % 1 - 0.5) / 0.2)) });
  F.paint(m, (p, n, i) => { const u = m.uv[2 * i + 1], s = 0.5 + 0.5 * fbm(nz, p[0] / 12, p[1] / 12, p[2] / 12, 2), t = 0.5 + 0.5 * w(u * 14, 7, 3); return { col: mix3(mix3(C.gutDeep, C.gut, 0.3 + 0.5 * s + 0.2 * t), C.fine, 0.5 * twig(p, 11, 0.06, 3)), rough: 0.22, wet: 0.95, part: REST.gut, grain: 5, strength: 0.15 }; }); return drop(m);
}
export function gut(F) { return { lungR: lung(F, -1), lungL: lung(F, 1), heart: heart(F), dome: dome(F), stomach: stomach(F), colon: colon(F), small: gutTube(F) }; }
void D2R; void liverFront; void add; void mul;
