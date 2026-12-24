// The evening's weather over the middle of Europe, for All the way in 3, painted into the ground's own round picture (earth-bake.mjs):
// from 80 km off Vienna outwards; nearer by stand the small modelled clouds (earth-cloud.mjs). It is made in kilometres, as weather is made:
// the great systems are the real ones of one day, as the satellite saw them (earth-bake.mjs; finer() gives them the small forms its picture is too coarse for); in the clear air between them stand
// streets of small heaps over the plain in the east, as the wind lays them, thicker clusters where the hills lift the air, and a thin veil high up, combed by the wind.
// Every cloud has a top so many metres high; the low sun is followed from every place, on the ground and on the clouds, past whatever
// stands higher: so each has its lit side, its blue side and its long soft shade on the land. All numbers of a place: x km east, y km north of the spot.
const { sin, cos, hypot, PI, sqrt, max, min, floor, ceil, exp, abs, atan2, round, tan, log } = Math, TAU = 2 * PI, D2R = PI / 180;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// soft noise, -1 to 1 (gradients on a grid of 256), and layers of it
const G = (() => { const R = rnd(4711), P = new Uint8Array(512), g = []; const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = floor(R() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; for (let i = 0; i < 256; i++) { const a = i / 256 * TAU; g.push([cos(a), sin(a)]); } return { P, g }; })();
const n2 = (x, y) => { const { P, g } = G, i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * u * (u * (6 * u - 15) + 10), b = v * v * v * (v * (6 * v - 15) + 10), k = (p, q) => { const e = g[P[P[(i + p) & 255] + ((j + q) & 255)]]; return e[0] * (u - p) + e[1] * (v - q); }; return 1.42 * mix(mix(k(0, 0), k(1, 0), a), mix(k(0, 1), k(1, 1), a), b); };
const fbm = (x, y, o) => { let s = 0, w = .5, t = 0; for (let i = 0; i < o; i++) { s += w * n2(x, y); t += w * w; w *= .5; x = 2.03 * x + 17.3; y = 2.03 * y - 9.1; } return s / sqrt(t) * .5; };
// how much finer the great systems are than their picture: torn edges, folds and small heaps, c the cover it saw at x, y (km), the more the nearer
export const finer = (c, x, y) => { const r = hypot(x, y), k = 1 - step(900, 2600, r), e = 4 * c * (1 - c); if (k <= 0 || c <= .01) return c; const a = fbm(x / 74 + 1.7, y / 58 - 3.1, 6), b = fbm((x * .8 + y * .6) / 30, (-x * .6 + y * .8) / 13 + 1.6 * a, 4); return clamp(c + k * (e + .10) * (.62 * a + .22 * b)); };
// where the air is lifted (0 none, 1 crowded): the plain in the east, the hills of Bohemia and Moravia, the Alps' edge and the Tatra; none along our way, over the Alps' snow, over the seas
const LIFT = [[430, -40, 330, 190, .72], [330, 240, 190, 90, .80], [80, 330, 210, 110, .62], [-160, 175, 130, 80, .58], [-215, -125, 120, 50, .46], [-10, -215, 110, 60, .50], [610, 330, 260, 190, .66], [250, -330, 240, 90, .48], [860, -140, 240, 300, .6], [-560, -300, 200, 90, .45], [560, 760, 330, 260, .5]];
const SEA = [[-300, -390, 130, 70], [-150, -520, 160, 70], [40, -690, 190, 90], [-560, -560, 220, 130]];
const lift = (x, y) => { let s = 0; for (const [a, b, u, v, k] of LIFT) s = max(s, k * exp(-(((x - a) / u) ** 2 + ((y - b) / v) ** 2) * .9)); for (const [a, b, u, v] of SEA) s *= 1 - .9 * exp(-(((x - a) / u) ** 2 + ((y - b) / v) ** 2)); return s; };
const WIND = 104 * D2R, wx = sin(WIND), wy = cos(WIND);   // the wind down here, towards
// every heap: a few round heads on one base. each(x, y, half width, top) for every head, km
function heaps(each) {
  const R = rnd(90210), pm = () => 2 * R() - 1; let n = 0;
  const heap = (x, y, w, hd, top, long = 1.25) => { n++; for (let i = 0; i < hd; i++) { const t = pm() * w * long, o = pm() * w * .66, e = 1 - .42 * min(1, hypot(t / long, o / .66) / w); each(x + wx * t - wy * o, y + wy * t + wx * o, w * (.30 + .40 * R()) * (.5 + .5 * e), 1.3 + (top - 1.3) * e * (.70 + .45 * R())); } };
  const C = 2.9; for (let gy = -1000; gy < 1100; gy += C) for (let gx = -1000; gx < 1250; gx += C) {
    const x = gx + C * R(), y = gy + C * R(), r = hypot(x, y), s1 = R(), s2 = R(), s3 = R(); if (r < 60 || r > 1300) continue;
    // streets along the wind, some 13 km apart, bent a little; where the air is lifted more they crowd and grow together
    const l = lift(x, y), big = fbm(x / 170 + 3.1, y / 130 - 7.7, 3), mid = fbm(x / 46 + 11.2, y / 36 + 4.4, 2), c = -x * wy + y * wx + 13 * n2(x / 90, y / 90), st = step(.15, .85, .5 + .5 * sin(c / 13 * TAU)), q = l + .75 * big + .50 * mid;
    // (thinner and smaller towards us, where the modelled ones take over)
    const p = step(.12, .78, q) * mix(st, 1, step(.55, 1.05, q)) * step(64, 120, r) * (1 - step(850, 1250, r)); if (s1 > .72 * p) continue;
    const w = mix(.6, 1.35, step(.3, 1.0, q)) * mix(.38, 2.1, s2 ** 2.6); heap(x, y, w, 2 + round(3.2 * w * (.6 + s3)), 1.5 + 1.1 * w * (.6 + .8 * R()));
  }
  // and the great ones: towers of many small heads grown together over a ragged place, where the hills have lifted the air all day
  const D = 30; for (let gy = -900; gy < 1000; gy += D) for (let gx = -900; gx < 1150; gx += D) {
    const x = gx + D * R(), y = gy + D * R(), r = hypot(x, y), s1 = R(), s2 = R(); if (r < 84 || r > 1200) continue;
    const q = lift(x, y) + .55 * fbm(x / 170 + 3.1, y / 130 - 7.7, 3) + .40 * fbm(x / 46 + 11.2, y / 36 + 4.4, 2); if (s1 > .80 * step(.34, .95, q)) continue;
    const w = mix(2.6, 8.0, s2 ** 1.9), way = WIND + .7 * pm(), ux = sin(way), uy = cos(way), bend = pm(); for (let m = 4 + round(2.2 * w); m > 0; m--) { const t = pm(), o = pm() * .42 * (1 - .5 * abs(t)) + .30 * bend * (t * t - .3), a = 1.5 * w * t, b = 1.5 * w * o, e = 1 - .6 * abs(t); heap(x + ux * a - uy * b, y + uy * a + ux * b, w * (.10 + .20 * R()) + .35, 4 + round(3 * R()), 2.0 + .55 * w * e * (.5 + .8 * R()), 1.2); }
  }
  return n;
}
// The three layers on the round picture: W by H places, xy(k): where, deg... cover (0..1), light (as day.light: 1 is a level ground in the sun), shade (how much of the sun the land under it loses).
// rr: each ring's distance (m), KQ: the angle of a column, near(F, r, a): a layer read between its places, vOf(r): the ring's share of the height
export function weather({ W, H, KQ, rr, vOf, near, blur, sun }, tick = () => {}) {
  const j0 = max(0, floor(vOf(60e3) * H)), j1 = min(H, floor(vOf(2300e3) * H)), N = W * H, top = new Float32Array(N), deep = new Float32Array(N), veil = new Float32Array(N);
  // the heaps, head by head: round tops, thick in the middle
  const n = heaps((x, y, half, up) => {
    const r = hypot(x, y) * 1e3, d = r * KQ, q = max(half * 1e3, .62 * d), a = atan2(x, y), thin = min(1, (half * 1e3 / q) ** 2), jr = q * 1.1 / d, jm = vOf(r) * H - .5, im = a / KQ - .5; if (jm < 1 || jm > H - 2) return;
    for (let j = max(0, floor(jm - jr)); j <= min(H - 1, jm + jr + 1); j++) for (let i = floor(im - jr); i <= im + jr + 1; i++) { const e = ((j - jm) ** 2 + (i - im) ** 2) * (d / q) ** 2; if (e > 1.2) continue; const k = j * W + ((i % W) + W) % W, h = sqrt(max(0, 1 - e / 1.2)); deep[k] += 2.6 * thin * h; const t = up * (.55 + .45 * h) * step(0, .35, h); if (t > top[k]) top[k] = t; }
  }); tick(`${n} heaps`);
  // the veil
  for (let j = j0; j < j1; j++) { const r = rr[j] / 1e3, out = 1 - step(1300, 2100, r); for (let i = 0; i < W; i++) {
    const a = (i + .5) * KQ, x = r * sin(a), y = r * cos(a), k = j * W + i;
    // the veil: threads some hundred kilometres long, combed towards the east-north-east, in patches; one over the Beskids and Moravia, one far in the south
    { const u = x * .94 + y * .34, v = -x * .34 + y * .94 + 40 * n2(x / 420, y / 420), b = .55 * exp(-(((v + 330) / 90) ** 2)) * step(-20, 220, u) * (1 - step(420, 900, u)) + exp(-(((v - 205) / 74) ** 2)) * step(-150, 160, u) * (1 - step(480, 860, u)); if (b > .02) veil[k] = out * .50 * b * step(-.16, .80, .50 * fbm(u / 210 + 2, v / 7.5, 4) + .90 * fbm(u / 120, v / 55 + 6, 4)); }
  } } tick('veil');
  // how much one sees of it, softened over a texel; tops with their small lumps
  const cover = new Float32Array(N); for (let k = j0 * W; k < j1 * W; k++) cover[k] = 1 - exp(-2.6 * deep[k]); const soft = blur(cover, .6, W, H), T = blur(Float32Array.from(top, (t, k) => t * cover[k]), .6, W, H), T4 = blur(T, 5, W, H), body = blur(Float32Array.from(cover, c => min(1, 1.9 * c)), 1.2, W, H), light = new Float32Array(N), shade = new Float32Array(N);
  // (where nothing stands within the march's reach, 56 columns and as many rings, there is neither light nor shade to find: most of the sky)
  const Q = 16, BW = ceil(W / Q), BH = ceil(H / Q), full = new Uint8Array(BW * BH), busy = new Uint8Array(BW * BH); for (let k = 0; k < N; k++) if (T[k] > 0 || body[k] > 0) full[floor(floor(k / W) / Q) * BW + floor(k % W / Q)] = 1;
  for (let v = 0; v < BH; v++) for (let u = 0; u < BW; u++) if (full[v * BW + u]) for (let y = max(0, v - 5); y <= min(BH - 1, v + 5); y++) for (let x = u - 5; x <= u + 5; x++) busy[y * BW + ((x % BW) + BW) % BW] = 1;
  for (let j = j0; j < j1; j++) { const r = rr[j], d = r * KQ, el = tan(15 * D2R); for (let i = 0; i < W; i++) {
    if (!busy[floor(j / Q) * BW + floor(i / Q)]) continue;
    const k = j * W + i, a = (i + .5) * KQ, b = sun(r) - a, sr = cos(b), sa = sin(b) / r;   // (towards the sun: outwards, and round)
    // up the way to the sun: what stands over it. On the ground, and on the cloud's own top
    const z = T[k]; let g = 0, c = 0; for (let m = 0, s = 1.1 * d; m < 17; m++, s = s * 1.20 + .35 * d) { const r2 = r + s * sr, h = near(T, r2, a + s * sa), w = near(body, r2, a + s * sa), way = s * el / 1e3, over = (h - way) / (.35 + .10 * way); if (over > 0) g = max(g, min(1, over) * w); const o2 = (h - z - way) / (.45 + .10 * way); if (o2 > 0) c = max(c, min(1, o2) * w); if (way > 9) break; }
    shade[k] = g * (1 - .25 * step(3, 9, z));
    // (which way its top leans, its lumps and its whole back: to the sun it is bright, away from it blue)
    if (soft[k] > .002) { const lean = (F, q) => (near(F, r - q * sr, a - q * sa) - near(F, r + q * sr, a + q * sa)) / (2 * q / 1e3), u = lean(T, 1.4 * d) + .9 * lean(T4, 5 * d), n = .86 + .86 * u / sqrt(1 + u * u); light[k] = clamp(mix(n, .28, .85 * c) + .14 * step(2, 8, z), .16, 1.7); }
  } } tick('its light');
  // (the shade of the thin veil is nothing one sees)
  return { cover: soft, light, shade: blur(shade, .7, W, H), veil: blur(veil, .7, W, H), top: T, j0, j1 };
}
