// The ground the organs' models stand on (organs.mjs): places in millimetres of the body's frame P (x to the person's left, y to the
// crown, z up; person.mjs has the same), the story's axes, the wall's layers over one place, the liver's front, the colours.
// Bearings go from north by east about the line through the focus, as PL.body.rim has them.
import { add, mul, mad, clamp, mix, smooth, bell, lin, noise3, norm, cross, sub, curve } from '../../../../tools/forms/math.mjs';
import { PL } from '../sets/places.js';

export const B = PL.body, FO = B.Fo.map(v => v * 1000), U = 100, S = Math.SQRT1_2, D2R = Math.PI / 180;   // U: mm a model unit (ZF('size_liver') / 2)
export const toStory = p => { const x = p[0] - FO[0], y = p[1] - FO[1], z = p[2] - FO[2]; return [S * (x - y) / U, z / U, -S * (x + y) / U]; };
export const toBody = q => { const a = q[0] * U / S, b = -q[2] * U / S; return [(a + b) / 2 + FO[0], (b - a) / 2 + FO[1], q[1] * U + FO[2]]; };
export const A = (a, h, z) => [a + 30, h - 877, z];   // left of the midline, over the soles, up -> P (as person-body.mjs)
export const wrap = b => ((b % 360) + 360) % 360;
// a place r mm from the axis at a bearing, z of P
export const at = (b, r, z) => { const e = Math.sin(b * D2R), n = Math.cos(b * D2R); return [FO[0] + S * (e + n) * r, FO[1] + S * (n - e) * r, z]; };
export const polar = (x, y) => { const dx = x - FO[0], dy = y - FO[1], e = S * (dx - dy), n = S * (dx + dy); return [wrap(Math.atan2(e, n) / D2R), Math.hypot(dx, dy)]; };
export const skinZ = (x, y) => { const z = B.skin(x / 1000, y / 1000); return Number.isFinite(z) ? z * 1000 : -5; };
export const skinAt = (b, r) => { const p = at(b, r, 0); return skinZ(p[0], p[1]); };
const about = (b, c, w) => bell((((b - c + 540) % 360) - 180) / w);
// (the lining's edge: PL's at the head's side; out over the liver towards the left side and the feet, so the opening is an egg, no eye)
export const rim = (k, b) => (k === 'lining' ? mix(B.rim(k, b), B.rim('muscle', b) - 6.8, 0.92 * smooth(12, 62, wrap(b)) * (1 - smooth(92, 142, wrap(b)))) - 1.2 * about(b, 225, 45) + 0.8 * Math.sin((b + 20) * D2R * 3) + 0.4 * Math.sin((b - 50) * D2R * 5) : B.rim(k, b));

// ---- the liver's front ------------------------------------------------------------------------------------------------------
// A ball of 70 mm about C, exactly, within 32 mm of the axis; past that the same ball drawn out (or in) along each direction till it
// meets the outline: `ends` is the ball's own distance at which it does (70: the side stands upright there, a round back;
// less: an edge)
const C0 = B.C.map(v => v * 1000), RD = B.Rd * 1000, EX = B.dome.exact * 1000;
// the outline, seen from the front, from the left lobe's tip headwards and round: x, y, how far down the ball it ends, how round its edge is
const OUT = [[110, 306, 55, 5], [99, 319, 60, 7], [76, 323, 66, 8], [48, 321, 69, 8], [20, 328, 70, 0], [-10, 341, 70, 0], [-42, 347, 70, 0], [-70, 339, 70, 0], [-90, 317, 70, 0], [-101, 284, 70, 0], [-104, 246, 70, 0], [-103, 212, 70, 1], [-99, 184, 68, 3], [-90, 170, 65, 2.6], [-76, 172, 60, 2.2],
  [-62, 184, 54, 2], [-52, 196.5, 49, 2], [-42, 201, 46, 2], [-31, 200, 46, 2], [-20, 197, 46, 2], [-7, 206, 44, 2], [8, 216, 47, 2], [19, 226, 51, 2], [27, 239, 53, 2], [34, 240, 53, 2], [46, 245, 52, 2], [66, 259, 52, 2], [87, 277, 53, 3], [104, 293, 54, 4]];
