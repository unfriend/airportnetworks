// Protein crowds: its main.js, built as the template's (tools/packages/template/build.mjs), with three of the ppicell
// story's files read at build time by path (never copied, never changed): packages/ppicell/src/sets/structs.js
// (PPI_STRUCTS: each molecule's coarse balls), balls.js (BALLS: the points' scale, BALLS.half) and crowd.js cut before
// its set (CROWD: the kinds, their shares and colours, the cube's side). Rebuild after a change to any of them.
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
const SET_FILES = ['cull', 'crowds'];
// ppicell's, pasted first (crowd.js only up to its set: CROWD, not SETS.crowd)
const PPICELL = [['structs', null], ['balls', null], ['crowd', '\nSETS.crowd = function']];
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
const pp = PPICELL.map(([f, cut]) => {
  const p = path.join(root, 'packages', 'ppicell', 'src', 'sets', f + '.js');
  if (!fs.existsSync(p)) fail(`No ${p}: this package reads ppicell's ${f}.js at build time.`);
  let t = fs.readFileSync(p, 'utf8');
  if (cut) { const i = t.indexOf(cut); if (i < 0) fail(`ppicell's ${f}.js has no line ${JSON.stringify(cut.trim())} to cut it at.`); t = t.slice(0, i); }
  return `// ---- packages/ppicell/src/sets/${f}.js${cut ? ' (up to its set)' : ''}, read at build time\n` + t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n';
}).join('');
const sets = pp + SET_FILES.map(f => read(`sets/${f}.js`).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
build({ src: here, sets, args });
