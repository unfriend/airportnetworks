// The room of "Inside one cell" (S7): its wall and floor, the sheets and tubes of the ER, the Golgi stack, sugar and fat.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, len, dist, mix, mix3, smooth, clamp, bell, lin, noise3, fbm, rng, quatBasis, quatRot } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';

const n1 = noise3(21);
export const C = { floor: lin('#27565c'), floorDeep: lin('#173c48'), wall: lin('#a85c5c'), wallDeep: lin('#6d3038'), line: lin('#f0cfb4'), mid: lin('#c98a7c') };

// the box the pictures of the floor and the lid cover: our cell's, x and z from the focus
export const BOX = [P.AT[0] - P.BOX[0], P.AT[2] - P.BOX[2], P.AT[0] + P.BOX[0], P.AT[2] + P.BOX[2]];
const uvOf = (x, z) => [clamp((x - BOX[0]) / (BOX[2] - BOX[0])), clamp((z - BOX[1]) / (BOX[3] - BOX[1]))];

// our cell's outline as an even run of points, `g` thousandths of a millimetre inside it
export function outline(g, n) {
  const O = P.OWN, m = O.length, area = O.reduce((s, p, i) => { const q = O[(i + 1) % m]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), sg = area > 0 ? 1 : -1;
  const S = [0]; for (let i = 0; i < m; i++) S.push(S[i] + Math.hypot(O[(i + 1) % m][0] - O[i][0], O[(i + 1) % m][1] - O[i][1])); const at = s => { s = ((s % S[m]) + S[m]) % S[m]; let i = 0; while (S[i + 1] < s) i++; const f = (s - S[i]) / (S[i + 1] - S[i] || 1), a = O[i], b = O[(i + 1) % m]; return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; };
  return Array.from({ length: n }, (_, i) => { const s = i / n * S[m], a = at(s - 0.25), b = at(s + 0.25), t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1, p = at(s), N = [t[1] / l * sg, -t[0] / l * sg]; return { p: [p[0] - N[0] * g, p[1] - N[1] * g], N }; });
}
export function tub(F) {
  // the wall: across it, from its outer edge in; a pale line at each side of the cut, the inner face with a soft foot and folds
  const W = 0.30, n = 96, wave = i => 0.10 * n1(i * 0.21, 0.3, 0) + 0.05 * n1(i * 0.63, 7.3, 0);
  const rows = [[0, -1, 'out'], [0, 1, 'out'], [0, 1, 'line'], [0.07, 1, 'line'], [0.085, 1, 'mid'], [0.215, 1, 'mid'], [0.23, 1, 'line'], [W, 1, 'line'], [W, 1, 'in'], [W + 0.02, 0.80, 'in'], [W + 0.06, 0.35, 'in'], [W + 0.22, 0, 'foot']], ring = rows.map(r => outline(r[0], n));
  const pos = [], nrm = [], idx = [], col = [], ao = [], uv = [], part = []; const v = (p, N, c, a, k) => { pos.push(...p); nrm.push(...N); col.push(...c); ao.push(a); uv.push(...uvOf(p[0], p[2])); part.push(k); return pos.length / 3 - 1; };
  const id = rows.map((r, j) => ring[j].map((q, i) => { const w = r[1] < 1 && r[2] !== 'out' ? wave(i) * (r[2] === 'foot' ? 1.4 : 1) : 0, k = r[2]; return v([q.p[0] - q.N[0] * w, r[1], q.p[1] - q.N[1] * w], k === 'out' ? [q.N[0], 0, q.N[1]] : k === 'in' ? norm([-q.N[0], 0.25, -q.N[1]]) : k === 'foot' ? norm([-q.N[0], 1.2, -q.N[1]]) : [0, 1, 0], k === 'line' ? C.line : k === 'mid' ? C.mid : k === 'out' ? mix3(C.wallDeep, C.wall, r[1] > 0 ? 1 : 0.3) : k === 'in' ? mix3(C.wallDeep, C.wall, 0.35 + 0.65 * r[1]) : mix3(C.floorDeep, C.wallDeep, 0.5), k === 'in' ? 0.45 + 0.55 * r[1] : k === 'foot' ? 0.45 : 1, k === 'in' || k === 'foot' || k === 'out' ? 2 : 1); }));
  for (let j = 0; j + 1 < rows.length; j++) if (j !== 1 && j !== 7) for (let i = 0; i < n; i++) { const a = id[j][i], b = id[j][(i + 1) % n], c = id[j + 1][(i + 1) % n], d = id[j + 1][i]; idx.push(a, b, c, a, c, d); }
  // the floor: rings from the focus out to the wall's foot, each a fifth wider than the last
  const m = 48, rim = outline(W + 0.2, 360), K = 13, G = []; const far = Array.from({ length: m }, (_, i) => { const a = i / m * TAU, d = [Math.cos(a), Math.sin(a)]; let best = 1e9; for (let k = 0; k < rim.length; k++) { const p = rim[k].p, q = rim[(k + 1) % rim.length].p, e = [q[0] - p[0], q[1] - p[1]], w = d[0] * e[1] - d[1] * e[0]; if (Math.abs(w) < 1e-9) continue; const t = (p[0] * e[1] - p[1] * e[0]) / w, s = (p[0] * d[1] - p[1] * d[0]) / w; if (t > 0 && s >= 0 && s <= 1 && t < best) best = t; } return best; });
  const c0 = v([0, 0, 0], [0, 1, 0], C.floor, 1, 0); for (let j = 1; j <= K; j++) G.push(Array.from({ length: m }, (_, i) => { const r = far[i] * 0.75 ** (K - j), a = i / m * TAU, x = r * Math.cos(a), z = r * Math.sin(a); return v([x, 0, z], [0, 1, 0], mix3(C.floorDeep, C.floor, 0.5 + 0.5 * fbm(n1, x * 0.35, 2.2, z * 0.35, 3)), 1, 0); }));
  for (let i = 0; i < m; i++) { idx.push(c0, G[0][(i + 1) % m], G[0][i]); for (let j = 0; j + 1 < K; j++) idx.push(G[j][i], G[j][(i + 1) % m], G[j + 1][(i + 1) % m], G[j][i], G[j + 1][(i + 1) % m], G[j + 1][i]); }
  // (every face the way its normal looks)
  for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => pos.slice(3 * idx[f + k], 3 * idx[f + k] + 3)), g = cross(sub(b, a), sub(c, a)), N = [0, 1, 2].map(k => nrm[3 * idx[f] + k] + nrm[3 * idx[f + 1] + k] + nrm[3 * idx[f + 2] + k]); if (dot(g, N) < 0) { const t = idx[f + 1]; idx[f + 1] = idx[f + 2]; idx[f + 2] = t; } }
  const M = F.mesh(pos, idx, { nrm, uv }); F.paint(M, (p, N, i) => ({ col: col.slice(3 * i, 3 * i + 3), rough: part[i] === 0 ? 0.62 : 0.45, wet: part[i] === 0 ? 0.25 : 0.55, part: part[i], grain: part[i] === 0 ? 7 : 5, strength: part[i] === 1 ? 0 : 0.5, ao: ao[i] })); return M;
}

