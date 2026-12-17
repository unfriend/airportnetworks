// A giver's readers tested (plan row IR, 17 December 2026; tools/engine/SPEC.md, "Taking another story's sets: uses",
// "A giver's readers tested"). When a story that others take files from changes (tools/engine/uses.mjs: lbi's body goes to
// five, ppicell's sets to five), each story that reads it is proved as well as rebuilt: its own tests run
// (packages/<key>/src/test-*.mjs) and, where Playwright with Chromium is installed, it is opened headless
// (tools/packages/check.mjs packages/<key> --load: loads, plays, opens explore mode, paints the headset's panel, fails on
// any console error). A reader with no test of its own is named, so the gap is seen. tools/engine/all.mjs <file> runs this
// for the readers of the files given, and tools/packages/publish.mjs for the readers of the package it publishes.
// It also says which stories hold a copy by hand of a file that changed (tools/engine/copies.mjs): no build reads those,
// so nothing proves them; they are a warning to look.
// usage (from anywhere): node tools/engine/readers.mjs <key> ... [--no-load]   -> proves those stories; exit 1 on a failure
// exports: testsOf, playwrightReady, proveReaders
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
// a story's own tests: ['packages/<key>/src/test-*.mjs', ...] (paths from the root)
export const testsOf = (key, root = ROOT) => { const d = path.join(root, 'packages', key, 'src'); return fs.existsSync(d) ? fs.readdirSync(d).filter(f => /^test-.*\.mjs$/.test(f)).sort().map(f => `packages/${key}/src/${f}`) : []; };
// whether check.mjs --load can run here: Playwright importable (PLAYWRIGHT_MODULE, or from the checkout's node_modules)
// and its Chromium there
export async function playwrightReady() {
  try {
    const pw = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(path.resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright');
    const ch = pw.chromium || (pw.default && pw.default.chromium), exe = process.env.CHROMIUM_PATH || ch.executablePath();
    return !!(exe && fs.existsSync(exe));
  } catch (e) { return false; }
}
// each reader's own tests, then its loaded check: { failed: ['<key>: <what>'], noTest: [keys], loaded: bool }. say: a line
// printer; load: false skips the loaded check (and so does a machine without Playwright, said once)
export async function proveReaders(keys, { root = ROOT, load = true, say = s => console.log(s) } = {}) {
  const failed = [], noTest = [], K = [...new Set(keys)].sort();
  const pw = load && K.length ? await playwrightReady() : false;
  if (load && K.length && !pw) say('(Playwright with Chromium is not installed here: the readers are not opened headless, only their own tests run; tools/packages/AUTHORING.md, section 10)');
  const run = (file, args, what) => {
    const r = spawnSync(process.execPath, [path.join(root, file), ...args], { cwd: root, encoding: 'utf8', timeout: 580000, maxBuffer: 64 << 20 });
    const out = (r.stdout || '') + (r.stderr || ''), tail = out.trim().split('\n').slice(-3).join(' | ').slice(0, 400);
    if (r.status !== 0) { failed.push(`${what}${r.status === null ? ' (cut off after 580 s)' : ''}: ${tail}`); say(`  FAIL ${what}: ${tail}`); return false; }
    say(`  ok   ${what}: ${out.trim().split('\n').pop().slice(0, 160)}`);
    return true;
  };
  // (a line before each reader, with the time so far: a run cut off by a caller's limit shows where it stood)
  const t0 = Date.now();
  for (const [i, k] of K.entries()) {
    const T = testsOf(k, root);
    say(`proving ${k} (${i + 1} of ${K.length}; ${Math.round((Date.now() - t0) / 1000)} s so far)`);
    if (!T.length) noTest.push(k);
    for (const t of T) run(t, [], `${k}'s own test ${path.basename(t)}`);
    if (pw) run('tools/packages/check.mjs', [`packages/${k}`, '--load'], `${k} opened headless (tools/packages/check.mjs --load)`);
  }
  if (noTest.length) say(`readers with no test of their own (nothing but the load proves them): ${noTest.join(' ')}`);
  return { failed, noTest, loaded: pw };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const A = process.argv.slice(2), keys = A.filter(a => !a.startsWith('--'));
  const gone = keys.filter(k => !fs.existsSync(path.join(ROOT, 'packages', k, 'story.json')));
  if (!keys.length || gone.length) { console.log(gone.length ? `no story package ${gone.join(', ')}` : 'usage: node tools/engine/readers.mjs <key> ... [--no-load]'); process.exit(2); }
  const r = await proveReaders(keys, { load: !A.includes('--no-load') });
  console.log(r.failed.length ? `${r.failed.length} failed` : `${keys.length} stories proved${r.loaded ? ' (their own tests, and each opened headless)' : ' (their own tests)'}`);
  process.exit(r.failed.length ? 1 : 0);
}
