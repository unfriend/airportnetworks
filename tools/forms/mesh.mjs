// The mesh every maker gives (tools/forms/README.md, "A mesh"): plain typed arrays, n vertices, counter-clockwise
// triangles seen from outside.
//   pos, nrm  3n          place, unit normal                 tan  3n  a direction along the surface (fibres, hair, an axis)
//   uv        2n          optional                           col  3n  colour, linear light, 0..1
//   rough, ao, sun  n     0..1                               thick  n  model units, inwards (thickMax: the largest)
//   kind      4n bytes    part; wetness (0..255); grain tile 0..7 + 32 x its strength 0..7; movement (0..255)
//   cut       2n          signed radius and the solid's other radius, model units (0: a sheet)
//   pig, face n           a maker's own numbers for painting (pig 0..1; face, of a sheet: 0 top, 1 underside, 2 rim),
//                         never written to a file
//   idx       3 a triangle                                   from, fromN  3n  the place on the next coarser level
//   leave     one a cluster of 32 triangles
import { clamp } from './math.mjs';
export const PER = { pos: 3, nrm: 3, tan: 3, uv: 2, col: 3, rough: 1, ao: 1, sun: 1, thick: 1, kind: 4, cut: 2, pig: 1, face: 1, from: 3, fromN: 3 };
const FILL = { col: 0.6, rough: 0.6, ao: 1, sun: 1, pig: 0 };
export const count = m => m.pos.length / 3;
export const tris = m => m.idx.length / 3;
// a mesh of places and triangles, the rest at rest values; more: arrays to put in
export function mesh(pos, idx, more = {}) {
  const n = pos.length / 3, m = { pos: Float64Array.from(pos), nrm: new Float32Array(3 * n) };
  for (const k of ['col', 'rough', 'ao', 'sun', 'thick', 'pig']) m[k] = new Float32Array(PER[k] * n).fill(FILL[k] || 0);
  m.kind = new Uint8Array(4 * n); m.idx = Uint32Array.from(idx);
  for (const k in more) if (more[k] !== undefined) m[k] = k in PER && !ArrayBuffer.isView(more[k]) ? (k === 'kind' ? Uint8Array : Float32Array).from(more[k]) : more[k];
  if (!more.nrm) normals(m);
  return m;
}
export const at = (a, i) => [a[3 * i], a[3 * i + 1], a[3 * i + 2]];
export const put = (a, i, v) => { a[3 * i] = v[0]; a[3 * i + 1] = v[1]; a[3 * i + 2] = v[2]; };
// smooth normals from the triangles, each weighted by its angle at the vertex; vertices at one place share theirs when
// `join` is set (a seam cut only for its uv)
export function normals(m, join) {
  const n = count(m), P = m.pos, N = new Float64Array(3 * n), T = m.idx;
  for (let f = 0; f < T.length; f += 3) {
    const v = [T[f], T[f + 1], T[f + 2]], p = v.map(i => at(P, i)), e = [0, 1, 2].map(k => { const a = p[k], b = p[(k + 1) % 3]; return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; });
    const c = [e[0][1] * -e[2][2] - e[0][2] * -e[2][1], e[0][2] * -e[2][0] - e[0][0] * -e[2][2], e[0][0] * -e[2][1] - e[0][1] * -e[2][0]], l = Math.hypot(...c); if (l < 1e-30) continue;
    for (let k = 0; k < 3; k++) {
      const a = e[k], b = e[(k + 2) % 3], la = Math.hypot(...a), lb = Math.hypot(...b); if (la < 1e-15 || lb < 1e-15) continue;
      const w = Math.acos(Math.max(-1, Math.min(1, -(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb)))) / l;
      for (let q = 0; q < 3; q++) N[3 * v[k] + q] += c[q] * w;
    }
  }
  if (join) { const g = groups(m); const S = new Map(); for (let i = 0; i < n; i++) { const s = S.get(g[i]) || [0, 0, 0]; for (let q = 0; q < 3; q++) s[q] += N[3 * i + q]; S.set(g[i], s); } for (let i = 0; i < n; i++) put(N, i, S.get(g[i])); }
  if (!m.nrm || m.nrm.length !== 3 * n) m.nrm = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) { const l = Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) || 1; for (let q = 0; q < 3; q++) m.nrm[3 * i + q] = N[3 * i + q] / l; }
  return m;
}
// the first vertex at each vertex's place: vertices closer than eps are one place
export function groups(m, eps) {
  const n = count(m), P = m.pos, b = bounds(m), e = eps || Math.max(1e-9, b.size * 1e-6), g = new Int32Array(n), H = new Map();
  for (let i = 0; i < n; i++) {
    const c = [0, 1, 2].map(k => Math.floor(P[3 * i + k] / e)); let hit = -1;
    for (let a = -1; a < 2 && hit < 0; a++) for (let d = -1; d < 2 && hit < 0; d++) for (let q = -1; q < 2 && hit < 0; q++) {
      const L = H.get((c[0] + a) + ',' + (c[1] + d) + ',' + (c[2] + q)); if (!L) continue;
      for (const j of L) if (Math.hypot(P[3 * j] - P[3 * i], P[3 * j + 1] - P[3 * i + 1], P[3 * j + 2] - P[3 * i + 2]) <= e) { hit = j; break; }
    }
    g[i] = hit < 0 ? i : hit; if (hit < 0) { const k = c.join(','), L = H.get(k); if (L) L.push(i); else H.set(k, [i]); }
  }
  return g;
}
export function bounds(m) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const M of Array.isArray(m) ? m : [m]) for (let i = 0; i < M.pos.length; i++) { const v = M.pos[i], k = i % 3; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
  const size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  return { lo, hi, size, mid: lo.map((v, k) => (v + hi[k]) / 2) };
}
// painted by a function of the place: fn(p, n, i, pig) -> { col, rough, wet 0..1, part, grain 0..7, strength 0..1, move 0..1, ao }
// (what it leaves out stays; ao is multiplied in)
export function paint(m, fn) {
  const n = count(m);
  for (let i = 0; i < n; i++) {
    const r = fn(at(m.pos, i), at(m.nrm, i), i, m.pig ? m.pig[i] : 0); if (!r) continue;
    if (r.col) put(m.col, i, r.col); if (r.rough !== undefined) m.rough[i] = r.rough; if (r.ao !== undefined) m.ao[i] *= r.ao;
    const k = 4 * i, K = m.kind; if (r.part !== undefined) K[k] = r.part; if (r.wet !== undefined) K[k + 1] = Math.round(255 * r.wet);
    if (r.grain !== undefined || r.strength !== undefined) K[k + 2] = (r.grain === undefined ? K[k + 2] & 31 : r.grain) + 32 * (r.strength === undefined ? K[k + 2] >> 5 : Math.round(7 * clamp(r.strength)));
    if (r.move !== undefined) K[k + 3] = Math.round(255 * r.move);
  }
  return m;
}
// moved by a function of the place (a turn, a pose, a scale): the normals and directions go with it by small steps
export function moved(m, fn, step) {
  const n = count(m), out = clone(m), h = step || bounds(m).size * 1e-5; let mirror = 0;
  const dir = (p, q, d) => { const a = fn([p[0] + d[0] * h, p[1] + d[1] * h, p[2] + d[2] * h]); return [a[0] - q[0], a[1] - q[1], a[2] - q[2]]; };
  for (let i = 0; i < n; i++) {
    const p = at(m.pos, i), q = fn(p), N = at(m.nrm, i), s = N[2] < 0 ? -1 : 1, k = -1 / (s + N[2]), b = N[0] * N[1] * k;
    const u = dir(p, q, [1 + s * N[0] * N[0] * k, s * b, -s * N[0]]), v = dir(p, q, [b, s + N[1] * N[1] * k, -N[1]]);
    let c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...c) || 1, w = dir(p, q, N);
    if (c[0] * w[0] + c[1] * w[1] + c[2] * w[2] < 0) { c = c.map(x => -x); mirror++; }   // (a mirror image: the triangles turn round below)
    put(out.pos, i, q); put(out.nrm, i, c.map(x => x / l));
    if (m.tan) { const t = dir(p, q, at(m.tan, i)), tl = Math.hypot(...t) || 1; put(out.tan, i, t.map(x => x / tl)); }
  }
  if (mirror > n / 2) for (let i = 0; i < out.idx.length; i += 3) { const t = out.idx[i]; out.idx[i] = out.idx[i + 1]; out.idx[i + 1] = t; }
  return out;
}
export function scaled(m, s) { if (Array.isArray(s)) return moved(m, p => [p[0] * s[0], p[1] * s[1], p[2] * s[2]]); const out = clone(m); for (const k of ['pos', 'thick', 'cut', 'from']) if (out[k]) for (let i = 0; i < out[k].length; i++) out[k][i] *= s; if (out.thickMax) out.thickMax *= s; return out; }
export const clone = m => { const o = {}; for (const k in m) o[k] = ArrayBuffer.isView(m[k]) ? m[k].slice() : m[k]; return o; };
// turned inside out
export function flipped(m) { const o = clone(m); for (let i = 0; i < o.idx.length; i += 3) { const t = o.idx[i]; o.idx[i] = o.idx[i + 1]; o.idx[i + 1] = t; } for (let i = 0; i < o.nrm.length; i++) o.nrm[i] = -o.nrm[i]; if (o.cut) for (let i = 0; i < o.cut.length; i += 2) o.cut[i] = -o.cut[i]; return o; }
// the vertices named by keep (a list), with the triangles given in the old numbers; unused vertices go
export function picked(m, idx) {
  const n = count(m), at = new Int32Array(n).fill(-1), keep = [], out = {}, T = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { const v = idx[i]; if (at[v] < 0) { at[v] = keep.length; keep.push(v); } T[i] = at[v]; }
  for (const k in m) { if (!(k in PER) || !m[k]) { if (k !== 'idx' && k !== 'ring' && k !== 'leave') out[k] = m[k]; continue; } const p = PER[k], a = new m[k].constructor(p * keep.length); for (let i = 0; i < keep.length; i++) for (let q = 0; q < p; q++) a[p * i + q] = m[k][p * keep[i] + q]; out[k] = a; }
  out.idx = T; out.keep = Int32Array.from(keep);
  return out;
}
// ---- a net of rows and columns as a mesh: point(i, j) -> [x, y, z, ao, pig] for column i of nu + 1 (nu when it wraps) and
// row j of nv + 1. A row (or column end) that falls together becomes one point. Normals by differences that allow for
// uneven spacing, so a crease shades itself; `want(p, n, j)` > 0 says which side is outside
export function grid(nu, nv, point, o = {}) {
  const W = !!o.wrap, cu = W ? nu : nu + 1, P = [], pts = []; let size = 0;
  for (let j = 0; j <= nv; j++) { P.push([]); for (let i = 0; i < cu; i++) { const q = point(i, j); P[j].push(q); size = Math.max(size, Math.abs(q[0]), Math.abs(q[1]), Math.abs(q[2])); } }
  const eps = 1e-6 * (size || 1), d3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], one = j => P[j].every(q => Math.hypot(...d3(q, P[j][0])) < eps);
  const pole = P.map((r, j) => (j === 0 || j === nv) && one(j)), id = [], pos = [], ao = [], pig = [], uv = [];
  P.forEach((r, j) => { id.push([]); r.forEach((q, i) => { if (pole[j] && i) { id[j].push(id[j][0]); return; } id[j].push(pos.length / 3); pos.push(q[0], q[1], q[2]); ao.push(q[3] === undefined ? 1 : q[3]); pig.push(q[4] || 0); uv.push(i / nu, j / nv); pts.push([i, j]); }); });
  const diff = (a, b, c) => { const u = d3(b, a), v = d3(c, b), lu = Math.hypot(...u), lv = Math.hypot(...v); if (lu < eps * 0.01) return v; if (lv < eps * 0.01) return u; const wu = lv / (lu * (lu + lv)), wv = lu / (lv * (lu + lv)); return [u[0] * wu + v[0] * wv, u[1] * wu + v[1] * wv, u[2] * wu + v[2] * wv]; };
  const nrm = new Float32Array(pos.length), tan = new Float32Array(pos.length);
  const nAt = (i, j) => {
    const q = P[j][i], l = W ? P[j][(i + nu - 1) % nu] : P[j][Math.max(0, i - 1)], r = W ? P[j][(i + 1) % nu] : P[j][Math.min(nu, i + 1)], V = o.wrapV, dn = P[V ? (j + nv - 1) % nv : Math.max(0, j - 1)][i], up = P[V ? (j + 1) % nv : Math.min(nv, j + 1)][i];
    const du = diff(l, q, r), dv = diff(dn, q, up), c = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], n = Math.hypot(...c) || 1, t = Math.hypot(...dv) || 1;
    return [c.map(x => x / n), dv.map(x => x / t)];
  };
  pts.forEach(([i, j], v) => {
    let n = [0, 0, 0], t = [0, 0, 0];
    if (pole[j]) { const k = j === 0 ? 1 : nv - 1; for (let a = 0; a < cu; a++) { const e = nAt(a, k)[0]; for (let q = 0; q < 3; q++) n[q] += e[q]; } const e = P[k][0], l = Math.hypot(...n) || 1; n = n.map(x => x / l); t = d3(e, P[j][0]); const s = t[0] * n[0] + t[1] * n[1] + t[2] * n[2]; t = t.map((x, q) => x - s * n[q]); const tl = Math.hypot(...t) || 1; t = t.map(x => x / tl); }
    else [n, t] = nAt(i, j);
    put(nrm, v, n); put(tan, v, t);
  });
  const idx = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = id[j][i], b = id[j][W ? (i + 1) % nu : i + 1], d = id[j + 1][i], c = id[j + 1][W ? (i + 1) % nu : i + 1];
    const s = Math.hypot(...d3(P[j][i], P[j + 1][W ? (i + 1) % nu : i + 1])), r = Math.hypot(...d3(P[j][W ? (i + 1) % nu : i + 1], P[j + 1][i]));
    if (s <= r) { if (a !== b && b !== c && a !== c) idx.push(a, b, c); if (a !== c && c !== d && a !== d) idx.push(a, c, d); } else { if (a !== b && b !== d && a !== d) idx.push(a, b, d); if (b !== c && c !== d && b !== d) idx.push(b, c, d); }
  }
  let m = mesh(pos, idx, { nrm, tan, ao, pig, uv });
  m.ring = Int32Array.from(pts.map(q => q[1]));
  if (o.want) { let s = 0; pts.forEach(([, j], v) => { s += o.want(at(m.pos, v), at(m.nrm, v), j); }); if (s < 0) { const r = m.ring; m = flipped(m); m.ring = r; } }
  return m;
}
