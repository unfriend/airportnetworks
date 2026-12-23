// What is built in the park and round it, in metres about the spot (x east, y up, z south): every house of the city's own map (park-plan-data.mjs), raised to its height, the
// long blocks to the south and the station's halls among them; in the fair their roofs have its colours. And, ours, what a fair is known by from afar: the
// tall tower with its swings, a coaster on its posts, a second, smaller wheel, round striped tents. Largest houses first, so that a draw range drops the small ones.
import { TAU, add, mul, mad, norm, sub, cross, mix3, clamp, rng, lin, smooth } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';
import { PLAN, west } from './park-map.mjs';
import { Make } from './park-wheel.mjs';

export const FAIR = { tower: [500, 223], coaster: [558, 379], little: [352, 312], tents: [[490, 270, 9], [435, 137, 8.5], [565, 132, 9.5], [485, 376, 8], [467, 235, 6.5], [262, 286, 7]] };
const area = P => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return a / 2; };
const inFair = (e, n) => e > 170 && e < 660 && n > 40 && n < 420, TILE = lin('#8c5240'), TIN = ['#a8482f', '#c9a24e', '#5f8a8c', '#d9cfb8', '#7f5a72', '#cf7a3c', '#e2dccb', '#4f7f6a'].map(lin), WALL = ['#cbbd9f', '#d6cbb4', '#b9a88c', '#c7b48e', '#b5aa9c'].map(lin), DARK = lin('#3a352f');
const inside = (P, x, y) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < P[i][0] + (y - P[i][1]) / (P[j][1] - P[i][1]) * (P[j][0] - P[i][0])) k = !k; return k; };
// ears cut one by one: a roof of any outline (counter-clockwise from above)
function cut(P) { const I = P.map((_, i) => i), T = [], c = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); for (let g = 0; I.length > 3 && g < 900; g++) { let done = false; for (let k = 0; k < I.length; k++) { const a = I[(k + I.length - 1) % I.length], b = I[k], d = I[(k + 1) % I.length]; if (c(P[a], P[b], P[d]) <= 1e-6) continue; if (I.some(q => q !== a && q !== b && q !== d && c(P[a], P[b], P[q]) >= 0 && c(P[b], P[d], P[q]) >= 0 && c(P[d], P[a], P[q]) >= 0)) continue; T.push([a, b, d]); I.splice(k, 1); done = true; break; } if (!done) break; } if (I.length >= 3) for (let k = 1; k + 1 < I.length; k++) T.push([I[0], I[k], I[k + 1]]); return T; }
let made = null;
export function houses() {
  if (made) return made; const M = new Make(), r = rng(88), at = (p, y) => [p[0], y, -p[1]], o = { wet: 0, rough: 0.9 }, big = [], roofs = [], L = PLAN.houses.map(h => ({ ...h, P: area(h.R[0]) < 0 ? h.R[0].slice().reverse() : h.R[0], a: Math.abs(area(h.R[0])) })).filter(h => h.a > 62).sort((a, b) => b.a - a.a);
  L.forEach((h, q) => {
    const { P, a } = h, n = P.length, H = Math.max(2.6, h.h), m = P.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), fair = inFair(...m), red = h.c[0] - h.c[2] > 0.09, own = h.c.map(v => v * v * 1.15), pick = (T, k) => T[Math.floor(r() * T.length * 0.999 + k) % T.length];
    const tin = fair && r() < 0.62, roof = tin ? mix3(pick(TIN, 0), own, 0.25) : red || (!fair && a < 2600 && H > 7 && r() < 0.5) ? mul(TILE, 0.85 + 0.4 * r()) : mul(own, 0.85 + 0.35 * r()), wall = mul(mix3(pick(WALL, 0), fair ? pick(TIN, 0) : own, fair ? 0.35 : 0.15), 0.8), G = M; roofs.push([P, roof]);
    // walls: darker at the foot; a wall's own light is the drawing's
    P.forEach((p, i) => { const s = P[(i + 1) % n]; if (Math.hypot(s[0] - p[0], s[1] - p[1]) < 0.7) return; G.quad(at(p, 0), at(s, 0), at(s, H), at(p, H), v => mul(wall, v[1] > 0.1 ? 1 : 0.55), o); });
    // a long house of four corners has a ridge; all else is flat, a shade darker in its middle than at its rim
    const e = P.map((p, i) => { const s = P[(i + 1) % n]; return [s[0] - p[0], s[1] - p[1]]; }), len2 = e.map(v => Math.hypot(...v));
    if (n === 4 && H > 6.5 && !fair && a < 2600 && a > 110) { const k = len2[0] + len2[2] > len2[1] + len2[3] ? 0 : 1, w = (len2[(k + 1) % 4] + len2[(k + 3) % 4]) / 2, up = H + Math.min(4.2, 0.36 * w), A = i => P[(k + i) % 4], c = (x, y, t) => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t], m0 = c(A(3), A(0), 0.5), m1 = c(A(1), A(2), 0.5), hip = Math.min(0.3, 0.42 * w / Math.max(len2[k], 1)), a0 = c(m0, m1, hip), a1 = c(m0, m1, 1 - hip); G.quad(at(A(0), H), at(A(1), H), at(a1, up), at(a0, up), roof, o); G.quad(at(A(2), H), at(A(3), H), at(a0, up), at(a1, up), mul(roof, 0.96), o); G.tri(at(A(1), H), at(A(2), H), at(a1, up), roof, o); G.tri(at(A(3), H), at(A(0), H), at(a0, up), roof, o); }
    else { for (const t of cut(P)) G.tri(...t.map(i => at(P[i], H)), roof, o); }
    // the station and other wide halls: rows of lanterns let into the roof, and what stands on such roofs
    if (a > 900) { const k = len2.indexOf(Math.max(...len2)), d = norm([e[k][0], e[k][1], 0]), v = [-d[1], d[0]], R = 0.5 * Math.hypot(Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1]))), yaw = Math.atan2(d[1], d[0]), step = a > 9000 ? 21 : 13; for (let y = -R; y < R; y += step) for (let x = -R; x < R; x += step * 1.7) { const c = [m[0] + d[0] * x + v[0] * y, m[1] + d[1] * x + v[1] * y], s = step * 0.62, ok = [-1, 1].every(g => [-1, 1].every(f => inside(P, c[0] + d[0] * g * s + v[0] * f * 2.6, c[1] + d[1] * g * s + v[1] * f * 2.6))); if (!ok || r() < 0.18) continue; const tall = 0.9 + 0.8 * r(), box = r() < 0.2; M.box(at(c, H - 0.05), box ? [4, 2.4, 3.4] : [2 * s, tall, 3.2], box ? mul(own, 0.9) : mix3(lin('#c6cac6'), own, 0.35), o, yaw); } }
    big[q] = M.i.length / 3;
  });
  // (how many triangles the houses over 260 square metres are)
  let k = 0; while (k < L.length && L[k].a > 260) k++;
  return (made = { mesh: M.mesh(), big: big[Math.max(0, k - 1)], roofs });
}
export function rides() {
  const M = new Make(), o = { wet: 0, rough: 0.7 }, T = lin('#d8d2c4'), RED = lin('#b23a2c'), GOLD = lin('#cfa040'), BLUE = lin('#4c7f96'), STEEL = lin('#7c7f80'), up = (e, n, y) => [e, y, -n];
  // the tower: 117 m, a lattice mast that is one bar here (it is never nearer than a fifth of a kilometre), rings, a crown, and the swings half way up, flying
  { const [e, n] = FAIR.tower, c = up(e, n, 0); M.bar(c, up(e, n, 108), [1.75, 1.15], 4, mix3(T, BLUE, 0.25), o); for (let y = 12; y < 106; y += 13.4) M.turned(up(e, n, y), [[1.9, 0], [2.0, 0.9], [0, 0.9]], 8, y % 2 > 1 ? RED : T, o); M.turned(up(e, n, 106), [[1.4, 0], [4.6, 2.6], [4.6, 4.0], [1.8, 6.4], [0.5, 11.5], [0, 13]], 12, (j, i) => (j < 2 ? GOLD : i % 2 ? RED : T), o); const y = 71; M.turned(up(e, n, y), [[2.0, 0], [6.6, 1.5], [6.6, 2.2], [2.0, 3.2]], 16, (j, i) => (i % 2 ? RED : GOLD), o); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p = [Math.cos(a), 0, Math.sin(a)]; M.bar(add(up(e, n, y + 1.6), mul(p, 6.4)), add(up(e, n, y - 6.4), mul(p, 12.2)), 0.13, 3, STEEL, o); M.box(add(up(e, n, y - 7.6), mul(p, 12.4)), [1.1, 1.3, 1.1], i % 2 ? BLUE : RED, o, a); } M.turned(up(e, n, 0), [[9, 0], [9, 0.6], [0, 0.6]], 16, mul(T, 0.8), o); }
  // the coaster: a closed line that climbs, falls, turns over once and winds home; the track a flat ribbon on two rails' width, posts under it, taller ones in pairs
  { const [e, n] = FAIR.coaster, N = 120, th = -0.24, C = []; for (let i = 0; i < N; i++) { const t = i / N * TAU, x = 21 * Math.cos(t) + 7 * Math.cos(3 * t), z = 30 * Math.sin(t) - 6 * Math.sin(2 * t), y = 4 + 24 * Math.max(0, Math.sin(t * 0.5) ** 14) + 9 * (0.5 + 0.5 * Math.cos(3 * t + 0.6)) * (1 - 0.5 * Math.sin(t / 2) ** 2) + 3 * Math.sin(5 * t); C.push([e + x * Math.cos(th) - z * Math.sin(th), Math.max(2.6, y), -(n + x * Math.sin(th) + z * Math.cos(th))]); }
    for (let i = 0; i < N; i++) { const a = C[i], b = C[(i + 1) % N]; M.bar(a, b, [0.62, 0.62], 3, i % 20 < 10 ? RED : mix3(RED, GOLD, 0.35), o); if (i % 3 === 0) { M.bar([a[0], 0, a[2]], a, 0.28, 3, STEEL, o); if (a[1] > 13) { M.bar([a[0] + 3.2, 0, a[2]], a, 0.22, 3, STEEL, o); M.bar([a[0] - 3.2, 0, a[2]], a, 0.22, 3, STEEL, o); } } } }
  // the small wheel: 30 m, gondolas like flowers
  { const [e, n] = FAIR.little, H = 17, R = 13, th = 0.5, on = (q, i, k, z = 0) => { const a = i / k * TAU, x = q * Math.cos(a); return [e + x * Math.cos(th) + z * Math.sin(th), H + q * Math.sin(a), -n - x * Math.sin(th) + z * Math.cos(th)]; }; for (const z of [-0.9, 0.9]) for (let i = 0; i < 16; i++) { M.bar(on(R, i, 16, z), on(R, i + 1, 16, z), 0.26, 3, T, o); if (i % 2) M.bar(on(0, i, 16, z), on(R, i, 16, z), 0.15, 3, GOLD, o); } for (let i = 0; i < 16; i++) M.turned(add(on(R + 0.4, i, 16), [0, -2.2, 0]), [[0.5, 0], [1.35, 0.9], [1.35, 1.5], [0, 2.4]], 6, i % 3 ? (i % 3 > 1 ? BLUE : RED) : GOLD, o); for (const s of [-1, 1]) for (const z of [-1.8, 1.8]) M.bar(on(0, 0, 16, z), add(on(0, 0, 16, 2.4 * z), [6 * s * Math.cos(th), -H, -6 * s * Math.sin(th)]), 0.36, 4, STEEL, o); }
  // tents: a wall, a wide striped cone, a flag
  FAIR.tents.forEach(([e, n, R], k) => { const c = [RED, BLUE, GOLD, lin('#5c8a6a'), RED, BLUE][k], N = 16; M.turned(up(e, n, 0), [[R * 0.94, 0], [R * 0.94, 3.0], [R * 1.06, 3.2], [R * 0.42, 5.6 + 0.16 * R], [R * 0.05, 7.4 + 0.3 * R], [0, 8.4 + 0.3 * R]], N, (j, i) => mul(i % 2 ? T : c, j ? 1 : 0.7), o); });
  return M.mesh();
}
void mad; void sub; void cross; void clamp; void smooth; void west; void DARK; void D3_SUN;
