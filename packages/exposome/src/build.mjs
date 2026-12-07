// Invisible threads (the exposome story): its main.js, built as the template's (tools/packages/template/build.mjs) with
// the generated data (sets/data.js: src/data/gen_data.py), its accessor (sets/xdata.js) and both builders' files.
// Builds a story package's main.js (tools/packages/SPEC.md) from the app's kit (tools/engine/kit.js), the shared engine
// parts (tools/engine/) and the sets and engine files in this folder, as the built stories are made
// (docs/agents/stories.md). This folder is the package's src/: packages/<key>/src/build.mjs writes packages/<key>/main.js,
// with the key of packages/<key>/story.json.
// It also reads packages/ppicell/src/sets/cell.js (the model cell's skins) at build time, by use() (tools/engine/story.mjs's
// uses), cut by src/c-cut.mjs: rebuild after a change to it (tools/engine/all.mjs and the relay's --build find it in the
// who-takes-what table, tools/engine/uses.mjs). Its globe is the shared parts' (@globe-look, engine/e2_scene.js; until 7
// December 2026 cut from packages/airports/src/sets/model.js).
// usage: node packages/<key>/src/build.mjs          -> writes packages/<key>/main.js
//        node packages/<key>/src/build.mjs --check  -> exits 1 if main.js is out of date (with story.json's engine: or if the
//                                                      program the shell puts together from it is not the whole program)
//        node packages/<key>/src/build.mjs --full <file> -> writes the whole program to <file> (- : to the standard output)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// With story.json's engine (v276; docs/agents/shell.md, "Stories put together when they open") main.js is the story's own
// code, which the shell puts together with its shared parts when the story opens: a change to a part reaches it with no
// build. Without, main.js holds everything, and the app's later changes reach it only when it is built again. The writing,
// the check and the proof are tools/engine/story.mjs's, the end every story's build shares.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), ri = args.indexOf('--root');
const fail = m => { console.log(m); process.exit(1); };
// the sets, in the order the story uses them (sets/<name>.js; a file of helpers the sets share goes first)
const SET_FILES = ['data', 'xdata', 'look', 'near', 'cloud', 'pair', 'clot', 'cell', 'ppi', 'globe'];
// (each builder's files beside the frame: B's e3b/e4b/e6b_substances, C's e3c/e4c/e6c_world; src/SPEC.md, "Who owns what")
const ENGINE = ['e2_scene', 'e3_story', 'e3b_substances', 'e3c_world', 'e4b_substances', 'e4c_world', 'e4_explore', 'e5_xr', 'e6_panels', 'e6b_substances', 'e6c_world', 'e7_app'];
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build, use, useFile } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
// (the cut first, as text of the build's own; then the sets, each helper's Node export gone: in the story it is a plain
// constant inside the closure)
const cut = (await import(pathToFileURL(path.join(here, 'c-cut.mjs')).href)).cuts(use, useFile);
build({ src: here, sets: [{ text: cut }, ...SET_FILES], engine: ENGINE, args });
