import { base, block, browser, errors, step } from './head.mjs';
import { homeContext } from './02-start-page-and-headset.mjs';
// story fails to start (the second modularity review's row 2, plan row MR2, v396; docs/agents/shell.md, "Starting a story:
// listeners and the renderer"): a story whose factory throws, or makes no story, leaves the shell usable. The broken
// packages exist only here: the page's packages/index.json is answered with two hidden entries added (zzfails, zznone),
// and their main.js by the test (nothing under packages/, nothing on a Stories screen).
// (a) On a page, from hello: the story fails, no story is on show (HOST.cur null, curKey '', busy false), the Stories
// screen is open, the loading card gone, the bar says why (the first line of the error only), the package's entry keeps
// the reason (failed), the room's log has 'story failed to start', the console one error; the timers the factory set never
// fire, the listener it added is gone, its page parts too. A factory that returns nothing fails the same way; the broken
// one asked for again is fetched and run again and fails again; then hello starts and plays.
// (b) A story's hook that throws on every call (collab.state through HOST.place, collab.scene through HOST.stage, 40 calls
// each) says it once on the console and once in the room's log ('story hook failed'); another story (exring) says its own
// once, and hello started again says it once more.
// (c) In a pretend headset on the shell's own Stories screen (HOST.home, bare): the story fails, the session and the cards
// stay, the reason on their header; then hello starts in the same session.
const BROKEN = {
  zzfails: `HOST.register('zzfails', function (HOST) {
  const Z = window.__zz = window.__zz || { t: 0, i: 0, l: 0, runs: 0 };
  Z.runs++;
  setTimeout(() => { Z.t++; }, 40);
  setInterval(() => { Z.i++; }, 30);
  window.addEventListener('resize', () => { Z.l++; });
  document.getElementById('story').innerHTML = '<p id="zzpart">partly built</p>';
  throw new Error('boom in the factory\\nat a second line');
});\n`,
  zznone: `HOST.register('zznone', function (HOST) { window.__zzNone = (window.__zzNone || 0) + 1; });\n`,
};
const HEX = { zzfails: 'a1b2c3d4e5f60718', zznone: '0f1e2d3c4b5a6978' };
// the page's index with the two broken packages, hidden; their files answered here
async function routeBroken(ctx) {
  await ctx.route('**/packages/index.json*', async r => {
    const res = await r.fetch(), j = await res.json();
    for (const k of Object.keys(BROKEN)) j.packages.push({ key: k, fp: HEX[k], api: 1, title: k === 'zzfails' ? 'Fails to start' : 'Makes no story', list: 'hidden', files: { 'main.js': HEX[k] } });
    await r.fulfill({ response: res, json: j });
  });
  for (const k of Object.keys(BROKEN)) await ctx.route(`**/packages/${k}/main.js*`, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: BROKEN[k] }));
}
block('story fails to start', async () => {
  await step('story fails to start: a factory that throws or makes no story leaves no story on show, the Stories screen open with the reason, nothing of it running; hello starts after it', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage(), out = [], cons = [];
    await routeBroken(ctx);
    lp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    lp.on('console', m => { if (/^(error|warning)$/.test(m.type()) && !/404|Failed to load resource/.test(m.text())) cons.push([m.type(), m.text()]); });
    const built = k => lp.waitForFunction(k => HOST.curKey === k && HOST.cur && !HOST.busy && HOST.cur.peek('LOAD.done'), k, { timeout: 120000 });
    // where the page is after a start that failed
    const after = () => lp.evaluate(k => {
      const m = HOST.meta(k), bar = document.getElementById('livebar'), Z = window.__zz || {};
      return { key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy, picking: HOST.picking, gone: document.getElementById('loading').classList.contains('gone'),
        hash: location.hash, bar: bar.hidden ? '' : bar.querySelector('span').textContent, failed: m && m.failed, pkg: (HOST.packages.get(k) || {}).failed,
        part: !!document.getElementById('zzpart'), log: (window.__collabLog || []).filter(e => e.ev === 'story failed to start' && e.key === k).length,
        zz: { t: Z.t, i: Z.i, runs: Z.runs }, none: window.__zzNone || 0, factory: !!HOST.factories[k] };
    }, lp.__k);
    try {
      await lp.goto(base + 'index.html#hello');
      await built('hello');
      // (a) the factory that throws, from hello
      lp.__k = 'zzfails';
      const ret = await lp.evaluate(() => HOST.start('zzfails').then(v => String(v)));
      await lp.waitForTimeout(400);   // (the factory's 40 ms timer and 30 ms interval would have fired by now)
      await lp.evaluate(() => window.dispatchEvent(new Event('resize')));
      const a = await after(), aL = await lp.evaluate(() => (window.__zz || {}).l || 0);
      const said = cons.filter(([t, s]) => t === 'error' && /zzfails story's factory threw/.test(s)).length;
      if (a.key || a.cur || a.busy) out.push(`(a) a story is still on show or the shell busy: ${JSON.stringify(a)}`);
      if (!a.picking || !a.gone || !(a.hash === '#stories' || a.hash === '')) out.push(`(a) not the start page with its Stories screen open: ${JSON.stringify(a)}`);
      if (a.bar !== 'The Fails to start story could not start: boom in the factory.') out.push(`(a) the bar says ${JSON.stringify(a.bar)}`);
      if (a.failed !== 'boom in the factory' || a.pkg !== 'boom in the factory') out.push(`(a) the package's entry: failed ${JSON.stringify(a.failed)}, HOST.packages' ${JSON.stringify(a.pkg)}`);
      if (a.log !== 1) out.push(`(a) ${a.log} 'story failed to start' lines in the room's log, not 1`);
      if (said !== 1) out.push(`(a) ${said} console errors for the factory, not 1`);
      if (a.zz.runs !== 1 || a.zz.t || a.zz.i || aL) out.push(`(a) what the factory set going ran on: ${JSON.stringify(Object.assign({ listener: aL }, a.zz))}`);
      if (a.part) out.push('(a) the page part the factory wrote is still there');
      if (ret !== 'undefined') out.push(`(a) HOST.start resolved ${ret}`);
      // a factory that makes no story
      lp.__k = 'zznone';
      await lp.evaluate(() => HOST.start('zznone'));
      const n = await after();
      if (n.key || n.cur || n.busy || !n.picking || n.none !== 1 || n.failed !== 'its factory made no story (it returned undefined)') out.push(`(a) a factory that returns nothing: ${JSON.stringify(n)}`);
      // the broken one again: fetched and run again (its factory let go), failing the same way
      lp.__k = 'zzfails';
      await lp.evaluate(() => HOST.start('zzfails'));
      const a2 = await after();
      if (a2.zz.runs !== 2 || a2.key || a2.busy || a2.factory) out.push(`(a) the broken story asked for again: ${JSON.stringify(a2)}`);
      // then hello starts and plays
      await lp.evaluate(() => HOST.start('hello'));
      await built('hello');
      const t0 = await lp.evaluate(() => HOST.cur.collab.APP.t);
      await lp.waitForTimeout(1500);
      const h = await lp.evaluate(() => ({ key: HOST.curKey, picking: HOST.picking, busy: HOST.busy, playing: HOST.cur.collab.APP.playing, mode: HOST.cur.collab.APP.mode, t: HOST.cur.collab.APP.t,
        gone: document.getElementById('loading').classList.contains('gone'), failed: HOST.meta('hello').failed, zzfails: HOST.meta('zzfails').failed }));
      if (h.key !== 'hello' || h.picking || h.busy || !h.playing || h.mode !== 'story' || !(h.t > t0) || !h.gone || h.failed !== undefined || h.zzfails !== 'boom in the factory') out.push(`(a) hello after the failures: ${JSON.stringify(Object.assign({ t0 }, h))}`);
      console.log(`  story fails to start: the bar "${a.bar}"; zznone "${n.failed}"; hello plays from ${t0.toFixed(2)} to ${h.t.toFixed(2)}`);
    } finally { await ctx.close(); }
    const left = cons.filter(([t, s]) => t === 'error' && !/(zzfails|zznone) story's factory threw/.test(s));
    if (left.length) out.push('console errors: ' + left.map(c => c[1].slice(0, 160)).join(' | '));
    if (out.length) errors.push(...out.map(o => 'story fails to start: ' + o));
  });
  await step('story fails to start: a story hook that throws on every call is said once on the console and once in the room\'s log, again once the story runs again', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage(), out = [], warns = [];
    lp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    lp.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
    const built = k => lp.waitForFunction(k => HOST.curKey === k && HOST.cur && !HOST.busy && HOST.cur.peek('LOAD.done'), k, { timeout: 120000 });
    const count = re => warns.filter(s => re.test(s)).length;
    // 40 calls through the shell's own readers, each hook made to throw
    const hammer = k => lp.evaluate(k => {
      const C = HOST.cur.collab;
      C.state = () => { throw new Error('boom in state'); };
      C.scene = () => { throw new Error('boom in scene'); };
      for (let i = 0; i < 40; i++) { HOST.place(); HOST.stage(); }
      return (window.__collabLog || []).filter(e => e.ev === 'story hook failed' && e.key === k).map(e => e.hook + ': ' + e.e);
    }, k || 'hello');
    try {
      await lp.goto(base + 'index.html#hello');
      await built('hello');
      const log1 = await hammer();
      const s1 = count(/The hello story's collab\.state threw/), c1 = count(/The hello story's collab\.scene threw/);
      if (s1 !== 1 || c1 !== 1) out.push(`(b) console lines for 40 throws each: collab.state ${s1}, collab.scene ${c1}, not 1 and 1`);
      if (log1.join() !== 'collab.state: boom in state,collab.scene: boom in scene') out.push(`(b) the room's log: ${JSON.stringify(log1)}`);
      // another story, then hello again: each said once (the record starts again as a story runs)
      await lp.evaluate(() => HOST.start('exring'));
      await built('exring');
      const logX = await hammer('exring');
      await lp.evaluate(() => HOST.start('hello'));
      await built('hello');
      const log2 = await hammer();
      const s2 = count(/The hello story's collab\.state threw/), sX = count(/The exring story's collab\.state threw/);
      if (s2 !== 2 || log2.length !== 4 || sX !== 1 || logX.length !== 2) out.push(`(b) after exring and hello again: ${s2} console lines for hello's collab.state, ${log2.length} of its log lines, ${sX} and ${logX.length} for exring, not 2, 4, 1 and 2`);
      console.log(`  story fails to start: hook faults said ${s1} + ${c1}, exring's ${sX}, then hello's ${s2 - s1} more once it ran again; the log: ${log1.join('; ')}`);
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'story fails to start: ' + o));
  });
  await step('story fails to start: in a headset on the shell\'s own Stories screen the cards and the session stay with the reason on their header; hello starts after it', async () => {
    const ctx = await homeContext(), out = [];
    await routeBroken(ctx);
    const sp = await ctx.newPage();
    sp.on('pageerror', e => out.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | ')));
    try {
      await sp.goto(base + 'index.html');
      await sp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey && HOST.packages.get('zzfails'), null, { timeout: 30000 });
      await sp.click('#btnVR');
      await sp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed && HOST.home.state().drawn === HOST.home.state().cards, null, { timeout: 90000 });
      await sp.evaluate(() => HOST.start('zzfails'));
      await sp.evaluate(() => window.__fp.runUntil(null, 300));
      const c = await sp.evaluate(() => { const S = HOST.home.state(); return { mode: S.mode, msg: S.msg, shown: S.shown, drawn: S.drawn, cards: S.cards, session: !!HOST.session, ended: !!window.__fp.session.ended,
        key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy, picking: HOST.picking, failed: HOST.meta('zzfails').failed, runs: (window.__zz || {}).runs }; });
      if (c.mode !== 'bare' || c.msg !== 'The Fails to start story could not start: boom in the factory.' || !c.shown || c.drawn !== c.cards || !c.session || c.ended || c.key || c.cur || c.busy || !c.picking || c.runs !== 1) out.push(`(c) after the failed start: ${JSON.stringify(c)}`);
      await sp.evaluate(() => HOST.start('hello'));
      await sp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 }).catch(() => {});
      const h = await sp.evaluate(() => ({ key: HOST.curKey, built: HOST.loading.built(), xr: !!(HOST.cur && HOST.cur.peek('XR.on')), session: !!HOST.session, ended: !!window.__fp.session.ended, home: HOST.home.mode, busy: HOST.busy }));
      if (h.key !== 'hello' || !h.built || !h.xr || !h.session || h.ended || h.home === 'bare' || h.busy) out.push(`(c) hello after it in the same session: ${JSON.stringify(h)}`);
      console.log(`  story fails to start: in a headset the cards say "${c.msg}"; hello then ${h.xr ? 'took the session' : 'did not take the session'}`);
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'story fails to start: ' + o));
  });
});
