// Assembles packages/topo/main.js from the tour's kit (tools/engine/kit.js), the data (sets/data.js, written by
// data/gen_data.py from the authors' topocyte run), its decoders (sets/tdata.js), the shared look (sets/look.js), the
// tour's body set, the microanatomy story's organ models, the sets and the engine parts in this folder.
// usage (from the repository root): node packages/topo/src/build.mjs        -> writes packages/topo/main.js
//                                   node packages/topo/src/build.mjs --check -> exits 1 if packages/topo/main.js is out of date,
//                                     or (with story.json's engine) if the program the shell puts together from it is not the whole one
//                                   node packages/topo/src/build.mjs --full <file> -> the whole program (- : to the standard output)
// With story.json's engine, main.js is the story's own code, which the shell puts together with its shared parts when the
// story opens (docs/agents/shell.md, "Stories put together when they open"); without, the whole program. The writing, the
// check and the proof are tools/engine/story.mjs's, the end every story's build shares.
// Check the data and its decoders first with node packages/topo/src/test-data.mjs.
import { build } from '../../../tools/engine/story.mjs';
// the data, its decoders and the look first, then the body and the organ models ('lbi/body', 'micro/organs': other stories'
// sets, uses: tools/engine/story.mjs; micro's whole, its harness gallery too), then the sets in the order the story uses
// them (the decoders' Node export goes: in the story they are a plain constant inside the closure)
build({ src: import.meta.url, sets: ['data', 'tdata', 'look', 'lbi/body', 'micro/organs', 'slide', 'map', 'tower', 'cohort'] });
