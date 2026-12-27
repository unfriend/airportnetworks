// The meadow the hall stands on, for the wing `vienna` (src/wings/): one picture, 212 m wide, from the lawn behind the house to the giant wheel in All the way in 3 (packages/dive3), laid over that story's own three
// pictures of the park's ground. Its colour is dive3's lawn (its models' park-ground.mjs, our own work), without the path that ran where the house stands now and the litter under the two
// trees that had to go; new: the gravel along the walls, the slabs before the door, the paths to them. Its alpha is dive3's still evening sun (due west, 22 degrees up): the shadow of every
// tree that is left, each its own leaves', and of the house. All of it our own; the trees' places farther off are Vienna's ("Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0).
// And a finer picture of the park south-west of it, where a headset's seat hangs on the way down; and the whole park from an aeroplane (basemap.at, CC BY 4.0).
//   node packages/inside/src/models/air-fetch.mjs <folder>;  node tools/forms/run.mjs packages/inside/src/models/meadow.mjs --src <folder> --limit 500      -> packages/inside/data/meadow.bin
import path from 'node:path';
import { clamp, mix, mix3, smooth, noise3, fbm, mul } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { D3_SUN } from '../../../dive3/src/models/park-sun.mjs';
import { ground, Shade, high, fromAbove } from '../../../dive3/src/models/park-ground.mjs';
import { coded } from '../../../dive3/src/models/park-meadow.mjs';
import { cloverAt } from '../../../dive3/src/models/park-ground.mjs';
import { trees, shrubs, outside, SOLO, WHEEL, WIDE } from '../../../dive3/src/models/park-place.mjs';
import { tree, plan, LEVELS } from '../../../dive3/src/models/park-tree.mjs';
import { wheel } from '../../../dive3/src/models/park-wheel.mjs';
import { houses } from '../../../dive3/src/models/park-fair.mjs';

