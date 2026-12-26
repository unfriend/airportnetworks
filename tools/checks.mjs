// One command for every cheap check (plan row MR, row 3; the review's tools-3), the push tier's first part
// (tools/prepush.mjs, the second modularity review's row 3): every cheap check of the generators' table
// (tools/lib/manifest.mjs, CHECKS) in its order, one line a check, then a total.
//   node tools/checks.mjs                every cheap check (no browser, none over about 20 s): exit 1 when one is red
//   node tools/checks.mjs --all          also those that need a browser or take long (the examples, the spatial layout,
//                                        the contract test, the draw lab's page)
//   node tools/checks.mjs <name> ...     those checks alone, each its own command (the names: --list)
//   node tools/checks.mjs --docs         the docs checks alone (the rows that read a doc, readsDocs; a few seconds): what
//                                        the pre-push hook runs for a push that changes only docs (tools/prepush.mjs)
//   node tools/checks.mjs --list         the table: each check, its command, what it builds and what must run first
//   node tools/checks.mjs --write-doc    writes docs/agents/releases.md's "Built files" table from the table (then run
//                                        node tools/docs/toc.mjs); the check "built-files" fails while they differ
//   --since <commit>: the commit "syntax" compares with (default: where this branch left dev on GitHub, origin/dev)
//   --table <file>: another table module (the tests' made-up rows)
// A line a check: ok, FAIL or warn (a red that only warns: docs/now.md's old step lines), its name, its seconds and the
// tool's last line; a FAIL is followed by the tool's first error lines. node tools/engine/all.mjs --check already runs
// home, pack, the studio, the miniatures, the hooks, the uses, takenby and the scan: a full run does not run them again
// (their lines say "in stories"), and runs one alone only when the stories' check failed, to name it. tools/release.mjs
// --check also runs scan, home, pack and paste (about a second). Exit codes: 0 every check green, 1 one red, 2 a usage
// error (an unknown flag or name).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { args } from './lib/args.mjs';
import vm from 'node:vm';
import { assemble, kitText, partsOf } from './engine/late.mjs';
import { ALIAS } from './engine/pack.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
const DOC = 'docs/agents/releases.md', START = '<!-- built (node tools/checks.mjs --write-doc) -->', END = '<!-- /built -->';

// ---- the "Built files" table, printed from the rows: one line a row with doc, its check names (its own and its parts')
export function docTable(rows) {
  const names = new Set(rows.map(r => r.name)), bad = [];
  for (const r of rows) {
    if (r.part && !names.has(r.part)) bad.push(`${r.name}: part of ${r.part}, which is no row`);
    else if (r.part && !rows.find(x => x.name === r.part).doc) bad.push(`${r.name}: part of ${r.part}, which has no doc`);
    if (r.writes && r.writes.length && !r.doc && !r.part) bad.push(`${r.name} writes ${r.writes.join(', ')} but has no doc row and is part of none`);
  }
  if (bad.length) throw new Error('the table: ' + bad.join('; '));
  const L = ['| Built file | Source | Build | Check (`node tools/checks.mjs <name>`) |', '| --- | --- | --- | --- |'];
  for (const r of rows.filter(x => x.doc)) {
    const own = [r, ...rows.filter(x => x.part === r.name)].filter(x => x.check).map(x => '`' + x.name + '`');
    L.push(`| ${r.doc.join(' | ')} | ${own.length ? own.join(', ') : 'none'} |`);
  }
  return L.join('\n') + '\n';
}
const docNow = root => {
  const t = fs.readFileSync(path.join(root, DOC), 'utf8'), a = t.indexOf(START), b = t.indexOf(END);
  return a < 0 || b < a ? { t, cur: null } : { t, a: a + START.length + 1, b, cur: t.slice(a + START.length + 1, b) };
};

