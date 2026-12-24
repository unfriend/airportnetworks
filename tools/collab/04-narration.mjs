// --narration only the narration in headsets and the welcome (narrationRound, also in the main run after your menu shown to
// your circle: a room of its own with a story circle and the lobby, a page and two pretend headsets; the narration off by
// default in a session; the page's dialog's Narration for everyone (look's vg); one headset's own Off (its menu, its story
// panel's button) an override never written to the room; Off for all and On for all from a headset's menu dropping them;
// an override kept through a new session, dropped in the lobby and on leaving; the welcome after lining up, asked first,
// walked into, tracked hands, once a session, not while the guide shows, outside a room, never in camera mode);
import { check, def, open, ready, roomInfo, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, frameFor, frames, goRoom, xrInstall } from './kit.mjs';

// ---- the narration in headsets and the welcome (narrationRound; --narration runs only it, also in the main run after your
// menu shown to your circle): a room of its own with a story circle and Back to the lobby, a page and two pretend headsets
// lined up through the shared space, a few minutes. The narration (v124): off by default in a headset session (the room
// never wrote it; the page's own off too, v404), the session's mute off; the page's Shared dialog's Narration pressed twice (Off for
// all, then On for all, each moving look's vg on) reaching both headsets; one headset's own Off (its menu's Narration row)
// an override for this room only, kept on the headset and never written to the room, the other headset staying on; the
// other's story panel button (its Sound button, the narration in a session) the same; Off for all and On for all from a
// headset's menu (the Circles tab) dropping both overrides; an override surviving a new session; walking into Back to the
// lobby dropping it; leaving the room dropping it. The welcome (Getting around): not before lining up, then once, asked
// first (the trigger's words, the controllers' buttons), closed early by the menu and not again that session; walked into
// (the walk's words); not while the room setup guide shows, then after; tracked hands (the pinch's words, no grip);
// outside a room 2.5 s in, never in camera mode (a stub of the other lane's HOST.collab.cameraMode)
async function narrationRound() {
  const K1 = 'qubits';
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(k => { HOST.collab.add(k, { x: 0, z: 0, yaw: 0 }); HOST.collab.add('lobby', { x: -1.8, z: -2.6, yaw: 0.3 }); }, K1);
  await until(A, () => HOST.collab.stations().length === 2 && !HOST.collab.internals().pending.size, null, 5000);
  const H1 = await open('#s=' + rc, { width: 320, height: 200 }), H2 = await open('#s=' + rc, { width: 320, height: 200 });
  for (const H of [H1, H2]) { await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 2, null, 20000); await ready(H, 'airports'); }
  const aId = await A.evaluate(() => HOST.collab.id), h1 = await H1.evaluate(() => HOST.collab.id), h2 = await H2.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  const xrOpts = { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] };
  // the shared space's id comes: lined up through it (the room's frame for U1)
  const lineUpH = async H => {
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    for (let k = 0; k < 24 && !(await H.evaluate(() => HOST.room.aligned)); k++) await frames(H, 250);
    return H.evaluate(() => HOST.room.aligned);
  };
  // a new session (the last one ended), lined up unless o.later; o.hands: the left input source a tracked hand
  const session = async (H, o = {}) => {
    await H.evaluate(() => { if (window.__xr && HOST.session) window.__xr.end(); });
    await xrInstall(H, Object.assign({}, xrOpts, o));
    if (o.hands) await H.evaluate(() => { window.__xr.session.inputSources.push({ handedness: 'left', targetRayMode: 'tracked-pointer', gamepad: null, targetRaySpace: {}, hand: new Map([['wrist', {}]]) }); });
    await H.evaluate(() => { HOST.room.sharedAlign(true); window.__xr.begin(); });
    await frames(H, 300);
    return o.later ? false : lineUpH(H);
  };
  // the narration as a headset has it: [voice(), why, its override kept on it (xrNarrRoom), the session's mute, the story panel's label]
  const NV = () => { const o = localStorage.getItem('xrNarrRoom'); return { on: HOST.xr.voice(), why: HOST.xr.voiceWhy(), ovr: o && JSON.parse(o), muted: HOST.audio.muted,
    label: HOST.cur.peek('AUD ? AUD.label() : ""'), look: HOST.collab.look() && { voice: HOST.collab.look().voice, vg: HOST.collab.look().vg, vset: HOST.collab.look().vset } }; };
  const nv = H => H.evaluate(NV);
  const voiceIs = (H, on, why) => until(H, ([on, why]) => { window.__xr.step(); return HOST.xr.voice() === on && (!why || HOST.xr.voiceWhy() === why); }, [on, why], 8000);
  // a press of a button in the headset's menu (whichever tab has it)
  const menuTap = (H, id) => H.evaluate(async id => {
    const X = window.__xr; HOST.collab.panelOpen(true); X.step(); X.step();
    const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn();
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
    HOST.collab.panelOpen(false); X.step();
    return !!(r && r.fn);
  }, id);
  // the page's Shared dialog's Narration button pressed: [its text before, after]
  const dlgVoice = () => A.evaluate(async () => {
    HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 200));
    const b = () => document.querySelector('[data-sh="voice"]'), was = b().textContent;
    b().click(); await new Promise(r => setTimeout(r, 300));
    const now = b().textContent; HOST.collab.dialog(false);
    return [was, now];
  });
  const lookOfRoom = async () => { const e = (await roomInfo(rc)).keys.look; return e ? { v: e.v, seq: e.seq, by: e.by } : null; };
  const WEL = H => H.evaluate(() => { window.__xr.step(); const w = HOST.collab.welcome(), O = HOST.collab.overlay();
    const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test welcome'), menuNote = L.slice(i + 1).some(e => e.ev === 'notice' && e.title === 'The menu');
    return Object.assign(w, { vis: !!(O.wel && O.wel.mesh.visible), hit: !!(O.wel && O.hit.includes(O.wel.mesh)), lu: HOST.collab.guide().status.k, menuNote }); });
  const welWhen = async (H, want, ms) => { const t0 = Date.now(); let w; do { await frames(H, 250); w = await WEL(H); } while (!want(w) && Date.now() - t0 < ms); return w; };
  try {
    // ---- the narration
    const al = (await session(H1)) && (await session(H2));
    const n1 = await nv(H1), n2 = await nv(H2), pa = await A.evaluate(() => [HOST.xr.voice(), HOST.xr.voiceWhy(), HOST.audio.muted]);
    check('narration: in a headset session it is off by default (the room never wrote it), the session\'s mute off, the story panel\'s button saying Narration off; the page\'s own off too, its mute on',
      al && [n1, n2].every(n => n.on === false && n.why === 'own' && !n.ovr && n.muted === false && n.label === 'Narration off' && n.look && !n.look.vset) && pa.join() === 'false,own,true', JSON.stringify({ n1, n2, pa }));
    // (the page's own turned on first, written to no room: the dialog's first press is then Off for all)
    await A.evaluate(() => HOST.xr.setVoiceOwn(true));
    // the page's dialog: Off for all, then On for all (each a write of look with vg moved on), both headsets following
    const d1 = await dlgVoice(), l1 = await lookOfRoom(), off1 = await voiceIs(H1, false, 'room') && await voiceIs(H2, false, 'room');
    const d2 = await dlgVoice(), l2 = await lookOfRoom(), on2 = await voiceIs(H1, true, 'room') && await voiceIs(H2, true, 'room');
    check('narration: the page\'s Shared dialog sets it for everyone (Off for all, then On for all, look\'s vg moving on each time), both headsets following',
      d1.join() === 'Narration: on,Narration: off' && d2.join() === 'Narration: off,Narration: on' && !!l1 && l1.v.voice === false && l1.v.vg === 1 && !!l2 && l2.v.voice === true && l2.v.vg === 2 &&
      l2.by === aId && off1 && on2, JSON.stringify({ d1, d2, l1, l2, off1, on2, H1: await nv(H1) }));
    // one headset's own Off (its menu's Narration row): an override for this room, kept on it, never written to the room
    const q0 = (await roomInfo(rc)).seq, lk0 = await lookOfRoom();
    const t1 = await menuTap(H1, 'voice'), own1 = await voiceIs(H1, false, 'mine');
    await frames(H2, 600);
    const o1 = await nv(H1), o2 = await nv(H2), lk1 = await lookOfRoom();
    const wrote1 = Object.entries((await roomInfo(rc)).keys).filter(([, e]) => e.seq > q0 && e.by === h1).map(([k]) => k);
    check('narration: one headset\'s own Off (its menu) is an override for this room ({ code, vg, on } kept on the headset), the other headset staying on, nothing written to the room',
      t1 && own1 && !!o1.ovr && o1.ovr.code === rc && o1.ovr.vg === 2 && o1.ovr.on === false && o2.on === true && o2.why === 'room' && !!lk1 && lk1.seq === lk0.seq && !wrote1.length,
      JSON.stringify({ t1, o1, o2, lk0, lk1, wrote1 }));
    // the other headset's story panel button (its Sound button: the narration in a session) likewise
    const p2 = await H2.evaluate(() => { HOST.cur.peek('audioToggle()'); window.__xr.step(); window.__xr.step(); return null; });
    const own2 = await voiceIs(H2, false, 'mine'), o2b = await nv(H2), lk2 = await lookOfRoom();
    check('narration: the story panel\'s button in a session turns this headset\'s narration off (an override; its label Narration off), nothing written to the room',
      p2 === null && own2 && !!o2b.ovr && o2b.ovr.on === false && o2b.label === 'Narration off' && lk2.seq === lk0.seq, JSON.stringify({ o2b, lk2 }));
    // Off for all, then On for all, from a headset's menu (the Circles tab): every override goes, both follow the room
    const m3 = await menuTap(H2, 'voiceall:off'), off3 = await voiceIs(H1, false, 'room') && await voiceIs(H2, false, 'room'), l3 = await lookOfRoom();
    const m4 = await menuTap(H2, 'voiceall:on'), on4 = await voiceIs(H1, true, 'room') && await voiceIs(H2, true, 'room'), l4 = await lookOfRoom(), o4 = [await nv(H1), await nv(H2)];
    check('narration: Off for all and On for all from a headset\'s menu (Circles) set every headset, the overrides dropped (vg moving on)',
      m3 && off3 && m4 && on4 && l3.v.voice === false && l3.v.vg === 3 && l4.v.voice === true && l4.v.vg === 4 && l4.by === h2 && o4.every(n => !n.ovr), JSON.stringify({ m3, m4, l3, l4, o4 }));
    // an override survives a new session in the same room
    await menuTap(H1, 'voice');
    const pre = await voiceIs(H1, false, 'mine');
    await H1.evaluate(() => window.__xr.end());
    const pg = await nv(H1);   // (between sessions: the page's, this device's own too since v404)
    const re = await session(H1), kept = await voiceIs(H1, false, 'mine'), o5 = await nv(H1);
    check('narration: an override survives a new session in the same room (between them the device\'s page keeps it too)',
      pre && re && kept && pg.on === false && pg.why === 'mine' && !!o5.ovr && o5.ovr.vg === 4, JSON.stringify({ pg, o5 }));
    // walking into Back to the lobby drops it: the room's again
    const SL = (await A.evaluate(() => HOST.collab.stations())).find(s => s.kind === 'lobby');
    await goRoom(H1, SL.x, 1.6, SL.z, 0);
    await frames(H1, 2500);
    const lob = await voiceIs(H1, true, 'room'), o6 = await nv(H1), dropped = await H1.evaluate(() => window.__collabLog.some(e => e.ev === 'narration own dropped' && e.why === 'lobby'));
    check('narration: walking into Back to the lobby drops this headset\'s own (the room\'s again)', lob && !o6.ovr && dropped, JSON.stringify({ o6, dropped }));
    // the page's bar (v404: the Narration button beside Sound, in a story with a recording): with the room's narration on and
    // this page's sound off it says off, and a press turns the sound on here; then its presses are this page's alone (an
    // override, as a headset's own: no key written, both headsets as they were), as its title says; the Shared dialog's are
    // for everyone and drop it. (Real clicks: only a tap starts the sound, and the button says on only once it runs; a
    // second between them, since a press just after the sound's start switches nothing)
    const barV = () => A.evaluate(() => { const b = document.getElementById('btnVoice'), o = localStorage.getItem('xrNarrRoom'); return [HOST.audio.muted, b.textContent, b.title, HOST.xr.voice(), HOST.xr.voiceWhy(), o ? JSON.parse(o).on : 'none', HOST.collab.look().voice].join('|'); });
    const press = async () => { await A.click('#btnVoice', { timeout: 8000 }); await new Promise(r => setTimeout(r, 1200)); };
    const both = async (on, why) => await voiceIs(H1, on, why) && await voiceIs(H2, on, why);
    await A.evaluate(k => HOST.start(k), 'airports'); await ready(A, 'airports');
    const lb0 = await lookOfRoom(), v0 = await barV(); await press();
    const v1 = await barV(); await press();
    const v2 = await barV(); await frames(H1, 600); await frames(H2, 600);
    const hOn = await both(true, 'room'); await press();
    const v3 = await barV(); await press();
    const v4 = await barV(), lb4 = await lookOfRoom();
    check('narration: the page\'s bar button is this page\'s alone in a room (an override, as its title says): off, on and off again there, both headsets on throughout, nothing written to the room',
      v0 === 'true|Narration off|Turn the sound on (narration and effects)|true|room|none|true' && v1 === 'false|Narration on|Narration on this device only: turn it off|true|room|none|true' &&
      v2 === 'false|Narration off|Narration on this device only: turn it on|false|mine|false|true' && hOn && v3 === 'false|Narration on|Narration on this device only: turn it off|true|mine|true|true' && v4 === v2 &&
      await both(true, 'room') && lb4.seq === lb0.seq, JSON.stringify({ v0, v1, v2, v3, v4, hOn, lb0, lb4 }));
    const d5 = await dlgVoice(), off5 = await both(false, 'room'), v5 = await barV(), d6 = await dlgVoice(), on6 = await both(true, 'room'), v6 = await barV(), lb6 = await lookOfRoom();
    check('narration: the Shared dialog\'s Narration is for everyone (off, then on, in both headsets) and drops the page\'s own',
      d5.join() === 'Narration: on,Narration: off' && off5 && v5 === 'false|Narration off|Narration on this device only: turn it on|false|room|none|false' && d6.join() === 'Narration: off,Narration: on' && on6 &&
      v6 === v1 && lb6.v.voice === true && lb6.v.vg === lb0.v.vg + 2 && lb6.by === aId, JSON.stringify({ d5, d6, off5, on6, v5, v6, lb6 }));
    // nothing of an override ever written to the room: look only from the page and H2's room-wide presses
    const wroteAll = Object.entries((await roomInfo(rc)).keys).filter(([k, e]) => e.by === h1 && /look|voice|narr/.test(k)).map(([k]) => k);
    check('narration: no override was written to the room (the headset with its own wrote no look)', !wroteAll.length, JSON.stringify(wroteAll));
    // ---- the welcome (Getting around), on H2: asked first, not before lining up, then once
    await A.evaluate(() => HOST.collab.setAsk(true));
    await until(H2, () => HOST.collab.askFirst(), null, 8000);
    await H2.evaluate(() => window.__collabLog.push({ ev: 'test welcome' }));
    await session(H2, { welcome: true, later: true });
    const w0 = await welWhen(H2, w => w.done, 3500);
    const lined = await lineUpH(H2), w1 = await welWhen(H2, w => w.shown, 10000);
    // (pointable since v182, the owner's note: the trigger on it closes it at once, welClose('pressed'); this check said
    // "not pointable" from v124 and stayed red from then on)
    check('welcome: not before this headset is lined up; then once, asked first: the trigger\'s words and the controllers\' buttons, in front of it, pointable, no notice The menu',
      !w0.done && w0.lu !== 'ok' && lined && w1.shown && w1.vis && w1.hit && w1.lu === 'ok' && w1.mode === 'ask' && !w1.hands &&
      /Point at a circle's card or icon and press the trigger to go in\./.test(w1.text) && /Trigger \(index finger\): click\./.test(w1.text) &&
      /Grip \(middle finger\): grab and move things\./.test(w1.text) && /Click a stick: the menu\./.test(w1.text) && !w1.menuNote, JSON.stringify({ w0, w1 }));
    // the menu opening closes it early, and it does not come back this session
    await H2.evaluate(() => { HOST.collab.panelOpen(true); window.__xr.step(); window.__xr.step(); });
    const w2 = await WEL(H2);
    await H2.evaluate(() => HOST.collab.panelOpen(false));
    const w3 = await welWhen(H2, w => w.shown, 3000);
    check('welcome: the menu opening closes it early, and it does not come again in the same session', !w2.shown && !w2.vis && !w3.shown && w3.at === w1.at, JSON.stringify({ w2, w3 }));
    // walked into: the walk's words
    await A.evaluate(() => HOST.collab.setAsk(false));
    await until(H2, () => !HOST.collab.askFirst(), null, 8000);
    await session(H2, { welcome: true });
    const w4 = await welWhen(H2, w => w.shown, 10000);
    check('welcome: a new session shows it again; with the circles walked into, the walk\'s words', w4.shown && w4.mode === 'walk' && /Walk into a circle to go in\./.test(w4.text) && w4.at > 0, JSON.stringify(w4));
    // not while the room setup guide shows (the menu with it), then once it is closed
    await session(H2, { welcome: true, later: true });
    await H2.evaluate(() => HOST.collab.guideOpen(1));
    await lineUpH(H2);
    const w5 = await welWhen(H2, w => w.done, 3500), g5 = await H2.evaluate(() => HOST.collab.guide().open);
    await H2.evaluate(() => HOST.collab.panelOpen(false));
    const w6 = await welWhen(H2, w => w.shown, 8000);
    check('welcome: not while the room setup guide shows; once it is closed, it shows', g5 && !w5.done && w6.shown, JSON.stringify({ g5, w5, w6 }));
    // tracked hands (the left input source a hand), asked first: the pinch's words, no grip
    await A.evaluate(() => HOST.collab.setAsk(true));
    await until(H2, () => HOST.collab.askFirst(), null, 8000);
    await session(H2, { welcome: true, hands: true });
    const w7 = await welWhen(H2, w => w.shown, 10000);
    check('welcome: with tracked hands, the pinch\'s words (a pinch clicks, two of the left hand open the menu; nothing grabs)', w7.shown && w7.hands && w7.mode === 'ask' &&
      /pinch to go in\./.test(w7.text) && /Pinch: click\./.test(w7.text) && /Pinch twice with your left hand: the menu\./.test(w7.text) && !/Grip|Trigger/.test(w7.text), JSON.stringify(w7));
    // ---- leaving the room drops an override; outside a room the welcome comes 2.5 s in, never in camera mode
    await menuTap(H1, 'voice');
    const pre8 = await voiceIs(H1, false, 'mine');
    await H1.evaluate(() => HOST.collab.leave());
    const o8 = await nv(H1);
    check('narration: leaving the room drops this headset\'s own (outside a room the headset\'s own: off, never turned on here)', pre8 && !o8.ovr && o8.on === false && o8.why === 'own', JSON.stringify(o8));
    await H1.evaluate(() => { HOST.collab.cameraMode = () => true; });
    await session(H1, { welcome: true, later: true });
    const w8 = await welWhen(H1, w => w.done, 4000);
    await H1.evaluate(() => { delete HOST.collab.cameraMode; });
    const w9 = await welWhen(H1, w => w.shown, 4000);
    check('welcome: outside a room it shows a moment into the session (no circles\' line), never in camera mode', !w8.done && w9.shown && w9.mode === '' && /Getting around Trigger/.test(w9.text), JSON.stringify({ w8, w9 }));
  } finally {
    for (const H of [H1, H2]) await H.evaluate(() => { if (HOST.session) window.__xr.end(); }).catch(() => {});
    for (const p of [A, H1, H2]) await p.context().close();
  }
}
// --------------------------- the narration in headsets and the welcome (a room of its own) --
def('narrationRound', { flag: 'narration', about: 'only the narration in headsets and the welcome: narrationRound, in a room of its own (main)', main: true, stories: false }, () => narrationRound());
