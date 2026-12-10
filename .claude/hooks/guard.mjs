// The guard (plan row RP): a PreToolUse hook on Bash (.claude/settings.json) that judges each shell command against
// the lists in CLAUDE.md ("No approval prompts", "The machine and the checkout") before Auto mode has to ask the owner:
// refuse, warn or pass, with the allowed way named. The mode is the one word in guard-mode beside this file:
//   log      the trial: blocks nothing, prints nothing, writes one line a call to .claude/guard-log.jsonl (git-ignored)
//   enforce  a refusal exits 2 with the reason on stderr (Claude Code shows it to the model, sub-agents too); a warning
//            lets the command run and reaches the model as additionalContext; it still logs
// A missing file means log. A log line holds the verdict, the rules, the input's key names and each command's first
// word(s), never the whole command or any value from the environment. Any fault of the guard's own lets the command
// through (exit 0). GUARD_MODE and GUARD_LOG override the mode and the log's place for the test only
// (node .claude/hooks/test-guard.mjs).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const LOG = process.env.GUARD_LOG || path.join(HERE, '..', 'guard-log.jsonl');
const LOG_MAX = 1 << 20;
const R = 'refuse', W = 'warn';
const T0 = Date.now();

const mode = () => {
  const env = process.env.GUARD_MODE;
  if (env === 'log' || env === 'enforce') return env;
  try { return fs.readFileSync(path.join(HERE, 'guard-mode'), 'utf8').trim() === 'enforce' ? 'enforce' : 'log'; } catch { return 'log'; }
};

// ---- the shell text into simple commands -------------------------------------------------------------------------
// Each simple command is { w: [words], sep, lvl }: sep is the operator that ended it (&&, ||, ;, |, &, a newline),
// lvl the nesting it was read at. Quoted text stays inside its word, so it is never a command; $( ), backticks, <( )
// and ( ) are read as commands of their own, as the shell runs them; heredoc bodies are skipped as data.
let LVL = 0;
function parse(s, i, inSub, out) {
  const lvl = ++LVL;
  let words = [], word = null, redir = false, docs = [];
  const add = (t) => { word = (word === null ? '' : word) + t; };
  const endWord = () => { if (word !== null) { if (redir) redir = false; else words.push(word); word = null; } };
  const endCmd = (sep) => { endWord(); redir = false; if (words.length) out.push({ w: words, sep, lvl }); words = []; };
  while (i < s.length) {
    const c = s[i], d = s[i + 1];
    if (c === '\\') { if (d === '\n') { i += 2; continue; } add(d === undefined ? '' : d); i += 2; continue; }
    if (c === "'") { const j = s.indexOf("'", i + 1), e = j < 0 ? s.length : j; add(s.slice(i + 1, e)); i = e + 1; continue; }
    if (c === '$' && d === "'") { i = ansi(s, i + 2, add); continue; }
    if (c === '"') { i = dquote(s, i + 1, add, out); continue; }
    if (c === '`') { i = backtick(s, i + 1, add, out); continue; }
    if ((c === '$' || c === '<' || c === '>') && d === '(') { const e = parse(s, i + 2, true, out); add(s.slice(i, e)); i = e; continue; }
    if (word === null && c === '#') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { endWord(); i++; continue; }
    if (c === '\n') { endCmd('\n'); i = skipDocs(s, i + 1, docs); docs = []; continue; }
    if (c === ';') { endCmd(';'); i += d === ';' ? 2 : 1; continue; }
    if (c === '&') {
      if (d === '&') { endCmd('&&'); i += 2; continue; }
      if (d === '>') { endWord(); i += s[i + 2] === '>' ? 3 : 2; redir = true; continue; }
      endCmd('&'); i++; continue;
    }
    if (c === '|') { if (d === '|') { endCmd('||'); i += 2; continue; } endCmd('|'); i += d === '&' ? 2 : 1; continue; }
    if (c === '<' && d === '<' && s[i + 2] !== '<') { endWord(); i = heredoc(s, i + 2, docs); continue; }
    if (c === '<' || c === '>') {
      if (word !== null && /^\d+$/.test(word)) word = null; // the fd of 2>&1
      endWord(); i++;
      while (i < s.length && '<>&|'.includes(s[i])) i++;
      redir = true; continue; // the next word is the target, not an argument
    }
    if (c === '(') {
      if (word !== null && word.endsWith('=')) { const e = skipParen(s, i + 1); add(s.slice(i, e)); i = e; continue; } // a=(x y)
      if (d === ')') { add('()'); i += 2; continue; } // f() { ...; }
      endCmd(''); i = parse(s, i + 1, true, out); continue;
    }
    if (c === ')') { endCmd(')'); if (inSub) return i + 1; i++; continue; }
    add(c); i++;
  }
  endCmd('');
  return i;
}

