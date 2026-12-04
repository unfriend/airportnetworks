// Assembles packages/mutation/main.js from the tour's kit (tools/engine/kit.js), the maths (sets/mmath.js), the poster's numbers
// (sets/data.js), the shared look (sets/look.js), the sets and the engine parts in this folder.
// usage (from the repository root): node packages/mutation/src/build.mjs        -> writes packages/mutation/main.js
//                                   node packages/mutation/src/build.mjs --check -> exits 1 if packages/mutation/main.js is out of date,
//                                     or (with story.json's engine) if the program the shell puts together from it is not the whole one
//                                   node packages/mutation/src/build.mjs --full <file> -> the whole program (- : to the standard output)
// With story.json's engine, main.js is the story's own code, which the shell puts together with its shared parts when the
// story opens (docs/agents/shell.md, "Stories put together when they open"); without, the whole program. The writing, the
// check and the proof are tools/engine/story.mjs's, the end every story's build shares.
// Check the maths first with node packages/mutation/src/test-mmath.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../../packages/<key>/src/...' another story's shared set; this story's own
// from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the maths, the data and the look first, then the sets in the order the story uses them
const SET_FILES = ['sets/mmath', 'sets/data', 'sets/look', 'sets/letters', 'sets/tree', 'sets/rule', 'sets/stem'];
// (the maths module's Node export goes: in the story it is a plain constant inside the closure)
const sets = SET_FILES.map(f => read(`${f}.js`).replace("if (typeof module !== 'undefined') module.exports = MMATH;\n", '').trimEnd() + '\n\n').join('');
build({ src: here, sets });