// ---- the endoplasmic reticulum, the Golgi stack and the microtubules: one mesh; plates are cut by their thickness, tubes by their radius ----
const ERC = { in: lin('#9382d8'), out: lin('#7d9fe2'), low: lin('#4a478f'), rim: lin('#dcdcf6'), tube: lin('#8fa9e0'), gold: lin('#d9748f'), goldRim: lin('#f3bcbf'), mt: lin('#d9c9a4') };
const plate = (m, T) => { m.cut = new Float32Array(2 * (m.pos.length / 3)); if (T) m.thick.fill(T); return m; };
const withUv = m => { if (!m.uv) m.uv = new Float32Array(2 * m.pos.length / 3); return m; };
export function er(F, fine = 1) {
  const parts = [];
  for (let k = 0; k < P.ER.n; k++) {
    const [a, b] = P.erSpan(k), T0 = 2 * P.ER.half, end = u => { const x = clamp(Math.min(u, 1 - u) / 0.24); return Math.sqrt(1 - (1 - x) ** 2.2); };   // (the rim comes down in a long shoulder at both ends)
    const at = (u, v) => { const th = mix(a, b, u), top = P.erTop(k, th), foot = P.ER.foot, y1 = foot + (top - foot) * (0.30 + 0.70 * end(u)), y = mix(foot, y1, 1 - (1 - v) ** 1.5); const p = P.erPoint(k, th, y), r = [p[0] - P.NUC[0], 0, p[2] - P.NUC[2]], l = Math.hypot(r[0], r[2]), roll = 0.07 * smooth(0.72, 1, v); return [p[0] + r[0] / l * roll, p[1], p[2] + r[2] / l * roll]; };
    const m = F.sheet(at, { nu: Math.round((b - a) / (fine < 1 ? 4.0 : 2.9)), nv: fine < 1 ? 3 : 4, thick: T0, rim: T0 * 1.6, rimRows: 2, edges: { u0: 0, u1: 0, v0: 0 } });
    F.paint(m, (p, N, i) => { const v = m.uv[2 * i + 1], h = smooth(0.3, 1.5, p[1]), c = 0.5 + 0.5 * fbm(n1, p[0] * 1.6, p[1] * 1.6, p[2] * 1.6 + k, 3), top = smooth(0.93, 1, v); let col = mix3(mix3(ERC.in, ERC.out, clamp(k / 6 + 0.3 * (c - 0.5))), ERC.low, 0.5 * (1 - h)); col = mix3(col, ERC.rim, 0.8 * top); return { col: mul(col, 0.9 + 0.2 * c), rough: 0.42, wet: m.face[i] === 2 ? 0.8 : 0.55, part: 0, grain: 7, strength: 1 - top * 0.6 }; });
    for (let i = 0; i < m.face.length; i++) { m.uv[2 * i] = [0, 1, 0.5][m.face[i]]; m.uv[2 * i + 1] = 0; } delete m.face; parts.push(plate(m, T0));   // (uv.x: across the thickness, for the line inside its cut)
  }
  // the smooth ER: a net of tubes with three ways at most joints, on from the outer sheets' near ends towards the sugar
  const R = rng(7), N = P.NET, nodes = N.nodes, tubes = [];
  for (const [i, j] of N.links) { const a = nodes[i], b = nodes[j], m = mul(add(a, b), 0.5), d = norm(sub(b, a)), side = norm([-d[2], 0.3 * (R() - 0.5), d[0]]); tubes.push([a, mad(m, side, (R() - 0.5) * 0.28), b]); }
  for (const t of tubes) { const r = 0.078, m = F.sweep(t, { sides: fine < 1 ? 4 : 6, rows: fine < 1 ? 2 : 3, ends: 1, section: u => r * (1 + 0.55 * (bell(u / 0.16) + bell((1 - u) / 0.16)) + 0.10 * n1(t[0][0] * 5 + u * 3, 1, 2)) }); F.paint(m, p => ({ col: mul(ERC.tube, 0.9 + 0.2 * (0.5 + 0.5 * n1(p[0] * 3, p[1] * 3, p[2] * 3))), rough: 0.36, wet: 0.65, part: 1, grain: 5, strength: 0.3 })); delete m.uv; parts.push(m); }
  // the Golgi stack: five shallow bowls with swollen, wavy rims, no two one size; small bubbles leave them
  const G = P.GOLGI, up = G.axis, e1 = norm(cross(up, [0, 1, 0.2])), e2 = cross(up, e1);
  for (let i = 0; i < 5; i++) {
    const s = [0.82, 1.0, 1.06, 0.98, 0.78][i], A = 1.42 * s, B = 0.80 * s, h0 = (i - 2) * 0.20, off = [0.05, -0.04, 0.03, 0.06, -0.08][i];
    const prof = [[0, -0.030], [0.45, -0.030], [0.78, -0.032], [0.92, -0.075], [1.0, -0.030], [1.0, 0.030], [0.92, 0.075], [0.78, 0.032], [0.45, 0.030], [0, 0.030]];
    const m = F.loft({ rows: prof.length - 1, sides: Math.round(20 * fine), at: (t, a) => { const [r, h] = prof[Math.round(t * (prof.length - 1))], w = 1 + (0.07 * n1(Math.cos(a) * 1.7, Math.sin(a) * 1.7, i * 3.1) + 0.05 * Math.sin(3 * a + 2 * i)) * r, x = A * r * w * Math.cos(a) + off, y = B * r * w * Math.sin(a), bowl = 0.20 * (x * x) / (1.42 * 1.42) * 1.9 + 0.16 * (y * y); return add(G.at, add(mul(up, h0 + h + bowl), add(mul(e1, x), mul(e2, y)))); } });
    F.paint(m, p => { const q = sub(p, G.at), r = Math.hypot(dot(q, e1) / A, dot(q, e2) / B); return { col: mul(mix3(ERC.gold, ERC.goldRim, smooth(0.72, 1, r)), 0.82 + 0.06 * i), rough: 0.36, wet: 0.6, part: 2, grain: 5, strength: 0.4 }; }); delete m.uv; parts.push(plate(m, 0.09));
  }
  for (let i = 0; i < 13; i++) { const a = R() * TAU, h = (R() - 0.35) * 0.9, r = 0.05 + 0.03 * R(), d = 1.42 + 0.34 * R(), c = add(G.at, add(mul(up, h + 0.2), add(mul(e1, d * 1.05 * Math.cos(a)), mul(e2, d * 0.72 * Math.sin(a))))), m = F.loft({ rows: fine < 1 ? 3 : 4, sides: fine < 1 ? 4 : 6, at: (t, b) => [c[0] + r * Math.sin(Math.PI * t) * Math.cos(b), c[1] - r * Math.cos(Math.PI * t), c[2] + r * Math.sin(Math.PI * t) * Math.sin(b)] }); F.paint(m, () => ({ col: ERC.goldRim, rough: 0.35, wet: 0.6, part: 2, grain: 5, strength: 0 })); delete m.uv; parts.push(m); }
  // microtubules: thin stiff rods along the open ways, from beside the dome out to the wall
  for (const w of P.RODS) { const m = F.sweep(w.filter((q, i) => i % 6 === 0 || i === w.length - 1), { sides: fine < 1 ? 3 : 5, rows: Array.from({ length: fine < 1 ? 9 : 15 }, (_, j) => (j / (fine < 1 ? 9 : 15)) ** 1.6).concat(1), ends: 1, section: () => 0.030 }); F.paint(m, () => ({ col: ERC.mt, rough: 0.5, wet: 0.3, part: 3, grain: 5, strength: 0 })); delete m.uv; parts.push(m); }
  const M = F.merge(parts.map(withUv)); const dome = F.loft({ rows: 18, sides: 32, at: (t, a) => [P.NUC[0] + P.NR * Math.sin(Math.PI * t) * Math.cos(a), P.NUC[1] - P.NR * Math.cos(Math.PI * t), P.NUC[2] + P.NR * Math.sin(Math.PI * t) * Math.sin(a)] });
  F.light(M, { bvh: F.bvh([M, dome]), reach: 0.75, rays: 72, thick: 0, bounce: 0.3 });
  for (let i = 0; i < M.ao.length; i++) { M.ao[i] = 0.18 + 0.82 * M.ao[i]; } return M;
}
// ---- stored sugar (rosettes heaped on low mounds) and fat drops: balls all of them, and cut as balls ----
export function store(F, fine = 1) {
  const parts = [], R = rng(17), cream = lin('#eadcb8'), deep = lin('#b79a6c'), ball = (c, r, rows, sides, wob = 0) => { const m = F.loft({ rows, sides, at: (t, a) => { const q = r * (1 + wob * n1(c[0] + 2.2 * Math.sin(Math.PI * t) * Math.cos(a), t * 3, c[2] + 2.2 * Math.sin(a))); return [c[0] + q * Math.sin(Math.PI * t) * Math.cos(a), c[1] - q * Math.cos(Math.PI * t), c[2] + q * Math.sin(Math.PI * t) * Math.sin(a)]; } }); for (let i = 0; i < m.cut.length; i += 2) { m.cut[i] = r; m.cut[i + 1] = 0; } m.thick.fill(r); delete m.uv; return m; };
  for (const s of P.SUGAR) {
    // (rosettes packed like the drupes of a berry over a low heap, big on top, small at the foot; only their upper halves are there)
    const h = (x, z) => { const d = Math.hypot(x, z / 0.78) / s.r; return 0.72 * Math.sqrt(Math.max(0, 1 - d * d)) + 0.12 * n1(x * 1.3 + s.r, 0.4, z * 1.3); }, L = [];
    for (let i = 0; i < 9000; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 1.02, r = mix(0.36, 0.20, d ** 3) * (0.84 + 0.32 * R()), x = d * s.r * Math.cos(a), z = 0.78 * d * s.r * Math.sin(a), q = [s.at[0] + x, s.at[1] + h(x, z) - 0.16, s.at[2] + z]; if (L.some(e => dist(e.q, q) < (e.r + r) * 0.70)) continue; L.push({ q, r }); }
    for (const e of L) { const N0 = norm([(e.q[0] - s.at[0]) * 0.8, 0.9, (e.q[2] - s.at[2]) * 1.2]), e1 = norm(cross(N0, [0.3, 0, 1])), e2 = cross(N0, e1), k = 0.82 + 0.18 * R(), W = R() * 9, rr = [0, 0.38, 0.74, 0.96, 1.0, 0], yy = [1, 0.925, 0.67, 0.28, -0.45, -0.45];
      const m = F.loft({ rows: 5, sides: (e.r > 0.27 ? 8 : 6) - (fine < 1 ? 1 : 0), at: (t, a) => { const j = 5 - Math.round(t * 5), w = 1 + 0.09 * Math.sin(3 * a + W) + 0.05 * Math.sin(5 * a + 2 * W); return add(e.q, add(mul(N0, yy[j] * e.r), add(mul(e1, rr[j] * w * e.r * Math.cos(a)), mul(e2, rr[j] * w * e.r * Math.sin(a))))); } });
      m.thick.fill(e.r); for (let i = 0; i < m.cut.length; i += 2) { m.cut[i] = e.r; m.cut[i + 1] = 0; } delete m.uv; F.paint(m, (p, N) => ({ col: mix3(deep, cream, smooth(0.0, 0.85, dot(sub(p, e.q), N0) / e.r) * k), rough: 0.46, wet: 0.5, part: 4, grain: 7, strength: 1 })); parts.push(m); }
  }
  for (const f of P.FAT) { const m = ball(f.at, f.r, fine < 1 ? 7 : 10, fine < 1 ? 12 : 16); F.paint(m, (p, N) => ({ col: mix3(lin('#c07a1e'), lin('#f0bc4e'), smooth(-0.6, 0.7, N[1])), rough: 0.30, wet: 0.6, part: 5, grain: 5, strength: 0 })); parts.push(m); }
  const M = F.merge(parts.map(withUv)); F.light(M, { reach: 0.5, rays: 64 }); return M;
}

