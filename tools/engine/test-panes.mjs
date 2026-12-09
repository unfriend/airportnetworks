// The panes and the shared state described once (step 13, slice P1-7): PANES and XDEF (tools/engine/e4_explore.js's
// parts XKEYS to paneInput, e6_panels.js's sigMainX, drawPane and drawTabPane) and the v rule of the builds
// (tools/engine/story.mjs: stateShape, shapeCheck, needDecl; src/shape.json). In Node, the parts' text as the builds and
// engine.js paste it (parts.mjs), with small stand-ins for what a story and the shell give (GL.sets' controls, SCENES,
// TABS, openScene, setCtl, showTab, $) and a 2D context that records every call with the font, colours and alignment then:
// - PANES on the page: every row kind written out here as the HTML expected (sub, head with page and headset words, a ctl
//   row and one with its own id, on, swatch, act and attrs, chips in two lines, stats, a title in a colour, a NUM slider,
//   notes only on one side, a row hidden by when(), a custom row, a head alone, words given by a function, a tab whose rows
//   are a function); paneClick on each button written (its act, the ctl and scene fallbacks, a click it does not take);
//   paneInput; a chip's id as its data-act and data-v, a chip's words for each side and its own html, a ctl row's own
//   opts, live, a custom row's acts; a head above any row kind (stats, sub, a custom row) on both sides; ids and values
//   with & < > " escaped on the page and their acts found from the decoded dataset;
// - PANES in the headset: drawPane's calls and clickable regions the same as a twin written by hand with the same drawing
//   parts (as hello's drawNetworkPane was), at two heights of the panel (the note's room and the flow's bottom); each
//   region pressed does its act; drawTabPane draws X.tab's pane;
// - XDEF: xFirst and XKEYS, collabState's keys in their order (v first where the story states COLLAB_V), apply(state())
//   giving the same state and calling no setter, a full state applied through the story's setters in order, unknown
//   fields never read, each kind (int, num, str, bool, |null, a kind a field), in and ok, an entry of two fields taken
//   only whole, a state of another v or no object ignored, sigMainX with XDEF's fields and sigMainXS;
// - the v rule: stateShape and setControls on made-up texts, needDecl; then made-up packages in the system's temporary
//   folder built by hello's own build.mjs (--root): the first build records src/shape.json, --check passes, a field added
//   under the same COLLAB_V fails the write and --check (raise COLLAB_V), a raised COLLAB_V passes once the write records it
//   (--check wants the record current), a kind changed fails, a story with no COLLAB_V is told to add one, a record
//   missing fails --check, a kind that is no kind fails, a part that needs XDEF in a story with none fails.
// - (step 15) the search parts: a PANES search row on the page in a fake pane (its head, the box escaped, its suggestions
//   typed, marked, picked by Enter and by a click, none, Enter with none marked; a redraw keeps the box, the rows round it
//   written again, an open list written again from the matches, a shut one left) and in the headset (searchField, the
//   keyboard while open with no KBD: the default hint, a note's own colour, Choose, Close, the keys; a suggestion pressed:
//   xrPickSuggestion; a tab whose search row the headset does not draw keeps its pane), sigMainX with the keyboard,
//   needDecl's names (a search row's too: SEARCH_ROW_DECL), paneSearch, proof's SEARCH_ROW_FLOOR.
// - (airports on the template, 7 December 2026) the row kinds list (rank, legend, hops), seg (the bar's look, a NUM slider
//   in a seg, written into #viewctl for the tab 'bar'), big, plot and ends: their HTML, their acts by paneClick (#viewctl
//   too), their headset regions pressed, drawFootX and sigFootX; the kind 'int[]' (xOk, xApply's list compare); needDecl
//   and proof for those rows (ROW_DECL, ROW_FLOOR, LIST_KIND_FLOOR), paneHas.
// - (F4, 8 December 2026) each control described once: xOf, xCtl, NUM (from XDEF's num, an entry of two's list, what a num
//   leaves out), TOGGLE, xOk~2 (a slider's ends; collabApply past them refused), setNum (the step's grid, the ends, a drag
//   on one value, an entry of two, ui; a log ruler: no grid unless it gives a step), xSet, syncNums, xToggle, xParams,
//   exploreTargets~2 (exploreTargets with xParams before exploreMore); field and toggle rows (paneRows~2, ctlRow) written
//   on the page and drawn in the headset as twins written by hand, their buttons and regions pressed, paneInput,
//   sigMainX; the build: xdefCtls, rowKinds with a field
//   row, ROW_NEEDS and ROW_VARIANT, the parts' floor 341, every fault ctlFaults refuses and none for a story before F4,
//   ctlWarnings (a switch named as a device's setting; F8: a field driving a set that is no scene of explore mode, without
//   its fade), the draft record of the v rule (F8: a changed shape recorded again under the same v while it says draft and
//   the story is hidden; a listed story's draft held to the rule and sealed by the build, the review of F8).
// The real stories' proofs (panelsame, the panes' HTML and the state's JSON at many states against the release before)
// are the builders' runs, not this test (tools/engine/SPEC.md, "Panes and state described once").
// usage: node tools/engine/test-panes.mjs [--keep]   (exits 1 on a failure; --keep keeps the made-up packages)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { parts } from './parts.mjs';
import { stateShape, setControls, needDecl, shapeText, paneSearch, paneHas, proof, SEARCH_ROW_FLOOR, ROW_FLOOR, LIST_KIND_FLOOR } from './story.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
let fails = 0, checks = 0;
const ok = (c, what, more) => { checks++; if (!c) { fails++; console.log('FAIL ' + what + (more !== undefined ? ': ' + more : '')); } };
const eq = (a, b, what) => ok(a === b, what, a === b ? undefined : `\n  got:  ${a}\n  want: ${b}`);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'panes-test-')), KEEP = process.argv.includes('--keep');
process.on('exit', () => { if (!KEEP) fs.rmSync(TMP, { recursive: true, force: true }); });

// ---- the parts as the builds paste them
const P1 = parts('e1_head'), P3 = parts('e3_story'), P4 = parts('e4_explore'), P6 = parts('e6_panels');
const take = (P, names) => names.map(n => { if (!P.has(n)) throw new Error('no part ' + n); return P.get(n); }).join('\n');
const NEW4 = ['XKEYS', 'xFirst', 'xOk', 'xApply', 'collabState', 'collabApply', 'PANE_ACT', 'paneWords', 'paneRows', 'paneItems', 'paneCtl', 'paneKey', 'renderPane', 'renderPanes', 'paneClick', 'paneInput'];
for (const n of NEW4) ok(P4.has(n), `e4_explore.js has the part ${n}`);
for (const n of ['sigMainX', 'drawPane', 'drawTabPane']) ok(P6.has(n), `e6_panels.js has the part ${n}`);
// (the shell's and the story's stand-ins; CALLS: what the story's setters were asked, in order)
const STUB = `
const CALLS = [], PAGE = {};
const $ = s => PAGE[s] || null;
const XR = { kbd: { open: false, q: '' } };
const GL = { sets: { ring: { controls: [{ key: 'rw', options: [['0', 'None'], ['0.1', 'Some']] }, { key: 'view', options: [['top', 'From above'], ['low', 'Low']] }] },
  blob: { controls: [{ key: 'c', options: [['x', 'Ex'], ['y', 'Why']] }] }, bare: {} } };
const SCENES = [['ring', 'Ring'], ['blob', 'Blob'], ['bare', 'Bare']];
const TABS = [['net', 'Network'], ['more', 'More']];
function openScene(k) { CALLS.push('openScene ' + k); X.scene = k; }
function setCtl(k, key, v) { CALLS.push('setCtl ' + k + ' ' + key + ' ' + v); (X.ctl[k] = X.ctl[k] || {})[key] = v; }
function showTab(t) { CALLS.push('showTab ' + t); X.tab = t; }
function renderAll() { CALLS.push('renderAll'); }
const audioLabel = () => 'snd', xrSig = () => 'xr';
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const FLOW_BOLD = true;
`;
const LIB = take(P1, ['esc']) + '\n' + take(P3, ['swCol', 'inkCol']) + '\n' + take(P4, ['chip', 'statsHtml', 'numOf', 'ctlsOf', 'ctlOf', 'ctlValue', 'sceneCtl']) + '\n'
  + take(P6, ['VC', 'vfont', 'rr', 'wrapLines', 'textBlock', 'fitText', 'vButton', 'swatch', 'head~2', 'vSlider', 'flow', 'stats~2', 'numRow']);
// a made-up story: its XDEF first (XKEYS reads it as the parts are pasted), then the new parts, then the rest of its text
const OUT = 'X, XDEF, XKEYS, xFirst, collabState, collabApply, renderPane, renderPanes, paneClick, paneInput, drawPane, drawTabPane, sigMainX, PAGE, CALLS, PANE_ACT, VC';
const story = (xdef, rest, more = '') => new Function(STUB + LIB + '\n' + xdef + '\n' + take(P4, NEW4) + '\n' + take(P6, ['sigMainX', 'drawPane', 'drawTabPane']) + '\n' + rest + '\n' + more + `\nreturn { ${OUT}${more ? ', twin' : ''} };`)();

const XDEF = `const CYAN = '#46d9ff', AMBER = '#ffb43b';
const XDEF = {
  'a b': { first: [3, 9], kind: 'int|null', ok: i => i >= 0 && i < 20, set: (a, b) => { CALLS.push('setPair ' + a + ' ' + b); X.a = a; X.b = b; } },
  mode: { first: 'all', kind: 'str', in: ['all', 'some'] },
  r: { first: 2.5, kind: 'num', ok: v => v >= 0 && v <= 10 },
  on: { first: false, kind: 'bool', set: v => { CALLS.push('setOn ' + v); X.on = v; } },
  pick: { first: null, kind: ['int|null'] },
};`;
const REST = `const X = { tab: 'net', scene: 'ring', ctl: { ring: { rw: '0.1' } }, t0: 0, ...xFirst(), pickT: 0 };
const NUM = { r: { label: 'Radius', text: v => v.toFixed(1) + ' mm', min: 0, max: 10, step: 0.5, col: '#46d9ff' } };
const sOf = (o, v) => v, vOf = (o, s) => s;
function setNum(k, v, keep) { CALLS.push('setNum ' + k + ' ' + v + ' ' + keep); X[k] = v; }
const PANES = {
  net: [
    { sub: { page: 'Page words & <more>.', xr: 'Headset words.' } },
    { head: 'Rewired', ctl: ['ring', 'rw'], px: 24, h: 56 },
    { head: { page: 'Two (click)', xr: 'Two (press)' } },
    { chips: () => [[{ id: 'who:a', label: 'A: ' + X.a, col: CYAN }, { id: 'who:b', label: 'B: ' + X.b, col: AMBER }],
      [{ id: 'across', label: 'Across', on: X.a === 3 && X.b === 9, act: () => XDEF['a b'].set(3, 9) }, { id: 'clear', label: 'Clear', act: () => XDEF['a b'].set(null, null) }]], gap: 16 },
    { stats: () => [['Mean', '2.5', 'steps'], ['Most', '7']], kw: 260 },
    { title: () => 'Mode ' + X.mode, col: () => (X.mode === 'all' ? CYAN : AMBER) },
    { num: 'r' },
    { head: 'View', ctl: ['ring', 'view'], id: v => 'view:' + v, on: v => v === 'low', sw: v => (v === 'top' ? CYAN : AMBER), act: v => CALLS.push('view ' + v), attrs: v => 'data-act="view" data-v="' + v + '"' },
    { note: 'Only on the page.', only: 'page' },
    { note: 'Only in the headset.', only: 'xr', room: 40, lines: 2 },
    { sub: 'Hidden', when: () => X.on },
    { html: () => '<p class="own">own</p>', draw: (ctx, P, x, y, W, bottom) => { ctx.fillText('own ' + X.mode, x, y); return 20; } },
    { head: 'Alone' },
    { note: () => 'A note of ' + X.mode, col: 'violet' },
  ],
  more: () => (X.on ? [{ chips: [{ id: 'm1', label: 'M1', act: () => CALLS.push('m1') }] }] : []),
};`;
// the headset's twin of PANES.net written by hand, as hello's drawNetworkPane was (the same drawing parts, the same numbers)
const TWIN = `function twin(ctx, P, x, y, W, bottom) {
  y += textBlock(ctx, 'Headset words.', x, y, W, 23, 32, VC.muted, 400, 3) + 12;
  y += head(ctx, x, y, 'Rewired');
  y += flow(ctx, P, [['0', 'None'], ['0.1', 'Some']].map(([v, n]) => ({ id: 'ctl:rw:' + v, label: n, on: ctlValue('ring', ctlOf('ring', 'rw')) === v, fn: () => sceneCtl('ring', 'rw', v) })), x, y, W, bottom, { px: 24, h: 56 }) + 14;
  y += head(ctx, x, y, 'Two (press)');
  y += flow(ctx, P, [{ id: 'who:a', label: 'A: ' + X.a, col: CYAN }, { id: 'who:b', label: 'B: ' + X.b, col: AMBER },
    { id: 'across', label: 'Across', on: X.a === 3 && X.b === 9, fn: () => XDEF['a b'].set(3, 9) }, { id: 'clear', label: 'Clear', fn: () => XDEF['a b'].set(null, null) }], x, y, W, bottom, { px: 22, h: 50 }) + 16;
  y += stats(ctx, x, y, W, [['Mean', '2.5', 'steps'], ['Most', '7']], 260) + 10;
  y += textBlock(ctx, 'Mode ' + X.mode, x, y, W, 26, 34, X.mode === 'all' ? CYAN : AMBER, 700, 1) + 4;
  y += numRow(ctx, P, 'r', x, y, W);
  y += head(ctx, x, y, 'View');
  y += flow(ctx, P, [['top', 'From above'], ['low', 'Low']].map(([v, n]) => ({ id: 'view:' + v, label: n, on: v === 'low', col: v === 'top' ? CYAN : AMBER, fn: () => CALLS.push('view ' + v) })), x, y, W, bottom, { px: 22, h: 50 }) + 14;
  if (y + 40 < bottom) y += textBlock(ctx, 'Only in the headset.', x, y, W, 21, 29, VC.faint, 400, Math.max(1, Math.min(2, Math.floor((bottom - y) / 29))));
  ctx.fillText('own ' + X.mode, x, y); y += 20;
  y += head(ctx, x, y, 'Alone');
  if (y + 60 < bottom) y += textBlock(ctx, 'A note of ' + X.mode, x, y, W, 21, 29, VC.violet, 400, Math.max(1, Math.min(4, Math.floor((bottom - y) / 29))));
}`;
// a 2D context that records each call with the state it was made in (the same calls in the same state: the same pixels)
const recCtx = () => {
  const log = [], ctx = { canvas: { width: 1024, height: 1536 }, font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, textAlign: 'left', textBaseline: 'top', log };
  const st = () => [ctx.font, ctx.fillStyle, ctx.strokeStyle, ctx.lineWidth, ctx.textAlign, ctx.textBaseline].join(';');
  for (const m of ['fillText', 'fill', 'stroke', 'beginPath', 'moveTo', 'lineTo', 'arcTo', 'arc', 'closePath', 'rect', 'fillRect', 'strokeRect', 'save', 'restore', 'clip', 'drawImage'])
    ctx[m] = (...a) => { log.push(m + '(' + a.map(v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : String(v))).join(',') + ') ' + st()); };
  ctx.measureText = s => { const m = /(\d+)px/.exec(ctx.font); return { width: String(s).length * (m ? +m[1] : 10) * (/^700/.test(ctx.font) ? 0.6 : 0.56) }; };
  return ctx;
};
const regs = P => P.regions.map(r => [r.id, r.x, r.y, r.w, r.h, r.fn ? 'fn' : r.drag ? 'drag' : '-'].join(' ')).join('\n');

