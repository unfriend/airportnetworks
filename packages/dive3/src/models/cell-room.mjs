// The room of "Inside one cell" (S7): its wall and floor, the sheets and tubes of the ER, the Golgi stack, sugar and fat, and
// the pictures of the floor and of the lid. Heights as cell-place.mjs writes them: for the plane at 2.27.
import { TAU, D2R, add, sub, mul, mad, cross, norm, dot, dist, mix, mix3, smooth, clamp, bell, lin, noise3, fbm, rng, quatRot } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';
import { bean, KINDS, COL } from './cell-loaf.mjs';
import { open, above, LEVELS, VARIANTS } from './cell-open.mjs';

const n1 = noise3(21);
export const C = { floor: lin('#24505e'), floorDeep: lin('#143442'), wall: lin('#a85c5c'), wallDeep: lin('#6d3038'), line: lin('#e6c0a8'), mid: lin('#c08476') };

// the box the pictures of the floor and the lid cover: our cell's, x and z from the focus
export const BOX = [P.AT[0] - P.BOX[0], P.AT[2] - P.BOX[2], P.AT[0] + P.BOX[0], P.AT[2] + P.BOX[2]];

// our cell's outline as an even run of points, `g` thousandths of a millimetre inside it
export function outline(g, n) {
  const O = P.OWN, m = O.length, area = O.reduce((s, p, i) => { const q = O[(i + 1) % m]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), sg = area > 0 ? 1 : -1;
  const S = [0]; for (let i = 0; i < m; i++) S.push(S[i] + Math.hypot(O[(i + 1) % m][0] - O[i][0], O[(i + 1) % m][1] - O[i][1])); const at = s => { s = ((s % S[m]) + S[m]) % S[m]; let i = 0; while (S[i + 1] < s) i++; const f = (s - S[i]) / (S[i + 1] - S[i] || 1), a = O[i], b = O[(i + 1) % m]; return [mix(a[0], b[0], f), mix(a[1], b[1], f)]; };
  return Array.from({ length: n }, (_, i) => { const s = i / n * S[m], a = at(s - 0.25), b = at(s + 0.25), t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1, p = at(s), N = [t[1] / l * sg, -t[0] / l * sg]; return { p: [p[0] - N[0] * g, p[1] - N[1] * g], N }; });
}
export function tub(F) {
  // the wall: across it, from its outer edge in; a pale line at each side of the cut, the inner face with a soft foot and folds
  const W = 0.30, n = 84, wave = i => 0.10 * n1(i * 0.21, 0.3, 0) + 0.05 * n1(i * 0.63, 7.3, 0), bulge = (i, h) => 0.030 * n1(i * 0.31, h * 1.6, 3.3) * (h > 0.99 ? 0 : 1);
  const rows = [[0, -1, 'out'], [0, 0.35, 'out'], [0, 1, 'out'], [0, 1, 'line'], [0.07, 1, 'line'], [0.085, 1, 'mid'], [0.215, 1, 'mid'], [0.23, 1, 'line'], [W, 1, 'line'], [W, 1, 'in'], [W + 0.02, 0.80, 'in'], [W + 0.06, 0.35, 'in'], [W + 0.24, 0, 'foot']], ring = rows.map(r => outline(r[0], n));
  const pos = [], nrm = [], idx = [], col = [], ao = [], part = []; const v = (p, N, c, a, k) => { pos.push(...p); nrm.push(...N); col.push(...c); ao.push(a); part.push(k); return pos.length / 3 - 1; };
  const id = rows.map((r, j) => ring[j].map((q, i) => {
    const k = r[2], w = k === 'out' ? -Math.abs(bulge(i, r[1])) : r[1] < 1 ? wave(i) * (k === 'foot' ? 1.4 : 1) : 0, sway = k === 'out' ? 0.35 * (bulge(i + 1, 0.35) - bulge(i - 1, 0.35)) / 0.03 : 0, N = k === 'out' ? norm([q.N[0] - q.N[1] * sway, 0.15 * r[1], q.N[1] + q.N[0] * sway]) : k === 'in' ? norm([-q.N[0], 0.25, -q.N[1]]) : k === 'foot' ? norm([-q.N[0] * 0.5, 1, -q.N[1] * 0.5]) : [0, 1, 0], c = 0.86 + 0.28 * (0.5 + 0.5 * n1(i * 0.4, r[1] * 2, 8.8));
    return v([q.p[0] - q.N[0] * w, r[1], q.p[1] - q.N[1] * w], N, k === 'line' ? C.line : k === 'mid' ? C.mid : k === 'out' ? mul(mix3(C.wallDeep, C.wall, r[1] > 0.9 ? 1 : r[1] > 0 ? 0.7 : 0.2), c) : k === 'in' ? mul(mix3(C.wallDeep, C.wall, 0.35 + 0.65 * r[1]), c) : mix3(C.floorDeep, C.wallDeep, 0.35), k === 'in' ? 0.45 + 0.55 * r[1] : k === 'foot' ? 0.5 : 1, k === 'foot' ? 3 : k === 'in' || k === 'out' ? 2 : 1);
  }));
  for (let j = 0; j + 1 < rows.length; j++) if (rows[j][2] !== 'out' || rows[j + 1][2] === 'out') if (!(rows[j][2] === 'line' && rows[j + 1][2] === 'in')) for (let i = 0; i < n; i++) { const a = id[j][i], b = id[j][(i + 1) % n], c = id[j + 1][(i + 1) % n], d = id[j + 1][i]; idx.push(a, b, c, a, c, d); }
  // the floor: rings from the focus out to the wall's foot, each a third wider than the last
  const m = 48, rim = outline(W + 0.22, 360), K = 10, G = [], far = Array.from({ length: m }, (_, i) => { const a = i / m * TAU, d = [Math.cos(a), Math.sin(a)]; let best = 1e9; for (let k = 0; k < rim.length; k++) { const p = rim[k].p, q = rim[(k + 1) % rim.length].p, e = [q[0] - p[0], q[1] - p[1]], w = d[0] * e[1] - d[1] * e[0]; if (Math.abs(w) < 1e-9) continue; const t = (p[0] * e[1] - p[1] * e[0]) / w, s = (p[0] * d[1] - p[1] * d[0]) / w; if (t > 0 && s >= 0 && s <= 1 && t < best) best = t; } return best; });
  const tone = (x, z) => mix3(C.floorDeep, C.floor, 0.55 + 0.6 * fbm(n1, x * 0.35, 2.2, z * 0.35, 3)), c0 = v([0, 0, 0], [0, 1, 0], tone(0, 0), 1, 0); for (let j = 1; j <= K; j++) G.push(Array.from({ length: m }, (_, i) => { const r = far[i] * 0.72 ** (K - j), a = i / m * TAU, x = r * Math.cos(a), z = r * Math.sin(a); return v([x, 0, z], [0, 1, 0], tone(x, z), 1, 0); }));
  for (let i = 0; i < m; i++) { idx.push(c0, G[0][(i + 1) % m], G[0][i]); for (let j = 0; j + 1 < K; j++) idx.push(G[j][i], G[j][(i + 1) % m], G[j + 1][(i + 1) % m], G[j][i], G[j + 1][(i + 1) % m], G[j + 1][i]); }
  face(pos, nrm, idx);
  const M = F.mesh(pos, idx, { nrm }); F.paint(M, (p, N, i) => ({ col: col.slice(3 * i, 3 * i + 3), rough: part[i] === 0 ? 0.66 : 0.5, wet: part[i] === 0 ? 0.18 : 0.45, part: part[i], grain: part[i] === 0 ? 7 : 5, strength: [0.25, 0, 0.6, 0][part[i]], ao: ao[i] })); return M;
}
// (every face the way its normals look)
function face(pos, nrm, idx) { for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => pos.slice(3 * idx[f + k], 3 * idx[f + k] + 3)), g = cross(sub(b, a), sub(c, a)), N = [0, 1, 2].map(k => nrm[3 * idx[f] + k] + nrm[3 * idx[f + 1] + k] + nrm[3 * idx[f + 2] + k]); if (dot(g, N) < 0) { const t = idx[f + 1]; idx[f + 1] = idx[f + 2]; idx[f + 2] = t; } } }

