// The texts of every program the story draws with, as the card is given them (D3.lean, sets/look.js), in one small file: data/shaders.bin.
//   node packages/dive3/src/shaders.mjs [--check] [--bundle file]
// The load fetches it first and can so have the programs made one by one from its first second on, while the models still come (engine/e7_app.js, askTurn).
// Run it after any change to a scene's looks (a material's text or its geometry's arrays); test-dive3.mjs says when the file is behind. An old file is no fault in a
// headset: a text it does not know is made and asked for on the spot, one that nobody uses any more costs its 50 to 100 ms of a first opening.
// With them how long each takes (shaders.ms) and (shaders.at) the places of the fall a load goes through once, unseen, so that nothing is used for the first time in the story (engine/e7_app.js, diveThrough).
// The sets are built as test-dive3.mjs builds them (--shaders: Node alone, nothing drawn), and what D3.lean made is written, in the order of the levels.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), file = path.join(here, '..', 'data', 'shaders.bin'), a = process.argv.slice(2), at = a.indexOf('--bundle');
const said = execFileSync(process.execPath, [path.join(here, 'test-dive3.mjs'), '--shaders', ...(at >= 0 ? ['--bundle', path.resolve(a[at + 1])] : [])], { maxBuffer: 1 << 28, encoding: 'utf8' }), m = /^SHADERS (.*)$/m.exec(said);
if (!m) { console.log(said.slice(-2000)); process.exit(1); }
// the format of tools/forms/pack.mjs (D3F1): a head and nothing after it
const { list, of, ms, at: places, bare } = JSON.parse(m[1]), head = Buffer.from(JSON.stringify({ tables: { 'shaders.list': list, 'shaders.of': of, 'shaders.ms': ms, 'shaders.at': places } })), top = Buffer.alloc(8); top.writeUInt32LE(0x31463344, 0); top.writeUInt32LE(head.length, 4);
if (bare.length) console.log('drawn with a text the load never asks for: ' + bare.join(', '));
const raw = Buffer.concat([top, head]), old = fs.existsSync(file) ? zlib.gunzipSync(fs.readFileSync(file)) : null, same = !!old && old.equals(raw);
if (a.includes('--check')) { console.log(same ? 'data/shaders.bin is what the scenes make' : 'data/shaders.bin is behind the scenes: run node packages/dive3/src/shaders.mjs'); process.exit(same ? 0 : 1); }
if (!same) { const z = zlib.gzipSync(raw, { level: 9 }); z[9] = 255; fs.writeFileSync(file + '.new', z); fs.renameSync(file + '.new', file); }
console.log(`${same ? 'data/shaders.bin stands' : `wrote data/shaders.bin (${(fs.statSync(file).size / 1024).toFixed(0)} KB)`}: ${list.length} programs (${(ms.reduce((s, x) => s + x, 0) / 1000).toFixed(1)} s of a Quest 3's driver) for ${Object.keys(of).length} texts; ${places.vr.length} places of the fall to go through in VR, ${places.ar.length} in AR`);
