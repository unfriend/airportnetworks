// --watch (relay/README.md, "The relay's files"; relay/docs/operations.md, hot reload): the pages the relay serves follow the
// app's files, and with --build a built story is built again when its sources change. GET /api/watch is its stream. Its
// state is made by makeWatch(ctx), called once by relay/server.mjs, and its folders are watched from start(); nothing runs
// on import. The shell's files it tells (SHELL_FILES) and the fingerprint come from relay/api/files.mjs, through ctx.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execFile } from 'node:child_process';
import { json, sse } from './http.mjs';

export function makeWatch(ctx) {
  const { OPT, log, fingerprint, SHELL_FILES } = ctx;
  // ---- --watch: while developing, the pages the relay serves follow the app's files (index.html's HOST.live). /api/ping
  // says watch: true; /api/watch is a stream of Server-Sent Events: hello (the fingerprints of the shell's files and the
  // stories, at once: a page that connects again after a restart catches up), then as files change story { key, fp }
  // (swapped in place where it is on show), list (the list of stories, read again), shell { file, fp } (the page reloads
  // with its place kept) and, with --build, build { key, ok, ms, out } (a built story's build ran: its sources in tools/
  // changed; one build at a time, a moment after the last change). The fingerprint is index.html's HOST.fingerprint.
  // Story packages (packages/, v185) likewise: a package's main.js is told as a story (story { key, fp }), its index
  // (packages/index.json) as the list; with --build a package's sources (packages/<key>/src/, and the folders of tools/ its
  // build names) run packages/<key>/src/build.mjs, then tools/packages/scan.mjs (so the index has its new fingerprint);
  // its miniatures' source or cards (src/minis.js, src/props.json) run tools/lowpoly/build.mjs, then the scan.
  // The extras (extras/, v373): their index (extras/index.json) is told as a shell file (shell { file:
  // 'extras/index.json', fp }: the pages reload, and so fetch the extras it names afresh); with --build a change to a file
  // in an extra's folder runs tools/packages/scan.mjs, which writes that index (an extra's file runs only when the index
  // names its fingerprint).
  const WATCH = OPT.watch ? fs.realpathSync(path.resolve(OPT.watch === true ? OPT.static : OPT.watch)) : '';
  const STORY_FILE = /^([a-z][a-z0-9-]{0,31})\.js$/;
  const W = { fps: new Map(), timers: new Map(), clients: new Set(), builds: new Map(), queue: new Set(), building: '', buildT: 0,
    // (--build, slice P1-8: the who-takes-what table as last read, every file it names, whether a newer one is being read and
    // the changes seen meanwhile, done again for the takers the new table adds)
    uses: null, taken: new Set(), usesGen: 0, usesPending: false, usesLate: [] };
  const MAX_WATCHERS = 200;
  const tell = (event, data) => { for (const res of W.clients) sse(res, event, data); };
  const fpOf = f => { try { return fingerprint(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return ''; } };
  const PKG_DIR = () => path.join(WATCH, 'packages'), X_DIR = () => path.join(WATCH, 'extras'), X_INDEX = 'extras/index.json';
  function hello() {
    const shell = {}, stories = {};
    for (const f of SHELL_FILES) shell[f] = W.fps.get(path.join(WATCH, f)) || '';
    shell[X_INDEX] = W.fps.get(path.join(WATCH, X_INDEX)) || '';
    for (const [f, fp] of W.fps) {
      const m = path.dirname(f) === path.join(WATCH, 'stories') && STORY_FILE.exec(path.basename(f));
      if (m && m[1] !== 'list') stories[m[1]] = fp;
      // (a story package's main.js: packages/<key>/main.js)
      if (path.basename(f) === 'main.js' && path.dirname(path.dirname(f)) === PKG_DIR()) stories[path.basename(path.dirname(f))] = fp;
    }
    return { shell, stories, list: W.fps.get(path.join(WATCH, 'stories', 'list.js')) || '', build: OPT.build };
  }
  function watchStream(req, res) {
    if (!WATCH) return json(res, 404, { error: 'not watching (start the relay with --watch)' });
    if (W.clients.size >= MAX_WATCHERS) return json(res, 503, { error: 'too many pages watching' });
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    sse(res, 'hello', hello());
    W.clients.add(res);
    req.on('close', () => W.clients.delete(res));
  }
  // a file changed (an editor may write it in parts, or replace it): looked at once it has been quiet for a moment, and
  // told only when its text really changed
  function changedFile(f, kind) {
    clearTimeout(W.timers.get(f));
    W.timers.set(f, setTimeout(() => {
      W.timers.delete(f);
      const fp = fpOf(f);
      if (!fp || fp === W.fps.get(f)) return;
      W.fps.set(f, fp);
      const name = path.basename(f);
      if (kind === 'shell') { log(`watch: ${name} changed (pages reload)`); tell('shell', { file: name, fp }); return; }
      if (kind === 'index') { log('watch: packages/index.json changed'); tell('list', { fp }); return; }
      if (kind === 'xindex') { log(`watch: ${X_INDEX} changed (pages reload)`); tell('shell', { file: X_INDEX, fp }); return; }
      if (kind === 'pkg') { const key = path.basename(path.dirname(f)); log(`watch: packages/${key}/main.js changed`); tell('story', { key, fp }); return; }
      const key = STORY_FILE.exec(name)[1];
      if (key === 'list') { log('watch: the list of stories changed'); tell('list', { fp }); }
      else { log(`watch: stories/${name} changed`); tell('story', { key, fp }); }
      if (OPT.build) for (const [k, b] of W.builds) if (b.files.has('stories/' + name)) wantBuild(k);
    }, 150));
  }
  // --build: which sources each built story reads, from its build script: its own folder, the folders it names as
  // ../<dir>/ (the tour's kit and sets, the muscle story's motor set...) and the story files it takes in (the pass story
  // takes the airports story's globe from packages/airports/src/ and the cell map's model cell from packages/spatial/src/). Folders whose files a build or a tool writes
  // (shots, gen) and the data generators' folders are not sources.
  // (the moved stories whose sources a build reads: '../../packages/<key>/src/...' or packages/<key>/src/ named in it, as
  // the one-off move of v185 to v187 rewrote a reader's paths when a story whose sources others read moved; and, since
  // slice P1-8, the files each build takes as '<key>/<set>' or by use(): the who-takes-what table that tools/engine/uses.mjs
  // --json reads from the builds themselves, asked in the background after each map, below; a build's taken, the exact
  // files, in src/ or not: ppicell's models/index.json, which drawlab takes)
  const pkgsOf = src => new Set([...src.matchAll(/packages\/([\w-]+)\/src\//g)].map(m => m[1]));
  // the table as last read, put on the builds as they are now: each build's taken files, and every taken file (W.taken)
  function applyUses() {
    const T = W.uses;
    if (!T || typeof T !== 'object') return;
    W.taken = new Set();
    for (const b of W.builds.values()) b.taken = new Set();
    for (const [k, U] of Object.entries(T)) {
      const b = W.builds.get('pkg:' + k);
      if (Array.isArray(U)) for (const u of U) if (u && typeof u.rel === 'string') { W.taken.add(u.rel); if (b) b.taken.add(u.rel); }
    }
  }
  // the builds a change to a package's file reaches besides the package's own (pr: packages/<key>/...): each that takes the
  // file (the table), and for a file of src/ each whose script names the package's sources by path (pkgs)
  function takersOf(pr) {
    const [, key, dir] = pr.split('/'), out = [];
    for (const [k, b] of W.builds) if (k !== 'pkg:' + key && ((b.taken && b.taken.has(pr)) || (dir === 'src' && b.pkgs && b.pkgs.has(key)))) out.push(k);
    return out;
  }
  function buildMap() {
    const dir = path.join(WATCH, 'tools');
    let names = [];
    try { names = fs.readdirSync(dir); } catch { return; }
    for (const k of names) {
      const f = path.join(dir, k, 'build.mjs');
      let src;
      try { src = fs.readFileSync(f, 'utf8'); } catch { continue; }
      const dirs = new Set([k]), files = new Set();
      for (const m of src.matchAll(/['"`]\.\.\/([\w-]+)\//g)) dirs.add(m[1]);
      for (const m of src.matchAll(/['"`]stories\/([\w-]+\.js)['"`]/g)) if (m[1] !== k + '.js') files.add('stories/' + m[1]);
      W.builds.set(k, { dirs, files, pkgs: pkgsOf(src), script: f });
    }
    // the story packages' builds (packages/<key>/src/build.mjs): their own src/, and the folders of tools/ they name
    // ('tools', 'engine' or tools/<dir>/); keyed pkg:<key>, so a package never shadows a tools/ build of the same name
    let pk = [];
    try { pk = fs.readdirSync(PKG_DIR()); } catch { return; }
    for (const k of pk) {
      const f = path.join(PKG_DIR(), k, 'src', 'build.mjs');
      let src;
      try { src = fs.readFileSync(f, 'utf8'); } catch { continue; }
      const dirs = new Set(['engine']), files = new Set();
      // (the builds the move of v185 to v187 wrote read a shared source as '../<dir>/...', resolved in tools/)
      for (const m of src.matchAll(/['"`]tools['"`]\s*,\s*['"`]([\w-]+)['"`]|['"`/]tools\/([\w-]+)\/|['"`]\.\.\/([\w-]+)\//g)) dirs.add(m[1] || m[2] || m[3]);
      for (const m of src.matchAll(/['"`]stories\/([\w-]+\.js)['"`]/g)) files.add('stories/' + m[1]);
      W.builds.set('pkg:' + k, { dirs, files, pkgs: pkgsOf(src), script: f, pkg: k });
    }
    // (the uses: the files each build takes, from the table. The last one read goes on the new map at once, so a change to
    // a build script keeps its readers; a new one is asked in the background (it runs every build's --uses: seconds), and
    // the changes seen before it comes (pkgSourceChanged: W.usesLate) are done again for the takers it adds, also at the
    // relay's start, before the first. A checkout without the tool, or a table that fails, keeps the paths named in the
    // build scripts and the last table)
    applyUses();
    const ut = path.join(WATCH, 'tools', 'engine', 'uses.mjs');
    if (!fs.existsSync(ut)) return;
    const gen = ++W.usesGen;
    W.usesPending = true;
    execFile(process.execPath, [ut, '--json'], { cwd: WATCH, timeout: 120000, maxBuffer: 4 << 20 }, (err, out) => {
      let T = null;
      try { T = JSON.parse(String(out || '').trim().split('\n').pop()); } catch { /* none */ }
      if (T && typeof T === 'object') { W.uses = T; applyUses(); }
      if (gen !== W.usesGen) return;   // (a newer map asks again: its answer does the changes seen meanwhile)
      W.usesPending = false;
      for (const c of W.usesLate.splice(0)) for (const k of takersOf(c.pr)) if (!c.wanted.has(k)) wantBuild(k);
    });
  }
  const SKIP = /(^|[\\/])(shots|gen|data|node_modules)([\\/]|$)/;
  function sourceChanged(rel) {
    const parts = rel.split(/[\\/]/);
    if (parts.length < 2 || !/\.js$/.test(rel) || SKIP.test(parts.slice(1, -1).join('/'))) return;
    const f = path.join(WATCH, 'tools', rel), fp = fpOf(f);
    if (!fp || fp === W.fps.get(f)) return;
    W.fps.set(f, fp);
    for (const [k, b] of W.builds) if (b.dirs.has(parts[0])) wantBuild(k);
  }
  // a story package's source changed (packages/<key>/src/...): its own build; or a file of a package another build takes
  // (the table: W.taken, src/ or not); while a table is being read any other file is kept for it (W.usesLate)
  function pkgSourceChanged(rel) {
    const parts = rel.split(/[\\/]/), pr = 'packages/' + parts.join('/');
    const src = parts.length >= 3 && parts[1] === 'src' && /\.(js|mjs|json)$/.test(rel) && !SKIP.test(parts.slice(2, -1).join('/'));
    if (!src && !W.taken.has(pr)) { if (W.usesPending && parts.length >= 2) W.usesLate.push({ pr, wanted: new Set() }); return; }
    const f = path.join(PKG_DIR(), rel), fp = fpOf(f);
    if (!fp || fp === W.fps.get(f)) return;
    W.fps.set(f, fp);
    const wanted = new Set(), want = k => { wanted.add(k); wantBuild(k); };
    if (src && parts[2] === 'build.mjs') buildMap();
    if (src && W.builds.has('pkg:' + parts[0])) want('pkg:' + parts[0]);
    // (its miniatures and their cards: tools/lowpoly/build.mjs writes its minis.js, then the scan)
    if (src && parts.length === 3 && (parts[2] === 'minis.js' || parts[2] === 'props.json') && W.builds.has('lowpoly')) wantBuild('lowpoly');
    // (and every build that takes this file, or reads this package's sources by path: the readers of a story's shared sets)
    for (const k of takersOf(pr)) want(k);
    if (W.usesPending) W.usesLate.push({ pr, wanted });
  }
  // (--build) a file in an extra's folder changed: the scan writes extras/index.json again (its fingerprints), whose
  // change the watch then tells (the pages reload); a scan that fails is said in the relay's log
  function xScan(rel) {
    execFile(process.execPath, [path.join(WATCH, 'tools', 'packages', 'scan.mjs')], { cwd: WATCH, timeout: 60000, maxBuffer: 4 << 20 }, (err, out, errOut) => {
      const text = (String(out || '') + String(errOut || '')).trim();
      log(`build: extras/${rel} changed, the scan ${err ? 'failed: ' + text.split('\n').slice(-1)[0] : 'done'}`);
    });
  }
  function wantBuild(k) {
    W.queue.add(k);
    clearTimeout(W.buildT);
    W.buildT = setTimeout(nextBuild, 300);
  }
  function nextBuild() {
    if (W.building || !W.queue.size) return;
    const k = W.queue.values().next().value;
    W.queue.delete(k);
    W.building = k;
    const t0 = Date.now();
    log(`build: ${k}...`);
    const b = W.builds.get(k) || {};
    execFile(process.execPath, [b.script || path.join(WATCH, 'tools', k, 'build.mjs')], { cwd: WATCH, timeout: 180000, maxBuffer: 4 << 20 }, (err, out, errOut) => {
      W.building = '';
      // (a package's new main.js, or new miniatures: its index again, so its fingerprints there are the new ones)
      if (!err && (b.pkg || k === 'lowpoly')) { try { execFileSync(process.execPath, [path.join(WATCH, 'tools', 'packages', 'scan.mjs')], { cwd: WATCH, timeout: 60000, stdio: 'ignore' }); } catch { /* told by --check */ } }
      const ms = Date.now() - t0, text = (String(out || '') + String(errOut || '')).slice(-2000);
      log(`build: ${k} ${err ? 'failed' : 'done'} in ${ms} ms${err ? ': ' + text.trim().split('\n').slice(-1)[0] : ''}`);
      tell('build', { key: b.pkg || k, ok: !err, ms, out: text });
      nextBuild();
    });
  }
  function startWatch() {
    if (!WATCH) return;
    const stories = path.join(WATCH, 'stories');
    for (const f of SHELL_FILES) { const fp = fpOf(path.join(WATCH, f)); if (fp) W.fps.set(path.join(WATCH, f), fp); }
    for (const n of fs.readdirSync(stories)) if (STORY_FILE.test(n)) W.fps.set(path.join(stories, n), fpOf(path.join(stories, n)));
    // (the folders, not the files: editors often save by writing a new file in the old one's place)
    const lost = err => console.log('--watch stopped watching a folder: ' + err.message);
    fs.watch(WATCH, (ev, name) => { if (name && SHELL_FILES.includes(String(name))) changedFile(path.join(WATCH, String(name)), 'shell'); }).on('error', lost);
    fs.watch(stories, (ev, name) => { if (name && STORY_FILE.test(String(name))) changedFile(path.join(stories, String(name)), 'story'); }).on('error', lost);
    // the story packages: each main.js and the index; with --build their sources
    try {
      for (const n of fs.readdirSync(PKG_DIR())) { const f = path.join(PKG_DIR(), n, 'main.js'); if (fs.existsSync(f)) W.fps.set(f, fpOf(f)); }
      fs.watch(PKG_DIR(), { recursive: true }, (ev, name) => {
        if (!name) return;
        const rel = String(name), parts = rel.split(/[\\/]/);
        if (rel === 'index.json') changedFile(path.join(PKG_DIR(), rel), 'index');
        else if (parts.length === 2 && parts[1] === 'main.js') changedFile(path.join(PKG_DIR(), rel), 'pkg');
        else if (OPT.build && parts.length >= 2 && (parts[1] === 'src' || W.usesPending || W.taken.has('packages/' + parts.join('/')))) { clearTimeout(W.timers.get('p:' + rel)); W.timers.set('p:' + rel, setTimeout(() => { W.timers.delete('p:' + rel); pkgSourceChanged(rel); }, 150)); }
      }).on('error', lost);
    } catch (err) { if (fs.existsSync(PKG_DIR())) console.log('--watch cannot watch packages/ here (' + err.message + '): it needs Node 20 or newer on Linux'); }
    // the extras: their index; with --build any file in an extra's folder runs the scan, which writes the index again
    try {
      const xi = path.join(WATCH, X_INDEX);
      if (fs.existsSync(xi)) W.fps.set(xi, fpOf(xi));
      fs.watch(X_DIR(), { recursive: true }, (ev, name) => {
        if (!name) return;
        const rel = String(name), parts = rel.split(/[\\/]/);
        if (rel === 'index.json') changedFile(xi, 'xindex');
        else if (OPT.build && parts.length >= 2 && !parts.some(x => x.startsWith('.'))) { clearTimeout(W.timers.get('x:scan')); W.timers.set('x:scan', setTimeout(() => { W.timers.delete('x:scan'); xScan(rel); }, 300)); }
      }).on('error', lost);
    } catch (err) { if (fs.existsSync(X_DIR())) console.log('--watch cannot watch extras/ here (' + err.message + '): it needs Node 20 or newer on Linux'); }
    if (OPT.build) {
      buildMap();
      try {
        fs.watch(path.join(WATCH, 'tools'), { recursive: true }, (ev, name) => {
          if (!name) return;
          const rel = String(name);
          clearTimeout(W.timers.get(rel));
          W.timers.set(rel, setTimeout(() => { W.timers.delete(rel); if (/(^|[\\/])build\.mjs$/.test(rel)) buildMap(); else sourceChanged(rel); }, 150));
        }).on('error', lost);
      } catch (err) { console.log('--build cannot watch tools/ here (' + err.message + '): it needs Node 20 or newer on Linux'); }
    }
    setInterval(() => { for (const res of W.clients) { try { res.write(': still here\n\n'); } catch { /* gone */ } } }, 20000).unref();
  }
  // /api/watch (the path api() hands this family): GET is the stream, any other method 405, any longer path 404, as api()
  // answered them
  function handle(req, res, url) {
    if (url.pathname !== '/api/watch') return json(res, 404, { error: 'not found' });
    if (req.method === 'GET') return watchStream(req, res);
    return json(res, 405, { error: 'method not allowed' });
  }
  // (start: the folders watched, as the relay starts; stop: every page's stream ended as the relay stops; WATCH: the folder,
  // '' when not watching, which /api/ping and the start's lines read; MAX_WATCHERS: the scenes' stream has the same cap)
  return { prefix: ['/api/watch'], handle, start: startWatch, stop() { for (const res of W.clients) res.end(); }, WATCH, MAX_WATCHERS };
}