// ---- where a changed script is parsed (the modularity and code review, plan row MR, row 8): a part that never parses alone
// ("Identifier 'EXV' has already been declared") is parsed as what it goes into. A part of shared.js (tools/shell/shared/)
// as the pasted shared.js; a part of the studio (tools/studio/engine/e*.js) as the built stories/studio.js; a part of the
// engine (tools/engine/e*.js, kit.js, the defaults in tools/engine/defaults/) as every story the engine puts together, each
// main.js put together with the parts as they are now (engine.js holds the parts as strings, so node --check of it proves
// nothing of them; the builds' --check proves the built files current, not that they parse); a story's own engine file
// (packages/<key>/src/engine/) as that story's program. The parts of index.html (tools/shell/index/*.js) each parse alone
// (17 December 2026), so each is checked by itself. Returns { files, stories: [keys] or '*' }
export function syntaxTargets(files) {
  const out = new Set(), keys = new Set();
  let every = false;
  for (const f of files) {
    if (/^tools\/shell\/shared\/[^/]+\.js$/.test(f)) out.add('shared.js');
    else if (/^tools\/studio\/engine\/e[^/]*\.js$/.test(f)) out.add('stories/studio.js');
    else if (/^tools\/engine\/(?:defaults\/(?:film\/)?)?[^/]+\.js$/.test(f)) every = true;
    else { const m = /^packages\/([^/]+)\/src\/engine\/[^/]+\.js$/.exec(f); if (m) keys.add(m[1]); else out.add(f); }
  }
  return { files: [...out], stories: every ? '*' : [...keys].sort() };
}
// the engine's parts as a story is put together with them, read from a tree (tools/engine/pack.mjs packed(), for any root)
export function engineParts(root) {
  const d = path.join(root, 'tools/engine'), parts = {};
  for (const f of fs.readdirSync(d).filter(f => /^e\d.*\.js$/.test(f)).sort()) parts[f.slice(0, -3)] = partsOf(fs.readFileSync(path.join(d, f), 'utf8'), f.slice(0, -3));
  return { parts, kit: kitText(fs.readFileSync(path.join(d, 'kit.js'), 'utf8')), alias: ALIAS };
}
// each story's program parsed (not run): a story the engine puts together (story.json's engine) as its main.js put together
// with the parts P; any other by its main.js as it is. keys: a list, or '*' for every package. Returns [line] for each that
// does not parse, and n, how many were read
export function storiesParse(root, keys, P) {
  const dir = path.join(root, 'packages'), bad = [];
  const list = (keys === '*' ? fs.readdirSync(dir).sort() : keys).filter(k => fs.existsSync(path.join(dir, k, 'main.js')));
  for (const k of list) {
    const f = `packages/${k}/main.js`, text = fs.readFileSync(path.join(root, f), 'utf8');
    let sj = {};
    try { sj = JSON.parse(fs.readFileSync(path.join(dir, k, 'story.json'), 'utf8')); } catch (e) { /* none: as it is */ }
    let prog = text, as = f;
    if (Number.isInteger(sj.engine) && sj.engine >= 1) {
      try { P = P || engineParts(root); prog = assemble(text, P.parts, P.kit, P.alias); as = `${f} put together with the engine's parts`; }
      catch (e) { bad.push(`${f}: could not be put together: ${e.message}`); continue; }
    }
    try { new vm.Script(prog, { filename: as }); } catch (e) { bad.push(`${as}: ${e.message} (${String(e.stack || '').split('\n')[0].replace(as + ':', 'line ')})`); }
  }
  return { bad, n: list.length };
}

// ---- the checks run inside this file
const INTERNAL = {
  // node --check on every script changed since the base (and not committed, and new): a syntax error found before a push
  // (a part that never parses alone is parsed as what it goes into: syntaxTargets above)
  syntax(root, o) {
    const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    let base = o.since;
    try { if (!base) { try { base = git('merge-base', 'HEAD', 'origin/dev'); } catch (e) { base = 'HEAD'; } } git('rev-parse', '--verify', base + '^{commit}'); }
    catch (e) { return { ok: false, last: `--since ${base}: no such commit` }; }
    let files;
    try { files = [...new Set([...git('diff', '--name-only', '--diff-filter=ACMR', base).split('\n'), ...git('ls-files', '--others', '--exclude-standard').split('\n')])]; }
    catch (e) { return { ok: true, last: 'no git here: nothing to compare (skipped)' }; }
    const T = syntaxTargets(files);
    files = T.files.filter(f => /\.(m?js|cjs)$/.test(f) && fs.existsSync(path.join(root, f))).sort();
    const bad = [];
    for (const f of files) {
      const r = spawnSync(process.execPath, ['--check', path.join(root, f)], { encoding: 'utf8' });
      if (r.status !== 0) bad.push(`${f}: ${(String(r.stderr).split('\n').find(l => /Error/.test(l)) || 'does not parse').trim()}`);
    }
    const st = T.stories.length ? storiesParse(root, T.stories) : { bad: [], n: 0 };
    bad.push(...st.bad);
    const since = base === 'HEAD' ? 'HEAD' : base.slice(0, 9), all = files.length + st.n;
    const said = `${files.length} script${files.length === 1 ? '' : 's'}${st.n ? ` and ${st.n} stor${st.n === 1 ? 'y' : 'ies'} put together (a part of them changed)` : ''}`;
    return bad.length ? { ok: false, last: `${bad.length} of ${all} do not parse`, first: bad.slice(0, 5) }
      : { ok: true, last: `${said} changed since ${since}, each parses` };
  },
  // the "Built files" table in docs/agents/releases.md as the rows print it
  'built-files'(root, o) {
    let want;
    try { want = docTable(o.rows); } catch (e) { return { ok: false, last: e.message }; }
    const d = docNow(root);
    if (d.cur === null) return { ok: false, last: `${DOC} has no ${START} ... ${END} markers` };
    if (d.cur === want) return { ok: true, last: `${DOC}: the "Built files" table is as the table prints it (${want.split('\n').length - 3} rows)` };
    const have = new Set(d.cur.split('\n')), miss = want.split('\n').filter(l => l && !have.has(l)).length;
    return { ok: false, last: `${DOC}'s "Built files" table differs from tools/lib/manifest.mjs (${miss} line${miss === 1 ? '' : 's'}): run node tools/checks.mjs --write-doc, then node tools/docs/toc.mjs` };
  },
};

