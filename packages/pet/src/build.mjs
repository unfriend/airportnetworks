// Assembles packages/pet/main.js from the tour's kit (tools/engine/kit.js), the tour's PET body set (lbi/body), the microanatomy
// story's 3D organs (micro/organs) and the data, organ icons, sets and engine parts in this folder.
// usage (from the repository root): node packages/pet/src/build.mjs        -> writes packages/pet/main.js
//                                   node packages/pet/src/build.mjs --check -> exits 1 if packages/pet/main.js is out of date
//                                   node packages/pet/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
// After changing the figures' readings or the generator, first run node packages/pet/src/data/gen_data.mjs (it writes sets/data.js).
import { build } from '../../../tools/engine/story.mjs';
// the data, the organ icons and the microanatomy story's 3D organs (micro/organs: ORGAN3D, for the vision row's network;
// cut before its harness gallery, which would be a second SETS.organs) first, then the sets in the order the story uses
// them (lbi/body: the tour's PET scan); 'micro/organs' and 'lbi/body' are other stories' sets (uses: tools/engine/story.mjs)
const GALLERY = "\n// the harness's gallery of the models";
build({ src: import.meta.url, sets: ['data', 'icons', { use: 'micro/organs', upTo: GALLERY }, 'scan', 'lbi/body', 'organs', 'liver'] });
