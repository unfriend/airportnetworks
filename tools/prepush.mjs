// The push tier and its git hook (the second modularity review, row 3; plan row MR2): one command run before a push,
// a few minutes on the cloud machine, and the pre-push hook that stops a push the tier has not passed.
//   node tools/prepush.mjs           the tier: its parts in order, cheapest first, a line each as it ends (its seconds
//                                    and the tool's last line), then the total; it stops at the first red part. Exit 0
//                                    when every part is green, 1 when one is red. On a pass it stamps the tree it
//                                    checked: the files as they stand (uncommitted changes and new files in,
//                                    git-ignored ones out), so a commit of exactly these files goes through. The
//                                    stamp goes into prepush.json in the repository's own git folder (.git/, shared by
//                                    its worktrees): nothing in the tree changes. A tree that changed while the tier
//                                    ran is not stamped, nor a run that passed its deadline (below). A session runs it
//                                    as a background command and waits with an until-loop: a foreground command is cut
//                                    at 590 s, and the tier takes six or seven minutes idle for a story's change, about
//                                    eleven when every story is opened, up to sixteen under load
//   node tools/prepush.mjs --all     every part, also after a red one (a red run stamps nothing)
//   node tools/prepush.mjs --status  whether the hook would let a push of HEAD to its upstream through; nothing run
//   node tools/prepush.mjs --list    the parts and the docs checks; nothing run
//   --since <commits|all>   what the browser parts judge the change from (default: below, "Which stories it opens"): the
//                   first of these commits, separated by commas, that HEAD's history holds (not stamped then: that it
//                   passed is the caller's word); all: every story opened
//   --parts a,b     those parts alone, --shard i/n that share of a part (contract, own): the tier split over GitHub's
//                   machines (.github/workflows/push-tier.yml). Never stamped: it is not the whole tier
//   -j k            the story rules' packages k at a time (default: the cores, at most 4)
//   --deadline <s>  the whole tier's (default 1500): when it passes, the part running is stopped, the rest not run, and
//                   nothing stamped (0: none)
//   --table <file>  a module exporting PARTS in place of the parts below (the test's stubs). Its stamps say so, and
//                   the hook counts them only when the environment's PREPUSH_TABLE names the same file: a run of stubs
//                   never lets a real push through
// The parts (PARTS): the cheap checks (node tools/checks.mjs); the story rules over every package (node
// tools/packages/check.mjs packages/<key> for each folder of packages/ git knows a file in, without --load or --build:
// story.json field by field, the folder's key, main.js registering it, the code rules read off the program that runs,
// the shared state's COLLAB_V, the sizes; a main.js its sources do not build is the cheap checks' stories row); the
// contract test (node tools/spec/contract.mjs: the names on the page as served, headless Chromium, and the stories this
// change reaches, each opened); every own test without a browser (node tools/test-own.mjs --no-browser -j 2); the opening
// tests of the stories this change reaches (node tools/test-own.mjs --opening ...). Each part runs in a process group of its own (Linux,
// macOS): its timeout, the deadline or a stop of the tier (Ctrl-C, SIGTERM) stops what it started too (a Chromium, a
// worker), and a process it leaves holding its output after it exits is stopped with the group, so a part never keeps
// the tier open.
// Which stories it opens (25 December 2026; the rule and why: tools/lib/touched.mjs): what changed is the difference
// between the files as they stand and a base whose own tier passed. The base: with --since the first commit given that
// HEAD holds (GitHub's workflow gives the commits whose check passed, the newest first); else the trees stamped here and
// the last commit HEAD shares with the remote's dev and main, whichever leaves the fewest stories to open. None (no such
// commit, a shallow clone), or on a GitHub machine without --since: every story. The tier says which it opens, which not,
// since when and why. The remote's dev and main are taken as passed here, whatever their run on GitHub said or will say: a
// red dev is that run's to show, and GitHub, which counts from the newest commit that did pass, opens its story again.
// The hook: tools/githooks/pre-push runs node tools/prepush.mjs --hook <remote> <url>, git's lines on its stdin (local
// ref, local commit, remote ref, remote commit). Each ref pushed goes through when
//   1. the tier passed on the pushed commit's tree (a stamp), or
//   2. every commit it brings is already on the remote's dev or main (refs/remotes/<remote>/dev and /main, the remote
//      pushed to, as last fetched; no other branch of it, nor any other remote: a commit only on a wip branch was never
//      checked), or
//   3. its tree is a base's (below): nothing changed, or
//   4. it changes only docs (DOCS: a file under docs/, a .md file at the top the app does not serve, architecture.html)
//      since a base: the remote branch's commit, a pushed commit whose tree passed, or a commit on the remote's dev or
//      main where the new ones start; and the docs checks (node tools/checks.mjs --docs: the rows of
//      tools/lib/manifest.mjs that read a doc) pass on the pushed commit, its files written from git into a temporary
//      folder (a few seconds), so uncommitted files never decide, or
//   5. it goes to a branch that is neither dev nor main (the owner, 30 December 2026: a working branch goes up without the
//      tests); the line says that nothing was checked, and such a commit still needs the tier before dev or main takes it;
// else it is refused with a line saying what to run. A deleted ref goes through. git push --no-verify skips the hook:
// the owner's call, never a session's (docs/agents/testing.md, "When the suites run").
// Node built-ins only (the hook imports nothing of the tree but tools/lib/args.mjs and, in a try, tools/app-files.mjs:
// a broken tool cannot stop a docs-only push; the tier's own imports come when it runs); Linux, macOS and Git for Windows.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { args, say } from './lib/args.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const STAMP = 'prepush.json', KEEP = 50, ZERO = /^0+$/;

