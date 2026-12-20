// The room test's round storyvRound (--storyv): what it checks, docs/agents/testing.md ("Shared rooms").
import { base, browser, check, def, errors, open, peek, ready, sleep, stateOf, until, writer } from './head.mjs';
import { STORIES } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, walk, xrInstall } from './kit.mjs';

// ---- A story's state version (plan row SF, FORMAT networks-79; --storyv runs only this; the owner, 16 December 2026, chose
// "Story state without FORMAT"): a story package changes on its own, so two devices on one shell may hold two copies of a
// story. Two pages follow one airports station in explore mode (an effect plays between them; the second modularity
// review's row 7: one of another copy's version is dropped, said once); B then stands for another copy of the story by its hooks
// (its state()'s v, as COLLAB_V would give it, and an apply that only counts). An older copy (no v: a story before COLLAB_V,
// as soil) never applies the room's newer state, sends nothing over it (its own change stays its own), is asked to reload
// (HOST.live's question) and says so in its log; back to the room's copy it shows the room's state at once and the question
// goes. A newer copy (v 2) sends its own over the room's older state; the page on the older copy then applies nothing of it
// and sends nothing over it in its turn; leaving the station, its question goes. Then for real (the review's): a pretend
// headset on this copy at a second station takes a view of its own copy's only (sv), sends its own with sv; a page whose
// airports main.js is rewritten on its way to COLLAB_V 2 writes its state there, and the headset applies none of it (its
// story's own apply neither), takes and sends no view, and is told.
async function storyvRound() {
  const K = 'airports', T = STORIES[K];
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code), sid = await A.evaluate(k => HOST.collab.add(k, { x: 0, z: -2, yaw: 0 }), K);
  const B = await open('#s=' + rc);
  await until(B, id => HOST.collab.status === 'open' && !!HOST.collab.station(id), sid, 20000);
  for (const p of [A, B]) await p.evaluate(i => HOST.collab.follow(i), sid);
  const rd = await ready(A, K, 120000) && await ready(B, K, 120000);
  await peek(A, 'APP.enterExplore()');
  const ex = await until(B, () => HOST.cur.peek('APP.mode') === 'explore', null, 8000);
  await sleep(800);
  const same = (p, s) => until(p, s => JSON.stringify(HOST.cur.collab.state()) === s, s, 6000);
  const roomX = p => p.evaluate(id => JSON.stringify(HOST.collab.val('st.' + id + '.x')), sid);
  const logOf = (p, ev) => p.evaluate(ev => window.__collabLog.filter(e => e.ev === ev), ev);
  const question = p => p.evaluate(() => HOST.live.question);
  await peek(A, T.change);
  const s1 = await stateOf(A), shared0 = await same(B, s1);
  check('story state version: two pages on one copy share the explore state (the baseline)', rd && ex && shared0 && JSON.parse(s1).v === 1, `${s1} / B ${await stateOf(B)}`);
  // (the second modularity review's row 7, plan row MR2) an effect carries its copy's state version (sv): a hook of the test's
  // own on each page's story (airports sends none), and on one copy an effect plays at the other page
  for (const p of [A, B]) await p.evaluate(() => { window.__fxIn = []; HOST.cur.collab.effect = (type, data) => { window.__fxIn.push(type + ' ' + JSON.stringify(data)); }; });
  const fxSend = async (p, n) => { for (let i = 0; i < n; i++) await p.evaluate(i => HOST.collab.effect('svTest', { i }), i); };
  const fxIn = p => p.evaluate(() => window.__fxIn.splice(0));
  await fxSend(A, 1);
  const fxSame = await until(B, () => window.__fxIn.length >= 1, null, 5000);
  check('effects: on one copy (v 1) an effect sent at the station plays at the other page', fxSame && JSON.stringify(await fxIn(B)) === JSON.stringify(['svTest {"i":0}']), JSON.stringify(await B.evaluate(() => window.__fxIn)));
  // B an older copy: its state without v (a story that states no COLLAB_V), its apply only counted
  await B.evaluate(() => { const h = HOST.cur.collab, st = h.state, ap = h.apply; window.__sv = { st, ap, applied: 0 };
    h.state = () => { const s = Object.assign({}, st()); delete s.v; return s; };
    h.apply = () => { window.__sv.applied++; }; });
  await peek(A, T.back);
  const s2 = await stateOf(A);
  await sleep(2500);
  const bOld = { applied: await B.evaluate(() => window.__sv.applied), log: (await logOf(B, 'story state: another copy')).map(e => e.was + ' ' + e.room + ' ' + e.mine), q: await question(B), room: await roomX(B) };
  check('story state version: a page on an older copy (no v) applies nothing of the room\'s newer state, says so in its log and is asked to reload',
    s2 !== s1 && bOld.applied === 0 && bOld.log.includes('older 1 0') && /newer in this room than on this device/.test(bOld.q) && bOld.room === s2, JSON.stringify(bOld));
  // (the review of row 7) an effect without sv, as a copy at version 0 sends it and as every copy of networks-v397 or older sends
  // every effect: B is at version 0 now, so its own go out without sv and A (version 1) drops them, said once; two sent raw
  // from A without sv, as such a copy would, play at B
  await fxIn(A); await fxIn(B);
  const aDrop0 = (await logOf(A, 'effects dropped')).length;
  await fxSend(B, 3);
  await A.evaluate(id => { const C = HOST.collab.internals(); for (let i = 0; i < 2; i++) C.ws.send(JSON.stringify({ t: 'fx', k: 'e.' + id, v: { type: 'svTest', data: { raw: i } } })); }, sid);
  const fx0In = await until(B, () => window.__fxIn.length >= 2, null, 5000);
  await sleep(1000);
  const fx0 = { a: await fxIn(A), b: await fxIn(B), aLog: (await logOf(A, 'effects dropped')).slice(aDrop0).map(e => `${e.why} ${e.theirs} ${e.mine}`) };
  check('effects: one without sv (from a copy at version 0, as networks-v397 and older send every effect) is dropped at a copy at version 1, said once however many come, and plays at a copy at version 0',
    fx0In && fx0.a.length === 0 && JSON.stringify(fx0.aLog) === '["older 0 1"]' && JSON.stringify(fx0.b) === JSON.stringify(['svTest {"raw":0}', 'svTest {"raw":1}']), JSON.stringify(fx0));
  // its own change stays its own
  await peek(B, T.change);
  await sleep(2000);
  const bSent = { room: await roomX(A), a: await stateOf(A), b: await B.evaluate(() => JSON.stringify(HOST.cur.collab.state())) };
  check('story state version: the older copy\'s own change sends nothing over the room\'s state', bSent.room === s2 && bSent.a === s2 && bSent.b !== s2, JSON.stringify(bSent));
  // back to the room's copy: the room's state shown at once, the question gone
  await B.evaluate(() => { const h = HOST.cur.collab; h.state = window.__sv.st; h.apply = window.__sv.ap; });
  const back = await same(B, s2);
  const bBack = { q: await question(B), log: (await logOf(B, 'story state: the same copy again')).length, room: await roomX(A) };
  check('story state version: the same copy again, the page shows the room\'s state at once and its question goes',
    back && bBack.q === '' && bBack.log >= 1 && bBack.room === s2, JSON.stringify(Object.assign(bBack, { b: await stateOf(B) })));
  // B a newer copy (v 2): its state goes out over the room's older one; A, now the older copy, applies none of it
  await B.evaluate(() => { const h = HOST.cur.collab, st = window.__sv.st; window.__sv.applied = 0;
    h.state = () => Object.assign({}, st(), { v: 2 });
    h.apply = () => { window.__sv.applied++; }; });
  const took = await until(A, id => { const v = HOST.collab.val('st.' + id + '.x'); return !!v && v.v === 2; }, sid, 6000);
  await sleep(1500);
  const aOld = { a: await stateOf(A), log: (await logOf(A, 'story state: another copy')).map(e => e.was + ' ' + e.room + ' ' + e.mine), q: await question(A), bLog: (await logOf(B, 'story state: another copy')).map(e => e.was + ' ' + e.room + ' ' + e.mine) };
  check('story state version: a newer copy (v 2) sends its own state over the room\'s older one; the page on the older copy applies none of it and is asked to reload',
    took && aOld.a === s2 && aOld.log.includes('older 2 1') && /newer in this room/.test(aOld.q) && aOld.bLog.includes('newer 1 2'), JSON.stringify(aOld));
  // effects between the two copies: B's (sv 2) dropped at A, A's (sv 1) dropped at B, three each, one log line each
  await fxIn(A); await fxIn(B);
  const aDrop1 = (await logOf(A, 'effects dropped')).length, bDrop1 = (await logOf(B, 'effects dropped')).length;
  await fxSend(B, 3); await fxSend(A, 3);
  await sleep(1500);
  const fxOff = { a: await fxIn(A), b: await fxIn(B), aLog: (await logOf(A, 'effects dropped')).slice(aDrop1).map(e => `${e.why} ${e.theirs} ${e.mine}`), bLog: (await logOf(B, 'effects dropped')).slice(bDrop1).map(e => `${e.why} ${e.theirs} ${e.mine}`),
    sent: await B.evaluate(() => (window.__collabLog || []).filter(e => e.ev === 'effect out').length) };
  check('effects: a copy of another state version plays none of the station\'s effects (a newer copy\'s at A, an older copy\'s at B), each said once in the log however many come',
    fxOff.a.length === 0 && fxOff.b.length === 0 && JSON.stringify(fxOff.aLog) === '["newer 2 1"]' && JSON.stringify(fxOff.bLog) === '["older 1 2"]' && fxOff.sent >= 3, JSON.stringify(fxOff));
  await peek(A, T.change);
  await sleep(2000);
  const aSent = JSON.parse(await roomX(B));
  check('story state version: the older copy\'s change then sends nothing over the newer state', aSent && aSent.v === 2 && JSON.stringify(aSent) !== await stateOf(A), JSON.stringify(aSent));
  // the station left while the question is up (A, the older copy there, stops following): the question goes with it
  await A.evaluate(() => HOST.collab.unfollow());
  const gone = await until(A, () => HOST.live.question === '', null, 4000), left = (await logOf(A, 'story state: left')).length;
  check('story state version: a page that leaves the station whose story state is a newer copy\'s loses its question there', gone && left >= 1, JSON.stringify({ q: await question(A), left }));
  await B.context().close().catch(() => {});
  // A true second copy, and the station's view (the review's): a pretend headset H on this copy (COLLAB_V 1) at a second airports
  // station with no state yet, in explore mode: a view of another copy (sv 2) is not taken, one of this copy's (sv 1) is, and
  // its own turn goes out with sv 1. Page V then loads airports with COLLAB_V 2 (its main.js rewritten on the way) and its real
  // state (v 2) becomes the station's: H applies none of it (nor does its story's own apply, handed it), turns no view for the
  // room, takes none, and is told
  const sid2 = await A.evaluate(k => HOST.collab.add(k, { x: 3, z: -2, yaw: 0 }), K);
  await until(A, () => !HOST.collab.internals().pending.size, null, 5000);
  const S2 = await A.evaluate(id => HOST.collab.stations().find(s => s.id === id), sid2);
  const H = await open('#s=' + rc, { width: 320, height: 200 });
  const W = writer(rc, 'sv' + Math.random().toString(36).slice(2, 7));
  let V = null;
  try {
    await until(H, id => HOST.collab.status === 'open' && !!HOST.collab.station(id), sid2, 20000);
    await ready(H, K);
    const aId = await A.evaluate(() => HOST.collab.id);
    await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
    await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
    await H.evaluate(() => { HOST.room.sharedAlign(true); HOST.collab.dialog(false); });
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 400);
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    await frames(H, 300);
    await walk(H, S2, K, 0, 150000);   // (its story already airports: walk's own answer says it switched too early)
    const inS = await until(H, id => { window.__xr.step(); const L = HOST.collab.live(); return !!L && L.id === id; }, sid2, 8000);
    await A.evaluate(id => HOST.collab.publish([['st.' + id + '.play', { mode: 'explore', t: 0, playing: false, at: Math.round(HOST.collab.now()) }]]), sid2);
    const expl = await until(H, () => { window.__xr.step(); return HOST.cur.peek('APP.mode') === 'explore' && !!HOST.cur.collab.view(); }, null, 15000);
    await W.open;
    await frames(H, 600);
    const hId = await H.evaluate(() => HOST.collab.id), kV = 'st.' + sid2 + '.view', kX2 = 'st.' + sid2 + '.x';
    const viewH = () => H.evaluate(() => JSON.stringify(HOST.cur.collab.view()));
    const turn = (v, d) => v.map((c, k) => (k ? c : Math.round((c + d) * 10) / 10));
    const v0 = JSON.parse(await viewH());
    W.set(kV, { v: turn(v0, 40), story: K, sv: 2 });
    await frames(H, 1500);
    const vOther = await viewH();
    W.set(kV, { v: turn(v0, 60), story: K, sv: 1 });
    const vSame = await until(H, v => { window.__xr.step(); return JSON.stringify(HOST.cur.collab.view()) === v; }, JSON.stringify(turn(v0, 60)), 8000);
    check('story state version: a pretend headset on this copy (1) takes no station view of another copy (sv 2) and takes one of its own (sv 1)',
      inS && expl && vOther === JSON.stringify(v0) && vSame, JSON.stringify({ inS, expl, v0, vOther, vSame, now: await viewH() }));
    const t1 = Date.now();
    await H.evaluate(v => HOST.cur.collab.setView(v), turn(v0, 90));
    await frames(H, 1500);
    const outs = W.sets.filter(s => s.by === hId && s.at >= t1).flatMap(s => s.batch.filter(p => p[0] === kV).map(p => p[1]));
    check('story state version: the headset\'s own turn of the view goes out with its copy\'s version (sv 1)', outs.length >= 1 && outs.every(o => o && o.sv === 1), JSON.stringify(outs.slice(-3)));
    // V: airports with COLLAB_V 2, for real
    const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, serviceWorkers: 'block' });
    await ctx.route(/\/packages\/airports\/main\.js(\?.*)?$/, async r => {
      const res = await r.fetch(), body = (await res.text()).replace(/\bconst COLLAB_V = 1\b/, 'const COLLAB_V = 2');
      await r.fulfill({ response: res, body });
    });
    V = await ctx.newPage();
    V.on('pageerror', e => errors.push(e.stack || e.message));
    await V.goto(base() + 'index.html#s=' + rc, { timeout: 90000 });
    await V.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    await until(V, id => HOST.collab.status === 'open' && !!HOST.collab.station(id), sid2, 20000);
    await V.evaluate(i => HOST.collab.follow(i), sid2);
    const vRd = await ready(V, K, 120000) && await until(V, () => HOST.cur.peek('APP.mode') === 'explore', null, 8000);
    const vV = await V.evaluate(() => [HOST.cur.peek('COLLAB_V'), HOST.cur.collab.state().v]);
    const hBefore = await stateOf(H), t2 = Date.now();
    await peek(V, T.change);
    const took2 = await until(A, ([k, s]) => { const v = HOST.collab.val(k); return !!v && v.v === 2 && JSON.stringify(v) !== s; }, [kX2, hBefore], 8000);
    await frames(H, 2500);
    const hRoom = await H.evaluate(k => HOST.collab.val(k), kX2);
    const hOwnApply = await H.evaluate(r => { const b = JSON.stringify(HOST.cur.collab.state()); try { HOST.cur.collab.apply(r); } catch (e) { return 'threw ' + e.message; } return JSON.stringify(HOST.cur.collab.state()) === b; }, hRoom);
    const hAfter = { st: await stateOf(H), log: (await logOf(H, 'story state: another copy')).map(e => e.was + ' ' + e.room + ' ' + e.mine), q: await question(H),
      wrote: W.sets.filter(s => s.by === hId && s.at >= t2).flatMap(s => s.batch.map(p => p[0])) };
    check('story state version: a real newer copy (COLLAB_V 2, V) writes its state over the station\'s; the headset on copy 1 applies none of it (nor does its story\'s own apply), writes nothing there and is told',
      vRd && vV[0] === 2 && vV[1] === 2 && took2 && hAfter.st === hBefore && hOwnApply === true && hAfter.log.includes('older 2 1') && /newer in this room/.test(hAfter.q) && !hAfter.wrote.includes(kX2),
      JSON.stringify({ vRd, vV, took2, hOwnApply, hAfter }));
    // the older headset now: a view of its own copy's is not taken either, and its own turn goes nowhere
    const vBefore = await viewH(), t3 = Date.now();
    W.set(kV, { v: turn(v0, 120), story: K, sv: 1 });
    await frames(H, 1500);
    const vKept = await viewH();
    await H.evaluate(v => HOST.cur.collab.setView(v), turn(v0, 150));
    await frames(H, 1500);
    const wroteV = W.sets.filter(s => s.by === hId && s.at >= t3).some(s => s.batch.some(p => p[0] === kV));
    check('story state version: the headset on the older copy takes no view at that station and sends none', vKept === vBefore && !wroteV, JSON.stringify({ vBefore, vKept, wroteV }));
  } finally {
    W.close();
    await H.evaluate(() => window.__xr.end()).catch(() => {});
    for (const p of [H, V].filter(Boolean)) await p.context().close().catch(() => {});
  }
  await A.context().close().catch(() => {});
}
// ------------------------------------------------- a story's state version (a room of its own) --
def('storyvRound', { flag: 'storyv', about: 'only a story\'s state version (plan row SF): two pages on one story, one a pretend older then newer copy, then a pretend headset and a page on a real second copy (COLLAB_V 2); storyvRound, in a room of its own (main)', main: true, stories: false }, () => storyvRound());
