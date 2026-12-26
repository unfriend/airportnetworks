// The weather over Austria for the wing `vienna` (src/wings/): the small clouds of one summer evening seen from space, a picture that repeats every 360 km. Our own, drawn after no one day:
// clouds in streets along a west-north-west wind, a few heaped ones among them, many small, few large (their widths by a power law, as in satellite pictures of fair-weather cumulus).
// Where they stand and how thick the giver's own satellite clouds say (the shader: src/wings/bundle.mjs): each cloud has a number, and is there where the sky is cloudier than that.
//   red: how thick a cloud is (a root); green, blue: which way its top looks (east, south); alpha: its number
// and the sky's own long clouds, seen from under them ('evening.sky')
//   node tools/forms/run.mjs packages/inside/src/models/weather.mjs     -> packages/inside/data/weather.bin
import { clamp, smooth, rng, noise3, fbm } from '../../../../tools/forms/math.mjs';
const N = 1024, KM = 360, SS = 2, M = N * SS, PX = M / KM;
function field() {
  const r = rng(77), n3 = noise3(1207), top = new Float32Array(M * M), num = new Float32Array(M * M).fill(-1), W = [Math.cos(.33), Math.sin(.33)], gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2831853 * r());
  const ball = (x, y, R, h, k) => { const q = R * PX, X = x * PX, Y = y * PX; for (let j = Math.floor(Y - q); j <= Y + q; j++) for (let i = Math.floor(X - q); i <= X + q; i++) { const u = (i + .5 - X) / q, v = (j + .5 - Y) / q, d = u * u + v * v; if (d >= 1) continue; const o = ((j % M + M) % M) * M + (i % M + M) % M, z = h + R * Math.sqrt(1 - d); if (z > top[o]) { top[o] = z; num[o] = k; } } };
  // (streets: 9 km apart, waves of the tile so that it closes; drifts and holes of 40 to 120 km)
  const wave = (fx, fy, a, b) => Math.cos(6.2831853 * (fx * a + fy * b)), dense = (x, y) => { const a = x / KM, b = y / KM, m = .5 + .5 * wave(-13, 37, a, b + .010 * wave(3, 1, a, b)), big = .5 + .22 * wave(2, -1, a, b + .1) + .20 * wave(1, 3, a + .2, b) + .16 * wave(-4, 3, a, b + .3) + .12 * wave(5, 6, a, b); return clamp(big) * (.06 + .94 * m * m * m); };
  let n = 0; for (let t = 0; t < 200000 && n < 8200; t++) {
    const x = r() * KM, y = r() * KM; if (r() > dense(x, y)) continue; n++;
    const S = Math.min(7.5, .50 * Math.pow(1 - r(), -1 / 1.95)), big = S > 4, k = clamp(big ? .35 + .6 * r() : r()), long = 1 + 1.6 * r() * r() * (big ? 1.4 : 1), m = Math.min(110, Math.round(5 + 5 * Math.pow(S, 1.45)));
    for (let i = 0; i < m; i++) { const a = gauss() * .42 * S * long, b = gauss() * .42 * S / Math.sqrt(long), d = Math.hypot(a / long, b) / S, R = S * (.13 + .30 * r()) * (1 - .55 * Math.min(1, d)) + .16; ball(x + a * W[0] - b * W[1], y + a * W[1] + b * W[0], R, .55 * S * Math.exp(-2.2 * d * d) * (.6 + .4 * r()), k); }
  }
  // (the number of the cloud next to a place, so that no edge of the numbers shows; a rim that frays)
  for (let p = 0; p < 9; p++) { const c = num.slice(); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const o = j * M + i; if (c[o] >= 0) continue; let b = -1; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = c[((j + y + M) % M) * M + (i + x + M) % M]; if (v > b) b = v; } num[o] = b; } }
  // (balls make no cloud: every place is read a little beside itself, by two swirls, wide and fine, and what is thin frays)
  const T = new Float32Array(M * M), K = num.slice(), loop = (x, y, l, q) => { const a = x / M * 6.2831853, b = y / M * 6.2831853, R = M / (6.2831853 * l); return fbm((x, y, z) => n3(x, y, z), R * Math.cos(a) + q, R * Math.sin(a) + 3 * Math.cos(b) * R, R * Math.sin(b) * 3, 3); };
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const o = j * M + i, dx = 8 * loop(i, j, 26, 0) + 3.2 * loop(i, j, 8, 9), dy = 8 * loop(i, j, 26, 40) + 3.2 * loop(i, j, 8, 70), q = ((Math.round(j + dy) % M + M) % M) * M + (Math.round(i + dx) % M + M) % M; T[o] = top[q] ? Math.max(0, top[q] * (1 + .25 * loop(i, j, 6, 20)) - .16 + .30 * loop(i, j, 4, 5)) : 0; K[o] = num[q]; }
  // (clouds that touch have one number between them: two would cut the one along the other's edge)
  const q = 4, m = M / q, A = new Float32Array(m * m), B = new Float32Array(m * m); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const o = j * M + i, p = (j / q | 0) * m + (i / q | 0); if (K[o] >= 0 && T[o] > 0) { A[p] += K[o] * T[o]; B[p] += T[o]; } }
  for (let t = 0; t < 3; t++) for (const F of [A, B]) for (const [dx, dy] of [[1, 0], [0, 1]]) { const c = F.slice(); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let v = 0; for (let d = -3; d <= 3; d++) v += c[((j + d * dy + m) % m) * m + (i + d * dx + m) % m]; F[j * m + i] = v / 7; } }
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = (i + .5) / q - .5, y = (j + .5) / q - .5, a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, at = F => { const p = (u, v) => F[((v + m) % m) * m + (u + m) % m]; return (p(a, b) * (1 - f) + p(a + 1, b) * f) * (1 - g) + (p(a, b + 1) * (1 - f) + p(a + 1, b + 1) * f) * g; }, w = at(B); K[j * M + i] = w > 1e-3 ? clamp(.5 + 1.5 * (at(A) / w - .5), 0, 1) : 1; }
  return { top: T, num: K };
}
export default {
  file: 'weather', unit: 1, uses: [], sun: [-.92, .38, 0],
  models: { 'evening.clouds': { closed: false, build(F) {
    const { top, num } = field(), at = (i, j) => top[((j % M + M) % M) * M + (i % M + M) % M];
    const P = F.image(N, N, (u, v, x, y) => {
      let a = 0, gx = 0, gy = 0, k = 0, w = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const X = x * SS + i, Y = y * SS + j, h = at(X, Y); a += Math.min(1, Math.sqrt(h) / 2.7) / (SS * SS); gx += (at(X + 2, Y) - at(X - 2, Y)) * PX / 4; gy += (at(X, Y + 2) - at(X, Y - 2)) * PX / 4; const q = num[Y * M + X]; if (q >= 0) { k += q; w++; } }
      gx *= .5 / (SS * SS); gy *= .5 / (SS * SS); const l = Math.hypot(gx, gy, 1); return [a, .5 - .5 * gx / l, .5 - .5 * gy / l, w ? clamp(k / w, .02, .98) : 1];
    }, { raw: true });
    P.repeat = true; return { maps: { 'evening.clouds': { col: P, q: .8 } } };
  } },
  // the sky over the city and the park, a dome drawn once (stereographic, from overhead to a little under the level): dive3's (park.mjs, 'park.sky') with its long torn banks, lit from the west, all the
  // way round; its small heaps in the east stood there as round pale spots, and are gone: nothing thinner than a bank is left alone in the blue. Grey: a cloud's light; alpha: how thick
  'evening.sky': { closed: false, build(F) {
    const S = 640, n3 = noise3(909), W = 512, H = 256, mix = (a, b, t) => a + (b - a) * t, at = (u, v, fx, fy, o, s) => { let a = 0, q = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const w = (i ? u : 1 - u) * (j ? v : 1 - v); a += w * fbm(n3, (u - i) * fx + s, (v - j) * fy, s, o); q += w * w; } return a / Math.sqrt(q); };
    const D = new Float32Array(W * H), tile = f => { const a = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[y * W + x] = f(x, y); return (u, v) => { u = (u - Math.floor(u)) * W - .5; v = (v - Math.floor(v)) * H - .5; const x = Math.floor(u), y = Math.floor(v), p = u - x, q = v - y, g = (i, j) => a[((y + j + H) % H) * W + (x + i + W) % W]; return (g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q; }; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, w = .09 * at(u, v, 4, 5, 2, 3); D[y * W + x] = at((u + w + 1) % 1, (v + .7 * w + 1) % 1, 3.2, 9.5, 5, 7) + .55 * at(u, v, 1.6, 2.4, 2, 13); }
    const L = [...D].sort((a, b) => a - b), mid = L[Math.floor(.70 * L.length)], top = L[Math.floor(.985 * L.length)], g = (x, y) => clamp(.5 + .5 * (D[((y + H) % H) * W + (x + W) % W] - mid) / (top - mid));
    // (the banks once more, soft: where there is no bank there is no wisp)
    const bank = tile(g), wide = tile((x, y) => { let s = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) s += g(x + 3 * i, y + j); return s / 81; }), small = tile((x, y) => clamp(.5 + .9 * at(x / W, y / H, 9, 11, 4, 21))), light = tile((x, y) => { let l = 0; for (let k = 1; k < 7; k++) l += g(x - 2 * k, y) - g(x, y); return clamp(.62 - .55 * l / 6 - .35 * (g(x, y) - .5)); });
    const look = (u, v) => { const x = (u - .5) / .47, z = (v - .5) / .47, r = Math.hypot(x, z), e = Math.PI / 2 - 2 * Math.atan(r), y = Math.sin(e), h = .105 / (Math.max(y, 0) + .13) * Math.cos(e) / (r || 1), p = x * h, q = z * h, f = smooth(.12, .60, r), s = f * smooth(-.1, .75, z / (r || 1)), o = f * smooth(.2, .9, x / (r || 1));
      const one = (p, q, k, b) => k * bank(p, q) - b + .55 * (small(3.1 * p + .37, 4.3 * q + .37) - .5), here = mix(mix(wide(p, q), wide(p + .17, q + .55), o), wide(p + .4, q + .3), s), m = clamp((mix(mix(one(p, q, 2.1, .95), one(p + .17, q + .55, 1.9, .95), o), one(p + .4, q + .3, 1.6, .74), s) + .22 * smooth(.35, .8, y)) * smooth(.36, .56, here));
      return [mix(light(p, q), light(p + .17, q + .55), o), m * m * (3 - 2 * m) * clamp(9 * Math.max(y, 0) - .25)]; };
    const A = new Float32Array(S * S), G = new Float32Array(S * S), keep = new Float32Array(S * S), of = new Int32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (const i of [-1, 1]) for (const j of [-1, 1]) { const o = look((x + .5 + i / 4) / S, (y + .5 + j / 4) / S); G[y * S + x] += o[0] / 4; A[y * S + x] += o[1] / 4; }
    // (a cloud that hangs together over less than some fifty by fifty texels is a spot, not a bank: out with it)
    for (let k = 0, n = 0; k < S * S; k++) { if (of[k] || A[k] < .015) continue; const L = [k]; of[k] = ++n; for (let i = 0; i < L.length; i++) for (const d of [-1, 1, -S, S]) { const q = L[i] + d; if (q >= 0 && q < S * S && !of[q] && A[q] >= .015) { of[q] = n; L.push(q); } } if (L.length > 2600) for (const q of L) keep[q] = 1; }
    const P = F.image(S, S, (u, v, x, y) => { const k = y * S + x, a = G[k]; return [a, a, a, A[k] * keep[k]]; }, { raw: true });
    P.repeat = false; return { maps: { 'evening.sky': { col: P, q: .74 } } };
  } } },
};
