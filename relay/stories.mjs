// A relay's own stories (--stories <dir>; relay/README.md, "Your own stories"; docs/independence-plan.md, section 3): each
// subfolder of the stories folder is one story laid out as packages/<key>/ is in git (story.json, src/build.mjs, its
// files). At the start each is copied into a cache in the system's temp folder (the relay only reads the stories folder),
// two at a time, built there with the app the relay serves (src/build.mjs --root <app>, then the miniatures, the package checks' static
// rules as warnings, and the index entry by tools/packages/scan.mjs --dir --print), and kept in memory: the relay lists
// the built ones after the app's own in packages/index.json and serves the files each entry lists at /packages/<key>/.
// Every child runs with an environment of PATH alone, so the relay's password and keys are not handed to it. That is no
// sandbox: it runs as the relay's user (relay/README.md says what that means). Node's own modules only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const KEY = /^[a-z][a-z0-9-]{1,30}$/;
// (two stories build at once, so one that hangs holds up only its own place; a child has 60 s, then it is killed outright)
export const MAX_STORIES = 200, CHILD_MS = 60000, AT_ONCE = 2;
const within = (a, b) => a === b || a.startsWith(b.endsWith(path.sep) ? b : b + path.sep);
// the tools a build needs from the app (the image's .dockerignore lets these in: tools/engine, tools/packages, tools/lowpoly)
export const TOOLS = ['tools/engine/parts.mjs', 'tools/engine/kit.js', 'tools/lowpoly/build.mjs', 'tools/packages/scan.mjs', 'tools/packages/check.mjs'];

// a cache another relay left behind (killed outright, or crashed: one that stops as it should removes its own): its
// .pid names a process that is gone, or this one's number (a container started again counts from the same number)
function sweep(log) {
  const T = os.tmpdir();
  let names = [];
  try { names = fs.readdirSync(T).filter(n => n.startsWith('networks-stories-')); } catch { return; }
  for (const n of names) {
    let pid = 0;
    try { pid = +fs.readFileSync(path.join(T, n, '.pid'), 'utf8').trim(); } catch { continue; }   // (no .pid: not ours to judge)
    if (!(pid > 0)) continue;
    let gone = pid === process.pid;
    if (!gone) { try { process.kill(pid, 0); } catch (e) { gone = e.code === 'ESRCH'; } }
    if (!gone) continue;
    try { fs.rmSync(path.join(T, n), { recursive: true, force: true }); log(`stories: removed ${path.join(T, n)}, the cache of a relay that was stopped outright`); } catch { /* not ours to remove */ }
  }
}

