// --places only places, a calibration kept per room (placesRound, v130, also in the main run after the guide round: rooms
// of their own, two pages each starting one, and a pretend AR headset with saved anchors: calibrated in room X and room Y
// on spots 13 m apart, two places with their anchors; a room joined by hand offered the place it stands in, not left; a new
// session in no room standing in Y joins Y by itself and lines up from its marks; Y holds while its own place answers
// (another place 6 m off found first), after a wake that lost its anchors, and when its place is not found and the other
// is further than 4 m; walking into X, Y's anchors gone, it switches to X; a room left on purpose only offered, the
// offer's button joining by hand; the tidy keeping every place's anchors; Forget one place keeps the other; a fifth place
// with two anchors drops the one used least recently; one anchor per room found again within 1 cm and 0.5 degrees on a
// floor that moved, its turn steadied against a wobble and following a turn of local-floor at once, and eight such places
// fitting; an older single calibration taken by the first room it lines up in; eight or nine minutes);
import path from 'path';
import fs from 'fs';
import { check, def, dist, open, ready, shots, until } from './head.mjs';
import { PICK_STORY } from './stories.mjs';
import { FLOOR, LOCAL, SHARED, TIP, frames, ownPose, unapply, unit, xrInstall } from './kit.mjs';
async function placesRound() {
  const room = async () => {
    const P = await open('#stories');
    await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(P, () => HOST.collab.status === 'open' && !!HOST.collab.val('rid'), null, 15000);
    const c = await P.evaluate(() => HOST.collab.code);
    await P.evaluate(k => HOST.collab.add(k, { x: 30, z: -30, yaw: 0 }), PICK_STORY);   // (a station far off: no menu opening by itself for an empty room)
    return [P, c];
  };
  const [AX, X] = await room(), [AY, Y] = await room();
  const H = await open('#s=' + X, { width: 320, height: 200 });
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await ready(H, 'airports');
  // the spots: X's near the pretend room's middle, Y's 13 m off; local-floor where the headset starts, and two others for
  // later sessions (the Guardian origin moved: the places must still line up)
  const XA = [1.0, TIP, -0.4], XB = [2.6, TIP, 0.5], YA = [14.0, TIP, 2.0], YB = [15.2, TIP, 3.4];
  const F2 = [0.3, 0, -0.2, 1.4], L2 = [0.3, 1.6, -0.2, 1.4], F3 = [-0.8, 0, 0.6, -2.1], L3 = [-0.8, 1.6, 0.6, -2.1];
  const AT_X = [1.6, 1.6, 0, 0.3], AT_Y = [14.6, 1.6, 2.6, -1.0];
  const go = async (head, o) => {
    await xrInstall(H, Object.assign({ mode: 'immersive-ar', features: ['local-floor', 'anchors'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head }, o || {}));
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 300);
  };
  const end = () => H.evaluate(() => window.__xr.end());
  const PS = () => H.evaluate(() => HOST.room.places());
  const touch = async p => {   // (held still on the spot, the controller pointing down, then the trigger)
    await H.evaluate(p => window.__xr.ctrl(0, p, [0, -1, 0]), p); await frames(H, 650);
    await H.evaluate(() => HOST.cur.peek('XR.ctrls[0].wantPress = true')); await frames(H, 150);
  };
  // calibrated on spots a and b in the room joined now: its place kept (its anchors made and saved)
  const calibrate = async (a, b) => {
    await H.evaluate(() => HOST.room.calibrate());
    await touch(a); await touch(b);
    await H.evaluate(() => window.__xr.ctrl(0, null));
    return until(H, c => { window.__xr.step(); const p = HOST.room.places().list.find(q => q.code === c); return !!(p && p.kept && HOST.room.src === 'marks'); },
      await H.evaluate(() => HOST.collab.code), 10000);
  };
  // the room's frame for spots a and b on local-floor F (the floor under a; x towards b), and whether the headset has it
  // (within 1 cm and 0.5 degrees; F as the round gives it, moved by the headset's spot: ownPose)
  const want = (F, a, b) => { F = ownPose(H, F); const fa = unapply(F, a), fb = unapply(F, b); return { o: [fa[0], 0, fa[2]], x: unit([fb[0] - fa[0], 0, fb[2] - fa[2]]) }; };
  const now = () => H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, code: HOST.collab.code, status: HOST.collab.status, by: HOST.collab.internals().byPlace || '',
    auto: HOST.collab.internals().auto || '', mk: HOST.room.marks, line: HOST.room.sourceLine() }));
  const lined = (f, w) => !!f.frame && dist(f.frame.o, w.o) < 0.01 && Math.acos(Math.min(1, f.frame.x[0] * w.x[0] + f.frame.x[2] * w.x[2])) < 0.5 * Math.PI / 180;
  const joinedTo = (c, ms) => until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.status === 'open' && HOST.room.src === 'anchor' && !!HOST.room.frame; }, c, ms || 20000);
  const handles = () => H.evaluate(() => [...window.__handles.keys()]);
  const notes = () => H.evaluate(() => HOST.collab.notes().map(n => n.title));
  const mark = m => H.evaluate(m => window.__collabLog.push({ ev: m }), m);
  const since = m => H.evaluate(m => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf(m); return L.slice(i + 1).map(e => Object.assign({}, e)); }, m);
  // the places looked for now (as on the survey's schedule), until that look is done
  const look = async ms => {
    const n = (await PS()).surveys;
    await H.evaluate(() => HOST.room.places({ look: true }));
    return until(H, n => { window.__xr.step(); const s = HOST.room.places(); return s.surveys > n && !s.busy; }, n, ms || 15000);
  };
  // (with --shots: the menu's Debug tab, its Places rows, as the headset draws it)
  const menuPic = async file => {
    if (!shots) return;
    fs.mkdirSync(shots, { recursive: true });
    const u = await H.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuFind('people'); const S = HOST.collab.overlay().panel, c = document.createElement('canvas');
      c.width = S.w; c.height = S.vis; c.getContext('2d').drawImage(S.cv, 0, 0); HOST.collab.panelOpen(false); return c.toDataURL('image/png'); });
    fs.writeFileSync(path.join(shots, file), Buffer.from(u.split(',')[1], 'base64'));
  };
  const menu = (id, times) => H.evaluate(([id, k]) => { HOST.collab.panelOpen(true); let n = 0; for (let i = 0; i < k; i++) { const r = HOST.collab.menuFind(id); if (r && r.fn) { r.fn(); n++; } } HOST.collab.panelOpen(false); return n; }, [id, times || 1]);
  try {
    // calibrated in room X (joined by its link): its place, two anchors, stored with the room's own id
    await go(AT_X);
    const st0 = await H.evaluate(() => HOST.room.state);
    const c1 = await calibrate(XA, XB);
    const s1 = await PS(), f1 = await now(), h1 = await handles(), st1 = await H.evaluate(() => Object.assign(JSON.parse(localStorage.getItem('roomFrames') || '{}'), { legacy: localStorage.getItem('roomFrame') }));
    const px = s1.list.find(p => p.code === X) || null;
    check('places: calibrated in room X, its place is kept: two anchors saved, stored in roomFrames (v4, since v131) with the room\'s own id, the room lined up on its spots',
      st0 === 'calibrate' && c1 && !!px && px.kept && px.n === 2 && px.anchors.every(u => h1.includes(u)) && !!px.rid && lined(f1, want(FLOOR, XA, XB)) &&
        st1.v === 4 && st1.places.some(p => p.code === X && p.anchors.length === 2) && st1.legacy === null, JSON.stringify({ st0, c1, s1, f1, st1 }));
    // joined room Y by hand, standing in it: no place there yet (calibrate), then calibrated: two places
    await H.evaluate(c => HOST.collab.join(c), Y);
    await until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.status === 'open'; }, Y, 20000);
    await H.evaluate(h => window.__xr.head(h), AT_Y);
    await frames(H, 300);
    const st2 = await H.evaluate(() => [HOST.room.state, HOST.room.places().current]);
    const c2 = await calibrate(YA, YB);
    const s2 = await PS(), f2 = await now(), h2 = await handles();
    const py = s2.list.find(p => p.code === Y) || null, px2 = s2.list.find(p => p.code === X) || null;
    check('places: in room Y (joined by hand) no place yet, then calibrated there: two places, each with its anchors, X\'s untouched',
      st2[0] === 'calibrate' && st2[1] === null && c2 && !!py && py.kept && !!px2 && px2.kept && JSON.stringify(px2.anchors) === JSON.stringify(px.anchors) &&
        py.anchors.concat(px2.anchors).every(u => h2.includes(u)) && s2.current === Y && lined(f2, want(FLOOR, YA, YB)), JSON.stringify({ st2, c2, s2, f2 }));
    const l2 = await look(), s2b = await PS();
    check('places: standing in Y\'s place while in Y, a look finds Y here (X found 13 m off) and offers nothing',
      l2 && s2b.here === Y && !s2b.offer && !!s2b.res && s2b.res.found.some(f => f[0] === X && f[1] > 12), JSON.stringify(s2b));
    // still in Y (joined by hand), walking into X's place: not left by itself; X offered (the menu's button only, no notice since v237)
    await H.evaluate(h => window.__xr.head(h), AT_X);
    const l3 = await look(), s3 = await PS(), f3 = await now();
    const ids3 = await H.evaluate(() => { HOST.collab.panelOpen(true); const ids = HOST.collab.menuIds(); HOST.collab.panelOpen(false); return ids; });
    check('places: in room Y joined by hand, standing in X\'s place: Y is not left by itself; X is offered (Join X under Debug, beside each place\'s Forget; no Anchors per room since v131; no notice since v237)',
      l3 && f3.code === Y && s3.here === X && s3.offer === X && !(await notes()).includes('Join room ' + X + '?') && ids3.includes('placejoin') &&
        ids3.includes('placeforget:' + X) && ids3.includes('placeforget:' + Y) && !ids3.includes('placeanchors'), JSON.stringify({ s3, f3, ids3 }));
    await menuPic('places-1-offer.png');
    // out of the room (not on purpose), a new session in no room standing in Y, X's anchors not findable (its handles
    // hidden), the floor moved: Y joined by itself and lined up from its marks
    await end();
    await H.evaluate(() => HOST.room.places({ out: true }));
    await H.evaluate(c => { const P = HOST.room.places().list.find(p => p.code === c); window.__hidX = P.anchors.map(u => [u, window.__handles.get(u)]); for (const u of P.anchors) window.__handles.delete(u); }, X);
    await mark('test places session');
    await go(AT_Y, { floor: F2, local: L2 });
    const j4 = await joinedTo(Y), f4 = await now(), l4 = await since('test places session'), w4 = want(F2, YA, YB);
    check('places: a new session in no room, standing in Y (only Y\'s anchors there): Y joined by itself (its notice), lined up from its marks on a floor that moved (within 1 cm and 0.5 degrees)',
      j4 && f4.by === Y && lined(f4, w4) && l4.some(e => e.ev === 'place join' && e.code === Y && e.how === 'auto' && !e.from) && (await notes()).includes('Room ' + Y),
      JSON.stringify({ j4, f4, w4, l4: l4.filter(e => /place|join|anchor/.test(e.ev)).map(e => [e.ev, e.code || e.how || '']) }));
    // the room joined now holds while its own place answers (the review of v130). A place QPA planted 6 m from where the
    // headset stands in Y (one anchor, found at once); Y joined by itself (above). A new session there, Y's own anchors
    // answering only after 5 s: the decision waits for them (place wait), then Y is nearest: nothing joined or offered
    const QA = [AT_Y[0] - 6, TIP, AT_Y[2]];
    await end();
    await H.evaluate(q => {
      const S = JSON.parse(localStorage.getItem('roomFrames')), at = Date.now() - 2 * 86400000;
      window.__handles.set('plant-QPA', new THREE.Matrix4().makeTranslation(q[0], q[1], q[2]));
      S.places.push({ code: 'QPA', a: [0, 0.02, 0], b: [1.5, 0.02, 0], at, used: at, anchors: ['plant-QPA'], n: 1, f: 1 });
      localStorage.setItem('roomFrames', JSON.stringify(S));
      HOST.room.places({ reload: true });
    }, QA);
    const yA = (await PS()).list.find(p => p.code === Y).anchors;
    const evs = l => l.filter(e => /^place|join|anchors (found|not)|marks/.test(e.ev)).map(e => [e.ev, e.code || e.room || '', e.own || '', e.found || e.here || '']);
    await mark('test places wait');
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors'], local: L2, floor: F2, shared: SHARED, sharedId: '', head: AT_Y });
    await H.evaluate(ys => {
      const S = window.__xr.session, r = S.restorePersistentAnchor;
      S.restorePersistentAnchor = u => (ys.includes(u) ? new Promise(res => setTimeout(() => res(r(u)), 5000)) : r(u));   // (Y's, slow)
      window.__xr.begin();
    }, yA);
    const w5 = await until(H, () => { window.__xr.step(); const s = HOST.room.places(); return !!s.res && s.res.own === 'here' && !s.busy && !s.waiting; }, null, 30000);
    const s5 = await PS(), f5w = await now(), l5w = await since('test places wait'), pw = l5w.find(e => e.ev === 'place wait') || null;
    check('places: a new session in a room joined by itself (Y), another place found 6 m off before Y\'s own anchors answer: the decision waits for them, then Y (nearest) holds: nothing joined or offered',
      w5 && f5w.code === Y && !l5w.some(e => e.ev === 'place join') && !!pw && pw.room === Y && pw.found.some(f => f[0] === 'QPA' && Math.abs(f[1] - 6) < 0.05) &&
        s5.here === Y && !s5.offer && s5.res.found.some(f => f[0] === 'QPA') && lined(f5w, want(F2, YA, YB)), JSON.stringify({ w5, s5: { here: s5.here, offer: s5.offer, res: s5.res, own: s5.own }, f5w, l: evs(l5w) }));
    // a wake: lined up by Y's own place as it went off, its anchors lost meanwhile (their handles gone, the ones held
    // untracked), the headset carried to 1.5 m from QPA's spot A: Y holds (a Quest loses anchors after standby: no move),
    // QPA only offered
    await mark('test places wake');
    await H.evaluate(([ys, h]) => {
      const X = window.__xr, R = HOST.room.internals();
      X.visibility('hidden');
      window.__hidY0 = ys.map(u => [u, window.__handles.get(u)]); for (const u of ys) window.__handles.delete(u);
      const stale = new Set(R.anchors || []); X.frame.trackedAnchors = { has: a => !stale.has(a) };
      X.head(h);
    }, [yA, [QA[0] + 1.5, 1.6, QA[2], 0]]);
    await new Promise(r => setTimeout(r, 3500));   // (asleep: no frames)
    await H.evaluate(() => window.__xr.visibility('visible'));
    const w6 = await until(H, () => { window.__xr.step(); const s = HOST.room.places(); return s.offer === 'QPA' && !!s.res && s.res.own === 'lost' && !s.busy; }, null, 30000);
    const s6w = await PS(), f6w = await now(), l6w = await since('test places wake');
    check('places: woken with Y\'s own anchors lost (it lined the headset up as it went off), 1.5 m from another place\'s spot A: Y holds (a loss after standby is no move), that place only offered',
      w6 && f6w.code === Y && !l6w.some(e => e.ev === 'place join') && s6w.offer === 'QPA' && s6w.res.found.some(f => f[0] === 'QPA' && Math.abs(f[1] - 1.5) < 0.05) &&
        l6w.some(e => e.ev === 'place held' && e.own === 'lost') && !(await notes()).includes('Join room QPA?'), JSON.stringify({ w6, s6w: { here: s6w.here, offer: s6w.offer, res: s6w.res, own: s6w.own, wokeIn: s6w.wokeIn }, f6w, l: evs(l6w) }));
    // a new session, Y's own anchors not found at all, 6 m from QPA's spot A: Y's not being found is no proof the headset
    // is elsewhere, so a place further than 4 m is only offered
    await end();
    await mark('test places gone');
    await go(AT_Y, { floor: F2, local: L2 });
    const w7 = await until(H, () => { window.__xr.step(); const s = HOST.room.places(); return s.offer === 'QPA' && !!s.res && s.res.own === 'gone' && !s.busy; }, null, 30000);
    const s7w = await PS(), f7w = await now(), l7w = await since('test places gone');
    check('places: a new session in Y with its own anchors not found, another place 6 m off: Y holds (only a place within 4 m is joined then), that place offered',
      w7 && f7w.code === Y && !l7w.some(e => e.ev === 'place join') && s7w.offer === 'QPA' && l7w.some(e => e.ev === 'place held' && e.own === 'gone'),
      JSON.stringify({ w7, s7w: { here: s7w.here, offer: s7w.offer, res: s7w.res, own: s7w.own }, f7w, l: evs(l7w) }));
    // back as before: Y's anchors found again, QPA's place forgotten
    await end();
    await H.evaluate(() => { for (const [u, w] of window.__hidY0) window.__handles.set(u, w); HOST.room.places({ forget: 'QPA' }); });
    await go(AT_Y, { floor: F2, local: L2 });
    await joinedTo(Y, 20000);
    // walking into X: X's anchors back, Y's gone (their handles, and the ones held no longer tracked): Y was joined by
    // itself, so X is joined by itself; Y is not marked left
    await H.evaluate(([c, h]) => {
      const X = window.__xr, R = HOST.room.internals(), P = HOST.room.places().list.find(p => p.code === c);
      for (const [u, w] of window.__hidX) window.__handles.set(u, w);
      window.__hidY = P.anchors.map(u => [u, window.__handles.get(u)]); for (const u of P.anchors) window.__handles.delete(u);
      const stale = new Set(R.anchors || []); X.frame.trackedAnchors = { has: a => !stale.has(a) };
      X.head(h);
    }, [Y, AT_X]);
    await mark('test places walk');
    await frames(H, 3300);   // (Y's anchors untracked for 3 s: Y no longer lined up by its own place)
    await look();
    const j5 = await joinedTo(X), f5 = await now(), l5 = await since('test places walk'), kr = await H.evaluate(c => HOST.collab.kept().find(r => r.code === c) || null, Y);
    check('places: walking into X with Y\'s anchors gone: X joined by itself (it was in Y by itself), lined up from X\'s marks, Y not marked left',
      j5 && f5.by === X && lined(f5, want(F2, XA, XB)) && l5.some(e => e.ev === 'place join' && e.code === X && e.how === 'auto' && e.from === Y) && (await notes()).includes('Room ' + X) &&
        !!kr && !kr.left, JSON.stringify({ j5, f5, kr, l5: l5.filter(e => /place|join/.test(e.ev)).map(e => [e.ev, e.code || '', e.from || '']) }));
    await H.evaluate(() => { delete window.__xr.frame.trackedAnchors; for (const [u, w] of window.__hidY) window.__handles.set(u, w); });
    // X left on purpose: standing in its place, it is only offered; the offer's button joins it by hand
    await H.evaluate(() => HOST.collab.leave());
    const l6 = await look(), s6 = await PS(), f6 = await now();
    check('places: a room left on purpose (X) is not joined by itself while standing in its place, only offered', l6 && f6.code === '' && s6.here === X && s6.offer === X, JSON.stringify({ s6, f6 }));
    const pj = await menu('placejoin');
    const j6 = await joinedTo(X), f6b = await now();
    check('places: ...the menu\'s Join X joins it, lined up from its place (since v131 counted as joined by its place, so a later move is by itself)', pj === 1 && j6 && f6b.by === X && lined(f6b, want(F2, XA, XB)), JSON.stringify({ pj, j6, f6b }));
    // a new session: the tidy deletes saved anchors nobody knows and keeps every place's
    await end();
    await H.evaluate(() => window.__handles.set('junk-places', new THREE.Matrix4()));
    await go(AT_X, { floor: F2, local: L2 });
    await joinedTo(X, 15000);
    const t7 = await H.evaluate(() => ({ junk: window.__handles.has('junk-places'), places: HOST.room.places().list.map(p => [p.code, p.anchors.every(u => window.__handles.has(u))]),
      tidied: window.__collabLog.filter(e => e.ev === 'anchors tidied').slice(-1)[0] || null }));
    check('places: a new session deletes saved anchors nobody knows and keeps every place\'s (X\'s and Y\'s)', !t7.junk && t7.places.length === 2 && t7.places.every(p => p[1]), JSON.stringify(t7));
    // Forget one place (Y's, two presses under Debug): it goes with its anchors; X's stays and still lines the headset up
    const fg = await menu('placeforget:' + Y, 2);
    const s8 = await PS(), h8 = await handles(), f8 = await now();
    check('places: Forget one place (two presses: Y\'s) takes it and its anchors; X\'s place stays and still lines the headset up',
      fg === 2 && !s8.list.some(p => p.code === Y) && !py.anchors.some(u => h8.includes(u)) && s8.list.some(p => p.code === X && p.kept) && f8.src === 'anchor' && lined(f8, want(F2, XA, XB)),
      JSON.stringify({ fg, s8, f8 }));
    // the limit: three more places (two anchors each, used days ago, far off) make 8 anchors with X's; Y calibrated anew
    // (a fifth place) drops the one used least recently, with its anchors, and says so
    const planted = await H.evaluate(() => {
      const S = JSON.parse(localStorage.getItem('roomFrames')), M = (x, z) => new THREE.Matrix4().makeTranslation(x, 0.02, z), out = [];
      ['QQA', 'QQB', 'QQC'].forEach((c, i) => {
        const ha = 'plant-' + c + '-a', hb = 'plant-' + c + '-b', at = Date.now() - (5 - i) * 86400000;
        window.__handles.set(ha, M(40 + 6 * i, 40)); window.__handles.set(hb, M(41.5 + 6 * i, 40));
        S.places.push({ code: c, a: [40, 0.02, 40], b: [41.5, 0.02, 40], at, used: at, anchors: [ha, hb], n: 2, f: 1 });
        out.push([c, ha, hb]);
      });
      localStorage.setItem('roomFrames', JSON.stringify(S));
      HOST.room.places({ reload: true });
      return out;
    });
    await joinedTo(X, 10000);
    await mark('test places limit');
    await H.evaluate(c => HOST.collab.join(c), Y);
    await until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.status === 'open'; }, Y, 20000);
    await H.evaluate(h => window.__xr.head(h), AT_Y);
    await frames(H, 300);
    const c9 = await calibrate(YA, YB);
    const s9 = await PS(), h9 = await handles(), l9 = await since('test places limit'), dropped = l9.find(e => e.ev === 'places fitted') || null;
    check('places: a fifth place with two anchors (at most 8 anchors in all): the place made first whose turn from A to B is not known yet (no yb) is dropped with its anchors instead of going down to one, and a notice says so',
      c9 && s9.cap === 8 && s9.list.length === 4 && [X, Y, 'QQB', 'QQC'].every(c => s9.list.some(p => p.code === c)) && !planted[0].slice(1).some(u => h9.includes(u)) &&
        planted.slice(1).every(r => r.slice(1).every(u => h9.includes(u))) && !!dropped && dropped.dropped.map(d => d[0]).join() === 'QQA' && !dropped.down.length && (await notes()).includes('Older places dropped'),
      JSON.stringify({ c9, list: s9.list.map(p => [p.code, p.anchors.length]), dropped }));
    // the anchor budget (v131; the owner, 10 November 2026: "two by default until 4 areas, then once a fifth area is opened
    // the first only has one, then the second and so on"). Y's place (made at c9) and three places planted after it, two
    // anchors each with their turn known (yb 0: anchors at A and B along +x, unturned), and X's: 10 anchors once X is
    // calibrated anew (a fifth place); the two made first go down to anchor A alone (Y's, then QPA's), 8 in all, a notice
    // naming them; B's anchors deleted
    const y9 = s9.list.find(p => p.code === Y) || { anchors: [] };
    const planted2 = await H.evaluate(() => {
      const S = JSON.parse(localStorage.getItem('roomFrames')), M = (x, z) => new THREE.Matrix4().makeTranslation(x, 0.02, z), out = [];
      S.places = S.places.filter(p => !/^QQ/.test(p.code));
      ['QPA', 'QPB', 'QPC'].forEach((c, i) => {
        const ha = 'plant2-' + c + '-a', hb = 'plant2-' + c + '-b', at = Date.now() + (i + 1) * 1000;
        window.__handles.set(ha, M(70 + 6 * i, 70)); window.__handles.set(hb, M(71.5 + 6 * i, 70));
        S.places.push({ code: c, pair: '', a: [70, 0.02, 70], b: [71.5, 0.02, 70], at, used: at, anchors: [ha, hb], n: 2, f: 1, yb: 0 });
        out.push([c, ha, hb]);
      });
      localStorage.setItem('roomFrames', JSON.stringify(S));
      HOST.room.places({ reload: true });
      return out;
    });
    await H.evaluate(c => HOST.collab.join(c), X);
    await until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.status === 'open'; }, X, 20000);
    await H.evaluate(h => window.__xr.head(h), AT_X);
    await frames(H, 300);
    await mark('test places budget');
    const c10 = await calibrate(XA, XB);
    const s10 = await PS(), h10 = await handles(), l10 = await since('test places budget'), fit10 = l10.find(e => e.ev === 'places fitted') || null;
    const n10 = c => (s10.list.find(p => p.code === c) || { anchors: [] }).anchors.length;
    check('places: the budget, five places of two anchors (10): the two made first (Y\'s, then QPA\'s) go down to anchor A alone, B\'s anchors deleted, 8 in all; the newer ones and the new one keep two; a notice says so',
      c10 && s10.anchors === 8 && n10(Y) === 1 && n10('QPA') === 1 && n10('QPB') === 2 && n10('QPC') === 2 && n10(X) === 2 && !!fit10 && fit10.down.map(d => d[0]).join() === [Y, 'QPA'].join() &&
        !fit10.dropped.length && !h10.includes(y9.anchors[1]) && !h10.includes(planted2[0][2]) && h10.includes(y9.anchors[0]) && (await notes()).includes('Older places on one anchor'),
      JSON.stringify({ c10, anchors: s10.anchors, list: s10.list.map(p => [p.code, p.anchors.length, p.yb]), fit10 }));
    // with Anchor on (HOST.anchor keeps a placement of its own: one less, 7): X calibrated anew takes QPB down too
    await H.evaluate(() => Object.defineProperty(HOST.anchor, 'on', { get: () => true, configurable: true }));
    await mark('test places budget on');
    const c11 = await calibrate(XA, XB);
    const s11 = await PS(), n11 = c => (s11.list.find(p => p.code === c) || { anchors: [] }).anchors.length;
    await H.evaluate(() => { delete HOST.anchor.on; });   // (back to the object's own getter... gone: say false)
    await H.evaluate(() => { if (!('on' in HOST.anchor)) Object.defineProperty(HOST.anchor, 'on', { get: () => false, configurable: true }); });
    check('places: ...with Anchor on (at most 7), X calibrated anew takes the next made first (QPB) down too: 7 anchors in all', c11 && s11.cap === 7 && s11.anchors === 7 && n11('QPB') === 1 && n11('QPC') === 2 && n11(X) === 2,
      JSON.stringify({ c11, cap: s11.cap, anchors: s11.anchors, list: s11.list.map(p => [p.code, p.anchors.length]) }));
    // Y's place, down to anchor A alone, found again in a new session on a floor that moved: the room within 1 cm and 0.5
    // degrees (spot B where anchor A's own turn and its yb put it)
    await end();
    await H.evaluate(c => HOST.collab.join(c), Y);
    await go(AT_Y, { floor: F3, local: L3 });
    const j10 = await joinedTo(Y, 15000), f10 = await now(), dAB = Math.hypot(YB[0] - YA[0], YB[2] - YA[2]);
    check('places: a place gone down to one anchor (Y\'s), found again in a new session on a floor that moved, lines the room up within 1 cm and 0.5 degrees (spot B where its anchor\'s turn and yb put it)',
      j10 && lined(f10, want(F3, YA, YB)) && !!f10.mk && Math.abs(f10.mk[1] - dAB) < 0.01 && /held by one anchor/.test(f10.line), JSON.stringify({ j10, f10, want: want(F3, YA, YB) }));
    await menuPic('places-2-one.png');
    // one anchor's turn read with a wobble of up to 0.6 degrees either way at each reading (the review of v130: the room
    // must not turn with it): its turn steadied, the mean of the last 3 s, the room turned only past 0.57 degrees
    await mark('test places wobble');
    await H.evaluate(() => { window.__xr.jit = 0.6 * Math.PI / 180; });
    let worst = 0, wob = null;
    for (let k = 0; k < 20; k++) {
      await frames(H, 250);
      wob = await now();
      const w = want(F3, YA, YB);
      worst = Math.max(worst, wob.frame ? Math.acos(Math.min(1, wob.frame.x[0] * w.x[0] + wob.frame.x[2] * w.x[2])) * 180 / Math.PI : 99);
    }
    const lw = await since('test places wobble'), mw = lw.filter(e => e.ev === 'anchors moved');
    check('places: one anchor whose turn wobbles 0.6 degrees either way at each reading: for 5 s the room keeps its direction within 0.3 degrees (its turn steadied), moved at most once',
      worst < 0.3 && lined(wob, want(F3, YA, YB)) && mw.length <= 1, JSON.stringify({ worst, wob, mw }));
    // local-floor turned 10 degrees and moved without a reset event (a recentre), no wobble: the room follows at once (a
    // reading that far from the mean starts it afresh), not creeping over the 3 s of readings
    await H.evaluate(() => { window.__xr.jit = 0; });
    await frames(H, 600);
    const F4 = [F3[0] + 0.3, 0, F3[2] - 0.2, F3[3] + 10 * Math.PI / 180], L4 = [F4[0], 1.6, F4[2], F4[3]];
    await mark('test places turn');
    await H.evaluate(([F, L]) => {
      const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z);
      const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
      X.W.floor = X.own(F); X.W.local = X.own(L);
    }, [F4, L4]);
    let tr = null;
    for (let k = 0; k < 16; k++) { await frames(H, 250); tr = await now(); if (lined(tr, want(F4, YA, YB))) break; }
    await frames(H, 1500);
    const tr2 = await now(), lt = await since('test places turn'), mt = lt.filter(e => e.ev === 'anchors moved');
    check('places: one anchor, local-floor turned 10 degrees without a reset event: the room follows at once (its first move the whole turn, none creeping after), within 1 cm and 0.5 degrees',
      lined(tr2, want(F4, YA, YB)) && mt.length >= 1 && mt.length <= 2 && Math.abs(mt[0].a - 10 * Math.PI / 180) < 0.01, JSON.stringify({ tr, tr2, mt }));
    // past the budget with every older place on one anchor: Y's (one) and seven planted with one, 8 (they fit); then a
    // ninth place (X anew, two: 10 > 8): the places used least recently go, with their anchors
    await H.evaluate(() => {
      const S = JSON.parse(localStorage.getItem('roomFrames')), M = (x, z) => new THREE.Matrix4().makeTranslation(x, 0.02, z);
      S.places = S.places.filter(p => p.n === 1 && p.code === HOST.collab.code);   // (Y's alone: the others go, their anchors left to the next tidy)
      ['QRA', 'QRB', 'QRC', 'QRD', 'QRE', 'QRF', 'QRG'].forEach((c, i) => {
        const h = 'plant1-' + c, at = Date.now() - (i + 1) * 86400000;
        window.__handles.set(h, M(60 + 4 * i, 60));
        S.places.push({ code: c, pair: '', a: [60, 0.02, 60], b: [61.5, 0.02, 60], at, used: at, anchors: [h], n: 1, f: 1, yb: 0 });
      });
      localStorage.setItem('roomFrames', JSON.stringify(S));
      HOST.room.places({ reload: true });
    });
    await joinedTo(Y, 10000);
    await mark('test places eight');
    const s12a = await PS();
    await mark('test places ninth');
    await H.evaluate(c => HOST.collab.join(c), X);
    await until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.status === 'open'; }, X, 20000);
    await H.evaluate(h => window.__xr.head(h), AT_X);
    await frames(H, 300);
    const c13 = await calibrate(XA, XB);
    const s13 = await PS(), l13 = await since('test places ninth'), f13 = l13.find(e => e.ev === 'places fitted') || null;
    check('places: eight places on one anchor each (Y\'s and seven planted: 8 anchors) fit; a ninth (X, two), every older place on one already, drops the places used least recently (QRG, QRF), 8 in all',
      s12a.list.length === 8 && s12a.anchors === 8 && s12a.list.every(p => p.kept && p.n === 1) && c13 && s13.anchors === 8 && s13.list.length === 7 && !!f13 &&
        f13.dropped.map(d => d[0]).join() === 'QRG,QRF' && !f13.down.length, JSON.stringify({ n12: s12a.anchors, c13, n13: s13.anchors, f13, list: s13.list.map(p => [p.code, p.anchors.length]) }));
    // an older single calibration (roomFrame, v2, no room): a place with no room, taken by the first room it lines up in
    await end();
    await H.evaluate(c => HOST.collab.join(c), Y);   // (back in Y, where the older calibration's spots are: the ninth place was X's)
    await until(H, c => HOST.collab.code === c && HOST.collab.status === 'open', Y, 20000);
    await H.evaluate(() => HOST.room.places({ reset: true }));
    await mark('test places old');
    const old = await H.evaluate(([F, a, b]) => {
      const V = (x, y, z) => new THREE.Vector3(x, y, z), W = new THREE.Matrix4().compose(V(F[0], F[1], F[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), F[3]), V(1, 1, 1)).invert();
      const lf = p => V(...p).applyMatrix4(W).toArray().map(v => Math.round(v * 1000) / 1000), ha = 'v2-a-' + Date.now(), hb = 'v2-b-' + Date.now();
      window.__handles.set(ha, new THREE.Matrix4().makeTranslation(...a)); window.__handles.set(hb, new THREE.Matrix4().makeTranslation(...b));
      localStorage.setItem('roomFrame', JSON.stringify({ v: 2, a: lf(a), b: lf(b), at: Date.now() - 86400000, anchors: [ha, hb], f: 1 }));
      const s = HOST.room.places({ reload: true });
      return { ha, hb, list: s.list.map(p => [p.code, p.anchors.join()]), current: s.current, stored: localStorage.getItem('roomFrame') };
    }, [F3, YA, YB]);
    await go(AT_Y, { floor: F3, local: L3 });
    const j12 = await joinedTo(Y, 15000), s12 = await PS(), f12 = await now(), l12 = await since('test places old');
    const st12 = await H.evaluate(() => JSON.parse(localStorage.getItem('roomFrames') || 'null'));
    check('places: an older single calibration (roomFrame, no room) is kept as a place with no room and taken by the first room it lines up in (Y)',
      old.list.length === 1 && old.list[0][0] === '' && old.current === '' && old.stored === null && j12 && lined(f12, want(F3, YA, YB)) && s12.list.length === 1 &&
        s12.list[0].code === Y && s12.list[0].anchors.join() === [old.ha, old.hb].join() && l12.some(e => e.ev === 'place taken' && e.code === Y) &&
        !!st12 && st12.places.length === 1 && st12.places[0].code === Y, JSON.stringify({ old, j12, s12, f12 }));
    await end();
  } finally {
    await H.evaluate(() => { try { window.__xr.end(); } catch (e) { /* ended */ } }).catch(() => {});
    for (const p of [AX, AY, H]) await p.context().close().catch(() => {});
  }
}
// ------------------------------------------ places: a calibration kept per room (rooms of their own) --
def('placesRound', { flag: 'places', about: 'only places, a calibration kept per room: placesRound, rooms of their own (main)', main: true, stories: false }, () => placesRound());

