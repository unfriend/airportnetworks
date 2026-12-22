// The pictures of tissue.mjs: the pattern of our own lobule and of the one all others wear, unrolled. Across: once round the
// lobule (a, 0 to 8); down: from the middle of the vein to the border (v, 0 to 1), the shared pattern in the upper half, our own
// in the lower. Distances, not colours, so an edge is worked out for each pixel and stays sharp however near one comes
// (sets/lobule.js reads them):
//   lob.plan   the cells as a tint (half: none): each a little lighter or darker, a line between them, their nuclei, the blood's cells;
//              alpha d, the way to the nearest channel's edge (D0 to D1 um)
//   lob.slope  red, green: the slope of the channels' shoulders and of the cells' edges (outwards, round); blue: the way to the nearest trunk or branch (D0 to D1 um)
import { place, netOf, ownNet, srcNet, measure, field, borderHalf, V0, SIDES } from './tissue-plan.mjs';
export const D0 = -8, D1 = 24, N = 1024;
const { min, max, hypot, floor, sin, sqrt } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
const edgeAt = (L, a) => { const k = floor(a) % SIDES, f = a - floor(a), p = L.out[k], q = L.out[(k + 1) % SIDES]; return hypot(p[0] + (q[0] - p[0]) * f - L.m[0], p[1] + (q[1] - p[1]) * f - L.m[1]); };
export function maps(F) {
  const both = [srcNet(), ownNet()], Ls = [srcNet().L, field().lob[0]], nn = F.noise3(9);
  const plan = { w: N, h: N, data: new Uint8Array(4 * N * N), alpha: true }, slope = { w: N, h: N, data: new Uint8Array(4 * N * N) }, H = N / 2, b8 = x => Math.round(255 * clamp(x));
  both.forEach((net, half) => {
    const L = Ls[half], M = measure(net), D = new Float32Array(N * H), B = new Float32Array(N * H), P = new Float32Array(2 * N * H), m0 = L.m;
    for (let y = 0; y < H; y++) for (let x = 0; x < N; x++) {
      const a = (x + 0.5) / N * SIDES, v = (y + 0.5) / H, p = place(L, a, v), R = edgeAt(L, a), c = M.chan(p[0], p[1]), g = M.cell(p[0], p[1]), k = 4 * ((y + half * H) * N + x), rim = (1 - v) / (1 - V0) * (R - 65) - borderHalf(a);
      const j = smooth(0.94, 0.8, v), h = max(3 - Math.abs(c.d - rim), 0) / 3, d = min(c.d, rim) - h * h * 0.75, m = min(c.m, rim); D[y * N + x] = v < V0 + 0.006 ? 24 : d; B[y * N + x] = min(g.e, 6); P[2 * (y * N + x)] = p[0]; P[2 * (y * N + x) + 1] = p[1];
      const wob = 1 + 0.12 * nn(p[0] / 6, p[1] / 6, 3), two = hash(g.w, 5) < 0.3, q = M.cells[g.w] || [1e9, 0], t = hash(g.w, 6) * 6.28, o = two ? 4.2 : 1.6 * hash(g.w, 8), r = (two ? 3.3 : 3.9) * wob;
      const n1 = hypot(p[0] - q[0] - o * Math.cos(t), p[1] - q[1] - o * Math.sin(t)), n2 = two ? hypot(p[0] - q[0] + o * Math.cos(t), p[1] - q[1] + o * Math.sin(t)) : 99, nuc = smooth(r + 0.9, r - 0.9, min(n1, n2)) * (v > V0 + 0.02 && rim > 6 ? 1 : 0);
      const q0 = 0.5 * (1 + 0.36 * (hash(g.w, 9) - 0.5) * j) * (0.9 + 0.2 * nn(p[0] / 3, p[1] / 3, 8) * j) * (1 - 0.8 * smooth(2.3, 0.3, g.e) * (v > V0 + 0.01 ? 1 : 0)) * (0.8 + 0.2 * clamp(d / 5)), hue = 0.05 * (hash(g.w, 10) - 0.5) * j;
      // (in the channels: darker along the banks; the red cells, one behind the other)
      const fr = c.f / 12.5 + hash(floor(c.f / 260), 2), u = (fr - floor(fr) - 0.5) * 12.5, cellR = hypot(u, max(0, d + 5.2) * 1.3), rbc = smooth(3.9, 3.1, cellR) * (hash(floor(fr), 4) < 0.85 ? 1 : 0) * (0.72 + 0.28 * smooth(1, 2.6, cellR)), bank = 0.62 + 0.38 * smooth(0, -3, d), inC = smooth(0.4, -0.4, d) * (v > V0 + 0.006 ? 1 : 0);
      [q0 * (1 + hue), q0 * (1 - hue), q0].map((c, i) => c + (0.5 * bank * (0.78 + 0.75 * rbc) * (i ? 1 : 1) - c) * inC).forEach((c, i) => { plan.data[k + i] = b8(c + ([0.36, 0.2, 0.46][i] - c) * nuc * 0.75); }); plan.data[k + 3] = b8((D[y * N + x] - D0) / (D1 - D0));
      slope.data[k + 2] = b8(((v < V0 + 0.006 ? 24 : m) - D0) / (D1 - D0)); slope.data[k + 3] = 255;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, x0 = y * N + (x + N - 1) % N, x1 = y * N + (x + 1) % N, y0 = max(0, y - 1) * N + x, y1 = min(H - 1, y + 1) * N + x, X = P[2 * i] - m0[0], Z = P[2 * i + 1] - m0[1], r = hypot(X, Z) || 1, dt = hypot(P[2 * x1] - P[2 * x0], P[2 * x1 + 1] - P[2 * x0 + 1]) || 1, dr = hypot(P[2 * y1] - P[2 * y0], P[2 * y1 + 1] - P[2 * y0 + 1]) || 1, k = 4 * ((y + half * H) * N + x);
      let gr = (D[y1] - D[y0]) / dr, gt = (D[x1] - D[x0]) / dt; const l = max(1, hypot(gr, gt)), q = D[i] > 23 ? 0 : -0.62 * smooth(-3.2, 0, D[i]) * smooth(4.5, 0.6, D[i]); gr *= q; gt *= q;
      { const er = (B[y1] - B[y0]) / dr, et = (B[x1] - B[x0]) / dt, el = max(1, hypot(er, et)), w = -0.5 * smooth(3.4, 0.4, B[i]) * smooth(1, 4, D[i]) * (y > (V0 + 0.02) * H ? 1 : 0); gr += w * er / el * l; gt += w * et / el * l; } slope.data[k] = b8(0.5 + 0.5 * gr / l); slope.data[k + 1] = b8(0.5 + 0.5 * gt / l); void r;
    }
  });
  return { plan, slope };
}
