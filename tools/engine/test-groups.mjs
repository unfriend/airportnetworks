// node tools/engine/test-groups.mjs [--keep]
// The part groups, the shared default engine files and the duplicate-name check of the story builds (tools/engine/
// groups.mjs; SPEC.md, "Groups, defaults and the duplicate-name check"), in Node, writing only into a folder of the
// system's temporary files (stories made up for the test), which it removes when it ends, as tools/live.mjs and
// relay/test.mjs remove theirs (--keep leaves it, to read; the last line names it):
// - the groups are well formed (every part in its area's parts file, none twice), @xr is @xr-core, the comment line and
//   @xr-home (113 parts), @xr-on is @xr with xrOn straight after xrZoom and the very list airports, proteins and spatial
//   name; each group's lines are pinned (PINNED, a hash of its names, order and wrapping: a group changed by mistake
//   fails here, not only in a main.js that tools/engine/all.mjs --check finds out of date);
// - a group line resolves to the group's own lines in its order and wrapping; -name drops a part from its line, a line
//   it empties goes with the comment above it, the rest of the file stays as it was (line for line); a line ending in \r
//   resolves as well (its group's lines end in \r); a -name written twice is harmless;
// - refused, naming the file and the line: an unknown group (@toString too), a group of another area, a -name the group
//   lacks, a -name with no group, a line mixing a group and parts, drops that leave no part, groups on a line that name
//   a part twice (a group twice, a group beside one that holds it), an indented group line;
// - defaults: a story with no e5_xr.js takes tools/engine/defaults/e5_xr.js (its main.js text as if it held the file), a
//   story with its own keeps it, a missing file with no default (a defaults folder without it; e3_story.js always) is
//   refused; the template (tools/packages/template/engine: e3_story.js and e4_explore.js only, since 7 December 2026)
//   takes all five defaults and builds clean (no name twice, the whole program compiles, SET_ORDER declared), and a story
//   that takes the default e2_scene.js without a SET_ORDER of its own is refused; (F3) the template declares no SET_ORDER
//   and gets the one the build writes from its sets (withOrder; a story's own kept), its SCENES checked against them
//   (orderFaults; both read as tokens, and orderWarnings says what it cannot read and a first set that is not the first
//   scene), and @story-std, @story-end and @explore-std are pinned, in the order the program reads them as it
//   starts; (T1) @lang (the story's words) in @story-std before the chapters, @story-end writing the panel from them
//   (panelWrite), and the template without its text.json refused; each real story whose own e1_head.js,
//   e2_scene.js, e5_xr.js, e6_panels.js or e7_app.js reads as the default builds the same text without it (the files the
//   main conversation may delete);
// - the duplicate-name check: a part a group brings and the story's own declaration, the same part taken twice (a group
//   and its own //#use line), a variant beside the group's part, a default's part and the story's own (the way out: an own
//   file beginning //#extend -name, F2), and two of the story's own, each refused with every place named; -name on the
//   group line clears it (//#extend itself: tools/engine/test-extend.mjs); and every real story's build
//   passes it with its real sets and the kit (node packages/<key>/src/build.mjs --full -, which writes nothing);
// - the block parts (slice P1-5, a name declared inside a function): a story's own cam or hp beside the part is refused by
//   the compile of the whole program (compiles(), as every build runs it), its line named; @init -initKeys with the story's
//   own keydown and @chapters -chapterItems with its own items build and keep its own;
// - the part-reach record (src/program.json, 7 December 2026; no whole-program fingerprint since 17 December 2026, plan
//   row EC): the same text twice, LF only, no path or time; its fields and one line of parts an area; a comment leaves the
//   fingerprint, a part's code changes no record, the story's own code changes own; and a made-up package built by
//   hello's build: --check fails on a missing record and on changed own code with the lines all.mjs reads
//   (PROGRAM_MOVED), passes after the write, and a comment added keeps the record.
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { GROUPS, groupNames, checkGroups, resolve, engineFile, topLevel, DEFAULTS } from './groups.mjs';
import { texts, dupes, compiles, needDecl, ENGINE, programText, programCheck, PROGRAM_MOVED, withOrder, orderFaults, orderWarnings, declaresOrder, storyFiles } from './story.mjs';
import { read as readTimeline, pasteText } from './timeline.mjs';
import { read as readWords, pasteText as pasteWords } from './text.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const throws = (f, re, what) => { let m = null; try { f(); } catch (e) { m = e.message; } ok(m !== null && re.test(m), what, m === null ? 'no error' : m); };
const uses = t => [...t.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'groups-test-')), KEEP = process.argv.includes('--keep');
process.on('exit', () => { if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true }); });

