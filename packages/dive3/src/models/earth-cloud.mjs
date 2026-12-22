// The small fair-weather clouds of the evening over the Alps' north edge and the Vienna Woods, for All the way in 3.
// A cloud is what boils up over a flat base: a few great heads, each grown over with smaller ones and those again
// (balls on balls, three times over); what a ray from its middle meets last is its skin. The mesh holds the great
// heads alone; the small ones, which way they face and how deep in a fold they lie, are in a round picture seen from above.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
const { sin, cos, hypot, PI, sqrt, max, min, floor, atan2 } = Math, TAU = 2 * PI, TOP = 1.92;   // TOP: how far down from upright the picture reaches
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// the great heads of each: x, y, z, radius (the cloud about 2 wide, its base at y = 0)
const HEADS = [
  [[-.62, .10, .05, .26], [-.30, .22, -.10, .33], [.06, .36, .02, .37], [.38, .20, .10, .31], [.68, .09, .0, .24], [.12, .14, .30, .28], [-.14, .60, .0, .22], [-.25, .12, .30, .24]],
  [[-.70, .08, .0, .22], [-.40, .14, .08, .27], [-.06, .16, -.10, .30], [.30, .28, .0, .34], [.52, .46, -.04, .25], [.70, .12, .10, .23], [.1, .12, .24, .25]],
  [[-.45, .20, .0, .33], [-.52, .44, .06, .21], [-.08, .16, .14, .29], [.24, .13, -.10, .27], [.55, .10, .04, .24], [.82, .06, .0, .16], [-.2, .13, -.26, .25]],
];
function skin(shape) {
  const R = rnd(911 + 77 * shape), B = []; for (const h of HEADS[shape]) {
    B.push(h); const kids = []; const grow = (o, n, f, out) => { for (let i = 0; i < n; i++) { const y = 1 - 1.75 * (i + R()) / n, a = 2.39996 * i + R() * .9, q = sqrt(max(0, 1 - y * y)), r = o[3] * f * (.6 + .75 * R()), d = o[3] * (1 - .32 * f) - .35 * r + .25 * o[3] * f * R(); const k = [o[0] + q * cos(a) * d, o[1] + y * d, o[2] + q * sin(a) * d, r]; B.push(k); if (out) out.push(k); } };
    grow(h, 26, .36, kids); for (const k of kids) grow(k, 16, .36);
  }
  const C = [0, .1, 0];
  return (d, base = true) => { let far = .05, hit = null; for (const b of B) { const x = b[0] - C[0], y = b[1] - C[1], z = b[2] - C[2], t = x * d[0] + y * d[1] + z * d[2], q = b[3] * b[3] - (x * x + y * y + z * z - t * t); if (q > 0 && t + sqrt(q) > far) { far = t + sqrt(q); hit = b; } }
    if (base && d[1] < 0) far = min(far, .1 / -d[1]); return [far, hit ? [0, 1, 2].map(c => (C[c] + d[c] * far - hit[c]) / hit[3]) : [...d]]; };
}
const way = (th, a) => [sin(th) * cos(a), cos(th), sin(th) * sin(a)];
export const SHAPES = HEADS.length, N = 256;
// the picture of one: r which way it faces along x, g along z, b how open it lies
export function look(shape) {
  const S = skin(shape), out = new Float32Array(3 * N * N), far = new Float32Array(N * N), nn = new Float32Array(3 * N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) / N * 2 - 1, y = (j + .5) / N * 2 - 1, r = min(1, hypot(x, y)), q = S(way(r * TOP, atan2(y, x)), false); far[j * N + i] = q[0]; nn.set(q[1], 3 * (j * N + i)); }
  const blur = (A, w) => { let p = A; for (const dx of [1, 0]) { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0; for (let k = -w; k <= w; k++) s += p[min(N - 1, max(0, y + (dx ? 0 : k))) * N + min(N - 1, max(0, x + (dx ? k : 0)))]; o[y * N + x] = s / (2 * w + 1); } p = o; } return p; };
  // (darker towards its base, as a cloud is)
  const under = k => { const t = min(1, max(0, (hypot((k % N + .5) / N * 2 - 1, (floor(k / N) + .5) / N * 2 - 1) * TOP - .75) / .85)); return t * t * (3 - 2 * t); };
  const m = blur(blur(far, 9), 9), f = blur(far, 2), soft = [0, 1, 2].map(c => blur(blur(Float32Array.from(far, (_, k) => nn[3 * k + c]), 3), 3)); for (let k = 0; k < N * N; k++) { const n = [0, 1, 2].map(c => .3 * nn[3 * k + c] + .7 * soft[c][k]), l = hypot(...n) || 1; out[3 * k] = .5 + .5 * n[0] / l; out[3 * k + 1] = .5 + .5 * n[2] / l; out[3 * k + 2] = min(1, max(0, .62 + 1.7 * (.8 * (f[k] - m[k]) + .2 * (far[k] - f[k])))) * (1 - .6 * under(k)); }
  return out;
}
// the mesh: `a` round by `b` down; open below, where nobody looks (it is gone before we are under it). uv: its place in the picture of all shapes side by side
export function body(shape, a, b) {
  const S = skin(shape), pos = [], nrm = [], uv = [], kind = [], idx = [], put = (p, n, u, w) => { pos.push(...p); const l = hypot(...n) || 1; nrm.push(...n.map(v => v / l)); uv.push((shape + .5 + .5 * u) / SHAPES, .5 + .5 * w); kind.push(0, 0, 0, 0); return pos.length / 3 - 1; };
  const at = (th, az) => { let s = 0, n = 0, top = 0; for (const e of [-.3, 0, .3]) for (const f of [-.3, 0, .3]) { const r = S(way(max(0, th + e * TOP / b), az + f * TAU / a))[0]; s += r; n++; top = max(top, r); } const r = .55 * s / n + .45 * top, d = way(th, az); return [d[0] * r, max(0, .1 + .84 * d[1] * r), d[2] * r]; };
  const G = [[at(0, 0)]]; for (let j = 1; j <= b; j++) { const t = PI / 2 * 1.1 * Math.pow(j / b, .92); G.push(Array.from({ length: a }, (_, i) => at(t, i * TAU / a))); }
  const id = G.map((row, j) => row.map((p, i) => { const t = j ? PI / 2 * 1.1 * Math.pow(j / b, .92) : 0, az = i * TAU / a, d = way(t, az); return put(p, d, t / TOP * cos(az), t / TOP * sin(az)); }));
  for (let i = 0; i < a; i++) { const n = (i + 1) % a; idx.push(id[0][0], id[1][n], id[1][i]); for (let j = 1; j < b; j++) idx.push(id[j][i], id[j][n], id[j + 1][i], id[j][n], id[j + 1][n], id[j + 1][i]); }
  return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), kind: Uint8Array.from(kind), idx };
}
// where they stand (m east and north of the spot, the base over the drawn ground's plain, half its width) : three broken
// rows from the Vienna Woods along the edge of the Alps, a few far ones in the north; none over the city, none in the south
export function sky() {
  const R = rnd(20267), out = [], row = (x0, y0, x1, y1, n, size) => { for (let i = 0; i < n; i++) { const t = (i + .15 + .7 * R()) / n, gap = sin(t * 9 + x0) > .82; if (gap) continue; const w = 2600 + 5200 * t, x = x0 + (x1 - x0) * t + (R() - .5) * w, y = y0 + (y1 - y0) * t + (R() - .5) * w, r = hypot(x, y); if (r < 14000) continue; const big = size * (.45 + .9 * R() ** 1.6) * (1 + r / 130000); out.push({ x, y, r, half: big, base: (1250 + 260 * R()) * PL.exag(r) * (1 + r / 4e5), turn: (R() - .5) * 1.1 + (R() < .5 ? PI : 0), shape: (out.length + (R() * 1.7 | 0)) % SHAPES });
    // (most have a smaller one or two grown on to them)
    for (let n = R() * 2.6 | 0, c = out[out.length - 1]; n > 0; n--) { const a = R() * TAU, q = c.half * (.35 + .35 * R()), d = c.half * (.75 + .3 * R()), x = c.x + d * cos(a), y = c.y + d * sin(a); out.push({ ...c, x, y, r: hypot(x, y), half: q, turn: R() * TAU, shape: (c.shape + n) % SHAPES }); } } };
  row(-15500, 9500, -98000, -26000, 14, 1600); row(-19000, -3000, -112000, -58000, 14, 2000); row(-24000, 25000, -120000, 14000, 10, 1500); row(9000, 46000, 82000, 66000, 8, 1900); row(-26000, 52000, -110000, 78000, 6, 1900);
  return out;
}
