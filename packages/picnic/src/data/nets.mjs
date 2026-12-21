// Sparse surface nets (our own code): the surface of a field as a mesh, sampled only near it. The box is cut into coarse
// cells (the fine cell times 2^levels); a coarse cell is kept where its pruned field (sdf.mjs prune) can reach zero, then
// halved again and again, keeping only the halves the surface can pass through, down to the fine cells. Each fine cell the
// surface crosses gets one vertex (the mean of its edges' crossings, then moved onto the surface along the gradient); each
// fine edge the surface crosses gives a quad of the four cells round it, wound so it faces outwards, split along its
// shorter diagonal. skip(c, hd) may leave out whole cells (skin wholly under cloth). A cell is kept while its centre's
// value is within lip x its half diagonal of zero: a field steeper than lip would lose cells the surface crosses (holes).
import { prune, compile, gradient } from './sdf.mjs';

export function nets(root, box, h, opts = {}) {
  const levels = opts.levels || 3, H = h * (1 << levels), skip = opts.skip || null, LIP = opts.lip || 1.3;   // (lip: how steep the field may be; a displaced one, hair or knit, is steeper than a distance)
  const o = box[0].map((v, i) => Math.floor(v / H) * H), N = box[1].map((v, i) => Math.ceil((v - o[i]) / H));
  const NF = N.map(n => n << levels);   // fine cells a side
  if (NF[0] >= 4096 || NF[1] >= 4096 || NF[2] >= 4096) throw new Error('nets: box too large for the key');
  const key = (i, j, k) => i + 4096 * (j + 4096 * k);
  const val = new Map(), cellF = new Map(), cells = [];
  const fFull = compile(root);
  // walk the coarse cells, then halve
  function walk(i, j, k, size, f, lvl) {
    const s = size * h, c = [o[0] + (i + size / 2) * h, o[1] + (j + size / 2) * h, o[2] + (k + size / 2) * h], hd = s * 0.8661;
    if (skip && skip(c, hd)) return;
    if (lvl === 0) {
      const v = f(c[0], c[1], c[2]);
      if (Math.abs(v) > LIP * hd) return;
      const kk = key(i, j, k); cells.push(kk); cellF.set(kk, f); return;
    }
    let g = f;
    if (lvl === levels) {
      const pr = prune(root, c, hd);
      if (pr.lo > 0 || pr.hi < 0) return;
      g = compile(pr.n);
    }
    const v = g(c[0], c[1], c[2]);
    if (Math.abs(v) > LIP * hd) return;
    const hs = size >> 1;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let d = 0; d < 2; d++) walk(i + a * hs, j + b * hs, k + d * hs, hs, g, lvl - 1);
  }
  const S = 1 << levels;
  for (let a = 0; a < N[0]; a++) for (let b = 0; b < N[1]; b++) for (let d = 0; d < N[2]; d++) walk(a * S, b * S, d * S, S, fFull, levels);
  // the corners' values (each once)
  const corner = (i, j, k, f) => { const kk = key(i, j, k); let v = val.get(kk); if (v === undefined) { v = f(o[0] + i * h, o[1] + j * h, o[2] + k * h); if (v === 0) v = 1e-9; val.set(kk, v); } return v; };
  const vid = new Map(), P = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float64Array(8);
  for (const kk of cells) {
    const i = kk % 4096, j = Math.floor(kk / 4096) % 4096, k = Math.floor(kk / 16777216), f = cellF.get(kk);
    let neg = 0;
    for (let q = 0; q < 8; q++) { cv[q] = corner(i + (q & 1), j + ((q >> 1) & 1), k + ((q >> 2) & 1), f); if (cv[q] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      const ax = a & 1, ay = (a >> 1) & 1, az = (a >> 2) & 1, bx = b & 1, by = (b >> 1) & 1, bz = (b >> 2) & 1;
      sx += ax + (bx - ax) * t; sy += ay + (by - ay) * t; sz += az + (bz - az) * t; n++;
    }
    let x = o[0] + (i + sx / n) * h, y = o[1] + (j + sy / n) * h, z = o[2] + (k + sz / n) * h;
    // onto the surface: two steps along the gradient, never more than half a cell from where it was
    const x0 = x, y0 = y, z0 = z;
    for (let it = 0; it < 2; it++) { const d = f(x, y, z), g = gradient(f, x, y, z, h * 0.25); x -= d * g[0]; y -= d * g[1]; z -= d * g[2]; }
    const dd = Math.hypot(x - x0, y - y0, z - z0); if (dd > h * 0.5) { const s = h * 0.5 / dd; x = x0 + (x - x0) * s; y = y0 + (y - y0) * s; z = z0 + (z - z0) * s; }
    vid.set(kk, P.length / 3); P.push(x, y, z);
  }
  // the quads
  const T = [], V = (i, j, k) => vid.get(key(i, j, k));
  const quad = (a, b, c, d, out) => {
    if (a === undefined || b === undefined || c === undefined || d === undefined) return;
    if (!out) { const t = b; b = d; d = t; }
    const d02 = (P[3 * a] - P[3 * c]) ** 2 + (P[3 * a + 1] - P[3 * c + 1]) ** 2 + (P[3 * a + 2] - P[3 * c + 2]) ** 2;
    const d13 = (P[3 * b] - P[3 * d]) ** 2 + (P[3 * b + 1] - P[3 * d + 1]) ** 2 + (P[3 * b + 2] - P[3 * d + 2]) ** 2;
    if (d02 <= d13) T.push(a, b, c, a, c, d); else T.push(a, b, d, b, c, d);
  };
  for (const kk of vid.keys()) {
    const i = kk % 4096, j = Math.floor(kk / 4096) % 4096, k = Math.floor(kk / 16777216);
    const v0 = val.get(kk);
    const vx = val.get(key(i + 1, j, k)), vy = val.get(key(i, j + 1, k)), vz = val.get(key(i, j, k + 1));
    if (vx !== undefined && (v0 < 0) !== (vx < 0)) quad(V(i, j - 1, k - 1), V(i, j, k - 1), V(i, j, k), V(i, j - 1, k), v0 < 0);
    if (vy !== undefined && (v0 < 0) !== (vy < 0)) quad(V(i - 1, j, k - 1), V(i - 1, j, k), V(i, j, k), V(i, j, k - 1), v0 < 0);
    if (vz !== undefined && (v0 < 0) !== (vz < 0)) quad(V(i - 1, j - 1, k), V(i, j - 1, k), V(i, j, k), V(i - 1, j, k), v0 < 0);
  }
  // drop the vertices no triangle uses
  const used = new Int32Array(P.length / 3).fill(-1), P2 = [];
  for (let q = 0; q < T.length; q++) { const v = T[q]; if (used[v] < 0) { used[v] = P2.length / 3; P2.push(P[3 * v], P[3 * v + 1], P[3 * v + 2]); } T[q] = used[v]; }
  return { pos: Float64Array.from(P2), tri: Uint32Array.from(T), cells: cells.length };
}
