// The room test's round presRound (--presenter): what it checks, docs/agents/testing.md ("Shared rooms").
import path from 'path';
import fs from 'fs';
import { base, check, def, errors, open, ready, shipsHere, shots, sleep, until } from './head.mjs';
import { HEADSET_STORY } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, framesUntil, headAt, xrInstall } from './kit.mjs';

// Presenter mode (plan row PR, FORMAT networks-78; developer mode, while Everyone into one story holds): a page without
// developer mode has no row and is refused; a page in developer mode switches presenter mode on with one story from its
// Shared dialog (it presents), two pretend headsets aligned and pulled in, each told once; the page reloads (a new id) and
// takes its place back; it hands presenting to the first headset from the dialog's list; both walk into the circle; the
// second headset's ray is not drawn, its press on the story's panel acts on nothing (a notice), its grip carries nothing,
// its limited menu's Play and Start again are greyed, its menu opens with its ray and a press on it works; the presenter's
// press works for everyone and it sees the other's presence without its ray; handed to the second headset from the first's own Debug page, it swaps;
// Release gives everyone their hands back. dir: pictures (pres-*.png)
async function presRound(dir) {
  const KS = 'qubits', T = 'The presenter is pointing', TH = 'The host is presenting';
  const A = await open('#stories');
  await A.evaluate(() => HOST.dev.set(true));
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code), aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(k => HOST.collab.add(k, { x: 1.8, z: -2.6, yaw: -0.3 }), HEADSET_STORY);
  await until(A, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
  const H1 = await open('#s=' + rc, { width: 320, height: 200 }), H2 = await open('#s=' + rc, { width: 320, height: 200 }), hs = [H1, H2];
  for (const H of hs) await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  // the control: none on a page without developer mode, whose presSet and presWho are refused
  const noDev = await H2.evaluate(() => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-pres'), out = { hidden: !r || getComputedStyle(r).display === 'none', set: HOST.collab.presSet(true), who: HOST.collab.presWho(HOST.collab.id), dev: HOST.dev.on() }; HOST.collab.dialog(false); return out; });
  // both headsets line up through the shared space, far from every circle
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  for (const H of hs) {
    await H.evaluate(() => HOST.room.sharedAlign(true));
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 400);
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  }
  const al = await alignedAll(hs);
  // on, from the page's dialog: Presenter mode switched on first (with one story), then Everyone into this story
  const on = await A.evaluate(k => {
    HOST.collab.dialog(true);
    const r = document.querySelector('#shared .sh-pres'), shown = !!r && !r.hidden && getComputedStyle(r).display !== 'none';
    document.querySelector('[data-sh="pres"]').click();
    const b0 = document.querySelector('[data-sh="pres"]').textContent, sp = document.querySelector('#shSame'); sp.value = k; document.querySelector('[data-sh="same"]').click();
    const out = { shown, b0, same: HOST.collab.same(), key: HOST.collab.val('pres') }; HOST.collab.dialog(false); return out; }, KS);
  const pulled = async H => {
    let ok = false;
    for (let i = 0; i < 60 && !ok; i++) { await frames(H, 300); ok = await H.evaluate(k => !!HOST.collab.same() && HOST.collab.mine() === HOST.collab.same().st && HOST.curKey === k, KS); }
    ok = ok && await ready(H, KS, 150000);
    if (ok) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 300); }
    return ok;
  };
  const pp = await Promise.all(hs.map(pulled));
  const pa = await until(A, () => !!HOST.collab.pres() && HOST.collab.pres().me, null, 5000);
  // (both then walk into that circle, a little apart: a story's panel is pointed at only by a headset standing in its circle)
  const AS = await A.evaluate(() => HOST.collab.station(HOST.collab.same().st));
  await H1.evaluate(h => window.__xr.head(h), headAt({ x: AS.x - 0.3, z: AS.z }, 0));
  await H2.evaluate(h => window.__xr.head(h), headAt({ x: AS.x + 0.3, z: AS.z }, 0));
  await Promise.all(hs.map(H => frames(H, 1500)));
  const told = H => H.evaluate(() => HOST.collab.notes().map(n => n.title + ': ' + n.text));
  const st = H => H.evaluate(() => { const p = HOST.collab.pres(); return { id: HOST.collab.id, me: !!p && p.me, blocked: HOST.collab.presBlocked(), grip: HOST.room.gripLocked(), p: p && p.id }; });
  const s1 = await st(H1), s2 = await st(H2), n1 = await told(H1);
  check('presenter: a page without developer mode has no row and is refused; from the page\'s dialog (developer mode) Presenter mode with Everyone into this story: the room\'s key pres names the page, both headsets pulled in are held (their grip locked) and told once that the host presents from a page',
    noDev.hidden && noDev.set === false && noDev.who === false && !noDev.dev && al.every(Boolean) && on.shown && on.b0 === 'Presenter mode: on' && !!on.same && !!on.key && on.key.on === true && on.key.id === aId && on.key.by === aId &&
    pp.every(Boolean) && pa && s1.blocked && s2.blocked && s1.grip && s2.grip && s1.p === aId && n1.includes(TH + ': Hands are off in the scene while the host presents from a page. Your menu still works.'), JSON.stringify({ noDev, al, on, pp, pa, s1, s2, n1 }));
  // the presenting page reloads (C.id is made per page): it takes its place back, the headsets still held
  await A.reload();
  await A.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  const back = await until(A, c => HOST.collab.status === 'open' && HOST.collab.code === c && !!HOST.collab.pres() && HOST.collab.pres().me, rc, 30000);
  const a1 = await A.evaluate(() => HOST.collab.id), hb = await framesUntil(hs, H2, id => { const p = HOST.collab.pres(); return !!p && p.id === id && p.blocked; }, a1, 10000);
  check('presenter: the presenting page reloads (a new id) and takes its place back; the headsets stay held', back && a1 !== aId && hb, JSON.stringify({ back, a1, aId, hb }));
  // handed to the first headset from the dialog's list (the presenter marked)
  const hand = id => A.evaluate(id => { HOST.collab.dialog(true); const ps = document.querySelector('#shPres'), opts = ps ? [...ps.options].map(o => o.textContent) : [], has = !!ps && !ps.hidden && [...ps.options].some(o => o.value === id);
    if (has) { ps.value = id; ps.dispatchEvent(new Event('change', { bubbles: true })); } const p = HOST.collab.pres(), say = (document.querySelector('.sh-pressay') || {}).textContent; HOST.collab.dialog(false); return { has, opts, id: p && p.id, say }; }, id);
  const h1id = s1.id, h2id = s2.id, hd1 = await hand(h1id);
  const me1 = await framesUntil(hs, H1, () => !!HOST.collab.pres() && HOST.collab.pres().me, null, 8000) && await framesUntil(hs, H2, id => !!HOST.collab.pres() && HOST.collab.pres().id === id, h1id, 8000);
  const t1 = await st(H1), t2 = await st(H2), n1b = await told(H1);
  check('presenter: handed to the first headset from the dialog\'s list (the page marked as presenting before): it presents, told so, its grip free; the second stays held',
    hd1.has && hd1.opts.some(o => /\(you\): presenting$/.test(o)) && hd1.id === h1id && me1 && t1.me && !t1.blocked && !t1.grip && t2.blocked && t2.grip && n1b.includes('You are presenting: Only your ray and presses act in the scene now.') &&
    (await told(H2)).includes(T + ': Your menu still works.'), JSON.stringify({ hd1, me1, t1, t2, n1b }));
  // the story's main panel: its mode button (Explore now, Replay story) aimed at and pressed, what the ray showed, what the
  // press did (the mode, here and in the room's clock), and the grip on it (let go at once)
  const pressMode = H => H.evaluate(async () => {
    const X = window.__xr, V = THREE.Vector3, P = s => HOST.cur.peek(s);
    const draw = () => { for (const M of P('XR.panels')) { M.last = ''; M.t = -1e9; P('panelTick')(M, performance.now() + 1e6); } };
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); draw(); await new Promise(r => setTimeout(r, 20)); } };
    await steps(3);
    const Q = P('XR.panels')[0], r = Q && Q.regions.find(x => x.id === 'mode' && x.fn);
    if (!r || !Q.mesh.visible) return { none: true, vis: !!Q && Q.mesh.visible, ids: Q ? Q.regions.map(x => x.id) : [] };
    const c = P('XR.ctrls')[0];
    c.src = X.session.inputSources[0] || (X.session.inputSources[0] = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null, targetRaySpace: {} });
    const g = Q.mesh.geometry.parameters, at = () => { Q.mesh.updateMatrixWorld(true); return Q.mesh.localToWorld(new V(((r.x + r.w / 2) / Q.w - 0.5) * g.width, (0.5 - (r.y + r.h / 2) / Q.h) * g.height, 0)); };
    const aim = () => { const o = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()).add(new V(0.12, -0.3, -0.1)); c.g.visible = true; c.g.matrix.compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), at().sub(o).normalize()), new V(1, 1, 1)); };
    aim(); await steps(3); aim(); await steps(2);
    const id = HOST.collab.mine(), clock = () => (HOST.collab.val('st.' + id + '.play') || {}).mode;
    const out = { mode0: P('APP.mode'), room0: clock(), hover: c.hover ? c.hover.kind : null, ray: +c.ray.scale.z.toFixed(3), away: HOST.room.away(), d: +at().distanceTo(new V().setFromMatrixPosition(c.g.matrix)).toFixed(2) };
    c.wantPress = true; await steps(2); c.g.dispatchEvent({ type: 'selectend' }); await steps(2);
    for (let k = 0; k < 40 && P('APP.mode') === out.mode0; k++) await steps(1);
    out.mode1 = P('APP.mode'); out.room1 = clock();
    aim(); await steps(2);
    c.g.dispatchEvent({ type: 'squeezestart' }); out.grab = !!c.grab; c.g.dispatchEvent({ type: 'squeezeend' }); await steps(1);
    c.g.visible = false; await steps(1);
    return out;
  });
  // the menu (as the stick's click opens it): its ray drawn on it, a short one off it, Play greyed on a held headset, and a
  // press on its Subtitles row (the ray's own press) works
  const menuTry = H => H.evaluate(async () => {
    const X = window.__xr, V = THREE.Vector3, P = s => HOST.cur.peek(s), O = HOST.collab.overlay(), S = O.panel;
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } };
    HOST.collab.menuLevel({ force: false }); HOST.collab.panelOpen(true); await steps(4);   // (the limited menu, as a room gives it)
    const out = { open: HOST.collab.menu, level: HOST.collab.menuLevel().level, play: !!HOST.collab.menuFind('lim:play'), again: !!HOST.collab.menuFind('lim:again'), subs0: HOST.xr.subs() };
    const r = S.regions.find(x => x.id === 'subs');
    if (!r) { out.none = S.regions.map(x => x.id); HOST.collab.panelOpen(false); HOST.collab.menuLevel({ force: true }); await steps(2); return out; }
    const c = P('XR.ctrls')[0];
    c.src = X.session.inputSources[0] || (X.session.inputSources[0] = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null, targetRaySpace: {} });
    const at = () => { O.panelG.updateMatrixWorld(true); return S.mesh.localToWorld(new V(((r.x + r.w / 2) / S.w - 0.5) * S.mw, (0.5 - (r.y + r.h / 2) / S.vis) * S.mw * S.h / S.w, 0)); };
    const head = () => new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()).add(new V(0.12, -0.3, -0.1));
    const aim = p => { const o = head(); c.g.visible = true; c.g.matrix.compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), p.clone().sub(o).normalize()), new V(1, 1, 1)); };
    aim(at()); await steps(2); aim(at()); await steps(2);
    const h = HOST.collab.internals().hov.get(0);
    out.on = { hover: c.hover ? c.hover.kind : null, ray: +c.ray.scale.z.toFixed(3), hov: h ? h.target.kind : null };
    c.wantPress = true; await steps(2); c.g.dispatchEvent({ type: 'selectend' }); await steps(2);
    out.subs1 = HOST.xr.subs();
    aim(head().add(new V(0, -3, 0.3))); await steps(3);   // (off the menu: down at the floor)
    out.off = { ray: +c.ray.scale.z.toFixed(3) };
    HOST.xr.setSubs(out.subs0); c.g.visible = false; HOST.collab.panelOpen(false); HOST.collab.menuLevel({ force: true }); await steps(2);
    return out;
  });
  // what a headset draws of the other's presence: its rays and those left out (presenter mode), while the other points
  const othersDrawn = async (H, Ho) => {
    await Ho.evaluate(() => { const X = window.__xr, c = HOST.cur.peek('XR.ctrls')[0], V = THREE.Vector3; c.src = X.session.inputSources[0] || (X.session.inputSources[0] = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null, targetRaySpace: {} });
      const o = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()).add(new V(0.12, -0.3, -0.1)); c.g.visible = true; c.g.matrix.compose(o, new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), 0.4), new V(1, 1, 1)); });
    await framesUntil([H, Ho], H, () => { const n = HOST.collab.peopleDrawn(); return n.rays + n.presHid > 0; }, null, 10000);
    const n = await H.evaluate(() => { const n = HOST.collab.peopleDrawn(); return { rays: n.rays, presHid: n.presHid, shown: n.shown }; });
    await Ho.evaluate(() => { HOST.cur.peek('XR.ctrls')[0].g.visible = false; window.__xr.step(); });
    return n;
  };
  const q2 = await pressMode(H2), m2 = await menuTry(H2), n2 = await told(H2);
  check('presenter: on a headset that is not the presenter no ray is drawn (the shell\'s, at the controller), its press on the story\'s panel changes nothing (a notice), its grip carries nothing',
    !q2.none && q2.hover === 'shell' && q2.ray === 0 && q2.mode1 === q2.mode0 && q2.room1 === q2.room0 && !q2.grab && n2.some(t => t.startsWith(T + ': Only the presenter')), JSON.stringify({ q2, n2 }));
  check('presenter: its menu (the limited one) still opens, its ray drawn on it and a short one off it, Play and Start again greyed, and a press on it works (Subtitles)',
    m2.open && m2.level === 'limited' && !m2.none && !m2.play && !m2.again && m2.on.hover === 'shell' && m2.on.ray > 0.1 && m2.on.hov === 'panel' && m2.subs1 === !m2.subs0 && m2.off.ray === 0.6, JSON.stringify(m2));
  const q1 = await pressMode(H1), m1 = await menuTry(H1), d1 = await othersDrawn(H1, H2);
  const f2 = await framesUntil(hs, H2, m => HOST.cur.peek('APP.mode') === m, q1.mode1, 10000);
  check('presenter: the presenter\'s ray is drawn and its press works for everyone (the mode, the room\'s clock, the other headset following), its grip carries, its menu\'s Start again is there; it sees the other\'s presence without its ray',
    !q1.none && q1.hover === 'panel' && q1.ray > 0.1 && q1.mode1 !== q1.mode0 && q1.room1 === q1.mode1 && q1.grab && f2 && m1.again && d1.rays === 0 && d1.presHid > 0, JSON.stringify({ q1, m1: { again: m1.again, subs: m1.subs1 !== m1.subs0 }, d1, f2 }));
  // handed to the second headset from the first's own Debug tab page (developer mode): Presenter, then the second's name
  await H1.evaluate(async () => { HOST.dev.set(true); await HOST.dev.load(true); HOST.dev.gotIt(); });
  const pg = await H1.evaluate(id => { const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step(); const r = HOST.collab.menuFind('same'); if (r && r.fn) r.fn(); X.step(); X.step();
    const ids = HOST.collab.menuIds(), w = HOST.collab.menuFind('same:presenter'), out = { pres: ids.includes('same:pres'), who: !!(w && w.fn), label: w && w.label }; if (w && w.fn) w.fn(); X.step(); X.step();
    const p = HOST.collab.menuFind('pres:' + id); out.list = HOST.collab.menuIds().filter(k => /^pres:/.test(k)).length; out.lit = !!HOST.collab.menuFind('pres:' + HOST.collab.id); if (p && p.fn) p.fn(); X.step(); return out; }, h2id);
  if (dir) {
    fs.mkdirSync(dir, { recursive: true });
    const pic = async (p, f, fn, a) => { const u = await p.evaluate(fn, a); if (u) fs.writeFileSync(path.join(dir, f), Buffer.from(u.split(',')[1], 'base64')); };
    const menuPic = pg => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); const r = HOST.collab.menuFind('same'); if (r && r.fn) r.fn(); X.step();
      if (pg) { const w = HOST.collab.menuFind('same:presenter'); if (w && w.fn) w.fn(); } X.step(); X.step();
      const P = HOST.collab.overlay().panel, h = P.vis || P.h, c = document.createElement('canvas'); c.width = P.w; c.height = Math.min(P.h, h); c.getContext('2d').drawImage(P.ctx.canvas, 0, 0); return c.toDataURL('image/png'); };
    await pic(H1, 'pres-1-page.png', menuPic, false);
    await pic(H1, 'pres-2-people.png', menuPic, true);
    await A.evaluate(() => { HOST.collab.dialog(true); document.querySelector('#shared .sh-pres').scrollIntoView({ block: 'center' }); });
    await sleep(400);
    await A.screenshot({ path: path.join(dir, 'pres-3-dialog.png') });
    await A.evaluate(() => HOST.collab.dialog(false));
  }
  await H1.evaluate(() => { HOST.collab.panelOpen(false); window.__xr.step(); });
  const sw = await framesUntil(hs, H2, () => !!HOST.collab.pres() && HOST.collab.pres().me, null, 8000) && await framesUntil(hs, H1, id => !!HOST.collab.pres() && HOST.collab.pres().id === id && HOST.collab.presBlocked(), h2id, 8000);
  const r2 = await pressMode(H2), r1 = await pressMode(H1), e1 = await othersDrawn(H1, H2);
  check('presenter: handed to the second headset from the first one\'s Debug page (Presenter mode, Presenter: you, the people listed, the presenter lit): they swap, the second\'s press works and the first\'s changes nothing; the first now sees the second\'s ray',
    pg.pres && pg.who && pg.label === 'Presenter: you' && pg.list >= 3 && pg.lit && sw && !r2.none && r2.hover === 'panel' && r2.mode1 !== r2.mode0 && !r1.none && r1.hover === 'shell' && r1.ray === 0 && r1.mode1 === r1.mode0 && !r1.grab && e1.rays > 0,
    JSON.stringify({ pg, sw, r2, r1, e1 }));
  // a headset joining while it holds (a third): held as soon as it reads the room's keys, before it is pulled in (the circle
  // not needed), told, aligned and pulled in
  const H3 = await open('#s=' + rc, { width: 320, height: 200 });
  await until(H3, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await H3.evaluate(() => HOST.room.sharedAlign(true));
  await xrInstall(H3, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
  await H3.evaluate(() => window.__xr.begin());
  const j0 = await framesUntil([H3], H3, () => HOST.collab.presBlocked() && HOST.room.gripLocked() && HOST.room.sticksLocked(), null, 5000);
  await frames(H3, 400);
  await H3.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  const al3 = (await alignedAll([H3]))[0], pp3 = await pulled(H3), n3 = await told(H3), hs3 = [H1, H2, H3];
  // the menu's Spaceship button (a controller in the right hand given, so the ship could fly): greyed on a held headset (a
  // greyed button has no region to press: menuFind finds none), not on the presenter
  // (the spaceship extra, extras/ships/, HOST.extras since v373: in a copy without it this part of the check is passed over)
  const shipX = await shipsHere();
  const ship = H => H.evaluate(async () => {
    const X = window.__xr, L = X.session.inputSources, was = L[0];
    if (!HOST.extras.get('ships')) await HOST.extras.load('ships');
    const S = HOST.extras.get('ships');
    L[0] = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: [0, 0, 0, 0], buttons: [] }, targetRaySpace: {} };
    HOST.collab.menuLevel({ force: true }); HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); X.step(); X.step();   // (the full menu, as the others')
    const r = HOST.collab.menuFind('extra:ships'), out = { loaded: !!S, why: S ? S.whyNot() : 'none', has: !!r, fn: !!(r && r.fn), label: r && r.label, open: HOST.collab.menu };
    L[0] = was; HOST.collab.panelOpen(false); X.step(); return out; });
  // explore mode's stick spin (the engine's xrPoint): what a right stick pushed for 20 frames does to the view, against 20
  // frames with it at rest just before (a glide or the room's view may move it meanwhile), and the lock
  const stick = H => H.evaluate(async () => {
    const X = window.__xr, P = s => HOST.cur.peek(s), c = P('XR.ctrls')[0], was = c.src, ax = [0, 0, 0, 0];
    c.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: ax, buttons: [] }, targetRaySpace: {} }; c.g.visible = true;
    const steps = async () => { for (let k = 0; k < 20; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } };
    const mode = P('APP.mode'), y0 = P('orbit.cur[0]');
    await steps();
    const ym = P('orbit.cur[0]');
    ax[2] = 0.9; await steps();
    const y1 = P('orbit.cur[0]'), d0 = Math.abs(ym - y0), d1 = Math.abs(y1 - ym), out = { mode, d0: +d0.toFixed(2), d1: +d1.toFixed(2), spun: d1 > d0 + 1, locked: HOST.room.sticksLocked() };
    ax[2] = 0; c.src = was; c.g.visible = false; X.step(); return out; });
  const sh3 = await ship(H3), sh2 = await ship(H2);
  let ex = await pressMode(H2);
  if (ex.mode1 !== 'explore') ex = await pressMode(H2);   // (the story's mode button: Explore now, from story mode)
  const fx3 = await framesUntil(hs3, H3, m => HOST.cur.peek('APP.mode') === m, ex.mode1, 10000);
  await Promise.all(hs3.map(H => frames(H, 1500)));   // (the explore view's glide in, ended)
  const k3 = await stick(H3), k2 = await stick(H2);
  check('presenter: a headset joining while it holds is held as soon as it reads the room\'s keys (before it is pulled in), told, and pulled in; on it the menu\'s Spaceship button is greyed and the explore view\'s stick spin locked, on the presenter neither',
    j0 && al3 && pp3 && n3.includes(T + ': Your menu still works.') && (!shipX || (sh3.loaded && sh3.open && !sh3.has && sh3.why === '' && sh2.has && sh2.fn)) &&
    ex.mode1 === 'explore' && fx3 && k3.mode === 'explore' && k3.locked && !k3.spun && k2.mode === 'explore' && !k2.locked && k2.spun, JSON.stringify({ j0, al3, pp3, n3, sh3, sh2, ex: { mode0: ex.mode0, mode1: ex.mode1 }, fx3, k3, k2 }));
  // the presenter leaves (its page closed): presenter mode stays on and names it; the other headsets stay held; the dialog's
  // list and line and a headset's one-story page say it has left
  await H2.context().close().catch(() => {});
  const gone = await until(A, id => { const p = HOST.collab.pres(); return !!p && p.id === id && !p.here; }, h2id, 15000);
  const lv1 = await framesUntil([H1, H3], H1, id => { const p = HOST.collab.pres(); return !!p && p.id === id && !p.here && p.blocked; }, h2id, 8000), lv3 = await H3.evaluate(() => HOST.collab.presBlocked());
  const dl = await A.evaluate(() => { HOST.collab.dialog(true); const ps = document.querySelector('#shPres'), out = { opts: ps ? [...ps.options].map(o => o.textContent) : [], say: (document.querySelector('.sh-pressay') || {}).textContent }; HOST.collab.dialog(false); return out; });
  const aw = await H1.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); const r = HOST.collab.menuFind('same'); if (r && r.fn) r.fn(); X.step(); X.step();
    const w = HOST.collab.menuFind('same:presenter'), out = { label: w && w.label }; HOST.collab.panelOpen(false); X.step(); return out; });
  check('presenter: the presenter leaves (its page closed): presenter mode stays on, naming it; the other headsets stay held; the dialog\'s list and line and a headset\'s one-story page say it has left',
    gone && lv1 && lv3 && dl.opts.some(o => /: presenting, has left$/.test(o)) && /has left/.test(dl.say || '') && /\(away\)$/.test(aw.label || ''), JSON.stringify({ gone, lv1, lv3, dl, aw }));
  // handed to the page (the dialog's list): no headset points; the headsets are told the host presents from a page, the
  // dialog says no headset points until one is picked
  const hdA = await hand(a1);
  const TP = TH + ': Hands are off in the scene while the host presents from a page. Your menu still works.';
  const pg1 = await framesUntil([H1, H3], H1, ([id, t]) => { const p = HOST.collab.pres(); return !!p && p.id === id && p.blocked && HOST.collab.notes().filter(n => n.title + ': ' + n.text === t).length >= 2; }, [a1, TP], 8000) &&
    await framesUntil([H1, H3], H3, ([id, t]) => { const p = HOST.collab.pres(); return !!p && p.id === id && p.blocked && HOST.collab.notes().some(n => n.title + ': ' + n.text === t); }, [a1, TP], 8000);
  const n1h = await told(H1), n3h = await told(H3);
  check('presenter: handed to the page from the dialog\'s list: both headsets stay held and are told the host presents from a page; the dialog says no headset points until one is picked',
    hdA.has && hdA.id === a1 && pg1 && /\(a page\)\. No headset points/.test(hdA.say || '') && [n1h, n3h].every(n => n.includes(TP)), JSON.stringify({ hdA, pg1, n1h, n3h }));
  // the presenting page stalls (it sends nothing more; its socket stays open and the browser still answers the relay's pings,
  // so the relay keeps it listed, as a dropped device until its socket times out) and comes back as a new page (its
  // sessionStorage, as after a reload): it takes its place back once the old one has been silent a few seconds, while the
  // old one is still listed
  await A.evaluate(() => { WebSocket.prototype.send = function () {}; });
  const A2 = await A.context().newPage();
  A2.on('pageerror', e => errors.push(e.stack || e.message));
  A2.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await A2.addInitScript(([c, id]) => { try { sessionStorage.setItem('collabPresMine', JSON.stringify({ code: c, id })); } catch (e) { /* storage blocked */ } }, [rc, a1]);
  await A2.goto(base() + 'index.html#s=' + rc, { timeout: 90000 });
  await A2.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  const tb = await until(A2, () => HOST.collab.status === 'open' && !!HOST.collab.pres() && HOST.collab.pres().me, null, 40000);
  const a2 = await A2.evaluate(() => ({ id: HOST.collab.id, listed: HOST.collab.members.map(m => m.id), back: window.__collabLog.filter(e => e.ev === 'presenter: back').map(e => e.o || e) }));
  const tb1 = await framesUntil([H1, H3], H1, id => { const p = HOST.collab.pres(); return !!p && p.id === id && p.blocked; }, a2.id, 8000);
  check('presenter: the presenting page stalls (still listed by the relay, silent) and comes back as a new page: it takes its place back while the old one is still listed; the headsets stay held',
    tb && a2.id !== a1 && a2.listed.includes(a1) && tb1, JSON.stringify({ tb, a1, a2, tb1 }));
  // Release from the new page's dialog (developer mode, kept with the browser): presenter mode ends with it, everyone's hands back
  await A2.evaluate(() => { if (!HOST.dev.on()) HOST.dev.set(true); HOST.collab.dialog(true); document.querySelector('[data-sh="samerelease"]').click(); HOST.collab.dialog(false); });
  const off = await until(A2, () => !HOST.collab.same() && !HOST.collab.pres() && !!HOST.collab.val('pres') && HOST.collab.val('pres').on === false, null, 5000) &&
    await framesUntil([H1, H3], H1, () => !HOST.collab.pres() && !HOST.collab.presBlocked(), null, 8000) && await framesUntil([H1, H3], H3, () => !HOST.collab.pres(), null, 8000);
  const u1 = await pressMode(H1), u2 = await st(H3), n1c = await told(H1), e2 = await othersDrawn(H3, H1);
  check('presenter: Release (the page\'s dialog) ends presenter mode with one story (its key written off): the first headset\'s ray and press work again, told so, nobody held, everyone\'s rays drawn',
    off && !u1.none && u1.hover === 'panel' && u1.ray > 0.1 && u1.mode1 !== u1.mode0 && u1.grab && !u2.blocked && !u2.grip && n1c.includes('Presenter mode is off: Your hands work again.') && e2.rays > 0 && e2.presHid === 0,
    JSON.stringify({ off, u1, u2, n1c, e2 }));
  for (const p of [A, H1, H2, H3]) await p.context().close().catch(() => {});
}
// ------------------------------------------------------------- presenter mode (a room of its own) --
def('presRound', { flag: 'presenter', about: 'only presenter mode (developer mode, with Everyone into one story): presRound, in a room of its own (main)', main: true, stories: false }, () => presRound(shots));
