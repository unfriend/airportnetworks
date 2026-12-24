// The larger things between the lobules, for tissue.mjs: the floor under the ground, and the
// island with three to five vessels at a corner. Units: a tenth of a millimetre; depth downwards from the cut face.
import { lobe } from './tissue-plan.mjs';
const { hypot, min, max, cos, sin, PI, atan2, abs, sqrt, floor: fl, round } = Math, UM = 0.01;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

// a round sheet in rings
export function sky(F, reach) {
  const R = Array.from({ length: 14 }, (_, i) => ((i + 1) / 14) ** 1.3), n = 32, pos = [0, 0, 0], idx = []; R.forEach((r, j) => { for (let i = 0; i < n; i++) pos.push(reach * r * cos(2 * PI * i / n), 0, reach * r * sin(2 * PI * i / n)); for (let i = 0; i < n; i++) { const b = 1 + j * n + i, c = 1 + j * n + (i + 1) % n; if (!j) idx.push(0, c, b); else idx.push(b - n, c, b, b - n, c - n, c); } });
  const m = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}), N = m.pos.length / 3; m.nrm = Float32Array.from(m.pos, (_, i) => (i % 3 === 1 ? 1 : 0)); m.uv = new Float32Array(2 * N); F.paint(m, () => ({ col: [1, 1, 1], rough: 0.95, wet: 0, part: 0, move: 0, grain: 5, strength: 0 })); m.ao = new Float32Array(N).fill(1); m.sun = m.ao.slice(); m.thick = m.ao.slice(); m.patched = true; return m;
}

