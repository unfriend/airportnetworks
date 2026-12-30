// The test of the push tier and its pre-push hook (tools/prepush.mjs, tools/githooks/pre-push; the second modularity
// review, row 3). It works in a clone of this checkout in the system's temporary folder (git clone --shared: the objects
// read from this repository's, nothing copied; a sparse checkout of what the cases touch, SPARSE, about 20 MB of the
// tree's 200; this checkout's uncommitted changes and new files copied in and committed there, so the code as it stands is
// tried), with a bare remote of its own (reading the same objects, dev at this HEAD, so a push sends only the new commits)
// and the hook enabled in the clone alone (core.hooksPath tools/githooks):
//   a. a story broken on purpose (an unknown field in packages/hello/story.json): the tier is red at the story rules, stops
//      there and stamps nothing, and the push is refused; --all runs the parts after the red one
//   b. the break mended (and a line of the package's README): the tier passes and stamps the tree; the push is refused
//      without PREPUSH_TABLE (a stamp of the test's table never counts for a real push) and goes through with it
//   c. a docs-only change goes through on the docs checks alone; a docs change that breaks one (a heading without its
//      table of contents) is refused, and goes through once mended
//   d. a change after the stamp is refused again, and --status says so
//   e. the tree as it stands (a change not committed, a new file) stamped, then committed: the push goes through
//   f. a pass, then a docs change on top: the push goes through on the docs checks, counted from the commit that passed
//   g. files changed while the tier ran: not stamped
//   h. the docs-only rule (DOCS) on paths: a file the app serves (NOTICE.md) is never docs
//   i. a commit only on a fetched branch of the remote other than dev and main (a wip/ backup) is refused, and docs on top
//      of it too; once on the remote's main it goes through
//      a branch that is neither dev nor main takes it unchecked, with a line that says so; dev, main, a tag never do
//   j. a part that leaves a process holding its output: one that hangs (and ignores SIGTERM) is stopped at its timeout,
//      one that exits is not waited for; the tier ends, the processes gone
//   k. the tier's deadline: the part running stopped, the rest not run, nothing stamped
//   l. the stamps' lock: six runs stamping at once lose none; a stale lock is taken over
//   m. the story rules over packages/ leave out a git-ignored folder with a line, not a FAIL
//   n. the stories the change reaches go to the parts that open them, and the tier says which, which not and why; a share
//      of the tier (--parts, --shard) and a base given by hand stamp nothing (the rule itself: tools/test-touched.mjs)
// What is real: the story rules are the tier's own part (check.mjs, on packages/hello alone: the part's keys); the cheap
// checks, the contract test and the own tests are stubs (node -e), since they take minutes; the hook is the real script,
// and the docs checks it runs are real (node tools/checks.mjs --docs, in a copy of the pushed commit).
//   node tools/test-prepush.mjs        (Node and git, about a minute; tools/test-own.mjs runs it)
// The clone is removed after a pass and after a failure too, unless PREPUSH_TEST_KEEP=1 asks to keep a failing run's
// (its path printed).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DOCS, unguarded } from './prepush.mjs';

