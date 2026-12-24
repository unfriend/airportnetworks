// The ground the opening's models stand on (organs.mjs, and the person's belly in person-cloth.mjs). Everything of the opening is
// worked in millimetres about the focus on the story's own axes: [east, up, south]. In the seat you look north: the person's head
// is up on the left, the feet down on the right, the right flank under you. Bearings go from north by east.
// Here: the opening's outline and how deep it goes, the skin over it, the liver's front and its lower edge, the colours.
import { add, mul, mad, clamp, mix, smooth, bell, lin, noise3, norm, cross, sub, dot, mix3, curve, fbm } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';
import { trunkD, landmarks, archH, girth } from './person-body.mjs';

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
// ---- the lining --------------------------------------------------------------------------------------------------------------------
// the trunk's cross section at a height over the soles, less what the wall is thick: a line from the back of the right flank over the front to the
// back of the left one, and how far along it a point is, -1 to 1 (0: the midline in front)
export const ARCH0 = 1195, WAYS = 220; const N = WAYS, IN = [20, 26], cuts = new Map();
export function section(h) {
  const k = Math.round(h * 2); let c = cuts.get(k); if (c) return c; const [w, fr, bk] = girth(Math.min(k / 2, ARCH0), 0), W = w - IN[0], z = (fr - IN[1] + bk) / 2, D = (fr - IN[1] - bk) / 2, n = 2.4, P = [];
  for (let i = 0; i <= N; i++) { const a = (i / N * 2 - 1) * 122 * D2R, s = Math.sin(a), q = Math.cos(a); P.push([30 + W * Math.sign(s) * Math.abs(s) ** (2 / n), z + D * Math.sign(q) * Math.abs(q) ** (2 / n)]); }
  const L = [0]; for (let i = 1; i <= N; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const m = L[N / 2], E = P.map(p => p[0] - 30); for (const e of [1, -1]) for (let i = N / 2 + e; i >= 0 && i <= N; i += e) if (Math.abs(E[i]) > 85 || Math.abs(i - N / 2) > N / 4) E[i] = E[i - e] + e * Math.abs(L[i] - L[i - e]); c = { P, E, half: m, f: L.map(v => (v - m) / m), z, W, D, n }; cuts.set(k, c); return c;
}
export const onSection = (c, f) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.f[m] <= f) lo = m; else hi = m; } const t = clamp((f - c.f[lo]) / (c.f[hi] - c.f[lo])); return [mix(c.P[lo][0], c.P[hi][0], t), mix(c.P[lo][1], c.P[hi][1], t), mix(c.E[lo], c.E[hi], t)]; };   // (the third: mm round from the midline, in front as good as mm to the side)
// how high the lining is over a place of the plan [east, south], over the focus, where it is in front (not in the dome)
export function lining(x, z) { const [px, py] = toP([x, 0, z]), c = section(py + 877), q = Math.abs(px - 30) / c.W; return q >= 1 ? -200 : c.z + c.D * (1 - q ** c.n) ** (1 / c.n) - FO[2]; }

// ---- the opening ---------------------------------------------------------------------------------------------------------------
// A long soft oval under the arch of the ribs on the right, its long way along the arch; its upper border goes through the lowest rib's
// cartilage. It has a middle of its own (HC: [east, south] mm from the focus's axis; 60 mm right of the midline, at h 1.098): rim, foot,
// ring and the wall go by bearings round that one (hat, hpolar, hskin). It lies there; what you see of it moves with the body (PL.body.lift, sets/places.js)
export const HC = [19, 15], hat = (b, r, h = 0) => { const p = at(b, r, h); return [p[0] + HC[0], h, p[2] + HC[1]]; }, hpolar = q => polar([q[0] - HC[0], 0, q[2] - HC[1]]);
export const skinAt = (x, z) => { const [b, r] = polar([x, 0, z]); return skin(b, r); }, hskin = (b, r) => { const p = hat(b, r); return skinAt(p[0], p[2]); }, hskinUp = (b, r) => { const p = hat(b, r), [c, q] = polar(p); return skinUp(c, q); };
export const rim = b => { const a = (b - 172) * D2R, s = Math.sin(a), c = Math.cos(a), L = c > 0 ? 63 : 70; return 1 / Math.sqrt((s / 48) ** 2 + (c / L) ** 2) + 1.6 * Math.sin(a + 0.6) * s * c + 0.5 * Math.sin(3 * a + 1) + 0.35 * Math.sin(5 * a - 0.8); };
export const foot = b => rim(b) - (6.5 + 0.7 * Math.sin(b * D2R * 2 + 1));   // the wall's foot
export const RING = 16, ring = b => rim(b) + RING;          // where the piece of skin that draws apart begins
// the bearings of all that goes round it, evenly along the wall: the skin's piece and the wall have the very same points on their edge
export const SIDES = 132;
const WAY = (() => { const K = 1440, W = [0], R = b => mix(rim(b), foot(b), 0.5); for (let i = 1; i <= K; i++) { const a = at((i - 1) / 4, R((i - 1) / 4)), c = at(i / 4, R(i / 4)); W.push(W[i - 1] + Math.hypot(a[0] - c[0], a[2] - c[2])); } return W; })();
export const LONG = WAY[1440];                              // mm round, half way down
export const bearing = t => { t = ((t % 1) + 1) % 1 * LONG; let lo = 0, hi = 1440; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (WAY[m] <= t) lo = m; else hi = m; } return (lo + (t - WAY[lo]) / (WAY[hi] - WAY[lo])) / 4; };

