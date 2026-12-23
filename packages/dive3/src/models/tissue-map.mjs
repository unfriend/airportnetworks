// The pictures of tissue.mjs: the pattern of our own lobule, laid out flat, and under it the three that all others wear, unrolled
// (across: once round the lobule, a 0 to 8; down: from the middle of the vein to the border, v 0 to 1). Distances and slopes, not
// painted light, so that an edge is worked out for each pixel and stays sharp however near one comes (sets/lobule.js reads them):
//   lob.slope  red, green: the slope of the cells' cushions and of the channels' banks (for ours along x and z, for the others
//              outwards and round), 1/SLOPE of it; blue: the way to the nearest trunk or branch; alpha: d, the way to the nearest channel's edge (D0 to D1 um)
//   lob.plan   half as large. Red, green: the cells as a tint (half: none): each a little lighter or darker, a paler rim, a darker
//              groove, a nucleus or two; in the channels the blood's cells; blue: where the cells stand as solids (tissue-block.mjs), 1 at the focus to 0.5 at 280 um, one number a cell: the order they rise in; alpha: d again
import { pieces } from './tissue-block.mjs';
import { place, where, ownNet, srcNet, measure, field, borderHalf, rise, solid, V0, SIDES, DEEP } from './tissue-plan.mjs';
export const D0 = -8, D1 = 24, W = 1024, OWN = 1024, EACH = 256, H = OWN + 3 * EACH, BOX = [-928, -585, 1180], SLOPE = 1.25;   // (BOX: where our own picture begins and how wide it is, um)
const { min, max, hypot, floor, sin, cos, sqrt, exp } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
// everything at one place of a lobule: depth, distances, tint
function look(L, M, own, nn, seed) {
  const S = own ? new Set([...solid().keys()].filter(w => !w || pieces(w).length)) : null, n = own ? ownNet() : null, R1 = a => { const e = place(L, a, 1); return hypot(e[0] - L.m[0], e[1] - L.m[1]); };
  return (p, a, v) => {
    const w = 65 * L.vein, r = hypot(p[0] - L.m[0], p[1] - L.m[1]), deepIn = v < V0 + 0.008, q0 = deepIn ? place(L, a, V0 + 0.012) : p, c = M.chan(...q0), g = M.cell(...q0), rim = (1 - min(v, 1)) / (1 - V0) * (R1(a) - w) - borderHalf(a, own), h = max(3 - Math.abs(c.d - rim), 0) / 3;
    let d = min(c.d, rim) - h * h * 0.75, m = min(c.m, rim); if (deepIn) { const t = smooth(1, 0.35, r / w); const k = smooth(0.95, 0.6, r / w); d += (20 - d) * k; m += (20 - m) * k; }
    const q = deepIn ? max(0, d) : g.w < 0 ? max(0, min(d, 4)) : min(M.inside(g.w, ...q0), d < 0 ? d : 99), e = max(0, q);
    // (depth: a cushion, its bank, the channel's round bottom)
    const y = q > 0 ? rise(q) : rise(0) + (DEEP - rise(0)) * smooth(0, 2.4, -min(q, d < 0 ? d : q)) + (d < -2 ? 0.7 * smooth(-1.5, -4.5, d) : 0);
    // the tint
    const far = smooth(0.97, 0.8, v), C = M.cells[g.w] || [1e9, 0], id = g.w + seed, two = hash(id, 5) < 0.25, t = hash(id, 6) * 6.283, o = two ? 3.9 : 3.4 * hash(id, 8), rn = (two ? 3 : 3.4 + 0.7 * hash(id, 7)), wob = 1 + 0.1 * nn(p[0] / 5, p[1] / 5, 3);
    const n1 = hypot(p[0] - C[0] - o * cos(t), p[1] - C[1] - o * sin(t)) / wob, n2 = two ? hypot(p[0] - C[0] + o * cos(t), p[1] - C[1] + o * sin(t)) / wob : 99, nuc = deepIn || hash(id, 13) < 0.18 ? 0 : smooth(rn + 1.1, rn - 1.1, min(n1, n2)) * smooth(2.5, 4.5, e) * (0.55 + 0.45 * hash(id, 14));
    let v0 = (1 + 0.34 * (hash(id, 9) - 0.5) * far) * (0.94 + 0.12 * nn(p[0] / 4, p[1] / 4, 8) * far + 0.10 * nn(p[0] / 1.6, p[1] / 1.6, 12)) * (0.93 + 0.30 * exp(-(((e - 2.1) / 1.6) ** 2)) - 0.45 * exp(-((e / 0.75) ** 2)));
    let cool = 1 - 0.66 * smooth(2.0, 0.1, q > 0 ? e : 0);   // (the banks are red, not grey)
    if (deepIn) cool = 1; if (deepIn) v0 = 0.95 - 0.35 * smooth(1, 0.5, r / w); const hue = 0.06 * (hash(id, 10) - 0.5) * far;
    let R = v0 * (1 + hue) * (1 - 0.34 * nuc), G = v0 * cool * (1 - hue) * (1 - 0.6 * nuc);
    // (in the channels: darker along the banks; the red cells, one behind the other)
    const inC = smooth(0.5, -0.5, d); if (inC > 0) { const fr = c.f / 11.5 + hash(floor(c.f / 260), 2 + seed), u = (fr - floor(fr) - 0.5) * 11.5, k = hypot(u, max(0, d + 4.8) * 1.15), dot = deepIn ? 0 : smooth(4.1, 3.0, k) * (hash(floor(fr), 4 + seed) < 0.8 ? 1 : 0) * (0.7 + 0.3 * smooth(0.8, 2.6, k)), b = (0.55 + 0.35 * smooth(0, -3.4, d)) * (0.9 + 0.75 * dot); R += (b - R) * inC; G += (b - G) * inC; }
    return { y, d, m, R, G, mask: S && S.has(g.w) && !deepIn ? 1 - 0.5 * min(1, hypot(...n.cells[g.w]) / 280) : 0 };
  };
}
export function maps(F) {
  const nn = F.noise3(9), b8 = x => Math.round(255 * clamp(x)), Y = new Float32Array(W * H), D = new Float32Array(W * H), Mt = new Float32Array(W * H), C = new Float32Array(3 * W * H), Px = new Float32Array(2 * W * H);
  const fill = (y0, h, own, L, M, at, seed) => { const f = look(L, M, own, nn, seed); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const [p, a, v] = at(x, y), o = f(p, a, v), i = (y0 + y) * W + x; Y[i] = o.y; D[i] = o.d; Mt[i] = o.m; C[3 * i] = o.R; C[3 * i + 1] = o.G; C[3 * i + 2] = o.mask; Px[2 * i] = p[0]; Px[2 * i + 1] = p[1]; } };
  { const L = field().lob[0], M = measure(ownNet()); fill(0, OWN, true, L, M, (x, y) => { let p = [BOX[0] + (x + 0.5) / W * BOX[2], BOX[1] + (y + 0.5) / OWN * BOX[2]]; const [a, v] = where(L, p); if (v > 1) p = place(L, a, 1); return [p, a, min(v, 1)]; }, 0); }
  // (the others: the second lies head to tail with the first, so that far off, where a picture's rows run into each other, like meets like)
  for (let k = 0; k < 3; k++) { const s = srcNet(k), M = measure(s); fill(OWN + k * EACH, EACH, false, s.L, M, (x, y) => { const a = (x + 0.5) / W * SIDES, v = k & 1 ? (y + 0.5) / EACH : 1 - (y + 0.5) / EACH; return [place(s.L, a, v), a, v]; }, 1000 * (k + 1)); }
  const slope = { w: W, h: H, data: new Uint8Array(4 * W * H), alpha: true }, plan = { w: W / 2, h: H / 2, data: new Uint8Array(W * H), alpha: true };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, own = y < OWN, k = own ? 0 : floor((y - OWN) / EACH), lo = own ? 0 : OWN + k * EACH, hi = own ? OWN - 1 : lo + EACH - 1, wrap = !own, x0 = y * W + (wrap ? (x + W - 1) % W : max(0, x - 1)), x1 = y * W + (wrap ? (x + 1) % W : min(W - 1, x + 1)), y0 = max(lo, y - 1) * W + x, y1 = min(hi, y + 1) * W + x, len = (a, b) => hypot(Px[2 * a] - Px[2 * b], Px[2 * a + 1] - Px[2 * b + 1]) || 1;
    // (for ours x and z; for the others outwards and round, the way v and a grow)
    let gx = (Y[x1] - Y[x0]) / len(x0, x1), gy = (Y[y1] - Y[y0]) / len(y0, y1); if (!own) { const t = gx; gx = k & 1 ? gy : -gy; gy = t; } const l = hypot(gx, gy), q = l > SLOPE ? SLOPE / l : 1; gx *= q; gy *= q;
    slope.data[4 * i] = b8(0.5 + 0.5 * gx / SLOPE); slope.data[4 * i + 1] = b8(0.5 + 0.5 * gy / SLOPE); slope.data[4 * i + 2] = b8((Mt[i] - D0) / (D1 - D0)); slope.data[4 * i + 3] = b8((D[i] - D0) / (D1 - D0));
  }
  for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const I = [0, 1, W, W + 1].map(o => 2 * y * W + 2 * x + o), av = f => I.reduce((s, i) => s + f(i), 0) / 4, k = 4 * (y * W / 2 + x); plan.data[k] = b8(0.5 * av(i => C[3 * i])); plan.data[k + 1] = b8(0.5 * av(i => C[3 * i + 1])); plan.data[k + 2] = b8(av(i => C[3 * i + 2])); plan.data[k + 3] = b8((av(i => D[i]) - D0) / (D1 - D0)); }
  return { plan, slope };
}
void sqrt;
