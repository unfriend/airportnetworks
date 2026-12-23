// The ovary (sets/organ.js): makes its three data files, one after another. One unit is 20 mm; the middle of the organ is 0, the hilum on top,
// the womb to the left, the fringe to the right, the cut at z = 0, facing +z.
//   organ-plan.mjs    the shape, young and old, and where every follicle, scar, vessel and the yellow body of the cut lies: the others read it
//   organ-paint.mjs   the picture of the cut: tissue in whorls, the lining of cells, the scars' folds, the yellow body's wall (slopes and a tone)
//   organ-face.mjs    data/organ.bin: the cut face, one mesh that ages            organ-skin.mjs   data/organskin.bin: the outside, two halves; the store
//   organ-place.mjs   data/organplace.bin: the tube, its fringe, the ligament, the sheet, the vessels
//   node packages/ovary3d/src/models/organ.mjs      (about 45 s; ORGAN_PIC, SKIN_PIC=<file.jpg>: take that picture, or keep it there, in place of painting it)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const RIPE = [.665, -.195, -.03, .5];   // the ripe follicle, full grown: x, y, z, r (sets/data.js, place.ripe, has the same four numbers)
export const CROWN = [.4332, -.3859, -.2299];   // the top of the hill its egg stands on: the hall's own (models/room.mjs, crown), at the ovary's size
if (process.argv[1] && process.argv[1].endsWith('organ.mjs')) for (const n of ['face', 'skin', 'place']) { const r = spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), `organ-${n}.mjs`)], { stdio: 'inherit' }); if (r.status) process.exit(r.status); }
