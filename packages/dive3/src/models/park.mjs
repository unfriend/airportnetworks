// data/park.bin: the park (S3; docs/history/all-the-way-in-3/02-world.md, 3 to 5.4), in metres about the spot, y up, x east, z south; the wheel
// about its own foot. What it is made of: park-leaf (the picture of leaves), park-tree (crowns), park-place (where all stands, and when a tree
// changes level), park-ground (lawn, shadows), park-wheel, park-folk (people), park-grass (tufts, clover, flowers). Notes: src/notes/S3.md.
import fs from 'node:fs';
import { D3_SUN, rng, smooth } from '../../../../tools/forms/math.mjs';
import { merge } from '../../../../tools/forms/join.mjs';
import { crowd } from '../../../../tools/forms/scatter.mjs';
import { leafPicture } from './park-leaf.mjs';
import { plan, tree, LEVELS, KIND } from './park-tree.mjs';
import { trees, shrubs, windows, packed, outside, SOLO, WHEEL, AIR } from './park-place.mjs';
import { ground, Shade, turf, canopy, rings, steps } from './park-ground.mjs';
import { wheel } from './park-wheel.mjs';
import { people } from './park-folk.mjs';
import { tuft, card, daisy, growth } from './park-grass.mjs';
import { UV } from './park-leaf.mjs';

// (the shaders' own text stands in the sets that draw these; a model alone is shown with the same)
const SETS = ['park', 'picnic'].map(f => fs.readFileSync(new URL(`../sets/${f}.js`, import.meta.url), 'utf8')).join('\n'), text = k => { const m = new RegExp(`const ${k} = \`([\\s\\S]*?)\`;`).exec(SETS); return m ? m[1] : ''; };
const leafy = { family: 'leaf', side: 'both', move: text('PARK_LEAF_MOVE'), body: text('PARK_LEAF') }, iron = { family: 'dry', gloss: true, move: text('PARK_WHEEL_MOVE'), body: text('PARK_WHEEL') };
const KINDS = { a: ['chestnut', 21], b: ['lime', 8], c: ['poplar', 4] }, FROM = [185, 80, 8], BORN = 3.12, hand = m => Object.assign(m, { patched: true }), wide = m => Object.assign(hand(m), { f32: true });
const leaves = d => ({ mat: leafy, closed: false, outline: [0], ...d });
// one crowd a level a kind: a tree is in the crowd of the level it has, from Z in to Z out
function wood() {
  const L = {}, r = rng(99), add = (k, t, w, y = 0) => { const g = 0.62 + 0.30 * t.tone, h = r(); (L[k] = L[k] || []).push({ p: [t.e, y, -t.n], s: t.s, q: packed(t), tint: [g * (0.92 + 0.08 * h), g, g * (0.86 + 0.14 * h), 1], win: [w[0], w[1]] }); };
  const gone = t => Math.max(-0.66, Math.log10(2 * Math.hypot(t.e, t.n) / AIR), (t.deep || 0) > 200 ? 1.66 : (t.deep || 0) > 110 ? 1.38 : (t.deep || 0) > 48 ? 1.24 : -9);
  for (const t of trees()) { t.shade = 0.35 * smooth(8, 50, t.deep || 0) * r(); const high = k => KIND[KINDS[k][0]].high * t.s, from = k => ((t.deep || 0) > 16 ? [230, 125, 8] : k === 'c' ? [240, 80, 8] : FROM), of = k => windows(t, from(k), high(k), high(k) / 2, BORN, gone(t));
    if (t.kind === 'b' && of('b').some(w => w[2] === 0)) t.kind = 'a';   // (no lime comes so near that it needs its finest level: it is a chestnut)
    for (const w of of(t.kind)) add(w[2] === 2 ? 'far' : t.kind + w[2], t, w); }
  const s = { e: SOLO[0], n: SOLO[1], s: 1, yaw: 0, tall: 0, shade: 0, tone: 1 }; for (const w of windows(s, [170, 80, 8], 18, 9, BORN, -0.66)) add(w[2] ? 'a' + (w[2] - 1) : 'solo0', s, w);   // (further off it is one of the chestnuts: the same plan)
  // (a shrub is a far tree's crown, small, and sunk to the ground)
  for (const t of shrubs()) add('far', { ...t, s: 0.145 * t.s }, [2.1, gone(t)], -0.75 * t.s);
  const of = { a0: 'park.tree.a', a1: 'park.tree.a', b1: 'park.tree.b', c0: 'park.tree.c', c1: 'park.tree.c', far: 'park.far', solo0: 'park.solitary' };
  return Object.fromEntries(Object.entries(L).map(([k, l]) => ['park.wood.' + k, crowd(l, { of: of[k] })]));
}
const plans = () => Object.fromEntries(Object.entries(KINDS).map(([k, [kind, seed]]) => [k, plan(kind, seed)]));
// the light on a square of the lawn: all that stands near enough throws its shadow
function sunOn(half, k, fine) {
  const S = new Shade(half, k), P = plans(), T = {}; for (const c in P) T[c] = [tree(P[c], LEVELS.t1), tree(P[c], LEVELS.t2)]; const near = (e, n, h) => e + 1.7 * h > -half && e < half + 9 && Math.abs(n) < half + 9;
  for (const t of trees()) { const H = 24 * t.s; if (!near(t.e, t.n, H)) continue; const far = Math.hypot(t.e, t.n) > 260; S.cast(T[t.kind][far ? 1 : 0], { ...t }); S.under(t.e, t.n, 5.2 * t.s, 0.42); }
  const solo = plan('chestnut', 21); S.cast(tree(solo, LEVELS.hero), { e: SOLO[0], n: SOLO[1], s: 1 }, { thru: 0.30 }); S.under(SOLO[0], SOLO[1], 6.4, 0.5);
  const bush = tree(plan('shrub', 3), LEVELS.bush); for (const t of shrubs()) if (near(t.e, t.n, 3)) { S.cast(bush, t); S.under(t.e, t.n, 1.8 * t.s, 0.5); }
  if (near(WHEEL[0], WHEEL[1], 65)) { const b = 215 * Math.PI / 180; S.cast(wheel(0), { e: WHEEL[0], n: WHEEL[1], yaw: -b }); S.under(WHEEL[0], WHEEL[1], 7, 0.4); }
  return S.soft(fine);
}
let SUN = null; const suns = () => SUN || (SUN = [sunOn(256, 2048, 1), sunOn(32, 1024, 2)]), shadeAt = (e, n) => (Math.max(Math.abs(e), Math.abs(n)) < 31 ? suns()[1] : suns()[0]).at(e, n);

