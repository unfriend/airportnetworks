// What lies on the blanket beside the basket: a pair of canvas shoes, an open paperback face down, two apples. Each in its
// own frame, mm, z up, its lowest point at 0; the shoes toe towards +y. The book's cover is ours: a sun over water, no name.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, mix, mix3, smooth, clamp, bell, lin, noise3, profile, curve } from '../../../../tools/forms/math.mjs';
import { Maker } from './picnic-basket.mjs';

// ---- a canvas shoe: rubber sole with a line round it, a toe cap, a canvas upper that closes to the collar, laces, a tongue --
const RUBBER = lin('#ece4d2'), LINE = lin('#b23a30'), CANVAS = lin('#5d84a6'), CANVAS2 = lin('#3f617f'), INNER = lin('#c9b58f'), LACE = lin('#f3ecdc'), TREAD = lin('#cf9a5c');
const HALF = [[-142, 0], [-136, 17], [-120, 28], [-92, 34], [-40, 31], [0, 34], [50, 45], [84, 45], [112, 36], [132, 20], [142, 0]];
export function shoe(F, side = 1, detail = 0) {
  const M = new Maker(F), n = [20, 12, 7][detail], n3 = noise3(31), A = Array.from({ length: n }, (_, i) => i / n * TAU);
  // the outline: from the toe round; the inner side is straighter than the outer
  const foot = (a, inset = 0) => { const y = 142 * Math.cos(a), s = Math.sin(a), w = profile(HALF, y, 1, 0), bend = 9 * smooth(-40, 120, y) * side; const N = norm([s * 1.15, Math.cos(a) * (Math.abs(Math.cos(a)) > 0.8 ? 1 : 0.35), 0]); return { p: [Math.sign(s) * Math.max(w, 142 * 0.18 * Math.abs(s)) - bend, y, 0].map((v, k) => v - N[k] * inset), N }; };
  const spring = y => 9 * smooth(60, 142, y) ** 1.5 + 2.5 * smooth(-110, -142, y), O = (col, rough, wet, gr, st, part = 5) => ({ col, rough, wet, gr, st, part });
  const top = y => 25 - 5 * smooth(-80, 40, y), R = O(RUBBER, 0.55, 0.3, 0, 0.3);
  // the sole: its edge, the coloured line, the ledge the canvas goes down behind
  const band = detail ? [[0, 0, RUBBER], [1, 0, RUBBER]] : [[0, 1, RUBBER], [0.60, 0, RUBBER], [0.62, 0, LINE], [0.78, 0, LINE], [0.80, 0, RUBBER], [1, 0.8, RUBBER]];
  M.net([...band.map(([f, ins, col], j) => A.map(a => { const e = foot(a, ins), z = spring(e.p[1]) + f * top(e.p[1]); return M.v([e.p[0], e.p[1], z], [e.N[0], e.N[1], j === 0 ? -0.5 : j === band.length - 1 ? 0.5 : 0], { ...R, col }); })), ...(detail ? [] : [A.map(a => { const e = foot(a, 5.5); return M.v([e.p[0], e.p[1], spring(e.p[1]) + top(e.p[1]) - 0.5], [0, 0, 1], { ...R, col: mul(RUBBER, 0.8) }); })])], { round: true });
  // the tread
  { const ring = A.map((a, i) => { const e = foot(a, detail ? 0 : 1); return M.v([e.p[0], e.p[1], spring(e.p[1])], [0, 0, -1], O(mul(TREAD, i % 2 ? 1.16 : 1.0), 0.7, 0.1, 0, 1)); }), mid = A.map((a, i) => { const e = foot(a, 0), y = e.p[1] * 0.8; return M.v([-9 * smooth(-40, 120, y) * side, y, spring(y) + (detail ? 0 : 1.5)], [0, 0, -1], O(mul(TREAD, i % 2 ? 1.1 : 0.96), 0.7, 0.1, 0, 1)); }); M.net([ring, mid], { round: true }); }
  // the upper: from the sole over to the collar, a quarter round; the collar is high at the heel and over the instep
  const collar = a => { const c = Math.cos(a), s = Math.sin(a), y = -52 + (c > 0 ? 66 : 70) * c, dip = Math.abs(s); return [27 * Math.sign(s) * Math.abs(s) ** 0.8 - 4 * smooth(-40, 30, y) * side, y, 84 - 25 * dip ** 1.5 + (c < 0 ? 9 * c * c : 0)]; };
  const S = detail ? (detail === 1 ? [0, 0.4, 1] : [0, 1]) : [0, 0.16, 0.36, 0.62, 1], at = (a, s) => {
    const e = foot(a, 5), q = collar(a), z0 = spring(e.p[1]) + top(e.p[1]) - 3, w = s * Math.PI / 2, up = Math.sin(w) ** 0.86, on = 1 - Math.cos(w) ** 1.15, wr = detail ? 0 : 2.6 * n3(a * 2.4, s * 3.4, side * 3 + 5) * Math.sin(Math.PI * s) + 2.6 * bell((s - 0.62) / 0.16) * bell((Math.abs(Math.cos(a)) - 0.75) / 0.3) * (Math.cos(a) > 0 ? 1 : 0); return [mix(e.p[0], q[0], on), mix(e.p[1], q[1], on), mix(z0, q[2], up) + wr];
  };
  const N = (f, a, s) => { const d = 0.02, u = sub(f(a + d, s), f(a - d, s)), v = sub(f(a, Math.min(1, s + d)), f(a, Math.max(0, s - d))), q = norm(cross(v, u)), e = foot(a); return dot(q, [e.N[0], e.N[1], 0.6]) < 0 ? mul(q, -1) : q; };
  const rows = S.map(s => A.map(a => { const p = !detail && s < 0.4 && Math.cos(a) > 0.55 ? mad(at(a, s), N(at, a, s), -4) : at(a, s), cap = detail ? smooth(84, 100, p[1]) : 0, seam = detail ? 0 : bell((p[1] + 118) / 10) * 0.4 + (s === 1 ? 0.55 : 0); return M.v(p, N(at, a, s), cap > 0.5 ? { ...R, part: 5 } : O(mul(mix3(CANVAS, CANVAS2, seam), 0.92 + 0.2 * n3(p[0] / 18, p[1] / 18, 2)), 0.92, 0.04, 1, 0.9)); }));
  M.net(rows, { round: true });
  // the toe cap, a rubber skin over the canvas with a rolled edge
  if (!detail) { const C = [-1.02, -0.72, -0.42, -0.14, 0.14, 0.42, 0.72, 1.02], cap = (s, h) => C.map(a => { const q = s * (0.46 - 0.10 * (a / 1.02) ** 2), N0 = N(at, a, q); return M.v(mad(at(a, q), N0, Math.abs(a) > 1 ? -1 : h), N0, R); }); M.net([cap(0, 1.6), cap(0.5, 1.8), cap(0.93, 1.9), cap(1, -4)]); }   // (the canvas is let in under it)
  // inside: the lining down to the insole
  const deep = (f, z, col) => A.map(a => { const q = collar(a), c = [-3 * side, -50, 0]; return M.v([mix(c[0], q[0], f), mix(c[1], q[1], f), z(q)], mul(norm([q[0] - c[0], (q[1] - c[1]) * 0.6, -14]), -1), O(col, 0.9, 0, 1, 0.5)); });
  if (detail < 2) { const lip = deep(0.94, q => q[2] - 1.5, INNER), low = deep(0.95, () => 30, mul(INNER, 0.55)), mid = M.v([-3 * side, -50, 29], [0, 0, 1], O(mul(INNER, 0.6), 0.9, 0, 1, 0.5)); M.net([rows[rows.length - 1], lip, low], { round: true }); for (let i = 0; i < n; i++) M.t(low[i], low[(i + 1) % n], mid); }
  // the tongue stands out of the collar, the laces cross the instep in bars and end in a loose bow
  if (detail < 2) {
    const mid = y => { let b = null; for (let s = 1; s > 0.2; s -= 0.02) { const p = at(0, s); if (p[1] >= y || !b) b = p; else break; } let s0 = 1; for (let s = 1; s > 0; s -= 0.01) if (at(0, s)[1] <= y) s0 = s; return at(0, s0); }, CL = O(mul(CANVAS, 1.12), 0.92, 0.04, 1, 0.9);
    const T = [[66, 10, 0.5], [34, 14, 2.5], [14, 16, 5], [-3, 15, 12], [-10, 10, 17]].map(([y, w, up], j) => [-1, 0, 1].map(s => { const p = y > 14 ? mid(y) : [collar(0)[0], y, collar(0)[2]]; return M.v([p[0] + s * w, y, p[2] + up - Math.abs(s) * (y > 30 ? 4 : 5)], [s * 0.4, y > 20 ? 0.4 : 0.15, 1], CL); })); M.net(T); if (!detail) M.net([T[4], T[4].map((v, k) => { const p = M.p.slice(3 * v, 3 * v + 3); return M.v([p[0], p[1] - 1.5, p[2] - 16], [0, -1, -0.2], CL); })]);
    const LC = O(LACE, 0.85, 0.05, 1, 0.4), bar = (P, w) => { const m = F.sweep(P, { sides: 3, rows: P.length - 1, section: (u, a) => [w * 0.6 * Math.cos(a), w * Math.sin(a)], ends: 1, up: [0, 0, 1] }); const o = m.pos.length / 3, id = []; for (let i = 0; i < o; i++) id.push(M.v([m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], [m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]], LC)); for (let f = 0; f < m.idx.length; f += 3) M.t(id[m.idx[f]], id[m.idx[f + 1]], id[m.idx[f + 2]]); };
    if (!detail) { for (const [y, k] of [[62, 1], [48, -1], [34, 1], [21, -1]]) { const p = mid(y); bar([[p[0] - 17, y - 4 * k, p[2] - 3], [p[0], y, p[2] + 7], [p[0] + 17, y + 4 * k, p[2] - 3]], 3.2); }
      const b = mid(17); for (const s of [-1, 1]) { bar([[b[0], 17, b[2] + 5], [b[0] + s * 20, 26, b[2] + 9], [b[0] + s * 34, 16, b[2] - 6], [b[0] + s * 20, 8, b[2] + 1], [b[0], 15, b[2] + 5]], 1.9); bar([[b[0], 17, b[2] + 5], [b[0] + s * 13, 40, b[2] + 1], [b[0] + s * 30, 54, b[2] - 17]], 1.9); } }
  }
  return M.mesh();
}

