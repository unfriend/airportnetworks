// What surrounds you from the cell to the nucleus: `around.cell`, the closed cell as a picture without a seam (around-cell.mjs). sets/around.js wears it on a shell round you and lights it there; the cell's
// skin wears it inside.
// A point: r how open it lies (dark between things); g how much more or less light it has than what looks straight at you, the light from up the picture (0.5: as much);
// b its colour, a place on a line of three (sets/around.js gives the three); a how high it stands.
//   node tools/forms/run.mjs packages/dive3/src/models/around.mjs --cache <folder>
import { cellPicture } from './around-cell.mjs';

export default {
  file: 'around', unit: 1, uses: ['./around-cell.mjs', './cell-weave.mjs'],
  models: {
    'around.cell': {
      src: [], levels: [], mat: { family: 'soft' }, seen: ['mitochondria among long sheets that run side by side and hug them, a net of tubes with sugar in it, grains between, from every side'],
      build() { return { maps: { 'around.cell': { col: cellPicture(448), q: .93, repeat: true } } }; },
    },
  },
};
