// The room test's round autoJoinRound (--autojoin): what it checks, docs/agents/testing.md ("Shared rooms").
import { browser, check, def, errors, ready, relayOff, relayOn, until } from './head.mjs';
import { FLOOR, LOCAL, SHARED, frames, xrInstall } from './kit.mjs';

// ---- a room joined by itself that never arrives (v279; --autojoin runs only this, a relay of its own as the test site
// runs it: a password and --unlisted). The worn Quest of 4 December 2026 (bench mode off for the first time in weeks)
// kept a place (its anchors) for a room the relay had forgotten and whose copy this device no longer kept: every 10 s the
// survey found the place, joined it by itself, the relay answered 4004 and the room was left, and each time the story was
// hidden and paused, then sent back to its start on the Stories cards. Here a pretend AR headset in no room keeps such a
// place where it stands (room QXG: the relay holds none, no copy here) and one for room R (made by a page, its own id) 25 m
// off; it picks a story on its Stories cards with a controller press and plays for 40 s, sampled every 250 ms: the gone
// room is tried once, the headset never counts as in a room (HOST.room.inRoom, the story's XR.inRoom), the story plays on
// (APP.t rises, no Stories cards, no fresh start) and QXG is offered instead; then walking into R's place joins R by itself
// as before (welcomed, in the room). v280 (the v279 review): standing in the place of room S, whose code is another room's
// on the relay now (its id not the one kept), S is joined by itself and left at its welcome, and a headset frame run in the
// same task as each socket message (the moment before notMine leaves it) never counts it as a room; then, with the relay
// away (its socket and its /api refused on this page), R is joined by its place again, goes on this device, and the
// relay back (probe, toRelay) takes it there with no frame out of the room in between (no fresh start on the Stories cards)
async function autoJoinRound() {
  const PASS = 'networks' + Math.floor(1000 + Math.random() * 9000) + 'auto';   // (made here: no password is kept in the repository)
  const T = await relayOn(['--static', '.', '--unlisted', '--quiet'], { COLLAB_TOKEN: PASS });
  const tb = `http://127.0.0.1:${T.port}/`, origin = `http://127.0.0.1:${T.port}`, pages = [];
  const topen = async (hash, size) => {
    const ctx = await browser.newContext({ viewport: size || { width: 640, height: 400 } });
    await ctx.addInitScript(([k, t]) => { try { localStorage.setItem('relayTokens', JSON.stringify({ [k]: t })); } catch (e) { /* storage blocked */ } }, [origin, PASS]);
    const page = await ctx.newPage();
    page.on('pageerror', e => errors.push(e.stack || e.message));
    page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource|WebSocket connection/.test(m.text())) errors.push(m.text()); });
    await page.goto(tb + 'index.html' + hash, { timeout: 90000 });
    await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    pages.push(page);
    return page;
  };
  try {
    // room R on the relay, made by a page (its own id, rid)
    const A = await topen('#stories');
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open' && !!HOST.collab.val('rid'), null, 15000);
    const [R, rRid] = await A.evaluate(() => [HOST.collab.code, HOST.collab.val('rid')]);
    // room S on the relay, made by another page: its own id, not the one H's place for S keeps (another room under its code)
    const B = await topen('#stories');
    await B.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(B, () => HOST.collab.status === 'open' && !!HOST.collab.val('rid'), null, 15000);
    const S = await B.evaluate(() => HOST.collab.code);
    const GONE = ['QXG', 'QXH', 'QXJ'].find(c => c !== R && c !== S);
    // the headset: in no room, its page knowing the relay (served by it), two places kept (each one anchor, planted)
    const H = await topen('#airports', { width: 320, height: 200 });
    await ready(H, 'airports');
    await H.evaluate(() => HOST.collab.detect());
    // (the test site's relay is far off: its answers come about a second later, as the worn Quest's did, so a join and its
    // refusal span frames as they did there; here the relay answers within a frame)
    await H.evaluate(() => {
      const WS = window.WebSocket;
      // (window.__relayDown: the relay away for this page, its socket refused (a port nobody listens on) and its /api too;
      // window.__afterMsg: run in the same task as each socket event, after the page's own handler)
      const Slow = function (u, p) {
        if (window.__relayDown) u = 'ws://127.0.0.1:9/';
        const w = p === undefined ? new WS(u) : new WS(u, p), fns = {};
        for (const n of ['open', 'message', 'close']) {
          Object.defineProperty(w, 'on' + n, { configurable: true, get: () => fns[n] || null, set: f => { fns[n] = f; } });
          w.addEventListener(n, ev => setTimeout(() => { if (fns[n]) fns[n].call(w, ev); if (window.__afterMsg) window.__afterMsg(n); }, 700));
        }
        return w;
      };
      const F = window.fetch;
      window.fetch = (u, o) => (window.__relayDown && /\/api\//.test(String(u && u.url || u)) ? Promise.reject(new TypeError('relay away (test)')) : F.call(window, u, o));
      Slow.prototype = WS.prototype;
      for (const k of ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED']) Slow[k] = WS[k];
      window.WebSocket = Slow;
    });
    const AT = [1.6, 1.6, 0.4, 0.3], AT_R = [26.6, 1.6, 0.4, 0.3], AT_S = [51.6, 1.6, 0.4, 0.3];
    const planted = await H.evaluate(([gone, R, rid, a, b, Sc, c]) => {
      const M = (x, z) => new THREE.Matrix4().makeTranslation(x, 0.02, z), at = Date.now() - 8 * 86400000;
      window.__handles = window.__handles || new Map();
      window.__handles.set('plant-gone', M(a[0], a[2])); window.__handles.set('plant-r', M(b[0], b[2])); window.__handles.set('plant-s', M(c[0], c[2]));
      const S = { v: 4, places: [{ code: gone, rid: 'k3x9w2q7pz', a: [0, 0.02, 0], b: [1.5, 0.02, 0], at, used: at, anchors: ['plant-gone'], n: 1, f: 1 },
        { code: R, rid, a: [0, 0.02, 0], b: [1.5, 0.02, 0], at, used: at - 1000, anchors: ['plant-r'], n: 1, f: 1 },
        { code: Sc, rid: 'w4m8q2z7kx', a: [0, 0.02, 0], b: [1.5, 0.02, 0], at, used: at - 2000, anchors: ['plant-s'], n: 1, f: 1 }] };
      localStorage.setItem('roomFrames', JSON.stringify(S));
      HOST.room.places({ reload: true });
      return { places: HOST.room.places().list.map(p => [p.code, p.kept]), copy: !!localStorage.getItem('collabRoom.' + gone) };
    }, [GONE, R, rRid, [AT[0] - 0.4, 0, AT[2] + 0.3], [AT_R[0] - 0.4, 0, AT_R[2] + 0.3], S, [AT_S[0] - 0.4, 0, AT_S[2] + 0.3]]);
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: AT });
    // (every frame from the session's start: whether this headset counted as in a room, or the story as in room mode)
    await H.evaluate(() => {
      const X = window.__xr, step = X.step, seen = window.__roomSeen = { frames: 0, in: 0, xr: 0, codes: 0 };
      X.step = () => { step(); seen.frames++; if (HOST.room.inRoom()) seen.in++; if (HOST.cur && HOST.cur.peek('typeof XR !== "undefined" && XR.inRoom')) seen.xr++; if (HOST.collab.code) seen.codes++; };
      window.__collabLog.push({ ev: 'test autojoin session' }); X.begin();
    });
    await frames(H, 300);
    // a story picked on the Stories cards with a controller press (the card's middle, the trigger); the region's own
    // function only if the ray found no card (said so in the check's detail)
    await H.evaluate(() => HOST.cur.peek('(XR.stories = true, XR.inStory = false, APP.playing = false)'));
    await frames(H, 600);
    const pick = await H.evaluate(async k => {
      const X = window.__xr, V = THREE.Vector3, i = HOST.menu.cards().findIndex(m => m.key === k) + 1, P = HOST.home.parts().land[i];
      if (!P) return 'no card';
      P.mesh.updateWorldMatrix(true, false);
      const t = P.mesh.getWorldPosition(new V()), c = HOST.cur.peek('XR.ctrls')[0];
      // (the controller held 25 cm in front of the card, square to it: the story's own panel, nearer the head, is not in the way)
      const nrm = new V(0, 0, 1).transformDirection(P.mesh.matrixWorld), dir = nrm.clone().negate(), o = t.clone().addScaledVector(nrm, 0.25);
      c.src = c.src || { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null };
      c.g.visible = true; c.g.matrix.compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), dir), new V(1, 1, 1));
      for (let n = 0; n < 4; n++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
      // (the trigger down and up on the controller, as a Quest's select events: the story presses, the home's release fires the card)
      c.g.dispatchEvent({ type: 'selectstart' });
      for (let n = 0; n < 2; n++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
      c.g.dispatchEvent({ type: 'selectend' });
      for (let n = 0; n < 8; n++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
      // (what the ray was on as the trigger went: the press falls back on the card's own function, as allRound presses a
      // card, when the ray met the story's own panel first; the check names which)
      window.__pickInfo = { card: k, hover: c.hover ? (c.hover.P === HOST.cur.peek('XR.main') ? 'story panel' : c.hover.kind || '') : '', home: !!HOST.home.hovered(0) };
      if (HOST.curKey === k || HOST.busy) return 'press';
      const r = P.regions.find(q => q.id === 'card');
      if (r) { r.fn(); return 'region'; }
      return 'none';
    }, 'lbi');
    console.log('     (pick: ' + pick + ' ' + JSON.stringify(await H.evaluate(() => window.__pickInfo)) + ')');
    // (the new story takes over the session in its init, xrAdopt, as a pretend session needs asking: walk's way)
    let picked = await until(H, () => { if (window.__xr) window.__xr.step(); return HOST.curKey === 'lbi'; }, null, 40000) && await ready(H, 'lbi', 150000);
    if (picked) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 600); }
    picked = picked && await H.evaluate(() => HOST.cur.peek('XR.on && !XR.stories'));
    console.log('     (picked: ' + picked + ' ' + JSON.stringify(await H.evaluate(() => [HOST.curKey, HOST.busy, HOST.cur && HOST.cur.peek('typeof XR !== "undefined" && [XR.on, XR.stories, XR.inStory]')])) + ')');
    await H.evaluate(() => HOST.cur.peek('(APP.mode !== "story" && APP.enterStory(0), APP.playing = true)'));
    // 40 s of frames, sampled every 250 ms: the room's code, in a room, the story's XR.inRoom, APP.t, XR.stories
    const rows = await H.evaluate(async () => {
      const X = window.__xr, out = [], t0 = performance.now();
      let next = 0;
      while (performance.now() - t0 < 40000) {
        X.step();
        const s = performance.now() - t0;
        if (s >= next) {
          next += 250;
          out.push([Math.round(s), HOST.collab.code || '', HOST.room.inRoom() ? 1 : 0, HOST.cur.peek('XR.inRoom') ? 1 : 0, Math.round(HOST.cur.peek('APP.t') * 100) / 100, HOST.cur.peek('XR.stories') ? 1 : 0, HOST.collab.status]);
        }
        await new Promise(r => setTimeout(r, 16));
      }
      return out;
    });
    const log1 = await H.evaluate(() => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test autojoin session'); return L.slice(i + 1).map(e => Object.assign({}, e)); });
    const joins = log1.filter(e => e.ev === 'place join' && e.code === GONE).length, failed = log1.filter(e => e.ev === 'auto join failed' && e.code === GONE);
    // (the rhythm, for the record: each change of the room's code, of in a room and of the story's XR.inRoom, with its time)
    let was = '';
    const marks = [];
    for (const r of rows) { const k = r[1] + '|' + r[2] + '|' + r[3] + '|' + r[5]; if (k !== was) { marks.push(`${(r[0] / 1000).toFixed(2)}s code=${r[1] || '-'} in=${r[2]} xr=${r[3]} t=${r[4]} cards=${r[5]}`); was = k; } }
    console.log('     (autojoin: picked by ' + pick + '; ' + joins + ' place joins of ' + GONE + ' in the log; ' + rows.length + ' samples)');
    for (const m of marks.slice(0, 40)) console.log('       ' + m);
    const last = rows[rows.length - 1] || [], from = rows.find(r => r[0] >= 15000) || [];
    const drops = rows.filter((r, k) => k && r[4] < rows[k - 1][4] - 0.5).length;
    const offer = await H.evaluate(() => HOST.room.places().offer), told = await H.evaluate(() => HOST.collab.notes().map(n => n.title));
    check('autojoin: a headset in no room standing in the place of a room the relay forgot (no copy here) tries it once by itself, says why in its log, tells the wearer nothing of a join, and offers it instead (never again by itself on this page)',
      joins === 1 && failed.length === 1 && !!failed[0].why && offer === GONE && !told.includes('Room ' + GONE), JSON.stringify({ joins, failed, offer, told, planted, evs: log1.filter(e => /place|join|leave|close|auto/.test(e.ev)).slice(0, 30).map(e => [e.ev, e.code || '', e.why || e.how || e.reason || '']) }));
    const seen = await H.evaluate(() => window.__roomSeen);
    console.log('     (frames since the session began: ' + JSON.stringify(seen) + ')');
    check('autojoin: meanwhile it never counts as in a room (HOST.room.inRoom, the story\'s XR.inRoom, on no frame since the session began): no room mode, no fresh start on the Stories cards',
      rows.length > 100 && rows.every(r => !r[2] && !r[3]) && !last[1] && !seen.in && !seen.xr, JSON.stringify({ seen, marks: marks.slice(0, 20) }));
    check('autojoin: a story picked on its Stories cards with a controller press (' + pick + ') keeps playing: APP.t rises for the last 25 s, the cards never come back, it never jumps back to its start',
      picked && pick !== 'none' && pick !== 'no card' && rows.length && rows.every(r => !r[5]) && drops === 0 && last[4] - from[4] > 5, JSON.stringify({ picked, pick, from, last, drops }));
    // walking into S's place (v280, the review's F2): joined by itself, its welcome finds another id, left; a frame run
    // in the same task as each socket event never counts it as a room (v279 set welcomed before that check: roomOn was true
    // until notMine ran)
    const sn0 = await H.evaluate(() => Object.assign({}, window.__roomSeen));
    await H.evaluate(() => {
      const X = window.__xr, sn = window.__strangerSeen = { msgs: 0, in: 0, xr: 0 };
      window.__afterMsg = () => { if (!HOST.cur || !window.__xr) return; sn.msgs++; X.step(); if (HOST.room.inRoom()) sn.in++; if (HOST.cur.peek('typeof XR !== "undefined" && XR.inRoom')) sn.xr++; };
      window.__collabLog.push({ ev: 'test autojoin stranger' });
    });
    await H.evaluate(h => window.__xr.head(h), AT_S);
    await H.evaluate(() => HOST.room.places({ look: true }));
    const sLeft = await until(H, c => { window.__xr.step(); return window.__collabLog.some(e => e.ev === 'rejoin: another room' && e.code === c) && !HOST.collab.code; }, S, 30000);
    await frames(H, 1500);
    const sDone = await H.evaluate(() => { window.__afterMsg = null; const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test autojoin stranger');
      return { sn: window.__strangerSeen, seen: Object.assign({}, window.__roomSeen), code: HOST.collab.code, evs: L.slice(i + 1).filter(e => /place|join|leave|close|auto|rejoin/.test(e.ev)).slice(0, 20).map(e => [e.ev, e.code || '', e.why || e.how || e.reason || '']) }; });
    const sJoin = sDone.evs.some(e => e[0] === 'place join' && e[1] === S);
    check('autojoin: standing in the place of a room whose code is another room\'s now (another id), it is joined by itself and left at its welcome; no frame counts it as a room, not even one run in the same task as the welcome',
      sLeft && sJoin && !sDone.code && sDone.sn.msgs > 0 && !sDone.sn.in && !sDone.sn.xr && sDone.seen.in === sn0.in && sDone.seen.xr === sn0.xr, JSON.stringify({ S, sLeft, sJoin, sn0, sDone }));
    // walking into R's place: R joined by itself as before (its id the same), welcomed, in the room
    await H.evaluate(h => window.__xr.head(h), AT_R);
    await H.evaluate(() => HOST.room.places({ look: true }));
    const joined = await until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.status === 'open' && HOST.room.inRoom(); }, R, 30000);
    // (and the story in room mode: away from every station its XR.inRoom, as for any room joined)
    await until(H, () => { window.__xr.step(); return !!HOST.cur.peek('XR.inRoom'); }, null, 5000);
    const s2 = await H.evaluate(() => ({ code: HOST.collab.code, status: HOST.collab.status, by: HOST.collab.internals().byPlace || '', auto: HOST.collab.internals().auto || '', welcomed: !!HOST.collab.internals().welcomed,
      inRoom: HOST.room.inRoom(), away: typeof HOST.room.away === 'function' && HOST.room.away(), xr: !!HOST.cur.peek('XR.inRoom') }));
    const told2 = await H.evaluate(() => HOST.collab.notes().map(n => n.title));
    check('autojoin: walking into the place of a room the relay holds (the same id), it is joined by itself as before: welcomed, in the room (away from every station: the story in room mode), its notice once it is in',
      joined && s2.by === R && s2.welcomed && s2.away && s2.xr && told2.includes('Room ' + R), JSON.stringify({ s2, told2 }));
    // the relay away (v280, the review's F1; the relay restarts at a push to dev): R left (as bench mode leaves it, not on
    // purpose) and joined by its place again; the relay refused, it goes on this device (no peer to peer here) and is
    // welcomed there; then the relay back: probe takes the room there (toRelay) and its welcome comes. On no frame between
    // the first welcome and the end is the headset out of the room (v279: toRelay's welcomed false did that, the story then
    // started afresh on its Stories cards)
    await H.evaluate(() => { HOST.collab.setPeer('off'); window.__relayDown = true; HOST.collab.bench.out('test: the relay away'); window.__collabLog.push({ ev: 'test autojoin relay away' }); });
    await frames(H, 500);
    await H.evaluate(() => HOST.room.places({ look: true }));
    const onLocal = await until(H, c => { window.__xr.step(); return HOST.collab.code === c && HOST.collab.local && HOST.collab.status === 'open' && HOST.room.inRoom() && !!HOST.cur.peek('XR.inRoom'); }, R, 30000);
    const f1 = await H.evaluate(async () => {
      const X = window.__xr, out = { n: 0, outIn: 0, outXr: 0, back: false, t: 0 }, t0 = performance.now();
      window.__relayDown = false;
      while (performance.now() - t0 < 45000) {
        X.step(); out.n++;
        if (!HOST.room.inRoom()) out.outIn++;
        if (!HOST.cur.peek('XR.inRoom')) out.outXr++;
        if (!out.back && HOST.collab.via === 'relay' && !HOST.collab.local && HOST.collab.status === 'open' && HOST.collab.internals().welcomed) { out.back = true; out.t = Math.round(performance.now() - t0); }
        if (out.back && performance.now() - t0 > out.t + 3000) break;
        await new Promise(r => setTimeout(r, 16));
      }
      const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test autojoin relay away');
      out.evs = L.slice(i + 1).filter(e => /place|join|leave|close|auto|relay|local|rejoin/.test(e.ev)).slice(0, 24).map(e => [e.ev, e.code || '', e.why || e.how || e.reason || '']);
      out.code = HOST.collab.code; out.via = HOST.collab.via;
      return out;
    });
    const relayBack = f1.evs.some(e => e[0] === 'relay back' && e[1] === R), wentLocal = f1.evs.some(e => e[0] === 'local room' && e[1] === R);
    check('autojoin: with the relay away, a room joined by its place goes on this device and is welcomed there; when the relay is back it moves there (welcomed) with no frame out of the room in between: never sent back to the Stories cards',
      onLocal && wentLocal && relayBack && f1.back && f1.code === R && f1.n > 50 && !f1.outIn && !f1.outXr, JSON.stringify({ onLocal, wentLocal, relayBack, f1 }));
    await H.evaluate(() => window.__xr.end()).catch(() => {});
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await relayOff(T);
  }
}
def('autoJoinRound', { flag: 'autojoin', about: 'only a room joined by itself that never arrives: autoJoinRound, a relay of its own with a password and --unlisted (main)', main: true, stories: false }, () => autoJoinRound());
