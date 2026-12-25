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
// - every real story and every template: the build adds nothing but to airports, whose added parts are the eight its own
//   e6_panels.js named before F2, to airports3d (airports told again on a living globe: the same eight, and
//   xrPickSuggestion, which airports' own e5_xr.js names), and to the templates numRow (a starter package, starter-<kind>, reads as its
//   template-<kind> does, the parts added and the //#extend files alike; red since the starters came on 14 December
//   2026 until v372 counted them so; a story made by new.mjs from a template, as its src/README.md says in new.mjs's
//   words, takes its template's added parts and an //#extend file only where its template has one: the review's exring
//   and exhubs, red from 20 December 2026 until the push tier's first run counted them so); template's and template-globe's (F4: their slider is a field row, { field: 'size' } and
//   { field: 'pinH' }, read as its field's num row); airports' head (an //#extend file) reads as its whole copy did, byte for byte; the
//   part-reach record names the defaults extended only where there is one.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { engineFile, resolve, DEFAULTS } from './groups.mjs';
import { texts, dupes, compiles, needDecl, rowParts, rowAdds, storyFiles, programText, ENGINE, ADD_NOTE, withOrder } from './story.mjs';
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

// ---- every real story and every template: nothing added but to airports, its eight, to airports3d, the same and
// xrPickSuggestion, to cdk5live (the living neuron) its search row's, to endo3d, infection, qubits3d, soil3d and topo3d numRow (their one slider),
// to ppicell3d (the living cell) its search field's three, and to the templates, numRow (F4);
// a starter package (starter-<kind>, written by new.mjs from template-<kind>) reads exactly as its template does, and a
// story made by new.mjs from a template (its src/README.md says so in new.mjs's words: the review's exring and exhubs) as
// its template does. The //#extend files of a story of its own: airports', airports3d's, cdk5live's, endo3d's,
// future's, hello's, infection's, micro3d's, muscle's, mutation3d's, ovary3d's, pass3d's, pet3d's, ppicell3d's, qubits3d's, soil3d's and topo3d's, named here. hello was not made by
// new.mjs (it was rebuilt by hand in the template's shape, 20 December 2026) and is the author's guide's worked example of
// //#extend: its path drawn in its ring's frame (e2_scene.js) and the frame's hooks its own (e7_app.js), where the plain
// template has none; so it is held by name rather than to its template. future and muscle (23 December 2026) are stories of their own on
// the plain defaults, not made by new.mjs: their scene, headset, panel and app extend them, and their panels name their own parts
{
  const AIR = ['numRow', 'searchField', 'KROWS', 'drawKeyboard', 'drawList', 'drawSeg', 'drawPlot', 'drawEnds'];
  const keys = fs.readdirSync(path.join(ROOT, 'packages')).sort().filter(k => fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'engine', 'e3_story.js')));
  const tpls = fs.readdirSync(path.join(ROOT, 'tools', 'packages')).sort().filter(t => /^template(-|$)/.test(t) && fs.existsSync(path.join(ROOT, 'tools', 'packages', t, 'engine')));
  const takers = [...keys.map(k => [k, path.join(ROOT, 'packages', k, 'src')]), ...tpls.map(t => [t, path.join(ROOT, 'tools', 'packages', t)])];
  const added = {}, isStarter = k => k.startsWith('starter-'), isTpl = k => tpls.includes(k);
  // (a story made by new.mjs from a template: its src/README.md's line as new.mjs writes it; the template it names, or null)
  const madeFrom = k => { try { return (/made by `node tools\/packages\/new\.mjs` from the\s+(?:[a-z]+ )?template, `tools\/packages\/(template(?:-[a-z]+)?)\/`/.exec(fs.readFileSync(path.join(ROOT, 'packages', k, 'src', 'README.md'), 'utf8')) || [])[1] || null; } catch (e) { return null; } };
  const made = keys.filter(k => !isStarter(k) && madeFrom(k) && isTpl(madeFrom(k)));
  for (const [k, src] of takers) {
    let F;
    try { F = storyFiles(src, k); } catch (e) { ok(false, `${k}: its engine files read`, e.message); continue; }
    added[k] = F.filter(e => e.added).map(e => `${e.area}: ${e.added.join(' ')}`).join(' ; ');
  }
  const own = Object.keys(added).filter(k => added[k] && !isStarter(k) && !isTpl(k) && !made.includes(k)).map(k => `${k} ${added[k]}`);
  ok(own.join(' | ') === `airports e6_panels: ${AIR.join(' ')} | airports3d e5_xr: xrPickSuggestion ; e6_panels: ${AIR.join(' ')} | cdk5live e5_xr: xrPickSuggestion ; e6_panels: searchField KROWS drawKeyboard | endo3d e6_panels: numRow | infection e6_panels: numRow | ppicell3d e6_panels: searchField KROWS drawKeyboard | qubits3d e6_panels: numRow | soil3d e6_panels: numRow | topo3d e6_panels: numRow` && added.template === 'e6_panels: numRow' && added['template-globe'] === 'e6_panels: numRow', 'the build adds parts to airports, the eight its own panel named before F2, to airports3d, the same and xrPickSuggestion, to cdk5live its search row\'s, to endo3d, infection, qubits3d, soil3d and topo3d numRow (their one slider), to ppicell3d its search field\'s three, and numRow to both templates (F4: their field rows\' sliders), to no other story', own.join(' | ') + ` || template: ${added.template} || template-globe: ${added['template-globe']}`);
  const starters = keys.filter(isStarter), odd = starters.filter(k => !isTpl('template-' + k.slice(8)) || added[k] !== added['template-' + k.slice(8)]);
  ok(starters.length > 0 && !odd.length, 'each starter package: the parts the build adds are its template\'s', odd.map(k => `${k}: ${added[k]} (template: ${added['template-' + k.slice(8)]})`).join(' | '));
  const extOf = ([k, src]) => ['e1_head', 'e2_scene', 'e5_xr', 'e6_panels', 'e7_app'].some(f => fs.existsSync(path.join(src, 'engine', f + '.js')) && engineFile(src, f).extends);
  const ext = new Set(takers.filter(extOf).map(([k]) => k)), extOwn = [...ext].filter(k => !isStarter(k) && !isTpl(k) && !made.includes(k));
  const madeOdd = made.filter(k => added[k] !== added[madeFrom(k)] || (ext.has(k) && !ext.has(madeFrom(k))));
  ok(!madeOdd.length, `each story made by new.mjs from a template (${made.join(', ') || 'none now'}): the parts the build adds are its template's, an //#extend file only where its template has one`, madeOdd.map(k => `${k}: ${added[k]}${ext.has(k) ? ' (extends)' : ''} (${madeFrom(k)}: ${added[madeFrom(k)]}${ext.has(madeFrom(k)) ? ' (extends)' : ''})`).join(' | '));
  const extOdd = starters.filter(k => ext.has(k) !== ext.has('template-' + k.slice(8)));
  ok(extOwn.join(' ') === 'airports airports3d cdk5live endo3d exposome3d future hello infection micro3d muscle mutation3d ovary3d pass3d pet3d ppicell3d qubits3d soil3d topo3d' && ext.has('template-globe') && !ext.has('template') && !extOdd.length, 'the //#extend files: airports\', airports3d\'s, cdk5live\'s, endo3d\'s, exposome3d\'s, future\'s, hello\'s (the guide\'s worked example), infection\'s, micro3d\'s, muscle\'s, mutation3d\'s, ovary3d\'s, pass3d\'s, pet3d\'s, ppicell3d\'s, qubits3d\'s, soil3d\'s, topo3d\'s and the globe template\'s (and the other kinds\' templates and their starters alike, and the stories made from them as above)', [...ext].join(' ') + (extOdd.length ? ' ; starters unlike their template: ' + extOdd.join(' ') : ''));
  const A1 = engineFile(path.join(ROOT, 'packages', 'airports', 'src'), 'e1_head');
  ok(A1.extends && A1.text === DEF('e1_head').replace('//#use D2R $ fmt esc css K d_smooth_clamp\n', m => m + A1.raw.split('//#use D2R $ fmt esc css K d_smooth_clamp\n')[1].split('// the package\'s key')[0]) && /^\/\/#use MATHS NETG$/m.test(A1.text), 'airports\' head: the default with MATHS and NETG after its //#use line, as its whole copy read');
}

console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (made-up stories in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
