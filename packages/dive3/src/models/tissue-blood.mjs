// What moves or rests in the channels, for cells.mjs: a red cell (Evans and Fung's outline), a Kupffer cell, and the thin
// lining along the walls. Units: a thousandth of a millimetre. 'ride' meshes: y is the depth, normals stand up.
import { plan } from './tissue-block.mjs';
import { even, contours } from './tissue-net.mjs';
import { DEEP } from './tissue-plan.mjs';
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
  m.nrm = new Float32Array(nrm); const C = { rim: F.lin('#920f18'), thin: F.lin('#c23f36') };
  F.paint(m, p => { const q = hypot(p[0], p[2]) / RR; return { col: mixc(C.thin, C.rim, smooth(0.12, 0.74, q)), rough: 0.55, wet: 0.05, part: 0, grain: 6, strength: 0.15 }; });
  m.ao = Float32Array.from({ length: pos.length / 3 }, (_, i) => 0.9 + 0.1 * smooth(0.1, 0.7, hypot(pos[3 * i], pos[3 * i + 2]) / RR)); m.sun = m.ao.slice().fill(1); m.thick = Float32Array.from(m.ao, (_, i) => 0.25 + 0.6 * half(hypot(pos[3 * i], pos[3 * i + 2]) / RR)); return down(m);
}
// a Kupffer cell: a star flattened on the channel's bottom, its arms ending in thin fans that hold on to the banks; the red cells
// go round it. A bean of a nucleus pushes its back up; the skin is ruffled.
export function kupffer(F, tris) {
  const nn = F.noise3(5), arm = (P, r) => { const l = []; for (let i = 0; i + 1 < P.length; i++) l.push(F.roundCone(P[i], P[i + 1], r[i], r[i + 1])); return l; }, FLAT = 0.35;
  // [which way (degrees), how long, how far it bends (degrees)]: long ones up and down the channel, short ones to its banks
  const arms = [[8, 8.6, 14], [-24, 5.2, -22], [70, 3.2, 20], [118, 3.6, -16], [172, 7.6, -12], [206, 5.6, 24], [286, 3.4, 12]].map(([a, l, b], k) => {
    const A = a * PI / 180, B = (a + b) * PI / 180, p0 = [2.2 * cos(A), 1.9, 1.5 * sin(A)], p1 = [p0[0] + 0.5 * l * cos(A), 1.25, p0[2] + 0.5 * l * sin(A)], p2 = [p1[0] + 0.5 * l * cos(B), 0.62, p1[2] + 0.5 * l * sin(B)], f = 0.9 + 0.25 * sin(k * 5.1);
    const tip = [p2[0] + 0.9 * f * cos(B), 0.5, p2[2] + 0.9 * f * sin(B)], side = s => [tip[0] + s * 1.0 * f * -sin(B), 0.42, tip[2] + s * 1.0 * f * cos(B)];
    return [...arm([p0, p1, p2], [1.9, 1.0, 0.72]), F.roundCone(p2, side(1), 0.6, 0.36), F.roundCone(p2, side(-1), 0.6, 0.36), F.roundCone(p2, [tip[0] + 0.5 * cos(B), 0.4, tip[2] + 0.5 * sin(B)], 0.62, 0.4)];
  }).flat();
  const body = [F.ellipsoid([0, 1.9, 0], null, [4.6, 2.5, 3.1]), F.ellipsoid([1.5, 2.9, 0.5], null, [1.9, 1.7, 1.35]), F.ellipsoid([-0.5, 2.95, -0.5], null, [1.6, 1.55, 1.25])];
  const ridge = (x, y, z) => 0.40 * (1 - 2 * abs(nn(x / 1.5 + 0.5 * sin(z), y / 2.4, z / 1.0, 3))) * smooth(0.6, 1.6, y) + 0.08 * nn(x / 0.6, y / 0.6, z / 0.6);
  const f0 = F.displace(F.union(1.6, ...body, ...arms), ridge, 0.3), f = F.inter(0.3, f0, F.plane([0, FLAT, 0], [0, -1, 0])), m = F.surface(f, { cell: 0.3, lip: 2.6 });
  const C = { hi: F.lin('#ab7650'), lo: F.lin('#5f3426'), nuc: F.lin('#744a5c'), rim: F.lin('#bd8d68') };
  F.paint(m, (p, n) => { const nuc = smooth(1.05, 0.7, min(hypot((p[0] - 1.4) / 2.0, (p[2] - 0.5) / 1.5), hypot((p[0] + 0.5) / 1.8, (p[2] + 0.5) / 1.4))) * smooth(2.6, 3.4, p[1]), up = 0.5 + 0.5 * n[1], e = smooth(0.75, 0.3, n[1]) * smooth(0.35, 1.2, p[1]); return { col: mixc(mixc(mixc(C.lo, C.hi, up * (0.85 + 0.2 * nn(p[0] / 1.2, p[1], p[2] / 1.2, 7))), C.rim, 0.35 * e), C.nuc, 0.6 * nuc), rough: 0.6, wet: 0.05, part: 0, grain: 6, strength: 0.5 }; });
  F.light(m, { reach: 5, rays: 48, thick: 1.6 });
  return F.levels(m, tris.map(t => ({ tris: t })), {});
}
// the lining: a thin sheet on edge, 0.8 off the cells, seen from above as a pale thread, in stretches that thin out to nothing at
// both ends, with here and there the bulge of the nucleus that keeps one; and beside our cell the short fingers that stand
// from the cells' banks into the gap behind it
export function lining(F, reach = 70) {
  const { M } = plan(), D = (x, z) => M.chan(x, z).d, nn = F.noise3(71), pos = [], nrm = [], col = [], idx = [], ao = [], C = { edge: F.lin('#b87470'), side: F.lin('#74333a'), nuc: F.lin('#85506a'), root: F.lin('#7c3f3e'), tip: F.lin('#a4645f') };
  const put = (p, n, c, a) => { pos.push(...p); const l = hypot(...n) || 1; nrm.push(...n.map(v => v / l)); col.push(c); ao.push(a); return pos.length / 3 - 1; };
  let villi = 0;
  for (const l of contours(D, -1.45, reach + 8, 0.7)) {
    if (l.pts.length < 24) continue; const E = even(l, p => (hypot(p[0], p[1]) < 34 ? 1.1 : 2)), runs = []; let run = [];
    for (const e of E) { const [x, z] = e, r = hypot(x, z); if (r > reach || nn(x / 11, z / 11, 5) > 0.3 || run.length > 34) { if (run.length > 6) runs.push(run); run = []; if (r <= reach && run.length === 0 && nn(x / 11, z / 11, 5) <= 0.3) run = []; continue; } run.push(e); } if (run.length > 6) runs.push(run);
    for (const S of runs) {
      let last = -1, turn = 0; const mid = S.length >> 1, bulge = nn(S[mid][0] / 13, S[mid][1] / 13, 40) > 0.12 && S.length > 12;
      S.forEach(([x, z, tx, tz], i) => {
        const k = D(x + tz * 0.4, z - tx * 0.4) < D(x - tz * 0.4, z + tx * 0.4) ? 1 : -1, nx = tz * k, nz = -tx * k, u = i / (S.length - 1), e = sqrt(max(0, 4 * u * (1 - u))) ** 0.7, step = hypot(x - (S[i - 1] || S[i + 1])[0], z - (S[i - 1] || S[i + 1])[1]) || 1, b = bulge ? Math.exp(-(((i - mid) * step / 2.6) ** 2)) : 0;
        const w = (0.36 + 0.12 * nn(x / 2, z / 2, 8) + 1.35 * b) * e + 0.02, sway = 0.6 * nn(x / 5.5, z / 5.5, 21) * e, top = 4.2 + 2.6 * (1 - e) + 1.1 * nn(x / 6.5, z / 6.5, 9) + 0.25 * nn(x / 2.6, z / 2.6, 33) - 0.6 * b,   // (its edge goes softly up and down: it is a skin, not a torn sheet of paper)
           lean = -0.45, at = pos.length / 3; turn = k;
        for (const [o, y, n, c, a] of [[lean * -0.6, 7.6, [-1, 0.1], C.side, 0.3], [sway, top + 0.35 * w + 0.12, [-0.75, 0.65], C.edge, 0.6], [sway + w * 0.5, top, [0, 1], C.edge, 0.72], [sway + w, top + 0.35 * w + 0.12, [0.75, 0.65], C.edge, 0.66], [w * 0.7 + 0.35, 7.8, [1, 0.1], C.side, 0.3]]) put([x + nx * o, y, z + nz * o], [nx * n[0], n[1], nz * n[0]], mixc(c, C.nuc, 0.8 * smooth(0.3, 0.8, b)), a);
        if (last >= 0) for (let j = 0; j < 4; j++) { const a = last + j, q = at + j; if (k < 0) idx.push(a, a + 1, q, q, a + 1, q + 1); else idx.push(a, q, a + 1, q, q + 1, a + 1); } last = at;
      }); void turn;
    }
  }
  // (the fingers: from the bank, short and blunt, side by side: thinner and leaning about they were darts)
  for (const l of contours(D, -0.15, 34, 0.6)) { if (l.pts.length < 20) continue; const E = even(l, () => 0.5); E.forEach(([x, z, tx, tz], i) => { if (hypot(x, z) > 27 || nn(x / 2.4, z / 2.4, 77) < -0.25 || villi > 520) return; villi++; const k = D(x + tz * 0.4, z - tx * 0.4) < D(x - tz * 0.4, z + tx * 0.4) ? 1 : -1, h = q => { const s = sin(i * 12.9 + q * 78.2) * 43758.5; return s - Math.floor(s); }, nx = tz * k, nz = -tx * k, y = 3.5 + 2.6 * h(1), len = 0.42 + 0.22 * h(2), r = 0.23 + 0.05 * h(3), sl = 0.22 * (h(4) - 0.5), P = [x - nx * 0.4, z - nz * 0.4], T = [x + nx * len + tx * sl, z + nz * len + tz * sl], base = pos.length / 3;
    for (const [a, c] of [[-1, 0], [0, -1], [1, 0]]) { put([P[0] + tx * a * r, y + c * r, P[1] + tz * a * r], [tx * a, -c + 0.2, tz * a], C.root, 0.35); put([T[0] + tx * a * r * 0.86, y - 0.12 + c * r * 0.9, T[1] + tz * a * r * 0.86], [tx * a + nx * 0.4, -c + 0.3, tz * a + nz * 0.4], C.tip, 0.7); }
    for (let j = 0; j < 2; j++) { const a = base + 2 * j; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const tip = put([T[0] + nx * r * 0.7, y - 0.12, T[1] + nz * r * 0.7], [nx, 0.5, nz], C.tip, 0.8); idx.push(base + 1, tip, base + 3, base + 3, tip, base + 5); }); }
  // (every triangle turned to the side its corners' normals say: depth goes down)
  for (let t = 0; t < idx.length; t += 3) { const P = [0, 1, 2].map(k => [pos[3 * idx[t + k]], -pos[3 * idx[t + k] + 1], pos[3 * idx[t + k] + 2]]), a = P[1].map((v, c) => v - P[0][c]), b = P[2].map((v, c) => v - P[0][c]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], s = [0, 1, 2].reduce((q, k) => q + n[0] * nrm[3 * idx[t + k]] + n[1] * nrm[3 * idx[t + k] + 1] + n[2] * nrm[3 * idx[t + k] + 2], 0); if (s < 0) { const q = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = q; } }
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); m.nrm = new Float32Array(nrm); m.uv = new Float32Array(2 * ao.length); F.paint(m, (p, n, i) => ({ col: col[i], rough: 0.6, wet: 0.05, part: 0, move: 0, grain: 5, strength: 0 })); m.ao = Float32Array.from(ao); m.sun = Float32Array.from(ao, a => 0.4 + 0.6 * a); m.thick = Float32Array.from(ao, () => 0.4); return m; void DEEP;
}
