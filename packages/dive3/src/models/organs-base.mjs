// The ground the opening's models stand on (organs.mjs, and the person's belly in person-cloth.mjs). Everything of the opening is
// worked in millimetres about the focus on the story's own axes: [east, up, south]. In the seat you look north: the person's head
// is up on the left, the feet down on the right, the right flank under you. Bearings go from north by east.
// Here: the opening's outline and how deep it goes, the skin over it, the liver's front and its lower edge, the colours.
import { add, mul, mad, clamp, mix, smooth, bell, lin, noise3, norm, cross, sub, dot, mix3, curve, fbm } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { trunkD, landmarks } from './person-body.mjs';

export const B = PL.body, FO = B.Fo.map(v => v * 1000), U = 100, S = Math.SQRT1_2, D2R = Math.PI / 180;   // U: mm a model unit (ZF('size_liver') / 2)
export const wrap = b => ((b % 360) + 360) % 360, over = b => wrap(b + 180) - 180;   // (over: -180 to 180 about north)
export const toP = q => [FO[0] + S * (q[0] - q[2]), FO[1] - S * (q[0] + q[2]), FO[2] + q[1]];   // -> the body's frame P, mm (person.mjs)
export const at = (b, r, h = 0) => [r * Math.sin(b * D2R), h, -r * Math.cos(b * D2R)];
export const polar = q => [wrap(Math.atan2(q[0], -q[2]) / D2R), Math.hypot(q[0], q[2])];
export const story = (F, m) => { const o = F.scaled(m, 1 / U); for (const k of ['cut', 'tan', 'face', 'map', 'ring', 'ends', 'pig']) delete o[k]; return o; };

// the skin's height over the focus at a place: the belly's own, with what shows on it (person-body.mjs), never a hem's or a band's dent
const skins = new Map();
export function skin(b, r) {
  const k = Math.round(wrap(b) * 1e4) * 1e6 + Math.round(r * 4e3); let v = skins.get(k); if (v !== undefined) return v;
  const [x, y] = toP(at(b, r)), f = z => trunkD(x, y, z) - landmarks(x, y, z); let a = -40, c = 190; for (let i = 0; i < 34; i++) { const m = (a + c) / 2; if (f(m) > 0) c = m; else a = m; }
  v = (a + c) / 2 - FO[2]; skins.set(k, v); return v;
}
export const skinUp = (b, r) => { const e = 1.5, p = at(b, r), g = (dx, dz) => { const [c, q] = polar([p[0] + dx, 0, p[2] + dz]); return skin(c, q); }; return norm([(g(-e, 0) - g(e, 0)) / (2 * e), 1, (g(0, -e) - g(0, e)) / (2 * e)]); };

// a value by bearing from twelve numbers, 30 degrees apart, running on smoothly
export const round = T => b => { const x = wrap(b) / 30, i = Math.floor(x), t = x - i, p = k => T[(i + k + 12) % 12], [a, c, d, e] = [p(-1), p(0), p(1), p(2)]; return c + 0.5 * t * (d - a + t * (2 * a - 5 * c + 4 * d - e + t * (3 * (c - d) + e - a))); };
// ---- the opening ---------------------------------------------------------------------------------------------------------------
// a leaf along the rib arch, wider on the side of the feet, where the liver's edge and its neighbours lie
const RIM = round([56, 60, 64, 68, 70, 67, 61, 56, 51, 46.5, 45, 49.5]), IN = round([11, 11.5, 12, 12.5, 12.5, 12, 11, 9.5, 9, 10, 10.5, 11]);
export const rim = b => RIM(b) + 0.7 * Math.sin((b + 20) * D2R * 3) + 0.4 * Math.sin((b - 50) * D2R * 5);
export const foot = b => rim(b) - IN(b);                    // the wall's foot
export const RING = 16, ring = b => rim(b) + RING;          // where the piece of skin that draws apart begins
// the bearings of all that goes round it, evenly along the wall: the skin's piece and the wall have the very same points on their edge
export const SIDES = 132;
const WAY = (() => { const K = 1440, W = [0], R = b => mix(rim(b), foot(b), 0.5); for (let i = 1; i <= K; i++) { const a = at((i - 1) / 4, R((i - 1) / 4)), c = at(i / 4, R(i / 4)); W.push(W[i - 1] + Math.hypot(a[0] - c[0], a[2] - c[2])); } return W; })();
export const LONG = WAY[1440];                              // mm round, half way down
export const bearing = t => { t = ((t % 1) + 1) % 1 * LONG; let lo = 0, hi = 1440; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (WAY[m] <= t) lo = m; else hi = m; } return (lo + (t - WAY[lo]) / (WAY[hi] - WAY[lo])) / 4; };

