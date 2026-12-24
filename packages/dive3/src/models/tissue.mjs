// data/tissue.bin: the liver's lobules as the cutting plane shows them (S6; docs/history/all-the-way-in-3/03-body.md, 3.11 to
// 3.15). One unit is a tenth of a millimetre; places are [x, depth under the plane, z] from the focus (a 'ride' mesh).
//   lob.tile    one lobule, unrolled: x the way round (0 to 8), z from the vein's middle to the border. sets/lobule.js bends it into
//               each lobule's own outline, so no two are alike; lob.field are its copies, lob.sides their outlines (numbers, no copies)
//   lob.sky     the liver's skin over them, seen from inside
//   lob.group   the island of vessels at a corner, lob.groups their places
//   lob.port    the picture such an island wears, four in one
//   lob.plan, lob.slope   pictures of cells and channels: of our own lobule and of the three the others wear
// The plan and its sums: tissue-plan.mjs; the pictures: tissue-map.mjs. Sources and what is illustrative: notes/S6.md.
import { PL } from '../sets/places.js';
import { field, GROUPS, V0, SIDES, VEIN } from './tissue-plan.mjs';
import { maps, BOX } from './tissue-map.mjs';
import { sky, group, port, TUBES } from './tissue-parts.mjs';
export const UM = 0.01;   // units a thousandth of a millimetre
const { hypot, min, max, log10 } = Math;

// rings of a lobule: v values and how many round
function tile(F, vs, n, far) {
  const pos = [], idx = [], row = vs.map(v => { const at = pos.length / 3; if (v === 0) { for (let i = 0; i < n; i++) pos.push((i + 0.5) / n * SIDES, 0, 0); } else for (let i = 0; i <= n; i++) pos.push(i / n * SIDES, 0, v); return at; });
  for (let j = 0; j + 1 < vs.length; j++) if (vs[j] !== 1) for (let i = 0; i < n; i++) { const a = row[j] + i, b = row[j + 1] + i; if (vs[j] === 0) idx.push(a, b + 1, b); else idx.push(a, b + 1, b, a, a + 1, b + 1); }
  const m = F.mesh(new Float32Array(pos), new Uint32Array(idx), {}); m.nrm = Float32Array.from(m.pos, (_, i) => (i % 3 === 1 ? 1 : 0));
  F.paint(m, () => ({ col: [1, 1, 1], rough: 0.36, wet: 0.7, part: far || 0, grain: 5, strength: 0 })); m.ao = new Float32Array(pos.length / 3).fill(1); m.sun = m.ao.slice(); m.thick = m.ao.slice(); return m;
}
// Z at which something `r` um off the focus is that many view units away
// (when the ground's closing edge, PL.lob.reach, passes r on its way in: nothing the ground lies round leaves before it)
const ringZ = r => { let z = -2; while (z > -4.55 && PL.lob.reach(z) * 10 ** z / 2e-6 > r) z -= 0.005; return z; };
// how far (um) the nearest point of a lobule is from the focus: 0 in our own
const offOf = L => { let r = 1e9, a = 0, b = 0; for (let k = 0, n = L.out.length; k < n; k++) { const [x, z] = L.out[k], [X, Y] = L.out[(k + 1) % n], ux = X - x, uz = Y - z, l = ux * ux + uz * uz, t = l > 1e-9 ? min(1, max(0, -(x * ux + z * uz) / l)) : 0, c = x * Y - z * X; r = min(r, hypot(x + t * ux, z + t * uz)); if (c > 1e-9) a++; else if (c < -1e-9) b++; } return a && b ? r : 0; };
// the Z at which the nearest of something r um off is gone: 17 units off (from Z -2.36 on, round you, the ground's other half has come down to it nearer than that, sets/lobule.js, LOB_ROOF; from
// the page and in AR nothing looks as far), and at the end where the air closes
const AWAY = -2.36, gone = r => (r <= 0 ? -4.6 : min(max(zAt(r, 17), ringZ(r)), AWAY));
const zAt = (r, units) => log10(2e-6 * max(r, 1) / units);
// the Z at which a place [x, z] um from the focus is first seen through the hole that opens in the liver's skin (LOB_FILM, sets/cells.js), from the seat or on the page, a head's sway early; at the latest once your eyes are through it
const FILM = { opens: -1.54, over: 0.8, top: 6e-3, r: 3.3, R: PL.body.Rd };
function seenAt([x, z]) {
  for (let Z = FILM.opens; Z > -2.2; Z -= 0.01) { const u = 10 ** Z / 2, X = x * 1e-6 / u, Y = z * 1e-6 / u; for (const e of [[0, 1.944, 3.333], [-1.95, 2.87, 0.4]]) {
    const l = e[0] ** 2 + e[2] ** 2; let k = FILM.top / e[1]; for (let i = 0; i < 3; i++) k = (FILM.top - l * k * k / (2 * FILM.R)) / e[1]; const q = min(1, (FILM.opens - Z) / FILM.over), h = max(0, FILM.top / u - 0.4 - (X * X + Y * Y) * u / (2 * FILM.R)) / (e[1] - 0.4);
    if (hypot(X + (e[0] - X) * h - e[0] * k / u, Y + (e[2] - Y) * h - e[2] * k / u) < 1.15 * FILM.r * (1 - (1 - q) ** 2) + 0.7 + 7e-4 / u) return Z; } }
  return -2.2;
}

