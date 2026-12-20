import { base, block, browser, errors, step } from './head.mjs';
import { homeContext } from './02-start-page-and-headset.mjs';
// story fails to start (the second modularity review's row 2, plan row MR2, v396; docs/agents/shell.md, "Starting a story:
// listeners and the renderer"): a story whose factory throws, or makes no story, or that fails while it is built, leaves the
// shell usable. The broken packages exist only here: the page's packages/index.json is answered with hidden entries added
// and their main.js by the test (nothing under packages/, nothing on a Stories screen): zzfails, zznone and zzgo written
// here; zzset, zzstep, zzadopt and zzswap copies of hello's main.js under another key, each with one throw put in (the
// engine puts them together as they open, as for any story).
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
// (d) On a page, stories that fail after their factory returned (the fix round): a set whose build throws (the engine's
// own catch, #nogl: taken down, as WebGL works) and a load step that throws (the window's error event, the load stalled)
// end as a factory that threw does; a swap whose new file throws (HOST.swap, as a live update) leaves no story and a usable
// shell; a story a shared room queued meanwhile (HOST.queued) follows a failure, the failing one queued again does not;
// a factory that asks for another story (HOST.go) and then throws: the shell's timer stays, that story follows; a page
// whose object has no info, no peek and no hooks, once built, says no 'story hook failed' however the shell reads it.
// (e) In a pretend headset: a load step that throws, from the shell's own Stories screen; a factory that throws, picked
// while hello runs in the session; a throw just after the story took the headset (xrAdopt, its frame loop given): each
// leaves the session and the shell's Stories screen with the reason on its cards, and hello takes the session after.
// (f) Opening the airports story, exring, the studio and hello, on a page and in a pretend headset, writes no
// 'story hook failed' line and no such console warning (a hook that throws while its story is built says nothing).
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
  zzgo: `HOST.register('zzgo', function (HOST) { HOST.go('hello'); throw new Error('boom after go'); });\n`,
  // (a page with nothing the shell reads: no info, no peek, no hooks; built once its frame loop is given)
  zzbare: `HOST.register('zzbare', function (HOST) {
  const APP = { mode: 'story', t: 0, playing: false, enterStory(t) { this.mode = 'story'; this.t = t || 0; }, enterExplore() { this.mode = 'explore'; } };
  setTimeout(() => { const r = HOST.makeRenderer({ canvas: document.getElementById('gl') }); r.setAnimationLoop(() => {}); document.getElementById('loading').classList.add('gone'); }, 0);
  return { collab: { APP }, dispose() {} };
});\n`,
};
// hello's main.js under another key, with one throw put in (zzswap: none the first time, its factory's the next). A line
// hello no longer has makes the copy throw a message that names it, so the check fails saying so (not "never ended").
const putIn = (t, at, add) => (t.includes(at) ? t.replace(at, at + add) : `throw new Error(${JSON.stringify('22b: hello\'s main.js has no ' + at.trim())});\n`);
const COPIES = {
  zzset: ['Set throws', t => putIn(t, 'SETS.ring = function (K) {\n', "  throw new Error('boom in the ring set');\n")],
  zzstep: ['Step throws', t => putIn(t, 'function storyHTML() {\n', "  throw new Error('boom in a load step');\n")],   // (in the step "Writing the story")
  zzadopt: ['Takes the headset and throws', t => t.replace('//#use initGo\n', "if (HOST.session) { const a0 = xrAdopt; xrAdopt = function () { a0(); window.__zzAdopt = (window.__zzAdopt || 0) + 1; throw new Error('boom in xrAdopt'); }; }\n//#use initGo\n")],
  zzswap: ['Swap throws', (t, n) => (n > 1 ? putIn(t, "const KEY = 'zzswap';\n", "throw new Error('boom in the swap');\n") : t)],
};
const HEX = { zzfails: 'a1b2c3d4e5f60718', zznone: '0f1e2d3c4b5a6978', zzgo: '1122334455667788', zzbare: '8877665544332211', zzset: 'aa11bb22cc33dd44',
  zzstep: 'bb22cc33dd44ee55', zzadopt: 'cc33dd44ee55ff66', zzswap: 'dd44ee55ff660011' };
