// The liver's lobules as one plan for tissue.mjs and cells.mjs (S6): where each lobule stands, its outline as eight points,
// and the channels and cells inside it. Everything here is in thousandths of a millimetre from the focus, [x, z].
//   Our own lobule has PL's channels to the digit, and its cells, shifted a little but for the one we enter. Every other one wears
//   the pattern of one of two lobules (SRC), drawn into a round picture and laid into its outline turned by any angle: a point inside
//   a lobule lies in some direction from its middle, a share t of the way from the vein's wall (0) to the border (1). Near the vein the
//   rings of equal t are round and only towards the border they take its corners on (warp): so no line breaks along a spoke. The same
//   sum stands in sets/lobule.js. (a, v) is the outline's own way of saying a place: a round it (0 to 8, along its eight points), v 0 to 1.
// Lattice beyond PL's 13 mm: the liver's picture has the same one (models/organs.mjs, comb), so the pattern under the capsule and
// the cut face agree. Illustrative: every place (notes/S6.md).
import { PL } from '../sets/places.js';
import { FOCUS_X, planOf, net, cellOf, rng, curve } from './lobules.mjs';
const { hypot, abs, min, max, floor, PI, sqrt, atan2, cos, sin } = Math;
export const V0 = 0.12, VEIN = 65, HALF = 5, SRC = [23, 29], SIDES = 8;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
const lens = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export const P0 = once(() => planOf(PL));   // (lobules.mjs's own frame, about our central vein)

