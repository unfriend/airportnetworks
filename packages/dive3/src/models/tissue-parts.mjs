// The larger things between the lobules, for tissue.mjs: the beds of the wide veins with the floor under the ground, and the
// island with three to five vessels at a corner. Units: a tenth of a millimetre; depth downwards from the cut face.
import { field as fieldOf, GROUPS, lobe } from './tissue-plan.mjs';
import { delaunay, field } from './tissue-net.mjs';
const { hypot, min, max, cos, sin, PI, atan2, abs, sqrt, floor: fl, round } = Math, UM = 0.01;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

// how far outside the lobules' outlines a place lies (um; minus: inside one), up to 400
function outside() {
  const { lob } = fieldOf(), B = 1200, G = new Map(), id = (x, z) => fl(x / B) * 4096 + fl(z / B); for (const L of lob) { const seen = new Set(); for (const p of [L.m, ...L.out]) for (const a of [-400, 0, 400]) for (const b of [-400, 0, 400]) seen.add(id(p[0] + a, p[1] + b)); for (const k of seen) { const l = G.get(k); if (l) l.push(L); else G.set(k, [L]); } }
  return (x, z) => { let best = 400; for (const L of G.get(id(x, z)) || []) { let d = 1e9, s = 1; const O = L.out, n = O.length; for (let i = 0, j = n - 1; i < n; j = i++) { const a = O[i], b = O[j], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez || 1)); d = min(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2); const c = z >= a[1], e = z < b[1], f = ex * wz > ez * wx; if ((c && e && f) || (!c && !e && !f)) s = -s; } best = min(best, s * sqrt(d)); } return best; };
}
// the wide veins cut along: a bed that starts under the ground's edge, its rounded lip, its wall, the blood in the bottom, small
// mouths in its sides; and a floor under it all
export function floor(F, reach) {
  const { veins } = fieldOf(), nn = F.noise3(17), C = { floor: F.lin('#6e3838'), patch: F.lin('#7e4a4b'), lip: F.lin('#9a6a62'), wall: F.lin('#7a3a3c'), deep: F.lin('#6a141f'), mid: F.lin('#520d18'), mouth: F.lin('#22070d') }, list = [];
  { const R = [0.02, 0.06, 0.16, 0.4, 0.7, 1], n = 24, pos = [0, 3.3, 0], idx = []; R.forEach((r, j) => { for (let i = 0; i < n; i++) pos.push(reach * r * cos(2 * PI * i / n), 3.3, reach * r * sin(2 * PI * i / n)); for (let i = 0; i < n; i++) { const b = 1 + j * n + i, c = 1 + j * n + (i + 1) % n; if (!j) idx.push(0, c, b); else idx.push(b - n, c, b, b - n, c - n, c); } });
    const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); m.nrm = Float32Array.from(m.pos, (_, i) => (i % 3 === 1 ? 1 : 0)); m.uv = new Float32Array(2 * m.pos.length / 3); F.paint(m, () => ({ col: C.floor, rough: 0.95, wet: 0, part: 0, move: 0, grain: 5, strength: 0 })); m.ao = new Float32Array(m.pos.length / 3).fill(0.6); m.sun = m.ao.slice(); m.thick = m.ao.slice().fill(1); list.push(m); }
  const off = outside();
  for (const V of veins.slice().sort((a, b) => hypot(...a[a.length >> 1].slice(0, 2)) - hypot(...b[b.length >> 1].slice(0, 2)))) {
    const P = V.map(p => p.map(x => x * UM)), len = P.slice(1).reduce((s, p, i) => s + hypot(p[0] - P[i][0], p[1] - P[i][1]), 0), far = hypot(...P[P.length >> 1].slice(0, 2)), n = max(6, round(len / (far > 90 ? 4.6 : far > 50 ? 3 : 2))), mid = [], cap = far > 90 ? 3 : 6;
    for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = min(P.length - 2, fl(u)), f = u - k; mid.push(P[k].map((x, c) => x + (P[k + 1][c] - x) * f)); }
    const H = max(...mid.map(p => p[2])), out = [], dir = i => { const a = mid[max(0, i - 1)], b = mid[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (let i = 0; i <= n; i++) { const d = dir(i); out.push([mid[i], [-d[1], d[0]]]); } for (let k = 1; k < cap; k++) { const d = dir(n), a = PI / 2 - PI * k / cap; out.push([mid[n], [d[0] * cos(a) - d[1] * sin(a), d[1] * cos(a) + d[0] * sin(a)]]); }
    for (let i = n; i >= 0; i--) { const d = dir(i); out.push([mid[i], [d[1], -d[0]]]); } for (let k = 1; k < cap; k++) { const d = dir(0), a = -PI / 2 - PI * k / cap; out.push([mid[0], [d[0] * cos(a) - d[1] * sin(a), d[1] * cos(a) + d[0] * sin(a)]]); }
    // (rows from outside in: how much of the half width, what is added, depth (as a share of D from the third on), colour, ambient; the way its normal leans)
    const D = 1.15 * H, sheet = out.map(([m, u]) => { for (let w = m[2] + 0.75; w < m[2] + 11; w += 0.15) if (off((m[0] + u[0] * w) / UM, (m[1] + u[1] * w) / UM) < -32) return w - m[2]; return 11; }), rows = [[1, sheet, 0.1, 0, C.patch, 0.22, 0], [1, 0.62, 0.12, 0, C.patch, 0.22, -0.12], [1, 0.2, -0.02, 0, C.lip, 1, -0.45], [1, 0.0, -0.05, 0, C.lip, 1, 0.35], [0.97, -0.06, 0.1, 0.1, C.wall, 0.9, 1.6], [0.84, 0, 0, 0.52, C.wall, 0.72, 1.7], [0.58, 0, 0, 0.86, C.deep, 0.6, 0.75], [0, 0, 0, 1, C.mid, 0.55, 0]], J = out.length, pos = [], idx = [], nrm = [], col = [], ao = [], shine = [];
    rows.forEach(([f, e, y, d, c, o, lean], r) => out.forEach(([m, u], j) => { const deep = D * (0.4 + 0.6 * min(1, m[2] / H)), w = m[2] * f + (e.call ? 0 : e.length ? e[j] : e), x = m[0] + u[0] * w, z = m[1] + u[1] * w, q = nn(x * 0.5, z * 0.5, 4), h = r === 5 ? smooth(0.25, 0.4, nn(x * 0.9, z * 0.9, 9)) : 0; pos.push(x, y + d * deep, z); const l = hypot(lean, 1); nrm.push(-u[0] * lean / l, 1 / l, -u[1] * lean / l); col.push(mixc(c.map(v => v * (1 + 0.14 * q)), C.mouth, 0.85 * h)); ao.push(o * (1 - 0.3 * h)); shine.push(r > 5 ? 0.16 : r > 1 ? 0.1 : 0); }));
    for (let r = 0; r + 1 < rows.length; r++) for (let j = 0; j < J; j++) { const a = r * J + j, b = r * J + (j + 1) % J; idx.push(a, a + J, b, b, a + J, b + J); }
    // (seen from above; the slivers along the middle go)
    const up = (a, b, c) => (pos[3 * b] - pos[3 * a]) * (pos[3 * c + 2] - pos[3 * a + 2]) - (pos[3 * b + 2] - pos[3 * a + 2]) * (pos[3 * c] - pos[3 * a]), I = []; for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = idx.slice(t, t + 3), q = up(a, b, c); if (abs(q) > 1e-5) I.push(a, ...(q > 0 ? [c, b] : [b, c])); }
    const g = F.mesh(new Float32Array(pos), Uint32Array.from(I), {}); g.nrm = new Float32Array(nrm); g.uv = Float32Array.from({ length: 2 * ao.length }, (_, i) => 0.5 + 0.5 * pos[3 * (i >> 1) + (i & 1 ? 2 : 0)] / 340); F.paint(g, (p, q, i) => ({ col: col[i], rough: i < 2 * J ? 1 : 0.5, wet: shine[i], part: 0, move: i < 2 * J ? 0.7 : 0, grain: 5, strength: 0 })); g.ao = Float32Array.from(ao); g.sun = Float32Array.from(ao, (a, i) => (i < 2 * J ? 1 : 0.3 + 0.7 * a)); g.thick = Float32Array.from(ao, () => 1); list.push(g);
  }
  // (what the lobules left free beyond that: from where their borders were to where they are now, but for the beds)
  { const { lob, lost } = fieldOf(), pos = [], idx = [], isles = GROUPS(), over = (x, z) => isles.some(g => abs(g.at[0] - x) < 90 && hypot(g.at[0] - x, g.at[1] - z) < 75 * g.s) || veins.some(v => { if (abs(v[v.length >> 1][0] - x) > 5200 || abs(v[v.length >> 1][1] - z) > 5200) return false; for (let k = 0; k + 1 < v.length; k++) { const a = v[k], b = v[k + 1], u = b[0] - a[0], w = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * w) / (u * u + w * w)); if (hypot(x - a[0] - u * t, z - a[1] - w * t) < a[2] + 14) return true; } return false; });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], patch = (a, b, c, d, deep = 0) => {   // (halved where a bed's edge crosses it)
      const n = [a, b, c, d, mid(a, c), mid(a, b), mid(b, c), mid(c, d), mid(d, a)].filter(p => over(...p)).length; if (n === 9) return;
      if (n) { if (deep > 1) return; const e = mid(a, b), f = mid(b, c), g = mid(c, d), h = mid(d, a), m = mid(e, g); patch(a, e, m, h, deep + 1); patch(e, b, f, m, deep + 1); patch(m, f, c, g, deep + 1); patch(h, m, g, d, deep + 1); return; }
      const at = pos.length / 3; for (const p of [a, b, c, d]) pos.push(p[0] * UM, 0.2, p[1] * UM); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); };
    for (const L of lob) if (L.first) for (let k = 0; k < 8; k++) { const n = (k + 1) % 8, a = L.first[k], b = L.first[n], c = L.out[n], d = L.out[k]; if (max(hypot(a[0] - d[0], a[1] - d[1]), hypot(b[0] - c[0], b[1] - c[1])) > 20) patch(a, b, c, d); }
    for (const L of lob) for (const [a, b, c] of L.cut) patch(a, b, mid(b, c), c);
    for (const L of lost) for (let k = 0; k < 8; k += 2) patch(L.first[k], L.first[k + 1], L.first[(k + 2) % 8], L.m);
    for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => 3 * idx[t + k]), s = (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) - (pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]); if (s > 0) { const q = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = q; } }
    const g = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}), n = pos.length / 3; g.nrm = Float32Array.from(pos, (_, i) => (i % 3 === 1 ? 1 : 0)); g.uv = Float32Array.from({ length: 2 * n }, (_, i) => 0.5 + 0.5 * pos[3 * (i >> 1) + (i & 1 ? 2 : 0)] / 340); F.paint(g, () => ({ col: C.patch, rough: 1, wet: 0, part: 0, move: 0.7, grain: 5, strength: 0 })); g.ao = new Float32Array(n).fill(0.22); g.sun = g.ao.slice().fill(1); g.thick = g.ao.slice().fill(1); list.push(g); }   // (ao so low: a flat patch looked at along itself would shine pale all over from the rim light)
  return F.merge(list);
}

