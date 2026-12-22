// data/park.bin: the park (S3; docs/history/all-the-way-in-3/02-world.md, 3 to 5.4), in metres about the spot, y up, x east, z south; the wheel
// about its own foot. What it is made of: park-leaf (the picture of leaves), park-tree (crowns), park-card (whole trees as pictures), park-place (where all stands, and when a tree
// changes level), park-ground (lawn, shadows), park-wheel, park-folk (people), park-grass (tufts, clover, flowers). Notes: src/notes/S3.md.
import fs from 'node:fs';
import { D3_SUN, rng, smooth, lin } from '../../../../tools/forms/math.mjs';
import { merge } from '../../../../tools/forms/join.mjs';
import { crowd } from '../../../../tools/forms/scatter.mjs';
import { leafPicture } from './park-leaf.mjs';
import { plan, tree, LEVELS, KIND } from './park-tree.mjs';
import { cards, flat, CARD, COLUMN, KEYS } from './park-card.mjs';
import { trees, shrubs, windows, packed, outside, SOLO, WHEEL, AIR } from './park-place.mjs';
import { ground, Shade, turf, swards, canopy, rings, steps, sward } from './park-ground.mjs';
import { wheel } from './park-wheel.mjs';
import { people } from './park-folk.mjs';
import { tuft, card, daisy, growth } from './park-grass.mjs';
import { UV } from './park-leaf.mjs';

// (the shaders' own text stands in the sets that draw these; a model alone is shown with the same)
const SETS = ['park', 'picnic'].map(f => fs.readFileSync(new URL(`../sets/${f}.js`, import.meta.url), 'utf8')).join('\n'), text = k => { const m = new RegExp(`const ${k} = \`([\\s\\S]*?)\`;`).exec(SETS); return m ? m[1] : ''; };
const leafy = { family: 'leaf', side: 'both', move: text('PARK_LEAF_MOVE'), body: text('PARK_LEAF') }, iron = { family: 'dry', gloss: true, move: text('PARK_WHEEL_MOVE'), body: text('PARK_WHEEL') };
const KINDS = { a: ['chestnut', 21], b: ['lime', 8], c: ['poplar', 4] }, NEAR = 172, BORN = 3.12, hand = m => Object.assign(m, { patched: true }), wide = m => Object.assign(hand(m), { f32: true });
const leaves = d => ({ mat: leafy, closed: false, outline: [0], ...d });
// one crowd a mesh: the few trees that come near are trees of leaves there and then, all others, and those before and after, pictures of themselves
const HUE = { a: lin('#5d8232'), b: lin('#7a9a3c'), c: lin('#7d9462'), grove: lin('#668a36'), shrub: lin('#6b8a3c') };
function wood() {
  const L = {}, r = rng(99), put = (k, o) => (L[k] = L[k] || []).push(o), hue = t => { const g = 0.74 + 0.40 * t.tone, y = r() - 0.5; return HUE[t.kind].map((v, i) => Math.min(1, v * g * [1 + 0.34 * y, 1, 1 - 0.30 * y][i])); };
  const leaf = (k, t, w) => { const g = 0.70 + 0.30 * t.tone, h = r(); put(k, { p: [t.e, 0, -t.n], s: t.s, q: packed(t), tint: [g * (0.92 + 0.08 * h), g, g * (0.86 + 0.14 * h), 1], win: w }); };
  const card = (t, w) => { const k = t.kind === 'a' && r() < 0.5 && !t.solo ? 'a2' : t.kind, C = COLUMN[k], s = t.s * C.wide * (1 + 0.5 * t.tall * 0); put('cards', { p: [t.e, C.mid * t.s * (1 + t.tall) - (t.kind === 'shrub' ? 0.25 * t.s : 0), -t.n], s, q: [t.tall, KEYS.indexOf(k) / 8, t.shade, t.solo || r() < 0.5 ? 1 : -1], tint: [...hue(t), 1], win: w }); };
  // a tree behind others goes once they hide it: what stands deep in the wood only shows from above
  const gone = t => Math.max(-0.66, Math.log10(2 * Math.hypot(t.e, t.n) / AIR), (t.deep || 0) > 200 ? 1.62 : (t.deep || 0) > 120 ? 1.34 : (t.deep || 0) > 78 ? 1.05 : -9);
  const lay = (t, k, size, h) => { const W = windows(t, [t.kind === 'c' ? 1.35 * NEAR : NEAR, 8], size, h, BORN, gone(t)); W.forEach((w, i) => { const near = w[2] === 0; if (near) leaf(k, t, [w[0] + 0.07, w[1]]); else card(t, [w[0] + (i ? 0.05 : 0), w[1]]); }); };
  for (const t of trees()) { t.shade = 0.30 * smooth(6, 40, t.deep || 0) * r(); if (t.kind === 'grove' || (t.deep || 0) > 14 || t.row) card(t, [BORN, gone(t)]); else lay(t, t.kind + '0', KIND[KINDS[t.kind][0]].high * t.s, KIND[KINDS[t.kind][0]].high * t.s / 2); }
  lay({ e: SOLO[0], n: SOLO[1], s: 1, yaw: 0, tall: 0, shade: 0, tone: 0.6, kind: 'a', solo: true }, 'solo0', 18, 9);
  for (const t of shrubs()) card(t, [2.62, gone(t)]);
  const of = { a0: 'park.tree.a', b0: 'park.tree.b', c0: 'park.tree.c', cards: 'park.card', solo0: 'park.solitary' };
  return Object.fromEntries(Object.entries(L).map(([k, l]) => ['park.wood.' + k, crowd(l, { of: of[k] })]));
}
const plans = () => Object.fromEntries(Object.entries(KINDS).map(([k, [kind, seed]]) => [k, plan(kind, seed)]));
// the light on a square of the lawn: all that stands near enough throws its shadow
function sunOn(half, k, fine) {
  const S = new Shade(half, k), P = plans(), T = {}; for (const c in P) T[c] = tree(P[c], LEVELS.t1); const near = (e, n, h) => e + 1.7 * h > -half && e < half + 9 && Math.abs(n) < half + 9;
  for (const t of trees()) { const H = 24 * t.s; if (t.kind === 'grove' || (t.deep || 0) > 45 || !near(t.e, t.n, H)) continue; S.cast(T[t.kind], { ...t }); S.under(t.e, t.n, 5.2 * t.s, 0.42); }
  const solo = plan('chestnut', 21); S.cast(tree(solo, LEVELS.hero), { e: SOLO[0], n: SOLO[1], s: 1 }, { thru: 0.30 }); S.under(SOLO[0], SOLO[1], 6.4, 0.5); S.under(SOLO[0], SOLO[1], 1.5, 0.55);
  const bush = tree(plan('shrub', 3), LEVELS.bush); for (const t of shrubs()) if (near(t.e, t.n, 3)) { S.cast(bush, t); S.under(t.e, t.n, 1.8 * t.s, 0.5); }
  if (near(WHEEL[0], WHEEL[1], 65)) { const b = 215 * Math.PI / 180; S.cast(wheel(0), { e: WHEEL[0], n: WHEEL[1], yaw: -b }); S.under(WHEEL[0], WHEEL[1], 7, 0.4); }
  return S.soft(fine);
}
let SUN = null; const suns = () => SUN || (SUN = [sunOn(256, 2048, 1), sunOn(32, 1024, 2)]), shadeAt = (e, n) => (Math.max(Math.abs(e), Math.abs(n)) < 31 ? suns()[1] : suns()[0]).at(e, n);

