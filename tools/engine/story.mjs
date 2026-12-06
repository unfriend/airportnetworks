// The end every story's build shares (packages/<key>/src/build.mjs, tools/packages/template/build.mjs): given the sets'
// text the build made, it writes main.js, or checks it, in the form story.json asks for (docs/agents/shell.md, "Stories
// put together when they open"). A build reads its own sets and calls build({ src: here, sets }) as its last line.
// - story.json without engine: main.js is the whole program, as every build wrote it before v276: the head
//   (engine/e1_head.js) with its //#use lines replaced by the parts (tools/engine/parts.mjs expand), @@KEY@@ by the key,
//   the line //@@KIT@@ by the kit and //@@SETS@@ by the sets, then each engine file the same way.
// - story.json with engine (a whole number of 1 or more, v276): main.js is the story's own code, its //#use lines left in,
//   a line //#from <area> before each engine file's text, neither the parts nor the kit pasted; the shell puts the program
//   together when the story opens (engine.js, HOST.engine.assemble, the same text as tools/engine/late.mjs's assemble).
//   --check then also proves, with late.mjs on the sources' parts and with engine.js as it is, that the program put
//   together is byte for byte the whole program above, and that story.json's needs names a shell that has engine.js.
// Each engine file is read as tools/engine/groups.mjs gives it (slice P1-3): the story's own src/engine/<f>.js, or for a
// missing e1_head, e2_scene, e5_xr, e6_panels or e7_app the default in tools/engine/defaults/, its //#use @group lines
// (and -name) put back as the plain //#use lines they stand for; so main.js holds plain //#use lines whichever way the
// story wrote them. Every build (write, --check, --full) first refuses a name the program declares at top level more
// than once (a part it takes and again, or twice in its own text: groups.mjs twice(), the studio's guard), naming each
// place; --check also notes an engine file of the story's own that reads as the default does (it may go).
// usage, from a build:  build({ src: here, sets });   (src: the build's own folder, packages/<key>/src/; engine: the
//                       engine files after the head, the six of every story unless given; args: the build's arguments)
// The build's arguments: none -> writes packages/<key>/main.js; --check -> exits 1 if it is out of date (or the proof
// fails); --full <file> -> writes the whole program to <file> (- : the standard output), in either form.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { expand } from './parts.mjs';
import { assemble, kitText } from './late.mjs';
import { packed } from './pack.mjs';
import { engineFile, twice, resolve, DEFAULTABLE, DEFAULTS } from './groups.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
export const ENGINE = ['e2_scene', 'e3_story', 'e4_explore', 'e5_xr', 'e6_panels', 'e7_app'];
// the oldest shell that can put a story together (v276: engine.js, HOST.loadLate); a story's needs must be at least this
export const FIRST_SHELL = 276;
// a shared name a story's own text may call only on a shell that has it: the name and the release whose engine.js first
// had it (textW, the text memo: v289); a story whose own text calls one needs at least that release, or an older shell
// opens it and its first paint throws (the T2 review, 6 December 2026)
export const NEEDS_FLOOR = { textW: 289 };
const fail = m => { console.log(m); process.exit(1); };
// story.json beside the build's folder, its key checked against the folder's name
export function storyOf(src) {
  const pkg = path.join(src, '..');
  let sj;
  try { sj = JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8').replace(/^﻿/, '')); }
  catch (e) { fail(`No story.json in ${pkg}: copy this folder to packages/<key>/src/ and write packages/<key>/story.json first (tools/packages/SPEC.md).`); }
  const key = sj && sj.key;
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(key || '')) fail('story.json\'s key is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or -.');
  if (path.basename(pkg) !== key) fail(`story.json's key is ${key}, but its folder is ${path.basename(pkg)}.`);
  return { pkg, key, sj, late: Number.isInteger(sj.engine) && sj.engine >= 1 };
}
// the two texts: { full, own, open, files, kit } (own: main.js in the new form; full: the whole program, which is main.js
// without engine; open: the engine files, but the last, that do not end with a newline; files: groups.mjs engineFile()'s
// of e1_head and the engine files, in order; kit: the kit as pasted)
export function texts(src, key, sets, engine = ENGINE) {
  const files = ['e1_head', ...engine].map(f => engineFile(src, f)), E = new Map(files.map(e => [e.area, e]));
  const read = f => E.get(f).text;
  const open = ['e1_head', ...engine].slice(0, -1).filter(f => !read(f).endsWith('\n'));
  const kit = kitText(fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8'));
  let full = expand(read('e1_head'), 'e1_head').split('@@KEY@@').join(key).replace('//@@KIT@@\n', () => kit).replace('//@@SETS@@\n', () => sets);
  for (const f of engine) full += expand(read(f), f);
  let own = '//#from e1_head\n' + read('e1_head').split('@@KEY@@').join(key).replace('//@@SETS@@\n', () => sets);
  for (const f of engine) own += `//#from ${f}\n` + read(f);
  return { full, own, open, files, kit };
}
// the duplicate-name check of a story (groups.mjs twice()): [] or one message a name; the sets are named by the file of
// src/sets/ that declares the name at column 0, where one does (a set pasted from another package: by its line)
export function dupes(src, sets, files, kit) {
  const setFile = (line, n) => {
    const d = path.join(src, 'sets'), re = new RegExp(`^(?:(?:async\\s+)?function\\s*\\*?\\s*|class\\s+|(?:const|let|var)\\s+(?:[^\\n]*[,{\\[]\\s*)?)${n.replace(/\$/g, '\\$')}(?![\\w$])`, 'm');
    const f = fs.existsSync(d) && fs.readdirSync(d).sort().find(f => f.endsWith('.js') && re.test(fs.readFileSync(path.join(d, f), 'utf8')));
    return f ? `the set file ${path.relative(root, path.join(d, f)).split(path.sep).join('/')}` : `the sets the build gives, line ${line}`;
  };
  return twice(files, [[setFile, sets], [() => 'the kit (tools/engine/kit.js)', kit]]);
}
// what is wrong with a story put together, [] when nothing: the program from own must be full, by assemble on the
// sources' parts (late.mjs) and by engine.js as it is (the shell's copy); story.json's needs a shell with engine.js
export function proof(name, sj, own, full, open = []) {
  const bad = [], P = packed();
  // (a file whose last line is a //#use line with no newline after it: in the whole program its last part runs straight
  // into the next file's first line, and no //#from line can stand between them; ending the file with a newline would add
  // one newline to the program there, a change the proof must not hide)
  for (const f of open) bad.push(`engine/${f}.js does not end with a newline: its last line runs into the next file's in the whole program, which a //#from line cannot keep`);
  if (!(Number.isInteger(sj.needs) && sj.needs >= FIRST_SHELL)) bad.push(`story.json's needs is ${sj.needs}: a story put together when it opens needs ${FIRST_SHELL} or later (the shell release whose engine.js its text was built against)`);
  for (const [n, v] of Object.entries(NEEDS_FLOOR)) if (new RegExp(`\\b${n}\\s*\\(`).test(own) && !(sj.needs >= v)) bad.push(`story.json's needs is ${sj.needs}, but the story's own text calls ${n}, which a shell has from release ${v} (NEEDS_FLOOR): raise needs to ${v} or later`);
  let a1 = null, a2 = null;
  try { a1 = assemble(own, P.parts, P.kit); } catch (e) { bad.push(`assemble failed on ${name}: ${e.message}`); }
  if (a1 !== null && a1 !== full) bad.push(`assemble(${name}) differs from the program the build pastes (${a1.length} against ${full.length} characters)`);
  const ef = path.join(root, 'engine.js');
  if (!fs.existsSync(ef)) bad.push('no engine.js: run node tools/engine/pack.mjs');
  else {
    const ctx = { HOST: {} };
    try { vm.runInNewContext(fs.readFileSync(ef, 'utf8'), ctx, { filename: 'engine.js' }); const E = ctx.HOST.engine; a2 = E.assemble(own, E.parts, E.kit); }
    catch (e) { bad.push(`engine.js could not put ${name} together: ${e.message}`); }
    if (a2 !== null && a2 !== full) bad.push(`engine.js puts ${name} together differently from the build (run node tools/engine/pack.mjs)`);
  }
  return bad;
}
// a build's end: write, --check or --full, as the usage above says
export function build({ src, sets, engine = ENGINE, args = process.argv.slice(2) }) {
  const { pkg, key, sj, late } = storyOf(src);
  let T;
  try { T = texts(src, key, sets, engine); } catch (e) { fail(`packages/${key}: ${e.message}`); }
  const { full, own, open, files, kit } = T;
  const dup = dupes(src, sets, files, kit);
  if (dup.length) fail(`packages/${key}: a name a part the story takes declares at top level is declared again (the later one would win, or lose, silently):\n${dup.map(d => '  ' + d).join('\n')}`);
  const out = late ? own : full, target = path.join(pkg, 'main.js'), name = `packages/${key}/main.js`, fi = args.indexOf('--full');
  if (fi >= 0 && args[fi + 1] === '-') { fs.writeSync(1, full); process.exit(0); }   // (--full -: to the standard output, for a test)
  if (fi >= 0) {
    const f = path.resolve(args[fi + 1] || 'full.js');
    fs.writeFileSync(f, full);
    console.log(`wrote the whole program of ${key} to ${f} (${full.length} characters)`);
    process.exit(0);
  }
  if (args.includes('--check')) {
    const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === out;
    console.log(same ? `${name} is up to date` : `${name} is out of date: run node packages/${key}/src/build.mjs`);
    const bad = late ? proof(name, sj, own, full, open) : [];
    for (const b of bad) console.log(b);
    if (late && !bad.length) console.log(`${name} put together (late.mjs and engine.js) is the whole program byte for byte (${full.length} characters)`);
    // (a file of the story's own that reads as the default does: it may go, the build then takes the default)
    for (const e of files) if (!e.isDefault && DEFAULTABLE.includes(e.area) && fs.existsSync(path.join(DEFAULTS, e.area + '.js'))
      && resolve(fs.readFileSync(path.join(DEFAULTS, e.area + '.js'), 'utf8'), e.area).text === e.text) console.log(`note: ${e.file} reads as tools/engine/defaults/${e.area}.js does: it may go (a story with no ${e.area}.js takes the default)`);
    process.exit(same && !bad.length ? 0 : 1);
  }
  fs.writeFileSync(target, out);
  console.log(`wrote ${name} (${(out.length / 1024).toFixed(0)} KB${late ? `, ${(full.length / 1024).toFixed(0)} KB put together` : ''}); then node tools/packages/scan.mjs`);
}
