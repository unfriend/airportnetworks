// tools/checks.mjs on made-up tables (plan row MR, row 3): green when every check is, red (exit 1) when one is, a warning
// that never fails, the rows another row's check runs said after it (and run alone, to name the fault, when it is red),
// the browser and slow rows left out without --all, a name that is no row (exit 2), and the "Built files" table printed
// from the rows: a row that writes files with no row of the table refused; the syntax check's parts parsed as what they go
// into (the modularity and code review's row 8). Nothing in the repository is changed: the
// made-up tables are written into the system's temporary folder and given with --table.
//   node tools/test-checks.mjs        (Node only, a few seconds; tools/test-own.mjs runs it)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { docTable, pick, runAll, syntaxTargets, storiesParse, engineParts } from './checks.mjs';
import { CHECKS, LEFT_OUT } from './lib/manifest.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), TOOL = path.join(HERE, 'checks.mjs');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'test-checks-'));
let bad = 0, n = 0;
const ok = (c, what, more = '') => { n++; if (c) console.log('ok   ' + what); else { bad++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).trim().split('\n').slice(0, 12).join('\n     ') : '')); } };
// a made-up table: rows that run `node -e <code>` (a check whose first word starts with '-' is given to node as it is)
const table = (name, rows) => { const f = path.join(T, name + '.mjs'); fs.writeFileSync(f, 'export const CHECKS = ' + JSON.stringify(rows, null, 1) + ';\n'); return f; };
const say = (line, code = 0) => ['-e', `console.log(${JSON.stringify(line)}); process.exitCode = ${code};`];
const run = (...a) => spawnSync(process.execPath, [TOOL, ...a], { encoding: 'utf8' });
const lines = out => out.split('\n').filter(Boolean);

// ---- green: every row ok, exit 0, a line each and the total
const green = table('green', [
  { name: 'one', what: 'a', check: say('one is current') },
  { name: 'two', what: 'b', check: say('first line\ntwo is current') },
  { name: 'old', what: 'c', check: say('a step is old', 1), warn: true },
  { name: 'page', what: 'd', check: say('never run', 1), browser: true },
  { name: 'long', what: 'e', check: say('never run', 1), slow: true },
  { name: 'none', what: 'f', check: null },
]);
let r = run('--table', green);
ok(r.status === 0, 'every check green (a warning aside): exit 0', r.stdout + r.stderr);
ok(/^ok   one +\d+\.\d s  one is current$/m.test(r.stdout) && /^ok   two +\d+\.\d s  two is current$/m.test(r.stdout), 'a line a check: ok, its name, its seconds, the tool\'s last line', r.stdout);
ok(/^warn old .* a step is old$/m.test(r.stdout), 'a red that only warns says warn', r.stdout);
ok(/3 checks: 2 ok, 0 failed, 1 warning; 2 left out \(a browser or over 20 s: --all, or by name: page, long\)/.test(r.stdout), 'the total: ok, failed, warnings, the rows left out named', r.stdout);
ok(!/never run/.test(r.stdout), 'the browser and slow rows not run without --all');
r = run('--table', green, '--all');
ok(r.status === 1 && /^FAIL page /m.test(r.stdout) && /^FAIL long /m.test(r.stdout), '--all runs them too (red here)', r.stdout);

