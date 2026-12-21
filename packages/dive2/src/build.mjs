// All the way in (the dive story): its main.js, built as zoom's (packages/zoom/src/build.mjs) from the app's kit
// (tools/engine/kit.js), the shared engine parts (tools/engine/), other stories' files pasted unchanged (REUSE, below) and
// the sets and engine files in this folder. The contract the sets keep is src/SPEC.md; each set's interface is README.md.
// REUSE: each file is pasted unchanged, by path, inside a function of its own (its SETS and its top-level names never
// meet this story's), called once when a set first asks for it (DUSE_<NAME>()): rebuild this story after any of them
// changes. micro's organs.js loses its harness gallery (as packages/pet/src/build.mjs cuts it); zoom's nucleus.js gives
// only its top-level constants (its SETS.nucleus is never called).
// usage: node packages/dive2/src/build.mjs            -> writes packages/dive2/main.js
//        node packages/dive2/src/build.mjs --check    -> exits 1 if main.js is out of date, or if the program the shell puts
//                                                       together from it is not the whole program
//        node packages/dive2/src/build.mjs --full <file> -> writes the whole program to <file> (- : to the standard output)
//        node packages/dive2/src/build.mjs --harness  -> writes src/shots/bundle.js (the kit, REUSE and the sets alone,
//                                                       for src/harness.html and src/test-dive2.mjs; git-ignored), not main.js
//        --out <file>: write the whole program (or, with --harness, the bundle) there instead: a set builder's private
//                      build, e.g. --out /tmp/.../dive/wp3/main.js (as --full <file>); packages/dive2/main.js is then left alone
//        --root <dir>: the app's folder, when this one is not inside it (a copy elsewhere)
// With story.json's engine (v276; docs/agents/shell.md, "Stories put together when they open") main.js is the story's own
// code, which the shell puts together with its shared parts when the story opens: a change to a part reaches it with no
// build. The writing, the check and the proof are tools/engine/story.mjs's, the end every story's build shares.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), harness = args.includes('--harness');
const ri = args.indexOf('--root'), oi = args.indexOf('--out');
const fail = m => { console.log(m); process.exit(1); };
if (oi >= 0 && !args[oi + 1]) fail('--out needs a file name');
const outArg = oi >= 0 ? path.resolve(args[oi + 1]) : null;
// the sets, in this order in main.js: the numbers and the dive's helpers first, then the scale, the map data and the
// levels from the Earth down (src/SPEC.md, section 12)
const SET_FILES = ['facts', 'dive', 'scale', 'geodata', 'globe', 'region', 'city', 'park', 'picnic', 'body', 'liver', 'lobule', 'cell', 'nucleus', 'chromatin', 'helix'];
// other stories' files, pasted unchanged (src/SPEC.md, section 5): name, the files (other stories' sets, '<key>/<set>', each
// taken by use(): tools/engine/story.mjs's uses, which records it and refuses one missing), what the function gives back
// (lbi's body.js is not among them: the person is body.js's own, from its proportions only, WP5)
const REUSE = [
  { name: 'LBI_WEB', files: ['lbi/web'], give: 'SETS' },
  { name: 'MICRO_ORGANS', files: ['micro/organs'], give: 'ORGAN3D', cut: "\n// the harness's gallery of the models" },
  { name: 'ZOOM_NUCLEUS', files: ['zoom/nucleus'], give: '{ ZN_MB, ZN_RADIAL, ZN_NOR, ZN_DIM, ZN_NAME }' },
];
// the app's folder: --root, or the first folder up from here that holds tools/engine/story.mjs
let root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : here;
while (!fs.existsSync(path.join(root, 'tools', 'engine', 'story.mjs'))) {
  const up = path.dirname(root);
  if (ri >= 0 || up === root) fail('No tools/engine/story.mjs found: build inside the app\'s folder (or give it with --root <dir>).');
  root = up;
}
const { build, use, useFile, buildFlags } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);
// (its own flags beside the build's, a misspelt one refused before the harness's bundle is written: buildFlags)
buildFlags(here, args, { harness: { type: 'boolean', help: 'writes the set harness\'s bundle (src/shots/bundle.js), not main.js' }, out: { type: 'string', value: '<file>', separate: true, help: 'with --harness: the bundle there; without: the whole program there (as --full)' } });
const read = f => fs.readFileSync(path.join(here, f), 'utf8');
const noExport = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '');
// the kit, for the harness's bundle alone (main.js's is story.mjs's; the same replaces as late.mjs's kitText)
const kit = fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8')
  .replace("if (typeof module !== 'undefined') module.exports = { makeKit };\n", '')
  .replace(/^(\/\/.*\n)+/, '// Shared helpers for the 3D sets (the tour\'s kit): makeKit(THREE) returns K.\n');
const reuse = '// ================================================================= REUSE ==\n' +
  '// Other stories\' files, each pasted unchanged by src/build.mjs inside a function of its own, run once when first asked\n' +
  '// for (src/SPEC.md, section 5): never edit them here.\nconst dOnce = f => { let v; return () => v || (v = f()); };\n' +
  REUSE.map(r => {
    const body = r.files.map(f => `// ---- ${useFile(f).rel}\n${noExport(use(f, r.cut ? { upTo: r.cut } : {})).trimEnd()}\n`).join('');
    return `// Generated at build time from ${r.files.map(f => useFile(f).rel).join(', ')}, unchanged: never edit it here.\nconst DUSE_${r.name} = dOnce(function () {\nconst SETS = {};\n${body}return ${r.give};\n});\n`;
  }).join('') + '\n';
const sets = reuse + SET_FILES.map(f => noExport(read(`sets/${f}.js`)).trimEnd() + '\n\n').join('');
if (harness) {
  // the harness's bundle: the kit, then what main.js pastes before its engine (with SETS of its own)
  const out = outArg || path.join(here, 'shots', 'bundle.js');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, `// src/build.mjs --harness: the kit, REUSE and the sets, for src/harness.html (never committed)\n${kit}\nconst SETS = {};\n${sets}`);
  console.log(`wrote ${path.relative(root, out) || out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
  process.exit(0);
}
// (--out without --harness: the whole program there, as --full)
build({ src: here, sets, args: outArg ? ['--full', outArg] : args });