// ---- PANES on the page
{
  const S = story(XDEF, REST);
  S.PAGE['#pane-net'] = { innerHTML: '' }; S.PAGE['#pane-more'] = { innerHTML: 'old' };
  S.renderPanes();
  const on = ' aria-pressed="true" style="background:var(--cyan);color:var(--panel-solid)"', off = ' aria-pressed="false"';
  const want = [
    '<p class="sub">Page words &amp; &lt;more&gt;.</p>',
    `<p class="grp-h">Rewired</p><div class="chips"><button type="button" data-act="ctl" data-scene="ring" data-ctl="rw" data-v="0"${off}>None</button><button type="button" data-act="ctl" data-scene="ring" data-ctl="rw" data-v="0.1"${on}>Some</button></div>`,
    '<p class="grp-h">Two (click)</p>',
    `<div class="chips"><button type="button" disabled${off}><span class="sw" style="background:#46d9ff"></span>A: 3</button><button type="button" disabled${off}><span class="sw" style="background:#ffb43b"></span>B: 9</button></div>`,
    `<div class="chips"><button type="button" data-act="across"${on}>Across</button><button type="button" data-act="clear"${off}>Clear</button></div>`,
    '<dl class="stats"><dt>Mean</dt><dd>2.5<small>steps</small></dd><dt>Most</dt><dd>7</dd></dl>',
    '<h3 style="color:color-mix(in srgb, #46d9ff 55%, var(--ink))">Mode all</h3>',
    '<p class="grp-h">Radius <b data-numv="r" style="margin-left:auto;color:var(--ink)">2.5 mm</b></p>\n    <input type="range" data-num="r" min="0" max="10" step="0.5" value="2.5" aria-label="Radius" style="accent-color:#46d9ff">',
    `<p class="grp-h">View</p><div class="chips"><button type="button" data-act="view" data-v="top"${off}><span class="sw" style="background:#46d9ff"></span>From above</button><button type="button" data-act="view" data-v="low"${on}><span class="sw" style="background:#ffb43b"></span>Low</button></div>`,
    '<p class="note">Only on the page.</p>',
    '<p class="own">own</p>',
    '<p class="grp-h">Alone</p>',
    '<p class="note">A note of all</p>',
  ].join('\n    ');
  eq(S.PAGE['#pane-net'].innerHTML, want, 'PANES on the page: each row kind as the stories\' templates wrote it (a head straight before its chips, rows and chip lines on lines of their own)');
  eq(S.PAGE['#pane-more'].innerHTML, '', 'a tab whose rows (a function) are none: its pane emptied');
  // (each button written, clicked: a fake element with the button's data-* as its dataset, in its pane)
  const press = (tab, attrs) => {
    const d = {}; attrs.replace(/data-([a-z]+)="([^"]*)"/g, (_, k, v) => { d[k] = v; });
    const pane = { id: 'pane-' + tab }, b = { dataset: d, closest: s => (s === '[data-act]' ? (d.act !== undefined ? b : null) : s.startsWith('.pane') ? pane : null) };
    S.CALLS.length = 0;
    const took = S.paneClick({ target: b });
    return [took, S.CALLS.join('; ')];
  };
  const buttons = [...S.PAGE['#pane-net'].innerHTML.matchAll(/<button type="button" ([^>]*?) aria-pressed/g)].map(m => m[1]).filter(a => a !== 'disabled');
  eq(buttons.length, 6, 'six buttons with an act on the page (rw two, Across, Clear, view two)');
  const got = buttons.map(a => press('net', a)).map(([t, c]) => (t ? '+' : '-') + c).join(' | ');
  eq(got, '+setCtl ring rw 0 | +setCtl ring rw 0.1 | +setPair 3 9 | +setPair null null | +view top | +view low', 'each button clicked on the page does its act (a ctl through sceneCtl, its own act where the row gives one)');
  eq(press('net', 'data-act="scene" data-v="blob"').join(' '), 'true openScene blob', 'a scene\'s button the pane did not write (the Scenes pane\'s): openScene');
  S.X.scene = 'ring';
  eq(press('net', 'data-act="ctl" data-scene="blob" data-ctl="c" data-v="y"').join(' '), 'true openScene blob; setCtl blob c y', 'a control\'s button the pane did not write: sceneCtl, its scene brought up');
  S.X.scene = 'ring';
  eq(press('net', 'data-act="mystery"').join(' '), 'false ', 'a button of the story\'s own: not taken (false), nothing done');
  eq(press('net', '').join(' '), 'false ', 'a click on no button: not taken');
  S.CALLS.length = 0;
  S.paneInput({ target: { dataset: { num: 'r' }, value: '4' } });
  S.paneInput({ target: { dataset: {}, value: '1' } });
  eq(S.CALLS.join('; '), 'setNum r 4 true', 'paneInput: a NUM slider moved sets its value in place; another input left alone');
  // (a row shown by when(), a tab's rows from a function, and the words a function gives, after a change)
  S.X.on = true; S.X.mode = 'some'; S.X.r = 2.5;
  S.renderPanes();
  ok(S.PAGE['#pane-net'].innerHTML.includes('<p class="own">own</p>\n    <p class="grp-h">Alone</p>\n    <p class="note">A note of some</p>') && S.PAGE['#pane-net'].innerHTML.includes('<p class="sub">Hidden</p>\n    <p class="own">'),
    'when() true shows its row; a note\'s words from a function follow the state', S.PAGE['#pane-net'].innerHTML.slice(-200));
  ok(S.PAGE['#pane-net'].innerHTML.includes('<h3 style="color:color-mix(in srgb, #ffb43b 55%, var(--ink))">Mode some</h3>'), 'a title\'s words and colour from functions follow the state');
  eq(S.PAGE['#pane-more'].innerHTML, '<div class="chips"><button type="button" data-act="m1" aria-pressed="false">M1</button></div>', 'a tab\'s rows from a function: written when it gives some');
  eq(press('more', 'data-act="m1"').join(' '), 'true m1', 'its button\'s act, by its own pane');
  eq(press('net', 'data-act="m1"').join(' '), 'false ', 'the same button\'s attributes in another pane: not that act');
  delete S.PAGE['#pane-more'];
  S.renderPanes();
  ok(true, 'a tab with no element on the page: left alone (no throw)');
}

// ---- a chip's id as its attributes, a chip's words for each side and its own html, a ctl row's own opts, live, a custom
// row's acts (soil's module buttons, its colours, its network numbers and its None buttons)
{
  const REST3 = `const X = { tab: 'x', scene: 'ring', ctl: { ring: { rw: '0.1' } }, ...xFirst() };
const NUM = {}, sOf = (o, v) => v, vOf = (o, s) => s;
function setNum() {}
const PANES = { x: [
  { chips: [{ id: 'mod:3', label: { page: 'Module three', xr: 'M3' }, act: () => CALLS.push('mod 3') }, { id: 'mod:prev', label: 'Prev', act: () => CALLS.push('mod prev') }, { id: 'z', label: 'Z', html: '<b>Z</b>', act: () => CALLS.push('z') }] },
  { ctl: ['ring', 'view'], opts: [['low', 'Low first']] },
  { stats: () => [['Links', String(X.a)]], live: 'nums' },
  { html: () => '<button type="button" data-act="none" data-v="k">None</button>', acts: { 'data-act="none" data-v="k"': () => CALLS.push('none k') }, draw: () => 0 },
] };`;
  const S = story(XDEF, REST3), off = ' aria-pressed="false"';
  S.PAGE['#pane-x'] = { innerHTML: '' };
  S.renderPanes();
  eq(S.PAGE['#pane-x'].innerHTML, [
    `<div class="chips"><button type="button" data-act="mod" data-v="3"${off}>Module three</button><button type="button" data-act="mod" data-v="prev"${off}>Prev</button><button type="button" data-act="z"${off}><b>Z</b></button></div>`,
    `<div class="chips"><button type="button" data-act="ctl" data-scene="ring" data-ctl="view" data-v="low"${off}>Low first</button></div>`,
    '<div data-live="nums"><dl class="stats"><dt>Links</dt><dd>3</dd></dl></div>',
    '<button type="button" data-act="none" data-v="k">None</button>',
  ].join('\n    '), 'a chip\'s id \'mod:3\' written as data-act="mod" data-v="3" (\'z\': data-act="z"), its page words, its own html; a ctl row\'s own opts; live wrapping its row');
  const press = attrs => {
    const d = {}; attrs.replace(/data-([a-z]+)="([^"]*)"/g, (_, k, v) => { d[k] = v; });
    const pane = { id: 'pane-x' }, b = { dataset: d, closest: q => (q === '[data-act]' ? b : q.startsWith('.pane') ? pane : null) };
    S.CALLS.length = 0;
    return (S.paneClick({ target: b }) ? '+' : '-') + S.CALLS.join('; ');
  };
  eq(['data-act="mod" data-v="3"', 'data-act="mod" data-v="prev"', 'data-act="z"', 'data-act="ctl" data-scene="ring" data-ctl="view" data-v="low"', 'data-act="none" data-v="k"', 'data-act="mod" data-v="4"'].map(press).join(' | '),
    '+mod 3 | +mod prev | +z | +setCtl ring view low | +none k | -', 'each clicked: its act by data-act and data-v (a custom row\'s through its acts); a module button the pane did not write, not taken');
  const a = recCtx(), PA = { regions: [] };
  S.drawPane('x', a, PA, 40, 100, 600, 1400);
  eq(PA.regions.map(r => r.id).join(' '), 'mod:3 mod:prev z ctl:view:low', 'in the headset: a region a chip, by its id (a custom row\'s draw putting none here)');
  ok(a.log.some(l => l.startsWith('fillText(M3,')) && !a.log.some(l => l.includes('Module three')) && !a.log.some(l => l.includes('data-live')), 'a chip\'s headset words drawn, not its page words; live leaves the headset alone');
  S.CALLS.length = 0;
  for (const r of PA.regions) r.fn();
  eq(S.CALLS.join('; '), 'mod 3; mod prev; z; setCtl ring view low', 'each region pressed: the same act as its button on the page');
}

