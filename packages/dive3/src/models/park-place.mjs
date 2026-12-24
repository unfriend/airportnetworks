// Where everything in the park stands, in metres east and north of the spot (the blanket's middle), and when each tree changes its
// level: worked out from the seat's fixed path (sets/look.js: 0.7 m over and 1.2 m behind the focus in the room, a unit 0.36 m).
import { TAU, clamp, smooth, rng, noise3, lin } from '../../../../tools/forms/math.mjs';
import { poisson } from '../../../../tools/forms/scatter.mjs';
import { PL } from '../sets/places.js';
import { PLAN, parkEdge, way, roof, west } from './park-map.mjs';
import { covered, rim } from './park-beyond.mjs';

const n3 = noise3(77);
export const WHEEL = PL.meadow && [PL.wheel ? PL.wheel.at[0] : 86, PL.wheel ? PL.wheel.at[1] : 122], SOLO = PL.solitary, AV = PL.avenue;
const M = PL.meadow, B = AV.bearing * Math.PI / 180, avDir = [Math.sin(B), Math.cos(B)], av0 = AV.points[0];
// metres outside the meadow's edge (under 0: on the lawn). Its edge is no circle: four bays, and four tongues of wood that run out into the
// lawn between them, and three arms of it that reach out into the wood (long under 0); it stays inside the first picture of the ground (park-ground.mjs, 256 m about the spot)
const TONGUE = [[2.62, 62, 0.13], [3.65, 48, 0.12], [-0.62, 66, 0.14], [0.38, 40, 0.11], [-2.05, 34, 0.12], [0.10, -44, 0.17], [-1.05, -34, 0.22], [2.05, -34, 0.16], [3.2, 26, 0.2]];
export const outside = (e, n) => {
  const x = e - M.at[0], y = n - M.at[1], a = Math.atan2(y, x), r = Math.hypot(x, y); let R = M.r * (0.93 + 0.10 * Math.cos(2 * a + 0.5) + 0.05 * Math.cos(3 * a - 0.9) + 0.10 * n3(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 0.5) + 0.055 * n3(Math.cos(a) * 9, Math.sin(a) * 9, 4));
  for (const [b, long, w] of TONGUE) { const d = Math.atan2(Math.sin(a - b), Math.cos(a - b)); R -= long * Math.exp(-d * d / (w * w)); } return Math.max(r - R, Math.max(Math.abs(e), Math.abs(n)) - 244);
};
// the avenue: metres along it (from where its trees begin) and off its middle
export const avenue = (e, n) => { const x = e - av0[0], y = n - av0[1]; return [x * avDir[0] + y * avDir[1] - AV.from, x * avDir[1] - y * avDir[0]]; };
// four worn paths over the lawn, one to the wheel, one past the blanket: metres from the nearest one's middle
const PATHS = [[[-190, -30], [-120, -22], [-62, 6], [-44, 40], [-20, 78], [30, 100], [70, 112]], [[-62, 6], [-40, -30], [-70, -90], [-60, -170], [-20, -250]], [[70, 112], [95, 60], [140, 10], [190, -30], [216, -60]], [[-62, 6], [-38, -3], [-17, -6.4], [3, -8.2], [22, -13], [52, -30], [96, -46], [150, -62], [214, -66]]].map(P => { const L = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 12; k++) { const t = k / 12, q = j => P[clamp(i + j, 0, P.length - 1)], c = m => 0.5 * (2 * q(0)[m] + (q(1)[m] - q(-1)[m]) * t + (2 * q(-1)[m] - 5 * q(0)[m] + 4 * q(1)[m] - q(2)[m]) * t * t + (3 * q(0)[m] - q(-1)[m] - 3 * q(1)[m] + q(2)[m]) * t ** 3); L.push([c(0), c(1)]); } L.push(P[P.length - 1]); return L; });
const seg = (e, n, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], f = clamp(((e - a[0]) * x + (n - a[1]) * y) / (x * x + y * y)); return Math.hypot(e - a[0] - f * x, n - a[1] - f * y); };
export const path = (e, n) => { let d = 1e9; for (const P of PATHS) for (let i = 0; i < P.length - 1; i++) { if (Math.abs(P[i][0] - e) > 24 || Math.abs(P[i][1] - n) > 24) continue; d = Math.min(d, seg(e, n, P[i], P[i + 1])); } return d; };

