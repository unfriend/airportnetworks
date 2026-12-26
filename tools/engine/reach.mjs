// Which stories a change to the engine's parts reaches (plan row EC, 17 December 2026; tools/engine/SPEC.md, "The
// part-reach record"). A story's src/program.json records the parts it takes by name, not the program they make, so a
// change to a part's text alone rewrites no story's file; this tool names the stories it reaches instead: the parts whose
// code (tools/engine/hooks.mjs's norm: comments and spaces aside) differs between engine.js as it was at a commit (with
// the files of parts kept apart, globe-land.js) and the sources now (pack.mjs's packed()), and the stories whose record
// names one of them. A change to the kit reaches every story that takes the part that brings it (//@@KIT@@, K).
// usage (from anywhere): node tools/engine/reach.mjs [--since <commit>] [--json]
//   --since: the commit to compare with (default HEAD: what is not committed yet); --json: { parts, kit, stories, own }
// tools/engine/all.mjs runs the same (reachSince) after its builds and names the stories with the proofs to run.
// (25 December 2026) And the stories a change does NOT reach: those that keep their own copy of a part that changed (they
// declare its names themselves and do not take it, tools/engine/hooks.mjs ownCopies), which a fix is brought over to by
// hand or not at all: own, ownLines(). Until then a change to the engine's frame was silent about sixteen stories.
// (26 December 2026) And the files a story makes from the parts besides its build (ovary3d's data/shaders.bin, the texts of
// its programs): a package whose src/shaders.mjs exports behind() says itself whether its file is current and what to run:
// behindLines(). all.mjs prints them too, and its --check fails on one.
// exports: engineAt, partsChanged, takers, reachSince, ownLines, behindLines
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { norm, ownCopies } from './hooks.mjs';
import { packed, AWAY } from './pack.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const show = (root, ref, f) => { const r = spawnSync('git', ['show', `${ref}:${f}`], { cwd: root, encoding: 'utf8', maxBuffer: 256 << 20 }); return r.status === 0 ? r.stdout : null; };
// the engine as it was at a commit: { parts: { <area>: { <name>: text } }, kit } (the parts kept apart joined in), or null
// when the commit has no engine.js (or git cannot say); ref null: the files as they are on disk
export function engineAt(ref, root = ROOT) {
  const read = f => ref ? show(root, ref, f) : (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : null);
  const e = read('engine.js');
  if (e === null) return null;
  const ctx = { HOST: {} };
  try {
    vm.runInNewContext(e, ctx, { filename: 'engine.js' });
    for (const [m, a] of Object.entries(AWAY)) { const t = read(a.file); if (t === null) continue; vm.runInNewContext(t, ctx, { filename: a.file }); for (const [area, P] of Object.entries(ctx.HOST[m].parts)) Object.assign(ctx.HOST.engine.parts[area] || (ctx.HOST.engine.parts[area] = {}), P); }
  } catch (x) { return null; }
  return { parts: ctx.HOST.engine.parts, kit: ctx.HOST.engine.kit };
}
// the parts whose code differs: [{ area, name, how: 'changed' | 'gone' | 'new' }], and kit: true when the kit's code did
export function partsChanged(before, after) {
  const out = [], areas = new Set([...Object.keys(before.parts), ...Object.keys(after.parts)]);
  for (const a of [...areas].sort()) {
    const B = before.parts[a] || {}, A = after.parts[a] || {};
    for (const n of new Set([...Object.keys(B), ...Object.keys(A)])) {
      const b = Object.prototype.hasOwnProperty.call(B, n) ? B[n] : null, x = Object.prototype.hasOwnProperty.call(A, n) ? A[n] : null;
      if (b === null) out.push({ area: a, name: n, how: 'new' });
      else if (x === null) out.push({ area: a, name: n, how: 'gone' });
      else if (norm(b) !== norm(x)) out.push({ area: a, name: n, how: 'changed' });
    }
  }
  return { parts: out, kit: norm(before.kit) !== norm(after.kit) };
}
// the stories whose record (src/program.json's parts) names one of the given parts: Map <key> -> ['<area> <name>', ...]
// (a record names a part as the story's main.js does: an old name pack.mjs's ALIAS maps to a changed part reaches its
// takers too, listed '<area> <old> (now <part>)')
export function takers(changed, kit, after, root = ROOT) {
  const want = new Set(changed.map(c => c.area + ' ' + c.name)), out = new Map(), P = path.join(root, 'packages'), via = new Map();
  // (the kit comes with the part whose text holds the //@@KIT@@ line)
  if (kit) for (const [a, X] of Object.entries(after.parts)) for (const [n, t] of Object.entries(X)) if (t.includes('//@@KIT@@')) want.add(a + ' ' + n);
  for (const [a, A] of Object.entries(after.alias || {})) for (const [o, to] of Object.entries(A)) if (want.has(a + ' ' + to)) via.set(a + ' ' + o, to);
  for (const id of via.keys()) want.add(id);
  for (const k of fs.readdirSync(P).sort()) {
    let rec;
    try { rec = JSON.parse(fs.readFileSync(path.join(P, k, 'src', 'program.json'), 'utf8')); } catch (e) { continue; }
    const hit = [];
    for (const [a, ns] of Object.entries(rec.parts || {})) for (const n of ns) if (want.has(a + ' ' + n)) hit.push(a + ' ' + n + (via.has(a + ' ' + n) ? ` (now ${via.get(a + ' ' + n)})` : ''));
    if (hit.length) out.set(k, hit);
  }
  return out;
}
// all of it against a commit: { ok, parts, kit, stories: Map, own: Map } (ok false: the commit's engine.js could not be read;
// own: a part that changed -> the stories that keep their own copy of it; a part that is new or gone has none to bring over)
export function reachSince(ref = 'HEAD', root = ROOT) {
  const before = engineAt(ref, root), after = packed();
  if (!before) return { ok: false, parts: [], kit: false, stories: new Map(), own: new Map() };
  const { parts, kit } = partsChanged(before, after);
  return { ok: true, parts, kit, stories: takers(parts, kit, after, root), own: ownCopies(root, parts.filter(p => p.how === 'changed')) };
}
// own as lines to print, [] when no story keeps a copy
export function ownLines(own) {
  if (!own.size) return [];
  return [`not reached: stories with their own copy of a part that changed (look whether the change belongs there too, by hand):`,
    ...[...own].map(([id, L]) => `  ${id}: ${L.map(([k, names]) => k + (!names.length ? ' (left out)' : names.length === 1 && names[0] === id.split(' ')[1].replace(/~\d+$/, '') ? '' : ` (${names.join(' ')})`)).join(' ')}`)];
}
// what each package's src/shaders.mjs says of its file, [] when all are current (keys: those packages alone)
export async function behindLines(root = ROOT, keys = null) {
  const out = [];
  for (const k of fs.readdirSync(path.join(root, 'packages')).sort()) {
    const f = path.join(root, 'packages', k, 'src', 'shaders.mjs'); if ((keys && !keys.has(k)) || !fs.existsSync(f) || !/^export const behind\b/m.test(fs.readFileSync(f, 'utf8'))) continue;
    try { const l = (await import(pathToFileURL(f).href)).behind(); if (l) out.push(l); } catch (e) { out.push(`packages/${k}/src/shaders.mjs cannot say whether its file is current: ${e.message}`); }
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const A = process.argv.slice(2), si = A.indexOf('--since'), ref = si >= 0 ? A[si + 1] : 'HEAD';
  const r = reachSince(ref);
  if (A.includes('--json')) { console.log(JSON.stringify({ ok: r.ok, parts: r.parts, kit: r.kit, stories: Object.fromEntries(r.stories), own: Object.fromEntries(r.own) })); process.exit(r.ok ? 0 : 1); }
  if (!r.ok) { console.log(`engine.js at ${ref} could not be read (no such commit, or one from before engine.js, v276)`); process.exit(1); }
  for (const l of await behindLines()) console.log(l);
  if (!r.parts.length && !r.kit) { console.log(`no part's code changed since ${ref} (comments and spaces aside)`); process.exit(0); }
  console.log(`parts changed since ${ref}: ${r.parts.map(p => `${p.area} ${p.name}${p.how === 'changed' ? '' : ` (${p.how})`}`).join(', ')}${r.kit ? (r.parts.length ? ', ' : '') + 'the kit' : ''}`);
  const K = [...r.stories.keys()];
  for (const l of ownLines(r.own)) console.log(l);
  if (!K.length) { console.log('no story takes them'); process.exit(0); }
  for (const [k, h] of r.stories) console.log(`  ${k}: ${h.join(', ')}`);
  console.log(`${K.length} stories reached: ${K.join(' ')}\n  prove each the same against a copy at ${ref} (git worktree add <before dir> ${ref}): node tools/engine/progdiff.mjs <before dir> ${K.join(' ')}, then same.mjs, panelsame.mjs and xrsame.mjs <before dir> . --keys ${K.join(',')}; on the headset: node tools/bench/bench.mjs whole ${K.join(' ')}`);
}
