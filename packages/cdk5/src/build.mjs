// Assembles packages/cdk5/main.js from the tour's kit (tools/engine/kit.js), the data (sets/data.js, written by
// data/gen_data.py from the Menche lab's CDK5_data repository), its decoders (sets/cdata.js), the story's palette
// (sets/look.js), the tissue topology story's look (packages/topo/src/sets/look.js, unchanged), the proteins' balls
// (sets/balls.js, written by data/gen_balls.py), the ppicell story's BALLS (packages/ppicell/src/sets/balls.js, read at
// build time by path, never copied or changed: the points' scale, BALLS.half, as the crowds story pastes it) and their
// drawer (sets/pballs.js), the sets and the engine parts in this folder (with the shared engine parts of tools/engine/).
// usage (from the repository root): node packages/cdk5/src/build.mjs        -> writes packages/cdk5/main.js
//                                   node packages/cdk5/src/build.mjs --check -> exits 1 if packages/cdk5/main.js is out of date
//                                   node packages/cdk5/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
// Check the data and its decoders first with node packages/cdk5/src/test-data.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a shared source, '/<path from the repository root>'; this story's own from here)
const src = f => (f.startsWith('/') ? path.join(root, f) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the data, its decoders and the looks first, then the sets in the order the story uses them
const SET_FILES = ['sets/data', 'sets/cdata', 'sets/look', '/packages/topo/src/sets/look', 'sets/balls', '/packages/ppicell/src/sets/balls', 'sets/pballs', 'sets/net', 'sets/core'];
// (the decoders' Node export goes: in the story they are a plain constant inside the closure)
const sets = SET_FILES.map(f => read(`${f}.js`).replace(/^if \(typeof module !== 'undefined'\) module\.exports = \w+;\n/m, '').trimEnd() + '\n\n').join('');
build({ src: here, sets });
