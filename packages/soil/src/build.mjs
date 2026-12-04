// Assembles packages/soil/main.js from the tour's kit (tools/engine/kit.js), the data (sets/data.js, written by
// data/gen_data.py from the authors' field trial), its decoders (sets/sdata.js), the story's palette (sets/look.js), the
// tissue topology story's look (packages/topo/src/sets/look.js, unchanged), the tour's web set (packages/lbi/src/sets/web.js,
// unchanged: only its globe is used), the sets and the engine parts in this folder.
// usage (from the repository root): node packages/soil/src/build.mjs        -> writes packages/soil/main.js
//                                   node packages/soil/src/build.mjs --check -> exits 1 if packages/soil/main.js is out of date,
//                                     or (with story.json's engine) if the program the shell puts together from it is not the whole one
//                                   node packages/soil/src/build.mjs --full <file> -> the whole program (- : to the standard output)
// With story.json's engine, main.js is the story's own code, which the shell puts together with its shared parts when the
// story opens (docs/agents/shell.md, "Stories put together when they open"); without, the whole program. The writing, the
// check and the proof are tools/engine/story.mjs's, the end every story's build shares.
// Check the data and its decoders first with node packages/soil/src/test-data.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../../packages/<key>/src/...' another story's shared set; this story's own
// from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the data, its decoders and the looks first, then the globe, then the sets in the order the story uses them
const SET_FILES = ['sets/data', 'sets/sdata', 'sets/look', '../../packages/topo/src/sets/look', '../../packages/lbi/src/sets/web', 'sets/soil', 'sets/field', 'sets/net'];
// (the decoders' Node export goes: in the story they are a plain constant inside the closure)
const sets = SET_FILES.map(f => read(`${f}.js`).replace("if (typeof module !== 'undefined') module.exports = SDATA;\n", '').trimEnd() + '\n\n').join('');
build({ src: here, sets });
