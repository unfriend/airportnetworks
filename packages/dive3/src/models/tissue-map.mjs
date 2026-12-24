// The pictures of tissue.mjs: the pattern of our own lobule, laid out flat, and under it, side by side, the two that all others wear, each drawn round
// (a circle ROUND um wide about its vein; sets/lobule.js lays it into each outline, turned by any angle). Distances and slopes, not
// painted light, so that an edge is worked out for each pixel and stays sharp however near one comes:
//   lob.slope  red, green: the slope of the cells' cushions and of the channels' banks along x and z, 1/SLOPE of it; blue: how much of this place is
//              blood, which the smaller pictures average truly; alpha: d, the way to the nearest channel's edge (D0 to D1 um)
//   lob.plan   half as large. Red, green: the cells as a tint (half: none): each plate and each cell a little lighter or darker, a paler rim, a darker
//              groove, a nucleus or two; in the channels the blood's cells; alpha: d again
import { place, where, edgeAt, warp, ownNet, srcNet, measure, field, rise, GROUPS, V0, VEIN, DEEP } from './tissue-plan.mjs';
export const D0 = -8, D1 = 24, W = 1024, OWN = 1024, EACH = 512, SIDE = 384, H = OWN + EACH + SIDE, ROUND = 520, PX = 246 / ROUND, BOX = [-928, -585, 1180], SLOPE = 1.25;   // (BOX: where our own picture begins and how wide it is, um)
const { min, max, hypot, floor, sin, cos, sqrt, exp } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - floor(s); };
// a tint is a colour over the cells' own (WALL), red and green; blue lies between them (sets/lobule.js). RIM: the quiet pale rim; MID: round the vein; RED: beside a great channel
const tintOf = (F, h) => { const a = F.lin(h), b = F.lin(WALL); return [a[0] / b[0], (a[1] / b[1] + a[2] / b[2]) / 2]; };
export const WALL = '#ab5c5c', MID = '#92484a', PALE = '#c9938a';
// everything at one place of a lobule, t of the way from the vein to the border (under nothing: in the vein): depth, distances, tint. A cut face of tissue: each plate stands a little higher or lower than the
// next and leans its own way, its cells are lumpy, and between plates it goes down into the dark; the blood there is dark along the near bank and lit where the light gets in
function look(F, n, own, nn, seed, M = measure(n)) {
  const T = { mid: tintOf(F, MID), pale: tintOf(F, PALE) }, mixt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const isles = own ? GROUPS().filter(g => n.L.at.includes(g.c)) : [];
  return (p, t) => {
    const g = M.cell(...p), near = own ? smooth(230, 120, hypot(...p)) : 0, id = g.w + seed, plate = (M.cells[g.w] || [0, 0, 0])[2] + seed;
    // (the vessels' sheath runs out among the cells: no channel in it, its threads go round it. And at the border the channels end in a last row of cells, here sooner, there later, not at all where two lobules run into one another)
    let sheath = 0; for (const q of isles) { const r = hypot(p[0] - q.at[0], p[1] - q.at[1]) / (100 * q.s) + 0.10 * nn(p[0] / 26, p[1] / 26, 31) + 0.05 * nn(p[0] / 8, p[1] / 8, 32); sheath = max(sheath, smooth(1.16, 0.88, r)); }
    const last = 6.5 * smooth(0.955 + 0.03 * nn(p[0] / 70, p[1] / 70, 40), 1.0, t) * smooth(-0.5, 0.1, nn(p[0] / 230, p[1] / 230, 41)), d = g.d + max(last, 9 * sheath), q = d < 0 ? min(g.q, d) : g.q < 0 ? d : g.q, e = max(0, q);
    const y = (g.w < 0 ? 0 : M.lift(g.w, ...p)) * (1 - sheath) + (q > 0 ? rise(q) + M.lump(...p) * smooth(0.5, 3, q) : rise(0) + (DEEP - rise(0)) * smooth(0, 4.2, -q)) + sheath * 0.5 * nn(p[0] / 7, p[1] / 7, 33);
    // the tint: the zones first, uneven, then each plate's, then each cell's own
    const C = M.cells[g.w] || [1e9, 0], two = hash(id, 5) < 0.25, th = hash(id, 6) * 6.283, o = two ? 3.9 : 3.0 * hash(id, 8), rn = (two ? 3 : 3.4 + 0.7 * hash(id, 7)), wob = 1 + 0.1 * nn(p[0] / 5, p[1] / 5, 3), slow = nn(p[0] / 170, p[1] / 170, 21), mid = nn(p[0] / 60, p[1] / 60, 23);
    let z = mixt([1, 1], [1.05, 1.09], (0.6 + 0.6 * slow) * smooth(0.55 + 0.2 * slow, 1.05, t)); z = mixt(z, T.mid, 0.7 * smooth(0.52 + 0.12 * slow, 0.02, t));
    const n1 = hypot(p[0] - C[0] - o * cos(th), p[1] - C[1] - o * sin(th)) / wob, n2 = two ? hypot(p[0] - C[0] + o * cos(th), p[1] - C[1] + o * sin(th)) / wob : 99, nuc = t < 0 || hash(id, 13) < 0.22 ? 0 : smooth(rn + 1.1, rn - 1.1, min(n1, n2)) * smooth(2.5, 4.5, e) * (0.5 + 0.4 * hash(id, 14));
    const v0 = (1 + 0.22 * (hash(plate, 9) - 0.5) + 0.24 * (hash(id, 9) - 0.5)) * (1 + 0.07 * nn(p[0] / 4, p[1] / 4, 8) + 0.05 * nn(p[0] / 1.6, p[1] / 1.6, 12) + 0.06 * mid) * (0.97 + 0.16 * exp(-(((e - 2.1) / 1.6) ** 2)) - 0.26 * exp(-((e / 0.9) ** 2)));
    const cool = 1 - 0.24 * smooth(2.0, 0.1, q > 0 ? e : 0), hue = 0.07 * (hash(id, 10) - 0.5) + 0.05 * (hash(plate, 10) - 0.5);   // (the banks are red, neither grey nor violet: blue goes with red)
    let R = z[0] * v0 * (1 + hue) * (1 - 0.30 * nuc), G = z[1] * v0 * cool * (1 - hue) * (1 - 0.52 * nuc);
    // (in the channels: dark, and in the dark red cells, some near, some deep, which are dimmer)
    const inC = smooth(0.6, -0.6, d); if (inC > 0) { let b = 0.40 + 0.18 * smooth(0, -4.5, d); const i0 = floor(p[0] / 6.6), j0 = floor(p[1] / 6.6); for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const h = hash(i * 57 + j * 131 + seed, 51); if (h > 0.62) continue; const a = 6.283 * hash(i * 57 + j * 131 + seed, 52), k = hypot(p[0] - (i + 0.5 + 0.35 * cos(a)) * 6.6, p[1] - (j + 0.5 + 0.35 * sin(a)) * 6.6), up = h / 0.62; b = max(b, (0.58 + 0.60 * up) * smooth(3.7, 2.9, k) * (0.80 + 0.20 * smooth(0.6, 2.4, k)) * smooth(0.4, -1.6, d)); } R += (b - R) * inC; G += (b * 0.96 - G) * inC; }
    if (sheath > 0) { const f = 0.5 + 0.5 * nn(p[0] / 14, p[1] / 3.1, 34), v = [T.pale[0] * (0.62 + 0.24 * f), T.pale[1] * (0.60 + 0.26 * f)], k = 0.85 * sheath; R += (v[0] - R) * k; G += (v[1] - G) * k; }
    return { y, d, R, G };
  };
}
// the side of a column, a strip that closes on itself round it (WIDE um) and goes down (z): the same plates seen lengthwise. Cords of cells one above the other, a cell wide, side by side; between them
// the channels run down as long folds that wind together, each much as its neighbours do, two of them now and then drawing together for a long while; one that is shut is so for a long way, and nothing goes across a cord:
// short pieces, slants and forks as tall as a letter read as writing on a wall
export const WIDE = BOX[2];
function sideNet(nn) {
  const N = 34, STEP = WIDE / N, cells = {}, own = i => ((i % N) + N) % N, ring = (x, z, s, k) => { const a = 2 * Math.PI * x / WIDE, r = WIDE / (2 * Math.PI * s); return nn(r * cos(a) + 40 * k, r * sin(a), z / s); };
  // (a channel's middle and half its width at a depth: under 0 where it is shut. Now and then it leans over to the next one, or that one to it, till they touch)
  const near = (j, z) => { const q0 = floor(z / 460); let s = 0; for (let q = q0 - 1; q <= q0 + 1; q++) { const h = k => hash(own(j) * 13 + q, k); if (h(71) < 0.34) s += exp(-(((z - (q + 0.2 + 0.6 * h(72)) * 460) / (95 + 45 * h(73))) ** 2)); } return s; };
  const mid = (i, z) => { const j = own(i), x = (i + 0.5) * STEP; return x + 9 * (hash(j, 61) - 0.5) + 22 * ring(x, z, 120, 3) + 9 * ring(x, z, 48, 4) + 4 * nn(j * 7.7, z / 60, 3) + 1.6 * nn(j * 5.1, z / 17, 9) + 0.42 * STEP * (min(1, near(i, z)) - min(1, near(i - 1, z))); };
  const wide = (i, z) => { const j = own(i); return 3.3 + 1.7 * nn(j * 9.1, z / 60, 5) - 8 * smooth(0.46, 0.80, nn(j * 3.3, z / 210, 17)); };
  const cell = (x, z) => {
    let i = floor(x / STEP) - 3; while (mid(i + 1, z) < x) i++; const a = mid(i, z), b = max(mid(i + 1, z), a + 8), ha = wide(i, z), hb = wide(i + 1, z), j = own(i), lean = 0.7 * (hash(j, 63) - 0.5) + 0.5 * nn(j * 2.1, z / 40, 21), y = z + lean * (x - (a + b) / 2);
    const d = min(x - a - ha, b - x - hb), seam = min(x - a - max(ha, 0), b - x - max(hb, 0));
    let k = floor(y / 24.5) - 1; const at = q => (q + 0.5 * (hash(j * 57 + q, 64) - 0.5)) * 24.5; while (at(k + 1) < y) k++; const w = j * 4096 + k + 64, up = y - at(k), lo = at(k + 1) - y;
    if (!cells[w]) cells[w] = [(a + b) / 2, (at(k) + at(k + 1)) / 2, j]; const c = cells[w]; if (Math.abs(c[0] - x) > WIDE / 2) cells[w] = [(a + b) / 2, c[1], j];
    return { w, d, q: d < 0 ? d : min(seam, 0.96 * up, 0.96 * lo, d) };
  };
  const hs = (i, k) => hash(i % 997, k);
  return { cell, cells, lift: (w, x, z) => 3.2 * hs(cells[w][2], 3) ** 1.4 + 1.0 * hs(w, 31), lump: (x, z) => 0.55 * ring(x, z, 7.5, 1) + 0.2 * ring(x, z, 2.9, 2), chan: null };
}
export function maps(F) {
  const nn = F.noise3(9), b8 = x => Math.round(255 * clamp(x)), N = W * H, Y = new Float32Array(N), D = new Float32Array(N).fill(20), C = new Float32Array(3 * N), share = new Float64Array(24);
  const fill = (x0, y0, w, h, own, n, at, seed, M) => { const f = look(F, n, own, nn, seed, M); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [p, t] = at(x, y), o = f(p, t), i = (y0 + y) * W + x0 + x; Y[i] = o.y; D[i] = o.d; C[3 * i] = o.R; C[3 * i + 1] = o.G; C[3 * i + 2] = 0; if (t >= 0 && t < 1) { const b = 2 * floor(12 * t); share[b]++; share[b + 1] += o.d < 0; } } };
  // (inside the vein the pattern runs on: a channel reaches its rim, and its wall asks where)
  const toRim = (m, p, w) => { const r = hypot(p[0] - m[0], p[1] - m[1]) || 1, k = max(1, 0.9 * w / r); return [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]; };
  { const L = field().lob[0]; fill(0, 0, W, OWN, true, ownNet(), (x, y) => { let p = [BOX[0] + (x + 0.5) / W * BOX[2], BOX[1] + (y + 0.5) / OWN * BOX[2]]; const [a, v] = where(L, p); if (v > 1) p = place(L, a, 1); return v < V0 ? [toRim(L.m, p, VEIN), -1] : [p, min(1, (v - V0) / (1 - V0))]; }, 0); }
  for (let k = 0; k < 2; k++) { const s = srcNet(k), L = s.L; fill(k * EACH, OWN, EACH, EACH, false, s, (x, y) => { const u = x + 0.5 - EACH / 2, v = y + 0.5 - EACH / 2, l = hypot(u, v), r = l / PX, t = (r - VEIN) / (ROUND - VEIN), q = t < 0 ? max(r, 0.9 * VEIN) : warp(VEIN, L.wide, edgeAt(L, u / l, v / l), min(1, t)); return [[L.m[0] + u / l * q, L.m[1] + v / l * q], min(1, t)]; }, 1000 * (k + 1)); }
  { const M = sideNet(nn); fill(0, OWN + EACH, W, SIDE, false, null, (x, y) => [[(x + 0.5) / W * WIDE, (y + 0.5) / W * WIDE], 0.8], 5000, M); }
  console.log('    blood by twelfths of the way to the border:', Array.from({ length: 12 }, (_, i) => (share[2 * i + 1] / share[2 * i]).toFixed(2)).join(' '));
  const slope = { w: W, h: H, data: new Uint8Array(4 * N), alpha: true }, plan = { w: W / 2, h: H / 2, data: new Uint8Array(N), alpha: true };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, own = y < OWN || y >= OWN + EACH, lx = own ? 0 : x < EACH ? 0 : EACH, hx = own ? W - 1 : lx + EACH - 1, ly = y < OWN ? 0 : own ? OWN + EACH : OWN, hy = y < OWN ? OWN - 1 : own ? H - 1 : OWN + EACH - 1, a = max(lx, x - 1), b = min(hx, x + 1), c = max(ly, y - 1), e = min(hy, y + 1), um = own ? BOX[2] / W : 1 / PX;
    let gx = (Y[y * W + b] - Y[y * W + a]) / ((b - a) * um), gy = (Y[e * W + x] - Y[c * W + x]) / ((e - c) * um); const l = hypot(gx, gy), q = l > SLOPE ? SLOPE / l : 1; gx *= q; gy *= q;
    slope.data[4 * i] = b8(0.5 + 0.5 * gx / SLOPE); slope.data[4 * i + 1] = b8(0.5 + 0.5 * gy / SLOPE); slope.data[4 * i + 2] = b8(0.5 - D[i] / max(1.2, um)); slope.data[4 * i + 3] = b8((D[i] - D0) / (D1 - D0));
  }
  for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) { const I = [0, 1, W, W + 1].map(o => 2 * y * W + 2 * x + o), av = f => I.reduce((s, i) => s + f(i), 0) / 4, k = 4 * (y * W / 2 + x); plan.data[k] = b8(0.5 * av(i => C[3 * i])); plan.data[k + 1] = b8(0.5 * av(i => C[3 * i + 1])); plan.data[k + 2] = b8(av(i => C[3 * i + 2])); plan.data[k + 3] = b8((av(i => D[i]) - D0) / (D1 - D0)); }
  return { plan, slope };
}
