// data/park.bin: the park (S3; docs/history/all-the-way-in-3/02-world.md, 3 to 5.4), in metres about the spot, y up, x east, z south; the wheel
// about its own foot. What it is made of: park-leaf (the picture of leaves), park-tree (crowns), park-card (whole trees as pictures), park-place (where all stands, and when a tree
// changes level), park-ground (lawn, shadows), park-wheel, park-folk (people), park-grass (sheaves of blades, high grass, daisies), park-fair (houses, rides), park-map and park-plan (the real plan), park-beyond (the city's wood). Notes: src/notes/S3.md.
import fs from 'node:fs';
import { rng, smooth, lin, clamp, mix, noise3, fbm } from '../../../../tools/forms/math.mjs';
import { D3_SUN } from './park-sun.mjs';
import { merge } from '../../../../tools/forms/join.mjs';
import { crowd } from '../../../../tools/forms/scatter.mjs';
import { leafPicture } from './park-leaf.mjs';
import { plan, tree, LEVELS, KIND } from './park-tree.mjs';
import { cards, flat, CARD, COLUMN, KEYS } from './park-card.mjs';
import { outside, trees, shrubs, windows, packed, tintOf, SOLO, WHEEL, AIR, WIDE, HIGH } from './park-place.mjs';
import { ground, cloverAt, high, Shade, rings, steps, P0, fromAbove } from './park-ground.mjs';
import { turf, TURF, cloverTile } from './park-turf.mjs';
import { relief, coded } from './park-meadow.mjs';
import { wheel } from './park-wheel.mjs';
import { people, fromFar } from './park-folk.mjs';
import { houses, rides } from './park-fair.mjs';
import { sheaf, tall, daisy, growth, bed } from './park-grass.mjs';