// ---- what stands in the room. Parts: 0 a sheet (its dots of ribosomes by uv: along and up, over UVK), 1 smooth, 2 the Golgi, 3 a rod, 4 sugar, 5 fat, 6 a sheet's cut ----
export const UVK = 24;
const ERC = { in: lin('#9d8fdc'), out: lin('#86a2dc'), low: lin('#5a58a6'), rim: lin('#c3c0ee'), cut: lin('#c0b6e2'), core: lin('#8d7fc4'), tube: lin('#9cc3b8'), gold: lin('#d6788f'), goldRim: lin('#f0b3b6'), mt: lin('#a3946f'), bead: lin('#4a3560') };
const clean = m => { m.uv = new Float32Array(2 * m.pos.length / 3); delete m.face; delete m.tan; m.cut = new Float32Array(2 * m.pos.length / 3); return m; };

// a sheet: two faces a thickness apart, a rolled bead round its free edge and round its windows; where it is as high as the plane it is cut
// there, level, and shows its two skins with the room between them
function rough(F, s, fine) {
  const { long } = s, step = fine < 1 ? 0.42 : 0.29, nv = 4, H = P.ER.half, foot = P.ER.foot, lip = fine < 1 ? 2 : 4, pos = [], nrm = [], col = [], uv = [], part = [], idx = [], corner = 0.55;
  const ends = fine < 1 ? [0, 0.03, 0.16, 0.42] : [0, 0.006, 0.025, 0.06, 0.11, 0.18, 0.27, 0.40], mid = long - 2 * corner, turn = Array.from({ length: 401 }, (_, i) => { const d = corner + i / 400 * mid, e = 0.08, [a, b, c] = [d - e, d, d + e].map(q => P.sheetAt(s, q, 1).p), u = norm(sub(b, a)), w = norm(sub(c, b)); return clamp(Math.acos(clamp(dot(u, w), -1, 1)) / e - 0.35, 0, 6); }),
    walk = turn.reduce((l, k, i) => { l.push(l[i] + (1 + (fine < 1 ? 0.35 : 0.75) * k) * mid / 401); return l; }, [0]), nm = Math.round(walk[401] / step), where = w => { let i = 0; while (i < 400 && walk[i + 1] < w) i++; return corner + clamp((i + (w - walk[i]) / (walk[i + 1] - walk[i])) / 401) * mid; }, D = [...ends, ...Array.from({ length: nm + 1 }, (_, i) => where(i / nm * walk[401])), ...ends.slice().reverse().map(d => long - d)];
  // the middle surface, and its two directions
  const topAt = d => { const t = Math.min(P.sheetAt(s, d, 1).top, P.PLANE - 0.004), e = clamp(Math.min(d, long - d) / corner); return foot + (t - foot) * (1 - (1 - e) ** 2.6) ** (1 / 2.6); }, at = (d, y) => P.sheetAt(s, d, y).p;
  const across = (d, y) => { const e = 0.04, a = at(Math.max(0, d - e), y), b = at(Math.min(long, d + e), y), T = norm(sub(b, a)), Y = norm(sub(at(d, y + e), at(d, y - e))); let N = norm(cross(Y, T)); return { T, Y, N }; };
  const tint = (p, d, k) => { const h = smooth(P.FLOOR - 0.1, 1.9, p[1]), c = 0.5 + 0.5 * fbm(n1, p[0] * 1.6, p[1] * 1.6, p[2] * 1.6 + s.tone * 5, 3); let q = mix3(mix3(ERC.in, ERC.out, clamp(s.tone + 0.35 * (c - 0.5))), ERC.low, 0.42 * (1 - h)); return mul(mix3(q, ERC.rim, k), 0.88 + 0.24 * c); };
  const put = (p, N, d, y, k, kind = 0) => { let cut = false; if (p[1] > P.PLANE - 0.0005) { p = [p[0], P.PLANE, p[2]]; cut = true; } pos.push(...p); nrm.push(...(cut ? [0, 1, 0] : N)); col.push(cut ? (kind === 9 ? ERC.core : ERC.cut) : tint(p, d, k)); uv.push(clamp(d / UVK), clamp(y / UVK)); part.push(cut ? 6 : 0); return part.length - 1; };
  const quad = (a, b, c, e) => idx.push(a, b, c, a, c, e);
  const Y = D.map(d => topAt(d)), F2 = [1, -1].map(sg => D.map((d, i) => Array.from({ length: nv + 1 }, (_, j) => { const y = mix(foot, Y[i], j / nv), p = at(d, y), N = across(d, y).N; return put(mad(p, N, sg * H), mul(N, sg), d, y, j === nv ? 0.25 : 0); })));
  // the windows: three columns by two rows taken out, the hole a round one
  const gone = new Set(), base = ends.length, rings = [];
  for (const h of fine < 1 ? [] : s.holes) {
    const c = clamp(D.findIndex(d => d > corner + h.at * mid) - 1, base + 1, base + nm - 4), i0 = c, i1 = c + 3, j0 = 1, j1 = 3; for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) gone.add(i * 10 + j);
    const loop = []; for (let i = i0; i < i1; i++) loop.push([i, j0]); for (let j = j0; j < j1; j++) loop.push([i1, j]); for (let i = i1; i > i0; i--) loop.push([i, j1]); for (let j = j1; j > j0; j--) loop.push([i0, j]);
    const dc = (D[i0] + D[i1]) / 2, yc = mix(foot, Y[i0 + 1], h.y + 0.02), n = loop.length, ang = loop.map(([i, j]) => Math.atan2(mix(foot, Y[i], j / nv) - yc, D[i] - dc));
    const R = ang.map((a, q) => { const wob = h.r * (1 + 0.10 * Math.sin(2 * a + 7 * h.at) + 0.05 * Math.sin(3 * a)), d = dc + wob * Math.cos(a), y = yc + wob * 1.02 * Math.sin(a), p = at(d, y), { T, Y: U, N } = across(d, y), e = norm(add(mul(T, -Math.cos(a)), mul(U, -Math.sin(a)))); return Array.from({ length: lip + 1 }, (_, k) => { const f = Math.PI * k / lip, b = H * (1 + 0.45 * Math.sin(f)); return put(mad(mad(p, N, b * Math.cos(f)), e, b * Math.sin(f)), norm(add(mul(N, Math.cos(f)), mul(e, Math.sin(f)))), d, y, 0.55 * Math.sin(f)); }); });
    for (let q = 0; q < n; q++) { const w = (q + 1) % n, [i, j] = loop[q], [k, l] = loop[w]; quad(F2[0][i][j], F2[0][k][l], R[w][0], R[q][0]); quad(F2[1][i][j], F2[1][k][l], R[w][lip], R[q][lip]); for (let f = 0; f < lip; f++) quad(R[q][f], R[w][f], R[w][f + 1], R[q][f + 1]); }
    rings.push(R);
  }
  for (const G of F2) for (let i = 0; i + 1 < D.length; i++) for (let j = 0; j < nv; j++) if (!gone.has(i * 10 + j)) quad(G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]);
  // the bead along the free edge
  const E = D.map((d, i) => { const y = Y[i], p = at(d, y), { T, Y: U, N } = across(d, y), k = clamp(i, 1, D.length - 2), a = D[k - 1], b = D[k + 1], sl = [b - a, topAt(b) - topAt(a)], l = Math.hypot(...sl) || 1; let e = norm(add(mul(U, sl[0] / l), mul(T, -sl[1] / l))); if (i === 0) e = mul(T, -1); if (i === D.length - 1) e = T; return Array.from({ length: lip + 1 }, (_, q) => { const f = Math.PI * q / lip, r = H * (1 + 0.55 * Math.sin(f)); return put(mad(mad(p, N, r * Math.cos(f)), e, r * Math.sin(f)), norm(add(mul(N, Math.cos(f)), mul(e, Math.sin(f)))), d, y, 0.2 + 0.6 * Math.sin(f), q * 2 === lip ? 9 : 0); }); });
  for (let i = 0; i + 1 < D.length; i++) for (let q = 0; q < lip; q++) quad(E[i][q], E[i + 1][q], E[i + 1][q + 1], E[i][q + 1]);
  // (what has no size is left out)
  const T = []; for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => pos.slice(3 * idx[f + k], 3 * idx[f + k] + 3)); if (Math.hypot(...cross(sub(b, a), sub(c, a))) > 1e-7) T.push(idx[f], idx[f + 1], idx[f + 2]); }
  face(pos, nrm, T); const m = F.mesh(pos, T, { nrm }); F.paint(m, (p, N, i) => ({ col: col[i], rough: 0.44, wet: 0.5, part: part[i], grain: 6, strength: part[i] ? 0 : 0.5 })); clean(m); for (let i = 0; i < uv.length; i++) m.uv[i] = uv[i]; m.thick.fill(0.09); return m;
}
const rampAt = (k, th, y) => { const r = P.erR(k, th) - P.ER.lean * (y - P.FLOOR), a = th * D2R; return [P.NUC[0] + r * Math.cos(a), y, P.NUC[2] - r * Math.sin(a)]; };
const ball = (F, c, r, rows, sides, up = [0, 1, 0], to = 1, wob = 0) => { const e1 = norm(cross(up, [0.31, 0.2, 0.93])), e2 = cross(up, e1), m = F.loft({ rows, sides, at: (t, a) => { const b = Math.PI * to * t, q = r * (1 + wob * Math.sin(3 * a + c[0] * 9) * Math.sin(b)); return add(c, add(mul(up, q * Math.cos(b)), add(mul(e1, q * Math.sin(b) * Math.cos(a)), mul(e2, q * Math.sin(b) * Math.sin(a))))); } }); m.thick.fill(r); return clean(m); };
const pipe = (F, path, r, sides, rows, c, o = {}) => { const m = F.sweep(path, { sides, rows, ends: 1, section: o.section || (u => r * (1 + 0.09 * n1(path[0][0] * 5 + u * 3, 1, path[0][2] * 3))) }); F.paint(m, p => ({ col: mul(typeof c === 'function' ? c(p) : c, 0.9 + 0.2 * (0.5 + 0.5 * n1(p[0] * 3, p[1] * 3, p[2] * 3))), rough: 0.42, wet: 0.5, part: 1, grain: 6, strength: 0.25, ...o.paint })); return clean(m); };

