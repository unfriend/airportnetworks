// The larger things between the lobules, for tissue.mjs: the beds of the wide veins with the dark floor under the valleys, and
// the group of three vessels at a corner. Units: a tenth of a millimetre; depth downwards from the cut face.
import { field as fieldOf, lobe } from './tissue-plan.mjs';
import { delaunay, field } from './tissue-net.mjs';
const { hypot, min, max, cos, sin, PI, atan2, abs, sqrt } = Math, UM = 0.01;
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

// the wide veins cut along: a bed with a pale wall, blood in the bottom, small mouths in its sides; and a floor under it all
export function floor(F, reach) {
  const { veins } = fieldOf(), nn = F.noise3(17), C = { floor: F.lin('#1c070c'), apron: F.lin('#6a3034'), lip: F.lin('#a4726a'), wall: F.lin('#7a3a3c'), deep: F.lin('#4c0e18'), mouth: F.lin('#1c060a') }, list = [];
  { const R = [0, 0.02, 0.06, 0.16, 0.4, 0.7, 1], n = 24, pos = [], idx = []; R.forEach((r, j) => { for (let i = 0; i < n; i++) pos.push(reach * r * cos(2 * PI * i / n), 6.8, reach * r * sin(2 * PI * i / n)); if (j) for (let i = 0; i < n; i++) { const a = (j - 1) * n + i, b = (j - 1) * n + (i + 1) % n; idx.push(a, b, b + n); if (j > 1 || true) idx.push(a, b + n, a + n); } });
    const good = []; for (let t = 0; t < idx.length; t += 3) if (!(idx[t] < n && idx[t + 1] < n)) good.push(idx[t], idx[t + 1], idx[t + 2]); const m = F.mesh(new Float32Array(pos), Uint32Array.from(good), {}); m.nrm = Float32Array.from(m.pos, (_, i) => (i % 3 === 1 ? 1 : 0)); F.paint(m, () => ({ col: C.floor, rough: 0.95, wet: 0, part: 0, grain: 5, strength: 0 })); m.ao = new Float32Array(m.pos.length / 3).fill(0.6); list.push(m); }
  for (const V of veins.slice().sort((a, b) => hypot(...a[a.length >> 1].slice(0, 2)) - hypot(...b[b.length >> 1].slice(0, 2)))) {
    const P = V.map(p => p.map(x => x * UM)), len = P.slice(1).reduce((s, p, i) => s + hypot(p[0] - P[i][0], p[1] - P[i][1]), 0), n = max(5, Math.round(len / (hypot(...P[P.length >> 1].slice(0, 2)) > 90 ? 6 : 3.4))), mid = [];
    for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = min(P.length - 2, Math.floor(u)), f = u - k; mid.push(P[k].map((x, c) => x + (P[k + 1][c] - x) * f)); }
    const H = max(...mid.map(p => p[2])), out = [], dir = i => { const a = mid[max(0, i - 1)], b = mid[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (let i = 0; i <= n; i++) { const d = dir(i); out.push([mid[i], [-d[1], d[0]]]); } for (let k = 1; k < 4; k++) { const d = dir(n), a = PI / 2 - PI * k / 4; out.push([mid[n], [d[0] * cos(a) - d[1] * sin(a), d[1] * cos(a) + d[0] * sin(a)]]); }
    for (let i = n; i >= 0; i--) { const d = dir(i); out.push([mid[i], [d[1], -d[0]]]); } for (let k = 1; k < 4; k++) { const d = dir(0), a = -PI / 2 - PI * k / 4; out.push([mid[0], [d[0] * cos(a) - d[1] * sin(a), d[1] * cos(a) + d[0] * sin(a)]]); }
    // (rows from outside in: how much of the half width, what is added, depth, colour)
    const D = min(5.5, 0.95 * H), rows = [[1, 1.7, 1.8, C.apron, 0.7], [1, 0.32, 0.62, C.apron, 0.8], [1, 0.16, 0.16, C.lip, 1], [1, -0.05, 0.2, C.lip, 1], [0.9, -0.05, 0.36 * D + 0.2, C.wall, 0.75], [0.62, 0, 0.78 * D + 0.2, C.deep, 0.5], [0, 0, D, C.deep, 0.4]], J = out.length, pos = [], idx = [], col = [], ao = [];
    rows.forEach(([f, e, y, c, o], r) => out.forEach(([m, u], j) => { const w = m[2] * f + e, x = m[0] + u[0] * w, z = m[1] + u[1] * w, q = nn(x * 0.9, z * 0.9, 4), h = r === 4 && nn(x * 1.7, z * 1.7, 9) > 0.32 ? 1 : 0; pos.push(x, y * (r > 3 ? 0.55 + 0.45 * min(1, m[2] / H) : 1) + (r === 3 || r === 2 ? 0.05 * q : 0), z); col.push(mixc(c.map(v => v * (1 + 0.18 * q)), C.mouth, h)); ao.push(o * (1 - 0.4 * h)); }));
    for (let r = 0; r + 1 < rows.length; r++) for (let j = 0; j < J; j++) { const a = r * J + j, b = r * J + (j + 1) % J; idx.push(a, a + J, b, b, a + J, b + J); }
    const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}), T = []; for (let t = 0; t < idx.length; t += 3) T.push([idx[t], idx[t + 1], idx[t + 2]]);
    // (seen from above; the slivers along the middle go)
    const up = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), pts = Array.from({ length: pos.length / 3 }, (_, i) => [pos[3 * i], pos[3 * i + 2], pos[3 * i + 1]]), s = T.reduce((q, t) => q + up(...t.map(i => pts[i])), 0);
    const g = field(F, pts, s > 0 ? T.map(([a, b, c]) => [a, c, b]) : T, (a, b, c) => abs(up(a, b, c)) > 1e-6); void m;
    F.paint(g, (p, q, i) => ({ col: col[g.from[i]], rough: g.from[i] >= 5 * J ? 0.45 : 0.65, wet: g.from[i] >= 5 * J ? 0.2 : 0.1, part: 0, grain: 5, strength: 0.3 })); g.ao = Float32Array.from(g.from, i => ao[i]); delete g.from; list.push(g);
  }
  return F.merge(list);
}