// ---- the liver's front ------------------------------------------------------------------------------------------------------------
// Up to EX from the axis exactly the ball PL.body.dome (the lobules' ground lies in it), then it runs on as one broad hill: flatter
// under the belly's front, steeper to the flank, and far out, up under the diaphragm, nearly level
export const RD = B.Rd * 1000, DOWN = FO[2] - B.C[2] * 1000, EX = 29.5;
const FALL = round([0.10, 0.12, 0.26, 0.42, 0.48, 0.48, 0.56, 0.66, 0.60, 0.42, 0.24, 0.13]), FAR = round([165, 160, 150, 150, 150, 130, 112, 114, 128, 150, 172, 175]);
// the way of the cord between its two lobes, from the notch in the edge round the head's side: [east, north]
export const CORD = [[42.5, 5.5], [40.6, 8], [35, 17], [26, 25.8], [14, 32], [0, 36.6], [-14, 41.6], [-29, 47.5], [-44, 54], [-66, 66], [-88, 82], [-104, 100]];
const nz = noise3(77), n2 = noise3(78), cordCurve = curve(CORD.map(p => [p[0], 0, -p[1]]));
const cordAt = Array.from({ length: 121 }, (_, i) => cordCurve(i / 120));
export const toCord = (x, z) => { let d = 1e9; for (let i = 0; i < 120; i++) { const a = cordAt[i], c = cordAt[i + 1], ux = c[0] - a[0], uz = c[2] - a[2], t = clamp(((x - a[0]) * ux + (z - a[2]) * uz) / (ux * ux + uz * uz)); d = Math.min(d, Math.hypot(x - a[0] - t * ux, z - a[2] - t * uz)); } return d; };
export function front(b, r) {
  const ball = q => Math.sqrt(RD * RD - q * q) - DOWN; if (r <= EX) return ball(r);
  const t = r - EX, L = 15, s0 = EX / Math.sqrt(RD * RD - EX * EX), s1 = FALL(b), x = Math.min(1, t / L), on = q => (q < 42 ? q : 42 + 40 * (1 - Math.exp(-(q - 42) / 40))), h = ball(EX) - (s0 * Math.min(t, L) + (s1 - s0) * L * (x ** 3 - x ** 4 / 2) + s1 * Math.max(0, on(t) - L));
  const p = at(b, r), w = smooth(EX, EX + 7, r), d = toCord(p[0], p[2]); return h + w * (0.9 * fbm(nz, p[0] / 26, 1, p[2] / 26, 2) - 2.6 * bell(d / 4.2) - 0.9 * bell(d / 9));
}
// its lower edge: [along it, how far off], along the bearing 28, off along 118; two notches, the gallbladder's and the cord's
const EDGE = [[168, 10], [150, 27], [130, 37], [111, 41], [92, 41], [70, 40.5], [54, 40], [42, 40.5], [34, 39.5], [29, 37], [25.5, 34.8], [22, 37], [16, 39.6], [8, 39.8], [0, 38.6], [-6, 36], [-10, 33.2], [-14, 32], [-18, 33.4], [-23, 37], [-31, 40.4], [-44, 42], [-62, 41.5], [-84, 41], [-104, 37], [-121, 28], [-133, 13], [-138, -8]];
const edgeLine = (() => { const e = [Math.sin(28 * D2R), -Math.cos(28 * D2R)], o = [Math.sin(118 * D2R), -Math.cos(118 * D2R)], c = curve(EDGE.map(([t, p]) => [t * e[0] + p * o[0], 0, t * e[1] + p * o[1]])); return Array.from({ length: 600 }, (_, i) => polar(c(i / 599))); })();
// (how far the front reaches at a bearing: to the edge, or on under the diaphragm; free: whether that is the edge)
export function reach(b) {
  const far = FAR(b); let r = 1e9; for (let i = 0; i + 1 < edgeLine.length; i++) { const [b0, r0] = edgeLine[i], [b1, r1] = edgeLine[i + 1], a = over(b0 - b), c = over(b1 - b); if (Math.abs(a) < 90 && Math.abs(c) < 90 && a * c <= 0 && a !== c) r = Math.min(r, r0 + (r1 - r0) * a / (a - c)); } return Math.min(r, far);
}
export const free = b => reach(b) < FAR(b) - 0.5;

