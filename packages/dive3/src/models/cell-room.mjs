// What stands in the hollow besides the round things (S7), in thousandths of a millimetre from the focus: the rough ER, every line of P.sheets() as a flat sac on edge, its rim
// round, its two sides going down between its neighbours'; the Golgi stacks, the same with swollen rims; the net of fine tubes of the smooth ER in what the sheets leave free, thickest round the
// sugar; and under it all the crowded cytosol. Each in two sizes (near: finest about the focus and along the seat's way down; far: all of it coarse). Nothing here is thinned out
// afterwards: every row stands where the eye needs it. The light a thing keeps is worked out from how deep it lies between its neighbours
import { TAU, D2R, add, sub, mul, mad, dot, len, norm, cross, mix, mix3, smooth, clamp, bell, lin, rng, noise3 } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';

const n1 = noise3(5), n2 = noise3(83), n3 = noise3(131), { hypot, cos, sin, max, min, abs, exp, sqrt, PI, atan2 } = Math;
// few hues, many values: a deep warm ground, cool grey-blue sheets over it, gold sugar; what lies by the nucleus takes on its violet
export const TONE = { er: lin('#62769a'), rim: lin('#a9b7d0'), low: lin('#39324e'), lilac: lin('#7d6cc4'), rimL: lin('#ab9be0'), tube: lin('#7f8caa'), golgi: lin('#b9809c'), golgi2: lin('#edc4cc'), ground: lin('#3a2636'), ground2: lin('#643c50'), sugar: lin('#6e4438') };
// a heap of points and triangles
export const heap = () => { const h = { pos: [], idx: [], col: [], part: [], wet: [], rough: [], uv: [], move: [], ao: [], sun: [], nrm: [], put(p, col, o = {}) { h.pos.push(p[0], p[1], p[2]); h.col.push(col); h.part.push(o.part || 0); h.wet.push(o.wet === undefined ? 0.25 : o.wet); h.rough.push(o.rough === undefined ? 0.62 : o.rough); h.uv.push(o.u || 0, o.v || 0); h.move.push(o.move || 0); h.ao.push(o.ao === undefined ? 1 : o.ao); h.sun.push(o.sun === undefined ? (o.ao === undefined ? 1 : o.ao) : o.sun); h.nrm.push(o.n || null); return h.part.length - 1; }, tri(a, b, c) { h.idx.push(a, b, c); }, quad(a, b, c, d) { h.idx.push(a, b, c, a, c, d); } }; return h; };
export function solid(F, h, grain = 6, strength = 0.4) {
  if (!h.idx.length) return null; const m = F.mesh(h.pos, h.idx); h.nrm.forEach((n, i) => { if (n) m.nrm.set(n, 3 * i); }); m.uv = Float32Array.from(h.uv);
  F.paint(m, (p, N, i) => ({ col: h.col[i], part: h.part[i], wet: h.wet[i], rough: h.rough[i], grain, strength, move: h.move[i] / 255 })); m.ao = Float32Array.from(h.ao); m.sun = Float32Array.from(h.sun); return m;
}
export const along = (L, s) => { const S = L.s; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const f = clamp((s - S[a]) / (S[b] - S[a] || 1)); return [mix(L.p[a][0], L.p[b][0], f), mix(L.p[a][1], L.p[b][1], f)]; };

