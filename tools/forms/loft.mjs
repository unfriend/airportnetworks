// Rings joined into a skin: digits, tubes, shells, rims, bodies. One function gives a ring's place, its shade and its
// colour number together, so a crease shades itself.
//
// profile's use here, loft's five-number answer, the tables that run past both ends of a limb, and dome's warped rings are
// written after Cloud Forest (src/life/ants/brood/sculpt.ts, src/life/ants/imago/surface.ts, src/life/frog/limbs.ts):
//   MIT License. Copyright (c) 2026 Robin Witzner. The full text: packages/dive3/LICENSE-cloud-forest.txt
//   (the above copyright notice and that permission notice are to be kept in all copies or substantial portions).
import { TAU, clamp, smooth, profile, curve, dot, sub, add, mul, mad, cross, norm, len, dist, onb } from './math.mjs';
import { grid, at as get, count, mesh, flipped } from './mesh.mjs';
import { merge } from './join.mjs';

// loft({ rows, sides, at(t, a, j) }) -> Mesh. rows: how many steps, or the list of t (0..1) where rings stand (pack them
// where it bends). sides: how many, or the list of angles. at gives [x, y, z, occlusion, pigment]; the outside is found by
// itself. A ring that falls to a point closes the end. More: caps [start, end] flat lids with a sharp edge; hard: numbers
// of rows with a sharp edge; inside: true turns it inwards (the inner wall of a shell); wall: the shell's thickness (0:
// solid), kept with the radius for the cut; uv: true doubles the meridian so a picture can run round; closed: the last
// ring joins the first
export function loft({ rows, sides, at, caps = [0, 0], hard = [], inside = false, wall = 0, uv = false, closed = false }) {
  const T = Array.isArray(rows) ? rows : Array.from({ length: rows + 1 }, (_, j) => j / rows), A = Array.isArray(sides) ? sides : Array.from({ length: sides }, (_, i) => i / sides * TAU), n = A.length, nv = T.length - 1;
  const R = T.map((t, j) => A.map(a => at(t, a, j))), mid = R.map(r => { const c = [0, 0, 0]; for (const q of r) for (let k = 0; k < 3; k++) c[k] += q[k] / n; return c; });
  const cuts = [0, ...hard.filter(j => j > 0 && j < nv).sort((a, b) => a - b), nv], out = [];
  const axis = j => norm(sub(mid[Math.min(nv, j + 1)], mid[Math.max(0, j - 1)])), parts = []; let side = 0;
  for (let s = 0; s + 1 < cuts.length; s++) {
    const j0 = cuts[s], j1 = cuts[s + 1];
    const m = grid(n, j1 - j0, (i, j) => R[j0 + j][i % n], { wrap: !uv, wrapV: closed && cuts.length === 2 }); parts.push([m, j0, j1]);
    for (let v = 0; v < count(m); v++) { const j = j0 + m.ring[v], w = sub(get(m.pos, v), mid[j]), x = axis(j), N = get(m.nrm, v); side += dot(w, N) - dot(w, x) * dot(x, N); }
  }
  for (let [m, j0, j1] of parts) {
    if ((side < 0) !== inside) { const r = m.ring; m = flipped(m); m.ring = r; }   // (all of them the same way round: a flat piece alone cannot tell)
    if (uv) for (const [a, b] of seam(m, n, j1 - j0)) { const N = norm(add(get(m.nrm, a), get(m.nrm, b))); for (const v of [a, b]) for (let k = 0; k < 3; k++) m.nrm[3 * v + k] = N[k]; }
    for (let v = 0; v < count(m); v++) { m.uv[2 * v + 1] = T[j0 + m.ring[v]]; }
    // how round it is here: from the surface along the normal back to the axis, also right on a closing end
    const c = m.cut = new Float32Array(2 * count(m)); let big = 0;
    for (let v = 0; v < count(m); v++) { const j = j0 + m.ring[v], w = sub(get(m.pos, v), mid[j]), x = axis(j), N = get(m.nrm, v), e = len(mad(w, x, -dot(w, x))), q = len(mad(N, x, -dot(N, x))); c[2 * v] = q > 0.05 ? e / q : -1; big = Math.max(big, e); }
    for (let v = 0; v < count(m); v++) { const r = c[2 * v] < 0 ? big : Math.min(c[2 * v], big * 1.5); c[2 * v] = inside ? -r : r; c[2 * v + 1] = wall ? Math.max(0, inside ? r + wall : r - wall) : 0; m.thick[v] = wall || 2 * r; }
    out.push(m);
  }
  for (const e of [0, 1]) if (caps[e]) {
    const j = e ? nv : 0, c = mid[j], N = mul(axis(j), e ? 1 : -1), pos = [...c], nrm = [...N], idx = [], up = cross(sub(R[j][1], c), sub(R[j][0], c)), w = dot(up, N) > 0;
    R[j].forEach((q, i) => { pos.push(q[0], q[1], q[2]); nrm.push(...N); const a = 1 + i, b = 1 + (i + 1) % n; idx.push(0, ...(w ? [b, a] : [a, b])); });
    const m = mesh(pos, idx, { nrm }); R[j].forEach((q, i) => { m.ao[1 + i] = q[3] === undefined ? 1 : q[3]; m.pig[1 + i] = q[4] || 0; }); m.pig[0] = m.pig[1];
    m.uv = new Float32Array(2 * (n + 1)); m.tan = new Float32Array(3 * (n + 1)); const t = onb(N)[0]; for (let v = 0; v <= n; v++) m.tan.set(t, 3 * v); m.cut = new Float32Array(2 * (n + 1)); m.thick.fill(dist(mid[0], mid[nv])); out.push(m);
  }
  if (out.length === 1) return out[0];
  return merge(out);
}
const seam = (m, n, nv) => { const a = [], F = new Map(), L = new Map(); for (let v = 0; v < count(m); v++) { if (m.uv[2 * v] === 0) F.set(m.ring[v], v); if (m.uv[2 * v] === 1) L.set(m.ring[v], v); } for (const [j, v] of F) if (L.has(j)) a.push([v, L.get(j)]); return a; };