export default {
  file: 'tissue', unit: 1e-4, uses: ['../sets/places.js', '../sets/places-data.js', 'lobules.mjs'], sun: null,
  models: {
    'lob.tile': {
      mat: { family: 'dry', cut: 'ride' }, close: { px: 700, seat: 1.4, Z: -2.6 }, closed: false,
      levels: [{ tris: 1728, px: 1700 }, { tris: 760, px: 900 }, { tris: 360, px: 420 }, { tris: 112, px: 270 }, { tris: 40, px: 116 }, { tris: 24, px: 6 }],
      seen: ['cushions between valleys, no two alike', '(its channels and its light are worked out for each pixel: sets/lobule.js)'],
      build(F) {
        const { lob } = field(), G = GROUPS(), isle = new Map(G.map(g => [g.c, g.s / 1.6])), mesh = [tile(F, [0, 0.06, V0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 0.92, 0.96, 1, 1.02, 1.25, 1.5, 2], 64), tile(F, [0, 0.06, V0, 0.16, 0.45, 0.7, 0.88, 0.94, 1, 1.02, 1.5, 2], 40), tile(F, [0, V0, 0.17, 0.5, 0.88, 0.95, 1, 1.02, 1.5, 2], 24), tile(F, [0, 0.9, 1, 1.02, 1.5, 2], 16, 1), tile(F, [0, 0.9, 1, 1.02, 1.5], 8, 2), tile(F, [0, 1, 1.02, 2], 8, 3)];
        // each copy: its middle; turn and flip of the pattern, its vein; tone, how wide it is in the mean (a share of 1.28 mm). It comes once one sees it through the hole in the liver's skin, and goes past the haze
        const win = L => [seenAt(L.m), gone(offOf(L) - 40)];
        const keep = lob.filter(L => hypot(...L.m) < 26000 && (w => w[0] > w[1] + 0.05)(win(L))).sort((a, b) => offOf(a) - offOf(b)), items = [], sides = [];
        keep.forEach((L, k) => { L.row = k; });
        for (const L of keep) items.push({ p: [L.m[0] * UM, L.row, L.m[1] * UM], q: [L.turn, L.flip, 0, L.vein / 2], tint: [L.tone, L.wide / 1280, 0.5], ao: (2 + L.kind) / 5, win: win(L) });
        const crowd = F.crowd(items, { of: 'lob.tile', leave: e => e.win });
        // (the outlines: two of the eight points a record, as shares of 1.4 mm; how large the island at its corner is, 0: none)
        const at = (L, k) => { const c = L.at[k]; return (c >= 0 && isle.get(c)) || 0; };
        for (const L of keep) for (let k = 0; k < SIDES; k += 2) { const o = [L.out[k], L.out[k + 1]].flatMap(p => [(p[0] - L.m[0]) / 1400, (p[1] - L.m[1]) / 1400]); sides.push({ p: [L.row, k, 0], q: o, tint: [at(L, k) ** 2, at(L, k + 1) ** 2, 0], win: [9, -9 + 1e-6 * sides.length] }); }
        const { plan, slope } = maps(F);
        return { mesh, morph: false, crowds: { 'lob.field': crowd, 'lob.sides': F.crowd(sides, { of: 'lob.tile', leave: e => e.win }) }, maps: { 'lob.plan': { col: plan, q: 0.9 }, 'lob.slope': { col: slope, q: 0.86 } }, anchors: { lob: { V0, vein: 65, all: lob.length, x: BOX[0], z: BOX[1], w: BOX[2] } } };
      },
    },
    'lob.sky': {   // (the liver's skin from inside: how high it is and how it bends, sets/lobule.js says)
      f32: true, mat: { family: 'dry', cut: 'ride' }, close: { px: 2000, seat: 1.4, Z: -2.4 }, closed: false, levels: [{ tris: 900, px: 0 }], seen: ['a wide round sheet, its rings closer together towards the middle'],
      build: F => ({ mesh: sky(F, 300) }),
    },
    'lob.group': {
      mat: { family: 'wet', cut: 'ride' }, close: { px: 900, seat: 1.4, Z: -3.2 }, closed: false,
      levels: [{ tris: 1500, px: 1700 }, { tris: 340, px: 150 }, { tris: 45, px: 14 }],
      seen: ['pipes standing out of a pale sleeve', 'a wide thin-walled vein', 'a small artery with a thick wall', 'a bile duct as a ring of cells'],
      build(F) {
        // (q: x, z: from the corner to the middle of one of the three columns round it, in 14 units; tint: the turn from that to each of the others' middles, which are as far; and which of the four sets of vessels)
        const list = [], of = new Map(); for (const L of field().lob) L.at.forEach(c => { if (c >= 0) of.set(c, (of.get(c) || []).concat([L])); });
        for (const { at, s, turn, kind, c } of GROUPS()) { const r = hypot(...at), M = of.get(c).slice(0, 3), a = M.map(L => Math.atan2(L.m[1] - at[1], L.m[0] - at[0])), way = i => (((a[i] === undefined ? 0 : a[i] - a[0]) / (2 * Math.PI)) % 1 + 1) % 1, o = [M[0].m[0] - at[0], M[0].m[1] - at[1]].map(v => v / 1400); list.push({ p: [at[0] * UM, 0, at[1] * UM], s, q: [o[0], Math.sin(turn / 2), o[1], Math.cos(turn / 2)], tint: [way(1) ** 2, way(2) ** 2, ((kind + 1) / 5) ** 2], win: [min(-1.8 - 0.035 * (r / 1000), log10(s * 2.4e-4 * 740 / 14)), gone(r - 85)] }); }
        return { mesh: [0, 1, 2].map(l => group(F, l)), morph: false, maps: { 'lob.port': { col: port(F), q: 0.86 } }, anchors: { tubes: { v: TUBES.map(t => t.in) } }, crowds: { 'lob.groups': F.crowd(list.filter(e => e.win[0] > e.win[1] + 0.05), { of: 'lob.group', leave: e => e.win }) } };
      },
    },
  },
};