// which way is down for a sheet: into the hollow's own slope, and by the nucleus along its skin
const foot = (p, N) => { const d = under(p, N), w = smooth(3.2, 1.8, P.inside(p[0], p[2])); return w ? norm([d[0] * (1 - w), d[1] * (1 - w) - w, d[2] * (1 - w)]) : d; };   // (by the cell's rim straight down: there it is lifted so steeply that a foot further out would stand far higher than its sheet's rim)
const under = (p, N) => { const e = norm(sub(p, P.NUC)), d = P.nucAway(p), t = norm(mad([0, -1, 0], e, e[1])), w = smooth(2.0, 0.7, d); return norm(add(mul(N, -(1 - w)), mul(t, w))); };
// a sheet's section: [across, of its half width; how far down, um; how light it is there (1: open)], by how near an eye comes
const SECT = [
  [[-1.02, .50, .10], [-1.0, .20, .34], [-1.0, .075, .74], [-.78, .018, .95], [-.36, .001, 1], [.36, .001, 1], [.78, .018, .95], [1.0, .075, .74], [1.0, .20, .34], [1.02, .50, .10]],
  [[-1.05, .46, .12], [-1.0, .12, .55], [-.62, .008, 1], [.62, .008, 1], [1.0, .12, .55], [1.05, .46, .12]],
  [[-1.1, .40, .16], [-.72, .03, .92], [.72, .03, .92], [1.1, .40, .16]],
  [[-1.15, .36, .20], [0, .0, 1], [1.15, .36, .20]],
];
const HALF = .037;   // (half its thickness: 74 nm; in a liver 60 to 90)
// where its rows stand: closer where it bends and where it lies near. q: how near an eye comes
function rows(L, far) {
  if (far || !L.still || L.p.some(p => hypot(...p) > 5.2)) return bends(L, far); const out = [0], F0 = 0.02, way = s => { const a = along(L, max(0, s - 0.05)), b = along(L, min(L.long, s + 0.05)); return atan2(b[1] - a[1], b[0] - a[0]); }; let last = 0, w0 = way(0), t = 0;
  for (let s = F0; s < L.long; s += F0) { const w = way(s), q = P.nearness(...along(L, s)), [most, bend] = far ? [1.1, .72] : [clamp(.085 * q, .10, .80), clamp(.09 + .042 * q, .12, .45)]; t += abs(atan2(sin(w - w0), cos(w - w0))); w0 = w; if ((t > bend && s - last > .25 * most) || s - last > most) { out.push(s); last = s; t = 0; } }
  if (L.long - last < .03 && out.length > 1) out.pop(); out.push(L.long); return out;
}
// (the long flowing lines, and all of the coarser size: as few rows as keep the line within `off` um of its true way, none further from the next than `most`, and more where a corner would still
// turn by more than `bend`; in the coarser size by how near the seat comes: about a pixel)
function bends(L, far) {
  const K = [.0003, .0100, .0028, .075], F0 = .02, n = max(2, Math.round(L.long / F0)), S = Array.from({ length: n + 1 }, (_, i) => L.long * i / n), Q = S.map(s => along(L, s)), near = Q.map(p => (far ? P.seatAway(...p) : P.nearness(...p))), on = new Uint8Array(n + 1), rule = q => (far ? [K[0] * q * q, clamp(.10 * q, .5, 2.4), clamp(K[1] * q * q, .30, 1.2)] : [clamp(K[2] * q, .003, .02), clamp(.10 * q, .10, .80), clamp(.16 + K[3] * q, .18, .70)]);
  const cut = (a, b) => { if (b - a < 2) return; const [p, q] = [Q[a], Q[b]], dx = q[0] - p[0], dy = q[1] - p[1], l = hypot(dx, dy); let m = 0, k = -1, close = 99; for (let i = a + 1; i < b; i++) { const d = l > 1e-4 ? abs(dx * (Q[i][1] - p[1]) - dy * (Q[i][0] - p[0])) / l : hypot(Q[i][0] - p[0], Q[i][1] - p[1]); if (d > m) { m = d; k = i; } close = min(close, near[i]); } const [off, most] = rule(close); if (m > off && k > 0) { /* where it is furthest off */ } else if (S[b] - S[a] > most) k = (a + b) >> 1; else return; on[k] = 1; cut(a, k); cut(k, b); };
  on[0] = on[n] = 1; if (L.ring) { const h = n >> 1; on[h] = 1; cut(0, h); cut(h, n); } else cut(0, n);
  for (let t = 0; t < 3; t++) { const I = []; on.forEach((v, i) => { if (v) I.push(i); }); for (let j = 1; j < I.length - 1; j++) { const [a, m, b] = [I[j - 1], I[j], I[j + 1]], u = atan2(Q[m][1] - Q[a][1], Q[m][0] - Q[a][0]), v = atan2(Q[b][1] - Q[m][1], Q[b][0] - Q[m][0]); if (abs(atan2(sin(v - u), cos(v - u))) > rule(near[m])[2]) { if (m - a > 2) on[(max(a, m - 12) + m) >> 1] = 1; if (b - m > 2) on[(min(b, m + 12) + m) >> 1] = 1; } } }
  return S.filter((_, i) => on[i]);
}
const ENDS = [.006, .022, .05, .09], tip = (e, w) => { const a = 1 - clamp(e / (1.3 * w)), b = 1 - clamp(e / .12); return [sqrt(max(.0004, 1 - a * a)), .10 * (1 - sqrt(max(0, 1 - b * b)))]; };   // (how a sheet ends: how thick it still is, how far its rim has come down)
// how rough it is there: ribosomes in crowds and rows, a bare stretch now and then
const rough = (x, z) => max(smooth(-1.05, -0.60, n1(x * 0.85, 4.4, z * 0.85) + 0.35 * n2(x * 2.6, 1, z * 2.6)), smooth(3.2, 2.2, hypot(x, z)));   // (none bare by the focus, where you see each one)
// the ribosomes that lie on the sheets nearest the focus, each a body of its own there, 28 nm wide as they are: rows along the rim and down both sides, every second row half a step on (last: which way its side of the sheet looks, 1 to 16 round the compass, 17 to 32 the lowest row, 0 up: sets/cell.js leaves out those that stand behind their own sheet; the rows under these, deep in the shade, are only painted)
const BEADS = 1.46;
// The places ribosomes have on a sheet, painted ones and bodies alike: rows .04 um apart, counted round the sheet's section from the middle of its rim (ROW: that row's place on it, as SECT counts, and which way it looks:
// [across, down, up]), every second row half a step on; in a row eight or so, then a gap, each row's gaps a little further on (RUN): so they lie in loose rows that wind down its sides. sets/cell.js paints the same
const ROW = [[0, 0, [0, 1]], [.69, .0144, [.75, .66]], [.89, .047, [.95, .31]], [1, .083, [1, 0]]], RUN = (m, n) => { const v = (m + (n >> 1)) * .0917 + n * .618; return v - Math.floor(v) < .74; }, START = L => (5.3 * L.id) % max(1, 60 - L.long);
export const ribosomes = F => { const b = []; sheets(F, false, undefined, { beads: b }); return b; };
export const MOST = 7.0;   // (how far from the focus the finer size reaches, um: sets/cell.js, SWEEP)
export function sheets(F, far, lines = P.sheets().lines, o = {}) {
  const h = heap(), SEAT = 8, off = P.sheets().off, part = o.part || 1; let nr = 0;
  for (const L of lines) {
    nr++; if (L.long < (far ? .22 : .06) || (!far && L.p.every(p => hypot(...p) > MOST))) continue; const id = L.id === undefined ? nr : L.id, tone = .90 + .20 * (.5 + .5 * n3(id * 3.7, 1.3, 2.2)), lift = o.lift ? 0 : .075 * n3(id * 1.9, 7.7, .4), open = L.open || [true, true]; let at0 = rows(L, far), row = null, before = null, was = null;
    { let q0 = 99; for (const p of L.p) q0 = min(q0, P.nearness(...p)); if (far) { q0 = 99; for (const p of L.p) q0 = min(q0, P.seatAway(...p)); } const E = far ? (q0 < SEAT ? [.018, .07] : [.05]) : q0 > 5 ? ENDS.slice(2, 3) : q0 > 2.6 ? ENDS.slice(1, 3) : ENDS; if (open[0] && L.long > .3) at0 = [0, ...E, ...at0.filter(s => s > E[E.length - 1] + .02)]; if (open[1] && L.long > .3) at0 = [...at0.filter(s => s < L.long - E[E.length - 1] - .02), ...E.map(e => L.long - e).reverse(), L.long]; L.pro = far ? (q0 < SEAT ? 2 : 3) : q0 < 2.3 ? 0 : q0 < 5.2 ? 1 : 2; }
    const S = SECT[L.pro], met = s => { let m = min(open[0] ? 9 : s, open[1] ? 9 : L.long - s); for (const j of L.joints || []) m = min(m, abs(s - j)); return m; };   // (met: how far it is from where it joins others: there all of them stand equally high, and each reaches a little into the next)
    if (o.beads) { if (L.p.every(p => hypot(...p) > BEADS)) continue; const rows = new Map(); for (let n = 9; n < 16; n++) for (let m = Math.ceil(START(L) / .04 + .5 * (n % 2) - .5); ; m++) { const s = +((m + .5 - .5 * (n % 2)) * .04 - START(L)).toFixed(4); if (s > L.long - .02) break; if (s < .02 || !RUN(m, n)) continue; if (!rows.has(s)) rows.set(s, []); rows.get(s).push(n); } at0 = [...rows.keys()].sort((a, b) => a - b); at0.rows = rows; }
    for (const [i, s] of at0.entries()) {
      let [x, z] = along(L, s); if (!far && hypot(x, z) > MOST + .5) { row = was = before = null; continue; } const a = along(L, max(0, s - .04)), b = along(L, min(L.long, s + .04)), own = smooth(0, .25, met(s)); if ((s < 1e-6 && !open[0] || s > L.long - 1e-6 && !open[1]) && !L.ring) { const l = hypot(b[0] - a[0], b[1] - a[1]) || 1, k = (s > L.long / 2 ? 1 : -1) * HALF * .9 / l; x += (b[0] - a[0]) * k; z += (b[1] - a[1]) * k; } const y = P.top(x, z), N = P.lean(x, z), c = [x, y, z], D = foot(c, N), T0 = norm([b[0] - a[0], P.top(...b) - P.top(...a), b[1] - a[1]]), T = norm(mad(T0, D, -dot(T0, D))), G = cross(D, T);
      const e = min(open[0] ? s : 9, open[1] ? L.long - s : 9), [thick, drop] = tip(e, HALF), d = off(x, z), near = P.nucAway(c), lil = part === 1 ? smooth(2.4, .25, near) : 0;
      const tall = (o.tall || .02) + lift * own + .13 * n2(x * .55, 2.2, z * .55) + .05 * own * n1(x * 1.6, id, z * 1.6) + .07 * smooth(.30, .10, d) - drop - .10 * smooth(.35, .02, P.sheets().room(x, z)) * (part === 1 ? 1 : 0), top = mad(c, D, -tall), w = (o.half || HALF) * thick * (1 + .14 * own * n3(x * 2.6, id, z * 2.6)) * (far ? 1.08 : 1) * (o.swell ? 1 + o.swell * bell((L.long - s < s ? L.long - s : s) / .10) : 1);
      const body = o.col ? o.col(L, s) : mul(mix3(TONE.er, TONE.lilac, lil), tone * (.92 + .16 * n1(x * .8, 3.1, z * .8))), rim = o.rim || mix3(TONE.rim, TONE.rimL, lil), low = mix3(mul(body, .40), TONE.low, .55), shut = part === 1 ? mix(.72, 1, smooth(.03, .16, d)) * mix(.62, 1, smooth(-.30, .02, y - P.carve(x, z))) : 1, ribo = part === 1 ? 255 * rough(x, z) * smooth(0, .1, e) : 0, u = (s + START({ id, long: L.long })) / 64;   // (where along its rows: never round the end of the count in the middle of a sheet)
      if (o.beads) {
        if (e > .025 && ribo > 90 && hypot(...c) < BEADS) for (const n of at0.rows.get(s)) { const j = abs(n - 12), side = Math.sign(n - 12), [k, deep, [a1, u1]] = ROW[j], p = mad(mad(top, G, side * k * w), D, deep), N = norm(sub(mul(G, side * a1), mul(D, u1))), at = mad(p, N, .0073); if (hypot(...at) < BEADS) o.beads.push([...at, .0145, side && j > 1 ? (j > 2 ? 17 : 1) + (Math.round(Math.atan2(N[2], N[0]) / TAU * 16) + 16) % 16 : 0]); }
        continue;
      }
      const now = [], ahead = before && sub(c, before); before = c;
      const r = S.map(([k, deep, light], j) => { let p = mad(mad(top, G, k * w), D, deep * (o.deep || 1) * (deep > .3 ? 1 + tall : 1)); if (was && dot(sub(p, was[j]), ahead) < 0) p = was[j]; now.push(p); const g = light * shut, tint = deep < .05 ? mix3(body, rim, (o.pale === undefined ? .62 : o.pale) * (far ? .8 : 1)) : deep < .15 ? mix3(body, rim, .12) : mix3(low, body, light); return h.put(p, tint, { u, v: clamp(.5 + Math.sign(k) * (min(1, abs(k)) * HALF + deep)), part, move: ribo, ao: .10 + .90 * g, sun: g * g, wet: .15, rough: .6 }); });
      if (row) for (let j = 0; j + 1 < r.length; j++) h.quad(row[j], row[j + 1], r[j + 1], r[j]); row = r; was = now;
    }
  }
  return solid(F, h, 6, o.strength === undefined ? .18 : o.strength);
}

