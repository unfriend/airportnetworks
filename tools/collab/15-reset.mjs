// The room test's round resetRound (--reset): what it checks, docs/agents/testing.md ("Shared rooms").
import path from 'path';
import fs from 'fs';
import { QUEST_UA, check, def, open, openDevice, ready, shots, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, SHARED, frames, xrInstall } from './kit.mjs';

// Everyone's settings back to the defaults (v328, FORMAT networks-70; developer mode, in a room): a pretend headset in a
// session presses Reset everyone's settings twice on its Debug tab; another headset (a Quest's page, a headset by its user
// agent) and a page, each in developer mode with its settings changed, come back to the defaults (every true setting, each a
// def of HOST.settings, but anchors and the copy of three.js: the modularity and code review, plan row MR, row 9, the
// owner's *Every true setting*), developer mode off, their bench and other kept keys and their anchors untouched; the
// presser keeps its own; a headset that joins after the stamp is not reset by it. Defaults on joining (switched on from a
// headset's Shared dialog): a headset that joins resets, the one that switched it on does not, even after a reload; a link
// with &fresh resets the headset, or the page, that opens it (the switch off for the headset). dir: pictures
// (reset-*.png). The Debug tab's height (S.need) in developer mode in a room with the new rows: within 1,920 px
async function resetRound(dir) {
  const quest = hash => openDevice(hash, { width: 320, height: 200 }, QUEST_UA, false);
  // (each page: one value in every row of HOST.collab.defaultsList() moved off its default, through the setters the menu
  // uses where a page has them, else as the row's stored key; and a few kept keys written)
  const ROWS = 20;   // (the rows this round moves: a new row in SETTINGS_DEFAULTS needs its line in mess, snap and the checks)
  // (row 9: the defs moved besides the old rows' lines, through the table's setters; anchors moved too, to see them kept;
  // Talk is never turned on here: no microphone in a test)
  const NEW = ['pageMute', 'engine', 'focus', 'rings', 'pcamSpeed', 'pcamKeys', 'pcamMouse', 'pcamLabels', 'pcamCards', 'anchor'];
  // (this device's own narration for this very room, rc: one for another room goes at once, on a page too since v404)
  const mess = page => page.evaluate(rc => {
    HOST.dev.set(true); HOST.xr.setFps(true); HOST.xr.setBody(true); HOST.xr.setWalk(true); HOST.xr.setTurn('steps'); HOST.xr.setHz(120);
    HOST.xr.setFov(1); HOST.xr.setAuto(false); HOST.xr.setScale(0.8); HOST.xr.setRateStep('never'); HOST.xr.aqTest({ next: 0.9 }); localStorage.setItem('xrAqScale', '0.9');
    HOST.xr.setVoiceOwn(true); HOST.xr.keep({ labels: 'hidden', cards: 'face', free: false, sfx: false, voice: true }); HOST.xr.setSubsDevice(true);
    localStorage.setItem('xrNarrRoom', JSON.stringify({ code: rc, vg: 0, on: true }));
    HOST.xr.setSharp(HOST.xr.sharp() === 'text' ? 'front' : 'text');
    HOST.audio.state().xmuted = true; localStorage.setItem('xrMuted', '1');
    if (HOST.sfx && HOST.sfx.setVolume) HOST.sfx.setVolume(0.25); else localStorage.setItem('sfxVolume', '0.25');
    if (HOST.occlusion && HOST.occlusion.set) { HOST.occlusion.set('off'); HOST.occlusion.setSmooth(false); } else { localStorage.setItem('xrOccl', 'off'); localStorage.setItem('xrOcclSmooth', 'off'); }
    HOST.panels.set('qubits', 'hidden');
    HOST.slides.setGlobal(true); HOST.setRepeat('all'); HOST.collab.menuShare(true); HOST.collab.setLiveMode('off');
    localStorage.setItem('talkMic', '0'); localStorage.setItem('talkRoom', 'ZZZ');   // (talk itself never turned on here: no microphone in a test)
    HOST.collab.menuLevel({ unlock: true });
    localStorage.setItem('collabPeople', 'all'); localStorage.setItem('xrTrackers', 'shown'); HOST.collab.bodies(false);
    for (const k of ['benchJob', 'benchBorrow', 'perfRunKeep']) localStorage.setItem(k, 'kept-' + k);
    const S = HOST.settings;
    S.set('pageMute', !S.byDefault('pageMute')); S.set('engine', 'media'); S.set('focus', !S.byDefault('focus')); S.set('rings', true);
    S.set('pcamSpeed', 'fast'); S.set('pcamKeys', 'steps'); S.set('pcamMouse', 'drag'); S.set('pcamLabels', false); S.set('pcamCards', false); S.set('anchor', true);
    return true;
  }, rc);
  const snap = page => page.evaluate(() => { const L = k => localStorage.getItem(k), M = HOST.xr.mine;
    return { dev: HOST.dev.on(), fps: HOST.xr.fps(), body: HOST.xr.body(), walk: HOST.xr.walk(), turn: HOST.xr.turn(), hz: HOST.xr.hz(),
      fov: HOST.xr.fov(), auto: HOST.xr.auto(), scale: HOST.xr.scale(), rs: HOST.xr.rateStep(), aqNext: HOST.xr.aq().next, aqKey: L('xrAqScale'),
      own: [M('labels'), M('cards'), M('free'), M('subs'), M('sfx'), M('voice'), M('xvoice')].join(), subs: M('subs'), narrRoom: L('xrNarrRoom'),
      sharp: HOST.xr.sharp(), sharpDef: HOST.xr.sharpDefault(navigator.userAgent), xmuted: HOST.audio.state().xmuted, vol: L('sfxVolume'),
      occl: [L('xrOccl'), L('xrOcclSmooth')].join(), panels: HOST.panels.own('qubits'), slides: HOST.slides.global(), repeat: HOST.repeat,
      share: HOST.collab.menuShare(), live: HOST.collab.liveMode(), talk: [L('talkMic'), L('talkRoom')].join(), menuFull: HOST.collab.menuLevel().full,
      people: L('collabPeople'), trk: L('xrTrackers'), bodies: HOST.collab.bodies(), kept: ['benchJob', 'benchBorrow', 'perfRunKeep'].map(L),
      turnKey: L('xrTurn'), devKey: L('devMode'), rows: HOST.collab.defaultsList().length, state: HOST.collab.defaultsState(),
      off: HOST.settings.list().filter(d => JSON.stringify(d.value) !== JSON.stringify(d.def)).map(d => d.key) }; });
  // (every row back; the menu's staff unlock ends; the volume 0.75 as sfx.js keeps it, or no key where sfx.js is not loaded)
  const isDefault = s => !s.dev && !s.fps && !s.body && !s.walk && s.turn === 'smooth' && s.hz === 90 && s.fov === 'auto' && s.auto && s.scale === 'auto' && s.rs === 'first' && s.aqNext === 1 && s.aqKey === null &&
    s.own === 'face,fixed,true,false,true,false,false' && s.narrRoom === null && s.sharp === s.sharpDef && !s.xmuted && (s.vol === '0.75' || s.vol === null) && s.occl === ',' && s.panels === 'shown' &&
    !s.slides && s.repeat === 'off' && !s.share && s.live === 'auto' && s.talk === '1,' && !s.menuFull && s.people === null && s.trk === null && s.bodies && s.devKey === 'off' &&
    s.off.join() === 'anchor';   // (every def at its default but anchors, kept)
  // (every row still moved; the staff unlock is in memory only, so a reload ends it: checked where no reload came between;
  // a room's look is kept as a device's own labels, cards and moving as it joins (HOST.xr.keep), so after a join only the
  // subtitles and the headset's narration of the first row are its own still: OWN_MESSED where no join came between)
  const OWN_MESSED = 'hidden,face,false,true,false,true,true';
  const isMessed = s => s.dev && s.fps && s.body && s.walk && s.turn === 'steps' && s.hz === 120 && s.fov === 1 && !s.auto && s.scale === 0.8 && s.rs === 'never' && s.aqNext === 0.9 && s.aqKey === '0.9' &&
    (o => o[3] === 'true' && o[6] === 'true')(s.own.split(',')) && !!s.narrRoom && s.sharp !== s.sharpDef && s.xmuted && s.vol === '0.25' && s.occl === 'off,off' && s.panels === 'hidden' &&
    s.slides && s.repeat === 'all' && s.share && s.live === 'off' && s.talk === '0,ZZZ' && s.people === 'all' && s.trk === 'shown' && !s.bodies && NEW.every(k => s.off.includes(k));
  const keptOk = s => s.kept.join() === 'kept-benchJob,kept-benchBorrow,kept-perfRunKeep';
  const P = await open('#stories');
  await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(P, () => HOST.collab.status === 'open', null, 10000);
  const rc = await P.evaluate(() => HOST.collab.code);
  await mess(P);
  // the presser: a pretend headset in a session (a page in a headset session is a headset), in developer mode
  const H0 = await open('#s=' + rc, { width: 320, height: 200 });
  await until(H0, () => HOST.collab.status === 'open', null, 20000);
  await ready(H0, 'airports', 150000);
  await xrInstall(H0, { mode: 'immersive-vr', features: ['local-floor'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0.4, 1.6, -0.3, 0.7] });
  await H0.evaluate(() => window.__xr.begin());
  await frames(H0, 400);
  await mess(H0);
  // the one to be reset: a Quest's page in the room (a headset by its user agent), developer mode, its settings changed
  const H1 = await quest('#s=' + rc);
  await until(H1, () => HOST.collab.status === 'open', null, 30000);
  await mess(H1);
  await frames(H0, 300);
  const s0 = await Promise.all([P, H0, H1].map(snap));
  check('defaults: a page, a pretend headset in a session and a Quest\'s page in one room, each in developer mode with one value in every row of what is reset changed (the round knows every row); the two headsets count as headsets, the page not; the reset reaches all three',
    s0.every(isMessed) && s0.every(s => s.menuFull && s.own === OWN_MESSED && s.rows === ROWS && s.state.reached) && !s0[0].state.headset && s0[1].state.headset && s0[2].state.headset, JSON.stringify(s0.map(s => [isMessed(s), s.menuFull, s.rows, s.state.headset, s])));
  // a stamp older than two minutes (DEF_STALE: as one met after a long time away) that changes while the headset is in the
  // room: not acted on
  const pn = await P.evaluate(() => HOST.collab.defaultsState().now), stale = pn - 150000;
  await P.evaluate(a => HOST.collab.publish([['reset', { at: a, by: 'zzzzzzzzzzzz' }]]), stale);
  const st1 = await until(H1, a => (HOST.collab.val('reset') || {}).at === a, stale, 5000);
  await frames(H0, 300); await sleep(1000);
  const ss = await snap(H1);
  check('defaults: a reset stamp older than two minutes, met in the room, resets nobody', st1 && isMessed(ss) && !ss.state.last && ss.state.top === stale, JSON.stringify({ st1, stale, ss }));
  // the Debug tab's new rows (developer mode, in a room): Reset everyone's settings asks once more, the second press writes
  // the room's stamp; the tab within its 1,920 px canvas with them
  const dbg = await H0.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); X.step();
    const P = HOST.collab.overlay().panel, ids = HOST.collab.menuIds(), v0 = JSON.stringify(HOST.collab.val('reset')), r1 = HOST.collab.menuFind('resetall'), l1 = r1 && r1.label; if (r1 && r1.fn) r1.fn(); X.step();
    const r2 = HOST.collab.menuFind('resetall'), l2 = r2 && r2.label, armed = JSON.stringify(HOST.collab.val('reset')) === v0; if (r2 && r2.fn) r2.fn(); X.step();
    HOST.collab.menuTab('debug'); X.step(); X.step(); const need = HOST.collab.overlay().panel.need, places = ids.includes('places') && ids.includes('places:back');
    // (a room's note, three lines long on the Circles tab's old place: one line on the Debug tab in developer mode)
    const I = HOST.collab.internals(), n0 = I.note; I.note = 'Room ' + I.code + ' still runs an older version on a device that has not updated: joining as soon as it has. Until then this headset waits, and the room\'s stations stay as they were.';
    X.step(); X.step(); const noteNeed = HOST.collab.overlay().panel.need; I.note = n0; X.step();
    return { l1, l2, armed, need, noteNeed, h: P.h, places, fj: ids.includes('freshjoin'), tall: window.__collabLog.filter(e => e.ev === 'menu too tall').map(e => e.tab + ' ' + e.y) }; });
  const id0 = await H0.evaluate(() => HOST.collab.id);
  const stamp = await until(P, i => { const v = HOST.collab.val('reset'); return !!v && typeof v.at === 'number' && v.by === i; }, id0, 5000);
  console.log(`note: the Debug tab here (a room, VR, developer mode) wants ${dbg.need} px of ${dbg.h}`);
  check('defaults: the Debug tab in developer mode has Reset everyone\'s settings and Defaults on joining (Places and areas a page of its own); the first press asks again, the second writes the room\'s stamp; the tab fits its canvas, a room\'s note one line on it',
    dbg.l1 === 'Reset everyone\'s settings' && dbg.l2 === 'Sure? Press again' && dbg.armed && stamp && dbg.fj && dbg.places && dbg.need > 0 && dbg.need <= dbg.h && dbg.noteNeed - dbg.need <= 45 && !dbg.tall.length, JSON.stringify(dbg));
  // the other headset and the page back to the defaults at once, developer mode off, their kept keys and anchors untouched, a
  // notice or toast saying so; the presser keeps its own
  const back = await until(H1, () => !HOST.dev.on() && !!HOST.collab.defaultsState().last, null, 10000) && await until(P, () => !HOST.dev.on() && !!HOST.collab.defaultsState().last, null, 10000);
  await frames(H0, 600);
  const s1 = await Promise.all([P, H0, H1].map(snap));
  check('defaults: the other headset (a Quest\'s page) and the page are back to the defaults (every setting but anchors) and out of developer mode, their bench and other kept keys untouched; the presser (a headset) keeps its own',
    back && isDefault(s1[2]) && keptOk(s1[2]) && s1[2].state.last && s1[2].state.last.why === 'reset' && isDefault(s1[0]) && keptOk(s1[0]) && s1[0].state.last && s1[0].state.last.why === 'reset' &&
    isMessed(s1[1]) && s1[1].menuFull && s1[1].own === OWN_MESSED && !s1[1].state.last,
    JSON.stringify({ back, s1 }));
  await mess(P);   // (the page in developer mode again: it presses and switches below)
  // a headset that joins after the stamp: not reset by it
  const H2 = await quest('#stories');
  await mess(H2);
  await H2.evaluate(async c => { await HOST.collab.detect(); HOST.collab.join(c); }, rc);
  const j2 = await until(H2, () => HOST.collab.status === 'open' && HOST.collab.via === 'relay' && !!HOST.collab.val('reset'), null, 30000);
  await sleep(2500);
  const s2 = await snap(H2);
  check('defaults: a headset that joins after the stamp is not reset by it (developer mode and its settings kept)', j2 && isMessed(s2) && !s2.state.last && s2.state.base > 0, JSON.stringify({ j2, s2 }));
  // Defaults on joining: switched on from a headset's Shared dialog (developer mode again); it reloads and is not reset by it
  await mess(H1);
  const sw = await H1.evaluate(() => { HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-defaults'), b = document.querySelector('[data-sh="freshjoin"]');
    const shown = !!r && !r.hidden && getComputedStyle(r).display !== 'none'; if (b) b.click(); const v = HOST.collab.fresh(); HOST.collab.dialog(false); return { shown, v, mine: HOST.collab.defaultsState().mine }; });
  const on = await until(P, () => !!HOST.collab.fresh(), null, 5000), lk = await P.evaluate(() => HOST.collab.roomLink());
  const noRow = await P.evaluate(() => { HOST.dev.set(false); HOST.collab.dialog(true); const r = document.querySelector('#shared .sh-defaults'), out = { hidden: !r || getComputedStyle(r).display === 'none', set: HOST.collab.freshSet(false), reset: HOST.collab.resetAsk() }; HOST.collab.dialog(false); HOST.dev.set(true); return out; });
  check('defaults: Defaults on joining switched on from the Shared dialog\'s row (developer mode); Copy link carries &fresh while it is on; a page without developer mode has no row and is refused',
    sw.shown && !!sw.v && sw.mine && on && /#s=[A-Z]{3}.*&fresh$/.test(lk) && noRow.hidden && noRow.set === false && noRow.reset === false, JSON.stringify({ sw, on, lk, noRow }));
  await H1.reload();
  await H1.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  await until(H1, c => HOST.collab.status === 'open' && HOST.collab.code === c && !!HOST.collab.fresh(), rc, 30000);
  await sleep(2500);
  const s3 = await snap(H1);
  check('defaults: the headset that switched it on reloads into the room and is not reset by its own switch', isMessed(s3) && !s3.state.last && s3.state.mine, JSON.stringify(s3));
  // a headset that joins while it is on: reset as it joins
  const H3 = await quest('#stories');
  await mess(H3);
  await H3.evaluate(async c => { await HOST.collab.detect(); HOST.collab.join(c); }, rc);
  const j3 = await until(H3, () => HOST.collab.status === 'open' && !HOST.dev.on() && !!HOST.collab.defaultsState().last, null, 30000);
  const s4 = await snap(H3);
  check('defaults: with Defaults on joining on, a headset that joins starts from the defaults, developer mode off, its kept keys untouched',
    j3 && isDefault(s4) && keptOk(s4) && s4.state.last.why === 'join', JSON.stringify(s4));
  // the switch taken over: the presser writes it again (on); the headset that switched it on first is no longer its switcher
  // (its kept stamp is another), says so, and drops its entry
  const tk = await H0.evaluate(() => HOST.collab.freshSet(true));
  const tk1 = await until(H1, c => { const f = HOST.collab.fresh(); return !!f && f.by !== HOST.collab.id && !HOST.collab.defaultsState().mine && !(JSON.parse(localStorage.getItem('roomFreshMine') || '[]')).some(e => e.c === c); }, rc, 5000);
  const tk0 = await H0.evaluate(() => HOST.collab.defaultsState().mine);
  check('defaults: the switch written again by another device is no longer the first switcher\'s (its kept entry goes); the new switcher\'s it is',
    tk && tk1 && tk0, JSON.stringify({ tk, tk1, tk0, h1: await H1.evaluate(() => [HOST.collab.defaultsState(), localStorage.getItem('roomFreshMine')]) }));
  // the switch off; a link with &fresh: the headset that opens it starts from the defaults as it joins
  await H0.evaluate(() => HOST.collab.freshSet(false));
  await until(P, () => !HOST.collab.fresh(), null, 5000);
  const H4 = await quest('#stories');
  await mess(H4);
  await H4.evaluate(h => history.replaceState(null, '', h), '#s=' + rc + '&fresh');
  await H4.reload();
  await H4.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  const j4 = await until(H4, () => HOST.collab.status === 'open' && !HOST.dev.on() && !!HOST.collab.defaultsState().last, null, 30000);
  const s5 = await snap(H4), fr5 = await H4.evaluate(() => HOST.collab.fresh());
  check('defaults: a headset opening the room\'s link with &fresh (the switch off) starts from the defaults as it joins', j4 && !fr5 && isDefault(s5) && keptOk(s5) && s5.state.last.why === 'link', JSON.stringify(s5));
  // nobody else was reset meanwhile
  const s6 = await Promise.all([P, H0, H2].map(snap));
  check('defaults: meanwhile nobody else was reset (the page again, since its reset by the stamp; the presser, the late joiner)', s6.every(isMessed) && s6[0].state.last && s6[0].state.last.at === s1[0].state.last.at && !s6[1].state.last && !s6[2].state.last,
    JSON.stringify(s6.map(s => [isMessed(s), s.state.last])));
  // a headset in bench mode (here: bench mode coming on, HOST.benchSoon) is never reset: the page presses, the switcher
  // (a headset by its user agent, messed again) is reset (and the first presser, a headset too), the late joiner holding
  // bench mode is not
  await mess(H1);
  await H2.evaluate(() => { HOST.benchSoon = true; });
  const pr = await P.evaluate(() => HOST.collab.resetAll('test'));
  const b1 = await until(H1, () => !HOST.dev.on() && !!HOST.collab.defaultsState().last, null, 10000);
  const b2 = await until(H2, () => !!HOST.collab.defaultsState().held, null, 10000);
  await H2.evaluate(() => { HOST.benchSoon = false; });
  const s7 = await Promise.all([H1, H2].map(snap));
  check('defaults: a headset in bench mode is never reset (bench mode needs developer mode); another headset is, by a page\'s press',
    pr && b1 && b2 && isDefault(s7[0]) && isMessed(s7[1]) && !s7[1].state.last && s7[1].state.held.held === 'bench mode', JSON.stringify({ pr, b1, b2, s7 }));
  // a stamp not newer than the newest seen (as pages publish again what a restarted relay lacks; the relay never deletes the
  // key, so an older stamp stands in for the gap): an older one, then the same one again: neither resets anyone
  const old = await P.evaluate(() => HOST.collab.val('reset')), at1 = s7[0].state.last.at, older = old.at - 5000;
  await P.evaluate(a => HOST.collab.publish([['reset', { at: a, by: 'zzzzzzzzzzzz' }]]), older);
  const gone = await until(H2, a => (HOST.collab.val('reset') || {}).at === a, older, 5000) && await until(H1, a => (HOST.collab.val('reset') || {}).at === a, older, 5000);
  await P.evaluate(v => HOST.collab.publish([['reset', v]]), old);
  const again = await until(H2, a => (HOST.collab.val('reset') || {}).at === a, old.at, 5000) && await until(H1, a => (HOST.collab.val('reset') || {}).at === a, old.at, 5000);
  await sleep(1500);
  const s8 = await Promise.all([H1, H2].map(snap));
  check('defaults: a stamp older than the newest one seen, then that one brought back (as pages publish again what a restarted relay lacks), is not acted on again',
    gone && again && s8[0].state.last.at === at1 && isMessed(s8[1]) && !s8[1].state.last, JSON.stringify({ gone, again, s8 }));
  // with the switch on: a socket's reconnect is no join (the late joiner, closed and back, keeps its own); a page that joins
  // with it on, by the room's link with &fresh, starts from the defaults (since row 9 the reset reaches pages too)
  const fon = await P.evaluate(() => HOST.collab.freshSet(true));   // (the page: the presser, a headset, was reset by the page's press)
  await until(H2, () => !!HOST.collab.fresh(), null, 5000);
  await H2.evaluate(() => HOST.collab.internals().ws.close());
  const rec = await until(H2, () => HOST.collab.status !== 'open', null, 5000) && await until(H2, () => HOST.collab.status === 'open' && HOST.collab.internals().welcomed, null, 20000);
  await sleep(2000);
  const P2 = await open('#s=' + rc + '&fresh');
  const j6 = await until(P2, () => HOST.collab.status === 'open' && !!HOST.collab.fresh(), null, 20000);
  await sleep(2000);
  const s9 = await snap(H2), p2 = await P2.evaluate(() => HOST.collab.defaultsState());
  check('defaults: with Defaults on joining on, a headset\'s socket reconnect is no join (not reset); a page joining by the link with &fresh starts from the defaults',
    fon && rec && isMessed(s9) && !s9.state.last && j6 && !p2.headset && p2.reached && !!p2.last && p2.last.why === 'link', JSON.stringify({ fon, rec, s9, j6, p2 }));
  await P2.context().close().catch(() => {});
  // the first press's question ends by itself after 3 s, nothing written
  const v1 = await P.evaluate(() => JSON.stringify(HOST.collab.val('reset'))), a1 = await P.evaluate(() => HOST.collab.resetAsk('test'));
  await sleep(3300);
  const a2 = await P.evaluate(() => ({ armed: HOST.collab.defaultsState().armed, v: JSON.stringify(HOST.collab.val('reset')) }));
  check('defaults: the first press of Reset everyone\'s settings asks again for 3 s, then ends by itself, nothing written', a1 === 'armed' && !a2.armed && a2.v === v1, JSON.stringify({ a1, a2 }));
  if (dir) {
    fs.mkdirSync(dir, { recursive: true });
    const u = await H0.evaluate(() => { const X = window.__xr; HOST.collab.panelOpen(true); HOST.collab.menuTab('debug'); X.step(); X.step();
      const P = HOST.collab.overlay().panel, h = P.vis || P.h, c = document.createElement('canvas'); c.width = P.w; c.height = Math.min(P.h, h); c.getContext('2d').drawImage(P.ctx.canvas, 0, 0); return c.toDataURL('image/png'); });
    if (u) fs.writeFileSync(path.join(dir, 'reset-1-debug.png'), Buffer.from(u.split(',')[1], 'base64'));
    await P.evaluate(() => { HOST.collab.dialog(true); document.querySelector('#shared .sh-defaults').scrollIntoView({ block: 'center' }); });
    await sleep(400);
    await P.screenshot({ path: path.join(dir, 'reset-2-dialog.png') });
    await P.evaluate(() => HOST.collab.dialog(false));
  }
  for (const p of [P, H0, H1, H2, H3, H4]) await p.context().close().catch(() => {});
}
// ------------------------------------- everyone's settings back to the defaults (a room of its own) --
def('resetRound', { flag: 'reset', about: 'only everyone\'s settings back to the defaults (developer mode): resetRound, in a room of its own (main)', main: true, stories: false }, () => resetRound(shots));
