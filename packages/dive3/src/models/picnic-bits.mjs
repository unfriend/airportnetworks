// What lies on the blanket beside the basket: a pair of canvas shoes, an open book on its back, two apples. Each in its
// own frame, mm, z up, its lowest point at 0; the shoes toe towards +y. The book's cover is ours: a sun over water, no name.
import { TAU, add, sub, mul, mad, cross, norm, dot, mix, mix3, smooth, clamp, bell, lin, noise3, rng, profile, curve } from '../../../../tools/forms/math.mjs';
import { Maker } from './picnic-basket.mjs';

// ---- a canvas shoe: rubber sole with a line round it, a toe cap, a canvas upper that closes to the collar, laces, a tongue --
const RUBBER = lin('#ece4d2'), LINE = lin('#b23a30'), CANVAS = lin('#5d84a6'), CANVAS2 = lin('#3f617f'), INNER = lin('#c9b58f'), LACE = lin('#f3ecdc'), TREAD = lin('#b98a55'), HOLE = lin('#2a3442');
const HALF = [[-142, 0], [-136, 17], [-120, 28], [-92, 34], [-40, 31], [0, 34], [50, 45], [84, 45], [112, 36], [132, 20], [142, 0]];
export function shoe(F, side = 1, detail = 0) {
  const M = new Maker(F), n = [26, 14, 6][detail], n3 = noise3(31), A = Array.from({ length: n }, (_, i) => i / n * TAU), lies = side < 0;
  // the outline: from the toe round; the inner side is straighter than the outer
  const foot = (a, inset = 0) => { const y = 142 * Math.cos(a), s = Math.sin(a), w = profile(HALF, y, 1, 0), bend = 9 * smooth(-40, 120, y) * side; const N = norm([s * 1.15, Math.cos(a) * (Math.abs(Math.cos(a)) > 0.8 ? 1 : 0.35), 0]); return { p: [Math.sign(s) * Math.max(w, 142 * 0.18 * Math.abs(s)) - bend, y, 0].map((v, k) => v - N[k] * inset), N }; };
  const spring = y => 9 * smooth(60, 142, y) ** 1.5 + 2.5 * smooth(-110, -142, y), O = (col, rough, wet, gr, st, part = 5) => ({ col, rough, wet, gr, st, part });
  const top = y => 25 - 5 * smooth(-80, 40, y), R = O(RUBBER, 0.55, 0.3, 0, 0.3);
  // the sole: its edge with the red line round it, the ledge the canvas goes down behind
  const edge = (f, ins, up, col) => A.map(a => { const e = foot(a, ins), z = spring(e.p[1]) + f * top(e.p[1]); return M.v([e.p[0], e.p[1], z], [e.N[0], e.N[1], up], { ...R, col }); });
  for (const [f0, i0, u0, f1, i1, u1, col] of detail ? [[0, 0, -0.3, 1, 0, 0.3, detail === 1 ? mix3(RUBBER, LINE, 0.16) : RUBBER]] : [[0, 1.5, -0.5, 0.58, 0, 0, RUBBER], [0.58, 0, 0, 0.78, 0, 0, LINE], [0.78, 0, 0, 1, 1, 0.6, RUBBER], [1, 1, 0.8, 0.99, 6, 1, mul(RUBBER, 0.85)]]) M.net([edge(f0, i0, u0, col), edge(f1, i1, u1, col)], { round: true });
  // the tread of the one that lies on its side: a pale rim, ribs across, dark and light turn about (the standing one's is never seen)
  if (lies) {
    const low = (a, ins, col) => A.map(q => { const e = foot(q, ins); return M.v([e.p[0], e.p[1], spring(e.p[1]) + (ins > 4 ? 1.2 : 0)], [0, 0, -1], O(col, 0.7, 0.1, 0, 1)); });
    if (!detail) M.net([low(A, 1.5, mul(RUBBER, 0.92)), low(A, 7.5, mul(RUBBER, 0.78))], { round: true });
    const ribs = [19, 5, 2][detail], ys = Array.from({ length: ribs + 1 }, (_, i) => mix(-134, 134, i / ribs)), half = y => { const c = clamp(y / 142, -1, 1), a = Math.acos(c), p = [a, -a].map(q => foot(q, detail ? 1 : 7.5).p[0]); return p; }, P = ys.map(y => { const [x1, x0] = half(y); return [x0, (x0 + x1) / 2, x1].map((x, k) => [x, y + (detail ? 0 : k === 1 ? 5 : -2), spring(y) + 1.2]); });
    M.fields(P, P.map(e => e.map(() => [0, 0, -1])), { ...O(TREAD, 0.75, 0.08, 0, 1), at: j => mul(TREAD, detail ? 0.86 : j % 2 ? 0.62 : 1.1) });
  }
  // the upper: from the sole over to the collar, a quarter round; the collar is high at the heel and over the instep
  const collar = a => { const c = Math.cos(a), s = Math.sin(a), y = -52 + (c > 0 ? 66 : 70) * c, dip = Math.abs(s); return [27 * Math.sign(s) * Math.abs(s) ** 0.8 - 4 * smooth(-40, 30, y) * side, y, 84 - 25 * dip ** 1.5 + (c < 0 ? 9 * c * c : 0)]; };
  const S = detail ? (detail === 1 ? [0, 0.47, 1] : [0, 1]) : [0, 0.2, 0.42, 0.66, 1], at = (a, s) => {
    const e = foot(a, 5), q = collar(a), z0 = spring(e.p[1]) + top(e.p[1]) - 3, w = s * Math.PI / 2, up = Math.sin(w) ** 0.86, on = 1 - Math.cos(w) ** 1.15, wr = detail ? 0 : 2.6 * n3(a * 2.4, s * 3.4, side * 3 + 5) * Math.sin(Math.PI * s) + 2.6 * bell((s - 0.62) / 0.16) * bell((Math.abs(Math.cos(a)) - 0.75) / 0.3) * (Math.cos(a) > 0 ? 1 : 0); return [mix(e.p[0], q[0], on), mix(e.p[1], q[1], on), mix(z0, q[2], up) + wr];
  };
  const N = (f, a, s) => { const d = 0.02, u = sub(f(a + d, s), f(a - d, s)), v = sub(f(a, Math.min(1, s + d)), f(a, Math.max(0, s - d))), q = norm(cross(v, u)), e = foot(a); return dot(q, [e.N[0], e.N[1], 0.6]) < 0 ? mul(q, -1) : q; };
  // (the toe cap is cut from the same rows and columns as the canvas: T columns to each side, up to the third row, whose line is an arc)
  const T = [4, 2, 1][detail], off = i => Math.min(i, n - i), arc = (s, a) => (s === 0.42 ? s + 0.05 - 0.13 * Math.min(1, Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))) ** 2 : s), capped = i => off(i) <= T && off((i + 1) % n) <= T, rim = S.length > 3 ? 2 : 1;
  const cloth = (a, s) => { const p = at(a, s), seam = detail ? 0 : bell((p[1] + 118) / 10) * 0.4 + (s === 1 ? 0.55 : 0); return O(mul(mix3(CANVAS, CANVAS2, seam), 0.92 + 0.2 * n3(p[0] / 18, p[1] / 18, 2)), 0.92, 0.04, 1, 0.9); };
  const rows = S.map(q => A.map(a => { const s = arc(q, a); return M.v(at(a, s), N(at, a, s), cloth(a, s)); })); M.net(rows, { round: true, skip: (j, i) => j < rim && capped(i) });
  { const C = Array.from({ length: 2 * T + 1 }, (_, k) => (k - T + n) % n), up = detail ? 0 : 3.2, cap = Array.from({ length: rim + 1 }, (_, j) => C.map(i => { const s = arc(S[j], A[i]), q = N(at, A[i], s), out = j === rim ? norm(add(q, [0, -0.7, 0])) : off(i) === T ? norm(add(q, [0, -0.8, 0])) : q; return M.v(mad(at(A[i], s), q, up), out, R); })); M.net(cap);
    if (!detail) { const ends = [...cap.map(e => e[0]), ...cap[rim].slice(1, -1), ...cap.map(e => e[2 * T]).reverse()], base = [...cap.map((_, j) => [C[0], S[j]]), ...C.slice(1, -1).map(i => [i, S[rim]]), ...cap.map((_, j) => [C[2 * T], S[j]]).reverse()]; M.net([ends.map(v => M.v(M.p.slice(3 * v, 3 * v + 3), norm(add(M.n.slice(3 * v, 3 * v + 3), [0, -1.2, 0])), { ...R, col: mul(RUBBER, 0.8) })), base.map(([i, q]) => { const s = arc(q, A[i]), g = N(at, A[i], s); return M.v(at(A[i], s), norm(add(g, [0, -1.2, 0])), { ...R, col: mul(RUBBER, 0.62) }); })]); } }
  // inside: the lining down to the insole
  const deep = (f, z, col) => A.map(a => { const q = collar(a), c = [-3 * side, -50, 0]; return M.v([mix(c[0], q[0], f), mix(c[1], q[1], f), z(q)], mul(norm([q[0] - c[0], (q[1] - c[1]) * 0.6, -14]), -1), O(col, 0.9, 0, 1, 0.5)); });
  if (detail < 2) { const lip = deep(0.94, q => q[2] - 1.5, INNER), low = deep(0.95, () => 30, mul(INNER, 0.55)), mid = M.v([-3 * side, -50, 29], [0, 0, 1], O(mul(INNER, 0.6), 0.9, 0, 1, 0.5)); M.net([rows[rows.length - 1], lip, low], { round: true }); for (let i = 0; i < n; i++) M.t(low[i], low[(i + 1) % n], mid); }
  // a place of the instep, x mm from its middle at a row: on the canvas, and the way it faces
  const step = (x, s) => { let a = 0; for (let k = 0; k < 14; k++) { const p = at(a, s), q = at(a + 0.02, s), dx = (q[0] - p[0]) / 0.02, x0 = at(0, s)[0]; a = clamp(a - (p[0] - x0 - x) / (Math.abs(dx) > 4 ? dx : 4), -1.2, 1.2); } return { p: at(a, s), N: N(at, a, s) }; };
  // the tongue comes out from under the laces and ends round over the opening; both its faces show
  if (detail < 2) {
    const CL = O(mul(CANVAS, 1.12), 0.92, 0.04, 1, 0.9), k = collar(0), row = [[0.80, 13, 0, 1.6], [1, 15, 0, 3.4], [1, 16, -8, 9], [1, 14, -16, 15], [1, 7, -21, 18.5]].slice(detail), Q = [-1, -0.5, 0, 0.5, 1].filter((q, i) => !detail || i % 2 === 0), P = row.map(([s, w, y, up]) => Q.map(q => (s < 1 ? (e => mad(e.p, e.N, up))(step(q * w, s)) : [k[0] + q * w, k[1] + y - (y < -10 ? 0 : 1), k[2] + up - 5 * q * q])));
    for (const f of detail ? [1] : [1, -1]) M.net(P.map(e => e.map((p, i) => M.v(mad(p, [0, 0.3, 1], f < 0 ? -2 : 0), mul([Q[i] * 0.4, 0.45, 1], f), f < 0 ? { ...CL, col: mul(CANVAS, 0.8) } : CL))));
  }
  // flat laces: crossed between dark eyelets, lying on the canvas, tied in a bow whose loops and ends lie down
  if (!detail) {
    const LC = O(LACE, 0.85, 0.05, 1, 0.4), band = (P0, w) => { const P = P0.flatMap((p, i) => (i ? [[0, 1, 2].map(k => (P0[i - 1][k] + p[k]) / 2), p] : [p])), e = P.map(([x, s, h]) => { const q = step(x, s); return { p: mad(q.p, q.N, h), N: q.N }; }); M.net([-1, 1].map(k => e.map((q, i) => { const d = norm(sub(e[Math.min(e.length - 1, i + 1)].p, e[Math.max(0, i - 1)].p)), o = norm(cross(q.N, d)); return M.v(mad(q.p, o, k * w), add(q.N, mul(o, k * 0.5)), LC); }))); };
    const eye = [0.55, 0.65, 0.75, 0.85], x = 15; for (let i = 0; i < 3; i++) for (const k of i % 2 ? [1, -1] : [-1, 1]) band([[k * x, eye[i], 0.9], [0, (eye[i] + eye[i + 1]) / 2, k > 0 ? 2.2 : 1.1], [-k * x, eye[i + 1], 0.9]], 2.3);
    for (const s of eye) for (const k of [-1, 1]) { const q = step(k * (x + 1.5), s), o = norm(cross(q.N, [0, 1, 0])), t = cross(q.N, o); M.net([-1, 1].map(a => [-1, 1].map(b => M.v(add(mad(q.p, q.N, 1.0), add(mul(o, 3 * a), mul(t, 3 * b))), q.N, O(HOLE, 0.5, 0.2, 0, 0))))); }
    for (const k of [-1, 1]) { band([[0, 0.88, 3.4], [k * 13, 0.91, 3.8], [k * 25, 0.86, 1.6], [k * 28, 0.77, 1.0], [k * 19, 0.77, 1.6], [0, 0.88, 4.2]], 2.0); band([[0, 0.88, 3.2], [k * 10, 0.76, 2.8], [k * 25, 0.63, 1.0], [k * 31, 0.52, 0.9]], 1.9); }
  }
  return M.mesh();
}