// ---- the parts, cheapest first: check is [file, ...args] run with node from the root, or 'story-rules' (below); s about
// how many seconds on the cloud machine (20 December 2026, 4 cores); timeout in seconds; scoped: its
// arguments for the stories this change reaches (argsOf, below); shards: it takes --shard i/n
export const PARTS = [
  { name: 'checks', what: 'the cheap checks: the builds\', the release\'s and the docs\' --check, node --check of the changed scripts (node tools/checks.mjs)', check: ['tools/checks.mjs'], s: 32, timeout: 300 },
  { name: 'story-rules', what: 'every package against the story rules (node tools/packages/check.mjs packages/<key>, without --load or --build)', check: 'story-rules', s: 15, timeout: 300 },
  { name: 'contract', what: 'the names the stories and tools rely on, on the page as served, and the return and state shape of each story the change reaches (node tools/spec/contract.mjs, headless Chromium)', check: ['tools/spec/contract.mjs'], scoped: 'packages', shards: true, s: 40, timeout: 900 },   // (every one of 53 packages: 217 s)
  { name: 'own', what: 'every story\'s and tool\'s own tests without a browser, two at a time (node tools/test-own.mjs --no-browser -j 2)', check: ['tools/test-own.mjs', '--no-browser', '-j', '2'], shards: true, s: 270, timeout: 900 },
  { name: 'opening', what: 'the opening test (tools/story/opening.mjs, a pretend headset) of each story the change reaches that asks for one (node tools/test-own.mjs --opening ...: one at a time, a failed one once more)', check: ['tools/test-own.mjs'], scoped: 'opening', s: 40, timeout: 900 },   // (all five: about 200 s)
];
// a path a docs-only push may change: under docs/, a .md file at the top (AGENTS.md, CLAUDE.md, HANDOVER.md, README.md),
// or architecture.html (the public page written from the docs and the maps; the docs check arch holds it byte for byte).
// Never a file the app serves (tools/app-files.mjs's FILES, read, not copied: NOTICE.md, README.txt, LICENSE go with
// every copy of the app), save architecture.html; when app-files.mjs cannot be read, no file at the top counts. Nothing
// else, not even a .md file elsewhere: tools/packages/SPEC.md is read by check.mjs and the scan, tools/engine/SPEC.md
// holds built tables, a package's files are the package's, whatsnew.json is the shell's
let SERVED = null;
try { SERVED = (await import('./app-files.mjs')).FILES.map(e => String(e.file)); } catch (e) { /* below: no file at the top */ }
const served = f => SERVED ? SERVED.some(s => s.endsWith('/') ? f.startsWith(s) : f === s) : !f.includes('/');
export const DOCS = f => f === 'architecture.html' || ((/^docs\//.test(f) || /^[^/]+\.md$/.test(f)) && !served(f));

// ---- git
const git = (root, a, env) => spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, env: env || process.env });
const gitOut = (root, ...a) => {
  const r = git(root, a);
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${String(r.stderr || r.error || '').trim().split('\n')[0]}`);
  return r.stdout.trim();
};
const short = s => String(s).slice(0, 9);
// the environment for git with an index of its own, and for a tool run in a copy outside the checkout (no GIT_DIR or
// GIT_INDEX_FILE of the hook's git leaking into it)
const ownEnv = (more = {}) => {
  const e = { ...process.env };
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY']) delete e[k];
  return Object.assign(e, more);
};
// the repository's own git folder (a worktree's is the main checkout's .git), where the stamps live
export const stampFile = root => path.join(path.resolve(root, gitOut(root, 'rev-parse', '--git-common-dir')), STAMP);
// the tree of the files as they stand: the index copied (its stat cache kept, so only changed files are read), every
// change and new file added to the copy (git-ignored ones left out), written as a tree. The real index is not touched
export function treeNow(root) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prepush-index-')), idx = path.join(tmp, 'index');
  try {
    const real = path.resolve(root, gitOut(root, 'rev-parse', '--git-path', 'index'));
    if (fs.existsSync(real)) fs.copyFileSync(real, idx);
    const env = ownEnv({ GIT_INDEX_FILE: idx });
    for (const a of [['add', '-A'], ['write-tree']]) {
      const r = git(root, a, env);
      if (r.status !== 0) throw new Error(`git ${a.join(' ')} (an index of its own): ${String(r.stderr).trim().split('\n')[0]}`);
      if (a[0] === 'write-tree') return r.stdout.trim();
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
// the stamps: { <tree>: { at, head, dirty, table, s, parts } }, the newest KEEP kept
export function readStamps(root) {
  try { const j = JSON.parse(fs.readFileSync(stampFile(root), 'utf8')); return j && j.trees && typeof j.trees === 'object' ? j.trees : {}; }
  catch (e) { return {}; }
}
// written under a lock (prepush.json.lock beside it, made with an exclusive create), so two runs ending at once (two
// worktrees, two sessions) each keep their stamp: the file read, the stamp added and the file renamed into place while
// the lock is held. A lock older than STALE ms is a run that died holding it, and is taken over
const STALE = 30000, WAIT = 15000;
const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
export function writeStamp(root, tree, entry) {
  const f = stampFile(root), lock = `${f}.lock`, t0 = Date.now();
  for (;;) {
    try { fs.writeFileSync(lock, `${process.pid} ${new Date().toISOString()}\n`, { flag: 'wx' }); break; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let age = 0;
      try { age = Date.now() - fs.statSync(lock).mtimeMs; } catch (e2) { continue; }   // (let go of just now: try again)
      if (age > STALE) { fs.rmSync(lock, { force: true }); continue; }
      if (Date.now() - t0 > WAIT) throw new Error(`${lock} held for over ${WAIT / 1000} s by another run of the tier`);
      nap(20 + Math.random() * 30);
    }
  }
  try {
    const trees = { ...readStamps(root), [tree]: entry };
    const keep = Object.entries(trees).sort((a, b) => String(b[1].at).localeCompare(String(a[1].at))).slice(0, KEEP);
    const about = 'Trees that passed the push tier (node tools/prepush.mjs), read by its pre-push hook (tools/githooks/pre-push); written by the tier only.';
    const tmp = `${f}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ about, trees: Object.fromEntries(keep) }, null, 1) + '\n');
    fs.renameSync(tmp, f);
  } finally { fs.rmSync(lock, { force: true }); }
  return f;
}
// a stamp counts when it was made with the table the hook is told of (none: the real parts)
const fits = (e, table) => !!e && (e.table || null) === (table || null);