// the people stand in the trees' shade; then theirs is thrown on the lawn, long and thin, with the trees' (what grows there and the pictures see both)
let FOLK = null, ALL = null; const folk = () => FOLK || (FOLK = people(shadeAt));
const all = () => ALL || (ALL = suns().map((S, i) => { const o = new Shade(S.half, S.k); o.cast(folk().near, { e: 0, n: 0 }); o.cast(folk().far, { e: 0, n: 0 }); o.soft(i ? 1 : 0); for (let j = 0; j < o.T.length; j++) o.T[j] *= S.T[j]; o.A = S.A; return o; })), lawnAt = (e, n) => (Math.max(Math.abs(e), Math.abs(n)) < 31 ? all()[1] : all()[0]).at(e, n);

export default {
  file: 'park', unit: 1, uses: ['../sets/park.js'], sun: D3_SUN,
  models: {
    'park.leaf': { build(F) { const P = leafPicture(); return { maps: { 'park.leaf': F.image(P.w, P.h, (u, v, x, y) => { const o = y * P.w + x; return [P.C[3 * o], P.C[3 * o + 1], P.C[3 * o + 2], P.A[o]]; }) } }; } },
    'park.solitary': leaves({ close: { px: 900, seat: 3, Z: 0.6 }, levels: [{ tris: 9000, px: 170 }], seen: ['great lobes with air between them', 'the trunk with its flared foot, forks, limbs in the shade', 'leaves hanging in hands along the whole outline'],
      build() { const T = plan('chestnut', 21); return { mesh: [tree(T, LEVELS.hero)], morph: false }; } }),
    ...Object.fromEntries(Object.entries(KINDS).map(([k, [kind, seed]]) => ['park.tree.' + k, leaves({ close: { px: 200, seat: 3, Z: 1.2 }, levels: [{ tris: 1200, px: 185 }, { tris: 140, px: 80 }], seen: ['a crown of its own kind, told apart in black at 60 px'], build() { const T = plan(kind, seed); return { mesh: [tree(T, LEVELS.t1), tree(T, LEVELS.t2)], morph: false }; } })])),
    'park.far': leaves({ close: { px: 80, seat: 3, Z: 2 }, levels: [{ tris: 36, px: 8 }], build() { return { mesh: [tree(plan('lime', 8), LEVELS.t3)], morph: false }; } }),
    'park.wood': { build() { return { crowds: wood() }; } },
    'park.wheel': { mat: iron, close: { px: 600, seat: 3, Z: 0.6 }, closed: false, levels: [{ tris: 8000, px: 250 }, { tris: 2900, px: 60 }, { tris: 560, px: 8 }], seen: ['thirty straight sides', 'fifteen level cabins outside the rim, with gaps', 'two planes with depth', 'sky through the cables', 'leaning lattice legs'], build() { return { mesh: [0, 1, 2].map(wheel), morph: false }; } },
    'park.folk': { mat: { family: 'dry' }, close: { px: 300, seat: 3, Z: 0 }, closed: false, build() { const p = folk(); return { meshes: { 'park.people': [hand(merge([p.near, p.far]))] } }; } },
    'park.tuft': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 30, px: 8 }], build: () => ({ mesh: [tuft(5)], morph: false }) }),
    'park.grass': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 10, px: 8 }], build: () => ({ mesh: [card(UV.grass, 0.12, 0.13, 0.5, 3)], morph: false }) }),
    'park.daisy': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 30, px: 8 }], build: () => ({ mesh: [daisy()], morph: false }) }),
    'park.growth': { build() { const L = growth(lawnAt); return { crowds: Object.fromEntries(Object.entries(L).map(([k, l]) => ['park.grow.' + k, crowd(l, { of: 'park.' + k })])) }; } },
    'park.ground': { closed: false, f32: true, build(F) {
      const [S1, S2] = all(), mean = (S, half, e, n, t) => { let a = 0, b = 0; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = S.at(e + x * t / 4, n + y * t / 4); a += q[0]; b += q[1]; } return [a / 4, b / 4]; };
      const P1 = F.image(1024, 1024, (u, v) => { const e = 512 * (u - 0.5), n = 512 * (0.5 - v), t = 0.5, c = [0, 0, 0]; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = ground(e + x * t / 4, n + y * t / 4, 0.5); for (let k = 0; k < 3; k++) c[k] += g[k] / 4; } const [s, a] = mean(S1, 256, e, n, t); return [c[0] * a, c[1] * a, c[2] * a, s]; });
      // (at its rim the fine picture is no finer than the coarse one it lies in, so no line shows where they meet)
      const P2 = F.image(512, 512, (u, v) => { const e = 64 * (u - 0.5), n = 64 * (0.5 - v), r = Math.hypot(e, n), k = smooth(29, 21, r), g = ground(e, n, 0.12), h = ground(e, n, 0.5), [s, a] = mean(S2, 32, e, n, 0.125), [s1, a1] = S1.at(e, n), A = a1 + (a - a1) * k; return [0, 1, 2].map(c => (h[c] + (g[c] - h[c]) * k) * A).concat(s1 + (s - s1) * k); });
      const K2 = canopy(), cq = F.image(512, 512, (u, v, x, y) => { const o = 3 * (y * 512 + x); return [K2[o], K2[o + 1], K2[o + 2]]; }), T = turf(512), q = F.image(512, 512, (u, v, x, y) => { const o = 3 * (y * 512 + x); return [T[o], T[o + 1], T[o + 2]]; });
      const inner = [0, ...steps(0.6, 30, 1.24)], outer = steps(30, 206, 1.24), woods = [206, 236, 254, ...steps(290, 1.085 ** 85, 1.2)], side = r => (r < 29.9 ? 48 : 96); P1.repeat = false;
      return { meshes: { 'park.lawn': [wide(rings(inner, inner.map(side)))], 'park.ground': [wide(rings(outer, outer.map(side)))], 'park.woods': [hand(rings(woods, woods.map(side), true))], 'park.middle': [wide(rings([0, 3, 9, 18, 30], [0, 24, 48, 48, 96]))] }, maps: { P1: { col: P1, q: 0.84 }, P2: { col: P2, q: 0.9 }, 'park.turf': { col: q, q: 0.8 }, 'park.canopy': { col: cq, q: 0.72 } } };
    } },
  },
};
