// --guide only the room setup guide, its startup flow and the checks (guideRound: a room of its own with two pretend
// headsets; the flow opening by itself every session, Skip for now, its pages, two checks with someone 3 cm and 40 cm
// apart, one alone; the first headset's calibration on two spots setting the room, the second straight to Check, checks
// on their own at spot A and B, green and red, Calibrate from Line up; the laptop's Setting up a room; with --shots its
// pictures);
import path from 'path';
import fs from 'fs';
import { check, def, near, open, ready, shots, sleep, until } from './head.mjs';
import { PICK_STORY } from './stories.mjs';
import { FLOOR, LOCAL, SHARED, TIP, frames, xrInstall } from './kit.mjs';
// ---- the room setup guide and the startup flow (v107, v109; --guide runs only this, a room of its own, five minutes or
// so): a page starts a room with one station. The first pretend headset enters AR alone: the flow opens by itself at Line
// up, as the room's first headset with no spots yet (pick two and calibrate), and Skip for now closes it and the menu;
// it becomes the room's origin (Room ready). The second lines up through the shared space and its flow opens at Line up
// (no spots yet: check with someone, or calibrate); its pages (Back, Next, Skip for now, Room setup opening it again where
// it was, Close, the live status, the headsets lined up); the laptop's Setting up a room lists both, not checked yet;
// Touch the spot with the two tips 3 cm apart (green on both, checked 3 cm), then 40 cm apart (red on both, the last
// page opened by itself); a check alone timing out; the second back with no shared space: its flow skipped, the last
// page opens by itself once it is late; back in the shared space, the flow again (every session). Then the spots: the
// first headset calibrates on two from Line up (its calibration sets the room: rm and a frame from the spots for the
// space), Check at A 3 cm off, green, the flow done; the second, taking that frame through the shared space, is asked by
// eye (v119: the orange crosses on the two spots, drawn over everything, and Are both crosses on your spots? in front),
// Yes standing as a check by eye (the laptop's list says so); after a wake and after a floor reset asked again, No opening
// Line up to calibrate on the spots (not lined up, by eye, in the laptop's list); entering again, the startup flow asks by
// eye instead of opening at Check; No, Next, Check at A 3 cm off: green, the guide and the menu close; 40 cm off: red,
// back to Line up; Calibrate there on the spots, on to Check by itself, Check at B: green; the laptop's list says checked
// at which spot. The spots are tape crosses on the floor (v122: TIP over the true floor); at the end floor spots
// (floorSpots: headsets whose own floors are 20 cm too high and 15 cm too low on the true floor, the refusals, an older
// calibration). With --shots its pictures: guide-*.png (the menu's canvas on each page and case, waiting, green, red, the
// Circles tab, alone, no shared space, calibrating, the question by eye, spot A refused; the laptop's Setting up a room)
async function guideRound() {
  const A = await open('#stories');
  await A.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(A, () => HOST.collab.status === 'open', null, 10000);
  const rc = await A.evaluate(() => HOST.collab.code);
  await A.evaluate(k => HOST.collab.add(k, { x: 5, z: -5, yaw: 0 }), PICK_STORY);   // (a station far off: no menu opening by itself for an empty room)
  const H1 = await open('#s=' + rc, { width: 320, height: 200 }), H2 = await open('#s=' + rc, { width: 320, height: 200 });
  for (const H of [H1, H2]) { await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000); await ready(H, 'airports'); }
  const xr = (H, head, o) => xrInstall(H, Object.assign({ mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head, guide: true }, o || {}));
  const inSpace = H => H.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'G1'; for (const fn of X.resets.shared || []) fn({ transform: null }); });
  const stepUntil = async (H, fn, arg, ms) => { const t0 = Date.now(); for (;;) { await frames(H, 300); if (await H.evaluate(fn, arg)) return true; if (Date.now() - t0 > ms) return false; } };
  const both = ms => Promise.all([frames(H1, ms), frames(H2, ms)]);   // (presence goes out only while a headset's frames run)
  // frames on both headsets while fn is looked for on page P, as they run, stopping once it holds (three pages drawing in
  // software step a few times a second, so a headset's presence comes every few hundred ms and can lapse between steps:
  // looked at only after the frames, it may just have gone)
  const run = (H, ms) => H.evaluate(async ms => { window.__go = true; const t0 = performance.now(); while (window.__go && performance.now() - t0 < ms) { window.__xr.step(); await new Promise(r => setTimeout(r, 16)); } }, ms);
  const bothUntil = async (P, fn, arg, ms) => {
    const go = Promise.all([run(H1, ms), run(H2, ms)]), ok = await until(P, fn, arg, ms);
    await Promise.all([H1, H2].map(H => H.evaluate(() => { window.__go = false; })));
    await go;
    return ok;
  };
  const pres = P => P.evaluate(() => [...HOST.collab.people()].map(([id, Q]) => [id, Q.lu, Q.al, !!Q.head, Math.round(performance.now() - Q.at)]));
  const G = H => H.evaluate(() => Object.assign(HOST.collab.guide(), { menu: HOST.collab.menu, tab: HOST.collab.menuTab(), local: localStorage.getItem('roomGuide'), src: HOST.room.src }));
  const tap = (H, id) => H.evaluate(async id => { const X = window.__xr, r = HOST.collab.menuFind(id), ok = !!(r && r.fn); if (ok) r.fn();
    for (let k = 0; k < 2; k++) { X.step(); await new Promise(res => setTimeout(res, 20)); } return ok; }, id);
  const has = (H, id) => H.evaluate(id => { const r = HOST.collab.menuFind(id); return r ? !!r.fn : null; }, id);
  const listText = () => A.evaluate(() => [...document.querySelectorAll('#shared .sh-lu li')].map(li => li.className + ': ' + li.textContent));
  // (what the laptop and the headsets say when its list is not as expected)
  const hs = H => H.evaluate(() => { const C = HOST.collab.internals(); return [HOST.collab.id, HOST.room.aligned, HOST.collab.status, C.ws && C.ws.readyState, Math.round(performance.now() - C.presAt), Math.round(performance.now() - (C.tickAt || 0)), window.__collabLog.slice(-8).map(e => e.ev)]; });
  const diag = async () => JSON.stringify([await listText(), await pres(A), await A.evaluate(() => [HOST.collab.status, HOST.collab.id, Math.round(performance.now()), window.__collabLog.slice(-8).map(e => e.ev)]), await hs(H1), await hs(H2)]);
  const lu = re => new RegExp(re).test([...document.querySelectorAll('#shared .sh-lu li')].map(li => li.textContent).join('|'));
  const listed = re => bothUntil(A, lu, re.source, 15000);
  const menuPic = async (H, file, which) => {
    if (!shots) return;
    const u = await H.evaluate(w => { window.__xr.step(); const S = HOST.collab.overlay()[w || 'panel'], c = document.createElement('canvas'); c.width = S.w; c.height = S.vis; c.getContext('2d').drawImage(S.cv, 0, 0); return c.toDataURL('image/png'); }, which);
    fs.writeFileSync(path.join(shots, file), Buffer.from(u.split(',')[1], 'base64'));
  };
  // the check by eye as headset H shows it: whether it asks, is on show and why; the orange crosses (drawn, over everything)
  // and where they stand in the pretend room; the question (drawn, how far from the head, the ray's first target, on top)
  // (v130: and the crosses lit while it asks, their beams and letters, and the arrows to them, all in the pretend room)
  const EY = H => H.evaluate(() => {
    const X = window.__xr, O = HOST.collab.overlay(), e = HOST.collab.eye(), w = o => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(X.W.local).toArray().map(v => +v.toFixed(3));
    X.step();
    const head = new THREE.Vector3().setFromMatrixPosition(X.W.head).applyMatrix4(X.W.local.clone().invert()), S = O.eye;
    const P = a => new THREE.Vector3(...a).applyMatrix4(X.W.local).toArray().map(v => +v.toFixed(3)), D = a => new THREE.Vector3(...a).transformDirection(X.W.local).toArray();
    const h = HOST.collab.eyeHint ? HOST.collab.eyeHint() : null;
    return Object.assign(e, { marks: O.marks.visible, top: O.crossA.children.every(m => !m.material.depthTest), a: w(O.crossA), b: w(O.crossB),
      q: { vis: S.mesh.visible, d: +S.mesh.position.distanceTo(head).toFixed(2), hit: O.hit[0] === S.mesh, top: !S.mesh.material.depthTest && S.mesh.renderOrder >= 54, at: w(S.mesh) },
      hint: h && Object.assign(h, { head: P(h.head), spots: h.spots.map(s => Object.assign(s, { cross: P(s.cross), foot: P(s.foot), top: P(s.top), letter: P(s.letter) })),
        arrows: h.arrows.map(a => Object.assign(a, { at: P(a.at), d: D(a.d) })) }) });
  });
  // (--shots) the story's scene with the shell's overlay as headset H sees it from its head, looking a little down: the
  // question, the arrows under it and the lit crosses (a camera of its own, 960 x 600, drawn once and put back)
  const scenePic = async (H, file) => {
    if (!shots) return;
    const u = await H.evaluate(() => {
      const X = window.__xr, r = HOST.renderer, sc = HOST.cur.collab.scene(), cam = new THREE.PerspectiveCamera(80, 1.6, 0.05, 100);
      X.step();
      X.W.local.clone().invert().multiply(X.W.head).decompose(cam.position, cam.quaternion, cam.scale);
      cam.scale.set(1, 1, 1); cam.rotateX(-0.35); cam.updateMatrixWorld();
      const keep = r.getSize(new THREE.Vector2()), pr = r.getPixelRatio();
      r.setPixelRatio(1); r.setSize(960, 600, false); r.render(sc, cam);
      const url = r.domElement.toDataURL('image/png');
      r.setSize(keep.x, keep.y, false); r.setPixelRatio(pr);
      return url;
    });
    fs.writeFileSync(path.join(shots, file), Buffer.from(u.split(',')[1], 'base64'));
  };
  // what is wrong with the crosses lit and the arrows while the check by eye asks (v130; the owner, 10 November 2026:
  // "highlight the crosses and add some arrow or something that points towards where it believes they are"): each
  // cross larger, its beam's foot and its letter over the cross (2 cm), the beam 1.2 m tall, all over everything; each
  // arrow under the question (within 0.35 m of it), pointing at its cross from where it floats (5 degrees), or a U-turn
  // to the side to turn (behind[k]: -1 right, 1 left), its words its letter and its distance along the floor from the head
  const hintBad = (e, spots, behind) => {
    const h = e.hint, bad = [], deg = (a, b) => Math.acos(Math.min(1, Math.max(-1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b)))) * 180 / Math.PI;
    if (!h || !h.on || !h.arrowsOn) return ['not on: ' + JSON.stringify(h && { on: h.on, arrows: h.arrowsOn })];
    ['A', 'B'].forEach((k, i) => {
      const s = h.spots.find(x => x.k === k), want = spots[i], a = h.arrows.find(x => x.k === k), flat = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
      if (!s || !s.vis || !near(s.foot, want, 0.02) || !near(s.cross, want, 0.02) || flat(s.letter, want) > 0.02 || s.letter[1] - want[1] < 1.2 || flat(s.top, want) > 0.02 || Math.abs(s.top[1] - want[1] - 1.2) > 0.02 || s.scale < 1.5 || !s.top0)
        bad.push(k + ': its cross, beam or letter ' + JSON.stringify(s));
      const dist = flat(want, h.head), side = behind && behind[i];
      const words = k + ' ' + a.dist.toFixed(1) + ' m' + (side ? ', behind you' : '');
      if (!a || !a.vis || Math.abs(a.dist - dist) > 0.03 || a.text !== words || Math.hypot(...a.at.map((v, j) => v - e.q.at[j])) > 0.35) bad.push(k + `: its arrow (want ${dist.toFixed(2)} m, "${words}") ` + JSON.stringify(a));
      else if (side ? !(a.round && a.roundVis && !a.dirVis && a.side === side) : (a.round || !a.dirVis || deg(a.d, want.map((v, j) => v - a.at[j])) > 5))
        bad.push(k + `: its arrow points ${side ? 'round' : 'at it'}? ` + JSON.stringify({ a, off: +deg(a.d, want.map((v, j) => v - a.at[j])).toFixed(1) }));
    });
    return bad;
  };
  // a press on the question's button by the ray, as a person's trigger does (as the circles' question is pressed)
  const eyePress = (H, id) => H.evaluate(async id => {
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
  // the laptop's Setting up a room once it says what re says, the headsets' frames running meanwhile (their presence fresh)
  const laptopPic = async (file, re) => {
    if (!shots) return;
    await A.setViewportSize({ width: 820, height: 800 });
    const go = Promise.all([run(H1, 15000), run(H2, 15000)]);
    // (once it says so, the list is held as it is for the picture: a copy in its place, the list itself hidden. Pages
    // drawing in software on a busy machine send their presence every few seconds, so it can lapse between two reads)
    const said = await until(A, re => {
      const ul = document.querySelector('#shared .sh-lu'), ok = new RegExp(re).test([...ul.querySelectorAll('li')].map(li => li.textContent).join('|'));
      if (ok) { const f = ul.cloneNode(true); f.dataset.held = '1'; ul.after(f); ul.style.display = 'none'; }
      return ok; }, re.source, 15000);
    if (!said) console.log(`  (${file}: the list did not say ${re.source} within 15 s: ${await diag()})`);
    const clip = await A.evaluate(() => { const h = document.querySelector('#shared .sh-lu').previousElementSibling, d = document.querySelector('#shared .sh-guide'), box = document.querySelector('#shared .box');
      box.scrollTop += h.getBoundingClientRect().top - box.getBoundingClientRect().top - 74;
      const a = h.getBoundingClientRect(), b = d.getBoundingClientRect(); return { x: Math.max(0, Math.min(a.left, b.left) - 8), y: Math.max(0, a.top - 8), width: Math.max(a.right, b.right) - Math.min(a.left, b.left) + 16, height: Math.min(b.bottom, 800) - a.top + 16 }; });
    await A.screenshot({ path: path.join(shots, file), clip });
    await A.evaluate(() => { for (const f of document.querySelectorAll('#shared .sh-lu[data-held]')) f.remove(); const ul = document.querySelector('#shared .sh-lu'); if (ul) ul.style.display = ''; });
    await Promise.all([H1, H2].map(H => H.evaluate(() => { window.__go = false; })));
    await go;
  };
  // the controller's tip held still on p (room coordinates of the pretend room), then the trigger
  const touch = async (H, p) => {
    await H.evaluate(p => window.__xr.ctrl(0, p, [0, -1, 0]), p); await frames(H, 650);
    await H.evaluate(() => HOST.cur.peek('XR.ctrls[0].wantPress = true')); await frames(H, 150);
  };
  // Calibrate pressed on the guide's page, then spot A and spot B touched
  const calibrateOn = async (H, a, b) => {
    const ok = await tap(H, 'guide:cal');
    const st = await H.evaluate(() => HOST.room.state);
    await touch(H, a); await touch(H, b);
    await H.evaluate(() => window.__xr.ctrl(0, null)); await frames(H, 300);
    return ok && st === 'mark-a';
  };
  // Check at A (or B) on the guide's Check page, then the tip held still at p and the trigger
  const selfCheck = async (H, spot, p) => {
    const ok = await tap(H, 'guide:self' + spot);
    const armed = await H.evaluate(() => HOST.collab.guide().check.s === 'armed');
    await touch(H, p);
    await H.evaluate(() => window.__xr.ctrl(0, null)); await frames(H, 100);
    return ok && armed;
  };
  if (shots) fs.mkdirSync(shots, { recursive: true });
  // the first headset, alone among headsets: the flow opens by itself at Line up (the room's first, no spots yet), Skip
  // for now closes it (and the menu it opened); then it becomes the room's origin once its shared space has nobody's frame
  await xr(H1, [0, 1.6, 0, 0]);
  await H1.evaluate(() => window.__xr.begin());
  await frames(H1, 300);
  await inSpace(H1);
  const f1 = await stepUntil(H1, () => HOST.collab.guide().open, null, 15000);
  const g1 = await G(H1);
  await menuPic(H1, 'guide-01-first.png');
  check('guide: the first headset entering AR gets the startup flow by itself at Line up: the room\'s first, no spots yet (pick two and calibrate)',
    f1 && g1.open && g1.menu && g1.tab === 'circles' && g1.step === 1 && g1.flow === 'on' && g1.case === 'first' && g1.spots === null && g1.local === null && await has(H1, 'guide:cal') === true && await has(H1, 'guide:skip') === true,
    JSON.stringify(g1));
  const sk1 = await tap(H1, 'guide:skip'), g1s = await G(H1);
  check('guide: Skip for now closes the flow and the menu it opened', sk1 && !g1s.open && !g1s.menu && g1s.flow === 'skipped', JSON.stringify(g1s));
  const ready1 = await stepUntil(H1, () => HOST.room.src === 'shared' && HOST.collab.guide().status.k === 'ok', null, 20000);
  const g1r = await G(H1);
  check('guide: the first headset becomes the room\'s origin (Room ready), and the skipped flow stays shut',
    ready1 && g1r.status.h === 'origin' && /^Room ready/.test(g1r.status.text) && !g1r.open && !g1r.menu && g1r.flow === 'skipped' && await H1.evaluate(() => HOST.collab.notes().some(n => n.title === 'Room ready')),
    JSON.stringify({ ready1, g1r }));
  // the second: lines up through the shared space; its flow opens at Line up (no spots yet, not the first)
  await frames(H1, 200);
  await xr(H2, [0.6, 1.6, 0.4, 0.3]);
  await H2.evaluate(() => window.__xr.begin());
  await frames(H2, 300);
  await inSpace(H2);
  const lined2 = await stepUntil(H2, () => HOST.room.src === 'adopted' && HOST.collab.guide().open && HOST.collab.guide().status.k === 'ok', null, 20000);
  const ln1 = await bothUntil(H1, () => HOST.collab.guide().lined.slice(0, 2).join() === '2,2', null, 10000), ln2 = await bothUntil(H2, () => HOST.collab.guide().lined.slice(0, 2).join() === '2,2', null, 10000);
  const g2 = await G(H2), g1b = await G(H1);
  await menuPic(H2, 'guide-02-none.png');
  check('guide: the second headset lines up through the shared space and its flow opens by itself at Line up (no spots yet: check with someone, or calibrate)',
    lined2 && g2.open && g2.menu && g2.tab === 'circles' && g2.step === 1 && g2.flow === 'on' && g2.case === 'none' && g2.status.k === 'ok' && g2.status.h === 'shared' &&
    g2.status.text === 'Lined up through the shared space' && await has(H2, 'guide:tocheck') === true && g2.local === null, JSON.stringify(g2));
  check('guide: the first headset\'s flow stays shut when the second comes in; both count the headsets lined up, none checked',
    !g1b.open && g1b.flow === 'skipped' && ln1 && ln2 && g2.lined[2] === 0, JSON.stringify({ g1b, ln1, ln2, p1: await pres(H1), p2: await pres(H2) }));
  // its pages: Back greyed on the first; Next, Back; Skip for now (the menu closes); Room setup on the Circles tab opens
  // it again where it was, now with Close; Check here on its check page and the Debug tab; Re-align and Calibrate on its last
  const p0 = await H2.evaluate(() => { HOST.collab.guideOpen(0); window.__xr.step(); return HOST.collab.guide().step; });
  await menuPic(H2, 'guide-03-before.png');
  const back0 = await has(H2, 'guide:back'), nx = await tap(H2, 'guide:next') && (await G(H2)).step === 1;
  const nx2 = await tap(H2, 'guide:next') && (await G(H2)).step === 2, chk = await has(H2, 'guide:check');
  await menuPic(H2, 'guide-04-check-with-someone.png');
  const nx3 = await tap(H2, 'guide:next') && (await G(H2)).step === 3, fix = (await has(H2, 'guide:realign')) && (await has(H2, 'guide:cal'));
  await menuPic(H2, 'guide-05-not-lined-up.png');
  const bk = await tap(H2, 'guide:back') && (await G(H2)).step === 2;
  const sk = await tap(H2, 'guide:skip'), gs = await G(H2), skipped = sk && !gs.open && !gs.menu && gs.flow === 'skipped';
  await H2.evaluate(() => HOST.collab.panelOpen(true));
  const again = await has(H2, 'guide') === true && await tap(H2, 'guide') && (await G(H2)).open && (await G(H2)).step === 2 && (await G(H2)).flow === 'skipped' && await has(H2, 'guide:close') === true;
  const cl = await tap(H2, 'guide:close') && !(await G(H2)).open && (await G(H2)).menu;
  const dbg = await has(H2, 'check');   // (the Debug tab's Check here, beside Re-align)
  await H2.evaluate(() => { HOST.collab.menuTab('circles'); HOST.collab.panelOpen(false); });
  check('guide: its pages (Back greyed on the first; Next, Back; Skip for now closing the flow and its menu; Room setup opening it again where it was, then with Close; Check here on its check page and the Debug tab; Re-align and Calibrate on its last page)',
    p0 === 0 && back0 === null && nx && nx2 && chk === true && nx3 && fix && bk && skipped && again && cl && dbg === true, JSON.stringify({ p0, back0, nx, nx2, chk, nx3, fix, bk, skipped, gs, again, cl, dbg }));
  // the laptop's Setting up a room: both headsets, how they line up, not checked yet
  await A.evaluate(() => HOST.collab.dialog(true));
  const l1 = await listed(/room ready \(the room's origin, not checked yet\).*lined up \(shared space, not checked yet\).*2 of 2 headsets in the room lined up, 0 checked|lined up \(shared space, not checked yet\).*room ready \(the room's origin, not checked yet\).*2 of 2 headsets in the room lined up, 0 checked/);
  check('guide: the laptop\'s Setting up a room lists both headsets: room ready (the room\'s origin) and lined up (shared space), not checked yet; 2 of 2, 0 checked', l1, await diag());
  // Touch the spot: both tips on one spot (3 cm apart): green on both, the check this session's
  const SPOT = [1.2, 0.04, -0.6];
  const touchSpot = async (H, p) => {   // (Check here pressed on the guide's check page, then the tip held still on the spot and the trigger)
    await H.evaluate(() => { HOST.collab.guideOpen(2); window.__xr.step(); });
    const ok = await tap(H, 'guide:check');
    await touch(H, p);
    await H.evaluate(() => window.__xr.ctrl(0, null));
    return ok;
  };
  const a1 = await touchSpot(H1, SPOT), w1 = (await G(H1)).check;
  await menuPic(H1, 'guide-06-waiting.png');
  const a2 = await touchSpot(H2, [SPOT[0] + 0.03, SPOT[1], SPOT[2]]);
  await both(600);
  const c1 = await G(H1), c2 = await G(H2);
  await menuPic(H2, 'guide-07-green.png');
  check('guide: Touch the spot 3 cm apart: the first waits for someone else, then both show green, Lined up: 3 cm, a check that stands this session',
    a1 && a2 && w1.s === 'wait' && /^Waiting for someone else to press Check here \(\d+ s\)$/.test(w1.text) && c1.check.s === 'done' && c2.check.s === 'done' &&
    /^Lined up: 3 cm \(with /.test(c1.check.text) && /^Lined up: 3 cm/.test(c2.check.text) && c1.check.col === '#3ee08f' && c2.status.c === 3 && c2.status.k === 'ok' &&
    c1.flow === 'done' && c2.flow === 'done' && c1.ok && c1.ok.how === 'p' && c2.ok && c2.ok.how === 'p', JSON.stringify({ a1, a2, w1, c1: [c1.check, c1.flow, c1.ok], c2: [c2.check, c2.flow, c2.ok], s2: c2.status }));
  const l2 = await listed(/room ready \(the room's origin, checked 3 cm\)/) && await listed(/lined up \(shared space, checked 3 cm\)/) && await listed(/2 of 2 headsets in the room lined up, 2 checked/);
  await laptopPic('guide-08-laptop.png', /checked 3 cm.*checked 3 cm/);
  check('guide: the laptop\'s list says each headset\'s check (checked 3 cm; 2 checked)', l2, JSON.stringify(await listText()));
  // 40 cm apart: red on both, and the last page (Not lined up?) opens by itself on both (the room has no spots)
  const b1 = await touchSpot(H1, SPOT);
  await H1.evaluate(() => HOST.collab.panelOpen(false));
  const b2 = await touchSpot(H2, [SPOT[0] + 0.4, SPOT[1], SPOT[2]]);
  await both(600);
  const r1 = await G(H1), r2 = await G(H2);
  check('guide: Touch the spot 40 cm apart: red on both (40 cm out: not lined up), and the guide\'s last page opened by itself on both (no spots in the room)',
    b1 && b2 && [r1, r2].every(g => g.check.s === 'done' && /^40 cm out: not lined up/.test(g.check.text) && g.check.col === '#ff6b6b' && g.status.k === 'no' && g.status.w === 'check' &&
      g.open && g.menu && g.step === 3 && !g.ok && g.red && g.red.spot === 'p'), JSON.stringify({ b1, b2, r1: [r1.open, r1.step, r1.check, r1.status, r1.red], r2: [r2.open, r2.step, r2.check, r2.status, r2.red] }));
  await menuPic(H2, 'guide-09-red-last-page.png');
  await H2.evaluate(() => { HOST.collab.menuTab('circles'); window.__xr.step(); });   // (the Circles tab: Room setup, and how it lines up beside it)
  await menuPic(H2, 'guide-10-circles-tab.png');
  const l3 = await listed(/not lined up \(checked 40 cm out\)/);
  await laptopPic('guide-11-laptop-red.png', /checked 40 cm out.*checked 40 cm out/);
  check('guide: the laptop\'s list says not lined up (checked 40 cm out)', l3, JSON.stringify(await listText()));
  // a check alone: waiting, then nobody within the window (shortened to 8 s here)
  await H1.evaluate(() => HOST.collab.guideTimes({ win: 14000 }));   // (shortened: 14 s, as the steps before the reading can take several seconds on pages drawing in software on a busy machine)
  await H1.evaluate(() => HOST.room.realignNow());   // (Re-align takes the red result away: check again)
  await frames(H1, 400);
  const cs0 = (await G(H1)).check, cleared = cs0.s !== 'done';
  await touchSpot(H1, SPOT);
  const al1 = (await G(H1)).check;
  await sleep(14300); await frames(H1, 200);
  const al2 = (await G(H1)).check;
  await menuPic(H1, 'guide-12-alone.png');
  check('guide: Re-align takes the red result away; a check alone waits, then says nobody else pressed Check here in time',
    cleared && al1.s === 'wait' && al2.s === 'late' && /^Nobody else pressed Check here within 14 s/.test(al2.text), JSON.stringify({ cs0, al1, al2, log: await H1.evaluate(() => [HOST.collab.now(), window.__collabLog.filter(e => /check|guide|realign/.test(e.ev)).slice(-12)]) }));
  await H1.evaluate(() => HOST.collab.guideTimes({ win: 20000 }));
  // the second headset back with no shared space: its flow opens at Line up again (a new session), Skip for now, and the
  // last page opens by itself once it is late, saying why
  await H2.evaluate(() => window.__xr.end());
  await frames(H1, 200);
  await xr(H2, [0.6, 1.6, 0.4, 0.3], { features: ['local-floor', 'anchors'] });
  await H2.evaluate(() => window.__xr.begin());
  const f2 = await stepUntil(H2, () => HOST.collab.guide().open && HOST.collab.guide().flow === 'on', null, 15000);
  const n1 = await G(H2);
  const sk2 = await tap(H2, 'guide:skip');
  await H2.evaluate(() => HOST.collab.guideTimes({ late: 2500 }));   // (shortened once skipped: it is late at once)
  const late = await stepUntil(H2, () => HOST.collab.guide().open && HOST.collab.guide().step === 3, null, 10000);
  const n2 = await G(H2);
  check('guide: a new session opens the flow again (every session, at Line up); skipped, a headset not lined up (no shared space) gets the last page by itself once it is late, saying why',
    f2 && n1.step === 1 && n1.case === 'none' && sk2 && late && n2.status.k === 'no' && n2.status.w === 'space' && /no shared space/.test(n2.status.text), JSON.stringify({ f2, n1: [n1.step, n1.case, n1.flow, n1.status], sk2, n2 }));
  await menuPic(H2, 'guide-13-no-space.png');
  await H2.evaluate(() => HOST.collab.guideTimes({ late: 20000 }));   // (back to the default: the next phase must not open late)
  // back in the shared space, lined up: the flow opens at Line up again; skipped
  await H2.evaluate(() => window.__xr.end());
  await xr(H2, [0.6, 1.6, 0.4, 0.3]);
  await H2.evaluate(() => window.__xr.begin());
  await frames(H2, 300);
  await inSpace(H2);
  const f3 = await stepUntil(H2, () => HOST.room.src === 'adopted' && HOST.collab.guide().open && HOST.collab.guide().flow === 'on', null, 15000);
  const n3 = await G(H2);
  const sk3 = await tap(H2, 'guide:skip');
  check('guide: back again and lined up, the flow opens again at Line up (no spots yet), and Skip for now closes it', f3 && n3.step === 1 && n3.case === 'none' && n3.status.k === 'ok' && sk3 && !(await G(H2)).open,
    JSON.stringify({ f3, n3 }));
  // (v220; the owner, 26 November 2026: "add calibrate to the limited menu too") the limited menu, its flow skipped: how it
  // lines up, Calibrate; opened again mid-calibration it says Stop calibrating, which stops it; Room setup opens the guide
  const LM = async () => H2.evaluate(() => { const X = window.__xr; X.step(); X.step(); const S = HOST.collab.overlay().panel, ids = HOST.collab.menuIds(), f = id => { const r = HOST.collab.menuFind(id); return r ? !!r.fn : null; };
    const r = S.regions.find(q => q.id === 'lim:cal'), c = S.regions.find(q => q.id === 'close');
    return { level: HOST.collab.menuLevel().level, tabs: ids.some(i => i.startsWith('tab:')), cal: f('lim:cal'), guide: f('lim:guide'), label: r && r.label, calib: !!HOST.room.internals().calib, fits: !!c && c.y + c.h <= S.vis && S.vis <= S.h }; });
  await H2.evaluate(() => { HOST.collab.menuLevel({ force: false }); HOST.collab.panelOpen(true); });
  const lm0 = await LM();
  const lmStart = lm0.level === 'limited' && !lm0.tabs && lm0.cal === true && lm0.guide === true && lm0.fits && await tap(H2, 'lim:cal');
  const lm1 = await LM();
  await H2.evaluate(() => { HOST.collab.panelOpen(false); window.__xr.step(); HOST.collab.panelOpen(true); });
  const lm2 = await LM();
  const lmStop = lm2.calib && lm2.cal === true && await tap(H2, 'lim:cal');
  const lm3 = await LM();
  await menuPic(H2, 'guide-13b-limited.png');
  const lmGuide = await tap(H2, 'lim:guide'), lm4 = await G(H2);
  check('guide: the limited menu (its flow skipped): Calibrate starts a calibration by hand; opened again mid-calibration it says Stop calibrating, which stops it; Room setup opens the guide (the flow left skipped)',
    lmStart && lm1.calib && lmStop && lm2.label === 'Stop calibrating' && !lm3.calib && lm3.label === 'Calibrate' && lmGuide && lm4.open && lm4.flow === 'skipped' && lm4.src === 'adopted',
    JSON.stringify({ lm0, lm1, lm2, lm3, lmGuide, lm4: [lm4.open, lm4.step, lm4.flow, lm4.src] }));
  // (the review of v220) the guide opened from the limited menu never offers the room-wide rows: no Fresh shared space on
  // its page 4, no Add spots for another area that works on its page 5 (greyed, or below the fold)
  const lmPg = async n => { for (let i = 0; i < 5 && (await G(H2)).step !== n; i++) await tap(H2, (await G(H2)).step < n ? 'guide:next' : 'guide:back'); return (await G(H2)).step === n; };
  const lm3p = await lmPg(3), lmFresh = await has(H2, 'guide:fresh'), lm4p = await lmPg(4), lmArea = await has(H2, 'guide:areaadd');
  check('guide: from the limited menu its pages offer no room-wide rows (no Fresh shared space; Add spots for another area greyed)',
    lm3p && lmFresh !== true && lm4p && lmArea !== true, JSON.stringify({ lm3p, lmFresh, lm4p, lmArea }));
  await tap(H2, 'guide:close');
  await H2.evaluate(() => { HOST.collab.panelOpen(false); HOST.collab.menuLevel({ force: true }); window.__xr.step(); });
  // ------------------------------------------------------------ the spots --
  // the first headset (the room's origin, no spots in the room) calibrates on two from Line up: its calibration sets the
  // room (rm, and a frame from the spots for its shared space); on to Check by itself; Check at A 3 cm off: green, done
  const SA = [1.0, TIP, -0.8], SB = [2.8, TIP, -0.2];   // (tape crosses on the floor: v122)
  await H1.evaluate(() => { HOST.collab.guideOpen(1); window.__xr.step(); });
  const q1 = await G(H1);
  await menuPic(H1, 'guide-14-first-red-line.png');
  const cal1 = await calibrateOn(H1, SA, SB);
  const to2 = await stepUntil(H1, () => HOST.collab.guide().open && HOST.collab.guide().step === 2, null, 5000);
  const q2 = await G(H1);
  const rm = await H1.evaluate(() => [HOST.collab.internals().keys.get('rm'), HOST.collab.internals().keys.get(HOST.room.frameKey('G1')), HOST.collab.id]);
  await menuPic(H1, 'guide-15-check-spots.png');
  check('guide: the first headset with no spots in the room is asked to pick two (Line up, the room\'s first, the red check\'s why above it); its calibration sets the room (rm and a frame from the spots for the shared space), and the guide goes on to Check by itself',
    q1.step === 1 && q1.case === 'first' && cal1 && to2 && q2.src === 'marks' && q2.case === 'check' && Array.isArray(q2.spots) && Math.abs(q2.spots[1] - Math.hypot(SB[0] - SA[0], SB[2] - SA[2])) < 0.01 &&
      rm[0] && rm[0].v && rm[0].v.by === rm[2] && Math.abs(rm[0].v.a - TIP) < 1e-3 && rm[0].v.f === 1 && rm[1] && rm[1].v && rm[1].v.g === 'marks' && rm[1].v.by === rm[2] && await has(H1, 'guide:selfA') === true && await has(H1, 'guide:selfB') === true,
    JSON.stringify({ q1: [q1.step, q1.case, q1.red], cal1, to2, q2: [q2.step, q2.case, q2.src, q2.spots], rm }));
  const s1 = await selfCheck(H1, 'A', [SA[0] + 0.03, SA[1], SA[2]]);
  const q3 = await G(H1);
  check('guide: Check at A with the tip 3 cm off spot A: green (Lined up: 3 cm at spot A), the flow done and the guide closed',
    s1 && q3.check.s === 'done' && q3.check.text === 'Lined up: 3 cm at spot A' && q3.check.col === '#3ee08f' && q3.status.c === 3 && q3.ok && q3.ok.how === 'a' && q3.flow === 'done' && !q3.open,
    JSON.stringify(q3));
  // (v119) the second headset (in a session, its flow skipped) takes the frame from the spots through the shared space:
  // the room moved in it, so the check by eye asks (once things settle): the orange crosses where it puts spot A and B
  // (drawn over everything), and the question in front of it, on top and pointable; Yes stands as a check (by eye), the
  // laptop's list says so
  const sp = await bothUntil(H2, () => HOST.room.src === 'adopted' && !!HOST.room.marks && HOST.collab.eye().shown, null, 25000);
  const e1 = await EY(H2), v1 = await G(H2);
  await menuPic(H2, 'guide-16-eye-question.png', 'eye');
  check('guide: the room gets its spots: a headset lined up through the shared space from them is asked by eye (the crosses on the two spots, drawn over everything, the question in front, on top, pointable; the guide shut)',
    sp && e1.shown && e1.marks && e1.top && near(e1.a, SA, 0.02) && near(e1.b, SB, 0.02) && e1.q.vis && e1.q.d > 0.75 && e1.q.d < 1 && e1.q.hit && e1.q.top && !v1.open,
    JSON.stringify({ sp, e1, v1: [v1.open, v1.flow, v1.case] }));
  // (v130) while it asks: the crosses lit, a beam and a letter over each, an arrow to each under the question with its
  // distance; turned round, spot A (now behind, to the left) gets a U-turn to the left and its words say behind you
  const hb1 = hintBad(e1, [SA, SB]);
  await scenePic(H2, 'guide-16b-eye-arrows.png');
  await H2.evaluate(() => { window.__xr.head([0.6, 1.6, 0.4, 0.3 + Math.PI]); });
  await frames(H2, 300);
  const e1r = await EY(H2), hb1r = hintBad(e1r, [SA, SB], [1, 0]);
  await scenePic(H2, 'guide-16c-eye-behind.png');
  await H2.evaluate(() => { window.__xr.head([0.6, 1.6, 0.4, 0.3]); });
  await frames(H2, 300);
  console.log('     (the arrows said ' + [e1, e1r].map(e => (e.hint ? e.hint.arrows.map(a => a.text + (a.round ? ' (a U-turn)' : '')).join(' and ') : 'nothing')).join('; turned round, ') + ')');
  check('guide: while the check by eye asks, both crosses lit with a beam and their letter over them (within 2 cm, over everything), an arrow to each under the question pointing at it (5 degrees) with its distance along the floor (A 1.3 m); turned round, a U-turn to the side where the cross behind you is',
    !hb1.length && !hb1r.length && e1r.shown, JSON.stringify({ hb1, hb1r, e1: e1.hint, e1r: e1r.hint }));
  const y1 = await eyePress(H2, 'eye:yes'), v1b = await G(H2), e1b = await EY(H2);
  check('guide: Yes to the check by eye stands as a check (by eye): the flow done, the question gone', y1 === 'pressed' && v1b.ok && v1b.ok.how === 'e' && v1b.flow === 'done' && !e1b.ask && !e1b.shown && !v1b.open,
    JSON.stringify({ y1, ok: v1b.ok, flow: v1b.flow, e1b }));
  check('guide: after Yes the crosses are as they were (no beam, letter, glow or arrows)', e1b.hint && !e1b.hint.on && !e1b.hint.arrowsOn && e1b.hint.spots.every(s => !s.vis && s.scale === 1 && s.col === 'ffb43b'),
    JSON.stringify(e1b.hint));
  const le = await listed(/lined up \(shared space, checked by eye\)/);
  check('guide: the laptop\'s list says checked by eye', le, await diag());
  // after a wake (the session hidden, then visible again): asked again
  await H2.evaluate(() => window.__xr.visibility('hidden'));
  await frames(H2, 400);
  await H2.evaluate(() => window.__xr.visibility('visible'));
  const wk = await stepUntil(H2, () => HOST.collab.eye().shown, null, 20000), e2 = await EY(H2);
  const y2 = await eyePress(H2, 'eye:yes'), v2y = await G(H2);
  check('guide: after a wake the check by eye asks again (why: the headset was off), and Yes stands again', wk && e2.why === 'wake' && e2.marks && y2 === 'pressed' && v2y.ok && v2y.ok.how === 'e',
    JSON.stringify({ wk, e2, y2, ok: v2y.ok }));
  // after a reset of the floor (Quest Browser's, with a transform that moves nothing here): asked again; No opens the
  // guide at Line up, to calibrate on the room's spots, saying why; the laptop's list says not lined up, by eye
  await H2.evaluate(F => window.__xr.floorReset(F, 0), FLOOR);
  const rs = await stepUntil(H2, () => HOST.collab.eye().shown, null, 20000), e3 = await EY(H2);
  const n3e = await eyePress(H2, 'eye:no'), v3n = await G(H2);
  await menuPic(H2, 'guide-17-eye-no.png');
  check('guide: after a floor reset the check by eye asks again; No opens the guide at Line up (calibrate on the room\'s spots, why above), not lined up meanwhile',
    rs && e3.why === 'reset' && n3e === 'pressed' && v3n.open && v3n.menu && v3n.step === 1 && v3n.case === 'room' && v3n.flow === 'on' && v3n.red && v3n.red.spot === 'e' && !v3n.ok &&
      v3n.status.k === 'no' && v3n.status.w === 'eye' && !(await EY(H2)).ask && await has(H2, 'guide:cal') === true,
    JSON.stringify({ rs, e3, n3e, v3n: [v3n.open, v3n.step, v3n.case, v3n.flow, v3n.red, v3n.status] }));
  const ln = await listed(/not lined up \(its crosses off the spots, by eye\)/);
  check('guide: the laptop\'s list says not lined up (its crosses off the spots, by eye)', ln, await diag());
  await tap(H2, 'guide:skip');
  // entering again: lined up through the shared space from the room's spots, the startup flow asks by eye instead of
  // opening at Check; No, then Next to Check, Check at A 3 cm off: green, the guide and the menu it opened close
  await H2.evaluate(() => window.__xr.end());
  await frames(H1, 200);
  await xr(H2, [0.6, 1.6, 0.4, 0.3]);
  await H2.evaluate(() => window.__xr.begin());
  await frames(H2, 300);
  await inSpace(H2);
  const st2 = await stepUntil(H2, () => HOST.collab.eye().shown, null, 25000);
  const v2 = await G(H2), e4 = await EY(H2);
  check('guide: a headset lined up through the shared space from the room\'s spots is asked by eye as it enters (the startup flow\'s question, not the guide at Check)',
    st2 && v2.src === 'adopted' && v2.flow === 'eye' && !v2.open && e4.why === 'start' && e4.marks, JSON.stringify({ st2, v2: [v2.open, v2.step, v2.case, v2.src, v2.flow, v2.status], e4 }));
  const n4 = await eyePress(H2, 'eye:no'), nx4 = await tap(H2, 'guide:next');
  const s2 = await selfCheck(H2, 'A', [SA[0] + 0.03, SA[1], SA[2]]);
  const v3 = await G(H2);
  check('guide: No, then Next to Check, Check at A 3 cm off: green, the guide and its menu close',
    n4 === 'pressed' && nx4 && s2 && v3.check.text === 'Lined up: 3 cm at spot A' && v3.ok && v3.ok.how === 'a' && v3.flow === 'done' && !v3.open && !v3.menu &&
      await H2.evaluate(() => HOST.collab.notes().some(n => n.title === 'Lined up: 3 cm')), JSON.stringify({ n4, nx4, s2, v3 }));
  const l4 = await listed(/lined up \(shared space, checked 3 cm at spot A\)/);
  check('guide: the laptop\'s list says checked 3 cm at spot A', l4, await diag());
  // 40 cm off: red, back to Line up (calibrate on the room's spots, and why); Calibrate there, on to Check by itself,
  // Check at B: green
  await H2.evaluate(() => { HOST.collab.guideOpen(2); window.__xr.step(); });
  const s3 = await selfCheck(H2, 'A', [SA[0] + 0.4, SA[1], SA[2]]);
  const v4 = await G(H2);
  await menuPic(H2, 'guide-17-red-line-up.png');
  check('guide: Check at A 40 cm off: red (40 cm out at spot A: not lined up), back to Line up to calibrate on the room\'s spots, saying why',
    s3 && v4.open && v4.step === 1 && v4.case === 'room' && v4.flow === 'on' && v4.check.text === '40 cm out at spot A: not lined up' && v4.status.k === 'no' && v4.status.w === 'check' && v4.red && v4.red.spot === 'a' && !v4.ok,
    JSON.stringify(v4));
  const cal2 = await tap(H2, 'guide:cal');
  await frames(H2, 100);
  await menuPic(H2, 'guide-18-calibrating.png');
  await touch(H2, SA); await touch(H2, SB);
  await H2.evaluate(() => window.__xr.ctrl(0, null));
  const to2b = await stepUntil(H2, () => { const g = HOST.collab.guide(); return g.open && g.step === 2 && g.case === 'check'; }, null, 5000);
  const v5 = await G(H2);
  const s4 = await selfCheck(H2, 'B', [SB[0], SB[1], SB[2] + 0.02]);
  const v6 = await G(H2);
  check('guide: Calibrate on the room\'s two spots from Line up goes on to Check by itself; Check at B 2 cm off: green, the flow done',
    cal2 && to2b && v5.src === 'marks' && !v5.red && s4 && v6.check.text === 'Lined up: 2 cm at spot B' && v6.ok && v6.ok.how === 'b' && v6.flow === 'done' && !v6.open &&
      await H2.evaluate(id => { const M = HOST.collab.internals().keys.get('rm'); return !!(M && M.v.by === id); }, await H1.evaluate(() => HOST.collab.id)),
    JSON.stringify({ cal2, to2b, v5: [v5.step, v5.case, v5.src, v5.red], s4, v6 }));
  const l5 = await listed(/lined up \(the room's spots, checked 2 cm at spot B\)/) && await listed(/lined up \(the room's spots, checked 3 cm at spot A\)/) && await listed(/2 of 2 headsets in the room lined up, 2 checked/);
  await laptopPic('guide-19-laptop-spots.png', /checked 2 cm at spot B/);
  check('guide: the laptop\'s list says each headset lined up from the room\'s spots and checked at its spot (2 of 2, 2 checked)', l5, await diag());
  await floorSpots({ H1, H2, A, xr, inSpace, stepUntil, tap, touch, selfCheck, G, menuPic });
  for (const H of [H1, H2]) await H.evaluate(() => window.__xr.end()).catch(() => {});
  for (const p of [A, H1, H2]) await p.context().close();
}

// ---- floor spots (v122; the end of the guide round, so --guide runs it): the spots are tape crosses on the floor, so a
// calibration's floor is the floor under them (mark A's touch less FLOOR_TIP), whatever a headset's own floor says. The
// first headset back with its own floor 20 cm too high (and a room scan's floor plane) finds its spots again, the room's
// floor on the true floor; calibrating on them again, spot B 5 cm higher is refused (back to spot A), then the spots on
// the floor (B 3 cm higher, within the 4 cm allowed): the room's floor on the true floor within 1 cm, its rm { a:
// FLOOR_TIP, f: 1 } and the log's touch heights and dh (over its floor and over the scan's). Back with its own floor 90 cm
// too low (the owner's Quest, 7 November 2026: spot A 92 cm over its floor, which v122's first limit refused), calibrating
// on them again is taken: no limit on how high spot A is over a headset's floor. The second with its own floor 15 cm too low the same,
// within 1 cm of the first, writing nothing to the room's floor; lined up through the shared space instead (its own floor
// kept there), Check at A on the spot says the 15 cm are in height. A calibration from before v122 (no f: two table
// corners) found again keeps the old rule: its own floor while the room's floor is other spots (and the room's floor spots
// left alone), the floor under it that an older device's rm says for its corners
async function floorSpots({ H1, H2, A, xr, inSpace, stepUntil, tap, touch, selfCheck, G, menuPic }) {
  const FUP = [FLOOR[0], 0.2, FLOOR[2], FLOOR[3]], FDN = [FLOOR[0], -0.15, FLOOR[2], FLOOR[3]];   // (each headset's floor: 20 cm too high, 15 cm too low)
  const SA = [1.0, TIP, -0.8], SB = [2.8, TIP, -0.2], dAB = Math.hypot(SB[0] - SA[0], SB[2] - SA[2]);
  // the room's frame as the pretend room has it: its origin and x axis in the room, what the headset's floor says, the room's floor
  const roomOf = H => H.evaluate(() => {
    const X = window.__xr, f = HOST.room.frame, R = HOST.room.internals(), M = HOST.collab.internals().keys.get('rm');
    return { src: HOST.room.src, o: f ? new THREE.Vector3(...f.o).applyMatrix4(X.W.floor).toArray().map(v => +v.toFixed(4)) : null,
      x: f ? new THREE.Vector3(...f.x).transformDirection(X.W.floor).toArray().map(v => +v.toFixed(4)) : null, y: f ? +f.o[1].toFixed(4) : null,
      mk: HOST.room.marks, note: HOST.room.floorNote(), f: R.saved ? R.saved.f : null, rm: M ? M.v : null, state: HOST.room.state };
  });
  const since = (H, mark) => H.evaluate(m => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf(m); return L.slice(i + 1); }, mark);
  const lastNote = H => H.evaluate(() => HOST.collab.notes().slice(-1)[0] || null);
  const calib = H => H.evaluate(() => { const c = HOST.room.internals().calib; return [HOST.room.state, c ? c.step : '']; });
  const back = async (H, head, floor, o) => {   // (a new session on that floor, in the shared space, its spots found again)
    await H.evaluate(() => window.__xr.end());
    await xr(H, head, Object.assign({ floor }, o || {}));
    await H.evaluate(p => { if (p) window.__xr.frame.detectedPlanes = new Set([{ semanticLabel: 'floor', planeSpace: { world: new THREE.Matrix4() }, polygon: [] }]); window.__xr.begin(); }, !!(o && o.plane));
    await frames(H, 300);
    await inSpace(H);
    return stepUntil(H, () => HOST.room.src === 'anchor' && !!HOST.room.frame, null, 15000);
  };
  // the first headset, its own floor 20 cm too high, with a room scan whose floor plane is the true floor: its spots found
  // again put the room's floor on the true floor
  const f1 = await back(H1, [0, 1.6, 0, 0], FUP, { plane: true, features: ['local-floor', 'anchors', 'shared', 'plane-detection'] });
  const r1 = await roomOf(H1);
  check('floor spots: a headset whose own floor is 20 cm too high finds its floor spots again: the room\'s floor on the true floor (within 1 cm), and it says its floor is 20 cm higher',
    f1 && r1.src === 'anchor' && near(r1.o, [SA[0], 0, SA[2]], 0.01) && Math.abs(r1.y + 0.2) < 0.01 && r1.f === 1 && /floor is 20 cm higher than the room/.test(r1.note), JSON.stringify(r1));
  // calibrating on them again: spot B 5 cm higher than spot A refused (back to A), then both on the floor (B 3 cm higher
  // than A, as a controller tilted another way puts its tip: taken)
  await H1.evaluate(() => { HOST.collab.guideOpen(1); window.__xr.step(); });
  const c0 = await tap(H1, 'guide:cal');
  await H1.evaluate(() => window.__collabLog.push({ ev: 'test floor spots' }));
  await touch(H1, SA); await touch(H1, [SB[0], SB[1] + 0.05, SB[2]]);
  const s1 = await calib(H1), n1 = await lastNote(H1);
  check('floor spots: spot B 5 cm higher than spot A is refused, back to spot A (Spots at different heights: both on the floor)',
    c0 && s1[0] === 'mark-a' && s1[1] === 'a' && !!n1 && n1.title === 'Spots at different heights' && /^Spot B is 5 cm higher than spot A\. Both spots must be on the floor/.test(n1.text), JSON.stringify({ c0, s1, n1 }));
  await touch(H1, SA); await touch(H1, [SB[0], SB[1] + 0.03, SB[2]]);
  await H1.evaluate(() => window.__xr.ctrl(0, null));
  await stepUntil(H1, () => HOST.room.src === 'marks', null, 5000);
  const r2 = await roomOf(H1), l1 = (await since(H1, 'test floor spots')).filter(e => /^(mark refused|floor spots)$/.test(e.ev));
  const sp = l1.find(e => e.ev === 'floor spots') || null, rh = l1.find(e => e.ev === 'mark refused' && e.why === 'heights') || null, h1Id = await H1.evaluate(() => HOST.collab.id);
  check('floor spots: on the floor (B 3 cm higher than A) they are taken, the room\'s floor on the true floor (within 1 cm) though this headset\'s floor is 20 cm too high; the room\'s floor is floor spots (rm: a 2 cm, f 1)',
    r2.src === 'marks' && near(r2.o, [SA[0], 0, SA[2]], 0.01) && r2.f === 1 && !!r2.mk && Math.abs(r2.mk[0] - TIP) < 2e-3 && Math.abs(r2.mk[1] - dAB) < 0.01 &&
      !!r2.rm && r2.rm.f === 1 && Math.abs(r2.rm.a - TIP) < 1e-3 && r2.rm.by === h1Id && /floor is 20 cm higher than the room/.test(r2.note), JSON.stringify(r2));
  check('floor spots: the log has the refusals (B 5 cm over A) and the touch heights, over this headset\'s floor (-18 cm and -15 cm, 3 cm apart) and over the room scan\'s floor plane (2 cm and 5 cm)',
    l1.filter(e => e.ev === 'mark refused').map(e => e.why).join() === 'heights' && !!rh && Math.abs(rh.dh - 0.05) < 3e-3 && !!sp && Math.abs(sp.a + 0.18) < 3e-3 &&
      Math.abs(sp.b + 0.15) < 3e-3 && Math.abs(sp.dh - 0.03) < 3e-3 && Array.isArray(sp.scan) && Math.abs(sp.scan[0] - TIP) < 3e-3 && Math.abs(sp.scan[1] - TIP - 0.03) < 3e-3 &&
      sp.tip === TIP, JSON.stringify(l1));
  // the owner's case: back with its own floor 90 cm too low, spot A touched on the floor is 92 cm over this headset's
  // floor; taken (nothing refused), the room's floor on the true floor (within 1 cm), its floor said 90 cm lower
  await frames(H1, 600);   // (the new spots' anchors made before the session ends)
  const FLOW = [FLOOR[0], -0.9, FLOOR[2], FLOOR[3]];
  const f9 = await back(H1, [0, 1.6, 0, 0], FLOW);
  await H1.evaluate(() => window.__collabLog.push({ ev: 'test floor spots low' }));
  await H1.evaluate(() => { HOST.collab.guideOpen(1); window.__xr.step(); });
  const c9 = await tap(H1, 'guide:cal');
  await touch(H1, SA);
  const s9 = await calib(H1);
  await touch(H1, SB);
  await H1.evaluate(() => window.__xr.ctrl(0, null));
  await stepUntil(H1, () => HOST.room.src === 'marks', null, 5000);
  const r9 = await roomOf(H1), l9 = (await since(H1, 'test floor spots low')).filter(e => /^(mark refused|floor spots)$/.test(e.ev));
  const sp9 = l9.find(e => e.ev === 'floor spots') || null;
  await menuPic(H1, 'guide-20-floor-far-off.png');
  check('floor spots: a headset whose own floor is 90 cm too low (spot A 92 cm over it, the owner\'s Quest) calibrates on them: spot A taken, nothing refused, the room\'s floor on the true floor (within 1 cm), its floor said 90 cm lower',
    f9 && c9 && s9[0] === 'mark-b' && s9[1] === 'b' && r9.src === 'marks' && near(r9.o, [SA[0], 0, SA[2]], 0.01) && r9.f === 1 && Math.abs(r9.y - 0.9) < 0.01 &&
      /floor is 90 cm lower than the room/.test(r9.note) && !l9.some(e => e.ev === 'mark refused') && !!sp9 && Math.abs(sp9.a - 0.92) < 3e-3 &&
      !!r9.rm && r9.rm.f === 1 && Math.abs(r9.rm.a - TIP) < 1e-3, JSON.stringify({ f9, c9, s9, r9, l9 }));
  // the second headset, its own floor 15 cm too low: its floor spots found again, then calibrated on again, the room's
  // floor within 1 cm of the first's, nothing written to the room's floor (the same spots: within 10 cm of the distance)
  const rmWas = JSON.stringify((await roomOf(H1)).rm);
  await H2.evaluate(() => window.__collabLog.push({ ev: 'test floor spots' }));
  const f2 = await back(H2, [0.6, 1.6, 0.4, 0.3], FDN);
  const r3a = await roomOf(H2);
  await H2.evaluate(() => { HOST.collab.guideOpen(1); window.__xr.step(); });
  const c2 = await tap(H2, 'guide:cal');
  await touch(H2, SA); await touch(H2, SB);
  await H2.evaluate(() => window.__xr.ctrl(0, null));
  await stepUntil(H2, () => HOST.room.src === 'marks', null, 5000);
  await frames(H2, 1200);   // (its room's floor looked at again meanwhile)
  const r3b = await roomOf(H2), r1b = await roomOf(H1), cl2 = (await since(H2, 'test floor spots')).filter(e => e.ev === 'floor claimed');
  check('floor spots: a second headset whose own floor is 15 cm too low finds its floor spots again and calibrates on them again: the room\'s floor within 1 cm of the first headset\'s (origin and direction)',
    f2 && r3a.src === 'anchor' && near(r3a.o, [SA[0], 0, SA[2]], 0.01) && c2 && r3b.src === 'marks' && r3b.f === 1 && near(r3b.o, r1b.o, 0.01) && near(r3b.x, r1b.x, 0.005) &&
      Math.abs(r3b.y - 0.15) < 0.01 && /floor is 15 cm lower than the room/.test(r3b.note), JSON.stringify({ f2, r3a, r3b, r1b }));
  check('floor spots: the second headset writes nothing to the room\'s floor (the same spots, within 10 cm of the distance)', !cl2.length && JSON.stringify(r3b.rm) === rmWas,
    JSON.stringify({ cl2, rm: r3b.rm, rmWas }));
  // lined up through the shared space instead (Forget: it keeps its own floor there), Check at A with the tip on spot A:
  // 15 cm out, all of it in height (this headset's floor against the room's)
  await H2.evaluate(() => HOST.room.forget());
  const ad = await stepUntil(H2, () => HOST.room.src === 'adopted' && !!HOST.room.marks, null, 20000);
  await H2.evaluate(() => { HOST.collab.guideOpen(2); window.__xr.step(); });
  const sc = await selfCheck(H2, 'A', SA), gc = await G(H2);
  check('floor spots: a headset lined up through the shared space keeps its own floor (15 cm too low); Check at A on the spot says so: 15 cm out at spot A (15 cm in height)',
    ad && sc && gc.check.text === '15 cm out at spot A (15 cm in height): fine for walking about; calibrate on the spots for close work' &&
      await H2.evaluate(() => HOST.collab.notes().some(n => n.title === '15 cm out (15 cm in height)')), JSON.stringify({ ad, sc, check: gc.check, src: gc.src }));
  // a calibration from before v122 (no f: two table corners, 1.2 m apart), found again: the old rule. The room's floor is
  // other spots, so its own floor; the room's floor spots left alone (their headset is here)
  await H1.evaluate(() => window.__xr.end());   // (no session: nobody writes the room's floor spots again below)
  const TA = [1.4, 0.76, 0.5], TB = [2.6, 0.76, 0.5];
  await H2.evaluate(() => window.__xr.end());
  await H2.evaluate(([F, a, b]) => {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), W = new THREE.Matrix4().compose(V(F[0], F[1], F[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), F[3]), V(1, 1, 1)).invert();
    const lf = p => V(...p).applyMatrix4(W).toArray().map(v => Math.round(v * 1000) / 1000), ha = 'old-a-' + Date.now(), hb = 'old-b-' + Date.now();
    window.__handles.set(ha, new THREE.Matrix4().makeTranslation(...a)); window.__handles.set(hb, new THREE.Matrix4().makeTranslation(...b));
    const S = { v: 2, a: lf(a), b: lf(b), at: Date.now() - 86400000, anchors: [ha, hb] };
    localStorage.setItem('roomFrame', JSON.stringify(S)); HOST.room.internals().saved = S;
    window.__collabLog.push({ ev: 'test old marks' });
  }, [FDN, TA, TB]);
  const rmOld = JSON.stringify((await roomOf(H2)).rm);
  await xr(H2, [0.6, 1.6, 0.4, 0.3], { floor: FDN, features: ['local-floor', 'anchors'] });
  await H2.evaluate(() => window.__xr.begin());
  const fo = await stepUntil(H2, () => HOST.room.src === 'anchor' && !!HOST.room.frame, null, 15000);
  await frames(H2, 1200);
  const o1 = await roomOf(H2), oc = (await since(H2, 'test old marks')).filter(e => e.ev === 'floor claimed');
  check('floor spots: a calibration from before v122 (no f, two table corners) found again keeps the old rule: its own floor (the room\'s floor is other spots), the room\'s floor spots left alone',
    fo && o1.src === 'anchor' && !o1.f && Math.abs(o1.y) < 3e-3 && Math.abs(o1.o[1] + 0.15) < 0.01 && !!o1.mk && Math.abs(o1.mk[0] - 0.91) < 0.01 && Math.abs(o1.mk[1] - 1.2) < 0.01 &&
      !oc.length && JSON.stringify(o1.rm) === rmOld, JSON.stringify({ fo, o1, oc, rmOld }));
  // ...and an older device's floor for those corners (rm: mark A 76 cm over the true floor, no f): the room stands on it
  const aId = await A.evaluate(() => HOST.collab.id);
  await A.evaluate(v => HOST.collab.publish([['rm', v]]), { a: 0.76, d: 1.2, by: aId, at: Date.now() });
  const ot = await stepUntil(H2, () => Math.abs(HOST.room.frame.o[1] - 0.15) < 0.01, null, 10000);
  const o2 = await roomOf(H2);
  check('floor spots: ...and with an older device\'s floor for those corners (rm without f) it stands the room on it, as before v122 (the room\'s floor on the true floor)',
    ot && Math.abs(o2.o[1]) < 0.01 && !!o2.mk && Math.abs(o2.mk[0] - 0.76) < 0.01 && !!o2.rm && o2.rm.by === aId, JSON.stringify(o2));
  await H2.evaluate(() => { localStorage.removeItem('roomFrame'); localStorage.removeItem('roomFrames'); window.__xr.end(); });
}
// ------------------------------------------ the room setup guide and Touch the spot (a room of its own) --
def('guideRound', { flag: 'guide', about: 'only the room setup guide and Touch the spot: guideRound, in a room of its own (main)', main: true, stories: false }, () => guideRound());
