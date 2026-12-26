// Every story's and tool's own tests in one run (7 December 2026): each cheap test of its own folder (Node, no relay of
// its own to keep running, no long browser run), each under its own timeout, a line each as it ends (pass or fail, its
// seconds, its last line), then one table. Exit 1 when any failed or timed out.
//   node tools/test-own.mjs [--no-browser] [--opening a,b|all|-] [--shard i/n] [--only a,b] [-j 2] [--timeout s]
//                           [--logs dir] [--app dir] [--list]
// What runs (found afresh each time, so a new test-*.mjs is in without a word here):
//   packages/<key>/src/test-*.mjs and packages/<key>/src/data/test-*.mjs   a story's maths, data and sets
//   tools/engine/test-*.mjs                                                 the shared engine's parts, groups, uses, timeline
//   tools/studio/test-*.mjs                                                 the studio's solver, pictures and textures
//   tools/packages/test-*.mjs                                               check.mjs's story rules' warnings (lint.mjs), the
//                                                                           build's row parts and needs, new.mjs's scaffold
//   tools/spec/test-*.mjs                                                   the contract test's parsing (contract.mjs itself is
//                                                                           a page run: node tools/spec/contract.mjs)
//   relay/test-r2.mjs, tools/nets/test.mjs, tools/nets/test-convert.mjs, tools/nets/memes/test.mjs,
//   packages/spatial/src/layout.mjs --check                                 cheap ones of other folders
//   tools/forms/test-forms.mjs, tools/forms/test-models.mjs                 the model kit (tools/forms/): its shapes; one kit,
//                                                                           its setup and its files, the stories' ties
//   tools/logbook/test-chart.mjs, tools/docs/test-now.mjs                    the logbook's charts, the running record's steps
//   tools/docs/test-rules.mjs                                                the docs' rules a script can check
//   tools/three/test-compat.mjs                                              three-compat.js on both three.js copies (stage 1)
//   tools/vendor/vendor.mjs --check                                          every vendored file against its record (plan row VL)
//   tools/test-paste.mjs, tools/test-checks.mjs, tools/test-args.mjs         paste.mjs's rules, the one check command, the
//                                                                           tools' declared flags (plan row MR)
//   tools/story/test-story-tools.mjs                                         the story tools: what a story declares, no story's name
//                                                                           in what they share
//   tools/test-touched.mjs                                                   which stories a change opens (tools/lib/touched.mjs)
//   tools/test-prepush.mjs                                                   the push tier and its pre-push hook, in a clone
//                                                                           of their own (the second modularity review, row 3)
// These and the lists below are in tools/lib/manifest.mjs, with the generators' checks (one table, plan row MR): the
// extra tests (EXTRA_TESTS), those left out (LEFT_TESTS) and those known by name (knownTests): tools/engine/test-bake.mjs is given --app (this
// checkout, or --app <dir>: hello needs release 312) and a relay of its own for a minute or two; test-draw, nets' test and
// test-convert have a browser part (Playwright, headless Chromium in software), which --no-browser skips with their own
// switch; test-bake, spatial's layout.mjs --check and dive3's test-look and test-lens are browser runs only, so --no-browser leaves them out (said in the
// table), and so are the stories' opening tests, tools/story/opening.mjs <key> for each story that asks for it (OPENING in
// the manifest: opening.push in packages/<key>/src/tools.json; --opening below); pass's test-sets.mjs reads the cut-out originals a plain build of pass writes into its src/gen/ (git-ignored):
// built first when they are missing, only when the build's --check passes (main.js then comes out byte for byte the
// same), the two within the test's own timeout (a build past it is stopped and the test reads TIME), and said in a line;
// so a run may leave packages/pass/src/gen/ behind, and nothing else in the checkout.
// Temporary files: not every test removes its own (tools/nets/test-convert.mjs keeps its dataset and sets; a test cut off
// leaves its folder), so each test runs with a temporary folder of its own (TMPDIR, TMP and TEMP set to it): under
// <logs>/tmp/<test> with --logs, all kept; else in one folder the system's (os.tmpdir()) gets for the run, where a passed
// test's folder is removed and a failed one's kept and named in its line (the run's folder goes when nothing is left).
// Processes: each test runs in a process group of its own (not on Windows), so a timeout stops the test and whatever it
// started (test-bake's relay) together, as does Ctrl-C of the run; one a test leaves running after it ends is stopped and
// named in its line. A process that puts itself in a group of its own (a detached spawn) is out of reach: Playwright's
// browser is one, and Playwright closes it when its test is stopped.
// Left out, and why (--list prints them): the suites that start relays or pages of their own and run for many minutes
// (relay/test.mjs, tools/collab.mjs, tools/smoke.mjs and smoke-all.mjs, tools/audio.mjs, tools/live.mjs, tools/update.mjs,
// tools/room-test.mjs, tools/output/test-page.mjs, tools/notes/test.mjs and the bench's tests: docs/agents/testing.md,
// "Which suite after which change"), the checks that need an argument this run cannot give (tools/voice/check.mjs <key>,
// tools/logbook/check.mjs <folder>, tools/packages/check.mjs <package> --load), the builds' and docs' checks (node
// tools/checks.mjs, run by themselves and as the push tier's first part) and the push tier itself (node tools/prepush.mjs,
// which runs this run).
// --opening: the opening tests alone, of these stories (all: every one; -: none), the others named as left out: the push
// tier's part opening gives it the stories a push reaches (tools/lib/touched.mjs). They are timings: run one at a time
// whatever -j says, and one that failed runs a second time, said in the output; failed twice is failed. --shard i/n: that share of the tests, by
// their place in the list, for a tier split over machines; the shards together run each test once.
// --only: tests whose path holds one of these words (comma-separated). -j k: k at a time (default 1: the browser parts and
// the builds the engine tests run share the machine's cores). --timeout: seconds a test may take, in place of its own
// (300 by default, more for a few: KNOWN). --logs: each test's whole output written there (default: none; a failed test's
// first error lines are printed). --list: what would run and what is left out, nothing run. --help: the flags (declared
// with tools/lib/args.mjs: an unknown flag or one without its value exits 2 with them).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { args as parseFlags } from './lib/args.mjs';
import { knownTests, EXTRA_TESTS, LEFT_TESTS, OPENING } from './lib/manifest.mjs';
import { shardOf, inShard } from './lib/touched.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// (the flags declared once, tools/lib/args.mjs, plan row MR: an unknown flag or one without its value exits 2 with the usage)
const { values: OPT } = parseFlags({
  tool: 'tools/test-own.mjs',
  usage: 'node tools/test-own.mjs [--no-browser] [--opening a,b|all|-] [--shard i/n] [--only a,b] [-j 2] [--timeout s] [--logs dir] [--app dir] [--list]',
  about: ['Every story\'s and tool\'s own cheap tests, each under its own timeout, a line each, then one table; exit 1 when one',
    'failed or timed out. What runs and why some are left out: the comment at the top of tools/test-own.mjs, and --list.'],
  flags: {
    'no-browser': { type: 'boolean', help: 'skip the browser parts (the tests\' own switch) and the browser runs' },
    opening: { type: 'string', value: '<a,b>', help: 'the opening tests alone (tools/story/opening.mjs <key>, in a browser, one at a time, a failed one tried once more), of these stories (all: every one; -: none)' },
    shard: { type: 'string', value: '<i/n>', help: 'that share of the tests (2/3)' },
    only: { type: 'string', value: '<a,b>', help: 'tests whose path holds one of these words' },
    j: { type: 'number', short: 'j', value: '<k>', help: 'k at a time (default 1)' },
    timeout: { type: 'number', value: '<s>', help: 'seconds a test may take, in place of its own' },
    logs: { type: 'string', value: '<dir>', help: 'each test\'s whole output written there' },
    app: { type: 'string', value: '<dir>', help: 'the copy test-bake serves (default: this checkout)' },
    list: { type: 'boolean', help: 'what would run and what is left out; nothing run' },
  },
});
// (the opening tests time every turn of a load: always one at a time, since two beside each other slow each other down)
const NOBROWSER = OPT['no-browser'], J = OPT.opening ? 1 : Math.max(1, OPT.j || 1), CAP = OPT.timeout || 0;
const ONLY = OPT.only ? OPT.only.split(',').map(s => s.trim()).filter(Boolean) : null;
const SHARD = OPT.shard === undefined ? null : shardOf(OPT.shard);
if (OPT.shard !== undefined && !SHARD) { console.log(`tools/test-own.mjs: --shard ${OPT.shard}: give it as i/n, 2/3`); process.exit(2); }
if (OPT.opening && NOBROWSER) { console.log('tools/test-own.mjs: --opening runs in a browser: not with --no-browser'); process.exit(2); }
const LOGS = OPT.logs ? path.resolve(OPT.logs) : null;
const APP = path.resolve(OPT.app || ROOT);
const GROUP = process.platform !== 'win32';   // (a process group a test: not on Windows, where p.kill stops the test alone)

