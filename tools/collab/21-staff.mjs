// --staff only a headset asked from the laptop (staffRound, also in the main run after the guide round: a room of its own
// with three pretend AR headsets lined up from two spots and two pages, one in developer mode): Ask to check, the check by
// eye with the staff's why, Yes on the page; one ask in 10 s; Re-align asked first, Later and Re-align; Ask the unchecked
// one a second, never a headset not lined up or one that said Later a moment ago; a question that waited too long
// dropped; bench mode, a page and a headset outside its session ignoring it; two pages asking one headset; the distance
// from another's calibration; an older app's row as before; with --shots staff-*.png);
import path from 'path';
import fs from 'fs';
import { check, def, open, ready, shots, sleep, until } from './head.mjs';
import { PICK_STORY } from './stories.mjs';
import { FLOOR, LOCAL, SHARED, TIP, frames, framesUntil, xrInstall } from './kit.mjs';

// ---- asked from the laptop (L1, 8 December 2026; --staff runs only this, a room of its own, about 40 s): a page in
// developer mode asks a pretend AR headset from its row in Setting up a room to check by eye, or to line up again. Three
// pretend headsets (each off its origin, as every pretend headset), the first calibrated on two spots, the others lined up
// through the shared space from them, the startup flow's opening by itself off (a staff ask shows whatever it says); a page
// without developer mode beside it. The developer-mode page's buttons, none on the other page; Ask to check (a press on its
// button) shows the check by eye with the staff's why, Yes reaching the page's row; a second ask within 10 s ignored by the
// headset, the page's buttons greyed meanwhile; Re-align asks first: Later answers later and re-aligns nothing, Re-align
// re-aligns and then asks by eye, its Yes the answer; Ask the unchecked skips the checked headset, one ask a second; a
// question that cannot show (the menu open) dropped after its wait and said so; a headset in bench mode ignores an ask; a
// headset in VR gets its room setup guide (at Check) instead of the check by eye; a headset whose presence has none of the
// new fields (an older app) reads as before, with no buttons. dir: pictures (staff-*.png: the two questions, the laptop's list)
async function staffRound(dir) {
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(k => HOST.collab.add(k, { x: 5, z: -5, yaw: 0 }), PICK_STORY);   // (a station far off: no menu opening by itself)
  await A.evaluate(() => HOST.dev.set(true));
  const B = await open('#s=' + rc), hs = [];
  for (let i = 0; i < 3; i++) hs.push(await open('#s=' + rc, { width: 320, height: 200 }));
  const [H1, H2, H3] = hs, NM = ['Ash', 'Birch', 'Cedar'];
  // (every headset's frames run by themselves from the setup on, so its presence stays fresh on the pages; a wait on a headset
  // is a wait for a condition there, never frames of its own)
  const bg = ms => Promise.all(hs.map(H => H.evaluate(async ms => { window.__go = true; const t0 = performance.now(); while (window.__go && performance.now() - t0 < ms) { window.__xr.step(); await new Promise(r => setTimeout(r, 16)); } }, ms).catch(() => {})));
  let going = null;
  const extra = [];
  try {
    for (const P of [B, ...hs]) await until(P, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000);
    for (const H of hs) await ready(H, 'airports');
    for (let i = 0; i < 3; i++) await hs[i].evaluate(n => HOST.collab.me({ name: n }), NM[i]);
    const ids = await Promise.all(hs.map(H => H.evaluate(() => HOST.collab.id)));
    if (dir) fs.mkdirSync(dir, { recursive: true });
    const xr = (H, head) => xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head });
    const inSpace = H => H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'G1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    const stepUntil = async (H, fn, arg, ms) => { const t0 = Date.now(); for (;;) { await frames(H, 300); if (await H.evaluate(fn, arg)) return true; if (Date.now() - t0 > ms) return false; } };
    const touch = async (H, p) => {   // (the controller's tip held still on p, then the trigger)
      await H.evaluate(p => window.__xr.ctrl(0, p, [0, -1, 0]), p); await frames(H, 650);
      await H.evaluate(() => HOST.cur.peek('XR.ctrls[0].wantPress = true')); await frames(H, 150);
    };
    const ST = H => H.evaluate(() => Object.assign(HOST.collab.staff(), { eye: HOST.collab.eye(), vis: HOST.collab.overlay().eye.mesh.visible, regions: HOST.collab.overlay().eye.regions.map(r => r.id),
      menu: HOST.collab.menu, realigns: window.__collabLog.filter(e => e.ev === 'realign').length, again: !!HOST.room.internals().again,
      log: window.__collabLog.filter(e => /^asked|^eye|^realign/.test(e.ev)).slice(-6).map(e => e.ev + (e.why ? ' ' + e.why : '') + (e.a ? ' ' + e.a : '')) }));
    // a press on the panel's button by the ray, as a person's trigger does (the check by eye's panel: both questions)
    const press = (H, id) => H.evaluate(async id => {
      const X = window.__xr, V = THREE.Vector3, S = HOST.collab.overlay().eye, r = S.regions.find(q => q.id === id);
      if (!r || !S.mesh.visible) return 'no ' + id;
      const p = S.mesh.localToWorld(new V(((r.x + r.w / 2) / S.w - 0.5) * S.mw, (0.5 - (r.y + r.h / 2) / S.h) * S.mw * S.h / S.w, 0));
      const head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()), o = head.clone().add(new V(0.1, -0.25, 0));
      X.aim(0, new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), p.clone().sub(o).normalize()), new V(1, 1, 1)));
      X.step(); X.step();
      const h = HOST.collab.internals().hov.get(0);
      if (!h || h.target.kind !== 'eye') return 'pointed at ' + JSON.stringify(h && h.target);
      HOST.cur.peek('XR.ctrls')[0].wantPress = true;
      for (let k = 0; k < 6; k++) { X.step(); await new Promise(res => setTimeout(res, 30)); }
      X.ctrl(0, null); X.step();
      return 'pressed';
    }, id);
    // a page's list: each row's name, words and buttons (a greyed one with -)
    const rows = P => P.evaluate(() => [...document.querySelectorAll('#shared .sh-lu li')].map(l => ({ name: (l.querySelector('b') || {}).textContent || '', cls: l.className,
      text: (l.querySelector('span') || {}).textContent || '', btns: [...l.querySelectorAll('button')].map(b => b.dataset.sh.split(':')[0] + (b.disabled ? '-' : '')) })));
    // the row of the headset named nm on page P says re
    const says = (P, nm, re, ms) => until(P, ([nm, re]) => { const l = [...document.querySelectorAll('#shared .sh-lu li')].find(q => (q.querySelector('b') || {}).textContent === nm);
      return !!l && new RegExp(re).test(l.querySelector('span').textContent); }, [nm, re.source], ms || 15000);
    const pic = async (H, file) => {
      if (!dir) return;
      const u = await H.evaluate(() => { const S = HOST.collab.overlay().eye, c = document.createElement('canvas'); c.width = S.w; c.height = S.vis || S.h; c.getContext('2d').drawImage(S.cv, 0, 0); return c.toDataURL('image/png'); });
      fs.writeFileSync(path.join(dir, file), Buffer.from(u.split(',')[1], 'base64'));
    };
    // the first headset: the room's origin through the shared space, then calibrated on two spots (they set the room)
    const SA = [1.0, TIP, -0.8], SB = [2.8, TIP, -0.2];
    await xr(H1, [0, 1.6, 0, 0]);
    await H1.evaluate(() => window.__xr.begin());
    await frames(H1, 300);
    await inSpace(H1);
    const o1 = await stepUntil(H1, () => HOST.room.src === 'shared' && HOST.room.aligned, null, 20000);
    await H1.evaluate(() => HOST.room.calibrate(''));
    await touch(H1, SA); await touch(H1, SB);
    await H1.evaluate(() => window.__xr.ctrl(0, null));
    const c1 = await stepUntil(H1, () => HOST.room.src === 'marks' && HOST.collab.eye().can, null, 10000);
    // the second and the third: lined up through the shared space from those spots
    await xr(H2, [0.6, 1.6, 0.4, 0.3]); await H2.evaluate(() => window.__xr.begin()); await frames(H2, 300); await inSpace(H2);
    await xr(H3, [-0.5, 1.6, 0.9, -0.4]); await H3.evaluate(() => window.__xr.begin()); await frames(H3, 300); await inSpace(H3);
    going = bg(900000);
    const ad = await until(H2, () => HOST.room.src === 'adopted' && HOST.collab.eye().can, null, 30000) && await until(H3, () => HOST.room.src === 'adopted' && HOST.collab.eye().can, null, 20000);
    const sh0 = await Promise.all(hs.map(ST));
    check('staff: three pretend AR headsets, the first calibrated on two spots, the others lined up through the shared space from them; none shows the check by eye by itself (its opening off here)',
      o1 && c1 && ad && sh0.every(s => !s.vis && !s.eye.shown && !s.cur), JSON.stringify({ o1, c1, ad, sh0 }));
    // the developer-mode page's list: each headset with Ask to check and Re-align, and Ask the unchecked under it; the page
    // without developer mode: the same rows, no buttons
    await A.evaluate(() => HOST.collab.dialog(true)); await B.evaluate(() => HOST.collab.dialog(true));
    const bt = await until(A, () => [...document.querySelectorAll('#shared .sh-lu li')].filter(l => l.querySelector('[data-sh^="lask:"]') && l.querySelector('[data-sh^="lre:"]')).length === 3 &&
      !!document.querySelector('#shared .sh-lu [data-sh="lunchk"]'), null, 20000);
    const lb = await until(B, () => [...document.querySelectorAll('#shared .sh-lu li')].filter(l => l.querySelector('b') && /lined up|room ready/.test(l.textContent)).length === 3, null, 15000);
    const ra = await rows(A), rb = await rows(B), bNo = await B.evaluate(id => HOST.collab.askSend(id, 'check', true), ids[1]);
    check('staff: the developer-mode page lists each headset with Ask to check and Re-align, and Ask the unchecked under the list; the page without developer mode lists them with no buttons, and cannot ask',
      bt && lb && NM.every(n => { const r = ra.find(q => q.name === n); return r && r.btns.join() === 'lask,lre'; }) && ra.some(r => r.btns.includes('lunchk')) && rb.every(r => !r.btns.length) && !bNo,
      JSON.stringify({ bt, lb, ra, rb, bNo }));
    // Ask to check, pressed on the second headset's row: the check by eye with the staff's why; a second ask (Re-align, sent
    // straight on the socket, past the page's own 10 s) is ignored by the headset (one in 10 s); the page's buttons greyed
    await A.click(`#shared [data-sh="lask:${ids[1]}"]`);
    const thr = await A.evaluate(id => [HOST.collab.askSend(id, 'realign'), HOST.collab.internals().ws.send(JSON.stringify({ t: 'fx', k: 'q.ask', v: { to: id, how: 'realign', n: 1, at: HOST.collab.now() } }))], ids[1]);
    const q1 = await until(H2, () => HOST.collab.eye().shown && HOST.collab.overlay().eye.mesh.visible && HOST.collab.overlay().eye.mode === 'eye', null, 15000), s1 = await ST(H2);
    await pic(H2, 'staff-1-check.png');
    const grey = await until(A, id => { const b = [...document.querySelectorAll('#shared .sh-lu button')].filter(q => q.dataset.sh.endsWith(':' + id)); return b.length === 2 && b.every(q => q.disabled); }, ids[1], 3000);
    const tooSoon = await until(H2, () => window.__collabLog.some(e => e.ev === 'asked: too soon' && e.how === 'realign'), null, 3000);
    check('staff: Ask to check shows the check by eye on that headset with the staff\'s why (The room\'s staff asked you to check); a second ask within 10 s is ignored there, and the page greys its buttons for 10 s',
      q1 && s1.eye.why === 'staff' && s1.cur && s1.cur.how === 'check' && s1.cur.q === 'eye' && s1.regions.includes('eye:yes') && thr[0] === false && tooSoon && grey,
      JSON.stringify({ q1, s1, thr, tooSoon, grey }));
    const w1 = await says(A, NM[1], /asked \d+ s ago, no answer yet/);
    const y1 = await press(H2, 'eye:yes'), s1y = await ST(H2);
    const a1 = await says(A, NM[1], /checked by eye\).*asked: checked by eye/);
    check('staff: the page\'s row says asked, no answer yet; Yes on the headset reaches it (asked: checked by eye)',
      w1 && y1 === 'pressed' && s1y.last && s1y.last.a === 'yes' && !s1y.cur && a1, JSON.stringify({ w1, y1, s1y, rows: await rows(A) }));
    // Re-align: asked first; Later answers later and re-aligns nothing
    for (const H of hs) await H.evaluate(() => HOST.collab.askTimes({ gap: 1500 }));
    await A.evaluate(() => HOST.collab.askTimes({ every: 1500 }));
    await sleep(1600);
    await A.click(`#shared [data-sh="lre:${ids[1]}"]`);
    const q2 = await until(H2, () => HOST.collab.staff().shown && HOST.collab.overlay().eye.mesh.visible && HOST.collab.overlay().eye.mode === 'staff', null, 15000), s2 = await ST(H2);
    await pic(H2, 'staff-2-realign.png');
    const l2 = await press(H2, 'eye:later'), s2l = await ST(H2);
    const a2 = await says(A, NM[1], /asked: later/);
    check('staff: Re-align asks the wearer first (Re-align, Later), re-aligning nothing by itself; Later answers later on the page and re-aligns nothing',
      q2 && s2.cur && s2.cur.how === 'realign' && !s2.eye.shown && s2.regions.join() === 'eye:realign,eye:later' && s2.realigns === s1y.realigns && l2 === 'pressed' && s2l.last && s2l.last.a === 'later' &&
        !s2l.cur && !s2l.vis && s2l.realigns === s1y.realigns && !s2l.again && a2, JSON.stringify({ q2, s2, l2, s2l, a2, rows: await rows(A) }));
    // Re-align again, pressed: it re-aligns, then asks by eye (as the menu's Re-align does), and that Yes is the answer
    await H2.evaluate(() => { HOST.collab.autoGuide(true); HOST.collab.eyeTimes({ quiet: 500, most: 3000 }); });   // (the check by eye after a re-align shows as it would at an event)
    await sleep(1600);
    await A.click(`#shared [data-sh="lre:${ids[1]}"]`);
    const q3 = await until(H2, () => HOST.collab.staff().shown && HOST.collab.overlay().eye.mesh.visible, null, 15000);
    const r3p = await press(H2, 'eye:realign'), s3 = await ST(H2);
    const e3 = await until(H2, () => HOST.collab.eye().shown && HOST.collab.overlay().eye.mesh.visible, null, 30000), s3e = await ST(H2);
    const y3 = await press(H2, 'eye:yes'), s3y = await ST(H2);
    const a3 = await says(A, NM[1], /asked: checked by eye/);
    check('staff: Re-align pressed re-aligns the headset, then the check by eye asks (Re-aligned), and its Yes is the answer on the page',
      q3 && r3p === 'pressed' && s3.realigns === s2l.realigns + 1 && s3.last && s3.last.a === 'realigned' && s3.follow === s3.last.n && e3 && /^(realign|frame)$/.test(s3e.eye.why) && y3 === 'pressed' &&
        s3y.last.a === 'yes' && !s3y.follow && a3, JSON.stringify({ q3, r3p, s3, e3, s3e, y3, s3y, a3 }));
    // Ask the unchecked: the first and the third (nothing checked this session), never the second (checked by eye), one a second
    const uq = await until(A, () => HOST.collab.asks().unchecked.length === 2, null, 10000);
    const u0 = await A.evaluate(() => HOST.collab.asks().unchecked), t0 = await A.evaluate(() => performance.now());
    await A.click('#shared [data-sh="lunchk"]');
    const un = await until(A, t0 => HOST.collab.asks().sent.filter(s => s.t >= t0).length >= 2, t0, 10000);
    await sleep(1500);   // (a moment more: nothing else is sent)
    const sent = (await A.evaluate(() => HOST.collab.asks().sent)).filter(s => s.t >= t0);
    const u1 = await until(H1, () => HOST.collab.eye().shown && HOST.collab.eye().why === 'staff', null, 15000), u3 = await until(H3, () => HOST.collab.eye().shown && HOST.collab.eye().why === 'staff', null, 15000);
    check('staff: Ask the unchecked asks the first and the third headset to check by eye, never the second (checked), one ask at least 900 ms after the other',
      uq && un && u0.length === 2 && u0.includes(ids[0]) && u0.includes(ids[2]) && sent.length === 2 && sent.every(s => s.how === 'check') && sent.map(s => s.to).sort().join() === [ids[0], ids[2]].sort().join() &&
        sent[1].t - sent[0].t >= 900 && u1 && u3, JSON.stringify({ uq, un, u0, sent, u1, u3 }));
    const y4 = await press(H1, 'eye:yes'), n4 = await press(H3, 'eye:no');
    const a4 = await says(A, NM[0], /asked: checked by eye/) && await says(A, NM[2], /asked: its crosses off the spots, by eye/);
    const warn4 = await A.evaluate(nm => { const l = [...document.querySelectorAll('#shared .sh-lu li')].find(q => (q.querySelector('b') || {}).textContent === nm); return !!(l && l.querySelector('.sh-ask.warn')); }, NM[2]);
    check('staff: Yes and No reach the page\'s rows (asked: checked by eye; asked: its crosses off the spots, by eye, in amber)',
      y4 === 'pressed' && n4 === 'pressed' && a4 && warn4, JSON.stringify({ y4, n4, a4, warn4, rows: await rows(A) }));
    // a question that cannot show (the third's menu open) waits unseen, then is dropped and said so
    await H3.evaluate(() => { HOST.collab.askTimes({ wait: 3000 }); HOST.collab.panelOpen(true); });
    await sleep(1600);
    await A.evaluate(id => HOST.collab.askSend(id, 'realign', true), ids[2]);
    const w5 = await until(H3, () => !!HOST.collab.staff().cur, null, 5000), s5w = await ST(H3);
    const d5 = await until(H3, () => { const s = HOST.collab.staff(); return !s.cur && !!s.last && s.last.a === 'dropped'; }, null, 10000), s5 = await ST(H3);
    const a5 = await says(A, NM[2], /could not ask/);
    check('staff: a question that cannot show (the menu open) waits unseen, then is dropped after its wait (shortened to 3 s here), and the page says could not ask',
      w5 && s5w.menu && !s5w.shown && !s5w.vis && d5 && s5.last.w === 'waited' && a5, JSON.stringify({ w5, s5w, d5, s5, a5 }));
    await H3.evaluate(() => HOST.collab.panelOpen(false));
    // a headset in bench mode (here: bench mode coming on, HOST.benchSoon) ignores an ask; the page says no answer yet
    await H3.evaluate(() => { HOST.benchSoon = true; });
    await sleep(1600);
    await A.evaluate(id => HOST.collab.askSend(id, 'check', true), ids[2]);
    const b6 = await until(H3, () => window.__collabLog.some(e => e.ev === 'asked: not here' && e.why === 'bench mode'), null, 8000), s6 = await ST(H3);
    const a6 = await says(A, NM[2], /asked \d+ s ago, no answer yet/);
    await H3.evaluate(() => { HOST.benchSoon = false; });
    check('staff: a headset in bench mode ignores an ask (nothing asked there), and the page says asked, no answer yet', b6 && !s6.cur && !s6.eye.shown && !s6.vis && a6, JSON.stringify({ b6, s6, a6 }));
    if (dir) {
      await A.setViewportSize({ width: 820, height: 800 });
      await sleep(1000);
      const clip = await A.evaluate(() => { const ul = document.querySelector('#shared .sh-lu'), box = document.querySelector('#shared .box'); box.scrollTop += ul.getBoundingClientRect().top - box.getBoundingClientRect().top - 60;
        const a = ul.getBoundingClientRect(); return { x: Math.max(0, a.left - 8), y: Math.max(0, a.top - 40), width: a.width + 16, height: Math.min(780, a.height + 48) }; });
      await A.screenshot({ path: path.join(dir, 'staff-3-laptop.png'), clip });
    }
    // a headset in VR (in this room): no crosses to check by eye, so Ask to check opens its room setup guide with a note why,
    // at Check (lined up by the room's spots: as the startup flow goes on there), and the page says so
    const H4 = await open('#s=' + rc, { width: 320, height: 200 });
    extra.push(H4);
    await until(H4, () => HOST.collab.status === 'open', null, 20000);
    await ready(H4, 'airports');
    await H4.evaluate(() => HOST.collab.me({ name: 'Dune' }));
    const id4 = await H4.evaluate(() => HOST.collab.id);
    await xrInstall(H4, { mode: 'immersive-vr', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-1.2, 1.6, -0.6, 2.2] });
    await H4.evaluate(() => { window.__xr.begin(); HOST.collab.setHere(true); });
    await frames(H4, 300); await inSpace(H4);
    const v7 = await stepUntil(H4, () => HOST.room.aligned && !HOST.collab.eye().can && !HOST.collab.menu, null, 20000);
    const b7 = await framesUntil([H4], A, id => !!document.querySelector(`#shared .sh-lu [data-sh="lask:${id}"]`), id4, 15000);
    await A.evaluate(id => HOST.collab.askSend(id, 'check'), id4);
    const g7 = await stepUntil(H4, () => { const g = HOST.collab.guide(); return g.open && !HOST.collab.staff().cur; }, null, 10000);
    const s7 = await H4.evaluate(() => ({ staff: HOST.collab.staff(), guide: HOST.collab.guide().step, open: HOST.collab.guide().open, note: HOST.collab.notes().some(n => n.title === 'The staff asked you to check'), eye: HOST.collab.eye().shown }));
    const a7 = await framesUntil([H4], A, nm => { const l = [...document.querySelectorAll('#shared .sh-lu li')].find(q => (q.querySelector('b') || {}).textContent === nm); return !!l && /asked: its room setup guide opened \(in VR/.test(l.textContent); }, 'Dune', 15000);
    check('staff: Ask to check on a headset in VR (no crosses to check by eye) opens its room setup guide with a note why, at Check (lined up by the room\'s spots), and the page says so',
      v7 && b7 && g7 && s7.open && s7.guide === 2 && s7.note && !s7.eye && s7.staff.last && s7.staff.last.a === 'guide' && s7.staff.last.w === 'vr' && a7, JSON.stringify({ v7, b7, g7, s7, a7 }));
    await H4.evaluate(() => window.__xr.end()).catch(() => {});
    // not a headset in its session: a page and a headset's page outside its session ignore an ask sent to them (by hand on
    // the socket, as any member of the room could), saying so in their log, nothing asked there
    const idB = await B.evaluate(() => HOST.collab.id);
    await A.evaluate(([b, h]) => { const ws = HOST.collab.internals().ws; for (const to of [b, h]) ws.send(JSON.stringify({ t: 'fx', k: 'q.ask', v: { to, how: 'check', n: 7, at: HOST.collab.now() } })); }, [idB, id4]);
    const notHere = () => window.__collabLog.some(e => e.ev === 'asked: not here' && e.why === 'not a headset in a session');
    const n8b = await until(B, notHere, null, 8000), n8h = await until(H4, notHere, null, 8000);
    const s8 = await Promise.all([B, H4].map(P => P.evaluate(() => ({ cur: HOST.collab.staff().cur, eye: HOST.collab.eye().shown }))));
    check('staff: a page and a headset\'s page outside its session ignore an ask sent to them (asked: not here, nothing asked there)',
      n8b && n8h && s8.every(s => !s.cur && !s.eye), JSON.stringify({ n8b, n8h, s8 }));
    // two pages ask one headset at once: it takes one ask and ignores the other (too soon); both pages' rows follow the one it
    // took (no "no answer" left on the page whose ask it ignored), and its Yes reaches both, with how long ago
    await B.evaluate(() => HOST.dev.set(true));
    const too0 = await H2.evaluate(() => window.__collabLog.filter(e => e.ev === 'asked: too soon').length);
    const two = [await A.evaluate(id => HOST.collab.askSend(id, 'check', true), ids[1]), await B.evaluate(id => HOST.collab.askSend(id, 'check', true), ids[1])];
    const q9 = await until(H2, () => HOST.collab.eye().shown && HOST.collab.eye().why === 'staff' && HOST.collab.overlay().eye.mesh.visible, null, 15000);
    const too9 = await until(H2, n => window.__collabLog.filter(e => e.ev === 'asked: too soon').length > n, too0, 5000);
    const y9 = await press(H2, 'eye:yes');
    const re9 = /asked: checked by eye, (just now|\d+ s ago)/;
    const a9 = await says(A, NM[1], re9) && await says(B, NM[1], re9);
    const r9 = [(await rows(A)).find(r => r.name === NM[1]), (await rows(B)).find(r => r.name === NM[1])];
    check('staff: two pages ask one headset at once: it takes one and ignores the other (too soon); after its Yes both pages\' rows say asked: checked by eye with how long ago, neither no answer',
      two[0] && two[1] && q9 && too9 && y9 === 'pressed' && a9 && r9.every(r => r && !/no answer/.test(r.text)), JSON.stringify({ two, q9, too9, y9, a9, r9 }));
    await B.evaluate(() => HOST.dev.set(false));
    // the headset's side of the distance: R.cmp (how far the shared space puts another's calibration, 12.3 cm) goes out with
    // presence as cm 12 and whose (cb)
    const so = await H1.evaluate(() => { const R = HOST.room.internals(), was = R.cmp; R.cmp = { d: 0.123, a: 1.5, by: 'zz' }; const lu = HOST.collab.staff().lu; R.cmp = was; return lu; });
    // the first headset's presence patched from here on (window.__luPatch: each field set, or left out where null), as
    // another state of it or an older app would send it
    await H1.evaluate(() => { const ws = HOST.collab.internals().ws, s0 = ws.send.bind(ws); window.__luPatch = null;
      ws.send = d => { try { const F = window.__luPatch, m = F && JSON.parse(d); if (m && m.t === 'fx' && /^p\./.test(m.k) && m.v && m.v.lu) { for (const f in F) { if (F[f] === null) delete m.v.lu[f]; else m.v.lu[f] = F[f]; } d = JSON.stringify(m); } } catch (e) { /* as it was */ } return s0(d); }; });
    const patch = F => H1.evaluate(F => { window.__luPatch = F; }, F);
    const row = (P, nm) => P.evaluate(nm => { const l = [...document.querySelectorAll('#shared .sh-lu li')].find(q => (q.querySelector('b') || {}).textContent === nm);
      return l ? { cls: l.className, text: l.textContent, warn: [...l.querySelectorAll('.sh-ask.warn')].map(s => s.textContent) } : null; }, nm);
    await patch({ cm: 12, cb: ids[1] });
    const c10 = await says(A, NM[0], /12 cm from Birch's calibration/), r10 = await row(A, NM[0]), rb10 = await row(B, NM[0]);
    await patch({ cm: 4, cb: ids[1] });
    const c10b = await says(A, NM[0], /\b4 cm from Birch's calibration/), r10b = await row(A, NM[0]);
    check('staff: the distance from another headset\'s calibration (R.cmp 12.3 cm) goes out with presence as cm 12 and whose; the developer-mode page\'s row says 12 cm from Birch\'s calibration in amber (over 10 cm), 4 cm not in amber; the page without developer mode says nothing of it',
      !!so && so.cm === 12 && so.cb === 'zz' && c10 && !!r10 && r10.warn.some(s => /12 cm from Birch/.test(s)) && !!rb10 && !/calibration/.test(rb10.text) && c10b && !!r10b && !r10b.warn.some(s => /calibration/.test(s)),
      JSON.stringify({ so, c10, r10, rb10, c10b, r10b }));
    // Ask the unchecked leaves out a headset not lined up (the third: its crosses off the spots, by eye: its guide, or a
    // person) and one that said Later in the last 5 minutes (the first, unchecked here by its patch); Later 6 minutes ago is
    // asked again
    const T1 = await H1.evaluate(() => HOST.collab.now());
    await patch({ ck: '', qh: null, qa: 'later', qw: null, qe: T1 - 1000, cm: null, cb: null });
    const l11 = await says(A, NM[0], /not checked yet.*asked: later, just now/);
    const u11 = await A.evaluate(() => HOST.collab.asks().unchecked), r11 = await row(A, NM[2]);
    await patch({ ck: '', qh: null, qa: 'later', qw: null, qe: T1 - 360000, cm: null, cb: null });
    const l11b = await says(A, NM[0], /asked: later, 6 min ago/);
    const u11b = await until(A, id => HOST.collab.asks().unchecked.includes(id), ids[0], 5000), u11c = await A.evaluate(() => HOST.collab.asks().unchecked);
    check('staff: Ask the unchecked leaves out a headset not lined up (its crosses off the spots, by eye) and one that said Later a moment ago; Later 6 minutes ago is asked again',
      l11 && !u11.includes(ids[0]) && !u11.includes(ids[2]) && !!r11 && r11.cls === 'bad' && l11b && u11b && !u11c.includes(ids[2]), JSON.stringify({ l11, u11, r11, l11b, u11b, u11c }));
    // an older app: the first headset's presence without the new fields reads as before on the developer-mode page: the
    // same words as the other page's, no buttons, never asked by Ask the unchecked
    await patch({ qn: null, qh: null, qt: null, qa: null, qw: null, qe: null, cm: null, cb: null });
    const old = await until(A, nm => { const l = [...document.querySelectorAll('#shared .sh-lu li')].find(q => (q.querySelector('b') || {}).textContent === nm); return !!l && !l.querySelector('button') && !/asked/.test(l.textContent); }, NM[0], 15000);
    await sleep(600);
    const ro = (await rows(A)).find(r => r.name === NM[0]), rbo = (await rows(B)).find(r => r.name === NM[0]), uo = await A.evaluate(() => HOST.collab.asks().unchecked);
    check('staff: a headset whose presence has none of the new fields (an older app) reads as before on the developer-mode page (the same words as on a page without it, no buttons) and is never asked',
      old && ro && rbo && ro.text === rbo.text && !ro.btns.length && /lined up|room ready/.test(ro.text) && !uo.includes(ids[0]), JSON.stringify({ old, ro, rbo, uo }));
  } finally {
    await Promise.all(hs.map(H => H.evaluate(() => { window.__go = false; }).catch(() => {})));
    if (going) await going;
    for (const H of hs) await H.evaluate(() => window.__xr && window.__xr.end()).catch(() => {});
    for (const p of [A, B, ...hs, ...extra]) await p.context().close().catch(() => {});
  }
}
// ------------------------------- a headset asked from the laptop: check by eye, re-align (a room of its own) --
def('staffRound', { flag: 'staff', about: 'only a headset asked from the laptop to check by eye or to re-align (developer mode): staffRound, in a room of its own (main)', main: true, stories: false }, () => staffRound(shots));
