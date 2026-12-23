// The cell put together (S7): everything of cell-place.mjs, cell-loaf.mjs, cell-open.mjs and cell-room.mjs as one still piece, in
// two sizes (from afar all of it coarse; near by how near an eye each thing comes), with the light it keeps: what
// a crowd takes from it (rays), and dimmer and bluer the deeper a thing lies under the hollow. Millionths of a metre from the focus.
import { sub, mul, mad, add, dot, len, norm, cross, mix, mix3, smooth, clamp, oct, unoct } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';
import * as R from './cell-room.mjs';
import { whole, hue, outside } from './cell-loaf.mjs';
import { open } from './cell-open.mjs';

const { hypot, exp, max, min } = Math;
const press = (p, b) => { let d = 9; for (const o of P.mito()) { if (o === b) continue; const c = o.line[o.line.length >> 1]; if (hypot(c[0] - p[0], c[2] - p[2]) > o.H + 0.7) continue; for (const k of o.balls) d = min(d, hypot(p[0] - k[0], p[1] - k[1], p[2] - k[2]) - k[3]); } return d; };
function bodyMesh(F, b, lod) {
  const [n, s] = b.kind === 'deep' ? [[9, 9], [8, 8], [7, 7], [5, 6]][lod] : [[14, 14], [11, 12], [9, 10], [8, 8]][lod], k = b.H / b.r > 3 ? 1.35 : 1, m = whole(F, b, Math.round(n * k), s, lod || b.kind === 'deep' ? null : press, [1, 1.01, 1.018, 1.03][lod]), h = hue(b.seed), c = b.line[b.line.length >> 1];
  return F.paint(m, (p, N) => { const o = outside([(p[0] - c[0]) / b.H, (p[1] - c[1]) / b.r, (p[2] - c[2]) / b.H], b.seed * 0.13); return { col: mul([0, 1, 2].map(q => o.col[q] * h[q]), (b.kind === 'deep' ? 0.82 : 1) * (0.72 + 0.28 * smooth(-0.8, 0.5, N[1]))), rough: 0.66, wet: 0.16, part: 0, grain: 6, strength: 0.5 }; });
}
const OPENS = new Map(), LV = [{ open: 28, tail: 3, sides: 11, inOpen: 28, inTail: 1, inSides: 8, nu: 6, grains: 6 }, { open: 18, tail: 1, sides: 8, inOpen: 18, inTail: 1, inSides: 5, nu: 4, grains: 0 }, { open: 13, tail: 1, sides: 6, inOpen: 13, inTail: 1, inSides: 4, nu: 2, grains: 0 }];
function openMesh(F, b, lod) {
  const l = min(lod, 2), key = b.v + ',' + l; if (!OPENS.has(key)) OPENS.set(key, open(F, b.v, LV[l])); let m = F.clone(OPENS.get(key)); delete m.patched; m.uv = new Float32Array(m.uv.length);
  for (let i = 0; i < m.pos.length / 3; i++) { const p = F.at(m.pos, i), N = F.at(m.nrm, i), o = add(add(mul(b.along, p[0] * b.k), mul(b.up, p[1] * b.k)), mul(b.across, p[2] * b.k)); F.put(m.pos, i, add(b.at, o)); F.put(m.nrm, i, norm(add(add(mul(b.along, N[0]), mul(b.up, N[1])), mul(b.across, N[2])))); m.kind[4 * i] = 9; }
  if (dot(cross(b.along, b.up), b.across) < 0) for (let i = 0; i < m.idx.length; i += 3) { const t = m.idx[i]; m.idx[i] = m.idx[i + 1]; m.idx[i + 1] = t; }
  const q = 0.42 * smooth(3.5, 9, hypot(b.at[0], b.at[2])); for (let i = 0; i < m.pos.length / 3; i++) { const c = F.at(m.col, i), g = 0.35 * c[0] + 0.5 * c[1] + 0.15 * c[2]; F.put(m.col, i, mix3(c, [g * 1.25, g * 0.98, g * 0.72], q)); }
  return m;
}
// what of a sheet lies inside an opened body is left out: it would show as a loose sliver between the shelves
function clear(F, m) {
  const O = P.mito().filter(b => b.kind === 'open'), deep = (p, b) => { let d = 9; for (let k = 1; k < b.line.length; k++) { const a = b.line[k - 1], u = sub(b.line[k], a), q = sub(p, a), t = max(0, min(1, dot(u, q) / (dot(u, u) || 1))); d = min(d, hypot(...sub(q, mul(u, t)))); } return d < 0.95 * b.r; }, keep = [];
  for (let f = 0; f < m.idx.length; f += 3) { const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])), g = mul(add(add(a, b), c), 1 / 3); if (!O.some(o => deep(g, o) || (deep(a, o) && deep(b, o) && deep(c, o)))) keep.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]); }
  return pick(F, m, keep);
}
// what no eye above the cut can see is not in the model: undersides, what lies in the ground, what a neighbour hides from every side
const EYES = [90, 68, 50, 36, 25, 15].flatMap((up, i) => Array.from({ length: [1, 6, 9, 11, 13, 13][i] }, (_, k, n = [1, 6, 9, 11, 13, 13][i]) => { const a = (k + 0.5 * (i & 1)) / n * 2 * Math.PI, c = Math.cos(up * Math.PI / 180); return [c * Math.cos(a), Math.sin(up * Math.PI / 180), c * Math.sin(a)]; }));
export function seen(F, m) {
  const B = F.bvh(m), keep = [], W = [[1, 1, 1], [6, 1, 1], [1, 6, 1], [1, 1, 6], [24, 1, 1], [1, 24, 1], [1, 1, 24], [8, 8, 1], [8, 1, 8], [1, 8, 8]];
  for (let f = 0; f < m.idx.length; f += 3) {
    const [a, b, c] = [0, 1, 2].map(k => F.at(m.pos, m.idx[f + k])), N = norm(cross(sub(b, a), sub(c, a))); let on = false;
    for (const w of W) { const s = w[0] + w[1] + w[2], p = [0, 1, 2].map(k => (a[k] * w[0] + b[k] * w[1] + c[k] * w[2]) / s + N[k] * 0.004); for (const d of EYES) if (dot(d, N) > 0.02 && B.ray(p[0], p[1], p[2], d[0], d[1], d[2], 30, true) >= 30) { on = true; break; } if (on) break; }
    if (on) keep.push(m.idx[f], m.idx[f + 1], m.idx[f + 2]);
  }
  return pick(F, m, keep);
}
// a body of which only a scrap looks out of the dark is left out whole: it would stand there as a loose shard. (share: how many of
// its corners someone above the cut can see)
export function scraps(F, L, share = 0.2) {
  const B = F.bvh(F.merge(L)), free = (p, N) => EYES.some((d, i) => i < 16 && dot(d, N) > 0.02 && B.ray(p[0] + 0.01 * N[0], p[1] + 0.01 * N[1], p[2] + 0.01 * N[2], d[0], d[1], d[2], 30, true) >= 30);
  return L.filter(m => { if (!m.body) return true; const n = F.count(m); let on = 0; for (let i = 0; i < n; i++) on += free(F.at(m.pos, i), F.at(m.nrm, i)); m.share = on / n; return m.share >= share; });
}
// written small: places on a grid of `step` of the file's own steps, tones on 64 levels, and one corner where two are the same
export function small(F, m, step, turn) {
  const n = m.pos.length / 3, b = F.bounds(m), G = [0, 1, 2].map(k => (b.hi[k] - b.lo[k]) / 65535 * step), q = (a, k) => { for (let i = 0; i < a.length; i++) a[i] = Math.round(a[i] * k) / k; };
  for (let i = 0; i < m.pos.length; i++) { const k = i % 3; m.pos[i] = b.lo[k] + Math.round((m.pos[i] - b.lo[k]) / G[k]) * G[k]; }
  for (let i = 0; i < m.col.length; i++) m.col[i] = (Math.round(Math.sqrt(m.col[i]) * 85) / 85) ** 2; q(m.ao, 51); if (m.sun) q(m.sun, 51);
  for (let i = 0; i < n; i++) { const o = oct(F.at(m.nrm, i)).map(v => Math.round(v * 127 / turn) * turn / 127); F.put(m.nrm, i, unoct(...o)); }
  const to = new Map(), one = new Int32Array(n); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(c => Math.round((m.pos[3 * i + c] - b.lo[c]) / G[c])).join() + ',' + [0, 1, 2].map(c => Math.round(m.nrm[3 * i + c] * 12)).join() + ',' + m.kind.slice(4 * i, 4 * i + 4).join() + ',' + (m.uv ? Math.round(m.uv[2 * i] * 4000) : 0); if (!to.has(k)) to.set(k, i); one[i] = to.get(k); }
  return pick(F, m, Array.from(m.idx, v => one[v]));
}
export function pick(F, m, idx) {   // (the corners that are left)
  const to = new Int32Array(m.pos.length / 3).fill(-1), from = []; const I = new Uint32Array(idx.length); idx.forEach((v, i) => { if (to[v] < 0) { to[v] = from.length; from.push(v); } I[i] = to[v]; });
  const n = m.pos.length / 3; for (const k in m) if (ArrayBuffer.isView(m[k]) && k !== 'idx') { const w = m[k].length / n; if (w !== Math.round(w) || !w) continue; const A = new m[k].constructor(from.length * w); from.forEach((v, i) => { for (let c = 0; c < w; c++) A[w * i + c] = m[k][w * v + c]; }); m[k] = A; }
  m.idx = I; return m;
}
// the triangles of each cluster of 32 again in the order they were made in, row by row: a quarter less to load
export function inRows(F, m) {
  const n = m.idx.length / 3, out = []; for (let s = 0; s < n; s += 32) { const L = Array.from({ length: min(32, n - s) }, (_, i) => { const t = [0, 1, 2].map(k => m.idx[3 * (s + i) + k]); while (m.pig[t[0]] > min(m.pig[t[1]], m.pig[t[2]])) t.push(t.shift()); return t; }); L.sort((a, b) => m.pig[a[0]] - m.pig[b[0]] || m.pig[a[1]] - m.pig[b[1]]); for (const t of L) out.push(...t); }
  delete m.pig; return pick(F, m, out);
}
// the light a place keeps
export function dim(m, rough = false) {
  for (let i = 0; i < m.pos.length / 3; i++) { if (m.kind[4 * i] === 8) continue; const p = [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]], e = P.deepness(p), k = exp(-e / 0.46), v = 0.06 + 0.94 * k; const t = [mix(0.55, 1, k), mix(0.86, 1, k), mix(1.20, 1, k)]; const o = mix(1, 0.66, smooth(4.5, 11, P.polar(p[0], p[2]).r)); for (let c = 0; c < 3; c++) m.col[3 * i + c] *= v * t[c] * o; }   // (and quieter towards its rim: the eye goes to the nucleus)
  return m;
}
// the nucleus as it lies under the lid (it rides up there with the cell until the lid has come down; then the nucleus's own set has it, a hair larger)
const dome = F => F.paint(F.loft({ rows: 7, sides: 26, at: (t, a) => { const q = Math.PI * 0.44 * t, r = P.NR - 0.03; return [P.NUC[0] + r * Math.sin(q) * Math.cos(a), P.NUC[1] + r * Math.cos(q), P.NUC[2] + r * Math.sin(q) * Math.sin(a)]; } }), () => ({ col: F.lin('#8c7dbb'), rough: 0.6, wet: 0.2, part: 10, grain: 6, strength: 0.4 }));
// fewer triangles: the ones nobody misses go first, by the part (its number is the place in DEAR) and by how near an eye comes (`near`, µm). The thin tubes are never touched
const MOST = 72000, DEAR = [1, 22, 0.4, 14, 40, 2, 4, 4, 0.5, 11, 0.2], FAR = [1, 5, 0.12, 22, 40, 2, 4, 4, 0.3, 5, 0.2]; const thin = (F, m, most, dear, near, k) => { const q = F.decimate(m, most, (p, n, i) => dear[m.kind[4 * i]] * (4 / max(1.5, near(p[0], p[2]))) ** k * (m.kind[4 * i] ? 1 : exp(-1.6 * max(0, P.deepness(p) - 0.15)))); delete q.map; return q; };
export const fromAfar = (F, m, most) => thin(F, F.clone(m), most, FAR, (x, z) => max(3, min(hypot(x, z), 1.3 * P.nearness(x, z))), 1.2);   // (its eyes: the page's, over the focus, and the seat's, over the near edge)
export function room(F, say) {
  const L = [], at = b => P.nearness(b.line[b.line.length >> 1][0], b.line[b.line.length >> 1][2]), note = (n, m) => { const k = (Array.isArray(m) ? m : [m]).filter(Boolean); if (say) say.push(n + ' ' + k.reduce((s, q) => s + F.tris(q), 0)); L.push(...k); };
  // (the nearest size is fine about the focus alone, and coarser the further off a thing lies)
  const Q = [2.6, 4.4, 6.6], of = q => { const i = Q.findIndex(v => q < v); return i < 0 ? 3 : i; };
  note('whole', P.mito().filter(b => b.kind === 'whole').map(b => Object.assign(bodyMesh(F, b, of(at(b) - 0.4 * b.H)), { body: true })));
  note('open', P.mito().filter(b => b.kind === 'open').map(b => openMesh(F, b, [0, 0, 1, 2][of(at(b) - 0.4 * b.H)])));
  note('deep', P.deep().map(b => Object.assign(bodyMesh(F, b, of(at(b))), { body: true })));
  note('er', clear(F, R.er(F)));
  note('folds', R.folds(F)); note('ground', R.ground(F, true, 4.4)); note('ground2', R.ground(F, false, 99, 4.4));
  note('sugar', R.sugar(F)); note('smooth er', R.smoothER(F)); note('golgi', R.golgi(F)); note('rounds', R.rounds(F)); note('skin', R.skin(F)); note('dome', dome(F));
  // (every body, bead and drop carries its own middle where a sheet has its place in the picture: it leaves whole, sets/cell.js)
  for (const m of L) { const k = m.kind[0]; if (k === 0 || k === 3 || k === 6 || k === 9) { const n = F.count(m), c = [0, 0]; for (let i = 0; i < n; i++) { c[0] += m.pos[3 * i] / n; c[1] += m.pos[3 * i + 2] / n; } m.uv = new Float32Array(2 * n); for (let i = 0; i < n; i++) { m.uv[2 * i] = (c[0] + 17) / 32; m.uv[2 * i + 1] = (c[1] + 16) / 32; } }
    if (!m.uv) m.uv = new Float32Array(2 * F.count(m)); delete m.cut; delete m.tan; delete m.ring; delete m.map; delete m.pig; }
  const m = F.merge(scraps(F, L)); m.thick.fill(1); m.thickMax = 1; F.light(m, { reach: 0.75, rays: 48, even: 1, add: true }); return small(F, dim(thin(F, seen(F, m), MOST, DEAR, P.nearness, 1.8)), 4, 2);
}