export function er(F, fine = 1) {
  const parts = P.SHEETS.map(s => rough(F, s, fine)), lo = fine < 1;
  // two ramps from one sheet up to the next, and two necks from the first into the skin of the nucleus
  for (const [k, a, b, y0, y1] of [[2, 44, 61, 0.75, 1.72], [0, 92, 76, 0.70, 1.34]]) { const m = F.sheet((u, v) => { const th = mix(a, b, u), y = mix(y0, y1, u) + 0.05 * Math.sin(Math.PI * v), p = rampAt(k, th, y), q = rampAt(k + 1, th, y); return mix3(p, q, v); }, { nu: lo ? 3 : 7, nv: 2, thick: 0.085, rimRows: 2 }); F.paint(m, p => ({ col: mix3(ERC.in, ERC.rim, 0.25), rough: 0.44, wet: 0.5, part: 0, grain: 6, strength: 0.5 })); const w = clean(m); for (let i = 0; i < w.pos.length / 3; i++) { w.uv[2 * i] = clamp((w.pos[3 * i] + 14) / UVK); w.uv[2 * i + 1] = clamp((w.pos[3 * i + 2] + 14) / UVK); } parts.push(w); }
  for (const [th, y] of [[46, 1.02], [84, 0.98]]) { const a = rampAt(0, th, y), d = norm([P.NUC[0] - a[0], 0, P.NUC[2] - a[2]]), long = Math.hypot(P.NUC[0] - a[0], P.NUC[2] - a[2]) - 0.9, path = [0, 0.3, 0.6, 1].map((f, i) => add(mad(a, d, long * f - 0.02), [0, [0, 0.05, 0.02, -0.05][i], 0])), meet = (long - 1.3) / long; parts.push(pipe(F, path, 0.1, lo ? 6 : 9, lo ? 5 : 9, p => mix3(ERC.in, lin('#a58fc8'), smooth(0.2, 1.2, dist(p, a))), { section: u => 0.105 + 0.20 * bell(u / 0.10) + 0.15 * smooth(meet - 0.30, 1, u) })); }
  // the smooth ER: a net of bent tubes, three to a joint, tied to the sheets' near ends
  const R = rng(7), N = P.NET, nodes = N.nodes, tubes = [], deg = nodes.map(() => 0);
  for (const [i, j] of N.links) { const a = nodes[i], b = nodes[j], d = norm(sub(b, a)), side = norm([-d[2], 0.8 * (R() - 0.5), d[0]]), k = (R() - 0.5) * 0.42; tubes.push([a, mad(mad(a, sub(b, a), 0.33), side, k), mad(mad(a, sub(b, a), 0.67), side, k * 0.8), b]); deg[i]++; deg[j]++; }
  for (const [e, i] of N.ties) { const b = nodes[i], m = mul(add(e, b), 0.5); tubes.push([e, add(m, [0.10, 0.16, -0.12]), b]); deg[i]++; }
  for (const t of tubes) parts.push(pipe(F, t, 0.072, lo ? 4 : 6, lo ? 2 : 4, ERC.tube));
  nodes.forEach((q, i) => { if (deg[i]) { const m = ball(F, q, deg[i] > 1 ? 0.112 : 0.085, lo ? 3 : 4, lo ? 5 : 7); F.paint(m, () => ({ col: ERC.tube, rough: 0.42, wet: 0.5, part: 1, grain: 6, strength: 0.25 })); parts.push(m); } });
  // the Golgi stack: five dishes, their hollow side to the seat, swollen wavy rims, the widest at the back; round bubbles bud off its rims
  const G = P.GOLGI, up = G.axis, e1 = norm(cross(up, [0, 1, 0])), e2 = cross(e1, up), dish = [];
  for (let i = 0; i < 5; i++) {
    const s = [1.10, 1.08, 1.0, 0.88, 0.70][i], A = 1.30 * s, B = 0.86 * s, h0 = (i - 2) * 0.205, off = [0.04, -0.06, 0.05, -0.02, 0.10][i], prof = [[0, -0.028], [0.5, -0.028], [0.80, -0.032], [0.93, -0.072], [1.0, -0.040], [1.0, 0.040], [0.93, 0.072], [0.80, 0.032], [0.5, 0.028], [0, 0.028]];
    const at = (r, h, a) => { const w = 1 + (0.10 * n1(Math.cos(a) * 1.7, Math.sin(a) * 1.7, i * 3.1) + 0.06 * Math.sin(3 * a + 2 * i)) * r, x = A * r * w * Math.cos(a) + off, y = B * r * w * Math.sin(a) + 0.03 * i; return add(G.at, add(mul(up, h0 + h + 0.30 * (r * w) ** 2 * s), add(mul(e1, x), mul(e2, y)))); }; dish.push(at);
    const m = F.loft({ rows: prof.length - 1, sides: lo ? 12 : 21, at: (t, a) => { const [r, h] = prof[Math.round(t * (prof.length - 1))]; return at(r, h, a); } });
    F.paint(m, p => { const q = sub(p, G.at), r = Math.hypot(dot(q, e1) / A, dot(q, e2) / B); return { col: mul(mix3(ERC.gold, ERC.goldRim, smooth(0.66, 1, r)), 0.86 + 0.05 * i), rough: 0.44, wet: 0.5, part: 2, grain: 6, strength: 0.35 }; }); m.thick.fill(0.09); parts.push(clean(m));
  }
  for (let i = 0; i < (lo ? 9 : 16); i++) { const k = i % 5, a = 0.9 * Math.floor(i / 5) * 2.4 + k * 1.31 + R() * 0.5, r = 0.062 + 0.035 * R(), c = add(dish[k](1.10 + 0.16 * R(), 0.02 + 0.08 * R(), a), mul(up, 0.03)), m = ball(F, c, r, lo ? 3 : 4, lo ? 5 : 7); F.paint(m, () => ({ col: mix3(ERC.gold, ERC.goldRim, 0.75), rough: 0.40, wet: 0.55, part: 2, grain: 6, strength: 0 })); parts.push(m); }
  // microtubules: stiff rods along the open ways
  for (const w of P.RODS) { const k = lo ? 6 : 9; parts.push(pipe(F, w.filter((q, i) => i % 6 === 0 || i === w.length - 1), 0.036, lo ? 4 : 5, Array.from({ length: k }, (_, j) => (j / k) ** 1.5).concat(1), ERC.mt, { section: () => 0.036, paint: { rough: 0.55, wet: 0.3, part: 3, strength: 0 } })); }
  const M = F.merge(parts), dome = F.loft({ rows: 18, sides: 32, at: (t, a) => [P.NUC[0] + P.NR * Math.sin(Math.PI * t) * Math.cos(a), P.NUC[1] - P.NR * Math.cos(Math.PI * t), P.NUC[2] + P.NR * Math.sin(Math.PI * t) * Math.sin(a)] });
  F.light(M, { bvh: F.bvh([M, dome]), reach: 0.62, rays: 72, thick: 0, bounce: 0.3 }); for (let i = 0; i < M.ao.length; i++) M.ao[i] = M.kind[4 * i] === 6 ? 1 : 0.24 + 0.76 * M.ao[i];
  if (!lo) { const B = beads(F, M); return F.merge([M, B]); } return M;
}
// round beads for the ribosomes on the sheets' rims and faces nearest the focus, sunk by a third (the rest are dots in the paint)
function beads(F, M) {
  const R = rng(5), T = [], w = []; let sum = 0; for (let f = 0; f < M.idx.length; f += 3) { const v = [0, 1, 2].map(k => M.idx[f + k]); if (M.kind[4 * v[0]] !== 0) continue; const p = v.map(i => [M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]]), c = mul(add(add(p[0], p[1]), p[2]), 1 / 3), d = Math.hypot(c[0], c[2]); if (d > 3.0 || c[1] < 1.0) continue; const a = Math.hypot(...cross(sub(p[1], p[0]), sub(p[2], p[0]))) / 2 * smooth(3.0, 1.4, d) * smooth(1.0, 1.6, c[1]); if (a <= 0) continue; sum += a; T.push([v, p]); w.push(sum); }
  const list = [], out = []; for (let i = 0; i < 4000 && list.length < 100; i++) { const q = R() * sum, k = w.findIndex(x => x >= q), [v, p] = T[k], a = Math.sqrt(R()), b = R(), W = [1 - a, a * (1 - b), a * b], c = [0, 1, 2].map(e => W[0] * p[0][e] + W[1] * p[1][e] + W[2] * p[2][e]), N = norm([0, 1, 2].map(e => W[0] * M.nrm[3 * v[0] + e] + W[1] * M.nrm[3 * v[1] + e] + W[2] * M.nrm[3 * v[2] + e])); if (list.some(e => dist(e, c) < 0.075)) continue; list.push(c); const m = ball(F, mad(c, N, 0.010), 0.030, 2, 5, N, 0.62); F.paint(m, () => ({ col: ERC.bead, rough: 0.5, wet: 0.5, part: 1, grain: 6, strength: 0, ao: 0.9 })); out.push(m); }
  return F.merge(out);
}
// ---- stored sugar (fine rosettes on low soft mounds) and fat drops ----
export function store(F, fine = 1) {
  const parts = [], R = rng(17), cream = lin('#dccca2'), deep = lin('#a58d64'), lo = fine < 1;
  for (const s of P.SUGAR) {
    const h = (x, z) => { const d = Math.hypot(x, z / 0.80) / s.r; return 0.62 * Math.max(0, 1 - d * d) ** 0.7 * (1 + 0.35 * n1(x * 1.1 + s.r, 0.4, z * 1.1)) - 0.05; }, bump = (x, z) => 0.045 * n1(x * 5.2, 3.1, z * 5.2) + 0.03 * n1(x * 9.1, 1.1, z * 9.1), top = (x, z) => s.at[1] + h(x, z) + (lo ? 0 : bump(x, z));
    const m = F.loft({ rows: lo ? 5 : 9, sides: lo ? 14 : 28, at: (t, a) => { const d = t * 1.04 * s.r * (1 + 0.10 * Math.sin(3 * a + s.r * 5) * t), x = d * Math.cos(a), z = 0.80 * d * Math.sin(a); return [s.at[0] + x, top(x, z), s.at[2] + z]; } }); clean(m); F.paint(m, (p, N) => ({ col: mix3(deep, cream, 0.25 + 0.5 * smooth(0, 0.6, p[1] - s.at[1]) + 0.35 * n1(p[0] * 5.2, 3.1, p[2] * 5.2)), rough: 0.6, wet: 0.3, part: 4, grain: 7, strength: 1 })); m.thick.fill(0.4); for (let i = 0; i < m.uv.length / 2; i++) { m.uv[2 * i] = clamp((m.pos[3 * i] + 14) / UVK); m.uv[2 * i + 1] = clamp((m.pos[3 * i + 2] + 14) / UVK); } parts.push(m);
    const L = []; for (let i = 0; i < 6000 && L.length < (lo ? 30 : 46) * (s.r / 1.6) ** 2; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.97, r = 0.060 + 0.045 * R(), x = d * s.r * Math.cos(a), z = 0.80 * d * s.r * Math.sin(a), q = [s.at[0] + x, top(x, z) + r * 0.25, s.at[2] + z]; if (L.some(e => dist(e.q, q) < (e.r + r) * 0.9)) continue; L.push({ q, r }); }
    for (const e of L) { const b = ball(F, e.q, e.r, 2, lo ? 4 : 6, norm([(e.q[0] - s.at[0]) * 0.3, 1, (e.q[2] - s.at[2]) * 0.3]), 0.62, 0.10), k = 0.82 + 0.18 * R(); F.paint(b, (p, N) => ({ col: mul(mix3(deep, cream, smooth(-0.3, 0.8, N[1])), k * 1.08), rough: 0.55, wet: 0.35, part: 4, grain: 7, strength: 0.7 })); parts.push(b); }
  }
  P.FAT.forEach((f, i) => { const big = f.r > 0.9 || i === 1, m = ball(F, f.at, f.r, lo ? 7 : big ? 12 : 9, lo ? 12 : big ? 22 : 16); F.paint(m, () => ({ col: lin('#eeb33c'), rough: 0.16, wet: 1, part: 5, grain: 5, strength: 0 })); m.thick.fill(0.5); parts.push(m); });
  const M = F.merge(parts); F.light(M, { reach: 0.5, rays: 64, ground: P.FLOOR - 0.02 }); for (let i = 0; i < M.ao.length; i++) M.ao[i] = 0.2 + 0.8 * M.ao[i]; return M;
}

