// The room test's round handsRound (--hands): what it checks, docs/agents/testing.md ("Shared rooms").
import { check, def, open, ready, until, writer } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, walk, xrInstall } from './kit.mjs';

// ---- others' rays left hanging (v329, --hands runs only this, a room of its own, about two minutes; the note of 8 December
// 2026, "I see all these pretend hands in the air", and the owner: they "Hung still, nobody there"). A pretend headset in AR
// stands at a circle (put down at xrInstall's spot, off its session's origin, turned by no multiple of 90 degrees); three people sent by raw
// sockets (presence 15 times a second, as a headset sends it): one whose two rays never move (controllers put down), one
// whose rays move all the while, one at another circle, one whose hands tremble 4 mm (a hand held still, as we guess it:
// not measured on a Quest), one whose still rays point at something (a hover length). The still one's rays and dots are
// drawn for STILL.ms and shrink away by STILL.ms + STILL.fade (5 s and 1 s; never before 4.9 s), the moving one's, the
// trembling one's and the pointing one's (STILL.aim, 30 s, longer than this round looks) never leave; the one at another
// circle is drawn only with People: everyone; (v331) one whose still rays point along directions that are not unit length
// once rounded to 0.001, as a headset's are ([0.408, 0.408, -0.816], its dot with itself 0.99878, 2.8 degrees unnormalised,
// so before v331 it never counted as still), shrunk away as the still one's, its hand log line reading mv:0, deg:0, k:0;
// a still hand that moves again is drawn again at once; one who leaves (the
// socket closed) is gone from the presences and the drawing within 2 s (the relay's members message, not the 3 s that
// presences stop for), and a late presence of theirs after it draws them no more; a reload (gone, and back under a new id) leaves nothing of the old id and draws the new one
async function handsRound() {
  const K = 'qubits';
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  // (the circle at room (0.5, 1): the pretend headset's head there stands about 1.9 m and 1.6 m off its session's origin)
  await A.evaluate(k => HOST.collab.add(k, { x: 0.5, z: 1, yaw: 0 }), K);
  await until(A, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
  const S = (await A.evaluate(() => HOST.collab.stations()))[0];
  const H = await open('#s=' + rc, { width: 320, height: 200 });
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await ready(H, 'airports');
  const aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => { HOST.room.sharedAlign(true); HOST.collab.dialog(false); HOST.collab.seeAll(false); });
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0.7] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  await frames(H, 300);
  const inS = await walk(H, S, K, 0.4, 150000);
  const seat = await H.evaluate(() => { const X = window.__xr, v = new THREE.Vector3().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()); return [v.x, v.z]; });
  console.log(`      the pretend headset's head in its session's local space: x ${seat[0].toFixed(2)} m, z ${seat[1].toFixed(2)} m (xrInstall's spot, then walked to the circle)`);
  check('hands: a pretend headset in AR stands at a circle (a room of its own)', inS, JSON.stringify({ inS, seat }));
  // three people: still (its rays never move), moving (its rays sway 8 cm at 0.7 Hz), elsewhere (at another circle, moving)
  const mk = (name, st, x, z, still) => ({ W: writer(rc, name + Math.random().toString(36).slice(2, 7)), st, x, z, still, on: true, wiggle: false });
  const P1 = mk('still', S.id, S.x + 1, S.z - 1.1, true), P2 = mk('moving', S.id, S.x - 1, S.z - 1.2, false), P3 = mk('elsewhere', 'nowhere', S.x + 2.5, S.z + 1, false);
  const P5 = mk('tremor', S.id, S.x + 0.2, S.z - 1.5, false), P6 = mk('pointing', S.id, S.x - 0.3, S.z + 1.2, true);
  P5.tremor = true; P6.aim = 1.5;
  const P7 = mk('rounded', S.id, S.x - 1.4, S.z + 0.5, true);
  P7.dir = [0.408, 0.408, -0.816];
  const all = [P1, P2, P3, P5, P6, P7];
  await Promise.all(all.map(p => p.W.open));
  const t0 = Date.now();
  const send = p => {
    const s = (Date.now() - t0) / 1000, w = p.still && !p.wiggle ? 0 : 0.08 * Math.sin(s * 2 * Math.PI * 0.7), r = x => Math.round(x * 1000) / 1000;
    if (p.tremor) {   // (4 mm across and 4 mm up, at 2.3 Hz and 1.7 Hz, and the direction 0.4 degrees at 1.3 Hz: no sway at all)
      const tx = 0.004 * Math.sin(s * 2 * Math.PI * 2.3), ty = 0.004 * Math.cos(s * 2 * Math.PI * 1.7), a = 0.4 * Math.PI / 180 * Math.sin(s * 2 * Math.PI * 1.3);
      p.W.fx('p.' + p.W.id, { st: p.st, head: [r(p.x), 1.6, r(p.z), 0, 0, 0, 1], hands: [[r(p.x - 0.25 + tx), r(1.1 + ty), r(p.z - 0.2), r(Math.sin(a)), 0, r(-Math.cos(a)), 0], [r(p.x + 0.25 - ty), r(1.1 + tx), r(p.z - 0.2), 0.6, 0, -0.8, 0]], g: [null, null], ts: Date.now() });
      return;
    }
    if (p.dir) { const [a, b, c] = p.dir; p.W.fx('p.' + p.W.id, { st: p.st, head: [r(p.x), 1.6, r(p.z), 0, 0, 0, 1], hands: [[r(p.x - 0.25), 1.1, r(p.z - 0.2), a, b, c, 0], [r(p.x + 0.25), 1.1, r(p.z - 0.2), a, b, c, 0]], g: [null, null], ts: Date.now() }); return; }
    if (p.aim) { p.W.fx('p.' + p.W.id, { st: p.st, head: [r(p.x), 1.6, r(p.z), 0, 0, 0, 1], hands: [[r(p.x - 0.25), 1.1, r(p.z - 0.2), 0, 0, -1, p.aim], [r(p.x + 0.25), 1.1, r(p.z - 0.2), 0.6, 0, -0.8, p.aim]], g: [null, null], ts: Date.now() }); return; }
    p.W.fx('p.' + p.W.id, { st: p.st, head: [r(p.x), 1.6, r(p.z), 0, 0, 0, 1], hands: [[r(p.x - 0.25 + w), 1.1, r(p.z - 0.2), 0, 0, -1, 0], [r(p.x + 0.25), r(1.1 + (p.still ? 0 : w)), r(p.z - 0.2), 0.6, 0, -0.8, 0]], g: [null, null], ts: Date.now() });
  };
  const pump = setInterval(() => { for (const p of all) if (p.on) send(p); }, 66);
  // each frame of the headset: [the time, then per person the rays drawn (null: no such person drawn, -1: hidden), dots drawn, presence kept]
  const watch = (ms, ids, stopWhen) => H.evaluate(async ([ms, ids, stopWhen]) => {
    const X = window.__xr, O = HOST.collab.overlay(), out = [], t0 = performance.now();
    while (performance.now() - t0 < ms) {
      X.step();
      if (window.__hlOn) HOST.collab.handLog('on');   // (the hand logs' sampling kept on, as a run log keeps it: notes.js handTick)
      const row = [Date.now()];
      for (const id of ids) { const o = O.people.get(id); row.push(o ? (o.g.visible ? o.rays.filter(r => r.visible).length : -1) : null, o ? o.dots.filter(d => d.visible).length : null, HOST.collab.people().has(id)); }
      out.push(row);
      if (stopWhen && new Function('row', 'return ' + stopWhen)(row)) break;
      await new Promise(r => setTimeout(r, 16));
    }
    return out;
  }, [ms, ids, stopWhen || '']);
  try {
    const ids = all.map(p => p.W.id);
    await H.evaluate(() => { window.__hlOn = true; HOST.collab.handLog('on'); });
    const rec = await watch(9000, ids);
    const hl = await H.evaluate(() => { window.__hlOn = false; const o = HOST.collab.handLog(); HOST.collab.handLog('off'); return o; });
    const col = (k, j) => rec.map(r => [r[0] - t0, r[1 + k * 3 + j]]);
    const r1 = col(0, 0), d1 = col(0, 1), r2 = col(1, 0), r3s = col(2, 0);
    const firstTwo = r1.find(f => f[1] === 2), gone = r1.find(f => firstTwo && f[0] > firstTwo[0] && f[1] === 0);
    const early = r1.filter(f => f[0] < 4900 && f[1] !== null && f[1] < 2 && firstTwo && f[0] > firstTwo[0]).length;
    const after = gone ? r1.filter(f => f[0] >= gone[0]) : [], dotsAfter = gone ? d1.filter(f => f[0] >= gone[0]) : [];
    console.log(`      the still person's rays: first drawn ${firstTwo ? firstTwo[0] : '-'} ms after its first presence, gone at ${gone ? gone[0] : '-'} ms; ${rec.length} frames in 9 s`);
    check('hands: a person whose rays never move has them drawn at first, then shrunk away between 4.9 s and 8 s after they last moved (STILL: 5 s and a 1 s fade), dots too, and they stay away',
      !!firstTwo && !!gone && gone[0] >= 4900 && gone[0] <= 8000 && !early && after.every(f => f[1] === 0) && dotsAfter.every(f => f[1] === 0), JSON.stringify({ firstTwo, gone, early, n: rec.length }));
    // (v331) the rounded one: its directions not unit length, as a headset's arrive; drawn, then shrunk away as the still one's
    const r7 = col(5, 0), d7 = col(5, 1), first7 = r7.find(f => f[1] === 2), gone7 = r7.find(f => first7 && f[0] > first7[0] && f[1] === 0);
    const early7 = r7.filter(f => f[0] < 4900 && f[1] !== null && f[1] < 2 && first7 && f[0] > first7[0]).length;
    console.log(`      the rounded person's rays: first drawn ${first7 ? first7[0] : '-'} ms after its first presence, gone at ${gone7 ? gone7[0] : '-'} ms`);
    check('hands: a person whose still rays point along directions not unit length after rounding (0.408, 0.408, -0.816: as a headset\'s arrive) has them drawn at first, then shrunk away between 4.9 s and 8 s, dots too, and they stay away',
      !!first7 && !!gone7 && gone7[0] >= 4900 && gone7[0] <= 8000 && !early7 && r7.filter(f => f[0] >= gone7[0]).every(f => f[1] === 0) && d7.filter(f => f[0] >= gone7[0]).every(f => f[1] === 0),
      JSON.stringify({ first7, gone7, early7 }));
    const m7 = hl && hl.drawn ? Object.values(hl.drawn).find(v => typeof v === 'string' && v.startsWith('id=' + P7.W.id.slice(0, 4))) : null;
    const still7 = !!m7 && [0, 1].every(i => new RegExp(`h${i}=st:[^/]+/aim:0/k:0/mv:0/deg:0(\\s|$)`).test(m7));
    check('hands: its hand log line (people drawn) reads mv:0, deg:0, k:0 for both hands (deg the true angle, not 2.8 degrees)', still7, String(m7));
    const r2on = r2.filter(f => firstTwo && f[0] > firstTwo[0]);
    check('hands: a person whose rays keep moving has both drawn in every frame meanwhile', r2on.length > 10 && r2on.every(f => f[1] === 2), JSON.stringify(r2on.filter(f => f[1] !== 2).slice(0, 5)));
    const r5 = col(3, 0).filter(f => firstTwo && f[0] > firstTwo[0]), r6 = col(4, 0).filter(f => firstTwo && f[0] > firstTwo[0]);
    check('hands: a person whose hands only tremble (4 mm, 0.4 degrees: no sway) keeps both rays drawn in every frame for 9 s', r5.length > 10 && r5.every(f => f[1] === 2), JSON.stringify(r5.filter(f => f[1] !== 2).slice(0, 5)));
    check('hands: a person whose still rays point at something (a hover length) keeps both drawn for 9 s (STILL.aim, 30 s)', r6.length > 10 && r6.every(f => f[1] === 2), JSON.stringify(r6.filter(f => f[1] !== 2).slice(0, 5)));
    check('hands: a person at another circle is not drawn while People shows this circle only', r3s.length > 10 && r3s.every(f => f[1] === null || f[1] === -1), JSON.stringify(r3s.filter(f => f[1] !== null && f[1] !== -1).slice(0, 5)));
    const stillN = await H.evaluate(() => HOST.collab.peopleDrawn().still);
    // (the page's room map, its Shared dialog open for a second while the still rays are left out there too: a page error fails the run)
    await A.evaluate(() => HOST.collab.dialog(true)); await A.waitForTimeout(1000); await A.evaluate(() => HOST.collab.dialog(false));
    // People: everyone draws the one at another circle, rays and all; back to this circle only
    await H.evaluate(() => HOST.collab.seeAll(true));
    const r3all = await watch(4000, [P3.W.id], 'row[1] === 2');
    await H.evaluate(() => HOST.collab.seeAll(false));
    const r3back = await watch(1500, [P3.W.id], 'row[1] === -1');
    check('hands: People: everyone draws the person at another circle with its rays; this circle only hides them again',
      r3all.some(r => r[1] === 2) && r3back.some(r => r[1] === -1), JSON.stringify({ all: r3all.slice(-1), back: r3back.slice(-1), stillN }));
    // the still person's left hand moves again: its ray is drawn again within 1.5 s
    P1.wiggle = true;
    const tw = Date.now(), back = await watch(4000, [P1.W.id], 'row[1] >= 1');
    const backAt = back.find(r => r[1] >= 1);
    check('hands: a still hand that moves again is drawn again within 1.5 s (the other, still, stays away)', !!backAt && backAt[0] - tw <= 1500 && backAt[1] === 1, JSON.stringify({ ms: backAt ? backAt[0] - tw : null, last: back.slice(-1) }));
    // the moving person leaves: its socket closed and its presences stop at once; gone from the presences and the drawing within 2 s
    P2.on = false; P2.W.close();
    const tl = Date.now(), left = await watch(6000, [P2.W.id], 'row[1] === null && row[3] === false');
    const leftAt = left.find(r => r[1] === null && r[3] === false);
    console.log(`      a person who left: gone here ${leftAt ? leftAt[0] - tl : '-'} ms after the socket closed`);
    check('hands: a person who leaves is gone from the presences, rays, dots and all, within 2 s (the members message, not the 3 s presences stop for)', !!leftAt && leftAt[0] - tl <= 2000, JSON.stringify({ ms: leftAt ? leftAt[0] - tl : null, last: left.slice(-1) }));
    // a last presence of theirs still on its way after the members message (peer to peer, where the two travel apart):
    // played here by another socket under the leaver's key (the relay passes any p.<id>), three times in 0.4 s
    for (let n = 0; n < 3; n++) { P3.W.fx('p.' + P2.W.id, { st: S.id, head: [P2.x, 1.6, P2.z, 0, 0, 0, 1], hands: [[P2.x, 1.1, P2.z - 0.2, 0, 0, -1, 0]], g: [null, null], ts: Date.now() }); await new Promise(r => setTimeout(r, 200)); }
    const late = await watch(800, [P2.W.id]);
    check('hands: a late presence of one who left (after the members message) draws nobody again (presOff)', late.length > 5 && late.every(r => r[1] === null && r[3] === false), JSON.stringify(late.filter(r => r[1] !== null || r[3] !== false).slice(0, 3)));
    // a reload: the first one gone, and back at once under a new id, moving: nothing of the old id, the new one drawn
    P1.on = false; P1.W.close();
    const P4 = mk('reloaded', S.id, P1.x, P1.z, false);
    all.push(P4);
    await P4.W.open;
    const tr = Date.now(), rl = await watch(8000, [P1.W.id, P4.W.id], 'row[1] === null && row[3] === false && row[4] === 2');
    const rlAt = rl.find(r => r[1] === null && r[3] === false && r[4] === 2), oldAt = rl.find(r => r[1] === null && r[3] === false);
    check('hands: a reload (gone, back under a new id) leaves nothing of the old id within 2 s and draws the new one with both rays',
      !!rlAt && !!oldAt && oldAt[0] - tr <= 2000, JSON.stringify({ old: oldAt ? oldAt[0] - tr : null, both: rlAt ? rlAt[0] - tr : null, last: rl.slice(-1) }));
  } finally {
    clearInterval(pump);
    for (const p of all) p.W.close();
    await H.evaluate(() => window.__xr.end()).catch(() => {});
    for (const p of [A, H]) await p.context().close();
  }
}
def('handsRound', { flag: 'hands', about: 'only others\' rays left hanging: handsRound, in a room of its own (main)', main: true, stories: false }, () => handsRound());
