// What the load check sees (25 December 2026; docs/history/review-2026-12-25/README.md, "7. A load check that sees more"): faults an
// author makes easily, each planted in a copy of the example story hello in a temporary folder, and refused or warned of with
// its file and line. In Node, in seconds:
// - the verdicts (look.mjs) on made-up numbers: a stretch of one colour, a leap against a quick move, a cut and a slow turn, two
//   digests of a moment that agree, differ, or hold a thing only one of them has;
// - where a line of the program comes from (where.mjs): each of hello's own lines found in its source, an engine part named, an
//   error's stack read;
// - the words a recording was made from (tools/voice/words.mjs): nothing said while they stand or only a dash's form changes,
//   the sentence named that changed, one gone, two in another order, a recording put in by hand;
// - the build (tools/engine/names.mjs) refusing a misspelt view (in the timeline's data and in code), control, value and param, with
//   the nearest name; check.mjs refusing it from the built main.js too, without --load, and warning of a set nothing shows; the forms a
//   story may write its sets and lookups in, each with what is refused of it: nothing that cannot be read for sure; and every
//   package's own names in order.
// In a browser (left out with --no-browser), hello's copy loaded twice, with the faults only the running story shows:
// - refused: a view of a set that works its views out in code, a control's param no set has, a picture of one colour, a panel that
//   throws in explore mode's second scene, an explore scene that throws, each with the author's file and line;
// - warned, never refused: a camera that looks at nothing, a view that leaps and comes back, a set that remembers what it
//   showed, a set a film never shows, a sentence changed since the recording was made; a good copy before them: not a word;
// - tools/voice/check.mjs --words on the tutorial: passed with its record, refused with one line's fingerprint another's.
// usage: node tools/packages/test-look.mjs [--no-browser] [--each]   (exits 1 on a failure; --each: the browser's faults one at a
//        time, each message printed: about 20 s each)
// Playwright with Chromium for the browser part, as the smoke test (PLAYWRIGHT_MODULE).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { args } from '../lib/args.mjs';
import { shellStamp } from '../lib/shell.mjs';
import { runs, blanks, leaps, differs, unlike, oneColour } from './look.mjs';
import { sources } from './where.mjs';
import { declared, nameFaults, nearest, unshown, NAME_TODO } from '../engine/names.mjs';
import { strip } from './lint.mjs';
import { serve } from '../lib/serve.mjs';
import { recordOf, write as writeRecord, record, changed, told, sounds, spoken } from '../voice/words.mjs';

const { values: V } = args({ tool: 'tools/packages/test-look.mjs', usage: 'node tools/packages/test-look.mjs [--no-browser] [--each]', flags: {
  'no-browser': { type: 'boolean', help: 'the parts in Node alone' },
  each: { type: 'boolean', help: 'the browser\'s faults one at a time, each message printed' },
} });
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
let checks = 0, bad = 0;
const ok = (c, m, more) => { checks++; if (!c) { bad++; console.log('FAIL ' + m + (more !== undefined ? ': ' + more : '')); } };
const TMPS = [];
const run = (a, o = {}) => { const r = spawnSync(process.execPath, a, { cwd: ROOT, encoding: 'utf8', timeout: 280000, ...o }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
// a copy of hello in a folder of its own, its files changed by edit(d): [[file, from, to]] each found exactly once
const copy = edits => {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'test-look-')), d = path.join(t, 'hello');
  TMPS.push(t);
  fs.cpSync(path.join(ROOT, 'packages', 'hello'), d, { recursive: true });
  change(d, edits);
  return d;
};
const change = (d, edits) => { for (const [f, a, b] of edits) { const p = path.join(d, f), t = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; ok(a === null || t.split(a).length === 2, `the fault can be planted in ${f} (hello changed under the test?)`, a); fs.writeFileSync(p, a === null ? b : t.replace(a, () => b)); } };
const build = (d, ...a) => run([path.join(d, 'src', 'build.mjs'), '--root', ROOT, ...a]);
const check = (d, ...a) => run([path.join(here, 'check.mjs'), d, ...a]);
const lineIn = (d, f, s) => fs.readFileSync(path.join(d, f), 'utf8').split('\n').findIndex(l => l.includes(s)) + 1;