// ---- a book, left open on its back: two blocks of pages, fewer read than still to read, that rise out of the fold and lie over to
// their edges; a cloth cover that stands out all round under them; one leaf on its way over; a ribbon ---------------------------
const TEAL = lin('#1f6470'), DEEP = lin('#123f49'), SUN = lin('#d98f2b'), PAGE = lin('#f0e6cf'), PRINT = lin('#c9bfa9'), GAP = lin('#c4b594'), RIBBON = lin('#9c2f28');
export function book(F, detail = 0) {
  const M = new Maker(F), H = 97, W = 121, B = 3.2, O = (col, part = 7, rough = 0.9) => ({ col, rough, wet: part === 6 ? 0.06 : 0, gr: 0, st: 0.2, part }), deep = { '-1': 10, 1: 17 };
  // the height of the open page x mm from the fold on the side s; the block's foot leans out a little
  const top = (s, x) => { const q = clamp(x / 24), r = clamp((x - 24) / (W - 24)); return B + 1 + (deep[s] + 5) * Math.sqrt(Math.max(0, 1 - (1 - q) ** 2)) - 5.5 * r ** 1.5 + 1.6 * Math.sin(r * 5) * (1 - r); };
  const n = (s, x) => norm([-s * (top(s, Math.min(W, x + 1.5)) - top(s, Math.max(0.2, x - 1.5))) / 3, 0, 1]), xs = [[0, 2, 6, 13, 24, 42, 64, 92, W], [0, 8, 34, W], [0, 24, W]][detail], ys = [-H, H], L = [3, 1, 1][detail];
  // the cover: a board under each block and the back between, its cloth seen as an even border, its edge
  { const X = W + 8, Y = H + 6, c = [[-X, -Y], [X, -Y], [X, Y], [-X, Y]], up = c.map(([x, y]) => M.v([x, y, B], [0, 0, 1], O(TEAL, 6, 0.75))); M.q(...up); if (!detail) for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], N = norm([p[1] - q[1], q[0] - p[0], 0]).map(v => -v); M.q(...[[p, 0], [q, 0], [q, B], [p, B]].map(([v, z]) => M.v([...v, z], N, O(DEEP, 6, 0.75)))); } }
  for (const s of [-1, 1]) {
    const foot = f => 3.2 * (1 - f), tone = j => (detail ? mix3(PAGE, GAP, 0.35) : j % 2 ? GAP : mix3(PAGE, GAP, 0.25));
    M.net(ys.map(y => xs.map(x => M.v([s * x, y, top(s, x)], n(s, x), O(mix3(GAP, PAGE, smooth(0, 14, x)))))));
    // the leaves' edges: at the head and the foot they follow the page's rise, at the side they fan
    for (const e of [-1, 1]) { const P = Array.from({ length: L + 1 }, (_, j) => xs.map(x => [s * (x + (x > 60 ? foot(j / L) : 0)), e * H, mix(B, top(s, x), j / L)])); M.fields(P, P.map(r => r.map(() => [0, e, 0.25])), { ...O(PAGE), at: tone }); }
    { const P = Array.from({ length: L + 1 }, (_, j) => ys.map(y => [s * (W + foot(j / L)), y, mix(B, top(s, W), j / L)])); M.fields(P, P.map(r => r.map(() => [s, 0, 0.35])), { ...O(PAGE), at: tone }); }
    // what is printed: grey blocks of text (never lines, they would be finer than a pixel), and on the read side a small sun over water
    const flat = (x0, x1, y0, y1, col, h = 0.7) => { const X = [x0, ...xs.filter(x => x > x0 + 2 && x < x1 - 2), x1]; M.net([y0, y1].map(y => X.map(x => { const q = n(s, x); return M.v([s * x + q[0] * h, y, top(s, x) + h], q, O(col)); }))); };
    if (detail < 2) {
      if (s < 0) { flat(20, 106, 10, 78, mix3(TEAL, PAGE, 0.25)); if (!detail) { const cx = 63, cy = 46, R = 17, c = M.v([-cx, cy, top(-1, cx) + 1.4], n(-1, cx), O(SUN)), id = Array.from({ length: 16 }, (_, i) => { const x = cx + R * Math.cos(i / 16 * TAU); return M.v([-x, cy + R * Math.sin(i / 16 * TAU), top(-1, x) + 1.4], n(-1, x), O(SUN)); }); id.forEach((v, i) => M.t(id[(i + 1) % 16], v, c)); flat(20, 106, 10, 30, DEEP, 1.6); } if (detail) flat(20, 100, -76, -6, PRINT); else { flat(20, 106, -30, -4, PRINT); flat(20, 78, -78, -38, PRINT); } }
      else if (detail) flat(18, 104, -76, 76, PRINT);
      else { flat(18, 106, 40, 78, PRINT); flat(18, 106, -10, 32, PRINT); flat(18, 90, -44, -18, PRINT); flat(18, 106, -78, -52, PRINT); }
    }
  }
  // the leaf on its way over: it stands out of the fold and bows to the right
  { const k = [9, 3, 2][detail], P = [[1, B + 3]]; let a = 1.32; const l = 112 / k; for (let i = 0; i < k; i++) { P.push([P[i][0] + l * Math.cos(a), P[i][1] + l * Math.sin(a)]); a -= 1.62 / k * (0.6 + 0.8 * i / k); } const N = P.map((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(k, i + 1)]; return norm([-(r[1] - q[1]), 0, r[0] - q[0]]); });
    M.net([-H + 1, H - 1].map(y => P.map((p, i) => M.v([p[0] - (y > 0 ? 6 * i / k : 0), y, p[1]], N[i], O(PAGE))))); M.net([-H + 1, H - 1].map(y => P.map((p, i) => M.v([p[0] - (y > 0 ? 6 * i / k : 0) + 0.4 * -N[i][0], y, p[1] - 0.4 * N[i][2]], N[i].map(v => -v), O(mix3(PAGE, GAP, 0.3)))))); }
  if (!detail) M.net([[[-2, -60, B + 5], [-1, 0, 1]], [[-1, -92, B + 6], [0, -0.3, 1]], [[3, -104, B + 1.5], [0, -0.7, 0.6]], [[9, -122, 1.6], [0, -0.1, 1]], [[12, -140, 1.8], [0, 0, 1]]].reverse().map(([p, q]) => [-3, 3].map(d => M.v([p[0] + d, p[1], p[2]], norm(q), O(RIBBON, 6, 0.6)))));
  return M.mesh();
}

