#!/usr/bin/env node
// Every vendored file checked against its one record (plan row VL, 16 December 2026; tools/vendor/README.md): the
// manifest (tools/vendor/manifest.json) names each third-party library in the repository, its version, where its bytes
// came from (an npm package and its integrity, or a git commit), its licence and every file with its sha256.
//   node tools/vendor/vendor.mjs --check      offline, a few seconds: every recorded file there and its sha256 the
//                                              manifest's; a README that lists a file's sha256 says the same; every
//                                              file under a vendored folder (the manifest's roots, subfolders too)
//                                              recorded, each root holding one; each library's licence file there; the
//                                              npm locks (esbuild-lock.json, cross-lock.json, playwright-lock.json)
//                                              with every integrity;
//                                              the plain scripts run in a Node vm (load.how 'script': the files named in
//                                              load.after first, load.strip taken out once, load.expect true after);
//                                              three.js's own deeper checks (tools/vendor/three.mjs --check: load.how
//                                              'three'). Exit 1 on a failure
//   node tools/vendor/vendor.mjs --outdated   (network: npm view, git ls-remote) each library's version against the
//                                              newest: how many releases behind, how old ours is; the packs a build reads
//                                              and the pinned build and test tools (esbuild, the cross-checks' packages,
//                                              the push tier's Playwright on GitHub) too. Updates nothing. Offline: said, and exit 3
//   node tools/vendor/vendor.mjs --sources    (network) each copied file against its source: the npm package packed
//                                              into a temporary folder (its integrity the manifest's) or the git file
//                                              fetched, the bytes the same (a bundled file: tools/vendor/three.mjs
//                                              rebuilds it, not compared). Offline: skipped, exit 3, never a pass
//   node tools/vendor/vendor.mjs record <file> [<file> ...]   the files' sha256 written into their records (after a copy)
//   node tools/vendor/vendor.mjs --list       one line a library
// Node built-ins, npm and git only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, manifest, save, sha256, specOf, fileOf } from './manifest.mjs';
import { checkThree } from './three.mjs';

const A = process.argv.slice(2);
const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');
const read = p => fs.readFileSync(path.join(ROOT, p));