// ---- the tile of ribosomes: round dots in short curved rows of five to nine, lit from above. r: how much of a dot, g: its light;
// b the stored sugar: fine rosettes packed close, each a little dome. It repeats ----
export function ribosomes(size, wide = 1.05) {
  const R = rng(23), D = [], per = (a, b) => { const d = Math.abs(a - b); return Math.min(d, wide - d); };
  for (let i = 0; i < 700 && D.length < 88; i++) { const n = 5 + Math.floor(R() * 5), a0 = R() * TAU, k = (R() < 0.5 ? -1 : 1) * (5 + 7 * R()), st = 0.076; let x = R() * wide, y = R() * wide, a = a0; const row = []; for (let j = 0; j < n; j++) { row.push([((x % wide) + wide) % wide, ((y % wide) + wide) % wide, 0.026 + 0.005 * R()]); x += st * Math.cos(a); y += st * Math.sin(a); a += k * st; } if (row.some(p => D.some(q => Math.hypot(per(p[0], q[0]), per(p[1], q[1])) < 0.066))) continue; D.push(...row); }
  const S = [[0, 0, 0.07, 1]]; for (let i = 0; i < 9000 && S.length < 74; i++) { const q = [R() * wide, R() * wide, 0.055 + 0.028 * R(), 0.75 + 0.25 * R()]; if (!S.some(e => Math.hypot(per(q[0], e[0]), per(q[1], e[1])) < (q[2] + e[2]) * 0.86)) S.push(q); }
  const out = new Float32Array(3 * size * size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const x = (i + 0.5) / size * wide, y = (j + 0.5) / size * wide; let c = 0, g = 0.5; for (const [a, b, r] of D) { const d = Math.hypot(per(x, a), per(y, b)); if (d < r * 1.3) { const w = smooth(r * 1.1, r * 0.8, d); if (w > c) { c = w; let dy = y - b; if (dy > wide / 2) dy -= wide; if (dy < -wide / 2) dy += wide; g = clamp(0.45 + 0.55 * dy / r + 0.25 * (1 - d / r)); } } } const o = 3 * (j * size + i); out[o] = 0.92 * c; out[o + 1] = (0.45 + 1.3 * g) / 1.75; let h = 0; for (const [a, b, r, k] of S) { const d = Math.hypot(per(x, a), per(y, b)) / r; if (d < 1.1) h = Math.max(h, k * Math.sqrt(Math.max(0, 1.21 - d * d)) / 1.1); } out[o + 2] = 0.42 + 0.58 * h; }
  return out;
}

