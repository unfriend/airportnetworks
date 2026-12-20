// The test of the push tier and its pre-push hook (tools/prepush.mjs, tools/githooks/pre-push; the second modularity
// review, row 3). It works in a clone of this checkout in the system's temporary folder (git clone --shared: the objects
// read from this repository's, nothing copied; this checkout's uncommitted changes and new files copied in and committed
// there, so the code as it stands is tried), with a bare remote of its own (reading the same objects, dev at this HEAD, so
// a push sends only the new commits) and the hook enabled in the clone alone (core.hooksPath tools/githooks):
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
//   h. the docs-only rule (DOCS) on paths
// What is real: the story rules are the tier's own part (check.mjs, on packages/hello alone: the part's keys); the cheap
// checks, the contract test and the own tests are stubs (node -e), since they take minutes; the hook is the real script,
// and the docs checks it runs are real (node tools/checks.mjs --docs, in a copy of the pushed commit).
//   node tools/test-prepush.mjs        (Node and git, about half a minute; tools/test-own.mjs runs it)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DOCS } from './prepush.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'test-prepush-')), C = path.join(T, 'clone'), R = path.join(T, 'remote.git');
let bad = 0, n = 0;
const ok = (c, what, more = '') => { n++; if (c) console.log('ok   ' + what); else { bad++; console.log('FAIL ' + what + (more ? '\n     ' + String(more).trim().split('\n').slice(0, 14).join('\n     ') : '')); } };
// (no GIT_DIR or GIT_INDEX_FILE of a git that runs this test reaching the clone's commands)
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_(DIR|WORK_TREE|INDEX_FILE|PREFIX|COMMON_DIR|OBJECT_DIRECTORY)$/.test(k) && k !== 'PREPUSH_TABLE'));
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
  out(['checkout', '-q', '-B', 'dev', H]);   // (-B: a clone of a checkout on dev has its dev already)
  const changed = [...out(['diff', '--name-only', 'HEAD'], { cwd: ROOT }).split('\n'), ...out(['ls-files', '--others', '--exclude-standard'], { cwd: ROOT }).split('\n')].filter(Boolean);
  for (const f of new Set(changed)) {
    if (fs.existsSync(path.join(ROOT, f))) { fs.mkdirSync(path.dirname(file(f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), file(f)); fs.chmodSync(file(f), fs.statSync(path.join(ROOT, f)).mode); }
    else fs.rmSync(file(f), { force: true });
  }
  if (out(['status', '--porcelain'])) commit('this checkout\'s uncommitted changes');
  out(['init', '-q', '--bare', R], { cwd: T });
  fs.writeFileSync(path.join(R, 'objects', 'info', 'alternates'), OBJ + '\n');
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
  const yes = ['docs/plan.md', 'docs/maps/overview.svg', 'docs/agents/testing.md', 'AGENTS.md', 'CLAUDE.md', 'HANDOVER.md', 'NOTICE.md', 'architecture.html'];
  const no = ['tools/packages/SPEC.md', 'tools/engine/SPEC.md', 'packages/hello/README.md', 'README.txt', 'index.html', 'tools/prepush.mjs', '.claude/hooks/guard.mjs', 'relay/README.md', 'doc/x.md', 'docsx/a.md', 'whatsnew.json', 'docs.html', 'architecture.htm'];
  ok(yes.every(DOCS) && !no.some(DOCS), 'h. DOCS: under docs/, a .md file at the top or architecture.html, nothing else', `${yes.filter(f => !DOCS(f))} / ${no.filter(DOCS)}`);
} catch (e) {
  ok(false, 'the test ran to its end', e.stack || e.message);
}
if (!bad) fs.rmSync(T, { recursive: true, force: true });
console.log(`\n${n - bad} of ${n} checks passed${bad ? ` (the clone kept in ${T})` : ''}`);
process.exitCode = bad ? 1 : 0;
