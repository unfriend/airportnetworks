// Builds a story package's main.js (tools/packages/SPEC.md) from the app's kit (tools/engine/kit.js), the shared engine
// parts (tools/engine/) and the sets and engine files in this folder, as the built stories are made
// (docs/agents/stories.md). This folder is the package's src/: packages/<key>/src/build.mjs writes packages/<key>/main.js,
// with the key of packages/<key>/story.json.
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
// the sets, in the order the story shows them, said once: the build writes the story's SET_ORDER from this list (each
// SETS.<name> its files define, in this order: tools/engine/SPEC.md, "One list of sets"), and SCENES may name only these.
// 'name' is this story's sets/<name>.js (a file of helpers the sets share goes first; its Node export line goes, in the
// story it is a plain constant inside the closure), '<key>/<set>' another story's set taken as it is, 'lbi/body' for lbi's
// src/sets/body.js (uses: tools/packages/AUTHORING.md; tools/engine/SPEC.md); 'data' is the story's data and the numbers it
// quotes (sets/data.js, a file that is not a set: first)
// Here: the trial's numbers as the story Holding on to nitrogen has them (soil/data, soil/sdata: taken as they are, nothing is worked out anew), the way of the view (way, written by
// src/score.mjs) and the one world it goes through (world), the numbers the story quotes (data), the light and materials (look), shapes (forms), the model files' reader (models), the page's camera
// effects (lens); then the way's own instrument (trip), the hour and the weather (sky), the painter of the horizon (skyline) and the places, from the largest to the smallest; then what only explore mode shows on the field (samples, sketch); last the one atom that goes through them all.
const SETS = ['soil/data', 'soil/sdata', 'way', 'world', 'data', 'look', 'forms', 'models', 'lens', 'trip', 'sky', 'skyline', 'land', 'field', 'trial', 'dunes', 'ground', 'root', 'crumbs', 'microbes', 'enzyme-data', 'enzyme', 'cell', 'lights', 'samples', 'sketch', 'sack', 'atom'];
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build, setsText } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href), { slices } = await import('./slices.mjs');
// (engine/e1_head.js opens a bracket that engine/e7_app.js closes; the tools' set program ends in the engine's own way, without one)
if (args.includes('--sets') && !args.includes('--list')) process.on('exit', () => {
  const at = args[args.indexOf('--sets') + 1], f = at && !at.startsWith('--') ? path.resolve(at) : path.join(here, 'shots', 'set-program.js');
  if (fs.existsSync(f)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^(HOST\.register\('[^']+', )\((?=function)/m, '$1'));
});
// (each set's function cut into short pieces for the load, src/slices.mjs; as written for the tools, --sets, which build a set in one go)
build({ src: here, sets: args.includes('--sets') ? SETS : SETS.map(s => ({ text: slices(setsText(here, [s])) })), args, slim: true });
