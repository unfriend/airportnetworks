// The pictures of tissue.mjs: the pattern of our own lobule, laid out flat, and under it the three that all others wear, unrolled
// (across: once round the lobule, a 0 to 8; down: from the middle of the vein to the border, v 0 to 1). Distances and slopes, not
// painted light, so that an edge is worked out for each pixel and stays sharp however near one comes (sets/lobule.js reads them):
//   lob.slope  red, green: the slope of the cells' cushions and of the channels' banks (for ours along x and z, for the others
//              outwards and round), 1/SLOPE of it; blue: the way to the nearest trunk or branch; alpha: d, the way to the nearest channel's edge (D0 to D1 um)
//   lob.plan   half as large. Red, green: the cells as a tint (half: none): each a little lighter or darker, a paler rim, a darker
//              groove, a nucleus or two; in the channels the blood's cells; blue: where the cells stand as solids (tissue-block.mjs), 1 at the focus to 0.5 at 280 um, one number a cell: the order they rise in; alpha: d again
import { pieces } from './tissue-block.mjs';
import { offTree } from './tissue-tree.mjs';
import { place, where, ownNet, srcNet, measure, field, rise, solid, V0, SIDES, DEEP } from './tissue-plan.mjs';
export const D0 = -8, D1 = 24, W = 1024, OWN = 1024, EACH = 256, H = OWN + 3 * EACH, BOX = [-928, -585, 1180], SLOPE = 1.25;   // (BOX: where our own picture begins and how wide it is, um)
const { min, max, hypot, floor, sin, cos, sqrt, exp } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
// the net as the pictures show it: a channel begins as nothing some way in from the border, each at its own place, and widens on its way to the
// vein, a trunk most; of the cross links beyond our cell's neighbours less than half are left, and thin ones. So the rims are soft and quiet, and no two
// lobules' channels end on one line. [x, z, half, flow]: half goes under nothing at the ends, which draws them to a point
// (where cells stand as solids, cells.mjs, their channels are drawn as they are)
function dress(n, own) {
  const S = own ? [...solid().keys()].map(w => n.cells[w]) : [], near = p => { let d = 1e9; for (const c of S) d = min(d, hypot(c[0] - p[0], c[1] - p[1])); return smooth(48, 24, d); }, lines = n.lines.map((l, k) => {
    const s0 = l.pts[0][3], cut = (14 + 72 * hash(k, 7)) * (l.order === 0 ? 0.5 : 1), end = [5.4, 4.5, 3.4][l.order];
    // (short pieces, so that the taper is smooth)
    const P = []; l.pts.forEach((p, i) => { const q = l.pts[i + 1]; P.push(p); if (q) for (let h = 1, m = Math.ceil((q[3] - p[3]) / 14); h < m; h++) P.push(p.map((x, c) => x + (q[c] - x) * h / m)); });
    return { ...l, pts: P.map(p => { const s = p[3] - s0, w = (end * smooth(cut * 0.4, cut + 250, s) + 4.1 * smooth(cut * 0.72, cut * 0.95, s) - 2.2) * (0.9 + 0.2 * sin(p[3] / 23 + k * 2.4) * sin(p[3] / 61 + k)), g = near(p); return [p[0], p[1], w + (p[2] - w) * g, p[3]]; }) };
  }), links = n.links.filter((l, k) => near(l.pts[0]) > 0 || hash(k, 17) < 0.42).map(l => ({ ...l, pts: l.pts.map(p => { const g = near(p); return [p[0], p[1], 2.3 + (p[2] - 2.3) * g, p[3]]; }) }));
  return { ...n, lines, links };
}
// how far to the nearest of the greater channels' edges: trunks, and trunks and branches; up to 200 um
function great(n) {
  const G = new Map(), B = 80, S = []; for (const l of n.lines) if (l.order < 2) for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], s = { a, b, o: l.order }; const seen = new Set(); for (const t of [0, 0.5, 1]) seen.add(floor((a[0] + (b[0] - a[0]) * t) / B) * 8192 + floor((a[1] + (b[1] - a[1]) * t) / B)); for (const q of seen) { if (!G.has(q)) G.set(q, []); G.get(q).push(s); } S.push(s); }
  return (x, z) => { const i = floor(x / B), j = floor(z / B); let a = 200, b = 200; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const s of G.get((i + p) * 8192 + j + q) || []) { const ax = s.a[0], az = s.a[1], ux = s.b[0] - ax, uz = s.b[1] - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), w = s.a[2] + (s.b[2] - s.a[2]) * t, e = hypot(x - ax - ux * t, z - az - uz * t) - w + 3 * smooth(3, 0, w); if (e < b) b = e; if (!s.o && e < a) a = e; } return [max(0, a), max(0, b)]; };
}
// a tint is a colour over the cells' own (WALL), red and green; blue lies between them (sets/lobule.js). RIM: the quiet pale rim; MID: round the vein; RED: beside a great channel
const tintOf = (F, h) => { const a = F.lin(h), b = F.lin(WALL); return [a[0] / b[0], (a[1] / b[1] + a[2] / b[2]) / 2]; };
export const WALL = '#ab5c5c', RIM = [1.18, 1.34], MID = '#7f3a3d', RED = '#741822';
// everything at one place of a lobule: depth, distances, tint
function look(F, L, M, own, nn, seed, n) {
  const S = own ? new Set([...solid().keys()].filter(w => !w || pieces(w).length)) : null, big = great(n), T = { rim: RIM, mid: tintOf(F, MID), red: tintOf(F, RED), lip: [1.12, 1.3], wall: tintOf(F, '#7d353a'), hole: tintOf(F, '#33080f') }, mixt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (p, a, v) => {
    const w = 65 * L.vein, r = hypot(p[0] - L.m[0], p[1] - L.m[1]), deepIn = v < V0 + 0.008, q0 = deepIn ? place(L, a, V0 + 0.012) : p, c = M.chan(...q0), g = M.cell(...q0), near = own ? smooth(230, 120, hypot(...p)) : 0;
    let d = c.d; const [m0, m1] = big(...q0); if (deepIn) d += (20 - d) * smooth(0.95, 0.6, r / w);
    const q = deepIn ? max(0, d) : g.w < 0 ? max(0, min(d, 4)) : min(M.inside(g.w, ...q0), d < 0 ? d : 99), e = max(0, q);
    // (depth: a cell's cushion, its bank, the channel's round bottom; and the plates between the greater channels as soft ribs)
    const rib = deepIn ? 0 : (9 * exp(-m0 / 21) + 6 * exp(-m1 / 12)) * (1 - 0.7 * near) * smooth(1, 0.85, v);
    const y = rib + (q > 0 ? rise(q) : rise(0) + (DEEP - rise(0)) * smooth(0, 2.4, -min(q, d < 0 ? d : q)) + (d < -2 ? 0.7 * smooth(-1.5, -4.5, d) : 0));
    // the tint: the zones first, uneven, then each cell's own
    const far = smooth(1, 0.86, v), C = M.cells[g.w] || [1e9, 0], id = g.w + seed, two = hash(id, 5) < 0.25, t = hash(id, 6) * 6.283, o = two ? 3.9 : 3.4 * hash(id, 8), rn = (two ? 3 : 3.4 + 0.7 * hash(id, 7)), wob = 1 + 0.1 * nn(p[0] / 5, p[1] / 5, 3), slow = nn(p[0] / 170, p[1] / 170, 21), mid = nn(p[0] / 60, p[1] / 60, 23);
    let z = mixt([1, 1], T.rim, (0.74 + 0.3 * slow) * smooth(0.72 + 0.14 * slow + 0.06 * mid, 1.02, v)); z = mixt(z, T.mid, 0.8 * smooth(0.50 + 0.12 * slow, 0.1, v)); z = mixt(z, T.red, (1 - 0.6 * near) * clamp(0.26 * exp(-m0 / 24) + 0.17 * exp(-m1 / 13)));
    const n1 = hypot(p[0] - C[0] - o * cos(t), p[1] - C[1] - o * sin(t)) / wob, n2 = two ? hypot(p[0] - C[0] + o * cos(t), p[1] - C[1] + o * sin(t)) / wob : 99, nuc = deepIn || hash(id, 13) < 0.18 ? 0 : smooth(rn + 1.1, rn - 1.1, min(n1, n2)) * smooth(2.5, 4.5, e) * (0.55 + 0.45 * hash(id, 14));
    const v0 = (1 + 0.30 * (hash(id, 9) - 0.5) * far) * (1 + 0.07 * nn(p[0] / 4, p[1] / 4, 8) + 0.05 * nn(p[0] / 1.6, p[1] / 1.6, 12) + 0.05 * mid) * (0.97 + 0.24 * exp(-(((e - 2.1) / 1.6) ** 2)) - 0.34 * exp(-((e / 0.75) ** 2)));
    const cool = 1 - 0.28 * smooth(2.0, 0.1, q > 0 ? e : 0), hue = 0.06 * (hash(id, 10) - 0.5) * far;   // (the banks are red, neither grey nor violet: blue goes with red)
    let R = z[0] * v0 * (1 + hue) * (1 - 0.34 * nuc), G = z[1] * v0 * cool * (1 - hue) * (1 - 0.6 * nuc);
    // (the vein: a pale lip, a red wall, dark in the depth)
    { const x = r / w, k = smooth(1.34, 1.04, x) * 0.75; if (k > 0) { let u = T.lip; if (x < 1) { u = mixt(T.lip, T.wall, smooth(1, 0.9, x)); u = mixt(u, T.hole, smooth(0.92, 0.6, x)); } const s = x < 1 ? 0.75 + 0.25 * smooth(1, 0.9, x) : k; R += (u[0] - R) * s; G += (u[1] - G) * s; } }
    // (in the channels: darker along the banks; the red cells, one behind the other)
    const inC = smooth(0.5, -0.5, d); if (inC > 0) { const fr = c.f / 11.5 + hash(floor(c.f / 260), 2 + seed), u = (fr - floor(fr) - 0.5) * 11.5, k = hypot(u, max(0, d + 4.8) * 1.15), dot = deepIn ? 0 : smooth(4.1, 3.0, k) * (hash(floor(fr), 4 + seed) < 0.8 ? 1 : 0) * (0.7 + 0.3 * smooth(0.8, 2.6, k)), b = (0.60 + 0.35 * smooth(0, -3.4, d)) * (0.94 + 0.6 * dot); R += (b - R) * inC; G += (b - G) * inC; }
    return { y, d, R, G, mask: S && S.has(g.w) && !deepIn ? 1 - 0.5 * min(1, hypot(...n.cells[g.w]) / 280) : 0 };
  };
}
export function maps(F) {
  const nn = F.noise3(9), b8 = x => Math.round(255 * clamp(x)), Y = new Float32Array(W * H), D = new Float32Array(W * H), C = new Float32Array(3 * W * H), Px = new Float32Array(2 * W * H);
  const fill = (y0, h, own, L, n, at, seed) => { const f = look(F, L, measure(n), own, nn, seed, n); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const [p, a, v] = at(x, y), o = f(p, a, v), i = (y0 + y) * W + x; Y[i] = o.y; D[i] = o.d; C[3 * i] = o.R; C[3 * i + 1] = o.G; C[3 * i + 2] = o.mask; Px[2 * i] = p[0]; Px[2 * i + 1] = p[1]; } };
  { const L = field().lob[0]; fill(0, OWN, true, L, dress(ownNet(), true), (x, y) => { let p = [BOX[0] + (x + 0.5) / W * BOX[2], BOX[1] + (y + 0.5) / OWN * BOX[2]]; const [a, v] = where(L, p); if (v > 1) p = place(L, a, 1); return [p, a, min(v, 1)]; }, 0); }
  // (the others: the second lies head to tail with the first, so that far off, where a picture's rows run into each other, like meets like)
  for (let k = 0; k < 3; k++) { const s = srcNet(k); fill(OWN + k * EACH, EACH, false, s.L, dress(s, false), (x, y) => { const a = (x + 0.5) / W * SIDES, v = k & 1 ? (y + 0.5) / EACH : 1 - (y + 0.5) / EACH; return [place(s.L, a, v), a, v]; }, 1000 * (k + 1)); }
  const slope = { w: W, h: H, data: new Uint8Array(4 * W * H), alpha: true }, plan = { w: W / 2, h: H / 2, data: new Uint8Array(W * H), alpha: true };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, own = y < OWN, k = own ? 0 : floor((y - OWN) / EACH), lo = own ? 0 : OWN + k * EACH, hi = own ? OWN - 1 : lo + EACH - 1, wrap = !own, x0 = y * W + (wrap ? (x + W - 1) % W : max(0, x - 1)), x1 = y * W + (wrap ? (x + 1) % W : min(W - 1, x + 1)), y0 = max(lo, y - 1) * W + x, y1 = min(hi, y + 1) * W + x, len = (a, b) => hypot(Px[2 * a] - Px[2 * b], Px[2 * a + 1] - Px[2 * b + 1]) || 1;
    // (for ours x and z; for the others outwards and round, the way v and a grow)
    let gx = (Y[x1] - Y[x0]) / len(x0, x1), gy = (Y[y1] - Y[y0]) / len(y0, y1); if (!own) { const t = gx; gx = k & 1 ? gy : -gy; gy = t; } const l = hypot(gx, gy), q = l > SLOPE ? SLOPE / l : 1; gx *= q; gy *= q;
    slope.data[4 * i] = b8(0.5 + 0.5 * gx / SLOPE); slope.data[4 * i + 1] = b8(0.5 + 0.5 * gy / SLOPE); slope.data[4 * i + 2] = b8(0.5 - D[i] / max(1.2, 0.5 * (len(x0, x1) + len(y0, y1)) / 2)); slope.data[4 * i + 3] = b8((D[i] - D0) / (D1 - D0));
  }
  for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const I = [0, 1, W, W + 1].map(o => 2 * y * W + 2 * x + o), av = f => I.reduce((s, i) => s + f(i), 0) / 4, k = 4 * (y * W / 2 + x); plan.data[k] = b8(0.5 * av(i => C[3 * i])); plan.data[k + 1] = b8(0.5 * av(i => C[3 * i + 1])); plan.data[k + 2] = b8(av(i => C[3 * i + 2])); plan.data[k + 3] = b8((av(i => D[i]) - D0) / (D1 - D0)); }
  return { plan, slope };
}

