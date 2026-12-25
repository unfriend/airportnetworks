// The story rules' warnings of tools/packages/check.mjs (tools/packages/lint.mjs; AUTHORING.md, section 8), in Node, in
// seconds: for each kind a story's own code that warns and one that does not, read by lint() as check.mjs reads main.js:
// - random: Math.random in a set's update, in a function of the set it calls, a clock that times a motion there; not a
//   seeded draw at load, a clock that marks a start or budgets the update's own work, a live simulation AGENTS.md names
//   (the flock), or a line kept by // check: allow random;
// - alloc: an object or array literal and new ... in a set's update, its for, while and do loops and its forEach, a draw
//   hook, the story's own copy of a frame hook; not under an if (in a loop too), a ternary, || or after a guard's return, not
//   a pattern being destructured, an index (P.in[0]), a function only defined there, or anything at load;
// - traverse: in an update and its while loop, not under an if;
// - timer: one whose handle is not kept, one kept and not cleared in dispose(), one kept where no dispose is found (said
//   so); not one dispose clears (itself or by a function it calls, a list of them, a dispose whose return { is indented, a
//   part read against the program it goes into), one that stops on LOAD.gone, an awaited sleep followed by a LOAD.gone
//   check, a revokeObjectURL, a short one-off that only sets its function's elements' classes and names (a search box's
//   blur); but that one after 5 s, calling a function, or touching the story's top-level names warns;
// - sig: the clock in a panel signature's first part; not after its '\u0001', not APP.tab;
// - more of a kind on one line: one warning that counts them;
// - check.mjs itself on a made-up package: the warnings as warn lines with their kind, never a failure (exit 0, "ok, N
//   warnings"); a main.js built whole (the kit in it) not read, a note said;
// - check.mjs on a made-up package sharing its state: refused with no COLLAB_V, passed with one; one named as a story at
//   version 0 (STATE_V0) with a COLLAB_V: its entry said stale (the small faults, plan row MR, row 6);
// - check.mjs on a made-up package with a file aside.js: refused where its story.json says aside (the shell runs its program
//   from that address), passed where it does not;
// - check.mjs on a made-up package's src/timeline.json: a sound cue sfx.js has not refused with its time and name, one it has
//   and one the story defines itself passed;
// - (HOST's groups, the modularity and code review's row 8) check.mjs on a made-up package's own sources: a shell name, a
//   tools member, another story's only name and a name in no group refused with their lines; the story group and an only
//   name in the story its list names passed;
// - (the declared hook, the modularity review's row 7) check.mjs on a made-up story the engine puts together: refused
//   without info and openStories, and without the names they read (CH, T_END, narrT, GL, XR); passed with both; one
//   named in INFO_TODO with them: its entry said stale, without them: nothing said; a story not put together: not asked;
// - check.mjs --engine on the engine's own parts: exit 0, its summary, each warning naming its file, its line and the part
//   that holds that line;
// - (F1, 8 December 2026; F2; F4) the build on a made-up package from the template with its slider (since F4 XDEF's size,
//   which gives num, placed by a field row; AUTHORING.md section 5): built on the default e6_panels.js, the build adding
//   //#use numRow (F2: no copy of the default); refused without the part NUM (dropped from @explore-std), naming the line
//   to add; (F4) refused: a toggle on a number field, a field row whose field gives neither control, a toggle row whose
//   field gives no toggle (main.js as it was), and built with a warning: a switch named as a device's setting (Subtitles);
//   the needs it states are the controls' floor (341) even while the checkout's shell is older (the shell: index.html's
//   stamp, HOST.shell.n, never sw.js's VERSION, which can be ahead of it: 9 December 2026, v344 ran shell 343); story.json's
//   needs too low refused by the plain build with the lowest it can state, the
//   lowest itself built without a word, a higher one built with a note; check.mjs naming the fix when PLAYWRIGHT_MODULE
//   cannot be loaded, and its FILL IN warning (new.mjs's placeholders); (9 December 2026) a needs above the shell's release:
//   check.mjs warns, and --load fails at once naming the shell, before Chromium starts (both said left out in a copy never
//   stamped), and tools/lib/shell.mjs reading the stamp as the shell version.json names; then its own whole copy of the default without
//   numRow refused (F1's message: the part, the //#use line, and //#extend named), and main.js left as it was; the copy
//   with numRow built, nothing added; an //#extend panel built, numRow added;
// - (the review of F1) what the build counts as a pane row (paneRowsOf): nothing inside a row (a list's items, a chips
//   row's chips, a draw row's code), no key's value and no name's value, every row written in a list, pushed, concatenated,
//   mapped or picked by a ternary; and the build on that package with a num or field key in a chips row's items, a table
//   and a name's value (its field rows taken out), and the default e6_panels.js: built, no numRow added;
// - (F1, browser) check.mjs --load on that package: passes with the slider and the switch (F2: on the default
//   e6_panels.js; the headset's panel painted on every tab; a shell of 341 or later, F4),
//   fails once a row's headset drawing throws, naming the tab, and fails, once, where there is no headset panel to paint
//   (XR.main taken away: a story the engine puts together always has one); skipped with --no-browser.
// - (the developer tools as folders, plan row MR, row 10) the scan on made-up extras: a developer tool (dev: true) listed
//   with its global, link and needs; left out with controls, a menu row, the room, load 'xr', without needs or global, with a
//   global the shell sets, as the second with one global, and a global or a link that is wrong or on an extra that is no tool.
// - (v405) the scan on extras that claim the same controls: all listed, by their needs, then key; a control it does not know.
// - (the second modularity review, row 1) in copies of exring and exhubs: check.mjs --lood, build.mjs --chek (writing
//   nothing), build.mjs --root=<dir> (the build reads --root only as the argument after it) and publish.mjs --dyr (a copy
//   of the tool alone, no git) exit 2, and publish.mjs takes a sentence that starts with a dash ("-5% faster", --test's
//   too, one word after --); a main.js a failed build left fails --build and --load before a page opens; the build
//   refuses a network recipe netGen would change (in a constant's gen, one that starts with a global, Object.assign, and
//   one written in netSet's call), a layout it does not make, a layout number past the recipe's list and a start value
//   that is no number, and says (a warning, built) a netSet call of another shape and netGen with no netSet call;
//   (browser) a set that throws in the last chapter fails --load once, naming the chapter and its count, a story that
//   throws as it starts fails at once, and one that opens explore mode by itself mid-story is said, the walk going on.
// usage: node tools/packages/test-check.mjs [--no-browser]   (exits 1 on a failure)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { lint } from './lint.mjs';
import { shellStamp, shellRelease } from '../lib/shell.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
// (each made-up package's folder in the temporary folder, removed as the test ends, a throw's end too: the review of F1)
const TMPS = [], tmp = p => { const d = fs.mkdtempSync(path.join(os.tmpdir(), p)); TMPS.push(d); return d; };
process.on('exit', () => { for (const d of TMPS) fs.rmSync(d, { recursive: true, force: true }); });
// a story's own code around a set's update body (and whatever else it needs), as a build writes it
const story = (update, { before = '', after = '', ret = 'dispose() { clearTimeout(LOAD.t); }' } = {}) => `HOST.register('lintx', function (HOST) {
'use strict';
const SETS = {}, LOAD = { t: 0, gone: false };
SETS.a = function (K) {
  const set = K.newSet('a'), v = new THREE.Vector3(), group = set.group;
  let cur = null, last = -1, buf = null;
${before}
  function update(S, t, dt) {
${update}
  }
  return Object.assign(set, { params: { a_a: 1 }, update });
};
${after}
return {
  ${ret}
};
});
`;
const kinds = (src, o) => lint(src, src, o).map(f => f.kind);
const has = (src, kind, o) => kinds(src, o).includes(kind);
const none = (src, o) => { const k = kinds(src, o); return k.length ? k.join(' ') : ''; };

// ---- random
ok(has(story('    cur = Math.random();'), 'random'), 'random: Math.random in a set\'s update warns');
ok(has(story('    v.y = Math.sin(performance.now() / 1000);'), 'random'), 'random: a clock that times a motion in update warns');
ok(has(story('    group.rotation.y = 0.001 * Date.now();'), 'random'), 'random: Date.now scaled in update warns');
ok(has(story('    cur = wobble();', { before: '  function wobble() { return 0.1 * Math.random(); }' }), 'random'), 'random: in a function of the set that update calls warns');
ok(!none(story('    cur = SEED + S.a_a;', { before: '  const SEED = Math.random();' })), 'random: a draw at load, outside update, does not warn', none(story('    cur = SEED + S.a_a;', { before: '  const SEED = Math.random();' })));
const budget = '    const t0 = performance.now(), ms = 2;\n    while (performance.now() - t0 < ms) if (step()) break;\n    cur = performance.now() - t0;';
ok(!none(story(budget, { before: '  const step = () => true;' })), 'random: a clock that marks a start and budgets the update\'s own work does not warn', none(story(budget, { before: '  const step = () => true;' })));
ok(!has(story('    cur = Math.random();').replace("'lintx'", "'flock'"), 'random', { key: 'flock' }), 'random: the flock (a live simulation AGENTS.md names) does not warn');
ok(!has(story('    cur = Math.random();   // check: allow random (a live simulation)'), 'random'), 'random: a line kept by // check: allow random does not warn');
ok(!has(story('    cur = Math.random();').replace('  function update(S, t, dt) {', '  function update(S, t, dt) {   // check: allow random (the sparks are live)'), 'random'), 'random: // check: allow random on the line that starts update keeps the whole body');

