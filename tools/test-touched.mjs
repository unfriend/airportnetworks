// The test of which stories a change opens (25 December 2026): the rule (tools/lib/touched.mjs), the base it is counted
// from (scopeOf in tools/prepush.mjs), and that nothing falls between the shares the tier is split into:
//   a. the rule on paths: one story's files, the notes and docs, the engine and the shell, the index, a file two stories
//      read, a file nobody has thought of, no files at all
//   b. in the tree as it is: every file the page loads (tools/app-files.mjs) and every source of the check itself opens
//      every story, and a story's files open that story and its readers
//   c. the base, in a repository made up here: a change not committed counts; the last commit shared with the remote's dev;
//      a tree stamped here; a list of commits (GitHub's); and every story when there is no base: a list HEAD's history does
//      not hold (a forced push), a shallow clone, a GitHub machine given none
//   d. the shares: the workflow's jobs together hold every part and every shard once, and its verdict is the check's name;
//      the shards of the own tests hold every test once; an opening test is known by its file's name
//   node tools/test-touched.mjs        (Node and git, a few seconds; tools/test-own.mjs runs it)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { touched, quiet, readersIn, entriesChanged, shardOf, inShard } from './lib/touched.mjs';
import { OPENING } from './lib/manifest.mjs';
import { FILES } from './app-files.mjs';
import { PARTS, scopeOf, scopeLines, treeNow, writeStamp } from './prepush.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..');
let bad = 0, n = 0;
const ok = (c, what, more = '') => { n++; if (c) console.log('ok   ' + what); else { bad++; console.log('FAIL ' + what + (more !== '' ? '\n     ' + String(typeof more === 'string' ? more : JSON.stringify(more)).slice(0, 900) : '')); } };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'test-touched-'));
delete process.env.GITHUB_ACTIONS;   // (this test runs on GitHub too, where a run without --since opens every story: case c sets it)

