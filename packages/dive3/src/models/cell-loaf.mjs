// The mitochondria's own colours (S7): one warm family, terracotta, rose and amber, no two alike, softly clouded, deeper towards their ends and under them. sets/cell.js lays the darker
// stripes of the folds inside over it, and the light along its edge. coat: for a body b, at x along it (-1 to 1), an angle a round it (0 up), how far its side looks up
import { mul, mix3, smooth, clamp, lin, noise3 } from '../../../../tools/forms/math.mjs';

const n = noise3(71), CLAY = lin('#b0573f'), ROSE = lin('#a04a55'), AMBER = lin('#bb7543'), LOAM = lin('#6b2c30');
export const hue = seed => { const k = n(seed * 61, 2.2, 7), g = .5 + .5 * n(seed * 83, 6.1, 3), c = k > 0 ? mix3(CLAY, AMBER, clamp(k * 1.7)) : mix3(CLAY, ROSE, clamp(-k * 1.9)); return mul(c, .82 + .34 * g); };
export const coat = (b, x, a, up) => { const c = hue(b.seed), k = .5 + .5 * n(x * 2.1 + b.seed * 40, Math.cos(a) * .9, Math.sin(a) * .9); return mul(mix3(c, LOAM, .42 * smooth(.45, .85, k) + .30 * smooth(.3, -.8, up)), 1); };
