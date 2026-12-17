#!/usr/bin/env node
// three.js's vendored files (three.js stage 1, plan row TJ; tools/three/README.md): three.js r187 as a plain script that
// sets the global THREE, as three.min.js (r128) did, so the app's pages, the harnesses and the Node tools take either.
// Moved here from tools/three/vendor.mjs on 16 December 2026 (plan row VL, tools/vendor/README.md), which still runs it;
// the values it records (integrities, hashes, how each was made) are tools/vendor/manifest.json's, no longer rows of
// tools/three/README.md, and tools/vendor/vendor.mjs --check runs this file's --check with every other vendored file's.
//   node tools/vendor/three.mjs core 0.187.0   npm pack three@0.187.0 into the system's temporary folder, its integrity
//                                              against the manifest's (recorded there on the first run of a version), then
//                                              bundled by a pinned esbuild (tools/vendor/esbuild-lock.json installed by
//                                              npm ci into that folder, every package's sha512 checked; never a
//                                              dependency of this repository: no package.json) into three-r187.min.js and, since
//                                              the flip (step 10), three.min.js (the same bytes); the file's sha256
//                                              written into the manifest
//   node tools/vendor/three.mjs --check        the committed three-r187.min.js against the manifest's sha256; loaded in a
//                                              vm: THREE.REVISION '187' and THREE.Mesh a writable data property (a
//                                              getter-only namespace broke exposome's halfSpheres, which writes into a
//                                              copy of THREE); require() returns THREE (the footer). Since the flip:
//                                              three.min.js holds the same bytes (r187, the default), and
//                                              three-r128.min.js r128's (the manifest's sha256, THREE.REVISION '128')
//   node tools/vendor/three.mjs addons 0.187.0 [--out tools/studio/vendor-r187/]
//                                              the studio's add-ons on r187 (step 5): the package as for core (its
//                                              integrity against the manifest's), its examples/jsm add-ons ADDONS names,
//                                              each bundled by the same esbuild into one plain script in the shape
//                                              tools/studio/build.mjs pastes (( function () { ... THREE.X = X; } )();):
//                                              'three' read from the global THREE, a sibling add-on from THREE.<Name>
//                                              (pasted before it: SIBLING below), fflate from the fflate the studio's
//                                              build passes, the rest (ktx-parse, zstddec, BufferGeometryUtils' one
//                                              function, ColorSpaces) bundled inside; the studio's own changes
//                                              (PATCHES: two in the FBX loader, r128's behaviour kept) made first;
//                                              the folder's README.md written (and the manifest's hashes)
//                                              with every file's sha256 and the licence texts (three.js; ktx-parse,
//                                              zstddec and fflate from their npm packages, LICENSES)
//   --check also checks that folder: every file the one the manifest records (and its README the same hash), the shape build.mjs pastes, and all of
//   them run in a vm on three-r187.min.js in the build's order, each setting its names
//   node tools/vendor/three.mjs --esbuild-lock   tools/vendor/esbuild-lock.json written again for ESBUILD (npm, network):
//                                              after changing ESBUILD's version
// Byte-stable rebuilds are not required: a rebuild records its own hash. Node built-ins and npm only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ROOT, sha256, recorded as rec, record as recordIt, lockDeps, writeLock, installLock } from './manifest.mjs';

const OUT = 'three-r187.min.js';
const ESBUILD = 'esbuild@0.25.12';
// (esbuild with its platform packages, each version and sha512 integrity npm's own lock records: npm ci checks them)
const ESBUILD_LOCK = path.join(ROOT, 'tools', 'vendor', 'esbuild-lock.json');
const FOOTER = ";if(typeof module!=='undefined'&&module.exports)module.exports=globalThis.THREE;";
// (checkThree, for tools/vendor/vendor.mjs: a failure is thrown, not an exit, and the lines go to its say)
let COLLECT = false, say = (...a) => console.log(...a);
const die = (m, code = 1) => { if (COLLECT) throw Object.assign(new Error(m), { vendorFail: true }); console.log(m); process.exit(code); };

// the recorded values: tools/vendor/manifest.json (tools/vendor/manifest.mjs), in the words they had as rows of
// tools/three/README.md ('<spec> integrity', '<file> sha256', '<file or folder> from')
const record = (what, value) => { try { recordIt(what, value); } catch (e) { die(e.message); } };

