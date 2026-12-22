// The picnic's basket, woven rod by rod: uprights, weavers that pass before and behind them turn about, a plaited rim, a
// hooped handle wrapped in cane, two lids hinged on the bar under it (one lifted under the hoop, one shut) and a checked
// cloth that lines the open half and hangs over its end with a corner. Its own frame: x along, y across, z up, mm; the open
// half is +x, the long side the seat sees is -y. Only what can be seen is made: a rod is its outer half, a warm dark wall
// stands behind the weave where one sees between, and on the sides away from the seat (BACK) a rod is one flat band.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, mix, mix3, smooth, clamp, bell, lin, noise3, rng } from '../../../../tools/forms/math.mjs';

export const BASKET = { x: 190, y: 140, z: 192, round: 78, uprights: 26, rows: 11, flare: 27, hoop: 436, open: 56 };
const CANE = lin('#c08a48'), DARK = lin('#8a5526'), PALE = lin('#dcb478'), INSIDE = lin('#6a4222'), LINEN = lin('#f3e9d4'), CHECK = lin('#a93a34'), LEATHER = lin('#6e3f22');
const n3 = noise3(23), G = { gr: 2, st: 0.7 };

const CHECKS = [LINEN, mix3(LINEN, CHECK, 0.5), CHECK], SEEN = mix3(LINEN, CHECK, 0.46);   // (a gingham: cream, one thread red, both red; and what it is from far off)

// a small mesh in the making: corners with a normal and a colour, each triangle turned the way its corners face
export class Maker {
  constructor(F) { this.F = F; this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; }
  v(p, n, o) { this.p.push(p[0], p[1], p[2]); const q = norm(n); this.n.push(...q); this.c.push(o.col[0], o.col[1], o.col[2], o.rough === undefined ? 0.5 : o.rough); this.k.push(o.part || 0, Math.round(255 * (o.wet === undefined ? 0.2 : o.wet)), (o.gr || 0) + 32 * Math.round(7 * (o.st || 0)), 0); return this.p.length / 3 - 1; }
  t(a, b, c) { if (a === b || b === c || a === c) return; const P = i => this.p.slice(3 * i, 3 * i + 3), A = P(a), N = cross(sub(P(b), A), sub(P(c), A)); let w = 0; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) w += N[k] * this.n[3 * q + k]; if (w < 0) this.i.push(a, c, b); else this.i.push(a, b, c); }
  q(a, b, c, d) { this.t(a, b, c); this.t(a, c, d); }
  // rows of as many corners each, joined; round: the last of a row joins its first; close: the last row joins the first
  net(R, { round = false, close = false, skip } = {}) { for (let j = 0; j < R.length - (close ? 0 : 1); j++) { const A = R[j], E = R[(j + 1) % R.length]; for (let i = 0; i < A.length - (round ? 0 : 1); i++) { const k = (i + 1) % A.length; if (!skip || !skip(j, i)) this.q(A[i], A[k], E[k], E[i]); } } return this; }
  // the same, but every field with a colour and corners of its own (checks, weave seen from far): P, N rows of places and normals
  fields(P, N, o, skip) { const v = (j, i, c) => this.v(P[j][i], N[j][i], { ...o, col: c }); for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i + 1 < P[j].length; i++) { if (skip && skip(j, i)) continue; const c = o.at(j, i); this.q(v(j, i, c), v(j, i + 1, c), v(j + 1, i + 1, c), v(j + 1, i, c)); } return this; }
  mesh() { const m = this.F.mesh(this.p, this.i, { nrm: this.n, kind: this.k }), n = this.p.length / 3; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) m.col[3 * i + k] = this.c[4 * i + k]; m.rough[i] = this.c[4 * i + 3]; } m.cut = new Float32Array(2 * n); m.thick.fill(4); m.tan = new Float32Array(3 * n); for (let i = 0; i < n; i++) m.tan.set(this.F.onb([this.n[3 * i], this.n[3 * i + 1], this.n[3 * i + 2]])[0], 3 * i); return m; }
}
// the rim's outline, a rectangle with round corners: u 0..1 by length, from the middle of the open end leftwards round;
// inset: how far inside it. -> { p, t (on), n (out) }
const rect = (() => {
  const { x, y, round: r } = BASKET, a = x - r, b = y - r, L = [b, r * Math.PI / 2, 2 * a, r * Math.PI / 2, 2 * b, r * Math.PI / 2, 2 * a, r * Math.PI / 2, b], all = L.reduce((s, v) => s + v, 0);
  const f = (u, inset = 0) => {
    let s = (((u % 1) + 1) % 1) * all, k = 0; while (k < 8 && s > L[k]) s -= L[k++]; const w = x - inset, h = y - inset, arc = (cx, cy, a0) => { const t = a0 + s / r, n = [Math.cos(t), Math.sin(t), 0]; return { p: [cx + (r - inset) * n[0], cy + (r - inset) * n[1], 0], n }; };
    const e = [() => ({ p: [w, s, 0], n: [1, 0, 0] }), () => arc(a, b, 0), () => ({ p: [a - s, h, 0], n: [0, 1, 0] }), () => arc(-a, b, Math.PI / 2), () => ({ p: [-w, b - s, 0], n: [-1, 0, 0] }), () => arc(-a, -b, Math.PI), () => ({ p: [-a + s, -h, 0], n: [0, -1, 0] }), () => arc(a, -b, 1.5 * Math.PI), () => ({ p: [w, -b + s, 0], n: [1, 0, 0] })][k]();
    return { ...e, t: [-e.n[1], e.n[0], 0] };
  }; return Object.assign((u, i) => f(u, i), { all });
})();
const inset = z => BASKET.flare * (1 - clamp(z / BASKET.z)) ** 1.25;
// a place of the wall: u round, z up, off outwards
const wall = (u, z, off = 0) => { const e = rect(u, inset(z)); return { p: mad([e.p[0], e.p[1], z], e.n, off), n: e.n, t: e.t }; };
// where the cloth hangs outside (0: not, 1: all), round the open end; how low its hem comes there: a corner of it hangs down
const turnOf = u => ((u + 0.5) % 1 + 1) % 1 - 0.5, hangs = u => smooth(0.205, 0.175, Math.abs(turnOf(u) - 0.012));
const hem = u => BASKET.z + 4 - hangs(u) * (42 + 122 * clamp(1 - Math.abs(turnOf(u) - 0.012) / 0.185) ** 1.15 + 7 * n3(u * 9, 3, 3));
// the sides the seat never sees
const BACK = u => { const n = rect(u).n; return n[0] * 0.8 - n[1] * 0.6 < -0.15; };