// ---- red: one row fails -> exit 1, FAIL with its last line and its first error lines
const red = table('red', [
  { name: 'fine', what: 'a', check: say('fine') },
  { name: 'broken', what: 'b', check: say('reading the parts\nError: x.js is out of step\nbroken: run the build', 1) },
  { name: 'after', what: 'c', check: say('still run') },
]);
r = run('--table', red);
ok(r.status === 1, 'one red check: exit 1', r.stdout);
ok(/^FAIL broken .* broken: run the build$/m.test(r.stdout) && /^ {8}Error: x\.js is out of step$/m.test(r.stdout), 'FAIL with the tool\'s last line and its error lines under it', r.stdout);
ok(/^ok   after /m.test(r.stdout) && /3 checks: 2 ok, 1 failed/.test(r.stdout), 'the checks after a red one still run; the total counts it', r.stdout);
r = run('--table', red, 'fine', 'after');
ok(r.status === 0 && lines(r.stdout).length === 3, 'names: those checks alone (green here), exit 0', r.stdout);
r = run('--table', red, 'broken');
ok(r.status === 1 && /^FAIL broken/m.test(r.stdout), 'a red check by name: exit 1', r.stdout);
r = run('--table', red, 'nope');
ok(r.status === 2 && /no check named nope/.test(r.stdout), 'a name that is no row: exit 2', r.stdout);
r = run('--table', green, 'none');
ok(r.status === 2 && /^tools\/checks\.mjs: none has no check$/m.test(r.stdout) && !r.stderr, 'a row with no check, by name: one line, exit 2', r.stdout + r.stderr);
r = run('--table', red, '--bogus');
ok(r.status === 2 && /unknown flag --bogus/.test(r.stdout) && /usage: node tools\/checks\.mjs/.test(r.stdout), 'an unknown flag: exit 2 with the usage', r.stdout);
r = run('--table');
ok(r.status === 2 && /--table needs a value: --table <file>/.test(r.stdout), 'a flag without its value: exit 2', r.stdout);

