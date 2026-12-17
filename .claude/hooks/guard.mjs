// The guard (plan row RP): a PreToolUse hook on Bash (.claude/settings.json) that judges each shell command against
// the lists in CLAUDE.md ("No approval prompts", "The machine and the checkout") before Auto mode has to ask the owner:
// refuse, warn or pass, with the allowed way named. The mode is the one word in guard-mode beside this file:
//   log      the trial: blocks nothing, prints nothing, writes one line a call to .claude/guard-log.jsonl (git-ignored)
//   enforce  a refusal exits 2 with the reason on stderr (Claude Code shows it to the model, sub-agents too); a warning
//            lets the command run and reaches the model as additionalContext; it still logs
// A missing file means log. A log line holds the verdict, the rules, the input's key names and each command's name from
// a fixed list ('?' for any other; git with a known subcommand, node with a plain script name), never the whole command
// or any value from the environment. Any fault of the guard's own lets the command through (exit 0). GUARD_MODE and
// GUARD_LOG override the mode and the log's place for the test only (node .claude/hooks/test-guard.mjs).
// The log: a line can be lost when parallel calls rotate it at the same moment, and a log that cannot be written leaves
// no trace, so compare its line count with the calls made before reading much into a gap.
// A net, not a wall. Read: bash -c, sh -c, eval, watch, flock -c and trap strings; a here-string, a heredoc, or echo,
// printf or cat <<EOF piped into a shell, as that shell's script; $( ) and backticks, in an unquoted heredoc's body too;
// function bodies; find -exec; a variable set in the same command and used as the command ($a x after a=rm).
// Not read (the trial's log decides whether any matters): a script file (bash x.sh, node x.mjs), anything else piped
// into a shell (cat x | sh, curl | sh: it warns only when the pipe's words hold rm or kill), a variable set elsewhere
// or through export, local or declare, python -c and other interpreters, parallel and wrappers not named in unwrap(),
// overwrites (mv or cp onto a file, truncate, > file; only mv onto /dev/null is refused), git push --follow-tags;
// input nested deeper than the parser's stack throws, and a fault passes.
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
// Each simple command is { w: [words], sep, lvl, here, docs }: sep is the operator that ended it (&&, ||, ;, |, &, a
// newline), lvl the nesting it was read at, here its here-strings and docs its heredocs ({ body }), kept for a shell
// that reads them as its script. Quoted text stays inside its word, so it is never a command; $( ), backticks, <( )
// and ( ) are read as commands of their own, as the shell runs them; heredoc bodies are data, but an unquoted one's
// $( ) and backticks run; a case's patterns (rm|kill) ...;;) are never commands.
let LVL = 0;
function parse(s, i, inSub, out) {
  const lvl = ++LVL;
  let words = [], word = null, redir = false, docs = [], own = [], here = null;
  let cases = 0, pat = false; // inside case ... esac; pat while reading a pattern list, up to its ')'
  const add = (t) => { word = (word === null ? '' : word) + t; };
  const endWord = () => {
    if (word === null) return;
    const t = word;
    word = null;
    if (redir) { if (redir === 'str') (here = here || []).push(t); redir = false; return; }
    if (cases && t === 'esac' && !words.length) { cases--; pat = false; return; }
    if (pat) return;
    words.push(t);
    let k = 0;
    while (k < words.length && KEYWORD.has(words[k])) k++;
    if (t === 'in' && words.length === k + 3 && words[k] === 'case') { words = []; cases++; pat = true; } // case WORD in
  };
  const endCmd = (sep) => {
    endWord(); redir = false;
    if (words.length) { const x = { w: words, sep, lvl }; if (here) x.here = here; if (own.length) x.docs = own; out.push(x); }
    words = []; here = null; own = [];
  };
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
    if (c === '\n') { endCmd('\n'); i = skipDocs(s, i + 1, docs, out); docs = []; continue; }
    if (c === ';') {
      if (cases && (d === ';' || d === '&')) { endCmd(';'); pat = true; i += d === ';' && s[i + 2] === '&' ? 3 : 2; continue; } // ;; ;& ;;&
      endCmd(';'); i += d === ';' ? 2 : 1; continue;
    }
    if (c === '&') {
      if (d === '&') { endCmd('&&'); i += 2; continue; }
      if (d === '>') { endWord(); i += s[i + 2] === '>' ? 3 : 2; redir = true; continue; }
      endCmd('&'); i++; continue;
    }
    if (c === '|') {
      if (pat) { endWord(); i++; continue; } // rm|kill) is one pattern list
      if (d === '|') { endCmd('||'); i += 2; continue; }
      endCmd('|'); i += d === '&' ? 2 : 1; continue;
    }
    if (c === '<' && d === '<' && s[i + 2] !== '<') { endWord(); i = heredoc(s, i + 2, docs, own); continue; }
    if (c === '<' || c === '>') {
      const str = c === '<' && d === '<'; // <<<, a here-string (<< was taken above)
      if (word !== null && /^\d+$/.test(word)) word = null; // the fd of 2>&1
      endWord(); i++;
      while (i < s.length && '<>&|'.includes(s[i])) i++;
      redir = str ? 'str' : true; continue; // the next word is the target (or the string), not an argument
    }
    if (c === '(') {
      if (pat) { i++; continue; } // case x in (rm) ...
      if (word !== null && word.endsWith('=')) { const e = skipParen(s, i + 1); add(s.slice(i, e)); i = e; continue; } // a=(x y)
      if (d === ')') { add('()'); i += 2; continue; } // f() { ...; }
      endCmd(''); i = parse(s, i + 1, true, out); continue;
    }
    if (c === ')') {
      if (pat && word !== 'esac') { word = null; pat = false; i++; continue; } // the end of a pattern list
      endCmd(')'); if (inSub) return i + 1; i++; continue;
    }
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

// <<WORD, <<-WORD, <<'WORD', <<"WORD": the body starts on the next line and is read there (skipDocs); q: a quoted
// delimiter, whose body the shell leaves as it is.
function heredoc(s, i, docs, own) {
  let strip = false, d = '', q = false;
  if (s[i] === '-') { strip = true; i++; }
  while (s[i] === ' ' || s[i] === '\t') i++;
  while (i < s.length && !' \t\r\n;&|<>()'.includes(s[i])) {
    const c = s[i];
    if (c === "'" || c === '"') { q = true; const j = s.indexOf(c, i + 1), e = j < 0 ? s.length : j; d += s.slice(i + 1, e); i = e + 1; continue; }
    if (c === '\\') { q = true; d += s[i + 1] || ''; i += 2; continue; }
    d += c; i++;
  }
  if (d) { const doc = { d, strip, q, body: '' }; docs.push(doc); own.push(doc); }
  return i;
}

function skipDocs(s, i, docs, out) {
  for (const doc of docs) {
    const lines = [];
    while (i < s.length) {
      let nl = s.indexOf('\n', i);
      if (nl < 0) nl = s.length;
      let line = s.slice(i, nl).replace(/\r$/, '');
      if (doc.strip) line = line.replace(/^\t+/, '');
      i = nl + 1;
      if (line === doc.d) break;
      lines.push(line);
    }
    doc.body = lines.join('\n');
    if (!doc.q) docSubs(doc.body, out);
  }
  return Math.min(i, s.length);
}

// An unquoted heredoc's body is expanded: its $( ) and backticks run (quotes are plain text there).
function docSubs(t, out) {
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '\\') { i++; continue; }
    if (t[i] === '$' && t[i + 1] === '(') i = parse(t, i + 2, true, out) - 1;
    else if (t[i] === '`') i = backtick(t, i + 1, () => {}, out) - 1;
  }
}

