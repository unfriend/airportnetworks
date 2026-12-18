// The room test's round recallRound (--recall): what it checks, docs/agents/testing.md ("Shared rooms").
import path from 'path';
import fs from 'fs';
import os from 'os';
import { check, def, open, port, ready, relayOff, relayOn, setPort, sleep, until, writer } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, xrInstall } from './kit.mjs';

// ---- Record every device and the hand logs (v330, FORMAT networks-72, --recall runs only this; the owner, 8 December 2026,
// after main v329 with several Quest 3 headsets in one room: "from what i see here its just stuck hands of headsets that are
// still in the room but noone is waering them or moving their controllers", then "add hand logs and a switch so that i can
// set logging for every device at once from the developer menu"). A relay of its own with --notes (its run logs in a folder
// of the system's temp), the main relay's port swapped for it meanwhile. A page in developer mode makes the room; a page not
// in developer mode and a pretend headset not in developer mode (AR, lined up, off its origin, two controllers: the right one
// still, the left one swaying) join; two people sent by raw sockets (presence 15 a second): one whose rays and grips never
// move, one whose rays and grips sway. The page switches Record every device on from its Shared dialog (the row only in
// developer mode; the other page has none and is refused); every device starts a run log marked the room's (notes.js loaded
// by the switch on the two without developer mode); the headset's log gets 'hands sent' (its two controllers: tracked, in the
// presences, the still one's ray moved under 1 mm, the swaying one's over 2 cm) and 'people drawn' (the still person's hand:
// its still age grows from line to line and its fade k falls to 0; the moving one's k 1 and its moves over 2 cm); a page joining
// while it is on starts recording; with the cap shortened to 4 s its run ends by itself and is not started again; a page whose
// relay answers 401 (no password) leaves while it records: its run ends and is kept on the device; joined again, a new run
// begins and the old one stays kept, and reaches the relay first once the relay takes logs; switched off, every device ends
// its run and the relay has them all, why room, ended, the headset's with its hand lines, the last parts staggered by the
// place in the members list (2 s a place here); the headset's Debug tab in developer mode has Record every device beside Record a run and fits its canvas
async function recallRound() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'collab-recall-'));
  const RL = await relayOn(['--static', '.', '--notes', dir, '--quiet']), port0 = port;
  setPort(RL.port);
  const pages = [], all = [];
  let pump = null;
  try {
    const A = await open('#stories'); pages.push(A);
    await A.evaluate(() => HOST.dev.set(true));
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open', null, 10000);
    const rc = await A.evaluate(() => HOST.collab.code), aId = await A.evaluate(() => HOST.collab.id);
    await A.evaluate(k => HOST.collab.add(k, { x: 0.5, z: 1, yaw: 0 }), 'qubits');
    await until(A, () => HOST.collab.stations().length === 1 && !HOST.collab.internals().pending.size, null, 5000);
    const B = await open('#s=' + rc, { width: 320, height: 200 }); pages.push(B);
    await until(B, () => HOST.collab.status === 'open' && HOST.collab.internals().welcomed, null, 20000);
    const H = await open('#s=' + rc, { width: 320, height: 200 }); pages.push(H);
    await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
    await ready(H, 'airports', 150000);
    await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
    await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
    await H.evaluate(() => { HOST.room.sharedAlign(true); HOST.collab.dialog(false); HOST.collab.seeAll(false); });
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0.7] });
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 400);
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    const al = await alignedAll([H]);
    const dev0 = await Promise.all([B, H].map(p => p.evaluate(() => HOST.dev.on())));
    check('recall: a page in developer mode made the room; a page and a pretend headset (AR, lined up, off its origin) not in developer mode joined', al.every(Boolean) && dev0.every(d => !d), JSON.stringify({ al, dev0 }));
    // v332: a name nobody picked (ownName '') that someone in the room longer already has gives way to one free in the room
    const nA = await A.evaluate(() => HOST.collab.name);
    await B.evaluate(n => HOST.collab.nameAs(n), nA);
    await until(B, n => HOST.collab.name !== n && HOST.collab.members.filter(x => x.name === HOST.collab.name).length === 1, nA, 5000);
    const nm = await Promise.all([A, B].map(p => p.evaluate(() => ({ name: HOST.collab.name, own: localStorage.getItem('collabName') }))));
    check('recall: a name nobody picked that someone in the room longer has gives way to one free in the room (v332); the one longer in the room keeps it',
      nm[0].name === nA && nm[1].name !== nA && !nm[1].own && /^[A-Z][a-z]+$/.test(nm[1].name), JSON.stringify({ nA, nm }));
    // v334: with all forty names in the room, a free one has three digits after it
    const fn = await A.evaluate(() => { const names = [...new Set(Array.from({ length: 400 }, () => HOST.collab.freeName([])))]; return { n: names.length, full: HOST.collab.freeName(names), one: HOST.collab.freeName(names.slice(1)), gone: names[0] }; });
    check('recall: forty names, each plain while one is free; with all forty in the room a free name has three digits after it (v334)',
      fn.n === 40 && /^[A-Z][a-z]+\d{3}$/.test(fn.full) && fn.one === fn.gone, JSON.stringify(fn));
    // two people by raw sockets: still (rays and grips never move) and moving (both sway 8 cm at 0.7 Hz)
    const mk = (name, x, z, still) => ({ W: writer(rc, name + Math.random().toString(36).slice(2, 7)), x, z, still });
    const P1 = mk('still', 1.5, -0.1, true), P2 = mk('moving', -0.5, -0.2, false);
    all.push(P1, P2);
    await Promise.all(all.map(p => p.W.open));
    const t0 = Date.now(), r = x => Math.round(x * 1000) / 1000;
    pump = setInterval(() => {
      const w = Date.now() - t0;
      for (const p of all) {
        const d = p.still ? 0 : 0.08 * Math.sin(w / 1000 * 2 * Math.PI * 0.7);
        p.W.fx('p.' + p.W.id, { st: '', head: [r(p.x), 1.6, r(p.z), 0, 0, 0, 1], hands: [[r(p.x - 0.25 + d), 1.1, r(p.z - 0.2), 0, 0, -1, 0], [r(p.x + 0.25), r(1.1 + d), r(p.z - 0.2), 0.6, 0, -0.8, 0]],
          g: [[r(p.x - 0.25 + d), 1.05, r(p.z - 0.15), 0, 0, 0, 1], [r(p.x + 0.25), r(1.05 + d), r(p.z - 0.15), 0, 0, 0, 1]], ts: Date.now() });
      }
    }, 66);
    // the headset's two controllers, aimed in its local space from its head: the right one (0) still, the left one (1)
    // swaying 6 cm at 0.5 Hz; frames for ms
    const handFrames = ms => H.evaluate(async ms => {
      const X = window.__xr, t0 = performance.now(), M4 = THREE.Matrix4;
      while (performance.now() - t0 < ms) {
        const hl = X.W.local.clone().invert().multiply(X.W.head), s = (performance.now() - t0) / 1000;
        X.aim(0, hl.clone().multiply(new M4().makeTranslation(0.2, -0.4, -0.3)));
        X.aim(1, hl.clone().multiply(new M4().makeTranslation(-0.2 + 0.06 * Math.sin(s * Math.PI), -0.4, -0.3)));
        X.step();
        await new Promise(r => setTimeout(r, 16));
      }
    }, ms);
    await handFrames(1500);
    // (the stagger 2 s a place in the members list on the first three, 1 s by default: each run takes it as it starts)
    for (const p of [A, B, H]) await p.evaluate(() => HOST.collab.recGap(2000));
    // on from the page's Shared dialog (developer mode); the other page has no row and is refused
    const on = await A.evaluate(() => { HOST.collab.dialog(true); const row = document.querySelector('#shared .sh-rec'), b = document.querySelector('[data-sh="recall"]');
      const shown = !!row && !row.hidden && getComputedStyle(row).display !== 'none', before = b && b.textContent; if (b) b.click(); return { shown, before, v: HOST.collab.rec() }; });
    await sleep(400);
    const onLabel = await A.evaluate(() => { const b = document.querySelector('[data-sh="recall"]'), t = b && b.textContent, say = (document.querySelector('.sh-recsay') || {}).textContent || ''; HOST.collab.dialog(false); return { t, say }; });
    const noRow = await B.evaluate(() => { HOST.collab.dialog(true); const row = document.querySelector('#shared .sh-rec'), out = { hidden: !row || getComputedStyle(row).display === 'none', set: HOST.collab.recSet(false) }; HOST.collab.dialog(false); return out; });
    check('recall: the Shared dialog\'s row (developer mode) switches Record every device on (the room\'s key rec, by this page); a page without developer mode has no row and is refused',
      on.shown && on.before === 'Record every device: off' && !!on.v && on.v.on === true && on.v.by === aId && onLabel.t === 'Record every device: on' && /every device in this room records/.test(onLabel.say) && noRow.hidden && noRow.set === false,
      JSON.stringify({ on, onLabel, noRow }));
    // every device records, the two without developer mode too (notes.js loaded by the switch); the hand lines every 3 s
    const recOn = p => until(p, () => !!(HOST.notes && HOST.notes.runState().on && HOST.notes.runState().rec), null, 15000);
    const ranB = await recOn(B), ranA = await recOn(A);
    const hr = H.evaluate(() => new Promise(res => { const t0 = performance.now(); (function go() { if (HOST.notes && HOST.notes.runState().on) { HOST.notes.runTest({ hands: 3000 }); res(true); } else if (performance.now() - t0 > 15000) res(false); else setTimeout(go, 100); })(); }));
    await handFrames(800);
    const ranH = await hr;
    await B.evaluate(() => HOST.notes && HOST.notes.runTest({ hands: 3000 }));
    const st = await Promise.all([A, B, H].map(p => p.evaluate(() => ({ dev: HOST.dev.on(), rs: HOST.notes ? HOST.notes.runState() : null, why: HOST.collab.recState().why }))));
    check('recall: every device in the room records a run log marked the room\'s (the page that switched it, the page and the headset without developer mode, notes.js loaded for them)',
      ranA && ranB && ranH && st.every(x => x.rs && x.rs.on && x.rs.rec && x.rs.rec.code === rc) && !st[1].dev && !st[2].dev, JSON.stringify(st));
    await handFrames(14000);
    const evs = await H.evaluate(() => HOST.notes.runRows().filter(r => !Array.isArray(r) && (r.ev === 'hands sent' || r.ev === 'people drawn')));
    const sent = evs.filter(e => e.ev === 'hands sent'), drawn = evs.filter(e => e.ev === 'people drawn');
    const kv = str => Object.fromEntries(String(str || '').split(' ').map(x => x.split('=')).filter(x => x.length === 2));
    const ls = sent[sent.length - 1] || {}, s1 = kv(ls.s1), s2 = kv(ls.s2);
    console.log('      hands sent: ' + JSON.stringify(ls));
    check('recall: the headset\'s log has \'hands sent\' every few seconds: visible, not worn (its head still), presences sent with hands; its right controller tracked, in the presences, its ray moved under 1 mm; the left one over 2 cm',
      sent.length >= 2 && ls.vis === 'visible' && ls.xr === 'ar' && ls.al === 1 && ls.worn === 0 && ls.pn > 10 && ls.ph > 10 && ls.n === 2 &&
      s1.h === 'R' && s1.k === 'ctrl' && s1.trk === '1' && s1.in === '1' && +s1.n > 10 && s1.why === '-' && +s1.mv < 1 && +s1.deg < 0.5 &&
      s2.h === 'L' && s2.in === '1' && +s2.mv > 20, JSON.stringify({ n: sent.length, ls }));
    const mOf = (e, W) => { for (const k of Object.keys(e)) if (/^m\d+$/.test(k) && e[k].includes('id=' + W.id.slice(0, 4))) return e[k]; return ''; };
    const hOf = (m, i) => { const x = new RegExp('h' + i + '=st:([^/]+)/aim:([^/]+)/k:([^/]+)/mv:([^/]+)/deg:(\\S+)').exec(m); return x ? { st: +x[1], aim: +x[2], k: +x[3], mv: +x[4], deg: +x[5] } : null; };
    const still = drawn.map(e => hOf(mOf(e, P1.W), 0)).filter(Boolean), mov = drawn.map(e => hOf(mOf(e, P2.W), 0)).filter(Boolean), last = drawn[drawn.length - 1] || {};
    console.log('      people drawn: ' + JSON.stringify(last));
    const grows = still.length >= 2 && still.every((h, i) => !i || h.st > still[i - 1].st);
    check('recall: the headset\'s log has \'people drawn\': the still person\'s hand, its still age growing line by line and its fade k falling to 0, moved 0 mm; the moving person\'s k 1, moved over 2 cm; heard, drawn, grips listed',
      drawn.length >= 2 && grows && still[0].k >= still[still.length - 1].k && still[still.length - 1].k === 0 && still[still.length - 1].mv === 0 &&
      mov.length >= 2 && mov.every(h => h.k === 1) && mov[mov.length - 1].mv > 20 && /drawn=1/.test(mOf(last, P2.W)) && /n=\d{2,}/.test(mOf(last, P2.W)) && /g=L:1:/.test(mOf(last, P1.W)) && last.n >= 2,
      JSON.stringify({ still, mov: mov.slice(-2), last }));
    const pd = await B.evaluate(() => HOST.notes.runRows().filter(r => !Array.isArray(r) && r.ev === 'people drawn').slice(-1)[0] || null);
    check('recall: the page\'s log has \'people drawn\' too (drawn=map: a page draws nobody in 3D), and no \'hands sent\' (no session)',
      !!pd && /drawn=map/.test(Object.values(pd).join(' ')) && !(await B.evaluate(() => HOST.notes.runRows().some(r => !Array.isArray(r) && r.ev === 'hands sent'))), JSON.stringify(pd));
    // a page joining while it is on records too; the cap shortened to 4 s ends its run by itself, not started again
    const D = await open('#s=' + rc, { width: 320, height: 200 }); pages.push(D);
    await until(D, () => HOST.collab.status === 'open' && HOST.collab.internals().welcomed, null, 20000);
    const ranD = await recOn(D);
    check('recall: a page that joins while it is on starts recording, the room\'s', ranD, JSON.stringify(await D.evaluate(() => HOST.notes && HOST.notes.runState())));
    await D.evaluate(() => HOST.notes.runTest({ recMax: 4000 }));
    const capped = await until(D, () => !HOST.notes.runState().on && HOST.notes.runState().ended && HOST.notes.runState().ended.rec, null, 10000);
    await sleep(2500);
    const capD = await D.evaluate(() => ({ rs: HOST.notes.runState(), log: window.__collabLog.filter(e => e.ev === 'run stopped').map(e => e.why) }));
    check('recall: with the cap shortened to 4 s (30 minutes by default) the page\'s run ends by itself and is not started again while the switch stays on',
      capped && !capD.rs.on && capD.log.some(w => /is the most the room's recording lasts/.test(w)), JSON.stringify(capD));
    // a page whose relay refuses its logs (401: a device without the password) leaves while it records: its run ends, kept
    // on the device, saying so; joined again while it is on, a new run begins and the old one stays kept; once the relay
    // takes them, the kept run reaches it first, ended, the room's
    const E = await open('#s=' + rc, { width: 320, height: 200 }); pages.push(E);
    await until(E, () => HOST.collab.status === 'open' && HOST.collab.internals().welcomed, null, 20000);
    const ranE = await recOn(E);
    const no401 = r => r.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'a password is needed' }) });
    await E.route('**/api/logs**', no401);
    await E.evaluate(() => HOST.notes.runTest({ part: 2000 }));
    const nE = await E.evaluate(() => HOST.notes.runState().nonce);
    await E.evaluate(() => HOST.collab.leave());
    const saidE = await until(E, () => window.__collabLog.some(e => e.ev === 'run log: the room\'s sent'), null, 45000);
    const leftE = await E.evaluate(() => ({ stop: window.__collabLog.filter(e => e.ev === 'run stopped').map(e => e.why), said: window.__collabLog.filter(e => e.ev === 'run log: the room\'s sent'), rs: HOST.notes.runState() }));
    check('recall: a device whose relay refuses its logs (401) leaves the room while it records: its run ends (this device left the room) and is kept on the device, not sent',
      ranE && saidE && leftE.stop.includes('this device left the room') && leftE.said.length === 1 && leftE.said[0].sent === false && /401/.test(leftE.said[0].err) && !leftE.rs.on && leftE.rs.queued > 0, JSON.stringify(leftE));
    await E.evaluate(c => HOST.collab.join(c), rc);
    const backE = await until(E, () => HOST.collab.status === 'open' && HOST.collab.internals().welcomed && HOST.notes.runState().on, null, 20000);
    const kE = await E.evaluate(() => HOST.notes.runState());
    await E.unroute('**/api/logs**', no401);
    let gotE = null;
    for (let i = 0; i < 60 && !gotE; i++) { await sleep(500); gotE = ((await (await fetch(`http://127.0.0.1:${RL.port}/api/logs`)).json()).logs || []).find(g => g.nonce === nE && g.ended) || null; }
    await until(E, () => HOST.notes.runState().kept === 0, null, 5000);
    const kE2 = await E.evaluate(() => HOST.notes.runState());
    check('recall: joined again while it is on, the device records again (a new run) and keeps the old one; once the relay takes logs the kept run reaches it, ended, the room\'s, and nothing stays kept',
      backE && kE.on && kE.rec && kE.nonce !== nE && kE.kept === 1 && !!gotE && gotE.why === 'room' && !gotE.auto && kE2.kept === 0, JSON.stringify({ kE, gotE, kE2 }));
    // off from the page's dialog: every device ends its run; the relay has them all (each 2 s later by its place in the members list)
    const posABH = await Promise.all([A, B, H].map(p => p.evaluate(() => HOST.collab.recState().pos)));
    await A.evaluate(() => { HOST.collab.dialog(true); document.querySelector('[data-sh="recall"]').click(); HOST.collab.dialog(false); });
    const offAll = (await Promise.all([A, B, H].map(p => until(p, () => !HOST.notes.runState().on && HOST.notes.runState().ended && HOST.notes.runState().ended.rec, null, 10000)))).every(Boolean);
    await handFrames(500);
    const ids = await Promise.all([A, B, H, D].map(p => until(p, () => { const s = HOST.notes.runState(); return !!s.id && !s.queued; }, null, 30000).then(() => p.evaluate(() => HOST.notes.runState().id))));
    const L = await (await fetch(`http://127.0.0.1:${RL.port}/api/logs`)).json();
    const mine = (L.logs || []).filter(g => ids.includes(g.id));
    const hg = ids[2] ? await (await fetch(`http://127.0.0.1:${RL.port}/api/logs/${ids[2]}`)).json() : null;
    const hev = hg ? (hg.rows || []).filter(x => !Array.isArray(x)).map(x => x.ev) : [];
    check('recall: switched off, every device ends its run and the relay has all four, why room, ended, none auto; the headset\'s with its hand lines and the rec event',
      offAll && ids.every(Boolean) && mine.length === 4 && mine.every(g => g.why === 'room' && g.ended && !g.auto) && hev.includes('hands sent') && hev.includes('people drawn') && hev.includes('rec'),
      JSON.stringify({ offAll, ids, mine: mine.map(g => [g.id, g.why, g.ended, g.auto]), hev: [...new Set(hev)] }));
    // the stagger: each last part about 2 s a place later than the one before it in the members list (relay's upd, its arrival)
    const upd = ids.slice(0, 3).map(id => (mine.find(g => g.id === id) || {}).upd || 0), byPos = [0, 1, 2].sort((i, j) => posABH[i] - posABH[j]);
    const steps = byPos.slice(1).map((k, n) => ({ dpos: posABH[k] - posABH[byPos[n]], dt: upd[k] - upd[byPos[n]] }));
    check('recall: the last parts come staggered by the place in the members list (2 s a place here, 1 s by default): no two at once',
      new Set(posABH).size === 3 && upd.every(Boolean) && steps.every(x => x.dpos > 0 && x.dt >= x.dpos * 2000 - 800), JSON.stringify({ posABH, upd, steps }));
    // the headset's Debug tab in developer mode: Record every device beside Record a run, the tab within its canvas; its
    // press switches it on for the room again
    await H.evaluate(() => HOST.dev.set(true));
    const dbg = await H.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); X.step();
      const P = HOST.collab.overlay().panel, rr = HOST.collab.menuFind('recall'), rl = HOST.collab.menuFind('runlog'), bn = HOST.collab.menuFind('bench'), pr = HOST.collab.menuFind('perfrun'), l1 = rr && rr.label;
      const row = !!(rr && rl && Math.abs(rr.y - rl.y) < 1), row3 = !!(bn && pr && Math.abs(bn.y - pr.y) < 1);
      if (rr && rr.fn) rr.fn(); X.step(); X.step();
      const r2 = HOST.collab.menuFind('recall');
      return { l1, l2: r2 && r2.label, row, row3, need: HOST.collab.overlay().panel.need, h: P.h, tall: window.__collabLog.filter(e => e.ev === 'menu too tall').map(e => e.tab + ' ' + e.y) }; });
    const on2 = await until(A, () => !!HOST.collab.rec(), null, 5000);
    console.log(`note: the Debug tab here (a room, AR, developer mode) wants ${dbg.need} px of ${dbg.h}`);
    check('recall: the headset\'s Debug tab (developer mode) has Record every device beside Record a run (Bench mode beside Performance run and Hands-on test), says off, and its press puts it on for the room; the tab fits its canvas',
      dbg.l1 === 'Record every device: off' && dbg.l2 === 'Record every device: on' && dbg.row && dbg.row3 && on2 && dbg.need > 0 && dbg.need <= dbg.h && !dbg.tall.length, JSON.stringify({ dbg, on2 }));
    await A.evaluate(() => HOST.collab.recSet(false));
    await H.evaluate(() => window.__xr.end()).catch(() => {});
  } finally {
    if (pump) clearInterval(pump);
    for (const p of all) p.W.close();
    for (const p of pages) await p.context().close().catch(() => {});
    setPort(port0);
    await relayOff(RL);
  }
}
// ----------------------------- Record every device and the hand logs (a relay of its own with --notes) --
def('recallRound', { flag: 'recall', about: 'only Record every device and the hand logs (developer mode): recallRound, a relay of its own with --notes (main)', main: true, stories: false }, () => recallRound());
