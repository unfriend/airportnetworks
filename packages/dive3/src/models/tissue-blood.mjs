// What moves or rests in the channels, for cells.mjs: a red cell (Evans and Fung's outline), a Kupffer cell, and the thin
// lining along the walls. Units: a thousandth of a millimetre. 'ride' meshes: y is the depth, normals stand up.
import { blockPlan, DEEP } from './tissue-block.mjs';
import { even, contours } from './tissue-net.mjs';
const { hypot, min, max, cos, sin, PI, abs, sqrt } = Math;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// stood on its head for the 'ride': y down, the triangles turned round so that they still face out, normals as they were seen
export function down(m) { for (let i = 1; i < m.pos.length; i += 3) m.pos[i] = -m.pos[i]; return m; }
export function red(F, rows, sides) {
  const RR = 3.91, half = q => sqrt(max(0, 1 - q * q)) * (0.81 + 7.83 * q * q - 4.39 * q ** 4) / 2, pos = [], nrm = [], idx = [], ring = [];
  // (rows from the middle of the top over the rim to the middle below, closer where the outline bends more: every chord as near it)
  const Q = [], N = 600, V = Array.from({ length: N + 1 }, (_, i) => { const a = PI * i / N; return [RR * sin(a), (i < N / 2 ? 1 : -1) * half(min(1, sin(a)))]; }), W = [0]; let was = 0;
  for (let i = 1; i <= N; i++) { const p = V[i - 1], q = V[i], o = V[min(N, i + 1)], u = Math.atan2(q[1] - p[1], q[0] - p[0]), v = i < N ? Math.atan2(o[1] - q[1], o[0] - q[0]) : u, t = abs(Math.atan2(sin(v - u), cos(v - u))), l = hypot(q[0] - p[0], q[1] - p[1]); W.push(was += sqrt(l * (t + 0.02 * l))); }
  for (let i = 0, k = 0; i <= rows; i++) { while (k < N && W[k] < was * i / rows - 1e-9) k++; Q.push([min(1, V[k][0] / RR), k < N / 2 || (k === N / 2 && rows & 1) ? 1 : -1]); }
  Q.forEach(([q, s], j) => { const end = !j || j === rows; ring.push(pos.length / 3); for (let i = 0; i < (end ? 1 : sides); i++) { const a = 2 * PI * i / sides; pos.push(end ? 0 : q * RR * cos(a), s * half(end ? 0 : q), end ? 0 : q * RR * sin(a)); } });
  for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const a = ring[j] + (j ? i : 0), b = ring[j] + (j ? (i + 1) % sides : 0), c = ring[j + 1] + (j + 1 < rows ? i : 0), d = ring[j + 1] + (j + 1 < rows ? (i + 1) % sides : 0); if (j) idx.push(a, b, c); if (j + 1 < rows) idx.push(b, d, c); }
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); for (let i = 0; i < pos.length; i += 3) { const r = hypot(pos[i], pos[i + 2]), q = min(0.985, r / RR), h = 1e-3, g = (half(q + h) - half(max(0, q - h))) / (q > h ? 2 * h : h) / RR, s = pos[i + 1] >= 0 ? 1 : -1, l = hypot(g, 1), out = smooth(0.93, 1, r / RR); let n = r < 1e-6 ? [0, s, 0] : [-g * pos[i] / r / l, s / l, -g * pos[i + 2] / r / l]; if (r > 0) { n = [n[0] * (1 - out) + out * pos[i] / r, n[1] * (1 - out) + (abs(pos[i + 1]) < 1e-3 ? 0 : 0.3 * s * out), n[2] * (1 - out) + out * pos[i + 2] / r]; const k = hypot(...n); n = n.map(v => v / k); } nrm.push(...n); }
  m.nrm = new Float32Array(nrm); const C = { rim: F.lin('#b5202a'), thin: F.lin('#7d0f18') };
  F.paint(m, p => { const q = hypot(p[0], p[2]) / RR; return { col: mixc(C.thin, C.rim, smooth(0.25, 0.8, q)), rough: 0.36, wet: 0.3, part: 0, grain: 6, strength: 0.15 }; });
  m.ao = Float32Array.from({ length: pos.length / 3 }, (_, i) => 0.72 + 0.28 * smooth(0.1, 0.7, hypot(pos[3 * i], pos[3 * i + 2]) / RR)); m.sun = m.ao.slice().fill(1); m.thick = Float32Array.from(m.ao, (_, i) => 0.25 + 0.6 * half(hypot(pos[3 * i], pos[3 * i + 2]) / RR)); return down(m);
}
// a Kupffer cell: it sits on the lining, a lumpy body with arms that spread along the wall and thin out into feet
export function kupffer(F, tris) {
  const nn = F.noise3(5), arm = (P, r) => { const l = []; for (let i = 0; i + 1 < P.length; i++) l.push(F.roundCone(P[i], P[i + 1], r[i], r[i + 1])); return l; };
  const body = [F.ellipsoid([0, 2.6, 0], null, [4.6, 2.5, 2.9]), F.ellipsoid([-2.2, 2.9, 0.6], null, [2.6, 2.1, 2.2])], arms = [arm([[3, 2.2, 0.6], [6.4, 1.6, 2], [9.8, 1, 1.8], [12.6, 0.5, 3.2]], [1.5, 0.95, 0.6, 0.3]), arm([[-3.4, 2.2, 0], [-7, 1.7, -1.4], [-10.6, 0.9, -0.8]], [1.4, 0.85, 0.35]), arm([[1.5, 2, -1.8], [4, 1.5, -3.8], [7.4, 0.8, -4.2]], [1.2, 0.8, 0.32]), arm([[-1.5, 2, 2], [-3.8, 1.3, 4], [-7.2, 0.7, 4.4]], [1.2, 0.75, 0.3]), arm([[0.5, 3.6, 0.6], [1.8, 5.4, 1.4], [2, 7.2, 0.6]], [1.1, 0.7, 0.35]), arm([[6.4, 1.6, 2], [8.2, 1.9, 4.2]], [0.8, 0.28]), arm([[-7, 1.7, -1.4], [-8.4, 2.6, -3.4]], [0.7, 0.25])].flat();
  const f = F.displace(F.union(1.3, ...body, ...arms), (x, y, z) => 0.22 * nn(x / 1.5, y / 1.5, z / 1.5), 0.22), m = F.surface(f, { cell: 0.34, lip: 1.9 });
  const C = { hi: F.lin('#86643a'), lo: F.lin('#523624'), eat: F.lin('#6d2a22') }; F.paint(m, (p, n) => { const s = nn(p[0] / 1.1, p[1] / 1.1, p[2] / 1.1 + 9), e = smooth(0.42, 0.55, s) * smooth(4.6, 3, hypot(p[0], p[2])); return { col: mixc(mixc(C.lo, C.hi, 0.5 + 0.5 * n[1]), C.eat, e), rough: 0.45, wet: 0.3, part: 0, grain: 6, strength: 0.6 }; });
  F.light(m, { reach: 5, rays: 48, thick: 1.6 });
  return F.levels(m, tris.map((t, i) => (i ? { tris: t } : { tris: t })), {});
}
// the lining: a sheet a third of a micrometre thick, 1.15 off the wall, its upper edge seen from above; gaps, a scalloped
// edge, and here and there the bulge of the cell that makes it
export function lining(F, reach = 96) {
  const { D } = blockPlan(), nn = F.noise3(71), pos = [], nrm = [], col = [], idx = [], ao = [], C = { edge: F.lin('#dba9a0'), side: F.lin('#8c4a4c'), nuc: F.lin('#6c3f74') };
  for (const l of contours(D, -1.2, reach + 8, 0.7)) {
    if (l.pts.length < 24) continue; const E = even(l, p => (hypot(p[0], p[1]) < 45 ? 1.7 : 3)); let last = -1, s = 0;
    E.forEach(([x, z, tx, tz], i) => {
      const r = hypot(x, z); s += r < 45 ? 1.7 : 3; const gap = nn(x / 9, z / 9, 5) > 0.38; if (r > reach || gap) { last = -1; return; }
      const k = D(x + tz * 0.4, z - tx * 0.4) < D(x - tz * 0.4, z + tx * 0.4) ? 1 : -1, nx = tz * k, nz = -tx * k, b = smooth(0.46, 0.62, nn(x / 13, z / 13, 40)) * smooth(-0.5, -4.5, D(x + nx * 3, z + nz * 3)), top = 1.55 + 0.7 * max(0, nn(x / 2.2, z / 2.2, 8)) + 0.9 * b, w = 0.36 + 1.7 * b, at = pos.length / 3;
      // (five corners across: the foot by the wall, the edge, its crown, the edge, the foot in the blood)
      for (const [o, y, n, c, a] of [[0, 6.6, [-1, 0], C.side, 0.4], [0, top + 0.25, [-0.8, 0.6], C.edge, 0.9], [w * 0.5, top, [0, 1], C.edge, 1], [w, top + 0.3 + 0.5 * b, [0.8, 0.6], C.edge, 0.95], [w * 0.8, 6.6, [1, 0], C.side, 0.45]]) { pos.push(x + nx * o, y, z + nz * o); nrm.push(nx * n[0], n[1], nz * n[0]); col.push(mixc(c, C.nuc, 0.75 * smooth(0.3, 0.8, b))); ao.push(a); }
      if (last >= 0) for (let j = 0; j < 4; j++) { const a = last + j, q = at + j; if (k < 0) idx.push(a, a + 1, q, q, a + 1, q + 1); else idx.push(a, q, a + 1, q, q + 1, a + 1); } last = at;
    });
  }
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); m.nrm = new Float32Array(nrm); m.uv = new Float32Array(2 * ao.length); F.paint(m, (p, n, i) => ({ col: col[i], rough: 0.45, wet: 0.3, part: 0, move: 0, grain: 5, strength: 0.2 })); m.ao = Float32Array.from(ao); m.sun = Float32Array.from(ao, a => 0.4 + 0.6 * a); m.thick = Float32Array.from(ao, a => 0.35); return m; void DEEP;
}