// ---- alloc
ok(has(story('    cur = { a: S.a_a };'), 'alloc'), 'alloc: an object literal in update warns');
ok(has(story('    const p = [S.a_a, 0, 0];'), 'alloc'), 'alloc: an array literal in update warns');
ok(has(story('    const q = new THREE.Vector3(S.a_a, 0, 0);'), 'alloc'), 'alloc: new THREE.Vector3 in update warns');
ok(has(story('    for (let i = 0; i < 4; i++) group.children[i].position.fromArray([i, 0, 0]);'), 'alloc'), 'alloc: an array in update\'s loop warns');
ok(has(story('    group.children.forEach((c, i) => { c.userData.at = { i }; });'), 'alloc'), 'alloc: an object in a forEach of update warns');
ok(has(story('    let k = 0;\n    while (k < 4) { group.children[k].position.fromArray([k, 0, 0]); k++; }'), 'alloc'), 'alloc: an array in update\'s while loop warns (a while\'s block is a loop\'s, not a condition\'s)');
ok(has(story('    let k = 0;\n    do { buf = new Float32Array(k); k++; } while (k < 4);'), 'alloc'), 'alloc: new in update\'s do-while loop warns');
ok(has(story('    cur = S.a_a;', { after: 'const mesh = new THREE.Mesh();\nmesh.onBeforeRender = (r, s, cam) => { const m = new THREE.Matrix4(); m.copy(cam.matrixWorld); };' }), 'alloc'), 'alloc: new THREE.Matrix4 in a draw hook warns');
ok(has(story('    cur = S.a_a;', { after: 'function frameFloor(S) { const fl = [S.a, 0]; return fl; }' }), 'alloc'), 'alloc: an array in the story\'s own frameFloor (a frame hook) warns');
ok(has(story('    cur = S.a_a;', { after: 'const frameLife = () => [0, 1];' }), 'alloc'), 'alloc: an array an arrow frame hook returns warns');
const quiet = [
  '    if (S.a_a !== last) { last = S.a_a; cur = { a: last }; }',
  '    if (S.a_a !== last) cur = [last = S.a_a];',
  '    buf = buf || new Float32Array(16);',
  '    buf ??= [];',
  '    const w = S.a_a > 0.5 ? [1, 2] : null;',
  '    if (S.a_a === last) return;\n    last = S.a_a;\n    cur = { a: last };',
  '    const { a_a } = S, [p, q] = [0, 1].map(Number);\n    cur = a_a + p + q;'.replace('[0, 1].map(Number)', 'set.pair'),
  '    const P = set.P; cur = P.in[0] + P.out[1];',
  '    for (const [k, x] of set.list) cur = k + x;',
  '    const later = () => [S.a_a];\n    set.later = later;',
  '    switch (S.a_a) { case 1: cur = { one: 1 }; break; default: cur = null; }',
  '    try { cur = JSON.parse(\'{}\'); } catch (e) { cur = { e }; }',
  '    let k = 0;\n    while (k < 4) { if (S.a_a !== last) cur = { k }; k++; }',
];
for (const q of quiet) ok(!has(story(q), 'alloc'), `alloc: no warning for ${JSON.stringify(q.trim().split('\n')[0])}`, none(story(q)));
ok(!has(story('    cur = S.a_a;', { before: '  const kept = { a: [1, 2], b: new THREE.Color() };' }), 'alloc'), 'alloc: what a set makes at load does not warn');
ok(!has(story('    cur = { a: S.a_a };   // check: allow alloc (once a second at most)'), 'alloc'), 'alloc: // check: allow alloc keeps the line');

// ---- traverse
ok(has(story('    group.traverse(o => { o.visible = S.a_a > 0; });'), 'traverse'), 'traverse: in update warns');
ok(has(story('    let k = 0;\n    while (k < 2) { group.traverse(o => { o.visible = k > 0; }); k++; }'), 'traverse'), 'traverse: in update\'s while loop warns');
ok(!has(story('    if (S.a_a !== last) { last = S.a_a; group.traverse(o => { o.visible = last > 0; }); }'), 'traverse'), 'traverse: under an if (when something changed) does not warn');

// ---- timer
const withTimer = (line, ret, after = '') => story('    cur = S.a_a;', { after: line + '\n' + after, ret });
ok(has(withTimer("setTimeout(() => document.body.classList.remove('flash'), 300);"), 'timer'), 'timer: a setTimeout whose handle is not kept warns');
ok(has(withTimer('const T = {}; T.id = setInterval(() => { cur = 1; }, 1000);'), 'timer'), 'timer: a setInterval kept and not cleared in dispose warns');
ok(!has(withTimer('LOAD.t = setTimeout(() => {}, 40);'), 'timer'), 'timer: LOAD.t, which dispose clears, does not warn');
ok(!has(withTimer('const T = {}; T.id = setInterval(() => {}, 1000);', 'dispose() { clearInterval(T.id); }'), 'timer'), 'timer: a setInterval dispose clears does not warn');
ok(!has(withTimer('const T = {}; T.id = setInterval(() => {}, 1000);', 'dispose() { stopAll(); }', 'function stopAll() { clearInterval(T.id); }'), 'timer'), 'timer: cleared by a function dispose calls does not warn');
ok(!has(withTimer('const TIMERS = new Set(); TIMERS.add(setTimeout(() => {}, 500));', 'dispose() { for (const t of TIMERS) clearTimeout(t); }'), 'timer'), 'timer: a list of handles dispose clears does not warn');
ok(!has(withTimer('function poll() { if (LOAD.gone) return; setTimeout(poll, 500); }'), 'timer'), 'timer: a callback that stops on LOAD.gone does not warn');
ok(!has(withTimer('async function later() { await new Promise(r => setTimeout(r, 30));\n  if (LOAD.gone) return; cur = 2; }'), 'timer'), 'timer: an awaited sleep followed by a LOAD.gone check does not warn');
ok(!has(withTimer("const a = document.createElement('a'); setTimeout(() => URL.revokeObjectURL(a.href), 2000);"), 'timer'), 'timer: a revokeObjectURL alone does not warn');
ok(!has(withTimer("setTimeout(() => document.body.classList.remove('flash'), 300);   // check: allow timer (the class only)"), 'timer'), 'timer: // check: allow timer keeps the line');
// (dispose written by hand: its return { indented; none at all)
ok(!has(withTimer('const T = {}; T.id = setInterval(() => {}, 1000);', 'dispose() { clearInterval(T.id); }').replace('\nreturn {\n  ', '\n  return {\n    '), 'timer'), 'timer: a dispose whose return { is indented (written by hand) is found, and clears it: no warning');
{
  const f = lint(withTimer('const T = {}; T.id = setInterval(() => {}, 1000);', 'inputs: () => []')).filter(x => x.kind === 'timer');
  ok(f.length === 1 && /dispose\(\) was not found/.test(f[0].msg), 'timer: kept where no dispose is found: warns and says so', JSON.stringify(f));
}
// (a part read against the program it goes into, as check.mjs --engine reads one: that program's dispose)
{
  const whole = story('    cur = S.a_a;', { after: 'const X = {};', ret: 'dispose() { clearTimeout(X.t); }' }), part = '\n\nfunction later() { X.t = setTimeout(() => { X.n = 2; }, 500); }\n';
  ok(!lint(part, whole).some(x => x.kind === 'timer'), 'timer: a part whose timer the program\'s dispose clears does not warn');
  ok(lint(part, whole.replace('clearTimeout(X.t)', '')).some(x => x.kind === 'timer'), 'timer: a part whose timer the program\'s dispose does not clear warns');
}
// (a search box's blur: a short one-off that only touches what its function holds)
const blurA = "function attach(input, list) {\n  let hi = -1;\n  const close = () => { list.classList.remove('on'); input.setAttribute('aria-expanded', 'false'); hi = -1; };\n  input.addEventListener('blur', () => setTimeout(close, 150));\n}";
const blurB = "function wire() {\n  const q = $('#q'), sg = $('#qs');\n  q.addEventListener('blur', () => setTimeout(() => sg.classList.remove('on'), 150));\n}";
ok(!has(withTimer(blurA), 'timer'), 'timer: a blur\'s 150 ms one-off whose named callback only sets its function\'s elements and names does not warn', none(withTimer(blurA)));
ok(!has(withTimer(blurB), 'timer'), 'timer: the same with its callback written there does not warn', none(withTimer(blurB)));
ok(has(withTimer(blurB.replace('150', '5000')), 'timer'), 'timer: the same after 5 s warns');
ok(has(withTimer(blurB.replace("sg.classList.remove('on')", 'renderAll()')), 'timer'), 'timer: a short one-off that calls a function warns');
ok(has(withTimer("const SG = $('#qs');\nsetTimeout(() => SG.classList.remove('on'), 150);"), 'timer'), 'timer: a short one-off on the story\'s top-level element warns');

// ---- sig
ok(has(story('    cur = S.a_a;', { after: "const sigMainS = () => 'n' + Math.floor(APP.t);" }), 'sig'), 'sig: APP.t in sigMainS warns');
ok(has(story('    cur = S.a_a;', { after: "function sigMainX() { return ['x', X.tab, Math.round(performance.now() / 1000)].join('|'); }" }), 'sig'), 'sig: performance.now in sigMainX warns');
ok(!has(story('    cur = S.a_a;', { after: "function sigFoot() { return 's' + APP.playing + '\\u0001' + Math.floor(APP.t); }" }), 'sig'), 'sig: the clock after \'\\u0001\' does not warn');
ok(!has(story('    cur = S.a_a;', { after: "const sigMainS = () => APP.tab + X.scene;" }), 'sig'), 'sig: APP.tab is not the clock');

