// Assembles packages/micro/main.js from the tour's kit (tools/engine/kit.js), the tour's body and tissue sets and the data, the
// organ models, sets and engine parts in this folder.
// usage (from the repository root): node packages/micro/src/build.mjs        -> writes packages/micro/main.js
//                                   node packages/micro/src/build.mjs --check -> exits 1 if packages/micro/main.js is out of date,
//                                     or (with story.json's engine) if the program the shell puts together from it is not the whole one
//                                   node packages/micro/src/build.mjs --full <file> -> the whole program (- : to the standard output)
// With story.json's engine, main.js is the story's own code, which the shell puts together with its shared parts when the
// story opens (docs/agents/shell.md, "Stories put together when they open"); without, the whole program. The writing, the
// check and the proof are tools/engine/story.mjs's, the end every story's build shares.
// After changing the figures' readings or the generator, first run node packages/micro/src/data/gen_data.mjs <graphml> (it writes
// sets/data.js).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../../packages/<key>/src/...' another story's shared set; this story's own
// from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the data and the organ models first, then the sets in the order the story uses them
const SET_FILES = ['sets/data', 'sets/organs', '../../packages/lbi/src/sets/body', '../../packages/lbi/src/sets/tissue', 'sets/slide', 'sets/atlas', 'sets/hier'];
const sets = SET_FILES.map(f => read(`${f}.js`).trimEnd() + '\n\n').join('');
build({ src: here, sets });
