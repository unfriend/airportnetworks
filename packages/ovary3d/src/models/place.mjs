// The places round the wearer (sets/place.js): warm night water, the folds of thin skin inside the body, the laboratory at night, the reading room.
// Painted by models/place/place.py (its own small path tracer: scenes.py the shapes, trace.py the light, shell.py the shells they are put on); this
// file only packs them.  usage (python: node <the repository>/tools/forms/python.mjs, tools/forms/README.md, "Setup"; <work>: any folder outside the tree):
//   cd packages/ovary3d/src/models/place; python place.py <work> --w 2560 --spp 12 --turns 4; python place.py <work> --pack
//   OVARY3D_PLACE=<work> node packages/ovary3d/src/models/place.mjs
// data/place.bin: images <name> (the square root of the light over `top`; u round you, 1.6 times as fine in front as in an even picture, v from above
// to below), arrays <name>P (places, i16, mm) and <name>I (triangles, u16), meta <name>: { top, sh: nine numbers a colour }.
import fs from 'node:fs';
import path from 'node:path';
import { story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url, { magic: 'OVA1' });
const W = process.env.OVARY3D_PLACE; if (!W) throw new Error('set OVARY3D_PLACE to the folder place.py wrote');
const info = JSON.parse(fs.readFileSync(path.join(W, 'place.json'), 'utf8')), arrays = {}, images = {}, meta = {}, raw = (n, T) => { const b = fs.readFileSync(path.join(W, n)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
for (const n in info) { arrays[n + 'P'] = raw(n + '.pos', Int16Array); arrays[n + 'I'] = raw(n + '.idx', Uint16Array); images[n] = fs.readFileSync(path.join(W, n + '.webp')); meta[n] = { top: info[n].top, sh: info[n].sh }; }
write('place', { arrays, images, meta });
