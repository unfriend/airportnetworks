// The liver's lobules as one plan for tissue.mjs and cells.mjs (S6): where each lobule stands, its outline as eight points,
// and the channels and cells inside it. Everything here is in thousandths of a millimetre from the focus, [x, z].
//   Our own lobule has PL's channels to the digit, and its cells, shifted a little but for the one we enter. Every other one wears
//   the pattern of one of three lobules (SRC), carried over from outline to outline: a point inside a lobule is (a, v), a the way
//   round (0 to 8, along the outline's eight points), v from the middle of the central vein (0) over its wall (V0) to the border
//   (1). The same sum stands in sets/lobule.js.
// Lattice beyond PL's 13 mm: the liver's picture has the same one (models/organs.mjs, comb), so the pattern under the capsule and
// the cut face agree. Illustrative: every place (notes/S6.md).
import { PL } from '../sets/places.js';
import { FOCUS_X, planOf, net, cellOf, rng, curve } from './lobules.mjs';
const { hypot, abs, min, max, floor, PI, sqrt, atan2, cos, sin } = Math;
export const V0 = 0.12, VEIN = 65, HALF = 5, SRC = [23, 29, 17], SIDES = 8;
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
  // (beyond PL's a few more wide veins, straight-ish, between lobules; those near enough to be seen as such are drawn out below)
  { const q = rng(41); for (let k = 0; k < 26; k++) { const a = q() * 2 * PI, d = 15500 + 11500 * sqrt(q()), c = [d * cos(a), d * sin(a)], t = q() * PI, l = 900 + 900 * q(), w = 190 + 170 * q(), b = 300 * (q() - 0.5); if (veins.some(v => lens(v[v.length >> 1], c) < 3800)) continue; veins.push(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1, e = b * (1 - u * u); return [c[0] + cos(t) * l * u - sin(t) * e, c[1] + sin(t) * l * u + cos(t) * e, w * (0.35 + 0.65 * sqrt(1 - u * u * 0.94))]; })); } }
  const list = [];
  for (let i = 0; i < S.length; i++) if (hypot(...S[i]) < reach) list.push(i);
  const lob = list.map(i => {
    const m = S[i], q = cellOf(S, i, 3600).map(p => ({ p: [p[0], p[1]], c: cornerAt([p[0], p[1]]) })), cut = [];   // (cut: what goes with a ninth corner, a sliver the floor fills)
    // (a corner too many: the one that takes the least away, one without an island first; else its island goes, so that none is left half covered)
    while (q.length > SIDES) { const n = q.length, by = q.map((v, k) => { const a = q[(k + n - 1) % n].p, c = q[(k + 1) % n].p, o = corners[v.c]; return { k, w: abs((v.p[0] - a[0]) * (c[1] - a[1]) - (v.p[1] - a[1]) * (c[0] - a[0])) * (o.near ? 1e6 : o.scale ? 40 : 1) }; }).sort((a, b) => a.w - b.w)[0], k = by.k; Object.assign(corners[q[k].c], { kind: 'bare', scale: 0, two: 0 }); cut.push([q[(k + n - 1) % n].p, q[k].p, q[(k + 1) % n].p].map(p => p.slice())); q.splice(k, 1); }
    while (q.length < SIDES) { let b = 0, l = 0; q.forEach((p, k) => { const d = lens(p.p, q[(k + 1) % q.length].p); if (d > l) { l = d; b = k; } }); const a = q[b].p, c = q[(b + 1) % q.length].p; q.splice(b + 1, 0, { p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], c: -1 }); }
    { const a = q.reduce((s, v, k) => { const w = q[(k + 1) % SIDES]; return s + v.p[0] * w.p[1] - w.p[0] * v.p[1]; }, 0); if (a < 0) q.reverse(); }
    const h = rng(i * 7919 + 3), own = i === 0;
    return { i, m, cut, out: q.map(v => v.p.slice()), at: q.map(v => v.c), pale: null, vein: own ? 1 : 0.62 + 0.5 * h(), turn: own ? 0 : h(), flip: own ? 1 : h() < 0.5 ? -1 : 1, tone: h(), drop: own ? 0 : h(), kind: own ? -1 : floor(3 * h()) };
  });
  for (const L of lob) L.pale = L.at.map(c => (c >= 0 && corners[c].scale ? clamp(corners[c].scale / 1.3, 0, 1) : 0));
  // the wide veins: each drawn out along the borders between the lobules, four corners on either way, so that it runs on
  // for some millimetres between them, never near our own lobule
  { const next = corners.map(() => []); for (const L of lob) { const C = L.at.filter(c => c >= 0); C.forEach((a, k) => { const b = C[(k + 1) % C.length]; if (!next[a].includes(b)) next[a].push(b); if (!next[b].includes(a)) next[b].push(a); }); }
    const q = rng(91), taken = new Set();
    veins.forEach((v, n) => {
      const m = v[v.length >> 1], w = m[2] * 0.72; if (hypot(...m) > 21000) return; let i = 0; corners.forEach((c, j) => { if (lens(c.at, m) < lens(corners[i].at, m)) i = j; });
      const e = [v[v.length - 1][0] - v[0][0], v[v.length - 1][1] - v[0][1]], el = hypot(...e), dir = [e[0] / el, e[1] / el], walk = s => { const W = []; let k = i, d = dir.map(x => x * s); for (let g = 0; g < 5; g++) { const o = next[k].filter(j => !W.includes(j) && j !== i && !taken.has(j) && hypot(...corners[j].at) > 1900).map(j => { const u = [corners[j].at[0] - corners[k].at[0], corners[j].at[1] - corners[k].at[1]], l = hypot(...u); return { j, u: u.map(x => x / l), q: (u[0] * d[0] + u[1] * d[1]) / l }; }).sort((a, b) => b.q - a.q)[0]; if (!o || o.q < 0.15) break; W.push(o.j); d = d.map((x, c) => 0.6 * x + 0.4 * o.u[c]); k = o.j; if (g > 2 && q() < 0.3) break; } return W; };
      const A = walk(-1), B = walk(1), W = [...A.reverse(), i, ...B]; if (W.length < 4) return; W.forEach(c => { taken.add(c); next[c].forEach(x => taken.add(x)); });
      // (rounded: a vein does not turn at every corner)
      let P = W.map(c => corners[c].at.slice()); P = P.map((p, k) => (k && k + 1 < P.length ? p.map((x, c) => 0.62 * x + 0.19 * (P[k - 1][c] + P[k + 1][c])) : p));
      let C = curve(P, 6); for (let g = 0; g < 5; g++) C = C.map((p, k) => (k && k + 1 < C.length ? p.map((x, c) => 0.5 * x + 0.25 * (C[k - 1][c] + C[k + 1][c])) : p)); const f = q() < 0.5; veins[n] = C.map((p, k) => { const u = k / (C.length - 1); return [p[0], p[1], w * (0.42 + 0.58 * smooth(0, 0.8, f ? u : 1 - u)) * (0.55 + 0.45 * sqrt(max(0, sin(PI * (0.04 + 0.92 * u)))))]; }); veins[n].long = true;
    }); for (let k = veins.length - 1; k >= 0; k--) if (!veins[k].long) veins.splice(k, 1); }
  // the wide veins push the outlines back: a gap for their beds, wider than the bed by its lip
  const off = (v, p) => { let d = 1e9, e = null; for (let k = 0; k + 1 < v.length; k++) { const a = v[k], b = v[k + 1], x = b[0] - a[0], z = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z)), c = [a[0] + x * t, a[1] + z * t], q = lens(p, c) - (a[2] + (b[2] - a[2]) * t) - 34; if (q < d) { d = q; e = c; } } return [d, e]; };
  for (const L of lob) if (L.i) for (const v of veins) {
    if (lens(v[v.length >> 1], L.m) > 4800) continue; L.first = L.first || L.out.map(p => p.slice());
    // (each side looked at along its way, its two ends moved until none of it lies over the bed)
    for (let g = 0; g < 14; g++) { let most = 0; const add = L.out.map(() => [0, 0, 0]);
      L.out.forEach((p, k) => { const q = L.out[(k + 1) % SIDES]; for (let s = 0; s < 5; s++) { const t = s / 5, x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [d, e] = off(v, x); if (d >= 0) continue; most = max(most, -d); const u = [L.m[0] - e[0], L.m[1] - e[1]], l = hypot(...u); for (const [i, w] of [[k, 1 - t], [(k + 1) % SIDES, t]]) if (w > 0.15 && -d > add[i][2]) add[i] = [u[0] / l * -d, u[1] / l * -d, -d]; } });
      if (most < 4) break; L.out.forEach((p, k) => { p[0] += 0.8 * add[k][0]; p[1] += 0.8 * add[k][1]; }); }
  }
  // (and back out again where there is room, one corner at a time, so that the gap beside a bed stays narrow)
  for (const L of lob) if (L.first) { const V = veins.filter(v => lens(v[v.length >> 1], L.m) < 4800); if (!V.length) continue; const first = L.first, free = (a, b) => { for (let s = 0; s <= 8; s++) { const x = [a[0] + (b[0] - a[0]) * s / 8, a[1] + (b[1] - a[1]) * s / 8]; if (V.some(v => off(v, x)[0] < -3)) return false; } return true; };
    for (let g = 0; g < 3; g++) L.out.forEach((p, k) => { const o = first[k], a = L.out[(k + 7) % SIDES], b = L.out[(k + 1) % SIDES]; if (lens(o, p) < 2) return; for (const f of [1, 0.7, 0.45, 0.25, 0.12]) { const q = [p[0] + (o[0] - p[0]) * f, p[1] + (o[1] - p[1]) * f]; if (free(a, q) && free(q, b)) { p[0] = q[0]; p[1] = q[1]; break; } } }); }
  // (a middle that now lies by the bed's lip moves to where it has the most room, if every corner can still be seen from it)
  { const room = (L, x) => { let d = 1e9; L.out.forEach((p, i) => { const q = L.out[(i + 1) % SIDES], u = [q[0] - p[0], q[1] - p[1]], l = hypot(...u) || 1; d = min(d, l < 8 ? 1e9 : (u[0] * (x[1] - p[1]) - u[1] * (x[0] - p[0])) / l); }); return d; };
    for (const L of lob) if (L.first && !SRC.includes(L.i) && room(L, L.m) < 150) { const x = L.out.map(p => p[0]), z = L.out.map(p => p[1]), a = [min(...x), min(...z)], b = [max(...x), max(...z)]; let best = max(40, room(L, L.m)), m = null; for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) { const p = [a[0] + (b[0] - a[0]) * i / 24, a[1] + (b[1] - a[1]) * j / 24], d = room(L, p); if (d > best) { best = d; m = p; } } if (m) L.m = m; } }
  const lost = [];   // (a sliver left between two veins or a middle under one: that lobule is not there)
  for (let k = lob.length - 1; k > 0; k--) { const L = lob[k], a = L.out.reduce((s, p, i) => { const q = L.out[(i + 1) % SIDES]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, r = min(...L.out.map(p => lens(p, L.m))); if (a < 7e4 || r < 80) lost.push(...lob.splice(k, 1)); }
  // which of the three patterns each wears, turned by which corner and whether mirrored: the one that is stretched the least
  { const shape = L => L.out.map((p, k) => { const q = L.out[(k + 1) % SIDES], a = [p[0] - L.m[0], p[1] - L.m[1]], b = [q[0] - L.m[0], q[1] - L.m[1]], l = hypot(...a), m = hypot(...b); const e = [b[0] - a[0], b[1] - a[1]], n = hypot(...e) || 1, at = (p, s) => Math.acos(clamp(-s * (p[0] * e[0] + p[1] * e[1]) / (hypot(...p) * n), -1, 1)); return { w: Math.log(max(0.05, abs(atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])))), l: Math.log(max(60, l)), m: Math.log(max(60, m)), s: at(a, 1), e: at(b, -1) }; }), src = SRC.map(i => shape(lob.find(q => q.i === i)));
    for (const L of lob) if (L.i) { const A = shape(L); let best = 1e9; src.forEach((B, kind) => { for (const flip of [1, -1]) for (let t = 0; t < SIDES; t++) { let c = 0; for (let k = 0; k < SIDES; k++) { const j = flip > 0 ? (k + t) % SIDES : (((-k - 1 + t) % SIDES) + SIDES) % SIDES, o = B[j], d = A[k].w - o.w, e = A[k].l - (flip > 0 ? o.l : o.m), f = A[k].s - (flip > 0 ? o.s : o.e), g = A[k].e - (flip > 0 ? o.e : o.s); c += 0.5 * d * d + 0.6 * e * e + 1.2 * (f * f + g * g); } c *= 1 + 0.25 * sin(L.i * 7.1 + 13 * kind + 5 * t + flip) ** 2; if (c < best) { best = c; L.kind = kind; L.flip = flip; L.turn = t / SIDES; } } }); } }
  return { S, lob, corners, veins, lost };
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
  const n = net(P0(), i), cx = p => [p[0] - FOCUS_X, p[1]], L = field().lob.find(q => q.i === i);
  // (the outline as it was before a wide vein pushed it back: the pattern was made for that one)
  const own = { ...L, vein: 1, out: L.out.map((p, k) => { const c = L.at[k]; return c >= 0 ? field().corners[c].at : p; }) };
  const lines = n.lines.map((l, k) => ({ order: l.order, into: l.into, pts: l.pts.map(p => [...cx(p), wide(p[2], k, l.order), p[2]]) })), links = n.links.map(l => ({ order: 2, link: true, pts: [[...cx(l.a), l.half, l.flow[0]], [...cx(l.b), l.half, l.flow[1]]] }));
  const r = { L: own, lines, links: tied(links, lines), cells: loose(n.cells.map(cx)) }; srcs.set(kind, r); return r;
};
// the pattern carried over to another lobule: its net in that one's own places
const carried = new Map();
export function netOf(L) {
  if (!L.i) return ownNet(); if (carried.has(L.i)) return carried.get(L.i);
  const s = srcNet(L.kind), go = p => { const [a, v] = where(s.L, p); return place(L, patternBack(L, a), min(v, 1)); }, on = l => ({ ...l, pts: l.pts.map(p => [...go(p), p[2], p[3]]) }), r = { lines: s.lines.map(on), links: s.links.map(on), cells: s.cells.map(go) };
  carried.set(L.i, r); return r;
}

