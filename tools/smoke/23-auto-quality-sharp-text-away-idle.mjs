import { EXTRA, STORY_KEYS, base, block, browser, errors, page, progIn, smokeStep, step } from './head.mjs';
import { FPS_FAKE } from '../lib/fakexr.mjs';
// Automatic quality (v145, --only 'auto quality'; the owner, 14 November 2026: "auto quality by default", and 72 Hz is
// acceptable on a Quest 3S): a pretend Quest (FPS_FAKE, whose frame times the test sets) in a page of its own. Frames 22 ms
// apart at 90 Hz are late: the picture steps down (fixed foveation 0.75, 1; the view's scale 0.9, 0.8, 0.7 where the views
// have requestViewportScale, which a stub gives; else it stops at L2), the refresh rate a step of its own (last on this
// browser when set so, first by default since v151 and in its own step), a CPU-bound window logs 'cpu' and does not step,
// frames on time step it back up, auto off leaves foveation the story's and the view whole, the step is kept per scene.
// Plan row AQ (8 December 2026): a hitch (one or two late frames in one run, the rest on time) is let pass as a clean
// window unless hitches fill 6 of the last 10, a scene slow all through still steps, a stall after a seek or while a story
// opens is not judged, nor after a chapter or a mode change, longer while sets build, a step down soon after such a moment
// comes back after fewer clean windows, and the hold after a failed step up is a scene's own (one step with the shipped
// counts and the shipped times scaled)
block('auto quality', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 200 } });
  const fp = await ctx.newPage();
  fp.on('pageerror', e => errors.push('auto quality: ' + (e.stack || e.message)));
  fp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('auto quality: ' + m.text()); });
  await fp.addInitScript(FPS_FAKE);
  const open = async hash => {
    await fp.goto('about:blank', { timeout: 90000 });
    await fp.goto(base + 'index.html#' + hash, { timeout: 90000 });
    await fp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene() && HOST.loading.ran, null, { timeout: 60000 });
  };
  // (windows of 0.4 s, 3 clean ones to step up, short holds: the test's clock is the frames' own times; plan row AQ: the
  // quiet after an open or a moment short, and no step soft (soon 1 ms), so the story playing into a chapter changes
  // nothing here)
  const TIMES = { win: 400, up: 3, hold: 3000, warm: 100, settle: 100, upFail: 1500, rate: 100, minN: 6, deep: 3000, light: 6000, cpu: 1000,   // (cpu: never CPU-bound here, a loaded machine's script is slow; its own step sets 0.6)
    open: 100, moment: 100, build: 100, soon: 1, upSoft: 3 };
  const start = async (o = {}, rateStep, stub) => {
    await fp.evaluate(([o, rs, T]) => { Object.assign(window.__fp.o, o); window.__fp.asks = []; window.__fp.fov = []; window.__collabLog.length = 0; HOST.cur.peek('xrStart("immersive-vr")'); HOST.xr.setRateStep(rs); HOST.xr.aqTest(Object.assign({ reset: true }, T)); }, [o, rateStep || 'last', TIMES]);   // (the picture's ladder steps with the rate last unless a step asks otherwise; the default, first, has its own step)
    await fp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    await fp.evaluate(stub => { const F = window.__fp; F.vsAsks = []; F.views = F.frame().getViewerPose().views; if (stub) for (const v of F.views) v.requestViewportScale = x => F.vsAsks.push(x); }, !!stub);   // (the views' API is learnt at the first frame, so a stub comes before it)
    await frames(6, 11.1);
    await fp.evaluate(() => { window.__fp.asks = []; HOST.xr.aqTest({ reset: true }); });
  };
  const end = () => fp.evaluate(async () => { const s = HOST.session; if (s) { await s.end(); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); } });
  // n frames dt ms apart (the session's callbacks, as a headset's frames), the story's frame costing busy ms of script
  const frames = (n, dt, busy = 0) => fp.evaluate(([n, dt, busy]) => {
    const F = window.__fp, r = HOST.renderer;
    if (!r.__rend) { r.__rend = r.render; r.render = function (...a) { const b = window.__aqBusy || 0; if (b) { const t = performance.now(); while (performance.now() - t < b); } return r.__rend.apply(this, a); }; }
    window.__aqBusy = busy;
    for (let i = 0; i < n; i++) {
      F.time += dt;
      const cbs = [...F.session.cbs.values()]; F.session.cbs.clear();
      const fr = F.frame();
      for (const cb of cbs) cb(F.time, fr);
    }
    window.__aqBusy = 0;
  }, [n, dt, busy]);
  const aq = () => fp.evaluate(() => Object.assign(HOST.xr.aq(), { fovNow: HOST.xr.fovNow() }));
  const aql = () => fp.evaluate(() => window.__collabLog.filter(e => e.ev === 'auto quality').map(e => ({ act: e.act, level: e.level, low: e.low, vs: e.vs, why: e.why, from: e.from })));
  // frames in batches until fn holds on aq() (or the batches run out)
  const until = async (fn, dt, busy = 0, max = 40) => { let a = await aq(); for (let i = 0; i < max && !fn(a); i++) { await frames(10, dt, busy); a = await aq(); } return a; };
  await step('auto quality: on by default, the rate step first on every headset (v151); a Quest 3S is still told from a Quest 3; #aq=off turns it off, kept', async () => {
    const bad = [];
    await open('airports');
    const d = await fp.evaluate(() => ({ auto: HOST.xr.auto(), fov: HOST.xr.fov(), sc: HOST.xr.scale(), rs: HOST.xr.rateStep(), a3s: HOST.xr.rate3S('Mozilla/5.0 (Linux; Android 12; Quest 3S) AppleWebKit/537.36 OculusBrowser/35.0 VR Safari/537.36'),
      a3: HOST.xr.rate3S('Mozilla/5.0 (Linux; Android 12; Quest 3) AppleWebKit/537.36 OculusBrowser/35.0 VR Safari/537.36'), a2: HOST.xr.rate3S('Quest 2'), fovs: HOST.xr.fovs().join(), scales: HOST.xr.scales().join() }));
    if (!d.auto || d.fov !== 'auto' || d.sc !== 'auto' || d.rs !== 'first') bad.push('the defaults: ' + JSON.stringify(d));   // (72 Hz first on every headset: v151)
    if (!d.a3s || d.a3 || d.a2) bad.push('3S told wrongly: ' + JSON.stringify(d));
    if (d.fovs !== 'auto,story,0,0.5,1' || d.scales !== 'auto,1,0.9,0.8') bad.push('the lists: ' + d.fovs + ' / ' + d.scales);
    await fp.evaluate(() => { HOST.xr.setRateStep('last'); });
    if (await fp.evaluate(() => localStorage.getItem('xrRateStep')) !== 'last') bad.push('rateStep not kept');
    await fp.evaluate(() => { HOST.xr.setRateStep('last'); localStorage.removeItem('xrRateStep'); });
    await open('airports&aq=off');
    if (await fp.evaluate(() => [HOST.xr.auto(), localStorage.getItem('xrAuto')].join()) !== 'false,off') bad.push('#aq=off: ' + await fp.evaluate(() => [HOST.xr.auto(), localStorage.getItem('xrAuto')].join()));
    await open('airports&aq=on');
    if (await fp.evaluate(() => [HOST.xr.auto(), localStorage.getItem('xrAuto')].join()) !== 'true,on') bad.push('#aq=on failed');
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality: late frames step the picture down (foveation 0.75, 1) and, without requestViewportScale, stop at L2; then the refresh rate, 72 Hz, as the last step; nothing at 90 Hz on time', async () => {
    const bad = [];
    await open('airports');
    await start();
    await frames(60, 11.1);   // (on time: nothing)
    let a = await aq();
    if (a.level !== 0 || a.low || a.fov !== 0.5 || a.rate !== 90) bad.push('on time it moved: ' + JSON.stringify(a));
    a = await until(x => x.level >= 2, 22);
    if (a.level !== 2 || a.fov !== 1 || a.vs !== 1 || a.vsApi !== false) bad.push('not at L2 without the view API: ' + JSON.stringify(a));
    const f1 = (await fp.evaluate(() => window.__fp.fov.slice())).filter((v, i, x) => i === 0 || v !== x[i - 1]);   // (the story's own 0.5 and ours alike)
    if (f1.join() !== '0.5,0.75,1') bad.push('the layer\'s foveation went ' + f1);
    a = await until(x => x.low, 22);
    const asks = await fp.evaluate(() => window.__fp.asks.slice());
    if (!a.low || a.rate !== 72 || asks.join() !== '72' || a.level !== 2) bad.push('the rate step: ' + JSON.stringify(a) + ' asked ' + asks);
    const l = await aql();
    if (l.filter(e => e.act === 'down').length !== 3 || !l.some(e => e.act === 'down' && e.low === true)) bad.push('the log: ' + JSON.stringify(l));
    await frames(60, 22);
    a = await aq();
    if (a.level !== 2 || !a.low) bad.push('it went on past the bottom: ' + JSON.stringify(a));
    const ft = await fp.evaluate(() => HOST.xr.frameTimes());
    if (!ft || !(ft.p95 >= 21 && ft.late > 0 && ft.n > 20 && ft.hz === 72 && ft.level === 2)) bad.push('frame times: ' + JSON.stringify(ft));
    // the step is kept for the scene: sessionStorage
    if (!/airports/.test(await fp.evaluate(() => sessionStorage.getItem('aqLevels') || ''))) bad.push('the step is not kept per scene');
    await end();
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality: with requestViewportScale (stubbed: it records 0.9, 0.8, 0.7) the view shrinks past L2, the viewport is logged once, and frames on time bring it all back up in order', async () => {
    const bad = [];
    await open('airports');
    await start({}, 'never', true);
    let a = await until(x => x.level >= 5, 22);
    const vs = await fp.evaluate(() => window.__fp.vsAsks.slice());
    if (a.level !== 5 || a.vs !== 0.7 || a.low || a.vsApi !== true) bad.push('not at L5: ' + JSON.stringify(a));
    const u = [...new Set(vs)];
    if (u.join() !== '1,0.9,0.8,0.7' && u.join() !== '0.9,0.8,0.7') bad.push('the scales asked: ' + u);
    if ((await fp.evaluate(() => window.__fp.asks.slice())).length) bad.push('rateStep never asked for a rate: ' + await fp.evaluate(() => window.__fp.asks));
    if ((await aql()).filter(e => e.act === 'viewport').length !== 1) bad.push('the viewport was not logged once: ' + JSON.stringify(await aql()));
    // light again: 3 clean windows a step, back to L0 in order
    a = await until(x => x.level === 0, 11.1, 0, 80);
    const ups = (await aql()).filter(e => e.act === 'up');
    if (a.level !== 0 || a.vs !== 1 || a.fov !== 0.5 || ups.length !== 5) bad.push('not back at L0 in five steps: ' + JSON.stringify(a) + ' ' + ups.length + ' ups');
    await frames(3, 11.1);
    if ((await fp.evaluate(() => window.__fp.vsAsks.slice(-1)[0])) !== 1) bad.push('the view was not asked back to 1');
    await end();
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality: a CPU-bound window (the story\'s script over 0.6 of the period) logs "cpu" and does not step; once the script is light the late frames do', async () => {
    const bad = [];
    await open('airports');
    await start({}, 'never');
    await fp.evaluate(() => HOST.xr.aqTest({ cpu: 0.6 }));
    await frames(40, 22, 9);   // (9 ms of script in a frame 11.1 ms long)
    let a = await aq();
    const l = await aql();
    if (a.level !== 0 || !l.some(e => e.act === 'cpu') || l.some(e => e.act === 'down')) bad.push('CPU-bound: ' + JSON.stringify(a) + ' ' + JSON.stringify(l));
    a = await until(x => x.level >= 1, 22, 0);
    if (a.level < 1) bad.push('light script and late frames did not step: ' + JSON.stringify(a));
    await end();
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality: a step up that fails again holds the next one (60 s, here 3 s); at L4 or deeper for a while the next session is drawn at 0.9', async () => {
    const bad = [];
    await open('airports');
    await start({}, 'never', true);
    let a = await until(x => x.level >= 2, 22);
    await until(x => x.level === 1, 11.1, 0, 30);   // (up one: three clean windows)
    a = await until(x => x.level === 2, 22);          // (late again at once: down again, and a hold)
    const h = await aq();
    if (h.level !== 2 || !(h.noUp > 0)) bad.push('no hold after a failed step up: ' + JSON.stringify(h));
    a = await until(x => x.level >= 4, 22, 0, 60);
    await frames(200, 22);
    const nx = await fp.evaluate(() => [HOST.xr.aq().next, localStorage.getItem('xrAqScale')].join());
    if (a.level < 4 || nx !== '0.9,0.9') bad.push('L4 held: next session ' + nx + ' at ' + JSON.stringify(a));
    await end();
    await start({}, 'never', true);
    if (await fp.evaluate(() => HOST.xr.scaleNow()) !== 0.9) bad.push('the next session is not drawn at 0.9: ' + await fp.evaluate(() => HOST.xr.scaleNow()));
    await end();
    await fp.evaluate(() => { localStorage.removeItem('xrAqScale'); });
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality: rateStep first (a Quest 3S): the first step down is 90 to 72 Hz with the picture kept, then L1 and L2; stepping up goes back through them and returns to 90 Hz last', async () => {
    const bad = [];
    await open('airports');
    await start({}, 'first');
    let a = await until(x => x.low, 22);
    if (!a.low || a.level !== 0 || a.fov !== 0.5 || a.rate !== 72) bad.push('the first step: ' + JSON.stringify(a));
    if ((await fp.evaluate(() => window.__fp.asks.slice())).join() !== '72') bad.push('not asked 72: ' + await fp.evaluate(() => window.__fp.asks));
    a = await until(x => x.level >= 2, 22);
    if (a.level !== 2 || !a.low) bad.push('L1 and L2 at 72 Hz: ' + JSON.stringify(a));
    // at 72 Hz a frame is late beyond 20.8 ms: 18 ms frames are on time (they would be late at 90), here one in four among
    // frames of 13.9 ms (plan row AQ: a stream all over the period, 17 ms, is a scene slow all through, which steps)
    for (let k = 0; k < 10; k++) { await frames(3, 13.9); await frames(1, 18); }
    a = await aq();
    if (a.level !== 2 || !a.low) bad.push('18 ms frames at 72 Hz stepped: ' + JSON.stringify(a));
    a = await until(x => !x.low, 13.9, 0, 80);
    const asks = await fp.evaluate(() => window.__fp.asks.slice());
    if (a.level !== 0 || a.low || a.rate !== 90 || asks.slice(-1)[0] !== 90) bad.push('back up: ' + JSON.stringify(a) + ' asked ' + asks);
    const ups = (await aql()).filter(e => e.act === 'up');
    if (ups.length !== 3 || ups[ups.length - 1].low !== false || ups[ups.length - 1].level !== 0) bad.push('the order of the ups: ' + JSON.stringify(ups));
    await end();
    await fp.evaluate(() => { HOST.xr.setRateStep('last'); localStorage.removeItem('xrRateStep'); });
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality (plan row AQ): a hitch is not judged (one 40 ms frame, or two in a row, every 2 s); a stream mostly at 14 ms still steps to 72 Hz; a stall after a seek or while a story opens is not judged; a step down soon after comes back after fewer clean windows; the hold is a scene\'s own', async () => {
    const bad = [];
    await open('airports');
    await start({}, 'first');
    // (rate 0.3 s: a batch's frames after a rate step, still at the old pace, fall in it)
    const T2 = { open: 1500, moment: 1500, build: 1500, soon: 4000, upSoft: 1, rate: 300 };
    await fp.evaluate(T => { HOST.xr.aqTest(T); HOST.cur.collab.APP.playing = false; }, T2);   // (paused: no chapter begins on its own here)
    await frames(40, 11.1);
    const log = () => fp.evaluate(() => window.__collabLog.filter(e => e.ev === 'auto quality').map(e => ({ act: e.act, low: e.low, lateN: e.lateN, hitch: e.hitch, soft: e.soft, after: e.after, clean: e.clean, rest: e.rest })));
    // a hitch: one late frame, then two in a row, every 2 s at 90 Hz (two of a 0.4 s window's 36 frames stepped at once
    // before)
    for (const k of [1, 2]) for (let c = 0; c < 5; c++) { await frames(k, 40); await frames(180 - k, 11.1); }
    let a = await aq(), l = await log();
    if (a.steps !== 0 || a.low || a.level !== 0) bad.push('a hitch stepped: ' + JSON.stringify(a) + ' ' + JSON.stringify(l));
    if (!(a.hitches >= 5) || !l.some(e => e.act === 'hitch' && e.hitch === true && e.lateN >= 1)) bad.push('the hitches not counted or logged: ' + a.hitches + ' ' + JSON.stringify(l));
    // a scene slow all through: frames of 14 ms at 90 Hz with one late a second (1.4 % of a 1 s window, under the 1.5 %
    // that counted before) step to 72 Hz, where 14 ms is on time
    await fp.evaluate(() => HOST.xr.aqTest({ win: 1000 }));
    for (let c = 0; c < 12 && !(await aq()).low; c++) { await frames(1, 25); await frames(70, 14); }
    await fp.evaluate(() => HOST.xr.aqTest({ win: 400 }));
    a = await aq();
    l = await log();
    const d1 = l.filter(e => e.act === 'down');
    if (!a.low || a.rate !== 72 || a.level !== 0 || d1.length !== 1 || !(d1[0].lateN >= 1 && d1[0].lateN <= 2) || d1[0].hitch !== false || !(d1[0].rest >= 13.5)) bad.push('14 ms frames: ' + JSON.stringify(a) + ' ' + JSON.stringify(d1));
    await frames(60, 14);
    a = await aq();
    if (!a.low || a.level !== 0) bad.push('14 ms frames at 72 Hz stepped on: ' + JSON.stringify(a));
    // (a steady 14 ms with none late is the display's own pace, not a slow scene: 13.9 ms frames reported at 90 Hz after a
    // rate change, or the pretend headset's 72 Hz steps in the other blocks)
    // a stall right after a seek: not judged (the moment's 1.5 s here); late frames after it, still soon (4 s): a soft step
    // down, back after one clean window (three otherwise)
    await fp.evaluate(T => { HOST.xr.aqTest(Object.assign({ reset: true }, T)); window.__collabLog.length = 0; }, T2);
    await frames(40, 11.1);
    await fp.evaluate(() => { const A = HOST.cur.collab.APP; A.seek(A.t > 60 ? 20 : A.t + 40); });
    await frames(10, 40);
    await frames(60, 11.1);
    a = await aq();
    if (a.steps !== 0 || a.low || a.moment !== 'jump') bad.push('a stall after a seek was judged: ' + JSON.stringify(a));
    a = await until(x => x.low, 22);
    l = await log();
    const d2 = l.filter(e => e.act === 'down').pop();
    if (!a.low || !a.soft || !d2 || d2.soft !== true || d2.after !== 'jump' || d2.hitch !== false || !(d2.lateN > 2)) bad.push('the step down after a seek: ' + JSON.stringify(a) + ' ' + JSON.stringify(d2));
    await frames(60, 13.9);   // (0.83 s: the rate's 0.3 s and one 0.4 s window, short of three)
    a = await aq();
    const u2 = (await log()).filter(e => e.act === 'up').pop();
    if (a.low || a.rate !== 90 || !u2 || u2.soft !== true || u2.clean !== 1) bad.push('a soft step down not taken back after one clean window: ' + JSON.stringify(a) + ' ' + JSON.stringify(u2));
    // a story opening in the session (qubits): its load and build steps (HOST.busy, then HOST.loading.ran false) and its
    // first 1.5 s here are not judged, and the hold is a scene's own: airports' step up just before holds nothing in
    // qubits (micro's step up held the ovary's 72 Hz for 60 s on q3x; upFail long here, so the old rule would hold; no
    // step soft)
    await fp.evaluate(T => { HOST.xr.aqTest(Object.assign({ reset: true }, T, { soon: 1, upFail: 60000 })); window.__collabLog.length = 0; }, T2);
    await frames(40, 11.1);
    await until(x => x.low, 22);
    a = await until(x => !x.low, 11.1, 0, 30);
    const s0 = a.steps;
    const opened = await fp.evaluate(async () => {
      const F = window.__fp, t0 = performance.now();
      HOST.start('qubits');
      while (!(HOST.curKey === 'qubits' && HOST.cur && HOST.loading.ran) && performance.now() - t0 < 60000) {
        F.time += 40; const cbs = [...F.session.cbs.values()]; F.session.cbs.clear(); const fr = F.frame(); for (const cb of cbs) cb(F.time, fr);
        await new Promise(r => setTimeout(r, 4));
      }
      return HOST.curKey === 'qubits' && HOST.loading.ran && HOST.session === F.session;
    });
    if (!opened) bad.push('qubits did not open in the session');
    await frames(25, 40);
    await frames(40, 11.1);
    a = await aq();
    if (a.steps !== s0 || a.low || a.moment !== 'open') bad.push('a story opening was judged: ' + JSON.stringify(a) + ' (steps before ' + s0 + ')');
    a = await until(x => x.low, 22);
    const d3 = (await log()).filter(e => e.act === 'down').pop();
    if (!a.low || a.noUp > 0 || !d3 || d3.soft !== false) bad.push('late frames after the open: ' + JSON.stringify(a) + ' ' + JSON.stringify(d3));
    await fp.evaluate(() => { try { sessionStorage.removeItem('aqLevels'); } catch (e) { /* storage blocked */ } });
    await end();
    await fp.evaluate(() => { HOST.xr.setRateStep('last'); localStorage.removeItem('xrRateStep'); });
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality (plan row AQ, the review): the shipped counts (10 clean windows, 3 after a soft step, hitches of 2 let pass while under 6 of 10) with the shipped times scaled to 0.4 s windows; a hitch counts as a clean window; a hitch every other window never steps, one in every window is judged from the seventh; a chapter and a mode change are moments; sets still building lengthen the quiet; jitter around 14 ms with one late frame a second steps, jitter around the period does not', async () => {
    const bad = [];
    await open('airports');
    await start({}, 'first');
    // the shipped values (AQT0), every time scaled by 0.4 (windows of 0.4 s), the counts as shipped (never CPU-bound here)
    const SH = await fp.evaluate(() => { HOST.xr.aqTest(null); return HOST.xr.aqTest({}); });
    const TS = { cpu: 1000 };
    for (const n of ['win', 'hold', 'warm', 'settle', 'upFail', 'rate', 'deep', 'light', 'open', 'moment', 'build', 'soon']) TS[n] = SH[n] * 0.4;
    if (SH.up !== 10 || SH.upSoft !== 3 || SH.hitch !== 2 || SH.often !== 6 || SH.rest !== 1.1 || SH.soon !== 8000) bad.push('the shipped values: ' + JSON.stringify(SH));
    const reset = () => fp.evaluate(T => { HOST.xr.aqTest(Object.assign({ reset: true }, T)); HOST.cur.collab.APP.playing = false; window.__collabLog.length = 0; }, TS);   // (paused: no chapter begins on its own)
    const log = () => fp.evaluate(() => window.__collabLog.filter(e => e.ev === 'auto quality').map(e => ({ act: e.act, low: e.low, level: e.level, lateN: e.lateN, hitch: e.hitch, often: e.often, recent: e.recent, soft: e.soft, after: e.after, clean: e.clean, hitches: e.hitches, rest: e.rest })));
    const last = async act => (await log()).filter(e => e.act === act).pop() || null;
    // frames dts[i] ms apart, in one go
    const seq = dts => fp.evaluate(dts => { const F = window.__fp; for (const dt of dts) { F.time += dt; const cbs = [...F.session.cbs.values()]; F.session.cbs.clear(); const fr = F.frame(); for (const cb of cbs) cb(F.time, fr); } }, dts);
    const rep = (n, ...dts) => { const o = []; for (let i = 0; i < n; i++) o.push(...dts); return o; };
    await reset();
    await frames(40, 11.1);
    // a step down long after any moment is not soft: back after 10 clean windows, not after 3
    let a = await until(x => x.low, 22), d = await last('down');
    if (!a.low || !d || d.soft !== false) bad.push('a step down with no moment: ' + JSON.stringify(a) + ' ' + JSON.stringify(d));
    await frames(200, 13.9);   // (the rate's 0.8 s, then four or five 0.4 s windows)
    a = await aq();
    if (!a.low || !(a.clean >= 3 && a.clean <= 6)) bad.push('back too soon after a step down that is not soft: ' + JSON.stringify(a));
    a = await until(x => !x.low, 13.9, 0, 60);
    let u = await last('up');
    if (a.low || !u || u.clean !== 10 || u.soft !== false) bad.push('not back after 10 clean windows: ' + JSON.stringify(a) + ' ' + JSON.stringify(u));
    // a seek, a stall, then late frames: a soft step down (no hold, though a step up came 2 s before), back after 3 clean
    // windows of which one is a hitch (two 30 ms frames at 72 Hz): a hitch counts as clean
    await frames(80, 11.1);
    await fp.evaluate(() => { const A = HOST.cur.collab.APP; A.seek(A.t > 60 ? 20 : A.t + 40); });
    await frames(10, 40);
    a = await until(x => x.low, 22);
    d = await last('down');
    if (!a.low || !a.soft || a.noUp > 0 || !d || d.soft !== true || d.after !== 'jump') bad.push('the soft step down after a seek: ' + JSON.stringify(a) + ' ' + JSON.stringify(d));
    await frames(60, 13.9); await frames(2, 30); await frames(58, 13.9);   // (the rate's 0.8 s, then two windows, the first with the hitch)
    a = await aq();
    if (!a.low || a.hitches !== 1) bad.push('a soft step down taken back before 3 clean windows, or the hitch not let pass: ' + JSON.stringify(a));
    await frames(30, 13.9);
    a = await aq();
    u = await last('up');
    if (a.low || !u || u.clean !== 3 || u.soft !== true || u.hitches !== 1) bad.push('a soft step down not taken back after 3 clean windows, one a hitch: ' + JSON.stringify(a) + ' ' + JSON.stringify(u));
    // hitches: two 40 ms frames each opening a 0.4 s window (35 frames), at 90 Hz; every other window (with 38 frames on
    // time between) never steps; in every window, six are let pass and the seventh is judged on its numbers (5.7 %)
    await frames(80, 11.1);
    await reset();   // (the next frame opens a window: the hitches line up with the windows)
    const H = [40, 40, ...rep(33, 11.1)], C = rep(38, 11.1);
    for (let c = 0; c < 6; c++) await seq([...H, ...C]);
    a = await aq();
    if (a.steps !== 0 || a.low || a.hitches !== 6 || a.recent !== 5) bad.push('a hitch every other window: ' + JSON.stringify(a));
    await reset();
    for (let c = 0; c < 6; c++) await seq(H);
    a = await aq();
    if (a.steps !== 0 || a.low || a.hitches !== 6 || a.recent !== 6) bad.push('six hitches in a row: ' + JSON.stringify(a));
    const hl = (await log()).filter(e => e.act === 'hitch');
    if (hl.length !== 1 || hl[0].hitch !== true || hl[0].lateN !== 2) bad.push('the hitch line (one in 10 s): ' + JSON.stringify(hl));
    await seq(H);
    a = await aq();
    d = await last('down');
    if (!a.low || a.steps !== 1 || !d || d.hitch !== false || d.often !== true || d.lateN !== 2 || d.recent !== 6 || d.hitches !== 6) bad.push('the seventh hitch in a row not judged: ' + JSON.stringify(a) + ' ' + JSON.stringify(d));
    // a chapter begun and a mode changed are moments; with the sets still building (GL.jobPend) the quiet runs on past the
    // moment's 1 s (to 2.4 s here), and late frames once they are built step down softly
    await reset();
    await frames(80, 11.1);
    // (the clock set by hand, paused: to just before chapter 2's start, a jump, then 0.06 s on into it, as playing would)
    const na = await fp.evaluate(() => { const ch = HOST.cur.peek('CH'); return Array.isArray(ch) && ch.length > 1 ? +ch[1].na : NaN; });
    if (!(na > 0.1)) bad.push('no chapter 2 start (CH[1].na): ' + na);
    else {
      await fp.evaluate(na => { HOST.cur.collab.APP.t = na - 0.05; }, na);
      await frames(3, 11.1);
      await fp.evaluate(na => { HOST.cur.collab.APP.t = na + 0.01; }, na);
      await frames(2, 11.1);
      a = await aq();
      if (a.moment !== 'chapter') bad.push('a chapter begun is not a moment: ' + JSON.stringify(a));
    }
    await fp.evaluate(() => { HOST.cur.collab.APP.enterExplore(); HOST.cur.collab.APP.playing = false; });
    await frames(2, 11.1);
    a = await aq();
    if (a.moment !== 'explore') bad.push('explore mode is not a moment: ' + JSON.stringify(a));
    await fp.evaluate(() => { HOST.cur.collab.APP.enterStory(); HOST.cur.collab.APP.playing = false; });
    await frames(2, 11.1);
    a = await aq();
    if (a.moment !== 'story') bad.push('story mode is not a moment: ' + JSON.stringify(a));
    await frames(80, 11.1);
    const s0 = a.steps;
    await fp.evaluate(() => { HOST.cur.peek('GL').jobPend = true; const A = HOST.cur.collab.APP; A.seek(A.t > 60 ? 20 : A.t + 40); A.playing = false; });
    await frames(10, 40);
    await frames(73, 22);   // (2 s after the seek: past its 1 s, inside the 2.4 s while the sets build)
    a = await aq();
    if (a.steps !== s0 || a.low || a.moment !== 'jump') bad.push('late frames while the sets build after a seek were judged: ' + JSON.stringify(a));
    await fp.evaluate(() => { HOST.cur.peek('GL').jobPend = false; });
    a = await until(x => x.low, 22);
    d = await last('down');
    if (!a.low || !d || d.soft !== true || d.after !== 'jump') bad.push('late frames once built: ' + JSON.stringify(a) + ' ' + JSON.stringify(d));
    // jitter in 1 s windows with one late frame (25 ms) each: around the period (9.6 and 12.6 ms) clean; around 14 ms (12
    // and 16 ms, none late on its own: 1.4 %) a scene slow all through, to 72 Hz
    await reset();
    await fp.evaluate(() => HOST.xr.aqTest({ win: 1000 }));
    await frames(80, 11.1);
    for (let c = 0; c < 4; c++) await seq([25, ...rep(44, 9.6, 12.6)]);
    a = await aq();
    if (a.steps !== 0 || a.low) bad.push('jitter around the period stepped: ' + JSON.stringify(a) + ' ' + JSON.stringify(await last('down')));
    for (let c = 0; c < 6 && !(await aq()).low; c++) await seq([25, ...rep(35, 12, 16)]);
    a = await aq();
    d = await last('down');
    if (!a.low || a.rate !== 72 || !d || d.hitch !== false || d.often !== false || !(d.rest >= 13.5) || !(d.lateN >= 1 && d.lateN <= 2)) bad.push('jitter around 14 ms: ' + JSON.stringify(a) + ' ' + JSON.stringify(d));
    await fp.evaluate(() => { HOST.xr.aqTest(null); try { sessionStorage.removeItem('aqLevels'); } catch (e) { /* storage blocked */ } });
    await end();
    await fp.evaluate(() => { HOST.xr.setRateStep('last'); localStorage.removeItem('xrRateStep'); });
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await step('auto quality: off, nothing steps and foveation is the story\'s; a hand-set foveation wins; setFov and setScale take auto', async () => {
    const bad = [];
    await open('airports&aq=off');
    await start();
    await frames(60, 22);
    let a = await aq();
    if (a.level !== 0 || a.auto !== false || a.vs !== 1) bad.push('off but it moved: ' + JSON.stringify(a));
    if ((await aql()).length) bad.push('off but logged: ' + JSON.stringify(await aql()));
    if (a.fov !== 'story') bad.push('off: the foveation is not the story\'s: ' + JSON.stringify(a));
    await end();
    await open('airports&aq=on&fov=0');
    await start();
    await frames(20, 11.1);
    if ((await fp.evaluate(() => { const f = window.__fp.fov; return f.slice(f.indexOf(0)); })).filter(v => v !== 0).length || !(await fp.evaluate(() => window.__fp.fov.includes(0)))) bad.push('a hand-set 0 foveation changed: ' + await fp.evaluate(() => window.__fp.fov.join()));
    await end();
    await fp.evaluate(() => { HOST.xr.setFov('auto'); HOST.xr.setScale('auto'); });
    if (await fp.evaluate(() => [HOST.xr.fov(), HOST.xr.scale()].join()) !== 'auto,auto') bad.push('setFov and setScale do not take auto');
    if (bad.length) errors.push(...bad.map(b => 'auto quality: ' + b));
  });
  await ctx.close();
});
// Sharp text (v174, on by default v175: the story's two panels as WebXR quad layers, index.html's HOST.xr.sharp). On the pretend Quest
// (FPS_FAKE) with SHARP_FAKE: a renderState as the spec has it (its baseLayer null once layers are set, both at once
// refused) and an XRWebGLBinding whose quad layers are real GL textures (getSubImage throws until the layer is in the
// session's list; window.__sh.refuse: createQuadLayer throws), so the eye buffer and each layer read back
function SHARP_FAKE() {
  const P = window.XRSession.prototype, S = window.__sh = { urs: [], layers: [], subs: 0, refuse: false, failSub: false };
  Object.defineProperty(P, 'renderState', { configurable: true, get() { return this._rs; }, set(v) { this._rs = Object.freeze(Object.assign({ layers: null }, v)); } });
  P.updateRenderState = function (s) {
    S.urs.push(Object.keys(s).sort().join('+'));
    if (s.baseLayer && s.layers) throw new DOMException('both', 'NotSupportedError');
    if (s.layers && s.layers.length > 1 && !this.enabledFeatures.includes('layers')) throw new DOMException('layers', 'NotSupportedError');
    const r = Object.assign({}, this._rs);
    if (s.layers) { r.layers = Object.freeze(s.layers.slice()); r.baseLayer = null; }
    if (s.baseLayer) { r.baseLayer = s.baseLayer; r.layers = null; }
    for (const k of ['depthNear', 'depthFar']) if (k in s) r[k] = s[k];
    this._rs = Object.freeze(r);
  };
  window.XRRigidTransform = class { constructor(p = {}, o = {}) { this.position = { x: p.x || 0, y: p.y || 0, z: p.z || 0, w: 1 }; this.orientation = { x: o.x || 0, y: o.y || 0, z: o.z || 0, w: o.w === undefined ? 1 : o.w }; } };
  window.XRWebGLBinding = class {
    constructor(s, gl) { this.s = s; this.gl = gl; }
    createQuadLayer(init) {
      if (S.refuse) throw new DOMException('no quad layers here', 'NotSupportedError');
      const gl = this.gl, t = gl.createTexture(), prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, init.colorFormat || gl.RGBA8, init.viewPixelWidth, init.viewPixelHeight); gl.bindTexture(gl.TEXTURE_2D, prev);
      const L = { init: { w: init.viewPixelWidth, h: init.viewPixelHeight, fmt: init.colorFormat === gl.RGBA8 ? 'RGBA8' : init.colorFormat, layout: init.layout, space: !!init.space }, space: init.space, width: 1, height: 1, transform: null, quality: 'default', needsRedraw: false, tex: t, writes: 0 };
      S.layers.push(L);
      return L;
    }
    getSubImage(L) {
      const raw = Object.getOwnPropertyDescriptor(P, 'renderState').get.call(this.s);
      if (!raw.layers || !raw.layers.includes(L)) throw new DOMException('not in the layers yet', 'InvalidStateError');
      if (S.failSub) throw new DOMException('pretend: no image this frame', 'InvalidStateError');
      S.subs++; L.writes++;
      return { colorTexture: L.tex, viewport: { x: 0, y: 0, width: L.init.w, height: L.init.h } };
    }
  };
  // what the steps read: the session's state, a layer against its panel's canvas (premultiplied, rows flipped) and the
  // eye buffer's left half (pixels near-black and see-through: the hole)
  S.state = () => {
    const s = HOST.session, raw = s ? Object.getOwnPropertyDescriptor(P, 'renderState').get.call(s) : null, sp = HOST.cur && HOST.cur.panels ? HOST.cur.panels() : null;
    return { st: HOST.xr.sharpState(), urs: S.urs.slice(), feats: window.__fp.inits.map(i => i.init.optionalFeatures), key: HOST.curKey, subs: S.subs,
      raw: raw && raw.layers ? raw.layers.length : 0, rawBase: !!(raw && raw.baseLayer), glAt: raw && raw.layers ? raw.layers.findIndex(x => !S.layers.includes(x)) : -1,
      order: raw && raw.layers ? raw.layers.map(x => (S.layers.includes(x) ? x.init.h : 'gl')).join() : '',
      shimGl: !!(s && raw && raw.layers && s.renderState.baseLayer === raw.layers.find(x => !S.layers.includes(x))),
      layers: S.layers.map(L => ({ init: L.init, p: L.transform ? [L.transform.position.x, L.transform.position.y, L.transform.position.z] : null, w: L.width, q: L.quality })),
      mesh: sp ? sp.main.mesh.getWorldPosition(new THREE.Vector3()).toArray() : null, meshW: sp ? sp.main.mesh.geometry.parameters.width * sp.main.mesh.getWorldScale(new THREE.Vector3()).x : 0,
      blend: sp ? ['main', 'foot'].map(k => { const m = sp[k].mesh.material; return [m.blending, m.blendSrc, m.blendDst, m.blendDstAlpha]; }) : null };
  };
  const read = (gl, fb, tex, w, h) => {
    const pf = gl.getParameter(gl.FRAMEBUFFER_BINDING); let tmp = null;
    if (tex) { tmp = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, tmp); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); } else gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pf); if (tmp) gl.deleteFramebuffer(tmp);
    return px;
  };
  S.layerDiff = i => {
    const L = S.layers[i], sp = HOST.cur && HOST.cur.panels ? HOST.cur.panels() : null, w = L.init.w, h = L.init.h;
    const P = h === 1920 ? HOST.collab.sharpMenu && HOST.collab.sharpMenu() : sp && sp[h === 1200 ? 'main' : 'foot'];   // (1920: the menu, v177)
    if (!P) return { mean: NaN, why: 'no panel or menu from ' + HOST.curKey };
    const px = read(HOST.renderer.getContext(), null, L.tex, w, h), im = P.cv.getContext('2d').getImageData(0, 0, w, h).data;
    let d = 0, n = 0, inked = 0;
    for (let y = 0; y < h; y += 7) for (let x = 0; x < w; x += 5) {
      const g = (y * w + x) * 4, c = ((h - 1 - y) * w + x) * 4, al = im[c + 3] / 255;
      for (let k = 0; k < 3; k++) d += Math.abs(px[g + k] - Math.round(im[c + k] * al));
      d += Math.abs(px[g + 3] - im[c + 3]); n += 4; if (px[g + 3] > 200) inked++;
    }
    return { mean: d / n, inked };
  };
  S.holes = () => {
    const raw = Object.getOwnPropertyDescriptor(P, 'renderState').get.call(HOST.session), gl = raw.baseLayer || raw.layers.find(x => !S.layers.includes(x)), W = gl.framebufferWidth, h = gl.framebufferHeight;
    const px = read(HOST.renderer.getContext(), gl.framebuffer, null, W, h);
    let n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < W / 2; x++) { const i = (y * W + x) * 4; if (px[i + 3] < 24 && px[i] + px[i + 1] + px[i + 2] < 24) n++; }
    return n;
  };
}
block('sharp text', async () => {
  const step = (name, fn) => smokeStep(name, async () => { try { await fn(); } catch (e) { errors.push(name + ': ' + (e.stack || e.message)); } });
  // (Quest Browser's user agent: Sharp text is on by default only there, v176)
  const QUEST_UA = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/40.2.0.4.30 SamsungBrowser/4.0 Chrome/130.0.0.0 VR Safari/537.36';
  // (and a Pico 4's: AR's ladder steps only off a Quest since v327's fix, so its rules are checked there, below)
  const PICO_UA = 'Mozilla/5.0 (Linux; Android 12; Pico 4) AppleWebKit/537.36 PicoBrowser/3.3 Chrome/105.0 VR Safari/537.36';
  // a page with the pretend headset in a context of its own, as this user agent
  const pageAs = async ua => {
    const p = await (await browser.newContext({ viewport: { width: 640, height: 400 }, userAgent: ua })).newPage();
    p.on('pageerror', e => errors.push('sharp text: ' + (e.stack || e.message)));
    p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('sharp text: ' + m.text()); });
    await p.addInitScript(FPS_FAKE);
    await p.addInitScript(SHARP_FAKE);
    await p.addInitScript(() => { try { localStorage.setItem('xrRateStep', 'last'); } catch (e) { /* storage blocked */ } });
    return p;
  };
  let fp = await pageAs(QUEST_UA);   // (every step's page: the Pico's only while AR's ladder is checked)
  const ctx = fp.context();
  const open = async (hash, refuse) => {
    await fp.goto('about:blank', { timeout: 90000 });
    await fp.goto(base + 'index.html#' + hash, { timeout: 90000 });
    await fp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.curKey === 'airports' && HOST.cur && HOST.cur.collab.scene(), null, { timeout: 60000 });
    await fp.evaluate(r => { window.__sh.refuse = !!r; }, refuse);
  };
  const start = async (mode = 'immersive-vr') => {
    await fp.evaluate(mode => HOST.cur.peek(`xrStart("${mode}")`), mode);
    await fp.waitForFunction(() => window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session, null, { timeout: 20000 });
    await fp.evaluate(() => window.__fp.runUntil(() => HOST.xr.sharpState().shown >= 2, 20000));
  };
  // frames until fn holds (a slow machine's software drawing makes a layer's write a few hundred ms: frames, not time),
  // then two more (a panel's material changes from the next frame), and the state
  const until = (fn, ms = 30000) => fp.evaluate(async ([fn, ms]) => { await window.__fp.runUntil(new Function('return (' + fn + ')')(), ms); window.__fp.step(2); return window.__sh.state(); }, [String(fn), ms]);
  // (and the VR ladder's record cleared: a step's own short session is not one that closed by itself)
  const end = () => fp.evaluate(async () => { const s = HOST.session; if (s) { await s.end(); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); } localStorage.removeItem('xrSteps'); });
  const state = (ms = 0) => fp.evaluate(async ms => { if (ms) await window.__fp.runUntil(null, ms); return window.__sh.state(); }, ms);
  const near = (a, b) => !!(a && b) && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.01;
  const out = L => !!(L.p && L.p[1] === -1000);
  await step('sharp text: layer is the default in Quest Browser (xrSharp2, v175; half extents), off elsewhere (v176), v174\'s xrSharp ignored; #sharp=off asks for nothing new, three.js sets its own baseLayer, the panels drawn as ever', async () => {
    const bad = [];
    await open('airports');
    await fp.evaluate(() => localStorage.setItem('xrSharp', 'off'));   // (v174's key, as a device left on off while testing)
    await open('airports');
    const d = await fp.evaluate(() => [HOST.xr.sharp(), localStorage.getItem('xrSharp2'), HOST.xr.sharpState().size, HOST.xr.sharpDefault(navigator.userAgent),
      HOST.xr.sharpDefault('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'), HOST.xr.sharpDefault('Mozilla/5.0 (Linux; Android 12; Pico 4) AppleWebKit/537.36 PicoBrowser/3.3 Chrome/105.0 VR Safari/537.36')].join());
    if (d !== 'layer,,half,layer,off,off') bad.push('the defaults (value, stored, size, Quest, desktop, Pico): ' + d);
    await open('airports&sharp=off');
    if (await fp.evaluate(() => localStorage.getItem('xrSharp2')) !== 'off') bad.push('#sharp=off not kept');
    await start();
    const r = await state(200);
    if (r.st.v !== 'off' || r.feats[0].includes('layers')) bad.push('asked for layers: ' + JSON.stringify([r.st.v, r.feats[0]]));
    if (r.urs[0] !== 'baseLayer' || !r.rawBase || r.layers.length || r.st.live) bad.push('the session: ' + JSON.stringify([r.urs, r.rawBase, r.layers.length]));
    if (!r.blend || r.blend.some(b => b[0] !== 1)) bad.push('panels not as ever: ' + JSON.stringify(r.blend));
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: layer asks for layers; three quad layers (RGBA8, the panels\' and the menu\'s sizes) go in behind three.js\'s with its first updateRenderState; renderState.baseLayer still answers', async () => {
    const bad = [];
    await open('airports&sharp=layer');
    await start();
    const r = await state();
    if (!r.feats[0].includes('layers')) bad.push('no layers asked for: ' + r.feats[0]);
    if (r.urs[0] !== 'layers' || r.raw !== 4 || r.order !== '1200,176,1920,gl' || r.rawBase || !r.shimGl) bad.push('the session\'s layers (main, foot, the menu, then three.js\'s): ' + JSON.stringify([r.urs, r.raw, r.order, r.rawBase, r.shimGl]));
    if (r.layers.length !== 3 || r.layers.some(L => L.init.fmt !== 'RGBA8' || L.init.layout !== 'mono') || r.layers.map(L => L.init.w + 'x' + L.init.h).join() !== '1024x1200,1024x176,720x1920') bad.push('the layers made: ' + JSON.stringify(r.layers.map(L => L.init)));
    if (!r.st.live || r.st.shown !== 2 || r.st.order !== 'behind') bad.push('not shown: ' + JSON.stringify(r.st));
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: layer: the layers at the panels (half extents) holding their canvases, the eye buffer erased there; written only when a panel changes', async () => {
    const bad = [];
    const r = await state();
    if (!near(r.layers[0].p, r.mesh) || Math.abs(r.layers[0].w - r.meshW / 2) > 0.002) bad.push('placed: ' + JSON.stringify([r.layers[0], r.mesh, r.meshW]));
    if (r.blend.some(b => b[0] !== 5 || b[1] !== 200 || b[2] !== 205 || b[3] !== 205)) bad.push('no hole: ' + JSON.stringify(r.blend));
    for (const i of [0, 1]) { const d = await fp.evaluate(i => window.__sh.layerDiff(i), i); if (!(d.mean <= 2) || (i === 0 && d.inked < 1000)) bad.push('layer ' + i + ' content: ' + JSON.stringify(d)); }
    const r2 = await state(1000);
    if (r2.subs - r.subs > 22) bad.push('written ' + (r2.subs - r.subs) + ' times in a second (at most 10 each)');
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: the menu as a layer (v177): after the panels\' in the list, its top edge at the menu\'s, the whole canvas (the rows below what it shows clear), the eye buffer erased there; closed, out of sight at once', async () => {
    const bad = [];
    await fp.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); });
    let r = await until(() => HOST.xr.sharpState().shown === 3 && HOST.collab.sharpMenu() && HOST.collab.sharpMenu().mesh.material.blendDst === 205, 30000);
    if (r.st.shown !== 3) bad.push('the menu not shown as a layer: ' + JSON.stringify(r.st));
    const g = await fp.evaluate(() => {
      const M = HOST.collab.sharpMenu(), L = window.__sh.layers[2], mesh = M.mesh, par = mesh.geometry.parameters;
      const top = mesh.localToWorld(new THREE.Vector3(0, par.height / 2, 0)), wide = mesh.localToWorld(new THREE.Vector3(par.width / 2, 0, 0)).distanceTo(mesh.localToWorld(new THREE.Vector3(-par.width / 2, 0, 0)));
      const q = new THREE.Quaternion(L.transform.orientation.x, L.transform.orientation.y, L.transform.orientation.z, L.transform.orientation.w);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), c = new THREE.Vector3(L.transform.position.x, L.transform.position.y, L.transform.position.z);
      const ltop = c.clone().addScaledVector(up, L.height);   // (half extents: the quad reaches its height up from its centre)
      return { d: ltop.distanceTo(top), w: L.width * 2, wide, h: L.height * 2, f: M.f, full: wide * 1920 / 720, dst: mesh.material.blendDst };
    });
    if (!(g.d < 0.01) || Math.abs(g.w - g.wide) > 0.003 || Math.abs(g.h - g.full) > 0.005 || !(g.f > 0 && g.f < 1)) bad.push('the menu\'s layer placed: ' + JSON.stringify(g));
    const d = await fp.evaluate(() => window.__sh.layerDiff(2));
    if (!(d.mean <= 2) || d.inked < 1000) bad.push('the menu\'s layer content: ' + JSON.stringify(d));
    await fp.evaluate(() => HOST.collab.panelOpen(false));
    r = await until(() => HOST.xr.sharpState().shown === 2 && window.__sh.layers[2].transform.position.y === -1000, 30000);
    if (r.st.shown !== 2 || !out(r.layers[2])) bad.push('the menu\'s layer after closing: ' + JSON.stringify([r.st, r.layers[2]]));
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: live values: text (text-optimized), off (as ever, out of sight); in front waits for the next session (the panels as ever meanwhile); the Settings tab\'s row and line', async () => {
    const bad = [];
    const holeL = await fp.evaluate(() => window.__sh.holes());
    await fp.evaluate(() => HOST.xr.setSharp('text'));
    let r = await until(() => window.__sh.layers[0].quality === 'text-optimized');
    if (r.layers[0].q !== 'text-optimized' || r.st.shown !== 2) bad.push('text: ' + JSON.stringify([r.layers[0].q, r.st]));
    await fp.evaluate(() => HOST.xr.setSharp('off'));
    r = await until(() => window.__sh.layers.every(L => L.transform && L.transform.position.y === -1000) && HOST.cur.panels().main.mesh.material.blending === 1);
    if (r.blend.some(b => b[0] !== 1) || !r.layers.every(out) || !r.st.live || r.st.shown) bad.push('off: ' + JSON.stringify([r.blend, r.st]));
    const holeO = await fp.evaluate(() => window.__sh.holes());
    if (!(holeL > holeO + 2000)) bad.push('the eye buffer\'s hole (layer, off): ' + [holeL, holeO]);
    await fp.evaluate(() => HOST.xr.setSharp('front'));
    r = await until(() => HOST.xr.sharpState().next === true);
    if (!r.st.next || r.st.shown || !r.layers.every(out) || r.blend.some(b => b[0] !== 1)) bad.push('front in a session with layers behind: ' + JSON.stringify([r.st, r.blend]));
    const m = await fp.evaluate(async () => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('settings'); await window.__fp.runUntil(null, 200); const r = HOST.collab.menuFind('sharp'), l = r && r.label; if (r && r.fn) r.fn(); await window.__fp.runUntil(null, 200); const r2 = HOST.collab.menuFind('sharp'), l2 = r2 && r2.label; if (r2 && r2.fn) r2.fn(); await window.__fp.runUntil(null, 200); const vis = HOST.collab.menuVis(); HOST.collab.panelOpen(false); await window.__fp.runUntil(null, 100); return [l, l2, HOST.xr.sharp(), vis]; });
    if (!(m[3] < 1900)) bad.push('the Settings tab with its Sharp text row is ' + m[3] + ' px tall (the canvas 1920)');
    m.length = 3;
    if (m.join() !== 'Sharp text: in front,Sharp text: off,layer') bad.push('the Settings tab\'s row (front, off, then layer): ' + m);
    r = await until(() => HOST.xr.sharpState().shown === 2 && HOST.cur.panels().main.mesh.material.blendDst === 205);
    if (r.st.shown !== 2 || r.st.next) bad.push('layer again: ' + JSON.stringify(r.st));
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: a story swap in the session: out of sight while the next builds, then its panels', async () => {
    const bad = [];
    await fp.evaluate(() => HOST.go('spatial'));
    const mid = await fp.evaluate(async () => {
      const t0 = performance.now(); let seen = 0;
      while (performance.now() - t0 < 120000) {
        window.__fp.step(1); await new Promise(r => setTimeout(r, 4));
        const on = HOST.loading.state().on;
        if (on) seen = window.__sh.layers.every(L => !L.transform || L.transform.position.y === -1000) ? 2 : Math.max(seen, 1);
        if (seen && !on && HOST.curKey === 'spatial' && HOST.cur.panels && HOST.cur.panels() && HOST.xr.sharpState().shown >= 2) break;
      }
      return seen;
    });
    const r = await until(() => HOST.cur.panels().main.mesh.material.blendDst === 205);
    if (mid !== 2 || r.key !== 'spatial' || r.st.shown !== 2 || r.blend.some(b => b[2] !== 205)) bad.push(JSON.stringify([mid, r.key, r.st, r.blend]));
    const d = await fp.evaluate(() => window.__sh.layerDiff(0));
    if (!(d.mean <= 2)) bad.push('the new panel\'s layer: ' + JSON.stringify(d));
    await end();
    if ((await state()).st.live) bad.push('live after the session ended');
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: #sharp=front: the panels\' two layers in front of three.js\'s (the menu stays as ever there), the panels drawn into nothing (no hole); layer then waits for the next session', async () => {
    const bad = [];
    await open('airports&sharp=front');
    await start();
    let r = await state();
    if (r.urs[0] !== 'layers' || r.raw !== 3 || r.order !== 'gl,1200,176' || !r.shimGl || r.layers.length !== 2) bad.push('the session\'s layers (three.js\'s, main, foot; no menu in front): ' + JSON.stringify([r.urs, r.raw, r.order, r.shimGl, r.layers.length]));
    if (r.st.order !== 'front' || r.st.shown !== 2 || r.blend.some(b => b[0] !== 5 || b[2] !== 201)) bad.push('in front: ' + JSON.stringify([r.st, r.blend]));
    if (!near(r.layers[0].p, r.mesh)) bad.push('placed: ' + JSON.stringify([r.layers[0].p, r.mesh]));
    // (plan row PB) seen from behind (the panels turned half round), their plain backs shown, the layers in front go out
    // of sight, so a compositor that drew a quad's back face could not cover the backs; turned back, they are on again
    const turn = () => fp.evaluate(() => HOST.cur.peek('(XR.panelGroup.rotateY(Math.PI), 1)'));
    await turn();
    r = await until(() => HOST.xr.sharpState().shown === 0);
    const bk = await fp.evaluate(() => HOST.cur.peek('[XR.main.back.mesh.visible, XR.foot.back.mesh.visible].join()'));
    if (r.st.shown !== 0 || bk !== 'true,true') bad.push('in front, seen from behind (the backs shown, the layers out of sight): ' + JSON.stringify([r.st.shown, bk]));
    await turn();
    r = await until(() => HOST.xr.sharpState().shown === 2);
    if (r.st.shown !== 2) bad.push('in front, facing you again (both layers on): ' + JSON.stringify(r.st));
    r = await until(() => true);
    if (await fp.evaluate(() => window.__sh.holes()) > 600) bad.push('a hole in front');
    await fp.evaluate(() => HOST.xr.setSharp('layer'));
    r = await until(() => HOST.xr.sharpState().next === true && HOST.cur.panels().main.mesh.material.blending === 1);
    if (!r.st.next || r.st.shown || r.blend.some(b => b[0] !== 1)) bad.push('layer in a session with layers in front: ' + JSON.stringify([r.st, r.blend]));
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: a notebook picture pauses the layers (sharpPause: the panels as ever until a frame without a hole); failing writes put the panel back at once and are tried again after 90; a new base layer drops the layers', async () => {
    const bad = [];
    await open('airports');
    await start();
    let r = await state();
    if (r.st.shown !== 2) bad.push('not shown: ' + JSON.stringify(r.st));
    await until(() => window.__sh.holes() > 2000, 30000);   // (the layers steady, the eye buffer with its hole)
    const p = await fp.evaluate(async () => {
      const F = window.__fp; let n = 0, ok = HOST.xr.sharpPause();
      while (!ok && n < 20) { F.step(1); await new Promise(r => setTimeout(r, 4)); n++; ok = HOST.xr.sharpPause(); }
      return { ok, n, holes: window.__sh.holes(), blend: HOST.cur.panels().main.mesh.material.blending };
    });
    if (!p.ok || p.n < 1 || p.n > 4 || p.holes > 600 || p.blend !== 1) bad.push('the pause: ' + JSON.stringify(p));
    r = await until(() => HOST.xr.sharpState().shown === 2 && HOST.cur.panels().main.mesh.material.blendDst === 205, 30000);
    if (r.st.shown !== 2) bad.push('not back after the pause: ' + JSON.stringify(r.st));
    await fp.evaluate(() => { window.__sh.failSub = true; });
    r = await until(() => HOST.cur.panels().main.mesh.material.blending === 1 && window.__sh.layers.some(L => L.writes >= 0), 30000);
    const back = await fp.evaluate(async () => { const F = window.__fp; for (let i = 0; i < 120; i++) { F.step(1); await new Promise(r => setTimeout(r, 2)); } return [HOST.cur.panels().main.mesh.material.blending, HOST.xr.sharpState().err]; });
    if (back[0] !== 1 || !/getSubImage/.test(back[1])) bad.push('failing writes (panel as ever, the reason): ' + JSON.stringify(back));
    await fp.evaluate(() => { window.__sh.failSub = false; });
    r = await until(() => HOST.xr.sharpState().shown === 2 && HOST.cur.panels().main.mesh.material.blendDst === 205, 30000);
    if (r.st.shown !== 2 || r.blend.some(b => b[2] !== 205)) bad.push('not tried again: ' + JSON.stringify([r.st, r.blend]));
    r = await fp.evaluate(async () => { const s = HOST.session; s.updateRenderState({ baseLayer: new XRWebGLLayer(s, HOST.renderer.getContext()) }); await window.__fp.runUntil(null, 200); return window.__sh.state(); });
    if (r.st.live || r.st.err !== 'a new base layer' || r.blend.some(b => b[0] !== 1)) bad.push('a new base layer: ' + JSON.stringify([r.st, r.blend]));
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: two VR sessions in a row that asked for layers and closed by themselves make the next ask without them first (v202: one asks once more; AR always asks; a stored drop from before v202 forgotten; the ladder keeps its list); the Settings row asks for them again', async () => {
    const bad = [];
    const seed = o => fp.evaluate(o => localStorage.setItem('xrSteps', JSON.stringify(Object.assign({ ua: navigator.userAgent, vr: 0, open: 1, note: '', lay: 1, noLayers: 0, layFail: 0, lv: 2, av: 2 }, o))), o);
    const look = () => fp.evaluate(() => ({ f: HOST.xr.features('immersive-vr').join(), ar: HOST.xr.features('immersive-ar').includes('layers'), dropped: HOST.xr.sharpState().dropped, fail: JSON.parse(localStorage.getItem('xrSteps') || '{}').layFail }));
    await seed({});
    await open('airports');
    let d = await look();
    if (d.f !== 'local-floor,hand-tracking,anchors,layers' || d.dropped || d.fail !== 1) bad.push('one close dropped them: ' + JSON.stringify(d));
    await seed({ open: 0, noLayers: 1, layFail: 2, lv: undefined, note: 'old' });
    await open('airports');
    d = await look();
    if (d.f !== 'local-floor,hand-tracking,anchors,layers' || d.dropped || d.fail !== 0) bad.push('a drop from before v202 kept: ' + JSON.stringify(d));
    await seed({ layFail: 1 });
    await open('airports');
    d = await fp.evaluate(() => ({ f: HOST.xr.features('immersive-vr').join(), ar: HOST.xr.features('immersive-ar').includes('layers'), dropped: HOST.xr.sharpState().dropped, line: HOST.xr.line() }));
    if (d.f !== 'local-floor,hand-tracking,anchors' || !d.ar || !/went down with its page/.test(d.dropped) || !/less than at first/.test(d.line)) bad.push('dropped: ' + JSON.stringify(d));
    const m = await fp.evaluate(async () => { HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.menuTab('settings'); await new Promise(r => setTimeout(r, 300)); const r = HOST.collab.menuFind('sharp'); if (r && r.fn) r.fn(); HOST.collab.panelOpen(false); return [HOST.xr.sharp(), HOST.xr.features('immersive-vr').join(), HOST.xr.sharpState().dropped]; });
    if (m.join('|') !== 'layer|local-floor,hand-tracking,anchors,layers|') bad.push('asked again: ' + JSON.stringify(m));
    // a session the page ends itself after its first 1.5 s is not one that closed by itself (v176): nothing dropped
    await start();
    const k = await fp.evaluate(async () => { const t0 = performance.now(); while (performance.now() - t0 < 1800) { window.__fp.step(1); await new Promise(r => setTimeout(r, 10)); } await HOST.session.end(); await window.__fp.runUntil(() => !HOST.session, 2000).catch(() => 0); const x = JSON.parse(localStorage.getItem('xrSteps') || '{}'); return [x.vr, x.noLayers, x.open, x.layFail, HOST.xr.features('immersive-vr').includes('layers')].join(); });
    if (k !== '0,0,0,0,true') bad.push('a session ended on purpose (vr, noLayers, open, layers asked): ' + k);
    await fp.evaluate(() => localStorage.removeItem('xrSteps'));
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  // AR's own ladder (v249; two strikes since v327, the owner's Quest 3 left AR through its Meta menu 4.7 s in and lost
  // occlusion for good): an AR session that closed by itself early or went down with its page is a strike, the second in a
  // row steps AR down (no depth, room scan, shared space or layers), VR's list untouched, on down to nothing; a session
  // that lasts its 10 s clears the count; one blurred or hidden for 0.5 s before its end (the headset's own menu) is none,
  // unless it was visible again before its end; a step stored before v327 (no av) is forgotten once. Since v327's fix only
  // off a Quest (the owner, 8 December 2026: "if that was only for pico lets just not do it for quest?"): these run on a
  // Pico 4's page (Sharp text set to layer there by hand: its default is off), the next step on the Quest's
  const FULL = 'local-floor,hand-tracking,anchors,plane-detection,mesh-detection,shared,layers';
  const arSeed = o => fp.evaluate(o => localStorage.setItem('xrSteps', JSON.stringify(Object.assign({ ua: navigator.userAgent, vr: 0, open: 0, note: '', lay: 0, noLayers: 0, layFail: 0, lv: 2, av: 2 }, o))), o);
  const arLook = () => fp.evaluate(() => ({ ar: HOST.xr.features('immersive-ar').join(), vr: HOST.xr.features('immersive-vr').join(), line: HOST.xr.line(), less: HOST.xr.arLess(), x: JSON.parse(localStorage.getItem('xrSteps') || '{}') }));
  // (the story's own AR sessions ended by the browser (their 'end' event; the page's end() never called) after vis (the
  // session's visibilitychange) and ms; back: visible again just before its end; what the last request asked for, last)
  const arRun = (vis, ms, back) => fp.evaluate(async ([vis, ms, back]) => {
    HOST.cur.peek('xrStart("immersive-ar")');
    const t0 = performance.now();
    while (!(window.__fp.session && window.__fp.session.cbs.size && HOST.session === window.__fp.session) && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 5));
    const s = HOST.session;
    if (!s) return { err: 'no session' };
    if (vis) { s.visibilityState = vis; s.dispatchEvent(new Event('visibilitychange')); }
    await new Promise(r => setTimeout(r, ms));
    const hid = JSON.parse(localStorage.getItem('xrSteps') || '{}').arHid || 0;
    if (back) { s.visibilityState = 'visible'; s.dispatchEvent(new Event('visibilitychange')); }
    const hb = JSON.parse(localStorage.getItem('xrSteps') || '{}').arHid || 0;
    s.ended = true; s.dispatchEvent(new Event('end'));
    await window.__fp.runUntil(() => !HOST.session, 3000).catch(() => 0);
    const x = JSON.parse(localStorage.getItem('xrSteps') || '{}'), i = window.__fp.inits[window.__fp.inits.length - 1];
    return { hid, hb, ar: x.ar, fail: x.arFail || 0, open: x.arOpen, h: x.arHid || 0, note: x.arNote, f: HOST.xr.features('immersive-ar').join(), still: !!HOST.session,
      asked: i ? i.init.optionalFeatures.join() : '', depth: !!(i && i.init.depthSensing) };
  }, [vis, ms, !!back]);
  // (fn run with fp a Pico 4's page of its own; the Quest's page back after it, also after a throw)
  const onPico = async fn => { const quest = fp; fp = await pageAs(PICO_UA); try { await fn(); } finally { await fp.context().close().catch(() => 0); fp = quest; } };
  await step('sharp text: AR\'s own ladder (v249) on a Pico 4: an early close is a strike, the second in a row steps AR down (v327), a session that lasts its 10 s clears the count, one blurred or hidden for 0.5 s before its end (the headset\'s menu) changes nothing, a step stored before v327 is forgotten once; Sharp text set again puts AR back at the start', () => onPico(async () => {
    const bad = [], seed = arSeed;
    await open('airports&sharp=layer');
    // (a) seeded: a page gone with its session is one strike, nothing dropped; the second in a row steps AR down; on to
    // nothing; a page gone after the headset's menu had hidden its session for 0.5 s (arHid) changes nothing
    await seed({ arOpen: 1 });
    await open('airports');
    let d = await arLook();
    if (d.ar !== FULL || d.x.ar || d.x.arFail !== 1 || d.x.arOpen || d.less || /AR asks/.test(d.line)) bad.push('one strike stepped AR down: ' + JSON.stringify(d));
    await seed({ arOpen: 1, arFail: 1 });
    await open('airports');
    d = await arLook();
    if (d.ar !== 'local-floor,hand-tracking,anchors' || d.vr !== 'local-floor,hand-tracking,anchors,layers' || d.x.ar !== 1 || d.x.arFail || d.x.arOpen || d.x.vr || d.less !== 'the last AR session went down with its page' ||
      !/AR asks for: local-floor, hand-tracking, anchors \(less than at first: the last AR session went down with its page\)/.test(d.line)) bad.push('AR stepped down: ' + JSON.stringify(d));
    await seed({ ar: 3, arOpen: 1, arFail: 1 });
    await open('airports');
    d = await arLook();
    if (d.ar !== '' || d.x.ar !== 4 || !/AR asks for: nothing extra/.test(d.line)) bad.push('AR down to nothing: ' + JSON.stringify(d));
    // Sharp text set again by hand puts AR back at the start (one early close is not for good)
    d = await fp.evaluate(() => { HOST.xr.layersAgain(); const x = JSON.parse(localStorage.getItem('xrSteps') || '{}'); return { ar: HOST.xr.features('immersive-ar').join(), x: x.ar, note: x.arNote, fail: x.arFail }; });
    if (d.ar !== FULL || d.x || d.note || d.fail) bad.push('AR back at the start: ' + JSON.stringify(d));
    await seed({ arOpen: 1, arHid: 1, arFail: 1 });
    await open('airports');
    d = await arLook();
    if (d.ar !== FULL || d.x.ar || d.x.arFail !== 1 || d.x.arOpen || d.x.arHid) bad.push('a page gone after the headset\'s menu hid its session counted: ' + JSON.stringify(d));
    await seed({});
    await open('airports');
    d = await arLook();
    if (d.ar !== FULL || /AR asks/.test(d.line) || d.less) bad.push('AR as at first: ' + JSON.stringify(d));
    // (b) a step stored before v327 (no av) is forgotten once; one stored since is kept
    await seed({ ar: 2, arNote: 'AR closed by itself after 4.7 s', av: undefined });
    await open('airports');
    d = await arLook();
    if (d.ar !== FULL || d.x.ar || d.x.arNote || d.x.av !== 2 || d.less) bad.push('a step stored before v327 kept: ' + JSON.stringify(d));
    await seed({ ar: 1, arNote: 'AR closed by itself after 4.7 s' });
    await open('airports');
    d = await arLook();
    if (d.ar !== 'local-floor,hand-tracking,anchors' || d.x.ar !== 1 || d.less !== 'AR closed by itself after 4.7 s') bad.push('a step stored since v327 forgotten: ' + JSON.stringify(d));
    // (c) the story's own AR sessions ended by the browser (arRun): early twice in a row steps AR down; after 0.5 s
    // blurred or hidden, nothing counted; blurred for less, a strike; one that lasts its 10 s clears the count; blurred
    // 1.3 s, then visible again (back) just before its end, a strike, its arHid forgotten as it came back
    await seed({});
    await open('airports');
    let r = await arRun(null, 300);
    if (r.err || r.fail !== 1 || r.ar || r.open || r.f !== FULL) bad.push('one early close: ' + JSON.stringify(r));
    r = await arRun(null, 300);
    if (r.err || r.fail || r.ar !== 1 || !/^AR closed by itself after \d+\.\d s$/.test(r.note || '') || r.f !== 'local-floor,hand-tracking,anchors') bad.push('two early closes in a row: ' + JSON.stringify(r));
    await fp.evaluate(() => HOST.xr.arAgain());
    for (const [v, ms] of [['visible-blurred', 800], ['hidden', 1300]]) {
      r = await arRun(v, ms);
      if (r.err || r.hid !== 1 || r.fail || r.ar || r.open || r.h) bad.push(v + ' for ' + ms + ' ms before its end (the headset\'s menu) counted: ' + JSON.stringify(r));
    }
    r = await arRun('visible-blurred', 200);
    if (r.err || r.hid || r.fail !== 1 || r.ar) bad.push('blurred for less than 0.5 s before its end, not a strike: ' + JSON.stringify(r));
    r = await arRun(null, 10400);
    if (r.err || r.fail || r.ar || r.open) bad.push('a session that lasted its 10 s did not clear the count: ' + JSON.stringify(r));
    r = await arRun('visible-blurred', 1300, true);
    if (r.err || r.hid !== 1 || r.hb || r.fail !== 1 || r.ar || r.open || r.h) bad.push('blurred 1.3 s, then visible again before an early end, not one strike: ' + JSON.stringify(r));
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  }));
  // (v327's fix) on any Quest AR's ladder never steps: two early closes in a row count nothing, a step and a strike stored
  // by an earlier release are cleared on load, the request keeps asking for depth sensing and the room scan; arLess() ''
  await step('sharp text: on a Quest AR\'s ladder never steps (the owner, 8 December 2026): a stored step and strike cleared on load, two early closes in a row count nothing, every AR request asks for depth sensing, the room scan and the shared space', async () => {
    const bad = [];
    await open('airports');
    await arSeed({ ar: 1, arNote: 'AR closed by itself after 4.7 s', arFail: 1, arOpen: 1, arHid: 0 });
    await open('airports');
    const d = await arLook();
    if (d.ar !== FULL || d.x.ar || d.x.arNote || d.x.arFail || d.x.arOpen || d.x.av !== 2 || d.less || /AR asks/.test(d.line)) bad.push('a stored step kept on a Quest: ' + JSON.stringify(d));
    for (let k = 1; k <= 2; k++) {
      const r = await arRun(null, 300);
      if (r.err || r.fail || r.ar || r.open || r.note || r.f !== FULL || !r.depth || !r.asked.includes('depth-sensing') || !/plane-detection,mesh-detection,shared/.test(r.asked))
        bad.push('early close ' + k + ' on a Quest: ' + JSON.stringify(r));
    }
    const l = await arLook();
    if (l.less || /AR asks/.test(l.line)) bad.push('AR asks for less on a Quest: ' + JSON.stringify(l));
    await fp.evaluate(() => localStorage.removeItem('xrSteps'));
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await step('sharp text: AR asks for layers with depth sensing (text-optimized); a browser whose binding refuses quad layers gets three.js\'s own layer, the reason on the Settings tab', async () => {
    const bad = [];
    await open('airports&sharp=text');
    await start('immersive-ar');
    let r = await state();
    if (!r.feats[0].includes('layers') || !r.feats[0].includes('depth-sensing') || r.st.shown !== 2 || r.layers[0].q !== 'text-optimized') bad.push('AR: ' + JSON.stringify([r.feats[0], r.st]));
    await end();
    await open('airports&sharp=layer', true);
    await start();
    r = await state(200);
    if (r.urs[0] !== 'baseLayer' || !r.rawBase || r.st.live || !/no quad layers/.test(r.st.err) || r.blend.some(b => b[0] !== 1)) bad.push('refused: ' + JSON.stringify([r.urs, r.st, r.blend]));
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  // (v399, the bench's switch engine.strips, the Cloud Forest test scene, plan row CF) a chapter's change in the session,
  // the story paused and both layers written long ago (their gap passed): the main card's whole paint is put off a frame
  // (P.stw), then sent in 4 strips, one a frame (P.stq), the last stamping its frame (P.stf); neither layer is written from
  // the put-off frame through the last strip's (the foot's held with the main card's), both the frame after, the main
  // layer holding the new card. Then another chapter, and the switch set to 0 (a stand-in HOST.bench.ab, read each tick)
  // after the second strip: the card goes whole at once (its texture's version) and the layer is written in that frame or
  // the next. A gate dropped, reversed or never let go turns this red
  await step('sharp text: a chapter\'s card in strips (engine.strips, v399): no layer write from the put-off frame through the last strip\'s, the main\'s and the foot\'s both the frame after; the switch at 0 mid-strips lets the write go at once', async () => {
    const bad = [];
    await open('airports&sharp=layer');
    await start();
    const r = await fp.evaluate(async () => {
      const F = window.__fp, S = window.__sh, pk = x => HOST.cur.peek(x), B0 = HOST.bench, AB = { 'engine.strips': 1 }, t00 = performance.now();
      HOST.bench = Object.assign(Object.create(B0 || null), { ab: (n, d) => (n in AB ? AB[n] : B0 && B0.ab ? B0.ab(n, d) : d) });
      try {
        const sp = HOST.cur.panels(), M = sp.main, Ft = sp.foot, LM = S.layers.find(L => L.init.h === 1200), LF = S.layers.find(L => L.init.h === 176);
        if (!M || !Ft || !LM || !LF) return { err: 'no panels or layers' };
        pk("(APP.mode === 'story' || APP.enterStory(0), APP.playing = false, 1)");
        // frames until nothing is painted or written for longer than the layers' gap (100 ms, or 20 times a write's mean)
        const quiet = async () => {
          const g = Math.max(100, HOST.xr.sharpState().ms * 20) + 300; let w = '', t = performance.now();
          while (performance.now() - t < g && performance.now() - t00 < 60000) {
            const k = [LM.writes, LF.writes, M.nd || 0, Ft.nd || 0].join();
            if (k !== w) { w = k; t = performance.now(); }
            F.step(1); await new Promise(res => setTimeout(res, 4));
          }
        };
        const snap = () => ({ wm: LM.writes, wf: LF.writes, stw: !!M.stw, fstw: !!Ft.stw, stq: M.stq ? M.stq.i : -1, ss: M.stripSends || 0, sp: M.stripsPut || 0, nd: M.nd || 0, fnd: Ft.nd || 0, ver: M.tex.version });
        const next = () => { const i = +pk('CH.indexOf(curCh)'), n = +pk('CH.length'); return i + 1 < n ? i + 1 : i - 1; };
        // (frames a few ms apart, as the panels' 60 ms throttle counts real time, until the card's strips are done or stopped
        // and 4 frames more, 150 at most)
        const run = async (X, x0, fn) => { for (let k = 0, end = -1; k < 150 && (end < 0 || k <= end + 4); k++) { F.step(1); X.push(snap()); if (end < 0 && fn(k, X[k], x0)) end = k; await new Promise(res => setTimeout(res, 4)); } };
        // 1: the switch at 1, a chapter's change
        await quiet();
        const j = next(), a0 = snap(), A = [];
        pk('APP.seek(CH[' + j + '].na + 2)');
        await run(A, a0, (k, x) => x.ss > a0.ss && x.stq < 0);
        const d1 = S.layerDiff(0);
        // 2: another chapter, the switch set to 0 after the second strip
        await quiet();
        const j2 = next(), b0 = snap(), B = []; let at = -1;
        pk('APP.seek(CH[' + j2 + '].na + 2)');
        await run(B, b0, (k, x) => { if (at < 0 && x.stq === 2) { at = k; AB['engine.strips'] = 0; } return at >= 0 && k > at; });
        return { a0, A, d1, b0, B, at, ch: [j, j2] };
      } finally { if (B0 === undefined) delete HOST.bench; else HOST.bench = B0; }
    });
    if (r.err) bad.push(r.err);
    else {
      const A = r.A, a0 = r.a0, p = A.findIndex(x => x.sp > a0.sp), e = A.findIndex((x, k) => k > p && x.stq < 0 && x.ss > a0.ss);
      const wm = A.findIndex(x => x.wm > a0.wm), wf = A.findIndex(x => x.wf > a0.wf), fp = A.findIndex(x => x.fnd > a0.fnd);
      const line = A.map((x, k) => k + ':' + [x.stw ? 'w' : '', x.stq >= 0 ? 'q' + x.stq : '', x.ss - a0.ss, x.wm - a0.wm, x.wf - a0.wf].join('/')).join(' ');
      if (p < 0 || !A[p].stw) bad.push('no whole paint put off at the chapter\'s change (chapter ' + r.ch[0] + '): ' + line);
      else if (e < 0 || A[e].ss - a0.ss !== 4 || e - p !== 4) bad.push('not 4 strips, one a frame, from the frame after the put-off: ' + line);
      else {
        if (wm !== e + 1) bad.push('the main layer written in frame ' + wm + ', not the frame after the last strip (' + (e + 1) + '; put off in ' + p + '): ' + line);
        // (the foot's own throttle may bring its paint after the main card's last strip: then its write follows its own paint)
        if (fp < 0) bad.push('the foot not painted at the chapter\'s change: ' + line);
        else if (fp <= e ? wf !== e + 1 : wf < fp) bad.push('the foot\'s layer written in frame ' + wf + ' (painted in ' + fp + '), not with the main\'s (' + (e + 1) + '): ' + line);
        if (!(r.d1.mean <= 2)) bad.push('the main layer after the strips: ' + JSON.stringify(r.d1));
      }
      const B = r.B, b0 = r.b0, at = r.at, wb = B.findIndex(x => x.wm > b0.wm);
      const lineB = B.map((x, k) => k + ':' + [x.stw ? 'w' : '', x.stq >= 0 ? 'q' + x.stq : '', x.ss - b0.ss, x.wm - b0.wm, x.ver - b0.ver].join('/')).join(' ');
      if (at < 0) bad.push('no strips to stop (chapter ' + r.ch[1] + '): ' + lineB);
      else {
        if (wb >= 0 && wb <= at) bad.push('the main layer written mid-strips, frame ' + wb + ': ' + lineB);
        if (B[at + 1].stq >= 0 || B[at + 1].ver === B[at].ver) bad.push('the switch at 0 did not send the card whole at once: ' + lineB);
        if (wb < 0 || wb > at + 2) bad.push('the switch at 0: the layer not written within two frames (' + wb + ', switched after ' + at + '): ' + lineB);
      }
    }
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  // (v401, the bench's switch engine.split, the Cloud Forest test scene, plan row CF, 21 December 2026) a chapter's change
  // in the session, the story paused and both layers written long ago (their gap passed), engine.strips at 0: with the
  // switch at 1 each card's whole paint sends nothing in its own frame (its texture's version unchanged and the texture
  // current, so the render had nothing to upload; P.upw pending; the frame stamped, P.stf) and is sent at the next frame's
  // look, before the render (initTexture on it, the version one on, the texture current, that frame stamped); neither layer
  // is written in either frame: the main's the frame after its send, the foot's the first frame after its own send that the
  // main card does not hold, the main layer then holding the new card. Then another chapter with the switch at 0 (a
  // stand-in HOST.bench.ab, read each tick): each card sent in its paint's own frame and its layer written there, as before
  // v401. A send in the paint's frame, a send never made, one made inside the render or a gate never let go turns this red
  await step('sharp text: a chapter\'s card painted in one frame and sent the next (engine.split, v401): no upload in the paint\'s frame, initTexture at the next look, neither layer written until the frame after the send; the switch at 0 sends and writes in the paint\'s frame, as before', async () => {
    const bad = [];
    await open('airports&sharp=layer');
    await start();
    const r = await fp.evaluate(async () => {
      const F = window.__fp, S = window.__sh, pk = x => HOST.cur.peek(x), B0 = HOST.bench, AB = { 'engine.split': 1, 'engine.strips': 0 }, t00 = performance.now();
      HOST.bench = Object.assign(Object.create(B0 || null), { ab: (n, d) => (n in AB ? AB[n] : B0 && B0.ab ? B0.ab(n, d) : d) });
      const R = HOST.renderer, it0 = R.initTexture, its = new Map();
      try {
        const sp = HOST.cur.panels(), M = sp.main, Ft = sp.foot, LM = S.layers.find(L => L.init.h === 1200), LF = S.layers.find(L => L.init.h === 176);
        if (!M || !Ft || !LM || !LF) return { err: 'no panels or layers' };
        // (initTexture on either card counted, then passed on; put back by assignment after: never delete, r187's is the renderer's own)
        R.initTexture = function (t) { if (t === M.tex || t === Ft.tex) its.set(t, (its.get(t) || 0) + 1); return it0.apply(this, arguments); };
        pk("(APP.mode === 'story' || APP.enterStory(0), APP.playing = false, 1)");
        // frames until nothing is painted, sent or written for longer than the layers' gap (100 ms, or 20 times a write's mean)
        const quiet = async () => {
          const g = Math.max(100, HOST.xr.sharpState().ms * 20) + 300; let w = '', t = performance.now();
          while (performance.now() - t < g && performance.now() - t00 < 60000) {
            const k = [LM.writes, LF.writes, M.nd || 0, Ft.nd || 0, M.tex.version, Ft.tex.version].join();
            if (k !== w) { w = k; t = performance.now(); }
            F.step(1); await new Promise(res => setTimeout(res, 4));
          }
        };
        const cur = T => { const q = R.properties.get(T); return !!(q && q.__webglTexture && q.__version === T.version); };
        const one = (P, xf) => ({ nd: P.nd || 0, v: P.tex.version, up: !!P.upw, cur: cur(P.tex), stf: !!P.stf && P.stf === xf, it: its.get(P.tex) || 0 });
        const snap = () => { const xf = pk('XR.xf'); return { wm: LM.writes, wf: LF.writes, m: one(M, xf), f: one(Ft, xf) }; };
        const next = () => { const i = +pk('CH.indexOf(curCh)'), n = +pk('CH.length'); return i + 1 < n ? i + 1 : i - 1; };
        // (frames a few ms apart, as the panels' 60 ms throttle counts real time, until both layers are written and 4 frames
        // more, 150 at most)
        const run = async (X, x0) => { for (let k = 0, end = -1; k < 150 && (end < 0 || k <= end + 4); k++) { F.step(1); X.push(snap()); if (end < 0 && X[k].wm > x0.wm && X[k].wf > x0.wf) end = k; await new Promise(res => setTimeout(res, 4)); } };
        // 1: the switch at 1, a chapter's change
        await quiet();
        const j = next(), a0 = snap(), A = [];
        pk('APP.seek(CH[' + j + '].na + 2)');
        await run(A, a0);
        const d1 = S.layerDiff(S.layers.indexOf(LM));
        // 2: another chapter, the switch at 0
        AB['engine.split'] = 0;
        await quiet();
        const j2 = next(), b0 = snap(), B = [];
        pk('APP.seek(CH[' + j2 + '].na + 2)');
        await run(B, b0);
        return { a0, A, d1, b0, B, ch: [j, j2] };
      } finally { R.initTexture = it0; if (B0 === undefined) delete HOST.bench; else HOST.bench = B0; }
    });
    if (r.err) bad.push(r.err);
    else {
      const line = (X, x0) => X.map((x, k) => k + ':' + ['m', 'f'].map(c => [x[c].nd - x0[c].nd, x[c].v - x0[c].v, x[c].up ? 'u' : '', x[c].cur ? '' : 'x', x[c].stf ? 's' : '', x[c].it - x0[c].it].join('/')).join(',') + ',' + (x.wm - x0.wm) + '/' + (x.wf - x0.wf)).join(' ');
      // (1) the switch at 1
      const A = r.A, a0 = r.a0, lA = line(A, a0), ws = { m: A.findIndex(x => x.wm > a0.wm), f: A.findIndex(x => x.wf > a0.wf) }, at = {};
      for (const c of ['m', 'f']) {
        const p = at[c] = A.findIndex(x => x[c].nd > a0[c].nd), x = A[p], y = A[p + 1], z = A[p + 2], n = c === 'm' ? 'the main card' : 'the foot';
        if (p < 0 || !y) { bad.push(n + ' not painted at the chapter\'s change (chapter ' + r.ch[0] + '): ' + lA); continue; }
        if (x[c].v !== a0[c].v || !x[c].cur || !x[c].up || !x[c].stf) bad.push(n + ': sent in its paint\'s frame ' + p + ', or not pending and stamped: ' + lA);
        if (y[c].v !== a0[c].v + 1 || !y[c].cur || y[c].up || !y[c].stf || y[c].it <= x[c].it) bad.push(n + ': not sent by initTexture at the next frame\'s look (' + (p + 1) + ') and stamped: ' + lA);
        if (z && z[c].stf) bad.push(n + ': still stamped two frames after its paint: ' + lA);
      }
      if (at.m >= 0 && ws.m !== at.m + 2) bad.push('the main layer written in frame ' + ws.m + ', not the frame after its send (' + (at.m + 2) + '; painted in ' + at.m + '): ' + lA);
      if (at.m >= 0 && at.f >= 0) {
        let k = at.f + 2;
        while (A[k] && A[k].m.stf) k++;   // (the foot's layer held while the main card's is: its frames stamped)
        if (ws.f !== k) bad.push('the foot\'s layer written in frame ' + ws.f + ', not ' + k + ' (the foot painted in ' + at.f + ', the main card in ' + at.m + '): ' + lA);
      }
      if (!(r.d1.mean <= 2)) bad.push('the main layer after the send: ' + JSON.stringify(r.d1));
      // (2) the switch at 0: as before v401
      const B = r.B, b0 = r.b0, lB = line(B, b0), wb = { m: B.findIndex(x => x.wm > b0.wm), f: B.findIndex(x => x.wf > b0.wf) };
      for (const c of ['m', 'f']) {
        const p = B.findIndex(x => x[c].nd > b0[c].nd), x = B[p], n = c === 'm' ? 'the main card' : 'the foot';
        if (p < 0) { bad.push('the switch at 0: ' + n + ' not painted at the chapter\'s change (chapter ' + r.ch[1] + '): ' + lB); continue; }
        if (x[c].v !== b0[c].v + 1 || !x[c].cur || x[c].up || x[c].it !== b0[c].it) bad.push('the switch at 0: ' + n + ' not sent in its paint\'s frame ' + p + ' inside the render: ' + lB);
        if (wb[c] !== p) bad.push('the switch at 0: ' + n + '\'s layer written in frame ' + wb[c] + ', not its paint\'s (' + p + '): ' + lB);
      }
    }
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  // (the review of v401, the Cloud Forest test scene, plan row CF, 21 December 2026: a send left pending at the odd
  // moments; engine.split) each case starts from a send made pending by hand in the frame just drawn (P.upw and P.stf that
  // frame's XRFrame, as a whole paint of the card in a session leaves them), the story paused and quiet: (1) the switch
  // put to 0 and (2) engine.strips put to 1 before the next frame: the send still goes at that frame's look, by
  // initTexture, that frame stamped; (3) a forced paint while pending (panelTick(P, now, true), P.last emptied) sends the
  // card the old way at once (needsUpdate, nothing left pending), and the next frame calls no initTexture on it; (4) a
  // second whole paint in the send's frame is pending again and sent at the frame after; (5) an initTexture that throws
  // leaves the card to three.js's render in that frame (current after it, nothing pending, no page error); (6) the
  // session ending with a send pending forgets its last frame (XR.xf null, xrEnded), so a look outside the session sends
  // it. A pending send lost, never made, or moved below one of panelLook's early returns turns this red
  await step('sharp text: a card\'s send left pending at the odd moments (engine.split, v401): the switch put to 0, the strips put on, a forced paint, a second whole paint in the send\'s frame, an initTexture that throws, the session\'s end', async () => {
    const bad = [];
    await open('airports&sharp=layer');
    await start();
    const r = await fp.evaluate(async () => {
      const F = window.__fp, pk = x => HOST.cur.peek(x), B0 = HOST.bench, AB = { 'engine.split': 1, 'engine.strips': 0 }, t00 = performance.now(), out = {};
      HOST.bench = Object.assign(Object.create(B0 || null), { ab: (n, d) => (n in AB ? AB[n] : B0 && B0.ab ? B0.ab(n, d) : d) });
      const R = HOST.renderer, it0 = R.initTexture, its = new Map();
      let boom = null;
      try {
        const sp = HOST.cur.panels(), M = sp.main, Ft = sp.foot;
        if (!M || !Ft || M !== pk('XR.main') || Ft !== pk('XR.foot')) return { err: 'no panels' };
        // (initTexture on either card counted, then passed on, or thrown once for the card in boom; put back by assignment
        // after: never delete, r187's is the renderer's own)
        R.initTexture = function (t) {
          if (t === M.tex || t === Ft.tex) its.set(t, (its.get(t) || 0) + 1);
          if (boom && t === boom) { boom = null; throw new Error('a test\'s initTexture throw'); }
          return it0.apply(this, arguments);
        };
        pk("(APP.mode === 'story' || APP.enterStory(0), APP.playing = false, 1)");
        const tick = async () => { F.step(1); await new Promise(res => setTimeout(res, 4)); };
        // (frames until neither card is painted, sent or pending for 400 ms)
        const quiet = async () => {
          let w = '', t = performance.now();
          while (performance.now() - t < 400 && performance.now() - t00 < 60000) {
            const k = [M.nd || 0, Ft.nd || 0, M.tex.version, Ft.tex.version, !!M.upw, !!Ft.upw].join();
            if (k !== w) { w = k; t = performance.now(); }
            await tick();
          }
        };
        const cur = T => { const q = R.properties.get(T); return !!(q && q.__webglTexture && q.__version === T.version); };
        const one = P => { const xf = pk('XR.xf'); return { nd: P.nd || 0, v: P.tex.version, up: !!P.upw, cur: cur(P.tex), stf: !!P.stf && P.stf === xf, it: its.get(P.tex) || 0 }; };
        const pend = Ps => { const xf = pk('XR.xf'); for (const P of Ps) P.upw = P.stf = xf; return !!xf; };
        // (1), (2): a switch changed before the send's frame
        for (const [k, n, v] of [['c1', 'engine.split', 0], ['c2', 'engine.strips', 1]]) {
          await quiet();
          const ok = pend([M, Ft]), a = [one(M), one(Ft)], was = AB[n];
          AB[n] = v;
          try { await tick(); } finally { AB[n] = was; }
          out[k] = { ok, a, b: [one(M), one(Ft)] };
        }
        // (3) a forced paint while pending
        await quiet();
        { const ok = pend([M]), a = one(M);
          pk('(XR.main.last = null, panelTick(XR.main, performance.now(), true), 1)');
          const b = one(M);
          await tick();
          out.c3 = { ok, a, b, c: one(M) }; }
        // (4) a second whole paint in the send's frame
        await quiet();
        { const ok = pend([M]), a = one(M);
          await tick();
          const b = one(M);
          pk('(XR.main.last = null, XR.main.t = 0, panelTick(XR.main, performance.now()), 1)');
          const c = one(M);
          await tick();
          out.c4 = { ok, a, b, c, d: one(M) }; }
        // (5) an initTexture that throws
        await quiet();
        { const ok = pend([M]), a = one(M);
          boom = M.tex;
          await tick();
          out.c5 = { ok, a, b: one(M), thrown: boom === null }; boom = null; }
        // (6) the session's end with a send pending, then a look outside the session
        await quiet();
        { const ok = pend([M, Ft]), a = [one(M), one(Ft)];
          await HOST.session.end(); await F.runUntil(() => !HOST.session, 2000).catch(() => 0);
          const xf = pk('XR.xf'), ended = !HOST.session;
          pk('(panelTick(XR.main, performance.now()), panelTick(XR.foot, performance.now()), 1)');
          out.c6 = { ok, a, xf: xf === null ? null : typeof xf, ended, b: [one(M), one(Ft)] }; }
        return out;
      } finally { R.initTexture = it0; if (B0 === undefined) delete HOST.bench; else HOST.bench = B0; }
    });
    if (r.err) bad.push(r.err);
    else {
      const S = x => JSON.stringify(x);
      // (the send at the next frame's look: the version one on, current, nothing pending, that frame stamped, one initTexture)
      const sent = (a, b) => b.v === a.v + 1 && b.cur && !b.up && b.stf && b.it === a.it + 1;
      for (const [k, n] of [['c1', 'the switch put to 0'], ['c2', 'engine.strips put to 1']]) {
        const c = r[k];
        if (!c.ok) bad.push(n + ': no frame to make the send pending in');
        ['the main card', 'the foot'].forEach((w, i) => { if (!sent(c.a[i], c.b[i])) bad.push(n + ' while ' + w + '\'s send was pending: not sent at the next frame\'s look: ' + S([c.a[i], c.b[i]])); });
      }
      { const { ok, a, b, c } = r.c3;
        if (!ok || b.up || b.v !== a.v + 1 || b.nd !== a.nd + 1 || b.it !== a.it) bad.push('a forced paint while pending: not sent the old way at once (needsUpdate, nothing pending): ' + S([a, b]));
        if (c.up || c.v !== b.v || !c.cur || c.it !== a.it) bad.push('a forced paint while pending: the next frame sent it again or did not upload it in its render: ' + S([a, b, c])); }
      { const { ok, a, b, c, d } = r.c4;
        if (!ok || !sent(a, b)) bad.push('a second whole paint in the send\'s frame: the first send not made: ' + S([a, b]));
        if (!c.up || !c.stf || c.v !== b.v || c.nd !== b.nd + 1) bad.push('a second whole paint in the send\'s frame: not pending again: ' + S([b, c]));
        if (!sent(c, d)) bad.push('a second whole paint in the send\'s frame: not sent at the frame after: ' + S([c, d])); }
      { const { ok, a, b, thrown } = r.c5;
        if (!ok || !thrown || b.up || b.v !== a.v + 1 || !b.cur) bad.push('an initTexture that throws: the card not sent in that frame\'s render instead: ' + S({ thrown, a, b })); }
      { const { ok, a, xf, ended, b } = r.c6;
        if (!ok || !ended || xf !== null) bad.push('the session\'s end with a send pending: its last frame not forgotten (XR.xf ' + xf + ', ended ' + ended + ')');
        ['the main card', 'the foot'].forEach((w, i) => { if (b[i].up || b[i].v < a[i].v + 1 || b[i].it < a[i].it + 1) bad.push('the session\'s end with ' + w + '\'s send pending: a look outside the session did not send it: ' + S([a[i], b[i]])); }); }
    }
    await end();
    if (bad.length) errors.push(...bad.map(b => 'sharp text: ' + b));
  });
  await ctx.close();
});
// Away from every station (v136): a headset in a shared room that has walked into no circle (HOST.room.away) has its
// story hidden, paused and silent, and once it has been away a second (its fades done) the story's frame works nothing
// of it out: xrIdle, the same lines in every story and every page in STORY_EXTRA, right after xrBegin in frame. In a
// page of its own with a pretend VR headset driving the story's real frame function (three.js's ArrayCamera path), the
// shell's HOST.room.away and inRoom stubbed: a globe story, one built from sets and a live simulation
block('away idle', async () => {
  await step('away idle: every story and page keeps the away lines (xrIdle after xrBegin in frame)', async () => {
    const lines = ['function xrIdle(xr, dt) {', "  XR.awayT = kind ? (XR.awayT || 0) + dt : 0;", '  const idle = XR.awayT > 1;',
      '  if (idle !== (GL.world.updateMatrixWorld === _xrNoWalk)) {',
      '    if (idle) { GL.world.updateMatrixWorld = _xrNoWalk; if (XR.onIdle) XR.onIdle(); } else { delete GL.world.updateMatrixWorld; if (XR.onWake) XR.onWake(); }',
      '  if (cards) { const now = performance.now(); for (const P of XR.panels) panelTick(P, now); }',   // (v270: the cards are the shell's, drawn by xrHome at the end of xrBegin, before this; v145 to v269 the story's own loop here)
      '  audioSync(); GL.renderer.render(GL.scene, GL.camera); window.__frames = (window.__frames || 0) + 1;',
      'function xrWarm() {', '  if (xr) xrBegin(xrFrame, dt);\n  if (xrIdle(xr, dt)) return;'];
    // (the studio's own three, the same lines in its own words: it wakes to its walk's top, walkTop, not the story's; it puts
    // its looks back after the render, LOOKS.unhide; it times its frame, pT. v270 review: there since before v270)
    const OWN = { studio: { 4: '    if (idle) { GL.world.updateMatrixWorld = _xrNoWalk; if (XR.onIdle) XR.onIdle(); } else { GL.world.updateMatrixWorld = walkTop; if (XR.onWake) XR.onWake(); }',
      6: '  audioSync(); try { GL.renderer.render(GL.scene, GL.camera); } finally { LOOKS.unhide(); } window.__frames = (window.__frames || 0) + 1;',
      8: '  if (xr) { xrBegin(xrFrame, dt); q = pT(); }\n  if (xrIdle(xr, dt)) {' } };
    const linesOf = k => lines.map((l, i) => (OWN[k] && OWN[k][i]) || l);
    await progIn(page);   // (in the program the shell runs)
    const miss = await page.evaluate(async keys => (await Promise.all(keys.map(async ([k, lines]) => { const t = await window.__prog(k); const m = lines.filter(l => !t.includes(l)); return m.length ? k + ': ' + m.length : ''; }))).filter(Boolean),
      [...STORY_KEYS, ...EXTRA].map(k => [k, linesOf(k)]));
    if (miss.length) errors.push('away idle: the away lines are missing in ' + miss.join(', '));
  });
  const ap = await browser.newPage({ viewport: { width: 480, height: 300 } });
  ap.on('pageerror', e => errors.push('away idle: ' + (e.stack || e.message)));
  ap.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('away idle: ' + m.text()); });
  for (const key of ['airports', 'qubits', 'flock']) await step(`away idle: ${key}: away a second, its frame only renders; back, it goes on`, async () => {
    await ap.goto('about:blank');
    await ap.goto(base + 'index.html#' + key);
    await ap.waitForFunction(k => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done === true && !!XR.panelGroup'), key, { timeout: 90000 });
    const bad = await ap.evaluate(async key => {
      const out = [], V3 = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion, r = HOST.renderer, xr = r.xr, P = s => HOST.cur.peek(s);
      const W = { t: 5000, raf: [] }, sp = name => ({ name, addEventListener() {}, removeEventListener() {} }), REF = sp('local');
      // (the head and the hands in the seat's frame, put where the headset has them by the seat, window.__xrSeat)
      const at = (x, y, z) => new M4().fromArray(window.__xrSeat.m(new M4().makeTranslation(x, y, z).elements));
      const pose = m => { const p = new V3(), q = new Q(); m.decompose(p, q, new V3()); return { transform: { position: { x: p.x, y: p.y, z: p.z, w: 1 }, orientation: { x: q.x, y: q.y, z: q.z, w: q.w }, matrix: Float32Array.from(m.elements) }, views: [], emulatedPosition: false }; };
      const pad = () => ({ axes: [0, 0, 0, 0], buttons: [0, 1, 2, 3, 4, 5].map(() => ({ pressed: false, touched: false, value: 0 })), hapticActuators: [] });
      const L = { handedness: 'left', targetRayMode: 'tracked-pointer', targetRaySpace: sp('L'), gripSpace: sp('Lg'), gamepad: pad() }, R = { handedness: 'right', targetRayMode: 'tracked-pointer', targetRaySpace: sp('R'), gripSpace: sp('Rg'), gamepad: pad() };
      const real = new Map([[L.targetRaySpace, at(-0.2, 1.1, -0.3)], [L.gripSpace, at(-0.2, 1.1, -0.3)], [R.targetRaySpace, at(0.2, 1.1, -0.3)], [R.gripSpace, at(0.2, 1.1, -0.3)]]);
      const frameOf = () => ({ getViewerPose: s => (s === REF ? pose(at(0, 1.6, 0)) : null), getPose: (s, b) => (b === REF && real.has(s) ? pose(real.get(s)) : null), getJointPose: () => null });
      const S = { visibilityState: 'visible', renderState: {}, environmentBlendMode: 'opaque', enabledFeatures: [], inputSources: [L, R], addEventListener() {}, removeEventListener() {}, requestAnimationFrame: cb => W.raf.push(cb) };
      const cw = r.domElement.width, ch = r.domElement.height, cams = [0, 1].map(i => { const c = new THREE.PerspectiveCamera(); c.viewport = new THREE.Vector4(i * cw / 2, 0, cw / 2, ch); return c; }), ac = new THREE.ArrayCamera(cams);
      const keep = { ref: xr.getReferenceSpace, cam: xr.getCamera, render: r.render, away: HOST.room.away, inRoom: HOST.room.inRoom, cards: HOST.room.cards };
      let renders = 0, ups = 0, sets = 0, rc = null;
      try {
        r.setAnimationLoop(null);
        xr.getReferenceSpace = () => REF; xr.isPresenting = true;
        // (the eyes take the pose of the camera drawn with: r128's render hands it to getCamera(camera); r187's poses it in
        // updateCamera(camera), which does nothing with no session of its own, as here, and then calls getCamera() with none,
        // so the fake takes the camera the render was called with, rc)
        xr.getCamera = cam => { cam = cam || rc; if (!cam) return ac; cam.updateMatrixWorld(); for (const c of [ac, ...cams]) { c.matrixWorld.copy(cam.matrixWorld); c.matrixWorldInverse.copy(cam.matrixWorldInverse); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); } return ac; };
        HOST.session = S; HOST.mode = 'immersive-vr';
        window.__away = false; window.__oi = 0; window.__ow = 0;
        HOST.room.away = () => window.__away; HOST.room.inRoom = () => true; window.__cards = false; HOST.room.cards = () => window.__cards;
        P('(XR.session = HOST.session, XR.mode = "immersive-vr", xrEnterScene(), XR.stories = false, XR.inStory = true, APP.mode !== "explore" && APP.enterExplore(), 0)');
        r.render = function (a, b) { renders++; const was = rc; rc = b; try { return keep.render.call(this, a, b); } finally { rc = was; } };
        window.__xu = 0; P('(xrUpdate = (o => function (S) { window.__xu++; return o(S); })(xrUpdate), 0)');
        P('(XR.onIdle = () => { window.__oi++; }, XR.onWake = () => { window.__ow++; }, 0)');   // (v137: the hooks the studio uses)
        const SETS = P('typeof GL.sets === "object" ? GL.sets : null');
        if (SETS) for (const k in SETS) { const s = SETS[k], u = s.update; s.update = function () { sets++; return u.apply(this, arguments); }; }
        const fr = P('frame');
        const run = (n, ms) => { for (let i = 0; i < n; i++) { W.t += ms; const f = frameOf(); for (const cb of W.raf.splice(0)) cb(W.t, f); fr(W.t, f); } };
        const birds = () => (key === 'flock' ? Array.from(GL_SETS().flock.state().P.slice(0, 30)) : null), GL_SETS = () => P('GL.sets');
        const moved = (a, b) => a && b && a.some((v, i) => Math.abs(v - b[i]) > 1e-4);
        const own = () => Object.prototype.hasOwnProperty.call(P('GL.world'), 'updateMatrixWorld');
        // at a station: the story's frame does all of it
        run(3, 33);
        const b0 = birds(), xu0 = window.__xu;
        run(3, 33);
        if (window.__xu - xu0 !== 3 || !P('GL.world.visible') || own()) out.push('at a station: not a full frame each time ' + JSON.stringify({ xu: window.__xu - xu0, vis: P('GL.world.visible'), own: own() }));
        if (key === 'flock' && !moved(b0, birds())) out.push('at a station: the birds did not fly');
        // away: a second of full frames (its fades), hidden
        window.__away = true;
        const xu1 = window.__xu; run(9, 100);
        if (window.__xu - xu1 !== 9 || P('GL.world.visible') || own() || P('XR.main.mesh.visible')) out.push('away, its first second: not hidden with full frames ' + JSON.stringify({ xu: window.__xu - xu1, vis: P('GL.world.visible'), own: own() }));
        // then nothing but the render
        run(2, 100);
        const xu2 = window.__xu, r2 = renders, s2 = sets, b2 = birds(), f2 = window.__frames;
        run(6, 100);
        if (window.__xu !== xu2 || sets !== s2 || renders - r2 !== 6 || window.__frames - f2 !== 6) out.push('away: the frame did more than render ' + JSON.stringify({ xrUpdate: window.__xu - xu2, sets: sets - s2, renders: renders - r2, frames: window.__frames - f2 }));
        if (!own() || !(P('XR.awayT') > 1)) out.push('away: GL.world\'s matrices still walked, or not idle ' + JSON.stringify({ own: own(), awayT: P('XR.awayT') }));
        const w = P('GL.world'), before = w.matrixWorld.elements.slice(); w.position.x += 5; P('GL.scene').updateMatrixWorld(true); const after = w.matrixWorld.elements.slice(); w.position.x -= 5;
        if (before.join() !== after.join()) out.push('away: three.js still walked GL.world\'s matrices');
        if (key === 'flock' && moved(b2, birds())) out.push('away: the birds flew on (their simulation ran)');
        if (window.__oi !== 1 || window.__ow !== 0) out.push('away: XR.onIdle once as idling began, XR.onWake not yet ' + JSON.stringify({ oi: window.__oi, ow: window.__ow }));
        // back at a station: the first frame is a full one, the world shown and walked again, the simulation going on
        window.__away = false;
        const xu3 = window.__xu, s3 = sets;
        run(1, 33);
        if (window.__xu - xu3 !== 1 || own() || !P('GL.world.visible') || P('XR.awayT') !== 0 || (SETS && sets === s3)) out.push('back: its first frame not a full one ' + JSON.stringify({ xu: window.__xu - xu3, own: own(), vis: P('GL.world.visible'), sets: sets - s3 }));
        if (window.__ow !== 1) out.push('back: XR.onWake once ' + window.__ow);
        run(4, 33);
        if (key === 'flock') { const b4 = birds(); if (!moved(b2, b4) || !b4.every(Number.isFinite)) out.push('back: the birds did not fly on'); }
        // behind the Stories screen (v137): a second of full frames (the story hidden, the cards drawn, two first draws a frame at most),
        // then only the cards go on: no xrUpdate, no set, a render a frame; a card whose signature changes still draws; leaving it, a full frame.
        // (v270, T-5) the cards are the shell's (HOST.home's, hosted: xrHome at the end of xrBegin, which runs before xrIdle returns)
        const LD = () => HOST.home.parts().land, nd = () => LD().reduce((a, p) => a + (p.nd | 0), 0), wait = ms => new Promise(r => setTimeout(r, ms));
        if (HOST.home.state().mode !== 'hosted') out.push('the story does not host the shell\'s Stories screen (xrHome): ' + HOST.home.state().mode);
        window.__cards = true;   // (an All stories circle's cards: the shell's HOST.room.cards, which xrBegin turns into the Stories screen)
        const xu5 = window.__xu; run(1, 100);
        if (nd() > 3) out.push('cards: more than two first draws (and the header) in the first frame ' + nd());
        run(9, 100);
        if (window.__xu - xu5 !== 10 || P('GL.world.visible') || own() || !LD()[1].mesh.visible || nd() < LD().length || HOST.home.cards().some(c => !c.visible)) out.push('cards, their first second: not hidden with full frames and every card drawn ' + JSON.stringify({ xu: window.__xu - xu5, vis: P('GL.world.visible'), own: own(), drawn: nd(), cards: LD().length }));
        run(2, 100);
        const xu6 = window.__xu, r6 = renders, s6 = sets, f6 = window.__frames, n6 = nd();
        run(6, 100);
        if (window.__xu !== xu6 || sets !== s6 || renders - r6 !== 6 || window.__frames - f6 !== 6) out.push('cards: the frame did more than render ' + JSON.stringify({ xrUpdate: window.__xu - xu6, sets: sets - s6, renders: renders - r6, frames: window.__frames - f6 }));
        if (!own() || !(P('XR.awayT') > 1) || window.__oi !== 2) out.push('cards: not idle, or XR.onIdle not called again ' + JSON.stringify({ own: own(), awayT: P('XR.awayT'), oi: window.__oi }));
        if (nd() !== n6) out.push('cards: a card drew with nothing changed');
        P('(XR.inStory = true, 0)'); await wait(90); run(2, 100);   // (the card of this story: its signature carries inStory)
        if (LD().some(p => p.nd > 1) !== true || window.__xu !== xu6) out.push('cards: the card did not draw again while idle ' + JSON.stringify({ nd: nd(), n6, xu: window.__xu - xu6 }));
        window.__cards = false;
        const xu7 = window.__xu; run(1, 33);
        if (window.__xu - xu7 !== 1 || own() || !P('GL.world.visible') || P('XR.awayT') !== 0 || window.__ow !== 2) out.push('cards, left: the first frame not a full one ' + JSON.stringify({ xu: window.__xu - xu7, own: own(), vis: P('GL.world.visible'), ow: window.__ow }));
        run(2, 33);
        // a session that ends while idle: the walk comes back too
        window.__away = true; run(14, 100);
        if (!own()) out.push('away again: not idle');
        xr.isPresenting = false; run(1, 33);
        if (own()) out.push('the session ended while idle: GL.world\'s walk not given back');
      } catch (e) { out.push('threw: ' + (e.stack || e.message)); } finally {
        xr.getReferenceSpace = keep.ref; xr.getCamera = keep.cam; xr.isPresenting = false; r.render = keep.render; HOST.room.away = keep.away; HOST.room.inRoom = keep.inRoom; HOST.room.cards = keep.cards; HOST.session = null;
      }
      return out;
    }, key);
    if (bad.length) errors.push(...bad.map(b => `away idle: ${key}: ${b}`));
  });
  await ap.close();
});
// What goes to the graphics card (v136): the instance pools of the tissue topology, qubits and mutation stories send
// only what changed, so a paused story sends no buffer at all (the tower re-sent 630 KB a frame); the robots' cleaned
// floor goes as the boxes of its trails (texSubImage2D through copyTextureToTexture), not the whole map. In a page of
// its own, WebGL2's calls counted
block('uploads', async () => {
  const up = await browser.newPage({ viewport: { width: 480, height: 300 } });
  up.on('pageerror', e => errors.push('uploads: ' + (e.stack || e.message)));
  up.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push('uploads: ' + m.text()); });
  await up.addInitScript(() => {
    const G = window.__gl = { buf: 0, bufB: 0, tex: 0, texB: 0, sub: 0 }, P = WebGL2RenderingContext.prototype;
    const wrap = (n, f) => { const o = P[n]; P[n] = function () { f.apply(this, arguments); return o.apply(this, arguments); }; };
    wrap('bufferSubData', function () { G.buf++; const d = arguments[2]; G.bufB += (d && d.byteLength) || 0; });
    wrap('texImage2D', function () { G.tex++; const d = arguments[arguments.length - 1]; G.texB += (d && d.byteLength) || 0; });
    wrap('texSubImage2D', function () { G.sub++; });
  });
  const openUp = async (key, hash) => {
    await up.goto('about:blank');
    await up.goto(base + 'index.html#' + key + hash);
    await up.waitForFunction(k => typeof HOST !== 'undefined' && HOST.curKey === k && HOST.cur && HOST.cur.peek('typeof LOAD !== "undefined" && LOAD.done === true'), key, { timeout: 90000 });
    await up.waitForTimeout(2500);
  };
  // n frames of the page's own loop: the counts over them
  const over = n => up.evaluate(async n => {
    const G = window.__gl, g0 = Object.assign({}, G), f0 = window.__frames || 0;
    const t0 = performance.now(); while ((window.__frames || 0) - f0 < n && performance.now() - t0 < 20000) await new Promise(r => setTimeout(r, 50));
    const d = {}; for (const k in G) d[k] = G[k] - g0[k]; d.frames = (window.__frames || 0) - f0; return d;
  }, n);
  for (const [key, t] of [['topo', 212], ['qubits', 267], ['mutation', 253]]) await step(`uploads: ${key}, paused at ${t} s, sends no buffer`, async () => {
    await openUp(key, '&t=' + t);
    const d = await over(6);
    if (d.frames < 6 || d.buf) errors.push(`uploads: ${key} paused at ${t} s: ${d.buf} buffer uploads (${d.bufB} bytes) in ${d.frames} frames`);
    // playing on: what moves goes, and the frames still differ
    await up.evaluate(() => HOST.cur.peek('(APP.playing = true, 0)'));
    const p = await over(6);
    await up.evaluate(() => HOST.cur.peek('(APP.playing = false, 0)'));
    if (p.frames < 6) errors.push(`uploads: ${key} playing: only ${p.frames} frames`);
  });
  await step('uploads: the robots\' cleaned floor goes as the boxes of its trails, not the whole map', async () => {
    await openUp('robots', '&explore&robots=12');
    const r = await up.evaluate(async () => {
      const R = HOST.renderer, c = R.copyTextureToTexture, out = { copies: 0, px: 0, big: 0 };
      R.copyTextureToTexture = function (p, s, d, l) { out.copies++; out.px += s.image.width * s.image.height; return c.call(this, p, s, d, l); };
      const G = window.__gl, t0 = G.tex, b0 = G.texB, f0 = window.__frames || 0, w0 = performance.now();
      while (performance.now() - w0 < 4000 || (window.__frames || 0) - f0 < 8) await new Promise(r => setTimeout(r, 50));
      R.copyTextureToTexture = c;
      out.frames = (window.__frames || 0) - f0; out.texB = G.texB - b0; out.tex = G.tex - t0;
      return out;
    });
    if (!(r.copies > 0) || r.texB > 300000 || r.px > 60000 * Math.max(1, r.copies)) errors.push('uploads: the robots\' floor: ' + JSON.stringify(r));
  });
  await up.close();
});
