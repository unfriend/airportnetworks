// node tools/engine/test-extend.mjs [--keep]
// F2 (8 December 2026): defaults a story adds to (//#extend, tools/engine/groups.mjs extended()) and the parts each pane row
// draws with, added by the build (tools/engine/story.mjs rowAdds, storyFiles); tools/engine/SPEC.md, "Extending a default"
// and "The row parts the build adds". In Node, writing only into a folder of the system's temporary files (stories made up
// from the template), which it removes when it ends (--keep leaves it; the last line names it):
// - the merge: the default's lines up to and with its last //#use line, the own lines, the rest of the default (the head:
//   before KEY and the sets' line; the app: before the closing of HOST.register's function; the panel: at the end), each
//   line's file and line kept for messages; an //#extend line alone is the default's text; groups on the own lines resolved;
// - -name: a part dropped from a plain line, a line it empties going with the comment lines just above it, a group line of
//   the default given the -name; the story's own declaration in its place builds clean;
// - refused, the file and line named: //#extend on another line, on a file with no default, a word that is no -name, a
//   -name the default lacks, a part the own lines take that the default takes too; and, by the duplicate-name check, a
//   variant beside the default's part and the story's own const beside a default's part, each saying to write the -name on
//   the //#extend line (and a story that takes a default whole, to begin its own file with //#extend -name);
// - the default's later change reaches an extending story (a changed copy of tools/engine/defaults/), not a whole copy;
// - the build adds the parts the rows draw with: a num row's numRow, a search row's searchField, KROWS, drawKeyboard and
//   xrPickSuggestion, the list row's drawList, in the parts files' order after the file's last //#use line with its
//   comment; to a default and to an //#extend file, never to a whole copy (whose build still fails, naming the line); none
//   for a name the story declares or a variant it takes (stats~3), none on the page's side (e4_explore.js is the story's);
// - every real story and every template, found in the tree, none named (25 December 2026; until then two lists of keys by
//   hand, to which 16 of 17 new stories had to be added): each part the build adds is one a row of that story draws with,
//   by a table of its own here (ROW_OF; one it lacks, its own build refuses); an //#extend file changes something of its
//   default (one that does not is a file to take away) and is in its story's own record (src/program.json's extends); a
//   starter package, starter-<kind>, reads as its template-<kind> does, the parts added and the //#extend files alike;
//   template's and template-globe's numRow (F4: their slider is a field row, { field: 'size' } and { field: 'pinH' }, read
//   as its field's num row). That a story new.mjs has just written has its template's engine files:
//   tools/packages/test-new.mjs; from then on its author may extend what the story needs;
// - airports' head (an //#extend file) reads as its whole copy did, byte for byte; the part-reach record names the
//   defaults extended only where there is one.
import fs from 'fs';
import os from 'os';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { engineFile, resolve, isFilm, DEFAULTS } from './groups.mjs';
import { slices as cutSets } from './slices.mjs';
import { spawnSync } from 'node:child_process';
import { scriptFaults } from './names.mjs';
import { texts, dupes, compiles, needDecl, needsBad, needsFloor, rowParts, rowAdds, storyFiles, programText, ROWS_MADE, ENGINE, ADD_NOTE, withOrder } from './story.mjs';
import { parts as partsMap } from './parts.mjs';
import { slim } from './slim.mjs';
import { patches, words } from './patches.mjs';
import { read as readTimeline, pasteText } from './timeline.mjs';
import { read as readWords, pasteText as pasteWords } from './text.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const throws = (f, re, what) => { let m = null; try { f(); } catch (e) { m = e.message; } ok(m !== null && re.test(m), what, m === null ? 'no error' : m); };
const uses = t => [...t.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'extend-test-')), KEEP = process.argv.includes('--keep');
process.on('exit', () => { if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true }); });
const DEF = f => fs.readFileSync(path.join(DEFAULTS, f + '.js'), 'utf8');

// made-up stories from the template (its e3_story.js and e4_explore.js; the other five the defaults unless given)
const TPL = path.join(ROOT, 'tools', 'packages', 'template');
const tplFile = f => fs.readFileSync(path.join(TPL, 'engine', f + '.js'), 'utf8');
const story = (name, files = {}) => {
  const src = path.join(TMP, name, 'src'), e = path.join(src, 'engine');
  fs.mkdirSync(e, { recursive: true });
  for (const f of ['e1_head', ...ENGINE]) {
    const t = files[f] !== undefined ? files[f] : f === 'e3_story' || f === 'e4_explore' ? tplFile(f) : null;
    if (t !== null) fs.writeFileSync(path.join(e, f + '.js'), t);
  }
  return src;
};
// (the sets as the build gives them: with the SET_ORDER it writes from them, F3, as the template declares none; then the
// timeline and, since T1, the template's words, src/text.json, as the build pastes them)
const SETS = withOrder('SETS.orb = function (K) { return {}; };\n' + pasteText(readTimeline(TPL).data) + pasteWords(readWords(TPL).data), '');
const kit = 'function makeKit(THREE) { return {}; }\n';
const clean = (src, key) => { const T = texts(src, key, SETS); return { T, dup: dupes(src, SETS, T.files, kit), comp: compiles(T.full), nd: needDecl(T.own) }; };
const lines = t => t.split('\n');

// ---- the merge
{
  const head = DEF('e1_head'), HL = lines(head), last = HL.map(l => /^\/\/#use /.test(l)).lastIndexOf(true);
  const src = story('head', { e1_head: '//#extend\n// the small helpers, before the sets\n//#use smin smax perp\n' }), E = engineFile(src, 'e1_head');
  const want = [...HL.slice(0, last + 1), '// the small helpers, before the sets', '//#use smin smax perp', ...HL.slice(last + 1)].join('\n');
  ok(E.text === want && E.raw === want, 'the head: the own lines straight after the default\'s last //#use line (before KEY, pkgUrl, SETS and //@@SETS@@)', E.text.slice(0, 200));
  ok(E.extends === 'tools/engine/defaults/e1_head.js' && !E.isDefault && /head\/src\/engine\/e1_head\.js$/.test(E.file) && E.drops.length === 0, 'an //#extend file: its own path, extends the default, not a default itself');
  const u = E.uses.find(x => x.name === 'smin'), d = E.uses.find(x => x.name === 'D2R');
  ok(u && u.line === 3 && /head\/src\/engine\/e1_head\.js$/.test(u.file) && u.def === false && d && d.line === last + 1 && d.file === 'tools/engine/defaults/e1_head.js' && d.def === true, 'each use knows its file and line, the default\'s or the own', JSON.stringify([u, d]));
  const C = clean(src, 'head');
  ok(C.dup.length === 0 && C.comp === null && C.nd.length === 0 && /^const pkgMeta = /m.test(C.T.own) && C.T.own.indexOf('//#use smin smax perp') < C.T.own.indexOf('const KEY = '), 'it builds clean, its parts before the key and the sets', C.dup.concat(C.nd).join(' | '));
  const app = DEF('e7_app'), A = engineFile(story('app', { e7_app: '//#extend\n// its own, at the end\nconst OWN_END = 1;\n' }), 'e7_app');
  ok(A.text === resolve(app, 'e7_app').text.replace(/\}\);\n$/, '') + '// its own, at the end\nconst OWN_END = 1;\n});\n', 'the app: the own lines before the closing of HOST.register\'s function', A.text.slice(-80));
  const P = engineFile(story('panel', { e6_panels: '//#extend\nconst OWN = 1;' }), 'e6_panels');
  ok(P.text === DEF('e6_panels') + 'const OWN = 1;\n', 'the panel: the own lines at the end (an own file with no last newline: the default\'s ends it)', JSON.stringify(P.text.slice(-60)));
  ok(engineFile(story('bare', { e6_panels: '//#extend\n' }), 'e6_panels').text === resolve(DEF('e6_panels'), 'e6_panels').text, 'an //#extend line alone: the default\'s text');
  const G = engineFile(story('grp', { e2_scene: '//#extend\n//#use @globe-look\n' }), 'e2_scene');
  ok(!/@globe-look/.test(G.text) && G.uses.filter(x => x.name === 'GLOBE_LAND' && x.def === false && x.line === 2 && /@globe-look/.test(x.via)).length === 1 && uses(G.text).slice(-17).join(' ') === uses(resolve('//#use @globe-look', 'e2_scene').text).join(' '), 'a group on the own lines: resolved, its parts told by the own line that named it');
  throws(() => engineFile(story('grp2', { e5_xr: '//#extend\n//#use @xr-home\n' }), 'e5_xr'), /e5_xr\.js line 2: XR_HOME is taken by tools\/engine\/defaults\/e5_xr\.js too \(line 1\)/, 'a group on the own lines holding a part the default takes: refused, both lines named');
}

