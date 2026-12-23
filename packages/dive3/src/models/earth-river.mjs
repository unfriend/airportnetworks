// The Danube's own shape within 125 km of Vienna, read off the Sentinel-2 pictures: a long strip laid along its middle line
// (earth-danube.mjs), HALF metres to each side, cut into lengths that lie one over the other in one picture. A texel says how far
// it is to the water's edge, + in the water, so the edge stays sharp however near one is: its changing width, its islands and
// arms, Vienna's second channel beside it. Water is told by its colour (a grey green, or nearly black blue where it stands
// still) and by hanging together; what the picture holds of ponds and pits beside the river is let go.
import { sources } from './earth-bake.mjs';
import { theirs, ours } from './city-place.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
const { max, min, floor, ceil, hypot, round, abs, exp } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const HALF = 1200, ROWS = 76, PAD = 4, WIDE = 2048, FAR = 160;   // rows across; texels between two lengths; texels along; the most a texel can say (m)
// how much a pixel (0 to 255) looks like the river (a light grey green, its blue well over its red: woods are darker, fields yellower, towns
// redder), and like water that stands (dark, as blue as it is green)
const run = (r, g, b, low = 7) => step(low, low + 7, b - r) * step(58, 74, g) * step(124, 108, g), still = (r, g, b) => step(-2, 4, b - g) * step(62, 48, g) * step(8, 18, b - r);
// the middle line brought onto the river that the picture shows: the way through the wettest pixels up to 1.5 km beside it that turns least
export function middle(dir, P) {
  const p = sources(dir).p('s2-river', true), v = [0, 0, 0], on = P.map(q => { const g = PL.latlon(...q); return p.inside(g[0], g[1]) > .04; }), a = on.indexOf(true), z = on.lastIndexOf(true), Q = [], n = 61, half = 1500;
  for (let i = a + 1; i <= z; i++) { const l = hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), m = max(1, round(l / 60)); for (let k = 0; k < m; k++) Q.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / m, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / m]); }
  const N = Q.length, side = Q.map((q, i) => { const b = Q[max(0, i - 6)], c = Q[min(N - 1, i + 6)], l = hypot(c[0] - b[0], c[1] - b[1]); return [-(c[1] - b[1]) / l, (c[0] - b[0]) / l]; }), off = y => ((y + .5) / n * 2 - 1) * half;
  const wet = Q.map((q, i) => { const w = new Float32Array(n), o = new Float32Array(n); for (let y = 0; y < n; y++) { const g = PL.latlon(q[0] + side[i][0] * off(y), q[1] + side[i][1] * off(y)); p.at(g[0], g[1], .0005, v); w[y] = run(255 * v[0], 255 * v[1], 255 * v[2], 4); } for (let y = 0; y < n; y++) { let s = 0; for (let k = -2; k <= 2; k++) s += w[clamp(y + k, 0, n - 1)]; o[y] = s / 5 - .1 * (off(y) / half) ** 2; } return o; });
  let best = Float32Array.from(wet[0]); const from = [null]; for (let i = 1; i < N; i++) { const b = new Float32Array(n), f = new Int8Array(n); for (let y = 0; y < n; y++) { let m = -1e9; for (let k = -2; k <= 2; k++) { const Y = y + k; if (Y < 0 || Y >= n) continue; const c = best[Y] - .11 * k * k; if (c > m) { m = c; f[y] = k; } } b[y] = m + wet[i][y]; } best = b; from.push(f); }
  const way = new Float32Array(N); { let y = best.indexOf(max(...best)); for (let i = N - 1; i >= 0; i--) { way[i] = off(y) * min(1, i / 25, (N - 1 - i) / 25); if (i) y += from[i][y]; } }
  const O = Q.map((q, i) => { let s = 0, t = 0; for (let k = -9; k <= 9; k++) { const j = clamp(i + k, 0, N - 1), g = exp(-k * k / 30); s += g * way[j]; t += g; } return [q[0] + side[i][0] * s / t, q[1] + side[i][1] * s / t]; });
  // (steps of 200 m near Vienna and 700 at 90 km, rounded over their own length)
  const R = []; let l = 1e9; for (let i = 0; i < N; i++) { l += i ? hypot(O[i][0] - O[i - 1][0], O[i][1] - O[i - 1][1]) : 0; if (l < max(200, hypot(...O[i]) / 130) && i < N - 1) continue; l = 0; let x = 0, y = 0, t = 0; for (let k = -3; k <= 3; k++) { const o = O[clamp(i + k, 0, N - 1)]; x += o[0]; y += o[1]; t++; } R.push([x / t, y / t]); }
  return [...P.slice(0, a), ...R, ...P.slice(z + 1)].map(p => (hypot(...p) < 6200 ? ours(...p) : p));   // (with the town, as the picture is)
}
// P: the ribbon's own places [e, n], one after another; out: the picture (0 to 1), and for each piece from P[i - 1] to P[i] where it lies in it
export function strip(dir, P, say = () => {}) {
  const pic = sources(dir).p('s2-river', true), v = [0, 0, 0], n = P.length, held = P.map(p => { const g = PL.latlon(...p); return pic.inside(g[0], g[1]) > .02; }), left = P.map((p, i) => { const b = P[max(0, i - 1)], c = P[min(n - 1, i + 1)], l = hypot(c[0] - b[0], c[1] - b[1]) || 1; return [-(c[1] - b[1]) / l, (c[0] - b[0]) / l]; });
  const piece = new Array(n).fill(null), len = [], big = WIDE - 2 * PAD; let at = 0, fold = -1;
  for (let i = 1; i < n; i++) { const r = min(hypot(...P[i - 1]), hypot(...P[i])); if (!held[i - 1] || !held[i]) { fold = -1; continue; } const d = hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), q = d / (38 + 50 * step(3.2e4, 7e4, r)); if (fold < 0 || at + q > big) { len.push(0); fold = len.length - 1; at = 0; } piece[i] = [fold, at, at + q]; at += q; len[fold] = at; }
  const tall = ROWS + 2 * PAD, H = 4 * ceil(len.length * tall / 4), out = new Float32Array(WIDE * H);
  const T = len.map(() => ({ w: new Float32Array(WIDE * ROWS) }));
  for (let i = 1; i < n; i++) { const q = piece[i]; if (!q) continue; const t = T[q[0]].w; for (let x = max(0, ceil(q[1] - .5) - (q[1] === 0 ? PAD : 0)); x + .5 <= q[2] + (i === n - 1 || !piece[i + 1] || piece[i + 1][0] !== q[0] ? PAD : 0); x++) { const f = (x + .5 - q[1]) / (q[2] - q[1]), X = x + PAD; if (X < 0 || X >= WIDE) continue; for (let y = 0; y < ROWS; y++) {
    const o = ((y + .5) / ROWS * 2 - 1) * HALF, e = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f + o * (left[i - 1][0] + (left[i][0] - left[i - 1][0]) * f), m = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f + o * (left[i - 1][1] + (left[i][1] - left[i - 1][1]) * f), g = PL.latlon(...(hypot(e, m) < 6200 ? theirs(e, m) : [e, m]));
    pic.at(g[0], g[1], .00034, v); for (let c = 0; c < 3; c++) v[c] *= 255; t[y * WIDE + X] = max(run(...v, abs(o) < 330 ? 2 : 7), still(...v)); } } }
  let shown = 0, texels = 0; T.forEach(({ w }, f) => {
    // (water runs on along the strip: bridges and ships closed over; and 170 m of it wherever the river is)
    { const o = w.slice(), to = min(WIDE, ceil(len[f]) + 2 * PAD); for (let y = 0; y < ROWS; y++) for (let x = 0; x < to; x++) { let s = 0; for (let k = -4; k <= 4; k++) s += o[y * WIDE + clamp(x + k, 0, to - 1)]; const c = abs((y + .5) / ROWS * 2 - 1) * HALF; w[y * WIDE + x] = max(.45 * o[y * WIDE + x] + .55 * s / 9, 1 - step(70, 115, c)); } }
    // what hangs together with the middle: spread out from the wettest texel of each column near it
    const on = new Uint8Array(WIDE * ROWS), Q = [], to = min(WIDE, ceil(len[f]) + 2 * PAD), mid = ROWS / 2; for (let x = 0; x < to; x++) { let b = -1, s = .5; for (let y = floor(mid - 9); y < mid + 9; y++) if (w[y * WIDE + x] - .02 * abs(y - mid) > s) { s = w[y * WIDE + x] - .02 * abs(y - mid); b = y; } if (b >= 0) { on[b * WIDE + x] = 1; Q.push(b * WIDE + x); } }
    while (Q.length) { const k = Q.pop(), x = k % WIDE, y = (k - x) / WIDE; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, m = Y * WIDE + X; if (X < 0 || X >= to || Y < 0 || Y >= ROWS || on[m] || w[m] < .4) continue; on[m] = 1; Q.push(m); } }
    // (other water too, where it is broad: arms, the channel behind the long island)
    { const seen = new Uint8Array(WIDE * ROWS); for (let k = 0; k < on.length; k++) { if (on[k] || seen[k] || w[k] < .55) continue; const C = [k]; seen[k] = 1; for (let i = 0; i < C.length; i++) { const x = C[i] % WIDE, y = (C[i] - x) / WIDE; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, m = Y * WIDE + X; if (X < 0 || X >= to || Y < 0 || Y >= ROWS || seen[m] || on[m] || w[m] < .5) continue; seen[m] = 1; C.push(m); } } const xs = C.map(q => q % WIDE); if (C.length > 60 && max(...xs) - min(...xs) > 14) for (const m of C) on[m] = 1; } }
    // the way to the edge: from each texel to the nearest one of the other kind, the edge set between the two by how wet they are
    const px = 2 * HALF / ROWS, R = ceil(FAR / px) + 1, val = k => (on[k] ? max(.5, w[k]) : min(.5, w[k]));
    for (let y = -PAD; y < ROWS + PAD; y++) for (let x = 0; x < WIDE; x++) { const Y = clamp(y, 0, ROWS - 1), k = Y * WIDE + x, me = on[k]; let d = FAR; if (x < to) for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const X = x + a, V = Y + b; if (X < 0 || X >= to || V < 0 || V >= ROWS) continue; const m = V * WIDE + X; if (on[m] === me) continue; const l = hypot(a, b), t = clamp(abs(val(m) - .5) / (abs(val(m) - .5) + abs(val(k) - .5) + 1e-3), .1, .9); d = min(d, (l - t) * px); } out[(f * tall + PAD + y) * WIDE + x] = .5 + (me ? d : -d) / FAR / 2; if (x < to && y >= 0 && y < ROWS) { texels++; shown += me; } }
  });
  // (one soft step, or the picture's own pixels stand as stairs along the banks)
  const A = out.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < WIDE - 1; x++) { const k = y * WIDE + x; out[k] = (4 * A[k] + 2 * (A[k - 1] + A[k + 1] + A[k - WIDE] + A[k + WIDE]) + A[k - WIDE - 1] + A[k - WIDE + 1] + A[k + WIDE - 1] + A[k + WIDE + 1]) / 16; }
  say(`${len.length} lengths, water ${(shown / texels * 2 * HALF).toFixed(0)} m wide in the mean`);
  return { w: WIDE, h: H, data: out, piece: piece.map(q => q && { u0: (q[1] + PAD) / WIDE, u1: (q[2] + PAD) / WIDE, v: (q[0] * tall + PAD + ROWS / 2) / H, half: ROWS / 2 / H, fold: q[0] }) };
}