// ---- a row another row's check runs: not run twice; run alone when that row is red, to name the fault
const cover = (bigCode) => table('cover' + bigCode, [
  { name: 'small', what: 'a', check: say('small: current'), by: 'big' },
  { name: 'big', what: 'b', check: say('big: 3 builds checked', bigCode) },
  { name: 'tiny', what: 'c', check: say('tiny: out of date', 1), by: 'big' },
]);
r = run('--table', cover(0));
const L = lines(r.stdout);
ok(/^ok   big /.test(L[0]) && /^ok   small .*in big \(node -e /.test(L[1]) && /^ok   tiny .*in big/.test(L[2]), 'rows the big check runs are said after it, not run again', r.stdout);
r = run('--table', cover(1));
ok(r.status === 1 && /^ok   small .*small: current \(run alone: big was red\)/m.test(r.stdout) && /^FAIL tiny .*tiny: out of date \(run alone: big was red\)/m.test(r.stdout), 'when the big check is red each is run alone, naming which', r.stdout);
r = run('--table', cover(0), 'tiny');
ok(r.status === 1 && /^FAIL tiny/m.test(r.stdout), 'by name a covered row runs its own check');

// ---- in-process: pick and runAll
const rows = JSON.parse(JSON.stringify([{ name: 'a', check: say('a') }, { name: 'b', check: say('b'), browser: true }]));
ok(pick(rows).run.length === 1 && pick(rows, { all: true }).run.length === 2 && pick(rows, { names: ['b'] }).run[0].name === 'b', 'pick: cheap rows, --all, by name');
const printed = [], res = runAll(rows, { root: HERE, print: l => printed.push(l) });
ok(res.failed === 0 && res.results.length === 1 && /1 checks: 1 ok, 0 failed; 1 left out/.test(printed.join('\n')), 'runAll returns the results and prints the total', printed.join('\n'));

// ---- the "Built files" table printed from the rows
const docRows = [
  { name: 'gen', writes: ['out.js'], check: say('x'), doc: ['`out.js`', '`src/`', '`node gen.mjs`'] },
  { name: 'gen-index', writes: ['index.json'], check: say('x'), part: 'gen' },
  { name: 'lint', check: say('x') },
  { name: 'print', writes: ['print.md'], check: null, doc: ['`print.md`', 'the page', 'by hand'] },
];
ok(docTable(docRows) === '| Built file | Source | Build | Check (`node tools/checks.mjs <name>`) |\n| --- | --- | --- | --- |\n| `out.js` | `src/` | `node gen.mjs` | `gen`, `gen-index` |\n| `print.md` | the page | by hand | none |\n',
  'the table: a row with doc, its parts\' names, none for a row without a check', docTable(docRows));
let threw = '';
try { docTable([...docRows, { name: 'stray', writes: ['stray.js'], check: say('x') }]); } catch (e) { threw = e.message; }
ok(/stray writes stray\.js but has no doc row/.test(threw), 'a generator missing from the table is refused', threw);
threw = '';
try { docTable([{ name: 'p', check: null, part: 'gone' }]); } catch (e) { threw = e.message; }
ok(/part of gone, which is no row/.test(threw), 'a part of a row that is not there is refused', threw);
// (the real table prints, and every row that runs a file names one that is there)
let real = '';
try { real = docTable(CHECKS); } catch (e) { real = 'threw: ' + e.message; }
ok(/^\| Built file/.test(real), 'the repository\'s table prints', real);
const missing = CHECKS.filter(c => Array.isArray(c.check) && !fs.existsSync(path.join(HERE, '..', c.check[0]))).map(c => c.name);
ok(!missing.length, 'every check\'s file is there', missing.join(', '));
const names = CHECKS.map(c => c.name);
ok(new Set(names).size === names.length && CHECKS.every(c => (c.after || []).every(a => names.indexOf(a) >= 0 && names.indexOf(a) < names.indexOf(c.name))), 'names are unique, and each row\'s after names an earlier row');
ok(CHECKS.every(c => !c.by || names.includes(c.by)), 'each by names a row');
const gone = LEFT_OUT.map(([f]) => f).filter(f => !f.includes('*') && !fs.existsSync(path.join(HERE, '..', f)));
ok(LEFT_OUT.length && !gone.length, 'the generators left out of the table (LEFT_OUT) are there', gone.join(', '));

// ---- the syntax check (the modularity and code review, plan row MR, row 8): a part that never parses alone is parsed as
// what it goes into; the engine's parts as every story put together with them, a story's own engine file as its story
const tg = syntaxTargets(['tools/shell/shared/04-x.js', 'tools/studio/engine/e10_app.js', 'tools/studio/engine/convert.js', 'tools/shell/index/03-host-and-renderer.js', 'packages/hello/src/engine/e7_app.js', 'packages/hello/src/sets/a.js', 'tools/checks.mjs']);
ok(JSON.stringify(tg) === JSON.stringify({ files: ['shared.js', 'stories/studio.js', 'tools/studio/engine/convert.js', 'tools/shell/index/03-host-and-renderer.js', 'packages/hello/src/sets/a.js', 'tools/checks.mjs'], stories: ['hello'] }),
  'syntax: a part of shared.js or the studio as the built file, a story\'s engine file as its story, the rest (an index.html part too) as they are', JSON.stringify(tg));
ok(syntaxTargets(['tools/engine/e7_app.js', 'packages/hello/src/engine/e7_app.js']).stories === '*' && syntaxTargets(['tools/engine/defaults/e1_head.js']).stories === '*' && syntaxTargets(['tools/engine/pack.mjs']).stories.length === 0,
  'syntax: an engine part or default (not a tool of tools/engine) means every story put together');
const ROOT = path.join(HERE, '..'), sp = storiesParse(ROOT, ['hello', 'airports']);
ok(!sp.bad.length && sp.n === 2, 'syntax: hello and airports put together with the engine\'s parts as they are: each parses', sp.bad.join(' | '));
const P = engineParts(ROOT), first = Object.keys(P.parts.e7_app)[0];
P.parts.e7_app[first] += '\n}}';
const sb = storiesParse(ROOT, ['hello'], P);
ok(sb.bad.length === 1 && /^packages\/hello\/main\.js put together with the engine's parts: .+ \(line \d+\)$/.test(sb.bad[0]), 'syntax: an engine part that breaks the story it goes into is named', sb.bad.join(' | '));

// ---- --list: every row, whole into a pipe
r = run('--list');
ok(r.status === 0 && lines(r.stdout).length === 1 + 2 * CHECKS.length, '--list prints a header and two lines a row', lines(r.stdout).length);

console.log(`\n${n - bad} of ${n} passed`);
fs.rmSync(T, { recursive: true, force: true });
process.exitCode = bad ? 1 : 0;
