// The guard's test (plan row RP): feeds .claude/hooks/guard.mjs the JSON a Bash call sends, for every refused, warned
// and allowed form (quoting, env prefixes, wrappers, bash -c, subshells, pipes, heredocs), in both modes, and checks
// the exit code, the output and the log line (never the whole command, never a secret). The mode comes from
// GUARD_MODE here, the log goes to a temporary file (GUARD_LOG): the committed guard-mode is only read, never changed.
// The checkout and push cases run in temporary git repositories in a new folder under GUARD_TMP (or the system's
// temporary folder; GUARD_TMP must lie inside it), which the test leaves in place: it deletes nothing (CLAUDE.md, "No
// approval prompts"), and the system or the container's end clears it.
//   node .claude/hooks/test-guard.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const GUARD = path.join(HERE, 'guard.mjs');
const TMP_ROOT = path.resolve(process.env.GUARD_TMP || os.tmpdir());
const SAFE = [...new Set([os.tmpdir(), '/tmp'].map((x) => path.resolve(x)))];
if (!SAFE.some((r) => TMP_ROOT === r || TMP_ROOT.startsWith(r + path.sep))) {
  console.log(`GUARD_TMP must lie inside ${SAFE.join(' or ')}: ${TMP_ROOT}`);
  process.exit(2);
}
const TMP = fs.mkdtempSync(path.join(TMP_ROOT, 'guard-test-'));
const LOG = path.join(TMP, 'guard-log.jsonl');

let passed = 0, failed = 0;
const ok = (cond, what) => { if (cond) passed++; else { failed++; console.log('FAIL ' + what); } };

const git = (dir, ...args) => {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-C', dir, ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
  return r.stdout;
};
// a repository on branch `branch` with a.txt, b.txt and sub/c.txt committed
const repo = (name, branch) => {
  const d = path.join(TMP, name);
  fs.mkdirSync(path.join(d, 'sub'), { recursive: true });
  git(d, 'init', '-q');
  git(d, 'symbolic-ref', 'HEAD', 'refs/heads/' + branch);
  for (const f of ['a.txt', 'b.txt', 'sub/c.txt']) fs.writeFileSync(path.join(d, f), f + '\n');
  git(d, 'add', '-A');
  git(d, 'commit', '-q', '-m', 'one');
  return d;
};
const A = repo('repo-dev', 'dev'); // a.txt gets uncommitted changes below
const B = repo('repo-feature', 'feature'); // clean, on a branch other than dev
fs.appendFileSync(path.join(A, 'a.txt'), 'work in progress\n');

// One call of the hook: { code, out, err, line } (line: the log line it wrote, parsed).
function call(input, env = {}, guard = GUARD) {
  const before = fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').length : 0;
  const r = spawnSync(process.execPath, [guard], {
    input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8', timeout: 10000,
    env: { ...process.env, GUARD_LOG: LOG, CLAUDE_PROJECT_DIR: REPO, ...env },
  });
  const text = fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').slice(before).trim() : '';
  let line = null;
  try { line = text ? JSON.parse(text.split('\n').pop()) : null; } catch {}
  return { code: r.status, out: r.stdout || '', err: r.stderr || '', line, raw: text };
}
const bash = (command, o = {}) => ({
  session_id: 'test-session', transcript_path: '/x/t.jsonl', cwd: o.cwd || REPO, permission_mode: 'auto',
  hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_use_id: 'toolu_test',
  tool_input: { command, description: 'test', ...(o.bg ? { run_in_background: true } : {}) },
  ...(o.agent ? { agent_id: 'a123', agent_type: 'general-purpose' } : {}),
});

