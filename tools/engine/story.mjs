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
// A story that describes its state once (XDEF, step 13) gets its shape checked: the fields and kinds XDEF names, the
// controls of SCENES' sets and COLLAB_V, recorded in src/shape.json (src/ is out of the package's fingerprint, so a
// record changes no device); the write refreshes the record, but a changed shape under the recorded COLLAB_V fails every
// build until COLLAB_V is raised (or added), and --check fails on a missing or stale record. A part that needs XDEF,
// PANES or SET_ORDER (NEEDS_DECL) fails the build when the story does not declare it.
// Every story's build also records what its program takes (the part-reach record, 7 December 2026): src/program.json,
// a fingerprint of the story's own text without comments and spaces and the parts its engine files name (programText,
// below); the write refreshes it, --check fails on a missing or stale one. Since 17 December 2026 (plan row EC) it holds
// no fingerprint of the whole program, so a change to a part's text alone rewrites no story's file: tools/engine/all.mjs
// (tools/engine/reach.mjs) names the stories whose record takes a changed part, with the proofs to run.
// usage, from a build:  build({ src: here, sets });   (src: the build's own folder, packages/<key>/src/, or its
//                       import.meta.url; sets: the list of its set files, 'name' its own and '<key>/<set>' another story's
//                       (uses, below), or their text as the build made it; engine: the engine files after the head, the
//                       six of every story unless given; args: the build's arguments; slim, slices: build(), below)
// The build's arguments: none -> writes packages/<key>/main.js; --check -> exits 1 if it is out of date (or the proof
// fails); --full <file> -> writes the whole program to <file> (- : the standard output), in either form; --sets [file] ->
// writes the set program (setProgram below) for the set harness, tools/engine/harness.html, to <file> or
// packages/<key>/src/shots/set-program.js (git-ignored), and not main.js; --sets --list -> prints the story's sets and
// writes nothing; --uses -> prints what the build takes from other stories (JSON, one line) and writes nothing.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { expand, parts } from './parts.mjs';
import { assemble, kitText } from './late.mjs';
import { packed, AWAY, awayFor } from './pack.mjs';
import { engineFile, twice, resolve, topLevel, DEFAULTABLE, DEFAULTS } from './groups.mjs';
import { read as readTimeline, pasteText, storyFaults } from './timeline.mjs';
import { read as readWords, pasteText as pasteWords, storyFaults as wordFaults } from './text.mjs';
import { norm } from './hooks.mjs';
import { ZOOMK } from './zoomk.mjs';
import { args as parseFlags } from '../lib/args.mjs';
import { netGen } from '../nets/netgen.mjs';
import { slim as slimText } from './slim.mjs';
import { slices as cutSets } from './slices.mjs';
import { namesOf } from './names.mjs';
// the files the build imports from beside tools/engine/ (those above, names.mjs's reader, and what they import): a test that copies
// tools/engine/ alone into a made-up app copies these too (tools/engine/test-uses.mjs, test-bake.mjs)
export const BESIDE = ['tools/lib/args.mjs', 'tools/nets/netgen.mjs', 'tools/nets/netk.mjs', 'tools/packages/lint.mjs'];
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..', '..');
export const ENGINE = ['e2_scene', 'e3_story', 'e4_explore', 'e5_xr', 'e6_panels', 'e7_app'];
// the oldest shell that can put a story together (v276: engine.js, HOST.loadLate); a story's needs must be at least this
export const FIRST_SHELL = 276;
// a shared name a story's own text may call only on a shell that has it: the name and the release whose engine.js first
// had it (textW, the text memo: v289); a story whose own text calls one needs at least that release, or an older shell
// opens it and its first paint throws (the T2 review, 6 December 2026). (three.js stage 1, step 3, plan row TJ) r187's
// names that r128 has only through three-compat.js's r128 half, which a shell loads from release 364: update ranges as
// addUpdateRange and clearUpdateRanges, copyTextureToTexture in r187's order (the name alone is read: robots' own text
// calls it in r128's order and states 364 until step 4 writes it in r187's)
export const NEEDS_FLOOR = { textW: 289, addUpdateRange: 364, clearUpdateRanges: 364, copyTextureToTexture: 364 };
// a name a story states (hooks.mjs, STATED: a declaration at column 0) that the parts read only from this release: an older
// shell would open the story and never call it (25 December 2026: the openings in frame and init, tools/engine/SPEC.md; a
// story whose lens is its frameDraw would be drawn without it, and say nothing)
export const STATED_FLOOR = { frameView: 407, frameSets: 407, frameDraw: 407, loadMore: 407, PAGECARD: 407,
  loadAlso: 407, TWIN_JOBS: 407, DATA_FILES: 407, labelEnd: 407 };
const statesIt = (own, n) => new RegExp(`^(?:function|const|let|var)\\s+${n}\\b`, 'm').test(own);
// the parts of the state and the panes described once (slice P1-7): the name a story must declare for each (XDEF, PANES),
// which the build checks (needDecl), and each needs step 13's release (PART_FLOOR); and the set order, SET_ORDER, which
// the default engine/e2_scene.js leaves to the story's own text (7 December 2026: buildDefaults and keepCamera read it)
// (slice P1-8, step 15) and the search parts: what each reads of the story (matches, searchItem, searchPick: a function
// or a const; KROWS and xrPickSuggestion: a part on a //#use line or the story's own), a name or a list of them
export const NEEDS_DECL = { XKEYS: 'XDEF', xFirst: 'XDEF', xApply: 'XDEF', collabState: 'XDEF', collabApply: 'XDEF', sigMainX: 'XDEF',
  paneRows: 'PANES', renderPane: 'PANES', renderPanes: 'PANES', drawPane: 'PANES', drawTabPane: 'PANES',
  buildDefaults: 'SET_ORDER', keepCamera: 'SET_ORDER',
  attachSuggest: ['matches', 'searchItem'], drawKeyboard: ['matches', 'searchItem', 'KROWS', 'xrPickSuggestion'], xrPickSuggestion: ['searchItem', 'searchPick'],
  // (slice P1-9, step 16: the timeline as data)
  tlChapters: 'TIMELINE', tlBuild: 'TIMELINE', tlRun: 'TIMELINE', tlApply: 'TIMELINE', tlNarration: 'TIMELINE',
  // (step 19: the globe parts read the story's options, const GLOBE = globeOptions({ ... }))
  ...Object.fromEntries(['globePose', 'applyCamera~2', 'globeToView', 'globeFromView', 'globeSetCam', 'orbit~2', 'orbitStep~2', 'orbitZoom', 'orbitDrag',
    'collabSetView~3', 'flyTo~2', 'globeXR'].map(n => [n, 'GLOBE'])),
  // (7 December 2026: audioInit with the recording's guard reads the story's hasNarration)
  'audioInit~2': 'hasNarration',
  // (the airports pilot's fix round, 7 December 2026: NETK is built on NETG, which it reads as it is made: PART_BEFORE)
  NETK: 'NETG',
  // (V1, 8 December 2026: the network viewer reads its view state's part and the pack's drawing when a viewer is made)
  NETV: ['NETVS', 'NETD'],
  // (F3, 8 December 2026: the standard explore mode; X reads TABS, SET_ORDER and xFirst as the program starts, the rest
  // when called)
  X: ['TABS', 'SET_ORDER', 'xFirst'], buildExplore: ['TABS', 'PANES'], sceneRows: ['SCENES', 'SCENE_SHORT'],
  // (F4, 8 December 2026: each control described once; NUM, TOGGLE and xParams read XDEF as the program starts, through
  // xCtl and xOf, which are function declarations: no order between them)
  xOf: 'XDEF', xCtl: 'XDEF', NUM: ['XDEF', 'xCtl', 'xOf'], TOGGLE: ['XDEF', 'xCtl'], xParams: ['XDEF', 'xCtl'], xSet: ['XDEF', 'xOf'],
  setNum: ['NUM', 'xSet', 'syncNums'], syncNums: ['NUM', 'numOf', 'sOf'], xToggle: ['xSet', 'renderAll'], ctlRow: ['NUM', 'TOGGLE', 'xToggle', 'paneWords'],
  'paneRows~2': ['PANES', 'ctlRow'], 'exploreTargets~2': 'xParams',
  // (V3, 9 December 2026: network stories; a network made from a seed, a network set on the viewer and the Network tab,
  // each reading the parts below when called)
  netGen: 'NETK', netSet: ['NETV', 'netView0', 'netEyeP11'], netPrep: ['NETV', 'netGen', 'netView0', 'netPrepRead'],
  netRows: ['NETVS', 'NUM', 'TOGGLE', 'xOf', 'netPress'], netPress: ['NETVS', 'xSet', 'xOf', 'renderAll'], netSelSetX: ['xSet', 'renderAll'],
  // (T1, 9 December 2026: the story's words; LANGS reads TEXT, LANG langStart as the program starts, CH (tlChapters~2) the
  // language on show: PART_BEFORE; the story panel the story's storyHTML() when written, at the build and on a switch;
  // setLang, on a switch, what it writes again unguarded: the timeline and its lines, the chapter list and its tick, an
  // arrangement (ARR, arrApply, arrTimed), the tabs and scenes, the sets, the panes, the story's DOM, the tip's sprite. The
  // group @story-std takes them all; a story that takes @lang alone is told here, not by a throw on its first switch)
  LANGS: 'TEXT', T: 'TEXT', LANG: ['LANGS', 'langStart'], chName: ['TEXT', 'T', 'TIMELINE'], 'tlChapters~2': ['TIMELINE', 'chName', 'LANG'], 'label~2': 'T',
  storyHTML: ['TEXT', 'T', 'TIMELINE'], storyPanel: ['storyHTML', 'langSwitch', 'setLang'], panelWrite: 'storyPanel', langRows: 'setLang',
  setLang: ['LANGS', 'chName', 'storyPanel', 'tlLines', 'tlBuild', 'trackHTML', 'lastTick', 'ARR', 'TABS', 'SCENES', 'SET_ORDER', 'renderAll', 'updateStoryDOM', 'dropSprite'],
  narrationName: 'LANGS', 'narrationFile~2': ['narrationName', 'LANG'], 'hasNarration~2': ['narrationName', 'LANG'], audioLang: 'ARR',
  // (S1, 9 December 2026: the cell; the skins and the set read CELLK and BALLD when called, the Cell tab the cell set and the
  // controls' parts)
  CELLD: 'CELLK', cellSet: ['CELLK', 'CELLD', 'BALLD'], cellOk: 'CELLK', cellPress: ['cellOf', 'xSet', 'renderAll'],
  cellRows: ['CELLK', 'cellOf', 'cellPress', 'xOf', 'TOGGLE'], 'pickWith~3': 'cellOf', 'pickText~3': 'CELLK', 'choosePick~3': ['xOf', 'xSet', 'renderAll'],
  // (S2, 9 December 2026: proteins; the set reads the proteins' data half and the drawing parts when called, the Protein tab
  // the protein set and the controls' parts)
  protPrep: ['PROTK', 'MOLS', 'molLoad', 'molCoarse'], protSet: ['PROTK', 'protPrep', 'MOLS', 'molParse', 'molMaterial', 'molCoarse', 'BALLD', 'MOLC'],
  protKindP: 'protOf', protPress: ['protOf', 'xSet', 'renderAll'], protRows: ['protOf', 'protPress', 'xOf', 'NUM', 'TOGGLE'],
  protSig: 'protOf', 'pickWith~4': 'protOf', 'choosePick~4': ['xOf', 'xSet', 'renderAll'],
  // (S3, 9 December 2026: the body; the making reads the data half and the points' generator when called, the set those and
  // the making, the Body tab the body set and the controls' parts)
  bodyPrep: ['BODYK', 'ORGANK', 'bodyCloud'], bodySet: ['BODYK', 'ORGANK', 'bodyPrep'], bodyOk: 'BODYK', bodyPress: ['bodyOf', 'xSet', 'renderAll'],
  bodyRows: ['bodyOf', 'bodyPress', 'xOf', 'TOGGLE'], bodySig: 'bodyOf', 'pickWith~5': 'bodyOf', 'choosePick~5': ['xOf', 'xSet', 'renderAll'],
  // (S4, 9 December 2026: the zoom; the drawing and the set read the zoom's data half when called, the making a level's kit,
  // the Zoom tab the zoom set and the controls' parts)
  zoomDraw: 'ZOOMK', zoomMake: 'zoomKit', zoomPrep: 'zoomMake', zoomSet: ['ZOOMK', 'zoomDraw', 'zoomMake'], zoomSelP: 'zoomOf',
  zoomPress: ['zoomOf', 'xOf', 'xSet', 'renderAll'], zoomRows: ['zoomOf', 'zoomPress', 'xOf', 'NUM'], zoomTick: ['zoomOf', 'renderAll'], zoomPanelSig: 'zoomTick',
  zoomSig: 'zoomOf', 'pickWith~6': 'zoomOf',
  'choosePick~6': ['xOf', 'xSet', 'renderAll'],
  // (25 December 2026: the film's page card; the engine's frame, init and applyTheme read what it makes by the name PAGECARD)
  pageCard: ['PAGECARD', 'LANG', 'pageIdle'],
  // (25 December 2026: the film layer, tools/engine/SPEC.md; LENS reads KEY as the program starts, so its line stands after the story's const KEY; the
  // rest when called. FX and lookStage: the story's light and how it is set up)
  LENS: ['KEY', 'CARD', 'FX'], fxMakers: 'FXK', FXMELT: 'FXK', fxLight: ['FXK', 'fxMakers'], wayPath: ['SETS', 'T'], wayRuler: ['T', 'num'], MODELS: ['KEY', 'pkgUrl'], loadTurns: ['TURN', 'loadSend'], loadSend: ['CARD', 'TURN', 'loadTurns'],
  loadFilm: ['TURN', 'MODELS', 'LENS', 'loadTurns', 'loadSend', 'FX', 'lookStage', 'SETS_END'],
  // (26 December 2026: what the film stories wrote alike)
  LOOK: ['LENS', 'MODELS', 'FX', 'narrowK'], 'FIT~2': ['SETS', 'SET_ORDER'], 'DEF_MORE~2': 'SETS', wayHand: ['TRIP', 'RULER', 'STOPS', 'T', 'storyState'], 'xrZoom~2': 'HAND',
  frameSets: ['TRIP', 'HAND', 'benchHide', 'KEY'], frameDraw: ['LENS', 'lookFrame'], labelEnd: 'TRIP', benchHide: 'SET_ORDER' };
// a part another part reads as soon as the program runs (not only when called), so it must be pasted before it: the part,
// and the one to take before it on the //#use lines (needDecl)
export const PART_BEFORE = { NETK: 'NETG', X: 'xFirst', LANG: 'LANGS', CH: 'LANG', FXMELT: 'FXK' };
// what a part declares beside its own name that another part asks the story for
export const PART_GIVES = { LOOK: ['lookStage', 'lookFrame'] };
// (the fix round of step 15) what a PANES search row reads besides, by the part that draws it: renderPane the page's box,
// its suggestions and the story's pick; drawPane the headset's field and keyboard (drawKeyboard then reads what NEEDS_DECL
// says). Asked only of a story whose PANES holds a search row (paneSearch), which also needs SEARCH_ROW_FLOOR: an older
// shell's renderPane and drawPane do not know the row
export const SEARCH_ROW_DECL = { renderPane: ['searchBox', 'attachSuggest', 'searchItem', 'searchPick'], drawPane: ['searchField', 'drawKeyboard'] };
export const SEARCH_ROW_FLOOR = 311;
// (7 December 2026, airports on the template) the row kinds list, seg, big, plot and ends: what each reads besides, by the
// part that draws it (big: none), asked only of a story whose PANES holds such a row (paneHas); each needs ROW_FLOOR, the
// release whose renderPane and drawPane know it
export const ROW_DECL = { list: { renderPane: ['listHtml', 'itemAttrs'], drawPane: ['drawList'] }, seg: { renderPane: ['segHtml', 'itemAttrs'], drawPane: ['drawSeg'] },
  plot: { renderPane: ['plotHtml'], drawPane: ['drawPlot'] }, ends: { renderPane: ['endsHtml', 'attachSuggest', 'searchItem'], drawPane: ['drawEnds'] }, big: {} };
export const ROW_FLOOR = 320;
// (the small helpers smin, smax and perp are the shared parts of e1_head: a set takes them by `//#use smin smax perp` in the
// story's engine/e1_head.js. The copies the stories held on 7 December 2026 stay, as many as each held, since moving them
// changes each program and breaks dive's and zoom's own bundles (SPEC.md, "Found repeated"); a new copy fails the build
// (the owner, 7 December 2026: "ok for the smin smax etc things as long as we use them from now on"). A different
// function that happens to be called perp takes another name. dive2, 21 December 2026, is a copy of dive's sources, the
// Cloud Forest test scene, plan row CF: dive's copies, no more: its body.js's smin, which the harness's bundle needs, and
// micro's organs.js pasted unchanged.)
export const HELPER_COPIES = { cellstress: { perp: 1 }, dive: { smin: 2, smax: 1 }, dive2: { smin: 2, smax: 1 }, endo: { smin: 1, smax: 1, perp: 1 }, exposome: { perp: 2 },
  lbi: { smin: 1, perp: 2 }, micro: { smin: 2, smax: 1 }, nmd: { smin: 1, smax: 1 }, ovary: { smin: 2, smax: 1 }, pass: { perp: 1 },
  pet: { smin: 5, smax: 3 }, ppicell: { perp: 1 }, spatial: { perp: 1 }, topo: { smin: 2, smax: 1 }, zoom: { smin: 2, smax: 1, perp: 3 } };