// ---- the paperback, open and face down: two halves of pages under one cover, the back of it up ------------------------------
const TEAL = lin('#1f6d74'), DEEP = lin('#124650'), SUN = lin('#f2b53a'), SAND = lin('#f0e2c2'), PAGE = lin('#efe5cd');
export function book(F, detail = 0) {
  const M = new Maker(F), H = 98, X = 122, O = (col, part = 6, wet = 0.45, rough = 0.38) => ({ col, rough, wet, gr: 0, st: 0.15, part });
  // the cover's height over the middle of the open book: a round back, two flat boards that slope out, one corner bent up
  const up = (x, y) => { const a = Math.abs(x); return 33 - 20 * smooth(0, 1, clamp((a - 7) / 14)) * 0.22 - 17 * clamp((a - 12) / (X - 12)) + (x > 60 && y < -40 ? 9 * ((x - 60) / 62) ** 2 * ((-y - 40) / 58) ** 2 : 0); };
  const n = (x, y) => norm([up(x - 2, y) - up(x + 2, y), up(x, y - 2) - up(x, y + 2), 4]), xs = detail ? [-X, -14, 14, X] : [-X, -118, -60, -20, -13, -6, 6, 13, 20, 60, 92, X], ys = detail ? [-H, H] : [-H, -40, 40, H];
  const face = (x, y) => (x < 0 ? TEAL : TEAL);
  M.net(ys.map(y => xs.map(x => M.v([x, y, up(x, y)], n(x, y), O(Math.abs(x) <= 6 ? DEEP : face(x, y))))));
  // the pages: seen at both ends and along the two long sides
  const pg = (col, k = 1) => ({ col: mul(PAGE, k), rough: 0.9, wet: 0, gr: 0, st: 0.3, part: 7 }), px = detail ? [18, X - 4] : [8, 20, 60, 92, X - 4];
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) M.net([0, 1].map(k => px.map(x => M.v([s * (x - (k ? 0 : 5 * (x / X))), e * (H - 2.5), k ? up(s * x, e * H) - 1.2 : x < 20 ? 7 : 0.4], [0, e, 0], pg(0, k ? 0.95 : 0.78)))));
    M.net((detail ? [0, 1] : [0, 0.33, 0.66, 1]).map((k, j) => ys.map(y => M.v([s * (X - 3 - 6 * (1 - k)), clamp(y, -H + 2.5, H - 2.5), mix(0.4, up(s * (X - 3), y) - 1.2, k)], [s, 0, 0.25], pg(0, j % 2 ? 0.98 : 0.80)))));
    // the cover's own thickness at its edge
    if (!detail) { M.net([0, 1].map(k => ys.map(y => M.v([s * X, y, up(s * X, y) - 1.4 * k], [s, 0, 0], O(SAND, 6, 0.1, 0.7))))); for (const e of [-1, 1]) M.net([0, 1].map(k => xs.map(x => M.v([x, e * H, up(x, e * H) - 1.4 * k], [0, e, 0], O(SAND, 6, 0.1, 0.7))))); }
  }
  // the picture on the front (the right half, its head towards +y): a sun over three waves and two lines where the names stand
  if (detail < 2) {
    const on = (x, y, h = detail ? 1.8 : 1.1) => [x, y, up(x, y) + h], patch = (P, col, mid) => { const id = P.map(([x, y]) => M.v(on(x, y), n(x, y), O(col))); if (mid) { const c = M.v(on(...mid), n(...mid), O(col)); id.forEach((v, i) => M.t(v, id[(i + 1) % id.length], c)); } else for (let i = 1; i + 1 < id.length; i++) M.t(id[0], id[i], id[i + 1]); };
    const k = detail ? 7 : 14; patch(Array.from({ length: k }, (_, i) => [69 + 27 * Math.cos(i / k * TAU), 2 + 27 * Math.sin(i / k * TAU)]), SUN, [69, 2]);
    patch([[32, 74], [106, 74], [106, 82], [32, 82]], SAND); if (!detail) { patch([[44, 60], [94, 60], [94, 65], [44, 65]], SAND);
      for (const [y, w] of [[-38, 40], [-52, 44], [-66, 40]]) { const T = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => i / 9), wave = t => y + 4.2 * Math.sin(t * TAU * 1.5); M.net([-1.8, 1.8].map(d => T.map(t => { const x = 69 + w * (2 * t - 1) * 0.9; return M.v(on(x, wave(t) + d), n(x, y), O(SAND)); }))); }
      patch([[-104, -86], [-70, -86], [-70, -62], [-104, -62]], SAND); }
  }
  return M.mesh();
}