function dquote(s, i, add, out) {
  let t = '';
  while (i < s.length && s[i] !== '"') {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length) { const d = s[i + 1]; if ('$`"\\\n'.includes(d)) { if (d !== '\n') t += d; i += 2; continue; } t += c; i++; continue; }
    if (c === '$' && s[i + 1] === '(') { const e = parse(s, i + 2, true, out); t += s.slice(i, e); i = e; continue; }
    if (c === '`') { i = backtick(s, i + 1, (x) => { t += x; }, out); continue; }
    t += c; i++;
  }
  add(t);
  return i + 1;
}

function backtick(s, i, add, out) {
  let inner = '';
  while (i < s.length && s[i] !== '`') {
    if (s[i] === '\\' && i + 1 < s.length && '`$\\'.includes(s[i + 1])) { inner += s[i + 1]; i += 2; continue; }
    inner += s[i]; i++;
  }
  parse(inner, 0, false, out);
  add('`' + inner + '`');
  return i + 1;
}

function ansi(s, i, add) {
  let t = '';
  while (i < s.length && s[i] !== "'") { if (s[i] === '\\' && i + 1 < s.length) { t += s[i + 1]; i += 2; continue; } t += s[i]; i++; }
  add(t);
  return i + 1;
}

function skipParen(s, i) {
  let depth = 1;
  while (i < s.length && depth) {
    const c = s[i];
    if (c === "'" || c === '"') { const j = s.indexOf(c, i + 1); i = j < 0 ? s.length : j + 1; continue; }
    if (c === '(') depth++; else if (c === ')') depth--;
    i++;
  }
  return i;
}

// <<WORD, <<-WORD, <<'WORD', <<"WORD": the body starts on the next line and is skipped there (skipDocs).
function heredoc(s, i, docs) {
  let strip = false, d = '';
  if (s[i] === '-') { strip = true; i++; }
  while (s[i] === ' ' || s[i] === '\t') i++;
  while (i < s.length && !' \t\r\n;&|<>()'.includes(s[i])) {
    const c = s[i];
    if (c === "'" || c === '"') { const j = s.indexOf(c, i + 1), e = j < 0 ? s.length : j; d += s.slice(i + 1, e); i = e + 1; continue; }
    if (c === '\\') { d += s[i + 1] || ''; i += 2; continue; }
    d += c; i++;
  }
  if (d) docs.push({ d, strip });
  return i;
}

function skipDocs(s, i, docs) {
  for (const { d, strip } of docs) {
    while (i < s.length) {
      let nl = s.indexOf('\n', i);
      if (nl < 0) nl = s.length;
      let line = s.slice(i, nl).replace(/\r$/, '');
      if (strip) line = line.replace(/^\t+/, '');
      i = nl + 1;
      if (line === d) break;
    }
  }
  return Math.min(i, s.length);
}

// ---- what a simple command runs ----------------------------------------------------------------------------------
const base = (x) => String(x || '').replace(/^.*[\\/]/, '').replace(/\.exe$/i, '');
const ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*\+?=/;
const KEYWORD = new Set(['!', '{', '}', 'then', 'do', 'else', 'elif', 'if', 'while', 'until', 'fi', 'done', 'esac']);