// ---- one warning a line and kind
{
  const f = lint(story('    const a = [1], b = [2], c = { c: 3 };')).filter(x => x.kind === 'alloc');
  ok(f.length === 1 && /and 2 more on this line/.test(f[0].msg), 'three allocations on one line: one warning that counts the rest', JSON.stringify(f));
  ok(f.length === 1 && f[0].line === 9, 'its line is main.js\'s line', f[0] && f[0].line);
}

// ---- check.mjs on a made-up package
{
  const TMP = tmp('check-test-'), pkg = path.join(TMP, 'lintx');
  fs.mkdirSync(pkg);
  fs.writeFileSync(path.join(pkg, 'story.json'), JSON.stringify({ key: 'lintx', api: 1, title: 'Lint test', kick: 'Test', col: '#8fd3ff', desc: 'A made-up package.', list: 'hidden' }) + '\n');
  fs.writeFileSync(path.join(pkg, 'README.md'), 'A made-up package for tools/packages/test-check.mjs.\n');
  fs.writeFileSync(path.join(pkg, 'main.js'), story('    cur = { a: Math.random() };', { after: 'setTimeout(() => {}, 10);' }));
  const run = () => { const r = spawnSync(process.execPath, [path.join(here, 'check.mjs'), pkg], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
  let r = run();
  ok(r.code === 0, 'check.mjs: warnings never fail (exit 0)', r.out);
  ok(/^warn \S*lintx\/main\.js:9: random: Math\.random\(\) in a's update/m.test(r.out) && /^warn \S*lintx\/main\.js:9: alloc: an object literal in a's update/m.test(r.out) && /^warn \S*lintx\/main\.js:13: timer: setTimeout whose handle is not kept/m.test(r.out), 'check.mjs: each warning a warn line with main.js\'s line and its kind', r.out);
  ok(/lintx: ok, 3 warnings$/m.test(r.out), 'check.mjs: the summary counts them', r.out.trim().split('\n').pop());
  // a main.js built whole (no engine, the kit pasted in): not read, a note said
  fs.writeFileSync(path.join(pkg, 'main.js'), story('    cur = { a: Math.random() };').replace("'use strict';", "'use strict';\nfunction makeKit(THREE) { return {}; }"));
  r = run();
  ok(r.code === 0 && /^note \S*lintx\/main\.js: built whole/m.test(r.out) && !/^warn \S*main\.js:\d+: (random|alloc)/m.test(r.out), 'check.mjs: a main.js built whole is not read, and says so', r.out);
  // (the small faults, plan row MR, row 6) a story that shares its state states a COLLAB_V; the 16 at version 0 are listed,
  // and a listed one that has one now is said stale
  const shared = v => story('    cur = S.a_a;', { after: (v ? 'const COLLAB_V = 1;\n' : '') + 'function collabState() { return { ' + (v ? 'v: COLLAB_V, ' : '') + 'tab: 1 }; }' });
  fs.writeFileSync(path.join(pkg, 'main.js'), shared(false));
  r = run();
  ok(r.code === 1 && /^FAIL \S*lintx\/main\.js: shares its state in a room \(collabState\) with no COLLAB_V/m.test(r.out), 'check.mjs: a story sharing its state with no COLLAB_V fails', r.out);
  fs.writeFileSync(path.join(pkg, 'main.js'), shared(true));
  r = run();
  ok(r.code === 0 && !/COLLAB_V/.test(r.out), 'check.mjs: with const COLLAB_V = 1 it passes', r.out);
  // (24 December 2026) a sound cue of the timeline names a sound sfx.js has, or one the story defines
  const cueTl = path.join(pkg, 'src', 'timeline.json'), cueIs = n => { fs.mkdirSync(path.dirname(cueTl), { recursive: true }); fs.writeFileSync(cueTl, JSON.stringify({ ev: [{ t: 12.5, on: 'sound', what: 'cue', name: n }] })); };
  cueIs('thud'); r = run();
  ok(r.code === 1 && /^FAIL \S*lintx\/src\/timeline\.json: the sound cue at 12\.5 s names "thud", which sfx\.js does not have/m.test(r.out), 'check.mjs: a sound cue sfx.js does not have fails, with its time and name', r.out);
  cueIs('knock'); r = run();
  ok(r.code === 0 && !/sound cue/.test(r.out), 'check.mjs: a sound cue sfx.js has passes', r.out);
  fs.writeFileSync(path.join(pkg, 'main.js'), shared(true).replace("'use strict';", "'use strict';\nif (window.SFX_LIB) SFX_LIB.define({\n  'lintx-ping': { kind: 'story', make(x) { return x.t; } },\n});"));
  cueIs('lintx-ping'); r = run();
  ok(!/sound cue/.test(r.out), 'check.mjs: a sound cue the story defines itself passes', r.out);
  cueIs('knock'); fs.writeFileSync(path.join(pkg, 'main.js'), shared(true));
  // (23 December 2026) a story whose program runs aside: the shell's address for it, aside.js, is no file of the package's
  const sjA = path.join(pkg, 'story.json'), wasA = fs.readFileSync(sjA, 'utf8');
  fs.writeFileSync(path.join(pkg, 'aside.js'), '// a file of its own\n');
  r = run();
  ok(r.code === 0, 'check.mjs: a file aside.js in a story that does not say aside passes', r.out);
  fs.writeFileSync(sjA, JSON.stringify({ ...JSON.parse(wasA), aside: true }, null, 2));
  r = run();
  ok(r.code === 1 && /^FAIL \S*lintx\/aside\.js: the name is the shell's/m.test(r.out), 'check.mjs: a file aside.js in a story that says aside fails', r.out);
  fs.renameSync(path.join(pkg, 'aside.js'), path.join(pkg, 'beside.js'));
  r = run();
  ok(!/aside\.js/.test(r.out), 'check.mjs: called something else, nothing said', r.out);
  ok(r.code === 1 && /^FAIL \S*lintx\/story\.json: aside without engine/m.test(r.out), 'check.mjs: aside in a story the shell does not put together (no engine) fails', r.out);
  fs.writeFileSync(sjA, JSON.stringify({ ...JSON.parse(wasA), aside: true, engine: 1 }, null, 2));
  r = run();
  ok(!/aside without engine/.test(r.out), 'check.mjs: with engine nothing is said of it', r.out);
  // (v404) earlier, an experiment whose card is on the set Earlier experiments: only with list experiments, true only
  for (const [more, code, say, what] of [[{ earlier: true }, 1, /^FAIL \S*lintx\/story\.json: earlier without "list": "experiments"/m, 'on a hidden story fails'],
    [{ earlier: false, list: 'experiments' }, 1, /^FAIL \S*lintx\/story\.json: earlier is wrong \(false\)/m, 'false fails'], [{ earlier: true, list: 'experiments' }, 0, null, 'on an experiment passes']]) {
    fs.writeFileSync(sjA, JSON.stringify({ ...JSON.parse(wasA), ...more }, null, 2));
    r = run();
    ok(r.code === code && (say ? say.test(r.out) : !/earlier/.test(r.out)), 'check.mjs: earlier ' + what, r.out);
  }
  fs.writeFileSync(sjA, wasA);
  const flock = path.join(TMP, 'flock');
  fs.mkdirSync(flock);
  for (const f of ['story.json', 'README.md']) fs.copyFileSync(path.join(pkg, f), path.join(flock, f));
  fs.writeFileSync(path.join(flock, 'main.js'), shared(true));
  const rf = spawnSync(process.execPath, [path.join(here, 'check.mjs'), flock], { cwd: ROOT, encoding: 'utf8' }), fo = (rf.stdout || '') + (rf.stderr || '');
  ok(/^warn \S*flock\/main\.js: flock has a COLLAB_V now: its entry in tools\/packages\/check\.mjs's STATE_V0 is stale/m.test(fo), 'check.mjs: a listed story with a COLLAB_V: its entry said stale', fo);
  fs.writeFileSync(path.join(flock, 'main.js'), shared(false));
  const rg = spawnSync(process.execPath, [path.join(here, 'check.mjs'), flock], { cwd: ROOT, encoding: 'utf8' }), go = (rg.stdout || '') + (rg.stderr || '');
  ok(!/COLLAB_V/.test(go), 'check.mjs: a listed story without one: nothing said', go);
  // (the declared hook, the modularity review's row 7) a story the engine puts together returns info and openStories and
  // declares what they read; one of INFO_TODO that does is said stale; a story built whole is not asked
  const decl = 'const CH = [];\nconst GL = {};\nconst XR = {};\nlet T_END = 1;\nfunction narrT(t) { return t; }';
  const hooked = (info, names = true) => story('    cur = S.a_a;', { after: names ? decl : '', ret: (info ? 'info: { v: 1, chapters: () => CH },\n  openStories(inStory) { return !!inStory; },\n  ' : '') + 'dispose() { clearTimeout(LOAD.t); }' });
  const eng = d => fs.writeFileSync(path.join(d, 'story.json'), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8')), key: path.basename(d), engine: 1 }) + '\n');
  const hk = path.join(TMP, 'hookx');
  fs.mkdirSync(hk);
  fs.copyFileSync(path.join(pkg, 'README.md'), path.join(hk, 'README.md'));
  eng(hk);
  const runIn = d => { const x = spawnSync(process.execPath, [path.join(here, 'check.mjs'), d], { cwd: ROOT, encoding: 'utf8' }); return { code: x.status, out: (x.stdout || '') + (x.stderr || '') }; };
  fs.writeFileSync(path.join(hk, 'main.js'), hooked(false).replace("'lintx'", "'hookx'"));
  r = runIn(hk);
  ok(r.code === 1 && /^FAIL \S*hookx\/main\.js: returns no info and openStories/m.test(r.out), 'check.mjs: an engine story without info and openStories fails', r.out);
  fs.writeFileSync(path.join(hk, 'main.js'), hooked(true).replace("'lintx'", "'hookx'"));
  r = runIn(hk);
  ok(r.code === 0 && !/info and openStories|does not declare/.test(r.out), 'check.mjs: with info and openStories, and every name declared, it passes', r.out);
  fs.writeFileSync(path.join(hk, 'main.js'), hooked(true, false).replace("'lintx'", "'hookx'"));
  r = runIn(hk);
  ok(r.code === 1 && /^FAIL \S*hookx\/main\.js: does not declare CH, T_END, narrT, GL, XR\b/m.test(r.out), 'check.mjs: the names info and the seam read, not declared: it fails naming them', r.out);
  const zm = path.join(TMP, 'zoom');
  fs.mkdirSync(zm);
  fs.copyFileSync(path.join(pkg, 'README.md'), path.join(zm, 'README.md'));
  eng(zm);
  fs.writeFileSync(path.join(zm, 'main.js'), hooked(true).replace("'lintx'", "'zoom'"));
  r = runIn(zm);
  ok(r.code === 0 && /^warn \S*zoom\/main\.js: zoom returns info and openStories now: its entry in tools\/packages\/check\.mjs's INFO_TODO is stale/m.test(r.out), 'check.mjs: a story of INFO_TODO with info: its entry said stale', r.out);
  fs.writeFileSync(path.join(zm, 'main.js'), hooked(false).replace("'lintx'", "'zoom'"));
  r = runIn(zm);
  ok(r.code === 0 && !/info and openStories/.test(r.out), 'check.mjs: a story of INFO_TODO without info: nothing said (the shell\'s seam serves it)', r.out);
  r = run();
  ok(!/info and openStories|does not declare/.test(r.out), 'check.mjs: a story not put together by the engine is not asked for info', r.out);
  // (the modularity and code review, plan row MR, row 8) HOST's groups on the story's own sources (src/): a shell name, a
  // member in no group and another story's only name fail with their line; the story group passes; an only name passes
  // in the story its list names (drawlab's HOST.notes)
  const grp = (dir, text) => { fs.mkdirSync(path.join(dir, 'src', 'sets'), { recursive: true }); fs.writeFileSync(path.join(dir, 'src', 'sets', 'a.js'), text); };
  const gx = path.join(TMP, 'grpx'), dl = path.join(TMP, 'drawlab');
  for (const d of [gx, dl]) { fs.mkdirSync(d); fs.copyFileSync(path.join(pkg, 'README.md'), path.join(d, 'README.md')); fs.writeFileSync(path.join(d, 'story.json'), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(pkg, 'story.json'), 'utf8')), key: path.basename(d) }) + '\n'); fs.writeFileSync(path.join(d, 'main.js'), story('    cur = S.a_a;').replace("'lintx'", `'${path.basename(d)}'`)); }
  grp(gx, "// a set\nconst a = HOST.room.inRoom();\nHOST.cards();\nHOST.collab.internals();\nHOST.notes.runEvent('x');\n");
  r = runIn(gx);
  ok(r.code === 1 && /^FAIL \S*grpx\/src\/sets\/a\.js:3: uses HOST\.cards, which is in the shell group, not the story group: a story's own code uses only HOST's story group/m.test(r.out)
    && /^FAIL \S*grpx\/src\/sets\/a\.js:4: uses HOST\.collab\.internals, which is in the tools group/m.test(r.out) && /^FAIL \S*grpx\/src\/sets\/a\.js:5: uses HOST\.notes\.runEvent, which is only for drawlab/m.test(r.out)
    && !/HOST\.room/.test(r.out), 'check.mjs: a story\'s own source using a shell name, a tools member and another story\'s only name fails, each with its line; a story name passes', r.out);
  grp(gx, 'HOST.room.inRoom(); HOST' + '.made.up();\n');   // (written apart, so the groups check of this file does not read a name in no group)
  r = runIn(gx);
  ok(r.code === 1 && /uses HOST\.made, which is in no group of tools\/spec\/surface\.json/.test(r.out), 'check.mjs: a name in no group fails', r.out);
  // (the review's first finding) a form the groups cannot read fails with its line: a whole-object alias, destructuring,
  // HOST[name]; typeof HOST, a test of it and a one-name alias pass
  grp(gx, "if (typeof HOST !== 'undefined' && HOST && HOST.room) HOST.room.inRoom();\nconst Co = HOST.collab;\nconst H = HO" + "ST;\nconst { cards } = HO" + "ST;\nHO" + "ST['cards']();\n");
  r = runIn(gx);
  ok(r.code === 1 && /^FAIL \S*grpx\/src\/sets\/a\.js:3: reaches HOST as = HOST, which HOST's groups cannot read: write each use out as HOST\.name/m.test(r.out)
    && /^FAIL \S*grpx\/src\/sets\/a\.js:4: reaches HOST as \} = HOST/m.test(r.out) && /^FAIL \S*grpx\/src\/sets\/a\.js:5: reaches HOST as HOST\[/m.test(r.out)
    && !/a\.js:[12]: reaches/.test(r.out), 'check.mjs: a whole-object alias, destructuring and HOST[name] fail with their lines; typeof HOST, a test of it and a one-name alias pass', r.out);
  grp(dl, "if (HOST.notes) HOST.notes.runEvent('x');\n");
  r = runIn(dl);
  ok(!/story group/.test(r.out), 'check.mjs: an only name in the story its list names passes', r.out);
}

// ---- check.mjs --engine: the engine's shared parts, each by itself
{
  const r = spawnSync(process.execPath, [path.join(here, 'check.mjs'), '--engine'], { cwd: ROOT, encoding: 'utf8' });
  const lines = (r.stdout || '').trim().split('\n');
  ok(r.status === 0 && /^tools\/engine: ok(, \d+ warnings?)?$/.test(lines[lines.length - 1]), 'check.mjs --engine: exit 0 and its summary', (r.stdout || '') + (r.stderr || ''));
  const wrong = lines.slice(0, -1).filter(l => {
    const m = /^warn tools\/engine\/([\w.]+):(\d+)(?: \(part (\S+)\))?: (?:random|alloc|traverse|timer|sig): /.exec(l);
    if (!m) return true;
    const head = fs.readFileSync(path.join(ROOT, 'tools', 'engine', m[1]), 'utf8').split('\n').slice(0, +m[2]).reverse().find(x => x.startsWith('//#part '));
    return (head ? head.slice(8).trim() : undefined) !== m[3];
  });
  ok(!wrong.length, 'check.mjs --engine: each warning names its file, its line and the part that holds it', wrong.join('\n'));
}

// ---- (the review of F1) what the build counts as a pane row: a num, stats, ctl or head key inside a row, a key's value or
// a name's value is no row (it asked for numRow, NUM or statsHtml a story need not have)
{
  const { paneRowsOf } = await import('../engine/story.mjs');
  const rows = paneRowsOf(`const PANES = {
  a: [{ chips: [{ id: 'x', label: 'X', num: 'n', stats: [] }] }, { list: [{ n: 1, name: 'a', note: 'b', head: 'c' }], look: 'hops' }],
  b: () => {
    const W = { num: 'n', stats: [] }, T = { k: { ctl: ['s', 'v'] } }, rows = [{ sub: 'x' }];
    rows.push({ draw: (ctx) => { const o = { stats: 1 }; return 0; } });
    return rows.concat([c ? { head: 'h', ctl: ['s', 'v'] } : { title: 't', col: 'red' }]);
  },
  c: () => [{ sub: { page: 'p', xr: 'x' } }, ...L.map(c => ({ num: c }))],
};`);
  const got = rows.map(r => [...r.keys.keys()].join(',')).join(' | ');
  ok(got === 'chips | list,look | sub | draw | head,ctl | title,col | sub | num', 'paneRowsOf: the rows in lists, pushed, concatenated, picked and mapped; nothing inside a row, no key\'s or name\'s value', got);
}

// ---- (F1, F4) the build: the template's slider (since F4 a field of XDEF that gives num, placed by its row { field: 'size' })
// and its drawing parts, and needs; the controls' faults the build refuses (F4); check.mjs --load painting the headset's panel
{
  const TMP = tmp('check-f1-'), pkg = path.join(TMP, 'packages', 'numx'), src = path.join(pkg, 'src');
  fs.mkdirSync(src, { recursive: true });
  const TPL = path.join(ROOT, 'tools', 'packages', 'template');
  for (const f of fs.readdirSync(TPL)) if (!['README.md', 'minis.js'].includes(f)) fs.cpSync(path.join(TPL, f), path.join(src, f), { recursive: true });
  const { ADD_NOTE, PART_FLOOR } = await import('../engine/story.mjs');
  // (F4: the template's controls are parts of PART_FLOOR.NUM's release, 341, and since T1 its words of PART_FLOOR.LANGS's,
  // 350; the builds here state that floor even while the checkout's shell is older, and the browser part asks a shell of
  // that release or later). The shell is the release a page of this checkout runs, HOST.shell.n, index.html's stamp (version.json's shell.n), never sw.js's VERSION: release.mjs
  // moves the stamp only when a shell file changes, so VERSION can be ahead of it (v344 changed tools and templates alone and
  // kept shell 343; a needs of 344 was refused by the page, and --load waited its 180 s for a story that never started)
  // (tools/lib/shell.mjs, the one reader of the stamp check.mjs uses too; null in a copy never stamped, which holds no needs)
  const shell = shellRelease(ROOT), NEED = Math.max(shell || 0, PART_FLOOR.NUM, PART_FLOOR.LANGS);
  // (the review of 9 December 2026) the helper reads the stamp as release.mjs writes it: the release and id version.json's
  // shell names (release.mjs writes both), so a change to the stamp's form fails here rather than leaving every needs unheld
  { const st = shellStamp(ROOT), v = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).shell;
    ok(st !== null && (!st.id || (st.n === v.n && st.id === v.id)), 'tools/lib/shell.mjs reads index.html\'s stamp, the shell version.json names', JSON.stringify({ stamp: st, versionJson: v })); }
  const sj = (needs, more = {}) => fs.writeFileSync(path.join(pkg, 'story.json'), JSON.stringify({ key: 'numx', api: 1, version: '0.1.0', title: 'Slider test', kick: 'Test', col: '#8fd3ff',
    desc: 'A made-up package with a slider.', authors: 'test', list: 'experiments', needs, engine: 1, ...more }) + '\n');
  fs.writeFileSync(path.join(pkg, 'README.md'), 'A made-up package for tools/packages/test-check.mjs.\n');
  sj(NEED);
  // the slider of AUTHORING.md section 5 as the template writes it (F4): XDEF's size with its num and param, core with its
  // toggle, each placed by a field row after the Scene tab's shared rows (sceneRows); their labels the story's words (T1:
  // T('x.size'), T('x.core') from src/text.json), the language switch's rows last (langRows, nothing with one language)
  const e4 = path.join(src, 'engine', 'e4_explore.js'), e6 = path.join(src, 'engine', 'e6_panels.js');
  const e4t = fs.readFileSync(e4, 'utf8');
  ok(/^ {2}size: \{ first: 1, kind: 'num', num: \{ label: \(\) => T\('x\.size'\)/m.test(e4t) && /^ {2}core: \{ first: true, kind: 'bool', toggle: \(\) => T\('x\.core'\)/m.test(e4t) && /\{ field: 'size' \}, \{ field: 'core' \}, \.\.\.langRows\(\)/.test(e4t) && /^\/\/#use @explore-std$/m.test(e4t),
    'F1, F4: the template\'s slider and switch are XDEF\'s size and core, placed by field rows (the template changed under the test?)');
  const build = () => { const r = spawnSync(process.execPath, [path.join(src, 'build.mjs'), '--root', ROOT], { cwd: ROOT, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
  const main = () => (fs.existsSync(path.join(pkg, 'main.js')) ? fs.readFileSync(path.join(pkg, 'main.js'), 'utf8') : '');
  const added = () => main().includes('//#from e6_panels\n') && main().split('//#from e6_panels\n')[1].split('//#from e7_app\n')[0].endsWith(`//#use sigFoot drawFoot drawFootX\n${ADD_NOTE}\n//#use numRow\n`);
  // (F2) no e6_panels.js of its own: the default, and the build adds numRow after its last //#use line (the field row read
  // as its field's slider; the switch's row draws with parts the default and @explore-std hold)
  ok(!fs.existsSync(e6), 'F2: the made-up package holds no e6_panels.js (the template changed under the test?)');
  let r = build();
  ok(r.code === 0 && /wrote packages\/numx\/main\.js/.test(r.out) && added(), 'F2, F4: the slider\'s field row builds on the default e6_panels.js, the build adding //#use numRow (with its comment) after the default\'s last //#use line', r.out);
  const def = fs.readFileSync(path.join(ROOT, 'tools', 'engine', 'defaults', 'e6_panels.js'), 'utf8'), withNum = def.replace(/^(\/\/#use drawTabPane drawPane .*)$/m, '$1 numRow');
  ok(withNum !== def, 'F1: the default e6_panels.js has its drawPane line (the default changed under the test?)');
  // (F4) the slider without the part NUM (dropped from the group): refused, naming the part and the line to add
  fs.writeFileSync(e4, e4t.replace(/^\/\/#use @explore-std$/m, '//#use @explore-std -NUM'));
  r = build();
  ok(r.code === 1 && /\bNUM\b/.test(r.out) && /\/\/#use NUM\b/.test(r.out) && /engine\/e4_explore\.js/.test(r.out), 'F1, F4: a slider without the part NUM refused, saying the //#use line and where', r.out);
  // (F4) the controls' faults: a toggle on a number, a field row whose field gives neither control, a toggle row whose
  // field gives no toggle; each refused, main.js left as the last build wrote it; a switch named as a device's setting warned
  const good = main();
  for (const [t, re, what] of [
    [e4t.replace("kind: 'num', num: { label: () => T('x.size')", "kind: 'num', toggle: 'Big', num: { label: () => T('x.size')"), /XDEF's size gives a toggle \(a switch\) but its kind is 'num'/, 'a toggle on a number field'],
    [e4t.replace(/num: \{ label: \(\) => T\('x\.size'\).*?\}, param/, 'param'), /its PANES holds a row \{ field: 'size' \}, but XDEF gives size no num and no toggle/, 'a field row whose field gives neither control'],
    [e4t.replace("{ field: 'size' }, { field: 'core' }", "{ toggle: 'size' }, { field: 'core' }"), /its PANES holds a row \{ toggle: 'size' \}, but XDEF gives size no toggle/, 'a toggle row whose field gives no toggle'],
  ]) {
    ok(t !== e4t, `F4: ${what} written into the template's explore (the template changed under the test?)`);
    fs.writeFileSync(e4, t);
    r = build();
    ok(r.code === 1 && re.test(r.out) && main() === good, `F4: ${what} refused by the build, main.js as it was`, r.out);
  }
  fs.writeFileSync(e4, e4t.replace("toggle: () => T('x.core')", "toggle: 'Subtitles'"));
  r = build();
  ok(r.code === 0 && /warning: .*XDEF's core is a switch named 'Subtitles', which reads as a setting that belongs to the device/.test(r.out), 'F4: a switch named as a device\'s setting builds, with a warning', r.out);
  // (the review of F1) a num or field key in a chips row's items, in a table and in a name's value is no row: built with
  // the default e6_panels.js (no numRow, and none added: F2); the field rows taken out (XDEF kept, so the shared state's
  // shape stays the one recorded)
  fs.writeFileSync(e4, e4t.replace("const PANES = { scenes: () => [...sceneRows(), { field: 'size' }, { field: 'core' }, ...langRows()] };",
    "const PANES = {\n  scenes: () => {\n    const W = { num: 'size' }, T = { k: { field: 'size', stats: [] } };\n    return [\n      { chips: [{ id: 'nest', label: 'Nested', num: 'size', field: 'size', act: () => {} }], only: 'page' },\n      ...sceneRows(),\n    ];\n  },\n};"));
  ok(/num: 'size', field: 'size', act/.test(fs.readFileSync(e4, 'utf8')) && /const W = \{ num: 'size' \}/.test(fs.readFileSync(e4, 'utf8')), 'F1 review: the nested num and field keys are written into the template\'s explore (the template changed under the test?)');
  r = build();
  ok(r.code === 0 && /wrote packages\/numx\/main\.js/.test(r.out) && !main().includes(ADD_NOTE), 'F1 review, F4: a num or field key inside a row, in a table or a name\'s value asks for no numRow (built, nothing added)', r.out);
  fs.writeFileSync(e4, e4t);
  // needs: too low refused by the plain build with the lowest it can state; that lowest builds quietly; higher, a note
  sj(300);
  r = build();
  const fl = /the lowest needs packages\/numx can state is (\d+) \(/.exec(r.out);
  // (338: the template's plumbing is the standard story and explore mode's parts since F3; 341: its controls since F4; 350:
  // its words since T1)
  ok(r.code === 1 && /story\.json's needs is 300, but main\.js names /.test(r.out) && fl && +fl[1] >= PART_FLOOR.LANGS && +fl[1] <= NEED, 'F1: needs too low refused by the plain build, with the lowest it can state', r.out);
  if (fl) {
    sj(+fl[1]);
    r = build();
    ok(r.code === 0 && !/needs/.test(r.out), 'F1: the lowest it can state builds without a word on needs', r.out);
    sj(+fl[1] + 1);
    r = build();
    ok(r.code === 0 && new RegExp(`note: packages/numx: story\\.json's needs is ${+fl[1] + 1}; the parts and rows the build checks ask for ${fl[1]} `).test(r.out), 'F1: a higher needs builds, with a note naming the lowest', r.out);
    const c = spawnSync(process.execPath, [path.join(src, 'build.mjs'), '--root', ROOT, '--check'], { cwd: ROOT, encoding: 'utf8' });
    ok(c.status === 0, 'F1: --check passes on what the plain build wrote', c.stdout);
  }
  sj(NEED);
  build();
  // check.mjs: PLAYWRIGHT_MODULE that cannot be loaded names the fix; new.mjs's placeholders warned
  r = spawnSync(process.execPath, [path.join(here, 'check.mjs'), pkg, '--load'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PLAYWRIGHT_MODULE: path.join(TMP, 'none', 'index.mjs') } });
  ok(r.status === 1 && /could not start Chromium through Playwright: .*PLAYWRIGHT_MODULE names .*which Node cannot load: give a copy's index\.mjs/.test(r.stdout) && /AUTHORING\.md, section 10/.test(r.stdout), 'F1: check.mjs --load names the fix when Playwright cannot be loaded', r.stdout);
  sj(NEED, { kick: 'FILL IN: a short line above the title' });
  r = spawnSync(process.execPath, [path.join(here, 'check.mjs'), pkg], { cwd: ROOT, encoding: 'utf8' });
  ok(r.status === 0 && /^warn \S*numx\/story\.json: kick still says "FILL IN: a short line/m.test(r.stdout), 'F5: check.mjs warns on a field new.mjs left to fill', r.stdout);
  // (9 December 2026) a needs above the shell's release (index.html's stamp, HOST.shell.n, not sw.js's VERSION): a warning,
  // and --load fails at once naming the shell, before Chromium starts (Playwright made unloadable here to prove it), where it
  // waited out 180 s for a story the page refused
  if (shell === null) console.log('(index.html\'s shell stamp is empty, a copy never stamped: the two checks of a needs above the shell\'s release left out, as its page holds no needs)');
  else {
    sj(NEED + 1);
    r = spawnSync(process.execPath, [path.join(here, 'check.mjs'), pkg], { cwd: ROOT, encoding: 'utf8' });
    ok(r.status === 0 && new RegExp(`^warn \\S*numx/story\\.json: needs ${NEED + 1}: this app's shell is release ${shell} \\(index\\.html's stamp, HOST\\.shell\\.n`, 'm').test(r.stdout), 'check.mjs warns on a needs above the shell\'s release (index.html\'s stamp)', r.stdout);
    r = spawnSync(process.execPath, [path.join(here, 'check.mjs'), pkg, '--load'], { cwd: ROOT, encoding: 'utf8', timeout: 60000, env: { ...process.env, PLAYWRIGHT_MODULE: path.join(TMP, 'none', 'index.mjs') } });
    ok(r.status === 1 && new RegExp(`^FAIL \\S*numx \\(loaded\\): story\\.json's needs is ${NEED + 1}, but the app it is served with runs shell ${shell} `, 'm').test(r.stdout) && !/Chromium/.test(r.stdout),
      'check.mjs --load fails at once on a needs above the shell\'s release, naming it, before Chromium starts', r.stdout);
  }
  sj(NEED);
  if (!process.argv.includes('--no-browser')) {
    const load = () => spawnSync(process.execPath, [path.join(here, 'check.mjs'), pkg, '--load'], { cwd: ROOT, encoding: 'utf8', timeout: 280000 });
    r = load();
    ok(r.status === 0 && /the headset's panel painted 2 times \(the story, 1 tab\)/.test(r.stdout), 'F1 (browser): check.mjs --load passes with the slider and the switch, the headset\'s panel painted in the story and on the tab', r.stdout + (r.stderr || ''));
    // a row whose headset drawing throws: the page is fine, only the panel fails
    fs.writeFileSync(e4, e4t.replace("{ field: 'size' },", "{ field: 'size' }, { html: () => '', draw: () => { throw new Error('a panel row that throws'); } },"));
    build();
    r = load();
    ok(r.status === 1 && /FAIL \S*numx \(loaded\) desktop: the headset's panel throws when painted \(explore's tab scenes\): Error: a panel row that throws/.test(r.stdout), 'F1 (browser): a row that throws in the headset\'s panel fails check.mjs --load, naming the tab', r.stdout + (r.stderr || ''));
    // (the review of F1) no headset panel to paint: XR.main taken away once it is made; a failure, said once
    fs.writeFileSync(e4, e4t + "\n// (test-check.mjs: the headset's main panel taken away once it is made)\nconst noPanel = setInterval(() => { if (XR.main) { XR.main = null; clearInterval(noPanel); } }, 50);\n");
    build();
    r = load();
    ok(r.status === 1 && (r.stdout.match(/no headset panel to paint/g) || []).length === 1 && /FAIL \S*numx \(loaded\) desktop: no headset panel to paint \(XR\.main or panelTick missing\)/.test(r.stdout)
      && /the headset's panel painted 0 times/.test(r.stdout), 'F1 review (browser): no headset panel to paint fails check.mjs --load for a story the engine puts together, once', r.stdout + (r.stderr || ''));
  } else console.log('(--no-browser: check.mjs --load on the slider package left out)');
  // (F1, F2) its own whole copy of the default without numRow: the story owns the file, so nothing is added and the build
  // fails, naming the part, the line to add and //#extend; main.js stays as the last build wrote it
  fs.writeFileSync(e4, e4t);
  build();
  const was = main();
  fs.writeFileSync(e6, def);
  r = build();
  ok(r.code === 1 && /PANES holds a num row \(the headset's panel, drawPane\), which draws with numRow\b/.test(r.out) && /add the line \/\/#use numRow to engine\/e6_panels\.js/.test(r.out)
    && /packages\/numx holds its own whole e6_panels\.js; begun with \/\/#extend/.test(r.out), 'F1: its own whole e6_panels.js without numRow refused by the build, naming the part, the //#use line and //#extend', r.out);
  ok(main() === was, 'F1: the refused build left main.js as it was');
  fs.writeFileSync(e6, withNum);
  r = build();
  ok(r.code === 0 && /wrote packages\/numx\/main\.js/.test(r.out) && !main().includes(ADD_NOTE), 'F1: with //#use numRow in its own whole e6_panels.js it builds, nothing added', r.out);
  fs.writeFileSync(e6, '//#extend\n');
  r = build();
  ok(r.code === 0 && added() && main() === was, 'F2: an //#extend e6_panels.js (no lines of its own) builds as the default does, numRow added', r.out);
}

// ---- (the second modularity review, row 1: the honest load check) in copies of the two review examples, exring and exhubs,
// outside the repository: each misspelt flag exits 2 (check.mjs --lood, the build's --chek writing nothing, its
// --root=<dir>, publish.mjs --dyr in a copy of the tool alone with no git and no packages, so a slip there could publish
// nothing), and publish.mjs takes a sentence that starts with a dash, going on to git; a main.js older than
// its sources after a failed build fails --build and --load, before any page opens; the build refuses a network's recipe
// with a negative node count and an option netGen does not know, a layout number past the recipe's list and a start value
// that is no number, each naming the file and the field; (browser) a set that throws in the last chapter fails --load,
// naming the chapter and the message once with its count, and a story that throws as it starts fails at once
{
  const TMP = tmp('check-mr2-'), copy = k => { const d = path.join(TMP, k, 'packages', k); fs.cpSync(path.join(ROOT, 'packages', k), d, { recursive: true }); return d; };
  const run = (args, o = {}) => { const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: 280000, ...o }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
  const ring = copy('exring'), rsrc = path.join(ring, 'src'), rmain = path.join(ring, 'main.js'), build = (d, ...a) => run([path.join(d, 'src', 'build.mjs'), '--root', ROOT, ...a]);
  // the misspelt flags
  let r = run([path.join(here, 'check.mjs'), ring, '--lood']);
  ok(r.code === 2 && /^tools\/packages\/check\.mjs: unknown flag --lood$/m.test(r.out) && /--load/.test(r.out) && !/: ok/.test(r.out), 'MR2: check.mjs --lood exits 2, naming the flag and listing the flags it takes', r.out);
  const before = fs.readFileSync(rmain), mt = fs.statSync(rmain).mtimeMs;
  r = build(ring, '--chek');
  ok(r.code === 2 && /unknown flag --chek/.test(r.out) && /--check/.test(r.out) && fs.readFileSync(rmain).equals(before) && fs.statSync(rmain).mtimeMs === mt, 'MR2: build.mjs --chek exits 2 and writes nothing (main.js untouched)', r.out);
  r = build(ring, '--check');
  ok(r.code === 0 && /main\.js is up to date/.test(r.out), 'MR2: the copy of exring is what its sources build (--check)', r.out);
  // (the review of row 1: a build reads --root itself, as the argument after it, so --root=<dir> was taken and left unread)
  r = build(ring, '--check', '--root=' + TMP);
  ok(r.code === 2 && r.out.includes(`--root=${TMP}: give its value as the argument after it, --root ${TMP}`) && fs.readFileSync(rmain).equals(before), 'MR2: build.mjs --root=<dir> exits 2, naming the form to write (--root <dir>), main.js untouched', r.out);
  {
    // (publish.mjs alone, with tools/lib/args.mjs, in a tree with no git and an empty packages/: refused, exit 2, before it
    // reads anything; were it not refused, it would stop at once, exit 1, for want of a package)
    const P = path.join(TMP, 'pub');
    for (const f of ['tools/packages/publish.mjs', 'tools/lib/args.mjs']) { fs.mkdirSync(path.dirname(path.join(P, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(P, f)); }
    fs.mkdirSync(path.join(P, 'packages'));
    const env = { ...process.env, GIT_DIR: path.join(P, 'no-git'), GIT_CEILING_DIRECTORIES: TMP };
    for (const [a, re, what] of [[['--dyr'], /unknown flag --dyr/, '--dyr'], [['-dry'], /unknown flag -d\b/, '-dry'], [['--tset', 'x'], /unknown flag --tset/, '--tset'], [['--test'], /--test needs a value/, '--test with no sentence'], [['more'], /3 arguments where it takes two/, 'a third argument']]) {
      r = run([path.join(P, 'tools', 'packages', 'publish.mjs'), 'exring', 'A sentence.', ...a], { cwd: P, env });
      ok(r.code === 2 && re.test(r.out) && /usage: node tools\/packages\/publish\.mjs/.test(r.out), `MR2: publish.mjs refuses ${what} (exit 2, the usage), before anything is read`, r.out);
    }
    // (the review of row 1) a sentence that starts with a dash, taken as written, --test's too, and one word that looks like
    // a flag after --: with a package to name, the run goes past the sentence and stops at git, which this tree has not (exit 1)
    fs.mkdirSync(path.join(P, 'packages', 'exring'));
    fs.writeFileSync(path.join(P, 'packages', 'exring', 'story.json'), '{ "key": "exring", "title": "A ring of neighbours" }\n');
    for (const a of [['-5% faster'], ['-5% faster', '--test', '-1 node: the ring still closes'], ['--dry', '- a dash first'], ['--', '-fast']]) {
      r = run([path.join(P, 'tools', 'packages', 'publish.mjs'), 'exring', ...a], { cwd: P, env });
      ok(r.code === 1 && /Stopped: git rev-parse failed/.test(r.out) && !/say in one sentence|--test needs|usage:/.test(r.out), `MR2: publish.mjs takes ${a.map(x => JSON.stringify(x)).join(' ')}: past the sentence, stopped at git (exit 1)`, r.out);
    }
  }
  // a failed build leaves the old main.js: --build and --load fail on it, naming the build's own message, before a page opens
  const tlf = path.join(rsrc, 'timeline.json'), tl0 = fs.readFileSync(tlf, 'utf8');
  fs.writeFileSync(tlf, tl0.replace('"ring_grow": 0,', '"ring_grow": "abc",'));
  r = build(ring);
  ok(r.code === 1 && /start\.ring_grow is "abc": a number or a \$name/.test(r.out) && fs.readFileSync(rmain).equals(before), 'MR2: the build refuses a start value that is no number, naming the param and its value; main.js as it was', r.out);
  for (const flag of ['--build', '--load']) {
    r = run([path.join(here, 'check.mjs'), ring, flag], { env: { ...process.env, PLAYWRIGHT_MODULE: path.join(TMP, 'none', 'index.mjs') } });
    ok(r.code === 1 && /^FAIL \S*exring\/main\.js: not what src\/build\.mjs makes, so the check would test an older story: build it again, node \S+\/src\/build\.mjs --root \S+, and fix what it says \(.*start\.ring_grow is "abc"/m.test(r.out) && !/Chromium|loaded exring/.test(r.out),
      `MR2: check.mjs ${flag} fails on a main.js older than its sources (a failed build), before any page opens`, r.out);
  }
  fs.writeFileSync(tlf, tl0);
  // the network's recipe and its layout numbers (exhubs: three layouts, sphere, force and ring)
  const hubs = copy('exhubs'), hdata = path.join(hubs, 'src', 'sets', 'data.js'), htl = path.join(hubs, 'src', 'timeline.json'), d0 = fs.readFileSync(hdata, 'utf8'), h0 = fs.readFileSync(htl, 'utf8'), hmain = fs.readFileSync(path.join(hubs, 'main.js'));
  const hscene = path.join(hubs, 'src', 'engine', 'e2_scene.js'), hnet = path.join(hubs, 'src', 'sets', 'net.js'), e0 = fs.readFileSync(hscene, 'utf8'), n0 = fs.readFileSync(hnet, 'utf8');
  const was = new Map([[hdata, d0], [htl, h0], [hscene, e0], [hnet, n0]]);
  for (const [file, text, re, what] of [
    [hdata, d0.replace("const gen = { kind: 'scalefree', n: 320,", "const gen = { kind: 'scalefree', colour: 'red', n: -5,"), /src\/sets\/data\.js: EXHUBS_DATA\.gen, the recipe of the network net \(netGen's options[^\n]*\n {2}colour: no option of netGen[^\n]*\n {2}n is -5: a whole number from 4 to 10,000 \(netGen would take 4/, 'a negative node count and an option netGen does not know (n: -5, colour)'],
    [hdata, d0.replace("layouts: ['sphere', 'force', 'ring']", "layouts: ['sphere', 'spiral', 'ring']"), /layouts is \["sphere","spiral","ring"\]: a list of names among force, ring, sphere, grid, groups, each once/, 'a layout netGen does not make (spiral)'],
    [htl, h0.replace('"net_lb": 1,', '"net_lb": 7,'), /src\/timeline\.json:\n {2}start\.net_lb is 7, but the network net has 3 layouts \(0 sphere, 1 force, 2 ring: src\/sets\/data\.js, EXHUBS_DATA\.gen's layouts\): a whole number from 0 to 2/, 'a layout number past the recipe\'s list (net_lb: 7 of three)'],
    [htl, h0.replace('"net_lb": 1,', '"net_lb": "spirals",'), /start\.net_lb is "spirals": a number or a \$name/, 'a layout by name in start (net_lb: "spirals")'],
    // (the review of row 1: a recipe that starts with a global, and one written in netSet's call, went unchecked)
    [hscene, e0.replace('const NET = { gen: EXHUBS_DATA.gen,', 'const NET = { gen: Object.assign({}, EXHUBS_DATA.gen, { n: -5 }),'), /src\/sets\/data\.js: Object\.assign\(\{\}, EXHUBS_DATA\.gen, \{ n: -5 \}\), the recipe of the network net \(netGen's options[^\n]*\n {2}n is -5: /, 'a recipe that starts with a global (Object.assign(...), n: -5)'],
    [hnet, n0.replace("netSet(K, NET, 'net')", "netSet(K, { gen: { kind: 'ring', n: 5.5 }, scale: 2 }, 'net')"), /the story's own code: \{ kind: 'ring', n: 5\.5 \}, the recipe of the network net \(netGen's options[^\n]*\n {2}n is 5\.5: a whole number/, 'a recipe written in netSet\'s call (n: 5.5)'],
  ]) {
    ok(text !== fs.readFileSync(file, 'utf8'), `MR2: ${what} written into the copy (exhubs changed under the test?)`);
    fs.writeFileSync(file, text);
    r = build(hubs);
    ok(r.code === 1 && re.test(r.out) && fs.readFileSync(path.join(hubs, 'main.js')).equals(hmain), `MR2: the build refuses ${what}, naming the file and the field; main.js as it was`, r.out);
    fs.writeFileSync(file, was.get(file));
  }
  // a netSet call the build cannot read, and netGen with no netSet call: said, the recipe not checked, and built
  for (const [text, re, what] of [
    [n0.replace("netSet(K, NET, 'net')", "netSet(K, NET, 'net', 1)"), /^warning: packages\/exhubs: netSet\(K, NET, 'net', 1\): the build reads a network's recipe only from netSet\(K, <options>\) or netSet\(K, <options>, '<name>'\), so this network's is not checked$/m, 'a netSet call of four arguments'],
    [n0.replace("SETS.net = K => netSet(K, NET, 'net');", "const mkNet = netSet;\nSETS.net = K => mkNet(K, NET, 'net');"), /^warning: packages\/exhubs: the story makes a network with netGen but calls no netSet, so no recipe of its is checked/m, 'netGen and no netSet call (only a name for it)'],
  ]) {
    ok(text !== n0, `MR2: ${what} written into the copy (exhubs changed under the test?)`);
    fs.writeFileSync(hnet, text);
    r = build(hubs);
    ok(r.code === 0 && re.test(r.out), `MR2: the build says ${what} (a warning, its recipe not checked), and builds`, r.out);
  }
  fs.writeFileSync(hnet, n0);
  r = build(hubs);
  ok(r.code === 0 && !/^warning: .*(netSet|netGen)/m.test(r.out), 'MR2: the copy of exhubs put back builds without a word on its network', r.out);
  r = build(hubs, '--check');
  ok(r.code === 0, 'MR2: the copy of exhubs, put back, is what its sources build', r.out);
  // (the parts alone: what each recipe field says)
  const { recipeFaults, fieldText } = await import('../engine/story.mjs');
  ok(!recipeFaults({ kind: 'scalefree', n: 320, k: 4, seed: 23, layouts: ['sphere', 'force', 'ring'], labels: { sphere: 'Cloud' } }).length && !recipeFaults({}).length, 'MR2: recipeFaults: exhubs\' recipe and an empty one have no fault');
  const rf = recipeFaults({ kind: 'random', n: 4.5, k: 40, p: 2, seed: 1.5, balls: 'yes', labels: { spiral: 'S' }, name: 'x' });
  ok(['kind is "random"', 'n is 4.5', 'k is 40', 'p is 2', 'seed is 1.5', 'balls is "yes"', 'labels names spiral', 'name is "x"'].every(s => rf.some(m => m.startsWith(s))), 'MR2: recipeFaults: each value netGen would change or leave out named', JSON.stringify(rf));
  ok(fieldText("{ look: 'x, y', gen: EX_DATA.gen, card: true }", 1, 'gen') === 'EX_DATA.gen' && fieldText("{ regen: 1, gen: { n: 5, k: [1, 2] } }", 1, 'gen') === '{ n: 5, k: [1, 2] }' && fieldText('{ a: 1 }', 1, 'gen') === null, 'MR2: fieldText reads a field\'s value in an object, not a longer name ending in it');
  if (!process.argv.includes('--no-browser')) {
    // a set that throws in its update, shown only in the last chapter and in explore mode: the load check played it
    // through 0.5 to 3.5 s and sat paused at half its length, and passed
    const cf = path.join(rsrc, 'sets', 'circle.js'), c0 = fs.readFileSync(cf, 'utf8');
    fs.writeFileSync(cf, c0.replace(/^( {2}function update\(S\) \{\n)/m, '$1    wobble(people, S.circle_r);\n'));
    ok(/wobble\(people/.test(fs.readFileSync(cf, 'utf8')), 'MR2: the throw written into exring\'s circle set (exring changed under the test?)');
    r = build(ring);
    ok(r.code === 0, 'MR2: the copy with a set that throws builds (the build cannot see it)', r.out);
    const t0 = Date.now();
    r = run([path.join(here, 'check.mjs'), ring, '--load']);
    const fl = r.out.split('\n').filter(l => /wobble is not defined/.test(l));
    ok(r.code === 1 && fl.length === 1 && /^FAIL \S*exring \(loaded\) desktop: chapter 3 of 3, "Shortcuts" \(\d:\d\d to \d:\d\d\): ReferenceError: wobble is not defined .*\(\d+ times; also .*explore scene circle/.test(fl[0]),
      `MR2 (browser): a set that throws in the last chapter fails --load, once, naming the chapter, the message, its count and the explore scene (${Math.round((Date.now() - t0) / 1000)} s)`, r.out);
    // a story that throws as it starts (its data file, run when the story is made): failed at once, not after 180 s
    fs.writeFileSync(cf, c0);
    const df = path.join(rsrc, 'sets', 'data.js'), dd = fs.readFileSync(df, 'utf8');
    fs.writeFileSync(df, dd.replace(/^(const EXRING_DATA = \(\(\) => \{\n)/m, "$1  throw new Error('a story that throws as it starts');\n"));
    r = build(ring);
    const t1 = Date.now();
    r = run([path.join(here, 'check.mjs'), ring, '--load']);
    // (since networks-v396 the shell catches the throw and says it, The <key> story's factory threw as it started: <error>,
    // a console error; before, the page's own uncaught error)
    ok(r.code === 1 && /^FAIL \S*exring \(loaded\) desktop: while it loads: (?:The exring story's factory threw as it started: )?Error: a story that throws as it starts/m.test(r.out) && /the story did not load: the check stopped at the first error while it loaded/.test(r.out) && Date.now() - t1 < 90000,
      `MR2 (browser): a story that throws as it starts fails --load at once (${Math.round((Date.now() - t1) / 1000)} s), naming the message`, r.out);
    fs.writeFileSync(df, dd);
    // (the review of row 1) a story that opens explore mode by itself once its links are drawn (chapter 3): said, and the walk
    // takes it back to the story and goes on to the end
    fs.writeFileSync(cf, c0.replace(/^( {2}function update\(S\) \{\n)/m, "$1    if (S.circle_links > 0.5 && APP.mode === 'story' && !window.__leftOnce) { window.__leftOnce = 1; APP.enterExplore(); }\n"));
    r = build(ring);
    ok(r.code === 0, 'MR2: the copy whose set opens explore mode by itself builds', r.out);
    r = run([path.join(here, 'check.mjs'), ring, '--load']);
    ok(r.code === 0 && /^warn \S*exring \(loaded\) desktop: the story left story mode by itself at \d:\d\d \(APP\.mode explore\), short of its end: the walk took it back to the story and went on$/m.test(r.out) && /its 3 chapters played through/.test(r.out),
      'MR2 (browser): a story that leaves story mode by itself mid-walk is said (a warning), the walk going on to its end', r.out);
    fs.writeFileSync(cf, c0);
  } else console.log('(--no-browser: check.mjs --load on the copies of exring left out)');
}

// ---- (the developer tools as folders, plan row MR, row 10) the scan's word on a developer tool (extra.json's dev: true):
// in a made-up copy (stories/list.js, SPEC.md, the page and shared.js, which say what the shell sets, and extras/ alone),
// one listed with its global, link and needs; and left out, each with its line: controls, a menu row, the room or load
// 'xr' on one, one without needs or with a needs below 377 (the first shell that knows dev), without global, a global the shell sets (a module of HOST.mods's table, a HOST.<name> =
// of shared.js, a key of the page's HOST object), the second of two with one global, a global on an extra that is no tool
{
  const XR = tmp('scanx-');
  for (const f of ['stories/list.js', 'tools/packages/SPEC.md', 'index.html', 'shared.js']) { fs.mkdirSync(path.dirname(path.join(XR, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(XR, f)); }
  const tool = o => Object.assign({ api: 1, title: 'A tool', desc: 'A developer tool for the test.', entry: 'main.js', dev: true, global: 'devTry', needs: 377 }, o);
  const scanX = all => {
    const X = path.join(XR, 'extras');
    fs.rmSync(X, { recursive: true, force: true });
    for (const [k, j] of Object.entries(all)) { fs.mkdirSync(path.join(X, k), { recursive: true }); fs.writeFileSync(path.join(X, k, 'extra.json'), JSON.stringify(j)); fs.writeFileSync(path.join(X, k, 'main.js'), 'HOST.x = 1;\n'); }
    const r = spawnSync(process.execPath, [path.join(here, 'scan.mjs'), '--root', XR], { encoding: 'utf8' });
    let ix = null;
    try { ix = JSON.parse(fs.readFileSync(path.join(X, 'index.json'), 'utf8')); } catch (e) { /* none written */ }
    return { code: r.status, out: r.stdout + r.stderr, keys: ix ? ix.extras.map(e => e.key) : null, ix };
  };
  let r = scanX({ devtry: tool({ link: 'notes', needs: 377 }) });
  const e = r.ix && r.ix.extras[0];
  ok(r.code === 0 && e && e.dev === true && e.global === 'devTry' && e.link === 'notes' && e.needs === 377 && /^[0-9a-f]{16}$/.test(e.fp), 'scan: a developer tool listed with dev, global, link and needs', r.out);
  for (const [o, why] of [[{ controls: ['a'] }, 'controls'], [{ menu: { label: 'Tool' } }, 'menu'], [{ room: true }, 'room'], [{ load: 'xr' }, 'load']]) {
    r = scanX({ devtry: tool(o) });
    ok(r.code === 1 && r.keys && !r.keys.length && new RegExp(`left out extras/devtry/: a developer tool \\(dev: true\\) has no ${why}`).test(r.out), `scan: a developer tool with ${why} left out, saying why`, r.out);
  }
  r = scanX({ devtry: tool({ needs: undefined }) });
  ok(r.code === 1 && r.keys && !r.keys.length && /left out extras\/devtry\/: a developer tool \(dev: true\) needs needs/.test(r.out), 'scan: a developer tool without needs left out (an older shell would load it as a game)', r.out);
  r = scanX({ devtry: tool({ needs: 376 }) });
  ok(r.code === 1 && r.keys && !r.keys.length && /left out extras\/devtry\/: a developer tool \(dev: true\) needs a needs of 377 or more/.test(r.out), 'scan: a developer tool whose needs is below the first shell that knows dev left out', r.out);
  r = scanX({ devtry: tool({ global: undefined }) });
  ok(r.code === 1 && r.keys && !r.keys.length && /needs global/.test(r.out), 'scan: a developer tool without global left out', r.out);
  // (a module of HOST.mods's table, the global one makes, and members the page and shared.js set: occlusion, not notes, since
  // the notebook became a developer tool itself, plan row MR, row 10, step 3)
  for (const g of ['occlusion', 'makeIK', 'collab', 'shell', 'extras']) {
    r = scanX({ devtry: tool({ global: g }) });
    ok(r.code === 1 && r.keys && !r.keys.length && new RegExp(`global ${g} is a HOST member the shell sets itself`).test(r.out), `scan: a developer tool whose global is the shell's (${g}) left out`, r.out);
  }
  r = scanX({ deva: tool(), devb: tool() });
  ok(r.code === 1 && r.keys && r.keys.join() === 'deva' && /left out extras\/devb\/: global devTry is deva's/.test(r.out), 'scan: two developer tools with one global: the first by key kept, the second left out', r.out);
  r = scanX({ game: tool({ dev: undefined }) });
  ok(r.code === 1 && r.keys && !r.keys.length && /global and link are only for a developer tool/.test(r.out), 'scan: a global on an extra that is no developer tool left out', r.out);
  r = scanX({ devtry: tool({ link: 'room' }) });
  ok(r.code === 1 && r.keys && !r.keys.length && /link is wrong/.test(r.out), 'scan: a link other than shell or notes left out', r.out);
  // (v405) several extras may claim one control, B among them; listed by their needs, then key, so a shell from before v405,
  // which gives a control to the first listed only, comes to one it can run first
  const game = o => Object.assign({ api: 1, title: 'A game', desc: 'An extra for the test.', entry: 'main.js', controls: ['stick2', 'a'] }, o);
  r = scanX({ acat: game({ needs: 405, controls: ['stick2', 'a', 'b'] }), ships: game({ needs: 373 }), zoo: game(), bee: game({ needs: 373 }) });
  ok(r.code === 0 && r.keys && r.keys.join() === 'zoo,bee,ships,acat' && r.ix.extras[3].controls.join() === 'stick2,a,b', 'scan: several extras claiming the same controls all listed, by their needs, then key', r.out);
  r = scanX({ odd: game({ controls: ['stick2', 'x'] }) });
  ok(r.code === 1 && r.keys && !r.keys.length, 'scan: a control that is none of stick2, a and b left out', r.out);
}

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