// ---- an apple: a lathe with five soft shoulders, a deep hollow for the stalk, streaked where the sun was ----------------------
const GREEN = lin('#a9b83f'), BLUSH = lin('#c0341f'), STALK = lin('#5a3d20');
export function apple(F, seed = 1, detail = 0) {
  const M = new Maker(F), n3 = noise3(40 + seed), n = [11, 8, 4][detail], P = detail ? (detail === 1 ? [[0, 3], [22, 2], [38, 30], [30, 62], [0, 58]] : [[0, 2], [37, 32], [0, 62]]) : [[0, 5], [18, 1], [31, 11], [38, 30], [37.5, 46], [30, 62], [19, 68], [8, 65], [0, 53]];
  const at = (j, a) => { const [r, z] = P[j], five = 1 + 0.045 * Math.cos(5 * a + seed) * (z < 25 ? 1.4 - z / 40 : 0.5); return [r * five * Math.cos(a), r * five * Math.sin(a) * 0.97, z + 1.6 * n3(Math.cos(a), Math.sin(a), 2) * (r / 38)]; };
  M.net(P.map((q, j) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, p = at(j, a), A = at(Math.max(0, j - 1), a), B = at(Math.min(P.length - 1, j + 1), a), t = sub(B, A), N = norm([t[2] * Math.cos(a), t[2] * Math.sin(a), -(t[0] * Math.cos(a) + t[1] * Math.sin(a))]), red = clamp(0.62 * smooth(-0.6, 0.7, Math.cos(a - seed * 2.1)) + 0.42 * n3(Math.cos(a) * 3.1, Math.sin(a) * 3.1, 5 + q[1] * 0.012) + 0.08) * smooth(6, 26, q[0]); return M.v(p, q[0] ? N : [0, 0, j ? 1 : -1], { col: mul(mix3(GREEN, BLUSH, red), j > P.length - 3 ? 0.7 : 1), rough: 0.27, wet: 0.75, gr: 0, st: 0.15, part: 8 }); })), { round: true });
  if (detail < 2) { const S = [[0, 0, 53, 2.4], [2, 1, 68, 1.7], [7, 3, 80, 2.6]].map(([x, y, z, w]) => [0, 1, 2].map(i => { const a = i / 3 * TAU; return M.v([x + w * Math.cos(a), y + w * Math.sin(a), z], [Math.cos(a), Math.sin(a), 0.2], { col: STALK, rough: 0.7, wet: 0.1, gr: 2, st: 0.3, part: 9 }); })); M.net(S, { round: true }); M.t(...S[2]); }
  return M.mesh();
}