// The vault (sets/lobule.js): what is dimly seen over you between Z -2 and the cells, the same tissue from beneath and out of focus. N pixels wide, 12 mm of the plan far from
// our own lobule; its sides run into each other. sqrt colours, a half: as light as the air there
export function vault(F, N = 384) {
  const S = 12000, AT = [-9000, 7000], { lob } = field(), G = new Map(), B = 700, nn = F.noise3(63), sum = new Float32Array(3 * N * N), out = new Uint8Array(4 * N * N); for (const L of lob) { const k = floor(L.m[0] / B) * 4096 + floor(L.m[1] / B); if (!G.has(k)) G.set(k, []); G.get(k).push(L); }
  const one = (x, z) => { const i = floor(x / B), j = floor(z / B); for (let p = -2; p < 3; p++) for (let q = -2; q < 3; q++) for (const L of G.get((i + p) * 4096 + j + q) || []) { const [a, v] = where(L, [x, z]); if (v <= 1) return [a, v, L]; } return [0, 1, lob[1]]; };
  // (light where a lobule is thin, its rim; dark in its middle; faint rays between; wide vessels as shadows)
  const tone = (x, z) => { const [a, v, L] = one(x, z), t = 0.70 + 0.34 * smooth(0.3, 1, v) + 0.16 * (L.tone - 0.5) - 0.42 * smooth(0.22, 0.06, v) + 0.10 * nn(a * 5.2, 3 * L.tone, 1) * smooth(1, 0.7, v) * smooth(0.1, 0.3, v); return t * (1 + 0.6 * nn(x / 1700, z / 1700, 5)) * (1 - 0.55 * smooth(60, -40, offTree(x, z))); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (const [p, q] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) { const u = (x + p) / N, w = (y + q) / N, k = smooth(0.8, 1, u), l = smooth(0.8, 1, w), f = (a, b) => tone(AT[0] + a * S, AT[1] + b * S); let v = f(u, w); if (k > 0) v += (f(u - 1, w) - v) * k; if (l > 0) { let o = f(u, w - 1); if (k > 0) o += (f(u - 1, w - 1) - o) * k; v += (o - v) * l; } s += v / 4; } sum[y * N + x] = s; }
  // (out of focus: a round soft blur of two or three pixels)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, w = 0; for (let q = -5; q < 6; q++) for (let p = -5; p < 6; p++) { const g = exp(-(p * p + q * q) / 11); s += g * sum[((y + q + N) % N) * N + (x + p + N) % N]; w += g; } const v = Math.round(255 * clamp(0.5 * s / w)), i = 4 * (y * N + x); out[i] = out[i + 1] = out[i + 2] = v; out[i + 3] = 255; }
  return { w: N, h: N, data: out };
}
