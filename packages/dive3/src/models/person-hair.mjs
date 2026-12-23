// The person's hair, combed: one skin of it from a parting on the left and the crown's whorl down to the hairline all round, laid
// along the way it was combed, in locks that run its whole length with a furrow between two; then a few locks that have come loose:
// over the forehead, before and over the ears, and back on to the jumper it lies on. Millimetres of the head's frame FR (x to the
// person's left, y to the crown, z out of the face).
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, lin, mix3, noise3, rng, TAU } from '../../../../tools/forms/math.mjs';
import { count, at, mesh, paint, normals } from '../../../../tools/forms/mesh.mjs';
import { compile } from '../../../../tools/forms/field.mjs';
import { PART, FR, headField, hairline } from './person-parts.mjs';
import { thin } from './person-make.mjs';
import { pillow } from './person-cloth.mjs';

const C0 = [0, 30, -9], SKINNY = lin('#a06f4c'), N1 = noise3(31), N2 = noise3(77), N3 = noise3(19), HAIR = 3500;
// the head seen as a round map: its middle the crown's top, its rim the hairline, the face below it (+Z)
function chart(hd, hl) {
  const { H } = FR, fz = hd.cranF, onto = d => { let lo = 40, hi = 135; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (fz(...H(mad(C0, d, m))) < 0) lo = m; else hi = m; } return mad(C0, d, lo); };
  const dir = (f, t) => [Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)], n = 96, edge = [], soft = [];
  for (let i = 0; i <= n; i++) { const f = -Math.PI + i / n * TAU; let lo = 0.25, hi = 2.7; for (let k = 0; k < 18; k++) { const t = (lo + hi) / 2, q = onto(dir(f, t)); if (q[1] > hl.at0(Math.atan2(q[0], q[2]))) lo = t; else hi = t; } edge.push(lo); }
  for (let i = 0; i <= n; i++) { let s = 0, w = 0; for (let k = -12; k <= 12; k++) { const g = Math.exp(-k * k / 50); s += g * edge[((i + k) % n + n) % n]; w += g; } soft.push(s / w); }
  const get = (A, f) => { const x = (f + Math.PI) / TAU * n, i = Math.min(n - 1, Math.floor(x)); return mix(A[i], A[i + 1], x - i); };
  const place = ([X, Z], up = 0) => { const s = Math.hypot(X, Z), f = Math.atan2(X, Z), t = s * mix(get(soft, f), get(edge, f), smooth(0.45, 0.95, s)), d = dir(f, Math.min(t, 3)), q = onto(d); return mad(q, d, up); };
  const back = q => { const d = norm(sub(q, C0)), f = Math.atan2(d[0], d[2]), t = Math.acos(clamp(d[1], -1, 1)); let s = t / get(soft, f); for (let k = 0; k < 4; k++) s = t / mix(get(soft, f), get(edge, f), smooth(0.45, 0.95, s)); return [s * Math.sin(f), s * Math.cos(f)]; };
  return { place, back };
}
const A0 = 0.36, PF = [Math.sin(A0), Math.cos(A0)], PW = [0.086, -0.30];   // the parting, from the forehead to the whorl
// the way it is combed at a place of the map; side: 1 the person's left of the parting, -1 the right
const nearest = P => { const u = [PW[0] - PF[0], PW[1] - PF[1]], t = clamp(((P[0] - PF[0]) * u[0] + (P[1] - PF[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1])); return [PF[0] + u[0] * t, PF[1] + u[1] * t, t]; };
function comb(P, side) {
  const c = nearest(P), v = [P[0] - c[0], P[1] - c[1]], l = Math.hypot(...v), pl = Math.hypot(PW[0] - PF[0], PW[1] - PF[1]), nrm = [-(PW[1] - PF[1]) / pl, (PW[0] - PF[0]) / pl]; let d = l > 1e-3 && c[2] >= 1 ? [v[0] / l, v[1] / l] : [nrm[0] * side, nrm[1] * side];
  const r = Math.hypot(...P) || 1e-6, o = [P[0] / r, P[1] / r], front = smooth(0.0, 0.75, o[1]) * smooth(0.2, 0.7, r), k = 1.5 * smooth(0.30, 0.95, r) * (1 - 0.92 * front), b = 0, tn = 0.96 * smooth(0.35, 0.95, r) * smooth(0.35, 0.75, o[1]); d = [d[0] + o[0] * k, d[1] + o[1] * k - b - 0.25 * smooth(0.5, 1, Math.abs(o[0])) * smooth(-0.4, 0.2, o[1])];
  { const l1 = Math.hypot(...d), t = side < 0 ? [-o[1], o[0]] : [o[1], -o[0]]; d = [mix(d[0] / l1, t[0], tn), mix(d[1] / l1, t[1], tn)]; }   // (along the forehead it lies along its own edge)
  const w = 0.42 * N1(P[0] * 1.6 + 3, P[1] * 1.6, 1) * smooth(0.02, 0.3, l), q = Math.hypot(...d), cs = Math.cos(w), sn = Math.sin(w); return [(d[0] * cs - d[1] * sn) / q, (d[0] * sn + d[1] * cs) / q];
}
export function makeHair(F, { cols = 210, rows = 14, loose = true } = {}) {
  const hd = headField(), hl = hairline(hd), M = chart(hd, hl), { H, L, D } = FR, skinF = compile(hd.node), dark = lin('#1f120a'), mid = lin('#442e1e'), sunny = lin('#80603f'), scalp = lin('#c19478');
  // the ways from the parting to the hairline, many, then as many as are wanted, evenly spread
  const root = u => { const e = 0.002; if (u < 0.40) { const t = u / 0.40; return [mix(PF[0], PW[0], t), mix(PF[1], PW[1], t), -1, e]; } if (u > 0.60) { const t = (1 - u) / 0.40; return [mix(PF[0], PW[0], t), mix(PF[1], PW[1], t), 1, e]; } return [PW[0], PW[1], 0, e, (u - 0.40) / 0.20]; };
  const pl = [PW[0] - PF[0], PW[1] - PF[1]], pn = Math.hypot(...pl), way = u => {
    const [x, y, side, e, turn] = root(u); let P, sd = side; if (side) P = [x - pl[1] / pn * side * e, y + pl[0] / pn * side * e]; else { const a = turn * Math.PI, n0 = [pl[1] / pn, -pl[0] / pn], t0 = [pl[0] / pn, pl[1] / pn]; P = [x + e * (n0[0] * Math.cos(a) + t0[0] * Math.sin(a)), y + e * (n0[1] * Math.cos(a) + t0[1] * Math.sin(a))]; sd = turn < 0.5 ? -1 : 1; }
    const out = [P]; for (let i = 0; i < 400; i++) { const d = comb(P, sd); P = [P[0] + d[0] * 0.012, P[1] + d[1] * 0.012]; out.push(P); if (Math.hypot(...P) > 1.16) break; } return out;
  };
  const many = 700, W = Array.from({ length: many + 1 }, (_, i) => way(clamp(i / many, 0.0015, 0.9985))), halfway = w => { const j = w.findIndex(p => Math.hypot(...p) > 0.98); return M.place(w[Math.round((j < 0 ? w.length - 1 : j) * 0.7)]); }, S = [0]; for (let i = 1; i <= many; i++) S.push(S[i - 1] + Math.min(6, dist(halfway(W[i]), halfway(W[i - 1]))) + 0.05);
  const pick = Array.from({ length: cols }, (_, i) => { const s = i / (cols - 1) * S[many]; let j = S.findIndex(v => v >= s); if (j < 1) j = Math.max(j, 0) || (i ? many : 0); return W[j]; }), wide = S[many] / (cols - 1);
  // the locks across it: each from here to there (in columns), its own height, tint, length
  const r = rng(20261224), lockOf = [], K = []; for (let c = 0; c < cols;) { const n = Math.round(mix(11, 21, r()) / wide); K.push({ a: c, n, high: mix(0.7, 1.25, r()), tint: r(), long: r() }); for (let i = 0; i < n && c < cols; i++, c++) lockOf.push(K.length - 1); }
  const P = [], T = [], col = [], ins = [], V = Array.from({ length: rows }, (_, j) => { const v = j / (rows - 1); return j === 1 ? 0.018 : v < 0.5 ? 0.5 * (2 * v) ** 1.35 : v; });
  pick.forEach((w, c) => {
    const k = K[lockOf[c]], x = (c - k.a + 0.5) / k.n, tooth = 1 - Math.abs(2 * x - 1), j0 = w.findIndex(p => Math.hypot(...p) > 1), last = j0 < 0 ? w.length - 1 : j0, end = w[last], f = Math.atan2(end[0], end[1]), a = Math.abs(f), over = (a < 0.55 ? 0 : mix(-0.03, 0.075, k.long) * smooth(0.55, 0.8, a) + 0.075 * (tooth - 0.35)) , rim = Math.min(c, cols - 1 - c) * wide;
    // how long this one is, in steps of its way
    let m = last; const want = 1 + over; while (m + 1 < w.length && Math.hypot(...w[m]) < want) m++; while (m > 4 && Math.hypot(...w[m]) > want) m--;
    V.forEach((v, j) => {
      const s = v * m, i = Math.min(w.length - 2, Math.floor(s)), p = [mix(w[i][0], w[i + 1][0], s - i), mix(w[i][1], w[i + 1][1], s - i)], y = x + 0.22 * N2(k.a * 0.37, v * 2.2, 5) * tooth, lobe = 1 - Math.abs(2 * clamp(y) - 1) ** 2.4, fine = N3(c * 0.9, v * 1.2, 2);
      // it rises from the parting, and from the skin along the forehead (rim: mm from there; its first hairs are fine and pale), is fullest over the forehead's corner and the crown, and lies down towards its ends
      const q0 = M.place(p), up0 = norm(sub(q0, C0)), full = 6.5 + 5.0 * smooth(20, 60, q0[2]) * smooth(30, 70, q0[1]) + 2.5 * smooth(60, 100, q0[1]), base = 1.0 + full * smooth(-0.03, 0.26, v) * (1 - 0.72 * smooth(0.55, 1, v)), side = smooth(-1, 24, rim), h = (base + 4.2 * k.high * (lobe - 0.55) * smooth(0.04, 0.28, v) * (1 - 0.45 * smooth(0.7, 1, v)) + 0.8 * fine * smooth(0.05, 0.3, v)) * side * (1 - smooth(0.93, 1, v)) + 0.5 - 1.6 * smooth(0.96, 1, v) - 0.9 * (1 - side) - 0.3 * smooth(0.05, 0, v);
      const inP = H(q0), g = skinF(...inP) , q = H(mad(q0, up0, h + Math.max(0, -g))); P.push(...q);
      const t = clamp(0.25 + 0.50 * lobe * smooth(0.02, 0.2, v) + 0.30 * fine + 0.22 * (k.tint - 0.5)), c1 = t < 0.5 ? mix3(dark, mid, t * 2) : mix3(mid, sunny, (t - 0.5) * 1.1), cc = mix3(mix3(c1, mix3(mid, sunny, 0.18 + 0.2 * fine), 0.8 * smooth(20, 5, rim)), SKINNY, 0.85 * smooth(7 + 4 * N3(v * 9, c * 0.1, 7), 0, rim)); const bare0 = smooth(0.017, 0, v) * smooth(0.02, 0.3, w[0][1]) * (Math.hypot(w[0][0] - PW[0], w[0][1] - PW[1]) > 0.1 ? 1 : 0); col.push(...mix3(mul(cc, 1 - 0.25 * smooth(0.1, 0, v)), scalp, 0.8 * bare0)); ins.push(-dot(D(up0), [0, 0, 1]));
    });
  });
  for (let c = 0; c + 1 < cols; c++) for (let j = 0; j + 1 < rows; j++) { const a = c * rows + j, b = a + rows; T.push(a, b, b + 1, a, b + 1, a + 1); }
  let sheet = mesh(P, T, { col: Float32Array.from(col) }); { let s = 0; for (let i = 0; i < count(sheet); i++) s += dot(at(sheet.nrm, i), sub(at(sheet.pos, i), H(C0))); if (s < 0) { for (let i = 0; i < T.length; i += 3) { const t = sheet.idx[i]; sheet.idx[i] = sheet.idx[i + 1]; sheet.idx[i + 1] = t; } } normals(sheet); }
  paint(sheet, () => ({ rough: 0.50, wet: 0.10, part: PART.hair, grain: 0, strength: 0 })); sheet.pig = Float32Array.from(ins, v => (v > 0.45 ? 0.15 : v > 0.1 ? 0.5 : 1) / 12); sheet = bare(thin(sheet, HAIR));
  // (the parting's two sides stay a thin pale line of skin)
  const out = { shell: sheet, locks: null }; if (!loose) return { ...out, locks: sheet };
  out.locks = strands(hd, M, pick, r, { dark, mid, sunny }); return out;
}
const bare = m => { for (const c of ['uv', 'tan', 'cut', 'face']) delete m[c]; return m; };
// loose locks: each let go somewhere in the hair, goes on as it was combed, falls, and lies on what it meets
function strands(hd, M, ways, r, { dark, mid, sunny }) {
  const { H, L, D } = FR, skinF = compile(hd.node), bed = compile(pillow()), g = [dot([0, 0, -1], FR.l), dot([0, 0, -1], FR.c), dot([0, 0, -1], FR.f)], P = [], T = [], col = [], pig = [], down = q => { const p = H(q); return Math.min(skinF(...p), bed(...p)); }, gradient = q => { const e = 0.8; return norm([0, 1, 2].map(k => { const a = q.slice(), b = q.slice(); a[k] += e; b[k] -= e; return down(a) - down(b); })); };
  const one = ([X, Z], side, { len = 60, wide = 9, up = 9, land = 1.6, fall = 0.25, turn = 0, out = 0, tint = 0.5, thick = 3 }, i) => {
    let q = M.place([X, Z], up), v = null; const path = [q], n = 26, st = len / n; for (let k = 0; k < n; k++) {
      const u = k / n, c = M.back(q), d2 = comb(c, side), a = M.place(c), b = M.place([c[0] + d2[0] * 0.02, c[1] + d2[1] * 0.02]), fl = norm(sub(b, a)), nr = norm(sub(q, C0)), on = smooth(1.12, 0.98, Math.hypot(...c)); let w = add(mul(fl, 0.85 * on + 0.1), mul(g, fall * (0.3 + u))); if (out) w = add(w, mul(nr, out * smooth(0.75, 0.2, u))); if (turn) w = add(w, mul(cross(nr, fl), turn * (1 - 0.6 * u))); v = v ? norm(add(mul(v, 1.6), w)) : norm(w); q = mad(q, v, st);
      const want = mix(up, land, smooth(0.1, 0.8, u)), d = down(q); if (d < want || u < 0.35) q = mad(q, gradient(q), clamp(want - d, -4, 6)); path.push(q);
    }
    const R = 8, base = P.length / 3; for (let j = 0; j < R; j++) { const u = j / (R - 1), k = Math.round(u * n), p = path[k], t = norm(sub(path[Math.min(n, k + 1)], path[Math.max(0, k - 1)])), nr = gradient(p), s = norm(cross(nr, t)), N = cross(t, s), w = wide * 0.5 * [0.35, 0.8, 1, 1, 0.9, 0.7, 0.42, 0.05][j], th = thick * [0.1, 0.7, 1, 1, 0.9, 0.7, 0.45, 0.1][j]; for (const [x, y] of [[-1, -0.55], [-0.55, 0.55], [0, 1], [0.55, 0.55], [1, -0.55]]) { P.push(...H(add(add(p, mul(s, w * x)), mul(N, th * y)))); const c0 = clamp(0.30 + 0.38 * (y + 0.2) + 0.25 * (tint - 0.5) + 0.12 * u); col.push(...(c0 < 0.5 ? mix3(dark, mid, c0 * 2) : mix3(mid, sunny, c0 - 0.5))); pig.push((i % 3 ? 3 : 3.8) / 12); } }
    for (let j = 0; j + 1 < R; j++) for (let k = 0; k < 4; k++) { const a = base + 5 * j + k; T.push(a, a + 1, a + 6, a, a + 6, a + 5); }
  };
  const ang = (f, s) => [s * Math.sin(f), s * Math.cos(f)]; let i = 0;
  for (const [f, s, len, w] of [[0.62, 0.90, 34, 8], [0.80, 0.88, 40, 9]]) one(ang(f, s), 1, { len, wide: w, up: 7, fall: 0.1, tint: r() }, i++);
  // before and over the ears
  for (const sd of [-1, 1]) for (const [f, s, len, w] of [[0.98, 0.86, 40, 8], [1.12, 0.90, 34, 7], [1.36, 0.84, 38, 9], [1.62, 0.86, 40, 9], [1.86, 0.88, 42, 9]]) one(ang(sd * f, s), sd, { len: len * mix(0.9, 1.15, r()), wide: w, up: 6, fall: 0.2, tint: r() }, i++);
  // from the back of the crown out and down on to the jumper
  for (let k = 0; k < 10; k++) { const x = (k + 0.5) / 10 * 2 - 1, F = Math.PI - x * 1.45 + 0.08 * (r() - 0.5), f = F > Math.PI ? F - TAU : F; one(ang(f, mix(0.62, 0.80, r())), f < 0 ? -1 : 1, { len: mix(44, 68, r()), wide: mix(8, 13, r()), up: 8, land: 2.4, fall: 0.35, out: mix(0.6, 1.2, r()), tint: r(), thick: 3.2 }, i++); }
  const m = mesh(P, T, { col: Float32Array.from(col) }); { const O = H(C0); let s = 0; for (let k = 0; k < T.length; k += 3) { const [a, b, c] = [0, 1, 2].map(x => at(m.pos, m.idx[k + x])); s += dot(cross(sub(b, a), sub(c, a)), sub(a, O)); } if (s < 0) for (let k = 0; k < T.length; k += 3) { const t = m.idx[k]; m.idx[k] = m.idx[k + 1]; m.idx[k + 1] = t; } normals(m); }
  paint(m, () => ({ rough: 0.48, wet: 0.10, part: PART.hair, grain: 0, strength: 0 })); m.pig = Float32Array.from(pig); return bare(m);
}
export const both = F => { const h = makeHair(F); return F.merge([h.shell, h.locks]); };