// ---- --check
function check() {
  const fails = [], f = path.join(ROOT, OUT);
  if (!fs.existsSync(f)) die(`${OUT} is not there: node tools/vendor/three.mjs core 0.187.0 writes it`);
  const body = fs.readFileSync(f), want = rec(OUT + ' sha256'), got = sha256(body);
  if (!want) fails.push(`tools/vendor/manifest.json records no sha256 for ${OUT}`);
  else if (want !== got) fails.push(`${OUT} is not the file the manifest records (sha256 ${got.slice(0, 16)}..., recorded ${want.slice(0, 16)}...): rebuilt by hand or changed?`);
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  try { vm.runInContext(body.toString('utf8'), ctx, { filename: OUT }); } catch (e) { fails.push(`${OUT} throws in a vm: ${e.message}`); }
  const T = ctx.THREE;
  if (!T) fails.push(`${OUT} sets no global THREE in a vm`);
  else {
    if (T.REVISION !== '187') fails.push(`THREE.REVISION is ${JSON.stringify(T.REVISION)}, not '187'`);
    const d = Object.getOwnPropertyDescriptor(T, 'Mesh');
    if (!d || !('value' in d) || !d.writable) fails.push('THREE.Mesh is not a writable data property (a getter-only namespace: exposome\'s halfSpheres writes into a copy of THREE)');
  }
  let R = null;
  try { R = createRequire(f)(f); } catch (e) { fails.push(`require(${OUT}) throws: ${e.message}`); }
  if (R && R.REVISION !== '187') fails.push(`require(${OUT}) does not return THREE (the footer): ${R && typeof R}`);
  if (fails.length) die(fails.map(l => 'FAIL ' + l).join('\n') + `\n${fails.length} failed`);
  say(`ok   ${OUT}: sha256 as recorded (${got.slice(0, 16)}...), ${body.length.toLocaleString('en-US')} bytes, r${T.REVISION}, data properties, require() returns THREE`);
  checkFlip(got);
  checkAddons();
}
// (the flip, three.js stage 1 step 10) three.min.js, the page's plain tag and every tool's default, holds r187's bytes, the
// same as three-r187.min.js (kept for the shells from before the flip); three-r128.min.js holds r128's, the one three.min.js
// held until then, as the manifest records it
const R128 = 'three-r128.min.js', DEF = 'three.min.js';
function checkFlip(r187) {
  const fails = [], def = path.join(ROOT, DEF), old = path.join(ROOT, R128);
  if (!fs.existsSync(def)) fails.push(`${DEF} is not there`);
  else if (sha256(fs.readFileSync(def)) !== r187) fails.push(`${DEF} is not r187's bytes (${OUT}'s): since the flip it is the same file (sha256 ${sha256(fs.readFileSync(def)).slice(0, 16)}...)`);
  let n = 0, rev = '';
  if (!fs.existsSync(old)) fails.push(`${R128} is not there: r128's copy since the flip`);
  else {
    const body = fs.readFileSync(old), want = rec(R128 + ' sha256'), got = sha256(body);
    n = body.length;
    if (!want) fails.push(`tools/vendor/manifest.json records no sha256 for ${R128}`);
    else if (want !== got) fails.push(`${R128} is not the file the manifest records (sha256 ${got.slice(0, 16)}..., recorded ${want.slice(0, 16)}...)`);
    const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
    try { vm.runInContext(body.toString('utf8'), ctx, { filename: R128 }); rev = ctx.THREE && ctx.THREE.REVISION; } catch (e) { fails.push(`${R128} throws in a vm: ${e.message}`); }
    if (rev !== '128') fails.push(`${R128}'s THREE.REVISION is ${JSON.stringify(rev)}, not '128'`);
  }
  if (fails.length) die(fails.map(l => 'FAIL ' + l).join('\n') + `\n${fails.length} failed`);
  say(`ok   ${DEF}: r187's bytes, as ${OUT} (the default since the flip); ${R128}: sha256 as recorded, ${n.toLocaleString('en-US')} bytes, r${rev}`);
}

