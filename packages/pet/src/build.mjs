// Assembles packages/pet/main.js from the tour's kit (tools/engine/kit.js), the tour's PET body set, the microanatomy story's
// 3D organs (packages/micro/src/sets/organs.js) and the data, organ icons, sets and engine parts in this folder.
// usage (from the repository root): node packages/pet/src/build.mjs        -> writes packages/pet/main.js
//                                   node packages/pet/src/build.mjs --check -> exits 1 if packages/pet/main.js is out of date
//                                   node packages/pet/src/build.mjs --full <file> -> the whole program to <file>
// main.js is the story's own code, which the shell puts together with its shared parts and the kit when the story opens
// (story.json's engine; docs/agents/shell.md, "Stories put together when they open"): a change to a part reaches it with no
// build. Writing it, --check (which also proves the program put together is the whole program) and --full are
// tools/engine/story.mjs's, the end every story's build shares.
// After changing the figures' readings or the generator, first run node packages/pet/src/data/gen_data.mjs (it writes sets/data.js).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from '../../../tools/engine/story.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..');
// (a path starting '../' is read from tools/: '../engine/kit.js' the shared kit, '../../packages/<key>/src/...' another
// story's shared set; this story's own from here)
const src = f => (f.startsWith('../') ? path.join(root, 'tools', f.slice(3)) : path.join(here, f));
const read = f => fs.readFileSync(src(f), 'utf8');
// the data, the organ icons and the microanatomy story's 3D organs (ORGAN3D, for the vision row's network; without its
// harness gallery, which would be a second SETS.organs) first, then the sets in the order the story uses them (body:
// the tour's PET scan)
const SET_FILES = ['sets/data', 'sets/icons', '../../packages/micro/src/sets/organs', 'sets/scan', '../../packages/lbi/src/sets/body', 'sets/organs', 'sets/liver'];
const GALLERY = "\n// the harness's gallery of the models";
const cutGallery = (f, t) => {
  if (f !== '../../packages/micro/src/sets/organs') return t;
  const i = t.indexOf(GALLERY);
  if (i < 0) throw new Error('packages/micro/src/sets/organs.js: the gallery\'s marker moved');
  return t.slice(0, i + 1);
};
const sets = SET_FILES.map(f => cutGallery(f, read(`${f}.js`)).trimEnd() + '\n\n').join('');
build({ src: here, sets });
