// A skin of cushions laid on a strip: fat lobules, muscle bundles. Each is a mesh of its own making (its outline, a shoulder, its
// top), many-sided, no two alike, sewn to its neighbours along the thread between them, so nothing is thinned out of a field.
import { rng, clamp, mix, add, sub, mul, mad, cross, norm, dot, dist } from '../../../../tools/forms/math.mjs';
import { mesh, normals } from '../../../../tools/forms/mesh.mjs';
import { weld } from '../../../../tools/forms/join.mjs';

// a flat many-sided outline [[q, v], ..] kept where nx q + nv v <= c
const clip = (Q, nx, nv, c) => { const o = [], n = Q.length; for (let k = 0; k < n; k++) { const a = Q[k], b = Q[(k + 1) % n], fa = a[0] * nx + a[1] * nv - c, fb = b[0] * nx + b[1] * nv - c; if (fa <= 0) o.push(a); if (fa * fb < 0) { const t = fa / (fa - fb); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
const middle = Q => { let A = 0, x = 0, y = 0; for (let k = 0; k < Q.length; k++) { const a = Q[k], b = Q[(k + 1) % Q.length], w = a[0] * b[1] - b[0] * a[1]; A += w; x += (a[0] + b[0]) * w; y += (a[1] + b[1]) * w; } return Math.abs(A) < 1e-12 ? Q[0].slice() : [x / (3 * A), y / (3 * A)]; };

// quilt(o) -> Mesh. The strip lies in (q, v): q 0..Q along it (wrap: it closes), v 0..V across; at(q, v) gives the place on it.
//   d        how wide a cushion is, in those units      even: how often their places are evened out (2)
//   high(c)  how far it stands proud, mm; c = { q, v, i, r } (r: its own chance, 0..1)
//   size(q, v): how much wider than its neighbours (1): a few large among small ones
//   step     mm between two corners of an outline       rings [[share of the outline, share of the height], ..] from the edge in
//   skip(q, v): leave one out                           out: a direction that says which side is outside, at(q, v)'s own
//   paint(c, k, p) -> { col, rough, wet, ao, .. }       k: 0 on the thread, 1 on top; run(q, v): a direction for its fibres
export function quilt({ Q, V, wrap = true, at, d, even = 2, high, step = 1, rings = [[0.93, 0.42], [0.76, 0.76], [0.46, 0.96]], size, skip, out, paint, seed = 1, jitter = 0 }) {
  const r = rng(seed), N = Math.max(3, Math.round(Q * V / (d * d * 0.87))), gap = (a, b) => { let x = Math.abs(a[0] - b[0]); if (wrap) x = Math.min(x, Q - x); return Math.hypot(x, a[1] - b[1]); };
  let P = []; while (P.length < N) { let best = null, far = -1; for (let k = 0; k < 14; k++) { const p = [r() * Q, r() * V]; let m = Math.min(1e9, ...P.map(q => gap(p, q))); m = Math.min(m, d * 0.5 + Math.min(p[1], V - p[1]) * 2, wrap ? 1e9 : d * 0.5 + 2 * Math.min(p[0], Q - p[0])); if (size) m /= size(p[0], p[1]); if (m > far) { far = m; best = p; } } P.push(best); }
  const cell = i => {
    const p = P[i]; let C = [[p[0] - 3 * d, 0], [p[0] + 3 * d, 0], [p[0] + 3 * d, V], [p[0] - 3 * d, V]]; if (!wrap) { C = clip(C, -1, 0, 0); C = clip(C, 1, 0, Q); }
    for (let j = 0; j < P.length; j++) for (const s of wrap ? [-Q, 0, Q] : [0]) { if (j === i && !s) continue; const q = [P[j][0] + s, P[j][1]], x = q[0] - p[0], y = q[1] - p[1]; if (x * x + y * y > 30 * d * d) continue; C = clip(C, x, y, (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2); }
    return C;
  };
  for (let e = 0; e < even; e++) P = P.map((p, i) => { const m = middle(cell(i)); return [wrap ? (m[0] + Q) % Q : m[0], m[1]]; });
  if (jitter) P = P.map(p => [p[0] + (r() - 0.5) * jitter * d, clamp(p[1] + (r() - 0.5) * jitter * d, 0.02 * V, 0.98 * V)]);
  const nrmAt = (q, v) => { const e = d * 0.03, v0 = Math.max(0, v - e), v1 = Math.min(V, v + e), n = norm(cross(sub(at(q + e, v), at(q - e, v)), sub(at(q, v1), at(q, v0)))); return n; };
  const side = (() => { const q = Q * 0.31, v = V * 0.5; return dot(nrmAt(q, v), out(q, v)) < 0 ? -1 : 1; })();
  const pos = [], idx = [], info = [], put = (p, c, k) => { pos.push(...p); info.push([c, k]); return pos.length / 3 - 1; };
  P.forEach((p, i) => {
    const C = cell(i), m = middle(C), c = { q: wrap ? (m[0] + Q) % Q : m[0], v: m[1], i, r: r(), r2: r() }; if (skip && skip(c.q, c.v)) return;
    // the outline: every side cut into steps of its true length, the same from both cushions that share it
    const E = []; for (let k = 0; k < C.length; k++) { const a = C[k], b = C[(k + 1) % C.length], l = dist(at(...a), at(...b)); if (l < 0.02 * step) continue; const n = Math.max(1, Math.round(l / step)); for (let e = 0; e < n; e++) E.push([a[0] + (b[0] - a[0]) * e / n, a[1] + (b[1] - a[1]) * e / n]); }
    const n = E.length; if (n < 3) return; const H = high(c), tilt = [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5];
    const evened = (L, t) => { for (let e = 0; e < t; e++) L = L.map((q, k) => { const a = L[(k + n - 1) % n], b = L[(k + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; }); return L; };
    let last = E.map(e => put(at(...e), c, 0)), L = E;
    rings.forEach(([w, h], j) => {
      L = evened(L, 1); const now = L.map(e => { const x = m[0] + (e[0] - m[0]) * w, y = m[1] + (e[1] - m[1]) * w, g = h * H * (1 + tilt[0] * (e[0] - m[0]) / d + tilt[1] * (e[1] - m[1]) / d); return put(mad(at(x, y), nrmAt(x, y), side * g), c, h); });
      for (let k = 0; k < n; k++) { const a = last[k], b = last[(k + 1) % n], e = now[(k + 1) % n], f = now[k]; idx.push(a, b, e, a, e, f); } last = now;
    });
    // the top: a fan where it is round, a zigzag across where it is long (so it follows a bent strand)
    const T = last.map((v, k) => [v, L[k]]), D = T.map(q => dist([pos[3 * q[0]], pos[3 * q[0] + 1], pos[3 * q[0] + 2]], at(...m))), long = Math.max(...D) / Math.max(1e-6, Math.min(...D)); if (long < 2) { const o = put(mad(at(...m), nrmAt(...m), side * H), c, 1); for (let k = 0; k < n; k++) idx.push(last[k], last[(k + 1) % n], o); return; }
    let a = D.indexOf(Math.max(...D)), b = (a + 1) % n, e = (a + n - 1) % n; while (b !== e) { const pa = last[b], pb = last[e], nb = (b + 1) % n, ne = (e + n - 1) % n, l = (i, j) => Math.hypot(pos[3 * i] - pos[3 * j], pos[3 * i + 1] - pos[3 * j + 1], pos[3 * i + 2] - pos[3 * j + 2]); idx.push(last[a], pa, pb); if (nb === e || (ne !== b && l(last[ne], pa) < l(last[nb], pb))) { a = e; e = ne; } else { a = b; b = nb; } if (a === b || a === e) break; }
  });
  let o = mesh(pos, idx); normals(o);
  { let s = 0; for (let i = 0; i < idx.length; i += 3) { const [c] = info[idx[i]], u = out(c.q, c.v); s += dot([o.nrm[3 * idx[i]], o.nrm[3 * idx[i] + 1], o.nrm[3 * idx[i] + 2]], u); } if (s < 0) { for (let i = 0; i < o.idx.length; i += 3) { const t = o.idx[i]; o.idx[i] = o.idx[i + 1]; o.idx[i + 1] = t; } normals(o); } }
  info.forEach(([c, k], i) => { const q = paint(c, k, [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]]); o.col.set(q.col, 3 * i); o.rough[i] = q.rough; o.ao[i] = q.ao === undefined ? 1 : q.ao; o.kind.set([q.part || 0, Math.round(255 * q.wet), (q.grain || 0) + 32 * Math.round(7 * (q.strength || 0)), Math.round(255 * (q.move || 0))], 4 * i); });
  o = weld(o, { eps: 2e-3, angle: 180 }); normals(o); return o;
}
