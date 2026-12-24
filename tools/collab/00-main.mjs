// It starts its own relay (relay/server.mjs --static .) on a free port, so no other server is needed, and
// checks: a page served by the relay starts a room; a mistyped code makes no room; Arrange all's two rows; three
// pages see the same stations; Remove asks first; per story in STORIES (below) play, pause, a jump and mode
// changes reach a following page (within 5 s: a busy machine is slow), the explore state round-trips both ways
// and the story's effect reaches the others; two people changing different controls at once both keep their
// change; a switch asked for while a story loads is not lost; a story picked by hand stops following; the stories'
// sound effects (on the first story followed: every page at the station plays the same cues at the same moment, a pause
// on one stops them on all, a page joining mid-play plays none of the past ones, a slideshow stop plays none past it;
// the flock's falcon and the robots' crumbs sounding on the others: STORIES' sound); no writes while idle (no ping-pong); a late joiner gets everything; a page follows a pretend person in a headset (from the
// people list's Follow: the station they walk into, switching as they walk, staying when they step out of every circle,
// stopping when they leave, or when the page follows a station or picks a story by hand; the dialog's line "Following
// <name> (at <story>)"); a relay restart is survived; the headsets' settings
// (labels, cards, free moving) are the room's: labels on top and cards in 3D in a room without them, set on one page, in the Shared
// dialog or the headset's menu for every page and headset, never refused by the circles lock, kept across a relay
// restart and in a room on this device, free moving off taking the turns out of places and panels, and a free grip
// at a station turning the scene and the panel for everyone; a station's panels (shown, controls only, hidden: key
// st.<id>.ui) and its story's lock set in a page's Shared dialog or a headset's menu, with the circles locked too, for
// everyone at that circle and no other, kept across a relay restart; a pretend headset (fake local-floor and shared spaces,
// as tools/smoke.mjs pretends) aligns from a published frame, shows no story and no Stories screen away from every
// station (the story hidden, not pointable, paused, nothing written), stands at its station once it walks into its
// circle (the others then icons only, a ring within 2 m), stays there when taken off and on again, never shows a Stories screen in a room,
// stays in its story when it walks out (shown, playing, in step both ways; a story is left only by walking into another
// circle) and nothing happens when it walks back in,
// sends its rays in room coordinates, re-aligns when the frame moves, switches story by walking to another station
// (and takes its state; the trigger on a card runs nothing from afar), lets the story's own panel win over a card
// behind it, has Sound check in its menu; a headset without a shared space calibrates from two marks (its panel's
// Stop calibrating still works), saves the frame with an anchor at mark A and finds it again next time; a VR
// headset asks once whether it is in the room, and takes its own floor when elsewhere; the headset's menu (closed
// at first, nothing at the wrist, a notice saying how to open it; opened by either stick's click or two quick
// pinches of the left hand pointing at nothing, floating in front of you, carried by the grip, closing by itself
// unused; four tabs, the Story tab working the story's own panels, Exit under Settings); a headset in an empty room sees only the menu, opened by
// itself, and leaving the room brings its Stories screen back. Then peer to peer (no relay: pages whose relay calls go
// nowhere, as on GitHub Pages, introduced by the relay's own introduction server at /peerjs, so nothing goes to the
// internet): a page starts a room and hosts it, two more join by its link (the dialog says who hosts it); Arrange all,
// presence, play, pause and a
// jump at a station, an explore state both ways; the host leaves and the page longest in the room takes it over (the
// stations and keys kept, the station's clock without a jump though the new host's own clock is 3 s off), the other
// follows it, the old host comes back as a guest; a host that falls silent (its id still held) is replaced once its id
// is free; an introduction server that cannot be reached leaves the room on this device; a relay that cannot be
// reached as a room is joined makes it peer to peer; a headset that hosts hands the room to the first screen that
// joins. --shots also saves pictures (the Shared dialog on a desktop and a phone, eight pretend headset views). --quick
// runs only the last story of STORIES in the per-story part (for a quicker run while working on the rest); --p2p runs
// only the peer-to-peer part (--design, the design room in a room, is gone since v217: the design room is parked); --follow only
// following a person (a room of its own with two stations; with --shots the people list with Follow and the dialog
// following someone; first a page that follows a circle while its first story still loads, which stays at it); --circles only the ten-headset round (headsetRound: a room of its own with three stations; rings
// only in a circle and a ring's card on pointing, people at your circle, the two locks; with --shots its pictures);
import path from 'path';
import fs from 'fs';
import { angle, base, browser, check, clockOf, def, dist, errors, fmt, near, open, peek, port, r3, ready, roomInfo, round, shots, sleep, startRelay, stateOf, stationOf, stopRelay, until } from './head.mjs';
import { HEADSET_STORY, MOVE_STORY, OTHER_STORY, PICK_STORY, STORIES, iconsNamed } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, TIP, apply, awaySpot, frameFor, frames, goRoom, headAt, headView, ownPose, personFollow, pointAt, rigAt, rigOf, ringAt, rot, setRoom, sleepWake, spaceBack, standbySteps, unapply, unit, walk, xrInstall } from './kit.mjs';

// ---- the stations' icons in a headset in a room (with a pretend headset H aligned in the room; S any station, to find a
// spot away from them all): every station's icon built from its story's miniature (its package's minis.js since v190, the
// entry's icon), in its colour and turning (hidden but built when the headset is in a circle already); the menu's Add here
// lists the pages that are not stories (STORY_EXTRA: the studio since the design room was parked, v217) after the stories
async function headsetIcons(H, S) {
  const step = n => frames(H, n);
  const press = id => H.evaluate(async id => {
    const X = window.__xr; X.step(); X.step();
    const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn();
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
    return !!(r && r.fn);
  }, id);
  const ids = () => H.evaluate(() => { window.__xr.step(); window.__xr.step(); return HOST.collab.menuIds(); });
  // away from every station, facing the room's origin
  const sp = await awaySpot(H, S);
  await goRoom(H, sp[0], 1.6, sp[1], Math.atan2(sp[0], sp[1]));
  await step(800);
  // every station's icon: its miniature, in its colour, turning
  // (the icon each story's own record names, its story.json (stories.mjs iconsNamed), not the page's entry: one the page
  // dropped is still wanted)
  const named = iconsNamed();
  const icons = () => H.evaluate(named => [...HOST.collab.overlay().rings].map(([id, o]) => {
    const I = o.icon, s = HOST.collab.station(id), m = s && HOST.meta(s.story);
    return { id, story: s && s.story, model: I.model, want: s ? named[s.story] || '' : '?', col: '#' + I.halo.material.color.getHexString(), wcol: m && m.col.toLowerCase(), a: I.spin.rotation.y,
      tris: (I.mesh.geometry.attributes.position.count + (I.see ? I.see.geometry.attributes.position.count : 0)) / 3, on: I.g.visible && I.k > 0.9 };
  }), named);
  // (a story whose story.json names no icon, a new one or an example, has no miniature: its station shows the fallback
  // shape, in its colour and turning; the second modularity review, row 5. One that names an icon waits for its
  // miniature, and a ring with no station (want '?') fails below)
  const built = await until(H, named => { window.__xr.step(); return [...HOST.collab.overlay().rings].every(([id, o]) => { const s = HOST.collab.station(id); return !!s && (o.icon.model || !named[s.story]); }); }, named, 20000);
  const i0 = await icons();
  // (a headset that has walked into a circle sees the others' icons, not its own station's)
  const own = await H.evaluate(() => (HOST.collab.live() ? HOST.collab.mine() : ''));
  // (frames until each has turned, up to 5 s: a page drawing in software can draw none in 400 ms)
  let i1 = [];
  for (let k = 0; k < 12; k++) { await step(400); i1 = await icons(); if (i1.every((x, j) => x.id === own || angle(x.a, i0[j].a) > 0.05)) break; }
  const bad = i1.filter((x, k) => !(x.story && (x.want ? x.model && x.model === x.want && x.tris > 300 : !x.model && x.tris > 0) && x.col === x.wcol && (x.id === own ? !x.on : x.on && angle(x.a, i0[k].a) > 0.05)));
  check(`icons: every station's icon is built from its story's miniature (its package's minis.js), in its colour and turning${own ? ' (but its own station\'s: the headset is in its circle)' : ''}`,
    built && i1.length > 5 && !bad.length, JSON.stringify({ built, n: i1.length, bad }));
  // Add here lists the pages that are not stories after the stories
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await press('addpage');
  const addIds = (await ids()).filter(x => x.startsWith('add:'));
  await press('add:cancel');
  const [nStories, extra] = await H.evaluate(() => [HOST.stories().length, (self.STORY_EXTRA || []).map(m => m.key)]);
  check('icons: the menu\'s Add here lists the studio after the stories (then All stories and Back to the lobby; no design room since v217)',
    addIds.slice(nStories).join() === extra.concat('all', 'lobby', 'cancel').map(k => 'add:' + k).join() && addIds[nStories] === 'add:studio' && !addIds.includes('add:design'), addIds.join());
  await H.evaluate(() => HOST.collab.panelOpen(false));
}

let code = '', NST = 0;   // the room's code; how many stories (one station each after Arrange all)
let slidesSeen = false;   // the slideshow's stop and Next in a room: checked on the first story followed
  // (the main run's own part, the per-story part and the pretend headset in the main room, is one round: a thrown error
  // there is its FAIL, and the rounds after it still run; its pictures (--shots) are taken at its end)
