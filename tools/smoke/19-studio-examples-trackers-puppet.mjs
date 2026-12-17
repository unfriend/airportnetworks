import { SKIP_MISSING, SMOKE_URL, base, block, browser, errors, step } from './head.mjs';
// The example scenes that ship with the app (v137, e7g_examples.js; tools/studio/SPEC.md, "Example scenes"): the test
// example (tools/studio/test/examples/tiny, &examples= pointing there) listed on the Scene pane, opened read only and back;
// then with a relay of its own (--static . --scenes <a temporary copy of the test scene>, the example's files given to its
// page by the test), Copy to the relay: every file and the layout there, the copy opened from the relay with editing on
block('studio examples', { timeout: 1200 }, async () => {
  const { spawn } = await import('node:child_process');
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(SMOKE_URL)), '..');
  const EXD = path.join(ROOT, 'tools', 'studio', 'test', 'examples');
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio examples: ' + b)); };
  // (in the page: the headset's Scene pane drawn and scrolled through: the example buttons drawn and those that can be
  // pressed, a greyed one being drawn with no region; and one pressed, scrolling down to it: true if it was there)
  const EX_DRAW = `const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } };`;
  const EX_ROWS = `() => { XR.on = true; ${EX_DRAW} X.tab = 'scene'; X.scroll = {}; const live = new Set(), drawn = new Set();
    try { for (let off = 0; off < 8000; off += 150) { X.scroll.scene = off; draw(); for (const q of XR.main.regions) live.add(q.id); const d = XR.main.drawn || []; for (let k = 0; k < d.length; k += 5) drawn.add(d[k]); } }
    finally { X.scroll = {}; XR.on = false; renderPanes(); }
    return { live: [...live].filter(i => /^ex/.test(i)).sort(), drawn: [...drawn].filter(i => /^ex/.test(i)).sort() }; }`;
  const EX_PRESS = `id => { XR.on = true; ${EX_DRAW} X.tab = 'scene'; X.scroll = {};
    try { for (let off = 0; off < 8000; off += 150) { X.scroll.scene = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); return true; } } return false; }
    finally { X.scroll = {}; XR.on = false; renderPanes(); } }`;
  // a folder of scenes of its own (the test scene copied), and a relay of its own serving the app and it (from 8960 up;
  // more: its other options, as --scenes-readonly)
  const exScenes = () => {
    const SC = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-ex-'));
    fs.cpSync(path.join(ROOT, 'tools', 'studio', 'test', 'scenes', 'test'), path.join(SC, 'test'), { recursive: true });
    return SC;
  };
  const exRelay = async (SC, more = []) => {
    for (let p = 8960; p < 8990; p++) {
      const R = { proc: null, port: 0, out: '' };
      const ok = await new Promise(res => {
        R.proc = spawn(process.execPath, ['relay/server.mjs', '--port', String(p), '--host', '127.0.0.1', '--static', '.', '--scenes', SC, ...more, '--quiet'],
          { cwd: ROOT, env: { ...process.env, RELAY_ARGS: '', COLLAB_TOKEN: '', COLLAB_SCENES: '' } });
        const t = setTimeout(() => res(false), 15000);
        R.proc.stdout.on('data', d => { R.out += d; if (!R.port && /listening on http:\/\/[^:]+:\d+/.test(R.out)) { R.port = p; clearTimeout(t); res(true); } });
        R.proc.stderr.on('data', d => { R.out += d; });
        R.proc.on('exit', () => { clearTimeout(t); res(false); });
      });
      if (ok) return R;
      if (R.proc.exitCode === null) R.proc.kill();
    }
    return null;
  };
  // (the relay serves no tools/: the example's files given to the page by the test, the service worker kept out so they are)
  const exCtx = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' });
    await ctx.addInitScript(() => { try { localStorage.setItem('collabAutoWelcome', 'off'); localStorage.setItem('collabMenus', 'full'); } catch (e) { /* storage blocked */ } });
    await ctx.route('**/tools/studio/test/examples/**', route => {
      const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^.*\/tools\/studio\/test\/examples\//, '');
      const f = path.join(EXD, ...rel.split('/'));
      if (rel.includes('..') || !fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: 'Not found' });
      return route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: /\.json$/.test(f) ? 'application/json' : 'application/octet-stream' });
    });
    return ctx;
  };
  // the studio at the relay, its test scene open (from the relay), the examples listed: { ep, ss, until }, or null
  const exPage = async (ctx, RL, out) => {
    const ep = await ctx.newPage();
    ep.on('pageerror', e => errors.push('studio examples: ' + (e.stack || e.message)));
    ep.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio examples: ' + m.text()); });
    const ss = s => ep.evaluate(s => HOST.cur.peek(s), s), until = (src, ms) => ep.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
    await ep.goto(`http://127.0.0.1:${RL.port}/index.html#studio&scene=test&examples=tools/studio/test/examples`);
    await ep.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && STUDIO.state().src === 'relay' && STUDIO.state().scene === 'test' && !!STUDIO.examples().list`, 120000)) {
      out.push('the relay\'s scene or the examples did not load: ' + JSON.stringify(await ss('[SRC.kind, SRC.upload, SRC.save, STU.listing, JSON.stringify(STUDIO.examples())]').catch(e => e.message)));
      return null;
    }
    await ss(`(X.tab = 'scene', renderPanes(), 0)`);
    return { ep, ss, until };
  };
  // (in the page: a pretend circle of the studio, HOST.collab.live giving its station; its story locked while __exLock)
  const EX_CIRCLE = `(window.__exk = window.__exk || { live: HOST.collab.live, lock: HOST.collab.stationLock, find: HOST.collab.relayFind, n: 0 },
    HOST.collab.live = () => ({ id: 'st01', story: 'studio' }), HOST.collab.stationLock = () => !!window.__exLock)`;
  // a page's button in the Scene pane (by its id): [there, greyed, its words]
  const exBtn = (ss, id) => ss(`(renderPanes(), (b => b ? [true, b.disabled, b.textContent] : [false])(document.querySelector('#pane-scene [data-id="${id}"]')))`);
  await step('studio examples: the Scene pane lists the test example; Open opens it read only from the examples\' folder (page and headset rows), Back to your scenes returns; no Copy without a relay', async () => {
    const ep = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    ep.on('pageerror', e => errors.push('studio examples: ' + (e.stack || e.message)));
    ep.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio examples: ' + m.text()); });
    const ss = s => ep.evaluate(s => HOST.cur.peek(s), s), until = (src, ms) => ep.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
    const out = [];
    await ep.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&examples=tools/studio/test/examples');
    await ep.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STUDIO.examples().list`, 120000)) { bad(['the test scene or the examples did not load']); await ep.close(); return; }
    await ss(`(X.tab = 'scene', renderPanes(), 0)`);
    const p0 = await ss(`[JSON.stringify(STUDIO.examples()), !!document.querySelector('#pane-scene [data-act="exopen"][data-v="tiny"]'), (document.querySelector('#pane-scene [data-act="excopy"][data-v="tiny"]') || {}).disabled, /Examples \\(they come with the app\\)/.test(document.querySelector('#pane-scene').textContent)]`);
    if (JSON.parse(p0[0]).list.join() !== 'tiny' || !p0[1] || p0[2] !== true || !p0[3]) out.push('the Scene pane\'s examples: ' + JSON.stringify(p0));
    await ep.click('#pane-scene [data-act="exopen"][data-v="tiny"]');
    const opened = await until(`STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 60000);
    const s1 = await ss(`JSON.stringify([STUDIO.state().src, STUDIO.state().folder, STUDIO.state().save, STUDIO.state().items, STUDIO.examples().here, STUDIO.examples().prev, STU.items.get('excub1') && STU.items.get('excub1').rec.all, STU.items.get('exbox1') && !!STU.items.get('exbox1').model])`);
    if (!opened || s1 !== '["folder","tools/studio/test/examples",false,3,true,true,true,true]') out.push('the example opened, read only: ' + s1);
    // the headset's Scene pane: the example's row, its Copy drawn too but greyed (no relay here: no region to press; v137b);
    // Back to your scenes pressed there
    const xr = await ss(`(() => {
      const R = (${EX_ROWS})();
      return [R.live.includes('exopen:tiny'), R.drawn.includes('excopy:tiny'), R.live.includes('excopy:tiny'), (${EX_PRESS})('exback')];
    })()`);
    if (JSON.stringify(xr) !== '[true,true,false,true]') out.push('the headset\'s rows (Open, Copy drawn and greyed, Back pressed): ' + JSON.stringify(xr));
    const back = await until(`STUDIO.state().scene === 'test' && STUDIO.state().folder === 'tools/studio/test/scenes' && STUDIO.ready()`, 60000);
    if (!back || await ss('STUDIO.examples().here')) out.push('Back to your scenes: ' + JSON.stringify(await ss('[STUDIO.state().scene, STUDIO.state().folder]')));
    bad(out);
    await ep.close();
  });
  await step('studio examples: Copy to the relay (a relay of its own): a scene made under the example\'s name, its files in their folders and its layout on the relay\'s disk, the copy opened from the relay with editing on; a second copy numbered', async () => {
    const SC = exScenes(), RL = await exRelay(SC);
    if (!RL) { bad(['no relay of its own started']); fs.rmSync(SC, { recursive: true, force: true }); return; }
    const ctx = await exCtx(), out = [];
    try {
      const P = await exPage(ctx, RL, out);
      if (!P) return;
      const { ep, ss, until } = P;
      if (!await until(`canUpload() && STUDIO.examples().can`, 20000)) { out.push('the relay takes no uploads: ' + JSON.stringify(await ss('JSON.stringify(STUDIO.examples())'))); return; }
      await ss(`(X.tab = 'scene', renderPanes(), 0)`);
      await ep.click('#pane-scene [data-act="excopy"][data-v="tiny"]');
      if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 90000)) { out.push('the copy did not finish: ' + JSON.stringify(await ss('JSON.stringify(STUDIO.examples())'))); return; }
      const s = await ss(`JSON.stringify([STUDIO.state().src, STUDIO.state().scene, STUDIO.state().edit, STUDIO.state().items, STUDIO.examples().note, STU.items.get('excub1') && STU.items.get('excub1').rec.all, STUDIO.examples().done, STUDIO.examples().of])`);
      const S = JSON.parse(s);
      if (S[0] !== 'relay' || S[1] !== 'tiny' || !S[2] || S[3] !== 3 || !/Copied tiny to the relay as tiny: it is yours/.test(S[4]) || S[5] !== true || S[6] !== 3 || S[7] !== 3) out.push('the copy opened from the relay: ' + s);
      for (const f of ['models/box.glb', 'sounds/tone.wav']) {
        const a = path.join(SC, 'tiny', ...f.split('/')), b = path.join(EXD, 'tiny', ...f.split('/'));
        if (!fs.existsSync(a) || !fs.readFileSync(a).equals(fs.readFileSync(b))) out.push('not on the relay\'s disk as in the example: ' + f);
      }
      let L = null;
      try { L = JSON.parse(fs.readFileSync(path.join(SC, 'tiny', 'layout.json'), 'utf8')); } catch (e) { L = null; }
      if (!L || L.scene !== 'tiny' || L.cubes.length !== 1 || L.cubes[0].all !== true || L.objects[0].file !== 'models/box.glb') out.push('the layout on the relay: ' + JSON.stringify(L));
      // a second copy: numbered
      await ss(`(X.tab = 'scene', renderPanes(), 0)`);
      await ep.click('#pane-scene [data-act="excopy"][data-v="tiny"]');
      if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === 'tiny 2' && STUDIO.ready()`, 90000) || !fs.existsSync(path.join(SC, 'tiny 2', 'models', 'box.glb'))) out.push('the second copy: ' + JSON.stringify(await ss('[STUDIO.state().scene, JSON.stringify(STUDIO.examples())]')));
    } finally {
      bad(out);
      await ctx.close();
      RL.proc.kill();
      fs.rmSync(SC, { recursive: true, force: true });
    }
  });

  // At a shared room's circle (v137b; the owner, 12 November 2026: "bliss is greyed out, why"): the scene there is the room's,
  // so the example's button opens it from the relay for everyone at the circle (copied there first when the relay has none),
  // Copy to the relay works in a headset too, and an example open here as the device comes to a circle goes back to the
  // relay (exLeave). A pretend circle: HOST.collab.live gives the studio's station (EX_CIRCLE), and what the room would
  // have of it is the studio's own state (HOST.cur.collab.state(), which the shell publishes for everyone there)
  const exGets = ss => ss(`JSON.stringify((s => [s.scene, Object.keys(s).filter(k => /^[ocsxgpe]\\./.test(k)).sort()])(HOST.cur.collab.state()))`);
  const exDisk = SC => fs.readdirSync(SC).filter(n => !n.startsWith('.')).sort().join('|');
  await step('studio examples: an example open as this device comes to a circle goes back to the relay (exLeave): what the circle would get is never the example\'s, the relay asked for once though it answers slowly; the room\'s scene applied right after opens from the relay', async () => {
    const SC = exScenes(), RL = await exRelay(SC);
    if (!RL) { bad(['no relay of its own started']); fs.rmSync(SC, { recursive: true, force: true }); return; }
    const ctx = await exCtx(), out = [];
    try {
      const P = await exPage(ctx, RL, out);
      if (!P) return;
      const { ep, ss, until } = P;
      const n0 = await ss('STUDIO.state().items');
      // off a circle: the example opened read only, from the examples' folder (this device's own)
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`STUDIO.state().scene === 'tiny' && STUDIO.examples().here && STUDIO.ready()`, 60000)) { out.push('the example did not open off a circle: ' + JSON.stringify(await ss('JSON.stringify([STUDIO.state(), STUDIO.examples()])'))); return; }
      // the device comes to a circle, the relay answering slowly (0.6 s: longer than a frame): what the shell would publish
      // there at once (it polls the state from its own timer, before the studio's next frame) is no scene, never the example's
      const at = await ss(`(() => {
        ${EX_CIRCLE};
        const k = window.__exk; k.n = 0; HOST.collab.relayFind = () => { k.n++; return new Promise(r => setTimeout(() => r(k.find()), 600)); };
        const s = HOST.cur.collab.state();
        return JSON.stringify([s.scene, Object.keys(s).filter(z => /^[ocsxgpe]\\./.test(z)).length]);
      })()`);
      if (at !== '["",0]') out.push('the state at the circle before a frame (scene, items): ' + at);
      if (!await until(`STUDIO.state().src === 'relay' && STUDIO.state().srcState === 'ok' && !STUDIO.examples().here`, 20000)) out.push('not back to the relay at the circle: ' + JSON.stringify(await ss('JSON.stringify([STUDIO.state().src, STUDIO.state().srcState, STUDIO.state().folder, STUDIO.examples(), window.__exk.n])')));
      // (asked once: a frame that asked again before the slow answer came would throw the answer away, and never settle)
      const n = await ss('window.__exk.n');
      if (n !== 1) out.push(`the relay asked for ${n} times (once, with a slow answer)`);
      await ss('(HOST.collab.relayFind = window.__exk.find, 0)');
      // (the relay has one scene: at a circle with nothing in the room's state the studio opens it by itself, from the relay)
      if (!await until(`STUDIO.state().scene === 'test' && STUDIO.state().src === 'relay' && STUDIO.ready()`, 60000)) out.push('the relay\'s only scene not opened at the circle: ' + JSON.stringify(await ss('JSON.stringify(STUDIO.state().scene)')));
      const s1 = JSON.parse(await exGets(ss));
      if (s1[0] !== 'test' || s1[1].length !== n0) out.push('the circle\'s state after exLeave: ' + JSON.stringify(s1));
      // off the circle again, the example opened again; back at the circle the room's state applied in the same task
      await ss('(HOST.collab.live = window.__exk.live, 0)');
      await ss(`(X.tab = 'scene', renderPanes(), 0)`);
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`STUDIO.state().scene === 'tiny' && STUDIO.examples().here && STUDIO.ready()`, 60000)) { out.push('the example did not open again off the circle'); return; }
      const ap = await ss(`(() => { ${EX_CIRCLE}; HOST.cur.collab.apply({ scene: 'test' }); return JSON.stringify([STU.scene, OPT.scenes, STUDIO.examples().prev]); })()`);
      if (ap !== '["test","",false]') out.push('the room\'s scene applied at the circle (scene, the source asked for, Back): ' + ap);
      if (!await until(`STUDIO.state().scene === 'test' && STUDIO.state().src === 'relay' && !STUDIO.examples().here && STUDIO.ready() && STUDIO.state().items === ${n0}`, 60000)) out.push('the room\'s scene not opened from the relay: ' + JSON.stringify(await ss('JSON.stringify([STUDIO.state().src, STUDIO.state().folder, STUDIO.state().scene, STUDIO.state().items, STUDIO.state().listing])')));
      const s2 = JSON.parse(await exGets(ss));
      if (s2[0] !== 'test' || s2[1].length !== n0) out.push('the circle\'s state after the room\'s: ' + JSON.stringify(s2));
      if (exDisk(SC) !== 'test') out.push('scenes on the relay\'s disk: ' + exDisk(SC));
    } finally {
      bad(out);
      await ctx.close();
      RL.proc.kill();
      fs.rmSync(SC, { recursive: true, force: true });
    }
  });
  await step('studio examples: at a circle with a relay that takes uploads: the example\'s button (page and headset) copies it to the relay under its name and opens it there for everyone at the circle, editing left off; pressed again (page and headset) the relay\'s copy, no second; Copy to the relay (page and headset) numbered and opened there; greyed while the circle\'s story is locked', async () => {
    const SC = exScenes(), RL = await exRelay(SC);
    if (!RL) { bad(['no relay of its own started']); fs.rmSync(SC, { recursive: true, force: true }); return; }
    const ctx = await exCtx(), out = [];
    try {
      const P = await exPage(ctx, RL, out);
      if (!P) return;
      const { ep, ss, until } = P;
      await ss(`(${EX_CIRCLE}, 0)`);
      if (!await until(`canUpload() && STUDIO.examples().can && STUDIO.examples().at`, 20000)) { out.push('the relay takes no uploads: ' + JSON.stringify(await ss('JSON.stringify(STUDIO.examples())'))); return; }
      // (a) no copy on the relay yet: the button and Copy offered, page and headset, and the pane says what the first press does
      const e0 = JSON.parse(await ss('JSON.stringify(STUDIO.examples())'));
      if (!e0.at || e0.why !== '' || e0.relay.length || !e0.can || e0.here) out.push('the examples at the circle: ' + JSON.stringify(e0));
      const b0 = [await exBtn(ss, 'exopen:tiny'), await exBtn(ss, 'excopy:tiny')];
      if (JSON.stringify(b0) !== '[[true,false,"tiny"],[true,false,"Copy to the relay"]]') out.push('the page\'s buttons at the circle: ' + JSON.stringify(b0));
      if (!await ss(`/At a circle the scene is for everyone here: an example opens from the relay, its copy there \\(the first press copies it there\\)\\./.test(document.querySelector('#pane-scene').textContent)`)) out.push('the pane\'s words at a circle');
      const r0 = await ss(`(${EX_ROWS})()`);
      if (JSON.stringify(r0.live) !== '["excopy:tiny","exopen:tiny"]') out.push('the headset\'s rows at the circle: ' + JSON.stringify(r0));
      // pressed (the page's): copied to the relay as tiny, then opened from it for everyone here
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 90000)) { out.push('the example not opened at the circle: ' + JSON.stringify(await ss('JSON.stringify([STUDIO.state().src, STUDIO.state().scene, STUDIO.examples()])'))); return; }
      const a = JSON.parse(await ss(`JSON.stringify([STUDIO.state().src, STUDIO.state().scene, STUDIO.state().items, STU.edit, STUDIO.examples().here, STUDIO.examples().note, STUDIO.examples().relay])`));
      if (a[0] !== 'relay' || a[1] !== 'tiny' || a[2] !== 3 || a[3] !== false || a[4] !== false || !/^Copied tiny to the relay as tiny and opened it for everyone at this circle\.$/.test(a[5]) || a[6].join() !== 'tiny') out.push('opened at the circle (src, scene, items, editing, here, note, on the relay): ' + JSON.stringify(a));
      const sa = await exGets(ss);
      if (sa !== '["tiny",["c.excub1","o.exbox1","s.exsnd1"]]') out.push('what the circle gets: ' + sa);
      for (const f of ['models/box.glb', 'sounds/tone.wav']) {
        const x = path.join(SC, 'tiny', ...f.split('/')), y = path.join(EXD, 'tiny', ...f.split('/'));
        if (!fs.existsSync(x) || !fs.readFileSync(x).equals(fs.readFileSync(y))) out.push('not on the relay\'s disk as in the example: ' + f);
      }
      const bo = await exBtn(ss, 'exopen:tiny');
      if (JSON.stringify(bo) !== '[true,true,"✓ tiny"]') out.push('the button with it open at the circle: ' + JSON.stringify(bo));
      // (b) pressed again with another scene open: the relay's copy, no second copy
      await ep.click('#pane-scene [data-id="scene:test"]');
      if (!await until(`STUDIO.state().scene === 'test' && STUDIO.ready()`, 60000)) { out.push('the test scene not picked again'); return; }
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 60000)) { out.push('the relay\'s copy not opened'); return; }
      const b = JSON.parse(await ss(`JSON.stringify([STUDIO.state().src, STUDIO.examples().busy, STUDIO.examples().note])`));
      if (b[0] !== 'relay' || b[1] || b[2] !== 'Opened tiny for everyone at this circle.') out.push('the relay\'s copy (src, busy, note): ' + JSON.stringify(b));
      if (exDisk(SC) !== 'test|tiny') out.push('scenes on the relay\'s disk after the second press: ' + exDisk(SC));
      if (await exGets(ss) !== sa) out.push('what the circle gets from the relay\'s copy: ' + await exGets(ss));
      // (g) the headset's button the same: the relay's copy
      await ep.click('#pane-scene [data-id="scene:test"]');
      if (!await until(`STUDIO.state().scene === 'test' && STUDIO.ready()`, 60000)) { out.push('the test scene not picked a third time'); return; }
      if (!await ss(`(${EX_PRESS})('exopen:tiny')`)) out.push('the headset\'s button not there to press');
      if (!await until(`STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 60000) || exDisk(SC) !== 'test|tiny') out.push('the headset\'s press: ' + JSON.stringify(await ss('[STUDIO.state().scene, STUDIO.examples().note]')) + ' ' + exDisk(SC));
      // (c) Copy to the relay at the circle (the page's, then the headset's): numbered, and opened for everyone here
      const copy = async (how, to) => {
        if (how === 'page') await ep.click('#pane-scene [data-id="excopy:tiny"]');
        else if (!await ss(`(${EX_PRESS})('excopy:tiny')`)) { out.push('the headset\'s Copy not there to press'); return; }
        if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === '${to}' && STUDIO.ready()`, 90000)) { out.push(`${how}'s Copy did not open ${to}: ` + JSON.stringify(await ss('JSON.stringify([STUDIO.state().scene, STUDIO.examples()])'))); return; }
        const c = JSON.parse(await ss(`JSON.stringify([STUDIO.state().src, STUDIO.state().items, STU.edit, STUDIO.examples().note])`));
        if (c[0] !== 'relay' || c[1] !== 3 || c[2] !== false || c[3] !== `Copied tiny to the relay as ${to} and opened it for everyone at this circle.`) out.push(`${how}'s Copy (src, items, editing, note): ` + JSON.stringify(c));
        if (!fs.existsSync(path.join(SC, to, 'models', 'box.glb')) || JSON.parse(await exGets(ss))[0] !== to) out.push(`${how}'s Copy: not on the disk, or not the circle's scene`);
      };
      await copy('page', 'tiny 2');
      await copy('headset', 'tiny 3');
      // (d) the circle's story locked: both greyed (drawn in a headset with nothing to press), why in amber; pressing does nothing
      await ss('(window.__exLock = true, dirty(true), 0)');
      const bl = [await exBtn(ss, 'exopen:tiny'), await exBtn(ss, 'excopy:tiny')];
      if (bl[0][1] !== true || bl[1][1] !== true) out.push('the page\'s buttons while locked: ' + JSON.stringify(bl));
      if (!await ss(`document.querySelector('#pane-scene').textContent.includes('This circle\\'s story is locked: unlock it (Lock this story) to change its scene.')`)) out.push('the amber line while locked');
      const rl = await ss(`(${EX_ROWS})()`);
      if (rl.live.length || !rl.drawn.includes('exopen:tiny') || !rl.drawn.includes('excopy:tiny')) out.push('the headset\'s rows while locked: ' + JSON.stringify(rl));
      await ss(`(act('exopen', 'tiny'), act('excopy', 'tiny'), 0)`);
      await ep.waitForTimeout(1500);
      const dl = JSON.parse(await ss(`JSON.stringify([STUDIO.state().scene, STUDIO.examples().busy])`));
      if (dl[0] !== 'tiny 3' || dl[1] || exDisk(SC) !== 'test|tiny|tiny 2|tiny 3') out.push('pressed while locked: ' + JSON.stringify(dl) + ' ' + exDisk(SC));
      await ss('(window.__exLock = false, dirty(true), 0)');
      if ((await exBtn(ss, 'exopen:tiny'))[1] !== false) out.push('the button not offered again once unlocked');
    } finally {
      bad(out);
      await ctx.close();
      RL.proc.kill();
      fs.rmSync(SC, { recursive: true, force: true });
    }
  });
  // (v137c, the review of v137b: a scene of the example's name that is not whole, a copy under way or broken off, was
  // opened at a circle as the relay's copy, emptying the room's scene for everyone there)
  await step('studio examples: a copy not whole on the relay is never opened as the example at a circle: one a refused file broke off (its layout there, a file missing) not opened, the next press copying only the rest and opening it; one under way (its listing changing) waiting as Being copied..., broken off once quiet, and whole once its layout lands (the layout event lists the scenes again); one the listing has not seen yet (409) finished with it; off a circle a name taken meanwhile gives the next free one', async () => {
    const SC = exScenes(), RL = await exRelay(SC);
    if (!RL) { bad(['no relay of its own started']); fs.rmSync(SC, { recursive: true, force: true }); return; }
    const ctx = await exCtx(), out = [];
    const T = f => path.join(SC, 'tiny', ...f.split('/')), E = f => path.join(EXD, 'tiny', ...f.split('/'));
    const mt = f => (fs.existsSync(T(f)) ? fs.statSync(T(f)).mtimeMs : 0);
    const same = f => fs.existsSync(T(f)) && fs.readFileSync(T(f)).equals(fs.readFileSync(E(f)));
    const ex = ss => ss('JSON.stringify(STUDIO.examples())').then(JSON.parse);
    try {
      const P = await exPage(ctx, RL, out);
      if (!P) return;
      const { ep, ss, until } = P;
      await ss(`(${EX_CIRCLE}, 0)`);
      if (!await until(`canUpload() && STUDIO.examples().can && STUDIO.examples().at`, 20000)) { out.push('the relay takes no uploads: ' + JSON.stringify(await ex(ss))); return; }
      const pick = async name => { await ss(`(X.tab = 'scene', renderPanes(), 0)`); await ep.click(`#pane-scene [data-id="scene:${name}"]`); return until(`STUDIO.state().scene === '${name}' && STUDIO.ready()`, 60000); };
      const gone = async () => { fs.rmSync(path.join(SC, 'tiny'), { recursive: true, force: true }); return until(`!STUDIO.state().scenes.includes('tiny') && !Object.keys(STUDIO.examples().parts).length`, 30000); };
      // (a) the relay refuses sounds/tone.wav once: the copy is not whole, so not opened for everyone; its layout is there
      let refused = 0;
      await ctx.route(u => /\/api\/scenes\/tiny\/file\?path=sounds%2Ftone\.wav/.test(u.href), route => (refused++ ? route.continue() : route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"refused for the test"}' })));
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`!STUDIO.examples().busy && /could not be copied/.test(STUDIO.examples().note)`, 90000)) { out.push('the copy with a refused file: ' + JSON.stringify(await ex(ss))); return; }
      const a = await ex(ss);
      if (a.note !== 'Copied tiny to the relay as tiny, but 1 file could not be copied: sounds/tone.wav (refused for the test). Not opened here: press tiny again to copy the rest.' || a.relay.length || JSON.stringify(a.parts) !== '{"tiny":"broken"}') out.push('a copy broken off (note, on the relay, parts): ' + JSON.stringify([a.note, a.relay, a.parts]));
      if (await ss('STUDIO.state().scene') !== 'test' || JSON.parse(await exGets(ss))[0] !== 'test') out.push('a copy broken off opened at the circle: ' + await exGets(ss));
      if (!same('models/box.glb') || fs.existsSync(T('sounds/tone.wav')) || !fs.existsSync(T('layout.json'))) out.push('on the relay\'s disk after the refusal: ' + fs.readdirSync(path.join(SC, 'tiny')).join());
      const ba = await exBtn(ss, 'exopen:tiny');
      if (JSON.stringify(ba) !== '[true,false,"tiny"]' || !await ss(`document.querySelector('#pane-scene').textContent.includes('The relay\\'s tiny is not all there (a copy that broke off): pressing it copies the rest and opens it here.')`)) out.push('the button for a copy broken off: ' + JSON.stringify(ba));
      // pressed again: only the missing file, the layout left as it is, then opened for everyone here
      const m0 = mt('models/box.glb'), l0 = mt('layout.json');
      await ep.waitForTimeout(50);
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 90000)) { out.push('the copy not finished: ' + JSON.stringify(await ex(ss))); return; }
      const b = JSON.parse(await ss(`JSON.stringify([STUDIO.state().items, STUDIO.examples().note, STUDIO.examples().relay, STUDIO.examples().parts])`));
      if (b[0] !== 3 || b[1] !== 'Finished copying tiny to the relay and opened it for everyone at this circle.' || b[2].join() !== 'tiny' || Object.keys(b[3]).length) out.push('the copy finished (items, note, on the relay, parts): ' + JSON.stringify(b));
      if (!same('sounds/tone.wav') || mt('models/box.glb') !== m0 || mt('layout.json') !== l0 || fs.existsSync(T('.history')) || refused !== 2) out.push('finishing sent more than the missing file: ' + JSON.stringify([same('sounds/tone.wav'), mt('models/box.glb') === m0, mt('layout.json') === l0, fs.existsSync(T('.history')), refused]));
      if (await exGets(ss) !== '["tiny",["c.excub1","o.exbox1","s.exsnd1"]]') out.push('what the circle gets once finished: ' + await exGets(ss));
      // (the note about a scene opened goes once another scene is open)
      if (!await pick('test') || !await until(`STUDIO.examples().note === ''`, 5000)) out.push('the note after another scene: ' + JSON.stringify(await ss('STUDIO.examples().note')));
      // (b) a copy under way (another relay's or device's, written here by hand): waits while its listing changes
      if (!await gone()) { out.push('tiny not gone from the listing'); return; }
      fs.mkdirSync(T('models'), { recursive: true }); fs.copyFileSync(E('models/box.glb'), T('models/box.glb'));
      if (!await until(`!!STUDIO.examples().parts.tiny`, 30000)) { out.push('a scene under way not seen: ' + JSON.stringify(await ex(ss))); return; }
      fs.mkdirSync(T('sounds'), { recursive: true }); fs.copyFileSync(E('sounds/tone.wav'), T('sounds/tone.wav'));
      if (!await until(`STUDIO.examples().parts.tiny === 'busy' && STUDIO.state().scenes.includes('tiny')`, 30000)) { out.push('a scene under way not busy: ' + JSON.stringify(await ex(ss))); return; }
      const bb = await exBtn(ss, 'exopen:tiny'), rb = await ss(`(${EX_ROWS})()`);
      if (JSON.stringify(bb) !== '[true,true,"Being copied..."]' || !await ss(`document.querySelector('#pane-scene').textContent.includes('tiny is being copied to the relay: it can open here once all of it is there.')`)) out.push('the button while it is copied: ' + JSON.stringify(bb));
      if (rb.live.includes('exopen:tiny') || !rb.drawn.includes('exopen:tiny')) out.push('the headset\'s row while it is copied: ' + JSON.stringify(rb));
      await ss(`(act('exopen', 'tiny'), 0)`);
      await ep.waitForTimeout(1500);
      if (await ss('STUDIO.examples().busy') || fs.existsSync(T('layout.json')) || await ss('STUDIO.state().scene') !== 'test') out.push('pressed while it is copied: ' + JSON.stringify(await ex(ss)));
      // quiet a while: broken off (EX.quiet shortened), the button offered
      await ss('(EX.quiet = 1500, 0)');
      if (!await until(`STUDIO.examples().parts.tiny === 'broken'`, 10000) || (await exBtn(ss, 'exopen:tiny'))[1] !== false) out.push('quiet, not broken off: ' + JSON.stringify(await ex(ss)));
      await ss('(EX.quiet = 60000, 0)');
      // its layout lands (the relay's watch tells only a layout event: the page lists the scenes again for it): whole
      fs.copyFileSync(E('layout.json'), T('layout.json'));
      if (!await until(`STUDIO.examples().relay.includes('tiny') && !STUDIO.examples().parts.tiny`, 30000)) out.push('whole once its layout landed: ' + JSON.stringify(await ex(ss)));
      if (JSON.stringify(await exBtn(ss, 'exopen:tiny')) !== '[true,false,"tiny"]') out.push('the button once whole: ' + JSON.stringify(await exBtn(ss, 'exopen:tiny')));
      // (c) a scene of its name the listing has not seen yet (made by another device a moment ago): the relay says 409, and
      // the press finishes it with that device (only the missing file), then opens it here
      if (!await gone()) { out.push('tiny not gone from the listing again'); return; }
      fs.mkdirSync(T('models'), { recursive: true }); fs.copyFileSync(E('models/box.glb'), T('models/box.glb'));
      if (!await until(`STUDIO.state().scenes.includes('tiny')`, 30000)) { out.push('the third tiny not listed'); return; }
      const m1 = mt('models/box.glb');
      await ss(`(SRC.scenes = SRC.scenes.filter(s => s.name !== 'tiny'), act('exopen', 'tiny'), 0)`);
      if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 90000)) { out.push('the 409 not finished: ' + JSON.stringify(await ex(ss))); return; }
      const c = JSON.parse(await ss(`JSON.stringify([STUDIO.state().items, STUDIO.examples().note])`));
      if (c[0] !== 3 || c[1] !== 'Finished copying tiny to the relay and opened it for everyone at this circle.' || mt('models/box.glb') !== m1 || !same('sounds/tone.wav') || !same('layout.json')) out.push('the 409 finished (items, note): ' + JSON.stringify(c));
      if (exDisk(SC) !== 'test|tiny') out.push('scenes on the relay\'s disk after the 409: ' + exDisk(SC));
      // (d) off a circle, Copy with a listing that has not seen tiny: the relay says 409, the next free name taken
      await ss('(HOST.collab.live = window.__exk.live, 0)');
      if (!await pick('test')) { out.push('the test scene not picked off the circle'); return; }
      await ss(`(SRC.scenes = SRC.scenes.filter(s => s.name !== 'tiny'), act('excopy', 'tiny'), 0)`);
      if (!await until(`!STUDIO.examples().busy && STUDIO.state().scene === 'tiny 2' && STUDIO.ready()`, 90000)) out.push('off a circle, the next free name: ' + JSON.stringify(await ex(ss)));
      else if (!/^Copied tiny to the relay as tiny 2: it is yours/.test(await ss('STUDIO.examples().note')) || exDisk(SC) !== 'test|tiny|tiny 2') out.push('off a circle (note, disk): ' + JSON.stringify(await ss('STUDIO.examples().note')) + ' ' + exDisk(SC));
    } finally {
      bad(out);
      await ctx.close();
      RL.proc.kill();
      fs.rmSync(SC, { recursive: true, force: true });
    }
  });
  await step('studio examples: at a circle with a relay that takes no uploads (--scenes-readonly): the example\'s button and Copy greyed, the amber line saying why; once the relay has a copy of it the button opens that for everyone there', async () => {
    const SC = exScenes(), RL = await exRelay(SC, ['--scenes-readonly']);
    if (!RL) { bad(['no relay of its own started']); fs.rmSync(SC, { recursive: true, force: true }); return; }
    const ctx = await exCtx(), out = [];
    try {
      const P = await exPage(ctx, RL, out);
      if (!P) return;
      const { ep, ss, until } = P;
      await ss(`(${EX_CIRCLE}, 0)`);
      if (!await until(`STUDIO.examples().at && STUDIO.state().srcState === 'ok'`, 20000)) { out.push('not at the pretend circle'); return; }
      const e0 = JSON.parse(await ss('JSON.stringify(STUDIO.examples())'));
      if (e0.can || e0.why !== 'this relay takes no uploads' || e0.relay.length) out.push('the examples at the circle (can, why, on the relay): ' + JSON.stringify(e0));
      const b0 = [await exBtn(ss, 'exopen:tiny'), await exBtn(ss, 'excopy:tiny')];
      if (b0[0][1] !== true || b0[1][1] !== true) out.push('the page\'s buttons with no uploads: ' + JSON.stringify(b0));
      if (!await ss(`document.querySelector('#pane-scene').textContent.includes('An example cannot open at this circle: it has to be on the relay first, and this relay takes no uploads.')`)) out.push('the amber line with no uploads: ' + await ss(`document.querySelector('#pane-scene').textContent.slice(0, 800)`));
      const r0 = await ss(`(${EX_ROWS})()`);
      if (r0.live.length || !r0.drawn.includes('exopen:tiny')) out.push('the headset\'s rows with no uploads: ' + JSON.stringify(r0));
      // a copy of the example put on the relay's disk (as another relay's Copy would have made it): the relay's watch tells the page
      fs.cpSync(path.join(EXD, 'tiny'), path.join(SC, 'tiny'), { recursive: true });
      if (!await until(`STUDIO.examples().relay.includes('tiny')`, 30000)) { out.push('the relay\'s copy not listed'); return; }
      const b1 = await exBtn(ss, 'exopen:tiny');
      if (JSON.stringify(b1) !== '[true,false,"tiny"]' || await ss(`document.querySelector('#pane-scene').textContent.includes('An example cannot open at this circle')`)) out.push('the button with the relay\'s copy: ' + JSON.stringify(b1));
      await ep.click('#pane-scene [data-id="exopen:tiny"]');
      if (!await until(`STUDIO.state().scene === 'tiny' && STUDIO.ready()`, 60000)) { out.push('the relay\'s copy not opened'); return; }
      const c = JSON.parse(await ss(`JSON.stringify([STUDIO.state().src, STUDIO.state().items, STUDIO.examples().note])`));
      if (c[0] !== 'relay' || c[1] !== 3 || c[2] !== 'Opened tiny for everyone at this circle.') out.push('the relay\'s copy opened (src, items, note): ' + JSON.stringify(c));
      if (await exGets(ss) !== '["tiny",["c.excub1","o.exbox1","s.exsnd1"]]') out.push('what the circle gets: ' + await exGets(ss));
    } finally {
      bad(out);
      await ctx.close();
      RL.proc.kill();
      fs.rmSync(SC, { recursive: true, force: true });
    }
  });
});
// The studio's trackers (v126, tools/trackers/SPEC.md: e6k_trk.js and e6l_puppet.js), on pages of their own. The PC's
// trackers come from the shell (HOST.collab.trackers(): the relay's @trk stream, interpolated); these steps give the studio
// a pretend studio station and the trackers themselves (HOST.collab.live and HOST.collab.trackers, tracker and body stubbed
// in the page, so each frame's poses are exact), and, where the shell has its test hook HOST.collab.trkIn, one step feeds a
// tracker through it as the relay would. The stream itself, the lining up of SteamVR's space with the room and @trk are the
// relay's and the shell's (relay/test.mjs, tools/collab.mjs --trackers)
// (in the page: the studio's own functions and state, for the steps' code)
const STU_ENGINE = `(window.__E = { putItem, norm, setRec, itemAct, behaveStep, itemsStep, STU, TRK, PUP, IK, GL, UNDO, undo, collabState, collabApply, readLayout, layoutOut, duplicateItem,
  duplicateGroup, paneBlocks, select, switchedRec, MPAUSE, STUDIO, openScene, lockStops, CV, trkPose, pupRig, XR, X, panelTick, renderPanes,
  // (the headset's card drawn, and a button of it pressed, scrolling down to it: true if it was there)
  press: id => { XR.on = true; const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } }; X.tab = 'item';
    try { for (let off = 0; off < 8000; off += 150) { X.scroll.item = off; draw(); const q = XR.main.regions.find(z => z.id === id); if (q && q.fn) { q.fn(); return true; } } return false; } finally { X.scroll = {}; draw(); XR.on = false; } } }, 0)`;
