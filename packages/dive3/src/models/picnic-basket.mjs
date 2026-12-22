// The picnic's basket, woven rod by rod: uprights, weavers that pass before and behind them turn about, a plaited rim, a
// hooped handle wrapped in cane, two lids hinged on the bar under it (one open against the handle, one shut) and a cloth
// that lines the open half and hangs over its end. Its own frame: x along, y across, z up, mm; the open half is +x.
// Only what can be seen is made: a rod is its outer half, and a dark wall stands behind the weave where one sees between.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, mix, mix3, smooth, clamp, bell, lin, noise3, rng } from '../../../../tools/forms/math.mjs';

export const BASKET = { x: 190, y: 140, z: 186, round: 78, uprights: 26, rows: 11, flare: 27, hoop: 356 };
const CANE = lin('#c08a48'), DARK = lin('#8a5526'), PALE = lin('#dcb478'), INSIDE = lin('#4a2a14'), LINEN = lin('#efe6d2'), BLUE = lin('#3f6590'), LEATHER = lin('#6e3f22');
const n3 = noise3(23), G = { gr: 2, st: 0.7 };

// a small mesh in the making: corners with a normal and a colour, each triangle turned the way its corners face
export class Maker {
  constructor(F) { this.F = F; this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; }
  v(p, n, o) { this.p.push(p[0], p[1], p[2]); const q = norm(n); this.n.push(...q); this.c.push(o.col[0], o.col[1], o.col[2], o.rough === undefined ? 0.5 : o.rough); this.k.push(o.part || 0, Math.round(255 * (o.wet === undefined ? 0.2 : o.wet)), (o.gr || 0) + 32 * Math.round(7 * (o.st || 0)), 0); return this.p.length / 3 - 1; }
  t(a, b, c) { if (a === b || b === c || a === c) return; const P = i => this.p.slice(3 * i, 3 * i + 3), A = P(a), N = cross(sub(P(b), A), sub(P(c), A)); let w = 0; for (const q of [a, b, c]) for (let k = 0; k < 3; k++) w += N[k] * this.n[3 * q + k]; if (w < 0) this.i.push(a, c, b); else this.i.push(a, b, c); }
  q(a, b, c, d) { this.t(a, b, c); this.t(a, c, d); }
  // rows of as many corners each, joined; round: the last of a row joins its first; close: the last row joins the first
  net(R, { round = false, close = false, skip } = {}) { for (let j = 0; j < R.length - (close ? 0 : 1); j++) { const A = R[j], E = R[(j + 1) % R.length]; for (let i = 0; i < A.length - (round ? 0 : 1); i++) { const k = (i + 1) % A.length; if (!skip || !skip(j, i)) this.q(A[i], A[k], E[k], E[i]); } } return this; }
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
// where the cloth hangs outside (0: not, 1: all): round the open end
const hangs = u => { const w = ((u + 0.5) % 1 + 1) % 1 - 0.5; return smooth(0.205, 0.175, Math.abs(w - 0.012)); };

export function basket(F, detail = 0) {
  const M = new Maker(F), r = rng(7), { uprights: U, rows: R, z: Z } = BASKET, cane = (k, s = 1) => mul(mix3(mix3(CANE, DARK, clamp(0.35 + 0.8 * n3(k * 3.7, 1, 4))), PALE, 0.5 * clamp(0.2 + n3(k * 2.9, 8, 2))), s);
  const W = { rough: 0.46, wet: 0.24, ...G, part: 0 }, DK = { rough: 0.8, wet: 0, gr: 2, st: 0.4, part: 0 };
  // ---- the dark behind the weave, and the weave
  if (detail === 0) {
    const n = U; M.net([4, Z - 2].map(z => Array.from({ length: n }, (_, i) => { const w = wall((i + 0.5) / n, z, -5.5); return M.v(w.p, w.n, { ...DK, col: INSIDE }); })), { round: true });
    for (let i = 0; i < U; i++) { const co = cane(i + 40, 0.92); M.net([-1, 0, 1].map(s => [5, Z * 0.52, Z - 4].map(z => { const w = wall(i / U, z), N = add(mul(w.n, Math.cos(s * 1.2)), mul(w.t, Math.sin(s * 1.2))); return M.v(add(w.p, mul(N, 4.4)), N, { ...W, col: co }); }))); }
    const z0 = 15, pitch = (Z - 9 - z0) / (R - 1), hh = pitch * 0.67, amp = 4.1;
    for (let q = 0; q < R; q++) {
      const zc = z0 + q * pitch, rows = [[], [], []], hid = [];
      for (let i = 0; i < U; i++) for (const s of [-0.27, 0.27]) {
        const u = (i + s) / U, o = (i + q) % 2 ? -1 : 1, wig = 0.9 * n3(i * 1.7 + s, q * 2.1, 6), co = cane(q * 5 + (((i + q) >> 1) % U) * 1.3, 0.9 + 0.12 * r()); hid.push(hangs(u) > 0.9 && zc > 118 + 52 * Math.abs(((u + 0.5) % 1) - 0.5) / 0.2);
        [-1.12, 0, 1.12].forEach((a, k) => { const z = zc + wig + hh * Math.sin(a) / Math.sin(1.12), w = wall(u, z, amp * o + 5.2 * (Math.cos(a) - 0.12)), N = add(add(mul(w.n, Math.cos(a)), [0, 0, Math.sin(a)]), mul(w.t, -o * Math.sign(s) * -0.30)); rows[k].push(M.v(w.p, N, { ...W, col: mul(co, k === 1 ? 1.06 : 0.80) })); });
      }
      M.net(rows, { round: true, skip: (j, i) => hid[i] && hid[(i + 1) % hid.length] });
    }
  } else {
    const n = detail === 1 ? U : 10, S = detail === 1 ? [4, 34, 66, 98, 130, 160, Z] : [4, Z]; M.net(S.map((z, j) => Array.from({ length: n }, (_, i) => { const o = (i + j) % 2 ? 1 : -1, w = wall(i / n, z, 4 + (detail === 1 ? 3 * o : 0)); return M.v(w.p, w.n, { ...W, col: mul(cane(j + 3), detail === 1 ? 0.78 + 0.13 * o : 0.80) }); })), { round: true });
  }
  // ---- the foot's rope and the plaited rim: slanting strands that dive under each other, in two rows, over a dark core
  const rope = (z, off, rad, co, n, A = [-0.7, 0.35, 1.4]) => M.net(A.map(a => Array.from({ length: n }, (_, i) => { const w = wall((i + 0.5) / n, z, off), N = add(mul(w.n, Math.cos(a)), [0, 0, Math.sin(a)]); return M.v(add(w.p, mul(N, rad)), N, { ...W, col: co }); })), { round: true });
  if (detail < 2) rope(7, 2, 8, mul(DARK, 0.9), detail ? 16 : 26, [-0.8, 0.1, 1.2]);
  const rimAt = (u, a, rad) => { const w = wall(u, Z, 0), N = add(mul(w.n, Math.cos(a)), [0, 0, Math.sin(a)]); return { p: add(w.p, mul(N, rad)), N, t: w.t, b: add(mul(w.n, -Math.sin(a)), [0, 0, Math.cos(a)]) }; };
  if (detail) rope(Z, 0, 13, cane(12, 0.95), detail === 1 ? U : 10, detail === 1 ? [-0.6, 0.5, 1.7] : [0.2, 1.6]);
  else {
    rope(Z, 0, 9, mul(DARK, 0.45), 30, [-0.5, 0.6, 1.9]); const n = 42;
    for (const [a, way, sh] of [[0.12, 1, 0], [1.22, -1, 0.5]]) for (let i = 0; i < n; i++) {
      const u = (i + sh) / n; if (hangs(u - 0.4 / n) > 0.9 && hangs(u + 0.4 / n) > 0.9) continue; const co = cane(i * 1.9 + 60 * sh, 0.96 + 0.1 * r()), st = (along, side, up, tilt) => { const e = rimAt(u + along / rect.all, a + side / 12, 9.4 + up), D = add(mul(e.t, 1), mul(e.b, 0.62 * way)), X = norm(add(mul(e.b, 1), mul(e.t, -0.62 * way))); return M.v(e.p, add(add(e.N, mul(X, tilt[1])), mul(norm(D), tilt[0])), { ...W, col: mul(co, up > 1 ? 1.06 : 0.70) }); };
      // (ends low, sides low, two crowns)
      const L = 23, k = 0.62 * way, e1 = st(-L, -L * k * 0.62, -1.5, [-0.8, 0]), e2 = st(L, L * k * 0.62, -1.5, [0.8, 0]), s1 = st(k * 6.4, -7.4, -0.4, [0, -0.95]), s2 = st(-k * 6.4, 7.4, -0.4, [0, 0.95]), c1 = st(-9, -9 * k * 0.62, 4.6, [-0.25, 0]), c2 = st(9, 9 * k * 0.62, 4.6, [0.25, 0]);
      for (const t of [[e1, s1, c1], [e1, c1, s2], [s1, c2, c1], [s2, c1, c2], [s1, e2, c2], [s2, c2, e2]]) M.t(...t);
    }
  }
  // ---- the hoop, wrapped in flat cane: each turn a low ridge that leans
  {
    const y0 = BASKET.y - 1, lo = Z - 34, H = BASKET.hoop - Z, arc = t => { const a = t * Math.PI; return a < 0 || a > Math.PI ? [0, 0, 0] : [0, y0 * Math.cos(a), Z + H * Math.sin(a) ** 0.92]; }, turns = [27, 7, 3][detail], sides = [4, 4, 3][detail], rows = [];
    const T = [-1]; for (let i = 0; i < turns; i++) detail ? T.push(i / turns) : T.push((i + 0.12) / turns, (i + 0.72) / turns); T.push(1, 2);
    T.forEach((t, j) => { const end = t < 0 || t > 1, row = []; for (let s = 0; s < sides; s++) { const a = (s + 0.5) / sides * TAU, lean = detail || end || t === 1 ? 0 : 0.012 * Math.sin(a), c = end ? [0, (t < 0 ? 1 : -1) * (y0 - 3), lo] : arc(clamp(t + lean)), d = end ? [0, 0, t < 0 ? 1 : -1] : norm(sub(arc(clamp(t + lean + 0.004)), arc(clamp(t + lean - 0.004)))), X = [1, 0, 0], Y = norm(cross(d, X)), N = add(mul(X, Math.cos(a)), mul(Y, Math.sin(a))), up = !detail && !end && (j % 2 ? 1 : 0), rad = (detail ? 9 : up ? 9.8 : 8.2); row.push(M.v(mad(c, N, rad), add(N, mul(d, detail || end ? 0 : up ? -0.55 : 0.35)), { ...W, wet: 0.3, rough: 0.4, col: mul(cane(j * 0.8 + 90, 1.05), up || detail ? 1 : 0.72) })); } rows.push(row); });
    M.net(rows, { round: true });
  }
  // ---- the bar the lids hinge on, and the lids
  const LID = { x0: 21, over: 7, up: Z + 14 }, bar = [-1, 0, 1].map(s => [-1, 1].map(e => M.v([s * 15, e * (BASKET.y + 4), LID.up - 6 + (s ? 0 : 5)], [s * 0.7, 0, 1], { ...W, col: cane(77, 0.85) }))); M.net(bar);
  // half a lid lies in (a, b): a from the hinge outwards, b across; c its height over its inner face
  const yAt = a => { const x = clamp(LID.x0 + a, 0, BASKET.x + LID.over - 0.5), rr = BASKET.round + LID.over, cx = BASKET.x + LID.over - rr; return x <= cx ? BASKET.y + LID.over : BASKET.y + LID.over - rr + Math.sqrt(Math.max(0, rr * rr - (x - cx) ** 2)); }, len = BASKET.x + LID.over - LID.x0;
  const lid = (open, put, dir) => {
    const v = (a, b, c, n, o) => M.v(put([a, b, c + 7 * (1 - (2 * a / len - 1) ** 2) * (1 - (b / 150) ** 2)]), dir(n), o), rods = [detail ? 0 : open ? 7 : 9][0], ribs = open ? 4 : 6, edge = [9, 6, 3][detail], E = [];
    // its outline from the hinge round: [a, b, out a, out b]
    for (let i = 0; i <= edge * 2; i++) { const t = i / edge - 1, s = Math.sign(t) * Math.min(1, Math.abs(t)), an = s * Math.PI / 2; let a, b; const k = Math.abs(s); if (k > 0.55) { a = (1 - k) / 0.45 * (len - BASKET.round); b = Math.sign(s) * yAt(0); } else { const q = k / 0.55 * Math.PI / 2, rr = BASKET.round + LID.over; a = len - rr + rr * Math.cos(q); b = Math.sign(s || 1) * (BASKET.y + LID.over - rr + rr * Math.sin(q)); if (!s) b = 0; } E.push([a, b, k > 0.55 ? 0 : Math.cos(k / 0.55 * Math.PI / 2), k > 0.55 ? Math.sign(s) : Math.sin(k / 0.55 * Math.PI / 2) * Math.sign(s)]); }
    // the rolled edge
    M.net((detail < 2 ? [-1.25, 0, 1.25] : [0, 1.25]).map(an => E.map(([a, b, x, y]) => v(a - 5 * x + 7 * x * Math.cos(an), b - 5 * y + 7 * y * Math.cos(an), 5 + 7 * Math.sin(an), [x * Math.cos(an), y * Math.cos(an), Math.sin(an)], { ...W, col: cane(E.length + a / 40, an ? 0.86 : 1) }))));
    // its outer face: rods over and under the ribs, a dark board behind them
    const board = (c, n, col, o) => { const m = E.map(([a, b]) => v(a * 0.985, b * 0.97, c, n, { ...DK, ...o, col })), mid = E.map(([a, b]) => v(a * 0.985, 0, c, n, { ...DK, ...o, col })); M.net([m, mid], { skip: (j, i) => i === edge - 1 && false }); };
    if (detail) board(11, [0, 0, 1], cane(31, 0.82), W);
    else {
      board(5, [0, 0, 1], INSIDE);
      for (let i = 0; i < rods; i++) {
        const w = (len - 10) / rods, a0 = 5 + (i + 0.5) * w, y1 = yAt(a0 + w * 0.3) - 7, rows = [[], [], []], T = [-1]; for (let k = 0; k < ribs; k++) { const c = (k + 0.5) / ribs * 2 - 1; T.push(c - 0.52 / ribs, c + 0.52 / ribs); } T.push(1); const co = cane(i * 2.3 + (open ? 11 : 0), 1);
        T.forEach((t, k) => { const rib = clamp(((k - 1) >> 1), 0, ribs - 1), o = (i + rib) % 2 ? -1 : 1, e = k === 0 || k === T.length - 1, side = e ? 0 : k % 2 ? -1 : 1; [-1.1, 0, 1.1].forEach((an, q) => rows[q].push(v(a0 + w * 0.60 * Math.sin(an) / Math.sin(1.1), t * y1, 6.5 + (e ? 0 : 2.8 * o) + 4.6 * (Math.cos(an) - 0.4), [Math.sin(an), 0.3 * o * side, Math.cos(an)], { ...W, col: mul(co, q === 1 ? 1.05 : 0.78) }))); });
        M.net(rows);
      }
      for (let k = 0; k < ribs; k++) { const c = (k + 0.5) / ribs * 2 - 1, o = [-1, 0, 1].map(s => [0, 1].map(e => { const a = 4 + e * (len - 14), b = c * (yAt(a * 0.62) - 7) * (e ? 0.86 : 1); return v(a, b + s * 5, 6.5 + (s ? -1 : 3.4), [0, s, 0.7], { ...W, col: cane(k + 50, 0.9) }); })); M.net(o); }
    }
    // inside it is lined with the cloth
    if (open) { const lin2 = { rough: 0.9, wet: 0, gr: 1, st: 0.5, part: 1 }, ring = f => E.map(([a, b]) => v(4 + (a - 4) * f, b * f, -1 - 3 * (1 - f), [0, 0, -1], { ...lin2, col: f > 0.82 && f < 0.895 ? BLUE : LINEN })); const A = [0.97, 0.90, 0.892, 0.83, 0.818, 0.4].map(ring); if (detail) M.net([A[0], A[5]]); else M.net(A); const c0 = v(4, 0, -4, [0, 0, -1], { ...lin2, col: LINEN }); for (let i = 0; i + 1 < E.length; i++) M.t(A[5][i], A[5][i + 1], c0); }
    // two leather hinges
    if (detail < 2) for (const b of [-72, 72]) { const L = { rough: 0.6, wet: 0.3, gr: 0, st: 0.5, part: 2, col: LEATHER }, S = [[-24, 6], [-6, open ? 8 : 10], [10, 16], [34, 17]].map(([a, c]) => [-9, 9].map(s => (a < 0 ? M.v([(open ? 1 : -1) * (LID.x0 + a) * 1, b + s, LID.up + c - 5], [0, 0, 1], L) : v(a, b + s, c, a > 10 ? [0, 0, 1] : [-0.7, 0, 0.7], L)))); if (!open) M.net(S); else M.net(S.slice(2)); }
  };
  lid(false, ([a, b, c]) => [-(LID.x0 - 2 + a), b, LID.up - 6 + c], ([a, b, c]) => [-a, b, c]);
  { const t = 93 * D2R, C = Math.cos(t), S = Math.sin(t); lid(true, ([a, b, c]) => [LID.x0 + 2 + a * C - c * S, b, LID.up - 9 + a * S + c * C], ([a, b, c]) => [a * C - c * S, b, a * S + c * C]); }
  // ---- the cloth: over the open half, down inside, over the end's rim and down with a corner
  {
    const na = [24, 12, 6][detail], c0 = [27, 0], O = { rough: 0.9, wet: 0, gr: 1, st: 0.6, part: 1 }, D = detail === 0 ? [0, 0.5, 0.86, 1, 1.12, 1.24, 1.36, 1.6, 1.76, 1.79, 1.89, 1.92, 2] : detail === 1 ? [0, 0.7, 1.12, 1.3, 1.7, 2] : [0.4, 1.12, 2], A = Array.from({ length: na + 1 }, (_, i) => -0.2265 + 0.453 * i / na);
    const at = (u, d) => {
      const h = hangs(u), w = ((u + 0.5) % 1 + 1) % 1 - 0.5, corner = 1 - Math.abs(w - 0.012) / 0.19, len2 = 44 + 92 * clamp(corner) + 8 * n3(u * 9, 3, 3), fold = 0.75 * Math.sin(u * TAU * 10.5 + 1.1 * Math.sin(u * 29)) + 0.45 * n3(u * 22, 2, 1), rim = wall(u, Z, 0), low = 112 + 9 * n3(u * 9, 1, 5);
      if (d <= 0.86) { const f = d / 0.86, foot = wall(u, low, -26), p = mix3([c0[0], c0[1], low + 10], foot.p, f); return [Math.max(p[0], 27), p[1], low + bell((f - 0.55) / 0.3) * (7 + 15 * n3(p[0] / 38, p[1] / 38, 4)) + 6 * f * f]; }
      if (d <= 1.24) { const a = (d - 0.86) / 0.38, q = [[-26, low + 8], [-16 + 1.5 * fold, mix(low, Z, 0.55)], [-13, Z + 6], [0, Z + 16.5]], k = Math.min(2, Math.floor(a * 3)), f = a * 3 - k, e = mix3([...q[k], 0], [...q[k + 1], 0], f), w2 = wall(u, clamp(e[1], 0, Z), e[0]); return [Math.max(w2.p[0], 27), w2.p[1], e[1] + 2.5 * (1 - h) * (d > 1.1 ? 1 : 0)]; }
      if (d <= 1.36) { const w2 = wall(u, Z, 17.5 * h); return [Math.max(w2.p[0], 27), w2.p[1], Z + mix(19, 4, h)]; }
      const f = (d - 1.36) / 0.64, z = Z + 4 - h * len2 * f, w2 = wall(u, clamp(z, 0, Z), mix(0, 17.5 - 2 * f + (14 * fold + 11) * smooth(0, 0.8, f), h)); return [Math.max(w2.p[0], 27), w2.p[1], z + (1 - h) * 15];
    };
    const e = 0.004, rows = D.map((d, j) => A.map((u, i) => { const p = at(u, d), du = sub(at(u + e, d), at(u - e, d)), dd = sub(at(u, Math.min(2, d + 0.05)), at(u, Math.max(0.02, d - 0.05))); const N = j ? norm(cross(dd, du)) : [0, 0, 1]; return M.v(p, N, { ...O, col: d > 1.77 && d < 1.9 && hangs(u) > 0.3 ? BLUE : LINEN }); }));
    M.net(rows);
    { const inn = D.map((d, j) => j).filter(j => D[j] <= 1.24), end = [...inn.map(j => rows[j][0]).reverse(), ...inn.slice(1).map(j => rows[j][na])], P = v => M.p.slice(3 * v, 3 * v + 3); M.net([0, 1].map(k => end.map(q => { const p = P(q); return M.v([k ? 24 : p[0], p[1], k ? Math.max(p[2], Z + 9) : p[2]], [1, 0, 0.1], { ...O, col: mul(LINEN, 0.95) }); }))); }   // (it goes up behind the hinge too)
    // (its hem has a thickness: a strip turned in behind it)
    if (detail === 0) M.net([rows[rows.length - 1], A.map(u => { const p = at(u, 2), n = rect(u).n; return M.v(add(p, mul(n, -3.4)), add(mul(n, -0.2), [0, 0, -1]), { ...O, col: mul(LINEN, 0.8) }); })]);
  }
  return M.mesh();
}
