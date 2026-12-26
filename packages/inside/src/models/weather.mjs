// The weather over Austria for the wing `vienna` (src/wings/): the small clouds of one summer evening seen from space, a picture that repeats every 360 km. Our own, drawn after no one day:
// clouds in streets along a west-north-west wind, a few heaped ones among them, many small, few large (their widths by a power law, as in satellite pictures of fair-weather cumulus).
// Where they stand and how thick the giver's own satellite clouds say (the shader: src/wings/bundle.mjs): each cloud has a number, and is there where the sky is cloudier than that.
//   red: how thick a cloud is (a root); green, blue: which way its top looks (east, south); alpha: its number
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
  } } },
};