// the people stand in the trees' shade; theirs is a shape of its own (park-folk.mjs), there only when they are
let FOLK = null; const folk = () => FOLK || (FOLK = people(shadeAt));

export default {
  file: 'park', unit: 1, uses: ['../sets/park.js'], sun: D3_SUN,
  models: {
    'park.leaf': { build(F) { const P = leafPicture(); return { maps: { 'park.leaf': F.image(P.w, P.h, (u, v, x, y) => { const o = y * P.w + x; return [P.C[3 * o], P.C[3 * o + 1], P.C[3 * o + 2], P.A[o]]; }) } }; } },
    'park.solitary': leaves({ close: { px: 900, seat: 3, Z: 0.6 }, levels: [{ tris: 10500, px: NEAR }], seen: ['great lobes with air between them', 'the trunk with its flared foot, forks, limbs in the shade', 'leaves hanging in hands along the whole outline'],
      build() { const T = plan('chestnut', 21); return { mesh: [tree(T, LEVELS.hero)], morph: false }; } }),
    ...Object.fromEntries(Object.entries(KINDS).map(([k, [kind, seed]]) => ['park.tree.' + k, leaves({ close: { px: 260, seat: 3, Z: 0.6 }, levels: [{ tris: 2000, px: NEAR }], seen: ['a crown of its own kind, told apart in black at 60 px'], build() { return { mesh: [tree(plan(kind, seed), LEVELS.t1)], morph: false }; } })])),
    'park.trees': { build(F) { const P = cards(); return { maps: { 'park.trees': { col: F.image(CARD.w, CARD.h, (u, v, x, y) => { const o = 4 * (y * CARD.w + x); return [P[o], P[o + 1], P[o + 2], P[o + 3]]; }), q: 0.84 } } }; } },
    'park.flat': leaves({ close: { px: 80, seat: 3, Z: 2 }, build() { return { meshes: { 'park.card': [hand(flat())] } }; } }),
    'park.wood': { build() { return { crowds: wood() }; } },
    'park.wheel': { mat: iron, close: { px: 600, seat: 3, Z: 0.6 }, closed: false, levels: [{ tris: 8400, px: 250 }, { tris: 3300, px: 60 }, { tris: 900, px: 8 }], seen: ['thirty straight sides', 'fifteen level cabins outside the rim, with gaps', 'two planes with depth', 'sky through the cables', 'leaning lattice legs'], build() { return { mesh: [0, 1, 2].map(wheel), morph: false }; } },
    'park.folk': { mat: { family: 'dry' }, close: { px: 300, seat: 3, Z: 0 }, closed: false, build() { const p = folk(); return { meshes: { 'park.people': [hand(merge([p.farShade, p.nearShade, p.near, p.far]))] } }; } },
    'park.tuft': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 36, px: 8 }], build: () => ({ mesh: [tuft(5)], morph: false }) }),
    'park.grass': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 10, px: 8 }], build: () => ({ mesh: [card(UV.grass, 0.062, 0.115, 3)], morph: false }) }),
    'park.daisy': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 30, px: 8 }], build: () => ({ mesh: [daisy()], morph: false }) }),
    'park.growth': { build() { const L = growth(shadeAt); return { crowds: Object.fromEntries(Object.entries(L).map(([k, l]) => ['park.grow.' + k, crowd(l, { of: 'park.' + k })])) }; } },
    'park.ground': { closed: false, f32: true, build(F) {
      const [S1, S2] = suns(), mean = (S, half, e, n, t) => { let a = 0, b = 0; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = S.at(e + x * t / 4, n + y * t / 4); a += q[0]; b += q[1]; } return [a / 4, b / 4]; };
      const P1 = F.image(768, 768, (u, v) => { const e = 512 * (u - 0.5), n = 512 * (0.5 - v), t = 0.5, c = [0, 0, 0]; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = ground(e + x * t / 4, n + y * t / 4, 0.5); for (let k = 0; k < 3; k++) c[k] += g[k] / 4; } const [s, a] = mean(S1, 256, e, n, t); return [c[0] * a, c[1] * a, c[2] * a, s]; });
      // (at its rim the fine picture is no finer than the coarse one it lies in, so no line shows where they meet)
      const P2 = F.image(1024, 1024, (u, v) => { const e = 64 * (u - 0.5), n = 64 * (0.5 - v), r = Math.hypot(e, n), k = smooth(30, 23, r), h = ground(e, n, 0.5), w = sward(e, n), g = [0, 1, 2].map(i => h[i] * w[i] * 2), [s, a] = mean(S2, 32, e, n, 0.0625), [s1, a1] = S1.at(e, n), A = a1 + (a - a1) * k; return g.map(c => c * A).concat(s1 + (s - s1) * k); });
      const K2 = canopy(), cq = F.image(256, 256, (u, v, x, y) => [0, 1, 2].map(c => { const o = 6 * (y * 512 + x) + c; return (K2[o] + K2[o + 3] + K2[o + 1536] + K2[o + 1539]) / 4; })), T = turf(512), W2 = swards(), sq = F.image(512, 512, (u, v, x, y) => { const o = 3 * (y * 512 + x); return [W2[o], W2[o + 1], W2[o + 2]]; }), q = F.image(512, 512, (u, v, x, y) => { const o = 3 * (y * 512 + x); return [T[o], T[o + 1], T[o + 2]]; });
      const inner = [0, ...steps(0.6, 30, 1.24)], outer = steps(30, 206, 1.24), woods = [206, 236, 254, ...steps(290, 640, 1.2), 715, 780, 840, 900, 960, 1.085 ** 85], side = r => (r < 29.9 ? 48 : 96); P1.repeat = false;
      return { meshes: { 'park.lawn': [wide(rings(inner, inner.map(side)))], 'park.ground': [wide(rings(outer, outer.map(side)))], 'park.woods': [hand(rings(woods, woods.map(side), true))], 'park.middle': [wide(rings([0, 3, 9, 18, 30], [0, 24, 48, 48, 96]))] }, maps: { P1: { col: P1, q: 0.84 }, P2: { col: P2, q: 0.8 }, 'park.turf': { col: q, q: 0.72 }, 'park.sward': { col: sq, q: 0.78 }, 'park.canopy': { col: cq, q: 0.6 } } };
    } },
  },
};
