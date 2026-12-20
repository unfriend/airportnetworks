// The push tier and its git hook (the second modularity review, row 3; plan row MR2): one command run before a push,
// a few minutes on the cloud machine, and the pre-push hook that stops a push the tier has not passed.
//   node tools/prepush.mjs           the tier: its parts in order, cheapest first, a line each as it ends (its seconds
//                                    and the tool's last line), then the total; it stops at the first red part. Exit 0
//                                    when every part is green, 1 when one is red. On a pass it stamps the tree it
//                                    checked: the files as they stand (uncommitted changes and new files in,
//                                    git-ignored ones out), so a commit of exactly these files goes through. The
//                                    stamp goes into prepush.json in the repository's own git folder (.git/, shared by
//                                    its worktrees): nothing in the tree changes. A tree that changed while the tier
//                                    ran is not stamped
//   node tools/prepush.mjs --all     every part, also after a red one (a red run stamps nothing)
//   node tools/prepush.mjs --status  whether the hook would let a push of HEAD to its upstream through; nothing run
//   node tools/prepush.mjs --list    the parts and the docs checks; nothing run
//   -j k            the story rules' packages k at a time (default: the cores, at most 4)
//   --table <file>  a module exporting PARTS in place of the parts below (the test's stubs). Its stamps say so, and
//                   the hook counts them only when the environment's PREPUSH_TABLE names the same file: a run of stubs
//                   never lets a real push through
// The parts (PARTS): the cheap checks (node tools/checks.mjs); the story rules over every package (node
// tools/packages/check.mjs packages/<key> for each folder of packages/, without --load or --build: story.json field by
// field, the folder's key, main.js registering it, the code rules read off the program that runs, the shared state's
// COLLAB_V, the sizes; a main.js its sources do not build is the cheap checks' stories row); the contract test (node
// tools/spec/contract.mjs: the names on the page as served, headless Chromium); every own test without a browser (node
// tools/test-own.mjs --no-browser -j 2).
// The hook: tools/githooks/pre-push runs node tools/prepush.mjs --hook <remote> <url>, git's lines on its stdin (local
// ref, local commit, remote ref, remote commit). Each ref pushed goes through when
//   1. the tier passed on the pushed commit's tree (a stamp), or
//   2. every commit it brings is already on a remote (refs/remotes/*), or
//   3. its tree is a base's (below): nothing changed, or
//   4. it changes only docs (DOCS: a file under docs/, a .md file at the top, architecture.html) since a base: the
//      remote branch's commit, a pushed commit whose tree passed, or a commit on a remote where the new ones start;
//      and the docs checks (node tools/checks.mjs --docs: the rows of tools/lib/manifest.mjs that read a doc) pass on
//      the pushed commit, its files written from git into a temporary folder (a few seconds), so uncommitted files
//      never decide;
// else it is refused with a line saying what to run. A deleted ref goes through. git push --no-verify skips the hook:
// the owner's call, never a session's (docs/agents/testing.md, "When the suites run").
// Node built-ins only (the hook imports nothing of the tree but tools/lib/args.mjs, so a broken tool cannot stop a
// docs-only push); Linux, macOS and Git for Windows.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { args, say } from './lib/args.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const STAMP = 'prepush.json', KEEP = 50, ZERO = /^0+$/;

// ---- the parts, cheapest first: check is [file, ...args] run with node from the root, or 'story-rules' (below); s about
// how many seconds on the cloud machine (20 December 2026, 4 cores); timeout in seconds (a session's command is cut at 590)
export const PARTS = [
  { name: 'checks', what: 'the cheap checks: the builds\', the release\'s and the docs\' --check, node --check of the changed scripts (node tools/checks.mjs)', check: ['tools/checks.mjs'], s: 30, timeout: 300 },
  { name: 'story-rules', what: 'every package against the story rules (node tools/packages/check.mjs packages/<key>, without --load or --build)', check: 'story-rules', s: 15, timeout: 300 },
  { name: 'contract', what: 'the names the stories and tools rely on, on the page as served (node tools/spec/contract.mjs, headless Chromium)', check: ['tools/spec/contract.mjs'], s: 15, timeout: 300 },
  { name: 'own', what: 'every story\'s and tool\'s own tests without a browser, two at a time (node tools/test-own.mjs --no-browser -j 2)', check: ['tools/test-own.mjs', '--no-browser', '-j', '2'], s: 160, timeout: 590 },
];
// a path a docs-only push may change: under docs/, a .md file at the top (AGENTS.md, CLAUDE.md, HANDOVER.md, README.md,
// NOTICE.md), or architecture.html (the public page written from the docs and the maps; the docs check arch holds it).
// Nothing else, not even a .md file elsewhere: tools/packages/SPEC.md is read by check.mjs and the scan,
// tools/engine/SPEC.md holds built tables, a package's files are the package's, whatsnew.json is the shell's
export const DOCS = f => /^docs\//.test(f) || /^[^/]+\.md$/.test(f) || f === 'architecture.html';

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
function writeStamp(root, tree, entry) {
  const f = stampFile(root), trees = { ...readStamps(root), [tree]: entry };
  const keep = Object.entries(trees).sort((a, b) => String(b[1].at).localeCompare(String(a[1].at))).slice(0, KEEP);
  const about = 'Trees that passed the push tier (node tools/prepush.mjs), read by its pre-push hook (tools/githooks/pre-push); written by the tier only.';
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({ about, trees: Object.fromEntries(keep) }, null, 1) + '\n');
  fs.renameSync(tmp, f);
  return f;
}
// a stamp counts when it was made with the table the hook is told of (none: the real parts)
const fits = (e, table) => !!e && (e.table || null) === (table || null);