try {
  // ---- a. the rule on paths
  const keys = ['one', 'two', 'three'], names = r => r.open.map(o => o.key).join(' '), go = (files, more = {}) => touched({ files, keys, entries: [], ...more });
  let r = go(['packages/two/src/sets/ring.js', 'packages/two/main.js', 'docs/plan.md', 'whatsnew.json', 'tools/engine/test-uses.mjs']);
  ok(!r.all && names(r) === 'two' && r.shut.join(' ') === 'one three' && r.open[0].why === 'its files changed', 'a. one story\'s files, docs and a test: that story alone, the others named as shut', r);
  r = go(['docs/now.md', 'AGENTS.md', 'tools/engine/SPEC.md', 'packages/one/README.md', 'architecture.html', 'tools/bench/bench.mjs', 'relay/server.mjs']);
  ok(!r.all && !r.open.length && r.shut.length === 3, 'a. notes, docs, the bench and the relay: none', r);
  for (const f of ['engine.js', 'index.html', 'sw.js', 'three.min.js', 'tools/engine/e7_app.js', 'tools/spec/contract.mjs', 'tools/spec/surface.json', 'tools/lib/browser.mjs', 'tools/lib/touched.mjs', 'tools/prepush.mjs', '.github/workflows/push-tier.yml', 'extras/cat/cat.js', 'a-new-file.js', 'packages/note.txt']) {
    r = go([f, 'packages/two/main.js']);
    ok(r.all && names(r) === 'one two three' && !r.shut.length && r.why.startsWith(f + ' changed'), `a. ${f}: every one, saying why`, r);
  }
  r = go(['packages/index.json', 'packages/two/main.js'], { entries: ['two', 'three'] });
  ok(!r.all && names(r) === 'two three' && r.open[1].why === 'its entry in packages/index.json changed', 'a. the index: the stories whose entry changed', r);
  ok(go(['packages/index.json'], { entries: null }).all, 'a. an index that cannot be read as it was: every one');
  r = go(['packages/one/src/sets/data.js'], { readers: f => (f === 'packages/one/src/sets/data.js' ? ['three'] : []) });
  ok(names(r) === 'one three' && r.open[1].why === 'it reads packages/one/src/sets/data.js', 'a. a file another story reads: both, saying which file', r);
  r = go(['packages/gone/main.js', 'packages/gone/src/build.mjs']);
  ok(!r.all && !r.open.length, 'a. a story taken away: not in the index, so not opened', r);
  r = touched({ files: null, keys, why: 'a forced push' });
  ok(r.all && names(r) === 'one two three' && r.why === 'a forced push', 'a. what changed cannot be told: every one, with the reason given', r);
  const ix = (...p) => JSON.stringify({ order: p.map(x => x[0]), packages: p.map(([key, fp]) => ({ key, fp })) });
  ok(JSON.stringify(entriesChanged(ix(['one', 1], ['two', 1]), ix(['two', 2], ['one', 1], ['three', 1]))) === '["two","three"]' && entriesChanged('', ix(['one', 1])) === null, 'a. entriesChanged: a changed entry and a new one, never the order; no index before: null');

  // ---- b. the tree as it is
  const loads = FILES.filter(e => e.file && (e.cache || e.scan) && !e.file.endsWith('/')).map(e => e.file);
  ok(loads.length > 15 && !loads.some(quiet), `b. none of the ${loads.length} files the page loads is quiet`, loads.filter(quiet));
  // (what the check runs: contract.mjs and prepush.mjs and what they import, however deep, this rule's own tests aside)
  const seen = new Set(), walk = f => { if (seen.has(f)) return; seen.add(f); for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/(?:from|import\()\s*'(\.\.?\/[^']+\.mjs)'/g)) { const g = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])); if (fs.existsSync(path.join(ROOT, g))) walk(g); } };
  walk('tools/spec/contract.mjs'); walk('tools/prepush.mjs');
  ok(seen.size > 8 && ![...seen].some(quiet), `b. nor any of the ${seen.size} scripts the check is made of`, [...seen].filter(quiet));
  // (a reader told from the tree itself, so no story is named here: the first file the table says another story takes)
  const { usesTable } = await import('./engine/uses.mjs'), U = await usesTable(ROOT), all = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages', 'index.json'), 'utf8')).packages.map(p => p.key);
  const takes = Object.entries(U.table).flatMap(([k, L]) => L.map(u => [k, u])), R = readersIn(ROOT, U.table), [taker, take] = takes[0] || [all[0], { key: all[0], rel: `packages/${all[0]}/main.js` }];
  r = touched({ files: [take.rel], keys: all, entries: [], readers: R });
  ok(!U.errors.length && !r.all && r.open.some(o => o.key === take.key) && r.open.some(o => o.key === taker) && r.shut.length > 0 && r.open.length + r.shut.length === all.length, `b. a file one story takes from another opens both (${take.rel}: ${r.open.map(o => o.key).join(', ')})`, r);

  // (a story that names a file, one that puts the address together, one whose comment names a source file)
  const P = path.join(T, 'reads'), js = (k, t) => { fs.mkdirSync(path.join(P, 'packages', k), { recursive: true }); fs.writeFileSync(path.join(P, 'packages', k, 'main.js'), t); };
  js('one', 'x'); js('two', "get('packages/one/data/a.json')"); js('three', "get('packages/one/' + f)"); js('four', '// as packages/one/src/a.js does');
  const Q = readersIn(P, {}), by = f => Q(f).join(' ');
  ok(by('packages/one/data/a.json') === 'three two' && by('packages/one/models/b.bin') === 'three' && by('packages/one/src/a.js') === '' && by('packages/one/main.js') === '', 'b. a file another story fetches as it runs: by its address, or by its folder and a name put together; never a source or a main.js', [by('packages/one/data/a.json'), by('packages/one/models/b.bin')]);

  // ---- c. the base, in a repository made up here
  const A = path.join(T, 'app'), G = path.join(T, 'remote.git');
  const git = (cwd, ...a) => { const x = spawnSync('git', ['-c', 'user.name=touched test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', '-c', 'protocol.file.allow=always', ...a], { cwd, encoding: 'utf8' }); if (x.status !== 0) throw new Error(`git ${a.join(' ')}: ${x.stderr}`); return x.stdout.trim(); };
  const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(A, f)), { recursive: true }); fs.writeFileSync(path.join(A, f), t); };
  const commit = m => { git(A, 'add', '-A'); git(A, 'commit', '-q', '-m', m); return git(A, 'rev-parse', 'HEAD'); };
  const scope = async (o = {}, root = A) => scopeOf(root, { tree: treeNow(root), ...o });
  fs.mkdirSync(A); git(T, 'init', '-q', '--bare', G); git(A, 'init', '-q', '-b', 'dev'); git(A, 'remote', 'add', 'origin', G);
  for (const k of keys) put(`packages/${k}/main.js`, '// ' + k + '\n');
  put('packages/index.json', ix(...keys.map(k => [k, 1]))); put('engine.js', '1\n');
  let S = await scope();
  ok(S.all && /no commit or tree known to have passed/.test(S.why), 'c. no remote fetched and no stamp: every one', S);
  const C0 = commit('the app'); git(A, 'push', '-q', 'origin', 'dev'); git(A, 'fetch', '-q', 'origin');
  S = await scope();
  ok(!S.all && !S.open.length && S.since.startsWith(C0.slice(0, 9)) && /origin\/dev/.test(S.since), 'c. as pushed: none, since the commit on origin/dev', S);
  put('packages/two/main.js', '// two, changed\n');
  S = await scope();
  ok(names(S) === 'two' && !S.all, 'c. a change not committed counts', S);
  ok(/^stories to open in a browser: 1 of 3: two \(its files changed\); since /.test(scopeLines(S)[0]) && /^not opened, .*: one, three$/.test(scopeLines(S)[1]), 'c. the tier\'s lines name every story, opened or not, since when and why', scopeLines(S));
  const C1 = commit('two');
  put('engine.js', '2\n'); const C2 = commit('the engine');
  S = await scope();
  ok(S.all && /^engine\.js changed/.test(S.why) && /^stories to open in a browser: all 3: engine\.js changed.*\(since /.test(scopeLines(S)[0]), 'c. the engine changed since the remote\'s dev: every one', S);
  writeStamp(A, treeNow(A), { at: '2026-01-01T00:00:00Z', head: C2, table: null });
  put('packages/three/main.js', '// three, changed\n');
  S = await scope();
  ok(names(S) === 'three' && /that passed here/.test(S.since), 'c. on top of a tree that passed here: what changed since it', S);
  ok((await scope({ table: 'stubs.mjs' })).all, 'c. a stamp of another table is no base');
  const C3 = commit('three');
  S = await scope({ since: `${C2},${C0}` });
  ok(names(S) === 'three' && S.since.startsWith(C2.slice(0, 9)), 'c. a list of commits: the first one HEAD holds', S);
  ok(names(await scope({ since: `${'d'.repeat(40)},${C2}` })) === 'three', 'c. one the clone does not have is passed over');
  // (a red push between two green ones: the list holds the last green one alone, so the red one\'s stories are opened too)
  ok((await scope({ since: C1 })).all, 'c. from the last commit that passed, an engine change since it still opens every one');
  ok((await scope({ since: 'all' })).all && /--since all/.test((await scope({ since: 'all' })).why), 'c. --since all: every one');
  for (const none of ['none', 'd'.repeat(40)]) { S = await scope({ since: none }); ok(S.all && /no commit given as passed/.test(S.why), `c. --since ${none.slice(0, 6)}: no base, every one`, S); }
  // a forced push: the commit that passed is no longer in HEAD's history
  git(A, 'checkout', '-q', '-b', 'other', C0); put('packages/one/main.js', '// one, another way\n'); commit('one, another way');
  S = await scope({ since: C3 });
  ok(S.all && /no commit given as passed \(1\) is in HEAD's history here/.test(S.why), 'c. history written again (a forced push): every one', S);
  git(A, 'checkout', '-q', 'dev');
  git(A, 'push', '-q', 'origin', 'dev');
  git(T, 'clone', '-q', '--depth', '1', 'file://' + G, 'shallow');
  S = await scope({ since: C2 }, path.join(T, 'shallow'));
  ok(S.all && /no commit given as passed/.test(S.why), 'c. a shallow clone, which does not hold it: every one', S);
  process.env.GITHUB_ACTIONS = 'true'; S = await scope(); delete process.env.GITHUB_ACTIONS;
  ok(S.all && /no commit whose tier passed was given/.test(S.why), 'c. a GitHub machine given no list: every one (its origin/dev is the push itself)', S);

  // ---- d. the shares
  const yml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'push-tier.yml'), 'utf8'), tiers = [...yml.matchAll(/^ +- \{ name: '([^']+)', tier: '([^']+)' \}$/gm)].map(m => ({ name: m[1], parts: (/--parts (\S+)/.exec(m[2]) || [])[1] || '', shard: (/--shard (\S+)/.exec(m[2]) || [])[1] }));
  const cover = PARTS.map(p => { const L = tiers.filter(t => t.parts.split(',').includes(p.name)), of = L.map(t => shardOf(t.shard || '1/1')); return { part: p.name, ok: of.length > 0 && of.every(Boolean) && of.every(s => s.n === of.length) && new Set(of.map(s => s.i)).size === of.length && (of.length === 1 || !!p.shards) }; });
  ok(tiers.length > 1 && cover.every(c => c.ok) && tiers.every(t => t.parts.split(',').every(x => PARTS.some(p => p.name === x))), `d. the workflow's ${tiers.length} shares hold every part of the tier, each shard once`, cover);
  const verdict = yml.slice(yml.indexOf('\n  verdict:'));
  ok(/\n {4}name: push tier\n/.test(verdict) && /\n {4}needs: share\n/.test(verdict) && /\n {4}if: always\(\)\n/.test(verdict) && /\[ "\$SHARES" = success \]/.test(verdict) && /SHARES: \$\{\{ needs\.share\.result \}\}/.test(verdict) && /fail-fast: false/.test(yml) && (yml.match(/name: push tier$/gm) || []).length === 2, 'd. one check named push tier, run always, green only when every share is');
  const list = (...a) => { const x = spawnSync(process.execPath, [path.join(HERE, 'test-own.mjs'), '--list', ...a], { cwd: ROOT, encoding: 'utf8' }).stdout; return x.slice(0, x.indexOf('\nleft out:')).split('\n').filter(l => /^ {2}\S/.test(l)).map(l => l.trim()); };
  const whole = list('--no-browser'), file = l => l.split(' ')[0], halves = [...list('--no-browser', '--shard', '1/2'), ...list('--no-browser', '--shard', '2/2')];
  ok(whole.length > 50 && halves.length === whole.length && JSON.stringify([...halves].sort()) === JSON.stringify([...whole].sort()), `d. the own tests' two shards hold each of the ${whole.length} once`, `${halves.length} of ${whole.length}`);
  const nine = [...'abcdefghi'];
  ok(['1/3', '2/3', '3/3'].flatMap(s => inShard(nine, shardOf(s))).sort().join('') === 'abcdefghi' && [null, '0/3', '4/3', '2', 'x/3'].every(s => shardOf(s) === null), 'd. inShard shares a list out whole; shardOf refuses what is no share');
  const here = fs.readdirSync(path.join(ROOT, 'packages')).filter(k => fs.existsSync(path.join(ROOT, 'packages', k, 'src', 'test-opening.mjs'))).map(k => `packages/${k}/src/test-opening.mjs`);
  const alone = list('--opening', here.length ? here[0].split('/')[1] : '-'), every = list('--opening', 'all');
  ok(here.every(f => OPENING.is(f) && whole.some(l => file(l) === f && /left out: a browser run/.test(l))) && !OPENING.is('packages/x/src/test-data.mjs'), `d. every opening test (${here.length}) is left out of a run without a browser, and said so`, whole.filter(l => /opening/.test(l)));
  ok(every.length === here.length && every.every(l => !/left out/.test(l)) && alone.length === here.length && alone.filter(l => !/left out/.test(l)).map(file).join() === here.slice(0, 1).join() && list('--opening', '-').every(l => /left out: its story is not one of those asked for/.test(l)), 'd. --opening: all, one story\'s with the others named as left out, or none', alone);
} catch (e) {
  ok(false, 'the test ran to its end', e.stack || e.message);
}
fs.rmSync(T, { recursive: true, force: true });
console.log(`\n${n - bad} of ${n} checks passed`);
process.exitCode = bad ? 1 : 0;