// Past assignments (A=1 cmd), keywords and wrappers (timeout, nice, env, command, exec, nohup, sudo, xargs, stdbuf,
// time) to the command itself: { w, timed } or { inner, timed } for a shell string to read (bash -c, sh -c, eval),
// or null for no command (for x in ..., case, command -v).
function unwrap(w, timed) {
  let k = 0;
  for (;;) {
    while (k < w.length && (KEYWORD.has(w[k]) || ASSIGN.test(w[k]))) k++;
    if (k >= w.length) return null;
    const c = base(w[k]);
    if (c === 'for' || c === 'select' || c === 'case' || c === 'function') return null;
    if (c === 'timeout') {
      timed = true; k++;
      while (k < w.length && w[k].startsWith('-')) { if (/^(-[ks]|--kill-after|--signal)$/.test(w[k])) k++; k++; }
      k++; continue; // the duration
    }
    if (c === 'nice') { k++; while (k < w.length && w[k].startsWith('-')) { if (w[k] === '-n') k++; k++; } continue; }
    if (c === 'env') {
      k++;
      while (k < w.length && (w[k].startsWith('-') || ASSIGN.test(w[k]))) {
        if (/^(-S|--split-string)$/.test(w[k])) return { inner: w.slice(k + 1).join(' '), timed };
        if (/^(-u|-C|--unset|--chdir)$/.test(w[k])) k++;
        k++;
      }
      continue;
    }
    if (c === 'command' || c === 'builtin') { k++; if (w[k] === '-v' || w[k] === '-V') return null; while (w[k] === '-p') k++; continue; }
    if (c === 'exec' || c === 'nohup' || c === 'time') { k++; while (k < w.length && w[k].startsWith('-')) { if (w[k] === '-a') k++; k++; } continue; }
    if (c === 'sudo') { k++; while (k < w.length && w[k].startsWith('-')) { if (/^-[ugpCDhrtU]$/.test(w[k])) k++; k++; } continue; }
    if (c === 'stdbuf') { k++; while (k < w.length && w[k].startsWith('-')) { if (/^-[ioe]$/.test(w[k])) k++; k++; } continue; }
    if (c === 'xargs') {
      k++;
      while (k < w.length && w[k].startsWith('-')) {
        if (/^(-[IdEaLnPs]|--(delimiter|eof|arg-file|max-lines|max-args|max-procs|max-chars|replace))$/.test(w[k])) k++;
        k++;
      }
      if (k >= w.length) return null; // xargs alone runs echo
      continue;
    }
    if (/^(ba|da|z|k)?sh$/.test(c)) {
      for (let j = k + 1; j < w.length && /^[-+]/.test(w[j]); j++) {
        if (/^-[a-zA-Z]*c[a-zA-Z]*$/.test(w[j])) return { inner: w[j + 1] || '', timed };
        if (/^([-+]o|--rcfile|--init-file)$/.test(w[j])) j++;
      }
      break; // a script file or stdin: not looked into
    }
    if (c === 'eval') return { inner: w.slice(k + 1).join(' '), timed };
    break;
  }
  return { w: w.slice(k), timed };
}

// git's global options (-C dir, -c k=v ...) to its subcommand: { sub, r: the rest, dir }.
function gitSub(a, cwd) {
  let k = 0, dir = cwd;
  while (k < a.length && a[k].startsWith('-')) {
    if (a[k] === '-C') { dir = path.resolve(dir, a[k + 1] || '.'); k += 2; continue; }
    if (/^(-c|--git-dir|--work-tree|--namespace|--super-prefix|--config-env)$/.test(a[k])) { k += 2; continue; }
    k++;
  }
  return { sub: a[k] || '', r: a.slice(k + 1), dir };
}

// The script a node command runs and its arguments, or null for node -e / -p and the REPL.
function nodeScript(a) {
  for (let k = 0; k < a.length; k++) {
    const o = a[k];
    if (/^(-e|-p|--eval|--print)$/.test(o)) return null;
    if (/^(-r|--require|--import|--loader|--experimental-loader|--env-file|-C|--conditions)$/.test(o)) { k++; continue; }
    if (o.startsWith('-')) continue;
    return { script: o, args: a.slice(k + 1) };
  }
  return null;
}

