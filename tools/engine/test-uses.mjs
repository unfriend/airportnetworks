// node tools/engine/test-uses.mjs [--keep]
// The one way to take another story's sets (slice P1-8, step 15; tools/engine/story.mjs's uses, tools/engine/uses.mjs;
// SPEC.md, "Uses"), in Node, writing only into a folder of the system's temporary files (a made-up app: a copy of
// tools/engine and two made-up stories), which it removes when it ends (--keep leaves it, to read; the last line names it):
// - a story that names another story's set in its build's list ('giver/gift') builds the same whole program, byte for
//   byte, as the same story pasting that file by hand; { use, upTo } the same as a cut by hand; the export line goes;
// - its --uses prints what it takes (and writes nothing); use() in a build's own code records too;
// - refused, each with a clear message: a set the other story lacks (its sets named), a story that does not exist, a cut
//   whose marker moved, the story's own set named with its key, a spec that is no use (a path out of the package);
// - the table: uses.mjs's usesTable on the made-up app, reaches() (a change to the taken file reaches the taker, a change to
//   the taker's own source the taker, a file nobody reads nobody), handReads() (a build that reads another story's file by
//   hand is named; a comment that names one is not);
// - the real app, no story named (25 December 2026; two lists of takers by hand until then): every build's --uses runs;
//   every set a build's code names ('<key>/<set>') reaches that story, and every taker the table gives names the giver in
//   its build; no build reads another story's file by hand;
// - (the fix round) a file taken both whole and cut is recorded once each way; all.mjs and uses.mjs --of refuse a file that
//   is not there (a misspelt package key).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { usesTable, reaches, handReads } from './uses.mjs';
import { BESIDE } from './story.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const KEEP = process.argv.includes('--keep');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + String(more).slice(0, 600) : '')); } };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'uses-'));
// the made-up app: tools/engine copied (story.mjs finds its root from its own place), a giver with two sets and a taker
// made from hello's sources (its own build, the template's, with the list of sets changed)
fs.cpSync(path.join(ROOT, 'tools', 'engine'), path.join(TMP, 'tools', 'engine'), { recursive: true });
// (and what story.mjs imports from beside tools/engine/: its BESIDE)
for (const f of BESIDE) { fs.mkdirSync(path.dirname(path.join(TMP, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(TMP, f)); }
const giver = path.join(TMP, 'packages', 'giver'), taker = path.join(TMP, 'packages', 'taker'), tsrc = path.join(taker, 'src');
fs.mkdirSync(path.join(giver, 'src', 'sets'), { recursive: true });
fs.writeFileSync(path.join(giver, 'story.json'), JSON.stringify({ key: 'giver', title: 'Giver', needs: 311 }, null, 2) + '\n');
const GIFT = "// the giver's gift: a constant and a set\nconst GIFT_N = 7;\nSETS.gift = function (K) { return { group: new THREE.Group(), update() {} }; };\nif (typeof module !== 'undefined') module.exports = GIFT_N;\n\n\n";
const TWO = "// a set with a gallery after it\nconst TWO_K = 2;\n\n// the gallery, cut\nSETS.gallery = function () { return {}; };\n";
fs.writeFileSync(path.join(giver, 'src', 'sets', 'gift.js'), GIFT);
fs.writeFileSync(path.join(giver, 'src', 'sets', 'two.js'), TWO);
fs.cpSync(path.join(ROOT, 'packages', 'hello', 'src'), tsrc, { recursive: true, filter: f => !/[\\/](shape\.json|shots)$/.test(f) });
const sj = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'hello', 'story.json'), 'utf8'));
sj.key = 'taker'; delete sj.engine;   // (the whole program: the proof against engine.js is the real stories' --check)
fs.writeFileSync(path.join(taker, 'story.json'), JSON.stringify(sj, null, 2) + '\n');
const B0 = fs.readFileSync(path.join(tsrc, 'build.mjs'), 'utf8');
ok(/^const SETS = \['data', 'ring', 'path'\];$/m.test(B0) && /build\(\{ src: here, sets: SETS, args \}\);/.test(B0), 'hello\'s build names its sets in a list, as the template\'s (this test edits that line)');
// (the list's line replaced; end: the build's last line replaced too, as a build that calls use() itself ends)
const setBuild = (line, end) => fs.writeFileSync(path.join(tsrc, 'build.mjs'), B0.replace(/^const SETS = .*$/m, () => line).replace('build({ src: here, sets: SETS, args });', () => end || 'build({ src: here, sets: SETS, args });'));
const run = (...a) => { const r = spawnSync(process.execPath, [path.join(tsrc, 'build.mjs'), ...a], { cwd: TMP, encoding: 'utf8', maxBuffer: 64 << 20 }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const sh = s => s.trimEnd() + '\n\n', exp = s => s.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '');
const OWN = f => fs.readFileSync(path.join(tsrc, 'sets', f + '.js'), 'utf8');

// ---- the same program as pasting by hand
setBuild("const SETS = ['data', 'giver/gift', 'ring', 'path'];");
const a = run('--full', '-');
ok(a.code === 0 && a.out.includes('const GIFT_N = 7;') && !a.out.includes('module.exports = GIFT_N'), 'a list naming giver/gift builds, the gift pasted, its export line gone', a.out.slice(-400));
setBuild(`const SETS = [{ text: ${JSON.stringify(sh(exp(OWN('data'))) + sh(exp(GIFT)) + sh(OWN('ring')) + sh(OWN('path')))} }];`);
const b = run('--full', '-');
ok(b.code === 0 && a.out === b.out, 'the same whole program, byte for byte, as the four files pasted by hand', `${a.out.length} against ${b.out.length} characters`);
setBuild("const SETS = ['data', { use: 'giver/two', upTo: '\\n// the gallery' }, 'ring', 'path'];");
const c = run('--full', '-');
setBuild(`const SETS = [{ text: ${JSON.stringify(sh(exp(OWN('data'))) + sh(TWO.slice(0, TWO.indexOf('\n// the gallery'))) + sh(OWN('ring')) + sh(OWN('path')))} }];`);
const d = run('--full', '-');
ok(c.code === 0 && c.out === d.out && c.out.includes('const TWO_K = 2;') && !c.out.includes('SETS.gallery'), '{ use, upTo } is the cut by hand (up to the marker, the gallery left out)', c.out.slice(-300));

// ---- --uses, and use() in the build's own code
setBuild("const SETS = ['data', 'giver/gift', 'ring', 'path'];");
let r = run('--uses');
let j = null;
try { j = JSON.parse(r.out.trim().split('\n').pop()); } catch (e) { /* below */ }
ok(r.code === 0 && j && j.key === 'taker' && JSON.stringify(j.uses) === JSON.stringify([{ key: 'giver', set: 'gift', rel: 'packages/giver/src/sets/gift.js' }]), '--uses prints what the build takes', r.out);
ok(!fs.existsSync(path.join(taker, 'main.js')), '--uses (and --full) wrote no main.js');
setBuild("const SETS = ['data', 'ring', 'path'];", "const { use } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);\n" +
  "build({ src: here, sets: [...SETS, { text: '// two\\n' + use('giver/two', { upTo: '\\n// the gallery' }).trimEnd() + '\\n\\n' }], args });");
r = run('--uses');
try { j = JSON.parse(r.out.trim().split('\n').pop()); } catch (e) { j = null; }
ok(r.code === 0 && j && j.uses.length === 1 && j.uses[0].rel === 'packages/giver/src/sets/two.js' && j.uses[0].upTo === true, 'use() in the build\'s own code is recorded too (upTo marked)', r.out);
r = run('--full', '-');
ok(r.code === 0 && r.out.includes('// two\n// a set with a gallery after it\nconst TWO_K = 2;\n\n') && !r.out.includes('SETS.gallery'), 'use() gives the text, cut, for the build to paste its own way', r.out.slice(-300));
// (the fix round) one file taken both whole and cut: two records, so the table's * is right for each
setBuild("const SETS = ['data', 'giver/two', 'ring', 'path'];", "const { use } = await import(pathToFileURL(path.join(root, 'tools', 'engine', 'story.mjs')).href);\n" +
  "use('giver/two', { upTo: '\\n// the gallery' }); use('giver/two'); use('giver/two', { upTo: '\\nSETS' });\nbuild({ src: here, sets: SETS, args });");
r = run('--uses');
try { j = JSON.parse(r.out.trim().split('\n').pop()); } catch (e) { j = null; }
ok(r.code === 0 && j && JSON.stringify(j.uses) === JSON.stringify([{ key: 'giver', set: 'two', rel: 'packages/giver/src/sets/two.js', upTo: true }, { key: 'giver', set: 'two', rel: 'packages/giver/src/sets/two.js' }]),
  'a file taken cut (twice, two markers) and whole: recorded once each way, in the order taken, not once in the first form', r.out);

// ---- refused, each with a clear message
const refused = (line, re, what) => { setBuild(line); const x = run('--full', '-'); ok(x.code === 1 && re.test(x.out), what, x.out.slice(-400)); };
refused("const SETS = ['data', 'giver/nope', 'ring', 'path'];", /use 'giver\/nope': packages\/giver\/src\/sets\/nope\.js is missing \(giver's sets: gift two\)/, 'a set the other story lacks: refused, its sets named');
refused("const SETS = ['data', 'nobody/gift'];", /use 'nobody\/gift': there is no story nobody \(packages\/nobody\/story\.json\)/, 'a story that does not exist: refused');
refused("const SETS = ['data', { use: 'giver/two', upTo: '// moved away' }];", /use 'giver\/two': packages\/giver\/src\/sets\/two\.js has no "\/\/ moved away" to cut it at \(upTo\)/, 'a cut whose marker moved: refused');
refused("const SETS = ['taker/data', 'ring', 'path'];", /packages\/taker: the build takes its own data as a use: name a set of its own without the key/, 'the story\'s own set named with its key: refused');
refused("const SETS = ['data', 'giver/../taker/src/sets/data'];", /use 'giver\/\.\.\/taker\/src\/sets\/data': not <key>\/<set>/, 'a spec that leaves the package: refused');
refused("const SETS = ['data', 'nope'];", /the build names the set nope, but packages\/taker\/src\/sets\/nope\.js is missing/, 'an own set that is missing: refused');
refused("const SETS = ['data', 42];", /a set in the build's list is neither a name/, 'an entry that is none of the forms: refused');

// ---- the table on the made-up app: usesTable, reaches, handReads
setBuild("const SETS = ['data', 'giver/gift', 'ring', 'path'];");
const T = await usesTable(TMP);
ok(!T.errors.length && JSON.stringify(Object.keys(T.table)) === '["taker"]' && T.table.taker.length === 1, 'usesTable: the one built story and what it takes', JSON.stringify(T));
ok(JSON.stringify(reaches(T.table, 'packages/giver/src/sets/gift.js')) === '["taker"]', 'a change to the taken file reaches the taker');
ok(JSON.stringify(reaches(T.table, 'packages/taker/src/sets/ring.js')) === '["taker"]' && JSON.stringify(reaches(T.table, './packages/taker/src/engine/e4_explore.js')) === '["taker"]', 'a change to the taker\'s own source reaches the taker');
ok(reaches(T.table, 'packages/giver/src/sets/two.js').length === 0 && reaches(T.table, 'packages/taker/src/shots/x.js').length === 0 && reaches(T.table, 'packages/taker/main.js').length === 0, 'a file nobody reads reaches nobody (a set not taken, shots/, a built main.js)');
ok(handReads(TMP).length === 0, 'handReads: none while every read goes through the list or use()');
setBuild("const SETS = ['data', 'ring', 'path'];\n// (once: packages/giver/src/sets/gift.js, read by hand; a comment is no read)\nconst handMade = fs.readFileSync(path.join(root, 'packages', 'giver', 'src', 'sets', 'gift.js'), 'utf8');");
const H = handReads(TMP);
ok(H.length === 1 && H[0].key === 'taker' && H[0].line > 0 && /'packages', 'giver'/.test(H[0].text), 'handReads: a build that reads another story\'s file by hand is named (the comment is not)', JSON.stringify(H));

// ---- the real app
const R = await usesTable(ROOT);
ok(!R.errors.length, 'every real build\'s --uses runs', JSON.stringify(R.errors));
// (the builds' own words beside the table: build.mjs and the scripts beside it, comments out, then each '<key>/<set>' that is
// another story's set. A build may name one it pastes only when asked (dive3's): not taken, and its lines not in main.js)
// (and the descriptions of a story's wings, src/wings/<name>.mjs, where it has them: its build reads them and they name the giver)
const codeOf = k => ['.', 'wings'].map(d => path.join(ROOT, 'packages', k, 'src', d)).filter(d => fs.existsSync(d)).flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.mjs') && !f.startsWith('test-')).map(f => fs.readFileSync(path.join(d, f), 'utf8'))).join('\n').replace(/^\s*\/\/.*$/gm, '').replace(/ \/\/ .*$/gm, '');
const BUILDS = fs.readdirSync(path.join(ROOT, 'packages')).sort().filter(k => fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'build.mjs'))), CODE = new Map(BUILDS.map(k => [k, codeOf(k)]));
const named = BUILDS.flatMap(k => [...new Set([...CODE.get(k).matchAll(/'([a-z][a-z0-9-]*)\/([A-Za-z0-9_]+)'/g)].filter(m => m[1] !== k).map(m => `packages/${m[1]}/src/sets/${m[2]}.js`))].filter(f => fs.existsSync(path.join(ROOT, f))).map(f => [k, f]));
const longest = f => fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l) && l.length < 4000).sort((a, b) => b.length - a.length)[0].trim();
const pasted = (k, f) => fs.readFileSync(path.join(ROOT, 'packages', k, 'main.js'), 'utf8').includes(longest(f));
const missed = named.filter(([k, f]) => !reaches(R.table, f).includes(k) && pasted(k, f) || !reaches(R.table, f).includes(f.split('/')[1])).map(([k, f]) => `${f} does not reach ${k}`);
const both = named.filter(([k, f]) => reaches(R.table, f).includes(k));
ok(both.length > 0 && both.some(([k, f]) => pasted(k, f)) && !missed.length, `every set of another story that a real build names and pastes reaches both (${both.length} of ${named.length} named)`, missed.join(' | '));
const strange = Object.entries(R.table).flatMap(([k, L]) => L.filter(u => !new RegExp(`['"/]${u.key}['"/]`).test(CODE.get(k) || '')).map(u => `${k}: ${u.rel}`));
ok(!strange.length, 'every taker the table gives names the giver in its build', strange.join(' | '));
ok(handReads(ROOT).length === 0, 'no real build reads another story\'s file by hand', JSON.stringify(handReads(ROOT)));
// (the fix round) a file that is not there, a misspelt package key: refused by all.mjs and uses.mjs --of, exit 1
for (const [tool, args] of [['all.mjs', ['--check']], ['uses.mjs', ['--of']]]) {
  const x = spawnSync(process.execPath, [path.join(HERE, tool), ...args, 'packages/typo/src/x.js'], { cwd: ROOT, encoding: 'utf8' });
  ok(x.status === 1 && /packages\/typo\/src\/x\.js: no such file \(a misspelt path or package key\?/.test(x.stdout), `${tool} ${args[0]} with a file that is not there: refused, exit 1`, x.stdout + x.stderr);
}

if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (a made-up app in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
