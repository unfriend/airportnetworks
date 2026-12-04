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
// the sets, in the order the story uses them (sets/<name>.js; a file of helpers the sets share goes first)
const SET_FILES = ['cell'];
// the cell map's model cell (sets/model.js: its lists, network, layout, shaders and scene, kept as the hand-written story had
// them, and pasted also by the pass story's build): from its line '// Spatial interactome data' to its end, inside a function
// of its own, SPATIAL_CELL(HOST), so its names (GL, buildScene ...) never meet the engine's; then the glue that says which
// moves have happened (SCEN, set by the story; isThere reads it) and what it returns. sets/cell.js makes the set of it.
const MODEL_FROM = /^\/\/ Spatial interactome data/m;
const MODEL_OUT = 'PLACES, MOVES, NET, A, CP, CELL, LAYOUT, POS, cpos, nodePos, latLonOf, PLACE_COL, placeCss, travelCurve, linkCurve, GL, ORGS, ' +
  'ORG_OF_PLACE, buildScene, setHighlight, setFocus, SIG, SIG_A, SIG_DOT, TRV, travelPoint, setActors, present, proteinReach, placeStats, ' +
  'bestPath, reachInfo, partnersByPlace, placeName, placeShort, matches, findProtein, wherePlaces, SCEN, isThere, mulberry, v3';
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
// (a helper's Node export, for testing it with node, goes: in the story it is a plain constant inside the closure)
const model = read('sets/model.js'), mAt = model.search(MODEL_FROM);
if (mAt < 0) fail('sets/model.js has no line starting "// Spatial interactome data".');
const modelFn = `// The cell map's model cell: sets/model.js from its line '// Spatial interactome data' on, unchanged (src/build.mjs)
const SPATIAL_CELL = function (HOST) {
${model.slice(mAt).trimEnd()}
// ---- glue (src/build.mjs): how far each move has gone, as the story last set it (isThere: is a copy there now?)
const SCEN = new Array(8).fill(0);
const isThere = c => present(c, SCEN);
return { ${MODEL_OUT} };
};

`;
const sets = modelFn + SET_FILES.map(f => read(`sets/${f}.js`).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
build({ src: here, sets, args });