// the remote-tracking refs whose commits count as checked: the remote's dev and main (as last fetched), those that exist.
// No other branch of the remote (a wip/ backup, a teammate's branch: never through the tier) and no other remote
export const TRUSTED = ['dev', 'main'];
export const trusted = (root, remote) => !remote ? [] : TRUSTED.map(b => `refs/remotes/${remote}/${b}`)
  .filter(r => git(root, ['rev-parse', '--verify', '--quiet', `${r}^{commit}`]).status === 0);
// a branch the tests do not guard: any but those two. Only a branch: a tag, or a ref of another kind, is judged like dev
export const unguarded = ref => /^refs\/heads\/./.test(ref || '') && !TRUSTED.includes(ref.slice(11));

// ---- the hook's judgement of one ref: { ok, how, ... }; how: delete, not a commit, stamp, on a remote (its dev or main),
// same tree (as a base's: nothing changed), docs (ok then waits for the docs checks: the caller runs them), or none.
// remote: the remote pushed to (git's first argument to the hook; a URL when no named remote: then nothing of it trusted)
export function judge(root, { lsha, rsha, stamps, table, remote }) {
  if (ZERO.test(lsha)) return { ok: true, how: 'delete' };
  let tree;
  try { tree = gitOut(root, 'rev-parse', '--verify', '--quiet', `${lsha}^{tree}`); } catch (e) { return { ok: true, how: 'not a commit' }; }
  if (fits(stamps[tree], table)) return { ok: true, how: 'stamp', tree, at: stamps[tree].at };
  const known = !ZERO.test(rsha || '0') && git(root, ['cat-file', '-e', `${rsha}^{commit}`]).status === 0;
  const trust = trusted(root, remote), on = trust.map(r => r.replace(/^refs\/remotes\//, '')).join(' or ');
  const not = ['--not', ...(known ? [rsha] : []), ...trust];
  const fresh = gitOut(root, 'log', '--format=%H %T', '--max-count=501', lsha, ...not).split('\n').filter(Boolean).map(l => l.split(' '));
  if (!fresh.length) return { ok: true, how: 'on a remote', tree, on: on || 'the remote branch' };
  // the bases, in this order: the remote branch's commit, the pushed commits whose tree passed (the newest first), and
  // the commits on the remote's dev or main where the new ones start
  const bases = [];
  if (known) bases.push([rsha, 'the remote branch']);
  for (const [c, t] of fresh) if (fits(stamps[t], table) && bases.length < 6) bases.push([c, 'a commit whose tree passed the tier']);
  if (fresh.length <= 500 && trust.length) {
    for (const l of gitOut(root, 'rev-list', '--boundary', lsha, ...not).split('\n')) if (l.startsWith('-') && bases.length < 10) bases.push([l.slice(1), `a commit on ${on}`]);
  }
  for (const [base, what] of bases) {
    const files = gitOut(root, 'diff', '--name-only', '--no-renames', base, lsha).split('\n').filter(Boolean);
    if (!files.length) return { ok: true, how: 'same tree', tree, base, what };
    if (files.every(DOCS)) return { ok: true, how: 'docs', tree, base, what, files };
  }
  return { ok: false, how: 'none', tree, n: fresh.length };
}
// the docs checks on a commit: its files written from git into a temporary folder, node tools/checks.mjs --docs there
// (that commit's own table), the folder removed; every file, also in a sparse checkout. { ok, out }
export function docsChecks(root, sha) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prepush-docs-')), copy = path.join(tmp, 'tree');
  try {
    const env = ownEnv({ GIT_INDEX_FILE: path.join(tmp, 'index') });
    for (const a of [['read-tree', '--no-sparse-checkout', sha], ['checkout-index', '--all', '--force', '--ignore-skip-worktree-bits', `--prefix=${copy.split(path.sep).join('/')}/`]]) {
      const r = git(root, a, env);
      if (r.status !== 0) return { ok: false, out: `git ${a[0]} of ${short(sha)} failed: ${String(r.stderr).trim().split('\n')[0]}` };
    }
    const tool = path.join(copy, 'tools', 'checks.mjs');
    if (!fs.existsSync(tool)) return { ok: false, out: `${short(sha)} has no tools/checks.mjs` };
    const r = spawnSync(process.execPath, [tool, '--docs'], { cwd: copy, encoding: 'utf8', maxBuffer: 1 << 26, env: ownEnv(), timeout: 120000 });
    return { ok: r.status === 0, out: String(r.stdout || '') + String(r.stderr || '') + (r.error ? String(r.error.message) : '') };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// ---- which stories this change reaches (tools/lib/touched.mjs says by what rule)
// the remote a push of this branch goes to: the branch's own, else origin
const remoteOf = root => {
  const br = git(root, ['symbolic-ref', '--short', '-q', 'HEAD']).stdout.trim(), rc = br ? git(root, ['config', '--get', `branch.${br}.remote`]).stdout.trim() : '';
  return rc && rc !== '.' ? rc : 'origin';
};
// { all, why, open: [{ key, why }], shut: [keys], keys, since }: since: the base in words, '' when there is none. tree: the
// files as they stand (treeNow). Any fault on the way (a build whose --uses fails, git) opens every story, saying so
export async function scopeOf(root, { since, tree, table } = {}) {
  let keys = [];
  try { keys = JSON.parse(fs.readFileSync(path.join(root, 'packages', 'index.json'), 'utf8')).packages.map(p => p.key); } catch (e) { /* none: the scan's check is red */ }
  const T = await import('./lib/touched.mjs'), every = why => ({ ...T.touched({ files: null, keys, why }), keys, since: '' });
  try {
    if (since === 'all') return every('asked for (--since all)');
    if (since === undefined && process.env.GITHUB_ACTIONS) return every('no commit whose tier passed was given (--since)');
    if (!tree) return every('the files as they stand could not be read as a tree');
    const has = c => git(root, ['merge-base', '--is-ancestor', c, 'HEAD']).status === 0, bases = [];   // [tree-ish, in words]
    if (since !== undefined) {
      const L = since.split(',').map(x => x.trim()).filter(Boolean), c = L.find(x => /^[0-9a-f]{7,40}$/.test(x) && has(x));
      if (!c) return every(`no commit given as passed (${L.length}) is in HEAD's history here`);
      bases.push([c, `${short(c)}, the newest commit given whose tier passed`]);
    } else {
      for (const r of trusted(root, remoteOf(root))) { const m = git(root, ['merge-base', 'HEAD', r]); if (m.status === 0) bases.push([m.stdout.trim(), `${short(m.stdout)}, on ${r.replace(/^refs\/remotes\//, '')}`]); }
      for (const [t, e] of Object.entries(readStamps(root))) if (fits(e, table) && git(root, ['cat-file', '-e', `${t}^{tree}`]).status === 0) bases.push([t, `the tree ${short(t)} that passed here (${e.at})`]);
      if (!bases.length) return every('no commit or tree known to have passed (no dev or main of the remote fetched, no stamp)');
    }
    const show = t => { const r = git(root, ['show', `${t}:packages/index.json`]); return r.status === 0 ? r.stdout : ''; }, now = show(tree);
    let readers = null, best = null;
    for (const [b, words] of bases) {
      const files = gitOut(root, 'diff', '--name-only', '--no-renames', b, tree).split('\n').filter(Boolean);
      if (!readers && files.some(f => /^packages\/[^/]+\/./.test(f))) {
        const { usesTable } = await import('./engine/uses.mjs'), U = await usesTable(root);
        if (U.errors.length) return every(`who reads whose files cannot be told (packages/${U.errors[0].key}/src/build.mjs --uses failed)`);
        readers = T.readersIn(root, U.table);
      }
      const t = T.touched({ files, keys, entries: files.includes('packages/index.json') ? T.entriesChanged(show(b), now) : [], readers: readers || undefined });
      if (!best || t.open.length < best.open.length) best = { ...t, keys, since: words };
    }
    return best;
  } catch (e) { return every(`what changed cannot be told (${String(e && e.message || e).split('\n')[0]})`); }
}
// the scope in words, for the tier's output: every story named once, opened or not, and why
export function scopeLines(S) {
  const n = S.keys.length, by = new Map();
  if (S.all) return [`stories to open in a browser: all ${n}: ${S.why}${S.since ? ` (since ${S.since})` : ''}`];
  for (const o of S.open) { if (!by.has(o.why)) by.set(o.why, []); by.get(o.why).push(o.key); }
  return [`stories to open in a browser: ${S.open.length} of ${n}${S.open.length ? ': ' + [...by].map(([w, L]) => `${L.join(', ')} (${w})`).join('; ') : ''}; since ${S.since}`,
    `not opened, as nothing they open with changed since then (--since all opens every one): ${S.shut.join(', ') || 'none'}`];
}
// a part's command with its stories and its share
const argsOf = (p, S, shard) => {
  const a = [...p.check], L = S && S.open.map(o => o.key).join(',') || '-';
  if (p.scoped === 'packages' && !S.all) a.push('--packages', L);
  if (p.scoped === 'opening') a.push('--opening', S.all ? 'all' : L);
  if (shard) a.push('--shard', shard);
  return a;
};

// ---- the tier's parts
const lastLine = out => (out.split('\n').map(l => l.trim()).filter(Boolean).pop() || '').slice(0, 160);
const firstErrors = out => {
  const L = out.split('\n').map(l => l.trimEnd()).filter(Boolean);
  // (a line that says what is wrong, and the reasons a FAIL line gives under itself: indented, '- ...', the contract test's)
  let under = false;
  const why = l => { if (/^FAIL /.test(l)) under = true; else if (!/^\s/.test(l)) under = false; return under && /^\s+- /.test(l); };
  const bad = L.filter(l => why(l) || /\bFAIL\b|\bTIME\b|Error\b|out of date|out of step|not current|failed\b/i.test(l) && !/\b0 failed\b/.test(l));
  return (bad.length ? bad : L.slice(-3)).slice(0, 6).map(l => l.slice(0, 200));
};
// a part's command (node with p.check), in a process group of its own where there are groups (Linux, macOS: detached
// makes it the leader), so a stop reaches what it started too. It ends when its process exits: its output read until the
// pipes close, at most GRACE ms more; a process it left holding them (a Chromium, a worker) is stopped with the group and
// the pipes let go (waiting for them was how a part could keep the tier open past its timeout). Its timeout, or limit
// (the tier's deadline, when sooner): SIGTERM to the group, SIGKILL HARD ms later. { ok, s, last, first }
const GRACE = 2000, HARD = 5000, GROUPS = process.platform !== 'win32', RUNNING = new Set();
const stopGroup = (c, sig) => { try { if (GROUPS) process.kill(-c.pid, sig); else c.kill(sig); } catch (e) { /* gone already */ } };
const groupLeft = c => { if (!GROUPS) return false; try { process.kill(-c.pid, 0); return true; } catch (e) { return false; } };
export const runCmd = (root, p, limit = null) => new Promise(res => {
  const [f, ...a] = p.check, t0 = Date.now(), own = p.timeout || 300, cut = limit && limit.s < own;
  const secs = cut ? Math.max(0.1, limit.s) : own;
  let out = '', over = '', left = false, done = false, code = null, sig = null;
  const timers = [];
  const c = spawn(process.execPath, [f.startsWith('-') ? f : path.join(root, f), ...a], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], detached: GROUPS });
  RUNNING.add(c);
  c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; });
  const finish = () => {
    if (done) return;
    done = true; RUNNING.delete(c);
    for (const t of timers) clearTimeout(t);
    const ok = code === 0 && !over;
    const first = ok ? [] : firstErrors(out);
    if (left) first.push(`(it left a process holding its output after it ended: stopped with its process group)`);
    res({ ok, s: (Date.now() - t0) / 1000, last: over || lastLine(out) || `(no output, exit ${code ?? sig})`, first, cut: !!(over && cut) });
  };
  // the process ended, or it would not: whatever still holds the pipes is stopped (SIGKILL HARD ms on, a timer finish()
  // does not clear: the tier waits for it), the pipes let go
  const letGo = () => {
    if (done) return;
    if (groupLeft(c)) { left = !over; stopGroup(c, 'SIGTERM'); setTimeout(() => { if (groupLeft(c)) stopGroup(c, 'SIGKILL'); }, HARD); }
    c.stdout.destroy(); c.stderr.destroy();
    finish();
  };
  timers.push(setTimeout(() => {
    over = cut ? `stopped at the tier's deadline (${limit.why})` : `over ${own} s: stopped`;
    stopGroup(c, 'SIGTERM');
    timers.push(setTimeout(() => { stopGroup(c, 'SIGKILL'); timers.push(setTimeout(letGo, GRACE)); }, HARD));
  }, secs * 1000));
  c.on('error', e => { out += `\n${e.message}`; code = code ?? -1; letGo(); });
  c.on('exit', (cd, sg) => { code = cd; sig = sg; timers.push(setTimeout(letGo, GRACE)); });
  c.on('close', () => { if (code === null && sig === null) code = c.exitCode; finish(); });
});
// a stop of the tier itself (Ctrl-C, SIGTERM from timeout) reaches the parts' groups too, which a signal to the tier's
// own group no longer does
const stopAll = sig => { for (const c of RUNNING) stopGroup(c, 'SIGTERM'); say(`\nthe push tier stopped (${sig}): nothing stamped`); process.exit(sig === 'SIGINT' ? 130 : 143); };
// node tools/packages/check.mjs packages/<key> for every package (or the part's keys), k at a time: every folder of
// packages/ that holds a file git knows of (committed, or new and not git-ignored: the tree the tier stamps). A folder
// with none (git-ignored, empty: a local one) is left out with a line saying so, rather than turning the part red on
// that machine alone. None started after the deadline (end)
async function storyRules(root, p, k, end = Infinity, why = '') {
  const t0 = Date.now(), dir = path.join(root, 'packages'), skipped = [];
  let keys = p.keys;
  if (!keys) {
    const known = new Set(gitOut(root, 'ls-files', '--cached', '--others', '--exclude-standard', '--', 'packages/').split('\n').map(f => (/^packages\/([^/]+)\//.exec(f) || [])[1]).filter(Boolean));
    const dirs = fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();
    keys = dirs.filter(d => known.has(d));
    for (const d of dirs.filter(d => !known.has(d))) skipped.push(`(packages/${d} left out: git knows no file in it, git-ignored or empty, so it is not in the tree the tier stamps)`);
  }
  const res = [];
  let next = 0, unrun = 0;
  await Promise.all(Array.from({ length: Math.min(k, keys.length) }, async () => {
    while (next < keys.length) {
      if (Date.now() >= end) { unrun = keys.length - next; next = keys.length; break; }
      const key = keys[next++];
      const r = await runCmd(root, { check: ['tools/packages/check.mjs', `packages/${key}`], timeout: p.timeout || 300 }, end === Infinity ? null : { s: (end - Date.now()) / 1000, why });
      res.push({ key, ...r });
    }
  }));
  const bad = res.filter(r => !r.ok), warns = res.reduce((n, r) => n + (Number((/(\d+) warnings?$/.exec(r.last) || [])[1]) || 0), 0);
  const cut = !!unrun || res.some(r => r.cut);
  // (each failed package's FAIL lines; one that failed without any, a crash or a timeout, by its last line)
  const first = bad.sort((a, b) => a.key.localeCompare(b.key)).flatMap(r => { const L = r.first.filter(l => /^FAIL /.test(l)); return L.length ? L : [`packages/${r.key}: ${r.last}`]; });
  return {
    ok: !bad.length && !cut, s: (Date.now() - t0) / 1000, first: [...first.slice(0, 8), ...skipped], cut,
    last: `${keys.length} package${keys.length === 1 ? '' : 's'}: ${res.length - bad.length} ok, ${bad.length} failed${bad.length ? ` (${bad.map(r => r.key).join(', ')})` : ''}${unrun ? `, ${unrun} not checked: the tier's deadline (${why})` : ''}${warns ? `, ${warns} warning${warns === 1 ? '' : 's'} (node tools/packages/check.mjs packages/<key> prints them)` : ''}`,
  };
}

async function tier(O, parts, table) {
  const print = l => say(l), w = Math.max(...parts.map(p => p.name.length));
  const about = parts.reduce((a, p) => a + (p.s || 0), 0), t0 = Date.now();
  const end = O.deadline > 0 ? t0 + O.deadline * 1000 : Infinity, dl = `${O.deadline} s, --deadline`;
  print(`the push tier (tools/prepush.mjs): ${parts.length} parts, the cheapest first${about ? `, about ${about < 90 ? about + ' s' : Math.round(about / 60) + ' min'} on the cloud machine` : ''}; a line each as it ends${end < Infinity ? `; it stops after ${O.deadline} s` : ''}`);
  print('(a session runs it as a background command and waits with an until-loop: a foreground command is cut at 590 s)');
  let tree0 = null, why = O.part ? `not stamped: ${O.part}, not the whole tier` : O.since !== undefined && O.since !== 'all' ? 'not stamped: the base was given by hand (--since)' : '', cut = false;
  try { tree0 = treeNow(ROOT); } catch (e) { why = why || `not stamped: ${e.message.split('\n')[0]}`; }
  const S = parts.some(p => p.scoped) ? await scopeOf(ROOT, { since: O.since, tree: tree0, table }) : null;
  if (S) for (const l of scopeLines(S)) print(l);
  const res = [];
  for (const p of parts) {
    if (Date.now() >= end) { cut = true; break; }
    const limit = end === Infinity ? null : { s: (end - Date.now()) / 1000, why: dl };
    const r = p.check === 'story-rules' ? await storyRules(ROOT, p, O.k, end, dl) : await runCmd(ROOT, { ...p, check: argsOf(p, S, O.shard) }, limit);
    res.push({ name: p.name, ...r });
    print(`${(r.ok ? 'ok' : 'FAIL').padEnd(4)} ${p.name.padEnd(w)} ${r.s.toFixed(1).padStart(6)} s  ${r.last}`);
    for (const l of r.first.filter(l => l.slice(0, 150) !== r.last.slice(0, 150))) print(`        ${l}`);
    if (r.cut) { cut = true; break; }
    if (!r.ok && !O.all) break;
  }
  const bad = res.filter(r => !r.ok), secs = res.reduce((a, r) => a + r.s, 0), left = parts.slice(res.length).map(p => p.name);
  let tail = `${res.length} part${res.length === 1 ? '' : 's'}: ${res.length - bad.length} ok, ${bad.length} failed (${secs.toFixed(0)} s)`;
  if (cut) {
    tail += `; the tier's deadline (${dl}) passed${left.length ? `: ${left.join(', ')} not run` : ''}`;
    print(`\n${tail}. Not stamped: run it again when the machine is quieter, or with a longer --deadline as a background command.`);
    return 1;
  }
  if (left.length) tail += `; stopped at the first red (--all runs the rest): ${left.join(', ')} not run`;
  if (bad.length) { print(`\n${tail}. Not stamped: a push of this tree is refused until the tier passes.`); return 1; }
  if (!why) {
    try {
      const tree1 = treeNow(ROOT), head = gitOut(ROOT, 'rev-parse', 'HEAD'), headTree = gitOut(ROOT, 'rev-parse', 'HEAD^{tree}');
      if (tree1 !== tree0) why = `not stamped: the files changed while the tier ran (tree ${short(tree0)} at the start, ${short(tree1)} at the end): run it again`;
      else {
        const f = writeStamp(ROOT, tree1, { at: new Date().toISOString(), head, dirty: tree1 !== headTree, table, s: Math.round(secs), ...(S ? { opened: S.all ? 'all' : S.open.map(o => o.key), since: S.since } : {}), parts: Object.fromEntries(res.map(r => [r.name, Math.round(r.s * 10) / 10])) });
        const rel = path.relative(ROOT, f), where = rel.startsWith('..') ? f : rel;
        why = tree1 === headTree ? `stamped HEAD's tree ${short(tree1)} in ${where}: a push of HEAD (${short(head)}) goes through`
          : `stamped the tree as it stands, ${short(tree1)}, in ${where}: uncommitted changes are in it, so a commit of exactly these files goes through (HEAD's own tree did not pass)`;
        if (table) why += ` (with the table ${table}: counted only when PREPUSH_TABLE names it)`;
      }
    } catch (e) { why = `not stamped: ${e.message.split('\n')[0]}`; }
  }
  print(`\n${tail}. ${why[0].toUpperCase()}${why.slice(1)}.`);
  return 0;
}

// the line for one ref, and whether it may go
function hookRef(l, stamps, table, docsDone, remote) {
  const [lref, lsha, rref, rsha] = l.split(/\s+/), name = String(rref || lref || '').replace(/^refs\/(?:heads|tags)\//, '');
  const j = judge(ROOT, { lsha, rsha, stamps, table, remote });
  const at = `${name} (${short(lsha)})`;
  if (j.how === 'delete') return { ok: true, line: `pre-push: ${name}: a deleted ref, nothing to check` };
  if (j.how === 'not a commit') return { ok: true, line: `pre-push: ${at}: not a commit, nothing to check` };
  if (j.how === 'stamp') return { ok: true, line: `pre-push: ${at}: the push tier passed on its tree (${j.at})` };
  if (j.how === 'on a remote') return { ok: true, line: `pre-push: ${at}: every commit is already on ${j.on}` };
  if (j.how === 'same tree') return { ok: true, line: `pre-push: ${at}: its tree is that of ${j.what} (${short(j.base)}): nothing changed` };
  if (unguarded(rref)) return { ok: true, line: `pre-push: ${at}: a working branch, not dev or main: goes up unchecked (the push tier has not passed on its tree)` };
  if (j.how === 'docs') {
    if (!docsDone.has(lsha)) docsDone.set(lsha, docsChecks(ROOT, lsha));
    const d = docsDone.get(lsha), n = j.files.length;
    if (d.ok) return { ok: true, line: `pre-push: ${at}: only docs changed since ${j.what} (${short(j.base)}, ${n} file${n === 1 ? '' : 's'}), and the docs checks pass on it` };
    const red = d.out.split('\n').filter(x => /^FAIL\b/.test(x)).map(x => x.split(/\s+/)[1]);
    return { ok: false, line: `pre-push: ${at} refused: only docs changed, but the docs checks fail on it${red.length ? ` (${red.join(', ')})` : ''}: run node tools/checks.mjs --docs, fix what it says, commit, then push again`, more: firstErrors(d.out) };
  }
  return { ok: false, line: `pre-push: ${at} refused: the push tier has not passed on its tree (${short(j.tree)}): run node tools/prepush.mjs, then push again` };
}

// ---------------------------------------------------------------- the command --
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { values: O, positionals: P } = args({
    tool: 'tools/prepush.mjs', positionals: '<remote> <url> (with --hook)',
    usage: ['node tools/prepush.mjs [--all] [--since <commits|all>] [-j k] [--deadline s]   (a session: as a background command)', 'node tools/prepush.mjs --parts <a,b> [--shard i/n] [...]   (a share of it: GitHub\'s machines)', 'node tools/prepush.mjs --status | --list', 'node tools/prepush.mjs --hook <remote> <url>   (tools/githooks/pre-push; git\'s lines on stdin)'],
    about: ['The push tier: the cheap checks, the story rules over every package, the contract test, every own test without a browser',
      'and the opening tests, cheapest first, the stories opened being those the change reaches (tools/lib/touched.mjs); on a',
      'pass, the tree it checked is stamped for the pre-push hook. Exit 1 when a part is red.'],
    flags: {
      all: { type: 'boolean', help: 'every part, also after a red one' },
      status: { type: 'boolean', help: 'whether the hook would let a push of HEAD to its upstream through; nothing run' },
      list: { type: 'boolean', help: 'the parts and the docs checks; nothing run' },
      since: { type: 'string', value: '<commits|all>', help: 'open the stories changed since the first of these commits (a,b) HEAD holds; all: every story' },
      parts: { type: 'string', value: '<a,b>', help: 'those parts alone (--list names them); nothing stamped' },
      shard: { type: 'string', value: '<i/n>', help: 'that share of the part (2/3), with --parts; nothing stamped' },
      j: { type: 'number', short: 'j', value: '<k>', help: 'the story rules\' packages k at a time (default: the cores, at most 4)' },
      deadline: { type: 'number', value: '<s>', default: 1500, help: 'the whole tier stops after s seconds and stamps nothing (default 1500; 0: none)' },
      table: { type: 'string', value: '<file>', help: 'a module exporting PARTS (the test\'s stubs); counted by the hook only with PREPUSH_TABLE' },
      hook: { type: 'boolean', help: 'the pre-push hook\'s judgement (tools/githooks/pre-push)' },
    },
  });
  if (P.length && !O.hook) { console.log(`tools/prepush.mjs: ${P[0]}: this tool takes no such argument (only --hook takes <remote> <url>)`); process.exit(2); }
  const k = O.j || Math.max(1, Math.min(4, (os.availableParallelism ? os.availableParallelism() : os.cpus().length)));
  const table = O.table ? path.resolve(O.table) : null;
  if (O.hook) {
    let input = '';
    try { input = fs.readFileSync(0, 'utf8'); } catch (e) { /* no stdin: nothing pushed */ }
    const stamps = readStamps(ROOT), want = process.env.PREPUSH_TABLE ? path.resolve(process.env.PREPUSH_TABLE) : null, docsDone = new Map(), remote = P[0] || '';
    let refused = 0;
    for (const l of input.split('\n').map(x => x.trim()).filter(Boolean)) {
      let r;
      try { r = hookRef(l, stamps, want, docsDone, remote); } catch (e) { r = { ok: false, line: `pre-push: refused: ${e.message.split('\n')[0]}` }; }
      if (!r.ok) refused++;
      say(r.line, r.ok ? 1 : 2);
      for (const m of r.more || []) say(`  ${m}`, 2);
    }
    process.exitCode = refused ? 1 : 0;
  } else if (O.list) {
    const parts = table ? (await import(pathToFileURL(table).href)).PARTS : PARTS;
    console.log(`the push tier, in this order (${table || 'tools/prepush.mjs'}):`);
    for (const p of parts) console.log(`  ${p.name.padEnd(12)} ~${String(p.s ?? '?').padStart(3)} s  ${p.what || ''}`);
    const { CHECKS } = await import('./lib/manifest.mjs');
    console.log(`the docs checks (node tools/checks.mjs --docs), for a push that changes only docs (a file under docs/, a .md file at the top but none the app serves, architecture.html): ${CHECKS.filter(r => r.check && r.readsDocs).map(r => r.name).join(', ')}`);
  } else if (O.status) {
    const head = gitOut(ROOT, 'rev-parse', 'HEAD'), up = git(ROOT, ['rev-parse', '--verify', '--quiet', '@{u}']);
    const rsha = up.status === 0 ? up.stdout.trim() : '0'.repeat(40), name = up.status === 0 ? gitOut(ROOT, 'rev-parse', '--abbrev-ref', '@{u}') : 'a new branch';
    const remote = remoteOf(ROOT);   // (whose dev and main count as checked)
    const j = judge(ROOT, { lsha: head, rsha, stamps: readStamps(ROOT), table: process.env.PREPUSH_TABLE ? path.resolve(process.env.PREPUSH_TABLE) : null, remote });
    const says = {
      stamp: `goes through: the push tier passed on HEAD's tree (${j.at})`,
      'on a remote': `goes through: every commit is already on ${j.on}`,
      'same tree': j.base ? `goes through: its tree is that of ${j.what} (${short(j.base)})` : '',
      docs: j.base ? `goes through if the docs checks pass: only docs changed since ${j.what} (${short(j.base)}); the hook runs them (a few seconds)` : '',
      none: `refused: the push tier has not passed on HEAD's tree (${short(j.tree)}): run node tools/prepush.mjs`,
    };
    // (where a push would go: the branch's upstream, else a branch of the same name)
    const ref = git(ROOT, ['rev-parse', '--symbolic-full-name', '@{u}']).stdout.trim().replace(/^refs\/remotes\/[^/]+\//, 'refs/heads/') || git(ROOT, ['symbolic-ref', '-q', 'HEAD']).stdout.trim();
    const open = !j.ok && unguarded(ref);
    say(`a push of HEAD (${short(head)}) to ${name} ${open ? `goes through unchecked: a working branch, not dev or main (the push tier has not passed on HEAD's tree, ${short(j.tree)})` : says[j.how] || j.how}`);
    process.exitCode = j.ok || open ? 0 : 1;
  } else {
    let parts = table ? (await import(pathToFileURL(table).href)).PARTS : PARTS;
    const refuse = l => { say(`tools/prepush.mjs: ${l}`); process.exit(2); };
    if (O.parts) {
      const want = O.parts.split(',').map(x => x.trim()).filter(Boolean), no = want.filter(n => !parts.some(p => p.name === n));
      if (no.length || !want.length) refuse(`--parts ${O.parts}: no part ${no.join(', ')} (${parts.map(p => p.name).join(', ')})`);
      parts = parts.filter(p => want.includes(p.name));
    }
    if (O.shard) {
      const { shardOf } = await import('./lib/touched.mjs'), whole = parts.filter(p => !p.shards).map(p => p.name);
      if (!shardOf(O.shard)) refuse(`--shard ${O.shard}: give it as i/n, 2/3`);
      if (whole.length) refuse(`--shard: ${whole.join(', ')} cannot be shared out: name the part with --parts`);
    }
    const part = [O.parts && `--parts ${O.parts}`, O.shard && `--shard ${O.shard}`].filter(Boolean).join(' ');
    for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => stopAll(s));
    process.exitCode = await tier({ all: O.all, k, deadline: O.deadline, since: O.since, shard: O.shard, part }, parts, table);
  }
}
