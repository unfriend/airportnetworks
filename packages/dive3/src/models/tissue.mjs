// data/tissue.bin: the liver's lobules as the cutting plane shows them (S6; docs/history/all-the-way-in-3/03-body.md, 3.11 to
// 3.15). One unit is a tenth of a millimetre; places are [x, depth under the plane, z] from the focus (a 'ride' mesh).
//   lob.tile    one lobule, unrolled: x the way round (0 to 8), z from the vein's middle to the border. sets/lobule.js bends it into
//               each lobule's own outline, so no two are alike; lob.field are its copies, lob.sides their outlines (numbers, no copies)
//   lob.well    the lid of a central vein, lob.wells their places
//   lob.floor   a floor under it all
//   lob.group   the island of vessels at a corner, lob.groups their places
//   lob.port    the picture such an island wears, four in one
//   lob.skin    the colours of the liver's skin over them
//   lob.plan, lob.slope   pictures of cells and channels: of our own lobule and of the three the others wear
// The plan and its sums: tissue-plan.mjs; the pictures: tissue-map.mjs. Sources and what is illustrative: notes/S6.md.
import { PL } from '../sets/places.js';
import { field, GROUPS, V0, SIDES, VEIN } from './tissue-plan.mjs';
import { maps, BOX } from './tissue-map.mjs';
import { floor, skin, group, port, TUBES } from './tissue-parts.mjs';
export const UM = 0.01;   // units a thousandth of a millimetre
const { hypot, min, max, log10 } = Math;

// rings of a lobule: v values and how many round
function tile(F, vs, n, far) {
  const pos = [], idx = [], row = vs.map(v => { const at = pos.length / 3; if (v === 0) { for (let i = 0; i < n; i++) pos.push((i + 0.5) / n * SIDES, 0, 0); } else for (let i = 0; i <= n; i++) pos.push(i / n * SIDES, 0, v); return at; });
  for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i < n; i++) { const a = row[j] + i, b = row[j + 1] + i; if (vs[j] === 0) idx.push(a, b + 1, b); else idx.push(a, b + 1, b, a, a + 1, b + 1); }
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
// the Z at which a lobule's vein is first so wide that it opens (sets/lobule.js, LOB_WELL: vWell.w), from the seat or on the page; null: never
const opens = L => { for (let Z = -2.25; Z > -4; Z -= 0.01) { const s = 2 / 10 ** Z * 1e-6, pix = 10 ** Z / 2 / 370 * 1e6 / 3.86; for (const [x, y, z] of [[0, 1.54, 3.33], [-1.95, 2.47, 0.4]]) { const d = hypot(L.m[0] * s - x, y, L.m[1] * s - z); if (27.9 * VEIN / 100 * L.vein * min(1, max(0.28, 1.2 * y / d)) / max(d * pix, 0.17) > 6.5) return Z + 0.01; } } return null; };
const zAt = (r, units) => log10(2e-6 * max(r, 1) / units);
// when the plane, going down, has cut the dome open out to r um
export const cutZ = r => { const B = PL.body, dc = B.Fo[2] - B.C[2], R = B.Rd, x = min(r * 1e-6, R * 0.99), h = Math.sqrt(R * R - x * x); return h <= dc + 1e-9 ? -9 : log10(2 * (h - dc) / 0.4); };

