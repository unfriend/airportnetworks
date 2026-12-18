// --studio only the studio in a room (studioRound, also in the main run: relays of its own on free ports, with --scenes
// on a temporary copy of tools/studio/test/scenes; three pages and a pretend headset at a studio station: Studio here, a
// scene picked for all, two edits at once both kept, the headset's trigger cube, Save from the headset (.history/), a file
// added to the folder in the Add lists, the story's lock, Convert to GLB switching every page, a texture added from a
// card, a ball made on a page saved lighter (Fewer triangles) and given a picture from the headset (Change texture, saved
// there), a sound following the dancer's head on every device and in the saved layout, a long sound streamed, the
// relay's /upload and the Upload pane sorting the test originals into models/, sounds/ and originals/; then a relay with
// COLLAB_TOKEN: nothing without the password, everything with it, the password written nowhere; then the scenes in R2
// (--scenes r2) against the stand-in S3 on another free port: files by signed links, Save, Convert to GLB and
// the Upload pane straight into the bucket, the pretend headset, the password nowhere; with --shots studio-*.png);
import path from 'path';
import fs from 'fs';
import os from 'os';
import { angle, browser, check, def, dist, errors, fromRoot, ready, relayOff, relayOn, root, shots, sleep, until } from './head.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, headView, xrInstall } from './kit.mjs';

