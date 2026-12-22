// Light that stands still, worked out once a vertex: how much sky it sees, the sun, how thick it is, colour thrown from
// its neighbours. Every length is given in model units; there is no ground unless one is given. The rays are the
// picnic's (bake.mjs); discs and density are written after Cloud Forest (src/life/ants/brood/sculpt.ts occlude,
// src/world/botany/mesh.ts shadeCanopy):
//   MIT License. Copyright (c) 2026 Robin Witzner. The full text: packages/dive3/LICENSE-cloud-forest.txt
//   (the above copyright notice and that permission notice are to be kept in all copies or substantial portions).
import { GOLDEN, TAU, rng, norm, onb, clamp, dot } from './math.mjs';
import { count, at, put, bounds, groups } from './mesh.mjs';
import { build } from './bvh.mjs';

const disc = (n, up) => Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n), a = i * GOLDEN; return up(r, a); });
// light(m, { bvh, reach, rays, ground, sun, thick, bounce }) -> m, its ao, sun and thick filled in.
//   bvh     what may stand in the way (build([..]); default: the mesh alone)
//   reach   how far a neighbour still darkens (default: a quarter of the mesh's size)
//   rays    a vertex, 96                      ground  the height of a floor under it, or none
//   sun     the way to the sun, or none: ao only; spread: its half width in degrees, 1.5. Only what other parts throw on it: that
//           a face looks away from the sun is the shader's to say (its light reaches round an edge, so a cut here would show)
//   thick   the most thickness worth knowing: rays inwards, up to 49 degrees off, evened out: one ray alone jumps from vertex to
//           vertex, and light that comes through shows it (0: leave m.thick as the maker gave it)
//   bounce  0..1: how much of its neighbours' colour a shaded place takes on
//   even    how many times the result is evened out over the mesh, 1; add: true multiplies into the ao that is there
//   skin    how far off the surface a ray starts (default: reach / 300)
export function light(m, { bvh, reach, rays = 96, ground, sun, spread = 1.5, thick = 0, bounce = 0, even = 1, seed = 1, add = false, skin } = {}) {
  const B = bvh || build(m), n = count(m), R = reach || bounds(m).size / 4, e = skin || R / 300, r = rng(seed), H = disc(rays, (q, a) => [q * Math.cos(a), q * Math.sin(a), Math.sqrt(1 - q * q)]);
  const S = sun ? norm(sun) : null, C = S ? disc(16, (q, a) => { const t = Math.tan(spread * Math.PI / 180) * q; return norm([t * Math.cos(a), t * Math.sin(a), 1]); }) : null, [s1, s2] = S ? onb(S) : [], ao = new Float32Array(n), sv = new Float32Array(n), tint = bounce ? new Float32Array(3 * n) : null, W = thick ? disc(14, (q, w) => [0.75 * q * Math.cos(w), 0.75 * q * Math.sin(w), Math.sqrt(1 - 0.5625 * q * q)]) : null, L = B.last, far = B.size * 20;
  for (let i = 0; i < n; i++) {
    const p = at(m.pos, i), N = at(m.nrm, i), [a, b] = onb(N), w = r() * TAU, cw = Math.cos(w), sw = Math.sin(w), ox = p[0] + N[0] * e, oy = p[1] + N[1] * e, oz = p[2] + N[2] * e; let occ = 0;
    for (const h of H) {
      const x = h[0] * cw - h[1] * sw, y = h[0] * sw + h[1] * cw, dx = a[0] * x + b[0] * y + N[0] * h[2], dy = a[1] * x + b[1] * y + N[1] * h[2], dz = a[2] * x + b[2] * y + N[2] * h[2];
      let t = B.ray(ox, oy, oz, dx, dy, dz, R, false); const f = t < R ? L.f : -1; if (ground !== undefined && ground !== null && dy < 0) t = Math.min(t, (ground - oy) / dy > 0 ? (ground - oy) / dy : 0);
      if (t < R) { const q = t / R, k = 1 - q * q; occ += k; if (tint && f >= 0) { const g = B.face(f); for (let c = 0; c < 3; c++) tint[3 * i + c] += k * (g.m.col[3 * g.v[0] + c] * (1 - L.u - L.v) + g.m.col[3 * g.v[1] + c] * L.u + g.m.col[3 * g.v[2] + c] * L.v); } }
    }
    ao[i] = 1 - occ / rays; if (tint) for (let c = 0; c < 3; c++) tint[3 * i + c] /= rays;
    if (S) { let v = 0; const o = [p[0] + N[0] * e * 2, p[1] + N[1] * e * 2, p[2] + N[2] * e * 2]; for (const h of C) { let d = [0, 1, 2].map(k => s1[k] * h[0] + s2[k] * h[1] + S[k] * h[2]); const c = dot(d, N); if (c < 0.12) d = norm([0, 1, 2].map(k => d[k] + N[k] * (0.12 - c))); if (!B.hit(o, d, far)) v++; } sv[i] = v / C.length; }
    if (thick) { let sum = 0, all = 0; for (const h of W) { const x = h[0] * cw - h[1] * sw, y = h[0] * sw + h[1] * cw, d = [0, 1, 2].map(c => a[c] * x + b[c] * y - N[c] * h[2]); sum += h[2] * Math.min(thick, h[2] * B.ray(p[0] - N[0] * e * 0.5, p[1] - N[1] * e * 0.5, p[2] - N[2] * e * 0.5, d[0], d[1], d[2], thick / h[2], false)); all += h[2]; } m.thick[i] = sum / all; }
  }
  smoothed(m, [ao, ...(S ? [sv] : [])], even); if (tint) smoothed(m, [tint], even, 3);
  for (let i = 0; i < n; i++) { m.ao[i] = add ? m.ao[i] * ao[i] : ao[i]; if (S) m.sun[i] = sv[i]; if (tint) for (let c = 0; c < 3; c++) m.col[3 * i + c] = clamp(m.col[3 * i + c] * (1 - 0.5 * bounce * (1 - ao[i])) + bounce * 0.5 * tint[3 * i + c] * m.col[3 * i + c] * 3); }
  if (thick) smoothed(m, [m.thick], even + 2);
  return m;
}
// arrays evened out along the edges (vertices at one place count as one): takes the speckle out of rays
export function smoothed(m, arrays, times = 1, w = 1) {
  if (!times) return m; const n = count(m), g = groups(m), T = m.idx;
  for (let q = 0; q < times; q++) for (const A of arrays) {
    const s = new Float64Array(w * n), k = new Float64Array(n), own = new Float64Array(w * n), o = new Float64Array(n);
    for (let i = 0; i < n; i++) { o[g[i]]++; for (let c = 0; c < w; c++) own[w * g[i] + c] += A[w * i + c]; }
    for (let f = 0; f < T.length; f += 3) for (let e = 0; e < 3; e++) { const a = g[T[f + e]], b = g[T[f + (e + 1) % 3]]; if (a === b) continue; k[a]++; k[b]++; for (let c = 0; c < w; c++) { s[w * a + c] += own[w * b + c] / o[b]; s[w * b + c] += own[w * a + c] / o[a]; } }
    for (let i = 0; i < n; i++) { const a = g[i]; for (let c = 0; c < w; c++) A[w * i + c] = k[a] ? 0.5 * own[w * a + c] / o[a] + 0.5 * s[w * a + c] / k[a] : A[w * i + c]; }
  }
  return m;
}
// discs(m, parts) -> m: how much each part of a figure shades the others, from the rings of their lofts: each ring stands
// for a disc, each vertex keeps the largest. parts: the lofts that were merged into m, in that order (a mesh without
// rings only takes shade). k: how dark at most; far: in ring radii
export function discs(m, parts, { k = 0.67, far = 5.5 } = {}) {
  const D = parts.map(q => { if (!q.ring) return []; const L = []; for (let i = 0; i < count(q); i++) { const j = q.ring[i], e = L[j] || (L[j] = [0, 0, 0, 0, 0]); for (let c = 0; c < 3; c++) e[c] += q.pos[3 * i + c]; e[4]++; } L.forEach(e => { for (let c = 0; c < 3; c++) e[c] /= e[4]; }); for (let i = 0; i < count(q); i++) { const e = L[q.ring[i]]; e[3] += ((q.pos[3 * i] - e[0]) ** 2 + (q.pos[3 * i + 1] - e[1]) ** 2 + (q.pos[3 * i + 2] - e[2]) ** 2) / e[4]; } return L.filter(e => e && e[3] > 0); });
  let v = 0; parts.forEach((q, s) => { for (let i = 0; i < count(q); i++, v++) { let worst = 0; const p = at(m.pos, v), N = at(m.nrm, v); D.forEach((L, t) => { if (t === s) return; for (const [cx, cy, cz, r2] of L) { const x = cx - p[0], y = cy - p[1], z = cz - p[2], d2 = x * x + y * y + z * z; if (d2 > far * far * r2) continue; const f = x * N[0] + y * N[1] + z * N[2]; if (f < 0 && f * f > 0.73 * r2) continue; const cover = Math.min(1, r2 / (d2 + 1e-9 * r2)), o = cover * clamp(0.14 + 0.42 * cover + 0.87 * f / Math.sqrt(d2 + 1e-9 * r2)) * (1 - d2 / (far * far * r2)); if (o > worst) worst = o; } }); m.ao[v] *= 1 - k * worst; } });
  return m;
}
// density(m, grid) -> sample(x, y, z): how full the space is: each triangle's area dropped into a grid and blurred, then
// every vertex darkened by what stands about it (a crown's dark inside, a packed room). grid: { n (cells along the
// longest side, 64), k (how dark, 1.6), free (what does not darken yet, 0.4) }
export function density(m, { n = 64, k = 1.6, free = 0.4 } = {}) {
  const b = bounds(m), c = b.size / n, D = [0, 1, 2].map(q => Math.ceil((b.hi[q] - b.lo[q]) / c) + 4), O = b.lo.map(v => v - 2 * c), sx = D[0], sy = D[0] * D[1]; let A = new Float32Array(sy * D[2]), Q = new Float32Array(A.length);
  const cell = (x, y, z) => Math.floor((x - O[0]) / c) + sx * Math.floor((y - O[1]) / c) + sy * Math.floor((z - O[2]) / c);
  for (let f = 0; f < m.idx.length; f += 3) { const [p, q, r] = [0, 1, 2].map(e => at(m.pos, m.idx[f + e])), u = q.map((v, e) => v - p[e]), w = r.map((v, e) => v - p[e]), a = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; A[cell((p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3, (p[2] + q[2] + r[2]) / 3)] += a / (c * c); }
  for (const s of [1, sx, sy]) { for (let i = s; i < A.length - s; i++) Q[i] = 0.25 * (A[i - s] + A[i + s]) + 0.5 * A[i]; [A, Q] = [Q, A]; }
  const sample = (x, y, z) => { const p = [x, y, z].map((v, q) => clamp((v - O[q]) / c - 0.5, 0, D[q] - 1.001)), i = p.map(Math.floor), f = p.map((v, q) => v - i[q]), g = (a, d, e) => A[Math.min(A.length - 1, i[0] + a + sx * (i[1] + d) + sy * (i[2] + e))]; let s = 0; for (let e = 0; e < 8; e++) { const a = e & 1, d = (e >> 1) & 1, h = e >> 2; s += g(a, d, h) * (a ? f[0] : 1 - f[0]) * (d ? f[1] : 1 - f[1]) * (h ? f[2] : 1 - f[2]); } return s; };
  for (let i = 0; i < count(m); i++) m.ao[i] /= 1 + k * Math.max(0, sample(...at(m.pos, i)) - free);
  return sample;
}
export { put };
