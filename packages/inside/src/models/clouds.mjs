// NO LONGER USED (29 December 2026): the clouds in the round are slices of the painted ones now (wings/weather.js), and clouds.bin only says where (vienna/clouds.py).
// The clouds in the round of the wing `vienna` (src/wings/), from fifty kilometres off to three hundred: heaps of soft puffs over one flat base, lit through one another by dive3's own cloud maker
// (packages/dive3/src/models/earth-cloud.mjs), but standing where the clouds of the painted weather lie (weather.mjs, laid as the ground's shader lays it): so on the way down each painted one becomes one in the
// round in its own place, in the streets and clusters and in all the sizes the picture has (and a few small ones more, the nearer). None within fifty kilometres of Vienna, nor over the way that leads there from the south.
//   python3 -I packages/inside/src/models/clouds.py packages/inside/data <folder>;  node tools/forms/run.mjs packages/inside/src/models/clouds.mjs --src <folder>     -> packages/inside/data/clouds.bin
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spot } from '../../../dive3/src/models/earth-mesh.mjs';
import { vOf } from '../../../dive3/src/models/earth-bake.mjs';
import { RING } from './clear.mjs';
const HERE = new URL('../../../dive3/src/models/', import.meta.url), folder = () => path.resolve(process.argv[process.argv.indexOf('--src') + 1]), { hypot, min, max, floor, round, atan2, sqrt, PI } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const LAND = 6.3e5, KM = 1e3, STEP = 600, HALF = 300 * KM, NEAR = 50 * KM;
// how much cloud the ground's shader paints at each place (outer.mjs, weAt and what calls it), on a grid of six hundred metres; row 0 in the north
function painted() {
  const W = fs.readFileSync(path.join(folder(), 'clouds.rgba')), f = fs.readdirSync(folder()).find(n => /^cover\./.test(n)), [cw, ch] = f.slice(6).split('x').map(Number), C = fs.readFileSync(path.join(folder(), f)), n = 2 * HALF / STEP, T = 1024;
  // (a coarse copy of the first number: a level 5.2 down is a mean over some 37 texels)
  const lo = new Float32Array(32 * 32); for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) lo[(j >> 5) * 32 + (i >> 5)] += W[4 * (j * T + i)] / 255 / 1024;
  const read = (A, w, x, y, k = 1, c = 0) => { x = (x % 1 + 1) % 1 * w - .5; y = (y % 1 + 1) % 1 * w - .5; const i = floor(x), j = floor(y), f = x - i, g = y - j, at = (a, b) => A[k * (((b + w) % w) * w + (a + w) % w) + c]; return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g; };
  const v0 = 2 * round(vOf(RING[0]) * 1e4) / 2e4, v1 = 2 * round(vOf(RING[1]) * 1e4) / 2e4, cover = (e, s) => { const r = hypot(e, s), x = ((atan2(e, -s) / (2 * PI) % 1 + 1) % 1) * cw, y = clamp((vOf(r) - v0) / (v1 - v0) * ch, 0, ch - 1); return C[floor(y) * cw + floor(x) % cw] / 255; };
  const D = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const e = (i + .5) * STEP - HALF, s = (j + .5) * STEP - HALF, r = hypot(e, s); if (r < NEAR || r > HALF) continue; const u = e / 3.6e5, v = s / 3.6e5, hi = read(lo, 32, u * .21 + .61, v * .21 + .15), c = clamp(3 * (hi - .17) + cover(e, s) + .34 * smooth(300 * KM, 130 * KM, r), 0, .94), k = max(.05, 2.2 * (read(W, T, u, v, 4, 3) / 255 - c) + .10);
    D[j * n + i] = smooth(k, k + .62, read(W, T, u, v, 4, 0) / 255) * smooth(NEAR, 75 * KM, r); }
  return { D, n };
}
// the painted clouds as heads: the widest circle that fits into what is left of them, then the next
function heads() {
  const { D, n } = painted(), I = new Float32Array(n * n).fill(1e9), q = Math.SQRT2; for (let k = 0; k < n * n; k++) if (D[k] < .16) I[k] = 0;
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; I[k] = min(I[k], I[k - 1] + 1, I[k - n] + 1, I[k - n - 1] + q, I[k - n + 1] + q); } for (let j = n - 2; j > 0; j--) for (let i = n - 2; i > 0; i--) { const k = j * n + i; I[k] = min(I[k], I[k + 1] + 1, I[k + n] + 1, I[k + n + 1] + q, I[k + n - 1] + q); }
  const L = []; for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (I[k] > 0 && I[k] < 1e8) L.push([min(6, I[k]) + .3 * D[k], i, j]); } L.sort((a, b) => b[0] - a[0]);
  const O = [], grid = new Map(), cell = 8; for (const [w, i, j] of L) { const e = (i + .5) * STEP - HALF, s = (j + .5) * STEP - HALF, r = hypot(e, s), R = w * STEP; if (R < (r > 170 * KM ? 1500 : r > 110 * KM ? 900 : 600)) continue; if (s > .55 * Math.abs(e) + 9 * KM && r < 100 * KM) continue;
    let ok = true; const a = floor(i / cell), b = floor(j / cell); for (let x = a - 1; ok && x <= a + 1; x++) for (let y = b - 1; ok && y <= b + 1; y++) for (const h of grid.get(x + ',' + y) || []) if (hypot(h.e - e, h.s - s) < .78 * h.R + .35 * R) { ok = false; break; }
    if (!ok) continue; const h = { e, s, R, D: D[j * n + i], r }; O.push(h); const key = a + ',' + b; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(h); }
  return O;
}
async function theirs() {
  let s = fs.readFileSync(new URL('earth-cloud.mjs', HERE), 'utf8'); const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('the giver\'s cloud maker has changed: ' + a); s = s.replace(a, () => b); };
  put('createRequire(import.meta.url)', `createRequire('${new URL('earth-cloud.mjs', HERE).href}')`); put('if (made) return made; const R = rnd(20271)', 'if (made) return made; return []; } export const place = H => { const R = rnd(4711)');
  const a = s.indexOf('  // one bank: heads `big` metres wide'), b = s.indexOf('  // light: what stands between a puff and the sun'); if (a < 0 || b < a) throw new Error('the giver\'s cloud maker has changed'); 
  // (H: heads; those whose heads touch are one bank, for the light that goes through them)
  s = s.slice(0, a) + `  const of = H.map((_, i) => i), top = i => { while (of[i] !== i) i = of[i] = of[of[i]]; return i; }; H.forEach((p, i) => { for (let j = 0; j < i; j++) { const q = H[j]; if (abs(p.e - q.e) < 9e3 && hypot(p.e - q.e, p.s - q.s) < 1.1 * (p.R + q.R)) of[top(i)] = top(j); } });
  const B = new Map(); H.forEach((h, i) => { const k = top(i); if (!B.has(k)) { B.set(k, { x: h.e, y: -h.s, puffs: [], low: 0 }); out.push(B.get(k)); } const b = B.get(k), q = h.R, tall = PL.exag(h.r), base = 1500 * (.35 + .65 * tall), near = h.r < 140e3, f = min(.55, .10 + .20 * R() + (near ? 0 : .2)), x = h.e + pm() * 250, y = -h.s + pm() * 250;
    const put = (dx, dy, up, half, dense, flat = f) => b.puffs.push({ x: x + dx, y: y + dy, up: base + up, base, half, dense: dense * (.45 + .55 * min(1, 1.6 * h.D)), flat, roll: R(), cell: floor(R() * CELLS) });
    // (a broad low foot, a head or two over it where the cloud is wide, a rag at its lee)
    const n = q < 900 ? 1 : q < 1700 ? (near ? 3 : 2) : near ? 5 : 3, a0 = R() * TAU; put(0, 0, q * .30, q * .92, .95); for (let k = 1; k < n; k++) { const a = a0 + (k + .5 * pm()) / (n - 1) * TAU, d = q * (.40 + .35 * R()); put(d * cos(a), d * sin(a), q * (.24 + .16 * R()), q * (.42 + .24 * R()), .85); }
    if (q > 1200) for (let k = 0; k < (q > 2200 ? 2 : 1); k++) put(pm() * q * .3, pm() * q * .3, q * (.62 + .30 * R()), q * (.40 + .18 * R()), 1, .4 * f); if (near && R() < .5) put(q * (1.1 + .5 * R()), pm() * q * .5, q * .16, q * (.28 + .2 * R()), .45, .5); });\n` + s.slice(b);
  const f = path.join(folder(), 'cloud-maker.mjs'); fs.writeFileSync(f, s); return import(pathToFileURL(f).href);
}
export const see = async () => { const T = await theirs(), H = heads(), B = T.place(H); return { P: painted(), H, B }; };
export default {
  file: 'clouds', unit: 1, uses: [],
  models: { 'evening.puffs': { closed: false, async build() { const T = await theirs(), H = heads(); T.place(H); const { mesh, size, puffs, banks } = T.mesh(spot, LAND); console.log(`  ${H.length} heads, ${puffs} puffs in ${banks} clouds`); return { mesh: [mesh], anchors: { 'evening.puffs': { size } } }; } } },
};
