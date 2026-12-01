// One thread (the zoom story): its main.js, built as the template's (tools/packages/template/build.mjs) from the app's kit
// (tools/engine/kit.js), the shared engine parts (tools/engine/), other stories' sets pasted unchanged (REUSE, below) and
// the sets and engine files in this folder. The contract the sets keep is src/SPEC.md.
// REUSE: each file is pasted unchanged, by path, inside a function of its own (its SETS and its top-level names never
// meet this story's), called once when a set first asks for it (ZUSE_<NAME>()): rebuild this story after any of them
// changes. micro's organs.js loses its harness gallery (as packages/pet/src/build.mjs cuts it).
// usage: node packages/zoom/src/build.mjs            -> writes packages/zoom/main.js
//        node packages/zoom/src/build.mjs --check    -> exits 1 if main.js is out of date
//        node packages/zoom/src/build.mjs --harness  -> writes src/shots/bundle.js (the kit, REUSE and the sets alone,
//                                                       for src/harness.html; git-ignored) and not main.js
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// The built main.js holds everything it needs: the app's later changes to the engine reach it only when it is built again.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), pkg = path.join(here, '..');
const args = process.argv.slice(2), check = args.includes('--check'), harness = args.includes('--harness'), ri = args.indexOf('--root');
const fail = m => { console.log(m); process.exit(1); };
// the sets, in the order the story uses them: the numbers and the zoom's helpers first (sets/<name>.js)
const SET_FILES = ['facts', 'zoom', 'thread', 'earth', 'city', 'person', 'liver', 'tissue', 'cell', 'mito', 'atp', 'nucleus', 'chromatin', 'gene', 'trip'];
const ENGINE = ['e2_scene', 'e3_story', 'e4_explore', 'e5_xr', 'e6_panels', 'e7_app'];
// other stories' files, pasted unchanged (src/SPEC.md, "Reuse"): name, the files (from the app's folder), what the
// function gives back
const PP = f => `packages/ppicell/src/sets/${f}.js`;
const REUSE = [
  { name: 'LBI_WEB', files: ['packages/lbi/src/sets/web.js'], give: 'SETS' },
  { name: 'LBI_BODY', files: ['packages/lbi/src/sets/body.js'], give: 'SETS' },
  { name: 'LBI_ATP', files: ['packages/lbi/src/sets/atp.js'], give: 'SETS' },
  { name: 'LBI_DNA', files: ['packages/lbi/src/sets/dna.js'], give: 'SETS' },
  { name: 'MICRO_ORGANS', files: ['packages/micro/src/sets/organs.js'], give: 'ORGAN3D', cut: "\n// the harness's gallery of the models" },
  { name: 'PPICELL', files: ['data', 'pdata', 'sides', 'psides', 'pnet', 'pathways', 'cell'].map(PP), give: '{ SETS, PPI_DATA, PDATA, PSIDES, PNET, PATHWAYS, PATHWAY_MIN }' },
];
// the app's folder: --root, or the first folder up from here that holds tools/engine/parts.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'parts.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/parts.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { expand } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'parts.mjs')).href);
// the key: story.json's, beside this folder
let sj;
try { sj = JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8').replace(/^﻿/, '')); }
catch (e) { fail(`No story.json in ${pkg}: write packages/<key>/story.json first (tools/packages/SPEC.md).`); }
const KEY = sj && sj.key;
if (!/^[a-z][a-z0-9-]{1,30}$/.test(KEY || '')) fail('story.json\'s key is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or -.');
if (path.basename(pkg) !== KEY) fail(`story.json's key is ${KEY}, but its folder is ${path.basename(pkg)}.`);
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
const noExport = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '');
const kit = fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8')
  .replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
  .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
const reuse = '// ================================================================= REUSE ==\n' +
  '// Other stories\' files, each pasted unchanged by src/build.mjs inside a function of its own, run once when first asked\n' +
  '// for (src/SPEC.md, "Reuse"): never edit them here.\nconst zOnce = f => { let v; return () => v || (v = f()); };\n' +
  REUSE.map(r => {
    const body = r.files.map(f => {
      let t = fs.readFileSync(path.join(root, f), 'utf8');
      if (r.cut) { const i = t.indexOf(r.cut); if (i < 0) fail(`${f}: the cut's marker moved: update REUSE in packages/zoom/src/build.mjs`); t = t.slice(0, i + 1); }
      return `// ---- ${f}\n${noExport(t).trimEnd()}\n`;
    }).join('');
    return `// Generated at build time from ${r.files.join(', ')}, unchanged: never edit it here.\nconst ZUSE_${r.name} = zOnce(function () {\nconst SETS = {};\n${body}return ${r.give};\n});\n`;
  }).join('') + '\n';
const sets = reuse + SET_FILES.map(f => noExport(read(`sets/${f}.js`)).trimEnd() + '\n\n').join('');
if (harness) {
  // the harness's bundle: the kit, then what main.js pastes before its engine (with SETS of its own)
  const dir = path.join(here, 'shots'), out = path.join(dir, 'bundle.js');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(out, `// src/build.mjs --harness: the kit, REUSE and the sets, for src/harness.html (never committed)\n${kit}\nconst SETS = {};\n${sets}`);
  console.log(`wrote ${path.relative(root, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
  process.exit(0);
}
let out = expand(read('engine/e1_head.js'), 'e1_head').split('@@KEY@@').join(KEY).replace('//@@KIT@@\n', () => kit).replace('//@@SETS@@\n', () => sets);
for (const f of ENGINE) out += expand(read(`engine/${f}.js`), f);
const target = path.join(pkg, 'main.js'), name = `packages/${KEY}/main.js`;
if (check) {
  const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === out;
  console.log(same ? `${name} is up to date` : `${name} is out of date: run node packages/${KEY}/src/build.mjs`);
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(target, out);
console.log(`wrote ${name} (${(out.length / 1024).toFixed(0)} KB); then node tools/packages/scan.mjs`);