// An island at a corner: a patch of pale loose tissue with three arms and three to five vessels, each a true tube that goes
// down. The patch wears the picture lob.port (port below), four pictures in one, which leaves out the hollows; the tubes are one lathe
// each (a third of its size), laid where TUBES says by sets/lobule.js, so that one mesh serves all four. Far off: the patch with a dark floor under it.
// TUBES: a place a kind of vessel, for each of the four sets [x, z, radius of the hollow, wall] in units of the island's size; radius 0: none
export const TUBES = [
  { k: 'vein', in: [[-0.10, 0.02, 0.34, 0.034], [0.05, -0.10, 0.31, 0.032], [-0.06, 0.08, 0.37, 0.036], [0.02, 0.05, 0.29, 0.03]] },
  { k: 'artery', in: [[0.62, -0.05, 0.095, 0.07], [-0.38, 0.52, 0.085, 0.065], [0.66, 0.02, 0.08, 0.06], [0.62, -0.08, 0.1, 0.07]] },
  { k: 'duct', in: [[-0.40, 0.58, 0.075, 0.085], [0.68, 0.05, 0.07, 0.085], [-0.46, -0.60, 0.08, 0.085], [-0.42, 0.57, 0.07, 0.08]] },
  { k: 'artery', in: [[0, 0, 0, 0], [-0.44, -0.52, 0.06, 0.05], [0, 0, 0, 0], [0.28, -0.50, 0.055, 0.045]] },
  { k: 'duct', in: [[0.36, 0.44, 0.04, 0.06], [0, 0, 0, 0], [-0.36, 0.66, 0.05, 0.065], [-0.46, -0.50, 0.045, 0.065]] },
], SPAN = 1.42;
export const oval = (t, a) => 1 + (t[2] > 0.2 ? 0.1 : 0.05) * cos(2 * a + 9 * t[0]);
const REST = 0.045;   // (how deep the patch lies in the middle)
export function group(F, level) {
  const C = { veinLip: F.lin('#a8787c'), vein: F.lin('#5e1c26'), veinIn: F.lin('#3a0c16'), arteryLip: F.lin('#d2a093'), artery: F.lin('#7c2a2a'), arteryIn: F.lin('#4c0a12'), ductLip: F.lin('#a08c56'), duct: F.lin('#5c5228'), ductIn: F.lin('#2e3012') };
  // (the last row runs on under the lobules, so that a low look along the ground finds no gap behind the island)
  const P = [], n = [36, 20, 12][level], rows = [[[0.3, 0], [0.62, 0], [0.86, 0.004], [0.97, 0.014], [1.6, -0.012]], [[0.5, 0], [0.9, 0.01], [1.55, -0.01]], [[0.88, 0.01], [1.4, 0]]][level]; P.push([0, 0, REST]);
  for (const [f, y] of rows) for (let i = 0; i < n; i++) { const a = 2 * PI * i / n, r = lobe(a) * f; P.push([r * cos(a), r * sin(a), REST + y]); }
  const m = field(F, P, delaunay(P)), N = m.from.length; m.uv = new Float32Array(2 * N); for (let i = 0; i < N; i++) { m.uv[2 * i] = clamp(0.5 + m.pos[3 * i] / (2 * SPAN), 0.004, 0.996); m.uv[2 * i + 1] = clamp(0.5 + m.pos[3 * i + 2] / (2 * SPAN), 0.004, 0.996); } delete m.from;
  F.paint(m, () => ({ col: [1, 1, 1], rough: 0.5, wet: 0.14, part: 0, grain: 5, strength: 0 })); m.ao = Float32Array.from({ length: N }, (_, i) => 1 - 0.45 * smooth(0.9, 1.3, hypot(m.pos[3 * i], m.pos[3 * i + 2]) / lobe(atan2(m.pos[3 * i + 2], m.pos[3 * i])))); m.sun = m.ao.slice(); m.thick = m.ao.slice().fill(1); const all = [m];
  // the tubes: [radius, depth] in the hollow's radii, colour, ambient. Their lip lies a little over the patch
  const lathe = (part, k, sides) => { const R = [[1.12, 0.035, 0, 1, -0.1], [1.04, 0.0, 0, 1, 0.25], [0.95, 0.09, 0, 0.95, 1.4], [0.87, 0.5, 1, 0.8, 3], [0.8, 1.15, 1.6, 0.62, 2.4], [0, 1.45, 2, 0.5, 0]].filter((_, i) => !level || (i && i !== 3)), pos = [], nrm = [], idx = [], at = []; const lin = q => { const [a, b, c] = [C[k + 'Lip'], C[k], C[k + 'In']]; return q <= 1 ? mixc(a, b, q) : mixc(b, c, q - 1); };
    R.forEach(([r, y, c, a, s], j) => { for (let i = 0; i < (r ? sides : 1); i++) { const w = 2 * PI * i / sides, l = hypot(s, 1); pos.push(r * cos(w) / 3, y / 3, r * sin(w) / 3); nrm.push(-s * cos(w) / l, 1 / l, -s * sin(w) / l); at.push([c, a]); } if (!j) return; for (let i = 0; i < sides; i++) { const o = (j - 1) * sides, a = o + i, b = o + (i + 1) % sides; if (r) idx.push(a, b, b + sides, a, b + sides, a + sides); else idx.push(a, b, o + sides); } });
    const g = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); g.nrm = new Float32Array(nrm); g.uv = new Float32Array(2 * at.length); F.paint(g, (p, q, i) => ({ col: lin(at[i][0]), rough: 0.42, wet: at[i][0] > 1.8 ? 0.4 : 0.2, part, grain: 5, strength: 0 })); g.ao = Float32Array.from(at, a => a[1]); g.sun = Float32Array.from(at, a => 0.25 + 0.75 * a[1]); g.thick = g.ao.slice().fill(0.8); return g; };
  if (level < 2) TUBES.forEach((t, i) => { if (level && i > 2) return; all.push(lathe(i + 1, t.k, i ? [16, 8][level] : [32, 14][level])); });
  else { const pos = [0, 0.3, 0], idx = []; for (let i = 0; i < 6; i++) { pos.push(0.85 * cos(PI * i / 3), 0.3, 0.85 * sin(PI * i / 3)); idx.push(0, 1 + i, 1 + (i + 1) % 6); } const g = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); g.nrm = Float32Array.from(pos, (_, i) => (i % 3 === 1 ? 1 : 0)); g.uv = new Float32Array(14); F.paint(g, () => ({ col: C.veinIn, rough: 0.8, wet: 0, part: 9, grain: 5, strength: 0 })); g.ao = new Float32Array(7).fill(0.7); g.sun = g.ao.slice(); g.thick = g.ao.slice(); all.push(g); }
  // (all wound so that they are seen from above)
  for (const g of all) for (let t = 0; t < g.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => 3 * g.idx[t + k]), s = (g.pos[b] - g.pos[a]) * (g.pos[c + 2] - g.pos[a + 2]) - (g.pos[b + 2] - g.pos[a + 2]) * (g.pos[c] - g.pos[a]); if (s > 0) { const q = g.idx[t + 1]; g.idx[t + 1] = g.idx[t + 2]; g.idx[t + 2] = q; } }
  return F.merge(all);
}
// the picture of such islands, two by two: colours (their square roots), alpha: 0 in the hollows. Loose fibres run round the
// vessels; the vein's thin wall; the artery's rings of muscle with its folded inner line; the ducts' single row of cells, each
// with its nucleus; spindle and round cells between
export function port(F, N = 384) {
  const d = new Uint8Array(16 * N * N), C = Object.fromEntries(Object.entries({ pulp: '#83484a', fibre: '#a87274', gap: '#5c2a2c', rim: '#7e3f3d', vein: '#a97c80', muscle: '#b0564e', muscle2: '#8a3636', elastic: '#dcab9e', duct: '#aa9658', ductLine: '#665030', nuc: '#4e2850', lymph: '#7a4a46' }).map(([k, v]) => [k, F.lin(v)]));
  for (let K = 0; K < 4; K++) {
    const nn = F.noise3(41 + 7 * K), r = F.rng(77 + K), V = TUBES.map(t => ({ k: t.k, t: t.in[K], at: t.in[K], r: t.in[K][2], wall: t.in[K][3] })).filter(v => v.r > 0), dots = [], lym = [[-0.62, -0.1], [-0.2, -0.62], [0.35, 0.42], [-0.62, -0.05]][K];
    for (let t = 0; t < 5000 && dots.length < 150; t++) { const x = 2.4 * (r() - 0.5), z = 2.4 * (r() - 0.5); if (hypot(x, z) > lobe(atan2(z, x)) * 0.95 || V.some(v => hypot(x - v.at[0], z - v.at[1]) < v.r + v.wall + 0.04) || dots.some(q => hypot(q[0] - x, q[1] - z) < 0.055)) continue; dots.push([x, z, r() < 0.3 ? 1 : 0, r()]); }
    const near = (x, z) => { let b = null, m = 1e9; for (const v of V) { const a = atan2(z - v.at[1], x - v.at[0]), q = hypot(x - v.at[0], z - v.at[1]) - v.r * oval(v.t, a); if (q - v.wall < m) { m = q - v.wall; b = { v, a, q }; } } return b; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (2 * (i + 0.5) / N - 1) * SPAN, z = (2 * (j + 0.5) / N - 1) * SPAN, k = 4 * (((K >> 1) * N + j) * 2 * N + (K & 1) * N + i), R = hypot(x, z), L = lobe(atan2(z, x)), { v, a, q } = near(x, z), g = q - v.wall;
      const e = (L - R) / L, w = 0.9 * nn(x * 2.2, z * 2.2, 1) + 0.35 * nn(x * 6, z * 6, 2), s = min(g, e * 1.2), f1 = sin(s * 56 + w * 6), f2 = sin(s * 121 + w * 11 + 2), open = nn(x * 3.1, z * 3.1, 5);
      let c = mixc(C.pulp, C.fibre, 0.5 * smooth(0, 0.95, f1) + 0.25 * smooth(0.2, 1, f2)); c = mixc(c, C.gap, 0.6 * smooth(-0.5, -0.95, f1) * smooth(-0.1, 0.45, open)); c = c.map(q => q * (1 + 0.16 * nn(x * 9, z * 9, 8)));
      for (const [dx, dz, rd, t] of dots) { const ux = x - dx, uz = z - dz; if (abs(ux) > 0.05 || abs(uz) > 0.05) continue; const h = near(dx, dz), th = h.a + PI / 2 + 0.6 * (t - 0.5), u = ux * cos(th) + uz * sin(th), y = -ux * sin(th) + uz * cos(th), l = rd ? hypot(ux, uz) / 0.026 : hypot(u / 0.044, y / 0.014); c = mixc(c, C.nuc, 0.7 * smooth(1.2, 0.75, l)); }
      { const l = hypot(x - lym[0], 1.6 * (z - lym[1])) / 0.075; c = mixc(c, C.lymph, 0.8 * smooth(1, 0.7, l)); }
      c = mixc(c, C.rim, 0.75 * smooth(0.16, 0.0, e));
      if (g < 0.012) {
        let o;
        if (v.k === 'vein') { o = mixc(C.vein, C.muscle2, 0.3 * smooth(0.1, 0.9, sin(q * 230 + 2 * w))); const u = a * 9 / PI, nu = abs(u - fl(u) - 0.5); o = mixc(o, C.nuc, 0.5 * smooth(0.3, 0.12, nu) * smooth(0.016, 0.006, abs(q - 0.016))); }
        else if (v.k === 'artery') { o = mixc(C.muscle, C.muscle2, 0.8 * smooth(-0.2, 0.9, sin(q * 230 + 1.5 * sin(5 * a)))); const row = fl(q / 0.027), u = a * 5 / PI + row * 0.37, nu = abs(u - fl(u) - 0.5); o = mixc(o, C.nuc, 0.6 * smooth(0.26, 0.1, nu) * smooth(0.01, 0.004, abs(q - (row + 0.5) * 0.027))); o = mixc(o, C.elastic, 0.95 * smooth(0.011, 0.004, abs(q - 0.007 - 0.004 * sin(17 * a)))); }
        else { const n = v.r > 0.058 ? 14 : 9, u = a * n / (2 * PI) + 0.1 * w, fu = abs(u - fl(u) - 0.5), mid = (v.r + q) * 2 * PI / n; o = mixc(C.duct, C.ductLine, max(0.8 * smooth(0.40, 0.48, fu), 0.6 * smooth(0.012, 0.002, q), 0.7 * smooth(v.wall - 0.016, v.wall, q))).map(y => y * (0.85 + 0.3 * smooth(0, v.wall, q))); const l = hypot((u - fl(u) - 0.5) * mid / 0.022, (q - 0.55 * v.wall) / 0.026); o = mixc(o, C.nuc, 0.75 * smooth(1.2, 0.75, l)); }
        c = mixc(c, o, smooth(0.012, 0, g));
      }
      const al = 0.5 + q * N / (2 * SPAN) / 5; for (let h = 0; h < 3; h++) d[k + h] = round(255 * min(1, sqrt(max(0, c[h])))); d[k + 3] = round(255 * clamp(al));
    }
  }
  return { w: 2 * N, h: 2 * N, data: d, alpha: true };
}