// ---- one row: { name, status ok|FAIL|warn, s, last, first }
const lastLine = out => (out.split('\n').map(l => l.trim()).filter(Boolean).pop() || '').slice(0, 160);
const firstErrors = out => {
  const L = out.split('\n').map(l => l.trimEnd()).filter(Boolean);
  const bad = L.filter(l => /\bFAIL\b|Error\b|out of date|out of step|not current|differs?\b|failed\b/i.test(l) && !/\b0 failed\b/.test(l));
  return (bad.length ? bad : L.slice(-3)).slice(0, 4).map(l => l.slice(0, 200));
};
export const commandOf = r => (typeof r.check === 'string' ? `(in tools/checks.mjs: ${r.check})` : r.check ? 'node ' + r.check.join(' ') : '(none)');
export function runRow(r, o) {
  const t0 = Date.now();
  let ok, last, first = [];
  if (typeof r.check === 'string') {
    const fn = INTERNAL[r.check];
    const x = fn ? fn(o.root, o) : { ok: false, last: `no check ${r.check} in tools/checks.mjs` };
    ok = x.ok; last = x.last; first = x.first || [];
  } else {
    const [f, ...a] = r.check, file = f.startsWith('-') ? f : path.join(o.root, f);
    const p = spawnSync(process.execPath, [file, ...a], { cwd: o.root, encoding: 'utf8', maxBuffer: 1 << 28, timeout: (r.timeout || 300) * 1000 });
    const out = String(p.stdout || '') + String(p.stderr || '');
    ok = p.status === 0;
    last = p.error && p.error.code === 'ETIMEDOUT' ? `over ${r.timeout || 300} s: stopped` : lastLine(out) || `(no output, exit ${p.status})`;
    if (!ok) first = firstErrors(out);
  }
  return { name: r.name, status: ok ? 'ok' : r.warn ? 'warn' : 'FAIL', s: (Date.now() - t0) / 1000, last, first };
}
// which rows a run takes: by name (each its own check), the docs checks (docs: the rows that read a doc, none left out),
// else every row with a check, the browser and slow ones with all
export function pick(rows, { names = [], all = false, docs = false } = {}) {
  if (names.length) return { run: names.map(n => rows.find(r => r.name === n)), left: [] };
  if (docs) return { run: rows.filter(r => r.check && r.readsDocs), left: [] };
  const run = rows.filter(r => r.check && (all || (!r.browser && !r.slow)));
  return { run, left: rows.filter(r => r.check && !run.includes(r)) };
}
// run them in order, a line each as it ends (print), the rows another row's check runs said after it; returns the results
export function runAll(rows, o) {
  const { run, left } = pick(rows, o), named = !!(o.names && o.names.length);
  const by = r => !named && r.by && run.some(x => x.name === r.by);
  const w = Math.max(...run.map(r => r.name.length)), res = [];
  const line = x => { o.print(`${x.status.padEnd(4)} ${x.name.padEnd(w)} ${x.s.toFixed(1).padStart(5)} s  ${x.last}`); for (const l of (x.first || []).filter(l => l.slice(0, 150) !== x.last.slice(0, 150))) o.print(`        ${l}`); };
  for (const r of run) {
    if (by(r)) continue;
    const x = runRow(r, o);
    res.push(x); line(x);
    for (const c of run.filter(c => by(c) && c.by === r.name)) {
      if (x.status === 'ok') { const y = { name: c.name, status: 'ok', s: 0, last: `in ${r.name} (${commandOf(r)})`, first: [] }; res.push(y); line(y); }
      else { const y = runRow(c, o); y.last += ` (run alone: ${r.name} was red)`; res.push(y); line(y); }
    }
  }
  const n = s => res.filter(x => x.status === s).length, secs = res.reduce((a, x) => a + x.s, 0);
  o.print(`\n${res.length} checks: ${n('ok')} ok, ${n('FAIL')} failed${n('warn') ? `, ${n('warn')} warning${n('warn') === 1 ? '' : 's'}` : ''}${left.length ? `; ${left.length} left out (a browser or over 20 s: --all, or by name: ${left.map(r => r.name).join(', ')})` : ''} (${secs.toFixed(0)} s)`);
  return { results: res, failed: n('FAIL') };
}

