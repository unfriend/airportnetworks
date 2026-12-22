// The ground of the Earth of All the way in 3 as meshes. Its grid is that of the pictures (earth-bake.mjs): bearings about
// the spot and rings, each wider by one factor, so its cells are square everywhere and as fine, for their distance, at
// 2 km as at 4,000. Of that grid only the corners that show are kept, halving right triangles where the ground bends more
// than so many pixels at the sizes a level is drawn at (after Evans and others, right-triangulated irregular networks),
// round the whole ring and over all rings at once: no level has a crack. All levels share one list of corners; the index
// holds one level after another, each from the outside in, so one draw range is a level, or a level without its middle.
import { heightAt, vOf, rOf } from './earth-bake.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
const { max, min, sin, cos, hypot, exp, atan, PI, sqrt, floor } = Math, TAU = 2 * PI, R = 6371000, N = 2048, S = 512, Q = TAU / N;
const soft = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
// ring 0 of tile row 1 stands 8 km off, where the city's ground meets ours
export const EDGE = 8000, rho = j => 2 * R * Math.tan(EDGE / (2 * R)) * exp((j - S) * Q), away = j => 2 * R * atan(rho(j) / (2 * R));
// the height the ground is drawn at (m over the picnic's plain): the real one near by, twice that from 60 km, gone by 3,500 km
export const drawn = (h, r) => (max(h, 0) - 160) * PL.exag(r) * soft((r - 4500) / 4500) * (1 - soft((r - 1.4e6) / 2.1e6));
// a place on the drawn ground, metres from the foot of the focus: x east, y up, z south
export const spot = (r, a, h, o = []) => { const t = r / R, q = (R + h) * sin(t); o[0] = q * sin(a); o[1] = h * cos(t) - 2 * R * sin(t / 2) ** 2; o[2] = -q * cos(a); return o; };