// (the shaders' own text stands in the sets that draw these; a model alone is shown with the same)
const SETS = ['park', 'picnic'].map(f => fs.readFileSync(new URL(`../sets/${f}.js`, import.meta.url), 'utf8')).join('\n'), text = k => { const m = new RegExp(`const ${k} = \`([\\s\\S]*?)\`;`).exec(SETS); return m ? m[1] : ''; };
const leafy = { family: 'leaf', side: 'both', move: text('PARK_LEAF_MOVE'), body: text('PARK_LEAF') }, iron = { family: 'dry', gloss: true, move: text('PARK_WHEEL_MOVE'), body: text('PARK_WHEEL') };
const KINDS = { a: ['chestnut', 21], b: ['lime', 8], c: ['poplar', 4], d: ['pine', 6] }, NEAR = 300, H2 = 44, R2 = 42, hand = m => Object.assign(m, { patched: true }), wide = m => Object.assign(hand(m), { f32: true });
const leaves = d => ({ mat: leafy, closed: false, outline: [0], ...d });
// which picture and which tree of leaves a kind is, and how it is stretched into it: a cypress-like oak is a poplar drawn tall and thin, a yew or a spruce a pine
const AS = { a: ['a', 1, 0], b: ['b', 1, 0], c: ['c', 1, 0], d: ['d', 1, 0], e: ['d', WIDE.e / WIDE.d, 0.5], f: ['c', WIDE.f / WIDE.c, 0.9], shrub: ['shrub', 1, 0] };
// one crowd a mesh, so few kinds come near: the great chestnut, limes and pines (the one other chestnut and the one poplar that would are limes: two draws less). Those are trees of leaves there and then, all others, and those before and after, pictures of themselves
function wood() {
  const L = {}, r = rng(99), fine = (v, k) => Math.round(v * k) / k, put = (k, o) => { o.p = o.p.map(v => fine(v, 16)); o.s = fine(o.s, 64); o.win = o.win.map(v => fine(v, 128)); (L[k] = L[k] || []).push(o); };   // (in round steps: half the bytes)
  const leaf = (k, t, w) => { const g = 0.70 + 0.30 * t.tone, h = r(); put(k, { p: [t.e, 0, -t.n], s: t.s, q: packed(t), tint: t.red ? [0.48 * g, 0.25 * g, 0.34 * g, 1] : [0.76 * g * (0.92 + 0.08 * h), 0.72 * g, 0.86 * g * (0.86 + 0.14 * h), 1], win: w }); };
  const card = (t, w) => { const [as, f, up] = AS[t.kind], k = as === 'a' && r() < 0.5 && !t.solo ? 'a2' : as, C = COLUMN[k], s = t.s * f, tall = Math.min(0.98, (1 + t.tall) * (1 + up) - 1); put('cards', { p: [t.e, C.mid * s * (1 + tall) - (t.kind === 'shrub' ? 0.25 * t.s : 0), -t.n].map(v => Math.round(16 * v) / 16), s: Math.round(64 * s * C.wide) / 64, q: [tall, KEYS.indexOf(k) / 8, t.shade, t.solo || r() < 0.5 ? 1 : -1], tint: [...tintOf(t), 1], win: w }); };
  // a tree behind others goes once they hide it: what stands deep in the wood only shows from above. It is born as its crown is about nine pixels of a page wide: till then
  // its picture on the ground is all of it (park-ground.mjs, fromAbove)
  // (from Z .15 on the air keeps its distance in metres, look.js HERE: what stands in it then stays until the belly's skin is the horizon, park.js PARK_OUT)
  const gone = t => Math.max((z => (z < 0.15 ? -1.62 : z))(Math.log10(2 * Math.hypot(t.e, t.n) / AIR)), (t.deep || 0) > 200 ? 1.55 : (t.deep || 0) > 120 ? 1.4 : (t.deep || 0) > 78 ? 1.25 : -9), born = t => Math.min(3.32, Math.max(2.55, Math.log10(164 * t.wide))) - 0.05 * r();
  const lay = (t, k, size, h) => { const W = windows(t, [t.kind === 'c' ? 1.35 * NEAR : NEAR, 8], size, h, born(t), gone(t)); if ((k === 'a0' || k === 'c0') && W.some(w => w[2] === 0)) { lay({ ...t, kind: 'b', s: size / HIGH.b }, 'b0', size, h); return; } W.forEach((w, i) => { const near = w[2] === 0; if (near) leaf(k, t, [w[0] + 0.05, w[1]]); else card(t, [w[0] + (i ? 0.05 : 0), w[1]]); }); };
  for (const t of trees()) { t.shade = 0.30 * smooth(6, 40, t.deep || 0) * r(); if (t.over) { card(t, [born(t), (t.rim ? 2.15 : 1.7) + 0.1 * r()]); continue; } if (!KINDS[t.kind] || t.s < 0.5 || (t.deep || 0) > 14 || Math.hypot(t.e, t.n) > 210) card(t, [born(t), gone(t)]); else lay(t, t.kind + '0', HIGH[t.kind] * t.s, HIGH[t.kind] * t.s / 2); }
  lay({ e: SOLO[0], n: SOLO[1], s: 1, yaw: 0, tall: 0, shade: 0, tone: 0.6, kind: 'a', wide: 15.6, solo: true }, 'solo0', 18, 9);
  for (const t of shrubs()) { t.wide = WIDE.shrub * t.s; card(t, [2.62 - 0.1 * r(), gone(t)]); }
  const of = { b0: 'park.tree.b', d0: 'park.tree.d', cards: 'park.card', solo0: 'park.solitary' };
  return Object.fromEntries(Object.entries(L).map(([k, l]) => ['park.wood.' + k, crowd(l, { of: of[k] })]));
}
const plans = () => Object.fromEntries(Object.entries(KINDS).map(([k, [kind, seed]]) => [k, plan(kind, seed)]));
// the light on a square of the lawn: all that stands near enough throws its shadow
function sunOn(half, k, fine) {
  const S = new Shade(half, k), P = plans(), T = {}; for (const c in P) T[c] = tree(P[c], LEVELS.t1); const near = (e, n, h) => e + 1.7 * h > -half && e < half + 9 && Math.abs(n) < half + 9;
  for (const t of trees()) { const H = 24 * t.s; if (t.over || (t.deep || 0) > 60 || !near(t.e, t.n, H)) continue; const [as, f, up] = AS[t.kind]; S.cast(T[as], { ...t, s: t.s * f, tall: (1 + t.tall) * (1 + up) - 1 }); S.under(t.e, t.n, 0.34 * t.wide, 0.42); }
  const solo = plan('chestnut', 21); S.cast(tree(solo, LEVELS.hero), { e: SOLO[0], n: SOLO[1], s: 1 }, { thru: 0.30 }); S.under(SOLO[0], SOLO[1], 6.4, 0.5); S.under(SOLO[0], SOLO[1], 1.5, 0.55);
  const bush = tree(plan('shrub', 3), LEVELS.bush); for (const t of shrubs()) if (near(t.e, t.n, 3)) { S.cast(bush, t); S.under(t.e, t.n, 1.8 * t.s, 0.5); }
  if (half > 100) S.cast(houses().mesh, { e: 0, n: 0, s: 1 });
  if (near(WHEEL[0], WHEEL[1], 65)) { const b = 215 * Math.PI / 180; S.cast(wheel(0), { e: WHEEL[0], n: WHEEL[1], yaw: -b }); S.under(WHEEL[0], WHEEL[1], 7, 0.4); }
  S.soft(fine);
  // (a wood's shade is never whole: the sun comes through between the leaves in round coins, each as wide as the way down to it says, in clusters, more of them near the rim)
  const n3 = noise3(515), m = 2 * half / k; for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) { const o = y * k + x, t = S.T[o]; if (t > 0.75) continue; const e = (x + 0.5) * m - half, n = half - (y + 0.5) * m; if (outside(e, n) > 6) continue; const w = half > 100 ? 1.7 : 1, c = 0.62 * n3(e / (0.62 * w), n / (0.40 * w), 3.3) + 0.38 * n3(e / (1.5 * w), n / (1.1 * w), 8.1) + 0.30 * n3(e / 5.2, n / 4.1, 1.7); S.T[o] = t + (0.86 - t) * smooth(0.20, 0.40, c); }
  return S;
}
let SUN = null; const suns = () => SUN || (SUN = [sunOn(256, 2048, 2), null]), fine = () => suns()[1] || (SUN[1] = sunOn(H2, 1408, 2)), shadeAt = (e, n) => (Math.max(Math.abs(e), Math.abs(n)) < H2 - 1 ? fine() : suns()[0]).at(e, n);