// ---- the Golgi stacks: five or six bent sacs, one in the next, thin in the middle and swollen at their rims ----
export function golgi(F, far) {
  const L = [], h = []; P.GOLGI.forEach((G, g) => {
    const n = g ? 5 : 6, [cx, cz] = G.at, t = G.turn * D2R, S = G.size; for (let k = 0; k < n; k++) {
      const R0 = (1.55 - .105 * k) * S, wide = (.62 - .05 * abs(k - 2)) + .06 * n1(k * 3.3, g, 1), p = [], s = []; let d = 0; for (let i = 0; i <= 40; i++) { const a = t + (2 * i / 40 - 1) * wide, r = R0 + .025 * sin(7 * a + 2 * k) * S, q = [cx - (1.22 * S) * cos(t) + r * cos(a), cz - (1.22 * S) * sin(t) + r * sin(a)]; if (i) d += hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); p.push(q); s.push(d); } L.push({ p, s, long: d, open: [true, true], id: 900 + 10 * g + k, k: k / (n - 1) }); }
  });
  return sheets(F, far, L, { part: 5, tall: .20, half: .026, swell: 1.1, deep: 1.25, lift: 1, pale: .7, rim: TONE.golgi2, col: l => mix3(TONE.golgi, mix3(TONE.golgi, TONE.golgi2, .5), l.k), strength: .1 });
}
// where little bubbles bud from its rims: -> [[x, y, z, r]]
export function buds() { const R = rng(50), out = []; P.GOLGI.forEach((G, g) => { const t = G.turn * D2R, S = G.size, [cx, cz] = G.at; for (let i = 0; i < 46; i++) { const side = R() < .5 ? -1 : 1, a = t + side * (.60 + .34 * R() ** 1.5), r = (1.0 + .62 * R()) * S, x = cx - 1.22 * S * cos(t) + r * cos(a), z = cz - 1.22 * S * sin(t) + r * sin(a), q = .034 + .020 * R(); if (out.every(b => hypot(b[0] - x, b[2] - z) > b[3] + q + .012)) out.push([x, P.top(x, z) + .02 + .16 * R(), z, q]); } }); return out; }

