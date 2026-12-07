// Every story's and tool's own tests in one run (7 December 2026): each cheap test of its own folder (Node, no relay of
// its own to keep running, no long browser run), each under its own timeout, a line each as it ends (pass or fail, its
// seconds, its last line), then one table. Exit 1 when any failed or timed out.
//   node tools/test-own.mjs [--no-browser] [--only a,b] [-j 2] [--timeout s] [--logs dir] [--app dir] [--list]
// What runs (found afresh each time, so a new test-*.mjs is in without a word here):
//   packages/<key>/src/test-*.mjs and packages/<key>/src/data/test-*.mjs   a story's maths, data and sets
//   tools/engine/test-*.mjs                                                 the shared engine's parts, groups, uses, timeline
//   tools/studio/test-*.mjs                                                 the studio's solver, pictures and textures
//   relay/test-r2.mjs, tools/nets/test.mjs, tools/nets/test-convert.mjs, tools/nets/memes/test.mjs,
//   packages/spatial/src/layout.mjs --check                                 cheap ones of other folders
// Those that need more than a plain run are known by name (KNOWN below): tools/engine/test-bake.mjs is given --app (this
// checkout, or --app <dir>: hello needs release 312) and a relay of its own for a minute or two; test-draw, nets' test and
// test-convert have a browser part (Playwright, headless Chromium in software), which --no-browser skips with their own
// switch; test-bake and spatial's layout.mjs --check are browser runs only, so --no-browser leaves them out (said in the
// table); pass's test-sets.mjs reads the cut-out originals a plain build of pass writes into its src/gen/ (not committed):
// built first when they are missing, only when the build's --check passes. The tests' own temporary folders go into the
// system's (TMPDIR), and each removes its own.
// Left out, and why (--list prints them): the suites that start relays or pages of their own and run for many minutes
// (relay/test.mjs, tools/collab.mjs, tools/smoke.mjs and smoke-all.mjs, tools/audio.mjs, tools/live.mjs, tools/update.mjs,
// tools/room-test.mjs, tools/output/test-page.mjs, tools/notes/test.mjs and the bench's tests: docs/agents/testing.md,
// "Which suite after which change"), the checks that need an argument this run cannot give (tools/voice/check.mjs <key>,
// tools/logbook/check.mjs <folder>, tools/packages/check.mjs <package> --load), and the builds' --check (node
// tools/engine/all.mjs --check: the cheap checks of a push to dev, run by themselves).
// --only: tests whose path holds one of these words (comma-separated). -j k: k at a time (default 1: the browser parts and
// the builds the engine tests run share the machine's cores). --timeout: seconds a test may take, in place of its own
// (300 by default, more for a few: KNOWN). --logs: each test's whole output written there (default: none; a failed test's
// first error lines are printed). --list: what would run and what is left out, nothing run. --help: this.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = process.argv.slice(2);
const val = (f, d) => { const i = A.indexOf(f); return i >= 0 && A[i + 1] !== undefined ? A[i + 1] : d; };
if (A.includes('--help') || A.includes('-h')) {
  const text = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.log(text.slice(0, text.findIndex(l => !l.startsWith('//'))).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(0);
}
const NOBROWSER = A.includes('--no-browser'), J = Math.max(1, +val('-j', 1) || 1), CAP = +val('--timeout', 0) || 0;
const ONLY = val('--only', '') ? val('--only', '').split(',').map(s => s.trim()).filter(Boolean) : null;
const LOGS = val('--logs', '') ? path.resolve(val('--logs', '')) : null;
const APP = path.resolve(val('--app', ROOT));

// the release of the app test-bake serves (sw.js VERSION): hello's timeline needs 312
const releaseOf = dir => { try { const m = /const VERSION = '[a-z-]*v(\d+)'/.exec(fs.readFileSync(path.join(dir, 'sw.js'), 'utf8')); return m ? +m[1] : 0; } catch (e) { return 0; } };
// the tests known by name: args, a longer timeout, a browser part (flag: the test's own switch that skips it; only: the
// whole test is a browser run), a note for the table
const KNOWN = {
  'tools/engine/test-bake.mjs': { args: ['--app', APP], timeout: 590, browser: 'only', need: () => (releaseOf(APP) >= 312 ? '' : `--app ${APP} is release ${releaseOf(APP)}; hello's timeline needs 312 (give --app <a copy with 312 or later>)`) },
  'tools/engine/test-draw.mjs': { timeout: 590, browser: '--no-browser' },
  'tools/nets/test.mjs': { timeout: 590, browser: '--no-browser' },
  'tools/nets/test-convert.mjs': { timeout: 590, browser: '--no-browser' },
  'packages/spatial/src/layout.mjs': { args: ['--check'], timeout: 300, browser: 'only' },
  'tools/engine/test-groups.mjs': { timeout: 590 },   // (every real story's build with its sets: a minute or two)
  'packages/dive/src/test-dive.mjs': { timeout: 590 },
  // (reads the cut-out originals in packages/pass/src/gen/, not committed, which a plain build of pass writes: built first
  // when they are missing, and only when the build's --check says main.js is current, so no committed file changes)
  'packages/pass/src/test-sets.mjs': { before: { missing: 'packages/pass/src/gen/airports.js', build: 'packages/pass/src/build.mjs' } },
  'packages/crowds/src/test-cull.mjs': { timeout: 590 },
};
const EXTRA = ['relay/test-r2.mjs', 'tools/nets/test.mjs', 'tools/nets/test-convert.mjs', 'tools/nets/memes/test.mjs', 'packages/spatial/src/layout.mjs'];
const LEFT = [
  ['relay/test.mjs', 'the relay\'s own suite: relays of its own, many minutes (before main moves, after a change to the relay or shared.js)'],
  ['tools/collab.mjs', 'shared rooms: about 50 minutes, relays and pages of its own'],
  ['tools/smoke.mjs, tools/smoke-all.mjs', 'the whole app in headless Chromium: about 1.5 h (block by block: smoke-all.mjs --blocks <id>)'],
  ['tools/audio.mjs, tools/live.mjs, tools/update.mjs', 'the app served and driven in a browser, minutes each'],
  ['tools/room-test.mjs', 'a relay and a page of its own (the room and depth page)'],
  ['tools/output/test-page.mjs', 'the output page in a browser'],
  ['tools/notes/test.mjs', 'two relays of its own and a page'],
  ['tools/bench/test.mjs, tools/bench/test-tool.mjs, tools/bench/adb/test.mjs', 'the bench\'s tools: relays (and a stand-in headset) of their own'],
  ['tools/voice/check.mjs', 'needs a story key and a browser (after a narration is rendered)'],
  ['tools/logbook/check.mjs', 'needs the logbook\'s folder, pulled from the relay'],
  ['tools/packages/check.mjs', 'needs a package and opens it in a browser (--load)'],
  ['tools/engine/all.mjs --check', 'the builds\' checks: the cheap checks of a push to dev, run by themselves'],
];

// ---- the tests, found afresh
const ls = (d, re) => { try { return fs.readdirSync(path.join(ROOT, d)).filter(f => re.test(f)).sort().map(f => d + '/' + f); } catch (e) { return []; } };
const found = [];
for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) found.push(...ls(`packages/${k}/src`, /^test-.*\.mjs$/), ...ls(`packages/${k}/src/data`, /^test-.*\.mjs$/));
found.push(...ls('tools/engine', /^test-.*\.mjs$/), ...ls('tools/studio', /^test-.*\.mjs$/));
for (const f of EXTRA) if (fs.existsSync(path.join(ROOT, f)) && !found.includes(f)) found.push(f);
const tests = found.filter(f => !ONLY || ONLY.some(w => f.includes(w))).map(f => {
  const k = KNOWN[f] || {}, t = { file: f, args: [...(k.args || [])], timeout: CAP || k.timeout || 300, skip: '', before: k.before || null };
  if (k.browser === 'only' && NOBROWSER) t.skip = 'a browser run (--no-browser)';
  else if (k.browser && k.browser !== 'only' && NOBROWSER) t.args.push(k.browser);
  if (!t.skip && k.need) t.skip = k.need();
  return t;
});
// (the browser runs last: the Node ones say most, soonest)
const heavy = f => !!(KNOWN[f] && KNOWN[f].browser);
tests.sort((a, b) => heavy(a.file) - heavy(b.file));