// the people stand in the trees' shade; theirs is a shape of its own (park-folk.mjs), there only when they are
const coarse = m => { m.nrm.forEach((v, i) => { m.nrm[i] = Math.round(16 * v) / 16; }); m.ao.forEach((v, i) => { m.ao[i] = Math.round(32 * v) / 32; }); m.sun.forEach((v, i) => { m.sun[i] = Math.round(32 * v) / 32; }); return m; };   // (small things in round steps: fewer bytes)
const mean = (S, e, n, t) => { let a = 0, b = 0; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = S.at(e + x * t / 4, n + y * t / 4); a += q[0]; b += q[1]; } return [a / 4, b / 4]; };   // (a picture's own light: four looks a texel)
let FOLK = null; const folk = () => FOLK || (FOLK = [people(shadeAt), people(shadeAt, true)]);

export default {
  file: 'park', unit: 1, uses: ['../sets/park.js'], sun: D3_SUN,
  models: {
    'park.leaf': { build(F) { const P = leafPicture(); return { maps: { 'park.leaf': F.image(P.w, P.h, (u, v, x, y) => { const o = y * P.w + x; return [P.C[3 * o], P.C[3 * o + 1], P.C[3 * o + 2], P.A[o]]; }) } }; } },
    'park.solitary': leaves({ close: { px: 900, seat: 3, Z: 0.6 }, levels: [{ tris: 10500, px: NEAR }], seen: ['great lobes with air between them', 'the trunk with its flared foot, forks, limbs in the shade', 'leaves hanging in hands along the whole outline'],
      build() { const m = tree(plan('chestnut', 21), LEVELS.hero), r = (a, k) => a.forEach((v, i) => { a[i] = Math.round(v * k) / k; }); r(m.pos, 128); r(m.nrm, 24); r(m.col, 64); r(m.ao, 32); r(m.sun, 32); return { mesh: [m], morph: false }; } }),
    ...Object.fromEntries(['b', 'd'].map(k => [k, KINDS[k]]).map(([k, [kind, seed]]) => ['park.tree.' + k, leaves({ close: { px: 260, seat: 3, Z: 0.6 }, levels: [{ tris: 3000, px: NEAR }], seen: ['a crown of its own kind, told apart in black at 60 px'], build() { return { mesh: [tree(plan(kind, seed), LEVELS.t1)], morph: false }; } })])),
    'park.trees': { build(F) { const P = cards(); return { maps: { 'park.trees': { col: F.image(CARD.w, CARD.h, (u, v, x, y) => { const o = 4 * (y * CARD.w + x); return [P[o], P[o + 1], P[o + 2], P[o + 3]]; }), q: 0.78 } } }; } },
    // the sky as a dome, stereographic, from overhead to a little under the level (sets/look.js, FBACK): long banks of cloud on a flat ceiling that lie east and west, torn at
    // their edges, lit from the west; not the same all round: banks in the north, thin torn veils in the south behind you (s), small heaps in the east (o); under 14 degrees the rim of the park as it stands round whoever sits at the blanket. Alpha: how thick the cloud; grey: its light, or the rim
    'park.sky': { build(F) {
      const N = 512, n3 = noise3(909), W = 512, H = 256, at = (u, v, fx, fy, o, s) => { let a = 0, q = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const w = (i ? u : 1 - u) * (j ? v : 1 - v); a += w * fbm(n3, (u - i) * fx + s, (v - j) * fy, s, o); q += w * w; } return a / Math.sqrt(q); };
      const D = new Float32Array(W * H), S = [], tile = f => { const a = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[y * W + x] = f(x, y); return (u, v) => { u = (u - Math.floor(u)) * W - 0.5; v = (v - Math.floor(v)) * H - 0.5; const x = Math.floor(u), y = Math.floor(v), p = u - x, q = v - y, g = (i, j) => a[((y + j + H) % H) * W + (x + i + W) % W]; return (g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q; }; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, w = 0.09 * at(u, v, 4, 5, 2, 3), d = at((u + w + 1) % 1, (v + 0.7 * w + 1) % 1, 3.2, 9.5, 5, 7) + 0.55 * at(u, v, 1.6, 2.4, 2, 13); D[y * W + x] = d; S.push(d); }
      S.sort((a, b) => a - b); const mid = S[Math.floor(0.70 * S.length)], top = S[Math.floor(0.985 * S.length)], g = (x, y) => clamp(0.5 + 0.5 * (D[((y + H) % H) * W + (x + W) % W] - mid) / (top - mid));
      const bank = tile(g), small = tile((x, y) => clamp(0.5 + 0.9 * at(x / W, y / H, 9, 11, 4, 21))), light = tile((x, y) => { let l = 0; for (let k = 1; k < 7; k++) l += g(x - 2 * k, y) - g(x, y); return clamp(0.62 - 0.55 * l / 6 - 0.35 * (g(x, y) - 0.5)); });
      // the rim, once round by 16 degrees, the eye 1.2 m up: every crown a lumpy round on its stem; far ones paler
      const w = 4096, h = 192, R = new Float32Array(w * h), eye = [0, -1], dot = (e, n, up, r, q) => { const x = e - eye[0], y = n - eye[1], d = Math.hypot(x, y), A = Math.atan2(x, y) / (2 * Math.PI) * w, V = p => (14.5 - Math.atan2(p, d) * 180 / Math.PI) * h / 16, a = r / d / (2 * Math.PI) * w, c = V(up - 1.2), b = c - V(up - 1.2 + r); for (let j = Math.max(0, Math.floor(c - b)); j <= Math.min(h - 1, c + b); j++) { const k = 1 - ((j - c) / b) ** 2; if (k <= 0) continue; const s = Math.max(1, a * Math.sqrt(k)); for (let i = Math.floor(A - s); i <= A + s; i++) { const o = j * w + (((i % w) + w) % w); R[o] = Math.max(R[o], q); } } }, q = d => 1 - 0.55 * smooth(130, 520, d), r = rng(77);
      for (const t of trees()) { const d = Math.hypot(t.e, t.n); if (t.over || d < 90 || (t.deep || 0) > 150) continue; const up = HIGH[t.kind] * t.s * (1 + t.tall), l = t.wide / 2; for (let k = 0; k < 9; k++) { const a = r() * 6.283, m = 0.62 * l * Math.sqrt(r()); dot(t.e + m * Math.cos(a), t.n + m * Math.sin(a), up * (0.42 + 0.44 * r()), 0.45 * l, q(d)); } for (let y = 0; y < 0.45 * up; y += 0.4) dot(t.e, t.n, y, 0.35, q(d)); }
      for (const t of shrubs()) if (Math.hypot(t.e, t.n) > 80) dot(t.e, t.n, 1.0 * t.s, 1.9 * t.s, 1);
      const rim = (A, e) => { const x = Math.floor(((A / (2 * Math.PI)) % 1 + 1) % 1 * w), y = Math.floor((14.5 - e) * h / 16); return y < 0 || e < 0 ? 0 : R[Math.min(h - 1, y) * w + x]; };
      const look = (u, v) => { const x = (u - 0.5) / 0.47, z = (v - 0.5) / 0.47, r = Math.hypot(x, z), e = Math.PI / 2 - 2 * Math.atan(r), y = Math.sin(e), h = 0.105 / (Math.max(y, 0) + 0.13) * Math.cos(e) / (r || 1), p = x * h, q = z * h, f = smooth(0.12, 0.60, r), s = f * smooth(-0.1, 0.75, z / (r || 1)), o = f * smooth(0.2, 0.9, x / (r || 1)), a = 2.1 * bank(p, q) - 0.95 + 0.7 * (small(3.1 * p + 0.37, 4.3 * q + 0.37) - 0.5), b = 1.5 * bank(p + 0.17, q + 0.55) - 0.83 + 1.25 * (small(2.6 * p + 0.7, 2.9 * q + 0.2) - 0.5), c = 0.7 * bank(p + 0.4, q + 0.3) - 0.28 + 1.2 * (small(1.3 * p + 0.1, 6 * q + 0.6) - 0.5), m = clamp(mix(mix(a, b, o), c, s) + 0.26 * smooth(0.35, 0.8, y)), low = clamp(9 - 36 * y); return [low >= 1 ? rim(Math.atan2(x, -z), e * 180 / Math.PI) : light(p, q) * (1 - low), m * m * (3 - 2 * m) * clamp(9 * Math.max(y, 0) - 0.25)]; };
      return { maps: { 'park.sky': { col: F.image(N, N, (u, v) => { let a = 0, b = 0; for (const i of [-1, 1]) for (const j of [-1, 1]) { const o = look(u + i / 4 / N, v + j / 4 / N); a += o[0] / 4; b += o[1] / 4; } return [a, a, a, b]; }, { raw: true }), q: 0.72 } } };
    } },
    'park.flat': leaves({ close: { px: 80, seat: 3, Z: 2 }, build() { return { meshes: { 'park.card': [hand(flat())] } }; } }),
    'park.wood': { build() { return { crowds: wood() }; } },
    'park.wheel': { mat: iron, close: { px: 600, seat: 3, Z: 0.6 }, closed: false, levels: [{ tris: 8400, px: 470 }, { tris: 4200, px: 345 }, { tris: 1800, px: 14 }], seen: ['thirty straight sides', 'fifteen level cabins outside the rim, with gaps', 'two planes with depth', 'sky through the cables', 'leaning lattice legs'], build() { return { mesh: [0, 1, 2].map(wheel), morph: false }; } },
    // (one mesh: the houses, largest first, then the rides; `fair` is how many of its triangles are houses)
    'park.fair': { closed: false, build() { const H = houses(), m = { ...H.mesh }, own = x => { x.thickMax = 1; x.thick.fill(1); x.sun.fill(1); for (let i = 1; i < x.kind.length; i += 4) x.kind[i] = 0; for (let i = 0; i < x.kind.length; i += 4) x.kind[i] = 0; return hand(x); }; const q = own(rides()), all = hand(merge([own(m), q])); return { meshes: { 'park.houses': [all] }, anchors: { 'park.fair': (all.idx.length - q.idx.length) / 3 } }; } },
    'park.folk': { mat: { family: 'dry' }, close: { px: 300, seat: 3, Z: 0 }, closed: false, build() { const [p, q] = folk(), all = merge([p.farShade, p.nearShade, p.near, p.far]); return { anchors: { 'park.whole': all.idx.length / 3 }, meshes: { 'park.people': [hand(coarse(merge([all, q.farShade, q.far])))], 'park.specks': [hand(fromFar(shadeAt))] } }; } },
    ...Object.fromEntries(Object.entries({ sheaf: [30, () => sheaf(3, 8, 0.115, 0.0025, 0.016)], blades: [18, () => sheaf(8, 12, 0.105, 0.0038, 0.115, true)], tall: [60, () => tall(4)], clump: [13, () => sheaf(12, 13, 0.165, 0.0074, 0.070, true)] }).map(([k, [tris, make]]) => ['park.' + k, leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris, px: 8 }], build: () => ({ mesh: [make()], morph: false }) })])),
    'park.daisy': leaves({ close: { px: 200, seat: 3, Z: 0 }, levels: [{ tris: 30, px: 8 }], build: () => ({ mesh: [daisy()], morph: false }) }),
    'park.growth': { build() { const L = growth(shadeAt); return { crowds: Object.fromEntries(Object.entries(L).map(([k, l]) => ['park.grow.' + k, crowd(l, { of: 'park.' + k })])) }; } },
    'park.above': { build(F) { const S1 = suns()[0], A = fromAbove((e, n) => S1.at(e, n)), P = F.image(P0.w, P0.h, (u, v) => A.at(u, v)); P.repeat = false; return { maps: { P0: { col: P, q: 0.6 } } }; } },
    'park.ground': { closed: false, f32: true, build(F) {
      const S1 = suns()[0];
      const P1 = F.image(768, 768, (u, v) => { const e = 512 * (u - 0.5), n = 512 * (0.5 - v), t = 0.5, c = [0, 0, 0]; for (const x of [-1, 1]) { const g = ground(e + x * t / 4, n + x * t / 4, 0.5); for (let k = 0; k < 3; k++) c[k] += g[k] / 2; } const [s, a] = mean(S1, e, n, t), h = Math.hypot(e, n) < 150 ? high(e, n) - high(e - 0.7, n) : 0, l = a * (1 + 0.30 * Math.max(0, h) + 0.45 * Math.min(0, h)); return coded(c, cloverAt(e, n)).map(v => v * l).concat(s); });
      P1.repeat = false; const outer = steps(R2, 206, 1.24), far = [206, 250, 310, 400, 520, 680, 800];
      return { meshes: { 'park.lawn': [wide(bed([2.4, 3.6, 5.5, 8.4, 13, 20, 30, R2]))], 'park.ground': [wide(rings(outer, outer.map(() => 96)))], 'park.woods': [wide(rings(far, far.map(() => 96), { edge: true, over: 3 }))], 'park.middle': [wide(rings([0, 3, 9, 18, 30, R2], [0, 24, 48, 48, 96, 96]))] }, maps: { P1: { col: P1, q: 0.75 } } };
    } },
    // (at its rim the fine picture is no finer than the coarse one it lies in, so no line shows where they meet)
    'park.meadow': { build(F) { const S1 = suns()[0], S2 = fine(), N = 640, M = relief(N, 2 * H2, 4, growth(() => [1, 1]).clump), P2 = F.image(N, N, (u, v, x, y) => { const e = 2 * H2 * (u - 0.5), n = 2 * H2 * (0.5 - v), r = Math.hypot(e, n), k = smooth(R2, 0.70 * R2, r), g = ground(e, n, 0.5), [s, a] = mean(S2, e, n, 0.14), [s1, a1] = S1.at(e, n), A = a1 + (a - a1) * k, m = M.at(x, y); return coded(g, cloverAt(e, n)).map((c, i) => mix(c * A * mix(1, m[i], k * mix(0.6, 1, smooth(6, 18, r))), [0.78, 0.78, 0.68][i], m[3] * k)).concat(s1 + (s - s1) * k); }); P2.repeat = false; return { maps: { P2: { col: P2, q: 0.78 } } }; } },
    'park.tiles': { build(F) { const { near, far } = turf(), n = TURF.n; return { maps: { 'park.turf': { col: F.image(n, n, (u, v, x, y) => { const o = 3 * (y * n + x); return [near[o], 0.99 * near[o + 1], 1.07 * near[o + 2], clamp(0.25 + 0.5 * (0.3 * far[o] + 0.6 * far[o + 1] + 0.1 * far[o + 2]))]; }), q: 0.36 }, 'park.clover': cloverTile(F) } }; } },
  },
};
