// The pictures of the Earth of All the way in 3, made from real ones (src/notes/S1.md says whose): one round picture of the
// whole way from the ball to Vienna. Its columns are bearings about the spot, its rows rings, each wider by one factor, so
// a texel is a fixed share (1/265) of its distance from the spot: as sharp at 2 km as at 5,000, one picture without a seam
// for the globe and the land. Rows are even on the stereographic plane, so the picture keeps angles all over the ball.
//   earth.day   colour (land, sea, the day's clouds), alpha the light on the relief: sqrt(light / 4), 1 for flat open ground
//   earth.dusk  the city lights' colour
// The order: Blue Marble for all; inside 500 km Sentinel-2 2016 brought to Blue Marble's averages, so a finer picture seen
// from further away is the coarser one; sea by depth; the noon shade taken out; then clouds, their shade, and the light of
// a low sun in the west-north-west on real heights with real shadows. Colours are linear in here.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
import { sky } from './earth-cloud.mjs';
import { DANUBE } from './earth-danube.mjs';

const TAU = 2 * Math.PI, R = 6371000, { exp, log, hypot, sin, cos, tan, atan, atan2, min, max, floor, ceil, sqrt, abs, pow, round } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const W = 1664, H = 2496, R0 = 2200, KQ = TAU / W;
// metres from the spot along the ground <-> the picture's v (0 inside, 1 outside); past the last ring it stays at 1
export const vOf = r => log(2 * R * tan(min(r / (2 * R), 1.5607)) / R0) / (KQ * H), rOf = v => 2 * R * atan(R0 * exp(v * KQ * H) / (2 * R));
const LIN = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : pow((v + .055) / 1.055, 2.4); });
const srgb = c => (c <= .0031308 ? 12.92 * c : 1.055 * pow(c, 1 / 2.4) - .055);
export const hex = h => [1, 3, 5].map(i => LIN[parseInt(h.slice(i, i + 2), 16)]);
// the sun of the way down (look.js, the rows Z 6.4 to 4.6): its bearing and height at Vienna, one direction for the whole ball
export const SUN = [301, 11];