if (A.includes('--list')) {
  console.log(`runs (${tests.length}; ${NOBROWSER ? 'no browser' : 'with their browser parts'}):`);
  for (const t of tests) console.log(`  ${t.file}${t.args.length ? ' ' + t.args.join(' ') : ''}  (${t.skip ? 'left out: ' + t.skip : t.timeout + ' s at most'})`);
  console.log('left out:');
  for (const [f, why] of LEFT) console.log(`  ${f}: ${why}`);
  process.exit(0);
}
if (!tests.length) { console.log('no test matches --only ' + ONLY.join(',')); process.exit(1); }
if (LOGS) fs.mkdirSync(LOGS, { recursive: true });

// ---- one test: { file, status ok|FAIL|TIME|skip, s, last, first }
const firstErrors = out => {
  const L = out.split('\n').map(l => l.trimEnd()).filter(Boolean);
  const bad = L.filter(l => /^\s*(FAIL|not ok|✗)|\bFAIL\b|Error\b|failed\b/.test(l) && !/\b0 failed\b|no failure/i.test(l));
  return (bad.length ? bad : L.slice(-3)).slice(0, 3).map(l => l.slice(0, 220));
};
// (a build a test reads the output of: its --check first, then the build itself, which then writes only what is not
// committed; null when done, else why not)
function prepare(b) {
  if (!b || fs.existsSync(path.join(ROOT, b.missing))) return null;
  const go = a => spawnSync(process.execPath, [path.join(ROOT, b.build), ...a], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (go(['--check']).status !== 0) return `${b.missing} is missing and node ${b.build} --check fails: build it first`;
  const r = go([]);
  return r.status === 0 && fs.existsSync(path.join(ROOT, b.missing)) ? null : `node ${b.build} did not write ${b.missing}`;
}
function run(t) {
  if (t.skip) return Promise.resolve({ file: t.file, status: 'skip', s: 0, last: t.skip, first: [] });
  const no = prepare(t.before);
  if (no) return Promise.resolve({ file: t.file, status: 'FAIL', s: 0, last: no, first: [no] });
  return new Promise(res => {
    const t0 = Date.now();
    let out = '', timedOut = false;
    const p = spawn(process.execPath, [path.join(ROOT, t.file), ...t.args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    const timer = setTimeout(() => { timedOut = true; p.kill('SIGTERM'); setTimeout(() => p.kill('SIGKILL'), 5000).unref(); }, t.timeout * 1000);
    p.on('close', code => {
      clearTimeout(timer);
      const s = (Date.now() - t0) / 1000, L = out.split('\n').map(l => l.trim()).filter(Boolean);
      if (LOGS) fs.writeFileSync(path.join(LOGS, t.file.replace(/[\\/]/g, '_') + '.txt'), `$ node ${t.file} ${t.args.join(' ')}\n${out}\n(exit ${code}${timedOut ? ', timed out' : ''}, ${s.toFixed(1)} s)\n`);
      const status = timedOut ? 'TIME' : code === 0 ? 'ok' : 'FAIL';
      res({ file: t.file, status, s, last: timedOut ? `over ${t.timeout} s` : (L[L.length - 1] || `(no output, exit ${code})`).slice(0, 110), first: status === 'ok' ? [] : firstErrors(out) });
    });
  });
}

// ---- k at a time, a line each as it ends, then the table in the list's order
console.log(`${tests.length} tests${NOBROWSER ? ' (no browser)' : ''}, ${J} at a time${LOGS ? `, logs in ${LOGS}` : ''}:`);
const results = new Array(tests.length), w = Math.max(...tests.map(t => t.file.length));
let next = 0;
const line = r => `${r.status.padEnd(5)} ${r.s.toFixed(1).padStart(6)} s  ${r.file.padEnd(w)}  ${r.last}`;
await Promise.all(Array.from({ length: Math.min(J, tests.length) }, async () => {
  while (next < tests.length) {
    const i = next++, r = await run(tests[i]);
    results[i] = r;
    console.log(line(r));
    for (const l of r.first) console.log(`        ${l}`);
  }
}));
const bad = results.filter(r => r.status === 'FAIL' || r.status === 'TIME');
const n = st => results.filter(r => r.status === st).length;
console.log(`\n| Test | Result | Seconds | Last line |\n| --- | --- | --- | --- |`);
for (const r of results) console.log(`| ${r.file} | ${r.status} | ${r.s.toFixed(1)} | ${r.last.replace(/\|/g, '/')} |`);
console.log(`\n${n('ok')} passed, ${bad.length} failed or timed out${n('skip') ? `, ${n('skip')} left out` : ''}, ${results.reduce((a, r) => a + r.s, 0).toFixed(0)} s in all`);
if (bad.length) { console.log('failed:'); for (const r of bad) { console.log(`  ${r.file} (${r.status})`); for (const l of r.first) console.log(`    ${l}`); } }
process.exit(bad.length ? 1 : 0);
