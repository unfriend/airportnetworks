// data/tissue.bin: the liver's lobules as the cutting plane shows them (S6; docs/history/all-the-way-in-3/03-body.md, 3.11 to
// 3.15). One unit is a tenth of a millimetre; places are [x, depth under the plane, z] from the focus (a 'ride' mesh).
//   lob.tile    one lobule, unrolled: x the way round (0 to 8), z from the vein's middle to the border. sets/lobule.js bends it into
//               each lobule's own outline, so no two are alike; lob.field are its copies, lob.sides their outlines (numbers, no copies)
//   lob.floor   the beds of the wide veins and the dark floor under the valleys; lob.group  the vessels at a corner, lob.groups
//   lob.ring    the plates of cells from 118 um off the focus on (the nearer ones: data/cells.bin)
//   lob.port    the picture such a group wears
//   lob.plan, lob.slope   pictures of distances: channels, cells and nuclei of our own lobule and of the one the others wear
// The plan and its sums: tissue-plan.mjs; the pictures: tissue-map.mjs. Sources and what is illustrative: notes/S6.md.
import { PL } from '../sets/places.js';
import { field, GROUPS, V0, SIDES } from './tissue-plan.mjs';
import { maps } from './tissue-map.mjs';
import { block, R as RING, AT } from './tissue-block.mjs';
import { floor, group, port } from './tissue-parts.mjs';
export const UM = 0.01;   // units a thousandth of a millimetre
const { hypot, min, max, log10 } = Math;

// rings of a lobule: v values and how many round
function tile(F, vs, n) {
  const pos = [], idx = [], row = vs.map(v => { const at = pos.length / 3; if (v === 0) { for (let i = 0; i < n; i++) pos.push((i + 0.5) / n * SIDES, 0, 0); } else for (let i = 0; i <= n; i++) pos.push(i / n * SIDES, 0, v); return at; });
  for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i < n; i++) { const a = row[j] + i, b = row[j + 1] + i; if (vs[j] === 0) idx.push(a, b + 1, b); else idx.push(a, b + 1, b, a, a + 1, b + 1); }
  const m = F.mesh(new Float32Array(pos), new Uint32Array(idx), {}); m.nrm = Float32Array.from(m.pos, (_, i) => (i % 3 === 1 ? 1 : 0));
  F.paint(m, () => ({ col: [1, 1, 1], rough: 0.36, wet: 0.7, part: 0, grain: 5, strength: 0 })); m.ao = new Float32Array(pos.length / 3).fill(1); m.sun = m.ao.slice(); m.thick = m.ao.slice(); return m;
}
// Z at which something `r` um off the focus is that many view units away
const zAt = (r, units) => log10(2e-6 * max(r, 1) / units);
// when the plane, going down, has cut the dome open out to r um
export const cutZ = r => { const B = PL.body, dc = B.Fo[2] - B.C[2], R = B.Rd, x = min(r * 1e-6, R * 0.99), h = Math.sqrt(R * R - x * x); return h <= dc + 1e-9 ? -9 : log10(2 * (h - dc) / 0.4); };

