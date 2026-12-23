// What surrounds you from the cells to the nucleus, as two pictures without a seam: `around.liver` and `around.cell`, a relief each, laid
// here from what around-shoot.mjs took of the story's own liver and its own opened cell (the file `around-stamps.bin` it writes is this
// one's source, outside the repository: --src). sets/around.js wears them on shells round you and lights them there.
// A point: r how open it lies (dark between things); g how much more or less light it has than what looks straight at you, the light from up the picture (0.5: as much);
// b its colour, a place on a line of three (sets/around.js gives the three); a how high it stands. In the cell what stands singly over the rest lies above HIGH, whole, and all else below:
// so a shell can show those alone first.
//   node tools/forms/run.mjs packages/dive3/src/models/around.mjs --src <folder> --cache <folder>
const HIGH = .60, SS = 3, LEAN = 1.2;   // (LEAN: how much steeper than sideways the light comes down on what looks at you: the shells' own, on the average)
// how a colour lies on its line: the three it goes by, linear light, told apart by their hue alone
const LINES = { cell: [[.012, .075, .10], [.07, .33, .22], [.62, .30, .07]], liver: [[.30, .01, .015], [.70, .30, .22], [.18, .04, .14]] };
function place(line, r, g, b) {
  const k = r + g + b + 1e-6; let best = 9, at = 0; for (let i = 0; i <= 32; i++) { const t = i / 16, a = line[Math.min(1, Math.floor(t))], c = line[Math.min(1, Math.floor(t)) + 1], f = t - Math.min(1, Math.floor(t)), v = [0, 1, 2].map(j => a[j] + (c[j] - a[j]) * f), s = v[0] + v[1] + v[2], d = Math.abs(v[0] / s - r / k) + Math.abs(v[1] / s - g / k) + Math.abs(v[2] / s - b / k); if (d < best) { best = d; at = i / 32; } } return at;
}
const places = name => { const L = new Uint8Array(32768); for (let i = 0; i < 32768; i++) { const c = [i >> 10, i >> 5 & 31, i & 31].map(v => (v / 31) ** 2); L[i] = Math.round(255 * place(LINES[name], ...c)); } return (r, g, b) => L[(r >> 3) << 10 | (g >> 3) << 5 | b >> 3]; };
const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// a square without a seam, N points a side: height, normal, place on the colours' line
const field = N => ({ N, h: new Float32Array(N * N), nx: new Float32Array(N * N), ny: new Float32Array(N * N), hue: new Float32Array(N * N) });
// smoothed, the seam closed: three passes of a running mean, r points
function smooth(a, N, r) {
  let s = a; for (let pass = 0; pass < 2; pass++) for (const across of [1, 0]) { const o = new Float32Array(N * N), w = 2 * r + 1; for (let j = 0; j < N; j++) { const at = i => (across ? j * N + (i + N) % N : ((i + N) % N) * N + j); let sum = 0; for (let i = -r; i <= r; i++) sum += s[at(i)]; for (let i = 0; i < N; i++) { o[at(i)] = sum / w; sum += s[at(i + r + 1)] - s[at(i - r)]; } } s = o; } return s;
}
// down to its size: what is told apart by an edge is averaged, the normal with its own shortness (far off it goes flat, and does not sparkle)
function down(f, n) {
  const k = f.N / n, d = new Uint8Array(4 * n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let x = 0, y = 0, u = 0, h = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) { const p = (j * k + b) * f.N + i * k + a; const nx = f.nx[p], ny = f.ny[p]; x += Math.pow(Math.min(1, 1.6 * f.h[p]), .6) * (f.own ? f.own[p] : 1); y += Math.max(-1, ny - LEAN * (1 - Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)))); u += f.hue[p]; h += f.h[p]; } const q = 4 * (j * n + i), m = k * k; d[q] = Math.round(255 * x / m); d[q + 1] = Math.round(127.5 + 127.5 * y / m); d[q + 2] = Math.round(u / m); d[q + 3] = Math.round(255 * Math.min(1, Math.max(0, h / m))); } return { w: n, h: n, data: d, alpha: true };
}
export default {
  file: 'around', unit: 1, uses: [],
  models: {
    'around.cell': {
      src: ['around-stamps.bin'], levels: [], mat: { family: 'soft' }, seen: ['the cell\'s own bodies, stacks of sheets and heaps of grains, laid close over each other as they lie in the opened cell, from every side'],
      build(F) {
        const S = stamps(F.src('around-stamps.bin')).filter(s => s.name.startsWith('cell')), n = 448, N = n * SS, WIDE = 8.4, f = field(N), of = places('cell'), kind = k => S.filter(s => s.name.startsWith('cell.' + k + '.')), R = F.rng ? F.rng('around.cell') : rng(77);
        const own = new Float32Array(N * N).fill(-1), full = { 0: kind(0).filter(s => s.w * s.h > 1500), 9: kind(9), 6: kind(6), 3: kind(3), 1: kind(1).filter(s => !/\.(0|1|2|4)$/.test(s.name)), 5: kind(5) };
        // one of them laid down, turned by a (its light turns with it): from height `lo`, `thick` high. `most`: how much of it may lie where something of this tier is already; say nothing: only count
        function lay(s, x, y, a, size, lo, thick, tier, most) {
          const k = s.unit / (N / WIDE) / size, c = Math.cos(a), q = Math.sin(a), W = Math.ceil((Math.abs(s.w * c) + Math.abs(s.h * q)) / k / 2) + 1, H = Math.ceil((Math.abs(s.w * q) + Math.abs(s.h * c)) / k / 2) + 1, P = []; let all = 0, hit = 0;
          for (let j = -H; j <= H; j++) for (let i = -W; i <= W; i++) { const u = (i * c + j * q) * k + s.w / 2, v = (-i * q + j * c) * k + s.h / 2; if (u < 0 || v < 0 || u >= s.w || v >= s.h) continue; const o = 8 * (Math.floor(v) * s.w + Math.floor(u)); if (!s.d[o + 3]) continue; const p = ((y + j) % N + N) % N * N + ((x + i) % N + N) % N; all++; if (own[p] === tier) hit++; P.push(p, o); }
          if (hit > most * all) return 0; let put = 0;
          for (let e = 0; e < P.length; e += 2) { const p = P[e], o = P[e + 1], h = lo + thick * s.d[o + 2] / 255; if (h <= f.h[p]) continue; const nx = s.d[o] / 127.5 - 1, ny = s.d[o + 1] / 127.5 - 1; f.h[p] = h; f.nx[p] = nx * c + ny * q; f.ny[p] = -nx * q + ny * c; f.hue[p] = of(s.d[o + 4], s.d[o + 5], s.d[o + 6]); own[p] = tier; put++; }
          return put;
        }
        const pick = w => { let t = R() * w.reduce((a, b) => a + b[1], 0); for (const [k, v] of w) if ((t -= v) <= 0) return full[k][Math.floor(R() * full[k].length)]; return full[0][0]; };
        const tier = (id, mix, cover, lo, thick, most, tries) => { let done = 0; for (let i = 0; i < tries && done < cover * N * N; i++) done += lay(pick(mix), Math.floor(R() * N), Math.floor(R() * N), 6.2832 * R(), .85 + .35 * R(), lo[0] + (lo[1] - lo[0]) * R(), thick, id, most); return done / N / N; };
        const got = [tier(0, [[1, 5], [0, 8]], 1.6, [.04, .14], .12, .5, 4000), tier(1, [[1, 3.4], [3, 1.2]], .30, [.26, .34], .16, .06, 900), tier(1, [[0, 16], [6, 1.6], [9, .8]], .62, [.28, .40], .16, .10, 9000), tier(2, [[1, 1.0], [3, .6], [5, .4]], .055, [HIGH + .06, HIGH + .12], .22, 0, 300), tier(2, [[0, 8], [9, 4], [6, 1.6]], .13, [HIGH + .06, HIGH + .16], .22, 0, 3000)];
        shade(f, 6, 22, HIGH);
        return { maps: { 'around.cell': { col: down(f, n), q: .93, repeat: true } }, anchors: { 'around.high': HIGH, 'around.cover': got.map(v => +v.toFixed(3)) } };
      },
    },
    'around.liver': {
      src: ['around-stamps.bin'], levels: [], mat: { family: 'soft' }, seen: ['the liver\'s own cells from above in their plates, and between them the channels with their red cells'],
      build(F) {
        const s = stamps(F.src('around-stamps.bin')).find(t => t.name === 'liver'), n = 320, N = n * SS, f = field(N), of = places('liver'), T = 1270, O = s.w - T, k = T / N, at = (u, v) => 8 * (Math.min(s.h - 1, Math.floor(v)) * s.w + Math.min(s.w - 1, Math.floor(u))), high = o => { const h = s.d[o + 2] / 255; return .06 + .30 * step(.0, .55, h) + .56 * step(.55, .98, h); };
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          // (where one side runs on into the other the higher of the two shows)
          const u = i * k, v = j * k, a = u < O ? u / O : 1, b = v < O ? v / O : 1; let best = -9, o = 0; for (const [x, wx] of a < 1 ? [[u, a], [u + T, 1 - a]] : [[u, 1]]) for (const [y, wy] of b < 1 ? [[v, b], [v + T, 1 - b]] : [[v, 1]]) { const q = at(x, y), h = high(q) + 1.1 * Math.min(1, 1.6 * wx * wy); if (s.d[q + 3] && h > best) { best = h; o = q; } }
          const p = j * N + i; f.h[p] = high(o); f.nx[p] = s.d[o] / 127.5 - 1; f.ny[p] = s.d[o + 1] / 127.5 - 1; f.hue[p] = of(s.d[o + 4], s.d[o + 5], s.d[o + 6]);
        }
        // (a cell is a cushion: rounded over its whole width, not at its rim alone, and highest in its middle, so that two that meet share a curved border)
        const c = smooth(f.h.map(h => step(.5, .7, h)), N, 24), at2 = (i, j) => c[(j + N) % N * N + (i + N) % N], own = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = j * N + i, up = step(.55, .75, f.h[p]), k = 40 * up; f.nx[p] = f.nx[p] * .8 - k * (at2(i + 3, j) - at2(i - 3, j)) / 6; f.ny[p] = f.ny[p] * .8 + k * (at2(i, j + 3) - at2(i, j - 3)) / 6; const l = Math.hypot(f.nx[p], f.ny[p]); if (l > .95) { f.nx[p] *= .95 / l; f.ny[p] *= .95 / l; } own[p] = 1 - up * .5 * (1 - step(.35, .85, c[p])); if (up > 0) f.h[p] += up * (.62 + .36 * step(.3, 1, c[p]) - f.h[p]); }
        shade(f, 4, 14, HIGH); f.own = own; return { maps: { 'around.liver': { col: down(f, n), q: .93, repeat: true } } };
      },
    },
  },
};
// what lies lower than what is round it lies in its shade: that is worked into its height (what stands singly keeps its own)
function shade(f, r1, r2, high) { const a = smooth(f.h, f.N, r1), b = smooth(f.h, f.N, r2); for (let p = 0; p < f.h.length; p++) { const h = f.h[p]; if (h >= high) continue; const k = Math.max(0, 1 - 1.5 * Math.max(0, a[p] - h) - 1.2 * Math.max(0, b[p] - h)); f.h[p] = Math.min(high - .05, h * (.35 + .65 * k)); } }
function stamps(f) { const n = f.readUInt32LE(0), list = JSON.parse(f.toString('utf8', 4, 4 + n)), base = 4 + n; return list.map(t => ({ ...t, d: f.subarray(base + t.at, base + t.at + 8 * t.w * t.h) })); }
function rng(h) { return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, h | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