// ---- the lid: the cell's skin while it is shut (y from the cut up) ----
export function lid(F) {
  const h = R.heap(), cell = 0.75, X0 = P.AT[0] - P.BOX[0] - 0.5, Z0 = P.AT[2] - P.BOX[2] - 0.5, O = P.OWN, col = [0.27, 0.05, 0.035];
  // rows from the middle to the outline: the outline's own points drawn in towards the middle
  const c = [P.AT[0], P.AT[2]], n = O.length, rows = 14, id = []; for (let j = 0; j <= rows; j++) { const k = Math.sin(j / rows * Math.PI / 2), row = []; for (let i = 0; i < n; i++) { const x = mix(c[0], O[i][0], k), z = mix(c[1], O[i][1], k), d = max(0, P.inside(x, z)); row.push(j ? h.put([x, 1.5 * (1 - exp(-d / 0.9)) - 0.12, z], mul(col, 0.94 + 0.12 * Math.sin(x * 0.9 + 2 * Math.sin(z * 0.7))), { part: 0, wet: 0.35, rough: 0.5 }) : 0); } id.push(row); }
  const mid = h.put([c[0], 1.38, c[1]], col, { part: 0, wet: 0.35, rough: 0.5 }), low = O.map(p => h.put([p[0], -3, p[1]], mul(col, 0.3), { part: 0 })); let s = 0; for (let i = 0; i < n; i++) { const a = O[i], b = O[(i + 1) % n]; s -= a[0] * b[1] - b[0] * a[1]; }
  const q = (a, b, c2, d) => (s > 0 ? h.quad(a, d, c2, b) : h.quad(a, b, c2, d)); for (let i = 0; i < n; i++) { const k = (i + 1) % n; if (s > 0) h.tri(mid, id[1][i], id[1][k]); else h.tri(mid, id[1][k], id[1][i]); for (let j = 1; j < rows; j++) q(id[j][i], id[j][k], id[j + 1][k], id[j + 1][i]); q(id[rows][i], id[rows][k], low[k], low[i]); }
  const m = R.solid(F, h, 6, 0.4); m.thick.fill(1); m.thickMax = 1; return m;
}
