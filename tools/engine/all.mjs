// Rebuilds every built story whose build uses the shared engine parts (tools/engine/parts.mjs), after a part changed.
// usage (from the repository root): node tools/engine/all.mjs          -> runs each package's src/build.mjs, then the miniatures
//                                   node tools/engine/all.mjs --check  -> exits 1 if any build is out of date
//                                   node tools/engine/all.mjs [--check] <file> ...  -> only the builds a change to those files
//                                     reaches, then the index: a file of packages/<key>/ reaches its own story's build and
//                                     each story that takes it (the who-takes-what table, tools/engine/uses.mjs, read from
//                                     the builds' own uses: no hand list); any other file (tools/engine/, the kit, a shared
//                                     tool) every build, as without files; a file that is not there: refused, exit 1
// (Not named build.mjs: the relay's --build takes every tools/<dir>/build.mjs for a story's.)
// v270: the studio's build too (tools/studio/build.mjs), and --check also proves that each part the studio pastes is the
// same text, comments aside, in stories/studio.js and in every built main.js whose engine file of that area names it (the
// studio's built file has no comments). Since 5 December 2026 that is every part the studio takes, in every area: each
// tools/studio/engine file with a //#from <area> line and the parts on its //#use lines (before, e8_xr.js's alone)
// Every package with a packages/<key>/src/build.mjs that uses the parts (it finds them as path.join(root, 'tools',
// 'engine', 'parts.mjs'), or tools/engine/story.mjs, the end every story's build shares): those whose story.json has an
// order first, by it, then the rest (cellstress, crowds, dive, hello, zoom ...) by name. Then the shell's own headset
// Stories screen (tools/home/build.mjs: home.js, v268, which pastes e5_xr.js's and e6_panels.js's parts: a part it pastes
// changed is a shell release, a VERSION bump), the studio, the
// miniatures (tools/lowpoly/build.mjs: lowpoly.js and every package's minis.js) and, last, the index (tools/packages/
// scan.mjs, 4 December 2026: so after a merge of a story's branch this one command makes everything current; a conflict
// in packages/index.json is settled by it). It reads each story.json, not the index, which a merge may leave in conflict.
// v276: engine.js too (tools/engine/pack.mjs, the engine in the shell: every part and the kit, which the shell puts a
// story with story.json's engine together with when it opens; a shell file, so a change to a part is a release).
// A build that reads another package's BUILT file (its main.js) must come after that package's build here; today none
// does: pass pastes airports' and spatial's src/sets/model.js, the exposome airports' src/sets/model.js (cut by c-cut.mjs)
// and ppicell's src/sets/cell.js: all sources, not built files.
// --check also runs tools/engine/hooks.mjs --check (what a story fills, states and hears: TODO, OWN, the typeof rule) and
// (slice P1-8, step 15) tools/engine/uses.mjs --check (every build's --uses runs; no build names another story's file by
// hand, only by '<key>/<set>' or use(): tools/engine/story.mjs's uses), and prints the table's size; and (7 December
// 2026) tools/engine/takenby.mjs --check (the who-takes-what tables of tools/engine/SPEC.md current). A run without --check
// writes those tables too (takenby.mjs, last, with or without files: it rewrites SPEC.md only where a table changed), so
// after a change to who takes what this one command brings them up to date, as it does the index.
// 7 December 2026, the part-reach record: each story's build records its own text's fingerprint and the parts it takes in
// src/program.json (tools/engine/story.mjs); after the builds (or --check's) this names the stories whose program changed
// and the proofs to run: progdiff (what changed), same, panelsame and xrsame against a copy from before, and the whole
// story on the headset (bench.mjs whole). Since 17 December 2026 (plan row EC) the record holds no fingerprint of the
// whole program, so a part's text changed alone rewrites no story's file: the stories it reaches are those whose record
// names a part whose code differs from engine.js at HEAD (tools/engine/reach.mjs; --since <commit> compares with another),
// besides those whose own text changed. (25 December 2026) And it names the stories the change does not reach, since they
// keep their own copy of the part (hooks.mjs ownCopies): a warning, never a failure.
// [--since <commit>]: the commit the parts are compared with (default HEAD).
// (26 December 2026) A file a story makes from the parts with a browser (ovary3d's data/shaders.bin) is not made here: when
// it is behind, the command that makes it is named (reach.mjs behindLines), and --check fails.
// 17 December 2026 (plan row IR), a giver's readers tested: with files of packages/ given, after the builds each story that
// reads one of them (its takers, not the file's own story) is proved too: its own tests (src/test-*.mjs) run and, where
// Playwright with Chromium is installed, it is opened headless (tools/packages/check.mjs --load); the readers with no test
// of their own are named (tools/engine/readers.mjs; --no-readers skips this). The stories that hold a copy by hand of a
// file given are named as a warning (tools/engine/copies.mjs); --check without files prints every copy whose original
// moved since it was seen. Neither copy line ever fails.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { parts } from './parts.mjs';
import { assemble } from './late.mjs';
import { packed } from './pack.mjs';
import { engineFile, hasEngine, GROUPS, groupNames } from './groups.mjs';
import { usesTable, reaches } from './uses.mjs';
import { PROGRAM_MOVED, storyFiles } from './story.mjs';
import { reachSince, ownLines, behindLines } from './reach.mjs';
import { proveReaders } from './readers.mjs';
import { copiesOf, copyWarnings } from './copies.mjs';
import { args as parseFlags } from '../lib/args.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), tools = path.join(here, '..'), root = path.join(tools, '..');
// (the flags declared once, tools/lib/args.mjs, plan row MR: an unknown flag or --since without its commit exits 2 with the usage)
const { values: OPT, positionals: files } = parseFlags({
  tool: 'tools/engine/all.mjs', positionals: '[file ...]',
  usage: 'node tools/engine/all.mjs [--check] [--since <commit>] [--no-readers] [file ...]',
  about: 'Rebuilds every built story, home.js, engine.js, the studio, the miniatures and the index (files given: only the builds a change to them reaches).',
  flags: {
    check: { type: 'boolean', help: 'writes nothing; exits 1 if any build is out of date' },
    since: { type: 'string', value: '<commit>', help: 'the commit the parts are compared with (default HEAD)' },
    'no-readers': { type: 'boolean', help: 'with files of packages/: do not prove the stories that read them' },
  },
});
const check = OPT.check;
// (files given: only the builds a change to them reaches, from the who-takes-what table; a file outside packages/ means all)
const since = OPT.since || 'HEAD';
const changed = files.map(f => path.relative(root, path.resolve(f)).split(path.sep).join('/'));
// (a file that is not there is refused before anything runs: a misspelt path or package key would otherwise reach no build
// and pass for done; for a file you deleted, run all.mjs without files)
const gone = changed.filter(f => !fs.existsSync(path.join(root, f)));
if (gone.length) { for (const f of gone) console.log(`${f}: no such file (a misspelt path or package key? for a file deleted, run node tools/engine/all.mjs without files)`); process.exit(1); }
let only = null;
const readers = new Set();
if (changed.length && changed.every(f => f.startsWith('packages/'))) {
  const { table, errors } = await usesTable(root);
  for (const e of errors) console.log(`packages/${e.key}/src/build.mjs --uses failed: ${e.error}`);
  if (errors.length) process.exit(1);
  only = new Set();
  for (const f of changed) {
    const r = reaches(table, f), own = (/^packages\/([^/]+)\//.exec(f) || [])[1];
    r.forEach(k => { only.add(k); if (k !== own) readers.add(k); });
    console.log(`${f}: ${r.length ? r.join(' ') : 'no story\'s build reads it'}`);
    for (const c of copiesOf(f, root)) console.log(`warn: ${c.file} is a copy by hand of ${f} (tools/engine/copies.mjs; no build reads it): look whether the change belongs there too, then node tools/engine/copies.mjs --seen ${c.key}`);
  }
}
// (a build that ends with tools/engine/story.mjs's build() uses the parts through it)
const uses = f => { const t = fs.readFileSync(f, 'utf8'); return ['parts.mjs', 'story.mjs'].some(m => t.includes(`'../engine/${m}'`) || t.includes(`/tools/engine/${m}'`) || t.includes(`'tools', 'engine', '${m}'`)); };
const named = fs.readdirSync(path.join(root, 'packages')).sort();
const place = k => { try { const o = JSON.parse(fs.readFileSync(path.join(root, 'packages', k, 'story.json'), 'utf8')).order; return Number.isInteger(o) ? o : Infinity; } catch (e) { return Infinity; } };
const builds = named.map(k => [k, place(k)]).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).filter(([k]) => !only || only.has(k)).map(([k]) => path.join(root, 'packages', k, 'src', 'build.mjs'))
  .filter(f => fs.existsSync(f) && uses(f));
