// The vendored files' one record (plan row VL, 16 December 2026; tools/vendor/README.md): tools/vendor/manifest.json read and
// written, shared by tools/vendor/vendor.mjs (the checks), tools/vendor/three.mjs (three.js's builds) and
// tools/vendor/cross.mjs (the cross-checks' pinned packages); and the pinned npm locks the build and test tools install
// (writeLock, installLock: esbuild-lock.json for three.mjs, cross-lock.json for cross.mjs). Node built-ins and npm only.
//   import { ROOT, MANIFEST, manifest, save, sha256, recorded, record, specOf, fileOf, lockDeps, writeLock, installLock } from './manifest.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MANIFEST = path.join(ROOT, 'tools', 'vendor', 'manifest.json');
export const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
export const manifest = () => JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
// (written as the file holds it: two spaces, one file record a line, so a diff shows the one hash that moved)
export function save(M) {
  const text = JSON.stringify(M, null, 2).replace(/\{\n\s+("path": [^\n]+)\n\s+("sha256": [^\n]+)(?:\n\s+("from": [^\n]+))?(?:\n\s+("change": [^\n]+))?\n\s+\}/g,
    (all, ...g) => '{ ' + g.slice(0, 4).filter(Boolean).join(' ') + ' }');
  fs.writeFileSync(MANIFEST, text + '\n');
}
const posix = p => p.split(path.sep).join('/');
// the library a file belongs to, and its record: { lib, file } or null (path relative to the repository's root)
export function fileOf(M, p) {
  p = posix(p);
  for (const lib of M.libraries) for (const file of lib.files) if (file.path === p) return { lib, file };
  return null;
}
// where a library's bytes came from on npm: <package>@<version> (fromPackage when another package carried them)
export const specOf = l => l.fromPackage || (l.package && l.version ? l.package + '@' + l.version : null);
// three.js's tools keep the words they had when the values were rows of tools/three/README.md (until 16 December 2026):
//   '<package>@<version> integrity'   a library's npm integrity, or a pack's a build reads (packs: ktx-parse, zstddec, ...)
//   '<file> sha256'                    a vendored file's hash (its record must be in the manifest already)
//   '<file or folder> from'            how its library was made (made)
export function recorded(what, M = manifest()) {
  let m = /^(.+) integrity$/.exec(what);
  if (m) { const lib = M.libraries.find(l => l.integrity && specOf(l) === m[1]); return lib ? lib.integrity : (M.packs[m[1]] || null); }
  if ((m = /^(.+) sha256$/.exec(what))) { const r = fileOf(M, m[1]); return r ? r.file.sha256 : null; }
  if ((m = /^(.+) from$/.exec(what))) { const r = fileOf(M, m[1]) || { lib: M.libraries.find(l => l.dir === m[1]) }; return r.lib ? r.lib.made || null : null; }
  return null;
}
export function record(what, value) {
  const M = manifest();
  let m = /^(.+) integrity$/.exec(what);
  if (m) {
    const libs = M.libraries.filter(l => specOf(l) === m[1]);
    if (libs.length) for (const l of libs) l.integrity = value; else M.packs[m[1]] = value;
  } else if ((m = /^(.+) sha256$/.exec(what))) {
    const r = fileOf(M, m[1]);
    if (!r) throw new Error(`tools/vendor/manifest.json has no record of ${m[1]}: add one (its library, where it came from, its licence) before a tool writes its hash`);
    r.file.sha256 = value;
  } else if ((m = /^(.+) from$/.exec(what))) {
    const r = fileOf(M, m[1]) || { lib: M.libraries.find(l => l.dir === m[1]) };
    if (!r.lib) throw new Error(`tools/vendor/manifest.json has no library of ${m[1]}`);
    r.lib.made = value;
  } else throw new Error('record: what is ' + what);
  save(M);
}

// ---- a build or test tool's pinned packages (the second and third tiers): an npm lock in tools/vendor/ (npm's own
// package-lock.json under another name, so no tool takes the repository for an npm project), every package's version and
// sha512 integrity in it; installed exactly by npm ci (npm checks each integrity) into a folder outside the tree, never a
// dependency of the repository. npm ci with --ignore-scripts: no install script runs (esbuild's binary comes as its
// platform's optional package, which npm installs without one)
const npm = (args, cwd, timeout = 300000) => spawnSync('npm', args, { cwd, encoding: 'utf8', timeout, maxBuffer: 1 << 26 });
const pkgJson = (name, deps) => JSON.stringify({ name, private: true, dependencies: deps }, null, 2) + '\n';
// the lock's own pins (its root's dependencies), sorted as npm writes them
export const lockDeps = text => JSON.parse(text).packages[''].dependencies;
// npm install --package-lock-only for these pins, the lock copied to lockFile: { count } or { err } (offline)
export function writeLock(lockFile, name, deps) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vendor-lock-'));
  fs.writeFileSync(path.join(tmp, 'package.json'), pkgJson(name, deps));
  const r = npm(['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], tmp);
  if (r.status !== 0) return { err: (r.stdout || '') + (r.stderr || '') + (r.error ? String(r.error) : '') };
  fs.copyFileSync(path.join(tmp, 'package-lock.json'), lockFile);
  fs.rmSync(tmp, { recursive: true, force: true });   // (this run's own temporary folder)
  return { count: Object.keys(JSON.parse(fs.readFileSync(lockFile, 'utf8')).packages).length - 1 };
}
// lockFile installed into dir (kept: a second call with the same lock finds it done): { dir, secs } (secs 0 when it was
// there already) or { dir, err } (npm could not fetch them, offline: never taken for a pass)
export function installLock(lockFile, name, dir) {
  const text = fs.readFileSync(lockFile, 'utf8'), done = path.join(dir, 'node_modules', '.networks-lock-ok');
  if (fs.existsSync(done) && fs.readFileSync(done, 'utf8') === sha256(text)) return { dir, secs: 0 };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), pkgJson(name, lockDeps(text)));
  fs.writeFileSync(path.join(dir, 'package-lock.json'), text);
  const t = Date.now(), r = npm(['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'], dir);
  if (r.status !== 0) return { dir, err: ((r.stderr || '') + (r.stdout || '') + (r.error ? String(r.error) : '')).split('\n').filter(l => /ERR|error/i.test(l)).slice(0, 3).join(' / ') || 'npm ci failed' };
  fs.writeFileSync(done, sha256(text));
  return { dir, secs: (Date.now() - t) / 1000 };
}