// [command, verdict, rule (optional), options (optional)]
const REFUSE = [
  ['rm -rf /tmp/x', 'rm'], ['rm file', 'rm'], ['/bin/rm x', 'rm'], ['\\rm x', 'rm'], ['"rm" x', 'rm'], ['unlink f', 'rm'],
  ['A=1 B=2 rm x', 'rm'], ['timeout 10 rm x', 'rm'], ['env FOO=1 rm x', 'rm'], ['nice -n 5 rm x', 'rm'], ['command rm x', 'rm'],
  ['sudo -u root rm x', 'rm'], ['nohup rm x', 'rm'], ['exec rm x', 'rm'], ['bash -c "rm -rf x"', 'rm'], ["sh -c 'cd x && rm y'", 'rm'],
  ['bash -lc "echo hi; rm x"', 'rm'], ['timeout 590 bash -c "rm x"', 'rm'], ['echo $(rm x)', 'rm'], ['echo "$(rm x)"', 'rm'],
  ['echo `rm x`', 'rm'], ['(cd /tmp && rm x)', 'rm'], ['{ rm x; }', 'rm'], ['ls | xargs rm', 'rm'], ['ls | xargs -I {} rm {}', 'rm'],
  ["find . -name '*.tmp' -exec rm {} \\;", 'rm'], ['eval "rm x"', 'rm'], ['true && rm x', 'rm'], ['false || rm x', 'rm'],
  ['echo a; rm x', 'rm'], ['ls & rm x', 'rm'], ['echo a\nrm x', 'rm'], ['if true; then rm x; fi', 'rm'],
  ['for f in a b; do rm $f; done', 'rm'], ['cat <<EOF\nbody\nEOF\nrm x', 'rm'], ['echo ok 2>&1 | rm -f x', 'rm'],
  ['git clean -fdx', 'git-clean'], ['git clean -f', 'git-clean'], ['git clean -nf', 'git-clean'], ['git clean -n --force', 'git-clean'],
  ['git reset --hard', 'reset-hard'], ['git reset --hard origin/dev', 'reset-hard'], ['git -C x reset --hard HEAD', 'reset-hard'],
  ['git push --force origin dev', 'push-force'], ['git push -f origin dev', 'push-force'], ['git push --force-with-lease origin dev', 'push-force'],
  ['git push --force-with-lease=dev:abc origin dev', 'push-force'], ['git push origin +dev', 'push-force'], ['git push -uf origin dev', 'push-force'],
  ['git push origin wip/x', 'push-branch'], ['git push origin HEAD:refs/heads/x', 'push-branch'],
  ['git push origin abc1234:refs/heads/wip/rest', 'push-branch'], ['git push origin dev relay-stories', 'push-branch'],
  ['git push origin refs/notes/x', 'push-branch'], ['git push --all origin', 'push-branch'], ['git push --mirror origin', 'push-branch'],
  ['git push origin :dev', 'push-delete'], ['git push --delete origin x', 'push-delete'], ['git push -d origin x', 'push-delete'],
  ['git push', 'push-branch', { cwd: B }], ['git push origin', 'push-branch', { cwd: B }], ['git push -u origin HEAD', 'push-branch', { cwd: B }],
  ['git -C ' + B + ' push', 'push-branch', { cwd: A }], ['cd ' + B + ' && git push', 'push-branch', { cwd: A }],
  ['git branch -D x', 'branch-D'], ['git branch --delete --force x', 'branch-D'], ['git branch -d -f x', 'branch-D'], ['git branch -df x', 'branch-D'],
  ['git worktree remove --force .claude/worktrees/x', 'worktree-force'], ['git worktree remove -f x', 'worktree-force'],
  ['git stash', 'stash'], ['git stash list', 'stash'], ['git stash pop', 'stash'], ['git -C x stash push -m y', 'stash'],
  ['git checkout -- a.txt', 'checkout-dirty', { cwd: A }], ['git checkout a.txt', 'checkout-dirty', { cwd: A }],
  ['git checkout -- .', 'checkout-dirty', { cwd: A }], ['git checkout HEAD -- a.txt', 'checkout-dirty', { cwd: A }],
  ['git restore a.txt', 'checkout-dirty', { cwd: A }], ['git restore --worktree a.txt', 'checkout-dirty', { cwd: A }],
  ['git restore --staged --worktree a.txt', 'checkout-dirty', { cwd: A }], ['git restore .', 'checkout-dirty', { cwd: A }],
  ['git -C ' + A + ' checkout -- a.txt', 'checkout-dirty', { cwd: TMP }], ['cd ' + A + ' && git restore a.txt', 'checkout-dirty', { cwd: TMP }],
  ['git checkout -f dev', 'checkout-force', { cwd: A }], ['git switch --discard-changes dev', 'checkout-force', { cwd: A }],
  ['kill 123', 'kill'], ['kill -9 123', 'kill'], ['pkill -f node', 'kill'], ['killall node', 'kill'], ['timeout 5 kill 1', 'kill'],
  ['node tools/bench/bench.mjs cancel abc', 'bench-cancel'], ['NODE_USE_ENV_PROXY=1 node tools/bench/bench.mjs cancel x', 'bench-cancel'],
  ['cd tools/bench && node bench.mjs cancel x', 'bench-cancel'], ['timeout 60 node ./tools/bench/bench.mjs cancel x', 'bench-cancel'],
  ['git commit -m "x" && rm y', 'rm'], ['echo "a" | sh -c "kill 1"', 'kill'],
  // a flag before bench.mjs's command (review finding: --hs is on every job now)
  ['node tools/bench/bench.mjs --hs q3x cancel 3', 'bench-cancel'], ['node tools/bench/bench.mjs --json --hs q3x cancel 3', 'bench-cancel'],
  // a case's patterns are not commands, its bodies are
  ['case $x in a) rm y;; esac', 'rm'], ['case $x in a) echo ok ;; b) kill 1 ;; esac', 'kill'], ['echo $(case $x in a) echo b;; esac) && rm z', 'rm'],
  // function bodies, a shell fed a script, trap, more wrappers, a variable as the command, shred, mv onto /dev/null
  ['f() { rm x; }; f', 'rm'], ['function f { kill 1; }; f', 'kill'], ['function f() { rm x; }', 'rm'], ['f () { rm x; }', 'rm'],
  ['echo "rm x" | sh', 'rm'], ["printf 'rm %s\\n' x | bash", 'rm'], ['bash <<< "rm x"', 'rm'], ['sh <<EOF\nrm x\nEOF', 'rm'],
  ['cat <<EOF | sh\nkill 1\nEOF', 'kill'], ["echo 'rm x' | bash -s", 'rm'], ["find . -exec sh -c 'rm {}' \\;", 'rm'], ["trap 'rm x' EXIT", 'rm'],
  ['ionice -c 3 rm x', 'rm'], ['setsid rm x', 'rm'], ['flock /tmp/l rm x', 'rm'], ['flock -w 5 /tmp/l -c "rm x"', 'rm'],
  ['busybox rm x', 'rm'], ['watch -n 5 rm x', 'rm'], ['a=rm; $a x', 'rm'], ['g=rm; ${g} -rf x', 'rm'], ['shred -u x', 'rm'], ['mv x /dev/null', 'rm'],
  // an unquoted heredoc's $( ) and backticks run
  ['git commit -F - <<EOF\n$(rm x)\nEOF', 'rm'], ['cat <<EOF\n`kill 1`\nEOF', 'kill'],
  // a refspec pattern, and the current branch by substitution when it is not dev
  ["git push origin 'refs/heads/*:refs/heads/*'", 'push-branch'], ['git push origin $(git branch --show-current)', 'push-branch', { cwd: B }],
].map(([c, rule, o]) => [c, 'refuse', rule, o]);

