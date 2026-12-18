// The room test's round headsetRound (--circles): what it checks, docs/agents/testing.md ("Shared rooms").
import path from 'path';
import fs from 'fs';
import { check, def, open, ready, roomInfo, shots, sleep, until } from './head.mjs';
import { HEADSET_STORY, OTHER_STORY, PICK_STORY } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, awaySpot, frameFor, frames, goRoom, headView, pointAt, ringAt, walk, xrInstall } from './kit.mjs';

// ---- the owner's ten-headset round (29 October 2026), in a room of its own with three stations: a pretend headset H
// before any circle sees every card and icon and everyone, the station cards and name tags following Cards (in 3D by
// default, on top, hidden with the rings and icons staying) and not Labels; in a circle the other stations show their icons only
// (a ring within 2 m of its spot; a ray resting on an icon shows its card, which fades about 2 s after it moves off; the
// trigger there runs nothing),
// and only the people at its circle are drawn (People: everyone in the menu, this headset's own, draws them all);
// walked out of its circle it stays in its story, and walking into another circle switches; the circles lock refuses
// the circle moves and nothing else; a story's lock (the menu's Lock this story at its circle, Lock story in a page's
// dialog) refuses the scene and panel grips at that circle for everyone, and nothing at other circles. (The rest of
// walking out, and both locks across a relay restart, are in the main run.) dir: the pictures for the owner
async function headsetRound(dir) {
  const K1 = 'qubits', KEYS = [K1, HEADSET_STORY, PICK_STORY];   // (first a story built from sets, with a scene to stand at in the pictures)
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  // (the first in front of the room's origin, the other two further on to either side: seen from the first, in view)
  await A.evaluate(k => k.forEach((s, i) => HOST.collab.add(s, [{ x: 0, z: 0, yaw: 0 }, { x: 1.8, z: -2.6, yaw: -0.3 }, { x: -1.8, z: -2.6, yaw: 0.3 }][i])), KEYS);
  await until(A, () => HOST.collab.stations().length === 3 && !HOST.collab.internals().pending.size, null, 5000);
  const three = p => until(p, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 3, null, 20000);
  // (the headset's page small: its story draws every frame in software, and a scene story is slow at full size)
  const B = await open('#s=' + rc, { width: 1000, height: 760 }), H = await open('#s=' + rc, { width: 320, height: 200 });
  await three(B); await three(H);
  await ready(H, 'airports');
  const aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => { HOST.room.sharedAlign(true); localStorage.removeItem('collabPeople'); });
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  await alignedAll([H]);
  const sts = await A.evaluate(() => HOST.collab.stations()), [S1, S2, S3] = KEYS.map(k => sts.find(s => s.story === k)), ids = [S1.id, S2.id, S3.id];
  check('round: the pretend headset aligns in a room of its own with three stations', await H.evaluate(() => HOST.room.aligned) && !!S1 && !!S2 && !!S3);
  const seenRound = () => H.evaluate(ids => { window.__xr.step(); const O = HOST.collab.overlay();
    return { cards: ids.map(id => { const c = O.cards.get(id); return !!c && c.mesh.visible && c.mesh.material.opacity > 0.9 && O.hit.includes(c.mesh); }),
      icons: ids.map(id => { const o = O.rings.get(id); return !!o && o.icon.g.visible && o.icon.k > 0.9; }),
      rings: ids.map(id => { const o = O.rings.get(id); return !!o && o.g.visible && O.hit.includes(o.ring); }), away: HOST.room.away(), mine: HOST.collab.mine() }; }, ids);
  // three people injected for a few frames, at the stations given ('' none): which of them are drawn
  const crowd = at => H.evaluate(async at => {
    const C = HOST.collab.internals();
    for (let k = 0; k < 6; k++) {
      at.forEach((st, i) => {
        const id = 'zz-p' + i;
        if (!C.members.some(m => m.id === id)) C.members.push({ id, name: 'Person ' + (i + 1), color: '#ff7a59', kind: 'ar', here: true });
        C.pres.set(id, { id, at: performance.now(), st, head: [i - 1, 1.6, 1.5, 0, 0, 0, 1], hands: [] });
      });
      window.__xr.step(); await new Promise(r => setTimeout(r, 15));
    }
    return at.map((st, i) => { const o = HOST.collab.overlay().people.get('zz-p' + i); return !!o && o.g.visible; });
  }, at);
  const menu = id => H.evaluate(async id => {
    const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step();
    const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn();
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
    HOST.collab.panelOpen(false); X.step();
    return !!(r && r.fn);
  }, id);
  try {
    // before any circle: every card and icon, and everyone
    await until(H, () => { window.__xr.step(); return [...HOST.collab.overlay().rings.values()].every(o => o.icon.k > 0.9); }, null, 8000);
    const r0 = await seenRound(), p0 = await crowd([S1.id, S2.id, '']);
    check('round: before any circle the headset sees every station\'s card, icon and ring, and draws everyone', r0.away && !r0.mine && r0.cards.every(Boolean) && r0.icons.every(Boolean) &&
      r0.rings.every(Boolean) && p0.every(Boolean), JSON.stringify({ r0, p0 }));
    // each ring floats 0.5 m over the floor, and each card stands over its ring's middle (its own middle at 1.45 m)
    const geo = await H.evaluate(ids => { const O = HOST.collab.overlay(); return ids.map(id => { const o = O.rings.get(id), c = O.cards.get(id), s = HOST.collab.stations().find(x => x.id === id), p = c && c.mesh.position;
      return { ring: +o.ring.position.y.toFixed(4), tip: +o.tip.position.y.toFixed(4), card: !!p && Math.hypot(p.x - s.x, p.z - s.z) < 1e-3 && Math.abs(p.y - 1.45) < 1e-6 }; }); }, ids);
    check('round: the rings float 0.5 m over the floor, and each card stands over its ring\'s middle', geo.every(g => g.ring === 0.5 && Math.abs(g.tip - 0.501) < 1e-4 && g.card), JSON.stringify(geo));
    // the station cards and people's name tags are cards (HOST.xr.cards, with the story panels): the room's, in 3D in a
    // room without the setting, and they follow Cards, not Labels: on top, hidden (no card and no tag; the rings, still
    // pointable, and the icons stay), and in 3D again with the labels hidden
    const cardLook = () => H.evaluate(async () => {
      const C = HOST.collab.internals(), id = 'zz-tag', O = HOST.collab.overlay();
      if (!C.members.some(m => m.id === id)) C.members.push({ id, name: 'Tag', color: '#ff7a59', kind: 'ar', here: true });
      for (let k = 0; k < 4; k++) { C.pres.set(id, { id, at: performance.now(), st: '', head: [0.5, 1.6, 1.5, 0, 0, 0, 1], hands: [] }); window.__xr.step(); await new Promise(r => setTimeout(r, 15)); }
      const o = O.people.get(id), c = [...O.cards.values()], m = x => x.mesh.material;
      const out = { mode: HOST.xr.cards() + '/' + HOST.xr.labels(), n: c.length,
        cards: !c.length ? '?' : c.every(x => !x.mesh.visible) ? 'hidden' : !c.every(x => x.mesh.visible) ? '?' : c.every(x => m(x).depthTest && m(x).depthWrite && m(x).alphaTest > 0 && x.mesh.renderOrder === -1) ? 'fixed' :
          c.every(x => m(x).depthTest && !m(x).depthWrite && !m(x).alphaTest && x.mesh.renderOrder === 49) ? 'face' : '?',
        tag: !o ? '?' : o.tag.visible && !o.sign.visible ? 'face' : o.sign.visible && !o.tag.visible ? 'fixed' : !o.tag.visible && !o.sign.visible ? 'hidden' : '?',
        icons: [...O.rings.values()].every(r => r.g.visible && r.icon.k > 0.5) };
      C.pres.delete(id); C.members = C.members.filter(x => x.id !== id); window.__xr.step();
      return out;
    });
    const cl0 = await cardLook();
    await A.evaluate(() => HOST.xr.setCards('face'));
    const clF = await until(H, () => HOST.xr.cards() === 'face', null, 3000) && await cardLook();
    await A.evaluate(() => HOST.xr.setCards('hidden'));
    const clH = await until(H, () => HOST.xr.cards() === 'hidden', null, 3000) && await cardLook(), rH = await seenRound();
    await A.evaluate(() => { HOST.xr.setCards('fixed'); HOST.xr.setLabels('hidden'); });
    const clL = await until(H, () => HOST.xr.cards() === 'fixed' && HOST.xr.labels() === 'hidden', null, 3000) && await cardLook();
    await A.evaluate(() => HOST.xr.setLabels('face'));
    await until(H, () => HOST.xr.labels() === 'face', null, 3000);
    check('round: the station cards and a person\'s name tag follow Cards (in 3D by default, on top, hidden: the rings and icons stay), not Labels (hidden, they stay in 3D)',
      cl0.mode === 'fixed/face' && cl0.cards === 'fixed' && cl0.tag === 'fixed' && clF.cards === 'face' && clF.tag === 'face' && clH.cards === 'hidden' && clH.tag === 'hidden' &&
      clH.icons && rH.rings.every(Boolean) && clL.mode === 'fixed/hidden' && clL.cards === 'fixed' && clL.tag === 'fixed', JSON.stringify({ cl0, clF, clH, clL, rings: rH.rings }));
    // in its circle: the others' icons only (their rings 3.2 m away: gone), and of its own neither ring nor icon (the
    // owner, 31 October 2026: hidden once you are inside); only the people at its circle drawn
    const in1 = await walk(H, S1, K1, 0, 150000);
    // (its station in explore mode, so its scene shows in the pictures)
    await A.evaluate(id => HOST.collab.publish([['st.' + id + '.play', { mode: 'explore', t: 0, playing: false, at: Math.round(HOST.collab.now()) }]]), S1.id);
    await until(H, () => { window.__xr.step(); return HOST.cur.peek('APP.mode') === 'explore'; }, null, 8000);
    // (the rings fade by each frame's time, at most 0.1 s a frame: a slow page in a long run takes a while)
    await until(H, ids => { window.__xr.step(); const O = HOST.collab.overlay(); return !O.rings.get(ids[0]).ring.visible && ids.slice(1).every(id => O.rings.get(id).icon.k > 0.9 && !O.rings.get(id).ring.visible && !O.cards.get(id).mesh.visible); }, ids, 30000);
    const r1 = await seenRound(), p1 = await crowd([S1.id, S2.id, '']);
    const balls = await H.evaluate(ids => { const O = HOST.collab.overlay(); return ids.map(id => O.hit.includes(O.rings.get(id).ball)); }, ids);
    check('round: in its circle the other stations show their icons only (no ring, no card; the icons pointable), and of its own nothing (no ring, not pointable)', in1 && r1.mine === S1.id && !r1.cards[1] && !r1.cards[2] &&
      r1.icons[1] && r1.icons[2] && !r1.icons[0] && !r1.rings[1] && !r1.rings[2] && !r1.rings[0] && balls.join() === 'false,true,true', JSON.stringify({ r1, balls }));
    check('round: in its circle only the people at its circle are drawn (not those at another circle or at none)', p1.join() === 'true,false,false', JSON.stringify(p1));
    // People in the menu: everyone (this headset's own: kept on it, nothing written to the room), and back
    // (what the headset writes meanwhile but its explore view at its station: nothing)
    const q0 = (await roomInfo(rc)).seq, hId = await H.evaluate(() => HOST.collab.id);
    const m1 = await menu('people'), p2 = await crowd([S1.id, S2.id, '']), kept = await H.evaluate(() => [localStorage.getItem('collabPeople'), HOST.collab.seeAll()]);
    const m2 = await menu('people'), p3 = await crowd([S1.id, S2.id, '']);
    const wrote = Object.entries((await roomInfo(rc)).keys).filter(([k, e]) => e.seq > q0 && e.by === hId && !/\.view$/.test(k)).map(([k]) => k);
    check('round: People in the clock menu draws everyone (kept on this headset, never written to the room) and the same circle again', m1 && m2 && p2.every(Boolean) &&
      kept.join() === 'all,true' && p3.join() === 'true,false,false' && !wrote.length && !Object.keys((await roomInfo(rc)).keys).some(k => /people|see/i.test(k)), JSON.stringify({ p2, kept, p3, wrote }));
    // Show all rings in the menu (under Circles; this headset's own, kept on it, nothing written): every ring at any
    // distance, its own too (pointable, to grab it); off again, its own hidden and the far ones gone
    const q1 = (await roomInfo(rc)).seq, ringsOn = ids => H.evaluate(ids => { window.__xr.step(); const O = HOST.collab.overlay(); return ids.map(id => O.rings.get(id).ring.visible); }, ids);
    const a1 = await menu('rings');
    await until(H, ids => { window.__xr.step(); const O = HOST.collab.overlay(); return ids.every(id => O.rings.get(id).near > 0.98); }, ids, 8000);
    const ra = await seenRound(), keptR = await H.evaluate(() => [localStorage.getItem('collabRings'), HOST.collab.allRings()]);
    const a2 = await menu('rings');
    await until(H, ids => { window.__xr.step(); const O = HOST.collab.overlay(); return ids.every(id => !O.rings.get(id).ring.visible); }, ids, 8000);
    const rb = await ringsOn(ids);
    const wroteR = Object.entries((await roomInfo(rc)).keys).filter(([k, e]) => e.seq > q1 && e.by === hId && !/\.view$/.test(k)).map(([k]) => k);
    check('round: Show all rings in the clock menu shows every ring at any distance, its own too (pointable), kept on this headset and never written to the room; off, its own hidden again',
      a1 && a2 && ra.rings.every(Boolean) && keptR.join() === 'all,true' && !rb.some(Boolean) && !wroteR.length && !Object.keys((await roomInfo(rc)).keys).some(k => /ring/i.test(k)), JSON.stringify({ ra, keptR, rb, wroteR }));
    // a ray resting on another station's icon: its card while it points, still there a second after, gone a few seconds
    // later (the icon stays); the trigger there runs nothing (walk into its circle)
    // (the pretend session never presents, so the story's xrUpdate, which hides the Stories screen's cards every frame in
    // a headset, runs only when asked: its two rows at 1.25 m would otherwise stand in the ray's way as last shown)
    await H.evaluate(() => HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)'));
    const at2 = await ringAt(H, S2.id), on2 = await pointAt(H, at2);
    const shown2 = on2 === S2.id && await until(H, ([a, b]) => { window.__xr.step(); const O = HOST.collab.overlay(), c = O.cards.get(a), o = O.rings.get(a);
      return !!c && c.mesh.visible && c.mesh.material.opacity > 0.95 && O.hit.includes(c.mesh) && o.icon.k > 0.9 && !O.cards.get(b).mesh.visible && O.rings.get(b).icon.k > 0.9; }, [S2.id, S3.id], 10000);
    const d2 = await H.evaluate(([a, b]) => { const O = HOST.collab.overlay(), c = O.cards.get(a), h = HOST.collab.internals().hov.get(0);
      return { vis: c && c.mesh.visible, op: c && +c.mesh.material.opacity.toFixed(2), hit: c && O.hit.includes(c.mesh), k: +O.rings.get(a).icon.k.toFixed(2), peek: O.rings.get(a).peek,
        other: O.cards.get(b) && O.cards.get(b).mesh.visible, ok: +O.rings.get(b).icon.k.toFixed(2), hov: h && h.target, age: h && performance.now() - h.at,
        ray: (r => r && { near: r.near, n: r.n, o: r.o.toArray().map(v => +v.toFixed(2)), d: r.d.toArray().map(v => +v.toFixed(2)) })(HOST.collab.internals().rays.get(0)),
        root: !!(O.root && O.root.visible && O.root.parent), ball: (b => b && b.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)))(O.rings.get(a).ball),
        inHit: O.hit.includes(O.rings.get(a).ball), mode: HOST.cur.peek('APP.mode'), panels: HOST.cur.peek('[XR.main.mesh.visible, XR.foot.mesh.visible]'),
        phit: HOST.cur.peek('XR.raycaster.intersectObjects(XR.panelMeshes.filter(m => m.visible), false).map(h => [XR.panels.indexOf(XR.panels.find(q => q.mesh === h.object)), h.object === XR.main.mesh ? "main" : h.object === XR.foot.mesh ? "foot" : "?", +h.distance.toFixed(2)])'),
        mainAt: HOST.cur.peek('XR.main.mesh.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2))'), footAt: HOST.cur.peek('XR.foot.mesh.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2))'),
        rig: HOST.cur.peek('[GL.rig.position.x, GL.rig.position.y, GL.rig.position.z].map(v => +v.toFixed(2))'), cm: HOST.cur.peek('XR.cm'), st: HOST.collab.val('st.' + HOST.collab.mine() + '.panel') }; }, [S2.id, S3.id]);
    if (dir) { await headView(H, path.join(dir, 'round-2-pointed.png'), -0.55, -0.25, [960, 600]); await pointAt(H, at2); }   // (drawing took a while: pointed at again)
    await H.evaluate(() => window.__xr.ctrl(0, null));
    const t0 = Date.now();
    await frames(H, 1000);
    const still = await H.evaluate(id => { const c = HOST.collab.overlay().cards.get(id); return c.mesh.visible && HOST.collab.overlay().rings.get(id).icon.k > 0.9; }, S2.id);
    const gone = await until(H, id => { window.__xr.step(); const O = HOST.collab.overlay(); return !O.cards.get(id).mesh.visible && O.rings.get(id).icon.k > 0.9; }, S2.id, 8000), after = (Date.now() - t0) / 1000;
    check(`round: a ray resting on another station's icon shows its card (and no other), still there a second after it moves off, faded about 2 s after, the icon staying (gone after ${after.toFixed(1)} s)`,
      shown2 && still && gone && after > 1.9, JSON.stringify({ on2, shown2, d2, still, gone, after }));
    await pointAt(H, await ringAt(H, S2.id));
    await H.evaluate(() => { HOST.cur.peek('XR.ctrls')[0].wantPress = true; });
    await frames(H, 300);
    const tr = await H.evaluate(() => ({ key: HOST.curKey, mine: HOST.collab.mine(), note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title }));
    await H.evaluate(() => window.__xr.ctrl(0, null));
    check('round: the trigger on another station\'s icon runs nothing (a notice: walk into its circle)', tr.key === K1 && tr.mine === S1.id && tr.note === 'Walk into its circle', JSON.stringify(tr));
    if (dir) {
      // in its circle, the others as icons only (looking between them), and the menu with its two locks and People
      await frames(H, 4000);
      await headView(H, path.join(dir, 'round-1-rings.png'), 0, -0.3, [960, 600]);
      // (each tab: Circles, with the locks, Show all rings and People, then Settings and Debug)
      for (const [tab, file] of [['circles', 'round-3-menu.png'], ['settings', 'round-3-settings.png'], ['debug', 'round-3-debug.png']]) {
        const shot = await H.evaluate(async tab => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab(tab); for (let k = 0; k < 3; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
          const S = HOST.collab.overlay().panel, c = document.createElement('canvas'); c.width = S.w; c.height = S.vis; c.getContext('2d').drawImage(S.cv, 0, 0); HOST.collab.panelOpen(false); X.step(); return c.toDataURL('image/png'); }, tab);
        fs.writeFileSync(path.join(dir, file), Buffer.from(shot.split(',')[1], 'base64'));
      }
    }
    // walked out of its circle: still in its story; then into another circle: it switches
    const sp = await awaySpot(H, S1);
    await goRoom(H, sp[0], 1.6, sp[1], 0);
    await frames(H, 1500);
    const out = await H.evaluate(() => { HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)'); return { mine: HOST.collab.mine(), key: HOST.curKey, away: HOST.room.away(), world: HOST.cur.peek('GL.world.visible') }; });
    check('round: walked out of its circle the headset stays in its story (its station, shown)', out.mine === S1.id && out.key === K1 && !out.away && out.world, JSON.stringify(out));
    // 1.6 m from another station's spot (out of its 1.1 m circle): its ring comes back (pointable), and goes beyond 2.2 m
    const ringNear = async (s, dist) => {
      await goRoom(H, s.x, 1.6, s.z - dist, 0);   // (beyond it, away from the other two)
      await until(H, ([id, on]) => { window.__xr.step(); const o = HOST.collab.overlay().rings.get(id); return on ? o.near > 0.95 : !o.ring.visible; }, [s.id, dist < 2], 20000);   // (it fades in and out: 20 s at most, not 8, red once under load mid-fade)
      return H.evaluate(id => { window.__xr.step(); const O = HOST.collab.overlay(), o = O.rings.get(id); return { vis: o.ring.visible, hit: O.hit.includes(o.ring), k: +o.near.toFixed(2), mine: HOST.collab.mine() }; }, s.id);
    };
    const nr = await ringNear(S3, 1.6), fr = await ringNear(S3, 2.6);
    check('round: in a circle another station\'s ring shows within 2 m of its spot (pointable) and goes again further off, the headset staying at its own',
      nr.vis && nr.hit && nr.k > 0.9 && !fr.vis && !fr.hit && nr.mine === S1.id && fr.mine === S1.id, JSON.stringify({ nr, fr }));
    const in2 = await walk(H, S2, HEADSET_STORY, 0, 150000), m3 = await H.evaluate(() => HOST.collab.mine());
    check('round: walking into another circle switches to its story', in2 && m3 === S2.id, JSON.stringify({ in2, m3 }));
    // the circles lock: the grip on another station's ring and Arrange all refused; the grip at its own station free (the
    // flock is life size: its panel), and its story's lock still set from the menu
    // (the grip on the scene, or on the panel: in a life-size story such as the flock only the panel moves)
    const tryGrip = kind => H.evaluate(kind => {
      const X = window.__xr;
      X.aim(0, new THREE.Matrix4().makeTranslation(0, 1.4, -0.4)); X.step();
      HOST.cur.peek(`(c => { c.hover = ${kind === 'panel' ? '{ kind: "panel", P: XR.main, x: 10, y: 10, point: XR.main.mesh.getWorldPosition(new THREE.Vector3()) }' : '{ kind: "globe", i: -1, point: c.o.clone() }'}; xrGrab(c, true); })(XR.ctrls[0])`);
      const g = HOST.cur.peek('!!XR.ctrls[0].grab');
      HOST.cur.peek('xrGrab(XR.ctrls[0], false)'); X.ctrl(0, null); X.step();
      return { locked: HOST.anchor.locked('globe') || HOST.anchor.locked('panel'), grabbed: g, hint: HOST.room.gripHint };
    }, kind || 'globe');
    await A.evaluate(() => HOST.collab.lock(true));
    await until(H, () => HOST.collab.locked, null, 3000);
    const hov3 = await pointAt(H, await ringAt(H, S3.id));
    const gr = await H.evaluate(async id => {
      const X = window.__xr, before = JSON.stringify(HOST.collab.station(id));
      X.step();   // (a hover older than 250 ms is gone: a busy page may come back later than that)
      const h0 = HOST.collab.internals().hov.get(0); window.__dbg = { t: h0 && h0.target, age: h0 && performance.now() - h0.at };
      X.fire('squeezestart', { inputSource: X.session.inputSources[0] });
      for (let k = 0; k < 4; k++) { X.step(); await new Promise(r => setTimeout(r, 30)); }
      const moving = HOST.room.moving;
      X.fire('squeezeend', { inputSource: X.session.inputSources[0] }); X.ctrl(0, null);
      const st = JSON.stringify(HOST.collab.stations());
      HOST.collab.arrange({ x: 4, z: 4, yaw: 1 });
      return { moving, same: before === JSON.stringify(HOST.collab.station(id)), arranged: st !== JSON.stringify(HOST.collab.stations()), note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title, dbg: window.__dbg };
    }, S3.id);
    const free = await tryGrip('panel'), lockedMenu = await menu('stlock');
    const sl = lockedMenu && await until(B, id => HOST.collab.stationLock(id), S2.id, 3000);
    check('round: the circles lock refuses the grip on a station\'s ring and Arrange all, and nothing else (the scene grip at its station free, Lock this story in the menu works)',
      hov3 === S3.id && !gr.moving && gr.same && !gr.arranged && gr.note === 'The circles are locked' && !free.locked && free.grabbed && sl, JSON.stringify({ hov3, gr, free, sl }));
    // its story locked from the menu: the grips refused at its circle for everyone (the room has it), the panel says so
    const lockedG = await tryGrip('panel'), kv = (await roomInfo(rc)).keys['st.' + S2.id + '.ui'];
    check('round: Lock this story in the clock menu at its circle refuses the scene and panel grips there (the panel says so) and goes to the room for everyone',
      lockedG.locked && !lockedG.grabbed && /locked/.test(lockedG.hint) && !!kv && kv.v.lock === true && kv.v.story === HEADSET_STORY, JSON.stringify({ lockedG, ui: kv && kv.v }));
    const un = await menu('lock'), unA = un && await until(A, () => !HOST.collab.locked, null, 3000);
    // at another circle nothing is locked; a page's dialog locks that one (Lock story), and unlocks both
    const in3 = await walk(H, S1, K1, 0, 150000), other = await tryGrip('globe'), s2still = await B.evaluate(id => HOST.collab.stationLock(id), S2.id);
    check('round: the menu\'s Lock circles unlocks the circles for everyone; at another circle the scene and panel grips are free (only the locked story\'s circle is locked)',
      unA && in3 && !other.locked && other.grabbed && s2still, JSON.stringify({ un, unA, in3, other, s2still }));
    const dl = await B.evaluate(async id => {
      HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 200));
      const q = () => document.querySelector(`[data-sh="stlock:${id}"]`), was = q() && q().textContent;
      if (q()) q().click();
      await new Promise(r => setTimeout(r, 200));
      return [was, q() && q().textContent];
    }, S1.id);
    const hl = await until(H, () => { window.__xr.step(); return HOST.anchor.locked('globe') && HOST.anchor.locked('panel'); }, null, 10000);
    if (dir) {
      await B.evaluate(() => { const e = document.querySelector('#shared .sh-stations'); if (e) e.scrollIntoView({ block: 'start' }); });
      await sleep(400);
      await B.screenshot({ path: path.join(dir, 'round-4-dialog.png') });
    }
    await B.evaluate(ids => { for (const id of ids) document.querySelector(`[data-sh="stlock:${id}"]`).click(); }, [S1.id, S2.id]);
    const hd = await H.evaluate(id => ({ ui: HOST.collab.val('st.' + id + '.ui'), live: HOST.collab.live() && HOST.collab.live().id, placing: HOST.room.placing(), key: HOST.curKey }), S1.id);
    const hu = await until(H, () => { window.__xr.step(); return !HOST.anchor.locked('globe') && !HOST.anchor.locked('panel'); }, null, 10000);
    const both = await A.evaluate(ids => ids.map(id => HOST.collab.stationLock(id)), [S1.id, S2.id]);
    check('round: Lock story in a page\'s Shared dialog locks that station\'s scene and panel at its circle (the headset there), and unlocks it again',
      dl.join() === 'Lock story,Story locked' && hl && hu && both.join() === 'false,false', JSON.stringify({ dl, hl, hd, S1: S1.id, hu, both }));
    // The room's story lock (plan row RL, FORMAT networks-79): one switch for every circle, everything, the panels only or
    // the scenes only, over each circle's own lock (S1's own on first: it must come back as it was). The headset at S1
    // (qubits, a scene story): each mode refuses the right grip and lets the other one carry
    await B.evaluate(id => HOST.collab.setStationLock(id, true), S1.id);
    await until(H, id => HOST.collab.stationLockOwn(id), S1.id, 5000);
    const kinds = () => H.evaluate(() => { window.__xr.step(); return { panel: HOST.anchor.locked('panel'), globe: HOST.anchor.locked('globe'), sea: HOST.anchor.locked('sea'), hint: HOST.room.gripHint }; });   // (sea: pass's own kind for its sea, a scene)
    const modeOn = async (p, m) => { await p.evaluate(m => HOST.collab.storyLock(m), m); return until(H, m => HOST.collab.storyLock() === m, m, 5000); };
    const rl = {};
    for (const m of ['panels', 'scenes', 'all']) {
      rl[m] = { seen: await modeOn(A, m), k: await kinds(), pg: await tryGrip('panel'), gg: await tryGrip('globe') };
      rl[m].pg = rl[m].pg.grabbed; rl[m].gg = rl[m].gg.grabbed;
    }
    check('round: the room\'s story lock (A sets it): Panels only refuses the panel grip and carries the scene, Scenes only the other way round, Everything both (a story\'s own scene kind, pass\'s sea, as the scene); the hint says which',
      rl.panels.seen && rl.panels.k.panel && !rl.panels.k.globe && !rl.panels.k.sea && !rl.panels.pg && rl.panels.gg && /Panels locked/.test(rl.panels.k.hint) &&
      rl.scenes.seen && !rl.scenes.k.panel && rl.scenes.k.globe && rl.scenes.k.sea && rl.scenes.pg && !rl.scenes.gg && /Scenes locked/.test(rl.scenes.k.hint) &&
      rl.all.seen && rl.all.k.panel && rl.all.k.globe && rl.all.k.sea && !rl.all.pg && !rl.all.gg && /locked for the room/.test(rl.all.k.hint), JSON.stringify(rl));
    // Recenter: refused by Everything (saying so), and under Panels only it brings back the scene alone (the panel stays)
    await A.evaluate(([id, k]) => HOST.collab.publish([['st.' + id + '.place', { x: 0.2, y: 0, z: 0.1, s: 1.2, story: k, ts: Date.now() }], ['st.' + id + '.panel', { x: 0.5, y: 0.1, z: -0.4, yaw: 0.3, story: k, ts: Date.now() }]]), [S1.id, K1]);
    await until(H, id => !!HOST.collab.val('st.' + id + '.place') && !!HOST.collab.val('st.' + id + '.panel'), S1.id, 5000);
    const recAll = await H.evaluate(() => ({ ok: HOST.room.recenter(), note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title }));
    await modeOn(B, 'panels');
    const recP = await H.evaluate(() => HOST.room.recenter());
    const recKeys = await until(A, id => HOST.collab.val('st.' + id + '.place') === undefined, S1.id, 5000) && await A.evaluate(id => !!HOST.collab.val('st.' + id + '.panel'), S1.id);
    check('round: Recenter is refused while the room\'s story lock holds everything (a notice says so); with the panels locked it brings back the scene alone',
      recAll.ok === false && recAll.note === 'Locked for the room' && recP === true && recKeys, JSON.stringify({ recAll, recP, recKeys }));
    // the menu and the dialog: S1's own lock greyed (Room lock holds); a Panels change at S1 while locked keeps its own
    // value; a circle added later and a pick at an All stories circle are locked by it; off gives every circle its own back
    const mn = await H.evaluate(async () => {
      const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('circles'); X.step(); X.step();
      const f = id => { const r = HOST.collab.menuFind(id); return r ? r.label : null; };   // (greyed: no region, null)
      const o = { own: f('stlock'), off: f('storylock:off'), sc: f('storylock:scenes') };
      const r = HOST.collab.menuFind('storylock:scenes'); if (r && r.fn) r.fn();
      for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
      HOST.collab.panelOpen(false); X.step();
      return Object.assign(o, { mode: HOST.collab.storyLock() });
    });
    const dlg = await B.evaluate(async id => {
      HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 300));
      const sel = document.querySelector('#shStoryLock'), b = document.querySelector(`[data-sh="stlock:${id}"]`);
      const o = { sel: sel && sel.value, btn: b && b.textContent, dis: !!(b && b.disabled) };
      sel.value = 'all'; sel.dispatchEvent(new Event('change'));
      return o;
    }, S1.id);
    await until(A, () => HOST.collab.storyLock() === 'all', null, 5000);
    await A.evaluate(id => HOST.collab.setStationPanels(id, 'controls'), S1.id);
    const later = await A.evaluate(async k => {
      const w = ms => new Promise(r => setTimeout(r, ms)), C = HOST.collab, n0 = new Set(C.stations().map(s => s.id));
      C.add(k, { x: -3, z: 3, yaw: 0 }); C.add('all', { x: 3, z: 3, yaw: 0 }); C.add('studio', { x: 0, z: 5, yaw: 0 });
      for (let i = 0; i < 50 && C.stations().length < n0.size + 3; i++) await w(100);
      const nu = C.stations().filter(s => !n0.has(s.id)), ns = nu.find(s => s.kind !== 'all' && s.story === k), al = nu.find(s => s.kind === 'all'), sd = nu.find(s => s.story === 'studio');
      if (!ns || !al || !sd) return { nu: nu.map(s => s.id) };
      C.setStationLock(al.id, true); await w(400);
      const before = C.stationLockOwn(al.id);
      C.allPickAt(al.id, k); await w(800);
      return { ns: ns.id, al: al.id, studioLocked: C.stationLock(sd.id), newLocked: C.stationLock(ns.id), newOwn: C.stationLockOwn(ns.id), before, picked: (C.station(al.id) || {}).story, pickLocked: C.stationLock(al.id), pickOwn: C.stationLockOwn(al.id), mode: C.storyLock() };
    }, OTHER_STORY);
    await A.evaluate(() => HOST.collab.storyLock(''));
    const back = await until(A, ids => HOST.collab.storyLock() === '' && HOST.collab.stationLock(ids[0]) && !HOST.collab.stationLock(ids[1]), [S1.id, S2.id], 5000);
    const offd = await A.evaluate(ids => ({ own: ids.map(id => HOST.collab.stationLock(id)), panels: HOST.collab.stationPanels(ids[0]), ui: HOST.collab.val('st.' + ids[0] + '.ui'), sl: HOST.collab.val('storylock'), log: window.__collabLog.filter(e => /error|story lock|refus/.test(e.ev)).slice(-8) }), [S1.id, S2.id]);
    await until(H, () => HOST.collab.storyLock() === '', null, 5000); await until(B, () => HOST.collab.storyLock() === '', null, 5000);
    await sleep(300);   // (the dialog drawn again)
    const hk = await kinds(), dl2 = await B.evaluate(id => { const b = document.querySelector(`[data-sh="stlock:${id}"]`); return b && [b.textContent, b.disabled]; }, S1.id);
    check('round: the room\'s story lock in the menu (a row of four; the circle\'s own greyed: Room lock holds) and the dialog (its select; the station\'s Lock story greyed); circles added later and a pick at an All stories circle locked (a studio circle not: its own lock); off gives each circle its own lock back, after a Panels change too',
      mn.own === null && mn.off === 'Unlocked' && mn.sc === 'Scenes only' && mn.mode === 'scenes' && dlg.sel === 'scenes' && dlg.btn === 'Room lock holds' && dlg.dis &&
      later.studioLocked === false && later.newLocked === true && later.newOwn === false && later.before === true && later.picked === OTHER_STORY && later.pickLocked === true && later.pickOwn === false && later.mode === 'all' &&
      back && offd.own.join() === 'true,false' && offd.panels === 'controls' && hk.panel && hk.globe && /This story is locked/.test(hk.hint) && dl2 && dl2.join() === 'Story locked,false',
      JSON.stringify({ mn, dlg, later, back, offd, hk, dl2 }));
    // a visitor's limited menu is never told to unlock anything in the menu (the hint and Recenter's notice; S1's own lock
    // still on, then the room's Scenes only and Everything)
    const said = () => H.evaluate(() => { window.__xr.step(); const ok = HOST.room.recenter(), n = HOST.collab.notes().slice(-1)[0] || {}; return { hint: HOST.room.gripHint, ok, note: n.title + ': ' + n.text }; });
    await H.evaluate(() => HOST.collab.menuLevel({ limited: true }));
    const lim = { level: await H.evaluate(() => HOST.collab.menuLevel().level), own: await said() };
    for (const m of ['scenes', 'all']) { await modeOn(A, m); lim[m] = await said(); }
    await H.evaluate(() => HOST.collab.menuLevel({ limited: false }));
    const noMenu = o => !/menu|unlock/i.test(o.hint) && !/menu|unlock/i.test(o.note) && o.ok === false;
    check('round: on a limited menu the locked hint and Recenter\'s notice never say to unlock anything in the menu (the circle\'s own lock, the room\'s Scenes only and Everything)',
      lim.level === 'limited' && noMenu(lim.own) && /This story is locked/.test(lim.own.hint) && /^This story is locked: /.test(lim.own.note) &&
      noMenu(lim.scenes) && /Scenes locked/.test(lim.scenes.hint) && /^Locked for the room: The scenes are locked/.test(lim.scenes.note) &&
      noMenu(lim.all) && /locked for the room/.test(lim.all.hint) && /^Locked for the room: The stories are locked/.test(lim.all.note), JSON.stringify(lim));
    // presenter mode (its two keys written as the dialog writes them; the circle the room's same names is none here, so
    // nobody is pulled anywhere): the presenter is held by the room's lock too (Panels only: its panel refused, its scene
    // carried), and a headset that is not the presenter is held by presenter mode whatever the room's lock says
    const pk = (on, id) => ({ on, id, nm: 'x', by: aId, at: Date.now() });
    await modeOn(A, 'panels');
    await A.evaluate(([k, p]) => HOST.collab.publish([['same', { on: true, st: 'zz-none', story: k, by: p.by, at: p.at }], ['pres', p]]), [K1, pk(true, hId)]);
    const pre = await until(H, id => { const v = HOST.collab.val('pres'); return !!v && v.on === true && v.id === id && !!HOST.collab.val('same') && !HOST.collab.presBlocked(); }, hId, 5000);
    const pMe = await kinds();
    await A.evaluate(p => HOST.collab.publish([['pres', p]]), pk(true, aId));
    const pOther = await until(H, () => HOST.collab.presBlocked(), null, 5000) && await kinds();
    await A.evaluate(([k, p]) => HOST.collab.publish([['pres', p], ['same', { on: false, st: 'zz-none', story: k, by: p.by, at: p.at }]]), [K1, pk(false, aId)]);
    const pOff = await until(H, () => !HOST.collab.presBlocked() && !HOST.collab.same(), null, 5000);
    check('round: presenter mode and the room\'s story lock: the presenter is held by it too (Panels only: its panel refused, its scene carried); a headset that is not the presenter holds nothing either way',
      pre && pMe.panel && !pMe.globe && /Panels locked/.test(pMe.hint) && !!pOther && pOther.panel && pOther.globe && /Your menu still works/.test(pOther.hint) && pOff,
      JSON.stringify({ pre, pMe, pOther, pOff }));
    // Everyone's settings back to the defaults (developer mode, A): the headset reset, the room's story lock left as it is
    await A.evaluate(() => HOST.dev.set(true));
    const rs = await A.evaluate(() => HOST.collab.resetAll('test'));
    const rsSeen = await until(H, () => { const d = HOST.collab.defaultsState(); return !!(d.last || d.held); }, null, 10000);
    const rsAfter = { a: await A.evaluate(() => HOST.collab.storyLock()), h: await H.evaluate(() => HOST.collab.storyLock()), k: await kinds() };
    await A.evaluate(() => { HOST.collab.storyLock(''); HOST.dev.set(false); });
    check('round: Everyone\'s settings back to the defaults leaves the room\'s story lock as it is (the headset reset, still held by Panels only)',
      rs === true && rsSeen && rsAfter.a === 'panels' && rsAfter.h === 'panels' && rsAfter.k.panel && !rsAfter.k.globe, JSON.stringify({ rs, rsSeen, rsAfter }));
    await B.evaluate(id => HOST.collab.setStationLock(id, false), S1.id);
  } finally {
    await H.evaluate(() => window.__xr.end()).catch(() => {});
    for (const p of [A, B, H]) await p.context().close();
  }
}
def('headsetRound', { flag: 'circles', flagId: 'circlesOnly', about: 'only the ten-headset round: headsetRound, in a room of its own (main)', main: true, stories: false }, () => headsetRound(shots));
