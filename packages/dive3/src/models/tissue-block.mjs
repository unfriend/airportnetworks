// The liver cells round the focus as solids, for cells.mjs: each cell a cushion lofted from its own outline, rows of it set in
// from its edge, so that its shoulder is one round curve and its top swells; the channels between them as round-bottomed gutters
// swept along their ways; where two cells meet, half way along, the small hole of a bile channel cut into both. Units: a
// thousandth of a millimetre from the focus, depth downwards ('ride'). Where which cell stands: tissue-plan.mjs (solid); the
// ground round them (lob.field) paints the same cells, from the same sums, and leaves out the ground where these stand.
import { ownNet, measure, solid, sdOwn, rise, DEEP, GROUPS } from './tissue-plan.mjs';
const { hypot, min, max, cos, sin, PI, floor, atan2, abs } = Math;
export const TILE = 34, ATLAS = [4, 2];   // (a lid's picture is 34 um wide)
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
let made = null;
export function plan() {
  if (made) return made; const net = ownNet(), M = measure(net), S = solid(), bile = [], seen = new Set();
  // the bile channels: the middle of every contact long enough, found by walking the straight line between two cells
  for (const w of S.keys()) if (S.get(w) < 2) net.cells.forEach((c, k) => {
    const a = net.cells[w], id = min(w, k) * 1e4 + max(w, k); if (k === w || hypot(c[0] - a[0], c[1] - a[1]) > 44 || seen.has(id)) return; seen.add(id);
    const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], u = [c[0] - a[0], c[1] - a[1]], l = hypot(...u), n = [-u[1] / l, u[0] / l], on = []; for (let s = -22; s <= 22; s += 0.5) { let p = [m[0] + n[0] * s, m[1] + n[1] * s]; if (w === 0 || k === 0) { for (let g = 0; g < 4; g++) { const q = sdOwn(...p), h = 0.05, gx = (sdOwn(p[0] + h, p[1]) - q) / h, gz = (sdOwn(p[0], p[1] + h) - q) / h; p = [p[0] - (q - 0.12) * gx, p[1] - (q - 0.12) * gz]; } } const g = M.cell(...p); if (g.e < 0.9 && ((g.w === w && g.o === k) || (g.w === k && g.o === w)) && M.chan(...p).d > 1.5) on.push(p); }
    if (on.length < 13) return; const p = on[floor(on.length * (0.4 + 0.2 * hash(id, 1)))]; if (M.chan(...p).d < 4.5) return; const r = 1.05 + 0.3 * hash(id, 2), b = { at: p, r, w, o: k };
    // (beside our own cell the hole lies in its neighbour alone, against our wall: the cell's own set draws that wall)
    if (!w || !k) { const h = 0.05, q = sdOwn(...p), gx = (sdOwn(p[0] + h, p[1]) - q) / h, gz = (sdOwn(p[0], p[1] + h) - q) / h; b.at = [p[0] + gx * 0.8 * r, p[1] + gz * 0.8 * r]; b.w = b.o = w || k; } bile.push(b);
  });
  made = { net, M, S, bile }; return made;
}
// how deep inside cell w a place lies, its bile channels cut out
const inOf = w => { const { M, bile } = plan(), B = w ? bile.filter(b => b.w === w || b.o === w) : []; return (x, z) => { let q = M.inside(w, x, z); for (const b of B) { const d = hypot(x - b.at[0], z - b.at[1]) - b.r, h = max(0.7 - abs(q - d), 0) / 0.7; q = min(q, d) - h * h * 0.175; } return q; }; };