// the tests known by name (tools/lib/manifest.mjs, with the generators' checks: one table, plan row MR): args, a longer
// timeout, a browser part (flag: the test's own switch that skips it; only: the whole test is a browser run), a need()
// guard (test-bake's: hello's timeline needs shell 312, read from the copy's stamp, tools/lib/shell.mjs), a build first
const KNOWN = knownTests(APP);
const EXTRA = EXTRA_TESTS;
const LEFT = LEFT_TESTS;

// ---- the tests, found afresh
const ls = (d, re) => { try { return fs.readdirSync(path.join(ROOT, d)).filter(f => re.test(f)).sort().map(f => d + '/' + f); } catch (e) { return []; } };
const found = OPENING.list(ROOT);   // (a test named with its argument: 'tools/story/opening.mjs <key>')
for (const k of fs.readdirSync(path.join(ROOT, 'packages')).sort()) found.push(...ls(`packages/${k}/src`, /^test-.*\.mjs$/), ...ls(`packages/${k}/src/data`, /^test-.*\.mjs$/));
found.push(...ls('tools/engine', /^test-.*\.mjs$/), ...ls('tools/studio', /^test-.*\.mjs$/), ...ls('tools/packages', /^test-.*\.mjs$/), ...ls('tools/spec', /^test-.*\.mjs$/));
for (const f of EXTRA) if (fs.existsSync(path.join(ROOT, f)) && !found.includes(f)) found.push(f);
// (--opening: every opening test in the list, those of the stories not named left out with a word, so none goes unsaid)
const OPENS = !OPT.opening ? null : OPT.opening === 'all' ? () => true : (L => f => L.includes(OPENING.story(f)))(OPT.opening.split(',').map(s => s.trim()).filter(s => s && s !== '-'));
const tests = inShard(found.filter(f => OPENS ? OPENING.is(f) : true), SHARD).filter(f => !ONLY || ONLY.some(w => f.includes(w))).map(f => {
  const k = KNOWN[f] || (OPENING.is(f) ? OPENING.known : {}), t = { file: f, args: [...(k.args || [])], timeout: CAP || k.timeout || 300, skip: '', before: k.before || null };
  if (OPENS && !OPENS(f)) t.skip = 'its story is not one of those asked for (--opening)';
  else if (k.browser === 'only' && NOBROWSER) t.skip = 'a browser run (--no-browser)';
  else if (k.browser && k.browser !== 'only' && NOBROWSER) t.args.push(k.browser);
  if (!t.skip && k.need) t.skip = k.need();
  return t;
});
// (the browser runs last: the Node ones say most, soonest)
const heavy = f => !!(KNOWN[f] && KNOWN[f].browser) || OPENING.is(f);
tests.sort((a, b) => heavy(a.file) - heavy(b.file));

