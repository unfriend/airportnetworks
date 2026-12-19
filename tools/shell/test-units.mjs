// The test of tools/shell/units.mjs (the units of shared.js; the modularity and code review, plan row MR, group C, row 11,
// steps 0 to 2): small closures pasted from made-up parts, one crossing of each kind, each red for its own reason, a clean
// one green, the lexer's traps, --fit after lines removed inside and before a unit, a take removed and a take added, and
// the unit wrapped in an inner closure (its table, its alias line, a let handed out, a hoisted function read too early),
// and wrapped in the middle of its part (step 2: code above it in the part, a take declared below it).
// usage: node tools/shell/test-units.mjs   (Node built-ins only, under a second; exit 1 on a failure)
import assert from 'assert';
import { measure, fit, lex } from './units.mjs';

let failed = 0, n = 0;
const test = (name, fn) => { n++; try { fn(); process.stdout.write(`ok   ${name}\n`); } catch (e) { failed++; process.stdout.write(`FAIL ${name}\n     ${String(e.message).split('\n').join('\n     ')}\n`); } };
const L = a => a.join('\n') + '\n';

// three parts: 01 the head (C, an outer helper), 02 the unit "talk" from talkA to talkZ with code after it, 03 the rest
const head = L([
  '\'use strict\';',
  '(function () {',
  '  const C = { code: \'\', id: 1, talk: null };',
  '  const helper = x => x + 1;',
  '  let LATER = 0;',
  '  function outerFn(v) { return v; }',
]);
const unit = L([
  '  // ---- talk --',
  '  // a comment that names outsideOnly and talkB, which count for nothing',
  '  const talkA = { on: false };',
  '  const RE = /[}\'"`]talkB\\//g, s = \'talkB }\', t = `a ${`b ${helper(1)} }`} talkB`;',
  '  function talkB(e) { return helper(e) + C.code.length + RE.source.length + s.length + t.length; }',
  '  let talkLet = 0;',
  '  function talkZ() { C.talk = 1; C.id++; talkLet++; return talkA.on; }',
  '  outerFn(2);',
]);
const rest = L([
  '  // ---- the rest --',
  '  function user() { return talkB(1) + talkZ(); }',
  '  function sibling1(talkA) { return talkA; }',               // a parameter named like the unit's name: hidden
  '  function sibling2() { { const talkA = 3; return talkA; } }',   // a block's own
  '  const obj = { talkA: 1, m() { return this.talkA; } };',       // keys and properties are no names
  '  HOST.collab = { user, obj, get id() { return C.id; } };',
  '})();',
]);
const parts = (h = head, u = unit, r = rest) => [{ name: '01-head.js', text: h }, { name: '02-talk.js', text: u }, { name: '03-rest.js', text: r }];
const spec = () => ({ talk: { parts: ['02-talk.js'], anchors: ['talkA', 'talkZ'], lines: '02:1-7', gives: ['talkB', 'talkZ'], takes: ['C', 'helper'], cReads: ['code', 'id'], cWrites: ['id', 'talk'] } });
const red = (m, re) => { const hit = m.errors.filter(e => re.test(e)); assert.ok(hit.length, `no red matching ${re}; got:\n${m.errors.join('\n') || '(none)'}`); return hit; };
const only = (m, re) => { red(m, re); const other = m.errors.filter(e => !re.test(e)); assert.deepStrictEqual(other, [], 'other reds too'); };

test('the clean closure is green', () => {
  const m = measure(parts(), spec());
  assert.deepStrictEqual(m.errors, []);
  assert.deepStrictEqual(m.notes, []);
  const u = m.units.talk;
  assert.strictEqual(u.lines, '02:1-7');
  assert.deepStrictEqual([...u.gives.keys()].sort(), ['talkB', 'talkZ']);
  assert.deepStrictEqual([...u.takes.keys()].sort(), ['C', 'helper']);   // (outerFn(2) at 02:8 comes after talkZ: outside)
  assert.deepStrictEqual([...u.cReads.keys()].sort(), ['code', 'id']);
  assert.deepStrictEqual([...u.cWrites.keys()].sort(), ['id', 'talk']);
});