// ---- the package: npm pack <name>@<version> into a temporary folder of this run's own, its integrity against the
// manifest's (recorded on the first run of a version), unpacked there (<tmp>/package)
function tempRun() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'three-vendor-'));
  const run = (cmd, args, how, cwd = tmp) => {
    const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) die(`${how} failed (${cmd} ${args.join(' ').slice(0, 120)}):\n${(r.stdout || '') + (r.stderr || '') || r.error}\n(the temporary folder ${tmp} is kept)`);
    return r.stdout;
  };
  const pack = (spec, into = tmp) => {
    fs.mkdirSync(into, { recursive: true });
    const packed = JSON.parse(run('npm', ['pack', spec, '--json', '--pack-destination', into], 'npm pack ' + spec))[0];
    const want = rec(`${spec} integrity`);
    if (want && want !== packed.integrity) die(`${spec}: npm gave integrity ${packed.integrity}, the manifest records ${want}. Not built.`);
    if (!want) { record(`${spec} integrity`, packed.integrity); console.log(`recorded ${spec}'s integrity in tools/vendor/manifest.json (first run)`); }
    run('tar', ['-xzf', packed.filename], 'unpacking ' + spec, into);
    return path.join(into, 'package');
  };
  // the pinned esbuild, installed once a run from its lock into <tmp>/esbuild (npm ci: every integrity checked), run
  // from tmp through its own launcher (bin/esbuild, a Node script that runs the platform package's binary)
  let esbuildBin = null;
  const esbuild = args => {
    if (!esbuildBin) {
      const want = ESBUILD.split('@')[1], deps = lockDeps(fs.readFileSync(ESBUILD_LOCK, 'utf8'));
      if (JSON.stringify(deps) !== JSON.stringify({ esbuild: want })) die(`tools/vendor/esbuild-lock.json pins ${JSON.stringify(deps)}, not ${ESBUILD}: node tools/vendor/three.mjs --esbuild-lock`);
      const r = installLock(ESBUILD_LOCK, 'networks-esbuild', path.join(tmp, 'esbuild'));
      if (r.err) die(`the pinned esbuild could not be installed from tools/vendor/esbuild-lock.json (offline?): ${r.err}\n(the temporary folder ${tmp} is kept)`);
      esbuildBin = path.join(r.dir, 'node_modules', 'esbuild', 'bin', 'esbuild');
      const v = JSON.parse(fs.readFileSync(path.join(r.dir, 'node_modules', 'esbuild', 'package.json'), 'utf8')).version;
      if (v !== want) die(`npm ci installed esbuild ${v}, not ${want}`);
    }
    return run(process.execPath, [esbuildBin, ...args], 'esbuild');
  };
  return { tmp, run, pack, esbuild };
}

// ---- core <version>
function core(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) die('usage: node tools/vendor/three.mjs core <version>, as 0.187.0', 2);
  const rev = version.split('.')[1];
  const { tmp, pack, esbuild } = tempRun();
  pack(`three@${version}`);
  const mod = path.join(tmp, 'package', 'build', 'three.module.js');
  if (!fs.existsSync(mod)) die(`three@${version} has no build/three.module.js`);
  // the licence header three.module.js opens with, kept at the top as three.min.js keeps r128's
  const lic = /^\/\*\*[\s\S]*?@license[\s\S]*?\*\//.exec(fs.readFileSync(mod, 'utf8'));
  if (!lic) die('three.module.js opens with no @license comment');
  // a plain copy of the namespace (data properties, writable), then the footer so Node's require returns THREE
  fs.writeFileSync(path.join(tmp, 'entry.js'), "import * as T from './package/build/three.module.js';\nglobalThis.THREE = Object.assign({}, T);\n");
  esbuild(['entry.js', '--bundle', '--format=iife', '--minify', '--legal-comments=none', '--banner:js=' + lic[0], '--footer:js=' + FOOTER, '--outfile=out.js', '--log-level=warning']);
  const body = fs.readFileSync(path.join(tmp, 'out.js'));
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  vm.runInContext(body.toString('utf8'), ctx, { filename: OUT });
  if (!ctx.THREE || ctx.THREE.REVISION !== rev) die(`the bundle's THREE.REVISION is ${ctx.THREE && ctx.THREE.REVISION}, not ${rev}: not written (${tmp} kept)`);
  fs.writeFileSync(path.join(ROOT, OUT), body);
  fs.writeFileSync(path.join(ROOT, 'three.min.js'), body);   // (since the flip, step 10: the default is the same bytes)
  record(OUT + ' sha256', sha256(body));
  record(OUT + ' from', `three@${version}, ${ESBUILD}`);
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  console.log(`wrote ${OUT}: three@${version} (r${rev}), ${body.length.toLocaleString('en-US')} bytes, sha256 ${sha256(body).slice(0, 16)}... (recorded in tools/vendor/manifest.json); now: node tools/vendor/three.mjs --check`);
}