// ---- the pictures of the floor: what lies on it and near over it shades it; under it, dim, more of the same crowd ----
const ground = (x, z) => mix3(C.floorDeep, C.floor, clamp(0.5 + 0.75 * fbm(n1, x * 0.42, 0.3, z * 0.42, 4)));
export function floorPicture(size) {
  const y0 = P.FLOOR, G = new Float32Array(size * size).fill(1), out = new Float32Array(3 * size * size), sx = size / (BOX[2] - BOX[0]), sz = size / (BOX[3] - BOX[1]), X = i => BOX[0] + (i + 0.5) / sx, Zz = j => BOX[1] + (j + 0.5) / sz;
  const each = (x, z, r, f) => { for (let j = Math.max(0, Math.floor((z - r - BOX[1]) * sz)); j < Math.min(size, (z + r - BOX[1]) * sz); j++) for (let i = Math.max(0, Math.floor((x - r - BOX[0]) * sx)); i < Math.min(size, (x + r - BOX[0]) * sx); i++) f(j * size + i, X(i), Zz(j)); };
  const near = (A, x, z) => { let d = 9, h = 0; for (let i = 0; i + 1 < A.length; i++) { const a = A[i], b = A[i + 1], e = [b[0] - a[0], b[2] - a[2]], t = clamp(((x - a[0]) * e[0] + (z - a[2]) * e[1]) / (e[0] * e[0] + e[1] * e[1] + 1e-9)), q = Math.hypot(x - a[0] - e[0] * t, z - a[2] - e[1] * t); if (q < d) { d = q; h = mix(a[1], b[1], t); } } return [d, h]; };
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const c = ground(X(i), Zz(j)); for (let k = 0; k < 3; k++) out[3 * (j * size + i) + k] = c[k]; }
  // (the deeper crowd: soft low shapes, each with its paler back)
  const R = rng(61), deep = []; for (let i = 0; i < 9000 && deep.length < 330; i++) { const x = mix(BOX[0], BOX[2], R()), z = mix(BOX[1], BOX[3], R()), a = Math.atan2(z - P.NUC[2], x - P.NUC[0]) + Math.PI / 2 + (R() - 0.5) * 1.8, h = 0.35 + 0.65 * R(), r = 0.30 + 0.12 * R(), k = 0.5 + 0.5 * R(); if (P.wallAt(x, z) < 0.6 || deep.some(q => Math.hypot(q.x - x, q.z - z) < 0.62 * (q.h + h) * 0.75 + 0.25)) continue; deep.push({ x, z, h, r, k, A: [[x - h * Math.cos(a), 0, z - h * Math.sin(a)], [x + h * Math.cos(a), 0, z + h * Math.sin(a)]] }); }
  const sea = mul(lin('#4f8f88'), 0.55); for (const q of deep) each(q.x, q.z, q.h + q.r + 0.4, (o, x, z) => { const d = near(q.A, x, z)[0], e = smooth(q.r + 0.14, q.r - 0.10, d), b = 0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - (d / (q.r + 0.05)) ** 2)), s = 1 - 0.35 * smooth(q.r + 0.42, q.r, d); for (let k = 0; k < 3; k++) out[3 * o + k] = mix(out[3 * o + k] * s, sea[k] * b, e * 0.62 * q.k); });
  for (const l of P.loaves()) if (l.p[1] < 9) each(l.p[0], l.p[2], l.L / 2 + 1.2, (o, x, z) => { const [d, h] = near(l.A, x, z), up = Math.max(0, h - l.r - y0), w = 0.15 + 0.50 * up; G[o] *= 1 - (0.78 / (1 + 0.9 * up)) * Math.exp(-((Math.max(0, d - l.r * 0.80) / w) ** 2)); });
  for (const s of P.SHEETS) for (let d = 0; d < s.long; d += 0.10) { const p = P.sheetAt(s, d, y0).p; each(p[0], p[2], 0.5, (o, x, z) => { G[o] = Math.min(G[o], G[o] * (1 - 0.07 * Math.exp(-((Math.hypot(x - p[0], z - p[2]) / 0.22) ** 2)))); }); }
  for (const s of P.SUGAR) each(s.at[0], s.at[2], s.r + 0.9, (o, x, z) => { G[o] *= 1 - 0.6 * Math.exp(-((Math.max(0, Math.hypot(x - s.at[0], (z - s.at[2]) / 0.8) - s.r * 0.98) / 0.28) ** 2)); });
  for (const f of P.FAT) each(f.at[0], f.at[2], f.r + 1, (o, x, z) => { G[o] *= 1 - 0.75 * Math.exp(-((Math.max(0, Math.hypot(x - f.at[0], z - f.at[2]) - f.r * 0.7) / 0.35) ** 2)); });
  each(P.GOLGI.at[0], P.GOLGI.at[2], 2.6, (o, x, z) => { G[o] *= 1 - 0.55 * Math.exp(-((Math.hypot(x - P.GOLGI.at[0], z - P.GOLGI.at[2]) / 1.05) ** 2)); });
  for (const [a, b] of P.NET.links) { const A = [P.NET.nodes[a], P.NET.nodes[b]]; each((A[0][0] + A[1][0]) / 2, (A[0][2] + A[1][2]) / 2, 1.2, (o, x, z) => { G[o] *= 1 - 0.28 * Math.exp(-((near(A, x, z)[0] / 0.17) ** 2)); }); }
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const o = j * size + i, g = 0.14 + 0.86 * G[o] * (1 - 0.6 * Math.exp(-((Math.max(0, P.wallAt(X(i), Zz(j)) - 0.4) / 0.45) ** 2))); for (let k = 0; k < 3; k++) out[3 * o + k] *= mix(g, 1, 0.12 * k * (1 - g)); }
  return out;
}
// ---- the lid: the room itself seen from straight above through the plane, what lies deeper dimmer: drawn from the same models at the same places ----
export function lidPicture(F, size) {
  const A = above(size, size, BOX), lv = VARIANTS.map((_, v) => open(F, v, LEVELS[1])), shape = [0, 1, 2].map(() => bean(F, 9, 10)), dim = c => mul(c, 1);
  A.mesh(er(F, 0.5)); A.mesh(store(F, 0.5));
  const dome = F.loft({ rows: 24, sides: 48, at: (t, a) => [P.NUC[0] + P.NR * Math.sin(Math.PI * t) * Math.cos(a), P.NUC[1] - P.NR * Math.cos(Math.PI * t), P.NUC[2] + P.NR * Math.sin(Math.PI * t) * Math.sin(a)] }); F.paint(dome, () => ({ col: lin('#a898c0') })); A.mesh(dome);
  for (const l of P.loaves()) {
    const at = q => add(l.p, mul(quatRot(l.q, q), l.s)), hue = l.open ? l.b[2] / 255 : (l.b[1] / 255 * 7.3 + l.b[2] / 255 * 3.1) % 1, T = P.hueOf(hue);
    if (l.open) A.mesh(lv[l.o.v], p => at(P.openPoint(l.o, p)), (i, c) => (lv[l.o.v].kind[4 * i] === 0 ? c.map((v, k) => v * T[k]) : c));
    else { const m = shape[l.o.kind], K = KINDS[1], o = l.o; A.mesh(m, p => { const x0 = p[0] / K.H, x = x0 * o.H, f = (1 + o.c * x) * x * x, r = o.R / K.R * (1 + o.taper * x0); return at([x, p[1] * r + o.D[0] * f, p[2] * r + o.D[1] * f]); }, (i, c) => c.map((v, k) => v * T[k])); }
  }
  const out = new Float32Array(3 * size * size), dx = (BOX[2] - BOX[0]) / size, dz = (BOX[3] - BOX[1]) / size;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const o = j * size + i, c = ground(BOX[0] + (i + 0.5) * dx, BOX[1] + (j + 0.5) * dz), y = A.Y[o], k = y < P.FLOOR ? 0 : 0.96 * Math.exp(-Math.max(0, P.PLANE - 0.06 - y) / 0.75); for (let q = 0; q < 3; q++) out[3 * o + q] = mix(c[q] * 1.05, dim([A.C[3 * o], A.C[3 * o + 1], A.C[3 * o + 2]])[q], k); }
  return out;
}
