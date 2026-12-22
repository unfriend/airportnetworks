// A whole tree as a picture of itself (`park.trees`, 1024 x 512), for all that stand further off than about a hundred metres: six
// columns (two chestnuts, a lime, a poplar, a grove of five crowns, a shrub), three rows (seen from 6, 30 and 62 degrees up).
// Each is the tree of park-tree.mjs, with all its leaves, drawn here as a camera far away would see it. Not its colours are kept
// but its light: how much of a sun on the left reaches each leaf (red), of a sun on the right (green), of the sky (blue), each times the leaf's
// own tone; so one picture is right wherever the tree stands and whichever way you look. Alpha: nothing outside; inside, a number a
// clump of leaves (0.4 to 0.9; the wood 1, which the drawing makes brown), so that a tree comes, goes or turns to its next picture clump by clump, never all at once and never see-through.
import { TAU, add, mad, norm, dot, clamp, smooth, rng, lin } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { plan, tree, LEVELS } from './park-tree.mjs';
import { leafPicture } from './park-leaf.mjs';

export const CARD = { w: 1024, h: 512, cell: 170, up: [6, 30, 62] };
// what a column shows: trees at (east, north) round the middle, how wide the picture is in metres, how high over the ground its middle lies
const one = (kind, seed, wide, mid) => ({ list: [[kind, seed, 0, 0, 1, 0]], wide, mid });
export const COLUMN = {
  a: one('chestnut', 21, 20, 8.7), a2: one('chestnut', 47, 20, 8.7), b: one('lime', 8, 21.5, 9.8), c: one('poplar', 4, 26, 12),
  grove: { list: [['chestnut', 47, -9, 2, 1, 1], ['lime', 8, 0, 8, 0.95, 2], ['chestnut', 21, 8, 1, 0.94, 3.6], ['lime', 8, -3, -7, 0.82, 4], ['poplar', 4, 4, 6, 0.86, 5], ['chestnut', 21, 5.5, -8, 0.78, 0.4]], wide: 38, mid: 11 },
  shrub: one('shrub', 3, 5.2, 1.25),
};
export const KEYS = Object.keys(COLUMN), HIGH = 32 * Math.PI / 180, SS = 4;
const SUNS = [-1, 1].map(s => [s * Math.cos(HIGH), Math.sin(HIGH), 0]);
let made = null;
export function cards() {
  if (made) return made; const { w, h, cell } = CARD, leaf = leafPicture(), out = new Float32Array(4 * w * h), W = cell * SS;
  for (let i = 0; i < w * h; i++) { out[4 * i] = 0.2; out[4 * i + 1] = 0.2; out[4 * i + 2] = 0.3; }
  KEYS.forEach((key, column) => {
    const q = COLUMN[key], r = rng(column + 5), T = q.list.map(([kind, seed, e, n, s, yaw]) => { const c = Math.cos(yaw), d = Math.sin(yaw), back = v => [v[0] * c - v[2] * d, v[1], v[0] * d + v[2] * c], P = plan(kind, seed), m = tree(P, { ...LEVELS[kind === 'shrub' ? 'bush' : 'bake'], suns: SUNS.map(back) }), C0 = lin(P.K.col), rank = P.C.map(() => r()), lum = v => 0.3 * v[0] + 0.6 * v[1] + 0.1 * v[2]; return { m, e, n, s, c, d, rank, base: lum(C0), lum }; });
    CARD.up.forEach((deg, row) => {
      const el = deg * Math.PI / 180, V = [0, Math.sin(el), Math.cos(el)], R = [1, 0, 0], Up = [0, Math.cos(el), -Math.sin(el)], Z = new Float32Array(W * W).fill(-1e9), C = new Float32Array(4 * W * W), k = W / q.wide;
      for (const t of T) {
        const m = t.m, X = m.extra, turn = v => [v[0] * t.c + v[2] * t.d, v[1], -v[0] * t.d + v[2] * t.c], N = m.pos.length / 3, S = new Float32Array(3 * N), L = new Float32Array(3 * N), D = new Float32Array(N);
        for (let i = 0; i < N; i++) {
          const p = turn([m.pos[3 * i] * t.s, m.pos[3 * i + 1] * t.s, m.pos[3 * i + 2] * t.s]), g = [p[0] + t.e, p[1] - q.mid, p[2] - t.n], n = turn([m.nrm[3 * i], m.nrm[3 * i + 1], m.nrm[3 * i + 2]]);
          S[3 * i] = W / 2 + dot(g, R) * k; S[3 * i + 1] = W / 2 - dot(g, Up) * k; S[3 * i + 2] = dot(g, V);
          const tone = Math.min(2.2, t.lum([m.col[3 * i], m.col[3 * i + 1], m.col[3 * i + 2]]) / t.base), leafy = m.kind[4 * i] === 2, [vis] = X[i];
          SUNS.forEach((s, j) => { const nl = dot(n, s); L[3 * i + j] = tone * vis[j] * clamp(0.22 + 0.78 * nl) * (leafy ? 1 : 0.5) + (leafy ? 0.12 * tone * vis[j] : 0); }); L[3 * i + 2] = tone * m.ao[i] * (leafy ? 1 : 0.5);
          const f = X[i][2]; D[i] = f ? smooth(0.10, 0.34, Math.abs(dot(turn(f), V))) : 1;
        }
        for (let b = 0; b < m.idx.length; b += 3) {
          const [i, j, l] = [m.idx[b], m.idx[b + 1], m.idx[b + 2]], ax = S[3 * i], ay = S[3 * i + 1], bx = S[3 * j], by = S[3 * j + 1], cx = S[3 * l], cy = S[3 * l + 1], den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-6) continue;
          const leafy = m.kind[4 * i] === 2, cut = 1.1 - 0.68 * D[i], x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(W - 1, Math.ceil(Math.max(ay, by, cy))), rank = leafy ? t.rank[X[i][1]] : 1;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const px = x + 0.5, py = y + 0.5, u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, o = 1 - u - v; if (u < 0 || v < 0 || o < 0) continue;
            const z = u * S[3 * i + 2] + v * S[3 * j + 2] + o * S[3 * l + 2], at = y * W + x; if (z <= Z[at]) continue;
            const tu = u * m.uv[2 * i] + v * m.uv[2 * j] + o * m.uv[2 * l], tv = u * m.uv[2 * i + 1] + v * m.uv[2 * j + 1] + o * m.uv[2 * l + 1], tx = Math.min(leaf.h - 1, Math.floor(tv * leaf.h)) * leaf.w + Math.min(leaf.w - 1, Math.floor(tu * leaf.w)); if (leafy && leaf.A[tx] < cut) continue;
            Z[at] = z; const g = leaf.C[3 * tx + 1], tone = g * (0.6 + 2.8 * g); for (let c = 0; c < 3; c++) C[4 * at + c] = tone * (u * L[3 * i + c] + v * L[3 * j + c] + o * L[3 * l + c]); C[4 * at + 3] = leafy ? 0.40 + 0.50 * rank : 1;
          }
        }
      }
      // down to the cell; where nothing is, the mean of what is near, so no dark rim is drawn in
      const mean = [0, 0, 0]; let all = 0; for (let i = 0; i < W * W; i++) if (C[4 * i + 3]) { all++; for (let c = 0; c < 3; c++) mean[c] += C[4 * i + c]; } for (let c = 0; c < 3; c++) mean[c] /= all || 1;
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) { const s = [0, 0, 0, 0]; let n = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const a = 4 * ((y * SS + j) * W + x * SS + i); if (C[a + 3]) { n++; for (let c = 0; c < 4; c++) s[c] += C[a + c]; } } const o = 4 * ((row * cell + y) * w + column * cell + x), rim = x < 2 || y < 2 || x > cell - 3 || y > cell - 3; for (let c = 0; c < 3; c++) out[o + c] = clamp(0.7 * (n ? (s[c] + mean[c] * 0.5) / (n + 0.5) : mean[c])); out[o + 3] = rim ? 0 : s[3] / (SS * SS); }
    });
  });
  return (made = out);
}
// the thing drawn: two flat squares, one a picture, about the tree's middle; sets/park.js turns them to you. A unit wide
export function flat() { const P = [], K = [], I = [], uv = []; for (const q of [0, 1]) { const b = P.length / 3; for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { P.push(x, y, 0.001 * q); uv.push(x + 0.5, 0.5 - y); K.push(5, 0, q, 0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); } const n = P.length / 3, m = mesh(P, I, { nrm: Array(n).fill([0, 0, 1]).flat(), uv: Float32Array.from(uv), col: Array(3 * n).fill(1), kind: K }); m.thick.fill(1); m.sun.fill(1); m.ao.fill(1); m.rough.fill(1); m.thickMax = 1; return m; }
void TAU; void add; void mad; void norm;
