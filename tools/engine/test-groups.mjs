// node tools/engine/test-groups.mjs
// The part groups, the shared default engine files and the duplicate-name check of the story builds (tools/engine/
// groups.mjs; SPEC.md, "Groups, defaults and the duplicate-name check"), in Node, writing only into a folder of the
// system's temporary files (stories made up for the test; left there, as tools/notes/test.mjs leaves its own):
// - the groups are well formed (every part in its area's parts file, none twice), @xr is @xr-core, the comment line and
//   @xr-home (113 parts), @xr-on is @xr with xrOn straight after xrZoom;
// - a group line resolves to the group's own lines in its order and wrapping; -name drops a part from its line, a line
//   it empties goes with the comment above it, the rest of the file stays as it was (line for line);
// - refused, naming the file and the line: an unknown group, a group of another area, a -name the group lacks, a -name
//   with no group, a line mixing a group and parts, drops that leave no part, an indented group line;
// - defaults: a story with no e5_xr.js takes tools/engine/defaults/e5_xr.js (its main.js text as if it held the file), a
//   story with its own keeps it, a missing file with no default (e2_scene.js today, e3_story.js always) is refused; each
//   real story whose own e5_xr.js reads as the default builds the same text without it (the files the main conversation
//   may delete);
// - the duplicate-name check: a part a group brings and the story's own declaration, the same part taken twice (a group
//   and its own //#use line), a variant beside the group's part, a default's part and the story's own, and two of the
//   story's own, each refused with every place named; -name on the group line clears it; and every real story passes.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GROUPS, groupNames, checkGroups, resolve, engineFile, twice, topLevel, DEFAULTS } from './groups.mjs';
import { texts, dupes, ENGINE } from './story.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const throws = (f, re, what) => { let m = null; try { f(); } catch (e) { m = e.message; } ok(m !== null && re.test(m), what, m === null ? 'no error' : m); };
const uses = t => [...t.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'groups-test-'));

// ---- the groups
ok(checkGroups().length === 0, 'every group well formed', checkGroups().join('; '));
const xr = groupNames('xr'), core = groupNames('xr-core'), home = groupNames('xr-home');
ok(xr.length === 113 && core.length === 93 && home.length === 20, '@xr 113 parts (@xr-core 93, @xr-home 20)', [xr.length, core.length, home.length]);
ok(xr.join(' ') === [...core, ...home].join(' '), '@xr is @xr-core then @xr-home, in order');
const on = groupNames('xr-on'), zi = xr.indexOf('xrZoom');
ok(on.join(' ') === [...xr.slice(0, zi + 1), 'xrOn', ...xr.slice(zi + 1)].join(' '), '@xr-on is @xr with xrOn straight after xrZoom');
ok(groupNames('panel').length === 21 && groupNames('audio').length === 26, '@panel 21 parts, @audio 26');
ok(Object.values(GROUPS).every(g => fs.existsSync(path.join(HERE, g.area + '.js'))), 'each group\'s area has a parts file');