// one cell: rows from its middle out to its edge, then down its wall. lod: 0 beside the focus, 1, 2
const ROWS = [[[0.66, 0.34, 0], [4.2, 2.4, 1.35, 0.6, 0.16]], [[0.55, 0], [3.6, 1.7, 0.5]], [[0], [3.2, 0.8]]], SIDES = [40, 24, 14];
function cellOf(w, lod, out, from, id = w) {
  const { net, bile } = plan(), q = inOf(w), n = SIDES[lod], B = lod < 2 ? bile.filter(b => b.w === w || b.o === w) : []; let c = from.slice(), best = -1;
  // (its middle: where it is deepest)
  for (let s = 6; s > 0.4; s *= 0.6) for (let g = 0; g < 8; g++) { let m = null; for (let k = 0; k < 8; k++) { const p = [c[0] + s * cos(k * PI / 4), c[1] + s * sin(k * PI / 4)], v = q(...p); if (v > best + 1e-6) { best = v; m = p; } } if (!m) break; c = m; } if (best < 1.2) return;
  // rays from it: where the edge is, on many, then the places that share it out evenly, closer at the corners and at a bile channel
  const ray = (a, s) => { const u = [cos(a), sin(a)]; let r = 0, d = q(...c) - s; if (d <= 0) return 0; for (let g = 0; g < 80; g++) { const st = max(0.12, 0.7 * d); r += st; d = q(c[0] + u[0] * r, c[1] + u[1] * r) - s; if (d <= 0) { let lo = r - st, hi = r; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (q(c[0] + u[0] * m, c[1] + u[1] * m) > s) lo = m; else hi = m; } return (lo + hi) / 2; } if (r > 40) break; } return r; };
  const N = 240, E = Array.from({ length: N }, (_, i) => { const a = 2 * PI * i / N, r = ray(a, 0); return [c[0] + r * cos(a), c[1] + r * sin(a), a, r]; }), W = [0];
  for (let i = 0; i < N; i++) { const p = E[i], a = E[(i + N - 1) % N], b = E[(i + 1) % N], l = hypot(b[0] - p[0], b[1] - p[1]); let t = atan2(b[1] - p[1], b[0] - p[0]) - atan2(p[1] - a[1], p[0] - a[0]); t = abs(atan2(sin(t), cos(t))); const nb = B.some(b => hypot(b.at[0] - p[0], b.at[1] - p[1]) < b.r + 0.9) ? (lod ? 1.6 : 2.4) : 0; W.push(W[i] + l * (1 + nb) + (lod === 2 ? 3 : 5) * min(t, 0.4)); }
  const A = []; for (let k = 0; k < n; k++) { const s = W[N] * (k + 0.5 * hash(w, 3)) / n; let i = 0; while (i < N - 1 && W[i + 1] < s) i++; A.push(2 * PI * (i + (s - W[i]) / (W[i + 1] - W[i] || 1)) / N); }
  const { pos, nrm, idx, own, kind } = out, tilt = [0.075 * (hash(id, 41) - 0.5), 0.075 * (hash(id, 42) - 0.5)], sunk = lod === 0 && w === 0 ? 0 : 0.9 * hash(id, 31), push = (x, z, y, N3, k, s) => { const o = tilt[0] * (x - c[0]) + tilt[1] * (z - c[1]); pos.push(x, max(0.35, y + sunk + (y < 5 && w ? o : 0)), z); const l = hypot(...N3) || 1; nrm.push(N3[0] / l, N3[1] / l, N3[2] / l); own.push(w); kind.push([k, s, id, c]); };
  const grad = (x, z) => { const h = 0.12, gx = (q(x + h, z) - q(x - h, z)) / (2 * h), gz = (q(x, z + h) - q(x, z - h)) / (2 * h), l = hypot(gx, gz) || 1; return [gx / l, gz / l, min(1, l)]; }, slope = s => (rise(max(0, s - 0.04)) - rise(s + 0.04)) / (s < 0.04 ? 0.04 + s : 0.08);
  const [inner, near] = ROWS[lod], rows = [];
  for (const f of inner) rows.push(f ? { f } : { mid: true }); for (const s of near) rows.push({ s }); rows.push({ s: 0 });
  // (the inner rows as shares of the way to the first true row)
  const first = A.map(a => ray(a, min(near[0], best * 0.6))), R = rows.map(r => (r.mid ? null : r.f ? A.map((a, i) => first[i] * (1 - r.f)) : A.map((a, i) => (r.s === near[0] ? first[i] : max(ray(a, min(r.s, best * 0.72)), first[i] * 1.001))))); rows.sort(() => 0);
  const order = [inner.length - 1, ...inner.slice(0, -1).map((_, i) => i), ...near.map((_, i) => inner.length + i), rows.length - 1];
  const ring = []; order.forEach(o => { const r = rows[o]; ring.push(pos.length / 3); if (r.mid) { push(c[0], c[1], rise(best), [0, 1, 0], 0, best); return; } A.forEach((a, i) => { const x = c[0] + R[o][i] * cos(a), z = c[1] + R[o][i] * sin(a), s = max(0, q(x, z)), g = grad(x, z), k = r.s === 0 ? 2.4 : min(2.4, slope(s)) * (s > 3 ? g[2] * 0.9 : 1); push(x, z, r.s === 0 ? rise(0) : rise(s), [-g[0] * k, 1, -g[1] * k], r.s === 0 ? 1 : 0, s); }); });
  // the wall: down to under the gutters' banks
  for (const [y, k] of lod === 0 ? [[6.3, 2], [DEEP + 0.9, 3]] : [[DEEP + 0.9, 3]]) { ring.push(pos.length / 3); A.forEach((a, i) => { const x = c[0] + R[rows.length - 1][i] * cos(a), z = c[1] + R[rows.length - 1][i] * sin(a), g = grad(x, z); push(x, z, y - (w ? sunk : 0), [-g[0], 0.12, -g[1]], k, 0); }); }
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < n; i++) { const b = ring[j + 1] + i, d = ring[j + 1] + (i + 1) % n; if (!j) idx.push(ring[0], d, b); else { const a = ring[j] + i, e = ring[j] + (i + 1) % n; idx.push(a, e, b, e, d, b); } } 
}
const cols = F => Object.fromEntries(Object.entries({ top: '#a35450', cool: '#8a4a55', lip: '#c98379', wall: '#7c3038', foot: '#3c0f18', bank: '#541420', mid: '#8e1720', base: '#6a1a22', bile: '#98853f', bileIn: '#4e4c22' }).map(([k, v]) => [k, F.lin(v)]));
// far from the focus things are a little darker and duller, so that the eye goes to the middle
const lead = (x, z) => 1 - 0.3 * smooth(26, 170, hypot(x, z));
function finish(F, o, mine) {
  const { M, bile } = plan(), C = cols(F), m = F.mesh(new Float32Array(o.pos), Uint32Array.from(o.idx), {}), n = o.own.length; m.nrm = new Float32Array(o.nrm); m.uv = new Float32Array(2 * n); const ao = new Float32Array(n), sun = new Float32Array(n), thick = new Float32Array(n);
  F.paint(m, (p, q, i) => {
    const w = o.own[i], [k, s, id, c] = o.kind[i], x = p[0], z = p[2], tone = (1 + 0.24 * (hash(id, 21) - 0.5)) * lead(x, z), blood = M.chan(x, z).d < 2.6, near = min(9, ...bile.filter(b => b.w === w || b.o === w).map(b => hypot(b.at[0] - x, b.at[1] - z) - b.r));
    let col = mixc(C.top, C.cool, w ? hash(id, 22) : 0.3).map(v => v * tone), a = 1, lid = 0;
    if (k === 0) { col = mixc(col, C.lip.map(v => v * lead(x, z)), (0.1 + 0.34 * smooth(130, 25, hypot(x, z))) * smooth(4.2, 1.4, s) * smooth(0.1, 0.9, s)); a = s < 0.9 ? 0.86 : 1; lid = smooth(1.1, 3.4, s); }
    else if (k === 1) { col = mixc(col, C.wall, 0.45); a = blood ? 0.8 : 0.55; } else if (k === 2) { col = mixc(C.wall, C.foot, 0.35); a = blood ? 0.62 : 0.4; } else { col = C.foot; a = 0.34; }
    if (near < 0.75) { const t = smooth(0.75, 0.2, near); col = mixc(col, k > 1 ? C.bileIn : C.bile, t * 0.85); lid *= 1 - t; a = max(a, 0.75 * t); }
    ao[i] = a; sun[i] = k > 1 ? 0.55 : 1; thick[i] = k === 0 ? 1 - 0.55 * smooth(3, 0.6, s) : k === 1 ? 0.5 : 0.8;
    { const an = 2 * PI * hash(id, 11), dx = (x - c[0]) / TILE, dz = (z - c[1]) / TILE, u = clamp(dx * cos(an) - dz * sin(an), -0.49, 0.49), v = clamp(dx * sin(an) + dz * cos(an), -0.49, 0.49), t = w ? floor(hash(id, 12) * 8) : 0; m.uv[2 * i] = ((t % 4) + 0.5 + u) / 4; m.uv[2 * i + 1] = (floor(t / 4) + 0.5 + v) / 2; }
    return { col, rough: 0.44 + 0.1 * hash(id, 24) - 0.1 * smooth(3, 0.8, s) * (k < 2 ? 1 : 0), wet: k > 1 ? 0.04 : 0.08 + 0.05 * smooth(3.4, 1, s) + 0.04 * hash(id, 25), part: 0, move: lid * (mine ? 1 : 0.35 + 0.65 * smooth(150, 30, hypot(x, z))), grain: 5, strength: 0 };
  });
  m.ao = ao; m.sun = sun; m.thick = thick; return m;
}
const empty = () => ({ pos: [], nrm: [], idx: [], own: [], kind: [] });
// (what a channel cuts off a cell stands as a piece of its own: every patch of its ground, from its deepest point)
export function pieces(w) {
  const { net, M } = plan(), c = net.cells[w], q = inOf(w), H = 1.6, n = 22, V = new Map(), out = []; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const p = [c[0] + i * H, c[1] + j * H]; if (M.cell(...p).w !== w) continue; const d = q(...p); if (d > 0.35) V.set((j + n) * 100 + i + n, [d, p]); }
  while (V.size) { const [k0] = V.keys(), todo = [k0]; let best = null, m = 0; while (todo.length) { const k = todo.pop(), v = V.get(k); if (!v) continue; V.delete(k); m++; if (!best || v[0] > best[0]) best = v; for (const d of [1, -1, 100, -100]) if (V.has(k + d)) todo.push(k + d); } if (best[0] > 1.7 && m > 6) out.push({ at: best[1], m }); }
  return out.sort((a, b) => b.m - a.m).map(o => o.at);
}
export function cells(F) { const o = empty(); for (const [w, lod] of plan().S) if (w) pieces(w).forEach((at, k) => cellOf(w, k ? min(2, lod + 1) : lod, o, at, w + 1000 * k)); return finish(F, o, false); }
export function own(F) { const o = empty(); cellOf(0, 0, o, plan().net.cells[0]); return finish(F, o, true); }

