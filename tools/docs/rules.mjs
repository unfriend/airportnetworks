// The rules a script can check (plan row RP, step 6): each break prints one warning; nothing is changed or refused.
// usage (from anywhere): node tools/docs/rules.mjs [--strict] [--list] [--only a,b] [--now <ISO time>] [--root <dir>]
// It checks, from the rules the docs already state that nothing else checked:
//   size       CLAUDE.md and AGENTS.md together over 46 KB (row RP said "both files rules only, about 30 KB"; the
//              owner, 14 December 2026, asked whether the split's 45 KB stands: "45 KB is fine, merge it");
//              --size-kb <n> moves the line
//   toc        a docs/agents file's table of contents not current (calls tools/docs/toc.mjs --check on every file there),
//              and a docs/agents file with headings that toc.mjs's default list leaves out (its table would go stale)
//   detail     a docs/agents file not named in AGENTS.md's "Detail files" table
//   dated      a dated handover, plan or headset-runs page in docs/ (docs/handover-2026-12-08.md ...) newer than 14
//              December 2026, or one without its frozen line under the title: new state goes to docs/now.md, the plan to
//              docs/plan.md, measurements to docs/headset-runs.md
//   now        a step line in docs/now.md older than 24 hours or without a stamp (calls tools/docs/now.mjs --check)
//   refs       a file or folder named in backticks in CLAUDE.md, AGENTS.md, docs/agents/*.md or the package docs
//              (tools/packages/*.md: the author's guide, the contract, the drawing rules) that does not exist; a
//              git-ignored path (worktrees, logs, test/local) and the paths in GONE below (deleted on the owner's word,
//              written about as history) are left out, and a GONE path that exists again is a warning of its own
//   never      CLAUDE.md's never-list and the guard hook's rules (.claude/hooks/guard.mjs, WHY) out of step: each pair
//              in NEVER below must be in both, CLAUDE.md's words in a bullet or paragraph that says No, Never, forbids or
//              refuses (a "never" turned into "avoid" warns); and every CLAUDE.md heading the hook names must still be there
//   quotes     in CLAUDE.md and AGENTS.md, an attribution "(the owner, ...)" without a date, or a quote of four words
//              or more in a paragraph that names the owner without a date in that paragraph (a quoted heading of a doc
//              is a citation, not a quote, and is left out)
//   pasted     shared.js or index.html out of step with its parts (a built file edited by hand, or parts
//              not pasted; calls tools/paste.mjs --check, 16 December 2026: edit the parts, never the built file)
//   stale      in the package docs, a fact the tree can count that has moved on (20 December 2026, the author's guide had
//              said three.js r128, 401 parts and networks-v352 long after): "three.js rN" where the app's copy
//              (three.min.js, byte for byte one of the root's three-rN.min.js) is another and the line names it nowhere
//              (a line meaning the older copy names both); "the engine's N parts", "N parts in tools/engine" or "N
//              `//#part` lines" against the //#part lines of tools/engine/e1_head.js to e7_app.js; "as it is at
//              networks-vN" against sw.js's VERSION
//   pointers   in the package docs and the templates' READMEs (tools/packages/template*/README.md, 20 December 2026: six
//              still named the guide's old "Quick start"), a pointer that leads nowhere: `<file>.md`, "<heading>" (the
//              file from the root, else beside the doc) or section N, "<heading>" (in the doc itself, or in the file named
//              just before) whose heading or bold lead is not found (its words in order among a heading's: "The cell"
//              finds "The cell (S1, 9 December 2026)"); `<file>:N` (or N-M) past the file's end or naming no file
// It cannot check (left to people and the review): whether a rule belongs in AGENTS.md or a detail file; whether a moved
// sentence kept its meaning (tools/docs/kept.mjs proves only that its words are somewhere); whether an owner's quote is
// word for word; whether a status line in docs/now.md is still true; the guard hook's own judgement of a command (its
// test, .claude/hooks/test-guard.mjs); the release files, builds and architecture page (release.mjs, the builds' and
// arch.mjs's --check own those); a reference given in prose without backticks, or a section named after a file;
// whether a `<file>:N` still points at the line it meant (DRAWING.md's table says to read each as a name).
// Exit 0 always (a warning is advice), 1 with --strict when anything warned, 2 on a usage error (an unknown check or
// argument).
// --only: the checks to run, by the names above. --now: passed to now.mjs (for tests). --root: the repository folder
// (default: this file's, two folders up); toc.mjs and now.mjs are run from that root's tools/docs/.
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const A = process.argv.slice(2);
const val = f => { const i = A.indexOf(f); return i >= 0 ? A[i + 1] : undefined; };
const ROOT = path.resolve(val('--root') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const STRICT = A.includes('--strict');
const SIZE_KB = val('--size-kb') ? Number(val('--size-kb')) : 46;
const CHECKS = ['size', 'toc', 'detail', 'dated', 'now', 'refs', 'never', 'quotes', 'pasted', 'stale', 'pointers'];
const ONLY = val('--only') ? val('--only').split(',') : CHECKS;
if (A.includes('--list')) { console.log(CHECKS.join('\n')); process.exit(0); }
const bad = ONLY.filter(c => !CHECKS.includes(c));
const FLAGS = { '--strict': 0, '--list': 0, '--only': 1, '--size-kb': 1, '--now': 1, '--root': 1 };
for (let i = 0; i < A.length; i++) {
  if (!(A[i] in FLAGS)) { console.log(`rules.mjs: unknown argument ${A[i]} (flags: ${Object.keys(FLAGS).join(' ')})`); process.exit(2); }
  i += FLAGS[A[i]];
}
if (bad.length || Number.isNaN(SIZE_KB)) { console.log(`rules.mjs: unknown check ${bad.join(', ') || '--size-kb'} (checks: ${CHECKS.join(', ')})`); process.exit(2); }

const warns = [];
const warn = (check, msg) => warns.push(`${check}: ${msg}`);
const P = (...x) => path.join(ROOT, ...x);
const read = f => { try { return fs.readFileSync(P(f), 'utf8'); } catch { return null; } };
const agentFiles = () => { try { return fs.readdirSync(P('docs/agents')).filter(f => f.endsWith('.md')).sort().map(f => `docs/agents/${f}`); } catch { return []; } };
// the package docs a story's author reads: the guide, the contract, the drawing rules
const pkgDocs = () => { try { return fs.readdirSync(P('tools/packages')).filter(f => f.endsWith('.md')).sort().map(f => `tools/packages/${f}`); } catch { return []; } };
// the templates' READMEs (tools/packages/template*/README.md): read by pointers alone (each new story's author meets one)
const tplDocs = () => { try { return fs.readdirSync(P('tools/packages')).filter(d => /^template(-|$)/.test(d) && read(`tools/packages/${d}/README.md`) !== null).sort().map(d => `tools/packages/${d}/README.md`); } catch { return []; } };
// a heading's words, lower case; and whether a quoted heading q stands in h: its words a run of h's, or, where q leaves
// words out with "...", each piece a run, in order ("The cell (S1)" in "The cell (S1, 9 December 2026)")
const words = t => t.toLowerCase().replace(/[`*_]/g, '').split(/[^a-z0-9@#~'’]+/).map(w => w.replace(/^['’]+|['’]+$/g, '')).filter(Boolean);
const runAt = (p, h, from) => { for (let i = from; i + p.length <= h.length; i++) if (p.every((w, k) => h[i + k] === w)) return i + p.length; return -1; };
const stands = (q, h) => { let at = 0; for (const p of q.split(/\.\.\.|…/).map(words).filter(x => x.length)) if ((at = runAt(p, h, at)) < 0) return false; return true; };
const run = (script, args) => spawnSync(process.execPath, [P('tools/docs', script), ...args], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
const DATE = new RegExp(`\\b(\\d{1,2} (${MONTHS})|(${MONTHS}) \\d{4}|\\d{4}-\\d{2}-\\d{2})\\b`);

// Paths written about as deleted (each with where the docs say so); git history keeps them.
const GONE = {
  'tools/design/': 'the design room, deleted on 7 December 2026', 'tools/design/props.json': 'the design room',
  'tools/design/SPEC.md': 'the design room', 'tools/design/build.mjs': 'the design room', 'stories/design.js': 'the design room',
  'packages/landing/': 'deleted on 6 December 2026', 'packages/order.json': 'gone on 4 December 2026',
  'tools/packages/move.mjs': 'deleted on 7 December 2026', 'tools/robots/': 'moved into packages/robots/',
  'tools/layer/': 'layer.js and its tools, gone in v277', 'tools/cdk5/': 'cdk5 on its fork, before the package',
  'stories/cdk5.js': 'cdk5 on its fork, before the package', 'packages/cdk5/models/': 'deleted on 7 December 2026',
};
// CLAUDE.md's never-list against the guard hook's rules: [the words CLAUDE.md must hold, the rule guard.mjs's WHY must hold]
const NEVER = [
  ['`rm`', 'rm'], ['`unlink`', 'rm'], ['`git clean`', 'git-clean'], ['`git reset --hard`', 'reset-hard'],
  ['`git push --force`', 'push-force'], ['`git branch -D`', 'branch-D'], ['remove --force`', 'worktree-force'],
  ['`git checkout -- <file>`', 'checkout-dirty'], ['`git stash`', 'stash'], ['`kill`', 'kill'], ['`pkill`', 'kill'],
  ['bare `sleep`', 'sleep'], ['bench.mjs cancel', 'bench-cancel'], ['bare `--blocks`', 'smoke-blocks'],
];

const checks = {
  size() {
    const n = ['CLAUDE.md', 'AGENTS.md'].reduce((s, f) => s + Buffer.byteLength(read(f) || '', 'utf8'), 0);
    if (n > SIZE_KB * 1024) warn('size', `CLAUDE.md and AGENTS.md are ${(n / 1024).toFixed(1)} KB together, over ${SIZE_KB} KB: every agent reads both at its start; move how-to to docs/agents, reasons to docs/history.md`);
  },
  toc() {
    const files = agentFiles();
    if (!files.length) return;
    const r = run('toc.mjs', ['--check', ...files]);
    if (r.error || r.status !== 0) for (const l of (r.stdout || String(r.error)).split('\n')) if (l && !/: current/.test(l)) warn('toc', `${l.trim()} (run node tools/docs/toc.mjs)`);
    const m = /const DEF = \[([^\]]*)\]/.exec(read('tools/docs/toc.mjs') || '');
    const def = m ? [...m[1].matchAll(/'([^']+)'/g)].map(x => `docs/agents/${x[1]}.md`) : [];
    for (const f of files) if (!def.includes(f) && /^#{2,} /m.test(read(f))) warn('toc', `${f} has headings but is not in tools/docs/toc.mjs's default list, so its table goes stale unseen`);
  },
  detail() {
    const t = read('AGENTS.md') || '';
    const sec = (/^## Detail files[^\n]*\n([\s\S]*?)(?=^## )/m.exec(t) || [, ''])[1];
    for (const f of agentFiles()) if (!sec.includes('`' + f + '`')) warn('detail', `${f} is not in AGENTS.md's "Detail files" table`);
  },
  dated() {
    let names = [];
    try { names = fs.readdirSync(P('docs')); } catch { return; }
    for (const n of names.sort()) {
      const m = /^(handover|plan|headset-runs)-(\d{4}-\d{2}-\d{2})(-[\w-]+)?\.md$/.exec(n);
      if (!m) continue;
      const to = { handover: 'docs/now.md', plan: 'docs/plan.md', 'headset-runs': 'docs/headset-runs.md' }[m[1]];
      if (m[2] > '2026-12-14') { warn('dated', `docs/${n} is a new dated page: write into ${to} instead (one running page, rewritten in place)`); continue; }
      const l2 = (read(`docs/${n}`) || '').split('\n')[1] || '';
      if (!/^#### Frozen/.test(l2)) warn('dated', `docs/${n} has no frozen line under its title (line 2, "#### Frozen as of ..."): nothing more is written there; ${to} is the running page`);
    }
  },
  now() {
    if (read('docs/now.md') === null) return warn('now', 'docs/now.md is missing');
    const r = run('now.mjs', ['--check', ...(val('--now') ? ['--now', val('--now')] : [])]);
    if (r.error || r.status !== 0) for (const l of (r.stdout || String(r.error)).split('\n')) if (l.trim()) warn('now', `${l.trim()} (run node tools/docs/now.mjs)`);
  },
  refs() {
    const TOP = /^(\.claude|docs|tools|packages|relay|stories|examples|fonts|bench|whatsnew)\//;
    const found = new Map();
    for (const f of ['CLAUDE.md', 'AGENTS.md', ...agentFiles(), ...pkgDocs()]) {
      (read(f) || '').split('\n').forEach((l, i) => {
        for (const m of l.matchAll(/`([^`\s]+)`/g)) {
          const p = m[1].replace(/[),.;]+$/, '').replace(/:\d+(-\d+)?$/, '');
          if (!TOP.test(p) || /[<>*{}$|?[\]:]/.test(p) || p.includes('..')) continue;
          if (!found.has(p)) found.set(p, `${f}:${i + 1}`);
        }
      });
    }
    const missing = [...found.keys()].filter(p => !fs.existsSync(P(p)));
    let ignored = new Set();
    if (missing.length) {
      const r = spawnSync('git', ['check-ignore', '--no-index', '--stdin'], { cwd: ROOT, input: missing.join('\n') + '\n', encoding: 'utf8' });
      ignored = new Set((r.stdout || '').split('\n').filter(Boolean));
    }
    for (const p of missing) if (!ignored.has(p) && !GONE[p]) warn('refs', `${found.get(p)} names \`${p}\`, which does not exist`);
    for (const p of Object.keys(GONE)) if (fs.existsSync(P(p))) warn('refs', `${p} exists again: take it out of GONE in tools/docs/rules.mjs`);
  },
  never() {
    const c = read('CLAUDE.md'), g = read('.claude/hooks/guard.mjs');
    if (c === null) return warn('never', 'CLAUDE.md is missing');
    if (g === null) return warn('never', '.claude/hooks/guard.mjs is missing');
    const why = (/const WHY = \{([\s\S]*?)\n\};/.exec(g) || [, ''])[1];
    const rules = new Set([...why.matchAll(/^\s*'?([\w-]+)'?:/gm)].map(x => x[1]));
    // an item is a bullet or a paragraph; the words must stand in one that forbids (no, never, forbids, refuses)
    const items = c.split(/\n(?=\s*\n|- )/);
    for (const [words, rule] of NEVER) {
      if (!c.includes(words)) warn('never', `CLAUDE.md's never-list no longer holds ${words}, which the guard hook refuses (rule ${rule}): put it back, or change the hook and NEVER here together`);
      else if (!items.some(t => t.includes(words) && /\b(no|never|forbids|refuses)\b/i.test(t))) warn('never', `CLAUDE.md names ${words} only in an item that no longer forbids it (no "No", "Never", "forbids" or "refuses"), while the guard hook refuses it (rule ${rule})`);
      if (!rules.has(rule)) warn('never', `the guard hook has no rule ${rule} for ${words} in CLAUDE.md's never-list`);
    }
    const heads = new Set(c.split('\n').filter(l => /^#+ |^\*\*[^*]+\*\*/.test(l)).map(l => l.replace(/^#+ /, '').replace(/^\*\*([^*]+)\*\*.*/, '$1').replace(/\.$/, '')));
    for (const m of g.matchAll(/CLAUDE\.md \(?"([^"]+)"(?:, "([^"]+)")?/g)) for (const h of [m[1], m[2]].filter(Boolean)) {
      if (![...heads].some(x => x.startsWith(h))) warn('never', `.claude/hooks/guard.mjs names the CLAUDE.md heading "${h}", which is gone: keep the heading, or change the hook's words and run node .claude/hooks/test-guard.mjs`);
    }
  },
  quotes() {
    const heads = [];
    const addHeads = d => { let n = []; try { n = fs.readdirSync(P(d)); } catch { return; } for (const f of n) if (f.endsWith('.md')) for (const l of (read(path.join(d, f)) || '').split('\n')) if (/^#+ /.test(l)) heads.push(l.replace(/^#+ /, '')); };
    for (const d of ['docs', 'docs/agents', 'docs/history', 'tools/engine', 'tools/packages', 'tools/bench', 'tools/voice', 'tools/logbook', 'tools/studio', 'tools/nets']) addHeads(d);
    for (const f of ['CLAUDE.md', 'AGENTS.md']) {
      const lines = (read(f) || '').split('\n');
      let para = [], at = 0;
      const flush = () => {
        const t = para.join(' ');
        if (t) {
          for (const m of t.matchAll(/\(the owner(?:'s [^,)]*)?,([^)]*)\)/g)) if (!DATE.test(m[1])) warn('quotes', `${f}:${at} attributes to the owner without a date: "${m[0].slice(0, 60)}"`);
          if (/\bowner\b/.test(t) && !DATE.test(t)) for (const m of t.matchAll(/"([^"]+)"/g)) {
            const q = m[1];
            if (q.split(/\s+/).length < 4 || heads.some(h => h.includes(q))) continue;
            warn('quotes', `${f}:${at} quotes "${q.slice(0, 60)}" beside the owner with no date: date it, or move the words to docs/history.md`);
          }
        }
        para = [];
      };
      lines.forEach((l, i) => {
        if (!l.trim() || /^#+ /.test(l) || /^- /.test(l) || /^\|/.test(l)) flush();
        if (l.trim() && !/^#+ /.test(l)) { if (!para.length) at = i + 1; para.push(l.trim()); }
        if (/^\|/.test(l)) flush();
      });
      flush();
    }
  },
  pasted() {
    if (read('tools/paste.mjs') === null) return;
    const r = spawnSync(process.execPath, [P('tools/paste.mjs'), '--check', '--root', ROOT], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
    if (r.error || r.status !== 0) for (const l of (r.stdout || String(r.error)).split('\n')) if (l.trim() && !/ is in step /.test(l)) warn('pasted', l.trim());
  },
  stale() {
    const main = (() => { try { return fs.readFileSync(P('three.min.js')); } catch { return null; } })();
    let three = null, names = [];
    try { names = fs.readdirSync(ROOT); } catch { /* no root */ }
    if (main) for (const n of names) if (/^three-r\d+\.min\.js$/.test(n) && fs.readFileSync(P(n)).equals(main)) three = n.match(/\d+/)[0];
    let parts = null;
    try { for (const f of fs.readdirSync(P('tools/engine'))) if (/^e[1-7]_\w+\.js$/.test(f)) parts = (parts || 0) + ((read(`tools/engine/${f}`) || '').match(/^\/\/#part /gm) || []).length; } catch { /* no engine */ }
    const ver = (/VERSION = 'networks-v(\d+)'/.exec(read('sw.js') || '') || [])[1];
    for (const f of pkgDocs()) (read(f) || '').split('\n').forEach((l, i) => {
      const at = `${f}:${i + 1}`;
      if (three) for (const m of l.matchAll(/three\.js r(\d+)\b/g)) if (m[1] !== three && !new RegExp(`\\br${three}\\b`).test(l)) warn('stale', `${at} says three.js r${m[1]}: the app's is r${three} (three.min.js); write r${three}, or name both where the older copy is meant`);
      if (parts !== null) for (const m of l.matchAll(/\bengine's (\d+) parts\b|\b(\d+) parts in `?tools\/engine|\b(\d+) `\/\/#part` lines/g)) {
        const n = +(m[1] || m[2] || m[3]);
        if (n !== parts) warn('stale', `${at} counts ${n} engine parts: tools/engine/e1_head.js to e7_app.js hold ${parts} //#part lines; drop the count, or say how to count them`);
      }
      if (ver) for (const m of l.matchAll(/\bas it is at networks-v(\d+)/g)) if (m[1] !== ver) warn('stale', `${at} describes the app as it is at networks-v${m[1]}: sw.js's VERSION is networks-v${ver}`);
    });
  },
  pointers() {
    const lead = new Map();
    // a file's headings and bold leads, as word lists, each with its line (to scope a section)
    const heads = f => {
      if (!lead.has(f)) {
        const t = read(f);
        lead.set(f, t === null ? null : t.split('\n').flatMap((l, i) => [...(/^#+ +(.*)$/.exec(l) ? [/^#+ +(.*)$/.exec(l)[1]] : []), ...[...l.matchAll(/\*\*([^*]+)\*\*/g)].map(m => m[1])].map(h => ({ i, h, w: words(h) }))));
      }
      return lead.get(f);
    };
    // the lines of a file's section N (## N. ...), or the whole file
    const span = (f, n) => {
      const L = (read(f) || '').split('\n'), a = L.findIndex(l => new RegExp(`^## ${n}\\. `).test(l));
      if (a < 0) return [0, L.length];
      const b = L.findIndex((l, i) => i > a && /^## /.test(l));
      return [a, b < 0 ? L.length : b];
    };
    const find = (doc, name) => {
      if (name.includes('/')) return read(name) !== null ? name : null;
      const near = path.posix.join(path.posix.dirname(doc), name);
      return read(near) !== null ? near : read(name) !== null ? name : null;
    };
    for (const doc of [...pkgDocs(), ...tplDocs()]) {
      const t = read(doc) || '', flat = t.replace(/\n/g, ' ');
      const lineOf = k => t.slice(0, k).split('\n').length;
      // `<file>.md`, "<heading>" and `<file>.md`, section N, "<heading>"; section N, "<heading>" in the doc itself (each
      // read from its file or its word section, so a stray quote elsewhere never pairs the quotes wrongly)
      const ptrs = [...flat.matchAll(/`([^`\s]+\.md)`,?\s+(?:[Ss]ection (\d+),?\s+)?"([^"]+)"/g),
        ...[...flat.matchAll(/\b[Ss]ection (\d+),?\s+"([^"]+)"/g)].filter(m => !/`[^`\s]+\.md`,?\s*$/.test(flat.slice(Math.max(0, m.index - 200), m.index))).map(m => Object.assign([m[0], undefined, m[1], m[2]], { index: m.index }))];
      for (const m of ptrs) {
        const at = `${doc}:${lineOf(m.index)}`, f = m[1] ? find(doc, m[1]) : doc;
        if (!f) { warn('pointers', `${at} points to ${m[1]}, which is neither beside it nor from the root`); continue; }
        if (!words(m[3]).length) continue;
        const [a, b] = m[2] ? span(f, m[2]) : [0, Infinity];
        if (!heads(f).some(x => x.i >= a && x.i < b && stands(m[3], x.w))) warn('pointers', `${at} points to "${m[3]}"${m[2] ? ` in section ${m[2]}` : ''} of ${f}, which has no such heading or bold lead`);
      }
      // `<file>:N` and `<file>:N-M`: a file there, long enough
      for (const m of flat.matchAll(/`([\w./-]+\.\w+):(\d+)(?:-(\d+))?`/g)) {
        const at = `${doc}:${lineOf(m.index)}`, body = read(m[1]);
        if (body === null) { warn('pointers', `${at} names ${m[1]}:${m[2]}, and there is no ${m[1]}`); continue; }
        const len = body.split('\n').length - (body.endsWith('\n') ? 1 : 0), to = +(m[3] || m[2]);
        if (to > len) warn('pointers', `${at} names ${m[1]}:${m[3] ? `${m[2]}-${m[3]}` : m[2]}, past its end (${len} lines): the line moved`);
      }
    }
  },
};

for (const c of ONLY) checks[c]();
for (const w of warns) console.log(`rules.mjs: warn ${w}`);
console.log(warns.length ? `rules.mjs: ${warns.length} warning${warns.length > 1 ? 's' : ''} (checks: ${ONLY.join(', ')})` : `rules.mjs: no warnings (checks: ${ONLY.join(', ')})`);
process.exit(STRICT && warns.length ? 1 : 0);