// What stands at a corner between the columns: a sleeve of pale loose fibres with three arms, up to just over the highest of the three tops round it and down to under the lowest, and in it
// three to five vessels, each a true pipe cut a little higher still. The sleeve's top and the pipes' cut ends wear the picture lob.port (port below), four pictures in one, which leaves out the hollows; the pipes
// are laid where TUBES says by sets/lobule.js, so that one mesh serves all four. A pipe's place on its wall is its uv (x: how many of the hollow's radii, y: how much of the wall, of 1.25).
// aKind.x: which part (0 the sleeve, 1 to 5 the pipes); aKind.w: 1 what wears the picture. A depth over 1 is a share of the way down to the foot
// TUBES: a place a kind of vessel, for each of the four sets [x, z, radius of the hollow, wall] in units of the island's size; radius 0: none
export const TUBES = [
  { k: 'vein', in: [[-0.10, 0.02, 0.34, 0.034], [0.05, -0.10, 0.31, 0.032], [-0.06, 0.08, 0.37, 0.036], [0.02, 0.05, 0.29, 0.03]] },
  { k: 'artery', in: [[0.62, -0.05, 0.095, 0.07], [-0.38, 0.52, 0.085, 0.065], [0.66, 0.02, 0.08, 0.06], [0.62, -0.08, 0.1, 0.07]] },
  { k: 'duct', in: [[-0.40, 0.58, 0.075, 0.085], [0.68, 0.05, 0.07, 0.085], [-0.46, -0.60, 0.08, 0.085], [-0.42, 0.57, 0.07, 0.08]] },
  { k: 'artery', in: [[0, 0, 0, 0], [-0.44, -0.52, 0.06, 0.05], [0, 0, 0, 0], [0.28, -0.50, 0.055, 0.045]] },
  { k: 'duct', in: [[0.36, 0.44, 0.04, 0.06], [0, 0, 0, 0], [-0.36, 0.66, 0.05, 0.065], [-0.46, -0.50, 0.045, 0.065]] },
], SPAN = 1.42;
export const oval = (t, a) => 1 + (t[2] > 0.2 ? 0.1 : 0.05) * cos(2 * a + 9 * t[0]);
export function group(F, level) {
  const C = { veinOut: F.lin('#8f86a8'), vein: F.lin('#6d5f8c'), veinIn: F.lin('#2a1a38'), arteryOut: F.lin('#b65a4c'), artery: F.lin('#a8322c'), arteryIn: F.lin('#4c0a12'), ductOut: F.lin('#a89a5c'), duct: F.lin('#6d6a34'), ductIn: F.lin('#33380f'), pale: F.lin('#bf9c8a'), foot: F.lin('#6a3d36') };
  const finish = (pos, nrm, uv, idx, at) => { const g = F.mesh(new Float32Array(pos), Uint32Array.from(idx), {}); g.nrm = new Float32Array(nrm); g.uv = new Float32Array(uv); F.paint(g, (p, q, i) => at[i]); g.ao = Float32Array.from(at, a => a.ao); g.sun = Float32Array.from(at, a => a.sun); g.thick = Float32Array.from(at, () => 0.8); return g; };
  // the sleeve: rings of its top, a round shoulder, down to its foot
  const n = [36, 21, 9][level], rows = [[[0, 0, 0], [0.4, 0, 0], [0.74, 0, 0.05], [0.93, 0.03, 0.35], [1.0, 0.12, 1.2], [1.03, 0.3, 9], [1.06, 2, 9]], [[0, 0, 0], [0.6, 0, 0], [0.92, 0.04, 0.4], [1.02, 0.2, 3], [1.05, 2, 9]], [[0, 0, 0], [0.98, 0.05, 0.6], [1.0, 2, 9]]][level], all = [];
  { const pos = [], nrm = [], uv = [], idx = [], at = []; rows.forEach(([r, y, s], j) => { const low = y > 1; for (let i = 0; i < (r ? n : 1); i++) { const a = 2 * PI * i / n, k = lobe(a) * r, l = hypot(s, 1), x = k * cos(a), z = k * sin(a); pos.push(x, y, z); nrm.push(s * cos(a) / l, 1 / l, s * sin(a) / l); uv.push(clamp(0.5 + x / (2 * SPAN), 0.004, 0.996), clamp(0.5 + z / (2 * SPAN), 0.004, 0.996)); at.push({ col: low ? C.foot : y > 0.15 ? C.pale : [1, 1, 1], rough: 0.55, wet: 0.06, part: 0, move: y > 0.15 ? 0 : 1, grain: 5, strength: 0, ao: low ? 0.25 : 1, sun: low ? 0.3 : 1 }); } });
    let o = 0; rows.forEach(([r], j) => { const c = r ? n : 1; if (!j) { o += c; return; } const p = o - (rows[j - 1][0] ? n : 1); for (let i = 0; i < n; i++) { const b = o + i, d = o + (i + 1) % n; if (!rows[j - 1][0]) idx.push(p, d, b); else { const a = p + i, e = p + (i + 1) % n; idx.push(a, e, b, e, d, b); } } o += c; }); all.push(finish(pos, nrm, uv, idx, at)); }
  // a pipe: [of the hollow's radius, of the wall, depth, how its normal leans outwards, colour (0 outside, 1 the wall within, 2 its depth), light, wears the picture]
  const lathe = (part, k, sides, up) => { const R = [[1, 1.1, 0.1, 9, 0, 0.55, 0], [1, 1.02, 0.03 - up, 6, 0, 1, 0], [1, 0.84, -up, 0.3, 0, 1, 1], [1, 0.16, -up, -0.3, 0.3, 1, 1], [1, 0, 0.04 - up, -3, 1, 0.9, 0], [0.97, 0, 0.22, -9, 1.3, 0.55, 0], [0.9, 0, 0.62, -4, 2, 0.3, 0], [0, 0, 0.7, 0, 2, 0.25, 0]].filter((_, i) => !level || ![1, 4, 5].includes(i)), pos = [], nrm = [], uv = [], idx = [], at = [], lin = q => { const [a, b, c] = [C[k + 'Out'], C[k], C[k + 'In']]; return q <= 1 ? mixc(a, b, q) : mixc(b, c, q - 1); };
    R.forEach(([r, w, y, s, c, a, pic], j) => { const m = r ? sides : 1; for (let i = 0; i < m; i++) { const t = 2 * PI * i / sides, l = hypot(s, 1); pos.push(cos(t) * (r ? 0.5 : 0), y, sin(t) * (r ? 0.5 : 0)); nrm.push(s * cos(t) / l, 1 / l, s * sin(t) / l); uv.push(r, w / 1.25); at.push({ col: pic ? [1, 1, 1] : lin(c), rough: c > 1.8 ? 0.25 : 0.42, wet: c > 1.8 ? 0.5 : 0.16, part, move: pic, grain: 5, strength: 0, ao: a, sun: c > 1.2 ? 0.35 * a : a }); } if (!j) return; for (let i = 0; i < sides; i++) { const o = (j - 1) * sides, a = o + i, b = o + (i + 1) % sides; if (r) idx.push(a, b, b + sides, a, b + sides, a + sides); else idx.push(a, b, o + sides); } }); return finish(pos, nrm, uv, idx, at); };
  if (level < 2) TUBES.forEach((t, i) => { if (level && i > 2) return; all.push(lathe(i + 1, t.k, i ? [14, 8][level] : [28, 12][level], [0.10, 0.20, 0.16, 0.17, 0.15][i])); });
  // (from afar: a shallow bowl in the vein's hollow alone)
  else { const pos = [0, 0.1, 0], idx = [], uv = [0, 0], nrm = [0, 1, 0], at = [{ c: 2 }]; for (const [w, y, c] of [[0, 0, 1.6], [1, -0.08, 0]]) for (let i = 0; i < 6; i++) { pos.push(cos(PI * i / 3) * 0.5, y, sin(PI * i / 3) * 0.5); nrm.push(0, 1, 0); uv.push(1, w / 1.25); at.push({ c }); } for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; idx.push(0, 1 + i, 1 + j, 1 + i, 7 + i, 7 + j, 1 + i, 7 + j, 1 + j); }
    all.push(finish(pos, nrm, uv, idx, at.map(({ c }) => ({ col: c <= 1 ? mixc(C.veinOut, C.vein, c) : mixc(C.vein, C.veinIn, c - 1), rough: 0.8, wet: 0, part: 1, move: 0, grain: 5, strength: 0, ao: 1 - 0.25 * c, sun: 1 - 0.25 * c })))); }
  // (all wound so that they are seen from above)
  for (const g of all) for (let t = 0; t < g.idx.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => 3 * g.idx[t + k]), s = (g.pos[b] - g.pos[a]) * (g.pos[c + 2] - g.pos[a + 2]) - (g.pos[b + 2] - g.pos[a + 2]) * (g.pos[c] - g.pos[a]); if (s > 0) { const q = g.idx[t + 1]; g.idx[t + 1] = g.idx[t + 2]; g.idx[t + 2] = q; } }
  const m2 = F.merge([...all.slice(1), all[0]]); m2.patched = true; return m2;   // (the patch last, and kept so: its soft edges are laid over the tubes under it)
}
// the picture of such islands, two by two: colours (their square roots), alpha: 0 in the hollows. Loose fibres run round the
// vessels; the vein's thin wall; the artery's rings of muscle with its folded inner line; the ducts' single row of cells, each
// with its nucleus; spindle and round cells between
export function port(F, N = 256) {
  const d = new Uint8Array(16 * N * N), C = Object.fromEntries(Object.entries({ pulp: '#bb9484', fibre: '#dcc4b2', gap: '#946058', rim: '#b98a7c', vein: '#a79cba', muscle: '#c05a4c', muscle2: '#8a2c2c', elastic: '#eac0ae', duct: '#b9b068', ductLine: '#5f5a2a', nuc: '#4e2850', lymph: '#7a4a46' }).map(([k, v]) => [k, F.lin(v)]));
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
      const al = 0.5 + min(q, 0.08) * N / (2 * SPAN) / 5; for (let h = 0; h < 3; h++) d[k + h] = round(255 * min(1, sqrt(max(0, c[h])))); d[k + 3] = round(255 * clamp(al));   // (alpha: its hollows and its outline)
    }
  }
  return { w: 2 * N, h: 2 * N, data: d, alpha: true };
}
