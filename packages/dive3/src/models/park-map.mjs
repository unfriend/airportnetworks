// What lies where in the park, read off the plan (park-plan-data.mjs) once: the paved ground cell by cell (half a metre), and the park's edge.
import { clamp } from '../../../../tools/forms/math.mjs';
import { read, west } from './park-plan.mjs';
export const PLAN = await read();
// how far from the spot the ground is the park's, by bearing: past it all is the city's (the same table as EDGE in city-place.mjs, which leaves this place free)
const EDGE = [[0, 640], [45, 660], [80, 900], [100, 985], [125, 985], [140, 800], [160, 560], [185, 500], [215, 480], [250, 500], [285, 590], [320, 640], [360, 640]], ease = t => t * t * (3 - 2 * t);
export const parkEdge = (e, n) => { const b = (Math.atan2(e, n) * 180 / Math.PI + 360) % 360; let i = 0; while (EDGE[i + 1][0] < b) i++; const [a, r] = EDGE[i], [c, s] = EDGE[i + 1]; return r + (s - r) * ease((b - a) / (c - a)); };
export const BOX = { e0: -632, n0: -665, e1: 1008, n1: 675 }, CELL = 0.5;
const W = Math.round((BOX.e1 - BOX.e0) / CELL), H = Math.round((BOX.n1 - BOX.n0) / CELL);
let map = null;
// 0: nothing; else the number of a way, counted from 1
export function cells() {
  if (map) return map; map = new Uint16Array(W * H);
  const fill = (R, v) => { const L = R.map(P => P.map(([e, n]) => [(e - BOX.e0) / CELL, (n - BOX.n0) / CELL])); let y0 = 1e9, y1 = -1e9; for (const p of L[0]) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(0, Math.ceil(y0 - 0.5)); y <= Math.min(H - 1, y1); y++) { const X = [], Y = y + 0.5; for (const P of L) for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > Y) !== (P[j][1] > Y)) X.push(P[i][0] + (Y - P[i][1]) / (P[j][1] - P[i][1]) * (P[j][0] - P[i][0])); X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - 0.5)); x <= Math.min(W - 1, X[k + 1] - 0.5); x++) map[y * W + x] = v; } };
  for (const k of ['r', 'a', 'b', 'g', 's']) PLAN.ways.forEach((w, i) => { if (w.k === k) fill(w.R, i + 1); }); return map;
}
export const way = (e, n) => { const x = Math.floor((e - BOX.e0) / CELL), y = Math.floor((n - BOX.n0) / CELL); if (x < 0 || y < 0 || x >= W || y >= H) return null; const v = cells()[y * W + x]; return v ? PLAN.ways[v - 1] : null; };
// the buildings: a grid of half metres again, how high the roof over each cell
let roofs = null;
export function roof(e, n) {
  if (!roofs) { roofs = new Uint8Array(W * H); for (const h of PLAN.houses) { const P = h.R[0], x = P.map(p => p[0]), y = P.map(p => p[1]); for (let j = Math.floor((Math.min(...y) - BOX.n0) / CELL); j <= (Math.max(...y) - BOX.n0) / CELL; j++) { const Y = BOX.n0 + (j + 0.5) * CELL, X = []; for (let i = 0, k = P.length - 1; i < P.length; k = i++) if ((P[i][1] > Y) !== (P[k][1] > Y)) X.push(P[i][0] + (Y - P[i][1]) / (P[k][1] - P[i][1]) * (P[k][0] - P[i][0])); X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) for (let i = Math.max(0, Math.ceil((X[k] - BOX.e0) / CELL - 0.5)); i <= Math.min(W - 1, (X[k + 1] - BOX.e0) / CELL - 0.5); i++) if (j >= 0 && j < H) roofs[j * W + i] = Math.min(255, Math.max(1, h.h * 4)); } } }
  const x = Math.floor((e - BOX.e0) / CELL), y = Math.floor((n - BOX.n0) / CELL); return x < 0 || y < 0 || x >= W || y >= H ? 0 : roofs[y * W + x] / 4;
}
export { west }; void clamp;
