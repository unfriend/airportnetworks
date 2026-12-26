// Who takes what (slice P1-8, step 15): the other stories' files each built story takes, read from the builds themselves.
// A story's build names another story's set as '<key>/<set>' in its list of sets, or reads one with use() (the stories
// that wrap or cut it their own way: zoom's and dive's REUSE, the pass story's originals, the exposome's cut, crowds' and
// drawlab's ppicell files, endo's shim of the muscle story's groups); tools/engine/story.mjs records each (its uses), and
// `node packages/<key>/src/build.mjs --uses` prints the record and stops, writing nothing. This tool runs that for every
// build that ends with story.mjs's build() (as tools/engine/all.mjs finds them) and puts the table together; all.mjs, the
// relay's --build (relay/watch.mjs) and tools/packages/publish.mjs find from it the builds a change to a file reaches, so
// no list of who pastes what is kept by hand.
// usage (from the repository root): node tools/engine/uses.mjs            -> the table: each story and what it takes, then
//                                                                            each file taken and who takes it
//                                   node tools/engine/uses.mjs --json     -> { <story>: [{ key, set, rel, upTo }] } (every
//                                                                            built story, [] where it takes nothing)
//                                   node tools/engine/uses.mjs --of <file> ... -> the stories whose build a change to each
//                                                                            file reaches (its own package's, and its takers);
//                                                                            exits 1 for a file that is not there
//                                   (the table ends with the copies by hand, tools/engine/copies.mjs, and with what the
//                                   offline scripts read of another story, tools/engine/ties.mjs)
//                                   node tools/engine/uses.mjs --check    -> exits 1 when a build's --uses fails, or a build
//                                                                            (or a module of its own it imports) names
//                                                                            another story's file by hand, not by use(), or
//                                                                            an offline script (src/models/, src/data/)
//                                                                            reads one its src/ties.json does not name
// exports: storyBuilds, usesTable, reaches, handReads
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import { norm } from './hooks.mjs';
import { copiesList } from './copies.mjs';
import { tiesList, tieFaults, tiesOf } from './ties.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
// a build that ends with story.mjs's build() (or pastes the parts itself), as all.mjs reads it
const endsWithStory = t => ['parts.mjs', 'story.mjs'].some(m => t.includes(`'../engine/${m}'`) || t.includes(`/tools/engine/${m}'`) || t.includes(`'tools', 'engine', '${m}'`));
// the built stories: [{ key, build }] (packages/<key>/src/build.mjs), by key
export function storyBuilds(root = ROOT) {
  const P = path.join(root, 'packages');
  return fs.readdirSync(P).sort().map(k => ({ key: k, build: path.join(P, k, 'src', 'build.mjs') }))
    .filter(b => fs.existsSync(b.build) && endsWithStory(fs.readFileSync(b.build, 'utf8')));
}
// one build's record: { key, uses } or { key, error }
const runUses = (root, b) => new Promise(res => execFile(process.execPath, [b.build, '--uses'], { cwd: root, timeout: 120000, maxBuffer: 8 << 20 }, (err, out) => {
  const line = String(out || '').trim().split('\n').pop() || '';
  let j = null;
  try { j = JSON.parse(line); } catch (e) { /* below */ }
  if (err || !j || !Array.isArray(j.uses)) res({ key: b.key, error: (err ? String(err.message).split('\n')[0] + ': ' : '') + String(out || '').trim().split('\n').slice(-2).join(' ').slice(0, 300) });
  else res({ key: b.key, uses: j.uses });
}));
// the table: { table: { <story>: [{ key, set, rel, upTo }] }, errors: [{ key, error }] } (four builds at a time)
export async function usesTable(root = ROOT) {
  const B = storyBuilds(root), out = new Array(B.length);
  let next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (next < B.length) { const i = next++; out[i] = await runUses(root, B[i]); } }));
  const table = {}, errors = [];
  for (const r of out) { if (r.error) errors.push(r); else table[r.key] = r.uses; }
  return { table, errors };
}
// the stories whose build a change to a file reaches (a path from the repository's root): its own package's (a file of
// packages/<key>/src/ or another file of the package a build may read) and each that takes it; [] for a file no build reads
export function reaches(table, file) {
  const f = String(file).split(path.sep).join('/').replace(/^\.\//, ''), out = new Set();
  const m = /^packages\/([a-z][a-z0-9-]{1,30})\/(.+)$/.exec(f);
  if (m && table[m[1]] !== undefined && m[2].startsWith('src/') && !/^src\/(shots|gen)\//.test(m[2])) out.add(m[1]);
  for (const [k, U] of Object.entries(table)) if (U.some(u => u.rel === f)) out.add(k);
  return [...out].sort();
}
// the places a build (or a module of its own it names, './<name>.mjs' or '<name>.mjs' beside it) names another story's file
// by hand: a path packages/<key>/ or path.join's 'packages', '<key>' outside comments, the key not its own:
// [{ key, file, line, text }]
export function handReads(root = ROOT) {
  const bad = [];
  for (const b of storyBuilds(root)) {
    const src = path.dirname(b.build), files = [b.build];
    for (const m of fs.readFileSync(b.build, 'utf8').matchAll(/['"](?:\.\/)?([\w.-]+\.mjs)['"]/g)) { const f = path.join(src, m[1]); if (f !== b.build && fs.existsSync(f) && !files.includes(f)) files.push(f); }
    for (const f of files) {
      fs.readFileSync(f, 'utf8').split('\n').forEach((raw, i) => {
        const line = norm(raw);
        for (const m of line.matchAll(/packages\/([a-z][a-z0-9-]{1,30})\/|['"]packages['"]\s*,\s*['"]([a-z][a-z0-9-]{1,30})['"]/g)) {
          const k = m[1] || m[2];
          if (k !== b.key && fs.existsSync(path.join(root, 'packages', k))) bad.push({ key: b.key, file: path.relative(root, f).split(path.sep).join('/'), line: i + 1, text: line.slice(0, 140) });
        }
      });
    }
  }
  return bad;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ARGS = process.argv.slice(2), oi = ARGS.indexOf('--of');
  // (--of: a file that is not there, a package key misspelt among them, is refused before the table is read: no build
  // reads it, and saying so would pass a typo for an answer)
  const gone = oi < 0 ? [] : ARGS.slice(oi + 1).filter(a => !a.startsWith('--') && !fs.existsSync(path.resolve(a)));
  if (gone.length) { for (const f of gone) console.log(`${f}: no such file (a misspelt path or package key?)`); process.exit(1); }
  const { table, errors } = await usesTable(ROOT);
  for (const e of errors) console.log(`packages/${e.key}/src/build.mjs --uses failed: ${e.error}`);
  if (ARGS.includes('--json')) { fs.writeSync(1, JSON.stringify(table) + '\n'); process.exit(errors.length ? 1 : 0); }
  if (oi >= 0) {
    const files = ARGS.slice(oi + 1).filter(a => !a.startsWith('--'));
    if (!files.length) { console.log('usage: node tools/engine/uses.mjs --of <file> ...'); process.exit(2); }
    for (const f of files) {
      const rel = path.relative(ROOT, path.resolve(f)), r = reaches(table, rel); console.log(`${f}: ${r.length ? r.join(' ') : 'no story\'s build reads it'}`);
      for (const t of tiesOf(rel, ROOT)) console.log(`  read by the offline script packages/${t.key}/src/${t.file}: ${t.what}`);
    }
    process.exit(errors.length ? 1 : 0);
  }
  // the table: each story and what it takes, by story ({ lbi: ['body', 'web'], micro: ['organs'] }; * a file cut), then
  // each file taken and who takes it
  const takers = Object.entries(table).filter(([, U]) => U.length), by = new Map();
  const w = Math.max(8, ...takers.map(([k]) => k.length)) + 1;
  console.log('who takes what (node tools/engine/uses.mjs; each build\'s --uses, tools/engine/story.mjs):');
  for (const [k, U] of takers) {
    const g = {};
    for (const u of U) { (g[u.key] = g[u.key] || []).push(u.set + (u.upTo ? '*' : '')); if (!by.has(u.rel)) by.set(u.rel, []); if (!by.get(u.rel).includes(k)) by.get(u.rel).push(k); }
    console.log(`  ${k.padEnd(w)}${Object.entries(g).map(([o, s]) => `${o}: ${s.join(' ')}`).join('; ')}`);
  }
  console.log('(* cut before a marker: upTo)');
  console.log('each file taken, and the builds a change to it reaches besides its own story\'s:');
  const fw = Math.max(...[...by.keys()].map(f => f.length)) + 1;
  for (const f of [...by.keys()].sort()) console.log(`  ${f.padEnd(fw)}${by.get(f).sort().join(' ')}`);
  // (and the copies by hand, which no build reads: tools/engine/copies.mjs, the copying story's src/copies.json)
  const C = copiesList(ROOT);
  if (C.length) console.log(`copies by hand (tools/engine/copies.mjs: no build reads them; a change to the original warns):\n${C.map(c => `  ${c.file} <- ${c.from}${c.moved ? ' (the original changed since seen)' : ''}`).join('\n')}`);
  // (and what the scripts that make the data files read of another story: tools/engine/ties.mjs, the reading story's src/ties.json)
  const L = tiesList(ROOT).filter(t => !t.bad);
  if (L.length) console.log(`the offline scripts that read another story's files (tools/engine/ties.mjs: nothing runs them again by itself):\n${L.map(t => `  packages/${t.key}/src/${t.file} <- ${t.from.join(', ')}: ${t.what}`).join('\n')}`);
  console.log(`${takers.length} of ${Object.keys(table).length} built stories take ${by.size} files of ${new Set([...by.keys()].map(f => f.split('/')[1])).size} others`);
  if (ARGS.includes('--check')) {
    const hand = handReads(ROOT), ties = tieFaults(ROOT), wrong = hand.length + errors.length + ties.length;
    for (const t of ties) console.log(t);
    for (const h of hand) console.log(`${h.file}:${h.line}: names another story's file by hand (take it with '<key>/<set>' in the sets list, or use()): ${h.text}`);
    console.log(wrong ? `uses --check: ${errors.length} builds whose --uses failed, ${hand.length} hand reads, ${ties.length} ties of offline scripts not in order` : `uses --check: every build's --uses ran, no build names another story's file by hand, and the ${L.length} ties of offline scripts are named`);
    process.exit(wrong ? 1 : 0);
  }
  process.exit(errors.length ? 1 : 0);
}
