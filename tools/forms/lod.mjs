// Levels of one model that nest and flow into each other: each coarser level's vertices are some of the finer one's, and
// every fine vertex knows its place on the next coarser level (from, fromN), where it starts when the finer level comes in.
// Places and normals are the maker's own on every level; the coarser levels' paint and shade are fitted to the finer one's
import { decimate } from './qem.mjs';
import { count, at, put, tris, clone, picked } from './mesh.mjs';
import { build } from './bvh.mjs';
import { norm, dot, cross, sub } from './math.mjs';

// levels(m, [{ tris, px }, ..]) -> [Mesh], finest first. A level's own `weight(p, n, i, m)` (or the one given) says where a
// mistake costs more; paint: see decimate. A level may also bring its own mesh
// ({ mesh }), made by hand: it is taken as it is; or keep(part, pig) -> false leaves triangles out from there on
// (what lies inside, what no eye sees): in the finer level they grow out of what is left
export function levels(m, list, { weight, minDot, paint, morph = true } = {}) {
  const out = [], hid = []; let cur = m;
  list.forEach((l, i) => { let q = l.mesh || null; if (!q && l.keep) { const on = new Uint8Array(count(cur)), I = cur.idx.filter((v, j) => { const w = cur.idx[j - j % 3], k = l.keep(cur.kind[4 * w], cur.pig ? cur.pig[w] : 0); if (k) on[v] = 1; return k; }); if (i) hid[i - 1] = v => !on[v]; cur = picked(cur, I); } if (!q) { q = decimate(cur, l.tris, l.weight || weight, { minDot, paint }); if (!i && q.idx.length === m.idx.length) q = Object.assign(clone(m), { map: q.map }); } out.push(q); cur = q; });
  for (let i = 0; i + 1 < out.length; i++) { const on = []; if (morph || out[i + 1].map) onto(out[i], out[i + 1], on, hid[i]); if (out[i + 1].map) fit(out[i], out[i + 1], on); if (!morph) { delete out[i].from; delete out[i].fromN; } }
  return out;
}
// each vertex of `fine` gets its place on `coarse` (the nearest whose side it shares) and the direction there. What the
// coarse level has not (hidden(v), or else a part it does not know: it lies inside) starts a little under the skin, or the two would flicker
export function onto(fine, coarse, on = null, hidden) {
  const B = build(coarse), n = count(fine), has = new Set(coarse.kind.filter((_, i) => i % 4 === 0)), deep = 0.03 * B.size; fine.from = new Float64Array(3 * n); fine.fromN = new Float32Array(3 * n);
  const F = tris(coarse), N = new Float32Array(3 * F); for (let f = 0; f < F; f++) { const s = [0, 0, 0]; for (let k = 0; k < 3; k++) { const q = at(coarse.nrm, coarse.idx[3 * f + k]); for (let e = 0; e < 3; e++) s[e] += q[e]; } put(N, f, norm(s)); }
  for (let i = 0; i < n; i++) {
    const p = at(fine.pos, i), d = at(fine.nrm, i), q = B.closest(p, Infinity, f => N[3 * f] * d[0] + N[3 * f + 1] * d[1] + N[3 * f + 2] * d[2] > 0) || B.closest(p), v = B.face(q.f).v; if (on) on.push(v[0], v[1], v[2], q.w[0], q.w[1], q.w[2]);
    let p1 = q.p; if (hidden ? hidden(i) : !has.has(fine.kind[4 * i])) { const f = norm(cross(...[1, 2].map(k => sub(at(coarse.pos, v[k]), at(coarse.pos, v[0]))))), e = 1e-3 * deep, w = B.ray(p1[0] - f[0] * e, p1[1] - f[1] * e, p1[2] - f[2] * e, -f[0], -f[1], -f[2], 4 * deep, false); p1 = p1.map((x, k) => x - f[k] * Math.min(deep, w / 2)); }
    put(fine.from, i, p1); const t = [0, 1, 2].map(k => v.reduce((s, e, j) => s + coarse.nrm[3 * e + k] * q.w[j], 0)); put(fine.fromN, i, dot(t, t) > 0 ? norm(t) : d);
  }
  return fine;
}
// the paint, shade and thickness of `coarse` set so that, spread over its few large faces, they come as near as they can to
// `fine`'s (least squares, a few rounds): a stripe thinner than a face becomes a paler patch, not a star, and nothing
// changes colour when the levels change. on: three vertices of coarse and their shares, for each vertex of fine (onto)
export function fit(fine, coarse, on, rounds = 8) {
  const n = count(fine), k = count(coarse), area = new Float64Array(n), W = new Float64Array(k), use = new Uint8Array(n);
  for (let f = 0; f < fine.idx.length; f += 3) { const v = [0, 1, 2].map(j => fine.idx[f + j]), [a, b, c] = v.map(i => at(fine.pos, i)), u = [0, 1, 2].map(j => b[j] - a[j]), w = [0, 1, 2].map(j => c[j] - a[j]), A = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]); for (const i of v) area[i] += A; }
  for (let i = 0; i < n; i++) { use[i] = area[i] > 0 && [0, 1, 2].every(j => coarse.kind[4 * on[6 * i + j]] === fine.kind[4 * i]) ? 1 : 0; if (use[i]) for (let j = 0; j < 3; j++) W[on[6 * i + j]] += area[i] * on[6 * i + 3 + j]; }
  for (const [name, per] of [['col', 3], ['rough', 1], ['ao', 1], ['sun', 1], ['thick', 1]]) {
    const X = coarse[name], Y = fine[name]; if (!X || !Y) continue; const D = new Float64Array(X.length), top = name === 'thick' ? Infinity : 1;
    for (let q = 0; q < rounds; q++) {
      D.fill(0); for (let i = 0; i < n; i++) if (use[i]) for (let c = 0; c < per; c++) { let e = Y[per * i + c]; for (let j = 0; j < 3; j++) e -= X[per * on[6 * i + j] + c] * on[6 * i + 3 + j]; for (let j = 0; j < 3; j++) D[per * on[6 * i + j] + c] += e * area[i] * on[6 * i + 3 + j]; }
      for (let v = 0; v < k; v++) if (W[v] > 0) for (let c = 0; c < per; c++) X[per * v + c] = Math.min(top, Math.max(0, X[per * v + c] + D[per * v + c] / W[v]));
    }
  }
  return coarse;
}
