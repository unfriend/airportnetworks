// data/globe.bin for sets/globe.js (offline): the towns' points of light and the one airliner. src/notes/globe.md says where they come from.
//   ~/cellenv/b/bin/python -I packages/infection/src/models/globe-lamps.py <BlackMarble_2016_3km.jpg> <BlackMarble_2016_C1.tif> <work>/lamps
//   node packages/infection/src/models/globe.mjs <work>/lamps
// arrays: lamp (u16: latitude, longitude, brightest first; the first meta.lamps over the whole Earth, the rest within the box meta.box), glow (u8: strength, how white); jet (f32 x, y, z: the fuselage 1 long, the nose at x 0, y up),
// jetN (s8 normal, part: packages/airports3d/src/sets/jets.js's list of parts), jetX (u16 triangles)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { write } from './lib.mjs';
const both = ['-far.bin', '-near.bin'].map(x => fs.readFileSync(process.argv[2] + x)), b = Buffer.concat(both), n = b.length / 6, lamp = new Uint16Array(2 * n), glow = new Uint8Array(2 * n);
for (let i = 0; i < n; i++) { lamp[2 * i] = b.readUInt16LE(6 * i); lamp[2 * i + 1] = b.readUInt16LE(6 * i + 2); glow[2 * i] = b[6 * i + 4]; glow[2 * i + 1] = b[6 * i + 5]; }
const file = fileURLToPath(new URL('../../../airports3d/src/sets/jets.js', import.meta.url)), JETS = new Function(fs.readFileSync(file, 'utf8').replace(/^if \(typeof module.*$/m, '') + '\nreturn JETS;')(), J = JETS.hero(false), m = J.position.length / 3;
const jetN = new Int8Array(4 * m); for (let i = 0; i < m; i++) { for (let c = 0; c < 3; c++) jetN[4 * i + c] = Math.round(127 * J.normal[3 * i + c]); jetN[4 * i + 3] = Math.floor(J.part[2 * i]); }
write('globe', { arrays: { lamp, glow, jet: new Float32Array(J.position), jetN, jetX: Uint16Array.from(J.index) }, meta: { lamps: both[0].length / 6, box: [43, 9, 53, 24] } });