if (OPT.list) {
  console.log(`runs (${tests.length}; ${NOBROWSER ? 'no browser' : 'with their browser parts'}):`);
  for (const t of tests) console.log(`  ${t.file}${t.args.length ? ' ' + t.args.join(' ') : ''}  (${t.skip ? 'left out: ' + t.skip : t.timeout + ' s at most'})`);
  console.log('left out:');
  for (const [f, why] of LEFT) console.log(`  ${f}: ${why}`);
  process.exit(0);
}
if (!tests.length && OPENS && !ONLY) { console.log('0 passed: no story here has an opening test'); process.exit(0); }
if (!tests.length) { console.log('no test matches ' + (ONLY ? '--only ' + ONLY.join(',') : `--shard ${OPT.shard}`)); process.exit(1); }
if (LOGS) fs.mkdirSync(LOGS, { recursive: true });

// ---- one test: { file, status ok|FAIL|TIME|skip, s, last, first }
const firstErrors = out => {
  const L = out.split('\n').map(l => l.trimEnd()).filter(Boolean);
  const bad = L.filter(l => /^\s*(FAIL|not ok|✗)|\bFAIL\b|Error\b|failed\b/.test(l) && !/\b0 failed\b|no failure/i.test(l));
  return (bad.length ? bad : L.slice(-3)).slice(0, 3).map(l => l.slice(0, 220));
};
// (a build a test reads the output of: its --check first, then the build itself, which then writes only what is not
// committed; both together within the test's own timeout of s seconds, the build stopped past it (spawnSync's timeout: a
// stuck build would hold the whole run, before the test's own timer exists); null when done, else [status, why])
function prepare(b, s) {
  if (!b || fs.existsSync(path.join(ROOT, b.missing))) return null;
  const by = Date.now() + s * 1000;
  const go = a => spawnSync(process.execPath, [path.join(ROOT, b.build), ...a], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, timeout: Math.max(1000, by - Date.now()) });
  const over = (r, how) => (r.error && r.error.code === 'ETIMEDOUT' ? ['TIME', `node ${b.build}${how} (building what the test reads) took over ${s} s: stopped`] : null);
  const c = go(['--check']);
  if (over(c, ' --check')) return over(c, ' --check');
  if (c.status !== 0) return ['FAIL', `${b.missing} is missing and node ${b.build} --check fails: build it first`];
  const r = go([]);
  if (over(r, '')) return over(r, '');
  if (r.status === 0 && fs.existsSync(path.join(ROOT, b.missing))) { console.log(`        (built ${path.dirname(b.missing)}/, git-ignored, with node ${b.build}: its --check passed, so no committed file changed)`); return null; }
  return ['FAIL', `node ${b.build} did not write ${b.missing}`];
}
// ---- each test's own temporary folder, and the process groups running
const TMPBASE = LOGS ? path.join(LOGS, 'tmp') : null;
let runTmp = null;
const tmpFor = t => {
  if (!TMPBASE && !runTmp) runTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'test-own-'));
  const d = path.join(TMPBASE || runTmp, t.file.replace(/[\\/ ]/g, '_').replace(/\.mjs(?=$|_)/, ''));
  fs.mkdirSync(d, { recursive: true });
  return d;
};
// (after a test: an empty folder goes; without --logs a passed test's leftovers go too; else kept and named)
const tidy = (d, passed) => {
  let left = [];
  try { left = fs.readdirSync(d); } catch (e) { return ''; }
  if (!left.length) { try { fs.rmdirSync(d); } catch (e) { /* kept */ } return ''; }
  if (!TMPBASE && passed) { try { fs.rmSync(d, { recursive: true, force: true }); return ''; } catch (e) { /* kept */ } }
  return `left ${left.length} temporary file${left.length > 1 ? 's' : ''} in ${d}`;
};
const running = new Set();
const stop = (p, sig) => { try { if (GROUP) process.kill(-p.pid, sig); else p.kill(sig); } catch (e) { /* gone already */ } };
const alive = p => { if (!GROUP) return false; try { process.kill(-p.pid, 0); return true; } catch (e) { return false; } };
// (what is left in a test's group, named where /proc says: its first two words, e.g. "node relay/server.mjs")
const leftIn = p => { const names = []; try { for (const d of fs.readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; try { const st = fs.readFileSync(`/proc/${d}/stat`, 'utf8'), f = st.slice(st.lastIndexOf(')') + 2).split(' '); if (+f[2] === p.pid) names.push(fs.readFileSync(`/proc/${d}/cmdline`, 'utf8').split('\0').slice(0, 2).map(w => path.basename(w)).join(' ')); } catch (e) { /* gone */ } } } catch (e) { /* no /proc */ } return names; };
const wait = ms => new Promise(r => setTimeout(r, ms));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { for (const p of running) stop(p, 'SIGTERM'); console.log(`\n(${sig}: ${running.size} running test${running.size === 1 ? '' : 's'} stopped)`); process.exit(130); });
function run(t) {
  if (t.skip) return Promise.resolve({ file: t.file, status: 'skip', s: 0, last: t.skip, first: [] });
  const p0 = Date.now(), no = prepare(t.before, t.timeout);
  if (no) return Promise.resolve({ file: t.file, status: no[0], s: (Date.now() - p0) / 1000, last: no[1], first: [no[1]] });
  return new Promise(res => {
    const t0 = Date.now(), tmp = tmpFor(t);
    let out = '', timedOut = false, outlived = false, done = false;
    const p = spawn(process.execPath, [path.join(ROOT, t.file.split(' ')[0]), ...t.file.split(' ').slice(1), ...t.args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], detached: GROUP, env: { ...process.env, TMPDIR: tmp, TMP: tmp, TEMP: tmp } });
    running.add(p);
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    const end = sig => { stop(p, sig); setTimeout(() => stop(p, 'SIGKILL'), 5000).unref(); };
    const timer = setTimeout(() => { timedOut = true; end('SIGTERM'); }, t.timeout * 1000);
    // (the test itself ended but a process it started still holds its output open: give it 10 s, then stop the group)
    p.on('exit', () => { setTimeout(() => { if (!done) { outlived = leftIn(p).join(', ') || true; end('SIGTERM'); } }, 10000).unref(); });
    p.on('close', async code => {
      done = true; clearTimeout(timer);
      // (a process it started and left running without its output, 3 s on (a relay told to stop as the test exits takes a
      // moment): named and stopped)
      for (let i = 0; i < 30 && alive(p); i++) await wait(100);
      if (alive(p)) { const who = leftIn(p); outlived = who.length ? who.join(', ') : true; end('SIGTERM'); }
      running.delete(p);
      const s = (Date.now() - t0) / 1000, L = out.split('\n').map(l => l.trim()).filter(Boolean);
      const status = timedOut ? 'TIME' : code === 0 ? 'ok' : 'FAIL';
      const notes = [outlived ? `it left a process of its own running${typeof outlived === 'string' ? ` (${outlived})` : ''}: stopped` : '', tidy(tmp, status === 'ok')].filter(Boolean);
      if (LOGS) fs.writeFileSync(path.join(LOGS, t.file.replace(/[\\/ ]/g, '_') + '.txt'), `$ node ${t.file} ${t.args.join(' ')}\n${out}\n(exit ${code}${timedOut ? ', timed out' : ''}, ${s.toFixed(1)} s${notes.length ? '; ' + notes.join('; ') : ''})\n`);
      res({ file: t.file, status, s, last: timedOut ? `over ${t.timeout} s` : (L[L.length - 1] || `(no output, exit ${code})`).slice(0, 110), first: status === 'ok' ? [] : firstErrors(out), notes });
    });
  });
}