// ---- --check
function check() {
  const M = manifest(), fails = [], oks = [];
  const fail = m => fails.push(m), ok = m => oks.push(m);
  if (!Array.isArray(M.libraries) || !M.packs) return [['tools/vendor/manifest.json has no libraries or packs'], []];
  const ids = new Set(), dirs = new Set();
  let n = 0, bytes = 0;
  for (const lib of M.libraries) {
    const who = lib.id || '(no id)';
    if (!lib.id || ids.has(lib.id)) fail(`a library with no id or one used twice: ${who}`);
    ids.add(lib.id);
    for (const k of ['name', 'version', 'licence', 'source', 'how', 'usedBy', 'load']) if (!lib[k]) fail(`${who}: no ${k}`);
    if (lib.package && !/^sha512-[A-Za-z0-9+/]+=*$/.test(lib.integrity || '')) fail(`${who}: an npm package (${specOf(lib)}) with no sha512 integrity`);
    if (!lib.package && !lib.git && !lib.origin) fail(`${who}: neither an npm package, a git repository nor an origin (where the bytes were copied from)`);
    if (lib.licenceFile && !fs.existsSync(path.join(ROOT, lib.licenceFile))) fail(`${who}: its licence file ${lib.licenceFile} is not there`);
    if (!lib.licenceFile && !lib.licenceNote) fail(`${who}: no licenceFile and no licenceNote (where its licence is kept)`);
    const readme = lib.readme && fs.existsSync(path.join(ROOT, lib.readme)) ? fs.readFileSync(path.join(ROOT, lib.readme), 'utf8').split('\n') : null;
    if (lib.readme && !readme) fail(`${who}: its README ${lib.readme} is not there`);
    for (const f of lib.files || []) {
      const p = path.join(ROOT, f.path);
      if (path.dirname(f.path) !== '.') dirs.add(path.dirname(f.path));
      if (!fs.existsSync(p)) { fail(`${f.path} (${who}) is not there`); continue; }
      const b = fs.readFileSync(p), got = sha256(b);
      n++; bytes += b.length;
      if (!/^[0-9a-f]{64}$/.test(f.sha256 || '')) fail(`${f.path} (${who}): no sha256 recorded (node tools/vendor/vendor.mjs record ${f.path}, after checking where it came from)`);
      else if (got !== f.sha256) fail(`${f.path} (${who}) is not the file the manifest records (sha256 ${got.slice(0, 16)}..., recorded ${f.sha256.slice(0, 16)}...): changed by hand, or a new copy not recorded?`);
      // (a README that lists the file's sha256 on its line says the manifest's)
      const base = '`' + path.basename(f.path) + '`';
      if (readme) for (const line of readme) if (line.includes(base)) for (const h of line.match(/\b[0-9a-f]{64}\b/g) || []) if (h !== f.sha256) fail(`${lib.readme} lists ${h.slice(0, 16)}... for ${path.basename(f.path)}, the manifest ${String(f.sha256).slice(0, 16)}...`);
    }
  }
  // every file of a vendored folder, its subfolders too, is recorded (a README.md excepted); the manifest's roots are the
  // vendored folders, each holding a recorded file (a record taken out, or a folder no record names, is noticed)
  if (!Array.isArray(M.roots)) fail('tools/vendor/manifest.json has no roots (the vendored folders)');
  for (const r of M.roots || []) {
    if (!fs.existsSync(path.join(ROOT, r))) fail(`roots: ${r} is not there`);
    else if (![...dirs].some(d => d === r || d.startsWith(r + '/'))) fail(`roots: ${r} holds no recorded file`);
  }
  for (const d of dirs) if (!(M.roots || []).some(r => d === r || d.startsWith(r + '/'))) fail(`${d} holds a recorded file but is under none of the manifest's roots: add it there`);
  const seenF = new Set(), walk = d => {
    for (const f of fs.readdirSync(path.join(ROOT, d))) {
      const p = d + '/' + f;
      if (seenF.has(p)) continue;
      seenF.add(p);
      if (fs.statSync(path.join(ROOT, p)).isDirectory()) { walk(p); continue; }
      if (f === 'README.md') continue;
      if (!fileOf(M, p)) fail(`${p} is in a vendored folder but not in tools/vendor/manifest.json: record it (its library, source, licence) or move it`);
    }
  };
  for (const d of [...new Set([...(M.roots || []), ...dirs])].sort()) if (fs.existsSync(path.join(ROOT, d))) walk(d);
  for (const [spec, v] of Object.entries(M.packs)) if (!/^[^@]+@\d[^@]*$/.test(spec) || !/^sha512-/.test(v)) fail(`packs: ${spec} ${v}`);
  ok(`${M.libraries.length} libraries, ${n} files, ${bytes.toLocaleString('en-US')} bytes: each sha256 as recorded, every file of their folders (${(M.roots || []).length} roots) recorded, licence files there`);
  // the build and test tools' npm locks: every package pinned to a version, an address and a sha512 integrity (npm ci
  // checks each); esbuild's the version tools/vendor/three.mjs names (ESBUILD), Playwright's the one
  // tools/vendor/playwright.mjs names (PLAYWRIGHT, the push tier on GitHub)
  for (const [name, pin, src] of [['esbuild-lock.json', 'ESBUILD', 'three.mjs'], ['cross-lock.json', null], ['playwright-lock.json', 'PLAYWRIGHT', 'playwright.mjs']]) {
    const lp = path.join(ROOT, 'tools', 'vendor', name);
    if (!fs.existsSync(lp)) { fail(`tools/vendor/${name} is not there`); continue; }
    let L = null;
    try { L = JSON.parse(fs.readFileSync(lp, 'utf8')); } catch (e) { fail(`tools/vendor/${name} is not JSON: ${e.message}`); continue; }
    const pk = Object.entries(L.packages || {}).filter(([k]) => k);
    for (const [k, v] of pk) if (!v.version || !/^https:\/\//.test(v.resolved || '') || !/^sha512-[A-Za-z0-9+/]+=*$/.test(v.integrity || '')) fail(`tools/vendor/${name}: ${k} without a version, an address or a sha512 integrity`);
    if (pin) {
      const want = new RegExp(`const ${pin} = '([^@']+)@([^']+)'`).exec(fs.readFileSync(path.join(ROOT, 'tools', 'vendor', src), 'utf8'));
      const deps = (L.packages[''] || {}).dependencies || {};
      if (!want || JSON.stringify(deps) !== JSON.stringify({ [want[1]]: want[2] })) fail(`tools/vendor/${name} pins ${JSON.stringify(deps)}, not tools/vendor/${src}'s ${pin}: ${pin === 'ESBUILD' ? 'node tools/vendor/three.mjs --esbuild-lock' : `node tools/vendor/${src} --lock`}`);
    }
    ok(`tools/vendor/${name}: ${pk.length} packages, each with its version, address and sha512 integrity${pin ? `, ${pin === 'ESBUILD' ? 'esbuild' : 'Playwright'} the version ${src} names` : ''}`);
  }
  // the plain scripts in a vm
  let loaded = 0, three = false;
  for (const lib of M.libraries) {
    const L = lib.load || {};
    if (L.how === 'three') { three = true; continue; }
    if (L.how === 'none') continue;
    if (L.how !== 'script') { fail(`${lib.id}: load.how is ${L.how}, not script, three or none`); continue; }
    const ctx = vm.createContext({ console: quiet, URL, TextDecoder, TextEncoder, setTimeout, clearTimeout });
    for (const [k, v] of Object.entries(L.globals || {})) ctx[k] = v === 'self' ? ctx : JSON.parse(JSON.stringify(v));
    try {
      for (const f of L.after || []) vm.runInContext(read(f).toString('utf8'), ctx, { filename: f });
      for (const f of lib.files) {
        if (!f.path.endsWith('.js')) continue;
        let t = read(f.path).toString('utf8');
        if (L.strip) { if (t.split(L.strip).length !== 2) throw new Error(`load.strip (${L.strip}) is not found exactly once`); t = t.replace(L.strip, ''); }
        vm.runInContext(t, ctx, { filename: f.path });
      }
      if (vm.runInContext(L.expect, ctx) !== true) fail(`${lib.id}: run in a vm, ${L.expect} is not true`);
      else loaded++;
    } catch (e) { fail(`${lib.id}: throws when run in a vm: ${e.message}`); }
  }
  ok(`${loaded} libraries' plain scripts run in a Node vm, each setting what its record expects`);
  if (three) {
    const lines = [], r = checkThree(m => lines.push(m));
    for (const l of lines) ok('three.mjs: ' + l.replace(/^ok\s+/, ''));
    if (r) for (const l of r.split('\n')) if (/^FAIL /.test(l)) fail('three.mjs: ' + l.slice(5));
  }
  return [fails, oks];
}

// ---- the network: npm and git, each asked once; offline is said, never taken for a pass
const run = (cmd, args, o = {}) => spawnSync(cmd, args, Object.assign({ encoding: 'utf8', maxBuffer: 1 << 28, timeout: 120000 }, o));
const npmView = spec => {
  const r = run('npm', ['view', spec, 'time', 'dist-tags', 'versions', '--json']);
  if (r.status !== 0) return { err: ((r.stderr || '') + (r.error || '')).split('\n').find(l => /ERR|error|ENOTFOUND|ETIMEDOUT|ECONN/i.test(l)) || 'npm view failed' };
  try { return JSON.parse(r.stdout); } catch (e) { return { err: 'npm view gave no JSON' }; }
};
const day = t => (t ? String(t).slice(0, 10) : '?');
const years = (a, b) => ((new Date(b) - new Date(a)) / (365.25 * 864e5));
const stable = v => /^\d+\.\d+\.\d+$/.test(v);
const cmpV = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

function outdatedNpm(name, version, what) {
  const v = npmView(name);
  if (v.err) return { offline: true, line: `${name}@${version} (${what}): could not ask npm (${v.err.trim().slice(0, 120)})` };
  const latest = v['dist-tags'] && v['dist-tags'].latest, vs = (v.versions || []).filter(stable);
  const after = vs.filter(x => cmpV(x, version) > 0 && cmpV(x, latest) <= 0);
  const majors = new Set(after.map(x => x.split('.')[0] === '0' ? '0.' + x.split('.')[1] : x.split('.')[0])).size;
  const now = new Date().toISOString(), ours = v.time && v.time[version];
  if (latest === version) return { line: `${name}@${version} (${what}): the newest (published ${day(ours)})` };
  return { behind: true, line: `${name}@${version} (${what}): newest ${latest} (${day(v.time && v.time[latest])}); ${after.length} release${after.length === 1 ? '' : 's'} behind (${majors} ${name === 'three' || version.startsWith('0.') ? 'minor' : 'major'} line${majors === 1 ? '' : 's'}); ours published ${day(ours)}, ${ours ? years(ours, now).toFixed(1) : '?'} years old` };
}
// a git library: its commit and the repository's newest (HEAD) fetched into a bare folder of this run's own, no file
// contents (--filter=blob:none), their committer dates, and how many commits HEAD's history holds since ours (by date)
function outdatedGit(lib) {
  const r = run('git', ['ls-remote', lib.git]);
  if (r.status !== 0) return { offline: true, line: `${lib.name} (${lib.git}): could not ask git (${(r.stderr || String(r.error)).trim().split('\n')[0].slice(0, 120)})` };
  const refs = r.stdout.trim().split('\n').map(l => l.split('\t')), head = (refs.find(x => x[1] === 'HEAD') || [])[0];
  const ourTag = refs.find(x => x[0] === lib.version && /^refs\/tags\//.test(x[1]));
  if (head === lib.version) return { line: `${lib.name}: the repository's newest commit (${lib.version.slice(0, 9)})` };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vendor-git-')), git = (...a) => run('git', a, { cwd: tmp });
  let ours = null, newest = null, since = null;
  if (git('init', '-q', '--bare', '.').status === 0 && git('fetch', '-q', '--depth=1', '--filter=blob:none', lib.git, lib.version).status === 0) {
    ours = git('log', '-1', '--format=%cI', 'FETCH_HEAD').stdout.trim();
    if (head && git('fetch', '-q', '--filter=blob:none', '--shallow-since=' + ours, lib.git, 'HEAD').status === 0) {
      newest = git('log', '-1', '--format=%cI', 'FETCH_HEAD').stdout.trim();
      since = +git('rev-list', '--count', '--since=' + ours, 'FETCH_HEAD').stdout.trim() || null;
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  return { behind: true, line: `${lib.name}: ours commit ${lib.version.slice(0, 9)}${ourTag ? ' (tag ' + ourTag[1].replace(/^refs\/tags\/|\^\{\}$/g, '') + ')' : ''} of ${day(ours)}; the repository's newest ${head ? head.slice(0, 9) : '?'} of ${day(newest)}${since ? `, about ${since} commits after ours` : ''}${ours && newest ? `, ${Math.round((new Date(newest) - new Date(ours)) / 864e5)} days later` : ''}` };
}
async function outdated() {
  const M = manifest(), seen = new Set(), lines = [];
  let offline = 0, behind = 0;
  let unasked = 0;
  const add = r => { lines.push((r.offline ? 'skip ' : r.unasked ? 'n/a  ' : r.behind ? 'old  ' : 'ok   ') + r.line); if (r.offline) offline++; if (r.behind) behind++; if (r.unasked) unasked++; };
  console.log('vendored (run time):');
  for (const lib of M.libraries) {
    const keyOf = l => l.package ? l.package + '@' + l.version : l.git ? l.git + '#' + l.version : l.id;
    const key = keyOf(lib), users = M.libraries.filter(l => keyOf(l) === key).map(l => l.id).join(', ');
    if (seen.has(key)) continue;
    seen.add(key);
    add(lib.package ? outdatedNpm(lib.package, lib.version, users) : lib.git ? outdatedGit(lib) : { unasked: true, line: `${lib.name} ${lib.version} (${lib.id}): no registry to ask (${lib.origin}): look by hand` });
    console.log(lines[lines.length - 1]);
  }
  console.log('read by a build (bundled into a vendored file, or its licence text):');
  for (const spec of Object.keys(M.packs)) { const [n, v] = spec.split('@'); if (seen.has(spec)) continue; seen.add(spec); add(outdatedNpm(n, v, 'a pack')); console.log(lines[lines.length - 1]); }
  console.log('build and test tools (pinned, fetched outside the tree):');
  const esb = /const ESBUILD = '([^@']+)@([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'tools', 'vendor', 'three.mjs'), 'utf8'));
  if (esb) { add(outdatedNpm(esb[1], esb[2], 'tools/vendor/three.mjs')); console.log(lines[lines.length - 1]); }
  for (const [file, users] of [['cross-lock.json', 'tools/vendor/cross.mjs'], ['playwright-lock.json', 'tools/vendor/playwright.mjs']]) {
    const lock = path.join(ROOT, 'tools', 'vendor', file);
    if (fs.existsSync(lock)) for (const [n, v] of Object.entries(JSON.parse(fs.readFileSync(lock, 'utf8')).packages[''].dependencies || {})) { add(outdatedNpm(n, v, users)); console.log(lines[lines.length - 1]); }
  }
  console.log(`${lines.length - unasked} asked: ${behind} behind, ${lines.length - behind - offline - unasked} the newest${unasked ? `, ${unasked} with no registry to ask (looked at by hand)` : ''}${offline ? `, ${offline} not asked (offline?): not known, never "current"` : ''}. Nothing updated.`);
  process.exit(offline ? 3 : 0);
}

// ---- --sources: the copied bytes against their source
async function sources() {
  const M = manifest(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vendor-sources-')), packs = new Map();
  let same = 0, built = 0, skipped = 0, uncompared = 0;
  const fails = [];
  const pack = spec => {
    if (packs.has(spec)) return packs.get(spec);
    const dir = path.join(tmp, spec.replace(/[@/]/g, '_'));
    fs.mkdirSync(dir, { recursive: true });
    const r = run('npm', ['pack', spec, '--json', '--pack-destination', dir]);
    let out = null;
    if (r.status === 0) {
      const p = JSON.parse(r.stdout)[0], lib = M.libraries.find(l => specOf(l) === spec && l.integrity);
      if (lib && lib.integrity !== p.integrity) out = { err: `npm gave ${spec} integrity ${p.integrity.slice(0, 24)}..., the manifest records ${lib.integrity.slice(0, 24)}...`, bad: true };
      else { run('tar', ['-xzf', p.filename], { cwd: dir }); out = { dir: path.join(dir, 'package') }; }
    } else out = { err: `npm pack ${spec} failed (offline?)` };
    packs.set(spec, out);
    return out;
  };
  for (const lib of M.libraries) for (const f of lib.files) {
    if (/^bundled/.test(f.change || '')) { built++; continue; }
    if (!lib.package && !lib.git) { uncompared++; console.log(`n/a  ${f.path}: copied from ${lib.origin}`); continue; }
    let src = null;
    if (/^https:\/\//.test(f.from || '')) {
      try { const r = await fetch(f.from); src = r.ok ? Buffer.from(await r.arrayBuffer()) : null; if (!src) { skipped++; console.log(`skip ${f.path}: ${f.from} answered ${r.status}`); continue; } } catch (e) { skipped++; console.log(`skip ${f.path}: could not fetch ${f.from} (offline?)`); continue; }
    } else {
      const p = pack(specOf(lib));
      if (p.err) { if (p.bad) fails.push(p.err); else skipped++; console.log(`${p.bad ? 'FAIL' : 'skip'} ${f.path}: ${p.err}`); continue; }
      const sp = path.join(p.dir, f.from);
      if (!fs.existsSync(sp)) { fails.push(`${f.path}: ${specOf(lib)} has no ${f.from}`); continue; }
      src = fs.readFileSync(sp);
    }
    if (f.change === 'no-source-map') src = Buffer.from(src.toString('utf8').replace(/\n\/\/# sourceMappingURL=[^\n]*\n?$/, '\n'));
    if (sha256(src) === sha256(read(f.path))) { same++; console.log(`ok   ${f.path}: the same bytes as ${/^https/.test(f.from) ? f.from : specOf(lib) + ' ' + f.from}${f.change ? ' (' + f.change + ')' : ''}`); }
    else fails.push(`${f.path} is not ${specOf(lib) || lib.git} ${f.from}${f.change ? ' (' + f.change + ')' : ''}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  for (const l of fails) console.log('FAIL ' + l);
  console.log(`${same} copied files the same as their sources, ${built} bundled (tools/vendor/three.mjs rebuilds them: not compared), ${uncompared} from an origin with no fixed address (the fonts: not compared), ${skipped} skipped (not reached: never a pass), ${fails.length} failed`);
  process.exit(fails.length ? 1 : skipped ? 3 : 0);
}

// ---- main
if (!A.length || A.includes('--help') || A.includes('-h')) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(1, text.findIndex((l, i) => i > 0 && !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(A.length ? 0 : 2);
}
if (A[0] === '--check') {
  const [fails, oks] = check();
  for (const l of oks) console.log('ok   ' + l);
  for (const l of fails) console.log('FAIL ' + l);
  console.log(fails.length ? `${fails.length} failed` : 'every vendored file as recorded');
  process.exit(fails.length ? 1 : 0);
} else if (A[0] === '--outdated') await outdated();
else if (A[0] === '--sources') await sources();
else if (A[0] === '--list') {
  for (const l of manifest().libraries) console.log(`${l.id.padEnd(20)} ${(l.package ? l.package + '@' + l.version : l.git ? 'git ' + l.version.slice(0, 9) : l.version).padEnd(22)} ${l.licence.split(' ')[0].padEnd(11)} ${l.files.length} file${l.files.length === 1 ? '' : 's'}: ${l.files.map(f => f.path).join(', ').slice(0, 90)}`);
} else if (A[0] === 'record') {
  const M = manifest(), files = A.slice(1);
  if (!files.length) { console.log('usage: node tools/vendor/vendor.mjs record <file> [<file> ...]'); process.exit(2); }
  for (const f of files) {
    const r = fileOf(M, rel(path.resolve(f)));
    if (!r) { console.log(`${f} has no record in tools/vendor/manifest.json: add it to its library's files first (path, from), with the library's version, source and licence`); process.exit(1); }
    r.file.sha256 = sha256(read(r.file.path));
    console.log(`recorded ${r.file.path}: ${r.file.sha256}`);
  }
  save(M);
} else { console.log(`no mode ${A[0]} (--help)`); process.exit(2); }