// ---- how much sky the floor of the wide view sees (at 0.67 over the focus): under and beside whatever stands there; one picture ----
export function floorShade(size) {
  const y0 = 0.67, L = P.loaves().filter(l => l.lo < 2.27 && l.hi > y0 - 0.2), G = new Float32Array(size * size).fill(1), put = (x, z, r, f) => { const sx = size / (BOX[2] - BOX[0]), sz = size / (BOX[3] - BOX[1]); for (let j = Math.max(0, Math.floor((z - r - BOX[1]) * sz)); j < Math.min(size, (z + r - BOX[1]) * sz); j++) for (let i = Math.max(0, Math.floor((x - r - BOX[0]) * sx)); i < Math.min(size, (x + r - BOX[0]) * sx); i++) G[j * size + i] *= 1 - f((i + 0.5) / sx + BOX[0], (j + 0.5) / sz + BOX[1]); };
  for (const l of L) put(l.p[0], l.p[2], l.L / 2 + 1.1, (x, z) => { let d = 9, h = 0; for (let i = 0; i + 1 < l.A.length; i++) { const a = l.A[i], b = l.A[i + 1], e = [b[0] - a[0], b[2] - a[2]], t = clamp(((x - a[0]) * e[0] + (z - a[2]) * e[1]) / (e[0] * e[0] + e[1] * e[1])), q = Math.hypot(x - a[0] - e[0] * t, z - a[2] - e[1] * t); if (q < d) { d = q; h = mix(a[1], b[1], t); } } const up = Math.max(0, h - l.r - y0), w = 0.16 + 0.55 * up; return (0.80 / (1 + 1.1 * up)) * Math.exp(-((Math.max(0, d - l.r * 0.80) / w) ** 2)); });
  const X = i => BOX[0] + (i + 0.5) / size * (BOX[2] - BOX[0]), Zz = j => BOX[1] + (j + 0.5) / size * (BOX[3] - BOX[1]);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = X(i), z = Zz(j), r = Math.hypot(x - P.NUC[0], z - P.NUC[2]), o = j * size + i; let th = Math.atan2(-(z - P.NUC[2]), x - P.NUC[0]) / D2R; if (th < -120) th += 360;
    G[o] *= 1 - 0.75 * Math.exp(-((Math.max(0, r - 2.45) / 0.42) ** 2)); let c = 1; for (let k = 0; k < P.ER.n; k++) { const [a, b] = P.erSpan(k), e = smooth(a - 3, a + 14, th) * smooth(b + 3, b - 14, th); if (e) c *= 1 - 0.62 * e * Math.exp(-(((r - P.erR(k, th, y0)) / 0.24) ** 2)); } G[o] *= c;
    for (const s of P.SUGAR) G[o] *= 1 - 0.7 * Math.exp(-((Math.max(0, Math.hypot(x - s.at[0], (z - s.at[2]) / 0.8) - s.r * 0.9) / 0.35) ** 2)); for (const f of P.FAT) G[o] *= 1 - 0.75 * Math.exp(-((Math.max(0, Math.hypot(x - f.at[0], z - f.at[2]) - f.r * 0.75) / 0.35) ** 2));
    G[o] *= 1 - 0.45 * Math.exp(-((Math.hypot(x - P.GOLGI.at[0], z - P.GOLGI.at[2]) / 1.0) ** 2)); G[o] *= 1 - 0.7 * Math.exp(-((Math.max(0, P.wallAt(x, z) - 0.4) / 0.45) ** 2)); if (P.NET.at(x, z) < 1.2) { let d = 9; for (const [a, b] of P.NET.links) { const p = P.NET.nodes[a], q = P.NET.nodes[b], e = [q[0] - p[0], q[2] - p[2]], t = clamp(((x - p[0]) * e[0] + (z - p[2]) * e[1]) / (e[0] * e[0] + e[1] * e[1])); d = Math.min(d, Math.hypot(x - p[0] - e[0] * t, z - p[2] - e[1] * t)); } G[o] *= 1 - 0.4 * Math.exp(-((d / 0.17) ** 2)); }
  }
  return G;
}
