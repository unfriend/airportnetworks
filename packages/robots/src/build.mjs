// Assembles packages/robots/main.js from the tour's kit (tools/engine/kit.js) and the set and engine parts in this folder.
// usage (from the repository root): node packages/robots/src/build.mjs        -> writes packages/robots/main.js
//                                   node packages/robots/src/build.mjs --check -> exits 1 if packages/robots/main.js is out of date
//                                   node packages/robots/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../engine/kit.js' the shared kit, '../../packages/<key>/src/...' another
// story's shared set; this story's own from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
const SET_FILES = ['robots'];
const sets = SET_FILES.map(f => read(`sets/${f}.js`).trimEnd() + '\n\n').join('');
build({ src: here, sets });