// the gutters: a round bottom swept along every channel, dark at its banks, warm along the middle, where the light comes up
// through the blood; a dark floor under it all; and the bottoms of the bile channels
export function gutters(F) {
  const { net, bile, S, M } = plan(), C = cols(F), pos = [], nrm = [], idx = [], col = [], ao = [], part = [], uv = [], put = (x, y, z, n, c, a, k, f) => { pos.push(x, y, z); const l = hypot(...n) || 1; nrm.push(n[0] / l, n[1] / l, n[2] / l); col.push(c); ao.push(a); part.push(k); uv.push((f / 700) % 1, 0); };
  const X = [-1.42, -0.92, -0.45, 0, 0.45, 0.92, 1.42], Y = [4.4, 6.9, 8.15, DEEP, 8.15, 6.9, 4.4], T = [0, 0.12, 0.7, 1, 0.7, 0.12, 0], reach = [...S.keys()].map(w => net.cells[w]), near = p => reach.some(c => hypot(c[0] - p[0], c[1] - p[1]) < 56);
  for (const l of [...net.lines, ...net.links]) {
    // (points at even steps, wider apart farther out)
    const P = []; let left = 0; for (let k = 0; k + 1 < l.pts.length; k++) { const a = l.pts[k], b = l.pts[k + 1], d = hypot(b[0] - a[0], b[1] - a[1]); if (d < 1e-6) continue; while (left < d) { const t = left / d, p = a.map((x, i) => x + (b[i] - x) * t), r = hypot(p[0], p[1]); P.push(p); left += r < 50 ? 6 : r < 120 ? 9 : 14; } left -= d; } P.push(l.pts[l.pts.length - 1]);
    let last = -1; P.forEach((p, i) => { if (!near(p)) { last = -1; return; } const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], at = pos.length / 3, h = p[2] + 0.4, g = lead(p[0], p[1]);
      X.forEach((x, k) => { const X0 = p[0] + u[0] * h * x, Z0 = p[1] + u[1] * h * x, v = min(1.42, abs(x), max(0, 1 + M.chan(X0, Z0).d / 4.6)), i = v < 0.45 ? 0 : v < 0.92 ? 1 : 2, f = (v - [0, 0.45, 0.92][i]) / [0.45, 0.47, 0.5][i], at = A => A[3 - i] + (A[2 - i] - A[3 - i]) * f, t = at(T); put(X0, at(Y) + (l.link ? 0.7 : 0.22 * l.order), Z0, [-u[0] * Math.sign(x) * v * 0.9, 1, -u[1] * Math.sign(x) * v * 0.9], mixc(C.bank, C.mid, t).map(q => q * g), 0.42 + 0.58 * t, t ** 1.5 * g, p[3]); });
      if (last >= 0) for (let k = 0; k < 6; k++) idx.push(last + k, last + k + 1, at + k, last + k + 1, at + k + 1, at + k); last = at; });
  }
  const flat = [], disc = (c, r, n, y, k, a, g = 0) => { const o = pos.length / 3; put(c[0], y, c[1], [0, 1, 0], k, a, g, 0); if (r > 9) flat.push(o, o + n); for (let i = 0; i < n; i++) { const t = 2 * PI * i / n; put(c[0] + (r.call ? r(t) : r) * cos(t), y, c[1] + (r.call ? r(t) : r) * sin(t), [0, 1, 0], k, a, g, 0); idx.push(o, o + 1 + (i + 1) % n, o + 1 + i); } };
  // (its edge comes up to the painted ground beyond the last cells, so that nobody looks out under it; not where an island's vessels go down)
  const nR = 48, isles = GROUPS().filter(g => hypot(...g.at) < 500), ring = (r, i) => put(r * cos(2 * PI * i / nR), DEEP + 0.75, r * sin(2 * PI * i / nR), [0, 1, 0], C.base, 0.7, 0, 0); disc([0, 0], 130, nR, DEEP + 0.75, C.base, 0.7);
  // (in rings: the air over it is counted at its corners)
  let rim = pos.length / 3 - nR; for (const r of [185, 225, 262]) { const o = pos.length / 3; for (let i = 0; i < nR; i++) { ring(r, i); idx.push(rim + i, rim + (i + 1) % nR, o + i, o + i, rim + (i + 1) % nR, o + (i + 1) % nR); } flat[1] += nR; rim = o; }
  { const o = pos.length / 3; for (let i = 0; i < nR; i++) { const t = 2 * PI * i / nR, x = 277 * cos(t), z = 277 * sin(t), low = isles.some(g => hypot(g.at[0] - x, g.at[1] - z) < 52); put(x, low ? DEEP + 0.75 : 0.5, z, [-cos(t) * 0.5, 1, -sin(t) * 0.5], C.bank, 0.7, 0, 0); idx.push(rim + i, rim + (i + 1) % nR, o + i, o + i, rim + (i + 1) % nR, o + (i + 1) % nR); } }
  for (const b of bile) disc(b.at, b.r + 0.3, hypot(...b.at) < 60 ? 9 : 6, 6.2, C.bileIn, 0.7, 0);
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); m.nrm = new Float32Array(nrm); m.uv = new Float32Array(uv);
  F.paint(m, (p, n, i) => ({ col: col[i], rough: i >= flat[0] && i <= flat[1] ? 0.95 : 0.6 - 0.2 * part[i], wet: i >= flat[0] && i <= flat[1] ? 0 : 0.02 + 0.12 * part[i], part: Math.round(255 * min(1, part[i])), move: 0, grain: 5, strength: 0 })); m.ao = Float32Array.from(ao); m.sun = Float32Array.from(ao, a => 0.45 + 0.5 * a); m.thick = new Float32Array(ao.length).fill(1);
  // (every triangle seen from above)
  for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => 3 * m.idx[t + k]), s = (m.pos[b] - m.pos[a]) * (m.pos[c + 2] - m.pos[a + 2]) - (m.pos[b + 2] - m.pos[a + 2]) * (m.pos[c] - m.pos[a]); if (s > 0) { const q = m.idx[t + 1]; m.idx[t + 1] = m.idx[t + 2]; m.idx[t + 2] = q; } }
  return m;
}
