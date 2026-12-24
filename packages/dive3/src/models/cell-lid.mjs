// The cell put together (S7): what stands still in it, sheets, tubes, Golgi stacks, the opened mitochondria, the crowded ground, as one piece in two sizes, near and far
// (cell-room.mjs, cell-open.mjs); and the lists of all that is round (`rounds`): the closed mitochondria, lysosomes, peroxisomes, fat, coated bubbles, the sugar's rosettes, which
// sets/cell.js shapes on the card, each as fine as the eye needs it. Thousandths of a millimetre from the focus
import { mix, clamp, smooth, oct, unoct, rng, noise3, TAU } from '../../../../tools/forms/math.mjs';
import * as P from './cell-place.mjs';
import * as R from './cell-room.mjs';
import { hue } from './cell-loaf.mjs';
import { open, grains } from './cell-open.mjs';

const { hypot, max, min } = Math, n1 = noise3(19);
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
// the nucleus as it lies under the lid (it rides up there with the cell until the lid has come down; then the nucleus's own set has it, a hair larger)
const dome = F => F.paint(F.loft({ rows: 7, sides: 26, at: (t, a) => { const q = Math.PI * 0.44 * t, r = P.NR - 0.03; return [P.NUC[0] + r * Math.sin(q) * Math.cos(a), P.NUC[1] + r * Math.cos(q), P.NUC[2] + r * Math.sin(q) * Math.sin(a)]; } }), () => ({ col: F.lin('#8f78c6'), rough: 0.6, wet: 0.2, part: 10, grain: 6, strength: 0.4 }));
export function room(F, far, say) {
  const L = [], note = (n, m) => { const k = (Array.isArray(m) ? m : [m]).filter(Boolean); if (say) say.push(n + ' ' + k.reduce((s, q) => s + F.tris(q), 0)); L.push(...k); };
  note('sheets', R.sheets(F, far)); note('golgi', R.golgi(F, far)); note('net', R.net(F, far)); note('ground', R.ground(F, far)); note('opened', P.mito().filter(b => b.open && (far || hypot(b.at[0], b.at[2]) < R.MOST + b.H)).map(b => open(F, b, far))); note('dome', dome(F));
  for (const m of L) { const n = F.count(m); if (!m.uv) m.uv = new Float32Array(2 * n); if (!m.ao) m.ao = new Float32Array(n).fill(1); if (!m.sun) m.sun = new Float32Array(n).fill(1); for (const k of ['cut', 'tan', 'ring', 'map', 'pig']) delete m[k]; }
  const m = F.merge(L), n = F.count(m); m.thick = new Float32Array(n).fill(1); m.thickMax = 1; return small(F, m, 4, 1);
}
// ---- all that is round: `big`, a row each: x, y, z, its girth, how it is turned (a quaternion from x, y, z to along, up, across), half its line, the three bends, kind, seed, tone (three, linear);
// `small`: x, y, z, r, kind, seed ----
export const turned = (X, Y, Z) => { const m = [X[0], Y[0], Z[0], X[1], Y[1], Z[1], X[2], Y[2], Z[2]], t = m[0] + m[4] + m[8]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; } else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; } else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; } else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; } return q; };
export function rounds(F) {
  const K = P.KIND, big = [], small = [], Q = rng(404), tone = { [K.lyso]: F.lin('#7c3c66'), [K.perox]: F.lin('#7f8a74'), [K.fat]: F.lin('#e8c56c') }, E = P.sheets();
  for (const b of P.mito()) if (!b.open) big.push([...b.at, b.r, ...turned(b.A, b.U, b.S), b.h, b.bow, b.ess, b.sag, b.kind, b.seed, ...(b.kind ? tone[b.kind].map(v => v * (.85 + .3 * b.seed)) : hue(b.seed))]);
  for (const s of P.FAT) { const N = P.lean(...s.at), X = F.norm([N[1], -N[0], 0]); big.push([s.at[0], P.top(...s.at) - .35 * s.r, s.at[1], s.r, ...turned(X, N, F.cross(X, N)), 0, 0, 0, 0, K.fat, .37 + .2 * s.r, ...tone[K.fat]]); }
  // coated and bare little bubbles: round the Golgi stacks, and here and there where no sheet stands
  for (const [x, y, z, r] of R.buds()) small.push([x, y, z, r, K.coat, Q()]);
  const any = () => [P.AT[0] + P.BOX[0] * (2 * Q() - 1), P.AT[2] + P.BOX[2] * (2 * Q() - 1)], cells = new Map(), key = (x, z) => Math.floor(x / .4) * 4096 + Math.floor(z / .4), clear = (x, z, r, gap) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of cells.get(key(x + .4 * i, z + .4 * j)) || []) if (hypot(s[0] - x, s[2] - z) < s[3] + r + gap) return false; return true; }, keep = s => { small.push(s); const k = key(s[0], s[2]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(s); };
  for (const s of small) { const k = key(s[0], s[2]); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(s); }
  for (let i = 0, k = 0; i < 60000 && k < 170; i++) { const [x, z] = any(), r = .034 + .03 * Q() ** 2; if (P.inside(x, z) < .5 || E.room(x, z) > .5 || E.off(x, z) < r + .03 || P.nucAway([x, P.top(x, z), z]) < .2 || !clear(x, z, r, .05)) continue; keep([x, P.top(x, z) - .02 - .1 * Q(), z, r, K.coat, Q()]); k++; }
  // sugar: rosettes in clouds, close in the middle of a patch and strewn out from it
  const field = (x, z) => P.SUGAR.reduce((m, s) => { const q = hypot(x - s.at[0], z - s.at[1]) / (s.r * (1 + .22 * n1(x * 1.1, 4, z * 1.1))); return max(m, q < 1 ? 1 : .45 * smooth(1.9, 1, q)); }, .62);
  // (a row is a whole rosette: sets/cell.js lays its grains out, tubeRuns)
  for (let i = 0; i < 60000; i++) { const [x, z] = any(), f = field(x, z); if (Q() > f || P.nearness(x, z) > 9.5) continue; const r = .054 + .024 * Q(); if (P.inside(x, z) < .5 || E.room(x, z) > .35 || E.off(x, z) < r + .02 || !clear(x, z, r, .010)) continue; keep([x, P.top(x, z) - .10 + .09 * n1(x * 1.7, 3, z * 1.7) + .07 * Q(), z, r, K.bead, Q()]); }
  for (const b of P.mito()) if (b.open && P.nearness(b.at[0], b.at[2]) < 7) for (const g of grains(b)) small.push([...g, 6, Q()]);
  for (const b of R.ribosomes(F)) small.push([...b.slice(0, 4), K.ribo, b[4] + .99 * Q()]);
  return { big, small };
}
