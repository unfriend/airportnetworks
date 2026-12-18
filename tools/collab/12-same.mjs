// The room test's round sameRound (--same): what it checks, docs/agents/testing.md ("Shared rooms").
import path from 'path';
import fs from 'fs';
import { check, clockOf, def, open, port, ready, roomInfo, shots, sleep, startRelay, stopRelay, until } from './head.mjs';
import { HEADSET_STORY } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, awaySpot, frameFor, frames, headAt, walk, xrInstall } from './kit.mjs';

// Everyone into one story (the owner, 7 December 2026: "i have for example 20 headsets in one physical room and i want to put
// them all in the same story as if they clicked the card and entered it", locked "until i release", the other circles not
// shown meanwhile): a page in developer mode (the operator) and two pretend headsets standing at their seats, one in a story's
// circle and one in none; then a late page that becomes a headset. A room of its own with a story's circle and the lobby
// and no All stories circle, so the room's key same makes one where a page makes the room's arc. dir (--shots): the headset's
// Debug tab with its row, its page while it holds, and the page's dialog row
async function sameRound(dir) {
  const K1 = HEADSET_STORY, KS = 'qubits', AID = 'all01', T = 'Everyone is in one story';
  const A = await open('#stories');
  await A.evaluate(() => HOST.dev.set(true));
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code), aId = await A.evaluate(() => HOST.collab.id);
  const S1p = { x: 1.8, z: -2.6, yaw: -0.3 }, LBp = { x: -2.2, z: 1.6, yaw: 0.4 };
  await A.evaluate(([k, a, b]) => { HOST.collab.add(k, a); HOST.collab.add('lobby', b); }, [K1, S1p, LBp]);
  await until(A, () => HOST.collab.stations().length === 2 && !HOST.collab.internals().pending.size, null, 5000);
  const H1 = await open('#s=' + rc, { width: 320, height: 200 }), H2 = await open('#s=' + rc, { width: 320, height: 200 });
  const two = p => until(p, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 2, null, 20000);
  await two(H1); await two(H2);
  await ready(H1, 'airports'); await ready(H2, 'airports');
  // the control: the Shared dialog's row on a page in developer mode, none on a page without it (whose sameSet is refused).
  // (shown read from its style, not only the attribute: '#shared .row' displays every row, and a row with hidden set still
  // showed until index.html's '#shared .row[hidden]')
  const noDev = await H2.evaluate(k => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-same'), out = { row: !!r, hidden: !r || r.hidden, shown: !!r && getComputedStyle(r).display !== 'none', set: HOST.collab.sameSet(k), dev: HOST.dev.on() }; HOST.collab.dialog(false); return out; }, KS);
  const dlgA = await A.evaluate(() => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-same'), rb = document.querySelector('[data-sh="samerelease"]');
    const out = { shown: !!r && !r.hidden && getComputedStyle(r).display !== 'none', n: document.querySelectorAll('#shSame option').length, want: HOST.stories().length, rel: !!rb && rb.hidden }; HOST.collab.dialog(false); return out; });
  check('one story: a page in developer mode has the Shared dialog\'s row (every story to pick, no Release yet); a page without developer mode has none, and its sameSet is refused',
    noDev.row && noDev.hidden && !noDev.shown && noDev.set === false && !noDev.dev && dlgA.shown && dlgA.n === dlgA.want && dlgA.n > 2 && dlgA.rel, JSON.stringify({ noDev, dlgA }));
  // both headsets line up through the shared space, standing far from every circle; the first then walks into the story's
  const hs = [H1, H2];
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  const enter = async H => {
    await H.evaluate(() => HOST.room.sharedAlign(true));
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 400);
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  };
  for (const H of hs) await enter(H);
  const al = await alignedAll(hs);
  const sts = await A.evaluate(() => HOST.collab.stations()), S1 = sts.find(s => s.story === K1), LB = sts.find(s => s.kind === 'lobby');
  const in1 = await walk(H1, S1, K1, 0, 150000);
  const where = H => H.evaluate(() => ({ mine: HOST.collab.mine(), key: HOST.curKey, away: HOST.room.away(), same: HOST.collab.same() }));
  const w0 = await where(H2);
  check('one story: both headsets line up; the first walks into the story\'s circle, the second stands in none', al.every(Boolean) && in1 && !w0.mine && w0.away, JSON.stringify({ al, in1, w0 }));
  // on, from the dialog's row, with the circles locked (the room's switch: neither the key nor the circle it makes is refused
  // by it; unlocked again once everyone is in): the room's All stories circle (none: one made at the room's origin, a
  // circle beside the others) on that story from its start, playing, and the room's key
  await A.evaluate(() => HOST.collab.lock(true));
  const lk0 = await until(A, () => HOST.collab.locked && !HOST.collab.internals().pending.size, null, 3000) && await until(H1, () => HOST.collab.locked, null, 3000);
  const on = await A.evaluate(k => { HOST.collab.dialog(true); const sp = document.querySelector('#shSame'); sp.value = k; document.querySelector('[data-sh="same"]').click(); const v = HOST.collab.same(); HOST.collab.dialog(false); return v; }, KS);
  const made = await until(A, ([id, k]) => { const s = HOST.collab.station(id); return !!s && s.kind === 'all' && s.story === k && !HOST.collab.internals().pending.size; }, [AID, KS], 5000);
  const a0 = await A.evaluate(id => { const s = HOST.collab.station(id); return { s: s && { x: s.x, z: s.z, yaw: s.yaw, arc: s.arc, sync: s.sync }, play: HOST.collab.val('st.' + id + '.play'), same: HOST.collab.val('same') }; }, AID);
  check('one story: Everyone into this story (the dialog, the circles locked) makes the room\'s All stories circle where a page makes the arc (the room had none: a circle beside the others) on that story, from its start, playing; the room\'s key names it',
    lk0 && !!on && on.on === true && on.st === AID && on.story === KS && made && !!a0.s && a0.s.x === 0 && a0.s.z === 0 && a0.s.arc === false && a0.s.sync === false &&
    !!a0.play && a0.play.mode === 'story' && a0.play.t === 0 && (a0.play.playing === true || (!!a0.play.hold && a0.play.hold.by === aId)) && !!a0.same && a0.same.by === aId && a0.same.on === true, JSON.stringify({ lk0, on, made, a0 }));
  // every headset at that circle at once, wherever it was, with the story; the page follows it
  const pulled = async H => {
    let ok = false;
    for (let i = 0; i < 60 && !ok; i++) { await frames(H, 300); ok = await H.evaluate(([id, k]) => HOST.collab.mine() === id && HOST.curKey === k, [AID, KS]); }
    ok = ok && await ready(H, KS, 150000);
    if (ok) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 300); }
    return ok;
  };
  const pp = await Promise.all(hs.map(pulled));
  const okA = await until(A, id => HOST.collab.following() === id, AID, 8000) && await ready(A, KS);
  // (v329: held at 0 until the page's own copy has loaded, then from 0, playing: since counts from then)
  const p1 = await until(A, id => { const v = HOST.collab.val('st.' + id + '.play'); return !!v && v.playing === true; }, AID, 40000) ? await A.evaluate(id => HOST.collab.val('st.' + id + '.play'), AID) : null;
  await Promise.all(hs.map(H => frames(H, 300)));
  const since = p1 ? (await A.evaluate(() => HOST.collab.now()) - p1.at) / 1000 : 0;
  const c1 = await clockOf(H1), c2 = await clockOf(H2), ca = await clockOf(A), w1 = await where(H1), w2 = await where(H2);
  const playing = c => c[0] === 'story' && c[1] && c[2] < since + 2;
  const lkP = await A.evaluate(() => HOST.collab.locked);
  await A.evaluate(() => HOST.collab.lock(false));
  const lk1 = await until(H1, () => !HOST.collab.locked, null, 3000) && await until(H2, () => !HOST.collab.locked, null, 3000);
  check('one story: both headsets (one in another story\'s circle, one in none) are live at that circle at once, the story from its start, playing (the circles locked meanwhile); the page follows it',
    lkP && lk1 && pp.every(Boolean) && okA && w1.mine === AID && w2.mine === AID && !w1.away && !w2.away && playing(c1) && playing(c2) && ca[0] === 'story' && ca[1], JSON.stringify({ lkP, lk1, pp, okA, w1, w2, c1, c2, ca, since }));
  // nothing of the other circles drawn or pointable in either headset (their rings, cards and icons; the lobby's too)
  const others = H => H.evaluate(id => { const X = window.__xr; for (let k = 0; k < 3; k++) X.step(); const O = HOST.collab.overlay();
    return [...O.rings.entries()].filter(([i]) => i !== id).map(([i, o]) => ({ id: i, ring: o.ring.visible, hit: O.hit.includes(o.ring) || O.hit.includes(o.ball), icon: o.icon.g.visible,
      card: !!(O.cards.get(i) && O.cards.get(i).mesh.visible) })); }, AID);
  const seen = o => o.ring || o.hit || o.icon || o.card;
  const othersWhen = async (H, want) => { const t0 = Date.now(); let r; do { await frames(H, 300); r = await others(H); } while (!want(r) && Date.now() - t0 < 8000); return r; };
  const [o1, o2] = await Promise.all(hs.map(H => othersWhen(H, r => r.length === 2 && !r.some(seen))));
  check('one story: nothing of the other circles is drawn or pointable in either headset (no ring, card or icon, the lobby\'s neither)', o1.length === 2 && o2.length === 2 && ![...o1, ...o2].some(seen), JSON.stringify({ o1, o2 }));
  // walking into another circle does nothing: the first headset still stands in the story's circle it was in, the second
  // walks into the lobby's
  await H2.evaluate(h => window.__xr.head(h), headAt(LB, 0.2));
  await Promise.all(hs.map(H => frames(H, 2500)));
  const z1 = await where(H1), z2 = await where(H2);
  check('one story: walking into another circle does nothing (the story\'s circle stood in, the lobby walked into): both headsets stay in the story',
    z1.mine === AID && z1.key === KS && z2.mine === AID && z2.key === KS && !z2.away, JSON.stringify({ z1, z2 }));
  // the Stories button, Back to the lobby and another story picked at that circle are refused, with a notice
  const sb = await H1.evaluate(() => ({ r: HOST.room.allBack(), notes: HOST.collab.notes().map(n => n.title) }));
  const lb = await H2.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step(); const r = HOST.collab.menuFind('tolobby'), ok = !!(r && r.fn); if (ok) r.fn();
    X.step(); HOST.collab.panelOpen(false); X.step(); return { ok, notes: HOST.collab.notes().map(n => n.title), mine: HOST.collab.mine() }; });
  const pk = await A.evaluate(([id, k]) => HOST.collab.allPickAt(id, k), [AID, K1]);
  await sleep(600);
  const st1 = await A.evaluate(id => (HOST.collab.station(id) || {}).story, AID), m2 = await H2.evaluate(() => HOST.collab.mine());
  check('one story: the Stories button, Back to the lobby and another story picked at that circle are refused, the headsets with a notice',
    sb.r === false && sb.notes.includes(T) && lb.ok && lb.notes.includes(T) && lb.mine === AID && m2 === AID && pk === false && st1 === KS, JSON.stringify({ sb, lb, pk, st1, m2 }));
  // the headset's control: the Debug tab's row in developer mode opens its page (every story, Everyone into this story,
  // Release); a headset without developer mode has no such row
  const dv = await H1.evaluate(async () => { HOST.dev.set(true); await HOST.dev.load(true); HOST.dev.gotIt(); return HOST.dev.on() && HOST.dev.seen(); });
  const mp = await H1.evaluate(k => { const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step(); const r = HOST.collab.menuFind('same'), ok = !!(r && r.fn), label = r && r.label; if (ok) r.fn();
    X.step(); X.step(); const ids = HOST.collab.menuIds(); return { ok, label, pick: ids.includes('same:pick:' + k), go: ids.includes('same:go'), rel: ids.includes('same:release'), back: ids.includes('same:back') }; }, KS);
  const nd = await H2.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); X.step(); const r = HOST.collab.menuFind('same'); HOST.collab.panelOpen(false); X.step(); return !!r; });
  if (dir) {
    fs.mkdirSync(dir, { recursive: true });
    const pic = async (p, f, fn, a) => { const u = await p.evaluate(fn, a); if (u) fs.writeFileSync(path.join(dir, f), Buffer.from(u.split(',')[1], 'base64')); };
    // (the menu's canvas as drawn: the page, then the Debug tab with its row; the menu as tall as what it shows)
    const menuPic = pg => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); if (pg) { const r = HOST.collab.menuFind('same'); if (r && r.fn) r.fn(); } X.step(); X.step();
      const P = HOST.collab.overlay().panel, h = P.vis || P.h, c = document.createElement('canvas'); c.width = P.w; c.height = Math.min(P.h, h); c.getContext('2d').drawImage(P.ctx.canvas, 0, 0); return c.toDataURL('image/png'); };
    await pic(H1, 'same-1-page.png', menuPic, true);
    await pic(H1, 'same-2-debug.png', menuPic, false);
    await A.evaluate(() => { HOST.collab.dialog(true); document.querySelector('#shared .sh-same').scrollIntoView({ block: 'center' }); });
    await sleep(400);
    await A.screenshot({ path: path.join(dir, 'same-3-dialog.png') });
    await A.evaluate(() => HOST.collab.dialog(false));
  }
  check('one story: a headset in developer mode has One story: on on its Debug tab, opening its page (the stories, Everyone into this story, Release, Back); one without developer mode has no such row',
    dv && mp.ok && mp.label === 'One story: on' && mp.pick && mp.go && mp.rel && mp.back && !nd, JSON.stringify({ dv, mp, nd }));
  // a page joining while it holds follows that circle at once; it then starts a headset session and is pulled in there too
  const B = await open('#s=' + rc, { width: 320, height: 200 });
  const bOk = await until(B, id => HOST.collab.following() === id, AID, 20000) && await ready(B, KS, 150000), bc = await clockOf(B);
  await enter(B);
  const bAl = (await alignedAll([B]))[0], bIn = bAl && await pulled(B), wb = await where(B);
  check('one story: a late joiner is pulled in at once: a page follows that circle, in step, and as it starts its headset session that headset is live there',
    bOk && bc[0] === 'story' && bc[1] && bAl && bIn && wb.mine === AID && wb.key === KS && !wb.away, JSON.stringify({ bOk, bc, bAl, bIn, wb }));
  // a relay restart (as at every push to dev): the room comes back from its pages (refilled), the key with it, and every
  // headset is still held at that circle with the story, the other circles still hidden
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  const keep = port;
  await stopRelay();
  await sleep(400);
  await startRelay(keep);
  const reopen = p => until(p, ([n, id]) => HOST.collab.status === 'open' && HOST.collab.stations().length === n && !!HOST.collab.same() && HOST.collab.same().st === id, [3, AID], 40000);
  const rs = await Promise.all([A, H1, H2, B].map(reopen));
  let rk = {};
  for (let k = 0; k < 30 && !(rk.same && rk.same.v && rk.same.v.on === true); k++) { rk = (await roomInfo(rc).catch(() => ({}))).keys || {}; if (!(rk.same && rk.same.v && rk.same.v.on === true)) await sleep(200); }
  await Promise.all([H1, H2, B].map(H => frames(H, 1500)));
  const q1 = await where(H1), q2 = await where(H2), qb = await where(B), qo = await Promise.all([H1, H2].map(H => othersWhen(H, r => r.length === 2 && !r.some(seen))));
  check('one story: a relay restart (as at a push) keeps it: the room comes back with its key, every headset still at that circle with the story, the other circles still hidden',
    rs.every(Boolean) && !!rk.same && rk.same.v.on === true && rk.same.v.st === AID && rk.same.v.story === KS && [q1, q2, qb].every(w => w.mine === AID && w.key === KS && !w.away) &&
      qo.every(r => r.length === 2 && !r.some(seen)), JSON.stringify({ rs, same: rk.same && rk.same.v, q1, q2, qb, qo }));
  // the circle's story changed by another way than a pick (its record written from another device; a pick, allPickAt, is
  // refused): the device that set it (the page) puts it back from its start, and the headsets stay in (or come back to) it
  const KX = await H2.evaluate(k => (HOST.stories().find(m => m.key === 'hello') || HOST.stories().find(m => m.key !== k) || {}).key, KS);
  const pb0 = await A.evaluate(() => HOST.collab.now());
  await H2.evaluate(([id, k]) => { const v = Object.assign({}, HOST.collab.val('st.' + id), { story: k }); delete v.ts; delete v.h; HOST.collab.publish([['st.' + id, v]]); }, [AID, KX]);
  const put = await until(A, ([id, k, t0]) => { const s = HOST.collab.station(id), p = HOST.collab.val('st.' + id + '.play'); return !!s && s.story === k && !!p && p.t === 0 && p.at >= t0 && !HOST.collab.internals().pending.size; }, [AID, KS, pb0], 8000);
  await Promise.all([H1, H2, B].map(H => frames(H, 3500)));   // (a story started meanwhile is put right by the pump within 3 s)
  const stays = async H => { let ok = false; for (let i = 0; i < 80 && !ok; i++) { ok = await H.evaluate(([id, k]) => HOST.collab.mine() === id && HOST.curKey === k && (HOST.collab.station(id) || {}).story === k, [AID, KS]); if (!ok) await frames(H, 300); } return ok && await ready(H, KS, 150000); };
  const pbH = await Promise.all([H1, H2, B].map(stays)), rkP = ((await roomInfo(rc)).keys || {})['st.' + AID];
  check('one story: its circle\'s story changed by another way (the record written from another device, not a pick) is put back, from its start, by the device that set it; every headset is in that story again',
    !!KX && KX !== KS && put && pbH.every(Boolean) && !!rkP && rkP.v.story === KS, JSON.stringify({ KX, put, pbH, rk: rkP && rkP.v }));
  // Release, from the headset's page: everything as before; everyone stays in that story at that circle (the first still
  // standing in the story's circle, the second in the lobby's: they wait until they step out), the other circles drawn again
  const rel = await H1.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step(); const pg = HOST.collab.menuFind('same'); if (pg && pg.fn) pg.fn(); X.step(); X.step();
    const r = HOST.collab.menuFind('same:release'), ok = !!(r && r.fn); if (ok) r.fn();
    X.step(); HOST.collab.panelOpen(false); X.step(); return ok; });
  const off = await until(A, () => !HOST.collab.same() && HOST.collab.val('same') && HOST.collab.val('same').on === false, null, 5000) && await until(H2, () => !HOST.collab.same(), null, 5000) && await until(B, () => !HOST.collab.same(), null, 5000);
  await Promise.all([H1, H2, B].map(H => frames(H, 2500)));
  const r1 = await where(H1), r2 = await where(H2), rb = await where(B), [e1, e2] = await Promise.all([H1, H2].map(H => othersWhen(H, r => r.length === 2 && r.every(o => o.icon))));
  check('one story: Release (the headset\'s page) gives everything back: everyone stays in that story at that circle, those standing in another circle or the lobby too, and the other circles\' icons show again',
    rel && off && r1.mine === AID && r1.key === KS && r2.mine === AID && r2.key === KS && rb.mine === AID && e1.every(o => o.icon) && e2.every(o => o.icon), JSON.stringify({ rel, off, r1, r2, rb, e1, e2 }));
  // and a headset leaves as usual: stepped out of the story's circle it stood in and back in, it walks into it
  const sp = await awaySpot(H1, S1);
  if (sp) { await H1.evaluate(h => window.__xr.head(h), headAt({ x: sp[0], z: sp[1] }, 0)); await frames(H1, 1500); }
  const back = !!sp && await walk(H1, S1, K1, 0, 150000);
  check('one story: after Release a headset leaves as usual: stepped out of the story\'s circle it stood in and back in, it walks into that story', back, JSON.stringify({ sp, back, w: await where(H1) }));
  for (const p of [A, H1, H2, B]) await p.context().close().catch(() => {});
}
// ------------------------------------------------ Everyone into one story (a room of its own) --
def('sameRound', { flag: 'same', about: 'only Everyone into one story (developer mode): sameRound, in a room of its own (main)', main: true, stories: false }, () => sameRound(shots));
