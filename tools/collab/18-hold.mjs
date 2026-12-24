// The room test's round holdRound (--hold): what it checks, docs/agents/testing.md ("Shared rooms").
import { check, clockOf, def, open, ready, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, headAt, xrInstall } from './kit.mjs';

// A story picked at a circle waits for the presser's own copy (v329, FORMAT networks-71; the owner, 8 December 2026, headset
// Emmy, the dive at an All stories circle: "It looks like stories start before they actually load it in the current version,
// which means this story was actually at 0.11 instead of 0.0 when I actually loaded into it"); and the Studio card at an All
// stories circle (headset Barbara: "it throws me out of the all-stories circle even"). A room of its own: a page that made it,
// a pretend headset (AR, lined up, off its origin) walked into an All stories circle. The studio picked there (HOST.go, as its
// card does) opens at that circle, the headset still at it. Then a page following the circle; the headset picks a story whose
// file comes 8 s late on it: the room's clock held at 0, paused (hold: the headset), the page waiting at 0 with it loaded,
// until the headset's copy has loaded, then from 0, playing, on both; a page whose file comes 6 s late joins at the room's
// time. The timeout (shortened to 4 s, 1.5 s apart, on every page): a pick whose load never ends on the presser starts at
// about 4 s; a hold whose presser has left starts once, by the first of the others by id
async function holdRound() {
  const K = 'qubits', K2 = 'mutation';
  // (a slow load on that page: its HOST.load of key ends ms late, as a headset's slow fetch and build would)
  const late = (page, key, ms) => page.evaluate(([k, ms]) => { const f = HOST.load; HOST.load = function (key, fresh) { const p = f.call(this, key, fresh); return key === k ? p.then(v => new Promise(r => setTimeout(() => r(v), ms))) : p; }; }, [key, ms]);
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code), aId = await A.evaluate(() => HOST.collab.id);
  const SP = { x: 1.6, z: -1.9, yaw: 0.45 };
  const AID = await A.evaluate(p => HOST.collab.add('all', p), SP);
  await until(A, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
  const H = await open('#s=' + rc, { width: 320, height: 200 });
  await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await ready(H, 'airports', 150000);
  const hId = await H.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  await H.evaluate(() => HOST.room.sharedAlign(true));
  await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  const al = await alignedAll([H]);
  await H.evaluate(h => window.__xr.head(h), headAt(SP, 0.3));
  let at = false;
  for (let i = 0; i < 30 && !at; i++) { await frames(H, 300); at = await H.evaluate(id => HOST.collab.mine() === id, AID); }
  check('hold: a pretend headset (AR, lined up, off its origin) walks into the room\'s All stories circle (its cards)', al.every(Boolean) && at, JSON.stringify({ al, at }));
  // (frames on the headset until fn holds there, ms at most)
  const stepUntil = async (fn, arg, ms) => { const t0 = Date.now(); for (;;) { await frames(H, 300); if (await H.evaluate(fn, arg)) return true; if (Date.now() - t0 > ms) return false; } };
  const playV = p => p.evaluate(id => HOST.collab.val('st.' + id + '.play'), AID);
  // a page following the circle (for A: a second device that takes the circle's studio; for C: one that waits on the pick)
  const B = await open('#s=' + rc, { width: 480, height: 300 });
  await until(B, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await B.evaluate(id => HOST.collab.follow(id), AID);
  await until(B, id => HOST.collab.following() === id, AID, 5000);
  // A: the Studio card on the headset's arch of earlier experiments at the circle, pressed (its region's own press, as a ray's, the link
  // card 'studio-card': HOST.menu.go, then HOST.start('studio') in a room): the circle's pick, the studio opening there,
  // the headset still at the circle (before v329 HOST.start went on and it was taken out of the circle); the following
  // page opens the studio too and still follows the circle; the pick's clock is the studio's start, never held
  const sg = await H.evaluate(async () => {
    HOST.menu.open('earlier');
    for (let i = 0; i < 120; i++) {
      const C = HOST.home.cards(), j = C.findIndex(c => c.key === 'studio-card'), P = j > 0 && C[j].visible && C[j].hash && HOST.home.parts().land[j], r = P && P.regions.find(r => r.id === 'card');
      if (r) { r.fn(); return true; }
      window.__xr.step(); if (HOST.cur) HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)');
      await new Promise(res => setTimeout(res, 16));
    }
    return HOST.home.cards().map(c => c.key + (c.visible ? '' : '(hidden)')).join(',') || 'no cards';
  });
  const sPick = await until(A, id => (HOST.collab.station(id) || {}).story === 'studio', AID, 8000);
  const sp0 = await playV(A), s0 = await A.evaluate(id => HOST.collab.station(id), AID);
  const sOpen = await stepUntil(() => HOST.curKey === 'studio' && !HOST.busy, null, 120000);
  await frames(H, 1500);
  const sw = await H.evaluate(id => ({ mine: HOST.collab.mine(), live: (HOST.collab.live() || {}).id, key: HOST.curKey, own: window.__collabLog.filter(e => e.ev === 'own story').length, away: HOST.room.away() }), AID);
  const bOpen = await until(B, () => HOST.curKey === 'studio' && !HOST.busy, null, 120000);
  const sb = await B.evaluate(id => ({ fol: HOST.collab.following(), live: (HOST.collab.live() || {}).id, key: HOST.curKey, own: window.__collabLog.filter(e => e.ev === 'own story').length }), AID);
  const sp1 = await playV(A);
  check('hold: the Studio card pressed on the headset\'s arch of earlier experiments at an All stories circle opens the studio at that circle (the circle\'s pick, still an All stories circle, its clock the studio\'s start with no hold), the headset still at it; the page following the circle opens the studio too, still following it',
    sg === true && sPick && !!s0 && s0.kind === 'all' && !!sp0 && sp0.mode === 'explore' && sp0.playing === false && !sp0.hold && !!sp1 && !sp1.hold && sOpen && sw.mine === AID && sw.live === AID && sw.key === 'studio' && !sw.own && !sw.away &&
    bOpen && sb.fol === AID && sb.live === AID && sb.key === 'studio' && !sb.own,
    JSON.stringify({ sg, sPick, s0, sp0, sp1, sOpen, sw, bOpen, sb }));
  await H.evaluate(() => HOST.menu.open('main'));
  // back to the cards (the menu's Back to all stories, allPickAt with 'all')
  const bk = await H.evaluate(() => HOST.room.allBack());
  const bc = await until(A, id => (HOST.collab.station(id) || {}).story === 'all', AID, 5000);
  await frames(H, 600);
  const bw = await H.evaluate(id => HOST.collab.mine() === id, AID);
  const bf = await until(B, id => HOST.collab.following() === id, AID, 3000);
  check('hold: Back to all stories from the studio there: the circle\'s cards again, the headset still at it, the page still following it', bk && bc && bw && bf, JSON.stringify({ bk, bc, bw, bf }));
  // C: the page following the circle; the headset picks K, whose file comes 8 s late on it
  await late(H, K, 8000);
  await H.evaluate(k => HOST.go(k), K);
  const picked = await until(A, ([id, k]) => (HOST.collab.station(id) || {}).story === k, [AID, K], 8000);
  const p0 = await playV(A);
  const bReady = await ready(B, K, 90000);
  await sleep(1500);
  const bc0 = await clockOf(B), p0b = await playV(A), hk = await H.evaluate(() => HOST.curKey);
  check('hold: a story picked at the circle by the headset, whose own copy is still loading: the room\'s clock held at 0, paused (hold: the headset); the page following it, loaded, waits at 0 paused',
    picked && !!p0 && p0.mode === 'story' && p0.t === 0 && p0.playing === false && !!p0.hold && p0.hold.by === hId && bReady && hk !== K && !!p0b && !!p0b.hold && bc0[0] === 'story' && bc0[1] === false && bc0[2] < 0.3,
    JSON.stringify({ picked, p0, p0b, bReady, hk, bc0 }));
  const hLoaded = await stepUntil(k => HOST.curKey === k && !HOST.busy && HOST.collab.internals().ready, K, 90000);
  if (hLoaded) await H.evaluate(() => HOST.cur.peek('xrAdopt()'));
  const run = await until(A, id => { const v = HOST.collab.val('st.' + id + '.play'); return !!v && v.playing === true; }, AID, 15000);
  const p1 = await playV(A), tLoaded = await H.evaluate(() => { const e = window.__collabLog.filter(x => x.ev === 'clock held: start').pop(); return e ? e.why : ''; });
  await frames(H, 1200);
  await sleep(300);
  const since = p1 ? (await A.evaluate(() => HOST.collab.now()) - p1.at) / 1000 : 0, hc1 = await clockOf(H), bc1 = await clockOf(B);
  check('hold: once the headset\'s copy has loaded it starts the clock from 0, playing (no hold left); the headset and the page play from there',
    hLoaded && run && !!p1 && p1.t === 0 && !p1.hold && p1.at >= p0.hold.at + 7000 && tLoaded === 'loaded' && hc1[0] === 'story' && hc1[1] && hc1[2] < since + 1 && bc1[1] && bc1[2] < since + 2 && bc1[2] > 0,
    JSON.stringify({ hLoaded, run, p1, tLoaded, since, hc1, bc1, held: p1 && p0.hold ? p1.at - p0.hold.at : null }));
  // a page whose copy loads 6 s late joins at the room's time
  const D = await open('#s=' + rc, { width: 480, height: 300 });
  await until(D, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
  await late(D, K, 6000);
  await D.evaluate(id => HOST.collab.follow(id), AID);
  const dReady = await ready(D, K, 90000);
  await sleep(1500);
  const p2 = await playV(A), want = p2 ? (await A.evaluate(() => HOST.collab.now()) - p2.at) / 1000 : -1, dc = await clockOf(D);
  check('hold: a page whose copy loads later than the start joins at the room\'s time (not from 0)', dReady && !!p2 && p2.playing && dc[1] && dc[2] > 3 && Math.abs(dc[2] - want) < 2.5,
    JSON.stringify({ dReady, p2, want, dc }));
  // the timeout, shortened on every page: a pick whose copy never loads on the presser starts after about 4 s, by the presser
  for (const p of [A, B, D, H]) await p.evaluate(() => HOST.collab.holdMs(4000, 1500));
  await late(H, K2, 120000);
  await H.evaluate(k => HOST.go(k), K2);
  const p3 = await until(A, ([id, k]) => (HOST.collab.station(id) || {}).story === k, [AID, K2], 8000) ? await playV(A) : null;
  const run3 = await until(A, id => { const v = HOST.collab.val('st.' + id + '.play'); return !!v && v.playing === true; }, AID, 15000);
  const p4 = await playV(A), why3 = await H.evaluate(() => { const e = window.__collabLog.filter(x => x.ev === 'clock held: start').pop(); return e ? e.why : ''; });
  const ms3 = p3 && p3.hold && p4 ? p4.at - p3.hold.at : null;
  check('hold: a pick whose copy never loads on the presser is not held for ever: the presser starts it at the timeout (4 s here, 30 s in a room)',
    !!p3 && !!p3.hold && p3.hold.by === hId && run3 && why3 === 'time' && ms3 >= 3800 && ms3 < 9000, JSON.stringify({ p3, p4, why3, ms3 }));
  // a hold whose presser is gone: started once, by the first of the others by id, after the timeout and its turn
  const gone = 'zz' + Math.random().toString(36).slice(2, 7), t5 = await A.evaluate(() => Math.round(HOST.collab.now()));
  const n0 = await Promise.all([A, B, D, H].map(p => p.evaluate(() => window.__collabLog.filter(e => e.ev === 'clock held: start').length)));
  await A.evaluate(([id, g, t]) => HOST.collab.publish([['st.' + id + '.play', { mode: 'story', t: 0, playing: false, at: 0, hold: { by: g, at: t } }]]), [AID, gone, t5]);
  const run5 = await until(A, id => { const v = HOST.collab.val('st.' + id + '.play'); return !!v && v.playing === true; }, AID, 20000);
  await sleep(3500);
  const p5 = await playV(A), n1 = await Promise.all([A, B, D, H].map(p => p.evaluate(() => window.__collabLog.filter(e => e.ev === 'clock held: start').map(e => e.why))));
  const writes = n1.map((l, i) => l.slice(n0[i])), all5 = writes.flat(), ids = (await A.evaluate(() => HOST.collab.internals().members.map(m => m.id))).sort();
  const first = [aId, hId, ...(await Promise.all([B, D].map(p => p.evaluate(() => HOST.collab.id))))].sort()[0], who = [A, B, D, H][writes.findIndex(l => l.length)];
  const whoId = who ? await who.evaluate(() => HOST.collab.id) : '';
  check('hold: a hold whose presser has left is started once, by the first of the others by id, after the timeout and its turn (no write from the rest)',
    run5 && !!p5 && !p5.hold && all5.length === 1 && all5[0] === 'time, the presser silent' && whoId === first && p5.at - t5 >= 5200 && p5.at - t5 < 12000, JSON.stringify({ run5, p5, writes, ids, first, whoId, ms: p5 && p5.at - t5 }));
  await H.evaluate(() => window.__xr.end()).catch(() => {});
  for (const p of [A, B, D, H]) await p.context().close().catch(() => {});
}
// ------------------ a pick's clock held for the presser's copy, the studio at All stories (a room of its own) --
def('holdRound', { flag: 'hold', about: 'only a pick\'s clock held until the presser\'s copy has loaded, its timeout, and the Studio card at an All stories circle: holdRound, in a room of its own (main)', main: true, stories: false }, () => holdRound());
