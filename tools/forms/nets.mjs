// Surface nets, sampled only near the surface: a field (field.mjs) as a closed mesh. The box is cut into coarse cells; a
// coarse cell is kept where its pruned tree can reach zero, then halved down to the fine cells. Each fine cell the surface
// crosses gets one vertex, pulled onto the field; each crossed edge gives a quad. Lifted from the picnic's nets.mjs.
import { prune, compile, gradient, prims, boxOf } from './field.mjs';
import { mesh } from './mesh.mjs';

// surface(node, { box: [lo, hi], cell, project: 2 }) -> Mesh. box: its primitives' own when left out. cell: the fine
// cells' side (nothing thinner than two of them survives). Also: levels 3 (coarse cells of 2^levels fine ones), lip (how
// steep the field may be, 1.3 or its primitives' own; more for a displaced one, or cells are lost and it has holes), skip(c, hd) (cells to leave
// out), parts: a list of tags, each vertex's kind[0] the number of its nearest primitive's tag; each: true for a hard
// union: one closed skin a branch, kind[0] its number.
export function surface(node, o = {}) {
  if (o.each && node.k === 'u') {
    const list = node.ch.map((n, i) => { const m = surface(n, { ...o, each: false, box: undefined }); for (let v = 0; v < m.kind.length; v += 4) m.kind[v] = i; return m; });
    return join(list);
  }
  const h = o.cell, levels = o.levels || 3, H = h * (1 << levels), LP = o.lip || Math.max(1.3, ...prims(node).map(p => p.lip || 0)), box = o.box || boxOf(node, h * 2), steps = o.project === undefined ? 2 : o.project;
  if (!h) throw new Error('surface: give the cell');
  if (!box) throw new Error('surface: a solid without an end needs a box');
  const O = box[0].map(v => Math.floor(v / H) * H), N = box[1].map((v, i) => Math.ceil((v - O[i]) / H)), NF = N.map(n => n << levels);
  if (Math.max(...NF) >= 4096) throw new Error('surface: over 4096 cells a side');
  const key = (i, j, k) => i + 4096 * (j + 4096 * k), val = new Map(), cellF = new Map(), cells = [];
  function walk(i, j, k, size, f, lvl) {
    const c = [O[0] + (i + size / 2) * h, O[1] + (j + size / 2) * h, O[2] + (k + size / 2) * h], hd = size * h * 0.8661;
    if (o.skip && o.skip(c, hd)) return;
    let g = f;
    if (lvl === levels) { const p = prune(node, c, hd); if (p.lo > 0 || p.hi < 0) return; g = compile(p.n); }
    if (Math.abs(g(c[0], c[1], c[2])) > LP * hd) return;
    if (lvl === 0) { const q = key(i, j, k); cells.push(q); cellF.set(q, g); return; }
    const s = size >> 1;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let d = 0; d < 2; d++) walk(i + a * s, j + b * s, k + d * s, s, g, lvl - 1);
  }
  const S = 1 << levels;
  for (let a = 0; a < N[0]; a++) for (let b = 0; b < N[1]; b++) for (let d = 0; d < N[2]; d++) walk(a * S, b * S, d * S, S, null, levels);
  const corner = (i, j, k, f) => { const q = key(i, j, k); let v = val.get(q); if (v === undefined) { v = f(O[0] + i * h, O[1] + j * h, O[2] + k * h) || 1e-12; val.set(q, v); } return v; };
  const vid = new Map(), P = [], nrm = [], cv = new Float64Array(8), E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  for (const q of cells) {
    const i = q % 4096, j = Math.floor(q / 4096) % 4096, k = Math.floor(q / 16777216), f = cellF.get(q); let neg = 0;
    for (let c = 0; c < 8; c++) { cv[c] = corner(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1), f); if (cv[c] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let e = 0; e < 24; e += 2) {
      const a = E[e], b = E[e + 1]; if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; n++;
    }
    let p = [O[0] + (i + sx / n) * h, O[1] + (j + sy / n) * h, O[2] + (k + sz / n) * h]; const p0 = p;
    for (let s = 0; s < steps; s++) { const d = f(p[0], p[1], p[2]), g = gradient(f, p, h * 0.2); p = [p[0] - d * g[0], p[1] - d * g[1], p[2] - d * g[2]]; }
    const dd = Math.hypot(p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]); if (dd > h * 0.55) p = p0.map((v, c) => v + (p[c] - v) * h * 0.55 / dd);   // (never past half a cell)
    vid.set(q, P.length / 3); P.push(p[0], p[1], p[2]); nrm.push(...gradient(f, p, h * 0.35));
  }
  const T = [], V = (i, j, k) => vid.get(key(i, j, k)), d2 = (a, b) => (P[3 * a] - P[3 * b]) ** 2 + (P[3 * a + 1] - P[3 * b + 1]) ** 2 + (P[3 * a + 2] - P[3 * b + 2]) ** 2;
  let lost = 0;
  const quad = (a, b, c, d, out) => {
    if (a === undefined || b === undefined || c === undefined || d === undefined) { lost++; return; }
    if (!out) { const t = b; b = d; d = t; }
    if (d2(a, c) <= d2(b, d)) T.push(a, b, c, a, c, d); else T.push(a, b, d, b, c, d);
  };
  for (const q of vid.keys()) {
    const i = q % 4096, j = Math.floor(q / 4096) % 4096, k = Math.floor(q / 16777216), v0 = val.get(q), vx = val.get(key(i + 1, j, k)), vy = val.get(key(i, j + 1, k)), vz = val.get(key(i, j, k + 1));
    if (vx !== undefined && (v0 < 0) !== (vx < 0)) quad(V(i, j - 1, k - 1), V(i, j, k - 1), V(i, j, k), V(i, j - 1, k), v0 < 0);
    if (vy !== undefined && (v0 < 0) !== (vy < 0)) quad(V(i - 1, j, k - 1), V(i - 1, j, k), V(i, j, k), V(i, j, k - 1), v0 < 0);
    if (vz !== undefined && (v0 < 0) !== (vz < 0)) quad(V(i - 1, j - 1, k), V(i, j - 1, k), V(i, j, k), V(i - 1, j, k), v0 < 0);
  }
  if (lost && !o.skip && !o.box) throw new Error(`surface: ${lost} holes: the field is steeper than lip ${LP} allows, or a primitive leaves its ball`);
  const used = new Int32Array(P.length / 3).fill(-1), P2 = [], N2 = [];
  for (let q = 0; q < T.length; q++) { const v = T[q]; if (used[v] < 0) { used[v] = P2.length / 3; P2.push(P[3 * v], P[3 * v + 1], P[3 * v + 2]); N2.push(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]); } T[q] = used[v]; }
  const m = mesh(P2, T, { nrm: N2 });
  if (o.parts) { const L = prims(node).filter(p => o.parts.includes(p.tag)); for (let v = 0; v < P2.length / 3; v++) { let b = 1e9, t = 0; for (const p of L) { const d = p.f(P2[3 * v], P2[3 * v + 1], P2[3 * v + 2]); if (d < b) { b = d; t = o.parts.indexOf(p.tag); } } m.kind[4 * v] = t; } }
  return m;
}
import { merge as join } from './join.mjs';
