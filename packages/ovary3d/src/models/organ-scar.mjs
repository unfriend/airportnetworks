// A white scar (corpus albicans) as every set shows it: eleven kinds, each an outline and a round picture of what lies in it (organ-paint.mjs
// paints them for the cut face, mark-paint.mjs the older scars' and this month's own). A scar is what is left of a yellow body: a few broad glassy
// lobes, each once a fold of its wall, drawn together round a small star of old fibers; between them shallow clefts that run out from the star,
// wander and end. It lies in the tissue, level with it or a touch sunk, never on it, and thins out towards its edge so that the tissue shows through.
//   KIN[k]            one kind's outline: soft lobes, uneven, with a notch where a cleft comes out (organ-plan.mjs gives it to its scars, turned)
//                     (0 .. 5 as that; 6 the wall still in its many folds round a wide middle, 7 a long streak, 8 bent like a bean, 9 a plain small
//                     one with no clefts, 10 two halves with a waist: no two marks in the ovary are alike;
//                     11 the one that stays at the end, by its outline this month's own, 3)
//   outline(k, a)     how far out its edge is at angle a (the largest 1)
//   scar(k, x, y)     at a place of its round frame (edge about 1): writes and gives [height -1 .. 0 (0: level with the cut), cleft 0..1, star 0..1, how thick 0..1, tone about 0]
import { F } from '../../../../tools/forms/models.mjs';
const { rng, noise3, fbm, clamp, smooth, mix, TAU } = F, hyp = Math.hypot, turnTo = (a, b) => ((a - b + 3 * Math.PI) % TAU + TAU) % TAU - Math.PI;
// (how many lobes, how flat, how far the star lies off the middle, its size)
export const KIN = [[6, .80, .10, .15], [5, .66, .16, .13], [7, .74, .08, .17], [5, .88, .12, .12], [4, .60, .18, .13], [6, .70, .14, .16]].map(([n, flat, off, star], k) => {
  const r = rng(900 + 17 * k), w = Array.from({ length: n }, () => .55 + r()), s = w.reduce((a, b) => a + b, 0), c = []; let a = r() * TAU; for (const v of w) { c.push(a); a += v / s * TAU; }
  const o = r() * TAU;
  return { flat, star, at: [off * Math.cos(o), off * flat * Math.sin(o)], low: [[2, .05 * r(), r() * TAU], [3, .03 + .07 * r(), r() * TAU]], notch: c.map(a => ({ a, deep: .06 + .13 * r(), wide: .11 + .12 * r() })),
    // (the clefts: which way they set out, how they bend, how far they come, how deep; the short ones between start further out)
    cleft: [...c.map(a => ({ a, bend: .8 * (r() - .5), from: 0, to: r() < .45 ? 1.02 : .55 + .35 * r(), deep: .65 + .35 * r(), e: 9 * r() })), ...c.filter(() => r() < .55).map((a, i) => ({ a: a + (.35 + .3 * r()) * w[i] / s * TAU, bend: 1.4 * (r() - .5), from: .34 + .16 * r(), to: .72 + .22 * r(), deep: .28 + .25 * r(), e: 9 * r() }))] };
});
{ const FORM = [{ n: 11, flat: .74, off: .10, star: .27, scal: .20 }, { n: 3, flat: .37, off: .22, star: .10 }, { n: 4, flat: .66, off: .14, star: .10, bean: .40 }, { n: 3, flat: .84, off: .06, star: .06, plain: 1 }, { n: 4, flat: .56, off: .04, star: .09, waist: .30 }];
  FORM.forEach((f, i) => { const r = rng(1900 + 31 * i), o = r() * TAU, c = Array.from({ length: f.n }, (_, j) => (j + .5 * (r() - .5)) / f.n * TAU + o);
    KIN.push({ flat: f.flat, star: f.star, at: [f.off * Math.cos(o), f.off * f.flat * Math.sin(o)], low: [[2, .04 * r(), r() * TAU], [3, .05 + .05 * r(), r() * TAU], [5, .02 + .02 * r(), r() * TAU]], scal: f.scal && c, sc: f.scal || 0,
      notch: [...(f.scal || f.plain ? [] : c.map(a => ({ a, deep: .04 + .12 * r(), wide: .10 + .14 * r() }))), ...(f.bean ? [{ a: 1.45, deep: f.bean, wide: .52 }] : []), ...(f.waist ? [{ a: 1.5, deep: f.waist, wide: .42 }, { a: 4.75, deep: f.waist * .8, wide: .36 }] : [])],
      cleft: f.plain ? [] : f.scal ? c.map(a => ({ a, bend: .5 * (r() - .5), from: .34 + .22 * r(), to: 1.04, deep: .55 + .4 * r(), e: 9 * r() })) : c.map(a => ({ a, bend: 1.0 * (r() - .5), from: r() < .4 ? .3 : 0, to: .7 + .34 * r(), deep: .5 + .5 * r(), e: 9 * r() })) }); }); }
