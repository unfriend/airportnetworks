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
import { build } from '../../../tools/engine/story.mjs';
// the data, its decoders and the looks first ('topo/look': the tissue topology story's), then the globe ('lbi/web': the
// tour's; both uses, tools/engine/story.mjs), then the sets in the order the story uses them (the decoders' Node export
// goes: in the story they are a plain constant inside the closure)
build({ src: import.meta.url, sets: ['data', 'sdata', 'look', 'topo/look', 'lbi/web', 'soil', 'field', 'net'] });
