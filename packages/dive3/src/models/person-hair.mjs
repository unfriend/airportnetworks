// The person's hair, slept on: a low dark skin of it (the shell), and on that some two hundred locks, each a narrow leaf that starts under
// its neighbours, runs the way the hair was combed (from a parting on the left and the crown's whorl down to the hairline) and ends
// in a point of its own; then what has come loose, before and over the ears, back on to the jumper, and single hairs that stand
// off the head against the sky. The strands themselves are the grain's hair tile, which runs along each lock by its uv (look.js,
// D3_STRAND; tan: across it). Millimetres of the head's frame FR (x to the person's left, y to the crown, z out of the face).
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, lin, mix3, noise3, rng, TAU } from '../../../../tools/forms/math.mjs';
import { count, at, mesh, paint, normals } from '../../../../tools/forms/mesh.mjs';
import { compile } from '../../../../tools/forms/field.mjs';
import { PART, FR, headField, hairline } from './person-parts.mjs';
import { thin } from './person-make.mjs';
import { pillow } from './person-cloth.mjs';

const C0 = [0, 30, -9], SKINNY = lin('#a06f4c'), N1 = noise3(31), N2 = noise3(77), N3 = noise3(19);
// the strands' picture: so many mm of hair wide and long; uv 0..1 holds SPAN of them (look.js, the same number)
const TILE = 15, LONG = 80, SPAN = 48;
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
// how high the hair stands at a place of the map (mm over the scalp): fullest over the forehead's corner and the crown, lying down towards the hairline
const fullAt = (P, q) => { const s = Math.hypot(...P); return 0.9 + (5.6 + 4.6 * smooth(20, 60, q[2]) * smooth(30, 70, q[1]) + 2.6 * smooth(60, 100, q[1]) + 1.5 * N2(P[0] * 2.3, P[1] * 2.3, 9)) * (1 - 0.80 * smooth(0.58, 1.0, s)); };
export function makeHair(F, { cols = 112, rows = 9, loose = true } = {}) {
  const hd = headField(), hl = hairline(hd), M = chart(hd, hl), { H, D } = FR, skinF = compile(hd.node), dark = lin('#1d120b'), mid = lin('#4a3222'), sunny = lin('#8a6846'), r = rng(20261224);
  // the ways from the parting to the hairline, many, then as many as are wanted, evenly spread
  const pl = [PW[0] - PF[0], PW[1] - PF[1]], pn = Math.hypot(...pl);
  // (the parting is no ruler's line: fingers made it)
  const bent = t => { const w = 0.055 * Math.sin(Math.PI * t) * N2(t * 4.2, 3.3, 5) + 0.02 * N2(t * 13, 1.7, 5) * smooth(0, 0.1, t) * smooth(1, 0.9, t); return [mix(PF[0], PW[0], t) - pl[1] / pn * w, mix(PF[1], PW[1], t) + pl[0] / pn * w]; };
  const root = u => { const e = 0.002; if (u < 0.40) { const t = u / 0.40; return [...bent(t), -1, -0.03 * smooth(1, 0.8, t)]; } if (u > 0.60) { const t = (1 - u) / 0.40; return [...bent(t), 1, e]; } return [PW[0], PW[1], 0, e, (u - 0.40) / 0.20]; };
  const way = u => {
    const [x, y, side, e, turn] = root(u); let P, sd = side; if (side) P = [x - pl[1] / pn * side * e, y + pl[0] / pn * side * e]; else { const a = turn * Math.PI, n0 = [pl[1] / pn, -pl[0] / pn], t0 = [pl[0] / pn, pl[1] / pn]; P = [x + e * (n0[0] * Math.cos(a) + t0[0] * Math.sin(a)), y + e * (n0[1] * Math.cos(a) + t0[1] * Math.sin(a))]; sd = turn < 0.5 ? -1 : 1; }
    const out = [P]; for (let i = 0; i < 400; i++) { const d = comb(P, sd); P = [P[0] + d[0] * 0.012, P[1] + d[1] * 0.012]; out.push(P); if (Math.hypot(...P) > 1.16) break; } out.sd = sd; return out;
  };
  const many = 700, W = Array.from({ length: many + 1 }, (_, i) => way(clamp(i / many, 0.0015, 0.9985))), halfway = w => { const j = w.findIndex(p => Math.hypot(...p) > 0.98); return M.place(w[Math.round((j < 0 ? w.length - 1 : j) * 0.7)]); }, S = [0]; for (let i = 1; i <= many; i++) S.push(S[i - 1] + Math.min(6, dist(halfway(W[i]), halfway(W[i - 1]))) + 0.05);
  const wayAt = x => { const s = clamp(x) * S[many]; let j = S.findIndex(v => v >= s); if (j < 1) j = Math.max(j, 0) || (x > 0.5 ? many : 0); return W[j]; }, wide = S[many] / (cols - 1), ends = w => { const j = w.findIndex(p => Math.hypot(...p) > 1); return j < 0 ? w.length - 1 : j; };
  // over the scalp by h, and never inside the skin
  const over = (P, h) => { const q = M.place(P), up = norm(sub(q, C0)), g = skinF(...H(q)); return [H(mad(q, up, h + Math.max(0, -g))), up, q]; };
  const shadeOf = (k, tint) => { const t = clamp(k + 0.20 * (tint - 0.5)); return t < 0.5 ? mix3(dark, mid, t * 2) : mix3(mid, sunny, (t - 0.5) * 2); };

  // ---- the shell: rows from the parting out, its strands along the ways
  const P = [], T = [], col = [], uv = [], tan = [], ao = [], ins = [], V = Array.from({ length: rows }, (_, j) => { const v = j / (rows - 1); return v < 0.5 ? 0.5 * (2 * v) ** 1.2 : v; }), pick = Array.from({ length: cols }, (_, i) => wayAt(i / (cols - 1)));
  pick.forEach((w, c) => {
    const m = ends(w), rim = Math.min(c, cols - 1 - c) * wide; let gone = 0, was = null;
    V.forEach((v, j) => {
      const s = v * m, i = Math.min(w.length - 2, Math.floor(s)), p = [mix(w[i][0], w[i + 1][0], s - i), mix(w[i][1], w[i + 1][1], s - i)], side = smooth(-1, 26, rim), q0 = M.place(p), ridge = N3(c * wide * 0.16, v * 1.5, 4);
      const h = (fullAt(p, q0) + 1.5 * ridge * (1 - 0.5 * smooth(0.7, 1, v))) * mix(0.35, 1, side) * (1 - smooth(0.90, 1, v)) + (w.sd < 0 ? 0.8 : -0.9) * smooth(0.16, 0, v) + 0.35 - 1.7 * smooth(0.95, 1, v) - 0.7 * (1 - side), [q, up] = over(p, h);
      if (was) gone += dist(q, was); was = q; P.push(...q); uv.push(0.01 + c * wide / TILE / SPAN, 0.01 + gone / LONG / SPAN); ins.push(-dot(D(up), [0, 0, 1])); ao.push(mix(0.62, 1, side));
      col.push(...mix3(shadeOf(0.30 + 0.14 * ridge, 0.5), SKINNY, 0.75 * smooth(6 + 4 * N3(v * 9, c * 0.1, 7), 0, rim)));
    });
  });
  for (let c = 0; c < cols; c++) for (let j = 0; j < rows; j++) { const a = Math.max(0, c - 1) * rows + j, b = Math.min(cols - 1, c + 1) * rows + j; tan.push(...norm(sub([P[3 * b], P[3 * b + 1], P[3 * b + 2]], [P[3 * a], P[3 * a + 1], P[3 * a + 2]]))); }
  for (let c = 0; c + 1 < cols; c++) for (let j = 0; j + 1 < rows; j++) { const a = c * rows + j, b = a + rows; T.push(a, b, b + 1, a, b + 1, a + 1); }
  const sheet = mesh(P, T, { col: Float32Array.from(col), uv: Float32Array.from(uv), tan: Float32Array.from(tan) }); sheet.ao = Float32Array.from(ao);
  { let s = 0; for (let i = 0; i < count(sheet); i++) s += dot(at(sheet.nrm, i), sub(at(sheet.pos, i), H(C0))); if (s < 0) { for (let i = 0; i < T.length; i += 3) { const t = sheet.idx[i]; sheet.idx[i] = sheet.idx[i + 1]; sheet.idx[i + 1] = t; } } normals(sheet); }
  paint(sheet, () => LOOK); sheet.pig = Float32Array.from(ins, v => (v > 0.45 ? 0.15 : v > 0.1 ? 0.5 : 1) / 12);
  const out = { shell: bare(sheet), locks: null }; if (!loose) return { ...out, locks: out.shell };

  // ---- the locks. leaf(path, ups, ..): a narrow leaf along a path (P), three points across, its two edges a little lower, its end a point
  const L = { P: [], T: [], N: [], col: [], uv: [], tan: [], ao: [], pig: [] };
  const leaf = (path, ups, { wide: w0, thick = 0.9, tint = 0.5, pig = 3, from = 0.34, to = 0.80, hid = true, shape = WIDE, both = false }) => {
    const X = both ? [-1, 1] : [-1, 0, 1], wd = X.length;
    const n = path.length - 1, u0 = Math.floor(r() * 40) / 40 * (SPAN - 1) / SPAN; let l = 0;
    for (const face of both ? [1, -1] : [1]) { const base = L.P.length / 3; l = 0; path.forEach((p, k) => {
      if (k) l += dist(p, path[k - 1]); const u = k / n, t = norm(sub(path[Math.min(n, k + 1)], path[Math.max(0, k - 1)])), sd = norm(cross(ups[k], t)), N = norm(cross(t, sd)), w = w0 * 0.5 * shape(u), c = shadeOf(mix(from, to, smooth(0, 0.8, u)), tint), a = hid ? mix(0.66, 1, smooth(0, 0.3, u)) : 1;
      for (const x of k === n ? [0] : X) { L.P.push(...mad(mad(p, sd, w * x), N, x ? -thick * 0.75 : thick * 0.25)); L.N.push(...mul(norm(mad(N, sd, 0.42 * x)), face)); L.col.push(...mul(c, x ? 0.94 : 1.02)); L.uv.push(clamp(0.002 + u0 + (w * x + w0) / TILE / SPAN), l / LONG / SPAN); L.tan.push(...sd); L.ao.push(a * (x ? 0.94 : 1)); L.pig.push(pig / 12); }
    });
    for (let k = 0; k < n; k++) { const a = base + wd * k, b = a + wd; for (let e = 0; e + 1 < wd; e++) if (k === n - 1) L.T.push(a + e, a + e + 1, b); else L.T.push(a + e, a + e + 1, b + e + 1, a + e, b + e + 1, b + e); } }
  };
  // a path combed over the head from a place of the map: heights over the shell at its root, middle and end; curl: how far it strays from its neighbours' way
  const combed = (P0, sd, len, [h0, h1, h2], curl, n = 5) => {
    let q = P0, l = 0; const pts = [[q, 0]]; let last = over(q, fullAt(q, M.place(q)))[0]; for (let i = 0; i < 160 && l < len; i++) { const d = comb(q, sd), a = curl * (0.35 + l / len) * (1 + 0.5 * Math.sin(l * 0.09 + P0[0] * 30)), c = Math.cos(a), s = Math.sin(a); q = [q[0] + (d[0] * c - d[1] * s) * 0.012, q[1] + (d[0] * s + d[1] * c) * 0.012]; if (Math.hypot(...q) > 1.15) break; const now = over(q, fullAt(q, M.place(q)))[0]; l += dist(now, last); last = now; pts.push([q, l]); }
    const path = [], ups = []; for (let k = 0; k <= n; k++) { const u = k / n, x = u * l; let i = pts.findIndex(e => e[1] >= x); i = Math.max(1, i < 0 ? pts.length - 1 : i); const [a, b] = [pts[i - 1], pts[i]], f = clamp((x - a[1]) / ((b[1] - a[1]) || 1)), p = [mix(a[0][0], b[0][0], f), mix(a[0][1], b[0][1], f)], off = u < 0.5 ? mix(h0, h1, smooth(0, 0.4, u)) : mix(h1, h2, smooth(0.5, 1, u)), [o, up] = over(p, fullAt(p, M.place(p)) + off); path.push(o); ups.push(D(up)); }
    return [path, ups, l];
  };
  let i = 0; const LAYERS = [[0.62, 42, 0.1], [0.40, 46, 0.5], [0.18, 50, 0.9], [0.0, 54, 1.3]], EACH = 84;
  LAYERS.forEach(([f, n0, up], y) => { for (let k = 0; k < n0; k++, i++) {
    const w = wayAt((k + 0.5 + 0.7 * (r() - 0.5) + 0.25 * y) / n0), m = ends(w), j = Math.round(clamp(f + 0.16 * (r() - 0.5), 0, 0.9) * m); let P0 = w[Math.min(j, w.length - 1)]; if (!y || f) void 0; else { const c = nearest(P0), v = [-(pl[1]) / pn * w.sd, pl[0] / pn * w.sd]; if (c[2] < 1) { const b = mix(0.01, w.sd < 0 ? 0.26 : 0.10, r()); P0 = [P0[0] - v[0] * b, P0[1] - v[1] * b]; } }   // (the first of them start a little beyond the parting, some of either side over the other: no line is left between)
    const wild = r() < 0.26 ? 1 : 0, [path, ups, l] = combed(P0, w.sd, EACH * mix(0.72, 1.35, r()), [f ? -1.5 : 0.2, up + 0.5 + 0.8 * r(), up * 0.3 + (wild ? mix(1.6, 5.5, r()) : 0.5 * r())], 0.46 * (r() + r() - 1) + (wild ? 0.25 * (r() - 0.5) : 0)); if (l < 14) continue;
    leaf(path, ups, { wide: mix(5.5, 13, r()), tint: r(), pig: i % 3 ? 3 : 3.8, from: 0.36, to: 0.62 });
  } });
  loosen(hd, M, r, leaf, combed);
  const m = mesh(L.P, L.T, { nrm: Float32Array.from(L.N), col: Float32Array.from(L.col), uv: Float32Array.from(L.uv), tan: Float32Array.from(L.tan) }); m.ao = Float32Array.from(L.ao); m.pig = Float32Array.from(L.pig);
  // (each triangle turned the way its corners look)
  for (let k = 0; k < m.idx.length; k += 3) { const [a, b, c] = [0, 1, 2].map(x => at(m.pos, m.idx[k + x])), N = add(add(at(m.nrm, m.idx[k]), at(m.nrm, m.idx[k + 1])), at(m.nrm, m.idx[k + 2])); if (dot(cross(sub(b, a), sub(c, a)), N) < 0) { const t = m.idx[k]; m.idx[k] = m.idx[k + 1]; m.idx[k + 1] = t; } }
  paint(m, () => LOOK); out.locks = bare(m); return out;
}
const LOOK = { rough: 0.46, wet: 0.10, part: PART.hair, grain: 8, strength: 1 }, WIDE = u => [0.36, 0.84, 1, 0.80, 0.44, 0][Math.round(5 * u)];
const bare = m => { for (const c of ['cut', 'face']) delete m[c]; return m; };
// what has come loose: locks let go somewhere in the hair that go on as they were combed, fall, and lie on what they meet; and single hairs
function loosen(hd, M, r, leaf, combed) {
  const { H, D } = FR, skinF = compile(hd.node), bed = compile(pillow()), g = [dot([0, 0, -1], FR.l), dot([0, 0, -1], FR.c), dot([0, 0, -1], FR.f)], down = q => { const p = H(q); return Math.min(skinF(...p), bed(...p)); }, gradient = q => { const e = 0.8; return norm([0, 1, 2].map(k => { const a = q.slice(), b = q.slice(); a[k] += e; b[k] -= e; return down(a) - down(b); })); };
  const one = ([X, Z], side, { len = 60, wide = 6, up = 9, land = 1.6, fall = 0.25, turn = 0, out = 0 }, i) => {
    let q = M.place([X, Z], up), v = null; const path = [q], n = 24, st = len / n; for (let k = 0; k < n; k++) {
      const u = k / n, c = M.back(q), d2 = comb(c, side), a = M.place(c), b = M.place([c[0] + d2[0] * 0.02, c[1] + d2[1] * 0.02]), fl = norm(sub(b, a)), nr = norm(sub(q, C0)), on = smooth(1.12, 0.98, Math.hypot(...c)); let w = add(mul(fl, 0.85 * on + 0.1), mul(g, fall * (0.3 + u))); if (out) w = add(w, mul(nr, out * smooth(0.75, 0.2, u))); if (turn) w = add(w, mul(cross(nr, fl), turn * (1 - 0.6 * u))); v = v ? norm(add(mul(v, 1.6), w)) : norm(w); q = mad(q, v, st);
      const want = mix(up, land, smooth(0.1, 0.8, u)), d = down(q); if (d < want || u < 0.35) q = mad(q, gradient(q), clamp(want - d, -4, 6)); path.push(q);
    }
    const P = [], N = []; for (let j = 0; j <= 5; j++) { const p = path[Math.round(j / 5 * n)]; P.push(H(p)); N.push(D(gradient(p))); } leaf(P, N, { wide, tint: r(), pig: i % 3 ? 3 : 3.8, from: 0.26, to: 0.66 });
  };
  const ang = (f, s) => [s * Math.sin(f), s * Math.cos(f)]; let i = 0;
  // before and over the ears: many narrow ones, of all lengths
  for (const sd of [-1, 1]) for (let k = 0; k < 11; k++) { const f = mix(0.86, 1.95, (k + r()) / 11); one(ang(sd * f, mix(0.80, 0.93, r())), sd, { len: mix(20, 42, r()), wide: mix(3.2, 7.5, r()), up: 5.5, fall: 0.2, turn: 0.35 * (r() - 0.5) }, i++); }
  // from the back of the crown out and down on to the jumper
  for (let k = 0; k < 16; k++) { const x = (k + 0.2 + 0.6 * r()) / 16 * 2 - 1, F = Math.PI - x * 1.45, f = F > Math.PI ? F - TAU : F; one(ang(f, mix(0.60, 0.84, r())), f < 0 ? -1 : 1, { len: mix(38, 72, r()), wide: mix(4.5, 10.5, r()), up: 7.5, land: 2.2, fall: 0.35, out: mix(0.5, 1.5, r()), turn: 0.5 * (r() - 0.5) }, i++); }
  // single hairs, seen from both sides: they lift off the crown and the temples and catch the sun
  for (let k = 0; k < 60; k++) { const f = TAU * r(), s = mix(0.15, 0.85, Math.sqrt(r())), sd = Math.sin(f) * 1 > 0 ? 1 : -1, [path, ups, l] = combed(ang(f > Math.PI ? f - TAU : f, s), sd, mix(26, 58, r()), [0, mix(1.5, 5, r()), mix(3, 13, r() * r())], 1.0 * (r() - 0.5), 4); if (l < 14) continue; leaf(path, ups.map((u, j) => norm(add(u, mul(ups[(j + 1) % ups.length], 0.2)))), { wide: 0.95, thick: 0.1, tint: r(), pig: 3, from: 0.7, to: 1, hid: false, shape: u => 1 - 0.6 * u, both: true }); }
}
export const both = F => { const h = makeHair(F); return F.merge([h.shell, h.locks]); };