// ---- distances -----------------------------------------------------------------------------------------------------------
// a net as a field: chan(p) -> how far to the nearest channel's edge (minus inside), flow along it, and the same for the trunks
// and branches alone; cell(p) -> how far to the border with the next cell, which cell, its middle
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const ROUND = 1.9;   // (how round a cell's corners are, um)
// the outline of our own cell (PL.lob.own: the cell's own set makes its wall there), and how far outside it a place lies (minus: inside)
export const OUT = PL.lob.own.map(p => [p[0] * 1e6, p[1] * 1e6]);
export function sdOwn(x, z) { let d = 1e9, s = 1; const n = OUT.length; for (let i = 0, j = n - 1; i < n; j = i++) { const a = OUT[i], b = OUT[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = min(1, max(0, (wx * ex + wz * ez) / (ex * ex + ez * ez))); d = min(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2); const c = z >= a[1], e = z < b[1], f = ex * wz > ez * wx; if ((c && e && f) || (!c && !e && !f)) s = -s; } return s * sqrt(d); }
// (how deep inside our own cell a place lies, its corners rounded off: its cushion has no creases)
const softOwn = (x, z) => { let s = 0; for (let i = 0, n = OUT.length; i < n; i++) { const a = OUT[i], b = OUT[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], l = hypot(ex, ez); if (l > 0.05) s += Math.exp(-max(0, abs((x - a[0]) * ez - (z - a[1]) * ex) / l) / 2.2) * min(1, l / 4); } return -2.2 * Math.log(s); };
export function measure(nets) {
  const G = new Map(), C = new Map(), B = 40, id = (x, z) => floor(x / B) * 8192 + floor(z / B), push = (M, k, v) => { const l = M.get(k); if (l) l.push(v); else M.set(k, [v]); }, cells = [], list = Array.isArray(nets) ? nets : [nets], own = !!list[0].own;
  for (const n of list) {
    for (const l of [...n.lines, ...n.links]) for (let k = 0; k + 1 < l.pts.length; k++) { const a = l.pts[k], b = l.pts[k + 1], s = { a, b, o: l.link ? 3 : l.order }, seen = new Set(); for (let q = 0; q <= 4; q++) { const x = a[0] + (b[0] - a[0]) * q / 4, z = a[1] + (b[1] - a[1]) * q / 4; seen.add(id(x, z)); } for (const q of seen) push(G, q, s); }
    for (const c of n.cells) { cells.push(c); push(C, id(...c), cells.length - 1); }
  }
  // (nothing in a tissue is ruled: borders and banks waver by a thousandth of a millimetre, not beside our own cell, whose outline is given)
  const wob = (x, z) => { const k = 0.9 * smooth(15, 34, hypot(x, z)); return [x + k * (sin(z / 4.3 + 2 * sin(x / 17.3)) * 0.3 + sin(z / 9.7 + x / 23 + 2 * sin(x / 31))), z + k * (sin(x / 4.7 + 2 * sin(z / 16.1)) * 0.3 + sin(x / 10.3 - z / 21 + 2 * sin(z / 37)))]; };
  const chan = (x, z) => {
    [x, z] = wob(x, z);
    let d = 60, m = 60, f = 0, best = 1e9; const i = floor(x / B), j = floor(z / B);
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const s of G.get((i + p) * 8192 + j + q) || []) {
      const ax = s.a[0], az = s.a[1], ux = s.b[0] - ax, uz = s.b[1] - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), e = hypot(x - ax - ux * t, z - az - uz * t) - (s.a[2] + (s.b[2] - s.a[2]) * t);
      if (e < best) { best = e; f = s.a[3] + (s.b[3] - s.a[3]) * t; } d = smin(d, e, 2.5); if (s.o < 2) m = min(m, e + 7 * s.o);
    }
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
  const inside = (w, x0, z0, gap = 0.3) => {
    if (own && !w) return max(softOwn(x0, z0), min(-sdOwn(x0, z0), 0.8)); const [x, z] = wob(x0, z0), c = cells[w], a = (c[0] - x) ** 2 + (c[1] - z) ** 2, i = floor(c[0] / B), j = floor(c[1] / B); let s = Math.exp(-min(30, chan(x0, z0).d + 0.5) / ROUND);
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const k of C.get((i + p) * 8192 + j + q) || []) { if (k === w || (own && !k)) continue; const l = lens(cells[k], c); if (l > 62) continue; s += Math.exp(-(((cells[k][0] - x) ** 2 + (cells[k][1] - z) ** 2 - a) / (2 * l) - gap) / ROUND); }
    if (own) { const q = sdOwn(x0, z0); if (q < 12) s += Math.exp(-(q - 0.16) / 0.35); } return -ROUND * Math.log(s);
  };
  return { chan, cell, cells, inside };
}
// how deep under the cut face a cell's top lies `q` um inside its edge: a cushion with a round shoulder
export const RISE = 2.3, SHOULDER = 2.5, TOP = 0.5, DEEP = 8.6;
export const rise = q => { q = max(0, q); const t = clamp(q / 11), k = q < SHOULDER ? 1 - sqrt(max(0, 1 - (1 - q / SHOULDER) ** 2)) : 0; return TOP + RISE * (1 - t * (2 - t)) + SHOULDER * k; };
// the vessel that runs along the border: half its width; it comes and goes (minus: none there), for a ruled red line round every lobule is what no liver has
export const borderHalf = (a, own) => own ? -3 : 3.5 - 8 * smooth(0.25, 0.7, 0.5 + 0.5 * sin(9.2 * a + 2 * sin(2.1 * a)));
// the corners with a group of vessels: [{ at, c (the corner's number), s (the size, 1: a tenth of a millimetre), turn, st (how far drawn out one way),
// kind (which of the four sets of vessels) }]. Such an island has three arms, along the borders that meet there
export const GROUPS = once(() => {
  const { corners, veins, lob } = field(), ways = new Map(); for (const L of lob) L.at.forEach((c, k) => { if (c < 0 || !corners[c].scale) return; const l = ways.get(c) || []; ways.set(c, l); for (const o of [1, 7]) { const q = L.out[(k + o) % SIDES], p = L.out[k]; l.push(atan2(q[1] - p[1], q[0] - p[0])); } });
  return corners.map((c, i) => ({ ...c, c: i })).filter(c => c.scale && hypot(...c.at) < 7600 && ways.has(c.c) && !veins.some(v => v.some(q => hypot(q[0] - c.at[0], q[1] - c.at[1]) < q[2] + 190))).map((c, k) => {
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
