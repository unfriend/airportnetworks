// data/cells.bin: among the liver's cells (S6; docs/history/all-the-way-in-3/03-body.md, 3.13 to 3.15, 04-cell.md, section 2).
// One unit is a thousandth of a millimetre from the focus; [x, depth under the plane, z] ('ride').
//   cells.block   the cells round ours, whole, out to a quarter of a millimetre, fewer the farther out (beyond: the painted ground,
//                 data/tissue.bin); they go from the rim inwards
//   cells.floor   the dark floor far down between them; cells.lining  the thin sheet along the channels' banks; the ways the red cells go: the anchor ways
//   cells.own     our own cell's piece, until the cell's own set draws it
//   cells.red, cells.kupffer   drawn many times by sets/cells.js; cells.lids  eight cells' insides as a tint
// Built by tissue-block.mjs, tissue-blood.mjs and tissue-lids.mjs. Sources and what is illustrative: notes/S6.md.
import { cells, gutters, own } from './tissue-block.mjs';
import { ownNet } from './tissue-plan.mjs';
import { ways } from './tissue-weave.mjs';
import { lining, red, kupffer, down } from './tissue-blood.mjs';
import { lids } from './tissue-lids.mjs';
const { hypot, log10 } = Math, gone = (F, m, r0) => F.clusters(m, p => log10(2e-6 * Math.max(4, hypot(p[0], p[2]) - r0) / 20));
// (the channels as far as red cells show: 135 um)
const flows = () => ways(ownNet().W, p => hypot(...p) < 135).filter(l => l.length > 4);
export default {
  file: 'cells', unit: 1e-6, uses: ['../sets/places.js', '../sets/places-data.js', 'lobules.mjs', 'tissue-plan.mjs', 'tissue-net.mjs', 'tissue-weave.mjs'], sun: null,
  models: {
    'cells.block': { f32: true,   // (close: the cells beside ours at Z -4.4, where the rest is far out of sight)
      mat: { family: 'wet', cut: 'ride' }, close: { px: 1700, seat: 1.4, Z: -4.0 }, closed: false, levels: [{ tris: 40000, px: 0 }],
      seen: ['many-sided bodies packed side by side, their edges a little round', 'plates one cell thick'],
      build: F => ({ mesh: gone(F, cells(F), 14), maps: { 'cells.lids': { col: lids(F), q: 0.86 } } }),
    },
    'cells.floor': { f32: true, mat: { family: 'wet', cut: 'ride' }, close: { px: 1700, seat: 1.4, Z: -4.0 }, closed: false, levels: [{ tris: 1000, px: 0 }], seen: ['a plain dark floor'], build: F => ({ mesh: gone(F, gutters(F), 14), anchors: { ways: { v: flows().map(l => l.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10])) } } }) },
    'cells.lining': { f32: true, mat: { family: 'wet', cut: 'ride' }, close: { px: 1000, seat: 1.4, Z: -4.2 }, closed: false, levels: [{ tris: 14000, px: 0 }], seen: ['a thin pale sheet on edge, in stretches', 'short fingers behind it beside our cell'], build: F => ({ mesh: gone(F, lining(F), 6) }) },
    'cells.own': { mat: { family: 'wet', cut: 'ride' }, close: { px: 260, seat: 1.4, Z: -4.0 }, closed: false, levels: [{ tris: 1400, px: 0 }], seen: ['the cell we enter, a little lighter'], build: F => ({ mesh: own(F) }) },
    'cells.red': {
      mat: { family: 'wet', cut: 'ride' }, close: { px: 300, seat: 1.4, Z: -4.3 }, closed: false, levels: [{ tris: 390, px: 140 }, { tris: 160, px: 58 }, { tris: 90, px: 13 }],
      seen: ['a dimple on both sides', 'a thick round rim', 'bent as it squeezes through'], build: F => ({ mesh: [red(F, 9, 24), red(F, 7, 12), red(F, 5, 10)], morph: false }),
    },
    'cells.kupffer': {
      mat: { family: 'wet', cut: 'ride' }, close: { px: 300, seat: 1.4, Z: -4.3 }, closed: false, levels: [{ tris: 2800, px: 1000 }, { tris: 1000, px: 70 }, { tris: 200, px: 12 }],
      seen: ['a flat star, its arms ending in thin fans', 'a bean of a nucleus under a ruffled skin'], build: F => ({ mesh: kupffer(F, [2800, 1000, 200]).map(down), morph: false }),
    },
  },
};
