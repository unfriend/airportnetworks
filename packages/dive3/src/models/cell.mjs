// Inside one liver cell (S7): the mitochondria (opened and whole), the rough and smooth ER, the Golgi stack, the stored sugar,
// fat drops, microtubules, the cell's wall and floor, and the pictures of the floor and the lid. Built in thousandths of a
// millimetre from the focus (a mitochondrion: from its own middle). Sources, sizes and what is illustrative: src/notes/S7.md
import * as L from './cell-loaf.mjs';
import * as O from './cell-open.mjs';
import * as P from './cell-place.mjs';
import * as R from './cell-room.mjs';

const UM = 1 / 12.5;   // (the figures are packed in the cell's own unit, or their 16-bit places would be told to be too coarse; the crowds stay in thousandths of a millimetre)
const loafMat = { family: 'wet', grain: 6 };
const item = l => ({ p: l.p, s: l.s, q: l.q, tint: l.b.map(v => (v / 255) ** 2), ao: 1, win: [l.in, l.gone] });
const picture = (F, D, w, h) => F.image(w, h, (u, v, x, y) => { const o = 3 * (y * w + x); return [D[o], D[o + 1], D[o + 2]]; });

export default {
  file: 'cell', unit: 1e-6, uses: ['./cell-loaf.mjs', './cell-open.mjs', './cell-place.mjs', './cell-room.mjs'], sun: null,
  models: {
    'cell.loaf': {   // a whole mitochondrion: the bean, stretched and bent a copy at a time
      mat: loafMat, close: { px: 400, seat: 1.2, Z: -5.2 },
      levels: [{ tris: 440, px: 850 }, { tris: 176, px: 240 }, { tris: 84, px: 8 }],
      seen: ['a bean with a waist off its middle', 'round ends, no capsule'],
      build(F) { return { mesh: [L.bean(F, 14, 17), L.bean(F, 9, 11, 1.02), L.bean(F, 7, 7, 1.05)], crowds: { 'cell.loaves': F.crowd(P.loaves().filter(l => !l.open).map(item), { of: 'cell.loaf' }) } }; },
    },
    'cell.open': {   // an opened one; the other bodies (cell.open.1 to 7) have the same triangles and are read as a table by the set
      mat: loafMat, close: { px: 620, seat: 1.0, Z: -5.3 }, closed: undefined, outline: [0],
      levels: [{ tris: 1860, px: 850 }, { tris: 760, px: 360 }, { tris: 100, px: 8 }],
      seen: ['two lines round the cut with a dark one between', 'five to seven broad folds that stop short of the far wall, no two alike, from both sides, with a floor to look down to', 'a waist off its middle, no egg'],
      build(F) {
        const all = O.VARIANTS.map((_, v) => O.LEVELS.map(l => O.open(F, v, l))), A = O.PIC;
        return { mesh: all[0], morph: false, meshes: Object.fromEntries(all.slice(1).map((m, i) => ['cell.open.' + (i + 1), m])), crowds: { 'cell.opens': F.crowd(P.loaves().filter(l => l.open).map(item), { of: 'cell.open' }) }, maps: { 'cell.faces': picture(F, O.atlas(F), A.cols * A.w, A.rows * A.h) }, anchors: { 'cell.n': P.loaves().length } };
      },
    },
    'cell.tub': {   // the floor (rings about the focus, for the haze) and the wall round it: y 0 the floor's height, 1 the cut's
      mat: { family: 'wet', grain: 7 }, close: { px: 1400, seat: 1.4, Z: -4.7 }, closed: undefined, levels: [{ tris: 2700, px: 12 }],
      seen: ['a wall with thickness and two pale lines on its cut'],
      build(F) { return { mesh: [F.scaled(R.tub(F), UM)], maps: { 'cell.lid': picture(F, R.lidPicture(F, 1024), 1024, 1024), 'cell.floor': picture(F, R.floorPicture(768), 768, 768) } }; },
    },
    'cell.er': {   // what stands in the room: the ER's sheets and tubes, the Golgi stack, the microtubules, sugar and fat
      mat: { family: 'wet', grain: true }, close: { px: 1500, seat: 1.4, Z: -5.0 }, levels: [{ tris: 18300, px: 960 }, { tris: 7700, px: 12 }],
      seen: ['stacked curved sheets with thickness and rolled edges, rising outwards like the rows of a theatre, two pairs joined round a bend', 'no two gaps alike', 'round windows, a ramp between two sheets, necks to the nucleus', 'tubes that branch in threes', 'a stack of five dishes with swollen rims, bubbles round it', 'fine cream sugar', 'clear gold drops'],
      build(F) { const go = m => F.clusters(m, p => P.goneAt(p.map(v => v / UM), -0.1)); return { mesh: [1, 0.5].map(f => go(F.scaled(F.merge([R.er(F, f), R.store(F, f)]), UM))), morph: false, maps: { 'cell.ribo': Object.assign(picture(F, R.ribosomes(256), 256, 256), { repeat: true }) } }; },
    },
  },
};
