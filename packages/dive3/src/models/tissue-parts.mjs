// The larger things between the lobules, for tissue.mjs: the vessels cut along, the floor under the ground, and the
// island with three to five vessels at a corner. Units: a tenth of a millimetre; depth downwards from the cut face.
import { lobe } from './tissue-plan.mjs';
import { trees } from './tissue-tree.mjs';
import * as B from './organs-base.mjs';
import { delaunay, field } from './tissue-net.mjs';
const { hypot, min, max, cos, sin, PI, atan2, abs, sqrt, floor: fl, round } = Math, UM = 0.01;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

// The liver's skin near the dome's top, six centimetres of it: the colours organs-liver.mjs gives it there (its sums, the same noise), so that the ground can begin in them
export function skin() {
  const N = 64, d = new Uint8Array(4 * N * N), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + 0.5) / N - 0.5) * 60, z = ((j + 0.5) / N - 0.5) * 60, [b, r] = B.polar([x, 0, z]), y = B.front(b, r), t = 0.5 + 0.5 * B.fbm(B.nz, x / 24, y / 24, z / 24, 3), q = 0.5 + 0.5 * B.fbm(B.n2, x / 8 + 7, y / 8, z / 8, 2); let c = B.mix3(B.mix3(B.COL.liver, B.COL.liverWarm, 0.75 * sm(0.35, 0.85, t)), B.COL.liverDark, 0.6 * sm(0.55, 0.15, t)); c = B.mix3(c, B.COL.liverWarm, 0.25 * sm(0.5, 0.95, q)); for (let h = 0; h < 3; h++) d[4 * (j * N + i) + h] = round(255 * sqrt(c[h])); d[4 * (j * N + i) + 3] = 255; }
  return { w: N, h: N, data: d };
}

// the floor under it all: what shows should two grounds ever not meet
export function floor(F, reach) {
  const R = Array.from({ length: 21 }, (_, i) => 1.27 ** (i - 20)), n = 24, pos = [0, 3.3, 0], idx = []; R.forEach((r, j) => { for (let i = 0; i < n; i++) pos.push(reach * r * cos(2 * PI * i / n), 3.3, reach * r * sin(2 * PI * i / n)); for (let i = 0; i < n; i++) { const b = 1 + j * n + i, c = 1 + j * n + (i + 1) % n; if (!j) idx.push(0, c, b); else idx.push(b - n, c, b, b - n, c - n, c); } });
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}), N = m.pos.length / 3, col = F.lin('#944a48'); m.nrm = Float32Array.from(m.pos, (_, i) => (i % 3 === 1 ? 1 : 0)); m.uv = new Float32Array(2 * N); F.paint(m, () => ({ col, rough: 0.95, wet: 0, part: 0, move: 0, grain: 5, strength: 0 })); m.ao = new Float32Array(N).fill(0.85); m.sun = m.ao.slice(); m.thick = m.ao.slice().fill(1); return m;
}