// ---- the hook's judgement of one ref: { ok, how, ... }; how: delete, not a commit, stamp, on a remote, same tree (as a
// base's: nothing changed), docs (ok then waits for the docs checks: the caller runs them), or none
export function judge(root, { lsha, rsha, stamps, table }) {
  if (ZERO.test(lsha)) return { ok: true, how: 'delete' };
  let tree;
  try { tree = gitOut(root, 'rev-parse', '--verify', '--quiet', `${lsha}^{tree}`); } catch (e) { return { ok: true, how: 'not a commit' }; }
  if (fits(stamps[tree], table)) return { ok: true, how: 'stamp', tree, at: stamps[tree].at };
  const known = !ZERO.test(rsha || '0') && git(root, ['cat-file', '-e', `${rsha}^{commit}`]).status === 0;
  const not = ['--not', ...(known ? [rsha] : []), '--remotes'];
  const fresh = gitOut(root, 'log', '--format=%H %T', '--max-count=501', lsha, ...not).split('\n').filter(Boolean).map(l => l.split(' '));
  if (!fresh.length) return { ok: true, how: 'on a remote', tree };
  // the bases, in this order: the remote branch's commit, the pushed commits whose tree passed (the newest first), and
  // the commits on a remote where the new ones start
  const bases = [];
  if (known) bases.push([rsha, 'the remote branch']);
  for (const [c, t] of fresh) if (fits(stamps[t], table) && bases.length < 6) bases.push([c, 'a commit whose tree passed the tier']);
  if (fresh.length <= 500) {
    for (const l of gitOut(root, 'rev-list', '--boundary', lsha, ...not).split('\n')) if (l.startsWith('-') && bases.length < 10) bases.push([l.slice(1), 'a commit on a remote']);
  }
  for (const [base, what] of bases) {
    const files = gitOut(root, 'diff', '--name-only', '--no-renames', base, lsha).split('\n').filter(Boolean);
    if (!files.length) return { ok: true, how: 'same tree', tree, base, what };
    if (files.every(DOCS)) return { ok: true, how: 'docs', tree, base, what, files };
  }
  return { ok: false, how: 'none', tree, n: fresh.length };
}
// the docs checks on a commit: its files written from git into a temporary folder, node tools/checks.mjs --docs there
// (that commit's own table), the folder removed. { ok, out }
export function docsChecks(root, sha) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prepush-docs-')), copy = path.join(tmp, 'tree');
  try {
    const env = ownEnv({ GIT_INDEX_FILE: path.join(tmp, 'index') });
    for (const a of [['read-tree', sha], ['checkout-index', '--all', '--force', `--prefix=${copy.split(path.sep).join('/')}/`]]) {
      const r = git(root, a, env);
      if (r.status !== 0) return { ok: false, out: `git ${a[0]} of ${short(sha)} failed: ${String(r.stderr).trim().split('\n')[0]}` };
    }
    const tool = path.join(copy, 'tools', 'checks.mjs');
    if (!fs.existsSync(tool)) return { ok: false, out: `${short(sha)} has no tools/checks.mjs` };
    const r = spawnSync(process.execPath, [tool, '--docs'], { cwd: copy, encoding: 'utf8', maxBuffer: 1 << 26, env: ownEnv(), timeout: 120000 });
    return { ok: r.status === 0, out: String(r.stdout || '') + String(r.stderr || '') + (r.error ? String(r.error.message) : '') };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// ---- the tier's parts
const lastLine = out => (out.split('\n').map(l => l.trim()).filter(Boolean).pop() || '').slice(0, 160);
const firstErrors = out => {
  const L = out.split('\n').map(l => l.trimEnd()).filter(Boolean);
  const bad = L.filter(l => /\bFAIL\b|\bTIME\b|Error\b|out of date|out of step|not current|failed\b/i.test(l) && !/\b0 failed\b/.test(l));
  return (bad.length ? bad : L.slice(-3)).slice(0, 6).map(l => l.slice(0, 200));
};
const runCmd = (root, p) => new Promise(res => {
  const [f, ...a] = p.check, t0 = Date.now();
  const c = spawn(process.execPath, [f.startsWith('-') ? f : path.join(root, f), ...a], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', over = false;
  c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; });
  const timer = setTimeout(() => { over = true; c.kill('SIGTERM'); }, (p.timeout || 300) * 1000);
  c.on('close', code => {
    clearTimeout(timer);
    res({ ok: code === 0 && !over, s: (Date.now() - t0) / 1000, last: over ? `over ${p.timeout || 300} s: stopped` : lastLine(out) || `(no output, exit ${code})`, first: code === 0 && !over ? [] : firstErrors(out) });
  });
});
// node tools/packages/check.mjs packages/<key> for every folder of packages/ (or the part's keys), k at a time
async function storyRules(root, p, k) {
  const t0 = Date.now(), dir = path.join(root, 'packages');
  const keys = p.keys || fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();
  const res = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(k, keys.length) }, async () => {
    while (next < keys.length) {
      const key = keys[next++];
      const r = await runCmd(root, { check: ['tools/packages/check.mjs', `packages/${key}`], timeout: p.timeout || 300 });
      res.push({ key, ...r });
    }
  }));
  const bad = res.filter(r => !r.ok), warns = res.reduce((n, r) => n + (Number((/(\d+) warnings?$/.exec(r.last) || [])[1]) || 0), 0);
  // (each failed package's FAIL lines; one that failed without any, a crash or a timeout, by its last line)
  const first = bad.sort((a, b) => a.key.localeCompare(b.key)).flatMap(r => { const L = r.first.filter(l => /^FAIL /.test(l)); return L.length ? L : [`packages/${r.key}: ${r.last}`]; });
  return {
    ok: !bad.length, s: (Date.now() - t0) / 1000, first: first.slice(0, 8),
    last: `${keys.length} package${keys.length === 1 ? '' : 's'}: ${keys.length - bad.length} ok, ${bad.length} failed${bad.length ? ` (${bad.map(r => r.key).join(', ')})` : ''}${warns ? `, ${warns} warning${warns === 1 ? '' : 's'} (node tools/packages/check.mjs packages/<key> prints them)` : ''}`,
  };
}

