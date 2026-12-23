// The thread of DNA: its path through the focus, the two spools beside the bare stretch and the reader's place
// (04-cell.md, 5). Nanometres from the focus (x right, y up, z towards you), s in letters from the focus.
// The crystal: PDB 1KX5 (Davey and others 2002, the nucleosome core at 1.9 A; the archive's files are CC0). Its 147
// base-pair middles (between the two C1' atoms) are kept in kx5.mjs, derived numbers only; the file itself stays out of git
// (layout.mjs --pdb <1KX5.pdb> writes kx5.mjs again). nuc.py and place.py beside this are the plan's own scripts: the same
// numbers by another hand, for checking.
import { rng } from './lobules.mjs';
export const RISE = 0.34, RC = 60, BARE = [-120, 50], NBP = 147;
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const sub = (a, b) => add(a, b, -1);
const mulM = (M, v) => [0, 1, 2].map(i => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]), mm = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), tr = A => [0, 1, 2].map(i => [0, 1, 2].map(j => A[j][i]));

// the 147 middles of a PDB text, in the file's own angstroms
export function middles(pdb) {
  const P = { I: {}, J: {} };
  for (const l of pdb.split('\n')) if (l.startsWith('ATOM') && ["C1'", 'C1*'].includes(l.slice(12, 16).trim()) && 'IJ'.includes(l[21])) P[l[21]][+l.slice(22, 26)] = [+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54)];
  const ki = Object.keys(P.I).map(Number).sort((a, b) => a - b), kj = Object.keys(P.J).map(Number).sort((a, b) => a - b);
  return ki.map((k, n) => add(P.I[k], P.J[kj[kj.length - 1 - n]]).map(v => v / 2));
}
// the axis of the big left-handed turn: the direction and place that leave the central 129 middles most nearly on a cylinder
export function axis(Q) {
  const core = Q.slice(9, -9), r = rng(5), m = core.reduce((s, p) => add(s, p), [0, 0, 0]).map(v => v / core.length);
  const cost = d => {   // the best circle for this direction (least squares), and how far the middles stray from it
    const u = nrm(cross(d, Math.abs(d[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(d, u), A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
    const XY = core.map(p => { const q = sub(p, m); return [dot(q, u), dot(q, v)]; });
    for (const [x, y] of XY) { const w = [2 * x, 2 * y, 1], z = x * x + y * y; for (let i = 0; i < 3; i++) { b[i] += w[i] * z; for (let j = 0; j < 3; j++) A[i][j] += w[i] * w[j]; } }
    const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A), [cx, cy] = [0, 1].map(k => det(A.map((row, i) => row.map((x, j) => (j === k ? b[i] : x)))) / D);
    const R = XY.map(([x, y]) => Math.hypot(x - cx, y - cy)), mean = R.reduce((s, x) => s + x, 0) / R.length;
    return { s: Math.sqrt(R.reduce((s, x) => s + (x - mean) ** 2, 0) / R.length), o: add(add(m, u, cx), v, cy), r: mean, d };
  };
  const g = () => nrm([r() + r() + r() - 1.5, r() + r() + r() - 1.5, r() + r() + r() - 1.5]);
  let best = null; for (let k = 0; k < 900; k++) { const c = cost(g()); if (!best || c.s < best.s) best = c; }
  for (let step = 0.1; step > 1e-6;) { let hit = false; for (let k = 0; k < 40; k++) { const c = cost(nrm(add(best.d, g(), step))); if (c.s < best.s) { best = c; hit = true; } } if (!hit) step /= 2; }
  const v = best.d, all = Q.reduce((s, p) => add(s, p), [0, 0, 0]).map(x => x / Q.length);
  return { v, r: best.r, centre: add(best.o, v, dot(sub(all, best.o), v)) };   // the middle of the spool: on the axis, half way up the whole of the DNA
}
export const bare = s => { const a = s * RISE / RC; return { p: [RC * Math.sin(a), -RC * (1 - Math.cos(a)), 0], T: [Math.cos(a), -Math.sin(a), 0], N: [-Math.sin(a), -Math.cos(a), 0] }; };
const quat = M => {   // of a rotation matrix (rows)
  const t = M[0][0] + M[1][1] + M[2][2]; let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(M[2][1] - M[1][2]) / s, (M[0][2] - M[2][0]) / s, (M[1][0] - M[0][1]) / s, s / 4]; } else {
    const i = M[0][0] > M[1][1] && M[0][0] > M[2][2] ? 0 : M[1][1] > M[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, s = Math.sqrt(1 + M[i][i] - M[j][j] - M[k][k]) * 2;
    q = [0, 0, 0, 0]; q[i] = s / 4; q[3] = (M[k][j] - M[j][k]) / s; q[j] = (M[j][i] + M[i][j]) / s; q[k] = (M[k][i] + M[i][k]) / s;
  }
  return q[3] < 0 ? q.map(x => -x) : q;
};
// a spool that the thread enters at letter s0 going the way sg along it, its core turned deg from straight below the
// thread (towards you: +, behind: -). x: the crystal's middles in nm about its own middle
function pose(x, s0, sg, deg) {
  const a = deg * Math.PI / 180, dn = [0, -Math.cos(a), Math.sin(a)], E = bare(s0), T = E.T.map(v => v * sg);
  const frame = (t, d) => { const u = nrm(sub(d, t.map(v => v * dot(d, t)))); return tr([t, u, cross(t, u)]); };
  const L = frame(nrm(sub(x[5], x[0])), x[0].map(v => -v)), R = mm(frame(T, dn), tr(L));
  return { R, at: sub(E.p, mulM(R, x[0])), q: quat(R), p: k => add(mulM(R, x[k]), sub(E.p, mulM(R, x[0]))) };
}
// smooth letter-by-letter places between places that are held: the least sum of |p - raw|^2 + LAMBDA |third difference|^2,
// so a bend stays a bend (the big turn loses less than a thousandth) and the jitter from letter to letter goes. held(s)
// says which places stand; run from s0 to s1 (three held ones at an end give the same place, way and bend there)
const LAMBDA = 1500, LEAN = nrm([-0.95, 0.02, -0.38]), OFF = nrm([-0.5, -0.05, -0.86]);
function calm(F, s0, s1, held) {
  const n = s1 - s0 + 1, A = [...Array(n)].map(() => new Float64Array(8)), B = [...Array(n)].map(() => [0, 0, 0]), c = [-1, 3, -3, 1];   // A[i][k]: row i, column i + k
  for (let i = 0; i < n; i++) { A[i][0] = 1; B[i] = F.get(s0 + i).slice(); }
  for (let i = 0; i + 3 < n; i++) for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) A[i + a][b - a] += LAMBDA * c[a] * c[b];
  for (let i = 0; i < n; i++) if (held(s0 + i)) {   // a held place: its column goes to the right side
    const p = F.get(s0 + i);
    for (let k = 1; k < 4; k++) { if (i - k >= 0) { B[i - k] = add(B[i - k], p, -A[i - k][k]); A[i - k][k] = 0; } if (i + k < n) { B[i + k] = add(B[i + k], p, -A[i][k]); A[i][k] = 0; } }
    A[i][0] = 1; B[i] = p.slice();
  }
  for (let i = 0; i < n; i++) for (let k = 1; k < 4 && i + k < n; k++) { const f = A[i][k] / A[i][0]; if (!f) continue; for (let m = k; m < 4; m++) A[i + k][m - k] -= f * A[i][m]; B[i + k] = add(B[i + k], B[i], -f); }
  const X = []; for (let i = n - 1; i >= 0; i--) { let v = B[i]; for (let k = 1; k < 4 && i + k < n; k++) v = add(v, X[i + k], -A[i][k]); X[i] = v.map(q => q / A[i][0]); }
  X.forEach((v, i) => { if (!held(s0 + i)) F.set(s0 + i, v); });
}
// the letters' places from A to B: the bare arc exactly; on a spool the crystal's middles, calmed; past the right one the
// way back to the reader
export function thread(Q) {
  const ax = axis(Q), x = Q.map(p => sub(p, ax.centre).map(v => v / 10)), right = pose(x, 50, 1, 145), left = pose(x, -120, -1, 78);   // (so turned that both spools show you their side: two rounds of thread, a slit between)
  const F = new Map(); for (let s = BARE[0]; s <= BARE[1]; s++) F.set(s, bare(s).p);
  for (let k = 1; k < NBP; k++) { F.set(50 + k, right.p(k)); F.set(-120 - k, left.p(k)); }
  const straight = (a, b, n) => { const d = nrm(sub(F.get(a), F.get(b))); for (let k = 1; k <= n; k++) F.set(a + Math.sign(a - b) * k, add(F.get(a), d, k * RISE)); };   // (the last letters leave straight)
  // each spool from the arc to its free end, whose last nine letters leave nearly straight. The right one's lean 15 degrees
  // back (LEAN: the way the crystal's own last six middles point): so its thread is the same on every bead (dna-bead.mjs, wound). From letter 190 on, past where
  // a bead ends (188), the gene's own bends off the disc further back, away from you (OFF): so the way to the reader need not bend tighter
  const lean = d => { for (let k = 1; k <= 12; k++) F.set(196 + k, add(F.get(196), d, k * RISE)); };
  lean(LEAN); calm(F, 47, 208, s => s <= 50 || s > 198); calm(F, -266, -117, s => s >= -120); lean(OFF); calm(F, 187, 208, s => s <= 190 || s > 198);
  // the way to the reader: LONG letters from letter 197 to its wall, 6.5 nm before its middle. It stands behind the bare stretch, in the middle:
  // so from the seat it is seen between the story's panel and the ladder from Z -7.2 to the end (to the left, where it stood until 23 December 2026, it was
  // behind the panel just as the words come to it), over the bare thread and not behind it, and on a page as long as it was. The thread goes through it
  // from right to left and away from you. A curve of the fifth order whose place, way and bend are
  // given at both ends; of many, the one that keeps widest of 17 nm (its tightest bend) and of 6.5 nm (the gap to the bare thread)
  const LONG = 65, E = F.get(196), d0 = nrm(sub(F.get(197), F.get(195))), R0 = [-0.75, 0, -19.4], r = rng(83), M = 160;
  const way = v => {
    const d1 = nrm([-1, v[0], v[1]]), W = add(R0, d1, -6.5), v0 = d0.map(x => x * v[2]), v1 = d1.map(x => x * v[3]), a0 = [v[4], v[5], v[6]], a1 = [v[7], v[8], v[9]], A = [], S = [0];
    for (let k = 0; k <= M; k++) {
      const t = k / M, t3 = t ** 3, t4 = t3 * t, t5 = t4 * t, h = [1 - 10 * t3 + 15 * t4 - 6 * t5, t - 6 * t3 + 8 * t4 - 3 * t5, (t * t - 3 * t3 + 3 * t4 - t5) / 2, 10 * t3 - 15 * t4 + 6 * t5, -4 * t3 + 7 * t4 - 3 * t5, (t3 - 2 * t4 + t5) / 2];
      A.push([0, 1, 2].map(i => h[0] * E[i] + h[1] * v0[i] + h[2] * a0[i] + h[3] * W[i] + h[4] * v1[i] + h[5] * a1[i]));
      if (k) S.push(S[k - 1] + len(sub(A[k], A[k - 1])));
    }
    let bend = Infinity, focus = Infinity, arc = Infinity, spool = Infinity;
    for (let k = 1; k < M; k++) { const u = sub(A[k], A[k - 1]), w = sub(A[k + 1], A[k]); bend = Math.min(bend, len(u) * len(w) * len(sub(A[k + 1], A[k - 1])) / (2 * len(cross(u, w)) || 1e-12)); }
    for (let k = 0; k <= M; k += 4) { focus = Math.min(focus, len(A[k])); if (S[k] > 6) { spool = Math.min(spool, len(sub(A[k], right.at))); for (let s = -60; s <= 50; s += 10) arc = Math.min(arc, len(sub(A[k], bare(s).p))); } }
    const l = S[M] / RISE;
    return { A, S, d1, bend, focus, arc, spool, l, cost: Math.max(0, 1 - bend / 17.4) * 9 + Math.max(0, 1 - focus / 9.2) * 9 + Math.max(0, 1 - arc / 6.5) * 4 + Math.max(0, 1 - spool / 7) + Math.abs(l - LONG - 1) / 5 + 1.5 * Math.max(0, -v[1] - 0.7) };   // (and not too much away from you: one looks into its cleft from the side)
  };
  let v = [0, -0.6, 30, 30, 0, 0, 0, 0, 0, 0], best = way(v);
  for (let round = 0, size = 1; round < 9000; round++) {
    if (round % 1500 === 1499) size *= 0.45;
    const w = v.map((x, i) => x + size * (r() + r() + r() - 1.5) * [0.25, 0.25, 8, 8, 30, 30, 30, 30, 30, 30][i]), c = way(w);
    if (c.cost < best.cost) { best = c; v = w; }
  }
  const { d1 } = best, at = q => { let k = 0; while (k < M - 1 && best.S[k + 1] < q) k++; const t = (q - best.S[k]) / (best.S[k + 1] - best.S[k]); return add(best.A[k], sub(best.A[k + 1], best.A[k]), t); }, step = best.S[M] / (LONG + 1);
  const W0 = 197 + LONG, wall = (F.set(W0, at(best.S[M])), F.get(W0)); for (let k = 1; k <= LONG; k++) F.set(196 + k, at(step * k));
  for (let k = 1; k <= 98; k++) F.set(W0 + k, add(wall, d1, k * RISE));
  straight(-266, -263, 61);
  const s0 = -327, s1 = W0 + 98, out = []; for (let s = s0; s <= s1; s++) out.push(F.get(s));
  return { axis: ax, s0, s1, pts: out, spools: [{ at: right.at, q: right.q, s0: 50, s1: 197 }, { at: left.at, q: left.q, s0: -267, s1: -120 }],
    reader: { at: R0, dir: d1, from: 197, letters: LONG, minBend: 17, s: [W0, W0 + 38], middle: W0 + 19 }, found: { bend: best.bend, focus: best.focus, arc: best.arc, spool: best.spool, step, stray: Math.sqrt([...Array(146)].reduce((s, _, k) => s + len(sub(F.get(51 + k), right.p(k + 1))) ** 2 + len(sub(F.get(-121 - k), left.p(k + 1))) ** 2, 0) / 292) } };
}