KIN.push(KIN[3]);
const raw = (k, a) => { const q = KIN[k]; let e = 1; if (q.scal) { let m = 9; for (const c of q.scal) m = Math.min(m, Math.abs(turnTo(a, c))); e -= q.sc * Math.exp(-m / .10); } for (const [n, v, p] of q.low) e += v * Math.cos(n * a + p); for (const c of q.notch) e -= c.deep * Math.exp(-((turnTo(a, c.a) / c.wide) ** 2)); const x = Math.cos(a), y = Math.sin(a); return Math.max(.3, e / Math.sqrt(x * x + y * y / (q.flat * q.flat))); };
KIN.forEach((q, k) => { q.top = 1; let m = 0; for (let i = 0; i < 720; i++) m = Math.max(m, raw(k, i / 720 * TAU)); q.top = m; });
export const outline = (k, a) => raw(k, a) / KIN[k].top;
// a surface that wants to buckle at one width (Swift and Hohenberg's equation; lam, net points) while ins > 0 and clf < .5: the yellow body's folds (organ-paint.mjs)
export function buckle(u, ins, clf, N, lam, long = 34) {
  const k2 = (TAU / lam) ** 2, k4 = k2 * k2, L = new Float32Array(N * N), W = new Float32Array(N * N), T = Math.round(long / k4 / .028);
  const lapl = (A, B) => { for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const o = j * N + i; B[o] = (4 * (A[o - 1] + A[o + 1] + A[o - N] + A[o + N]) + A[o - N - 1] + A[o - N + 1] + A[o + N - 1] + A[o + N + 1] - 20 * A[o]) / 6; } };
  for (let t = 0; t < T; t++) { lapl(u, L); for (let o = 0; o < N * N; o++) W[o] = L[o] + k2 * u[o]; lapl(W, L); for (let o = 0; o < N * N; o++) { const e = (ins[o] > .015 && clf[o] < .5 ? .7 : -2.4) * k4, v = u[o]; u[o] = v + .028 * (e * v + .25 * k4 * v * v - k4 * v * v * v - (L[o] + k2 * W[o])); } }
}
const cub = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
export const read = (A, x, y, N) => { x = clamp(x, 1, N - 2.001); y = clamp(y, 1, N - 2.001); const i = x | 0, j = y | 0, f = x - i, g = y - j, R = v => { const o = Math.min(N - 1, Math.max(0, v)) * N + i; return cub(A[o - 1], A[o], A[o + 1], A[Math.min(N * N - 1, o + 2)], f); }; return cub(R(j - 1), R(j), R(j + 1), R(j + 2), g); };
const O = [0, 0, 0, 0, 0], m1 = noise3(761), m2 = noise3(762), m3 = noise3(763);
export function scar(k, x, y) {
  const q = KIN[k], z = 9.7 * k, d = 1 - hyp(x, y) / outline(k, Math.atan2(y, x)) + .030 * fbm(m2, 4.2 * x, 4.2 * y, z, 3), X = x - q.at[0] + .045 * fbm(m1, 3 * x, 3 * y, z, 2), Y = y - q.at[1] + .045 * fbm(m1, 3 * x + 9, 3 * y, z, 2), l = hyp(X, Y), a = Math.atan2(Y, X);
  // how far along from the star to the edge (0 .. 1), and how near a cleft is, as a sharp line and as the broad dip it lies in
  const t = clamp(l / (l + Math.max(0, d) * .9 + 1e-6)); let line = 0, dip = 0, arm = 0;
  for (const c of q.cleft) { const b = Math.abs(l * Math.sin(clamp(turnTo(a, c.a + c.bend * t + .55 * m3(2.3 * t, c.e, z)), -1.5, 1.5))), g = c.deep * smooth(c.from - .02, c.from + .22, t + (c.from ? 0 : .3)) * smooth(c.to, c.to - .38, t), w = .018 + .022 * (1 - t); line = Math.max(line, g * Math.exp(-((b / w) ** 2))); dip = 1 - (1 - dip) * (1 - g * Math.exp(-((b / .13) ** 1.5))); if (!c.from) arm = Math.max(arm, Math.exp(-((b / (.024 + .02 * c.deep)) ** 2))); }
  const star = smooth(1, .25, l / (q.star * (.62 + 1.15 * arm))), thick = smooth(-.02, .24, d), roll = fbm(m2, 1.9 * x + 5, 1.9 * y, z, 2), rw = a + .4 * m1(2 * x, 2 * y, z), ray = m3(3.4 * Math.cos(rw), 3.4 * Math.sin(rw), 2.2 * l + z) + .6 * m2(8 * Math.cos(rw), 8 * Math.sin(rw), 3 * l + z + 3);
  O[0] = -clamp(.66 * dip + .10 * line + .16 * star + .34 * smooth(.35, -.35, roll)) * smooth(0, .30, d); O[1] = line; O[2] = star; O[3] = thick;
  O[4] = .30 * fbm(m1, 2.1 * x, 2.1 * y, z + 5, 3) + .13 * ray * smooth(.1, .4, l) + .16 * fbm(m3, 7 * x, 7 * y, z, 3) - .10 * dip;
  return O;
}
