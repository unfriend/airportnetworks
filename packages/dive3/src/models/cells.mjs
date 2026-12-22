// data/cells.bin: among the liver's cells (S6; docs/history/all-the-way-in-3/03-body.md, 3.13 to 3.15, 04-cell.md, section 2).
// One unit is a thousandth of a millimetre from the focus; [x, depth under the plane, z] ('ride').
//   cells.block   the plates round our cell with their linings, out to 118 um (beyond: lob.ring in data/tissue.bin); it goes from its rim inwards
//   cells.own     our own cell's piece, until the cell's own set draws it
//   cells.red, cells.kupffer   drawn many times by sets/cells.js; cells.lids  eight cells' insides as a tint
// Built by tissue-block.mjs, tissue-blood.mjs and tissue-lids.mjs. Sources and what is illustrative: notes/S6.md.
import { block, own, MID } from './tissue-block.mjs';
import { lining, red, kupffer, down } from './tissue-blood.mjs';
import { lids } from './tissue-lids.mjs';
const { hypot, log10 } = Math;
export default {
  file: 'cells', unit: 1e-6, uses: ['../sets/places.js', '../sets/places-data.js', 'lobules.mjs', 'tissue-plan.mjs', 'tissue-net.mjs'], sun: null,
  models: {
    'cells.block': { f32: true,   // (close: the cells beside ours at Z -4.4, where the rest is far out of sight)
      mat: { family: 'wet', cut: 'ride' }, close: { px: 4400, seat: 1.4, Z: -4.4 }, closed: false, levels: [{ tris: 40000, px: 0 }],
      seen: ['plates one cell thick, their edges rounded', 'channels between them, lined', 'a small bile channel between two cells'],
      build(F) {
        const m = F.merge([block(F, 0), lining(F, MID - 12)]);
        return { mesh: F.clusters(m, p => log10(2e-6 * Math.max(4, hypot(p[0], p[2]) - 4) / 13)), maps: { 'cells.lids': { col: lids(F), q: 0.86 } },  };
      },
    },
    'cells.own': { mat: { family: 'wet', cut: 'ride' }, close: { px: 260, seat: 1.4, Z: -4.0 }, closed: false, levels: [{ tris: 1400, px: 0 }], seen: ['the cell we enter, a little lighter'], build: F => ({ mesh: own(F) }) },
    'cells.red': {
      mat: { family: 'wet', cut: 'ride' }, close: { px: 300, seat: 1.4, Z: -4.3 }, closed: false, levels: [{ tris: 1050, px: 170 }, { tris: 200, px: 64 }, { tris: 90, px: 13 }],
      seen: ['a dimple on both sides', 'a thick round rim', 'bent as it squeezes through'], build: F => ({ mesh: [red(F, 14, 40), red(F, 8, 14), red(F, 6, 9)], morph: false }),
    },
    'cells.kupffer': {
      mat: { family: 'wet', cut: 'ride' }, close: { px: 300, seat: 1.4, Z: -4.3 }, closed: false, levels: [{ tris: 5000, px: 200 }, { tris: 800, px: 60 }, { tris: 160, px: 8 }],
      seen: ['a lumpy body with arms along the wall'], build: F => ({ mesh: kupffer(F, [5000, 800, 160]).map(down), morph: false }),
    },
  },
};