try {
  // ------------------------------------------------------------------ the verdicts
  const P = (t, spread, holds = 255, on = ['a']) => ({ t, spread, holds, on });
  ok(JSON.stringify(runs([P(0, 90), P(1, 0), P(3, 2), P(5, 1), P(6, 90), P(8, 0), P(9, 90)], x => oneColour(x) && x.on.length, 4)) === '[[1,5]]', 'runs: one stretch of one colour of 4 s or more, a shorter one left out');
  const B = (t, spread, holds, inside) => ({ ...P(t, spread, holds), inside }), kind = l => JSON.stringify(blanks(l, 4).map(x => [x.a, x.b, x.flat]));
  ok(kind([B(0, 90, 255, true), B(1, 0, 0, true), B(3, 1, 0, true), B(6, 0, 0, true), B(8, 90, 255, true)]) === '[[1,6,true]]', 'blanks: a picture of one colour with a set in the view');
  ok(kind([B(1, 20, 0, false), B(2, 0, 0, false), B(4, 25, 0, false), B(6, 1, 0, false), B(8, 90, 200, true)]) === '[[1,6,false]]', 'blanks: a view past the set, its plain backdrop now one colour, now a few specks: one stretch');
  ok(kind([B(1, 0, 0, true), B(3, 60, 200, true), B(5, 0, 0, true)]) === '[]' && kind([{ ...B(1, 0, 255, true), on: [] }, { ...B(9, 0, 255, true), on: [] }]) === '[]', 'blanks: a short one, and one with no set on show, left out');
  const S = 1 / 15, still = n => new Array(n).fill(0.001), ease = (A, n) => { const s = x => x * x * (3 - 2 * x), o = []; for (let i = 1; i <= n; i++) o.push(A * (s(i / n) - s((i - 1) / n))); return o; };
  const L = leaps([...still(30), 0.3, 0.001, 0.3, ...still(30)], S, 10);
  ok(L.length === 1 && Math.abs(L[0].t - (10 + 29 * S)) < 0.01 && L[0].far === 0.3 && L[0].back, 'leaps: away and back within a moment is one leap, at its time', JSON.stringify(L));
  ok(leaps([...still(30), 0.4, ...still(30)], S).length === 1, 'leaps: away for good in one step is a leap');
  // (the middle thing is another one from this step on: faster, as it was before; or the same things, suddenly faster)
  const pairs = g => [...still(30).map(x => [x, 0]), [0.16, g], ...Array(4).fill([0.16, 0]), ...still(30).map(x => [x, 0])];
  ok(leaps(pairs(0.001), S).length === 0 && leaps(pairs(0.15), S).length === 1, 'leaps: what comes on show with a speed of its own is no leap of the view, the same things suddenly faster are one');
  ok(!leaps([...still(30), ...ease(1.6, 15), ...still(30)], S).length, 'leaps: a quarter turn eased over one second is a move, not a leap', JSON.stringify(leaps([...still(30), ...ease(1.6, 15), ...still(30)], S)));
  ok(!leaps([...still(30), null, null, 0.001, ...still(30)], S).length, 'leaps: a cut while nothing is on show is no leap');
  const a = { ring: { 'Mesh#4 place': [1, 0, 0], 'Mesh#4 opacity': [1], 'Points#5 array aA': [30, 12, 3] } }, b = o => ({ ring: { ...a.ring, ...o } });
  ok(!differs(a, a).length && !differs(a, b({ 'Mesh#4 place': [1.001, 0, 0] })).length, 'differs: the same numbers, or within a thousandth, do not differ');
  const df = differs(a, b({ 'Mesh#4 place': [0.5, 0, 0] }));
  ok(df.length === 1 && df[0].set === 'ring' && df[0].what === 'Mesh place' && df[0].was === 1 && df[0].now === 0.5, 'differs: a thing moved is named with both numbers', JSON.stringify(df));
  ok(!differs(a, b({ 'Points#5 array aA': [40, 12, 3], 'Mesh#9 place': [7] })).length, 'differs: an array of another length and a thing built meanwhile are not compared');
  ok(unlike([0, 0, 0, 255, 9, 9, 9, 255], [90, 0, 0, 255, 9, 9, 9, 255]) === 0.5, 'unlike: the share of the picture that differs');

  // ------------------------------------------------------------------ where a line comes from
  const hello = path.join(ROOT, 'packages', 'hello'), { assemble } = await import('../engine/late.mjs'), { packed } = await import('../engine/pack.mjs'), K = packed();
  const prog = assemble(fs.readFileSync(path.join(hello, 'main.js'), 'utf8'), K.parts, K.kit, K.alias).split('\n'), W = sources({ base: hello, root: ROOT, name: 'hello' });
  let right = 0, all = 0;
  for (const f of ['src/sets/ring.js', 'src/sets/path.js', 'src/engine/e4_explore.js']) fs.readFileSync(path.join(hello, f), 'utf8').split('\n').forEach((l, i) => {
    if (l.trim().length < 12 || /^\s*(?:\/\/|export)/.test(l)) return;
    const n = prog.indexOf(l); if (n < 0 || prog.indexOf(l, n + 1) >= 0) return;
    all++; const p = W.at(prog, n + 1); if (p && p.file === f && p.line === i + 1) right++;
  });
  ok(all > 80 && right === all, `where: hello's own lines, ${all} of them, each found at its own file and line`, `${right} of ${all}`);
  const at = s => prog.findIndex(l => l.includes(s)) + 1, thrown = at("const lv = clamp(S.ring_rw, 0, 1)"), frameLine = at('function applyCamera(');
  const st = W.stack(`TypeError: x is undefined\n    at Object.update (http://127.0.0.1:1/packages/hello/main.js:${thrown}:9)\n    at frame (http://127.0.0.1:1/packages/hello/main.js:${frameLine}:3)`, prog);
  ok(st === `packages/hello/src/sets/ring.js:${lineIn(hello, 'src/sets/ring.js', 'const lv = clamp(S.ring_rw, 0, 1)')}`, 'where: an error\'s stack read to the author\'s file and line', st);
  const st2 = W.stack(`Error: x\n    at eval (eval at peek (http://127.0.0.1:1/packages/hello/main.js:5:1), <anonymous>:1:1)\n    at applyCamera (http://127.0.0.1:1/packages/hello/main.js:${frameLine}:3)\n    at Object.update (http://127.0.0.1:1/packages/hello/main.js:${thrown}:9)`, prog);
  ok(/^tools\/engine\/e\d_\w+\.js:\d+ \(the engine's part applyCamera\), called from packages\/hello\/src\/sets\/ring\.js:\d+$/.test(st2), 'where: an engine part\'s line named with the part, and the author\'s own line that called it', st2);
  ok(W.stack('Error: x\n    at http://127.0.0.1:1/index.html:4:5', prog) === '', 'where: a stack with no line of the program gives nothing');

  // ------------------------------------------------------------------ the words of a recording
  const story = t => ({ CH: [{ key: 'a', a: 0, b: 10 }, { key: 'b', a: 10, b: 20 }], lines: t.map(([ch, l, text, more]) => ({ ch, at: l, text, ...more })) });
  const says = t => spoken(story(t), 'en').read, T0 = [['a', 1, 'A ring of friends', { title: true }], ['a', 2, 'Sixty people – one ring.'], ['a', 4, 'We count them'], ['b', 1, 'It\u2019s a small world.'], ['b', 2, 'Drawn by us', { small: true }], ['b', 11, 'Too late.']];
  ok(JSON.stringify(says(T0).map(l => l.text)) === JSON.stringify(['A ring of friends.', 'Sixty people – one ring.', 'We count them.', 'It\u2019s a small world.']), 'words: each line ended, the small print and a line past its chapter left out', JSON.stringify(says(T0)));
  const rd = fs.mkdtempSync(path.join(os.tmpdir(), 'test-look-')); TMPS.push(rd); fs.mkdirSync(path.join(rd, 'src')); fs.writeFileSync(path.join(rd, 'n.mp3'), 'sound');
  writeRecord(path.join(rd, 'src'), recordOf(['en'], { en: says(T0) }, { files: { en: 'n.mp3' }, base: rd, how: 'a test' }));
  const rec = record(path.join(rd, 'src')), but = (i, text) => says(T0.map((l, j) => (j === i ? [l[0], l[1], text, l[3]] : l)));
  ok(told(rec, 'en', says(T0), 'x') === '' && !sounds(rec, rd).length, 'words: nothing said while they stand');
  ok(told(rec, 'en', but(1, 'Sixty people\u2014one  ring.'), 'x') === '' && told(rec, 'en', but(3, "It's a small world."), 'x') === '', 'words: another form of a dash or an apostrophe is the same words');
  ok(/the voice does not say this line of the story: a: "Seventy people – one ring\."; and says 1 line the story no longer has\. Make the recording again: node tools\/voice\/narrate\.mjs x/.test(told(rec, 'en', but(1, 'Seventy people – one ring.'), 'x')), 'words: a sentence changed is named', told(rec, 'en', but(1, 'Seventy people – one ring.'), 'x'));
  ok(/says 1 line the story no longer has/.test(told(rec, 'en', says(T0.filter((l, i) => i !== 1)), 'x')) && changed(rec, 'en', says(T0.map((l, i) => (i === 1 ? ['a', 5, l[2]] : l)))).moved, 'words: a sentence taken out, and two in another order');
  ok(changed(null, 'en', []) === null && told(rec, 'de', says(T0), 'x') === '', 'words: no record, or none of that language: nothing is known, nothing said');
  fs.writeFileSync(path.join(rd, 'n.mp3'), 'another sound');
  ok(/n\.mp3 is not the recording src\/recording\.json was written for/.test(sounds(rec, rd)[0] || ''), 'words: a recording put in by hand is said');

  // ------------------------------------------------------------------ the names, and the build that refuses them
  { const { code, bare } = strip('a = "// no"; // yes\nb = /[/]\\/*/; n = i++ / 2; c = "}"; /* d */ e'), one = x => x.replace(/ +/g, ' ');
    ok(one(code) === 'a = "// no"; \nb = /[/]\\/*/; n = i++ / 2; c = "}"; e' && one(bare) === 'a = " "; \nb = / ; n = i++ / 2; c = " "; e', 'names: a text without its comments, a string and a pattern kept; a / after i++ divides', JSON.stringify([one(code), one(bare)])); }
  ok(nearest('lwo', ['default', 'low', 'top']) === 'low' && nearest('people', ['ring_rw']) === '' && nearest('ring_glwo', ['ring_rw', 'ring_people']) === '' && nearest('ring_peple', ['ring_rw', 'ring_people']) === 'ring_people', 'names: the nearest name, or none');
  // (each form a story writes a set or a lookup in, made up: how many of its calls are refused)
  const U = ', update() {} }', A = `SETS.a = K => ({ cam: { default: [0], 'top': v }, params: { a_x: 0 }, controls: [{ key: 'v', label: 'V', options: [['one', '1']] }]${U});\n`;
  const own = (mid, body = "cam: { default: [0], top: v }, params: { a_x: 0 }, controls: [{ key: 'v', options: [['one', '1']] }]", end = '') => `SETS.a = function (K) {\n  const set = K.newSet('a'), out = Object.assign(set, { ${body}${U}${end});\n  ${mid}\n  return out;\n};\n`;
  const D = declared(A + 'SETS.b = K => ({ cam: { ...base, low: 1 }, params: P, update() {} });');
  ok(D.views.get('a').join() === 'default,top' && D.controls.get('a').get('v').join() === 'one' && D.params.get('a').join() === 'a_x' && D.views.get('b') === null && D.params.get('b') === null, 'names: what a set declares, and null where the text does not write it all out');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'test-look-')); TMPS.push(tmp); fs.mkdirSync(path.join(tmp, 'engine')); fs.mkdirSync(path.join(tmp, 'sets'));
  const VIEW = "view('a', 'nope');\n", CTL = "setCtl('a', 'w', 'z');\n", VAL = "setCtl('a', 'v', 'two');\n", X = "const XDEF = {\n  g: { param: 'a_glow' },\n};\n", ALL = VIEW + CTL + VAL + X;
  const cam = "cam: { default: [0] }", make2 = `function make2(K) { return { cam: { default: [0], side: v }, params: {}${U}; }\n`;
  const FORMS = [
    // (all four faults, in each way a set is written)
    [4, 'the plain form', A, ALL], [4, 'Object.assign(set, ...)', own(''), ALL], [4, 'entries only read afterwards', own("const t = set.cam.default, c = set.controls.find(c => c.key === 'v'), p = set.params.a_x;"), ALL],
    [4, 'views held in a const', own('', 'cam, ' + "params: { a_x: 0 }, controls: [{ key: 'v', options: [['one', '1']] }]").replace("K.newSet('a')", "K.newSet('a'), cam = { default: [0] }"), ALL],
    // (topo's tables: another control in place of view, controls beside the sets', params beside the sets')
    [0, 'VIEW_KEY', A, "const VIEW_KEY = { a: 'v' };\nshowView('a', 'one'); if (viewIs('a', 'one')) x();"], [1, 'VIEW_KEY, a value misspelt', A, "const VIEW_KEY = { a: 'v' };\nshowView('a', 'oen');"], [0, 'VIEW_KEY worked out', A, "const VIEW_KEY = Object.fromEntries(L);\nshowView('a', 'oen');"],
    [0, 'OWN_CTL', A, "const OWN_CTL = { a: [{ key: 'liver', options: [['out', 'Out']] }] };\nsetCtl('a', 'liver', 'out');\nconst r = { ctl: ['a', 'liver'] };"], [1, 'OWN_CTL, a value misspelt', A, "const OWN_CTL = { a: [{ key: 'liver', options: [['out', 'Out']] }] };\nsetCtl('a', 'liver', 'uot');"],
    [0, 'OWN_CTL worked out, or added to', A, 'const OWN_CTL = { a: LIST };\n' + CTL], [0, 'OWN_CTL added to later', A, 'const OWN_CTL = {};\nOWN_CTL.a = LIST;\n' + CTL],
    [0, 'DEF_MORE', A, 'const DEF_MORE = { a_glow: 0 };\n' + X], [1, 'DEF_MORE, a param misspelt', A, 'const DEF_MORE = { a_glwo: 0 }, LIN = new Set();\n' + X], [0, 'DEF_MORE added to later', A, 'const DEF_MORE = {};\nObject.assign(DEF_MORE, MORE);\n' + X], [0, 'a param the story reads itself', A, X + 'const frameView = v => v * S.a_glow;'],
    // (the story's own list of controls, its own setCtl, its own view)
    [0, 'a ctlsOf that adds', A, 'const ctlsOf = k => [SCENE].concat(GL.sets[k].controls || []);\n' + CTL], [0, 'a ctlsOf with a table of its own', A, 'const ctlsOf = k => CTLS[k] || [];\n' + CTL], [1, 'a ctlsOf that only leaves out', A, 'const ctlsOf = k => (GL.sets[k].controls || []).filter(c => !isAge(c));\n' + CTL],
    [0, 'a setCtl that takes any value', A, 'function setCtl(k, key, v) { X.ctl[k][key] = v; }\n' + CTL + VAL], [0, 'a view( of a set\'s own', A, '', "const view = (n, w) => TABLE[n + w];\n" + VIEW],
    // (changed after it is written: that list is unknown, the others stand)
    ...['set.controls.push(W);', 'out.controls.splice(0, 0, W);', 'set.controls = set.controls.concat(W);', 'set.controls[1] = W;', 'const C = set.controls; C.push(W);', 'more(set.controls);'].map(m => [2, m, own(m), VIEW + CTL + VAL + X]),
    ...['for (const n of L) set.controls[0].options.push([n, n]);', "set.controls.find(c => c.key === 'v').options = L;"].map(m => [3, m, own(m), ALL]), ...['set.cam.nope = v;', 'out.cam[n] = v;', 'Object.assign(set.cam, MORE);', 'set.params.a_glow = 0;', 'for (const n of L) set.params[n] = 0;'].map(m => [3, m, own(m), ALL]),
    [0, 'options with more put on', own('', "controls: [{ key: 'v', options: [['one', '1']].concat(L) }]"), VAL], [0, 'options with more spread in', own('', "controls: [{ key: 'v', options: [['one', '1'], ...L] }]"), VAL], [0, 'controls with more put on', own('', "controls: [{ key: 'v', options: [['one', '1']] }].concat(L)"), CTL],
    [0, 'views spread over afterwards', own('', cam + ', ...MORE'), VIEW], [0, 'a second object assigned over', own('', cam, ', MORE'), VIEW],
    [3, 'views changed by an engine file', A, ALL + 'GL.sets.a.cam.nope = v;'], [2, 'controls changed by an engine file', A, ALL + 'for (const k of SET_ORDER) GL.sets[k].controls.push(AGE);'], [3, 'options changed by an engine file', A, ALL + "ctlOf('a', 'v').options = L;"],
    // (where a set's text ends, and what it is put through)
    [0, 'a helper between two sets', 'SETS.a = K => make(K);\n' + make2 + 'SETS.b = K => make2(K);\n', VIEW], [1, 'a helper after the last set', A + make2, "view('a', 'side');"], [0, 'a set made of a helper\'s list', "SETS.a = K => build(K);\nconst CT = { controls: [{ key: 'q', options: [['1', '1']] }] };\nSETS.b = K => Object.assign(K.newSet('b'), CT);\n", CTL],
    [0, 'a wrapper that names the views', 'const WRAP = s => { s.cam = more(s.cam); return s; };\n' + own('').replace('Object.assign(set, {', 'WRAP(Object.assign(set, {').replace('} });', '} }));').replace('} }));', '} }));'), VIEW], [1, 'a wrapper that does not', 'const WRAP = s => { s.k = 1; return s; };\n' + own('').replace('Object.assign(set, {', 'WRAP(Object.assign(set, {').replace('update() {} });', 'update() {} }));'), VIEW],
    [1, 'a wrapped factory', `const slow = f => K => f(K).next().value;\nSETS.a = slow(function* (K) { return { ${cam}${U}; });\n`, VIEW], [0, 'a wrapped factory of no known text', `SETS.a = extended(function* (K) { return { ${cam}${U}; });\n`, VIEW], [0, 'a set given twice', A + 'SETS.a = K => 1;\n', VIEW],
    // (a call in a string, a template's words, a pattern or a comment is no call; in a template's ${...} it is)
    [0, 'calls in words', A, "const s = 'call view(\\'a\\', \\'nope\\') here', t = \"setCtl('a','nope','1')\", u = `view('a','nah') ${s}`, r = /view('a','x')/; // view('a', 'nope')"], [1, "a call in a template's code", A, "const u = `x ${view('a', 'nah')} y`;"],
  ];
  for (const [want, what, sets, engine, set] of FORMS) {
    fs.writeFileSync(path.join(tmp, 'engine', 'e4_explore.js'), engine); fs.writeFileSync(path.join(tmp, 'sets', 'a.js'), set || '');
    const f = nameFaults(tmp, sets, null);
    ok(f.length === want, `names, ${what}: ${want} refused`, `${f.length}\n${f.join('\n')}`);
  }
  // (26 December 2026: the timeline's params, and the places of labels and sounds)
  {
    const S = own('', "params: { a_x: 0, a_day: 0 }, anchors: { stone: [0, 0, 0], edge: () => P }") + "SETS.b = K => netSet(K, B);\nSETS.c = K => ({ params: {}, anchors: { mid: P }, point: at => P[at], update() {} });\n", E = (o, r = {}) => ({ start: r, ev: [o] }), at = (what, set, at) => E({ t: 1, on: what === 'cue' ? 'sound' : 'labels', what, name: 'drop', set, at }), move = (on, what = 'ramp') => E({ t: 1, on, what });
    const T = [[0, 'a param a set has', move('a_day')], [1, 'a param misspelt', move('a_dya')], [1, 'a param of no set', move('aa_day', 'key')], [1, 'a param that jumps, misspelt', move('a_dayy', 'jump')], [1, 'a start value misspelt', { start: { a_dya: 1 }, ev: [] }], [0, 'a set\'s own fade', move('a_a')], [1, 'the fade of no set', move('q_a')],
      [0, 'a param of a set made elsewhere', move('b_any')], [0, 'a param the story reads itself', move('mood'), 'const frameView = v => v * S.mood;'], [0, 'one it puts together', move('a_glow'), "for (const k of L) S[k + '_glow'] = 1;"], [0, 'one put together in a template', move('a_glow'), 'for (const k of L) S[`${k}_glow`] = 1;'],
      [0, 'a sound at a place', at('cue', 'a', 'stone')], [1, 'a sound at a place misspelt', at('cue', 'a', 'stnoe')], [1, 'a label at a place misspelt', at('label', 'a', 'egde')], [0, 'a set that finds places itself', at('label', 'c', '48_16')], [0, 'a set made elsewhere', at('label', 'b', 'any')], [0, 'places given by hand', at('label', 'a', [0, 1, 0])]];
    const TOLD = /names the place 'stnoe' of the set a, which has none of that name \(did you mean 'stone'\?\): its places \(anchors\) are stone, edge\./, wrong = [], said = [];
    fs.writeFileSync(path.join(tmp, 'sets', 'a.js'), ''); for (const [want, what, tl, engine] of T) { fs.writeFileSync(path.join(tmp, 'engine', 'e4_explore.js'), engine || ''); const f = nameFaults(tmp, S, tl); said.push(...f); if (f.length !== want) wrong.push(`${what}: ${f.length}\n${f.join('\n')}`); }
    ok(!wrong.length && said.some(m => TOLD.test(m)) && said.some(m => /moves a_dya at 1 s, which no set has as a param and nothing in the story's code reads \(did you mean a_day\?\): the params of a are a_x, a_day\./.test(m)), `names: the timeline's params and places, ${T.length} forms`, wrong.join('\n') || said.join('\n'));
  }
  const TL = 'src/timeline.json', E3 = 'src/engine/e3_story.js', E4 = 'src/engine/e4_explore.js', RING = 'src/sets/ring.js', low = '"set": "ring", "view": "low", "spin": -30';
  const NAMES = [
    ['a view misspelt in the timeline\'s data', [[TL, low, low.replace('"low"', '"lwo"')]], /packages\/hello: src\/timeline\.json:\d+: the camera at 0 s names the view 'lwo' of the set ring, which has none of that name \(did you mean 'low'\?\): its views \(cam\) are default, top, low\./],
    ['a param misspelt in the timeline\'s data', [[TL, '{ "t": 6, "on": "ring_links"', '{ "t": 6, "on": "ring_lniks"']], /src\/timeline\.json:\d+: the timeline moves ring_lniks at 6 s, which no set has as a param and nothing in the story's code reads \(did you mean ring_links\?\): the params of ring are /],
    ['a sound at a place no set has', [[TL, '"name": "patter", "set": "ring", "at": "front"', '"name": "patter", "set": "ring", "at": "nowhere"']], /src\/timeline\.json:\d+: the sound patter at 2\.5 s names the place 'nowhere' of the set ring, which has none of that name: its places \(anchors\) are /],
    ['a view misspelt in code', [[E3, 'function storyVals() {', "const TOP = view('ring', 'tpo');\nfunction storyVals() {"]], /src\/engine\/e3_story\.js:\d+: view\('ring', 'tpo'\) names the view 'tpo' of the set ring, which has none of that name \(did you mean 'top'\?\)/],
    ['a pane row of a misspelt control', [[E4, "ctl: ['ring', 'rw'], px: 24", "ctl: ['ring', 'rv'], px: 24"]], /src\/engine\/e4_explore\.js:\d+: ctl: \['ring', 'rv'\] names the control 'rv' of the set ring, which has none of that name \(did you mean 'rw'\?\): its controls are rw, view\./],
    ['a button that sets a misspelt value', [[E4, 'act: () => setPair(null, null)', "act: () => setCtl('ring', 'view', 'topp')"]], /src\/engine\/e4_explore\.js:\d+: setCtl\('ring', 'view', 'topp'\) names the value 'topp' of ring's control view, which offers none of that name \(did you mean 'top'\?\): its values are default, top, low\./],
    ['a slider of a misspelt param', [[E4, 'const XDEF = {', "const XDEF = {\n  grow: { first: 0, kind: 'int', min: 0, max: 5, label: 'Grow', param: 'ring_peple' },"]], /src\/engine\/e4_explore\.js:\d+: XDEF's grow \(param\) drives ring_peple, which the set ring has no param of \(did you mean ring_people\?\)/],
  ];
  for (const [what, edits, re] of NAMES) {
    const d = copy(edits), r = build(d);
    ok(r.code === 1 && re.test(r.out), `names: the build refuses ${what}`, r.out.slice(0, 600));
    if (V.each) console.log(`-- ${what}\n   ${(r.out.split('\n').find(l => re.test(l)) || r.out.slice(0, 300)).trim()}`);
  }
  const extra = [['src/sets/extra.js', null, "// a set for later\nSETS.extra = function (K) {\n  const set = K.newSet('extra');\n  return Object.assign(set, { params: { extra_a: 0 }, update() {} });\n};\n"], ['src/build.mjs', "'ring', 'path'];", "'ring', 'path', 'extra'];"]];
  const ex = copy(extra), exb = build(ex), exc = check(ex);
  const UNSHOWN = /^warn \S*hello: src\/sets\/extra\.js:2: the set extra is never shown: no show event of the timeline fades it in \(extra_a\), and no scene of explore mode \(SCENES\) opens it\./m;
  ok(exb.code === 0 && exc.code === 0 && UNSHOWN.test(exc.out), 'names: a set nothing shows is a warning', exb.out.slice(0, 300) + exc.out.slice(0, 600));
  if (V.each) console.log(`-- a set never shown\n   ${(UNSHOWN.exec(exc.out) || [''])[0]}`);
  {
    // (check.mjs without --load, as the push tier runs it: the built main.js read, never built; path is the last set, its text followed by the engine's)
    const d = copy([[TL, low, low.replace('"low"', '"lwo"')], [E3, 'function storyVals() {', "const END = view('path', 'defualt');\nfunction storyVals() {"]]), r = check(d);
    ok(r.code === 1 && /^FAIL \S*hello: src\/timeline\.json:\d+: the camera at 0 s names the view 'lwo' of the set ring, which has none of that name \(did you mean 'low'\?\)/m.test(r.out), 'names: check.mjs without --load refuses a misspelt view', r.out);
    ok(/^FAIL \S*hello: src\/engine\/e3_story\.js:\d+: view\('path', 'defualt'\) names the view 'defualt' of the set path, which has none of that name \(did you mean 'default'\?\)/m.test(r.out), 'names: and one of the last set, whose text in main.js runs on into the engine\'s', r.out);
  }
  // (a film shows its sets by the way itself: only the running story can say which it never showed)
  const film = [...extra, [E3, 'function storyVals() {', 'const TRIP = { of: \'a film\' };\nfunction storyVals() {']];
  { const d = copy(film), t = build(d), r = check(d); ok(t.code === 0 && r.code === 0 && !/never shown/.test(r.out), 'names: of a film, no set is said to be never shown before it runs', t.out.slice(0, 300) + r.out.slice(0, 600)); }
  { const d = copy([...extra, ['src/engine/e1_head.js', null, '//#extend film\n']]), u = unshown(path.join(d, 'src'), fs.readFileSync(path.join(d, 'main.js'), 'utf8'), { ev: [] }); ok(u.length > 0 && u.every(x => x.run), 'names: nor of one that only says //#extend film', u.map(x => x.text).join('\n')); }
  for (const k of fs.readdirSync(path.join(ROOT, 'packages'))) {
    const src = path.join(ROOT, 'packages', k, 'src'), main = path.join(src, '..', 'main.js'), tf = path.join(src, 'timeline.json');
    if (!fs.existsSync(path.join(src, 'engine')) || !fs.existsSync(main)) continue;
    const text = fs.readFileSync(main, 'utf8'), tl = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf, 'utf8')) : null;
    const f = nameFaults(src, text, tl).filter(m => !(NAME_TODO[k] || []).some(t => m.includes(t))), u = unshown(src, text, tl).filter(x => !x.run);
    ok(!f.length && !u.length, `names: packages/${k} names only what it has, and shows every set`, [...f, ...u.map(x => x.text)].join('\n'));
  }

  // ------------------------------------------------------------------ in a browser: what only the running story shows
  const ringUpdate = '    const lv = clamp(S.ring_rw, 0, 1), p = H.pOf(lv), st = H.stats(p), show = clamp(S.ring_people, 0, 1);\n', E7 = 'src/engine/e7_app.js', E2 = 'src/engine/e2_scene.js';
  // (what a build asks for besides: the shell a story of its own frameDraw or frameView needs, and a state version for a new scene)
  const NEEDS = ['story.json', '"needs": 350', `"needs": ${shellStamp(ROOT).n}`], V2 = [E4, 'const COLLAB_V = 1;', 'const COLLAB_V = 2;'];
  const SCENE2 = [E4, "  ['ring', T('scene.ring'), T('scene.ring.about', num(HELLO_DATA.N), word(HELLO_DATA.K))],\n", "  ['ring', T('scene.ring'), T('scene.ring.about', num(HELLO_DATA.N), word(HELLO_DATA.K))],\n  ['path', 'The chain', 'The chain alone.'],\n"];
  const REFUSED = [
    ['a view misspelt where the set works its views out', [[RING, 'cam: { default: [0, 34, 5.2, 0, 0.12, 0], top:', 'cam: { ...{}, default: [0, 34, 5.2, 0, 0.12, 0], top:'], [TL, low, low.replace('"low"', '"lwo"')]], /^FAIL \S*hello\/src\/timeline\.json:\d+: the camera at 0 s names the view 'lwo' of the set ring, which has none of that name \(did you mean 'low'\?\)/m],
    ['a control whose param is misspelt', [[RING, 'ring_count: 1, ring_rw: H.levelOf', 'ring_count: 1, ring_rv: H.levelOf']], /^FAIL \S*hello \(loaded\) desktop: explore scene ring: the set ring's explore\(\) drives ring_rv, which no set has as a param \(did you mean ring_rw\?\)/m],
    ['a picture entirely black', [NEEDS, [E7, '//#extend -frameLife\n', "//#extend -frameLife\nfunction frameDraw(S, t) { if (APP.mode !== 'story' || t < 50 || t > 68) return false; GL.renderer.setRenderTarget(null); GL.renderer.clear(); return true; }\n"]], /^FAIL \S*hello \(loaded\) desktop: the picture is one colour from 0:5\d to 1:0\d, though the story shows 'ring'(?:, 'path')? then/m],
    ['a panel that throws in the second scene', [SCENE2, V2, [E4, "    { sub: { page: T('x.sub.page'), xr: T('x.sub.xr') } },\n", "    { sub: { page: T('x.sub.page'), get xr() { return X.scene === 'path' ? missing.words : T('x.sub.xr'); } } },\n"]], /^FAIL \S*hello \(loaded\) desktop: the headset's panel throws when painted \(explore scene path, tab network\): ReferenceError: missing is not defined \((?:\S+ \(the engine's part \w+\), called from )?\S*hello\/src\/engine\/e4_explore\.js:\d+\)/m],
    ['an explore scene that throws', [SCENE2, V2, [E4, 'function statRows() {\n', "function statRows() {\n  if (X.scene === 'path') chain.count();\n"]], /^FAIL \S*hello \(loaded\) desktop: explore scene path does not open: ReferenceError: chain is not defined \(\S*hello\/src\/engine\/e4_explore\.js:\d+\)/m],
  ];
  const WARNED = [
    ['a camera that looks at nothing', [[RING, 'low: [24, 9, 4.4, 0, 0.22, 0]', 'low: [24, 9, 4.4, 0, 0.22, 0], away: [24, 9, 4.4, 0, 40, 0]'], [TL, low, low.replace('"low"', '"away"')]], /^warn \S*hello \(loaded\) desktop: the view holds nothing from 0:0\d to 0:\d\d: 'ring' is on show, but no part of it is in the picture\./m],
    ['a view that leaps and comes back', [NEEDS, [E7, '//#extend -frameLife\n', "//#extend -frameLife\nfunction frameView(v) { return APP.mode === 'story' && APP.t > 41 && APP.t < 41.2 ? [v[0], v[1], v[2], v[3] + 0.7, v[4], v[5]] : v; }\n"]], /^warn \S*hello \(loaded\) desktop: the view leaps at 0:4[01] \(4\d\.\d s\): within 0\.\d s everything on show moves by \d+% of its distance/m],
    ['a set that remembers what it showed', [[RING, ringUpdate, ringUpdate + "    if (lv > 0.5) cur.tangled = true;\n    people.scale.setScalar(cur.tangled ? 1.4 : 1);\n"]], /^warn \S*hello \(loaded\) desktop: the set ring looks different at \d:\d\d \([\d.]+ s\) when the story is jumped there and when it is played up to there/m],
    // (its name put together, or the build would refuse it: names.mjs)
    ['a param an update reads and nothing gives', [[RING, 'cur.count = clamp(S.ring_count, 0, 1);', 'cur.count = clamp(S.ring_count, 0, 1); cur.glow = S["ring_" + "glwo"];']], /^warn \S*hello \(loaded\) desktop: explore scene ring: the update of the set ring reads ring_glwo, which no set has as a param/m],
    ['a set a film never shows', film, /^warn \S*hello: src\/sets\/extra\.js:2: the set extra is never shown: at no moment of the story, played through, and in no scene of explore mode was it on show\. Show it on the way \(TRIP\)/m],
    ['a card with another length than the story\'s', [['story.json', '"len": "Story 1:34"', '"len": "Story 2:34"']], /^warn \S*hello\/story\.json: "len": "Story 2:34", but the story runs 1:3\d: write "Story 1:3\d"/m],
    ['a sentence changed since the recording', 'words', /^warn \S*hello: the words changed since the recording was made \(audio\/narration\.mp3\): the voice does not say this line of the story: ring: "How a few shortcuts make a large world small[.,]"; and says 1 line the story no longer has\./m],
  ];
  if (V['no-browser']) console.log('(--no-browser: the faults only a running story shows left out)');
  else {
    // the good copy, with a recording (the tutorial's: any will do) and the record of the words it stands for
    const good = copy([]), num = path.join(good, '..', 'numbers.json');
    let r = build(good); ok(r.code === 0, 'browser: hello\'s copy builds', r.out);
    fs.mkdirSync(path.join(good, 'audio')); fs.copyFileSync(path.join(ROOT, 'packages', 'tutorial', 'audio', 'narration.mp3'), path.join(good, 'audio', 'narration.mp3'));
    r = run([path.join(here, 'check.mjs'), good, '--load'], { env: { ...process.env, CHECK_NUMBERS: num } });
    ok(r.code === 0 && !/^warn /m.test(r.out) && /^note \S*hello: it has a recording but no record of the words it was made from/m.test(r.out), 'browser: the good copy passes, and only its recording without a record is said', r.out);
    const N = fs.existsSync(num) ? JSON.parse(fs.readFileSync(num, 'utf8')) : {}, REC = N.words && N.words.en ? recordOf(['en'], N.words || {}, { files: { en: 'audio/narration.mp3' }, base: good, how: 'a test' }) : '';
    ok(!!REC, 'browser: the words read at the story\'s start', JSON.stringify(Object.keys(N)));
    const plant = (d, e) => (e === 'words' ? [['src/recording.json', null, REC], ['src/text.json', 'How a few shortcuts make a big world small', 'How a few shortcuts make a large world small']] : e);
    const trial = (list, code, what) => {
      // (two faults may edit one place: the first one's edit then stands for both)
      const d = copy([]), done = new Set();
      if (list.some(x => x[1] === 'words')) { fs.mkdirSync(path.join(d, 'audio')); fs.copyFileSync(path.join(good, 'audio', 'narration.mp3'), path.join(d, 'audio', 'narration.mp3')); }
      for (const x of list) change(d, plant(d, x[1]).filter(e => { const k = e[0] + e[1] + e[2]; if (done.has(k)) return false; done.add(k); return true; }).map(e => (e[0] === E7 && [...done].filter(k => k.startsWith(E7)).length > 1 ? [E7, e[1] + fs.readFileSync(path.join(d, E7), 'utf8').split('\n')[1] + '\n', e[1] + fs.readFileSync(path.join(d, E7), 'utf8').split('\n')[1] + '\n' + e[2].slice(e[1].length)] : e)));
      const b0 = build(d); ok(b0.code === 0, `browser: the copy with ${what} builds (the build cannot see it)`, b0.out.slice(0, 600));
      const t0 = Date.now(), c = check(d, '--load');
      ok(c.code === code, `browser: ${what}: ${code ? 'refused' : 'passed, with warnings'} (${Math.round((Date.now() - t0) / 1000)} s)`, c.out);
      for (const x of list) { ok(x[2].test(c.out), `browser: ${x[0]} is ${code ? 'refused' : 'warned of'}, by its message`, c.out); if (V.each) console.log(`-- ${x[0]}\n${c.out.split('\n').filter(l => /^(?:FAIL|warn) /.test(l)).map(l => '   ' + l).join('\n')}`); }
      return c;
    };
    if (V.each) { for (const x of REFUSED) trial([x], 1, x[0]); for (const x of WARNED) trial([x], 0, x[0]); } else {
      trial(REFUSED.filter(x => x[0] !== 'an explore scene that throws'), 1, 'four faults that are refused');
      const c = trial(WARNED, 0, 'eight faults that are warned of');
      ok((c.out.match(/^warn /gm) || []).length === WARNED.length, 'browser: each warned of once, and nothing else', c.out);
    }
    // the recording's own test (tools/voice/check.mjs), on the tutorial: its record as it is, then with one line's fingerprint another's
    const v = fs.mkdtempSync(path.join(os.tmpdir(), 'test-look-')), t = path.join(v, 'packages', 'tutorial'), RJ = path.join(t, 'src', 'recording.json'), from = path.join(ROOT, 'packages', 'tutorial'); TMPS.push(v);
    for (const d of ['tools/voice', 'tools/lib']) fs.cpSync(path.join(ROOT, d), path.join(v, d), { recursive: true, filter: f => !/__pycache__|\.py$/.test(f) });
    fs.copyFileSync(path.join(ROOT, 'whatsnew.json'), path.join(v, 'whatsnew.json'));
    fs.mkdirSync(path.join(t, 'src'), { recursive: true }); fs.cpSync(path.join(from, 'audio'), path.join(t, 'audio'), { recursive: true });
    for (const f of ['story.json', 'src/recording.json']) fs.copyFileSync(path.join(from, f), path.join(t, f));
    const srv = await serve(ROOT), voice = () => new Promise(res => { const p = spawn(process.execPath, [path.join(v, 'tools', 'voice', 'check.mjs'), 'tutorial', srv.url, '--words'], { cwd: ROOT, timeout: 280000 }); let out = ''; for (const s of [p.stdout, p.stderr]) s.on('data', x => { out += x; }); p.on('close', code => res({ code, out })); });
    r = await voice(); ok(r.code === 0 && /^ok   the recording was made from the words on the panel/m.test(r.out), 'voice: the tutorial\'s recording passes the check of its words', r.out);
    const was = JSON.parse(fs.readFileSync(RJ, 'utf8')); was.langs.en.lines.point[1] = '0000000000'; fs.writeFileSync(RJ, JSON.stringify(was));
    r = await voice(); ok(r.code === 1 && /^FAIL the words changed since the recording was made \(audio\/narration\.mp3\): the voice does not say this line of the story: point: "[^"]{8,}"; and says 1 line the story no longer has\. Make the recording again: node tools\/voice\/narrate\.mjs tutorial/m.test(r.out), 'voice: a changed sentence is refused, and named', r.out);
    if (V.each) console.log(`-- a changed sentence, by the voice check\n${r.out}`);
    await srv.close();
  }
} finally { for (const t of TMPS) fs.rmSync(t, { recursive: true, force: true }); }
console.log(bad ? `${bad} of ${checks} checks failed` : `ok: ${checks} checks`);
process.exit(bad ? 1 : 0);
