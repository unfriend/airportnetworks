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
import { build } from '../../../tools/engine/story.mjs';
// the data, its decoders and the looks first ('topo/look'), then the sets in the order the story uses them ('ppicell/balls':
// uses, tools/engine/story.mjs; the decoders' Node export goes: in the story they are a plain constant inside the closure)
build({ src: import.meta.url, sets: ['data', 'cdata', 'look', 'topo/look', 'balls', 'ppicell/balls', 'pballs', 'net', 'core'] });
