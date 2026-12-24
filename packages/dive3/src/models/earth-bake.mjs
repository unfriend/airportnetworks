// The pictures of the Earth of All the way in 3, made from real ones (src/notes/S1.md says whose): one round picture of the
// whole way from the ball to Vienna. Its columns are bearings about the spot, its rows rings, each wider by one factor, so
// a texel is a fixed share (1/356) of its distance from the spot: as sharp at 2 km as at 5,000, one picture without a seam
// for the globe and the land. Rows are even on the stereographic plane, so the picture keeps angles all over the ball.
//   earth.day   colour (land, sea, the day's clouds), alpha the light on the relief: sqrt(light / 4), 1 for flat open ground
//   earth.dusk  the city lights: how bright, a root
// The order: Blue Marble for all; inside 500 km Sentinel-2 2016 brought to Blue Marble's averages, so a finer picture seen
// from further away is the coarser one; sea by depth; the noon shade taken out; then clouds, their shade, and the light of
// a low sun in the west on real heights with real shadows. Colours are linear in here.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
import { sky } from './earth-cloud.mjs';
import { weather, finer } from './earth-weather.mjs';
import { DANUBE } from './earth-danube.mjs';
import { theirs } from './city-place.mjs';

const TAU = 2 * Math.PI, R = 6371000, { exp, log, hypot, sin, cos, tan, atan, atan2, min, max, floor, ceil, sqrt, abs, pow, round } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const W = 2240, H = 3360, R0 = 2200, KQ = TAU / W;
// metres from the spot along the ground <-> the picture's v (0 inside, 1 outside); past the last ring it stays at 1
export const vOf = r => log(2 * R * tan(min(r / (2 * R), 1.5607)) / R0) / (KQ * H), rOf = v => 2 * R * atan(R0 * exp(v * KQ * H) / (2 * R));
const BARE = new Float32Array(256).map((_, i) => i / 255), LIN0 = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : pow((v + .055) / 1.055, 2.4); });
// (the byte that shows a linear value: from a table of 4,096 a first guess, then the byte's own bounds)
const EDGE8 = Float64Array.from({ length: 257 }, (_, i) => { const v = (i - .5) / 255; return i > 255 ? 9 : v <= .04045 ? v / 12.92 : pow((v + .055) / 1.055, 2.4); }), GUESS8 = Uint8Array.from({ length: 4097 }, (_, i) => { let b = 0; while (EDGE8[b + 1] <= i / 4096) b++; return b; });
const byte8 = c => { let b = GUESS8[min(4096, (c * 4096) | 0)]; while (c >= EDGE8[b + 1]) b++; return b; };
export const hex = h => [1, 3, 5].map(i => LIN0[parseInt(h.slice(i, i + 2), 16)]);
// the sun of the way down (look.js): its bearing and height at Vienna. Near by it stands where it stands for the town, the park and the blanket; far off, for the whole ball
// as one sees it from space, where the day's edge has it. It goes from the one to the other over the Alps, slowly
export const SUN = [270, 11], SUNFAR = 301;

// ------------------------------------------------------------------------------------------------ the sources --
class Pic {   // a picture of 8 bits a channel with its smaller copies, by [lat, lon]
  constructor(f, bare) {   // (bare: numbers, not colours)
    const LIN = this.lin = bare ? BARE : LIN0, b = fs.readFileSync(f), n = b.indexOf(10), h = b.toString('latin1', 0, n).split(' '); this.box = h.slice(4).map(Number); this.world = this.box[2] - this.box[0] > 359; let d = b.subarray(n + 1), w = +h[1], k = +h[2]; this.L = [{ d, w, h: k }];
    while (w > 8 && k > 8) {
      const W2 = w >> 1, H2 = k >> 1, o = new Uint8Array(3 * W2 * H2);
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = 3 * (2 * y * w + 2 * x), j = i + 3 * w, q = 3 * (y * W2 + x); for (let c = 0; c < 3; c++) { const m = (LIN[d[i + c]] + LIN[d[i + c + 3]] + LIN[d[j + c]] + LIN[d[j + c + 3]]) / 4; o[q + c] = bare ? round(255 * m) : byte8(m); } }
      d = o; w = W2; k = H2; this.L.push({ d, w, h: k });
    }
    this.per = (this.box[3] - this.box[1]) / this.L[0].h;
  }
  // how far inside its edge (0 at it, 1 from a twelfth of its width in)
  inside(la, lo) { if (this.world) return 1; const b = this.box, x = (lo - b[0]) / (b[2] - b[0]), y = (la - b[1]) / (b[3] - b[1]); return clamp(12 * min(x, 1 - x, y, 1 - y)); }
  one(l, fx, fy, o, k) {
    const { d, w, h } = this.L[l], LIN = this.lin; let x = fx * w - .5, y = clamp(fy * h - .5, 0, h - 1.001); if (this.world) x = (x + w) % w; else x = clamp(x, 0, w - 1.001);
    const i = floor(x), j = floor(y), a = x - i, b = y - j, i1 = (i + 1) % w, p = 3 * (j * w + i), q = 3 * (j * w + i1), r = p + 3 * w, s = q + 3 * w;
    for (let c = 0; c < 3; c++) o[c] += k * ((LIN[d[p + c]] * (1 - a) + LIN[d[q + c]] * a) * (1 - b) + (LIN[d[r + c]] * (1 - a) + LIN[d[s + c]] * a) * b);
  }
  // linear colour at a place, meant over `size` degrees of latitude
  at(la, lo, size, o) { const b = this.box, x = (lo - b[0]) / (b[2] - b[0]), y = (b[3] - la) / (b[3] - b[1]), l = clamp(Math.log2(size / this.per), 0, this.L.length - 1.001), i = floor(l), f = l - i; o[0] = o[1] = o[2] = 0; this.one(i, x, y, o, 1 - f); if (f > .01) this.one(i + 1, x, y, o, f); return o; }
}
class Dem {   // heights in metres (web Mercator)
  constructor(f) {
    const b = fs.readFileSync(f), n = b.indexOf(10), h = JSON.parse(b.toString('latin1', 0, n)); Object.assign(this, { z: h.z, x0: h.x0 * 256, y0: h.y0 * 256, n: 256 * 2 ** h.z }); const q = b.subarray(n + 1); let d = new Float32Array(h.w * h.h), w = h.w, k = h.h; for (let i = 0; i < d.length; i++) d[i] = q.readInt16LE(2 * i) / h.k; this.L = [{ d, w, h: k }]; this.world = h.z === 3;
    while (w > 8 && k > 8) { const W2 = w >> 1, H2 = k >> 1, o = new Float32Array(W2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = 2 * y * w + 2 * x; o[y * W2 + x] = (d[i] + d[i + 1] + d[i + w] + d[i + w + 1]) / 4; } d = o; w = W2; k = H2; this.L.push({ d, w, h: k }); }
  }
  xy(la, lo) { const s = sin(clamp(la, -85, 85) * Math.PI / 180); return [((lo + 180) / 360 * this.n - this.x0) / this.L[0].w, ((.5 - log((1 + s) / (1 - s)) / (4 * Math.PI)) * this.n - this.y0) / this.L[0].h]; }
  at(la, lo, size, xy = this.xy(la, lo)) { const l = clamp(Math.log2(size / (cos(clamp(la, -84, 84) * Math.PI / 180) * 360 / this.n)), 0, this.L.length - 1.001), i = floor(l), f = l - i, a = this.one(i, xy); return f > .01 ? mix(a, this.one(i + 1, xy), f) : a; }
  one(l, [fx, fy]) { const { d, w, h } = this.L[l]; let x = fx * w - .5; const y = clamp(fy * h - .5, 0, h - 1.001); if (this.world) x = (x + w) % w; else x = clamp(x, 0, w - 1.001); const i = floor(x), j = floor(y), a = x - i, b = y - j, p = j * w + i, q = j * w + (i + 1) % w; return (d[p] * (1 - a) + d[q] * a) * (1 - b) + (d[p + w] * (1 - a) + d[q + w] * a) * b; }
}
export function sources(dir) { const had = new Map(), p = (n, bare) => { const k = n + (bare ? ' bare' : ''); if (!had.has(k)) had.set(k, new Pic(path.join(dir, n + '.ppm'), bare)); return had.get(k); }, h = n => new Dem(path.join(dir, n + '.dem')); return { p, h, dems: ['h-64', 'h-256', 'h-1024', 'h-4096', 'h-world'].map(h) }; }
// the ground's height (m over the sea, the sea's floor under it) over `size` degrees: the finest file that holds the place
export function heightAt(D, la, lo, size) {
  let v = 0, left = 1;
  for (const d of D) { const xy = d.xy(la, lo), k = d.world ? 1 : clamp(12 * min(xy[0], 1 - xy[0], xy[1], 1 - xy[1])); if (k <= 0) continue; v += left * k * d.at(la, lo, size, xy); left *= 1 - k; if (left < 1e-3) break; }
  return v;
}

