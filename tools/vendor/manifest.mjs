// The vendored files' one record (plan row VL, 16 December 2026; tools/vendor/README.md): tools/vendor/manifest.json read and
// written, shared by tools/vendor/vendor.mjs (the checks), tools/vendor/three.mjs (three.js's builds) and
// tools/vendor/cross.mjs (the cross-checks' pinned packages). Node built-ins only.
//   import { ROOT, MANIFEST, manifest, save, sha256, recorded, record, specOf, fileOf } from './manifest.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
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
