// The plates of liver cells round the focus, for cells.mjs: a height field cut flush at the plane, coarser on its way out: a disc of 340 um whose middle lies towards your seat, clear of our lobule's vein. Channels
// 8.5 um deep with rounded shoulders; a narrow groove between two cells; half way along each groove a bile channel; the lining,
// a thin sheet with gaps a little off the cells' walls. Units: a thousandth of a millimetre, depth downwards.
// Our own cell (PL.lob.own) is a piece of its own, own(F), so that the cell's own set can put its inside there; the block leaves it out.
import { PL } from '../sets/places.js';
import { ground, inIsland } from './tissue-plan.mjs';
import { delaunay, field, strew, contours, even } from './tissue-net.mjs';
const { hypot, min, max, cos, sin, PI, abs, sqrt, floor } = Math;
export const R = 340, AT = [60, 150], MID = 118, DEEP = 8.5, TOP = 0.6, ATLAS = [4, 2], TILE = 34;   // (a lid's picture is 34 um wide)
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// (how far out for the eye: what lies towards the seat is nearer than it is to the focus)
const off = (x, z) => hypot(x - AT[0], z - AT[1]), rad = p => hypot(p[0], p[1] * (p[1] > 0 ? 0.62 : 1.1));
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
const OUT = PL.lob.own.map(p => [p[0] * 1e6, p[1] * 1e6]);
// how far outside our own cell's outline (minus: inside)
export function sdOwn(x, z) { let d = 1e9, s = 1; const n = OUT.length; for (let i = 0, j = n - 1; i < n; j = i++) { const a = OUT[i], b = OUT[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = min(1, max(0, (wx * ex + wz * ez) / (ex * ex + ez * ez))); d = min(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2); const c = z >= a[1], e = z < b[1], f = ex * wz > ez * wx; if ((c && e && f) || (!c && !e && !f)) s = -s; } return s * sqrt(d); }
let made = null;
function plan() {
  if (made) return made; const M = ground(R + 260), step = r => (r < 42 ? 1.5 : r < 85 ? 2.7 : r < 170 ? 4.8 : 9.5), sag = p => { const r = rad(p); return r < 40 ? 0.03 : 99; };   // (sag: about half a pixel where one comes nearest)
  const D = (x, z) => M.chan(x, z).d;
  // the channel edge's rungs, the high side to the left of the line's way
  const lip = contours(D, 0, 500, 1), rungs = []; for (const l of lip) if (l.pts.length > 12) for (const [x, z, tx, tz] of even(l, p => step(rad(p)), sag)) { if (off(x, z) > R + 4) continue; const nx = tz, nz = -tx, s = D(x + nx * 0.3, z + nz * 0.3) > D(x - nx * 0.3, z - nz * 0.3) ? 1 : -1; rungs.push([x, z, nx * s, nz * s]); }
  // the cells' borders: for the bile channels a point on each, and which two cells meet there; for the grooves the line 0.42 off
  const line = []; for (let z = -116; z <= 116; z += 0.7) for (let x = -116; x <= 116; x += 0.7) { const r = hypot(x, z); if (r > 114) continue; const g = M.cell(x, z); if (g.e > 0.7 || g.o < 0 || g.w > g.o || g.e > 0.4 || D(x, z) < 0.4) continue; const a = M.at(g.w), b = M.at(g.o), l = hypot(b[0] - a[0], b[1] - a[1]); line.push([x, z, (b[0] - a[0]) / l, (b[1] - a[1]) / l, g.w, g.o]); }
  const E = (x, z) => (hypot(x, z) > 150 ? 3 : M.cell(x, z).e), rims = []; for (const l of contours(E, 0.42, 150, 0.36)) if (l.pts.length > 14) for (const [x, z, tx, tz] of even(l, p => step(rad(p)) * 1.05)) { if (D(x, z) < 0.35) continue; const g = M.cell(x, z); if (g.w > g.o) continue; const s = E(x + tz * 0.3, z - tx * 0.3) > E(x - tz * 0.3, z + tx * 0.3) ? 1 : -1; rims.push([x, z, tz * s, -tx * s]); }
  // bile channels: the middle of each border long enough
  const by = new Map(); for (const p of line) { const k = p[4] * 50000 + p[5]; (by.get(k) || by.set(k, []).get(k)).push(p); } const bile = [];
  for (const l of by.values()) { const c = l.reduce((s, p) => [s[0] + p[0] / l.length, s[1] + p[1] / l.length], [0, 0]), p = l.reduce((a, b) => (hypot(a[0] - c[0], a[1] - c[1]) < hypot(b[0] - c[0], b[1] - c[1]) ? a : b)), w = max(...l.map(q => hypot(q[0] - p[0], q[1] - p[1]))); if (w > 4 && D(p[0], p[1]) > 3 && rad(p) < 110) bile.push({ at: [p[0], p[1]], r: 0.62 + 0.3 * hash(p[4], 3), n: [p[2], p[3]] }); }
  // (farther out a wider, plainer groove, found on a coarser grid)
  const E2 = (x, z) => { const r = hypot(x, z); return r < 146 || off(x, z) > R + 3 ? 4 : M.cell(x, z).e; }; for (const l of contours(E2, 0.9, 500, 0.8)) if (l.pts.length > 8) for (const [x, z, tx, tz] of even(l, p => step(rad(p)))) { if (D(x, z) < 0.5) continue; const g = M.cell(x, z); if (g.w > g.o) continue; const s = E2(x + tz * 0.3, z - tx * 0.3) > E2(x - tz * 0.3, z + tx * 0.3) ? 1 : -1; rims.push([x, z, tz * s, -tx * s, 1]); }
  // (a groove that runs along a channel's edge, a hair from it, would only fray that edge: there it closes)
  const shut = (x, z) => { const d = D(x, z); if (d > 3.6 || d < -1.5) return 0; const g = f => [f(x + 0.3, z) - f(x - 0.3, z), f(x, z + 0.3) - f(x, z - 0.3)], a = g(D), b = g((u, v) => M.cell(u, v).e), l = hypot(...a) * hypot(...b); return l < 1e-4 ? 0 : smooth(0.5, 0.75, abs(a[0] * b[0] + a[1] * b[1]) / l) * smooth(3.6, 2.6, d); };
  made = { M, D, rungs, rims: rims.filter(p => shut(p[0] + 0.5 * p[2], p[1] + 0.5 * p[3]) < 0.5), bile, step, lip, shut }; return made;
}
// the height and what is where: { y (depth), d, e, w, red (0 to 1: how much of the blood's floor), bile }
function at(x, z) {
  const { M, bile, shut } = plan(), c = M.chan(x, z), g = M.cell(x, z), d = c.d, s = sdOwn(x, z); let e = g.e < 2.2 ? g.e + 3 * shut(x, z) : g.e, b = null, bd = 9;
  if (s < 0) { e = -s; } else if (s < 3 && d > 0) e = min(e, max(0, s - 0.1)); const mine = s < 0, dd = mine ? min(-s + (d < 1.5 ? 0 : 9), 9) : d;
  for (const q of bile) { const l = hypot(q.at[0] - x, q.at[1] - z); if (l < 2.4 && l / q.r < bd) { bd = l / q.r; b = q; } }
  const q = min(e, max(dd, 0)), dome = 0.8 * (1 - smooth(0.4, 8, q)) + (mine ? 0 : (0.2 + 0.9 * hash(g.w, 31)) * smooth(17, 30, hypot(x, z))), rim = smooth(R - 1, R - 26, off(x, z)), wide = hypot(x, z) > 146 ? 0.9 : 0.42;
  let y = TOP + dome; y += 1.3 * (1 - min(1, max(dd, 0) / 3.2)) ** 2.4; if (e < wide + 1.7) y += e < wide ? 0.85 + 3 * (1 - e / wide) : 0.85 * ((wide + 1.7 - e) / 1.7) ** 2;
  if (dd < 0) { const y0 = y; y = dd < -1.1 ? DEEP + 0.6 * smooth(-1.1, -4, dd) : y0 + (DEEP - y0) * (dd / -1.1); } if (!mine && s < 0.9 && d < 1) y = max(y, DEEP);
  if (b) y = bd < 0.6 ? 3.4 : bd < 1.05 ? 1.15 : bd < 1.55 ? 0.5 : bd < 2 ? min(y, 0.72) : y;
  return { y: off(x, z) > R - 0.01 ? 4 : y * rim + 0.3 * (1 - rim), y0: y, d, dd, e, w: g.w, mine, f: c.f, red: smooth(-0.7, -1.3, dd) * (mine ? 0 : 1), bile: b && bd < 1.6 ? 1 - smooth(1.0, 1.6, bd) : 0, s };
}
function points(inside) {
  const { rungs, rims, bile, step, M } = plan(), P = [], ok = p => off(p[0], p[1]) <= R && (inside ? sdOwn(p[0], p[1]) < 2.5 : true), put = (x, z, g) => { if (ok([x, z])) P.push([x, z, g]); };
  // our own outline first: its edge, a hair outside it, and the rungs up its wall
  const o = even({ pts: OUT, closed: true }, () => 1.25, () => 0.03), c0 = OUT.reduce((s, p) => [s[0] + p[0] / OUT.length, s[1] + p[1] / OUT.length], [0, 0]);
  for (const [x, z, tx, tz] of o) { const s = sdOwn(x + tz, z - tx) > sdOwn(x - tz, z + tx) ? 1 : -1, nx = tz * s, nz = -tx * s; put(x, z, 0.1); if (inside) for (const k of [0.28, 0.75, 1.6, 3.2]) put(x - nx * k, z - nz * k, 0.12); else put(x + nx * 0.95, z + nz * 0.95, 0.1); } void c0;
  if (!inside) for (const q of bile) { const n = rad(q.at) < 70 ? 9 : 6; for (const [k, r] of [[0.5, 0.2], [1, 0.2], [1.45, 0.2], [2.05, 0.3]]) for (let i = 0; i < n; i++) { const a = 2 * PI * (i + (k === 1 ? 0.5 : 0)) / n; put(q.at[0] + cos(a) * k * q.r, q.at[1] + sin(a) * k * q.r, r); } put(...q.at, 0.1); }
  if (!inside) {
    for (const [x, z, nx, nz] of rungs) { const r = rad([x, z]); for (const k of r > 170 ? [-1.25, 0, 1.6] : r > 85 ? [-1.25, 0, 1, -2.1] : [-1.25, 0, 0.7, 1.7, -1.9, 3.2]) put(x + nx * k, z + nz * k, 0.42); }
    // (one rung across the whole groove: rows that face each other square on, so that no triangle jumps over an edge)
    for (const [x, z, nx, nz, far] of rims) { const r = rad([x, z]), c = far ? 0.9 : 0.42, L = far ? (r < 170 ? [0, c, 2.6] : [0, c]) : [0, c, 1.02, 2.1]; for (const k of L) for (const s of k ? [1, -1] : [1]) put(x + nx * (k * s - c), z + nz * (k * s - c), k > c ? 0.5 : 0.3); }
    for (let i = 0; i < 200; i++) { const a = 2 * PI * i / 200; put(AT[0] + (R - 1e-6) * cos(a), AT[1] + (R - 1e-6) * sin(a), 0.4); put(AT[0] + (R - 0.6) * cos(a), AT[1] + (R - 0.6) * sin(a), 0.3); }
  }
  const lo = inside ? 4 : 0; for (let j = 0; j < 420; j++) for (let i = 0; i < 366; i++) { const h = 1.9, x = AT[0] * (1 - lo / 4) + (i - 183 + (j & 1) / 2) * h + 0.5 * (hash(i, j) - 0.5), z = AT[1] * (1 - lo / 4) + (j - 210) * h * 0.87 + 0.5 * (hash(j, i + 7) - 0.5), r = rad([x, z]); if (off(x, z) < R - 2) put(x, z, ((inside ? 4 : 1) * (r < 42 ? 2.6 : r < 85 ? 4 : r < 170 ? 7 : 15)) / (inside ? 2.4 : 1)); }
  return strew(P, p => p[2], 1.2).filter(p => !inside || sdOwn(p[0], p[1]) < 1e-6); void M; void step;
}
const cols = F => Object.fromEntries(Object.entries({ top: '#8c4246', lip: '#b26c69', wall: '#83323a', foot: '#5a0f18', floor: '#64101a', groove: '#4e1a22', bile: '#8f8a36', bileIn: '#3a3c12' }).map(([k, v]) => [k, F.lin(v)]));
function dress(F, m, C) {
  const n = m.pos.length / 3, uv = m.uv || (m.uv = new Float32Array(2 * n)); const own = m.owner;
  F.paint(m, (p, q, i) => {
    const o = at(p[0], p[2]), w = own ? own[i] : 0, y = max(p[1], o.y0), fade = smooth(R - 8, R - 80, off(p[0], p[2])), lid = (rad([p[0], p[2]]) > 160 ? smooth(0.2, 0.8, min(o.e, max(0, o.dd))) : smooth(0.5, 2.4, min(o.e, max(0, o.dd)))) * (1 - o.bile), t = hash(w, 21), shade = 1 + 0.26 * (t - 0.5);
    let c = mixc(C.top.map(x => x * shade), C.lip, 0.5 * fade * smooth(1.6, 0.1, max(0, o.dd))); c = mixc(c, C.groove, o.dd > 0.3 ? smooth(0.5, 0.05, o.e) : 0); if (o.dd < 0.3) { c = mixc(c, C.wall, smooth(0, -0.4, o.dd)); c = mixc(c, C.foot, smooth(-0.5, -1.1, o.dd)); c = mixc(c, C.floor, o.red); }
    c = mixc(c, y > 1.6 ? C.bileIn : C.bile, o.bile);
    // the picture of the cell's inside: which tile, turned
    if (w >= 0 && lid > 0) { const m0 = plan().M.at(w), a = 2 * PI * hash(w, 11), dx = (p[0] - m0[0]) / TILE, dz = (p[2] - m0[1]) / TILE, u = min(0.49, max(-0.49, dx * cos(a) - dz * sin(a))), v = min(0.49, max(-0.49, dx * sin(a) + dz * cos(a))), k = floor(hash(w, 12) * 8); uv[2 * i] = ((k % 4) + 0.5 + u) / 4; uv[2 * i + 1] = (floor(k / 4) + 0.5 + v) / 2; }
    else { uv[2 * i] = (o.f / 700) % 1; uv[2 * i + 1] = 0; }
    return { col: c, rough: 0.56 - 0.16 * smooth(3, 0.5, abs(o.dd)), wet: y > 3 ? 0.06 : (o.w > 0 && rad([p[0], p[2]]) > 160 ? 0.03 : 0.06) + 0.12 * fade * smooth(3, 0.5, min(o.e, abs(o.dd))), part: o.red > 0.5 ? 1 : 0, move: w >= 0 ? lid : 0, grain: 5, strength: 0.25 };
  });
  // (where the corners stand far apart a rounded edge would shine over half the cell: its inner row faces up)
  for (let i = 0; i < n; i++) { const x = m.pos[3 * i], z = m.pos[3 * i + 2], o = at(x, z), k = 0.85 * smooth(0.3, 1.5, min(o.e, o.dd)) * smooth(35, 80, rad([x, z])); if (k <= 0) continue; const u = Math.sign(m.nrm[3 * i + 1]) || 1; let a = m.nrm[3 * i] * (1 - k), b = m.nrm[3 * i + 1] * (1 - k) + u * k, c = m.nrm[3 * i + 2] * (1 - k); const l = hypot(a, b, c); m.nrm[3 * i] = a / l; m.nrm[3 * i + 1] = b / l; m.nrm[3 * i + 2] = c / l; }
  m.ao = Float32Array.from({ length: n }, (_, i) => { const o = at(m.pos[3 * i], m.pos[3 * i + 2]), y = o.y0; return max(0.34, (o.dd > 0.3 ? 1 - 0.6 * smooth(1.1, 0.1, o.e) : 1 - 0.5 * smooth(1, DEEP, y)) - 0.35 * o.bile * smooth(0.7, 2.5, y)); });
  m.sun = Float32Array.from({ length: n }, (_, i) => { const y = m.pos[3 * i + 1]; return 1 - 0.55 * smooth(1.5, 7, y); });
  // (light through the thin edges and the lit blood)
  m.thick = Float32Array.from({ length: n }, (_, i) => { const y = m.pos[3 * i + 1]; return 1 - 0.75 * smooth(2.2, 0.9, y) * smooth(2.5, 0.2, abs(at(m.pos[3 * i], m.pos[3 * i + 2]).dd)); }); delete m.owner; delete m.from; return m;
}
// a mesh cut into cells: a corner two cells share is there twice, so that each has its own picture
function split(F, P, T, keep) {
  const m = field(F, P, T, keep), { M } = plan(), key = new Map(), pos = [], nrm = [], own = [], idx = [];
  for (let t = 0; t < m.idx.length; t += 3) { const v = [0, 1, 2].map(k => m.idx[t + k]), cx = v.reduce((s, i) => s + m.pos[3 * i] / 3, 0), cz = v.reduce((s, i) => s + m.pos[3 * i + 2] / 3, 0), o = at(cx, cz), w = o.mine ? 0 : o.dd < -0.05 ? -1 : M.cell(cx, cz).w; for (const i of v) { const k = i * 20000 + w + 1; if (!key.has(k)) { key.set(k, own.length); own.push(w); pos.push(m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]); nrm.push(m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]); } idx.push(key.get(k)); } }
  const g = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); g.nrm = new Float32Array(nrm); g.owner = own; return g;
}
const mid = (a, b, c) => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
// part 0: out to MID um, 1: the ring beyond it (it goes into the lobules' file)
let laid = null;
export function block(F, part) {
  if (!laid) { const P = points(false).map(p => [p[0], p[1], at(p[0], p[1]).y]); laid = { P, T: delaunay(P) }; } const { P, T } = laid; for (const p of P) if (abs(sdOwn(p[0], p[1])) < 1e-3) p[2] = plan().D(p[0], p[1]) < 1 ? DEEP : 4.6;
  return dress(F, split(F, P, T, (a, b, c) => { const q = mid(a, b, c), r = hypot(...q); return part ? r >= MID && off(...q) < R && !inIsland(...q, 0.76) : r < MID && sdOwn(...q) > 1e-3; }), cols(F));
}
export function own(F) {
  const P = points(true).map(p => [p[0], p[1], at(p[0], p[1]).y]); for (const p of P) if (sdOwn(p[0], p[1]) > -1e-3) p[2] = plan().D(p[0], p[1]) < 1 ? DEEP : 4.6;
  return dress(F, split(F, P, delaunay(P), (a, b, c) => sdOwn(...mid(a, b, c)) < 0.02), cols(F));
}
export { plan as blockPlan, at as blockAt };