// ---- an apple: a lathe with five soft shoulders, a deep dark hollow for the stalk; yellow-green, its cheek red in streaks that
// run from the stalk to the foot. low: the lowest row made (the one in the basket stands in its cloth) -------------------------
const GREEN = lin('#a6b842'), BLUSH = lin('#a8201a'), STALK = lin('#4d331b');
export function apple(F, seed = 1, detail = 0, low = 0) {
  const M = new Maker(F), n3 = noise3(40 + seed), n = [18, 10, 4][detail], hue = rng(90 + seed), own = Array.from({ length: n }, () => hue() - 0.5), P = [[[0, 5], [16, 0.5], [27, 6], [35, 19], [38.5, 35], [36.5, 50], [30, 62], [20, 68.5], [11, 66], [4.5, 57], [0, 48]].slice(low), [[0, 3], [20, 1], [38, 27], [36, 52], [20, 68], [0, 54]], [[0, 2], [37, 32], [0, 62]]][detail];
  const at = (j, a) => { const [r, z] = P[j], five = 1 + 0.045 * Math.cos(5 * a + seed) * (z < 25 ? 1.4 - z / 40 : 0.5); return [r * five * Math.cos(a), r * five * Math.sin(a) * 0.97, z + 1.6 * n3(Math.cos(a), Math.sin(a), 2) * (r / 38)]; };
  M.net(P.map((q, j) => Array.from({ length: n }, (_, i) => {
    const a = i / n * TAU, p = at(j, a), A = at(Math.max(0, j - 1), a), B = at(Math.min(P.length - 1, j + 1), a), t = sub(B, A), N = norm([t[2] * Math.cos(a), t[2] * Math.sin(a), -(t[0] * Math.cos(a) + t[1] * Math.sin(a))]), h = q[1] / 68, inside = j > P.length / 2 && q[0] < 14;
    const cheek = Math.cos(a - seed * 2.1), streak = 0.9 * own[i] * (1 - 0.5 * h) + 0.3 * n3(Math.cos(a) * 3, Math.sin(a) * 3, 5 + h), red = smooth(-0.75, 0.75, cheek + 0.42 + streak - 0.5 * smooth(0.28, 0, h) - 0.6 * smooth(12, 5, q[0]));
    return M.v(p, q[0] ? N : [0, 0, j ? 1 : -1], { col: mul(mix3(GREEN, BLUSH, red), inside ? 0.30 + 0.05 * q[0] : 1), rough: 0.42, wet: 0.4, gr: 0, st: 0.15, part: 8 });
  })), { round: true });
  if (detail < 2) { const S = [[0, 0, 48, 2.2], [2, 1, 67, 1.6], [8, 4, 82, 2.7]].map(([x, y, z, w]) => [0, 1, 2, 3].map(i => { const a = i / 4 * TAU; return M.v([x + w * Math.cos(a), y + w * Math.sin(a), z], [Math.cos(a), Math.sin(a), 0.2], { col: STALK, rough: 0.7, wet: 0.1, gr: 2, st: 0.3, part: 9 }); })); M.net(S, { round: true }); M.q(...S[2]); }
  return M.mesh();
}