// ---- a head on any row kind (above a stats row, a sub, a custom row, a page-only custom row: on both sides alike), and
// ids and values with & < > " in them (written escaped on the page, each found again from the clicked button's dataset,
// which the page gives decoded)
{
  const REST4 = `const X = { tab: 'h', scene: 'odd', ctl: {}, ...xFirst() };
const NUM = {}, sOf = (o, v) => v, vOf = (o, s) => s;
function setNum() {}
GL.sets.odd = { controls: [{ key: 'k&"', options: [['a<b', 'Less'], ['x"y', 'Quoted']] }] };
const PANES = { h: [
  { head: 'Numbers', stats: [['Links', '7']], gap: 3 },
  { head: 'Said', sub: 'A sentence.' },
  { head: 'Own', html: () => '<p class="own">own</p>', draw: (ctx, P, x, y) => { ctx.fillText('own', x, y); return 20; } },
  { head: 'Own on the page', html: () => '<p class="own">page</p>' },
  { chips: [{ id: 'p&q:<1>', label: 'Odd', act: () => CALLS.push('odd') }] },
  { ctl: ['odd', 'k&"'], act: v => CALLS.push('own ' + v) },
] };`;
  const TWIN4 = `function twin(ctx, P, x, y, W, bottom) {
  y += head(ctx, x, y, 'Numbers'); y += stats(ctx, x, y, W, [['Links', '7']]) + 3;
  y += head(ctx, x, y, 'Said'); y += textBlock(ctx, 'A sentence.', x, y, W, 23, 32, VC.muted, 400, 3) + 12;
  y += head(ctx, x, y, 'Own'); ctx.fillText('own', x, y); y += 20;
  y += head(ctx, x, y, 'Own on the page');
  y += flow(ctx, P, [{ id: 'p&q:<1>', label: 'Odd', fn: () => CALLS.push('odd') }], x, y, W, bottom, { px: 22, h: 50 }) + 14;
  y += flow(ctx, P, [['a<b', 'Less'], ['x"y', 'Quoted']].map(([v, n]) => ({ id: 'ctl:k&":' + v, label: n, on: v === 'a<b', fn: () => CALLS.push('own ' + v) })), x, y, W, bottom, { px: 22, h: 50 }) + 14;
}`;
  const S = story(XDEF, REST4, TWIN4), on = ' aria-pressed="true" style="background:var(--cyan);color:var(--panel-solid)"', off = ' aria-pressed="false"';
  S.PAGE['#pane-h'] = { innerHTML: '' };
  S.renderPanes();
  eq(S.PAGE['#pane-h'].innerHTML, [
    '<p class="grp-h">Numbers</p><dl class="stats"><dt>Links</dt><dd>7</dd></dl>',
    '<p class="grp-h">Said</p><p class="sub">A sentence.</p>',
    '<p class="grp-h">Own</p><p class="own">own</p>',
    '<p class="grp-h">Own on the page</p><p class="own">page</p>',
    `<div class="chips"><button type="button" data-act="p&amp;q" data-v="&lt;1&gt;"${off}>Odd</button></div>`,
    `<div class="chips"><button type="button" data-act="ctl" data-scene="odd" data-ctl="k&amp;&quot;" data-v="a&lt;b"${on}>Less</button><button type="button" data-act="ctl" data-scene="odd" data-ctl="k&amp;&quot;" data-v="x&quot;y"${off}>Quoted</button></div>`,
  ].join('\n    '), 'a head on a stats row, a sub and a custom row written straight before it (the row itself still written); ids and values escaped in their attributes');
  const press = d => {
    const pane = { id: 'pane-h' }, b = { dataset: d, closest: q => (q === '[data-act]' ? b : q.startsWith('.pane') ? pane : null) };
    S.CALLS.length = 0;
    return (S.paneClick({ target: b }) ? '+' : '-') + S.CALLS.join('; ');
  };
  eq([{ act: 'p&q', v: '<1>' }, { act: 'ctl', scene: 'odd', ctl: 'k&"', v: 'a<b' }, { act: 'ctl', scene: 'odd', ctl: 'k&"', v: 'x"y' }].map(press).join(' | '),
    '+odd | +own a<b | +own x"y', 'each clicked (its dataset decoded, as the page gives it): its own act found by the decoded id and values');
  const a = recCtx(), b = recCtx(), PA = { regions: [] }, PB = { regions: [] };
  S.drawPane('h', a, PA, 40, 100, 600, 1400);
  S.twin(b, PB, 40, 100, 600, 1400);
  eq(a.log.join('\n'), b.log.join('\n'), `in the headset a head drawn above a stats row, a sub and a custom row (and above a custom row with no draw), as a twin by hand (${a.log.length} calls)`);
  eq(regs(PA), regs(PB), 'the same regions, ids as given (no escaping in the headset)');
  S.CALLS.length = 0;
  for (const r of PA.regions) r.fn();
  eq(S.CALLS.join('; '), 'odd; own a<b; own x"y', 'each region pressed: the same act as its button on the page');
}