test('the lexer: regex, strings and templates with nested ${} are no names', () => {
  const T = lex('a = /}`\'"/g; b = `x ${`y ${c}`} z`; d = e / f / g; if (h) {}\n/re/.test(i); j = {} / k;');
  const ids = T.filter(t => t.t === 'id').map(t => t.v);
  assert.deepStrictEqual(ids, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'if', 'h', 'test', 'i', 'j', 'k']);
  assert.strictEqual(T.filter(t => t.t === 're').length, 2);
});

test('(a) code outside names a name declared inside, not among the gives', () => {
  const s = spec(); s.talk.gives = ['talkZ'];
  only(measure(parts(), s), /^\(a\) 03:2 \(shared\.js:16\): names talkB, declared inside the unit talk/);
});

test('(a) a masked name in a sibling function is hidden there only', () => {
  // sibling1 and sibling2 hide talkA by a parameter and a block's const: green; sibling3 names the unit's own talkA: red
  const r = rest.replace('  const obj', '  function sibling3() { return talkA.on; }\n  const obj');
  const m = measure(parts(head, unit, r), spec());
  only(m, /^\(a\) 03:5 \(shared\.js:19\): names talkA, declared inside the unit talk/);
  assert.strictEqual(m.errors.length, 1);
});

test('(b) the unit names an outer name not among its takes', () => {
  const s = spec(); s.talk.takes = ['C'];
  only(measure(parts(), s), /^\(b\) 02:4 \(shared\.js:10\) and 1 more: the unit talk names helper, declared outside it and not among its takes/);
});

test('(b) a field of C read or written that the record does not name', () => {
  const s = spec(); s.talk.cReads = ['code']; s.talk.cWrites = ['id'];
  const m = measure(parts(), s);
  red(m, /^\(b\) 02:7 \(shared\.js:13\): the unit talk reads C\.id, not among its cReads/);
  red(m, /^\(b\) 02:7 \(shared\.js:13\): the unit talk writes C\.talk, not among its cWrites/);
  assert.strictEqual(m.errors.length, 2);
});

test('(c) the gives hold a let', () => {
  const r = rest.replace('function user() {', 'function user() { talkLet = 2;');
  const s = spec(); s.talk.gives.push('talkLet');
  only(measure(parts(head, unit, r), s), /^\(c\) 02:6 \(shared\.js:12\): the unit talk gives talkLet, a let/);
});

test('(d) a const read while the closure loads, before its declaration', () => {
  // read at once in the closure's own statement: red
  const h1 = head.replace('  let LATER = 0;', '  const early = helper(LATER2);\n  let LATER = 0;');
  const r1 = rest.replace('})();', '  const LATER2 = 1;\n})();');
  only(measure(parts(h1, unit, r1), spec()), /^\(d\) 01:5 \(shared\.js:5\): LATER2 is read while the closure loads, before its declaration at 03:7/);
  // read in a function the closure calls while it loads (outerFn at 02:8, transitively through a second function): red
  const h2 = head.replace('function outerFn(v) { return v; }', 'function outerFn(v) { return deeper(v); }\n  function deeper(v) { return v + LATER2; }');
  only(measure(parts(h2, unit, r1), spec()), /^\(d\) 01:7 \(shared\.js:7\): LATER2 is read while the closure loads \(in a function first called at 02:8 \(shared\.js:15\)\)/);
  // read in a function no one calls while it loads, or in an arrow kept for later: green
  const h3 = head.replace('  let LATER = 0;', '  const later = () => LATER2;\n  function notCalled() { return LATER2; }\n  let LATER = 0;');
  assert.deepStrictEqual(measure(parts(h3, unit, r1), spec()).errors, []);
  // a known one (units.json _knownD) is a note
  const m = measure(parts(h1, unit, r1), spec(), { knownD: { LATER2: 'left for a release' } });
  assert.deepStrictEqual(m.errors, []);
  assert.ok(m.notes.some(x => /^known \(d\)/.test(x)));
});

