// Builds a story package's main.js (tools/packages/SPEC.md) from the app's kit (tools/engine/kit.js), the shared engine
// parts (tools/engine/) and the sets and engine files in this folder, as the built stories are made
// (docs/agents/stories.md). This folder is the package's src/: packages/<key>/src/build.mjs writes packages/<key>/main.js,
// with the key of packages/<key>/story.json.
// usage: node packages/<key>/src/build.mjs          -> writes packages/<key>/main.js
//        node packages/<key>/src/build.mjs --check  -> exits 1 if main.js is out of date, or if the program the shell puts
//                                                      together from it differs from what the old build wrote
//        node packages/<key>/src/build.mjs --full <file> -> writes the whole program (as the shell puts it together) to <file>
//                                                      (- : to the standard output)
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// v276, the pilot of the engine in the shell (docs/agents/shell.md, "Stories put together when they open"; story.json's
// engine: 1): main.js is the story's own code with its //#use lines left in and a line //#from <area> before each engine
// file's text; the shell puts the program together when the story opens (engine.js, HOST.engine.assemble, from
// tools/engine/late.mjs), so a change to a shared part reaches the story with no change to its files. The program it puts
// together is, byte for byte, the main.js this build wrote before (made here as before, the `full` text below): --check
// proves it with late.mjs's assemble on the sources' parts and with engine.js's own.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), pkg = path.join(here, '..');
const args = process.argv.slice(2), check = args.includes('--check'), ri = args.indexOf('--root'), fi = args.indexOf('--full');
const fail = m => { console.log(m); process.exit(1); };
// the sets, in the order the story uses them (sets/<name>.js; a file of helpers the sets share goes first)
const SET_FILES = ['globe'];
// the airports story's globe (sets/model.js: its data, network, maths, geometry, shaders, scene and search, kept as the
// hand-written story had them, and pasted also by the pass story's build and, in part, the exposome's): from its line
// 'const NET_B64=' to its end, inside a function of its own, AIRPORTS_GLOBE(HOST), so its names (GL, buildScene ...) never
// meet the engine's; then what it returns. sets/globe.js makes the set of it.
const MODEL_FROM = /^const NET_B64=/m;
const MODEL_OUT = 'NET, A, GL, buildScene, matches, findAirport, setHighlight, setClosedAttributes, setPathAttribute, arcPoints, tubeGeometry, ' +
  'mulberry, permutation, bfs, bestPath, connectivity, km, LIFT, D2R, STATS, HOP_DIST, COMM_NAMES, COMM_COLORS, INTER_COLOR, PATH_COL, PATH_A';
const ENGINE = ['e2_scene', 'e3_story', 'e4_explore', 'e5_xr', 'e6_panels', 'e7_app'];
// the app's folder: --root, or the first folder up from here that holds tools/engine/parts.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'parts.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/parts.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { expand } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'parts.mjs')).href);
const { assemble } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'late.mjs')).href);
const { packed } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'pack.mjs')).href);
// the key: story.json's, beside this folder (tools/packages/template has none: copy it to packages/<key>/src/ first)
let sj;
try { sj = JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8').replace(/^﻿/, '')); }
catch (e) { fail(`No story.json in ${pkg}: copy this folder to packages/<key>/src/ and write packages/<key>/story.json first (tools/packages/SPEC.md).`); }
const KEY = sj && sj.key;
if (!/^[a-z][a-z0-9-]{1,30}$/.test(KEY || '')) fail('story.json\'s key is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or -.');
if (path.basename(pkg) !== KEY) fail(`story.json's key is ${KEY}, but its folder is ${path.basename(pkg)}.`);
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
const kit = fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8')
  .replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
  .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
// (a helper's Node export, for testing it with node, goes: in the story it is a plain constant inside the closure)
const model = read('sets/model.js'), mAt = model.search(MODEL_FROM);
if (mAt < 0) fail('sets/model.js has no line starting "const NET_B64=".');
const modelFn = `// The airports story's globe: sets/model.js from its line 'const NET_B64=' on, unchanged (src/build.mjs)
const AIRPORTS_GLOBE = function (HOST) {
${model.slice(mAt).trimEnd()}
return { ${MODEL_OUT} };
};

`;
const sets = modelFn + SET_FILES.map(f => read(`sets/${f}.js`).replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '').trimEnd() + '\n\n').join('');
// the whole program, as the build wrote it before v276 (the parts and the kit pasted): what the shell must put together
let full = expand(read('engine/e1_head.js'), 'e1_head').split('@@KEY@@').join(KEY).replace('//@@KIT@@\n', () => kit).replace('//@@SETS@@\n', () => sets);
for (const f of ENGINE) full += expand(read(`engine/${f}.js`), f);
// main.js: the story's own code, its //#use lines left in, each engine file after a line //#from <its area>
let out = '//#from e1_head\n' + read('engine/e1_head.js').split('@@KEY@@').join(KEY).replace('//@@SETS@@\n', () => sets);
for (const f of ENGINE) out += `//#from ${f}\n` + read(`engine/${f}.js`);
const target = path.join(pkg, 'main.js'), name = `packages/${KEY}/main.js`;
if (fi >= 0 && args[fi + 1] === '-') { fs.writeSync(1, full); process.exit(0); }   // (--full -: to the standard output, for a test)
if (fi >= 0) {
  const f = path.resolve(args[fi + 1] || 'full.js');
  fs.writeFileSync(f, full);
  console.log(`wrote the whole program of ${KEY} to ${f} (${full.length} characters)`);
  process.exit(0);
}
if (check) {
  let bad = 0;
  const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === out;
  console.log(same ? `${name} is up to date` : `${name} is out of date: run node packages/${KEY}/src/build.mjs`);
  if (!same) bad++;
  // the two ways must agree: assemble (tools/engine/late.mjs) on the sources' parts, and the shell's engine.js as it is
  const P = packed();
  let a1 = null, a2 = null;
  try { a1 = assemble(out, P.parts, P.kit); } catch (e) { console.log(`assemble failed on ${name}: ${e.message}`); }
  if (a1 !== null && a1 !== full) { bad++; console.log(`assemble(${name}) differs from the program the build pastes (${a1.length} against ${full.length} characters)`); }
  const ef = path.join(root, 'engine.js');
  if (!fs.existsSync(ef)) { bad++; console.log('no engine.js: run node tools/engine/pack.mjs'); }
  else {
    const ctx = { HOST: {} };
    try { vm.runInNewContext(fs.readFileSync(ef, 'utf8'), ctx, { filename: 'engine.js' }); const E = ctx.HOST.engine; a2 = E.assemble(out, E.parts, E.kit); }
    catch (e) { console.log(`engine.js could not put ${name} together: ${e.message}`); }
    if (a2 !== full) { bad++; console.log(`engine.js puts ${name} together differently from the build (run node tools/engine/pack.mjs)`); }
  }
  if (a1 === null) bad++;
  if (a1 === full && a2 === full) console.log(`${name} put together (late.mjs and engine.js) is the whole program byte for byte (${full.length} characters)`);
  process.exit(bad ? 1 : 0);
}
fs.writeFileSync(target, out);
console.log(`wrote ${name} (${(out.length / 1024).toFixed(0)} KB, ${(full.length / 1024).toFixed(0)} KB put together); then node tools/packages/scan.mjs`);