// ---- what a simple command runs ----------------------------------------------------------------------------------
const base = (x) => String(x || '').replace(/^.*[\\/]/, '').replace(/\.exe$/i, '');
const ASSIGN = /^[A-Za-z_][A-Za-z0-9_]*\+?=/;
const KEYWORD = new Set(['!', '{', '}', 'then', 'do', 'else', 'elif', 'if', 'while', 'until', 'fi', 'done', 'esac']);

// Past assignments (A=1 cmd), keywords, a function's head (f() { body; }, function f { body; }: the body is judged
// where it is written) and wrappers (timeout, nice, env, command, exec, nohup, sudo, xargs, stdbuf, time, ionice,
// setsid, flock, busybox) to the command itself: { w, timed, stdin } (stdin: a shell with no script, which runs what it
// is fed) or { inner, timed } for a shell string to read (bash -c, sh -c, eval, watch, flock -c, trap), or null for
// no command (for x in ..., case, command -v).
function unwrap(w, timed) {
  let k = 0;
  for (;;) {
    while (k < w.length && (KEYWORD.has(w[k]) || ASSIGN.test(w[k]))) k++;
    if (k >= w.length) return null;
    const c = base(w[k]);
    if (/^[^\s()]+\(\)$/.test(w[k]) || w[k + 1] === '()') { k += w[k + 1] === '()' ? 2 : 1; continue; }
    if (c === 'function') { k += 2; if (w[k] === '()') k++; continue; }
    if (c === 'for' || c === 'select' || c === 'case') return null;
    if (c === 'trap') { const a = w[k + 1] === '--' ? w[k + 2] : w[k + 1]; return a && !a.startsWith('-') ? { inner: a, timed } : null; }
    if (c === 'ionice') {
      k++;
      while (k < w.length && w[k].startsWith('-')) {
        if (/^(-[pPu]|--(pid|pgid|uid))$/.test(w[k])) return null; // an existing process: no command
        if (/^(-[cn]|--(class|classdata))$/.test(w[k])) k++;
        k++;
      }
      continue;
    }
    if (c === 'setsid') { k++; while (k < w.length && w[k].startsWith('-')) k++; continue; }
    if (c === 'busybox') { k++; continue; } // busybox rm x: the applet is the command
    if (c === 'flock') { // flock [opts] file cmd ..., flock [opts] file -c 'cmd'
      const opts = () => {
        for (; k < w.length && w[k].startsWith('-'); k++) {
          if (/^(-c|--command)$/.test(w[k])) return w[k + 1] || '';
          if (/^(-[wE]|--(timeout|wait|conflict-exit-code))$/.test(w[k])) k++;
        }
        return null;
      };
      k++;
      let cmd = opts();
      if (cmd === null) { k++; cmd = opts(); } // past the lock file
      if (cmd !== null) return { inner: cmd, timed };
      continue;
    }
    if (c === 'watch') { // watch runs its words through sh -c
      k++;
      while (k < w.length && w[k].startsWith('-')) { if (/^(-[nq]|--(interval|equexit))$/.test(w[k])) k++; k++; }
      return { inner: w.slice(k).join(' '), timed };
    }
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
      let j = k + 1, s = false;
      for (; j < w.length && /^[-+]./.test(w[j]); j++) {
        if (w[j] === '--') { j++; break; }
        if (/^-[a-zA-Z]*c[a-zA-Z]*$/.test(w[j])) return { inner: w[j + 1] || '', timed };
        if (/^-[a-zA-Z]*s[a-zA-Z]*$/.test(w[j])) s = true;
        if (/^([-+]o|--rcfile|--init-file)$/.test(w[j])) j++;
      }
      // a script file is not looked into; with none the shell runs its stdin (run() reads what it is fed)
      return { w: w.slice(k), timed, stdin: s || j >= w.length || w[j] === '-' };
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

// A word for a reason shown to the model (a branch, a file); the log takes only names from the lists below, so that a
// secret standing where a command name goes (./tok-sk_live_... or git SECRET) never reaches it.
const tok = (x) => /^[A-Za-z0-9_.@+:\/-]{1,48}$/.test(x) ? x : '?';
const CMDS = new Set(('git node nodejs npm npx python python3 pip pip3 bash sh zsh dash ksh ls cat head tail grep egrep fgrep rg ' +
  'find sed awk cut sort uniq wc tr tee echo printf test [ [[ true false cd pushd popd pwd mkdir cp mv ln touch chmod ' +
  'chown stat file du df diff cmp comm jq curl wget tar gzip gunzip zip unzip xxd od base64 sha1sum sha256sum md5sum ' +
  'date env export set unset source . which type readlink realpath dirname basename ps free uptime uname whoami id ' +
  'hostname nproc lsof ss netstat ffmpeg ffprobe gh adb make tree less column paste join nl rev seq mktemp tac strings ' +
  'hexdump iconv perl openssl dig ping nc printenv read wait exit return local declare let trap ulimit umask ' +
  'rm unlink shred rmdir kill pkill killall sleep timeout xargs watch flock python3.11 chromium npm-run-all').split(' '));
const GITS = new Set(('add am apply archive bisect blame branch bundle cat-file check-ignore cherry cherry-pick clean clone ' +
  'commit config count-objects describe diff diff-tree fetch for-each-ref format-patch fsck gc grep hash-object help ' +
  'init lfs log ls-files ls-remote ls-tree maintenance merge merge-base mv name-rev notes prune pull push range-diff ' +
  'rebase reflog remote repack replace reset restore rev-list rev-parse revert rm shortlog show show-ref sparse-checkout ' +
  'stash status submodule switch symbolic-ref tag update-index update-ref var verify-commit version whatchanged worktree').split(' '));
function headOf(w, cwd) {
  const c = base(w[0]);
  if (c === 'git') { const s = gitSub(w.slice(1), cwd).sub; return GITS.has(s) ? 'git ' + s : 'git'; }
  if (c === 'node' || c === 'nodejs') {
    const n = nodeScript(w.slice(1)), s = n && base(n.script);
    return s && /^[a-z0-9][a-z0-9_.-]{0,23}\.(mjs|cjs|js)$/.test(s) ? 'node ' + s : 'node';
  }
  return CMDS.has(c) ? c : '?';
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
  rm: 'rm, unlink and shred (and mv onto /dev/null) are refused here (CLAUDE.md, "No approval prompts"): leave clean-up for the person and say what is left; temporary files go in the scratchpad, so nothing has to be deleted.',
  rmdir: 'rmdir deletes, and Auto mode asks before deletions: leave clean-up for the person and say what is left.',
  'find-delete': 'find -delete deletes, and Auto mode asks before deletions: leave clean-up for the person and say what is left.',
  kill: 'kill, pkill and killall are refused here: let a background command end by itself (timeout <s> ..., for tools/collab.mjs timeout -k 20 <s> ...).',
  sleep: 'A bare sleep is refused here: a wait is node -e "setTimeout(()=>{},N)", or a background command with an until-loop.',
  'git-clean': 'git clean throws work away: leave untracked files for the person and say what is left (a dry run, git clean -n, passes).',
  'reset-hard': 'git reset --hard throws work away: commit or keep the changes; to bring a branch forward, git merge --ff-only <commit>.',
  stash: 'git stash is refused here: commit your own files by explicit path and leave other agents\' work in progress alone.',
  'branch-D': 'git branch -D is refused here: git branch -d deletes a merged branch.',
  'worktree-force': 'git worktree remove --force is refused here: git worktree remove of a clean, merged worktree works; otherwise leave it for the person.',
  'push-force': 'A forced push (--force, -f, --force-with-lease or a + refspec) is refused: merge GitHub\'s branch instead (git fetch origin <branch> && git merge origin/<branch>), no rebase.',
  'push-delete': 'A push that deletes a branch on GitHub is refused: delete nothing on your own word.',
  'push-branch': 'Only dev is pushed (main on the owner\'s word): ask the owner first (multiple choice) for any other branch; worktrees live only on this machine.',
  'push-unknown': 'The guard could not read the current branch for this bare git push: only dev is pushed (main on the owner\'s word).',
  'push-var': 'The guard could not read where this git push goes (a variable or a substitution): only dev is pushed (main on the owner\'s word); name the branch.',
  'push-tags': 'git push --tags pushes every local tag to GitHub: push a wanted tag by its name (git push origin <tag>).',
  'ref-drop': 'This moves or deletes a ref or old objects (git branch -f, git update-ref, git reflog expire or delete, git gc --prune=now, git prune), which can drop commits: git merge --ff-only <commit> brings a branch forward; leave the rest for the person.',
  'shell-stdin': 'A shell fed through a pipe runs what it is given, and the guard cannot read it: run the commands themselves, so that they can be judged.',
  'checkout-dirty': 'This git checkout / git restore would throw away uncommitted changes: leave the file (it may be another agent\'s work in progress) or commit it first.',
  'checkout-force': 'git checkout -f / git switch --discard-changes would throw away uncommitted changes in this checkout: commit them first or leave them.',
  'checkout-unknown': 'The guard could not read git status for this checkout / restore: make sure it throws no uncommitted work away.',
  'bench-cancel': 'bench.mjs cancel is refused (Auto mode refused it on 7 December 2026): queue send reload and let the plan fail or run out; a measuring job goes before the long run by itself.',
  'smoke-blocks': 'smoke-all.mjs takes --blocks <id,id>: since 17 December 2026 the tool itself refuses a bare --blocks and an unknown flag such as --block with exit 2 (a bare --blocks once started the whole suite); this rule stays as a second net.',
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
      if (rg && (n === '--files' || n === '--files-with-matches')) return; // names only, or a file's first match: quick
      if (n === '--regexp' || n === '--file') pat = true;
      if (!o.includes('=') && (rg ? RG_VAL : GREP_VAL).has(n)) k++;
      continue;
    }
    if (o.length > 1 && o[0] === '-') {
      for (let j = 1; j < o.length; j++) {
        const ch = o[j];
        if (!rg && (ch === 'r' || ch === 'R')) rec = true;
        if (rg && ch === 'l') return;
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

// A refspec that is the current branch by substitution: read it with branchOf (the substitution runs in the shell's cwd).
const CURRENT = /^\$\(git (branch --show-current|rev-parse --abbrev-ref HEAD|symbolic-ref (-q )?--short (-q )?HEAD)\)$/;

function push(r, dir, cwd, hit) {
  let force = false, del = false, dry = false, all = false, tags = false;
  const pos = [];
  for (let k = 0; k < r.length; k++) {
    const o = r[k];
    if (o === '--') { pos.push(...r.slice(k + 1)); break; }
    if (o.startsWith('--')) {
      const n = o.split('=')[0];
      if (/^--(force|force-with-lease|force-if-includes)$/.test(n)) force = true;
      else if (n === '--delete') del = true;
      else if (n === '--dry-run') dry = true;
      else if (n === '--tags') tags = true;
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
  if (tags) hit(W, 'push-tags');
  const specs = pos.slice(1); // the first is the remote
  const current = (d) => { const b = branchOf(d); if (b === null) hit(W, 'push-unknown'); return b; };
  if (!specs.length) {
    if (tags) return; // git push --tags alone pushes only the tags
    const b = current(dir);
    if (b && b !== 'dev' && b !== 'main') hit(R, 'push-branch', `This bare git push pushes ${tok(b)}.`);
    return; // a detached HEAD: git refuses such a push by itself
  }
  for (let sp of specs) {
    if (sp.startsWith('+')) return hit(R, 'push-force');
    if (CURRENT.test(sp)) { const b = current(cwd); if (!b) continue; sp = b; }
    else if (/[$`]/.test(sp)) { hit(W, 'push-var'); continue; }
    if (sp.includes('*')) return hit(R, 'push-branch', 'A refspec pattern pushes every branch it matches.');
    const at = sp.indexOf(':');
    if (at === 0) return hit(R, 'push-delete');
    let dst = at < 0 ? sp : sp.slice(at + 1);
    if (dst === 'HEAD' || dst === '@') { const b = current(dir); if (!b) continue; dst = b; }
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

// bench.mjs reads its command first; a flag put in front of it (--hs q3x cancel 3) is read past all the same: cancel
// after nothing but flags and their values.
function benchCancel(a) {
  const at = a.indexOf('cancel');
  return at >= 0 && a.slice(0, at).every((o, k) => o.startsWith('-') || (k > 0 && a[k - 1].startsWith('--')));
}

// One simple command (past its wrappers). Returns true for git push and git merge (the pipe rule's targets).
function check(w, ctx, hit) {
  const c = base(w[0]), a = w.slice(1);
  if (c === 'rm' || c === 'unlink' || c === 'shred') return hit(R, 'rm');
  if (c === 'mv' && a.length > 1 && a[a.length - 1] === '/dev/null') return hit(R, 'rm');
  if (c === 'rmdir') return hit(W, 'rmdir');
  if (c === 'kill' || c === 'pkill' || c === 'killall') return hit(R, 'kill');
  if (c === 'sleep') { if (a.length && !ctx.timed && !ctx.bg) hit(W, 'sleep'); return; } // sleep alone only prints its usage
  if (c === 'find') {
    for (let k = 0; k < a.length; k++) {
      if (a[k] === '-delete') hit(W, 'find-delete');
      if (/^-(exec|execdir|ok|okdir)$/.test(a[k])) {
        let e = k + 1;
        while (e < a.length && a[e] !== ';' && a[e] !== '+') e++;
        const u = unwrap(a.slice(k + 1, e), ctx.timed);
        if (u && u.inner !== undefined) ctx.sub(u.inner, u.timed); // -exec sh -c 'rm {}'
        else if (u && u.w && u.w.length) check(u.w, { ...ctx, timed: u.timed }, hit);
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
    if (s === 'bench.mjs' && benchCancel(n.args)) return hit(R, 'bench-cancel');
    if (s === 'smoke-all.mjs') {
      const at = n.args.indexOf('--blocks'), v = n.args[at + 1];
      if (n.args.includes('--block') || n.args.includes('--blocks=') || (at >= 0 && (v === undefined || v.startsWith('-')))) hit(W, 'smoke-blocks');
    }
    return;
  }
  if (c !== 'git') return;
  const { sub, r, dir } = gitSub(a, ctx.cwd);
  const cl = (o) => /^-[a-zA-Z]+$/.test(o) ? o.slice(1) : '';
  if (sub === 'clean') { // a dry run (-n, --dry-run) without -f only lists
    const dry = r.some((o) => o === '--dry-run' || cl(o).includes('n')), force = r.some((o) => o === '--force' || cl(o).includes('f'));
    if (!dry || force) hit(R, 'git-clean');
    return;
  }
  if (sub === 'stash') return hit(R, 'stash');
  if (sub === 'reset' && r.includes('--hard')) return hit(R, 'reset-hard');
  if (sub === 'branch') {
    const del = r.some((o) => o === '--delete' || cl(o).includes('d')), force = r.some((o) => o === '--force' || cl(o).includes('f'));
    if (r.some((o) => cl(o).includes('D')) || (del && force)) hit(R, 'branch-D');
    else if (force) hit(W, 'ref-drop'); // git branch -f x <rev> moves x, and can drop its commits
    return;
  }
  if (sub === 'update-ref' || sub === 'prune' || (sub === 'reflog' && /^(expire|delete)$/.test(r[0] || ''))
    || (sub === 'gc' && r.some((o) => /^--prune=(now|all)$/.test(o)))) return hit(W, 'ref-drop');
  if (sub === 'worktree') { if (r[0] === 'remove' && r.some((o) => o === '--force' || cl(o).includes('f'))) hit(R, 'worktree-force'); return; }
  if (sub === 'checkout' || sub === 'restore' || sub === 'switch') return discard(sub, r, dir, hit);
  if (sub === 'rev-parse') {
    if (r.some((o) => o === '--short' || o.startsWith('--short=')) && r.filter((o) => !o.startsWith('-')).length >= 2) hit(W, 'revparse-two');
    return;
  }
  if (sub === 'push') { push(r, dir, ctx.cwd, hit); return true; }
  if (sub === 'merge') return true;
}

// A pipe on a step of an && chain that ends in git push or git merge, read per nesting level, without pipefail; only a
// piped step whose failure matters counts (git, node, a script runner), not ls | wc -l.
const MATTERS = new Set(['git', 'node', 'nodejs', 'npm', 'npx', 'python', 'python3', 'make', 'sh', 'bash', 'zsh', 'dash']);
function pipeRule(cmds, text, hit) {
  if (/\bpipefail\b/.test(text)) return;
  const lv = new Map();
  for (const x of cmds) { if (!lv.has(x.lvl)) lv.set(x.lvl, []); lv.get(x.lvl).push(x); }
  for (const list of lv.values()) {
    let piped = false, inPipe = false;
    for (const x of list) {
      if (x.pm && piped) { hit(W, 'pipe-chain'); return; }
      if (x.sep === '|') { if (MATTERS.has(x.c)) inPipe = true; } else if (x.sep === '&&') { if (inPipe) piped = true; inPipe = false; } else { piped = false; inPipe = false; }
    }
  }
}

// A shell that reads its stdin runs what it is fed: a here-string or heredoc of its own, or echo, printf or cat <<EOF
// before it in the pipe, read as its script; anything else piped in is not seen, and warns when it holds rm or kill.
function feed(cmds, idx, x, timed, sub, hit) {
  const docs = (f) => { for (const h of f.here || []) sub(h, timed); for (const d of f.docs || []) sub(d.body, timed); };
  docs(x);
  for (let j = idx - 1; j >= 0; j--) {
    const f = cmds[j];
    if (f.lvl !== x.lvl) continue; // a $( ) of its own
    if (f.sep !== '|') break;
    const u = unwrap(f.w, timed);
    if (!u || !u.w) continue;
    const c = base(u.w[0]);
    if (c === 'echo' || c === 'printf') sub(u.w.slice(1).filter((o) => !/^-[neE]+$/.test(o)).join(' ').replace(/\\n/g, '\n'), timed);
    else if (c === 'cat' && (f.here || f.docs)) docs(f);
    else if (/\b(rm|unlink|shred|kill|pkill|killall)\b/.test(u.w.join(' '))) hit(W, 'shell-stdin');
  }
}

const VAR = /^\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?$/;
function run(text, ctx, hit, heads, depth) {
  if (depth > 4 || !text) return 0;
  const cmds = [];
  parse(text, 0, false, cmds);
  let n = 0;
  const sub = (t, timed) => { n += run(t, { ...ctx, timed }, hit, heads, depth + 1); };
  for (let idx = 0; idx < cmds.length; idx++) {
    const x = cmds[idx];
    if (x.w.every((t) => ASSIGN.test(t))) { // a=rm: kept for a later $a used as the command
      for (const t of x.w) { const m = ASSIGN.exec(t)[0]; ctx.vars[m.replace(/\+?=$/, '')] = t.slice(m.length); }
      continue;
    }
    let u = unwrap(x.w, ctx.timed);
    const v = u && u.w && VAR.exec(u.w[0]);
    if (v && ctx.vars[v[1]] !== undefined) u = unwrap([...ctx.vars[v[1]].split(/\s+/).filter(Boolean), ...u.w.slice(1)], u.timed);
    if (!u) continue;
    if (u.inner !== undefined) { x.c = 'sh'; sub(u.inner, u.timed); continue; }
    const w = u.w, c = base(w[0]);
    x.c = c;
    n++;
    if (c === 'cd' || c === 'pushd') { // a cd earlier in the same command moves the later ones (git status, a bare push)
      if (w[1] && w[1] !== '-') ctx.cwd = path.resolve(ctx.cwd, w[1].replace(/^~(?=$|\/)/, os.homedir()));
      continue;
    }
    const head = headOf(w, ctx.cwd);
    if (!heads.includes(head) && heads.length < 8) heads.push(head);
    const h = (verdict, rule, more) => hit(verdict, rule, more, head);
    if (u.stdin) feed(cmds, idx, x, u.timed, sub, h);
    x.pm = check(w, { ...ctx, timed: u.timed, sub }, h) === true;
  }
  pipeRule(cmds, text, (verdict, rule) => hit(verdict, rule, undefined, 'git'));
  return n;
}

function judge(input) {
  const ti = input && typeof input.tool_input === 'object' && input.tool_input ? input.tool_input : {};
  const hits = [], heads = [];
  const ctx = { cwd: typeof input.cwd === 'string' && input.cwd ? input.cwd : process.cwd(), timed: false, bg: !!ti.run_in_background, vars: {} };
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