// ---- addons <version>: the studio's add-ons on r187 (three.js stage 1, step 5; tools/studio/vendor-r187/README.md).
// [name, its file under examples/jsm], in the order tools/studio/build.mjs pastes them: an add-on that reads a sibling
// comes after it (r187's GLTFLoader reads SkeletonUtils' clone, so SkeletonUtils leads the studio's core part; the
// convert part keeps r128's order, the NURBS files before the FBX loader)
const ADDONS = [
  ['SkeletonUtils', 'utils/SkeletonUtils.js'], ['GLTFLoader', 'loaders/GLTFLoader.js'], ['WorkerPool', 'utils/WorkerPool.js'], ['KTX2Loader', 'loaders/KTX2Loader.js'],
  ['NURBSUtils', 'curves/NURBSUtils.js'], ['NURBSCurve', 'curves/NURBSCurve.js'], ['TGALoader', 'loaders/TGALoader.js'], ['FBXLoader', 'loaders/FBXLoader.js'],
  ['OBJLoader', 'loaders/OBJLoader.js'], ['MTLLoader', 'loaders/MTLLoader.js'], ['PLYLoader', 'loaders/PLYLoader.js'], ['STLLoader', 'loaders/STLLoader.js'],
  ['GLTFExporter', 'exporters/GLTFExporter.js'], ['TransformControls', 'controls/TransformControls.js'],
];
const ADDON_DIR = path.join('tools', 'studio', 'vendor-r187');
const FFLATE = 'libs/fflate.module.js';
// the licence texts the folder's README carries besides three.js's own (the package's LICENSE): the two libraries bundled
// inside KTX2Loader (three.js ships them minified, with no version or licence in the files: their npm packages' LICENSE,
// the same text in every version there) and the fflate the build passes the FBX loader (the studio's own copy)
const LICENSES = [
  ['ktx-parse@1.1.0', 'ktx-parse (Don McCurdy), bundled inside `KTX2Loader.js` from three.js\'s `examples/jsm/libs/ktx-parse.module.js`'],
  ['zstddec@0.2.0', 'zstddec (Don McCurdy; its WebAssembly is Zstandard, under the BSD licence that follows the MIT one), bundled inside `KTX2Loader.js` from three.js\'s `examples/jsm/libs/zstddec.module.js`'],
  ['fflate@0.6.9', 'fflate (Arjun Barrett): not bundled. r187\'s FBX loader imports fflate\'s `unzlibSync`; it takes the fflate `tools/studio/build.mjs` passes every part, the studio\'s own copy (`tools/studio/vendor/fflate.min.js`, 0.6.9)'],
];
// the studio's own changes to three.js's text, made before the bundle (each must be found exactly once, else nothing is
// written: a new three.js is read again before one is carried over) and listed in the folder's README: [file under
// examples/jsm, why, the text, what it becomes]. Both keep r128's behaviour where r187's loader changed it.
const T4 = '\t\t\t\t', T3 = '\t\t\t', T5 = '\t\t\t\t\t';
const PATCHES = [
  ['loaders/FBXLoader.js', 'a rotation key half a turn or more from the one before is kept: r187 steps through such a turn (interpolateRotations) but drops the key that ends it, so a take whose last key ends one comes out short (the studio\'s test figure: 1 s of its 2 s); r128\'s loader kept it',
    `${T5}values.push( E.z );\n\n${T4}}\n\n${T3}} else {`,
    `${T5}values.push( E.z );\n\n${T4}}\n\n${T4}times.push( curvex.times[ i ] );\n${T4}values.push( currentValueRad[ 0 ], currentValueRad[ 1 ], currentValueRad[ 2 ] );\n\n${T3}} else {`],
  ['loaders/FBXLoader.js', 'a Z-up file is not turned by the loader: r187 sets the scene\'s rotation to a quarter turn about x (over the root node\'s own); r128\'s loader turned nothing, and the studio turns such a file itself (CONV.fbxGuess, its up axis read from the file\'s bytes)',
    `${T4}console.warn( 'THREE.FBXLoader: You are loading an asset with a Z-UP coordinate system. The loader just rotates the asset to transform it into Y-UP. The vertex data are not converted.' );\n\n${T4}sceneGraph.rotation.set( - Math.PI / 2, 0, 0 );\n`,
    `${T4}// (the studio's copy: not turned here, as r128's loader left it; the studio turns it: tools/vendor/three.mjs PATCHES)\n`],
];
// a sibling read as the bundle writes it (= THREE.<Name>, or = THREE.<Name>.<fn>): what an add-on needs pasted before it
const SIBLING = new RegExp('= THREE\\.(' + ADDONS.map(a => a[0]).join('|') + ')\\b', 'g');
const META = '<!-- vendor.mjs:addons -->';
const addonRow = (text, file) => { const m = new RegExp('^\\| `' + file.replace(/\./g, '\\.') + '` \\| `[^`]+` \\| ([\\d,]+) \\| `([0-9a-f]{64})` \\|', 'm').exec(text); return m ? { bytes: +m[1].replace(/,/g, ''), sha: m[2] } : null; };
const quiet = { log() {}, warn() {}, error() {}, info() {} };