// ---- PANES in the headset: drawPane against the twin by hand
for (const bottom of [1400, 760, 560]) {
  const S = story(XDEF, REST, TWIN);
  const a = recCtx(), b = recCtx(), PA = { regions: [], hover: null }, PB = { regions: [], hover: null };
  S.drawPane('net', a, PA, 40, 100, 600, bottom);
  S.twin(b, PB, 40, 100, 600, bottom);
  eq(a.log.join('\n'), b.log.join('\n'), `drawPane against the twin by hand, the panel's bottom at ${bottom}: the same calls in the same state (${a.log.length} calls)`);
  eq(regs(PA), regs(PB), `the same clickable regions with their ids, the bottom at ${bottom} (${PA.regions.length} regions)`);
  if (bottom === 1400) {
    ok(a.log.some(l => l.startsWith('fillText(Only in the headset.')) && !a.log.some(l => l.includes('Only on the page')) && !a.log.some(l => l.includes('Hidden')), 'only: \'xr\' drawn, only: \'page\' and a row hidden by when() not');
    ok(a.log.some(l => /^fillText\(A note of all,.*;#b3a4ff;/.test(l)), 'a note\'s col: a VC colour by its name');
    eq(PA.regions.map(r => r.id).join(' '), 'ctl:rw:0 ctl:rw:0.1 across clear num:r view:top view:low', 'regions for each button with an act and the slider, none for a chip without');
    S.CALLS.length = 0;
    for (const r of PA.regions) if (r.fn) r.fn(); else if (r.drag) r.drag(54 + 0.5 * 572);
    eq(S.CALLS.join('; '), 'setCtl ring rw 0; setCtl ring rw 0.1; setPair 3 9; setPair null null; setNum r 5 true; view top; view low', 'each region pressed in the headset does the same act as its button on the page');
  }
  if (bottom === 560) ok(!a.log.some(l => l.includes('A note of')), 'the last note left out where its room is not left');
}
{
  const S = story(XDEF, REST), a = recCtx(), b = recCtx(), PA = { regions: [] }, PB = { regions: [] };
  S.X.tab = 'more'; S.X.on = true;
  S.drawTabPane(a, PA, 40, 100, 600, 1400);
  S.drawPane('more', b, PB, 40, 100, 600, 1400);
  ok(a.log.join('\n') === b.log.join('\n') && regs(PA) === 'm1 40 100 ' + PA.regions[0].w + ' 50 fn', 'drawTabPane draws X.tab\'s pane (a tab whose rows are a function)', regs(PA));
  const c = recCtx(), PC = { regions: [] };
  S.drawPane('none', c, PC, 40, 100, 600, 1400);
  ok(c.log.length === 0 && PC.regions.length === 0, 'a tab PANES does not describe: nothing drawn');
}

// ---- XDEF
{
  const S = story(XDEF, REST);
  eq(S.XKEYS.join(' '), 'a b mode r on pick', 'XKEYS: XDEF\'s fields in its order, an entry of two split');
  eq(JSON.stringify(S.X), '{"tab":"net","scene":"ring","ctl":{"ring":{"rw":"0.1"}},"t0":0,"a":3,"b":9,"mode":"all","r":2.5,"on":false,"pick":null,"pickT":0}', 'xFirst: each field\'s first value in X\'s literal, in place');
  const s0 = JSON.stringify(S.collabState());
  eq(s0, '{"tab":"net","scene":"ring","ctl":{"ring":{"rw":"0.1","view":"top"},"blob":{"c":"x"},"bare":{}},"a":3,"b":9,"mode":"all","r":2.5,"on":false,"pick":null}', 'collabState with no COLLAB_V: no v; tab, scene, every scene\'s controls, then XDEF\'s fields in order');
  S.CALLS.length = 0;
  S.collabApply(JSON.parse(s0));
  ok(JSON.stringify(S.collabState()) === s0 && S.CALLS.join() === 'renderAll', 'apply(state()) gives the same state back and calls no setter', S.CALLS.join('; '));
  S.CALLS.length = 0;
  S.collabApply({ tab: 'more', scene: 'blob', ctl: { ring: { rw: '0', view: 'low' }, blob: { c: 'y' } }, a: 5, b: 6, mode: 'some', r: 7.5, on: true, pick: 4, zz: 1, t0: 99, pickT: 5 });
  eq(S.CALLS.join('; '), 'showTab more; openScene blob; setCtl blob c y; setPair 5 6; setOn true; renderAll', 'a full state: the tab, the scene, the scene\'s controls, then each entry through its setter in XDEF\'s order (no setter: put into X)');
  eq(JSON.stringify(S.collabState()), '{"tab":"more","scene":"blob","ctl":{"ring":{"rw":"0","view":"low"},"blob":{"c":"y"},"bare":{}},"a":5,"b":6,"mode":"some","r":7.5,"on":true,"pick":4}', 'the state after: another scene\'s controls written in place, unknown and per-device fields (zz, t0, pickT) never read');
  ok(S.X.zz === undefined && S.X.t0 === 0 && S.X.pickT === 0, 'zz, t0 and pickT left as they were');
  const s1 = JSON.stringify(S.collabState());
  S.CALLS.length = 0;
  S.collabApply(JSON.parse(s1));
  ok(JSON.stringify(S.collabState()) === s1 && S.CALLS.join() === 'renderAll', 'apply(state()) again: the same, no setter', S.CALLS.join('; '));
  // (each bad value: its entry left as it is, the rest taken)
  const bad = [
    [{ a: 99, b: 1 }, 'a fails ok (the whole entry left)'], [{ a: 2.5, b: 1 }, 'a no int'], [{ a: '2', b: 1 }, 'a a string'], [{ a: 1, b: undefined }, 'b missing (an entry of two taken only whole)'], [{ a: 1, b: '6' }, 'b a string'],
    [{ mode: 'none' }, 'mode not in its list'], [{ mode: null }, 'mode null where its kind has no |null'], [{ mode: 3 }, 'mode no string'],
    [{ r: -1 }, 'r fails ok'], [{ r: 'x' }, 'r a string'], [{ r: NaN }, 'r NaN'], [{ r: Infinity }, 'r Infinity'],
    [{ on: 1 }, 'on a number for a bool'], [{ on: null }, 'on null'], [{ pick: 'x' }, 'pick a string'], [{ pick: 1.5 }, 'pick no int'],
  ];
  // (a state as it arrives: JSON, a field missing where v gives undefined; s1 put back before each)
  const arrive = v => { const s = Object.assign(JSON.parse(s1), v); for (const k in v) if (v[k] === undefined) delete s[k]; return s; };
  for (const [v, what] of bad) {
    S.collabApply(JSON.parse(s1));
    S.CALLS.length = 0;
    S.collabApply(arrive(v));
    ok(JSON.stringify(S.collabState()) === s1 && S.CALLS.join() === 'renderAll', 'a bad value ignored: ' + what, S.CALLS.join('; ') + ' ' + JSON.stringify(S.collabState()));
  }
  S.CALLS.length = 0;
  S.collabApply(Object.assign(JSON.parse(s1), { a: null, b: null, pick: null, r: 0 }));
  ok(S.X.a === null && S.X.b === null && S.X.pick === null && S.X.r === 0 && S.CALLS.join('; ') === 'setPair null null; renderAll', 'null where the kind allows it (an entry of two through its setter once), 0 where ok allows it', S.CALLS.join('; '));
  eq(S.sigMainX(), 'x|snd|xr|more|blob|{"ring":{"rw":"0","view":"low"},"blob":{"c":"y"}}|||some|0|true|', 'sigMainX: the tab, the scene, the controls and each XDEF field in order (null: empty)');
  for (const v of [null, 'x', 5, undefined]) { S.CALLS.length = 0; S.collabApply(v); ok(S.CALLS.length === 0, 'a state that is no object ignored: ' + v); }
  S.collabApply(JSON.parse(s1));
  S.CALLS.length = 0;
  S.collabApply(Object.assign(JSON.parse(s1), { tab: 'gone', scene: 'gone', ctl: { ring: { rw: '0.5' }, blob: { c: 3 }, gone: { x: 1 } } }));
  ok(S.CALLS.join() === 'renderAll' && S.X.tab === 'more' && S.X.scene === 'blob' && S.X.ctl.ring.rw === '0', 'a tab, a scene or a control\'s value the story has not: ignored', S.CALLS.join('; '));
  // (sigMainX: the shell's, then XDEF's fields)
  eq(S.sigMainX(), 'x|snd|xr|more|blob|{"ring":{"rw":"0","view":"low"},"blob":{"c":"y"}}|5|6|some|7.5|true|4', 'sigMainX follows the state applied (no sigMainXS in this story: nothing after the fields)');
}
{
  // (COLLAB_V: v first, a state of another v or none ignored; a kind a field of an entry of two; sigMainXS)
  const S = story(`const XDEF = { 'p q': { first: [1, 'x'], kind: ['int', 'str|null'] }, n: { first: 0, kind: 'int' } };`,
    `const COLLAB_V = 4;\nconst X = { tab: 'net', scene: 'bare', ctl: {}, ...xFirst() };\nconst PANES = {};\nconst sigMainXS = () => ['more', 7];`);
  const s0 = JSON.stringify(S.collabState());
  eq(s0, '{"v":4,"tab":"net","scene":"bare","ctl":{"ring":{"rw":"0","view":"top"},"blob":{"c":"x"},"bare":{}},"p":1,"q":"x","n":0}', 'collabState with COLLAB_V: v first');
  for (const v of [3, undefined, '4']) { S.CALLS.length = 0; S.collabApply(Object.assign(JSON.parse(s0), { v, n: 5 })); ok(S.X.n === 0 && S.CALLS.length === 0, 'a state of another v (or none) ignored whole: ' + v); }
  S.collabApply(Object.assign(JSON.parse(s0), { p: 2, q: null, n: 5 }));
  ok(S.X.p === 2 && S.X.q === null && S.X.n === 5, 'an entry of two with a kind a field (no setter: each put into X)', JSON.stringify(S.X));
  S.collabApply(Object.assign(JSON.parse(s0), { p: null, q: 'y' }));
  ok(S.X.p === 2 && S.X.q === null, 'its first field null where its kind has no |null: the entry left whole');
  eq(S.sigMainX(), 'x|snd|xr|net|bare|{}|2||0|more|7', 'sigMainX with the story\'s sigMainXS after XDEF\'s fields');
}

// ---- (step 15) the search parts: a PANES search row on the page (the box written once with its suggestions, then kept, the
// rows round it written again) and in the headset (searchField; the keyboard in place of the pane while open, drawKeyboard
// with no KBD: its defaults), a pick on each side (searchPick), sigMainX with the keyboard, needDecl for the search names
{
  const P5 = parts('e5_xr');
  for (const n of ['searchBox', 'attachSuggest']) ok(P4.has(n), `e4_explore.js has the part ${n}`);
  ok(P6.has('drawKeyboard') && P5.has('xrPickSuggestion'), 'e6_panels.js has drawKeyboard, e5_xr.js xrPickSuggestion');
  const SRC = `const X = { tab: 'find', scene: 'ring', ctl: {}, ...xFirst(), on: false };
const NUM = {}, sOf = (o, v) => v, vOf = (o, s) => s;
function setNum() {}
const ITEMS = [['ALPHA', 'first <one>', 'grp a'], ['BETA', 'second', 'grp b'], ['ALBA', 'third', 'grp a', '#ff0000']];
function matches(q, limit) { q = String(q || '').trim().toUpperCase(); return q ? ITEMS.map((it, i) => [it, i]).filter(([it]) => it[0].includes(q)).slice(0, limit).map(([, i]) => i) : []; }
const searchItem = (i, side) => (side === 'xr' ? ITEMS[i] : ITEMS[i].slice(0, 3));
function searchPick(i, text) { CALLS.push('pick ' + i + ' ' + text); X.on = i === 1; }
const PANES = { find: [
  { sub: () => 'Before ' + (X.on ? 'on' : 'off') },
  { head: 'Find', search: { page: 'Find a thing & more', xr: 'Search a thing' }, label: 'Search things' },
  { note: () => 'After ' + (X.on ? 'on' : 'off') },
], hid: [{ search: 'Hidden here', only: 'page' }, { note: 'Hid' }], shut: [{ search: 'Shut here', when: () => false }, { note: 'Shut' }] };`;
  const TXT = STUB + LIB + '\n' + take(P6, ['KROWS', 'searchField', 'drawKeyboard']) + '\n' + take(P5, ['xrPickSuggestion']) + '\n' + take(P4, ['searchBox', 'attachSuggest']) + '\n'
    + 'const XDEF = {};\n' + take(P4, NEW4) + '\n' + take(P6, ['sigMainX', 'drawPane', 'drawTabPane']) + '\n' + SRC + '\nreturn { X, XR, PAGE, CALLS, renderPane, drawPane, sigMainX, xrPickSuggestion };';
  const S = new Function(TXT)();
  // a fake pane: innerHTML split round the search box (an element of its own, kept by identity), its input and list
  const el = () => ({ L: {}, value: '', innerHTML: '', attrs: {}, cls: new Set(), addEventListener(t, f) { (this.L[t] = this.L[t] || []).push(f); }, setAttribute(k, v) { this.attrs[k] = v; },
    dispatchEvent(ev) { (this.L[ev.type] || []).forEach(f => f(ev)); return true; },
    get classList() { const c = this.cls; return { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x) }; } });
  const pane = { kids: [], writes: 0 };
  Object.defineProperty(pane, 'innerHTML', { get: () => pane.kids.map(k => k.html).join(''), set: v => {
    pane.writes++;
    const i = v.indexOf('<div class="search">'), j = i < 0 ? -1 : v.indexOf('</ul></div>', i) + 11;
    if (i < 0) { pane.kids = v ? [{ html: v }] : []; return; }
    const box = { html: v.slice(i, j), search: true, input: el(), list: el(), insertAdjacentHTML(w, h) { const at = pane.kids.indexOf(box); pane.kids.splice(w === 'beforebegin' ? at : at + 1, 0, { html: h }); } };
    pane.kids = [{ html: v.slice(0, i) }, box, { html: v.slice(j) }];
  } });
  Object.defineProperty(pane, 'childNodes', { get: () => pane.kids.slice() });
  const boxOf = () => pane.kids.find(k => k.search) || null;
  pane.querySelector = s => (s === ':scope > .search' ? boxOf() : s === '#q' ? (boxOf() || {}).input : s === '#qs' ? (boxOf() || {}).list : null);
  pane.removeChild = n => { pane.kids.splice(pane.kids.indexOf(n), 1); };
  S.PAGE['#pane-find'] = pane; S.PAGE['#q'] = null;
  S.renderPane('find');
  const BOX = '<div class="search"><input id="q" type="search" placeholder="Find a thing &amp; more" autocomplete="off" spellcheck="false" aria-label="Search things" role="combobox" aria-expanded="false" aria-controls="qs"><ul class="sugg" id="qs" role="listbox"></ul></div>';
  eq(pane.innerHTML, '<p class="sub">Before off</p>\n    <p class="grp-h">Find</p>\n    ' + BOX + '\n    <p class="note">After off</p>', 'a search row on the page: its head, then the box (searchBox, its words escaped), between the rows round it');
  const b0 = boxOf(), inp = b0.input, list = b0.list, fire = (o, t, ev) => (o.L[t] || []).forEach(f => f(ev || {}));
  ok(['input', 'focus', 'blur', 'keydown'].every(t => (inp.L[t] || []).length === 1) && (list.L.mousedown || []).length === 1, 'its suggestions attached once (attachSuggest: the input\'s four listeners and the list\'s mousedown)');
  inp.value = 'al'; fire(inp, 'input');
  eq(list.innerHTML, '<li role="option" data-i="0" aria-selected="false"><b>ALPHA</b><span>first &lt;one&gt;</span><em>grp a</em></li><li role="option" data-i="2" aria-selected="false"><b>ALBA</b><span>third</span><em>grp a</em></li>', 'typed: the matches written as searchItem(i, \'page\') gives them, escaped');
  ok(list.cls.has('on') && inp.attrs['aria-expanded'] === 'true', 'the list shown, aria-expanded true');
  let pd = 0;
  fire(inp, 'keydown', { key: 'ArrowDown', preventDefault: () => pd++ }); fire(inp, 'keydown', { key: 'ArrowDown', preventDefault: () => pd++ });
  ok(/data-i="2" aria-selected="true"/.test(list.innerHTML) && pd === 2, 'the arrows mark the second suggestion');
  S.CALLS.length = 0; fire(inp, 'keydown', { key: 'Enter', preventDefault: () => pd++ });
  eq(S.CALLS.join('; ') + ' / ' + inp.value + ' / ' + list.cls.has('on'), 'pick 2 al / ALBA / false', 'Enter picks the one marked: #q shows its name, searchPick(i, text), the list closed');
  inp.value = 'zz'; fire(inp, 'input');
  ok(!list.cls.has('on') && inp.attrs['aria-expanded'] === 'false', 'a query with no match: the list closed');
  S.CALLS.length = 0; fire(inp, 'keydown', { key: 'Enter', preventDefault: () => {} });
  eq(S.CALLS.join('; '), 'pick null zz', 'Enter with none marked: searchPick(null, the text typed)');
  inp.value = 'b'; fire(inp, 'input'); S.CALLS.length = 0;
  fire(list, 'mousedown', { target: { closest: () => ({ dataset: { i: '1' } }) }, preventDefault: () => {} });
  eq(S.CALLS.join('; ') + ' / ' + inp.value, 'pick 1 b / BETA', 'a suggestion clicked: picked (searchPick), #q shows its name');
  const w0 = pane.writes;
  S.renderPane('find');
  ok(pane.writes === w0 && boxOf() === b0 && b0.input === inp, 'a redraw keeps the box (the same element, its input and listeners): innerHTML not written again');
  eq(pane.innerHTML, '<p class="sub">Before on</p>\n    <p class="grp-h">Find</p>' + BOX + '<p class="note">After on</p>', 'the rows round the kept box written again from the state');
  // (the fix round) a redraw while the list is open writes it again from the matches now (the mark goes); a closed list stays shut
  inp.value = 'al'; fire(inp, 'input'); fire(inp, 'keydown', { key: 'ArrowDown', preventDefault: () => {} });
  const marked = /aria-selected="true"/.test(list.innerHTML);
  inp.value = 'alb'; S.renderPane('find');
  ok(marked && list.cls.has('on') && !/aria-selected="true"/.test(list.innerHTML) && (list.innerHTML.match(/<li /g) || []).length === 1 && /ALBA/.test(list.innerHTML), 'a redraw with the list open: the list written again from matches now, the mark gone', list.innerHTML);
  fire(inp, 'keydown', { key: 'Escape' }); const lw = list.innerHTML; inp.value = 'al'; S.renderPane('find');
  ok(!list.cls.has('on') && list.innerHTML === lw, 'a redraw with the list closed: it stays closed, not written again');
  // the headset: searchField, then the keyboard while open (no KBD: the defaults)
  const P = { regions: [], hover: null, h: 1536, w: 1024 }, c1 = recCtx();
  S.drawPane('find', c1, P, 40, 200, 944, 1400);
  ok(P.regions.some(r => r.id === 'search') && c1.log.some(l => /^fillText\(Search a thing,/.test(l)), 'in the headset a search row is searchField with its headset words');
  ok(c1.log.some(l => /^fillText\(After on,/.test(l)) && c1.log.some(l => /^fillText\(Before on,/.test(l)), 'the rows round it drawn too');
  P.regions.find(r => r.id === 'search').fn();
  eq(JSON.stringify(S.XR.kbd), '{"open":true,"q":""}', 'searchField pressed: the keyboard opens, empty');
  const sig0 = (S.XR.kbd.open = false, S.sigMainX()); S.XR.kbd.open = true; S.XR.kbd.q = 'al';
  eq(S.sigMainX(), sig0 + '|true|al', 'sigMainX: the keyboard\'s state added while it is open or typed in (nothing added otherwise: hello\'s and soil\'s signatures as before)');
  P.regions.length = 0; const c2 = recCtx();
  S.drawPane('find', c2, P, 40, 200, 944, 1400);
  const ids = P.regions.map(r => r.id);
  ok(ids.includes('sug:0') && ids.includes('sug:2') && ids.includes('key:Q') && ids.includes('key:1') && ids.includes('key:dash') && ids.includes('key:done') && !ids.includes('search'), 'open: the keyboard in place of the pane (its suggestions, letters, the digits, the dash, Choose)', ids.join(' '));
  ok(c2.log.some(l => /^fillText\(Search with the keys below,/.test(l)) && c2.log.some(l => /^fillText\(ALBA,/.test(l)) && c2.log.some(l => /^fillText\(third,.*#ff0000;/.test(l)) === false && c2.log.some(l => /^fillText\(grp a,.*;#ff0000;/.test(l)),
    'with no KBD: the default hint, each suggestion\'s name and line, a note in its own colour where searchItem gives one');
  eq(c2.log.find(l => /^fillText\(Choose /.test(l)).split(',')[0], 'fillText(Choose ALPHA', 'the last key chooses the first suggestion');
  S.CALLS.length = 0; P.regions.find(r => r.id === 'sug:2').fn();
  eq(S.CALLS.join('; ') + ' / ' + JSON.stringify(S.XR.kbd), 'pick 2 al / {"open":false,"q":""}', 'a suggestion pressed (xrPickSuggestion): the keyboard closes and empties, searchPick(i, the text typed)');
  S.XR.kbd.open = true; S.XR.kbd.q = 'zz'; P.regions.length = 0; const c3 = recCtx();
  S.drawPane('find', c3, P, 40, 200, 944, 1400);
  ok(c3.log.some(l => /^fillText\(Nothing matches “zz”\.,/.test(l)) && c3.log.some(l => /^fillText\(Close,/.test(l)), 'no match: "Nothing matches" (no noun stated), the last key Close');
  P.regions.find(r => r.id === 'key:done').fn();
  ok(!S.XR.kbd.open, 'Close pressed: the keyboard shut');
  S.XR.kbd.open = true; S.XR.kbd.q = ''; P.regions.length = 0;
  S.drawPane('find', recCtx(), P, 40, 200, 944, 1400);
  P.regions.find(r => r.id === 'key:B').fn(); P.regions.find(r => r.id === 'key:7').fn(); P.regions.find(r => r.id === 'key:dash').fn(); P.regions.find(r => r.id === 'key:back').fn();
  eq(S.XR.kbd.q, 'B7', 'the keys type (a letter, a digit, the dash, Delete)');
  // (the fix round) the keyboard left open: a tab whose search row the headset does not draw (only: 'page', when() false)
  // draws its pane, not the keyboard
  for (const t of ['hid', 'shut']) {
    P.regions.length = 0; const c4 = recCtx();
    S.drawPane(t, c4, P, 40, 200, 944, 1400);
    ok(!P.regions.some(r => /^key:/.test(r.id)) && c4.log.some(l => new RegExp(`^fillText\\(${t === 'hid' ? 'Hid' : 'Shut'},`).test(l)) && !c4.log.some(l => /here,/.test(l)), `the keyboard open, tab ${t}: its search row not drawn in the headset, so its pane, not the keyboard`);
  }
  S.XR.kbd.open = false; S.XR.kbd.q = '';
  // needDecl: what the search parts read
  eq(needDecl('//#use searchBox attachSuggest drawKeyboard\n').length, 4, 'needDecl: attachSuggest and drawKeyboard without matches, searchItem, KROWS and xrPickSuggestion: each named once', needDecl('//#use searchBox attachSuggest drawKeyboard\n').join(' / '));
  ok(/declares no searchItem \(const searchItem = \(i, side\)/.test(needDecl('function matches(q, limit) {}\n//#use attachSuggest\n')[0] || ''), 'needDecl: a missing searchItem told how to declare it', needDecl('function matches(q, limit) {}\n//#use attachSuggest\n').join(' / '));
  const MS = 'function matches(q, limit) {}\nconst searchItem = (i, side) => [];\n';
  eq(needDecl(MS + '//#use attachSuggest KROWS drawKeyboard\nfunction xrPickSuggestion(i) {}\n').length, 0, 'needDecl: matches a function, searchItem a const, KROWS taken, xrPickSuggestion the story\'s own: nothing refused (endo, lbi, nmd)');
  ok(/neither takes nor declares KROWS \(take the part: \/\/#use KROWS/.test(needDecl(MS + '//#use drawKeyboard xrPickSuggestion\nfunction searchPick(i, t) {}\n').join(' / ')) && needDecl(MS + '//#use drawKeyboard xrPickSuggestion\nfunction searchPick(i, t) {}\n').length === 1,
    'needDecl (fix round): drawKeyboard without KROWS refused, a part told to be taken; xrPickSuggestion taken as a part counts', needDecl(MS + '//#use drawKeyboard xrPickSuggestion\nfunction searchPick(i, t) {}\n').join(' / '));
  ok(/declares no searchPick/.test(needDecl('const searchItem = () => [];\n//#use xrPickSuggestion\n')[0] || ''), 'needDecl: xrPickSuggestion without searchPick refused');
  // (the fix round) a PANES search row: renderPane and drawPane read the search parts and the story's pick
  const ROW = "const PANES = { find: [{ sub: 'x' }, { head: 'Find', search: { page: 'Find', xr: 'Search' } }] };\n";
  const rowBad = needDecl(ROW + MS + '//#use renderPane drawPane\n');
  eq(rowBad.map(m => m.split(' which reads ')[1].split(',')[0]).join(' '), 'searchBox attachSuggest searchPick searchField drawKeyboard', 'needDecl: a search row with renderPane and drawPane alone: the box, the suggestions, the pick, the field and the keyboard refused', rowBad.join(' / '));
  ok(rowBad.every(m => /^main\.js names (renderPane|drawPane) and its PANES holds a search row, which reads /.test(m)), 'needDecl: each told it is for the search row');
  eq(needDecl(ROW + MS + 'function searchPick(i, t) {}\n//#use renderPane drawPane searchBox attachSuggest searchField KROWS drawKeyboard xrPickSuggestion\n').length, 0, 'needDecl: a search row with every part taken and matches, searchItem, searchPick declared: nothing refused');
  eq(needDecl("const PANES = { find: [{ note: 'search: here' }] };\nconst Y = { search: 1 };\n//#use renderPane drawPane\n").length, 0, 'needDecl: no search row (a note\'s words, a search key outside PANES): nothing asked beyond PANES');
  ok(paneSearch("const PANES = { find: () => [{ 'search': 'x' }] };\n") && paneSearch(ROW) && !paneSearch("const PANES = { find: [{ sub: '{ search: 1 }' }] };\nconst Q = { search: 2 };\n") && !paneSearch('const XDEF = { search: 1 };\n'),
    'paneSearch: a search key in PANES (a quoted key, a tab given by a function); not in a string, after PANES or without PANES');
  const pf = n => proof('x', { needs: n }, '//#from e1_head\n' + ROW, '').filter(b => /search row/.test(b));
  ok(pf(310).length === 1 && new RegExp(`raise needs to ${SEARCH_ROW_FLOOR}`).test(pf(310)[0]) && pf(SEARCH_ROW_FLOOR).length === 0, `proof: a story put together with a search row needs ${SEARCH_ROW_FLOOR} (SEARCH_ROW_FLOOR)`, pf(310).join(' / '));
}

// ---- the v rule: the shape read from the text
{
  const sets = `SETS.ring = function (K) {\n  const controls = [{ key: 'rw', options: [['0', 'None']] }, { key: 'view', label: 'View', options: [] }];\n  return { controls };\n};\nSETS.blob = function (K) { return { controls: [{ key: "c", options: [] }], other: { key: 'no' } }; };\nSETS.bare = function (K) { return {}; };\n`;
  eq(JSON.stringify(setControls(sets)), '{"ring":["rw","view"],"blob":["c"]}', 'setControls: each set\'s controls\' keys (controls = [...] or controls: [...]), a key elsewhere not taken');
  const F = t => [{ text: t }];
  const x = `const XDEF = {\n  'a b': { first: [1, 2], kind: 'int|null', ok: i => i > 0 },\n  mode: { first: 'all', kind: 'str', in: ['all', 'some'] },\n  "p q": { first: [0, ''], kind: ['num', 'str|null'], set: (p, q) => go({ kind: 'x' }) },\n};\n`;
  let S = stateShape(F(x + 'const COLLAB_V = 3;\nconst SCENES = [[\'ring\', \'Ring\'], [\'bare\', \'Bare\']];\n'), sets);
  eq(JSON.stringify(S), '{"shape":{"v":3,"fields":[["a","int|null"],["b","int|null"],["mode","str"],["p","num"],["q","str|null"]],"ctl":{"ring":["rw","view"],"bare":[]}},"bad":[]}', 'stateShape: XDEF\'s fields and kinds in order (a kind a field; a kind inside a setter not read), COLLAB_V, SCENES\' scenes\' controls');
  S = stateShape(F(x + 'const SCENES = setNames(SETS).map(k => [k, k]);\n'), sets);
  eq(JSON.stringify(S.shape), '{"v":null,"fields":[["a","int|null"],["b","int|null"],["mode","str"],["p","num"],["q","str|null"]],"ctl":{"ring":["rw","view"],"blob":["c"]}}', 'no COLLAB_V: v null; SCENES not written out: every set with controls');
  S = stateShape(F(x + 'const SCENES = [[\'ring\', \'Ring\'], [\'blob\', \'Blob\'], [\'bare\', \'Bare\']];\nconst HIDE_CTL = { ring: [\'view\'], blob: [\'c\'] };\nconst OWN_CTL = { bare: [{ key: \'liver\', label: \'Liver\', options: [[\'out\', \'Out\']] }], ring: [{ key: "extra", options: [] }] };\n'), sets);
  eq(JSON.stringify(S.shape.ctl), '{"ring":["rw","extra"],"blob":[],"bare":["liver"]}', 'HIDE_CTL\'s keys out of a set\'s controls, OWN_CTL\'s added after them (as allCtl)');
  ok(stateShape(F('const X = {};\n'), sets) === null, 'a story with no XDEF: not checked (null)');
  S = stateShape(F(`const XDEF = { a: { first: 1 }, b: { first: 1, kind: 'integer' }, 'c d': { first: [1, 2], kind: ['int'] }, e: { first: 1, kind: K.kind } };\n`), sets);
  eq(S.bad.length, 4, 'stateShape refuses a field with no kind, a kind that is none, a list of the wrong length and a kind not written out', S.bad.join(' / '));
  ok(/'integer' is none of/.test(S.bad.join(' ')), 'its message names the kind', S.bad.join(' / '));
  S = stateShape(F('const XDEF = {};\nconst SCENES = [[\'ring\', \'Ring\']];\n'), sets);
  eq(JSON.stringify(S), '{"shape":{"v":null,"fields":[],"ctl":{"ring":["rw","view"]}},"bad":[]}', 'an XDEF written empty (the template\'s): no fields, the controls still checked');
  ok(stateShape(F('const XDEF = { ...MORE };\n'), sets).bad.length === 1 && stateShape(F('const XDEF = { [k]: { first: 1, kind: \'int\' } };\n'), sets).bad.length === 1, 'an XDEF with a spread or a computed key (no field the check can read): refused');
  // (needDecl: a part that reads XDEF or PANES, in a story that declares neither)
  ok(needDecl('//#use renderPane paneClick\nconst X = {};\n').length === 1 && /declares no PANES/.test(needDecl('//#use renderPane\n')[0]), 'needDecl: renderPane without PANES refused');
  ok(needDecl('//#use collabState sigMainX\n//#use drawPane\n').length === 2, 'needDecl: XDEF and PANES each named once', needDecl('//#use collabState sigMainX\n//#use drawPane\n').join(' / '));
  ok(needDecl('const XDEF = {};\nconst PANES = {};\n//#use collabState renderPane\n').length === 0, 'needDecl: both declared, nothing refused');
  ok(needDecl('//#use collabView collabSetView\n').length === 0, 'needDecl: a story that takes none of the new parts, nothing refused');
  ok(JSON.parse(shapeText({ v: 1, fields: [['a', 'int']], ctl: { r: ['x'] } })).v === 1, 'shapeText: the record\'s text reads back as JSON');
  ok(JSON.parse(shapeText({ v: 1, fields: [], ctl: {} }, true)).draft === true && !('draft' in JSON.parse(shapeText({ v: 1, fields: [], ctl: {} }))), 'shapeText (F8): a draft record says draft, a sealed one does not');
}

// ---- the v rule: made-up packages built by hello's own build
{
  const HELLO = path.join(ROOT, 'packages', 'hello');
  const pkg = path.join(TMP, 'packages', 'vtest'), src = path.join(pkg, 'src'), e4f = path.join(src, 'engine', 'e4_explore.js'), rec = path.join(src, 'shape.json');
  fs.mkdirSync(pkg, { recursive: true });
  fs.cpSync(path.join(HELLO, 'src'), src, { recursive: true, filter: f => !/[\\/](shape\.json|program\.json|shots)$/.test(f) });
  const sj = JSON.parse(fs.readFileSync(path.join(HELLO, 'story.json'), 'utf8'));
  sj.key = 'vtest'; delete sj.engine;   // (the whole program: the proof against engine.js is the real stories' --check)
  fs.writeFileSync(path.join(pkg, 'story.json'), JSON.stringify(sj, null, 2) + '\n');
  const e4 = fs.readFileSync(e4f, 'utf8');
  const run = (...a) => { const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), ...a, '--root', ROOT], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
  const edit = f => fs.writeFileSync(e4f, f(e4));
  ok(/^const COLLAB_V = 1;$/m.test(e4) && /^  'a b': \{ first: \[A0, B0\], kind: 'int\|null'/m.test(e4), 'hello states COLLAB_V 1 and XDEF\'s a b as this test edits them');
  let r = run();
  ok(r.code === 0 && /wrote packages\/vtest\/src\/shape\.json \(the shared state's shape, v 1\)/.test(r.out), 'the first build records the shape', r.out);
  eq(fs.existsSync(rec) && fs.readFileSync(rec, 'utf8'), fs.readFileSync(path.join(HELLO, 'src', 'shape.json'), 'utf8'), 'the record as hello\'s own (v 1, a b, ring\'s rw view)');
  r = run('--check');
  ok(r.code === 0 && /the shared state's shape is the one src\/shape\.json records with v 1 \(a b; ring rw view\)/.test(r.out), '--check passes', r.out);
  const before = fs.readFileSync(rec, 'utf8');
  const addZ = t => t.replace("  'a b': {", "  zz: { first: 0, kind: 'int' },\n  'a b': {");
  edit(addZ);
  r = run();
  ok(r.code === 1 && /field zz \(int\) new/.test(r.out) && /raise COLLAB_V/.test(r.out) && fs.readFileSync(rec, 'utf8') === before, 'a field added under the same COLLAB_V: the write fails (raise COLLAB_V), the record kept', r.out);
  r = run('--check');
  ok(r.code === 1 && /raise COLLAB_V/.test(r.out), '--check fails the same way', r.out);
  edit(t => addZ(t).replace('const COLLAB_V = 1;', 'const COLLAB_V = 2;'));
  r = run('--check');
  ok(r.code === 1 && /shape\.json is out of date/.test(r.out), 'COLLAB_V raised: --check wants the record written', r.out);
  r = run();
  ok(r.code === 0 && /shape, v 2\)/.test(r.out) && JSON.parse(fs.readFileSync(rec, 'utf8')).fields.map(f => f[0]).join(' ') === 'zz a b', 'COLLAB_V raised: the write passes and records v 2 with zz', r.out);
  ok(run('--check').code === 0, '--check then passes');
  // (F8) a draft record, as new.mjs starts one, for a hidden story (new.mjs writes list "hidden"): a changed shape under the
  // same COLLAB_V recorded again, the draft kept and said
  const sjAs = list => fs.writeFileSync(path.join(pkg, 'story.json'), JSON.stringify({ ...sj, list }, null, 2) + '\n');
  sjAs('hidden');
  fs.writeFileSync(rec, fs.readFileSync(rec, 'utf8').replace('\n  "v": ', '\n  "draft": true,\n  "v": '));
  edit(t => addZ(t).replace('const COLLAB_V = 1;', 'const COLLAB_V = 2;').replace('  zz: {', "  zy: { first: 0, kind: 'int' },\n  zz: {"));
  r = run();
  ok(r.code === 0 && /a draft: changed \(field zy \(int\) new\) and recorded again under the same v/.test(r.out) && JSON.parse(fs.readFileSync(rec, 'utf8')).draft === true && JSON.parse(fs.readFileSync(rec, 'utf8')).fields.map(f => f[0]).join(' ') === 'zy zz a b',
    'a draft record (F8): a changed shape under the same COLLAB_V recorded again, the draft kept, said', r.out);
  r = run('--check');
  ok(r.code === 0 && /records with v 2, a draft while the story is hidden and until it is first published/.test(r.out), 'a draft record: --check passes and says it is a draft', r.out);
  // (the review of F8) a listed story's draft waits no more: story.json's list not "hidden", a changed shape under the same
  // COLLAB_V fails (the record kept, the draft line too, and said), and the build seals the record (--check wants it)
  sjAs(sj.list);
  const zx = t => addZ(t).replace('const COLLAB_V = 1;', 'const COLLAB_V = 2;').replace('  zz: {', "  zx: { first: 0, kind: 'int' },\n  zy: { first: 0, kind: 'int' },\n  zz: {");
  const drafted = fs.readFileSync(rec, 'utf8');
  edit(zx);
  r = run();
  ok(r.code === 1 && /field zx \(int\) new/.test(r.out) && /COLLAB_V is still 2/.test(r.out) && /says draft, but story\.json's list is "experiments", not "hidden"/.test(r.out) && fs.readFileSync(rec, 'utf8') === drafted,
    'a draft record of a listed story (review of F8): a field added under the same COLLAB_V fails, the record kept, the reason said', r.out);
  edit(t => addZ(t).replace('const COLLAB_V = 1;', 'const COLLAB_V = 2;').replace('  zz: {', "  zy: { first: 0, kind: 'int' },\n  zz: {"));
  r = run('--check');
  ok(r.code === 1 && /shape\.json is out of date \(a draft, but story\.json's list is "experiments", not "hidden": the build seals it\)/.test(r.out), 'a draft record of a listed story, the shape the same: --check wants it sealed', r.out);
  r = run();
  ok(r.code === 0 && /shape, v 2, sealed: story\.json's list is "experiments"/.test(r.out) && !('draft' in JSON.parse(fs.readFileSync(rec, 'utf8'))) && JSON.parse(fs.readFileSync(rec, 'utf8')).fields.map(f => f[0]).join(' ') === 'zy zz a b',
    'a draft record of a listed story: the build seals it (the draft line gone, the shape kept)', r.out);
  ok(run('--check').code === 0, 'sealed: --check then passes');
  edit(t => addZ(t).replace('const COLLAB_V = 1;', 'const COLLAB_V = 2;').replace("first: [A0, B0], kind: 'int|null'", "first: [A0, B0], kind: 'int'"));
  r = run();
  ok(r.code === 1 && /field a int\|null -> int/.test(r.out) && /COLLAB_V is still 2/.test(r.out), 'a kind changed under the same COLLAB_V: fails', r.out);
  edit(t => addZ(t).replace('const COLLAB_V = 1;\n', ''));
  r = run();
  ok(r.code === 0 && /shape, v null\)/.test(r.out), 'COLLAB_V taken out (v changed): the record written with v null', r.out);
  edit(t => t.replace('const COLLAB_V = 1;\n', ''));
  r = run();
  ok(r.code === 1 && /field zz gone/.test(r.out) && /states no COLLAB_V: add one/.test(r.out), 'a shape change in a story with no COLLAB_V: told to add one', r.out);
  fs.renameSync(rec, rec + '.aside');
  edit(t => t);
  r = run('--check');
  ok(r.code === 1 && /shape\.json is missing/.test(r.out), 'the record missing: --check fails', r.out);
  edit(t => t.replace("kind: 'int|null'", "kind: 'integer'"));
  r = run();
  ok(r.code === 1 && /'integer' is none of/.test(r.out), 'a kind that is no kind: the build fails', r.out);
  edit(t => t.replace(/^const XDEF = \{[\s\S]*?^\};\n/m, ''));
  r = run();
  ok(r.code === 1 && /names XKEYS, which reads XDEF, but the story declares no XDEF/.test(r.out), 'a part that reads XDEF in a story with none: the build fails', r.out);
  edit(t => t.replace(/^const PANES = \{[\s\S]*?^\};\n/m, ''));
  r = run();
  ok(r.code === 1 && /reads PANES, but the story declares no PANES/.test(r.out), 'a part that reads PANES in a story with none: the build fails', r.out);
}
// ---- (airports on the template) the rows list, seg, big, plot and ends, the bar, the kind 'int[]'
{
  const NEWP4 = ['itemAttrs', 'listHtml', 'segHtml', 'plotHtml', 'endsHtml', 'paneEnter'], NEWP6 = ['stats~3', 'drawList', 'drawSeg', 'drawPlot', 'drawEnds', 'drawFootX~2', 'sigFootX'];
  for (const n of NEWP4) ok(P4.has(n), `e4_explore.js has the part ${n}`);
  for (const n of NEWP6) ok(P6.has(n), `e6_panels.js has the part ${n}`);
  const LIB2 = (take(P1, ['esc']) + '\n' + take(P3, ['swCol', 'inkCol']) + '\n' + take(P4, ['chip', 'statsHtml~2', 'numOf', 'ctlsOf', 'ctlOf', 'ctlValue', 'sceneCtl', ...NEWP4.filter(n => n !== 'paneEnter')]) + '\n'
    + take(P6, ['VC', 'vfont', 'rr', 'wrapLines', 'textBlock', 'fitText', 'vButton', 'swatch', 'head~2', 'vSlider', 'flow', 'numRow', ...NEWP6.filter(n => !/FootX|sigFootX/.test(n))])).replace(/^(function (setFont|textW)\b|const (setFont|textW) =)/m, m => m);
  const XD2 = `const XDEF = { closed: { first: [], kind: 'int[]', set: c => { CALLS.push('setClosed ' + JSON.stringify(c)); X.closed = c; } }, ends: { first: null, kind: 'int[]|null' } };`;
  const RS2 = `const X = { tab: 'list', scene: 'ring', ctl: {}, t0: 0, ...xFirst(), col: 'plain', k: 4 };
const NUM = { k: { label: 'Lines', text: v => v + '', min: 0, max: 10, step: 1, col: '#46d9ff' } };
const sOf = (o, v) => v, vOf = (o, s) => s;
function setNum(k, v) { CALLS.push('setNum ' + k + ' ' + v); X[k] = v; }
const ITEMS = side => [1, 2, 3].map(i => ({ id: 'hub:' + i, n: i, name: 'N' + i + '&', line: { page: 'p' + i, xr: 'x' + i }, note: i * 10 + '', on: i === 2, act: () => CALLS.push('hub ' + i) }));
const PANES = {
  list: [
    { list: ITEMS, look: 'rank', max: { page: 2, xr: 3 }, more: n => n + ' more' },
    { list: [{ id: 'comm:0', name: 'Europe', note: '5 airports', sw: '#46d9ff', small: 'hubs', on: true, act: () => CALLS.push('comm 0') }], look: 'legend' },
    { list: [{ name: 'A to B', line: 'a to b', note: '9 km' }], look: 'hops', col: 'violet' },
    { big: () => '77%', col: 'amber' },
    { plot: () => ({ xs: [0, 5, 10], max: 10, lines: [[[1, 0.5, 0], 'red']], mark: 5, base: 0 }), label: 'curve', keys: [['first', 'red']], tail: ', up to 10.' },
    { ends: [{ id: 'pf', label: 'From', value: () => 'AMS', pick: () => {}, on: () => true, hint: '(pick)', act: () => CALLS.push('end pf') },
      { id: 'pt', label: 'To', value: () => '', pick: () => {}, act: () => CALLS.push('end pt') }] },
  ],
  bar: [
    { seg: 'Color', items: () => ['plain', 'deg'].map(v => ({ id: 'col:' + v, label: v, on: X.col === v, act: () => { CALLS.push('col ' + v); X.col = v; } })) },
    { seg: 'Lines', num: 'k', only: 'page', cls: 'opt' },
    { seg: 'Zoom', same: true, only: 'xr', items: [{ id: 'z+', label: '+', act: () => CALLS.push('z+') }] },
  ],
};`;
  const OUT2 = 'X, XDEF, xFirst, collabApply, collabState, renderPane, paneClick, drawPane, drawFootX, sigFootX, PAGE, CALLS, PANE_ACT, xOk';
  const S = new Function(STUB + LIB2 + '\n' + XD2 + '\n' + take(P4, NEW4) + '\n' + take(P6, ['sigMainX', 'drawPane', 'drawTabPane', 'drawFootX~2', 'sigFootX']) + '\n' + RS2 + `\nreturn { ${OUT2} };`)();
  S.PAGE['#pane-list'] = { innerHTML: '', querySelector: () => null }; S.PAGE['#viewctl'] = { innerHTML: '', querySelector: () => null };
  S.renderPane('list'); S.renderPane('bar');
  const h = S.PAGE['#pane-list'].innerHTML, b = S.PAGE['#viewctl'].innerHTML;
  ok(/<ol class="rank"><li data-act="hub" data-v="1"><i>1<\/i><b>N1&amp;<\/b><span>p1<\/span><em>10<\/em><\/li><li data-act="hub" data-v="2" aria-pressed="true">/.test(h) && !/N3/.test(h) && /<p class="caption">1 more<\/p>/.test(h), 'list rank on the page: numbered, escaped, the page words, its on, max 2 and the more line', h.slice(0, 400));
  ok(/<ul class="legend comm"><li data-act="comm" data-v="0" tabindex="0" role="button" aria-pressed="true"><span class="sw" style="background:#46d9ff"><\/span>Europe<em>5 airports<\/em>/.test(h), 'list legend: a button row with its swatch and note');
  ok(/<ol class="hops violet"><li><div><b>A to B<\/b><br><span>a to b<\/span><\/div><span>9 km<\/span><\/li><\/ol>/.test(h), 'list hops in its colour');
  ok(/<div class="result amber">77%<\/div>/.test(h), 'big: the result in its colour', (h.match(/<div class="result[^<]*<\/div>/) || [''])[0]);
  ok(/<svg class="curve" viewBox="0 0 300 150"[^>]*aria-label="curve">/.test(h) && /stroke="var\(--red\)"/.test(h) && /points="0\.0,10\.0 150\.0,80\.0 300\.0,150\.0"/.test(h) && /stroke-dasharray="3 3"/.test(h) && /<span style="color:var\(--red\)">first<\/span>, up to 10\./.test(h), 'plot: the line scaled 0 to 1 and 0 to max, the mark, the keys and tail');
  ok(/<div class="row" data-keep="ends"><div class="field"><label for="pf">From<\/label><input id="pf"[^>]*value="AMS">/.test(h) && /<input id="pt"[^>]*value="">/.test(h), 'ends: two fields with their labels and values');
  ok(/<div class="grp"><span>Color<\/span><div class="seg" role="group" aria-label="Color"><button type="button" data-act="col" data-v="plain" aria-pressed="true">plain<\/button><button type="button" data-act="col" data-v="deg" aria-pressed="false">deg<\/button><\/div><\/div>/.test(b), 'seg in #viewctl (the tab bar with no pane of its own): the bar\'s grp and seg look', b.slice(0, 300));
  ok(/<div class="grp opt" data-keep="num:k"><span>Lines<\/span><input type="range" data-num="k" min="0" max="10" step="1" value="4"/.test(b) && !/Zoom/.test(b), 'seg with num: a slider in a kept grp with its cls; a headset-only seg left out on the page');
  const click = (sel, attrs) => { const d = {}; attrs.replace(/data-([a-z]+)="([^"]*)"/g, (_, k, v) => { d[k] = v; }); const pane = sel === '#viewctl' ? { id: 'viewctl' } : { id: 'pane-list' };
    const el = { dataset: d, closest: s => (s === '[data-act]' ? el : s.startsWith('.pane') ? pane : null) }; S.CALLS.length = 0; const t = S.paneClick({ target: el }); return (t ? '+' : '-') + S.CALLS.join('; '); };
  eq([click('#pane-list', 'data-act="hub" data-v="1"'), click('#pane-list', 'data-act="comm" data-v="0"'), click('#viewctl', 'data-act="col" data-v="deg"')].join(' | '), '+hub 1 | +comm 0 | +col deg', 'paneClick: a list row\'s act, a legend\'s act and the bar\'s seg in #viewctl');
  // the headset
  const ctx = recCtx(); ctx.setLineDash = () => {};
  const P = { w: 1024, h: 1536, regions: [] };
  S.drawPane('list', ctx, P, 40, 40, 944, 1500);
  const ids = P.regions.map(r => r.id);
  ok(['hub:1', 'hub:2', 'hub:3', 'comm:0', 'end:pf', 'end:pt'].every(i => ids.includes(i)), 'drawPane: list rows (max 3 in the headset), the legend\'s row and both ends are regions', ids.join(' '));
  ok(ctx.log.some(l => /^fillText\(x1,/.test(l)) && ctx.log.some(l => /^fillText\(77%,/.test(l)) && ctx.log.some(l => /^fillText\(From \(pick\),/.test(l)) && ctx.log.some(l => /^fillText\(AMS,/.test(l)), 'drawPane: the headset words, the big result, an end\'s hint while on and its value');
  S.CALLS.length = 0; for (const id of ['hub:3', 'comm:0', 'end:pt']) P.regions.find(r => r.id === id).fn();
  eq(S.CALLS.join('; '), 'hub 3; comm 0; end pt', 'the headset regions pressed: their acts');
  const F = { w: 1024, h: 200, regions: [] }; S.drawFootX(recCtx(), F);
  const fid = F.regions.map(r => r.id).join(' ');
  eq(fid, 'col:plain col:deg z+', 'drawFootX: the bar\'s seg rows in the headset (the page-only slider left out, Zoom on the same line)');
  S.X.col = 'plain'; const sg = S.sigFootX(); S.X.col = 'deg'; ok(S.sigFootX() !== sg, 'sigFootX changes with a seg\'s on', sg);
  // the kind 'int[]'
  const L = { kind: 'int[]' }, LN = { kind: 'int[]|null' };
  ok(S.xOk(L, [1, 2]) && S.xOk(L, []) && !S.xOk(L, [1.5]) && !S.xOk(L, 3) && S.xOk(LN, null) && !S.xOk(L, null), "xOk: 'int[]' a list of whole numbers, |null also null", [S.xOk(L, [1, 2]), S.xOk(L, [1.5]), S.xOk(LN, null)].join(' '));
  const said = () => S.CALLS.filter(c => c !== 'renderAll').join('; ');
  S.CALLS.length = 0; S.X.closed = [3, 4]; S.collabApply({ closed: [3, 4], ends: null });
  eq(said(), '', "xApply: an equal list (another array) calls no setter");
  S.collabApply({ closed: [4], ends: [1, 2] });
  ok(said() === 'setClosed [4]' && JSON.stringify(S.X.ends) === '[1,2]', "xApply: a changed list through its setter, one with no setter set", said() + ' ' + JSON.stringify(S.X.ends));
  S.CALLS.length = 0; S.collabApply({ closed: [1.5], ends: 'x' }); eq(said(), '', "xApply: a list with a fraction or a string for 'int[]' refused");
  // the build's rules for these rows
  const PN = "const PANES = { a: [{ list: () => [], look: 'rank' }, { seg: 'C', items: [] }, { plot: () => null }, { ends: [] }, { big: '1' }] };\n";
  ok(paneHas(PN, ['list']) && paneHas(PN, ['seg']) && paneHas(PN, ['plot']) && paneHas(PN, ['ends']) && !paneHas("const PANES = { a: [{ sub: 'list: x' }] };\n", ['list']), 'paneHas: each row kind in PANES; not in a string');
  const nd = needDecl(PN + '//#use renderPane drawPane\n').join(' / ');
  ok(['listHtml', 'itemAttrs', 'drawList', 'segHtml', 'drawSeg', 'plotHtml', 'drawPlot', 'endsHtml', 'drawEnds'].every(n => nd.includes('reads ' + n)) && /its PANES holds a list row/.test(nd), 'needDecl: each new row kind asks for its parts', nd.slice(0, 300));
  const pf2 = n => proof('x', { needs: n }, '//#from e1_head\n' + PN + "const XDEF = { c: { first: [], kind: 'int[]' } };\n", '').filter(m => /ROW_FLOOR|LIST_KIND_FLOOR/.test(m));
  ok(pf2(ROW_FLOOR - 1).length === 2 && pf2(ROW_FLOOR).length === 0 && ROW_FLOOR === LIST_KIND_FLOOR, `proof: rows and 'int[]' need ${ROW_FLOOR}`, pf2(ROW_FLOOR - 1).join(' / '));
}
// ---- (F4, 8 December 2026) each control described once: XDEF's num, toggle and param (xOf ... xParams, xOk~2, ctlRow,
// paneRows~2, exploreTargets~2), and the build's reading of them (xdefCtls, rowKinds, ctlFaults, ctlWarnings, the floor)
{
  const F4 = ['xOf', 'xCtl', 'NUM', 'TOGGLE', 'sOf', 'vOf', 'xSet', 'setNum', 'syncNums', 'xToggle', 'xParams'];
  const NEW4C = NEW4.flatMap(n => (n === 'xOk' ? ['xOk~2'] : n === 'paneRows' ? ['paneRows~2', 'ctlRow'] : [n]));
  for (const n of [...F4, 'xOk~2', 'ctlRow', 'paneRows~2', 'exploreTargets~2']) ok(P4.has(n), `F4: e4_explore.js has the part ${n}`);
  const LIB4 = take(P1, ['esc']) + '\n' + take(P3, ['swCol', 'inkCol']) + '\n' + take(P4, ['chip', 'statsHtml', 'numOf', 'ctlsOf', 'ctlOf', 'ctlValue', 'sceneCtl']) + '\n'
    + take(P6, ['VC', 'vfont', 'rr', 'wrapLines', 'textBlock', 'fitText', 'vButton', 'swatch', 'head~2', 'vSlider', 'flow', 'stats~2', 'numRow']);
  // (a page's elements for syncNums: each with the selector it answers)
  const DOC = `const document = { els: [], activeElement: null, querySelectorAll(s) { return this.els.filter(e => e.sel === s); } };\n`;
  const XD4 = `const XDEF = {
  'a b': { first: [3, 9], kind: 'int|null', ok: i => i >= 0 && i < 20, set: (a, b, ui) => { CALLS.push('setPair ' + a + ' ' + b + ' ' + ui); X.a = a; X.b = b; }, num: [{ label: 'A', min: 0, max: 15 }, null] },
  r: { first: 2.5, kind: 'num', num: { label: 'Radius', min: 0, max: 10, step: 0.5, text: v => v.toFixed(1) + ' mm' }, param: 'ring_r' },
  w: { first: 0.3, kind: 'num', num: { min: 0, max: 2 } },
  on: { first: false, kind: 'bool', toggle: { page: 'Show (click)', xr: 'Show' }, param: 'ring_on', set: (v, ui) => { CALLS.push('setOn ' + v + ' ' + ui); X.on = v; } },
  dim: { first: true, kind: 'bool', toggle: 'Dim', param: v => ({ ring_dim: v ? 0.4 : 1, blob_dim: v ? 0.2 : 1 }) },
  mode: { first: 'all', kind: 'str', in: ['all', 'some'] },
};`;
  const RS4 = `const X = { tab: 'net', scene: 'ring', ctl: {}, t0: 0, ...xFirst(), pickT: 0 };
const PANES = {
  net: [{ field: 'r' }, { field: 'on', head: 'Look' }, { toggle: 'dim', when: () => X.r > 1 }, { field: 'mode' }, { field: 'w', only: 'page' }],
  twin: () => [
    { num: 'r' },
    { head: 'Look', chips: [{ id: 'toggle:on', label: { page: 'Show (click): ' + (X.on ? 'on' : 'off'), xr: 'Show: ' + (X.on ? 'on' : 'off') }, on: X.on, act: () => xToggle('on') }] },
    { chips: [{ id: 'toggle:dim', label: { page: 'Dim: ' + (X.dim ? 'on' : 'off'), xr: 'Dim: ' + (X.dim ? 'on' : 'off') }, on: X.dim, act: () => xToggle('dim') }], when: () => X.r > 1 },
    { num: 'w', only: 'page' },
  ],
  plain: [{ sub: 'Plain' }, { num: 'r' }],
};`;
  const OUT4 = 'X, XDEF, collabState, collabApply, renderPane, paneClick, paneInput, paneRows, drawPane, sigMainX, PAGE, CALLS, PANES, xOf, xCtl, NUM, TOGGLE, xSet, setNum, syncNums, xToggle, xParams, xOk, document';
  const S = new Function(STUB + DOC + LIB4 + '\n' + XD4 + '\n' + take(P4, F4) + '\n' + take(P4, NEW4C) + '\n' + take(P6, ['sigMainX', 'drawPane', 'drawTabPane']) + '\n' + RS4 + `\nreturn { ${OUT4} };`)();
  // xOf, xCtl, NUM, TOGGLE
  const xo = S.xOf('b');
  ok(xo && xo[0] === 'a b' && xo[1] === S.XDEF['a b'] && xo[2] === 1 && S.xOf('zz') === null, 'xOf: a field\'s entry, its key and its place in it (b: the second of a b); none: null');
  eq(['num', 'toggle', 'param'].map(k => Object.keys(S.xCtl(k)).join(',')).join(' | '), 'a,r,w | on,dim | r,on,dim', 'xCtl: num, toggle and param by field (an entry of two fields: its list, null for none)');
  const N = S.NUM;
  ok(N.a.label === 'A' && N.a.step === 1 && N.a.text(7) === '7' && N.a.col === '#46d9ff' && !('b' in N), "NUM: a's num from its entry's list (b's null: none), step 1 for 'int|null', its text with no decimals", JSON.stringify(N.a));
  ok(N.r.label === 'Radius' && N.r.step === 0.5 && N.r.text(2.5) === '2.5 mm', 'NUM: r as written (its own text)');
  ok(N.w.label === 'w' && N.w.col === '#46d9ff' && Math.abs(N.w.step - 0.02) < 1e-12 && N.w.text(0.3) === '0.30', 'NUM: what w leaves out: label its name, col cyan, step a hundredth of the range, text as many decimals as the step', JSON.stringify({ l: N.w.label, s: N.w.step, t: N.w.text(0.3) }));
  ok(S.TOGGLE.on.xr === 'Show' && S.TOGGLE.dim === 'Dim' && Object.keys(S.TOGGLE).join(',') === 'on,dim', 'TOGGLE: the switches\' words by field, words for each side kept');
  // xOk~2: a slider's ends stated once
  const E = S.XDEF;
  eq([S.xOk(E['a b'], 15, 'a', 0), S.xOk(E['a b'], 16, 'a', 0), S.xOk(E['a b'], 16, 'b', 1), S.xOk(E['a b'], null, 'a', 0), S.xOk(E.r, 10, 'r', 0), S.xOk(E.r, 10.5, 'r', 0), S.xOk(E.r, -0.5, 'r', 0), S.xOk(E.w, 2.01, 'w', 0), S.xOk(E.mode, 'all', 'mode', 0), S.xOk(E.r, '3', 'r', 0)].join(' '),
    'true false true true true false false false true false', 'xOk~2: a value within its num\'s min and max (a: up to 15 though ok allows 19; b, with none, up to 19; null where the kind allows it), then kind, in and ok as xOk');
  S.CALLS.length = 0; S.collabApply({ a: 16, b: 4, r: 11, w: 1 });
  ok(S.X.a === 3 && S.X.b === 9 && S.X.r === 2.5 && S.X.w === 1 && !S.CALLS.some(c => /setPair/.test(c)), 'collabApply: a room\'s value past a slider\'s ends refused (a b taken only whole), one within it set', JSON.stringify([S.X.a, S.X.b, S.X.r, S.X.w]));
  S.X.w = 0.3;
  // setNum, xSet, syncNums
  const els = { rv: { sel: '[data-numv="r"]', textContent: '' }, ri: { sel: 'input[data-num="r"]', value: '' }, wi: { sel: 'input[data-num="w"]', value: 'dragged' }, wv: { sel: '[data-numv="w"]', textContent: '' } };
  S.document.els.push(...Object.values(els)); S.document.activeElement = els.wi;
  S.CALLS.length = 0;
  S.setNum('r', 4.26);
  ok(S.X.r === 4.5 && els.rv.textContent === '4.5 mm' && els.ri.value === 4.5 && els.wi.value === 'dragged' && els.wv.textContent === '0.30', 'setNum: on its step\'s grid (4.26 to 4.5), no setter: put into X; syncNums: the readouts and the sliders not dragged written in place', JSON.stringify([S.X.r, els.rv.textContent, els.ri.value, els.wi.value, els.wv.textContent]));
  els.rv.textContent = 'untouched';
  S.setNum('r', 4.4);
  eq(els.rv.textContent, 'untouched', 'setNum: a drag that stays on one value of the grid sets nothing (no syncNums)');
  S.setNum('r', 99); S.setNum('r', 'x');
  ok(S.X.r === 10 && els.rv.textContent === '10.0 mm', 'setNum: past max: max; no number: nothing', S.X.r);
  S.setNum('w', 0.333);
  eq(S.X.w, 0.34, 'setNum: a step that is a whole fraction (0.02) rounds as Math.round(v * 50) / 50');
  S.setNum('w', 0.075 + 0.0001); S.setNum('w', 0.07);
  eq(S.X.w, 0.08, 'setNum: 0.07 from 0.08 on a 0.02 grid (0.07 * 50 = 3.5, up): the same rounding as the stories before F4');
  S.CALLS.length = 0;
  S.setNum('a', 7.4); S.setNum('a', 7, false); S.setNum('a', 8, false);
  eq(S.CALLS.join('; '), 'setPair 7 9 true; setPair 8 9 false', 'setNum on a field of an entry of two: its setter with the other field as it is and ui (true by hand, as given)');
  S.CALLS.length = 0; S.xSet('mode', 'some'); S.xSet('zz', 1);
  ok(S.X.mode === 'some' && S.CALLS.length === 0 && !('zz' in S.X), 'xSet: a field with no setter put into X; no such field: nothing');
  S.CALLS.length = 0; S.xToggle('on'); S.xToggle('dim');
  ok(S.CALLS.join('; ') === 'setOn true true; renderAll; renderAll' && S.X.on === true && S.X.dim === false, 'xToggle: the field turned over by hand through its setter (ui true), or in X; every pane drawn again', S.CALLS.join('; '));
  // xParams
  const tg = { ring_r: 0, other: 5 }; S.xParams(tg);
  eq(JSON.stringify(tg), '{"ring_r":10,"other":5,"ring_on":1,"ring_dim":1,"blob_dim":1}', 'xParams: a param by name the field\'s value (true as 1), a function\'s params; the rest left');
  // a slider on a log ruler (log: true, the story's own sOf and vOf): no grid unless it gives a step (the review of F4)
  {
    const XD5 = `const XDEF = {
  g: { first: 2, kind: 'num', num: { label: 'Radius', log: true, min: 1.5, max: 60 } },
  h: { first: 4, kind: 'int', num: { log: true, min: 1, max: 500 } },
  s: { first: 2, kind: 'num', num: { log: true, min: 1, max: 60, step: 0.5 } },
};`;
    const L = new Function(STUB + DOC + LIB4 + '\n' + XD5 + '\n' + take(P4, F4) + '\n' + take(P4, NEW4C) + '\n' + `const X = { tab: 'net', scene: 'ring', ctl: {}, t0: 0, ...xFirst() };\nconst PANES = { net: [] };\nreturn { X, NUM, setNum };`)();
    ok(L.NUM.g.step === 0 && L.NUM.g.text(2.3456) === '2.35' && L.NUM.g.text(41.27) === '41.3' && L.NUM.h.step === 1 && L.NUM.h.text(7) === '7' && L.NUM.s.step === 0.5,
      'NUM on a log ruler: no step (no grid) and three figures where it gives none; a whole number\'s step 1; a step it gives kept', JSON.stringify([L.NUM.g.step, L.NUM.g.text(2.3456), L.NUM.h.step, L.NUM.s.step]));
    L.setNum('g', 2.3456); const g1 = L.X.g; L.setNum('g', 99); const g2 = L.X.g; L.setNum('g', 0.2); const g3 = L.X.g; L.setNum('g', 'x');
    L.setNum('h', 7.4); L.setNum('s', 2.3);
    ok(g1 === 2.3456 && g2 === 60 && g3 === 1.5 && L.X.g === 1.5 && L.X.h === 7 && L.X.s === 2.5, 'setNum on a log ruler: the value as given, within min and max (no grid of a hundredth of the range); a whole number on its grid; a step it gives kept', JSON.stringify([g1, g2, g3, L.X.h, L.X.s]));
  }
  const e1 = P4.get('exploreTargets'), e2 = P4.get('exploreTargets~2'), code = t => t.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  eq(code(e2).replace('  xParams(tg);\n', ''), code(e1), 'exploreTargets~2 is exploreTargets with xParams(tg) before the story\'s exploreMore');
  ok(code(e2).indexOf('xParams(tg)') < code(e2).indexOf('exploreMore(tg, c)') && code(e2).indexOf('s.explore(c)') < code(e2).indexOf('xParams(tg)'), 'exploreTargets~2: the scene\'s explore, then xParams, then exploreMore (a story still has the last word)');
  // the rows: field and toggle rows drawn as their hand-written twins, on the page and in the headset
  ok(S.paneRows('plain') === S.PANES.plain, 'paneRows~2: a tab with no field or toggle row is its rows as they are (the same list)');
  const kinds = S.paneRows('net').map(r => (r.num ? 'num:' + r.num : r.chips ? 'chips:' + r.chips[0].id : '?') + (r.head ? '+head' : '') + (r.when ? '+when' : '') + (r.only ? '+' + r.only : '')).join(' ');
  eq(kinds, 'num:r chips:toggle:on+head chips:toggle:dim+when num:w+page', 'paneRows~2: a field row its control (num or a toggle\'s chips), a toggle row its chips, the row\'s own keys kept; a field with neither (mode) left out');
  for (const [r, d] of [[2.5, true], [0.5, false]]) {
    S.X.r = r; S.X.on = false; S.X.dim = d;
    S.PAGE['#pane-net'] = { innerHTML: '' }; S.PAGE['#pane-twin'] = { innerHTML: '' };
    S.renderPane('net'); S.renderPane('twin');
    eq(S.PAGE['#pane-net'].innerHTML, S.PAGE['#pane-twin'].innerHTML, `the page (r ${r}, dim ${d}): the field and toggle rows written as the rows written by hand`);
    const c1 = recCtx(), c2 = recCtx(), P1x = { w: 1024, h: 1536, regions: [] }, P2x = { w: 1024, h: 1536, regions: [] };
    S.drawPane('net', c1, P1x, 40, 40, 944, 1500); S.drawPane('twin', c2, P2x, 40, 40, 944, 1500);
    ok(c1.log.length > 10 && c1.log.join('\n') === c2.log.join('\n') && regs(P1x) === regs(P2x), `the headset (r ${r}, dim ${d}): drawPane's calls and regions the same as the twin's`, regs(P1x));
  }
  const h = S.PAGE['#pane-net'].innerHTML;
  ok(/<p class="grp-h">Look<\/p><div class="chips"><button type="button" data-act="toggle" data-v="on" aria-pressed="false">Show \(click\): off<\/button><\/div>/.test(h) && !/Dim/.test(h) && /data-num="w"/.test(h), 'the page: a toggle as one button, its page words with on or off, data-act="toggle"; a row hidden by when() and a page-only slider', h);
  S.CALLS.length = 0;
  const b = { dataset: { act: 'toggle', v: 'on' } }; b.closest = s => (s === '[data-act]' ? b : { id: 'pane-net' });
  ok(S.paneClick({ target: b }) && S.X.on === true && S.CALLS.join('; ') === 'setOn true true; renderAll', 'paneClick: the toggle\'s button turns its field over (its setter by hand, the panes drawn again)', S.CALLS.join('; '));
  S.CALLS.length = 0; S.paneInput({ target: { dataset: { num: 'w' }, value: '1.234' } });
  eq(S.X.w, 1.24, 'paneInput: a field\'s slider on the page sets it through setNum, on its grid');
  S.X.r = 2.5; S.X.dim = true; S.X.on = true;
  const c3 = recCtx(), P3x = { w: 1024, h: 1536, regions: [] };
  S.drawPane('net', c3, P3x, 40, 40, 944, 1500);
  ok(c3.log.some(l => /^fillText\(Show: on,/.test(l)) && c3.log.some(l => /^fillText\(Dim: on,/.test(l)), 'the headset: the toggles\' headset words with on', c3.log.filter(l => /^fillText\((Show|Dim)/.test(l)).join(' / '));
  S.CALLS.length = 0; P3x.regions.find(x => x.id === 'toggle:dim').fn();
  ok(S.X.dim === false && S.CALLS.join('; ') === 'renderAll', 'the headset: the toggle\'s region pressed turns its field over', S.CALLS.join('; '));
  const sg = S.sigMainX(); S.xToggle('dim'); ok(S.sigMainX() !== sg, 'sigMainX changes when a toggle\'s field turns over (the headset\'s panel drawn again)');
}
// the build's reading of XDEF's controls
{
  const { xdefCtls, rowKinds, ctlFaults, ctlWarnings, PART_FLOOR, CTL_PARTS, ROW_NEEDS, ROW_VARIANT } = await import('./story.mjs');
  const XT = `const XDEF = {
  'a b': { first: [3, 9], kind: ['int|null', 'int'], num: [{ min: 0, max: 15 }, null], set: (a, b) => 0 },
  r: { first: 2.5, kind: 'num', num: { min: 0, max: 10, text: v => v + ' [mm]' }, param: 'ring_r' },
  on: { first: false, kind: 'bool', toggle: 'Show', param: v => ({ ring_on: +v }) },
  d: { first: true, kind: 'bool', toggle: { page: 'P', xr: 'X' } },
  m: { first: 'x', kind: 'str' }, // num: { min: 0 } in a comment
};\n`;
  const C = xdefCtls(XT), s = n => { const c = C.get(n); return c ? [c.kind, +c.num, c.toggle, +c.param].join(',') : 'none'; };
  eq(['a', 'b', 'r', 'on', 'd', 'm'].map(s).join(' | '), 'int|null,1,false,0 | int,0,false,0 | num,1,false,1 | bool,0,Show,1 | bool,0,true,0 | str,0,false,0', 'xdefCtls: each field\'s kind, num, toggle (its words where a string) and param, read off the text (an entry of two: its lists; a comment no control)');
  ok(xdefCtls('const PANES = {};\n') === null, 'xdefCtls: no XDEF: null');
  const rk = (keys, c = C) => { const k = rowKinds({ keys: new Map(keys) }, c); return k.page.join(',') + '/' + k.xr.join(','); };
  eq([rk([['field', 'r']]), rk([['field', 'on']]), rk([['field', 'm']]), rk([['toggle', 'on']]), rk([['field', 'r'], ['only', 'page']]), rk([['field', 'on'], ['head', true]]), rk([['field', 'r']], null)].join(' | '),
    'num/num | toggle/toggle | / | toggle/toggle | num/ | toggle/head,toggle | /', 'rowKinds: a field row read as its field\'s control (num, toggle; neither: none), only and head as before; no XDEF read: none');
  ok(ROW_NEEDS.page.toggle.join(' ') === 'chip paneItems TOGGLE xToggle' && ROW_NEEDS.xr.toggle.join(' ') === 'flow paneItems TOGGLE xToggle' && ROW_VARIANT.field === 'paneRows~2' && ROW_VARIANT.toggle === 'paneRows~2', 'ROW_NEEDS: a toggle row draws with chip or flow, paneItems, TOGGLE and xToggle; ROW_VARIANT: field and toggle rows need paneRows~2');
  ok(CTL_PARTS.length === 15 && CTL_PARTS.every(n => PART_FLOOR[n] === 341), 'PART_FLOOR: each of the controls\' parts (CTL_PARTS) is 341\'s', CTL_PARTS.filter(n => PART_FLOOR[n] !== 341).join(' '));
  const USE = '//#use NUM TOGGLE xParams xOk~2 xApply exploreTargets~2 paneRows~2 ctlRow\n';
  const PN = "const PANES = { s: [{ field: 'r' }, { field: 'on' }, { toggle: 'd' }, { field: 'a' }] };\n";
  eq(ctlFaults(USE + XT + PN).join(' / '), '', 'ctlFaults: every control with its part, each row naming a field that gives it: none');
  const F = (t, re, what) => { const f = ctlFaults(t); ok(f.some(m => re.test(m)), `ctlFaults: ${what}`, f.join(' / ') || '(none)'); };
  F(USE + XT.replace("kind: 'bool', toggle: 'Show'", "kind: 'bool', num: { min: 0, max: 1 }, toggle: 'Show'") + PN, /XDEF's on gives a num \(a slider\) but its kind is 'bool'/, 'a num on a bool');
  F(USE + XT.replace("kind: 'num', num:", "kind: 'num', toggle: 'R', num:") + PN, /XDEF's r gives a toggle \(a switch\) but its kind is 'num'/, 'a toggle on a number');
  F(USE.replace('NUM ', '') + XT + PN, /XDEF's a and r give a num \(a slider\), which NUM reads, but the story does not take NUM: \/\/#use NUM in engine\/e4_explore\.js/, 'a num without the part NUM (the fields named with and)');
  F(USE.replace('xOk~2', 'xOk') + XT + PN, /which xOk~2 reads, but the story does not take xOk~2 \(it takes xOk, which leaves it unread\)/, 'a num with xApply and xOk, not xOk~2');
  ok(!ctlFaults(USE.replace('xOk~2 xApply ', '') + XT + PN).some(m => /xOk~2/.test(m)), 'ctlFaults: a num in a story with no xApply (no shared state) does not ask for xOk~2');
  F(USE.replace('TOGGLE ', '') + XT + PN, /XDEF's on and d give a toggle \(a switch\), which TOGGLE reads/, 'a toggle without TOGGLE');
  F(USE.replace('xParams ', '') + XT + PN, /XDEF's r and on give a param, which xParams reads/, 'a param without xParams');
  F(USE.replace('exploreTargets~2', 'exploreTargets') + XT + PN, /the story takes exploreTargets, which does not: take exploreTargets~2 in its place/, 'a param with exploreTargets (F3\'s), not exploreTargets~2');
  F(USE.replace('paneRows~2', 'paneRows') + XT + PN, /its PANES holds a field row, which only paneRows~2 turns into a row the panes draw: take paneRows~2 in place of paneRows/, 'a field row without paneRows~2');
  F(USE.replace('paneRows~2', 'paneRows') + XT + PN, /its PANES holds a toggle row, which only paneRows~2/, 'a toggle row without paneRows~2');
  F(USE + XT + "const PANES = { s: [{ field: 'm' }] };\n", /its PANES holds a row \{ field: 'm' \}, but XDEF gives m no num and no toggle/, 'a field row whose field gives neither');
  F(USE + XT + "const PANES = { s: [{ field: 'zz' }] };\n", /its PANES holds a row \{ field: 'zz' \}, but XDEF gives zz no num and no toggle/, 'a field row naming no field');
  F(USE + XT + "const F = 'r';\nconst PANES = { s: [{ field: F }] };\n", /\(write the field's name as a string\)/, 'a field row whose field is a name, not a string');
  F(USE + XT + "const PANES = { s: [{ toggle: 'r' }] };\n", /its PANES holds a row \{ toggle: 'r' \}, but XDEF gives r no toggle/, 'a toggle row whose field gives no toggle');
  ok(!ctlFaults("//#use paneRows\nconst XDEF = { n: { first: 1, kind: 'int' } };\nconst PANES = { s: [{ num: 'n' }, { sub: 'x' }] };\n").length, 'ctlFaults: a story before F4 (no control in XDEF, no field row): none');
  // (F8) a field driving a param of a set that is no scene of explore mode, without that set's fade: warned (the switch
  // would read on and draw nothing); with the fade, with exploreMore setting it, a scene's param or no set's: not
  const H = (p, more = '') => ctlWarnings(`SETS.ring = K => ({});\nSETS.halo = K => ({});\nconst SCENES = [['ring', 'Ring', 'x']];\nconst XDEF = {\n  hr: { first: true, kind: 'bool', toggle: 'Hub ring', param: ${p} },\n};\n${more}`);
  ok(H("'halo_on'").length === 1 && /XDEF's hr drives halo_on in explore mode, but halo is no scene there \(SCENES\), so its fade halo_a stays 0/.test(H("'halo_on'")[0])
    && !H('v => ({ halo_a: v ? 1 : 0, halo_on: v ? 1 : 0 })').length && !H("'halo_on'", 'function exploreMore(tg, c) { tg.halo_a = X.hr ? 1 : 0; }\n').length
    && !H("'ring_glow'").length && !H("'nope_x'").length && H('v => ({ halo_on: v ? 1 : 0 })').length === 1,
  'ctlWarnings (F8): a param of a set that is no scene, without its fade, warned; with the fade, exploreMore setting it, a scene\'s param, no set\'s: not', H("'halo_on'").join(' / '));
  const W = t => ctlWarnings(XT.replace("toggle: 'Show'", `toggle: '${t}'`));
  ok(W('Labels').length === 1 && W('Subtitles').length === 1 && W('Show labels').length === 1 && W('sound effects').length === 1 && /reads as a setting that belongs to the device/.test(W('Labels')[0]) && !W('Show').length && !W('Labels on the map').length, 'ctlWarnings: a switch named as a device\'s setting (Labels, Subtitles, Show labels, sound effects) warned; Show and words of the story\'s own not', W('Labels').join(' / '));
  // (T1's fix round) a switch named by the story's words, () => T('<key>'): read through src/text.json, in each language
  const WT = (en, words = true) => ctlWarnings(XT.replace("toggle: 'Show'", "toggle: () => T('x.lab')"), words ? { langs: ['en', 'de'], strings: { 'x.lab': { en, de: 'Beschriftung' } } } : undefined);
  ok(WT('Labels').length === 1 && /switch named 'Labels' \(T\('x\.lab'\), src\/text\.json\), which reads as a setting that belongs to the device/.test(WT('Labels')[0]) && !WT('Hub ring').length && !WT('Labels', false).length
    && xdefCtls(XT.replace("toggle: 'Show'", "toggle: () => T('x.lab')")).get('on').tkey === 'x.lab' && xdefCtls(XT.replace("toggle: 'Show'", "toggle: () => foo.T('x.lab')")).get('on').tkey === null,
  'ctlWarnings (T1): a switch named () => T(\'x.lab\') whose words are Labels warned, naming its key; Hub ring not; no words given: not read; foo.T(...) is no key', WT('Labels').join(' / '));
}
console.log(`${checks - fails} of ${checks} checks ${fails ? 'passed, ' + fails + ' FAILED' : 'passed'} (made-up packages in ${TMP}${KEEP ? ', kept' : ', removed'})`);
process.exit(fails ? 1 : 0);
