// --extralog only the extras' log line (extraLogRound, also in the main run after the ships round: two pages in a room, an
// extra's own hook and the room's call into the extras made to throw: extra hook failed once a key and hook, at most 64);
import { check, def, open, shipsHere, sleep, until } from './head.mjs';

// The extras' log line (the small faults, plan row MR, row 6; docs/agents/shell.md and shared-rooms.md, "extra hook
// failed"): a throw in an extra's own hook (caught by HOST.extras, index.html) or in the room's call into the extras
// (presIn, fxIn: caught in shared.js) goes into the room's log, window.__collabLog, as extra hook failed with hook, key and
// e, once for each key and hook, at most 64. Two plain pages in a room of their own, the spaceship extra loaded in each as
// a session's start would: a round of its own, not cases of shipsRound, which needs pretend headsets and minutes; this needs
// only the room's messages (B's presence every 2 s, B's effects sent through the shell's link, HOST.shellLink.xsend).
// (a) A's ships hooks presIn, then fxIn, made to throw on every call: one line each, A's frames go on, no page error;
// (b) A's room call into the extras (HOST.extras.fxIn) made to throw for one effect key, sent three times: one line;
// (c) B undisturbed: still in the room, still hears A (a station A adds), no such line in its log;
// (d) the cap: 70 more effect keys through that call: 64 lines from it in all, though every one arrived. (The index's own
// cap of 64 is not shown: it needs 64 extras registered.)
async function extraLogRound() {
  if (!await shipsHere()) { console.log('  extraLogRound: passed over: no spaceship extra in this copy (extras/ships/ is not listed in extras/index.json)'); return; }
  const perr = [], ctxs = [];
  const op = async (n, hash) => { const p = await open(hash, { width: 320, height: 200 }); ctxs.push(p.context()); p.on('pageerror', e => perr.push(n + ': ' + (e.stack || e.message))); return p; };
  const lines = p => p.evaluate(() => window.__collabLog.filter(e => e.ev === 'extra hook failed').map(e => ({ hook: e.hook, key: e.key, e: e.e })));
  const J = v => JSON.stringify(v);
  try {
    const A = await op('A', '#airports');
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open', null, 10000);
    const rc = await A.evaluate(() => HOST.collab.code);
    const B = await op('B', '#airports&s=' + rc);
    await until(B, c => HOST.collab.code === c && HOST.collab.status === 'open', rc, 20000);
    await until(A, () => HOST.collab.members.length === 2, null, 10000);
    const loaded = [];
    for (const p of [A, B]) loaded.push(await p.evaluate(async () => { await HOST.extras.load('ships'); return !!HOST.extras.get('ships'); }));
    // (A's own frames counted from here; its hooks' and the room call's throws counted by the wrappers)
    await A.evaluate(() => {
      window.__thrown = { presIn: 0, fxIn: 0, room: 0, seen: 0 }; window.__raf = 0;
      const f = () => { window.__raf++; requestAnimationFrame(f); }; requestAnimationFrame(f);
      const api = HOST.extras.get('ships');
      api.presIn = () => { window.__thrown.presIn++; throw new Error('test: the extra\'s own presIn'); };
    });
    // ---- (a) the extra's own presIn, heard with B's presence every 2 s
    const many = await until(A, () => window.__thrown.presIn >= 3, null, 15000);
    const la = await lines(A);
    const ownP = la.filter(l => l.hook === 'presIn' && l.key === 'ships' && /test: the extra's own presIn/.test(l.e));
    check('extras log (a): an extra\'s own hook (the ships\' presIn) throwing on every presence heard puts one line extra hook failed (hook presIn, key ships) into the room\'s log',
      loaded.every(Boolean) && many && ownP.length === 1 && la.length === 1, J({ loaded, thrown: await A.evaluate(() => window.__thrown), la }));
    // a second hook of the same extra: fxIn, on B's effects for ships (x.ships through the shell's link)
    await A.evaluate(() => { HOST.extras.get('ships').fxIn = () => { window.__thrown.fxIn++; throw new Error('test: the extra\'s own fxIn'); }; });
    const raf0 = await A.evaluate(() => window.__raf);
    for (let k = 0; k < 3; k++) { await B.evaluate(k => HOST.shellLink.xsend('ships', { test: k }), k); await sleep(150); }
    const fx3 = await until(A, () => window.__thrown.fxIn >= 3, null, 10000);
    await sleep(1000);
    const lb = await lines(A), raf1 = await A.evaluate(() => window.__raf);
    const ownF = lb.filter(l => l.hook === 'fxIn' && l.key === 'ships' && /test: the extra's own fxIn/.test(l.e));
    check(`extras log (a): a second hook of the same extra (its fxIn, three effects from B) gives a second line, once; A's frames go on (${raf1 - raf0} frames meanwhile) and no page error`,
      fx3 && ownF.length === 1 && lb.length === 2 && raf1 - raf0 >= 10 && !perr.length, J({ thrown: await A.evaluate(() => window.__thrown), lb, frames: raf1 - raf0, perr }));
    // ---- (b) the room's own call into the extras (HOST.extras.fxIn, shared.js's onFx) throwing, for keys t-...
    await A.evaluate(() => {
      const f = HOST.extras.fxIn;
      HOST.extras.fxIn = function (key) { if (/^t-/.test(key)) { window.__thrown.room++; throw new Error('test: the room\'s call'); } return f.apply(this, arguments); };
    });
    for (let k = 0; k < 3; k++) { await B.evaluate(() => HOST.shellLink.xsend('t-one', { test: 1 })); await sleep(150); }
    const r3 = await until(A, () => window.__thrown.room >= 3, null, 10000);
    const lc = await lines(A), room1 = lc.filter(l => l.hook === 'fxIn' && l.key === 't-one' && /test: the room's call/.test(l.e));
    check('extras log (b): the room\'s own call into the extras (fxIn) throwing on each of three effects puts one line extra hook failed (hook fxIn, key t-one), and no page error',
      r3 && room1.length === 1 && lc.length === 3 && !perr.length, J({ thrown: await A.evaluate(() => window.__thrown), lc, perr }));
    // ---- (c) B undisturbed: in the room, hearing A, no such line
    const sid = await A.evaluate(() => HOST.collab.add('flock', { x: 3, z: -2, yaw: 0 }));
    const hears = await until(B, id => !!HOST.collab.station(id), sid, 10000);
    const bs = await B.evaluate(() => ({ code: HOST.collab.code, status: HOST.collab.status, members: HOST.collab.members.length }));
    const lB = await lines(B);
    check('extras log (c): the other page of the room is not disturbed: still in it, hears A (a station A adds reaches it), no extra hook failed line in its log',
      hears && bs.code === rc && bs.status === 'open' && bs.members === 2 && !lB.length, J({ hears, bs, lB }));
    // ---- (d) the cap: 70 more keys through the same guarded call (64 lines from it in all, the first one t-one's)
    for (let k = 0; k < 70; k++) { await B.evaluate(k => HOST.shellLink.xsend('t-' + k, { test: k }), k); if (k % 10 === 9) await sleep(100); }
    const all = await until(A, () => window.__thrown.room >= 73, null, 15000);
    await sleep(500);
    const ld = await lines(A), fromRoom = ld.filter(l => /test: the room's call/.test(l.e));
    check(`extras log (d): 70 more effect keys through the room's guarded call, every one arrived (${await A.evaluate(() => window.__thrown.room)} throws): ${fromRoom.length} lines from it in all, at most 64; the extra's own two lines kept`,
      all && fromRoom.length === 64 && ld.length === 66 && !perr.length, J({ thrown: await A.evaluate(() => window.__thrown), n: ld.length, last: ld.slice(-2), perr }));
  } finally {
    for (const c of ctxs) await c.close().catch(() => {});
  }
}
// ------------------------- the extras' log line, extra hook failed (two pages in a room of their own) --
def('extraLogRound', { flag: 'extralog', about: 'only the extras\' log line (extra hook failed): extraLogRound, two pages in a room of their own (main)', main: true, stories: false }, () => extraLogRound());
