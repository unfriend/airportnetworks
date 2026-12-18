// --standby only the pretend headset's standby with the shared space in use (standbyRound: a room of its own with a station
// per story, the pretend headset aligned through the shared space as in the main run, then the main run's own steps,
// standbySteps: the shared space at the head and as its own floor, standby with the floor moved 15 cm and a wrong space
// held off, the room back at the same height once the space agrees, woken again on the first floor; a minute or two);
import { check, def, fmt, near, open, ready, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, ownPose, rot, standbySteps, unapply, xrInstall } from './kit.mjs';
// --standby: only the pretend headset's alignment through the shared space and its standby steps (standbySteps), in a
// room of its own set up as the main run's pretend headset finds it: a station for every story (Arrange all), the room's
// frame published for the shared space U1 by a page, the headset away from the stations, aligned through U1 (a minute)
async function standbyRound() {
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(() => HOST.collab.arrange({ x: 0, z: 0, yaw: 0 }));
  await until(A, () => HOST.collab.stations().length === HOST.list.length && !HOST.collab.internals().pending.size, null, 5000);
  const H = await open('#s=' + rc);
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === HOST.list.length, null, 20000);
  await ready(H, 'airports');
  const aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => HOST.room.sharedAlign(true));
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0, 1.6, 0, 0] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => window.__xr.head([-6, 1.6, 6, 0]));   // (away from the stations, as in the main run)
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  await frames(H, 300);
  // (a frame from someone else is taken only once this page's socket has been open 5 s, the members known: a page
  // that loaded quickly gets here sooner, so wait for it)
  await until(H, () => { window.__xr.step(); return HOST.room.src === 'adopted'; }, null, 8000);
  const fr = await H.evaluate(() => HOST.room.frame && { o: HOST.room.frame.o, x: HOST.room.frame.x, src: HOST.room.src });
  const FH = ownPose(H, FLOOR), wantO = unapply(FH, ROOM.slice(0, 3)), wantX = rot(-FH[3], rot(ROOM[3], [1, 0, 0]));
  check('standby: the pretend headset aligns from the frame published for its shared space', fr && fr.src === 'adopted' && near(fr.o, [wantO[0], 0, wantO[2]], 1e-4) && near(fr.x, wantX, 1e-4),
    fr ? `${fr.src} o ${fmt(fr.o)} x ${fmt(fr.x)}, want o ${fmt(wantO)} x ${fmt(wantX)}` : 'no frame');
  // (the main run waits here for the notice saying how to open the menu, 2.5 s into the session)
  await until(H, () => { window.__xr.step(); return window.__collabLog.some(e => e.ev === 'notice' && e.title === 'The menu'); }, null, 8000);
  await standbySteps(H, wantO);
  await H.evaluate(() => window.__xr.end()).catch(() => {});
  for (const p of [A, H]) await p.context().close();
}
def('standbyRound', { flag: 'standby', about: 'only the pretend headset\'s standby with the shared space in use: standbyRound, in a room of its own (not in the main run)', main: false, stories: false }, () => standbyRound());
