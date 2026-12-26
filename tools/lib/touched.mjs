// Which stories a change reaches, and so which ones the push tier opens in a browser (25 December 2026): the one place
// that decides it, for the contract test's stories check and the stories' opening tests. Opening every package was half
// the tier's time on GitHub (396 s of 796 for 53 of them) and grew with each story, while most pushes change one story.
//   1. a file on QUIET opens no story: nothing a story opens with is in it;
//   2. a file of packages/<key>/ opens that story, and each story that reads the file (readers: its build takes it, by
//      tools/engine/uses.mjs's table, or its main.js names the file's address, as it fetches it when it runs);
//   3. packages/index.json opens the stories whose entry changed;
//   4. any other file opens every story: the engine, the shell, three.js, the spec, the check itself, the workflow, and
//      whatever nobody has thought of. A file goes on QUIET only when it can be said why no story opens with it;
//   5. what changed cannot be told (no files given: no commit known to have passed, a shallow clone, a forced push): every
//      story.
// Sound only from a base whose own tier passed: the stories left out were opened there, or before it, as they are now. On
// GitHub it is always one; on a session's machine the remote's dev and main are taken as passed without asking (their own
// run may be red or still going), so GitHub's run is the check that a story broken there is opened again.
// tools/prepush.mjs finds that base and the files (its scopeOf), and says in the tier's output what is opened, what is not
// and why. Its test: tools/test-touched.mjs. Node built-ins only.
import fs from 'node:fs';
import path from 'node:path';

export const QUIET = [
  [/\.md$/, 'notes: no page loads one'],
  [/^docs\//, 'the docs'],
  [/^(README\.txt|LICENSE|architecture\.html)$/, 'read beside the app, never by it'],
  [/^whatsnew(\.json$|\/)/, 'the releases\' news: text in developer mode\'s box'],
  [/^(bench|relay|tools\/(bench|collab|docs|forms|logbook|notes|smoke|voice))\//, 'the bench\'s plans, the relay and tools of their own suites: the check serves the app without them, and what they write into a story is that story\'s file'],
  [/^tools\/story\/(all|cost|count|film|gate|page|seat|shot)\.mjs$/, 'the story tools run by hand: no page loads one and no build reads one (opening.mjs, which the tier runs, opens every story)'],
  [/^tools\/(.*\/)?test-[^/]+\.mjs$/, 'a test: the tier runs those itself, all of them'],
];
export const quiet = f => QUIET.some(([re]) => re.test(f));

// the stories whose entry in packages/index.json differs (or is new); null when either text is no index (then: every one).
// The order of the cards is left out: it changes with each new story and opens none differently
export function entriesChanged(before, after) {
  const read = t => { try { const j = JSON.parse(t); return Array.isArray(j.packages) ? new Map(j.packages.map(p => [p.key, JSON.stringify(p)])) : null; } catch (e) { return null; } };
  const a = read(before), b = read(after);
  return a && b ? [...b].filter(([k, t]) => a.get(k) !== t).map(([k]) => k) : null;
}

// f(file) -> the other stories that read this file of a story. table: usesTable()'s (tools/engine/uses.mjs)
export function readersIn(root, table) {
  const mains = new Map();
  const main = k => { if (!mains.has(k)) { let t = ''; try { t = fs.readFileSync(path.join(root, 'packages', k, 'main.js'), 'utf8'); } catch (e) { /* none */ } mains.set(k, [...new Set(t.match(/packages\/[a-z][a-z0-9-]*\/[\w./-]*/g) || [])]); } return mains.get(k); };
  let keys = [];
  try { keys = fs.readdirSync(path.join(root, 'packages')).filter(k => fs.existsSync(path.join(root, 'packages', k, 'main.js'))); } catch (e) { /* none */ }
  return file => {
    const own = file.split('/')[1], out = new Set();
    for (const [k, U] of Object.entries(table)) if (k !== own && U.some(u => u.rel === file)) out.add(k);
    // (an address put together, 'packages/<key>/' + file, names the folder: every served file of it counts)
    // (src/ is never served and a main.js only the shell loads: such a path in another story's main.js is a comment's)
    if (!file.startsWith(`packages/${own}/src/`) && file !== `packages/${own}/main.js`) for (const k of keys) if (k !== own && main(k).some(p => file === p || (p.endsWith('/') && file.startsWith(p)))) out.add(k);
    return [...out].sort();
  };
}

// files: the changed paths from the repository's root, or null when they cannot be told (why then says it). keys: every
// story in the index. entries: entriesChanged()'s, needed when packages/index.json is among the files. ->
// { all, why, open: [{ key, why }], shut: [keys] }: all true opens every one, and why says what for
export function touched({ files, keys, entries = null, readers = () => [], why = '' }) {
  const every = w => ({ all: true, why: w, open: keys.map(key => ({ key, why: w })), shut: [] });
  if (!files) return every(why || 'what changed cannot be told');
  const loud = files.filter(f => !quiet(f)), open = new Map(), add = (k, w) => { if (keys.includes(k) && !open.has(k)) open.set(k, w); };
  const others = loud.filter(f => f !== 'packages/index.json' && !/^packages\/[^/]+\/./.test(f));
  if (others.length) return every(`${others.slice(0, 3).join(', ')}${others.length > 3 ? ` and ${others.length - 3} more` : ''} changed, which any story may open with`);
  if (loud.includes('packages/index.json') && !entries) return every('packages/index.json changed and the one before it cannot be read');
  const mine = loud.filter(f => f !== 'packages/index.json');
  for (const f of mine) add(f.split('/')[1], 'its files changed');
  for (const f of mine) for (const k of readers(f)) add(k, `it reads ${f}`);
  if (loud.includes('packages/index.json')) for (const k of entries) add(k, 'its entry in packages/index.json changed');
  return { all: false, why: '', open: keys.filter(k => open.has(k)).map(key => ({ key, why: open.get(key) })), shut: keys.filter(k => !open.has(k)) };
}

// '2/3' -> { i: 2, n: 3 }, or null when it is no shard; inShard(list, shard): that shard's share of a list. A thing's
// place is its place in the whole list, never in what a run picked from it: shards that each picked for themselves still
// open every picked one between them
export const shardOf = s => { const m = /^([1-9]\d*)\/([1-9]\d*)$/.exec(String(s)); return m && +m[1] <= +m[2] ? { i: +m[1], n: +m[2] } : null; };
export const inShard = (list, shard) => (shard ? list.filter((_, at) => at % shard.n === shard.i - 1) : list);
