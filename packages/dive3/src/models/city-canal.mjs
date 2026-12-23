// The canal as it runs past the park, in the round: its water, a stone wall on each side with the walk on it, a grass bank, the street behind. The ground's picture
// has three metres to a texel: from 400 m up a bank painted in it is a flight of stairs, so here it is a mesh with one smooth line for each bank. Metres, east and north of the spot.
//   MID     the middle of the water, by hand through the plan's own pieces of it (ours, city-place.mjs)
//   canal() stations every STEP metres along it: { p, v (the way across, to the left), l, r: metres from the middle to each bank, s: metres along }
import { lin, mix, mix3, smooth, noise3, clamp } from '../../../../tools/forms/math.mjs';
import { STONE, V } from './city-kit.mjs';
export const WATER = 6, STEP = 26;
const { hypot, abs, min, max, round, exp } = Math, N3 = noise3(83);
const MID = '-1870,430 -1791,346 -1680,236 -1571,98 -1530,-10 -1470,-120 -1435,-191 -1402,-236 -1358,-272 -1302,-318 -1241,-350 -1177,-372 -1074,-394 -994,-400 -873,-392 -801,-387 -737,-370 -688,-341 -652,-326 -610,-328 -559,-348 -508,-378 -431,-436 -385,-470 -301,-522 -248,-543 -150,-570 -51,-605 50,-650 125,-719 155,-780 164,-850 166,-920 176,-985 190,-1040 233,-1110 297,-1148 384,-1159 518,-1134 620,-1120 744,-1112 842,-1135 916,-1194 970,-1270 1030,-1390 1100,-1558 1128,-1609'.split(' ').map(q => q.split(',').map(Number));
// a smooth line through the points, a point every `step` metres
function spline(P, step) {
  const Q = []; for (let i = 0; i + 1 < P.length; i++) { const [a, b, c, d] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]]; for (let k = 0; k < 24; k++) { const t = k / 24; Q.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } Q.push(P[P.length - 1]);
  const O = [Q[0]]; let left = step; for (let i = 1; i < Q.length; i++) { const l = hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); let s = left; for (; s <= l; s += step) O.push([mix(Q[i - 1][0], Q[i][0], s / l), mix(Q[i - 1][1], Q[i][1], s / l)]); left = s - l; } return O;
}
const even = (A, w) => A.map((_, i) => { let s = 0, t = 0; for (let k = -3 * w; k <= 3 * w; k++) { const j = i + k; if (j < 0 || j >= A.length) continue; const g = exp(-k * k / (2 * w * w)); s += g * A[j]; t += g; } return s / t; });
// (the last face laid, turned over if it looks down)
const turnUp = B => { const t = B.i.length - 6, [a, b, c] = [B.i[t], B.i[t + 1], B.i[t + 2]].map(i => [B.p[3 * i], B.p[3 * i + 2]]); if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) for (const q of [t, t + 3]) { const h = B.i[q + 1]; B.i[q + 1] = B.i[q + 2]; B.i[q + 2] = h; } };
let RUN = null; const NEAR = new Map();   // (NEAR: the nearest station to the middle of each cell of 40 m)
export function canal(land) {
  if (RUN) return RUN; let L = spline(MID, STEP); { const x = even(L.map(p => p[0]), 3), y = even(L.map(p => p[1]), 3); L = L.map((_, i) => [x[i], y[i]]); }
  const across = i => { const a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // the plan's water that lies over the middle line, each bank by itself; where a road crosses there is none: the banks on both sides of it say where it is
  const side = (p, v, z) => { let d = 0, dry = 0; for (; d < 75; d += 1) { if (land(p[0] + z * v[0] * d, p[1] + z * v[1] * d) !== 'w') { if (++dry > 3) return d - 3; } else dry = 0; } return null; };
  const W = [1, -1].map(z => L.map((p, i) => { const q = side(p, across(i), z); return q === null || q < 14 || q > 62 ? null : q; })).map(A => A.map((q, i) => { if (q !== null) return q; let a = i, b = i; while (a >= 0 && A[a] === null) a--; while (b < A.length && A[b] === null) b++; return a < 0 && b >= A.length ? 28 : a < 0 ? A[b] : b >= A.length ? A[a] : mix(A[a], A[b], (i - a) / (b - a)); })).map(A => even(A, 4));
  return RUN = L.map((p, i) => ({ p, v: across(i), l: W[0][i], r: W[1][i], s: i * STEP }));
}
// how far a place is from the canal's water, metres (under 0: in it), and the nearest station
export function toWater(land, e, n) { const S = canal(land), c = round(e / 40) * 8192 + round(n / 40); let k = NEAR.get(c); if (k === undefined) { let d = 1e9; S.forEach((q, i) => { const w = hypot(q.p[0] - round(e / 40) * 40, q.p[1] - round(n / 40) * 40); if (w < d) { d = w; k = i; } }); if (d > 430) k = -1; NEAR.set(c, k); } if (k < 0) return { d: 999, k: 0 }; { let d = 1e9, b = k; for (let i = max(0, k - 2); i <= min(S.length - 1, k + 2); i++) { const w = hypot(S[i].p[0] - e, S[i].p[1] - n); if (w < d) { d = w; b = i; } } k = b; } const q = S[k], o = (e - q.p[0]) * q.v[0] + (n - q.p[1]) * q.v[1]; return { d: hypot(max(0, abs(o) - (o > 0 ? q.l : q.r)), max(0, abs((e - q.p[0]) * q.v[1] - (n - q.p[1]) * q.v[0]) - STEP)) || abs(o) - (o > 0 ? q.l : q.r), k }; }
// a bridge's two ends on the banks: from a place in the water, along u both ways
export function span(land, m, u) { const go = z => { for (let t = 0; t < 140; t += 1) if (toWater(land, m[0] + z * u[0] * t, m[1] + z * u[1] * t).d > 0) return t; return null; }, a = go(-1), b = go(1); return a === null || b === null ? null : [[m[0] - u[0] * a, m[1] - u[1] * a], [m[0] + u[0] * b, m[1] + u[1] * b]]; }
// what lies on each bank: metres from the water, metres up, the colour from there on. free(e, n): no house, no other water
const C = { wall: lin('#a3967f'), cope: lin('#c0b49b'), walk: lin('#a89c84'), grass: [.070, .098, .030], grass2: [.094, .122, .040], street: lin('#8b8477'), kerb: lin('#a89f8c') };
const BANK = [[0, 1.0, 'wall'], [.8, 3.3, 'walk'], [6.6, 3.3, 'grass'], [13.5, 4.5, 'grass2'], [18.5, 4.5, 'street'], [28.5, 4.5, 'grass2'], [38, .5, null]];
export function waterside(B, land, free) {
  const S = canal(land).filter((q, i, A) => i % 2 === 0 || i === A.length - 1), tone = (c, e, n, k = 1) => { const g = 1 + .30 * k * N3(e / 38, n / 38, 2) + .22 * k * N3(e / 11, n / 11, 5); return c.map(v => v * g); };
  // the water: three strips over its width; near each wall it lies in the wall's shade and shows it. uv: along and across, metres, for the ripple
  const at = (q, o, y) => V([q.p[0] + q.v[0] * o, q.p[1] + q.v[1] * o], y), up = [0, 1, 0];
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i], u0 = a.s % 256, u1 = u0 + b.s - a.s, F = [[-1, 0, .62], [-1, 9, 1], [1, 9, 1], [1, 0, .62]], O = (q, f) => (f[0] < 0 ? -q.r + f[1] : q.l - f[1]);
    for (let k = 0; k + 1 < F.length; k++) { const [f, g] = [F[k], F[k + 1]], P = [at(a, O(a, f), 1.5), at(b, O(b, f), 1.5), at(b, O(b, g), 1.5), at(a, O(a, g), 1.5)], c = [f, f, g, g].map(q => [q[2], q[2], q[2]]), uv = [[u0, 128 + O(a, f)], [u1, 128 + O(b, f)], [u1, 128 + O(b, g)], [u0, 128 + O(a, g)]]; B.face(P, c, WATER, { uv, nrm: up, rough: .5 }); turnUp(B); }
    // the banks, left and right; where something stands near the water they end sooner
    for (const z of [1, -1]) {
      const room = q => { if (q['room' + z] === undefined) { let o = 2; const w = z > 0 ? q.l : q.r; for (; o < 44; o += 1.5) { const x = q.p[0] + z * q.v[0] * (w + o), y = q.p[1] + z * q.v[1] * (w + o); if (!free(x, y)) break; } q['room' + z] = o - 3; } return q['room' + z]; }, R = min(room(a), room(b)); if (R < 2) continue;
      const w = q => (z > 0 ? q.l : q.r), pt = (q, [o, y]) => { const s = min(o, R), h = o > R ? .5 : y; return [at(q, z * (w(q) + s), h), [q.p[0] + z * q.v[0] * (w(q) + s), q.p[1] + z * q.v[1] * (w(q) + s)]]; };
      for (let k = 0; k + 1 < BANK.length; k++) { const c = C[BANK[k][2]], soft = /grass/.test(BANK[k][2]), [P0, e0] = pt(a, BANK[k]), [P1, e1] = pt(b, BANK[k]), [P2, e2] = pt(b, BANK[k + 1]), [P3, e3] = pt(a, BANK[k + 1]); if (BANK[k][0] >= R) break; const last = k + 2 === BANK.length, Q = [P0, P1, P2, P3], K = [e0, e1, e2, e3].map((e, j) => tone(last && j > 1 ? C.grass2 : c, ...e, soft ? 1 : .35)); const u = [0, 2].map(j => Q[1][j] - Q[0][j]), w2 = [0, 2].map(j => Q[3][j] - Q[0][j]); if (u[1] * w2[0] - u[0] * w2[1] < 0) { Q.reverse(); K.reverse(); } B.face(Q, K, STONE); }   // (all of it looks up)
    }
  }
}
void round; void smooth; void mix3; void clamp;