// ------------------------------------------------------------------------------------------------ the sources --
class Pic {   // a picture of 8 bits a channel with its smaller copies, by [lat, lon]
  constructor(f) {
    const b = fs.readFileSync(f), n = b.indexOf(10), h = b.toString('latin1', 0, n).split(' '); this.box = h.slice(4).map(Number); this.world = this.box[2] - this.box[0] > 359; let d = b.subarray(n + 1), w = +h[1], k = +h[2]; this.L = [{ d, w, h: k }];
    while (w > 8 && k > 8) {
      const W2 = w >> 1, H2 = k >> 1, o = new Uint8Array(3 * W2 * H2);
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = 3 * (2 * y * w + 2 * x), j = i + 3 * w, q = 3 * (y * W2 + x); for (let c = 0; c < 3; c++) o[q + c] = round(255 * srgb((LIN[d[i + c]] + LIN[d[i + c + 3]] + LIN[d[j + c]] + LIN[d[j + c + 3]]) / 4)); }
      d = o; w = W2; k = H2; this.L.push({ d, w, h: k });
    }
    this.per = (this.box[3] - this.box[1]) / this.L[0].h;
  }
  // how far inside its edge (0 at it, 1 from a twelfth of its width in)
  inside(la, lo) { if (this.world) return 1; const b = this.box, x = (lo - b[0]) / (b[2] - b[0]), y = (la - b[1]) / (b[3] - b[1]); return clamp(12 * min(x, 1 - x, y, 1 - y)); }
  one(l, fx, fy, o, k) {
    const { d, w, h } = this.L[l]; let x = fx * w - .5, y = clamp(fy * h - .5, 0, h - 1.001); if (this.world) x = (x + w) % w; else x = clamp(x, 0, w - 1.001);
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
export function sources(dir) { const p = n => new Pic(path.join(dir, n + '.ppm')), h = n => new Dem(path.join(dir, n + '.dem')); return { p, h, dems: ['h-64', 'h-256', 'h-1024', 'h-4096', 'h-world'].map(h) }; }
// the ground's height (m over the sea, the sea's floor under it) over `size` degrees: the finest file that holds the place
export function heightAt(D, la, lo, size) {
  let v = 0, left = 1;
  for (const d of D) { const xy = d.xy(la, lo), k = d.world ? 1 : clamp(12 * min(xy[0], 1 - xy[0], xy[1], 1 - xy[1])); if (k <= 0) continue; v += left * k * d.at(la, lo, size, xy); left *= 1 - k; if (left < 1e-3) break; }
  return v;
}

// ------------------------------------------------------------------------------------------------- the frame --
// every texel's place, and the light's direction there
function places() {
  const la = new Float32Array(W * H), lo = new Float32Array(W * H), rr = new Float64Array(H);
  for (let j = 0; j < H; j++) { const r = rr[j] = rOf((j + .5) / H); for (let i = 0; i < W; i++) { const a = (i + .5) * KQ, g = PL.latlon(r * sin(a), r * cos(a)), k = j * W + i; la[k] = g[0]; lo[k] = (g[1] + 540) % 360 - 180; } }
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
export function bake(dir, say = () => {}) {
  const T0 = Date.now(), tick = m => say(`${((Date.now() - T0) / 1000).toFixed(1)} s ${m}`), S = sources(dir), N = W * H, { la, lo, rr } = places(), deg = rr.map((r, j) => KQ * R * sin(r / R) / 111195), v3 = [0, 0, 0]; tick('places');
  const C = [0, 1, 2].map(() => new Float32Array(N)), rowOf = r => clamp(floor(vOf(r) * H), 0, H);
  // the heights
  const Hh = new Float32Array(N); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; Hh[k] = heightAt(S.dems, la[k], lo[k], deg[j]); } tick('heights');
  // Blue Marble, coarse to fine
  { const L = ['bm-1024', 'bm-4096', 'bm-world'].map(S.p); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; let left = 1; for (const p of L) { const q = p.inside(la[k], lo[k]); if (q <= 0) continue; p.at(la[k], lo[k], deg[j], v3); const f = left * q; for (let c = 0; c < 3; c++) C[c][k] += f * v3[c]; left -= f; if (left < 1e-3) break; } } } tick('Blue Marble');
  // where the sea is, and how deep: the heights say, and the picture where they are too coarse; the lakes by their colour
  const sea = new Float32Array(N), lake = new Float32Array(N);
  for (let k = 0; k < N; k++) { const r = C[0][k], g = C[1][k], b = C[2][k], dark = 1 - step(.012, .035, lum(r, g, b)), blue = step(-.1, .5, (b - g) / (g + .003)), low = step(2.5, -1, Hh[k]) * (1 - step(.03, .075, lum(r, g, b))) * step(-.75, -.45, (b - g) / (g + .003)); sea[k] = max(dark * blue * (Hh[k] < 60 ? 1 : .7), low); }
  { const m = blur(sea, 1); for (let k = 0; k < N; k++) sea[k] = step(.3, .62, m[k]); }
  // Sentinel-2 inside 500 km, brought to the averages of Blue Marble round each place
  { const far = rowOf(440e3), L = ['s2-64', 's2-256', 's2-1024'].map(S.p), Q = [0, 1, 2].map(() => new Float32Array(N)), K = new Float32Array(N);
    for (let j = 0; j < far; j++) for (let i = 0; i < W; i++) { const k = j * W + i; let left = 1; for (const p of L) { const q = p.inside(la[k], lo[k]); if (q <= 0) continue; p.at(la[k], lo[k], deg[j], v3); const f = left * q; for (let c = 0; c < 3; c++) Q[c][k] += f * v3[c]; left -= f; if (left < 1e-3) break; } K[k] = (1 - left) * (1 - step(280e3, 430e3, rr[j])); if (left > 1e-3) for (let c = 0; c < 3; c++) Q[c][k] += left * C[c][k]; }
    for (let k = far * W; k < N; k++) for (let c = 0; c < 3; c++) Q[c][k] = C[c][k];
    // the two great lakes: where the ground lies as flat as their water, 100 and 112 m up, and is as green
    for (let j = 0; j < far; j++) for (let i = 0; i < W; i++) { const k = j * W + i, r = Q[0][k], g = Q[1][k], b = Q[2][k], a = la[k], o = lo[k]; if (Hh[k] > 2 && (hypot((a - 46.88) / .24, (o - 17.73) / .55) < 1 || hypot((a - 47.80) / .2, (o - 16.75) / .13) < 1)) lake[k] = (a < 47.3 ? abs(Hh[k] - 100.2) < 1.6 && r < .75 * g : abs(Hh[k] - 112.4) < 3.4 && a > 47.66 && o < 16.72 + .95 * (a - 47.66) && g > .058 && r < .62 * g && b > .55 * g) ? 1 : 0; }
    { const m = blur(lake, 1.6); for (let k = 0; k < far * W; k++) lake[k] = step(.38, .6, m[k]); }
    for (let c = 0; c < 3; c++) { const a = blur(C[c], 42), b = blur(Q[c], 42); for (let k = 0; k < far * W; k++) { const f = clamp((a[k] + .002) / (b[k] + .002), .3, 3.5) * Q[c][k]; C[c][k] = mix(C[c][k], f, K[k] * (1 - sea[k])); } } } tick('Sentinel-2');
  // the light: slopes along the ring and outwards; the sun's way over the ground at each texel. The finest folds a little
  // smoothed, the forms of ten to forty texels raised, so a range is read as ridges and not as crumpled cloth
  const lit = new Float32Array(N), flat = Float32Array.from(Hh, v => max(v, 0)), h2 = blur(flat, 2.2), h12 = blur(flat, 12), wide = blur(flat, 34), form = Float32Array.from(flat, (v, k) => h12[k] + 1.3 * (h2[k] - h12[k]) + .62 * (v - h2[k]));
  // how the ground lies in its own country: the mean height over 12 and over 24 km (bells of the size that is, in texels)
  const mean12 = new Float32Array(N), mean24 = new Float32Array(N), rugged = new Float32Array(N); { const T = [1.5, 5, 16, 50], B = T.map(q => blur(flat, q)); for (const [m, F] of [[6e3, mean12], [12e3, mean24]]) for (let j = 0; j < H; j++) { const q = clamp(log(m / (deg[j] * 111195) / T[0]) / log(3.25), 0, 2.999), i = floor(q), f = q - i; for (let x = 0; x < W; x++) { const k = j * W + x; F[k] = mix(B[i][k], B[i + 1][k], f); } } rugged.set(blur(Float32Array.from(flat, (v, k) => abs(v - mean12[k])), 14)); }
  const sb = SUN[0] * Math.PI / 180, se = SUN[1] * Math.PI / 180, SV = [cos(se) * sin(sb), sin(se), cos(se) * cos(sb)];   // east, up, north at the spot
  const mu = new Float32Array(N), slope = new Float32Array(N), north = new Float32Array(N);
  for (let j = 0; j < H; j++) {
    const r = rr[j], th = r / R, st = sin(th), ct = cos(th), d = KQ * R * st, tall = min(4.2, 1.15 * PL.exag(r) + .75 * clamp(Math.log2(d / 250), 0, 4)), up = min(H - 1, j + 1) * W, dn = max(0, j - 1) * W;
    for (let i = 0; i < W; i++) {
      const k = j * W + i, a = (i + .5) * KQ, sa = sin(a), ca = cos(a), hx = (form[j * W + (i + 1) % W] - form[j * W + (i + W - 1) % W]) / (2 * d) * tall, hy = (form[up + i] - form[dn + i]) / (2 * d) * tall;
      // the sun in the texel's own frame: outwards, along the ring, up
      const o = SV[0] * sa + SV[2] * ca, so = o * ct - SV[1] * st, sr = SV[0] * ca - SV[2] * sa, su = o * st + SV[1] * ct; mu[k] = su; slope[k] = hypot(hx, hy) / tall; north[k] = -(-hx * sa + hy * ca) / tall;
      const h = max(su, .13), q = sqrt(max(1e-6, 1 - h * h)) / (hypot(so, sr) || 1), l = 1 / sqrt(1 + hx * hx + hy * hy), n = max(0, (h - hx * sr * q - hy * so * q) * l) / h;
      // its shade: along the way to the sun, does anything stand higher (soft over about five degrees)
      let s = 1; const te = h / sqrt(1 - h * h), lay = hypot(so, sr) || 1; if (Hh[k] > -1) { let x = d * 1.3; const e0 = r * sa, n0 = r * ca, de = (so * sa + sr * ca) / lay, dn2 = (so * ca - sr * sa) / lay, base = form[k]; for (let m = 0; m < 13 && x < 9e4; m++, x *= 1.5) { const e = e0 + de * x, nn = n0 + dn2 * x, rise = (near(form, hypot(e, nn), atan2(e, nn)) - base) * tall * .8 / x; s = min(s, 1 - step(te - .03, te + .06, rise)); if (s < .02) break; } }
      // (the plain a step darker than any slope that faces the sun: that ratio is the evening)
      const v = n < 1 ? n * .86 : .86 + (n - 1) * .95; lit[k] = min(4, max(v * (.10 + .90 * s), (.07 + .26 * step(-420, 420, Hh[k] - mean12[k])) * (.72 + .42 * north[k])));
      // the noon shade in the pictures, taken back (a sun in the south-south-east, 58 degrees up)
      if (sea[k] < .5) { const b = 155 * Math.PI / 180, t = tall / 2, no = clamp((.85 - (hx * (sin(b) * ca - cos(b) * sa) + hy * (sin(b) * sa + cos(b) * ca)) / t * .53) * l / .85, .5, 1.35), f = pow(no, -.6); for (let c = 0; c < 3; c++) C[c][k] *= f; }
    }
  } tick('light');
  // the flood woods along the Danube: how far each place lies from its middle line, in the river's own fringe (0 at the water, 1 at its end)
  const wood = new Float32Array(N).fill(9); { let P = []; for (let i = 0; i < DANUBE.length; i += 2) P.push(PL.m(DANUBE[i] / 1e4, DANUBE[i + 1] / 1e4)); P = P.filter(p => hypot(...p) < 6e5); let at = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.ceil(l / max(150, .7 * KQ * hypot(...b)))); for (let q = 0; q < n; q++) { const f = q / n, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, r0 = hypot(x, y); if (r0 < R0) continue; const s = (at + l * f) / 1000, d = KQ * r0, half = max(1.5 * d, 380 + 300 * (1 + sin(s * .9 + 2 * sin(s * .37)) * cos(s * .23 + 1))), g = half + d, j0 = max(0, floor(vOf(max(R0, r0 - g)) * H)), j1 = min(H - 1, floor(vOf(r0 + g) * H)), w = Math.ceil(g / d), i0 = round(atan2(x, y) / KQ); for (let j = j0; j <= j1; j++) for (let i2 = i0 - w; i2 <= i0 + w; i2++) { const an = (i2 + .5) * KQ, k = j * W + ((i2 % W) + W) % W, e = hypot(rr[j] * sin(an) - x, rr[j] * cos(an) - y) / half; if (e < wood[k]) wood[k] = e; } } at += l; } }
  // the grade: what the pictures hold, as an eye over the air sees it; the sea by its depth; rock and snow by height; the valleys' blue
  const deep = hex('#1f3850'), mid = hex('#2b4a5e'), shelf = hex('#4d7579'), reed = hex('#5f6440'), rock = hex('#8a827c'), snow = hex('#f0ece8'), mist = hex('#7f8898'), flood = hex('#2f3f2c'), lakeIn = blur(lake, 9), lakeOut = blur(lake, 3.2), even = [0, 1, 2].map(c => blur(C[c], 2.2)), pale = blur(Float32Array.from(C[0], (v, k) => step(.16, .42, min(v, C[1][k], C[2][k]))), 2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, r0 = rr[j], alp = step(1500, 2000, Hh[k]) * (1 - step(1.1e6, 1.7e6, r0)); let r = C[0][k], g = C[1][k], b = C[2][k];
    if (alp) { r = mix(r, min(even[0][k], .13), alp); g = mix(g, min(even[1][k], .13), alp); b = mix(b, min(even[2][k], .12), alp); }   // (the picture's own snow is specks: ours is laid below)
    const y = lum(r, g, b), k1 = pow(y + .0015, .78) * .8 / (y + .0015), m = .3; let R1 = mix(r, y, m) * k1 * .96, G1 = mix(g, y, m + .1) * k1, B1 = mix(b, y * .9, m) * k1 * 1.06;
    if (G1 > 0) { const q = R1 / G1, lim = mix(1.10, 1.7, step(6e5, 1.6e6, r0)); if (q > lim) R1 = G1 * (lim + (q - lim) * .3); }
    if (alp) {
      // snow where it is high, held on the north sides and in the hollows of the crests, in one piece; bare rock under it and on what is steep
      const far = 260 * step(1.5e5, 6e5, r0), hi = Hh[k] + far + 420 * clamp(north[k] * 2.2, -1, 1) + 700 * (pale[k] - .35), ro = alp * clamp(step(1750, 2250, Hh[k] + far + 500 * (slope[k] - .3)) + step(.5, .8, slope[k]) * .5) * .8, sn = alp * step(2400, 2800, hi) * (1 - .5 * step(.75, 1.1, slope[k]));
      R1 = mix(mix(R1, rock[0], ro), snow[0], sn); G1 = mix(mix(G1, rock[1], ro), snow[1], sn); B1 = mix(mix(B1, rock[2], ro), snow[2], sn);
    }
    const w = wood[k] < 1 ? (1 - step(.35, 1, wood[k])) * mix(.45, .7, step(3e4, 1.2e5, r0)) : 0; if (w) { const l = .55 + 5 * y; R1 = mix(R1, flood[0] * l, w); G1 = mix(G1, flood[1] * l, w); B1 = mix(B1, flood[2] * l, w); }
    // what lies low in its own country is blue and dim, and evening mist lies in the valleys of the mountains
    const s = max(sea[k], lake[k]), low = clamp((mean12[k] - Hh[k]) / 800, 0, 1) * (1 - s) * (1 - step(1.2e6, 2e6, r0)), up = clamp((Hh[k] - mean12[k]) / 900, 0, .16), mi = (1 - s) * .36 * step(60, 260, rugged[k]) * step(-60, 420, mean12[k] - Hh[k]) * exp(-max(0, Hh[k] - 500) / 500) * (1 - step(5e5, 1.1e6, r0));
    R1 *= 1 - .46 * low + up; G1 *= 1 - .39 * low + up; B1 *= 1 - .24 * low + up; R1 = mix(R1, mist[0], mi); G1 = mix(G1, mist[1], mi); B1 = mix(B1, mist[2], mi); if (mi > 0) lit[k] = mix(lit[k], min(lit[k], .8), .5 * mi);
    if (sea[k] > 0) { const z = -Hh[k], a = z > 0 ? exp(-z / 26) : 1, c = z > 0 ? exp(-z / 170) : 1, q = [0, 1, 2].map(n => mix(mix(deep[n], mid[n], c), shelf[n], a * .55)); R1 = mix(R1, q[0], sea[k]); G1 = mix(G1, q[1], sea[k]); B1 = mix(B1, q[2], sea[k]); }
    // the two great lakes: shallow and reedy at their shore, the sky's blue in the middle
    if (lakeOut[k] > .02 && r0 < 3e5) { const e = step(.04, .5, lakeOut[k]) * (1 - lake[k]) * .8, c = step(.5, .98, lakeIn[k]), l = lake[k]; R1 = mix(mix(R1, reed[0], e), mix(shelf[0], deep[0], .35 + .65 * c) * .9, l); G1 = mix(mix(G1, reed[1], e), mix(shelf[1], deep[1], .35 + .65 * c) * .95, l); B1 = mix(mix(B1, reed[2], e), mix(shelf[2], deep[2], .35 + .65 * c), l); lit[k] = mix(lit[k], .86, l); }
    C[0][k] = R1; C[1][k] = G1; C[2][k] = B1;
  }
  // (inside the first ring there is no picture: towards it the town becomes its own mean, or its texels stand as spokes)
  { const j1 = rowOf(5200); for (const F of [...C, lit]) { let m = 0; for (let k = 0; k < j1 * W; k++) m += F[k]; m /= j1 * W; const s = blur(F.slice(0, 2 * j1 * W), 26, W, 2 * j1); for (let j = 0; j < j1; j++) { const e = 1 - step(2300, 3900, rr[j]), f = 1 - step(2200, 2900, rr[j]); for (let i = 0; i < W; i++) { const k = j * W + i; F[k] = mix(mix(F[k], s[k], e), m, f); } } } } tick('grade');
  // the day's weather: how white and how even against the ground under it; kept off the way down
  const cl = new Float32Array(N), tone = new Float32Array(N); { const p = S.p('cloud-world'), pb = S.p('bm-world'), g3 = [0, 0, 0];
    for (let j = rowOf(380e3); j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i; p.at(la[k], lo[k], deg[j] * .9, v3); const w = min(v3[0], v3[1], v3[2]), hi = max(v3[0], v3[1], v3[2]), sat = (hi - w) / (hi + .02); pb.at(la[k], lo[k], deg[j] * 2, g3); const base = max(sea[k] > .5 ? .055 : .04 + .75 * min(g3[0], g3[1], g3[2]), 0);
      let c = pow(clamp((w - base) / (.74 - .5 * min(base, .5))), 1.12) * (1 - step(.32, .62, sat)); tone[k] = clamp(w / .82); if (la[k] < -60) { const q = step(-66, -78, la[k]); c = max(c, q * .9); tone[k] = max(tone[k], .8 * q); }
      const edge = hypot((la[k] - 64) * 111, (lo[k] - 13) * 49);   // (over Scandinavia two of the satellite's passes meet in a straight edge)
      cl[k] = c * step(500e3, 1250e3, rr[j]) * (1 - step(1150, 420, edge));
    } }
  // the sun's own patch on the sea in that picture is a grey haze in streaks: what is weak and even over the sea is let go
  { const m = blur(cl, 14); for (let k = 0; k < N; k++) { const c = cl[k]; cl[k] = clamp(c - (sea[k] > .5 ? .13 * (1 - step(.25, .6, m[k])) : .05)) * 1.08; } } tick('clouds');
  const day = { rgb: C, light: new Float32Array(N) }, thin = Float32Array.from(cl, c => clamp(c)), rise = Float32Array.from(thin, (c, k) => c * .35 + tone[k] * step(0, .2, c)), body = blur(thin, 1.2), crest = blur(rise, .9), bulk = blur(rise, 6);
  const white = hex('#e9ecef'), blue = hex('#c3cedb');
  for (let j = 0; j < H; j++) { const r = rr[j], th = r / R, st = sin(th), ct = cos(th), d = KQ * R * st; for (let i = 0; i < W; i++) {
    const k = j * W + i, a = (i + .5) * KQ, sa = sin(a), ca = cos(a), o = SV[0] * sa + SV[2] * ca, so = o * ct - SV[1] * st, sr = SV[0] * ca - SV[2] * sa, l = hypot(so, sr) || 1; let ro = lit[k];
    const s = sea[k], h = max(mu[k], .1), far = d * 1.5 + 9000 / max(h, .22) * .62, e = r * sa + (so * sa + sr * ca) / l * far, n = r * ca + (so * ca - sr * sa) / l * far, sh = r > 3e5 ? near(body, hypot(e, n), atan2(e, n)) : 0, c = thin[k];
    ro = mix(ro, 1, s) * (1 - .74 * sh * (1 - c)); const cut = 1 - .40 * sh; for (let q = 0; q < 3; q++) C[q][k] *= cut;
    if (c > .002) {
      // a cloud's own shape: against the clouds towards the sun, close by and further off
      const at = (F, x) => { const e2 = r * sa + (so * sa + sr * ca) / l * d * x, n2 = r * ca + (so * ca - sr * sa) / l * d * x; return near(F, hypot(e2, n2), atan2(e2, n2)); };
      const y = rise[k], up = clamp(1 + 2.0 * (y - at(crest, 1.5)) + 1.3 * (y - at(bulk, 4)), .3, 1.8), w = clamp(tone[k]); for (let q = 0; q < 3; q++) C[q][k] = mix(C[q][k], mix(blue[q] * .5, white[q] * .82, w), c); ro = mix(ro, up, c);
    }
    day.light[k] = ro;
  } }
  // the shadows of the small modelled clouds (earth-cloud.mjs), each puff's, from the height it is drawn at, thrown long and soft to the south-east
  { const deep = new Float32Array(N), a = (SUN[0] + 180) * Math.PI / 180; for (const c of sky()) for (const p of c.puffs) { const z = p.up / Math.tan(SUN[1] * Math.PI / 180), x = p.x + z * sin(a), y = p.y + z * cos(a), r0 = hypot(x, y), q = max(p.half * .82, 1.1 * r0 * KQ); if (r0 < 9000) continue;
    const j0 = floor(vOf(r0 - 2.2 * q) * H), j1 = floor(vOf(r0 + 2.2 * q) * H), w = floor(2.2 * q / r0 / KQ) + 1, i0 = round(atan2(x, y) / KQ); for (let j = max(0, j0); j <= min(H - 1, j1); j++) for (let i = i0 - w; i <= i0 + w; i++) { const g = (i + .5) * KQ, e = hypot(rr[j] * sin(g) - x, rr[j] * cos(g) - y) / q; deep[j * W + ((i % W) + W) % W] += .8 * p.dense * exp(-e * e) * min(1, (p.half / q) ** 2); } }
    for (let k = 0; k < N; k++) if (deep[k] > .004) { const t = 1 - exp(-deep[k]); day.light[k] *= 1 - .72 * t; for (let c = 0; c < 3; c++) C[c][k] *= 1 - [.30, .24, .12][c] * t; } }
  tick('weather laid on');
  return { day, sea, lake, cloud: thin, H: Hh, la, lo, rr, mu, deg, S, tick };
}
// the city lights: how bright the Black Marble is, over its own dark ground, in the colours of street lamps; W2 by H2. Inside
// 1,900 km only their soft glow is painted: the lamps themselves are points there (lamps)
const night = (S, la, lo1, size, v) => { let left = 1, l = 0; for (const p of S.night || (S.night = ['night-640', 'night-world'].map(S.p))) { const q = p.inside(la, lo1); if (q <= 0) continue; p.at(la, lo1, size, v); l += left * q * max(0, v[0] - .35 * v[2] - .008) * 1.25; left *= 1 - q; if (left < 1e-3) break; } return l; };
export function lights(B, W2, H2) {
  const { S } = B, v = [0, 0, 0], L = new Float32Array(W2 * H2), out = new Float32Array(3 * W2 * H2), warm = hex('#ff9a3c'), pale = hex('#ffdca0');
  for (let j = 0; j < H2; j++) { const r = rOf((j + .5) / H2), d = TAU / W2 * R * sin(r / R) / 111195, jj = min(H - 1, floor((j + .5) / H2 * H)); for (let i = 0; i < W2; i++) {
    const a = (i + .5) / W2 * TAU, g = PL.latlon(r * sin(a), r * cos(a)), c = B.cloud[jj * W + min(W - 1, floor((i + .5) / W2 * W))]; L[j * W2 + i] = pow(clamp(night(S, g[0], (g[1] + 540) % 360 - 180, d * .8, v) * 1.35), 1.15) * (1 - .75 * c); } }
  const G = blur(L, W2 / 480, W2, H2), G2 = blur(L, W2 / 192, W2, H2);
  for (let j = 0; j < H2; j++) { const near = 1 - step(1.5e6, 2.3e6, rOf((j + .5) / H2)); for (let i = 0; i < W2; i++) { const k = j * W2 + i, l = mix(L[k], .30 * G[k] + .22 * G2[k], near), f = step(.05, .6, L[k]) * (1 - near); for (let q = 0; q < 3; q++) out[3 * k + q] = l * mix(warm[q], pale[q], f); } }
  return out;
}
// the lamps inside 1,900 km: a town is a handful of points, more and closer for a great one, strewn where the Black Marble is
// bright. Each: [bearing, distance, how bright 0..1, how pale, its own chance 0..1]
export function lamps(S, n) {
  const v = [0, 0, 0], rnd = (s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(4711), cells = [], Q = TAU / 1100;
  // (cells as wide as a share of their distance: as many lamps far as near. Of each the light it holds)
  for (let r = 9000; r < 1.95e6; r *= 1 + Q) for (let i = 0; i < 1100; i++) { const a = (i + .5) * Q, g = PL.latlon(r * sin(a), r * cos(a)), l = night(S, g[0], (g[1] + 540) % 360 - 180, max(.0045, Q * r / 111195), v); if (l > .035) cells.push([a, r, pow(l, 1.15), (r / (r + 6e4)) ** 1.3]); }
  let sum = 0; for (const c of cells) sum += pow(c[2], .8) * c[3]; const out = []; let keep = 0;
  for (const c of cells) { keep += pow(c[2], .8) * c[3] / sum * n; for (; keep > rnd(); keep--) { const g = () => (rnd() + rnd() + rnd() - 1.5) * 1.1; out.push([((c[0] + g() * Q) % TAU + TAU) % TAU, c[1] * (1 + g() * Q), clamp(.30 + .9 * c[2]) * (.55 + .45 * rnd()), clamp(c[2] * 1.3 - .1 + .3 * (rnd() - .5)), rnd()]); } }
  return out.sort((a, b) => b[1] - a[1]);
}
// the tile of real fields, 24 km across, laid from the spot on (x east, y south), n texels: r light against dark, g warm against
// green, each about .5; b the lamps of Vienna, which the tile holds once where the spot lies at its corners
export function fields(S, n) {
  const P = S.p('s2-fields'), P2 = S.p('s2-64'), e = 96, m = n + e, F = [0, 1].map(() => new Float32Array(m * m)), v = [0, 0, 0], d = 24000 / n;
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const g = PL.latlon(4600 + x * d, 34600 - y * d); P.at(g[0], g[1], d / 111195, v); F[0][y * m + x] = log(.012 + .3 * v[0] + .59 * v[1] + .11 * v[2]); F[1][y * m + x] = log((v[0] + .01) / (v[1] + .01)); }
  const wrap = G => { const T = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = x < e ? x / e : 1, b = y < e ? y / e : 1, q = (i, j) => G[j * m + i], r = j => a * q(x, j) + (1 - a) * q(min(m - 1, x + n), j); T[y * n + x] = b * r(y) + (1 - b) * r(min(m - 1, y + n)); } return T; };
  const soft = (A, w) => { const o = new Float32Array(n * n), t = new Float32Array(n * n); for (let y = 0; y < n; y++) { let s = 0; for (let i = -w; i <= w; i++) s += A[y * n + (i + n) % n]; for (let x = 0; x < n; x++) { t[y * n + x] = s / (2 * w + 1); s += A[y * n + (x + w + 1) % n] - A[y * n + (x - w + n) % n]; } } for (let x = 0; x < n; x++) { let s = 0; for (let i = -w; i <= w; i++) s += t[((i + n) % n) * n + x]; for (let y = 0; y < n; y++) { o[y * n + x] = s / (2 * w + 1); s += t[((y + w + 1) % n) * n + x] - t[((y - w + n) % n) * n + x]; } } return o; };
  const out = new Float32Array(3 * n * n); let say = 0; F.map(wrap).forEach((T, c) => { const lo = soft(soft(T, n >> 5), n >> 5); let sd = 0; for (let k = 0; k < n * n; k++) sd += (T[k] - lo[k]) ** 2; sd = sqrt(sd / n / n); if (!c) say = sd; for (let k = 0; k < n * n; k++) out[3 * k + c] = .5 + .46 * Math.tanh((T[k] - lo[k]) / sd / 1.7); });
  // the lamps: where the night picture is bright and the day's shows houses (neither wood nor water), strung along streets: rings and rays about the old town
  const cx = -1900, cy = -700, L = new Float32Array(n * n), rnd = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(77); let made = 0;
  for (let t = 0; t < 90000 && made < 2600; t++) {
    let x, y; const q = rnd(); if (q < .35) { const a = floor(rnd() * 26) / 26 * TAU + .06 * sin(floor(rnd() * 26)), r = 700 + 11000 * rnd() ** 1.3, w = .25 * sin(r / 1500 + a * 5); x = cx + r * cos(a + w); y = cy + r * sin(a + w); } else if (q < .55) { const r = [750, 1900, 3300, 5200, 7600][floor(rnd() * 5)] * (1 + .06 * sin(t)), a = rnd() * TAU, s = 1 + .12 * sin(3 * a + r); x = cx + r * s * cos(a); y = cy + r * s * sin(a); } else { const r = 11500 * rnd() ** .8, a = rnd() * TAU; x = cx + r * cos(a); y = cy + r * sin(a); }
    if (abs(x) > 11900 || abs(y) > 11900) continue; const g = PL.latlon(x, y), D = clamp(1.5 * night(S, g[0], g[1], .006, v)); P2.at(g[0], g[1], .0006, v); const l = .3 * v[0] + .59 * v[1] + .11 * v[2], built = step(.95, 1.12, v[0] / (v[1] + .001)) * step(.02, .05, l); if (rnd() > (D * .9 + .1) * (.12 + .88 * built)) continue; made++;
    const px = ((x / d) % n + n) % n, py = ((-y / d) % n + n) % n, amp = .35 + .65 * rnd(), q2 = 1.6 + 4.4 * rnd() ** 2, w = ceil(2.6 * q2); for (let j = -w; j <= w; j++) for (let i = -w; i <= w; i++) { const X = floor(px) + i, Y = floor(py) + j, z = exp(-((X + .5 - px) ** 2 + (Y + .5 - py) ** 2) / (2 * q2 * q2)); L[((Y + n) % n) * n + (X + n) % n] += amp * z; }
  }
  const halo = soft(soft(L, 9), 9); for (let k = 0; k < n * n; k++) out[3 * k + 2] = clamp(.80 * L[k] / (1 + 1.2 * halo[k]) + .12 * halo[k]);
  return { rgb: out, say: `the fields' own spread ${say.toFixed(2)}, ${made} lamps` };
}