export function helperCopies(key, own) {
  const n = {}, out = [];
  for (const m of own.matchAll(/(?:\bfunction\s+|\b(?:const|let|var)\s+)(smin|smax|perp)\s*[(=]/g)) n[m[1]] = (n[m[1]] || 0) + 1;
  for (const [h, c] of Object.entries(n)) { const may = (HELPER_COPIES[key] || {})[h] || 0; if (c > may) out.push(`the story's own text declares ${h} ${c} time${c > 1 ? 's' : ''}${may ? `, ${may} before 7 December 2026` : ''}: take the shared part instead (//#use smin smax perp in its engine/e1_head.js, before //@@SETS@@; tools/engine/SPEC.md), or give a different function another name`); }
  return out;
}
// how a story declares each (needDecl's message)
const FILM_HOW = 'tools/engine/SPEC.md, "The film layer"';
const DECL_HOW = {
  // (the film layer)
  ...Object.fromEntries(['CARD', 'TURN', 'MODELS', 'LENS'].map(n => [n, `take the part: //#use CARD TURN MODELS LENS in engine/e1_head.js, after const KEY and before //@@SETS@@; ${FILM_HOW}`])),
  ...Object.fromEntries(['FXK', 'fxMakers'].map(n => [n, `take the part: //#use FXK fxMakers fxLight in engine/e1_head.js, in this order; ${FILM_HOW}`])),
  ...Object.fromEntries(['loadTurns', 'loadSend'].map(n => [n, `take the part: //#use loadTurns loadSend loadFilm in engine/e7_app.js; ${FILM_HOW}`])),
  KEY: `const KEY = '@@KEY@@' in engine/e1_head.js, as tools/engine/defaults/e1_head.js has it; ${FILM_HOW}`,
  pkgUrl: `const pkgUrl in engine/e1_head.js, as tools/engine/defaults/e1_head.js has it; ${FILM_HOW}`,
  FX: `const FX = fxLight(); in sets/look.js, the story's light and materials (or one of its own with prep(ms), mix(sets) and u.uEnv, uGrain, uFin, uJoin); ${FILM_HOW}`,
  lookStage: `function lookStage() in engine/e2_scene.js: the light set up once the sets are there; ${FILM_HOW}`,
  TRIP: `const TRIP = wayPath(WAY({ ... }), { ... }); in a helpers file before the sets, the way of the view through the one world; a film story without one drops frameSets, labelEnd and benchHide (//#extend film -frameSets -labelEnd -benchHide in engine/e7_app.js); ${FILM_HOW}`,
  RULER: `const RULER = wayRuler(TRIP, { ... }); in a helpers file before the sets; ${FILM_HOW}`,
  STOPS: `the way's file, sets/way.js, which node tools/story/score.mjs writes from src/script.mjs (its stop lines), first in build.mjs's SETS; ${FILM_HOW}`,
  HAND: `const HAND = wayHand({ ... }); in engine/e4_explore.js: explore mode along the way of the view; ${FILM_HOW}`,
  lookFrame: `take the part: //#use LOOK in engine/e2_scene.js (tools/engine/defaults/film/e2_scene.js has it); ${FILM_HOW}`,
  benchHide: `take the part: //#use benchHide in engine/e7_app.js (tools/engine/defaults/film/e7_app.js has it); ${FILM_HOW}`,
  SETS_END: `const SETS_END = true; in engine/e1_head.js, straight after //@@SETS@@: a twin's program is the story's text up to it; ${FILM_HOW}`,
  XDEF: 'const XDEF = { <field>: { first, kind, ... } } in engine/e4_explore.js; tools/engine/SPEC.md, "Panes and state described once"',
  // (T1: the story's words)
  TEXT: 'write src/text.json, the story\'s words by key and language ({ "langs": ["en"], "strings": { "<key>": { "en": "<words>" } } }), which the build pastes as const TEXT; tools/engine/SPEC.md, "Translations as data (T1)"',
  storyHTML: 'function storyHTML() { return { <chapter key>: its panel text, ... }; } in engine/e3_story.js, the words by T(\'<key>\'), in place of buildStory\'s const html; or the panel straight from the script\'s lines, //#use storyHTML; tools/engine/SPEC.md, "Translations as data (T1)"',
  ...Object.fromEntries(['LANGS', 'langStart', 'LANG', 'chName', 'langSwitch', 'storyPanel', 'setLang', 'narrationName'].map(n => [n,
    `take the part: //#use ${n} in engine/e3_story.js (the group @lang holds it, before CH; narrationName in engine/e7_app.js); tools/engine/SPEC.md, "Translations as data (T1)"`])),
  ARR: 'take the part: //#use ARR in engine/e7_app.js, as tools/engine/defaults/e7_app.js has it (audioLang changes the recording as a copy\'s comes in)',
  // (T1's fix round: what setLang writes again, which @story-std takes; dropSprite the headset's, in e5_xr's default)
  ...Object.fromEntries(['tlLines', 'tlBuild', 'trackHTML', 'lastTick', 'updateStoryDOM', 'dropSprite'].map(n => [n,
    `take the part: //#use ${n} in engine/${n === 'dropSprite' ? 'e5_xr.js (the group @xr holds it)' : 'e3_story.js (the group @story-std holds it)'}: setLang writes it again when the language changes; tools/engine/SPEC.md, "Translations as data (T1)"`])),
  PANES: 'const PANES = { <tab>: [rows] } in engine/e4_explore.js; tools/engine/SPEC.md, "Panes and state described once"',
  matches: 'function matches(q, limit), the indices of the items q finds, best first, in engine/e4_explore.js; tools/engine/SPEC.md, "Search"',
  searchItem: 'const searchItem = (i, side) => [its name, a line, a note, the note\'s colour in the headset], in engine/e4_explore.js; tools/engine/SPEC.md, "Search"',
  searchPick: 'function searchPick(i, text), what a pick does (i null: the query as typed), in engine/e4_explore.js; tools/engine/SPEC.md, "Search"',
  searchBox: 'take the part: //#use searchBox in engine/e4_explore.js; tools/engine/SPEC.md, "Search"',
  attachSuggest: 'take the part: //#use attachSuggest in engine/e4_explore.js; tools/engine/SPEC.md, "Search"',
  searchField: 'take the part: //#use searchField in engine/e6_panels.js; tools/engine/SPEC.md, "Search"',
  KROWS: 'take the part: //#use KROWS in engine/e6_panels.js; tools/engine/SPEC.md, "Search"',
  drawKeyboard: 'take the part: //#use drawKeyboard in engine/e6_panels.js; tools/engine/SPEC.md, "Search"',
  xrPickSuggestion: 'take the part: //#use xrPickSuggestion in engine/e5_xr.js, or write a function xrPickSuggestion(i) of the story\'s own; tools/engine/SPEC.md, "Search"',
  TIMELINE: 'write src/timeline.json, which the build pastes as const TIMELINE; tools/engine/SPEC.md, "The timeline as data"',
  hasNarration: 'take the part: //#use hasNarration audioInit~2 in engine/e7_app.js, as tools/engine/defaults/e7_app.js has it, or write a const hasNarration = () => ... of the story\'s own (whether the package has its recording)',
  GLOBE: 'const GLOBE = globeOptions({ ... }) in engine/e2_scene.js before //#use @globe; tools/engine/SPEC.md, "The globe parts"',
  NETG: 'take the part: //#use NETG NETK in engine/e1_head.js, NETG first (NETK is built on it); tools/nets/SPEC.md, "NETG"',
  NETVS: 'take the group: //#use @netview-data in engine/e1_head.js; tools/engine/SPEC.md, "The network viewer"',
  NETD: 'take the group: //#use @netview in engine/e2_scene.js; tools/engine/SPEC.md, "The network viewer"',
  // (V3: network stories, tools/engine/SPEC.md, "Network stories (V3)")
  NETK: 'take the group: //#use @netview-data in engine/e1_head.js; tools/nets/SPEC.md',
  NETV: 'take the group: //#use @netview in engine/e2_scene.js; tools/engine/SPEC.md, "The network viewer"',
  netGen: 'take the part: //#use netGen in engine/e1_head.js, after @netview-data; tools/nets/SPEC.md, "netGen"',
  ...Object.fromEntries(['netView0', 'netEyeP11', 'netPrepRead'].map(n => [n, 'take the group: //#use @netset in engine/e2_scene.js, after @netview; tools/engine/SPEC.md, "Network stories (V3)"'])),
  netPress: 'take the group: //#use @netview-pane in engine/e4_explore.js, before XDEF; tools/engine/SPEC.md, "Network stories (V3)"',
  // (S1: the cell, tools/engine/SPEC.md, "The cell (S1)")
  CELLK: 'take the group: //#use @cell-data in engine/e1_head.js; tools/engine/SPEC.md, "The cell (S1)"',
  ...Object.fromEntries(['CELLD', 'BALLD'].map(n => [n, 'take the group: //#use @cell in engine/e2_scene.js, after @cell-data in engine/e1_head.js (or BALLD on a line of its own); tools/engine/SPEC.md, "The cell (S1)"'])),
  ...Object.fromEntries(['cellOf', 'cellPress'].map(n => [n, 'take the group: //#use @cell-pane in engine/e4_explore.js, before XDEF; tools/engine/SPEC.md, "The cell (S1)"'])),
  // (S2: proteins, tools/engine/SPEC.md, "Proteins (S2)")
  PROTK: 'take the group: //#use @prot-data in engine/e1_head.js; tools/engine/SPEC.md, "Proteins (S2)"',
  ...Object.fromEntries(['protPrep', 'MOLS', 'molLoad', 'molCoarse', 'molMaterial', 'MOLC'].map(n => [n, 'take the group: //#use @prot in engine/e2_scene.js, after @prot-data in engine/e1_head.js; tools/engine/SPEC.md, "Proteins (S2)"'])),
  ...Object.fromEntries(['protOf', 'protPress'].map(n => [n, 'take the group: //#use @prot-pane in engine/e4_explore.js, before XDEF; tools/engine/SPEC.md, "Proteins (S2)"'])),
  // (S3: the body, tools/engine/SPEC.md, "The body (S3)")
  ...Object.fromEntries(['BODYK', 'ORGANK'].map(n => [n, 'take the group: //#use @body-data in engine/e1_head.js; tools/engine/SPEC.md, "The body (S3)"'])),
  ...Object.fromEntries(['bodyCloud', 'bodyPrep'].map(n => [n, 'take the group: //#use @body in engine/e2_scene.js, after @body-data in engine/e1_head.js; tools/engine/SPEC.md, "The body (S3)"'])),
  ...Object.fromEntries(['bodyOf', 'bodyPress'].map(n => [n, 'take the group: //#use @body-pane in engine/e4_explore.js, before XDEF; tools/engine/SPEC.md, "The body (S3)"'])),
  // (S4: the zoom, tools/engine/SPEC.md, "The zoom across scales (S4)")
  ZOOMK: 'take the group: //#use @zoom-data in engine/e1_head.js; tools/engine/SPEC.md, "The zoom across scales (S4)"',
  ...Object.fromEntries(['zoomKit', 'zoomDraw', 'zoomMake'].map(n => [n, 'take the group: //#use @zoom in engine/e2_scene.js, after @zoom-data in engine/e1_head.js; tools/engine/SPEC.md, "The zoom across scales (S4)"'])),
  ...Object.fromEntries(['zoomOf', 'zoomPress', 'zoomTick'].map(n => [n, 'take the group: //#use @zoom-pane in engine/e4_explore.js, before XDEF; tools/engine/SPEC.md, "The zoom across scales (S4)"'])),
  // (S5: data and sources, tools/engine/SPEC.md, "Data and sources (S5)")
  DATAK: 'take the group: //#use @data-data in engine/e1_head.js; tools/engine/SPEC.md, "Data and sources (S5)"',
  dataSpots: 'take the group: //#use @data in engine/e2_scene.js, after @data-data in engine/e1_head.js; tools/engine/SPEC.md, "Data and sources (S5)"',
  ...Object.fromEntries(['dataLook', 'dataOf', 'dataPress', 'dataSrcPress'].map(n => [n, 'take the group: //#use @data-pane in engine/e4_explore.js, before XDEF; tools/engine/SPEC.md, "Data and sources (S5)"'])),
  // (F3: the standard explore mode, @explore-std, after the story's own)
  // (the film's page card)
  PAGECARD: 'const PAGECARD = pageCard({ back: 0x030309 }) in engine/e2_scene.js, after //#use pageCard; tools/engine/SPEC.md, "The film\'s page card"',
  pageIdle: 'take the part: //#use pageIdle in engine/e7_app.js, as tools/engine/defaults/e7_app.js has it',
  TABS: 'const TABS = [[\'<tab>\', \'<name>\'], ...] in engine/e4_explore.js, before //#use @explore-std; tools/engine/SPEC.md, "The standard story and explore mode"',
  SCENES: 'const SCENES = [[\'<set>\', \'<name>\', \'<words>\'], ...] in engine/e4_explore.js, before //#use @explore-std; tools/engine/SPEC.md, "The standard story and explore mode"',
  xFirst: 'take the part: //#use xFirst before X in engine/e4_explore.js (the group @explore-std takes both, in order); tools/engine/SPEC.md, "The standard story and explore mode"',
  SCENE_SHORT: 'take the part: //#use SCENE_SHORT in engine/e4_explore.js, or write a const SCENE_SHORT = { <scene>: \'<short name>\' } of the story\'s own',
  // (F4: each control described once; the parts @explore-std holds)
  ...Object.fromEntries(['xOf', 'xCtl', 'NUM', 'TOGGLE', 'xParams', 'xSet', 'syncNums', 'xToggle', 'ctlRow', 'numOf', 'sOf', 'renderAll', 'paneWords'].map(n => [n,
    `take the part: //#use ${n} in engine/e4_explore.js (@explore-std holds it; the parts of a control described in XDEF: //#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams); tools/engine/SPEC.md, "Each control described once"`])),
};
// (slice P1-9, step 16) the timeline as data's parts: each but the first two reads TIMELINE, the data the build pastes from
// src/timeline.json (tools/engine/timeline.mjs)
const TL_PARTS = ['TL_KINDS', 'tlNorm', 'tlChapters', 'TLX', 'tlLines', 'tlCheck', 'tlBuild', 'tlRun', 'tlAt', 'tlApply'];
// (step 19, 7 December 2026) the globe parts (tools/engine/SPEC.md, "The globe parts"): the groups @globe-look, @globe,
// @globecam and @globe-orbit, globeXR and legendHTML; a story that names one needs their release (PART_FLOOR). Only the
// new parts are checked so: the parts changed in place keep their names, and their new ways are not told apart from the
// old (label and sfxPos given a set's point(at) such as '48.2_16.4' or an airport's code, the timeline's globe event in
// TL_KINDS ... tlBuild). A story that leans on them needs that release too, unchecked, except where a new part comes with
// them: a set's point is a globe set's (globeSet) and a globe event needs globeCam, both floored here; a story's
// SEARCH_KEY (initKeys) is checked below (SEARCH_KEY_FLOOR), an XDEF field 'int[]' (LIST_KIND_FLOOR) and the new row
// kinds (ROW_FLOOR) too
const GLOBE_PARTS = ['GLOBE_LAND', 'globeOptions', 'globeBytes', 'globeRings', 'globeW', 'globeMask', 'globeTexture', 'globeGLSL', 'globeMaterial',
  'atmosphereMaterial', 'globeSphere', 'globeAtmosphere', 'globeLight', 'globeShows', 'globeXYZ', 'globeLL', 'globeKm', 'globeSet', 'globePrep', 'globePose',
  'applyCamera~2', 'globeToView', 'globeFromView', 'globeCam', 'globeSetCam', 'buildCamera~4', 'globeCamAt', 'storyCam~3', 'setYaw~2', 'labelFade',
  'legendHTML', 'orbit~2', 'flyTo~2', 'orbitStep~2', 'orbitZoom', 'orbitDrag', 'globeOrbitFrom', 'collabView~3', 'collabSetView~3', 'globeXR'];
const ROW_PARTS = ['paneEnter', 'statsHtml~2', 'itemAttrs', 'listHtml', 'segHtml', 'plotHtml', 'endsHtml', 'stats~3', 'drawList', 'drawSeg', 'drawPlot', 'drawEnds',
  'drawFootX~2', 'sigFootX'];
const PANE_PARTS = ['XKEYS', 'xFirst', 'xOk', 'xApply', 'collabState', 'collabApply', 'PANE_ACT', 'paneWords', 'paneRows', 'paneItems', 'paneCtl',
  'paneKey', 'renderPane', 'renderPanes', 'paneClick', 'paneInput', 'sigMainX', 'drawPane', 'drawTabPane'];
// (7 December 2026, the provable clean-ups: tools/engine/SPEC.md, "Blocks and helpers as parts") the parts made from copies
// many stories held the same: audioInit with the recording's guard (audioInit~2) and the one-line settings with their
// common value; released in 321
// (F3, 8 December 2026: tools/engine/SPEC.md, "The standard story and explore mode") the parts the groups @story-std,
// @story-end and @explore-std brought that no shell had before: the template's own plumbing made shared (the chapters, the
// narration's timing without a recording, its chapters' times, everything timed built; the state, the targets, the
// control's sound, the page's panel, a tab picked, the panes drawn again, the Scene tab's rows, the four pick stubs)
export const STD_PARTS = ['CH', 'NARRATION_SYNC', 'chNarrT', 'storyRun', 'X', 'STEP', 'exploreTargets', 'ctlSound', 'buildExplore', 'pickTab',
  'renderAll', 'renderAll~2', 'sceneRows', 'pickWith', 'pickPos', 'pickText', 'choosePick'];
// (F4, 8 December 2026: tools/engine/SPEC.md, "Each control described once") the parts of a control described once in XDEF:
// a field's slider and switch (NUM, TOGGLE), their setters by hand and readouts, the params (xParams, exploreTargets~2), a
// room's value within a slider's ends (xOk~2) and the field and toggle rows (ctlRow, paneRows~2)
export const CTL_PARTS = ['xOf', 'xCtl', 'NUM', 'TOGGLE', 'sOf', 'vOf', 'xSet', 'setNum', 'syncNums', 'xToggle', 'xParams', 'xOk~2', 'ctlRow', 'paneRows~2', 'exploreTargets~2'];
// (V3, 9 December 2026: tools/engine/SPEC.md, "Network stories (V3)") a network made from a seed (netGen), a network as a set
// (the group @netset) and the Network tab (the group @netview-pane)
export const NET_PARTS = ['netGen', 'netView0', 'netEyeP11', 'netSet', 'netPrepRead', 'netPrep', 'NETP', 'NETPD', 'NETNUM', 'netOk', 'netOf', 'netViewX', 'netSelX',
  'netSelSetX', 'netCardX', 'netPress', 'netRows', 'netSig', 'pickWith~2', 'pickPos~2', 'pickText~2', 'choosePick~2'];
// (T1, 9 December 2026: tools/engine/SPEC.md, "Translations as data (T1)") the story's words by key and language: the group
// @lang, the chapters named and a label's {<key>} put in, the story panel written from the words (panelWrite), the headset's
// switch at the story's foot (drawMainFoot) and a recording per language (narrationName ... audioLang)
export const LANG_PARTS = ['LANGS', 'langStart', 'LANG', 'T', 'num', 'chName', 'tlChapters~2', 'label~2', 'langSwitch', 'storyPanel', 'panelWrite', 'langRows',
  'setLang', 'drawMainFoot', 'narrationName', 'narrationFile~2', 'hasNarration~2', 'audioLang'];
// (S1, 9 December 2026: tools/engine/SPEC.md, "The cell (S1)") the cell's data (the group @cell-data), the cell drawn as a set
// (@cell, BALLD aside: step 10's) and the Cell tab (@cell-pane)
export const CELL_PARTS = ['CELLK', 'CELLD', 'cellSet', 'cellOk', 'cellOf', 'cellPress', 'cellRows', 'pickWith~3', 'pickPos~3', 'pickText~3', 'choosePick~3'];
// (S2, 9 December 2026: tools/engine/SPEC.md, "Proteins (S2)") the proteins' data (the group @prot-data), the proteins drawn
// as a set (@prot, the model and drawing parts aside: theirs since v225 and step 10) and the Protein tab (@prot-pane)
export const PROT_PARTS = ['PROTK', 'protPrep', 'protSet', 'protOk', 'protOf', 'protKindP', 'protPress', 'protRows', 'protSig', 'pickWith~4', 'pickPos~4', 'pickText~4', 'choosePick~4'];
// (S3, 9 December 2026: tools/engine/SPEC.md, "The body (S3)") the body's data and the organs' models (the group
// @body-data), the body drawn as a set (@body) and the Body tab (@body-pane)
export const BODY_PARTS = ['BODYK', 'ORGANK', 'bodyCloud', 'bodyPrep', 'bodySet', 'bodyOk', 'bodyOf', 'bodyPress', 'bodyRows', 'bodySig', 'pickWith~5', 'pickPos~5',
  'pickText~5', 'choosePick~5'];
// (S4, 9 December 2026: tools/engine/SPEC.md, "The zoom across scales (S4)") the zoom's data (the group @zoom-data), the zoom
// drawn as a set (@zoom, the build budget's and the card's warm-up parts aside: theirs since v136 and v137) and the Zoom tab
// (@zoom-pane)
export const ZOOM_PARTS = ['ZOOMK', 'zoomKit', 'zoomDraw', 'zoomPrep', 'zoomMake', 'zoomSet', 'zoomOk', 'zoomOf', 'zoomSelP', 'zoomPress', 'zoomRows', 'zoomTick', 'zoomPanelSig', 'zoomSig',
  'pickWith~6', 'pickPos~6', 'pickText~6', 'choosePick~6'];
// (S5, 9 December 2026: tools/engine/SPEC.md, "Data and sources (S5)") the data pack's lookup and its sources (the group
// @data-data), the numbers a set draws made pickable (@data) and the Sources tab (@data-pane)
export const DATA_PARTS = ['DATAK', 'dataSpots', 'dataLook', 'dataOk', 'dataOf', 'dataPress', 'dataRows', 'dataSig', 'pickWith~7', 'pickPos~7', 'pickText~7', 'choosePick~7'];
export const CLEAN_PARTS = ['audioInit~2', 'STRIP_FIT', 'DEF_MORE', 'MORPH', 'sigMainS', 'XR_HERE', 'XR_TITLE', 'XR_STEP_LINES', 'FLOW_BOLD',
  'FIT', 'CAM_ALIAS', 'narrationFile', 'hasNarration', 'frameLife'];
// a shared part a story's main.js names on a //#use line, which only a shell whose engine.js has it can put in: the part and
// the release whose engine.js first had it (slice P1-5: the chapter list, the start and end of initEnd, the returned
// object); a story that names one needs at least that release, or an older shell's assemble throws (no part) and the story
// does not open. 308 assumes step 10's release is 307: for another, change it here, then node tools/engine/all.mjs --check
// names each story.json below it (the 22 that take the parts); the docs' 308: tools/engine/SPEC.md, "Blocks and helpers as parts"
export const PART_FLOOR = Object.assign(Object.fromEntries(['chapterSections', 'chapterItems', 'initStart', 'initKeys', 'initPlay', 'initGo',
  'storyReturn', 'cam', 'smin', 'smax', 'perp'].map(n => [n, 308])),
  // (slice P1-7, step 13: the state and the panes described once, XDEF and PANES; released in 309)
  Object.fromEntries(PANE_PARTS.map(n => [n, 309])),
  // (slice P1-8, step 15: the search parts; released in 311. renderPane, drawPane and sigMainX stay 309: a
  // story without a search row draws with them as before; one whose PANES holds a search row needs SEARCH_ROW_FLOOR, above,
  // whose renderPane and drawPane know the row, and proof() says so)
  Object.fromEntries(['searchBox', 'attachSuggest', 'drawKeyboard', 'xrPickSuggestion'].map(n => [n, 311])),
  // (slice P1-9, step 16: the timeline as data; released in 312)
  Object.fromEntries(TL_PARTS.map(n => [n, 312])),
  // (step 19, the globe parts; 320: shells 318 and 319 went out without them, so their release is 320: GLOBE_PARTS, below)
  Object.fromEntries(GLOBE_PARTS.map(n => [n, 320])),
  // (airports on the template, 7 December 2026: the row kinds' parts, the footer described once; 320 with the globe parts)
  Object.fromEntries(ROW_PARTS.map(n => [n, 320])),
  // (the provable clean-ups, 7 December 2026: CLEAN_PARTS, above)
  Object.fromEntries(CLEAN_PARTS.map(n => [n, 321])),
  // (the airports pilot, 7 December 2026: the narration's timing as data, the part tlNarration, which reads the timeline
  // file's narration; released in 321 (a different release would be changed here, then airports' story.json needs, which the
  // build refuses below it); tools/release.mjs --check refuses a package that needs a newer shell than the release stamps)
  { tlNarration: 321 },
  // (the airports pilot, part 2, 7 December 2026: the graph maths as a part of their own, NETG, with reach, best, joined and
  // a skip in bfs and components, which airports' graph maths take; NETK, which kept its name, is built on it since, so a
  // story taking either needs the release that has them: 323, since 321 and 322 went out without them)
  { NETG: 323, NETK: 323 },
  // (V1, 8 December 2026: the network viewer, its view state NETVS and the live viewer NETV, moved out of the studio; V1 released in 337. V2, the same day: the card's shared place, the card of your own and the gates, released in 339 (after
  // F3's 338): a story built on them needs that release; no story takes them yet)
  { NETVS: 339, NETV: 339 },
  // (F3, 8 December 2026: the standard story and explore mode, the plumbing out of the author's files: STD_PARTS, above;
  // released in 338; a different release would be changed here, then airports' story.json needs, which the build refuses below it)
  Object.fromEntries(STD_PARTS.map(n => [n, 338])),
  // (F4, 8 December 2026: each control described once, CTL_PARTS, above; released in 341 (AQ took 340); a different release would be changed
  // here, then airports' and the templates' needs, which the build refuses below it)
  Object.fromEntries(CTL_PARTS.map(n => [n, 341])),
  // (V3, 9 December 2026: network stories, NET_PARTS, above; the viewer's balls, layoutAt, fade, blend and card.hide changed
  // NETVS, NETD and NETV in place, so a story taking them needs V3's release too. released in 347 (346 went
  // to the studio's floor); the network template has no story.json (new.mjs
  // writes the floor into a new story's), and no published story takes these)
  Object.fromEntries(NET_PARTS.map(n => [n, 347])), { NETVS: 347, NETV: 347, NETD: 347 },
  // (F8, 9 December 2026: netViewX changed in place, a column field in XDEF deciding over NET, '' too, so the Network tab's
  // Its own undoes NET.size 'degree'; on an older shell the chip does nothing. released in 349; new.mjs
  // writes it into a new network story's needs. No published story takes it)
  { netViewX: 349 },
  // (T1, 9 December 2026: the story's words, LANG_PARTS, above; NUM changed in place, a slider's label may be a function, so
  // a story writing one needs this release too. released in 350 (airports' story.json needs 350,
  // which the build refuses below it); new.mjs writes it into a new story's)
  Object.fromEntries(LANG_PARTS.map(n => [n, 350])),
  // (S1, 9 December 2026: the cell, CELL_PARTS, above. released in 351; the cell template has no story.json (new.mjs writes the floor into a new story's), and no published story takes
  // these)
  Object.fromEntries(CELL_PARTS.map(n => [n, 351])),
  // (S2, 9 December 2026: proteins, PROT_PARTS, above. released in 352; the protein template has no story.json (new.mjs writes the floor into a new story's), and no published story
  // takes these)
  Object.fromEntries(PROT_PARTS.map(n => [n, 352])),
  // (S3, 9 December 2026: the body, BODY_PARTS, above. released in 353; the body template has no story.json (new.mjs writes
  // the floor into a new story's), and no published story takes these)
  Object.fromEntries(BODY_PARTS.map(n => [n, 353])),
  // (S4, 9 December 2026: the zoom, ZOOM_PARTS, above. 357, the next release (353 to 356 went out without them; a different
  // release would be changed here); the zoom template has no story.json (new.mjs writes the floor into a new story's), and
  // no published story takes these)
  Object.fromEntries(ZOOM_PARTS.map(n => [n, 357])),
  // (S5, 9 December 2026: data and sources, DATA_PARTS, above. 360, the next release (a different release would be changed
  // here); the data template has no story.json (new.mjs writes the floor into a new story's), and no published story takes
  // these: topo, soil and cdk5 keep their own lookups)
  Object.fromEntries(DATA_PARTS.map(n => [n, 360])),
  // (25 December 2026: the film's page card; the frame and the init that read what it makes are 407's too: STATED_FLOOR)
  { pageCard: 407 },
  // (26 December 2026: the panel written from the script's lines, for a story that writes no storyHTML() of its own)
  { storyHTML: 407 },
  // (25 December 2026: the film layer, film-layer.js: an older shell has neither the file nor its names)
  Object.fromEntries(['CARD', 'TURN', 'MODELS', 'LENS', 'FXK', 'fxMakers', 'FXMELT', 'fxLight', 'wayPath', 'wayRuler', 'wayHand', 'LOOK', 'FIT~2', 'DEF_MORE~2', 'xrZoom~2',
    'loadTurns', 'loadSend', 'loadFilm', 'frameSets', 'frameDraw', 'labelEnd', 'benchHide'].map(n => [n, 407])));
const fail = m => { console.log(m); process.exit(1); };
// all of a text to the standard output, before an exit: once process.stdout is in use a pipe there is non-blocking, and
// one fs.writeSync to a reader slow under load writes only what the pipe holds (146451 bytes of hello's whole program),
// the rest dropped by the exit (test-uses.mjs's cut program in the push tier, twice on 20 December 2026). EAGAIN: a nap
const writeOut = s => {
  const b = Buffer.from(s);
  for (let o = 0; o < b.length;) {
    try { o += fs.writeSync(1, b, o); } catch (e) { if (e.code !== 'EAGAIN') throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5); }
  }
};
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
// ---- uses (slice P1-8, step 15): another story's sets, taken one way
// A build names its program's set files in order, build({ src, sets: [...] }): 'net' is this story's src/sets/net.js;
// 'lbi/body' is another story's, packages/lbi/src/sets/body.js (a use); { use: 'micro/organs', upTo: '<marker>' } the
// same, cut just before the marker's first place (micro's harness gallery); { text } text the build made itself, pasted as
// it is (endo's shim of the muscle story's groups, zoom's and dive's REUSE, the pass story's originals, the exposome's
// cut). Each file's Node export line goes (if (typeof module ...) module.exports = ...), then its trailing space, and two
// newlines follow it, as every build pasted them by hand. A build that takes another story's file its own way (wrapped in
// a function, a section cut out, a value read) gets the text from use('<key>/<set>', { upTo }) (or '<key>/<path>' with
// an extension: a file of the package, 'ppicell/models/index.json'), which reads it the same way and records it. The
// record is the who-takes-what table: node <build> --uses prints it (JSON) and stops; tools/engine/uses.mjs reads every
// build's, and tools/engine/all.mjs, the relay's --build and tools/packages/publish.mjs find the builds a change reaches
// from it. A use that names no story, no set or a marker that moved fails the build, saying which files there are
const USED = [];
// the file a use names: { key, set, rel } (rel: from the repository's root); null when the spec is no use
export function useFile(spec) {
  const m = /^([a-z][a-z0-9-]{1,30})\/([\w./-]+)$/.exec(String(spec));
  if (!m || m[2].split('/').some(s => !s || s === '.' || s === '..')) return null;
  const file = /\.[a-z0-9]+$/i.test(m[2]) ? m[2] : `src/sets/${m[2]}.js`;
  return { key: m[1], set: m[2], rel: `packages/${m[1]}/${file}` };
}
// another story's file, read (and cut where upTo says), recorded for the table; a use that does not resolve fails the build
export function use(spec, opt = {}) {
  const u = useFile(spec);
  if (!u) fail(`use '${spec}': not <key>/<set> (another story's set, packages/<key>/src/sets/<set>.js) nor <key>/<file with its extension> (a file of packages/<key>/)`);
  const pk = path.join(root, 'packages', u.key), f = path.join(root, u.rel);
  if (!fs.existsSync(path.join(pk, 'story.json'))) fail(`use '${spec}': there is no story ${u.key} (packages/${u.key}/story.json)`);
  if (!fs.existsSync(f)) {
    const d = path.join(pk, 'src', 'sets'), have = fs.existsSync(d) ? fs.readdirSync(d).filter(x => x.endsWith('.js')).map(x => x.slice(0, -3)).sort() : [];
    fail(`use '${spec}': ${u.rel} is missing${have.length ? ` (${u.key}'s sets: ${have.join(' ')})` : ''}`);
  }
  let t = fs.readFileSync(f, 'utf8');
  if (opt.upTo !== undefined) {
    const i = t.indexOf(opt.upTo);
    if (i < 0) fail(`use '${spec}': ${u.rel} has no ${JSON.stringify(opt.upTo.trim())} to cut it at (upTo): the marker moved; update the build that takes it`);
    t = t.slice(0, i);
  }
  // (one record a file and form: a file taken both cut and whole is recorded twice, once each way, so the table's * is right)
  const cut = opt.upTo !== undefined;
  if (!USED.some(x => x.rel === u.rel && !!x.upTo === cut)) USED.push({ key: u.key, set: u.set, rel: u.rel, ...(cut ? { upTo: true } : {}) });
  return t;
}
// what this build has taken so far (use() and the sets list): [{ key, set, rel, upTo }]
export const used = () => USED.slice();
const noExport = t => t.replace(/^if \(typeof module !== 'undefined'\) module\.exports = .*\n/m, '');
// the sets' text from a build's list (above): each entry's text, its export line gone, trimmed, two newlines after it
export function setsText(src, list) {
  return list.map(e => {
    if (e && typeof e === 'object' && typeof e.text === 'string') return e.text;
    const spec = e && typeof e === 'object' ? e.use : e;
    if (typeof spec !== 'string') fail(`a set in the build's list is neither a name, '<key>/<set>', { use, upTo } nor { text }: ${JSON.stringify(e)}`);
    let t;
    if (spec.includes('/')) t = use(spec, e && typeof e === 'object' ? e : {});
    else {
      const f = path.join(src, 'sets', spec + '.js');
      if (!fs.existsSync(f)) fail(`the build names the set ${spec}, but ${path.relative(root, f).split(path.sep).join('/')} is missing`);
      t = fs.readFileSync(f, 'utf8');
    }
    return noExport(t).trimEnd() + '\n\n';
  }).join('');
}
// the whole program's head: e1_head with its parts, the key, the kit and the sets pasted (texts() and setProgram())
const headText = (head, key, kit, sets) => expand(head, 'e1_head').split('@@KEY@@').join(key).replace('//@@KIT@@\n', () => kit).replace('//@@SETS@@\n', () => sets);
// the two texts: { full, own, open, files, kit } (own: main.js in the new form; full: the whole program, which is main.js
// without engine; open: the engine files, but the last, that do not end with a newline; files: groups.mjs engineFile()'s
// of e1_head and the engine files, in order; kit: the kit as pasted)
export function texts(src, key, sets, engine = ENGINE) {
  const files = storyFiles(src, key, engine), E = new Map(files.map(e => [e.area, e]));
  const read = f => E.get(f).text;
  const open = ['e1_head', ...engine].slice(0, -1).filter(f => !read(f).endsWith('\n'));
  const kit = kitText(fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8'));
  let full = headText(read('e1_head'), key, kit, sets);
  for (const f of engine) full += expand(read(f), f);
  return { full, own: ownText(files, key, sets), open, files, kit };
}
// main.js in the new form (texts' own): each engine file's text after its //#from line, the key and the sets in the head
function ownText(files, key, sets) {
  let own = '';
  for (const e of files) own += `//#from ${e.area}\n` + (e.area === 'e1_head' ? e.text.split('@@KEY@@').join(key).replace('//@@SETS@@\n', () => sets) : e.text);
  return own;
}
// ---- (F2, 8 December 2026) the parts each pane row draws with, added by the build
// The story's engine files as its build reads them (groups.mjs engineFile(): its own, the default, or the default with an
// //#extend file's lines), and in a file that is the default's or an //#extend file's, one more //#use line: the parts
// the rows of its PANES draw with that the program neither takes nor declares (rowAdds), after the file's last //#use line,
// with a comment line above it. A story that holds its own whole copy of a default gets none: it chose to own the file,
// and the build fails as before (rowParts) naming the line to add. Every story built before F2 had every part its rows
// need, so none got a line (tools/engine/test-extend.mjs proves it on every story); airports, whose e6_panels.js became an
// //#extend file, gets its rows' parts this way. The rows and the names already there are read from the engine files
// alone, never the sets (PANES is e4_explore.js's): so the tools that read no sets (tools/engine/takenby.mjs, all.mjs's
// shared-parts check, the parts.mjs report) see the parts the build adds, and a set that declares a row part's name
// itself is refused as a name declared twice (dupes), never quietly left out in one reading and not the other
export const ADD_NOTE = '// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")';
export function storyFiles(src, key, engine = ENGINE) {
  const files = ['e1_head', ...engine].map(f => engineFile(src, f));
  const add = rowAdds(ownText(files, key, ''), files);
  return add.size ? files.map(e => (add.has(e.area) ? withParts(e, add.get(e.area)) : e)) : files;
}
// an engine file with a //#use line of the parts the build adds (and the comment above it) after its last //#use line;
// its uses get them (added: true) and the file the list (added)
function withParts(e, names) {
  const L = e.text.split('\n');
  let last = -1;
  L.forEach((l, i) => { if (/^\/\/#use /.test(l)) last = i; });
  L.splice(last + 1, 0, ADD_NOTE, '//#use ' + names.join(' '));
  return { ...e, text: L.join('\n'), uses: [...e.uses, ...names.map(name => ({ name, line: 0, via: null, added: true }))], added: names };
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
// what is wrong with story.json's needs for the story's own text (main.js in the new form), [] when nothing: below
// FIRST_SHELL, below a NEEDS_FLOOR name its text calls, a PART_FLOOR part its //#use lines name, ROW_FLOOR's row kinds,
// SEARCH_KEY, an 'int[]' field or a search row. Asked by proof() (--check) and, since F1 (8 December 2026: a needs too low
// passed the plain build), by the plain build too
export function needsBad(sj, own) {
  const bad = [];
  if (!(Number.isInteger(sj.needs) && sj.needs >= FIRST_SHELL)) bad.push(`story.json's needs is ${sj.needs}: a story put together when it opens needs ${FIRST_SHELL} or later (the shell release whose engine.js its text was built against)`);
  for (const [n, v] of Object.entries(NEEDS_FLOOR)) if (new RegExp(`\\b${n}\\s*\\(`).test(own) && !(sj.needs >= v)) bad.push(`story.json's needs is ${sj.needs}, but the story's own text calls ${n}, which a shell has from release ${v} (NEEDS_FLOOR): raise needs to ${v} or later`);
  const late = new Map();
  for (const m of own.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) if (PART_FLOOR[n] && !(sj.needs >= PART_FLOOR[n])) late.set(n, PART_FLOOR[n]);
  if (late.size) bad.push(`story.json's needs is ${sj.needs}, but main.js names ${[...late.keys()].join(' ')}, parts a shell's engine.js has from release ${Math.max(...late.values())} (PART_FLOOR): raise needs to ${Math.max(...late.values())} or later`);
  const kinds = Object.keys(ROW_DECL).filter(k => paneHas(own.replace(/^\/\/#use .*$/gm, ''), [k]));
  if (kinds.length && !(sj.needs >= ROW_FLOOR)) bad.push(`story.json's needs is ${sj.needs}, but its PANES holds ${kinds.join(', ')} rows, which a shell's renderPane and drawPane draw from release ${ROW_FLOOR} (ROW_FLOOR): raise needs to ${ROW_FLOOR} or later`);
  if (/^const SEARCH_KEY\b/m.test(own) && !(sj.needs >= SEARCH_KEY_FLOOR)) bad.push(`story.json's needs is ${sj.needs}, but the story states SEARCH_KEY, which a shell's initKeys reads from release ${SEARCH_KEY_FLOOR} (SEARCH_KEY_FLOOR): raise needs to ${SEARCH_KEY_FLOOR} or later`);
  for (const [n, v] of Object.entries(STATED_FLOOR)) if (statesIt(own, n) && !(sj.needs >= v)) bad.push(`story.json's needs is ${sj.needs}, but the story states ${n}, which a shell's parts read from release ${v} (STATED_FLOOR): raise needs to ${v} or later`);
  if (/kind: *(?:\[[^\]]*)?'int\[\]/.test(own) && !(sj.needs >= LIST_KIND_FLOOR)) bad.push(`story.json's needs is ${sj.needs}, but its XDEF has a field of the kind 'int[]', which a shell's xOk takes from release ${LIST_KIND_FLOOR} (LIST_KIND_FLOOR): raise needs to ${LIST_KIND_FLOOR} or later`);
  if (!(sj.needs >= SEARCH_ROW_FLOOR) && paneSearch(own.replace(/^\/\/#use .*$/gm, ''))) bad.push(`story.json's needs is ${sj.needs}, but its PANES holds a search row, which a shell's renderPane and drawPane draw from release ${SEARCH_ROW_FLOOR} (SEARCH_ROW_FLOOR): raise needs to ${SEARCH_ROW_FLOOR} or later`);
  return bad;
}
// (F1, 8 December 2026) the lowest needs the story's own text allows by the same floors (needsBad's): { floor, why }, why
// the names that set it ([what, release], each once). The build prints it when needs is too low (and fails) or higher;
// tools/packages/new.mjs writes it into a new story.json. What the floors cannot see (a part not in PART_FLOOR, a change
// inside a part that kept its name) is not in it: a story that leans on such a change keeps the higher needs it says
export function needsFloor(own) {
  const why = new Map([['FIRST_SHELL', FIRST_SHELL]]), text = own.replace(/^\/\/#use .*$/gm, '');
  for (const [n, v] of Object.entries(NEEDS_FLOOR)) if (new RegExp(`\\b${n}\\s*\\(`).test(own)) why.set(n + '()', v);
  for (const m of own.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) if (PART_FLOOR[n]) why.set(n, PART_FLOOR[n]);
  const kinds = Object.keys(ROW_DECL).filter(k => paneHas(text, [k]));
  if (kinds.length) why.set(`PANES's ${kinds.join(', ')} rows`, ROW_FLOOR);
  if (/^const SEARCH_KEY\b/m.test(own)) why.set('SEARCH_KEY', SEARCH_KEY_FLOOR);
  for (const [n, v] of Object.entries(STATED_FLOOR)) if (statesIt(own, n)) why.set(n, v);
  if (/kind: *(?:\[[^\]]*)?'int\[\]/.test(own)) why.set('an XDEF field of the kind \'int[]\'', LIST_KIND_FLOOR);
  if (paneSearch(text)) why.set('a PANES search row', SEARCH_ROW_FLOOR);
  const floor = Math.max(...why.values());
  return { floor, why: [...why].filter(([, v]) => v === floor).map(([n]) => n) };
}
// the line the build prints about needs: the lowest the story can state and what sets it
const floorLine = (key, nf) => `the lowest needs packages/${key} can state is ${nf.floor} (${nf.why.length > 6 ? nf.why.slice(0, 6).join(' ') + ` and ${nf.why.length - 6} more` : nf.why.join(' ')}): "needs": ${nf.floor} in packages/${key}/story.json`;
// what is wrong with a story put together, [] when nothing: the program from own must be full, by assemble on the
// sources' parts (late.mjs) and by engine.js as it is (the shell's copy); story.json's needs a shell with engine.js
export function proof(name, sj, own, full, open = []) {
  const bad = [], P = packed();
  // (a file whose last line is a //#use line with no newline after it: in the whole program its last part runs straight
  // into the next file's first line, and no //#from line can stand between them; ending the file with a newline would add
  // one newline to the program there, a change the proof must not hide)
  for (const f of open) bad.push(`engine/${f}.js does not end with a newline: its last line runs into the next file's in the whole program, which a //#from line cannot keep`);
  bad.push(...needsBad(sj, own));
  let a1 = null, a2 = null;
  try { a1 = assemble(own, P.parts, P.kit, P.alias); } catch (e) { bad.push(`assemble failed on ${name}: ${e.message}`); }
  if (a1 !== null && a1 !== full) bad.push(`assemble(${name}) differs from the program the build pastes (${a1.length} against ${full.length} characters)`);
  const ef = path.join(root, 'engine.js');
  if (!fs.existsSync(ef)) bad.push('no engine.js: run node tools/engine/pack.mjs');
  else {
    // (as the shell does: engine.js, then each file of parts it keeps apart that the text names, the globe's land, its
    // parts joined to engine.js's: pack.mjs's AWAY, index.html's HOST.mods)
    const ctx = { HOST: {} };
    try {
      vm.runInNewContext(fs.readFileSync(ef, 'utf8'), ctx, { filename: 'engine.js' });
      const E = ctx.HOST.engine;
      for (const m of awayFor(own)) {
        vm.runInNewContext(fs.readFileSync(path.join(root, AWAY[m].file), 'utf8'), ctx, { filename: AWAY[m].file });
        for (const [a, P] of Object.entries(ctx.HOST[m].parts)) Object.assign(E.parts[a] || (E.parts[a] = {}), P);
      }
      a2 = E.assemble(own, E.parts, E.kit);
    }
    catch (e) { bad.push(`engine.js could not put ${name} together: ${e.message}`); }
    if (a2 !== null && a2 !== full) bad.push(`engine.js puts ${name} together differently from the build (run node tools/engine/pack.mjs)`);
  }
  return bad;
}
// ---- the set program (slice P1-4): a story's sets on their own, for the set harness (tools/engine/harness.html, shot.mjs)
// The program is the whole program's head as the build pastes it (e1_head with its parts and the kit, then the sets the
// build gives, the story's other sets and data among them), then the parts of the story's other engine files that the
// sets name (and those parts name in turn, in the whole program's order: GL, XR, molMesh ...), then an end that hands the
// harness SETS, K and peek(src) (an expression read inside the program, as a story's peek). Nothing of the story's own
// engine text but its head: what a set reads of that (CH, the explore state) the harness stands in for, or the set says so.
// the names a text refers to where it does not bind them itself: its identifiers outside comments, strings, regular
// expressions and the text of template literals (their ${} read), but a property's name after a dot, an object's key
// before a colon, a method's name, words of the language, and each use that lies inside the reach of a binding of its
// name: a const, let or class to the end of its block (a for's head: the loop), a var or a function declaration to its
// function, a parameter or a catch's to its function or block (an arrow's expression body to the expression's end), a
// pattern's names likewise, a default value read, not bound. Close enough to pick parts by (it is no parser): a part a set
// names but does not call is declared and never run, which costs nothing
const KW = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
const WORDS = new Set([...KW, 'const', 'let', 'var', 'function', 'class', 'if', 'for', 'while', 'switch', 'break', 'continue', 'try',
  'catch', 'finally', 'this', 'null', 'true', 'false', 'async', 'static', 'get', 'set', 'extends', 'super', 'import', 'export',
  'default', 'debugger', 'with', 'arguments']);
const METHODS = new Set(['get', 'set', 'static', 'async']);   // (words a method may be named)
function tokens(text) {   // [{ t: 'id' | 'p' | 'v', v }]: names, punctuators, values (strings, numbers, regular expressions; a
  // quoted string's text, as written, in s: the state's shape reads XDEF's kinds and the controls' keys so)
  const T = [], n = text.length, tpl = [];
  let i = 0;
  const kind = () => { const l = T[T.length - 1]; return !l ? '' : l.t === 'id' ? (KW.has(l.v) ? 'kw' : 'id') : l.t === 'v' ? 'v' : l.v; };
  const template = () => {
    while (i < n) {
      const c = text[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; T.push({ t: 'v', v: '`' }); return; }
      if (c === '$' && text[i + 1] === '{') { i += 2; tpl.push(0); T.push({ t: 'p', v: '(' }); return; }
      i++;
    }
  };
  while (i < n) {
    const c = text[i], d = text[i + 1];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { i++; continue; }
    if (c === '/' && d === '/') { const e = text.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && d === '*') { const e = text.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === '\'' || c === '"') { let j = i + 1; while (j < n && text[j] !== c && text[j] !== '\n') { if (text[j] === '\\') j++; j++; } T.push({ t: 'v', v: c, s: text.slice(i + 1, j) }); i = j + 1; continue; }
    if (c === '`') { i++; template(); continue; }
    if (c === '{' && tpl.length) { tpl[tpl.length - 1]++; T.push({ t: 'p', v: c }); i++; continue; }
    if (c === '}' && tpl.length) { if (tpl[tpl.length - 1] === 0) { tpl.pop(); i++; T.push({ t: 'p', v: ')' }); template(); continue; } tpl[tpl.length - 1]--; T.push({ t: 'p', v: c }); i++; continue; }
    if (c === '.' && d === '.' && text[i + 2] === '.') { i += 3; T.push({ t: 'p', v: '...' }); continue; }
    if (c === '=' && d === '>') { i += 2; T.push({ t: 'p', v: '=>' }); continue; }
    if (c === '?' && d === '.' && !/[0-9]/.test(text[i + 2])) { i += 2; T.push({ t: 'p', v: '.' }); continue; }
    if (c === '/') {   // a regular expression where a value may start (as groups.mjs topLevel reads one)
      const k = kind();
      if (k === '' || k === 'kw' || (k !== 'id' && k !== 'v' && k !== ')' && k !== ']')) {
        let j = i + 1, cls = false;
        while (j < n && text[j] !== '\n') { const x = text[j]; if (x === '\\') { j += 2; continue; } if (cls) { if (x === ']') cls = false; } else if (x === '[') cls = true; else if (x === '/') break; j++; }
        if (j < n && text[j] === '/') { j++; while (j < n && /[a-z]/i.test(text[j])) j++; i = j; T.push({ t: 'v', v: '/' }); continue; }
      }
    }
    if (/[A-Za-z_$\u0080-￿]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u0080-￿]/.test(text[j])) j++; T.push({ t: 'id', v: text.slice(i, j) }); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d))) { let j = i + 1; while (j < n && /[\w.]/.test(text[j])) j++; T.push({ t: 'v', v: '0' }); i = j; continue; }
    T.push({ t: 'p', v: c }); i++;
  }
  return T;
}
export function refs(text) {
  const T = tokens(text), N = T.length, reach = new Map(), uses = [];
  const is = (k, v) => k >= 0 && k < N && T[k].t === 'p' && T[k].v === v, id = k => k >= 0 && k < N && T[k].t === 'id' && !WORDS.has(T[k].v);
  // each bracket's partner (M), the innermost brace (encl) and bracket (open) round each token, the braces that are a
  // function's body (fnBody); an unclosed bracket reaches the end
  const M = new Int32Array(N).fill(-1), encl = new Int32Array(N), open = new Int32Array(N), fnBody = new Set(), st = [], br = [];
  for (let k = 0; k < N; k++) {
    encl[k] = br.length ? br[br.length - 1] : -1; open[k] = st.length ? st[st.length - 1] : -1;
    if (T[k].t !== 'p') continue;
    const v = T[k].v;
    if (v === '(' || v === '[' || v === '{') { st.push(k); if (v === '{') br.push(k); } else if (v === ')' || v === ']' || v === '}') {
      const o = st.pop();
      if (o === undefined) continue;
      M[o] = k; M[k] = o;
      if (T[o].v === '{') br.pop();
    }
  }
  const end = k => (M[k] >= 0 ? M[k] : N - 1);
  const block = k => (encl[k] < 0 ? [0, N - 1] : [encl[k], end(encl[k])]);
  const fnScope = k => { let b = encl[k]; while (b >= 0 && !fnBody.has(b)) b = encl[b]; return b < 0 ? [0, N - 1] : [b, end(b)]; };
  const bind = (n, [lo, hi]) => { if (!reach.has(n)) reach.set(n, []); reach.get(n).push([lo, hi]); };
  // an expression from k to just before the , ; or closing bracket that ends it (an arrow's body without braces)
  const exprEnd = k => { let d = 0; for (let j = k; j < N; j++) if (T[j].t === 'p') { const v = T[j].v; if ('([{'.includes(v)) d++; else if (')]}'.includes(v)) { if (!d) return j - 1; d--; } else if (!d && (v === ',' || v === ';')) return j - 1; } return N - 1; };
  // a parameter list or a pattern, its brackets a and b: the names it binds (a name before , ) ] } or =, or after ...),
  // each default value skipped (read as uses, not bound)
  const bindIn = (a, b, r) => {
    for (let j = a + 1; j < b; j++) {
      if (is(j, '=')) {
        for (let d = 0, x; ++j < b;) { if (T[j].t !== 'p') continue; x = T[j].v; if ('([{'.includes(x)) d++; else if (')]}'.includes(x)) { if (!d) break; d--; } else if (x === ',' && !d) break; }
        j--; continue;
      }
      if (id(j) && !is(j - 1, '.') && (is(j - 1, '...') || [',', ')', ']', '}', '='].some(p => is(j + 1, p)))) bind(T[j].v, r);
    }
  };
  // a function's parameters (p: its opening bracket) and body (the brace after them): the body is a function's, the
  // parameters reach over both
  const params = (p, r0) => { const q = end(p), body = q + 1; if (is(body, '{')) { fnBody.add(body); bindIn(p, q, [r0 == null ? p : r0, end(body)]); } else bindIn(p, q, [r0 == null ? p : r0, q]); };
  for (let k = 0; k < N; k++) {
    const w = T[k].t === 'id' ? T[k].v : null;
    if (w === 'const' || w === 'let' || w === 'var') {
      // the reach: a var its function's; a const or let its block's, or in a for's head the loop's (its head and body)
      const o = open[k], inFor = o >= 0 && is(o, '(') && T[o - 1] && (T[o - 1].v === 'for' || (T[o - 1].v === 'await' && T[o - 2] && T[o - 2].v === 'for'));
      const r = w === 'var' ? fnScope(k) : inFor ? [o, is(end(o) + 1, '{') ? end(end(o) + 1) : exprEnd(end(o) + 1) + 1] : block(k);
      // each declarator at the declaration's own depth: a name, or a pattern
      let d = 0;
      for (let j = k + 1, head = true; j < N; j++) {
        if (head) { if (id(j)) bind(T[j].v, r); else if (is(j, '{') || is(j, '[')) { const e = end(j); bindIn(j, e, r); j = e; } head = false; continue; }
        if (T[j].t !== 'p') continue;
        const p = T[j].v;
        if ('([{'.includes(p)) d++;
        else if (')]}'.includes(p)) { if (--d < 0) break; }
        else if (d === 0 && p === ';') break;
        else if (d === 0 && p === ',') head = true;
      }
    } else if (w === 'function') {
      // a declaration (at a statement's start) reaches its function, as var; an expression's name only itself
      let j = k + 1;
      if (is(j, '*')) j++;
      const pv = T[k - 1] && T[k - 1].v === 'async' ? k - 2 : k - 1, decl = pv < 0 || is(pv, ';') || is(pv, '{') || is(pv, '}');
      const nm = T[j] && T[j].t === 'id' ? T[j++].v : null;
      if (is(j, '(')) {
        params(j);
        if (nm) bind(nm, decl ? fnScope(k) : [j, is(end(j) + 1, '{') ? end(end(j) + 1) : end(j)]);
      } else if (nm) bind(nm, fnScope(k));
    } else if (w === 'class') {
      if (id(k + 1)) bind(T[k + 1].v, block(k));
    } else if (w === 'catch' && is(k + 1, '(')) {
      const q = end(k + 1);
      bindIn(k + 1, q, [k + 1, is(q + 1, '{') ? end(q + 1) : q]);
    } else if (is(k, '=>')) {
      // an arrow: its parameters (one name, or a list) reach over its body, a block or an expression
      const a = id(k - 1) ? k - 1 : is(k - 1, ')') ? M[k - 1] : -1;
      if (a >= 0) {
        const hi = is(k + 1, '{') ? end(k + 1) : exprEnd(k + 1);
        if (is(k + 1, '{')) fnBody.add(k + 1);
        if (a === k - 1) bind(T[a].v, [a, hi]); else bindIn(a, k - 1, [a, hi]);
      }
    } else if ((id(k) || METHODS.has(w)) && is(k + 1, '(') && is(end(k + 1) + 1, '{') &&
      (is(k - 1, '{') || is(k - 1, ',') || is(k - 1, '}') || is(k - 1, ';') || is(k - 1, '*') || (T[k - 1] && ['get', 'set', 'static', 'async'].includes(T[k - 1].v)))) {
      params(k + 1);   // a method (update(S, t) { ... }, get x() { ... }): its parameters; its name is a key
      continue;
    }
    if (!id(k) || is(k - 1, '.')) continue;
    if (is(k + 1, ':') && (is(k - 1, '{') || is(k - 1, ','))) continue;   // an object's key
    uses.push(k);
  }
  const used = new Set();
  for (const k of uses) { const n = T[k].v, R = reach.get(n); if (!R || !R.some(([lo, hi]) => lo <= k && k <= hi)) used.add(n); }
  return used;
}
// the parts the sets need: of the parts the engine files after the head paste (files: engineFile()'s, the head first),
// those that declare a name the sets refer to, and those such a part refers to, in turn; [{ area, name, text }] in the
// whole program's order
export function setParts(files, sets) {
  const list = [], by = new Map();
  for (const f of files.slice(1)) {
    const P = parts(f.area);
    for (const u of f.uses) {
      if (!P.has(u.name)) continue;
      const p = { area: f.area, name: u.name, text: P.get(u.name) };
      list.push(p);
      for (const d of topLevel(p.text)) by.set(d.name, p);
    }
  }
  const want = new Set(), todo = [sets];
  while (todo.length) for (const r of refs(todo.pop())) { const p = by.get(r); if (p && !want.has(p)) { want.add(p); todo.push(p.text); } }
  return list.filter(p => want.has(p));
}
// the sets a story defines: each SETS.<name> = at the sets' own depth (not inside a function: another story's file pasted
// inside one keeps its SETS to itself, as zoom's REUSE), in order, and whether a SETS.<name>.prep = gives it a load step;
// read from the text, as the harness's Object.keys(SETS) reads them from the program run: [{ set, prep }]
export function setList(sets) {
  const T = tokens(sets), out = [], prep = new Set();
  let d = 0;
  for (let k = 0; k < T.length; k++) {
    const x = T[k];
    if (x.t === 'p') { if ('([{'.includes(x.v)) d++; else if (')]}'.includes(x.v)) d--; continue; }
    if (d || x.v !== 'SETS' || (T[k - 1] && T[k - 1].t === 'p' && T[k - 1].v === '.')) continue;
    const [a, b, c, e, f, g] = T.slice(k + 1, k + 7), eq = (t, v) => t && t.t === 'p' && t.v === v;
    if (!eq(a, '.') || !b || b.t !== 'id') continue;
    if (eq(c, '=') && !eq(e, '=') && !out.includes(b.v)) out.push(b.v);
    else if (eq(c, '.') && e && e.v === 'prep' && eq(f, '=') && !eq(g, '=')) prep.add(b.v);
  }
  return out.map(n => ({ set: n, prep: prep.has(n) }));
}
export const setNames = sets => setList(sets).map(s => s.set);
// the names the page stands in for (tools/engine/harness.html): never missing
const STANDS = new Set(['GL', 'XR', 'HOST', 'THREE']);
// the set program's text: { text, parts, missing } (parts: setParts()'s; missing: [{ name, area }], the names the sets or
// those parts read that the story's own engine files after the head declare themselves, not as a part, which the program
// therefore leaves out: airports' AM, proteins' and spatial's CM; lazy: the sets call buildMs themselves, so they build in
// their update a slice a frame, as crowds' crowd)
export function setProgram(src, key, sets, engine = ENGINE) {
  const files = storyFiles(src, key, engine);
  const kit = kitText(fs.readFileSync(path.join(root, 'tools', 'engine', 'kit.js'), 'utf8'));
  // (a story whose engine/e1_head.js opens a bracket that its e7_app.js closes: without that file, without the bracket)
  const head = headText(files[0].text, key, kit, sets).replace(/^(HOST\.register\('[^']+', )\((?=function)/m, '$1'), ps = setParts(files, sets);
  const own = new Map();
  for (const f of files.slice(1)) for (const d of topLevel(f.raw.replace(/^\/\/#use .*$/gm, ''))) if (!own.has(d.name)) own.set(d.name, f.area);
  const named = refs(sets), missing = [...new Set([named, ...ps.map(p => refs(p.text))].flatMap(r => [...r]))].filter(n => own.has(n) && !STANDS.has(n)).map(n => ({ name: n, area: own.get(n) }));
  const text = `// The set program of ${key}: written by node packages/${key}/src/build.mjs --sets (tools/engine/story.mjs setProgram) for\n` +
    '// the set harness, tools/engine/harness.html; never committed, never edited. The whole program\'s head (the kit, the head\'s\n' +
    '// parts, the sets as the build gives them), the parts of the other engine files that the sets name, and the harness\'s end.\n' +
    head + (head.endsWith('\n') ? '' : '\n') +
    '// ================================================================ HARNESS ==\n' +
    `// the parts of the engine files after the head that the sets name (${ps.length ? ps.map(p => `${p.area} ${p.name}`).join(', ') : 'none'})\n` +
    ps.map(p => `// (part ${p.area} ${p.name})\n${p.text}\n`).join('') +
    '// what the harness asks of the program: the sets, the kit, and any name inside it\n' +
    'return { SETS, K, peek: src => eval(src) };\n});\n';
  return { text, parts: ps, missing, lazy: named.has('buildMs') };
}
// whether the whole program compiles (never run): null, or what is wrong and where. A block part declares names inside a
// function, as cam, chapterSections' story and initPlay's hp: a story that names the part and keeps its own copy beside it
// declares one twice in one scope, which the top-level check (dupes) cannot see and the page would refuse (slice P1-5)
export function compiles(full) {
  try { new vm.Script(full, { filename: 'whole' }); return null; } catch (e) {
    const at = (/whole:(\d+)/.exec(e.stack || '') || [])[1], ln = at ? full.split('\n')[at - 1].trim().slice(0, 120) : '';
    return `the whole program does not compile: ${e.message}${at ? ` (its line ${at}: ${ln})` : ''}. If a part named on a //#use line declares that name too: drop the story's own copy, or the part (-name on a group's line)`;
  }
}
// ---- the state described once (slice P1-7, step 13): its shape and the v rule
// A story that describes its shared state once (XDEF: tools/engine/SPEC.md, "Panes and state described once") changes the
// state's shape only together with its own COLLAB_V (an older copy on another device then ignores the new state:
// docs/agents/shared-rooms.md). The shape, read from the text as the build reads it (nothing is run): XDEF's fields with
// their kinds, in its order, and each scene's controls' keys (the scenes SCENES writes out as strings; where it does not,
// every set that has controls): { v, fields: [[name, kind]], ctl: { <scene>: [key ...] } }, v the story's COLLAB_V (null
// where it states none). The build records it in src/shape.json: beside the sources, out of what the package serves and
// of story.json (whose fingerprint and index entry the record would change; the scan leaves src/ out). A build (write or
// --check) refuses a shape that differs from the record while v is the recorded one, so neither passes until COLLAB_V is
// raised; the build then writes the new record, which --check wants current. A story with no XDEF is not checked.
// What it cannot see (the SPEC's list; the author raises COLLAB_V by hand there): controls not written as a literal list
// in a set's text (setControls), a control's option values and XDEF's in and ok (keys and kinds only are recorded)
// (7 December 2026: 'int[]', a list of whole numbers, airports' closed airports and its path's ends; its xOk is release 320's:
// LIST_KIND_FLOOR)
export const KINDS = /^(int|num|str|bool|int\[\])(\|null)?$/;
export const LIST_KIND_FLOOR = 320;
// (7 December 2026) a story's own search key (const SEARCH_KEY = '/'), which initKeys reads from this release
export const SEARCH_KEY_FLOOR = 320;
export const SHAPE_FILE = 'shape.json';
const isP = (x, v) => !!x && x.t === 'p' && x.v === v;
// the tokens of `const <name> = <[ or {>` at column 0 of a text, from that bracket to its partner; null where there is none
function declTokens(text, name) {
  const m = new RegExp(`^const ${name} = ([\\[{])`, 'm').exec(text);
  if (!m) return null;
  const T = tokens(text.slice(m.index + m[0].length - 1));
  for (let k = 0, d = 0; k < T.length; k++) if (T[k].t === 'p') { if ('([{'.includes(T[k].v)) d++; else if (')]}'.includes(T[k].v) && --d === 0) return T.slice(0, k + 1); }
  return T;
}
// each key of an object or array literal's tokens at a depth (1: the literal's own), with the token after its colon:
// [{ key, at, i }] (a key: a name or a quoted string, after { or , and before :; i its token, at the one after its colon)
function keysAt(T, depth) {
  const out = [];
  for (let k = 0, d = 0; k < T.length; k++) {
    const x = T[k];
    if (x.t === 'p') { if ('([{'.includes(x.v)) d++; else if (')]}'.includes(x.v)) d--; continue; }
    const key = x.t === 'id' ? x.v : x.s !== undefined ? x.s : null;
    if (d === depth && key !== null && isP(T[k + 1], ':') && (isP(T[k - 1], '{') || isP(T[k - 1], ','))) out.push({ key, at: k + 2, i: k });
  }
  return out;
}
// each set's controls' keys in the sets' text: { <set>: [key ...] } (a set's controls: a list written [ { key: '...' } ],
// named controls: or controls =; one built by a function, a spread or a name from elsewhere is not read: a short record)
export function setControls(sets) {
  const out = {};
  for (const chunk of sets.split(/^(?=SETS\.[\w$]+ = )/m)) {
    const m = /^SETS\.([\w$]+) = /.exec(chunk);
    if (!m) continue;
    const T = tokens(chunk), keys = [];
    for (let k = 0; k < T.length; k++) {
      if (!(T[k].t === 'id' && T[k].v === 'controls' && (isP(T[k + 1], ':') || isP(T[k + 1], '=')) && isP(T[k + 2], '['))) continue;
      let e = k + 2;
      for (let d = 0; e < T.length; e++) if (T[e].t === 'p') { if ('([{'.includes(T[e].v)) d++; else if (')]}'.includes(T[e].v) && --d === 0) break; }
      for (const { key, at } of keysAt(T.slice(k + 2, e + 1), 2)) if (key === 'key' && T[k + 2 + at] && T[k + 2 + at].s !== undefined) keys.push(T[k + 2 + at].s);
    }
    if (keys.length) out[m[1]] = keys;
  }
  return out;
}
// the state's shape of a story (its engine files as groups.mjs gives them, and the sets' text): null with no XDEF, else
// { shape, bad } (bad: what XDEF says that the check cannot read, a message each)
export function stateShape(files, sets) {
  const text = files.map(f => f.text).join('\n'), T = declTokens(text, 'XDEF');
  if (!T) return null;
  const bad = [], fields = [];
  const entries = keysAt(T, 1), inner = keysAt(T, 2);
  entries.forEach((e, j) => {
    const names = e.key.trim().split(/\s+/), end = j + 1 < entries.length ? entries[j + 1].i : T.length;
    const kd = inner.find(x => x.key === 'kind' && x.i > e.i && x.i < end);
    let kinds = null;
    if (kd && T[kd.at] && T[kd.at].s !== undefined) kinds = names.map(() => T[kd.at].s);
    else if (kd && isP(T[kd.at], '[')) { kinds = []; for (let k = kd.at + 1; k < T.length && !isP(T[k], ']'); k++) if (T[k].s !== undefined) kinds.push(T[k].s); }
    if (!kinds) bad.push(`XDEF's ${e.key}: no kind written out ('int', 'num', 'str' or 'bool', with '|null' where null is allowed; an entry of several fields may give a list, one a field)`);
    else if (kinds.length !== names.length) bad.push(`XDEF's ${e.key}: ${kinds.length} kinds for ${names.length} fields`);
    else kinds.forEach((k, i) => { if (!KINDS.test(k)) bad.push(`XDEF's ${names[i]}: the kind '${k}' is none of 'int', 'num', 'str', 'bool', 'int[]' (each with '|null' where null is allowed)`); });
    names.forEach((n, i) => fields.push([n, kinds && kinds[i] !== undefined ? kinds[i] : null]));
  });
  // (an XDEF written empty, {}, is a state of the tab, the scene and the controls alone, as the template's; one with
  // something in it the check cannot read as fields, a spread or a computed key, is refused)
  if (!entries.length && T.length > 2) bad.push('XDEF names no field the check can read: write each shared field of X as name: { first, kind, ... } (no spread, no computed key)');
  const vm = /^const COLLAB_V = (\d+)\s*;/m.exec(text), S = declTokens(text, 'SCENES'), C = setControls(sets);
  // (what the story hides of a set's controls, HIDE_CTL { set: [key ...] }, and adds of its own, OWN_CTL { set: [{ key }] },
  // as the state's ctl does (allCtl); a NUM control a story's isNum takes out stays in the record: no function is read)
  const entriesOf = D => { const E = D ? keysAt(D, 1) : []; return E.map((e, j) => ({ key: e.key, T: D.slice(e.at, j + 1 < E.length ? E[j + 1].i : D.length) })); };
  const hide = {}, own = {};
  for (const e of entriesOf(declTokens(text, 'HIDE_CTL'))) hide[e.key] = e.T.filter(x => x.s !== undefined).map(x => x.s);
  for (const e of entriesOf(declTokens(text, 'OWN_CTL'))) own[e.key] = e.T.flatMap((x, k) => (((x.t === 'id' && x.v === 'key') || x.s === 'key') && isP(e.T[k + 1], ':') && e.T[k + 2] && e.T[k + 2].s !== undefined ? [e.T[k + 2].s] : []));
  let scenes = null;
  if (S) {
    scenes = [];
    for (let k = 1, d = 1; k < S.length; k++) {
      const x = S[k];
      if (x.t !== 'p') continue;
      if ('([{'.includes(x.v)) { d++; if (d === 2 && x.v === '[') { const y = S[k + 1]; if (y && y.s !== undefined) scenes.push(y.s); else { scenes = null; break; } } }
      else if (')]}'.includes(x.v)) d--;
    }
  }
  const ctl = {};
  for (const s of scenes || [...new Set([...Object.keys(C), ...Object.keys(own)])]) ctl[s] = (C[s] || []).filter(k => !(hide[s] || []).includes(k)).concat(own[s] || []);
  return { shape: { v: vm ? +vm[1] : null, fields, ctl }, bad };
}
// what changed between two shapes, in words
function shapeDiff(a, b) {
  const out = [], fa = new Map(a.fields), fb = new Map(b.fields);
  for (const [n, k] of a.fields) if (!fb.has(n)) out.push(`field ${n} gone`); else if (fb.get(n) !== k) out.push(`field ${n} ${k} -> ${fb.get(n)}`);
  for (const [n, k] of b.fields) if (!fa.has(n)) out.push(`field ${n} (${k}) new`);
  if (!out.length && a.fields.map(f => f[0]).join() !== b.fields.map(f => f[0]).join()) out.push(`fields in another order: ${b.fields.map(f => f[0]).join(' ')}`);
  for (const s of new Set([...Object.keys(a.ctl), ...Object.keys(b.ctl)])) {
    const x = (a.ctl[s] || []).join(' '), y = (b.ctl[s] || []).join(' ');
    if (x !== y) out.push(`${s}'s controls ${x || '(none)'} -> ${y || '(none)'}`);
  }
  return out.join(', ') || 'v only';
}
// the record's text (src/shape.json)
// (F8, 9 December 2026: draft, a record tools/packages/new.mjs starts as a draft, for a story not yet published, under which
// the v rule waits: a changed shape is recorded again under the same v, until the story's first publication seals it,
// tools/packages/publish.mjs, which drops the line. A story nobody shares yet needs no raised COLLAB_V for each field it adds)
export const shapeText = (sh, draft) => `{\n  "about": "The shape of this story's shared state (collab.state()), recorded by its build (tools/engine/story.mjs, the v rule): change it only together with COLLAB_V.",\n${draft ? '  "draft": true,\n' : ''}  "v": ${JSON.stringify(sh.v)},\n  "fields": [${sh.fields.map(f => JSON.stringify(f)).join(', ')}],\n  "ctl": ${JSON.stringify(sh.ctl)}\n}\n`;
// the v rule for a story's build: null with no XDEF, else { shape, rec, bad, stale, file, draft, seal }: bad, the messages
// that fail the build (XDEF unreadable; the shape changed while v is the recorded one); stale, the record to be written
// (none yet, the shape or v changed, or a draft to seal). sj, story.json: a draft record waits only while the story is
// hidden (its list "hidden", as new.mjs writes it); a listed story's draft record is held to the rule and sealed by the
// build (seal: the review of F8, 9 December 2026: a story that reached the Stories screen without publish.mjs kept its
// draft for good, the rule off)
const listOf = sj => (sj && sj.list ? `"${sj.list}"` : 'unset (the Stories screen)');
export function shapeCheck(src, files, sets, sj) {
  const S = stateShape(files, sets);
  if (!S) return null;
  const file = path.join(src, SHAPE_FILE), bad = S.bad.slice(), sh = S.shape;
  let rec = null;
  try { rec = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { rec = null; }
  const body = s => JSON.stringify([s.fields, s.ctl]), changed = !!rec && body(rec) !== body(sh), marked = !!rec && rec.draft === true;
  const seal = marked && !!sj && sj.list !== 'hidden', draft = marked && !seal;
  const sealWhy = seal ? ` (src/${SHAPE_FILE} says draft, but story.json's list is ${listOf(sj)}, not "hidden": a listed story's draft waits no more)` : '';
  if (!bad.length && changed && rec.v === sh.v && !draft) bad.push(sh.v === null
    ? `the shared state's shape changed (${shapeDiff(rec, sh)}) and the story states no COLLAB_V: add one (const COLLAB_V = 1; in engine/e4_explore.js, which collabState then sends as v), then build again; src/${SHAPE_FILE} records the shape (the v rule: tools/engine/SPEC.md, "Panes and state described once")${sealWhy}`
    : `the shared state's shape changed (${shapeDiff(rec, sh)}) but COLLAB_V is still ${sh.v}: raise COLLAB_V (engine/e4_explore.js), then build again, so an older copy on another device ignores the new state; src/${SHAPE_FILE} records the shape with its v (the v rule: tools/engine/SPEC.md, "Panes and state described once")${sealWhy}`);
  return { shape: sh, rec, bad, stale: !rec || changed || rec.v !== sh.v || seal, file, draft, seal, changed: changed && !!rec.fields };
}
// ---- the part-reach record (7 December 2026): src/program.json, beside src/shape.json and like it out of the package's
// fingerprint (the scan leaves src/ out), so it reaches no device. Every build writes it when it is out of date and
// --check fails while it is. What it holds, nothing else (no times, no paths, LF only): own, a fingerprint of the story's
// own text (its engine files as the build reads them, a default's among them, its sets, what it takes from other stories,
// without the parts and the kit) with its comments and spaces left out (tools/engine/hooks.mjs's norm, the text progdiff
// compares); defaults, the engine files the story takes from tools/engine/defaults/; takes, the files of other stories
// its build takes (uses); parts, each engine file's //#use names in order, one line an area. So the record changes when
// main.js does, and only then. Until 17 December 2026 it also held program and lines, a fingerprint of the whole program
// put together: a change to a part's text alone then rewrote every record that took it (32 at once, no main.js among
// them), a shell change in the stories' folders that a story's branch must not touch (plan row EC). Which stories a
// part's change reaches is now read from the parts named here against the parts that changed (tools/engine/reach.mjs,
// which tools/engine/all.mjs runs), with the proofs to run (same, panelsame, xrsame, a whole-story run on the headset).
export const PROGRAM_FILE = 'program.json';
// (the line a --check prints for a record whose story's own text changed, or that is missing (m[2]): tools/engine/all.mjs
// reads it)
export const PROGRAM_MOVED = /^packages\/([a-z0-9-]+)\/src\/program\.json is (?:out of date \(the story's own text changed|(missing))/gm;
const fp = t => crypto.createHash('sha256').update(norm(t)).digest('hex').slice(0, 16);
export function programText({ own, files }) {
  const names = e => [...new Set([...e.text.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)))];
  const takes = [...new Set(USED.map(u => u.key + '/' + u.set + (u.upTo ? ' (cut)' : '')))];
  const about = 'What this story\'s program takes, recorded by its build (tools/engine/story.mjs, the part-reach record): '
    + 'own is a fingerprint of the story\'s own text, comments and spaces left out, and parts the names it takes. A change to a part\'s '
    + 'text alone changes no record: node tools/engine/reach.mjs names the stories it reaches. Not part of the package\'s fingerprint.';
  return `{\n  "about": ${JSON.stringify(about)},\n`
    + `  "own": "${fp(own.replace(/^\/\/#(?:use|from) .*\n/gm, ''))}",\n  "defaults": ${JSON.stringify(files.filter(e => e.isDefault).map(e => e.area))},\n`
    // (F2: the defaults the story extends, //#extend files, only where there is one: every record before F2 stays as it was)
    + (files.some(e => e.extends) ? `  "extends": ${JSON.stringify(files.filter(e => e.extends).map(e => e.area))},\n` : '')
    + `  "takes": ${JSON.stringify(takes)},\n  "parts": {\n${files.map(e => `    "${e.area}": ${JSON.stringify(names(e))}`).join(',\n')}\n  }\n}\n`;
}
// the record of a build: { text, rec, now, stale, file } (rec: the own fingerprint recorded, null with none)
export function programCheck(src, T) {
  const file = path.join(src, PROGRAM_FILE), text = programText(T);
  let old = null, rec = null;
  try { old = fs.readFileSync(file, 'utf8'); rec = JSON.parse(old).own || null; } catch (e) { /* none yet */ }
  return { text, rec, now: JSON.parse(text).own, stale: old !== text, file };
}
// whether a story's PANES holds a search row (a row { search: ... }; step 15's fix round): read in the text of its
// declaration, strings, comments and template text skipped (tokens); the text without its //#use lines
export function paneHas(text, keys) {
  const m = /^(?:const|let|var) PANES\b/m.exec(text);
  if (!m) return false;
  const T = tokens(text.slice(m.index)), isP = (k, v) => !!T[k] && T[k].t === 'p' && (v === undefined || T[k].v === v);
  for (let k = 0, d = 0, on = false; k < T.length; k++) {
    const t = T[k];
    if (t.t === 'p' && '([{'.includes(t.v)) { d++; on = true; } else if (t.t === 'p' && ')]}'.includes(t.v)) { if (--d <= 0 && on) return false; } else if (!on && isP(k, ';')) return false;
    else if (on && ((t.t === 'id' && keys.includes(t.v)) || (t.t === 'v' && keys.includes(t.s))) && isP(k + 1, ':') && (isP(k - 1, '{') || isP(k - 1, ','))) return true;
  }
  return false;
}
export const paneSearch = text => paneHas(text, ['search']);
// the names a part the story takes needs it to declare (NEEDS_DECL; with a PANES search row also SEARCH_ROW_DECL): [] or
// one message a name. A name is there when the story's text declares it at column 0 or a //#use line takes it (a part)
export function needDecl(own) {
  const want = new Map(), take = [], end = own.search(/^\/\/#use (?:.* )?storyReturn\b/m);
  for (const m of own.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) take.push(n);
  const text = own.replace(/^\/\/#use .*$/gm, ''), row = paneSearch(text);
  const ask = (n, ds, r) => { for (const d of [].concat(ds || [])) if (!want.has(d)) want.set(d, [n, r]); };
  for (const n of take) { ask(n, NEEDS_DECL[n], false); if (row) ask(n, SEARCH_ROW_DECL[n], true); }
  for (const kind in ROW_DECL) if (paneHas(text, [kind])) for (const n of take) ask(n, ROW_DECL[kind][n], kind);
  // (PART_BEFORE: a part taken after the part that reads it as the program starts counts as not taken)
  const late = d => Object.entries(PART_BEFORE).some(([n, b]) => b === d && take.includes(n) && take.indexOf(d) > take.indexOf(n));
  // (T1, 9 December 2026) a variant taken declares its part's name (hasNarration~2 is a hasNarration)
  const got = new Set(take.flatMap(n => [n, n.replace(/~\d+$/, ''), ...(PART_GIVES[n] || [])]));
  // (25 December 2026) what an //#extend engine/e7_app.js writes stands after storyReturn's return: a function there is found,
  // a const or a let never set, and every use of it throws (pass3d's STAND: not one frame drawn in VR); a var stays
  // undefined, and a statement (an assignment, a call, a block) never runs
  const dead = end < 0 ? [] : [...own.slice(end).matchAll(/^(?:(?:const|let|var|class)\s+([\w$]+|[[{][^=\n]*)|((?!(?:const|let|var|class|function|async)\b)[\w$][\w$.[\]]*\s*(?:[-+*/|&?]*=(?![=>])|\().*|[({].*))/gm)]
    .map(m => (m[1] ? `engine/e7_app.js declares ${m[1].trim()} after the story's return, where a const, a let or a var is never set`
      : `engine/e7_app.js has the line "${m[2].trim().slice(0, 60)}" after the story's return, where it never runs`) + ': write it in engine/e2_scene.js or engine/e5_xr.js (a function may stay)');
  // (25 December 2026) the film layer's twins are this program's own text, read off its function by the name STORY: without it a headset's load
  // alone would stop, and no page would say so
  if (take.includes('loadFilm') && !/^HOST\.register\('[^']*', \(function STORY\(HOST\) \{/m.test(own)) dead.push(`main.js names loadFilm, whose twins read this program's text off STORY, but engine/e1_head.js does not open with HOST.register('@@KEY@@', (function STORY(HOST) { (and engine/e7_app.js end with the line that closes it); ${FILM_HOW}`);
  return dead.concat([...want].filter(([d]) => (!got.has(d) || late(d)) && !new RegExp(`^(?:const|let|var|function) ${d}\\b`, 'm').test(text))
    .map(([d, [n, r]]) => late(d) ? `main.js names ${n}, which reads ${d} as the program starts, but takes ${d} after it (${DECL_HOW[d]})`
      : d === 'SET_ORDER'
      ? `main.js names ${n}, which reads SET_ORDER, but the story declares no SET_ORDER (const SET_ORDER = ['<set>', ...], the sets in the order the story shows them, in engine/e3_story.js: the default engine/e2_scene.js leaves it to the story; tools/engine/SPEC.md, "Defaults")`
      : `main.js names ${n}${r ? ` and its PANES holds a ${r === true ? 'search' : r} row` : ''}, which reads ${d}, but the story ${/^take the part/.test(DECL_HOW[d]) ? `neither takes nor declares ${d}` : `declares no ${d}`} (${DECL_HOW[d]})`));
}
// ---- (F1, 8 December 2026) each pane row's drawing parts, checked at build time
// A num row (a slider) drew on the page and threw only on a headset's panel (numRow is not defined: the default
// e6_panels.js does not take it, the trial of 8 December 2026). ROW_DECL above checks the rows of release 320 by the mere
// key; these are the older kinds, each read as the row it is: the first kind a row gives, in the order renderPane (the
// page) and drawPane (the headset) read them (a seg row with num is the page's slider and none in the headset; a head is
// drawn above any row but a seg row). For each kind, the names each side reads besides the parts every pane takes: a
// part (a name with ~ is that variant: head~2 is the panel's head(), not e6's file head) or a name the story declares
// itself (NUM ...). A name counts when a part the story takes declares it or the story's own text does (a const list's
// second name too). Asked only of a story that takes renderPane (page) or drawPane (xr), as needDecl does
// (F4, 8 December 2026) a toggle row, { toggle: '<field>' }, is drawn as a chips row of one button (paneRows~2 makes it so:
// ctlRow), and a field row, { field: '<field>' }, as the control XDEF gives that field (a num row or a toggle row:
// rowKinds reads XDEF's controls, xdefCtls); both ask for paneRows~2 itself (ROW_VARIANT, rowParts)
export const ROW_NEEDS = {
  page: { chips: ['chip', 'paneItems'], ctl: ['chip', 'paneItems', 'paneCtl', 'ctlOf', 'ctlValue', 'sceneCtl'], stats: ['statsHtml'],
    num: ['numOf', 'NUM', 'sOf'], 'seg+num': ['numOf', 'NUM', 'sOf'], 'title+col': ['inkCol'], toggle: ['chip', 'paneItems', 'TOGGLE', 'xToggle'] },
  xr: { head: ['head~2'], chips: ['flow', 'paneItems'], ctl: ['flow', 'paneItems', 'paneCtl', 'ctlOf', 'ctlValue', 'sceneCtl'], stats: ['stats'],
    num: ['numRow', 'vSlider', 'NUM', 'numOf', 'sOf', 'vOf', 'setNum'], toggle: ['flow', 'paneItems', 'TOGGLE', 'xToggle'] },
};
// (V3, 9 December 2026) the parts whose rows are made as the story runs, so no PANES text holds them (a tab given as a
// function name, PANES = { net: netRows }): the rows each makes, read as if PANES held them (rowsMade), so the build adds
// their drawing parts (rowAdds) and checks them (rowParts) as for written rows. netRows (@netview-pane): its head and chips
// rows, its field rows (a slider, a switch) and its words
export const ROWS_MADE = { netRows: [['head', 'chips'], ['num'], ['toggle'], ['sub']], cellRows: [['head', 'chips'], ['toggle'], ['sub']],
  protRows: [['head', 'chips'], ['num'], ['toggle'], ['sub']], bodyRows: [['head', 'chips'], ['toggle'], ['sub']], zoomRows: [['head', 'chips'], ['num'], ['sub']],
  // (S5) dataRows (@data-pane): the number picked (big, sub), the field picked (title), the fields (head, chips), the sources
  // (head, list: a kind of ROW_DECL's, whose parts rowAdds adds for a made row too) and the about line (note)
  dataRows: [['big'], ['sub'], ['title'], ['head', 'chips'], ['head', 'list'], ['note']] };
const rowsMade = take => Object.keys(ROWS_MADE).filter(n => take.has(n)).flatMap(n => ROWS_MADE[n].map(ks => ({ keys: new Map(ks.map(k => [k, true])) })));
// (F4) the row keys that only the variant paneRows~2 turns into rows the panes draw: a story with such a row takes that part
// itself (paneRows, which every story before F4 takes, declares the same name and leaves them undrawn)
export const ROW_VARIANT = { toggle: 'paneRows~2', field: 'paneRows~2' };
// a row's kind on each side (renderPane's order and drawPane's), from the keys it gives (a toggle row first: it is drawn as
// the chips paneRows~2 gives it)
const PAGE_KINDS = ['toggle', 'search', 'ends', 'chips', 'ctl', 'list', 'seg', 'stats', 'big', 'plot', 'num', 'sub', 'title', 'note', 'html'];
const XR_KINDS = ['toggle', 'search', 'ends', 'chips', 'ctl', 'list', 'stats', 'big', 'plot', 'num', 'sub', 'title', 'note', 'draw'];
const ROW_KEYS = new Set([...PAGE_KINDS, ...XR_KINDS, 'head', 'field']);
// how a story declares a name the row kinds read that is no part (rowParts' message)
const ROW_OWN_HOW = { NUM: 'const NUM = { <key>: { label, min, max, step, col, text: v => words } }', sOf: 'const sOf = (o, v) => the slider\'s place', vOf: 'vOf = (o, s) => the value',
  setNum: 'const setNum = (key, v, ui) => your setter' };
// the rows of a story's PANES: each object literal in its declaration that gives a row kind's key (or head), read off the
// text (tokens: strings, comments and template text skipped): [{ keys: Map(key -> a string value or true) }]. The
// brackets are read as a tree from PANES's own literal (its keys are the tabs) down, and a row ends the walk: nothing
// inside a row is one (a list's items { n, name, note }, a chips row's chips, a draw row's code), nor is an object that
// is a key's value ({ label: { page, xr } }, a table { a: { stats: ... } }) or a name's (const W = { num: 1 }; o = {...}):
// a row stands in a list ([...], rows.push(...), .concat([...]), .map(c => ({ ... }))) or is returned. Rows a function
// outside PANES gives, or a row first kept in a name, are not seen (no fault then, nothing checked: check.mjs --load's
// painting of the headset's panel still meets them; the review of F1, 8 December 2026)
export function paneRowsOf(text) {
  const T = declTokens(text, 'PANES');
  if (!T) return [];
  const top = { keys: null, kids: [] }, st = [top];
  let val = -1;   // (the token after the last key's colon: an object that opens there is that key's value)
  for (let k = 0; k < T.length; k++) {
    const t = T[k], at = st[st.length - 1];
    if (t.t === 'p' && '([{'.includes(t.v)) {
      const n = { keys: t.v === '{' ? new Map() : null, kids: [], value: k === val || isP(T[k - 1], '=') };
      at.kids.push(n); st.push(n); continue;
    }
    if (t.t === 'p' && ')]}'.includes(t.v)) { if (st.length > 1) st.pop(); continue; }
    const name = t.t === 'id' ? t.v : t.t === 'v' && t.s !== undefined ? t.s : null;
    if (at.keys && name !== null && isP(T[k + 1], ':') && (isP(T[k - 1], '{') || isP(T[k - 1], ','))) { const v = T[k + 2]; at.keys.set(name, v && v.t === 'v' && v.s !== undefined ? v.s : true); val = k + 2; }
  }
  const rows = [], isRow = n => !!n.keys && !n.value && [...n.keys.keys()].some(x => ROW_KEYS.has(x));
  const walk = n => { for (const c of n.kids) if (isRow(c)) rows.push({ keys: c.keys }); else walk(c); };
  for (const p of top.kids) walk(p);
  return rows;
}
// the kinds a row is drawn as on each side: { page: [...], xr: [...] } (the names ROW_NEEDS keys). (F4) ctl: XDEF's controls
// (xdefCtls): a field row is read as the row of its field's control, a num or a toggle (none: no kind)
export function rowKinds(r, ctl) {
  let keys = r.keys;
  if (keys.has('field')) {
    const f = keys.get('field'), c = ctl && typeof f === 'string' ? ctl.get(f) : null;
    keys = new Map(keys); keys.delete('field');
    if (c && c.num) keys.set('num', f); else if (c && c.toggle) keys.set('toggle', f);
  }
  const has = k => keys.has(k), only = keys.get('only'), out = { page: [], xr: [] };
  if (only !== 'xr') {
    const k = PAGE_KINDS.find(has);
    if (k === 'chips' && has('ctl')) out.page.push('ctl'); else if (k === 'seg' && has('num')) out.page.push('seg+num'); else if (k === 'title' && has('col')) out.page.push('title+col'); else if (k) out.page.push(k);
  }
  if (only !== 'page' && !has('seg')) {
    const k = XR_KINDS.find(has);
    if (has('head')) out.xr.push('head');
    if (k === 'chips' && has('ctl')) out.xr.push('ctl'); else if (k) out.xr.push(k);
  }
  return out;
}
// the names the program declares at top level: those of the parts its engine files take (groups.mjs engineFile()'s uses)
// and those of its own text (main.js in the new form, its //#use lines left out)
export function declaredNames(files, own) {
  const out = new Set();
  for (const f of files) { const P = parts(f.area); for (const u of f.uses) if (P.has(u.name)) for (const d of topLevel(P.get(u.name))) out.add(d.name); }
  for (const d of topLevel(own.replace(/^\/\/#(?:use|from) .*$/gm, ''), 1)) out.add(d.name);
  return out;
}
// the area whose parts hold a name ('e6_panels' ...), or null (a name the story declares itself)
const partArea = n => ['e1_head', ...ENGINE].find(a => parts(a).has(n)) || null;
// (F2) the parts the build adds (storyFiles): Map(area -> [part names, in the order of tools/engine/<area>.js]), for each
// engine file that is the default's or an //#extend file's. What the rows ask, by the same reading as the checks below:
// each row's kinds (rowKinds) and ROW_NEEDS; ROW_DECL's kinds (list, seg, plot, ends) and a search row (SEARCH_ROW_DECL,
// and what its drawKeyboard reads that is a part: KROWS, xrPickSuggestion) as needDecl finds them; a side only when the
// story takes its pane part (renderPane, drawPane). A name counts as there when the program declares it (a part it takes,
// a variant among them: stats~3 declares stats, or its own text); only parts are added (a name no part declares, NUM,
// matches, is the story's to write), and only to a file the story did not write whole: the page's parts live in
// e4_explore.js (always the story's own), so in practice the headset's, to e6_panels.js and e5_xr.js. own: the engine
// files' text as main.js holds it, the sets left out (storyFiles passes none)
export function rowAdds(own, files) {
  const take = new Set();
  for (const m of own.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) take.add(n);
  const text = own.replace(/^\/\/#use .*$/gm, ''), want = [], ctl = xdefCtls(text);
  for (const [side, pane] of [['page', 'renderPane'], ['xr', 'drawPane']]) {
    if (!take.has(pane)) continue;
    for (const r of paneRowsOf(text).concat(rowsMade(take))) for (const kind of rowKinds(r, ctl)[side]) want.push(...(ROW_NEEDS[side][kind] || []));
    for (const kind in ROW_DECL) if (paneHas(text, [kind]) || rowsMade(take).some(r => r.keys.has(kind))) want.push(...[].concat(ROW_DECL[kind][pane] || []));
    if (paneSearch(text)) for (const n of SEARCH_ROW_DECL[pane]) want.push(n, ...[].concat(NEEDS_DECL[n] || []));
  }
  const out = new Map();
  if (!want.length) return out;
  const have = declaredNames(files, own);
  for (const n of want) {
    const a = partArea(n), f = a && files.find(e => e.area === a);
    if (!f || have.has(n.replace(/~\d+$/, '')) || !(f.isDefault || f.extends)) continue;
    if (!out.has(a)) out.set(a, []);
    if (!out.get(a).includes(n)) out.get(a).push(n);
  }
  for (const [a, L] of out) { const order = [...parts(a).keys()]; L.sort((x, y) => order.indexOf(x) - order.indexOf(y)); }
  return out;
}
// what a story's PANES rows read that the program does not declare: [] or one message an engine file (the //#use line to
// add, the parts of every row kind that need it) and one for the names the story declares itself
export function rowParts(key, own, files) {
  const take = new Set();
  for (const m of own.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) take.add(n);
  const sides = ['page', 'xr'].filter(s => take.has(s === 'page' ? 'renderPane' : 'drawPane'));
  if (!sides.length) return [];
  const rows = paneRowsOf(own.replace(/^\/\/#use .*$/gm, '')).concat(rowsMade(take));
  if (!rows.length) return [];
  const have = declaredNames(files, own), miss = new Map(), ctl = xdefCtls(own.replace(/^\/\/#use .*$/gm, ''));   // (miss: area or '' -> Map(name -> Set of '<kind> row (side)'))
  for (const r of rows) {
    const K = rowKinds(r, ctl);
    for (const s of sides) for (const kind of K[s]) for (const n of (ROW_NEEDS[s][kind] || [])) {
      if (have.has(n.replace(/~\d+$/, ''))) continue;
      const a = partArea(n) || '';
      if (!miss.has(a)) miss.set(a, new Map());
      if (!miss.get(a).has(n)) miss.get(a).set(n, new Set());
      miss.get(a).get(n).add(`${kind.replace('+', ' with ')} row (${s === 'page' ? 'the page\'s pane, renderPane' : 'the headset\'s panel, drawPane'})`);
    }
  }
  const out = [], what = m => [...new Set([...m.values()].flatMap(s => [...s]))].join(', ');
  for (const [a, m] of miss) {
    if (!a) { out.push(`its PANES holds a ${what(m)}, which reads ${[...m.keys()].join(', ')}, but the story declares no ${[...m.keys()].join(' and no ')}: declare ${[...m.keys()].map(n => ROW_OWN_HOW[n] || n).join('; ')} in engine/e4_explore.js (tools/packages/AUTHORING.md, section 5, "A number control: a slider")`); continue; }
    // (F2: a file that is the default's or an //#extend file's got the parts from the build, storyFiles; so this is a
    // file the story holds whole, or e4_explore.js, which is always its own)
    const f = files.find(e => e.area === a), copy = f && !f.isDefault && !f.extends && DEFAULTABLE.includes(a) ? ` (packages/${key} holds its own whole ${a}.js; begun with //#extend, the default's lines left out, it would get such parts from the build: tools/engine/SPEC.md, "Extending a default")` : '';
    out.push(`its PANES holds a ${what(m)}, which draws with ${[...m.keys()].join(' ')}, but the story neither takes nor declares ${m.size > 1 ? 'them' : 'it'}: add the line //#use ${[...m.keys()].join(' ')} to engine/${a}.js${copy} (tools/packages/AUTHORING.md, section 5, the table of the parts each row kind needs)`);
  }
  return out;
}
// ---- (F4, 8 December 2026) each control described once: XDEF's num, toggle and param, read off the text
// A field of XDEF may carry its slider (num: { label, min, max, step, col, text }), its switch (toggle: '<label>', a field
// of the kind 'bool') and its param (param: '<set>_<param>' or a function), each a list, one a field, in an entry of
// several fields (tools/engine/SPEC.md, "Each control described once"). The build reads them off the text as it reads the
// state's shape (nothing is run): Map(field -> { kind, num, toggle, param }), each of the three true where the field's
// entry gives it (a value that is no list stands for each field of the entry alike; null or undefined in a list: none),
// toggle its words where written as a string, tkey the key of the story's words where its words are T('<key>') (a
// function, () => T('x.core'): T1's fix round); null where the story has no XDEF
export function xdefCtls(text) {
  const T = declTokens(text, 'XDEF');
  if (!T) return null;
  const out = new Map(), entries = keysAt(T, 1), inner = keysAt(T, 2);
  const none = x => !x || (x.t === 'id' && (x.v === 'null' || x.v === 'undefined'));
  // (a list's items from its [ at a: the first token of each, null for an empty one)
  const items = a => {
    const L = [];
    let first = null, d = 0;
    for (let k = a + 1; k < T.length; k++) {
      const x = T[k];
      if (d === 0 && isP(x, ']')) { L.push(first); break; }
      if (d === 0 && isP(x, ',')) { L.push(first); first = null; continue; }
      if (first === null) first = x;
      if (x.t === 'p') { if ('([{'.includes(x.v)) d++; else if (')]}'.includes(x.v)) d--; }
    }
    return L;
  };
  entries.forEach((e, j) => {
    const names = e.key.trim().split(/\s+/), end = j + 1 < entries.length ? entries[j + 1].i : T.length;
    const val = key => { const x = inner.find(y => y.key === key && y.i > e.i && y.i < end); if (!x) return names.map(() => null); const v = T[x.at]; return isP(v, '[') ? items(x.at) : names.map(() => v); };
    const kd = val('kind'), nm = val('num'), tg = val('toggle'), pm = val('param');
    // (F8: the params a param names, read off its text: a string's, or the <set>_<param> names a function's text holds, its
    // keys among them; null for a list, one a field, which is not read)
    const px = inner.find(y => y.key === 'param' && y.i > e.i && y.i < end);
    let pn = null;
    if (px && !isP(T[px.at], '[')) {
      pn = [];
      for (let k = px.at, d = 0; k < end; k++) {
        const x = T[k];
        if (x.t === 'p') { if ('([{'.includes(x.v)) d++; else if (')]}'.includes(x.v)) { if (d === 0) break; d--; } else if (x.v === ',' && d === 0) break; continue; }
        const w = x.t === 'id' ? x.v : x.s;
        if (typeof w === 'string' && /^[a-z][a-z0-9]*_\w+$/.test(w) && !pn.includes(w)) pn.push(w);
      }
    }
    // (T1's fix round: a toggle's words given as the story's, () => T('<key>'): the first T('<string>') in its value)
    const tkey = x => {
      if (none(x) || x.s !== undefined) return null;
      for (let k = T.indexOf(x), d = 0; k >= 0 && k < end; k++) {
        const y = T[k];
        if (y.t === 'id' && y.v === 'T' && isP(T[k + 1], '(') && T[k + 2] && T[k + 2].s !== undefined && !(T[k - 1] && isP(T[k - 1], '.'))) return T[k + 2].s;
        if (y.t === 'p') { if ('([{'.includes(y.v)) d++; else if (')]}'.includes(y.v)) { if (d === 0) break; d--; } else if (y.v === ',' && d === 0) break; }
      }
      return null;
    };
    names.forEach((n, i) => out.set(n, { kind: kd[i] && kd[i].s !== undefined ? kd[i].s : null, num: !none(nm[i]), toggle: none(tg[i]) ? false : tg[i].s !== undefined ? tg[i].s : true, tkey: tkey(tg[i]), param: !none(pm[i]), params: pn }));
  });
  return out;
}
// the settings that belong to the device (AGENTS.md, "The shell and stories"; tools/packages/AUTHORING.md, section 6), as
// a switch's words would name them: a toggle so named is warned of (a story never repeats one in its state)
const DEVICE_WORDS = /^(?:show\s+)?(?:labels?|cards?|free moving|subtitles?|sound(?: effects)?|narration|panels?|frame rate|refresh rate|automatic quality|occlusion|smooth edges|moving with the sticks|stick moving|menu sharing|my body|bodies|talk)$/i;
// what XDEF's controls ask of the program: [] or one message each. A slider in XDEF (num) is read only by the part NUM (a
// NUM of the story's own leaves it unread), and a room's value is checked against its ends only by xOk~2; a param is
// carried only by xParams, which exploreTargets~2 calls (exploreTargets, F3's, does not); a field or toggle row is drawn
// only by paneRows~2 (ROW_VARIANT). A num needs a number ('int' or 'num'), a toggle a 'bool'; a field row names a field
// whose entry gives num or toggle, a toggle row one that gives toggle. own: main.js in the new form (its //#use lines)
export function ctlFaults(own) {
  const take = new Set(), out = [];
  for (const m of own.matchAll(/^\/\/#use (.+)$/gm)) for (const n of m[1].trim().split(/\s+/)) take.add(n);
  const text = own.replace(/^\/\/#use .*$/gm, ''), ctl = xdefCtls(text) || new Map(), F = [...ctl], with_ = k => F.filter(([, c]) => c[k]).map(([n]) => n);
  const nums = with_('num'), togs = with_('toggle'), pars = with_('param'), and = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
  for (const [n, c] of F) {
    if (c.num && c.kind && !/^(?:int|num)(?:\|null)?$/.test(c.kind)) out.push(`XDEF's ${n} gives a num (a slider) but its kind is '${c.kind}': a slider's field is a number, 'int' or 'num' (tools/engine/SPEC.md, "Each control described once")`);
    if (c.toggle && c.kind && c.kind !== 'bool') out.push(`XDEF's ${n} gives a toggle (a switch) but its kind is '${c.kind}': a switch's field is 'bool' (tools/engine/SPEC.md, "Each control described once")`);
  }
  const need = (names, what, part, instead) => { if (names.length && !take.has(part)) out.push(`XDEF's ${and(names)} ${names.length > 1 ? 'give' : 'gives'} ${what}, which ${part} reads, but the story does not take ${part}${instead && take.has(instead) ? ` (it takes ${instead}, which leaves it unread)` : ''}: //#use ${part} in engine/e4_explore.js (@explore-std holds it; tools/engine/SPEC.md, "Each control described once")`); };
  need(nums, 'a num (a slider)', 'NUM');
  if (nums.length && take.has('xApply')) need(nums, 'a num, whose ends a room\'s value is checked against', 'xOk~2', 'xOk');
  need(togs, 'a toggle (a switch)', 'TOGGLE');
  need(pars, 'a param', 'xParams');
  if (pars.length && take.has('exploreTargets')) out.push(`XDEF's ${and(pars)} ${pars.length > 1 ? 'give' : 'gives'} a param, which exploreTargets~2 carries (xParams), but the story takes exploreTargets, which does not: take exploreTargets~2 in its place (engine/e4_explore.js; @explore-std holds it)`);
  for (const r of paneRowsOf(text)) {
    for (const k of Object.keys(ROW_VARIANT)) if (r.keys.has(k) && !take.has(ROW_VARIANT[k])) out.push(`its PANES holds a ${k} row, which only ${ROW_VARIANT[k]} turns into a row the panes draw: take ${ROW_VARIANT[k]} in place of ${ROW_VARIANT[k].replace(/~\d+$/, '')} (engine/e4_explore.js; @explore-std holds it)`);
    const f = r.keys.get('field'), t = r.keys.get('toggle');
    if (r.keys.has('field') && !(typeof f === 'string' && ctl.has(f) && (ctl.get(f).num || ctl.get(f).toggle))) out.push(`its PANES holds a row { field: ${typeof f === 'string' ? `'${f}'` : '...'} }, but XDEF gives ${typeof f === 'string' ? `${f}` : 'it'} no num and no toggle${typeof f === 'string' ? '' : ' (write the field\'s name as a string)'}: a field row draws the control XDEF describes (tools/engine/SPEC.md, "Each control described once")`);
    if (r.keys.has('toggle') && !(typeof t === 'string' && ctl.has(t) && ctl.get(t).toggle)) out.push(`its PANES holds a row { toggle: ${typeof t === 'string' ? `'${t}'` : '...'} }, but XDEF gives ${typeof t === 'string' ? t : 'it'} no toggle: write toggle: '<its words>' in its entry (tools/engine/SPEC.md, "Each control described once")`);
  }
  return [...new Set(out)];
}
// (F4) a switch whose words name a setting that belongs to the device: [] or a warning each (not a failure: a story may
// show a choice of its own under such words, but it says so). words: the story's words (src/text.json's data, T1), by
// which a switch named () => T('<key>') is read in each of its languages
export function ctlWarnings(own, words) {
  const ctl = xdefCtls(own.replace(/^\/\/#use .*$/gm, '')) || new Map(), out = [];
  const said = c => (typeof c.toggle === 'string' ? [c.toggle] : c.tkey && words && words.strings && Object.prototype.hasOwnProperty.call(words.strings, c.tkey)
    ? (words.langs || []).map(l => words.strings[c.tkey][l]).filter(w => typeof w === 'string') : []);
  for (const [n, c] of ctl) {
    const w = said(c).find(x => DEVICE_WORDS.test(x.trim()));
    if (w !== undefined) out.push(`XDEF's ${n} is a switch named '${w}'${typeof c.toggle === 'string' ? '' : ` (T('${c.tkey}'), src/text.json)`}, which reads as a setting that belongs to the device (each person's own, never in a story's state): name what the story itself shows, or leave it to the headset's settings (tools/packages/AUTHORING.md, section 6, "Settings that belong to the device")`);
  }
  // (F8, 9 December 2026) a param of a set that is no scene of explore mode: explore mode shows the scene's set alone (its
  // <set>_a 1, every other set's 0: exploreTargets), so a field driving such a set's param draws nothing unless the field,
  // or the story's exploreMore, brings that set's fade in too (a trial's switch read "on" and drew nothing, and every check
  // passed). Read off the text: SCENES written out as strings, the sets as SETS.<name> =, exploreMore's text
  const text = own.replace(/^\/\/#use .*$/gm, ''), S = declTokens(text, 'SCENES'), sets = new Set([...text.matchAll(/^SETS\.([a-z][a-z0-9]*) = /gm)].map(m => m[1]));
  let scenes = S ? [] : null;
  if (S) for (let k = 1, d = 1; k < S.length; k++) {
    const x = S[k];
    if (x.t !== 'p') continue;
    if ('([{'.includes(x.v)) { d++; if (d === 2 && x.v === '[') { const y = S[k + 1]; if (y && y.s !== undefined) scenes.push(y.s); else { scenes = null; break; } } }
    else if (')]}'.includes(x.v)) d--;
  }
  const more = new Set(), E = /(?:^|\n)(?:function exploreMore\b|(?:const|let|var) exploreMore = )/.exec(text);
  if (E) {
    const Tm = tokens(text.slice(E.index));
    for (let k = 0, d = 0, open = false; k < Tm.length; k++) {
      const x = Tm[k];
      if (x.t === 'p') { if ('([{'.includes(x.v)) { d++; if (x.v === '{') open = true; } else if (')]}'.includes(x.v) && --d === 0 && open) break; continue; }
      const w = x.t === 'id' ? x.v : x.s;
      if (typeof w === 'string') more.add(w);
    }
  }
  if (scenes) for (const [n, c] of ctl) {
    if (!c.params) continue;
    const off = [...new Set(c.params.map(p => p.split('_')[0]))].filter(k => sets.has(k) && !scenes.includes(k) && !c.params.includes(k + '_a') && !more.has(k + '_a') && !text.includes('\nSETS.' + k + '.world = '));   // (.world: a level of the one way of the view, which says itself when it shows)
    for (const k of off) {
      const ps = c.params.filter(p => p.startsWith(k + '_'));
      out.push(`XDEF's ${n} drives ${ps.join(' and ')} in explore mode, but ${k} is no scene there (SCENES), so its fade ${k}_a stays 0 and nothing of it is drawn: drive ${k}_a with it (param: v => ({ ${k}_a: v ? 1 : 0, ${ps[0]}: v ? 1 : 0 })), or set it in exploreMore(tg, c) (tools/packages/AUTHORING.md, section 5, "A slider or a switch")`);
    }
  }
  return out;
}
// ---- (F3, 8 December 2026) one list of sets
// The sets a story's build names, in that order (each SETS.<name> = of its files: setNames), are its SET_ORDER, the order
// the story shows them in: the build pastes const SET_ORDER = [...] after the sets (and the timeline), unless the story's
// engine files or its sets declare one of their own (every story built before F3 but airports: a set it never shows, or
// one shown in another order, stays the story's to say). So a story names its sets once, in src/build.mjs's list. Its
// SCENES (each a set explore mode shows: engine/e4_explore.js) may then name only those sets (orderFaults)
export const ORDER_NOTE = '// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")';
// (read as the program's tokens, as setList reads the sets: a declaration with const, let or var at any indent, or a
// further name of such a list, `, SET_ORDER =`; a comment or a string that names it is none)
export function declaresOrder(text) {
  if (!text.includes('SET_ORDER')) return false;
  const T = tokens(text), p = (x, v) => x && x.t === 'p' && x.v === v;
  return T.some((x, k) => x.t === 'id' && x.v === 'SET_ORDER' && k > 0
    && ((T[k - 1].t === 'id' && /^(?:const|let|var)$/.test(T[k - 1].v)) || (p(T[k - 1], ',') && p(T[k + 1], '=') && !p(T[k + 2], '='))));
}
// the sets' text with the SET_ORDER line, where neither the story's engine files (text: their own text) nor the sets declare one
export function withOrder(sets, text) {
  if (declaresOrder(text) || declaresOrder(sets)) return sets;
  return sets + `${ORDER_NOTE}\nconst SET_ORDER = [${setNames(sets).map(n => `'${n}'`).join(', ')}];\n\n`;
}
// SCENES as the story's engine files declare it (const, let or var), read as the program's tokens, never a line's text (an
// entry over several lines, a comment after the list, words holding brackets or quotes all read right): null where none
// is declared, else { list: false } where it is no list written out ([...]), else { list: true, names: the set's name of
// each entry written ['<set>', ...] with a quoted string, odd: the places (1 on) of the entries that are not (a spread,
// a name from a variable or a template string), which the build cannot check }
export function sceneList(own) {
  if (!own.includes('SCENES')) return null;
  const T = tokens(own), p = (x, v) => x && x.t === 'p' && x.v === v;
  const k = T.findIndex((x, k) => x.t === 'id' && x.v === 'SCENES' && k > 0 && T[k - 1].t === 'id' && /^(?:const|let|var)$/.test(T[k - 1].v) && p(T[k + 1], '=') && !p(T[k + 2], '='));
  if (k < 0) return null;
  if (!p(T[k + 2], '[')) return { list: false, names: [], odd: [] };
  const names = [], odd = [];
  let d = 1, start = true;
  for (let j = k + 3; j < T.length && d > 0; j++) {
    const x = T[j], y = T[j + 1];
    if (start && d === 1 && !p(x, ']')) {
      if (p(x, '[') && y && y.t === 'v' && typeof y.s === 'string') names.push(y.s); else odd.push(names.length + odd.length + 1);
    }
    start = false;
    if (x.t === 'p') { if ('([{'.includes(x.v)) d++; else if (')]}'.includes(x.v)) d--; else if (x.v === ',' && d === 1) start = true; }
  }
  return { list: true, names, odd };
}
// each scene of the story's SCENES that is no set of the build's list (names): [] or one message a scene
export function orderFaults(own, names) {
  const S = sceneList(own);
  return !S ? [] : S.names.filter(k => !names.includes(k)).map(k => `SCENES names ${k}, which is no set of the build's list (${names.join(' ') || 'none'}): each scene is a set explore mode shows, sets/${k}.js defining SETS.${k} and named in src/build.mjs's list (tools/engine/SPEC.md, "One list of sets")`);
}
// what the build says but does not refuse, where it writes SET_ORDER (names: the build's list): a SCENES it cannot read
// whole (those entries go unchecked), and a first scene that is not the list's first set, which explore mode opens on (the
// part X: scene SET_ORDER[0])
export function orderWarnings(own, names) {
  const S = sceneList(own), out = [];
  if (!S) return out;
  if (!S.list) out.push('SCENES is not written as a list ([[\'<set>\', ...], ...]): its scenes are not checked against the build\'s list of sets (tools/engine/SPEC.md, "One list of sets")');
  if (S.odd.length) out.push(`SCENES' entr${S.odd.length > 1 ? 'ies' : 'y'} ${S.odd.join(', ')} ${S.odd.length > 1 ? 'are' : 'is'} not written ['<set>', ...] with the set's name in quotes: not checked against the build's list of sets (tools/engine/SPEC.md, "One list of sets")`);
  if (S.list && S.odd[0] !== 1 && S.names.length && names.length && S.names[0] !== names[0]) out.push(`explore mode opens on the first set of src/build.mjs's list, ${names[0]} (X: scene SET_ORDER[0]), which is not SCENES' first, ${S.names[0]}: list ${S.names[0]} first among the sets in build.mjs, or declare the story's own SET_ORDER (tools/engine/SPEC.md, "One list of sets")`);
  return out;
}
// ---- (the second modularity review, row 1) a network made from a seed: its recipe and the layout numbers the timeline gives
// netGen holds each option within its range without a word (n: -5 made 4 nodes, while the words quoting the recipe said -5),
// leaves out an option it does not know (colour), and the set draws a layout number past the recipe's list as another
// (net_lb: 7 of three layouts): the build refuses each, naming the file, the field and the fix, and writes nothing. The
// recipe is the gen of the options a set gives netSet (netSet(K, NET, '<k>'): NET's gen, engine/e2_scene.js; or an object
// written in the call, netSet(K, { gen: ... }, '<k>')), read by running it in a vm with each file of src/sets/ that
// declares a name it needs (as the story's src/test-data.mjs reads it; a global such as Object, Math or JSON is the vm's
// own). A recipe the build cannot read so, a netSet call of another shape, and a story that makes a network with netGen
// but calls no netSet are said, their values not checked (the review of row 1: they passed without a word). The ranges
// are netGen's own (tools/nets/SPEC.md, "netGen")
const NET_OPTS = ['kind', 'n', 'k', 'p', 'groups', 'out', 'seed', 'layouts', 'labels', 'name', 'group', 'rounds', 'balls'];
const NET_RANGE = { n: [4, 10000, true], k: [1, 32, true], p: [0, 1, false], groups: [1, 12, true], out: [0, 1, false], rounds: [0, 1000, true] };
const shown = v => (v === undefined ? 'undefined' : typeof v === 'function' ? 'a function' : JSON.stringify(v));
// the text of a field's value in an object literal, from just after its { to the comma or } that ends it (null: none)
export function fieldText(t, i, field) {
  let depth = 0, start = -1;
  for (; i < t.length; i++) {
    const c = t[i];
    if (c === '/' && t[i + 1] === '/') { i = t.indexOf('\n', i); if (i < 0) return null; continue; }
    if (c === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i + 2) + 1; if (i <= 0) return null; continue; }
    if (c === '"' || c === "'" || c === '`') { for (i++; i < t.length && t[i] !== c; i++) if (t[i] === '\\') i++; continue; }
    if (start < 0 && !depth && /[{,\s]/.test(t[i - 1]) && t.startsWith(field, i)) {
      const m = /^\s*:/.exec(t.slice(i + field.length, i + field.length + 20));
      if (m) { start = i + field.length + m[0].length; i = start - 1; continue; }
    }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) { if (!depth) return start >= 0 ? t.slice(start, i).trim() : null; depth--; }
    else if (c === ',' && !depth && start >= 0) return t.slice(start, i).trim();
  }
  return null;
}
// what is wrong with a recipe (netGen's options): one line a field, each with what netGen would do and the fix
export function recipeFaults(g) {
  if (!g || typeof g !== 'object' || Array.isArray(g)) return [`it is ${shown(g)}, not netGen's options ({ kind, n, k, seed, layouts, ... })`];
  const out = [], O = netGen.opts(g), n = x => x.toLocaleString('en-GB');
  for (const f of Object.keys(g)) if (!NET_OPTS.includes(f)) out.push(`${f}: no option of netGen, which leaves it out without a word: spell it as one of ${NET_OPTS.join(', ')}, or take it away`);
  if ('kind' in g && !netGen.KINDS.includes(g.kind)) out.push(`kind is ${shown(g.kind)}: one of ${netGen.KINDS.join(', ')} (netGen would make a ${O.kind})`);
  for (const [f, [lo, hi, whole]] of Object.entries(NET_RANGE)) {
    const v = g[f];
    if (f in g && !(typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi && (!whole || Number.isInteger(v))))
      out.push(`${f} is ${shown(v)}: ${whole ? 'a whole number' : 'a number'} from ${n(lo)} to ${n(hi)} (netGen would take ${O[f]}${f === 'n' ? ', while the story\'s words, made from the recipe, would quote ' + shown(v) : ''})`);
  }
  if ('seed' in g && !Number.isInteger(g.seed)) out.push(`seed is ${shown(g.seed)}: a whole number (netGen would take 1)`);
  if ('layouts' in g) {
    const L = g.layouts, bad = Array.isArray(L) ? L.filter((l, i) => !netGen.LAYS.includes(l) || L.indexOf(l) !== i) : null;
    if (!Array.isArray(L) || !L.length || bad.length) out.push(`layouts is ${shown(L)}: a list of names among ${netGen.LAYS.join(', ')}, each once (netGen would take ${O.layouts.join(', ')}${bad && bad.length ? `, leaving out ${bad.map(shown).join(', ')}` : ''})`);
  }
  if ('labels' in g) {
    const L = g.labels;
    if (!L || typeof L !== 'object' || Array.isArray(L)) out.push(`labels is ${shown(L)}: { <layout>: the name a pane shows }`);
    else for (const k of Object.keys(L)) if (!O.layouts.includes(k)) out.push(`labels names ${k}, which is no layout of this network (${O.layouts.join(', ')}): name one of them, or add it to layouts`);
  }
  if ('balls' in g && typeof g.balls !== 'boolean') out.push(`balls is ${shown(g.balls)}: true or false`);
  for (const f of ['name', 'group']) if (f in g && typeof g[f] !== 'function') out.push(`${f} is ${shown(g[f])}: a function (${f === 'name' ? 'i -> node i\'s name' : 'g -> group g\'s name'})`);
  return out;
}
// a text with its comments blanked, strings and template literals kept (an index means the same in both: a call is never
// looked for in a comment)
function codeOf(t) {
  let out = '';
  for (let i = 0; i < t.length;) {
    const c = t[i];
    if (c === '/' && t[i + 1] === '/') { const e = t.indexOf('\n', i), s = e < 0 ? t.length : e; out += ' '.repeat(s - i); i = s; continue; }
    if (c === '/' && t[i + 1] === '*') { const e = t.indexOf('*/', i + 2), s = e < 0 ? t.length : e + 2; out += t.slice(i, s).replace(/[^\n]/g, ' '); i = s; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1; for (; j < t.length && t[j] !== c; j++) if (t[j] === '\\') j++; out += t.slice(i, j + 1); i = j + 1; continue; }
    out += c; i++;
  }
  return out;
}
// (26 December 2026) what a story's own files take from its script by name (sets/way.js, written by tools/story/score.mjs): a mark
// or a stop the script gives no more, or a line of the panel panelSays speaks of, would only say undefined, somewhere in the engine
export function scriptFaults(src, words) {
  const read = f => { try { return fs.readFileSync(path.join(src, f), 'utf8'); } catch (e) { return ''; } }, way = read('sets/way.js'), out = [];
  if (!way.startsWith('// Written by node tools/story/score.mjs')) return out;
  const given = n => { const m = way.match(new RegExp(`^const ${n} = (\\{.*\\});$`, 'm')); return m ? JSON.parse(m[1]) : {}; }, G = { MARK: given('MARK'), STOPS: given('STOPS') };
  for (const d of ['sets', 'engine']) for (const f of fs.existsSync(path.join(src, d)) ? fs.readdirSync(path.join(src, d)).sort() : []) if (f.endsWith('.js') && f !== 'way.js')
    codeOf(read(`${d}/${f}`)).split('\n').forEach((l, i) => { for (const m of l.matchAll(/(?<![\w.$])(MARK|STOPS)\.(\w+)/g)) if (!(m[2] in G[m[1]])) out.push(`src/${d}/${f}:${i + 1} goes by ${m[0]}, but src/script.mjs gives no ${m[1] === 'MARK' ? 'mark' : 'stop'} of that name (it has: ${Object.keys(G[m[1]]).join(', ') || 'none'})`); });
  const says = (codeOf(read('engine/e3_story.js')).match(/\bpanelSays\b[^]*?(?=\n(?:function|const|let|\/\/#)|$)/) || [''])[0];
  if (words) for (const m of says.matchAll(/'([a-z][\w-]*\.[\w-]+)'/g)) if (!words.strings[m[1]]) out.push(`src/engine/e3_story.js: panelSays speaks of the line ${m[1]}, which src/script.mjs does not have`);
  return out;
}
// the arguments of a call, from just after its (: [[from, to], ...] (empty for none), or null where its ) is not found
export function callArgs(t, i) {
  const out = [];
  let depth = 0, from = i;
  for (; i < t.length; i++) {
    const c = t[i];
    if (c === '"' || c === "'" || c === '`') { for (i++; i < t.length && t[i] !== c; i++) if (t[i] === '\\') i++; continue; }
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) { if (depth) { depth--; continue; } if (out.length || t.slice(from, i).trim()) out.push([from, i]); return out; }
    else if (c === ',' && !depth) { out.push([from, i]); from = i + 1; }
  }
  return null;
}
// each network set's recipe and the layout numbers the timeline gives it: { out: [one message a file], warn: [...] }
export function netFaults(src, own, tld) {
  const out = [], warn = [], seen = new Set(), tlBad = [], code = codeOf(own);
  const dir = path.join(src, 'sets'), setFiles = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort() : [];
  const read = f => fs.readFileSync(path.join(dir, f), 'utf8'), esc = n => n.replace(/\$/g, '\\$');
  const declaring = id => setFiles.find(f => new RegExp(`^(?:const|let|var|function|class)\\s+${esc(id)}(?![\\w$])`, 'm').test(read(f)));
  const call = A => { const t = `netSet(${A.map(([a, b]) => code.slice(a, b).trim()).join(', ').replace(/\s+/g, ' ')})`; return t.length > 120 ? t.slice(0, 116) + ' ...' : t; };
  let calls = 0;
  for (const m of code.matchAll(/(?<![\w$.])netSet\s*\(/g)) {
    if (/\bfunction\s*$/.test(code.slice(Math.max(0, m.index - 20), m.index))) continue;   // (a netSet the story declares itself)
    calls++;
    const A = callArgs(code, m.index + m[0].length), arg = A ? A.map(([a, b]) => code.slice(a, b).trim()) : null;
    const named = arg && arg.length === 3 ? /^(['"])([A-Za-z_$][\w$]*)\1$/.exec(arg[2]) : null;
    if (!arg || arg.length < 2 || arg.length > 3 || (arg.length === 3 && !named)) {
      warn.push(`${A ? call(A) : 'a netSet call whose ) is not found'}: the build reads a network's recipe only from netSet(K, <options>) or netSet(K, <options>, '<name>'), so this network's is not checked`);
      continue;
    }
    const k = named ? named[2] : 'net';
    if (seen.has(k)) continue;
    seen.add(k);
    // the options: a constant of the story's code (const NET = { gen: ... }), or an object written in the call
    let expr = null;
    if (/^[A-Za-z_$][\w$]*$/.test(arg[1])) {
      const d = new RegExp(`(?<![\\w$])(?:const|let|var)\\s+${esc(arg[1])}\\s*=\\s*\\{`).exec(code);
      expr = d ? fieldText(code, d.index + d[0].length, 'gen') : null;
      if (!expr) { warn.push(`the network ${k} (netSet's options ${arg[1]}): no gen found in ${d ? `${arg[1]}'s object` : `a const ${arg[1]} = { ... } of the story's code`}, so its recipe is not checked`); continue; }
    } else if (arg[1].startsWith('{')) {
      expr = fieldText(code, A[1][0] + code.slice(A[1][0], A[1][1]).indexOf('{') + 1, 'gen');
      if (!expr) { warn.push(`the network ${k} (${call(A)}): no gen found in the options written in the call, so its recipe is not checked`); continue; }
    } else {
      warn.push(`the network ${k} (${call(A)}): its options are neither a constant's name nor an object written in the call, so its recipe is not checked`);
      continue;
    }
    // (run in a vm: the expression alone, and each file of src/sets/ that declares a name it is missing put before the
    // ones that need it, until it runs or a name is declared in none)
    const need = [];
    let g, why = '';
    for (;;) {
      try { const box = {}; vm.runInNewContext(`${need.map(read).join('\n;\n')}\n;this.__gen = (${expr});`, box, { filename: need.length ? `src/sets/${need[0]}` : 'gen', timeout: 5000 }); g = box.__gen; break; }
      catch (e) {
        const miss = e && e.name === 'ReferenceError' ? /^([A-Za-z_$][\w$]*) is not defined$/.exec(e.message) : null, f = miss ? declaring(miss[1]) : null;
        if (f && !need.includes(f)) { need.unshift(f); continue; }
        why = miss && !f ? `${miss[1]} is declared in no file of src/sets/` : String(e && e.message).split('\n')[0];
        break;
      }
    }
    const file = need.map(f => `src/sets/${f}`).join(', ');
    if (why) { warn.push(`the network ${k}'s recipe, ${expr.replace(/\s+/g, ' ')}${file ? ` (${file})` : ''}, could not be read here (${why}), so it is not checked`); continue; }
    const rf = recipeFaults(g);
    if (rf.length) { out.push(`${file || 'the story\'s own code'}: ${expr.replace(/\s+/g, ' ')}, the recipe of the network ${k} (netGen's options; tools/nets/SPEC.md, "netGen"):\n${rf.map(r => '  ' + r).join('\n')}`); continue; }
    // the layout numbers the timeline gives <k>_la and <k>_lb (step params: start, and the values of its events), each a
    // whole number below the recipe's count of layouts ($names, the story's own values, are not known here)
    const L = netGen.opts(g).layouts, list = L.map((l, i) => `${i} ${l}`).join(', ');
    const look = (p, v, at) => {
      if (typeof v !== 'number') return;
      if (!Number.isInteger(v) || v < 0 || v >= L.length) tlBad.push(`${at} is ${v}, but the network ${k} has ${L.length} layout${L.length === 1 ? '' : 's'} (${list}: ${file ? `${file}, ` : ''}${expr.replace(/\s+/g, ' ')}'s layouts): a whole number from 0 to ${L.length - 1}, or add the layout to the recipe`);
    };
    if (tld && tld.start && typeof tld.start === 'object') for (const p of [k + '_la', k + '_lb']) if (p in tld.start) look(p, tld.start[p], `start.${p}`);
    if (tld && Array.isArray(tld.ev)) tld.ev.forEach((e, i) => {
      if (!e || ![k + '_la', k + '_lb'].includes(e.on)) return;
      for (const f of ['from', 'to', 'v']) if (f in e) look(e.on, e[f], `ev[${i}] (${e.what} ${e.on} at ${e.t} s).${f}`);
    });
  }
  // (a network made with netGen, the head's part or a call of it, and no netSet call at all: nothing above read its recipe)
  if (!calls && (/^\/\/#use\b[^\n]*(?<![\w$@-])netGen(?![\w$])/m.test(own) || /(?<![\w$.])netGen\s*[.(]/.test(code)))
    warn.push('the story makes a network with netGen but calls no netSet, so no recipe of its is checked (the build reads the gen of the options a set gives netSet(K, <options>, \'<name>\'): tools/engine/SPEC.md, "Network stories (V3)")');
  if (tlBad.length) out.push(`src/timeline.json:\n${tlBad.map(r => '  ' + r).join('\n')}`);
  return { out, warn };
}
// (the second modularity review, row 1: build.mjs --chek wrote main.js, a misspelt flag read by nothing) the build's flags
// declared once (tools/lib/args.mjs): one unknown, or --root without its folder, prints the usage and exits 2 before
// anything is read or written. --full and --sets take their file as the argument after them (none: their default); --root
// is read by the package's own build.mjs, which hands every argument on: as the argument after it alone (it finds the
// app's folder by it before it can import this file), so --root=<dir>, which it would leave unread and build with the
// folder it is in, is refused (separate; the review of row 1). A build.mjs that reads flags of its own, or writes before it
// calls build(), declares them and calls buildFlags first (pass, dive and zoom: --harness, --out; one it reads itself as
// the argument after it, separate: true)
export const BUILD_FLAGS = {
  check: { type: 'boolean', help: 'exits 1 if main.js is out of date (or the proof fails); writes nothing' },
  full: { type: 'boolean', help: '[<file>]: writes the whole program there (- : the standard output; none: full.js), not main.js' },
  sets: { type: 'boolean', help: '[<file>]: writes the set program for the set harness there (none: src/shots/set-program.js), not main.js' },
  list: { type: 'boolean', help: 'with --sets: prints the story\'s sets and writes nothing' },
  uses: { type: 'boolean', help: 'prints what the build takes from other stories (JSON, one line) and writes nothing' },
  root: { type: 'string', value: '<dir>', separate: true, help: 'the app\'s folder, when this one is not inside it' },
};
export function buildFlags(src, args, more = {}) {
  if (String(src).startsWith('file:')) src = path.dirname(fileURLToPath(src));
  const show = /[\\/]packages[\\/]([^\\/]+)[\\/]src$/.exec(src), tool = show ? `packages/${show[1]}/src/build.mjs` : '<the package>/src/build.mjs';
  return parseFlags({ tool, usage: `node ${tool} [--check | --full [<file>] | --sets [<file>] [--list] | --uses] [--root <dir>]${Object.keys(more).map(k => ` [--${k}${more[k].type === 'boolean' ? '' : ` ${more[k].value || '<value>'}`}]`).join('')}`,
    about: 'with no flag: writes main.js (and src/program.json, src/shape.json when they changed)', flags: { ...BUILD_FLAGS, ...more }, positionals: '[<file>]' }, args);
}
// a build's end: write, --check or --full, as the usage above says
// (slim, 23 December 2026: the story's own text written without its comments and its needless white space, tools/engine/slim.mjs,
// for a program so long that a headset loses frames taking it in; every check here reads the full text, and what is written is
// put together, compared and compiled as any other. Only a story whose build asks for it: dive3)
// (slices, 26 December 2026: each set of the list written in short pieces for the load, tools/engine/slices.mjs: true, or its
// options as an object. A set given as text is taken as it is, and --sets, the tools' set program, builds a set in one go)
export function build({ src, sets, engine = ENGINE, args = process.argv.slice(2), slim = false, slices = false }) {
  if (String(src).startsWith('file:')) src = path.dirname(fileURLToPath(src));   // (src: the build's folder, or its import.meta.url)
  buildFlags(src, args);
  // (a warning never goes into the program itself: with --full - the standard output is the program, 25 December 2026)
  const warn = args[args.indexOf('--full') + 1] === '-' && args.includes('--full') ? console.error : console.log;
  const { pkg, key, sj, late } = storyOf(src);
  if (slices && !Array.isArray(sets)) fail(`packages/${key}: slices cuts the sets of a list, one by one, and sets is not a list here: say sets: ['ring', 'path'] in build.mjs, or leave slices out`);
  if (slices && !args.includes('--sets')) sets = sets.map(s => {
    if (s && typeof s === 'object' && typeof s.text === 'string') return s;
    try { return { text: cutSets(setsText(src, [s]), slices === true ? {} : slices) }; } catch (e) { return fail(`packages/${key}: ${typeof s === 'string' ? s : s.use}: ${e.message}`); }
  });
  if (Array.isArray(sets)) sets = setsText(src, sets);
  // (slice P1-9, step 16: the timeline as data, src/timeline.json, pasted after the sets as const TIMELINE with its
  // fingerprint; a file with a fault fails every build, naming each)
  let tl = null;
  try { tl = readTimeline(src); } catch (e) { fail(`packages/${key}: ${e.message}`); }
  if (tl) sets += pasteText(tl.data);
  // (T1, 9 December 2026: the story's words, src/text.json, pasted after the timeline as const TEXT; a file with a fault, a
  // key without one of the story's languages among them, fails every build, naming each)
  let tx = null;
  try { tx = readWords(src); } catch (e) { fail(`packages/${key}: ${e.message}`); }
  if (tx) { sets += pasteWords(tx.data); for (const w of tx.warn) warn(`warning: packages/${key}: src/text.json: ${w}`); }
  // (--uses: what this build takes from other stories, as JSON on one line, and nothing written: tools/engine/uses.mjs)
  if (args.includes('--uses')) {
    const own = USED.filter(u => u.key === key);
    if (own.length) fail(`packages/${key}: the build takes its own ${own.map(u => u.set).join(' ')} as a use: name a set of its own without the key`);
    writeOut(JSON.stringify({ key, uses: USED }) + '\n');
    process.exit(0);
  }
  if (USED.some(u => u.key === key)) fail(`packages/${key}: the build takes its own ${USED.filter(u => u.key === key).map(u => u.set).join(' ')} as a use: name a set of its own without the key`);
  // (F3: one list of sets, SET_ORDER written from the build's list where the story declares none, and its SCENES checked
  // against that list)
  let F0;
  try { F0 = storyFiles(src, key, engine); } catch (e) { fail(`packages/${key}: ${e.message}`); }
  const own0 = ownText(F0, key, ''), wrote = !declaresOrder(own0) && !declaresOrder(sets);
  sets = withOrder(sets, own0);
  const of = wrote ? orderFaults(own0, setNames(sets)) : [];
  if (of.length) fail(`packages/${key}: ${of.join('\n')}`);
  if (wrote) for (const w of orderWarnings(own0, setNames(sets))) warn(`warning: packages/${key}: ${w}`);
  let T;
  try { T = texts(src, key, sets, engine); } catch (e) { fail(`packages/${key}: ${e.message}`); }
  const { full: all, own, open, files, kit } = T;
  // (what is written: own as it is, or slim, and the whole program that makes)
  const asIs = !(slim && late); let text = own, full = all;
  if (!asIs) { try { text = slimText(own); const P = packed(); full = assemble(text, P.parts, P.kit, P.alias); } catch (e) { fail(`packages/${key}: ${e.message}`); } }
  // (the timeline's panel lines and sets against the story's own text and sets: a typo fails the build here, not first on a
  // device; a line no event times is said, as it never shows)
  if (tl) {
    const sf = storyFaults(tl.data, own, setNames(sets));
    if (sf.out.length) fail(`packages/${key}: src/timeline.json:\n${sf.out.map(m => '  ' + m).join('\n')}`);
    for (const w of sf.warn) warn(`warning: packages/${key}: src/timeline.json: ${w}`);
  }
  // (25 December 2026: a view, a control, a value or a param named in words that no set has: tools/engine/names.mjs)
  const nm = namesOf(key, src, sets, tl && tl.data);
  if (nm.out.length) fail(`packages/${key}: ${nm.out.join('\n')}`);
  for (const w of nm.warn) warn(`warning: packages/${key}: ${w}`);
  // (the second modularity review, row 1) a network's recipe (netGen's options) and the layout numbers the timeline gives it
  const nf = netFaults(src, own, tl && tl.data);
  if (nf.out.length) fail(`packages/${key}: ${nf.out.join('\n')}`);
  for (const w of nf.warn) warn(`warning: packages/${key}: ${w}`);
  // (S4: a zoom's pace: the timeline's ramps of a zoom set's view, <k>_z, faster at their peak than ZOOMK.RATE.max decades a
  // second are said, not failed: a zoom too fast to follow reads as a cut; tools/engine/SPEC.md, "The zoom across scales (S4)")
  if (tl) for (const m of sets.matchAll(/\bzoomSet\(\s*K\s*,\s*[^,()]+,\s*'([a-z][a-z0-9]*)'\s*\)/g))
    for (const r of ZOOMK.pace(tl.data.ev, m[1] + '_z')) warn(`warning: packages/${key}: src/timeline.json: the zoom's ramp of ${m[1]}_z at ${r.t} s (${r.from} to ${r.to} in ${r.dur} s) moves ${r.peak} decades a second at its peak, over ZOOMK.RATE.max's ${ZOOMK.RATE.max}: a zoom too fast to follow reads as a cut; give it longer (tools/engine/SPEC.md, "The zoom across scales (S4)")`);
  // (the narration as data: a file that holds the narration's timing is read by the part tlNarration, which needs it; the
  // one without the other is a story that plays the wrong timing, or none)
  const takesNarr = /^\/\/#use .*\btlNarration\b/m.test(own), hasNarr = !!(tl && tl.data.narration);
  if (hasNarr && !takesNarr) fail(`packages/${key}: src/timeline.json holds the narration's timing, but the story does not take it: write //#use tlNarration in engine/e3_story.js in place of its NARRATION_SYNC and NARRATION_ENDS (tools/engine/SPEC.md, "The narration as data")`);
  // (F6, 8 December 2026: the group @story-std takes tlNarration, so a story made from either template holds one from the
  // start; a story without a recording writes its own clock there, the pairs [0, 0] and [its end, its end])
  if (takesNarr && !hasNarr) {
    const end = tl && Array.isArray(tl.data.chapters) && tl.data.chapters.length ? tl.data.chapters[tl.data.chapters.length - 1].b : null;
    fail(`packages/${key}: main.js names tlNarration (the group @story-std takes it since F6), which reads the timeline file's narration, but src/timeline.json holds none: write its "narration" between "start" and "ev", `
      + `${end === null ? '{ "sync": [[0, 0], [<the last chapter\'s end>, <the same>]], "ends": {} }' : `"narration": { "sync": [[0, 0], [${end}, ${end}]], "ends": {} }`} while the story has no recording (its own clock; node tools/voice/narrate.mjs ${key} writes a voice's there) (tools/engine/SPEC.md, "The narration as data")`);
  }
  // (T1: the words and the parts that read them come together: a story that takes T or LANGS without src/text.json would
  // name every word by its key, and a file no part reads is words the story never shows; then the words against the story)
  const takes = new Set([...own.matchAll(/^\/\/#use (.+)$/gm)].flatMap(m => m[1].trim().split(/\s+/)));
  const takesWords = ['LANGS', 'T'].some(n => takes.has(n));
  if (takesWords && !tx) fail(`packages/${key}: main.js takes the story's words (${['LANGS', 'T'].filter(n => takes.has(n)).join(' and ')}: the group @lang), but src/text.json is missing: write it, { "langs": ["en"], "strings": { "<key>": { "en": "<words>" } } } (tools/engine/SPEC.md, "Translations as data (T1)")`);
  if (tx && !takesWords) fail(`packages/${key}: src/text.json holds the story's words, but the story does not take them: write //#use @lang in engine/e3_story.js, before the chapters (CH; the group @story-std holds it) (tools/engine/SPEC.md, "Translations as data (T1)")`);
  if (tx) {
    const wf = wordFaults(tx.data, own, tl && tl.data);
    if (wf.out.length) fail(`packages/${key}: src/text.json:\n${wf.out.map(m => '  ' + m).join('\n')}`);
    for (const w of wf.warn) warn(`warning: packages/${key}: src/text.json: ${w}`);
  }
  const sn = scriptFaults(src, tx && tx.data);
  if (sn.length) fail(`packages/${key}: ${sn.join('\n')}`);
  const dup = dupes(src, sets, files, kit);
  if (dup.length) fail(`packages/${key}: a name is declared at top level more than once in the program (the later one would win, or lose, silently):\n${dup.map(d => '  ' + d).join('\n')}`);
  const nc = compiles(full);
  if (nc) fail(`packages/${key}: ${nc}`);
  const nd = needDecl(own);
  if (nd.length) fail(`packages/${key}: ${nd.join('\n')}`);
  // (F1: each pane row's drawing parts, which a page never showed missing)
  const rp = rowParts(key, own, files);
  if (rp.length) fail(`packages/${key}: ${rp.join('\n')}`);
  // (F4: XDEF's controls, a slider's, a switch's and a param's parts)
  const cf = ctlFaults(own);
  if (cf.length) fail(`packages/${key}: ${cf.join('\n')}`);
  for (const w of ctlWarnings(own, tx && tx.data)) warn(`warning: packages/${key}: ${w}`);
  const hc = helperCopies(key, own);
  if (hc.length) fail(`packages/${key}: ${hc.join('\n')}`);
  // (the v rule, slice P1-7: on a write and on --check, not for --full or --sets, which write no record)
  const sc = args.includes('--full') || args.includes('--sets') ? null : shapeCheck(src, files, sets, sj);
  if (sc && sc.bad.length) fail(`packages/${key}: ${sc.bad.join('\n')}`);
  const out = late ? text : full, target = path.join(pkg, 'main.js'), name = `packages/${key}/main.js`, fi = args.indexOf('--full');
  // (--sets [file]: the set program, for the set harness; to packages/<key>/src/shots/set-program.js, which git ignores.
  // --sets --list: the story's sets only, one a line ("(prep)": a load step first), and nothing written)
  const si = args.indexOf('--sets');
  if (si >= 0 && args.includes('--list')) {
    for (const s of setList(sets)) console.log(s.set + (s.prep ? '   (prep)' : ''));
    process.exit(0);
  }
  if (si >= 0) {
    const f = args[si + 1] && !args[si + 1].startsWith('--') ? path.resolve(args[si + 1]) : path.join(src, 'shots', 'set-program.js');
    const P = setProgram(src, key, sets, engine);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, P.text);
    console.log(`wrote the set program of ${key} to ${path.relative(process.cwd(), f) || f} (${(P.text.length / 1024).toFixed(0)} KB; sets ${setNames(sets).join(' ')}; parts ${P.parts.map(p => p.name).join(' ') || 'none'})`);
    if (P.lazy) console.log('note: the sets call buildMs themselves: a set that builds in its update a slice a frame (crowds\' crowd) shows only part of itself in the first frames; give it time (shot.mjs --sim <s> or --anim <s>)');
    if (P.missing.length) warn(`warning: the sets name ${P.missing.map(m => `${m.name} (engine/${m.area}.js)`).join(', ')}, which the story's own engine files declare themselves, not as a part: the set program leaves them out, and a set that reads one stops with "<name> is not defined" (move it into a set file, or make it a part)`);
    process.exit(0);
  }
  if (fi >= 0 && args[fi + 1] === '-') { writeOut(full); process.exit(0); }   // (--full -: to the standard output, for a test)
  if (fi >= 0) {
    const f = path.resolve(args[fi + 1] || 'full.js');
    fs.writeFileSync(f, full);
    console.log(`wrote the whole program of ${key} to ${f} (${full.length} characters)`);
    process.exit(0);
  }
  // (the part-reach record, src/program.json: on a write and on --check, as the shape's)
  const pc = programCheck(src, T), pcLine = `packages/${key}/src/${PROGRAM_FILE} is ${pc.rec ? `out of date (the story's own text ${pc.rec === pc.now ? 'is the same, the record\'s parts or takes are not' : `changed: ${pc.rec} -> ${pc.now}`})` : 'missing'}: run node packages/${key}/src/build.mjs (it records the own text's fingerprint and the parts it takes)`;
  if (args.includes('--check')) {
    const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === out;
    console.log(same ? `${name} is up to date` : `${name} is out of date: run node packages/${key}/src/build.mjs${USED.length ? ` (it takes ${[...new Set(USED.map(u => u.key + '/' + u.set))].join(' ')}: a change there needs this build too)` : ''}`);
    const bad = late ? proof(name, sj, text, full, open) : [];
    // (slim: the program that runs is the sources', but for what slim.mjs takes out: both made slim are the same text)
    if (!asIs && slimText(full) !== slimText(all)) bad.push(`${name} put together is not the sources' program without its comments and white space (tools/engine/slim.mjs)`);
    for (const b of bad) console.log(b);
    if (late && needsBad(sj, own).length) console.log(floorLine(key, needsFloor(own)));
    if (late && !bad.length) console.log(`${name} put together (late.mjs and engine.js) is the whole program byte for byte (${full.length} characters)`);
    // (a file of the story's own that reads as the default does: it may go, the build then takes the default)
    for (const e of files) if (!e.isDefault && DEFAULTABLE.includes(e.area) && fs.existsSync(path.join(DEFAULTS, e.area + '.js'))
      && resolve(fs.readFileSync(path.join(DEFAULTS, e.area + '.js'), 'utf8'), e.area).text === e.text) console.log(`note: ${e.file} reads as tools/engine/defaults/${e.area}.js does: it may go (a story with no ${e.area}.js takes the default)`);
    if (sc && sc.stale) console.log(`packages/${key}/src/${SHAPE_FILE} is ${sc.rec ? `out of date${sc.seal ? ` (a draft, but story.json's list is ${listOf(sj)}, not "hidden": the build seals it)` : ''}` : 'missing'}: run node packages/${key}/src/build.mjs (it records the shared state's shape with v ${sc.shape.v})`);
    else if (sc) console.log(`packages/${key}: the shared state's shape is the one src/${SHAPE_FILE} records with v ${sc.shape.v}${sc.draft ? ', a draft while the story is hidden and until it is first published' : ''} (${sc.shape.fields.map(f => f[0]).join(' ') || 'no fields'}; ${Object.entries(sc.shape.ctl).map(([k, c]) => `${k} ${c.join(' ') || '-'}`).join(', ')})`);
    console.log(pc.stale ? pcLine : `packages/${key}: the story's own text and parts are the ones src/${PROGRAM_FILE} records (${pc.now})`);
    process.exit(same && !bad.length && !(sc && sc.stale) && !pc.stale ? 0 : 1);
  }
  // (F1, 8 December 2026: the plain build checks needs as --check does, and says the lowest the story can state: a needs
  // too low fails, nothing written; one higher than the floors ask is a note, never a failure)
  if (late) {
    const nb = needsBad(sj, own), nf = needsFloor(own);
    if (nb.length) fail(`packages/${key}: ${nb.join('\n')}\n${floorLine(key, nf)}`);
    if (sj.needs > nf.floor) console.log(`note: packages/${key}: story.json's needs is ${sj.needs}; the parts and rows the build checks ask for ${nf.floor} (${nf.why.slice(0, 4).join(' ')}${nf.why.length > 4 ? ' ...' : ''}). Keep the higher one if the story leans on a change the build cannot see (a part changed in place since ${nf.floor})`);
  }
  if (sc && sc.stale) {
    fs.writeFileSync(sc.file, shapeText(sc.shape, sc.draft));
    console.log(`wrote packages/${key}/src/${SHAPE_FILE} (the shared state's shape, v ${sc.shape.v}${sc.draft ? `, a draft: ${sc.changed && sc.rec.v === sc.shape.v ? `changed (${shapeDiff(sc.rec, sc.shape)}) and ` : ''}recorded again under the same v while the story is hidden and until it is first published, which seals it (tools/packages/publish.mjs; a story that reaches other devices another way: drop the line "draft": true first); from then on a changed shape needs a raised COLLAB_V` : sc.seal ? `, sealed: story.json's list is ${listOf(sj)}, not "hidden", so the draft waits no more; from now on a changed shape needs a raised COLLAB_V` : ''})`);
  }
  if (pc.stale) { fs.writeFileSync(pc.file, pc.text); console.log(`wrote packages/${key}/src/${PROGRAM_FILE} (${pc.rec ? (pc.rec === pc.now ? 'the own text the same, its parts or takes recorded anew' : `the story's own text changed: ${pc.rec} -> ${pc.now}`) : `the own text ${pc.now}, the first record`})`); }
  fs.writeFileSync(target, out);
  console.log(`wrote ${name} (${(out.length / 1024).toFixed(0)} KB${late ? `, ${(full.length / 1024).toFixed(0)} KB put together` : ''}); then node tools/packages/scan.mjs`);
}