// ---------------------------------------------------------------- the command --
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { values: O, positionals: names } = args({
    tool: 'tools/checks.mjs', positionals: '[name ...]',
    usage: ['node tools/checks.mjs [--all | --docs] [name ...]', 'node tools/checks.mjs --list | --write-doc'],
    about: 'Every cheap check of the generators\' table (tools/lib/manifest.mjs) in its order; exit 1 when one is red.',
    flags: {
      all: { type: 'boolean', help: 'also the checks that need a browser or take over about 20 s' },
      docs: { type: 'boolean', help: 'the docs checks alone (the rows that read a doc): a push that changes only docs' },
      list: { type: 'boolean', help: 'print the table and exit' },
      'write-doc': { type: 'boolean', help: 'write docs/agents/releases.md\'s "Built files" table from the table' },
      since: { type: 'string', value: '<commit>', help: 'the commit "syntax" compares with (default: origin/dev\'s merge base)' },
      table: { type: 'string', value: '<file>', help: 'another table module exporting CHECKS (the tests\')' },
    },
  });
  const rows = (await import(O.table ? pathToFileURL(path.resolve(O.table)).href : './lib/manifest.mjs')).CHECKS;
  const print = l => console.log(l);
  const unknown = names.filter(n => !rows.some(r => r.name === n));
  const none = rows.filter(r => names.includes(r.name) && !r.check);
  if (unknown.length) { console.log(`tools/checks.mjs: no check named ${unknown.join(', ')} (node tools/checks.mjs --list)`); process.exitCode = 2; }
  else if (none.length) { for (const r of none) console.log(`tools/checks.mjs: ${r.name} has no check${r.build ? ` (build: ${r.build})` : ''}`); process.exitCode = 2; }
  else if (O.list) {
    const w = Math.max(...rows.map(r => r.name.length));
    print(`${rows.length} rows (tools/lib/manifest.mjs), in the order they run; [b] needs a browser, [s] over about 20 s (both only with --all), [w] only warns, [d] reads a doc (--docs):`);
    for (const r of rows) {
      const tags = (r.browser ? '[b]' : '') + (r.slow ? '[s]' : '') + (r.warn ? '[w]' : '') + (r.readsDocs ? '[d]' : '');
      print(`${r.name.padEnd(w)}  ${(tags || '').padEnd(6)} ~${String(r.s ?? '?').padEnd(4)} s  ${commandOf(r)}${r.by ? `  (in ${r.by})` : ''}`);
      print(`${''.padEnd(w)}  ${r.what}${r.build ? `; build: ${r.build}` : ''}${r.after && r.after.length ? `; after ${r.after.join(', ')}` : ''}`);
    }
  } else if (O['write-doc']) {
    const d = docNow(ROOT), want = docTable(rows);
    if (d.cur === null) { console.log(`${DOC} has no ${START} ... ${END} markers: put them round the "Built files" table`); process.exitCode = 1; }
    else if (d.cur === want) console.log(`${DOC}: the "Built files" table is current`);
    else { fs.writeFileSync(path.join(ROOT, DOC), d.t.slice(0, d.a) + want + d.t.slice(d.b)); console.log(`wrote ${DOC}'s "Built files" table (${want.split('\n').length - 3} rows): run node tools/docs/toc.mjs`); }
  } else {
    const r = runAll(rows, { root: ROOT, names, all: O.all, docs: O.docs, since: O.since, rows, print });
    process.exitCode = r.failed ? 1 : 0;
  }
}