// ---- what the wall is made of over a bearing: mm from the skin down ------------------------------------------------------------------
// (down to the lining of the tent it is the border of)
export const under = b => { const p = hat(b, foot(b)); return Math.min(lining(p[0], p[2]), hskin(b, rim(b)) - 19); };
const wa = noise3(301);
const wave = (b, k, s) => wa(Math.sin(b * D2R) * k + s, Math.cos(b * D2R) * k, s * 1.7);
export const NAMES = ['skin', 'fat', 'sheath', 'outer', 'mid', 'inner', 'deep'], SHARE = [0.075, 0.30, 0.04, 0.15, 0.165, 0.125, 0.145];   // (their shares of the picture's height)
export function layers(b) {   // the depth each begins, and the last one's end
  const D = hskin(b, rim(b)) - under(b), fat = clamp(0.36 * D, 5, 12.5) + 0.7 * wave(b, 3, 2), d3 = 2.4 + fat + 1.2, M = D - d3;
  return [0, 2.4, 2.4 + fat, d3, d3 + M * (0.27 + 0.035 * wave(b, 4, 5)), d3 + M * (0.57 + 0.04 * wave(b, 4, 8)), d3 + M * (0.79 + 0.025 * wave(b, 5, 11)), D];
}
// where the arch of the ribs runs into the opening's border: the two bearings, on the head's side and on the flank's, at which the lowest rib is cut through
export const ribs = (() => { const off = b => { const [x, y] = toP(hat(b, rim(b))); return y + 877 - archH(x - 30) - 4; }, out = []; for (let i = 0; i < 720; i++) { const a = off(i / 2), c = off((i + 1) / 2); if (a * c <= 0) out.push((i + a / (a - c)) / 2); } return out; })();
// how far one is there: mm along the border from the nearer one's middle; and in the cut face, d mm under the skin: how many mm inside its outline, a flat oval 14 x 7 mm that lies along the muscle (outside: under 0),
// and where the tissue there would lie were there no rib: the layers part before it and close behind it, as round a stone in a stream
export const ribBy = b => ribs.reduce((m, r) => { const d = over(b - r) * D2R * rim(r) * 1.12; return Math.abs(d) < Math.abs(m) ? d : m; }, 1e3);
export const ribAt = (b, d, D) => { const x = ribBy(b), c = D[3] + 0.47 * (D[6] - D[3]), y = d - c, r = Math.max(1e-3, Math.hypot(x / 7, y / 3.5)); return [(1 - r) * r / Math.hypot(x / 49, y / 12.25, 1e-3), c + y * Math.sqrt(Math.max(0, 1 - r ** -4))]; };

// ---- colours, linear -------------------------------------------------------------------------------------------------------------
export const COL = Object.fromEntries(Object.entries({
  skin: '#d9a283', cutSkin: '#c98f7c', derm: '#e3bfae', fat: '#e5c386', fatPale: '#f0dcae', fatDeep: '#d8ab69', veil: '#c99a78', sheet: '#dcc9bb', sheath: '#e4d8cc',
  muscle: '#9a453d', muscleDeep: '#7c3230', muscleLight: '#b0594e', perim: '#c89186', bone: '#e9dcc4', marrow: '#8f3f36', marrowPale: '#d3a08a', dia: '#a65a4e', diaDeep: '#85423b', lining: '#d9b8aa',
  liver: '#79423a', liverDark: '#643430', liverWarm: '#8a5148', gall: '#7f8a5c', gallPale: '#a3a67c', gallBlush: '#b08a78', cord: '#cfa58c', stomach: '#cf9c90', stomachDeep: '#b87e74', colon: '#c39c8a', colonDeep: '#a87a6c', band: '#dcc4b2', fine: '#a2443e',
}).map(([k, v]) => [k, lin(v)]));
export { add, mul, mad, clamp, mix, smooth, bell, lin, noise3, norm, cross, sub, dot, mix3, curve, fbm, nz, n2 };