export function basket(F, detail = 0) {
  const M = new Maker(F), r = rng(7), { uprights: U, rows: R, z: Z } = BASKET, cane = (k, s = 1) => mul(mix3(mix3(CANE, DARK, clamp(0.35 + 0.8 * n3(k * 3.7, 1, 4))), PALE, 0.5 * clamp(0.2 + n3(k * 2.9, 8, 2))), s);
  const W = { rough: 0.46, wet: 0.24, ...G, part: 0 }, DK = { rough: 0.8, wet: 0, gr: 2, st: 0.4, part: 0 }, z0 = 15, pitch = (Z - 9 - z0) / (R - 1), under = (u, z) => hangs(u) > 0.9 && z > hem(u) + 16;
  // ---- the dark behind the weave, and the weave
  if (detail === 0) {
    M.net([4, Z - 2].map(z => Array.from({ length: U }, (_, i) => { const w = wall((i + 0.5) / U, z, -3.5); return M.v(w.p, w.n, { ...DK, col: INSIDE }); })), { round: true });
    for (let i = 0; i < U; i++) { const co = cane(i + 40, 0.92); M.net([-1, 0, 1].map(s => [5, Z * 0.52, Z - 4].map(z => { const w = wall(i / U, z), N = add(mul(w.n, Math.cos(s * 1.2)), mul(w.t, Math.sin(s * 1.2))); return M.v(add(w.p, mul(N, 4.4)), N, { ...W, col: co }); }))); }
    const hh = pitch * 0.67, amp = 4.1;
    for (let q = 0; q < R; q++) {
      const zc = z0 + q * pitch, rows = [[], [], []], at = [];
      for (let i = 0; i < U; i++) for (const s of [-0.27, 0.27]) {
        const u = (i + s) / U, o = (i + q) % 2 ? -1 : 1, wig = 0.9 * n3(i * 1.7 + s, q * 2.1, 6), co = cane(q * 5 + (((i + q) >> 1) % U) * 1.3, 0.9 + 0.12 * r()); at.push(u);
        [-1.12, 0, 1.12].forEach((a, k) => { const z = zc + wig + hh * Math.sin(a) / Math.sin(1.12), w = wall(u, z, amp * o + 5.2 * (Math.cos(a) - 0.12)), N = add(add(mul(w.n, Math.cos(a)), [0, 0, Math.sin(a)]), mul(w.t, -o * Math.sign(s) * -0.30)); rows[k].push(M.v(w.p, N, { ...W, col: mul(co, k === 1 ? 1.06 : 0.82) })); });
      }
      const hid = i => under(at[i], zc) && under(at[(i + 1) % at.length], zc), back = i => BACK(at[i]) && BACK(at[(i + 1) % at.length]);
      M.net(rows, { round: true, skip: (j, i) => hid(i) || back(i) }); M.net([rows[0], rows[2]], { round: true, skip: (j, i) => hid(i) || !back(i) });
    }
  } else if (detail === 1) {
    // from further off: the same weave as light and dark fields, one an upright, where the seat sees them
    const z = q => (q === 0 ? 3 : q === R ? Z - 2 : z0 + (q - 0.5) * pitch), us = Array.from({ length: U + 1 }, (_, i) => (i - 0.5) / U), P = Array.from({ length: R + 1 }, (_, q) => us.map(u => wall(u, z(q), 6))), hid = (q, i) => under(us[i], z(q)) && under(us[i + 1], z(q)), back = i => BACK(us[i]) && BACK(us[i + 1]);
    M.fields(P.map(e => e.map(w => w.p)), P.map(e => e.map(w => w.n)), { ...W, at: (q, i) => cane(q * 5 + (((i + q) >> 1) % U) * 1.3, (i + q) % 2 ? 0.60 : 0.98) }, (q, i) => hid(q, i) || back(i));
    M.net([0, R].map(q => us.map((u, i) => M.v(P[q][i].p, P[q][i].n, { ...W, col: cane(3, 0.78) }))), { skip: (j, i) => !back(i) });
  } else M.net([4, Z].map((z, j) => Array.from({ length: 10 }, (_, i) => { const w = wall(i / 10, z, 4); return M.v(w.p, w.n, { ...W, col: cane(j + 3, 0.78) }); })), { round: true });
  // (the wall's own inner face round the open half, behind the cloth: nothing is seen through)
  if (detail < 2) { const w = Array.from({ length: 13 }, (_, i) => -0.27 + 0.54 * i / 12); M.net([100, Z + 4].map(z => w.map(u => { const e = wall(u, z, -5); return M.v(e.p, mul(e.n, -1), { ...DK, col: INSIDE }); }))); }
  // ---- the foot's rope and the plaited rim: slanting strands that dive under each other, in two rows, over a dark core
  const rope = (z, off, rad, co, n, A = [-0.7, 0.35, 1.4], skip) => M.net(A.map(a => Array.from({ length: n }, (_, i) => { const w = wall((i + 0.5) / n, z, off), N = add(mul(w.n, Math.cos(a)), [0, 0, Math.sin(a)]); return M.v(add(w.p, mul(N, rad)), N, { ...W, col: co }); })), { round: true, skip });
  if (detail < 1) rope(7, 2, 8, mul(DARK, 0.9), 26, [-0.8, 0.1, 1.2]);
  const rimAt = (u, a, rad) => { const w = wall(u, Z, 0), N = add(mul(w.n, Math.cos(a)), [0, 0, Math.sin(a)]); return { p: add(w.p, mul(N, rad)), N, t: w.t, b: add(mul(w.n, -Math.sin(a)), [0, 0, Math.cos(a)]) }; };
  if (detail) rope(Z, 0, 12, cane(12, 0.84), detail === 1 ? U : 10, detail === 1 ? [-0.6, 0.5, 1.7] : [0.2, 1.6], detail === 1 ? (j, i) => hangs((i + 0.5) / U) > 0.9 && hangs((i + 1.5) / U) > 0.9 : undefined);
  else {
    rope(Z, 0, 9, mul(DARK, 0.6), 30, [-0.5, 0.6, 1.9]); const n = 42;
    for (const [a, way, sh] of [[0.12, 1, 0], [1.22, -1, 0.5]]) for (let i = 0; i < n; i++) {
      const u = (i + sh) / n; if (hangs(u - 0.4 / n) > 0.9 && hangs(u + 0.4 / n) > 0.9) continue; const co = cane(i * 1.9 + 60 * sh, 0.96 + 0.1 * r()), st = (along, side, up, tilt) => { const e = rimAt(u + along / rect.all, a + side / 12, 9.4 + up), D = add(mul(e.t, 1), mul(e.b, 0.62 * way)), X = norm(add(mul(e.b, 1), mul(e.t, -0.62 * way))); return M.v(e.p, add(add(e.N, mul(X, tilt[1])), mul(norm(D), tilt[0])), { ...W, col: mul(co, up > 1 ? 1.06 : 0.72) }); };
      // (ends low, sides low, two crowns)
      const L = 23, k = 0.62 * way, e1 = st(-L, -L * k * 0.62, -1.5, [-0.8, 0]), e2 = st(L, L * k * 0.62, -1.5, [0.8, 0]), s1 = st(k * 6.4, -7.4, -0.4, [0, -0.95]), s2 = st(-k * 6.4, 7.4, -0.4, [0, 0.95]), c1 = st(-9, -9 * k * 0.62, 4.6, [-0.25, 0]), c2 = st(9, 9 * k * 0.62, 4.6, [0.25, 0]);
      for (const t of [[e1, s1, c1], [e1, c1, s2], [s1, c2, c1], [s2, c1, c2], [s1, e2, c2], [s2, c2, e2]]) M.t(...t);
    }
  }
  // ---- the hoop, wrapped in flat cane: each turn a low ridge that leans; it stands well over the lifted lid
  {
    const y0 = BASKET.y - 1, lo = Z - 34, H = BASKET.hoop - Z, arc = t => { const a = t * Math.PI; return a < 0 || a > Math.PI ? [0, 0, 0] : [0, y0 * Math.cos(a), Z + H * Math.sin(a) ** 0.86]; }, turns = [26, 12, 4][detail], sides = [5, 4, 3][detail], rows = [];
    const T = [-1]; for (let i = 0; i < turns; i++) detail ? T.push(i / turns) : T.push((i + 0.12) / turns, (i + 0.72) / turns); T.push(1, 2);
    T.forEach((t, j) => { const end = t < 0 || t > 1, row = []; for (let s = 0; s < sides; s++) { const a = (s + 0.5) / sides * TAU, lean = detail || end || t === 1 ? 0 : 0.012 * Math.sin(a), c = end ? [0, (t < 0 ? 1 : -1) * (y0 - 3), lo] : arc(clamp(t + lean)), d = end ? [0, 0, t < 0 ? 1 : -1] : norm(sub(arc(clamp(t + lean + 0.004)), arc(clamp(t + lean - 0.004)))), X = [1, 0, 0], Y = norm(cross(d, X)), N = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))), up = !detail && !end && (j % 2 ? 1 : 0), rad = (detail ? 11 : up ? 11.8 : 9.8); row.push(M.v(mad(c, N, rad), add(N, mul(d, detail || end ? 0 : up ? -0.55 : 0.35)), { ...W, wet: 0.3, rough: 0.4, col: mul(cane(detail ? 90 : j * 0.8 + 90, 1.05), detail ? 0.88 : up ? 1 : 0.72) })); } rows.push(row); });
    M.net(rows, { round: true });
  }
  // ---- the bar the lids hinge on, and the lids
  const LID = { x0: 21, over: 7, up: Z + 14 }; if (detail < 2) M.net([-1.2, 0, 1.2].map(a => [-1, 1].map(e => M.v([9 * Math.sin(a), e * (BASKET.y + 6), LID.up - 8 + 9 * Math.cos(a)], [Math.sin(a), 0, Math.cos(a)], { ...W, col: cane(77, 0.72) }))));
  // half a lid lies in (a, b): a from the hinge outwards, b across; c its height over its inner face
  const yAt = a => { const x = clamp(LID.x0 + a, 0, BASKET.x + LID.over - 0.5), rr = BASKET.round + LID.over, cx = BASKET.x + LID.over - rr; return x <= cx ? BASKET.y + LID.over : BASKET.y + LID.over - rr + Math.sqrt(Math.max(0, rr * rr - (x - cx) ** 2)); }, len = BASKET.x + LID.over - LID.x0;
  const lid = (open, put, dir) => {
    const v = (a, b, c, n, o) => M.v(put([a, b, c + 7 * (1 - (2 * a / len - 1) ** 2) * (1 - (b / 150) ** 2)]), dir(n), o), rods = open ? 7 : 8, ribs = open ? 4 : 5, edge = [9, 5, 3][detail], E = [];
    // its outline from the hinge round: [a, b, out a, out b]
    for (let i = 0; i <= edge * 2; i++) { const t = i / edge - 1, s = Math.sign(t) * Math.min(1, Math.abs(t)); let a, b; const k = Math.abs(s); if (k > 0.55) { a = (1 - k) / 0.45 * (len - BASKET.round); b = Math.sign(s) * yAt(0); } else { const q = k / 0.55 * Math.PI / 2, rr = BASKET.round + LID.over; a = len - rr + rr * Math.cos(q); b = Math.sign(s || 1) * (BASKET.y + LID.over - rr + rr * Math.sin(q)); if (!s) b = 0; } E.push([a, b, k > 0.55 ? 0 : Math.cos(k / 0.55 * Math.PI / 2), k > 0.55 ? Math.sign(s) : Math.sin(k / 0.55 * Math.PI / 2) * Math.sign(s)]); }
    // the rolled edge (the lifted lid's is round on both faces)
    const round = detail > 1 ? [0, 1.25] : open ? [-2.5, -1.25, 0, 1.25] : [-1.25, 0, 1.25];
    M.net(round.map(an => E.map(([a, b, x, y]) => v(a - 5 * x + 7 * x * Math.cos(an), b - 5 * y + 7 * y * Math.cos(an), 5 + 7 * Math.sin(an), [x * Math.cos(an), y * Math.cos(an), Math.sin(an)], { ...W, col: cane(E.length + a / 40, an ? 0.86 : 1) }))));
    // a face of it, s 1 the outer, -1 the inner: rods over and under the ribs, a dark board behind them; far off light and dark fields
    const board = (c, s, col, o) => { const m = E.map(([a, b]) => v(a * 0.985, b * 0.97, c, [0, 0, s], { ...DK, ...o, col })), mid = E.map(([a]) => v(a * 0.985, 0, c, [0, 0, s], { ...DK, ...o, col })); M.net([m, mid]); };
    const face = (s, c0, flat) => {
      if (detail > 1) return board(c0 + 5 * s, s, cane(31, 0.74), W);
      const w = (len - 10) / rods, sp = i => 5 + (i + 0.5) * w, wide = a => yAt(clamp(a, 0, len - 7)) - 6;
      if (detail) { board(c0 + 3 * s, s, cane(31, 0.6), W); for (let i = 0; i < rods; i++) { const a0 = sp(i), t = Array.from({ length: ribs + 1 }, (_, k) => k / ribs * 2 - 1), P = [-0.5, 0.5].map(d => t.map(q => { const a = a0 + d * w, b = q * wide(a); return put([a, b, c0 + 6 * s + 7 * (1 - (2 * a / len - 1) ** 2) * (1 - (b / 150) ** 2)]); })), N = P.map(e => e.map(() => dir([0, 0, s]))); M.fields(P, N, { ...W, at: (j, k) => cane(i * 2.3 + (open ? 11 : 0), (i + k) % 2 ? 0.62 : 0.98) }); } return; }
      board(c0, s, mul(DARK, 0.62));
      for (let i = 0; i < rods; i++) {
        const a0 = sp(i), rows = [[], [], []], T = [-1]; for (let k = 0; k < ribs; k++) { const c = (k + 0.5) / ribs * 2 - 1; T.push(c - 0.52 / ribs, c + 0.52 / ribs); } T.push(1); const co = cane(i * 2.3 + (open ? 11 : 0), 1);
        T.forEach((t, k) => { const rib = clamp(((k - 1) >> 1), 0, ribs - 1), o = (i + rib) % 2 ? -1 : 1, e = k === 0 || k === T.length - 1, side = e ? 0 : k % 2 ? -1 : 1; [-1.1, 0, 1.1].forEach((an, q) => { const a = a0 + w * 0.60 * Math.sin(an) / Math.sin(1.1); rows[q].push(v(a, t * wide(a), c0 + s * (1.5 + (e ? 0 : 2.8 * o) + 4.6 * (Math.cos(an) - 0.4)), [Math.sin(an), 0.3 * o * side, s * Math.cos(an)], { ...W, col: mul(co, q === 1 ? 1.05 : 0.78) })); }); });
        M.net(flat ? [rows[0], rows[2]] : rows);
      }
      for (let k = 0; k < ribs; k++) { const c = (k + 0.5) / ribs * 2 - 1; M.net([-1, 0, 1].map(q => [0, 1].map(e => { const a = 4 + e * (len - 14), b = c * (yAt(a * 0.62) - 7) * (e ? 0.86 : 1); return v(a, b + q * 5, c0 + s * (1.5 + (q ? -1 : 3.4)), [0, q, 0.7 * s], { ...W, col: cane(k + 50, 0.9) }); }))); }
    };
    face(1, 5, open); if (open) face(-1, 4);
    // two leather hinges
    if (detail < 2) for (const b of [-72, 72]) { const L = { rough: 0.6, wet: 0.3, gr: 0, st: 0.5, part: 2, col: LEATHER }, S = [[-24, 6], [-6, open ? 8 : 10], [10, 16], [34, 17]].map(([a, c]) => [-9, 9].map(s => (a < 0 ? M.v([(open ? 1 : -1) * (LID.x0 + a) * 1, b + s, LID.up + c - 5], [0, 0, 1], L) : v(a, b + s, c, a > 10 ? [0, 0, 1] : [-0.7, 0, 0.7], L)))); if (!open) M.net(S); else M.net(S.slice(2)); }
  };
  lid(false, ([a, b, c]) => [-(LID.x0 - 2 + a), b, LID.up - 6 + c], ([a, b, c]) => [-a, b, c]);
  { const t = BASKET.open * D2R, C = Math.cos(t), S = Math.sin(t); lid(true, ([a, b, c]) => [LID.x0 + 2 + a * C - c * S, b, LID.up - 7 + a * S + c * C], ([a, b, c]) => [a * C - c * S, b, a * S + c * C]); }
  // ---- the cloth: a gingham, its checks 22 mm: a floor, the walls of the open half, over the rim, and down outside with a corner
  {
    const na = [24, 12, 6][detail], O = { rough: 0.92, wet: 0, gr: 1, st: 0.7, part: 1 }, A = Array.from({ length: na + 1 }, (_, i) => -0.2265 + 0.453 * i / na), low = 116, X0 = 27, step = [22, 34, 200][detail];
    const at = (j, u, k) => {   // j the row (k: of how many inside): up the wall, over the rim, down
      const h = hangs(u), fold = 0.75 * Math.sin(u * TAU * 10.5 + 1.1 * Math.sin(u * 29)) + 0.5 * n3(u * 22, 2, 1), ruck = 7 * n3(u * 31, 5, j * 0.35) + 5 * n3(u * 60, 1, 7 + j * 0.5);
      let o, z;
      if (j <= k) { const f = j / k; z = mix(low, Z - 2, f); o = mix(-25, -13, f) + ruck * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, f + 0.15))); }
      else if (j === k + 1) { z = Z + 10.5 + 1.2 * fold; o = -2; if (h < 0.9) { z = mix(Z + 2, z, h); o = mix(-13, o, h); } }
      else { const e = (j - k - 2) * step, H = hem(u); z = Math.max(H, Z + 3 - e); const f = clamp((Z + 3 - z) / 120); o = mix(-13, 15 + (22 * fold + 13) * smooth(0, 0.75, f) - 5 * f, h); if (h < 0.9) z = mix(Z + 1, z, h); }
      const w = wall(u, clamp(z, 0, Z), o); return [Math.max(w.p[0], X0), w.p[1], z];
    };
    const k = [4, 2, 1][detail], more = [9, 5, 2][detail], J = Array.from({ length: k + 2 + more }, (_, j) => j), e = 0.004, P = J.map(j => A.map(u => at(j, u, k))), N = J.map((j, q) => A.map(u => { const du = sub(at(j, u + e, k), at(j, u - e, k)), a = Math.min(J.length - 1, j + 1), b = Math.max(0, j - 1); let dd = sub(at(a, u, k), at(b, u, k)); if (Math.hypot(...dd) < 3) dd = [0, 0, -1]; return norm(cross(dd, du)); }));
    const flat = (j, i) => j > k + 1 && [i, i + 1].every(q => P[j][q][2] - P[j + 1][q][2] < 0.6), check = (j, i) => (detail ? SEEN : CHECKS[(j & 1) + (i & 1)]);
    M.fields(P, N, { ...O, at: check }, flat);
    // its hem: a cream band turned in behind it
    if (detail === 0) { const H = A.map((u, i) => P[P.length - 1][i]); M.net([H, H.map((p, i) => add(p, [0, 0, -3])), H.map((p, i) => add(p, mul(add(rect(A[i]).n, [0, 0, 0.8]), -3.4)))].map((row, q) => row.map((p, i) => M.v(p, q < 2 ? N[N.length - 2][i] : [0, 0, -1], { ...O, col: mul(LINEN, q < 2 ? 0.95 : 0.6) }))), { skip: (j, i) => hangs(A[i]) < 0.5 && hangs(A[i + 1]) < 0.5 }); }
    // the floor and the wall under the hinge, rucked, in checks of the same size; their edge is the walls' foot
    const foot = wall(0, low, -25).p[0], side = Math.abs(wall(0.25, low, -25).p[1]), rr = BASKET.round - 25, ny = [10, 5, 2][detail], nx = [6, 3, 1][detail], bump = (x, y) => (12 * n3(x / 34, y / 34, 4) + 8 * n3(x / 70, y / 60, 9)) * smooth(0, 30, Math.min(foot - x, side - Math.abs(y)));
    const lay = (x, y) => { const cx = foot - rr, cy = side - rr, yy = clamp(y, -side, side), dx = x - cx, dy = Math.abs(yy) - cy; if (dx > 0 && dy > 0) { const d = Math.hypot(dx, dy); if (d > rr) return [cx + dx / d * rr, Math.sign(yy) * (cy + dy / d * rr)]; } return [x, yy]; };
    const fl = (x, y) => { const q = lay(x, y); return [q[0], q[1], low + bump(...q)]; }, xs = Array.from({ length: nx + 1 }, (_, i) => mix(X0, foot, i / nx)), ys = Array.from({ length: ny + 1 }, (_, i) => mix(-side, side, i / ny));
    M.fields(xs.map(x => ys.map(y => fl(x, y))), xs.map(x => ys.map(y => norm(cross(sub(fl(x + 4, y), fl(x - 4, y)), sub(fl(x, y + 4), fl(x, y - 4)))))), { ...O, at: check });
    const hz = [low, mix(low, Z + 14, 0.34), mix(low, Z + 14, 0.67), Z + 14].filter((v, i) => detail < 1 || i % 3 === 0), back = z => ys.map(y => [X0 - 1 + 5 * n3(y / 24, z / 40, 3), y * (1.03 + 0.20 * (z - low) / 80), z === low ? fl(X0, y)[2] - 1 : z]); M.fields(hz.map(back), hz.map(() => ys.map(y => [1, 0.5 * n3(y / 24, 1, 8), 0.1])), { ...O, at: check });
  }
  return M.mesh();
}
