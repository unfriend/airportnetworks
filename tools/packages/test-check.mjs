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
// - check.mjs --engine on the engine's own parts: exit 0, its summary, each warning naming its file, its line and the part
//   that holds that line.
// usage: node tools/packages/test-check.mjs   (exits 1 on a failure)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { lint } from './lint.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
let bad = 0, checks = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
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
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'check-test-')), pkg = path.join(TMP, 'lintx');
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
  fs.rmSync(TMP, { recursive: true, force: true });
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

console.log(bad ? `${checks - bad} of ${checks} checks passed, ${bad} FAILED` : `${checks} of ${checks} checks passed`);
process.exit(bad ? 1 : 0);