// ---- the groups
ok(checkGroups().length === 0, 'every group well formed', checkGroups().join('; '));
const xr = groupNames('xr'), core = groupNames('xr-core'), home = groupNames('xr-home');
ok(xr.length === 113 && core.length === 93 && home.length === 20, '@xr 113 parts (@xr-core 93, @xr-home 20)', [xr.length, core.length, home.length]);
ok(xr.join(' ') === [...core, ...home].join(' '), '@xr is @xr-core then @xr-home, in order');
const on = groupNames('xr-on'), zi = xr.indexOf('xrZoom');
ok(on.join(' ') === [...xr.slice(0, zi + 1), 'xrOn', ...xr.slice(zi + 1)].join(' '), '@xr-on is @xr with xrOn straight after xrZoom');
ok(groupNames('panel').length === 21 && groupNames('audio').length === 26, '@panel 21 parts, @audio 26');
ok(groupNames('chapters').join(' ') === 'chapterSections chapterItems' && groupNames('init').join(' ') === 'initStart initKeys initPlay', '@chapters 2 parts (e3_story), @init 3 (e7_app), in order');
ok(groupNames('netview-data').join(' ') === 'NETG NETK NETVS' && groupNames('netview').join(' ') === 'DRAW LABELD NETD NETV', '@netview-data 3 parts (e1_head), @netview 4 (e2_scene), in order (V1)');
// (F3: the standard story and explore mode; the order is the one the program needs as it starts: CH before C, the
// narration's timing before T_END and chNarrT, xFirst before X. F6: the narration's timing is the timeline file's,
// tlNarration, in place of F3's NARRATION_SYNC, the story's own clock)
const std = groupNames('story-std'), xstd = groupNames('explore-std'), at = (a, n) => a.indexOf(n);
ok(std.length === 74 && groupNames('story-end').join(' ') === 'panelWrite cam storyRun' && xstd.length === 74, '@story-std 74 parts (64 before T1\'s words, @lang), @story-end 3 (panelWrite, cam, storyRun; @chapters, cam, storyRun before T1), @explore-std 74 (F3; 61 before F4\'s controls)', [std.length, xstd.length]);
// (T1: the story's words, the group @lang, before the chapters, whose names it gives)
ok(groupNames('lang').join(' ') === 'LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang' && at(std, 'LANGS') < at(std, 'LANG') && at(std, 'LANG') < at(std, 'tlChapters~2')
  && at(std, 'chName') < at(std, 'CH') && std.includes('label~2') && !std.includes('label') && !std.includes('tlChapters'), '@lang 10 parts (e3_story), in @story-std before the chapters (tlChapters~2 names them by chName), its labels\' words by key (label~2)', std.join(' '));
ok(std.includes('tlNarration') && !std.includes('NARRATION_SYNC'), '@story-std takes the narration\'s timing from the timeline file (tlNarration), not the clock of its own (F6)', std.join(' '));
ok(at(std, 'tlChapters~2') < at(std, 'CH') && at(std, 'CH') < at(std, 'tlNarration') && at(std, 'tlNarration') < at(std, 'T_END') && at(std, 'T_END') < at(std, 'chNarrT') && at(std, 'CH') < at(std, 'C')
  && at(xstd, 'XKEYS') < at(xstd, 'X') && at(xstd, 'xFirst') < at(xstd, 'X')
  && at(xstd, 'xCtl') < at(xstd, 'NUM') && at(xstd, 'xOf') < at(xstd, 'NUM') && at(xstd, 'xCtl') < at(xstd, 'TOGGLE') && at(xstd, 'xCtl') < at(xstd, 'xParams'), '@story-std and @explore-std in the order the program reads them as it starts (F4: xOf and xCtl before NUM, TOGGLE and xParams)');
