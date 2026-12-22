// The mitochondrion of "Inside one cell" (S7) from outside, one unit a thousandth of a millimetre: a bean with a waist off its
// middle, two shallow dents and round ends. The whole ones of the crowd are this bean, stretched, bent and turned a copy at a
// time by the set (sets/cell.js, LOAF_MOVE); the opened ones (cell-open.mjs) are cut out of the same shape.
import { TAU, sub, mul, cross, norm, mix3, smooth, clamp, bell, lin, noise3, fbm } from '../../../../tools/forms/math.mjs';

// half length, radius. Widths and lengths: 0.7 to 0.8 by 1.1 to 2.5 (04, section 3)
export const KINDS = [{ key: 'a', H: 0.62, R: 0.345 }, { key: 'b', H: 0.92, R: 0.40 }, { key: 'c', H: 1.30, R: 0.35 }];
const nz = noise3(3);
// the round body's radius along it, t = x over the half length
export const prof = t => { const q = clamp(Math.abs(t)); return (1 - q ** 3.2) ** (1 / 2.05) * (1 - 0.19 * bell((t - 0.20) / 0.30) - 0.05 * bell((t + 0.58) / 0.2)) * (1 + 0.06 * t); };
const DENT = [[-0.36, 1.15, 0.10, 0.32], [0.56, 5.3, 0.10, 0.27]];
const rho = (t, a) => { let r = prof(t); for (const [x, b, d, w] of DENT) { const e = Math.atan2(Math.sin(a - b), Math.cos(a - b)) * 0.6; r -= d * bell(Math.hypot((t - x) * 1.6, e) / w) * smooth(0, 0.4, r); } return r + 0.02 * fbm(nz, t * 2.6 + 3, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 2) * Math.min(1, r * 1.6); };
// upright is a = 0: y = r cos a, z = r sin a
export const hullAt = (t, a) => { const r = rho(t, a); return [t, r * Math.cos(a), r * Math.sin(a)]; };

export const COL = { sea: lin('#63a294'), deep: lin('#2f7472'), amber: lin('#e2953c'), honey: lin('#f3bd6a'), rust: lin('#a8521f') };
// soft like satin: broad cloudy tones, darker towards both ends
export const outside = (p, seed = 0) => { const k = 0.5 + 0.5 * fbm(nz, p[0] * 1.7 + seed, p[1] * 1.5, p[2] * 1.5, 3), s = 0.5 + 0.5 * fbm(nz, p[0] * 7, p[1] * 7 + seed, p[2] * 7, 2); return { col: mul(mix3(COL.sea, COL.deep, clamp(smooth(0.22, 0.78, k) * 0.8 + 0.35 * smooth(0.62, 1, Math.abs(p[0])))), 0.86 + 0.28 * s), rough: 0.50 + 0.10 * s, wet: 0.40 }; };
// the bean with n rings and so many sides (its rings stand by an even angle from end to end), a little stout where few sides cut its corners
export function bean(F, n, sides, out = 1) {
  const K = KINDS[1], m = F.loft({ rows: n, sides, at: (t, a) => { const p = hullAt(-Math.cos(Math.PI * t), a); return [p[0] * K.H, p[1] * K.R * out, p[2] * K.R * out]; } });
  return F.paint(m, (p, N) => ({ ...outside([p[0] / K.H, p[1] / K.R, p[2] / K.R]), part: 0, grain: 6, strength: 0.5, ao: 0.58 + 0.42 * F.smooth(-1, 0.3, N[1]) }));
}
