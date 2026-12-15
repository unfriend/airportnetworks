#!/usr/bin/env node
// The second three.js copy (three.js stage 1, plan row TJ; tools/three/README.md): three.js r187 as a plain script that
// sets the global THREE, as three.min.js (r128) does, so the app's pages, the harnesses and the Node tools take either.
//   node tools/three/vendor.mjs core 0.187.0   npm pack three@0.187.0 into the system's temporary folder, its integrity
//                                              against the README's (recorded there on the first run of a version), then
//                                              bundled by a pinned esbuild run from that folder (npx, never a dependency
//                                              of this repository: no package.json) into three-r187.min.js; the file's
//                                              sha256 written into the README
//   node tools/three/vendor.mjs --check        the committed three-r187.min.js against the README's sha256; loaded in a
//                                              vm: THREE.REVISION '187' and THREE.Mesh a writable data property (a
//                                              getter-only namespace broke exposome's halfSpheres, which writes into a
//                                              copy of THREE); require() returns THREE (the footer)
//   node tools/three/vendor.mjs addons ...     step 5 (the studio's loaders and exporter): not yet
// Byte-stable rebuilds are not required: a rebuild records its own hash. Node built-ins, npm and npx only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const README = path.join(ROOT, 'tools', 'three', 'README.md'), OUT = 'three-r187.min.js';
const ESBUILD = 'esbuild@0.25.12';
const FOOTER = ";if(typeof module!=='undefined'&&module.exports)module.exports=globalThis.THREE;";
const A = process.argv.slice(2);
const die = (m, code = 1) => { console.log(m); process.exit(code); };
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');

// the README's table of recorded values: | <what> | <value> | rows between the two markers
const readmeText = () => fs.readFileSync(README, 'utf8');
const recorded = (text, what) => { const m = new RegExp('^\\| `' + what.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '` \\| `([^`]+)` \\|', 'm').exec(text); return m ? m[1] : null; };
function record(what, value) {
  let text = readmeText();
  const row = '| `' + what + '` | `' + value + '` |';
  if (recorded(text, what) !== null) text = text.replace(new RegExp('^\\| `' + what.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '` \\| `[^`]+` \\|.*$', 'm'), row);
  else if (text.includes('<!-- recorded:end -->')) text = text.replace('<!-- recorded:end -->', row + '\n<!-- recorded:end -->');
  else die('tools/three/README.md has no <!-- recorded:end --> marker: the values cannot be recorded');
  fs.writeFileSync(README, text);
}

// ---- --check
function check() {
  const fails = [], f = path.join(ROOT, OUT);
  if (!fs.existsSync(f)) die(`${OUT} is not there: node tools/three/vendor.mjs core 0.187.0 writes it`);
  const body = fs.readFileSync(f), want = recorded(readmeText(), OUT + ' sha256'), got = sha256(body);
  if (!want) fails.push(`tools/three/README.md records no sha256 for ${OUT}`);
  else if (want !== got) fails.push(`${OUT} is not the file the README records (sha256 ${got.slice(0, 16)}..., recorded ${want.slice(0, 16)}...): rebuilt by hand or changed?`);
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
  console.log(`ok   ${OUT}: sha256 as recorded (${got.slice(0, 16)}...), ${body.length.toLocaleString('en-US')} bytes, r${T.REVISION}, data properties, require() returns THREE`);
}

// ---- core <version>
function core(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) die('usage: node tools/three/vendor.mjs core <version>, as 0.187.0', 2);
  const rev = version.split('.')[1];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'three-vendor-'));
  const run = (cmd, args, how) => {
    const r = spawnSync(cmd, args, { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) die(`${how} failed (${cmd} ${args.join(' ').slice(0, 120)}):\n${(r.stdout || '') + (r.stderr || '') || r.error}\n(the temporary folder ${tmp} is kept)`);
    return r.stdout;
  };
  // the package, its integrity against the README's (recorded on the first run of a version)
  const packed = JSON.parse(run('npm', ['pack', `three@${version}`, '--json', '--pack-destination', tmp], 'npm pack'))[0];
  const want = recorded(readmeText(), `three@${version} integrity`);
  if (want && want !== packed.integrity) die(`three@${version}: npm gave integrity ${packed.integrity}, the README records ${want}. Not built.`);
  if (!want) { record(`three@${version} integrity`, packed.integrity); console.log(`recorded three@${version}'s integrity in tools/three/README.md (first run)`); }
  run('tar', ['-xzf', packed.filename], 'unpacking the package');
  const mod = path.join(tmp, 'package', 'build', 'three.module.js');
  if (!fs.existsSync(mod)) die(`three@${version} has no build/three.module.js`);
  // the licence header three.module.js opens with, kept at the top as three.min.js keeps r128's
  const lic = /^\/\*\*[\s\S]*?@license[\s\S]*?\*\//.exec(fs.readFileSync(mod, 'utf8'));
  if (!lic) die('three.module.js opens with no @license comment');
  // a plain copy of the namespace (data properties, writable), then the footer so Node's require returns THREE
  fs.writeFileSync(path.join(tmp, 'entry.js'), "import * as T from './package/build/three.module.js';\nglobalThis.THREE = Object.assign({}, T);\n");
  run('npx', ['--yes', ESBUILD, 'entry.js', '--bundle', '--format=iife', '--minify', '--legal-comments=none', '--banner:js=' + lic[0], '--footer:js=' + FOOTER, '--outfile=out.js', '--log-level=warning'], 'esbuild');
  const body = fs.readFileSync(path.join(tmp, 'out.js'));
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} } });
  vm.runInContext(body.toString('utf8'), ctx, { filename: OUT });
  if (!ctx.THREE || ctx.THREE.REVISION !== rev) die(`the bundle's THREE.REVISION is ${ctx.THREE && ctx.THREE.REVISION}, not ${rev}: not written (${tmp} kept)`);
  fs.writeFileSync(path.join(ROOT, OUT), body);
  record(OUT + ' sha256', sha256(body));
  record(OUT + ' from', `three@${version}, ${ESBUILD}`);
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  console.log(`wrote ${OUT}: three@${version} (r${rev}), ${body.length.toLocaleString('en-US')} bytes, sha256 ${sha256(body).slice(0, 16)}... (recorded in tools/three/README.md); now: node tools/three/vendor.mjs --check`);
}

if (A.includes('--help') || A.includes('-h') || !A.length) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(1, text.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(A.length ? 0 : 2);
}
if (A[0] === '--check') check();
else if (A[0] === 'core') core(A[1]);
else if (A[0] === 'addons') die('addons: step 5 of three.js stage 1 (the studio\'s loaders and exporter on r187); not yet', 2);
else die(`no mode ${A[0]}: core <version>, --check or addons (--help)`, 2);