// dir: the stories folder (real path); app: the app's folder (the one served); log(...): one line each; childMs: each
// child's time (the tests' shorter one)
export function makeStories({ dir, app, log = () => {}, childMs = CHILD_MS }) {
  sweep(log);
  // (its real path: macOS's temp folder is a link, and the relay serves a file only when its real path is inside it)
  const cache = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'networks-stories-')));
  try { fs.writeFileSync(path.join(cache, '.pid'), process.pid + '\n'); } catch { /* then a later start cannot sweep it */ }
  const S = new Map();   // (key -> { key, status: waiting | building | built | left, error, warnings, ms, entry, base })
  const kids = new Set();
  let gen = 0, running = null, done = false;
  const env = { PATH: process.env.PATH || '' };   // (nothing else of the relay's environment: COLLAB_TOKEN, R2_*)

  // one child: { ok, out, err, why } (never throws). Killed outright when its time is up: a build may ignore SIGTERM
  const run = (args, cwd) => new Promise(resolve => {
    const p = execFile(process.execPath, args, { cwd, env, timeout: childMs, killSignal: 'SIGKILL', maxBuffer: 8 << 20, windowsHide: true }, (e, out, err) => {
      kids.delete(p);
      if (!e) return resolve({ ok: true, out: String(out), err: String(err) });
      // (the reason: what it threw, else its last line that says something: the miniatures' "nothing written" only ends
      // the lines that say what was wrong)
      const lines = s => String(s || '').split('\n').map(l => l.trim()).filter(l => l && !/^nothing written\b/.test(l));
      const thrown = lines(err).find(l => /^[A-Za-z]*Error\b/.test(l));
      const why = e.killed && e.signal ? `took longer than ${childMs / 1000} s` : thrown || lines(out).pop() || lines(err)[0] || `ended with code ${e.code}`;
      resolve({ ok: false, out: String(out || ''), err: String(err || ''), why: why.slice(0, 300) });
    });
    kids.add(p);
  });

  // the app's own keys: its index's and its packages/ folders' (a story here never takes one)
  function appKeys() {
    const k = new Set();
    try { for (const p of JSON.parse(fs.readFileSync(path.join(app, 'packages/index.json'), 'utf8').replace(/^﻿/, '')).packages || []) if (p && p.key) k.add(p.key); } catch { /* none */ }
    try { for (const e of fs.readdirSync(path.join(app, 'packages'), { withFileTypes: true })) if (e.isDirectory()) k.add(e.name); } catch { /* none */ }
    return k;
  }
  const shellN = () => { try { return +JSON.parse(fs.readFileSync(path.join(app, 'version.json'), 'utf8')).shell.n || 0; } catch { return 0; } };

  async function one(s, taken) {
    const t0 = Date.now(), key = s.key, src = path.join(dir, key), top = path.join(cache, key), base = path.join(top, key);
    const left = why => { s.status = 'left'; s.error = why; s.ms = Date.now() - t0; gen++; log(`story ${key}: left out: ${why}`); };
    s.status = 'building';
    if (!KEY.test(key)) return left('its folder\'s name is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or -');
    if (taken.has(key)) return left(`${key} is a story of the app's own: give yours another name`);
    if (key === 'packages') return left('packages is the name of the app\'s own folder of stories: give yours another name');
    if (!fs.existsSync(path.join(src, 'story.json'))) return left('it has no story.json (tools/packages/SPEC.md says what goes in it)');
    try { JSON.parse(fs.readFileSync(path.join(src, 'story.json'), 'utf8').replace(/^\uFEFF/, '')); }
    catch (e) { return left(`its story.json is not valid JSON (${String(e.message).slice(0, 160)})`); }
    if (!fs.existsSync(path.join(src, 'src', 'build.mjs'))) return left('it has no src/build.mjs: copy tools/packages/template into its src/ (only stories built with the template\'s build.mjs work here)');
    const missing = TOOLS.filter(f => !fs.existsSync(path.join(app, f)));
    if (missing.length) return left(`no build tools in the app here (${missing.join(', ')})`);
    // (a copy: no dot-files or dot-folders, no links, so nothing in the copy leads out of it)
    try {
      const from = await fs.promises.realpath(src);   // (the story's folder itself may be a link)
      await fs.promises.mkdir(top, { recursive: true });
      await fs.promises.cp(from, base, { recursive: true, filter: f => f === from || (!path.basename(f).startsWith('.') && !fs.lstatSync(f).isSymbolicLink()) });
    } catch (e) { return left(`could not copy it into the cache (${e.code || e.message})`); }
    const b = await run([path.join(base, 'src', 'build.mjs'), '--root', app], base);
    if (!b.ok) return left(`its build failed: ${b.why}`);
    // (a set's slip pastes into main.js as well as any other text: a page would fail on it, so it is not listed)
    const syn = await run(['--check', path.join(base, 'main.js')], base);
    if (!syn.ok) return left(`its main.js does not parse: ${syn.why}`);
    if (fs.existsSync(path.join(base, 'src', 'minis.js'))) {
      const m = await run([path.join(app, 'tools/lowpoly/build.mjs'), '--root', app, '--dir', top, '--only', key], top);
      if (!m.ok) return left(`its miniatures did not build: ${m.why}`);
    }
    // (the package checks' static rules, AGENTS.md's that can be read off the code: said, never a refusal)
    const c = await run([path.join(app, 'tools/packages/check.mjs'), base], top);
    const warnings = (c.out + '\n' + c.err).split('\n').filter(l => /^(FAIL|warn) /.test(l)).map(l => l.split(base).join(key).replace(/^(FAIL|warn) /, ''));
    const sc = await run([path.join(app, 'tools/packages/scan.mjs'), '--root', app, '--dir', top, '--print'], top);
    let entry = null;
    try { entry = (JSON.parse(sc.out).packages || []).find(p => p && p.key === key) || null; } catch { entry = null; }
    if (!entry) return left(`not indexed: ${(sc.err.split('\n').map(l => l.trim()).filter(Boolean)[0] || sc.why || 'no entry').replace(/^left out [^:]*: /, '')}`);
    const n = shellN();
    if (Number.isInteger(entry.needs) && n && entry.needs > n) warnings.push(`story.json: needs ${entry.needs}, this app's shell is ${n}: pages refuse it`);
    Object.assign(s, { status: 'built', error: '', warnings, ms: Date.now() - t0, entry, base });
    gen++;
    log(`story ${key}: built in ${(s.ms / 1000).toFixed(1)} s${warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''}: ${warnings.join('; ').slice(0, 300)})` : ''}`);
  }

  // every story folder, AT_ONCE at a time, in the order of their names; the same promise to every caller
  function build() {
    if (running) return running;
    if (fs.existsSync(path.join(dir, 'story.json'))) log(`stories: ${dir} has a story.json of its own: give the folder that holds your stories (one subfolder each), not one story's folder`);
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }).filter(e => !e.name.startsWith('.') && (e.isDirectory() || (e.isSymbolicLink() && fs.statSync(path.join(dir, e.name)).isDirectory()))).map(e => e.name).sort(); } catch (e) { log(`stories: cannot read ${dir} (${e.code || e.message})`); }
    if (names.length > MAX_STORIES) { log(`stories: ${names.length} folders, the first ${MAX_STORIES} taken`); names = names.slice(0, MAX_STORIES); }
    for (const k of names) S.set(k, { key: k, status: 'waiting', error: '', warnings: [], ms: 0, entry: null, base: '' });
    const taken = appKeys();
    const queue = [...S.values()];
    const worker = async () => {
      for (let s; (s = queue.shift());) {
        try { await one(s, taken); } catch (e) { Object.assign(s, { status: 'left', error: `its build went wrong (${e.code || e.message})` }); gen++; log(`story ${s.key}: left out: ${s.error}`); }
      }
    };
    running = Promise.all(Array.from({ length: AT_ONCE }, worker)).then(() => { done = true; });
    return running;
  }

  const built = () => [...S.values()].filter(s => s.status === 'built');
  return {
    build, cache,
    get gen() { return gen; },
    // the index entries of the built stories, by key (never in the index's order: they come after the app's own)
    entries: () => built().map(s => s.entry),
    has: k => !!(S.get(k) && S.get(k).status === 'built'),
    // a file of a built story: { file, base } when its entry lists it (main.js and the files scan.mjs listed; never src/),
    // null when not
    file(k, rel) {
      const s = S.get(k);
      if (!s || s.status !== 'built' || !(rel === 'main.js' || Object.prototype.hasOwnProperty.call(s.entry.files, rel))) return null;
      const file = path.join(s.base, ...rel.split('/'));
      return within(file, s.base) ? { file, base: s.base } : null;
    },
    counts: () => ({ built: built().length, left: [...S.values()].filter(s => s.status === 'left').length, building: !done }),
    report: () => ({ building: !done, stories: [...S.values()].map(s => ({ key: s.key, status: s.status, ...(s.error ? { error: s.error } : {}), warnings: s.warnings, ...(s.entry ? { fp: s.entry.fp, title: s.entry.title } : {}) })) }),
    // (the relay stopping: no build left running, the cache gone)
    close() { for (const p of kids) { try { p.kill('SIGKILL'); } catch { /* gone */ } } try { fs.rmSync(cache, { recursive: true, force: true }); } catch { /* left for the system */ } },
  };
}