// ---- the lobules: [x, z] of the middles, ours first; the corners with what stands there; the wide veins ----------------------
export const field = once(() => {
  const S = PL.lob.seeds.map(p => [p[0] * 1e6, p[1] * 1e6]), n0 = S.length;
  { const r = rng(77), g = () => sqrt(-2 * Math.log(1 - r())) * cos(2 * PI * r()), h = sqrt(3) / 2, G = S.slice();
    for (let j = -36; j <= 36; j++) for (let i = -36; i <= 36; i++) { const x = i + (j & 1) / 2, y = j * h, d = hypot(x, y); if (d < 13 || max(abs(x), abs(y)) > 30) continue; const p = [1000 * (x + 0.28 * g()), 1000 * (y + 0.28 * g())]; if (!G.some(q => lens(p, q) < 520)) { G.push(p); S.push(p); } } }
  // (no two of a size: here and there a small one where three meet, as in any section that cuts some lobules near their end; and some of the others drawn towards a
  // neighbour, so that one grows and one shrinks. Not beside our own, whose neighbours are PL's)
  { const h = (i, k) => { const s = sin(i * 91.7 + k * 47.3) * 43758.5453; return s - floor(s); }, own = S.slice(), more = [];
    own.forEach((p, i) => { if (hypot(...p) < 1900) return; const a = 2 * PI * h(i, 1), d = 230 * h(i, 2) ** 2; p[0] += d * cos(a); p[1] += d * sin(a); });
    own.forEach((p, i) => { if (h(i, 3) > 0.2 || hypot(...p) < 1500) return; const C = cellOf(own, i, 3600), c = C[floor(h(i, 4) * C.length)]; if (hypot(c[0], c[1]) < 1300 || more.some(q => lens(q, c) < 1300) || own.some(q => lens(q, c) < 430)) return; more.push([c[0] + 40 * (h(i, 5) - 0.5), c[1] + 40 * (h(i, 6) - 0.5)]); });
    S.push(...more);
    // (none with more than eight corners: a ninth had to be dropped, and where two lobules dropped the same one differently there was a gap between them. A small one beside it goes, or its middle is
    // nudged, until there are none)
    for (let n = 0, bad = null; n < 30; n++) { const now = []; for (let i = 0; i < S.length; i++) if ((!bad || bad.some(b => lens(b, S[i]) < 2600)) && hypot(...S[i]) > 1900 && hypot(...S[i]) < 28700 && cellOf(S, i, 3600).length > SIDES) now.push(S[i]); if (!now.length) break; bad = now;
      now.forEach((p, k) => { const e = S.findIndex((q, i) => i >= own.length && q !== p && lens(p, q) < 1300); if (e >= 0) { S.splice(e, 1); return; } const a = 2 * PI * h(k, 7 + n), x = p[0] + 110 * cos(a), z = p[1] + 110 * sin(a); if (hypot(x, z) > 1950) { p[0] = x; p[1] = z; } }); } }
  const corners = [], key = new Map(), known = PL.lob.corners.map((c, i) => ({ at: [c[0] * 1e6, c[1] * 1e6], v: PL.lob.vessels[i] })), K = new Map(), kk = (x, z) => floor(x / 300) * 1e4 + floor(z / 300), r = rng(5);
  known.forEach(k => { const q = kk(...k.at); (K.get(q) || K.set(q, []).get(q)).push(k); });
  const cornerAt = p => { const id = Math.round(p[0] / 2) * 1e6 + Math.round(p[1] / 2); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (key.has(id + a * 1e6 + b)) return key.get(id + a * 1e6 + b);
    let v = null; for (let a = -1; a < 2 && !v; a++) for (let b = -1; b < 2 && !v; b++) for (const k of K.get(kk(p[0] + 300 * a, p[1] + 300 * b)) || []) if (lens(k.at, p) < 30) v = k.v;
    const u = r(), w = r(), t = r() * 2 * PI; if (!v) v = u < 0.27 ? { kind: 'bare', scale: 0, two: 0, turn: t } : { kind: u > 0.89 ? 'large' : 'plain', scale: u > 0.89 ? 1.3 : 0.7 + 0.45 * w, two: w < 0.33 ? 1 + (u > 0.5) : 0, turn: t };
    corners.push({ at: p, kind: v.kind, scale: v.scale, two: v.two, turn: v.turn, near: !!v.near }); key.set(id, corners.length - 1); return corners.length - 1; };
  const reach = 28700;
  const list = [], moved = new Map();   // (moved: a ninth corner goes onto the side that is left there, for its other two lobules too)
  for (let i = 0; i < S.length; i++) if (hypot(...S[i]) < reach) list.push(i);
  const lob = list.map(i => {
    const m = S[i], q = cellOf(S, i, 3600).map(p => ({ p: [p[0], p[1]], c: cornerAt([p[0], p[1]]) }));
    // (a corner too many: the one that takes the least away, one without an island first; else its island goes, so that none is left half covered)
    while (q.length > SIDES) { const n = q.length, by = q.map((v, k) => { const a = q[(k + n - 1) % n].p, c = q[(k + 1) % n].p, o = corners[v.c]; return { k, w: abs((v.p[0] - a[0]) * (c[1] - a[1]) - (v.p[1] - a[1]) * (c[0] - a[0])) * (o.near ? 1e6 : o.scale ? 40 : 1) }; }).sort((a, b) => a.w - b.w)[0], k = by.k; Object.assign(corners[q[k].c], { kind: 'bare', scale: 0, two: 0 }); moved.set(q[k].c, [q[(k + n - 1) % n].c, q[(k + 1) % n].c]); q.splice(k, 1); }
    while (q.length < SIDES) { let b = 0, l = 0; q.forEach((p, k) => { const d = lens(p.p, q[(k + 1) % q.length].p); if (d > l) { l = d; b = k; } }); const a = q[b].p, c = q[(b + 1) % q.length].p; q.splice(b + 1, 0, { p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], c: -1 }); }
    { const a = q.reduce((s, v, k) => { const w = q[(k + 1) % SIDES]; return s + v.p[0] * w.p[1] - w.p[0] * v.p[1]; }, 0); if (a < 0) q.reverse(); }
    const h = rng(i * 7919 + 3), own = i === 0;
    return { i, m, out: q.map(v => v.p.slice()), at: q.map(v => v.c), pale: null, vein: own ? 1 : (0.62 + 0.5 * h()) * smooth(-60, 470, wideOf(q.map(v => v.p))), turn: own ? 0 : h(), flip: own ? 1 : h() < 0.5 ? -1 : 1, tone: h(), drop: own ? 0 : h(), kind: own ? -1 : floor(2 * h()) };
  });
  // (the ends of such a side may be moved too: a few rounds, until all lie on their sides; then the points in the middle of a side whose ends have moved)
  { const at = new Map(), pos = c => at.get(c) || corners[c].at; for (let n = 0; n < 12; n++) for (const [c, [i, j]] of moved) { const a = pos(i), b = pos(j), o = corners[c].at, u = [b[0] - a[0], b[1] - a[1]], t = clamp(((o[0] - a[0]) * u[0] + (o[1] - a[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1])); at.set(c, [a[0] + u[0] * t, a[1] + u[1] * t]); }
    for (const L of lob) { const old = L.out.map(p => p.slice()); L.at.forEach((c, k) => { if (at.has(c)) L.out[k] = at.get(c).slice(); }); L.at.forEach((c, k) => { if (c >= 0) return; let i = k, j = k; while (L.at[i] < 0) i = (i + SIDES - 1) % SIDES; while (L.at[j] < 0) j = (j + 1) % SIDES; if (!at.has(L.at[i]) && !at.has(L.at[j])) return; const t = lens(old[i], old[k]) / lens(old[i], old[j]); L.out[k] = [0, 1].map(e => L.out[i][e] + (L.out[j][e] - L.out[i][e]) * t); }); } }
  for (const L of lob) L.pale = L.at.map(c => (c >= 0 && corners[c].scale ? clamp(corners[c].scale / 1.3, 0, 1) : 0));
  // (and a vein never wider than its lobule has room for)
  for (const L of lob) { L.wide = wideOf(L.out); if (L.i) { let r = 1e9; L.out.forEach((a, k) => { const b = L.out[(k + 1) % SIDES], ux = b[0] - a[0], uz = b[1] - a[1], l = hypot(ux, uz); if (l > 1) r = min(r, abs((a[0] - L.m[0]) * uz - (a[1] - L.m[1]) * ux) / l); }); L.vein = min(L.vein, 0.42 * r / VEIN); } }
  return { S, lob, corners };
});