// ---- the liver's front ------------------------------------------------------------------------------------------------------------
// Up to EX from the axis exactly the ball PL.body.dome (the lobules' ground lies in it), then it runs on, flatter under the
// belly's front, steeper under the flank
export const RD = B.Rd * 1000, DOWN = FO[2] - B.C[2] * 1000, EX = 29.5;
const FALL = round([0.10, 0.12, 0.26, 0.42, 0.48, 0.48, 0.56, 0.74, 0.72, 0.5, 0.28, 0.15]);
// the way of the cord between its two lobes, from the notch in the edge round the head's side: [east, north]
export const CORD = [[42.5, 5.5], [40.6, 8], [35, 17], [26, 25.8], [14, 32], [0, 36.6], [-14, 41.6], [-29, 47.5], [-44, 54]];
const nz = noise3(77), n2 = noise3(78), cordCurve = curve(CORD.map(p => [p[0], 0, -p[1]]));
const cordAt = Array.from({ length: 81 }, (_, i) => cordCurve(i / 80));
export const toCord = (x, z) => { let d = 1e9; for (let i = 0; i < 80; i++) { const a = cordAt[i], c = cordAt[i + 1], ux = c[0] - a[0], uz = c[2] - a[2], t = clamp(((x - a[0]) * ux + (z - a[2]) * uz) / (ux * ux + uz * uz)); d = Math.min(d, Math.hypot(x - a[0] - t * ux, z - a[2] - t * uz)); } return d; };
export function front(b, r) {
  const ball = q => Math.sqrt(RD * RD - q * q) - DOWN; if (r <= EX) return ball(r);
  const t = r - EX, L = 15, s0 = EX / Math.sqrt(RD * RD - EX * EX), s1 = FALL(b), x = Math.min(1, t / L), h = ball(EX) - (s0 * t + (s1 - s0) * (L * (x ** 3 - x ** 4 / 2) + Math.max(0, t - L)));
  const p = at(b, r), w = smooth(EX, EX + 7, r), d = toCord(p[0], p[2]); return h + w * (0.9 * fbm(nz, p[0] / 26, 1, p[2] / 26, 2) - 2.6 * bell(d / 4.2) - 0.9 * bell(d / 9));
}
// its lower edge: [along it, how far off], along the bearing 28, off along 118; two notches, the gallbladder's and the cord's
const EDGE = [[92, 41], [70, 40.5], [54, 40], [42, 40.5], [34, 39.5], [29, 37], [25.5, 34.8], [22, 37], [16, 39.6], [8, 39.8], [0, 38.6], [-6, 36], [-10, 33.2], [-14, 32], [-18, 33.4], [-23, 37], [-31, 40.4], [-44, 42], [-62, 41], [-84, 40]];
const edgeLine = (() => { const e = [Math.sin(28 * D2R), -Math.cos(28 * D2R)], o = [Math.sin(118 * D2R), -Math.cos(118 * D2R)], c = curve(EDGE.map(([t, p]) => [t * e[0] + p * o[0], 0, t * e[1] + p * o[1]])); return Array.from({ length: 400 }, (_, i) => polar(c(i / 399))); })();
// (how far the front reaches at a bearing: to the edge, or on under the wall)
export function reach(b) {
  const far = rim(b) + 9; let r = 1e9; for (let i = 0; i + 1 < edgeLine.length; i++) { const [b0, r0] = edgeLine[i], [b1, r1] = edgeLine[i + 1], a = over(b0 - b), c = over(b1 - b); if (Math.abs(a) < 90 && Math.abs(c) < 90 && a * c <= 0 && a !== c) r = Math.min(r, r0 + (r1 - r0) * a / (a - c)); } return Math.min(r, far);
}

// ---- what the wall is made of over a bearing: mm from the skin down ------------------------------------------------------------------
// where nothing of the liver lies under it (the side of the feet) it ends over the bowel and the stomach
const LOW = round([0, 0, -9.5, -10.5, -12, -13.5, -13, 0, 0, 0, 0, 0]);
export const under = b => { const f = foot(b), w = smooth(40, 64, wrap(b)) * smooth(196, 160, wrap(b)); return mix(front(b, f) + 1.0, LOW(clamp(wrap(b), 60, 180)), w); };
const wa = noise3(301);
const wave = (b, k, s) => wa(Math.sin(b * D2R) * k + s, Math.cos(b * D2R) * k, s * 1.7);
export const NAMES = ['skin', 'fat', 'sheath', 'outer', 'mid', 'inner', 'deep'], SHARE = [0.075, 0.30, 0.04, 0.15, 0.165, 0.125, 0.145];   // (their shares of the picture's height)
export function layers(b) {   // the depth each begins, and the last one's end
  const D = skin(b, rim(b)) - under(b), fat = clamp(0.36 * D, 5, 12.5) + 0.7 * wave(b, 3, 2), d3 = 2.4 + fat + 1.2, M = D - d3;
  return [0, 2.4, 2.4 + fat, d3, d3 + M * (0.27 + 0.035 * wave(b, 4, 5)), d3 + M * (0.57 + 0.04 * wave(b, 4, 8)), d3 + M * (0.79 + 0.025 * wave(b, 5, 11)), D];
}
// the arch of rib cartilage bedded in it on the head's side: 0 to 1
export const arch = b => { const o = over(b); return (smooth(-118, -78, o) * smooth(28, -10, o)) ** 0.7; };

// ---- colours, linear -------------------------------------------------------------------------------------------------------------
export const COL = Object.fromEntries(Object.entries({
  skin: '#d9a283', cutSkin: '#c98f7c', derm: '#e3bfae', fat: '#e5c386', fatPale: '#f0dcae', fatDeep: '#d8ab69', veil: '#c99a78', sheet: '#dcc9bb', sheath: '#e4d8cc',
  muscle: '#9a453d', muscleDeep: '#7c3230', muscleLight: '#b0594e', perim: '#c89186', cart: '#dfe0d8', cartWarm: '#e8dcc6', dia: '#a65a4e', diaDeep: '#85423b', lining: '#d9b8aa',
  liver: '#79423a', liverDark: '#643430', liverWarm: '#8a5148', gall: '#7f8a5c', gallPale: '#a3a67c', gallBlush: '#b08a78', cord: '#cfa58c', stomach: '#cf9c90', stomachDeep: '#b87e74', colon: '#c39c8a', colonDeep: '#a87a6c', band: '#dcc4b2', fine: '#a2443e',
}).map(([k, v]) => [k, lin(v)]));
export { add, mul, mad, clamp, mix, smooth, bell, lin, noise3, norm, cross, sub, dot, mix3, curve, fbm, nz, n2 };
