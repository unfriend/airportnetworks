// --cat only the cat in a shared room (catRound, v405, also in the main run: a room of its own, one story circle, a page and
// two pretend AR headsets lined up in it): A calls its cat (extras/cat/), B sees it where A has it in the room, sees it
// jump and sees it go; nothing of it is a room key, no page error (about half a minute);
import { base, check, def, open, ready, roomInfo, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, goRoom, xrInstall } from './kit.mjs';

// The two devices' own spaces differ (LOCAL and the spots of tools/lib/seats.mjs), so a cat kept in a headset's space
// instead of the room's would stand metres off for the other. How it lives, walks and sounds alone: smoke's block cat, which
// also feeds it its own part back as someone else's.
async function catRound() {
  const list = await fetch(base() + 'extras/index.json', { cache: 'no-store' }).then(r => r.json()).catch(() => null);
  if (!list || !list.extras.some(m => m.key === 'cat')) { console.log('  catRound: passed over: no cat extra in this copy (extras/cat/ is not listed in extras/index.json)'); return; }
  const K = 'qubits', perr = [], J = v => JSON.stringify(v), P = await open('#stories');
  await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(P, () => HOST.collab.status === 'open', null, 10000);
  const rc = await P.evaluate(() => HOST.collab.code), pid = await P.evaluate(() => HOST.collab.id);
  await P.evaluate(([k, f]) => { HOST.collab.add(k, { x: 0, z: 0, yaw: 0 }); HOST.collab.publish([[HOST.room.frameKey('U1'), f]]); }, [K, frameFor(ROOM, 'U1', pid, Date.now() - 60000)]);
  await until(P, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
  const A = await open('#s=' + rc, { width: 320, height: 200 }), B = await open('#s=' + rc, { width: 320, height: 200 });
  for (const [n, H] of [['A', A], ['B', B]]) H.on('pageerror', e => perr.push(n + ': ' + (e.stack || e.message)));
  // (the cat's frame is in a try: a throw there is a line of the console)
  for (const [n, H] of [['A', A], ['B', B]]) H.on('console', m => { if (/^The cat/.test(m.text())) perr.push(n + ': ' + m.text()); });
  const both = ms => Promise.all([frames(A, ms), frames(B, ms)]), aid = await A.evaluate(() => HOST.collab.id);
  // A's cat as A has it, and A's cat as B draws it: its place in the room, how high its hips are, and its group in the scene
  const mine = () => A.evaluate(() => { const C = HOST.extras.get('cat'), s = C.state(), B = C.debug.S.B; return { on: s.on, shown: s.shown, does: s.does, v: s.v, p: s.p, hips: B ? B.G.P[C.debug.IX.hips][1] : 0, kind: C.debug.F.kind, jumps: s.jumps }; });
  const theirs = () => B.evaluate(id => { const C = HOST.extras.get('cat'), R = C.debug.OTHERS.get(id), g = HOST.stage() && HOST.stage().getObjectByName('the cat'); return R ? { p: [R.B.x, R.B.y, R.B.z], hips: R.B.G.P[C.debug.IX.hips][1], here: !!g && R.K.g.parent === g, fade: R.fade, says: C.person(id) } : { none: true, left: !!g }; }, aid);
  const gap = (a, b) => (a.p && b.p ? Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) : 99);
  try {
    for (const H of [A, B]) { await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000); await ready(H, 'airports'); await H.evaluate(() => HOST.extras.load('cat')); }
    for (const H of [A, B]) { await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0], walk: true }); await H.evaluate(() => { HOST.room.sharedAlign(true); window.__xr.begin(); }); await frames(H, 300); }
    for (const H of [A, B]) { await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); }); for (let k = 0; k < 24 && !(await H.evaluate(() => HOST.room.aligned)); k++) await frames(H, 250); }
    await goRoom(A, 0, 1.6, 0.3, 0); await goRoom(B, 0.9, 1.6, 0.6, 0);
    await Promise.all([A, B].map(H => until(H, () => { window.__xr.step(); return !!HOST.collab.live(); }, null, 15000))); await Promise.all([ready(A, K, 60000), ready(B, K, 60000)]); await both(2000);
    const keys0 = (await roomInfo(rc)).keys, al = [await A.evaluate(() => HOST.room.aligned), await B.evaluate(() => HOST.room.aligned)];
    const said = await A.evaluate(() => HOST.extras.start('cat', 'test'));
    for (let k = 0; k < 40 && !((await mine()).does === 'attend' && (await mine()).v < 0.02 && !(await theirs()).none); k++) await both(300);
    await both(900);
    const a = await mine(), b = await theirs();
    check('cat: A, lined up, calls its cat; B sees it come and stand at the same place of the room (within 5 cm), and the people list says so', al.every(Boolean) && said === '' && a.shown && a.kind === 'room' && b.here && b.fade > 0.99 && gap(a, b) < 0.05 && b.says === 'has a cat out', J({ al, said, a, b, gap: gap(a, b) }));
    // A's jump, B's frames meanwhile
    const h0 = b.hips; let up = 0;
    await A.evaluate(() => { const b = window.__xr.R.gamepad.buttons[4]; b.pressed = true; b.value = 1; window.__xr.step(); });
    for (let k = 0; k < 14; k++) { await both(60); if (k === 5) await A.evaluate(() => { const b = window.__xr.R.gamepad.buttons[4]; b.pressed = false; b.value = 0; window.__xr.step(); }); up = Math.max(up, ((await theirs()).hips || 0) - h0); }
    await both(1200); const a2 = await mine(), b2 = await theirs();
    check('cat: A\'s jump (A on its right controller) is seen by B, and it is down again where A has it', a2.jumps === 1 && up > 0.15 && gap(a2, b2) < 0.08, J({ up, a2, b2, gap: gap(a2, b2) }));
    await A.evaluate(() => HOST.extras.stop('test')); await both(2500);
    const b3 = await theirs(), a3 = await mine(), wrote = Object.keys((await roomInfo(rc)).keys).filter(k => !keys0[k] && /cat/.test(k));
    check('cat: sent home it goes for B too, nothing of it left in the scene; no room key of it, and no page error', b3.none && !b3.left && !a3.shown && !wrote.length && !perr.length, J({ b3, a3: a3.shown, wrote, perr }));
  } finally {
    for (const H of [A, B]) await H.evaluate(() => { if (HOST.session) window.__xr.end(); }).catch(() => {});
    for (const p of [P, A, B]) await p.context().close();
  }
}
def('catRound', { flag: 'cat', about: 'only the cat in a shared room: catRound, in a room of its own (main)', main: true, stories: false }, () => catRound());
