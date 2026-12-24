// The room test's round arcoffRound (--arcoff): what it checks, docs/agents/testing.md ("Shared rooms").
import path from 'path';
import fs from 'fs';
import { check, def, open, ready, shots, sleep, until } from './head.mjs';
import { HEADSET_STORY } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, framesUntil, headAt, xrInstall } from './kit.mjs';

// Stories switched off at a room's All stories circles (plan row AC, FORMAT networks-78; developer mode): a page in developer
// mode starts a room (its arc made), a second page and a pretend headset at the arc show its cards; a page without developer
// mode has no row and is refused; the arc plays a story for everyone; from the first page's Shared dialog two stories unticked
// (one of the main set, the one playing, and one of the earlier experiments): it keeps playing everywhere; back to the cards, the second page's Stories
// screen and the headset's arc of cards miss both; a pick of one is refused (the headset's, with its notice, and a page's);
// the second page reloads and still misses them; the headset's own Debug page (developer mode, from the one-story page)
// lists every card, the two unlit, and switches one back on; every story off: the circles say so (the page's line, the
// headset's title and line); a page that leaves the room shows every card again; Show all from the headset's page brings
// them back. dir: pictures (arcoff-*.png)
async function arcoffRound(dir) {
  const KM = 'qubits', KX = HEADSET_STORY, AID = 'all01', T = 'Switched off here';
  const A = await open('#stories', null, true);
  await A.evaluate(() => HOST.dev.set(true));
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code), aId = await A.evaluate(() => HOST.collab.id);
  const arc = await until(A, id => { const s = HOST.collab.arc(); return !!s && s.id === id && HOST.collab.following() === id; }, AID, 10000);
  const B = await open('#s=' + rc, { width: 1000, height: 640 }), H = await open('#s=' + rc, { width: 320, height: 200 });
  const bOn = await until(B, id => HOST.collab.status === 'open' && HOST.collab.following() === id && HOST.picking, AID, 20000);
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await ready(H, 'airports');
  // the control: none on a page without developer mode, whose storiesOffSet is refused
  const noDev = await B.evaluate(k => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-off'), out = { hidden: !r || getComputedStyle(r).display === 'none', set: HOST.collab.storiesOffSet(k, true), all: HOST.collab.storiesOffAll(), key: HOST.collab.val('storiesoff'), dev: HOST.dev.on() }; HOST.collab.dialog(false); return out; }, KM);
  // the headset lines up through the shared space and is at the arc (its cards, the shell's Stories screen there)
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => HOST.room.sharedAlign(true));
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: headAt({ x: 0, z: 0.4 }, ROOM[3]) });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  const al = await alignedAll([H]);
  const atArc = await framesUntil([H], H, id => HOST.collab.mine() === id && HOST.room.cards(), AID, 20000);
  // the headset's arc of cards (HOST.home's, hosted by the story there), built again for the set on show: its keys (set: that
  // set opened first, 'main', 'experiments' or 'earlier'), the title, none, whether every card is drawn and shown
  const arcCards = set => H.evaluate(async set => {
    if (set) HOST.menu.open(set);
    const up = () => { const C = HOST.home.cards(), M = HOST.menu.cards(); return C.length === M.length + 1 && C.every((c, k) => !k || (c.key === M[k - 1].key && c.visible && !!c.hash)); };
    for (let k = 0; k < 200 && !up(); k++) {
      window.__xr.step();
      try { HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)'); } catch (e) { /* no story here */ }
      await new Promise(r => setTimeout(r, 16));
    }
    return { up: up(), keys: HOST.home.cards().slice(1).map(c => c.key), title: HOST.menu.title(), none: HOST.menu.none(), shown: HOST.home.state().shown };
  }, set);
  const c0 = await arcCards('main');
  check('stories off: the room\'s arc made by a page in developer mode, a second page and a headset at it showing its cards; a page without developer mode has no row and is refused',
    arc && bOn && al[0] && atArc && c0.up && c0.keys.includes(KM) && c0.shown && noDev.hidden && noDev.set === false && noDev.all === false && noDev.key === undefined && !noDev.dev, JSON.stringify({ arc, bOn, al, atArc, c0, noDev }));
  // the room's key written in shapes it never takes, straight to the room by a page without developer mode (the relay keeps
  // any value): read as nothing switched off, every card still at the arc, on the page and the headset; then cleared
  const bad = await B.evaluate(async () => {
    const out = [];
    for (const v of ['qubits', ['qubits'], { off: 'qubits', by: 'x', at: 1 }, { off: ['qubits'], by: 5, at: 1 }, { off: ['qubits'], by: 'x' }, { off: ['QUBITS', 3, '../qubits', '', null], by: 'x', at: 1 }]) {
      HOST.collab.publish([['storiesoff', v]]);
      await new Promise(r => setTimeout(r, 450));
      const k = HOST.collab.storiesOff();
      out.push({ v: JSON.stringify(v), key: k, n: k ? k.off.length : 0, off: !!HOST.collab.cardsOff(), has: HOST.menu.cards().some(c => c.key === 'qubits') });
    }
    return out;
  });
  const badH = await framesUntil([H], H, () => HOST.collab.storiesOff() !== null && !HOST.collab.cardsOff(), null, 5000), cb = await arcCards('main');
  await B.evaluate(() => HOST.collab.publish([['storiesoff', null]]));
  await until(A, () => HOST.collab.val('storiesoff') == null, null, 5000);
  check('stories off: the room\'s key in shapes it never takes (a string, an array, off not a list, by or at missing or wrong, keys not story keys) is read as nothing switched off: every card still at the arc, on a page and the headset',
    bad.length === 6 && bad.every(b => b.n === 0 && !b.off && b.has) && bad.slice(0, 5).every(b => b.key === null) && badH && cb.up && cb.keys.includes(KM), JSON.stringify({ bad, badH, cb: { up: cb.up, n: cb.keys.length } }));
  // the arc plays a story for everyone, from the page's pick there
  await A.evaluate(([id, k]) => HOST.collab.allPickAt(id, k), [AID, KM]);
  let sw = false;
  for (let i = 0; i < 60 && !sw; i++) { await frames(H, 300); sw = await H.evaluate(k => HOST.curKey === k, KM); }
  sw = sw && await ready(H, KM, 150000);
  if (sw) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 300); }
  const pb = await ready(B, KM, 150000), pa = await ready(A, KM, 150000);
  const playing = await until(A, id => { const v = HOST.collab.val('st.' + id + '.play'); return !!v && v.playing === true; }, AID, 40000);
  // from the first page's Shared dialog: the list (every card a circle shows, ticked), two unticked at once
  const un = await A.evaluate(ks => {
    HOST.collab.dialog(true);
    const r = document.querySelector('#shared .sh-off'), shown = !!r && !r.hidden && getComputedStyle(r).display !== 'none';
    const boxes = [...document.querySelectorAll('#shared [data-shoff]')], keys = boxes.map(b => b.dataset.shoff), ticked = boxes.every(b => b.checked), stories = HOST.stories().map(m => m.key);
    for (const k of ks) { const b = document.querySelector(`#shared [data-shoff="${k}"]`); if (b) { b.checked = false; b.dispatchEvent(new Event('change', { bubbles: true })); } }
    const out = { shown, n: keys.length, all: stories.every(k => keys.includes(k)) && keys.length - stories.length <= 1, ticked, key: HOST.collab.val('storiesoff'),
      after: [...document.querySelectorAll('#shared [data-shoff]')].filter(b => !b.checked).map(b => b.dataset.shoff), say: document.querySelector('.sh-offsay').textContent, showAll: !document.querySelector('[data-sh="offall"]').disabled };
    HOST.collab.dialog(false); return out; }, [KM, KX]);
  if (dir) {
    fs.mkdirSync(dir, { recursive: true });
    await A.evaluate(() => { HOST.collab.dialog(true); document.querySelector('#shared .sh-off').scrollIntoView({ block: 'center' }); });
    await sleep(400);
    await A.screenshot({ path: path.join(dir, 'arcoff-1-dialog.png') });
    await A.evaluate(() => HOST.collab.dialog(false));
  }
  const want = [KM, KX].sort().join(' ');
  const seen = async p => until(p, w => { const v = HOST.collab.storiesOff(); return !!v && v.off.join(' ') === w && !!HOST.collab.cardsOff() && [...HOST.collab.cardsOff()].sort().join(' ') === w; }, want, 8000);
  const sB = await seen(B), sH = await framesUntil([H], H, w => { const f = HOST.collab.cardsOff(); return !!f && [...f].sort().join(' ') === w; }, want, 8000);
  await frames(H, 600);
  const keep = await H.evaluate(([id, k]) => ({ key: HOST.curKey, st: (HOST.collab.station(id) || {}).story, mode: HOST.cur.peek('APP.mode'), playing: HOST.cur.peek('APP.playing'), cards: HOST.room.cards() }), [AID, KM]);
  const keepB = await B.evaluate(([id, k]) => ({ key: HOST.curKey, st: (HOST.collab.station(id) || {}).story, playing: HOST.cur.peek('APP.playing'), picking: HOST.picking, logged: window.__collabLog.some(e => e.ev === 'stories off: here') }), [AID, KM]);
  check('stories off: two unticked in the first page\'s dialog (every card listed, ticked at first): the room\'s key names both, written at once, and every device leaves them out; the story playing at the arc keeps playing there, on the headset and the pages',
    playing && sw && pb && pa && un.shown && un.all && un.ticked && !!un.key && un.key.off.join(' ') === want && un.key.by === aId && un.after.sort().join(' ') === want && un.showAll && sB && sH &&
    keep.key === KM && keep.st === KM && keep.mode === 'story' && keep.playing === true && !keep.cards && keepB.key === KM && keepB.st === KM && keepB.playing === true && !keepB.picking && keepB.logged,
    JSON.stringify({ playing, sw, pb, pa, un, sB, sH, keep, keepB }));
  // back to the cards (the page's pick 'all'): the second page's Stories screen and the headset's arc of cards miss both
  await A.evaluate(id => HOST.collab.allPickAt(id, 'all'), AID);
  const bk = await framesUntil([H], H, id => (HOST.collab.station(id) || {}).story === 'all' && HOST.room.cards(), AID, 10000);
  const pageCards = p => p.evaluate(() => ({ picking: HOST.picking, main: [...document.querySelectorAll('#picker .cards [data-story]')].map(c => c.dataset.story), title: document.getElementById('pickTitle').textContent,
    none: (document.querySelector('#picker .cards .none') || {}).textContent || '', exp: (HOST.menu.open('experiments'), HOST.menu.cards().map(c => c.key)),
    old: (HOST.menu.open('earlier'), HOST.menu.cards().map(c => c.key)), back: HOST.menu.open('main') }));
  const bp = await until(B, () => HOST.picking, null, 8000), b1 = await pageCards(B);
  if (dir) { await B.evaluate(() => { HOST.menu.open('main'); document.querySelector('#picker').scrollTop = 0; }); await sleep(300); await B.screenshot({ path: path.join(dir, 'arcoff-2-page.png') }); }
  const h1 = await arcCards('main'), h1x = await arcCards('experiments'), h1o = await arcCards('earlier');
  await arcCards('main');
  check('stories off: back to the cards, the second page\'s Stories screen and the headset\'s arc of cards miss both (the main set and the earlier experiments, v404), the rest there, the Experiments set whole',
    bk && bp && b1.picking && !b1.main.includes(KM) && b1.main.includes('airports') && !b1.old.includes(KX) && b1.old.length > 2 && b1.exp.length > 2 && b1.exp.slice(-2).join() === 'earlier,stories' && b1.title === 'Network stories' && !b1.none &&
    h1.up && !h1.keys.includes(KM) && h1.keys.includes('airports') && h1o.up && !h1o.keys.includes(KX) && h1o.keys.length > 2 && h1x.up && h1x.keys.join() === b1.exp.join() && !h1.none, JSON.stringify({ bk, bp, b1, h1, h1x, h1o }));
  // a pick of one refused (a stale card): the headset's (its notice, the arc still on its cards), and a page's
  await H.evaluate(k => HOST.go(k), KX);
  await frames(H, 1200);
  const r1 = await H.evaluate(([id, k]) => ({ key: HOST.curKey, st: (HOST.collab.station(id) || {}).story, notes: HOST.collab.notes().map(n => n.title + ': ' + n.text), refused: window.__collabLog.filter(e => e.ev === 'stories off: refused').length }), [AID, KX]);
  const r2 = await B.evaluate(([id, k]) => ({ pick: HOST.collab.allPick(k), at: HOST.collab.allPickAt(id, k), st: (HOST.collab.station(id) || {}).story, key: HOST.curKey, refused: window.__collabLog.filter(e => e.ev === 'stories off: refused').length }), [AID, KM]);
  await sleep(600);
  const st2 = await A.evaluate(id => (HOST.collab.station(id) || {}).story, AID);
  check('stories off: a pick of one at the arc is refused: the headset\'s stale card (its notice, the arc still on its cards, its story not loaded), a page\'s pick and the circle\'s',
    r1.key !== KX && r1.st === 'all' && r1.notes.includes(T + ': The host has switched this story off in this room.') && r1.refused >= 1 && r2.pick === true && r2.at === false && r2.st === 'all' && r2.refused >= 2 && st2 === 'all',
    JSON.stringify({ r1, r2, st2 }));
  // the second page reloads: it is back at the arc, both still left out
  await B.reload();
  await B.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  const bBack = await until(B, ([c, id]) => HOST.collab.status === 'open' && HOST.collab.code === c && HOST.collab.following() === id && HOST.picking && !!HOST.collab.cardsOff(), [rc, AID], 30000);
  const b2 = await pageCards(B);
  check('stories off: a page that reloads (a late joiner) leaves both out again at once', bBack && !b2.main.includes(KM) && b2.main.includes('airports') && !b2.old.includes(KX) && b2.old.length > 2, JSON.stringify({ bBack, b2 }));
  // the headset's own Debug page (developer mode; from the one-story page): every card, the two unlit; one switched back on
  await H.evaluate(async () => { HOST.dev.set(true); await HOST.dev.load(true); HOST.dev.gotIt(); });
  const pg = await H.evaluate(([km, kx]) => {
    const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); X.step();
    const r = HOST.collab.menuFind('same'); if (r && r.fn) r.fn(); X.step(); X.step();
    const e = HOST.collab.menuFind('same:off'), out = { entry: !!(e && e.fn), lit: !!e && e.label === 'Stories at the circles', sameNeed: HOST.collab.overlay().panel.need };
    // (the one-story page's own two sets: every story in one of them, both within the canvas)
    const all = HOST.stories().map(m => m.key), picks = () => HOST.collab.menuIds().filter(i => i.startsWith('same:pick:')).map(i => i.slice(10)), p1 = picks();
    const o = HOST.collab.menuFind('same:set:exp'); if (o && o.fn) o.fn(); X.step(); X.step();
    const p2 = picks(); out.sameNeed2 = HOST.collab.overlay().panel.need;
    out.picks = p1.length > 2 && p2.length > 2 && !p1.some(k => p2.includes(k)) && all.every(k => p1.includes(k) || p2.includes(k)) && HOST.collab.menuIds().includes('same:go') && HOST.collab.menuIds().includes('same:set:main');
    if (e && e.fn) e.fn(); X.step(); X.step();
    const ids = HOST.collab.menuIds(), L = HOST.collab.storiesOffList(), main = L.filter(m => m.set === 'main');
    out.page = ids.includes('off:all') && ids.includes('off:back') && ids.includes('off:set:exp');
    out.main = main.every(m => ids.includes('off:key:' + m.key));
    const q = HOST.collab.menuFind('off:key:' + km);
    out.km = q && q.label;
    out.need = HOST.collab.overlay().panel.need;
    const s = HOST.collab.menuFind('off:set:exp'); if (s && s.fn) s.fn(); X.step(); X.step();
    const x = HOST.collab.menuFind('off:key:' + kx);
    out.kx = x && x.label;
    out.exp = L.filter(m => m.set === 'exp').every(m => HOST.collab.menuIds().includes('off:key:' + m.key));
    if (x && x.fn) x.fn(); X.step(); X.step();
    out.key = HOST.collab.val('storiesoff');
    return out; }, [KM, KX]);
  if (dir) {
    const u = await H.evaluate(() => { const X = window.__xr; X.step(); X.step(); const P = HOST.collab.overlay().panel, h = P.vis || P.h, c = document.createElement('canvas'); c.width = P.w; c.height = Math.min(P.h, h); c.getContext('2d').drawImage(P.ctx.canvas, 0, 0); return c.toDataURL('image/png'); });
    if (u) fs.writeFileSync(path.join(dir, 'arcoff-3-headset-page.png'), Buffer.from(u.split(',')[1], 'base64'));
  }
  console.log(`note: the one-story page here (a room, AR, developer mode) wants ${pg.sameNeed} px of 1920 (its Experiments set ${pg.sameNeed2}), the stories-off page ${pg.need}`);
  await H.evaluate(() => { HOST.collab.panelOpen(false); window.__xr.step(); });
  const on1 = await until(B, k => { const f = HOST.collab.cardsOff(); return !!f && f.size === 1 && f.has(k); }, KM, 8000);
  const h2x = await arcCards('earlier');
  await arcCards('main');
  check('stories off: the headset\'s Debug page (developer mode, from Everyone into one story\'s page) lists every card, the two switched off unlit; one pressed there is back for everyone (its card on the headset\'s arc again)',
    pg.entry && pg.lit && pg.page && pg.main && pg.exp && pg.km === 'Off: ' + (await A.evaluate(k => HOST.meta(k).title, KM)) && /^Off: /.test(pg.kx || '') && pg.need > 0 && pg.need <= 1920 && pg.sameNeed > 0 && pg.sameNeed <= 1920 && pg.sameNeed2 > 0 && pg.sameNeed2 <= 1920 && pg.picks &&
    !!pg.key && pg.key.off.join(' ') === KM && on1 && h2x.up && h2x.keys.includes(KX), JSON.stringify({ pg, on1, h2x }));
  // every story off (the hook, as the dialog's ticks would): the circles say so instead of an empty arc
  await A.evaluate(() => HOST.collab.storiesOffSet(HOST.collab.storiesOffList().map(m => m.key)));
  const allOff = await until(B, () => HOST.menu.none(), null, 8000) && await framesUntil([H], H, () => HOST.menu.none(), null, 8000);
  const b3 = await pageCards(B), h3 = await arcCards('main');
  if (dir) { await B.evaluate(() => HOST.menu.open('main')); await sleep(300); await B.screenshot({ path: path.join(dir, 'arcoff-4-none.png') }); }
  check('stories off: every story off, the circles say so: the page\'s Stories screen has no card and its line, the headset\'s arc no card and its title',
    allOff && !b3.main.length && /switched every story off/.test(b3.none) && b3.title === 'No stories here' && b3.exp.join() === 'stories' && b3.old.join() === 'experiments' && h3.up && !h3.keys.length && h3.title === 'No stories here' && h3.none, JSON.stringify({ allOff, b3, h3 }));
  // a page in the room that follows no circle: its own Stories screen (its pick there is its own) shows every card; back at
  // the arc, none again
  const uf = await B.evaluate(async id => {
    HOST.collab.unfollow(); HOST.menu.open('main');
    for (let k = 0; k < 40 && HOST.collab.cardsOff(); k++) await new Promise(r => setTimeout(r, 100));
    const cards = HOST.menu.cards().map(c => c.key), out = { follow: HOST.collab.following(), off: !!HOST.collab.cardsOff(), none: HOST.menu.none(), all: HOST.list.every(m => cards.includes(m.key)) };
    HOST.collab.follow(id);
    for (let k = 0; k < 40 && !HOST.collab.cardsOff(); k++) await new Promise(r => setTimeout(r, 100));
    out.back = HOST.collab.following() === id && !!HOST.collab.cardsOff() && HOST.menu.none();
    return out; }, AID);
  check('stories off: a page in the room at no All stories circle (it follows none: its pick is its own) shows every card; back at the arc, none again',
    uf.follow === '' && !uf.off && !uf.none && uf.all && uf.back, JSON.stringify(uf));
  // a page that leaves the room shows every card again
  await B.evaluate(() => HOST.collab.leave());
  const gone = await until(B, () => !HOST.collab.code && !HOST.collab.cardsOff() && !HOST.menu.none(), null, 8000);
  const b4 = await B.evaluate(() => ({ main: HOST.menu.cards().map(c => c.key), list: HOST.list.map(m => m.key) }));
  check('stories off: a page that leaves the room shows every card again', gone && b4.list.every(k => b4.main.includes(k)), JSON.stringify({ gone, b4 }));
  // Show all from the headset's page: everything back
  // (the hook opens the page in a menu already open: opening the menu shows a tab's first page)
  const sa = await H.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); X.step(); HOST.collab.storiesOffOpen(); X.step(); X.step(); const r = HOST.collab.menuFind('off:all'), ok = !!(r && r.fn); if (ok) r.fn(); X.step(); HOST.collab.panelOpen(false); X.step(); return ok; });
  const allBack = await until(A, () => { const v = HOST.collab.storiesOff(); return !!v && !v.off.length && !HOST.collab.cardsOff(); }, null, 8000) &&
    await framesUntil([H], H, () => !HOST.collab.cardsOff() && !HOST.menu.none(), null, 8000);   // (the headset's own pump, five a second, has taken it)
  const h4 = await arcCards('main'), dl = await A.evaluate(() => { HOST.collab.dialog(true); const out = [...document.querySelectorAll('#shared [data-shoff]')].every(b => b.checked) && document.querySelector('[data-sh="offall"]').disabled; HOST.collab.dialog(false); return out; });
  check('stories off: Show all on the headset\'s page brings every card back (the headset\'s arc, the dialog\'s ticks)', sa && allBack && h4.up && h4.keys.includes(KM) && !h4.none && dl, JSON.stringify({ sa, allBack, h4, dl }));
  await H.evaluate(() => window.__xr.end()).catch(() => {});
  for (const p of [A, B, H]) await p.context().close().catch(() => {});
}
// -------------------------------------- the stories switched off at the circles (a room of its own) --
def('arcoffRound', { flag: 'arcoff', about: 'only the stories switched off at a room\'s All stories circles (developer mode): arcoffRound, in a room of its own (main)', main: true, stories: false }, () => arcoffRound(shots));