// a frame carried along a path without twisting: at length s, the place, the way on, and two directions across it
export function frames(path, { up, twist } = {}) {
  const c = Array.isArray(path) ? curve(path) : path, L = c.length, N = 256, F = []; let u = up ? norm(up) : null;
  for (let i = 0; i <= N; i++) { const t = c.tangent(i / N); if (!u) u = onb(t)[0]; u = mad(u, t, -dot(u, t)); if (len(u) < 1e-6) u = onb(t)[0]; u = norm(u); F.push([t, u]); }
  return s => {
    const x = clamp(s / L) * N, i = Math.min(N - 1, Math.floor(x)), f = x - i, t = c.tangent(clamp(s / L)); let a = norm(add(mul(F[i][1], 1 - f), mul(F[i + 1][1], f)));
    a = norm(mad(a, t, -dot(a, t))); let b = cross(t, a);
    if (twist) { const w = twist(s / L), k = Math.cos(w), q = Math.sin(w), a2 = add(mul(a, k), mul(b, q)); b = add(mul(b, k), mul(a, -q)); a = a2; }
    const p = s < 0 ? mad(c.at(0), t, s) : s > L ? mad(c.at(L), t, s - L) : c.at(s);
    return { p, t, a, b };
  };
}
// sweep(path, { sides, section(u, a), taper }) -> Mesh: a section carried along a path (points, or a curve()). section
// gives a radius, or [across a, across b], or [.., .., occlusion, pigment]; u 0..1 by length. taper: how long the two
// closing ends are, in model units (default: as long as the end is wide, so round; 0 leaves it open). rows: how many
// between the ends, or a list of u; up: which way angle 0 looks at the start; twist(u): radians; ends: rows in a closing
export function sweep(path, { sides = 8, section, taper, rows, up, twist, ends, wall = 0, inside = false, uv = false }) {
  const c = Array.isArray(path) ? curve(path) : path, L = c.length, F = frames(c, { up, twist });
  const sec = (u, a) => { const q = section(u, a); return typeof q === 'number' ? [q * Math.cos(a), q * Math.sin(a)] : q; };
  const wide = u => (len([...sec(u, 0).slice(0, 2), 0]) + len([...sec(u, Math.PI / 2).slice(0, 2), 0])) / 2, tp = Array.isArray(taper) ? taper : taper === undefined ? [wide(0), wide(1)] : [taper, taper], K = ends || Math.max(2, Math.round(sides / 5));
  const U = Array.isArray(rows) ? rows : Array.from({ length: (rows || Math.max(2, Math.round(L / (wide(0.5) * 1.2)))) + 1 }, (_, j, q) => j / (rows || Math.max(2, Math.round(L / (wide(0.5) * 1.2)))));
  const S = []; if (tp[0]) for (let k = 0; k < K; k++) S.push(tp[0] * (1 - Math.cos(k / K * Math.PI / 2)));
  const a0 = tp[0], a1 = L - tp[1]; for (const u of U) S.push(a0 + (a1 - a0) * u);
  if (tp[1]) for (let k = K - 1; k >= 0; k--) S.push(L - tp[1] * (1 - Math.cos(k / K * Math.PI / 2)));
  const sc = s => { let k = 1; if (tp[0] && s < tp[0]) k *= Math.sqrt(Math.max(0, 1 - (1 - s / tp[0]) ** 2)); if (tp[1] && s > a1) k *= Math.sqrt(Math.max(0, 1 - ((s - a1) / tp[1]) ** 2)); return k < 1e-4 ? 0 : k; };
  const m = loft({ rows: S.map(s => s / L), sides, wall, inside, uv, at: (t, a) => { const s = t * L, f = F(s), q = sec(t, a), k = sc(s); return [...mad(mad(f.p, f.a, q[0] * k), f.b, q[1] * k), q[2], q[3]]; } });
  m.ends = [0, 1].map(e => ({ p: c.at(e * L), open: !tp[e] }));
  return m;
}
// limb(path, table) -> Mesh: a bone's flesh. path: two points or more (a bend is a third); table: rows of
// [t, half width, half depth, occlusion, pigment], t along the path and past both ends (-0.12 to 1.12), closing to a point
// there, so parts overlap as real ones do. up: which way the depth looks; rows, sides; shape(t, a, r) -> r for landmarks
export function limb(path, table, { up = [0, 1, 0], sides = 24, rows, shape, square = 0 } = {}) {
  const c = Array.isArray(path) ? curve(path) : path, L = c.length, F = frames(c, { up }), t0 = table[0][0], t1 = table[table.length - 1][0], n = rows || 3 * (table.length - 1);
  // rows by the table's own spacing, closer towards the two points
  const T = []; for (let j = 0; j <= n; j++) { const x = j / n * (table.length - 1), i = Math.min(table.length - 2, Math.floor(x)); T.push(table[i][0] + (table[i + 1][0] - table[i][0]) * (x - i)); }
  return loft({ rows: T.map(t => (t - t0) / (t1 - t0)), sides, at: (q, a, j) => {
    const t = T[j], f = F(t * L), end = j === 0 || j === n, w = end ? 0 : profile(table, t, 1, 0), d = end ? 0 : profile(table, t, 2, 0), o = table[0].length > 3 ? profile(table.map(r => [r[0], r[3] === undefined ? 1 : r[3]]), t, 1, 0) : 1, g = table[0].length > 4 ? profile(table, t, 4, 0) : 0;
    const k = square ? (Math.abs(Math.cos(a)) ** (2 + square) + Math.abs(Math.sin(a)) ** (2 + square)) ** (-1 / (2 + square)) : 1, r = shape && !end ? shape(t, a, 1) : 1;
    return [...mad(mad(f.p, f.a, d * Math.sin(a) * k * r), f.b, w * Math.cos(a) * k * r), o, g];
  } });
}
// lathe(prof, sides) -> Mesh: an outline [[r, y, occlusion, pigment], ..] turned about the upright axis; hard: rows with a
// sharp edge. An end at r 0 closes; another stays open unless caps says so
export const lathe = (prof, sides, o = {}) => loft({ ...o, rows: prof.map((_, j) => j / (prof.length - 1)), sides, at: (t, a, j) => [prof[j][0] * Math.sin(a), prof[j][1], prof[j][0] * Math.cos(a), prof[j][2], prof[j][3]] });
// dome({ at, normal, long, width, height, rings, sides, irregular }) -> Mesh: rings of [radius 0..1, rise, pigment,
// occlusion] about a normal: a raised eye, an inset scar, a lid; irregular (0..0.1) bends its outline
export function dome({ at, normal, long, width, height, rings, sides = 24, irregular = 0 }) {
  const n = norm(normal), y = norm(cross(n, long)), x = cross(y, n);
  return loft({ rows: rings.length - 1, sides, at: (t, a, j) => { const [q, h, pig, ao] = rings[j], r = q * (1 + irregular * (Math.sin(3 * a + 1.35) + 0.5 * Math.sin(5 * a - 0.12))); return [...mad(mad(mad(at, x, width * r * Math.sin(a)), y, height * r * Math.cos(a)), n, h + height * irregular * r * (Math.sin(4 * a - 0.39) + 0.56 * Math.cos(7 * a))), ao, pig]; } });
}
export { smooth };