// ---- the trees ----
// Out of the city's register, tree by tree, wherever the plan is the real one (park-plan.mjs); by hand on our own lawn; and grown here where the register
// is silent: the belt of wood round the meadow, the woods nobody counts (the plan's `cover`), and the squares west of the railway.
export const SOLOS = [[...SOLO, 1]];
let grown = null;
// the wood of ours: how likely a place is to have a tree. The belt round the meadow with its gaps; behind it, groves with glades between
const woody = (e, n, o) => { const g = 0.5 + 0.5 * n3(e / 34, n / 34, 12), s = 0.5 + 0.5 * n3(e / 95, n / 95, 31); if (o < 62) return o < 30 ? 1 : 0.55 + 0.45 * g; if (west(e, n) > -8) return smooth(0.44, 0.66, 0.62 * s + 0.38 * g) * 0.95; return Math.max(smooth(0.30, 0.62, PLAN.cover(e, n)), 0.12 * g); };
export function trees() {
  if (grown) return grown; const r = rng(2026), L = [], G = new Map(), key = (e, n) => Math.floor(e / 12) + ',' + Math.floor(n / 12);
  const put = (e, n, kind, s, o = {}) => { const t = { e, n, kind, s, yaw: r() * TAU, tall: 0.26 * (r() - 0.5), tone: r(), shade: 0, wide: WIDE[kind] * s, ...o }; L.push(t); const k = key(e, n); if (!G.has(k)) G.set(k, []); G.get(k).push(t); };
  const crowded = (e, n, w, k) => { const x = Math.floor(e / 12), y = Math.floor(n / 12); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const t of G.get((x + i) + ',' + (y + j)) || []) if (Math.hypot(t.e - e, t.n - n) < k * 0.5 * (t.wide + w)) return true; return false; };
  const wd = Math.hypot(...WHEEL), wheelOff = (e, n) => { const k = clamp((e * WHEEL[0] + n * WHEEL[1]) / wd - wd, 0, 42) / wd; return Math.hypot(e - WHEEL[0] * (1 + k), n - WHEEL[1] * (1 + k)); };
  // on the lawn: single ones and small groups, none where you fall, none before the wheel's axle
  for (const [e, n, k, s] of LAWN) put(e, n, k, s, { lawn: true });
  // the register's: not on our lawn, not in the wheel's place
  for (const t of PLAN.trees) {
    const o = outside(t.e, t.n), a = avenue(t.e, t.n), w = Math.hypot(t.e - WHEEL[0], t.n - WHEEL[1]); if (o < 5 || w < 37 || (Math.abs(a[1]) < 8.4 && a[0] > -260) || path(t.e, t.n) < 2.5) continue;
    const kind = { a: 'a', b: r() < 0.72 ? 'b' : 'a', c: 'c', d: 'd', e: 'e', f: 'f', r: 'b' }[t.k], wide = t.w * (0.9 + 0.25 * r()) * 1.12, s = clamp(wide / WIDE[kind], 0.16, 1.25);
    put(t.e, t.n, kind, s, { deep: Math.max(0, o), red: t.k === 'r' && r() < 0.8, tall: clamp(t.h / (HIGH[kind] * s) - 1, -0.24, 0.42) });
  }
  // the belt at our meadow's rim: clumps of three to five whose crowns touch, with a gap here and there; behind them closed, tree by tree
  // (none close behind the wheel either, seen from the blanket: far things are drawn nearer (sets/look.js, the pull), and a flat card's middle would come through the rim)
  const free = (e, n) => { const o = outside(e, n), a = avenue(e, n); return o > 1 && wheelOff(e, n) > 46 && !(a[0] > -240 && Math.abs(a[1]) < 34) && path(e, n) > 4.5 && Math.hypot(e, n) < parkEdge(e, n) - 7 && !way(e, n) && !way(e + 2, n) && !way(e - 2, n) && !way(e, n + 2) && !way(e, n - 2) && !roof(e, n) && !roof(e + 3, n) && !roof(e - 3, n) && !roof(e, n + 3) && !roof(e, n - 3); };
  const thin = o => 1 + 0.34 * smooth(90, 200, o);   // (deep in, only ever seen from above: a third fewer, a little larger)
  const P = poisson({ box: [-640, -660, 1000, 670], inside: free }, (e, n) => { const o = outside(e, n), q = 0.5 + 0.5 * n3(e / 15, n / 15, 12); return o < 62 ? 6.4 + 6.2 * q * q * smooth(26, 4, o) + 1.8 * smooth(10, 60, o) : (7.6 + 4.6 * q) * thin(o); }, r);
  for (const [e, n] of P) { const o = outside(e, n), w = woody(e, n, o); if (r() > w) continue; const g = n3(e / 60, n / 60, 3) + 0.30 * (r() - 0.5), kind = g > 0.40 ? 'c' : g < -0.05 ? 'a' : g > 0.24 && r() < 0.35 ? 'd' : 'b', s = (0.60 + 0.46 * r()) * (0.84 + 0.20 * smooth(0, 22, o)) * (0.5 + 0.5 * thin(o)); if (crowded(e, n, WIDE[kind] * s, 0.62)) continue; put(e, n, kind, s, { deep: o, red: r() < 0.035 }); }
  // over the edge: where the city's own wood begins its cloth of crowns (sets/city.js), ours stand up out of it, close at first and thinner and thinner, so nobody sees where one ends; and all over the open green between our edge and the houses or the quay, where the ground is only painted
  const past = (e, n) => Math.hypot(e, n) - parkEdge(e, n), Q = poisson({ box: [-900, -1150, 1300, 1000], inside: (e, n) => { const d = past(e, n); return d > -7 && d < 270 && Math.abs(avenue(e, n)[1]) > 13 && (covered(e, n) || rim(e, n)); } }, (e, n) => (rim(e, n) ? 7.4 + 5 * (0.5 + 0.5 * n3(e / 40, n / 40, 5)) : 10 + 5 * (0.5 + 0.5 * n3(e / 40, n / 40, 5)) + 0.06 * Math.max(0, past(e, n) - 110)), r);
  for (const [e, n] of Q) { const g = n3(e / 60, n / 60, 3) + 0.4 * (r() - 0.5); put(e, n, g > 0.3 ? 'c' : g < -0.05 ? 'a' : 'b', 0.85 + 0.35 * r(), { deep: 300, over: true, rim: !covered(e, n), red: r() < 0.02 }); }
  return (grown = L);
}
// each kind's crown and height, metres, at size 1 (park-tree.mjs, KIND)
export const WIDE = { a: 15.6, b: 13, c: 13, d: 11, e: 7.2, f: 6.2, shrub: 4.4 }, HIGH = { a: 18, b: 20, c: 24, d: 19, e: 19, f: 24, shrub: 2.8 };
// on our own lawn, by hand: [east, north, kind, size]. The first ones west of the blanket throw their shade towards it
const LAWN = [[-34.5, -9, 'b', 0.98], [-49, 1, 'a', 0.86], [-54, -15, 'b', 0.72], [-92, 62, 'c', 1.0], [-106, 76, 'c', 0.80], [-88, 81, 'a', 0.62], [-52, 104, 'b', 1.0], [-38, 113, 'b', 0.85], [38, 112, 'a', 0.86], [131, 88, 'a', 0.95], [120, 74, 'b', 0.82], [143, 71, 'a', 0.8], [-128, -8, 'a', 1.0], [-118, 9, 'a', 0.8], [150, -30, 'b', 1.0], [98, -120, 'c', 0.95], [109, -131, 'c', 0.8], [-84, -118, 'b', 0.95], [160, 22, 'b', 0.8], [44, -78, 'd', 0.95], [53, -86, 'd', 0.8], [40, -90, 'd', 0.72], [-22, -112, 'a', 0.9], [-34, -120, 'b', 0.7], [78, 24, 'b', 0.62]];
// a tree's own green (or copper), linear: what its picture and its place in the park from above are tinted with
const HUE = { a: lin('#5d8232'), b: lin('#7a9a3c'), c: lin('#7d9462'), d: lin('#4b6b42'), e: lin('#3f5f42'), f: lin('#6d8f3a'), shrub: lin('#6b8a3c') }, COPPER = lin('#7a4a38');
export const tintOf = t => { const g = 0.46 + 0.30 * t.tone, y = (t.yaw * 1.618 % 1) - 0.5; return (t.red ? COPPER : HUE[t.kind]).map((v, i) => Math.min(1, v * g * [1.08 + 0.36 * y, 1, 1.2 - 0.34 * y][i])); };
// shrubs where wood meets lawn, in drifts: before the trees, between them, and some out on the lawn's rim
let bushes = null;
export function shrubs() {
  if (bushes) return bushes; const r = rng(515), L = [];
  for (let k = 0; k < 90000 && L.length < 420; k++) { const e = 512 * (r() - 0.5), n = 512 * (r() - 0.5), o = outside(e, n), w = avenue(e, n); if (o < -13 || o > 5 || n3(e / 21, n / 21, 8) < 0.02 + 0.03 * Math.max(0, -o - 3) || path(e, n) < 3 || Math.hypot(e - WHEEL[0], n - WHEEL[1]) < 40 || Math.hypot(e, n) < 70 || (w[0] > -20 && Math.abs(w[1]) < 16) || L.some(b => Math.hypot(b.e - e, b.n - n) < 2.2)) continue; L.push({ e, n, kind: 'shrub', s: 0.55 + 1.15 * r() * r(), yaw: r() * TAU, tall: 0.3 * (r() - 0.5), tone: r(), shade: 0 }); }
  return (bushes = L);
}