def('main run (per story, three pages, the pretend headset)', { about: 'the main run\'s own part: rooms, per story in STORIES, three pages, the pretend headset, following a person in the main room', main: true, stories: true }, async () => {
  // ------------------------------------------------------------ rooms --
  const A = await open('#stories');
  check('a page served by the relay finds it', await A.evaluate(async () => { await HOST.collab.detect(); return HOST.collab.relay === location.origin; }));
  await A.evaluate(() => HOST.collab.create());
  check('a page starts a room', await until(A, () => HOST.collab.status === 'open' && /^#s=[A-Z]{3}$/.test(location.hash), null, 10000));
  code = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(() => HOST.collab.arrange({ x: 0, z: 0, yaw: 0 }));
  check('Arrange all makes a station for every story', await until(A, () => HOST.collab.stations().length === HOST.list.length && !HOST.collab.internals().pending.size, null, 3000));
  const B = await open('#s=' + code), C = await open('#s=' + code);
  // (n: the stations the room has; once the Experiments are added below, NST: v226 and before always waited for the main
  // set's count, which a page in the main room never reached after that, so each such wait ran out its 20 s unseen)
  const st7 = (p, n) => until(p, n => HOST.collab.status === 'open' && HOST.collab.stations().length === (n || HOST.list.length), n || 0, 20000);
  await st7(B); await st7(C);
  const sts = p => p.evaluate(() => JSON.stringify(HOST.collab.stations()));
  const sa = await sts(A);
  check('three pages in the room see the same stations', sa === await sts(B) && sa === await sts(C));
  const others = [B, C];
  // Arrange all (from the room's origin, facing -z): a row of half the stories (rounded up) 1.2 m ahead and the rest 2.6 m behind,
  // 2.4 m apart, all facing away (so a station's own 1.1 m zone never touches another's)
  const arranged = JSON.parse(sa), keys = await A.evaluate(() => HOST.list.map(m => m.key));
  NST = keys.length;
  const front = Math.ceil(NST / 2), wantSpot = i => (i < front ? [(i - (front - 1) / 2) * 2.4, -1.2] : [(i - front - (NST - front - 1) / 2) * 2.4, -3.8]);
  const spotsOk = keys.every((k, i) => { const s = arranged.find(x => x.story === k); return s && near([s.x, s.z], wantSpot(i), 1e-3) && Math.abs(s.yaw) < 1e-3; });
  let closest = Infinity;
  for (const a of arranged) for (const b of arranged) if (a !== b) closest = Math.min(closest, Math.hypot(a.x - b.x, a.z - b.z));
  check(`Arrange all: two rows (${Math.ceil(NST / 2)} + ${Math.floor(NST / 2)}), spots 2.4 m apart, the rows 2.6 m apart, all facing away from you`, spotsOk && closest > 2.2 - 1e-6,
    arranged.map(s => `${s.story} ${s.x},${s.z} ${s.yaw}`).join('; '));
  // the Experiments set's stories (v188: proteins, the flock, the robots ...) are never placed by Arrange all: Add places
  // them, in a third row here, for the rounds that walk to them (HEADSET_STORY, PICK_STORY) and the second station followed
  // back to back (robots): those whatever STORIES holds (--quick keeps only its last story, which had left the following
  // a person block with no PICK_STORY station, a TypeError, and the back-to-back check following a station that was not there)
  const exps = await A.evaluate(keys => HOST.packages.experiments().map(m => m.key).filter(k => keys.includes(k)), Object.keys(STORIES).concat([HEADSET_STORY, PICK_STORY, OTHER_STORY, MOVE_STORY, 'robots']));
  check('Arrange all leaves the Experiments set out (every station a story of the main set)', arranged.every(s => keys.includes(s.story)) && !arranged.some(s => exps.includes(s.story)), JSON.stringify({ exps }));
  await A.evaluate(ks => ks.forEach((k, i) => HOST.collab.add(k, { x: (i - (ks.length - 1) / 2) * 2.4, z: -6.4, yaw: 0 })), exps);
  NST += exps.length;
  for (const p of [A, B, C]) await until(p, n => HOST.collab.stations().length === n && !HOST.collab.internals().pending.size, NST, 10000);
  // a mistyped code (or an old link) makes no room: the page says so and stays out
  const E = await open('#stories');
  const bad = 'QQZ' === code ? 'QQY' : 'QQZ';
  // (joined once the story behind its Stories screen is built: a page drawing in software beside three others could miss
  // the 6 s a relay has to answer a join, and the room then goes peer to peer, as when a relay cannot be reached)
  await until(E, () => !HOST.cur || !!(HOST.cur.collab && HOST.cur.collab.scene()), null, 60000);
  await E.evaluate(async c => { await HOST.collab.detect(); HOST.collab.join(c); }, bad);
  const out = await until(E, () => !HOST.collab.joined && /no room/i.test(HOST.collab.internals().note), null, 15000);
  const listed = (await (await fetch(base() + 'api/rooms')).json()).some(r => r.code === bad);
  check('a code with no room behind it makes no room: the page says so and stays out', out && !listed,
    `${await E.evaluate(() => HOST.collab.status + ' ' + HOST.collab.via + ' ' + HOST.collab.internals().note + ' | ' + (window.__collabLog || []).slice(-8).map(e => e.ev + (e.reason ? ':' + e.reason : '') + (e.code !== undefined ? ':' + e.code : '')).join(', '))}, listed ${listed}`);
  await E.context().close();
  // Remove asks first ("Remove for everyone?"), and only a second press removes the station, for everyone
  const rmId = await stationOf(A, 'airports');
  await A.evaluate(() => HOST.collab.dialog(true));
  await sleep(200);
  // (both presses in one go, with no wait between: a page busy building shaders in software can block for
  // longer than the 3 s the first press lasts, which would only arm Remove again)
  const rm = await A.evaluate(id => {
    const q = () => document.querySelector(`[data-sh="remove:${id}"]`);
    q().click();
    const text = q() && q().textContent, still = !!HOST.collab.station(id);
    q().click();
    return { text, still };
  }, rmId);
  const gone = await until(B, id => !HOST.collab.station(id), rmId, 5000);
  check('Remove asks first (Remove for everyone?), and a second press removes the station for everyone', rm.text === 'Remove for everyone?' && rm.still && gone,
    `first press: ${rm.text}, still there ${rm.still}, then gone ${gone} (A: ${await A.evaluate(id => !!HOST.collab.station(id), rmId)})`);
  // the room map: a station's dot dragged moves it, its square dragged turns it, for everyone
  const mapT = await A.evaluate(async () => {
    const cv = document.querySelector('#shMap'), s = HOST.collab.stations().find(x => x.story === 'proteins') || HOST.collab.stations()[0];
    for (let k = 0; k < 20 && !HOST.collab.mapView(); k++) await new Promise(r => setTimeout(r, 100));   // drawn by the pump
    const tf = HOST.collab.mapView();
    if (!tf || !s) return { err: 'no map' };
    const r = cv.getBoundingClientRect(), ev = (type, x, z) => cv.dispatchEvent(new PointerEvent(type, { clientX: r.left + tf.X(x), clientY: r.top + tf.Y(z), pointerId: 7, buttons: type === 'pointerup' ? 0 : 1, bubbles: true }));
    ev('pointerdown', s.x, s.z); ev('pointermove', s.x + 0.5, s.z + 0.3); await new Promise(r => setTimeout(r, 150)); ev('pointermove', s.x + 1, s.z + 0.6); ev('pointerup', s.x + 1, s.z + 0.6);
    const m = HOST.collab.station(s.id), tf2 = HOST.collab.mapView(), r2 = cv.getBoundingClientRect(), a = s.yaw + Math.PI / 2;
    const at = (x, z) => ({ clientX: r2.left + tf2.X(x), clientY: r2.top + tf2.Y(z), pointerId: 8, bubbles: true });
    cv.dispatchEvent(new PointerEvent('pointerdown', at(m.x - 1.4 * Math.sin(m.yaw), m.z - 1.4 * Math.cos(m.yaw))));
    cv.dispatchEvent(new PointerEvent('pointermove', Object.assign(at(m.x - 1.4 * Math.sin(a), m.z - 1.4 * Math.cos(a)), { buttons: 1 })));
    cv.dispatchEvent(new PointerEvent('pointerup', at(m.x - 1.4 * Math.sin(a), m.z - 1.4 * Math.cos(a))));
    const after = HOST.collab.station(s.id), lockB = document.querySelector('[data-sh="lock"]');
    lockB.click(); await new Promise(r => setTimeout(r, 300));
    const tf3 = HOST.collab.mapView(), r3 = cv.getBoundingClientRect(), at3 = (x, z, b) => ({ clientX: r3.left + tf3.X(x), clientY: r3.top + tf3.Y(z), pointerId: 9, buttons: b, bubbles: true });
    cv.dispatchEvent(new PointerEvent('pointerdown', at3(after.x, after.z, 1))); cv.dispatchEvent(new PointerEvent('pointermove', at3(after.x - 1, after.z, 1)));
    cv.dispatchEvent(new PointerEvent('pointerup', at3(after.x - 1, after.z, 0)));
    const still = HOST.collab.station(s.id), arrOff = document.querySelector('[data-sh="arrange"]').disabled, label = lockB.textContent;
    const followed = HOST.collab.internals().follow;   // (a drag on the locked map is no click: it follows nothing)
    lockB.click(); await new Promise(r => setTimeout(r, 300));
    return { id: s.id, from: [s.x, s.z, s.yaw], moved: [m.x, m.z], turned: after.yaw, follow: HOST.collab.internals().follow, locked: { kept: Math.abs(still.x - after.x) < 1e-6, arrOff, label, followed, unlocked: !HOST.collab.locked } };
  });
  const mapB = !mapT.err && await until(B, ([id, x, z, yaw]) => { const s = HOST.collab.station(id); return !!s && Math.abs(s.x - x) < 0.005 && Math.abs(s.z - z) < 0.005 && Math.abs(Math.sin(s.yaw - yaw)) < 0.005; },
    [mapT.id, mapT.from[0] + 1, mapT.from[1] + 0.6, mapT.from[2] + Math.PI / 2], 6000);   // (another page drawing in software may answer late)
  check('the room map: a station\'s dot dragged moves it and its square dragged turns it, for everyone (a drag follows nothing)', !mapT.err &&
    near(mapT.moved, [mapT.from[0] + 1, mapT.from[1] + 0.6], 0.005) && Math.abs(Math.sin(mapT.turned - mapT.from[2] - Math.PI / 2)) < 0.005 && !mapT.follow && mapB, JSON.stringify(mapT));
  check('the room map: with the circles locked (Lock circles) a station cannot be dragged and Arrange all is off; unlocked again', !mapT.err &&
    mapT.locked.kept && mapT.locked.arrOff && mapT.locked.label === 'Unlock circles' && !mapT.locked.followed && mapT.locked.unlocked, JSON.stringify(mapT.locked));
  await A.evaluate(() => { HOST.collab.dialog(false); HOST.collab.arrange({ x: 0, z: 0, yaw: 0 }); });
  await st7(B, NST); await st7(C, NST);

  // ----------------------------------------- the headsets' settings --
  // labels (the scenes' small ones) and cards (the story panels, station cards and name tags), each on top, in 3D or
  // hidden and free moving are the room's, the same on every page and headset in it (key look; subtitles the room's
  // default since v215, each device's own choice over it): a room without the key gives labels on top, cards in 3D and
  // no subtitles; set on one page, the others follow at once, also
  // from the Shared dialog's row and with the layout locked (it never refuses them); free moving off takes the turns out
  // of the stations' places and panels
  const LOOKS = () => [HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free()].join();
  const lookOf = p => p.evaluate(LOOKS);
  const lookIs = (p, want) => until(p, w => [HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free()].join() === w, want, 6000);   // (as subsIs: a loaded machine)
  const look0 = await Promise.all([A, B, C].map(lookOf));
  check('the headsets\' settings: a room without them gives labels on top, cards in 3D and free moving on every page',
    !(await roomInfo(code)).keys.look && look0.every(l => l === 'face,fixed,true'), look0.join('; '));
  await A.evaluate(() => HOST.xr.setLabels('hidden'));
  const lookSet = await lookIs(B, 'hidden,fixed,true') && await lookIs(C, 'hidden,fixed,true');
  await B.evaluate(() => HOST.xr.setCards('face'));
  const cardSet = await lookIs(A, 'hidden,face,true') && await lookIs(C, 'hidden,face,true');
  check('the headsets\' settings: set on one page, every other page in the room follows (the labels from one page, then the cards from another, each leaving the other)',
    lookSet && cardSet, (await Promise.all([A, B, C].map(lookOf))).join('; '));
  // subtitles (v215): the room's default, each device's own choice over it: on on one page, the others stay off and the
  // room's key unwritten; the default turned on from another, every page on (the own choice dropped)
  const subsOf = p => p.evaluate(() => [HOST.xr.subs(), HOST.collab.look().subs].join());
  const subsIs = (p, want) => until(p, w => HOST.xr.subs() === w, want, 6000);   // (a loaded machine can take a few seconds)
  const subs0 = await Promise.all([A, B, C].map(subsOf));
  await A.evaluate(() => HOST.xr.setSubs(true)); await sleep(1500);
  const subs1 = await Promise.all([A, B, C].map(subsOf)), rkS = (await roomInfo(code)).keys.look;
  await B.evaluate(() => HOST.xr.setSubsDefault(true));
  const subsSet = await subsIs(A, true) && await subsIs(C, true) && await subsIs(B, true) && await A.evaluate(() => HOST.collab.subsOwn() === null);
  check('the headsets\' settings: subtitles off in a room without them; one page\'s own choice stays its own (no key written); the room\'s default turned on, on on every page', subs0.every(v => v === 'false,false') &&
    subs1.join(';') === 'true,false;false,false;false,false' && !(rkS && rkS.v && rkS.v.subs) && subsSet, subs0.join('; ') + ' -> ' + subs1.join('; ') + ' ' + JSON.stringify(rkS) + ' -> ' + (await Promise.all([A, B, C].map(subsOf))).join('; '));
  // the two sound switches (the owner, 30 October 2026): sound effects and narration, the room's too, for every page and
  // headset in it (key look: sfx, voice); a room without them leaves each page its own: the effects on, the narration off (v404);
  // the narration turned on on one page, on on every page; both turned off there, off on every page
  const SND = () => [HOST.xr.sfx(), HOST.xr.voice(), HOST.sfx.on(), HOST.collab.look().sfx, HOST.collab.look().voice].join();
  const sndOf = p => p.evaluate(SND), sndIs = (p, want) => until(p, w => [HOST.xr.sfx(), HOST.xr.voice(), HOST.sfx.on(), HOST.collab.look().sfx, HOST.collab.look().voice].join() === w, want, 6000);
  const snd0 = await Promise.all([A, B, C].map(sndOf));
  await A.evaluate(() => HOST.xr.setVoiceAll(true));
  const sndOn = await sndIs(B, 'true,true,true,true,true') && await sndIs(C, 'true,true,true,true,true');
  await A.evaluate(() => { HOST.sfx.set(false); HOST.xr.setVoiceAll(false); });
  const sndSet = sndOn && await sndIs(B, 'false,false,false,false,false') && await sndIs(C, 'false,false,false,false,false');
  check('the sound switches: sound effects on and narration off in a room without them; the narration turned on on one page, on on every page in the room; both turned off, off on every page',
    snd0.every(v => v === 'true,false,true,true,false') && sndSet, snd0.join('; ') + ' -> ' + (await Promise.all([A, B, C].map(sndOf))).join('; '));
  // a station's scene turned and its panel tilted (as a free grip leaves them), and the layout locked; then B's
  // Shared dialog: labels on top, cards hidden, free moving off
  const tId = await stationOf(A, 'lbi'), kTp = 'st.' + tId + '.place', kTn = 'st.' + tId + '.panel';
  await A.evaluate(([a, b]) => {
    HOST.collab.publish([[a, { x: 0.1, y: 0, z: -0.2, s: 1, q: [0, 0.7071, 0, 0.7071], story: 'lbi' }], [b, { x: -0.5, y: 1.5, z: -0.6, yaw: 0.3, q: [0.2, 0.1, 0, 0.9747], story: 'lbi' }]]);
    HOST.collab.lock(true);
  }, [kTp, kTn]);
  const turned = await until(B, k => HOST.collab.locked && !!HOST.collab.val(k) && !!HOST.collab.val(k).q, kTp, 3000);
  const dlg = await B.evaluate(async () => {
    HOST.collab.dialog(true); await new Promise(r => setTimeout(r, 300));
    const sl = document.querySelector('#shLabels'), sc = document.querySelector('#shCards'), fb = document.querySelector('[data-sh="free"]'), sb = document.querySelector('[data-sh="subs"]'),
      shown = sl && sl.value, shownC = sc && sc.value, subs = sb && sb.textContent;
    const xb = document.querySelector('[data-sh="sfx"]'), vb = document.querySelector('[data-sh="voice"]'), snd = [xb.textContent, vb.textContent, document.querySelector('.sh-sound span').textContent].join();
    sl.value = 'face'; sl.dispatchEvent(new Event('change', { bubbles: true })); sc.value = 'hidden'; sc.dispatchEvent(new Event('change', { bubbles: true }));
    fb.click(); sb.click(); xb.click(); vb.click();
    await new Promise(r => setTimeout(r, 300));
    const out = { shown, shownC, sel: sl.value, selC: sc.value, btn: fb.textContent, subs, sbtn: sb.textContent, snd, snd2: [xb.textContent, vb.textContent].join() };
    HOST.collab.dialog(false);
    return out;
  });
  const lk2 = await lookIs(A, 'face,hidden,false') && await lookIs(C, 'face,hidden,false') && await subsIs(A, false) && await subsIs(C, false) &&
    await sndIs(A, 'true,true,true,true,true') && await sndIs(C, 'true,true,true,true,true');
  for (let k = 0; k < 15 && ((await roomInfo(code)).keys[kTp] || { v: {} }).v.q; k++) await sleep(200);
  const rk2 = (await roomInfo(code)).keys, unq = !!rk2[kTp] && !rk2[kTp].v.q && !!rk2[kTn] && !rk2[kTn].v.q && rk2[kTn].v.yaw === 0.3;
  const aUnq = await A.evaluate(([a, b]) => !HOST.collab.val(a).q && !HOST.collab.val(b).q, [kTp, kTn]);
  check('the headsets\' settings and the sound switches: the Shared dialog\'s rows set them for everyone, also with the layout locked; free moving off takes the turns out of the stations\' places and panels',
    turned && dlg.shown === 'hidden' && dlg.shownC === 'face' && dlg.sel === 'face' && dlg.selC === 'hidden' && dlg.btn === 'Moving: facing you' && dlg.subs === 'Subtitles at the start: on' && dlg.sbtn === 'Subtitles at the start: off' && lk2 && unq && aUnq &&
      dlg.snd === 'Sound effects: off,Narration: off,For everyone in this room, pages and headsets:' && dlg.snd2 === 'Sound effects: on,Narration: on' &&
      !!rk2.look && rk2.look.v.labels === 'face' && rk2.look.v.cards === 'hidden' && rk2.look.v.free === false && rk2.look.v.subs === false && rk2.look.v.sfx === true && rk2.look.v.voice === true,
    JSON.stringify({ turned, dlg, lk2, place: rk2[kTp], panel: rk2[kTn], look: rk2.look }));
  await A.evaluate(([a, b]) => { HOST.collab.lock(false); HOST.collab.publish([[a, null], [b, null]]); HOST.xr.setLabels('face'); HOST.xr.setCards('fixed'); HOST.xr.setFree(true); }, [kTp, kTn]);
  await lookIs(B, 'face,fixed,true'); await lookIs(C, 'face,fixed,true');

  // ------------------------------------------------- each story, followed --
  const noState = [];   // (the stories with no shared state, counted at the end of this part)
  for (const [key, T] of Object.entries(STORIES)) {
    const id = await stationOf(A, key);
    for (const p of [A, B, C]) { await p.evaluate(i => HOST.collab.follow(i), id); }
    for (const p of [A, B, C]) await ready(p, key);
    // (and closes the Stories screen, also where the story was loaded already: while it shows, nothing syncs)
    const shown = await Promise.all([A, B, C].map(p => p.evaluate(() => HOST.curKey + (HOST.picking ? ' on its Stories screen' : ''))));
    check(`${key}: Follow shows the station's story on every page`, shown.every(k => k === key), shown.join(', '));
    await until(B, () => !HOST.cur.peek('APP.playing'), null, 3000);
    const t0 = Date.now(), from = (await clockOf(A))[2];
    await peek(A, 'APP.playing || APP.togglePlay()');
    check(`${key}: play reaches a following page`, await until(B, () => HOST.cur.peek('APP.mode === "story" && APP.playing'), null, 5000));
    await sleep(1500);
    // read just after the shell's five-times-a-second check (a page rendering a frame a second, as headless
    // software WebGL can, falls behind between two checks: the stories cap a frame's step at 0.1 s), after five
    // checks in a row, and keep the read nearest the clock: a long frame can still come between a check and a read
    const reads = await B.evaluate(() => new Promise(r => {
      const C = HOST.collab.internals(), out = []; let p0 = C.pumpAt;
      const iv = setInterval(() => { if (C.pumpAt !== p0) { p0 = C.pumpAt; out.push([HOST.cur.peek('APP.t'), Date.now()]); if (out.length === 5) { clearInterval(iv); r(out); } } }, 1);
    }));
    // (the time each read should show: the station's play key as the relay holds it, its t at its stamp at, on the relay's
    // clock, which is this machine's; v226 and before counted from this script's own moment before asking A to play, so
    // the time A took to publish under load came off the page's lead and the check failed on a busy machine)
    const pv = ((await roomInfo(code)).keys['st.' + id + '.play'] || {}).v || {};
    const [run, ran] = reads.map(([v, at]) => [v, pv.playing && Number.isFinite(pv.at) ? (+pv.t || 0) + (at - pv.at) / 1000 : from + (at - t0) / 1000]).sort((a, b) => Math.abs(a[0] - a[1]) - Math.abs(b[0] - b[1]))[0];
    check(`${key}: a playing station runs on the relay's clock (a following page keeps up)`, Math.abs(run - ran) < 0.45, `B at ${run.toFixed(2)} s, ${ran.toFixed(2)} s by the station's clock (${JSON.stringify(pv)})`);
    await peek(A, 'APP.togglePlay()');
    const paused = await until(B, () => !HOST.cur.peek('APP.playing'), null, 5000);
    const [ca, cb] = [await clockOf(A), await clockOf(B)];
    await sleep(500);
    const cb2 = await clockOf(B);
    check(`${key}: pause reaches it, at the same moment, and it stays there`, paused && Math.abs(ca[2] - cb[2]) < 0.3 && Math.abs(cb2[2] - cb[2]) < 0.02, `A ${ca}, B ${cb}, then ${cb2}`);
    // (to 20 s, or three fifths of a shorter story: the test benches' stories are 8 and 16 s long; at least 1 s from where
    // the clock stands, else a fifth or nine tenths of the story, whichever is farther: a jump that hardly moves the clock
    // proves nothing)
    const jt = await peek(A, '(() => { const T = typeof T_END === "number" ? T_END : 40, c = [Math.min(20, Math.round(T * 6) / 10), Math.round(T * 2) / 10, Math.round(T * 9) / 10]; return c.find(x => Math.abs(x - APP.t) >= 1) ?? c.sort((a, b) => Math.abs(b - APP.t) - Math.abs(a - APP.t))[0]; })()');
    const jFrom = (await clockOf(B))[2];
    await peek(A, `APP.seek(${jt})`);
    check(`${key}: a jump reaches it (${jFrom.toFixed(1)} to ${jt} s)`, await until(B, jt => Math.abs(HOST.cur.peek('APP.t') - jt) < 0.3, jt, 5000));
    // slideshow on page A only (a setting per device): its stop at a chapter's end pauses the station for the others
    // at that t, and its Next plays it again (once, on the first story followed here)
    if (!slidesSeen) {
      slidesSeen = true;
      // sound effects (phase 2): every page at the station plays the same story cues at the same moment (each its own,
      // off the station's clock: SFXQ.log, what each asked for); a pause on one page stops them on all; a page that joins
      // mid-play plays none of the cues it missed
      if (await peek(A, 'typeof SFXQ !== "undefined"')) {
        const cues = await peek(A, 'SFXQ.cues.map(c => [c.name, Math.round(c.n * 1000) / 1000]).sort((a, b) => a[1] - b[1])');
        const busy = cues.find(c => cues.filter(d => d[1] >= c[1] && d[1] < c[1] + 6).length >= 3) || cues[0];
        const w0 = Math.max(0, busy[1] - 2), w1 = w0 + 9, n = p => peek(p, 'SFXQ.n');
        // (a log entry's cue: one of its name at or before it, at most 1.6 s (the log keeps APP.t to the hundredth). Cues of
        // one name 1.6 s apart, as the hello story's pulse, give an entry on time two: the latest is the one it is (cueOf, for
        // a late cue), and a page's entries in order take the earliest not taken yet, the latest again only as a second
        // play (mapLog): the first of them alone counted an entry on time as the cue before, by a float's rest)
        const cuesOf = e => cues.filter(c => c[0] === e[0] && e[1] >= c[1] - 0.006 && e[1] - c[1] < 1.6), cueOf = e => cuesOf(e).pop();
        const mapLog = l => { const took = new Set(); return l.map(e => { const cs = cuesOf(e), c = cs.find(x => !took.has(x)) || cs.pop(); if (c) took.add(c); return c; }); };
        // (only what each page logged since the window began: the play and pause steps before it may have reached a cue near
        // the story's start, which a new story's busiest stretch can be; logged then, it counted twice. The entries there
        // before are marked by themselves (each a list of its own, SFXQ.log): a count of plays cannot mark them, since SFXQ.n
        // also counts the hovers, which are never logged)
        const logOf = (p, a, b) => p.evaluate(([a, b]) => HOST.cur.peek('SFXQ.log').filter(e => !window.__sfxOld.has(e) && e[2] === 'story' && e[1] > a && e[1] <= b), [a, b]);
        // each page's frames as it drew them (requestAnimationFrame: the time, its clock, playing), so that a page is
        // asked for exactly the cues its own frames reach: a cue more than 1.5 s late is dropped by design (sfxStep), and
        // three pages drawing the globe in software on a busy machine can draw one frame every few seconds (a headset
        // draws 72 to 90 a second); a page too slow for every cue is said so, not counted as hearing them
        for (const p of [A, B, C]) await p.evaluate(() => { const F = window.__sfxF = []; const f = () => { if (window.__sfxF !== F) return; F.push([performance.now(), HOST.cur.peek('APP.t'), HOST.cur.peek('APP.mode === "story" && APP.playing') ? 1 : 0]); requestAnimationFrame(f); }; requestAnimationFrame(f); });
        for (const p of [A, B, C]) await p.evaluate(() => { window.__sfxOld = new Set(HOST.cur.peek('SFXQ.log')); });
        await peek(A, `(APP.seek(${w0}), APP.playing || APP.togglePlay())`);
        for (const p of [A, B, C]) await until(p, w => HOST.cur.peek('APP.t') > w, w1, 25000);
        const logs = await Promise.all([A, B, C].map(p => logOf(p, w0, w1 + 1.6)));
        const fr = await Promise.all([A, B, C].map(p => p.evaluate(() => { const F = window.__sfxF || []; window.__sfxF = null; return F; })));
        const want = cues.filter(c => c[1] > w0 + 0.4 && c[1] <= w1), mapped = logs.map(mapLog), seqs = mapped.map(m => m.filter(Boolean).map(c => c.join(' ')));
        // a cue a page's frames reach: two frames in a row while playing, its clock before the cue and at most 1.2 s past
        // it after (the rule's 1.5 s less a frame's step), moved no further than the time between them and the room's drift
        const reach = (F, c) => F.some((f, i) => i > 0 && F[i - 1][2] && f[2] && F[i - 1][1] < c[1] && f[1] > c[1] && f[1] - c[1] <= 1.2 &&
          f[1] - F[i - 1][1] <= (f[0] - F[i - 1][0]) / 1000 + 0.25);
        const asked = fr.map(F => want.filter(c => reach(F, c)).map(c => c.join(' ')));
        const heard = seqs.map(q => q.filter(k => want.some(c => c.join(' ') === k)));
        const once = seqs.every(q => new Set(q).size === q.length), all = asked.every((q, i) => q.every(k => heard[i].includes(k)));
        // how far apart the pages that played a cue saw it (each at its next frame)
        const gap = Math.max(...fr.map(F => Math.max(0, ...F.slice(1).map((f, i) => (f[0] - F[i][0]) / 1000))));
        const spread = want.map(c => c.join(' ')).map(k => { const ts = logs.map((l, i) => (l[mapped[i].findIndex(c => c && c.join(' ') === k)] || [0, NaN])[1]).filter(x => !isNaN(x)); return ts.length > 1 ? +(Math.max(...ts) - Math.min(...ts)).toFixed(2) : 0; });
        const judged = asked.map(q => q.length);
        check(`${key}: sound effects: every page at the station plays the same cues at the same moment (each every cue its frames reach, none twice)`,
          want.length >= 1 && judged.reduce((a, b) => a + b, 0) >= 1 && once && all && spread.every(d => d < 0.3 + 2 * gap),
          JSON.stringify({ want, asked, seqs, spread, slowest: +gap.toFixed(2), logged: logs.map(l => l.map(e => e[0] + ' ' + e[1])) }));   // (logged: each page's entries as it wrote them, its clock to the hundredth)
        if (judged.some(n => n === 0)) console.log(`     (${['A', 'B', 'C'].filter((_, i) => !judged[i]).join(', ')} drew too few frames to be asked for any cue: longest gap between frames ${gap.toFixed(1)} s)`);
        await peek(B, 'APP.togglePlay()');
        for (const p of [A, C]) await until(p, () => !HOST.cur.peek('APP.playing'), null, 5000);
        const p0 = await Promise.all([A, B, C].map(n));
        await sleep(1500);
        const p1 = await Promise.all([A, B, C].map(n));
        check(`${key}: sound effects: a pause on one page stops the cues on every page`, p0.join() === p1.join(), `${p0} -> ${p1}`);
        // C leaves the station, A plays the stretch again, C comes back in the middle of it
        await C.evaluate(() => HOST.collab.unfollow());
        await peek(A, `(APP.seek(${w0}), APP.playing || APP.togglePlay())`);
        await until(A, w => HOST.cur.peek('APP.t') > w, busy[1] + 1, 20000);
        const c0 = await n(C), at = await peek(A, 'APP.t');
        await C.evaluate(() => { window.__sfxOld = new Set(HOST.cur.peek('SFXQ.log')); });
        await C.evaluate(i => HOST.collab.follow(i), id);
        await until(C, a => HOST.cur.peek('APP.playing') && HOST.cur.peek('APP.t') > a, at, 10000);
        await sleep(1000);
        // (the count and the cues since the follow read in one go; the cues by the log's own entries, as in the window above:
        // a count of plays since c0 also counts hovers, never logged, and its slice could bring back a cue from before)
        const [c1, since] = await C.evaluate(() => [HOST.cur.peek('SFXQ.n'), HOST.cur.peek('SFXQ.log').filter(e => !window.__sfxOld.has(e))]);
        const late = since.filter(e => e[2] === 'story' && cueOf(e) && cueOf(e)[1] < at - 0.3);
        check(`${key}: sound effects: a page that joins mid-play plays none of the cues it missed`, !late.length, JSON.stringify({ at, c0, c1, late }));
        await peek(A, 'APP.togglePlay()');
        for (const p of [B, C]) await until(p, () => !HOST.cur.peek('APP.playing'), null, 5000);
      }
      await A.evaluate(k => HOST.slides.set(k, true), key);
      const s = await peek(A, 'slideStop(1)');
      await peek(A, `(APP.seek(${s} - 2), APP.playing || APP.togglePlay())`);
      const stopped = await until(A, s => !HOST.cur.peek('APP.playing') && HOST.cur.peek('APP.t') === s, s, 20000) && await until(B, () => !HOST.cur.peek('APP.playing'), null, 5000);
      const [ca, cb] = [await clockOf(A), await clockOf(B)];
      check(`${key}: a slideshow stop on one page pauses the station at the end of the chapter`, stopped && Math.abs(cb[2] - s) < 0.3, `stop ${s}, A ${ca}, B ${cb}`);
      // (sound effects: no cue past the stop on either page while the station waits there)
      if (await peek(A, 'typeof SFXQ !== "undefined"')) {
        await sleep(800);
        const hi = [await peek(A, 'SFXQ.hi'), await peek(B, 'SFXQ.hi')];
        check(`${key}: sound effects: at a slideshow stop no page plays a cue past it`, hi.every(h => h <= s + 0.3), `stop ${s}, latest cues ${hi}`);
      }
      await A.evaluate(() => document.getElementById('btnNext').click());
      check(`${key}: Next on that page plays the station again`, await until(B, s => HOST.cur.peek('APP.playing') && HOST.cur.peek('APP.t') > s - 0.3, s, 5000), JSON.stringify(await clockOf(B)));
      await A.evaluate(() => HOST.slides.setGlobal(false));
      await peek(A, 'APP.togglePlay()');
      await until(B, () => !HOST.cur.peek('APP.playing'), null, 5000);
    }
    await peek(A, 'APP.enterExplore()');
    check(`${key}: explore mode reaches it`, await until(B, () => HOST.cur.peek('APP.mode') === 'explore', null, 5000));
    await sleep(500);
    const s0 = await stateOf(A);
    // (an entry made from the story's shared state, stories.mjs autoEntry, is a function of the page: it says what it set,
    // or that the story has no shared state, or why it found nothing to set)
    const act = (p, c) => typeof c === 'function' ? c(p) : peek(p, c);
    const said = await act(A, T.change);
    // (a story whose collab.state() gives nothing, undefined or null (the shell sends none for either), has no shared state:
    // said as a check of its own and counted at the end of this part; a story with no collab.state or apply at all fails
    // the next check, with why)
    if (T.auto && said && said.none) { noState.push(key); check(`${key}: no shared state (${said.none}): the explore state's two checks left out`, true); }
    else {
      if (T.auto) console.log(`     (${key}: no entry in stories.mjs: its round made from its shared state, ${said && said.what ? said.what + ', applied on page A with collab.apply, not by its own controls' : 'nothing set'})`);
      const s1 = await stateOf(A);
      const same = (p, s) => until(p, s => JSON.stringify(HOST.cur.collab.state()) === s, s, 6000);
      check(`${key}: the explore state reaches the others`, s1 !== s0 && await same(B, s1) && await same(C, s1), `${T.auto && said && said.why ? said.why + '; ' : ''}${s0} -> ${s1}, B ${await stateOf(B)}`);
      // (an entry made from the shared state with no change found has failed above: nothing to bring back. Its back applies
      // the state from before the change on page B, and that state must come back exactly: apply(state()) gives the same
      // state() (AGENTS.md), so a field apply ignores or half applies is caught)
      if (!(T.auto && said && said.why)) {
        const back = await act(B, T.back);
        const s2 = await stateOf(B), whole = !T.auto || s2 === s0;
        check(`${key}: and comes back the other way${T.auto ? ', to the state from before exactly' : ''}`, s2 !== s1 && whole && await same(A, s2),
          `${T.auto && back && back.why ? back.why + '; ' : ''}${whole ? '' : `not the state from before (${s0}); `}B ${s2}, A ${await stateOf(A)}`);
      }
    }
    if (T.effect) {
      const E = T.effect;
      await peek(A, E.quiet);
      await sleep(400);
      const calm = await until(B, s => HOST.cur.peek(s), E.idle, 20000) && await until(A, s => HOST.cur.peek(s), E.idle, 20000);
      const sn = T.sound ? await Promise.all([B, C].map(p => peek(p, 'typeof SFXQ !== "undefined" ? SFXQ.n : -1'))) : null;
      // (B watches for it at each of its frames from before the send, and the check waits up to 10 s for B to have seen
      // it: an effect that is over in a few seconds, the flock's falcon, could end between two reads of a page drawing in
      // software, and a single read at most 5 s on was red under load)
      // (and not seen before the send: a watcher that latches would otherwise pass on an effect already showing)
      const fxPre = !!(await peek(B, E.seen));
      await B.evaluate(s => { const W = window.__fxSeen = { on: false }; const f = () => { if (window.__fxSeen !== W || W.on) return; try { W.on = !!HOST.cur.peek(s); } catch (e) { /* story busy */ } requestAnimationFrame(f); }; requestAnimationFrame(f); }, E.seen);
      await peek(A, E.send);
      check(`${key}: its effect plays at the others`, calm && !fxPre && await until(B, () => window.__fxSeen.on, null, 10000), fxPre ? 'B showed it before the send' : '');
      await B.evaluate(() => { window.__fxSeen = null; });
      // (sound effects: the others hear it too, as it arrives: each page's own live sounds. The count and the log read in
      // one evaluate: a sound logged between two reads, the robots' nom, shifted the window off the patter)
      if (T.sound) {
        await sleep(1200);
        const heard = await Promise.all([B, C].map(async (p, i) => sn[i] < 0 ? 'no SFXQ' : (await peek(p, `SFXQ.log.slice(-Math.max(1, Math.min(64, SFXQ.n - ${sn[i]}))).map(e => e[0])`)).join(' ')));
        check(`${key}: sound effects: the others play its sounds (${T.sound.join(', ')})`, heard.every(h => T.sound.every(nm => h.split(' ').includes(nm))), JSON.stringify(heard));
      }
    }
    if (T.more) await T.more(A, B, C);
    // (A watches at each of its frames from before the replay, as for the effect: its story starts again from 0 and a page
    // drawing a heavy story in software could be past 2 s by a single read 5 s on; nmd was red so in a full run)
    // (not so before the press: in explore mode, so only the Replay can bring it to the story's start)
    const rpPre = !!(await peek(A, 'APP.mode === "story" && APP.t < 2'));
    await A.evaluate(() => { const W = window.__rpSeen = { on: false }; const f = () => { if (window.__rpSeen !== W || W.on) return; try { W.on = !!HOST.cur.peek('APP.mode === "story" && APP.t < 2'); } catch (e) { /* story busy */ } requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await peek(B, 'APP.enterStory(0)');
    check(`${key}: Replay story on another page reaches the first`, !rpPre && await until(A, () => window.__rpSeen.on, null, 10000), (rpPre ? 'A was at the story\'s start before the press ' : '') + JSON.stringify(await clockOf(A)));
    await A.evaluate(() => { window.__rpSeen = null; });
    await peek(A, 'APP.enterExplore()');
    await until(C, () => HOST.cur.peek('APP.mode') === 'explore', null, 5000);
  }
  console.log(`     (${Object.keys(STORIES).length} stories followed; ${noState.length} with no shared state${noState.length ? ': ' + noState.join(', ') : ''})`);

  // ----------------------------------- two people, two controls, at once --
  // A and B change different controls of the station they follow (the last story's) at the same moment: neither
  // change is undone by the other. First as people do (each page publishes at its next poll), then with both
  // writes on their way at once (each page sees the other's while its own is unacknowledged)
  {
    const lastKey = Object.keys(STORIES).at(-1), ctl = async p => JSON.parse(await stateOf(p));
    await until(A, k => HOST.curKey === k, lastKey, 5000);
    // the first two fields of the state that are controls of its set (a story's state may open with its own fields, as
    // airports' v and tab, and a set may have no controls: then the step is skipped and says so), each set to another of
    // its control's options
    const keys = await peek(A, `(GL.sets.${lastKey} && GL.sets.${lastKey}.controls || []).map(c => c.key)`) || [];
    const s0 = await ctl(A), f = Object.keys(s0).filter(k => keys.includes(k));
    const other = (k, v) => `(GL.sets.${lastKey}.controls.find(c => c.key === '${k}').options.map(o => o[0]).find(o => o !== ${JSON.stringify(v)}))`;
    const twice = async (now, label) => {
      const a0 = await ctl(A), [va, vb] = [await peek(A, other(f[0], a0[f[0]])), await peek(B, other(f[1], a0[f[1]]))];
      const send = now ? `; HOST.collab.publish([['st.' + HOST.collab.live().id + '.x', HOST.cur.collab.state()]])` : '';
      await Promise.all([
        A.evaluate(([k, v, send]) => HOST.cur.peek(`setCtl('${HOST.curKey}', '${k}', '${v}')${send}`), [f[0], va, send]),
        B.evaluate(([k, v, send]) => HOST.cur.peek(`setCtl('${HOST.curKey}', '${k}', '${v}')${send}`), [f[1], vb, send]),
      ]);
      const both = (p, w) => until(p, ([a, b, va, vb]) => { const x = HOST.cur.collab.state(); return x[a] === va && x[b] === vb; }, [f[0], f[1], va, vb], 5000);
      const ok = await both(A) && await both(B) && await both(C);
      check(`two people change two controls at once (${label}): both changes stay, on every page`, ok,
        `want ${f[0]} ${va}, ${f[1]} ${vb}; A ${await stateOf(A)}, B ${await stateOf(B)}, C ${await stateOf(C)}`);
    };
    if (f.length >= 2) { await twice(false, 'each at its next poll'); await twice(true, 'both writes on their way'); }
    else console.log(`  (two people, two controls: skipped, ${lastKey}'s state has ${f.length} of its set's controls)`);
  }

  // ------------------------------------------- switches and own choices --
  // two stations followed back to back on a page: the second is not lost while the first story loads
  {
    const lastKey = Object.keys(STORIES).at(-1), [k1, k2] = ['spatial', 'robots'].filter(k => k !== lastKey).concat(['airports']).slice(0, 2);
    const [i1, i2] = [await stationOf(B, k1), await stationOf(B, k2)];
    await B.evaluate(([a, b]) => { HOST.collab.follow(a); HOST.collab.follow(b); }, [i1, i2]);
    const sw = !!i1 && !!i2 && await until(B, ([k, id]) => HOST.curKey === k && !HOST.busy && HOST.collab.live() && HOST.collab.live().id === id, [k2, i2], 60000) && await ready(B, k2);
    check('a page that follows two stations back to back ends at the second (a switch while a story loads is not lost)', sw,
      `${k1} ${i1 || 'no station'}, then ${k2} ${i2 || 'no station'}: story ${await B.evaluate(() => HOST.curKey)}, live ${await B.evaluate(() => (HOST.collab.live() || {}).story)}`);
    // a story picked by hand (the Stories screen) leaves the station: no longer following, and not pulled back
    await B.evaluate(k => HOST.start(k), lastKey === 'airports' ? 'proteins' : 'airports');
    const own = lastKey === 'airports' ? 'proteins' : 'airports';
    await ready(B, own);
    const left = await B.evaluate(() => [HOST.collab.following(), HOST.collab.mine(), !!HOST.collab.live()]);
    const nudge = await stationOf(A, 'nmd');
    await A.evaluate(id => { const s = HOST.collab.station(id); HOST.collab.publish([['st.' + id, { story: s.story, x: s.x + 0.01, z: s.z, yaw: s.yaw }]]); }, nudge);
    await sleep(3500);
    const stay = await B.evaluate(() => HOST.curKey);
    check('a story picked by hand stops following the station, and a change in the room does not pull the page back', !left[0] && !left[1] && !left[2] && stay === own,
      `following ${left[0] || '-'}, mine ${left[1] || '-'}, live ${left[2]}, now ${stay}`);
    await A.evaluate(id => { const s = HOST.collab.station(id); HOST.collab.publish([['st.' + id, { story: s.story, x: s.x - 0.01, z: s.z, yaw: s.yaw }]]); }, nudge);
    await B.evaluate(id => HOST.collab.follow(id), await stationOf(B, lastKey));
    await ready(B, lastKey);
  }

  // ------------------------------------------------------ no ping-pong --
  await sleep(800);
  const q0 = (await roomInfo(code)).seq;
  await sleep(5000);
  const q1 = (await roomInfo(code)).seq;
  check('no ping-pong: no writes in 5 s of idle with three pages following', q1 === q0, `${q1 - q0} writes`);

  // ------------------------------------------------------- late joiner --
  // at the station page A followed last. (D follows as soon as it has the stations, while its own first story, the boot's
  // airports under a room's address, may still be loading: that start is no one's pick and must not stop the following,
  // shared.js booting; until 8 December 2026 it did, 'own story' in D's log, and D stayed on the flock's start, following nothing)
  const key0 = Object.keys(STORIES).at(-1), id0 = await stationOf(A, key0);
  const D = await open('#s=' + code);
  await st7(D, NST);
  await D.evaluate(i => HOST.collab.follow(i), id0);
  await ready(D, key0);
  const sA = await stateOf(A);
  const lateOk = await until(D, s => HOST.cur.peek('APP.mode') === 'explore' && JSON.stringify(HOST.cur.collab.state()) === s, sA, 5000);
  const lateWhy = p => p.evaluate(id => ({ key: HOST.curKey, mode: HOST.cur.peek('APP.mode'), t: HOST.cur.peek('APP.t'), playing: HOST.cur.peek('APP.playing'), fol: HOST.collab.following(), play: HOST.collab.val('st.' + id + '.play'), log: (window.__collabLog || []).slice(-14).map(e => e.ev + (e.st ? ' ' + e.st : '') + (e.story ? ' ' + e.story : '') + (e.how ? ' ' + e.how : '')) }), id0);
  check('a late joiner gets the stations, the clock and the explore state', lateOk,
    `A ${sA}, D ${await stateOf(D)}; A ${JSON.stringify(await lateWhy(A))}, D ${JSON.stringify(await lateWhy(D))}`);
  await D.context().close();

  // --------------------------------------------------- follow a person --
  await round('personFollow (main room)', () => personFollow(code, ''));

  // ------------------------------------------------ panels per station --
  // (key st.<id>.ui) set in a page's Shared dialog for one station, with the circles locked (never refused by it): the
  // pages at that station have it, another station keeps its own (shown); and the story's lock there (Lock story, in the
  // same key), also with the circles locked, for every page
  const idOther = await stationOf(B, OTHER_STORY), kUi = id => 'st.' + id + '.ui';
  await B.evaluate(() => HOST.collab.lock(true));
  await until(A, () => HOST.collab.locked, null, 3000);
  const pclick = await B.evaluate(id => {
    HOST.collab.dialog(true);
    const q = () => document.querySelector(`[data-sh="panels:${id}"]`), was = q() && q().textContent;
    if (q()) q().click();
    return [was, q() && q().textContent, q() && q().getAttribute('aria-label')];
  }, id0);
  const pA = await until(A, id => HOST.collab.stationPanels(id) === 'controls' && HOST.panels.get(HOST.curKey) === 'controls', id0, 3000);
  const pO = await A.evaluate(id => [HOST.collab.stationPanels(id), HOST.panels.get(HOST.collab.station(id).story)], idOther);
  let rkU = {};
  for (let k = 0; k < 15 && !(rkU[kUi(id0)]); k++) { rkU = (await roomInfo(code)).keys; if (!rkU[kUi(id0)]) await sleep(200); }
  check('panels per station: set in a page\'s Shared dialog (with the circles locked), the pages at that station have them; another station keeps its own',
    pclick[0] === 'Panels: shown' && pclick[1] === 'Panels: controls only' && /hidden/.test(pclick[2] || '') && pA && pO.join() === 'shown,shown' &&
      !!rkU[kUi(id0)] && rkU[kUi(id0)].v.panels === 'controls' && rkU[kUi(id0)].v.story === key0 && !rkU[kUi(idOther)],
    JSON.stringify({ pclick, pA, pO, ui: rkU[kUi(id0)], other: rkU[kUi(idOther)] }));
  const lclick = await B.evaluate(async id => {
    const q = () => document.querySelector(`[data-sh="stlock:${id}"]`), was = q() && q().textContent;
    if (q()) q().click();
    await new Promise(r => setTimeout(r, 200));
    return [was, q() && q().textContent, q() && q().getAttribute('aria-pressed')];
  }, id0);
  const lA = await until(A, id => HOST.collab.stationLock(id) && HOST.collab.stationPanels(id) === 'controls', id0, 3000), lO = await A.evaluate(id => HOST.collab.stationLock(id), idOther);
  let rkL = {};
  for (let k = 0; k < 15 && !(rkL[kUi(id0)] && rkL[kUi(id0)].v.lock); k++) { rkL = (await roomInfo(code)).keys; await sleep(100); }
  check('a story\'s lock: Lock story in a page\'s Shared dialog (with the circles locked) locks that station for every page, its panels kept; another station not',
    lclick[0] === 'Lock story' && lclick[1] === 'Story locked' && lclick[2] === 'true' && lA && !lO && !!rkL[kUi(id0)] && rkL[kUi(id0)].v.lock === true && rkL[kUi(id0)].v.panels === 'controls',
    JSON.stringify({ lclick, lA, lO, ui: rkL[kUi(id0)] && rkL[kUi(id0)].v }));
  await B.evaluate(() => { HOST.collab.dialog(false); HOST.collab.lock(false); });
  await until(A, () => !HOST.collab.locked, null, 3000);

  // ---------------------------------------------------- relay restart --
  // (the headsets' labels in 3D, cards hidden, subtitles on and the narration off first: the restarted relay gets the room's settings back too)
  await A.evaluate(() => { HOST.xr.setLabels('fixed'); HOST.xr.setCards('hidden'); HOST.xr.setSubsDefault(true); HOST.xr.setVoiceAll(false); });
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
  const before = await roomInfo(code), keep = port;
  await stopRelay();
  await sleep(400);
  await startRelay(keep);
  // (every station of the room: NST, the Experiments added by hand among them; v226 and before waited for the main set's
  // count, which never came, so this check was red ever since v188 added the Experiments here)
  const back = p => until(p, n => HOST.collab.status === 'open' && HOST.collab.stations().length === n, NST, 25000);
  const allBack = (await Promise.all([A, ...others].map(back))).every(Boolean);
  const after = await roomInfo(code).catch(() => ({ keys: {} }));
  const kx = 'st.' + id0 + '.x';
  check('a relay restart is survived: the room comes back with its stations and state', allBack && Object.keys(after.keys || {}).filter(k => /^st\.[\w-]+$/.test(k)).length === NST &&
    JSON.stringify(after.keys[kx] && after.keys[kx].v) === JSON.stringify(before.keys[kx].v), JSON.stringify(after.keys && after.keys[kx]));
  await peek(A, STORIES[key0].change);
  const sR = await stateOf(A);
  check('and a change after the restart still reaches the others', await until(B, s => JSON.stringify(HOST.cur.collab.state()) === s, sR, 5000));
  let lookR = null;
  for (let k = 0; k < 25 && !lookR; k++) { const r = await roomInfo(code).catch(() => ({ keys: {} })); lookR = r.keys && r.keys.look && r.keys.look.v; if (!lookR) await sleep(200); }
  check('a relay restart keeps the headsets\' settings and the sound switches (labels in 3D, cards hidden, subtitles on by default, the narration off here) for every page', !!lookR && lookR.labels === 'fixed' && lookR.cards === 'hidden' &&
    lookR.free === true && lookR.subs === true && lookR.sfx === true && lookR.voice === false && await lookIs(B, 'fixed,hidden,true') && await lookIs(C, 'fixed,hidden,true') && await subsIs(B, true) && await subsIs(C, true) &&
    await sndIs(B, 'true,false,true,true,false') && await sndIs(C, 'true,false,true,true,false'), JSON.stringify({ lookR, B: await lookOf(B), subs: await subsOf(B), snd: await sndOf(B) }));
  await A.evaluate(() => { HOST.xr.setLabels('face'); HOST.xr.setCards('fixed'); HOST.xr.setSubsDefault(false); HOST.xr.setVoiceAll(true); });
  await lookIs(B, 'face,fixed,true'); await lookIs(C, 'face,fixed,true'); await subsIs(B, false); await subsIs(C, false); await sndIs(B, 'true,true,true,true,true'); await sndIs(C, 'true,true,true,true,true');
  let uiR = null;
  for (let k = 0; k < 25 && !uiR; k++) { const r = await roomInfo(code).catch(() => ({ keys: {} })); uiR = r.keys && r.keys[kUi(id0)] && r.keys[kUi(id0)].v; if (!uiR) await sleep(200); }
  check('a relay restart keeps a station\'s panels and its story\'s lock', !!uiR && uiR.panels === 'controls' && uiR.lock === true &&
    await until(C, id => HOST.collab.stationPanels(id) === 'controls' && HOST.collab.stationLock(id), id0, 3000), JSON.stringify(uiR));
  await C.evaluate(id => { HOST.collab.setStationPanels(id, 'shown'); HOST.collab.setStationLock(id, false); }, id0);   // (shown and unlocked again: the headset below arrives at that station)
  await until(A, id => HOST.collab.stationPanels(id) === 'shown' && !HOST.collab.stationLock(id), id0, 3000);

  // ------------------------------------------------- a pretend headset --
  const H = await open('#s=' + code);
  let hLoads = 0; H.on('load', () => hLoads++);   // (a reload of the pretend headset's page would end its session: counted for the failures' notes)
  await st7(H, NST);
  await ready(H, 'airports');
  const aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await until(A, () => !HOST.collab.internals().pending.size, null, 3000);   // stored before the headset's writes are counted
  const xrOpts = { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0, 1.6, 0, 0] };
  await H.evaluate(() => HOST.room.sharedAlign(true));   // aligning from the shared space is off unless asked for
  await xrInstall(H, xrOpts);
  const q2 = (await roomInfo(code)).seq, hId0 = await H.evaluate(() => HOST.collab.id);
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 400);
  // (then away from the stations, before it lines up: at [0, 1.6, 0] it stands 0.54 m from the endotype story's spot,
  // and a second there once aligned walked it in now and then; that story then built in software and starved the night
  // steps below. The story has placed its scene from where the head began, as the steps below expect)
  await H.evaluate(() => window.__xr.head([-6, 1.6, 6, 0]));
  check('headset: waits for the shared space\'s id', await H.evaluate(() => HOST.room.state === 'shared-wait'), await H.evaluate(() => HOST.room.state));
  // the id arrives with the space's reset event, a moment later
  await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  await frames(H, 300);
  // (a frame from someone else is taken only once this page's socket has been open 5 s, the members known: a page
  // that loaded quickly gets here sooner, so wait for it)
  await until(H, () => { window.__xr.step(); return HOST.room.src === 'adopted'; }, null, 8000);
  const fr = await H.evaluate(() => HOST.room.frame && { o: HOST.room.frame.o, x: HOST.room.frame.x, src: HOST.room.src });
  const FH = ownPose(H, FLOOR), wantO = unapply(FH, ROOM.slice(0, 3)), wantX = rot(-FH[3], rot(ROOM[3], [1, 0, 0]));
  check('headset: aligns from the frame published for its shared space', fr && fr.src === 'adopted' && near(fr.o, [wantO[0], 0, wantO[2]], 1e-4) && near(fr.x, wantX, 1e-4),
    fr ? `${fr.src} o ${fmt(fr.o)} x ${fmt(fr.x)}, want o ${fmt(wantO)} x ${fmt(wantX)}` : 'no frame');
  // the menu is closed at the start of a session (nothing of it shows: the watch went in v103), and a notice says how to
  // open it a moment in
  await until(H, () => { window.__xr.step(); return window.__collabLog.some(e => e.ev === 'notice' && e.title === 'The menu'); }, null, 8000);
  const menu0 = await H.evaluate(() => { const O = HOST.collab.overlay(); return { open: HOST.collab.menu, clock: 'clockG' in O, panel: O.panelG.visible,
    regions: O.panel.regions.length, hit: !O.hit.includes(O.panel.mesh), note: (HOST.collab.notes().find(n => n.title === 'The menu') || {}).text }; });   // (as it showed: another may have followed it)
  check('headset: the menu is closed at first, with no watch on the wrist, and a notice says how to open it', !menu0.open && !menu0.clock && !menu0.panel &&
    !menu0.regions && menu0.hit && /stick|pinch/i.test(menu0.note || ''), JSON.stringify(menu0));
  await standbySteps(H, wantO);   // (the shared space glitching, then standby with the shared space in use)
  // Re-align by hand (in the menu): a headset left offset (as one was after a long standby) goes back to the
  // room's frame through the shared space, which is asked for again
  const qA = (await roomInfo(code)).seq;   // (the room's frame is written on purpose from here to qB)
  const ra = await H.evaluate(async () => {
    const X = window.__xr, R = HOST.room.internals();
    X.head([-6, 1.6, 6, 0]);   // away from the stations
    const good = R.frame.o.slice(), t = performance.now();
    R.frame.o[0] += 0.6; R.frame.o[2] -= 0.4; R.wakeHold = t; R.stillSince = t;   // offset, and held as after waking
    for (let k = 0; k < 3; k++) X.step();
    const off = Math.hypot(R.frame.o[0] - good[0], R.frame.o[2] - good[2]);
    HOST.collab.panelOpen(true); X.step(); X.step();
    const S = HOST.collab.overlay().panel, last = HOST.collab.menuFind('col:7'), fits = !!last && last.y + last.h <= S.h;   // the whole panel on its canvas
    const r = HOST.collab.menuFind('realign');
    if (r) r.fn();
    // (it waits up to 3 s for the room's frame written again, which a page without a headset never does)
    for (let k = 0; k < 70; k++) { X.step(); await new Promise(res => setTimeout(res, 60)); if (!R.again) break; }
    HOST.collab.panelOpen(false);
    return { region: !!r, fits, off, d: Math.hypot(R.frame.o[0] - good[0], R.frame.o[2] - good[2]), src: R.src, again: R.again,
      asked: window.__collabLog.some(e => e.ev === 'shared asked again' && e.why === 'realign'), note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title };
  });
  check('Re-align: an offset headset goes back to the room\'s frame through the shared space, asked for again (the panel fits its canvas)', ra.region && ra.fits && ra.off > 0.5 && ra.d < 2e-3 &&
    ra.src === 'adopted' && !ra.again && ra.asked && ra.note === 'Re-aligned', JSON.stringify(ra));
  // back from standby but still not in the others' space 15 s later (here: no pose but the head's): asked for again
  const rq = await H.evaluate(async () => {
    const X = window.__xr, R = HOST.room.internals(), keep = X.W.shared;
    X.visibility('hidden'); X.visibility('visible');
    X.W.shared = X.W.head.clone(); X.step(); X.step();
    R.visibleAt -= 16000; X.step(); X.step();
    await new Promise(res => setTimeout(res, 50));
    X.step(); X.step();
    const asked = window.__collabLog.filter(e => e.ev === 'shared asked again' && e.why === 'wake').length;
    X.W.shared = keep; R.visibleAt -= 21000;
    return { asked };
  });
  await frames(H, 600);
  check('after standby, a headset still outside the shared space 15 s later asks for it again (once)', rq.asked === 1, JSON.stringify(rq));
  // after a night the shared space may come back made again under the same id. A follower holds the room where it
  // was rather than take last night's frame through the new space, and follows the room's frame once its writer has
  // written it again since
  const frameIn = (S, P, uuid, by, g, p) => ({ uuid, o: unapply(S, [P[0], P[1], P[2]]), x: rot(-S[3], rot(P[3], [1, 0, 0])), by, g, at: Date.now() - 60000, p });
  const F8 = [FLOOR[0] + 0.3, 0, FLOOR[2] + 0.5, FLOOR[3] + 0.4], NEWS = [SHARED[0] + 1.3, 0, SHARED[2] - 0.6, SHARED[3] - 0.8], ROOM2 = [ROOM[0] + 0.5, 0, ROOM[2] - 0.4, ROOM[3] + 0.2];
  // (F as the round gives it to floorReset, where the headset has it: moved by its spot)
  const inFloor = (F, P) => { F = ownPose(H, F); return [unapply(F, P.slice(0, 3)), rot(-F[3], rot(P[3], [1, 0, 0]))]; };
  const nap = (F, S) => H.evaluate(([F, S]) => {
    const X = window.__xr, R = HOST.room.internals(), V = (x, y, z) => new THREE.Vector3(x, y, z);
    const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
    X.visibility('hidden'); X.floorReset(F, 0.1); X.W.shared = M(S); X.visibility('visible');
    for (let k = 0; k < 4; k++) X.step();
    R.visibleAt -= 21000; R.stillSince -= 6000;   // settled, and the space still for 5 s
    for (let k = 0; k < 4; k++) X.step();
    return { src: R.src, o: R.frame.o.slice(), x: R.frame.x.slice(), hold: !!R.wakeHold, held: window.__collabLog.slice(-30).some(e => e.ev === 'shared held after wake') };
  }, [F, S]);
  const fz = await nap(F8, NEWS), [fo8, fx8] = inFloor(F8, ROOM);
  check('after a night, a follower holds the room where it was rather than take last night\'s frame through a space made again', fz.src === 'adopted' && fz.hold && fz.held &&
    near([fz.o[0], fz.o[2]], [fo8[0], fo8[2]], 2e-3) && near(fz.x, fx8, 2e-3), JSON.stringify(Object.assign(fz, { want: [fo8, fx8] })));
  // (the writer writes it again a moment after it woke, as a headset does once settled, some 20 s later: written within
  // a second of the nap, by the other page's measure of the relay's clock it could still be before this headset fell
  // asleep, two pages' measures differing by about a second on a machine drawing in software)
  await sleep(3000);
  const rewrote = await A.evaluate(f => { const v = Object.assign(f, { p: Math.round(HOST.collab.now()) }); return { sent: HOST.collab.publish([[HOST.room.frameKey('U1'), v]]), p: v.p, open: HOST.collab.status }; }, frameIn(NEWS, ROOM2, 'U1', aId, 'shared'));
  // (stepped until it follows, 8 s at most: a page drawing in software may take a single step in 400 ms, before the
  // write has reached it)
  await until(H, p => { window.__xr.step(); return (HOST.collab.val(HOST.room.frameKey('U1')) || {}).p === p && !HOST.room.internals().wakeHold; }, rewrote.p, 8000);
  const fw2 = await H.evaluate(() => {
    const R = HOST.room.internals(), P = HOST.collab.val(HOST.room.frameKey('U1')) || {}, t = performance.now();
    return { src: HOST.room.src, o: HOST.room.frame.o.slice(), x: HOST.room.frame.x.slice(), hold: !!R.wakeHold,
      why: { p: P.p, by: P.by === HOST.collab.id ? 'me' : P.by, slept: R.sleptRel, still: Math.round(t - R.stillSince), own: R.sharedOwn, blind: R.blind,
        now: Math.round(HOST.collab.now()), log: window.__collabLog.slice(-12).filter(e => /wake|frame/.test(e.ev)).map(e => e.ev + (e.fresh !== undefined ? ' fresh ' + e.fresh : '')),
        cur: HOST.curKey, zones: window.__collabLog.filter(e => /^(aligned|zone|station|switch)$/.test(e.ev)).slice(-6).map(e => e.ev + ' ' + (e.st || e.story || e.src || '')) } };
  }), [fo2, fx2] = inFloor(F8, ROOM2);
  fw2.wrote = rewrote; fw2.loads = hLoads;
  check('and follows the room\'s frame once its writer has written it into the space again', fw2.src === 'adopted' && !fw2.hold && near([fw2.o[0], fw2.o[2]], [fo2[0], fo2[2]], 2e-3) &&
    near(fw2.x, fx2, 2e-3), JSON.stringify(Object.assign(fw2, { want: [fo2, fx2] })));
  // the room's frame written by this headset itself, after a night in a space made again: written into the new space
  // as it was held, so whoever is in that space finds the room where it was
  const hIdW = await H.evaluate(() => HOST.collab.id), F9 = [FLOOR[0] - 0.4, 0, FLOOR[2] + 0.2, FLOOR[3] - 0.6], NEW9 = [SHARED[0] - 0.7, 0, SHARED[2] + 0.9, SHARED[3] + 1.1];
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameIn(NEWS, ROOM2, 'U1', hIdW, 'shared'));
  await frames(H, 300);
  const rp = await H.evaluate(async ([F9, NEW9]) => {
    const X = window.__xr, R = HOST.room.internals(), V = (x, y, z) => new THREE.Vector3(x, y, z), key = HOST.room.frameKey('U1');
    const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
    const world = () => V(R.frame.o[0], 0, R.frame.o[2]).applyMatrix4(X.W.floor), w0 = world();
    X.visibility('hidden'); X.floorReset(F9, 0.1); X.W.shared = M(NEW9); X.visibility('visible');
    for (let k = 0; k < 4; k++) X.step();
    R.visibleAt -= 21000; R.stillSince -= 6000;
    for (let k = 0; k < 4; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
    const P = HOST.collab.val(key);
    return { held: world().distanceTo(w0), sent: V(...P.o).applyMatrix4(X.W.shared).setY(0).distanceTo(w0.clone().setY(0)), by: P.by === HOST.collab.id, fresh: !!P.p,
      hold: !!R.wakeHold, rep: window.__collabLog.slice(-40).some(e => e.ev === 'shared after wake' && e.republished) };
  }, [F9, NEW9]);
  check('after a night, the room\'s frame written by this headset goes into the space made again as it was held', rp.held < 2e-3 && rp.sent < 2e-3 && rp.by && rp.fresh &&
    !rp.hold && rp.rep, JSON.stringify(rp));
  // back to the room as the rest expects: the space where it was, the room's frame by A, the first floor
  await spaceBack(H, SHARED);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
  await sleepWake(H, FLOOR, SHARED);
  await H.evaluate(() => HOST.room.realignNow());
  for (let k = 0; k < 10 && !(await H.evaluate(() => !HOST.room.internals().again)); k++) await frames(H, 500);
  const rb = await H.evaluate(() => ({ src: HOST.room.src, o: HOST.room.frame.o }));
  check('and back in the room\'s space, it takes the room\'s frame again', rb.src === 'adopted' && near([rb.o[0], rb.o[2]], [wantO[0], wantO[2]], 2e-3), JSON.stringify(rb));
  const qB = (await roomInfo(code)).seq;
  // in a room, away from every station, a headset shows no story: no Stories screen (one opened is closed at once), the
  // story's scene, panels and labels hidden, nothing of it to point at, paused and silent (a story left playing, its
  // clock standing still), no Stories button; the menu's clock in front of you (no left controller); nothing written
  const away0 = await H.evaluate(async () => {
    const X = window.__xr, P = s => HOST.cur.peek(s), V = THREE.Vector3, O = HOST.collab.overlay();
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } };
    P('(APP.mode !== "story" && APP.enterStory(0), APP.playing = true, XR.stories = true, XR.inStory = false)');
    await steps(4);
    // a ray at the globe from half a metre outside it: nothing to point at while away (the same ray hits the globe once
    // the shell says the headset is not away)
    const mid = P('GL.world.getWorldPosition(new THREE.Vector3())'), dir = mid.clone().sub(new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert())).normalize();
    const rad = 1.04 * P('GL.world.getWorldScale(new THREE.Vector3()).x') + 0.5, c = P('XR.ctrls')[0];
    if (!c) return { noCtrls: true, key: HOST.curKey, mine: HOST.collab.mine() };   // (reported by the check below, so the run goes on)
    c.src = c.src || { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null };
    c.g.visible = true; c.g.matrix.compose(mid.clone().addScaledVector(dir, -rad), new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), dir), new V(1, 1, 1));
    P('(XR.main.last = "", XR.main.t = -1e9)');
    await steps(3);
    P('xrUpdate(storyState(storyT(APP.t)))');   // (a pretend session's frames run only xrBegin: what xrUpdate shows, asked here)
    const t0 = P('APP.t');
    const out = { away: HOST.room.away(), mine: HOST.collab.mine(), stories: P('XR.stories'), playing: P('APP.playing'), world: P('GL.world.visible'),
      panels: P('XR.main.mesh.visible || XR.foot.mesh.visible'), land: HOST.home.parts().land.some(Q => Q.mesh.visible), kind: c.hover && c.hover.kind,
      button: P('XR.main.regions.some(r => r.id === "stories")') };
    await steps(10);
    out.still = P('APP.t') === t0 && !P('APP.playing');
    const aw = HOST.room.away;
    HOST.room.away = () => false; X.step(); out.control = c.hover && c.hover.kind; HOST.room.away = aw;
    P('(APP.playing = false)');
    c.g.visible = false; c.src = null;
    await steps(2);
    return out;
  });
  check('headset: away from every station in a room no story shows (no Stories screen, the scene and panels hidden, nothing to point at, paused, no Stories button)',
    away0.away && !away0.mine && !away0.stories && !away0.playing && !away0.world && !away0.panels && !away0.land && !away0.kind && away0.control === 'globe' && !away0.button &&
    away0.still, JSON.stringify(away0));
  // before any circle every station shows its story's icon over its ring: its miniature (its package's minis.js, its entry's icon;
  // built one a frame, the fallback until then), in the story's colour and turning, and its card
  const stationFor = async k => { const s = await H.evaluate(k => HOST.collab.stations().find(s => s.story === k) || null, k); if (!s) throw new Error('no station for ' + k); return s; };
  const named = iconsNamed();
  const iconsSeen = () => H.evaluate(named => [...HOST.collab.overlay().rings].map(([id, o]) => {
    const I = o.icon, s = HOST.collab.station(id), m = s && HOST.meta(s.story);
    return { id, story: s && s.story, key: I && I.key, model: I && I.model, wantModel: s ? named[s.story] || '' : '?', tris: I && I.mesh.geometry.attributes.position.count / 3,
      col: I && '#' + I.halo.material.color.getHexString(), want: m && m.col.toLowerCase(), a: I && I.spin.rotation.y,
      on: !!I && I.g.visible && I.k > 0.9, y: I && +(I.g.position.y * o.g.scale.y).toFixed(3), mine: id === HOST.collab.mine() };
  }), named);
  // (a story with no icon in its story.json: the fallback shape, as in the icons round; one that names one, its miniature)
  const built = await until(H, named => { window.__xr.step(); return [...HOST.collab.overlay().rings].every(([id, o]) => { const s = HOST.collab.station(id); return !!s && (o.icon.model || !named[s.story]); }); }, named, 20000);
  const ic0 = await iconsSeen();
  await frames(H, 400); await frames(H, 200);   // (twice: one slow frame can fill a whole wait, drawn at its start)
  const ic1 = await iconsSeen(), nSt = await H.evaluate(() => HOST.collab.stations().length);
  const iconOk = (x, i) => x.key === x.story && x.col === x.want && x.y > 1.9 && x.on && angle(x.a, ic0[i].a) > 0.05 && (x.wantModel ? x.model === x.wantModel && x.tris > 300 : !x.model && x.tris > 0);
  const cards0 = await H.evaluate(() => [...HOST.collab.overlay().cards.values()].filter(c => c.mesh.visible).length);
  check('headset: before any circle every station shows its story\'s icon over its ring (its miniature, in its colour, turning) and its card', built && ic1.length === nSt &&
    !ic1.some(x => x.mine) && ic1.every(iconOk) && cards0 === nSt, JSON.stringify({ cards0, bad: ic1.filter((x, i) => !iconOk(x, i)) }));
  // walk to the headset story's station: after a second there it becomes this headset's story, placed at the station
  const S1 = await stationFor(HEADSET_STORY);
  const switched = await walk(H, S1, HEADSET_STORY, 0.4);
  const rig = await rigOf(H), want = rigAt(S1, ownPose(H, LOCAL));
  check('headset: a second at a station switches to its story, which stands at the station', switched && near(rig.slice(0, 3), want.slice(0, 3), 1e-4) && angle(rig[3], want[3]) < 1e-4,
    `story ${await H.evaluate(() => HOST.curKey)}, rig ${fmt(rig)}, want ${fmt(want)}`);
  const shownAt = await H.evaluate(() => { HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)');
    return { away: HOST.room.away(), world: HOST.cur.peek('GL.world.visible'), main: HOST.cur.peek('XR.main.mesh.visible'), card: HOST.collab.overlay().cards.has(HOST.collab.mine()) }; });
  check('headset: and there its story shows (scene and panel; its own card gone)', !shownAt.away && shownAt.world && shownAt.main && !shownAt.card, JSON.stringify(shownAt));
  // in a circle the other stations show their icons only (no card; the icons there to point at and grab; a ring only
  // within 2 m of its spot, and the others are 2.4 m apart or more), and of its own nothing (no ring, no icon)
  const iconsOnly = () => H.evaluate(() => { const O = HOST.collab.overlay(), id = HOST.collab.mine(), R = HOST.room.internals();
    const far = s => Math.hypot(R.hr.x - s.x, R.hr.z - s.z) > 2.2;
    return { icons: [...O.rings].filter(([k, o]) => k !== id && o.icon.k > 0.9 && O.hit.includes(o.ball)).length, ownIcon: O.rings.get(id).icon.k > 0.05,
      cards: [...O.cards].filter(([, c]) => c.mesh.visible).map(([k]) => k), own: O.hit.includes(O.rings.get(id).ring),
      farRings: HOST.collab.stations().filter(s => far(s) && O.hit.includes(O.rings.get(s.id).ring)).map(s => s.id) }; });
  // (the rings fade out over a second or so of frames)
  const inRing = await until(H, () => { window.__xr.step(); const O = HOST.collab.overlay(), id = HOST.collab.mine(), R = HOST.room.internals();
    return [...O.rings].every(([k, o]) => (k === id ? o.icon.k < 0.05 : o.icon.k > 0.9)) && [...O.cards.values()].every(c => !c.mesh.visible) &&
      HOST.collab.stations().every(s => Math.hypot(R.hr.x - s.x, R.hr.z - s.z) < 2.2 || !O.rings.get(s.id).ring.visible); }, null, 10000);
  const ro = await iconsOnly();
  check('headset: in its circle the other stations show their icons only (pointable; no card, no ring further than 2 m off), and of its own nothing (no ring, no icon)', inRing &&
    ro.icons === nSt - 1 && !ro.ownIcon && !ro.cards.length && !ro.farRings.length && !ro.own, JSON.stringify(ro));
  // the headset recentres (its local origin moves; the story's own reset listener asks to recentre): the story
  // stays at its station, placed there again every frame
  const relocal = L => H.evaluate(L => {
    const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z);
    X.W.local = X.own(L);
    for (const fn of X.resets.local || []) fn({ transform: null });
  }, L);
  const L2 = [LOCAL[0] + 0.7, LOCAL[1], LOCAL[2] - 0.4, LOCAL[3] + 0.9];
  await relocal(L2); await frames(H, 250);
  const rigR = await rigOf(H), wantR = rigAt(S1, ownPose(H, L2));
  await relocal(LOCAL); await frames(H, 250);
  check('headset: when the headset recentres, the story stays at its station', near(rigR.slice(0, 3), wantR.slice(0, 3), 1e-4) && angle(rigR[3], wantR[3]) < 1e-4,
    `rig ${fmt(rigR)}, want ${fmt(wantR)}`);
  // taken off for more than 3 s and put on again: outside a room the story would restart for a new wearer on its
  // Stories screen; at a station it stays, and nothing is written (the station's clock and state go on applying)
  const q3 = (await roomInfo(code)).seq;
  await H.evaluate(() => window.__xr.visibility('hidden'));
  await sleep(3300);
  await H.evaluate(() => window.__xr.visibility('visible'));
  await frames(H, 600);
  const q4 = (await roomInfo(code)).seq, modeBack = await H.evaluate(() => HOST.cur.peek('APP.mode'));
  check('headset: taken off and put on again, it writes nothing and takes the station\'s clock again', q4 === q3 && modeBack === 'explore', `${q4 - q3} writes, mode ${modeBack}`);
  const onAgain = await H.evaluate(() => [HOST.curKey, HOST.cur.peek('XR.stories'), HOST.collab.mine()]);
  check('headset: and it stays in its story at its station (no Stories screen)', onAgain[0] === HEADSET_STORY && onAgain[1] === false && onAgain[2] === S1.id, JSON.stringify(onAgain));
  check('headset: at the station, HOST.anchor holds the place; the grip may move the panel and the scene (for everyone), not the shell\'s things',
    await H.evaluate(() => HOST.anchor.held() && !HOST.anchor.locked('globe') && !HOST.anchor.locked('panel') && HOST.anchor.locked('shell') && HOST.room.inRoom()));
  const since = e => (e.seq > q2 && e.seq <= qA) || e.seq > qB;   // (not the writes the standby tests made on purpose)
  const wrote = Object.entries((await roomInfo(code)).keys).filter(([, e]) => since(e)).map(([k, e]) => `${k} by ${e.by === hId0 ? 'the headset' : e.by}`);
  const wroteWhy = wrote.length ? ' ' + JSON.stringify(Object.entries((await roomInfo(code)).keys).filter(([, e]) => since(e)).map(([k, e]) => [k, e.seq, e.v])) + ' ' +
    await H.evaluate(() => JSON.stringify(window.__collabLog.filter(e => /publish|switch|attach|apply|recv|go|station|adopt|hold/.test(e.ev)).slice(-40).map(e => [e.t, e.ev, e.keys || e.st || e.story || e.id || '']))) : '';
  check('headset: arriving at a station and starting a session write nothing', !wrote.length, wrote.join(', ') + wroteWhy);
  check('headset: the station\'s clock and state apply there', await until(H, s => HOST.cur.peek('APP.mode') === 'explore' && JSON.stringify(HOST.cur.collab.state()) === s, await stateOf(A), 2000));
  // in a room no Stories screen: one opened at a station anyway (as an older shell would) closes at once, and restarts
  // nothing for the others
  const q5 = (await roomInfo(code)).seq;
  await H.evaluate(() => HOST.cur.peek('(XR.stories = true, XR.inStory = false)'));
  await frames(H, 400);
  const q6 = (await roomInfo(code)).seq, card = await H.evaluate(() => HOST.cur.peek('[APP.mode, XR.stories]')), modeA = (await clockOf(A))[0];
  check('headset: in a room a Stories screen opened at a station closes at once and restarts nothing (no writes, still exploring)', q6 === q5 && card[0] === 'explore' &&
    card[1] === false && modeA === 'explore', `${q6 - q5} writes, headset ${card}, A ${modeA}`);
  // walking out of the circle (into no other) the headset stays in its story (the owner, 29 October 2026, after ten
  // headsets: "one should only exit a story when walking into a new circle"): shown, still its station, playing on the
  // station's clock and in step with the room both ways (a change on a page following the station taken, a pause here
  // sent), the walk itself writing nothing; the others' cards and icons stay hidden, its own icon gone; taken off and put
  // on again out there, still in its story; walking back in changes nothing (no second arrival)
  const kP1 = 'st.' + S1.id + '.play', play1 = (await roomInfo(code)).keys[kP1].v;
  await A.evaluate(k => HOST.collab.publish([[k, { mode: 'story', t: 20, playing: true, at: Math.round(HOST.collab.now()) }]]), kP1);
  const playsH = await until(H, () => { window.__xr.step(); return HOST.cur.peek('APP.mode === "story" && APP.playing'); }, null, 6000);
  const arrivals = () => H.evaluate(id => window.__collabLog.filter(e => e.ev === 'station' && e.st === id).length, S1.id);
  const spot = await awaySpot(H, S1), q7 = (await roomInfo(code)).seq, n7 = await arrivals();
  await H.evaluate(h => window.__xr.head(h), [...apply(ROOM, [spot[0], 1.6, spot[1]]), 0]);
  await frames(H, 1500);
  const seen1 = id => H.evaluate(id => { HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)'); const O = HOST.collab.overlay();
    return { away: HOST.room.away(), mine: HOST.collab.mine(), live: !!HOST.collab.live(), mode: HOST.cur.peek('APP.mode'), playing: HOST.cur.peek('APP.playing'), t: HOST.cur.peek('APP.t'),
      world: HOST.cur.peek('GL.world.visible'), main: HOST.cur.peek('XR.main.mesh.visible'), stories: HOST.cur.peek('XR.stories'), card: O.cards.has(id),
      icon: (I => I.g.visible && I.k > 0.05)(O.rings.get(id).icon), others: [...O.cards.values()].filter(c => c.mesh.visible).length,
      icons: [...O.rings].filter(([k, o]) => k !== id && o.icon.k > 0.9).length, n: HOST.collab.stations().length,
      zone: (R => Math.hypot(R.hr.x - HOST.collab.station(id).x, R.hr.z - HOST.collab.station(id).z))(HOST.room.internals()) }; }, id);   // (zone: how far out it stands)
  const out1 = await seen1(S1.id), q8 = (await roomInfo(code)).seq, want1 = await A.evaluate(k => { const P = HOST.collab.val(k); return P.t + (HOST.collab.now() - P.at) / 1000; }, kP1);
  check('headset: walking out of its circle (into no other) it stays in its story: still its station, shown (scene and panel), playing on the station\'s clock, the others\' cards still hidden and their icons shown, the walk writing nothing',
    playsH && !!spot && out1.zone > 1.6 && !out1.away && out1.mine === S1.id && out1.live && out1.playing && out1.mode === 'story' && out1.world && out1.main && !out1.card && !out1.icon &&
    !out1.others && out1.icons === out1.n - 1 && Math.abs(out1.t - want1) < 1.5 && q8 === q7, JSON.stringify({ playsH, spot, out1, want1, writes: q8 - q7 }));
  // in step both ways while out there: a change on A (which follows the station) reaches the headset; a pause on the
  // headset reaches the room and A
  await peek(A, STORIES[HEADSET_STORY].change);
  const sOut = await stateOf(A);
  const tookOut = await until(H, s => { window.__xr.step(); return JSON.stringify(HOST.cur.collab.state()) === s; }, sOut, 6000);
  await H.evaluate(() => HOST.cur.peek('APP.togglePlay()'));
  const [, pausedA] = await Promise.all([frames(H, 1500), until(A, () => !HOST.cur.peek('APP.playing'), null, 6000)]);
  const room9 = (await roomInfo(code)).keys[kP1].v;
  check('headset: out of its circle it stays in step with the room both ways (a change on a page following the station reaches it; a pause on it reaches the room and the page)',
    tookOut && pausedA && !room9.playing && room9.mode === 'story', JSON.stringify({ tookOut, state: await stateOf(H), want: sOut, pausedA, room9 }));
  await H.evaluate(() => window.__xr.visibility('hidden'));
  await sleep(3300);
  await H.evaluate(() => window.__xr.visibility('visible'));
  await frames(H, 600);
  const out2 = await seen1(S1.id);
  check('headset: taken off and put on again out there, it is still in its story (no Stories screen, still its station, shown)', !out2.stories && !out2.away && out2.mine === S1.id &&
    out2.world && out2.main, JSON.stringify(out2));
  // back in: it never left, so nothing happens (no second arrival, nothing written)
  const q9a = (await roomInfo(code)).seq;
  await H.evaluate(h => window.__xr.head(h), headAt(S1, 0.4));
  await frames(H, 1500);
  const out3 = await seen1(S1.id), q9 = (await roomInfo(code)).seq, n9 = await arrivals();
  check('headset: walking back into its circle changes nothing (still its station and shown, no second arrival, nothing written)', !out3.away && out3.mine === S1.id && out3.world &&
    out3.main && !out3.icon && n9 === n7 && q9 === q9a, JSON.stringify({ out3, arrivals: n9 - n7, writes: q9 - q9a }));
  await A.evaluate(([k, v]) => HOST.collab.publish([[k, v]]), [kP1, play1]);   // (the station back in explore mode, as the rest expects)
  await until(H, () => { window.__xr.step(); return HOST.cur.peek('APP.mode') === 'explore'; }, null, 6000);
  // a ray: the others see it in room coordinates
  const ow = apply(ROOM, [S1.x + 0.2, 1.3, S1.z - 0.1]), dw = unit([0.3, -0.2, -1]);
  await H.evaluate(([o, d]) => window.__xr.ctrl(0, o, d), [ow, dw]);
  const hId = await H.evaluate(() => HOST.collab.id);
  let seen = null;   // presence goes out 15 times a second; a busy machine may take a while to show it
  for (let k = 0; k < 8 && !(seen && seen.hands.length); k++) {
    await frames(H, 400);
    seen = await A.evaluate(id => { const P = HOST.collab.people().get(id); return P && P.head ? { head: P.head, hands: P.hands, st: P.st } : null; }, hId);
  }
  const wantRay = [...unapply(ROOM, ow), ...rot(-ROOM[3], dw)], headRoom = unapply(ROOM, headAt(S1));
  check('headset: its rays reach the others in room coordinates', seen && seen.hands.length === 1 && near(seen.hands[0].slice(0, 6), wantRay, 3e-3) && seen.hands[0][6] > 0,
    seen ? `got ${fmt(seen.hands[0] || [])}, want ${fmt(wantRay)}` : 'no presence');
  check('headset: and its head, and the station it is at', seen && near(seen.head.slice(0, 3), headRoom, 3e-3) && seen.st === S1.id);
  // another person's presence (a headset elsewhere, in room coordinates, at this headset's station) is drawn in this
  // headset's room: the ray from its hand along its direction to its length, a dot at the end, a name tag; an avatar (not
  // here). At another circle, or at none, nobody is drawn (the people at your circle only), unless People: everyone
  const drawn = await H.evaluate(async () => {
    const C = HOST.collab.internals(), R = HOST.room.internals(), id = 'zz-test';
    const put = st => {
      if (!C.members.some(m => m.id === id)) C.members.push({ id, name: 'Test', color: '#ff7a59', kind: 'vr', here: false });
      C.pres.set(id, { id, at: performance.now(), st, head: [1, 1.6, -2, 0, 0, 0, 1], hands: [[1.2, 1.3, -2.1, 0.6, 0, -0.8, 2]] });
    };
    const run = async st => { for (let k = 0; k < 30; k++) { put(st); window.__xr.step(); await new Promise(r => setTimeout(r, 10)); } return HOST.collab.overlay().people.get(id); };
    const o = await run(HOST.collab.mine());
    if (!o) return null;
    o.g.updateMatrixWorld(true);
    const a = new THREE.Vector3(0, 0, 0).applyMatrix4(o.rays[0].matrixWorld), b = new THREE.Vector3(0, 0, 1).applyMatrix4(o.rays[0].matrixWorld);
    const toRoom = v => v.clone().applyMatrix4(R.mi).toArray();
    const out = { from: toRoom(a), to: toRoom(b), dot: toRoom(o.dots[0].getWorldPosition(new THREE.Vector3())), avatar: o.avatar.visible, tag: o.name, vis: o.g.visible };
    const other = HOST.collab.stations().find(s => s.id !== HOST.collab.mine()).id;
    out.other = (await run(other)).g.visible; out.none = (await run('')).g.visible;
    HOST.collab.seeAll(true);
    out.all = (await run(other)).g.visible && (await run('')).g.visible; out.kept = localStorage.getItem('collabPeople');
    HOST.collab.seeAll(false);
    out.back = (await run(other)).g.visible;
    C.pres.delete(id); C.members = C.members.filter(m => m.id !== id);
    return out;
  });
  const rayEnd = [1.2 + 0.6 * 2, 1.3, -2.1 - 0.8 * 2];
  check('headset: another person at its circle: their ray, dot, tag and avatar are drawn where they are in the room', drawn && drawn.vis && near(drawn.from, [1.2, 1.3, -2.1], 1e-3) &&
    near(drawn.to, rayEnd, 1e-3) && near(drawn.dot, rayEnd, 1e-3) && drawn.avatar && drawn.tag === 'Test', JSON.stringify(drawn));
  check('headset: a person at another circle or at none is not drawn; People: everyone (this headset\'s, kept here) draws them, and back again',
    drawn && !drawn.other && !drawn.none && drawn.all && drawn.kept === 'all' && !drawn.back, JSON.stringify(drawn));
  // the sound zone: the narration comes from the station's content (a panner there, the listener at your head)
  // and the <audio> element plays fainter with distance
  const cz = [S1.x - 1.4 * Math.sin(S1.yaw), 1.4, S1.z - 1.4 * Math.cos(S1.yaw)], czLocal = unapply(ownPose(H, LOCAL), apply(ROOM, cz));
  const headLocal = unapply(ownPose(H, LOCAL), headAt(S1)), dz = Math.hypot(...czLocal.map((v, i) => v - headLocal[i])), vol = Math.min(1, 1.5 / (1.5 + 2.5 * Math.max(0, dz - 1.5)));
  const zone = await H.evaluate(() => { const A = HOST.audio.state(), p = A.pan, L = A.ctx && A.ctx.listener;
    return { pan: p ? [p.positionX.value, p.positionY.value, p.positionZ.value] : null, ear: L ? [L.positionX.value, L.positionY.value, L.positionZ.value] : null, vol: A.el.volume, model: p && p.panningModel,
      refDistance: p && p.refDistance }; });
  check('headset: the sound zone puts the narration at the station, at full volume at its spot', zone.pan && zone.model === 'HRTF' && near(zone.pan, czLocal, 1e-3) &&
    near(zone.ear, headLocal, 1e-3) && Math.abs(zone.vol - vol) < 0.012 && vol === 1 && zone.refDistance === 1.5, `${JSON.stringify(zone)}, want ${fmt(czLocal)} at volume ${vol.toFixed(3)}`);
  // pointing with the trigger: the menu's clock only shows the time (the trigger there opens nothing); another station's
  // card takes the press
  const press = async target => {
    await H.evaluate(t => {
      const X = window.__xr, c = HOST.cur.peek('XR.ctrls')[0], V = THREE.Vector3;
      const head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
      const o = head.clone().add(new V(0.12, -0.3, -0.1)), d = new V(...t).sub(o).normalize();
      c.src = c.src || { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null };
      c.g.visible = true;
      c.g.matrix.compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), d), new V(1, 1, 1));
      c.wantPress = true;
    }, target);
    await frames(H, 150);
  };
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 150);
  const opened = await H.evaluate(() => { const O = HOST.collab.overlay(); return { open: HOST.collab.menu, panel: O.panelG.visible, vis: O.panel.vis, ids: HOST.collab.menuIds() }; });
  check('headset: open, the menu has Close in its header, its four tabs and Exit',
    opened.open && opened.panel && opened.vis > 200 && ['close', 'exit', 'tab:story', 'tab:settings', 'tab:circles', 'tab:debug'].every(i => opened.ids.includes(i)), JSON.stringify(opened));
  // the Story tab (at its station): the story's own two panels on the menu (their textures, under its tabs), a press there
  // is a press on the story's own panel (its Replay story, then Explore now, through the copy), and the grip on the copy
  // moves the menu, never the story's panel
  const storyTab = await H.evaluate(async () => {
    const X = window.__xr, V = THREE.Vector3, M4 = THREE.Matrix4, O = HOST.collab.overlay(), P = s => HOST.cur.peek(s);
    // (the story's panels drawn each step: this pretend headset runs the story's xrBegin, not its own frame, so they would
    // keep their last drawing, as of story mode, with its button for the other mode)
    const draw = () => { for (const M of P('XR.panels')) { M.last = ''; M.t = -1e9; P('panelTick')(M, performance.now() + 1e6); } };
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); draw(); await new Promise(r => setTimeout(r, 20)); } };
    HOST.collab.menuTab('story'); await steps(4);
    const sp = HOST.cur.panels(), out = { main: O.mirror.main.visible && O.mirror.main.material.map === sp.main.tex, foot: O.mirror.foot.visible && O.mirror.foot.material.map === sp.foot.tex,
      under: O.mirror.main.getWorldPosition(new V()).y < O.panelG.getWorldPosition(new V()).y, mode0: P('APP.mode') };
    const head = () => new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
    const c = P('XR.ctrls')[0];
    // (the session's own input source, so the shell can tell which controller holds the grip)
    c.src = X.session.inputSources[0] || (X.session.inputSources[0] = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null, targetRaySpace: {} });
    const aimAt = p => { const o = head().add(new V(0.12, -0.3, -0.1)); c.g.visible = true; c.g.matrix.compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), p.clone().sub(o).normalize()), new V(1, 1, 1)); };
    // a button of the story's main panel, through the menu's copy: its point on the copy
    const onCopy = id => { const Q = sp.main, r = Q.regions.find(x => x.id === id && x.fn); if (!r) return null;
      O.panelG.updateMatrixWorld(true);   // (where the menu is now: the shell moves it each frame)
      return O.mirror.main.localToWorld(new V((r.x + r.w / 2) / Q.w - 0.5, 0.5 - (r.y + r.h / 2) / Q.h, 0)); };
    for (const want of ['story', 'explore']) {
      await steps(3);
      const at = onCopy('mode');
      if (!at) { out['no' + want] = true; break; }
      aimAt(at); await steps(3); out['hover' + want] = c.hover && c.hover.kind === 'panel' && c.hover.P === sp.main && !!c.hover.menu && (sp.main.at(c.hover.x, c.hover.y) || {}).id === 'mode';
      c.wantPress = true; await steps(2); c.g.dispatchEvent({ type: 'selectend' }); await steps(2);   // (pressed on a frame, let go: the button's own release)
      for (let k = 0; k < 60 && P('APP.mode') !== want; k++) await steps(1);
      out['mode' + want] = P('APP.mode');
    }
    // the grip on the copy: the menu goes with the controller, the story's panel stays
    const pk = 'st.' + HOST.collab.mine() + '.panel', before = JSON.stringify(HOST.collab.internals().keys.get(pk) || null), g0 = O.panelG.position.clone();
    O.panelG.updateMatrixWorld(true);
    const at = O.mirror.main.localToWorld(new V(0, 0, 0));
    aimAt(at); await steps(3); X.step();   // (a grip comes between frames, on a fresh hover)
    X.fire('squeezestart', { inputSource: c.src }); await steps(2);
    out.grabbed = HOST.collab.menuGrab && !P('XR.ctrls[0].grab');
    aimAt(at.clone().add(new V(0.3, 0, 0))); await steps(4);
    out.moved = +O.panelG.position.distanceTo(g0).toFixed(3);
    X.fire('squeezeend', { inputSource: c.src }); await steps(2);
    out.storyPanel = JSON.stringify(HOST.collab.internals().keys.get(pk) || null) === before;
    c.g.visible = false;
    HOST.collab.panelOpen(false); HOST.collab.menuTab('settings'); await steps(2);
    localStorage.removeItem('xrMenuAt');
    return out;
  });
  check('headset: the menu\'s Story tab shows the story\'s own panels, a press there works the story\'s panel (Replay story, Explore now), and the grip on it moves the menu, not the story\'s panel',
    storyTab.main && storyTab.foot && storyTab.under && storyTab.mode0 === 'explore' && storyTab.hoverstory && storyTab.modestory === 'story' && storyTab.modeexplore === 'explore' &&
    storyTab.grabbed && storyTab.moved > 0.1 && storyTab.storyPanel, JSON.stringify(storyTab));
  await frames(H, 150);
  // a station's card 1 m behind the story's own panel: the panel takes the ray (it is nearer, and drawn on top);
  // without the panel in front the card would have taken it
  const depth = await H.evaluate(async () => {
    const C = HOST.collab.internals(), R = HOST.room.internals(), V = THREE.Vector3, X = window.__xr;
    const P = HOST.cur.peek('XR.main && XR.main.mesh');
    if (!P || !P.visible) return { err: 'no story panel' };
    const pc = P.getWorldPosition(new V()), head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
    // in the room: the card's centre 1 m on along the line from the head through the panel, level, facing back
    const pr = pc.clone().applyMatrix4(R.mi), hr = head.clone().applyMatrix4(R.mi), dir = pr.clone().sub(hr).setY(0).normalize();
    const cc = pr.clone().addScaledVector(dir, 1); cc.y = 1.45;
    // its spot further on (facing back), so the headset does not walk into it
    const yaw = Math.atan2(dir.x, dir.z), id = 'zzdepth', st = { id, story: 'robots', x: cc.x + 1.4 * Math.sin(yaw), z: cc.z + 1.4 * Math.cos(yaw), yaw };
    C.st.push(st); C.stById.set(id, st);
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
    // (in a circle another station's card shows only while it is pointed at: as if it just had been)
    const rg = HOST.collab.overlay().rings.get(id);
    if (rg) { rg.seenAt = performance.now() + 60000; rg.peek = 1; }
    for (let k = 0; k < 2; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
    const card = HOST.collab.overlay().cards.get(id);
    if (!card || !card.mesh.visible) return { err: 'no card' };
    const cw = card.mesh.getWorldPosition(new V()), d = cw.clone().sub(pc).normalize(), o = pc.clone().addScaledVector(d, -0.6);
    const c = HOST.cur.peek('XR.ctrls')[0];
    c.src = c.src || { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null };
    c.g.visible = true; c.g.matrix.compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), d), new V(1, 1, 1));
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
    const kind = c.hover && c.hover.kind, alone = HOST.collab.ray(0, o, d), behind = HOST.collab.ray(0, o, d, 0.6);
    C.st.splice(C.st.indexOf(st), 1); C.stById.delete(id);
    c.g.visible = false; c.src = null;
    for (let k = 0; k < 2; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
    return { kind, alone: alone && alone.dist, behind: !!behind, toCard: cw.distanceTo(o) };
  });
  check('headset: the story\'s own panel in front of a station\'s card takes the ray (the card alone would)', depth.kind === 'panel' && depth.alone && Math.abs(depth.alone - depth.toCard) < 0.05 && !depth.behind,
    JSON.stringify(depth));
  // stations are walk-in only: the trigger on another station's card runs nothing from afar (a notice says to walk into
  // its circle), and the headset stays at its own. In a circle that card shows once its icon is pointed at
  const SP = await stationFor(PICK_STORY);
  const ringP = await ringAt(H, SP.id), hovRing = !!ringP && await pointAt(H, ringP) === SP.id;
  const peeked = hovRing && await until(H, id => { window.__xr.step(); const O = HOST.collab.overlay(), c = O.cards.get(id); return !!c && c.mesh.visible && O.hit.includes(c.mesh); }, SP.id, 3000);
  const cardAt = await H.evaluate(id => { const c = HOST.collab.overlay().cards.get(id); return c ? c.mesh.getWorldPosition(new THREE.Vector3()).toArray() : null; }, SP.id);
  const hovCard = peeked && !!cardAt && await pointAt(H, cardAt) === SP.id;
  if (cardAt) await press(cardAt);
  const went = await until(H, k => HOST.curKey === k || HOST.busy, PICK_STORY, 3000);
  await frames(H, 200);
  const pk = await H.evaluate(() => ({ key: HOST.curKey, mine: HOST.collab.mine(), note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title }));
  const rigP = await rigOf(H), wantP = rigAt(S1, ownPose(H, LOCAL));
  check(`headset: the trigger on another station's card runs nothing from afar (${PICK_STORY}): a notice says to walk into its circle, and the headset stays at its own`,
    hovRing && peeked && hovCard && !went && pk.key === HEADSET_STORY && pk.mine === S1.id && pk.note === 'Walk into its circle' && near(rigP.slice(0, 3), wantP.slice(0, 3), 1e-4),
    JSON.stringify({ hovRing, peeked, hovCard, went, pk, rig: rigP, want: wantP }));
  // the grip on another station's card picks it up: pointed 20 degrees further left it swings round the hand, raised
  // 10 degrees it goes further, a twist of the wrist turns it; the room has it while it moves (ten times a second)
  // and where it is put down; when someone else moves it, its ring here glides there
  const SM = await stationFor(MOVE_STORY);
  const grabStep = (what, deg) => H.evaluate(async ([id, what, deg]) => {
    const X = window.__xr, V = THREE.Vector3, Q = THREE.Quaternion, rad = deg * Math.PI / 180;
    const run = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) { X.step(); await new Promise(r => setTimeout(r, 16)); } };
    const G = window.__grab = window.__grab || {};
    if (what === 'peek') {   // (in a circle another station's card shows once its icon is pointed at, or its ring's near side when it shows)
      const O = HOST.collab.overlay(), o = O.rings.get(id), head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
      const c = o.ring.getWorldPosition(new V()), p = O.hit.includes(o.ring) ? c.clone().addScaledVector(head.clone().sub(c).setY(0).normalize(), 0.48) : o.ball.getWorldPosition(new V());
      G.o = head.clone().add(new V(0.12, -0.3, -0.1)); G.q = new Q().setFromUnitVectors(new V(0, 0, -1), p.sub(G.o).normalize());
    } else if (what === 'aim') {
      const card = HOST.collab.overlay().cards.get(id);
      if (!card) return { err: 'no card' };
      const head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert());
      G.o = head.clone().add(new V(0.12, -0.3, -0.1));
      G.q = new Q().setFromUnitVectors(new V(0, 0, -1), card.mesh.getWorldPosition(new V()).sub(G.o).normalize());
    } else if (what === 'swing') G.q.premultiply(new Q().setFromAxisAngle(new V(0, 1, 0), rad));
    else if (what === 'raise') { const f = new V(0, 0, -1).applyQuaternion(G.q); G.q.premultiply(new Q().setFromAxisAngle(f.cross(new V(0, 1, 0)).normalize(), rad)); }
    else if (what === 'twist') G.q.premultiply(new Q().setFromAxisAngle(new V(0, 0, -1).applyQuaternion(G.q), rad));
    if (G.o) X.aim(0, new THREE.Matrix4().compose(G.o, G.q, new V(1, 1, 1)));
    if (what === 'grip') { X.step(); X.fire('squeezestart', { inputSource: X.session.inputSources[0] }); }   // (a grip comes between frames, on a fresh hover)
    if (what === 'let go') X.fire('squeezeend', { inputSource: X.session.inputSources[0] });
    await run(what === 'aim' || what === 'peek' ? 200 : 400);
    const h = HOST.collab.internals().hov.get(0), o = HOST.room.toRoom(G.o.clone());
    return { hov: h && h.target.kind === 'station' ? h.target.id : '', moving: HOST.room.moving, hand: [o.x, o.z], st: HOST.collab.station(id) };
  }, [SM.id, what, deg || 0]);
  await grabStep('peek');
  const g0 = await grabStep('aim'), g1 = await grabStep('grip');
  const sM0 = g1.st, vM0 = [sM0.x - g1.hand[0], 0, sM0.z - g1.hand[1]], deg = d => d * Math.PI / 180;
  const g2 = await grabStep('swing', 20);
  const vM1 = rot(deg(20), vM0), wM1 = [g1.hand[0] + vM1[0], g1.hand[1] + vM1[2], sM0.yaw + deg(20)];
  const seenA = await until(A, ([id, w]) => { const s = HOST.collab.station(id); return !!s && Math.hypot(s.x - w[0], s.z - w[1]) < 0.01; }, [SM.id, wM1], 3000);
  await grabStep('raise', 10);
  await grabStep('twist', 30);
  const g5 = await grabStep('let go');
  // (raised 10 degrees it goes exp(2 x 0.17) further, but never beyond 12 m from the hand, as carryStation has it: with
  // the stories' order since v107 the station carried stands about 10 m from the headset's own)
  const dM0 = Math.hypot(vM1[0], vM1[2]), kM2 = Math.min(12, Math.max(Math.min(0.3, dM0), dM0 * Math.exp(2 * deg(10)))) / dM0;
  const wantM = [g1.hand[0] + vM1[0] * kM2, g1.hand[1] + vM1[2] * kM2, Math.atan2(Math.sin(sM0.yaw + deg(20) - deg(30)), Math.cos(sM0.yaw + deg(20) - deg(30)))];
  const putA = await until(A, ([id, w]) => { const s = HOST.collab.station(id); return !!s && Math.hypot(s.x - w[0], s.z - w[1]) < 0.01 && Math.abs(Math.sin(s.yaw - w[2])) < 0.01; }, [SM.id, wantM], 3000);
  check('headset: the grip on a station\'s card picks it up (its story does not move), pointing swings it round, and the others see it move',
    g0.hov === SM.id && g1.moving === SM.id && !(await H.evaluate(() => HOST.cur.peek('XR.ctrls[0].grab'))) && !!g2.st && Math.hypot(g2.st.x - wM1[0], g2.st.z - wM1[1]) < 0.01 && seenA,
    JSON.stringify({ hov: g0.hov, moving: g1.moving, st: g2.st, want: wM1, seenA }));
  check('headset: raised it goes further, a twist of the wrist turns it, and the room has it where it is put down', putA && !g5.moving &&
    Math.hypot(g5.st.x - wantM[0], g5.st.z - wantM[1]) < 0.01 && Math.abs(Math.sin(g5.st.yaw - wantM[2])) < 0.01, JSON.stringify({ st: g5.st, want: wantM, putA }));
  await A.evaluate(s => HOST.collab.publish([['st.' + s.id, { story: s.story, x: s.x, z: s.z, yaw: s.yaw }]]), sM0);
  await until(H, ([id, x]) => { const s = HOST.collab.station(id); return !!s && Math.abs(s.x - x) < 1e-6; }, [SM.id, sM0.x], 3000);
  const glide = await H.evaluate(async ([id, x, z]) => {
    const X = window.__xr, ring = () => { const g = HOST.collab.overlay().rings.get(id).g; return Math.hypot(g.position.x - x, g.position.z - z); };
    const before = ring(); X.step(); const one = ring();
    let n = 1;   // (in frames: a slow machine draws few, and each eases at most a tenth of a second's worth)
    for (; n < 120 && ring() > 0.002; n++) { X.step(); await new Promise(r => setTimeout(r, 16)); }
    return { before, one, after: ring(), frames: n };
  }, [SM.id, sM0.x, sM0.z]);
  check('headset: a station someone else moves glides to its new place here', glide.before > 0.5 && glide.one > 0.02 && glide.one < glide.before && glide.after < 0.002 && glide.frames > 2, JSON.stringify(glide));
  // the circles lock: locked from a page, the grip moves no station and Arrange all is refused; unlocked with the
  // headset panel's button, for everyone
  await A.evaluate(() => HOST.collab.lock(true));
  const lockSeen = await until(H, () => HOST.collab.locked, null, 3000);
  await grabStep('peek');
  const lk0 = await grabStep('aim'), lk1 = await grabStep('grip');
  await grabStep('let go');
  const arrRefused = await H.evaluate(() => { const before = JSON.stringify(HOST.collab.stations()); HOST.collab.arrange({ x: 5, z: 5, yaw: 0 }); return before === JSON.stringify(HOST.collab.stations()); });
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 300);
  const unlockBtn = await H.evaluate(() => { const r = HOST.collab.menuFind('lock'); if (!r || !r.fn) return false; r.fn(); return true; });
  const unlocked = await until(A, () => !HOST.collab.locked, null, 3000);
  await H.evaluate(() => HOST.collab.panelOpen(false));
  check('headset: the circles lock (from a page) stops the grip moving a station and Arrange all; the menu\'s Lock circles button unlocks it for everyone',
    lockSeen && lk0.hov === SM.id && !lk1.moving && !!lk1.st && Math.abs(lk1.st.x - lk0.st.x) < 1e-6 && arrRefused && unlockBtn && unlocked,
    JSON.stringify({ lockSeen, hov: lk0.hov, moving: lk1.moving, arrRefused, unlockBtn, unlocked }));
  // Sound check in the menu (the stories have theirs on the Stories screen, which a room never shows): a page in place of
  // the rest of the menu, a beep through each engine, the engine choice (the audio element, then automatic again) and
  // what the sound system is doing; Back goes back to the menu
  const snd = await H.evaluate(async () => {
    const X = window.__xr, S = HOST.collab.overlay().panel, ids = () => S.regions.map(r => r.id);
    const tap = id => { const r = S.regions.find(x => x.id === id); if (r && r.fn) { r.fn(); S.sig = ''; return true; } return false; };   // (S.sig: as a press clears it)
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } };
    HOST.collab.panelOpen(true); await steps(3);
    const sb = HOST.collab.menuFind('sound'), out = { button: !!sb, tab: HOST.collab.menuTab() };
    if (sb) sb.fn();
    await steps(3);
    out.page = ids(); out.tall = S.vis;
    const beep = HOST.audio.beep, beeps = [];
    HOST.audio.beep = e => { beeps.push(e); };   // (asked for through the engine named; no sound in a test)
    tap('snd:beepW'); tap('snd:beepM');
    HOST.audio.beep = beep; out.beeps = beeps.join();
    tap('snd:media'); await steps(3); out.media = HOST.audio.pref;
    tap('snd:auto'); await steps(3); out.auto = HOST.audio.pref;
    tap('snd:back'); await steps(3);
    out.back = ids().includes('tab:settings') && ids().includes('sound') && !ids().includes('snd:beepW');
    HOST.collab.panelOpen(false); await steps(2);
    return out;
  });
  check('headset: Sound check in the menu (under Debug): a beep through each engine, the engine choice and what the sound system is doing; Back returns to the tab',
    snd.button && snd.tab === 'debug' && ['snd:beepW', 'snd:beepM', 'snd:auto', 'snd:webaudio', 'snd:media', 'snd:reset', 'snd:back'].every(id => snd.page.includes(id)) && !snd.page.includes('exit') &&
    snd.tall > 600 && snd.beeps === 'webaudio,media' && snd.media === 'media' && snd.auto === 'auto' && snd.back, JSON.stringify(snd));
  // a click of either stick opens the menu, floating in front of you (0.8 m ahead and a little below your eyes, turned to
  // you), and closes it again; unused (no press, no ray or fingertip on it) it closes by itself, not while calibrating;
  // it stays put while you look about a little and glides back in front once you have turned further; the grip on it
  // carries it, where it is let go it stays (not following your head), and it opens there next time (its distance and
  // height kept on this headset); with tracked hands two quick pinches of the left hand pointing at nothing open and
  // close the menu (one pinch, two slow ones, the right hand's or the left's pointing at a panel do not), and the right
  // index fingertip presses its buttons by touch
  const hand = await H.evaluate(async () => {
    const X = window.__xr, V = THREE.Vector3, M4 = THREE.Matrix4, O = HOST.collab.overlay(), S = O.panel;
    const steps = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } };
    const wait = async ms => { const t0 = performance.now(); while (performance.now() - t0 < ms) await steps(1); };
    HOST.collab.panelOpen(false);
    const inv = () => X.W.local.clone().invert();
    const headNow = () => new V().setFromMatrixPosition(X.W.head).applyMatrix4(inv());
    const gaze = () => new V(0, 0, -1).transformDirection(X.W.head).transformDirection(inv());
    // (every offset from the head below is along the head's own right, up and forward (byHead): the head is turned in its
    // local space, the pretend headsets standing off their origin since 27 November 2026, so a step along local x is not a
    // step to its side. Written for a head facing local -z, these hands had pointed elsewhere once it was turned)
    const hf = gaze().setY(0).normalize(), hr = new V(-hf.z, 0, hf.x), byHead = (x, y, z) => hr.clone().multiplyScalar(x).add(new V(0, y, 0)).addScaledVector(hf, -z);
    const head = headNow(), lp = head.clone().add(byHead(-0.2, -0.35, -0.3));
    X.aim(1, new M4().compose(lp, new THREE.Quaternion(), new V(1, 1, 1)));
    await steps(4);
    localStorage.removeItem('xrMenuAt');
    const out = { closed: !HOST.collab.menu && !O.panelG.visible };
    // where the open menu is: its middle's distance from the eyes, how far ahead along the gaze (level), and whether it
    // faces you
    const mid = () => S.mesh.getWorldPosition(new V());
    // (frames until the menu has stopped moving, 4 s at most: it glides into place as it opens, and a page drawing in
    // software may not have finished in the fixed 0.5 s this step waited before, which made the grip's check flaky)
    const settle = async () => { const t0 = performance.now(); let p = mid(); for (;;) { await steps(2); const q = mid(); if (q.distanceTo(p) < 1e-4 || performance.now() - t0 > 4000) return; p = q; } };
    const where = () => { const m = mid(), h = headNow(), d = m.clone().sub(h), f = gaze(); f.y = 0; f.normalize(); const dl = d.clone(); dl.y = 0; dl.normalize();
      return { dist: +d.length().toFixed(3), flat: +Math.hypot(d.x, d.z).toFixed(3), ahead: +dl.dot(f).toFixed(3), faces: +new V(0, 0, 1).applyQuaternion(O.panelG.quaternion).dot(h.clone().sub(m).normalize()).toFixed(3), p: m.toArray().map(v => +v.toFixed(3)) }; };
    // the left stick's click (button 3), pressed and let go: open; again: closed; the right stick's the same. Since v125 a
    // click opens or closes the menu once 0.4 s have passed with no second click (two are moving with the sticks): each
    // click is let go, then 0.5 s pass before the menu is read
    const btn = { pressed: false }, rbtn = { pressed: false };
    X.session.inputSources[1].gamepad = { buttons: [{}, {}, {}, btn], axes: [0, 0, 0, 0], hapticActuators: [] };
    await steps(2);
    btn.pressed = true; await steps(2); btn.pressed = false; await wait(500); await steps(3); out.stick = HOST.collab.menu;
    out.float = where(); out.pscale = O.panelG.scale.x; out.d0 = HOST.collab.menuPos().d;
    out.ids = S.regions.map(r => r.id).slice(0, 5);
    btn.pressed = true; await steps(2); btn.pressed = false; await wait(500); await steps(2);
    out.stickClosed = !HOST.collab.menu && !O.panelG.visible;
    const right = X.session.inputSources[0] || (X.session.inputSources[0] = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null, targetRaySpace: {} });
    right.gamepad = { buttons: [{}, {}, {}, rbtn], axes: [0, 0, 0, 0], hapticActuators: [] };
    await steps(2);
    rbtn.pressed = true; await steps(2); rbtn.pressed = false; await wait(500); await steps(2); out.rstick = HOST.collab.menu;
    rbtn.pressed = true; await steps(2); rbtn.pressed = false; await wait(500); await steps(2); out.rstickClosed = !HOST.collab.menu;
    right.gamepad = null;
    // the right controller held low, pointing at the floor (nothing of the menu)
    const at = () => X.aim(0, new M4().compose(head.clone().add(byHead(0.3, -0.6, 0)), new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), new V(0, -1, 0)), new V(1, 1, 1)));
    at(); await steps(2);
    // unused, it closes by itself (here after 0.6 s); a ray resting on it keeps it open; not while calibrating (the right
    // controller put away meanwhile: its ray, straight ahead from beside the clock, can rest on the menu)
    const idle0 = HOST.collab.menuIdle(), away0 = () => { const c = HOST.cur.peek('XR.ctrls')[0]; c.g.visible = false; };
    HOST.collab.menuIdle(600); away0(); await steps(2);
    btn.pressed = true; await steps(2); btn.pressed = false; await steps(2);
    await wait(1100); for (let k = 0; k < 40 && HOST.collab.menu; k++) await wait(100);   // (a slow page draws a frame a second: given time, as below)
    out.idleClosed = !HOST.collab.menu && (window.__collabLog.filter(e => e.ev === 'menu').pop() || {}).by === 'idle';
    btn.pressed = true; await steps(2); btn.pressed = false; await steps(2);
    const c0 = HOST.cur.peek('XR.ctrls')[0], ro = headNow().add(byHead(0.1, -0.2, 0));
    c0.src = c0.src || right; c0.g.visible = true;
    const aimMenu = () => c0.g.matrix.compose(ro, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), mid().sub(ro).normalize()), new V(1, 1, 1));
    // (held for two idle times of 1.5 s, not 0.6 s: the ray counts as use only in a frame that finds its rest under 250 ms
    // old, and a software frame can be longer than that, or than 0.6 s, so one or two frames without it closed the menu
    // under load (row K's known red, idleHeld). It still proves the rule: unheld, the menu closes after 1.5 s, held it
    // stays open for twice that)
    HOST.collab.menuIdle(1500);
    const t0 = performance.now(); while (performance.now() - t0 < 3200) { aimMenu(); await steps(1); }
    out.idleHeld = HOST.collab.menu;
    away0();
    await wait(1700); for (let k = 0; k < 40 && HOST.collab.menu; k++) await wait(100);   // (a frame a second here: given time)
    HOST.collab.menuIdle(600);
    out.idleAfter = !HOST.collab.menu;
    HOST.room.calibrate(); btn.pressed = true; await steps(2); btn.pressed = false; await steps(2);
    await wait(1000); out.idleCalib = HOST.collab.menu && !!HOST.room.internals().calib;
    HOST.room.cancel(); HOST.collab.panelOpen(false); await steps(2);
    HOST.collab.menuIdle(idle0);   // (the right controller stays away for the follow below: a ray on the menu holds it)
    // it stays put as you look about a little (15 degrees), and glides back in front once you have turned further (60)
    const H0 = X.W.head.clone(), turn = a => { X.W.head = H0.clone().multiply(new M4().makeRotationY(a)); };
    btn.pressed = true; await steps(2); btn.pressed = false; await wait(500); await steps(3);
    const p0 = mid(); turn(15 * Math.PI / 180); await steps(10);
    out.still = +mid().distanceTo(p0).toFixed(4);
    turn(60 * Math.PI / 180); await wait(1500);
    out.follow = where();
    X.W.head = H0; HOST.collab.panelOpen(false); await steps(3);
    // the grip on it (the right controller's ray on its middle) carries it: let go 0.3 m to the side it stays there, even
    // with the head turned 60 degrees; closed and opened again it opens at the distance and height it was left at
    btn.pressed = true; await steps(2); btn.pressed = false; await wait(500); await steps(3); await settle();
    const aimTo = p => { const m = new M4().compose(ro, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), p.clone().sub(ro).normalize()), new V(1, 1, 1)); X.aim(0, m); };
    const m0 = mid(); aimTo(m0); await steps(3);
    // the 250 ms window itself, which the stamps below (here and before the pinches on a panel) stand in for: a frame dates
    // the ray's rest anew, and a grip on a rest older than 250 ms (shared.js hovOf, which the pinches share) takes nothing
    {
      const hv = () => HOST.collab.internals().hov.get(0), a0 = hv() ? hv().at : Infinity;
      await steps(1);
      const h1 = hv();
      out.hovRefresh = !!h1 && h1.target && h1.target.kind === 'panel' && h1.at > a0;
      if (h1) h1.at = performance.now() - 1000;
      X.fire('squeezestart', { inputSource: X.session.inputSources[0] });
      out.staleGrab = !!HOST.collab.menuGrab;
      X.fire('squeezeend', { inputSource: X.session.inputSources[0] });
      aimTo(m0); await steps(2);
    }
    // (the grip takes what its ray rested on in the last 250 ms, shared.js hovOf: a headset's frame is 11 to 14 ms, but one
    // frame drawn in software here can take longer than that between the ray's rest and the grip, and the grab then found
    // nothing: flaky on a busy machine. So the ray's rest is dated now, as a headset's next frame would have it)
    { const h = HOST.collab.internals().hov.get(0); if (h) h.at = performance.now(); }
    X.fire('squeezestart', { inputSource: X.session.inputSources[0] }); await steps(2);
    out.grab = HOST.collab.menuGrab;
    const to = m0.clone().add(byHead(-0.3, 0.1, -0.2)); aimTo(to); await steps(4);
    X.fire('squeezeend', { inputSource: X.session.inputSources[0] }); await steps(2);
    out.carried = +mid().distanceTo(m0).toFixed(3); out.put = !HOST.collab.menuGrab; out.pos = HOST.collab.menuPos(); out.kept = localStorage.getItem('xrMenuAt');
    at(); await steps(2);
    const p1 = mid(); turn(60 * Math.PI / 180); await wait(1500);
    out.pinnedStill = +mid().distanceTo(p1).toFixed(4);
    X.W.head = H0; HOST.collab.panelOpen(false); await steps(3);
    btn.pressed = true; await steps(2); btn.pressed = false; await wait(500); await steps(3); await settle();
    // (along the floor, against the first opening: it hangs from its top edge, so its middle's height follows the tab
    // shown, and this test's head is a few centimetres from the shell's eye; both open straight ahead)
    out.again = where(); out.againWant = +(out.float.flat + out.pos.d - out.d0).toFixed(3);
    HOST.collab.panelOpen(false); localStorage.removeItem('xrMenuAt'); await steps(2);
    btn.pressed = true; await steps(2); btn.pressed = false; await wait(500); await steps(2);
    // hands: a left wrist turned every which way, its ray pointing up (at nothing); the right index fingertip
    const J = m => ({ world: X.W.local.clone().multiply(m) }), tip = J(new M4());
    const tipAt = v => { tip.world = X.W.local.clone().multiply(new M4().makeTranslation(v.x, v.y, v.z)); };
    const wq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 0.7, -0.3)), wp = head.clone().add(byHead(-0.15, -0.4, -0.35)), wm = new M4().compose(wp, wq, new V(1, 1, 1));
    HOST.collab.panelOpen(false);
    const left = { handedness: 'left', targetRayMode: 'tracked-pointer', gamepad: null, targetRaySpace: J(wm), hand: new Map([['wrist', J(wm)]]) };
    const rightH = { handedness: 'right', targetRayMode: 'tracked-pointer', gamepad: null, targetRaySpace: J(new M4()), hand: new Map([['index-finger-tip', tip]]) };
    X.session.inputSources[1] = left; X.session.inputSources[0] = rightH;
    const up = new M4().compose(lp, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), new V(0, 1, 0)), new V(1, 1, 1));
    X.aim(1, up); left.targetRaySpace = J(up);
    tipAt(head.clone().add(byHead(0.3, -0.3, -0.2)));
    await steps(25);
    out.handClosed = !HOST.collab.menu;
    const pinch = src => X.fire('selectstart', { inputSource: src });
    // (no frame stepped between the two: on a loaded machine one step can take longer than the 0.4 s a double pinch has;
    // the pairs below waited with wait(), which steps frames, until 27 November 2026: idle() waits without one)
    const idle = ms => new Promise(r => setTimeout(r, ms));
    // (a pinch takes what its ray rested on in the last 250 ms, as the grip does: dated now before a pinch that must land on a
    // panel, as a headset's next frame would have it; a frame drawn in software can be longer than that)
    const fresh = i => { const h = HOST.collab.internals().hov.get(i); if (h) h.at = performance.now(); };
    pinch(left); await idle(150); pinch(left); await steps(2); out.pinch2 = HOST.collab.menu;
    await idle(500);   // (a pause between two double pinches, as a person makes: the next pair's first within 0.4 s of the last would be heard as part of that one)
    pinch(left); await idle(120); pinch(left); await steps(2); out.pinch2Closed = !HOST.collab.menu;
    await idle(500);
    pinch(left); await wait(700); out.pinch1 = HOST.collab.menu;
    pinch(left); await wait(600); pinch(left); await steps(2); out.pinchSlow = HOST.collab.menu;
    await wait(500);
    pinch(rightH); await idle(120); pinch(rightH); await steps(2); out.pinchRight = HOST.collab.menu;
    await wait(500);
    // two pinches with the left hand's ray on the story's own panel are the panel's, not a toggle (the scene, the
    // flock's sky here, counts as nothing: the double pinches above pointed up into it)
    const pm = HOST.cur.peek('XR.main && XR.main.mesh.visible ? XR.main.mesh.getWorldPosition(new THREE.Vector3()) : null');
    if (pm) {
      const m = new M4().compose(lp, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), pm.clone().sub(lp).normalize()), new V(1, 1, 1));
      X.aim(1, m); left.targetRaySpace = J(m); await steps(3);
      fresh(1); pinch(left); await idle(120); fresh(1); pinch(left); await steps(2); out.pinchOnPanel = HOST.collab.menu;
      X.aim(1, up); left.targetRaySpace = J(up); await steps(3); await wait(500);
    } else out.pinchOnPanel = 'no panel';
    // open (by two pinches), the left hand's ray on the menu: two pinches there are the menu's, not a toggle
    pinch(left); await idle(120); pinch(left); await steps(3);
    const lo = headNow().add(byHead(-0.15, -0.25, -0.1)), onMenu = () => { const m = new M4().compose(lo, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), mid().sub(lo).normalize()), new V(1, 1, 1)); X.aim(1, m); left.targetRaySpace = J(m); };
    onMenu(); await steps(3); onMenu(); await steps(2);
    fresh(1); pinch(left); await wait(120); onMenu(); fresh(1); pinch(left); await steps(2); out.pinchOnMenu = HOST.collab.menu;
    X.aim(1, up); left.targetRaySpace = J(up); await steps(3);
    // a fingertip on Exit (under Settings): hovered 4 cm in front of it, pressed within 1.5 cm, once, again after pulling back
    HOST.collab.menuTab('settings'); await steps(3);
    out.finger = HOST.collab.menu && O.panelG.visible;
    const s = X.session, e0 = s.end; let n = 0; s.end = () => { n++; };
    const r = S.regions.find(x => x.id === 'exit'), Hh = S.mw * S.h / S.w;
    if (!r) { out.noExit = HOST.collab.menuIds(); HOST.collab.panelOpen(false); return out; }   // (the menu not open: say so, not crash)
    const onExit = d => S.mesh.localToWorld(new V((r.x + r.w / 2) / S.w * S.mw - S.mw / 2, (0.5 - (r.y + r.h / 2) / S.vis) * Hh, d / O.panelG.scale.x));
    tipAt(onExit(0.04)); await steps(2); out.pokeHover = S.hover;
    tipAt(onExit(0.005)); await steps(2); out.poke1 = n; await steps(2); out.poke1b = n;
    tipAt(onExit(0.04)); await steps(2); tipAt(onExit(0.005)); await steps(2); out.poke2 = n;
    // a poke and a pinch on the ray at the same button at once press it once; a pinch a second later is its own
    const cr = HOST.cur.peek('XR.ctrls')[0], ro2 = headNow().add(byHead(0.1, -0.2, 0)), rd = onExit(0).sub(ro2).normalize();
    cr.src = cr.src || { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null };
    cr.g.visible = true; cr.g.matrix.compose(ro2, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), rd), new V(1, 1, 1));
    tipAt(onExit(0.04)); await steps(3);
    const n3 = n;
    tipAt(onExit(0.005)); await steps(1); cr.wantPress = true; await steps(4); out.pokePinch = n - n3;
    await new Promise(r => setTimeout(r, 800)); cr.wantPress = true; await steps(4); out.pinchLater = n - n3;
    cr.g.visible = false;
    if (e0) s.end = e0; else delete s.end;
    tipAt(head.clone().add(byHead(0.3, -0.3, -0.2))); await steps(2);
    HOST.collab.panelOpen(false);
    for (const k of [0, 1]) { const c = HOST.cur.peek('XR.ctrls')[k]; c.g.visible = false; c.src = null; }
    X.session.inputSources.length = 0;
    await steps(3);
    return out;
  });
  check('headset: a click of the left stick opens the menu floating in front of you (0.8 m ahead, a little below your eyes, turned to you; Close and the four tabs at its top) and closes it again; so does the right stick\'s',
    hand.closed && hand.stick && hand.float.dist > 0.72 && hand.float.dist < 0.9 && hand.float.ahead > 0.95 && hand.float.faces > 0.95 && Math.abs(hand.pscale - 1.05) < 1e-6 &&
    hand.ids.join() === 'close,tab:story,tab:settings,tab:circles,tab:debug' && hand.stickClosed && hand.rstick && hand.rstickClosed, JSON.stringify(hand));
  check('headset: the grip carries the menu; let go, it stays where it was put (also with the head turned away) and opens there again next time',
    hand.grab && hand.put && hand.carried > 0.2 && hand.pos.pinned && !!hand.kept && hand.pinnedStill < 1e-3 && Math.abs(hand.again.flat - hand.againWant) < 0.03 && hand.again.faces > 0.95, JSON.stringify(hand));
  check('headset: the grip (and a pinch, through the same hovOf) takes only what its ray rested on in the last 250 ms: each frame dates the rest anew, a rest dated 1 s ago is taken for nothing',
    hand.hovRefresh === true && hand.staleGrab === false, JSON.stringify({ hovRefresh: hand.hovRefresh, staleGrab: hand.staleGrab }));
  check('headset: unused, the menu closes by itself; a ray resting on it keeps it open; it stays open while calibrating', hand.idleClosed && hand.idleHeld && hand.idleAfter && hand.idleCalib, JSON.stringify(hand));
  check('headset: the menu stays put as you look about a little and glides back in front once you have turned further', hand.still < 1e-3 && hand.follow.ahead > 0.95 && hand.follow.faces > 0.95, JSON.stringify(hand));
  check('headset: with tracked hands two quick pinches of the left hand pointing at no panel (the scene counts as nothing) open and close the menu (not one, not two slow ones, not the right hand\'s, not the left\'s on the story\'s panel or on the menu)',
    hand.handClosed && hand.pinch2 && hand.pinch2Closed && !hand.pinch1 && !hand.pinchSlow && !hand.pinchRight && hand.pinchOnPanel === false && hand.pinchOnMenu, JSON.stringify(hand));
  check('headset: the right index fingertip presses the menu\'s buttons by touch (once, again after pulling back)',
    hand.finger && hand.pokeHover === 'exit' && hand.poke1 === 1 && hand.poke1b === 1 && hand.poke2 === 2, JSON.stringify(hand));
  check('headset: a fingertip poke and a pinch on the ray at the same button press it once (a pinch a second later again)', hand.pokePinch === 1 && hand.pinchLater === 2, JSON.stringify(hand));
  await frames(H, 150);
  // the room frame moves (newer marks elsewhere): this headset follows within a second
  setRoom([2.05, 0, 1, 0.3]);
  await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now()));
  await frames(H, 900);
  const fr2 = await H.evaluate(() => HOST.room.frame.o), wantO2 = unapply(ownPose(H, FLOOR), ROOM.slice(0, 3));
  check('headset: re-aligns when the published frame moves more than 3 cm', near(fr2, [wantO2[0], 0, wantO2[2]], 1e-4), `${fmt(fr2)} want ${fmt(wantO2)}`);
  // walk on to another station: placed there, with that station's clock and state
  const S2 = await stationFor(OTHER_STORY);
  await H.evaluate(() => window.__xr.ctrl(0, null));
  const sw2 = await walk(H, S2, OTHER_STORY, 1);
  const rig2 = await rigOf(H), want2 = rigAt(S2, ownPose(H, LOCAL));
  check(`headset: walking on to ${OTHER_STORY} switches again, placed at its station`, sw2 && near(rig2.slice(0, 3), want2.slice(0, 3), 1e-4) && angle(rig2[3], want2[3]) < 1e-4,
    `story ${await H.evaluate(() => HOST.curKey)}, rig ${fmt(rig2)}, want ${fmt(want2)}`);
  const keys2 = (await roomInfo(code)).keys, x2 = keys2['st.' + S2.id + '.x'], mode2 = (keys2['st.' + S2.id + '.play'] || { v: {} }).v.mode;
  check(`headset: and ${OTHER_STORY}'s clock and explore state apply there`, !!x2 && await until(H, ([s, m]) => HOST.cur.peek('APP.mode') === m && JSON.stringify(HOST.cur.collab.state()) === s, [JSON.stringify(x2.v), mode2], 3000),
    `room ${x2 && JSON.stringify(x2.v)}, headset ${await stateOf(H)}`);
  // in explore mode at a station the scene's view (how it is turned and sized: where it stands in the room) is
  // shared by the headsets there: this one publishes its view, glides to one published by someone else, and a turn
  // made here goes out (the room's value: { v, story }, with ts while it turns)
  const kv = 'st.' + S2.id + '.view', viewV = e => (e && e.v && e.v.v) || null;
  await H.evaluate(() => { if (HOST.cur.peek('APP.mode') !== 'explore') HOST.cur.peek('APP.enterExplore()'); });
  // (the view syncs on the headset's frames: wait while driving them)
  const viewIs = async want => { for (let k = 0; k < 24; k++) { if (await H.evaluate(w => { const v = HOST.cur.collab.view(); return !!v && JSON.stringify(v) === w; }, JSON.stringify(want))) return true; await frames(H, 250); } return false; };
  let v0 = null;
  for (let k = 0; k < 20 && !v0; k++) { await frames(H, 250); v0 = await H.evaluate(() => HOST.cur.collab.view()); }
  for (let k = 0; k < 12 && JSON.stringify(viewV((await roomInfo(code)).keys[kv])) !== JSON.stringify(v0); k++) await frames(H, 250);
  const pub0 = viewV((await roomInfo(code)).keys[kv]);
  // (v264: spatial is built on the shared engine, its orbit.cur [azimuth, elevation, distance, ...] and its shared view
  // [lat, lon, ...] with lon = azimuth - 90: the view glides to a longitude of 170 (160 if it is there already) and the
  // turn here is 25 degrees of azimuth, so the longitude goes past 180 and the shared value wraps to -165 or -175)
  const v1 = [v0[0] > 0 ? v0[0] - 12 : v0[0] + 12, Math.abs(v0[1] - 170) < 1 ? 160 : 170, Math.round(v0[2] * 0.8 * 100) / 100, v0[3], v0[4]];
  await A.evaluate(([k, v]) => HOST.collab.publish([[k, v]]), [kv, { v: v1, story: OTHER_STORY }]);   // (no ts: it glides in)
  const got1 = await viewIs(v1);
  await H.evaluate(() => { const o = HOST.cur.peek('orbit'); o.to = null; o.cur[0] += 25; });
  const v2 = await H.evaluate(() => HOST.cur.collab.view());
  for (let k = 0; k < 12 && JSON.stringify(viewV((await roomInfo(code)).keys[kv])) !== JSON.stringify(v2); k++) await frames(H, 250);
  const pub2 = viewV((await roomInfo(code)).keys[kv]);
  check(`headset: in explore mode at a station the scene's view is shared (${OTHER_STORY}: published, followed, a turn here goes out)`,
    !!v0 && JSON.stringify(pub0) === JSON.stringify(v0) && got1 && !!v2 && v2[1] < 0 && v2[0] === v1[0] && JSON.stringify(pub2) === JSON.stringify(v2), JSON.stringify({ v0, pub0, v1, got1, v2, pub2 }));
  // in a shared room the story panel has no Stories button (at a station too), and a Stories screen left open closes by
  // itself (the story goes on as the room has it)
  const sb = await H.evaluate(async () => {
    const X = window.__xr, ids = () => HOST.cur.peek('XR.main.regions.map(r => r.id)');
    HOST.cur.peek('(XR.main.last = "", XR.main.t = -1e9, panelTick(XR.main, performance.now() + 1e6))');
    const none = ids().length > 0 && !ids().includes('stories'), mode = HOST.cur.peek('APP.mode');
    HOST.cur.peek('(XR.stories = true)');
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
    return { none, closed: !HOST.cur.peek('XR.stories'), same: HOST.cur.peek('APP.mode') === mode, ids: ids() };
  });
  check('headset: in a shared room no Stories button at a station either, and a Stories screen closes by itself (the story goes on)', sb.none && sb.closed && sb.same, JSON.stringify(sb));
  // the scene and the panel at a station: both grips on the scene resize it (and move it with their middle), one grip
  // on the panel moves it; it goes out to the room (st.<id>.place, st.<id>.panel) and comes back from it, gliding
  const kPl = 'st.' + S2.id + '.place', kPn = 'st.' + S2.id + '.panel';
  const pl = await H.evaluate(async () => {
    const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z), wait = () => new Promise(r => setTimeout(r, 30));
    const at = (i, x, y, z) => X.aim(i, new THREE.Matrix4().makeTranslation(x, y, z));
    const grab = (i, kind, on) => HOST.cur.peek(`(c => { if (${on}) c.hover = ${kind === 'panel' ? '{ kind: "panel", P: XR.main, x: 10, y: 10, point: XR.main.mesh.getWorldPosition(new THREE.Vector3()) }' : '{ kind: "globe", i: -1, point: c.o.clone() }'}; xrGrab(c, ${on}); })(XR.ctrls[${i}])`);
    const R = HOST.cur.peek('GL.rig'), o = V(0, -0.2, -0.6).applyMatrix4(R.matrixWorld);
    at(0, o.x - 0.1, o.y, o.z); at(1, o.x + 0.1, o.y, o.z);
    X.step(); X.step();
    const s0 = HOST.cur.peek('XR.size');
    grab(0, 'globe', true); grab(1, 'globe', true);
    for (let k = 0; k < 3; k++) { X.step(); await wait(); }
    at(0, o.x - 0.2, o.y + 0.1, o.z); at(1, o.x + 0.2, o.y + 0.1, o.z);   // twice as far apart, 10 cm higher
    for (let k = 0; k < 8; k++) { X.step(); await wait(); }
    const mid = { size: HOST.cur.peek('XR.size'), off: HOST.cur.peek('XR.globeOff.toArray()'), held: HOST.cur.xrPose().held };
    grab(1, 'globe', false);
    for (let k = 0; k < 2; k++) { X.step(); await wait(); }
    at(0, o.x - 0.2, o.y + 0.1, o.z - 0.3);   // the other hand carries on alone: 30 cm further
    for (let k = 0; k < 6; k++) { X.step(); await wait(); }
    grab(0, 'globe', false);
    for (let k = 0; k < 4; k++) { X.step(); await wait(); }
    const one = { size: HOST.cur.peek('XR.size'), off: HOST.cur.peek('XR.globeOff.toArray()') };
    // the panel, with one grip
    const p0 = HOST.cur.peek('XR.panelGroup.position.toArray()');
    const pw = HOST.cur.peek('XR.main.mesh.getWorldPosition(new THREE.Vector3())');
    at(0, pw.x, pw.y, pw.z + 0.3); X.step(); grab(0, 'panel', true);
    at(0, pw.x + 0.25, pw.y, pw.z + 0.3);
    for (let k = 0; k < 6; k++) { X.step(); await wait(); }
    grab(0, 'panel', false);
    for (let k = 0; k < 4; k++) { X.step(); await wait(); }
    X.ctrl(0, null); X.ctrl(1, null);
    return { s0, mid, one, p0, p1: HOST.cur.peek('XR.panelGroup.position.toArray()') };
  });
  for (let k = 0; k < 10 && !((await roomInfo(code)).keys[kPl] && (await roomInfo(code)).keys[kPn]); k++) await frames(H, 200);
  const rk = (await roomInfo(code)).keys, rPl = rk[kPl] && rk[kPl].v, rPn = rk[kPn] && rk[kPn].v;
  check('headset: both grips on the scene resize it (twice as far apart: twice the size) and move it with their middle; one hand carries on alone',
    Math.abs(pl.mid.size - 2 * pl.s0) < 0.02 && pl.mid.held && Math.abs(pl.mid.off[1] - 0.1) < 0.01 && Math.abs(pl.one.size - pl.mid.size) < 1e-6 &&
    Math.abs(Math.hypot(...pl.one.off.map((v, k) => v - pl.mid.off[k])) - 0.3) < 0.03, JSON.stringify(pl));
  check('headset: the scene\'s place and size and the moved panel go out to the room', !!rPl && Math.abs(rPl.s - pl.one.size) < 0.002 &&
    near([rPl.x, rPl.y, rPl.z], pl.one.off, 2e-3) && !!rPn && Math.abs(rPn.x - pl.p1[0]) < 2e-3 && Math.abs(rPn.y - 1.6 - pl.p1[1]) < 2e-3 &&
    Math.hypot(...pl.p1.map((v, k) => v - pl.p0[k])) > 0.2, JSON.stringify({ rPl, rPn, pl }));
  // someone else's: it glides in here
  await A.evaluate(([a, b]) => HOST.collab.publish([[a, { x: 0.2, y: 0.1, z: -0.3, s: 0.5 }], [b, { x: -0.7, y: 1.5, z: -0.6, yaw: 0.4 }]]), [kPl, kPn]);
  const pglide = await H.evaluate(async () => {
    const X = window.__xr, seen = [];
    const there = () => HOST.cur.peek('XR.size === 0.5 && XR.panelGroup.position.distanceTo(new THREE.Vector3(-0.7, -0.1, -0.6)) < 1e-6 && XR.globeOff.distanceTo(new THREE.Vector3(0.2, 0.1, -0.3)) < 1e-6');
    for (let k = 0; k < 150 && !there(); k++) { X.step(); await new Promise(r => setTimeout(r, 16)); seen.push(HOST.cur.peek('XR.size')); }
    return { size: HOST.cur.peek('XR.size'), off: HOST.cur.peek('XR.globeOff.toArray()'), pp: HOST.cur.peek('XR.panelGroup.position.toArray()'), pr: HOST.cur.peek('XR.panelGroup.rotation.y'),
      between: seen.some(v => v > 0.52 && v < 1.9), frames: seen.length };
  });
  check('headset: a place, size and panel from someone else pglide in', Math.abs(pglide.size - 0.5) < 1e-3 && near(pglide.off, [0.2, 0.1, -0.3], 2e-3) &&
    near(pglide.pp, [-0.7, -0.1, -0.6], 2e-3) && Math.abs(pglide.pr - 0.4) < 3e-3 && pglide.between, JSON.stringify(pglide));
  // Recenter at its station (the owner, 30 October 2026): the menu's and the story's own (the panel's button, the hook the
  // menu calls) take the station's place and panel out of the room, so the scene and the panel glide back where the story
  // puts them, for everyone at its circle; refused while its story is locked (a notice; the menu's Recenter greyed); in
  // explore mode the view goes back to where the story put it there, not to one glided to from the room
  const rcHome = () => H.evaluate(async s0 => {
    const X = window.__xr, there = () => HOST.cur.peek(`Math.abs(XR.size - ${s0}) < 1e-3 && XR.globeOff.length() < 1e-3`);
    for (let k = 0; k < 150 && !there(); k++) { X.step(); await new Promise(r => setTimeout(r, 16)); }
    return { size: HOST.cur.peek('XR.size'), off: HOST.cur.peek('XR.globeOff.toArray()'), pp: HOST.cur.peek('XR.panelGroup.position.toArray()') };
  }, pl.s0);
  const rcMenu = () => H.evaluate(async () => {
    const X = window.__xr;
    HOST.collab.panelOpen(true);
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); }
    const r = HOST.collab.menuFind('recenter'), ok = !!(r && r.fn);
    if (ok) r.fn();
    HOST.collab.panelOpen(false); X.step();
    return ok;
  });
  const rcLeft = () => roomInfo(code).then(r => [kPl, kPn].filter(k => r.keys[k]));
  const rcA = await rcMenu();
  await until(A, ([a, b]) => !HOST.collab.val(a) && !HOST.collab.val(b), [kPl, kPn], 3000);
  const rcH1 = await rcHome(), rcL1 = await rcLeft();
  check('headset: Recenter in the menu at its station takes its place and panel out of the room, and the scene and the panel glide back where the story puts them',
    rcA && !rcL1.length && Math.abs(rcH1.size - pl.s0) < 1e-3 && near(rcH1.off, [0, 0, 0], 1e-3) && near(rcH1.pp, pl.p0, 2e-3), JSON.stringify({ rcA, rcL1, rcH1, p0: pl.p0 }));
  const rcPut = () => A.evaluate(([a, b]) => HOST.collab.publish([[a, { x: 0.2, y: 0.1, z: -0.3, s: 0.5 }], [b, { x: -0.7, y: 1.5, z: -0.6, yaw: 0.4 }]]), [kPl, kPn]);
  const rcMoved = () => until(H, () => { window.__xr.step(); return HOST.cur.peek('Math.abs(XR.size - 0.5) < 1e-3'); }, null, 6000);
  await rcPut(); await rcMoved();
  const rcB = await H.evaluate(() => HOST.cur.recenter());
  const rcH2 = await rcHome(), rcL2 = await rcLeft();
  check('headset: and the story\'s own Recenter (its panel\'s button) does the same there', rcB === true && !rcL2.length && Math.abs(rcH2.size - pl.s0) < 1e-3, JSON.stringify({ rcB, rcL2, rcH2 }));
  // locked: refused, a notice, the menu's Recenter greyed, the room keeps it
  await rcPut(); await rcMoved();
  await A.evaluate(id => HOST.collab.setStationLock(id, true), S2.id);
  await until(H, id => HOST.collab.stationLock(id), S2.id, 3000);
  const rcC = await H.evaluate(() => HOST.cur.recenter()), rcCm = await rcMenu();
  await frames(H, 300);
  const rcLk = await H.evaluate(() => ({ note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title, size: HOST.cur.peek('XR.size') })), rcL3 = await rcLeft();
  await A.evaluate(id => HOST.collab.setStationLock(id, false), S2.id);
  await until(H, id => !HOST.collab.stationLock(id), S2.id, 3000);
  check('headset: Recenter is refused while its story is locked (a notice says so; the menu\'s Recenter greyed; the room keeps its place and panel)',
    rcC === false && !rcCm && rcLk.note === 'This story is locked' && Math.abs(rcLk.size - 0.5) < 1e-3 && rcL3.length === 2, JSON.stringify({ rcC, rcCm, rcLk, rcL3 }));
  // explore mode: the view goes back to where the story put it (not one glided to from the room), for everyone there
  const rcKv = 'st.' + S2.id + '.view', rcKp = 'st.' + S2.id + '.play', rcPlay = (await roomInfo(code)).keys[rcKp].v;
  await A.evaluate(k => HOST.collab.publish([[k, { mode: 'explore', t: 0, playing: false, at: Math.round(HOST.collab.now()) }]]), rcKp);
  const rcV0 = await until(H, () => { window.__xr.step(); return HOST.cur.peek('APP.mode') === 'explore' && !!HOST.cur.collab.view(); }, null, 8000) &&
    await H.evaluate(async () => { for (let k = 0; k < 10; k++) { window.__xr.step(); await new Promise(r => setTimeout(r, 20)); } return HOST.cur.collab.view(); });
  const rcTurned = rcV0 && [rcV0[0] + 10, ((rcV0[1] + 40 + 180) % 360) - 180].concat(rcV0.slice(2));
  if (rcTurned) await A.evaluate(([k, v]) => HOST.collab.publish([[k, { v, story: 'spatial' }]]), [rcKv, rcTurned]);
  const rcThere = !!rcTurned && await until(H, v => { window.__xr.step(); return JSON.stringify(HOST.cur.collab.view()) === JSON.stringify(v); }, rcTurned, 6000);
  const rcD = await H.evaluate(() => HOST.cur.recenter());
  const rcBack = await until(H, v => { window.__xr.step(); return JSON.stringify(HOST.cur.collab.view()) === JSON.stringify(v); }, rcV0, 6000);
  const rcRoom = rcBack && await until(A, ([k, v]) => { const x = HOST.collab.val(k); return !!x && JSON.stringify(x.v) === JSON.stringify(v); }, [rcKv, rcV0], 4000);
  check('headset: in explore mode Recenter also puts the view back where the story put it there (not where the room had turned it), for everyone at its circle',
    !!rcV0 && rcThere && rcD === true && rcBack && rcRoom, JSON.stringify({ rcV0, rcTurned, rcThere, rcD, rcBack, rcRoom, now: await H.evaluate(() => HOST.cur.collab.view()) }));
  await A.evaluate(([k, v]) => HOST.collab.publish([[k, Object.assign({}, v, { at: Math.round(HOST.collab.now()) })]]), [rcKp, rcPlay]);
  await until(H, m => { window.__xr.step(); return HOST.cur.peek('APP.mode') === m; }, rcPlay.mode, 8000);
  await rcPut(); await rcMoved();
  // free moving (the room's setting, on by default): the grip turns the scene with the hand and tilts the panel; the
  // turns go out with the place and the panel (q, to 4 decimals), and the other pages hold the same values
  // degrees between two turns (normalised: the room's are rounded to 4 decimals)
  const qang = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) / Math.hypot(...a) / Math.hypot(...b))) * 180 / Math.PI;
  const fm = await H.evaluate(async () => {
    const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z), R = HOST.cur.peek('GL.rig');
    const run = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(r => setTimeout(r, 30)); } };
    // controller i at p in the rig's frame, turned yaw about its vertical and pitched (radians)
    const at = (i, p, yaw, pitch) => X.aim(i, new THREE.Matrix4().compose(V(...p).applyMatrix4(R.matrixWorld),
      R.quaternion.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch || 0, yaw || 0, 0, 'YXZ'))), V(1, 1, 1)));
    const grab = (i, kind, on) => HOST.cur.peek(`(c => { if (${on}) c.hover = ${kind === 'panel' ? '{ kind: "panel", P: XR.main, x: 10, y: 10, point: XR.main.mesh.getWorldPosition(new THREE.Vector3()) }' : '{ kind: "globe", i: -1, point: c.o.clone() }'}; xrGrab(c, ${on}); })(XR.ctrls[${i}])`);
    const free = HOST.xr.free(), rot0 = HOST.cur.peek('XR.rot.toArray()');
    // the scene: held, the hand turned 90 degrees about the vertical as it moves
    at(0, [0.1, -0.2, -0.6]); await run(2);
    grab(0, 'globe', true); await run(2);
    for (let k = 1; k <= 6; k++) { at(0, [0.1 + 0.02 * k, -0.2, -0.6 + 0.01 * k], k * Math.PI / 12); await run(2); }
    grab(0, 'globe', false); await run(6);
    const rot = HOST.cur.peek('XR.rot.toArray()');
    // the panel: held, the hand turned 20 degrees and pitched 30
    const pw = HOST.cur.peek('GL.rig.worldToLocal(XR.main.mesh.getWorldPosition(new THREE.Vector3())).toArray()');
    at(0, [pw[0], pw[1], pw[2] + 0.3]); await run(1); grab(0, 'panel', true);
    at(0, [pw[0] + 0.05, pw[1] + 0.05, pw[2] + 0.3], 20 * Math.PI / 180, 30 * Math.PI / 180); await run(6);
    grab(0, 'panel', false); await run(6);
    X.ctrl(0, null);
    return { free, rot0, rot, want: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2).multiply(new THREE.Quaternion().fromArray(rot0)).toArray(),
      pq: HOST.cur.peek('XR.panelGroup.quaternion.toArray()'), up: HOST.cur.peek('new THREE.Vector3(0, 1, 0).applyQuaternion(XR.panelGroup.quaternion).y') };
  });
  let rk3 = {};
  for (let k = 0; k < 15; k++) { rk3 = (await roomInfo(code)).keys; if (rk3[kPl] && rk3[kPl].v.q && rk3[kPn] && rk3[kPn].v.q) break; await frames(H, 200); }
  const fq = rk3[kPl] && rk3[kPl].v.q, fpq = rk3[kPn] && rk3[kPn].v.q;
  const vals = await Promise.all([A, B].map(p => p.evaluate(([a, b]) => JSON.stringify([HOST.collab.val(a).q, HOST.collab.val(b).q]), [kPl, kPn])));
  const tilt = Math.acos(Math.min(1, fm.up)) * 180 / Math.PI;
  check('headset: free moving at a station, the grip turns the scene with the hand (90 degrees) and tilts the panel (30 degrees); the turns go out to the room, and the others have the same',
    fm.free && !!fq && !!fpq && qang(fm.rot, fm.want) < 0.05 && qang(fq, fm.rot) < 0.05 && tilt > 25 && tilt < 35 && qang(fpq, fm.pq) < 0.05 &&
    vals.every(v => v === JSON.stringify([fq, fpq])), JSON.stringify({ fm, fq, fpq, vals, tilt }));
  // the headset's menu sets them for everyone in the room: Moving: facing you (the turns go, the scene faces you
  // again and the panel stands upright), then Labels round (in 3D, hidden, on top) and Cards round (on top, hidden, in
  // 3D), each followed by the pages
  // (the menu opened again first if it closed by itself, unused: what is drawn between two presses can take longer than its
  // idle time on a busy machine, and then the row was not found and the Cards check went red)
  const menuPress = id => H.evaluate(async id => {
    const X = window.__xr; if (!HOST.collab.menu) HOST.collab.panelOpen(true); X.step(); X.step();
    const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn();
    for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
    return !!(r && r.fn);
  }, id);
  await H.evaluate(() => HOST.collab.panelOpen(true));
  const pf = await menuPress('free');
  const offAB = await lookIs(A, 'face,fixed,false') && await lookIs(B, 'face,fixed,false');
  let rk4 = {};
  for (let k = 0; k < 15; k++) { rk4 = (await roomInfo(code)).keys; if (!rk4[kPl].v.q && !rk4[kPn].v.q) break; await frames(H, 200); }
  await frames(H, 100);
  const hOff = await H.evaluate(() => ({ free: HOST.cur.peek('XR.free'), rot: HOST.cur.peek('XR.rot.toArray()'), up: HOST.cur.peek('new THREE.Vector3(0, 1, 0).applyQuaternion(XR.panelGroup.quaternion).y') }));
  check('headset: Moving in the headset\'s menu turns free moving off for everyone: the turns leave the room, the scene faces you again and the panel stands upright',
    pf && offAB && !rk4[kPl].v.q && !rk4[kPn].v.q && !hOff.free && qang(hOff.rot, [0, 0, 0, 1]) < 1e-6 && Math.abs(hOff.up - 1) < 1e-6, JSON.stringify({ pf, offAB, place: rk4[kPl], panel: rk4[kPn], hOff }));
  // what the headset draws of the room in each: the other stations' cards (all of them as if their rings had just been
  // pointed at: in a circle they show only then) and a person's name tag (someone at its circle, injected for a few frames)
  const roomLook = () => H.evaluate(async () => {
    const C = HOST.collab.internals(), id = 'zz-look', O = HOST.collab.overlay();
    if (!C.members.some(m => m.id === id)) C.members.push({ id, name: 'Look', color: '#ff7a59', kind: 'vr', here: false });
    for (const r of O.rings.values()) { r.seenAt = performance.now() + 60000; r.peek = 1; }
    for (let k = 0; k < 4; k++) { C.pres.set(id, { id, at: performance.now(), st: HOST.collab.mine(), head: [1, 1.6, -2, 0, 0, 0, 1], hands: [] }); window.__xr.step(); await new Promise(r => setTimeout(r, 10)); }
    for (const r of O.rings.values()) r.seenAt = 0;
    const o = O.people.get(id), f = m => ({ vis: m.visible, dt: m.material.depthTest, dw: m.material.depthWrite, at: m.material.alphaTest, ro: m.renderOrder });
    const out = { cards: [...O.cards.values()].map(c => Object.assign(f(c.mesh), { back: c.back.renderOrder, same: c.back.material === c.mesh.material, v: c.mesh.material.version })),
      tag: o ? f(o.tag) : null, sign: o ? { vis: o.sign.visible, faces: o.sign.children.map(f) } : null,
      menu: [O.panel, O.note].map(S => !S.mesh.material.depthTest && S.mesh.renderOrder > 50) };
    C.pres.delete(id); C.members = C.members.filter(m => m.id !== id);
    return out;
  });
  const lseen = [], cseen = [], looks = {}, lab = {};
  for (let k = 0; k < 3; k++) {
    const ok = await menuPress('labels'), w = await H.evaluate(() => HOST.xr.labels());
    lseen.push(w + '/' + await peek(H, 'XR.lm') + (ok && await lookIs(A, w + ',fixed,false') && await lookIs(C, w + ',fixed,false') ? '' : ' (not on the pages)'));
    lab[w] = await roomLook();   // (the cards stay in 3D whatever the labels)
  }
  check('headset: Labels in the headset\'s menu goes round (in 3D, hidden, on top), for its story and every page in the room, the cards staying in 3D',
    lseen.join() === 'fixed/fixed,hidden/hidden,face/face', lseen.join(', '));
  for (let k = 0; k < 3; k++) {
    const ok = await menuPress('cards'), w = await H.evaluate(() => HOST.xr.cards());
    cseen.push(w + '/' + await peek(H, 'XR.cm') + (ok && await lookIs(A, 'face,' + w + ',false') && await lookIs(C, 'face,' + w + ',false') ? '' : ' (not on the pages)'));
    looks[w] = await roomLook();
    if (w === 'fixed') looks.again = await roomLook();
  }
  check('headset: Cards in the headset\'s menu goes round (on top, hidden, in 3D), for its story and every page in the room, the labels staying on top',
    cseen.join() === 'face/face,hidden/hidden,fixed/fixed' && await H.evaluate(() => HOST.xr.labels() === 'face' && HOST.cur.peek('XR.lm') === 'face'), cseen.join(', '));
  // on top the cards are drawn after the scenes (before the story's panels, depth-tested) and the tag is a sprite over
  // everything, as before; in 3D both are drawn as the labels' signs are (first of the see-through things, writing
  // depth, their clear corners cut away; both faces), so a glowing or glass model in front hides them, and their
  // materials are built again only when the mode changes; hidden, neither is drawn. The menu, its clock and the
  // shell's note stay on top in every mode. The labels' own setting leaves them as they are
  const LK = looks, cardsAre = (L, want) => !!L && L.cards.length > 5 && L.cards.every(c => c.same && want(c));
  const in3D = L => cardsAre(L, c => c.vis && c.dt && c.dw && c.at > 0 && c.ro === -1 && c.back === -1) && L.tag && !L.tag.vis && L.sign.vis;
  check('headset: the station cards and a person\'s name tag follow Cards, not Labels: in 3D with every label mode',
    ['fixed', 'hidden', 'face'].every(m => in3D(lab[m])), JSON.stringify(['fixed', 'hidden', 'face'].map(m => lab[m] && { tag: lab[m].tag, sign: lab[m].sign.vis, card: lab[m].cards[0] })));
  check('headset: the other stations\' cards and a person\'s name tag are on top as before with cards on top, drawn in the scene as the labels\' signs are with cards in 3D, and not drawn with cards hidden; the menu stays on top',
    cardsAre(LK.face, c => c.vis && c.dt && !c.dw && !c.at && c.ro === 49 && c.back === 49) && LK.face.tag && LK.face.tag.vis && !LK.face.tag.dt && LK.face.tag.ro > 50 && !LK.face.sign.vis &&
    cardsAre(LK.fixed, c => c.vis && c.dt && c.dw && c.at > 0 && c.ro === -1 && c.back === -1) && LK.fixed.tag && !LK.fixed.tag.vis && LK.fixed.sign.vis &&
    LK.fixed.sign.faces.length === 2 && LK.fixed.sign.faces.every(x => x.dt && x.dw && x.at > 0 && x.ro === -1) &&
    LK.again.cards.every((c, i) => c.v === LK.fixed.cards[i].v) &&
    !!LK.hidden && LK.hidden.cards.every(c => !c.vis) && LK.hidden.tag && !LK.hidden.tag.vis && !LK.hidden.sign.vis &&
    ['face', 'fixed', 'hidden'].every(m => LK[m] && LK[m].menu.every(Boolean)),
    JSON.stringify({ face: LK.face && Object.assign({}, LK.face, { cards: LK.face.cards.slice(0, 2) }), fixed: LK.fixed && Object.assign({}, LK.fixed, { cards: LK.fixed.cards.slice(0, 2) }),
      hidden: LK.hidden && Object.assign({}, LK.hidden, { cards: LK.hidden.cards.slice(0, 2) }) }));
  // panels per station: set on a page for the station the headset stands at, it follows (controls only: the foot bar
  // alone); the station it is not at keeps its own
  const hPanels = () => H.evaluate(() => { window.__xr.step(); HOST.cur.peek('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : XS)');
    return [HOST.curKey, HOST.panels.get(HOST.curKey), HOST.cur.peek('XR.main.mesh.visible') ? 'main' : '-', HOST.cur.peek('XR.foot.mesh.visible') ? 'foot' : '-'].join(); });
  await B.evaluate(id => HOST.collab.setStationPanels(id, 'controls'), S2.id);
  const hp1 = await until(H, () => { window.__xr.step(); return HOST.panels.get(HOST.curKey) === 'controls'; }, null, 3000) && await hPanels();
  const hp1o = await H.evaluate(id => HOST.collab.stationPanels(id), S1.id);
  check('headset: a station\'s panels set on a page reach the headset at its circle (controls only: the foot bar alone); another station keeps its own',
    hp1 === `${OTHER_STORY},controls,-,foot` && hp1o === 'shown', JSON.stringify({ hp1, hp1o }));
  await H.evaluate(() => HOST.collab.panelOpen(false));
  await A.evaluate(() => HOST.xr.setFree(true));
  check('headset: and free moving on again from a page', await until(H, () => { window.__xr.step(); return HOST.xr.free() && HOST.cur.peek('XR.free'); }, null, 3000));
  // the circles lock never locks a scene or a panel; the story's own lock (set on a page for this station: for everyone
  // at its circle) stops the grip on both
  const tryGrip = () => H.evaluate(() => {
    const X = window.__xr;
    X.aim(0, new THREE.Matrix4().makeTranslation(0, 1.4, -0.4)); X.step();
    HOST.cur.peek('(c => { c.hover = { kind: "globe", i: -1, point: c.o.clone() }; xrGrab(c, true); })(XR.ctrls[0])');
    const g = HOST.cur.peek('!!XR.ctrls[0].grab');
    HOST.cur.peek('xrGrab(XR.ctrls[0], false)'); X.ctrl(0, null);
    return { locked: HOST.anchor.locked('globe') || HOST.anchor.locked('panel'), grabbed: g, hint: HOST.room.gripHint };
  });
  await A.evaluate(() => HOST.collab.lock(true));
  await until(H, () => HOST.collab.locked, null, 3000);
  const freeG = await tryGrip();
  await A.evaluate(() => HOST.collab.lock(false));
  await A.evaluate(id => HOST.collab.setStationLock(id, true), S2.id);
  const lockSeenG = await until(H, id => HOST.collab.stationLock(id), S2.id, 3000);
  const lockG = await tryGrip();
  // (and the menu's Panels row, not locked with the story, sets this station's for everyone at its circle: hidden)
  await H.evaluate(() => HOST.collab.panelOpen(true));
  const pp = await menuPress('panels');
  await H.evaluate(() => HOST.collab.panelOpen(false));
  const hp2 = pp && await until(A, id => HOST.collab.stationPanels(id) === 'hidden', S2.id, 3000) && await hPanels();
  const uiL = (await roomInfo(code)).keys['st.' + S2.id + '.ui'].v;
  await A.evaluate(id => HOST.collab.setStationLock(id, false), S2.id);
  check('headset: the circles lock leaves the grip on the scene and the panel free at its station', !freeG.locked && freeG.grabbed && !/locked/.test(freeG.hint), JSON.stringify(freeG));
  check('headset: while its story is locked (from a page) the grip moves no scene and no panel (and the panel says so)', lockSeenG && lockG.locked && !lockG.grabbed && /locked/.test(lockG.hint),
    JSON.stringify(lockG));
  check('headset: the menu\'s Panels row sets its station\'s panels for everyone at its circle, also with the story locked (hidden: neither panel; the lock kept)',
    hp2 === `${OTHER_STORY},hidden,-,-` && uiL.panels === 'hidden' && uiL.lock === true, JSON.stringify({ pp, hp2, uiL }));
  check('headset: and back again', await walk(H, S1, HEADSET_STORY, 0));
  const hp3 = await hPanels();
  check('headset: at the other station its own panels (shown), the first station\'s kept (hidden)', hp3 === `${HEADSET_STORY},shown,main,foot` &&
    await A.evaluate(id => HOST.collab.stationPanels(id), S2.id) === 'hidden', hp3);
  await A.evaluate(id => HOST.collab.setStationPanels(id, 'shown'), S2.id);
  // the stations' icons from the miniatures and the menu's Add here list (then back to S1)
  await headsetIcons(H, S1);
  // (the icons are seen from a spot away from every circle, and a story is left only by walking into another circle: so
  // the headset is still in its story there, and walk(), which wants the story to start on walking in, said no; v226
  // and before were red here for that. Back in its circle: its live station again, its story still on, placed there)
  await H.evaluate(h => window.__xr.head(h), headAt(S1, 0));
  const backS1 = await until(H, ([id, k]) => { window.__xr.step(); const L = HOST.collab.live(); return HOST.curKey === k && !!L && L.id === id && HOST.collab.internals().zone === id; }, [S1.id, HEADSET_STORY], 15000);
  await frames(H, 200);
  const rigB = await rigOf(H), wantB = rigAt(S1, ownPose(H, LOCAL));
  check('headset: back at its station after the icons (its story kept meanwhile, placed at its spot again)', backS1 && near(rigB.slice(0, 3), wantB.slice(0, 3), 1e-3),
    JSON.stringify({ backS1, rig: rigB, want: wantB, key: await H.evaluate(() => [HOST.curKey, (HOST.collab.live() || {}).id, HOST.collab.internals().zone]) }));
  // Remove on the headset panel asks first: the first press only arms it (for 3 s), the station stays
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 150);
  const rm1 = await H.evaluate(() => { const r = HOST.collab.menuFind('remove'); if (r) r.fn(); return !!r; });
  await frames(H, 150);
  const rmLabel = await H.evaluate(() => HOST.collab.internals().rm && HOST.collab.internals().rm.id);
  await sleep(3200);
  await frames(H, 100);
  const rmAfter = await H.evaluate(id => [!!HOST.collab.station(id), HOST.collab.internals().rm && performance.now() < HOST.collab.internals().rm.until], S1.id);
  check('headset: Remove asks first (one press arms it for 3 s, the station stays)', rm1 && rmLabel === S1.id && rmAfter[0] && !rmAfter[1], JSON.stringify([rm1, rmLabel, rmAfter]));
  await H.evaluate(() => HOST.collab.panelOpen(false));
  await H.evaluate(() => window.__xr.end());
  const quietAfter = await H.evaluate(() => { const A = HOST.audio.state(); return { pan: !!A.pan, vol: A.el.volume, held: HOST.anchor.held(), lock: HOST.anchor.locked('globe'), shell: HOST.anchor.locked('shell') }; });
  check('headset: after the session no sound zone and no hold (all as outside a room)', !quietAfter.pan && quietAfter.vol === 1 && !quietAfter.held && !quietAfter.lock, JSON.stringify(quietAfter));
  check('headset: the grip on the shell\'s own things never moves the scene', quietAfter.shell);

  // ----------------------------------------- calibration from two marks --
  // a headset without a shared space and without saved marks: calibrate, touching mark A then mark B
  await H.evaluate(() => HOST.room.places({ reset: true }));   // (no calibration kept: v130's places, none)
  await xrInstall(H, Object.assign({}, xrOpts, { features: ['local-floor', 'anchors'] }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 300);
  check('calibration: a headset with no shared space and no marks asks to calibrate', await H.evaluate(() => HOST.room.state === 'calibrate'), await H.evaluate(() => HOST.room.state));
  check('a new session sees no story until it walks into a circle (the last session\'s station is not its own)', await H.evaluate(() => !HOST.collab.mine() && !HOST.collab.live() && HOST.room.away()),
    JSON.stringify(await H.evaluate(() => [HOST.collab.mine(), !!HOST.collab.live(), HOST.room.away()])));
  const markA = [1.0, TIP, -0.4], markB = [2.2, TIP, 0.9];   // (floor spots)
  const touch = async p => {   // held still on the mark, then the trigger (a second pull within 0.6 s would be ignored)
    await H.evaluate(p => window.__xr.ctrl(0, p, [0, -1, 0]), p); await frames(H, 650);
    await H.evaluate(() => HOST.cur.peek('XR.ctrls[0].wantPress = true')); await frames(H, 100);
  };
  // pressed by mistake: the panel's Stop calibrating still takes the trigger (no mark is taken)
  await H.evaluate(() => { HOST.room.calibrate(); HOST.collab.panelOpen(true); });
  await frames(H, 200);
  await H.evaluate(() => HOST.collab.menuFind('cal'));   // (under Debug: that tab shown, and drawn, before it is aimed at)
  await frames(H, 200);
  const stopAt = await H.evaluate(() => {
    const S = HOST.collab.overlay().panel, r = HOST.collab.menuFind('cal');
    if (!r || !S.mesh.parent.visible) return null;
    S.mesh.parent.updateMatrixWorld(true);   // (where the menu is now)
    const H = S.mw * S.h / S.w, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    return S.mesh.localToWorld(new THREE.Vector3((cx / S.w - 0.5) * S.mw, (0.5 - cy / S.vis) * H, 0)).toArray();
  });
  if (stopAt) await press(stopAt);
  const stopped = await H.evaluate(() => [HOST.room.state, !!HOST.room.internals().calib, !!HOST.room.frame]);
  check('calibration: while calibrating, the panel\'s Stop calibrating still works (the press takes no mark)', !!stopAt && stopped[0] === 'calibrate' && !stopped[1] && !stopped[2], JSON.stringify(stopped));
  await H.evaluate(() => { HOST.collab.panelOpen(false); window.__xr.ctrl(0, null); });
  await frames(H, 100);
  await H.evaluate(() => HOST.room.calibrate());
  // mark A, and at once (in the same moment of the page, so no slow frame between puts it past the 0.6 s) a second pull
  await H.evaluate(p => window.__xr.ctrl(0, p, [0, -1, 0]), markA); await frames(H, 650);
  const [stA, dbl] = await H.evaluate(p => {
    const X = window.__xr;
    HOST.cur.peek('XR.ctrls[0].wantPress = true');
    for (let k = 0; k < 20 && HOST.room.state !== 'mark-b'; k++) X.step();
    const a = HOST.room.state;
    X.ctrl(0, p, [0, -1, 0]); HOST.cur.peek('XR.ctrls[0].wantPress = true'); X.step();
    return [a, HOST.room.state];
  }, markB);
  check('calibration: a second pull right after a mark (a double pull) is ignored', dbl === 'mark-b' &&
    await H.evaluate(() => window.__collabLog.some(e => e.ev === 'mark ignored')), dbl);
  await touch([markA[0] + 0.1, markA[1], markA[2] + 0.05]);
  const stClose = await H.evaluate(() => HOST.room.state);
  await touch(markB);
  // the anchors at A and B are made, checked against the marks, and their handles saved
  const keptMarks = () => H.evaluate(() => { const s = window.__stored(); return !!(s && s.anchors && s.anchors.length === 2); });
  for (let k = 0; k < 12 && !(await keptMarks()); k++) await frames(H, 250);
  const cal = await H.evaluate(() => ({ frame: HOST.room.frame, src: HOST.room.src, saved: window.__stored(), made: window.__xr.made,
    mk: HOST.room.marks, line: HOST.room.sourceLine() }));
  const FHc = ownPose(H, FLOOR), fa = unapply(FHc, markA), fb = unapply(FHc, markB), cx = unit([fb[0] - fa[0], 0, fb[2] - fa[2]]), dAB = Math.hypot(fb[0] - fa[0], fb[2] - fa[2]);
  check('calibration: mark A, then a mark B too close is refused', stA === 'mark-b' && stClose === 'mark-b', `${stA}, ${stClose}`);
  check('calibration: two marks give the expected frame (A the origin, A to B the x axis)', cal.src === 'marks' && near(cal.frame.o, [fa[0], 0, fa[2]], 2e-3) && near(cal.frame.x, cx, 2e-3),
    `${cal.src} o ${fmt(cal.frame ? cal.frame.o : [])} x ${fmt(cal.frame ? cal.frame.x : [])}, want ${fmt(fa)} ${fmt(cx)}`);
  check('calibration: saved with two anchors, at mark A and at mark B (their handles kept, no coordinates trusted alone), as this room\'s place', cal.saved && cal.saved.code === code && cal.saved.n === 2 &&
    near(cal.saved.a, fa, 2e-3) && near(cal.saved.b, fb, 2e-3) && cal.saved.anchors.length === 2 && cal.saved.anchors.every(Boolean) && cal.made.length === 2 &&
    cal.made.every(m => m.space === 'local-floor') && near(cal.made[0].p, fa, 2e-3) && near(cal.made[1].p, fb, 2e-3), JSON.stringify({ saved: cal.saved, made: cal.made }));
  check('calibration: the marks are drawn where they were touched (A at the origin, B along x), and the panel says the room rests on them',
    !!cal.mk && Math.abs(cal.mk[0] - fa[1]) < 2e-3 && Math.abs(cal.mk[1] - dAB) < 2e-3 && Math.abs(cal.mk[2] - fb[1]) < 2e-3 && /own marks, held by two anchors/.test(cal.line),
    JSON.stringify({ mk: cal.mk, line: cal.line, want: [fa[1], dAB, fb[1]] }));
  // the room's floor: floor spots set it, the floor under them (key rm: { a: FLOOR_TIP, d, f: 1 }, the headset's own);
  // an older device's floor for them (rm with a lower a and no f) moves nothing here, and this headset writes the room's
  // floor spots again (the headsets' floors 20 cm apart on floor spots: the guide round, guideRound)
  const rm0 = ((await roomInfo(code)).keys.rm || {}).v || null, hIdC = await H.evaluate(() => HOST.collab.id);
  await H.evaluate(() => window.__collabLog.push({ ev: 'test old floor' }));
  await A.evaluate(v => HOST.collab.publish([['rm', v]]), { a: r3(fa[1] + 0.15), d: r3(dAB), by: aId, at: Date.now() });
  // (the room's floor looked at twice a second, and the value comes through the relay: a slow machine may need a few frames)
  const claimedAgain = () => H.evaluate(() => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test old floor'); return L.slice(i + 1).find(e => e.ev === 'floor claimed') || null; });
  let rmB = null, seenOld = null;
  for (let k = 0; k < 24; k++) {
    await frames(H, 250);
    const v = ((await roomInfo(code)).keys.rm || {}).v || null;
    seenOld = await claimedAgain();
    if (seenOld && v && v.f === 1 && v.by === hIdC) { rmB = v; break; }
  }
  const fl = await H.evaluate(() => ({ y: HOST.room.frame.o[1], mk: HOST.room.marks, note: HOST.room.floorNote(), saved: HOST.room.internals().saved.f,
    log: window.__collabLog.filter(e => e.ev === 'floor spots').slice(-1)[0] || null }));
  check('the room\'s floor: floor spots set it, the floor under them (rm: a 2 cm, f 1); an older device\'s floor for them changes nothing here, and the room gets the floor spots back',
    !!rm0 && rm0.f === 1 && Math.abs(rm0.a - TIP) < 1e-3 && Math.abs(rm0.d - dAB) < 2e-3 && rm0.by === hIdC && fl.saved === 1 && Math.abs(fl.y) < 3e-3 && Math.abs(fl.mk[0] - TIP) < 3e-3 &&
    !fl.note && !!rmB && Math.abs(rmB.a - TIP) < 1e-3 && !!seenOld && seenOld.was === aId && seenOld.f === 1 && !!fl.log && Math.abs(fl.log.a - TIP) < 3e-3 && Math.abs(fl.log.b - TIP) < 3e-3 && fl.log.scan === null,
    JSON.stringify({ rm0, rmB, seenOld, fl }));
  // the Guardian origin moves within the session (a reset with a transform): the frame follows at once
  const F2 = [0.1, 0, -0.2, 0.2];
  const moved = await H.evaluate(F2 => { window.__xr.floorReset(F2, 0.3); return HOST.room.frame; }, F2);
  const F2H = ownPose(H, F2), mo = unapply(F2H, apply(FHc, [fa[0], 0, fa[2]])), mx = rot(-F2H[3], rot(FHc[3], cx));
  check('a reset of local-floor as Quest Browser sends it (old to new, the head\'s height ignored) moves the frame into the new coordinates',
    moved && near(moved.o, [mo[0], 0, mo[2]], 2e-3) && near(moved.x, mx, 2e-3), `${moved ? fmt(moved.o) + ' ' + fmt(moved.x) : 'no frame'}, want ${fmt(mo)} ${fmt(mx)}`);
  // a recentre without a word (Quest Browser fires no reset): local and local-floor both move; the two anchors
  // keep the frame on the marks
  const F3 = [-0.6, 0, 0.5, -0.9], L3 = [F3[0], 1.6, F3[2], F3[3]];
  await H.evaluate(([F, L]) => {
    const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z);
    const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
    X.W.floor = X.own(F); X.W.local = X.own(L);
  }, [F3, L3]);
  const F3H = ownPose(H, F3), fa3 = unapply(F3H, markA), fb3 = unapply(F3H, markB), cx3 = unit([fb3[0] - fa3[0], 0, fb3[2] - fa3[2]]);
  // (the anchors are read every 0.5 s, at once when the origin seems to jump: a slow machine may need a few frames)
  let rc = null;
  for (let k = 0; k < 16; k++) {
    await frames(H, 250);
    rc = await H.evaluate(() => ({ frame: HOST.room.frame, src: HOST.room.src }));
    if (rc.frame && near(rc.frame.o, [fa3[0], 0, fa3[2]], 2e-3)) break;
  }
  check('a recentre without a reset event: the anchors keep the frame on the marks', rc.src === 'marks' && rc.frame && near(rc.frame.o, [fa3[0], 0, fa3[2]], 2e-3) && near(rc.frame.x, cx3, 2e-3),
    `${rc.src} ${rc.frame ? fmt(rc.frame.o) + ' ' + fmt(rc.frame.x) : 'no frame'}, want ${fmt(fa3)} ${fmt(cx3)} ` +
    await H.evaluate(() => JSON.stringify(window.__collabLog.slice(-25).map(e => [e.t, e.ev, e.why || e.src || '']))));
  // taken off and on again (as two Quest 3s did): the origin moves and a reset says how (4 cm out here), and the
  // anchors are not tracked any more: the frame follows the reset at once, and the anchors found again by their
  // saved handles put it back on the marks
  const F4 = [0.8, 0, 0.9, 2.1], L4 = [F4[0], 1.6, F4[2], F4[3]];
  const wk0 = await H.evaluate(([F, L]) => {
    const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z);
    const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
    const stale = new Set(HOST.room.internals().anchors || []);
    X.visibility('hidden');
    X.floorReset(F, -0.25, [0.04, 0, 0]); X.W.local = X.own(L);
    X.frame.trackedAnchors = { has: a => !stale.has(a) };
    X.visibility('visible');
    window.__collabLog.push({ ev: 'test woke' });
    return HOST.room.frame;
  }, [F4, L4]);
  const F4H = ownPose(H, F4), fa4 = unapply(F4H, markA), fb4 = unapply(F4H, markB), cx4 = unit([fb4[0] - fa4[0], 0, fb4[2] - fa4[2]]);
  const sinceWake = () => H.evaluate(() => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test woke'); return L.slice(i + 1).map(e => e.ev); });
  for (let k = 0; k < 40 && !(await sinceWake()).includes('anchors moved'); k++) await frames(H, 250);
  const wk = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, state: HOST.room.state }));
  wk.log = await sinceWake();
  await H.evaluate(() => { delete window.__xr.frame.trackedAnchors; });
  check('off and on again: the frame follows the reset at once (the right way round), and is kept', !!wk0 && dist(wk0.o, [fa4[0], 0, fa4[2]]) < 0.05 &&
    near(wk0.x, cx4, 3e-3) && Math.abs(wk0.o[1]) < 3e-3, JSON.stringify({ o: wk0 && wk0.o, x: wk0 && wk0.x, want: [fa4, cx4] }));
  check('off and on again, the anchors not tracked: found again by their saved handles, the frame back on the marks', ['marks', 'anchor'].includes(wk.src) && !!wk.frame &&
    near(wk.frame.o, [fa4[0], 0, fa4[2]], 3e-3) && near(wk.frame.x, cx4, 3e-3) && wk.log.includes('marks unanswered') && !wk.log.includes('calibrate'),
    JSON.stringify(Object.assign(wk, { want: [fa4, cx4] })));
  // ...and when the headset cannot find them by their handles at first (two Quest 3s did not, after 5 and 15 minutes
  // asleep, and did once AR was entered again): it keeps looking every 10 s, and the frame goes back on the marks
  // once they come
  const Fr5 = [0.7, 0, 1.0, 2.2], Lr5 = [Fr5[0], 1.6, Fr5[2], Fr5[3]];
  const hidN = await H.evaluate(([F, L]) => {
    const X = window.__xr, V = (x, y, z) => new THREE.Vector3(x, y, z), R = HOST.room.internals();
    const M = a => new THREE.Matrix4().compose(V(a[0], a[1], a[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a[3]), V(1, 1, 1));
    const stale = new Set(R.anchors || []), ids = (R.saved && R.saved.anchors) || [];
    window.__hidden = ids.map(u => [u, X.handles.get(u)]);
    for (const u of ids) X.handles.delete(u);   // the browser does not find them by their handles for now
    X.visibility('hidden');
    X.floorReset(F, -0.2, [0.03, 0, 0]); X.W.local = X.own(L);
    X.frame.trackedAnchors = { has: a => !stale.has(a) };
    X.visibility('visible');
    window.__collabLog.push({ ev: 'test woke' });
    return ids.length;
  }, [Fr5, Lr5]);
  for (let k = 0; k < 60 && !(await sinceWake()).includes('anchors not found'); k++) await frames(H, 250);
  const nfr5 = (await sinceWake()).includes('anchors not found');
  await frames(H, 100);
  const lost5 = await H.evaluate(() => ({ reenter: HOST.room.internals().reenter, line: HOST.room.sourceLine(), state: HOST.room.state,
    lost: window.__collabLog.filter(e => e.ev === 'marks lost').slice(-1)[0] || null, note: (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title,
    notes: HOST.collab.notes().map(n => n.title), lu: HOST.collab.guide().status }));
  // (v124, the owner: "The leave ar message after standby or resume can go away": no notice asks to leave AR, and the
  // headset still counts as lined up while it looks for its anchors again)
  check('off and on again, the marks not found in the session: the frame held, the anchors looked for again, no notice to leave AR, still lined up',
    lost5.reenter === true && /looking for their anchors again/.test(lost5.line) && !/leave AR/i.test(lost5.line) && !!lost5.lost && lost5.lost.why === 'wake' &&
    lost5.state !== 'calibrate' && !lost5.notes.some(t => /leave AR/i.test(t)) && !(lost5.lu && lost5.lu.w === 'marks'), JSON.stringify(lost5));
  await H.evaluate(() => { for (const [u, w] of window.__hidden) window.__xr.handles.set(u, w); });
  for (let k = 0; k < 90 && !(await sinceWake()).includes('anchors moved'); k++) await frames(H, 250);
  const Fr5H = ownPose(H, Fr5), far5 = unapply(Fr5H, markA), fbr5 = unapply(Fr5H, markB), cxr5 = unit([fbr5[0] - far5[0], 0, fbr5[2] - far5[2]]);
  const rtw = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, state: HOST.room.state }));
  rtw.log = await sinceWake();
  await H.evaluate(() => { delete window.__xr.frame.trackedAnchors; });
  check('off and on again, the anchors not found by their handles at first: looked for again (every 10 s), the frame back on the marks once they come',
    hidN === 2 && nfr5 && rtw.log.includes('anchors found again') && ['marks', 'anchor'].includes(rtw.src) && !!rtw.frame && near(rtw.frame.o, [far5[0], 0, far5[2]], 3e-3) &&
    near(rtw.frame.x, cxr5, 3e-3) && !rtw.log.includes('calibrate'), JSON.stringify(Object.assign(rtw, { hidN, nfr5, want: [far5, cxr5] })));
  const back5 = await H.evaluate(() => ({ reenter: HOST.room.internals().reenter, line: HOST.room.sourceLine() }));
  check('the marks found after all: the panel no longer says it is looking', back5.reenter === false && !/looking for their anchors/.test(back5.line), JSON.stringify(back5));
  // a jump of the origin while the marks' anchors are not found (their tries over) but their handles are saved: the
  // calibration is kept (a new AR session finds the marks), the panel says it is looking for their anchors again (no
  // notice to leave AR since v124), and the anchors are looked for again at once
  const jmp = await H.evaluate(() => {
    const X = window.__xr, R = HOST.room.internals(), ids = (R.saved && R.saved.anchors) || [];
    window.__hidden = ids.map(u => [u, X.handles.get(u)]);
    for (const u of ids) X.handles.delete(u);
    for (const a of R.anchors || []) { try { a.delete(); } catch (e) { /* gone */ } }
    Object.assign(R, { anchors: null, anchorIds: null, anchorsOK: false, anchorP: null, anchorTried: true, retryAt: 0, retryFrom: 0 });   // as when the tries ran out
    window.__collabLog.push({ ev: 'test jump' });
    const f0 = HOST.room.frame && HOST.room.frame.o.slice();
    R.prev = { p: [9, 1.6, 9], q: [0, 0, 0, 1], t: performance.now() - 20 }; R.originCheck(performance.now());
    return { f0, n: ids.length };
  });
  const sinceJump = () => H.evaluate(() => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test jump'); return L.slice(i + 1); });
  for (let k = 0; k < 40 && !(await sinceJump()).some(e => e.ev === 'anchors not found'); k++) await frames(H, 250);
  const jl = await H.evaluate(() => ({ state: HOST.room.state, frame: HOST.room.frame, reenter: HOST.room.internals().reenter, line: HOST.room.sourceLine(), saved: !!window.__stored(),
    notes: HOST.collab.notes().map(n => n.title) }));
  jl.log = (await sinceJump()).map(e => e.ev + (e.why ? ':' + e.why : ''));
  check('a jump of the origin with saved anchors not found: the calibration kept, the panel says it looks for their anchors again (no notice to leave AR)',
    jmp.n === 2 && jl.state !== 'calibrate' && !!jl.frame && !!jmp.f0 && near(jl.frame.o, jmp.f0, 1e-3) && jl.reenter === true && /looking for their anchors again/.test(jl.line) &&
    !jl.notes.some(t => /leave AR/i.test(t)) && jl.saved &&
    jl.log.includes('marks lost:jump') && jl.log.includes('anchors not found'), JSON.stringify(Object.assign(jl, { jmp })));
  await H.evaluate(() => { for (const [u, w] of window.__hidden) window.__xr.handles.set(u, w); });
  for (let k = 0; k < 90 && !(await sinceJump()).some(e => e.ev === 'anchors found again'); k++) await frames(H, 250);
  const jb = await H.evaluate(() => ({ reenter: HOST.room.internals().reenter, src: HOST.room.src }));
  jb.found = (await sinceJump()).some(e => e.ev === 'anchors found again');
  check('...and found on the next try: no longer looking', jb.found && jb.reenter === false && ['marks', 'anchor'].includes(jb.src), JSON.stringify(jb));
  // next session (or a reload): the anchors at mark A and mark B bring the frame back; handles nobody knows go
  await H.evaluate(() => window.__xr.end());
  await H.evaluate(() => window.__handles.set('junk-left-over', new THREE.Matrix4()));
  await xrInstall(H, Object.assign({}, xrOpts, { features: ['local-floor', 'anchors'] }));
  await H.evaluate(() => window.__xr.begin());
  for (let k = 0; k < 12 && !(await H.evaluate(() => HOST.room.src)); k++) await frames(H, 250);   // a busy machine draws few frames
  const re = await H.evaluate(() => ({ frame: HOST.room.frame, src: HOST.room.src }));
  const tidy = await H.evaluate(() => ({ junk: window.__handles.has('junk-left-over'), ours: HOST.room.handles().every(u => window.__handles.has(u)) }));
  check('a new session deletes saved anchors nobody knows (they fill the browser\'s few slots), and keeps the room\'s', !tidy.junk && tidy.ours, JSON.stringify(tidy));
  check('calibration: the next session finds the frame again by its two anchors', re.src === 'anchor' && re.frame && near(re.frame.o, cal.frame.o, 2e-3) && near(re.frame.x, cal.frame.x, 2e-3),
    `${re.src} ${re.frame ? fmt(re.frame.o) : ''} ` + await H.evaluate(() => JSON.stringify(window.__collabLog.slice(-10).map(e => [e.ev, e.state || e.src || e.e || '']))));
  // Forget calibration (two presses on the shell's panel): the marks and their saved anchors go, and the headset
  // lines up again from the start (here, with no shared space, it asks to calibrate); the panel says there is no
  // shared space
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 200);   // the panel draws (and lists its buttons) in the headset's frames
  const forgot = await H.evaluate(() => {
    const S = HOST.collab.overlay().panel, ids = (HOST.room.internals().saved || {}).anchors || [];
    const press = () => { const r = HOST.collab.menuFind('forget'); if (r && r.fn) r.fn(); return !!(r && r.fn); };
    // both presses at once: a busy page can take longer than the 3 s the first press arms it for
    const first = press(), kept = !!window.__stored() && !!HOST.room.frame, second = press();
    return { first, kept, second, ids, gone: ids.every(u => !window.__xr.handles.has(u)), saved: window.__stored(), frame: HOST.room.frame, line: HOST.room.sharedLine() };
  });
  await frames(H, 300);
  const forgotState = await H.evaluate(() => { HOST.collab.panelOpen(false); return HOST.room.state; });
  check('Forget calibration: the first press only asks, the second forgets the marks and their anchors, and the headset asks to calibrate again',
    forgot.first && forgot.kept && forgot.second && forgot.ids.length === 2 && forgot.gone && !forgot.saved && !forgot.frame && forgotState === 'calibrate' && /No shared space/.test(forgot.line),
    JSON.stringify(Object.assign({ state: forgotState }, forgot)));
  // calibrating again drops the old marks' anchors at once (they would pull the new frame back to the old marks)
  const savedIds = () => H.evaluate(() => { const S = HOST.room.internals().saved; return S && S.anchors.length === 2 ? S.anchors.slice() : null; });
  const recal = async () => {
    await H.evaluate(() => HOST.room.calibrate());
    await touch(markA); await touch(markB);
    for (let k = 0; k < 8 && !(await savedIds()); k++) await frames(H, 250);
    return savedIds();
  };
  const h1 = await recal(), h2 = await recal();
  const hs = await H.evaluate(([a, b]) => [a.some(u => window.__xr.handles.has(u)), b.every(u => window.__xr.handles.has(u))], [h1 || [], h2 || []]);
  check('calibrating again replaces the old marks\' anchors (their saved handles are deleted)', !!h1 && !!h2 && h1[0] !== h2[0] && !hs[0] && hs[1], JSON.stringify({ h1, h2, hs }));
  // Forget while the next session is still finding those anchors: the anchors that arrive afterwards are not used
  await H.evaluate(() => window.__xr.end());
  await xrInstall(H, Object.assign({}, xrOpts, { features: ['local-floor', 'anchors'] }));
  await H.evaluate(() => {
    const S = window.__xr.session, restore = S.restorePersistentAnchor;
    window.__releaseAnchors = [];
    S.restorePersistentAnchor = u => new Promise(r => { window.__releaseAnchors.push(() => r(restore(u))); });
    window.__xr.begin();
  });
  for (let k = 0; k < 12 && (await H.evaluate(() => HOST.room.state)) !== 'restoring'; k++) await frames(H, 250);
  const lateSt = await H.evaluate(() => { const st = HOST.room.state; HOST.room.forget(); for (const f of window.__releaseAnchors) f(); return st; });
  await frames(H, 400);
  const late = await H.evaluate(h => ({ anchors: !!HOST.room.internals().anchors, state: HOST.room.state, frame: !!HOST.room.frame, handles: h.filter(u => window.__xr.handles.has(u)) }), h2 || []);
  check('Forget while last time\'s anchors are still being found: the late anchors are not used, and the headset asks to calibrate',
    lateSt === 'restoring' && !late.anchors && !late.frame && late.state === 'calibrate' && !late.handles.length, JSON.stringify(Object.assign({ was: lateSt }, late)));
  await H.evaluate(() => window.__xr.end());

  // ----------------------------- the shared space never overrides marks --
  // a headset in shared space U1 with no marks takes the frame published for U1; once calibrated it keeps its own
  // marks, publishes them for U1 (with the marks, for drawing), ignores a newer frame someone else publishes there,
  // and only says how far the shared space puts that one's marks from its own
  check('shared space: used unless switched off (the default)', await A.evaluate(() => HOST.room.sharedAlign()) === true);
  // a headset whose shared space is just its own floor while someone here published for it has not joined (one
  // Quest 3 had that every session): it takes nothing through it and says so
  await H.evaluate(() => HOST.room.sharedAlign(true));
  await xrInstall(H, Object.assign({}, xrOpts, { sharedId: 'U1', shared: FLOOR, head: [-6, 1.6, 6, 0] }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 3000);
  const nj = await H.evaluate(() => ({ state: HOST.room.state, frame: HOST.room.frame, line: HOST.room.sourceLine(), shared: HOST.room.sharedLine(),
    log: window.__collabLog.some(e => e.ev === 'shared not joined') }));
  check('shared space: a headset whose space is just its own floor takes no frame through it from someone here, and says it has not joined',
    !nj.frame && nj.state === 'shared-wait' && /Not in the others/.test(nj.line) && /your own floor/.test(nj.shared) && nj.log, JSON.stringify(nj));
  await H.evaluate(() => window.__xr.end());
  // a frame published there by someone who has left is last time's (the space was made again under its id): after
  // the wait the first headset in the space replaces it with its own; and a frame someone here publishes later for
  // that space is taken, though the first headset's space is its own floor
  // (with another headset in the room since before this one, not yet in the space: this one, first in the space,
  // still becomes the room; a rule that counted that headset as someone here stopped alignment on two Quest 3s)
  const rfKey1 = await H.evaluate(() => HOST.room.frameKey('U1'));
  await B.evaluate(() => { const C = HOST.collab.internals(); C.ws.send(JSON.stringify({ t: 'hello', name: C.name, color: C.color, kind: 'ar', here: true })); });
  await until(H, bid => HOST.collab.members.some(m => m.id === bid && m.kind === 'ar' && m.here), await B.evaluate(() => HOST.collab.id), 3000);
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey1, Object.assign(frameFor([ROOM[0] + 1, 0, ROOM[2], ROOM[3]], 'U1', 'left-long-ago', Date.now() - 3600e3), { g: 'shared' })]);
  // (the headset holds that frame before its session begins: with the one before it, a page's here, it would judge
  // itself not first in the space, as it should then; a loaded machine once began the session first)
  const held7 = await until(H, k => (HOST.collab.val(k) || {}).by === 'left-long-ago', rfKey1, 10000);
  await xrInstall(H, Object.assign({}, xrOpts, { sharedId: 'U1', shared: FLOOR, head: [-6, 1.6, 6, 0] }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 3000);
  const early7 = await H.evaluate(() => ({ src: HOST.room.src, state: HOST.room.state }));
  for (let k = 0; k < 60 && (await H.evaluate(() => HOST.room.src)) !== 'shared'; k++) await frames(H, 250);   // after the 8 s wait
  await frames(H, 600);
  const sU7 = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, id: HOST.collab.id, first: HOST.room.internals().firstHere }));
  const pub7 = ((await roomInfo(code)).keys[rfKey1] || {}).v || null;
  await B.evaluate(() => HOST.collab.me({}));   // (a page again)
  check('shared space: a frame there from someone who has left waits, then the first headset\'s own space replaces it (another headset in the room since before)', early7.src === '' && early7.state === 'shared-wait' &&
    sU7.src === 'shared' && sU7.first === true && !!sU7.frame && near(sU7.frame.o, [0, 0, 0], 1e-3) && !!pub7 && pub7.by === sU7.id, JSON.stringify({ held7, early7, sU7, pub7 }) + ' ' +
    await H.evaluate(() => JSON.stringify({ members: HOST.collab.members.map(m => [m.id, m.kind, m.here, m.since]), log: window.__collabLog.filter(e => /shared|first|frame|welcome|close|connect/.test(e.ev)).slice(-20) })));
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey1, frameFor(ROOM, 'U1', aId, Date.now())]);
  await frames(H, 1000);
  const took7 = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, line: HOST.room.sourceLine() }));
  const w7 = unapply(SHARED, ROOM.slice(0, 3));   // its space is its floor here, so the frame lands where the space puts it
  check('shared space: the first headset (its space is its own floor) takes a frame someone here publishes for it', took7.src === 'adopted' &&
    near(took7.frame.o, [w7[0], 0, w7[2]], 2e-3) && !/Not in the others/.test(took7.line), JSON.stringify(took7));
  await H.evaluate(() => window.__xr.end());
  // a Quest that left AR and entered it again got its space back under the same id but as its own floor, while the
  // other headset, aligned through the space, stayed where it was (two spaces, the relay's logs): with another headset
  // here aligned in that id, its own frame from before is not taken through it (not joined), also once the space
  // drifts a few cm (a judgement flapping at 2 cm took it)
  const hRe = await H.evaluate(() => HOST.collab.id);
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey1, Object.assign(frameFor([ROOM[0] + 1, 0, ROOM[2], ROOM[3]], 'U1', hRe, Date.now() - 600e3), { g: 'shared' })]);
  // (page B plays a headset aligned in U1: one presence through the relay, then kept fresh on H, since a page in a
  // background tab runs its timers about once a minute)
  const bRe = await B.evaluate(() => {
    const C = HOST.collab.internals(), ws = C.ws, send = ws.send.bind(ws);
    ws.send = m => { if (!/"t":"fx","k":"p\./.test(m)) send(m); };   // (its own presence, a page's, held back)
    send(JSON.stringify({ t: 'hello', name: C.name, color: C.color, kind: 'ar', here: true }));
    send(JSON.stringify({ t: 'fx', k: 'p.' + C.id, v: { st: '', head: [0, 1.6, 0, 0, 0, 0, 1], hands: [], sp: 'U1', al: 'adopted' } }));
    return C.id;
  });
  await until(H, bid => HOST.collab.members.some(m => m.id === bid && m.kind === 'ar' && m.here), bRe, 3000);
  const preRe = await until(H, bid => { const P = HOST.collab.people().get(bid); return !!P && P.sp === 'U1' && P.al === 'adopted'; }, bRe, 3000);
  await H.evaluate(bid => Object.defineProperty(HOST.collab.people().get(bid), 'at', { get: () => performance.now(), set() {}, configurable: true }), bRe);
  await xrInstall(H, Object.assign({}, xrOpts, { sharedId: 'U1', shared: FLOOR, head: [-6, 1.6, 6, 0] }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 2500);
  await H.evaluate(() => { const X = window.__xr; X.W.shared = X.W.floor.clone().multiply(new THREE.Matrix4().makeTranslation(0.05, 0, 0.03)); });
  await frames(H, 1500);
  const reIn = await H.evaluate(() => { const R = HOST.room.internals(); return { src: HOST.room.src, frame: HOST.room.frame, first: R.firstHere, own: R.sharedOwn, line: HOST.room.sourceLine(),
    log: window.__collabLog.filter(e => /^shared (first|own|not joined|joined)/.test(e.ev)).slice(-6) }; });
  const rePub = ((await roomInfo(code)).keys[rfKey1] || {}).v || null;
  check('shared space: back in AR, its space now its own floor while another headset here is aligned in that id, a headset does not take its own frame from before through it (not joined; also with the space 6 cm off)',
    preRe && !reIn.frame && reIn.first === false && reIn.own === true && /Not in the others/.test(reIn.line) && !!rePub && rePub.by === hRe && rePub.g === 'shared', JSON.stringify({ preRe, reIn, rePub }));
  await H.evaluate(() => window.__xr.end());
  // ...but the true first headset in a space (its space is its own floor too) stays first once the others are
  // aligned through it: Re-align, and its id flicking to a default space and back, do not make it 'not joined'
  await H.evaluate(bid => HOST.collab.people().delete(bid), bRe);
  await xrInstall(H, Object.assign({}, xrOpts, { sharedId: 'U1', shared: FLOOR, head: [-6, 1.6, 6, 0] }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 2000);
  const fst0 = await H.evaluate(() => ({ src: HOST.room.src, first: HOST.room.internals().firstHere }));
  await B.evaluate(() => { const C = HOST.collab.internals(); WebSocket.prototype.send.call(C.ws, JSON.stringify({ t: 'fx', k: 'p.' + C.id, v: { st: '', head: [0, 1.6, 0, 0, 0, 0, 1], hands: [], sp: 'U1', al: 'adopted' } })); });
  await until(H, bid => { const P = HOST.collab.people().get(bid); return !!P && P.sp === 'U1'; }, bRe, 3000);
  await H.evaluate(bid => Object.defineProperty(HOST.collab.people().get(bid), 'at', { get: () => performance.now(), set() {}, configurable: true }), bRe);
  await H.evaluate(() => HOST.room.realignNow());
  await frames(H, 2500);
  await H.evaluate(() => { window.__xr.spaces.shared.UUId = 'D1'; });
  await frames(H, 600);
  await H.evaluate(() => { window.__xr.spaces.shared.UUId = 'U1'; });
  await frames(H, 2500);
  const fst = await H.evaluate(() => { const R = HOST.room.internals(); return { src: HOST.room.src, frame: !!HOST.room.frame, first: R.firstHere, own: R.sharedOwn, nj: R.notJoined, aloneAt: R.aloneAt, id: R.sharedId,
    log: window.__collabLog.filter(e => /^shared (first|own|not joined|joined|id)|realign/.test(e.ev)).slice(-8) }; });
  check('shared space: the first headset in a space stays first with another headset aligned through it, after Re-align and an id flicking away and back',
    (fst0.src === 'adopted' || fst0.src === 'shared') && fst0.first === true && fst.frame && fst.first === true && fst.own === true && !fst.nj && !fst.aloneAt && fst.id === 'U1', JSON.stringify({ fst0, fst }));
  await H.evaluate(() => window.__xr.end());
  await H.evaluate(bid => HOST.collab.people().delete(bid), bRe);
  await B.evaluate(() => { delete HOST.collab.internals().ws.send; HOST.collab.me({}); });
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey1, frameFor(ROOM, 'U1', aId, Date.now() - 60000)]);
  await H.evaluate(() => HOST.room.sharedAlign(false));
  await xrInstall(H, Object.assign({}, xrOpts, { sharedId: 'U1' }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 1500);
  const off = await H.evaluate(() => ({ state: HOST.room.state, frame: HOST.room.frame }));
  check('shared space: switched off on the panel, a headset without marks asks to calibrate', off.state === 'calibrate' && !off.frame, JSON.stringify(off));
  await H.evaluate(() => HOST.room.sharedAlign(true));
  for (let k = 0; k < 12 && (await H.evaluate(() => HOST.room.src)) !== 'adopted'; k++) await frames(H, 250);
  const ad0 = await H.evaluate(() => HOST.room.src);
  const hId2 = await H.evaluate(() => HOST.collab.id);
  await H.evaluate(() => window.__xr.head([-6, 1.6, 6, 0]));   // away from the stations: no story switch while calibrating
  await frames(H, 300);
  await recal();
  await frames(H, 1200);
  const rfKey = await H.evaluate(() => HOST.room.frameKey('U1'));
  const pub = ((await roomInfo(code)).keys[rfKey] || {}).v || null;
  const own1 = await H.evaluate(() => {
    const O = HOST.collab.overlay(), h = HOST.collab.internals().hov.get(0), r = HOST.collab.internals().rays.get(0);
    return { src: HOST.room.src, frame: HOST.room.frame, cur: HOST.curKey, root: !!(O.root && O.root.parent), vis: !!(O.root && O.root.visible),
      hov: h ? [h.target.kind, Math.round(performance.now() - h.at)] : null, ray: r ? [Math.round(performance.now() - r.at)] : null,
      log: window.__collabLog.slice(-25).map(e => e.ev + (e.state ? ':' + e.state : e.st ? ':' + e.st : e.story ? ':' + e.story : e.why ? ':' + e.why : '')) };
  });
  check('shared space: a headset without marks takes the published frame; once calibrated it uses its marks and publishes them for its space',
    ad0 === 'adopted' && own1.src === 'marks' && near(own1.frame.o, [fa[0], 0, fa[2]], 2e-3) && !!pub && pub.by === hId2 && pub.g === 'marks' && Array.isArray(pub.m) &&
    Math.abs(pub.m[1] - dAB) < 2e-3, JSON.stringify({ ad0, own1, pub }));
  const yawW = Math.atan2(-(markB[2] - markA[2]), markB[0] - markA[0]);
  const P3 = Object.assign(frameFor([markA[0] + 0.1, 0, markA[2], yawW + 0.05], 'U1', aId, Date.now() + 5000), { g: 'marks', m: [0.7, 1.5, 0.72] });
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey, P3]);
  await frames(H, 1500);
  const kept = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, cmp: HOST.room.cmp, line: HOST.room.sourceLine() }));
  check('shared space: a newer frame published by someone else does not move a calibrated headset; the panel says how far apart their marks are',
    kept.src === 'marks' && near(kept.frame.o, [fa[0], 0, fa[2]], 2e-3) && !!kept.cmp && Math.abs(kept.cmp.d - 0.1) < 3e-3 && Math.abs(kept.cmp.a - 2.9) < 0.15 && /puts .*'s marks 10 cm, 2\.\d\u00b0 from yours/.test(kept.line),
    JSON.stringify(kept));
  await H.evaluate(() => HOST.room.forget());
  await frames(H, 800);
  const ad1 = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, mk: HOST.room.marks, line: HOST.room.sourceLine() }));
  const w3 = unapply(ownPose(H, FLOOR), [markA[0] + 0.1, 0, markA[2]]);
  check('shared space: after Forget calibration the headset takes that frame instead, marks included', ad1.src === 'adopted' && near(ad1.frame.o, [w3[0], 0, w3[2]], 2e-3) &&
    JSON.stringify(ad1.mk) === JSON.stringify(P3.m) && /through the shared space/.test(ad1.line), JSON.stringify(ad1));
  await H.evaluate(() => window.__xr.end());

  // ------------------------------------------ a shared space found split; no room scan --
  // two calibrated headsets whose marks the shared space puts 60 cm apart (two spaces under one id, as two Quest 3s
  // were): the room is told (rs.<id>), and told it is whole again once they agree; a headset without marks then takes
  // nothing through that space and asks to calibrate. A headset with plane detection but no planes says it has no
  // room scan (Space Setup not run, or Physical space features off), and stops once planes come
  const rsKey = 'rs.U1', rsOf = async () => ((await roomInfo(code)).keys[rsKey] || {}).v || null;
  await xrInstall(H, Object.assign({}, xrOpts, { sharedId: 'U1', features: xrOpts.features.concat(['plane-detection']), head: [-6, 1.6, 6, 0] }));
  await H.evaluate(() => { window.__xr.frame.detectedPlanes = new Set(); window.__xr.begin(); });
  await frames(H, 300);
  await recal();
  await frames(H, 600);
  const far = Object.assign(frameFor([markA[0] + 0.6, 0, markA[2], yawW], 'U1', aId, Date.now() + 9000), { g: 'marks', m: [0.7, 1.5, 0.72] });
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey, far]);
  for (let k = 0; k < 40 && !((await rsOf()) || {}).bad; k++) await frames(H, 250);
  const sp1 = await rsOf(), hSp = await H.evaluate(() => HOST.collab.id);
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey, Object.assign({}, far, frameFor([markA[0] + 0.01, 0, markA[2], yawW], 'U1', aId, Date.now() + 9500))]);
  for (let k = 0; k < 20 && ((await rsOf()) || {}).bad; k++) await frames(H, 250);
  const sp2 = await rsOf();
  check('shared space split: two calibrated headsets 60 cm apart through it tell the room, and tell it again once they agree',
    !!sp1 && sp1.bad === true && Math.abs(sp1.d - 0.6) < 0.02 && sp1.by === hSp && sp1.with === aId && !!sp2 && sp2.bad === false, JSON.stringify({ sp1, sp2 }));
  await A.evaluate(([k, f]) => HOST.collab.publish([[k, f]]), [rfKey, Object.assign({}, far, { at: Date.now() + 10000 })]);
  for (let k = 0; k < 40 && !((await rsOf()) || {}).bad; k++) await frames(H, 250);
  await H.evaluate(() => HOST.room.forget());
  await frames(H, 1500);
  const sp3 = await H.evaluate(() => ({ src: HOST.room.src, frame: HOST.room.frame, state: HOST.room.state, line: HOST.room.sourceLine(),
    note: window.__collabLog.some(e => e.ev === 'notice' && e.title === 'Shared space not usable') }));
  check('shared space split: a headset without marks takes nothing through it and asks to calibrate, saying why',
    !sp3.frame && sp3.state === 'calibrate' && /puts calibrated headsets here 60 cm apart/.test(sp3.line) && sp3.note, JSON.stringify(sp3));
  for (let k = 0; k < 100 && !(await H.evaluate(() => HOST.room.internals().noScan)); k++) await frames(H, 250);   // (20 s into the session)
  await frames(H, 1200);
  const scan1 = await H.evaluate(() => { const R = HOST.room.internals(); return { none: R.noScan, n: R.scanN, note: window.__collabLog.some(e => e.ev === 'notice' && e.title === 'No room scan') }; });
  await H.evaluate(() => { window.__xr.frame.detectedPlanes = new Set([{}]); });
  await frames(H, 1500);
  const scan2 = await H.evaluate(() => { const R = HOST.room.internals(); return { none: R.noScan, n: R.scanN }; });
  check('no room scan: a headset with plane detection and no planes says so after 20 s, and stops once planes come',
    scan1.none === true && scan1.n === 0 && scan1.note && scan2.none === false && scan2.n === 1, JSON.stringify({ scan1, scan2 }));
  await H.evaluate(() => window.__xr.end());
  await A.evaluate(([k, a]) => HOST.collab.publish([[k, { uuid: 'U1', bad: false, d: 0, a: 0, by: a, with: a, at: Date.now() }]]), [rsKey, aId]);

  // -------------------------------------------- a calibration without anchors --
  // a browser without anchors: the marks hold for the session until the origin moves (a reset, or the head
  // seeming to jump), then the headset asks to calibrate again; a mark is taken where the controller was held
  // still, not where the trigger pull moved it
  await xrInstall(H, Object.assign({}, xrOpts, { features: ['local-floor'] }));
  await H.evaluate(() => { delete window.__xr.frame.createAnchor; window.__xr.begin(); });
  await frames(H, 300);
  await H.evaluate(p => { HOST.room.calibrate(); window.__xr.ctrl(0, p, [0, -1, 0]); }, markA);
  await frames(H, 300);
  const stillA = await H.evaluate(async p => {
    // held still right up to the pull (a busy machine can take longer between two calls than the half second of
    // history the mark looks back over)
    for (let k = 0; k < 4; k++) { window.__xr.step(); await new Promise(r => setTimeout(r, 40)); }
    window.__xr.ctrl(0, [p[0] + 0.03, p[1] - 0.01, p[2]], [0, -1, 0]); HOST.cur.peek('XR.ctrls[0].wantPress = true'); window.__xr.step();
    const c = HOST.room.internals().calib; return c && c.a ? c.a.toArray() : null;
  }, markA);
  const stillWhy = stillA && near(stillA, fa, 5e-3) ? '' : ' ' + await H.evaluate(() => { const h = HOST.collab.internals().rays.get(0), t = performance.now();
    return JSON.stringify({ story: HOST.curKey, hist: h && h.hist ? h.hist.map(e => Math.round(t - e[0])) : null, log: window.__collabLog.slice(-14).map(e => [Math.round(t - e.t), e.ev, e.st || e.story || e.state || e.step || '']) }); });
  check('calibration: the mark is where the controller was held still before the trigger, not where the pull moved it', !!stillA && near(stillA, fa, 5e-3), `${stillA && fmt(stillA)} want ${fmt(fa)}` + stillWhy);
  await touch(markB);
  await frames(H, 300);
  const noA = await H.evaluate(() => ({ src: HOST.room.src, line: HOST.room.sourceLine(), saved: window.__stored() }));
  await H.evaluate(() => { for (const fn of window.__xr.resets['local-floor'] || []) fn({ transform: null }); });
  await frames(H, 200);
  const afterReset = await H.evaluate(() => HOST.room.state);
  await recal();
  await frames(H, 200);
  const jumped = await H.evaluate(() => { const R = HOST.room.internals(); R.prev = { p: [9, 1.6, 9], q: [0, 0, 0, 1], t: performance.now() - 20 }; R.originCheck(performance.now()); return HOST.room.state; });
  await recal();
  await frames(H, 200);
  check('without anchors: the marks hold for the session (nothing saved), and a reset with no transform or a jump of the origin asks to calibrate again',
    noA.src === 'marks' && /no anchors/.test(noA.line) && !noA.saved && afterReset === 'calibrate' && jumped === 'calibrate', JSON.stringify({ noA, afterReset, jumped }));
  // off and on again with a reset that says how the origin moved: the frame follows it and stays (asking to
  // calibrate after every wake was worse), and the marks are shown to check by eye
  const F5 = [0.2, 0, 0.3, 1.2];
  await H.evaluate(F => { const X = window.__xr; X.visibility('hidden'); X.floorReset(F, 0.1); X.visibility('visible'); }, F5);
  await frames(H, 300);
  const woke = await H.evaluate(() => ({ state: HOST.room.state, frame: HOST.room.frame }));
  await frames(H, 5200);
  const woke2 = await H.evaluate(() => ({ state: HOST.room.state, last: window.__collabLog.filter(e => e.ev === 'marks unanswered').slice(-1)[0] || null }));
  const F5H = ownPose(H, F5), fa5 = unapply(F5H, markA), fb5 = unapply(F5H, markB), cx5 = unit([fb5[0] - fa5[0], 0, fb5[2] - fa5[2]]);
  check('without anchors, off and on again: the frame follows the reset and is kept (no new calibration asked)', woke.state === 'marks' && !!woke.frame &&
    near([woke.frame.o[0], woke.frame.o[2]], [fa5[0], fa5[2]], 3e-3) && near(woke.frame.x, cx5, 3e-3) && woke2.state === 'marks' && !!woke2.last && woke2.last.reset === true,
    JSON.stringify({ woke, woke2, want: [fa5, cx5] }));
  await H.evaluate(() => window.__xr.end());

  // a full store of saved anchors (one Quest 3 refused every handle: "Maximum number of anchors reached!"): the
  // leftovers nobody knows are deleted and the handles asked again; when the store cannot be freed the marks hold
  // for the session and the panel says a restart will ask to calibrate
  const fullStore = async stuck => {
    await H.evaluate(() => HOST.room.places({ reset: true }));   // (no calibration kept: v130's places, none; none of their anchors deleted)
    await xrInstall(H, Object.assign({}, xrOpts, { features: ['local-floor', 'anchors'], cap: 8 }));
    await H.evaluate(stuck => { window.__xr.stuck = stuck; window.__xr.begin(); }, stuck);
    await frames(H, 300);
    await H.evaluate(() => { const X = window.__xr; for (let i = 0; X.handles.size < 8; i++) X.handles.set('junk-' + i, new THREE.Matrix4()); window.__collabLog.push({ ev: 'test full' }); });
    await recal();
    for (let k = 0; k < 8 && !(await H.evaluate(() => window.__collabLog.some(e => e.ev === 'handles again'))); k++) await frames(H, 250);
    const r = await H.evaluate(() => {
      const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf('test full'), after = L.slice(i + 1), S = HOST.room.internals().saved;
      return { made: after.find(e => e.ev === 'anchors made') || null, tidied: after.find(e => e.ev === 'anchors tidied') || null, again: after.find(e => e.ev === 'handles again') || null,
        saved: S ? S.anchors.length : -1, junk: [...window.__xr.handles.keys()].filter(u => /^junk/.test(u)).length, full: HOST.room.internals().full, state: HOST.room.state };
    });
    await H.evaluate(() => window.__xr.end());
    return r;
  };
  const fs1 = await fullStore(false), fs2 = await fullStore(true);
  check('a full anchor store: leftovers deleted, the handles asked again and saved', !!fs1.made && /Maximum number of anchors/.test((fs1.made.err || [])[0] || '') &&
    !!fs1.tidied && fs1.tidied.deleted >= 1 && !!fs1.again && fs1.again.saved && fs1.saved === 2 && !fs1.junk && !fs1.full && fs1.state === 'marks', JSON.stringify(fs1));
  check('a full anchor store that cannot be freed: the marks hold for the session, and the panel says so', !!fs2.again && !fs2.again.saved && fs2.full &&
    fs2.saved === 0 && fs2.state === 'marks' && !!fs2.tidied && fs2.tidied.failed.length > 0, JSON.stringify(fs2));

  // ------------------------------------------ a VR headset elsewhere --
  await xrInstall(H, Object.assign({}, xrOpts, { mode: 'immersive-vr', head: [0.3, 1.7, -0.2, 0.6] }));
  await H.evaluate(() => { HOST.collab.menuIdle(400); window.__xr.begin(); });   // (closing by itself soon: but not while it asks)
  await frames(H, 300);
  const own = await H.evaluate(() => ({ frame: HOST.room.frame, src: HOST.room.src, here: HOST.collab.members.find(m => m.id === HOST.collab.id).here }));
  const oh = unapply(ownPose(H, FLOOR), [0.3, 1.7, -0.2]);
  check('VR elsewhere: its own floor, centred where it stands, facing its way', own.src === 'own' && !own.here && near(own.frame.o, [oh[0], 0, oh[2]], 1e-4) &&
    near(own.frame.x, rot(0.6 - ownPose(H, FLOOR)[3], [1, 0, 0]), 1e-4), JSON.stringify(own));
  // in VR the shell's panel asks once per room whether you are in the room with the others; the answer is kept
  const regionIds = () => H.evaluate(() => HOST.collab.menuIds());
  const pressRegion = id => H.evaluate(id => { const r = HOST.collab.menuFind(id); if (r) r.fn(); return !!r; }, id);
  await frames(H, 900);   // (longer than it waits unused: the question keeps it open, on Circles)
  const asked = (await regionIds()).includes('ask:in') && await H.evaluate(() => HOST.collab.menu && HOST.collab.menuTab() === 'circles' && (window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] || {}).title === 'One question');
  await H.evaluate(() => HOST.collab.menuIdle(20000));
  await pressRegion('ask:in');
  await frames(H, 300);
  const inRoom = await H.evaluate(() => [HOST.collab.internals().hereSet, HOST.room.src, HOST.room.state]);
  await frames(H, 100);
  const sayAway = (await regionIds()).includes('here') && await pressRegion('here');
  await frames(H, 300);
  const away = await H.evaluate(c => [HOST.collab.internals().hereSet, HOST.room.src, JSON.parse(localStorage.getItem('collabHere') || '{}')[c]], code);
  await H.evaluate(() => window.__xr.end());
  await xrInstall(H, Object.assign({}, xrOpts, { mode: 'immersive-vr', head: [0.3, 1.7, -0.2, 0.6] }));
  await H.evaluate(() => window.__xr.begin());
  await frames(H, 300);
  const shut = await H.evaluate(() => !HOST.collab.menu);   // (asked already: the menu stays closed)
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 150);
  const again = !shut || (await regionIds()).some(id => id.startsWith('ask:'));
  check('VR: the panel asks once whether you are in the room with the others (opened by itself on Circles, kept open until answered; In this room: aligned with them; Say I am elsewhere: your own floor; kept for the room)',
    asked && inRoom[0] === true && inRoom[1] !== 'own' && sayAway && away[0] === false && away[1] === 'own' && away[2] === false && !again,
    JSON.stringify({ asked, inRoom, sayAway, away, again }));
  // Exit (leaving VR or AR) is inside the headset's menu, and not on the story panel; closed, only the clock shows
  await H.evaluate(() => HOST.collab.panelOpen(false));
  await frames(H, 200);
  const exitClosed = await H.evaluate(() => { const O = HOST.collab.overlay(); return !O.panelG.visible && !O.panel.regions.some(x => x.id === 'exit'); });
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 200);
  const exitT = await H.evaluate(() => {
    const s = HOST.session, e0 = s.end, r = HOST.collab.menuFind('exit');
    let n = 0; s.end = () => { n++; };
    if (r) r.fn();
    if (e0) s.end = e0; else delete s.end;
    return { found: !!r, ended: n, story: HOST.cur.peek("XR.main.regions.some(r => r.id === 'exit')") };
  });
  await H.evaluate(() => HOST.collab.panelOpen(false));
  check('Exit is inside the headset\'s menu (not on the closed clock) and ends the session; the story panel has none', exitClosed && exitT.found && exitT.ended === 1 && exitT.story === false,
    JSON.stringify(Object.assign({ exitClosed }, exitT)));
  // the Stories screen's settings in the menu's Settings tab (v109): Sound (this device's mute, off by default), Anchor
  // (in a room it can be turned off, not on: greyed while off) and Repeat (each press the next: off, all, one)
  await H.evaluate(() => HOST.collab.panelOpen(true));
  await frames(H, 100);
  const setT = await H.evaluate(() => {
    const m0 = HOST.audio.muted, a0 = HOST.anchor.on, r0 = HOST.repeat;
    HOST.anchor.set(true);   // (in a room a greyed button, Anchor off, has no region: on first, to be found)
    const ids = HOST.collab.menuIds(), find = id => HOST.collab.menuFind(id), tap = id => { const r = find(id); if (r && r.fn) r.fn(); return !!(r && r.fn); };
    const out = { ids: ['set:sound', 'set:anchor', 'set:repeat'].filter(i => ids.includes(i)).join(), tab: (find('set:sound'), HOST.collab.menuTab()) };
    out.sound = [m0, tap('set:sound'), HOST.audio.muted, tap('set:sound'), HOST.audio.muted].join();
    out.anchor = [tap('set:anchor'), HOST.anchor.on, !!find('set:anchor')].join();   // (off now: greyed in a room)
    HOST.setRepeat('off');
    out.repeat = [1, 2, 3].map(() => (tap('set:repeat'), HOST.repeat)).join();
    HOST.setRepeat(r0); HOST.anchor.set(a0); if (HOST.audio.muted !== m0) HOST.audio.mute(m0);
    HOST.collab.panelOpen(false);
    return out;
  });
  check('the headset\'s menu has Sound, Anchor and Repeat under Settings: Sound turns the mute off and on, Anchor turns off (in a room not on), Repeat goes off, all, one, off',
    setT.ids === 'set:sound,set:anchor,set:repeat' && setT.tab === 'settings' && setT.sound === [setT.sound.split(',')[0], 'true', String(setT.sound.split(',')[0] !== 'true'), 'true', setT.sound.split(',')[0]].join() &&
    setT.anchor === 'true,false,false' && setT.repeat === 'all,one,off', JSON.stringify(setT));

  // ------------------------------------------- a fresh shared space --
  // Fresh shared space (two presses): every page in the room moves to the app under s/<n>/ (a new page address, so
  // Quest Browser gives the headsets a new shared space) and joins the room again there; a headset arriving there is
  // told to start one headset first; a page opened at the old address later is moved too, and the log has the
  // whole address. In a room of its own, so the other pages stay where they are
  const Fp1 = await open('');
  await Fp1.evaluate(() => HOST.collab.detect());   // (the relay found first, as for Fp4 below)
  await Fp1.evaluate(() => HOST.collab.create());
  await until(Fp1, () => !!HOST.collab.code && HOST.collab.status === 'open', null, 8000);
  const fcode = await Fp1.evaluate(() => HOST.collab.code);
  const Fp2 = await open('#s=' + fcode);
  await until(Fp2, c => HOST.collab.code === c && HOST.collab.status === 'open' && HOST.collab.members.length === 2 && HOST.collab.internals().served === true, fcode, 8000);   // (Fresh needs to know the relay serves the page)
  const fVia = await Promise.all([Fp1, Fp2].map(P => P.evaluate(() => HOST.collab.via)));   // (for the report: Fresh needs the relay)
  const fOnce = await Fp2.evaluate(() => { HOST.collab.freshSpace(); return HOST.collab.val('sg'); });   // armed only
  await Fp2.evaluate(() => HOST.collab.freshSpace());
  const fMoved = await Promise.all([Fp1, Fp2].map(P => P.waitForURL(/\/s\/1\/(index\.html)?#/, { timeout: 15000 }).then(() => true, () => false)));
  const fBack = await Promise.all([Fp1, Fp2].map(P => P.waitForFunction(c => typeof HOST !== 'undefined' && HOST.collab && HOST.collab.code === c && HOST.collab.status === 'open' &&
    HOST.collab.internals().served === true, fcode, { timeout: 20000, polling: 100 }).then(() => true, () => false)));
  const fFin = await Fp1.evaluate(() => ({ gen: HOST.collab.gen, path: location.pathname, relay: HOST.collab.relay, note: HOST.collab.internals().note, story: HOST.curKey }));
  check('fresh shared space: two presses move every page in the room to the app under s/1/, where they join the room again (the relay still at the root)',
    !fOnce && fMoved.every(Boolean) && fBack.every(Boolean) && fFin.gen === 1 && /\/s\/1\/$/.test(fFin.path) && !/\/s\//.test(fFin.relay) && /fresh shared space/.test(fFin.note || ''),
    JSON.stringify({ fVia, fOnce, fMoved, fBack, fFin }));
  await Fp2.evaluate(() => HOST.start('airports'));
  await ready(Fp2, 'airports');
  await xrInstall(Fp2, Object.assign({}, xrOpts, { sharedId: 'U9', shared: SHARED }));
  await Fp2.evaluate(() => { HOST.landingVR = true; window.__xr.begin(); });   // (as Enter VR on the start screen)
  await frames(Fp2, 1200);
  // (the room's frame comes through the shared space first: on a loaded machine the menu opens a few seconds in)
  await until(Fp2, () => { window.__xr.step(); return HOST.collab.menu; }, null, 8000);
  const fXr = await Fp2.evaluate(() => { const L = window.__collabLog, s = L.filter(e => e.ev === 'session').pop() || {};
    return { told: L.some(e => e.ev === 'notice' && e.title === 'A fresh shared space'), page: s.page, sg: s.sg, search: s.search }; });
  // this room has no stations yet: entered from the start screen, the headset shows no Stories screen and no story, only
  // the menu, opened by itself (Arrange all in it); leaving the room brings the Stories screen back (as for a new
  // wearer), and joining one closes it again
  const fEmpty = await Fp2.evaluate(async c => {
    const X = window.__xr, P = s => HOST.cur.peek(s), steps = async n => { for (let k = 0; k < n; k++) { X.step(); await new Promise(r => setTimeout(r, 20)); } };
    const shown = () => { P('xrUpdate(APP.mode === "story" ? storyState(storyT(APP.t)) : exploreStep(0))'); return { stories: P('XR.stories'), world: P('GL.world.visible'), main: P('XR.main.mesh.visible'), land: !!(HOST.home.parts().land[0] && HOST.home.parts().land[0].mesh.visible) }; };   // (v270: the shell's hosted cards)
    const out = { menu: HOST.collab.menu, by: (window.__collabLog.filter(e => e.ev === 'menu').pop() || {}).by, arrange: !!HOST.collab.menuFind('arrange'),
      in: shown() };
    HOST.collab.leave(); await steps(4);
    out.left = Object.assign(shown(), { inStory: P('XR.inStory') });
    HOST.collab.join(c); await steps(4);
    out.joined = shown();
    return out;
  }, fcode);
  check('an empty room in a headset (entered from the start screen): no Stories screen and no story, only the menu, opened by itself with Arrange all; leaving the room brings the Stories screen back, joining one closes it',
    fEmpty.menu && fEmpty.by === 'empty' && fEmpty.arrange && !fEmpty.in.stories && !fEmpty.in.world && !fEmpty.in.main && !fEmpty.in.land &&
    fEmpty.left.stories && !fEmpty.left.inStory && fEmpty.left.land && !fEmpty.left.main && !fEmpty.joined.stories && !fEmpty.joined.land && !fEmpty.joined.world, JSON.stringify(fEmpty));
  await Fp2.evaluate(() => window.__xr.end());
  const Fp3 = await open('?probe=1#s=' + fcode);
  const fp3 = await Fp3.waitForURL(/\/s\/1\/\?probe=1#/, { timeout: 15000 }).then(() => true, () => false);
  // (a page loaded afresh and joining: up to a minute on a loaded machine, as the other pages here)
  const f3In = fp3 && await Fp3.waitForFunction(c => typeof HOST !== 'undefined' && HOST.collab && HOST.collab.code === c && HOST.collab.status === 'open', fcode, { timeout: 60000, polling: 100 }).then(() => true, () => false);
  const f3 = f3In ? null : await Fp3.evaluate(() => typeof HOST === 'undefined' || !HOST.collab ? 'no HOST' : { code: HOST.collab.code, status: HOST.collab.status, via: HOST.collab.via, href: location.href }).catch(e => String(e));
  check('fresh shared space: a headset there is told to start one headset first, its log has the whole address; a page opened at the old address is moved too (its query kept)',
    fXr.told && /\/s\/1\/$/.test(fXr.page || '') && fXr.sg === 1 && fXr.search === '' && fp3 && f3In, JSON.stringify({ fXr, fp3, f3In, f3 }));
  // a page at a fresh address in a room with no generation (a relay restarted, a link to a new room) stays there and
  // gives the room its generation, instead of going back to the old address
  const Fp4 = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  Fp4.on('pageerror', e => errors.push(e.stack || e.message));
  await Fp4.goto(base() + 's/1/index.html', { timeout: 90000 });
  await Fp4.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });   // (as open(): a busy machine loads slowly)
  // (the relay found first: on a busy machine the page's first question can wait behind its files for more than the 5 s
  // a room's start waits for it, and the room then starts peer to peer, where no generation is given)
  await Fp4.evaluate(() => HOST.collab.detect());
  await Fp4.evaluate(() => HOST.collab.create());
  // (generous: a fresh page on a busy machine first finds the relay, then makes the room)
  const f4 = await until(Fp4, () => !!HOST.collab.code && HOST.collab.status === 'open' && !!HOST.collab.val('sg'), null, 30000);
  await sleep(1500);
  const f4s = await Fp4.evaluate(() => ({ path: location.pathname, sg: HOST.collab.val('sg'), gen: HOST.collab.gen, code: HOST.collab.code, status: HOST.collab.status,
    via: HOST.collab.via, log: window.__collabLog.slice(-14).map(e => e.ev + (e.keys ? ' ' + e.keys : '') + (e.served !== undefined ? ' ' + e.served : '') + (e.via ? ' ' + e.via : '')).join(', ') }));
  check('fresh shared space: a page at s/1/ in a room with no generation stays there and gives the room generation 1',
    f4 && /\/s\/1\/$/.test(f4s.path) && f4s.gen === 1 && !!f4s.sg && f4s.sg.n === 1, JSON.stringify({ f4, f4s }));
  await Promise.all([Fp1, Fp2, Fp3, Fp4].map(P => P.context().close()));

  // ------------------------------------------- a room on this device --
  // no relay known (a copy on a plain web host) and peer to peer off: a room still works on the page alone, kept in its storage
  const lctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  await lctx.route('**/api/**', r => r.abort());   // this host answers no relay calls
  const Lp = await lctx.newPage();
  Lp.on('pageerror', e => errors.push(e.stack || e.message));
  Lp.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  const lopen = async () => { await Lp.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 }); };
  // (peer to peer off: the room on this device; the link turns this device's own effects off and its narration on, neither its default, before it joins)
  await Lp.goto(base() + 'index.html#s=LCL&peer=off&sfx=off&voice=on', { timeout: 90000 }); await lopen();
  const lj = await until(Lp, () => HOST.collab.code === 'LCL' && HOST.collab.local && HOST.collab.status === 'open', null, 8000);
  check('no relay known, peer to peer off: a link opens its room on this device', lj, JSON.stringify(await Lp.evaluate(() => [HOST.collab.code, HOST.collab.local, HOST.collab.status, HOST.collab.relay])));
  // a device that turned its effects off and its narration on keeps them so in a room that never wrote them, and saves them on nowhere;
  // another setting written meanwhile leaves them out of the room's key (it must not hand this device's own to everyone)
  await Lp.evaluate(() => HOST.xr.setSubsDefault(true));
  const lown = await until(Lp, () => { const v = HOST.collab.val('look'); return !!v && v.subs === true && !('sfx' in v) && !('voice' in v) && !HOST.xr.sfx() && HOST.xr.voice() &&
    !HOST.sfx.on() && localStorage.getItem('sfxOn') === 'off' && localStorage.getItem('narrationOn2') === 'on'; }, null, 10000);   // (10 s at most, not 3: a busy machine)
  check('a room on this device: a device that turned its effects off and its narration on keeps them so in a room that never wrote them (another setting written leaves them out)', lown,
    JSON.stringify(await Lp.evaluate(() => [HOST.collab.val('look'), HOST.xr.sfx(), HOST.xr.voice(), HOST.sfx.on(), localStorage.getItem('sfxOn'), localStorage.getItem('narrationOn2')])));
  await Lp.evaluate(() => { HOST.collab.arrange({ x: 0, z: 0, yaw: 0 }); });
  await until(Lp, () => HOST.collab.stations().length === HOST.list.length && !HOST.collab.internals().pending.size, null, 10000);
  const lsid = await stationOf(Lp, OTHER_STORY);
  await Lp.evaluate(id => { HOST.collab.move(id, { x: 0.5, z: -3, yaw: 0.2 }); HOST.collab.lock(true); }, lsid);
  check('a room on this device: Arrange all, moving a station and the lock work alone', await until(Lp, () => HOST.collab.stations().length === HOST.list.length && HOST.collab.locked &&
    !HOST.collab.internals().pending.size, null, 10000), JSON.stringify(await Lp.evaluate(() => [HOST.collab.stations().length, HOST.list.length, HOST.collab.locked, HOST.collab.internals().pending.size])));
  // the headsets' settings in a room on this device: the room's too (with the layout locked), and kept with it
  await Lp.evaluate(() => { HOST.xr.setLabels('hidden'); HOST.xr.setCards('face'); HOST.xr.setFree(false); HOST.xr.setSubsDefault(true); HOST.sfx.set(false); HOST.xr.setVoiceAll(false); });
  const lookL = () => { const L = HOST.collab.look(); return !!L && L.labels === 'hidden' && L.cards === 'face' && L.free === false && L.subs === true && L.sfx === false && L.voice === false; };
  const llook = await until(Lp, `(${lookL})() && !HOST.collab.internals().pending.size`, null, 10000);   // (10 s at most, not 3: a busy machine)
  // (kept at most 0.4 s after a change: wait until this device's copy of the room, localStorage collabRoom.LCL, holds the
  // settings, not a fixed 700 ms, which a page whose timers ran late on a busy machine could miss: red once on v223)
  const lsaved = await until(Lp, () => { try { const r = JSON.parse(localStorage.getItem('collabRoom.LCL') || 'null'), L = r && r.keys && r.keys.look && r.keys.look.v;
    return !!L && L.labels === 'hidden' && L.cards === 'face' && L.free === false && L.subs === true && L.sfx === false && L.voice === false; } catch (e) { return false; } }, null, 5000);
  await Lp.reload({ timeout: 90000 }); await lopen();
  const lk = await until(Lp, id => HOST.collab.code === 'LCL' && HOST.collab.local && HOST.collab.stations().length === HOST.list.length && HOST.collab.locked &&
    HOST.collab.station(id) && HOST.collab.station(id).z === -3 && HOST.collab.kept().some(r => r.code === 'LCL' && r.stations === HOST.list.length), lsid, 8000);
  check('a room on this device: kept across a reload (stations, places, the lock)', lk, JSON.stringify(await Lp.evaluate(() => [HOST.collab.code, HOST.collab.local, HOST.collab.stations().length, HOST.collab.locked, HOST.collab.kept()])));
  const llook2 = await until(Lp, `HOST.collab.code === 'LCL' && (${lookL})() && HOST.xr.labels() === 'hidden' && HOST.xr.cards() === 'face' && !HOST.xr.free() && HOST.xr.subs() && !HOST.sfx.on() && !HOST.xr.voice()`, null, 8000);
  check('a room on this device: the headsets\' settings and the sound switches are the room\'s (set with the layout locked) and kept across a reload', llook && lsaved && llook2,
    JSON.stringify({ llook, lsaved, llook2, now: await Lp.evaluate(() => [HOST.collab.look(), HOST.xr.labels(), HOST.xr.cards(), HOST.xr.free(), HOST.xr.subs(), HOST.sfx.on(), HOST.xr.voice()]) }));
  await Lp.evaluate(() => { HOST.collab.lock(false); HOST.xr.setLabels('face'); HOST.xr.setCards('fixed'); HOST.xr.setFree(true); HOST.xr.setSubsDefault(false); HOST.sfx.set(true); HOST.xr.setVoiceAll(true); });
  await ready(Lp, 'airports');
  // a headset alone (no shared space): the stations stand on its floor; the panel has Re-align, not the question
  // whether it is in the room with the others; walking up to a station plays its story there
  await xrInstall(Lp, Object.assign({}, xrOpts, { mode: 'immersive-vr', features: ['local-floor', 'anchors'] }));
  await Lp.evaluate(() => window.__xr.begin());
  await frames(Lp, 400);
  const lf = await Lp.evaluate(() => ({ src: HOST.room.src, aligned: HOST.room.aligned, o: HOST.room.frame && HOST.room.frame.o, ids: HOST.collab.menuIds() }));
  check('a room on this device, in a headset: the stations stand on its floor, and the panel offers Re-align (no question about the others)',
    lf.src === 'floor' && lf.aligned && near(lf.o, [0, 0, 0], 1e-6), JSON.stringify(lf));
  await Lp.evaluate(() => HOST.collab.panelOpen(true));
  await frames(Lp, 100);
  const lids = await Lp.evaluate(() => HOST.collab.menuIds());
  // (the menu at its tallest, a room on this headset with a three-line note: You and its colours still on it)
  const lfit = await Lp.evaluate(() => {
    const X = window.__xr, C = HOST.collab.internals(), S = HOST.collab.overlay().panel, keep = C.note;
    const fits = () => { const c = S.regions.find(x => x.id === 'col:7'); return !!c && c.y + c.h <= S.vis && S.vis <= S.h; };
    // (open, on its tallest tab, drawn: frames until its last colour row is there, 40 at most; two frames, as before, could
    // read a menu closed meanwhile or not drawn yet on a busy machine: red now and then, 264 px shown)
    if (!HOST.collab.menu) HOST.collab.panelOpen(true);
    HOST.collab.menuTab('circles'); S.sig = '';
    for (let k = 0; k < 40 && !S.regions.some(x => x.id === 'col:7'); k++) X.step();
    X.step();
    const plain = fits();
    C.note = 'A note three lines long: the relay could not be reached, so this room stays on this headset until one answers, and nobody else can join it yet.';
    S.sig = ''; X.step(); X.step();
    const out = { plain, tall: fits(), vis: S.vis, h: S.h, open: HOST.collab.menu, tab: HOST.collab.menuTab(), drawn: S.regions.map(r => r.id).join(), shown: HOST.collab.overlay().panelG.visible };
    // (a draw outside the frame, which would show an error the frame's own draw keeps to itself)
    if (!out.plain || !out.tall) { try { HOST.collab.menuFind('col:7'); out.err = ''; } catch (e) { out.err = String((e && e.stack) || e).slice(0, 500); } }
    C.note = keep; S.sig = ''; X.step();
    return out;
  });
  const lfits = lfit.plain && lfit.tall;
  const lre = lfits && lids.includes('realign') && !lids.includes('here') && !lids.some(id => id.startsWith('ask:')) &&
    await Lp.evaluate(() => { HOST.collab.menuFind('realign').fn(); return !!HOST.room.internals().again; });
  await frames(Lp, 200);
  const lre2 = await Lp.evaluate(() => ({ again: HOST.room.internals().again, src: HOST.room.src, note: window.__collabLog.filter(e => e.ev === 'notice').slice(-1)[0] }));
  check('a room on this device: Re-align with nothing to line up with keeps the stations where they are (the menu fits, also with a long note)', lre && !lre2.again && lre2.src === 'floor' &&
    lre2.note && lre2.note.title === 'Nothing to re-align to', JSON.stringify({ lids, lfit, lre, lre2 }));
  const ROOM0 = ROOM;
  setRoom(ownPose(Lp, FLOOR));   // this headset's room is its floor (where it has it: its spot)
  // (a station of this room: Arrange all made one for each story of the main set, so not HEADSET_STORY, the flock, an
  // Experiment, which v226 and before walked to here: no station, headAt(undefined) threw and ended the whole main run)
  const lS = await Lp.evaluate(id => HOST.collab.station(id), lsid);
  const lw = !!lS && await walk(Lp, lS, OTHER_STORY, 0.2);
  const lrig = await rigOf(Lp), lwant = rigAt(lS, ownPose(Lp, LOCAL));
  setRoom(ROOM0);
  check('a room on this device, in a headset: a second at a station plays its story there', lw && near(lrig.slice(0, 3), lwant.slice(0, 3), 1e-4), `rig ${fmt(lrig)}, want ${fmt(lwant)}`);
  // a relay entered later: the room goes there (made from this device's copy), and others can join it; the headset
  // keeps its placement and is not asked whether it is with the others
  await lctx.unroute('**/api/**');
  await Lp.evaluate(u => HOST.collab.setRelay(u), base().replace(/^http/, 'ws'));
  const lback = await until(Lp, () => { window.__xr.step(); return !HOST.collab.local && HOST.collab.status === 'open'; }, null, 10000);
  await frames(Lp, 400);
  const lkeep = await Lp.evaluate(() => ({ src: HOST.room.src, o: HOST.room.frame && HOST.room.frame.o, ask: HOST.collab.menuIds().some(i => i.startsWith('ask:')), here: HOST.collab.internals().hereSet }));
  check('moving to the relay, the headset keeps its placement (no question about the others)', lkeep.src === 'floor' && near(lkeep.o || [9, 9, 9], [0, 0, 0], 1e-6) && !lkeep.ask && lkeep.here === true, JSON.stringify(lkeep));
  await Lp.evaluate(() => window.__xr.end());
  const linfo = lback ? await until(Lp, () => !HOST.collab.internals().pending.size, null, 5000) && await roomInfo('LCL') : null;
  const ist = linfo ? Object.keys(linfo.keys).filter(k => /^st\.[\w-]+$/.test(k)).length : 0, lst = await Lp.evaluate(() => HOST.list.length);
  // (its stations: Arrange all's, one for each story of the main set; not NST, the main room's, which counts the
  // Experiments added there by hand as well)
  check('a room on this device goes to a relay once one answers, with its stations', lback && ist === lst && linfo.keys['st.' + lsid].v.z === -3, JSON.stringify({ lback, ist, lst }));
  const Lo = await open('#s=LCL');
  check('and another device joins it there', await st7(Lo));
  await Lo.context().close();
  await lctx.close();
  // a relay that cannot be reached as the room is joined, peer to peer off: the room goes on, on this device
  const uctx = await browser.newContext({ viewport: { width: 640, height: 400 } });
  const Up = await uctx.newPage();
  Up.on('pageerror', e => errors.push(e.stack || e.message));
  await Up.goto(base() + 'index.html#s=QQQ&relay=' + encodeURIComponent('ws://127.0.0.1:9') + '&peer=off', { timeout: 90000 });
  await Up.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
  check('a relay that cannot be reached, peer to peer off: the room opens on this device instead', await until(Up, () => HOST.collab.code === 'QQQ' && HOST.collab.local && HOST.collab.status === 'open', null, 10000),
    JSON.stringify(await Up.evaluate(() => [HOST.collab.code, HOST.collab.local, HOST.collab.status, window.__collabLog.filter(e => /local|close|join/.test(e.ev)).slice(-5)])));
  await uctx.close();

  // ------------------------------------------------------ pictures --
  if (shots) {
    fs.mkdirSync(shots, { recursive: true });
    // another person in VR (page C), standing at the room's middle and pointing at H
    const Sf = S1;
    await xrInstall(C, Object.assign({}, xrOpts, { mode: 'immersive-vr', head: [0.3, 1.7, -0.2, 0.6] }));
    await C.evaluate(() => { HOST.collab.me({ name: 'Grace', color: '#ff5ad9' }); window.__xr.begin(); });
    await frames(C, 300);
    // both in their own frames (made from the same spot): room coordinates agree. (Grace stands at no circle: H draws her
    // with People: everyone, as for debugging; at its circle it would draw only the people there)
    await H.evaluate(() => { HOST.collab.me({ name: 'Ada', color: '#3ee08f' }); HOST.collab.seeAll(true); });
    await goRoom(H, Sf.x, 1.6, Sf.z, Sf.yaw);
    await frames(H, 1300);
    await ready(H, HEADSET_STORY, 40000);
    await goRoom(C, 0.4, 1.65, -0.3, Math.atan2(-(Sf.x - 0.4), -(Sf.z + 0.3)));
    await C.evaluate(([x, z]) => {
      const X = window.__xr, R = HOST.room.internals(), L = X.W.local;
      const o = new THREE.Vector3(0.6, 1.3, -0.4).applyMatrix4(R.m).applyMatrix4(L), t = new THREE.Vector3(x, 0, z).applyMatrix4(R.m).applyMatrix4(L);
      X.ctrl(0, o.toArray(), t.sub(o).normalize().toArray());
    }, [Sf.x * 0.5 + 1.2, Sf.z * 0.5 - 1.2]);   // pointing at the floor, off to the side (seen from H)
    await frames(C, 600);
    await frames(H, 400);
    const view = (file, yawRoom, pitch, size) => headView(H, path.join(shots, file), yawRoom, pitch, size);
    const face = Math.atan2(-(0.4 - Sf.x), -(-0.3 - Sf.z));
    await view('headset-people.png', face, -0.12);
    await H.evaluate(() => HOST.collab.panelOpen(true));
    await frames(H, 200);
    await view('headset-panels.png', Sf.yaw + 0.85, -0.18);
    // the menu floating in front of you, on its Settings tab and then its Story tab (the story's own panels on it)
    await H.evaluate(() => { HOST.collab.panelOpen(false); HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); });
    await frames(H, 300);
    await view('headset-menu.png', Sf.yaw, -0.13);
    await H.evaluate(() => HOST.collab.menuTab('story'));
    await frames(H, 300);
    await view('headset-story-tab.png', Sf.yaw, -0.13);
    // Sound check in the menu
    await H.evaluate(() => { const r = HOST.collab.menuFind('sound'); if (r) r.fn(); });
    await frames(H, 300);
    await view('headset-sound.png', Sf.yaw, -0.13);
    await H.evaluate(() => HOST.collab.panelOpen(false));
    await H.evaluate(() => { const c = HOST.cur.peek('XR.ctrls')[1]; c.g.visible = false; c.src = null; window.__xr.session.inputSources.length = 0; });
    // stepped out of the station's circle, facing the stations: still in its story (the scene and its panel where the
    // station has them), the others as icons only, the other person, and the menu's clock beside the story panel
    const sp = await awaySpot(H, Sf);
    if (sp) {
      const toward = Math.atan2(-(Sf.x - sp[0]), -(Sf.z - sp[1]));
      await goRoom(H, sp[0], 1.6, sp[1], toward);
      await frames(H, 800);
      await view('headset-away.png', toward, -0.08);
    }
    // the stations' icons over their rings, from 3.8 m behind the first row and from near its left end, along it, seen by
    // C (in VR, in no circle yet: everything shows; in a circle only the rings would)
    await H.evaluate(() => HOST.collab.seeAll(false));
    await C.evaluate(() => window.__xr.ctrl(0, null));
    await goRoom(C, 0, 1.6, 2.6, 0);
    await frames(C, 800);
    await headView(C, path.join(shots, 'headset-icons.png'), 0, 0.05, [1280, 800]);
    await goRoom(C, -4.8, 1.6, 0.6, -0.67);
    await frames(C, 800);
    await headView(C, path.join(shots, 'headset-icons-near.png'), -0.67, 0.1, [1280, 800]);
    // the page's dialog with the room map, on a desktop and on a phone
    await A.setViewportSize({ width: 1000, height: 760 });
    const alive = Promise.all([frames(H, 3500), frames(C, 3500)]);   // the two headsets keep sending where they are
    await sleep(1200);
    await A.evaluate(() => HOST.collab.dialog(true));
    await sleep(900);
    await A.screenshot({ path: path.join(shots, 'dialog-desktop.png') });
    await alive;
    const P = await open('#s=' + code, { width: 390, height: 844 });
    await st7(P, NST);
    await P.evaluate(() => HOST.collab.dialog(true));
    await sleep(900);
    await P.screenshot({ path: path.join(shots, 'dialog-phone.png') });
    await P.evaluate(() => document.querySelector('#shared .box').scrollTo(0, 420));
    await sleep(300);
    await P.screenshot({ path: path.join(shots, 'dialog-phone-2.png') });
    console.log('pictures in ' + shots);
  }
  // (its pages closed: left open, as before, they went on drawing in software through every round after it, and two runs
  // of 27 November lost the browser itself a few rounds later)
  for (const p of [A, B, C, H]) await p.context().close().catch(() => {});
});