test('(e) the lines no longer where the anchors put them', () => {
  const u2 = unit.replace('  const talkA', '  // one more line of comment\n  const talkA');
  only(measure(parts(head, u2, rest), spec()), /^unit talk: its lines moved: tools\/shell\/units\.json says 02:1-7, its anchors \(talkA, talkZ\) give 02:1-8 \(run node tools\/shell\/units\.mjs --fit\)/);
  const s = spec(); s.talk.anchors = ['talkGone', 'talkZ'];
  red(measure(parts(), s), /its first anchor talkGone is no top-level name of the closure any more/);
});

test('--fit: lines removed before and inside the unit, a take removed', () => {
  // a line before the unit's first statement (the comment above talkA) goes, two inside go, and helper is no longer used:
  // the lines fit again, helper is dropped, the rest kept
  const u2 = L([
    '  // ---- talk --',
    '  const talkA = { on: false };',
    '  function talkB(e) { return e + C.code.length; }',
    '  let talkLet = 0;',
    '  function talkZ() { C.talk = 1; C.id++; talkLet++; return talkA.on; }',
    '  outerFn(2);',
  ]);
  const before = measure(parts(head, u2, rest), spec());
  red(before, /its lines moved: .* says 02:1-7, its anchors \(talkA, talkZ\) give 02:1-5/);
  assert.ok(before.notes.includes('unit talk: takes helper, which it no longer names (--fit drops it)'), before.notes.join('\n'));
  const f = fit(parts(head, u2, rest), spec(), false);
  assert.deepStrictEqual(f.errors, []);
  assert.strictEqual(f.spec.talk.lines, '02:1-5');
  assert.deepStrictEqual(f.spec.talk.takes, ['C']);
  assert.deepStrictEqual(f.spec.talk.gives, ['talkB', 'talkZ']);
  assert.deepStrictEqual(measure(parts(head, u2, rest), f.spec).errors, []);
  // a line removed in the part before: the unit's own part numbers its lines, nothing moves
  const h2 = head.replace('  let LATER = 0;\n', '');
  assert.deepStrictEqual(measure(parts(h2, unit, rest), spec()).errors, []);
});

test('--fit: a take added refuses, nothing fitted, and names its line', () => {
  const u2 = unit.replace('return talkA.on;', 'return talkA.on + LATER;');
  const f = fit(parts(head, u2, rest), spec(), false);
  assert.strictEqual(f.errors.length, 1, f.errors.join('\n'));
  assert.match(f.errors[0], /^unit talk: a new take LATER at 02:7 \(shared\.js:13\): the takes only shrink/);
  // with --allow-new (a unit's first record) it is taken
  const g = fit(parts(head, u2, rest), spec(), true);
  assert.deepStrictEqual(g.errors, []);
  assert.ok(g.spec.talk.takes.includes('LATER'));
  // a new give (code outside names another of the unit's names) refuses as well
  const r2 = rest.replace('function user() {', 'function user() { RE.lastIndex = 0;');
  const h = fit(parts(head, unit, r2), spec(), false);
  assert.match(h.errors.join('\n'), /a new give RE at 03:2/);
});

// the same unit wrapped in an inner closure (step 1): its names its own, a table and one alias line out
const wunit = (table = 'talkB, talkZ', alias = 'talkB, talkZ', inner = []) => L([
  '  // ---- talk, an inner closure --',
  '  const TALK = (() => {',
  ...inner,
  '    const talkA = { on: false };',
  '    function talkB(e) { return helper(e) + C.code.length; }',
  '    let talkLet = 0;',
  '    function talkZ() { C.talk = 1; C.id++; talkLet++; return talkA.on; }',
  `    return Object.freeze({ ${table} });`,
  '  })();',
  `  const { ${alias} } = TALK;`,
  '  outerFn(2);',
]);
const wspec = () => { const s = spec(); Object.assign(s.talk, { anchors: ['TALK', 'talkZ'], wrapped: 'TALK', lines: '02:1-9' }); return s; };

test('a wrapped unit: the clean one is green, with the same surface', () => {
  const m = measure(parts(head, wunit(), rest), wspec());
  assert.deepStrictEqual(m.errors, []);
  assert.deepStrictEqual(m.notes, []);
  const u = m.units.talk;
  assert.deepStrictEqual([...u.gives.keys()].sort(), ['talkB', 'talkZ']);
  assert.deepStrictEqual([...u.takes.keys()].sort(), ['C', 'helper']);
  assert.deepStrictEqual([...u.cWrites.keys()].sort(), ['id', 'talk']);
});

