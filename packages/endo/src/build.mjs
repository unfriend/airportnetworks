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
import { build, use } from '../../../tools/engine/story.mjs';
// the motor set reads only the muscle story's disease groups (name, short name, colour, site): pass those, not its data
// (a value read from nmd/data by use(), and pasted as text of the build's own: the escape, tools/engine/SPEC.md, "uses")
const nmd = new Function(use('nmd/data') + '\nreturn NMD_DATA;')();
const shim = '// the muscle story\'s disease groups, for its motor set\nconst NMD_DATA = ' +
  JSON.stringify({ groups: nmd.groups.map(g => ({ name: g.name, short: g.short, col: g.col, site: g.site })) }) + ';\n\n';
// the data first, then the sets in the order the story uses them ('nmd/motor': the muscle story's, for the dive in)
build({ src: import.meta.url, sets: [{ text: shim }, 'data', 'nmd/motor', 'syn', 'net', 'tree'] });