// (then home.js, the shell's headset Stories screen, tools/home/build.mjs; and the miniatures: lowpoly.js and every
// package's minis.js, tools/lowpoly/build.mjs; with files of packages/ given, only the index after the stories)
if (!only) {
  if (fs.existsSync(path.join(tools, 'home', 'build.mjs'))) builds.push(path.join(tools, 'home', 'build.mjs'));
  builds.push(path.join(here, 'pack.mjs'));   // (v276: engine.js, the engine in the shell: every part and the kit, for the stories put together when they open)
  if (fs.existsSync(path.join(tools, 'studio', 'build.mjs'))) builds.push(path.join(tools, 'studio', 'build.mjs'));
  builds.push(path.join(tools, 'lowpoly', 'build.mjs'));
}
builds.push(path.join(tools, 'packages', 'scan.mjs'));
// (the part-reach record, 7 December 2026: each story's src/program.json, tools/engine/story.mjs. A write reads the
// records before and after the builds; --check reads the builds' lines that say a record's program changed. Either way
// the stories whose program changed are named, with the proofs to run: the record holds a fingerprint of the program
// without comments and spaces, so a changed one is a changed program, which only the proofs can call the same)
const recOf = k => { try { return JSON.parse(fs.readFileSync(path.join(root, 'packages', k, 'src', 'program.json'), 'utf8')).program || null; } catch (e) { return null; } };
const before = new Map(named.map(k => [k, recOf(k)])), moved = new Set(), first = new Set();
let bad = 0;
for (const f of builds) {
  let out = '';
  try { out = String(execFileSync(process.execPath, [f, ...(check ? ['--check'] : [])], { cwd: root, stdio: check ? ['ignore', 'pipe', 'inherit'] : 'inherit' }) || ''); }
  catch (e) { bad++; out = String(e.stdout || ''); }
  if (!check) continue;
  process.stdout.write(out);
  for (const m of out.matchAll(PROGRAM_MOVED)) (m[2] ? first : moved).add(m[1]);
}
if (!check) for (const k of named) { const a = before.get(k), b = recOf(k); if (b && a && a !== b) moved.add(k); else if (b && !a) first.add(k); }
if (first.size) console.log(`first part-reach records (src/program.json${check ? ', not written yet' : ''}): ${[...first].join(' ')}`);
// (the stories that take a part whose code changed since the commit: tools/engine/reach.mjs, their records' parts)
const R = reachSince(since, root), byPart = [...R.stories.keys()].filter(k => !only || only.has(k));
if (!R.ok) console.log(`(engine.js at ${since} could not be read: the stories a part's change reaches are not named)`);
else if (R.parts.length || R.kit) console.log(`parts changed since ${since}: ${R.parts.map(p => `${p.area} ${p.name}${p.how === 'changed' ? '' : ` (${p.how})`}`).join(', ')}${R.kit ? (R.parts.length ? ', ' : '') + 'the kit' : ''}; ${byPart.length ? `taken by ${byPart.join(' ')}` : 'no story takes them'}`);
// (and those it does not reach: a story that keeps its own copy of a part that changed, 25 December 2026)
for (const l of ownLines(R.own)) console.log(l);
// (and the files a build does not make: what to run for each that is behind)
for (const l of await behindLines(root, only)) { if (check) bad++; console.log(l); }
const ownMoved = [...moved];
for (const k of byPart) moved.add(k);
if (moved.size) {
  const K = [...moved], ks = K.join(','), B = '<before dir>';
  console.log(`programs changed (${[ownMoved.length ? `the story's own text, src/program.json${check ? ': rebuild them with node tools/engine/all.mjs' : ''}: ${ownMoved.join(' ')}` : '', byPart.length ? `a part they take: ${byPart.join(' ')}` : ''].filter(Boolean).join('; ')}): ${K.join(' ')}\n`
    + `  against a copy from before the change (git worktree add ${B} ${byPart.length ? since : '<commit>'}), what changed: node tools/engine/progdiff.mjs ${B} ${K.join(' ')}\n`
    + `  then prove each the same: node tools/engine/same.mjs ${B} . --keys ${ks}\n`
    + `                            node tools/engine/panelsame.mjs ${B} . --keys ${ks}\n`
    + `                            node tools/engine/xrsame.mjs ${B} . --keys ${ks}\n`
    + `  and on the headset, each story whole: node tools/bench/bench.mjs whole ${K.join(' ')}`);
}
// the identity of the parts the studio shares with the stories (--check only): a part's code lines, its comments taken
// out as the studio's build takes them (a line of only a comment goes; a block comment in a line is a space; a comment
// after code goes), each line's spaces folded, must appear as one run of lines in each built file that pastes it. (5
// December 2026: the line comments go first, so a '/*' inside one, zoom's "sets/*.md", no longer opens a block comment
// that swallows the parts after it; no '/*' stands in a string or a regular expression of any part or built story)
if (check && !only) {
  const code = t => t.split('\n').map(l => l.replace(/(^|\s+)\/\/.*$/, '')).join('\n').replace(/\/\*[\s\S]*?\*\//g, ' ').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  // (a group on a studio //#use line, //#use @netview: its parts, as the studio's build resolves it)
  const useOf = f => { const u = new Set(); if (fs.existsSync(f)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) for (const x of n[0] === '@' && Object.prototype.hasOwnProperty.call(GROUPS, n.slice(1)) ? groupNames(n.slice(1)) : [n]) u.add(x); return u; };
  // (a story's engine file as its build reads it, P1-3: its own or the default, its groups resolved, tools/engine/groups.mjs;
  // F2: an //#extend file's default and own lines, and the parts the build adds for the rows of PANES, story.mjs storyFiles)
  const filesOf = new Map(), storyUse = (k, area) => {
    const src = path.join(root, 'packages', k, 'src');
    if (!fs.existsSync(path.join(src, 'engine')) || !hasEngine(src, area)) return new Set();
    if (!filesOf.has(k)) { let F = null; try { F = new Map(storyFiles(src, k).map(e => [e.area, e])); } catch (e) { /* each file alone */ } filesOf.set(k, F); }
    const F = filesOf.get(k);
    return new Set(((F && F.get(area)) || engineFile(src, area)).uses.map(u => u.name));
  };
  // (every part the studio takes: [area, name], from each studio engine file's //#from line and its //#use lines)
  const shared = [], SE = path.join(tools, 'studio', 'engine'), built = new Map();
  for (const f of fs.readdirSync(SE).filter(f => f.endsWith('.js')).sort()) {
    const m = /^\/\/#from (\S+)[ \t]*$/m.exec(fs.readFileSync(path.join(SE, f), 'utf8'));
    if (m) for (const name of useOf(path.join(SE, f))) shared.push([m[1], name]);
  }
  // (a story put together when it opens, story.json's engine, v276: its main.js is its own code, so the program is read)
  const PK = packed(), whole = f => { const t = fs.readFileSync(f, 'utf8'), sj = path.join(path.dirname(f), 'story.json'); let e; try { e = JSON.parse(fs.readFileSync(sj, 'utf8')).engine; } catch (x) { /* none */ } return e ? assemble(t, PK.parts, PK.kit, PK.alias) : t; };
  const text = f => { if (!built.has(f)) built.set(f, '\n' + code(whole(f)) + '\n'); return built.get(f); };
  let n = 0, miss = [];
  const per = {};
  for (const [area, name] of shared) {
    per[area] = (per[area] || 0) + 1;
    const P = parts(area);
    if (!P.has(name)) { miss.push(`tools/engine/${area}.js has no part ${name}`); continue; }
    const want = '\n' + code(P.get(name)) + '\n', where = [path.join(root, 'stories', 'studio.js')];
    for (const k of named) if (storyUse(k, area).has(name)) where.push(path.join(root, 'packages', k, 'main.js'));
    for (const f of where) { n++; if (!fs.existsSync(f) || !text(f).includes(want)) miss.push(`${path.relative(root, f)}: ${area} ${name}`); }
  }
  const areas = Object.entries(per).map(([a, c]) => `${a} ${c}`).join(', ');
  if (miss.length) { bad++; console.log(`the parts the studio shares differ from tools/engine in: ${miss.join(', ')}`); }
  else console.log(`${shared.length} parts the studio shares (${areas}): the same text, comments aside, in all ${n} places`);
}
// the replacements of shared parts and the stated names (--check only; tools/engine/hooks.mjs: a TODO or OWN pair no longer
// replaced, or a part that reads a stated name without typeof on its line, fails; a NEW replacement only warns)
if (check && !only) {
  try { execFileSync(process.execPath, [path.join(here, 'hooks.mjs'), '--check'], { cwd: root, stdio: 'pipe' }); console.log('hooks.mjs --check: the TODO and OWN lists are current, every stated name read with typeof'); }
  catch (e) { bad++; console.log(String(e.stdout || e.message).trim().split('\n').filter(l => /no longer replaced|without typeof|NEW/.test(l)).join('\n') || 'hooks.mjs --check failed'); }
}
// the who-takes-what table (--check only; tools/engine/uses.mjs --check: every build's --uses runs, no build names another
// story's file by hand, and no offline script reads one its ties.json does not name: each such line says where), its size printed
if (check && !only) {
  try { const out = execFileSync(process.execPath, [path.join(here, 'uses.mjs'), '--check'], { cwd: root, stdio: 'pipe' }).toString().trim().split('\n'); console.log(`uses.mjs --check: ${out[out.length - 2]}; no build names another story's file by hand, every tie of an offline script is named`); }
  catch (e) { bad++; console.log(String(e.stdout || e.message).trim().split('\n').filter(l => /by hand|failed|uses --check|ties\.json/.test(l)).join('\n') || 'uses.mjs --check failed'); }
}
// the who-takes-what tables of tools/engine/SPEC.md (tools/engine/takenby.mjs, 7 December 2026: each table between its
// markers as the builds' sources give it; about two seconds). --check: checked (not with files, as the checks above); a
// build: written, with or without files, since a story's engine file given here may change who takes what
if (!check || !only) {
  const how = check ? ['--check'] : [], name = `takenby.mjs${check ? ' --check' : ''}`;
  try { console.log(`${name}: ` + execFileSync(process.execPath, [path.join(here, 'takenby.mjs'), ...how], { cwd: root, stdio: 'pipe' }).toString().trim()); }
  catch (e) { bad++; console.log(String(e.stdout || e.message).trim() || `${name} failed`); }
}
// (copies by hand whose original moved since seen: a warning, never a failure)
if (check && !only) { const W = copyWarnings(root); for (const w of W) console.log(w); if (!W.length) console.log('copies by hand (tools/engine/copies.mjs): every original as its copy last saw it'); }
// (a giver's readers, IR: each story that reads a file given, proved; not after a failed build, which says enough)
let unproved = 0;
if (readers.size && !OPT['no-readers']) {
  if (bad) console.log(`the readers (${[...readers].join(' ')}) are not proved: a build failed above`);
  else {
    console.log(`proving the stories that read the files given: ${[...readers].join(' ')}`);
    const r = await proveReaders([...readers], { root });
    unproved = r.failed.length;
    console.log(unproved ? `${unproved} of the readers' proofs failed (above)` : `the readers proved (${r.loaded ? 'their own tests, and each opened headless' : 'their own tests'})`);
  }
}
console.log(`${builds.length} builds ${check ? 'checked' : 'run'}${bad ? `, ${bad} ${check ? 'out of date' : 'failed'}` : ''}`);
if (unproved) process.exit(1);
process.exit(bad ? 1 : 0);
