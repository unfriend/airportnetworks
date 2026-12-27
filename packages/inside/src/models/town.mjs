// The town round the park, for the wing `vienna` (src/wings/): one town from the park's middle outwards. Dive3's own town (packages/dive3, models/city*.mjs) is made for a park that is seen from the ground: from two
// kilometres up the park was a round hole in it with an aerial photograph at the bottom, and a ring of wood round that. Here:
//   town.fill   the closed blocks between the park and the town (town-plan.mjs), made by that town's own block maker, in its colours and light;
//   town.near   the painted ground of the town's middle, 4.8 km, in the place of dive3's C2 (same square), with the real park in it;
//   town.park   the same painting of the park's 1.6 km, twice as fine;
//   town.roofs  the strip of roofs and yards behind every front, calmer in colour than dive3's;
//   park.real   the same once more as it looks in the evening's light, for the park's own ground among standing trees (alpha: how much of it there is; none on the hall's meadow).
// The plans and heights are Vienna's open data as dive3 has them ("Datenquelle: Stadt Wien - data.wien.gv.at", CC BY 4.0); where the plan has no word an aerial picture says whether a place is green
// ("Datenquelle: basemap.at", CC BY 4.0). All that is painted is ours.
//   node packages/dive3/src/models/city-fetch.mjs <folder>;  node packages/dive3/src/models/city-plan.mjs <folder> --pics;  node tools/forms/run.mjs packages/inside/src/models/town.mjs --src <folder>      -> packages/inside/data/town.bin
import { clamp, mix3, smooth, noise3, toLin, lin } from '../../../../tools/forms/math.mjs';
import { mesh } from '../../../../tools/forms/mesh.mjs';
import { plan, widen, marks, landmask, houses } from '../../../dive3/src/models/city.mjs';
import { MAPS } from '../../../dive3/src/models/city-plan.mjs';
import { inPark, RINGROAD } from '../../../dive3/src/models/city-place.mjs';
import { Bag, block, rows, parcels, area, middle, V, ROOF, LEAF, FLAT } from '../../../dive3/src/models/city-kit.mjs';
import { Heights, shade } from '../../../dive3/src/models/city-light.mjs';
import { trees, tintOf, outside, avenue, HIGH, WHEEL } from '../../../dive3/src/models/park-place.mjs';
import { PLAN, way, roof } from '../../../dive3/src/models/park-map.mjs';
import { houses as fair } from '../../../dive3/src/models/park-fair.mjs';
import { FILL, inFill } from './town-plan.mjs';
import { gone, HOUSE, ROOF as DECK, OURS } from './meadow.mjs';
import { paint, calm } from './town-paint.mjs';
import { roofscape, V as STRIP } from '../../../dive3/src/models/city-roofs.mjs';
const { hypot, min, max, round, floor, abs, sqrt, PI, cos, sin } = Math, N3 = noise3(41), PALE = { by: [.44, .45, .48] };
export const NEAR = [-650, -350, 2400], PARK = [190, 0, 800], REAL = { w: 1024, h: 854, e: -632, n: 688, wide: 1640, high: 1366.667 };
void RINGROAD;
// ---- the blocks ----
const PLOTS = FILL.map(([k, red, light, P], i) => ({ k, red, light, green: 3, P: area(P) < 0 ? P.slice().reverse() : P, seed: 9011 + 7 * i, at: middle(P), old: false, ring: false }));
function made(b) {
  const B = new Bag(); if (b.k === 'M') { rows(B, b, { H: [11, 15], gap: 30, most: 4, l: [40, 70], w: 12 }); return B; }
  parcels(b.P, 11500, 11).forEach((P, i) => { if (area(P) > 260) block(B, { ...b, P, seed: b.seed + 101 * i }, 2, { old: false }); }); return B;
}
// a bag as a mesh of the file, its numbers as dive3's town has them (city.mjs, made)
function kept(B) {
  const q = (v, s) => round(v / s) * s, m = mesh(B.p.map((v, i) => q(v, i % 3 === 1 ? .25 : .25)), B.i, { nrm: B.n.map(v => q(v, 1 / 50)), col: B.c.map(c => q(sqrt(clamp(c)), 1 / 64) ** 2), uv: B.uv.map((v, i) => q(v * (i % 2 ? 256 : 512), .25) / (i % 2 ? 256 : 512)), kind: B.k.map((v, i) => (i % 4 === 1 ? 17 * round(15 * v) : v)), rough: B.r, ao: B.ao.map(v => q(v, 1 / 20)), sun: B.sun.map(v => q(v, 1 / 64)) }); m.patched = true; return m;
}
const joined = L => { const B = new Bag(); B.ao = []; B.sun = []; for (const o of L) { const b = B.p.length / 3; for (const k of ['p', 'n', 'c', 'uv', 'k', 'r', 'ao', 'sun']) for (const v of o[k]) B[k].push(v); for (const i of o.i) B.i.push(b + i); } return B; };
// ---- what the painter is told ----
// a mesh of the park's as a bag of plain roofs; mute: how much of its colours goes into a grey of their own light
function plain(m, mute) { const c = new Array(m.pos.length); for (let i = 0; i < c.length; i += 3) { const y = .3 * m.col[i] + .59 * m.col[i + 1] + .11 * m.col[i + 2]; [1.06, 1, .9].forEach((w, q) => { c[i + q] = m.col[i + q] + (y * w - m.col[i + q]) * mute; }); } return { p: m.pos, n: m.nrm, c, i: m.idx, k: new Uint8Array(m.pos.length / 3 * 4).map((_, i) => (i % 4 ? 0 : FLAT)), uv: new Float32Array(m.pos.length / 3 * 2) }; }
const WAY = { a: '#5c5b55', b: '#75726a', g: '#857a62', r: '#5d5249', s: '#7d5443' }, INK = Object.fromEntries(Object.entries(WAY).map(([k, v]) => [k, lin(v)])), GRASS = lin('#4f5f35'), FIELD = lin('#6b7046'), YARD = lin('#5b594d');
const B47 = 47 * PI / 180, toPark = (x, z) => [x * cos(B47) - z * sin(B47), -x * sin(B47) - z * cos(B47)];
let told = null;
function town(F) {
  if (told) return told; const P = widen(plan()), M = marks(P, landmask(P)); const given = P.built.filter(b => !b.gone); P.built = [...given, ...PLOTS.map(p => ({ ...p }))]; const land = landmask(P), { out, flat } = houses({ ...P, built: given }), fill = PLOTS.map(made);
  const photo = (name, file) => { const [half, k, ce, cn] = MAPS[name], d = F.src(file), T = Float32Array.from({ length: 256 }, (_, i) => toLin(i / 255)); return (e, n) => { const x = clamp((e - ce + half) / (2 * half) * k - .5, 0, k - 1.01), y = clamp((half - n + cn) / (2 * half) * k - .5, 0, k - 1.01), i = x | 0, j = y | 0, u = x - i, v = y - j, o = 3 * (j * k + i), q = o + 3 * k; return [0, 1, 2].map(c => (T[d[o + c]] * (1 - u) + T[d[o + 3 + c]] * u) * (1 - v) + (T[d[q + c]] * (1 - u) + T[d[q + 3 + c]] * u) * v); }; }, near = photo('C2', 'city-c2.rgb'), wide = photo('C1', 'city-c1.rgb');
  const at = (e, n) => (max(abs(e - MAPS.C2[2]), abs(n - MAPS.C2[3])) < MAPS.C2[0] - 8 ? near(e, n) : wide(e, n));
  const spires = [[WHEEL[0], WHEEL[1], 64]]; for (const m of M) if (!/bridge|stadium/.test(m.name)) { const p = m.B.p; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > 62 && !spires.some(q => hypot(q[0] - p[i], q[1] + p[i + 2]) < 24 && q[2] >= p[i + 1])) { const k = spires.findIndex(q => hypot(q[0] - p[i], q[1] + p[i + 2]) < 24); if (k >= 0) spires.splice(k, 1); spires.push([p[i], -p[i + 2], p[i + 1]]); } }
  // the hall: its dark roof with the pale rim, as from the air
  const hall = new Bag(); { const [x0, x1, z0, z1] = HOUSE, plate = (d, y, c) => hall.face([[x0 + d, z1 - d], [x1 - d, z1 - d], [x1 - d, z0 + d], [x0 + d, z0 + d]].map(p => V(toPark(...p), y)), c, FLAT); plate(0, DECK[1], lin('#8d8a82')); plate(2.2, DECK[1] + .1, lin('#33393d')); }
  // trees: as the park's own crowds have them, where neither the hall nor a block stands
  const wood = [...trees().filter(t => !gone(t) && !inFill(t.e, t.n, 5)), ...OURS].map(t => ({ e: t.e, n: t.n, R: max(2.2, .52 * t.wide), h: (HIGH[t.kind] || 18) * t.s * (1 + t.tall), c: tintOf(t).map(v => v * .5), tone: t.tone, dark: t.kind === 'd' || t.kind === 'e' || t.red }));
  // what the ground is: the park's ways, all the way to where the town's streets begin; its grass, trodden and dry in places; yards between the blocks
  const floorAt = (e, n, a, b, f) => { const w = way(e, n), l = land(e, n); if (l === 'B' || l === 'w') return null; if (w) { const c = INK[w.k], g = .82 + .36 * (w.c[0] + w.c[1] + w.c[2]) / 3 + .05 * f; return (w.k === 'r' && ((e * .97 + n * .06) / 4.4 % 1 + 1) % 1 > .55 ? mix3(c, lin('#7a7468'), .5) : c).map(v => v * g); }
    if (!inPark(e, n, 0) && !inFill(e, n, 14)) return null; if (inFill(e, n, 14)) return mix3(YARD, GRASS, clamp(.3 + .6 * b)); const lawn = smooth(6, -6, outside(e, n)); return mix3(mix3(GRASS, FIELD, clamp(.30 + .5 * a + .3 * b)), FIELD.map(v => v * (1.05 + .10 * b)), .65 * lawn); };
  // (the wood round the park: groves with clearings and yards between them, thinner towards the town)
  const tree = (e, n) => { const l = land(e, n); if (l === 'f') return 1; if (l === 'g') return clamp(.5 + 2.4 * (.55 * N3(e / 95, n / 95, 31) + .45 * N3(e / 38, n / 38, 17) + .02)); if (!'pa'.includes(l || '-')) return 0; const c = at(e, n).map((x, q) => x * [1.07, .98, 1.0][q]); return c[1] > c[0] * 1.08 && c[1] < .12 || l === 'p' && N3(e / 170, n / 170, 33) > -.02 ? 1 : .05; };
  const keep = (e, n) => inPark(e, n, 0) || inFill(e, n, 10) || !!way(e, n) || !!roof(e, n);
  return (told = { fill, H: { out, flat, M }, tree, S: { P, land, at, round: (e, n) => at(e, n).map(v => v * .8), spires, crowns: wood, floor: floorAt, kept: keep, tops: [...out.map(o => o.B), ...fill, ...flat, ...M.filter(m => !/bridge/.test(m.name)).map(m => m.B), plain(fair().mesh, .55), hall] } });
}
void ROOF; void LEAF; void avenue; void floor; void PLAN; void min; void sin;
const picture = (F, C, k, q) => { const T = town(F), p = paint(T.S, T.tree, C, k, 2, PALE); return { col: F.image(k, k, p), q }; }, SRC = ['city-c1.rgb', 'city-c2.rgb'];
export default {
  file: 'town', unit: 'metre', sun: [0, 1, 0],
  models: {
    'town.fill': { mat: 'dry', src: SRC, build(F) { const T = town(F), H = new Heights(); for (const o of T.H.out) H.add(o.B); for (const B of [...T.fill, ...T.H.flat]) H.add(B); T.fill.forEach(B => shade(B, H)); const m = kept(joined(T.fill)); console.log('  blocks', m.idx.length / 3); return { meshes: { 'town.fill': m } }; } },
    'town.near': { closed: false, src: SRC, build: F => ({ maps: { 'town.near': picture(F, NEAR, 1536, .58) } }) },
    'town.park': { closed: false, src: SRC, build: F => ({ maps: { 'town.park': picture(F, PARK, 1024, .62) } }) },
    // (the strip of town every block wears behind its fronts: dive3's, its colours calmed)
    'town.roofs': { closed: false, build(F) { const R = roofscape(); return { maps: { 'town.roofs': { col: F.image(R.w, R.h, (u, v, x, y) => { const o = 3 * (y * R.w + x); return calm([R.C[o], R.C[o + 1], R.C[o + 2]], (y + .5) / R.h * 4 * STRIP % STRIP); }), q: .72 } } }; } },
    'park.real': { closed: false, src: SRC, build(F) { const T = town(F), { w, h, e: e0, n: n0, wide, high } = REAL, S = { ...T.S, lit: (c, e, n) => [...c, smooth(1, 13, outside(e, n) + 5 * N3(e / 14, n / 14, .61))] }, p = paint(S, T.tree, [e0 + wide / 2, n0 - wide / 2, wide / 2], w, 2, PALE); void high; const P = F.image(w, h, (u, v, x, y) => p(u, (y + .5) / w, x, y)); P.repeat = false; return { maps: { 'park.real': { col: P, q: .74 } } }; } },
  },
};