export const WIDTH = 212, E0 = -78, N1 = 134, N = 2048;   // (metres east of the spot at its left, north at its top; the shader has them too: src/wings/bundle.mjs)
const HALF = 136;
// ---- the hall's frame: x right, z towards you, looking to bearing 47; the house's outside (hall-place.py), a clearing round it
const B = 47 * Math.PI / 180, c = Math.cos(B), s = Math.sin(B), toHall = (e, n) => [e * c - n * s, -(e * s + n * c)], toPark = (x, z) => [x * c - z * s, -x * s - z * c];
// (the house as sets/hall.js draws it: a roof on glass, 36.8 m square, its one white wall on the right, the paving round it)
export const HOUSE = [-18.4, 18.4, -16.4, 20.4], ROOF = [6.9, 7.62], WALL = [15.8, 16.2, -14, 10], PAVED = [-19, 19, -17, 21], CLEAR = 18;
const box = (x, z, [a, b, d, f] = HOUSE) => { const u = Math.max(a - x, x - b), v = Math.max(d - z, z - f); return u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v); };
export const gone = t => box(...toHall(t.e, t.n)) < CLEAR;
// five old trees of ours on the open meadow, west of what one sees from over the house: at six in the evening each lays its shadow forty metres across the grass. (They stand up in the round, grove.mjs)
export const OURS = [[5, 74, 'a', .94, .3], [-31, 43, 'a', .98, .55], [60, 43, 'a', .82, .7], [67, 35, 'a', .56, .4], [101, 73, 'a', .96, .5]].map(([e, n, kind, s, tone], i) => ({ e, n, kind, s, tone, yaw: 1.3 + 2.1 * i, tall: .10 - .05 * (i % 3), shade: 0, deep: 0, wide: WIDE[kind] * s }));
const n3 = noise3(47), f = (x, z, l, o = 2, q = 0) => fbm(n3, x / l + q, z / l, .61 + q, o), T = smooth;
// ---- ways: from the slabs before the door to dive3's worn paths, west and east; and from the glass front to the giant wheel (as the hall's own windows have it, hall-park.py meadow())
const line = P => { const L = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10, q = j => P[clamp(i + j, 0, P.length - 1)]; L.push([0, 1].map(m => .5 * (2 * q(0)[m] + (q(1)[m] - q(-1)[m]) * t + (2 * q(-1)[m] - 5 * q(0)[m] + 4 * q(1)[m] - q(2)[m]) * t * t + (3 * q(0)[m] - q(-1)[m] - 3 * q(1)[m] + q(2)[m]) * t * t * t))); } L.push(P[P.length - 1]); return L; };
const WAYS = [line([[-1, 21.6], [-9, 23.6], [-17, 27.6], [-25, 29.6], [-38, 32], [-47, 41]]), line([[1, 21.8], [10, 24.6], [20.5, 24], [29, 15], [35, 3], [43, -9], [57.4, -17.6], [76, -26]])];
const off = (x, z, L) => { let d = 99, w = 0; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)), q = Math.hypot(x - a[0] - t * u, z - a[1] - t * v); if (q < d) { d = q; w = (i + t) / (L.length - 1); } } return [d, w]; };
const front = (x, z) => { if (z > -16) return 99; const k = clamp(-(z + 16) / 112, 0, 1.2); return Math.abs(x - (1.5 - 17 * k - 11 * Math.sin(k * 3.3) * (1 - k * .4))) * .93; };
// where people cut across the grass: from one way to the next, to the shade of a tree, round the house to the door. Trodden earth a foot wide, half grown over
const CUTS = [[[-17, 27.6], [-27, 18], [-31, 2], [-27, -18], [-29, -40], [-41, -66], [-62, -84]], [[-62, -30], [-41, -41], [-22, -47], [-6, -51], [14, -53], [35, -66], [58, -71], [84, -92]], [[35, 3], [42, -20], [39, -45], [35, -66], [25, -88], [21, -112]], [[-9, -72], [6, -78], [16, -90], [19, -108]], [[57.4, -17.6], [54, -40], [58, -71]], [[-31, 2], [-46, -8], [-62, -30]]].map(line);
const cut = (x, z) => { let d = 99, at = 0; for (const L of CUTS) { const [w, t] = off(x, z, L); if (w < d) { d = w; at = Math.min(t, 1 - t); } } return [d, at]; };
// dive3's path as it ran through where the house stands: taken out, the lawn from beside it in its place
const OLD = line([[-62, 6], [-38, -3], [-17, -6.4], [3, -8.2], [22, -13], [52, -30], [96, -46]]);
const GRAVEL = [.330, .284, .212], PEBBLE = [.262, .240, .206], SLAB = [.360, .342, .300];
function lawn(e, n) {   // (dive3's ground, healed)
  let g = ground(e, n, .5); const [d, w] = off(e, n, OLD), k = T(4.4, 2.2, d + 1.2 * f(e, n, 2.6)) * T(.13, .20, w); if (k > 0) g = mix3(g, ground(e + 5.5, n + 13, .5), k);
  const q = T(13, 7, Math.hypot(e - SOLO[0], n - SOLO[1]) + 2 * f(e, n, 3)); if (q > 0) g = mix3(g, ground(e - 19, n + 9, .5), q); return g;
}
// what the gardeners leave: islands of long grass between the mown ways, straw and seed heads by August, a hand's breadth of shadow at their east side. How far inside one, metres, about (below 0: outside)
const inPicture = (e, n) => { const t = clamp(e * .00519 + n * .00754); return 54 - Math.hypot(e - 62 * t, n - 90 * t); };
function wild(e, n) {
  const [x, z] = toHall(e, n), d = box(x, z); if (d < 17) return -9; let v = 15 * (f(x, z, 23, 2, 11.3) + .34 * f(x, z, 7, 2, 5.1) + .10 * f(x, z, 2.2, 2, 6.3) + .02);
  for (const L of WAYS) v = Math.min(v, off(x, z, L)[0] - 2.3); return Math.min(v, d - 19, 1.6 * (cut(x, z)[0] - .75 + .35 * f(x, z, 1.6, 1, 31)), z > -17 ? 99 : front(x, z) - 2.6, .55 * inPicture(e, n) - 5 + 9 * f(x, z, 19, 2, 27));
}
// (asked for three times a texel: kept, a third of a metre apart)
let kept = null; const WILD = 640, wildAt = (e, n) => { if (!kept) { kept = new Float32Array(WILD * WILD); for (let j = 0; j < WILD; j++) for (let i = 0; i < WILD; i++) kept[j * WILD + i] = wild(E0 + WIDTH * i / (WILD - 1), N1 - WIDTH * j / (WILD - 1)); } const x = clamp((e - E0) / WIDTH * (WILD - 1), 0, WILD - 1.001), y = clamp((N1 - n) / WIDTH * (WILD - 1), 0, WILD - 1.001), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = j * WILD + i; return mix(mix(kept[k], kept[k + 1], u), mix(kept[k + WILD], kept[k + WILD + 1], u), v); };
// grass grows in clumps: domes about size across, each its own [how high here 0..1, its number 0..1]; and all of it as heights, for the light from the west
const hash = (i, j, q) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(q, 2147483629); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function clump(e, n, size, q) { const x = e / size, y = n / size, i0 = Math.floor(x), j0 = Math.floor(y); let best = 9, id = 0; for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const u = x - i - .15 - .7 * hash(i, j, q), v = y - j - .15 - .7 * hash(i, j, q + 1), d = (u * u + v * v) / (.55 + .75 * hash(i, j, q + 2)); if (d < best) { best = d; id = hash(i, j, q + 3); } } return [Math.max(0, 1 - 1.55 * best), id]; }
const longAt = (e, n, h1, h2) => T(-.35, .35, wildAt(e, n) + 1.7 * (h1 - .55) + .5 * (h2 - .5));
const bumps = (e, n) => { const [h1] = clump(e, n, 1.25, 11), [h2] = clump(e, n, .46, 21), [h3, id] = clump(e, n, .85, 31), k = longAt(e, n, h1, h2); return mix(.10 * h2 + (id > .72 ? .26 * h3 : 0) + .30 * f(e, n, 2.6, 2, 61), .55 * h1 + .42 * h2, k); };
// what lies under the old trees by August: how near a crown, 0..1
const under = (e, n) => { let k = 0; for (const t of OURS) k = Math.max(k, T(1.5 * t.wide, .3 * t.wide, Math.hypot(e - t.e - 1.5, n - t.n))); return k; };
function paint(e, n) {   // [red, green, blue], and how much of the turf's own light and shade there is
  const [x, z] = toHall(e, n), d = box(x, z), a = f(x, z, 5.5), b = f(x, z, .8, 2, 3), r = f(x, z, .33, 1, 7); let g = lawn(e, n);
  // mown round the house, shorter and evener than the meadow; the edge of the mowing wanders
  const mown = T(15, 6, d + 3 * f(x, z, 14)); g = mix3(g, mul([.112, .186, .044], 1 + .16 * a + .10 * b), .55 * mown);
  // the mower's lanes, there and back, each its own light: two metres wide round the house and along its walls, four on the meadow, and across them; drier and greener ground under all of it
  const inside = T(0, 9, inPicture(e, n)), lane = (u, w, s0) => { const t = u / w, i = Math.floor(t), q = Math.abs(t - i - .5); return (i & 1 ? 1 : -1) * T(.5, .40, q) * (.75 + .5 * n3(i * 1.7, s0, .3)); };
  { const near = T(16, 14.5, d + .8 * a), wave = .5 * f(x, z, 18, 2, 4), l = near * .085 * lane(x + wave * .3, 2.1, 2) + (1 - near) * .055 * lane(e * .62 + n * .78 + 2 * wave, 4.2, 8), dry = T(.10, .62, f(x, z, 21, 3, 9) + .25 * f(x, z, 4.5, 2, 2)), lush = T(.05, .55, f(x, z, 30, 2, 17)); if (g[1] > 1.15 * g[0]) { g = mix3(g, [g[1] * 1.02, g[1] * .92, g[1] * .40], .52 * dry * inside); g = mul(g, (1 + l * inside) * (1 - .16 * lush * inside)); } }
  // the long grass: straw over green, lying in the wind's way, a few flowers
  { const [h1, i1] = clump(e, n, 1.25, 11), [h2, i2] = clump(e, n, .46, 21), k = .94 * longAt(e, n, h1, h2); if (k > 0) {
    const s0 = clamp(.34 + .60 * f(x, z, 7, 2, 8) + .62 * (i1 - .5) + .42 * (i2 - .5) + .18 * h2); let c = mul(mix3([.106, .162, .040], [.232, .252, .086], s0), (.70 + .20 * h1 + .32 * h2) * (1 + .16 * r));
    const h = n3(e / .19, n / .19, 9.4), m = f(x, z, 6, 2, 21); if (h > .60 && m > .02) c = mix3(c, m > .30 ? [.42, .055, .030] : h > .7 ? [.46, .45, .40] : [.40, .31, .05], .75); g = mix3(g, c, k); }
    // (the mown part: tussocks the mower leaves darker, thin dry places between them, clover in flower)
    else { const [h3, i3] = clump(e, n, .85, 31); g = mul(g, 1 + .16 * (h2 - .45) + .22 * (i2 - .5)); if (i3 > .72) g = mix3(g, mul([.070, .142, .032], 1 + .2 * r), .62 * T(0, .5, h3)); else if (i3 < .12) g = mix3(g, [.205, .205, .080], .40 * T(0, .6, h3)); if (d > 1.2 && f(x, z, 8, 2, 71) > .16 && n3(e / .23, n / .23, 4.4) > .66) g = mix3(g, [.40, .41, .35], .55); } }
  { const k = under(e, n); if (k > 0 && n3(e / .21, n / .21, 7.7) > .62 - .42 * k) { const q = hash(Math.round(e / .2), Math.round(n / .2), 5); g = mix3(g, q > .6 ? [.36, .22, .050] : q > .25 ? [.24, .135, .048] : [.30, .27, .060], .80); } }
  // the ways: gravel, trodden pale in the middle, grass creeping in at the rim
  const lay = (w, half, col, soft = .22) => { const k = T(half + soft, half - soft, w + .26 * a * soft * 4 + .10 * b); if (w < half + 2.6) g = mix3(g, [.196, .188, .086], .30 * T(half + 2.2, half, w + .6 * a)); if (k > 0) g = mix3(g, mul(col, (1 + .10 * a + .10 * b + .14 * r) * (1 + .07 * T(half, 0, w))), k); };
  { const [w, t] = cut(x, z); if (w < 2.4) { const k = T(0, .06, t), old = .55 + .45 * T(-.3, .3, f(x, z, 9, 2, 41)); g = mix3(g, mul([.176, .176, .078], 1 + .12 * b), .42 * k * T(1.7, .3, w + .5 * a)); g = mix3(g, mul([.262, .218, .148], 1 + .16 * b + .12 * r), .82 * k * old * T(.46, .12, w + .16 * b + .10 * a)); } }
  WAYS.forEach((L, i) => { const [w, t] = off(x, z, L), far = T(i ? .62 : .60, i ? .94 : .92, t); lay(w + .55 * far * (f(x, z, 1.5) + .3), mix(1.15, .55, far), mix3(GRAVEL, [.226, .192, .130], far), mix(.13, .4, far)); }); lay(front(x, z), 1.15, GRAVEL, .14);
  // slabs before the door, their joints; a strip of pebbles along the walls, a thin steel edge to the lawn
  if (box(x, z, [-4, 4, 18.4, 23.2]) < 0) { const u = (x + 4) % 1.6, v = (z - 18.4) % 1.2, j = Math.min(u, 1.6 - u, v, 1.2 - v), q = n3(Math.floor((x + 4) / 1.6), Math.floor((z - 18.4) / 1.2), .5); g = mul(SLAB, (1 + .07 * q + .04 * b) * (j < .05 ? .72 : 1)); }
  else if (d > -1 && d < .95) g = mul(PEBBLE, (1 + .20 * r + .12 * b) * (d > .84 ? .5 : 1));
  return g;
}
// ---- the light: every tree that is left throws its own leaves' shadow (as dive3's park.mjs, sunOn), and the house
const AS = { a: ['a', 1, 0], b: ['b', 1, 0], c: ['c', 1, 0], d: ['d', 1, 0], e: ['d', WIDE.e / WIDE.d, .5], f: ['c', WIDE.f / WIDE.c, .9] }, KINDS = { a: ['chestnut', 21], b: ['lime', 8], c: ['poplar', 4], d: ['pine', 6] };
function sun(k) {
  const S = new Shade(HALF, k), P = {}; for (const q in KINDS) P[q] = tree(plan(...KINDS[q]), LEVELS.t1); const near = (e, n, h) => e + 2.6 * h > -HALF && e < HALF + 9 && Math.abs(n) < HALF + 9;
  for (const t of trees()) { if (t.over || (t.deep || 0) > 60 || gone(t) || !near(t.e, t.n, 24 * t.s)) continue; const [as, w, up] = AS[t.kind]; S.cast(P[as], { ...t, s: t.s * w, tall: (1 + t.tall) * (1 + up) - 1 }); S.under(t.e, t.n, .40 * t.wide, .56); }
  for (const t of OURS) { S.cast(P[t.kind], t); S.under(t.e, t.n, .40 * t.wide, .56); }
  const bush = tree(plan('shrub', 3), LEVELS.bush); for (const t of shrubs()) if (near(t.e, t.n, 3)) { S.cast(bush, t); S.under(t.e, t.n, 1.8 * t.s, .5); }
  { const b = 215 * Math.PI / 180; S.cast(wheel(0), { e: WHEEL[0], n: WHEEL[1], yaw: -b }); S.under(WHEEL[0], WHEEL[1], 7, .4); } S.soft(1);
  // (in a wood's shade the coins of sun between the leaves, as dive3 has them)
  const c3 = noise3(515), m = 2 * HALF / k; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const o = y * k + x, t = S.T[o]; if (t > .75) continue; const e = (x + .5) * m - HALF, n = HALF - (y + .5) * m; if (outside(e, n) > 6) continue; S.T[o] = t + (.86 - t) * T(.20, .40, .62 * c3(e / .62, n / .40, 3.3) + .38 * c3(e / 1.5, n / 1.1, 8.1) + .30 * c3(e / 5.2, n / 4.1, 1.7)); }
  // the house: its roof lies in the light like a table's top, seven metres up, and its shade a good way off to the east; under it the low sun comes through from side to side, past the one wall
  for (const [[x0, x1, z0, z1], H] of [[HOUSE, ROOF], [WALL, [0, ROOF[0]]]]) { const C = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(p => toPark(...p)), pos = [], idx = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]; for (const y of H) for (const [e, n] of C) pos.push(e, y, -n);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; idx.push(i, j, 4 + j, i, 4 + j, 4 + i); } S.cast(mesh(pos, idx), { e: 0, n: 0, s: 1 }); }
  S.soft(1); return S;
}
// the same light on another square of the park, about c
export const WEST = { e: -640, n: 380, w: 800 };
function sunOver([ce, cn], half, k, long = 1) {   // (long: how much of a shadow's length)
  const S = new Shade(half, k), P = {}; for (const q in KINDS) P[q] = tree(plan(...KINDS[q]), LEVELS.t2 || LEVELS.t1); S.sx *= long; S.sz *= long;
  for (const t of trees()) { const e = t.e - ce, n = t.n - cn, h = 24 * t.s; if (e + 2.6 * h < -half || e > half + 9 || Math.abs(n) > half + 9 || !AS[t.kind]) continue; const [as, w, up] = AS[t.kind]; S.cast(P[as], { ...t, e, n, s: t.s * w, tall: (1 + t.tall) * (1 + up) - 1 }); S.under(e, n, .40 * t.wide, .56); }
  S.cast(houses().mesh, { e: -ce, n: -cn, s: 1 }); S.soft(1); return S;
}
// the whole park as it is, from an aeroplane (air-fetch.mjs; basemap.at, CC BY 4.0), over the giver's painted one: woods with no way through, the fair's roofs and streets, each path where it runs. Not
// on the lawn of ours, which is nowhere (alpha: how much of the picture there is). Light and dark over eighty metres are a third the painted park's, the colours almost all its own
const REAL = { w: 1024, h: 854, e: -632, n: 688, wide: 1640, high: 1366.667 };
async function fromAir(name, { w, h, e: e0, n: n0, wide, high }, painted, fine) {
  const { sources, blur } = await import('../../../dive3/src/models/earth-bake.mjs'), { real } = await import('./air-fetch.mjs'), p = sources(path.resolve(process.argv[process.argv.indexOf('--src') + 1])).p(name), A = [0, 1, 2].map(() => new Float32Array(w * h)), G = [0, 1, 2].map(() => new Float32Array(w * h)), v = [0, 0, 0], R = Math.round(43 * w / wide), K = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, e = e0 + wide * (x + .5) / w, n = n0 - high * (y + .5) / h, g = real(e, n); p.at(g[0], g[1], fine / 111195, v); const q = painted((x + .5) / w, (y + .5) / h, e, n); for (let c = 0; c < 3; c++) { A[c][k] = v[c]; G[c][k] = q[c]; } K[k] = T(1, 13, outside(e, n) + 5 * f(e, n, 14)); } const on = blur(G[0].map((v, k) => +(v + G[1][k] > .004)), R, w, h), b = G.map(c => blur(c, R, w, h).map((v, k) => v / Math.max(on[k], .02))), Y = A[0].map((_, k) => .3 * A[0][k] + .6 * A[1][k] + .1 * A[2][k]), m = blur(Y, R, w, h); let s = [0, 0, 0, 0, 0, 0]; for (let k = 0; k < w * h; k++) for (let c = 0; c < 3; c++) { s[c] += A[c][k] / (w * h); s[c + 3] += G[c][k] / (w * h); } console.log('  from the air, mean', s.map(v => v.toFixed(4)).join(' '));
  const C = [0, 1, 2].map(c => A[c].map((v, k) => { const t = clamp(Y[k] / (m[k] + 1e-4), .25, 3.2), own = A[c][k] / (Y[k] + .002) / (s[c] / (.3 * s[0] + .6 * s[1] + .1 * s[2])), lit = .3 * b[0][k] + .6 * b[1][k] + .1 * b[2][k], tone = Math.pow(lit + 1e-4, .3) * Math.pow(.95 * m[k] + 1e-4, .7) * Math.pow(t, .9); return Math.min(.5, tone * (.15 * b[c][k] / (lit + 1e-4) + .85 * own * [.98, 1.03, .80][c])); }));
  return { C, K };
}
export default {
  file: 'meadow', unit: 1, uses: [], sun: D3_SUN,
  models: {
    'park.hall': { closed: false, build(F) {
      const S = sun(1700), P = F.image(N, N, (u, v) => {
        const e = E0 + WIDTH * u, n = N1 - WIDTH * v, t = .041, g = [0, 0, 0]; let q = 0, a = 0;
        { const p = paint(e, n); for (let j = 0; j < 3; j++) g[j] = p[j]; } for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = S.at(e + i * t, n + j * t); q += w[0] / 4; a += w[1] / 4; }
        // the sky the house takes from the ground beside it
        const d = Math.max(0, box(...toHall(e, n), PAVED)), here = T(-.5, .7, wildAt(e, n)), o = (1 - .26 * Math.exp(-d / 1.6)) * (1 - .34 * Math.max(0, T(-.5, .7, wildAt(e - .6, n)) - here)) * (1 + .14 * Math.max(0, here - T(-.5, .7, wildAt(e - .8, n)))), h = high(e, n) - high(e - .7, n), up = d > 1 && g[1] > .75 * g[0] ? clamp(1.5 * (bumps(e + .05, n) - bumps(e - .11, n)), -.42, .34) : 0, l = a * o * (1 + .30 * Math.max(0, h) + .45 * Math.min(0, h)) * (1 + up), green = d > 1 && g[1] > 1.2 * g[0];
        return (green ? coded(g, cloverAt(e, n)) : g).map(v => v * l).concat(q);
      });
      P.repeat = false; return { maps: { 'park.hall': { col: P, q: .62 } } };
    } },
    'park.real': { closed: false, async build(F) { const above = fromAbove(() => [1, 1]), { C, K } = await fromAir('air-park', REAL, (u, v) => above.at(u, v), 1.3), { w, h } = REAL, P = F.image(w, h, (u, v, x, y) => { const k = y * w + x; return [C[0][k], C[1][k], C[2][k], K[k]]; }); P.repeat = false; return { maps: { 'park.real': { col: P, q: .74 } } }; } },
    // the park west and south of the meadow, 800 m of it: somebody in a headset hangs over it, 300 m up, and looks straight down on it. The giver has two metres a texel there and crowns painted on the ground;
    // here is the ground alone, its ways and squares as the giver has them, and between them grass where it has litter, with every tree's own shadow, soft and not half as long as the sun would have it (laid
    // over one another at full length they were a smear, and so was the picture from the air, whose roofs lay flat among trees that stood)
    'park.west': { closed: false, build(F) {
      const c = [WEST.e + WEST.w / 2, WEST.n - WEST.w / 2], S = sunOver(c, WEST.w / 2 + 6, 2700, .45), M = 1536, turf = (e, n) => { const g = ground(e, n, .6), y = .3 * g[0] + .6 * g[1] + .1 * g[2], k = Math.max(T(.13, .085, y), T(.16, .11, y) * T(.8, 1.1, g[0] / g[1])), a = f(e, n, 46, 2, 51), b = f(e, n, 8, 2, 52), r = f(e, n, 1.5, 2, 53);
        return k > 0 ? mix3(g, mul(mix3([.078, .150, .034], [.118, .174, .046], clamp(.45 + .8 * a + .35 * b)), 1 + .10 * b + .16 * r), .86 * k) : mul(g, 1 + .08 * r); };
      const P = F.image(M, M, (u, v) => { const e = WEST.e + WEST.w * u, n = WEST.n - WEST.w * v, t = .13, g = [0, 0, 0]; let q = 0, a = 0; for (const [i, j] of [[-1, -1], [1, 1]]) { const p = turf(e + i * t, n + j * t); for (let k = 0; k < 3; k++) g[k] += p[k] / 2; } for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const w = S.at(e - c[0] + i * t, n - c[1] + j * t); q += w[0] / 4; a += w[1] / 4; }
        return g.map(v => v * mix(1, a, .8)).concat(mix(1, q, .82)); });
      P.repeat = false; return { maps: { 'park.west': { col: P, q: .7 } } };
    } },
  },
};