const N_OUT = 720, ring = (() => {   // by direction (0: to the person's left, 90: the head), one row half a degree
  const n = OUT.length, P = k => OUT[(k % n + n) % n], cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), L = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 24; k++) { const t = k / 24, q = [0, 1, 2, 3].map(c => cr(P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c], t)), dx = q[0] - FO[0], dy = q[1] - FO[1]; L.push([wrap(Math.atan2(dy, dx) / D2R), Math.hypot(dx, dy), Math.min(70, q[2]), Math.max(0, q[3])]); }
  L.sort((a, b) => a[0] - b[0]); const out = [];
  for (let i = 0; i < N_OUT; i++) { const a = i / N_OUT * 360; let j = L.findIndex(q => q[0] >= a); const b = j < 0 ? [L[0][0] + 360, ...L[0].slice(1)] : L[j], c = j <= 0 ? [L[L.length - 1][0] - (j < 0 ? 0 : 360), ...L[L.length - 1].slice(1)] : L[j - 1], t = (a - c[0]) / (b[0] - c[0] || 1); out.push([1, 2, 3].map(k => mix(c[k], b[k], t))); }
  const w = [1, 2, 4, 6, 7, 6, 4, 2, 1].map(v => v / 33); return out.map((q, i) => q.map((_, k) => w.reduce((a, v, j) => a + v * out[(i + j * 2 - 8 + N_OUT) % N_OUT][k], 0)));   // (evened over a few degrees: no crumple where it turns)
})();
export const edgeAt = dir => { const x = wrap(dir) / 360 * N_OUT, i = Math.floor(x), t = x - i; return ring[i % N_OUT].map((v, k) => mix(v, ring[(i + 1) % N_OUT][k], t)); };   // [distance of the edge, the ball's, its roundness]
const EASE = 22;   // (how fast it lets go of the ball past 32 mm)
const slope = (R, e) => { const t = R - EX, T = e - EX, x = Math.min(1, t / EASE), g = EASE * (x ** 3 - x ** 4 / 2) + Math.max(0, t - EASE); return g > 1e-6 ? 1 + (T - t) / g : 1; };
const eff = (r, k) => { const t = r - EX; if (t <= 0) return r; const x = Math.min(1, t / EASE); return r + (k - 1) * (EASE * (x ** 3 - x ** 4 / 2) + Math.max(0, t - EASE)); };
export function liverFront(x, y) {
  const dx = x - FO[0], dy = y - FO[1], r = Math.hypot(dx, dy); if (r < EX) return C0[2] + Math.sqrt(RD * RD - r * r);
  const [R, e] = edgeAt(Math.atan2(dy, dx) / D2R), q = Math.min(eff(r, slope(R, e)), RD * 0.9995); return C0[2] + Math.sqrt(RD * RD - q * q) - dip(x, y);
}
// between the two lobes, where the ligament stands, the front lies a little lower
export const cleft = y => 29 + 3 * Math.sin((y - 235) / 40);
export const dip = (x, y) => { const r = Math.hypot(x - FO[0], y - FO[1]); return (2.4 * bell((x - cleft(y)) / 8) + 2.4 * bell((x - cleft(y)) / 15)) * smooth(44, 58, r); };
export { eff, slope, C0, RD, EX };

// ---- the wall over a place: how deep under the skin each layer ends, mm ----------------------------------------------------------
// The layers over the focus are the plan's 27 mm. The fat thins towards the flank (`f`); where the liver falls away under the wall
// the muscle grows with it, up to 15 mm, and the fat behind it fills the rest
const near = (b, c, w) => bell((((b - c + 540) % 360) - 180) / w);
export const flank = b => clamp(near(b, 225, 62) * 1.25);
export function layers(b, r) {
  const p = at(b, r, 0), top = skinZ(p[0], p[1]), f = mix(1, 0.42, flank(b)), liver = liverFront(p[0], p[1]) + 0.2, a = 2, u = a + 7 * f, s = u + 0.5, l = s + 4.5 * f, w = l + 0.8, left = Math.max(4, top - liver - 0.5 - w), m = w + Math.min(15, 0.786 * left);
  return { top, liver, skin: top - a, upper: top - u, sheet: top - s, lower: top - l, sheath: top - w, muscle: top - m };
}
export const lowPlane = r => FO[2] + B.low(r);

// ---- colours, linear -------------------------------------------------------------------------------------------------------------
export const COL = Object.fromEntries(Object.entries({
  skin: '#d9a283', lip: '#f1cdb4', derm: '#eec3a8', fat: '#ecc091', fatDeep: '#dba571', fatPale: '#f4dcb6', thread: '#f6ead8', sheet: '#f6eee4', sheath: '#efe8de', sheathCool: '#cfc4c4', muscle: '#9c3a33', muscleDeep: '#722824', muscleLight: '#c0635a', perim: '#d9a99c',
  pearl: '#e4eaea', pearlWarm: '#ece2d2', bone: '#ecdfc4', sponge: '#8e2f2b', spongeDeep: '#571a1a', dia: '#a8443a', diaDeep: '#7c2c28', diaPale: '#dba79c', lining: '#e6c3b8',
  liver: '#7f3024', liverDark: '#5f221c', liverWarm: '#9a4530', gall: '#46683f', gallPale: '#7d9560', liga: '#dcb79f',
}).map(([k, v]) => [k, lin(v)]));
export { add, mul, mad, clamp, mix, smooth, bell, lin, noise3, norm, cross, sub, curve };
