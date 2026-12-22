// The person's workshop: what the kit has not: a mesh cut clean along a line, a hem, folds of cloth, a strip between two
// skins of one form. Millimetres of the body's frame P throughout (person-body.mjs).
import { add, sub, mul, mad, dot, cross, norm, dist, clamp, mix, smooth, mix3 } from '../../../../tools/forms/math.mjs';
import { PER, count, at, put, mesh, picked, normals } from '../../../../tools/forms/mesh.mjs';
import { merge, rims, sew } from '../../../../tools/forms/join.mjs';
import { build } from '../../../../tools/forms/bvh.mjs';

// cut(m, g) -> [inside, outside]: the mesh cut where g(p, i) = 0 (inside: g < 0); both sides have the very same points there
export function cut(m, g) {
  const n = count(m), D = new Float64Array(n), E = m.idx, near = new Float64Array(n).fill(Infinity); for (let i = 0; i < n; i++) D[i] = g(at(m.pos, i), i);
  // (a corner that all but lies on the line is put on it: no slivers)
  for (let f = 0; f < E.length; f += 3) for (let k = 0; k < 3; k++) { const a = E[f + k], b = E[f + (k + 1) % 3]; if ((D[a] < 0) !== (D[b] < 0)) { const l = Math.abs(D[a] - D[b]); near[a] = Math.min(near[a], l); near[b] = Math.min(near[b], l); } }
  const M = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice() }, nb = new Map();
  for (let f = 0; f < E.length; f += 3) for (let k = 0; k < 3; k++) { const a = E[f + k], b = E[f + (k + 1) % 3]; for (const [x, y] of [[a, b], [b, a]]) if ((D[x] < 0) !== (D[y] < 0) && Math.abs(D[x]) < 0.18 * near[x] && !nb.has(x)) nb.set(x, y); }
  for (const [x, y] of nb) { const t = D[x] / (D[x] - D[y]); put(M.pos, x, mix3(at(m.pos, x), at(m.pos, y), t)); } for (const x of nb.keys()) D[x] = 0;
  const key = new Map(), extra = [], mid = (a, b) => { const k = a < b ? a * n + b : b * n + a; let i = key.get(k); if (i === undefined) { i = n + extra.length; extra.push(a < b ? [a, b, D[a] / (D[a] - D[b])] : [b, a, D[b] / (D[b] - D[a])]); key.set(k, i); } return i; }, S = [[], []];
  for (let f = 0; f < E.length; f += 3) {
    const v = [E[f], E[f + 1], E[f + 2]], s = v.map(i => Math.sign(D[i])); if (!s.some(x => x > 0)) { S[0].push(...v); continue; } if (!s.some(x => x < 0)) { S[1].push(...v); continue; }
    const z = s.indexOf(0); if (z >= 0) { const [a, b, c] = [v[z], v[(z + 1) % 3], v[(z + 2) % 3]], p = mid(b, c); S[D[b] < 0 ? 0 : 1].push(a, b, p); S[D[c] < 0 ? 0 : 1].push(a, p, c); continue; }
    const k = s.filter(x => x < 0).length === 1 ? s.indexOf(-1) : s.indexOf(1), [a, b, c] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]], p = mid(a, b), q = mid(a, c), o = D[a] < 0 ? 0 : 1; S[o].push(a, p, q); S[1 - o].push(p, b, c, p, c, q);
  }
  const all = {}; for (const k in M) if (k in PER && M[k]) { const p = PER[k], a = all[k] = new M[k].constructor(p * (n + extra.length)); a.set(M[k]); extra.forEach(([i, j, t], e) => { for (let c = 0; c < p; c++) a[p * (n + e) + c] = k === 'kind' ? M[k][p * i + c] : M[k][p * i + c] * (1 - t) + M[k][p * j + c] * t; }); }
  return S.map(T => { all.idx = Uint32Array.from(T); const o = picked(all, all.idx); delete o.keep; return o; });
}
// the largest pieces of a mesh alone (what a cut left over goes)
export function whole(m, least = 0.05) {
  const n = count(m), g = Int32Array.from({ length: n }, (_, i) => i), top = i => { while (g[i] !== i) { g[i] = g[g[i]]; i = g[i]; } return i; }; for (let f = 0; f < m.idx.length; f += 3) { const a = top(m.idx[f]); g[top(m.idx[f + 1])] = a; g[top(m.idx[f + 2])] = a; }
  const c = new Map(); for (let f = 0; f < m.idx.length; f += 3) { const k = top(m.idx[f]); c.set(k, (c.get(k) || 0) + 1); } const most = Math.max(...c.values()), o = picked(m, m.idx.filter((v, j) => c.get(top(m.idx[j - j % 3])) >= least * most)); delete o.keep; return o;
}
// hem(m, loop, ..) -> Mesh: the edge of a cloth rolled over (r: half its thickness there) and its inner side, going back `deep`
export function hem(m, loop, { r = 1.6, thick = 1.4, deep = 28, rows = 4 }) {
  const B = build(m), n = loop.length; { let s = 0; for (let i = 0; i < n; i += 3) { const p = at(m.pos, loop[i]), e = norm(cross(sub(at(m.pos, loop[(i + 1) % n]), at(m.pos, loop[(i + n - 1) % n])), at(m.nrm, loop[i]))); s += dist(B.closest(mad(p, e, 4)).p, mad(p, e, 4)) - dist(B.closest(mad(p, e, -4)).p, mad(p, e, -4)); } if (s < 0) loop = loop.slice().reverse(); }
  const P = loop.map(i => at(m.pos, i)), N = loop.map(i => at(m.nrm, i)); let e = P.map((p, i) => norm(cross(sub(P[(i + 1) % n], P[(i + n - 1) % n]), N[i])));
  for (let q = 0; q < 6; q++) e = e.map((v, i) => norm(add(mul(v, 2), add(e[(i + 1) % n], e[(i + n - 1) % n]))));
  const pos = [], nrm = [], R = [], push = (p, v) => { pos.push(...p); nrm.push(...v); }, row = fn => { P.forEach((p, i) => { const [q, v] = fn(p, i); push(q, v); }); R.push(R.length); };
  row((p, i) => [p, N[i]]); for (let k = 1; k <= rows; k++) { const w = k / rows * Math.PI; row((p, i) => [mad(mad(p, e[i], r * Math.sin(w)), N[i], r * (Math.cos(w) - 1)), norm(add(mul(N[i], Math.cos(w)), mul(e[i], Math.sin(w))))]); }
  for (const s of [0.18, 0.5, 1]) row((p, i) => { const q = B.closest(mad(p, e[i], -s * deep)), v = B.face(q.f).v, M = norm([0, 1, 2].map(c => v.reduce((a, x, j) => a + m.nrm[3 * x + c] * q.w[j], 0))); return [mad(q.p, M, -(s < 0.3 ? mix(2 * r, thick, 0.5) : thick)), mul(M, -1)]; });
  const T = []; for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; T.push(b, a, a + n, b, a + n, b + n); }
  { let s = 0; for (let f = 0; f < T.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => at(pos, T[f + k])); s += dot(cross(sub(b, a), sub(c, a)), at(nrm, T[f])); } if (s < 0) for (let f = 0; f < T.length; f += 3) { const t = T[f]; T[f] = T[f + 1]; T[f + 1] = t; } }
  return mesh(pos, T, { nrm });
}
// two skins of one form a little apart, sewn: the open edges of a and b that lie nearest to `where`
export function join(a, b, where) {
  const na = count(a), m = merge([a, b]), L = rims(m), near = ok => L.filter(l => ok(l[0]) && l.length > 8).map(l => [l, l.reduce((s, v) => s + dist(at(m.pos, v), where), 0) / l.length]).sort((p, q) => p[1] - q[1])[0][0];
  return sew(m, near(v => v < na), near(v => v >= na), true);
}
// folds of cloth: each { L: points on the cloth, h, w: height and half width, lean, from, to: how it swells and dies }. One runs
// as a crest with a steeper lee and a shallow trough beside it
export const fold = (L, h, w, o = {}) => ({ L, h, w, lean: o.lean || 0, a: o.a === undefined ? 0.15 : o.a, b: o.b === undefined ? 0.45 : o.b, lo: L.reduce((m, p) => p.map((v, k) => Math.min(m[k], v - 3.5 * w)), [1e9, 1e9, 1e9]), hi: L.reduce((m, p) => p.map((v, k) => Math.max(m[k], v + 3.5 * w)), [-1e9, -1e9, -1e9]) });
// calm(p) 0..1: how much of them there is at a place
export function folded(m, list, extra, calm) {
  const n = count(m), H = new Float64Array(n);
  for (const q of list) {
    const S = [0]; for (let i = 1; i < q.L.length; i++) S.push(S[i - 1] + dist(q.L[i], q.L[i - 1])); const all = S[S.length - 1];
    for (let v = 0; v < n; v++) {
      const p = at(m.pos, v); if (p[0] < q.lo[0] || p[0] > q.hi[0] || p[1] < q.lo[1] || p[1] > q.hi[1] || p[2] < q.lo[2] || p[2] > q.hi[2]) continue; let b = Infinity, s = 0, side = 0;
      for (let i = 0; i + 1 < q.L.length; i++) { const u = sub(q.L[i + 1], q.L[i]), w = sub(p, q.L[i]), t = clamp(dot(w, u) / dot(u, u)), r = mad(w, u, -t), d = dot(r, r); if (d < b) { b = d; s = (S[i] + t * (S[i + 1] - S[i])) / all; side = dot(cross(u, at(m.nrm, v)), r); } }
      const x = Math.sqrt(b) / (q.w * (0.75 + 0.5 * s)) * Math.sign(side), y = x > 0 ? x * (1 + q.lean) : x * (1 - 0.5 * q.lean); if (Math.abs(x) > 3.2) continue;
      H[v] += q.h * smooth(0, q.a, s) * (1 - smooth(1 - q.b, 1, s)) * (Math.exp(-(Math.abs(y) ** 1.6)) - 0.34 * Math.exp(-((x - 1.9) ** 2) * 1.4) - 0.20 * Math.exp(-((x + 2.0) ** 2) * 1.4));
    }
  }
  const o = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice() }; for (let v = 0; v < n; v++) { const p = at(m.pos, v), N = at(m.nrm, v); put(o.pos, v, mad(p, N, H[v] * (calm ? calm(p) : 1) + (extra ? extra(p, N) : 0))); }
  normals(o); Object.defineProperty(o, 'H', { value: H }); return o;
}
// a point of a mesh's skin under (or beside) a place: the first met from p along d
export const dropOn = B => (p, d) => { const t = B.ray(p[0], p[1], p[2], d[0], d[1], d[2], 1e6, false); return t < 1e6 ? mad(p, d, t) : B.closest(p).p; };
export { merge, rims, sew };