export default {
  file: 'tissue', unit: 1e-4, uses: ['../sets/places.js', '../sets/places-data.js', 'lobules.mjs'], sun: null,
  models: {
    'lob.tile': {
      mat: { family: 'wet', cut: 'ride' }, closed: false,
      levels: [{ tris: 440, px: 900 }, { tris: 120, px: 260 }, { tris: 24, px: 12 }],
      seen: ['cushions between valleys, no two alike', 'a well with a lip in each', 'channels that run together towards it'],
      build(F) {
        const { lob } = field(), mesh = [tile(F, [0, 0.08, 0.108, 0.128, 0.16, 0.4, 0.72, 0.89, 0.96, 1], 24), tile(F, [0, 0.12, 0.17, 0.7, 1], 16), tile(F, [0, 0.16, 1], 8)];
        // each copy: its middle; turn and flip of the pattern, how deep it sits, its vein; tone. It comes once the plane has cut the dome
        // there, and goes past the haze
        const win = L => { const r = hypot(...L.m); return [min(-1.5, cutZ(max(0, r - 620)) + 0.01), min(zAt(r + 700, 21), -2.4) - (L.i ? 0 : 0.6)]; };
        const keep = lob.filter(L => { const w = win(L); return w[0] > w[1] + 0.05; }), items = [], sides = [];
        keep.forEach((L, k) => { L.row = k; });
        for (const L of keep) items.push({ p: [L.m[0] * UM, L.row, L.m[1] * UM], q: [L.turn, L.flip, L.drop, L.vein / 2], tint: [L.tone, 0.5, 0.5], ao: L.i ? 1 : 0.2, win: win(L) });
        const crowd = F.crowd(items, { of: 'lob.tile', leave: e => e.win });
        // (the outlines: two of the eight points a record, as shares of 1.2 mm; how pale its corner is)
        for (const L of keep) for (let k = 0; k < SIDES; k += 2) { const o = [L.out[k], L.out[k + 1]].flatMap(p => [(p[0] - L.m[0]) / 1200, (p[1] - L.m[1]) / 1200]); sides.push({ p: [L.row, k, 0], q: o, tint: [L.pale[k], L.pale[k + 1], 0], win: [9, -9 + 1e-6 * sides.length] }); }
        const { plan, slope } = maps(F);
        return { mesh, morph: false, crowds: { 'lob.field': crowd, 'lob.sides': F.crowd(sides, { of: 'lob.tile', leave: e => e.win }) }, maps: { 'lob.plan': { col: plan, q: 0.88 }, 'lob.slope': { col: slope, q: 0.86 } }, anchors: { lob: { V0, vein: 65, all: lob.length } } };
      },
    },
    'lob.floor': {
      f32: true,
      mat: { family: 'wet', cut: 'ride' }, close: { px: 2000, seat: 1.4, Z: -3.0 }, closed: false, levels: [{ tris: 9000, px: 0 }],
      seen: ['a carved bed, not a crack', 'a pale lip round it', 'dark mouths in its sides'],
      build: F => ({ mesh: F.clusters(floor(F, 285), p => (p[1] > 6.7 ? -2.75 : max(-3.35, zAt(hypot(p[0], p[2]) / UM, 20)))) }),
    },
    'lob.ring': { f32: true,   // (in thousandths of a millimetre times UM, as everything here)
      mat: { family: 'wet', cut: 'ride' }, close: { px: 700, seat: 1.4, Z: -3.3 }, closed: false, levels: [{ tris: 30000, px: 0 }], seen: ['the same plates, plainer, round the ones beside you'],
      build(F) { const m = block(F, 1); for (let i = 0; i < m.pos.length; i++) m.pos[i] *= UM; return { mesh: F.clusters(m, p => zAt(hypot(p[0], p[2]) / UM, 15)), anchors: { ring: { R: RING, x: AT[0], z: AT[1] } } }; },
    },
    'lob.group': {
      mat: { family: 'wet', cut: 'ride' }, closed: false,
      levels: [{ tris: 520, px: 380 }, { tris: 170, px: 80 }, { tris: 66, px: 12 }],
      seen: ['a wide thin-walled vein', 'a small artery with a thick wall', 'a bile duct as a ring of cells'],
      build(F) {
        const list = [];
        for (const { at, s, turn, st } of GROUPS()) { const r = hypot(...at); list.push({ p: [at[0] * UM, 0, at[1] * UM], s, q: [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)], tint: [0.75 + 0.25 * Math.abs(Math.sin(r)), st * st / 2, 1], win: [min(-1.8 - 0.035 * (r / 1000), log10(s * 2.4e-4 * 740 / 5)), max(zAt(r + 200, 13), -3.9)] }); }
        return { mesh: [0, 1, 2].map(l => group(F, l)), morph: false, maps: { 'lob.port': { col: port(F), q: 0.84 } }, crowds: { 'lob.groups': F.crowd(list.filter(e => e.win[0] > e.win[1] + 0.05), { of: 'lob.group', leave: e => e.win }) } };
      },
    },
  },
};
