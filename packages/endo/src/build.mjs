// Assembles packages/endo/main.js from the tour's kit (tools/engine/kit.js), the muscle story's motor set and the data, sets
// and engine parts in this folder.
// usage (from the repository root): node packages/endo/src/build.mjs        -> writes packages/endo/main.js
//                                   node packages/endo/src/build.mjs --check -> exits 1 if packages/endo/main.js is out of date
//                                   node packages/endo/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
// After a new run of the analysis, first run packages/endo/src/data/gen_data.py (it writes sets/data.js).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../engine/kit.js' the shared kit, '../../packages/<key>/src/...' another
// story's shared set; this story's own from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the data first, then the sets in the order the story uses them (motor: the muscle story's, for the dive in)
const SET_FILES = ['sets/data', '../../packages/nmd/src/sets/motor', 'sets/syn', 'sets/net', 'sets/tree'];
// the motor set reads only the muscle story's disease groups (name, short name, colour, site): pass those, not its data
const nmd = new Function(read('../../packages/nmd/src/sets/data.js') + '\nreturn NMD_DATA;')();
const shim = '// the muscle story\'s disease groups, for its motor set\nconst NMD_DATA = ' +
  JSON.stringify({ groups: nmd.groups.map(g => ({ name: g.name, short: g.short, col: g.col, site: g.site })) }) + ';\n\n';
const sets = shim + SET_FILES.map(f => read(`${f}.js`).trimEnd() + '\n\n').join('');
build({ src: here, sets });