// ---- smooth ER: what the sheets leave free is netted over with fine tubes, three meeting in a place, most of them round the sugar ----
export function net(F, far) {
  const h = heap();   // (in the coarse size a three-sided thread, a little stouter)
  const all = P.sheets().tubes, alone = L => L.ring && !all.some(M => M !== L && [M.p[0], M.p[M.p.length - 1]].some(e => L.p.some(q => hypot(q[0] - e[0], q[1] - e[1]) < .06)));   // (a mesh on its own, joined to nothing, looked like a small sign drawn on the ground)
  for (const L of all) if (!alone(L)) {
    let q0 = 99; for (const p of L.p) q0 = min(q0, P.nearness(...p)); if (!far && q0 > 7.2) continue; const step = far ? .42 : q0 < 3 ? .065 : q0 < 5 ? .13 : .22, n = max(1, Math.round(L.long / step)), k = q0 < 2.4 ? 5 : 3; let row = null;
    for (let i = 0; i <= n; i++) {
      const s = L.long * i / n, [x, z] = along(L, s), c = along(L, max(0, s - .03)), d = along(L, min(L.long, s + .03)), l = hypot(d[0] - c[0], d[1] - c[1]) || 1, X = [-(d[1] - c[1]) / l, 0, (d[0] - c[0]) / l], y = P.top(x, z) - .10 + .13 * n2(x * 1.9, 5, z * 1.9), e = min(L.open[0] ? s : 9, L.open[1] ? L.long - s : 9), r = (far ? .036 : .029) * (1 + .18 * n1(x * 6, 2, z * 6) + .5 * exp(-min(s, L.long - s) / .035) * (e > 8 ? 1 : 0)) * sqrt(clamp(e / .03, .02, 1));
      const now = Array.from({ length: k }, (_, j) => { const v = PI * (j / (k - 1) - .5) * 1.2, N = [X[0] * sin(v), cos(v), X[2] * sin(v)], up = smooth(-.3, .9, N[1]); return h.put([x + N[0] * r, y + N[1] * r, z + N[2] * r], mix3(mul(TONE.tube, .7), TONE.tube, up), { part: 4, n: N, ao: .30 + .70 * up, wet: .15, rough: .6 }); }); if (row) for (let j = 0; j + 1 < k; j++) h.quad(row[j], row[j + 1], now[j + 1], now[j]); row = now;
    }
  }
  return solid(F, h, 6, .1);
}

