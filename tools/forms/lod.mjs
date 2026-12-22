// Levels of one model that nest and flow into each other: each coarser level's vertices are some of the finer one's, and
// every fine vertex knows its place on the next coarser level (from, fromN), where it starts when the finer level comes in.
import { decimate } from './qem.mjs';
import { count, at, put, tris, clone, picked } from './mesh.mjs';
import { build } from './bvh.mjs';
import { norm, dot } from './math.mjs';

// levels(m, [{ tris, px }, ..]) -> [Mesh], finest first. A level's own `weight(p, n, i, m)` (or the one given) says where a
// mistake costs more. A level may also bring its own mesh
// ({ mesh }), made by hand: it is taken as it is; or keep(part, pig) -> false leaves triangles out from there on
// (what lies inside, what no eye sees): in the finer level they grow out of what is left
export function levels(m, list, { weight, minDot, morph = true } = {}) {
  const out = []; let cur = m;
  list.forEach((l, i) => { let q = l.mesh || null; if (!q && l.keep) cur = Object.assign(picked(cur, cur.idx.filter((v, j) => l.keep(cur.kind[4 * cur.idx[j - j % 3]], cur.pig ? cur.pig[cur.idx[j - j % 3]] : 0)))); if (!q) { q = decimate(cur, l.tris, l.weight || weight, { minDot }); if (!i && q.idx.length === m.idx.length) q = Object.assign(clone(m), { map: q.map }); } out.push(q); cur = q; });
  if (morph) for (let i = 0; i + 1 < out.length; i++) onto(out[i], out[i + 1]);
  return out;
}
// each vertex of `fine` gets its place on `coarse` (the nearest whose side it shares) and the direction there
export function onto(fine, coarse) {
  const B = build(coarse), n = count(fine); fine.from = new Float64Array(3 * n); fine.fromN = new Float32Array(3 * n);
  const F = tris(coarse), N = new Float32Array(3 * F); for (let f = 0; f < F; f++) { const s = [0, 0, 0]; for (let k = 0; k < 3; k++) { const q = at(coarse.nrm, coarse.idx[3 * f + k]); for (let e = 0; e < 3; e++) s[e] += q[e]; } put(N, f, norm(s)); }
  for (let i = 0; i < n; i++) {
    const p = at(fine.pos, i), d = at(fine.nrm, i), q = B.closest(p, Infinity, f => N[3 * f] * d[0] + N[3 * f + 1] * d[1] + N[3 * f + 2] * d[2] > 0) || B.closest(p), v = B.face(q.f).v;
    put(fine.from, i, q.p); const t = [0, 1, 2].map(k => v.reduce((s, e, j) => s + coarse.nrm[3 * e + k] * q.w[j], 0)); put(fine.fromN, i, dot(t, t) > 0 ? norm(t) : d);
  }
  return fine;
}
