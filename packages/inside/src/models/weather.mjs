// SINCE 1 JANUARY 2027 ONLY THE HILLS ON THE SKYLINE OF IT ARE USED (in 'evening.sky', the second half of this file): the clouds seen from above are real ones (vienna/clouds.py), and so is the sky (vienna/sky.py, which
// takes the hills over from the file that is there). Written anew it would put the drawn clouds and the old streaked sky back: run vienna/pack_sky.py and vienna/sky.py after it.
// The weather over Austria for the wing `vienna` (src/wings/): the small clouds of one summer evening seen from space, a picture that repeats every 360 km. Our own, drawn after no one day:
// clouds in streets along a west-north-west wind, a few heaped ones among them, many small, few large (their widths by a power law, as in satellite pictures of fair-weather cumulus).
// Where they stand and how thick the giver's own satellite clouds say (the shader: src/wings/bundle.mjs): each cloud has a number, and is there where the sky is cloudier than that.
//   red: how thick a cloud is (a root); green, blue: which way its top looks (east, south); alpha: its number
// and the sky one sees from under them ('evening.sky'): real clouds, and the hills on the skyline
//   sources, in <folder>: rocky_ridge_puresky_4k.hdr and drackenstein_quarry_puresky_4k.hdr from polyhaven.com (CC0; dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/); the heights dive3's earth-fetch.mjs fetches
//   node tools/forms/run.mjs packages/inside/src/models/weather.mjs --src <folder> --limit 500     -> packages/inside/data/weather.bin
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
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
  // the sky over the city and the park, a dome of one picture (stereographic, from overhead to three degrees under the level; right is east, down is south). Its clouds are real ones, taken out of two
  // photographed skies of Poly Haven's (CC0): high thin streaks all over it (rocky_ridge_puresky), and low down a broken bank, thick in the west before the sun, loose elsewhere (drackenstein_quarry_puresky);
  // both turned so that their sun stands where ours does. Under them the hills one sees from the meadow, worked out from the heights of the land (Terrain Tiles), kilometres off.
  //   red, green: a cloud's light; blue: the hills, 1 near and dark, .3 far; alpha: how thick a cloud is
  'evening.sky': { closed: false, async build(F) {
    const S = 1280, dir = process.argv[process.argv.indexOf('--src') + 1], D2 = Math.PI / 180, mix = (a, b, t) => a + (b - a) * t, high = sky(path.join(dir, 'rocky_ridge_puresky_4k.hdr')), low = sky(path.join(dir, 'drackenstein_quarry_puresky_4k.hdr')), hills = await ridges(dir), n3 = noise3(909);
    // (the high ones are drawn out along the wind, which their streaks meet at, ten degrees west of north: a photograph's grain is torn flakes on a dome this coarse, a cloud of ice is fibres and a soft rim)
    const wind = [Math.sin(-10 * D2), Math.cos(-10 * D2)], place = (x, y) => { const x1 = (x + .5) / S - .5, z1 = (y + .5) / S - .5, X = x1 / .47, Z = z1 / .47; return [(Math.PI / 2 - 2 * Math.atan(Math.hypot(X, Z))) / D2, Math.atan2(X, -Z) / D2]; };
    const T0 = new Float32Array(S * S), L0 = new Float32Array(S * S), T1 = new Float32Array(S * S), L1 = new Float32Array(S * S), read = (A, u, v) => { u = clamp(u * S - .5, 0, S - 1.001); v = clamp(v * S - .5, 0, S - 1.001); const i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * S + i; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + S] * (1 - f) + A[k + S + 1] * f) * g; };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let t = 0, l = 0; for (const i of [-.25, .25]) for (const j of [-.25, .25]) { const [e, w] = place(x + i, y + j), h = high(w, e); t += h[1] / 4; l += h[0] / 4; } T0[y * S + x] = t; L0[y * S + x] = l; }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const [e, w] = place(x, y), k = y * S + x; if (e < 1.5) continue; const c = 1 / Math.tan(e * D2), X = Math.sin(w * D2) * c, Y = Math.cos(w * D2) * c; let t = 0, l = 0, n = 0; for (let i = -17; i <= 17; i++) for (const o of [-1, 0, 1]) { const g = Math.exp(-i * i / 90 - o * o * .7), s = .0095 * i, X1 = X + wind[0] * s - wind[1] * o * .007, Y1 = Y + wind[1] * s + wind[0] * o * .007, q = .47 / (1 + Math.sqrt(X1 * X1 + Y1 * Y1 + 1)), u = X1 * q + .5, v = .5 - Y1 * q; t += read(T0, u, v) * g; l += read(L0, u, v) * g; n += g; } T1[k] = t / n; L1[k] = l / n; }
    const soft = t => 1 - Math.exp(-2.1 * Math.max(0, t - .10) * smooth(.05, .42, t)), thick = (u, v, e) => { const t = read(T1, u, v); return soft(.74 * t + .26 * read(T0, u, v) * smooth(.12, .5, t)) * smooth(1.5, 9, e); };
    const P = F.image(S, S, (u, v) => {
      let a = 0, l = 0, b = 0; for (const i of [-1, 1]) for (const j of [-1, 1]) {
        const x = (u + i / 4 / S - .5) / .47, z = (v + j / 4 / S - .5) / .47, r = Math.hypot(x, z), e = (Math.PI / 2 - 2 * Math.atan(r)) / D2, w = Math.atan2(x, -z) / D2, west = .5 + .5 * Math.cos((w - 270) * D2);
        // (its light: brighter where it is thinner towards the sun, that is on the side one sees lit)
        const q = [.47 * x + .5, .47 * z + .5], H = thick(...q, e), ha = .92 * H, hl = clamp(.42 + .5 * (read(L1, ...q) - .5) + 1.1 * (H - thick(q[0] - .010, q[1], e)) + .16 * (1 - H));
        const L = low(w, e), la = Math.min(1, L[1]) * (.45 + .55 * west) * smooth(-.3, 1.2, e) * smooth(24 + 16 * west, 9, e) * smooth(-.35, .25, fbm(n3, Math.sin(w * D2) * 2.2, Math.cos(w * D2) * 2.2, 4, 2) + .9 * west - .25), t = la + ha * (1 - la);
        a += t / 4; l += (t > .002 ? (L[0] * la + hl * ha * (1 - la)) / t : .5) / 4; b += hills(w, e) / 4;
      }
      return [l, l, b, a];
    }, { raw: true });
    P.repeat = false; return { maps: { 'evening.sky': { col: P, q: .8 } } };
  } } },
};
// a photographed sky (Radiance's .hdr, a half turn over a whole one), as the clouds in it: (bearing, height, degrees) -> [their light, .5 their mean; how thick they are]. The sky behind them is what is bluest round
// about; a cloud is as thick as it is greyer than that. Turned so that its sun stands due west
function sky(file) {
  const B = fs.readFileSync(file); let at = B.indexOf('\n\n') + 2; const end = B.indexOf('\n', at), [, h0, , w] = B.toString('latin1', at, end).split(' ').map(Number), W = w, H = Math.round(h0 * .53); at = end + 1; const R = new Float32Array(W * H), Lu = new Float32Array(W * H), row = new Uint8Array(4 * W); let best = 0, sun = [0, 0];
  for (let y = 0; y < H; y++) {
    at += 4; for (let c = 0; c < 4; c++) for (let x = 0; x < W;) { const n = B[at++]; if (n > 128) { const v = B[at++]; for (let k = n - 128; k--;) row[4 * x++ + c] = v; } else for (let k = n; k--;) row[4 * x++ + c] = B[at++]; }
    for (let x = 0; x < W; x++) { const e = Math.pow(2, row[4 * x + 3] - 136), r = row[4 * x] * e, g = row[4 * x + 1] * e, b = row[4 * x + 2] * e, l = .25 * r + .65 * g + .1 * b, k = y * W + x; R[k] = Math.log((r + 1e-4) / (b + 1e-4)); Lu[k] = Math.log(l + 1e-4); if (l > best) { best = l; sun = [x, y]; } }
  }
  // (in squares of eight: the bluest tenth of what lies within twelve degrees to the sides and three up and down)
  const q = 8, w1 = W / q, h1 = Math.floor(H / q), A = new Float32Array(w1 * h1), E = new Float32Array(w1 * h1), T = new Float32Array(w1 * h1); for (let y = 0; y < h1; y++) for (let x = 0; x < w1; x++) { let s = 0; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) s += R[(y * q + j) * W + x * q + i]; A[y * w1 + x] = s / (q * q); }
  for (let y = 0; y < h1; y++) for (let x = 0; x < w1; x++) { const L = []; for (let j = -4; j <= 4; j++) for (let i = -17; i <= 17; i += 2) if (y + j >= 0 && y + j < h1) L.push(A[(y + j) * w1 + (x + i + w1) % w1]); L.sort((a, b) => a - b); E[y * w1 + x] = L[Math.floor(.1 * L.length)]; T[y * w1 + x] = L[Math.floor(.93 * L.length)]; }
  const soft = (F, r) => { for (let t = 0; t < 2; t++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const c = F.slice(); for (let y = 0; y < h1; y++) for (let x = 0; x < w1; x++) { let s = 0; for (let d = -r; d <= r; d++) s += c[clamp(y + d * dy, 0, h1 - 1) * w1 + (x + d * dx + w1) % w1]; F[y * w1 + x] = s / (2 * r + 1); } } return F; };
  soft(E, 4); soft(T, 10); const M = new Float32Array(w1 * h1); for (let y = 0; y < h1; y++) for (let x = 0; x < w1; x++) M[y * w1 + x] = Lu[(y * q + 4) * W + x * q + 4]; soft(M, 6);
  const get = (F, w, h, x, y) => { y = clamp(y, 0, h - 1.001); const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = (i % w + w) % w, b = (a + 1) % w; return (F[j * w + a] * (1 - f) + F[j * w + b] * f) * (1 - g) + (F[(j + 1) * w + a] * (1 - f) + F[(j + 1) * w + b] * f) * g; };
  console.log('  ' + path.basename(file), 'its sun', (90 - sun[1] / h0 * 180).toFixed(1), 'degrees up');
  return (bearing, e) => {
    const x = sun[0] + (bearing - 270) / 360 * W, y = (90 - e) / 180 * h0 - .5, s = Math.hypot((bearing - 270 + 540) % 360 - 180, e - 90 + sun[1] / h0 * 180), X = x / q - .5, Y = y / q - .5, lo = get(E, w1, h1, X, Y), hi = get(T, w1, h1, X, Y), r = get(R, W, H, x, y), gap = Math.max(hi - lo, .16);
    return [clamp(.5 + .75 * (get(Lu, W, H, x, y) - get(M, w1, h1, X, Y))), clamp((r - lo) / gap - .06, 0, 1.2) * (.25 + .75 * smooth(4, 13, s))];
  };
}
// the hills round Vienna from sixty metres over the meadow: (bearing, height, degrees) -> 0 no hill, up to 1 a near one, paler the farther. The finest heights lie within forty kilometres
async function ridges(dir) {
  const { sources, heightAt } = await import('../../../dive3/src/models/earth-bake.mjs'), { PL } = createRequire(import.meta.url)('../../../dive3/src/sets/places.js'), { dems } = sources(dir), N = 1800, eye = 220, D2 = Math.PI / 180, bands = [[2.5, 9], [9, 20], [20, 45], [45, 130]].map(([a, b], i) => {
    const T = new Float32Array(N); for (let k = 0; k < N; k++) { const w = k / N * 360 * D2; let top = -9; for (let d = a * 1000; d < b * 1000; d *= 1.012) { const g = PL.latlon(d * Math.sin(w), d * Math.cos(w)), h = heightAt(dems, g[0], g[1], d * .003 / 111195) + (d < 20000 ? 12 : 0) - eye - .87 * d * d / 12742000; top = Math.max(top, Math.atan2(h, d) / D2); } T[k] = top; }
    console.log('  hills', a, 'to', b, 'km: up to', Math.max(...T).toFixed(2), 'degrees'); return [T, [1, .78, .56, .36][i]];
  });
  return (w, e) => { if (e > 4 || e < -4) return e < 0 ? 1 : 0; const x = ((w % 360 + 360) % 360) / 360 * N, i = Math.floor(x), f = x - i; for (const [T, v] of bands) { const t = T[i % N] * (1 - f) + T[(i + 1) % N] * f; if (e < t) return v; } return e < -.05 ? .36 : 0; };
}