// three vessels in their island of pale tissue: a vein, wide and thin-walled; an artery, small with a thick wall; one or two bile
// ducts, a ring of cells each. Cut flush; the island reaches along the three borders that meet there. The mesh has only the
// hollows; what is what is the picture lob.port (port below), so a far island of 60 triangles still has round vessels.
export const VESSELS = [{ k: 'vein', at: [-0.06, 0], r: 0.38, wall: 0.05 }, { k: 'artery', at: [0.72, -0.1], r: 0.1, wall: 0.08 }, { k: 'duct', at: [-0.27, 0.68], r: 0.08, wall: 0.1 }, { k: 'duct', at: [0.3, -0.5], r: 0.045, wall: 0.075 }, { k: 'lymph', at: [-0.42, -0.56], r: 0.06, wall: 0.015 }], SPAN = 1.42;
const oval = (v, a) => 1 + (v.k === 'vein' ? 0.1 * cos(2 * a) + 0.05 * sin(3 * a) : v.k === 'lymph' ? 0.35 * cos(2 * a + 1) : 0.04 * cos(2 * a + v.at[0] * 9));
export function group(F, level) {
  const P = [], V = VESSELS.slice(0, [5, 4, 2][level]), put = (x, z, y, ao) => P.push([x, z, y, ao]);
  const ring = (v, r, n, y, ao, turn) => { for (let i = 0; i < n; i++) { const a = 2 * PI * (i + turn) / n, w = r * oval(v, a); put(v.at[0] + w * cos(a), v.at[1] + w * sin(a), y, ao); } };
  for (const v of V) {
    const n = v.k === 'vein' ? [30, 11, 8][level] : [9, 5, 5][level], D = min(0.34, v.r * 1.5 + 0.08);
    if (!level) ring(v, v.r + v.wall, n, 0.035, 1, 0.5); ring(v, v.r * 0.99, n, 0.04, 0.98, 0); ring(v, v.r * 0.85, n, D * 0.75, 0.75, 0); put(v.at[0], v.at[1], D, 0.55);
  }
  const free = (x, z, g) => V.every(v => hypot(x - v.at[0], z - v.at[1]) > (v.r + v.wall) * 1.1 + 0.03 + g), nr = [18, 12, 9][level];
  for (const [f, y] of level === 2 ? [[1.12, 0.13]] : [[0.98, 0.06], [1.2, 0.3]]) for (let i = 0; i < nr; i++) { const a = 2 * PI * i / nr, r = lobe(a) * f, x = r * cos(a), z = r * sin(a); if (free(x, z, -0.05)) put(x, z, y, 0.9); }
  const nn = F.noise3(23); if (!level) for (let i = 0, k = 0; i < 400 && k < 14; i++) { const r = 1.1 * sqrt((i + 0.5) / 400), a = i * 2.39996, x = r * cos(a), z = r * sin(a); if (r < lobe(a) * 0.89 && free(x, z, 0.045) && !P.some(p => hypot(p[0] - x, p[1] - z) < 0.12)) { put(x, z, 0.04 + 0.03 * nn(x * 5, z * 5, 2), 1); k++; } }
  const m = field(F, P, delaunay(P)); F.paint(m, (p, n, i) => ({ col: [1, 1, 1], rough: P[m.from[i]][3] < 1 ? 0.95 : 0.5, wet: P[m.from[i]][3] < 1 ? 0 : 0.16, part: 2, grain: 5, strength: 0.35 })); m.ao = Float32Array.from(m.from, i => P[i][3]);
  m.uv = new Float32Array(2 * m.from.length); for (let i = 0; i < m.from.length; i++) { for (const [k, c] of [[0, 0], [1, 2]]) m.uv[2 * i + k] = min(0.999, max(0.001, 0.5 + m.pos[3 * i + c] / (2 * SPAN))); } delete m.from; return m;
}
// the picture of such an island: colours (their square roots), alpha: where it is. Loose fibres run round the vessels; the
// vein's thin wall; the artery's rings of muscle with its folded inner line; the ducts' single row of cells, each with its nucleus;
// spindle and round cells between
export function port(F, N = 512) {
  const nn = F.noise3(41), r = F.rng(77), d = new Uint8Array(4 * N * N), C = Object.fromEntries(Object.entries({ pulp: '#8e5650', fibre: '#c08c80', gap: '#5c262c', rim: '#7a3238', vein: '#a97c86', veinIn: '#4a0a16', blood: '#a8141e', muscle: '#b0524c', muscle2: '#8e3438', elastic: '#dba99c', artIn: '#7a0a14', duct: '#b09a58', ductLine: '#6c5230', ductIn: '#2c3010', nuc: '#4a2450', lymph: '#c09488', lymphIn: '#5e3a34' }).map(([k, v]) => [k, F.lin(v)]));
  const dots = []; for (let t = 0; t < 4000 && dots.length < 190; t++) { const x = 2.6 * (r() - 0.5), z = 2.6 * (r() - 0.5); if (hypot(x, z) > lobe(atan2(z, x)) * 0.97 || VESSELS.some(v => hypot(x - v.at[0], z - v.at[1]) < v.r + v.wall + 0.04) || dots.some(q => hypot(q[0] - x, q[1] - z) < 0.05)) continue; dots.push([x, z, r() < 0.35 ? 1 : 0, r()]); }
  // (red cells lying about: discs with a paler middle)
  const hs = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor_(s); }, cell = (x, z) => { let m = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const i = floor_(x) + a, k = floor_(z) + b; if (hs(i, k + 9) < 0.25) continue; const l = hypot(x - i - 0.2 - 0.6 * hs(i, k), z - k - 0.2 - 0.6 * hs(k, i + 3)) / 0.52; m = max(m, smooth(1.05, 0.85, l) * (0.62 + 0.38 * smooth(0.2, 0.7, l))); } return m; };
  const near = (x, z) => { let b = null, m = 1e9; for (const v of VESSELS) { const a = atan2(z - v.at[1], x - v.at[0]), q = hypot(x - v.at[0], z - v.at[1]) / oval(v, a) - v.r; if (q - v.wall < m) { m = q - v.wall; b = { v, a, q }; } } return b; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (2 * (i + 0.5) / N - 1) * SPAN, z = (2 * (j + 0.5) / N - 1) * SPAN, k = 4 * (j * N + i), R = hypot(x, z), L = lobe(atan2(z, x)), b = near(x, z), { v, a, q } = b, g = q - v.wall;
    // fibres: thin lines at even steps from the nearest vessel, or along the rim, bent by noise
    const e = (L - R) / L, w = 0.9 * nn(x * 2.2, z * 2.2, 1) + 0.35 * nn(x * 6, z * 6, 2), s = min(g, e * 1.2), f1 = sin(s * 62 + w * 6), f2 = sin(s * 141 + w * 11 + 2), open = nn(x * 3.1, z * 3.1, 5);
    let c = mixc(C.pulp, C.fibre, 0.5 * smooth(0.1, 0.95, f1) + 0.3 * smooth(0.3, 1, f2)); c = mixc(c, C.gap, 0.75 * smooth(-0.55, -0.95, f1) * smooth(-0.1, 0.45, open)); c = c.map(q => q * (1 + 0.14 * nn(x * 9, z * 9, 8)));
    for (const [dx, dz, round, t] of dots) { const ux = x - dx, uz = z - dz; if (abs(ux) > 0.05 || abs(uz) > 0.05) continue; const h = near(dx, dz), th = h.a + PI / 2 + 0.6 * (t - 0.5), u = ux * cos(th) + uz * sin(th), y = -ux * sin(th) + uz * cos(th), l = round ? hypot(ux, uz) / 0.026 : hypot(u / 0.044, y / 0.013); c = mixc(c, C.nuc, 0.85 * smooth(1.12, 0.85, l)); }
    c = mixc(c, C.rim, 0.85 * smooth(0.1, 0.0, e)).map(q => q * (1 - 0.65 * smooth(0.02, -0.06, e)));
    if (g < 0.012) {
      let o; const rim = smooth(0.013, -0.002, q);
      if (v.k === 'vein') { o = mixc(C.vein, C.muscle2, 0.35 * smooth(0.1, 0.9, sin(q * 260 + 2 * w))); const u = a * 9 / PI, nu = abs(u - floor_(u) - 0.5); o = mixc(o, C.nuc, 0.7 * smooth(0.3, 0.16, nu) * smooth(0.014, 0.008, abs(q - 0.012))); }
      else if (v.k === 'artery') { o = mixc(C.muscle, C.muscle2, smooth(-0.2, 0.9, sin(q * 230 + 1.5 * sin(5 * a)))); const row = floor_(q / 0.027), u = a * 5 / PI + row * 0.37, nu = abs(u - floor_(u) - 0.5); o = mixc(o, C.nuc, 0.75 * smooth(0.24, 0.12, nu) * smooth(0.009, 0.005, abs(q / 1 - (row + 0.5) * 0.027))); o = mixc(o, C.elastic, 0.95 * smooth(0.009, 0.004, abs(q - 0.007 - 0.004 * sin(17 * a)))); }
      else if (v.k === 'duct') { const n = v.r > 0.06 ? 15 : 10, u = a * n / (2 * PI) + 0.1 * w, fu = abs(u - floor_(u) - 0.5), mid = (v.r + q) * 2 * PI / n; o = mixc(C.duct, C.ductLine, max(smooth(0.41, 0.47, fu), 0.7 * smooth(0.012, 0.002, q), 0.7 * smooth(v.wall - 0.014, v.wall, q))).map(y => y * (0.85 + 0.3 * smooth(0, v.wall, q))); const l = hypot(fu * 0 + (u - floor_(u) - 0.5) * mid / 0.021, (q - 0.55 * v.wall) / 0.026); o = mixc(o, C.nuc, 0.9 * smooth(1.1, 0.85, l)); }
      else o = C.lymph;
      const deep = smooth(0, -0.6 * v.r, q), bl = v.k === 'vein' || v.k === 'artery' ? cell(x / 0.062, z / 0.062) : 0, inner = C[{ vein: 'veinIn', artery: 'artIn', duct: 'ductIn', lymph: 'lymphIn' }[v.k]];
      o = mixc(o, mixc(mixc(o, inner, 0.75), mixc(inner, C.blood, 0.75 * bl), deep), rim); c = mixc(c, o, smooth(0.012, 0, g));
    }
    const al = 0.5 + (e + 0.05 + 0.05 * nn(x * 5, z * 5, 6) + 0.02 * nn(x * 15, z * 15, 7)) * 6; for (let h = 0; h < 3; h++) d[k + h] = Math.round(255 * min(1, sqrt(max(0, c[h])))); d[k + 3] = Math.round(255 * min(1, max(0, al)));
  }
  return { w: N, h: N, data: d, alpha: true };
}
const floor_ = Math.floor;
