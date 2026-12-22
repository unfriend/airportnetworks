// The evening's fair-weather clouds over the Alps' edge and the Vienna Woods, for All the way in 3. A cloud is a bank: a few
// great heads in a row over one flat base, each a heap of soft puffs. A puff is a small picture that turns to the eye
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
export const CELLS = 4, N = 256;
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
// dense, sun, sky (how much of each reaches it, 0..1), roll, cell }] }, all in the order the far ones first, as seen from the south
const SUNWAY = [301 * D2R, 10 * D2R], TO = [cos(SUNWAY[1]) * sin(SUNWAY[0]), cos(SUNWAY[1]) * cos(SUNWAY[0]), sin(SUNWAY[1])];
const EYE = [cos(35 * D2R) * sin(200 * D2R), cos(35 * D2R) * cos(200 * D2R), sin(35 * D2R)];
let made = null;
export function sky() {
  if (made) return made; const R = rnd(20267), out = [], pm = () => R() * 2 - 1;
  const bank = (x, y, len, way, big, solid = 1) => {
    const r = hypot(x, y); if (r < 15000) return; const tall = PL.exag(r), base = (1500 + 300 * R()) * (.35 + .65 * tall), puffs = [], n = max(1, Math.round(len / (big * 1.15))), ux = sin(way), uy = cos(way), side = big * .55;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? (i + .5) / n * 2 - 1 : 0, q = big * (.55 + .6 * R()) * (1 - .45 * t * t), along = t * len / 2 + pm() * big * .3, off = pm() * side, hx = x + ux * along + uy * off, hy = y + uy * along - ux * off, top = q * (.62 + .55 * R() ** 1.5);
      const put = (a, d, h, half, dense) => puffs.push({ x: hx + d * cos(a), y: hy + d * sin(a), up: base + h, base, half, dense: dense * solid, roll: R(), cell: floor(R() * CELLS) });
      const lo = 5 + floor(R() * 3), mi = 3 + floor(R() * 3), hi = 1 + floor(R() * 2.4), a0 = R() * TAU;
      for (let k = 0; k < lo; k++) put(a0 + (k + .4 * pm()) / lo * TAU, q * (.62 + .3 * R()), q * (.16 + .10 * R()), q * (.46 + .20 * R()), .8);
      for (let k = 0; k < mi; k++) put(a0 + 1 + (k + .4 * pm()) / mi * TAU, q * (.28 + .22 * R()), top * (.40 + .16 * R()), q * (.44 + .16 * R()), 1);
      for (let k = 0; k < hi; k++) put(R() * TAU, q * .22 * R(), top * (.74 + .2 * R()), q * (.30 + .16 * R()), 1);
    }
    // (rags at its ends and beside it)
    for (let k = 1 + floor(R() * 3); k > 0; k--) { const s = R() < .5 ? -1 : 1, a = s * (len / 2 + big * (.7 + .8 * R())), o = pm() * big * 1.2, h = big * (.16 + .16 * R()), p = { x: x + ux * a + uy * o, y: y + uy * a - ux * o }; for (let m = 0; m < 2; m++) puffs.push({ x: p.x + pm() * h, y: p.y + pm() * h, up: base + h * .6, base, half: h * (.8 + .5 * R()), dense: .5 * solid, roll: R(), cell: floor(R() * CELLS) }); }
    out.push({ x, y, puffs });
  };
  // three broken rows from the Vienna Woods along the edge of the Alps, two in the north; none over the city, none in the way of
  // the fall in the south. Banks two to nine kilometres long, some of one head only
  const row = (x0, y0, x1, y1, n, size) => { for (let i = 0; i < n; i++) { const t = (i + .2 + .6 * R()) / n; if (sin(t * 9 + x0) > .86) continue; const w = 2200 + 6400 * t, x = x0 + (x1 - x0) * t + pm() * w / 2, y = y0 + (y1 - y0) * t + pm() * w / 2, r = hypot(x, y), far = 1 + r / 150000, big = size * (.62 + .6 * R()) * far; bank(x, y, big * (1 + 3.6 * R() ** 1.4), atan2(x1 - x0, y1 - y0) + pm() * .5, big); for (let k = floor(R() * 2.2); k > 0; k--) bank(x + pm() * 5200 * far, y + pm() * 5200 * far, 300, 0, size * (.26 + .22 * R()) * far, .75); } };
  row(-15500, 9500, -98000, -26000, 9, 1050); row(-19000, -4000, -112000, -58000, 9, 1250); row(-24000, 25000, -120000, 14000, 7, 1000); row(9000, 46000, 82000, 66000, 5, 1200); row(-26000, 52000, -110000, 78000, 4, 1250);
  // light: what stands between a puff and the sun, and over it
  for (const b of out) for (const p of b.puffs) { let a = 0, u = 0; for (const c of b.puffs) { if (c === p) continue; const d = [c.x - p.x, c.y - p.y, c.up - p.up], s = d[0] * TO[0] + d[1] * TO[1] + d[2] * TO[2], q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - s * s, on = min(1, max(0, .5 + s / c.half)); a += c.dense * exp(-q / (c.half * c.half * .55)) * on; u += c.dense * exp(-(d[0] ** 2 + d[1] ** 2) / (c.half * c.half * .6)) * min(1, max(0, .3 + d[2] / c.half)); } const h = min(1, max(0, (p.up - p.base) / (p.half * 2.2))); p.sun = exp(-.62 * a) * (.45 + .55 * h); p.sky = (.42 + .58 * exp(-.45 * u)) * (.55 + .45 * h); }
  made = out; return out;
}
// the mesh: four corners a puff, all at its middle (the shader draws them apart): pos and place in the picture, kind.x the corner,
// col.r, .g its sun and sky, col.b its size, rough its roll, ao how high its middle stands over the base (in halves of its size, of 3), thick how much it stops
export function mesh(spot, unit) {
  const L = sky().flatMap(b => b.puffs), key = p => p.x * EYE[0] + p.y * EYE[1] + p.up * EYE[2]; L.sort((a, b) => key(a) - key(b)); const size = max(...L.map(p => p.half)), n = 4 * L.length, m = { pos: new Float32Array(3 * n), nrm: new Float32Array(3 * n), uv: new Float32Array(2 * n), col: new Float32Array(3 * n), rough: new Float32Array(n), ao: new Float32Array(n), sun: new Float32Array(n).fill(1), thick: new Float32Array(n), kind: new Uint8Array(4 * n), idx: [], patched: true, thickMax: 1 }, q = [], e = 1.5 / N;
  L.forEach((p, i) => { spot(hypot(p.x, p.y), atan2(p.x, p.y), p.up, q); for (let c = 0; c < 4; c++) { const v = 4 * i + c, x = c & 1, y = c >> 1; for (let k = 0; k < 3; k++) m.pos[3 * v + k] = q[k] / unit; m.nrm[3 * v + 1] = 1; m.uv[2 * v] = ((p.cell & 1) + (x ? 1 - e : e)) / 2; m.uv[2 * v + 1] = ((p.cell >> 1) + (y ? 1 - e : e)) / 2; m.col[3 * v] = p.sun; m.col[3 * v + 1] = p.sky; m.col[3 * v + 2] = p.half / size; m.rough[v] = p.roll; m.ao[v] = min(1, (p.up - p.base) / p.half / 3); m.thick[v] = p.dense; m.kind[4 * v] = c; } const o = 4 * i; m.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); });
  m.idx = Uint32Array.from(m.idx); return { mesh: m, size: size / unit, puffs: L.length, banks: sky().length };
}
