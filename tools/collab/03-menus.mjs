// --menus only your menu shown to your circle (menusRound, also in the main run after the circles asked first: a room of
// its own with two story circles, a page and three pretend headsets; off by default; A's My menu: my circle drawn on B, at
// the same circle, where A's menu floats, its picture A's menu, under 48 KB and at most one every 1.5 s (every 4 s while
// only a button's light changes), following A's menu as it glides, gone when it closes, the setting goes off or the session ends; nothing on C at the other circle; the page's
// people list; with --shots menus-*.png);
import path from 'path';
import fs from 'fs';
import { check, def, dist, open, ready, shots, sleep, until } from './head.mjs';
import { HEADSET_STORY, PICK_STORY } from './stories.mjs';
import { FLOOR, LOCAL, ROOM, SHARED, alignedAll, frameFor, frames, goRoom, headView, walk, xrInstall } from './kit.mjs';

// ---- your menu shown to your circle (menusRound; --menus runs only it, also in the main run after the circles asked
// first): a room of its own with two story circles, a page and three pretend headsets, A and B at one circle and C at the
// other, a few minutes. Off by default: A's menu open sends nothing. A turns My menu: my circle on in its menu (Settings):
// B draws a plane where A's menu floats (its top edge's middle, its turn and width, within 1 cm and a degree) with a
// picture of A's menu (pixels not dark, the shape A's menu shows), in the room (depth-tested, under the story panels set
// on top and the menus), never pointable, A's name over it; C, at the other circle, draws nothing; the page's Shared
// dialog says A shows their menu.
// A's tabs pressed four times a second until 2 pictures have gone out (4 to 20 s): at most a picture every 1.5 s by A's
// clock, every effect under 48 KB, B taking every one; a ray moving over A's buttons for 4.5 s (only their light
// changing): a picture at most every 4 s by A's clock (one sooner at most, and only after a change of what the menu shows,
// its cver), under 24 KB a second sent; the Story tab's picture (its shape, the
// story's panels drawn in: lit below its top quarter); A's head turned away, its menu glides back in front: B's plane
// follows (at most 5 poses a second meanwhile) and ends where A's stands. A silent (a headset taken off): gone on B after
// 3 s with nothing closed (quiet, by B's log), back once A goes on. A closes its menu, B holding a copy fresh from frames
// both draw: gone on B as its closed comes (by B's log, within 2 s; a failure shows B's log of A's copy, a closed it
// ignored too, and A's own closed lines); opened again, back; the setting turned off (the same way): gone (closed), and
// nothing sent with the menu open; on again and A's session ends (the same way): gone (closed). (A pretend headset's frames run only between the round's steps, and
// slowly in software: B's copy goes 3 s after A's last sample, as on a headset taken off, so each step lets both run
// first; and a busy machine, as in the whole run, draws them seconds apart, so each change the round makes is seen by a
// frame of its own and each rate is measured on A's clock.) dir: pictures (menus-*.png)
async function menusRound(dir) {
  const K1 = process.env.MENUS_STORY || PICK_STORY, K2 = HEADSET_STORY;
  const P = await open('#stories');
  await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(P, () => HOST.collab.status === 'open', null, 10000);
  const rc = await P.evaluate(() => HOST.collab.code);
  await P.evaluate(k => { HOST.collab.add(k[0], { x: 0, z: 0, yaw: 0 }); HOST.collab.add(k[1], { x: 4, z: -3, yaw: -0.3 }); }, [K1, K2]);
  await until(P, () => HOST.collab.stations().length === 2 && !HOST.collab.internals().pending.size, null, 5000);
  const pId = await P.evaluate(() => HOST.collab.id);
  await P.evaluate(f => HOST.collab.publish([[HOST.room.frameKey('U1'), f]]), frameFor(ROOM, 'U1', pId, Date.now() - 60000));
  await until(P, () => !HOST.collab.internals().pending.size, null, 3000);
  const sts = await P.evaluate(() => HOST.collab.stations()), S1 = sts.find(s => s.story === K1), S2 = sts.find(s => s.story === K2);
  const H = [];
  for (let i = 0; i < 3; i++) {
    const h = await open('#s=' + rc, { width: 320, height: 200 });
    await until(h, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 2, null, 20000);
    await ready(h, 'airports');
    await h.evaluate(() => HOST.room.sharedAlign(true));
    await xrInstall(h, { mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head: [-6, 1.6, 6, 0] });
    await h.evaluate(() => window.__xr.begin());
    await frames(h, 400);
    await h.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'U1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
    await frames(h, 300);
    H.push(h);
  }
  const [A, B, C] = H, aId = await A.evaluate(() => HOST.collab.id);
  // frames on the headsets given while fn is looked for on page Q (or for ms), as the guide round's
  const run = (h, ms) => h.evaluate(async ms => { window.__go = true; const t0 = performance.now(); while (window.__go && performance.now() - t0 < ms) { window.__xr.step(); await new Promise(r => setTimeout(r, 16)); } }, ms);
  const runUntil = async (hs, Q, fn, arg, ms) => {
    const go = Promise.all(hs.map(h => run(h, ms))), ok = Q ? await until(Q, fn, arg, ms) : (await sleep(ms), true);
    await Promise.all(hs.map(h => h.evaluate(() => { window.__go = false; })));
    await go;
    return ok;
  };
  const sent = () => A.evaluate(() => HOST.collab.menuSent());
  const seen = h => h.evaluate(id => { window.__xr.step(); return HOST.collab.menus().find(m => m.id === id) || null; }, aId);
  // A's menu as it floats: its top edge's middle and its turn in the room, its width and height (m), the part shown (px)
  const aPose = () => A.evaluate(() => {
    const O = HOST.collab.overlay(), G = O.panelG, R = HOST.room.internals(), p = HOST.room.toRoom(G.position);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(R.mi)).multiply(G.quaternion);
    return { p: p.toArray(), q: q.toArray(), w: O.panel.mw * G.scale.x, h: O.panel.mw * O.panel.vis / O.panel.w * G.scale.x, vis: O.panel.vis, open: HOST.collab.menu };
  });
  // A's menu and B's copy, read while both draw frames (once B's copy is drawn, at most 6 s): between the round's steps the
  // pretend headsets draw none, and B lets A's copy go 3 s after its last sample, as for a headset taken off. On a busy
  // machine stopping the frames and reading A alone took that long, so a copy read after them was gone or being fetched
  const both = async () => {
    const go = Promise.all([A, B].map(h => run(h, 30000)));
    await until(B, id => { const m = HOST.collab.menus(false, false).find(x => x.id === id); return !!m && m.drawn; }, aId, 6000);
    const ap = await aPose(), bm = await B.evaluate(id => HOST.collab.menus().find(m => m.id === id) || null, aId);
    await Promise.all([A, B].map(h => h.evaluate(() => { window.__go = false; })));
    await go;
    return [ap, bm];
  };
  const qd = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) / (Math.hypot(...a) * Math.hypot(...b))));
  const press = id => A.evaluate(id => { const r = HOST.collab.menuFind(id); if (r && r.fn) r.fn(); window.__xr.step(); return !!(r && r.fn); }, id);
  // why B let A's copy go last since B's time t (its log: 'closed' as A said, 'quiet' after MSH.gone without a sample), B's
  // time, and whether B holds A's copy drawn (no pixels read back: a poll that reads them waits on a busy machine's GPU)
  const goneWhy = t => B.evaluate(([id, t]) => (window.__collabLog.filter(e => e.ev === 'menu gone' && e.by === id && e.t >= t).pop() || {}).why || '', [aId, t]);
  const bNow = () => B.evaluate(() => Math.floor(performance.now()));
  // (for a failure's detail: B's log of A's copy since B's time bt, a closed it ignored too, and A's own closed lines since
  // A's time at: so a copy that stayed after A's closed is told from one that never heard it, and from a slow machine)
  const aNow = () => A.evaluate(() => Math.floor(performance.now()));
  const menuLog = async (bt, at) => ({
    b: await B.evaluate(([id, t]) => window.__collabLog.filter(e => (e.ev === 'menu gone' || e.ev === 'menu closed ignored') && e.by === id && e.t >= t), [aId, bt]),
    a: await A.evaluate(t => window.__collabLog.filter(e => e.ev === 'menu share' && e.closed !== undefined && e.t >= t), at) });
  const bGone = id => { window.__xr.step(); return !HOST.collab.menus(false, false).some(x => x.id === id && x.drawn); };
  // act on A while A and B draw frames, once B holds A's copy, its last sample under 1.5 s old (at most 10 s), and B's copy
  // gone after it (within ms): held, what act gave, gone, B's reason since and the log above. (Between the round's steps
  // the pretend headsets draw none, and B lets a copy go 3 s after its last sample, rightly, as for a headset taken off: on
  // a busy machine the reads before a step took that long, so the copy went quiet just before A's closed came, which B
  // then ignored, having no copy left to drop)
  const closeOn = async (act, ms) => {
    const go = Promise.all([A, B].map(h => run(h, 30000)));
    const held = await until(B, id => { const m = HOST.collab.menus(false, false).find(x => x.id === id); return !!m && m.drawn && m.age < 1500; }, aId, 10000);
    const bt = await bNow(), at = await aNow(), r = await A.evaluate(act);
    const gone = await until(B, bGone, aId, ms);
    await Promise.all([A, B].map(h => h.evaluate(() => { window.__go = false; })));
    await go;
    return { held, r, gone, why: await goneWhy(bt), log: await menuLog(bt, at) };
  };
  // B's picture of A's menu as it came (the PNG of its canvas), and what B sees of it from its head
  const fresh = ms => runUntil([A, B], B, id => { window.__xr.step(); const m = HOST.collab.menus().find(x => x.id === id); return !!m && m.drawn && m.lit > 0.02; }, aId, ms || 6000);
  const pics = async n => {
    if (!dir) return;
    await fresh();
    const u = await B.evaluate(id => (HOST.collab.menus(true).find(m => m.id === id) || {}).url, aId);
    if (u) fs.writeFileSync(path.join(dir, `menus-${n}-picture.png`), Buffer.from(u.split(',')[1], 'base64'));
    await headView(B, path.join(dir, `menus-${n}-seen.png`), 0.86, -0.12, [640, 400]);
  };
  await alignedAll(H);
  try {
    check('menus: three pretend headsets align in a room of their own with two story circles', (await Promise.all(H.map(h => h.evaluate(() => HOST.room.aligned)))).every(Boolean) && !!S1 && !!S2);
    const inA = await walk(A, S1, K1, 0, 150000), inB = await walk(B, S1, K1, Math.PI, 150000), inC = await walk(C, S2, K2, 0, 150000);
    // B a step to A's side, facing where A's menu will float
    await goRoom(B, S1.x + 0.7, 1.6, S1.z - 0.2, 0.86);
    check('menus: A and B walk into one circle, C into the other', inA && inB && inC);
    // off by default: A's menu open sends nothing, and B draws nothing
    await A.evaluate(() => HOST.collab.menuIdle(600000));   // (unused for 20 s it would close by itself: not in this round)
    const off0 = await A.evaluate(() => [HOST.collab.menuShare(), localStorage.getItem('xrMenuShare')]);
    await A.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); });
    await runUntil([A, B], null, null, null, 1500);
    const s0 = await sent(), b0 = await seen(B);
    check('menus: off by default (My menu: only me), nothing sent with the menu open and nothing drawn on B', off0[0] === false && off0[1] === null && s0.pics === 0 && s0.poses === 0 && !s0.st && !b0,
      JSON.stringify({ off0, s0, b0 }));
    // A turns it on in its menu: B draws a plane where A's menu floats, with A's picture
    const lab0 = await A.evaluate(() => { const r = HOST.collab.menuFind('menushare'); return r && HOST.collab.overlay().panel.regions.some(q => q.id === 'menushare') ? HOST.collab.menuTab() : ''; });
    const pr = await press('menushare');
    const drawn = await runUntil([A, B, C], B, id => { window.__xr.step(); const m = HOST.collab.menus().find(x => x.id === id); return !!m && m.drawn && m.lit > 0.02; }, aId, 15000);
    await runUntil([A, B], null, null, null, 600);
    const [ap, bm] = await both(), cm = await seen(C), s1 = await sent(), aName = await A.evaluate(() => HOST.collab.name);
    check('menus: My menu: my circle on (Settings), A\'s menu open: B draws it where it floats on A (its top edge\'s middle, its turn and width within 1 cm and a degree), the picture\'s shape A\'s menu\'s',
      lab0 === 'settings' && pr && drawn && !!bm && dist(bm.p, ap.p) < 0.01 && qd(bm.q, ap.q) < 0.0175 && Math.abs(bm.w - ap.w) < 0.01 && Math.abs(bm.h - ap.h) < 0.01 && Math.abs(bm.ih / bm.iw - ap.vis / 720) < 0.02,
      JSON.stringify({ lab0, pr, drawn, bm: bm && Object.assign({}, bm, { pose: undefined }), ap }));
    check('menus: B\'s picture is A\'s menu (its pixels not empty), in the room (depth-tested, under the story panels set on top and the menus), never pointable, A\'s name over it; A says it is on in its menu',
      !!bm && bm.lit > 0.02 && bm.depth === true && bm.order < 50 && bm.order > 49 && bm.gorder === 0 && !bm.hit && bm.name === aName && s1.on && s1.st === S1.id && s1.pics >= 1 &&
      await A.evaluate(() => (HOST.collab.menuFind('menushare') || {}).id === 'menushare'),
      JSON.stringify({ bm: bm && { lit: bm.lit, depth: bm.depth, order: bm.order, gorder: bm.gorder, hit: bm.hit, name: bm.name }, aName, s1 }));
    check('menus: C, at the other circle, draws none of it', !cm || !cm.drawn, JSON.stringify(cm));
    // the page's Shared dialog: A shows their menu
    const dl = await runUntil([A], P, () => { HOST.collab.dialog(true); return [...document.querySelectorAll('#shared .sh-people li')].some(li => /showing their menu/.test(li.textContent)); }, null, 8000);
    await P.evaluate(() => HOST.collab.dialog(false));
    check('menus: the page\'s Shared dialog says who shows their menu', dl);
    await pics(1);
    // A's menu changes four times a second (its tabs), each change seen by a frame of A's, for at least 4 s and until two
    // pictures have gone out since (at most 20 s): at most a picture every 1.5 s, each effect under 48 KB, B taking every
    // one (got: every picture B took, whatever became of its copy). (A makes its pictures in its frames, and a busy machine
    // draws the pretend headsets' frames seconds apart: in the whole run, with every earlier round's pages still drawing,
    // a fixed 4 s window saw one picture. So the window lasts until two, and the bounds go by A's own clock)
    await fresh();
    const n0 = (await sent()).pics, f0 = await A.evaluate(() => { window.__flipped = false; return performance.now(); });
    const flip = A.evaluate(async n0 => {
      const tabs = ['settings', 'circles', 'debug', 'settings'], t0 = performance.now();
      for (let k = 0; ; k++) {
        HOST.collab.menuTab(tabs[k % 4]); window.__xr.step();
        await new Promise(r => setTimeout(r, 250));
        const el = performance.now() - t0;
        if (el >= 20000 || (el >= 4000 && HOST.collab.menuSent().pics - n0 >= 2)) break;
      }
      HOST.collab.menuTab('settings'); window.__xr.step();
      window.__flipped = true;
    }, n0);
    await runUntil([A, B], A, () => window.__flipped, null, 30000);
    await flip;
    await runUntil([A, B], null, null, null, 1200);   // (the last tab's picture)
    const s2 = await sent(), fs2 = (await A.evaluate(() => performance.now()) - f0) / 1000, at = s2.at.filter(t => t >= f0), gaps = at.slice(1).map((t, k) => t - at[k]);
    // (B took every picture A sent since the setting went on, in all: a picture being made as the frames stopped may still
    // go out, so at least those counted and at most those sent by then)
    const took = await until(B, n => HOST.collab.menuSent().got >= n, s2.pics, 3000), g2 = await B.evaluate(() => HOST.collab.menuSent().got), s2b = await sent();
    check('menus: A\'s menu changing four times a second: at most a picture every 1.5 s (each 1,490 ms or more apart), every effect under 48 KB, B taking every one',
      s2.pics - n0 >= 2 && s2.pics - n0 <= fs2 / 1.5 + 1 && gaps.every(g => g >= 1490) && s2b.most < 48 * 1024 && took && g2 >= s2.pics && g2 <= s2b.pics,
      JSON.stringify({ pics: s2.pics - n0, all: s2.pics, after: s2b.pics, secs: fs2, gaps: gaps.map(Math.round), most: s2b.most, step: s2.step, took: g2 }));
    // a ray moving over A's buttons (Settings), a button every 300 ms for 4.5 s, a frame of A's right after each move (as a
    // headset's next frame sees it: the pretend headset's own frames come seconds apart on a busy machine, and a ray never
    // seen lit nothing): only their light changes, so at most one picture every 4 s (MSH.hovMs: each 3,990 ms or more
    // after the last, at most one per 4 s of A's own clock, which a busy machine stretches) and under 24 KB a second sent
    // (a picture every 500 ms was up to about 95 KB a second). A change of what the menu shows meanwhile (cver, which the
    // light of what is pointed at never moves: its clock's minute) may bring one picture 1.5 s after the last: one at most,
    // and only where the later picture shows a later cver than the one before it (menuSent's cv), so a picture made for
    // the light alone never hides behind another change. (Pictures made, by their numbers: a want's answer, the last one
    // sent again to someone who lacks it, is no new picture; its bytes count)
    await A.evaluate(() => HOST.collab.menuTab('settings'));
    const cur = await runUntil([A, B], A, () => HOST.collab.menuSent().cur, null, 15000);   // (the Settings tab's picture out first)
    const h0 = await sent(), hA = await A.evaluate(() => [performance.now(), HOST.collab.overlay().panel.cver]);
    const lit = A.evaluate(async () => {
      const X = window.__xr, V = THREE.Vector3, S = HOST.collab.overlay().panel, seen = new Set();
      const rs = S.regions.filter(r => r.id !== 'close' && !/^tab/.test(r.id) && r.y + r.h < S.vis).slice(0, 4);
      const H = S.mw * S.h / S.w;
      for (let k = 0; k < 15 && rs.length; k++) {
        const r = rs[k % rs.length], p = S.mesh.localToWorld(new V(((r.x + r.w / 2) / S.w - 0.5) * S.mw, (0.5 - (r.y + r.h / 2) / S.vis) * H, 0));
        const head = new V().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()), o = head.clone().add(new V(0.1, -0.25, 0));
        X.aim(0, new THREE.Matrix4().compose(o, new THREE.Quaternion().setFromUnitVectors(new V(0, 0, -1), p.clone().sub(o).normalize()), new V(1, 1, 1)));
        X.step();
        if (S.hover) seen.add(S.hover);
        await new Promise(res => setTimeout(res, 300));
      }
      X.ctrl(0, null);
      return [...seen];
    });
    await runUntil([A, B], null, null, null, 4700);
    const hov = await lit, h1 = await sent(), hA1 = await A.evaluate(() => [performance.now(), HOST.collab.overlay().panel.cver]);
    // (each picture by its first sending: when it went and the cver it shows; the last one before the window first)
    const made = [...new Set(h1.ns.filter(n => n > h0.n))], one = (S, n) => { const i = S.ns.indexOf(n); return [S.at[i], S.cv[i]]; };
    const pk = [...(h0.ns.includes(h0.n) ? [one(h0, h0.n)] : []), ...made.map(n => one(h1, n))], hgaps = pk.slice(1).map((p, k) => p[0] - pk[k][0]);
    // (what the menu shows changed meanwhile, counted from the last picture before the window; at most one allowed)
    const hs = (hA1[0] - hA[0]) / 1000, hb = (h1.bytes - h0.bytes) / hs, hc = hA1[1] - Math.min(hA[1], pk.length ? pk[0][1] : hA[1]), allow = Math.min(hc, 1);
    const short = hgaps.map((g, k) => k).filter(k => hgaps[k] < 3990), paired = short.every(k => pk[k + 1][1] > pk[k][1]);
    check('menus: a ray moving over A\'s buttons for 4.5 s (only their light changing): a picture at most every 4 s (each 3,990 ms or more after the last, but one after a change of what it shows) and under 24 KB a second sent',
      hov.length >= 3 && h1.n - h0.n <= Math.floor(hs / 4) + 1 + allow && short.length <= allow && paired && hb < 24 * 1024,
      JSON.stringify({ lit: hov, made: h1.n - h0.n, sent: h1.pics - h0.pics, gaps: hgaps.map(Math.round), cvs: pk.map(p => p[1]), short, paired, cver: hc, perSec: Math.round(hb), secs: hs, cur }));
    // the Story tab: the story's own panels drawn into the picture (its shape is that tab's, lit below its top quarter
    // where the panels are). (A pretend headset's step runs the story's xrBegin, not its panels' drawing: drawn here once)
    await A.evaluate(() => { HOST.cur.peek('XR.panels.forEach(P => { P.last = ""; P.t = -1e9; panelTick(P, performance.now() + 1e6); })'); HOST.collab.menuTab('story'); });
    // (its height once a frame of A's has drawn the Story tab: read before one, it was the Settings tab's, so a copy of the
    // Settings picture passed for the Story tab's and the Story tab's own never did)
    const vis2 = await A.evaluate(() => { window.__xr.step(); return HOST.collab.menuTab() === 'story' ? HOST.collab.overlay().panel.vis : 0; });
    const storyPic = ([id, r]) => { window.__xr.step(); const m = HOST.collab.menus().find(x => x.id === id); return !!m && m.drawn && Math.abs(m.ih / m.iw - r) < 0.02 && m.low > 0.008; };
    const st = await runUntil([A, B], B, storyPic, [aId, vis2 / 720], 12000);
    await runUntil([A, B], null, null, null, 900);
    // (B's copy once both have run again: a pretend headset's frames stop between the round's steps, so B may have let
    // A's copy go meanwhile, 3 s after its last sample, and be taking it again, its picture asked for: up to MSH.picMs)
    const st2 = await runUntil([A, B], B, storyPic, [aId, vis2 / 720], 6000);
    const [ap2, bm2] = await both(), mir = await A.evaluate(() => Object.values(HOST.collab.overlay().mirror).every(m => m.visible));
    await pics(2);
    check('menus: the Story tab\'s picture, the story\'s panels drawn in (its shape the tab\'s, lit where the panels are)', vis2 > 0 && vis2 === ap2.vis && st && st2 && mir && !!bm2 && Math.abs(bm2.ih / bm2.iw - ap2.vis / 720) < 0.02 && bm2.low > 0.008 && Math.abs(bm2.h - ap2.h) < 0.01,
      JSON.stringify({ st, st2, mir, ih: bm2 && bm2.ih, iw: bm2 && bm2.iw, vis2, vis: ap2.vis, lit: bm2 && bm2.lit, low: bm2 && bm2.low, h: [bm2 && bm2.h, ap2.h] }));
    // A turns away: its menu glides back in front of it, B's follows (at most 5 poses a second meanwhile) and ends where A's stands
    const p0 = (await sent()).poses, before = await aPose();
    await goRoom(A, S1.x, 1.6, S1.z, 1.2);
    const t0 = Date.now();
    await runUntil([A, B], null, null, null, 3000);
    const dt = (Date.now() - t0) / 1000, p1 = (await sent()).poses;
    const qT = await bNow();   // (from here on, B letting go of A's copy is the silent step's: its reason is looked at there)
    await runUntil([A, B], null, null, null, 800);
    const [ap3, bm3] = await both();
    check('menus: A\'s menu glides back in front of A as it turns away: B\'s follows (at most 5 poses a second) and ends where A\'s stands',
      dist(before.p, ap3.p) > 0.3 && p1 - p0 >= 2 && p1 - p0 <= 5 * dt + 3 && !!bm3 && !!bm3.p && dist(bm3.p, ap3.p) < 0.01 && qd(bm3.q, ap3.q) < 0.0175,
      JSON.stringify({ moved: dist(before.p, ap3.p), poses: p1 - p0, dt, b: bm3 && bm3.p, a: ap3.p }));
    // A silent (a headset taken off: no frames): B's copy gone 3 s after A's last sample, nothing closed; back once A goes on
    const c0 = (await sent()).closed, q0 = Date.now();
    const quiet = await runUntil([B], B, id => { window.__xr.step(); return !HOST.collab.menus(false, false).some(x => x.id === id); }, aId, 6000);
    const qs = (Date.now() - q0) / 1000, c1 = (await sent()).closed, qWhy = await goneWhy(qT);
    const again = await fresh(10000);
    check('menus: A silent (a headset taken off): gone on B after a few seconds with nothing closed (quiet, by B\'s own reckoning); back once A goes on', quiet && c1 === c0 && qWhy === 'quiet' && again,
      JSON.stringify({ quiet, qs, closed: c1 - c0, why: qWhy, again }));
    // A closes its menu, B holding its copy: gone on B as A's closed comes (B's own reason, so not MSH.gone's 3 s without a
    // pose), within 2 s; opened again, back. (The whole run, its earlier rounds' pages still drawing in software, once missed
    // a second here: B's polls read the picture's pixels back, each waiting on the busy GPU process. They read none now, and
    // the reason tells closed from quiet whatever the time)
    const cl0 = (await sent()).closed;
    const CL = await closeOn(() => { HOST.collab.panelOpen(false); window.__xr.step(); }, 2000);
    const s3 = await sent();
    await A.evaluate(() => { HOST.collab.panelOpen(true); HOST.collab.menuTab('settings'); });
    const back = await runUntil([A, B], B, id => { window.__xr.step(); const m = HOST.collab.menus(false, false).find(x => x.id === id); return !!m && m.drawn; }, aId, 10000);
    check('menus: A closes its menu: gone on B as its closed comes (B\'s reason, within 2 s); opened again, back', CL.held && CL.gone && CL.why === 'closed' && s3.closed === cl0 + 1 && !s3.st && back, JSON.stringify(Object.assign({ s3, back }, CL)));
    // the setting off (with the menu open): gone on B as its closed comes, and nothing sent meanwhile
    const OF = await closeOn(() => { const r = HOST.collab.menuFind('menushare'); if (r && r.fn) r.fn(); window.__xr.step(); return !!(r && r.fn); }, 2000);
    const s4 = await sent();
    await runUntil([A, B], null, null, null, 1500);
    const s5 = await sent(), off1 = await A.evaluate(() => [HOST.collab.menuShare(), localStorage.getItem('xrMenuShare'), HOST.collab.menu]);
    check('menus: My menu: only me again (the menu open): gone on B (closed), nothing more sent', OF.held && OF.r && OF.gone && OF.why === 'closed' && !off1[0] && off1[1] === null && off1[2] && s5.pics === s4.pics && s5.poses === s4.poses && !s5.st,
      JSON.stringify(Object.assign({ off1, s4, s5 }, OF)));
    // on again, then A's session ends: gone on B
    await press('menushare');
    const back2 = await runUntil([A, B], B, id => { window.__xr.step(); const m = HOST.collab.menus(false, false).find(x => x.id === id); return !!m && m.drawn; }, aId, 10000);
    const kept = await A.evaluate(() => localStorage.getItem('xrMenuShare'));
    // (A's frames stop with its session: its loop told first)
    const EN = await closeOn(() => { window.__go = false; window.__xr.end(); }, 1500);
    check('menus: on again (kept on the headset), then A\'s session ends: gone on B (closed)', back2 && kept === 'circle' && EN.held && EN.gone && EN.why === 'closed', JSON.stringify(Object.assign({ back2, kept }, EN)));
  } finally {
    for (const h of H) await h.evaluate(() => window.__xr.end()).catch(() => {});
    for (const p of [P, ...H]) await p.context().close();
  }
}
// ------------------------------------ your menu shown to your circle (a room of its own) --
def('menusRound', { flag: 'menus', about: 'only your menu shown to your circle: menusRound, in a room of its own (main)', main: true, stories: false }, () => menusRound(shots));
