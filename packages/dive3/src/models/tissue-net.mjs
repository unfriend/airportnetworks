// Height fields over strewn points, for tissue.mjs and cells.mjs: points are laid along the lines that matter (the lip of a
// channel, the foot of a wall), joined by Delaunay's rule, and each has its own depth. A wall is two rows of points a little
// apart, so it is steep, whole and rounded where wanted, and nothing has a hole.
const { abs, sqrt, hypot, max, min } = Math;
// points [[x, z, ...]] -> triangles [a, b, c], seen from above anticlockwise on (x, -z)
export function delaunay(P) {
  const n = P.length; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); y0 = min(y0, p[1]); y1 = max(y1, p[1]); }
  const S = max(x1 - x0, y1 - y0) || 1, X = new Float64Array(n + 3), Y = new Float64Array(n + 3); for (let i = 0; i < n; i++) { const h = Math.sin(i * 12.9898) * 43758.5453, g = Math.sin(i * 78.233) * 12543.2341; X[i] = (P[i][0] - x0) / S + 1e-7 * (h - Math.floor(h)); Y[i] = (P[i][1] - y0) / S + 1e-7 * (g - Math.floor(g)); }
  X[n] = -30; Y[n] = -20; X[n + 1] = 30; Y[n + 1] = -20; X[n + 2] = 0.5; Y[n + 2] = 40;
  // triangles: three corners, three neighbours (across the side facing that corner)
  const T = [n, n + 1, n + 2], N = [-1, -1, -1]; let last = 0; const dead = [], G = Math.ceil(sqrt(n) / 2) || 1;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => { const ra = Math.floor(Y[a] * G), rb = Math.floor(Y[b] * G); return ra - rb || (ra & 1 ? X[b] - X[a] : X[a] - X[b]); });
  const side = (a, b, x, y) => (X[b] - X[a]) * (y - Y[a]) - (Y[b] - Y[a]) * (x - X[a]);
  const inside = (t, x, y) => { const a = T[3 * t], b = T[3 * t + 1], c = T[3 * t + 2], ax = X[a] - x, ay = Y[a] - y, bx = X[b] - x, by = Y[b] - y, cx = X[c] - x, cy = Y[c] - y, A = ax * ax + ay * ay, B = bx * bx + by * by, C = cx * cx + cy * cy; return ax * (by * C - B * cy) - ay * (bx * C - B * cx) + A * (bx * cy - by * cx) > 0; };
  for (const i of order) {
    const x = X[i], y = Y[i]; let t = last;
    for (let guard = 0; guard < 4 * n + 100; guard++) { let go = -1; for (let k = 0; k < 3; k++) if (side(T[3 * t + (k + 1) % 3], T[3 * t + (k + 2) % 3], x, y) < 0) { go = N[3 * t + k]; if (go >= 0) break; } if (go < 0) break; t = go; }
    const bad = [t], mark = new Set(bad), rim = [];
    for (let q = 0; q < bad.length; q++) for (let k = 0; k < 3; k++) { const o = N[3 * bad[q] + k]; if (o >= 0 && mark.has(o)) continue; if (o >= 0 && inside(o, x, y)) { mark.add(o); bad.push(o); } else rim.push([T[3 * bad[q] + (k + 1) % 3], T[3 * bad[q] + (k + 2) % 3], o, bad[q]]); }
    const made = rim.map((r, k) => { const id = k < bad.length ? bad[k] : T.length / 3 + k - bad.length; return id; });
    const from = new Map(); rim.forEach((r, k) => { const id = made[k]; T[3 * id] = r[0]; T[3 * id + 1] = r[1]; T[3 * id + 2] = i; N[3 * id + 2] = r[2]; from.set(r[0], id); });
    rim.forEach((r, k) => { const id = made[k]; if (r[2] >= 0) { for (let e = 0; e < 3; e++) { const a = T[3 * r[2] + (e + 1) % 3], b = T[3 * r[2] + (e + 2) % 3]; if (a === r[1] && b === r[0]) N[3 * r[2] + e] = id; } } const nx = from.get(r[1]); N[3 * id] = nx; N[3 * nx + 1] = id; });
    last = made[0]; void dead;
  }
  const out = []; for (let t = 0; t < T.length / 3; t++) if (T[3 * t] < n && T[3 * t + 1] < n && T[3 * t + 2] < n) out.push([T[3 * t], T[3 * t + 2], T[3 * t + 1]]);
  return out;
}
// points not nearer than `gap(p)` to one already there; the first ones win
export function strew(list, gap, cell = 1) {
  const G = new Map(), out = [], id = (a, b) => a * 65536 + b;
  for (const p of list) { const g = typeof gap === 'function' ? gap(p) : gap, i = Math.floor(p[0] / cell), j = Math.floor(p[1] / cell), r = Math.ceil(g / cell); let ok = true; for (let a = -r; a <= r && ok; a++) for (let b = -r; b <= r && ok; b++) for (const q of G.get(id(i + a, j + b)) || []) if ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < g * g) { ok = false; break; } if (ok) { out.push(p); const k = id(i, j); (G.get(k) || G.set(k, []).get(k)).push(p); } }
  return out;
}
// the line where f(x, z) = level, walked to from near it: moves p along f's slope
export function walk(f, p, level, tries = 5, h = 0.05) {
  let [x, z] = p; for (let k = 0; k < tries; k++) { const d = f(x, z) - level, gx = (f(x + h, z) - f(x - h, z)) / (2 * h), gz = (f(x, z + h) - f(x, z - h)) / (2 * h), g = gx * gx + gz * gz; if (g < 1e-4) return null; const s = d / g; x -= s * gx; z -= s * gz; if (abs(d) < 0.01) return [x, z]; }
  return abs(f(x, z) - level) < 0.15 ? [x, z] : null;
}
// a mesh of F from places [[x, z, depth]] (depth downwards) and triangles; keep(a, b, c) leaves some out
export function field(F, P, T, keep) {
  const pos = new Float32Array(3 * P.length), idx = []; P.forEach((p, i) => { pos[3 * i] = p[0]; pos[3 * i + 1] = p[2]; pos[3 * i + 2] = p[1]; });
  for (const t of T) if (!keep || keep(P[t[0]], P[t[1]], P[t[2]])) idx.push(t[0], t[1], t[2]);
  // (only the points in use)
  const use = new Int32Array(P.length).fill(-1), at = []; for (const i of idx) if (use[i] < 0) { use[i] = at.length; at.push(i); }
  const q = new Float32Array(3 * at.length); at.forEach((i, k) => q.set(pos.subarray(3 * i, 3 * i + 3), 3 * k)); const m = F.mesh(q, Uint32Array.from(idx, i => use[i]), {}); m.from = at;
  // normals by the triangles' areas, on (x, -depth, z), turned back: 'ride' meshes keep depth as y
  const n = new Float32Array(q.length); for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => 3 * use[idx[t + k]]), ux = q[b] - q[a], uy = -(q[b + 1] - q[a + 1]), uz = q[b + 2] - q[a + 2], vx = q[c] - q[a], vy = -(q[c + 1] - q[a + 1]), vz = q[c + 2] - q[a + 2], N = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const k of [a, b, c]) { n[k] += N[0]; n[k + 1] += N[1]; n[k + 2] += N[2]; } }
  for (let i = 0; i < n.length; i += 3) { const l = hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } m.nrm = n; return m;
}
// the lines on which f = level inside [-R, R] squared, walked over a grid of step h: [{ pts: [[x, z]], closed }]
export function contours(f, level, R, h) {
  const n = Math.ceil(2 * R / h), V = new Float64Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) V[j * (n + 1) + i] = f(-R + i * h, -R + j * h) - level + 1e-7;
  const pt = new Map(), next = new Map(), cut = (i, j, d) => { const k = 2 * (j * (n + 1) + i) + d; if (!pt.has(k)) { const a = V[j * (n + 1) + i], b = d ? V[(j + 1) * (n + 1) + i] : V[j * (n + 1) + i + 1], t = a / (a - b); pt.set(k, [-R + (i + (d ? 0 : t)) * h, -R + (j + (d ? t : 0)) * h]); } return k; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = V[j * (n + 1) + i] > 0, b = V[j * (n + 1) + i + 1] > 0, c = V[(j + 1) * (n + 1) + i + 1] > 0, d = V[(j + 1) * (n + 1) + i] > 0, m = a + 2 * b + 4 * c + 8 * d; if (!m || m === 15) continue;
    // (each piece keeps the high side on the same hand)
    const T = () => cut(i, j, 0), B = () => cut(i, j + 1, 0), L = () => cut(i, j, 1), Q = () => cut(i + 1, j, 1), go = (p, q) => next.set(p, q);
    if (m === 1) go(T(), L()); else if (m === 2) go(Q(), T()); else if (m === 3) go(Q(), L()); else if (m === 4) go(B(), Q()); else if (m === 5) { go(T(), L()); go(B(), Q()); } else if (m === 6) go(B(), T()); else if (m === 7) go(B(), L()); else if (m === 8) go(L(), B()); else if (m === 9) go(T(), B()); else if (m === 10) { go(Q(), T()); go(L(), B()); } else if (m === 11) go(Q(), B()); else if (m === 12) go(L(), Q()); else if (m === 13) go(T(), Q()); else if (m === 14) go(L(), T());
  }
  const into = new Set(next.values()), out = [], used = new Set(), run = s => { const l = []; let k = s; while (k !== undefined && !used.has(k)) { used.add(k); l.push(pt.get(k)); k = next.get(k); } return { pts: l, closed: k === s }; };
  for (const s of next.keys()) if (!into.has(s)) out.push(run(s)); for (const s of next.keys()) if (!used.has(s)) out.push(run(s)); return out.filter(l => l.pts.length > 2);
}
// a line at even steps, `step(p)` apart: [[x, z, tx, tz]], its way along
// (with `sag`: closer where the line bends, so that no chord lies further off it than sag(point))
export function even(line, step, sag) {
  const P = line.closed ? [...line.pts, line.pts[0]] : line.pts, out = []; let left = 0;
  if (sag) {
    const n = line.pts.length, S = [0], T = []; for (let i = 0; i + 1 < P.length; i++) { S.push(S[i] + hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); T.push(Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])); }
    const all = S[S.length - 1], at = q => { if (line.closed) q = ((q % all) + all) % all; else q = Math.min(all - 1e-9, Math.max(0, q)); let a = 0, b = T.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (S[m] <= q) a = m; else b = m - 1; } return a; }; void n;
    const bend = q => { let w = 0; for (const c of [-0.5, 0, 0.5]) { let d = T[at(q + c + 0.6)] - T[at(q + c - 0.6)]; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); w = Math.max(w, Math.abs(d) / 1.2); } return w; };
    for (let q = 0; q < all - (line.closed ? 0.3 : 0);) { const i = at(q), a = P[i], b = P[i + 1], l = S[i + 1] - S[i] || 1, f = (q - S[i]) / l, p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], g = sag(p); out.push([...p, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); q += Math.max(0.45, Math.min(step(p), Math.sqrt(8 * g / (bend(q) + 1e-6)))); }
    return out;
  }
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-9) continue; let s = left; while (s < l) { const p = [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]; out.push([...p, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); s += step(p); } left = s - l; }
  return out;
}
