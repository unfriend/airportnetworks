// The liver's lobules as one plan for tissue.mjs and cells.mjs (S6): where each lobule stands, its outline as eight points,
// and the channels and cells inside it. Everything here is in thousandths of a millimetre from the focus, [x, z].
//   Our own lobule has PL's channels and cells to the digit. Every other one wears the pattern of one lobule (SRC), carried over
//   from outline to outline: a point inside a lobule is (a, v), a the way round (0 to 8, along the outline's eight points), v from
//   the middle of the central vein (0) over its wall (V0) to the border (1). The same sum stands in sets/lobule.js.
// Lattice beyond PL's 13 mm: the liver's picture has the same one (models/organs.mjs, comb), so the pattern under the capsule and
// the cut face agree. Illustrative: every place (notes/S6.md).
import { PL } from '../sets/places.js';
import { FOCUS_X, planOf, net, cellOf, rng } from './lobules.mjs';
const { hypot, abs, min, max, floor, PI, sqrt, atan2, cos, sin } = Math;
export const V0 = 0.12, VEIN = 65, HALF = 5, SRC = 24, SIDES = 8;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, once = f => { let v; return () => (v === undefined ? (v = f()) : v); };
const lens = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
export const P0 = once(() => planOf(PL));   // (lobules.mjs's own frame, about our central vein)

