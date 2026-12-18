// The room test's round hushRound (--hush): what it checks, docs/agents/testing.md ("Shared rooms").
import { check, def, open, ready, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, SHARED, frames, xrInstall } from './kit.mjs';

// The room's join and leave sounds (v329, FORMAT networks-71; the owner, 8 December 2026, headset Barbara: "Sometimes I hear
// a beep when I or someone else joins a new room, give me an option to turn off this beep per room"): a page in developer
// mode switches them off from the Shared dialog's row (the room's key hush); a page listening (its HOST.sfx.play wrapped)
// hears the join and leave notes before, none while they are off, and them again once a pretend headset in developer mode
// (in a session, off its origin) switches them on from its Debug tab's row, which fits its 1,920 px canvas with it. A page
// without developer mode has no row and is refused
async function hushRound() {
  const A = await open('#stories');
  await A.evaluate(() => HOST.dev.set(true));
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  const B = await open('#s=' + rc, { width: 320, height: 200 });
  await until(B, () => HOST.collab.status === 'open' && HOST.collab.internals().welcomed, null, 20000);
  // (every sound B's shell asks for, by name: shared.js plays through HOST.sfx.play)
  await B.evaluate(() => { const f = HOST.sfx.play; window.__played = []; HOST.sfx.play = function (n, o) { window.__played.push(n); return f.call(this, n, o); }; });
  const heard = () => B.evaluate(() => window.__played.filter(n => n === 'join' || n === 'leave'));
  const comeAndGo = async () => {
    await B.evaluate(() => { window.__played = []; });
    const n0 = await B.evaluate(() => HOST.collab.internals().members.length);
    const V = await open('#s=' + rc, { width: 320, height: 200 });
    await until(B, n => HOST.collab.internals().members.length > n, n0, 20000);
    await sleep(2200);   // (the join note comes a second after the member list, so its presence can say where they stand)
    await V.context().close().catch(() => {});
    await until(B, n => HOST.collab.internals().members.length <= n, n0, 20000);
    await sleep(1200);
    return heard();
  };
  const h0 = await comeAndGo();
  check('hush: with the room\'s join and leave sounds on (the default), a page hears the notes for someone joining and leaving', h0.includes('join') && h0.includes('leave'), JSON.stringify(h0));
  // off from the dialog's row (developer mode); a page without developer mode has no row and is refused
  const off = await A.evaluate(() => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-hush'), b = document.querySelector('[data-sh="hush"]');
    const shown = !!r && !r.hidden && getComputedStyle(r).display !== 'none', before = b && b.textContent; if (b) b.click(); const v = HOST.collab.hush();
    return { shown, before, v }; });
  await sleep(400);
  const offLabel = await A.evaluate(() => { const b = document.querySelector('[data-sh="hush"]'), t = b && b.textContent; HOST.collab.dialog(false); return t; });
  const bOff = await until(B, () => HOST.collab.hushed(), null, 5000);
  const noRow = await B.evaluate(() => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-hush'), out = { hidden: !r || getComputedStyle(r).display === 'none', set: HOST.collab.hushSet(false) }; HOST.collab.dialog(false); return out; });
  check('hush: the Shared dialog\'s row (developer mode) switches them off for the room (its key hush on, by this page); a page without developer mode has no row and is refused',
    off.shown && off.before === 'Join and leave sounds: on' && !!off.v && off.v.on === true && offLabel === 'Join and leave sounds: off' && bOff && noRow.hidden && noRow.set === false, JSON.stringify({ off, offLabel, bOff, noRow }));
  const h1 = await comeAndGo();
  const lg = await B.evaluate(() => window.__collabLog.filter(e => e.ev === 'join and leave sounds: off').length);
  check('hush: while they are off, the page plays no note for someone joining or leaving', !h1.length && lg >= 1, JSON.stringify({ h1, lg }));
  // on again from a pretend headset's Debug tab (developer mode, in a session): its row beside Defaults on joining, the tab
  // within its canvas
  const H = await open('#s=' + rc, { width: 320, height: 200 });
  await until(H, () => HOST.collab.status === 'open', null, 20000);
  await ready(H, 'airports', 150000);
  await xrInstall(H, { mode: 'immersive-vr', features: ['local-floor'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0.4, 1.6, -0.3, 0.7] });
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  await H.evaluate(() => HOST.dev.set(true));
  await B.evaluate(() => { window.__played = []; });
  const dbg = await H.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); X.step();
    const P = HOST.collab.overlay().panel, ids = HOST.collab.menuIds(), r = HOST.collab.menuFind('hush'), l1 = r && r.label, fj = HOST.collab.menuFind('freshjoin');
    const row = !!(r && fj && Math.abs(r.y - fj.y) < 1);
    if (r && r.fn) r.fn(); X.step(); X.step();
    const r2 = HOST.collab.menuFind('hush'), l2 = r2 && r2.label, need = HOST.collab.overlay().panel.need;
    return { l1, l2, row, has: ids.includes('hush'), need, h: P.h, tall: window.__collabLog.filter(e => e.ev === 'menu too tall').map(e => e.tab + ' ' + e.y) }; });
  const on = await until(A, () => !HOST.collab.hush(), null, 5000) && await until(B, () => !HOST.collab.hushed(), null, 5000);
  console.log(`note: the Debug tab here (a room, VR, developer mode) wants ${dbg.need} px of ${dbg.h}`);
  check('hush: a pretend headset\'s Debug tab (developer mode) has Join and leave sounds beside Defaults on joining, says off, and its press puts them on again for the room; the tab fits its canvas',
    dbg.has && dbg.l1 === 'Join and leave sounds: off' && dbg.l2 === 'Join and leave sounds: on' && dbg.row && on && dbg.need > 0 && dbg.need <= dbg.h && !dbg.tall.length, JSON.stringify({ dbg, on }));
  const h2 = await comeAndGo();
  check('hush: on again, the page hears the notes for someone joining and leaving', h2.includes('join') && h2.includes('leave'), JSON.stringify(h2));
  await H.evaluate(() => window.__xr.end()).catch(() => {});
  for (const p of [A, B, H]) await p.context().close().catch(() => {});
}
// --------------------------------------- the room's join and leave sounds (a room of its own) --
def('hushRound', { flag: 'hush', about: 'only the room\'s join and leave sounds on and off (developer mode): hushRound, in a room of its own (main)', main: true, stories: false }, () => hushRound());