// ---- the cytosol under it all: no floor, a crowd (its grain is the shader's), dark where it lies deep between, warm and lighter where nothing stands on it ----
export function ground(F, far) {
  const h = heap(), E = P.sheets(), cell = far ? 1.0 : .62, dz = cell * .866, X0 = P.AT[0] - P.BOX[0] - 1, Z0 = P.AT[2] - P.BOX[2] - 1, J = Math.ceil((2 * P.BOX[2] + 2) / dz), I = Math.ceil((2 * P.BOX[0] + 2) / cell), at = new Map();
  const place = (i, j) => { const x = X0 + (i + j / 2) * cell, z = Z0 + j * dz; return [x + .3 * cell * n1(x * 1.15, 3.3, z * 1.15), z + .3 * cell * n1(x * 1.15, 8.8, z * 1.15)]; };
  const v = (i, j) => {
    const k = j * 4096 + i + 512; let q = at.get(k); if (q !== undefined) return q; let [x, z] = place(i, j); for (let t = 0; t < 4; t++) { const d = P.inside(x, z); if (d > .02) break; const e = .2, gx = P.inside(x + e, z) - P.inside(x - e, z), gz = P.inside(x, z + e) - P.inside(x, z - e), l = hypot(gx, gz) || 1; x += gx / l * (.05 - d); z += gz / l * (.05 - d); }
    const w = 1 - E.room(x, z), sug = P.SUGAR.reduce((m, s) => max(m, smooth(1.1, .75, hypot(x - s.at[0], z - s.at[1]) / s.r)), 0), l = .5 + .5 * n2(x * .9, 2, z * .9); let g = [x, P.top(x, z) - .43 + .20 * w + .07 * (l - .5) - .75 * smooth(1.25, .35, P.inside(x, z)), z]; const e = sub(g, P.NUC), m = len(e); if (m < P.NR + .004) g = mad(P.NUC, e, (P.NR + .004) / m);
    const open = mix(.30, .92, w); at.set(k, q = h.put(g, mix3(mix3(TONE.ground, TONE.ground2, .25 + .6 * l * w), TONE.sugar, .55 * max(sug, .8 * smooth(.3, .9, w))), { part: 2, wet: 0, rough: .9, ao: open, sun: open })); return q;
  };
  const ok = (i, j) => { const [x, z] = place(i, j); if (!far && hypot(x, z) > MOST + .6) return false; return P.inside(x, z) > -.45 * cell && len(sub([x, P.top(x, z) - .35, z], P.NUC)) > P.NR - .1; };
  for (let j = 0; j < J; j++) for (let i = -Math.ceil(j / 2) - 1; i < I - j / 2 + 1; i++) for (const t of [[[i, j], [i, j + 1], [i + 1, j]], [[i + 1, j], [i, j + 1], [i + 1, j + 1]]]) if (t.some(p => ok(...p))) h.tri(...t.map(p => v(...p)));
  return solid(F, h, 7, 1);
}
