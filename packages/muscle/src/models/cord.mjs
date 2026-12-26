// The spinal cord, its cell, the nerve and the muscle bed of "The living muscle": packs what cord.py made (a scratch folder: raw arrays, pictures, meta.json) into data/cord.bin.
// How everything itself is made, and from what: cord.py, notes/cord.md.
//   CORD_OUT=<cord.py's folder> node packages/muscle/src/models/cord.mjs
import fs from 'node:fs';
import path from 'node:path';
import { story } from '../../../../tools/forms/models.mjs';
const { write } = story(import.meta.url);
const OUT = process.env.CORD_OUT; if (!OUT) throw new Error('set CORD_OUT to the folder that cord.py wrote');
const { files, ...meta } = JSON.parse(fs.readFileSync(path.join(OUT, 'meta.json'), 'utf8')), arrays = {}, images = {}, raw = (k, C) => { const b = fs.readFileSync(path.join(OUT, k + '.raw')); return new C(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
for (const k of files) arrays[k] = raw(k, Uint8Array); arrays.knobs = raw('knobs', Int16Array);
for (const k of ['cut', 'white', 'felt', 'dots', 'belly', 'arm', 'tipTone', 'tipRelief']) images[k] = fs.readFileSync(path.join(OUT, k + '.webp'));
write('cord', { arrays, images, meta });