// ---- -name
{
  const P = engineFile(story('drops', { e6_panels: '//#extend -sigMainS -XR_TITLE\nconst sigMainS = () => \'own\';\nconst XR_TITLE = \'Own\';\n' }), 'e6_panels');
  ok(!lines(P.text).includes('//#use sigMainS') && lines(P.text).includes('//#use XR_HERE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane') && !uses(P.text).includes('sigMainS') && !uses(P.text).includes('XR_TITLE'), '-sigMainS takes its line, -XR_TITLE its name off its line');
  ok(lines(P.text).length === lines(DEF('e6_panels')).length - 1 + 2 && P.drops.join(' ') === 'sigMainS XR_TITLE', 'one line fewer, two own lines more', lines(P.text).length);
  const C = clean(path.join(TMP, 'drops', 'src'), 'drops');
  ok(C.dup.length === 0 && C.comp === null, 'the story\'s own sigMainS and XR_TITLE in place of the dropped parts: built clean', C.dup.join(' | '));
  const all = engineFile(story('dropall', { e6_panels: '//#extend -drawTabPane -drawPane -flow -head~2 -vSlider -stats\n' }), 'e6_panels');
  ok(!/explore mode's pane for each tab/.test(all.text) && !/drawTabPane/.test(all.text) && /^\/\/#use drawExplorePane$/m.test(all.text), 'a line the drops empty goes, with the comment lines just above it');
  const X = engineFile(story('xrcap', { e5_xr: '//#extend -xrCap\n// a cap of its own\nfunction xrCap(R0) { return R0; }\n' }), 'e5_xr');
  ok(lines(X.raw)[0] === '//#use @xr -xrCap' && !X.uses.some(x => x.name === 'xrCap') && X.uses.length === 112, 'a group line of the default gets the -name (//#use @xr -xrCap)', lines(X.raw)[0]);
  ok(clean(path.join(TMP, 'xrcap', 'src'), 'xrcap').dup.length === 0, 'its own xrCap beside @xr -xrCap: nothing declared twice');
  const N = engineFile(story('narr', { e7_app: '//#extend -narrationName -narrationFile~2 -hasNarration~2 -audioInit~2 -audioLang\n' }), 'e7_app'), NL = lines(N.text);
  ok(NL[1] === '// ------------------------------------------------------------- narration --' && /^\/\/#use audioSync /.test(NL[2]) && !/Captions only/.test(N.text), 'a section\'s header above a dropped line stays (// ---- narration --), the comment lines below it go', NL.slice(0, 3).join(' / '));
}

// ---- refused
{
  throws(() => engineFile(story('line2', { e6_panels: '// first\n//#extend\n' }), 'e6_panels'), /line2\/src\/engine\/e6_panels\.js line 2: \/\/#extend stands only on the file's first line/, '//#extend on line 2 of a whole file: refused');
  throws(() => engineFile(story('line3', { e6_panels: '//#extend\n// x\n//#extend\n' }), 'e6_panels'), /e6_panels\.js line 3: \/\/#extend stands only on the file's first line/, 'a second //#extend: refused');
  throws(() => engineFile(story('e3ext', { e3_story: '//#extend\n' + tplFile('e3_story') }), 'e3_story'), /e3_story\.js line 1: \/\/#extend adds to the default of the same name, and tools\/engine\/defaults\/ has none \(e3_story\.js is always the story's own/, 'an //#extend e3_story.js: refused (no default)');
  const NODEF = path.join(TMP, 'no-defaults');
  fs.mkdirSync(NODEF, { recursive: true });
  throws(() => engineFile(story('nodef', { e2_scene: '//#extend\n' }), 'e2_scene', NODEF), /line 1: \/\/#extend adds .* has none \(no e2_scene\.js\)/, 'an //#extend file whose default is not there: refused');
  throws(() => engineFile(story('word', { e6_panels: '//#extend sigMainS\n' }), 'e6_panels'), /line 1: \/\/#extend takes only -names.*not sigMainS/, 'a word on the //#extend line that is no -name: refused');
  throws(() => engineFile(story('nope', { e6_panels: '//#extend -nope -sigMainS\n' }), 'e6_panels'), /line 1: -nope: tools\/engine\/defaults\/e6_panels\.js takes no part nope/, 'a -name the default does not take: refused');
  throws(() => engineFile(story('variant1', { e7_app: '//#extend -audioInit\n' }), 'e7_app'), /line 1: -audioInit: tools\/engine\/defaults\/e7_app\.js takes no part audioInit; it takes audioInit~2: a variant is dropped by its whole name \(-audioInit~2\)/, 'a variant dropped by its plain name: refused, the whole name to write named');
  throws(() => engineFile(story('variant2', { e6_panels: '//#extend -vSlider~2\n' }), 'e6_panels'), /takes no part vSlider~2; it takes vSlider: a variant is dropped by its whole name \(-vSlider\)/, 'a variant the default does not take: refused, the one it takes named');
  ok(engineFile(story('variant3', { e7_app: '//#extend -audioInit~2\nfunction audioInit() {}\n' }), 'e7_app').uses.every(u => u.name !== 'audioInit~2'), '-audioInit~2 drops the variant');
  throws(() => engineFile(story('both', { e6_panels: '//#extend\n// again\n//#use vSlider numRow\n' }), 'e6_panels'), /both\/src\/engine\/e6_panels\.js line 3: vSlider is taken by tools\/engine\/defaults\/e6_panels\.js too \(line 20\): take it off this line, or write -vSlider on the \/\/#extend line/, 'a part the own lines take that the default takes too: refused');
  ok(engineFile(story('moved', { e6_panels: '//#extend -vSlider\n//#use vSlider\n' }), 'e6_panels').uses.filter(x => x.name === 'vSlider').length === 1, 'dropped there and taken here: allowed (one vSlider)');
  const files = src => ['e1_head', ...ENGINE].map(f => engineFile(src, f));
  let m = dupes(story('variant', { e6_panels: '//#extend\n//#use stats~3\n' }), SETS, files(path.join(TMP, 'variant', 'src')), kit);
  ok(m.length === 1 && /^stats is declared at top level 2 times: the part e6_panels stats \(tools\/engine\/defaults\/e6_panels\.js line 20\) and the part e6_panels stats~3 \(\S+variant\/src\/engine\/e6_panels\.js line 2\)\. Keep one: write -stats on the \/\/#extend line \(\S+variant\/src\/engine\/e6_panels\.js line 1\)/.test(m[0]), 'a variant beside the default\'s part: refused, the -name on the //#extend line named', m.join(' | '));
  m = dupes(story('owntitle', { e6_panels: '//#extend\n// its title\nconst XR_TITLE = \'Own\';\n' }), SETS, files(path.join(TMP, 'owntitle', 'src')), kit);
  ok(m.length === 1 && /the part e6_panels XR_TITLE \(tools\/engine\/defaults\/e6_panels\.js line 11\) and \S+owntitle\/src\/engine\/e6_panels\.js line 3\. Keep one: write -XR_TITLE on the \/\/#extend line/.test(m[0]), 'the story\'s own const beside a default\'s part: refused, its own file\'s line named', m.join(' | '));
  m = dupes(story('defcap', { e4_explore: tplFile('e4_explore') + 'function xrCap(R0) { return R0; }\n' }), SETS, files(path.join(TMP, 'defcap', 'src')), kit);
  ok(m.length === 1 && /give the story its own engine\/e5_xr\.js beginning \/\/#extend -xrCap \(it takes tools\/engine\/defaults\/e5_xr\.js/.test(m[0]), 'a default taken whole and the story\'s own part: the way out is //#extend -name', m.join(' | '));
  m = dupes(story('owntwo', { e6_panels: '//#extend\nfunction a() {}\nfunction a() {}\n' }), SETS, files(path.join(TMP, 'owntwo', 'src')), kit);
  ok(m.length === 1 && /^a is declared at top level 2 times: \S+owntwo\/src\/engine\/e6_panels\.js line 2 and \S+owntwo\/src\/engine\/e6_panels\.js line 3\./.test(m[0]), 'two of the own lines\' declarations: named by the own file\'s lines', m.join(' | '));
}

// ---- the default's later change reaches an extending story, not a whole copy
{
  const D2 = path.join(TMP, 'defaults2');
  fs.cpSync(DEFAULTS, D2, { recursive: true });
  fs.writeFileSync(path.join(D2, 'e6_panels.js'), DEF('e6_panels').replace('//#use drawExplorePane\n', '//#use drawExplorePane\n// a later fix of the default\n'));
  const ext = story('later', { e6_panels: '//#extend\nconst OWN = 1;\n' }), whole = story('whole', { e6_panels: DEF('e6_panels') + 'const OWN = 1;\n' });
  ok(/a later fix of the default/.test(engineFile(ext, 'e6_panels', D2).text) && /const OWN = 1;\n$/.test(engineFile(ext, 'e6_panels', D2).text), 'a change to the default reaches the //#extend file, its own lines kept');
  ok(!/a later fix of the default/.test(engineFile(whole, 'e6_panels', D2).text), 'and not a whole copy of the default');
  const before = engineFile(ext, 'e6_panels'), after = engineFile(ext, 'e6_panels', D2);
  ok(after.uses.find(u => u.name === 'stats').line === before.uses.find(u => u.name === 'stats').line + 1, 'the default\'s lines numbered as in the changed default');
}

// ---- the parts the build adds for the rows of PANES
{
  const files = src => ['e1_head', ...ENGINE].map(f => engineFile(src, f));
  // (a story's own text as main.js holds it: inside HOST.register's function, where its top level is)
  const own = 'HOST.register(\'k\', function (HOST) {\n//#use renderPane drawPane\nconst PANES = { a: [{ num: \'n\' }, { list: [], look: \'x\' }, { search: \'q\' }, { stats: [] }] };\n';
  const sorted = A => JSON.stringify([...A].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
  const tpl = story('rows', {}), F = files(tpl);
  let add = rowAdds(own, F);
  ok(sorted(add) === JSON.stringify([['e5_xr', ['xrPickSuggestion']], ['e6_panels', ['numRow', 'searchField', 'KROWS', 'drawKeyboard', 'drawList']]]), 'the defaults: numRow, the search row\'s field, keys and keyboard, the list\'s drawList (the parts files\' order) and xrPickSuggestion to e5_xr; stats taken already', sorted(add));
  // (every row kind that has a part of its own: the parts files' order, whatever the rows')
  add = rowAdds('HOST.register(\'k\', function (HOST) {\n//#use renderPane drawPane\nconst PANES = { a: [{ ends: [] }, { plot: [] }, { seg: [] }, { list: [] }, { search: \'q\' }, { num: \'n\' }] };\n', F);
  ok(sorted(add) === JSON.stringify([['e5_xr', ['xrPickSuggestion']], ['e6_panels', ['numRow', 'searchField', 'KROWS', 'drawKeyboard', 'drawList', 'drawSeg', 'drawPlot', 'drawEnds']]]), 'a pane with every such row: all nine, in the parts files\' order', sorted(add));
  add = rowAdds(own + 'function numRow() {}\n//#use stats~3\n', F);
  ok(!add.get('e6_panels').includes('numRow'), 'a name the story declares itself: not added');
  ok(rowAdds(own.replace(' drawPane', ''), F).size === 0, 'the page\'s side alone: nothing (its parts are e4_explore.js\'s, the story\'s own)');
  const W = files(story('wholecopy', { e6_panels: DEF('e6_panels') }));
  ok(!rowAdds(own, W).has('e6_panels') && rowAdds(own, W).has('e5_xr'), 'a whole copy of e6_panels.js gets nothing (the default e5_xr.js still does)');
  const X = files(story('extrows', { e6_panels: '//#extend -stats\n//#use stats~3\n' }));
  ok(JSON.stringify(rowAdds(own, X).get('e6_panels')) === JSON.stringify(['numRow', 'searchField', 'KROWS', 'drawKeyboard', 'drawList']), 'an //#extend file gets them; its stats~3 counts for stats');
  // through the build's own reading: the template with its slider (AUTHORING.md section 5), its e6_panels.js the default
  // (F4: the template's own slider, XDEF's size with its num, placed by the row { field: 'size' }, which the build reads as
  // a num row; before F4 the test wrote a NUM, setNum and a num row of its own into the template)
  const e4 = tplFile('e4_explore');
  ok(/\{ field: 'size' \}/.test(e4) && /^ {2}size: \{[^\n]*\bnum: \{/m.test(e4), 'the template\'s slider: XDEF\'s size with its num, its field row (the template changed under the test?)');
  const sl = story('slider', { e4_explore: e4 }), S = storyFiles(sl, 'slider'), S6 = S.find(e => e.area === 'e6_panels');
  ok(S6.isDefault && S6.added.join(' ') === 'numRow' && S6.text === DEF('e6_panels') + ADD_NOTE + '\n//#use numRow\n', 'the slider on the default panel: //#use numRow and its comment after the default\'s last //#use line', JSON.stringify(S6.text.slice(-200)));
  const T = texts(sl, 'slider', SETS);
  ok(rowParts('slider', T.own, T.files).length === 0 && needDecl(T.own).length === 0 && dupes(sl, SETS, T.files, kit).length === 0 && compiles(T.full) === null && /^function numRow\(/m.test(T.full) && T.own.includes(ADD_NOTE + '\n//#use numRow\n'), 'it builds: no row part missing, nothing declared twice, the whole program compiles with numRow', rowParts('slider', T.own, T.files).join(' | '));
  const wc = story('slidercopy', { e4_explore: e4, e6_panels: DEF('e6_panels') }), TW = texts(wc, 'slidercopy', SETS), RW = rowParts('slidercopy', TW.own, TW.files);
  ok(!TW.files.some(e => e.added) && RW.length === 1 && /num row \(the headset's panel, drawPane\), which draws with numRow, but the story neither takes nor declares it: add the line \/\/#use numRow to engine\/e6_panels\.js \(packages\/slidercopy holds its own whole e6_panels\.js; begun with \/\/#extend/.test(RW[0]), 'a whole copy of the panel: no part added, the build fails as F1\'s, naming the line and //#extend', RW.join(' | '));
  const xs = story('sliderext', { e4_explore: e4, e6_panels: '//#extend\n' }), X6 = storyFiles(xs, 'sliderext').find(e => e.area === 'e6_panels');
  ok(X6.extends && X6.added.join(' ') === 'numRow' && X6.text === S6.text, 'an //#extend panel: the same text and numRow as the default\'s');
  // (the build and the tools that read no sets add the same: the rows and the names there read from the engine files alone)
  const sets2 = SETS + 'function numRow() {}\n', T2 = texts(sl, 'slider', sets2), D2 = dupes(sl, sets2, T2.files, kit);
  ok(T2.files.find(e => e.area === 'e6_panels').text === S6.text && T.files.find(e => e.area === 'e6_panels').text === S6.text, 'the build (with its sets) and storyFiles (none) read the same panel and the same added part');
  ok(D2.length === 1 && /^numRow is declared at top level 2 times: the part e6_panels numRow \(added by the build/.test(D2[0]) && /the sets the build gives/.test(D2[0]), 'a set that declares a row part\'s name itself: refused as a name declared twice, the build\'s line and the sets named', D2.join(' | '));
  const P = JSON.parse(programText(texts(xs, 'sliderext', SETS))), P0 = JSON.parse(programText(T));
  ok(JSON.stringify(P.extends) === '["e6_panels"]' && !('extends' in P0) && P.parts.e6_panels.includes('numRow') && P0.parts.e6_panels.includes('numRow'), 'the part-reach record: extends only where there is one, the added part among the parts');
}

// ---- every real story and every template, found in the tree: what the build adds, and the //#extend files. No story is
// named, so a new one is held to this without a word here
{
  // the row that draws with each part the build may add (the build's own reading is ROW_NEEDS, ROW_DECL and SEARCH_ROW_DECL,
  // off the text's tokens; this is the plain one beside it: the row's key somewhere in the story's own engine files, or a
  // part that makes such rows as the story runs)
  const ROW_OF = { numRow: 'num', searchField: 'search', KROWS: 'search', drawKeyboard: 'search', xrPickSuggestion: 'search', drawList: 'list', drawSeg: 'seg', drawPlot: 'plot', drawEnds: 'ends' };
  const why = (part, own) => { const k = ROW_OF[part], text = own.replace(/^\s*\/\/.*$/gm, ''); return !!k && (new RegExp(`\\b${k}: `).test(text) || Object.entries(ROWS_MADE).some(([n, R]) => R.some(ks => ks.includes(k)) && new RegExp(`^//#use .*\\b${n}\\b`, 'm').test(own))); };
  ok(why('numRow', "x = [{ num: 'n' }]") && !why('numRow', "// a num: row\nx = [{ list: [] }]") && !why('drawPlot', "x = [{ num: 'n' }]") && !why('drawPane', 'x'), 'the table here: a part with its row, one without, one in a comment alone, one no row draws with');
  const pk = path.join(ROOT, 'packages'), tp = path.join(ROOT, 'tools', 'packages');
  const keys = fs.readdirSync(pk).sort().filter(k => fs.existsSync(path.join(pk, k, 'src', 'engine', 'e3_story.js')));
  const tpls = fs.readdirSync(tp).sort().filter(t => /^template(-|$)/.test(t) && fs.existsSync(path.join(tp, t, 'engine')));
  const takers = [...keys.map(k => [k, path.join(pk, k, 'src')]), ...tpls.map(t => [t, path.join(tp, t)])];
  const added = {}, exts = {}, odd = [], idle = [], unsaid = [], isStarter = k => k.startsWith('starter-'), isTpl = k => tpls.includes(k);
  for (const [k, src] of takers) {
    let F;
    try { F = storyFiles(src, k); } catch (e) { ok(false, `${k}: its engine files read`, e.message); continue; }
    const own = 'HOST.register(\'k\', function (HOST) {\n' + F.map(e => e.text).join('\n');
    added[k] = F.filter(e => e.added).map(e => `${e.area}: ${e.added.join(' ')}`).join(' ; ');
    exts[k] = F.filter(e => e.extends).map(e => e.area).join(' ');
    for (const e of F) for (const n of e.added || []) if (!why(n, own.replace(ADD_NOTE + '\n//#use ' + e.added.join(' '), ''))) odd.push(`${k}: ${n} (${e.area})`);
    for (const e of F.filter(e => e.extends)) if (engineFile(src, e.area).text === resolve(DEF(e.area), e.area).text) idle.push(`${path.relative(ROOT, src)}/engine/${e.area}.js`);
    if (!isTpl(k)) { let said = null; try { said = (JSON.parse(fs.readFileSync(path.join(src, 'program.json'), 'utf8')).extends || []).join(' '); } catch (e) { /* said below */ } if (said !== exts[k]) unsaid.push(`${k}: its files ${exts[k] || 'none'}, its record ${said === null ? 'missing' : said || 'none'}`); }
  }
  ok(keys.length > 0 && Object.values(added).some(Boolean) && !odd.length, `the build adds only parts a row of that story draws with (${Object.keys(added).filter(k => added[k]).length} of ${takers.length} stories and templates get some)`, odd.join(' | '));
  ok(!idle.length, 'every //#extend file changes something of its default', `${idle.join(', ')}: the same text as the default: take the file away, or write what it is for`);
  ok(!unsaid.length, 'every story\'s //#extend files are the ones its own record names (src/program.json)', `${unsaid.join(' | ')}: node packages/<key>/src/build.mjs writes it`);
  ok(added.template === 'e6_panels: numRow' && added['template-globe'] === 'e6_panels: numRow' && !exts.template && !!exts['template-globe'], 'the plain template and the globe\'s get numRow for their slider; the globe\'s extends a default, the plain one none', JSON.stringify([added.template, added['template-globe'], exts.template, exts['template-globe']]));
  const starters = keys.filter(isStarter), off = starters.filter(k => { const t = 'template-' + k.slice(8); return !isTpl(t) || added[k] !== added[t] || exts[k] !== exts[t]; });
  ok(starters.length > 0 && !off.length, 'each starter package: the parts the build adds and its //#extend files are its template\'s', off.map(k => `${k}: ${added[k]}, extends ${exts[k] || 'none'} (template: ${added['template-' + k.slice(8)]}, ${exts['template-' + k.slice(8)] || 'none'})`).join(' | '));
  const A1 = engineFile(path.join(ROOT, 'packages', 'airports', 'src'), 'e1_head');
  ok(A1.extends && A1.text === DEF('e1_head').replace('//#use D2R $ fmt esc css K d_smooth_clamp\n', m => m + A1.raw.split('//#use D2R $ fmt esc css K d_smooth_clamp\n')[1].split('// the package\'s key')[0]) && /^\/\/#use MATHS NETG$/m.test(A1.text), 'airports\' head: the default with MATHS and NETG after its //#use line, as its whole copy read');
}

// (25 December 2026) an extended e7_app.js's own lines stand after the story's return; a stated opening needs its release
{
  const end = '//#use initEnd initGo storyReturn\n', bad = needDecl(end + 'const LATE = 1;\nlet later = 2;\nfunction frameDraw() {}\n');
  ok(bad.length === 2 && /declares LATE after the story's return/.test(bad[0]) && /declares later/.test(bad[1]) && !needDecl('const EARLY = 1;\n' + end + 'function frameDraw() {}\n').length,
    'a const or a let after the story\'s return is refused by name; a function there, and a const before it, are not', bad.join(' / '));
  const more = needDecl(end + 'var v1 = 1;\nconst [a, b] = [1, 2];\nAPP.x = 1;\nstart(2);\n{ let q = 1; }\nasync function f() {\n  g(1);\n}\nfunction* h() { yield 1; }\n// (a note)\n});\n');
  ok(more.length === 5 && /declares v1/.test(more[0]) && /declares \[a, b\]/.test(more[1]) && ['APP.x = 1;', 'start(2);', '{ let q = 1; }'].every((l, i) => more[i + 2].includes(`has the line "${l}" after`)),
    'so are a var, a list, an assignment, a call and a block there; an async or a generator function, a note and the closing line are not', more.join(' / '));
  const own = 'function frameDraw(S, t, dt, xr) { return false; }\n';
  ok(needsBad({ needs: 406 }, own).some(m => /states frameDraw/.test(m)) && !needsBad({ needs: 407 }, own).some(m => /frameDraw/.test(m)) && needsFloor(own).floor === 407 && needsFloor('// frameDraw\n').floor < 407,
    'a stated opening of frame or init needs shell 407 (STATED_FLOOR)', needsBad({ needs: 406 }, own).join(' / '));
}

// (25 December 2026) the film layer (SPEC.md): a story that takes its load is told each thing it reads that is not there, by name, and that its twins read its
// program off the name STORY; whole, it is told nothing; its release is 407; loadFilm's jobs and files are the sets' and the index's unless the story states them
{
  const head = "HOST.register('x', (function STORY(HOST) {\n", key = "const KEY = 'x';\nconst pkgUrl = f => f;\n", use = '//#use CARD TURN MODELS LENS\n', rest = 'const FX = {};\nconst SETS_END = true;\nfunction lookStage() {}\n', load = '//#use loadTurns loadSend loadFilm\n';
  const whole = head + key + use + rest + load, none = needDecl(whole);
  ok(!none.length, 'a film story with all the layer reads builds', none.join(' / '));
  const bare = needDecl(load).join('\n');
  ok(['TURN', 'MODELS', 'LENS', 'CARD', 'FX', 'lookStage', 'SETS_END'].every(n => new RegExp(`(?:takes nor )?declares (?:no )?${n}\\b`).test(bare)) && /off STORY/.test(bare), 'one that takes the load alone is told every name that is missing', bare);
  ok(needDecl(whole.replace('(function STORY(HOST) {', 'function (HOST) {')).some(m => /off STORY/.test(m)), 'and one whose function has another name, that its twins need STORY');
  ok(!needDecl(head + key + '//#use CARD LENS\nconst FX = {};\n').length, 'the lens alone needs no load');
  ok(needsBad({ needs: 406 }, use).some(m => /CARD TURN MODELS LENS/.test(m)) && !needsBad({ needs: 407 }, use).length && needsFloor(use + load).floor === 407, 'its parts need shell 407 (PART_FLOOR)', needsBad({ needs: 407 }, use).join(' / '));
  { const own = '//#extend\nfunction loadAlso(at) {}\nconst TWIN_JOBS = [];\nconst DATA_FILES = [];\n';
    ok(['loadAlso', 'TWIN_JOBS', 'DATA_FILES'].every(n => needsBad({ needs: 406 }, own).some(m => m.includes(n))) && needsFloor(own).floor === 407, 'and so do the names a story states for them (STATED_FLOOR)', needsBad({ needs: 406 }, own).join(' / ')); }
  const P = partsMap('e7_app').get('loadFilm'), fns = n => (new RegExp(`^function ${n}\\(.*$`, 'm').exec(P) || [''])[0];
  const run = (more, sets, files) => new Function('SETS', 'SET_ORDER', 'pkgMeta', more + fns('loadJobs') + '\n' + fns('loadFiles') + '\nreturn JSON.stringify([loadJobs(), loadFiles()]);')(sets, Object.keys(sets), () => ({ files }));
  const S = { a: { heavy: true }, b: {}, c: { heavy: true } }, F = { 'main.js': 1, 'data/two.bin': 1, 'data/one-x.bin': 1, 'data/no.json': 1, 'audio/n.mp3': 1 };
  ok(run('', S, F) === '[[["fx"],["a"],["c"]],["two","one-x"]]', 'the twins\' jobs are the light and every heavy set, the files every data/*.bin of the index', run('', S, F));
  ok(run("const TWIN_JOBS = [['fx'], ['a', 'c']], DATA_FILES = ['one-x', 'two'];\n", S, F) === '[[["fx"],["a","c"]],["one-x","two"]]', 'unless the story states them');
}
// (the same) a story's own work in that load, loadAlso: the whole part run in Node, init and all, its steps gone through one after the other as loadStep does.
// What the test does not hand in is a thing that does nothing (idle); what it asks about is written down as it happens (told, in order). Until this no test
// called loadAlso: with loadTell('gone') dropped, future kept its Earth and its map when it was left, and nothing failed
{
  const text = partsMap('e7_app').get('loadFilm'), idle = new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : idle), apply: () => idle, construct: () => idle, set: () => true });
  const film = (loadAlso, session = null) => {
    const told = [], put = {}, note = (n, f) => (...a) => { told.push(n); return f && f(...a); }, due = { env: 3, fx: 1 }, rt = { dispose: note('target gone') };
    const env = { HOST: { session }, LOAD: { steps: [], done: false }, SET_ORDER: ['a'], SETS: { a: () => ({ group: {}, setAlpha() {} }) }, K: {}, pkgMeta: () => ({ files: { 'data/a.bin': 1 } }), navigator: { hardwareConcurrency: 2 },
      LOAD_REST: 'rest', LOAD_WAIT: 'wait', TURN: { end: performance.now() + 5000 }, PACE: { ms: 4, ready: new Set(), ch: null }, SEND: { q: [1], ask: [1], draw: [1], seen: new Set([1]), rt, put: null, put2: null },
      late: () => false, loadPaced: () => !!session, sendSome: function* () { return false; }, sendFirst: function* () {}, loadNext: () => {}, loadStep: () => {}, FX: { u: { uEnv: { value: 1 } }, prep: () => true, mix() {} }, LENS: { warm: () => false },
      MODELS: { lazyFX() {}, open: note('files asked for'), due: k => (due[k] || 0) > 0 && due[k]-- > 0, dispose: note('workers gone') }, GL: { stars: { geometry: { addEventListener: (n, f) => { put[n] = f; } } }, sets: {}, world: { add() {} } },
      buildSetLabels: note('labels made'), buildTimeline: note('timeline made'), buildExplore: note('explore made'), bindCanvas: note('canvas bound'), xrWarm() {}, compileLate() {}, XR: {}, loadMore: undefined, PAGECARD: undefined, TWIN_JOBS: undefined, DATA_FILES: undefined };
    env.loadAlso = loadAlso && ((at, ms) => { told.push(at === 'light' ? `light ${typeof ms}` : at); return loadAlso(at, ms); });
    const all = new Proxy(env, { has: (o, k) => typeof k === 'string' && (k in o || !(k in globalThis)), get: (o, k) => (k === Symbol.unscopables ? undefined : k in o ? o[k] : idle) });
    const part = new Function('env', `with (env) { ${text}\n; return { init, loadTidy, loadTwins }; }`)(all);
    // a step gone through: a function asked again while it says true, a generator to its end; the turns it gave up
    const go = f => { let r = f(), n = 0; if (r && typeof r.next === 'function') { for (; !r.next().done;) if (++n > 500) throw new Error('a step without an end'); } else while (r === true && ++n < 500) r = f(); return n; };
    return { told, env, part, go, leave: () => { if (put.dispose) put.dispose(); else told.push('nothing hangs on the stars'); }, all: () => { part.init(); for (const [, f] of env.LOAD.steps) go(f); } };
  };
  const as = l => l.join(', '), F = film(() => {}); let why = ''; try { F.all(); } catch (e) { why = String(e.stack).split('\n').slice(0, 3).join(' '); }
  const want = 'files asked for, files, light number, light number, light number, labels made, labels, timeline made, explore made, explore, canvas bound';
  ok(!why && as(F.told) === want, 'loadAlso is called through the whole load, each name at its place: files once they are asked for, light with its ms each time the load waits for it, labels and explore as soon as they are made', why || as(F.told));
  // left: the scene's stars freed (the shared dispose) is what ends it; what the story made beside its sets goes too, once
  const at = F.told.length; why = ''; try { F.leave(); } catch (e) { why = String(e.message); }
  const S = F.env.SEND; ok(!why && as(F.told.slice(at)) === 'workers gone, gone, target gone', 'a story left tells loadAlso gone, once, its Workers ended first', why || as(F.told.slice(at)) || 'nothing told');
  ok(!S.q.length && !S.ask.length && !S.draw.length && !S.seen.size && S.rt === null, 'and nothing is left to go to the card');
  const H = film(() => {}); H.part.init(); H.go(H.env.LOAD.steps[0][1]); H.leave(); ok(as(H.told) === 'workers gone, gone, target gone', 'one left after its first step too', as(H.told));
  // files: true is enough for this turn (one more rest than without)
  const turns = v => { const f = film(() => v); return f.go(f.part.loadTwins); }; ok(turns(true) === turns(undefined) + 1, 'loadAlso\'s true for files gives the turn up', `${turns(true)} turns against ${turns(undefined)}`);
  // in a headset the light's ms are what is left of the turn
  let left = null; const V = film((n, ms) => { if (n === 'light') left = ms; }, {}); V.part.init(); for (const [l, f] of V.env.LOAD.steps.slice(2, 3)) V.go(f); ok(left > 4000 && left <= 5000, 'light is told what is left of a headset\'s turn', String(left));
  // none stated: the load goes the same way, and ends
  const N = film(); why = ''; try { N.all(); N.leave(); } catch (e) { why = String(e.message); } ok(!why && as(N.told) === want.replace(/, (?:files|light number|labels|explore)(?=,|$)/g, '') + ', workers gone, target gone', 'a story that states none loads and is left all the same', why || as(N.told));
  // what a story's loadAlso asks for is a name the load tells (a misspelt one would never be called, and nobody would say so)
  const names = new Set([...text.matchAll(/loadTell\('(\w+)'/g)].map(m => m[1])), odd = [];
  for (const k of fs.readdirSync(path.join(ROOT, 'packages'))) { const f = path.join(ROOT, 'packages', k, 'src', 'engine', 'e7_app.js'); if (!fs.existsSync(f)) continue; const b = /^function loadAlso\([\s\S]*?^}/m.exec(fs.readFileSync(f, 'utf8')) || /^function loadAlso\(.*$/m.exec(fs.readFileSync(f, 'utf8')); if (b) for (const m of b[0].matchAll(/\bat === '(\w+)'/g)) if (!names.has(m[1])) odd.push(`${k}: ${m[1]}`); }
  ok(as([...names].sort()) === 'explore, files, gone, labels, light' && !odd.length, 'the names are these five, and no story\'s loadAlso asks for another', as([...names].sort()) + ' / ' + odd.join(', '));
}

// (25 December 2026) the film layer's light and makers (fxLight, fxMakers, FXK, FXMELT; SPEC.md, "The film layer"), run in Node on the app's own three.js, no
// picture drawn: each opening a story may state changes what comes out and a name that is none throws; each option of a maker's does something; what the sets of the
// film stories take out of a maker's text by its words (.replace) is still there; no comment and no indent goes to the headset inside a shader; the floor is 407
{
  const P = partsMap('e1_head'), three = new vm.Script(fs.readFileSync(path.join(ROOT, 'three.min.js'), 'utf8')), PARTS = ['FXK', 'fxMakers', 'FXMELT', 'fxLight'], text = PARTS.map(n => P.get(n)).join('\n');
  const world = code => { const c = vm.createContext({ console, performance }); c.self = c.window = c; three.runInContext(c); vm.runInContext(`const AWAY = { add() {}, take: () => null };\n${text}\n${code}\nObject.assign(globalThis, { FXK, fxMakers, FXMELT, fxLight${/^const FX ?=/m.test(code) ? ', FX' : ''} });`, c); return c; };
  const C = world(''), { THREE } = C, set = () => ({ group: new THREE.Group(), mats: [], uA: { value: 1 } }), light = o => { const F = C.fxLight({ prep: () => true, ...o }); F.u.uEnv.value = F.u.uGrain.value = 1; return F; };
  const all = (F, o = {}) => { const s = set(); return [F.solid(s, o), F.glass(s, o), ...[F.floor(s, o), F.beads(s, 2, o), F.links(s, 2, o), F.threads(s, 2, o), F.glow(s, 2, o)].flatMap(e => [e, ...e.children].map(x => x.material))]; }, texts7 = (F, o) => all(F, o).map(m => m.vertexShader + m.fragmentShader);
  // ---- the light's openings: what each is given, and what must then be seen (and is not seen where it is not given)
  const every = re => F => texts7(F).every(t => re.test(t)), some = re => F => texts7(F).some(t => re.test(t)), scene = () => ({ add(e) { this.e = e; } }), v = x => ({ value: x }), drawn = F => { const GL = { scene: new THREE.Scene(), sets: {}, renderer: { render() {} } }; F.demo(GL, {}); C.K = { U: { uTime: v(1), uPx: v(9) } }; GL.renderer.render(GL.scene, new THREE.Camera()); C.K = undefined; };
  let seen = 0; const OPEN = {
    uniforms: [{ uZip: v(3) }, F => F.u.uZip && all(F).every(m => m.uniforms.uZip === F.u.uZip), { names: ', uZip' }], names: [', uZip', every(/uniform highp float [^;]*, uZip;/)], places: [', uZip[9]', every(/uniform highp vec3 [^;]*, uZip\[9\];/)], head: ['uniform float uZip;\n', every(/uniform float uZip;/)],
    back: ['vec3 fxBack(vec3 d) { return d * 0.125; }\n', every(/return d \* 0\.125;/)], eye: ['uniform highp vec3 uSeat; vec3 fxSeat() { return uSeat; }\nvec3 fxEye() { return vec3(0.125); }\n', every(/return vec3\(0\.125\);/)], clip: ['vec4 fxClip(vec3 P) { return vec4(P, 0.125); }\n', every(/return vec4\(P, 0\.125\);/)],
    cuts: [C.FXMELT, F => /uMelt \* uPart/.test(F.solid(set()).fragmentShader) && !!F.u.uHs && !!F.cap()], pixel: [true, F => F.solid(set()).fragmentShader.includes('vec3 vBk;\n') && /centroid varying vec3 vP, vV, vN;/.test(F.solid(set()).vertexShader)], out: [{ solid: 'gl_FragColor = vec4(0.125);', bead: c => `gl_FragColor = vec4(${c}, 0.375);` }, F => some(/= vec4\(0\.125\);/)(F) && some(/= vec4\(vLit, 0\.375\);/)(F) && some(/= vec4\(c, 0\.375\);/)(F)],
    set: [() => ({ uZip: v(3) }), F => all(F).every(m => m.uniforms.uZip && m.uniforms.uZip.value === 3)], ask: [o => ({ ...o, defines: { ZIP: 1 } }), F => all(F).filter(m => m.name !== 'fx-threads-depth').every(m => m.defines.ZIP === 1)], behind: [() => .125, F => every(/uBehind \* \(c\.w - c\.z\)/)(F) && all(F).every(m => m.uniforms.uBehind.value === .125)],
    core: ['0.125', some(/0\.02 \+ 0\.125 \* \(1\.0 - uAlone\)/)], order: [{ beads: 7, threads: 8, glow: 9 }, F => F.beads(set(), 2, { adds: true }).renderOrder === 7 && F.links(set(), 2).renderOrder === 8 && F.glow(set(), 2).renderOrder === 9], focus: [() => false, F => { F.u.uFin.value = 0; return F.links(set(), 2).children[0].visible === false; }],
    mood: [q => [q.zip || 0], F => F.moodOf({ zip: 5 }).at(-1) === 5], tone: [W => { W[9] = 77; }, F => { F.mix({}); return F.u.uPoolD.value.w === 77; }], prep: [(u, ms) => ms === 4.5, F => { F.u.uGrain.value = null; return F.prep(4.5) === true && F.prep(4) === false; }], each: [() => { seen++; }, F => { const n = seen; drawn(F); return seen > n; }] };
  let known = []; try { C.fxLight({ wood: 1 }); ok(false, 'fxLight refuses a name that is no opening'); } catch (e) { known = (/\(([^)]*)\)$/.exec(e.message) || ['', ''])[1].split(' '); ok(/^fxLight: wood is no opening/.test(e.message), 'fxLight refuses a name that is no opening', e.message); }
  ok(known.slice().sort().join() === Object.keys(OPEN).sort().join(), 'its openings are these, each tried here', known.join(' '));
  for (const [n, [value, shows, beside]] of Object.entries(OPEN)) { const says = f => { try { return !!shows(f()); } catch (e) { return e.message; } }, yes = says(() => light({ ...beside, [n]: value })), no = n === 'prep' ? says(() => { const F = C.fxLight(); F.u.uEnv.value = 1; F.u.uGrain.value = null; F.prep = ms => ms < 0; return F; }) : says(() => light({})); ok(yes === true && no !== true, `fxLight's ${n} does what it says, and is not there where it is not stated`, `stated ${yes}, not stated ${no}`); }
  throws(() => C.fxMakers({ u: {}, text: {}, ordre: {} }), /^fxMakers: ordre is no opening/, 'fxMakers refuses a name that is no opening');
  throws(() => light({ order: { bead: 45 } }), /^order: bead is no opening of it \(beads threads glow\)/, 'and a name inside order that is none');
  throws(() => light({ out: { solids: 'gl_FragColor = vec4(1.0);' } }), /^out: solids is no opening of it \(solid bead\)/, 'and one inside out');
  throws(() => C.fxMakers({ u: {}, text: { floors: '' } }), /^text: floors is no opening of it/, 'and one inside the makers\' text');
  // (an option of the wrong kind is said by the maker's name, before anything is made of it)
  { const no = (o, re, who = 'FX.solid') => throws(() => C.FXK.fits(who, o), re, `a maker's option of the wrong kind: ${Object.keys(o)[0]}`);
    no({ emi: .5 }, /^FX\.solid: emi is 0\.5, and wants a colour, '#a8242c' or \[red, green, blue\]/); no({ col: 'red' }, /col is "red", and wants a colour/); no({ hole: [0, 0, 0, 1] }, /hole is \[0,0,0,1\], and wants \{ value: new THREE\.Vector4/); no({ part: 1 }, /part is 1, and wants \{ value/); no({ pulse: 2 }, /^FX\.threads: pulse is 2, and wants \[turns a second/, 'FX.threads'); no({ rough: '.4' }, /rough is "\.4", and wants a number/);
    throws(() => { C.FXK.fits('FX.solid', { emi: [.5, .1, 0], col: '#a8242c', rough: .4, coat: true, near: null, grain: true, part: { value: 1 }, gone: { value: { isVector4: true } }, pulse: [1, 2, 200, 3], move: '', anything: {} }); throw new Error('none'); }, /^none$/, 'what fits passes, and a name of the story\'s own'); }
  throws(() => light({ uniforms: { uZip: v(1) } }), /^fxLight: uniforms states uZip, and no shader declares it: say it in names/, 'and a number no shader declares, with a sentence, not a compiler\'s line');
  throws(() => light({ uniforms: { uZip: v(1) }, names: ', uZap', back: 'vec3 fxBack(vec3 d) { return d * uZip; }\n' }), /^fxLight: uniforms states uZip/, 'used is not declared');
  { let why = ''; try { light({ uniforms: { uZip: v(1), uZap: v(1), uZop: v(1), uT: v(2) }, names: ', uZip', places: ', uZap', head: 'uniform highp vec4 uZop;\n' }); } catch (e) { why = e.message; } ok(!why, 'declared in names, places or head, or one of the light\'s own: taken', why); }
  { const said = [...P.get('fxMakers').matchAll(/\bB\.(\w+)/g)].map(m => m[1]).concat('u', 'text', 'cuts'), K = /only\('fxMakers', B, \[([^\]]*)\]/.exec(P.get('fxMakers'))[1].match(/\w+/g); ok([...new Set(said)].sort().join() === K.slice().sort().join(), 'the makers read each of their openings, and no other', [...new Set(said)].sort().join(' ') + ' / ' + K.join(' ')); }
  // ---- the makers' options: with each one something about what is made differs (a dropped one would do nothing, and nobody would say so)
  const V = x => (x === null || typeof x !== 'object' ? x : x.isTexture ? 'tex' : ArrayBuffer.isView(x) ? [...x] : x.toArray ? x.toArray() : Array.isArray(x) ? x.map(V) : Object.entries(x).map(([k, y]) => [k, V(y)])), tell = m => JSON.stringify([m.vertexShader, m.fragmentShader, m.defines, Object.keys(m.uniforms).sort().map(k => [k, V(m.uniforms[k].value)]), ['side', 'transparent', 'depthWrite', 'depthTest', 'blending', 'blendSrc', 'blendDst', 'alphaToCoverage'].map(k => m[k])]);
  const told = x => (x.isMaterial ? tell(x) : JSON.stringify([tell(x.material), x.renderOrder, x.position.y, Object.values(x.geometry.attributes).map(a => [...a.array]), x.children.map(told)])), M = light({ cuts: C.FXMELT }), box = () => new THREE.BoxGeometry(1, 1, 1), tinted = () => { const g = box(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(72), 3)); return g; };
  const COMMON = { move: 'on = 0.0;', head: 'float zip;', uniforms: { uZip: v(1) }, defines: { ZIP: 1 }, part: v(.5) }, MESH = { ...COMMON, near: .4, body: 'm.col *= 0.5;', fhead: 'float zip;', last: 'on = 0.0;', geo: tinted(), col: '#112233', rough: .9, metal: .7, emi: [1, 0, 0], map: new THREE.Texture(), coat: .4, thin: .4, wrap: .4, side: 2, grain: { tile: 2, scale: 4, bump: .1, col: .2, rough: .3 }, gone: v(new THREE.Vector4()), hole: v(new THREE.Vector4()), soft: true, flat: true };
  const LINE = { ...COMMON, body: 'c *= 0.5;', fhead: 'float zip;', last: 'P *= 2.0;', minPx: 3, maxPx: 9, light: .5, hot: .5, pulse: [1, 2, 3, 4], depth: false, order: 7 }, { wrap, ...SHELL } = MESH, OPT = { solid: MESH, glass: { ...SHELL, cover: .3, edge: .7, shine: .2 }, floor: { col: '#112233', rough: .9, emi: [1, 0, 0], r: 5, rings: 4, sectors: 5, y: -1, gloss: .2, shade: () => [.5, .5], pool: () => .5, move: 'on = 0.0;', body: 'c *= 0.5;', head: 'float zip;', uniforms: { uZip: v(1) } },
    beads: { ...COMMON, body: 'm.col *= 0.5;', fhead: 'float zip;', last: 'on = 0.0;', minPx: 3, rough: .9, metal: .7, coat: .4, thin: .4, wrap: .4, glow: .3, deep: true, split: false, adds: true, order: 7 }, links: { ...LINE, own: { iA: new Float32Array(8).fill(2) } }, threads: LINE, glow: { ...COMMON, body: 'c *= 0.5;', fhead: 'float zip;', light: .5, fall: 3, order: 7 } };
  const made = (F, kind, o) => (/solid|glass|floor/.test(kind) ? F[kind](set(), o) : F[kind](set(), 2, o));
  for (const [kind, O] of Object.entries(OPT)) { const plain = told(made(M, kind, {})), dead = Object.keys(O).filter(n => told(made(M, kind, { [n]: O[n] })) === plain); ok(!dead.length, `${kind}: each of its ${Object.keys(O).length} options does something`, dead.join(' ')); }
  { const g = { grain: { tile: 1 } }, base = tell(M.solid(set(), g)), dead = ['grainOf', 'grainAt', 'grainBy'].filter(n => tell(M.solid(set(), { ...g, [n]: 'zip(p)' })) === base); ok(!dead.length, 'grainOf, grainAt and grainBy say what the grain goes by', dead.join(' ')); }
  // what a set gives by a name of the light's own is what is used (the living ovary's room has its own uPx: 951 points of its picture moved when it had not)
  { C.K = { U: { uPx: v(9) } }; const s = set(), a = M.own(s, {}), mine = v(4), b = M.own(s, { uPx: mine }), c = M.solid(s, { uniforms: { uPx: mine } }); C.K = undefined; ok(a.uPx.value === 9 && b.uPx === mine && c.uniforms.uPx === mine, 'a number a set gives wins over the light\'s and the kit\'s of its name'); }
  // ---- the texts: as they go to the headset
  { const bad = [light({}), M].flatMap(F => texts7(F, { grain: { tile: 1 }, map: new THREE.Texture(), coat: 1, thin: 1, pulse: [1, 1, 1, 1] })).flatMap(t => t.split('\n')).filter(l => /\/\/|\/\*|^\s/.test(l)); ok(!bad.length, 'no comment and no indent goes along in a shader of these parts (they are pasted as they stand: write it beside the text, in JavaScript)', bad.slice(0, 3).join(' | ')); }
  // ---- what the sets take out by its words (patches.mjs: whole statements, over lines, names and helpers; each .replace, .indexOf .. of a shader's text): it stands in a text the maker it is taken from
  // writes in that story, or in the story's own texts (a word its own option brought, a line an earlier patch put in)
  { const P = t => patches(t).map(p => [p.how, p.raw, p.shader ? p.half || 'both' : 'text', p.kind].join(' ')), is = (t, want, what) => { const g = P(t); ok(g.join(' | ') === want, `patches.mjs reads ${what}`, g.join(' | ')); }, MADE = "const e = new THREE.Mesh(g, FX.floor(set, {})), m = e.material;\n";
    is(MADE + "m.fragmentShader = m.fragmentShader.replace('a', `b ${x('q')}`)\n  // a word between\n  .replace(/c\\/;/g,\n    'd')\n  .replace(LAST, 'e');", "replace 'a' fragment floor | replace /c\\/;/g fragment floor | replace LAST fragment floor", 'a chain over several lines, and says that a name nobody sets is worked out');
    is("const LAST = 'z;'; const v = beads.children[0].material.vertexShader; far.vertexShader = v.slice(0, v.indexOf(LAST));", "indexOf 'z;' vertex ", 'a text in a name, and one that is looked for in a name');
    is("const swap = (m, a, b) => { m.fragmentShader = m.fragmentShader.replace(a, b); return m; }; swap(x, 'one', ''); swap(FX.solid(set), 'two', '');", "replace 'one' fragment  | replace 'two' fragment ", 'a helper by what each of its callers hands over');
    is("for (const k of ['vertexShader', 'fragmentShader']) m[k] = m[k].replace('main', 'x'); BODY.replace('HH', 1); FX.code.mesh.replace('q', '');", "replace 'main' both  | replace 'HH' text  | replace 'q' both ", 'both halves in a loop, a text of its own, one of the light\'s');
    const w = words("m.fragmentShader = m.fragmentShader.replace('void main() {', 'float x;\\nvoid main() {'); const B = 'void main() { b }';"); ok(w.length === 2 && w[0].text === 'float x;\nvoid main() {' && w[0].of.join() === "'void main() {'" && !w[1].of.length, 'and a story\'s own texts: what is looked for is none, and what stands in for it says so', JSON.stringify(w)); }
  // DEAD: patches that find nothing, each with what it was for: named in the answer, and no longer let through once its words are found again or the set has dropped it
  const DEAD = {};
  // LINES: what is taken out of each maker by words that also stand elsewhere (in the story's own texts, or in another maker where the statement does not say which): a line reworded in one maker would
  // else be hidden by the other place. Left: the words as a set writes them; right: the makers whose text holds them. A patch that needs a line here and has none is told below
  // (not one of a text the story's own look.js writes: soil3d's solid, ovary3d's last line)
  const EVERY = 'solid glass floor beads links threads glow', MESHES = 'solid glass floor', LINES = {
    vertex: { "'void main()'": EVERY, "'void main() {'": EVERY, '/void main\\(\\) *\\{/': EVERY, "'gl_Position = on > 0.5 ? fxClip(vP)'": MESHES, "': vec4(2.0, 2.0, 2.0, 1.0);'": EVERY, "'varying vec3 vP'": MESHES + ' beads', "'vec3 p = position, n = normal;'": MESHES,
      '/(centroid )?varying vec3 vP, vV/': MESHES + ' beads', '/vBk = fxBack\\(([^;]*)\\);/': MESHES + ' beads', '/fxClip\\((vP|P)\\) :/': MESHES + ' links threads glow', '/}\\s*$/': 'solid' },
    fragment: { "'vec3 fxLight(Mat m, vec3 V) {'": EVERY, "'return (c + m.emi) * uGain.w;\\n}\\n'": EVERY, "'void main()'": EVERY, "'void main() {'": EVERY, "'vec3 V = normalize(vV); Mat m;'": 'solid glass', "'vec3 c = fxLight(m, V);'": 'solid beads', "'mix(vBk, c, vOn)'": 'solid beads', "'vec3 o = fxFin(c);'": 'glass links threads glow',
      "'c *= uGain.w;'": 'glass floor', "'c *= uGain.w; vec3 o = fxFin(c);'": 'glass', "'* vOn;\\n}'": 'glass', "'gl_FragColor = vec4(o, a) * vOn;'": 'glass', "'< 0.02 +'": 'links threads', "'c = c * g'": 'links threads', "'gl_FragColor = vec4(o, 0.0);'": 'links threads',
      "'gl_FragColor ='": 'floor', "'gl_FragColor = '": EVERY, '/gl_FragColor = [^;]*;/': 'glass', '/gl_FragColor = uAR[^;]*;/': 'solid floor beads', '/gl_FragColor = uAR > 0\\.5 \\? [^\\n]*/': 'solid floor beads', '/gl_FragColor = uAR[\\s\\S]*?1\\.0\\);/': 'solid', '/\\}\\s*$/': 'solid',
      '/float m = max\\(o\\.r[^]*gl_FragColor = vec4\\(o, 0\\.0\\);/': 'links threads', '/float nv = abs[\\s\\S]*$/': 'glass', '/m\\.rough = clamp[\\s\\S]*$|float nv = abs\\(dot[\\s\\S]*$/': 'glass',
      '/vBake\\.(?!;)/g': 'floor', '/(mix\\(vBk, c \\+ vBk \\* \\(1\\.0 - k\\), k \\* vOn\\)\\)), 1\\.0\\)/': 'floor', '/void main\\(\\) \\{[\\s\\S]*$/': 'floor' } };
  { const P7 = { solid: (F, s, o) => F.solid(s, o), glass: (F, s, o) => F.glass(s, o), floor: (F, s, o) => F.floor(s, o), beads: (F, s, o) => F.beads(s, 2, o), links: (F, s, o) => F.links(s, 2, o), threads: (F, s, o) => F.threads(s, 2, o), glow: (F, s, o) => F.glow(s, 2, o) };
    const ASKS = [{}, { near: .3, soft: true, pulse: [1, 1, 1, 1], grain: { tile: 1 } }, { adds: true, half: true }, { body: 'zip;', deep: true }], HALVES = ['vertex', 'fragment'], finds = (find, t) => (typeof find === 'string' ? t.includes(find) : new RegExp(find.source, find.flags.replace(/[gy]/g, '')).test(t));
    // [{ kind, vertex, fragment }] of a light: every maker's texts, asked for plainly and with what changes them
    const written = (F, asks) => asks.flatMap(o => Object.entries(P7).filter(([kind]) => F[kind]).flatMap(([kind, make]) => { const e = make(F, set(), o); return (e.isMaterial ? [e] : [e, ...e.children].map(x => x.material)).map(m => ({ kind, vertex: m.vertexShader, fragment: m.fragmentShader })); }));
    // the sets a story's wings borrow of another story (packages/inside/src/wings/<name>.mjs: giver, files): what it changes in their shaders stands in the giver's own text
    const lent = k => { const w = path.join(ROOT, 'packages', k, 'src', 'wings'); return !fs.existsSync(w) ? [] : fs.readdirSync(w).filter(f => f.endsWith('.mjs')).flatMap(f => { const t = fs.readFileSync(path.join(w, f), 'utf8'), giver = (/^  .*\bgiver: '([\w-]+)'/m.exec(t) || [])[1], list = (/^  files: \[([^\]]*)\]/m.exec(t) || [])[1];
      return giver && list ? [...list.matchAll(/'([\w/-]+)'/g)].map(m => path.join(ROOT, 'packages', m[1].includes('/') ? m[1].split('/')[0] : giver, 'src', 'sets', m[1].split('/').pop() + '.js')).filter(x => fs.existsSync(x)).map(x => fs.readFileSync(x, 'utf8')) : []; }); };
    const lost = [], bare = [], seenDead = new Set(), n = { maker: 0, own: 0 }, keys = fs.readdirSync(path.join(ROOT, 'packages')).filter(k => { const src = path.join(ROOT, 'packages', k, 'src'); return fs.existsSync(path.join(src, 'engine', 'e1_head.js')) && uses(engineFile(src, 'e1_head').text).includes('fxMakers'); });
    for (const k of keys) {
      const dir = path.join(ROOT, 'packages', k, 'src', 'sets'), read = f => fs.readFileSync(path.join(dir, f), 'utf8'); let F = null;
      try { F = world(slim(read('look.js').replace(/^if \(typeof module.*$/m, ''))).FX; } catch (e) { lost.push(`${k} look.js: ${e.message.slice(0, 90)}`); continue; }
      F.u.uEnv.value = F.u.uGrain.value = 1;
      const made = written(F, ASKS), files = fs.readdirSync(dir).filter(f => /\.js$/.test(f)).map(f => [f, read(f)]).filter(([, t]) => /Shader|\bFX(K|MELT)? ?\./.test(t)), own = [...files.map(([, t]) => t), ...lent(k)].flatMap(words), stated = words(read('look.js'));
      for (const [f, t] of files) for (const p of patches(t)) {
        if (!p.shader || (p.find === null && !/^replace/.test(p.how))) continue;
        const say = `${k} ${f} ${p.raw}`; if (p.find === null) { lost.push(`${say} (line ${p.line}): worked out as it runs; write the words out`); continue; }
        const halves = p.half ? [p.half] : HALVES, at = halves.flatMap(h => [...new Set(made.filter(m => (!p.kind || m.kind === p.kind) && finds(p.find, m[h])).map(m => m.kind))].map(kind => [h, kind])), mine = own.some(w => !w.of.includes(p.raw) && finds(p.find, w.text));
        if (DEAD[say]) { if (!at.length && !mine) { seenDead.add(say); continue; } lost.push(`${say}: found again: take it out of DEAD`); continue; }
        if (!at.length && !mine) { lost.push(`${say} (line ${p.line})`); continue; }
        n[at.length ? 'maker' : 'own']++;
        if (at.length && (mine || new Set(at.map(a => a[1])).size > 1) && !stated.some(w => finds(p.find, w.text))) for (const [h, kind] of at) if (!(LINES[h][p.raw] || '').split(' ').includes(kind)) bare.push(`${h}: ${p.raw}: ${kind} (${k} ${f})`);
      }
    }
    for (const d of Object.keys(DEAD)) if (!seenDead.has(d)) lost.push(`${d}: no longer there: take it out of DEAD`);
    ok(keys.length >= 6 && n.maker > 80 && !lost.length, `what the sets of ${keys.length} film stories take out of a shader by its words is there`, lost.join(' / '));
    console.log(`${n.maker + n.own + seenDead.size} patches of shaders in ${keys.length} film stories looked up: ${n.maker} in a maker's text, ${n.own} in the story's own; ${seenDead.size} known to find nothing:${[...seenDead].map(d => `\n  ${d}\n    was for ${DEAD[d]}`).join('')}`);
    ok(!bare.length, 'each of them that another text could hide has its line in LINES (else: add it there, half, words and makers)', [...new Set(bare)].join(' / '));
    const plain = written(light({}), [{}]), gone = HALVES.flatMap(h => Object.entries(LINES[h]).flatMap(([raw, kinds]) => kinds.split(' ').filter(kind => !plain.some(m => m.kind === kind && finds(vm.runInNewContext(`(${raw})`), m[h]))).map(kind => `${kind}, ${h}: ${raw}`)));
    ok(!gone.length, `and each maker still has its own of those lines (${HALVES.flatMap(h => Object.values(LINES[h])).join(' ').split(' ').length})`, gone.join(' / '));
    // (a thing may have two programs, the near beads and the far: one of them would hide the other above)
    const main = written(light({}), ASKS).flatMap(m => HALVES.filter(h => !m[h].includes('void main() {')).map(h => `${m.kind}, ${h}`)); ok(!main.length, 'every text of a maker says void main() { in those very words: the line the sets take most', [...new Set(main)].join(' / ')); }
  // ---- the build: the release they need, and what is told when one is missing
  const use = '//#use CARD TURN MODELS LENS FXK fxMakers FXMELT fxLight\n';
  ok(needsFloor(use).floor === 407 && needsBad({ needs: 406 }, use).some(m => PARTS.every(n => m.includes(n))) && !needsBad({ needs: 407 }, use).length, 'the light and the makers need shell 407 (PART_FLOOR)', needsBad({ needs: 406 }, use).join(' / '));
  ok(needsFloor(use + 'add(FX.seen(set, m, D));\n').floor === 408 && needsBad({ needs: 407 }, use + 'FX.seen(set, m, D);\n').length === 1, 'a story that calls FX.seen needs shell 408 (NEEDS_FLOOR)');
  { const head = "const KEY = 'x';\n", miss = (u, more = '') => needDecl(head + `//#use ${u}\n${more}`).join('\n'); ok(/FXK/.test(miss('fxMakers')) && /FXK/.test(miss('FXMELT')) && /FXK/.test(miss('fxLight')) && /fxMakers/.test(miss('FXK fxLight')) && !miss('FXK fxMakers FXMELT fxLight'), 'one that is taken without what it stands on is told so', miss('fxLight') + ' / ' + miss('FXK fxMakers FXMELT fxLight')); }
}

// (the same, 26 December 2026) the way of the view and its ruler: the two parts run in Node with places of the test's own
{
  const E1 = partsMap('e1_head'), num = x => String(x), T = k => k, SETS = { far: { world: { unit: 1, lw: [9, 9, 0, -1] } }, near: { world: { unit: 1e-3, at: [5, 0, 0], lw: [0, -1, -12, -12], near: 2, when: [[4, 99, 0, 0]] } }, plain: {} };
  const TEXT = { strings: {} }, make = new Function('SETS', 'T', 'num', 'TEXT', `${E1.get('wayPath')}\n${E1.get('wayRuler')}\nreturn { wayPath, wayRuler };`)(SETS, T, num, TEXT), { wayPath, wayRuler } = make;
  const flat = wayPath.ground(0), KEYS = () => [[0, [0, 0, 0], 100, flat], [5, [0, 0, 0], 100, flat], [15, [5, 0, 0], .01, wayPath.ground(40, 20)], [30, [5, 0, 0], .01, wayPath.ground(40, 20)]], W = wayPath(KEYS()), at = (T, t) => { const p = T.pose(t); return { f: [...p.f], h: [...p.h], w: p.w, q: [...p.q] }; };
  const a = at(W, 1), b = at(W, 28), m = at(W, 10); ok(Math.abs(a.w - 100) < 1e-9 && Math.abs(b.w - .01) < 1e-12 && Math.abs(Math.log10(m.w)) < .01 && Math.abs(b.f[0] - 5) < 1e-9, 'the way: at rest where the script rests, and half way down half way by powers of ten', JSON.stringify([a, b, m]));
  const off = [8, 9, 10, 11, 12].map(t => { const p = at(W, t); return (5 - p.f[0]) / p.w; }); ok(Math.max(...off) - Math.min(...off) < .005, 'a place one falls towards stands still in the picture', off);
  { let most = 0, l = null; for (let t = 0; t <= 30; t += 1 / 99) { const p = at(W, t); if (l) most = Math.max(most, Math.abs(Math.log10(p.w) - l)); l = Math.log10(p.w); } ok(most * 99 < .42, 'and its width changes evenly: never more than the .4 powers of ten a second the script asks for', most * 99); }
  const J = wayPath(KEYS().map((k, i) => (i === 2 ? [15, [1005, 0, 0], .01, k[3]] : k)), { jump: { at: 20, by: [1000, 0, 0] } }), before = at(J, 19.99), after = at(J, 20.01), there = t => { const S = { trip_at: t }; J.drive(S); return S.near_a; }; ok(Math.abs(after.f[0] - before.f[0]) < 1e-6 && Math.abs(before.h[0] - after.h[0] - 1000) < 1e-6 && after.w === before.w && !there(19.99) && there(20.01) === 1, 'a jump: the view rests at a place far off, and in one frame the home place stands there', JSON.stringify([before, after]));
  const on = (T, t) => { const S = { trip_at: t }; T.drive(S); return [S.trip_a, S.far_a, S.near_a, S.plain_a].join(); }; ok(on(W, 1) === '1,1,0,' && on(W, 28) === '1,0,1,' && on(wayPath(KEYS(), { not: L => L === SETS.near.world }), 28) === '1,0,0,', 'which sets show goes by how wide the view is, how near, when, and what the story refuses', [on(W, 1), on(W, 28)]);
  Object.assign(W.own, { u: 1, f: [7, 0, 0], lw: 1, q: flat }); W.own.n++; ok(at(W, 28).f[0] === 7 && at(W, 28).w === 10, 'explore mode\'s own place wins over the way'); W.own.u = 0; W.own.n++; ok(Math.abs(at(W, 28).f[0] - 5) < 1e-9, 'until it is let go');
  const v = [1, 2, 3], o = wayPath.back(wayPath.ground(30, 70), wayPath.turn(wayPath.ground(30, 70), v, [0, 0, 0]), [0, 0, 0]); ok(o.every((x, i) => Math.abs(x - v[i]) < 1e-9), 'turned and turned back');
  const R = wayRuler(W, { marks: [['field', 90], ['person', 1.7], ['grain', .003]], tempo: [], top: 2, bot: -4 }); ok([12.742e6, 90, 1.7, .003, 9e-6, 3e-9].map(R.round).join() === '12700 km,90 m,1.7 m,3 mm,9 \u00b5m,3 nm' && R.nTop === 2 && R.nBot === -4 && R.ladY(2) > R.ladY(1), 'the ruler says a length in words, on a ladder as long as the story asks', [12.742e6, 90, 1.7, .003, 9e-6, 3e-9].map(R.round));
  {
    // what every level's set would write alike comes with the level; what a set writes itself wins, before it or after
    const THREE = { Group: class { constructor() { this.visible = true; this.position = { set() {} }; this.scale = { setScalar() {} }; this.quaternion = { set() {} }; } add() {} } };
    const M = new Function('SETS', 'T', 'num', 'TEXT', 'THREE', `${E1.get('wayPath')}\n${E1.get('wayRuler')}\nreturn { wayPath, wayRuler };`)(SETS, T, num, TEXT, THREE), V = M.wayPath(KEYS());
    const kit = { group: new THREE.Group(), alpha: null, setAlpha(a) { this.alpha = a; } }, L = V.level(kit, SETS.near.world), mine = { group: new THREE.Group(), cam: { default: [1, 2, 3, 0, 0, 0], own: [0, 0, 1, 0, 0, 0] }, fx: { uMelt: { value: 0 } }, setAlpha() { throw new Error('a film set is not faded by the kit'); } }; const L2 = V.level(mine, SETS.near.world);
    const has = 'params anchors labels controls cam explore update'.split(' ').filter(k => kit[k] === undefined); kit.update({ trip_at: 28 }); L2.put({ trip_at: 28 });
    ok(!has.length && kit.cam.default.length === 6 && kit.alpha === 1 && L.share === 1 && mine.cam.own && mine.cam.default[2] === 3 && mine.fx.uMelt.value === 1, 'a level gives its set what each would write alike; its own words win; a set of the kit is faded by the way, one of the film melts', [has, kit.alpha, mine.fx.uMelt.value]);
    const R = M.wayRuler(V, { marks: [['field', 90], ['person', 1.7]], tempo: [], top: 2, bot: -4 }); ok(typeof R.set === 'function' && R.set.prep === R.prep && R.set.fit === R.fit && R.fit.default.length === 6, 'the ruler\'s set carries its prep and its fit, so one line hangs it');
    const E7 = fs.readFileSync(path.join(HERE, 'e7_app.js'), 'utf8'); ok(/if \(typeof frameSets === 'function'\) frameSets\('before', S, tSet, dt, xr\); else if \(typeof TRIP === 'object' && typeof TRIP\.drive === 'function'\) TRIP\.drive\(S\);/.test(E7), 'the frame drives the way for a story with no frameSets of its own');
  }
  const use = '//#use wayPath wayRuler\n', need = u => needDecl("const KEY = 'x';\n" + u).join('\n'); ok(needsFloor(use).floor === 407 && needsBad({ needs: 406 }, use).some(m => /wayPath/.test(m) && /wayRuler/.test(m)) && /SETS/.test(need('//#use wayPath\n')) && !need('const SETS = {};\nconst T = 0;\nconst num = 0;\n' + use), 'they need shell 407 (PART_FLOOR), and the build asks for the names they read', [needsBad({ needs: 406 }, use), need('//#use wayPath\n'), need('const SETS = {};\nconst T = 0;\nconst num = 0;\n' + use)]);
}

// (the same day) the panel written from the script's lines
{
  const P = partsMap('e3_story').get('storyHTML'), TEXT = { strings: { 'a.title': 1, 'a.one': 1, 'a.one.say': 1, 'a.voice': 1, 'a.voice.say': 1, 'a.unused': 1, 'b.title': 1, 'b.credits': 1, 'b.go': 1 } }, W = { 'a.title': 'A', 'a.one': 'One', 'a.one.say': 'He said "one".', 'a.voice': '', 'a.voice.say': 'Heard.', 'b.title': 'B', 'b.credits': 'By us', 'b.go': 'Explore' };
  const TIMELINE = { chapters: [{ key: 'a' }, { key: 'b' }], ev: ['b.go', 'a.one', 'a.title', 'a.voice', 'b.title', 'b.credits'].map((line, t) => ({ t, what: 'line', line })) }, H = new Function('TEXT', 'T', 'TIMELINE', `${P}\nreturn storyHTML();`)(TEXT, k => W[k], TIMELINE);
  ok(H.a === '<h1 data-line="a.title" data-say="">A</h1><p data-line="a.one" data-say="He said &quot;one&quot;.">One</p><span data-line="a.voice" data-say="Heard."></span>' && /^<h2 [^>]*>B<\/h2><p class="credits" [^>]*>By us<\/p><p [^>]*><button [^>]*id="btnGoExplore"[^>]*>Explore<\/button><\/p>$/.test(H.b), 'storyHTML: headings, lines in the words\' order, the button, small print, a line for the voice alone; words the timeline does not time are left out', H);
  const says = new Function('TEXT', 'T', 'TIMELINE', `const panelSays = () => ({ amber: ['a.one'], values: { 'a.one': [7, 8] }, head: '<style></style>' });\n${P}\nreturn storyHTML();`)({ strings: { ...TEXT.strings, 'a.lede': 1 } }, (k, ...v) => (W[k] || k) + v.join('+'), { ...TIMELINE, ev: [...TIMELINE.ev, { t: 9, what: 'line', line: 'a.lede' }] });
  ok(/^<style><\/style><h1 /.test(says.a) && says.a.includes('<p class="amber" data-line="a.one" data-say="He said &quot;one&quot;.">One7+8</p>') && /<p class="lede" [^>]*>a\.lede<\/p>/.test(says.a) && !/style/.test(says.b), 'panelSays: the line that stands out, the numbers in its words, a style before the first line; a lede looks as one', says);
  ok(needsFloor('//#use storyHTML\n').floor === 407 && /TIMELINE/.test(needDecl("const KEY = 'x';\n//#use storyHTML\n").join()), 'it needs shell 407, and the build asks for the words and the timeline it reads');
}

// (26 December 2026) a film story: //#extend film at the head of its own e1_head.js, the defaults of defaults/film/, and the parts they take
{
  const src = path.join(TMP, 'packages', 'filmy', 'src'), at = f => path.join(src, 'engine', f), put = (f, t) => { fs.mkdirSync(path.dirname(at(f)), { recursive: true }); fs.writeFileSync(at(f), t); };
  put('e1_head.js', '//#extend film\n'); const head = engineFile(src, 'e1_head').text, plain = resolve(DEF('e1_head'), 'e1_head').text;
  ok(isFilm(src) && /^\/\/#use CARD TURN MODELS LENS .*wayHand.*fxLight$/m.test(head) && !/wayHand/.test(plain) && /loadFilm/.test(engineFile(src, 'e7_app').text) && /LOOK/.test(engineFile(src, 'e2_scene').text), '//#extend film: the film layer\'s head, and every engine file the story does not write', [isFilm(src), head.length]);
  put('e5_xr.js', '//#extend film -xrZoom~2\nconst xrZoom = d => d;\n'); const xr = engineFile(src, 'e5_xr').text; ok(!/xrZoom~2/.test(xr) && /const xrSize = /.test(xr) && /const xrZoom = d => d;/.test(xr), 'one of its own that begins so adds to the layer\'s, or takes something out of it', xr.slice(-300));
  put('e1_head.js', '//#extend\n//#use wayPath\n'); ok(!isFilm(src) && !/loadFilm/.test(engineFile(src, 'e7_app').text), 'a story whose head begins with a plain //#extend is none');
  let why = ''; put('e3_story.js', '//#extend film\n'); try { engineFile(src, 'e3_story'); } catch (e) { why = e.message; } ok(/defaults\/film\/ has none/.test(why) && /always the story's own/.test(why), 'the story\'s words and its explore mode have no default to add to', why);
  const E3 = partsMap('e3_story'), says = new Function('SETS', 'SET_ORDER', `${E3.get('FIT~2')}\n${E3.get('DEF_MORE~2')}\nreturn { FIT, NARROW, LIN };`)({ a: Object.assign(() => 0, { fit: { default: [1] }, even: ['a_day'] }), b: Object.assign(() => 0, { narrow: { default: 1.2 } }) }, ['a', 'b']);
  ok(JSON.stringify([says.FIT, says.NARROW, [...says.LIN]]) === '[{"a":{"default":[1]}},{"b":{"default":1.2}},["trip_at","a_day"]]', 'what a set says of its own views and params: fit, narrow, even', [says.FIT, says.NARROW, [...says.LIN]]);
  // the film layer's openings, run: the light's lookMore, a label left of what stands at the right (labelEnd) and over its point (mid), the bench's switch
  {
    const told = [], fx = { stage: () => ({ geometry: { addEventListener() {} } }), mix() {}, frame: o => told.push({ ...o }) }, V3 = class { copy() { return this; } set() { return this; } setFromMatrixPosition() { return this; } }, lens = { at: new V3(), step: 0 };
    const LF = more => new Function('THREE', 'GL', 'LENS', 'FX', 'MODELS', 'XR', '_vt', 'narrowK', `${more}\n${partsMap('e2_scene').get('LOOK')}\nreturn lookFrame;`)({ Vector3: V3 }, { sets: {}, stars: {}, rig: {}, camera: {}, world: { localToWorld() {} }, fit: 1.5 }, lens, fx, {}, { clear: false }, new V3(), () => 2);
    const more = LF('function lookMore(o, xr) { o.back = xr ? 7 : 3 * o.back; }'); more(1, false); more(2, true); LF('')(3, false);
    ok(told.map(o => [o.t, o.back, o.ar].join()).join(' ') === '1,9,false 2,7,true 3,3,false', 'the haze steps back as far as the page does (2 for a phone upright, 1.5 for a small page), and lookMore changes what the light is told, once a frame before it is mixed', told);
    const el = () => ({ style: {}, offsetWidth: 100, offsetHeight: 20, querySelector: () => null }), place = (own, L) => { const l = { el: el(), px: .8, py: 0, ...L }; new Function('window', 'LRECT', '_placed', '_v', 'labelPos', 'GL', 'labelRead', `${own}\n${partsMap('e3_story').get('placeLabels')}\nreturn placeLabels;`)({ innerWidth: 1000, innerHeight: 600, __frames: 0 }, { f: 0, pr: { width: 0 }, bar: 560 }, [], { applyMatrix4() { return this; }, project() { return this; } }, (l, v) => Object.assign(v, { x: l.px, y: l.py, z: 0 }), { wide: true, world: {}, camera: {} }, () => {})([l], () => 1); return +/\(([\d.-]+)px/.exec(l.el.style.transform)[1]; };
    const x = [place('', { px: .4 }), place('', { px: .4, mid: true }), place('function labelEnd() { return 800; }', {}), place('function labelEnd() { return 800; }', { px: .4 }), place('function labelEnd() { return 800; }', { px: .4, mid: true })];
    ok(x.join() === '709,650,692,591,650', 'a label stands beside its point, one with mid over it, and none over what stands at the right (labelEnd)', x);
    const G = { wide: true }, W = { ladder: 640, ladderOn: 1 }, lend = new Function('GL', 'TRIP', 'window', `${partsMap('e7_app').get('labelEnd')}\nreturn labelEnd;`)(G, W, { innerWidth: 1000 }), ends = [lend(), (W.ladderOn = 0, lend()), (W.ladderOn = 1, G.wide = false, lend())]; ok(ends.join() === '640,1000,1000', 'the film layer\'s: the ladder of sizes, while it shows on a wide page', ends);
    const o = (name, mask) => ({ isMesh: true, name, layers: { mask }, userData: {} }), A = [o('', 1), o('Others', 4)], B = [o('skin', 1)], grp = L => ({ group: { traverse: f => [{}, ...L].forEach(f) } }), hide = new Function('GL', 'SET_ORDER', `${partsMap('e7_app').get('benchHide')}\nreturn benchHide;`)({ sets: { cell: grp(A), net: grp(B) } }, ['cell', 'net', 'none']), m = () => [...A, ...B].map(x => x.layers.mask).join('');
    const masks = [hide(''), m(), hide('cell.others,net'), m(), hide('cell'), m(), hide(''), m()].filter(x => x !== undefined).join(' '); ok(masks === '141 100 001 141', 'the bench\'s switch hides a set or one drawing of it, and gives back what it hid', masks);
  }
  // explore mode along the way
  const X = { way: 40, n: 3, look: 'deep' }, orbit = { to: null, cur: [0, 0, 3.6] }, XR = { on: false }, S = { trip_at: 0, sea_n: 3, sea_up: 9, sea_deep: 2, sea_salt: 7 }; let drawn = 0;
  const HAND = new Function('TRIP', 'RULER', 'STOPS', 'T', 'storyState', 'X', 'XDEF', 'DEFK', 'orbit', 'XR', 'clamp', 'renderAll', 'syncNums', 'performance', `${partsMap('e4_explore').get('xCtl')}\n${partsMap('e1_head').get('wayHand')}\nreturn wayHand({ label: 'The way', more(S) { S.sea_up += 1; } });`)(
    { pose: t => ({ lw: -t / 10, w: 10 ** (-t / 10) }) }, { round: w => w + ' m' }, { top: 10, low: 40 }, (k, v) => k + (v || ''), at => ({ trip_at: at, sea_n: 0, sea_up: 5, sea_deep: 0, sea_salt: 1 }), X, { way: {}, n: { param: 'sea_n' }, 'look other': { param: [v => (v === 'deep' ? { sea_deep: 2 } : { sea_salt: 7 }), null] } }, ['trip_at', 'sea_n', 'sea_up', 'sea_deep', 'sea_salt'], orbit, XR, (x, a, b) => Math.min(b, Math.max(a, x)), () => { drawn++; }, () => {}, { now: () => 0 });
  HAND.step(S, .1); ok(S.trip_at === 40 && S.sea_up === 6 && S.sea_n === 3, 'wayHand: each param is as the story has it at that place, the story\'s own on top; one a field names is the field\'s', S);
  { const a = [S.sea_deep, S.sea_salt].join(); X.look = 'salt'; Object.assign(S, { sea_deep: 2, sea_salt: 7 }); HAND.step(S, .1); ok(a === '2,1' && [S.sea_deep, S.sea_salt].join() === '0,7', 'and what a field\'s function gives of its value is the field\'s, as long as it gives it', [a, S]); }
  orbit.cur[2] = 36; HAND.step(S, .1); ok(Math.abs(X.way - 30) < 1e-9 && orbit.cur[2] === 3.6 && HAND.at < 40 && HAND.at > 30, 'a tenfold zoom out goes back along the way by a tenfold\'s seconds, and the view keeps its distance', [X.way, orbit.cur[2], HAND.at]);
  const chips = HAND.stops(); chips[0].act(); ok(chips.map(c => c.label).join() === 'ctl.top,ctl.low' && X.way === 10 && drawn === 1 && HAND.num.min === 10 && HAND.num.max === 40, 'a chip a stop of the script, the slider from the first to the last', [X.way, HAND.num]); HAND.go(99); ok(X.way === 40, 'and no further');
  // an engine file of a film story says which default it goes with; a first line that is nearly //#extend is refused; so is a default the film layer lacks
  {
    const says = (f, t, d) => { if (t === null) { if (fs.existsSync(at(f + '.js'))) fs.renameSync(at(f + '.js'), at(f + '.off')); } else put(f + '.js', t); try { const e = engineFile(src, f, d); return e.isDefault ? 'default ' + e.file : (e.extends || 'alone') + (/const xrSize = /.test(e.text) ? ' +xrSize' : ''); } catch (e) { return 'no: ' + e.message; } };
    put('e1_head.js', '//#extend film\n'); const own = 'const MINE = 1;\n';
    const T = [['//#extend film\n', /defaults\/film\/e5_xr\.js \+xrSize$/], ['//#extend plain -xrZoom\n', /defaults\/e5_xr\.js$/], ['//#extend none\n', /^alone$/], ['//#extend\n', /^no: \S+e5_xr\.js line 1: in a film story .* which default/], ['', /^no: .* in a film story/], ['//#use head\n', /^no: .* in a film story/], ['//#extend none -xrZoom\n', /^no: .* stands alone/]], bad = T.map(([l, re]) => [l, says('e5_xr', l + own), re]).filter(([, r, re]) => !re.test(r));
    ok(!bad.length, 'an engine file of a film story: film, plain and none, and no other first line', bad);
    const near = ['//#extends film', '// #extend film', '//# extend film', '//extend film', ' //#extend film', '//#extned film', '//#Extend film', '//extend -xrZoom', '///#extend film'].map(l => [l, says('e5_xr', l + '\n' + own), says('e1_head', l + '\n' + own)]).filter(([, a, b]) => !/^no: .*line 1: .* is not a first line the build knows\. .*\/\/#extend film/.test(a) || !/is not a first line the build knows/.test(b));
    ok(!near.length, 'a first line that is nearly //#extend is refused, with what it must be', near);
    put('e1_head.js', '//#extend\n'); const plain = ['//#extend film\n', '//#extend plain\n', '//#extend none\n'].map(l => says('e5_xr', l + own)), words = ['// extended for the story\n', '// The headset\n', '//#use head\n', '// extend the hand\n'].map(l => says('e5_xr', l + own));
    ok(plain.every(r => /^no: .*film story/.test(r)) && words.every(r => r === 'alone'), 'and in any other story those words are refused, a comment and a whole file of its own stay as they are', [plain, words]);
    put('e1_head.js', '//#extend film\n'); const D2 = path.join(TMP, 'defaults2'); fs.cpSync(path.join(HERE, 'defaults'), D2, { recursive: true }); fs.renameSync(path.join(D2, 'film', 'e5_xr.js'), path.join(D2, 'film', 'gone'));
    ok(/^default .*film\/e5_xr\.js$/.test(says('e5_xr', null)) && /^no: .*film\/e5_xr\.js is missing/.test(says('e5_xr', null, D2)), 'a default the film layer has lost is refused, the plain one never taken for it', says('e5_xr', null, D2));
    put('e1_head.js', '//#extend\n//#use wayPath\n');
  }
  // a build that cuts its sets into pieces leaves the ruler's alone, and still refuses a set it cannot read
  const cut = t => { try { return cutSets(t, {}); } catch (e) { return 'no: ' + e.message; } }, RUL = 'const RULER = wayRuler(TRIP, {});\nSETS.trip = RULER.set;\n';
  ok(cut(RUL) === RUL && /^no: /.test(cut('SETS.sea = other;\n')), 'the ruler of a way is no set to cut', [cut(RUL), cut('SETS.sea = other;\n')]);
  ok(needsFloor('//#use @x\n//#use wayHand LOOK FIT~2 DEF_MORE~2 xrZoom~2 frameSets frameDraw labelEnd benchHide\n').floor === 407, 'they need shell 407');
}

// (the same day) what a film story takes by name from its script, its words and the engine: the film starter with one name wrong at a time, each refused with its file and line and the right name
{
  const from = path.join(ROOT, 'packages', 'starter-film', 'src'), src = path.join(TMP, 'packages', 'starter-film', 'src'); fs.cpSync(path.join(from, '..'), path.join(src, '..'), { recursive: true });
  const T = f => fs.readFileSync(path.join(from, f), 'utf8'), put = (f, t) => fs.writeFileSync(path.join(src, f), t), tl = JSON.parse(T('timeline.json')), run = () => scriptFaults(src, ['way', 'data', 'world', 'look', 'trip', 'cell', 'globin'].map(n => fs.readFileSync(path.join(src, 'sets', n + '.js'), 'utf8')).join('\n'), tl);
  const E3 = 'engine/e3_story.js', E4 = 'engine/e4_explore.js', LK = 'sets/look.js', CELL = 'sets/cell.js', GLOB = 'sets/globin.js', WAY = 'sets/way.js', add = t => x => x + '\n' + t + '\n', to = (a, b) => x => { if (!x.includes(a)) throw new Error('the starter has no ' + a); return x.split(a).join(b); };
  const L = [['a mark', CELL, to('MARK.dive', 'MARK.dvie'), /^src\/sets\/cell\.js:\d+ goes by MARK\.dvie, .* no mark of that name \(did you mean dive\?\) \(it has: dive, /], ['a mark in brackets', CELL, to('MARK.dive', "MARK['dvie']"), /MARK\.dvie/], ['a mark taken apart', GLOB, add('const { bench, opne: o } = MARK;'), /MARK\.opne/], ['a stop', E4, to('STOPS.seats', 'STOPS.seat'), /^src\/engine\/e4_explore\.js:\d+ goes by STOPS\.seat, .*did you mean seats/],
    ['how fast time runs', WAY, to("'slow'", "'slwo'"), /^src\/script\.mjs: from 22\.6 s on it says how fast time runs, 'slwo', and src\/text\.json has no "pace\.slwo" \(did you mean slow\?\)/], ['a label', CELL, to("['cell', [2.4", "['cel', [2.4"), /^src\/sets\/cell\.js:\d+: the scene has a label 'cel', .*"lbl\.cel" \(did you mean cell\?\)/], ['a mark of the ruler', 'sets/trip.js', to("['virus'", "['vrius'"), /^src\/sets\/trip\.js:\d+: the ruler has a mark 'vrius'.*did you mean virus/],
    ['a mark of the ruler in a list of its own', 'sets/trip.js', x => "const THINGS = [['paper', 1e-4], ['bgu', 1e-6]];\n" + x.replace(/marks: \[\[.*?\]\]/, 'marks: THINGS'), /^src\/sets\/trip\.js:1: the ruler has a mark 'bgu'/], ['a stop without words', WAY, to('"crowd": 31', '"crwod": 31'), /it has a stop 'crwod', a chip in explore mode \(HAND\.stops\), and .* no "ctl\.crwod" \(did you mean crowd\?\)/],
    ['a param read', CELL, to('S.globin_o2', 'S.globin_02'), /^src\/sets\/cell\.js:\d+ reads S\.globin_02, which the set globin has no param of \(did you mean globin_o2\?\)/], ['a line of the panel', E3, to("'cell.in'", "'cell.inn'"), /^src\/engine\/e3_story\.js:\d+: panelSays speaks of the line cell\.inn, .*did you mean cell\.in\?/], ['such lines in a list of its own, in another file', LK, x => { put(E3, T(E3).replace(/amber: \[.*?\]/, 'amber: BRIGHT')); return x + "\nconst BRIGHT = ['cell.in', 'crowd.mny'];\n"; }, /^src\/sets\/look\.js:\d+: panelSays speaks of the line crowd\.mny/],
    ['lookMore', LK, add('function lookmore(o, xr) { o.back *= 2; }'), /^src\/sets\/look\.js:\d+: lookmore is called by nobody: .* is lookMore/], ['frameSets', E4, add('function frameSet(at, S) {}'), /frameSet is called by nobody: .* is frameSets/], ['labelEnd', E4, add('const labelEnds = () => 300;'), /labelEnds is called by nobody: .* is labelEnd /], ['loadAlso', 'engine/e7_app.js', () => '//#extend film\nfunction loadALso(at, ms) {}\n', /^src\/engine\/e7_app\.js:2: loadALso is called by nobody: .* is loadAlso/]];
  L.push(['a label whose end comes before its beginning', CELL, x => x.replace(/(\['cell', \[[^\]]*\], )[^,]+, [^\]]+\]/, '$1MARK.dive, 2.5]'), /^src\/sets\/cell\.js:\d+: the label cell shows from [\d.]+ to 2\.5 s: never, since the second moment/], ['a label after the end', CELL, x => x.replace(/(\['cell', \[[^\]]*\], )[^,]+, [^\]]+\]/, '$1200, 220]'), /the label cell shows from 200 s on: never, since the story ends at 73 s/],
    ['a level at no time', GLOB, add('SETS.globin.world = { when: [[MARK.full, MARK.bench, 1, 1]] };'), /this level shows from [\d.]+ to [\d.]+ s: never/], ['a place the way asks for', 'sets/world.js', to('WAY({ CELL, SITE,', 'WAY({ CELL,'), /^src\/sets\/world\.js:\d+ makes the way of the view without SITE, .*WAY\(\{ \.\.\., SITE: \[x, y, z\] \}\)/],
    ['a mark off the ladder', 'sets/trip.js', to("['haem', 1.4e-9]", "['haem', 1e-10]"), /^src\/sets\/trip\.js:\d+: the ruler's mark 'haem', 1e-10 m, is off the ladder, which goes from 10\^-3 to 10\^-9 m: another thing, or another end \(bot: -10\)/], ['a way without a stop', WAY, x => x.replace(/^const STOPS = .*$/m, ''), /explore mode's way goes from stop to stop, and src\/script\.mjs gives none/]);
  ok(JSON.stringify(run()) === '{"out":[],"warn":[]}', 'the film starter as it is: no name wrong', run());
  for (const [what, f, edit, re] of L) { const old = fs.existsSync(path.join(from, f)) ? T(f) : null, e3 = T(E3); put(f, edit(old)); const r = run(); ok(r.out.length === 1 && re.test(r.out[0]), `a wrong name is refused: ${what}`, r); if (old === null) fs.renameSync(path.join(src, f), path.join(src, f + '.off')); else put(f, old); put(E3, e3); }
  put(E4, T(E4) + "\nfunction storyValues() {}\nconst reading = S => S.other_thing + S.cell_a;\nconst say = 'MARK.gone', k = 'dive', m = MARK[k];\n"); { const r = run(); ok(!r.out.length && r.warn.length === 1 && /storyValues is used nowhere; the engine asks a story for storyVals/.test(r.warn[0]), 'what the text cannot say for sure is said or left alone, never refused', r); } put(E4, T(E4));
  put(WAY, T(WAY).replace(/^\/\/ Written by.*/, '// my own way')); put(CELL, T(CELL).replace('MARK.dive', 'MARK.other')); ok(!run().out.length, 'a way.js the script tool did not write is left alone', run()); put(WAY, T(WAY));
  const b = spawnSync(process.execPath, [path.join(src, 'build.mjs'), '--root', ROOT], { encoding: 'utf8' }); ok(b.status === 1 && /^packages\/starter-film: src\/sets\/cell\.js:\d+ goes by MARK\.other/m.test(b.stdout), 'and the build stops at it', b.stdout + b.stderr);
}

console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (made-up stories in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