const WARN = [
  ['sleep 5', 'sleep'], ['sleep 5 && echo hi', 'sleep'], ['until test -f x; do sleep 5; done', 'sleep'], ['bash -c "sleep 3"', 'sleep'],
  ['node tools/smoke-all.mjs --blocks', 'smoke-blocks'], ['node tools/smoke-all.mjs --blocks --logs /tmp/x', 'smoke-blocks'],
  ['node tools/smoke-all.mjs --block takes', 'smoke-blocks'], ['node tools/smoke-all.mjs http://x/ --blocks=', 'smoke-blocks'],
  ['grep -rn foo .', 'grep-root'], ['grep -rn foo', 'grep-root'], ['grep -rn foo ' + REPO, 'grep-root'], ['grep -R -e foo ./', 'grep-root'],
  ['grep --recursive foo .', 'grep-root'], ['rg foo', 'grep-root'], ['rg -n foo .', 'grep-root'], ['rg -n -g "*.js" foo', 'grep-root'],
  ['grep -rn foo .claude/worktrees/rest', 'grep-root'], ['cd ' + REPO + ' && grep -rln foo .', 'grep-root', { cwd: TMP }],
  ['node tools/release.mjs --check | tail -1 && git push origin dev', 'pipe-chain'],
  ['git merge --ff-only x | tail -1 && node tools/release.mjs && git push origin dev', 'pipe-chain'],
  ['git fetch origin dev 2>&1 | tail -2 && git merge origin/dev', 'pipe-chain'],
  ['git rev-parse --short HEAD origin/dev', 'revparse-two'], ['git rev-parse --short=8 A B', 'revparse-two'],
  ['find . -name x -delete', 'find-delete'], ['rmdir x', 'rmdir'],
  ['git rev-parse --short HEAD HEAD~1 --', 'revparse-two'], // fails like the form without -- ("Needed a single revision")
  ["sed 's/^/rm /' list.txt | sh", 'shell-stdin'], ['git push --tags', 'push-tags'], ['git push origin dev --tags', 'push-tags'],
  ['git push origin $branch', 'push-var'], ['git push origin "$@"', 'push-var'], ['git push origin HEAD:`cat b.txt`', 'push-var'],
  ['git branch -f dev abc', 'ref-drop'], ['git update-ref -d refs/heads/x', 'ref-drop'], ['git reflog expire --expire=now --all', 'ref-drop'],
  ['git gc --prune=now', 'ref-drop'], ['git prune', 'ref-drop'],
].map(([c, rule, o]) => [c, 'warn', rule, o]);

