// Assembles packages/nmd/main.js from the tour's kit (tools/engine/kit.js) and the data, sets and engine parts in this folder.
// usage (from the repository root): node packages/nmd/src/build.mjs        -> writes packages/nmd/main.js
//                                   node packages/nmd/src/build.mjs --check -> exits 1 if packages/nmd/main.js is out of date
//                                   node packages/nmd/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
// After the authors' files change, first run node packages/nmd/src/data/gen_data.mjs <their folder> (it writes sets/data.js).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../engine/kit.js' the shared kit, '../../packages/<key>/src/...' another
// story's shared set; this story's own from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the data first, then the sets in the order the story uses them
const SET_FILES = ['data', 'tower', 'motor', 'hpc'];
const sets = SET_FILES.map(f => read(`sets/${f}.js`).trimEnd() + '\n\n').join('');
build({ src: here, sets });