block('studio trackers', async () => {
  const kp = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  kp.on('pageerror', e => errors.push('studio trackers: ' + (e.stack || e.message)));
  kp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio trackers: ' + m.text()); });
  const until = (src, ms) => kp.waitForFunction(src => HOST.cur.peek(src), src, { timeout: ms || 20000 }).then(() => true, () => false);
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio trackers: ' + b)); };
  const said = async pg => { for (const l of await pg.evaluate(() => { const l = window.__log || []; window.__log = []; return l; })) console.log(l); };
  // (in the page: a pretend studio station and its trackers, frames run, an item's drawn pose, matrices compared)
  const HELP = () => {
    const E = window.__E;
    window.__tk = {
      list: [], live: HOST.collab.live, trackers: HOST.collab.trackers,
      V: (...a) => new THREE.Vector3(...a), Q: (ax, deg) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...ax).normalize(), deg * Math.PI / 180),
      one: (id, p, q, o) => Object.assign({ id, name: '', k: 't', p: p.toArray(), q: q.toArray(), ok: true }, o || {}),
      run: n => { for (let k = 0; k < (n || 2); k++) { E.GL.world.updateMatrixWorld(true); E.behaveStep(1 / 30, performance.now()); E.itemsStep(1 / 30, performance.now()); } },
      drawn: id => { const H = E.STU.items.get(id).holder; return H.matrixAutoUpdate ? new THREE.Matrix4().compose(H.position, H.quaternion, H.scale) : H.matrix.clone(); },
      placed: id => { const H = E.STU.items.get(id).holder; return new THREE.Matrix4().compose(H.position, H.quaternion, H.scale); },
      far: (a, b) => Math.max(...a.elements.map((v, i) => Math.abs(v - b.elements[i]))),
      at: m => new THREE.Vector3().setFromMatrixPosition(m),
    };
    HOST.collab.live = () => ({ id: 'sttrk1', story: 'studio' });
    HOST.collab.trackers = () => window.__tk.list.map(x => Object.assign({}, x));
    return 0;
  };
  await step('studio trackers: a shape follows a tracker (its offset kept as it is chosen, within 5 mm as the tracker moves and turns), Snap onto it, a tracker not seen held, one never seen here its placed pose, resting while carried or paused, a sound following it, None, the card, one Undo step each', async () => {
    await kp.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=test&edit');
    await kp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    if (!await until(`STUDIO.ready() && !!STU.items.get('box001').model`, 120000)) { bad(['the test scene did not load']); return; }
    await kp.evaluate(s => HOST.cur.peek(s), STU_ENGINE);
    await kp.evaluate(HELP);
    const r = await kp.evaluate(() => {
      const E = window.__E, K = window.__tk, o = [], A = 'LHR-TRKA0001', B = 'LHR-TRKB0002';
      E.putItem('trs001', 'p', E.norm('p', { name: 'Prop', shape: 'cube', p: [1, 0.5, -2], q: K.Q([0, 1, 0], 20).toArray(), size: [0.3, 0.2, 0.4] }));
      E.putItem('trsnd1', 's', E.norm('s', { name: 'Hum', file: 'tone.wav', p: [1, 0.8, -2], on: 'trs001', o: [0, 0.3, 0] }));
      E.select('');
      const P0 = K.V(0.5, 1, -1.5), Q0 = K.Q([0, 1, 0], 30);
      K.list = [K.one(A, P0, Q0, { name: 'Cup' }), K.one(B, K.V(-1, 0.9, -1), K.Q([1, 0, 0], 10))];
      K.run();
      if (E.TRK.st !== 'sttrk1' || E.TRK.at.size !== 2) o.push('the trackers here: ' + JSON.stringify(E.STUDIO.trk()));
      // the card: Follows a tracker, its list by name (or serial)
      E.select('trs001');
      let blocks = E.paneBlocks('item'), row = blocks.find(b => b.row && b.row.some(t => t.id === 'trk:none'));
      if (!row || !row.row.some(t => t.id === 'trklist')) o.push('no Follows a tracker row on the shape\'s card');
      E.itemAct('trkpick', '', 'trs001');
      blocks = E.paneBlocks('item');
      const lst = blocks.find(b => b.list && b.list.some(t => t.id === 'trkto:' + A));
      if (!lst || lst.list.find(t => t.id === 'trkto:' + A).label !== 'Cup' || lst.list.find(t => t.id === 'trkto:' + B).label !== B) o.push('the list of trackers: ' + JSON.stringify(lst && lst.list.map(t => [t.id, t.label])));
      // the headset's card: the same row and list (pressed there: the list closed again, then opened)
      if (!E.press('trklist') || E.STU.trkList || !E.press('trklist') || E.STU.trkList !== 'trs001') o.push('the headset\'s Follows a tracker: ' + E.STU.trkList);
      // chosen: one Undo step, the shape where it stands (its offset from the tracker now)
      const u0 = E.UNDO.length, placed0 = K.placed('trs001');
      E.itemAct('trk', A, 'trs001');
      K.run();
      const t = E.STU.items.get('trs001').rec.trk;
      if (!t || t.id !== A || E.UNDO.length !== u0 + 1 || E.STU.trkList) o.push('chosen: ' + JSON.stringify([t, E.UNDO.length - u0, E.STU.trkList]));
      if (K.far(K.drawn('trs001'), placed0) > 2e-3) o.push('chosen, it moved: ' + K.far(K.drawn('trs001'), placed0));
      // the tracker moves and turns: the shape with it, its pose on the tracker kept
      const P1 = K.V(2, 1.3, -0.5), Q1 = K.Q([1, 1, 0], 50);
      K.list[0] = K.one(A, P1, Q1, { name: 'Cup' });
      K.run();
      const rel0 = new THREE.Matrix4().compose(P0, Q0, K.V(1, 1, 1)).invert().multiply(placed0), rel1 = new THREE.Matrix4().compose(P1, Q1, K.V(1, 1, 1)).invert().multiply(K.drawn('trs001'));
      const mid1 = K.at(K.drawn('trs001')), want1 = K.at(new THREE.Matrix4().compose(P1, Q1, K.V(1, 1, 1)).multiply(rel0));
      if (mid1.distanceTo(want1) > 0.005 || K.far(rel0, rel1) > 2e-3) o.push('moved with the tracker: ' + [mid1.distanceTo(want1), K.far(rel0, rel1)]);
      if (!E.STUDIO.trk('trs001').item.on || !E.STUDIO.trk('trs001').base) o.push('drawn through the base stage: ' + JSON.stringify(E.STUDIO.trk('trs001')));
      // a sound following it moves with it (the tracker moved along x only)
      const s0 = E.STU.items.get('trsnd1').holder.position.clone();
      K.list[0] = K.one(A, P1.clone().add(K.V(0.4, 0, 0)), Q1, { name: 'Cup' });
      K.run();
      const s1 = E.STU.items.get('trsnd1').holder.position.clone();
      if (Math.abs(s1.x - s0.x - 0.4) > 1e-3 || Math.abs(s1.y - s0.y) > 1e-3 || Math.abs(s1.z - s0.z) > 1e-3) o.push('the sound following it: ' + [s0.toArray(), s1.toArray()]);
      // not seen: held where it was last seen (gone from the list, and seen not ok)
      const held = K.drawn('trs001');
      K.list = [K.one(B, K.V(-1, 0.9, -1), K.Q([1, 0, 0], 10))];
      K.run();
      if (K.far(K.drawn('trs001'), held) > 1e-9) o.push('not seen: not held');
      K.list = [K.one(A, K.V(9, 9, 9), Q1, { ok: false, name: 'Cup' })];
      K.run();
      if (K.at(K.drawn('trs001')).distanceTo(K.V(9, 9, 9)) > 1) o.push('seen but not ok: not at the pose the shell keeps');
      // carried here or paused: at its placed pose; then on the tracker again
      const it = E.STU.items.get('trs001');
      it.carry = true; K.run();
      const carried = K.far(K.drawn('trs001'), K.placed('trs001'));
      it.carry = false; E.MPAUSE.on = true; K.run();
      const paused = K.far(K.drawn('trs001'), K.placed('trs001'));
      E.MPAUSE.on = false; K.run();
      if (carried > 1e-9 || paused > 1e-9 || K.far(K.drawn('trs001'), K.placed('trs001')) < 0.1) o.push('resting while carried or paused: ' + [carried, paused]);
      // Snap onto it: right on the tracker (its place and turn), one Undo step
      K.list = [K.one(A, P1, Q1, { name: 'Cup' })];
      const u1 = E.UNDO.length;
      E.itemAct('trksnap', '', 'trs001'); K.run();
      const sn = K.drawn('trs001'), sp = new THREE.Vector3(), sq = new THREE.Quaternion();
      sn.decompose(sp, sq, new THREE.Vector3());
      if (E.UNDO.length !== u1 + 1 || sp.distanceTo(P1) > 1e-3 || sq.angleTo(Q1) > 1e-3) o.push('Snap onto it: ' + [sp.distanceTo(P1), sq.angleTo(Q1), E.UNDO.length - u1]);
      E.undo(); K.run();
      if (K.at(K.drawn('trs001')).distanceTo(want1) > 0.005) o.push('Undo of Snap: not back where it stood on the tracker');
      // never seen here (another station: none held): at its placed pose
      HOST.collab.live = () => ({ id: 'sttrk2', story: 'studio' });
      K.list = []; K.run();
      if (E.TRK.last.size || K.far(K.drawn('trs001'), K.placed('trs001')) > 1e-9) o.push('never seen here: not at its placed pose');
      HOST.collab.live = () => ({ id: 'sttrk1', story: 'studio' });
      // None: it stays where the tracker had it (its record's place and turn), one Undo step
      K.list = [K.one(A, P1, Q1, { name: 'Cup' })]; K.run();
      const before = K.drawn('trs001'), u2 = E.UNDO.length;
      E.itemAct('trk', 'none', 'trs001'); K.run();
      if (E.STU.items.get('trs001').rec.trk || E.UNDO.length !== u2 + 1 || K.far(K.drawn('trs001'), before) > 2e-3 || K.far(K.placed('trs001'), K.drawn('trs001')) > 1e-9) o.push('None: ' + K.far(K.drawn('trs001'), before));
      E.undo(); K.run();
      if (!E.STU.items.get('trs001').rec.trk) o.push('Undo of None: not on the tracker again');
      // locked in place: it follows no new tracker
      E.setRec('trs001', { locked: true });
      E.itemAct('trk', B, 'trs001');
      if (E.STU.items.get('trs001').rec.trk.id !== A) o.push('locked, it took another tracker');
      E.setRec('trs001', { locked: undefined });
      // an empty and an object follow trackers too
      E.putItem('tre001', 'e', E.norm('e', { name: 'Spot', p: [0, 1, -1] }));
      K.list = [K.one(A, P1, Q1, { name: 'Cup' }), K.one(B, K.V(-1, 0.9, -1), K.Q([1, 0, 0], 10))]; K.run();
      // (the empty's tracker chosen by the headset's card: the list opened, the tracker pressed)
      E.select('tre001');
      if (!E.press('trklist') || !E.press('trkto:' + B)) o.push('the headset\'s list of trackers: not pressed');
      E.itemAct('trk', B, 'box001'); K.run();
      if (!E.STU.items.get('tre001').rec.trk || !E.STU.items.get('box001').rec.trk || K.far(K.drawn('tre001'), K.placed('tre001')) > 2e-3) o.push('an empty and an object on a tracker: ' + JSON.stringify([E.STU.items.get('tre001').rec.trk, E.STU.items.get('box001').rec.trk]));
      return o;
    });
    bad(r);
  });
  await step('studio trackers: the record\'s trk (norm\'s rules), the state and layout.json both ways, a copy and a group\'s copy follow no tracker, a GLB switch turns its offset', async () => {
    const r = await kp.evaluate(() => {
      const E = window.__E, K = window.__tk, o = [], base = { name: 'P', shape: 'cube', p: [0, 0.5, 0] };
      const N = t => { const x = E.norm('p', Object.assign({}, base, { trk: t })); return x ? JSON.stringify(x.trk) : 'bad'; };
      const cases = [
        [{ id: 'LHR-1' }, '{"id":"LHR-1","o":[0,0,0],"q":[0,0,0,1]}'], [{ id: 'LHR-1', o: [0.12345, -0, 2], q: [0, 0, 0, 2] }, '{"id":"LHR-1","o":[0.123,0,2],"q":[0,0,0,1]}'],
        [{ id: 5 }, 'bad'], [{ id: '' }, 'bad'], [{ id: 'has space' }, 'bad'], [{ id: 'LHR-1', o: [1, 2] }, 'bad'], [{ id: 'LHR-1', o: [0, 0, 2000] }, 'bad'],
        [{ id: 'LHR-1', q: [0, 0, 0, 0] }, 'bad'], ['LHR-1', 'bad'], [[], 'bad'], [{ id: 'x'.repeat(41) }, 'bad'],
      ];
      for (const [t, want] of cases) if (N(t) !== want) o.push('norm ' + JSON.stringify(t) + ': ' + N(t));
      if (E.norm('p', Object.assign({}, base, { trk: null })).trk !== undefined) o.push('trk: null kept');
      const c = E.norm('c', { name: 'C', p: [0, 1, 0], trk: { id: 'LHR-1' } }), s = E.norm('s', { name: 'S', file: 'tone.wav', p: [0, 1, 0], trk: { id: 'LHR-1' } });
      if (!c || c.trk || !s || s.trk) o.push('a cube or a sound took a trk');
      const ob = E.norm('o', { file: 'box.glb', p: [0, 0, 0], trk: { id: 'LHR-2', o: [0, 0.1, 0] } }), em = E.norm('e', { p: [0, 0, 0], trk: { id: 'LHR-3' } });
      if (!ob || !ob.trk || !em || !em.trk) o.push('an object or an empty refused its trk');
      // the state both ways: apply(state()) gives the same state; a bad trk from the room ignored (the item kept as it is)
      const st = E.collabState(), j0 = JSON.stringify(st);
      if (!st['p.trs001'] || !st['p.trs001'].trk) o.push('the state has no trk');
      E.collabApply(JSON.parse(j0));
      if (JSON.stringify(E.collabState()) !== j0) o.push('apply(state()) changed the state');
      const v = JSON.parse(j0); v['p.trs001'].trk = { id: 'bad id' };
      E.collabApply(v);
      if (JSON.stringify(E.STU.items.get('trs001').rec.trk) !== JSON.stringify(st['p.trs001'].trk)) o.push('a bad trk from the room was taken');
      E.collabApply(JSON.parse(j0));
      // layout.json both ways
      const L = E.readLayout(JSON.parse(JSON.stringify(E.layoutOut()))), lr = L.items.find(x => x.id === 'trs001');
      if (!lr || JSON.stringify(lr.rec) !== JSON.stringify(E.STU.items.get('trs001').rec) || L.bad) o.push('layout.json: ' + JSON.stringify([lr && lr.rec, L.bad]));
      // a copy follows no tracker; nor do a group's copies
      const nid = E.duplicateItem('trs001');
      if (!nid || E.STU.items.get(nid).rec.trk) o.push('a copy follows a tracker');
      E.putItem('trg001', 'g', E.norm('g', { name: 'Pair', items: ['trs001', 'tre001'] }));
      const gid = E.duplicateGroup(E.STU.items.get('trg001')), ms = gid ? E.STU.items.get(gid).rec.items.map(i => E.STU.items.get(i)) : [];
      if (ms.length !== 2 || ms.some(m => m.rec.trk)) o.push('a group\'s copies follow a tracker: ' + JSON.stringify(ms.map(m => m.rec.trk)));
      // a GLB switch (a turn r and a scale b baked in): its offset's turn takes r, so the model stays where it was on the tracker
      const rec = E.STU.items.get('box001').rec, g = { s: 0.01, q: K.Q([1, 0, 0], -90).toArray() }, sw = E.switchedRec(rec, 'models/box.glb', g);
      const T = new THREE.Matrix4().compose(K.V(1, 1, 1), K.Q([0, 1, 1], 40), K.V(1, 1, 1)), M = (t, s) => T.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3().fromArray(t.o), new THREE.Quaternion().fromArray(t.q), K.V(s, s, s)));
      const was = M(rec.trk, rec.s), now = M(sw.trk, sw.s).multiply(new THREE.Matrix4().compose(K.V(0, 0, 0), new THREE.Quaternion().fromArray(g.q), K.V(g.s, g.s, g.s)));
      if (K.far(was, now) > 1e-3) o.push('a GLB switch moved it on its tracker: ' + K.far(was, now));
      return o;
    });
    bad(r);
  });
  // the shell's own test hook, where this shell has it: a tracker fed as the relay sends it (@trk), read back through the
  // shell's stream, and a shape following it there
  await step('studio trackers: fed through the shell\'s HOST.collab.trkIn (where the shell has it), a shape following it within 5 mm', async () => {
    const r = await kp.evaluate(async skip => {
      const E = window.__E, K = window.__tk, o = [];
      if (!HOST.collab.trkIn) { if (skip) (window.__log = window.__log || []).push('studio trackers: this shell has no HOST.collab.trkIn: skipped'); else o.push('this shell has no HOST.collab.trkIn (--skip-missing to skip)'); return o; }
      const sleep = ms => new Promise(res => setTimeout(res, ms));
      // (the shell takes @trk only in a room: one on this device, never peer to peer; the pretend station stays)
      HOST.collab.autoAll(false); HOST.collab.autoGuide(false); if (HOST.collab.autoWelcome) HOST.collab.autoWelcome(false);
      HOST.collab.setPeer('off'); HOST.collab.create();
      for (let k = 0; k < 600 && !(HOST.collab.code && HOST.collab.internals().ready); k++) await sleep(50);
      if (!HOST.collab.code) { o.push('fed through trkIn: no room on this device to feed it in'); return o; }
      HOST.collab.trackers = K.trackers;
      const P = K.V(0.2, 1.1, -1.4), Q = K.Q([0, 1, 0], 45);
      E.putItem('trsin1', 'p', E.norm('p', { name: 'Fed', shape: 'sphere', p: [0, 0.5, 0], trk: { id: 'LHR-FED00001', o: [0, 0.1, 0] } }));
      for (let k = 0; k < 30; k++) {
        try { HOST.collab.trkIn({ at: Math.round(HOST.collab.now()), l: 'hand', t: [['LHR-FED00001', P.x, P.y, P.z, Q.x, Q.y, Q.z, Q.w, 0, 0, 0, 1, 't']] }); } catch (e) { o.push('trkIn threw: ' + e.message); break; }
        await sleep(50);
        K.run(1);
      }
      const want = K.V(0, 0.1, 0).applyQuaternion(Q).add(P), at = K.at(K.drawn('trsin1'));
      if (at.distanceTo(want) > 0.005) o.push('fed through trkIn: ' + JSON.stringify([at.toArray(), want.toArray(), E.STUDIO.trk('trsin1')]));
      HOST.collab.trackers = () => window.__tk.list.map(x => Object.assign({}, x));
      HOST.collab.leave();
      return o;
    }, SKIP_MISSING);
    bad(r); await said(kp);
  });
  // others told why not: a rigged model that is not Mixamo's (the rig scene's dancer), and a model with no bones offers nothing
  await step('studio trackers: wearing it offered only for a Mixamo rig (the dancer refused in words, a box offers nothing)', async () => {
    const r = await kp.evaluate(async () => {
      const E = window.__E, o = [];
      HOST.collab.live = window.__tk.live; HOST.collab.trackers = window.__tk.trackers;   // (no station now: the rig scene opened as by hand)
      E.select('box001');
      if (E.paneBlocks('item').some(b => b.row && b.row.some(t => /^pwear/.test(t.id)))) o.push('the box (no bones) offers to be worn');
      E.openScene('rig', 'pick');
      for (let k = 0; k < 400 && !(E.STU.scene === 'rig' && E.STU.items.get('dan001') && E.STU.items.get('dan001').model); k++) await new Promise(res => setTimeout(res, 50));
      E.select('dan001');
      const B = E.paneBlocks('item'), row = B.find(b => b.row && b.row.some(t => t.id === 'pwear:any')), why = B.find(b => b.p && /^Not a Mixamo rig: no bone named mixamorig:Spine/.test(b.p));
      if (!row || !row.row.find(t => t.id === 'pwear:any').dis || !why) o.push('the dancer: ' + JSON.stringify([row, why, E.STUDIO.puppet('dan001')]));
      E.itemAct('pwear', 'any', 'dan001');
      if (E.STU.items.get('dan001').rec.puppet) o.push('the dancer was worn');
      return o;
    });
    bad(r);
    await kp.close();
  });
});
block('studio puppet', async () => {
  const pages = [], open = async () => {
    const pg = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    pg.on('pageerror', e => errors.push('studio puppet: ' + (e.stack || e.message)));
    pg.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('studio puppet: ' + m.text()); });
    await pg.goto(base + 'index.html#studio&scenes=tools/studio/test/scenes&scene=puppet&edit');
    await pg.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'studio' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    const ok = await pg.waitForFunction(() => HOST.cur.peek(`STUDIO.ready() && !!STU.items.get('pup001') && !!STU.items.get('pup001').model`), null, { timeout: 120000 }).then(() => true, () => false);
    if (!ok) return null;
    await pg.evaluate(s => HOST.cur.peek(s), STU_ENGINE);
    await pg.evaluate(s => HOST.cur.peek(s), `(pupClock = () => window.__pp.T, 0)`);   // (the take's clock: the steps')
    await pg.evaluate(PP);
    pages.push(pg);
    return pg;
  };
  const bad = list => { if (list.length) errors.push(...list.map(b => 'studio puppet: ' + b)); };
  const said = async pg => { for (const l of await pg.evaluate(() => { const l = window.__log || []; window.__log = []; return l; })) console.log(l); };
  // (in the page: the performer, a second copy of the puppet test scene's rig loaded by three.js's own GLTFLoader, its Walk
  // its truth; what it wears fixed to its bones with seeded random offsets as tools/studio/test-ik.mjs has them, the mean
  // of their offsets along the floor made zero by the hips' (whole body) or the headset's (feet), so lining up puts the
  // character right where the performer stands; their poses given as the shell's trackers (kinds 't', and 'h', 'l', 'r'
  // for the Index), or as a performer's own headset (HOST.collab.body); frames run at a held time; parts compared)
  const PP = async () => {
    const E = window.__E;
    const truth = await new Promise((res, rej) => new THREE.GLTFLoader().load('tools/studio/test/scenes/puppet/rig.glb', res, undefined, rej));
    const TR = E.IK.rigOf(truth.scene), mixer = new THREE.AnimationMixer(truth.scene), walk = mixer.clipAction(truth.animations.find(a => a.name === 'Walk'));
    let seed = 20261109;
    const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const rr = (a, b) => a + (b - a) * rnd(), V = (...a) => new THREE.Vector3(...a);
    const randQ = () => { const u = rnd(), v = rnd() * 2 * Math.PI, w = rnd() * 2 * Math.PI, a = Math.sqrt(1 - u), b = Math.sqrt(u); return new THREE.Quaternion(a * Math.sin(v), a * Math.cos(v), b * Math.sin(w), b * Math.cos(w)); };
    const tiltQ = d => new THREE.Quaternion().setFromAxisAngle(V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize(), rr(0, d) * Math.PI / 180);
    const world = b => { const p = V(), q = new THREE.Quaternion(), s = V(); b.matrixWorld.decompose(p, q, s); return { p, q }; };
    const AT = { x: 0.6, z: -1.2 };   // (where the performer stands, facing the character's way)
    const truthAt = (t, walking) => {
      const r = truth.scene;
      r.position.set(AT.x, 0, AT.z); r.quaternion.identity(); r.scale.setScalar(1);
      if (walking) { if (!walk.isRunning()) walk.play(); mixer.setTime(t); } else { walk.stop(); TR.toRest(); }
      r.updateMatrixWorld(true);
    };
    truthAt(0, false);
    const restQ = part => world(TR.bones[part]).q;
    const wear = (part, at, turn) => ({ part, o: at.clone().applyQuaternion(restQ(part).invert()), q: restQ(part).invert().multiply(turn) });
    const eye = E.IK.restPose(TR, 'eye'), headAt = world(TR.bones.head).p;
    const W = {
      hips: wear('hips', V(rr(-0.08, 0.08), 0, rr(-0.15, -0.1)), randQ()),
      head: wear('head', V(rr(-0.04, 0.04), rr(0.1, 0.14), rr(-0.04, 0.04)), randQ()),
      lhand: wear('lhand', V(rr(-0.06, -0.03), rr(-0.02, 0.04), rr(-0.03, 0.03)), randQ()),
      rhand: wear('rhand', V(rr(0.03, 0.06), rr(-0.02, 0.04), rr(-0.03, 0.03)), randQ()),
      lfoot: wear('lfoot', V(rr(-0.02, 0.02), rr(0.03, 0.06), rr(0.02, 0.08)), randQ()),
      rfoot: wear('rfoot', V(rr(-0.02, 0.02), rr(0.03, 0.06), rr(0.02, 0.08)), randQ()),
      hmd: wear('head', eye.p.clone().sub(headAt).add(V(rr(-0.01, 0.01), 0, rr(-0.01, 0.01))), tiltQ(8)),
      lctl: wear('lhand', V(rr(0.04, 0.08), rr(-0.03, 0), rr(0.02, 0.06)), randQ()),
      rctl: wear('rhand', V(rr(-0.08, -0.04), rr(-0.03, 0), rr(0.02, 0.06)), randQ()),
    };
    const ID = { hips: 'LHR-HIPS0001', head: 'LHR-HEAD0002', lhand: 'LHR-LHND0003', rhand: 'LHR-RHND0004', lfoot: 'LHR-LFOT0005', rfoot: 'LHR-RFOT0006', hmd: 'LHR-INDX0007', lctl: 'LHR-INDL0008', rctl: 'LHR-INDR0009' };
    const KIND = { hmd: 'h', lctl: 'l', rctl: 'r' };
    const poseOf = k => { const w = W[k], b = world(TR.bones[w.part]); return { p: w.o.clone().applyQuaternion(b.q).add(b.p), q: b.q.clone().multiply(w.q) }; };
    // (the mean of the worn offsets along the floor, at rest, against the bones the lining up lines them up with, made zero
    // by moving one of them: the hips' for the whole body, the headset's for the feet)
    const zero = (names, fix, bone) => {
      truthAt(0, false);
      const m = V();
      for (const k of names) { const t = poseOf(k).p, b = k === 'hmd' ? eye.p : world(TR.bones[W[k].part]).p; m.x += t.x - b.x; m.z += t.z - b.z; }
      m.multiplyScalar(1 / names.length);
      const bq = world(TR.bones[W[fix].part]).q;
      W[fix].o.sub(V(m.x * names.length, 0, m.z * names.length).applyQuaternion(bq.clone().invert()));
    };
    zero(['hips', 'head', 'lhand', 'rhand', 'lfoot', 'rfoot'], 'hips');
    zero(['hmd', 'lctl', 'rctl', 'lfoot', 'rfoot'], 'hmd');
    window.__pp = {
      T: 0, names: [], truth, TR, ID, KIND, world, V,
      // the trackers now (or for a performer's own headset, HOST.collab.body), from the truth at time t
      set: (t, walking) => {
        const P = window.__pp;
        truthAt(t, walking); P.T = t;
        P.list = P.names.filter(k => !P.body || !KIND[k]).map(k => { const x = poseOf(k); return { id: ID[k], name: '', k: KIND[k] || 't', p: x.p.toArray(), q: x.q.toArray(), ok: true }; });
        if (P.body) { const g = k => { const x = poseOf(k); return { p: x.p.toArray(), q: x.q.toArray() }; }; P.bodyNow = { head: g('hmd'), l: g('lctl'), r: g('rctl') }; }
      },
      frame: (t, walking, dt) => { const P = window.__pp; P.set(t, walking); E.GL.world.updateMatrixWorld(true); E.behaveStep(dt === undefined ? 1 / 30 : dt, performance.now()); E.itemsStep(dt === undefined ? 1 / 30 : dt, performance.now()); },
      // the character's and the truth's parts in the scene's frame (the truth stands in the scene's frame as its own world)
      err: parts => { const it = E.STU.items.get('pup001'), R = E.pupRig(it); E.GL.items.updateMatrixWorld(true); return Math.max(...parts.map(p => E.GL.items.worldToLocal(world(R.bones[p]).p).distanceTo(world(TR.bones[p]).p))); },
      bones: () => { const R = E.pupRig(E.STU.items.get('pup001')); return R.parts.map(p => R.bones[p].quaternion.toArray().concat(world(R.bones[p]).p.toArray())); },
    };
    window.__pp.list = [];
    HOST.collab.live = () => ({ id: 'stpup1', story: 'studio' });
    HOST.collab.trackers = () => (window.__pp.list || []).map(x => Object.assign({}, x));
    HOST.collab.body = id => (id === 'perf01' && window.__pp.bodyNow) || null;
    return 0;
  };
  const SIX = ['hips', 'head', 'lhand', 'rhand', 'lfoot', 'rfoot'], FEET = ['lfoot', 'rfoot', 'hmd', 'lctl', 'rctl'];
  const A = await open();
  if (!A) bad(['the puppet test scene did not load']);
  else {
    await step('studio puppet: worn with 6 trackers (the whole body), lined up from a T-pose after its countdown (the parts found, the character moved to where the performer stands, sized to them, one Undo step); its hands and feet within 5 mm of the truth over 3.3 s of its walk, its own clip off; Pause holds it, Off gives its clip back', async () => {
      const r = await A.evaluate(() => {
        const E = window.__E, P = window.__pp, o = [], it = E.STU.items.get('pup001');
        P.names = ['hips', 'head', 'lhand', 'rhand', 'lfoot', 'rfoot'];
        P.frame(0, false);
        if (E.STUDIO.puppet('pup001').rig !== 'ok') o.push('the rig: ' + E.STUDIO.puppet('pup001').rig);
        E.select('pup001');
        let B = E.paneBlocks('item');
        if (!B.some(b => b.row && b.row.some(t => t.id === 'pwear:any' && !t.dis))) o.push('the card offers no Wear it: ' + JSON.stringify(B.filter(b => b.row).map(b => b.row.map(t => t.id))));
        const u0 = E.UNDO.length;
        E.itemAct('pwear', 'any', 'pup001');
        if (JSON.stringify(it.rec.puppet) !== '{"on":false,"rig":"any"}' || E.UNDO.length !== u0 + 1) o.push('Wear it: ' + JSON.stringify(it.rec.puppet));
        // the headset's card: Line up pressed there starts the countdown, Cancel stops it
        E.select('pup001');
        if (!E.press('pupline') || !E.PUP.line || !E.press('pupcancel') || E.PUP.line) o.push('the headset\'s Line up and Cancel: ' + JSON.stringify(E.PUP.line));
        // the countdown, then the lining up
        E.itemAct('pupline', '', 'pup001');
        B = E.paneBlocks('item');
        const cd = B.find(b => b.p && /T-pose .*it comes to you\. Lining up in [45] s/.test(b.p));
        if (!E.PUP.line || !cd) o.push('the countdown: ' + JSON.stringify([E.PUP.line, B.filter(b => b.p).map(b => b.p)]));
        const p0 = it.rec.p.slice(), u1 = E.UNDO.length;
        E.PUP.line.at = 0;
        P.frame(0, false);
        // (v201: the matches shown first, a line from each tracker to its part and the list on the card; then taken)
        const ln = E.STUDIO.puppet('pup001').line;
        B = E.paneBlocks('item');
        if (!ln || ln.phase !== 'check' || ln.lines < 24 || Object.keys(ln.map).length !== 6 || it.rec.puppet.cal || E.UNDO.length !== u1 || !B.some(b => b.list && b.list.some(t => t.id === 'pslot:lhand' && /cm$/.test(t.sub))) || !B.some(b => b.row && b.row.some(t => t.id === 'pupok' && !t.dis))) o.push('the matches shown: ' + JSON.stringify([ln, it.rec.puppet]));
        // (a part changed on the card and changed back: the lines and the list follow)
        E.itemAct('pupfix', 'lhand:' + P.ID.rhand, 'pup001');
        if (E.PUP.line.map.lhand !== P.ID.rhand || E.PUP.line.map.rhand !== P.ID.lhand) o.push('a part changed on the card: ' + JSON.stringify(E.PUP.line.map));
        E.itemAct('pupfix', 'lhand:' + P.ID.lhand, 'pup001');
        E.itemAct('pupok', '', 'pup001');
        const pr = it.rec.puppet;
        if (E.PUP.line || !pr || !pr.on || E.UNDO.length !== u1 + 1) o.push('lined up: ' + JSON.stringify([E.STUDIO.puppet('pup001'), E.UNDO.length - u1]));
        else {
          const want = { hips: P.ID.hips, head: P.ID.head, lhand: P.ID.lhand, rhand: P.ID.rhand, lfoot: P.ID.lfoot, rfoot: P.ID.rfoot };
          if (pr.rig !== 'any' || JSON.stringify(pr.map) !== JSON.stringify(Object.fromEntries(Object.keys(pr.map).map(k => [k, want[k]]))) || Object.keys(pr.map).length !== 6 || Object.keys(pr.cal).length !== 6) o.push('the parts found: ' + JSON.stringify(pr.map));
          if (Math.hypot(it.rec.p[0] - 0.6, it.rec.p[2] + 1.2) > 0.003 || it.rec.p[1] !== p0[1] || Math.abs(it.rec.s - 1) > 1e-3 || pr.s !== it.rec.s) o.push('moved to the performer and sized: ' + JSON.stringify([it.rec.p, it.rec.s, pr.s]));
          if (!E.paneBlocks('item').some(b => b.list && b.list.some(t => t.id === 'pslot:lhand'))) o.push('the card lists no parts');
        }
        // Undo takes the lining up back (its place too); lined up again
        E.undo();
        if (it.rec.puppet.on || it.rec.puppet.cal || JSON.stringify(it.rec.p) !== JSON.stringify(p0)) o.push('Undo of the lining up: ' + JSON.stringify([it.rec.p, it.rec.puppet]));
        E.itemAct('pupline', '', 'pup001'); E.PUP.line.at = 0; P.frame(0, false); E.itemAct('pupok', '', 'pup001');
        // its walk: the hands and feet within 5 mm of the truth, its clip off
        let worst = 0, n = 0;
        for (let k = 0; k <= 99; k++) { P.frame(k / 30, true); worst = Math.max(worst, P.err(['lhand', 'rhand', 'lfoot', 'rfoot'])); n++; }
        const st = E.STUDIO.puppet('pup001');
        (window.__log = window.__log || []).push(`studio puppet: whole body, ${n} frames: hands and feet within ${(worst * 1000).toFixed(2)} mm of the truth (hips ${(P.err(['hips']) * 1000).toFixed(2)} mm at the last)`);
        if (worst > 0.005 || !st.on || st.clip || st.why) o.push('walking: ' + JSON.stringify([worst, st]));
        // Pause holds the pose it shows; played again, it follows
        const held = P.bones();
        E.MPAUSE.on = true; P.frame(1.7, true);
        if (JSON.stringify(P.bones()) !== JSON.stringify(held)) o.push('paused, it moved');
        E.MPAUSE.on = false; P.frame(1.7, true);
        if (P.err(['lhand', 'rfoot']) > 0.005) o.push('played again, it does not follow');
        // Off (pressed on the headset's card): its own clip again; On again
        E.select('pup001');
        if (!E.press('pupon:off')) o.push('no Off on the headset\'s card');
        P.frame(1.7, true);
        if (!E.STUDIO.puppet('pup001').clip || E.STUDIO.puppet('pup001').on) o.push('Off: its clip not back: ' + JSON.stringify(E.STUDIO.puppet('pup001')));
        E.itemAct('pupon', 'on', 'pup001'); P.frame(1.7, true);
        if (P.err(['lhand', 'rfoot']) > 0.005) o.push('On again, it does not follow');
        return o;
      });
      bad(r); await said(A);
    });
    await step('studio puppet: a sound follows its head bone as it is worn; the record\'s puppet (norm\'s rules), the state and layout.json both ways, a copy worn by nobody; locked in place it is not lined up', async () => {
      const r = await A.evaluate(() => {
        const E = window.__E, P = window.__pp, o = [], it = E.STU.items.get('pup001');
        E.putItem('pvoice', 's', E.norm('s', { name: 'Voice', file: 'voice.wav', p: [0, 1.7, -2], on: 'pup001', bone: 'mixamorigHead', o: [0, 0.1, 0] }));
        P.frame(0.5, true);
        const f0 = E.STUDIO.follow('pvoice');
        P.frame(1.5, true);
        const f1 = E.STUDIO.follow('pvoice'), head = P.world(P.TR.bones.head).p;
        if (!f1 || f1.node !== 'mixamorigHead' || f1.d > 1e-3 || new THREE.Vector3().fromArray(f1.want).distanceTo(head) > 0.12 || new THREE.Vector3().fromArray(f0.want).distanceTo(new THREE.Vector3().fromArray(f1.want)) < 0.005) o.push('a sound on its head: ' + JSON.stringify([f0, f1, head.toArray()]));
        E.itemAct('del', '', 'pvoice');
        // norm's rules
        const N = x => { const r = E.norm('o', { file: 'rig.glb', p: [0, 0, 0], puppet: x }); return r ? JSON.stringify(r.puppet) : 'bad'; };
        const cal7 = [0.123456, 0, 0, 0, 0, 0, 1];
        const cases = [
          [{}, '{"on":false,"rig":"full"}'], [{ on: true, rig: 'feet', by: 'index' }, '{"on":true,"rig":"feet","by":"index"}'], [{ rig: 'any' }, '{"on":false,"rig":"any"}'], [{ by: '' }, '{"on":false,"rig":"full"}'],
          [{ map: { head: 'LHR-1', lhand: '@l', nose: 'LHR-2' }, cal: { head: cal7, lfoot: cal7 }, s: 1.23456, floor: -0.00001 }, '{"on":false,"rig":"full","map":{"head":"LHR-1","lhand":"@l"},"cal":{"head":[0.1235,0,0,0,0,0,1]},"s":1.235,"floor":0}'],
          [{ on: 1 }, 'bad'], [{ rig: 'head' }, 'bad'], [{ by: 'a b' }, 'bad'], [{ map: { head: 'x y' } }, 'bad'], [{ map: { head: '@nose' } }, 'bad'], [{ map: [] }, 'bad'],
          [{ map: { head: 'LHR-1' }, cal: { head: [0, 0, 0, 0, 0, 0, 0] } }, 'bad'], [{ map: { head: 'LHR-1' }, cal: { head: [1, 2, 3] } }, 'bad'], [{ s: 0 }, 'bad'], [{ floor: 'x' }, 'bad'], ['full', 'bad'],
        ];
        for (const [x, want] of cases) if (N(x) !== want) o.push('norm ' + JSON.stringify(x) + ': ' + N(x));
        if (E.norm('p', { shape: 'cube', p: [0, 0, 0], puppet: {} }).puppet !== undefined) o.push('a shape took a puppet');
        // the state and layout.json both ways
        const j0 = JSON.stringify(E.collabState());
        E.collabApply(JSON.parse(j0));
        if (JSON.stringify(E.collabState()) !== j0 || !JSON.parse(j0)['o.pup001'].puppet.cal) o.push('apply(state()) changed the state, or it has no puppet');
        const L = E.readLayout(JSON.parse(JSON.stringify(E.layoutOut()))), lr = L.items.find(x => x.id === 'pup001');
        if (!lr || JSON.stringify(lr.rec) !== JSON.stringify(it.rec)) o.push('layout.json lost its puppet');
        // a copy is worn by nobody (and follows no tracker)
        const nid = E.duplicateItem('pup001');
        if (!nid || E.STU.items.get(nid).rec.puppet) o.push('a copy is worn');
        E.select('pup001');
        // locked in place: not lined up
        E.setRec('pup001', { locked: true });
        E.itemAct('pupline', '', 'pup001');
        if (E.PUP.line) o.push('locked, it counted down to line up');
        E.setRec('pup001', { locked: undefined });
        if (nid) E.itemAct('del', '', nid);
        return o;
      });
      bad(r);
    });
    // (a second page, the same scene and stubs: the first page's record taken as from the room, both at one held moment)
    const Bp = await open();
    await step('studio puppet: two pages solve the same bones from the same trackers at one held moment (every bone within 1 degree and 1 mm)', async () => {
      if (!Bp) { bad(['the second page did not load']); return; }
      const rec = await A.evaluate(() => window.__E.STU.items.get('pup001').rec);
      await Bp.evaluate(rec => { const E = window.__E; window.__pp.names = ['hips', 'head', 'lhand', 'rhand', 'lfoot', 'rfoot']; E.putItem('pup001', 'o', E.norm('o', rec)); return 0; }, rec);
      const t = 2.345, get = pg => pg.evaluate(t => { window.__pp.frame(t, true); window.__pp.frame(t, true); return window.__pp.bones(); }, t);
      const a = await get(A), b = await get(Bp);
      let deg = 0, mm = 0;
      a.forEach((x, i) => {
        const y = b[i], d = Math.abs(x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3]) / (Math.hypot(x[0], x[1], x[2], x[3]) * Math.hypot(y[0], y[1], y[2], y[3]));   // (as turns: a quaternion a hair off length 1 is the same turn)
        deg = Math.max(deg, 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI); mm = Math.max(mm, Math.hypot(x[4] - y[4], x[5] - y[5], x[6] - y[6]) * 1000);
      });
      console.log(`studio puppet: two pages, ${a.length} bones at ${t} s: within ${deg.toFixed(4)} degrees and ${mm.toFixed(4)} mm`);
      if (a.length !== b.length || a.length < 20 || deg > 1 || mm > 1) bad(['two pages: ' + JSON.stringify({ n: [a.length, b.length], deg, mm })]);
      await Bp.close();
    });
    await step('studio puppet: a 3 s take (its countdown, 30 keys a second, Stop) made into the GLB with its Walk and Take 1 (downloaded: no relay here), and Take 1 plays the solved pose', async () => {
      const r = await A.evaluate(async () => {
        const E = window.__E, P = window.__pp, o = [], it = E.STU.items.get('pup001');
        P.frame(0, true);
        E.select('pup001');
        if (!E.paneBlocks('item').some(b => b.row && b.row.some(t => t.id === 'take' && !t.dis))) o.push('no Record a take on its card');
        E.itemAct('take', '', 'pup001');
        if (!E.PUP.take || E.PUP.take.phase !== 'count') { o.push('the take\'s countdown: ' + JSON.stringify(E.STUDIO.puppet('pup001'))); return o; }
        E.PUP.take.at = 0;
        P.frame(0, true);   // (the countdown done: it records from here, on the steps' clock)
        const keep = [];
        for (let k = 0; k <= 90; k++) { P.frame(k / 30, true); if (k === 45) keep.push(P.bones()); }
        const n = E.PUP.take.samples.length;
        E.itemAct('takestop', '', 'pup001');
        for (let k = 0; k < 600 && E.PUP.take; k++) await new Promise(res => setTimeout(res, 100));
        const L = E.STUDIO.lastGLB, st = E.STUDIO.puppet('pup001');
        if (n !== 91 || E.PUP.take || !L || !L.ok || !/Take 1/.test(st.note)) { o.push('the take: ' + JSON.stringify({ n, st, ok: L && L.ok, why: L && L.why, cv: E.CV.note })); return o; }
        // the GLB read back: its clips, Take 1 played at 1.5 s against the bones solved then
        const g = await new Promise((res, rej) => new THREE.GLTFLoader().parse(L.glb.slice(0), '', res, rej));
        const names = g.animations.map(a => a.name).sort().join(), take = g.animations.find(a => a.name === 'Take 1'), R = E.IK.rigOf(g.scene);
        if (names !== 'Take 1,Walk' || !take || Math.abs(take.duration - 3) > 1e-3 || take.tracks.length !== R.parts.length + 1) o.push('its clips: ' + JSON.stringify([names, take && take.duration, take && take.tracks.length, R.parts && R.parts.length]));
        else {
          const m = new THREE.AnimationMixer(g.scene), a = m.clipAction(take);
          a.play(); m.setTime(1.5); g.scene.updateMatrixWorld(true);
          const want = keep[0], rig = E.pupRig(it);
          let worst = 0, moved = 0;
          R.parts.forEach(p => {
            const k = rig.parts.indexOf(p), q = R.bones[p].quaternion, w = want[k];
            worst = Math.max(worst, 2 * Math.acos(Math.min(1, Math.abs(q.x * w[0] + q.y * w[1] + q.z * w[2] + q.w * w[3]) / (q.length() * Math.hypot(w[0], w[1], w[2], w[3])))) * 180 / Math.PI);
            moved = Math.max(moved, 2 * Math.acos(Math.min(1, Math.abs(q.dot(R.rest[p].q)) / (q.length() * R.rest[p].q.length()))) * 180 / Math.PI);
          });
          (window.__log = window.__log || []).push(`studio puppet: a take of ${n} keys, ${take.duration.toFixed(2)} s: Take 1 at 1.5 s within ${worst.toFixed(4)} degrees of the bones solved then (its bones up to ${moved.toFixed(1)} degrees from rest)`);
          if (worst > 0.1 || moved < 5) o.push('Take 1 played: ' + [worst, moved]);
        }
        return o;
      });
      bad(r); await said(A);
    });
    await step('studio puppet: worn with a tracker on each foot and the PC\'s Index (its headset and controllers), lined up, the feet within 5 mm and the hands within 1 cm over its walk; then the head and hands from a performer\'s own headset (HOST.collab.body)', async () => {
      const r = await A.evaluate(() => {
        const E = window.__E, P = window.__pp, o = [], it = E.STU.items.get('pup001');
        P.names = ['lfoot', 'rfoot', 'hmd', 'lctl', 'rctl']; P.body = false;
        P.frame(0, false);
        E.itemAct('pupby', 'index', 'pup001');
        if (it.rec.puppet.rig !== 'any' || it.rec.puppet.by !== 'index' || it.rec.puppet.on || it.rec.puppet.cal) o.push('the PC\'s Index as the headset: ' + JSON.stringify(it.rec.puppet));
        // (a headset: the character sized by it at once, where it stands, for the performer to step into)
        E.itemAct('pupline', '', 'pup001');
        if (!E.PUP.line || !E.PUP.line.head || Math.abs(E.PUP.line.s - 1) > 2e-3 || !E.paneBlocks('item').some(b => b.p && /^Step into it/.test(b.p))) o.push('stepped into: ' + JSON.stringify(E.STUDIO.puppet('pup001').line));
        E.PUP.line.at = 0; P.frame(0, false); E.itemAct('pupok', '', 'pup001');
        const pr = it.rec.puppet;
        if (!pr.on || pr.map.head !== P.ID.hmd || pr.map.lhand !== P.ID.lctl || pr.map.rhand !== P.ID.rctl || pr.map.lfoot !== P.ID.lfoot || pr.map.rfoot !== P.ID.rfoot || Math.abs(it.rec.s - 1) > 2e-3) o.push('lined up, feet: ' + JSON.stringify([pr, it.rec.s, E.PUP.note]));
        const run = what => {
          let feet = 0, hands = 0;
          for (let k = 0; k <= 60; k++) { P.frame(k / 30, true); feet = Math.max(feet, P.err(['lfoot', 'rfoot'])); hands = Math.max(hands, P.err(['lhand', 'rhand'])); }
          (window.__log = window.__log || []).push(`studio puppet: feet and ${what}: the feet within ${(feet * 1000).toFixed(2)} mm, the hands ${(hands * 1000).toFixed(2)} mm`);
          if (feet > 0.005 || hands > 0.01 || E.STUDIO.puppet('pup001').why) o.push(what + ': ' + JSON.stringify([feet, hands, E.STUDIO.puppet('pup001').why]));
        };
        run('the Index');
        // a performer's own headset: the head and hands from HOST.collab.body (their presence)
        E.itemAct('pupby', 'perf01', 'pup001');
        if (it.rec.puppet.by !== 'perf01' || it.rec.puppet.on || it.rec.puppet.cal) o.push('Head and hands from another headset: ' + JSON.stringify(it.rec.puppet));
        P.body = true; P.frame(0, false);
        E.itemAct('pupline', '', 'pup001'); E.PUP.line.at = 0; P.frame(0, false); E.itemAct('pupok', '', 'pup001');
        const pm = it.rec.puppet;
        if (!pm.on || pm.map.head !== '@head' || pm.map.lhand !== '@l' || pm.map.rhand !== '@r') o.push('lined up from a headset: ' + JSON.stringify([pm, E.PUP.note]));
        run('a performer\'s own headset');
        // a part given another tracker (swapped with the part that had it): not lined up until it is again
        E.itemAct('pupset', 'lfoot:' + P.ID.rfoot, 'pup001');
        const ps = it.rec.puppet;
        if (ps.map.lfoot !== P.ID.rfoot || ps.map.rfoot !== P.ID.lfoot || ps.on || ps.cal) o.push('a part swapped: ' + JSON.stringify(ps));
        P.body = false;
        return o;
      });
      bad(r); await said(A);
    });
  }
  for (const pg of pages) await pg.close().catch(() => {});
});