const COMMIT = "git commit -m \"$(cat <<'EOF'\nRules files split, step 1 (RP): don't rm -rf, kill or git stash (a) `rm` b)\n\nCo-Authored-By: x\nEOF\n)\"";
const PASS = [
  ['git rm file'], ['git rm -r --cached x'], ['git branch -d x'], ['git branch --delete x'], ['git worktree remove .claude/worktrees/x'],
  ['git checkout -- b.txt', { cwd: A }], ['git checkout dev', { cwd: A }], ['git checkout -b newbranch', { cwd: A }],
  ['git checkout HEAD -- sub/c.txt', { cwd: A }], ['cd sub && git checkout -- c.txt', { cwd: A }], ['git checkout -', { cwd: A }],
  ['git restore b.txt', { cwd: A }], ['git restore --staged a.txt', { cwd: A }], ['git checkout -f dev', { cwd: B }],
  ['git switch feature', { cwd: B }], ['git checkout feature', { cwd: B }],
  ['timeout -k 20 590 node tools/collab.mjs'], ['timeout -k 20 590 node tools/collab.mjs --only same'],
  ['git commit -m "... rm -rf ... kill ..."'], ["git commit -m 'stop: kill, pkill, git stash, rm -rf'"], [COMMIT],
  ['git commit -F - <<EOF\nrm -rf x\nkill 1\nEOF'], ["cat <<'EOF' > /dev/null\nrm -rf x\nkill 1\n$(rm y)\nEOF"],
  ['cat <<-EOF\n\trm x\n\tEOF\necho done'],
  ['git push origin dev'], ['git push -u origin dev'], ['git push origin main'], ['git push origin dev:dev'],
  ['git push origin HEAD:dev'], ['git push origin HEAD:refs/heads/dev'], ['git push origin abc1234:refs/heads/dev'],
  ['git push', { cwd: A }], ['git push -u origin HEAD', { cwd: A }], ['git push --dry-run --force origin x'],
  ['git -C ' + A + ' push', { cwd: B }],
  ['node -e "setTimeout(()=>{},5000)"'], ['node -e "require(\'fs\').existsSync(\'rm\')"'],
  ['echo "rm -rf /"'], ["echo 'rm -rf /'"], ['echo rm kill'], ['printf "%s\\n" "kill -9 1"'], ['git log --grep="rm -rf"'],
  ['grep -n "kill" AGENTS.md'], ['ps aux | grep kill'], ['command -v rm'], ['which rm'], ['type kill'],
  ['ls -la'], ['git status --short'], ['git reset HEAD a.txt'], ['git reset --soft HEAD~1'],
  ['timeout 5 sleep 2'], ['sleep 30', { bg: true }], ['timeout 590 bash -c \'until test -f x; do sleep 5; done\''],
  ['until node tools/bench/bench.mjs status | grep -q "| networks-v1 |"; do sleep 20; done', { bg: true }],
  ['node tools/smoke-all.mjs --blocks takes,studio -j 1 --logs /tmp/x'],
  ['set -o pipefail; node tools/release.mjs --check | tail -1 && git push origin dev'],
  ['node tools/release.mjs --check | tail -1; git status'], ['git rev-parse --short HEAD'], ['git rev-parse HEAD origin/dev'],
  ['node tools/bench/bench.mjs status'], ['node tools/bench/bench.mjs show abc'],
  ['grep -rn foo tools/bench docs'], ['rg -n foo docs'], ['grep -n foo AGENTS.md'], ['cd docs && grep -rn foo .'],
  ['echo x 2>&1 | tee /dev/null'], ['git merge --ff-only abc && git push origin dev'],
  ['git commit -m "x" -- .claude/hooks/guard.mjs CLAUDE.md'], ['a=(rm x); echo ${a[0]}'], ['f() { echo hi; }; f'],
  ['echo $((1<<2))'], ['# rm -rf x\necho hi'], ['echo hi # kill 1'],
  ['git -C /tmp clean -n'], ['git clean -n'], ['git clean --dry-run'], ['git clean -nd'],
  ['node tools/bench/bench.mjs status --hs q3x'], ['node tools/bench/bench.mjs show --label cancel x'],
  ['case $x in rm) echo hi;; kill) echo no;; esac'], ['case $x in\n  rm|kill) echo hi ;;\n  *) echo no ;;\nesac'],
  ['x=$(case $1 in (rm) echo y;; esac); echo $x'], ['case "$1" in\n  -h) echo help\nesac\necho done'],
  ['rg --files'], ['rg -l foo'], ['rg --files-with-matches foo'], ['ls | wc -l && git push origin dev'], ['cat x | head -1 && git merge y'],
  ['sleep'], ['echo "echo hi" | sh'], ['bash <<< "echo rm"'], ["sh <<'EOF'\necho hi\nEOF"], ['cat script.sh | bash'], ['bash script.sh'],
  ["cat <<'EOF'\n$(rm x)\n`kill 1`\nEOF"], ['trap - EXIT'], ["trap '' INT"], ['a=1; echo $a'], ['mv x y'],
  ['git gc'], ['git reflog'], ['git branch newbranch'], ['git push origin $(git branch --show-current)', { cwd: A }],
  ['git push origin "$(git branch --show-current)"', { cwd: A }], ['git push --tags --dry-run'],
].map(([c, o]) => [c, 'pass', null, o]);