// The larger vessels (tissue-tree.mjs), cut open along their length: each a gutter with a round bottom, its depth the deepest of all its tree's pieces there,
// so that where two run together their hollows are one; round a portal one the pale sleeve, with the artery and the duct as two cords in it. mouth: no gutter but
// the flat piece of ground that is missing there (sets/lobule.js draws the gutters first, then holds the ground off with this). uv: the way from the
// vessel's middle line, so that it can close where the liver's skin is still over it.
export const OFF = 8;   // (uv 0 to 1: minus to plus so many tenths of a millimetre)
const cordOf = w => 14 + 0.62 * w;   // (how wide the sleeve is, um)
export function vessels(F, mouth) {
  const nn = F.noise3(17), C = Object.fromEntries(Object.entries({ sleeve: '#a0605a', rim: '#b07c74', wall: '#a06a74', pv: '#6b4a72', pvDeep: '#4c3158', hv: '#7c1c26', hvWall: '#a05452', hvDeep: '#561019', artery: '#93302a', duct: '#7a6f3c', edge: '#a05a54', back: '#742c2e' }).map(([k, v]) => [k, F.lin(v)])), pos = [], nrm = [], idx = [], uv = [], col = [], ao = [], wet = [], wide = [];
  for (const T of trees()) {
    const B = 500, G = new Map(), key = (x, z) => fl(x / B) * 4096 + fl(z / B); for (const l of T.lines) for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], seen = new Set(); for (const p of [-1, 1]) for (const q of [-1, 1]) for (const e of [a, b]) seen.add(key(e[0] + 200 * p, e[1] + 200 * q)); for (const k of seen) { if (!G.has(k)) G.set(k, []); G.get(k).push([a, b]); } }
    // how deep the hollow is at a place (um; under nothing: how far outside it), and how wide the vessel it belongs to
    const deep = (x, z) => { let h = -1e9, W = 0; for (const [a, b] of G.get(key(x, z)) || []) { const u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)), w = a[2] + (b[2] - a[2]) * t, e = hypot(x - a[0] - u * t, z - a[1] - v * t), d = e < w ? 0.95 * sqrt(w * w - e * e) : w - e; if (d > h) { h = d; W = w; } } return [h, W]; };
    for (const l of T.lines) {
      const P = l.pts, S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1], wm = max(...P.map(p => p[2])), n = max(3, round(len / (T.far ? 190 : 95))), at = s => { let i = 1; while (i < S.length - 1 && S[i] < s) i++; const f = clamp((s - S[i - 1]) / (S[i] - S[i - 1] || 1)); return P[i - 1].map((x, c) => x + (P[i][c] - x) * f); }, rowsAt = [];
      const way = s => { const a = at(max(0, s - 40)), b = at(min(len, s + 40)), d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
      const caps = [0.38, 0.72, 0.94, 1], first = way(0), last = way(len), p0 = at(0), p1 = at(len);   // (its two ends are round)
      for (const c of caps) rowsAt.push([p0[0] - first[0] * p0[2] * sqrt(1 - c * c), p0[1] - first[1] * p0[2] * sqrt(1 - c * c), p0[2], first, c]); rowsAt.pop();
      for (let i = 0; i <= n; i++) { const s = len * i / n, p = at(s); rowsAt.push([p[0], p[1], p[2], way(s), 1]); }
      for (const c of [0.94, 0.72, 0.38]) rowsAt.push([p1[0] + last[0] * p1[2] * sqrt(1 - c * c), p1[1] + last[1] * p1[2] * sqrt(1 - c * c), p1[2], last, c]);
      const cords = T.portal && wm > 48 && !T.far, side = T.portal ? (cords ? [[0.12, 0], [0.38, 0.0], [0.56, 1], [0.76, 0], [1, 0]] : [[0.3, 0], [1, 0]]) : [[1, 0]], inn = T.far || wm < 40 ? [0.62] : [0.45, 0.84], half = mouth ? [[1, 1, 0]] : [...inn.map(f => [f, 0, 0]), [1, 0, 0], ...side.map(([e, c]) => [1, e, c])], R = [...half.slice().reverse().map(r => [-1, ...r]), ...(mouth ? [] : [[1, 0, 0, 0]]), ...half.map(r => [1, ...r])], base = pos.length / 3;
      const out = w => (T.portal ? cordOf(w) : 9 + 0.1 * w);
      rowsAt.forEach(([x0, z0, w, d, c]) => R.forEach(([sg, f, e, cord]) => {
        const q = sg * (f * w + e * out(w)) * c, ox = -d[1] * q, oz = d[0] * q, x = x0 + ox, z = z0 + oz; uv.push(0.5 + 0.5 * ox * UM / OFF, 0.5 + 0.5 * oz * UM / OFF); wide.push(min(1, w / 250));
        if (mouth) { pos.push(x * UM, 0, z * UM); nrm.push(0, 1, 0); col.push(C.back); ao.push(1); wet.push(0); return; }
        const [h, W] = deep(x, z), g = 5, inside = h > 0.5, nx = inside ? (deep(x + g, z)[0] - deep(x - g, z)[0]) / (2 * g) : 0, nz = inside ? (deep(x, z + g)[0] - deep(x, z - g)[0]) / (2 * g) : 0, k = clamp(h / (W || 1)), up = cord ? 0.10 * w + 5 : 0, v = 1 + 0.16 * nn(x / 90, z / 90, 4);
        pos.push(x * UM, (inside ? h : e >= 1 ? 0 : -3 - up) * UM, z * UM); { const lean = inside ? 1.5 : 0, side = !inside && e >= 1 ? 0.2 * sg : 0, a = lean * nx - d[1] * side, b = lean * nz + d[0] * side, L = hypot(a, 1, b); nrm.push(a / L, 1 / L, b / L); }
        let cc = inside ? (T.portal ? mixc(mixc(C.wall, C.pv, smooth(0.05, 0.5, k)), C.pvDeep, smooth(0.55, 1, k)) : mixc(mixc(C.hvWall, C.hv, smooth(0.05, 0.45, k)), C.hvDeep, smooth(0.6, 1, k))) : T.portal ? (cord ? (sg > 0 ? C.artery : C.duct) : e >= 1 ? C.edge : e < 0.2 ? C.rim : C.sleeve) : C.edge;
        col.push(cc.map(t => t * v)); ao.push(inside ? 1 - 0.35 * smooth(0, 1, k) : cord ? 1 : 0.92); wet.push(inside ? 0.12 + 0.3 * k : 0.02);
      }));
      const J = R.length; for (let r = 0; r + 1 < rowsAt.length; r++) for (let j = 0; j + 1 < J; j++) { const a = base + r * J + j, b = a + J; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
  }
  // (seen from above)
  const X = []; for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = idx.slice(t, t + 3), q = (pos[3 * b] - pos[3 * a]) * (pos[3 * c + 2] - pos[3 * a + 2]) - (pos[3 * b + 2] - pos[3 * a + 2]) * (pos[3 * c] - pos[3 * a]); if (abs(q) > 1e-6) X.push(a, ...(q > 0 ? [c, b] : [b, c])); }
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(X), {}); m.nrm = new Float32Array(nrm); m.uv = new Float32Array(uv); F.paint(m, (p, q, i) => ({ col: col[i], rough: wet[i] < 0.03 ? 0.8 : 0.42, wet: wet[i], part: 0, move: wide[i], grain: 5, strength: 0 })); m.ao = Float32Array.from(ao); m.sun = Float32Array.from(ao, a => 0.35 + 0.65 * a); m.thick = Float32Array.from(ao, () => 1); return m;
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
const REST = 0.03;   // (how deep the patch lies)
export function group(F, level) {
  const C = { veinLip: F.lin('#a88794'), vein: F.lin('#5c4468'), veinIn: F.lin('#4a3654'), arteryLip: F.lin('#d2a093'), artery: F.lin('#a02c28'), arteryIn: F.lin('#4c0a12'), ductLip: F.lin('#a08c56'), duct: F.lin('#5c5228'), ductIn: F.lin('#2e3012') };
  const P = [], n = [36, 20, 12][level], rows = [[[0.3, 0], [0.62, 0], [0.86, 0.0], [1.0, 0.0], [1.1, 0.0]], [[0.5, 0], [0.9, 0], [1.12, 0]], [[0.6, 0], [1.14, 0]]][level]; P.push([0, 0, REST]);
  for (const [f, y] of rows) for (let i = 0; i < n; i++) { const a = 2 * PI * i / n, r = lobe(a) * f; P.push([r * cos(a), r * sin(a), REST + y]); }
  const m = field(F, P, delaunay(P)), N = m.from.length; m.uv = new Float32Array(2 * N); for (let i = 0; i < N; i++) { m.uv[2 * i] = clamp(0.5 + m.pos[3 * i] / (2 * SPAN), 0.004, 0.996); m.uv[2 * i + 1] = clamp(0.5 + m.pos[3 * i + 2] / (2 * SPAN), 0.004, 0.996); } delete m.from;
  F.paint(m, () => ({ col: [1, 1, 1], rough: 0.55, wet: 0.06, part: 0, grain: 5, strength: 0 })); m.ao = Float32Array.from({ length: N }, (_, i) => 1 - 0 * smooth(0.9, 1.3, hypot(m.pos[3 * i], m.pos[3 * i + 2]) / lobe(atan2(m.pos[3 * i + 2], m.pos[3 * i])))); m.sun = m.ao.slice(); m.thick = m.ao.slice().fill(1); const all = [m];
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
export function port(F, N = 256) {
  const d = new Uint8Array(16 * N * N), C = Object.fromEntries(Object.entries({ pulp: '#a86f69', fibre: '#c08d84', gap: '#8f504c', rim: '#aa605a', vein: '#a88794', muscle: '#b0564e', muscle2: '#8a3636', elastic: '#dcab9e', duct: '#aa9658', ductLine: '#665030', nuc: '#4e2850', lymph: '#7a4a46' }).map(([k, v]) => [k, F.lin(v)]));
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
      c = mixc(c, C.rim, 0.95 * smooth(0.34, 0.03, e));
      if (g < 0.012) {
        let o;
        if (v.k === 'vein') { o = mixc(C.vein, C.muscle2, 0.3 * smooth(0.1, 0.9, sin(q * 230 + 2 * w))); const u = a * 9 / PI, nu = abs(u - fl(u) - 0.5); o = mixc(o, C.nuc, 0.5 * smooth(0.3, 0.12, nu) * smooth(0.016, 0.006, abs(q - 0.016))); }
        else if (v.k === 'artery') { o = mixc(C.muscle, C.muscle2, 0.8 * smooth(-0.2, 0.9, sin(q * 230 + 1.5 * sin(5 * a)))); const row = fl(q / 0.027), u = a * 5 / PI + row * 0.37, nu = abs(u - fl(u) - 0.5); o = mixc(o, C.nuc, 0.6 * smooth(0.26, 0.1, nu) * smooth(0.01, 0.004, abs(q - (row + 0.5) * 0.027))); o = mixc(o, C.elastic, 0.95 * smooth(0.011, 0.004, abs(q - 0.007 - 0.004 * sin(17 * a)))); }
        else { const n = v.r > 0.058 ? 14 : 9, u = a * n / (2 * PI) + 0.1 * w, fu = abs(u - fl(u) - 0.5), mid = (v.r + q) * 2 * PI / n; o = mixc(C.duct, C.ductLine, max(0.8 * smooth(0.40, 0.48, fu), 0.6 * smooth(0.012, 0.002, q), 0.7 * smooth(v.wall - 0.016, v.wall, q))).map(y => y * (0.85 + 0.3 * smooth(0, v.wall, q))); const l = hypot((u - fl(u) - 0.5) * mid / 0.022, (q - 0.55 * v.wall) / 0.026); o = mixc(o, C.nuc, 0.75 * smooth(1.2, 0.75, l)); }
        c = mixc(c, o, smooth(0.012, 0, g));
      }
      const al = 0.5 + min(q, 0.05 * nn(x * 2.6, z * 2.6, 13) + 0.03 * nn(x * 7, z * 7, 14) + max(0.94 * L - R, 0.08 - g)) * N / (2 * SPAN) / 5; for (let h = 0; h < 3; h++) d[k + h] = round(255 * min(1, sqrt(max(0, c[h])))); d[k + 3] = round(255 * clamp(al));   // (alpha: its hollows and its outline)
    }
  }
  return { w: 2 * N, h: 2 * N, data: d, alpha: true };
}
