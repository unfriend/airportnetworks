// The pictures of the Earth of All the way in 3, made from real ones (src/notes/S1.md says whose): one round picture of the
// whole way from the ball to Vienna. Its columns are bearings about the spot, its rows rings, each wider by one factor, so
// a texel is a fixed share (1/306) of its distance from the spot: as sharp at 2 km as at 5,000, one picture without a seam
// for the globe and the land. Rows are even on the stereographic plane, so the picture keeps angles all over the ball.
//   earth.day   colour (land, sea, the day's clouds), alpha the light on the relief: sqrt(light / 4), 1 for flat open ground
//   earth.dusk  the city lights' colour, alpha the open water's share
// The order: Blue Marble for all; inside 500 km Sentinel-2 2016 brought to Blue Marble's averages, so a finer picture seen
// from further away is the coarser one; sea by depth; the noon shade taken out; then clouds, their shade, and the light of
// a low sun in the west-north-west on real heights with real shadows. Colours are linear in here.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url), { PL } = require('../sets/places.js');
import { sky } from './earth-cloud.mjs';

const TAU = 2 * Math.PI, R = 6371000, { exp, log, hypot, sin, cos, tan, atan, atan2, min, max, floor, sqrt, abs, pow, round } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const W = 1920, H = 2880, R0 = 2200, KQ = TAU / W;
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
  // the light: slopes along the ring and outwards; the sun's way over the ground at each texel
  const lit = new Float32Array(N), open = new Float32Array(N), flat = Float32Array.from(Hh, v => max(v, 0)), soft = blur(flat, 9), wide = blur(flat, 34);
  const sb = SUN[0] * Math.PI / 180, se = SUN[1] * Math.PI / 180, SV = [cos(se) * sin(sb), sin(se), cos(se) * cos(sb)];   // east, up, north at the spot
  const mu = new Float32Array(N);
  for (let j = 0; j < H; j++) {
    const r = rr[j], th = r / R, st = sin(th), ct = cos(th), d = KQ * R * st, tall = 2 + 1.2 * clamp(Math.log2(d / 250), 0, 4.5), up = min(H - 1, j + 1) * W, dn = max(0, j - 1) * W;
    for (let i = 0; i < W; i++) {
      const k = j * W + i, a = (i + .5) * KQ, sa = sin(a), ca = cos(a), hx = (flat[j * W + (i + 1) % W] - flat[j * W + (i + W - 1) % W]) / (2 * d) * tall, hy = (flat[up + i] - flat[dn + i]) / (2 * d) * tall;
      // the sun in the texel's own frame: outwards, along the ring, up
      const o = SV[0] * sa + SV[2] * ca, so = o * ct - SV[1] * st, sr = SV[0] * ca - SV[2] * sa, su = o * st + SV[1] * ct; mu[k] = su;
      const h = max(su, .13), q = sqrt(max(1e-6, 1 - h * h)) / (hypot(so, sr) || 1), l = 1 / sqrt(1 + hx * hx + hy * hy), n = max(0, (h - hx * sr * q - hy * so * q) * l) / h;
      // its shade: along the way to the sun, does anything stand higher (soft over about five degrees)
      let s = 1; const te = h / sqrt(1 - h * h), lay = hypot(so, sr) || 1; if (Hh[k] > -1) { let x = d * 1.3; const e0 = r * sa, n0 = r * ca, de = (so * sa + sr * ca) / lay, dn2 = (so * ca - sr * sa) / lay, base = flat[k]; for (let m = 0; m < 13 && x < 9e4; m++, x *= 1.5) { const e = e0 + de * x, nn = n0 + dn2 * x, rise = (near(flat, hypot(e, nn), atan2(e, nn)) - base) * tall * .8 / x; s = min(s, 1 - step(te - .03, te + .06, rise)); if (s < .02) break; } }
      const v = n < 1 ? n : 1 + (n - 1) * .75; lit[k] = min(4, v * (.12 + .88 * s)); open[k] = clamp(1 + (flat[k] - wide[k]) * tall / (d * 34) * 1.1 + (flat[k] - soft[k]) * tall / (d * 9) * .7, .45, 1.12);
      // the noon shade in the pictures, taken back (a sun in the south-south-east, 58 degrees up)
      if (sea[k] < .5) { const b = 155 * Math.PI / 180, t = tall / 2, no = clamp((.85 - (hx * (sin(b) * ca - cos(b) * sa) + hy * (sin(b) * sa + cos(b) * ca)) / t * .53) * l / .85, .5, 1.35), f = pow(no, -.6); for (let c = 0; c < 3; c++) C[c][k] *= f; }
    }
  } tick('light');
  // the grade: what the pictures hold, as an eye over the air sees it; the sea by its depth; the valleys' blue
  const deep = hex('#22374c'), mid = hex('#2b4a5e'), shelf = hex('#4d7579'), pale = hex('#46586a');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, r = C[0][k], g = C[1][k], b = C[2][k], y = lum(r, g, b), k1 = pow(y + .0015, .78) * .8 / (y + .0015), m = .3; let R1 = mix(r, y, m) * k1 * .96, G1 = mix(g, y, m + .1) * k1, B1 = mix(b, y * .9, m) * k1 * 1.06;
    if (G1 > 0) { const q = R1 / G1, lim = mix(1.13, 1.7, step(6e5, 1.6e6, rr[j])); if (q > lim) R1 = G1 * (lim + (q - lim) * .3); }
    const s = sea[k]; if (s > 0) { const z = -Hh[k], a = z > 0 ? exp(-z / 26) : 1, c = z > 0 ? exp(-z / 170) : 1, q = [0, 1, 2].map(n => mix(mix(deep[n], mid[n], c), shelf[n], a * .75)); R1 = mix(R1, q[0], s); G1 = mix(G1, q[1], s); B1 = mix(B1, q[2], s); }
    if (lake[k]) { R1 = mix(R1, pale[0], lake[k]); G1 = mix(G1, pale[1], lake[k]); B1 = mix(B1, pale[2], lake[k]); }
    const o = 1 - (1 - open[k]) * (1 - s); C[0][k] = R1 * o * mix(1, o, .3); C[1][k] = G1 * o * mix(1, o, .15); C[2][k] = B1 * o;
  } tick('grade');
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
    const s = sea[k], h = max(mu[k], .1), far = d * 1.2 + 9000 / max(h, .22) * .5, e = r * sa + (so * sa + sr * ca) / l * far, n = r * ca + (so * ca - sr * sa) / l * far, sh = r > 3e5 ? near(body, hypot(e, n), atan2(e, n)) : 0, c = thin[k];
    ro = mix(ro, 1, s) * (1 - .6 * sh * (1 - c)); const cut = 1 - .28 * sh; for (let q = 0; q < 3; q++) C[q][k] *= cut;
    if (c > .002) {
      // a cloud's own shape: against the clouds towards the sun, close by and further off
      const at = (F, x) => { const e2 = r * sa + (so * sa + sr * ca) / l * d * x, n2 = r * ca + (so * ca - sr * sa) / l * d * x; return near(F, hypot(e2, n2), atan2(e2, n2)); };
      const y = rise[k], up = clamp(1 + 2.0 * (y - at(crest, 1.5)) + 1.3 * (y - at(bulk, 4)), .3, 1.8), w = clamp(tone[k]); for (let q = 0; q < 3; q++) C[q][k] = mix(C[q][k], mix(blue[q] * .5, white[q] * .82, w), c); ro = mix(ro, up, c);
    }
    day.light[k] = ro;
  } }
  // the shadows of the small modelled clouds (earth-cloud.mjs), thrown long and soft to the south-east
  for (const c of sky()) { const a = (SUN[0] + 180) * Math.PI / 180, z = 1400 / Math.tan(SUN[1] * Math.PI / 180), x = c.x + z * sin(a), y = c.y + z * cos(a), q = c.half * 1.15, r0 = hypot(x, y); if (r0 < 9000) continue;
    const j0 = floor(vOf(r0 - 2.5 * q) * H), j1 = floor(vOf(r0 + 2.5 * q) * H), w = floor(2.5 * q / r0 / KQ) + 1, i0 = round(atan2(x, y) / KQ); for (let j = max(0, j0); j <= min(H - 1, j1); j++) for (let i = i0 - w; i <= i0 + w; i++) { const g = (i + .5) * KQ, d = hypot(rr[j] * sin(g) - x, rr[j] * cos(g) - y) / q; day.light[j * W + ((i % W) + W) % W] *= 1 - .42 * exp(-d * d * d); } }
  tick('weather laid on');
  return { day, sea, lake, cloud: thin, H: Hh, la, lo, rr, mu, deg, S, tick };
}
// the city lights: how bright the Black Marble is, over its own dark ground, in the colours of street lamps; W2 by H2
export function lights(B, W2, H2) {
  const { S, la, lo } = B, P = ['night-640', 'night-world'].map(S.p), v = [0, 0, 0], out = new Float32Array(4 * W2 * H2), warm = hex('#ff9a3c'), pale = hex('#ffdca0');
  for (let j = 0; j < H2; j++) { const r = rOf((j + .5) / H2), d = TAU / W2 * R * sin(r / R) / 111195, jj = min(H - 1, floor((j + .5) / H2 * H)); for (let i = 0; i < W2; i++) {
    const a = (i + .5) / W2 * TAU, g = PL.latlon(r * sin(a), r * cos(a)), lo1 = (g[1] + 540) % 360 - 180; let left = 1, l = 0; for (const p of P) { const q = p.inside(g[0], lo1); if (q <= 0) continue; p.at(g[0], lo1, d * .8, v); l += left * q * max(0, v[0] - .35 * v[2] - .008) * 1.25; left *= 1 - q; if (left < 1e-3) break; }
    const k = 4 * (j * W2 + i), c = B.cloud[jj * W + min(W - 1, floor((i + .5) / W2 * W))]; l = pow(clamp(l * 1.35), 1.15) * (1 - .75 * c); const f = step(.05, .6, l); for (let q = 0; q < 3; q++) out[k + q] = l * mix(warm[q], pale[q], f);
    // the water, over the texels this one stands for
    let s = 0, n = 0; const j0 = floor(j / H2 * H), j1 = max(j0 + 1, floor((j + 1) / H2 * H)), i0 = floor(i / W2 * W), i1 = max(i0 + 1, floor((i + 1) / W2 * W)); for (let y = j0; y < j1; y++) for (let x = i0; x < i1; x++) { const q = y * W + x; s += max(B.sea[q], B.lake[q]) * (1 - min(1, 1.2 * B.cloud[q])); n++; } out[k + 3] = s / n;
  } }
  return out;
}