test('a wrapped unit: a name missing from the alias line, an extra key in the table, a let handed out', () => {
  only(measure(parts(head, wunit('talkB, talkZ', 'talkZ'), rest), wspec()), /^\(w\) the unit talk \(an inner closure, TALK\): (its table gives talkB, its alias line does not name it|talkB is among its gives)/);
  only(measure(parts(head, wunit('talkA, talkB, talkZ', 'talkB, talkZ'), rest), wspec()), /^\(w\) .*its table gives talkA, its alias line does not name it/);
  const s = wspec(); s.talk.gives.push('talkLet');
  only(measure(parts(head, wunit('talkB, talkLet, talkZ', 'talkB, talkLet, talkZ'), rest.replace('function user() {', 'function user() { void talkLet;')), s), /^\(c\) 02:5 \(shared\.js:11\): the unit talk gives talkLet, a let/);
  red(measure(parts(head, wunit('talkB, talkZ: talkB', 'talkB, talkZ'), rest), wspec()), /^\(w\) .*an entry of its table at 02:7 .* is not a bare name/);
});

test('a wrapped unit: a function once hoisted, now an alias const, read at load above it, is red (d)', () => {
  // before the wrap, talkB was a function declaration: hoisted, callable at load from part 01; after it, a const from the
  // alias line on
  const h = head.replace('  let LATER = 0;', '  const early = talkB(1);\n  let LATER = 0;');
  only(measure(parts(h, wunit(), rest), wspec()), /^\(d\) 01:5 \(shared\.js:5\): talkB is read while the closure loads, before its declaration at 02:9/);
  // (the same call before the wrap: the hoisted function itself is no fault; what it reads, declared below, still is)
  assert.ok(!measure(parts(h, unit, rest), spec()).errors.some(e => /talkB is read/.test(e)));
  // and inside the inner closure: a const of its own read before it is declared
  const s = wspec(); s.talk.lines = '02:1-10';
  only(measure(parts(head, wunit(undefined, undefined, ['    const first = talkA.on;']), rest), s), /^\(d\) 02:3 \(shared\.js:9\): talkA is read while the closure loads/);
});

test('a wrapped unit in the middle of its part: code above it in the part, a give reached at load through it, a take declared below', () => {
  // (step 2, the trackers: a unit that does not start its part) a statement and a function above the wrapper in the same
  // part are outside it; a call at load through that function reaches an alias const before its line: red (d)
  const pre = L(['  // ---- before the unit, the same part --', '  function prior() { return talkB(0); }', '  const fine = () => talkZ();']);
  const s = wspec(); s.talk.lines = '02:4-12';
  const m = measure(parts(head, pre + wunit(), rest), s);
  assert.deepStrictEqual(m.errors, []);
  assert.strictEqual(m.units.talk.lines, '02:4-12');
  assert.deepStrictEqual([...m.units.talk.gives.keys()].sort(), ['talkB', 'talkZ']);
  only(measure(parts(head, pre + '  const early = prior();\n' + wunit(), rest), Object.assign(wspec(), { talk: Object.assign(wspec().talk, { lines: '02:5-13' }) })), /^\(d\) 02:2 \(shared\.js:8\): talkB is read while the closure loads \(in a function first called at 02:4 .*before its declaration at 02:13/);
  // a take declared below the unit, read by the inner closure's body at load: red before the wrap and after it alike
  const r2 = rest.replace('  // ---- the rest --', '  // ---- the rest --\n  const BELOW = 1;');
  const s2 = wspec(); s2.talk.lines = '02:1-10'; s2.talk.takes.push('BELOW');
  only(measure(parts(head, wunit(undefined, undefined, ['    const b = BELOW;']), r2), s2), /^\(d\) 02:3 \(shared\.js:9\): BELOW is read while the closure loads/);
});

process.stdout.write(`${n - failed} of ${n} passed\n`);
process.exitCode = failed ? 1 : 0;