// A copy of the app's example story (packages/hello) under another key, as a story folder of <dir>: story.json's key and
// icon and its miniatures' names changed, nothing built (the relay builds it). What a host tries first, and the tests' story.
//   node relay/stories.mjs example <dir> <key>
export function copyExample(app, dir, key) {
  if (!KEY.test(key)) throw new Error(`${key} is not a key: a lower-case letter, then 1 to 30 lower-case letters, digits or -`);
  const H = path.join(app, 'packages', 'hello'), d = path.join(dir, key);
  if (fs.existsSync(d)) throw new Error(`${d} is there already`);
  fs.mkdirSync(d, { recursive: true });
  fs.cpSync(path.join(H, 'src'), path.join(d, 'src'), { recursive: true });
  for (const f of ['icon.png', 'README.md']) fs.copyFileSync(path.join(H, f), path.join(d, f));
  const sj = JSON.parse(fs.readFileSync(path.join(H, 'story.json'), 'utf8').replace(/^\uFEFF/, ''));
  fs.writeFileSync(path.join(d, 'story.json'), JSON.stringify({ ...sj, key, icon: key + '.ring' }, null, 2) + '\n');
  const m = path.join(d, 'src', 'minis.js');
  fs.writeFileSync(m, fs.readFileSync(m, 'utf8').split("'hello.").join(`'${key}.`));
  return d;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [cmd, dir, key] = process.argv.slice(2);
  if (cmd !== 'example' || !dir || !key) { console.log('usage: node relay/stories.mjs example <your stories folder> <key>   (a copy of the example story, packages/hello, under that key)'); process.exit(1); }
  try {
    const d = copyExample(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), path.resolve(dir), key);
    console.log(`made ${d}: a copy of the example story as ${key}. Start the relay with --stories ${path.resolve(dir)} to build and serve it`);
  } catch (e) { console.log(e.message); process.exit(1); }
}