// ---- the seat's path and the levels ----
const U = Z => 10 ** Z / 2, PER = 370 * Math.hypot(0.7 / 0.36, 1.2 / 0.36);
// how wide (px) something of `size` metres at (e, n), its middle h up, is seen from the seat at Z
export const pxAt = (Z, e, n, h, size) => { const u = U(Z), y = 0.7 / 0.36 * u, s = -1.2 / 0.36 * u; return size * PER / Math.hypot(e, n - s, h - y); };
export const AIR = 400;   // units: past it the air has taken everything (sets/look.js)
// windows [Z in, Z out, level] of one tree: from: the px each level begins at, finest first; the last is born at `born`
export function windows(t, from, size, h, born, gone) {
  const out = []; let now = -1, zin = born; const z1 = gone;
  for (let Z = born; Z > z1; Z -= 0.01) {
    const u = U(Z), behind = t.n < -1.2 / 0.36 * u - 6 ? 0.4 : 1, air = 1 - 0.5 * smooth(18, 34, Math.hypot(t.e, t.n) / u), w = pxAt(Z, t.e, t.n, h, size) * behind * air;   // (in the haze a coarser one does)
     let l = from.length - 1; for (let i = 0; i < from.length; i++) if (w >= from[i] * (i >= now && now >= 0 ? 1 : 0.88)) { l = i; break; } if (now >= 0 && l > now && w > from[now] * 0.75) l = now;
    if (l !== now) { if (now >= 0) out.push([zin, Z, now]); now = l; zin = Z; }
  }
  out.push([zin, z1, now]); return out;
}
// yaw, stretch and shade packed as sets/park.js reads them
export const packed = t => { const s = Math.sin(t.yaw / 2), c = Math.cos(t.yaw / 2), k = Math.sqrt(1 - Math.min(0.9, t.tall * t.tall + t.shade * t.shade)); return [t.tall, s * k, t.shade, c * k]; };