const tok = (x) => /^[A-Za-z0-9_.@+:\/-]{1,48}$/.test(x) ? x : '?';
function headOf(w, cwd) {
  const c = base(w[0]);
  if (c === 'git') return 'git ' + tok(gitSub(w.slice(1), cwd).sub);
  if (c === 'node') { const n = nodeScript(w.slice(1)); return n ? 'node ' + tok(base(n.script)) : 'node'; }
  return tok(c);
}

// ---- git, read only and only when a rule needs it ----------------------------------------------------------------
function git(dir, args) {
  try {
    const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', timeout: 2000, windowsHide: true });
    if (r.error) return { ok: false, out: '' };
    return { ok: r.status === 0, status: r.status, out: r.stdout || '' };
  } catch { return { ok: false, out: '' }; }
}
// The branch checked out in dir: its name, '' when HEAD is detached, null when git could not say.
function branchOf(dir) {
  const r = git(dir, ['symbolic-ref', '--short', '-q', 'HEAD']);
  if (r.ok) return r.out.trim();
  return r.status === 1 ? '' : null;
}
// Tracked files under these paths with uncommitted changes (staged or not; untracked files are left out, since
// checkout and restore never touch them), or null when git could not say.
function dirty(dir, paths) {
  const r = git(dir, ['status', '--porcelain', '-z', '--untracked-files=no', '--', ...paths]);
  if (!r.ok) return null;
  return r.out.split('\0').filter((x) => x.length > 3 && !x.startsWith('??')).map((x) => x.slice(3));
}

// ---- the rules ---------------------------------------------------------------------------------------------------
const WHY = {
  rm: 'rm and unlink are refused here (CLAUDE.md, "No approval prompts"): leave clean-up for the person and say what is left; temporary files go in the scratchpad, so nothing has to be deleted.',
  rmdir: 'rmdir deletes, and Auto mode asks before deletions: leave clean-up for the person and say what is left.',
  'find-delete': 'find -delete deletes, and Auto mode asks before deletions: leave clean-up for the person and say what is left.',
  kill: 'kill, pkill and killall are refused here: let a background command end by itself (timeout <s> ..., for tools/collab.mjs timeout -k 20 <s> ...).',
  sleep: 'A bare sleep is refused here: a wait is node -e "setTimeout(()=>{},N)", or a background command with an until-loop.',
  'git-clean': 'git clean throws work away: leave untracked files for the person and say what is left.',
  'reset-hard': 'git reset --hard throws work away: commit or keep the changes; to bring a branch forward, git merge --ff-only <commit>.',
  stash: 'git stash is refused here: commit your own files by explicit path and leave other agents\' work in progress alone.',
  'branch-D': 'git branch -D is refused here: git branch -d deletes a merged branch.',
  'worktree-force': 'git worktree remove --force is refused here: git worktree remove of a clean, merged worktree works; otherwise leave it for the person.',
  'push-force': 'A forced push (--force, -f, --force-with-lease or a + refspec) is refused: merge GitHub\'s branch instead (git fetch origin <branch> && git merge origin/<branch>), no rebase.',
  'push-delete': 'A push that deletes a branch on GitHub is refused: delete nothing on your own word.',
  'push-branch': 'Only dev is pushed (main on the owner\'s word): ask the owner first (multiple choice) for any other branch; worktrees live only on this machine.',
  'push-unknown': 'The guard could not read the current branch for this bare git push: only dev is pushed (main on the owner\'s word).',
  'checkout-dirty': 'This git checkout / git restore would throw away uncommitted changes: leave the file (it may be another agent\'s work in progress) or commit it first.',
  'checkout-force': 'git checkout -f / git switch --discard-changes would throw away uncommitted changes in this checkout: commit them first or leave them.',
  'checkout-unknown': 'The guard could not read git status for this checkout / restore: make sure it throws no uncommitted work away.',
  'bench-cancel': 'bench.mjs cancel is refused (Auto mode refused it on 7 December 2026): queue send reload and let the plan fail or run out; a measuring job goes before the long run by itself.',
  'smoke-blocks': 'smoke-all.mjs takes --blocks <id,id>: a bare --blocks starts the whole suite, and --block reads the id as the address.',
  'grep-root': 'A recursive search over the whole repository does not end in two minutes here (worktrees, lines of hundreds of kilobytes): name the folders or files.',
  'pipe-chain': 'A pipe on a step of an && chain before git push or git merge hides that step\'s failure (the status is the last command\'s): run the step bare or with set -o pipefail.',
  'revparse-two': 'git rev-parse --short A B fails here ("Needed a single revision"): one rev-parse a revision.',
};