ok(Object.values(GROUPS).every(g => fs.existsSync(path.join(HERE, g.area + '.js'))), 'each group\'s area has a parts file');
// (each group's lines as a main.js gets them, pinned: names, order and wrapping. A change meant: every story that names
// the group changes its main.js (node tools/engine/all.mjs, then commit them); write the new hash here)
const PINNED = { 'xr-core': '56842d6c13b36597', 'xr-home': '39555deb43655397', xr: 'a9abf2bd1bac4932', 'xr-on': 'b64da043e415cba5', panel: '7ed81eec85d85f88', audio: '1be10b08d21d8339',
  chapters: '241cc2a841403a1c', init: 'bd66631faa55f55b',
  'globe-look': 'ce73297e7d7b43fa', globe: '82c3b5764444ccd3', globecam: 'a6b7ca18d2c5a57e', 'globe-orbit': 'f3c6f5fe7d3bd162',
  'netview-data': '4e4005c179e89f3b', netview: '0107ee456fc9b3a5', netset: '6c97ec00725b2a8f',
  'story-std': '46a2723179b22c8d', 'story-end': 'dc0c08fe9355b199', lang: 'a0d11e87c7c8dd12', 'explore-std': 'e619177edc6f65c5', 'netview-pane': '47c957c9aa07ffdf',
  'cell-data': '496955d4dd5c8d76', cell: '6566e370319d20b8', 'cell-pane': '18b0698fdf7f4da1',
  'prot-data': '4fe6468daa9876eb', prot: 'fb5f3a4bbbc1f2c2', 'prot-pane': 'ce56e1b13bbb3755',
  'body-data': '9f57f86b8c93b0f3', body: 'f88612edd958dd89', 'body-pane': '01b659de767a84d4',
  'zoom-data': 'fe13cf0c0c516951', zoom: '515654be3eeac043', 'zoom-pane': '7b7a97731ef5130d',
  'data-data': '7df9193c6613562b', data: '7ef07f5d09b0fb2f', 'data-pane': 'fee82d98b5c357db', 'story-film': '3ced98c05da42930' };
ok(Object.keys(PINNED).join(' ') === Object.keys(GROUPS).join(' '), 'every group pinned', Object.keys(GROUPS).join(' '));
for (const g of Object.keys(GROUPS)) {
  const h = crypto.createHash('sha256').update(resolve('//#use @' + g, GROUPS[g].area).text).digest('hex').slice(0, 16);
  ok(h === PINNED[g], `@${g}: its lines as pinned`, `now ${h}`);
}
ok(resolve('//#use @xr', 'e5_xr').text.split('\n')[0] === '//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode', '@xr\'s first line as the nine stories wrote it');
for (const k of ['airports', 'proteins', 'spatial']) {
  // (airports also takes globeXR and xrPickSuggestion after the group since 7 December 2026: its globe's headset zoom,
  // tools/engine/e5_xr.js, and the headset's search pick that fills #q only while the search row is on show)
  const u = engineFile(path.join(ROOT, 'packages', k, 'src'), 'e5_xr').uses.map(x => x.name).filter(n => n !== 'globeXR' && n !== 'xrPickSuggestion');
  ok(u.join(' ') === on.join(' '), `@xr-on is ${k}'s e5_xr list, in order`, u.length);
}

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
throws(() => R('//#use @toString\n'), /line 1: no group @toString/, 'a name of Object.prototype is no group');
throws(() => R('//#use @xr-core @xr-core\n'), /line 1: @xr-core @xr-core name WEBXR XR _xd and 90 more twice/, 'a group twice on a line refused');
throws(() => R('//#use @xr @xr-home\n'), /line 1: @xr @xr-home name XR_HOME xrHomeOK xrHome and 17 more twice/, 'a group beside one that holds it refused');
ok(uses(R('//#use @xr -xrCap -xrCap\n').text).join(' ') === xr.filter(n => n !== 'xrCap').join(' '), 'a -name written twice: harmless, the part dropped once');
const CR = R('// a\r\n//#use @xr-core -xrCap\r\n//#use WEBXR\r\n');
ok(CR.text.split('\n').slice(0, -1).every(l => l.endsWith('\r')) && CR.text.split('\n').length === 11 && !/@/.test(CR.text) && CR.uses.length === 93, 'a line ending in \\r (Windows line ends): resolved, its group\'s lines end in \\r', JSON.stringify(CR.text.slice(0, 80)));

