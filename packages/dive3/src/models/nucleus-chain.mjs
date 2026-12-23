// The chain of the nucleus's chromosomes (scene S8): beads on strings that keep their distance along and across, for
// nucleus-chrom.mjs and nucleus-crumb.mjs.
import { clamp, rng } from '../../../../tools/forms/math.mjs';
// Beads on strings that keep their distance along and across: X places, first: where each string begins, R the radii, o.hold(p, i): where a
// bead may be, moved in place; period: the sides of a box that repeats (x, z)
export function settle(X, first, R, o) {
  const n = X.length / 3, ds = o.ds, of = new Int32Array(n), cell = o.cell, r = rng(o.seed || 5), P = o.period || 0; first.forEach((a, k) => { for (let i = a; i < (first[k + 1] === undefined ? n : first[k + 1]); i++) of[i] = k; });
  const lo = [1 / 0, 1 / 0, 1 / 0], hi = [-1 / 0, -1 / 0, -1 / 0]; for (let i = 0; i < 3 * n; i++) { lo[i % 3] = Math.min(lo[i % 3], X[i]); hi[i % 3] = Math.max(hi[i % 3], X[i]); } for (let k = 0; k < 3; k++) { lo[k] -= 200; hi[k] += 200; }
  const N = [0, 1, 2].map(k => (P && k !== 1 ? Math.floor(P / cell) : Math.ceil((hi[k] - lo[k]) / cell))), S = [0, 1, 2].map(k => (P && k !== 1 ? P / N[k] : cell)), head = new Int32Array(N[0] * N[1] * N[2]), next = new Int32Array(n), near = v => (P ? v - P * Math.round(v / P) : v), c = [0, 0, 0];
  const wrap = (v, m) => ((v % m) + m) % m, at = (i, k) => (P && k !== 1 ? wrap(Math.floor(X[3 * i + k] / S[k]), N[k]) : clamp(Math.floor((X[3 * i + k] - lo[k]) / S[k]), 0, N[k] - 1));
  for (let it = 0; it < o.times; it++) {
    const hot = it < .55 * o.times; head.fill(-1); for (let i = 0; i < n; i++) { const q = (at(i, 1) * N[2] + at(i, 2)) * N[0] + at(i, 0); next[i] = head[q]; head[q] = i; }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) c[k] = at(i, k); const p = 3 * i;
      for (let a = -1; a < 2; a++) { const y = c[1] + a; if (y < 0 || y >= N[1]) continue; for (let b = -1; b < 2; b++) { const z = P ? wrap(c[2] + b, N[2]) : c[2] + b; if (z < 0 || z >= N[2]) continue; for (let d = -1; d < 2; d++) { const x = P ? wrap(c[0] + d, N[0]) : c[0] + d; if (x < 0 || x >= N[0]) continue;
        for (let j = head[(y * N[2] + z) * N[0] + x]; j >= 0; j = next[j]) { if (j <= i || (of[i] === of[j] && j - i < 4)) continue; const q = 3 * j, m = (R[i] + R[j]) * (o.tight || .96), ex = near(X[q] - X[p]), ey = X[q + 1] - X[p + 1], ez = near(X[q + 2] - X[p + 2]), l2 = ex * ex + ey * ey + ez * ez; if (l2 >= m * m) continue; const l = Math.sqrt(l2) || 1e-6, f = (l - m) / l * .4; X[p] += ex * f; X[p + 1] += ey * f; X[p + 2] += ez * f; X[q] -= ex * f; X[q + 1] -= ey * f; X[q + 2] -= ez * f; } } } }
    }
    for (let e = 0; e < 2; e++) for (let i = 0; i + 1 < n; i++) {
      if (of[i] !== of[i + 1]) continue; const p = 3 * i, q = p + 3; let ex = X[q] - X[p], ey = X[q + 1] - X[p + 1], ez = X[q + 2] - X[p + 2], l = Math.hypot(ex, ey, ez) || 1e-6, f = (l - ds) / l * .5; X[p] += ex * f; X[p + 1] += ey * f; X[p + 2] += ez * f; X[q] -= ex * f; X[q + 1] -= ey * f; X[q + 2] -= ez * f;
      if (i + 2 < n && of[i + 2] === of[i]) { const s = p + 6; ex = X[s] - X[p]; ey = X[s + 1] - X[p + 1]; ez = X[s + 2] - X[p + 2]; l = Math.hypot(ex, ey, ez) || 1e-6; const m = o.stiff * ds; if (l < m) { f = (l - m) / l * .4; X[p] += ex * f; X[p + 1] += ey * f; X[p + 2] += ez * f; X[s] -= ex * f; X[s + 1] -= ey * f; X[s + 2] -= ez * f; } }
    }
    for (let i = 0; i < n; i++) { if (hot) for (let k = 0; k < 3; k++) X[3 * i + k] += (r() - .5) * o.shake; o.hold(X, 3 * i, i); }
  }
  return X;
}
