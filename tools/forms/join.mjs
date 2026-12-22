// Parts put together: merge, weld, the shade of a joint, collars where two skins meet, and things pressed apart.
//
// joinNormals is written closely after Cloud Forest (src/life/frog/skin.ts), collar after its idea (src/world/collar.ts:
// find where a limb enters its parent and let something grow along that line; ours is a smooth fillet):
//   MIT License. Copyright (c) 2026 Robin Witzner. The full text: packages/dive3/LICENSE-cloud-forest.txt
//   (the above copyright notice and that permission notice are to be kept in all copies or substantial portions).
import { smooth, mix, clamp, norm, dot, sub, add, mul, mad, cross, len, dist, mix3 } from './math.mjs';
import { PER, count, at, put, mesh, clone, groups, picked, bounds } from './mesh.mjs';
import { build } from './bvh.mjs';
import { compile, gradient } from './field.mjs';

// several meshes as one (each keeps its own vertices); part: also number the parts, kind[0] = its place in the list
export function merge(list, { part = false } = {}) {
  const L = list.filter(m => m && m.idx.length), n = L.reduce((s, m) => s + count(m), 0), out = {}, keys = Object.keys(PER).filter(k => L.some(m => m[k]));
  if (!L.length) return mesh([], []);
  for (const k of keys) {
    const p = PER[k], a = out[k] = new (L.find(m => m[k])[k].constructor)(p * n); let o = 0;
    for (const m of L) { if (m[k]) a.set(m[k], o); else if (k === 'tan') for (let i = 0; i < count(m); i++) { const N = at(m.nrm, i); put(a, o / 3 + i, norm(Math.abs(N[1]) < 0.9 ? [N[2], 0, -N[0]] : [1, 0, 0])); } o += p * count(m); }
  }
  out.idx = new Uint32Array(L.reduce((s, m) => s + m.idx.length, 0)); let o = 0, v = 0;
  L.forEach((m, q) => { for (let i = 0; i < m.idx.length; i++) out.idx[o + i] = m.idx[i] + v; if (part) for (let i = 0; i < count(m); i++) out.kind[4 * (v + i)] = q; o += m.idx.length; v += count(m); });
  const tm = Math.max(0, ...L.map(m => m.thickMax || 0)); if (tm) out.thickMax = tm;
  return out;
}
// vertices at one place made one, where their normals lie within `angle` degrees (a sharp edge stays); values averaged
export function weld(m, { eps, angle = 60 } = {}) {
  const g = groups(m, eps), n = count(m), c = Math.cos(angle * Math.PI / 180), sets = new Map(), to = new Int32Array(n), S = [];
  for (let i = 0; i < n; i++) { const l = sets.get(g[i]) || []; let s = l.find(q => dot(at(m.nrm, S[q][0]), at(m.nrm, i)) >= c); if (s === undefined) { s = S.length; S.push([]); l.push(s); sets.set(g[i], l); } S[s].push(i); to[i] = s; }
  const out = {};
  for (const k in PER) if (m[k]) { const p = PER[k], a = out[k] = new m[k].constructor(p * S.length); S.forEach((l, i) => { for (let q = 0; q < p; q++) { if (k === 'kind' || k === 'pos') a[p * i + q] = m[k][p * l[0] + q]; else { let s = 0; for (const v of l) s += m[k][p * v + q]; a[p * i + q] = s / l.length; } } if (k === 'nrm' || k === 'tan') put(a, i, norm(at(a, i))); }); }
  const T = []; for (let f = 0; f < m.idx.length; f += 3) { const a = to[m.idx[f]], b = to[m.idx[f + 1]], d = to[m.idx[f + 2]]; if (a !== b && b !== d && a !== d) T.push(a, b, d); }
  out.idx = Uint32Array.from(T); if (m.thickMax) out.thickMax = m.thickMax; return out;
}
// where two swept parts overlap at a joint, both take the shade of one ball about it, so the line between them goes
export function joinNormals(m, c, r) {
  for (let i = 0; i < count(m); i++) {
    const d = sub(at(m.pos, i), c), l = len(d) + 1e-12, f = smooth(r * 1.41, r * 0.98, l); if (f === 0) continue;
    const N = at(m.nrm, i), k = f * smooth(0.24, 0.69, dot(N, d) / l); if (k) put(m.nrm, i, norm(mix3(N, mul(d, 1 / l), k)));
  }
  return m;
}
// the line along which skin b passes through skin a: closed or open runs of { p, na, nb } a little apart
export function crossing(a, b, step) {
  const A = build(a), P = [], pts = new Map(), eps = bounds([a, b]).size * 1e-6;
  const id = p => { const k = p.map(v => Math.round(v / (eps * 20))).join(','); let q = pts.get(k); if (q === undefined) { q = P.length; P.push(p); pts.set(k, q); } return q; };
  const cut = (p, q, t) => { const N = cross(sub(t[1], t[0]), sub(t[2], t[0])), d0 = dot(N, sub(p, t[0])), d1 = dot(N, sub(q, t[0])); if ((d0 < 0) === (d1 < 0)) return null; const x = mix3(p, q, d0 / (d0 - d1)); for (let k = 0; k < 3; k++) if (dot(cross(sub(t[(k + 1) % 3], t[k]), sub(x, t[k])), N) < -1e-12 * dot(N, N)) return null; return x; };
  const link = new Map(), add2 = (u, v) => { if (u === v) return; for (const [x, y] of [[u, v], [v, u]]) { const l = link.get(x) || []; if (!l.includes(y)) l.push(y); link.set(x, l); } };
  for (let f = 0; f < b.idx.length; f += 3) {
    const t = [0, 1, 2].map(k => at(b.pos, b.idx[f + k])), lo = [0, 1, 2].map(k => Math.min(t[0][k], t[1][k], t[2][k])), hi = [0, 1, 2].map(k => Math.max(t[0][k], t[1][k], t[2][k]));
    A.touching(lo, hi, g => { const s = [0, 1, 2].map(k => at(a.pos, a.idx[3 * g + k])), h = []; for (let k = 0; k < 3; k++) { const x = cut(t[k], t[(k + 1) % 3], s); if (x) h.push(x); const y = cut(s[k], s[(k + 1) % 3], t); if (y) h.push(y); } if (h.length < 2) return; let u = h[0], v = h[1], w = dist(u, v); for (const p of h) for (const q of h) if (dist(p, q) > w) { u = p; v = q; w = dist(p, q); } add2(id(u), id(v)); });
  }
  const runs = [], seen = new Set(), go = s => { const r = [s]; seen.add(s); for (;;) { const nx = (link.get(r[r.length - 1]) || []).find(q => !seen.has(q)); if (nx === undefined) break; seen.add(nx); r.push(nx); } return r; };
  for (const s of link.keys()) if (!seen.has(s) && link.get(s).length === 1) runs.push({ r: go(s), closed: false });
  for (const s of link.keys()) if (!seen.has(s)) { const r = go(s); runs.push({ r, closed: r.length > 2 && link.get(r[r.length - 1]).includes(s) }); }
  const B = build(b), nAt = (T, m, p) => { const q = T.closest(p), v = T.face(q.f).v; return norm([0, 1, 2].map(k => v.reduce((s, i, j) => s + m.nrm[3 * i + k] * q.w[j], 0))); };
  return runs.map(({ r, closed }) => {
    let L = r.map(i => P[i]); if (closed) L.push(L[0]); let len2 = 0; const S = [0]; for (let i = 1; i < L.length; i++) { len2 += dist(L[i], L[i - 1]); S.push(len2); }
    const n = Math.max(3, Math.round(len2 / step)), out = []; let j = 0;
    for (let i = 0; i < (closed ? n : n + 1); i++) { const s = i / n * len2; while (j < L.length - 2 && S[j + 1] < s) j++; out.push(mix3(L[j], L[j + 1], (s - S[j]) / ((S[j + 1] - S[j]) || 1))); }
    for (let k = 0; k < 2; k++) { const o = out.map((p, i) => { if (!closed && (i === 0 || i === out.length - 1)) return p; return mix3(p, mix3(out[(i + out.length - 1) % out.length], out[(i + 1) % out.length], 0.5), 0.5); }); o.forEach((p, i) => { out[i] = p; }); }
    return { closed, length: len2, pts: out.map(p => ({ p, na: nAt(A, a, p), nb: nAt(B, b, p) })) };
  }).filter(q => q.length > step * 2).map(q => Object.assign(q, { A, B }));
}
// collar(a, b, rng) -> Mesh: a fillet along the line where b grows out of a: hollow, tangent to both skins, `size` wide
// (model units), uneven by `rough` (0..1). It takes its colours from the two. An open strip whose edges lie just under
// the skins: merge it with them
export function collar(a, b, rng = () => 0.5, { size, rough = 0.25, rows = 4, step } = {}) {
  const s0 = size || bounds(b).size * 0.06, out = [];
  for (const run of crossing(a, b, step || s0 * 0.8)) {
    const n = run.pts.length, w = run.pts.map(() => 1 + rough * (2 * rng() - 1)), sz = w.map((_, i) => s0 * (w[(i + n - 1) % n] + 2 * w[i] + w[(i + 1) % n]) / 4), pos = [], nrm = [], pig = [], src = [];
    run.pts.forEach(({ p, na, nb }, i) => {
      const q = run.pts[run.closed ? (i + n - 1) % n : Math.max(0, i - 1)].p, r = run.pts[run.closed ? (i + 1) % n : Math.min(n - 1, i + 1)].p, T = norm(sub(r, q));
      let da = norm(cross(T, na)), db = norm(cross(T, nb)); if (dot(da, nb) < 0) da = mul(da, -1); if (dot(db, na) < 0) db = mul(db, -1);
      const foot = (S, N, d) => { const h = S.closest(mad(p, d, sz[i])); return mad(h ? h.p : mad(p, d, sz[i]), N, -0.02 * sz[i]); }, A = foot(run.A, na, da), B = foot(run.B, nb, db);
      for (let k = 0; k <= rows; k++) { const t = k / rows, u = 1 - t; pos.push(...add(add(mul(A, u * u), mul(p, 2 * u * t)), mul(B, t * t))); const g = add(mul(sub(p, A), u), mul(sub(B, p), t)); let N = norm(cross(T, g)); if (dot(N, add(na, nb)) < 0) N = mul(N, -1); nrm.push(...N); pig.push(t); src.push([A, B, t]); }
    });
    const idx = [], W = rows + 1; for (let i = 0; i < (run.closed ? n : n - 1); i++) for (let k = 0; k < rows; k++) { const p = i * W + k, q = ((i + 1) % n) * W + k; idx.push(p, q, q + 1, p, q + 1, p + 1); }
    const m = mesh(pos, idx, { nrm }), c = cross(sub(at(m.pos, idx[1]), at(m.pos, idx[0])), sub(at(m.pos, idx[2]), at(m.pos, idx[0]))); if (dot(c, at(m.nrm, idx[0])) < 0) for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; }
    const mixed = (k, i) => { const p = PER[k], [A, B, t] = src[i], u = run.A.closest(A), v = run.B.closest(B), x = run.A.face(u.f), y = run.B.face(v.f), o = []; for (let q = 0; q < p; q++) o.push(mix(x.v.reduce((s, e, j) => s + (x.m[k] ? x.m[k][p * e + q] : 0) * u.w[j], 0), y.v.reduce((s, e, j) => s + (y.m[k] ? y.m[k][p * e + q] : 0) * v.w[j], 0), t)); return o; };
    for (let i = 0; i < src.length; i++) { put(m.col, i, mixed('col', i)); for (const k of ['rough', 'ao', 'sun', 'thick']) m[k][i] = mixed(k, i)[0]; const K = mixed('kind', i); for (let q = 0; q < 4; q++) m.kind[4 * i + q] = src[i][2] < 0.5 && q !== 1 ? run.A.face(run.A.closest(src[i][0]).f).m.kind[4 * run.A.face(run.A.closest(src[i][0]).f).v[0] + q] : K[q]; }
    out.push(m);
  }
  return out.length ? merge(out) : mesh([], []);
}
// every vertex nearer than `gap` to a solid is pushed out to `gap` from it; `soft`: how far over that the push reaches, so
// a cloth lies on a knee instead of kinking there. The normals are worked out again
export function pressed(m, node, gap = 0, { soft = 0, steps = 3 } = {}) {
  const f = compile(node), out = clone(m), h = bounds(m).size * 1e-5; let moved = 0;
  for (let i = 0; i < count(m); i++) {
    let p = at(m.pos, i), hit = false;
    for (let s = 0; s < steps; s++) { const d = f(p[0], p[1], p[2]) - gap; if (d >= soft) break; const want = soft ? (d < -soft ? 0 : (d + soft) * (d + soft) / (4 * soft)) : 0, g = gradient(f, p, h); if (want - d <= 0) break; p = mad(p, g, want - d); hit = true; if (soft) break; }
    if (hit) { put(out.pos, i, p); moved++; }
  }
  if (moved) { delete out.nrm; const N = mesh(out.pos, out.idx).nrm; out.nrm = N; }
  out.moved = moved; return out;
}
// two loops of vertices of one mesh sewn together with triangles (lists of vertex numbers, as rims() gives them, running
// either way round): the triangles are added to m, their outside where the vertices' normals look
export function sew(m, A, B, closed = true) {
  const P = i => at(m.pos, i), n = A.length, k = B.length, ni = closed ? n : n - 1, nj = closed ? k : k - 1; let win = null;
  for (const L of [B, B.slice().reverse()]) {
    let o = 0, best = Infinity; if (closed) for (let j = 0; j < k; j++) { const d = dist(P(A[0]), P(L[j])); if (d < best) { best = d; o = j; } }
    const T = []; let i = 0, j = 0, sum = 0;
    while (i < ni || j < nj) {
      const a = A[i % n], b = L[(j + o) % k], a2 = A[(i + 1) % n], b2 = L[(j + 1 + o) % k], da = i < ni ? dist(P(a2), P(b)) : Infinity, db = j < nj ? dist(P(a), P(b2)) : Infinity;
      if (da <= db) { T.push(a, a2, b); i++; sum += da; } else { T.push(a, b2, b); j++; sum += db; }
    }
    if (!win || sum < win.sum) win = { T, sum };
  }
  const T = win.T; let out = 0; for (let f = 0; f < T.length; f += 3) { const N = cross(sub(P(T[f + 1]), P(T[f])), sub(P(T[f + 2]), P(T[f]))); for (let q = 0; q < 3; q++) out += dot(N, at(m.nrm, T[f + q])); }
  if (out < 0) for (let f = 0; f < T.length; f += 3) { const q = T[f + 1]; T[f + 1] = T[f + 2]; T[f + 2] = q; }
  const all = new Uint32Array(m.idx.length + T.length); all.set(m.idx); all.set(T, m.idx.length); m.idx = all; return m;
}
// the open edges of a mesh as loops of vertex numbers (each edge as its one triangle runs)
export function rims(m) {
  const n = count(m), E = new Map(), T = m.idx; for (let f = 0; f < T.length; f += 3) for (let k = 0; k < 3; k++) { const a = T[f + k], b = T[f + (k + 1) % 3]; if (E.has(b * n + a)) E.delete(b * n + a); else E.set(a * n + b, 1); }
  const next = new Map(); for (const e of E.keys()) { const a = Math.floor(e / n), b = e % n, l = next.get(a); if (l) l.push(b); else next.set(a, [b]); }
  const out = []; for (const s of next.keys()) { while (next.get(s) && next.get(s).length) { const r = [s]; let v = next.get(s).pop(); while (v !== s) { r.push(v); const l = next.get(v); if (!l || !l.length) break; v = l.pop(); } out.push(r); } }
  return out;
}
export { picked, clamp };