const ROOTS = [...new Set([REPO, process.env.CLAUDE_PROJECT_DIR].filter(Boolean).map((x) => path.resolve(x)))];
const atRoot = (abs) => ROOTS.some((r) => abs === r || path.dirname(abs) === path.join(r, '.claude', 'worktrees'));

const GREP_VAL = new Set(['--regexp', '--file', '--max-count', '--after-context', '--before-context', '--context', '--include',
  '--exclude', '--exclude-dir', '--exclude-from', '--directories', '--devices', '--label', '--binary-files']);
const RG_VAL = new Set(['--regexp', '--file', '--glob', '--iglob', '--type', '--type-not', '--max-count', '--after-context',
  '--before-context', '--context', '--max-columns', '--threads', '--encoding', '--replace', '--max-depth', '--max-filesize',
  '--type-add', '--sort', '--sortr', '--pre', '--pre-glob', '--colors', '--color']);

function grepRoot(c, a, ctx, hit) {
  const rg = c === 'rg', short = rg ? 'efgtTmABCMjErd' : 'efmABCdD';
  let rec = rg, pat = false;
  const pos = [];
  for (let k = 0; k < a.length; k++) {
    const o = a[k];
    if (o === '--') { pos.push(...a.slice(k + 1)); break; }
    if (o.startsWith('--')) {
      const n = o.split('=')[0];
      if (!rg && (n === '--recursive' || n === '--dereference-recursive')) rec = true;
      if (n === '--regexp' || n === '--file') pat = true;
      if (!o.includes('=') && (rg ? RG_VAL : GREP_VAL).has(n)) k++;
      continue;
    }
    if (o.length > 1 && o[0] === '-') {
      for (let j = 1; j < o.length; j++) {
        const ch = o[j];
        if (!rg && (ch === 'r' || ch === 'R')) rec = true;
        if (short.includes(ch)) { if (ch === 'e' || ch === 'f') pat = true; if (j === o.length - 1) k++; break; }
      }
      continue;
    }
    pos.push(o);
  }
  if (!rec) return;
  const paths = pat ? pos : pos.slice(1);
  for (const p of paths.length ? paths : ['.']) {
    if (atRoot(path.resolve(ctx.cwd, p.replace(/^~(?=$|\/)/, os.homedir())))) return hit(W, 'grep-root');
  }
}