// the add-ons run in a vm on the committed three-r187.min.js, in ADDONS' order, after the fflate the build passes (made
// as tools/studio/build.mjs makes it): each sets its names on THREE; a sibling it reads is set before it. -> problems
function runAddons(texts) {
  const fails = [], ctx = vm.createContext({ console: quiet, URL, TextDecoder, TextEncoder, setTimeout, clearTimeout });
  vm.runInContext(fs.readFileSync(path.join(ROOT, OUT), 'utf8'), ctx, { filename: OUT });
  const ff = fs.readFileSync(path.join(ROOT, 'tools', 'studio', 'vendor', 'fflate.min.js'), 'utf8');
  vm.runInContext(`var fflate = (function () { const module = undefined, exports = undefined, define = undefined, self = {};\n${ff}\nreturn self.fflate; })();`, ctx, { filename: 'fflate.min.js' });
  if (!ctx.fflate || typeof ctx.fflate.unzlibSync !== 'function') fails.push('the studio\'s fflate (tools/studio/vendor/fflate.min.js) has no unzlibSync, which r187\'s FBX loader reads');
  const set = new Set();
  for (const [name] of ADDONS) {
    const t = texts[name];
    for (const m of t.matchAll(SIBLING)) if (m[1] !== name && !set.has(m[1])) fails.push(`${name}.js reads THREE.${m[1]}, which no add-on before it sets (ADDONS' order)`);
    try { vm.runInContext(t, ctx, { filename: name + '.js' }); } catch (e) { fails.push(`${name}.js throws as it is defined on r187: ${e.message}`); continue; }
    const v = ctx.THREE[name];
    if (typeof v !== 'function' && !(v && typeof v === 'object')) fails.push(`${name}.js sets no THREE.${name}`);
    set.add(name);
  }
  return fails;
}
const shapeOk = t => /^\( function \(\) \{/.test(t.trim()) && /THREE\.\w+ = \w+;\s*\} \)\(\);$/.test(t.trim());

function checkAddons() {
  const dir = path.join(ROOT, ADDON_DIR), fails = [];
  if (!fs.existsSync(dir)) die(`FAIL ${ADDON_DIR}/ is not there: node tools/vendor/three.mjs addons 0.187.0 writes it`);
  const readme = fs.existsSync(path.join(dir, 'README.md')) ? fs.readFileSync(path.join(dir, 'README.md'), 'utf8') : '';
  if (!readme.includes(META)) fails.push(`${ADDON_DIR}/README.md is not the one vendor.mjs writes`);
  const texts = {};
  let bytes = 0;
  for (const [name] of ADDONS) {
    const f = path.join(dir, name + '.js');
    if (!fs.existsSync(f)) { fails.push(`${ADDON_DIR}/${name}.js is not there`); continue; }
    const b = fs.readFileSync(f), row = addonRow(readme, name + '.js'), got = sha256(b), want = rec(path.join(ADDON_DIR, name + '.js') + ' sha256');
    texts[name] = b.toString('utf8'); bytes += b.length;
    if (!want) fails.push(`tools/vendor/manifest.json records no sha256 for ${ADDON_DIR}/${name}.js`);
    else if (want !== got) fails.push(`${ADDON_DIR}/${name}.js is not the file the manifest records (sha256 ${got.slice(0, 16)}..., recorded ${want.slice(0, 16)}...): changed by hand?`);
    if (!row) fails.push(`${ADDON_DIR}/README.md records no sha256 for ${name}.js`);
    else if (want && row.sha !== want) fails.push(`${ADDON_DIR}/README.md's sha256 for ${name}.js (${row.sha.slice(0, 16)}...) is not the manifest's (${want.slice(0, 16)}...): both are written by addons`);
    if (!shapeOk(texts[name])) fails.push(`${ADDON_DIR}/${name}.js is not in the shape tools/studio/build.mjs pastes (( function () { ... THREE.X = X; } )();)`);
  }
  const extra = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !ADDONS.some(a => a[0] + '.js' === f));
  if (extra.length) fails.push(`${ADDON_DIR}/ holds files vendor.mjs does not write: ${extra.join(', ')}`);
  if (!fails.length) fails.push(...runAddons(texts));
  if (fails.length) die(fails.map(l => 'FAIL ' + l).join('\n') + `\n${fails.length} failed`);
  say(`ok   ${ADDON_DIR}/: ${ADDONS.length} add-ons as recorded, ${bytes.toLocaleString('en-US')} bytes, each in build.mjs's shape, all defined in a vm on r187 in their order`);
}