// ---- the lobules: [x, z] of the middles, ours first; the corners with what stands there; the wide veins ----------------------
export const field = once(() => {
  const S = PL.lob.seeds.map(p => [p[0] * 1e6, p[1] * 1e6]), n0 = S.length;
  { const r = rng(77), g = () => sqrt(-2 * Math.log(1 - r())) * cos(2 * PI * r()), h = sqrt(3) / 2, G = S.slice();
    for (let j = -36; j <= 36; j++) for (let i = -36; i <= 36; i++) { const x = i + (j & 1) / 2, y = j * h, d = hypot(x, y); if (d < 13 || max(abs(x), abs(y)) > 30) continue; const p = [1000 * (x + 0.28 * g()), 1000 * (y + 0.28 * g())]; if (!G.some(q => lens(p, q) < 520)) { G.push(p); S.push(p); } } }
  const corners = [], key = new Map(), known = PL.lob.corners.map((c, i) => ({ at: [c[0] * 1e6, c[1] * 1e6], v: PL.lob.vessels[i] })), K = new Map(), kk = (x, z) => floor(x / 300) * 1e4 + floor(z / 300), r = rng(5);
  known.forEach(k => { const q = kk(...k.at); (K.get(q) || K.set(q, []).get(q)).push(k); });
  const cornerAt = p => { const id = Math.round(p[0] / 2) * 1e6 + Math.round(p[1] / 2); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (key.has(id + a * 1e6 + b)) return key.get(id + a * 1e6 + b);
    let v = null; for (let a = -1; a < 2 && !v; a++) for (let b = -1; b < 2 && !v; b++) for (const k of K.get(kk(p[0] + 300 * a, p[1] + 300 * b)) || []) if (lens(k.at, p) < 30) v = k.v;
    const u = r(), w = r(), t = r() * 2 * PI; if (!v) v = u < 0.27 ? { kind: 'bare', scale: 0, two: 0, turn: t } : { kind: u > 0.89 ? 'large' : 'plain', scale: u > 0.89 ? 1.3 : 0.7 + 0.45 * w, two: w < 0.33 ? 1 + (u > 0.5) : 0, turn: t };
    corners.push({ at: p, kind: v.kind, scale: v.scale, two: v.two, turn: v.turn, near: !!v.near }); key.set(id, corners.length - 1); return corners.length - 1; };
  const reach = 28700, veins = PL.lob.veins.map(v => v.path.map(q => [q[0] * 1e6, q[1] * 1e6, q[2] * 1e6]));
  // (beyond PL's a few more wide veins, straight-ish, between lobules)
  { const q = rng(41); for (let k = 0; k < 26; k++) { const a = q() * 2 * PI, d = 15500 + 11500 * sqrt(q()), c = [d * cos(a), d * sin(a)], t = q() * PI, l = 900 + 900 * q(), w = 190 + 170 * q(), b = 300 * (q() - 0.5); if (veins.some(v => lens(v[v.length >> 1], c) < 3800)) continue; veins.push(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1, e = b * (1 - u * u); return [c[0] + cos(t) * l * u - sin(t) * e, c[1] + sin(t) * l * u + cos(t) * e, w * (0.35 + 0.65 * sqrt(1 - u * u * 0.94))]; })); } }
  const list = [];
  for (let i = 0; i < S.length; i++) if (hypot(...S[i]) < reach) list.push(i);
  const lob = list.map(i => {
    const m = S[i], q = cellOf(S, i, 3600).map(p => ({ p: [p[0], p[1]], c: cornerAt([p[0], p[1]]) }));
    while (q.length > SIDES) { let b = 0, l = 1e9; q.forEach((p, k) => { const d = lens(p.p, q[(k + 1) % q.length].p); if (d < l) { l = d; b = k; } }); q.splice(b, 1); }
    while (q.length < SIDES) { let b = 0, l = 0; q.forEach((p, k) => { const d = lens(p.p, q[(k + 1) % q.length].p); if (d > l) { l = d; b = k; } }); const a = q[b].p, c = q[(b + 1) % q.length].p; q.splice(b + 1, 0, { p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], c: -1 }); }
    { const a = q.reduce((s, v, k) => { const w = q[(k + 1) % SIDES]; return s + v.p[0] * w.p[1] - w.p[0] * v.p[1]; }, 0); if (a < 0) q.reverse(); }
    const h = rng(i * 7919 + 3), own = i === 0;
    return { i, m, out: q.map(v => v.p.slice()), at: q.map(v => v.c), pale: q.map(v => (v.c >= 0 && corners[v.c].scale ? clamp(corners[v.c].scale / 1.3, 0, 1) : 0)), vein: own ? 1 : 0.62 + 0.5 * h(), turn: own ? 0 : h(), flip: own ? 1 : h() < 0.5 ? -1 : 1, tone: h(), drop: own ? 0 : h() };
  });
  // the wide veins push the outlines back: a gap for their beds
  for (const L of lob) if (L.i) L.out.forEach(p => { for (const v of veins) { if (lens(v[v.length >> 1], p) > 2600) continue; let d = 1e9, e = null; for (let k = 0; k + 1 < v.length; k++) { const a = v[k], b = v[k + 1], x = b[0] - a[0], z = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z)), c = [a[0] + x * t, a[1] + z * t], q = lens(p, c) - (a[2] + (b[2] - a[2]) * t); if (q < d) { d = q; e = c; } }
    if (d < 0) { const u = [L.m[0] - e[0], L.m[1] - e[1]], l = hypot(...u); p[0] += u[0] / l * -d; p[1] += u[1] / l * -d; } } });
  return { S, lob, corners, veins };
});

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
// the pattern's own (a, v) for a point of lobule L, and back
export const patternOf = (L, a) => ((L.flip * a + L.turn * SIDES) % SIDES + SIDES) % SIDES, patternBack = (L, u) => (((u - L.turn * SIDES) * L.flip) % SIDES + SIDES) % SIDES;