const CASES = [...REFUSE, ...WARN, ...PASS];
const show = (c) => JSON.stringify(c).slice(0, 90);

// ---- log mode: never blocks, prints nothing, one log line a call with the verdict ---------------------------------
for (const [cmd, want, rule, o = {}] of CASES) {
  const r = call(bash(cmd, o), { GUARD_MODE: 'log' });
  ok(r.code === 0 && r.out === '' && r.err === '', `log mode exits 0 silently: ${show(cmd)} (exit ${r.code}, ${r.err.slice(0, 120)})`);
  ok(r.line && r.line.verdict === want, `verdict ${want}: ${show(cmd)} (got ${r.line && r.line.verdict} ${r.line && r.line.rules})`);
  if (rule) ok(r.line && r.line.rules.includes(rule), `rule ${rule}: ${show(cmd)} (got ${r.line && r.line.rules})`);
  if (cmd.length > 12) ok(r.raw && !r.raw.includes(JSON.stringify(cmd).slice(1, -1)) && !r.raw.includes(cmd), `log holds no whole command: ${show(cmd)}`);
}

// ---- enforce mode: refuse exits 2 with the reason on stderr; warn exits 0 with additionalContext; pass is silent ----
for (const [cmd, want, rule, o = {}] of CASES) {
  const r = call(bash(cmd, o), { GUARD_MODE: 'enforce' });
  if (want === 'refuse') {
    ok(r.code === 2 && r.out === '' && /^Refused by the repository's guard hook/.test(r.err), `enforce refuses: ${show(cmd)} (exit ${r.code})`);
  } else if (want === 'warn') {
    let j = null;
    try { j = JSON.parse(r.out); } catch {}
    const h = j && j.hookSpecificOutput;
    ok(r.code === 0 && r.err === '' && h && h.hookEventName === 'PreToolUse' && !h.permissionDecision && /guard hook/.test(h.additionalContext),
      `enforce warns: ${show(cmd)} (exit ${r.code}, ${r.out.slice(0, 80)})`);
  } else {
    ok(r.code === 0 && r.out === '' && r.err === '', `enforce passes: ${show(cmd)} (exit ${r.code}, ${r.err.slice(0, 160)})`);
  }
  ok(r.line && r.line.mode === 'enforce' && r.line.verdict === want, `enforce logs too: ${show(cmd)}`);
}

// ---- reasons name the allowed way ---------------------------------------------------------------------------------
{
  const r = call(bash('git branch -D x'), { GUARD_MODE: 'enforce' });
  ok(/git branch -d deletes a merged branch/.test(r.err), 'branch -D names branch -d');
  const p = call(bash('git push origin HEAD:refs/heads/wip/x'), { GUARD_MODE: 'enforce' });
  ok(/Only dev is pushed/.test(p.err) && /wip\/x/.test(p.err), 'a push elsewhere names dev and the branch');
  const s = call(bash('sleep 9'), { GUARD_MODE: 'enforce' });
  ok(/setTimeout/.test(s.out), 'sleep names the node wait');
}

// ---- the log line: key names, agent fields, no secret ---------------------------------------------------------------
{
  const r = call(bash('ls', { agent: true }), { GUARD_MODE: 'log' });
  const l = r.line || {};
  ok(l.agent_id === 'a123' && l.agent_type === 'general-purpose', 'agent_id and agent_type are logged');
  ok(Array.isArray(l.keys) && l.keys.includes('session_id') && l.keys.includes('agent_id') && l.keys.includes('tool_use_id'), 'key names are logged');
  ok(l.session_id === 'test-session' && l.tool === 'Bash' && l.cwd === REPO && l.pm === 'auto' && /^\d{4}-\d\d-\d\dT.*Z$/.test(l.t), 'session, tool, cwd, mode, time');
  ok(!('command' in l) && !r.raw.includes('"test"'), 'no command or description value in the line');
  const n = call(bash('ls'), { GUARD_MODE: 'log' }).line || {};
  ok(!('agent_id' in n) && !('agent_type' in n), 'no agent fields when the input has none');
  const secret = 'API_TOKEN=sk-test-SECRET123 curl -H "Authorization: Bearer abc.def.ghi" https://example.invalid/x && git push https://u:tok3nVALUE@github.com/o/r dev';
  const q = call(bash(secret), { GUARD_MODE: 'log', API_TOKEN: 'sk-env-SECRET456' });
  ok(q.line && q.line.verdict === 'pass', 'the secret-bearing command passes');
  ok(q.raw && !/SECRET123|SECRET456|Bearer|abc\.def\.ghi|example\.invalid|tok3nVALUE|API_TOKEN/.test(q.raw), 'no secret-looking value in the log: ' + q.raw.slice(0, 200));
  ok(q.line && q.line.heads.join(' ') === 'curl git push', 'only the first words: ' + (q.line && q.line.heads));
  // a name from the lists, or '?': a secret where a command name goes never reaches the log (review findings)
  for (const [cmd, heads] of [['./tok-sk_live_ABCDEF1234 --x', '?'], ['git SECRETC', 'git'], ['node SECRETD.mjs', 'node'],
    ['timeout 5 SECRETQ', '?'], ['git status', 'git status'], ['node tools/collab.mjs', 'node collab.mjs'],
    ['timeout -k 20 590 node tools/collab.mjs --only same', 'node collab.mjs'], ['NODE_USE_ENV_PROXY=1 node -e "1"', 'node'],
    ['tok_SECRETX=1 ls -la', 'ls'], ['git -c user.name=SECRETU commit -m x', 'git commit']]) {
    const h = call(bash(cmd), { GUARD_MODE: 'log' });
    ok(h.line && h.line.heads.join(' ') === heads && !/SECRET|sk_live/.test(h.raw), `heads ${heads}: ${show(cmd)} (got ${h.line && h.line.heads})`);
  }
}

// ---- faults never block ---------------------------------------------------------------------------------------------
for (const m of ['log', 'enforce']) {
  const r = call('{not json', { GUARD_MODE: m });
  ok(r.code === 0 && r.out === '' && r.line && r.line.verdict === 'error' && !r.raw.includes('{not'), `bad JSON exits 0 in ${m} mode`);
  const e = call('', { GUARD_MODE: m });
  ok(e.code === 0 && e.out === '', `empty input exits 0 in ${m} mode`);
  const t = call({ tool_name: 'Read', tool_input: { file_path: '/x' }, cwd: REPO }, { GUARD_MODE: m });
  ok(t.code === 0 && t.out === '' && t.line && t.line.verdict === 'pass', `another tool passes in ${m} mode`);
  const n = call({ tool_name: 'Bash', tool_input: { command: 'rm x' }, cwd: path.join(TMP, 'no-such-dir') }, { GUARD_MODE: m });
  ok(n.code === (m === 'enforce' ? 2 : 0), `a missing cwd still judges in ${m} mode`);
  const g = call(bash('git checkout -- a.txt', { cwd: A }), { GUARD_MODE: m, PATH: path.join(TMP, 'no-bin') });
  ok(g.code === 0 && (g.line && g.line.verdict) === 'warn', `git missing: a checkout warns, never blocks, in ${m} mode`);
}

// ---- the mode file: the committed one is only read; a copy proves missing = log and enforce = enforce ------------------
{
  const committed = fs.readFileSync(path.join(HERE, 'guard-mode'), 'utf8').trim();
  ok(committed === 'log' || committed === 'enforce', 'guard-mode holds log or enforce: ' + committed);
  const env = { ...process.env, GUARD_LOG: LOG };
  delete env.GUARD_MODE;
  const r = spawnSync(process.execPath, [GUARD], { input: JSON.stringify(bash('rm x')), encoding: 'utf8', env });
  ok(r.status === (committed === 'enforce' ? 2 : 0), `the committed mode (${committed}) decides without GUARD_MODE`);
  const dir = path.join(TMP, 'copy', '.claude', 'hooks');
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(GUARD, path.join(dir, 'guard.mjs'));
  const copy = path.join(dir, 'guard.mjs');
  const run = () => spawnSync(process.execPath, [copy], { input: JSON.stringify(bash('rm x')), encoding: 'utf8', env }).status;
  ok(run() === 0, 'no mode file: log');
  ok(fs.existsSync(path.join(TMP, 'copy', '.claude', 'guard-log.jsonl')) === false, 'GUARD_LOG moves the log away from .claude');
  fs.writeFileSync(path.join(dir, 'guard-mode'), 'enforce\n');
  ok(run() === 2, 'mode file enforce: refuses');
  fs.writeFileSync(path.join(dir, 'guard-mode'), 'something else\n');
  ok(run() === 0, 'an unknown word: log');
  const env2 = { ...env };
  delete env2.GUARD_LOG;
  spawnSync(process.execPath, [copy], { input: JSON.stringify(bash('ls')), encoding: 'utf8', env: env2 });
  ok(fs.existsSync(path.join(TMP, 'copy', '.claude', 'guard-log.jsonl')), 'without GUARD_LOG the log is .claude/guard-log.jsonl');
}

// ---- the log stays under about 1 MB: a bigger one is renamed to guard-log.1.jsonl -----------------------------------------
{
  const big = path.join(TMP, 'rot', 'guard-log.jsonl');
  fs.mkdirSync(path.dirname(big), { recursive: true });
  fs.writeFileSync(big, 'x'.repeat((1 << 20) + 10) + '\n');
  fs.writeFileSync(path.join(TMP, 'rot', 'guard-log.1.jsonl'), 'older\n');
  spawnSync(process.execPath, [GUARD], { input: JSON.stringify(bash('ls')), encoding: 'utf8', env: { ...process.env, GUARD_LOG: big, GUARD_MODE: 'log' } });
  const old = fs.readFileSync(path.join(TMP, 'rot', 'guard-log.1.jsonl'), 'utf8');
  ok(old.length > 1 << 20 && fs.statSync(big).size < 1000, 'a log over 1 MB is renamed, replacing the older one');
}

// ---- speed: one call well inside the hook's 5 s ------------------------------------------------------------------------
{
  const t0 = Date.now();
  call(bash('git checkout -- a.txt && git push', { cwd: A }), { GUARD_MODE: 'log' });
  const ms = Date.now() - t0;
  ok(ms < 2000, `one call with two git reads in ${ms} ms`);
}

console.log(`${passed} passed, ${failed} failed`);
console.log('temporary repositories and logs left in ' + TMP);
process.exitCode = failed ? 1 : 0;
