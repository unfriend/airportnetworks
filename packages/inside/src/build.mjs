// Builds a story package's main.js (tools/packages/SPEC.md) from the app's kit (tools/engine/kit.js), the shared engine
// parts (tools/engine/) and the sets and engine files in this folder, as the built stories are made
// (docs/agents/stories.md). This folder is the package's src/: packages/<key>/src/build.mjs writes packages/<key>/main.js,
// with the key of packages/<key>/story.json.
// usage: node packages/<key>/src/build.mjs          -> writes packages/<key>/main.js
//        node packages/<key>/src/build.mjs --check  -> exits 1 if main.js is out of date (with story.json's engine: or if the
//                                                      program the shell puts together from it is not the whole program)
//        node packages/<key>/src/build.mjs --full <file> -> writes the whole program to <file> (- : to the standard output)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// With story.json's engine (v276; docs/agents/shell.md, "Stories put together when they open") main.js is the story's own
// code, which the shell puts together with its shared parts when the story opens: a change to a part reaches it with no
// build. Without, main.js holds everything, and the app's later changes reach it only when it is built again. The writing,
// the check and the proof are tools/engine/story.mjs's, the end every story's build shares.
import fs from 'fs';
import zlib from 'zlib';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { fitOf } from './fit.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), ri = args.indexOf('--root');
const fail = m => { console.log(m); process.exit(1); };
// What both figures share (models/fit.json; fit.mjs), as FITS.  Of its long lists only what the page reads: the rest is the model files' own
const fit = (() => { const o = fitOf(); for (const w of ['w', 'm']) o[w] = { x: o[w].x, tall: o[w].tall, site: o[w].site, arm: o[w].arm }; return { text: `const FITS = ${JSON.stringify(o)};\n` }; })();
// The organs one can go up to and no further: where each lies in either figure (its box's middle, its front, its size, metres of the figure's own frame), read from the organs' own model (data/organs.bin), so that
// a new model moves the ways with it. As SEEN: { <organ>: { w: [x, y, front, size], m: ... } }
const seen = (() => {
  const S = ['lungs', 'stomach', 'spleen', 'pancreas', 'kidneys', 'gut', 'colon', 'bladder', 'uterus', 'prostate'], file = zlib.gunzipSync(fs.readFileSync(path.join(here, '..', 'data', 'organs.bin'))), O = {};
  let d = 0, q = false, e = false, n = 8; for (; n < file.length; n++) { const c = file[n]; if (q) { if (e) e = false; else if (c === 92) e = true; else if (c === 34) q = false; } else if (c === 34) q = true; else if (c === 123 || c === 91) d++; else if ((c === 125 || c === 93) && !--d) break; }
  const J = JSON.parse(file.toString('utf8', 8, n + 1)), base = Math.ceil((n + 1) / 4) * 4;
  for (const w of ['w', 'm']) {
    const M = J.meshes[w][0], P = M.arrays.position, k = M.arrays.aKind, B = {}, at = i => file.readUInt16LE(base + P[0] + 2 * i) / 65535; if (P[2] !== 'u16' || M.box[1].length !== 3) fail('build: the organs of data/organs.bin are written another way: seen() in src/build.mjs');
    for (let v = 0; v < P[1] / 3; v++) { const key = J.meta.keys[file[base + k[0] + 4 * v]]; if (!S.includes(key)) continue; const b = B[key] || (B[key] = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]]); for (let c = 0; c < 3; c++) { const x = M.box[0][c] + at(3 * v + c) * M.box[1][c]; if (x < b[0][c]) b[0][c] = x; if (x > b[1][c]) b[1][c] = x; } }
    for (const key in B) { const [a, z] = B[key], r = x => Math.round(x) / 1000; (O[key] = O[key] || {})[w] = [r((a[0] + z[0]) / 2), r((a[1] + z[1]) / 2), r(z[2]), r(Math.max(z[0] - a[0], z[1] - a[1]))]; }
  }
  return { text: `const SEEN = ${JSON.stringify(Object.fromEntries(S.filter(k => O[k]).map(k => [k, O[k]])))};\n` };
})();
// the ways into the organs, a file each (ways/<organ>.js: SPEC.md, section 9), in the order the board lists them
const WAY_ORDER = ['brain', 'nose', 'heart', 'liver', 'muscle'], ways = fs.readdirSync(path.join(here, 'ways')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort((a, b) => (WAY_ORDER.indexOf(a) + 99) % 99 - (WAY_ORDER.indexOf(b) + 99) % 99);
// the sets, in the order the story shows them (tools/engine/SPEC.md, "One list of sets"): first the files that are not sets (the script's marks, the numbers, the tree of ways and the hand, the world, the light), then the sets
const SETS = ['way', 'data', fit, { text: fs.readFileSync(path.join(here, 'wings', 'outside.js'), 'utf8') }, 'tree', ...ways.map(k => ({ text: fs.readFileSync(path.join(here, 'ways', k + '.js'), 'utf8') })), seen,
  // (in their order; a line each, so that two who add one do not meet in the same line)
  'close',
  'hand',
  'world',
  'look',
  'order',
  'stalls',
  'links',
  'ladder',
  'tags',
  'trip',
  'hall',
  'shell',
  'organs',
  'organs_brain',
  'netmap',
  'netdata',
  'net_show',
  'net_kit',
  'net_map',
  'net_cells',
  'net_small',
  'net_card',
  'net_body',
];
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
// the wings, each a program of its own in wings/ (wings.mjs), and what the story knows of them before it fetches one
const { wingsOf, writeWings } = await import('./wings.mjs'), WINGS = await wingsOf({ here, root }), look = args.includes('--check'); SETS.splice(SETS.indexOf('trip'), 0, { text: WINGS.table }, 'wings');
if (!args.some(a => ['--full', '--sets', '--uses', '--where'].includes(a))) { const bad = writeWings(here, WINGS, look); if (look && bad.length) fail(`out of date: ${bad.join(' ')} (node packages/inside/src/build.mjs)`); }
// (slim: no comments in main.js; slices: each set built a short piece at a time while the loading card stands)
build({ src: here, sets: SETS, args, slim: true, slices: true });