function addons(version, outDir) {
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) die('usage: node tools/vendor/three.mjs addons <version> [--out <folder>], as 0.187.0', 2);
  const rev = version.split('.')[1];
  const T = (() => { const ctx = vm.createContext({ console: quiet }); vm.runInContext(fs.readFileSync(path.join(ROOT, OUT), 'utf8'), ctx); return ctx.THREE; })();
  if (!T || T.REVISION !== rev) die(`${OUT} is r${T && T.REVISION}, not r${rev}: node tools/vendor/three.mjs core ${version} first (the add-ons are checked on it)`);
  const out = path.resolve(ROOT, outDir);
  const { tmp, pack, esbuild } = tempRun();
  const pkg = pack(`three@${version}`), jsm = path.join(pkg, 'examples', 'jsm');
  const lic = LICENSES.map(([spec, say]) => ({ spec, say, text: fs.readFileSync(path.join(pack(spec, path.join(tmp, spec.replace(/[@/]/g, '_'))), 'LICENSE'), 'utf8').trim() }));
  const fileOf = new Map(ADDONS.map(([name, f]) => [path.join(jsm, f), name]));
  // what an add-on's file exports, and whether it is a class (exports its own name: THREE.<Name>) or a module of
  // functions (SkeletonUtils, NURBSUtils: THREE.<Name> = { ... }, as r128's were one object)
  const exportsOf = text => {
    const names = [];
    for (const m of text.matchAll(/^export\s*\{([^}]*)\}\s*;?/gm)) for (const n of m[1].split(',').map(x => x.trim()).filter(Boolean)) names.push(n.split(/\s+as\s+/).pop());
    for (const m of text.matchAll(/^export\s+(?:class|function\*?|const|let|var)\s+([\w$]+)/gm)) names.push(m[1]);
    return names;
  };
  const kind = new Map(ADDONS.map(([name, f]) => { const e = exportsOf(fs.readFileSync(path.join(jsm, f), 'utf8')); if (!e.length) die(`three@${version}: examples/jsm/${f} exports nothing`); return [name, { exports: e, cls: e.includes(name) }]; }));
  // one file as the bundle takes it. Its imports from 'three' read from the global THREE; a sibling's (one of ADDONS) from
  // THREE, pasted before it; fflate's from the fflate the build passes; import.meta.url (only KTX2Loader's default
  // transcoder address, never used: the studio sets its own path) the page's address. Every other import stays, for
  // esbuild to bundle inside (ktx-parse, zstddec, BufferGeometryUtils, ColorSpaces); any other bare one fails.
  const IMPORT = /^(import|export)\s+(?:\*\s+as\s+([\w$]+)|\{([^}]*)\}|\*)\s+from\s+(['"])([^'"]+)\4\s*;?/gm;
  const specs = l => l.split(',').map(x => x.trim()).filter(Boolean).map(x => { const [a, b] = x.split(/\s+as\s+/); return [a.trim(), (b || a).trim()]; });
  const done = new Set(), queue = ADDONS.map(([, f]) => path.join(jsm, f)), changes = [], patched = new Set();
  while (queue.length) {
    const file = queue.shift();
    if (done.has(file)) continue;
    done.add(file);
    let text = fs.readFileSync(file, 'utf8');
    const rel = path.relative(jsm, file);
    for (const [f, why, from, to] of PATCHES) {
      if (path.join(jsm, f) !== file) continue;
      const n = text.split(from).length - 1;
      if (n !== 1) die(`three@${version}: examples/jsm/${f}: the studio's change (${why.slice(0, 60)}...) finds its text ${n} times, not once: read the new text and carry the change over by hand in PATCHES (${tmp} kept)`);
      text = text.replace(from, () => to);
      patched.add(why);
    }
    text = text.replace(IMPORT, (all, kw, star, list, q, spec) => {
      const target = spec.startsWith('.') ? path.resolve(path.dirname(file), spec) : null, sib = target && fileOf.get(target);
      if (spec === 'three') {
        if (kw !== 'import') die(`three@${version}: examples/jsm/${rel} re-exports from 'three' (${all.slice(0, 80)})`);
        return star ? `const ${star} = THREE;` : `const { ${specs(list).map(([a, b]) => (a === b ? a : `${a}: ${b}`)).join(', ')} } = THREE;`;
      }
      if (sib) {
        if (kw !== 'import') die(`three@${version}: examples/jsm/${rel} re-exports the sibling add-on ${sib}`);
        const K = kind.get(sib);
        if (star) { if (K.cls) die(`three@${version}: examples/jsm/${rel} imports * from the class add-on ${sib}`); return `const ${star} = THREE.${sib};`; }
        return specs(list).map(([a, b]) => `const ${b} = THREE.${K.cls ? a : sib + '.' + a};`).join('\n');
      }
      if (target && target === path.join(jsm, FFLATE)) {
        if (kw !== 'import') die(`three@${version}: examples/jsm/${rel} re-exports fflate`);
        return star ? `const ${star} = fflate;` : `const { ${specs(list).map(([a, b]) => (a === b ? a : `${a}: ${b}`)).join(', ')} } = fflate;`;
      }
      if (!target) die(`three@${version}: examples/jsm/${rel} imports '${spec}', which the add-ons' bundle has no way to reach`);
      queue.push(target.endsWith('.js') ? target : target + '.js');
      return all;
    });
    if (/^import\s/m.test(text.replace(IMPORT, ''))) die(`three@${version}: examples/jsm/${rel} has an import vendor.mjs does not read: ${/^import\s[^\n]*/m.exec(text.replace(IMPORT, ''))[0]}`);
    const n = (text.match(/\bimport\.meta\.url\b/g) || []).length;
    if (n) { text = text.replace(/\bimport\.meta\.url\b/g, "(typeof location !== 'undefined' ? location.href : 'file:///')"); changes.push(`${rel}: import.meta.url (${n})`); }
    if (/\bimport\.meta\b|\bimport\s*\(/.test(text)) die(`three@${version}: examples/jsm/${rel} uses import.meta or import(): not a plain script`);
    fs.writeFileSync(file, text);
  }
  const missed = PATCHES.filter(p => !patched.has(p[1]));
  if (missed.length) die(`the studio's changes to ${missed.map(p => p[0]).join(', ')} found no file to change (${tmp} kept)`);
  // one entry a add-on: its exports set on THREE (a module of functions as one object), then one esbuild run for all
  const entries = ADDONS.map(([name, f]) => {
    const K = kind.get(name), e = path.join(jsm, `__studio_${name}.js`);
    fs.writeFileSync(e, `import { ${K.exports.join(', ')} } from './${f}';\n` + (K.cls ? K.exports.map(x => `THREE.${x} = ${x};`).join('\n') : `const ${name} = { ${K.exports.join(', ')} };\nTHREE.${name} = ${name};`) + '\n');
    return path.relative(tmp, e);
  });
  esbuild([...entries, '--bundle', '--format=esm', '--outdir=out', '--log-level=warning', '--legal-comments=inline']);
  const texts = {}, rows = [];
  for (const [name, f] of ADDONS) {
    let body = fs.readFileSync(path.join(tmp, 'out', `__studio_${name}.js`), 'utf8').trim();
    body = body.replace(/^\/\/ package\/examples\/jsm\/(__studio_\w+\.js)$/m, '// (the add-on set on THREE)');
    const t = `( function () {\n\n// three.js r${rev}'s examples/jsm/${f} (three@${version}, MIT: README.md), bundled by tools/vendor/three.mjs: never edit\n'use strict';\n\n${body}\n\n} )();\n`;
    try { new vm.Script(t, { filename: name + '.js' }); } catch (e) { die(`${name}.js does not parse as a plain script: ${e.message} (${tmp} kept)`); }
    if (!shapeOk(t)) die(`${name}.js is not in build.mjs's shape: ${t.trim().slice(-120)} (${tmp} kept)`);
    texts[name] = t;
    const reads = [...new Set([...t.matchAll(SIBLING)].map(m => m[1]).filter(x => x !== name))];
    rows.push(`| \`${name}.js\` | \`examples/jsm/${f}\` | ${Buffer.byteLength(t).toLocaleString('en-US')} | \`${sha256(t)}\` | ${reads.length ? reads.map(x => '`' + x + '`').join(', ') : ''} |`);
  }
  const fails = runAddons(texts);
  if (fails.length) die(fails.map(l => 'FAIL ' + l).join('\n') + `\nnot written (${tmp} kept)`);
  fs.mkdirSync(out, { recursive: true });
  for (const [name] of ADDONS) fs.writeFileSync(path.join(out, name + '.js'), texts[name]);
  const three = fs.readFileSync(path.join(pkg, 'LICENSE'), 'utf8').trim();
  fs.writeFileSync(path.join(out, 'README.md'), `# three.js r${rev}'s add-ons for the studio (generated: never edit)

${META}
The studio's add-ons on the second copy of three.js (three.js stage 1, plan row TJ; \`tools/three/README.md\`): the same
${ADDONS.length} add-ons as \`tools/studio/vendor/\` (r128's, and r133's KTX2Loader and WorkerPool), taken from three.js r${rev}'s own
\`examples/jsm\` (\`three@${version}\`, its integrity recorded in \`tools/vendor/manifest.json\`) and each bundled by ${ESBUILD} into one plain
script in the shape \`tools/studio/build.mjs\` pastes: \`( function () { ... THREE.X = X; } )();\`. Written by
\`node tools/vendor/three.mjs addons ${version}\`, which writes this file too; never edit them here (\`vendor.mjs --check\` says
whether each is the one recorded below, and runs them all in a vm on \`three-r187.min.js\`).

What the bundle changes in three.js's text, and nothing else: an \`import { ... } from 'three'\` reads the same names from
the global \`THREE\` (\`const { ... } = THREE;\`); an import from a sibling add-on reads it from \`THREE\` (a class:
\`THREE.<Name>\`; SkeletonUtils' and NURBSUtils' functions: \`THREE.<Name>.<fn>\`, each set as one object, as r128's were),
so it is pasted after that sibling (the Reads column; SkeletonUtils therefore before GLTFLoader); r187's FBX loader's
\`unzlibSync\` is read from the \`fflate\` the build passes every part (the studio's own fflate 0.6.9,
\`tools/studio/vendor/fflate.min.js\`); \`import.meta.url\` (${changes.length ? changes.join('; ') : 'none'}: the default transcoder address,
never used, as the studio sets its own path) becomes the page's address. The rest each needs is bundled inside it
(KTX2Loader: ktx-parse, zstddec and the two Display P3 names of \`examples/jsm/math/ColorSpaces.js\`; GLTFLoader:
\`toTrianglesDrawMode\` of \`examples/jsm/utils/BufferGeometryUtils.js\`).

The studio's own changes to three.js's text (\`PATCHES\` in \`tools/vendor/three.mjs\`, made before the bundle; each must
find its text exactly once, so a new three.js stops the run until it is carried over), each keeping r128's behaviour:
${PATCHES.map(([f, why]) => `- \`examples/jsm/${f}\`: ${why}.`).join('\n')}

\`tools/studio/build.mjs\` pastes them into the parts \`stories/studio-core187.js\` (SkeletonUtils, GLTFLoader, WorkerPool,
KTX2Loader), \`stories/studio-convert187.js\` (the converter's) and \`stories/studio-edit187.js\` (TransformControls), which the
studio loads instead of r128's when \`THREE.REVISION\` is '${rev}'.

| File | From | Bytes | SHA-256 | Reads |
| --- | --- | --- | --- | --- |
${rows.join('\n')}

## Licences

### three.js (MIT)

\`\`\`
${three}
\`\`\`
${lic.map(l => `\n### ${l.spec.split('@')[0]}\n\n${l.say}; its licence as \`${l.spec}\` on npm has it:\n\n\`\`\`\n${l.text}\n\`\`\`\n`).join('')}`);
  record(path.posix.join(...ADDON_DIR.split(path.sep)) + ' from', `three@${version}, ${ESBUILD}`);
  if (path.relative(ROOT, out) === ADDON_DIR) for (const [name] of ADDONS) record(path.join(ADDON_DIR, name + '.js') + ' sha256', sha256(texts[name]));
  else console.log(`(written into ${path.relative(ROOT, out)}/, not ${ADDON_DIR}/: the manifest's hashes are left as they were)`);
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  console.log(`wrote ${ADDONS.length} add-ons into ${path.relative(ROOT, out)}/ (three@${version}, ${ESBUILD}) and its README.md; now: node tools/vendor/three.mjs --check`);
}

// --check's checks for tools/vendor/vendor.mjs: null when they pass, else the failures' text; each ok line to log
export function checkThree(log) {
  COLLECT = true; say = log;
  try { check(); return null; } catch (e) { if (e.vendorFail) return e.message; throw e; } finally { COLLECT = false; say = (...a) => console.log(...a); }
}
export function main(A) {
  if (A.includes('--help') || A.includes('-h') || !A.length) {
    const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
    console.log(text.slice(1, text.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
    process.exit(A.length ? 0 : 2);
  }
  if (A[0] === '--check') check();
  else if (A[0] === 'core') core(A[1]);
  else if (A[0] === 'addons') addons(A[1], A.includes('--out') ? A[A.indexOf('--out') + 1] : ADDON_DIR);
  else if (A[0] === '--esbuild-lock') {
    const r = writeLock(ESBUILD_LOCK, 'networks-esbuild', { esbuild: ESBUILD.split('@')[1] });
    if (r.err) die(`npm install --package-lock-only failed (offline?):\n${r.err}`, 3);
    console.log(`wrote tools/vendor/esbuild-lock.json: ${r.count} packages for ${ESBUILD} (its platform packages, each with its sha512 integrity)`);
  } else die(`no mode ${A[0]}: core <version>, --check, addons or --esbuild-lock (--help)`, 2);
}
// (run as a tool, here or through tools/three/vendor.mjs, which calls main; imported by vendor.mjs, nothing runs)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