function push(r, dir, hit) {
  let force = false, del = false, dry = false, all = false;
  const pos = [];
  for (let k = 0; k < r.length; k++) {
    const o = r[k];
    if (o === '--') { pos.push(...r.slice(k + 1)); break; }
    if (o.startsWith('--')) {
      const n = o.split('=')[0];
      if (/^--(force|force-with-lease|force-if-includes)$/.test(n)) force = true;
      else if (n === '--delete') del = true;
      else if (n === '--dry-run') dry = true;
      else if (/^--(all|mirror|branches)$/.test(n)) all = true;
      else if (!o.includes('=') && /^--(repo|push-option|receive-pack|exec)$/.test(n)) k++;
      continue;
    }
    if (/^-[a-zA-Z]+$/.test(o)) {
      for (let j = 1; j < o.length; j++) {
        const ch = o[j];
        if (ch === 'f') force = true; else if (ch === 'd') del = true; else if (ch === 'n') dry = true;
        else if (ch === 'o') { if (j === o.length - 1) k++; break; }
      }
      continue;
    }
    pos.push(o);
  }
  if (dry) return;
  if (force) return hit(R, 'push-force');
  if (del) return hit(R, 'push-delete');
  if (all) return hit(R, 'push-branch', 'git push --all or --mirror pushes branches other than dev and main.');
  const specs = pos.slice(1); // the first is the remote
  const current = () => { const b = branchOf(dir); if (b === null) hit(W, 'push-unknown'); return b; };
  if (!specs.length) {
    const b = current();
    if (b && b !== 'dev' && b !== 'main') hit(R, 'push-branch', `This bare git push pushes ${tok(b)}.`);
    return; // a detached HEAD: git refuses such a push by itself
  }
  for (const sp of specs) {
    if (sp.startsWith('+')) return hit(R, 'push-force');
    const at = sp.indexOf(':');
    if (at === 0) return hit(R, 'push-delete');
    let dst = at < 0 ? sp : sp.slice(at + 1);
    if (dst === 'HEAD' || dst === '@') { const b = current(); if (!b) continue; dst = b; }
    if (dst.startsWith('refs/tags/')) continue;
    dst = dst.replace(/^refs\/heads\//, '');
    if (dst !== 'dev' && dst !== 'main') return hit(R, 'push-branch', `This git push goes to ${tok(dst)}.`);
  }
}

// git checkout -- <file>, git checkout <file>, git restore <file>: refused when a named file has uncommitted changes.
function discard(sub, r, dir, hit) {
  const clusters = (o) => /^-[a-zA-Z]+$/.test(o) ? o.slice(1) : '';
  if (sub === 'switch') {
    if (r.some((o) => /^--(force|discard-changes)$/.test(o) || clusters(o).includes('f'))) {
      const d = dirty(dir, []);
      if (d === null) hit(W, 'checkout-unknown'); else if (d.length) hit(R, 'checkout-force');
    }
    return;
  }
  let paths = [];
  if (sub === 'checkout') {
    const dd = r.indexOf('--'), opts = dd < 0 ? r : r.slice(0, dd);
    if (opts.some((o) => /^(-[bB]|--orphan)$/.test(o))) return; // a new branch
    if (opts.some((o) => o === '--force' || clusters(o).includes('f'))) {
      const d = dirty(dir, []);
      if (d === null) hit(W, 'checkout-unknown'); else if (d.length) return hit(R, 'checkout-force');
    }
    // without --, git takes a branch first and a file only when no branch has that name: a clean name passes
    paths = dd >= 0 ? r.slice(dd + 1) : opts.filter((o) => !o.startsWith('-'));
  } else { // restore
    let staged = false, wt = false;
    for (let k = 0; k < r.length; k++) {
      const o = r[k];
      if (o === '--') { paths.push(...r.slice(k + 1)); break; }
      if (o === '--staged') staged = true; else if (o === '--worktree') wt = true;
      else if (o === '-s' || o === '--source') k++;
      else if (clusters(o)) { if (clusters(o).includes('S')) staged = true; if (clusters(o).includes('W')) wt = true; if (/s$/.test(o)) k++; }
      else if (!o.startsWith('-')) paths.push(o);
    }
    if (staged && !wt) return; // only unstages: the changes stay in the file
  }
  if (!paths.length) return;
  const d = dirty(dir, paths);
  if (d === null) return hit(W, 'checkout-unknown');
  if (d.length) hit(R, 'checkout-dirty', `Uncommitted changes in ${d.slice(0, 3).map(tok).join(', ')}${d.length > 3 ? ' ...' : ''}.`);
}

// One simple command (past its wrappers). Returns true for git push and git merge (the pipe rule's targets).
function check(w, ctx, hit) {
  const c = base(w[0]), a = w.slice(1);
  if (c === 'rm' || c === 'unlink') return hit(R, 'rm');
  if (c === 'rmdir') return hit(W, 'rmdir');
  if (c === 'kill' || c === 'pkill' || c === 'killall') return hit(R, 'kill');
  if (c === 'sleep') { if (!ctx.timed && !ctx.bg) hit(W, 'sleep'); return; }
  if (c === 'find') {
    for (let k = 0; k < a.length; k++) {
      if (a[k] === '-delete') hit(W, 'find-delete');
      if (/^-(exec|execdir|ok|okdir)$/.test(a[k])) {
        let e = k + 1;
        while (e < a.length && a[e] !== ';' && a[e] !== '+') e++;
        const u = unwrap(a.slice(k + 1, e), ctx.timed);
        if (u && u.w && u.w.length) check(u.w, { ...ctx, timed: u.timed }, hit);
        k = e;
      }
    }
    return;
  }
  if (c === 'grep' || c === 'egrep' || c === 'fgrep' || c === 'rg') return grepRoot(c, a, ctx, hit);
  if (c === 'node' || c === 'nodejs') {
    const n = nodeScript(a);
    if (!n) return;
    const s = base(n.script);
    if (s === 'bench.mjs' && n.args[0] === 'cancel') return hit(R, 'bench-cancel');
    if (s === 'smoke-all.mjs') {
      const at = n.args.indexOf('--blocks'), v = n.args[at + 1];
      if (n.args.includes('--block') || n.args.includes('--blocks=') || (at >= 0 && (v === undefined || v.startsWith('-')))) hit(W, 'smoke-blocks');
    }
    return;
  }
  if (c !== 'git') return;
  const { sub, r, dir } = gitSub(a, ctx.cwd);
  const cl = (o) => /^-[a-zA-Z]+$/.test(o) ? o.slice(1) : '';
  if (sub === 'clean') return hit(R, 'git-clean');
  if (sub === 'stash') return hit(R, 'stash');
  if (sub === 'reset' && r.includes('--hard')) return hit(R, 'reset-hard');
  if (sub === 'branch') {
    const del = r.some((o) => o === '--delete' || cl(o).includes('d')), force = r.some((o) => o === '--force' || cl(o).includes('f'));
    if (r.some((o) => cl(o).includes('D')) || (del && force)) hit(R, 'branch-D');
    return;
  }
  if (sub === 'worktree') { if (r[0] === 'remove' && r.some((o) => o === '--force' || cl(o).includes('f'))) hit(R, 'worktree-force'); return; }
  if (sub === 'checkout' || sub === 'restore' || sub === 'switch') return discard(sub, r, dir, hit);
  if (sub === 'rev-parse') {
    if (r.some((o) => o === '--short' || o.startsWith('--short=')) && r.filter((o) => !o.startsWith('-')).length >= 2) hit(W, 'revparse-two');
    return;
  }
  if (sub === 'push') { push(r, dir, hit); return true; }
  if (sub === 'merge') return true;
}

// A pipe on a step of an && chain that ends in git push or git merge, read per nesting level, without pipefail.
function pipeRule(cmds, text, hit) {
  if (/\bpipefail\b/.test(text)) return;
  const lv = new Map();
  for (const x of cmds) { if (!lv.has(x.lvl)) lv.set(x.lvl, []); lv.get(x.lvl).push(x); }
  for (const list of lv.values()) {
    let piped = false, inPipe = false;
    for (const x of list) {
      if (x.pm && piped) { hit(W, 'pipe-chain'); return; }
      if (x.sep === '|') inPipe = true;
      else if (x.sep === '&&') { if (inPipe) piped = true; inPipe = false; } else { piped = false; inPipe = false; }
    }
  }
}

function run(text, ctx, hit, heads, depth) {
  if (depth > 4 || !text) return 0;
  const cmds = [];
  parse(text, 0, false, cmds);
  let n = 0;
  for (const x of cmds) {
    const u = unwrap(x.w, ctx.timed);
    if (!u) continue;
    if (u.inner !== undefined) { n += run(u.inner, { ...ctx, timed: u.timed }, hit, heads, depth + 1); continue; }
    const w = u.w, c = base(w[0]);
    n++;
    if (c === 'cd' || c === 'pushd') { // a cd earlier in the same command moves the later ones (git status, a bare push)
      if (w[1] && w[1] !== '-') ctx.cwd = path.resolve(ctx.cwd, w[1].replace(/^~(?=$|\/)/, os.homedir()));
      continue;
    }
    const head = headOf(w, ctx.cwd);
    if (!heads.includes(head) && heads.length < 8) heads.push(head);
    x.pm = check(w, { ...ctx, timed: u.timed }, (verdict, rule, more) => hit(verdict, rule, more, head)) === true;
  }
  pipeRule(cmds, text, (verdict, rule) => hit(verdict, rule, undefined, 'git'));
  return n;
}

function judge(input) {
  const ti = input && typeof input.tool_input === 'object' && input.tool_input ? input.tool_input : {};
  const hits = [], heads = [];
  const ctx = { cwd: typeof input.cwd === 'string' && input.cwd ? input.cwd : process.cwd(), timed: false, bg: !!ti.run_in_background };
  const hit = (verdict, rule, more, head) => { hits.push({ verdict, rule, why: WHY[rule] + (more ? ' ' + more : ''), head }); };
  const n = input.tool_name === 'Bash' ? run(String(ti.command || ''), ctx, hit, heads, 0) : 0;
  const verdict = hits.some((h) => h.verdict === R) ? R : hits.some((h) => h.verdict === W) ? W : 'pass';
  return { verdict, hits, heads, n };
}

// ---- the log and the hook's answer -------------------------------------------------------------------------------
function log(entry) {
  try {
    try { if (fs.statSync(LOG).size > LOG_MAX) fs.renameSync(LOG, LOG.replace(/(\.jsonl)?$/, '.1.jsonl')); } catch {}
    fs.appendFileSync(LOG, JSON.stringify(entry) + '\n');
  } catch {}
}

function answer(raw) {
  const m = mode();
  const entry = { t: new Date().toISOString(), mode: m };
  let input;
  try { input = JSON.parse(raw); } catch { entry.verdict = 'error'; entry.err = 'input is not JSON'; log(entry); return 0; }
  try {
    if (!input || typeof input !== 'object') throw new Error('input is not an object');
    const ti = input.tool_input && typeof input.tool_input === 'object' ? input.tool_input : {};
    Object.assign(entry, { keys: Object.keys(input).sort(), tkeys: Object.keys(ti).sort(), session_id: input.session_id });
    if (input.agent_id !== undefined) entry.agent_id = input.agent_id;
    if (input.agent_type !== undefined) entry.agent_type = input.agent_type;
    Object.assign(entry, { cwd: input.cwd, pm: input.permission_mode, event: input.hook_event_name, tool: input.tool_name, bg: !!ti.run_in_background });
    const j = judge(input);
    Object.assign(entry, { verdict: j.verdict, rules: [...new Set(j.hits.map((h) => h.rule))], heads: j.heads, n: j.n, ms: Date.now() - T0 });
    log(entry);
    if (m !== 'enforce' || j.verdict === 'pass') return 0;
    const pick = (v) => [...new Set(j.hits.filter((h) => h.verdict === v).map((h) => `${h.head}: ${h.why}`))];
    if (j.verdict === R) {
      process.stderr.write('Refused by the repository\'s guard hook (.claude/hooks/guard.mjs; CLAUDE.md, "No approval prompts").\n' + pick(R).join('\n') + '\n');
      return 2;
    }
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse',
      additionalContext: 'The repository\'s guard hook (.claude/hooks/guard.mjs) let this command run with a warning. ' + pick(W).join(' ') } }));
    return 0;
  } catch (e) {
    // never the message: it could quote the command; the name and the place are enough to find the fault
    entry.verdict = 'error';
    entry.err = (e && e.name || 'Error') + ' ' + String((e && e.stack || '').split('\n')[1] || '').trim().slice(0, 160);
    log(entry);
    return 0;
  }
}

{
  let buf = '', done = false;
  const finish = () => {
    if (done) return;
    done = true;
    let code = 0;
    try { code = answer(buf); } catch { code = 0; }
    process.exitCode = code;
    try { process.stdin.destroy(); } catch {}
  };
  try {
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (d) => { buf += d; });
    process.stdin.on('end', finish);
    process.stdin.on('error', finish);
    setTimeout(finish, 3000).unref();
  } catch { process.exitCode = 0; }
}
