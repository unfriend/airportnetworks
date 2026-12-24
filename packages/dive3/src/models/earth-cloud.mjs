// The evening's fair-weather clouds within 130 km of Vienna, for All the way in 3: heaps in streets and clusters, a few great ones, thin
// sheets high up; farther off the weather is painted into the ground's picture (earth-weather.mjs). A cloud is a bank: a few heads in a row over one flat base, each a heap of soft puffs. A puff is a small picture that turns to the eye
// (look: which way its folds face, how open they lie, how much of the light it stops, with an edge that frays out), so its
// rim is air and no outline. How much sun and sky reach each puff through the others is worked out here, once.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
const { sin, cos, hypot, PI, sqrt, max, min, floor, exp, abs, atan2 } = Math, TAU = 2 * PI, D2R = PI / 180;
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// heaped: a block of 64 x 64 x 64 that repeats, high where round heads stand close, of three sizes, sharp folds between them
let block = null;
function heaps() {
  if (block) return block; const V = 64, R = rnd(5), o = new Float32Array(V ** 3); let k = 0;
  for (const [c, w] of [[4, .55], [8, .30], [16, .15]]) { const P = Array.from({ length: c ** 3 }, () => [R(), R(), R()]); k = 0; for (let z = 0; z < V; z++) for (let y = 0; y < V; y++) for (let x = 0; x < V; x++, k++) { const X = (x + .5) / V * c, Y = (y + .5) / V * c, Z = (z + .5) / V * c, i = floor(X), j = floor(Y), l = floor(Z); let d = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) { const q = P[(((l + e + c) % c) * c + (j + b + c) % c) * c + (i + a + c) % c], u = i + a + q[0] - X, v = j + b + q[1] - Y, t = l + e + q[2] - Z, m = u * u + v * v + t * t; if (m < d) d = m; } o[k] += w * (1 - min(1, sqrt(d) * 1.05)); } }
  return (block = o);
}
const heap = (x, y, z) => { const V = 64, B = heaps(), X = (x - floor(x)) * V, Y = (y - floor(y)) * V, Z = (z - floor(z)) * V, i = floor(X) % V, j = floor(Y) % V, k = floor(Z) % V, a = X - floor(X), b = Y - floor(Y), c = Z - floor(Z), i1 = (i + 1) % V, j1 = (j + 1) % V, k1 = (k + 1) % V, g = (p, q, r) => B[(r * V + q) * V + p]; return ((g(i, j, k) * (1 - a) + g(i1, j, k) * a) * (1 - b) + (g(i, j1, k) * (1 - a) + g(i1, j1, k) * a) * b) * (1 - c) + ((g(i, j, k1) * (1 - a) + g(i1, j, k1) * a) * (1 - b) + (g(i, j1, k1) * (1 - a) + g(i1, j1, k1) * a) * b) * c; };
export const CELLS = 4, N = 192;
// one puff, N x N, four numbers a texel: which way it faces (x right, y up; .5 none), how open it lies, how much it stops
export function look(cell) {
  const A = new Float32Array(N * N), F = new Float32Array(N * N), S = 34, squash = [1, .82, 1.1, .9][cell];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / N * 2 - 1, y = 1 - (j + .5) / N * 2, q = hypot(x, y / squash); if (q > .98) continue; let T = 1, z0 = 0, w0 = 0;
    for (let k = 0; k < S && T > .01; k++) { const z = 1 - (k + .5) / S * 2, r = hypot(q, z); if (r > 1) continue; const n = heap(x * .42 + .27 * cell, y * .42 + .4 * cell, z * .42 + .1), d = min(1, max(0, .80 - r * 1.22 + 1.7 * (n - .42)) * 2.0); if (!d) continue; const t = exp(-d * 7.5 * 2 / S), w = T * (1 - t); z0 += z * w; w0 += w; T *= t; }
    const k = j * N + i; A[k] = 1 - T; F[k] = w0 ? z0 / w0 : 0;
  }
  const blur = (a, w) => { let p = a; for (const dx of [1, 0]) { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let k = -w; k <= w; k++) s += p[min(N - 1, max(0, y + (dx ? 0 : k))) * N + min(N - 1, max(0, x + (dx ? k : 0)))]; o[y * N + x] = s / (2 * w + 1); } p = o; } return p; };
  // (the front where there is none: the front near by, so the slopes at the rim mean something)
  const wa = blur(blur(A, 6), 6), wf = blur(blur(F.map((v, k) => v * A[k]), 6), 6), G = F.map((v, k) => { const a = min(1, A[k] * 1.5); return a * v + (1 - a) * (wa[k] > 1e-3 ? wf[k] / wa[k] : -.2); }), g1 = blur(blur(G, 2), 2), g3 = blur(blur(G, 11), 11), out = new Float32Array(4 * N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, at = (a, x, y) => a[min(N - 1, max(0, y)) * N + min(N - 1, max(0, x))], x = (i + .5) / N * 2 - 1, y = 1 - (j + .5) / N * 2; let nx = -(at(g1, i + 2, j) - at(g1, i - 2, j)) * N / 8 * .62 + .5 * x, ny = (at(g1, i, j + 2) - at(g1, i, j - 2)) * N / 8 * .62 + .5 * y; const l = sqrt(1 + nx * nx + ny * ny); nx /= l; ny /= l;
    out[4 * k] = .5 + .5 * nx; out[4 * k + 1] = .5 + .5 * ny; out[4 * k + 2] = min(1, max(0, .60 + 1.25 * (g1[k] - g3[k]))); const e = min(1, max(0, (.985 - hypot(x, y)) / .10)); out[4 * k + 3] = min(.998, A[k] ** 1.15 * e * e * (3 - 2 * e)); }
  return out;
}
// where they stand. A bank: { x, y (m east and north of the spot), puffs: [{ x, y, up, base (m over the drawn plain), half (m),
// dense, flat (0 a ball, 1 a thin sheet), sun, sky (how much of each reaches it, 0..1), roll, cell }] }
const SUNWAY = [270 * D2R, 10 * D2R], TO = [cos(SUNWAY[1]) * sin(SUNWAY[0]), cos(SUNWAY[1]) * cos(SUNWAY[0]), sin(SUNWAY[1])];
const EYE = [cos(35 * D2R) * sin(200 * D2R), cos(35 * D2R) * cos(200 * D2R), sin(35 * D2R)];
// (bearing, how far, how wide a head, how long the bank, which way it runs)
const GREAT = [[282, 108e3, 2700, 9000, 85], [334, 104e3, 3100, 13000, 105], [47, 101e3, 2600, 8000, 80], [86, 112e3, 3300, 14000, 112], [316, 152e3, 5000, 24000, 78], [11, 168e3, 4100, 15000, 118], [60, 148e3, 4500, 19000, 96], [99, 158e3, 3700, 13000, 104], [289, 196e3, 5700, 30000, 70], [344, 226e3, 7200, 38000, 100], [36, 246e3, 6500, 26000, 88], [79, 214e3, 6300, 33000, 116], [111, 268e3, 7000, 28000, 92], [266, 250e3, 5200, 20000, 104], [304, 318e3, 9200, 50000, 86], [4, 338e3, 8600, 44000, 108], [63, 352e3, 9600, 52000, 98], [24, 424e3, 11000, 60000, 94]];
let made = null;
export function sky() {
  if (made) return made; const R = rnd(20271), out = [], pm = () => R() * 2 - 1;
  // one bank: heads `big` metres wide in a row `len` long over one base. rich: how many puffs a head has (2 near by, 0 far off), flat: how low it lies
  const bank = (x, y, { len, way, big, base, rich = 1, flat = 0, solid = 1 }) => {
    const r = hypot(x, y); if (r < 15000 || y < -.55 * abs(x) - 9000 && r < 70000) return; const tall = PL.exag(r), low = base * (.35 + .65 * tall), puffs = [], n = max(1, Math.round(len / (big * (1.15 + .5 * flat)))), ux = sin(way), uy = cos(way), side = big * .55;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? (i + .5) / n * 2 - 1 : 0, q = big * (.55 + .6 * R()) * (1 - .45 * t * t), along = t * len / 2 + pm() * big * .3, off = pm() * side, hx = x + ux * along + uy * off, hy = y + uy * along - ux * off, h1 = 1 - .72 * flat, top = q * (.62 + .55 * R() ** 1.5) * h1;
      const put = (a, d, h, half, dense) => puffs.push({ x: hx + d * cos(a), y: hy + d * sin(a), up: low + h, base: low, half, dense: dense * solid, flat, roll: R(), cell: floor(R() * CELLS) });
      const lo = [1 + (R() < .5), 3, 5 + floor(R() * 3)][rich], mi = [0, 1 + floor(R() * 2), 3 + floor(R() * 3)][rich], hi = [1, 1, 1 + floor(R() * 2.4)][rich], a0 = R() * TAU;
      for (let k = 0; k < lo; k++) put(a0 + (k + .4 * pm()) / lo * TAU, q * (.62 + .3 * R()), q * (.16 + .10 * R()) * h1, q * (.46 + .20 * R()), .8);
      for (let k = 0; k < mi; k++) put(a0 + 1 + (k + .4 * pm()) / mi * TAU, q * (.28 + .22 * R()), top * (.40 + .16 * R()), q * (.44 + .16 * R()), 1);
      for (let k = 0; k < hi; k++) put(R() * TAU, q * .22 * R(), top * (rich ? .74 + .2 * R() : .4), q * (rich ? .30 + .16 * R() : .55), 1);
    }
    // (rags at its ends and beside it)
    if (rich) for (let k = floor(R() * (1 + rich)); k > 0; k--) { const s = R() < .5 ? -1 : 1, a = s * (len / 2 + big * (.7 + .8 * R())), o = pm() * big * 1.2, h = big * (.16 + .16 * R()), p = { x: x + ux * a + uy * o, y: y + uy * a - ux * o }; for (let m = 0; m < 2; m++) puffs.push({ x: p.x + pm() * h, y: p.y + pm() * h, up: low + h * .6, base: low, half: h * (.8 + .5 * R()), dense: .5 * solid, flat: max(flat, .3), roll: R(), cell: floor(R() * CELLS) }); }
    out.push({ x, y, puffs });
  };
  // An evening's sky as it is, not a row: fields of cloud, each with its own middle, its own streets, its own height of base and size, thick in the middle and loose
  // at the edge; near ones few and heaped, far ones many, small and flat. None over the city, none on the fall's way in the south
  const at = (b, d) => [d * sin(b * D2R), d * cos(b * D2R)], field = (brg, d, wide, n, way, base, size, rich, flat, rows = 2.4) => { const [cx, cy] = at(brg, d); for (let i = 0; i < n; i++) { const u = (R() + R() - 1) * wide, v = Math.round((R() + R() - 1) * rows) / rows * wide * .6 + pm() * wide * .16 / rows, w = way * D2R, big = size * (.45 + .9 * R() ** 2) * (1 - .35 * min(1, hypot(u, v) / wide)); bank(cx + u * sin(w) + v * cos(w), cy + u * cos(w) - v * sin(w), { len: big * (1 + 3 * R() ** 2), way: w + .35 * pm(), big, base: base * (.96 + .08 * R()), rich, flat: min(1, flat * (.7 + .6 * R())), solid: .8 + .2 * R() }); } };
  // over the Vienna Woods and the Alps' edge, over the hills in the north, small ones over the plain
  // (streets of small ones, as the wind lays them: many, none of them large; none stands by the river, where a puff looks like a chimney's smoke)
  field(262, 40000, 19000, 21, 98, 1450, 900, 1, .22, 3.4); field(246, 70000, 24000, 18, 96, 1550, 1200, 0, .2, 3); field(336, 38000, 16000, 18, 104, 1450, 820, 1, .24, 3.2); field(14, 62000, 25000, 24, 102, 1550, 1080, 0, .26, 3.6); field(60, 54000, 21000, 15, 106, 1500, 900, 1, .28, 3); field(98, 66000, 21000, 18, 104, 1500, 900, 0, .3, 2.6);
  field(302, 78000, 22000, 14, 98, 1600, 1150, 0, .24, 3); field(38, 92000, 22000, 16, 104, 1650, 1250, 0, .35, 3); field(352, 98000, 24000, 15, 100, 1650, 1250, 0, .35, 3); field(82, 98000, 20000, 13, 104, 1600, 1250, 0, .4, 3); field(228, 88000, 18000, 10, 98, 1600, 1150, 0, .35, 3);
  // clusters where the hills lift the air, and a few great ones
  for (const [b, d, big, len, way] of [[330, 66000, 1700, 6500, 92], [327, 72000, 1300, 5000, 70], [20, 74000, 1900, 6000, 100], [26, 82000, 1500, 6500, 120], [251, 62000, 1500, 7000, 80], [248, 84000, 2100, 8000, 95], [70, 86000, 1700, 7500, 100], [285, 58000, 1300, 5000, 104]]) bank(...at(b, d), { len, way: way * D2R, big, base: 1600, rich: 2, flat: .05 });
  // and the great banks of a warm evening, 100 to 420 km off, to the sides and in the north, where the air has gone up all day: what one sees standing from Z 5.7 to 4.4. Each its own size and lie, smaller ones about it; none towards the south, over the way we fall
  for (const [b, d, big, len, way] of GREAT) { const [x, y] = at(b, d); bank(x, y, { len, way: way * D2R, big, base: 1500, rich: 1, flat: .04 }); const n = 1 + floor(R() * 3.4); for (let i = 0; i < n; i++) { const a = R() * TAU, o = len * (.55 + .7 * R()); bank(x + o * cos(a) * 1.3, y + o * sin(a) * .8, { len: big * (.8 + 2.2 * R()), way: (way + 30 * pm()) * D2R, big: big * (.22 + .30 * R()), base: 1500, rich: R() < .4 ? 1 : 0, flat: .15 }); } }
  // and thin sheets high over them all, combed by the wind up there
  for (const [b, d, n, base] of [[322, 58000, 4, 5200], [6, 88000, 5, 5600], [60, 84000, 4, 5000]]) { const [cx, cy] = at(b, d); for (let i = 0; i < n; i++) bank(cx + pm() * d * .22, cy + pm() * d * .16, { len: 7000 + 12000 * R(), way: (78 + 14 * pm()) * D2R, big: 3200 + 2600 * R(), base: base * (.95 + .1 * R()), rich: 0, flat: 1, solid: .20 + .12 * R() }); }
  // light: what stands between a puff and the sun, and over it
  for (const b of out) for (const p of b.puffs) { let a = 0, u = 0; for (const c of b.puffs) { if (c === p) continue; const d = [c.x - p.x, c.y - p.y, c.up - p.up], s = d[0] * TO[0] + d[1] * TO[1] + d[2] * TO[2], q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - s * s, on = min(1, max(0, .5 + s / c.half)); a += c.dense * exp(-q / (c.half * c.half * .55)) * on; u += c.dense * exp(-(d[0] ** 2 + d[1] ** 2) / (c.half * c.half * .6)) * min(1, max(0, .3 + d[2] / c.half)); } const h = min(1, max(0, (p.up - p.base) / (p.half * 2.2))); p.sun = exp(-.62 * a) * (.45 + .55 * h); p.sky = (.42 + .58 * exp(-.45 * u)) * (.55 + .45 * h); }
  made = out; return out;
}
// the mesh: four corners a puff, all at its middle (the shader draws them apart): pos and place in the picture, kind.x the corner, kind.y how flat it lies,
// col.r, .g its sun and sky, col.b its size, rough its roll, ao how high its middle stands over the base (in halves of its size, of 3), thick how much it stops
export function mesh(spot, unit) {
  const L = sky().flatMap(b => b.puffs), key = p => p.x * EYE[0] + p.y * EYE[1] + p.up * EYE[2]; L.sort((a, b) => key(a) - key(b)); const size = max(...L.map(p => p.half)), n = 4 * L.length, m = { pos: new Float32Array(3 * n), nrm: new Float32Array(3 * n), uv: new Float32Array(2 * n), col: new Float32Array(3 * n), rough: new Float32Array(n), ao: new Float32Array(n), sun: new Float32Array(n).fill(1), thick: new Float32Array(n), kind: new Uint8Array(4 * n), idx: [], patched: true, thickMax: 1 }, q = [], e = 1.5 / N;
  L.forEach((p, i) => { spot(hypot(p.x, p.y), atan2(p.x, p.y), p.up, q); for (let c = 0; c < 4; c++) { const v = 4 * i + c, x = c & 1, y = c >> 1; for (let k = 0; k < 3; k++) m.pos[3 * v + k] = q[k] / unit; m.nrm[3 * v + 1] = 1; m.uv[2 * v] = ((p.cell & 1) + (x ? 1 - e : e)) / 2; m.uv[2 * v + 1] = ((p.cell >> 1) + (y ? 1 - e : e)) / 2; m.col[3 * v] = p.sun; m.col[3 * v + 1] = p.sky; m.col[3 * v + 2] = p.half / size; m.rough[v] = p.roll; m.ao[v] = min(1, (p.up - p.base) / p.half / 3); m.thick[v] = p.dense; m.kind[4 * v] = c; m.kind[4 * v + 1] = Math.round(255 * p.flat); } const o = 4 * i; m.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); });
  m.idx = Uint32Array.from(m.idx); return { mesh: m, size: size / unit, puffs: L.length, banks: sky().length };
}
