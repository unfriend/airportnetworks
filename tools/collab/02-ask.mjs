// --ask only the circles asked first (askRound, also in the main run after the ten-headset round: a room of its own with two
// story circles and the lobby; a page's dialog turns the room's switch on; a pretend headset walking into a circle enters
// nothing; the trigger on another circle's icon asks in front of it, Not now, closing by itself after 10 s, Go in entering
// it from elsewhere, the lobby's Go in ending the station; the menu's row turning it off and walking in working again;
// nothing written but look; with --shots ask-1-question.png);
import path from 'path';
import { angle, check, def, fmt, near, open, ready, roomInfo, shots, until } from './head.mjs';
import { HEADSET_STORY } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, awaySpot, frameFor, frames, goRoom, headView, ownPose, pointAt, rigAt, rigOf, walk, xrInstall } from './kit.mjs';

// ---- circles asked first (askRound; --ask runs only it, also in the main run after the ten-headset round): a room of its
// own with two story circles and Back to the lobby, a page and a pretend headset, both with v120's default (no
// collabAskDefault). A fresh room asks first with nobody having written look's ask (the page, the headset, the dialog's
// button); a page's Shared dialog turns it to walk in (look's ask false written, the headset too) and back to ask first
// (look's ask true); no ring drawn or pointable then, the cards and icons staying, Show all rings bringing them
// back (v119); the headset walking into a circle and standing there 3 s enters nothing; the trigger on another station's
// icon (pointed at first) opens the question in front of it (that circle's title, in its colour, Go in and Not now; no
// notice); Not now closes it; opened again it closes by itself after 10 s; Go in enters (its live station, the story at its
// circle, its presence there); the lobby by Go in ends it, and so does walking into it (still walked into, its ring
// hidden), the story loaded hearing both (a stub for HOST.cur.lobby, the studio's); Go in pressed while standing in the
// lobby holds; the menu's row turns the switch off for the room, and walking in works again; nothing written to the room
// but look. Then a studio circle: at it, HOST.collab.hideOthers(true) hides every other station's ring, card and icon,
// nothing of them pointable and none walked into but the lobby, and it lapses as the station ends there. dir: pictures (ask-*.png)
async function askRound(dir) {
  const K1 = 'qubits', K2 = HEADSET_STORY;
  const A = await open('#stories', null, false, true);   // (v120's default: a room that never wrote ask asks first)
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(k => { HOST.collab.add(k[0], { x: 0, z: 0, yaw: 0 }); HOST.collab.add(k[1], { x: 1.8, z: -2.6, yaw: -0.3 }); HOST.collab.add('lobby', { x: -1.8, z: -2.6, yaw: 0.3 }); }, [K1, K2]);
  await until(A, () => HOST.collab.stations().length === 3 && !HOST.collab.internals().pending.size, null, 5000);
  const H = await open('#s=' + rc, { width: 320, height: 200 }, false, true);
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 3, null, 20000);
  await ready(H, 'airports');
  const aId = await A.evaluate(() => HOST.collab.id), hId = await H.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => HOST.room.sharedAlign(true));
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  // (frames until it is aligned, 30 s at most, as the arc round waits: through the shared space a busy machine may take a
  // while, and 300 ms of frames were not always enough here)
  for (let t0 = Date.now(); ;) { await frames(H, 300); if (await H.evaluate(() => HOST.room.aligned) || Date.now() - t0 > 30000) break; }
  const sts = await A.evaluate(() => HOST.collab.stations()), S1 = sts.find(s => s.story === K1), S2 = sts.find(s => s.story === K2), SL = sts.find(s => s.kind === 'lobby');
  check('ask: the pretend headset aligns in a room of its own with two story circles and the lobby', await H.evaluate(() => HOST.room.aligned) && !!S1 && !!S2 && !!SL, JSON.stringify([await H.evaluate(() => HOST.room.aligned), !!S1, !!S2, !!SL, sts.map(s => s.story || s.kind)]));
  // the question in front of the headset: { id, title (its canvas's), vis, d (from the head), hit (pointable) } or null
  const asked = () => H.evaluate(() => { window.__xr.step(); const a = HOST.collab.asking(), S = HOST.collab.overlay().ask, X = window.__xr;
    const head = new THREE.Vector3().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
    return a && { id: a.id, left: a.left, title: S.sig.split('|')[1], vis: S.mesh.visible, d: +S.mesh.position.distanceTo(head).toFixed(2), hit: HOST.collab.overlay().hit[0] === S.mesh, top: !S.mesh.material.depthTest && S.mesh.renderOrder >= 54 }; });
  // the trigger on station id's icon, pointed at first (the unseen ball round it)
  const askAt = async id => {
    const t = await H.evaluate(id => HOST.collab.overlay().rings.get(id).ball.getWorldPosition(new THREE.Vector3()).toArray(), id), on = await pointAt(H, t);
    await H.evaluate(() => { HOST.cur.peek('XR.ctrls')[0].wantPress = true; });
    await frames(H, 300);
    await H.evaluate(() => window.__xr.ctrl(0, null));
    return on;
  };
  // a press on the question's button (its region on the canvas, by the ray), as a person's trigger does
  const askPress = id => H.evaluate(async id => {
    const X = window.__xr, V = THREE.Vector3, S = HOST.collab.overlay().ask, r = S.regions.find(q => q.id === id);
    if (!r || !S.mesh.visible) return 'no ' + id;
    const p = S.mesh.localToWorld(new V(((r.x + r.w / 2) / S.w - 0.5) * S.mw, (0.5 - (r.y + r.h / 2) / S.h) * S.mw * S.h / S.w, 0));
    const head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()), o = head.clone().add(new V(0.1, -0.25, 0));
    X.aim(0, new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), p.clone().sub(o).normalize()), new V(1, 1, 1)));
    X.step(); X.step();
    const h = HOST.collab.internals().hov.get(0);
    if (!h || h.target.kind !== 'ask') return 'pointed at ' + JSON.stringify(h && h.target);
    HOST.cur.peek('XR.ctrls')[0].wantPress = true;
    for (let k = 0; k < 6; k++) { X.step(); await new Promise(res => setTimeout(res, 30)); }
    try { X.ctrl(0, null); X.step(); } catch (e) { /* (Go in: the next story is loading, its controllers not there yet) */ }
    return 'pressed';
  }, id);
  const menu = id => H.evaluate(async id => {
    const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step();
    const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn();
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
    HOST.collab.panelOpen(false); X.step();
    return !!(r && r.fn);
  }, id);
  // a press on the question's button by the right index fingertip (a tracked hand): hovered 4 cm in front of it, then
  // within 1.5 cm, then pulled back; { hov: the button hovered, closed: the question gone after }
  const askPoke = id => H.evaluate(async id => {
    const X = window.__xr, V = THREE.Vector3, M4 = THREE.Matrix4, S = HOST.collab.overlay().ask, r = S.regions.find(q => q.id === id);
    if (!r || !S.mesh.visible) return { no: id };
    const tip = { world: new M4() }, keep = X.session.inputSources[0];
    X.session.inputSources[0] = { handedness: 'right', targetRayMode: 'tracked-pointer', gamepad: null, targetRaySpace: { world: X.W.local.clone() }, hand: new Map([['index-finger-tip', tip]]) };
    const at = d => S.mesh.localToWorld(new V(((r.x + r.w / 2) / S.w - 0.5) * S.mw, (0.5 - (r.y + r.h / 2) / S.h) * S.mw * S.h / S.w, d));
    const tipAt = v => { tip.world = X.W.local.clone().multiply(new M4().makeTranslation(v.x, v.y, v.z)); };
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); } };
    tipAt(at(0.04)); await steps(2);
    const hov = HOST.collab.overlay().ask.hover;
    tipAt(at(0.005)); await steps(2);
    tipAt(at(0.06)); await steps(1);
    if (keep) X.session.inputSources[0] = keep; else X.session.inputSources.length = 0;
    await steps(1);
    return { hov, closed: !HOST.collab.asking() };
  }, id);
  const where = () => H.evaluate(() => ({ mine: HOST.collab.mine(), away: HOST.room.away(), key: HOST.curKey, placing: HOST.room.placing() }));
  // every station's ring, icon and card as the headset draws them (a few frames first), the live one's left out on ask: ring
  // drawn, hit (the ring pointable), icon (drawn and pointable), card (drawn)
  const rings = live => H.evaluate(live => { const X = window.__xr; for (let k = 0; k < 3; k++) X.step(); const O = HOST.collab.overlay(), mine = HOST.collab.mine();
    return [...O.rings.entries()].filter(([id]) => !live || id !== mine).map(([id, o]) => ({ id, ring: o.ring.visible, hit: O.hit.includes(o.ring), icon: o.icon.g.visible && O.hit.includes(o.ball),
      card: !!(O.cards.get(id) && O.cards.get(id).mesh.visible) })); }, !!live);
  // the same once want holds of them, or ms have passed (they fade over frames, and a page drawing in software steps few)
  const ringsWhen = async (want, ms, live) => { const t0 = Date.now(); let r; do { await frames(H, 300); r = await rings(live); } while (!want(r) && Date.now() - t0 < ms); return r; };
  // the story loaded hears each time this headset goes to the lobby (HOST.cur.lobby, the studio's): a stub counting them
  const stubLobby = () => H.evaluate(() => { window.__lobbyN = window.__lobbyN || 0; HOST.cur.lobby = () => { window.__lobbyN++; }; return window.__lobbyN; });
  const lobbyN = () => H.evaluate(() => window.__lobbyN || 0);
  // the Shared dialog's switch on page A: { was, now } as [its text, aria-pressed], pressed once (press false: read only)
  const dlgAsk = press => A.evaluate(async press => {
    HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 200));
    const b = () => document.querySelector('[data-sh="ask"]'), was = b() && [b().textContent, b().getAttribute('aria-pressed')];
    if (b() && press) b().click();
    await new Promise(r => setTimeout(r, 200));
    const now = b() && [b().textContent, b().getAttribute('aria-pressed')];
    HOST.collab.dialog(false);
    return { was, now };
  }, press);
  // what the headset holds of look's ask, said when a wait for it fails
  const hsLook = () => H.evaluate(() => { const I = HOST.collab.internals(), e = I.keys && I.keys.get('look'); return { welcomed: I.welcomed, ws: I.ws && I.ws.readyState, look: e ? { seq: e.seq, ask: e.v && e.v.ask } : null }; });
  try {
    // (v120) asked first by default: in this fresh room nobody has written look's ask, and the page, the headset and the
    // dialog's button all say ask first
    const lk0 = (await roomInfo(rc)).keys.look, d0 = await dlgAsk(false);
    const af0 = await H.evaluate(() => [HOST.collab.askDefault(), HOST.collab.askFirst()]), afA = await A.evaluate(() => [HOST.collab.askDefault(), HOST.collab.askFirst()]);
    check('ask: a fresh room asks first by default, with nobody having written look\'s ask (the page, the headset and the dialog\'s button)', (!lk0 || lk0.v.ask === undefined) &&
      af0.join() === 'true,true' && afA.join() === 'true,true' && d0.was && d0.was.join() === 'Circles: ask first,true', JSON.stringify({ look: lk0 && lk0.v, af0, afA, d0 }));
    // the dialog's switch turns it to walk in for the room: look's ask false written, the headset too
    const q0 = (await roomInfo(rc)).seq;
    const d1 = await dlgAsk(true);
    const off1 = await until(H, () => !HOST.collab.askFirst(), null, 15000), lk1 = (await roomInfo(rc)).keys.look;
    check('ask: the Shared dialog\'s switch turns the circles to walk in for the room (look\'s ask false written), the headset too', off1 && d1.was && d1.was.join() === 'Circles: ask first,true' &&
      d1.now.join() === 'Circles: walk in,false' && !!lk1 && lk1.v.ask === false && lk1.by === aId, JSON.stringify({ d1, off1, look: lk1, headset: off1 ? null : await hsLook() }));
    // and back to ask first: the room's (look's ask true), for the headset too
    const dlg = await dlgAsk(true);
    // (the key comes in with the socket's message, set at once; a machine loaded with software drawing once took more
    // than 5 s to deliver it, so a longer wait, and what the headset holds is said if it never comes)
    const on = await until(H, () => HOST.collab.askFirst(), null, 15000), lk = (await roomInfo(rc)).keys.look;
    const hs = on ? null : await hsLook();
    check('ask: a page\'s Shared dialog turns the circles to ask first again for the room (look\'s ask true), the headset too', on && dlg.was && dlg.was.join() === 'Circles: walk in,false' && dlg.now.join() === 'Circles: ask first,true' &&
      !!lk && lk.v.ask === true, JSON.stringify({ dlg, on, look: lk && lk.v, headset: hs }));
    // (v119) asked first, no ring is drawn or pointable, before any circle too and the lobby's as well; the cards and icons
    // stay (they are what is pressed); Show all rings brings every ring back, and off again they go
    const r0 = await ringsWhen(r => r.every(x => !x.ring), 8000), ra = await H.evaluate(() => HOST.collab.allRings(true));
    const r1 = await ringsWhen(r => r.every(x => x.ring && x.hit), 8000);
    await H.evaluate(() => HOST.collab.allRings(false));
    const r2 = await ringsWhen(r => r.every(x => !x.ring), 8000);
    check('ask: asked first, no ring is drawn or pointable (the lobby\'s too), the cards and icons stay; Show all rings brings them back, off again they go',
      r0.length === 3 && r0.every(r => !r.ring && !r.hit && r.icon && r.card) && ra && r1.length === 3 && r1.every(r => r.ring && r.hit) && r2.every(r => !r.ring && !r.hit && r.icon && r.card), JSON.stringify({ r0, r1, r2 }));
    // walking into a circle and standing there 3 s enters nothing
    await goRoom(H, S1.x, 1.6, S1.z, 0);
    await frames(H, 3000);
    const w1 = await where();
    check('ask: with the circles asked first, walking into a circle and standing there 3 s enters nothing', !w1.mine && w1.away && w1.key !== K1, JSON.stringify(w1));
    // the trigger on another station's icon: the question, with that circle's title, in front of the headset, on top and pointable; no notice
    const n0 = await H.evaluate(() => HOST.collab.notes().length);
    const p1 = await askAt(S2.id), a1 = await asked(), n1 = await H.evaluate(() => HOST.collab.notes().slice(-1)[0]), t2 = await H.evaluate(k => HOST.meta(k).title, K2);
    if (dir) await headView(H, path.join(dir, 'ask-1-question.png'), -0.2, -0.15, [960, 600]);
    check('ask: the trigger on another station\'s icon opens the question in front of the headset (its title, on top, pointable; no notice)', p1 === S2.id && !!a1 && a1.id === S2.id && a1.title === t2 && a1.vis &&
      a1.d > 0.8 && a1.d < 1 && a1.hit && a1.top && (await H.evaluate(() => HOST.collab.notes().length)) === n0, JSON.stringify({ p1, a1, t2, n1 }));
    // Not now closes it, and nothing is entered
    const nn = await askPress('ask:not'), a2 = await asked(), w2 = await where();
    check('ask: Not now closes the question and enters nothing', nn === 'pressed' && !a2 && !w2.mine && w2.away, JSON.stringify({ nn, a2, w2 }));
    // opened again, it closes by itself after 10 s
    await askAt(S2.id);
    const a3 = await asked(), t0 = Date.now();
    await frames(H, 7500);
    const a4 = await asked();
    // (its age counted from when it opened: the time it had left when first read, as opening it may take a loaded machine a while)
    const gone = await until(H, () => { window.__xr.step(); return !HOST.collab.asking(); }, null, 4000), after = (Date.now() - t0) / 1000 + (a3 ? (10000 - a3.left) / 1000 : 0), w3 = await where();
    check(`ask: the question closes by itself after 10 s (gone after ${after.toFixed(1)} s), entering nothing`, !!a3 && !!a4 && gone && after > 9.5 && after < 12 && !w3.mine, JSON.stringify({ a3, a4, after, w3 }));
    // Not now pressed by the right index fingertip
    await askAt(S2.id);
    const pk = await askPoke('ask:not'), w3b = await where();
    check('ask: the right index fingertip presses the question\'s buttons (Not now, hovered first)', pk.hov === 'ask:not' && pk.closed && !w3b.mine, JSON.stringify({ pk, w3b }));
    // (asking, Not now and the time running out wrote nothing to the room)
    const quiet = Object.entries((await roomInfo(rc)).keys).filter(([, e]) => e.seq > q0 && e.by === hId).map(([k]) => k);
    check('ask: the headset wrote nothing to the room while it asked, said Not now and let the question close', !quiet.length, JSON.stringify(quiet));
    // Go in: its live station (the headset still standing in the other circle), the story at its circle, its presence there
    await askAt(S2.id);
    const gi = await askPress('ask:go');
    let inS2 = false;
    for (let k = 0; k < 60 && !inS2; k++) { await frames(H, 300); inS2 = await H.evaluate(k => HOST.curKey === k, K2); }
    inS2 = inS2 && await ready(H, K2, 150000);
    if (inS2) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 600); }
    const w4 = await where(), rig = await rigOf(H), want = rigAt(S2, ownPose(H, LOCAL)), pres = await until(A, ([h, s]) => { const P = HOST.collab.people().get(h); return !!P && P.st === s; }, [hId, S2.id], 5000);
    check('ask: Go in enters that circle (its live station, its story placed at its circle, the presence there), the headset standing elsewhere', gi === 'pressed' && inS2 && w4.mine === S2.id && !w4.away && w4.placing &&
      near(rig.slice(0, 3), want.slice(0, 3), 0.02) && angle(rig[3], want[3]) < 0.02 && pres, JSON.stringify({ gi, inS2, w4, rig: fmt(rig), want: fmt(want), pres }));
    // still standing in the first circle: nothing enters it
    await frames(H, 2500);
    const w5 = await where();
    check('ask: standing in another circle after Go in enters nothing', w5.mine === S2.id, JSON.stringify(w5));
    // Back to the lobby by Go in: the live station ends (away, every circle shown again), and the story loaded hears it
    await stubLobby();
    await askAt(SL.id);
    const a6 = await asked(), gl = await askPress('ask:go');
    await frames(H, 600);
    const w6 = await where(), l6 = await lobbyN();
    check('ask: the lobby asks too (Back to the lobby), and its Go in ends the station (away, in no circle); the story loaded hears it (HOST.cur.lobby)', !!a6 && a6.id === SL.id && a6.title === 'Back to the lobby' && gl === 'pressed' && !w6.mine && w6.away && l6 === 1,
      JSON.stringify({ a6, gl, w6, l6 }));
    // (v119) the lobby is still walked into with the circles asked first, its ring hidden: from a story (Go in), walking
    // into it ends the station and the story loaded hears it again
    await askAt(S2.id);
    const g7 = await askPress('ask:go');
    await frames(H, 800);
    const w7 = await where();
    await stubLobby();
    await goRoom(H, SL.x, 1.6, SL.z, 0);
    await frames(H, 2500);
    const w8 = await where(), l8 = await lobbyN(), lr = (await rings()).find(r => r.id === SL.id);
    check('ask: asked first, the lobby is still walked into (its ring hidden): standing in it 1 s ends the station, and the story loaded hears it',
      g7 === 'pressed' && w7.mine === S2.id && !w8.mine && w8.away && l8 === 2 && !!lr && !lr.ring && !lr.hit, JSON.stringify({ g7, w7, w8, l8, lr }));
    // Go in pressed while standing in the lobby: not taken back to the lobby until the headset has stepped out of it
    await askAt(S2.id);
    const g9 = await askPress('ask:go');
    await frames(H, 2500);
    const w9 = await where(), l9 = await lobbyN();
    check('ask: Go in pressed while standing in the lobby holds (not taken back there until you step out of it)', g9 === 'pressed' && w9.mine === S2.id && l9 === 2, JSON.stringify({ g9, w9, l9 }));
    // (v172) a circle of its own: set to walk in from a page, in a room that asks first, it is walked into (the others'
    // rings stay hidden); set back to the room's, it asks again (no ring)
    const sw = await A.evaluate(id => HOST.collab.stAsk(id, 'walk'), S1.id);
    await until(H, id => { window.__xr.step(); return HOST.collab.askFor(id) === false; }, S1.id, 8000);
    const r10 = await rings(), af10 = await H.evaluate(id => [HOST.collab.askFor(id), HOST.collab.circlesMode()], S1.id);
    await goRoom(H, S1.x, 1.6, S1.z, 0);
    let in10 = false;
    for (let k = 0; k < 40 && !in10; k++) { await frames(H, 300); in10 = (await where()).mine === S1.id; }
    const rec10 = (await roomInfo(rc)).keys['st.' + S1.id];
    await A.evaluate(id => HOST.collab.stAsk(id, ''), S1.id);
    const r11 = await ringsWhen(r => r.every(x => !x.ring), 15000), rec11 = (await roomInfo(rc)).keys['st.' + S1.id];
    check('ask: a circle set to walk in on its own (st\'s ask) is walked into in a room that asks first; back to the room\'s, its ring goes',
      sw && r10.filter(x => x.id !== S1.id).every(x => !x.ring) && af10[0] === false && af10[1] === 'mixed' && in10 &&
      !!rec10 && rec10.v.ask === 'walk' && !!rec11 && !('ask' in rec11.v) && r11.every(x => !x.ring), JSON.stringify({ sw, r10, af10, in10, rec10: rec10 && rec10.v, rec11: rec11 && rec11.v, r11 }));
    // (back at the other circle, as before this check, for the rounds after it: walked into, set so for the moment)
    if (in10 && await ready(H, K1, 150000)) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 600); }
    await A.evaluate(id => HOST.collab.stAsk(id, 'walk'), S2.id);
    await until(H, id => { window.__xr.step(); return HOST.collab.askFor(id) === false; }, S2.id, 8000);
    const in12 = await walk(H, S2, K2, 0, 150000);
    await A.evaluate(id => HOST.collab.stAsk(id, ''), S2.id);
    await until(H, id => { window.__xr.step(); return HOST.collab.askFor(id) === true; }, S2.id, 8000);
    // the menu's row turns the switch off for the room (out of every circle first); nothing written by the headset but look
    const sp1 = await awaySpot(H, S1);
    await goRoom(H, sp1[0], 1.6, sp1[1], 0);
    await frames(H, 300);
    const m1 = await menu('askfirst'), off = m1 && await until(A, () => !HOST.collab.askFirst(), null, 5000);
    // (besides look, at most what any headset arriving at a station writes: its story's state and view there)
    const ri = await roomInfo(rc), wrote = Object.entries(ri.keys).filter(([k, e]) => e.seq > q0 && e.by === hId && !new RegExp('^st\\.(' + S1.id + '|' + S2.id + ')\\.(x|view)$').test(k)).map(([k]) => k);
    check('ask: the headset menu\'s Circles row turns the circles back to walk in, for the room (look\'s ask false written); the headset wrote nothing else to the room but look',
      m1 && off && wrote.join() === 'look' && ri.keys.look.v.ask === false, JSON.stringify({ m1, off, wrote, look: ri.keys.look && ri.keys.look.v }));
    // walking in works again
    const in1 = await walk(H, S1, K1, 0, 150000);
    check('ask: switched off, walking into a circle enters it again', in1 && (await where()).mine === S1.id, JSON.stringify(await where()));
    // (v119) the other circles hidden at a studio station (HOST.collab.hideOthers, the studio's switch): another station's
    // ring, card and icon neither drawn nor pointable there; refused elsewhere; it lapses once the live station changes
    const no0 = await H.evaluate(() => HOST.collab.hideOthers(true));
    await H.evaluate(() => HOST.collab.hideOthers(false));
    await A.evaluate(() => HOST.collab.add('studio', { x: -1.8, z: 2.6, yaw: Math.PI }));
    await until(H, () => HOST.collab.stations().some(s => s.story === 'studio'), null, 5000);
    const SS = (await H.evaluate(() => HOST.collab.stations())).find(s => s.story === 'studio');
    const inS = !!SS && await walk(H, SS, 'studio', 0, 150000);
    await frames(H, 600);
    const v0 = await rings(true), on1 = await H.evaluate(() => HOST.collab.hideOthers(true));
    const v1 = await ringsWhen(r => r.every(x => !x.icon && !x.card), 8000, true), pt1 = await pointAt(H, await H.evaluate(id => HOST.collab.overlay().rings.get(id).ball.getWorldPosition(new THREE.Vector3()).toArray(), S1.id));
    await H.evaluate(() => window.__xr.ctrl(0, null));
    // (a circle hidden is not walked into: none of them is seen; the lobby, where the headsets charge, still is, which ends
    // the station, and the hiding lapses with it; then circles are walked into again)
    await goRoom(H, S1.x, 1.6, S1.z, 0);
    await frames(H, 2500);
    const wH3 = await where(), onH3 = await H.evaluate(() => HOST.collab.hideOthers());
    await goRoom(H, SL.x, 1.6, SL.z, 0);
    await frames(H, 2500);
    const wH4 = await where(), off3 = await H.evaluate(() => HOST.collab.hideOthers()), v2 = await ringsWhen(r => r.some(x => x.icon), 8000, true);
    const in3 = await walk(H, S1, K1, 0, 150000);
    check('ask: hideOthers at a studio station hides every other station\'s ring, card and icon (nothing of them pointable); refused elsewhere; a hidden circle is not walked into, the lobby still is, and the hiding lapses with the station; then circles are walked into again',
      no0 === false && inS && v0.some(r => r.icon) && on1 === true && v1.length === 3 && v1.every(r => !r.ring && !r.hit && !r.icon && !r.card) && pt1 === '' &&
      wH3.mine === SS.id && onH3 === true && !wH4.mine && off3 === false && v2.some(r => r.icon) && in3,
      JSON.stringify({ no0, inS, v0, on1, v1, pt1, wH3, onH3, wH4, off3, v2, in3 }));
  } finally {
    await H.evaluate(() => window.__xr.end()).catch(() => {});
    for (const p of [A, H]) await p.context().close();
  }
}
// --------------------------------------- circles asked first (a room of its own) --
def('askRound', { flag: 'ask', about: 'only the circles asked first: askRound, in a room of its own (main)', main: true, stories: false }, () => askRound(shots));