// ---- what lies inside: lines [{ order, pts: [[x, z, half, flow]] }], cells [[x, z]] ---------------------------------------------------
const wide = (f, k, order) => HALF * (0.86 + 0.3 * sin(f / 23 + k * 2.4) * sin(f / 61 + k) + (order === 0 ? 0.16 : 0)) * (1 + 0.25 * smooth(90, 0, f));   // (a channel's width goes from 7 to 15 along its way)
export const ownNet = once(() => {
  const cx = p => [p[0] * 1e6, p[1] * 1e6], calm = (x, z) => smooth(62, 130, hypot(x, z));
  const lines = PL.lob.channels.map((l, k) => ({ order: l.order, into: l.into, pts: l.pts.map(p => { const q = cx(p), f = p[2] * 1e6, c = calm(...q); return [q[0], q[1], HALF + (wide(f, k, l.order) - HALF) * c, f]; }) }));
  const links = PL.lob.links.map(l => { const a = cx(l.a), b = cx(l.b), s = l.half > 1e-3 ? l.half : l.half * 1e6; return { order: 2, link: true, pts: [[...a, s, l.flow[0] * 1e6], [...b, s, l.flow[1] * 1e6]] }; });
  return { lines, links, cells: PL.lob.cells.map(cx) };
});
export const srcNet = once(() => {
  const n = net(P0(), SRC), cx = p => [p[0] - FOCUS_X, p[1]], L = field().lob.find(q => q.i === SRC);
  const lines = n.lines.map((l, k) => ({ order: l.order, into: l.into, pts: l.pts.map(p => [...cx(p), wide(p[2], k, l.order), p[2]]) })), links = n.links.map(l => ({ order: 2, link: true, pts: [[...cx(l.a), l.half, l.flow[0]], [...cx(l.b), l.half, l.flow[1]]] }));
  return { L, lines, links, cells: n.cells.map(cx) };
});
// the pattern carried over to another lobule: its net in that one's own places
const carried = new Map();
export function netOf(L) {
  if (!L.i) return ownNet(); if (carried.has(L.i)) return carried.get(L.i);
  const s = srcNet(), go = p => { const [a, v] = where(s.L, p); return place(L, patternBack(L, a), min(v, 1)); }, on = l => ({ ...l, pts: l.pts.map(p => [...go(p), p[2], p[3]]) }), r = { lines: s.lines.map(on), links: s.links.map(on), cells: s.cells.map(go) };
  carried.set(L.i, r); return r;
}

