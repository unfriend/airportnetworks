// A static mesh in clusters of 32 triangles, each a small patch, stored so that what the story lets go first is last. A
// frame draws a prefix: the clusters whose Zout lies under Z.
import { picked, at } from './mesh.mjs';

const LEAF = 32;
// the triangles O (a list of numbers) as patches of 32, halved along the longest side at a multiple of 32; a number a
// triangle (key) keeps patches of like keys together
function patches(m, O, key) {
  const n = m.idx.length / 3, C = new Float64Array(4 * n), out = []; let lo = 1 / 0, hi = -1 / 0, size = 0;
  for (let f = 0; f < n; f++) { for (let k = 0; k < 3; k++) { C[4 * f + k] = (m.pos[3 * m.idx[3 * f] + k] + m.pos[3 * m.idx[3 * f + 1] + k] + m.pos[3 * m.idx[3 * f + 2] + k]) / 3; size = Math.max(size, Math.abs(C[4 * f + k])); } if (key) { lo = Math.min(lo, key[f]); hi = Math.max(hi, key[f]); } }
  if (key && hi > lo) for (let f = 0; f < n; f++) C[4 * f + 3] = (key[f] - lo) / (hi - lo) * size * 2;
  (function cut(s, e) {
    if (e - s <= LEAF) { if (e > s) out.push(O.slice(s, e)); return; }
    const a = [1 / 0, 1 / 0, 1 / 0, 1 / 0], b = [-1 / 0, -1 / 0, -1 / 0, -1 / 0]; for (let i = s; i < e; i++) for (let k = 0; k < 4; k++) { const v = C[4 * O[i] + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; }
    let ax = 0; for (let k = 1; k < 4; k++) if (b[k] - a[k] > b[ax] - a[ax]) ax = k;
    O.subarray(s, e).sort((x, y) => C[4 * x + ax] - C[4 * y + ax] || x - y);
    const h = s + Math.max(1, Math.floor((e - s) / LEAF / 2)) * LEAF; cut(s, h); cut(h, e);
  })(0, O.length);
  return out;
}
// clusters(m, leaveOf) -> Mesh: leaveOf(p, n, i) gives the Z at which the vertex may go (99: at once; -99: it stays); a
// cluster goes with its last vertex. Without leaveOf only the patches are made. m.leave: Zout, one a cluster
export function clusters(m, leaveOf) {
  const n = m.idx.length / 3; let O = Int32Array.from({ length: n }, (_, i) => i), key = null, end = null;
  if (leaveOf) {
    const z = new Float64Array(m.pos.length / 3); for (let i = 0; i < z.length; i++) z[i] = leaveOf(at(m.pos, i), at(m.nrm, i), i);
    key = new Float64Array(n); for (let f = 0; f < n; f++) key[f] = Math.min(z[m.idx[3 * f]], z[m.idx[3 * f + 1]], z[m.idx[3 * f + 2]]);
    // (the one short cluster is the last, so it holds the triangles that go first)
    O.sort((a, b) => key[a] - key[b] || a - b); const w = n - n % LEAF; end = O.slice(w); O = O.slice(0, w);
  }
  let L = patches(m, O, key).map(l => [l, key ? Math.min(...Array.from(l, f => key[f])) : 0]);
  if (key) { L = L.map((l, i) => [...l, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]); if (end.length) L.push([end, Math.min(...Array.from(end, f => key[f]))]); }
  const T = new Uint32Array(m.idx.length); let o = 0; for (const [l] of L) for (const f of l) { T.set(m.idx.subarray(3 * f, 3 * f + 3), o); o += 3; }
  const out = picked(m, T); delete out.keep; if (key) out.leave = Float32Array.from(L.map(q => q[1])); return out;
}