// ------------------------------------------------------------------------------------------------- the frame --
// every texel's place on the real Earth. (Near the spot the story's town is pushed about a little so that its park lies round the picnic,
// city-place.mjs: the picture goes with it out to 6.2 km, so streets, banks and houses stay one)
function places() {
  const la = new Float32Array(W * H), lo = new Float32Array(W * H), rr = new Float64Array(H);
  for (let j = 0; j < H; j++) { const r = rr[j] = rOf((j + .5) / H); for (let i = 0; i < W; i++) { const a = (i + .5) * KQ, g = PL.latlon(...(r < 6200 ? theirs(r * sin(a), r * cos(a)) : [r * sin(a), r * cos(a)])), k = j * W + i; la[k] = g[0]; lo[k] = (g[1] + 540) % 360 - 180; } }
  return { la, lo, rr };
}
// a blur of the picture in its own texels (three boxes: near a bell of the size s); wraps round, stays at the ends
export function blur(a, s, w = W, h = H) {
  const n = max(1, round(s * .85)), t = new Float32Array(a.length); let p = Float32Array.from(a);
  for (let q = 0; q < 3; q++) {
    for (let j = 0; j < h; j++) { let m = 0; const o = j * w; for (let i = -n; i <= n; i++) m += p[o + (i + w) % w]; for (let i = 0; i < w; i++) { t[o + i] = m / (2 * n + 1); m += p[o + (i + n + 1) % w] - p[o + (i - n + w) % w]; } }
    const col = new Float64Array(w); for (let j = -n; j <= n; j++) { const o = clamp(j, 0, h - 1) * w; for (let i = 0; i < w; i++) col[i] += t[o + i]; }
    for (let j = 0; j < h; j++) { const o = j * w, u = min(h - 1, j + n + 1) * w, v = max(0, j - n) * w; for (let i = 0; i < w; i++) { p[o + i] = col[i] / (2 * n + 1); col[i] += t[u + i] - t[v + i]; } }
  }
  return p;
}
const near = (F, r, a) => { const y = clamp(vOf(max(r, 1)) * H - .5, 0, H - 1.001), x = ((a / TAU * W - .5) % W + W) % W, i = floor(x), j = floor(y), f = x - i, g = y - j, p = j * W, k = (i + 1) % W; return (F[p + i] * (1 - f) + F[p + k] * f) * (1 - g) + (F[p + W + i] * (1 - f) + F[p + W + k] * f) * g; };
const lum = (r, g, b) => .25 * r + .65 * g + .1 * b;

