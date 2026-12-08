// Update test: what a returning visitor gets after a new version is deployed. Installs an
// older version (service worker and offline cache), then serves this one the way GitHub Pages
// does (browsers may keep files for ten minutes) and checks that the page and its story files
// are from the same, new version within the first visit, on the next visit and offline, and
// that the worker answers byte ranges of the cached narration and caches a narration when it is first played (never all
// of them at install).
// Usage: git worktree add /tmp/old <an earlier commit>
//        node tools/update.mjs /tmp/old [.]
// PLAYWRIGHT_MODULE and CHROMIUM_PATH as in smoke.mjs. A free port (both versions on the same one: the worker's origin), or
// --port <n>; --help prints this usage and runs nothing.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { stories } from './stories.mjs';
import { serve as serveDir, freePort, portArg } from './lib/serve.mjs';
const ARGV = process.argv.slice(2);
const USAGE = `usage: node tools/update.mjs <folder with an older version> [folder with this version, default .] [--port <n>]
  The older version is a worktree of an earlier commit: git worktree add <scratch>/old <commit>
  Installs it (worker and cache), then serves the newer one as GitHub Pages does, on the same port (a free one unless
  --port names it), and checks page and stories are new on the first visit, the next and offline. --help: this.`;
if (ARGV.includes('--help') || ARGV.includes('-h')) { console.log(USAGE); process.exit(0); }
const PORT_ARG = portArg(ARGV), POS = ARGV.filter((a, i) => !a.startsWith('--') && ARGV[i - 1] !== '--port');
const [oldDir, newDir = '.'] = POS;
if (!oldDir) { console.log(USAGE); process.exit(2); }
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const wait = ms => new Promise(r => setTimeout(r, ms));
// a static server like GitHub Pages: max-age 600 and ETags, byte ranges for the narration (tools/lib/serve.mjs), the old
// and the new version on one port, so the page's origin and its worker stay the same
const PORT = PORT_ARG || await freePort(), ORIGIN = `http://127.0.0.1:${PORT}/`;
const serve = dir => serveDir(dir, { port: PORT, pages: true });
const stop = srv => srv.close();

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'networks-update-'));
const ctx = await chromium.launchPersistentContext(prof, { executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await ctx.addInitScript(() => { try { localStorage.setItem('tutorialHold', 'off'); localStorage.setItem('runAuto', 'off'); } catch (e) { /* storage blocked */ } });   // (the tutorial's narration hold off, as on every test page)
const page = ctx.pages()[0] || await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
// which version the page runs: its inline scripts and some airports story functions, compared word
// for word with the files of each version (Function.prototype.toString gives the source text)
const FNS = ['frame', 'init', 'audioInit', 'xrEnterScene', 'xrSetup', 'xrHome', 'drawMain'];   // (v270: xrHome for drawLandHead, which the stories no longer paste: absent in an older copy, left out as before)
// (v276: airports' main.js is its own code, put together by the shell when it opens: its build's --full - writes the program)
const whole = dir => { let e; try { e = JSON.parse(fs.readFileSync(path.join(dir, 'packages', 'airports', 'story.json'), 'utf8')).engine; } catch (x) { /* none */ }
  return e ? execFileSync(process.execPath, [path.join(dir, 'packages', 'airports', 'src', 'build.mjs'), '--full', '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }) : fs.readFileSync(path.join(dir, stories(dir).get('airports').file), 'utf8'); };
const files = dir => ({ shell: fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), story: whole(dir) });   // (stories/airports.js, or packages/airports/main.js since v187)
const NEW = files(newDir), OLD = files(oldDir);
const running = () => page.evaluate(FNS => HOST.cur && HOST.curKey === 'airports' && {
  shell: [...document.scripts].map(s => s.textContent).filter(t => t.trim()),
  story: FNS.map(f => { try { return HOST.cur.peek(f + '.toString()'); } catch (e) { return ''; } }).filter(Boolean),
}, FNS);
const isFrom = (r, V) => r.shell.every(t => V.shell.includes(t)) && r.story.length > 0 && r.story.every(t => V.story.includes(t));
const versions = async () => {
  for (let i = 0; i < 80; i++) {
    try {
      // (v219: the start page starts no story: the airports story is opened as a person would, from its card)
      await page.evaluate(() => { if (typeof HOST !== 'undefined' && HOST.picking && !HOST.cur && !HOST.busy && HOST.meta('airports')) HOST.go('airports'); });
      const r = await running();
      if (r) { const v = { shell: isFrom({ ...r, story: ['x'] }, { ...NEW, story: 'x' }), story: isFrom({ ...r, shell: [] }, NEW) }; if ((v.shell && v.story) || i === 79) return v; }
    } catch (e) { /* the page is reloading */ }
    await wait(250);
  }
  return null;
};
let failed = false;
const report = (what, ok, detail) => { if (!ok) failed = true; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${detail ? ': ' + detail : ''}`); };

let srv = await serve(oldDir);
// the test only means something when the two versions differ in what it compares
const same = FNS.filter(f => { const m = new RegExp('\\nfunction ' + f + '\\(').exec(OLD.story); return m && NEW.story.includes(OLD.story.slice(m.index + 1, OLD.story.indexOf('\n}\n', m.index) + 2)); });
if (same.length === FNS.length && OLD.shell === NEW.shell) console.log('note: the two versions look the same to this test');
// (#airports: an older version of v219 or later starts no story on its start page)
await page.goto(ORIGIN + '#airports');
await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.cur, null, { timeout: 30000 });
await page.evaluate(() => navigator.serviceWorker.ready);
await wait(3000);
await page.reload();
await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.cur && navigator.serviceWorker.controller, null, { timeout: 30000 });
await wait(1500);
console.log('older version installed and looking after the page');
// what this device holds of the narrations before the update, in any cache: since v109 a narration is kept only once a
// story has played it (until v108 every one was fetched at install), so two are played here first, through the older worker (two still in audio/: a story moved into a package
// has its narration in its folder)
await page.evaluate(() => Promise.all(['narration-proteins.mp3', 'narration-lbi.mp3'].map(f => fetch('audio/' + f).then(r => r.arrayBuffer()).catch(() => null))));
await wait(1500);
// a device that played narrations before v187 still holds them at their old addresses (audio/narration*.mp3) in the
// narrations' cache, up to about 60 MB: two such copies are put there now where the older version holds none (its
// narrations are in its packages), which the new worker drops at activate unless its release still lists them (sw.js
// AUDIO, the narrations still in audio/: narrPrune)
const planted = await page.evaluate(async names => {
  const c = await caches.open('networks-narration'), out = [];
  for (const f of names) if (!(await caches.match('./audio/' + f))) { await c.put('./audio/' + f, new Response(new Uint8Array(2048), { headers: { 'Content-Type': 'audio/mpeg' } })); out.push(f); }
  return out;
}, ['narration-proteins.mp3', 'narration-lbi.mp3']);
if (planted.length) console.log('old narration copies put in the narrations\' cache: ' + planted.join(', '));
const before = await page.evaluate(async () => {
  const names = new Set();
  for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) { const m = /\/audio\/(narration(-[a-z]+)*\.mp3)$/.exec(r.url); if (m) names.add(m[1]); }
  return [...names].sort();
});
// (the older page took every story's main.js and miniatures itself (v219 asked its worker 5 s after its first story):
// dropped here, and this device's note of the index it last saw with them, so only the new worker's install can bring
// them back and the check below measures that install, not the older page's take; the v220 review)
const dropped = await page.evaluate(async () => {
  const c = await caches.open('networks-packages');
  let n = 0;
  for (const r of await c.keys()) if (/\/packages\/[^/]+\/(main|minis)\.js$/.test(new URL(r.url).pathname) && await c.delete(r)) n++;
  try { localStorage.removeItem('pkgMains'); } catch (e) { /* none */ }
  return n;
});
console.log(`older version's stories dropped from the packages' cache: ${dropped} files`);
// (the older page's story file, as it runs before the update: the check below proves it still runs after the new release is read)
const fp0 = await page.evaluate(() => HOST.fp && HOST.fp.airports).catch(() => null);
await stop(srv);
srv = await serve(newDir);
// (v270, T-17) the older page, still running, reads the new release: a story that needs a newer shell than its own (every
// package of v270 needs 270) is not taken; it is asked about (Reload now or Later: HOST.live's question, needs, or the
// shell's, which ranks above it), and its old file runs on until the reload
{
  const nd = JSON.parse(fs.readFileSync(path.join(newDir, 'packages', 'airports', 'story.json'), 'utf8')).needs;
  const r = await page.evaluate(async () => {
    try { await HOST.live.check('test'); } catch (e) { /* asked below */ }
    // (its needs as the page read it: version.json's packages block until 4 December 2026, the package index's entry since)
    const S = HOST.live.state(), v = S.v || {}, pk = HOST.packages && HOST.packages.get && HOST.packages.get('airports');
    const e = (v.packages || {}).airports || (v.stories || {}).airports || (pk && Number.isInteger(pk.needs) ? { needs: pk.needs } : {});
    return { n: HOST.shell && HOST.shell.n, ask: S.ask ? S.ask.kind : '', needs: +e.needs || 0, reads: !!(HOST.packages && HOST.packages.get), key: HOST.curKey, fp: HOST.fp && HOST.fp.airports };
  }).catch(e => ({ err: String(e) }));
  // (not taken: the story's file is the one it ran before, and its code still the older version's, word for word)
  const run = await running().catch(() => null), old = !!run && isFrom({ ...run, shell: [] }, OLD);
  // (a shell from before story packages, v187, such as main's v135, reads no package index and finds no package in
  // version.json (its packages block was dropped on 4 December 2026), so it cannot read the needs: there it must ask its own
  // question, the shell's or the room format's, which outranks needs and reloads the whole app. A shell that reads the
  // index reads the needs right whatever it asks)
  const needsOk = r.needs === nd || (!r.reads && r.needs === 0 && ['shell', 'format'].includes(r.ask));
  if (nd > r.n) report('the older shell reading the new release: a package needing a newer shell is asked about (Reload), not taken', !!r.ask && ['needs', 'shell', 'format'].includes(r.ask) && needsOk && r.key === 'airports' && !!fp0 && r.fp === fp0 && old, JSON.stringify(Object.assign(r, { want: nd, fp0, old })));
  else console.log(`note the older shell (${r.n}) is not older than the new packages' needs (${nd}): the refusal is not checked here`);
}
for (const visit of ['first visit after the update', 'next visit']) {
  await page.reload();
  const v = await versions();
  // (none: what the page shows instead, to say why)
  const why = v ? '' : ' ' + JSON.stringify(await page.evaluate(() => typeof HOST === 'undefined' ? 'no HOST' : { key: HOST.curKey, cur: !!HOST.cur, list: HOST.list.length, picking: HOST.picking, href: location.href }).catch(e => String(e)));
  report(visit + ': page and stories are new', v && v.shell && v.story, JSON.stringify(v) + why);
}
// (the shell's own narration loader in these first visits, before the new worker is asked for below, so the older worker may
// still look after the page: a package's narration is that package's file, byte for byte. A worker from before story
// packages (main's v135) takes every .../audio/narration.mp3 for the app's own audio/narration.mp3 and answered airports'
// old copy, or the story's played last, whatever story asked, until the shell cleared that copy first: index.html, HOST.audio's
// load, 8 December 2026. `worker` is the active worker's cache, the oldest release's: an installing one's is newer)
const WIN = { key: '', url: '', worker: '' };   // (the narration played in that window: kept for offline use, checked below; M1)
{
  const own = k => path.join(newDir, 'packages', k, 'audio', 'narration.mp3');
  const air = fs.existsSync(own('airports')) ? fs.readFileSync(own('airports')) : null;
  let key = '';
  try { key = stories(newDir).order.find(k => k !== 'airports' && fs.existsSync(own(k)) && !(air && fs.readFileSync(own(k)).equals(air))) || ''; } catch (e) { /* none */ }
  if (key) {
    const want = crypto.createHash('sha256').update(fs.readFileSync(own(key))).digest('hex');
    const r = await page.evaluate(async k => {
      const u = HOST.pkgUrl(k, 'audio/narration.mp3'), reg = await navigator.serviceWorker.getRegistration();
      const worker = (await caches.keys()).filter(n => /^networks-v\d+$/.test(n)).sort((a, b) => a.slice(10) - b.slice(10))[0] || '';
      const N = HOST.audio.narration(u);
      for (let i = 0; i < 240 && N.state === 'loading'; i++) await new Promise(r => setTimeout(r, 250));
      const f = HOST.audio.state().files.get(u), b = f && f.blob ? await (await fetch(f.blob)).arrayBuffer() : null;
      const hex = b ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('') : '';
      return { key: k, state: N.state, bytes: b ? b.byteLength : -1, hex, worker, installing: !!(reg && (reg.installing || reg.waiting)) };
    }, key).catch(e => ({ err: String(e).split('\n')[0] }));
    report(`the shell's loader, before the new worker takes over: a package's narration (${key}) is its own file`, r.hex === want, JSON.stringify(Object.assign({}, r, { hex: undefined, want: fs.statSync(own(key)).size })));
    if (r.hex === want) Object.assign(WIN, { key, url: await page.evaluate(k => new URL(HOST.pkgUrl(k, 'audio/narration.mp3'), location.href).href, key), worker: r.worker, size: fs.statSync(own(key)).size });
  }
}
// the worker answers byte ranges from the cached narration (the app's in audio/ while there was one; since v187 every
// narration is in its package, kept in the packages' cache once fetched whole, and answered from there offline: below)
const rangesOf = u => page.evaluate(async u => {
  // (no-store: the browser's own cache would answer a range it cannot satisfy with the whole file; the worker is asked)
  const get = async h => { const r = await fetch(u, { headers: { Range: h }, cache: 'no-store' }); return [r.status, (await r.arrayBuffer()).byteLength]; };
  return { first: await get('bytes=0-99'), last: await get('bytes=-100'), beyond: await get('bytes=999999999-') };
}, u).catch(e => ({ err: String(e).split('\n')[0] }));   // (a failed fetch is this check's red, not the end of the run)
const rangesOk = r => !r.err && r.first.join() === '206,100' && r.last.join() === '206,100' && r.beyond[0] === 416;
const pkgNarr = !fs.existsSync(path.join(newDir, 'audio', 'narration.mp3'));
let narrUrl = '';
if (!pkgNarr) { const ranges = await rangesOf('audio/narration.mp3'); report('narration byte ranges from the cache', rangesOk(ranges), JSON.stringify(ranges)); }
else {
  narrUrl = await page.evaluate(() => HOST.pkgUrl('airports', 'audio/narration.mp3'));
  await page.evaluate(u => fetch(u).then(r => r.arrayBuffer()), narrUrl);   // (played once, whole: kept for offline)
}
// the narrations keep a cache of their own (networks-narration): the new worker took over those the older version held,
// fetched none that this device never played (the tour's and every other story's), and keeps one a story fetches to play
const held = () => page.evaluate(async () => (await caches.has('networks-narration')) ? (await (await caches.open('networks-narration')).keys()).map(r => r.url.replace(/.*\/audio\//, '')).sort() : null);
const oldHeld = before;   // (what the older version held on this device, not every file it shipped)
const newAll = (fs.existsSync(path.join(newDir, 'audio')) ? fs.readdirSync(path.join(newDir, 'audio')) : []).filter(f => /^narration(-[a-z]+)*\.mp3$/.test(f)).sort();
const fresh = newAll.find(f => !oldHeld.includes(f));
if (fresh) {
  await page.evaluate(f => fetch('audio/' + f).then(r => r.arrayBuffer()), fresh);
  let has = false;
  for (let i = 0; i < 20 && !has; i++) { await wait(250); has = (await held() || []).includes(fresh); }
  report('narrations: one played for the first time is kept for next time', has, JSON.stringify({ fresh, held: await held() }));
} else console.log('note the older version has every narration this one has: the first play\'s copy is not checked here');
// a narration re-recorded since the older version: the device's copy is the new one (the 200 of the conditional request)
const size = async f => page.evaluate(async f => { const r = await (await caches.open('networks-narration')).match('./audio/' + f); return r ? (await r.arrayBuffer()).byteLength : -1; }, f);
const changed = oldHeld.find(f => newAll.includes(f) && !fs.readFileSync(path.join(oldDir, 'audio', f)).equals(fs.readFileSync(path.join(newDir, 'audio', f))));
const unchanged = oldHeld.find(f => newAll.includes(f) && f !== changed && fs.readFileSync(path.join(oldDir, 'audio', f)).equals(fs.readFileSync(path.join(newDir, 'audio', f))));
if (changed) report('narrations: one re-recorded since is held in its new form', await size(changed) === fs.statSync(path.join(newDir, 'audio', changed)).size, JSON.stringify({ changed, held: await size(changed), new: fs.statSync(path.join(newDir, 'audio', changed)).size }));
else console.log('note no narration the older version held was re-recorded since: the refreshed copy is not checked here');
if (unchanged) report('narrations: one unchanged is kept as it was', await size(unchanged) === fs.statSync(path.join(newDir, 'audio', unchanged)).size, JSON.stringify({ unchanged, held: await size(unchanged) }));
// (the new worker installed first: its install takes every listed package's main.js and miniatures, about 17 MB since
// every story is a package (sw.js takeMains: at install until v218 and again since v220; v219 only when its page asked),
// which can outlast the two visits above; offline before it is active would test the older worker's copy)
const NEWV = (/const VERSION = '([^']+)'/.exec(fs.readFileSync(path.join(newDir, 'sw.js'), 'utf8')) || [])[1];
// (the browser looks for a new worker as pages load, not always at once: asked here, as a later visit would)
// (its cache is made as its install starts: it is done when nothing is installing or waiting any more and the active
// worker has finished its activate, which prunes the narrations' cache)
await page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r && r.update())).catch(() => {});
const settled = v => page.evaluate(async v => { const r = await navigator.serviceWorker.getRegistration(); return !!r && !r.installing && !r.waiting && !!r.active && r.active.state === 'activated' && await caches.has(v); }, v).catch(() => false);
for (let i = 0; i < 360 && !(await settled(NEWV)); i++) await wait(250);
// (the new worker active: its install refreshed the narrations held here that it still lists, fetched no others, and
// its activate dropped the copies whose address is no longer one of its narrations: sw.js narrPrune)
{
  const kept = await held(), cur = oldHeld.filter(f => newAll.includes(f)), old = oldHeld.filter(f => !newAll.includes(f));
  report('narrations: the ones held before that are still narrations are kept, no others fetched at install',
    !!kept && cur.every(f => kept.includes(f)) && kept.every(f => cur.includes(f) || (f === fresh && newAll.includes(f))), JSON.stringify({ held: kept, before: oldHeld, current: newAll }));
  if (old.length) report('narrations: old copies at addresses that are no longer narrations are dropped at activate', !!kept && old.every(f => !kept.includes(f)), JSON.stringify({ held: kept, dropped: old }));
}
// (M1, 8 December 2026) the narration the shell played in that window is kept for offline use: in the packages' cache at the
// address the page asks for, whole. A worker from before story packages (main's v135) kept it only in its narrations' cache,
// which this release's activate empties, so the page keeps its own copy there (index.html, HOST.audio's load: narrKeep)
if (WIN.url) {
  let got = null;
  for (let i = 0; i < 40 && !(got && got.size === WIN.size); i++) {
    got = await page.evaluate(async u => { const h = await (await caches.open('networks-packages')).match(u); return h ? { size: (await h.arrayBuffer()).byteLength } : null; }, WIN.url).catch(e => ({ err: String(e).split('\n')[0] }));
    if (!(got && got.size === WIN.size)) await wait(250);
  }
  report(`the narration played in the update window (${WIN.key}, under the older worker) is in the packages' cache after the update`, !!got && got.size === WIN.size, JSON.stringify({ got, want: WIN.size, worker: WIN.worker }));
}
// (and under this release's worker the page keeps nothing itself: no older release's cache is left, so narrKeep neither
// waits nor writes; the review of M1. The page's opens of the packages' cache counted while another narration is played:
// narrKeep is the page's only one)
if (WIN.url && narrUrl) {
  const r = await page.evaluate(async u => {
    const open = caches.open.bind(caches);
    let n = 0;
    caches.open = name => { if (name === 'networks-packages') n++; return open(name); };
    try {
      const ctl = !!navigator.serviceWorker.controller, rel = (await caches.keys()).filter(k => /^networks-v\d+$/.test(k));
      const N = HOST.audio.narration(u);
      for (let i = 0; i < 240 && N.state === 'loading'; i++) await new Promise(r => setTimeout(r, 250));
      await new Promise(r => setTimeout(r, 4000));   // (narrKeep's moment, 3 s, and a second)
      return { state: N.state, opens: n, ctl, rel, shell: HOST.shell.n };
    } finally { caches.open = open; }
  }, narrUrl).catch(e => ({ err: String(e).split('\n')[0] }));
  report('under this release\'s worker the page keeps no narration itself (no older release\'s cache, nothing opened)', !r.err && r.ctl && r.state === 'ok' && r.opens === 0, JSON.stringify(r));
}
// (and waited for explicitly: every listed package's main.js and miniatures in the packages' cache, at the addresses the
// page asks for, up to a minute more; the older page's copies were dropped before the update, so this is the install's)
{
  const mains = () => page.evaluate(async () => {
    const ix = await (await fetch('packages/index.json', { cache: 'no-store' })).json(), c = await caches.open('networks-packages'), miss = [];
    let n = 0;
    for (const p of (ix.packages || []).filter(p => p.list !== 'hidden')) for (const f of ['main.js', p.minis]) {
      if (typeof f !== 'string' || !p.files[f]) continue;
      n++;
      if (!(await c.match(new URL(`packages/${p.key}/${f}?v=${f === 'main.js' ? p.fp : p.files[f]}`, location.href).href))) miss.push(p.key + '/' + f);
    }
    return { n, miss };
  }).catch(e => ({ n: 0, miss: [String(e)] }));
  let m = await mains();
  for (let i = 0; i < 60 && (!m.n || m.miss.length); i++) { await wait(1000); m = await mains(); }
  report('the new worker\'s install took every listed story\'s main.js and miniatures', m.n > 0 && !m.miss.length, JSON.stringify(m));
}
// (the package's narration played above, while the older worker could still be the one answering: a worker from v187 on
// keeps it in the packages' cache, which outlives the update, and that copy is what the offline check below asks for. A
// worker from before story packages (main's v135) takes every .../audio/narration.mp3 for the app's own narration of its
// day: it answers from, or keeps the file under, ./audio/narration.mp3 in the narrations' cache, which the new worker's
// activate empties (sw.js narrPrune), so no copy of it can outlive the update whatever this release does. Played once more
// then, through the new worker, and said so: the offline check asks the worker this release ships)
if (narrUrl) {
  const pkgWorker = /networks-packages/.test(fs.readFileSync(path.join(oldDir, 'sw.js'), 'utf8'));
  const kept = () => page.evaluate(async u => !!(await (await caches.open('networks-packages')).match(u)), narrUrl).catch(() => false);
  if (!(await kept()) && !pkgWorker) {
    await page.evaluate(u => fetch(u).then(r => r.arrayBuffer()), narrUrl);
    let k = false;
    for (let i = 0; i < 20 && !k; i++) { await wait(250); k = await kept(); }
    console.log(`note the older worker predates story packages: the narration played while it answered was not kept (its own cache, emptied at activate); played again through the new worker: ${k ? 'kept' : 'not kept'}`);
  }
}
await stop(srv);
await page.reload().catch(() => {});
const v = await versions();
report('offline: the app opens from the cache', v && v.shell && v.story, JSON.stringify(v));
if (narrUrl) { const ranges = await rangesOf(narrUrl); report('offline: a package\'s narration played before, answered as byte ranges from the cache', rangesOk(ranges), JSON.stringify(ranges)); }
if (WIN.url) { const ranges = await rangesOf(WIN.url); report(`offline: the narration played in the update window (${WIN.key}) answered as byte ranges from the cache`, rangesOk(ranges), JSON.stringify(ranges)); }
await page.evaluate(() => HOST.go('lbi'));
await page.waitForFunction(() => HOST.curKey === 'lbi' && HOST.cur, null, { timeout: 30000 }).catch(() => {});
report('offline: another story loads', await page.evaluate(() => HOST.curKey === 'lbi' && !!HOST.cur));
// a story moved into a story package (v185: the order names it, its folder is there; the new tree's each story.json's
// order, or packages/order.json in a tree before 4 December 2026, through tools/stories.mjs): its main.js was taken by
// the worker's install (sw.js takeMains; v219 only when the page asked), so it opens offline though this page never
// played it
{
  let moved = '';
  try { moved = stories(newDir).order.find(k => k !== 'airports' && k !== 'lbi' && fs.existsSync(path.join(newDir, 'packages', k, 'main.js'))) || ''; } catch (e) { /* none yet */ }
  if (moved) {
    await page.evaluate(k => HOST.go(k), moved);
    await page.waitForFunction(k => HOST.curKey === k && HOST.cur, moved, { timeout: 30000 }).catch(() => {});
    report(`offline: a story moved into a package (${moved}) loads`, await page.evaluate(k => HOST.curKey === k && !!HOST.cur, moved));
  }
}
if (errors.length) { failed = true; console.log('page errors:\n  ' + errors.join('\n  ')); }
await ctx.close();
fs.rmSync(prof, { recursive: true, force: true });
console.log(failed ? 'update test FAILED' : 'update test: all good');
process.exit(failed ? 1 : 0);
