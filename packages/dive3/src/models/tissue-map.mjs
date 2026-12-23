// The pictures of tissue.mjs: the pattern of our own lobule, laid out flat, and under it, side by side, the two that all others wear, each drawn round
// (a circle ROUND um wide about its vein; sets/lobule.js lays it into each outline, turned by any angle). Distances and slopes, not
// painted light, so that an edge is worked out for each pixel and stays sharp however near one comes:
//   lob.slope  red, green: the slope of the cells' cushions and of the channels' banks along x and z, 1/SLOPE of it; blue: how much of this place is
//              blood, which the smaller pictures average truly; alpha: d, the way to the nearest channel's edge (D0 to D1 um)
//   lob.plan   half as large. Red, green: the cells as a tint (half: none): each a little lighter or darker, a paler rim, a darker
//              groove, a nucleus or two; in the channels the blood's cells; blue: where the cells stand as solids (tissue-block.mjs), 1 at the focus to 0.5 at 280 um, one number a cell: the order they rise in; alpha: d again
import { pieces } from './tissue-block.mjs';
import { place, where, edgeAt, warp, ownNet, srcNet, measure, field, rise, solid, V0, VEIN, DEEP } from './tissue-plan.mjs';
export const D0 = -8, D1 = 24, W = 1024, OWN = 1024, EACH = 512, H = OWN + EACH, ROUND = 520, PX = 246 / ROUND, BOX = [-928, -585, 1180], SLOPE = 1.25;   // (BOX: where our own picture begins and how wide it is, um)
const { min, max, hypot, floor, sin, cos, sqrt, exp } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
// the net as the pictures show it: a channel begins as nothing some way in from the border, each at its own place, and widens on its way to the
// vein; of the cross links beyond our cell's neighbours a half are left, and thin ones. So the rims are soft and quiet, and no two
// lobules' channels end on one line. [x, z, half, flow]: half goes under nothing at the ends, which draws them to a point
// (where cells stand as solids, cells.mjs, their channels are drawn as they are)
function dress(n, own) {
  const S = own ? [...solid().keys()].map(w => n.cells[w]) : [], near = p => { let d = 1e9; for (const c of S) d = min(d, hypot(c[0] - p[0], c[1] - p[1])); return smooth(48, 24, d) * smooth(215, 140, hypot(p[0], p[1])); }, lines = n.lines.map((l, k) => {
    const s0 = l.pts[0][3], cut = (10 + 66 * hash(k, 7)) * (l.order === 0 ? 0.6 : 1), end = [4.9, 4.4, 3.9][l.order];
    // (short pieces, so that the taper is smooth)
    const P = []; l.pts.forEach((p, i) => { const q = l.pts[i + 1]; P.push(p); if (q) for (let h = 1, m = Math.ceil((q[3] - p[3]) / 14); h < m; h++) P.push(p.map((x, c) => x + (q[c] - x) * h / m)); });
    return { ...l, pts: P.map(p => { const s = p[3] - s0, w = (end * smooth(cut * 0.4, cut + 160, s) + 4.1 * smooth(cut * 0.72, cut * 0.95, s) - 2.2) * (0.9 + 0.2 * sin(p[3] / 23 + k * 2.4) * sin(p[3] / 61 + k)), g = near(p); return [p[0], p[1], w + (p[2] - w) * g, p[3]]; }) };
  });
  // (how wide the channel nearest to a place is drawn there: a link between two that have not begun yet would lie about alone)
  const at = p => { let m = 1e9, w = -1; for (const l of lines) for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1]; if (min(Math.abs(a[0] - p[0]), Math.abs(b[0] - p[0])) > 60) continue; const ux = b[0] - a[0], uz = b[1] - a[1], t = clamp(((p[0] - a[0]) * ux + (p[1] - a[1]) * uz) / (ux * ux + uz * uz || 1)), d = hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uz * t); if (d < m) { m = d; w = d < 12 ? a[2] + (b[2] - a[2]) * t : -1; } } return w; };
  const links = n.links.filter((l, k) => near(l.pts[0]) > 0 || (hash(k, 17) < 0.5 && at(l.pts[0]) > 1.2 && at(l.pts[l.pts.length - 1]) > 1.2)).map(l => ({ ...l, pts: l.pts.map(p => { const g = near(p); return [p[0], p[1], 2.2 + (p[2] - 2.2) * g, p[3]]; }) }));
  return { ...n, lines, links };
}
// how far to the nearest of the greater channels' edges: trunks, and trunks and branches; up to 200 um
function great(n) {
  const G = new Map(), B = 80, S = []; for (const l of n.lines) if (l.order < 2) for (let i = 0; i + 1 < l.pts.length; i++) { const a = l.pts[i], b = l.pts[i + 1], s = { a, b, o: l.order }; const seen = new Set(); for (const t of [0, 0.5, 1]) seen.add(floor((a[0] + (b[0] - a[0]) * t) / B) * 8192 + floor((a[1] + (b[1] - a[1]) * t) / B)); for (const q of seen) { if (!G.has(q)) G.set(q, []); G.get(q).push(s); } S.push(s); }
  return (x, z) => { const i = floor(x / B), j = floor(z / B); let a = 200, b = 200; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const s of G.get((i + p) * 8192 + j + q) || []) { const ax = s.a[0], az = s.a[1], ux = s.b[0] - ax, uz = s.b[1] - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)), w = s.a[2] + (s.b[2] - s.a[2]) * t, e = hypot(x - ax - ux * t, z - az - uz * t) - w + 3 * smooth(3, 0, w); if (e < b) b = e; if (!s.o && e < a) a = e; } return [max(0, a), max(0, b)]; };
}
// a tint is a colour over the cells' own (WALL), red and green; blue lies between them (sets/lobule.js). RIM: the quiet pale rim; MID: round the vein; RED: beside a great channel
const tintOf = (F, h) => { const a = F.lin(h), b = F.lin(WALL); return [a[0] / b[0], (a[1] / b[1] + a[2] / b[2]) / 2]; };
export const WALL = '#ab5c5c', RIM = [1.07, 1.13], MID = '#92484a', RED = '#741822';
// everything at one place of a lobule, t of the way from the vein to the border (under nothing: in the vein): depth, distances, tint
function look(F, M, own, nn, seed, n) {
  const S = own ? new Set([...solid().keys()].filter(w => !w || pieces(w).length)) : null, big = great(n), T = { mid: tintOf(F, MID), red: tintOf(F, RED) }, mixt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return (p, t) => {
    const c = M.chan(...p), g = M.cell(...p), near = own ? smooth(230, 120, hypot(...p)) : 0, d = c.d, [m0, m1] = big(...p);
    const q = g.w < 0 ? max(0, min(d, 4)) : min(M.inside(g.w, ...p), d < 0 ? d : 99), e = max(0, q);
    // (depth: a cell's cushion, its bank, the channel's round bottom; and the plates between the greater channels as soft ribs)
    const rib = (5 * exp(-m0 / 21) + 3 * exp(-m1 / 12)) * (1 - 0.7 * near) * smooth(1, 0.85, t);
    const y = rib + (q > 0 ? rise(q) : rise(0) + (DEEP - rise(0)) * smooth(0, 2.4, -min(q, d < 0 ? d : q)) + (d < -2 ? 0.7 * smooth(-1.5, -4.5, d) : 0));
    // the tint: the zones first, uneven, then each cell's own
    const far = smooth(1, 0.95, t), C = M.cells[g.w] || [1e9, 0], id = g.w + seed, two = hash(id, 5) < 0.25, th = hash(id, 6) * 6.283, o = two ? 3.9 : 3.4 * hash(id, 8), rn = (two ? 3 : 3.4 + 0.7 * hash(id, 7)), wob = 1 + 0.1 * nn(p[0] / 5, p[1] / 5, 3), slow = nn(p[0] / 170, p[1] / 170, 21), mid = nn(p[0] / 60, p[1] / 60, 23);
    let z = mixt([1, 1], RIM, (0.7 + 0.5 * slow) * smooth(0.55 + 0.2 * slow, 1.05, t)); z = mixt(z, T.mid, 0.7 * smooth(0.52 + 0.12 * slow, 0.02, t)); z = mixt(z, T.red, (1 - 0.6 * near) * clamp(0.16 * exp(-m0 / 24) + 0.10 * exp(-m1 / 13)));
    const n1 = hypot(p[0] - C[0] - o * cos(th), p[1] - C[1] - o * sin(th)) / wob, n2 = two ? hypot(p[0] - C[0] + o * cos(th), p[1] - C[1] + o * sin(th)) / wob : 99, nuc = t < 0 || hash(id, 13) < 0.18 ? 0 : smooth(rn + 1.1, rn - 1.1, min(n1, n2)) * smooth(2.5, 4.5, e) * (0.55 + 0.45 * hash(id, 14));
    const v0 = (1 + 0.30 * (hash(id, 9) - 0.5) * far) * (1 + 0.07 * nn(p[0] / 4, p[1] / 4, 8) + 0.05 * nn(p[0] / 1.6, p[1] / 1.6, 12) + 0.05 * mid) * (0.97 + 0.20 * exp(-(((e - 2.1) / 1.6) ** 2)) - 0.30 * exp(-((e / 0.75) ** 2)));
    const cool = 1 - 0.28 * smooth(2.0, 0.1, q > 0 ? e : 0), hue = 0.06 * (hash(id, 10) - 0.5) * far;   // (the banks are red, neither grey nor violet: blue goes with red)
    let R = z[0] * v0 * (1 + hue) * (1 - 0.34 * nuc), G = z[1] * v0 * cool * (1 - hue) * (1 - 0.6 * nuc);
    // (in the channels: darker along the banks; the red cells, one behind the other)
    const inC = smooth(0.5, -0.5, d); if (inC > 0) { const fr = c.f / 11.5 + hash(floor(c.f / 260), 2 + seed), u = (fr - floor(fr) - 0.5) * 11.5, k = hypot(u, max(0, d + 4.8) * 1.15), dot = t < 0 ? 0 : smooth(4.1, 3.0, k) * (hash(floor(fr), 4 + seed) < 0.8 ? 1 : 0) * (0.7 + 0.3 * smooth(0.8, 2.6, k)), b = (0.60 + 0.35 * smooth(0, -3.4, d)) * (1 + 0.16 * dot); R += (b - R) * inC; G += (b - G) * inC; }
    return { y, d, R, G, mask: S && S.has(g.w) ? 1 - 0.5 * min(1, hypot(...n.cells[g.w]) / 280) : 0 };
  };
}
export function maps(F) {
  const nn = F.noise3(9), b8 = x => Math.round(255 * clamp(x)), N = W * H, Y = new Float32Array(N), D = new Float32Array(N).fill(20), C = new Float32Array(3 * N), share = new Float64Array(24);
  const fill = (x0, y0, w, h, own, n, at, seed) => { const f = look(F, measure(n), own, nn, seed, n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [p, t] = at(x, y), o = f(p, t), i = (y0 + y) * W + x0 + x; Y[i] = o.y; D[i] = o.d; C[3 * i] = o.R; C[3 * i + 1] = o.G; C[3 * i + 2] = o.mask; if (t >= 0 && t < 1) { const b = 2 * floor(12 * t); share[b]++; share[b + 1] += o.d < 0; } } };
  // (inside the vein the pattern runs on: a channel reaches its rim, and its wall asks where)
  const toRim = (m, p, w) => { const r = hypot(p[0] - m[0], p[1] - m[1]) || 1, k = max(1, 0.9 * w / r); return [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]; };
  { const L = field().lob[0]; fill(0, 0, W, OWN, true, dress(ownNet(), true), (x, y) => { let p = [BOX[0] + (x + 0.5) / W * BOX[2], BOX[1] + (y + 0.5) / OWN * BOX[2]]; const [a, v] = where(L, p); if (v > 1) p = place(L, a, 1); return v < V0 ? [toRim(L.m, p, VEIN), -1] : [p, min(1, (v - V0) / (1 - V0))]; }, 0); }
  for (let k = 0; k < 2; k++) { const s = srcNet(k), L = s.L; fill(k * EACH, OWN, EACH, EACH, false, dress(s, false), (x, y) => { const u = x + 0.5 - EACH / 2, v = y + 0.5 - EACH / 2, l = hypot(u, v), r = l / PX, t = (r - VEIN) / (ROUND - VEIN), q = t < 0 ? max(r, 0.9 * VEIN) : warp(VEIN, L.wide, edgeAt(L, u / l, v / l), min(1, t)); return [[L.m[0] + u / l * q, L.m[1] + v / l * q], min(1, t)]; }, 1000 * (k + 1)); }
  console.log('    blood by twelfths of the way to the border:', Array.from({ length: 12 }, (_, i) => (share[2 * i + 1] / share[2 * i]).toFixed(2)).join(' '));
  const slope = { w: W, h: H, data: new Uint8Array(4 * N), alpha: true }, plan = { w: W / 2, h: H / 2, data: new Uint8Array(N), alpha: true };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, own = y < OWN, lx = own ? 0 : x < EACH ? 0 : EACH, hx = own ? W - 1 : lx + EACH - 1, ly = own ? 0 : OWN, hy = own ? OWN - 1 : H - 1, a = max(lx, x - 1), b = min(hx, x + 1), c = max(ly, y - 1), e = min(hy, y + 1), um = own ? BOX[2] / W : 1 / PX;
    let gx = (Y[y * W + b] - Y[y * W + a]) / ((b - a) * um), gy = (Y[e * W + x] - Y[c * W + x]) / ((e - c) * um); const l = hypot(gx, gy), q = l > SLOPE ? SLOPE / l : 1; gx *= q; gy *= q;
    slope.data[4 * i] = b8(0.5 + 0.5 * gx / SLOPE); slope.data[4 * i + 1] = b8(0.5 + 0.5 * gy / SLOPE); slope.data[4 * i + 2] = b8(0.5 - D[i] / max(1.2, um)); slope.data[4 * i + 3] = b8((D[i] - D0) / (D1 - D0));
  }
  for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const I = [0, 1, W, W + 1].map(o => 2 * y * W + 2 * x + o), av = f => I.reduce((s, i) => s + f(i), 0) / 4, k = 4 * (y * W / 2 + x); plan.data[k] = b8(0.5 * av(i => C[3 * i])); plan.data[k + 1] = b8(0.5 * av(i => C[3 * i + 1])); plan.data[k + 2] = b8(av(i => C[3 * i + 2])); plan.data[k + 3] = b8((av(i => D[i]) - D0) / (D1 - D0)); }
  return { plan, slope };
}

// The vault (sets/lobule.js): soft lighter and darker places, no more: clouds of three sizes that repeat, N pixels wide
export function vault(N = 128) {
  const h = (i, j, k) => { const s = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - floor(s); }, ease = t => t * t * t * (t * (6 * t - 15) + 10), out = new Uint8Array(4 * N * N);
  const v = (x, y, p, k) => { x *= p; y *= p; const i = floor(x), j = floor(y), a = ease(x - i), b = ease(y - j), q = (m, n) => h((i + m) % p, (j + n) % p, k); return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x + 0.5) / N, w = (y + 0.5) / N, t = 0.62 * v(u, w, 4, 1) + 0.28 * v(w, u, 9, 2) + 0.10 * v(u, w, 18, 3), i = 4 * (y * N + x); out[i] = out[i + 1] = out[i + 2] = Math.round(255 * clamp((t - 0.5) * 1.6 + 0.5)); out[i + 3] = 255; }
  return { w: N, h: N, data: out };
}
