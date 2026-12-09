// Draw lab: its main.js, built as the template's (tools/packages/template/build.mjs), with three of the ppicell story's
// files read at build time by path (never copied, never changed), as Protein crowds reads them:
// packages/ppicell/src/sets/structs.js (PPI_STRUCTS: each molecule's coarse balls), balls.js (BALLS: the impostor
// material, BALLS.half) and crowd.js cut before its set (CROWD: the kinds, their shares and colours); and the five crowd
// models' titles, credits and radii from packages/ppicell/models/index.json (MOL_INFO in sets/mols.js; the models
// themselves are fetched from ppicell's package as it runs). The hidden balls scene (sets/hidden.js) also takes two of
// Protein crowds' files the same way: packages/crowds/src/sets/cull.js (CULL) and crowds.js cut before its set (CROWDS: its
// tile and its build). Rebuild after a change to any of them.
// usage: node packages/drawlab/src/build.mjs          -> writes packages/drawlab/main.js
//        node packages/drawlab/src/build.mjs --check  -> exits 1 if main.js is out of date (or if the program the shell puts
//                                                       together from it is not the whole program)
//        node packages/drawlab/src/build.mjs --full <file> -> writes the whole program to <file> (- : to the standard output)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// The writing, the check and the proof are tools/engine/story.mjs's, the end every story's build shares. The picture
// page, data/page.ktx2, is src/page.mjs's (its own --check).
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), ri = args.indexOf('--root');
const fail = m => { console.log(m); process.exit(1); };
// the sets, in the order the story uses them (sets/<name>.js; the helpers the sets share go first)
const SET_FILES = ['lab', 'balls', 'mols', 'labels', 'meshes', 'lines', 'points', 'pics', 'hidden'];
// ppicell's, pasted first (crowd.js only up to its set: CROWD, not SETS.crowd); then Protein crowds' (sets/hidden.js builds its
// bed as it does: CULL, and crowds.js up to its set, CROWDS)
const PPICELL = [['structs', null], ['balls', null], ['crowd', '\nSETS.crowd = function']];
const CROWDS_FILES = [['cull', null], ['crowds', '\nSETS.crowds = function']];
// the crowd's five models (MOL_INFO: [title, credit, radius in angstroms])
const KINDS = ['tub', 'gapdh', 'actin', 'cam', 'ubq'];
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build, use, useFile } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
// (each taken by use(), tools/engine/story.mjs's uses, which refuses a missing file or a cut whose marker moved; pasted with
// a line naming it, as text of the build's own)
const paste = (key, list) => list.map(([f, cut]) => `// ---- ${useFile(key + '/' + f).rel}${cut ? ' (up to its set)' : ''}, read at build time\n` +
  use(key + '/' + f, cut ? { upTo: cut } : {}).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
const pp = paste('ppicell', PPICELL) + paste('crowds', CROWDS_FILES);
const models = JSON.parse(use('ppicell/models/index.json')).models, info = {};
for (const k of KINDS) {
  const m = models.find(x => x.name === k);
  if (!m) fail(`ppicell's models/index.json has no ${k}.`);
  info[k] = [m.title, m.credit, m.radius];
}
const sets = pp + SET_FILES.map(f => read(`sets/${f}.js`).replace('/*@@MOL_INFO@@*/{}', () => JSON.stringify(info)).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
build({ src: here, sets, args });
