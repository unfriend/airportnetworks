// NO LONGER USED (29 December 2026): the land comes from vienna/around_pic.py and around_mix.py.
// The land within some twenty-five kilometres of the hall as an aeroplane sees it, for the wing `vienna` (src/wings/): dive3's round picture has 60 metres a texel ten kilometres off, and just
// there somebody in a headset hangs over it, seven kilometres up. This one has eleven under that seat, fewer further out (WARP), in the giver's own colours: every district keeps the mean that picture
// has there, and takes from the photograph what stands in it, the streets, the vineyards, the woods and fields.
//   sources: basemap.at's orthophoto (CC BY 4.0, "Datenquelle: basemap.at"); the giver's land (clear.mjs; its notes/S1.md)
//   node packages/dive3/src/models/earth-fetch.mjs <folder>;  node tools/forms/run.mjs packages/inside/src/models/around.mjs --src <folder> --limit 500     -> packages/inside/data/around.bin
import { theirs as pushed } from '../../../dive3/src/models/city-place.mjs';
import { createRequire } from 'node:module';
import { all } from './clear.mjs';
const { PL } = createRequire(import.meta.url)('../../../dive3/src/sets/places.js'), { min, max, abs, floor, log, exp, hypot, atan2 } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x));
// metres east and south of the hall's spot <-> the picture's [u, v]: finest at (EAST, SOUTH), where the seat hangs. (The shader has the same four numbers: src/wings/outer.mjs)
export const WARP = { east: -3600, south: 3400, half: 24000, bend: 1.2 }, SIDE = 2048;
const place = (u, c) => { const k = 2 * u - 1, B = WARP.bend, g = k / (1 + B - B * abs(k)); return c + g * WARP.half; }, size = u => { const k = abs(2 * u - 1), B = WARP.bend, q = 1 + B - B * k; return 2 * WARP.half / SIDE * (1 + B) / (q * q); };
// the picture from the air is joined of three sheets of flights (earth-bake.mjs, SHEET): each is brought to the land's own mean by itself, and no sample lies on the bright seam between two
const SHEET = (x, y) => (x >= 1056 && x < 3523 && y < 3241 && y >= (x < 1644 ? 1905 : x < 2060 ? 1669 : x < 2664 ? 1432 : x < 3252 ? 1669 : 2460) ? 0 : y < (x < 3523 ? 3241 : 3097) ? 1 : 2);
const lum = (r, g, b) => .25 * r + .65 * g + .1 * b, N = SIDE;
export default {
  file: 'around', unit: 1, uses: [],
  models: {
    'evening.around': { closed: false, async build(F) {
      const { W, H, P, E, S } = await all(), { blur, vOf } = E, p = S.p('air-round'), bx = p.box, dx = (bx[2] - bx[0]) / 4864, dy = (bx[3] - bx[1]) / 4864, v3 = [0, 0, 0], w = W / 2, h = H / 2, A = [0, 1, 2].map(() => new Float32Array(N * N)), T = [0, 1, 2].map(() => new Float32Array(N * N)), of = new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = j * N + i, u = (i + .5) / N, v = (j + .5) / N, e = place(u, WARP.east), n = -place(v, WARP.south), r = hypot(e, n), g = PL.latlon(...(r < 6200 ? pushed(e, n) : [e, n])); let x = (g[1] - bx[0]) / dx, y = (bx[3] - g[0]) / dy; const o = of[k] = SHEET(x, y);
        for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (SHEET(x + a, y + b) !== o) { x -= 1.2 * a; y -= 1.2 * b; }
        p.at(bx[3] - y * dy, bx[0] + x * dx, max(size(u), size(v)) * .8 / 111195, v3); for (let c = 0; c < 3; c++) A[c][k] = v3[c];
        // (the giver's land there: its own picture, by the way out and the bearing)
        const q = clamp(vOf(max(r, 2300)) * h - .5, 0, h - 1.001), a = ((atan2(e, n) / (2 * Math.PI) * w - .5) % w + w) % w, i0 = floor(a), j0 = floor(q), f = a - i0, l = q - j0, i1 = (i0 + 1) % w; for (let c = 0; c < 3; c++) { const R = P.rgb[c]; T[c][k] = (R[j0 * w + i0] * (1 - f) + R[j0 * w + i1] * f) * (1 - l) + (R[(j0 + 1) * w + i0] * (1 - f) + R[(j0 + 1) * w + i1] * f) * l; }
      }
      // every district's mean is the land's: means over some 40 texels, 400 metres near by, two kilometres at the rim
      for (let q = 0; q < 3; q++) { const m = blur(Float32Array.from(of, v => +(v === q)), 40, N, N); for (let c = 0; c < 3; c++) { const a = blur(A[c].map((v, k) => (of[k] === q ? v : 0)), 40, N, N), b = blur(T[c].map((v, k) => (of[k] === q ? v : 0)), 40, N, N); for (let k = 0; k < N * N; k++) if (of[k] === q) A[c][k] *= clamp((b[k] + 1e-4 * m[k]) / (a[k] + 1e-4 * m[k] + 1e-9), .05, 14); } }
      // light and dark a little harder than from up there, through the air; a field's own hue a little further from its neighbours', none redder than straw
      const Y = new Float32Array(N * N).map((_, k) => log(lum(A[0][k], A[1][k], A[2][k]) + .004)), B = blur(Y, 14, N, N), hue = new Float32Array(N * N).map((_, k) => log((A[0][k] + .003) / (A[1][k] + .003))), Hm = blur(hue, 40, N, N);
      for (let k = 0; k < N * N; k++) { const d = clamp(.30 * (Y[k] - B[k]), -.4, .4), t = exp(d), x = clamp(.45 * (hue[k] - Hm[k]), -.25, .25); A[0][k] = min(.42, A[0][k] * t * exp(.7 * x)); A[1][k] = min(.42, A[1][k] * t * exp(-.3 * x)); A[2][k] = min(.42, A[2][k] * t); }
      return { maps: { 'evening.around': { col: F.image(N, N, (u, v, x, y) => { const k = y * N + x; return [A[0][k], A[1][k], A[2][k]]; }), q: .82 } } };
    } },
    // the woods from above, crown by crown, for where that picture's texels grow wide: a square of 407 metres that repeats, put together of round pieces of the Prater's own wood in the photograph
    // (air-fetch.mjs), each brought to the same mean; .5 is that mean
    'evening.wood': { closed: false, async build(F) {
      const { sources, blur } = await import('../../../dive3/src/models/earth-bake.mjs'), p = sources(process.argv[process.argv.indexOf('--src') + 1]).p('air-park'), b = p.box, X = 1280, Y = 1536, M = 256, w = 140, h = 186, v = [0, 0, 0], a = new Float32Array(w * h), r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { p.at(b[3] - (1343 + y + .5) / Y * (b[3] - b[1]), b[0] + (1140 + x + .5) / X * (b[2] - b[0]), 1.2 / 111195, v); a[y * w + x] = log(lum(...v) + .002); }
      const m = blur(a, 14, w, h), T = new Float32Array(M * M), Q = new Float32Array(M * M), R = 26; for (let i = 0; i < 420; i++) { const x0 = R + r() * (w - 2 * R - 1), y0 = R + r() * (h - 2 * R - 1), x1 = floor(r() * M), y1 = floor(r() * M); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const q = max(0, 1 - (x * x + y * y) / (R * R)) ** 2, k = floor(y0 + y) * w + floor(x0 + x), o = ((y1 + y + M) % M) * M + (x1 + x + M) % M; T[o] += q * (a[k] - m[k]); Q[o] += q * q; } }
      return { maps: { 'evening.wood': { col: F.image(M, M, (u, v, x, y) => { const k = y * M + x, g = clamp(.5 * exp(1.25 * T[k] / Math.sqrt(Q[k]))); return [g, g, g]; }, { raw: true }), q: .6 } } };
    } },
  },
};
