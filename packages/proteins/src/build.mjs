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
// the protein story's model (sets/model.js: its network, maths, shaders and scene, kept as the hand-written story had them):
// from its line '// Curated, illustrative' to its end, inside a function of its own, PROTEINS_CELL(HOST), so its names (GL,
// buildScene, $ ...) never meet the engine's; then what it returns. sets/cell.js makes the set of it. Its graph maths (bfs,
// bestPath, connectivity, mulberry) are the airports story's packages/airports/src/sets/graph.js (the same text both
// models held until 7 December 2026), taken by use('airports/graph') and pasted in place of model.js's line //@@GRAPH@@.
const MODEL_FROM = /^\/\/ Curated, illustrative/m, GRAPH_LINE = '//@@GRAPH@@\n';
const MODEL_OUT = 'PPI, NET, A, COMM_NAMES, COMM_COLORS, INTER_COLOR, STATS, bfs, bestPath, connectivity, mulberry, permutation, nodePos, ' +
  'GL, buildScene, setHighlight, setClosedAttributes, setPathAttribute, setFocusSet';
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build, use } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
// (a helper's Node export, for testing it with node, goes: in the story it is a plain constant inside the closure)
const model = read('sets/model.js'), mAt = model.search(MODEL_FROM);
if (mAt < 0) fail('sets/model.js has no line starting "// Curated, illustrative".');
if (model.split(GRAPH_LINE).length !== 2) fail('sets/model.js has no line //@@GRAPH@@, or more than one: it is where the airports story\'s sets/graph.js goes.');
const graph = use('airports/graph');
const modelFn = `// The protein story's model: sets/model.js from its line '// Curated, illustrative' on, the airports story's
// sets/graph.js in place of its line //@@GRAPH@@, unchanged (src/build.mjs)
const PROTEINS_CELL = function (HOST) {
${model.slice(mAt).replace(GRAPH_LINE, () => graph).trimEnd()}
return { ${MODEL_OUT} };
};

`;
const sets = modelFn + SET_FILES.map(f => read(`sets/${f}.js`).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
build({ src: here, sets, args });
