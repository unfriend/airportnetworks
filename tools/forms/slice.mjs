// A closed mesh cut by a level plane, with a real lid on the cut: for looking at a model opened, and the spec's fallback
// where the shader's own cut does not do (01, section 4: real cap geometry at fixed heights).
import { mesh, picked, count, at, PER } from './mesh.mjs';
import { merge } from './join.mjs';

// slice(m, y, { lid(p) -> { col, rough, ao } }) -> { open, lid }: what lies under the height y, and the cut face as its
// own mesh (its outlines may lie in one another: a wall, a hollow, a fold). m: one closed mesh; several solids that
// overlap are cut one by one and their lids merged
export function slice(m, y, { lid } = {}) {
  const n = count(m), D = Float64Array.from({ length: n }, (_, i) => (m.pos[3 * i + 1] - y) || -1e-12), T = [], extra = [], cut = new Map(), seg = [];
  const mid = (a, b) => { const k = a < b ? a * n + b : b * n + a; let i = cut.get(k); if (i === undefined) { i = n + extra.length; extra.push([a, b, D[a] / (D[a] - D[b])]); cut.set(k, i); } return i; };
  for (let f = 0; f < m.idx.length; f += 3) {
    const v = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], b = v.map(i => D[i] < 0), c = b.filter(Boolean).length; if (c === 0) continue; if (c === 3) { T.push(...v); continue; }
    const k = c === 1 ? b.indexOf(true) : b.indexOf(false), A = v[k], B = v[(k + 1) % 3], C = v[(k + 2) % 3], p = mid(A, B), q = mid(A, C);
    if (c === 1) { T.push(A, p, q); seg.push([q, p]); } else { T.push(p, B, C, p, C, q); seg.push([p, q]); }
  }
  const all = {}; for (const k in m) if (k in PER && m[k]) { const p = PER[k], a = all[k] = new m[k].constructor(p * (n + extra.length)); a.set(m[k]); extra.forEach(([i, j, t], e) => { for (let c = 0; c < p; c++) a[p * (n + e) + c] = k === 'kind' ? m[k][p * i + c] : m[k][p * i + c] * (1 - t) + m[k][p * j + c] * t; }); }
  all.idx = Uint32Array.from(T); const open = picked(all, all.idx); delete open.keep;
  // the outlines, joined by place (a doubled seam has two vertices there), the solid on one side
  const key = i => { const [a, b, t] = extra[i - n]; return [0, 2].map(k => Math.round((m.pos[3 * a + k] * (1 - t) + m.pos[3 * b + k] * t) * 1e7)).join(','); }, xy = i => { const [a, b, t] = extra[i - n]; return [m.pos[3 * a] * (1 - t) + m.pos[3 * b] * t, m.pos[3 * a + 2] * (1 - t) + m.pos[3 * b + 2] * t]; };
  const next = new Map(); for (const [a, b] of seg) { const k = key(a), l = next.get(k); if (key(b) === k) continue; if (l) l.push(b); else next.set(k, [b]); }
  const loops = []; for (const s of [...next.keys()]) while (next.get(s) && next.get(s).length) { const L = []; let k = s; for (;;) { const l = next.get(k); if (!l || !l.length) break; const b = l.pop(); L.push(xy(b)); k = key(b); if (k === s) break; } if (L.length > 2) loops.push(L); }
  return { open, lid: fill(loops, y, lid) };
}
// flat outlines filled, each lying in others counted (odd: solid, even: a hole)
export function fill(loops, y, paintLid) {
  const area = L => L.reduce((s, p, i) => { const q = L[(i + 1) % L.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2, inside = (p, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) if ((L[i][1] > p[1]) !== (L[j][1] > p[1]) && p[0] < (L[j][0] - L[i][0]) * (p[1] - L[i][1]) / (L[j][1] - L[i][1]) + L[i][0]) c = !c; return c; };
  const O = loops.map((L, i) => ({ L, a: Math.abs(area(L)), d: loops.reduce((s, M, j) => s + (j !== i && inside(L[0], M) ? 1 : 0), 0) })), out = [];
  for (const o of O) {
    if (o.d % 2) continue; const holes = O.filter(h => h.d === o.d + 1 && inside(h.L[0], o.L)).map(h => h.L);
    let P = area(o.L) > 0 ? o.L.slice() : o.L.slice().reverse();
    // each hole joined to the outline by a bridge, the rightmost first
    for (const h of holes.map(H => (area(H) < 0 ? H : H.slice().reverse())).sort((a, b) => Math.max(...b.map(p => p[0])) - Math.max(...a.map(p => p[0])))) {
      const i = h.reduce((b, p, k) => (p[0] > h[b][0] ? k : b), 0), H = h[i]; let bx = Infinity, e = -1;
      for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; if ((a[1] <= H[1]) === (b[1] <= H[1])) continue; const x = a[0] + (H[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0]); if (x >= H[0] && x < bx) { bx = x; e = a[0] > b[0] ? k : (k + 1) % P.length; } }
      if (e < 0) continue; const M = P[e]; let best = Infinity, v = e;   // (a corner inside the triangle seen from the hole would be crossed: the nearest in angle takes the bridge)
      P.forEach((p, k) => { if (p[0] < H[0] || k === e) return; const s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), X = [bx, H[1]], u = s(H, X, p), w = s(X, M, p), z = s(M, H, p); if (!((u >= 0 && w >= 0 && z >= 0) || (u <= 0 && w <= 0 && z <= 0))) return; const q = Math.abs(p[1] - H[1]) / (p[0] - H[0] + 1e-12); if (q < best) { best = q; v = k; } });
      P = [...P.slice(0, v + 1), ...h.slice(i), ...h.slice(0, i + 1), ...P.slice(v)];
    }
    out.push([P, ears(P)]);
  }
  const pos = [], T = []; for (const [P, t] of out) { const b = pos.length / 3; P.forEach(p => pos.push(p[0], y, p[1])); for (let i = 0; i < t.length; i += 3) T.push(b + t[i], b + t[i + 2], b + t[i + 1]); }
  const nrm = new Float32Array(pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1; const m = mesh(pos, T, { nrm });
  if (paintLid) for (let i = 0; i < count(m); i++) { const r = paintLid(at(m.pos, i)); if (r.col) m.col.set(r.col, 3 * i); if (r.rough !== undefined) m.rough[i] = r.rough; if (r.ao !== undefined) m.ao[i] = r.ao; }
  return m;
}
function ears(P) {
  const n = P.length, N = Int32Array.from({ length: n }, (_, i) => (i + 1) % n), B = Int32Array.from({ length: n }, (_, i) => (i + n - 1) % n), T = [], s = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let left = n, i = 0, miss = 0;
  while (left > 3 && miss < left * 2) {
    const a = P[B[i]], b = P[i], c = P[N[i]]; let ok = s(a, b, c) > (miss > left ? -1e-18 : 0);
    if (ok) for (let j = N[N[i]]; j !== B[i]; j = N[j]) { const p = P[j]; if ((p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; if (s(a, b, p) >= 0 && s(b, c, p) >= 0 && s(c, a, p) >= 0) { ok = false; break; } }
    if (ok) { T.push(B[i], i, N[i]); N[B[i]] = N[i]; B[N[i]] = B[i]; left--; miss = 0; i = N[i]; } else { miss++; i = N[i]; }
  }
  if (left === 3) T.push(B[i], i, N[i]); return T;
}
// several solids that may lie in each other, each cut alone
export const sliceAll = (list, y, o) => { const r = list.map(m => slice(m, y, o)); return { open: merge(r.map(q => q.open)), lid: merge(r.map(q => q.lid)) }; };