// the folders the sparse checkout holds (with every file at the top and directly in each folder above them): the story the
// tier's real part checks, what check.mjs reads and runs for it, the tools the tier and the hook run, the docs the cases
// edit. The docs checks need no more: the hook runs them on the pushed commit's files written from git
const SPARSE = ['packages/hello', 'stories', 'docs/agents', 'tools/lib', 'tools/packages', 'tools/docs', 'tools/githooks', 'tools/spec', 'tools/engine', 'tools/nets', 'tools/lowpoly', 'tools/voice'];   // (tools/nets: tools/engine/story.mjs, a build's --uses; tools/voice: check.mjs's words of a recording)

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'test-prepush-')), C = path.join(T, 'clone'), R = path.join(T, 'remote.git');
let bad = 0, n = 0;
const ok = (c, what, more = '') => { n++; if (c) console.log('ok   ' + what); else { bad++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).trim().split('\n').slice(0, 14).join('\n     ') : '')); } };
// (no GIT_DIR or GIT_INDEX_FILE of a git that runs this test reaching the clone's commands)
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_(DIR|WORK_TREE|INDEX_FILE|PREFIX|COMMON_DIR|OBJECT_DIRECTORY)$/.test(k) && k !== 'PREPUSH_TABLE' && k !== 'GITHUB_ACTIONS'));   // (GITHUB_ACTIONS: this test runs there too, its tiers as a session's)
const run = (cmd, a, o = {}) => spawnSync(cmd, a, { cwd: o.cwd || C, encoding: 'utf8', maxBuffer: 1 << 26, env: { ...ENV, GIT_TERMINAL_PROMPT: '0', ...(o.env || {}) } });
const git = (a, o) => run('git', ['-c', 'user.name=prepush test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...a], o);
const out = (a, o) => { const r = git(a, o); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout.trim(); };
const both = r => String(r.stdout || '') + String(r.stderr || '');
const file = f => path.join(C, f);
const edit = (f, fn) => fs.writeFileSync(file(f), fn(fs.readFileSync(file(f), 'utf8')));
const commit = msg => { out(['add', '-A']); out(['commit', '-q', '-m', msg]); return out(['rev-parse', 'HEAD']); };
const table = (name, parts) => { const f = path.join(T, name + '.mjs'); fs.writeFileSync(f, 'export const PARTS = ' + JSON.stringify(parts, null, 1) + ';\n'); return f; };
const stub = (name, line) => ({ name, what: 'a stub', check: ['-e', `console.log(${JSON.stringify(line)})`], s: 0 });
const TABLE = table('parts', [stub('checks', 'the cheap checks: a stub'), { name: 'story-rules', what: 'the real part, hello alone', check: 'story-rules', keys: ['hello'], s: 2 },
  stub('contract', 'the contract: a stub'), stub('own', 'the own tests: a stub')]);
const tier = (...a) => run(process.execPath, ['tools/prepush.mjs', '--table', TABLE, ...a]);
const push = (env = { PREPUSH_TABLE: TABLE }) => git(['push', 't', 'dev'], { env });
const remote = () => out(['rev-parse', 'dev'], { cwd: R });
const head = () => out(['rev-parse', 'HEAD']);
const stamped = () => { try { return JSON.parse(fs.readFileSync(path.join(C, '.git', 'prepush.json'), 'utf8')).trees; } catch (e) { return {}; } };
const treeOf = c => out(['rev-parse', `${c}^{tree}`]);

try {
  // ---- the clone, this checkout's changes in it, the remote, the hook
  const H = out(['rev-parse', 'HEAD'], { cwd: ROOT }), OBJ = path.resolve(ROOT, out(['rev-parse', '--git-path', 'objects'], { cwd: ROOT }));
  out(['clone', '-q', '--shared', '--no-checkout', ROOT, C], { cwd: T });
  const changed = [...out(['diff', '--name-only', 'HEAD'], { cwd: ROOT }).split('\n'), ...out(['ls-files', '--others', '--exclude-standard'], { cwd: ROOT }).split('\n')].filter(Boolean);
  // (the folders of this checkout's changes too, so they can be committed there)
  out(['sparse-checkout', 'set', '--cone', ...new Set([...SPARSE, ...changed.map(f => path.posix.dirname(f)).filter(d => d !== '.')])]);
  out(['checkout', '-q', '-B', 'dev', H]);   // (-B: a clone of a checkout on dev has its dev already)
  for (const f of new Set(changed)) {
    if (fs.existsSync(path.join(ROOT, f))) { fs.mkdirSync(path.dirname(file(f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), file(f)); fs.chmodSync(file(f), fs.statSync(path.join(ROOT, f)).mode); }
    else fs.rmSync(file(f), { force: true });
  }
  if (out(['status', '--porcelain'])) commit('this checkout\'s uncommitted changes');
  out(['init', '-q', '--bare', R], { cwd: T });
  // (the clone's objects too: case i puts a commit of the clone's on a branch of the remote by hand, as a push by someone
  // else would, without a push)
  fs.writeFileSync(path.join(R, 'objects', 'info', 'alternates'), OBJ + '\n' + path.join(C, '.git', 'objects') + '\n');
  out(['update-ref', 'refs/heads/dev', H], { cwd: R });
  out(['remote', 'add', 't', R]); out(['fetch', '-q', 't']); out(['branch', '-q', '--set-upstream-to=t/dev', 'dev']);
  out(['config', 'core.hooksPath', 'tools/githooks']);
  ok(fs.existsSync(file('tools/githooks/pre-push')) && (fs.statSync(file('tools/githooks/pre-push')).mode & 0o111) !== 0, 'the hook is in the clone, executable', changed.join(', '));

  // ---- a. a story broken on purpose
  edit('packages/hello/story.json', t => t.replace('"key": "hello",', '"key": "hello",\n  "colour": "#8fd3ff",'));
  const X = commit('hello: a field that is none');
  let r = tier();
  ok(r.status === 1, 'a. the tier is red (exit 1)', both(r));
  ok(/^ok +checks /m.test(r.stdout) && /^FAIL story-rules .*1 package: 0 ok, 1 failed \(hello\)/m.test(r.stdout), 'a. its line: the cheap checks ok, the story rules FAIL, naming hello', r.stdout);
  ok(/FAIL packages\/hello\/story\.json: colour is not a field/.test(r.stdout), 'a. check.mjs\'s own line under it: colour is not a field', r.stdout);
  ok(!/^ok +contract/m.test(r.stdout) && /stopped at the first red \(--all runs the rest\): contract, own not run/.test(r.stdout) && /Not stamped/.test(r.stdout), 'a. it stops at the first red, says what was not run, stamps nothing', r.stdout);
  ok(!stamped()[treeOf(X)], 'a. no stamp for the broken tree');
  r = tier('--all');
  ok(r.status === 1 && /^ok +contract /m.test(r.stdout) && /^ok +own /m.test(r.stdout) && /4 parts: 3 ok, 1 failed/.test(r.stdout), 'a. --all runs every part after the red one, still exit 1', r.stdout);
  r = push();
  ok(r.status !== 0 && /pre-push: dev \([0-9a-f]{9}\) refused: the push tier has not passed on its tree \([0-9a-f]{9}\): run node tools\/prepush\.mjs, then push again/.test(both(r)), 'a. the push is refused with one line saying what to run', both(r));
  ok(remote() === H, 'a. the remote\'s dev is unchanged');

  // ---- b. mended: the tier passes, stamps; the push goes through (only with the test's table named)
  edit('packages/hello/story.json', t => t.replace('\n  "colour": "#8fd3ff",', ''));
  edit('packages/hello/README.md', t => t + '\nA line of the push test.\n');
  const F = commit('hello mended, and a line of its README');
  r = tier();
  ok(r.status === 0 && /^ok +story-rules .*1 package: 1 ok, 0 failed/m.test(r.stdout), 'b. the tier passes (exit 0), the story rules ok', both(r));
  ok(/4 parts: 4 ok, 0 failed \(\d+ s\)\. Stamped HEAD's tree [0-9a-f]{9} in \.git\/prepush\.json: a push of HEAD \([0-9a-f]{9}\) goes through \(with the table /.test(r.stdout), 'b. it says it stamped HEAD\'s tree, and with which table', r.stdout);
  const st = stamped()[treeOf(F)];
  ok(st && st.head === F && st.dirty === false && st.table === TABLE && st.parts && 'story-rules' in st.parts, 'b. the stamp: the tree, HEAD, not dirty, the table, each part\'s seconds', JSON.stringify(st));
  r = push({});
  ok(r.status !== 0 && /refused: the push tier has not passed/.test(both(r)) && remote() === H, 'b. without PREPUSH_TABLE the stub stamp does not count: refused', both(r));
  r = push();
  ok(r.status === 0 && /pre-push: dev \([0-9a-f]{9}\): the push tier passed on its tree/.test(both(r)) && remote() === F, 'b. with it the push goes through', both(r));

  // ---- c. docs only: through on the docs checks; a docs check red: refused; mended: through
  edit('docs/plan.md', t => t + '\nA line of the push test.\n');
  const D1 = commit('docs: a line');
  r = push({});
  ok(r.status === 0 && /only docs changed since the remote branch \([0-9a-f]{9}, 1 file\), and the docs checks pass on it/.test(both(r)) && remote() === D1, 'c. a docs-only change goes through on the docs checks (no stamp, no table)', both(r));
  edit('docs/agents/testing.md', t => t + '\n## A heading the table of contents lacks\n\nText.\n');
  commit('docs: a heading without its table');
  r = push({});
  ok(r.status !== 0 && /refused: only docs changed, but the docs checks fail on it \(toc\): run node tools\/checks\.mjs --docs/.test(both(r)) && remote() === D1, 'c. a docs change that breaks the table of contents is refused, naming toc', both(r));
  const toc = run(process.execPath, ['tools/docs/toc.mjs']);
  const D3 = commit('docs: the table of contents written');
  r = push({});
  ok(toc.status === 0 && r.status === 0 && /only docs changed since the remote branch \([0-9a-f]{9}, 1 file\)/.test(both(r)) && remote() === D3, 'c. mended (toc.mjs run): through', both(toc) + both(r));

  // ---- d. a change after the stamp: refused again
  edit('packages/hello/README.md', t => t + 'A second line.\n');
  commit('hello: a second line');
  r = push();
  ok(r.status !== 0 && /refused: the push tier has not passed on its tree/.test(both(r)) && remote() === D3, 'd. a change after the stamp is refused again', both(r));
  r = tier('--status');
  ok(r.status === 1 && /^a push of HEAD \([0-9a-f]{9}\) to t\/dev refused: the push tier has not passed on HEAD's tree/.test(r.stdout), 'd. --status says so (exit 1)', both(r));

  // ---- e. the tree as it stands: a change not committed and a new file, stamped; the commit of them goes through
  edit('packages/hello/README.md', t => t + 'A third line, not committed.\n');
  fs.writeFileSync(file('docs/push-test-note.md'), 'A new file, not committed.\n');
  r = tier();
  ok(r.status === 0 && /Stamped the tree as it stands, [0-9a-f]{9}, in \.git\/prepush\.json: uncommitted changes are in it, so a commit of exactly these files goes through/.test(r.stdout), 'e. the tier stamps the tree as it stands, saying uncommitted changes are in it', r.stdout);
  ok(tier('--status').status === 1, 'e. --status: HEAD\'s own tree has not passed');
  const E = commit('hello: the third line and a note');
  ok(stamped()[treeOf(E)] && stamped()[treeOf(E)].dirty === true, 'e. the committed tree is the one stamped (dirty: true)');
  r = run(process.execPath, ['tools/prepush.mjs', '--status'], { env: { PREPUSH_TABLE: TABLE } });
  ok(r.status === 0 && /goes through: the push tier passed on HEAD's tree/.test(r.stdout), 'e. --status (with the table named): goes through', both(r));
  r = push();
  ok(r.status === 0 && /the push tier passed on its tree/.test(both(r)) && remote() === E, 'e. the push of that commit goes through', both(r));

  // ---- f. a pass, then docs on top: through, counted from the commit that passed
  edit('packages/hello/README.md', t => t + 'A fourth line.\n');
  const G = commit('hello: a fourth line');
  ok(tier().status === 0 && !!stamped()[treeOf(G)], 'f. the tier passes on the code change');
  edit('docs/plan.md', t => t + 'Another line of the push test.\n');
  const D4 = commit('docs: another line');
  r = push();
  ok(r.status === 0 && new RegExp(`only docs changed since a commit whose tree passed the tier \\(${G.slice(0, 9)}, 1 file\\), and the docs checks pass`).test(both(r)) && remote() === D4, 'f. the docs on top go through on the docs checks, from the commit that passed', both(r));

  // ---- g. files changed while the tier ran: not stamped
  const before = fs.readFileSync(file('docs/plan.md'), 'utf8');
  const T2 = table('writes', [{ name: 'writes', what: 'changes a file', check: ['-e', "require('fs').appendFileSync('docs/plan.md', 'changed while the tier ran\\n')"], s: 0 }]);
  r = run(process.execPath, ['tools/prepush.mjs', '--table', T2]);
  ok(r.status === 0 && /Not stamped: the files changed while the tier ran \(tree [0-9a-f]{9} at the start, [0-9a-f]{9} at the end\): run it again/.test(r.stdout), 'g. the files changed while it ran: not stamped', r.stdout);
  const now = stamped();
  ok(!Object.values(now).some(e => e.table === T2), 'g. no stamp of that run');
  fs.writeFileSync(file('docs/plan.md'), before);

  // ---- h. the docs-only rule
  const yes = ['docs/plan.md', 'docs/maps/overview.svg', 'docs/agents/testing.md', 'AGENTS.md', 'CLAUDE.md', 'HANDOVER.md', 'README.md', 'architecture.html'];
  const no = ['NOTICE.md', 'tools/packages/SPEC.md', 'tools/engine/SPEC.md', 'packages/hello/README.md', 'README.txt', 'LICENSE', 'index.html', 'tools/prepush.mjs', '.claude/hooks/guard.mjs', 'relay/README.md', 'doc/x.md', 'docsx/a.md', 'whatsnew.json', 'docs.html', 'architecture.htm'];
  ok(yes.every(DOCS) && !no.some(DOCS), 'h. DOCS: under docs/, a .md file at the top the app does not serve, or architecture.html; nothing else', `${yes.filter(f => !DOCS(f))} / ${no.filter(DOCS)}`);

  // ---- i. trust only the remote's dev and main: a commit only on a fetched wip/ branch is refused, docs on top of it too
  const before_i = remote();
  edit('packages/hello/README.md', t => t + 'A line only on a wip branch.\n');
  const W = commit('hello: a line on a wip branch');
  r = git(['push', 't', 'HEAD:refs/heads/wip/y'], { env: {} });
  ok(r.status === 0 && /pre-push: wip\/y \([0-9a-f]{9}\): a working branch, not dev or main: goes up unchecked/.test(both(r)) && out(['rev-parse', 'wip/y'], { cwd: R }) === W, 'i. a working branch takes it unchecked, and the line says so', both(r));
  r = git(['push', 't', 'HEAD:refs/heads/main'], { env: {} });
  ok(r.status !== 0 && /pre-push: main \([0-9a-f]{9}\) refused: the push tier has not passed/.test(both(r)), 'i. main does not', both(r));
  r = git(['push', 't', 'HEAD:refs/heads/wip/z', 'HEAD:refs/heads/dev'], { env: {} });
  ok(r.status !== 0 && /refused/.test(both(r)) && remote() === before_i, 'i. nor does dev beside a working branch in one push', both(r));
  ok(['refs/heads/wip/x', 'refs/heads/fullbodyexplorer', 'refs/heads/dev-2'].every(unguarded) && !['refs/heads/dev', 'refs/heads/main', 'refs/tags/x', 'refs/heads/', 'dev', '', undefined].some(unguarded), 'i. unguarded: a branch other than dev and main, no tag, nothing without its full name');
  out(['update-ref', 'refs/heads/wip/x', W], { cwd: R }); out(['fetch', '-q', 't']);
  ok(out(['rev-parse', 'refs/remotes/t/wip/x']) === W, 'i. the commit is on the fetched t/wip/x');
  r = push();
  ok(r.status !== 0 && /pre-push: dev \([0-9a-f]{9}\) refused: the push tier has not passed on its tree/.test(both(r)) && remote() === before_i, 'i. a push of dev bringing it is refused (not "already on a remote")', both(r));
  edit('docs/plan.md', t => t + 'A docs line on top of the wip commit.\n');
  const D5 = commit('docs: a line on top of the wip commit');
  r = push({});
  ok(r.status !== 0 && /refused: the push tier has not passed/.test(both(r)) && remote() === before_i, 'i. docs on top of it are refused too (the wip commit is no base)', both(r));
  r = tier('--status');
  ok(r.status === 1 && /refused/.test(r.stdout), 'i. --status says refused', both(r));
  out(['update-ref', 'refs/heads/main', W], { cwd: R }); out(['fetch', '-q', 't']);
  r = push({});
  ok(r.status === 0 && /only docs changed since a commit on t\/dev or t\/main \([0-9a-f]{9}, 1 file\), and the docs checks pass/.test(both(r)) && remote() === D5, 'i. once the commit is on t/main, the docs on top go through from it', both(r));
  edit('packages/hello/README.md', t => t + 'A line pushed to main by hand.\n');
  const M = commit('hello: a line on main');
  out(['update-ref', 'refs/heads/main', M], { cwd: R }); out(['fetch', '-q', 't']);
  r = push({});
  ok(r.status === 0 && /pre-push: dev \([0-9a-f]{9}\): every commit is already on t\/dev or t\/main/.test(both(r)) && remote() === M, 'i. a commit already on t/main goes through, naming it', both(r));

  // ---- j. a part that leaves a process holding its output
  const pidf = path.join(T, 'grandchild.pid');
  const gone = pid => { try { return /^\d+ \(.*\) Z/.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); } catch (e) { if (process.platform === 'linux') return true; try { process.kill(pid, 0); return false; } catch (e2) { return true; } } };
  const wait = ms => spawnSync(process.execPath, ['-e', `setTimeout(() => {}, ${ms})`]);
  // (the grandchild: spawned with the part's stdout and stderr, ignoring SIGTERM, its pid written down, alive a minute;
  // unref'd, so the part can end without it)
  const grand = `const c = require('child_process').spawn(process.execPath, ['-e', "process.on('SIGTERM', () => {}); setTimeout(() => {}, 60000)"], { stdio: ['ignore', 'inherit', 'inherit'] }); require('fs').writeFileSync(${JSON.stringify(pidf)}, String(c.pid)); c.unref();`;
  const T3 = table('hangs', [{ name: 'hangs', what: 'hangs, its grandchild holding the pipe', check: ['-e', `${grand} console.log('a part that hangs'); setTimeout(() => {}, 60000)`], s: 0, timeout: 2 }, stub('after', 'not reached')]);
  let t0 = Date.now();
  r = run(process.execPath, ['tools/prepush.mjs', '--table', T3]);
  let secs = (Date.now() - t0) / 1000, pid = Number(fs.readFileSync(pidf, 'utf8'));
  wait(300);
  ok(r.status === 1 && /^FAIL hangs .* over 2 s: stopped/m.test(r.stdout) && secs < 20, `j. a part that hangs past its timeout is stopped, its grandchild holding the pipe: the tier ends (${secs.toFixed(1)} s), exit 1`, both(r));
  ok(gone(pid), 'j. the grandchild (which ignores SIGTERM) is gone: the group got SIGKILL', `pid ${pid}`);
  const T4 = table('leaves', [{ name: 'leaves', what: 'exits, its grandchild holding the pipe', check: ['-e', `${grand} console.log('a part that ends')`], s: 0, timeout: 60 }]);
  t0 = Date.now();
  r = run(process.execPath, ['tools/prepush.mjs', '--table', T4]);
  secs = (Date.now() - t0) / 1000; pid = Number(fs.readFileSync(pidf, 'utf8'));
  wait(300);
  ok(r.status === 0 && /^ok +leaves .* a part that ends/m.test(r.stdout) && /it left a process holding its output after it ended: stopped with its process group/.test(r.stdout) && secs < 20, `j. a part that exits leaving one: not waited for (${secs.toFixed(1)} s), ok, said`, both(r));
  ok(gone(pid), 'j. that grandchild is gone too', `pid ${pid}`);

  // ---- k. the deadline
  const T5 = table('slow', [{ name: 'slow', what: 'takes half a minute', check: ['-e', 'setTimeout(() => {}, 30000)'], s: 0, timeout: 60 }, stub('after', 'not reached')]);
  t0 = Date.now();
  r = run(process.execPath, ['tools/prepush.mjs', '--table', T5, '--deadline', '2']);
  secs = (Date.now() - t0) / 1000;
  ok(r.status === 1 && /stopped at the tier's deadline \(2 s, --deadline\)/.test(r.stdout) && /the tier's deadline \(2 s, --deadline\) passed: after not run\. Not stamped/.test(r.stdout) && secs < 15, `k. the deadline stops the part running, runs no more, stamps nothing (${secs.toFixed(1)} s)`, both(r));
  ok(!Object.values(stamped()).some(e => e.table === T5), 'k. no stamp of that run');
  ok(/a session runs it as a background command and waits with an until-loop/.test(r.stdout), 'k. the tier says at its start that a session runs it in the background');

  // ---- l. the stamps' lock
  const writer = path.join(T, 'writer.mjs');
  fs.writeFileSync(writer, `import { writeStamp } from ${JSON.stringify(path.join(C, 'tools', 'prepush.mjs'))};\nconst [id] = process.argv.slice(2);\nfor (let i = 0; i < 5; i++) writeStamp(${JSON.stringify(C)}, 'lock-' + id + '-' + i, { at: new Date().toISOString(), table: 'lock-test' });\n`);
  const kids = await Promise.all(Array.from({ length: 6 }, (_, i) => new Promise(res => { const c = spawn(process.execPath, [writer, String(i)], { cwd: C, env: ENV, stdio: ['ignore', 'pipe', 'pipe'] }); let o = ''; c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', code => res({ code, o })); })));
  const lockN = Object.values(stamped()).filter(e => e.table === 'lock-test').length;
  ok(kids.every(k => k.code === 0) && lockN === 30, `l. six runs stamping at once: all 30 stamps kept (${lockN})`, kids.map(k => k.o).join('\n'));
  const lockf = path.join(C, '.git', 'prepush.json.lock');
  fs.writeFileSync(lockf, 'a run that died\n'); fs.utimesSync(lockf, new Date(Date.now() - 120000), new Date(Date.now() - 120000));
  const w = spawnSync(process.execPath, [writer, 'stale'], { cwd: C, env: ENV, encoding: 'utf8', timeout: 30000 });
  ok(w.status === 0 && stamped()['lock-stale-0'] && !fs.existsSync(lockf), 'l. a stale lock (two minutes old) is taken over, and let go', both(w));

  // ---- m. the story rules leave out a git-ignored folder
  fs.mkdirSync(file('packages/local-only'), { recursive: true });
  fs.writeFileSync(file('packages/local-only/notes.txt'), 'a folder of this machine alone\n');
  fs.appendFileSync(path.join(C, '.git', 'info', 'exclude'), '/packages/local-only/\n');
  const T6 = table('rules', [{ name: 'story-rules', what: 'the real part over packages/', check: 'story-rules', s: 2 }]);
  r = run(process.execPath, ['tools/prepush.mjs', '--table', T6]);
  ok(r.status === 0 && /^ok +story-rules .*1 package: 1 ok, 0 failed/m.test(r.stdout) && /\(packages\/local-only left out: git knows no file in it, git-ignored or empty, so it is not in the tree the tier stamps\)/.test(r.stdout), 'm. a git-ignored folder of packages/ is left out with a line; the sparse clone\'s one package checked', both(r));

  // ---- n. the stories to open, handed to the parts that open them
  fs.writeFileSync(path.join(T, 'echo.mjs'), 'console.log(`given: ${process.argv.slice(2).join(" ")}`);\n');
  const T7 = table('scoped', [{ name: 'contract', what: 'says its arguments', check: ['../echo.mjs', 'contract'], scoped: 'packages', shards: true, s: 0 }, { name: 'opening', what: 'says its arguments', check: ['../echo.mjs', 'opening'], scoped: 'opening', s: 0 }]);
  const scoped = (...a) => run(process.execPath, ['tools/prepush.mjs', '--table', T7, ...a]);
  edit('packages/hello/main.js', t => t + '// a line of the push test\n');
  const N = commit('hello: a line of its main.js');
  r = scoped();
  ok(r.status === 0 && /^ok +contract .*given: contract --packages hello$/m.test(r.stdout) && /^ok +opening .*given: opening --opening hello$/m.test(r.stdout), 'n. one story changed: the parts are given that story', r.stdout);
  ok(/^stories to open in a browser: 1 of \d+: hello \(its files changed\); since [0-9a-f]{9}, on t\/(dev|main)$/m.test(r.stdout) && /^not opened, as nothing they open with changed since then \(--since all opens every one\): airports, /m.test(r.stdout), 'n. and the tier says which it opens, since when, and names the rest', r.stdout);
  ok(JSON.stringify((stamped()[treeOf(N)] || {}).opened) === '["hello"]', 'n. the stamp keeps what was opened', JSON.stringify(stamped()[treeOf(N)]));
  edit('packages/hello/README.md', t => t + 'A line on top of it.\n');
  r = scoped();
  ok(/given: contract --packages -$/m.test(r.stdout) && /given: opening --opening -$/m.test(r.stdout) && /in a browser: 0 of \d+; since the tree [0-9a-f]{9} that passed here/.test(r.stdout), 'n. notes alone on top of a tree that passed: none', r.stdout);
  r = scoped('--since', 'all');
  ok(/given: contract$/m.test(r.stdout) && /given: opening --opening all$/m.test(r.stdout) && /in a browser: all \d+: asked for/.test(r.stdout), 'n. --since all: every one', r.stdout);
  edit('tools/engine/e7_app.js', t => t + '// a line of the push test\n');
  r = scoped('--parts', 'contract', '--shard', '2/3');
  ok(r.status === 0 && /given: contract --shard 2\/3$/m.test(r.stdout) && !/^ok +opening/m.test(r.stdout) && /in a browser: all \d+: tools\/engine\/e7_app\.js changed/.test(r.stdout) && /Not stamped: --parts contract --shard 2\/3, not the whole tier/.test(r.stdout), 'n. the engine changed: every one, here a share of them; a share is never stamped', r.stdout);
  r = scoped('--since', N);
  ok(r.status === 0 && /Not stamped: the base was given by hand \(--since\)/.test(r.stdout), 'n. a base given by hand is not stamped either', r.stdout);
  fs.writeFileSync(path.join(T, 'broken.mjs'), "console.log('ok   host   3 names\\n     - not a reason\\nFAIL stories   1 of 1 opened\\n     opened: hello\\n     - hello has no state record: write it so\\n1 broken'); process.exitCode = 1;\n");
  r = run(process.execPath, ['tools/prepush.mjs', '--table', table('reasons', [{ name: 'contract', what: 'a FAIL line with its reason under it', check: ['../broken.mjs'], s: 0 }])]);
  ok(r.status === 1 && /FAIL stories/.test(r.stdout) && /- hello has no state record: write it so/.test(r.stdout) && !/not a reason/.test(r.stdout), 'n. a red part\'s reasons are shown under it, not its title alone', r.stdout);
  ok(scoped('--shard', '1/2').status === 2 && scoped('--parts', 'nope').status === 2 && scoped('--parts', 'contract', '--shard', '3/2').status === 2, 'n. a share of a part that has none, a part that is none, a shard that is none: refused');

} catch (e) {
  ok(false, 'the test ran to its end', e.stack || e.message);
}
const keep = bad && process.env.PREPUSH_TEST_KEEP === '1';
if (!keep) fs.rmSync(T, { recursive: true, force: true });
console.log(`\n${n - bad} of ${n} checks passed${keep ? ` (the clone kept in ${T})` : bad ? ' (PREPUSH_TEST_KEEP=1 keeps the clone of a failing run)' : ''}`);
process.exitCode = bad ? 1 : 0;