export default {
  file: 'tissue', unit: 1e-4, uses: ['../sets/places.js', '../sets/places-data.js', 'lobules.mjs'], sun: null,
  models: {
    'lob.tile': {
      mat: { family: 'dry', cut: 'ride' }, close: { px: 700, seat: 1.4, Z: -2.6 }, closed: false,
      levels: [{ tris: 2112, px: 1700 }, { tris: 610, px: 1000 }, { tris: 180, px: 400 }, { tris: 56, px: 190 }, { tris: 24, px: 46 }, { tris: 8, px: 6 }],
      seen: ['cushions between valleys, no two alike', '(its channels and its light are worked out for each pixel: sets/lobule.js)'],
      build(F) {
        const { lob } = field(), G = GROUPS(), isle = new Map(G.map(g => [g.c, g.s / 1.6])), mesh = [tile(F, [0, V0, 0.15, 0.18, 0.25, 0.32, 0.41, 0.5, 0.58, 0.66, 0.71, 0.76, 0.805, 0.85, 0.89, 0.93, 0.965, 1], 64), tile(F, [0, V0, 0.18, 0.32, 0.5, 0.66, 0.76, 0.85, 0.93, 1], 32), tile(F, [0, V0, 0.18, 0.46, 0.7, 0.87, 1], 16), tile(F, [0, 0.17, 0.62, 0.86, 1], 8, 1), tile(F, [0, 0.85, 1], 8, 2), tile(F, [0, 1], 8, 2)];
        // each copy: its middle; turn and flip of the pattern, how deep it sits, its vein; tone, how wide it is in the mean (a share of 1.28 mm). It comes once the plane has cut the dome
        // there, and goes past the haze
        const win = L => { const r = hypot(...L.m), d = offOf(L) - 40; return [min(-1.5, cutZ(max(0, r - 4000)) + 0.01), gone(d)]; };
        const keep = lob.filter(L => { const w = win(L); return w[0] > w[1] + 0.05; }), items = [], sides = [];
        keep.forEach((L, k) => { L.row = k; });
        for (const L of keep) items.push({ p: [L.m[0] * UM, L.row, L.m[1] * UM], q: [L.turn, L.flip, L.drop, L.vein / 2], tint: [L.tone, L.wide / 1280, 0.5], ao: (2 + L.kind) / 5, win: win(L) });
        const crowd = F.crowd(items, { of: 'lob.tile', leave: e => e.win });
        // (the outlines: two of the eight points a record, as shares of 1.4 mm; how large the island at its corner is, 0: none)
        const at = (L, k) => { const c = L.at[k]; return (c >= 0 && isle.get(c)) || 0; };
        for (const L of keep) for (let k = 0; k < SIDES; k += 2) { const o = [L.out[k], L.out[k + 1]].flatMap(p => [(p[0] - L.m[0]) / 1400, (p[1] - L.m[1]) / 1400]); sides.push({ p: [L.row, k, 0], q: o, tint: [at(L, k) ** 2, at(L, k + 1) ** 2, 0], win: [9, -9 + 1e-6 * sides.length] }); }
        const { plan, slope } = maps(F);
        return { mesh, morph: false, crowds: { 'lob.field': crowd, 'lob.sides': F.crowd(sides, { of: 'lob.tile', leave: e => e.win }) }, maps: { 'lob.plan': { col: plan, q: 0.9 }, 'lob.slope': { col: slope, q: 0.86 }, 'lob.skin': { col: skin(), q: 0.95 } }, anchors: { lob: { V0, vein: 65, all: lob.length, x: BOX[0], z: BOX[1], w: BOX[2] } } };
      },
    },
    'lob.well': {   // (a round lid of radius 1 over the vein in a lobule's middle, from when it is wide enough to look into, some 45 pixels: what is in it is worked out for each pixel: sets/lobule.js)
      mat: { family: 'dry', cut: 'ride' }, close: { px: 200, seat: 1.4, Z: -2.9 }, closed: false, levels: [{ tris: 62, px: 400 }, { tris: 24, px: 44 }], seen: ['a round hole with a lit wall'],
      build(F) {
        const disc = n => { const p = [], idx = []; for (let i = 0; i < n; i++) p.push(Math.cos(2 * Math.PI * i / n), 0, Math.sin(2 * Math.PI * i / n)); for (let i = 1; i + 1 < n; i++) idx.push(0, i + 1, i); const m = F.mesh(new Float32Array(p), new Uint32Array(idx), {}); m.nrm = Float32Array.from(p, (_, i) => (i % 3 === 1 ? 1 : 0)); F.paint(m, () => ({ col: [1, 1, 1], rough: 0.5, wet: 0, part: 0, grain: 5, strength: 0 })); m.ao = new Float32Array(n).fill(1); m.sun = m.ao.slice(); m.thick = m.ao.slice(); return m; };
        const items = []; for (const L of field().lob) { const o = opens(L), w = [o, gone(hypot(...L.m) - 150)]; if (o !== null && w[0] > w[1] + 0.05) items.push({ p: [L.m[0] * UM, 0, L.m[1] * UM], q: [L.turn, L.flip, L.drop, L.vein / 2], tint: [L.tone, L.wide / 1280, 0.5], ao: (2 + L.kind) / 5, win: w }); }
        return { mesh: [disc(64), disc(26)], morph: false, crowds: { 'lob.wells': F.crowd(items, { of: 'lob.well', leave: e => e.win }) } };
      },
    },
    'lob.floor': {
      f32: true, mat: { family: 'wet', cut: 'ride' }, close: { px: 2000, seat: 1.4, Z: -3.0 }, closed: false, levels: [{ tris: 1000, px: 0 }], seen: ['a plain floor, its rings closer together towards the middle'],
      build: F => ({ mesh: F.clusters(floor(F, 285), () => -4.2) }),
    },
    'lob.group': {
      mat: { family: 'wet', cut: 'ride' }, close: { px: 900, seat: 1.4, Z: -3.2 }, closed: false,
      levels: [{ tris: 1220, px: 1700 }, { tris: 280, px: 145 }, { tris: 48, px: 12 }],
      seen: ['a wide thin-walled vein', 'a small artery with a thick wall', 'a bile duct as a ring of cells'],
      build(F) {
        const list = [];   // (the third number of the tint: which of the four sets of vessels)
        for (const { at, s, turn, st, kind } of GROUPS()) { const r = hypot(...at); list.push({ p: [at[0] * UM, 0, at[1] * UM], s, q: [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)], tint: [0.85 + 0.15 * Math.sin(r), st * st / 2, ((kind + 1) / 5) ** 2], win: [min(-1.8 - 0.035 * (r / 1000), log10(s * 2.4e-4 * 740 / 9)), gone(r - 85)] }); }
        return { mesh: [0, 1, 2].map(l => group(F, l)), morph: false, maps: { 'lob.port': { col: port(F), q: 0.86 } }, anchors: { tubes: { v: TUBES.map(t => t.in) } }, crowds: { 'lob.groups': F.crowd(list.filter(e => e.win[0] > e.win[1] + 0.05), { of: 'lob.group', leave: e => e.win }) } };
      },
    },
  },
};
