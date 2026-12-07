// Assembles packages/ovary/main.js from the tour's kit (tools/engine/kit.js), the data and shared look, the tour's body set
// (unchanged), the sets and the engine parts in this folder.
// usage (from the repository root): node packages/ovary/src/build.mjs        -> writes packages/ovary/main.js
//                                   node packages/ovary/src/build.mjs --check -> exits 1 if packages/ovary/main.js is out of date,
//                                     or (with story.json's engine) if the program the shell puts together from it is not the whole one
//                                   node packages/ovary/src/build.mjs --full <file> -> the whole program (- : to the standard output)
// With story.json's engine, main.js is the story's own code, which the shell puts together with its shared parts when the
// story opens (docs/agents/shell.md, "Stories put together when they open"); without, the whole program. The writing, the
// check and the proof are tools/engine/story.mjs's, the end every story's build shares.
// After changing the figures' readings or the generator, first run node packages/ovary/src/data/gen_data.mjs (it writes
// sets/data.js).
import { build } from '../../../tools/engine/story.mjs';
// the data and the shared look (OVARY_TREND, OVARY_LOOK) first, then the sets in the order the story uses them ('lbi/body':
// the tour's, uses: tools/engine/story.mjs)
build({ src: import.meta.url, sets: ['data', 'look', 'lbi/body', 'organ', 'section', 'charts'] });
