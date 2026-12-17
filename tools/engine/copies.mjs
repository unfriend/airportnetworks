// Copies by hand (plan row IR, 17 December 2026; tools/engine/SPEC.md, "Taking another story's sets: uses", "Copies by
// hand"). Most stories that use another story's set take it with uses (tools/engine/uses.mjs), so a change to it rebuilds
// them; a few adapted another story's file into one of their own instead (cellstress's sets/cell.js from spatial's model
// cell, cdk5's sets/net.js from the soil story's net set), and no build reads the original. Such a copy is listed in the
// copying story's packages/<key>/src/copies.json with the fingerprint of the original as it was when the copy last
// looked at it (seen: tools/engine/hooks.mjs's norm, comments and spaces aside, as src/program.json's own); when the
// original's code changes, this warns (never fails) until someone has looked whether the change belongs in the copy too
// and records the look with --seen. The file is the copying story's own (its branch writes only its own package).
//   { "about": "...", "copies": [{ "file": "sets/cell.js", "from": "packages/spatial/src/sets/model.js", "seen": "<16 hex>",
//     "what": "<what was taken, in words>" }] }
// usage (from anywhere): node tools/engine/copies.mjs                -> every copy, and whether its original moved since seen
//                        node tools/engine/copies.mjs --of <file> ... -> the copies of those files
//                        node tools/engine/copies.mjs --seen <key> [<file>] -> records the originals' fingerprints now
//                                                                       (after looking), for one copy or all of a story's
// tools/engine/all.mjs (--check, and with files) and tools/packages/publish.mjs print the warnings; exit 0 but for a bad
// list (a file or an original that is not there: exit 1).
// exports: COPIES_FILE, fpOf, copiesList, copyWarnings, copiesOf
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { norm } from './hooks.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
export const COPIES_FILE = 'copies.json';
export const fpOf = t => crypto.createHash('sha256').update(norm(t)).digest('hex').slice(0, 16);
// every copy: [{ key, file, from, seen, now, moved, bad }] (file: packages/<key>/src/<file>; now: the original's fingerprint,
// null when it is gone; bad: what is wrong with the entry, or '')
export function copiesList(root = ROOT) {
  const out = [], P = path.join(root, 'packages');
  for (const k of fs.readdirSync(P).sort()) {
    const f = path.join(P, k, 'src', COPIES_FILE);
    if (!fs.existsSync(f)) continue;
    let j;
    try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { out.push({ key: k, file: '', from: '', seen: '', now: null, moved: false, bad: `packages/${k}/src/${COPIES_FILE} is not JSON` }); continue; }
    for (const c of j.copies || []) {
      const mine = path.join(P, k, 'src', c.file || ''), from = path.join(root, c.from || '');
      const now = c.from && fs.existsSync(from) ? fpOf(fs.readFileSync(from, 'utf8')) : null;
      const bad = !c.file || !fs.existsSync(mine) ? `packages/${k}/src/${c.file} is not there` : now === null ? `${c.from}, the original of packages/${k}/src/${c.file}, is not there` : '';
      out.push({ key: k, file: `packages/${k}/src/${c.file}`, from: c.from, seen: c.seen || '', now, moved: !bad && now !== c.seen, bad, what: c.what || '' });
    }
  }
  return out;
}
// the warning lines: an original moved since the copy looked, or an entry that is wrong
export const copyWarnings = (root = ROOT) => copiesList(root).filter(c => c.bad || c.moved).map(c => c.bad
  ? `warn: copies by hand: ${c.bad}`
  : `warn: ${c.from} changed since ${c.file} was adapted from it (seen ${c.seen || 'never'}, now ${c.now}): look whether the change belongs in the copy too, then node tools/engine/copies.mjs --seen ${c.key}`);
// the copies of a file (a path from the root)
export const copiesOf = (file, root = ROOT) => { const f = String(file).split(path.sep).join('/').replace(/^\.\//, ''); return copiesList(root).filter(c => c.from === f); };

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const A = process.argv.slice(2), si = A.indexOf('--seen'), oi = A.indexOf('--of');
  if (si >= 0) {
    const key = A[si + 1], only = A[si + 2] && !A[si + 2].startsWith('--') ? A[si + 2] : null, f = path.join(ROOT, 'packages', key || '', 'src', COPIES_FILE);
    if (!key || !fs.existsSync(f)) { console.log(`no packages/${key}/src/${COPIES_FILE}`); process.exit(1); }
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    let n = 0;
    for (const c of j.copies || []) if (!only || c.file === only || `packages/${key}/src/${c.file}` === only) {
      const o = path.join(ROOT, c.from);
      if (!fs.existsSync(o)) { console.log(`${c.from} is not there`); process.exit(1); }
      const now = fpOf(fs.readFileSync(o, 'utf8'));
      if (now !== c.seen) { c.seen = now; n++; }
    }
    fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n');
    console.log(n ? `recorded the look at ${n} original(s) in packages/${key}/src/${COPIES_FILE}` : `packages/${key}/src/${COPIES_FILE} was current`);
    process.exit(0);
  }
  const L = oi >= 0 ? A.slice(oi + 1).filter(a => !a.startsWith('--')).flatMap(f => copiesOf(path.relative(ROOT, path.resolve(f)))) : copiesList();
  for (const c of L) console.log(`  ${c.file}  <- ${c.from}${c.bad ? `  (${c.bad})` : c.moved ? `  (the original changed since seen: ${c.seen} -> ${c.now})` : '  (as seen)'}`);
  if (!L.length) console.log(oi >= 0 ? 'no story holds a copy by hand of it' : 'no copies by hand');
  process.exit(L.some(c => c.bad) ? 1 : 0);
}