// ---- k at a time, a line each as it ends, then the table in the list's order
console.log(`${tests.length} ${OPENS ? 'opening ' : ''}tests${NOBROWSER ? ' (no browser)' : ''}${SHARD ? ` (shard ${SHARD.i} of ${SHARD.n}, of ${found.length})` : ''}, ${J} at a time${LOGS ? `, logs in ${LOGS}` : ''}:`);
const results = new Array(tests.length), w = Math.max(...tests.map(t => t.file.length));
let next = 0;
const line = r => `${r.status.padEnd(5)} ${r.s.toFixed(1).padStart(6)} s  ${r.file.padEnd(w)}  ${r.last}`;
await Promise.all(Array.from({ length: Math.min(J, tests.length) }, async () => {
  while (next < tests.length) {
    const i = next++;
    let r = await run(tests[i]);
    // (an opening test that failed, once more: its limits are milliseconds, and a machine with other work on it misses them
    // now and then, muscle's by a few per cent on 25 December 2026. A load that has grown long fails twice. Said either way)
    if (OPENS && r.status === 'FAIL') { const a = r; r = await run(tests[i]); r.s += a.s; r.notes = [`the second try: the first ${r.status === 'ok' ? 'failed' : 'failed too'} (${a.first.map(l => l.trim()).join('; ')})`, ...(r.notes || [])]; }
    results[i] = r;
    console.log(line(r));
    for (const l of [...r.first, ...(r.notes || [])]) console.log(`        ${l}`);
  }
}));
const bad = results.filter(r => r.status === 'FAIL' || r.status === 'TIME');
const n = st => results.filter(r => r.status === st).length;
console.log(`\n| Test | Result | Seconds | Last line |\n| --- | --- | --- | --- |`);
for (const r of results) console.log(`| ${r.file} | ${r.status} | ${r.s.toFixed(1)} | ${r.last.replace(/\|/g, '/')} |`);
if (runTmp) { try { fs.rmdirSync(runTmp); } catch (e) { console.log(`\n(temporary files kept in ${runTmp})`); } }
console.log(`\n${n('ok')} passed, ${bad.length} failed or timed out${n('skip') ? `, ${n('skip')} left out` : ''}, ${results.reduce((a, r) => a + r.s, 0).toFixed(0)} s in all`);
if (bad.length) { console.log('failed:'); for (const r of bad) { console.log(`  ${r.file} (${r.status})`); for (const l of r.first) console.log(`    ${l}`); } }
process.exit(bad.length ? 1 : 0);