// ---- distances -----------------------------------------------------------------------------------------------------------
// a net as a field: chan(p) -> how far to the nearest channel's edge (minus inside), flow along it, and the same for the trunks
// and branches alone; cell(p) -> how far to the border with the next cell, which cell, its middle
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export function measure(nets) {
  const G = new Map(), C = new Map(), B = 40, id = (x, z) => floor(x / B) * 8192 + floor(z / B), push = (M, k, v) => { const l = M.get(k); if (l) l.push(v); else M.set(k, [v]); }, cells = [];
  for (const n of Array.isArray(nets) ? nets : [nets]) {
    for (const l of [...n.lines, ...n.links]) for (let k = 0; k + 1 < l.pts.length; k++) { const a = l.pts[k], b = l.pts[k + 1], s = { a, b, o: l.link ? 3 : l.order }, seen = new Set(); for (let q = 0; q <= 4; q++) { const x = a[0] + (b[0] - a[0]) * q / 4, z = a[1] + (b[1] - a[1]) * q / 4; seen.add(id(x, z)); } for (const q of seen) push(G, q, s); }
    for (const c of n.cells) { cells.push(c); push(C, id(...c), cells.length - 1); }
  }
  // (nothing in a tissue is ruled: borders and banks waver by a thousandth of a millimetre, not beside our own cell, whose outline is given)
  const wob = (x, z) => { const k = 0.9 * smooth(15, 34, hypot(x, z)); return [x + k * (sin(z / 4.3 + 2 * sin(x / 17.3)) * 0.4 + sin(z / 9.7 + x / 23 + 2 * sin(x / 31))), z + k * (sin(x / 4.7 + 2 * sin(z / 16.1)) * 0.4 + sin(x / 10.3 - z / 21 + 2 * sin(z / 37)))]; };
  const chan = (x, z) => {
    [x, z] = wob(x, z);
    let d = 60, m = 60, f = 0, best = 1e9; const i = floor(x / B), j = floor(z / B);
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const s of G.get((i + p) * 8192 + j + q) || []) {
      const ax = s.a[0], az = s.a[1], ux = s.b[0] - ax, uz = s.b[1] - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), e = hypot(x - ax - ux * t, z - az - uz * t) - (s.a[2] + (s.b[2] - s.a[2]) * t);
      if (e < best) { best = e; f = s.a[3] + (s.b[3] - s.a[3]) * t; } if (s.seen === x + z * 1e-3) continue; d = smin(d, e, 2.5); if (s.o < 2) m = min(m, e + 7 * s.o);
    }
    return { d: min(d, 60), m, f };
  };
  const cell = (x, z) => {
    [x, z] = wob(x, z);
    let a = 1e9, w = -1; const i = floor(x / B), j = floor(z / B), N = [];
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const k of C.get((i + p) * 8192 + j + q) || []) { const d = (cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2; N.push(k); if (d < a) { a = d; w = k; } }
    let e = 30, o = -1; if (w >= 0) for (const k of N) if (k !== w) { const l = lens(cells[k], cells[w]), g = ((cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2 - a) / (2 * l || 1); if (g < e) { e = g; o = k; } }
    return { e, w, o, r: sqrt(a) };
  };
  return { chan, cell, cells };
}
// the vein that runs along the border: half its width, thinner between the corners
export const borderHalf = a => 7.5 - 6 * abs(a - Math.round(a));
// the same over every lobule about the focus: what the pictures (tissue-map.mjs) give inside a lobule, with the way from the border
export function ground(reach = 900) {
  const Ls = field().lob.filter(L => hypot(...L.m) < reach + 700), M = new Map(), get = L => M.get(L.i) || (M.set(L.i, measure(netOf(L))), M.get(L.i)); let last = Ls[0];
  const home = (x, z) => { let w = where(last, [x, z]); if (w[1] <= 1) return [last, w]; for (const L of Ls) { if (hypot(L.m[0] - x, L.m[1] - z) > 1100) continue; w = where(L, [x, z]); if (w[1] <= 1.0001) { last = L; return [L, w]; } } return [Ls[0], where(Ls[0], [x, z])]; };
  const chan = (x, z) => { const [L, [a, v]] = home(x, z), c = get(L).chan(x, z), e = place(L, a, 1), rim = (1 - v) / (1 - V0) * (hypot(e[0] - L.m[0], e[1] - L.m[1]) - VEIN) - borderHalf(L.i ? patternOf(L, a) : a), h = max(3 - abs(c.d - rim), 0) / 3; return { d: min(c.d, rim) - h * h * 0.75, f: c.f }; };
  const cell = (x, z) => { const [L] = home(x, z), g = get(L).cell(x, z), k = Ls.indexOf(L) * 1000; return { e: g.e, r: g.r, w: g.w < 0 ? -1 : k + g.w, o: g.o < 0 ? -1 : k + g.o }; };
  return { chan, cell, at: w => get(Ls[floor(w / 1000)]).cells[w % 1000] };
}
// the corners with a group of vessels: [{ at, s (the size, 1: a tenth of a millimetre), turn, st (how far drawn out one way) }], and how far such an island reaches
export const GROUPS = once(() => { const { corners, veins } = field(); return corners.filter(c => c.scale && hypot(...c.at) < 7600 && !veins.some(v => v.some(q => hypot(q[0] - c.at[0], q[1] - c.at[1]) < q[2] + 130))).map(c => ({ at: c.at, s: 1.15 * c.scale, turn: c.turn, st: 1 + 0.2 * sin(c.at[0] * 0.7 + c.at[1]) })); });
export const lobe = a => 1.15 * (0.84 + 0.24 * cos(3 * a + 0.4) + 0.07 * sin(5 * a + 1));
export const inIsland = (x, z, grow = 1) => GROUPS().some(g => { const dx = (x - g.at[0]) / (100 * g.s), dz = (z - g.at[1]) / (100 * g.s), r = hypot(dx, dz); if (r > 1.5) return false; const c = cos(g.turn), s = sin(g.turn), u = (dx * c - dz * s) / g.st, v = (dx * s + dz * c) * g.st; return hypot(u, v) < grow * lobe(atan2(v, u)); });