const TITLES = { zzfails: 'Fails to start', zznone: 'Makes no story', zzgo: 'Goes and throws', zzbare: 'Bare page' };
// the page's index with the broken packages, hidden; their files answered here (the copies: hello's as the server has it)
async function routeBroken(ctx) {
  const fetched = {};
  await ctx.route('**/packages/index.json*', async r => {
    const res = await r.fetch(), j = await res.json(), h = j.packages.find(p => p.key === 'hello');
    for (const k of Object.keys(BROKEN)) j.packages.push({ key: k, fp: HEX[k], api: 1, title: TITLES[k], list: 'hidden', files: { 'main.js': HEX[k] } });
    for (const [k, [title]] of Object.entries(COPIES)) {
      const e = Object.assign({}, h, { key: k, fp: HEX[k], title, list: 'hidden', files: { 'main.js': HEX[k] } });
      delete e.minis;
      j.packages.push(e);
    }
    await r.fulfill({ response: res, json: j });
  });
  for (const k of Object.keys(BROKEN)) await ctx.route(`**/packages/${k}/main.js*`, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: BROKEN[k] }));
  for (const [k, [, put]] of Object.entries(COPIES)) await ctx.route(`**/packages/${k}/main.js*`, async r => {
    const res = await r.fetch({ url: r.request().url().replace(`/packages/${k}/`, '/packages/hello/').replace(/&fresh=\d+/, '') }), t = await res.text();
    fetched[k] = (fetched[k] || 0) + 1;
    const body = put(t.replace("HOST.register('hello',", `HOST.register('${k}',`).replace("const KEY = 'hello';", `const KEY = '${k}';`), fetched[k]);
    await r.fulfill({ status: 200, contentType: 'application/javascript', body });
  });
}
// the throws these steps put in on purpose (pageerror and console lines that are expected)
const MEANT = /boom in (a load step|the ring set|xrAdopt|the swap|the factory)|boom after go|(zz\w+) story('s factory threw| failed while it was built)/;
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
  await step('story fails to start: on a page, a set or a load step that throws while the story is built, a swap that throws, a queued start, HOST.go in a factory that throws, a page with no hooks', async () => {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage(), out = [], cons = [];
    await routeBroken(ctx);
    lp.on('pageerror', e => { const m = (e.stack || e.message).split('\n').slice(0, 2).join(' | '); if (!MEANT.test(m)) out.push('page error: ' + m); });
    lp.on('console', m => { if (/^(error|warning)$/.test(m.type()) && !/404|Failed to load resource/.test(m.text())) cons.push([m.type(), m.text()]); });
    const built = k => lp.waitForFunction(k => HOST.curKey === k && HOST.cur && !HOST.busy && HOST.cur.peek('LOAD.done'), k, { timeout: 120000 });
    const failed = k => lp.waitForFunction(k => !HOST.curKey && !HOST.cur && !HOST.busy && !!(HOST.meta(k) || {}).failed, k, { timeout: 60000 }).then(() => true, () => false);
    const after = k => lp.evaluate(k => {
      const m = HOST.meta(k), bar = document.getElementById('livebar');
      return { key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy, picking: HOST.picking, gone: document.getElementById('loading').classList.contains('gone'),
        nogl: getComputedStyle(document.getElementById('nogl')).display, bar: bar.hidden ? '' : bar.querySelector('span').textContent, failed: m && m.failed,
        factory: !!HOST.factories[k], late: (window.__collabLog || []).filter(e => e.ev === 'story failed to start' && e.key === k && e.late === 1).length };
    }, k);
    const ok = (a, k, title, why, late) => {
      if (a.key || a.cur || a.busy || !a.picking || !a.gone || a.nogl !== 'none' || a.factory) out.push(`(d) ${k}: a story still on show, or not the start page with its Stories screen: ${JSON.stringify(a)}`);
      if (a.bar !== `The ${title} story could not start: ${why}.` || a.failed !== why) out.push(`(d) ${k}: the bar ${JSON.stringify(a.bar)}, failed ${JSON.stringify(a.failed)}`);
      if (late && a.late !== 1) out.push(`(d) ${k}: ${a.late} 'story failed to start' lines with late: 1 in the room's log, not 1`);
    };
    const plays = async label => {
      await built('hello');
      const t0 = await lp.evaluate(() => HOST.cur.collab.APP.t);
      await lp.waitForTimeout(800);
      const h = await lp.evaluate(() => ({ key: HOST.curKey, busy: HOST.busy, playing: HOST.cur.collab.APP.playing, t: HOST.cur.collab.APP.t }));
      if (h.key !== 'hello' || h.busy || !h.playing || !(h.t > t0)) out.push(`(d) hello after ${label}: ${JSON.stringify(Object.assign({ t0 }, h))}`);
    };
    const said = re => cons.filter(([t, s]) => re.test(s)).length;
    try {
      await lp.goto(base + 'index.html#hello');
      await built('hello');
      // a set whose build throws: the engine's own catch says WebGL is missing; WebGL works here, so the story ends
      await lp.evaluate(() => HOST.start('zzset'));
      if (!await failed('zzset')) out.push('(d) zzset: never ended');
      ok(await after('zzset'), 'zzset', 'Set throws', 'its scene could not be built', true);
      if (said(/boom in the ring set/) < 1) out.push('(d) zzset: the engine\'s console error went');
      // a load step that throws (uncaught, the window's error event), the load stalled
      const t1 = Date.now();
      await lp.evaluate(() => HOST.start('zzstep'));
      if (!await failed('zzstep')) out.push('(d) zzstep: never ended');
      const ms = Date.now() - t1;
      ok(await after('zzstep'), 'zzstep', 'Step throws', 'boom in a load step', true);
      if (said(/zzstep story failed while it was built/) !== 1) out.push(`(d) zzstep: ${said(/zzstep story failed while it was built/)} console errors, not 1`);
      await lp.evaluate(() => HOST.start('hello'));
      await plays('the load failures');
      // a swap (as a live update) whose new file throws: no story, the Stories screen, a usable shell
      await lp.evaluate(() => HOST.start('zzswap'));
      await built('zzswap');
      const sw = await lp.evaluate(() => HOST.swap('zzswap'));
      if (sw !== false) out.push(`(d) the swap that throws resolved ${sw}`);
      ok(await after('zzswap'), 'zzswap', 'Swap throws', 'boom in the swap', false);
      await lp.evaluate(() => HOST.start('hello'));
      await plays('the swap that threw');
      // a start queued meanwhile (as a shared room queues one, HOST.queued) follows the failure; the failing one queued does not
      await lp.evaluate(async () => { const p = HOST.start('zzfails'); HOST.queued = 'zzfails'; await p; });
      const q1 = await lp.evaluate(() => ({ key: HOST.curKey, busy: HOST.busy, queued: HOST.queued }));
      await lp.waitForTimeout(300);
      const q2 = await lp.evaluate(() => ({ key: HOST.curKey, busy: HOST.busy, runs: (window.__zz || {}).runs }));
      if (q1.key || q1.queued || q2.key || q2.busy || q2.runs !== 1) out.push(`(d) the failing story queued again: ${JSON.stringify([q1, q2])}`);
      await lp.evaluate(async () => { const p = HOST.start('zzfails'); HOST.queued = 'hello'; await p; });
      await plays('a failure with hello queued');
      // a factory that asks for another story (HOST.go: the shell's timer, never cleared as the factory's) and then throws
      await lp.evaluate(() => HOST.start('zzgo'));
      const g = await lp.evaluate(() => ({ failed: HOST.meta('zzgo').failed, key: HOST.curKey }));
      if (g.failed !== 'boom after go') out.push(`(d) zzgo: ${JSON.stringify(g)}`);
      await plays('a factory that asked for it and threw');
      // a page with no info, no peek and no hooks, built: the shell's reads say nothing ('story hook failed' only for a hook that exists and threw)
      await lp.evaluate(() => HOST.start('zzbare'));
      await lp.waitForFunction(() => HOST.curKey === 'zzbare' && HOST.cur && !HOST.busy && HOST.loading.built(), null, { timeout: 30000 });   // (built: its frame loop given, its load whole as it reports no steps)
      const nb = await lp.evaluate(async () => {
        for (let i = 0; i < 10; i++) { const P = HOST.place(); HOST.stage(); HOST.putPlace(P); }
        await new Promise(r => setTimeout(r, 600));
        return (window.__collabLog || []).filter(e => e.ev === 'story hook failed' && e.key === 'zzbare').map(e => e.hook + ': ' + e.e);
      });
      if (nb.length || said(/zzbare story's/)) out.push(`(d) the page with no hooks: ${JSON.stringify(nb)}, ${said(/zzbare story's/)} console lines`);
      await lp.evaluate(() => HOST.start('hello'));
      await plays('the page with no hooks');
      console.log(`  story fails to start: a set and a load step that throw end their story (the step's after ${ms} ms); a swap, a queue, HOST.go in a factory, a page with no hooks`);
    } finally { await ctx.close(); }
    const left = cons.filter(([t, s]) => t === 'error' && !MEANT.test(s));
    if (left.length) out.push('console errors: ' + left.map(c => c[1].slice(0, 160)).join(' | '));
    if (out.length) errors.push(...out.map(o => 'story fails to start: ' + o));
  });
  await step('story fails to start: in a headset, a load step that throws, a factory that throws while a story runs, and a throw as a story takes the headset leave the session and the shell\'s Stories screen with the reason; hello takes the session after each', async () => {
    const ctx = await homeContext(), out = [];
    await routeBroken(ctx);
    const sp = await ctx.newPage();
    sp.on('pageerror', e => { const m = (e.stack || e.message).split('\n').slice(0, 2).join(' | '); if (!MEANT.test(m)) out.push('page error: ' + m); });
    const home = async (k, title, why, label) => {
      await sp.waitForFunction(k => HOST.home.mode === 'bare' && !HOST.curKey && !HOST.busy && !!(HOST.meta(k) || {}).failed, k, { timeout: 60000 }).catch(() => {});
      await sp.evaluate(() => window.__fp.runUntil(null, 300));
      const c = await sp.evaluate(k => { const S = HOST.home.state(); return { mode: S.mode, msg: S.msg, shown: S.shown, session: !!HOST.session, ended: !!window.__fp.session.ended, key: HOST.curKey, cur: !!HOST.cur, busy: HOST.busy, failed: HOST.meta(k).failed }; }, k);
      if (c.mode !== 'bare' || c.msg !== `The ${title} story could not start: ${why}.` || !c.shown || !c.session || c.ended || c.key || c.cur || c.busy || c.failed !== why) out.push(`(e) ${label}: ${JSON.stringify(c)}`);
      return c;
    };
    const takes = async label => {
      await sp.evaluate(() => HOST.start('hello'));
      await sp.waitForFunction(() => HOST.curKey === 'hello' && HOST.cur && HOST.loading.built() && HOST.cur.peek('XR.on'), null, { timeout: 120000 }).catch(() => {});
      const h = await sp.evaluate(() => ({ key: HOST.curKey, built: HOST.loading.built(), xr: !!(HOST.cur && HOST.cur.peek('XR.on')), session: !!HOST.session, ended: !!window.__fp.session.ended, home: HOST.home.mode, busy: HOST.busy }));
      if (h.key !== 'hello' || !h.built || !h.xr || !h.session || h.ended || h.home === 'bare' || h.busy) out.push(`(e) hello after ${label}: ${JSON.stringify(h)}`);
    };
    try {
      await sp.goto(base + 'index.html');
      await sp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey && HOST.packages.get('zzstep'), null, { timeout: 30000 });
      await sp.click('#btnVR');
      await sp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed && HOST.home.state().drawn === HOST.home.state().cards, null, { timeout: 90000 });
      // a load step that throws, picked on the shell's own Stories screen
      await sp.evaluate(() => HOST.start('zzstep'));
      await home('zzstep', 'Step throws', 'boom in a load step', 'a load step that throws, from the home');
      await takes('the load step that threw');
      // a factory that throws, picked while hello runs in the session
      await sp.evaluate(() => HOST.start('zzfails'));
      await home('zzfails', 'Fails to start', 'boom in the factory', 'a factory that throws, picked in hello');
      await takes('the factory that threw');
      // a throw as the story takes the headset over (xrAdopt, its frame loop given), picked while hello runs
      await sp.evaluate(() => HOST.start('zzadopt'));
      const c = await home('zzadopt', 'Takes the headset and throws', 'boom in xrAdopt', 'a throw in xrAdopt');
      const ad = await sp.evaluate(() => window.__zzAdopt || 0);
      if (ad !== 1) out.push(`(e) zzadopt's xrAdopt ran ${ad} times, not 1`);
      await takes('the throw in xrAdopt');
      console.log(`  story fails to start: in a headset the cards say "${c.msg}" after a throw as the story took the headset; hello took the session after each`);
      await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
    } finally { await ctx.close(); }
    if (out.length) errors.push(...out.map(o => 'story fails to start: ' + o));
  });
  await step('story fails to start: opening the airports story, exring, the studio and hello on a page and in a pretend headset writes no \'story hook failed\' line', async () => {
    const KEYS = ['airports', 'exring', 'studio', 'hello'], out = [], seen = [];
    const hooked = p => p.evaluate(() => (window.__collabLog || []).filter(e => e.ev === 'story hook failed').map(e => `${e.key} ${e.hook}: ${e.e}`));
    const open = async (p, k, xr) => {
      await p.evaluate(k => HOST.start(k), k);
      const ok = await p.waitForFunction(([k, xr]) => HOST.curKey === k && HOST.cur && !HOST.busy && HOST.cur.peek('LOAD.done') && HOST.loading.built() && (!xr || HOST.cur.peek('XR.on')), [k, xr], { timeout: 180000 }).then(() => true, () => false);
      if (!ok) out.push(`${xr ? 'in a headset' : 'on a page'}: ${k} was not built`);
      if (xr) await p.evaluate(() => window.__fp.runUntil(null, 1500)); else await p.waitForTimeout(1500);
    };
    // on a page
    {
      const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' }), lp = await ctx.newPage();
      lp.on('console', m => { if (m.type() === 'warning' && /threw \(said once while it runs\)/.test(m.text())) seen.push('on a page: ' + m.text().slice(0, 160)); });
      try {
        await lp.goto(base + 'index.html');
        await lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.picking && HOST.packages.get('hello'), null, { timeout: 30000 });
        for (const k of KEYS) await open(lp, k, false);
        for (const l of await hooked(lp)) out.push('on a page: ' + l);
      } finally { await ctx.close(); }
    }
    // in a pretend headset, from the shell's own Stories screen
    {
      const ctx = await homeContext(), sp = await ctx.newPage();
      sp.on('console', m => { if (m.type() === 'warning' && /threw \(said once while it runs\)/.test(m.text())) seen.push('in a headset: ' + m.text().slice(0, 160)); });
      try {
        await sp.goto(base + 'index.html');
        await sp.waitForFunction(() => typeof HOST !== 'undefined' && !document.getElementById('btnVR').hidden && HOST.picking && !HOST.curKey, null, { timeout: 30000 });
        await sp.click('#btnVR');
        await sp.waitForFunction(() => HOST.home && HOST.home.mode === 'bare' && HOST.home.state().placed, null, { timeout: 90000 });
        for (const k of KEYS) await open(sp, k, true);
        for (const l of await hooked(sp)) out.push('in a headset: ' + l);
        await sp.evaluate(async () => { if (HOST.session) await HOST.session.end(); });
      } finally { await ctx.close(); }
    }
    out.push(...seen);
    console.log(`  story fails to start: ${KEYS.join(', ')} opened on a page and in a pretend headset, ${out.length} story hook faults said`);
    if (out.length) errors.push(...out.map(o => 'story fails to start (f): ' + o));
  });
});
