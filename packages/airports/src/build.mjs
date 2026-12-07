// Builds a story package's main.js (tools/packages/SPEC.md) from the app's kit (tools/engine/kit.js), the shared engine
// parts (tools/engine/) and the sets and engine files in this folder, as the built stories are made
// (docs/agents/stories.md). This folder is the package's src/: packages/<key>/src/build.mjs writes packages/<key>/main.js,
// with the key of packages/<key>/story.json.
// usage: node packages/<key>/src/build.mjs          -> writes packages/<key>/main.js
//        node packages/<key>/src/build.mjs --check  -> exits 1 if main.js is out of date, or if the program the shell puts
//                                                      together from it differs from the whole program
//        node packages/<key>/src/build.mjs --full <file> -> writes the whole program (as the shell puts it together) to <file>
//                                                      (- : to the standard output)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// v276, the pilot of the engine in the shell (docs/agents/shell.md, "Stories put together when they open"; story.json's
// engine: 1): main.js is the story's own code with its //#use lines left in and a line //#from <area> before each engine
// file's text; the shell puts the program together when the story opens (engine.js, HOST.engine.assemble, from
// tools/engine/late.mjs), so a change to a shared part reaches the story with no change to its files. The writing, the
// check and the proof are tools/engine/story.mjs's, shared by every story's build.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), ri = args.indexOf('--root');
const fail = m => { console.log(m); process.exit(1); };
// the sets, in the order the story uses them (sets/<name>.js; a file of helpers the sets share goes first)
const SET_FILES = ['globe'];
// the airports story's globe (sets/model.js: its data, network, maths, geometry, shaders, scene and search, kept as the
// hand-written story had them, and pasted also by the pass story's build and, in part, the exposome's): from its line
// 'const NET_B64=' to its end, inside a function of its own, AIRPORTS_GLOBE(HOST), so its names (GL, buildScene ...) never
// meet the engine's; then what it returns. sets/globe.js makes the set of it. Its graph maths (bfs, bestPath, connectivity,
// mulberry) are sets/netk.js (7 December 2026: on the shared NETK and MATHS, which engine/e1_head.js takes), pasted in
// place of model.js's line //@@GRAPH@@ (GRAPH_LINE); the protein story's and the pass story's builds paste sets/graph.js
// there instead (the same maths, the copy this story held until then: src/test-globe.mjs proves the two the same).
const MODEL_FROM = /^const NET_B64=/m, GRAPH_LINE = '//@@GRAPH@@\n';
const MODEL_OUT = 'NET, A, GL, buildScene, matches, findAirport, setHighlight, setClosedAttributes, setPathAttribute, arcPoints, tubeGeometry, ' +
  'mulberry, permutation, bfs, bestPath, connectivity, km, LIFT, D2R, STATS, HOP_DIST, COMM_NAMES, COMM_COLORS, INTER_COLOR, PATH_COL, PATH_A';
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
if (mAt < 0) fail('sets/model.js has no line starting "const NET_B64=".');
if (model.split(GRAPH_LINE).length !== 2) fail('sets/model.js has no line //@@GRAPH@@, or more than one: it is where sets/netk.js goes.');
const graph = read('sets/netk.js');
const modelFn = `// The airports story's globe: sets/model.js from its line 'const NET_B64=' on, sets/netk.js in place of its line
// //@@GRAPH@@, unchanged (src/build.mjs)
const AIRPORTS_GLOBE = function (HOST) {
${model.slice(mAt).replace(GRAPH_LINE, () => graph).trimEnd()}
return { ${MODEL_OUT} };
};

`;
const sets = modelFn + SET_FILES.map(f => read(`sets/${f}.js`).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
build({ src: here, sets, args });