// ---- resolving
const R = (t, a = 'e5_xr', f = 'engine/x.js') => resolve(t, a, f);
const X = R('//#use @xr\n').text, XL = X.split('\n');
ok(XL.length === 11 && XL.slice(0, 8).every(l => l.startsWith('//#use ')) && XL[8] === '// the shell\'s Stories screen and the sticks on a carried scene or panel (v270)' && XL[9].startsWith('//#use XR_HOME ') && XL[10] === '', '@xr resolves to 8 //#use lines, the comment line and the XR_HOME line', XL.length);
ok(uses(X).join(' ') === xr.join(' '), 'the resolved lines name the group\'s parts in its order');
ok(XL[0] === GROUPS['xr-core'].text.split('\n')[0], 'the group\'s own wrapping kept (line 1 as written in GROUPS)');
const keep = R('// before\nconst a = 1;\n//#use @xr-core -xrCap\nfunction b() {}\n//#use @xr-home\n// after\n');
const KL = keep.text.split('\n');
ok(KL[0] === '// before' && KL[1] === 'const a = 1;' && KL[10] === 'function b() {}' && KL[11] === GROUPS['xr-home'].text && KL[12] === '// after', 'the lines round a group line stay as they were', KL.length);
ok(KL[2] === GROUPS['xr-core'].text.split('\n')[0].replace(' xrCap', '') && !uses(keep.text).includes('xrCap'), '-xrCap drops xrCap from its line, the rest of the line kept');
ok(keep.uses.filter(u => u.name === 'xrPlace')[0].line === 3 && /@xr-core -xrCap/.test(keep.uses.filter(u => u.name === 'xrPlace')[0].via), 'a part a group brings is told by the line that named the group');
const drop = R('//#use @xr ' + home.map(n => '-' + n).join(' ') + '\n').text;
ok(drop.split('\n').length === 9 && !/Stories screen/.test(drop), 'a line the drops empty goes, and the comment just above it in the group with it');
const two = R('//#use @xr-core @xr-home -ownIdx\n').text;
ok(uses(two).join(' ') === xr.filter(n => n !== 'ownIdx').join(' '), 'two groups on a line, a -name from the second');
ok(R('//#use @panel -sigMain\n', 'e6_panels').text.split('\n').length === 3, '@panel -sigMain: its first two lines (airports, proteins, spatial)');
ok(R('//#use WEBXR XR\n').text === '//#use WEBXR XR\n' && R('//#use WEBXR XR\n').uses.length === 2, 'a plain //#use line stays as it is');
throws(() => R('//#use @nope\n'), /engine\/x\.js line 1: .*no group @nope/, 'an unknown group refused, its file and line named');
throws(() => R('\n//#use @panel\n', 'e5_xr'), /line 2: @panel is a group of e6_panels, not of e5_xr/, 'a group of another area refused');
throws(() => R('//#use @xr-home -xrCap\n'), /-xrCap: @xr-home has no part xrCap/, 'a -name the group lacks refused');
throws(() => R('//#use WEBXR -XR\n'), /with no group/, 'a -name with no group refused');
throws(() => R('//#use @xr xrOn\n'), /names only groups and -names; put xrOn on a \/\/#use line of its own/, 'a line mixing a group and a part refused');
throws(() => R('//#use @xr-home ' + home.map(n => '-' + n).join(' ') + '\n'), /leave @xr-home no part/, 'drops that leave no part refused');
throws(() => R('  //#use @xr\n'), /indented/, 'an indented group line refused');

// ---- defaults, on made-up stories (hello's engine files)
const HELLO = path.join(ROOT, 'packages', 'hello', 'src');
const story = (name, files) => {
  const src = path.join(TMP, name, 'src'), e = path.join(src, 'engine');
  fs.mkdirSync(e, { recursive: true });
  for (const f of ['e1_head', ...ENGINE]) if (files[f] !== null) fs.writeFileSync(path.join(e, f + '.js'), files[f] !== undefined ? files[f] : fs.readFileSync(path.join(HELLO, 'engine', f + '.js'), 'utf8'));
  return src;
};
const SETS = 'SETS.demo = function (K) { return {}; };\n';
const defSrc = story('takes', { e5_xr: null }), D5 = engineFile(defSrc, 'e5_xr');
ok(D5.isDefault && D5.file === 'tools/engine/defaults/e5_xr.js' && D5.text === resolve(fs.readFileSync(path.join(DEFAULTS, 'e5_xr.js'), 'utf8'), 'e5_xr').text, 'a story with no e5_xr.js takes the default', D5.file);
const T1 = texts(defSrc, 'takes', SETS);
ok(T1.own.includes('//#from e5_xr\n' + X) && T1.full.includes('function xrSetup()'), 'its main.js holds the default\'s plain //#use lines, its program the parts');
ok(!/@xr/.test(T1.own), 'no group name reaches main.js');
const ownSrc = story('keeps', { e5_xr: '//#use @xr-core\n// its own\n//#use @xr-home\n' }), O5 = engineFile(ownSrc, 'e5_xr');
ok(!O5.isDefault && /keeps\/src\/engine\/e5_xr\.js$/.test(O5.file) && /\/\/ its own/.test(O5.text) && texts(ownSrc, 'keeps', SETS).own.includes('// its own\n//#use XR_HOME'), 'a story with its own e5_xr.js keeps it');
throws(() => engineFile(story('noscene', { e2_scene: null }), 'e2_scene'), /e2_scene\.js is missing and tools\/engine\/defaults\/ has no e2_scene\.js/, 'a missing file with no default refused');
throws(() => engineFile(story('nostory', { e3_story: null }), 'e3_story'), /e3_story\.js is always the story's own/, 'a missing e3_story.js refused');
// (the real stories whose own e5_xr.js reads as the default: without it, the same main.js text)
const may = [];
for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) {
  const src = path.join(ROOT, 'packages', k, 'src'), f = path.join(src, 'engine', 'e5_xr.js');
  if (!fs.existsSync(f) || engineFile(src, 'e5_xr').text !== D5.text) continue;
  const copy = story('copy-' + k, Object.fromEntries(['e1_head', ...ENGINE].map(e => [e, e === 'e5_xr' ? null : fs.readFileSync(path.join(src, 'engine', e + '.js'), 'utf8')])));
  ok(texts(copy, k, SETS).own === texts(src, k, SETS).own, `${k}: the same main.js text without its e5_xr.js`);
  may.push(k);
}
ok(may.length >= 6, 'the stories whose e5_xr.js may go', may.join(' '));
console.log(`  e5_xr.js equal to the default (may go): ${may.join(', ')}`);

// ---- the duplicate-name check
const files = src => ['e1_head', ...ENGINE].map(f => engineFile(src, f));
const kit = 'function makeKit(THREE) { return {}; }\n';
const D = src => dupes(src, SETS, files(src), kit);
const ownCap = story('owncap', { e5_xr: '//#use @xr\n// a cap of its own\nfunction xrCap(R0) { return R0; }\n' });
let m = D(ownCap);
ok(m.length === 1 && /^xrCap is declared at top level 2 times: the part e5_xr xrCap \(\S*owncap\/src\/engine\/e5_xr\.js line 1, \/\/#use @xr\) and \S*owncap\/src\/engine\/e5_xr\.js line 3\. Keep one: write -xrCap on the group's line/.test(m[0]), 'a group\'s part and the story\'s own: refused, both places named', m.join(' | '));
ok(D(story('dropcap', { e5_xr: '//#use @xr -xrCap\nfunction xrCap(R0) { return R0; }\n' })).length === 0, '-xrCap on the group line: no complaint');
m = D(story('twice', { e5_xr: '//#use @xr\n//#use xrCap\n' }));
ok(m.length === 1 && /the part e5_xr xrCap \(\S+ line 1, \/\/#use @xr\) and the part e5_xr xrCap \(\S+ line 2\)/.test(m[0]) && /take xrCap off the \/\/#use line \(\S+ line 2\)/.test(m[0]), 'the same part taken twice (a group and a line of its own): refused', m.join(' | '));
m = D(story('variant', { e5_xr: '//#use @xr\n//#use xrCap~2\n' }));
ok(m.length === 1 && /the part e5_xr xrCap .* and the part e5_xr xrCap~2/.test(m[0]), 'a variant beside the group\'s part (the replaced part the story forgot to drop): refused', m.join(' | '));
const e4 = fs.readFileSync(path.join(HELLO, 'engine', 'e4_explore.js'), 'utf8');
m = D(story('defcap', { e5_xr: null, e4_explore: e4 + 'function xrCap(R0) { return R0; }\n' }));
ok(m.length === 1 && /the part e5_xr xrCap \(tools\/engine\/defaults\/e5_xr\.js line 1, \/\/#use @xr\) and \S+defcap\/src\/engine\/e4_explore\.js line \d+/.test(m[0]) && /give the story its own engine\/e5_xr\.js \(it takes tools\/engine\/defaults\/e5_xr\.js\): \/\/#use @xr -xrCap/.test(m[0]), 'a default\'s part and the story\'s own: refused, the way out named', m.join(' | '));
m = D(story('ownown', { e4_explore: e4 + 'function helper() {}\nfunction helper() {}\n' }));
ok(m.length === 1 && /^helper is declared at top level 2 times: \S+ownown\/src\/engine\/e4_explore\.js line \d+ and \S+ line \d+\. Keep one: take out one of the story's own/.test(m[0]), 'two of the story\'s own: refused', m.join(' | '));
m = dupes(story('inset', {}), SETS + 'function xrCap(R0) { return R0; }\n', files(path.join(TMP, 'inset', 'src')), kit);
ok(m.length === 1 && /the sets the build gives, line 2/.test(m[0]), 'a set declaring a part\'s name: refused, the sets named', m.join(' | '));
ok(D(story('clean', {})).length === 0, 'hello\'s own files: nothing declared twice');
// (the scanner: a declaration inside a function, a string, a template literal, a comment or a regular expression's line
// is not top level; a const list gives each name)
const tl = topLevel('const a = 1, b = [2, 3], { c, d: e } = o;\nfunction f() {\nconst inner = 1;\n}\nconst s = `\nconst t = 1;\n`;\n/* \nconst u = 1;\n*/\nconst r = /[\'"`]/;\nlet v;\nclass W {}\n').map(d => d.name);
ok(tl.join(' ') === 'a b c e f s r v W', 'top level: a const list, a function, a template literal, a block comment, a regular expression', tl.join(' '));
ok(topLevel('HOST.register(\'k\', function (HOST) {\nconst x = 1;\n', 1).map(d => d.name).join(' ') === 'x', 'top level inside HOST.register\'s function (base 1, e1_head)');
// (every real story: nothing declared twice; their builds run the check too)
for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) {
  const src = path.join(ROOT, 'packages', k, 'src');
  if (!fs.existsSync(path.join(src, 'engine')) || !fs.existsSync(path.join(src, 'build.mjs'))) continue;
  const bf = fs.readFileSync(path.join(src, 'build.mjs'), 'utf8'), E = /const ENGINE = (\[[^\]]*\])/.exec(bf);
  const list = E ? JSON.parse(E[1].replace(/'/g, '"')) : ENGINE;
  const fl = ['e1_head', ...list].map(f => engineFile(src, f)), d = twice(fl, []);
  ok(d.length === 0, `${k}: no name its parts declare is declared twice in its engine files`, d.join(' | '));
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (made-up stories in ${TMP})`);
process.exit(fails ? 1 : 0);