// how wide a lobule is in the mean: the radius of the circle of its size
export const wideOf = P => sqrt(abs(P.reduce((s, a, k) => { const b = P[(k + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2 / PI);
// how far a lobule's border is from its middle in the direction [x, z] (its length 1)
export function edgeAt(L, x, z) { let r = 1e9; for (let k = 0, n = L.out.length; k < n; k++) { const a = L.out[k], b = L.out[(k + 1) % n], ax = a[0] - L.m[0], az = a[1] - L.m[1], ux = b[0] - a[0], uz = b[1] - a[1], d = x * uz - z * ux; if (abs(d) < 1e-9) continue; const f = (z * ax - x * az) / d, q = (ax * uz - az * ux) / d; if (f >= -1e-9 && f <= 1 + 1e-9 && q > 0) r = min(r, q); } return r; }
// how far from the middle, a share t of the way from the vein's wall w to the border, R off in this direction
export const warp = (w, wide, R, t) => { const s = t * t * (3 - 2 * t), m = min(wide, 1.7 * R); return w + (m + (R - m) * s - w) * t; };
// ---- (a, v) and back ---------------------------------------------------------------------------------------------------
export function place(L, a, v) {
  a = ((a % SIDES) + SIDES) % SIDES; const k = floor(a), f = a - k, p = L.out[k], q = L.out[(k + 1) % SIDES], x = p[0] + (q[0] - p[0]) * f - L.m[0], z = p[1] + (q[1] - p[1]) * f - L.m[1], R = hypot(x, z), w = VEIN * L.vein, r = v < V0 ? w * v / V0 : w + (R - w) * (v - V0) / (1 - V0);
  return [L.m[0] + x / R * r, L.m[1] + z / R * r];
}
export function where(L, p) {
  const x = p[0] - L.m[0], z = p[1] - L.m[1], r = hypot(x, z), w = VEIN * L.vein; if (r < 1e-9) return [0, 0];
  for (let k = 0; k < SIDES; k++) {
    const a = L.out[k], b = L.out[(k + 1) % SIDES], ax = a[0] - L.m[0], az = a[1] - L.m[1], bx = b[0] - L.m[0], bz = b[1] - L.m[1], c1 = ax * z - az * x, c2 = x * bz - z * bx; if (c1 < -1e-9 || c2 < -1e-9) continue;
    const f = c1 / ((c1 + c2) || 1), R = hypot(ax + (bx - ax) * f, az + (bz - az) * f); return [k + f, r < w ? V0 * r / w : V0 + (1 - V0) * (r - w) / (R - w)];
  }
  return [0, 2];
}
// ---- what lies inside: lines [{ order, pts: [[x, z, half, flow]] }], cells [[x, z]] ---------------------------------------------------
const wide = (f, k, order) => HALF * (0.86 + 0.3 * sin(f / 23 + k * 2.4) * sin(f / 61 + k) + (order === 0 ? 0.16 : 0)) * (1 + 0.25 * smooth(90, 0, f));   // (a channel's width goes from 7 to 15 along its way)
// the cells' middles moved by up to 5 um, each its own way, so that no two are cut alike and no row is ruled; the first (ours) stays
const loose = cells => { const out = cells.map(c => c.slice()); cells.forEach((c, k) => { if (!k && hypot(...c) < 20) return; const h = q => { const s = sin(k * 91.7 + q * 47.3 + c[0] * 0.013) * 43758.5453; return s - floor(s); }; for (let t = 0; t < 4; t++) { const a = 6.2832 * h(t), r = 5.4 * sqrt(h(t + 9)), p = [c[0] + r * cos(a), c[1] + r * sin(a)]; if (!out.some((o, j) => j !== k && lens(o, p) < 18.5)) { out[k] = p; break; } } }); return out; };
// (a cross link drawn on to the middle of the channel nearest to each of its ends: none stops short in a cell)
const tied = (links, lines) => links.map(l => { const end = p => { let b = null, m = 1e9; for (const q of lines) for (let k = 0; k + 1 < q.pts.length; k++) { const a = q.pts[k], c = q.pts[k + 1]; if (abs(a[0] - p[0]) > 60 || abs(a[1] - p[1]) > 60) continue; const x = c[0] - a[0], z = c[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z || 1)), e = [a[0] + x * t, a[1] + z * t], d = lens(e, p); if (d < m) { m = d; b = e; } } return b && m > 0.5 && m < 40 ? [...b, p[2], p[3]] : null; }; const A = end(l.pts[0]), B = end(l.pts[l.pts.length - 1]); return { ...l, pts: [...(A ? [A] : []), ...l.pts, ...(B ? [B] : [])] }; });
export const ownNet = once(() => {
  const cx = p => [p[0] * 1e6, p[1] * 1e6], calm = (x, z) => smooth(62, 130, hypot(x, z));
  const lines = PL.lob.channels.map((l, k) => ({ order: l.order, into: l.into, pts: l.pts.map(p => { const q = cx(p), f = p[2] * 1e6, c = calm(...q); return [q[0], q[1], HALF + (wide(f, k, l.order) - HALF) * c, f]; }) }));
  const links = PL.lob.links.map(l => { const a = cx(l.a), b = cx(l.b), s = l.half > 1e-3 ? l.half : l.half * 1e6; return { order: 2, link: true, pts: [[...a, s, l.flow[0] * 1e6], [...b, s, l.flow[1] * 1e6]] }; });
  return { own: true, lines, links: tied(links, lines), cells: loose(PL.lob.cells.map(cx)) };
});
const srcs = new Map();
export const srcNet = kind => {
  if (srcs.has(kind)) return srcs.get(kind); const i = SRC[kind];
  const n = net(P0(), i), cx = p => [p[0] - FOCUS_X, p[1]], seeds = PL.lob.seeds.map(p => [p[0] * 1e6, p[1] * 1e6]), out = cellOf(seeds, i, 3600).map(p => [p[0], p[1]]), own = { m: seeds[i], vein: 1, out, wide: wideOf(out) };   // (as PL has it: field() moves some)
  const lines = n.lines.map((l, k) => ({ order: l.order, into: l.into, pts: l.pts.map(p => [...cx(p), wide(p[2], k, l.order), p[2]]) })), links = n.links.map(l => ({ order: 2, link: true, pts: [[...cx(l.a), l.half, l.flow[0]], [...cx(l.b), l.half, l.flow[1]]] }));
  const r = { L: own, lines, links: tied(links, lines), cells: loose(n.cells.map(cx)) }; srcs.set(kind, r); return r;
};
// ---- distances -----------------------------------------------------------------------------------------------------------
// a net as a field: chan(p) -> how far to the nearest channel's edge (minus inside), flow along it, and the same for the trunks
// and branches alone; cell(p) -> how far to the border with the next cell, which cell, its middle
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const ROUND = 1.15;   // (how round a cell's corners are, um)
// the outline of our own cell (PL.lob.own: the cell's own set makes its wall there), and how far outside it a place lies (minus: inside)
export const OUT = PL.lob.own.map(p => [p[0] * 1e6, p[1] * 1e6]);
export function sdOwn(x, z) { let d = 1e9, s = 1; const n = OUT.length; for (let i = 0, j = n - 1; i < n; j = i++) { const a = OUT[i], b = OUT[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = min(1, max(0, (wx * ex + wz * ez) / (ex * ex + ez * ez))); d = min(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2); const c = z >= a[1], e = z < b[1], f = ex * wz > ez * wx; if ((c && e && f) || (!c && !e && !f)) s = -s; } return s * sqrt(d); }
// (how deep inside our own cell a place lies, its corners rounded off: its cushion has no creases)
const softOwn = (x, z) => { let s = 0; for (let i = 0, n = OUT.length; i < n; i++) { const a = OUT[i], b = OUT[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], l = hypot(ex, ez); if (l > 0.05) s += Math.exp(-max(0, abs((x - a[0]) * ez - (z - a[1]) * ex) / l) / 2.2) * min(1, l / 4); } return -2.2 * Math.log(s); };
export function measure(nets) {
  const G = new Map(), C = new Map(), B = 40, id = (x, z) => floor(x / B) * 8192 + floor(z / B), push = (M, k, v) => { const l = M.get(k); if (l) l.push(v); else M.set(k, [v]); }, cells = [], list = Array.isArray(nets) ? nets : [nets], own = !!list[0].own;
  for (const n of list) {
    for (const l of [...n.lines, ...n.links]) for (let k = 0; k + 1 < l.pts.length; k++) { const a = l.pts[k], b = l.pts[k + 1], s = { a, b, l, o: l.link ? 3 : l.order }, seen = new Set(); for (let q = 0; q <= 4; q++) { const x = a[0] + (b[0] - a[0]) * q / 4, z = a[1] + (b[1] - a[1]) * q / 4; seen.add(id(x, z)); } for (const q of seen) push(G, q, s); }
    for (const c of n.cells) { cells.push(c); push(C, id(...c), cells.length - 1); }
  }
  // (nothing in a tissue is ruled: borders and banks waver by a thousandth of a millimetre, not beside our own cell, whose outline is given)
  const wob = (x, z) => { const k = 0.9 * smooth(15, 34, hypot(x, z)); return [x + k * (sin(z / 4.3 + 2 * sin(x / 17.3)) * 0.3 + sin(z / 9.7 + x / 23 + 2 * sin(x / 31))), z + k * (sin(x / 4.7 + 2 * sin(z / 16.1)) * 0.3 + sin(x / 10.3 - z / 21 + 2 * sin(z / 37)))]; };
  const own1 = [], own2 = [], chan = (x, z) => {
    [x, z] = wob(x, z);
    let m = 60, f = 0, best = 1e9; own1.length = own2.length = 0; const i = floor(x / B), j = floor(z / B);
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const s of G.get((i + p) * 8192 + j + q) || []) {
      const ax = s.a[0], az = s.a[1], ux = s.b[0] - ax, uz = s.b[1] - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), e = hypot(x - ax - ux * t, z - az - uz * t) - (s.a[2] + (s.b[2] - s.a[2]) * t);
      if (e < best) { best = e; f = s.a[3] + (s.b[3] - s.a[3]) * t; } const j = own1.indexOf(s.l); if (j < 0) { own1.push(s.l); own2.push(e); } else if (e < own2[j]) own2[j] = e; if (s.o < 2) m = min(m, e + 7 * s.o);
    }
    let d = 60; for (const e of own2) d = smin(d, e, 2.5);   // (rounded where two channels meet, not where two pieces of one do: that made ropes of them)
    return { d: min(d, 60), m, f };
  };
  const near = (x, z) => { const i = floor(x / B), j = floor(z / B), N = []; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const k of C.get((i + p) * 8192 + j + q) || []) N.push(k); return N; };
  const cell = (x, z) => {
    const x0 = x, z0 = z; [x, z] = wob(x, z);
    let a = 1e9, w = -1; const N = near(x, z);
    for (const k of N) { const d = (cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2; if (d < a) { a = d; w = k; } }
    if (own) { const s = sdOwn(x0, z0); if (s < 0) return { e: -s, w: 0, o: -1, r: sqrt(a) }; if (w === 0) { a = 1e9; w = -1; for (const k of N) if (k) { const d = (cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2; if (d < a) { a = d; w = k; } } } }
    let e = 30, o = -1; if (w >= 0) for (const k of N) if (k !== w && !(own && !k)) { const l = lens(cells[k], cells[w]), g = ((cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2 - a) / (2 * l || 1); if (g < e) { e = g; o = k; } }
    if (own && w > 0) { const s = sdOwn(x0, z0); if (s < e) { e = s; o = 0; } }
    return { e, w, o, r: sqrt(a) };
  };
  // how deep inside cell w a place lies: 0 on its edge, its corners rounded, the channels' banks cut in; a gap of `gap` to the next cell
  const inside = (w, x0, z0, gap = 0.07) => {
    if (own && !w) return max(softOwn(x0, z0), min(-sdOwn(x0, z0), 0.8)); const [x, z] = wob(x0, z0), c = cells[w], a = (c[0] - x) ** 2 + (c[1] - z) ** 2, i = floor(c[0] / B), j = floor(c[1] / B); let s = Math.exp(-min(30, chan(x0, z0).d + 0.5) / ROUND);
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const k of C.get((i + p) * 8192 + j + q) || []) { if (k === w || (own && !k)) continue; const l = lens(cells[k], c); if (l > 62) continue; s += Math.exp(-(((cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2 - a) / (2 * l) - gap) / ROUND); }
    if (own) { const q = sdOwn(x0, z0); if (q < 12) s += Math.exp(-(q - 0.16) / 0.35); } return -ROUND * Math.log(s);
  };
  return { chan, cell, cells, inside };
}
// how deep under the cut face a cell's top lies `q` um inside its edge: a flat face, a sloping one round it, BEVEL wide, and a small round edge: a body packed among others, no cushion
export const SLANT = 0.17, BEVEL = 5.5, SHOULDER = 1.25, TOP = 0.5, DEEP = 8.6;
export const rise = q => { q = max(0, q); const k = q < SHOULDER ? 1 - sqrt(max(0, 1 - (1 - q / SHOULDER) ** 2)) : 0, b = BEVEL - q; return TOP + SLANT * 0.5 * (b + sqrt(b * b + 0.8)) + SHOULDER * k; };
// the corners with a group of vessels: [{ at, c (the corner's number), s (the size, 1: a tenth of a millimetre), turn, st (how far drawn out one way),
// kind (which of the four sets of vessels) }]. Such an island has three arms, along the borders that meet there
export const GROUPS = once(() => {
  const { corners, lob } = field(), ways = new Map(); for (const L of lob) L.at.forEach((c, k) => { if (c < 0 || !corners[c].scale) return; const l = ways.get(c) || []; ways.set(c, l); for (const o of [1, 7]) { const q = L.out[(k + o) % SIDES], p = L.out[k]; l.push(atan2(q[1] - p[1], q[0] - p[0])); } });
  return corners.map((c, i) => ({ ...c, c: i })).filter(c => c.scale && hypot(...c.at) < 7600 && ways.has(c.c)).map((c, k) => {
    const h = q => { const s = sin(k * 12.9 + q * 78.2) * 43758.5; return s - floor(s); }, w = ways.get(c.c), a = atan2(w.reduce((s, q) => s + sin(3 * q), 0), w.reduce((s, q) => s + cos(3 * q), 0)) / 3;
    return { at: c.at, c: c.c, s: c.near ? 0.8 : 0.52 + 0.4 * (c.scale - 0.7) / 0.45 * (0.6 + 0.4 * h(3)) + (c.kind === 'large' ? 0.3 : 0), turn: -a + 2.0944 * floor(3 * h(4)), st: 1 + 0.16 * (h(1) - 0.5) * 2, kind: c.near ? [0, 3, 2, 1][k % 4] : c.two ? 1 + ((c.two + k) % 3) : floor(4 * h(5)) };
  });
});
export const lobe = a => 0.86 + 0.22 * cos(3 * a) + 0.03 * sin(5 * a + 1);
export const inIsland = (x, z, grow = 1) => GROUPS().some(g => { const dx = (x - g.at[0]) / (100 * g.s), dz = (z - g.at[1]) / (100 * g.s), r = hypot(dx, dz); if (r > 1.6) return false; const c = cos(g.turn), s = sin(g.turn), u = (dx * c - dz * s) / g.st, v = (dx * s + dz * c) * g.st; return hypot(u, v) < grow * lobe(atan2(v, u)); });
// the cells of our own lobule that stand as solids (tissue-block.mjs): Map of the cell's number to how fine it is (0 beside the
// focus, 1, 2), whole cells alone, fewer and fewer on the way out, none at the border or on an island
export const RIM = 235;
export const solid = once(() => {
  const n = ownNet(), L = field().lob[0], out = new Map();
  n.cells.forEach((c, k) => { const s = sin(k * 37.7) * 43758.5453, h = s - floor(s), r = hypot(c[0], c[1] * (c[1] > 0 ? 0.85 : 1)); if (r > RIM - 45 * h || where(L, c)[1] > 0.955 || inIsland(...c, 1.22) || hypot(c[0] - L.m[0], c[1] - L.m[1]) < 84) return; out.set(k, r < 46 ? 0 : r < 112 ? 1 : 2); });
  return out;
});
