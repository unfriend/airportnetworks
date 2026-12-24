// A white scar (corpus albicans) as every set shows it: six of them, each an outline and a round picture of its folds (organ-paint.mjs
// lays them into the cut face, mark-paint.mjs into the older scars' picture and the scar itself). The folds are worked out, not drawn: in the outline
// a surface that wants to buckle at one width (Swift and Hohenberg's equation) lies down in winding bands round a cleft in the middle, as
// the collapsed wall of a follicle does; so they curve, end and fork as a small brain's do, and always fit the edge.
//   KIN[k]            one kind's outline: { flat, lob: [[n, how much, phase] ...] } (organ-plan.mjs gives it to its scars, turned)
//   outline(k, a)     how far out its edge is at angle a (the largest 1)
//   scar(k, x, y)     at a place of its round frame (edge about 1): writes and gives [height 0..1, crease 0..1, cleft 0..1, inside 0..1, tone about 0]
import { F } from './lib.mjs';
const { noise3, fbm, clamp, smooth, mix, TAU } = F, hyp = Math.hypot;
export const KIN = [
  { flat: .80, lob: [[2, .06, .4], [3, .10, 1.9], [5, .055, 4.4], [7, .030, 2.2]], w: 7.6, cleft: [.34, .05, .3] },
  { flat: .60, lob: [[2, .05, 2.7], [3, .08, .3], [4, .07, 5.1], [6, .035, .8]], w: 6.4, cleft: [.46, .06, 1.1] },
  { flat: .70, lob: [[1, .10, 1.2], [2, .15, 3.6], [3, .11, 2.4], [5, .05, .2]], w: 7.0, cleft: [.38, .05, 5.0] },
  { flat: .90, lob: [[3, .07, 5.0], [4, .06, 1.7], [6, .045, 3.3]], w: 8.4, cleft: [.26, .07, 2.0] },
  { flat: .52, lob: [[2, .10, .2], [3, .09, 4.0], [5, .06, 1.0]], w: 5.8, cleft: [.52, .05, 3.9] },
  { flat: .74, lob: [[2, .16, 5.2], [3, .06, .9], [4, .08, 2.9], [7, .03, 5.5]], w: 6.6, cleft: [.40, .05, 2.6] },
];
const raw = (k, a) => { const q = KIN[k]; let e = 1; for (const [n, v, p] of q.lob) e += v * Math.cos(n * a + p); const x = Math.cos(a), y = Math.sin(a); return Math.max(.3, e / Math.sqrt(x * x + y * y / (q.flat * q.flat))); };
KIN.forEach((q, k) => { q.top = 1; let m = 0; for (let i = 0; i < 720; i++) m = Math.max(m, raw(k, i / 720 * TAU)); q.top = m; });
export const outline = (k, a) => raw(k, a) / KIN[k].top;
// a surface that wants to buckle at one width (lam, net points) while ins > 0 and clf < .5; u: how it begins, and what comes of it
export function buckle(u, ins, clf, N, lam, long = 34) {
  const k2 = (TAU / lam) ** 2, k4 = k2 * k2, L = new Float32Array(N * N), W = new Float32Array(N * N), T = Math.round(long / k4 / .028);
  const lapl = (A, B) => { for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const o = j * N + i; B[o] = (4 * (A[o - 1] + A[o + 1] + A[o - N] + A[o + N]) + A[o - N - 1] + A[o - N + 1] + A[o + N - 1] + A[o + N + 1] - 20 * A[o]) / 6; } };
  for (let t = 0; t < T; t++) { lapl(u, L); for (let o = 0; o < N * N; o++) W[o] = L[o] + k2 * u[o]; lapl(W, L); for (let o = 0; o < N * N; o++) { const e = (ins[o] > .015 && clf[o] < .5 ? .7 : -2.4) * k4, v = u[o]; u[o] = v + .028 * (e * v + .25 * k4 * v * v - k4 * v * v * v - (L[o] + k2 * W[o])); } }
}
const N = 84, EXT = 1.12, made = [];   // the net a scar is worked out on; how far past the edge it reaches
function fold(k) {
  if (made[k]) return made[k];
  const q = KIN[k], n1 = noise3(700 + k), n2 = noise3(720 + k), ins = new Float32Array(N * N), clf = new Float32Array(N * N), u = new Float32Array(N * N), [cl, cw, ct] = q.cleft;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + .5) / N * 2 - 1) * EXT, y = (1 - (j + .5) / N * 2) * EXT, r = hyp(x, y), a = Math.atan2(y, x), e = outline(k, a), o = j * N + i; ins[o] = (e - r) * Math.min(1, e / .7);
    const c = Math.cos(ct * .3), s = Math.sin(ct * .3), X = x * c + y * s, Y = -x * s + y * c + .12 * Math.sin(5 * X + ct) + .05 * n1(4 * x, 4 * y, 1); clf[o] = smooth(1, .1, hyp(X / cl, Y / (2.1 * cw)) * (1 + .3 * n2(6 * x, 6 * y, 3)));
    u[o] = ins[o] > 0 ? .5 * Math.sin(ins[o] * q.w * 6.5 + 1.6 * n1(3 * x, 3 * y, 5)) + .3 * n2(9 * x, 9 * y, 1) : 0;
  }
  buckle(u, ins, clf, N, N / EXT / q.w);
  return (made[k] = { u, ins, clf });
}
const O = [0, 0, 0, 0, 0], cub = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
export const read = (A, x, y, N) => { x = clamp(x, 1, N - 2.001); y = clamp(y, 1, N - 2.001); const i = x | 0, j = y | 0, f = x - i, g = y - j, R = v => { const o = Math.min(N - 1, Math.max(0, v)) * N + i; return cub(A[o - 1], A[o], A[o + 1], A[Math.min(N * N - 1, o + 2)], f); }; return cub(R(j - 1), R(j), R(j + 1), R(j + 2), g); };
const m1 = noise3(761), m2 = noise3(762), m3 = noise3(763);
export function scar(k, x, y) {
  const S = fold(k), X = (x / EXT * .5 + .5) * N - .5, Y = (.5 - y / EXT * .5) * N - .5, u = read(S.u, X, Y, N), d = read(S.ins, X, Y, N), c = clamp(read(S.clf, X, Y, N)), z = 9.7 * k;
  const deep = .22 + .78 * smooth(-.30, .30, m1(2.9 * x, 2.9 * y, z)), cr = smooth(-.28, -.92, u) * smooth(0, .05, d) * deep, dome = 1 - smooth(.75, -1.05, u) ** 1.6;
  O[0] = (.34 + .66 * mix(1, dome, .35 + .65 * deep)) * (1 - .30 * cr) * smooth(-.02, .20, d) * (1 - .55 * c); O[1] = cr; O[2] = c; O[3] = smooth(-.025, .045, d + .018 * m2(9 * x, 9 * y, z)); O[4] = .55 * fbm(m2, 2.4 * x, 2.4 * y, z, 3) + .28 * fbm(m3, 8 * x, 8 * y, z, 3) + .10 * Math.sin(u * 9 + 3 * m1(5 * x, 5 * y, z)) * smooth(0, .15, d);
  return O;
}
