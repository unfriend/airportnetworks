// Cloth that hangs by itself: a mesh of cloth, a little larger than what it lies on, let down on the body until it rests. Its folds
// are where a weight, a pinch or too much cloth makes them, none is drawn. Position based dynamics (Mueller and others 2007), in
// millimetres of P: threads that do not stretch, a stiffness against bending, the body and the blanket under it, friction, and the
// cloth itself in its own way. Nothing random: the same cloth, body and numbers always give the same folds.
import { clamp } from '../../../../tools/forms/math.mjs';
import { count, normals } from '../../../../tools/forms/mesh.mjs';

// a distance sampled on a grid, for the many questions: { d(x, y, z), g(x, y, z, out) } (out: the way out, one long)
export function sampled(f, lo, hi, h = 5) {
  const N = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / h) + 1), [a, b, c] = N, D = new Float32Array(a * b * c); let i = 0; for (let z = 0; z < c; z++) for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) D[i++] = f(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h);
  const at = (x, y, z) => { x = clamp((x - lo[0]) / h, 0, a - 1.001); y = clamp((y - lo[1]) / h, 0, b - 1.001); z = clamp((z - lo[2]) / h, 0, c - 1.001); const X = x | 0, Y = y | 0, Z = z | 0, u = x - X, v = y - Y, w = z - Z, o = (Z * b + Y) * a + X, q = o + a * b; return ((D[o] * (1 - u) + D[o + 1] * u) * (1 - v) + (D[o + a] * (1 - u) + D[o + a + 1] * u) * v) * (1 - w) + ((D[q] * (1 - u) + D[q + 1] * u) * (1 - v) + (D[q + a] * (1 - u) + D[q + a + 1] * u) * v) * w; };
  const g = (x, y, z, out) => { const e = h * 0.6; let p = at(x + e, y, z) - at(x - e, y, z), q = at(x, y + e, z) - at(x, y - e, z), r = at(x, y, z + e) - at(x, y, z - e); const l = Math.hypot(p, q, r) || 1; out[0] = p / l; out[1] = q / l; out[2] = r / l; };
  return { d: at, g };
}
// drape(m, o) -> Mesh, the cloth at rest. body: sampled(); gap: how far off the body it lies; floor: the height of what is under it; more(p, d): how much
// longer than drawn a thread at p in the direction d is; hold(p, i): 0 free .. 1 held where it is, or [x, y, z] of these; steps, turns: how long; bend: 0..1; fall: mm a step and step; rub: friction
export function drape(m, { body, gap = 2.4, floor = -1e9, more = () => 1, hold = () => 0, steps = 240, turns = 10, bend = 0.12, fall = 0.10, rub = 0.5, thick = 5, grow = 0.5 }) {
  const n = count(m), T = m.idx, X = Float64Array.from(m.pos), P = Float64Array.from(m.pos), O = Float64Array.from(m.pos), H = new Float64Array(3 * n), E = new Map(), q = i => [O[3 * i], O[3 * i + 1], O[3 * i + 2]];
  for (let f = 0; f < T.length; f += 3) for (let k = 0; k < 3; k++) { const a = T[f + k], b = T[f + (k + 1) % 3], c = T[f + (k + 2) % 3], key = a < b ? a * n + b : b * n + a, e = E.get(key); if (e) e.push(c); else E.set(key, [Math.min(a, b), Math.max(a, b), c]); }
  const len = (a, b) => Math.hypot(O[3 * a] - O[3 * b], O[3 * a + 1] - O[3 * b + 1], O[3 * a + 2] - O[3 * b + 2]), long = (a, b) => { const l = len(a, b) || 1e-6; return l * more([(O[3 * a] + O[3 * b]) / 2, (O[3 * a + 1] + O[3 * b + 1]) / 2, (O[3 * a + 2] + O[3 * b + 2]) / 2], [(O[3 * b] - O[3 * a]) / l, (O[3 * b + 1] - O[3 * a + 1]) / l, (O[3 * b + 2] - O[3 * a + 2]) / l]); };
  // the threads (A, B, how long they were, how long they get, how hard they hold: a thread pushed together gives more than one pulled) and the stays across each of them
  const L = [...E.values()], s = L.length, A = new Int32Array(2 * s), B = new Int32Array(2 * s), L0 = new Float64Array(2 * s), L1 = new Float64Array(2 * s), K = new Float64Array(2 * s); let c = 0;
  for (const [a, b] of L) { A[c] = a; B[c] = b; L0[c] = len(a, b); L1[c] = long(a, b); K[c++] = 1; }
  const threads = c, flat = (l, a1, b1, a2, b2) => { const x1 = (a1 * a1 - b1 * b1 + l * l) / (2 * l), y1 = Math.sqrt(Math.max(0, a1 * a1 - x1 * x1)), x2 = (a2 * a2 - b2 * b2 + l * l) / (2 * l), y2 = Math.sqrt(Math.max(0, a2 * a2 - x2 * x2)); return Math.hypot(x1 - x2, y1 + y2); };
  for (const [a, b, u, v] of L) if (v !== undefined) { A[c] = u; B[c] = v; L0[c] = flat(len(a, b), len(a, u), len(b, u), len(a, v), len(b, v)); L1[c] = flat(long(a, b), long(a, u), long(b, u), long(a, v), long(b, v)); K[c++] = bend; }
  // (the threads in an order that does not run along the mesh: a sweep would pull all the slack one way)
  const order = Int32Array.from({ length: c }, (_, i) => i); { let r = 12345; for (let i = c - 1; i > 0; i--) { r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; const j = (r >>> 0) % (i + 1), t = order[i]; order[i] = order[j]; order[j] = t; } }
  for (let i = 0; i < n; i++) { const h = hold(q(i), i), a = Array.isArray(h) ? h : [h, h, h]; H[3 * i] = a[0]; H[3 * i + 1] = a[1]; H[3 * i + 2] = a[2]; }
  const G = [0, 0, 0], cell = thick, key = (x, y, z) => ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 65535, head = new Int32Array(65536), next = new Int32Array(n);
  for (let t = 0; t < steps; t++) {
    const g = clamp(t / (steps * grow)), damp = t > steps * 0.8 ? 0.86 : 0.965;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const j = 3 * i + k; let v = (X[j] - P[j]) * damp; v = clamp(v, -3, 3); P[j] = X[j]; X[j] += v - (k === 2 ? fall : 0); }
    for (let u = 0; u < turns; u++) {
      for (let w = 0; w < c; w++) { const e = order[w], a = 3 * A[e], b = 3 * B[e], x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-9, r = L0[e] + (L1[e] - L0[e]) * g, d = (l - r) / l * 0.5 * (e < threads ? (l > r ? 1 : 0.8) : K[e]); X[a] += x * d; X[a + 1] += y * d; X[a + 2] += z * d; X[b] -= x * d; X[b + 1] -= y * d; X[b + 2] -= z * d; }
      // the body, the blanket, what is held
      for (let i = 0; i < n; i++) {
        const j = 3 * i, d = body.d(X[j], X[j + 1], X[j + 2]) - gap; let hit = 0;
        if (d < 0) { body.g(X[j], X[j + 1], X[j + 2], G); X[j] -= G[0] * d; X[j + 1] -= G[1] * d; X[j + 2] -= G[2] * d; hit = 1; }
        if (X[j + 2] < floor) { X[j + 2] = floor; hit = 1; }
        if (hit) { const f = Math.min(1, rub); X[j] += (P[j] - X[j]) * f * 0.5; X[j + 1] += (P[j + 1] - X[j + 1]) * f * 0.5; }
        for (let k = 0; k < 3; k++) if (H[j + k]) X[j + k] += (O[j + k] - X[j + k]) * H[j + k];
      }
    }
    // the cloth keeps out of its own way
    if (thick && t % 2 === 1) {
      head.fill(-1); for (let i = 0; i < n; i++) { const h = key(Math.floor(X[3 * i] / cell), Math.floor(X[3 * i + 1] / cell), Math.floor(X[3 * i + 2] / cell)); next[i] = head[h]; head[h] = i; }
      for (let i = 0; i < n; i++) { const x = X[3 * i], y = X[3 * i + 1], z = X[3 * i + 2], cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell); for (let dz = -1; dz < 2; dz++) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) for (let j = head[key(cx + dx, cy + dy, cz + dz)]; j >= 0; j = next[j]) { if (j <= i) continue; const a = X[3 * j] - x, b = X[3 * j + 1] - y, e = X[3 * j + 2] - z, l = Math.sqrt(a * a + b * b + e * e); if (l >= thick || l < 1e-6 || len(i, j) < 2.4 * thick) continue; const w = (thick - l) / l * 0.35; X[3 * i] -= a * w; X[3 * i + 1] -= b * w; X[3 * i + 2] -= e * w; X[3 * j] += a * w; X[3 * j + 1] += b * w; X[3 * j + 2] += e * w; } }
    }
  }
  const o = { ...m, pos: Float32Array.from(X), nrm: m.nrm.slice() }; delete o.tan; normals(o); o.was = m.pos; return o;
}
// each face in four, its new corners on a smooth surface through its neighbours' slopes; `also` arrays of 3 a corner go along
export function finer(m, also = []) {
  const n = count(m), key = new Map(), add = [], T = [], mid = (a, b) => { const k = a < b ? a * n + b : b * n + a; let i = key.get(k); if (i === undefined) { i = n + add.length; add.push([a, b]); key.set(k, i); } return i; };
  for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [m.idx[f], m.idx[f + 1], m.idx[f + 2]], x = mid(a, b), y = mid(b, c), z = mid(c, a); T.push(a, x, z, x, b, y, z, y, c, x, y, z); }
  const grow = (A, bow) => { const o = new Float32Array(3 * (n + add.length)); o.set(A); add.forEach(([a, b], i) => { let up = [0, 0, 0]; if (bow) { const e = [0, 1, 2].map(k => A[3 * b + k] - A[3 * a + k]), s = [0, 1, 2].reduce((q, k) => q + (m.nrm[3 * b + k] - m.nrm[3 * a + k]) * e[k], 0) / 8; up = [0, 1, 2].map(k => s * (m.nrm[3 * a + k] + m.nrm[3 * b + k]) / 2); } for (let k = 0; k < 3; k++) o[3 * (n + i) + k] = (A[3 * a + k] + A[3 * b + k]) / 2 + up[k]; }); return o; };
  const o = { pos: grow(m.pos, true), idx: Uint32Array.from(T), nrm: grow(m.nrm) }; normals(o); return [o, ...also.map(a => grow(a))];
}
// a few turns of evening out, the edge along itself alone
export function evened(m, times = 2, w = 0.5) {
  const n = count(m), E = new Map(), N = Array.from({ length: n }, () => []), R = Array.from({ length: n }, () => []); for (let f = 0; f < m.idx.length; f += 3) for (let k = 0; k < 3; k++) { const a = m.idx[f + k], b = m.idx[f + (k + 1) % 3], q = a < b ? a * n + b : b * n + a; E.set(q, (E.get(q) || 0) + 1); }
  for (const [q, c] of E) { const a = Math.floor(q / n), b = q % n; N[a].push(b); N[b].push(a); if (c === 1) { R[a].push(b); R[b].push(a); } }
  let p = Float32Array.from(m.pos); for (let t = 0; t < times; t++) { const o = p.slice(); for (let i = 0; i < n; i++) { const l = R[i].length ? R[i] : N[i]; if (!l.length) continue; for (let k = 0; k < 3; k++) { let s = 0; for (const j of l) s += p[3 * j + k]; o[3 * i + k] = p[3 * i + k] * (1 - w) + s / l.length * w; } } p = o; }
  const o = { ...m, pos: p, nrm: m.nrm.slice() }; normals(o); return o;
}
