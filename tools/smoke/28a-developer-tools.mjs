import { SMOKE_ROOT, block, browser, errors, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
// Developer tools in the extras' slot (extra.json's dev: true; the developer tools as folders, the modularity and code
// review, plan row MR, row 10, step 2; extras/README.md, docs/agents/shell.md "Extras"), tried with a throwaway tool that
// lives only in this test's copies of the app, never under extras/: a copy is this checkout's files (each top-level entry a
// link) with an extras/ of its own, scanned by tools/packages/scan.mjs --root (the spaceships copied in where this checkout
// has them, devtry: a tool that sets its global devTry and is handed the shell's link, devlate: one that needs a shell newer than
// this one, as an older shell sees every tool). Checked: both listed, devlate refused; nothing of them fetched at a headset
// session (HOST.mods.xr); no menu row, no control, no Debug line, frame or session hook called; HOST.mods.load('devTry')
// fetches its file once, from the app's root with its fingerprint, and sets its global, linked; HOST.extras.tool gives it;
// HOST.mods.load('devLate') fetches nothing (and gives HOST's member once one is there); fps() changes when its file
// changes (the scan run again, the index read again); a copy without the folders offers nothing and throws nothing; and,
// with the service worker, the tool's file is not taken at install but kept once fetched, so an offline start loads it from
// the cache. (The fixture's globals are read as HOST['devTry'], so tools/spec/scan.mjs does not take them for HOST
// members the tools use.) Since the developer tools as folders' third and fourth steps (the notebook, the takes and the
// performance run moved to extras/notebook/, extras/takes/ and extras/perfrun/): the copy with the tools has every extra of
// this checkout too, the one without has only those that are no developer tool; this checkout's tools are not fetched at a
// session, each is HOST's member once loaded, and comes from the cache offline after one online load; and the copy without
// them offers no performance run (developer mode's cards, the headset menu's buttons), #perfrun does nothing, the takes
// never come, and nothing is thrown.
block('developer tools', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const { serve } = await import('../lib/serve.mjs');
  const ROOT = SMOKE_ROOT, N = +((/shell: \{ n: (\d+)/.exec(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')) || [])[1] || 0);
  const scan = M => spawnSync(process.execPath, [path.join(ROOT, 'tools', 'packages', 'scan.mjs'), '--root', M], { encoding: 'utf8' });
  // a copy: M holds what the scan reads (its extras/ real folders), F is what is served (links to this checkout, extras/ to M's);
  // every copy in one temporary folder (TMP), named in the log at the end and left there (the system's temporary folder)
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-devtools-'));
  const copy = dev => {
    const M = fs.mkdtempSync(path.join(TMP, 'x-')), F = fs.mkdtempSync(path.join(TMP, 'f-'));
    for (const f of ['stories/list.js', 'tools/packages/SPEC.md', 'index.html', 'shared.js', 'home.js']) { fs.mkdirSync(path.dirname(path.join(M, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(M, f)); }
    fs.mkdirSync(path.join(M, 'extras'));
    // (this checkout's extras: all of them in the copy with the tools, the notebook, the takes and the performance run
    // among them; only those that are no developer tool in the other)
    const xd = path.join(ROOT, 'extras');
    for (const k of fs.existsSync(xd) ? fs.readdirSync(xd, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name) : []) {
      let j = null; try { j = JSON.parse(fs.readFileSync(path.join(xd, k, 'extra.json'), 'utf8')); } catch (e) { continue; }
      if (dev || j.dev !== true) fs.cpSync(path.join(xd, k), path.join(M, 'extras', k), { recursive: true });
    }
    const tool = (key, global, needs, code) => {
      fs.mkdirSync(path.join(M, 'extras', key));
      fs.writeFileSync(path.join(M, 'extras', key, 'extra.json'), JSON.stringify({ api: 1, title: 'Tool ' + key, desc: 'A throwaway developer tool of the smoke test.', entry: key + '.js', dev: true, global, link: 'shell', needs }, null, 2) + '\n');
      fs.writeFileSync(path.join(M, 'extras', key, key + '.js'), code);
    };
    if (dev) {
      // (every hook name the slot calls on an extra, each counting its calls: a developer tool must hear none of them)
      tool('devtry', 'devTry', N, "self.__devTry = (self.__devTry || 0) + 1;\nHOST['devTry'] = { L: null, heard: [], link(L) { this.L = L; } };\nfor (const h of ['session', 'frame', 'input', 'menu', 'toggle', 'whyNot', 'start', 'stop', 'running', 'out', 'presIn', 'fxIn', 'detach', 'line', 'person']) HOST['devTry'][h] = function () { this.heard.push(h); return h === 'line' || h === 'person' ? 'devtry' : h === 'menu' ? { label: 'Dev', on: true } : true; };\n");
      tool('devlate', 'devLate', N + 1, "HOST['devLate'] = { late: true };\n");
    }
    const r = scan(M);
    for (const e of fs.readdirSync(ROOT)) if (!e.startsWith('.') && e !== 'extras' && e !== 'node_modules') fs.symlinkSync(path.join(ROOT, e), path.join(F, e));
    fs.symlinkSync(path.join(M, 'extras'), path.join(F, 'extras'));
    return { M, F, scanned: r.status === 0, out: r.stdout + r.stderr };
  };
  const C = copy(true), C0 = copy(false);
  const srv = await serve(C.F), srv0 = await serve(C0.F);
  const ix = () => JSON.parse(fs.readFileSync(path.join(C.M, 'extras', 'index.json'), 'utf8'));
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, serviceWorkers: 'block' });
  const dp = await ctx.newPage(), asked = [];
  dp.on('pageerror', e => errors.push('developer tools: ' + (e.stack || e.message)));
  dp.on('request', r => { if (/\/extras\/dev/.test(r.url())) asked.push(r.url()); });
  const open = async (p, url) => { await p.goto(url + 'index.html'); await p.waitForFunction(() => typeof HOST !== 'undefined' && HOST.extras && HOST.picking && HOST.list.length > 0 && HOST.extras.state().read, null, { timeout: 60000 }); };
  try {
    await step('developer tools: the copy\'s scan lists both tools; the page lists them, the one needing a newer shell refused', async () => {
      const e = ix().extras, d = e.find(m => m.key === 'devtry');
      if (!C.scanned || !d || d.dev !== true || d.global !== 'devTry' || !e.some(m => m.key === 'devlate')) throw new Error('the scan: ' + C.out);
      await open(dp, srv.url);
      const L = await dp.evaluate(() => HOST.extras.list().map(m => ({ key: m.key, dev: !!m.dev, global: m.global, refused: !!m.refused, controls: m.controls, menu: m.menu, room: m.room })));
      const t = L.find(m => m.key === 'devtry'), late = L.find(m => m.key === 'devlate');
      if (!t || !t.dev || t.global !== 'devTry' || t.refused || t.controls.length || t.menu || t.room) throw new Error('devtry as listed: ' + JSON.stringify(t));
      if (!late || !late.refused) throw new Error('devlate (needs ' + (N + 1) + ', the shell ' + N + ') should be listed, refused: ' + JSON.stringify(late));
    });
    await step('developer tools: not fetched at a headset session; no menu row, control, Debug line or hook of the slot\'s', async () => {
      await dp.evaluate(() => HOST.mods.xr());
      const s = await dp.evaluate(() => ({ made: HOST['devTry'] !== undefined, loaded: HOST.extras.loaded(), dev: HOST.extras.list().filter(m => m.dev).map(m => m.key), rows: HOST.extras.rows().map(r => r.key), stick: HOST.extras.owner('stick2'), a: HOST.extras.owner('a'), lines: HOST.extras.lines() }));
      if (s.made || s.loaded.some(k => s.dev.includes(k)) || asked.length) throw new Error('a tool fetched at a session: ' + JSON.stringify(s) + ' ' + asked.join(' '));
      if (s.rows.includes('devtry') || s.stick === 'devtry' || s.a === 'devtry' || s.lines.some(l => /devtry/i.test(l))) throw new Error('a tool offered: ' + JSON.stringify(s));
    });
    await step('developer tools: HOST.mods.load fetches the tool once, from the root with its fingerprint, sets its global, linked; HOST.extras.tool gives it', async () => {
      const fp = ix().extras.find(m => m.key === 'devtry').files['devtry.js'];
      const r = await dp.evaluate(async () => { const a = await HOST.mods.load('devTry'), b = await HOST.mods.load('devTry'), c = await HOST.extras.tool('devTry');
        return { same: !!a && a === b && b === c && a === HOST['devTry'] && HOST.extras.get('devtry') === a, runs: self.__devTry, linked: !!a && a.L === HOST.shellLink && !!HOST.shellLink, root: HOST.appRoot() }; });
      if (!r.same || r.runs !== 1 || !r.linked) throw new Error(JSON.stringify(r));
      if (asked.length !== 1 || asked[0] !== r.root + 'extras/devtry/devtry.js?v=' + fp) throw new Error('fetched: ' + asked.join(' ') + ' (wanted ' + r.root + 'extras/devtry/devtry.js?v=' + fp + ')');
      // (the slot's hooks pass it by: a session, a frame, the menu, the Debug tab, the people list, presence, effects, a stop)
      const heard = await dp.evaluate(() => { const X = HOST.extras; X.frame(null, 0, null); X.rows(); X.lines(); X.person('x'); X.out(); X.presIn('x', { devtry: 1 }, 0); X.fxIn('devtry', 1, 'x'); X.stop('test'); X.detach();
        return { heard: HOST['devTry'].heard.slice(), running: X.running(), start: X.start('devtry', 'goggles') }; });
      if (heard.heard.length || heard.running === 'devtry' || heard.start !== 'a developer tool') throw new Error('the slot called a tool\'s hooks: ' + JSON.stringify(heard));
    });
    await step('developer tools: one needing a newer shell is not fetched (its member, once HOST has it, given as it is); an unknown name gives null', async () => {
      const r = await dp.evaluate(async () => ({ late: await HOST.mods.load('devLate'), tool: await HOST.extras.tool('devLate'), none: await HOST.mods.load('noSuchTool'), set: HOST['devLate'] !== undefined }));
      if (r.late !== null || r.tool !== null || r.none !== null || r.set || asked.some(u => /devlate/.test(u))) throw new Error(JSON.stringify(r) + ' ' + asked.join(' '));
      // (a refused tool's member, once HOST has it, the shell's or a stand-in: given as it is, never fetched over)
      const g = await dp.evaluate(async () => { HOST['devLate'] = { stand: true }; const t = await HOST.mods.load('devLate'); const k = !!(t && t.stand); delete HOST['devLate']; return k; });
      if (!g || asked.some(u => /devlate/.test(u))) throw new Error('a refused tool\'s member HOST has was not given as it is: ' + g + ' ' + asked.join(' '));
    });
    await step('developer tools: fps() changes when the tool\'s file changes (the scan run again, the index read again)', async () => {
      const f1 = await dp.evaluate(() => HOST.extras.fps());
      fs.appendFileSync(path.join(C.M, 'extras', 'devtry', 'devtry.js'), '// changed\n');
      const r = scan(C.M);
      const f2 = await dp.evaluate(async () => { await HOST.extras.read(); return HOST.extras.fps(); });
      if (r.status !== 0 || !f1 || !f2 || !f1.devtry || f1.devtry === f2.devtry || 'devlate' in f2 || (f1.ships || '') !== (f2.ships || '')) throw new Error(JSON.stringify({ f1, f2, scan: r.stdout }));
    });
    await step('developer tools: a copy without the tools offers none and throws nothing', async () => {
      const p0 = await ctx.newPage(), errs = [];
      p0.on('pageerror', e => errs.push(e.message));
      await open(p0, srv0.url);
      const r = await p0.evaluate(async () => ({ load: await HOST.mods.load('devTry'), tool: await HOST.extras.tool('devTry'), list: HOST.extras.list().map(m => m.key), fps: HOST.extras.fps() }));
      await p0.close();
      if (r.load !== null || r.tool !== null || r.list.some(k => /^dev/.test(k)) || !r.fps || errs.length) throw new Error(JSON.stringify(r) + ' ' + errs.join(' | '));
    });
    await step('developer tools: a copy without the takes and the performance run offers neither (cards, menu buttons), #perfrun does nothing, nothing thrown', async () => {
      const xc = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), xp = await xc.newPage(), errs = [], got = [];
      await xp.addInitScript(FPS_FAKE);
      await xp.addInitScript(() => { try { localStorage.setItem('devMode', 'on'); } catch (e) { /* storage blocked */ } });
      xp.on('pageerror', e => errs.push(e.stack || e.message));
      xp.on('request', r => { if (/(takes|perfrun)\.js/.test(r.url())) got.push(r.url()); });
      try {
        // (#perfrun: the run's address switch; with no run listed nothing starts and no card shows)
        await xp.goto(srv0.url + 'index.html#perfrun');
        await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.extras && HOST.extras.state().read && HOST.dev && HOST.dev.on(), null, { timeout: 60000 });
        await xp.waitForTimeout(1500);
        const a = await xp.evaluate(async () => ({ pr: HOST.perfRun === undefined, card: !!document.getElementById('perfCard'), lp: HOST.extras.listed('perfRun'), lt: HOST.extras.listed('takes'),
          mp: await HOST.mods.load('perfRun'), mt: await HOST.mods.load('takes'), list: HOST.extras.list().map(m => m.key) }));
        if (!a.pr || a.card || a.lp || a.lt || a.mp !== null || a.mt !== null || a.list.includes('perfrun') || a.list.includes('takes')) throw new Error('#perfrun in the copy without them: ' + JSON.stringify(a));
        // developer mode's cards on the earlier experiments (v404): the bench's, not the performance run's two
        await xp.goto(srv0.url + 'index.html#earlier');
        await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.picking && HOST.menu.at === 'earlier' && HOST.extras.state().read && document.querySelector('#picker .card[data-story="bench-card"]'), null, { timeout: 60000 });
        await xp.waitForTimeout(1000);
        const c = await xp.evaluate(() => ({ dom: [...document.querySelectorAll('#picker .card')].map(c => c.dataset.story), cards: HOST.menu.cards().map(c => c.key) }));
        if (c.dom.concat(c.cards).some(k => k === 'perfrun-card' || k === 'handson-card') || !c.cards.includes('bench-card')) throw new Error('the cards: ' + JSON.stringify(c));
        // the headset menu (a pretend headset in a story, developer mode on): Bench mode, no Performance run or Hands-on test;
        // the takes, asked for by the story's copy in a session in developer mode, never come
        await xp.goto(srv0.url + 'index.html#airports');
        await xp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
        await xp.evaluate(() => HOST.cur.peek('xrStart("immersive-vr")'));
        await xp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
        const m = await xp.evaluate(async () => { const F = window.__fp; await F.runUntil(null, 600); HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); await F.runUntil(null, 400);
          const f = id => { const r = HOST.collab.menuFind(id); return r ? { x: r.x, label: r.label } : null; };
          const o = { bench: f('bench'), perfrun: f('perfrun'), handson: f('handson'), takes: HOST.takes === undefined };
          HOST.collab.panelOpen(false); await F.runUntil(null, 200); return o; });
        if (!m.bench || m.perfrun || m.handson || !m.takes) throw new Error('the headset menu: ' + JSON.stringify(m));
        if (got.length || errs.length) throw new Error('fetched: ' + got.join(' ') + '; thrown: ' + errs.join(' | '));
      } finally { await xc.close(); }
    });
    await step('developer tools: offline, a tool fetched once comes from the service worker\'s cache; none taken at install', async () => {
      const sctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
      const sp = await sctx.newPage(), errs = [];
      sp.on('pageerror', e => errs.push(e.message));
      try {
        await open(sp, srv.url);
        const ready = await sp.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => !!r.active), new Promise(r => setTimeout(() => r(false), 120000))]));
        if (!ready) throw new Error('no service worker');
        await sp.reload();
        await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.extras && HOST.extras.state().read && navigator.serviceWorker.controller, null, { timeout: 60000 });
        const fp = ix().extras.find(m => m.key === 'devtry').files['devtry.js'];
        // (the install's takeMains: the spaceships' code where listed, never a tool's)
        const held = () => sp.evaluate(u => caches.open('networks-packages').then(c => c.match(u)).then(h => !!h), srv.url + 'extras/devtry/devtry.js?v=' + fp);
        const ships = ix().extras.find(m => m.key === 'ships');
        if (ships) await sp.waitForFunction(u => caches.open('networks-packages').then(c => c.match(u)).then(h => !!h), srv.url + 'extras/ships/' + ships.entry + '?v=' + ships.files[ships.entry], { timeout: 90000, polling: 1000 });
        if (await held()) throw new Error('the tool\'s file was taken at install');
        // (this checkout's own developer tools, the notebook, the takes and the performance run among them: none taken at
        // install either; each loaded online is HOST's member, so HOST.mods.load('notes') asks the slot)
        const mine = ix().extras.filter(m => m.dev && !/^dev(try|late)$/.test(m.key)), at = m => srv.url + 'extras/' + m.key + '/' + m.entry + '?v=' + m.files[m.entry];
        const cached = u => sp.evaluate(u => caches.open('networks-packages').then(c => c.match(u)).then(h => !!h), u);
        for (const m of mine) if (await cached(at(m))) throw new Error(m.key + '\'s file was taken at install');
        if (!await sp.evaluate(() => HOST.mods.load('devTry').then(t => !!t))) throw new Error('not loaded online');
        for (const m of mine) if (!await sp.evaluate(g => HOST.mods.load(g).then(t => !!t && t === HOST[g]), m.global)) throw new Error(m.key + ' not loaded online');
        await sp.waitForFunction(u => caches.open('networks-packages').then(c => c.match(u)).then(h => !!h), srv.url + 'extras/devtry/devtry.js?v=' + fp, { timeout: 20000, polling: 500 });
        for (const m of mine) await sp.waitForFunction(u => caches.open('networks-packages').then(c => c.match(u)).then(h => !!h), at(m), { timeout: 20000, polling: 500 });
        await sctx.setOffline(true);
        await sp.reload();
        await sp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.extras && HOST.extras.state().read, null, { timeout: 60000 });
        const r = await sp.evaluate(async () => ({ t: !!(await HOST.mods.load('devTry')), set: !!HOST['devTry'], list: HOST.extras.list().map(m => m.key) }));
        if (!r.t || !r.set) throw new Error('offline: ' + JSON.stringify(r));
        const off = await sp.evaluate(async gs => { const o = {}; for (const g of gs) o[g] = !!(await HOST.mods.load(g)) && HOST[g] != null; return o; }, mine.map(m => m.global));
        if (mine.some(m => !off[m.global])) throw new Error('offline, this checkout\'s tools: ' + JSON.stringify(off) + ' (of ' + mine.map(m => m.key).join(', ') + ')');
        if (errs.length) throw new Error(errs.join(' | '));
      } finally { await sctx.close(); }
    });
  } finally {
    await ctx.close();
    await srv.close(); await srv0.close();
    console.log('developer tools: the copies of the app are left in ' + TMP);
  }
});