// --placesload: the saved places read as a page really loads (placesLoadRound, 19 December 2026). placesRound reads them
// again only through HOST.room.places({ reload }), after shared.js has loaded; as the page loads, a place for an area
// once read AREA_ID before its declaration had run: the ReferenceError was caught, every place was dropped, and the next
// store wrote the shorter list over the stored one (node tools/shell/units.mjs --check, case (d)). Three places stored
// (room QRA's spots, an area of QRA with its room points, room QRB's spots), a real reload, then the list written whole
// again (Forget calibration in no room: it forgets no place)
async function placesLoadRound() {
  const P = await open('#stories', { width: 320, height: 200 });
  try {
    const t = Date.now(), pl = (code, pair, k, x) => Object.assign({ code, pair, a: [x, 0, -1], b: [x + 1.5, 0, -0.5], at: t - k * 60000, used: t - k * 60000,
      anchors: ['pl-' + code + '-' + k + '-a', 'pl-' + code + '-' + k + '-b'], n: 2, yb: 0.3 }, pair ? { ra: [2, 0, 1], rb: [4.5, 0, 1.6], base: { d: 0, at: 0 }, an: 'Lab' } : {});
    const places = [pl('QRA', '', 1, 0), pl('QRA', 'abcdef12', 2, 3), pl('QRB', '', 3, 6)];
    const want = places.map(p => p.code + '|' + p.pair).sort().join();
    await P.evaluate(S => { localStorage.setItem('roomFrames', JSON.stringify({ v: 4, places: S })); localStorage.removeItem('roomFrame'); }, places);
    await P.reload({ timeout: 90000 });
    await P.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab && HOST.room && HOST.room.places, null, { timeout: 90000, polling: 100 });
    const keys = S => ((S && S.places) || S || []).map(p => p.code + '|' + (p.pair || '')).sort().join();
    const l1 = await P.evaluate(() => HOST.room.places().list.map(p => ({ code: p.code, pair: p.pair, ra: p.ra, kept: p.kept })));
    await P.evaluate(() => HOST.room.forget());
    const st = await P.evaluate(() => JSON.parse(localStorage.getItem('roomFrames') || 'null'));
    const area = l1.find(p => p.pair === 'abcdef12');
    check('places load: a page that loads with three stored places, one of them an area\'s (its id and room points), has all three (the area\'s with its room points), and all three are still stored after the list is written again',
      keys(l1) === want && !!area && area.kept && JSON.stringify(area.ra) === '[2,0,1]' && !!st && st.v === 4 && keys(st) === want,
      JSON.stringify({ want, list: l1, stored: st && keys(st) }));
  } finally {
    await P.context().close().catch(() => {});
  }
}
def('placesLoadRound', { flag: 'placesload', about: 'only the saved places as a page really loads, one of them an area\'s: placesLoadRound, no room (main)', main: true, stories: false }, () => placesLoadRound());