// ---- the studio in a room (--studio runs only this; also in the main run): a relay of its own (on a free port) that
// serves the app and, with --scenes, a temporary copy of tools/studio/test/scenes and a second scene (so none is picked by
// itself: a station picks a scene only when the listing has exactly one); three pages and a pretend headset at a studio
// station. The headset menu's Studio here puts the circle at its feet; the scene picked on one page reaches all; an
// object moved by the arrows on one page and a cube added on another at once both kept; the headset inside the cube sees
// the figure (and not the box) while a page walking outside it does not; a cube that starts something (Bob on the box, v136)
// plays it for the headset that walks into it alone, its record everywhere and nothing else sent; Save from the headset's panel writes layout.json
// (the old one in .history/, a second save a second), every page then saved by its name; a file copied into the scene's
// folder appears in the Add lists within a few seconds; the station's story locked refuses a page's edits and the
// headset's grip; Convert to GLB on a page writes models/figure.glb and every page's and the headset's figure switches to
// it where it stands (corners within 1 mm), the FBX under Originals; a sound made on a page to follow the rig scene's
// dancer's head (her model copied in): every page and the headset take it, each sound where its own dancer's head bone
// puts it at one scene clock (within 1 cm), and the saved layout.json carries on, bone and o; a cut-out made on a page on
// the box taken by every page and the headset (its corners within 1 cm, cutting there), and the saved layout.json carrying
// it under cuts; a group made on a page (the box, the figure, Tone and Doorway) and turned and sized there, taken by every
// page and the headset (each member within 1 cm), a Faces setting from another page reaching every device's materials, and
// the saved layout.json carrying groups and faces; a tint and a brightness set on a page (v125) reaching every device's
// record and the box's own materials, and saved; a shape that hides things and an empty with a sound following it made on a
// page, the shape locked and the scene's other circles hidden on another, reaching every page and the headset (the lock
// refusing a third page's card, the headset told to hide the other circles there) and saved in layout.json (v119); motions
// (v120: a wobble and an orbit set on two pages drawn in the same phase on every page and the headset at one held room time,
// saved in layout.json); a recorded path (v120: the headset records the box's movement with a grip; every page takes the
// path and, with the headset, draws the box at the same pose along it at one held room time); a ten-minute recording kept as
// a file and a voice (v125: made on a page, Chromium's fake microphone; every device draws the box at the same pose at one held
// room time, puts the voice at the same moment of its file, and two hear it where the room's clock says); From another scene (a model of a second scene copied into the open
// one with the files it names, an OBJ under originals/, a name taken: a new one; every device taking it); a circle made
// for one scene as the shell writes it opening that scene and writing its saved layout on the pages that follow it; New
// scene from the headset's panel (the shell's keypad stubbed) opening the new scene at its station; a long sound streamed (an
// element, no decoded buffer); the relay's /upload redirecting to the Upload pane, where a page makes a new scene and uploads the test
// originals (sorted into models/, sounds/ and originals/; the GLBs loading with their records; a short sound as a mono
// 16-bit WAV; a long one made mono MP3 by the relay's ffmpeg when this machine has it, else a mono WAV). Then a relay with
// COLLAB_TOKEN: a page without the password cannot list or save, one with it lists, saves and keeps a studio station in a
// room; the password is in no page's log, address or room key, nor in the relay's lines, log files or the saved layout.
// Then the scenes in Cloudflare R2 (--scenes r2) against the stand-in S3 (relay/s3fake.mjs) on another free
// port: a page and the pretend headset open the test scene from the bucket (every file by its signed link, CORS, ranges
// and crossOrigin exercised by the browser; a long sound streamed), Save writes layout.json and .history/ there, Convert
// to GLB and the Upload pane send their files straight into the bucket (signed PUTs), a link the bucket refuses is read
// again, an upload it refuses goes through the relay, a copy from another scene is the bucket's (CopyObject), and the
// password goes nowhere.
// dir: pictures (studio-*.png)
// an MP3's first frame (past an ID3 tag): MPEG-1 layer III, 44.1 kHz, mono?
function mp3Head(buf) {
  let i = buf.toString('latin1', 0, 3) === 'ID3' ? 10 + ((buf[6] & 127) << 21 | (buf[7] & 127) << 14 | (buf[8] & 127) << 7 | (buf[9] & 127)) : 0;
  for (; i < buf.length - 4; i++) if (buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0) break;
  if (i >= buf.length - 4) return null;
  const h = buf.readUInt32BE(i);
  return { mpeg1: ((h >> 19) & 3) === 3, layer3: ((h >> 17) & 3) === 1, rate44: ((h >> 10) & 3) === 0, mono: ((h >> 6) & 3) === 3 };
}
async function studioRound(dir) {
  const tmp = n => fs.mkdtempSync(path.join(os.tmpdir(), 'collab-' + n + '-'));
  const SC = tmp('scenes'), SC2 = tmp('scenes-pass'), logs = tmp('logs-pass'), TEST = path.join(root, 'tools', 'studio', 'test', 'scenes');
  fs.cpSync(TEST, SC, { recursive: true }); fs.cpSync(TEST, SC2, { recursive: true });
  // (the textures, rig, cuts, puppet, walks, links and datanet test scenes left out: the pages here list exactly two scenes; a model of each of the
  // first two comes into test/ below)
  for (const d of [SC, SC2]) for (const n of ['textures', 'rig', 'cuts', 'puppet', 'walks', 'links', 'datanet']) fs.rmSync(path.join(d, n), { recursive: true, force: true });
  fs.mkdirSync(path.join(SC, 'quiet'));
  fs.copyFileSync(path.join(SC, 'test', 'tone.wav'), path.join(SC, 'quiet', 'tone.wav'));
  if (dir) fs.mkdirSync(dir, { recursive: true });
  const pages = [];
  let R = null, T = null, Q = null, S3r = null;
  // a page of its own (another device): its name in the room, and the relay's password kept for it when given
  const sopen = async (url, o = {}) => {
    const ctx = await browser.newContext({ viewport: o.size || { width: 640, height: 400 } });
    await ctx.addInitScript(([n, k, t]) => { try { if (n) localStorage.setItem('collabName', n); if (t) localStorage.setItem('relayTokens', JSON.stringify({ [k]: t })); } catch (e) { /* storage blocked */ } }, [o.name || '', o.origin || '', o.token || '']);
    const page = await ctx.newPage();
    if (o.reqs) page.on('response', r => { const u = new URL(r.url()); if (/^\/(api\/scenes|scenes\/)/.test(u.pathname)) o.reqs.push([r.status(), decodeURIComponent(u.pathname), u.searchParams.has('token'), !!r.request().headers().authorization]); });
    page.on('pageerror', e => errors.push('studio round: ' + (e.stack || e.message)));
    page.on('console', m => { if (m.type() === 'error' && !/404|401|Failed to load resource|WebSocket connection/.test(m.text())) errors.push('studio round: ' + m.text()); });
    await page.goto(url, { timeout: 90000 });
    await page.waitForFunction(() => typeof HOST !== 'undefined' && HOST.collab, null, { timeout: 90000, polling: 100 });
    pages.push(page);
    return page;
  };
  const sp = (p, s) => p.evaluate(s => HOST.cur.peek(s), s);
  const sUntil = (p, s, ms) => until(p, s => { try { return !!HOST.cur.peek(s); } catch (e) { return false; } }, s, ms || 10000);
  const studioIn = (p, ms) => until(p, () => HOST.curKey === 'studio' && !!HOST.cur && !!HOST.cur.collab.scene(), null, ms || 60000);
  const shot = async (p, f) => { if (dir) await p.screenshot({ path: path.join(dir, f) }); };
  // a pane's button pressed once it is drawn and enabled (the panes are drawn again a few times a second)
  const click = async (p, sel) => (await until(p, sel => { const b = document.querySelector(sel); return !!b && !b.disabled; }, sel, 8000)) &&
    p.evaluate(sel => { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return true; } return false; }, sel);
  try {
    R = await relayOn(['--static', '.', '--scenes', SC], {});
    const sb = `http://127.0.0.1:${R.port}/`;
    const A = await sopen(sb + 'index.html#stories', { name: 'Anna' });
    await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    await until(A, () => HOST.collab.status === 'open', null, 10000);
    const rc = await A.evaluate(() => HOST.collab.code);
    const B = await sopen(sb + 'index.html#s=' + rc, { name: 'Ben', size: { width: 900, height: 640 } }), C = await sopen(sb + 'index.html#s=' + rc, { name: 'Cleo' });
    const H = await sopen(sb + 'index.html#s=' + rc, { name: 'Hana', size: { width: 320, height: 200 } });
    for (const p of [B, C, H]) await until(p, c => HOST.collab.code === c && HOST.collab.status === 'open', rc, 20000);
    await ready(H, 'airports');
    // the pretend headset aligned through the shared space (as in the main run)
    const aId = await A.evaluate(() => HOST.collab.id);
    await A.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', aId, Date.now() - 60000));
    await until(A, () => !HOST.collab.internals().pending.size, null, 3000);
    await H.evaluate(() => HOST.room.sharedAlign(true));
    await xrInstall(H, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-1, 1.6, 2, 0.4] });
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 400);
    await H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    await alignedAll([H]);
    const al = await H.evaluate(() => HOST.room.aligned && HOST.room.src === 'adopted');

    // ---- the menu's Studio here: the circle at the headset's feet, facing its way, for every page
    const press = id => H.evaluate(async id => {
      const X = window.__xr; X.step(); X.step();
      const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn();
      for (let k = 0; k < 3; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); }
      return !!(r && r.fn);
    }, id);
    await H.evaluate(() => HOST.collab.panelOpen(true));
    const at = await H.evaluate(() => { window.__xr.step(); const R = HOST.room.internals(); return { x: R.hr.x, z: R.hr.z, yaw: R.hyaw }; });
    const ph = await press('studio');
    let sid = '';
    for (let k = 0; k < 30 && !sid; k++) { await frames(H, 100); sid = await H.evaluate(() => (HOST.collab.stations().find(s => s.story === 'studio') || {}).id || ''); }
    const st = sid ? await H.evaluate(id => HOST.collab.station(id), sid) : null;
    let seen = !!sid;
    for (const p of [A, B, C]) seen = seen && await until(p, id => !!HOST.collab.station(id), sid, 5000);
    const nSt = await A.evaluate(() => HOST.collab.stations().length);
    const play = sid ? ((await (await fetch(sb + 'api/rooms/' + rc)).json()).keys['st.' + sid + '.play'] || {}).v : null;
    check('studio: the headset menu\'s Studio here puts the studio\'s circle at its feet, facing its way, for every page (its clock in explore mode)',
      al && ph && !!st && Math.hypot(st.x - at.x, st.z - at.z) < 0.02 && angle(st.yaw, at.yaw) < 0.02 && seen && nSt === 1 && !!play && play.mode === 'explore', JSON.stringify({ al, ph, at, st, seen, nSt, play }));
    await H.evaluate(() => HOST.collab.panelOpen(false));
    // standing in it the headset takes it as its station (the studio opens there); the pages follow it
    let inS = false;
    for (let k = 0; k < 40 && !inS; k++) { await frames(H, 300); inS = await H.evaluate(() => HOST.curKey === 'studio'); }
    inS = inS && await ready(H, 'studio', 60000);
    if (inS) { await H.evaluate(() => HOST.cur.peek('xrAdopt()')); await frames(H, 300); }
    for (const p of [A, B, C]) await p.evaluate(i => HOST.collab.follow(i), sid);
    for (const p of [A, B, C]) await ready(p, 'studio', 60000);
    const lst = [];
    for (const p of [A, B, C, H]) lst.push(await sUntil(p, `SRC.state === 'ok' && SRC.kind === 'relay' && atStation()`, 20000));
    const s0 = await Promise.all([A, B, C, H].map(p => sp(p, `[SRC.scenes.map(s => s.name).join(), STU.scene, APP.mode, STU.items.size, editOn()]`)));
    const mine = await H.evaluate(id => HOST.collab.mine() === id, sid);
    check('studio: the headset standing in it takes it as its station and three pages follow it: each lists the relay\'s two scenes, none picked by itself, in explore mode, editing off',
      inS && mine && lst.every(Boolean) && s0.every(s => s[0] === 'quiet,test' && s[1] === '' && s[2] === 'explore' && s[3] === 0 && !s[4]), JSON.stringify({ inS, mine, lst, s0 }));

    // ---- the scene picked on one page reaches every page and the headset
    await sUntil(A, `!!document.querySelector('#pane-scene [data-act="scene"][data-v="test"]')`, 10000);
    const picked = await click(A, '#pane-scene [data-act="scene"][data-v="test"]');
    const loaded = [];
    for (const p of [A, B, C, H]) loaded.push(await sUntil(p, `STU.scene === 'test' && STU.items.size === 4 && STUDIO.ready()`, 60000));
    check('studio: the scene picked on one page (its Scene pane) reaches every page and the headset, its four items and every model and sound in', picked && loaded.every(Boolean),
      JSON.stringify({ picked, loaded, at: await Promise.all([A, B, C, H].map(p => sp(p, `[STU.scene, STU.listing, STU.items.size, STUDIO.ready(), Object.values(STUDIO.state().models).map(m => m.state).join()]`))) }));
    // (a studio's station is no story this device lacks: nobody is asked to update or reload for it)
    const asked = await Promise.all([A, B, C, H].map(p => p.evaluate(() => { const b = document.getElementById('livebar'); return b && !b.hidden ? b.textContent : ''; })));
    check('studio: at a studio station no page and no headset is asked to update (the studio is a page the app knows, not a newer story)', asked.every(t => !t), JSON.stringify(asked));

    // ---- an object moved on one page (the arrows) and a cube added on another, at the same moment: both kept
    await sp(A, `(setEdit(true), setView('orbit'), select('box001'), 0)`);
    await sp(B, `(setEdit(true), 0)`);
    const tcOk = await sp(A, `!!(GL.tc && GL.tc.object === STU.items.get('box001').holder)`);
    const [, nc] = await Promise.all([
      sp(A, `(GL.tc && GL.tc.object ? (GL.tc.dispatchEvent({ type: 'dragging-changed', value: true }), STU.items.get('box001').holder.position.x += 0.5, GL.tc.dispatchEvent({ type: 'objectChange' }), GL.tc.dispatchEvent({ type: 'dragging-changed', value: false })) : 0, 0)`),
      sp(B, 'addCube()'),
    ]);
    const both = [];
    for (const p of [A, B, C, H]) both.push(await sUntil(p, `JSON.stringify(STU.items.get('box001').rec.p) === '[-0.5,0.25,-2]' && STU.items.has('${nc}') && STU.items.size === 5`, 10000));
    check('studio: an object moved by the arrows on one page and a cube added on another at the same moment are both kept, on every page and the headset', tcOk && !!nc && both.every(Boolean),
      JSON.stringify({ tcOk, nc, both, A: await sp(A, 'Object.keys(collabState()).join()'), boxA: await sp(A, `STU.items.get('box001').rec.p`), box: await sp(C, `STU.items.get('box001').rec.p`) }));

    // ---- triggers are each device's own: the headset's head put at a point of the scene, then its items worked out as
    // its frame does in a headset (the pretend session is not three.js's own: the renderer says it presents only then)
    const hShown = p3 => H.evaluate(p3 => {
      const X = window.__xr, xr = HOST.renderer.xr, P = s => HOST.cur.peek(s);
      const live = fn => { xr.isPresenting = true; try { return fn(); } finally { xr.isPresenting = false; } };
      X.step();
      live(() => P('(xrPlace(orbit.cur), GL.world.updateMatrixWorld(true))'));
      const w = P('GL.world').localToWorld(new THREE.Vector3(...p3)).applyMatrix4(X.W.local);
      X.head([w.x, w.y, w.z, 0]);
      X.step();
      return live(() => P(`(xrPlace(orbit.cur), GL.world.updateMatrixWorld(true), itemsStep(0.5, performance.now()), itemsStep(0.5, performance.now()), {
        head: headPoint(new THREE.Vector3()).toArray().map(v => +v.toFixed(3)), shown: Object.fromEntries([...STU.items.values()].filter(it => it.kind !== 'c').map(it => [it.id, it.shown])),
        inside: [...STU.items.values()].filter(it => it.kind === 'c' && it.inside).map(it => it.id) })`));
    }, p3);
    const hOut = await hShown([0, 1.6, 3]), hIn = await hShown([0, 1.6, 0]);
    await sp(B, `(setView('walk'), WALK.pos.set(0, 1.6, 3), WALK.yaw = 0, WALK.pitch = -0.08, WALK.to = null, 0)`);
    const bOut = await sUntil(B, `(() => { const h = headPoint(new THREE.Vector3()); return !!h && h.z > 2 && !STU.items.get('fig001').shown && STU.items.get('box001').shown && !STU.items.get('cube01').inside; })()`, 8000);
    const aSees = await sp(A, `['fig001', 'box001', 'snd001'].map(i => STU.items.get(i).shown).join()`);
    check('studio: the headset inside the Doorway cube sees the figure and its sound, not the box (outside it the reverse), while a page walking outside it and one in Orbit view see the box, not the figure',
      !!hOut.shown && hOut.shown.fig001 === false && hOut.shown.box001 === true && hIn.inside.includes('cube01') && hIn.shown.fig001 === true && hIn.shown.snd001 === true && hIn.shown.box001 === false &&
        bOut && aSees === 'false,true,false', JSON.stringify({ hOut, hIn, bOut, aSees }));
    if (dir) {
      await B.evaluate(() => HOST.collab.dialog(false));
      await sleep(600);
      await shot(B, 'studio-2-page-walking-outside.png');
      await headView(H, path.join(dir, 'studio-3-headset-inside-cube.png'), st.yaw, -0.12, [640, 400],
        '(HOST.renderer.xr.isPresenting = true, (() => { try { xrPlace(orbit.cur); GL.world.updateMatrixWorld(true); itemsStep(0.5, performance.now()); itemsStep(0.5, performance.now()); xrUpdate(XS); } finally { HOST.renderer.xr.isPresenting = false; } })())');
    }
    await sp(B, `(setView('orbit'), 0)`);

    // ---- a cube that starts something (v136, e6n_plays.js), each person's own: page A adds Bobber (Bob looping on the box
    // while you are inside it); every device holds its record, plays included; the headset walking into it plays Bob on
    // its box (one layer, at full weight once blended in, the box where Bob puts it), the pages (B walking outside it, A
    // in Orbit view) play nothing; nothing goes to the room but the cube's record (no effect, no key of the room's added);
    // page C deletes it: gone everywhere, the headset's box back to its own Spin
    {
      const keys0 = await Promise.all([A, B, C, H].map(p => sp(p, `Object.keys(collabState()).sort().join()`)));
      const roomKeys = async () => Object.keys((await (await fetch(sb + 'api/rooms/' + rc)).json()).keys).sort().join();
      const rk0 = await roomKeys();
      await sp(H, `(window.__plFx = [], window.__plFxKeep = HOST.collab.effect, HOST.collab.effect = (t, d, q) => { window.__plFx.push(t); return window.__plFxKeep(t, d, q); }, 0)`);
      await sp(A, `(change(() => putItem('ply001', 'c', norm('c', { name: 'Bobber', p: [0, 1, 4], size: [1.2, 2, 1.2], plays: [{ on: 'box001', what: 'clip', clip: 'Bob', how: 'loop' }] }))), 0)`);
      const recA = await sp(A, `JSON.stringify(STU.items.get('ply001').rec)`);
      const held = [], hasIt = `!!STU.items.get('ply001') && JSON.stringify(STU.items.get('ply001').rec) === ${JSON.stringify(recA)}`;
      for (const p of [B, C]) held.push(await sUntil(p, hasIt, 10000));
      // (the pretend headset takes the room's state in its frames: driven while it waits)
      let hHas = false;
      for (let k = 0; k < 30 && !hHas; k++) { await frames(H, 300); hHas = !!await sp(H, hasIt); }
      held.push(hHas);
      if (!hHas) held.push(await sp(H, `JSON.stringify(STU.items.get('ply001') ? STU.items.get('ply001').rec : null)`), recA);
      await sp(B, `(setView('walk'), WALK.pos.set(0, 1.6, 6.5), WALK.yaw = 0, WALK.pitch = -0.08, WALK.to = null, 0)`);
      // (the headset walks in by its head; held there while the test waits, as its own frames have no head between steps)
      const hIn2 = await hShown([0, 1.6, 4]);
      await sp(H, `(STU.head = [0, 1.6, 4], 0)`);
      await sleep(700);
      const hp = await sp(H, `(itemsStep(0.1, performance.now()), (() => {
        const it = STU.items.get('box001'), P = STUDIO.plays('box001'), R = P.item.tr.clip, L = P.item.layers, n = it.model.o.getObjectByName('box'), clip = it.E.clips.find(c => c.name === 'Bob');
        const t = L.length ? L[0][2] : -1, v = clip.tracks.find(k => /position$/.test(k.name)).createInterpolant().evaluate(t)[1];
        return { cube: R ? R.cube : '', how: R ? R.how : '', layers: L, y: +n.position.y.toFixed(5), want: +v.toFixed(5), el: R ? +(((trgClock() - R.at) / 1000) % 1).toFixed(3) : -1, inside: STU.items.get('ply001').inside };
      })())`);
      const others = await Promise.all([A, B, C].map(p => sp(p, `(() => { const P = STUDIO.plays('box001'); return { tr: Object.keys(P.item.tr).length, layers: P.item.layers.length, inside: STU.items.get('ply001').inside }; })()`)));
      const keys1 = await Promise.all([A, B, C, H].map(p => sp(p, `Object.keys(collabState()).sort().join()`)));
      const rk1 = await roomKeys();
      const fx = await sp(H, `window.__plFx.filter(t => t === 'anim' || t === 'beh' || t === 'play')`);
      const plusOne = keys0.every((k, i) => keys1[i] === k.split(',').concat('c.ply001').sort().join());
      check('studio: a cube that starts something is each person\'s own: its record (plays included) reaches every page and the headset; the headset walking into it plays Bob on its box (one layer at full weight, the box where Bob puts it), the pages outside it and in Orbit view play nothing; nothing goes to the room but the cube\'s record',
        held.every(Boolean) && hIn2.inside.includes('ply001') && hp.cube === 'ply001' && hp.how === 'loop' && hp.layers.length === 1 && hp.layers[0][1] === 1 && Math.abs(hp.y - hp.want) < 0.001 && hp.inside &&
          others.every(o => o.tr === 0 && o.layers === 0 && !o.inside) && plusOne && rk1 === rk0 && fx.length === 0, JSON.stringify({ held, hIn: hIn2.inside, hp, others, plusOne, rk: rk1 === rk0, fx }));
      // page C deletes it: gone everywhere; the headset's box back to its own Spin (its layer blended out)
      await sp(C, `(setEdit(true), change(() => deleteItems(['ply001'])), setEdit(false), 0)`);
      const gone = [];
      for (const p of [A, B, C, H]) gone.push(await sUntil(p, `!STU.items.has('ply001')`, 10000));
      await sUntil(H, `(itemsStep(0.1, performance.now()), !Object.keys(STUDIO.plays('box001').item.tr).length && !STUDIO.plays('box001').item.layers.length)`, 5000);
      const back = await sp(H, `(itemsStep(0.1, performance.now()), (() => { const it = STU.items.get('box001'), P = STUDIO.plays('box001'); return { tr: Object.keys(P.item.tr).length, layers: P.item.layers.length, own: it.action ? it.action.getEffectiveWeight() : -1, clip: it.rec.clip, y: +it.model.o.getObjectByName('box').position.y.toFixed(5) }; })())`);
      await sp(H, `(STU.head = null, HOST.collab.effect = window.__plFxKeep, 0)`);
      await sp(B, `(setView('orbit'), 0)`);
      check('studio: the cube deleted on a page goes everywhere, and the headset\'s box goes back to its own animation (no layers, its own Spin at full weight, at rest in height)',
        gone.every(Boolean) && back.tr === 0 && back.layers === 0 && back.own === 1 && back.clip === 'Spin' && Math.abs(back.y) < 0.001, JSON.stringify({ gone, back }));
    }

    // ---- Save from the headset's panel: layout.json written (the old one in .history/), every page saved; a second
    // (a button below the card's fold, as a model's Turn 90° under its timeline since v127: scrolled down to, as a person would)
    const hPanel = (tab, id) => sp(H, `(() => { X.tab = ${JSON.stringify(tab)}; X.scroll = {};
      const draw = () => { for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } return XR.main.regions.find(q => q.id === ${JSON.stringify(id)}); };
      let r = draw();
      for (let k = 0; k < 12 && !(r && r.fn) && (X.scroll[X.tab] || 0) < (X.scrollMax[X.tab] || 0); k++) { X.scroll[X.tab] = (X.scroll[X.tab] || 0) + Math.round(X.scrollView * 0.5); r = draw(); }
      if (r && r.fn) { r.fn(); return true; } return false; })()`);
    const layoutOf = () => { try { return JSON.parse(fs.readFileSync(path.join(SC, 'test', 'layout.json'), 'utf8')); } catch (e) { return null; } };
    const hist = () => { try { return fs.readdirSync(path.join(SC, 'test', '.history')).length; } catch (e) { return 0; } };
    const boxOf = L => (L && (L.objects || []).find(o => o.id === 'box001')) || {};
    const e1 = await hPanel('scene', 'edit'), uH = await sp(H, 'editOn() && unsaved()');
    const s1 = await hPanel('scene', 'save');
    const saved1 = await sUntil(H, `!STU.saving && !unsaved() && !STU.saveNote && STU.savedAt > 0`, 10000);
    const L1 = layoutOf(), h1 = hist();
    const others = [];
    for (const p of [A, B]) others.push(await sUntil(p, `!unsaved() && / by Hana/.test(savedLine())`, 10000));
    await hPanel('items', 'sel:box001');
    const t2 = await hPanel('item', 'turn');
    await sUntil(H, 'unsaved()', 3000);
    const s2 = await hPanel('scene', 'save');
    const saved2 = await sUntil(H, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const L2 = layoutOf(), h2 = hist();
    check('studio: Save from the headset\'s panel writes layout.json on the relay (what is placed now: the box moved, the new cube; by its name), the old one kept in .history/, and every page is then saved ("by Hana"); a second save keeps a second in .history/',
      e1 && uH && s1 && saved1 && JSON.stringify(boxOf(L1).p) === '[-0.5,0.25,-2]' && !!L1 && L1.cubes.some(c => c.id === nc) && L1.by === 'Hana' && h1 === 1 && others.every(Boolean) &&
        t2 && s2 && saved2 && h2 === 2 && JSON.stringify(boxOf(L2).q) !== JSON.stringify(boxOf(L1).q),
      JSON.stringify({ e1, uH, s1, saved1, box1: boxOf(L1), cubes: L1 && L1.cubes.map(c => c.id), by: L1 && L1.by, h1, others, t2, s2, saved2, box2: boxOf(L2), h2, note: await sp(H, 'STU.saveNote') }));
    await hPanel('items', 'sel:box001');   // (selected no more)
    if (dir) { await sp(A, `(select(''), X.tab = 'scene', renderPanes(), 0)`); await sleep(800); await shot(A, 'studio-1-page-at-the-station.png'); }

    // ---- a file copied into the scene's folder: in the Add lists within a few seconds (the relay's watch)
    fs.mkdirSync(path.join(SC, 'test', 'models'), { recursive: true });
    const tc0 = Date.now();
    fs.copyFileSync(path.join(SC, 'test', 'box.glb'), path.join(SC, 'test', 'models', 'extra.glb'));
    const addSeen = [];
    for (const p of [A, B, H]) addSeen.push(await sUntil(p, `sceneLists().models.some(f => f.path === 'models/extra.glb')`, 12000));
    const dtAdd = (Date.now() - tc0) / 1000;
    const hAdd = await sp(H, `(() => { X.tab = 'add'; X.scroll = {}; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } return XR.main.regions.some(r => r.id === 'add:models/extra.glb'); })()`);
    check(`studio: a file copied into the scene's folder appears in the Add lists of the pages and the headset (its panel's Add pane too) within a few seconds (${dtAdd.toFixed(1)} s)`,
      addSeen.every(Boolean) && hAdd && dtAdd < 10, JSON.stringify({ addSeen, hAdd, dtAdd }));

    // ---- the station's story locked (Lock this story): a page's edits and the headset's grip refused; unlocked, back
    const hGrip = () => sp(H, `(() => { const a = XR.ctrls[0], it = STU.items.get('box001'), w = it.holder.getWorldPosition(new THREE.Vector3());
      a.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: null }; a.g.visible = true;
      a.g.matrix.compose(w.clone().add(new THREE.Vector3(0, 0.2, 0.3)), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); a.o.setFromMatrixPosition(a.g.matrix);
      a.hover = { kind: 'item', id: 'box001' }; xrGrab(a, true); const took = !!(a.grab && a.grab.id === 'box001'); xrGrab(a, false);
      a.hover = null; a.src = null; a.g.visible = false; return took; })()`);
    await A.evaluate(id => HOST.collab.setStationLock(id, true), sid);
    const lockSeen = [];
    for (const p of [B, H]) lockSeen.push(await sUntil(p, 'editLocked() && !editOn()', 5000));
    const r0 = await sp(B, `JSON.stringify(STU.items.get('box001').rec)`);
    const lk = await sp(B, `(() => { itemAct('turn', null, 'box001'); const c = addCube(); X.tab = 'scene'; renderPanes(); const e = document.querySelector('#pane-scene [data-act="edit"]');
      return { c, same: JSON.stringify(STU.items.get('box001').rec) === ${JSON.stringify(r0)}, n: STU.items.size, dis: !!(e && e.disabled), note: /locked/i.test(document.querySelector('#pane-scene').textContent) }; })()`);
    const hLocked = await hGrip();
    await A.evaluate(id => HOST.collab.setStationLock(id, false), sid);
    const unl = [];
    for (const p of [B, H]) unl.push(await sUntil(p, '!editLocked() && editOn()', 5000));
    const hFree = await hGrip();
    check('studio: with the station\'s story locked a page\'s edits are refused (turn, Add; Edit greyed, the pane says it is locked) and so is the headset\'s grip; unlocked, both work again',
      lockSeen.every(Boolean) && lk.c === '' && lk.same && lk.n === 5 && lk.dis && lk.note && !hLocked && unl.every(Boolean) && hFree, JSON.stringify({ lockSeen, lk, hLocked, unl, hFree }));

    // ---- Convert to GLB on a page: models/figure.glb through the relay, every figure switched where it stands
    const corners = `(() => { const b = objBox(STU.items.get('fig001')); return b ? [...b.min.toArray(), ...b.max.toArray()] : null; })()`;
    const cb0 = await sp(B, corners);
    await sp(A, `(setEdit(true), select('fig001'), X.tab = 'item', renderPanes(), 0)`);
    const btn = await sUntil(A, `!!document.querySelector('#pane-item [data-act="convert"][data-v="figure.fbx"]:not([disabled])')`, 5000);
    const tcv = Date.now();
    await click(A, '#pane-item [data-act="convert"][data-v="figure.fbx"]');
    const cvDone = await sUntil(A, `!CV.busy && CV.done.includes('models/figure.glb')`, 90000);
    const cvT = (Date.now() - tcv) / 1000, onDisk = fs.existsSync(path.join(SC, 'test', 'models', 'figure.glb'));
    const sw = [];
    for (const p of [A, B, C, H]) sw.push(await sUntil(p, `(() => { const it = STU.items.get('fig001'), E = LIB.get('models/figure.glb'); return it.rec.file === 'models/figure.glb' && !!E && E.state === 'ready' && !!it.model && it.built === E.gen; })()`, 30000));
    const cb1 = await sp(B, corners);
    const worst = cb0 && cb1 ? Math.max(...cb0.map((v, i) => Math.abs(v - cb1[i]))) : Infinity;
    const lists = await sUntil(B, `(() => { const L = sceneLists(); return L.orig.some(f => f.path === 'figure.fbx') && L.models.some(f => f.path === 'models/figure.glb') && !L.models.some(f => f.path === 'figure.fbx'); })()`, 10000);
    const rec = await sp(B, `[glbRec('models/figure.glb') || null, STU.items.get('fig001').rec]`);
    check(`studio: Convert to GLB on a page writes models/figure.glb through the relay (${cvT.toFixed(1)} s), every page's and the headset's figure switches to it where it stands (corners within 1 mm), and the Add list shows the FBX under Originals`,
      btn && cvDone && onDisk && sw.every(Boolean) && worst < 0.001 && lists && !!rec[0] && rec[0].from === 'figure.fbx',
      JSON.stringify({ btn, cvDone, onDisk, sw, worst, lists, rec, note: await sp(A, 'CV.note') }));

    // ---- its picture for the Add pane (v120, tools/studio/SPEC.md "Pictures in the Add pane"): made with the GLB, uploaded
    // through the relay as previews/models/figure.glb.jpg, listed as kind preview, and shown on another page's card
    const pvFile = path.join(SC, 'test', 'previews', 'models', 'figure.glb.jpg');
    let pvOn = false;
    for (const end = Date.now() + 15000; !pvOn && Date.now() < end; await sleep(100)) pvOn = fs.existsSync(pvFile);
    const pvBytes = pvOn ? fs.readFileSync(pvFile) : Buffer.alloc(0), pvJpeg = pvBytes.length > 1000 && pvBytes.length <= 200 << 10 && pvBytes[0] === 0xff && pvBytes[1] === 0xd8;
    const pvListed = await (await fetch(`http://127.0.0.1:${R.port}/api/scenes/test`)).json().then(j => (j.files || []).find(f => f.path === 'previews/models/figure.glb.jpg'), () => null);
    const bEdit = await sp(B, 'STU.edit');
    await sp(B, `(setEdit(true), X.tab = 'add', renderPanes(), 0)`);
    const pvB = await sUntil(B, `(renderPanes(), PV.files.has('previews/models/figure.glb.jpg') && !STU.files.some(f => f.path.startsWith('previews/')) && !!document.querySelector('#pane-add .stu-card[data-v="models/figure.glb"] .pic img'))`, 20000);
    const pvH = await sUntil(H, `(() => { X.tab = 'add'; X.scroll = {}; const P = XR.main; P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); return P.regions.some(r => r.id === 'add:models/figure.glb') && (PV.img.get('previews/models/figure.glb.jpg') || {}).state === 'ready'; })()`, 20000);
    await sp(B, `(setEdit(${bEdit}), X.tab = 'scene', renderPanes(), 0)`);
    await sp(H, `(X.tab = 'scene', 0)`);
    check('studio: Convert to GLB also makes its picture: previews/models/figure.glb.jpg through the relay (a JPEG under 200 KB), listed with kind preview, and another page\'s Add pane card and the headset\'s canvas show it (never among the scene\'s files)',
      pvOn && pvJpeg && !!pvListed && pvListed.kind === 'preview' && pvB && pvH, JSON.stringify({ pvOn, bytes: pvBytes.length, pvListed, pvB, pvH, B: await sp(B, 'pvState()') }));

    // ---- a texture added from a page's card: a model that lacks its picture (the textures scene's rust.obj names
    // rust_old.png) copied into the scene and placed; its card's Use paint.png converts it at once, through the relay
    for (const f of ['rust.obj', 'rust.mtl', 'paint.png']) fs.copyFileSync(path.join(TEST, 'textures', f), path.join(SC, 'test', f));
    const rSeen = await sUntil(A, `STU.fileMap.has('rust.obj') && STU.fileMap.has('paint.png')`, 12000);
    const rustId = rSeen ? await sp(A, `addModel('rust.obj')`) : '';
    const rLoaded = [];
    for (const p of [A, B, C, H]) rLoaded.push(!!rustId && await sUntil(p, `(() => { const it = STU.items.get('${rustId}'); return !!(it && it.E && it.E.state === 'ready' && it.E.missing.has('rust_old.png') && it.model); })()`, 30000));
    const rBox = `(() => { const b = objBox(STU.items.get('${rustId}')); return b ? [...b.min.toArray(), ...b.max.toArray()] : null; })()`;
    const rc0 = await sp(B, rBox);
    await sp(A, `(setEdit(true), select('${rustId}'), X.tab = 'item', renderPanes(), 0)`);
    const useBtn = await sUntil(A, `!!document.querySelector('#pane-item [data-act="tex:use"][data-v*="paint.png"]:not([disabled])')`, 8000);
    if (useBtn) await click(A, '#pane-item [data-act="tex:use"][data-v*="paint.png"]');
    const tDone = useBtn && await sUntil(A, `!CV.busy && CV.done.includes('models/rust.glb')`, 90000);
    const tRec = (() => { try { const b = fs.readFileSync(path.join(SC, 'test', 'models', 'rust.glb')); return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))).asset.extras.studio; } catch (e) { return null; } })();
    const tsw = [];
    for (const p of [A, B, C, H]) tsw.push(await sUntil(p, `(() => { const it = STU.items.get('${rustId}'), E = LIB.get('models/rust.glb'); let n = 0; if (it && it.model) for (const o of it.model.meshes || []) if ([].concat(o.material).some(m => m.map)) n++; return !!it && it.rec.file === 'models/rust.glb' && !!E && E.state === 'ready' && it.built === E.gen && n > 0; })()`, 30000));
    const rc1 = await sp(B, rBox), tWorst = rc0 && rc1 ? Math.max(...rc0.map((v, i) => Math.abs(v - rc1[i]))) : Infinity;
    check('studio: a texture added from a page\'s card (Use paint.png for the rust_old.png the model lacks) converts it at once: models/rust.glb through the relay, the picture in its record, and every page\'s and the headset\'s object switches to it, textured, where it stands',
      rSeen && !!rustId && rLoaded.every(Boolean) && useBtn && tDone && !!tRec && JSON.stringify(tRec.tex) === '[{"name":"rust_old.png","mat":"","slot":"","from":"paint.png","how":"chosen"}]' && tsw.every(Boolean) && tWorst < 0.001,
      JSON.stringify({ rSeen, rustId, rLoaded, useBtn, tDone, tRec, tsw, tWorst, note: await sp(A, 'CV.note') }));
    await sp(A, `(select(''), X.tab = 'scene', renderPanes(), 0)`);

    // ---- Fewer triangles and Change texture (e7d_lite.js): a dense ball made on a page (24,320 triangles, a red and green
    // checker) put in the scene's folder and placed; its share saved on a page at 20 %: models/ball.glb through the relay,
    // every page's and the headset's ball switched to it, as light as the page previewed it; then a picture put in its colour
    // slot from the headset's card and saved from the headset: made again from ball.glb with the share kept
    const ballB64 = await sp(A, `(async () => {
      await exporterLoad();
      const T = THREE, g = new T.SphereGeometry(0.5, 128, 96), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.04 * Math.sin(20 * x) * Math.sin(20 * y) * Math.sin(20 * z); p.setXYZ(i, x * k, y * k, z * k); }
      g.computeVertexNormals();
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e02020' : '#20c020'; x.fillRect(i * 8, j * 8, 8, 8); }
      const root = new T.Group(); root.add(new T.Mesh(g, new T.MeshStandardMaterial({ name: 'skin', map: new T.CanvasTexture(cv), roughness: 1, metalness: 0 })));
      const ex = new T.GLTFExporter(), glb = await (ex.parseAsync ? ex.parseAsync(root, { binary: true }) : new Promise(res => ex.parse(root, res, { binary: true })));   // (r187's exporter: parse(input, onDone, onError, options))
      const u = new Uint8Array(glb); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s);
    })()`);
    fs.writeFileSync(path.join(SC, 'test', 'ball.glb'), Buffer.from(ballB64, 'base64'));
    const bSeen = await sUntil(A, `STU.fileMap.has('ball.glb')`, 12000);
    const ballId = bSeen ? await sp(A, `(setEdit(true), addModel('ball.glb'))`) : '';
    const bIn = [];
    for (const p of [A, B, C, H]) bIn.push(!!ballId && await sUntil(p, `(() => { const it = STU.items.get('${ballId}'); return !!(it && it.model && it.E.state === 'ready'); })()`, 30000));
    await sp(A, `(select('${ballId}'), X.tab = 'item', renderPanes(), ftOpen('${ballId}'), 0)`);
    const fPv = await sUntil(A, `!!FT.pv && !FT.busy && FT.pv.keep === 0.2`, 30000), fWant = await sp(A, 'FT.pv ? FT.pv.to : 0'), fOthers = await sp(B, `STUDIO.tris('${ballId}')`);
    if (fPv) await click(A, '#pane-item [data-act="ft:save"]');
    const fDone = fPv && await sUntil(A, `!CV.busy && CV.done.includes('models/ball.glb')`, 90000);
    const glbRecOf = f => { try { const b = fs.readFileSync(path.join(SC, 'test', f)); return JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12))).asset.extras.studio; } catch (e) { return null; } };
    const fRec = glbRecOf('models/ball.glb'), fsw = [];
    for (const p of [A, B, C, H]) fsw.push(await sUntil(p, `(() => { const it = STU.items.get('${ballId}'), E = LIB.get('models/ball.glb'); return !!it && it.rec.file === 'models/ball.glb' && !!E && E.state === 'ready' && it.built === E.gen && STUDIO.tris('${ballId}') === ${fWant}; })()`, 30000));
    check('studio: Fewer triangles saved on a page (20 %, previewed there only): models/ball.glb through the relay with tris in its record, and every page\'s and the headset\'s ball switches to it, as light as previewed',
      bSeen && !!ballId && bIn.every(Boolean) && fPv && fOthers === 24320 && fDone && !!fRec && !!fRec.tris && fRec.tris.from === 24320 && fRec.tris.to === fWant && fRec.tris.keep === 0.2 && fsw.every(Boolean),
      JSON.stringify({ bSeen, ballId, bIn, fPv, fWant, fOthers, fDone, fRec, fsw, note: await sp(A, 'CV.note') }));
    const cXR = await sp(H, 'XR.on'), cd0 = await sp(H, 'CV.done.length');
    await sp(H, `(setEdit(true), select('${ballId}'), X.tab = 'item', act('ct:open', '${ballId}'), act('ct:pic', 'paint.png'), 0)`);
    const cShown = await sUntil(H, `!!(CT.saved && CT.saved.length) && !CT.busy`, 20000);
    if (cShown) await sp(H, `(act('ct:save'), 0)`);
    const cDone = cShown && await sUntil(H, `!CV.busy && !CT.saving && CV.done.length > ${cd0}`, 90000);
    const cRec = glbRecOf('models/ball.glb'), csw = [];
    for (const p of [A, B, C, H]) csw.push(await sUntil(p, `(() => { const it = STU.items.get('${ballId}'), E = LIB.get('models/ball.glb'); return !!it && !!E && E.state === 'ready' && it.built === E.gen && !!E.record && (E.record.tex || []).some(x => x.from === 'paint.png' && x.slot === 'map') && STUDIO.tris('${ballId}') === ${fWant}; })()`, 30000));
    check('studio: Change texture from the headset\'s card (paint.png in the colour slot, shown there, saved from the headset through the relay): models/ball.glb made again from ball.glb with the picture in its record and its share kept, on every page and the headset',
      cXR && cShown && cDone && !!cRec && !!cRec.tex && cRec.tex.some(x => x.from === 'paint.png' && x.slot === 'map' && x.mat === 'skin') && !!cRec.tris && cRec.tris.keep === 0.2 && cRec.from === 'ball.glb' && csw.every(Boolean),
      JSON.stringify({ cXR, cShown, cDone, cRec, csw, note: await sp(H, 'CV.note') }));
    await sp(A, `(select(''), X.tab = 'scene', renderPanes(), 0)`);
    await sp(H, `(select(''), 0)`);

    // ---- a sound that follows a model: the rig scene's dancer copied into the scene and placed on a page, a sound there
    // made to follow her head; every page and the headset take it (each poses its own dancer: at one scene clock, their
    // sound where their own head bone and its offset put it, within 1 cm of the first page's), and the layout saved from a
    // page carries what it follows (on, bone, o)
    fs.copyFileSync(path.join(TEST, 'rig', 'dancer.glb'), path.join(SC, 'test', 'dancer.glb'));
    const dSeen = await sUntil(A, `STU.fileMap.has('dancer.glb')`, 12000);
    const danId = dSeen ? await sp(A, `(setEdit(true), addModel('dancer.glb'))`) : '';
    const dIn = [];
    for (const p of [A, B, C, H]) dIn.push(!!danId && await sUntil(p, `(() => { const it = STU.items.get('${danId}'); return !!(it && it.model && it.E && it.built === it.E.gen); })()`, 30000));
    const vId = danId && dIn[0] ? await sp(A, `(() => { const sid = addSound('tone.wav'), d = STU.items.get('${danId}'); setRec(sid, { p: [d.rec.p[0], 1.8, d.rec.p[2] + 0.15] }); itemsStep(0, performance.now());
      itemAct('follow', '${danId}', sid); itemAct('bone', 'mixamorigHead', sid); return sid; })()`) : '';
    const vTook = [];
    for (const p of [B, C, H]) vTook.push(!!vId && await sUntil(p, `(() => { const it = STU.items.get('${vId}'); return !!(it && it.rec.on === '${danId}' && it.rec.bone === 'mixamorigHead'); })()`, 10000));
    // (the scene's clock held at 0.7 s on each, once the room's glides are done there, her own first placement too, which
    // can reach the others with the sound: where its own dancer's head puts the sound)
    const vAt = p => sp(p, `(() => { const sc = sceneClock, it = STU.items.get('${vId}'); if (!it) return null; sceneClock = () => 0.7; try { itemsStep(0, performance.now()); const f = STUDIO.follow('${vId}'); return f ? [f.node, it.holder.position.toArray(), f.d, JSON.stringify(it.rec)] : null; } finally { sceneClock = sc; } })()`);
    const vs = [];
    for (const p of [A, B, C, H]) { if (vId) await sUntil(p, `[...STU.items.values()].every(it => !it.gl)`, 5000); vs.push(vId ? await vAt(p) : null); }
    const vFar = vs.every(Boolean) ? Math.max(...vs.map(v => Math.hypot(...v[1].map((x, i) => x - vs[0][1][i])))) : Infinity;
    await sp(A, 'saveLayout()');
    const vSaved = await sUntil(A, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const vL = (layoutOf() || { sounds: [] }).sounds.find(x => x.id === vId);
    check(`studio: a sound made on a page to follow the dancer's head (her model copied into the scene) is taken by every page and the headset, each with its sound where its own dancer's head bone and its offset put it at one scene clock (within ${(vFar * 100).toFixed(2)} cm of the first page's), and the saved layout.json carries on, bone and o`,
      dSeen && !!danId && dIn.every(Boolean) && !!vId && vTook.every(Boolean) && vs.every(v => v && v[0] === 'mixamorigHead' && v[2] < 1e-6 && v[3] === vs[0][3]) && vFar < 0.01 &&
        vSaved && !!vL && vL.on === danId && vL.bone === 'mixamorigHead' && Array.isArray(vL.o) && vL.o.length === 3,
      JSON.stringify({ dSeen, danId, dIn, vId, vTook, vs, vFar, vSaved, vL }));
    if (vId) await sp(A, `(deleteItem('${vId}'), deleteItem('${danId}'), select(''), 0)`);

    // ---- a cut-out: made on a page on the test scene's box; every page and the headset take it (its box's corners in
    // the scene's frame within 1 cm of the first page's on each, cutting there), and the layout saved from a page carries
    // it under cuts
    const xId = await sp(A, `(setEdit(true), addCut('box001'))`);
    const xTook = [];
    for (const p of [B, C, H]) xTook.push(!!xId && await sUntil(p, `(() => { const c = STUDIO.cut('${xId}'); return !!(c && c.on === 'box001' && c.cutting && c.list.includes('${xId}')); })()`, 15000));
    const xs = [];
    for (const p of [A, B, C, H]) { if (xId) await sUntil(p, `[...STU.items.values()].every(it => !it.gl)`, 5000); xs.push(xId ? await sp(p, `(itemsStep(0, performance.now()), [STUDIO.cut('${xId}').corners, JSON.stringify(STU.items.get('${xId}').rec)])`) : null); }
    const xFar = xs.every(Boolean) ? Math.max(...xs.map(x => Math.max(...x[0].map((q, i) => Math.hypot(...q.map((v, k) => v - xs[0][0][i][k])))))) : Infinity;
    await sp(A, 'saveLayout()');
    const xSaved = await sUntil(A, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const xL = ((layoutOf() || {}).cuts || []).find(x => x.id === xId);
    check(`studio: a cut-out made on a page on the box is taken by every page and the headset, cutting there, its corners within ${(xFar * 100).toFixed(2)} cm of the first page's, and the saved layout.json carries it under cuts`,
      !!xId && xTook.every(Boolean) && xs.every(x => x && x[1] === xs[0][1]) && xFar < 0.01 && xSaved && !!xL && xL.on === 'box001' && Array.isArray(xL.size) && xL.size.length === 3,
      JSON.stringify({ xId, xTook, recs: xs.map(x => x && x[1]), xFar, xSaved, xL }));
    if (xId) await sp(A, `(deleteItem('${xId}'), select(''), 0)`);

    // ---- a group: made on a page (the box, the figure, Tone and Doorway), then turned a quarter and sized ×1.5 on its card
    // there; every page and the headset take it (each member where the first page has it, within 1 cm, once the room's
    // glides are done); Faces set on another page (the box inside out) reaches every device (its own materials' side); the
    // layout saved from a page carries groups and faces
    {
    const gId = await sp(A, `(() => { setEdit(true); select('box001'); itemAct('mkgroup'); const g = STU.gpick && STU.gpick.id; if (!g) return ''; for (const id of ['fig001', 'snd001', 'cube01']) groupToggle(g, id); gpickEnd(); select(g); itemAct('turn'); itemAct('size', 1.5); select(''); return g; })()`);
    const gAt = p => sp(p, `(() => { itemsStep(0, performance.now()); const g = STU.items.get('${gId}'); return g ? [JSON.stringify(g.rec), members(g).map(m => [m.id, m.holder.position.toArray(), JSON.stringify(m.rec)])] : null; })()`);
    const gs = [];
    for (const p of [A, B, C, H]) { if (gId) await sUntil(p, `(() => { const g = STU.items.get('${gId}'); return !!g && members(g).length === 4 && [...STU.items.values()].every(it => !it.gl); })()`, 15000); gs.push(gId ? await gAt(p) : null); }
    const gFar = gs.every(Boolean) ? Math.max(...gs.map(g => Math.max(...g[1].map(([, q], i) => Math.hypot(...q.map((v, k) => v - gs[0][1][i][1][k])))))) : Infinity;
    await sp(B, `(setEdit(true), itemAct('faces', 'inside', 'box001'), 0)`);
    const fIn = [];
    for (const p of [A, B, C, H]) fIn.push(await sUntil(p, `(() => { const it = STU.items.get('box001'); return !!it && it.rec.faces === 'inside' && !!it.model && it.model.meshes.every(m => [].concat(m.material).every(x => x.side === THREE.BackSide)); })()`, 10000));
    await sp(A, 'saveLayout()');
    const gSaved = await sUntil(A, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const gL = layoutOf() || {}, gLg = (gL.groups || []).find(x => x.id === gId), gLb = (gL.objects || []).find(x => x.id === 'box001');
    check(`studio: a group made on a page (the box, the figure, Tone and Doorway), turned and sized there, is taken by every page and the headset, every member within ${(gFar * 100).toFixed(2)} cm of the first page's; Faces (the box inside out) set on another page reaches every device's materials; the saved layout.json carries groups and faces`,
      !!gId && gs.every(g => g && g[0] === gs[0][0] && g[1].length === 4 && g[1].every((m, i) => m[2] === gs[0][1][i][2])) && gFar < 0.01 && fIn.every(Boolean) && gSaved &&
        !!gLg && JSON.stringify(gLg.items) === JSON.stringify(['box001', 'fig001', 'snd001', 'cube01']) && !!gLb && gLb.faces === 'inside',
      JSON.stringify({ gId, recs: gs.map(g => g && g[0]), gFar, fIn, gSaved, gLg, faces: gLb && gLb.faces }));
    if (gId) await sp(A, `(itemAct('faces', 'file', 'box001'), select('${gId}'), itemAct('ungroup'), select(''), 0)`);
    }   // (a block of its own: the R2 part below names its own gs and gSaved)

    // ---- a tint and a brightness (v125): set on one page (the box red, 125 %), on every device's record and the box's own
    // materials (each one's colour as loaded times the tint times 1.25); the saved layout.json carries them
    {
    // (first A's last writes, the box's faces back and the group gone, on every device: the station's state is one value,
    // so a tint written on C before A's writes have reached it is lost to them, both having changed the box's record)
    for (const p of [A, B, C, H]) await sUntil(p, `(() => { const b = STU.items.get('box001'); return !!b && !b.rec.faces && !groupOf('box001'); })()`, 15000);
    await sp(C, `(setEdit(true), itemAct('tint', '#ff5a4b', 'box001'), itemAct('bright', 1.25, 'box001'), 0)`);
    const tIn = [];
    for (const p of [A, B, C, H]) tIn.push(await sUntil(p, `(() => { const it = STU.items.get('box001'); if (!it || it.rec.tint !== '#ff5a4b' || it.rec.bright !== 1.25 || !it.model) return false; const T = new THREE.Color('#ff5a4b');
      return it.model.meshes.every(m => [].concat(m.userData.lit || []).every(x => !x.color || x.color.equals(new THREE.Color().fromArray(x.userData.col0).multiply(T).multiplyScalar(1.25)))); })()`, 10000));
    await sp(A, 'saveLayout()');
    const tSaved = await sUntil(A, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const tLb = ((layoutOf() || {}).objects || []).find(x => x.id === 'box001');
    check('studio: a tint and a brightness set on a page (the box red, 125 %) reach every page\'s and the headset\'s record and the box\'s own materials; the saved layout.json carries them',
      tIn.every(Boolean) && tSaved && !!tLb && tLb.tint === '#ff5a4b' && tLb.bright === 1.25, JSON.stringify({ tIn, tSaved, tint: tLb && tLb.tint, bright: tLb && tLb.bright }));
    await sp(C, `(itemAct('tint', '', 'box001'), itemAct('bright', 'reset', 'box001'), 0)`);
    }

    // ---- a model's timeline held for the circle (v127): the box selected on a page while editing, its Spin held at 1.0 s
    // there, every other page and the headset draw that frame (a quiet effect, nothing stored); deselected, they all go
    // back to the scene's clock. And Follow's side (v127) and Faces (v128, pressed on the card: Them) in a record: set on
    // a page, on every device's
    {
    const onClock = `(() => { const it = STU.items.get('box001'), c = sceneClock(performance.now()), w = ((c % it.dur) + it.dur) % it.dur; return !ANIM.heard.has('box001') && Math.min(Math.abs(it.action.time - w), it.dur - Math.abs(it.action.time - w)) < 0.25; })()`;
    await sp(C, `(setEdit(true), select('box001'), animSet(STU.items.get('box001'), 1, false), 0)`);
    const aMine = await sp(C, `[!!ANIM.mine, atStation()]`);
    const aIn = [];
    for (const p of [A, B, H]) aIn.push(await sUntil(p, `ANIM.heard.has('box001') && Math.abs(STU.items.get('box001').action.time - 1) < 0.02`, 8000));
    await sp(C, `(select(''), 0)`);
    const aOut = [];
    for (const p of [A, B, H]) aOut.push(await sUntil(p, onClock, 8000));
    check('studio: a model\'s timeline held on a page (the box\'s Spin at 1.0 s) is the frame every other page and the headset draw; deselected there, every device goes back to the scene\'s clock',
      aMine.join() === 'true,true' && aIn.every(Boolean) && aOut.every(Boolean), JSON.stringify({ aMine, aIn, aOut }));
    await sp(C, `(setRec('box001', { behaviour: { kind: 'follow', side: 'left' } }), 0)`);
    const sIn = [];
    for (const p of [A, B, H]) sIn.push(await sUntil(p, `(STU.items.get('box001').rec.behaviour || {}).side === 'left'`, 8000));
    const fSet = await sp(C, `(setEdit(true), itemAct('bface', 'them', 'box001'), (STU.items.get('box001').rec.behaviour || {}).face || '')`);
    for (const p of [A, B, H]) sIn.push(await sUntil(p, `(() => { const b = STU.items.get('box001').rec.behaviour || {}; return b.side === 'left' && b.face === 'them'; })()`, 8000));
    await sp(C, `(setRec('box001', { behaviour: undefined }), 0)`);
    const sOut = [];
    for (const p of [A, B, H]) sOut.push(await sUntil(p, `!STU.items.get('box001').rec.behaviour`, 8000));
    check('studio: Follow at their left set on a page, and Faces: Them pressed there (v128), are in every page\'s and the headset\'s record, and go with it', fSet === 'them' && sIn.every(Boolean) && sOut.every(Boolean), JSON.stringify({ fSet, sIn, sOut }));
    }

    // ---- a recorded path's timeline held for the circle (v128): the box given a path on a page (2 s, a loop); C holds it
    // at 0.7 s, paused (a quiet effect, nothing stored); at one room time held on each, A, B and the headset draw the box
    // where C does (within 1 mm), where the path has it at 0.7 s; C lets go (The scene's clock), and every device lets go
    {
    const K = [[0, 0, 0, 0, 0, 0, 0, 1], [1, 0.6, 0, 0, 0, 0, 0, 1], [2, 0.6, 0.6, 0, 0, 0.7071, 0, 0.7071]];
    await sp(B, `(setEdit(true), setRec('box001', { path: { k: ${JSON.stringify(K)} } }), select(''), 0)`);
    const hTook = [];
    for (const p of [A, B, C, H]) hTook.push(await sUntil(p, `(() => { const b = STU.items.get('box001'); return !!(b && b.rec.path && b.rec.path.k.length === 3) && !b.gl; })()`, 15000));
    await sp(C, `(setEdit(true), select('box001'), animSet(STU.items.get('box001'), 0.7, false, false, 'path'), 0)`);
    const hMine = await sp(C, `[!!ANIM.mineP && !ANIM.mineP.p && +ANIM.mineP.t.toFixed(3), atStation()]`);
    const hIn = [];
    for (const p of [A, B, H]) hIn.push(await sUntil(p, `!!ANIM.heard.get('box001:p') && Math.abs(ANIM.heard.get('box001:p').t - 0.7) < 0.002`, 8000));
    const hT = Date.now() + 777, hAt = [];
    for (const p of [C, A, B, H]) {
      hAt.push(await sp(p, `(() => { const n = HOST.collab.now; HOST.collab.now = () => ${hT}; try {
        ${p === C ? '' : "select('');"} itemsStep(0, performance.now()); const pb = STUDIO.pose('box001'), r = STU.items.get('box001').rec, d = new THREE.Vector3(), q = new THREE.Quaternion();
        pathAt(r.path, pathTime(r.path, 0.7), d, q); const w = new THREE.Vector3(...r.p).add(d.applyQuaternion(new THREE.Quaternion(...r.q).normalize()));
        return [pb, pb.drawn ? Math.hypot(pb.drawn[12] - w.x, pb.drawn[13] - w.y, pb.drawn[14] - w.z) : null];
      } finally { HOST.collab.now = n; } })()`));
    }
    const dOf = (a, b) => { const pd = Math.hypot(a.drawn[12] - b.drawn[12], a.drawn[13] - b.drawn[13], a.drawn[14] - b.drawn[14]); let rd = 0; for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) rd = Math.max(rd, Math.abs(a.drawn[i] - b.drawn[i])); return [pd, rd]; };
    const hFar = hAt.every(r => r && r[0] && r[0].drawn) ? hAt.map(r => dOf(r[0], hAt[0][0])).reduce((a, b) => a.map((v, i) => Math.max(v, b[i]))) : [Infinity, Infinity];
    await sp(C, `(ANIM_ACT['ap:free'](), 0)`);
    const hOut = [];
    for (const p of [A, B, H]) hOut.push(await sUntil(p, `!ANIM.heard.has('box001:p')`, 8000));
    const hFree = await sp(C, 'ANIM.mineP');
    check(`studio: a recorded path's timeline held on a page (the box's path at 0.7 s, paused) is where every other page and the headset draw it at one held room time (within ${(hFar[0] * 1000).toFixed(3)} mm of the first page's, where the path has it then); let go there (The scene's clock), every device lets go`,
      hTook.every(Boolean) && hMine.join() === '0.7,true' && hIn.every(Boolean) && hFar[0] < 0.001 && hFar[1] < 0.001 && hAt.every(r => r && r[1] !== null && r[1] < 0.001) && hOut.every(Boolean) && hFree === null,
      JSON.stringify({ hTook, hMine, hIn, hFar, hAt: hAt.map(r => r && [r[0] && r[0].moving, r[1]]), hOut, hFree }));
    await sp(B, `(setRec('box001', { path: undefined }), 0)`);
    for (const p of [A, B, C, H]) await sUntil(p, `!STU.items.get('box001').rec.path`, 15000);
    await sp(C, `(select(''), 0)`);
    }

    // ---- a shape, an empty, a lock and a scene setting (v119): a box that hides things and an empty with Tone following it
    // made on a page; the box locked and the scene's other circles hidden on another page; every page and the headset take
    // them (the same records, the sound where the empty puts it, the settings), a third page's card refusing to move the
    // locked box, the headset at this studio's circle telling its shell to hide the other circles (the hook recorded there);
    // the saved layout.json carries shapes, empties and settings
    {
    await H.evaluate(() => { window.__hk = []; if (HOST.collab) HOST.collab.hideOthers = v => window.__hk.push(['hide', v]); });
    const pr = await sp(A, `(() => { setEdit(true); const p = addShape('cube'); setRec(p, { p: [1.5, 0.4, -1], size: [0.8, 0.8, 0.8], look: 'hide' }); const e = addEmpty(); setRec(e, { p: [-1.5, 1.6, -1] }); const s = addSound('tone.wav'); itemAct('follow', e, s); select(''); return p && e && s ? [p, e, s] : null; })()`);
    const [pId, eId, sId] = pr || ['', '', ''];
    const pAtB = !!pr && await sUntil(B, `STU.items.has('${pId}') && STU.items.has('${eId}') && STU.items.has('${sId}')`, 15000);   // (B has them before it locks one)
    if (pAtB) await sp(B, `(setEdit(true), select('${pId}'), itemAct('lock'), setSetting('others:hidden'), select(''), 0)`);
    const pTook = [], pRecs = [];
    for (const p of [A, B, C, H]) pTook.push(!!pr && await sUntil(p, `(() => { const s = STU.items.get('${pId}'), e = STU.items.get('${eId}'), f = STUDIO.follow('${sId}'); return !!s && s.rec.locked === true && s.rec.look === 'hide' && !!e && !!f && f.d < 0.01 && STU.settings.others === 'hidden'; })()`, 15000));
    const rOf = id => `(STU.items.get('${id}') || {}).rec || null`;
    for (const p of [A, B, C, H]) pRecs.push(pr ? await sp(p, `JSON.stringify([${rOf(pId)}, ${rOf(eId)}, ${rOf(sId)}, STU.settings])`) : null);
    const pLock = pTook.every(Boolean) ? await sp(C, `(setEdit(true), select('${pId}'), itemAct('turn'), itemAct('psize', 2), deleteItem('${pId}'), select(''), [STU.items.has('${pId}'), JSON.stringify((STU.items.get('${pId}') || { rec: {} }).rec.q), String((STU.items.get('${pId}') || { rec: { size: [] } }).rec.size)])`) : null;
    const hHide = await H.waitForFunction(() => (window.__hk || []).some(x => x[0] === 'hide' && x[1] === true), null, { timeout: 10000 }).then(() => true, () => false);
    await sp(A, 'saveLayout()');
    const pSaved = await sUntil(A, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const pL = layoutOf() || {}, pLs = (pL.shapes || []).find(x => x.id === pId), pLe = (pL.empties || []).find(x => x.id === eId);
    check('studio: a shape that hides things and an empty with a sound following it, made on a page, the shape locked and the other circles hidden on another, reach every page and the headset (the same records, the sound at the empty), the lock refuses a third page\'s card, the headset at the circle tells its shell to hide the other circles, and the saved layout.json carries shapes, empties and settings',
      !!pr && pTook.every(Boolean) && pRecs.every(r => r === pRecs[0]) && JSON.stringify(pLock) === JSON.stringify([true, '[0,0,0,1]', '0.8,0.8,0.8']) && hHide && pSaved &&
        !!pLs && pLs.locked === true && pLs.look === 'hide' && !!pLe && !!pL.settings && pL.settings.others === 'hidden',
      JSON.stringify({ pr, pAtB, pTook, recs: pRecs.map(r => r && r.slice(0, 160)), pLock, hHide, pSaved, pLs, pLe, settings: pL.settings, hk: await H.evaluate(() => window.__hk) }));
    if (pr) await sp(B, `(setEdit(true), select('${pId}'), itemAct('lock'), deleteItem('${pId}'), deleteItem('${sId}'), deleteItem('${eId}'), setSetting('others:shown'), select(''), 0)`);
    }

    // ---- motions (v120): a wobble set on the box on one page and an orbit on the figure on another, both 'always': every
    // page and the headset take them (the same records) and, at one room time held on each (HOST.collab.now stubbed: the
    // station's clock), draw each in the same phase (their holders' matrices within 1 mm and 0.001 rad of the first page's),
    // the box neither selected nor carried anywhere; the saved layout.json carries motion. (Set on B and C: A's Undo list,
    // which From another scene counts below, stays short of its 30)
    {
    await sp(B, `(setEdit(true), select(''), itemAct('motion', 'wobble', 'box001'), itemAct('mamount', 1, 'box001'), 0)`);
    const mOn = await sUntil(C, `(STU.items.get('box001') || { rec: {} }).rec.motion`, 10000);
    if (mOn) await sp(C, `(setEdit(true), select(''), itemAct('motion', 'orbit', 'fig001'), 0)`);
    const mTook = [], mAt = [];
    for (const p of [A, B, C, H]) mTook.push(mOn && await sUntil(p, `(() => { const b = STU.items.get('box001'), f = STU.items.get('fig001'); return !!(b && f && b.rec.motion && b.rec.motion.kind === 'wobble' && f.rec.motion && f.rec.motion.kind === 'orbit') && [...STU.items.values()].every(it => !it.gl); })()`, 15000));
    const T = Date.now() + 98765.4321;
    for (const p of [A, B, C, H]) {
      mAt.push(await sp(p, `(() => { const n = HOST.collab.now; HOST.collab.now = () => ${T}; try {
        select(''); const now = performance.now(); itemsStep(0, now); const pb = STUDIO.pose('box001'), pf = STUDIO.pose('fig001');
        return [Math.abs(sceneClock(now) - ${T / 1000}) < 1e-6, pb, pf, JSON.stringify([STU.items.get('box001').rec, STU.items.get('fig001').rec])];
      } finally { HOST.collab.now = n; } })()`));
    }
    // (how far each device's drawn box and figure are from the first page's: places in m, turns in rad)
    const dOf = (a, b) => { if (!a || !b || !a.drawn || !b.drawn) return [Infinity, Infinity]; const d = M => { const m = new Float64Array(16); M.forEach((v, i) => { m[i] = v; }); return m; }, A1 = d(a.drawn), B1 = d(b.drawn);
      const pd = Math.hypot(A1[12] - B1[12], A1[13] - B1[13], A1[14] - B1[14]); let rd = 0; for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) rd = Math.max(rd, Math.abs(A1[i] - B1[i])); return [pd, rd]; };
    const mFar = mAt.every(Boolean) ? mAt.map(m => [dOf(m[1], mAt[0][1]), dOf(m[2], mAt[0][2])].flat()).reduce((a, b) => a.map((v, i) => Math.max(v, b[i]))) : [Infinity];
    const mMoving = mAt.every(m => m && m[0] && m[1] && m[1].moving && !m[1].rests && m[2] && m[2].moving && !m[2].rests && m[3] === mAt[0][3]);
    await sp(A, 'saveLayout()');
    const mSaved = await sUntil(A, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const mL = layoutOf() || {}, mLb = (mL.objects || []).find(x => x.id === 'box001'), mLf = (mL.objects || []).find(x => x.id === 'fig001');
    check(`studio: motions set on two pages (a wobble on the box, an orbit on the figure, always) reach every page and the headset, each drawing them in the same phase at one held room time (within ${mFar.slice(0, 1).concat(mFar.slice(2, 3)).map(v => (v * 1000).toFixed(3)).join(' and ')} mm of the first page's), the records unchanged but for them, and the saved layout.json carries them`,
      !!mOn && mTook.every(Boolean) && mMoving && mFar.every(v => v < 0.001) && mSaved && !!mLb && !!mLb.motion && mLb.motion.kind === 'wobble' && mLb.motion.amount === 15 && !!mLf && !!mLf.motion && mLf.motion.kind === 'orbit',
      JSON.stringify({ mOn: !!mOn, mTook, mFar, mAt: mAt.map(m => m && [m[0], m[1] && [m[1].moving, m[1].rests], m[2] && [m[2].moving, m[2].rests], m[3] === mAt[0][3]]), mSaved, b: mLb && mLb.motion, f: mLf && mLf.motion }));
    await sp(B, `(itemAct('motion', 'none', 'box001'), itemAct('motion', 'none', 'fig001'), select(''), 0)`);
    }

    // ---- a recorded path (v120): the headset records the box's movement (Record its movement armed on its card, a grip on
    // nothing, the hand swinging it for 2 s at 30 frames a second, the recorder's clock the test's); let go, the path is in
    // its record (its place unchanged) and reaches every page; at one room time held on each (HOST.collab.now stubbed, half
    // way through the path's loop), every page and the headset draw the box at the same pose (within 1 mm and 0.001 rad of
    // the first page's), away from where it is placed. (Recorded on the headset, taken back on B: A's Undo list stays short.
    // First every device has B's last write of the box, the motions taken off: a write of the same record still on its way
    // from B would land after the headset's and take the path away again, the last writer winning)
    {
    for (const p of [A, B, C, H]) await sUntil(p, `(() => { const b = STU.items.get('box001'), f = STU.items.get('fig001'); return !!(b && f) && !b.rec.motion && !f.rec.motion && !b.gl; })()`, 15000);
    await sleep(1000);
    const rRec = await sp(H, `(() => {
      const V = (...a) => new THREE.Vector3(...a), it = STU.items.get('box001'), a = XR.ctrls[0], rc = recClock, p0 = JSON.stringify(it.rec.p);
      let T = 1000; recClock = () => T;
      try {
        setEdit(true); select('box001'); itemAct('recArm');
        const armed = XR.rec === 'box001', w = it.holder.getWorldPosition(V());
        const put = p => { a.g.matrix.compose(p, new THREE.Quaternion(), V(1, 1, 1)); a.o.setFromMatrixPosition(a.g.matrix); };
        a.src = { targetRayMode: 'tracked-pointer', handedness: 'right', gamepad: { axes: [0, 0, 0, 0], buttons: [] } }; a.g.visible = true;
        put(w.clone().add(V(0.3, 0.2, 0.6))); a.hover = null; xrGrab(a, true);
        const began = !!REC;
        for (let i = 1; i <= 60; i++) { T += 1000 / 30; put(w.clone().add(V(0.3 + 0.5 * Math.sin(i / 10), 0.2 + 0.01 * i, 0.6))); carry(a, 1 / 30); }
        xrGrab(a, false);
        a.src = null; a.g.visible = false; a.hover = null; select('');
        const P = it.rec.path;
        return { armed, began, keys: P ? P.k.length : 0, D: P ? pathLen(P) : 0, same: JSON.stringify(it.rec.p) === p0, note: REC_NOTE.text };
      } finally { recClock = rc; }
    })()`);
    const rTook = [];
    for (const p of [A, B, C]) rTook.push(rRec.keys > 1 && await sUntil(p, `(() => { const b = STU.items.get('box001'); return !!(b && b.rec.path && b.rec.path.k.length === ${rRec.keys}) && !b.gl; })()`, 15000));
    const D = rRec.D || 1, T = (Math.round(Date.now() / 1000 / D) * D + D / 2) * 1000, rAt = [];
    for (const p of [A, B, C, H]) {
      rAt.push(await sp(p, `(() => { const n = HOST.collab.now; HOST.collab.now = () => ${T}; try {
        select(''); const now = performance.now(); itemsStep(0, now); const pb = STUDIO.pose('box001');
        return [pb, JSON.stringify(STU.items.get('box001').rec)];
      } finally { HOST.collab.now = n; } })()`));
    }
    const dOf = (a, b) => { const pd = Math.hypot(a.drawn[12] - b.drawn[12], a.drawn[13] - b.drawn[13], a.drawn[14] - b.drawn[14]); let rd = 0; for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) rd = Math.max(rd, Math.abs(a.drawn[i] - b.drawn[i])); return [pd, rd]; };
    const rFar = rAt.every(r => r && r[0] && r[0].drawn) ? rAt.map(r => dOf(r[0], rAt[0][0])).reduce((a, b) => a.map((v, i) => Math.max(v, b[i]))) : [Infinity, Infinity];
    const rMoved = rAt.every(r => r && r[0] && r[0].moving && r[1] === rAt[0][1]) && Math.hypot(rAt[0][0].drawn[12] - rAt[0][0].placed[12], rAt[0][0].drawn[13] - rAt[0][0].placed[13], rAt[0][0].drawn[14] - rAt[0][0].placed[14]) > 0.05;
    check(`studio: a path recorded on the headset (${rRec.keys} keys over ${rRec.D} s, its place unchanged) reaches every page, and at one held room time the pages and the headset draw the box at the same pose (within ${(rFar[0] * 1000).toFixed(3)} mm of the first page's), along its path`,
      rRec.armed && rRec.began && rRec.keys > 1 && rRec.same && Math.abs(rRec.D - 2) < 0.002 && rTook.every(Boolean) && rMoved && rFar[0] < 0.001 && rFar[1] < 0.001,
      JSON.stringify({ rRec, rTook, rFar, rAt: rAt.map(r => r && [r[0] && r[0].moving, r[1] === rAt[0][1]]) }));
    await sp(B, `(setEdit(true), itemAct('recDel', null, 'box001'), select(''), 0)`);
    }

    // ---- a ten-minute recording and a voice (v125): C records the box's movement for 10 minutes on the page (the recorder's
    // clock the test's), kept as the file recordings/Box-1.json through the relay; every page and the headset take its record
    // (the same src, len and n), read the file from the relay and, at one room time held on each, draw the box at the same
    // pose (within 1 mm of C's). Then C records it again with its voice (Chromium's fake microphone, real time): the path and
    // the voice's sound (sounds/Box-voice-1.wav, following the box, sync box001) reach everyone; at one room time held on each
    // every device puts the voice at the same moment of its file (within 1 ms), and with the sound on, B and C hear it where
    // the room's clock says (within 50 ms). (C's own Undo list; the items taken away after)
    {
    for (const p of [A, B, C, H]) await sUntil(p, `(() => { const b = STU.items.get('box001'); return !!b && !b.rec.path && !b.gl; })()`, 15000);
    await sleep(500);
    const lRec = await sp(C, `(() => {
      const it = STU.items.get('box001'), H = it.holder, rc = recClock, p0 = H.position.clone();
      let T = 1000; recClock = () => T;
      try {
        setEdit(true); select('box001'); itemAct('rec');
        const began = !!(REC && REC.by === 'page'), cap = REC ? REC.cap : 0;
        for (let i = 1; i <= 18100 && REC; i++) { T += 1000 / 30; const a = 2 * Math.PI * (i / 30) / 20; H.position.set(p0.x + Math.sin(a), p0.y + 0.2 * Math.sin(a / 3), p0.z + 1 - Math.cos(a)); H.quaternion.setFromEuler(new THREE.Euler(0, a / 2, 0)); recStep(); }
        select('');
        return { began, cap, left: !!REC };
      } finally { recClock = rc; }
    })()`);
    const lKept = lRec.began && await sUntil(C, `(() => { const b = STU.items.get('box001'); return !KEEP.has('box001') && !!(b.rec.path && b.rec.path.src); })()`, 60000);
    const lP = lKept ? await sp(C, `STU.items.get('box001').rec.path`) : null, lTook = [];
    for (const p of [A, B, H]) lTook.push(!!lP && await sUntil(p, `(() => { const b = STU.items.get('box001'), P = b && b.rec.path, f = P && STUDIO.pf(P.src); return !!(P && P.src === '${lP && lP.src}' && P.n === ${lP ? lP.n : 0} && f && f.state === 'ok' && f.n === P.n) && !b.gl; })()`, 20000));
    const lT = (Math.round(Date.now() / 1000) + 123.456) * 1000, lAt = [];
    for (const p of [C, A, B, H]) {
      lAt.push(await sp(p, `(() => { const n = HOST.collab.now; HOST.collab.now = () => ${lT}; try {
        select(''); const now = performance.now(); itemsStep(0, now); return STUDIO.pose('box001');
      } finally { HOST.collab.now = n; } })()`));
    }
    const pd = (a, b) => Math.hypot(a.drawn[12] - b.drawn[12], a.drawn[13] - b.drawn[13], a.drawn[14] - b.drawn[14]);
    const lFar = lAt.every(r => r && r.drawn) ? Math.max(...lAt.map(r => pd(r, lAt[0]))) : Infinity;
    const lMoved = lAt.every(r => r && r.moving) && lAt[0] && lAt[0].drawn && Math.hypot(lAt[0].drawn[12] - lAt[0].placed[12], lAt[0].drawn[13] - lAt[0].placed[13], lAt[0].drawn[14] - lAt[0].placed[14]) > 0.05;
    const lFile = (() => { try { const j = JSON.parse(fs.readFileSync(path.join(SC, 'test', 'recordings', 'Box-1.json'), 'utf8')); return [j.n, j.k.length, j.len]; } catch (e) { return null; } })();
    check(`studio: a ten-minute recording made on a page (${lP ? lP.n : 0} keys over ${lP ? lP.len : 0} s) is kept as the file recordings/Box-1.json through the relay; every page and the headset take its record, read the file and, at one held room time, draw the box at the same pose (within ${(lFar * 1000).toFixed(3)} mm of the first page's)`,
      lRec.began && lRec.cap === 600 && !lRec.left && !!lP && lP.src === 'recordings/Box-1.json' && lP.n > 600 && lP.len > 599 && lTook.every(Boolean) && lMoved && lFar < 0.001 && !!lFile && lFile[0] === lP.n && lFile[1] === lP.n && lFile[2] === lP.len,
      JSON.stringify({ lRec, lKept, lP, lTook, lFar, lMoved, lFile }));
    // the voice: recorded with C's fake microphone, 4 s in real time (0.6 s still, then round)
    await C.evaluate(() => HOST.audio.mute(false));
    await B.evaluate(() => HOST.audio.mute(false));
    await sp(C, `(setEdit(true), select('box001'), itemAct('recVoice'), 0)`);
    const vOn = await sUntil(C, 'VOICE.on && !VOICE.asking', 15000);
    if (vOn) {
      await sp(C, `(recClock = () => performance.now(), select('box001'), itemAct('rec'), window.__vr = { p0: STU.items.get('box001').holder.position.clone(), r0: performance.now() }, 0)`);
      await sUntil(C, `!!(REC && REC.v && REC.v.state === 'on')`, 10000);
      await sp(C, `(window.__vr.iv = setInterval(() => { if (!REC) return; const s = Math.max(0, (performance.now() - window.__vr.r0) / 1000 - 0.6), a = 2 * Math.PI * s / 3, H = STU.items.get('box001').holder, p0 = window.__vr.p0; H.position.set(p0.x + 0.5 * Math.sin(a), p0.y, p0.z + 0.5 - 0.5 * Math.cos(a)); recStep(); }, 20), 0)`);
      await sleep(4000);
      await sp(C, `(clearInterval(window.__vr.iv), itemAct('recStop'), select(''), 0)`);
    }
    const vKept = vOn && await sUntil(C, `!KEEP.has('box001') && !!voiceOf('box001') && !!STU.items.get('box001').rec.path.k`, 30000);
    const vRec = vKept ? await sp(C, `(() => { const s = voiceOf('box001'); return { id: s.id, rec: s.rec }; })()`) : null, vTook = [];
    for (const p of [A, B, H]) vTook.push(!!vRec && await sUntil(p, `(() => { const s = STU.items.get('${vRec && vRec.id}'), F = s && s.F; return !!(s && JSON.stringify(s.rec) === ${JSON.stringify(JSON.stringify(vRec && vRec.rec))} && F && (F.state === 'ready' || F.state === 'bytes' || F.state === 'decoding') && STU.items.get('box001').rec.path && STU.items.get('box001').rec.path.k); })()`, 20000));
    // (at one held room time every device puts the voice at the same moment of its file)
    const vT = (Math.round(Date.now() / 1000) + 61.234) * 1000, vAt = [];
    for (const p of [C, A, B, H]) vAt.push(!!vRec && await sp(p, `(() => { const n = HOST.collab.now; HOST.collab.now = () => ${vT}; try { select(''); const it = STU.items.get('${vRec && vRec.id}'), s = syncAt(it, performance.now(), 600); return s ? s.at : null; } finally { HOST.collab.now = n; } })()`));
    const vFar = vAt.every(x => typeof x === 'number') ? Math.max(...vAt.map(x => Math.abs(x - vAt[0]))) : Infinity;
    // (and with the sound on, B and C hear it where the room's clock says)
    const vHeard = [];
    for (const p of [C, B]) {
      const ok = !!vRec && await sUntil(p, `!!STUDIO.voice('${vRec && vRec.id}').playing`, 20000);
      vHeard.push(ok ? await sp(p, `(() => { const s = STUDIO.voice('${vRec.id}'); return s.now && s.log && s.voiceNow != null ? s.voiceNow - ((s.log.skip || 0) + s.now.e) : null; })()`) : null);
    }
    const vWav = (() => { try { const b = fs.readFileSync(path.join(SC, 'test', 'sounds', 'Box-voice-1.wav')); return [b.toString('latin1', 0, 4), b.readUInt16LE(22), b.readUInt32LE(24)]; } catch (e) { return null; } })();
    check(`studio: a voice recorded with the movement on a page (Chromium's fake microphone) reaches every page and the headset as a sound following the box (sync box001, ${vWav ? 'a mono WAV' : 'no file'}); at one held room time every device puts it at the same moment of its file (within ${(vFar * 1000).toFixed(3)} ms), and B and C hear it where the room's clock says (${vHeard.map(x => (x == null ? '?' : (x * 1000).toFixed(1) + ' ms')).join(', ')})`,
      vOn && vKept && !!vRec && vRec.rec.sync === 'box001' && vRec.rec.on === 'box001' && vRec.rec.file === 'sounds/Box-voice-1.wav' && vTook.every(Boolean) && vFar < 0.001 && vHeard.every(x => typeof x === 'number' && Math.abs(x) <= 0.05) && !!vWav && vWav[0] === 'RIFF' && vWav[1] === 1,
      JSON.stringify({ vOn, vKept, vRec, vTook, vAt, vHeard, vWav, note: await sp(C, 'REC_NOTE.text') }));
    await C.evaluate(() => HOST.audio.mute(true));
    await B.evaluate(() => HOST.audio.mute(true));
    await sp(C, `(VOICE.on && itemAct('recVoice', null, 'box001'), voiceOf('box001') && deleteItem(voiceOf('box001').id), itemAct('recDel', null, 'box001'), select(''), 0)`);
    }

    // ---- a long sound (25 s) streamed: an element on the shell's context, nothing decoded; another device, muted, silent
    await B.evaluate(() => HOST.audio.mute(false));
    await sp(B, `(X.tab = 'scene', renderPanes(), 0)`);
    await B.click('#explore .tabs button[data-tab="scene"]', { timeout: 5000 }).catch(() => {});   // (a tap: the sound may start)
    const lid = await sp(B, `addSound('sounds/long.wav')`);
    const streamed = !!lid && await sUntil(B, `(() => { const it = STU.items.get('${lid}'); return !!(it && it.st && !it.st.el.paused && it.gt > 0); })()`, 20000);
    const ls = await sp(B, `(() => { const F = SND.get('sounds/long.wav'), it = STU.items.get('${lid}'); return { F: F ? [F.state, F.stream, Math.round(F.dur), !!F.buf, !!F.bytes].join() : '', el: !!(it && it.st && it.st.el.src.includes('sounds/long.wav')) }; })()`);
    const aQuiet = !!lid && await sUntil(A, `!!STU.items.get('${lid}')`, 5000) && await sp(A, `(() => { const it = STU.items.get('${lid}'); return HOST.audio.muted && !(it.st && !it.st.el.paused); })()`);
    check('studio: a 25 s sound placed on a page is streamed there (an element, no decoded buffer, playing); it reaches the others, and a device with its sound off plays nothing',
      streamed && ls.F === 'stream,true,25,false,false' && ls.el && aQuiet, JSON.stringify({ lid, streamed, ls, aQuiet }));
    await B.evaluate(() => HOST.audio.mute(true));
    await sp(B, `(deleteItem('${lid}'), 0)`);

    // ---- From another scene: a scene of the relay's (shelf, made now) holds an FBX naming its picture and an OBJ with its
    // MTL and picture outside originals/; a page at the station copies each into the open scene through its Add pane (the
    // picture with the FBX at the same paths; the OBJ and what it names under originals/, the only place an upload may put
    // an OBJ), and places it, one Undo step; every page and the headset take it, its model in (the FBX with its picture); a
    // second copy of the FBX gets a new name and keeps this scene's picture; the headset's Add pane offers it too
    {
    const SH = path.join(SC, 'shelf');
    fs.mkdirSync(path.join(SH, 'props'), { recursive: true }); fs.mkdirSync(path.join(SH, 'crates'), { recursive: true });
    fs.copyFileSync(path.join(TEST, 'test', 'figure.fbx'), path.join(SH, 'props', 'statue.fbx'));
    fs.copyFileSync(path.join(TEST, 'test', 'figure.png'), path.join(SH, 'props', 'figure.png'));
    for (const f of ['crate.obj', 'crate.mtl', 'crate.png']) fs.copyFileSync(path.join(TEST, 'test', 'originals', f), path.join(SH, 'crates', f));
    const shSeen = await sUntil(A, `SRC.scenes.some(s => s.name === 'shelf')`, 15000);
    await sp(A, `(setEdit(true), select(''), X.tab = 'add', act('from'), act('fromScene', 'shelf'), renderPanes(), 0)`);
    const listed = await sUntil(A, `!!FROM.files && !FROM.loading && fromLists(FROM.files).models.map(f => f.path).join() === 'crates/crate.obj,props/statue.fbx'`, 10000);
    await sp(A, '(renderPanes(), 0)');
    // (a copy placed selects it, which shows its card: the Add pane again before each press)
    const u0 = await sp(A, 'UNDO.length'), copiedAs = async (want, li) => (await sp(A, `(X.tab = 'add', renderPanes(), 0)`), await click(A, `#pane-add [data-act="fromFile"][data-v="${li}"]`)) &&
      await sUntil(A, `!!STUDIO.copied && STUDIO.copied.path === ${JSON.stringify(want)} && !FROM.busy`, 30000);
    const c1 = await copiedAs('props/statue.fbx', 'props/statue.fbx'), cp1 = await sp(A, '[STUDIO.copied, UNDO.length, FROM.note]');
    const same = f => fs.existsSync(path.join(SC, 'test', f)) && fs.readFileSync(path.join(SC, 'test', f)).equals(fs.readFileSync(path.join(SH, f)));
    const id1 = cp1[0] && cp1[0].id, took1 = [];
    for (const p of [A, B, C, H]) took1.push(!!id1 && await sUntil(p, `(() => { const it = STU.items.get('${id1}'); return !!(it && it.rec.file === 'props/statue.fbx' && it.model && it.E && it.E.texPaths.has('props/figure.png')); })()`, 40000));
    check('studio: From another scene on a page at the station copies an FBX of the relay\'s shelf scene into the open scene with the picture it names (the same paths, the same bytes), places it (one Undo step), and every page and the headset take it, its picture found',
      shSeen && listed && c1 && JSON.stringify(cp1[0].copied) === '["props/figure.png"]' && !cp1[0].kept.length && cp1[1] === u0 + 1 && same('props/statue.fbx') && same('props/figure.png') && took1.every(Boolean),
      JSON.stringify({ shSeen, listed, c1, cp1, u0, took1 }));
    const c2 = await copiedAs('originals/crates/crate.obj', 'crates/crate.obj'), cp2 = await sp(A, 'STUDIO.copied'), id2 = cp2 && cp2.id;
    const objIn = [];
    for (const p of [A, H]) objIn.push(!!id2 && await sUntil(p, `(() => { const it = STU.items.get('${id2}'); return !!(it && it.rec.file === 'originals/crates/crate.obj' && it.model); })()`, 40000));
    const c3 = await copiedAs('props/statue 2.fbx', 'props/statue.fbx'), cp3 = await sp(A, 'STUDIO.copied');
    const hFrom = await sp(H, `(() => { X.tab = 'add'; X.scroll = {}; const seen = new Set(); for (let off = 0; off < 6000; off += 150) { X.scroll.add = off; for (const P of XR.panels) { P.last = ''; P.t = -1e9; panelTick(P, performance.now() + 1e6); } for (const r of XR.main.regions) seen.add(r.id); } X.scroll = {}; return seen.has('from'); })()`);
    check('studio: an OBJ copied from the shelf goes under originals/ with its MTL and picture (an upload may put an OBJ only there) and its model loads; a second copy of the FBX gets a new name and keeps this scene\'s picture; the headset\'s Add pane offers From another scene',
      c2 && JSON.stringify(cp2.copied.slice().sort()) === '["originals/crates/crate.mtl","originals/crates/crate.png"]' && ['crate.obj', 'crate.mtl', 'crate.png'].every(f => fs.existsSync(path.join(SC, 'test', 'originals', 'crates', f))) &&
        !fs.existsSync(path.join(SC, 'test', 'crates')) && objIn.every(Boolean) && c3 && JSON.stringify(cp3.kept) === '["props/figure.png"]' && !cp3.copied.length && fs.existsSync(path.join(SC, 'test', 'props', 'statue 2.fbx')) && hFrom,
      JSON.stringify({ c2, cp2, objIn, c3, cp3, hFrom }));
    await sp(A, `(${JSON.stringify([id1, id2, cp3 && cp3.id])}.forEach(i => i && deleteItem(i)), FROM.open = false, select(''), X.tab = 'scene', 0)`);
    }

    // ---- the scene on the room's frame (v125; the owner, 8 November 2026: "align all things to the room marks and have the
    // circle only be the entry"): the headset at the studio's circle (not at the room's origin) draws every item where its
    // record puts it in room coordinates (its world place turned back through the headset's room frame, within 1 mm); the
    // circle moved 2 m and turned 90 degrees as the page's room map moves it, the items stay where they are in the room
    // (frame by frame while the circle glides there) and the headset stays at its station, its rig at the new spot; Move
    // the scene to this circle on a page (its Scene pane, editing on) refused while an item is locked (it says which), then
    // moving every item to the circle's spot transform of its old place (within 1 mm), one Undo step, every device's
    // records the same and the headset drawing them there; Undo takes it back. Set up first, so that nothing from the
    // round's earlier steps moves them: the four items without a motion, a path or a behaviour, nothing locked in place,
    // no cube listing them (shown on every device), and the circle moved to a known spot away from the room's origin. Since
    // SM (the owner, 8 December 2026: "Move them too") a screen, a link card and a data network (its card left beside it, V2)
    // are added here and move with the rest
    {
    const IDS = ['box001', 'fig001', 'cube01', 'snd001', 'scr001', 'lnk001', 'dnt001'];
    await sp(B, `(() => { setEdit(true); select('');
      change(() => {
        putItem('scr001', 'v', norm('v', { name: 'Screen', p: [0.8, 1.6, -2.2], q: [0, 0.2588, 0, 0.9659], w: 1.2, list: ['tone.wav'] }));
        putItem('lnk001', 'k', norm('k', { name: 'Link card', p: [-0.6, 1.4, -1.8], q: [0, -0.3827, 0, 0.9239], title: 'Network stories', to: 'https://stories.lbi-netmed.com/' }));
        putItem('dnt001', 'w', norm('w', { name: 'Data network', p: [1.4, 1.1, -0.6], q: [0, 0.5, 0, 0.866], w: 1.5, src: 'data/none', card: { p: [2.3, 1.2, -0.4], q: [0, 0.5, 0, 0.866], ts: 1765000000000 } }));
      });
      const ids = ${JSON.stringify(IDS)};
      for (const it of [...STU.items.values()]) {
        const patch = {};
        if (ids.includes(it.id)) for (const k of ['motion', 'path', 'behaviour']) if (it.rec[k] !== undefined) patch[k] = undefined;
        if (it.rec.locked) patch.locked = undefined;
        if (it.kind === 'c' && (it.rec.show.concat(it.rec.hide)).some(i => ids.includes(i))) { patch.show = it.rec.show.filter(i => !ids.includes(i)); patch.hide = it.rec.hide.filter(i => !ids.includes(i)); }
        if (Object.keys(patch).length) setRec(it.id, patch);
      }
      return 0; })()`);
    const plain = `(() => { const ids = ${JSON.stringify(IDS)}, all = [...STU.items.values()];
      return ids.every(i => { const it = STU.items.get(i); return !!it && !it.gl && it.rec.motion === undefined && it.rec.path === undefined && it.rec.behaviour === undefined && (it.kind === 'c' || it.shown); }) &&
        !all.some(it => it.rec.locked || (it.kind === 'c' && it.rec.show.concat(it.rec.hide).some(i => ids.includes(i)))); })()`;
    // (the headset's frames are the test's: stepped while it waits, so its items take the room's records, glide and show)
    const isPlain = [];
    for (const p of [A, B, C]) isPlain.push(await sUntil(p, plain, 15000));
    isPlain.push(await until(H, s => { window.__xr.step(); try { return !!HOST.cur.peek(s); } catch (e) { return false; } }, plain, 15000));
    const S0 = { x: 1.6, z: -0.9, yaw: 0.7 };
    await B.evaluate(([id, to]) => HOST.collab.move(id, to), [sid, S0]);
    // where the headset draws each item, in room coordinates (a frame of its own, the renderer told it presents for it)
    const hRoom = () => H.evaluate(ids => {
      const X = window.__xr, xr = HOST.renderer.xr, P = s => HOST.cur.peek(s);
      X.step();
      xr.isPresenting = true;
      try { P('(xrPlace(orbit.cur), GL.rig.updateMatrixWorld(true), GL.world.updateMatrixWorld(true), 0)'); } finally { xr.isPresenting = false; }
      const out = {};
      for (const id of ids) {
        const it = P(`STU.items.get('${id}')`);
        if (!it) continue;
        const w = it.holder.getWorldPosition(new THREE.Vector3()), r = HOST.room.toRoom(w);
        out[id] = { at: [r.x, r.y, r.z], p: it.rec.p.slice() };
      }
      const rig = HOST.room.toRoom(P('GL.rig').getWorldPosition(new THREE.Vector3()));
      return { out, atSt: P('XR.atSt'), mine: HOST.collab.mine(), placing: HOST.room.placing(), rig: [rig.x, rig.y, rig.z] };
    }, IDS);
    const off = R0 => Math.max(...Object.values(R0.out).map(o => dist(o.at, o.p)));
    let R0 = await hRoom();
    for (let k = 0; k < 40 && dist(R0.rig, [S0.x, 1.6, S0.z]) > 0.002; k++) { await frames(H, 100); R0 = await hRoom(); }
    const st0 = await A.evaluate(id => HOST.collab.station(id), sid);
    check(`studio: set up (no motion, path, behaviour or lock, no cube listing them) and its circle moved to (${st0.x.toFixed(2)}, ${st0.z.toFixed(2)}, turned ${st0.yaw.toFixed(2)}), away from the room's origin, the headset there draws every item where its record puts it in room coordinates (within ${(off(R0) * 1000).toFixed(3)} mm)`,
      isPlain.every(Boolean) && Math.abs(st0.x - S0.x) < 0.01 && Math.abs(st0.z - S0.z) < 0.01 && angle(st0.yaw, S0.yaw) < 0.01 && dist(R0.rig, [S0.x, 1.6, S0.z]) < 0.002 &&
        R0.atSt && R0.mine === sid && Object.keys(R0.out).length === IDS.length && off(R0) < 0.001, JSON.stringify({ isPlain, st0, R0 }));
    // the circle moved 2 m and turned a quarter, as the room map moves it (from a page)
    const to = { x: st0.x + 2, z: st0.z, yaw: st0.yaw + Math.PI / 2 };
    await B.evaluate(([id, to]) => HOST.collab.move(id, to), [sid, to]);
    let worst = 0, R1 = null;
    for (let k = 0; k < 40; k++) { R1 = await hRoom(); worst = Math.max(worst, off(R1)); await sleep(30); }
    for (let k = 0; k < 30 && dist(R1.rig, [to.x, 1.6, to.z]) > 0.002; k++) { await frames(H, 100); R1 = await hRoom(); worst = Math.max(worst, off(R1)); }
    const st1 = await A.evaluate(id => HOST.collab.station(id), sid);
    check(`studio: the circle moved 2 m and turned 90 degrees on a page (as its room map moves it): every item stays where it is in the room on the headset, frame by frame while the circle glides there (within ${(worst * 1000).toFixed(3)} mm), and the headset stays at its station, its rig at the new spot`,
      Math.abs(st1.x - to.x) < 0.01 && angle(st1.yaw, to.yaw) < 0.01 && worst < 0.001 && R1.atSt && R1.mine === sid && R1.placing && dist(R1.rig, [to.x, 1.6, to.z]) < 0.002, JSON.stringify({ st1, worst, R1 }));
    // Move the scene to this circle (a page's Scene pane): refused while an item is locked, then every item moved there
    const recs = p => sp(p, `JSON.stringify([...STU.items.values()].filter(it => it.kind !== 'g').map(it => [it.id, it.rec]).sort((a, b) => (a[0] < b[0] ? -1 : 1)))`);
    const before = JSON.parse(await recs(A));
    await sp(A, `(setEdit(true), select('box001'), itemAct('lock'), select(''), X.tab = 'scene', renderPanes(), 0)`);
    // (Undo told by the list's length and its last step's content: A's list emptied here, so it can grow, never full)
    const undoNow = () => sp(A, `[UNDO.length, JSON.stringify((UNDO[UNDO.length - 1] || []).map(u => [u.id, u.kind, u.before]).sort((a, b) => (a[0] < b[0] ? -1 : 1)))]`);
    const locked0 = await sp(A, `STU.items.get('box001').rec.locked === true`);
    await sp(A, `(UNDO.length = 0, 0)`);
    const pr1 = await click(A, '#pane-scene [data-act="circle"]');
    const refused = await sp(A, `[CIRC.note, JSON.stringify(STU.items.get('box001').rec.p)]`);
    const u1 = await undoNow();
    await sp(A, `(select('box001'), itemAct('lock'), select(''), X.tab = 'scene', renderPanes(), 0)`);
    const u2 = await undoNow(), unl = await recs(A);
    const pr2 = await click(A, '#pane-scene [data-act="circle"]');
    const u3 = await undoNow();
    const KS = ['o', 'p', 'e', 'c', 's', 'd', 'v', 'k', 'w'];   // (every kind with a place: GROUP_KINDS; SM added screens, link cards and data networks)
    const nMoved = await sp(A, `[...STU.items.values()].filter(it => ${JSON.stringify(KS)}.includes(it.kind)).length`);
    // (the move's step: every item it moved, once each, each with its record as it was just before the move)
    const unlMap = new Map(JSON.parse(unl)), step3 = JSON.parse(u3[1]);
    const stepOk = step3.length === nMoved && new Set(step3.map(u => u[0])).size === nMoved &&
      step3.every(([id, kind, b]) => KS.includes(kind) && unlMap.has(id) && JSON.stringify(b) === JSON.stringify(unlMap.get(id)));
    const c = Math.cos(st1.yaw), sn = Math.sin(st1.yaw), want = {};
    for (const [id, r] of before) if (IDS.includes(id) && !(r.on)) want[id] = [st1.x + c * r.p[0] + sn * r.p[2], r.p[1], st1.z - sn * r.p[0] + c * r.p[2]];
    const after = await recs(A), same = [];
    for (const p of [B, C, H]) same.push(await sUntil(p, `${JSON.stringify(after)} === JSON.stringify([...STU.items.values()].filter(it => it.kind !== 'g').map(it => [it.id, it.rec]).sort((a, b) => (a[0] < b[0] ? -1 : 1)))`, 10000));
    const A2 = new Map(JSON.parse(after)), mvd = Math.max(...Object.entries(want).map(([id, w]) => dist(A2.get(id).p, w)));
    const cubeYaw = A2.get('cube01') ? A2.get('cube01').yaw : null, cube0 = before.find(b => b[0] === 'cube01')[1].yaw;
    // (SM: the screen's, the link card's and the data network's turns turned with it, and the data network's card where it was
    // left moved and turned as its network, its moment kept)
    const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
    const qa = (a, b) => { const n = x => Math.hypot(...x), d = Math.abs(a.reduce((s, v, i) => s + v * b[i], 0)) / (n(a) * n(b)); return 2 * Math.acos(Math.min(1, d)); };
    const ry = [0, Math.sin(st1.yaw / 2), 0, Math.cos(st1.yaw / 2)], B0 = new Map(before), turns = {};
    for (const id of ['scr001', 'lnk001', 'dnt001']) turns[id] = B0.has(id) && A2.has(id) ? +qa(A2.get(id).q, qm(ry, B0.get(id).q)).toFixed(5) : null;
    const cb = B0.has('dnt001') && B0.get('dnt001').card, ca = A2.has('dnt001') && A2.get('dnt001').card;
    const card = cb && ca ? [+dist(ca.p, [st1.x + c * cb.p[0] + sn * cb.p[2], cb.p[1], st1.z - sn * cb.p[0] + c * cb.p[2]]).toFixed(5), +qa(ca.q, qm(ry, cb.q)).toFixed(5), ca.ts === cb.ts] : null;
    const smOk = ['scr001', 'lnk001', 'dnt001'].every(id => want[id] && turns[id] !== null && turns[id] < 0.001) && !!card && card[0] < 0.001 && card[1] < 0.001 && card[2];
    // (the room's records glide in over 0.25 s on the headset's own frames: drawn once they have landed)
    let R2 = await hRoom();
    for (let k = 0; k < 40 && off(R2) >= 0.001; k++) { await sleep(250); R2 = await hRoom(); }
    check(`studio: Move the scene to this circle on a page is refused while an item is locked (it says which, nothing changes), then moves every item to the circle's spot transform of its old place (within ${(mvd * 1000).toFixed(3)} mm; the cube turned with it; a screen, a link card and a data network turned with it too, the data network's card where it was left with it), one Undo step, every device's records the same and the headset drawing them there (within ${(off(R2) * 1000).toFixed(3)} mm)`,
      locked0 && pr1 && /Box/.test(refused[0]) && /locked/.test(refused[0]) && u1[0] === 0 && refused[1] === JSON.stringify(before.find(b => b[0] === 'box001')[1].p) &&
        u2[0] === 1 && pr2 && u3[0] === u2[0] + 1 && stepOk && Object.keys(want).length >= 6 && mvd < 0.001 && angle(cubeYaw, cube0 + st1.yaw) < 0.001 && smOk && same.every(Boolean) && off(R2) < 0.001,
      JSON.stringify({ locked0, pr1, refused, u1: u1[0], u2: u2[0], u3: u3[0], stepOk, step3: step3.map(u => u[0]), nMoved, pr2, mvd, cubeYaw, cube0, yaw: st1.yaw, turns, card, same, note: await sp(A, 'CIRC.note'), R2 }));
    await sp(A, 'undo()');
    const back = [];
    for (const p of [A, B, C, H]) back.push(await sUntil(p, `${JSON.stringify(JSON.stringify(before))} === JSON.stringify([...STU.items.values()].filter(it => it.kind !== 'g').map(it => [it.id, it.rec]).sort((a, b) => (a[0] < b[0] ? -1 : 1)))`, 10000));
    check('studio: Undo takes the move back on every page and the headset (the data network\'s card too, as it was)', back.every(Boolean), JSON.stringify({ back }));
    await sp(B, `(deleteItems(['scr001', 'lnk001', 'dnt001']), select(''), 0)`);   // (SM's three gone again: the round goes on as before)
    }

    // ---- a circle made for one scene, as the shell writes it (st.<id> with the studio, st.<id>.x naming the scene, in one
    // batch): two pages following it open that scene and write its saved layout alike (each item once in the room), and
    // the first station keeps its own scene
    {
    fs.writeFileSync(path.join(SC, 'quiet', 'layout.json'), JSON.stringify({ studio: 1, scene: 'quiet', saved: new Date().toISOString(),
      sounds: [{ id: 'qtone1', name: 'Quiet tone', file: 'tone.wav', p: [0, 1.2, -1.5], vol: 0.5, r: 1.5, loop: true, start: 'always' }],
      cubes: [{ id: 'qcube1', name: 'Quiet cube', p: [0, 1, 0], yaw: 0, size: [1, 2, 1], mode: 'while', show: ['qtone1'], hide: [] }] }));
    const nid = 'quiet' + Math.floor(Math.random() * 1e6).toString(36);
    await A.evaluate(id => HOST.collab.publish([['st.' + id, { story: 'studio', x: 6, z: -6, yaw: 0 }], ['st.' + id + '.x', { scene: 'quiet' }]]), nid);
    // (each page follows it once it has the station: a follow of a station a page has not heard of yet does nothing)
    let nSeen = true;
    for (const p of [B, C]) { nSeen = await until(p, id => !!HOST.collab.station(id), nid, 5000) && nSeen; await p.evaluate(i => HOST.collab.follow(i), nid); }
    const qOpen = [];
    for (const p of [B, C]) qOpen.push(await sUntil(p, `atStation() && STU.scene === 'quiet' && STU.listing === 'ok' && STU.items.size === 2 && STU.items.has('qtone1') && STU.items.has('qcube1')`, 20000));
    await sleep(1500);
    const qRoom = ((await (await fetch(sb + 'api/rooms/' + rc)).json()).keys['st.' + nid + '.x'] || {}).v || {};
    const aStill = await sp(A, `[STU.scene, atStation(), STU.items.size]`), qCount = await Promise.all([B, C].map(p => sp(p, 'STU.items.size')));
    check('studio: a circle made for one scene as the shell writes it (st.<id> with the studio and st.<id>.x naming the scene, in one batch): two pages following it open that scene and write its saved layout alike, the room holding each item once; the first station keeps its own scene',
      nSeen && qOpen.every(Boolean) && Object.keys(qRoom).sort().join() === 'c.qcube1,s.qtone1,scene,settings' && qRoom.scene === 'quiet' && qCount.every(n => n === 2) && aStill[0] === 'test' && aStill[1],
      JSON.stringify({ nSeen, qOpen, qRoom: Object.keys(qRoom), qCount, aStill }));
    }

    // ---- New scene from the headset (the shell's keypad, HOST.collab.keypad: stubbed here, giving the name): made on the
    // relay, opened at the headset's station and so on the page following it
    {
    await H.evaluate(() => { window.__kpAsked = null; HOST.collab.keypad = async o => { window.__kpAsked = o; return 'from headset'; }; });
    const hk = await hPanel('scene', 'newscene');
    const madeH = await sUntil(H, `STU.scene === 'from headset' && STU.listing === 'ok' && editOn()`, 15000);
    const aOn = await sUntil(A, `STU.scene === 'from headset' && STU.listing === 'ok'`, 15000);
    const asked = await H.evaluate(() => window.__kpAsked);
    check('studio: New scene on the headset\'s panel asks the shell\'s keypad for the name, makes the scene on the relay and opens it at the station, where the page following it switches to it too',
      hk && madeH && aOn && fs.existsSync(path.join(SC, 'from headset')) && !!asked && asked.title === 'New scene' && asked.max === 64, JSON.stringify({ hk, madeH, aOn, asked }));
    }
    for (const p of pages.splice(0)) await p.context().close().catch(() => {});

    // ---- the relay's /upload: to the Upload pane, a new scene, the test originals converted and sorted into its folders
    const red = await fetch(sb + 'upload', { redirect: 'manual' });
    const loc = red.headers.get('location');
    const U = await sopen(sb + 'upload', { name: 'Ulla', size: { width: 900, height: 640 } });
    await studioIn(U);
    const upTab = await sUntil(U, `X.tab === 'upload' && SRC.state === 'ok' && SRC.kind === 'relay' && SRC.upload && !!document.querySelector('#pane-upload [data-act="up:new"]')`, 20000);
    const ff = await sp(U, 'SRC.ffmpeg');
    check('studio: the relay\'s /upload redirects (302) to /#studio&upload, which opens the studio\'s Upload pane with a relay that takes uploads',
      red.status === 302 && loc === '/#studio&upload' && upTab && /#studio&upload/.test(U.url()), JSON.stringify({ status: red.status, loc, upTab, url: U.url(), ff }));
    await click(U, '#pane-upload [data-act="up:new"]');
    await sUntil(U, `!!document.querySelector('#stuNewName')`, 5000);
    await U.evaluate(() => { const i = document.querySelector('#stuNewName'); i.value = 'made'; i.dispatchEvent(new Event('input', { bubbles: true })); });
    await click(U, '#pane-upload [data-act="up:make"]');
    const made = await sUntil(U, `UP.scene === 'made' && SRC.scenes.some(s => s.name === 'made')`, 10000) && fs.existsSync(path.join(SC, 'made'));
    await U.setInputFiles('#stuFiles', ['figure.fbx', 'figure.png', 'originals/crate.obj', 'originals/crate.mtl', 'originals/crate.png', 'tone.wav', 'sounds/long.wav'].map(f => path.join(TEST, 'test', f)));
    const planned = await sUntil(U, `!UP.planning && UP.rows.length > 0 && UP.rows.every(r => r.how !== 'measuring')`, 30000);
    const plan = await sp(U, `UP.rows.map(r => [r.kind, r.src.map(e => e.path).join('+'), r.out.join('+'), r.how || ''])`);
    const row = (kind, src) => plan.find(r => r[0] === kind && r[1] === src) || [];
    const longOut = ff ? 'sounds/long.mp3' : 'sounds/long.wav';
    const planOk = plan.length === 4 && row('model', 'figure.fbx+figure.png')[2] === 'models/figure.glb+originals/figure.fbx+originals/figure.png' &&
      row('model', 'crate.obj+crate.mtl+crate.png')[2] === 'models/crate.glb+originals/crate.obj+originals/crate.mtl+originals/crate.png' &&
      row('sound', 'tone.wav')[2] === 'sounds/tone.wav+originals/tone.wav' && row('sound', 'tone.wav')[3] === 'wav' &&
      row('sound', 'long.wav')[2] === longOut + '+originals/long.wav' && row('sound', 'long.wav')[3] === (ff ? 'mp3' : 'wav22');
    check('studio: the Upload pane makes a new scene on the relay, and the test originals dropped on it give the plan: each model with the files it names, each sound on its own, where each goes',
      made && planned && planOk, JSON.stringify({ made, planned, plan, ff }));
    if (dir) { await U.evaluate(() => { const p = document.querySelector('#panel'), pl = document.querySelector('#pane-upload .stu-plan'); if (p && pl) p.scrollTop = pl.offsetTop - 120; }); await sleep(400); await shot(U, 'studio-4-upload-plan.png'); }
    const tr = Date.now();
    await click(U, '#pane-upload [data-act="up:run"]');
    const ran = await sUntil(U, `!UP.busy && UP.ran`, 180000);
    const rows = await sp(U, `UP.rows.map(r => [r.kind, r.state, r.msg])`);
    const M = path.join(SC, 'made'), want = ['models/figure.glb', 'models/crate.glb', 'sounds/tone.wav', longOut, 'originals/figure.fbx', 'originals/figure.png', 'originals/crate.obj',
      'originals/crate.mtl', 'originals/crate.png', 'originals/tone.wav', 'originals/long.wav'];
    const missing = want.filter(p => !fs.existsSync(path.join(M, p)));
    const wav = fs.existsSync(path.join(M, 'sounds/tone.wav')) ? fs.readFileSync(path.join(M, 'sounds/tone.wav')) : Buffer.alloc(0);
    const wavHead = wav.length > 44 ? [wav.toString('latin1', 0, 4), wav.readUInt16LE(20), wav.readUInt16LE(22), wav.readUInt16LE(34)].join() : '';
    const lb = fs.existsSync(path.join(M, longOut)) ? fs.readFileSync(path.join(M, longOut)) : Buffer.alloc(0);
    const longOk = ff ? (h => !!h && h.mpeg1 && h.layer3 && h.rate44 && h.mono)(mp3Head(lb)) : lb.length > 44 && lb.readUInt16LE(22) === 1;
    if (dir) { await U.evaluate(() => { const p = document.querySelector('#panel'), pl = document.querySelector('#pane-upload .stu-plan'); if (p && pl) p.scrollTop = pl.offsetTop - 120; }); await sleep(400); await shot(U, 'studio-5-upload-done.png'); }
    check(`studio: Convert and upload (${((Date.now() - tr) / 1000).toFixed(1)} s) sorts everything into the new scene: two GLBs in models/, the short sound a mono 16-bit WAV and the long one ${ff ? 'a mono 44.1 kHz MP3 made by the relay\'s ffmpeg' : 'a mono WAV (no ffmpeg on this machine)'} in sounds/, every given file in originals/`,
      ran && rows.every(r => r[1] === 'done') && !missing.length && wavHead === 'RIFF,1,1,16' && longOk, JSON.stringify({ ran, rows, missing, wavHead, long: ff ? mp3Head(lb) : lb.length }));
    await click(U, '#pane-upload [data-act="up:open"]');
    const opened = await sUntil(U, `STU.scene === 'made' && STU.listing === 'ok' && X.tab === 'add' && editOn()`, 20000);
    const L = await sp(U, `(() => { const L = sceneLists(); return [L.models.map(f => f.path).join(), L.sounds.map(f => f.path).join(), L.orig.map(f => f.path).join()]; })()`);
    await sp(U, `[addModel('models/figure.glb'), addModel('models/crate.glb')]`);
    const glbs = await sUntil(U, `['models/figure.glb', 'models/crate.glb'].every(p => { const E = LIB.get(p); return E && E.state === 'ready' && !!E.record; })`, 30000);
    const recs = await sp(U, `['models/figure.glb', 'models/crate.glb'].map(p => { const E = LIB.get(p); return E ? [E.state, E.record && E.record.from, E.clips.map(c => c.name).join()] : null; })`);
    check('studio: Open the scene shows the GLBs and sounds to place (the originals folded), and the GLBs load with their records naming the files they were made from',
      opened && L[0] === 'models/crate.glb,models/figure.glb' && L[1] === `${longOut},sounds/tone.wav`.split(',').sort().join() && L[2].split(',').length === 7 && glbs &&
        recs[0][1] === 'originals/figure.fbx' && recs[0][2] === 'Take 001' && recs[1][1] === 'originals/crate.obj', JSON.stringify({ opened, L, glbs, recs }));
    for (const p of pages.splice(0)) await p.context().close().catch(() => {});
    await relayOff(R); R = null;

    // ---- a relay with a password (COLLAB_TOKEN): without it nothing is listed or saved and the studio asks it once; a
    // wrong one typed in the Shared dialog is never sent by the studio; the right one opens the scene without a reload;
    // then a save, an upload and a studio station in a room, and the password written nowhere
    const PASS = 'studio' + Math.floor(1000 + Math.random() * 9000) + 'scenes';   // (made here: no password is kept in the repository)
    T = await relayOn(['--static', '.', '--scenes', SC2, '--logs', logs], { COLLAB_TOKEN: PASS });
    const tb = `http://127.0.0.1:${T.port}/`, reqs = [];   // (the studio's calls: [status, path, ?token= carried, header carried]; never their addresses)
    const P = await sopen(tb + 'index.html#studio&scene=test&edit', { name: 'Pia', size: { width: 900, height: 700 }, reqs });
    await studioIn(P);
    const held = await sUntil(P, `SRC.state === 'auth' && SRC.held && STU.listing !== 'ok'`, 20000);
    await sleep(7000);   // (and nothing more asked of the relay meanwhile)
    const n401 = () => reqs.filter(r => r[0] === 401).length;
    const p1 = await sp(P, `[SRC.scenes.length, canSave(), STU.items.size, /needs its password/.test(document.querySelector('#pane-scene').textContent)]`);
    const before = fs.readFileSync(path.join(SC2, 'test', 'layout.json'), 'utf8');
    const raw = [(await fetch(tb + 'api/scenes')).status, (await fetch(tb + 'api/scenes/test/layout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ studio: 1, scene: 'test', objects: [] }) })).status];
    const after = fs.readFileSync(path.join(SC2, 'test', 'layout.json'), 'utf8');
    await shot(P, 'studio-6-password-needed.png');
    check('studio with a password: a page without it lists nothing and cannot save (one refused call, then nothing more for 7 s; the Scene pane says the relay needs its password; the API answers 401 and layout.json stays as it was)',
      held && n401() === 1 && reqs.length === 1 && p1[0] === 0 && !p1[1] && p1[2] === 0 && p1[3] && raw.join() === '401,401' && before === after, JSON.stringify({ held, reqs, p1, raw, same: before === after }));
    // a wrong one typed in the Shared dialog: the shell says so, the studio sends nothing with it
    await P.evaluate(() => HOST.collab.dialog(true));
    await until(P, () => { const d = document.querySelector('#shared .sh-pass'); return !!d && !d.hidden; }, null, 5000);
    const n0 = reqs.length;
    await P.fill('#shPass', 'not' + PASS.slice(6, 10) + 'it');
    await P.click('[data-sh="pass"]');
    const wrong = await until(P, () => /not this relay's password/.test(document.querySelector('#shared').textContent), null, 8000);
    await sleep(4500);   // (the studio looks at the shell's password every 2 s)
    const quiet = reqs.length === n0 && await sp(P, 'SRC.held');
    // the right one: the scene opens, no reload, every file fetched with the password
    await P.fill('#shPass', PASS);
    await P.click('[data-sh="pass"]');
    const t0 = Date.now();
    const passOk = await sUntil(P, `SRC.state === 'ok' && !SRC.held && STU.listing === 'ok' && STU.items.size === 4 && STUDIO.ready()`, 30000);
    const tOpen = (Date.now() - t0) / 1000;
    await P.evaluate(() => HOST.collab.dialog(false));
    const files = reqs.filter(r => r[0] >= 200 && r[0] < 300 && /^\/scenes\/test\//.test(r[1]));
    check(`studio with a password: a wrong one typed in the Shared dialog is refused and the studio sends nothing with it; the right one opens the scene without a reload (${tOpen.toFixed(1)} s), every file fetched with it (a header or ?token=), still one refusal in all`,
      wrong && quiet && passOk && n401() === 1 && files.length >= 3 && files.every(r => r[2] || r[3]), JSON.stringify({ wrong, quiet, passOk, n401: n401(), files: files.length, bare: files.filter(r => !r[2] && !r[3]).map(r => r[1]) }));
    // with it: a save, an upload (tone.wav into sounds/), a studio station in a room on that relay
    await sp(P, `(setEdit(true), change(() => setRec('box001', { p: [-1.25, 0.25, -2] })), 0)`);
    await sp(P, 'saveLayout()');
    const saved = await sUntil(P, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const Ls = JSON.parse(fs.readFileSync(path.join(SC2, 'test', 'layout.json'), 'utf8'));
    await sp(P, `(pickTab('upload'), upPick('test'), 0)`);
    await sUntil(P, `UP.scene === 'test' && !!UP.have`, 5000);
    await P.setInputFiles('#stuFiles', [path.join(TEST, 'test', 'tone.wav')]);
    await sUntil(P, `!UP.planning && UP.rows.length === 1 && UP.rows[0].how === 'wav'`, 20000);
    await click(P, '#pane-upload [data-act="up:run"]');
    const upDone = await sUntil(P, `!UP.busy && UP.ran && UP.rows.every(r => r.state === 'done')`, 30000);
    const posts = reqs.filter(r => /^\/api\/scenes\/test\/(file|layout)$/.test(r[1]));
    const upOk = upDone && fs.existsSync(path.join(SC2, 'test', 'sounds', 'tone.wav')) && fs.existsSync(path.join(SC2, 'test', 'originals', 'tone.wav'));
    await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
    const open2 = await until(P, () => HOST.collab.status === 'open' && HOST.collab.via === 'relay' && !!HOST.collab.code, null, 15000);
    const code2 = await P.evaluate(() => HOST.collab.code);
    const sid2 = await P.evaluate(() => HOST.collab.add('studio', { x: 0, z: 0, yaw: 0 }));
    await P.evaluate(id => HOST.collab.follow(id), sid2);
    await studioIn(P);
    await sUntil(P, `atStation() && SRC.state === 'ok' && STU.scene === 'test' && STU.items.size === 4`, 30000);
    await sp(P, `(setEdit(true), change(() => setRec('box001', { p: [-1.5, 0.25, -2] })), 0)`);
    let roomTxt = '';
    for (let k = 0; k < 30; k++) {
      roomTxt = await (await fetch(tb + 'api/rooms/' + code2, { headers: { Authorization: 'Bearer ' + PASS } })).text();
      if (roomTxt.includes('box001') && roomTxt.includes('"scene":"test"')) break;
      await sleep(300);
    }
    const leak = await P.evaluate(t => JSON.stringify(window.__collabLog || []).includes(t) || location.href.includes(t) || JSON.stringify([...HOST.collab.internals().keys]).includes(t), PASS);
    const logTxt = fs.readdirSync(logs).map(f => fs.readFileSync(path.join(logs, f), 'utf8')).join('\n'), saveTxt = fs.readFileSync(path.join(SC2, 'test', 'layout.json'), 'utf8');
    check('studio with a password: with it a page saves layout.json, uploads (a sound into sounds/ and originals/, every upload with it) and keeps a studio station in a room on that relay; the password is in no page log, address or room key, nor in the room the relay keeps, its lines, its log files or the saved layout',
      saved && JSON.stringify(boxOf(Ls).p) === '[-1.25,0.25,-2]' && upOk && posts.length >= 3 && posts.every(r => r[0] < 300 && r[3]) && open2 && !!sid2 && roomTxt.includes('box001') &&
        roomTxt.includes('"scene":"test"') && !leak && !roomTxt.includes(PASS) && !T.out.includes(PASS) && !logTxt.includes(PASS) && !saveTxt.includes(PASS),
      JSON.stringify({ saved, box: boxOf(Ls).p, upOk, posts, rows: await sp(P, 'UP.rows.map(r => [r.state, r.msg])'), open2, sid2, roomHas: roomTxt.includes('box001'), leak, out: T.out.includes(PASS), logs: logTxt.includes(PASS), save: saveTxt.includes(PASS) }));

    // ---- the scenes in Cloudflare R2 (--scenes r2; relay/README.md, "Scenes in Cloudflare R2"), against the stand-in S3
    // (relay/s3fake.mjs, which checks every signature) on another port, so every file comes from another origin, as from
    // Cloudflare: a page and the pretend headset open the test scene from it (its models, a texture, a decoded and a
    // streamed sound: CORS, ranges and crossOrigin exercised by the browser), Save writes layout.json and .history/ there,
    // Convert to GLB and the Upload pane send their files straight into it, and the password goes nowhere
    for (const p of pages.splice(0)) await p.context().close().catch(() => {});
    await relayOff(T); T = null;
    const { startFake } = await import(fromRoot('relay/s3fake.mjs'));
    const { typeOf } = await import(fromRoot('relay/scenes.mjs'));
    const R2K = 'COLLABTESTKEYID', R2S = 'collab-made-up-secret-' + Math.floor(Math.random() * 1e9);
    S3r = await startFake({ port: 0, bucket: 'scenes', keys: { [R2K]: R2S } }).catch(() => null);   // (a free port the system gives)
    const walk = (d, rel = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name), rel + e.name + '/') : [rel + e.name]));
    for (const rel of walk(path.join(TEST, 'test'))) S3r.put('studio/test/' + rel, fs.readFileSync(path.join(TEST, 'test', rel)), { type: typeOf(rel) });
    // (a second scene, to copy from)
    S3r.put('studio/shelf/props/statue.fbx', fs.readFileSync(path.join(TEST, 'test', 'figure.fbx')), { type: typeOf('statue.fbx') });
    S3r.put('studio/shelf/props/figure.png', fs.readFileSync(path.join(TEST, 'test', 'figure.png')), { type: 'image/png' });
    const PASS3 = 'rtwo' + Math.floor(1000 + Math.random() * 9000) + 'scenes';
    Q = await relayOn(['--static', '.', '--scenes', 'r2'], { R2_ENDPOINT: S3r.url, R2_ACCESS_KEY_ID: R2K, R2_SECRET_ACCESS_KEY: R2S, R2_BUCKET: 'scenes', R2_PREFIX: 'studio', R2_POLL: '1', COLLAB_TOKEN: PASS3 });
    const qb = `http://127.0.0.1:${Q.port}/`, qo = `http://127.0.0.1:${Q.port}`, s3o = S3r.url;
    const fromPage = () => S3r.requests.filter(r => r.origin === qo);   // (what the page's browser asked of the bucket itself)
    const G = await sopen(qb + 'index.html#studio&scene=test&edit', { name: 'Gus', size: { width: 900, height: 700 }, token: PASS3, origin: qo });
    await studioIn(G);
    const gOk = await sUntil(G, `SRC.state === 'ok' && SRC.direct && SRC.linkTtl > 0 && STU.listing === 'ok' && STU.items.size === 4 && STUDIO.ready()`, 60000);
    const gst = await sp(G, `({ links: STU.files.every(f => f.url && f.url.startsWith(${JSON.stringify(s3o)} + '/scenes/studio/test/')), models: Object.values(STUDIO.state().models).map(m => m.state).join(),
      tex: !!(LIB.get('figure.fbx') && LIB.get('figure.fbx').texPaths.has('figure.png')), tone: (SND.get('tone.wav') || {}).state })`);   // (its figure_spec.png is missing on purpose)
    const got = fromPage().filter(r => r.method === 'GET');
    const gotPaths = ['box.glb', 'figure.fbx', 'figure.png', 'tone.wav'].map(n => got.some(r => r.url.startsWith('/scenes/studio/test/' + n + '?') && r.auth === 'query' && r.status < 400));
    check('studio from R2: a page opens the test scene from the bucket (another origin): every file by its signed link, the models with their texture and the short sound in, each fetched by the browser straight from the bucket (query-signed, CORS), none refused, no request signed in a header',
      gOk && gst.links && /^(ready,?)+$/.test(gst.models) && gst.tex && ['bytes', 'ready'].includes(gst.tone) && gotPaths.every(Boolean) && fromPage().every(r => r.status < 400 && r.auth !== 'header'),
      JSON.stringify({ gOk, gs: gst, gotPaths, bad: fromPage().filter(r => r.status >= 400 || r.auth === 'header').map(r => [r.method, r.url.split('?')[0], r.status, r.auth]) }));
    // a long sound streamed straight from the bucket: an element with crossOrigin, its ranges from the bucket
    await G.evaluate(() => HOST.audio.mute(false));
    await G.click('#explore .tabs button[data-tab="scene"]', { timeout: 5000 }).catch(() => {});
    const gl = await sp(G, `addSound('sounds/long.wav')`);
    const gStream = !!gl && await sUntil(G, `(() => { const it = STU.items.get('${gl}'); return !!(it && it.st && !it.st.el.paused && it.gt > 0); })()`, 20000);
    const gEl = gl ? await sp(G, `(() => { const it = STU.items.get('${gl}'); return !!(it && it.st && it.st.el.src.startsWith(${JSON.stringify(s3o)}) && it.st.el.crossOrigin === 'anonymous'); })()`) : false;
    const ranged = fromPage().some(r => r.url.startsWith('/scenes/studio/test/sounds/long.wav?') && r.status === 206);
    check('studio from R2: a 25 s sound placed there is streamed straight from the bucket (an element with crossOrigin anonymous, playing; its byte ranges answered 206 by the bucket)',
      gStream && gEl && ranged, JSON.stringify({ gl, gStream, gEl, ranged }));
    await G.evaluate(() => HOST.audio.mute(true));
    if (gl) await sp(G, `(deleteItem('${gl}'), 0)`);
    // Save: layout.json into the bucket, the old one into .history/
    await sp(G, `(setEdit(true), change(() => setRec('box001', { p: [-0.75, 0.25, -2] })), 0)`);
    await sp(G, 'saveLayout()');
    const gSaved = await sUntil(G, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    const lay = S3r.objects.get('studio/test/layout.json'), gHist = S3r.keys().filter(k => k.startsWith('studio/test/.history/layout-'));
    const gL = lay ? JSON.parse(lay.body.toString()) : null;
    check('studio from R2: Save writes layout.json into the bucket (the box where it was moved, application/json), the old one kept in .history/',
      gSaved && !!gL && JSON.stringify(boxOf(gL).p) === '[-0.75,0.25,-2]' && lay.type === 'application/json' && gHist.length === 1, JSON.stringify({ gSaved, box: gL && boxOf(gL), hist: gHist.length, note: await sp(G, 'STU.saveNote') }));
    // Convert to GLB: models/figure.glb straight into the bucket (a signed PUT from the page), the figure switched
    await sp(G, `(setEdit(true), select('fig001'), X.tab = 'item', renderPanes(), 0)`);
    const gBtn = await sUntil(G, `!!document.querySelector('#pane-item [data-act="convert"][data-v="figure.fbx"]:not([disabled])')`, 5000);
    if (gBtn) await click(G, '#pane-item [data-act="convert"][data-v="figure.fbx"]');
    const gCv = gBtn && await sUntil(G, `!CV.busy && CV.done.includes('models/figure.glb')`, 90000);
    const gGlb = S3r.objects.get('studio/test/models/figure.glb');
    const gSw = await sUntil(G, `(() => { const it = STU.items.get('fig001'), E = LIB.get('models/figure.glb'); return it.rec.file === 'models/figure.glb' && !!E && E.state === 'ready' && !!it.model; })()`, 30000);
    await sp(G, 'saveLayout()');   // (so the headset below opens the scene as it is now)
    const gSaved2 = await sUntil(G, `!STU.saving && !unsaved() && !STU.saveNote`, 10000);
    // (the record as the Add list reads it for a GLB not loaded here: its first bytes, a range of the file in the bucket)
    await sp(G, `(GLBREC.delete('models/figure.glb'), glbRec('models/figure.glb'), 0)`);
    await sUntil(G, `!!glbRec('models/figure.glb')`, 10000);
    const gPut = fromPage().some(r => r.method === 'PUT' && r.auth === 'query' && r.url.startsWith('/scenes/studio/test/models/figure.glb?') && r.status === 200);
    // (a range asked of the bucket: 206, or 304 when the browser holds the file already from loading it and only checks
    // its ETag with the bucket: R2's ETag and 304 at work, the range then cut from the browser's copy)
    const gGlbGets = fromPage().filter(r => r.method === 'GET' && r.url.startsWith('/scenes/studio/test/models/figure.glb?')).map(r => [r.status, r.headers.range || '']);
    const gHead = gGlbGets.some(([st, range]) => /^bytes=0-/.test(range) && (st === 206 || st === 304));
    check('studio from R2: Convert to GLB sends models/figure.glb straight into the bucket (the page\'s signed PUT, then .../done), the figure switches to it, and its record is read with a byte range from the bucket (206, or 304 from its ETag)',
      gCv && !!gGlb && gGlb.type === 'model/gltf-binary' && gSw && gSaved2 && gPut && gHead && /models\/figure\.glb came straight into the bucket/.test(Q.out) && !/wrote models\/figure\.glb/.test(Q.out),
      JSON.stringify({ gBtn, gCv, glb: !!gGlb, gSw, gSaved2, gPut, gHead, gGlbGets, note: await sp(G, 'CV.note') }));
    // (its picture for the Add pane goes the same way: straight into the bucket by a signed PUT of the page's)
    const gPv = S3r.objects.get('studio/test/previews/models/figure.glb.jpg'), gPvPut = fromPage().some(r => r.method === 'PUT' && r.url.startsWith('/scenes/studio/test/previews/models/figure.glb.jpg?') && r.status === 200);
    check('studio from R2: Convert to GLB\'s picture goes straight into the bucket too (previews/models/figure.glb.jpg, image/jpeg, the page\'s signed PUT), listed there as kind preview',
      !!gPv && gPv.type === 'image/jpeg' && gPvPut && await sUntil(G, `PV.files.has('previews/models/figure.glb.jpg') && !!PV.files.get('previews/models/figure.glb.jpg').url`, 10000), JSON.stringify({ pv: !!gPv, type: gPv && gPv.type, gPvPut, pics: await sp(G, 'pvState().listed') }));
    // a signed link the bucket refuses (as one that lapsed while a headset was taken off): the listing read again and the
    // file fetched by its new link; links past half their life read again before a file is used
    const gRe = await sp(G, `(async () => {
      const f = STU.fileMap.get('box.glb'), good = f.url, bad = good.replace(/X-Amz-Signature=[0-9a-f]{64}/, 'X-Amz-Signature=' + '0'.repeat(64));
      f.url = bad;
      const b = await getBytes(fileUrl('box.glb'));
      const again = STU.fileMap.get('box.glb').url;
      SRC.linksAt = Date.now() - 13 * 3600e3;
      fileUrl('box.glb');
      for (let i = 0; i < 100 && Date.now() - SRC.linksAt > 60000; i++) await new Promise(r => setTimeout(r, 50));
      return { bytes: b.byteLength, again: again !== bad && /X-Amz-Signature=[0-9a-f]{64}/.test(again) && again.split('?')[0] === good.split('?')[0], fresh: Date.now() - SRC.linksAt < 60000 };
    })()`);
    const gRefused = fromPage().some(r => r.url.startsWith('/scenes/studio/test/box.glb?') && r.status === 403);
    check('studio from R2: a link the bucket refuses (403) makes the page read the listing again and fetch the file by its new link; links past half their life are read again',
      !!gRe && gRe.bytes > 1000 && gRe.again && gRe.fresh && gRefused, JSON.stringify({ gRe, gRefused }));
    // the Upload pane: a new scene, the test originals uploaded straight into the bucket (a long sound made MP3 by the
    // relay's ffmpeg from its original there, when this machine has ffmpeg)
    await sp(G, `(select(''), pickTab('upload'), 0)`);
    await click(G, '#pane-upload [data-act="up:new"]');
    await sUntil(G, `!!document.querySelector('#stuNewName')`, 5000);
    await G.evaluate(() => { const i = document.querySelector('#stuNewName'); i.value = 'made'; i.dispatchEvent(new Event('input', { bubbles: true })); });
    await click(G, '#pane-upload [data-act="up:make"]');
    const gMade = await sUntil(G, `UP.scene === 'made' && SRC.scenes.some(s => s.name === 'made')`, 10000) && !!S3r.objects.get('studio/made/.scene');
    await G.setInputFiles('#stuFiles', ['figure.fbx', 'figure.png', 'tone.wav', 'sounds/long.wav'].map(f => path.join(TEST, 'test', f)));
    await sUntil(G, `!UP.planning && UP.rows.length === 3 && UP.rows.every(r => r.how !== 'measuring')`, 30000);
    const gFf = await sp(G, 'SRC.ffmpeg');
    await click(G, '#pane-upload [data-act="up:run"]');
    const gRan = await sUntil(G, `!UP.busy && UP.ran`, 180000);
    const gRows = await sp(G, `UP.rows.map(r => [r.kind, r.state, r.msg])`);
    const gLong = gFf ? 'sounds/long.mp3' : 'sounds/long.wav';
    const gWant = ['models/figure.glb', 'sounds/tone.wav', gLong, 'originals/figure.fbx', 'originals/figure.png', 'originals/tone.wav', 'originals/long.wav'];
    const gMissing = gWant.filter(p => !S3r.objects.get('studio/made/' + p));
    const gDirect = ['models/figure.glb', 'sounds/tone.wav', 'originals/figure.fbx', 'originals/long.wav'].every(p => fromPage().some(r => r.method === 'PUT' && r.url.startsWith('/scenes/studio/made/' + p + '?') && r.status === 200));
    const gThrough = /scenes: made: wrote (models|originals|sounds\/tone)/.test(Q.out);
    const gMp3 = gFf ? (h => !!h && h.mono)(mp3Head(S3r.objects.get('studio/made/sounds/long.mp3')?.body || Buffer.alloc(0))) && /wrote sounds\/long\.mp3 into the bucket .* from originals\/long\.wav/.test(Q.out) : true;
    check(`studio from R2: the Upload pane makes a scene in the bucket and sends the test originals straight into it (each by the page's signed PUT, none through the relay), the long sound ${gFf ? 'made a mono MP3 by the relay\'s ffmpeg from its original in the bucket (from=)' : 'a mono WAV (no ffmpeg here)'}`,
      gMade && gRan && gRows.every(r => r[1] === 'done') && !gMissing.length && gDirect && !gThrough && gMp3, JSON.stringify({ gMade, gRan, gRows, gMissing, gDirect, gThrough, gMp3, gFf }));
    // the bucket refusing the page's upload (its CORS rule or a signed header it will not take, here a 403 for every
    // presigned PUT): the file goes through the relay instead, and so does the next without trying the bucket
    S3r.quirks.fail = (m, key, q) => (m === 'PUT' && q.has('X-Amz-Signature') ? 403 : 0);
    const fb1 = await sp(G, `upSend(fileApi('made', 'originals/fallback.bin', false), new Blob(['fallback bytes'])).then(j => j && j.path, e => 'error: ' + e.message)`);
    const fb2 = await sp(G, `upSend(fileApi('made', 'originals/fallback2.bin', false), new Blob(['two'])).then(j => j && j.path, e => 'error: ' + e.message)`);
    S3r.quirks = {};
    const fbPuts = p => fromPage().filter(r => r.method === 'PUT' && r.url.startsWith('/scenes/studio/made/' + p + '?')).map(r => r.status);
    check('studio from R2: an upload the bucket refuses (403 for the page\'s signed PUT) goes through the relay instead, and the next one goes there without trying the bucket',
      fb1 === 'originals/fallback.bin' && fb2 === 'originals/fallback2.bin' && S3r.objects.get('studio/made/originals/fallback.bin')?.body.toString() === 'fallback bytes' && !!S3r.objects.get('studio/made/originals/fallback2.bin') &&
        /wrote originals\/fallback\.bin into the bucket/.test(Q.out) && /wrote originals\/fallback2\.bin into the bucket/.test(Q.out) && fbPuts('originals/fallback.bin').join() === '403' && !fbPuts('originals/fallback2.bin').length,
      JSON.stringify({ fb1, fb2, puts1: fbPuts('originals/fallback.bin'), puts2: fbPuts('originals/fallback2.bin') }));
    // From another scene with R2: the page reads the FBX by its signed link, the relay has the bucket copy it and the
    // picture it names (CopyObject, signed in the header), and the page places it, its model in
    {
    const n0 = S3r.requests.length;
    await sp(G, `(setEdit(true), select(''), X.tab = 'add', FROM.open = false, act('from'), act('fromScene', 'shelf'), 0)`);
    const gl = await sUntil(G, `FROM.scene === 'shelf' && !!FROM.files && !FROM.loading`, 10000);
    await sp(G, `(copyIn('props/statue.fbx'), 0)`);
    const gc = await sUntil(G, `!!STUDIO.copied && STUDIO.copied.path === 'props/statue.fbx' && !FROM.busy`, 30000), gcp = await sp(G, 'STUDIO.copied');
    const gIn = !!(gcp && gcp.id) && await sUntil(G, `(() => { const it = STU.items.get('${gcp && gcp.id}'); return !!(it && it.model && it.E.texPaths.has('props/figure.png')); })()`, 40000);
    const cps = S3r.requests.slice(n0).filter(r => r.method === 'PUT' && r.headers['x-amz-copy-source']);
    check('studio from R2: From another scene copies a model and the picture it names inside the bucket (CopyObject, its x-amz-copy-source signed in the header), and the page places it, its model and picture in',
      gl && gc && JSON.stringify(gcp.copied) === '["props/figure.png"]' && gIn && cps.length === 2 && cps.every(r => r.auth === 'header' && r.status === 200 && /SignedHeaders=[^,]*x-amz-copy-source/.test(r.headers.authorization)) &&
        !!S3r.objects.get('studio/test/props/statue.fbx') && !!S3r.objects.get('studio/test/props/figure.png'),
      JSON.stringify({ gl, gc, gcp, gIn, cps: cps.map(r => [r.headers['x-amz-copy-source'], r.status, r.auth]) }));
    if (gcp && gcp.id) await sp(G, `(deleteItem('${gcp.id}'), select(''), 0)`);
    }
    // the pretend headset opens the scene from the bucket too
    const H2 = await sopen(qb + 'index.html#studio&scene=test', { name: 'Hal', size: { width: 320, height: 200 }, token: PASS3, origin: qo });
    await studioIn(H2);
    await xrInstall(H2, { mode: 'immersive-vr', features: ['local-floor'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [0, 1.6, 0, 0] });
    await H2.evaluate(() => window.__xr.begin());
    await frames(H2, 300);
    const hR2 = await sUntil(H2, `XR.on && SRC.state === 'ok' && STU.scene === 'test' && STU.listing === 'ok' && STU.items.size === 4 && STUDIO.ready() && STU.files.every(f => f.url)`, 60000);
    const hModel = await sp(H2, `STU.items.get('fig001').rec.file`);
    check('studio from R2: the pretend headset (in VR) opens the scene from the bucket too, the figure as last saved there (its GLB)', hR2 && hModel === 'models/figure.glb', JSON.stringify({ hR2, hModel }));
    // the password nowhere: not in what reached the bucket, the relay's lines, a signed link, or a page's log or address
    const leak3 = [];
    for (const p of [G, H2]) leak3.push(await p.evaluate(t => JSON.stringify(window.__collabLog || []).includes(t) || location.href.includes(t) || JSON.stringify(HOST.cur.peek('STU.files')).includes(t), PASS3));
    check('studio from R2: the password reached neither the bucket nor any signed link, nor the relay\'s lines or a page\'s log or address; the bucket\'s secret is in no line of the relay',
      !JSON.stringify(S3r.requests).includes(PASS3) && !Q.out.includes(PASS3) && !Q.out.includes(R2S) && !/X-Amz-Signature/.test(Q.out) && leak3.every(x => !x), JSON.stringify({ leak3 }));
  } finally {
    for (const p of pages) await p.context().close().catch(() => {});
    await relayOff(R); await relayOff(T); await relayOff(Q);
    if (S3r) await S3r.close();
    for (const d of [SC, SC2, logs]) fs.rmSync(d, { recursive: true, force: true });
  }
}
// ------------------------------------------ the studio in a room (relays of its own, with --scenes) --
def('studioRound', { flag: 'studio', about: 'only the studio in a room: studioRound, relays of its own with --scenes (main)', main: true, stories: false }, () => studioRound(shots));