// rows j0 to j1 of the grid (whole tiles), levels: [{ u: metres a view unit, tris: how many it may have, from: only outside this ring }]
export function ground(dems, j0, j1, levels, unit, say = () => {}) {
  const rows = j1 - j0 + 1, W = N + 1, P = new Float64Array(3 * W * rows), rr = new Float64Array(rows), p = [];
  for (let j = 0; j < rows; j++) { const r = rr[j] = away(j + j0), flat = !dems || r > 3.5e6 || r < 4500; for (let i = 0; i <= N; i++) { const a = i * Q; let h = 0; if (!flat && i < N) { const g = PL.latlon(r * sin(a), r * cos(a)); h = drawn(heightAt(dems, g[0], (g[1] + 540) % 360 - 180, Q * R * sin(r / R) / 111195), r); } else if (!flat) { const k = 3 * j * W; P[k + 3 * N] = P[k]; P[k + 3 * N + 1] = P[k + 1]; P[k + 3 * N + 2] = P[k + 2]; continue; } spot(r, a % TAU, h, p); P.set(p, 3 * (j * W + i)); } }
  // how far each corner lies from the middle of the long side it would split
  const E = new Float32Array(W * rows), id = (i, j) => j * W + i, T = [], depth = 2 * Math.log2(S), one = [];   // one tile's triangles, by level: the ends of the long side
  { let L = [[0, 0, S, S, S, 0], [S, S, 0, 0, 0, S]]; for (let d = 0; d < depth; d++) { one.push(Int16Array.from(L.flat())); const M = []; if (d < depth - 1) for (const [ax, ay, bx, by, cx, cy] of L) { const mx = (ax + bx) / 2, my = (ay + by) / 2; M.push([cx, cy, ax, ay, mx, my], [bx, by, cx, cy, mx, my]); } L = M; } }
  for (let y = 0; y + S < rows; y += S) for (let x = 0; x < N; x += S) T.push([x, y]);
  for (const L of one) for (const [x, y] of T) for (let k = 0; k < L.length; k += 6) { const ai = x + L[k], aj = y + L[k + 1], bi = x + L[k + 2], bj = y + L[k + 3], m = id((ai + bi) / 2, (aj + bj) / 2), a = 3 * id(ai, aj), b = 3 * id(bi, bj); E[m] = hypot(P[3 * m] - (P[a] + P[b]) / 2, P[3 * m + 1] - (P[a + 1] + P[b + 1]) / 2, P[3 * m + 2] - (P[a + 2] + P[b + 2]) / 2); }
  const find = new Int32Array(W * rows + 1).fill(-1), V = [], idx = [], ranges = [], use = k => (find[k] >= 0 ? find[k] : (find[k] = V.push(k) - 1));
  for (const lv of levels) {
    const F = new Float32Array(E.length), w = Float64Array.from(rr, r => 1427 / sqrt(r * r + (1.94 * lv.u) ** 2));
    for (let j = 0; j < rows; j++) for (let i = 0; i <= N; i++) F[id(i, j)] = E[id(i, j)] * w[j];
    for (let d = depth - 2; d >= 0; d--) {   // a corner is wanted at least as much as those its triangles would split at next
      const L = one[d]; for (const [x, y] of T) for (let k = 0; k < L.length; k += 6) { const ax = x + L[k], ay = y + L[k + 1], bx = x + L[k + 2], by = y + L[k + 3], cx = x + L[k + 4], cy = y + L[k + 5], m = id((ax + bx) / 2, (ay + by) / 2), f = max(F[id((ax + cx) / 2, (ay + cy) / 2)], F[id((bx + cx) / 2, (by + cy) / 2)]); if (f > F[m]) F[m] = f; }
      for (let j = 0; j < rows; j++) { const a = id(0, j), b = id(N, j); F[a] = F[b] = max(F[a], F[b]); }   // (the seam's two sides are one line)
    }
    const y0 = lv.from ? S * Math.round(Math.log(lv.from / away(j0)) / Math.log(exp(S * Q))) : 0;
    const cut = (thr, out) => { let n = 0; const go = (ax, ay, bx, by, cx, cy) => { const mx = (ax + bx) / 2, my = (ay + by) / 2; if (Math.abs(ax - cx) + Math.abs(ay - cy) > 1 && F[id(mx, my)] > thr) { go(cx, cy, ax, ay, mx, my); go(bx, by, cx, cy, mx, my); } else { n++; if (out) out.push([id(ax, ay), id(bx, by), id(cx, cy)]); } }; for (const [x, y] of T) if (y >= y0) { go(x, y, x + S, y + S, x + S, y); go(x + S, y + S, x, y, x, y + S); } return n; };
    let lo = .02, hi = 60; for (let q = 0; q < 26; q++) { const m = sqrt(lo * hi); if (cut(m) > lv.tris) lo = m; else hi = m; } const L = []; cut(hi, L);
    const start = idx.length, far = t => max(...t.map(k => floor(k / W))), mid = t => (floor(t[0] / W) + floor(t[1] / W) + floor(t[2] / W)) / 3; L.sort((a, b) => mid(b) - mid(a));
    // from the outside in, and the tile row inside the city's edge last
    const inner = L.filter(t => far(t) + j0 <= S), outer = L.filter(t => far(t) + j0 > S); for (const t of outer) idx.push(...t.map(use)); const hole = idx.length; for (const t of inner) idx.push(...t.map(use));
    if (j0 === 0 && !lv.from) { const ring = [...new Set(L.flat().filter(k => k < W))].sort((a, b) => a - b), c = use(W * rows); for (let i = 0; i + 1 < ring.length; i++) idx.push(use(ring[i]), use(ring[i + 1]), c); }
    if (lv.cap) { const o = (rows - 1) * W, ring = [...new Set(L.flat().filter(k => k >= o))].sort((a, b) => a - b), c = use(W * rows); for (let i = 0; i + 1 < ring.length; i++) idx.push(use(ring[i + 1]), use(ring[i]), c); }
    ranges.push({ start, hole: hole - start, count: idx.length - start }); say(`level for ${(lv.u / 1000).toFixed(0)} km a unit: ${(idx.length - start) / 3} triangles, off by ${hi.toFixed(2)} px at most`);
  }
  // the corners: their places, the way up there, where the pictures hold them
  const n = V.length, pos = new Float32Array(3 * n), nrm = new Float32Array(3 * n), uv = new Float32Array(2 * n), cap = levels[0].cap;
  V.forEach((k, v) => { let q, r, u, w; if (k === W * rows) { q = cap ? [0, -2 * R, 0] : [0, 0, 0]; r = cap ? PI * R : 0; u = .5; w = cap ? 1 : 0; } else { const j = floor(k / W); q = [P[3 * k], P[3 * k + 1], P[3 * k + 2]]; r = rr[j]; u = (k - j * W) / N; w = min(1, max(0, vOf(r))); }
    // (places held to a two-thousandth of a pixel: the zeros past that pack to nothing)
    const g = 2 ** floor(Math.log2(max(300, r) * 2e-6)); for (let c = 0; c < 3; c++) pos[3 * v + c] = Math.round(q[c] / g) * g / unit; const l = hypot(q[0], q[1] + R, q[2]); nrm[3 * v] = q[0] / l; nrm[3 * v + 1] = (q[1] + R) / l; nrm[3 * v + 2] = q[2] / l; uv[2 * v] = u; uv[2 * v + 1] = w; });
  // (each triangle faces up)
  for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map(v => 3 * v), x1 = pos[b] - pos[a], y1 = pos[b + 1] - pos[a + 1], z1 = pos[b + 2] - pos[a + 2], x2 = pos[c] - pos[a], y2 = pos[c + 1] - pos[a + 1], z2 = pos[c + 2] - pos[a + 2]; if ((y1 * z2 - z1 * y2) * nrm[a] + (z1 * x2 - x1 * z2) * nrm[a + 1] + (x1 * y2 - y1 * x2) * nrm[a + 2] < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; } }
  say(`${n} corners for all levels`);
  // how high the ground of a level is drawn at a place (m east and north): its triangles laid on the grid, each corner's height between them
  const tops = {}, face = Array.from({ length: n }, (_, v) => V[v]), top = (l, e, no) => {
    let T = tops[l]; if (!T) { T = tops[l] = new Float32Array(W * rows).fill(-1e9); const hh = k => hypot(P[3 * k], P[3 * k + 1] + R, P[3 * k + 2]) - R, q = ranges[l]; for (let t = q.start; t < q.start + q.count; t += 3) { const K = [idx[t], idx[t + 1], idx[t + 2]].map(v => face[v]); if (K.includes(W * rows)) continue; const x = K.map(k => k % W), y = K.map(k => floor(k / W)), h = K.map(hh), D = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2]); if (!D) continue; for (let j = min(...y); j <= max(...y); j++) for (let i = min(...x); i <= max(...x); i++) { const a = ((y[1] - y[2]) * (i - x[2]) + (x[2] - x[1]) * (j - y[2])) / D, b = ((y[2] - y[0]) * (i - x[2]) + (x[0] - x[2]) * (j - y[2])) / D, c = 1 - a - b; if (a > -1e-6 && b > -1e-6 && c > -1e-6) T[j * W + i] = a * h[0] + b * h[1] + c * h[2]; } } }
    const j = min(rows - 1.001, max(0, Math.log(2 * R * Math.tan(hypot(e, no) / (2 * R)) / rho(j0)) / Q)), i = ((Math.atan2(e, no) / Q) % N + N) % N, a = floor(i), b = floor(j), f = i - a, g = j - b, k = b * W + a, v = (T[k] * (1 - f) + T[k + 1] * f) * (1 - g) + (T[k + W] * (1 - f) + T[k + W + 1] * f) * g; return v < -1e6 ? 0 : v;
  };
  return { mesh: plain({ pos, nrm, uv, idx }), ranges, top };
}
// the kit's mesh of bare arrays: white, dry, in the open; `patched`: the packer keeps the index in the order it stands
export function plain({ pos, nrm, uv, idx, kind }) { const n = pos.length / 3, f = (k, v) => new Float32Array(k * n).fill(v); return { pos, nrm, uv, idx: Uint32Array.from(idx), col: f(3, 1), rough: f(1, 1), ao: f(1, 1), sun: f(1, 1), thick: f(1, 0), kind: kind || new Uint8Array(4 * n), patched: true, thickMax: 1 }; }