// ---- defaults, on made-up stories (hello's engine files)
const HELLO = path.join(ROOT, 'packages', 'hello', 'src');
const story = (name, files, from = HELLO) => {
  const src = path.join(TMP, name, 'src'), e = path.join(src, 'engine');
  fs.mkdirSync(e, { recursive: true });
  // (a file hello does not hold, its e5_xr.js since 7 December 2026, is left out: the made-up story takes the default)
  for (const f of ['e1_head', ...ENGINE]) {
    const own = path.join(from, 'engine', f + '.js');
    if (files[f] !== null && (files[f] !== undefined || fs.existsSync(own))) fs.writeFileSync(path.join(e, f + '.js'), files[f] !== undefined ? files[f] : fs.readFileSync(own, 'utf8'));
  }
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
const NODEF = path.join(TMP, 'no-defaults');
fs.mkdirSync(NODEF, { recursive: true });
throws(() => engineFile(story('noscene', { e2_scene: null }), 'e2_scene', NODEF), /e2_scene\.js is missing and tools\/engine\/defaults\/ has no e2_scene\.js/, 'a missing file with no default refused');
throws(() => engineFile(story('nostory', { e3_story: null }), 'e3_story'), /e3_story\.js is always the story's own/, 'a missing e3_story.js refused');
// (the template: its e3_story.js and e4_explore.js, the rest the defaults: e1_head, e2_scene, e6_panels and e7_app were its
// own until 7 December 2026, and its e5_xr.js the default's list)
const TPL = path.join(ROOT, 'tools', 'packages', 'template', 'engine'), tplFile = f => fs.readFileSync(path.join(TPL, f + '.js'), 'utf8');
const tplFiles = Object.fromEntries(['e1_head', ...ENGINE].map(f => [f, f === 'e3_story' || f === 'e4_explore' ? tplFile(f) : null]));
const tpl = story('tpl', tplFiles), TF = ['e1_head', ...ENGINE].map(f => engineFile(tpl, f));
ok(TF.filter(e => e.isDefault).map(e => e.area).join(' ') === 'e1_head e2_scene e5_xr e6_panels e7_app' && TF.every(e => e.isDefault || /tpl\/src\/engine\//.test(e.file)), 'the template takes the five defaults, its chapters and explore its own', TF.map(e => e.file).join(' '));
// (its timeline as data, tools/packages/template/timeline.json, pasted after the sets as the build pastes it: TIMELINE)
// (F3: and the SET_ORDER the build writes from its list of sets, withOrder, as the template declares none)
// (T1: and its words, tools/packages/template/text.json, after the timeline, as the build pastes them: TEXT)
const TPL_TL = pasteText(readTimeline(path.join(ROOT, 'tools', 'packages', 'template')).data), TPL_TX = pasteWords(readWords(path.join(ROOT, 'tools', 'packages', 'template')).data);
const TPL_SETS0 = 'SETS.orb = function (K) { return {}; };\n' + TPL_TL + TPL_TX;
const TPL_OWN = storyFiles(tpl, 'tpl').map(e => e.text).join('\n'), TPL_SETS = withOrder(TPL_SETS0, TPL_OWN);
ok(!/SET_ORDER/.test(tplFile('e3_story').replace(/^\/\/.*$/gm, '')) && /^const SET_ORDER = \['orb'\];$/m.test(TPL_SETS) && withOrder(TPL_SETS0 + 'SETS.two = function (K) { return {}; };\n', TPL_OWN).includes("const SET_ORDER = ['orb', 'two'];"),
  'the template declares no SET_ORDER: the build writes it from the sets, in their order (F3)', TPL_SETS.slice(-200));
const ownOrder = 'const SET_ORDER = [\'b\', \'a\'];\n';
ok(withOrder(TPL_SETS0, TPL_OWN + ownOrder) === TPL_SETS0 && withOrder(TPL_SETS0 + ownOrder, TPL_OWN) === TPL_SETS0 + ownOrder, 'a story that declares its own SET_ORDER (in an engine file or its sets) keeps it: the build writes none');
ok(orderFaults(TPL_OWN, ['orb']).length === 0 && /SCENES names orb, which is no set of the build's list \(earth\)/.test(orderFaults(TPL_OWN, ['earth'])[0] || '')
  && orderFaults("const SCENES = [['a', 'A', 'x'], ['b', 'B', 'y']];\n", ['a']).length === 1, 'SCENES may name only the build\'s sets (orderFaults)', orderFaults(TPL_OWN, ['earth']).join(' | '));
// (the fix round: both read as the program's tokens, never a line's text)
ok(['  const SET_ORDER = [\'a\'];', 'if (x) {\n  let SET_ORDER = 1;\n}', 'const A = 1, SET_ORDER = [\'a\'];'].every(declaresOrder)
  && !['// const SET_ORDER = 1\nfor (const k of SET_ORDER) f(k);', 'const s = \'const SET_ORDER\';', 'x = SET_ORDER == 1, y;'].some(declaresOrder),
  'a SET_ORDER declared at any indent or as a further name of a list counts, one in a comment, a string or a comparison does not (declaresOrder)');
const SC2 = "let SCENES = [\n  ['a', 'A', 'words that hold [\\'x and end ];'],\n  ['c', 'C', 'y'],\n]; // two\n";
ok(orderFaults(SC2, ['a', 'b']).length === 1 && /SCENES names c,/.test(orderFaults(SC2, ['a', 'b'])[0]) && orderWarnings(SC2, ['a', 'c']).length === 0,
  'SCENES over several lines, with let, a comment after it and brackets in its words: read whole, its words no scene', orderFaults(SC2, ['a', 'b']).join(' | '));
const SC3 = "const SCENES = [['a', 'A', 'w'], ...MORE, [NAME, 'N', 'w']];\n", W3 = orderWarnings(SC3, ['a']), W4 = orderWarnings('const SCENES = SET_ORDER.map(k => [k, k, \'\']);\n', ['a']);
ok(orderFaults(SC3, ['a']).length === 0 && W3.length === 1 && /^SCENES' entries 2, 3 are not written/.test(W3[0]) && W4.length === 1 && /^SCENES is not written as a list/.test(W4[0]),
  'a SCENES entry or a whole SCENES the build cannot read: said, not refused, and not checked', W3.concat(W4).join(' | '));
const W5 = orderWarnings(TPL_OWN, ['helper', 'orb']);
ok(orderWarnings(TPL_OWN, ['orb']).length === 0 && W5.length === 1 && /^explore mode opens on the first set of src\/build\.mjs's list, helper \(X: scene SET_ORDER\[0\]\), which is not SCENES' first, orb/.test(W5[0]),
  'a first set that is not SCENES\' first: said (explore mode opens on it)', W5.join(' | '));
const TT = texts(tpl, 'tpl', TPL_SETS);
ok(dupes(tpl, TPL_SETS, TT.files, 'function makeKit(THREE) { return {}; }\n').length === 0 && compiles(TT.full) === null && needDecl(TT.own).length === 0, 'the template with the defaults and its timeline as data: nothing declared twice, the whole program compiles, nothing undeclared that a part needs', needDecl(TT.own).join(' | '));
ok(/^const TIMELINE = \{/m.test(TT.full) && /^function tlRun\(/m.test(TT.full) && /^\/\/#use cam storyRun$/m.test(TT.own) && /^ {2}tlRun\(wp, cam, typeof storyVals /m.test(TT.full) && !/^const CH = /m.test(TT.own.replace(/^\/\/#use .*$/gm, '')), 'the template times its story as data: TIMELINE pasted, tlRun taken and called (storyRun, F3), no CH of its own');
const TNT = needDecl(texts(tpl, 'tpl', withOrder('SETS.orb = function (K) { return {}; };\n' + TPL_TX, TPL_OWN)).own);
ok(TNT.length === 1 && /reads TIMELINE, but the story declares no TIMELINE \(write src\/timeline\.json/.test(TNT[0]), 'the template without its timeline.json: refused (write src/timeline.json)', TNT.join(' | '));
const TNW = needDecl(texts(tpl, 'tpl', withOrder('SETS.orb = function (K) { return {}; };\n' + TPL_TL, TPL_OWN)).own);
ok(TNW.length === 1 && /reads TEXT, but the story declares no TEXT \(write src\/text\.json/.test(TNW[0]), 'the template without its text.json: refused (write src/text.json; T1)', TNW.join(' | '));
ok(/^HOST\.register\('tpl', function \(HOST\) \{$/m.test(TT.own) && /^const KEY = 'tpl';$/m.test(TT.own), 'the default head takes the story\'s key (@@KEY@@)');
// (the template's files, the sets without the line the build writes: what a tool that pastes the sets otherwise would get)
const NO = needDecl(texts(tpl, 'tpl', TPL_SETS0).own);
ok(NO.length === 1 && /reads SET_ORDER, but the story declares no SET_ORDER/.test(NO[0]), 'the default e2_scene.js and no SET_ORDER, neither the story\'s own nor the build\'s: refused', NO.join(' | '));
// (the real stories whose own engine file reads as a default: without it, the same main.js text)
for (const f of ['e1_head', 'e2_scene', 'e5_xr', 'e6_panels', 'e7_app']) {
  const def = path.join(DEFAULTS, f + '.js');
  if (!fs.existsSync(def)) continue;
  const want = resolve(fs.readFileSync(def, 'utf8'), f).text, may = [];
  for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) {
    const src = path.join(ROOT, 'packages', k, 'src');
    if (!fs.existsSync(path.join(src, 'engine', f + '.js')) || engineFile(src, f).text !== want) continue;
    const copy = story(`copy-${f}-${k}`, Object.fromEntries(['e1_head', ...ENGINE].map(e => [e, e === f || !fs.existsSync(path.join(src, 'engine', e + '.js')) ? null : fs.readFileSync(path.join(src, 'engine', e + '.js'), 'utf8')])));
    ok(texts(copy, k, SETS).own === texts(src, k, SETS).own, `${k}: the same main.js text without its ${f}.js`);
    may.push(k);
  }
  if (may.length) console.log(`  ${f}.js equal to the default (may go): ${may.join(', ')}`);
}
// (the real stories that take the default: micro, mutation, ovary, qubits, soil and topo, whose own copies were deleted on
// 7 December 2026, the owner's word)
const takes = fs.readdirSync(path.join(ROOT, 'packages')).sort().filter(k => fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'engine', 'e3_story.js')) && engineFile(path.join(ROOT, 'packages', k, 'src'), 'e5_xr').isDefault);
ok(takes.length >= 6 && ['micro', 'mutation', 'ovary', 'qubits', 'soil', 'topo'].every(k => takes.includes(k)), 'the stories that take the default e5_xr.js', takes.join(' '));
console.log(`  take the default e5_xr.js: ${takes.join(', ')}`);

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
ok(m.length === 1 && /the part e5_xr xrCap \(tools\/engine\/defaults\/e5_xr\.js line 1, \/\/#use @xr\) and \S+defcap\/src\/engine\/e4_explore\.js line \d+/.test(m[0]) && /give the story its own engine\/e5_xr\.js beginning \/\/#extend -xrCap \(it takes tools\/engine\/defaults\/e5_xr\.js/.test(m[0]), 'a default\'s part and the story\'s own: refused, the way out named (F2: an //#extend file with the -name)', m.join(' | '));
m = D(story('ownown', { e4_explore: e4 + 'function helper() {}\nfunction helper() {}\n' }));
ok(m.length === 1 && /^helper is declared at top level 2 times: \S+ownown\/src\/engine\/e4_explore\.js line \d+ and \S+ line \d+\. Keep one: take out one of the story's own/.test(m[0]), 'two of the story\'s own: refused', m.join(' | '));
m = dupes(story('inset', {}), SETS + 'function xrCap(R0) { return R0; }\n', files(path.join(TMP, 'inset', 'src')), kit);
ok(m.length === 1 && /the sets the build gives, line 2/.test(m[0]), 'a set declaring a part\'s name: refused, the sets named', m.join(' | '));
ok(D(story('clean', {})).length === 0, 'hello\'s own files: nothing declared twice');
// (the block parts, slice P1-5: they declare names inside a function, so a story's own copy beside the part is a name
// declared twice in one scope, which the compile of the whole program finds and dupes cannot; -name keeps the story's own.
// The cases start from cellstress, which takes cam, @chapters and @init on lines of their own; hello, on the template since
// 20 December 2026, takes cam inside @story-end and @init through the default e7_app.js)
const BLOCK = path.join(ROOT, 'packages', 'cellstress', 'src'), bstory = (name, files) => story(name, files, BLOCK);
const h3 = fs.readFileSync(path.join(BLOCK, 'engine', 'e3_story.js'), 'utf8'), h7 = fs.readFileSync(path.join(BLOCK, 'engine', 'e7_app.js'), 'utf8');
const keys = t => (t.match(/addEventListener\('keydown'/g) || []).length, KEYS = keys(texts(BLOCK, 'cellstress', SETS).full);
ok(h3.includes('//#use cam\n') && h7.includes('//#use @init\n') && h3.includes('//#use @chapters\n'), 'cellstress takes cam, @init and @chapters (the cases below start from it)');
ok(compiles(texts(story('clean2', {}), 'clean2', SETS).full) === null && compiles(texts(bstory('clean3', {}), 'clean3', SETS).full) === null, 'hello\'s and cellstress\'s own files: the whole program compiles');
const camTwo = bstory('camtwo', { e3_story: h3.replace('//#use cam\n', '//#use cam\n  const cam = (t, k) => wp.push([t, k]);\n') });
m = compiles(texts(camTwo, 'camtwo', SETS).full);
ok(D(camTwo).length === 0 && m !== null && /'cam' has already been declared/.test(m) && /its line \d+: const cam = \(t, k\)/.test(m), 'a story\'s own cam beside //#use cam: not top level, but the compile refuses it, the line named', m);
const he3 = fs.readFileSync(path.join(HELLO, 'engine', 'e3_story.js'), 'utf8');
ok(he3.includes('\n//#use @story-end\n'), 'hello ends buildStory with @story-end (the case below starts from it)');
const camEnd = story('camend', { e3_story: he3.replace('\n//#use @story-end\n', '\n//#use @story-end\n  const cam = (t, k) => wp.push([t, k]);\n') });
m = compiles(texts(camEnd, 'camend', SETS).full);
ok(D(camEnd).length === 0 && m !== null && /'cam' has already been declared/.test(m), 'a story\'s own cam beside @story-end (which takes cam): the compile refuses it', m);
const ownKey = "  document.addEventListener('keydown', ev => { if (ev.key === '/') ev.preventDefault(); });\n";
const keyOwn = bstory('keyown', { e7_app: h7.replace('//#use @init\n', '//#use @init -initKeys\n' + ownKey) }), KO = texts(keyOwn, 'keyown', SETS);
ok(/^\/\/#use initStart initPlay$/m.test(KO.own) && KO.own.includes(ownKey) && keys(KO.full) === KEYS && compiles(KO.full) === null && D(keyOwn).length === 0, '@init -initKeys and the story\'s own keydown: built, its own kept, the space bar\'s not pasted', keys(KO.full) + ' against ' + KEYS);
const chOwn = bstory('chown', { e3_story: h3.replace('//#use @chapters\n', '//#use @chapters -chapterItems\n  CH.forEach(c => ST.items.push(c));\n') }), CO = texts(chOwn, 'chown', SETS);
ok(/^\/\/#use chapterSections$/m.test(CO.own) && CO.own.includes('  CH.forEach(c => ST.items.push(c));') && compiles(CO.full) === null, '@chapters -chapterItems and the story\'s own items: built, its own kept');
m = compiles(texts(bstory('hptwo', { e7_app: h7.replace('//#use @init\n', '//#use @init\n  const hp = new URLSearchParams();\n') }), 'hptwo', SETS).full);
ok(m !== null && /'hp' has already been declared/.test(m), 'a story\'s own hp beside @init (initPlay declares it): the compile refuses it', m);
// (the scanner: a declaration inside a function, a string, a template literal, a comment or a regular expression's line
// is not top level; a const list gives each name)
const tl = topLevel('const a = 1, b = [2, 3], { c, d: e } = o;\nfunction f() {\nconst inner = 1;\n}\nconst s = `\nconst t = 1;\n`;\n/* \nconst u = 1;\n*/\nconst r = /[\'"`]/;\nlet v;\nclass W {}\n').map(d => d.name);
ok(tl.join(' ') === 'a b c e f s r v W', 'top level: a const list, a function, a template literal, a block comment, a regular expression', tl.join(' '));
ok(topLevel('HOST.register(\'k\', function (HOST) {\nconst x = 1;\n', 1).map(d => d.name).join(' ') === 'x', 'top level inside HOST.register\'s function (base 1, e1_head)');
// ---- the part-reach record (7 December 2026: story.mjs programText, programCheck, PROGRAM_MOVED; src/program.json)
{
  const P1 = programText(T1), R1 = JSON.parse(P1);
  ok(P1 === programText(T1) && P1.endsWith('}\n') && !P1.includes('\r') && !P1.includes(TMP) && !P1.includes(ROOT) && !/\d\d:\d\d|\d{4}-\d\d-\d\d/.test(P1), 'the record: the same text twice, LF only, no path, no time');
  ok(Object.keys(R1).join(' ') === 'about own defaults extends takes parts' && /^[0-9a-f]{16}$/.test(R1.own) && R1.extends.join(' ') === 'e2_scene e7_app', 'the record\'s fields: about, own, defaults, extends (only where an engine file extends a default: hello\'s e2_scene and e7_app), takes, parts (no whole-program fingerprint)', Object.keys(R1).join(' '));
  ok(R1.defaults.includes('e5_xr') && R1.parts.e5_xr.includes('xrPlace') && Object.keys(R1.parts).join(' ') === ['e1_head', ...ENGINE].join(' ') && P1.split('\n').filter(l => /^    "e\d_\w+": \[/.test(l)).length === 1 + ENGINE.length, 'the record names the default e5_xr.js taken and the parts, one line an area');
  const fpOf = T => JSON.parse(programText(T));
  const cm = fpOf({ ...T1, full: T1.full.replace(';\n', ';   // a comment\n\n') }), cd = fpOf({ ...T1, full: T1.full + 'const zzPart = 1;\n' }), ow = fpOf({ ...T1, own: T1.own + 'const zzOwn = 1;\n' });
  const om = fpOf({ ...T1, own: T1.own.replace(';\n', ';   // a comment\n\n') });
  ok(cm.own === R1.own && om.own === R1.own, 'a comment and spaces in the program or the own text: the same fingerprint');
  ok(JSON.stringify(cd) === JSON.stringify(R1), 'a part\'s code changed (the whole program, not the story\'s own text): the record the same, byte for byte');
  ok(ow.own !== R1.own, 'the story\'s own text changed: own changes');
  const rs = story('record', {}), c0 = programCheck(rs, T1);
  ok(c0.stale && c0.rec === null && c0.now === R1.own && c0.file === path.join(rs, 'program.json'), 'no record yet: stale, none recorded');
  fs.writeFileSync(c0.file, c0.text);
  ok(!programCheck(rs, T1).stale, 'the record written: current');
  ok(!programCheck(rs, { ...T1, full: T1.full + 'const zzPart = 1;\n' }).stale, 'a part\'s code changed: the record still current');
  const c1 = programCheck(rs, { ...T1, own: T1.own + 'const zzOwn = 1;\n' });
  ok(c1.stale && c1.rec === R1.own && c1.now !== c1.rec, 'the own text changed: stale, the old fingerprint and the new');
  // (a made-up package built by hello's own build, as tools/engine/test-panes.mjs builds its: the lines --check prints,
  // which tools/engine/all.mjs reads with PROGRAM_MOVED)
  const pkg = path.join(TMP, 'packages', 'rtest'), src = path.join(pkg, 'src'), e3f = path.join(src, 'engine', 'e3_story.js'), rec = path.join(src, 'program.json');
  fs.mkdirSync(pkg, { recursive: true });
  fs.cpSync(HELLO, src, { recursive: true, filter: f => !/[\\/](program\.json|shots)$/.test(f) });
  const sj = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'hello', 'story.json'), 'utf8'));
  sj.key = 'rtest'; delete sj.engine;
  fs.writeFileSync(path.join(pkg, 'story.json'), JSON.stringify(sj, null, 2) + '\n');
  const run = (...a) => { const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), ...a, '--root', ROOT], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
  const moved = out => [...out.matchAll(PROGRAM_MOVED)].map(m => m[1] + (m[2] ? ' missing' : ' changed')).join(' ');
  let r = run('--check');
  ok(r.code === 1 && moved(r.out) === 'rtest missing', 'no record: --check fails, and all.mjs reads it as missing', r.out);
  r = run();
  const fp0 = fs.existsSync(rec) && JSON.parse(fs.readFileSync(rec, 'utf8')).own;
  ok(r.code === 0 && new RegExp(`wrote packages/rtest/src/program\\.json \\(the own text ${fp0}, the first record\\)`).test(r.out), 'the first build writes the record', r.out);
  r = run('--check');
  ok(r.code === 0 && r.out.includes(`packages/rtest: the story's own text and parts are the ones src/program.json records (${fp0})`) && moved(r.out) === '', '--check then passes', r.out);
  const e3 = fs.readFileSync(e3f, 'utf8');
  fs.writeFileSync(e3f, e3 + '// a comment only\n');
  r = run('--check');
  ok(r.out.includes(`packages/rtest: the story's own text and parts are the ones src/program.json records (${fp0})`) && moved(r.out) === '', 'a comment added to an engine file: the record still holds (main.js alone is out of date)', r.out);
  fs.writeFileSync(e3f, e3 + 'const zzRecordTest = 1;\n');
  r = run('--check');
  ok(r.code === 1 && moved(r.out) === 'rtest changed' && r.out.includes(`(the story's own text changed: ${fp0} -> `), 'a line of code added: --check fails, and all.mjs reads it as changed', r.out);
  r = run();
  ok(r.code === 0 && r.out.includes(`(the story's own text changed: ${fp0} -> `) && JSON.parse(fs.readFileSync(rec, 'utf8')).own !== fp0 && run('--check').code === 0, 'the write records the new own text, --check then passes', r.out);
}
// (every real story: nothing declared twice, its build's own check with its real sets and the kit; --full - writes the
// whole program to the standard output, read and dropped here, and nothing to a file)
const warned = [];
for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) {
  const b = path.join(ROOT, 'packages', k, 'src', 'build.mjs');
  if (!fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'engine')) || !fs.existsSync(b)) continue;
  const r = spawnSync(process.execPath, [b, '--full', '-'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
  ok(r.status === 0, `${k}: its build finds no name declared twice (its engine files, sets and the kit)`, r.status === null ? String(r.error) : (r.stdout.length < 4000 ? r.stdout : '') + r.stderr);
  if (r.status === 0 && /^warning: /m.test(r.stderr)) warned.push([k, !/^warning: packages\//m.test(r.stdout)]);
}
ok(warned.length > 0 && warned.every(w => w[1]), `a build's warnings stay out of the program it writes to the standard output (${warned.length} stories with one)`, warned.filter(w => !w[1]).map(w => w[0]).join(' '));
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (made-up stories in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