async function tier(O, parts, table) {
  const print = l => say(l), w = Math.max(...parts.map(p => p.name.length));
  const about = parts.reduce((a, p) => a + (p.s || 0), 0);
  print(`the push tier (tools/prepush.mjs): ${parts.length} parts, the cheapest first${about ? `, about ${about < 90 ? about + ' s' : Math.round(about / 60) + ' min'} on the cloud machine` : ''}; a line each as it ends`);
  let tree0 = null, why = '';
  try { tree0 = treeNow(ROOT); } catch (e) { why = `not stamped: ${e.message.split('\n')[0]}`; }
  const res = [];
  for (const p of parts) {
    const r = p.check === 'story-rules' ? await storyRules(ROOT, p, O.k) : await runCmd(ROOT, p);
    res.push({ name: p.name, ...r });
    print(`${(r.ok ? 'ok' : 'FAIL').padEnd(4)} ${p.name.padEnd(w)} ${r.s.toFixed(1).padStart(6)} s  ${r.last}`);
    for (const l of r.first.filter(l => l.slice(0, 150) !== r.last.slice(0, 150))) print(`        ${l}`);
    if (!r.ok && !O.all) break;
  }
  const bad = res.filter(r => !r.ok), secs = res.reduce((a, r) => a + r.s, 0), left = parts.slice(res.length).map(p => p.name);
  let tail = `${res.length} part${res.length === 1 ? '' : 's'}: ${res.length - bad.length} ok, ${bad.length} failed (${secs.toFixed(0)} s)`;
  if (left.length) tail += `; stopped at the first red (--all runs the rest): ${left.join(', ')} not run`;
  if (bad.length) { print(`\n${tail}. Not stamped: a push of this tree is refused until the tier passes.`); return 1; }
  if (!why) {
    try {
      const tree1 = treeNow(ROOT), head = gitOut(ROOT, 'rev-parse', 'HEAD'), headTree = gitOut(ROOT, 'rev-parse', 'HEAD^{tree}');
      if (tree1 !== tree0) why = `not stamped: the files changed while the tier ran (tree ${short(tree0)} at the start, ${short(tree1)} at the end): run it again`;
      else {
        const f = writeStamp(ROOT, tree1, { at: new Date().toISOString(), head, dirty: tree1 !== headTree, table, s: Math.round(secs), parts: Object.fromEntries(res.map(r => [r.name, Math.round(r.s * 10) / 10])) });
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
function hookRef(l, stamps, table, docsDone) {
  const [lref, lsha, rref, rsha] = l.split(/\s+/), name = String(rref || lref || '').replace(/^refs\/(?:heads|tags)\//, '');
  const j = judge(ROOT, { lsha, rsha, stamps, table });
  const at = `${name} (${short(lsha)})`;
  if (j.how === 'delete') return { ok: true, line: `pre-push: ${name}: a deleted ref, nothing to check` };
  if (j.how === 'not a commit') return { ok: true, line: `pre-push: ${at}: not a commit, nothing to check` };
  if (j.how === 'stamp') return { ok: true, line: `pre-push: ${at}: the push tier passed on its tree (${j.at})` };
  if (j.how === 'on a remote') return { ok: true, line: `pre-push: ${at}: every commit is already on a remote` };
  if (j.how === 'same tree') return { ok: true, line: `pre-push: ${at}: its tree is that of ${j.what} (${short(j.base)}): nothing changed` };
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
    usage: ['node tools/prepush.mjs [--all] [-j k]', 'node tools/prepush.mjs --status | --list', 'node tools/prepush.mjs --hook <remote> <url>   (tools/githooks/pre-push; git\'s lines on stdin)'],
    about: ['The push tier: the cheap checks, the story rules over every package, the contract test and every own test without a',
      'browser, cheapest first; on a pass, the tree it checked is stamped for the pre-push hook. Exit 1 when a part is red.'],
    flags: {
      all: { type: 'boolean', help: 'every part, also after a red one' },
      status: { type: 'boolean', help: 'whether the hook would let a push of HEAD to its upstream through; nothing run' },
      list: { type: 'boolean', help: 'the parts and the docs checks; nothing run' },
      j: { type: 'number', short: 'j', value: '<k>', help: 'the story rules\' packages k at a time (default: the cores, at most 4)' },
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
    const stamps = readStamps(ROOT), want = process.env.PREPUSH_TABLE ? path.resolve(process.env.PREPUSH_TABLE) : null, docsDone = new Map();
    let refused = 0;
    for (const l of input.split('\n').map(x => x.trim()).filter(Boolean)) {
      let r;
      try { r = hookRef(l, stamps, want, docsDone); } catch (e) { r = { ok: false, line: `pre-push: refused: ${e.message.split('\n')[0]}` }; }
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
    console.log(`the docs checks (node tools/checks.mjs --docs), for a push that changes only docs (a file under docs/, a .md file at the top, architecture.html): ${CHECKS.filter(r => r.check && r.readsDocs).map(r => r.name).join(', ')}`);
  } else if (O.status) {
    const head = gitOut(ROOT, 'rev-parse', 'HEAD'), up = git(ROOT, ['rev-parse', '--verify', '--quiet', '@{u}']);
    const rsha = up.status === 0 ? up.stdout.trim() : '0'.repeat(40), name = up.status === 0 ? gitOut(ROOT, 'rev-parse', '--abbrev-ref', '@{u}') : 'a new branch';
    const j = judge(ROOT, { lsha: head, rsha, stamps: readStamps(ROOT), table: process.env.PREPUSH_TABLE ? path.resolve(process.env.PREPUSH_TABLE) : null });
    const says = {
      stamp: `goes through: the push tier passed on HEAD's tree (${j.at})`,
      'on a remote': 'goes through: every commit is already on a remote',
      'same tree': j.base ? `goes through: its tree is that of ${j.what} (${short(j.base)})` : '',
      docs: j.base ? `goes through if the docs checks pass: only docs changed since ${j.what} (${short(j.base)}); the hook runs them (a few seconds)` : '',
      none: `refused: the push tier has not passed on HEAD's tree (${short(j.tree)}): run node tools/prepush.mjs`,
    };
    say(`a push of HEAD (${short(head)}) to ${name} ${says[j.how] || j.how}`);
    process.exitCode = j.ok ? 0 : 1;
  } else {
    const parts = table ? (await import(pathToFileURL(table).href)).PARTS : PARTS;
    process.exitCode = await tier({ all: O.all, k }, parts, table);
  }
}