// ------------------------------------------------------------------------------------------------- the bake --
// how far the day's clouds are turned about the pole (degrees to the east): their own day and their own bands, but clear over the Alps and Italy
export const TURN = -3;
// where no cloud may lie on our way down: ellipses on the map, [latitude, longitude, half height, half width] degrees: the Alps and the
// Danube down to the Iron Gate, Italy; from their edge out to twice as far the cover comes back, its thinnest last
// the sheets the picture from the air is joined of, by its own pixels (air-round): the town's, what lies north of it and south
const SHEET = (x, y) => (x >= 1056 && x < 3523 && y < 3241 && y >= (x < 1644 ? 1905 : x < 2060 ? 1669 : x < 2664 ? 1432 : x < 3252 ? 1669 : 2460) ? 0 : y < (x < 3523 ? 3241 : 3097) ? 1 : 2);
// the land's colours (bake, below): hue: how red the mean field is (log of red over green), field: how much more one field differs from the next, ripe: from where on it gets no redder than straw; blue over green;
// how much paler all is, and how much flatter from dark to light; the woods' own red, green and blue
const LAND = { hue: -.19, field: 2.0, ripe: -.02, blue: .50, pale: 1.15, flat: .80, wood: [.94, 1.42, .80] };
// (a town near by: how dark it is painted, how much harder its light and dark, its streets' tint and its tile's)
const TOWN = { dark: .74, hard: 1.35, cool: [.74, 1.00, 1.12], warm: [1.085, .985, .82] };
const CLEAR = [[47.7, 15.4, 2.6, 8.2], [42.6, 13.0, 5.2, 5.0]];
// (the weather asks for nothing but the rings, so it is worked out beside the rest, on a thread of its own: the whole must be done well inside a minute and a half on a busy machine)
const skies = () => weather({ W, H, KQ, rr: Float64Array.from({ length: H }, (_, j) => rOf((j + .5) / H)), vOf, near, blur, sun: r => mix(SUN[0], SUNFAR, step(1e5, 6e5, r)) * Math.PI / 180 });
const aside = () => new Promise((done, not) => { const w = new Worker(new URL(import.meta.url), { workerData: 'weather' }); w.once('message', done); w.once('error', not); });
export async function bake(dir, say = () => {}) {
  const evening = aside(); evening.catch(() => {});
  const T0 = Date.now(), tick = m => say(`${((Date.now() - T0) / 1000).toFixed(1)} s ${m}`), S = sources(dir), N = W * H, { la, lo, rr } = places(), deg = rr.map((r, j) => KQ * R * sin(r / R) / 111195), v3 = [0, 0, 0]; tick('places');
  const C = [0, 1, 2].map(() => new Float32Array(N)), rowOf = r => clamp(floor(vOf(r) * H), 0, H);
  // the heights
  const Hh = new Float32Array(N); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; Hh[k] = heightAt(S.dems, la[k], lo[k], deg[j]); } tick('heights');
  // the living globe's land: its near tiles, then its faces. How much of a texel is water, by the way to the water's edge
  const sea = new Float32Array(N), lake = new Float32Array(N);
  { const n = S.p('g-near'), f = S.p('g-col'), nw = S.p('g-wet', true), fw = S.p('g-dat', true); for (let j = 0; j < H; j++) { const d = deg[j]; for (let i = 0; i < W; i++) {
    const k = j * W + i, q = n.inside(la[k], lo[k]); let c0 = 0, c1 = 0, c2 = 0, w = 0; if (q > 0) { n.at(la[k], lo[k], d, v3); c0 = q * v3[0]; c1 = q * v3[1]; c2 = q * v3[2]; nw.at(la[k], lo[k], d * .7, v3); w = q * clamp(.5 + (v3[0] * 255 - 128) / 16 * .0144 / max(d, .0144)); }
    if (q < 1) { f.at(la[k], lo[k], d, v3); c0 += (1 - q) * v3[0]; c1 += (1 - q) * v3[1]; c2 += (1 - q) * v3[2]; fw.at(la[k], lo[k], d * .7, v3); w += (1 - q) * clamp(.5 + (v3[2] * 255 - 128) / 127 * 1.6 / max(d, .044)); }
    C[0][k] = c0; C[1][k] = c1; C[2][k] = c2; sea[k] = w; } } } tick('the globe\'s land');
  // Sentinel-2 inside 500 km, brought to the averages of that land round each place, and as muted
  const own = new Float32Array(N); { const far = rowOf(440e3), L = ['s2-64', 's2-256', 's2-1024'].map(n => S.p(n)), Q = [0, 1, 2].map(() => new Float32Array(N));
    for (let j = 0; j < far; j++) for (let i = 0; i < W; i++) { const k = j * W + i; let left = 1; for (const p of L) { const q = p.inside(la[k], lo[k]); if (q <= 0) continue; p.at(la[k], lo[k], deg[j], v3); const f = left * q; for (let c = 0; c < 3; c++) Q[c][k] += f * v3[c]; left -= f; if (left < 1e-3) break; } own[k] = (1 - left) * (1 - step(280e3, 430e3, rr[j])); if (left > 1e-3) for (let c = 0; c < 3; c++) Q[c][k] += left * C[c][k]; }
    for (let k = far * W; k < N; k++) for (let c = 0; c < 3; c++) Q[c][k] = C[c][k];
    // round the town itself the picture from the air, 13 m a pixel, brought to Sentinel's averages in its turn (it is pieced together from flights of many days)
    // (each sheet of flights by itself: SHEET; and no sample lies on the bright seam between two)
    { const p = S.p('air-round'), to = rowOf(28e3), n = rowOf(29.3e3), m = n * W, bx = p.box, A = [0, 1, 2].map(() => new Float32Array(m)), of = new Uint8Array(m), dx = (bx[2] - bx[0]) / 4864, dy = (bx[3] - bx[1]) / 4864;
      for (let k = 0; k < m; k++) { let x = (lo[k] - bx[0]) / dx, y = (bx[3] - la[k]) / dy; const o = of[k] = SHEET(x, y); for (const [u, v] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (SHEET(x + u, y + v) !== o) { x -= 1.2 * u; y -= 1.2 * v; } p.at(bx[3] - y * dy, bx[0] + x * dx, deg[floor(k / W)], v3); for (let c = 0; c < 3; c++) A[c][k] = v3[c]; }
      for (let q = 0; q < 3; q++) { const w = blur(Float32Array.from(of, v => +(v === q)), 22, W, n); for (let c = 0; c < 3; c++) { const a = blur(A[c].map((v, k) => (of[k] === q ? v : 0)), 22, W, n), b = blur(Q[c].slice(0, m).map((v, k) => (of[k] === q ? v : 0)), 22, W, n); for (let k = 0; k < m; k++) if (of[k] === q) A[c][k] = min(.45, clamp((b[k] + .002 * w[k]) / (a[k] + .002 * w[k] + 1e-9), .2, 4) * A[c][k]) + 1e-9; } for (let k = 0; k < m; k++) if (of[k] === q) of[k] = 9; }
      for (let j = 0; j < to; j++) { const f = 1 - step(22e3, 28e3, rr[j]); for (let k = j * W; k < (j + 1) * W; k++) for (let c = 0; c < 3; c++) Q[c][k] = mix(Q[c][k], A[c][k], f); } }
    // (round the town, where it is seen from nearest, a quarter more contrast between roof and street than over the whole of a district)
    { const n = rowOf(26e3), m = rowOf(32e3), y = new Float32Array(m * W).map((v, k) => log(lum(Q[0][k], Q[1][k], Q[2][k]) + .004)), b = blur(y, 40, W, m); for (let j = 0; j < n; j++) { const f = .30 * (1 - step(13e3, 26e3, rr[j])); for (let k = j * W; k < (j + 1) * W; k++) { const t = exp(clamp(f * (y[k] - b[k]), -.5, .45)); for (let c = 0; c < 3; c++) Q[c][k] = min(.5, Q[c][k] * t); } } }
    // the two great lakes: where the ground lies as flat as their water, 100 and 112 m up, and is as green
    for (let j = 0; j < far; j++) for (let i = 0; i < W; i++) { const k = j * W + i, r = Q[0][k], g = Q[1][k], b = Q[2][k], a = la[k], o = lo[k]; if (Hh[k] > 2 && (hypot((a - 46.88) / .24, (o - 17.73) / .55) < 1 || hypot((a - 47.80) / .2, (o - 16.75) / .13) < 1)) lake[k] = (a < 47.3 ? abs(Hh[k] - 100.2) < 1.6 && r < .75 * g : abs(Hh[k] - 112.4) < 3.4 && a > 47.66 && o < 16.72 + .95 * (a - 47.66) && g > .058 && r < .62 * g && b > .55 * g) ? 1 : 0; }
    { const m = blur(lake, 1.6); for (let k = 0; k < far * W; k++) { lake[k] = step(.38, .6, m[k]); const a = la[k], o = lo[k]; if (hypot((a - 46.88) / .3, (o - 17.73) / .6) < 1) sea[k] = 0; } }
    for (let k = 0; k < far * W; k++) { const y = lum(Q[0][k], Q[1][k], Q[2][k]); for (let c = 0; c < 3; c++) Q[c][k] = mix(Q[c][k], y, .22); }
    for (let c = 0; c < 3; c++) { const a = blur(C[c].map(v => min(v, .11)), 49), b = blur(Q[c].map(v => min(v, .16)), 49); for (let k = 0; k < far * W; k++) { const f = clamp((a[k] + .002) / (b[k] + .002), .3, 3.5) * Q[c][k]; C[c][k] = mix(C[c][k], f, own[k] * (1 - sea[k])); } } } tick('Sentinel-2');
  // towns are roof and street, a greyish rose, not the ochre of a stubble field: where the lamps of the Black Marble stand and nothing grows
  { const far = rowOf(300e3), T = new Float32Array(far * W); for (let j = 0; j < far; j += 4) for (let i = 0; i < W; i += 4) { const k = j * W + i, l = step(.45, .90, night(S, la[k], lo[k], max(4 * deg[j], .006), v3)); for (let q = j; q < min(far, j + 4); q++) T.fill(l, q * W + i, q * W + i + 4); } const t = blur(T, 4, W, far);
    // (and within some 60 km, where one sees them from near, what is light there is a roof in the evening sun, tile or slate by the quarter, what is dark a street in blue shade: the town's own picture goes on so, city-paint.mjs)
    const Y = Float32Array.from({ length: far * W }, (_, k) => lum(C[0][k], C[1][k], C[2][k])), Ym = blur(Y, 14, W, far); for (let k = 0; k < far * W; k++) { const y = Y[k], f = .85 * t[k] * own[k] * step(1.16, .98, C[1][k] / (C[0][k] + 1e-4)); if (f <= 0) continue; const r = rr[floor(k / W)], g = 1 - step(38e3, 95e3, r), x = clamp(y / (Ym[k] + 1e-4), .4, 1.7), e = r * sin((k % W + .5) * KQ), n = r * cos((k % W + .5) * KQ), clay = .45 + .55 * step(-.35, .35, sin(e / 610 + 2.1 * sin(n / 930)) * sin(n / 540 + 1.7 * sin(e / 1210))), q = step(.80, 1.22, x), y2 = Ym[k] * TOWN.dark * pow(x, TOWN.hard), w = [mix(TOWN.cool[0], mix(1.08, TOWN.warm[0], clay), q), mix(TOWN.cool[1], mix(.985, TOWN.warm[1], clay), q), mix(TOWN.cool[2], mix(.93, TOWN.warm[2], clay), q)];
      for (let c = 0; c < 3; c++) C[c][k] = mix(C[c][k], mix(y * [1.00, 1.00, .96][c], y2 * w[c], g), f); }
    // the evening's land is straw, sage and fresh green, its woods a green one can still read: the picture's plains are brick (bare earth on one day in summer) and its woods nearly black. The brown a whole country
    // has is taken off, what one field is redder or greener than the next is made more of; the colour of a thing alone, no light: that is laid on it below and by the shader
    const n = rowOf(440e3) * W, h = new Float32Array(n); for (let k = 0; k < n; k++) h[k] = log((C[0][k] + .002) / (C[1][k] + .002)); const all = blur(h, 40, W, n / W);
    for (let k = 0; k < n; k++) { const a = C[0][k], b = C[1][k], c = C[2][k], y = lum(a, b, c), f = own[k] * (1 - step(250e3, 430e3, rr[floor(k / W)])) * (1 - max(sea[k], lake[k])) * (1 - step(.15, .30, min(a, b, c))) * (1 - .85 * (k < far * W ? t[k] : 0)); if (f <= 0) continue;
      let q = LAND.hue + .22 * (all[k] - .03) + LAND.field * (h[k] - all[k]); q = max(-.55, q > LAND.ripe ? LAND.ripe + .35 * (q - LAND.ripe) : q); const e = exp(q), z = LAND.blue + .12 * q, y1 = .05 * LAND.pale * pow(max(y, 1e-4) / .05, LAND.flat), g = y1 / (.25 * e + .65 + .10 * z), w = step(.042, .020, y) * step(-.05, -.22, h[k]);
      C[0][k] = mix(a, mix(g * e, y1 * LAND.wood[0], w), f); C[1][k] = mix(b, mix(g, y1 * LAND.wood[1], w), f); C[2][k] = mix(c, mix(g * z, y1 * LAND.wood[2], w), f); } } tick('towns, fields and woods');
  // the woods along the Danube: a dark belt the river lies in, wider and fainter the farther off, and beside it the wide valley floor a little paler
  { const D = new Float32Array(rowOf(420e3) * W).fill(9e9), top = D.length / W; for (let q = 0; q + 3 < DANUBE.length; q += 2) { const a = PL.m(DANUBE[q] / 1e4, DANUBE[q + 1] / 1e4), b = PL.m(DANUBE[q + 2] / 1e4, DANUBE[q + 3] / 1e4), L = hypot(b[0] - a[0], b[1] - a[1]); for (let x = 0; x < L;) {
      const e = mix(a[0], b[0], x / L), n = mix(a[1], b[1], x / L), r = hypot(e, n), tx = max(40, r * KQ); x += max(120, tx * .7); if (r < 13e3 || r > 400e3) continue; const w = r < 50e3 ? 1900 : 5200, j0 = floor(vOf(r - w) * H), j1 = min(top - 1, floor(vOf(r + w) * H)), i0 = round(atan2(e, n) / KQ), iw = floor(w / tx) + 1;
      for (let j = max(0, j0); j <= j1; j++) for (let i = i0 - iw; i <= i0 + iw; i++) { const g = (i + .5) * KQ, k = j * W + ((i % W) + W) % W, d = hypot(rr[j] * sin(g) - e, rr[j] * cos(g) - n); if (d < D[k]) D[k] = d; } } }
    for (let k = 0; k < D.length; k++) if (D[k] < 6e3 && sea[k] < .5) { const r = rr[floor(k / W)], on = step(13e3, 20e3, r) * (1 - step(300e3, 400e3, r)), y = lum(C[0][k], C[1][k], C[2][k]), wob = 700 + 500 * sin(la[k] * 310 + 2 * sin(lo[k] * 170)) + 420 * sin(lo[k] * 240) + .9 * r * KQ, f = on * .62 * step(wob + 500, wob - 200, D[k]) * step(.16, .07, y), up = on * .10 * step(5000, 2600, D[k]) * step(wob, wob + 900, D[k]);
      C[0][k] = mix(C[0][k], .024, f) * (1 + up); C[1][k] = mix(C[1][k], .038, f) * (1 + up); C[2][k] = mix(C[2][k], .020, f) * (1 + up); } } tick('the river\'s woods');
  // the light: slopes along the ring and outwards; the sun's way over the ground at each texel. The finest folds a little
  // smoothed, the forms of ten to forty texels raised, so a range is read as ridges and not as crumpled cloth
  const lit = new Float32Array(N), flat = Float32Array.from(Hh, (v, k) => max(v, 0) * (1 - sea[k])), h2 = blur(flat, 2.5), h12 = blur(flat, 14), form = Float32Array.from(flat, (v, k) => h12[k] + 1.3 * (h2[k] - h12[k]) + .62 * (v - h2[k]));
  // how the ground lies in its own country: the mean height over 12 km (bells of the size that is, in texels)
  const mean12 = new Float32Array(N), rugged = new Float32Array(N); { const T = [1.5, 5, 16, 50], B = T.map(q => blur(flat, q)); for (let j = 0; j < H; j++) { const q = clamp(log(6e3 / (deg[j] * 111195) / T[0]) / log(3.25), 0, 2.999), i = floor(q), f = q - i; for (let x = 0; x < W; x++) { const k = j * W + x; mean12[k] = mix(B[i][k], B[i + 1][k], f); } } rugged.set(blur(Float32Array.from(flat, (v, k) => abs(v - mean12[k])), 16)); }
  const se = SUN[1] * Math.PI / 180, sunAt = r => { const b = mix(SUN[0], SUNFAR, step(1e5, 6e5, r)) * Math.PI / 180; return [cos(se) * sin(b), sin(se), cos(se) * cos(b)]; };   // east, up, north at the spot, for a ring
  const mu = new Float32Array(N), slope = new Float32Array(N), north = new Float32Array(N);
  for (let j = 0; j < H; j++) {
    const r = rr[j], SV = sunAt(r), th = r / R, st = sin(th), ct = cos(th), d = KQ * R * st, tall = min(4.2, 1.15 * PL.exag(r) + .75 * clamp(Math.log2(d / 215), 0, 4)), up = min(H - 1, j + 1) * W, dn = max(0, j - 1) * W;
    for (let i = 0; i < W; i++) {
      const k = j * W + i, a = (i + .5) * KQ, sa = sin(a), ca = cos(a), hx = (form[j * W + (i + 1) % W] - form[j * W + (i + W - 1) % W]) / (2 * d) * tall, hy = (form[up + i] - form[dn + i]) / (2 * d) * tall;
      // the sun in the texel's own frame: outwards, along the ring, up
      const o = SV[0] * sa + SV[2] * ca, so = o * ct - SV[1] * st, sr = SV[0] * ca - SV[2] * sa, su = o * st + SV[1] * ct; mu[k] = su; slope[k] = hypot(hx, hy) / tall; north[k] = -(-hx * sa + hy * ca) / tall;
      const h = max(su, .13), q = sqrt(max(1e-6, 1 - h * h)) / (hypot(so, sr) || 1), l = 1 / sqrt(1 + hx * hx + hy * hy), n = max(0, (h - hx * sr * q - hy * so * q) * l) / h;
      // its shade: along the way to the sun, does anything stand higher (soft over about five degrees)
      let s = 1; const te = h / sqrt(1 - h * h), lay = hypot(so, sr) || 1; if (sea[k] < .5) { let x = d * 1.3; const e0 = r * sa, n0 = r * ca, de = (so * sa + sr * ca) / lay, dn2 = (so * ca - sr * sa) / lay, base = form[k]; for (let m = 0; m < 13 && x < 9e4; m++, x *= 1.5) { const e = e0 + de * x, nn = n0 + dn2 * x, rise = (near(form, hypot(e, nn), atan2(e, nn)) - base) * tall * .8 / x; s = min(s, 1 - step(te - .03, te + .06, rise)); if (s < .02) break; } }
      // (the plain a step darker than any slope that faces the sun: that ratio is the evening)
      const v = n < 1 ? n * .86 : .86 + (n - 1) * .95; lit[k] = min(4, max(v * (.10 + .90 * s), (.07 + .26 * step(-420, 420, Hh[k] - mean12[k])) * (.72 + .42 * north[k])));
      // the noon shade in Sentinel's pictures, taken back (a sun in the south-south-east, 58 degrees up)
      if (own[k] > 0 && sea[k] < .5) { const b = 155 * Math.PI / 180, t = tall / 2, no = clamp((.85 - (hx * (sin(b) * ca - cos(b) * sa) + hy * (sin(b) * sa + cos(b) * ca)) / t * .53) * l / .85, .5, 1.35), f = pow(no, -.6 * own[k]); for (let c = 0; c < 3; c++) C[c][k] *= f; }
    }
  } tick('light');
  // rock and snow by height, laid finer than those pictures have them; the valleys' blue; the sea by its tone: nearly black over the deep, greener over the shelves, the banks' own milk
  const reed = hex('#4b4e36'), rock = hex('#8a827c'), snow = hex('#f0ece8'), mist = hex('#7f8898'), lakeIn = blur(lake, 10), lakeOut = blur(lake, 3.7), even = [0, 1, 2].map(c => blur(C[c], 2.5)), pale = blur(Float32Array.from(C[0], (v, k) => step(.16, .42, min(v, C[1][k], C[2][k]))), 2), deep = [.0034, .0110, .0270], shelf = [.0052, .0175, .0305], sky1 = S.p('g-sky', true), shoalAt = S.p('g-col');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, r0 = rr[j], alp = step(1500, 2000, Hh[k]) * (1 - step(1.1e6, 1.7e6, r0)); let R1 = C[0][k], G1 = C[1][k], B1 = C[2][k];
    if (alp) {
      // (the picture's own snow is specks: ours is laid for it.) Snow where it is high, held on the north sides and in the hollows of the crests, in one piece; bare rock under it and on what is steep
      R1 = mix(R1, min(even[0][k], .10), alp); G1 = mix(G1, min(even[1][k], .10), alp); B1 = mix(B1, min(even[2][k], .09), alp);
      const far = 260 * step(1.5e5, 6e5, r0), hi = Hh[k] + far + 420 * clamp(north[k] * 2.2, -1, 1) + 700 * (pale[k] - .35), ro = alp * clamp(step(1750, 2250, Hh[k] + far + 500 * (slope[k] - .3)) + step(.5, .8, slope[k]) * .5) * .7, sn = alp * step(2300, 2700, hi) * (1 - .5 * step(.75, 1.1, slope[k]));
      R1 = mix(mix(R1, rock[0] * .7, ro), snow[0], sn); G1 = mix(mix(G1, rock[1] * .7, ro), snow[1], sn); B1 = mix(mix(B1, rock[2] * .7, ro), snow[2], sn);
    }
    // what lies low in its own country is blue and dim, and evening mist lies in the valleys of the mountains
    const s = max(sea[k], lake[k]), low = clamp((mean12[k] - Hh[k]) / 800, 0, 1) * (1 - s) * (1 - step(1.2e6, 2e6, r0)), up = clamp((Hh[k] - mean12[k]) / 900, 0, .12), mi = (1 - s) * .16 * step(60, 260, rugged[k]) * step(-60, 420, mean12[k] - Hh[k]) * exp(-max(0, Hh[k] - 500) / 500) * (1 - step(5e5, 1.1e6, r0));
    R1 *= 1 - .36 * low + up; G1 *= 1 - .30 * low + up; B1 *= 1 - .18 * low + up; R1 = mix(R1, mist[0] * .7, mi); G1 = mix(G1, mist[1] * .7, mi); B1 = mix(B1, mist[2] * .7, mi); if (mi > 0) lit[k] = mix(lit[k], min(lit[k], .8), .5 * mi);
    if (sea[k] > 0) {
      sky1.at(la[k], lo[k], max(deg[j], .05), v3); const tone = v3[1], q = [0, 1, 2].map(n => mix(deep[n], shelf[n], 1 - step(.27, .52, tone))), sh = clamp(1 - tone * 4) * .75; if (sh > 0) { shoalAt.at(la[k], lo[k], deg[j], v3); const ice = step(68, 74, abs(la[k])) * step(.10, .25, v3[0]), m = mix(sh, clamp(1 - tone * 4), ice); for (let c = 0; c < 3; c++) q[c] = mix(q[c], v3[c] * mix([.55, .75, .85][c], 1, ice), m); }
      R1 = mix(R1, q[0], sea[k]); G1 = mix(G1, q[1], sea[k]); B1 = mix(B1, q[2], sea[k]); lit[k] = mix(lit[k], 1, sea[k]);
    }
    // the two great lakes: shallow and reedy at their shore
    if (lakeOut[k] > .02 && r0 < 3e5) { const e = step(.04, .5, lakeOut[k]) * (1 - lake[k]) * .7, c = step(.5, .98, lakeIn[k]), l = lake[k]; R1 = mix(mix(R1, reed[0], e), mix(.015, .0115, c), l); G1 = mix(mix(G1, reed[1], e), mix(.036, .0235, c), l); B1 = mix(mix(B1, reed[2], e), mix(.034, .0265, c), l); lit[k] = mix(lit[k], .95, l); }
    // (the deserts paler: from out there sand is buff, and the low sun reddens it anyway)
    { const y = lum(R1, G1, B1), f = .34 * step(1.5, 2.6, R1 / (B1 + .01)) * step(.12, .24, y) * (1 - s); R1 = mix(R1, y * 1.05, f); G1 = mix(G1, y * 1.05, f); B1 = mix(B1, y * 1.05, f); }
    C[0][k] = R1; C[1][k] = G1; C[2][k] = B1;
  }
  // (inside the first ring there is no picture: towards it the town becomes its own mean, or its texels stand as spokes)
  { const j1 = rowOf(5200); for (const F of [...C, lit]) { let m = 0; for (let k = 0; k < j1 * W; k++) m += F[k]; m /= j1 * W; const s = blur(F.slice(0, 2 * j1 * W), 30, W, 2 * j1); for (let j = 0; j < j1; j++) { const e = 1 - step(2250, 2900, rr[j]), f = 1 - step(2200, 2450, rr[j]); for (let i = 0; i < W; i++) { const k = j * W + i; F[k] = mix(mix(F[k], s[k], e), m, f); } } } } tick('grade');
  // the day's weather with all its tones, from the finest veil to the thick of a storm: how much cloud the satellite saw, 0 to 1
  const cl = new Float32Array(N); for (let j = rowOf(150e3); j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, a = la[k], o = lo[k]; sky1.at(a, (o - TURN + 540) % 360 - 180, deg[j] * .9, v3); let c = v3[2], out = 9; for (const e of CLEAR) out = min(out, hypot((a - e[0]) / e[2], (o - e[1]) / e[3]));
    // (as a tide that goes out: the thin goes first, what is left keeps its own shape)
    const t = 1 - step(.95, 2.0, out); if (t > 0) c = max(0, c - t * 1.02) / max(.05, 1 - t * .9) * (1 - t); { const g = (i + .5) * KQ; cl[k] = finer(clamp(c), rr[j] / 1e3 * sin(g), rr[j] / 1e3 * cos(g)); }
  } tick('clouds');
  const day = { rgb: C, light: new Float32Array(N) }, stop = Float32Array.from(cl, c => 1 - exp(-3.1 * c * c)), body = blur(stop, 1.4), white = [.445, .460, .480], blue = [.315, .355, .425];
  for (let j = 0; j < H; j++) { const r = rr[j], SV = sunAt(r), th = r / R, st = sin(th), ct = cos(th), d = KQ * R * st; for (let i = 0; i < W; i++) {
    const k = j * W + i; let ro = lit[k]; if (r > 1.5e5) {
      const a = (i + .5) * KQ, sa = sin(a), ca = cos(a), o = SV[0] * sa + SV[2] * ca, so = o * ct - SV[1] * st, sr = SV[0] * ca - SV[2] * sa, l = hypot(so, sr) || 1, h = max(mu[k], .1), de = (so * sa + sr * ca) / l, dn = (so * ca - sr * sa) / l, at = (F, x) => { const e = r * sa + de * x, n = r * ca + dn * x; return near(F, hypot(e, n), atan2(e, n)); }, c = stop[k], c1 = cl[k];
      // its shade on the ground, thrown from 7 km up
      const sh = at(body, d * 1.2 + 7000 / max(h, .2) * .7), s = 1 - .66 * sh * (1 - c); ro *= s; const cut = 1 - .34 * sh * (1 - c); for (let q = 0; q < 3; q++) C[q][k] *= cut;
      if (c > .002) {
        // its own relief: what is thicker than its neighbour towards the sun catches the light, what is thinner lies in its shade
        const low = 1 - step(.05, .75, mu[k]), r1 = (c1 - at(cl, max(d * 1.6, 9000))) * .60 + (c1 - at(cl, max(d * 4, 26000))) * .50 + (c1 - at(cl, max(d * 9, 80000))) * .35, up = clamp(.62 + .40 * step(.35, 1, c1) + r1 * (.55 + 1.25 * low), .22, 1.45), w = clamp(up), dusk = .26 + .74 * step(-.02, .30, mu[k]); for (let q = 0; q < 3; q++) C[q][k] = mix(C[q][k], mix(blue[q], white[q], w) * dusk, c); ro = mix(ro, up, c);
      }
    }
    day.light[k] = ro;
  } }
  // the evening's own weather over the middle of Europe (earth-weather.mjs): its shade takes the sun from the land and leaves the sky, so shaded land is blue and dim and never black
  { const w = await evening; tick('weather come'); for (let k = w.j0 * W; k < w.j1 * W; k++) { const s = w.shade[k], c = w.cover[k], v = w.veil[k] * (1 - c), l = w.light[k], lo1 = clamp((l - .14) / .75), dusk = .26 + .74 * step(-.02, .30, mu[k]);
      day.light[k] = mix(mix(day.light[k] * (1 - .80 * s), 1.3 * l, c), 1.15, v); for (let q = 0; q < 3; q++) C[q][k] = mix(mix(C[q][k] * (1 - [.22, .16, .05][q] * s), mix([.33, .38, .44][q], [.92, .89, .75][q], lo1) * dusk, c), [.60, .60, .60][q] * dusk, v); } }
  // the shadows of the small modelled clouds (earth-cloud.mjs), each puff's, from the height it is drawn at, thrown soft to the east; the sun a good deal higher than it is, so that each lies near its own cloud and is read as its
  { const deep = new Float32Array(N), a = (SUN[0] + 180) * Math.PI / 180; for (const c of sky()) for (const p of c.puffs) { const z = p.up / Math.tan(.42), x = p.x + z * sin(a), y = p.y + z * cos(a), r0 = hypot(x, y), w0 = p.half * .95 * (1 + .9 * p.flat), q = max(w0, 1.1 * r0 * KQ); if (r0 < 9000) continue;
    const j0 = floor(vOf(r0 - 2.2 * q) * H), j1 = floor(vOf(r0 + 2.2 * q) * H), w = floor(2.2 * q / r0 / KQ) + 1, i0 = round(atan2(x, y) / KQ); for (let j = max(0, j0); j <= min(H - 1, j1); j++) for (let i = i0 - w; i <= i0 + w; i++) { const g = (i + .5) * KQ, e = hypot(rr[j] * sin(g) - x, rr[j] * cos(g) - y) / q; deep[j * W + ((i % W) + W) % W] += 1.5 * p.dense * exp(-e * e) * min(1, (w0 / q) ** 2); } }
    for (let k = 0; k < N; k++) if (deep[k] > .004) { const t = 1 - exp(-deep[k]); day.light[k] *= 1 - .74 * t; for (let c = 0; c < 3; c++) C[c][k] *= 1 - [.30, .24, .12][c] * t; } }
  tick('weather laid on');
  return { day, sea, lake, cloud: stop, H: Hh, la, lo, rr, mu, deg, S, tick };
}
// the picture in two, as the card holds it: half as many texels each way with the colour and the light (rgb, light), and all of them
// with one number, how much brighter the texel is than the coarse one stretched over it (FINE stops from black to white). An eye
// sees colour coarser than light: so 18 MB show what 30 did, and a fifth finer
export const FINE = 5, W1 = W / 2, H1 = H / 2;
export function split({ rgb: C, light: L }) {
  const n = W1 * H1, rgb = [0, 1, 2].map(() => new Float32Array(n)), light = new Float32Array(n), fine = new Float32Array(W * H), Y = new Float32Array(n), AMB = .3;
  for (let j = 0; j < H1; j++) for (let i = 0; i < W1; i++) { const q = j * W1 + i, K = [0, 1, W, W + 1].map(o => 2 * j * W + 2 * i + o), s = [0, 0, 0]; let l = 0, w = 0; for (const k of K) { const y = lum(C[0][k], C[1][k], C[2][k]) + 1e-4; l += y * L[k]; w += y; for (let c = 0; c < 3; c++) s[c] += C[c][k] * (L[k] + AMB) / 4; } l /= w; light[q] = l; for (let c = 0; c < 3; c++) rgb[c][q] = s[c] / (l + AMB); Y[q] = lum(s[0], s[1], s[2]); }
  for (let j = 0; j < H; j++) { const y = clamp((j + .5) / 2 - .5, 0, H1 - 1.001), b = floor(y), g = y - b; for (let i = 0; i < W; i++) { const k = j * W + i, x = ((i + .5) / 2 - .5 + W1) % W1, a = floor(x), f = x - a, a1 = (a + 1) % W1, at = (Y[b * W1 + a] * (1 - f) + Y[b * W1 + a1] * f) * (1 - g) + (Y[(b + 1) * W1 + a] * (1 - f) + Y[(b + 1) * W1 + a1] * f) * g; fine[k] = clamp(.5 + Math.log2((lum(C[0][k], C[1][k], C[2][k]) * (L[k] + AMB) + 2e-4) / (at + 2e-4)) / FINE); } }
  return { rgb, light, fine };
}
// the city lights: how bright the Black Marble is, over its own dark ground, in the colours of street lamps; W2 by H2. Inside
// 1,900 km only their soft glow is painted: the lamps themselves are points there (lamps)
const night = (S, la, lo1, size, v) => { let left = 1, l = 0; for (const p of S.night || (S.night = ['night-640', 'night-world'].map(n => S.p(n)))) { const q = p.inside(la, lo1); if (q <= 0) continue; p.at(la, lo1, size, v); l += left * q * max(0, v[0] - .35 * v[2] - .008) * 1.25; left *= 1 - q; if (left < 1e-3) break; } return l; };
export function lights(B, W2, H2) {
  const { S } = B, v = [0, 0, 0], L = new Float32Array(W2 * H2), out = new Float32Array(W2 * H2);
  for (let j = 0; j < H2; j++) { const r = rOf((j + .5) / H2), d = TAU / W2 * R * sin(r / R) / 111195, jj = min(H - 1, floor((j + .5) / H2 * H)); for (let i = 0; i < W2; i++) {
    const a = (i + .5) / W2 * TAU, g = PL.latlon(r * sin(a), r * cos(a)), c = B.cloud[jj * W + min(W - 1, floor((i + .5) / W2 * W))]; L[j * W2 + i] = pow(clamp(night(S, g[0], (g[1] + 540) % 360 - 180, d * .8, v) * 1.35), 1.15) * (1 - .94 * step(.1, .6, c)); } }
  const G = blur(L, 1.3, W2, H2), G2 = blur(L, 3.3, W2, H2);
  for (let j = 0; j < H2; j++) { const near = 1 - step(1.5e6, 2.3e6, rOf((j + .5) / H2)); for (let i = 0; i < W2; i++) { const k = j * W2 + i; out[k] = sqrt(clamp(mix(L[k], .55 * L[k] + .10 * G[k] + .08 * G2[k], near))); } }
  return out;
}
// the lamps inside 1,900 km: a town is a handful of points, more and closer for a great one, strewn where the Black Marble is
// bright. Each: [bearing, distance, how bright 0..1, how pale, its own chance 0..1]
export function lamps(S, n) {
  const v = [0, 0, 0], rnd = (s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(4711), cells = [], Q = TAU / 1100, up = S.p('g-sky', true), w = [0, 0, 0];
  // (under the day's cloud a lamp is hardly there: the picture of it is turned as bake() turns it)
  const veil = (a, o, r) => { if (r < 3e5) return 1; up.at(a, (o - TURN + 540) % 360 - 180, .06, w); let out = 9; for (const e of CLEAR) out = min(out, hypot((a - e[0]) / e[2], (o - e[1]) / e[3])); const t = 1 - step(.95, 2.0, out); return 1 - .93 * step(.12, .5, w[2] * (1 - t)); };
  // (cells as wide as a share of their distance: as many lamps far as near. Of each the light it holds)
  for (let r = 9000; r < 1.95e6; r *= 1 + Q) for (let i = 0; i < 1100; i++) { const a = (i + .5) * Q, g = PL.latlon(r * sin(a), r * cos(a)), l = night(S, g[0], (g[1] + 540) % 360 - 180, max(.0045, Q * r / 111195), v); if (l > .035) cells.push([a, r, pow(l, 1.15) * veil(g[0], (g[1] + 540) % 360 - 180, r), (r / (r + 6e4)) ** 1.3]); }
  let sum = 0; for (const c of cells) sum += pow(c[2], .8) * c[3]; const out = []; let keep = 0;
  for (const c of cells) { keep += pow(c[2], .8) * c[3] / sum * n; for (; keep > rnd(); keep--) { const g = () => (rnd() + rnd() + rnd() - 1.5) * 1.1; out.push([((c[0] + g() * Q) % TAU + TAU) % TAU, c[1] * (1 + g() * Q), clamp(.30 + .9 * c[2]) * (.55 + .45 * rnd()), clamp(c[2] * 1.3 - .1 + .3 * (rnd() - .5)), rnd()]); } }
  return out.sort((a, b) => b[1] - a[1]);
}
// a tile of real country that repeats, for what is finer than the round picture under your own feet: light against dark, about .5, and
// nothing broader than a field or two in it (the picture has that): 13 km of the Marchfeld from the air, 6.3 m a texel, with its lanes, hedges, trees and roofs
export const TILE = 13000;
export function fields(S, n) {
  const e = n >> 4, m = n + e, d = TILE / n, v = [0, 0, 0], P = S.p('air-fields'), b = P.box, F = new Float32Array(m * m), T = new Float32Array(n * n);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const s = d / 111195; P.at(b[3] - y * s - .001, b[0] + .002 + x * s / cos(48.27 * Math.PI / 180), s, v); F[y * m + x] = log(.012 + .3 * v[0] + .59 * v[1] + .11 * v[2]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x < e ? x / e : 1, c = y < e ? y / e : 1, r = j => a * F[j * m + x] + (1 - a) * F[j * m + min(m - 1, x + n)]; T[y * n + x] = c * r(y) + (1 - c) * r(min(m - 1, y + n)); }
  const pad = 160, wrap = new Float32Array(n * (n + 2 * pad)); for (let y = 0; y < n + 2 * pad; y++) wrap.set(T.subarray((y + n - pad) % n * n, (y + n - pad) % n * n + n), y * n);   // (it repeats up and down too: without that its edge is a line across the land)
  const lo = blur(wrap, 48, n, n + 2 * pad).subarray(pad * n); let sd = 0, q = 0; for (let k = 0; k < n * n; k++) { T[k] -= lo[k]; sd += T[k] * T[k]; } sd = sqrt(sd / n / n); for (let k = 0; k < n * n; k++) q += T[k] = .5 + .46 * Math.tanh(T[k] / sd / 1.9);
  // (its mean is .5 to a hair, so far off, where only the mean is left, the land keeps its own tone)
  q = q / n / n - .5; for (let k = 0; k < n * n; k++) T[k] -= q; return { tile: T, say: `the fields' own spread ${sd.toFixed(2)}` };
}
if (!isMainThread && workerData === 'weather') { const w = skies(); parentPort.postMessage(w, [...new Set([w.cover, w.light, w.shade, w.veil, w.top].map(a => a.buffer))]); }
