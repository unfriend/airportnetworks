// What surrounds you from the cells to the nucleus: the liver's wall as a plan of its cells with one small picture of what they show (around-tissue.mjs), and
// `around.cell`, the closed cell as a picture without a seam (around-cell.mjs). sets/around.js wears them on shells round you and lights them there; the cell's skin wears the second inside.
// A point: r how open it lies (dark between things); g how much more or less light it has than what looks straight at you, the light from up the picture (0.5: as much);
// b its colour, a place on a line of three (sets/around.js gives the three); a how high it stands.
//   node tools/forms/run.mjs packages/dive3/src/models/around.mjs --cache <folder>
import { cellPicture } from './around-cell.mjs';
import { tissue, portraits, packed, NET } from './around-tissue.mjs';

export default {
  file: 'around', unit: 1, uses: ['./around-cell.mjs', './cell-weave.mjs'],
  models: {
    'around.cell': {
      src: [], levels: [], mat: { family: 'soft' }, seen: ['mitochondria among long sheets that run side by side and hug them, a net of tubes with sugar in it, grains between, from every side'],
      build() { return { maps: { 'around.cell': { col: cellPicture(448), q: .93, repeat: true } } }; },
    },
    'around.liver': {
      src: [], levels: [], mat: { family: 'soft' }, seen: ['cells in plates that run, face to face, one or two thick, a violet nucleus in most', 'channels of blood between them that wind, join and part, red cells in them'],
      build() { const t = tissue({ axis: [.1, .97, -.2] });   // (the axis: where the wall opens, sets/around.js, HOLES)
        return { maps: { 'around.liver': { col: portraits(), q: .93, repeat: true } }, anchors: { 'around.tissue': packed(t), 'around.tissue.look': { wide: NET.WIDE, disc: .25 / 8, bump: NET.BUMP, hold: NET.HOLD, slope: NET.SLOPE } } }; },
    },
  },
};
