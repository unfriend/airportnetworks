// --ships only the spaceships in a shared room (shipsRound, v132, also in the main run after the walk round: a room of its
// own with two story circles, a page and two pretend AR headsets with controllers, each at its own circle: A's ship drawn
// by B where A had it at the relay's time; A leads 2 drones and 3 targets, B sees them; B launches, a third drone, the set
// kept; both hit one drone, A deciding, credited to the one whose bolt destroyed it; B, missing A's presence a moment and
// taking itself for the leader, its bolt on a drone still counted by A (v135); pickups given by A, one claimed by both
// given once; A lands and B takes the set over where it was; A fires at B, B decides (shield 80 everywhere), B destroyed and
// A credited (the page's people list), B back 5 s later; no room key written, no effect at a story's hook; a few minutes);
import { check, def, dist, open, ready, roomInfo, shipsHere, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, goRoom, xrInstall } from './kit.mjs';

// ---- the spaceships in a shared room (shipsRound, v132; --ships runs only it, also in the main run after the walk round;
// the owner, 10 November 2026: ships seen by "everyone", and "leave the drifting targets and the drones in when more join
// so players can also coop against them"): a room of its own with two story circles, a page and two pretend AR headsets
// lined up through the shared space (with controllers: installXR's walk), each at its own circle, a few minutes. A
// launches: B draws A's ship where A had it, by the relay's clock (within a few cm), whatever circle B is at; A, the
// leader, runs 2 drones and 3 targets, seen by B; B launches: a third drone, the set kept (co-op); A and B both hit the
// same drone, A deciding, its health falling by both and its destruction credited to the one whose bolt did it, on every
// device and the page; a pickup B flies through given to B by A, and one claimed by both at once given once; A lands: B
// leads and takes the set over where it was (the drones in place, their health and the pickups' times kept); A, back,
// fires at B: B decides, every device sees shield 80, then B destroyed and A credited (the page's people list too), B back
// 5 s later full; no room key written by the game, and no effect reaching a story's effect hook. Since v373 the ships are
// an extra (extras/ships/, HOST.extras): their presence part is x.ships, their effects' key x.ships
async function shipsRound() {
  const K1 = 'qubits', K2 = 'proteins';
  // (an extra since v373, extras/ships/: a copy without it passes this round over with one line saying so)
  if (!await shipsHere()) { console.log('  shipsRound: passed over: no spaceship extra in this copy (extras/ships/ is not listed in extras/index.json)'); return; }
  const P = await open('#stories');
  await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(P, () => HOST.collab.status === 'open', null, 10000);
  const rc = await P.evaluate(() => HOST.collab.code);
  await P.evaluate(([a, b]) => { HOST.collab.add(a, { x: 0, z: 0, yaw: 0 }); HOST.collab.add(b, { x: 4, z: 0, yaw: 0 }); }, [K1, K2]);
  await until(P, () => HOST.collab.stations().length === 2 && !HOST.collab.internals().pending.size, null, 5000);
  const [S1, S2] = await P.evaluate(([a, b]) => [HOST.collab.stations().find(s => s.story === a), HOST.collab.stations().find(s => s.story === b)], [K1, K2]);
  const A = await open('#s=' + rc, { width: 320, height: 200 }), B = await open('#s=' + rc, { width: 320, height: 200 });
  for (const H of [A, B]) { await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 2, null, 20000); await ready(H, 'airports'); }
  // (SHIP: the spaceship extra's api in each page, HOST.extras.get('ships'), loaded now as a session's start would)
  for (const H of [P, A, B]) await H.evaluate(async () => { await HOST.extras.load('ships'); if (!Object.getOwnPropertyDescriptor(window, 'SHIP')) Object.defineProperty(window, 'SHIP', { get: () => HOST.extras.get('ships'), configurable: true }); });
  const pid = await P.evaluate(() => HOST.collab.id), aid = await A.evaluate(() => HOST.collab.id), bid = await B.evaluate(() => HOST.collab.id);
  await P.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', pid, Date.now() - 60000));
  await until(P, () => !HOST.collab.internals().pending.size, null, 3000);
  const xrOpts = { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0], walk: true };
  const lineUpH = async H => {
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    for (let k = 0; k < 24 && !(await H.evaluate(() => HOST.room.aligned)); k++) await frames(H, 250);
    return H.evaluate(() => HOST.room.aligned);
  };
  const both = ms => Promise.all([frames(A, ms), frames(B, ms)]);
  const all3 = ms => Promise.all([frames(A, ms), frames(B, ms), sleep(ms)]);
  const ss = H => H.evaluate(() => SHIP.state());
  // (the ships' own clocks are the relay's here: frames real time apart)
  const effects = H => H.evaluate(() => { const C = HOST.collab.internals(), h = C.hook; if (h && h.effect && !h.effect.__count) { const f = h.effect; h.effect = function () { window.__fxHook = (window.__fxHook || 0) + 1; return f.apply(this, arguments); }; h.effect.__count = true; } return window.__fxHook || 0; });
  try {
    for (const H of [A, B]) { await xrInstall(H, xrOpts); await H.evaluate(() => { HOST.room.sharedAlign(true); window.__xr.begin(); }); await frames(H, 300); }
    const al = (await lineUpH(A)) && (await lineUpH(B));
    // each at its own circle: A at the first, B at the second
    await goRoom(A, S1.x, 1.6, S1.z + 0.3, 0); await goRoom(B, S2.x, 1.6, S2.z + 0.3, 0);
    // (frames until each is at its circle, up to 15 s each, then a moment for what arriving there writes to settle)
    const atC = (H, id) => until(H, id => { window.__xr.step(); return (HOST.collab.live() || {}).id === id; }, id, 15000);
    await Promise.all([atC(A, S1.id), atC(B, S2.id)]);
    // (their stories built there, and what arriving writes to the room, the station's state, written)
    await Promise.all([ready(A, K1, 60000), ready(B, K2, 60000)]);
    await both(2500);
    await Promise.all([A, B].map(H => until(H, () => { window.__xr.step(); return !HOST.collab.internals().pending.size; }, null, 5000)));
    const at = [await A.evaluate(() => (HOST.collab.live() || {}).id), await B.evaluate(() => (HOST.collab.live() || {}).id)];
    const keys0 = (await roomInfo(rc)).keys, seq0 = (await roomInfo(rc)).seq;
    for (const H of [A, B]) await effects(H);
    // ---- A launches (the right stick clicked twice; by name where another extra claims that too, as the double click then
    // asks which: smoke's block chooser); B sees its ship, smoothed, by the relay's clock
    await A.evaluate(() => { const X = window.__xr, b = X.R.gamepad.buttons[3]; if (HOST.extras.claimants('stick2').length > 1) SHIP.launch(true); else for (let k = 0; k < 2; k++) { b.pressed = true; X.step(); b.pressed = false; X.step(); } SHIP.debug.freeze(true); SHIP.debug.track(true); });
    await B.evaluate(() => SHIP.debug.freeze(true));
    await both(1500);
    const a1 = await ss(A);
    // B's drawn ship against A's own track at the render time B drew it at, over a second of frames
    const errs = [];
    for (let k = 0; k < 8; k++) {
      await both(120);
      const b = await B.evaluate(() => { const s = SHIP.state(); return { rt: s.rt, r: s.remote[0] || null }; });
      const tr = await A.evaluate(() => SHIP.debug.track());
      if (!b.r || !b.r.p) continue;
      let i = tr.findIndex(x => x[0] >= b.rt);
      if (i <= 0) continue;
      const [t0, ...p0] = tr[i - 1], [t1, ...p1] = tr[i], f = (b.rt - t0) / Math.max(1, t1 - t0), want = p0.map((v, j) => v + (p1[j] - v) * f);
      errs.push(dist(b.r.p, want));
    }
    errs.sort((x, y) => x - y);
    const med = errs.length ? errs[errs.length >> 1] : Infinity;
    console.log(`     (B's drawing of A's ship against A's own at the same relay time: median ${(med * 100).toFixed(1)} cm over ${errs.length} frames)`);
    const b1 = await ss(B);
    check('ships: A launches (its right stick twice); B, at another circle, draws A\'s ship where A had it at the relay time it draws (within 3 cm), in the room\'s coordinates',
      al && at[0] === S1.id && at[1] === S2.id && a1.flying && a1.frame === 'room' && b1.remote.length === 1 && b1.remote[0].id === aid && b1.drawn && b1.drawn.ships === 1 && errs.length >= 4 && med < 0.03,
      JSON.stringify({ al, at, a1: { flying: a1.flying, frame: a1.frame }, remote: b1.remote, drawn: b1.drawn, errs }));
    // ---- A leads: 2 drones and 3 targets, seen by B where A has them (frozen: still)
    const ad = a1.drones.map(d => [d.id, d.p]), bd = b1.drones.map(d => [d.id, d.p]);
    const same = (x, y) => x.length === y.length && x.every(([id, p]) => { const o = y.find(q => q[0] === id); return !!o && dist(o[1], p) < 0.01; });
    check('ships: alone in the air, A leads: 2 drones and 3 targets, which B draws where A has them', a1.lead && a1.leader === aid && a1.drones.length === 2 && a1.targets.length === 3 &&
      b1.leader === aid && !b1.lead && same(ad, bd) && same(a1.targets.map(t => [t.id, t.p]), b1.targets.map(t => [t.id, t.p])), JSON.stringify({ a: [a1.leader, ad], b: [b1.leader, bd] }));
    // ---- B launches: a third drone, the set kept (co-op)
    await B.evaluate(() => SHIP.launch(true));
    await both(1500);
    const a2 = await ss(A), b2 = await ss(B);
    check('ships: B launches: a third drone, the set kept (the same targets and the first two drones), A still leading',
      b2.flying && a2.drones.length === 3 && b2.drones.length === 3 && a2.leader === aid && b2.leader === aid && same(ad, a2.drones.filter(d => d.id !== 'd3').map(d => [d.id, d.p])) &&
      same(a2.targets.map(t => [t.id, t.p]), b2.targets.map(t => [t.id, t.p])), JSON.stringify({ a: a2.drones, b: b2.drones }));
    // ---- A and B hit the same drone: d1 1.4 m ahead of A's ship along -x, 1.4 m ahead of B's along -z
    const c = [0.5, 1.4, 0.5];
    await A.evaluate(c => { SHIP.debug.drone('d1', { p: c }); SHIP.debug.target('t1', { p: [c[0] + 3, 2.2, c[2] + 3] }); }, c);
    await both(400);
    const aim = (H, from, yaw) => H.evaluate(([p, y]) => SHIP.debug.place(p, y, 0), [from, yaw]);
    // (A out of the way before B shoots: after its own shots A flies on along its line through the drone's spot, where B's
    // bolt could hit A's ship first; 1.2 m above B's line, flying across it)
    const clearA = () => aim(A, [-2, 2.6, 3], Math.PI / 2);
    // (the trigger held until a bolt of this ship's is in the air, a few frames at most: a frame of a page drawing in
    // software may pass without the ship's step; false when none went)
    const shot = H => H.evaluate(async () => {
      const X = window.__xr, b = X.R.gamepad.buttons[0], me = SHIP.state().me, mine = () => SHIP.state().bolts.filter(B => B.pilot === me && !B.dr).length, n0 = mine();
      let went = false;
      b.pressed = true; b.value = 1;
      for (let k = 0; k < 8 && !went; k++) { X.step(); went = mine() > n0; if (!went) await new Promise(r => setTimeout(r, 16)); }
      b.pressed = false; b.value = 0; X.step();
      return went;
    });
    // (B's view of the drone comes with A's presence: frames on both until it does, at most 6 s, a page drawing in software
    // taking its frames far apart)
    // (frames on both throughout: A's presence goes out from its frames, and B missing it for 2 s would take itself for
    // the leader)
    const seen = async (sh, h) => { for (let k = 0; k < 20; k++) { await both(300); const d = (await ss(B)).drones.find(x => x.id === 'd1'); if (d && d.s === sh && d.h === h) return true; } return false; };
    await aim(A, [c[0] + 1.4, c[1], c[2]], Math.PI / 2); await shot(A);
    await both(500); await seen(10, 60);
    const a3 = await ss(A), b3 = await ss(B), d3a = a3.drones.find(d => d.id === 'd1'), d3b = b3.drones.find(d => d.id === 'd1');
    await clearA(); await aim(B, [c[0], c[1], c[2] + 2.4], 0); const went4 = await shot(B);
    await both(500); await seen(0, 50);
    const a4 = await ss(A), b4 = await ss(B), d4a = a4.drones.find(d => d.id === 'd1'), d4b = b4.drones.find(d => d.id === 'd1');
    check('ships: A and B hit the same drone; A, the leader, decides: its shield falls by A\'s bolt, then by B\'s and its health, on both devices',
      !!d3a && d3a.s === 10 && d3a.h === 60 && !!d3b && d3b.s === 10 && !!d4a && d4a.s === 0 && d4a.h === 50 && !!d4b && d4b.h === 50, JSON.stringify({ went4, d3a, d3b, d4a, d4b }));
    // two more of A's, then B's last: destroyed, credited to B on every device and the page
    for (const H of [A, A]) { await aim(H, [c[0] + 1.4, c[1], c[2]], Math.PI / 2); await shot(H); await all3(350); }
    await clearA(); await aim(B, [c[0], c[1], c[2] + 2.4], 0); const went5 = await shot(B);
    await all3(800);
    const a5 = await ss(A), b5 = await ss(B), p5 = await P.evaluate(([b]) => [SHIP.state().kills[b] || null, SHIP.person(b)], [bid]);
    const d5 = a5.drones.find(d => d.id === 'd1');
    check('ships: B\'s bolt destroys it: credited to B on A, B and the page (its people list), not to A',
      !!d5 && !d5.a && (a5.kills[bid] || {}).bots === 1 && !(a5.kills[aid] || {}).bots && (b5.kills[bid] || {}).bots === 1 && !!p5[0] && p5[0].bots === 1 && /destroyed 0 ships and 1 drone or target/.test(p5[1]),
      JSON.stringify({ went5, d5, ka: a5.kills, kb: b5.kills, p5 }));
    // ---- B's frames pause 2.6 s (its system menu open) while A flies on: B heard A meanwhile, so its first frame back
    // keeps A the leader (until v134 a pilot's presence was stamped with the frame's time, stale while frames paused)
    await frames(A, 2600);
    const pause = await B.evaluate(() => { window.__xr.step(); const s = SHIP.state(); return { lead: s.lead, leader: s.leader }; });
    await both(400);
    check('ships: B\'s frames pause 2.6 s while A flies on (B hearing A meanwhile): its first frame back keeps A the leader', !pause.lead && pause.leader === aid, JSON.stringify(pause));
    // ---- B misses A's presence a moment (a Wi-Fi hiccup, A's system menu open; here B's quiet time made 0, so A goes quiet
    // on B at once) and takes itself for the leader; its bolt on a drone, which B then decides itself and says so, still
    // counts on A, the leader: what B says never stops A's own sweep of that bolt. A takes no frames until B's word has
    // come (a page drawing in software, a headset busy a moment: the bolt and B's word both in before A's next frame)
    // (a pickup far from both, which B's copy of the set takes with it: given away by A meanwhile, it goes from B's copy
    // too, or it would come back there once B forgets it was given)
    await A.evaluate(c => SHIP.debug.drone('d2', { p: c, s: 30, h: 60, a: true }), c);
    const kp = await A.evaluate(() => SHIP.debug.pickup('b', [-3, 2.5, -3], 60000));
    for (let k = 0; k < 20; k++) { await both(300); if ((await ss(B)).pickups.some(x => x.id === kp)) break; }
    await B.evaluate(() => SHIP.times({ quiet: 0 }));
    const bLed = await until(B, () => { window.__xr.step(); return SHIP.state().lead; }, null, 6000);
    const kIn = (await ss(B)).pickups.some(x => x.id === kp);
    await A.evaluate(id => SHIP.debug.claim(id), kp); await frames(A, 400);
    const kOut = await until(B, id => { window.__xr.step(); const s = SHIP.state(); return s.lead && !s.pickups.some(x => x.id === id); }, kp, 4000);
    // (B 0.5 m behind the drone, so B decides within a frame or two: a bolt the leader first sees more than 2.75 s after it
    // was fired is dropped unswept, and A takes no frames meanwhile)
    await clearA(); await aim(B, [c[0], c[1], c[2] + 0.5], 0); const tShot = Date.now(), went6 = await shot(B);
    const bSaid = await until(B, () => { window.__xr.step(); const d = SHIP.state().drones.find(x => x.id === 'd2'); return !!d && d.s === 10; }, null, 6000);
    await sleep(250);
    const held = (Date.now() - tShot) / 1000;
    await frames(A, 800);
    const dA = (await ss(A)).drones.find(d => d.id === 'd2');
    await B.evaluate(() => SHIP.times(null));
    // (A's presence, its ship and its set in it, goes out from its frames)
    const back = (await Promise.all([frames(A, 4000), until(B, a => { window.__xr.step(); const s = SHIP.state(); return s.leader === a && !s.lead; }, aid, 8000)]))[1];
    await both(800);
    const dB = (await ss(B)).drones.find(d => d.id === 'd2');
    check('ships: B, missing A\'s presence a moment, takes itself for the leader; its bolt on a drone still counts on A, the leader (its shield 30 to 10), a pickup A gives away meanwhile goes from B\'s own copy, and once B hears A again A leads on both and B draws it so',
      bLed && kIn && kOut && bSaid && !!dA && dA.s === 10 && dA.h === 60 && back && !!dB && dB.s === 10 && dB.h === 60, JSON.stringify({ went6, held, bLed, kp, kIn, kOut, bSaid, dA, back, dB }));
    // ---- a pickup B flies through: B claims, A gives it to B (rapid fire on B, gone for all)
    // (B at a known place in its arena, flying -z; the pickup 1.4 m ahead of it; none coming by themselves meanwhile; frames
    // until B has flown past it: a page drawing in software takes its frames far apart, and a frame moves at most 0.1 s)
    await A.evaluate(() => { SHIP.debug.clearPicks(); SHIP.debug.next(1e9); });
    await B.evaluate(() => SHIP.debug.place([4, 1.5, 3], 0, 0));
    const kid = await A.evaluate(() => SHIP.debug.pickup('r', [4, 1.5, 1.6]));
    for (let k = 0; k < 34; k++) { await both(300); const s = await ss(B); if (s.p[2] < 1.2 || s.rapid > 0) break; }
    await both(800);
    const a6 = await ss(A), b6 = await ss(B), p6 = await P.evaluate(() => SHIP.state().pickups.length);
    check('ships: a pickup B flies through is given to B by A: B\'s rapid fire on, the pickup gone for everyone',
      !!kid && b6.rapid > 0 && a6.rapid === 0 && !a6.pickups.some(k => k.id === kid) && !b6.pickups.some(k => k.id === kid) && p6 === 0, JSON.stringify({ kid, rapid: [a6.rapid, b6.rapid], picks: [a6.pickups, b6.pickups, p6] }));
    // both claiming one at once: given to one only
    const k2 = await A.evaluate(() => SHIP.debug.pickup('s', [3.5, 2.8, -3.5]));
    await both(500);
    await Promise.all([A.evaluate(id => SHIP.debug.claim(id), k2), B.evaluate(id => SHIP.debug.claim(id), k2)]);
    await both(1200);
    const a7 = await ss(A), b7 = await ss(B), given = [a7.extra > 0, b7.extra > 0].filter(Boolean).length;
    check('ships: a pickup claimed by both at once is given to one only', given === 1 && !a7.pickups.some(k => k.id === k2) && !b7.pickups.some(k => k.id === k2), JSON.stringify({ extra: [a7.extra, b7.extra] }));
    // ---- A lands: B leads, taking the set over where it was (the drones in place, their health, the pickups' times)
    const k3 = await A.evaluate(() => SHIP.debug.pickup('b', [-3.5, 2.8, 3.5], 20000));
    await both(800);
    const before = await ss(B);
    await A.evaluate(() => SHIP.launch(false));
    await both(1500);
    const after = await ss(B), aa = await ss(A);
    // (those it keeps: d3 goes with the pilot who brought it; a destroyed one waits where it is until it is back)
    // (a destroyed one whose time came meanwhile is back at the edge: anew, as it would have been)
    const sameD = after.drones.every(e => { const d = before.drones.find(x => x.id === e.id); return !!d && (d.a ? e.a && dist(e.p, d.p) < 0.05 && e.h === d.h && e.s === d.s : e.a || Math.abs(e.back - d.back) < 2); });
    const kb = before.pickups.find(k => k.id === k3), ka = after.pickups.find(k => k.id === k3);
    check('ships: A lands: B leads and takes the set over where it was (the drones within 5 cm, their health kept, the pickup\'s time left kept), its drones back to two',
      !aa.flying && after.lead && after.leader === bid && sameD && !!kb && !!ka && Math.abs((kb.left - ka.left) - 2300) < 1200 && after.drones.length === 2,
      JSON.stringify({ before: before.drones, after: after.drones, kb, ka, lead: after.leader }));
    // ---- A, back in the air, fires at B's ship: B decides; shield 80 everywhere; then B destroyed, A credited; back 5 s later
    await A.evaluate(() => { SHIP.launch(true); SHIP.debug.freeze(true); });
    await both(600);
    const behind = async () => { const s = await ss(B), f = [-Math.sin(s.yaw), 0, -Math.cos(s.yaw)]; await A.evaluate(([p, y]) => SHIP.debug.place(p, y, 0), [[s.p[0] - f[0] * 0.9, s.p[1], s.p[2] - f[2] * 0.9], s.yaw]); };
    await B.evaluate(() => SHIP.debug.place([0.5, 1.5, 2], 0, 0));
    await behind(); await shot(A);
    await all3(700);
    const b8 = await ss(B), a8 = await ss(A), p8 = await P.evaluate(b => SHIP.person(b), bid), r8 = a8.remote.find(r => r.id === bid);
    check('ships: A\'s bolt hits B\'s ship: B decides, and every device shows its shield 80 (A\'s, the page\'s people list)', b8.shield === 80 && b8.health === 100 && !!r8 && r8.s === 80 && /shield 80, health 100/.test(p8),
      JSON.stringify({ b: [b8.shield, b8.health], r8, p8 }));
    // nine more (more if it won a reinforced shield): shield 0, health falling, destroyed by A
    let downAt = 0;
    for (let k = 0; k < 13 && !downAt; k++) {
      await B.evaluate(() => SHIP.debug.place([0.5, 1.5, 2], 0, 0));
      await behind(); await shot(A); await all3(260);
      const s = await ss(B);
      if (s.down) downAt = Date.now();
    }
    await all3(600);
    const b9 = await ss(B), a9 = await ss(A), p9 = await P.evaluate(([a, b]) => [SHIP.state().kills[a] || null, SHIP.person(a), SHIP.person(b)], [aid, bid]);
    check('ships: more hits: B\'s shield, then its health gone; B destroyed by A, credited to A on A, B and the page (its people list)',
      !!downAt && b9.down && b9.killer === aid && (a9.kills[aid] || {}).ships === 1 && (b9.kills[aid] || {}).ships === 1 && !!p9[0] && p9[0].ships === 1 && /destroyed 1 ship and/.test(p9[1]) && /destroyed, back soon/.test(p9[2]),
      JSON.stringify({ downAt, b9: { down: b9.down, killer: b9.killer, kills: b9.kills }, ka: a9.kills, p9 }));
    await all3(Math.max(0, 5600 - (Date.now() - downAt)));
    // (on a loaded machine a page's frame can take seconds, so its frame's clock, by which B comes back, may lag the
    // test's: frames on both until B is back and A has heard so, 8 s more at most; the 5 s itself is the smoke test's)
    for (let k = 0; k < 20; k++) {
      const [b, a] = [await ss(B), await ss(A)], r = a.remote.find(x => x.id === bid);
      if (!b.down && r && r.h === 100 && !r.dn) break;
      await all3(400);
    }
    const b10 = await ss(B), a10 = await ss(A), r10 = a10.remote.find(r => r.id === bid);
    check('ships: B back 5 s later with full shield and health, seen so by A', !b10.down && b10.shield === 100 && b10.health === 100 && !!r10 && r10.s === 100 && r10.h === 100 && !r10.dn,
      JSON.stringify({ b: [b10.down, b10.shield, b10.health], r10 }));
    // ---- nothing of it stored; no effect reaching a story's hook
    const info = await roomInfo(rc), wrote = Object.entries(info.keys).filter(([k, e]) => (!keys0[k] || keys0[k].seq !== e.seq) && (e.by === aid || e.by === bid)).map(([k]) => k);
    const hooks = [await A.evaluate(() => window.__fxHook || 0), await B.evaluate(() => window.__fxHook || 0)];
    check('ships: no room key written by the game (the room\'s keys as before), and no effect reaching a story\'s effect hook', !wrote.length && hooks.every(n => n === 0),
      JSON.stringify({ wrote, seq: [seq0, info.seq], hooks }));
  } finally {
    for (const H of [A, B]) await H.evaluate(() => { if (HOST.session) window.__xr.end(); }).catch(() => {});
    for (const p of [P, A, B]) await p.context().close();
  }
}
// ------------------------------------------- the spaceships in a shared room (a room of its own) --
def('shipsRound', { flag: 'ships', about: 'only the spaceships in a shared room: shipsRound, in a room of its own (main)', main: true, stories: false }, () => shipsRound());
