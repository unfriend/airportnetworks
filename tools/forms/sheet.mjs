// Things that are thin: a sheet always has two faces, a thickness and a rolled rim. Also leaves, and ground on rings.
//
// blade() is written after Cloud Forest's leaf (src/world/botany/mesh.ts, arc and blade):
//   MIT License. Copyright (c) 2026 Robin Witzner. The full text: packages/dive3/LICENSE-cloud-forest.txt
//   (the above copyright notice and that permission notice are to be kept in all copies or substantial portions).
import { clamp, mix, norm, cross, sub, add, mul, mad, dot, dist, len, TAU } from './math.mjs';
import { mesh, normals, count, at as get } from './mesh.mjs';

const steps = (n, L, near, on0, on1) => {   // n even steps of 0..1, and rows packed towards the rolled edges
  if (Array.isArray(n)) return n; const o = Array.from({ length: n + 1 }, (_, i) => i / n);
  for (const q of near) { if (on0) o.push(q / L); if (on1) o.push(1 - q / L); }
  o.sort((a, b) => a - b); const gap = 0.35 * Math.min(1 / n, near.length ? near[0] / L * 1.4 : 1); return o.filter((v, i) => v >= 0 && v <= 1 && (i === 0 || v - o[i - 1] > 1e-9)).reduce((r, v) => { if (!r.length || v - r[r.length - 1] > gap || v === 1) { if (v === 1 && r.length && 1 - r[r.length - 1] <= gap) r.pop(); r.push(v); } return r; }, []);
};
// sheet(at(u, v), { nu, nv, thick, rim }) -> Mesh, closed. at gives the middle surface: [x, y, z, occlusion, pigment], u
// and v 0..1. thick: its thickness, a number or a function of (u, v). rim: how thick the rolled edge is (default: the
// thickness itself, a plain round edge; more makes a bead that thins over 1.6 times its width). edges: which borders are
// rolled, { u0, u1, v0, v1 } (0: only rounded). nu, nv: steps, or lists of u and v; rows are packed at a rolled edge.
// closed: u runs round (a ribbon, a skirt). kind stays free; face says top 0, underside 1, rim 2; uv is (u, v)
export function sheet(at, { nu, nv, thick, rim, edges = {}, closed = false, rimRows = 4 } = {}) {
  const th = typeof thick === 'function' ? thick : () => thick, E = { u0: 1, u1: 1, v0: 1, v1: 1, ...edges }, bead = rim || 0;
  const long = f => { let s = 0, p = f(0); for (let i = 1; i <= 32; i++) { const q = f(i / 32); s += dist(p, q); p = q; } return s; }, Lu = long(t => at(t, 0.5)), Lv = long(t => at(0.5, t)), near = bead ? [0.35, 0.8, 1.5].map(k => k * bead) : [];
  const U = steps(nu, Lu, near, !closed && E.u0, !closed && E.u1), V = steps(nv, Lv, near, E.v0, E.v1), a = closed ? U.length - 1 : U.length, b = V.length, M = V.map(v => U.slice(0, a).map(u => at(u, v)));
  const D = (p, q) => dist(p, q), W = i => (i + a) % a, H = M.map(r => r.map(() => 0)), run = (n, f) => { const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + f(i)); return s; };
  // half the thickness everywhere, let out to half the bead near a rolled border
  const du = M.map(r => run(a, i => D(r[i], r[i - 1]))), dv = Array.from({ length: a }, (_, i) => run(b, j => D(M[j][i], M[j - 1][i])));
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) {
    let h = th(U[i], V[j]) / 2;
    if (bead) for (const [on, d] of [[!closed && E.u0, du[j][i]], [!closed && E.u1, du[j][a - 1] - du[j][i]], [E.v0, dv[i][j]], [E.v1, dv[i][b - 1] - dv[i][j]]]) if (on) { const x = d / (1.6 * bead); if (x < 1) { const k = 1 - x * x * (3 - 2 * x); h = Math.max(h, mix(h, bead * on / 2, k)); } }
    H[j][i] = h;
  }
  const N = M.map((r, j) => r.map((p, i) => { const l = closed ? r[W(i - 1)] : r[Math.max(0, i - 1)], q = closed ? r[W(i + 1)] : r[Math.min(a - 1, i + 1)], d = M[Math.max(0, j - 1)][i], u = M[Math.min(b - 1, j + 1)][i]; return norm(cross(sub(q, l), sub(u, d))); }));
  const pos = [], ao = [], pig = [], face = [], uv = [], tk = [], push = (p, q, f, i, j) => { pos.push(p[0], p[1], p[2]); ao.push(q[3] === undefined ? 1 : q[3]); pig.push(q[4] || 0); face.push(f); uv.push(U[i], V[j]); tk.push(2 * H[j][i]); return pos.length / 3 - 1; };
  const top = M.map((r, j) => r.map((p, i) => push(mad(p, N[j][i], H[j][i]), p, 0, i, j))), bot = M.map((r, j) => r.map((p, i) => push(mad(p, N[j][i], -H[j][i]), p, 1, i, j))), T = [];
  const q4 = (A, B, C, Q) => { const P = i => pos.slice(3 * i, 3 * i + 3); if (D(P(A), P(C)) <= D(P(B), P(Q))) T.push(A, B, C, A, C, Q); else T.push(A, B, Q, B, C, Q); };
  for (let j = 0; j + 1 < b; j++) for (let i = 0; i < (closed ? a : a - 1); i++) { const k = closed ? W(i + 1) : i + 1; q4(top[j][i], top[j][k], top[j + 1][k], top[j + 1][i]); q4(bot[j][i], bot[j + 1][i], bot[j + 1][k], bot[j][k]); }
  // the rim: half a circle from the top's border over the edge to the underside's
  const loops = closed ? [Array.from({ length: a }, (_, i) => [0, i]), Array.from({ length: a }, (_, i) => [b - 1, a - 1 - i])] : [[...Array.from({ length: a - 1 }, (_, i) => [0, i]), ...Array.from({ length: b - 1 }, (_, j) => [j, a - 1]), ...Array.from({ length: a - 1 }, (_, i) => [b - 1, a - 1 - i]), ...Array.from({ length: b - 1 }, (_, j) => [b - 1 - j, 0])]];
  for (const R of loops) {
    const n = R.length, ring = R.map(([j, i], k) => {
      const p = M[j][i], q = R[(k + n - 1) % n], r = R[(k + 1) % n], P = M[q[0]][q[1]], Q = M[r[0]][r[1]], nn = N[j][i], h = H[j][i];
      let e = norm(cross(sub(Q, P), nn)); const g = [top[j][i]];
      for (let s = 1; s < rimRows; s++) { const w = s / rimRows * Math.PI; g.push(push(mad(mad(p, nn, h * Math.cos(w)), e, h * Math.sin(w)), p, 2, i, j)); }
      g.push(bot[j][i]); return g;
    });
    for (let k = 0; k < n; k++) for (let s = 0; s < rimRows; s++) { const A = ring[k], B = ring[(k + 1) % n]; q4(A[s], A[s + 1], B[s + 1], B[s]); }
  }
  const m = mesh(pos, T, { ao, pig, uv, thick: tk }); m.face = Uint8Array.from(face); m.cut = new Float32Array(2 * count(m)); normals(m);
  // which way is out: against the middle surface
  m.tan = new Float32Array(3 * count(m)); let v = 0; for (const F of [0, 1]) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++, v++) { const l = closed ? M[j][W(i + 1)] : M[j][Math.min(a - 1, i + 1)], r = closed ? M[j][i] : M[j][Math.max(0, i - (i === a - 1 ? 1 : 0))]; m.tan.set(norm(sub(l, r)), 3 * v); }
  for (; v < count(m); v++) { const t = get(m.nrm, v), o = norm(cross(t, [0.3, 0.8, 0.5])); m.tan.set(o, 3 * v); }
  return m;
}
// a leaf: a midrib that is an arc of true length, `rise` and `fall` its slope at foot and tip (radians), folded along the
// rib and curled at the sides; law(t): its half width along the way, 0..1. thick 0: one face to be drawn from both sides
export function blade({ length = 1, width = 0.4, rise = 0.6, fall = -0.6, fold = 0.25, curl = 0.3, twist = 0, wave = 0, rows = 10, cols = 6, thick = 0, law = t => Math.sin(Math.PI * t ** 0.88) ** 0.76 * (1 - 0.54 * t ** 5) }) {
  const turn = fall - rise, rib = t => { const a = rise + t * turn; return Math.abs(turn) < 1e-3 ? [Math.cos(rise) * t * length, Math.sin(rise) * t * length] : [(Math.sin(a) - Math.sin(rise)) / turn * length, (Math.cos(rise) - Math.cos(a)) / turn * length]; };
  const at = (x, y) => { const t = 0.45 * y + 0.55 * (0.5 - 0.5 * Math.cos(y * Math.PI)), u = 2 * x - 1, a = rise + t * turn, w = clamp(law(t), 0.012, 1) * width / 2, [z, h] = rib(t), k = t * twist, c = Math.cos(k), s = Math.sin(k), up = w * (fold * Math.abs(u) - curl * u * u + wave * Math.abs(u) * Math.sin(14 * t + 2 * u)), N = [0, Math.cos(a), -Math.sin(a)], X = [1, 0, 0], A = add(mul(X, c), mul(N, s)), B = add(mul(N, c), mul(X, -s)); return [...mad(mad([0, h, z], A, -u * w), B, up), 0.55 + 0.45 * Math.sqrt(t), Math.abs(u)]; };
  if (thick) return sheet(at, { nu: cols, nv: rows, thick });
  const pos = [], ao = [], pig = [], uv = [], T = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const q = at(i / cols, j / rows); pos.push(q[0], q[1], q[2]); ao.push(q[3]); pig.push(q[4]); uv.push(i / cols, j / rows); if (i < cols && j < rows) { const a = j * (cols + 1) + i, b = a + 1, c = b + cols + 1, d = c - 1; T.push(a, b, c, a, c, d); } }
  return mesh(pos, T, { ao, pig, uv });
}
// heightfield(h(x, z), { r: [r0, r1], rings, cell(r) }) -> Mesh: ground on rings about 0, cells `cell(r)` wide that grow with
// r; a ring may hold more points than the one inside it, sewn without a gap. r0 0 closes the middle. h may also give
// [height, occlusion, pigment]
export function heightfield(h, { r = [0, 1], rings, cell }) {
  const c = typeof cell === 'function' ? cell : () => cell || (r[1] - r[0]) / (rings || 32), R = []; let x = r[0];
  if (rings && !cell) for (let i = 0; i <= rings; i++) R.push(r[0] + (r[1] - r[0]) * i / rings); else { while (x < r[1] - 1e-9) { R.push(x); x += c(Math.max(x, 1e-6 * r[1])); } if (R.length > 1 && r[1] - R[R.length - 1] < 0.5 * c(r[1])) R.pop(); R.push(r[1]); }
  const pos = [], ao = [], pig = [], uv = [], T = [], put = (X, Z) => { const q = h(X, Z), a = Array.isArray(q) ? q : [q]; pos.push(X, a[0], Z); ao.push(a[1] === undefined ? 1 : a[1]); pig.push(a[2] || 0); uv.push(X, Z); return pos.length / 3 - 1; };
  let prev = null;
  R.forEach((q, j) => {
    const n = q <= 0 ? 1 : Math.max(6, Math.round(TAU * q / c(q))), row = Array.from({ length: n }, (_, i) => { const a = (i + (j % 2) * 0.5) / n * TAU; return put(q * Math.cos(a), q * Math.sin(a)); });
    if (prev) {
      const A = prev.row, B = row, na = A.length, nb = B.length, ang = (i, n2, o) => (i + o) / n2; let i = 0, k = 0;
      if (na === 1) for (let b = 0; b < nb; b++) T.push(A[0], B[(b + 1) % nb], B[b]);
      else while (i < na || k < nb) { const a1 = ang(i + 1, na, prev.o), b1 = ang(k + 1, nb, (j % 2) * 0.5); if (k >= nb || (i < na && a1 <= b1)) { T.push(A[i % na], A[(i + 1) % na], B[k % nb]); i++; } else { T.push(A[i % na], B[(k + 1) % nb], B[k % nb]); k++; } }
    }
    prev = { row, o: (j % 2) * 0.5 };
  });
  return mesh(pos, T, { ao, pig, uv });
}
export { len, dot };
