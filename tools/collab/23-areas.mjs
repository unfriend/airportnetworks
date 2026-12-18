// The room test's round areasRound (--areas): what it checks, docs/agents/testing.md ("Shared rooms").
import { check, def, dist, near, open, port, ready, roomInfo, until } from './head.mjs';
import { PICK_STORY } from './stories.mjs';
import { FLOOR, LOCAL, SHARED, TIP, frameFor, frames, unapply, unit, xrInstall } from './kit.mjs';

// ---- areas (v131; --areas runs only this part, a room of its own, a few minutes; also in the main run after places).
// One shared room with several pairs of tape crosses, all in the one room frame (rp.<id>), and a place per area. A page
// starts the room; two pretend AR headsets with saved anchors (installXR's map of handles: removing one stands for "not
// in that area"). Headset 1 calibrates on spots A and B, walks 12 m to a part of the room whose floor stands 15 cm
// higher and adds the area Lab there (its crosses C and D, written as rp.<id>, their room points within 1 cm of the
// truth, its own place there at once); headset 2, its floor and turn other, calibrates on C and D only: its room within
// 1 cm and 0.5 degrees of headset 1's, the room's floor under it, the same room throughout (nothing joined); its crosses
// lettered C and D at the area's points, with the area's name; a calibration on C and D at the wrong spacing refused in
// words. A new session of headset 1 at Lab lines up from its Lab place with no join, the check by eye's crosses and arrows
// saying C and D; walking back to spots A and B switches places (area switch in the log, the check by eye asks why: the
// area). A v130 place without yb learns it as its two anchors are tracked; a v3 place reads as spots A and B's. Forget
// area (its tombstone) and that area's places dropped at the next session; spots A and B taped again make an area stale
// and its places go too. Compare across areas never calls the shared space split. A device of networks-40 is refused
async function areasRound() {
  const P = await open('#stories');
  await P.evaluate(async () => { await HOST.collab.detect(); HOST.collab.create(); });
  await until(P, () => HOST.collab.status === 'open' && !!HOST.collab.val('rid'), null, 15000);
  const code = await P.evaluate(() => HOST.collab.code), pId = await P.evaluate(() => HOST.collab.id);
  await P.evaluate(k => HOST.collab.add(k, { x: 30, z: -30, yaw: 0 }), PICK_STORY);   // (a station far off: no menu opening by itself for an empty room)
  const H1 = await open('#s=' + code, { width: 320, height: 200 }), H2 = await open('#s=' + code, { width: 320, height: 200 });
  for (const H of [H1, H2]) { await until(H, () => HOST.collab.status === 'open' && HOST.collab.stations().length === 1, null, 20000); await ready(H, 'airports'); }
  // the crosses in the pretend room: spots A and B, and Lab's C and D 12 m off on a floor 15 cm higher (a step)
  const STEP = 0.15, SA = [1.0, TIP, -0.4], SB = [3.0, TIP, 0.1], SC = [13.0, STEP + TIP, 2.0], SD = [14.6, STEP + TIP, 3.2];
  const AT1 = [2.0, 1.6, 0.2, 0.3], AT2 = [13.8, 1.6 + STEP, 2.6, -0.4];
  const F2 = [-0.8, 0.03, 0.6, -2.1], L2 = [-0.8, 1.63, 0.6, -2.1];   // (headset 2's local-floor, its Guardian floor 3 cm high, and its local space)
  // the room's truth: origin the floor under spot A, x towards spot B; a point of the pretend room in room coordinates
  const RX = unit([SB[0] - SA[0], 0, SB[2] - SA[2]]), RW = [SA[0], 0, SA[2], Math.atan2(-RX[2], RX[0])], inRoom = p => unapply(RW, p);
  const go = async (H, head, o) => {
    await xrInstall(H, Object.assign({ mode: 'immersive-ar', features: ['local-floor', 'anchors', 'shared'], local: LOCAL, floor: FLOOR, shared: SHARED, sharedId: '', head }, o || {}));
    await H.evaluate(() => window.__xr.begin());
    await frames(H, 300);
  };
  const end = H => H.evaluate(() => window.__xr.end());
  const touch = async (H, p) => {   // (held still on the cross, the controller pointing down, then the trigger)
    await H.evaluate(p => window.__xr.ctrl(0, p, [0, -1, 0]), p); await frames(H, 650);
    await H.evaluate(() => HOST.cur.peek('XR.ctrls[0].wantPress = true')); await frames(H, 150);
  };
  const free = H => H.evaluate(() => window.__xr.ctrl(0, null));
  const PS = H => H.evaluate(() => HOST.room.places());
  const AR = H => H.evaluate(() => HOST.collab.areas());
  // headset H's room frame in the pretend room (its origin and x axis), and whether it is the room's truth (1 cm, 0.5 degrees)
  const frameW = H => H.evaluate(() => {
    const X = window.__xr, f = HOST.room.frame;
    return { src: HOST.room.src, code: HOST.collab.code, pair: HOST.room.places().pair, o: f && new THREE.Vector3(...f.o).applyMatrix4(X.W.floor).toArray(), x: f && new THREE.Vector3(...f.x).transformDirection(X.W.floor).toArray() };
  });
  const deg = (a, b) => Math.acos(Math.min(1, (a[0] * b[0] + a[2] * b[2]) / Math.hypot(a[0], a[2]) / Math.hypot(b[0], b[2]))) * 180 / Math.PI;
  const truth = f => !!f.o && dist(f.o, [SA[0], 0, SA[2]]) < 0.01 && deg(f.x, RX) < 0.5;
  const mark = (H, m) => H.evaluate(m => window.__collabLog.push({ ev: m }), m);
  const since = (H, m) => H.evaluate(m => { const L = window.__collabLog, i = L.map(e => e.ev).lastIndexOf(m); return L.slice(i + 1).map(e => Object.assign({}, e)); }, m);
  const notes = H => H.evaluate(() => HOST.collab.notes().map(n => n.title + ': ' + n.text));
  const look = async H => {
    const n = (await PS(H)).surveys;
    await H.evaluate(() => HOST.room.places({ look: true }));
    return until(H, n => { window.__xr.step(); const s = HOST.room.places(); return s.surveys > n && !s.busy; }, n, 15000);
  };
  // the crosses headset H draws now, in the pretend room, and their letters and sign
  const crosses = H => H.evaluate(() => {
    const X = window.__xr, O = HOST.collab.overlay(), w = o => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(X.W.local).toArray().map(v => +v.toFixed(3));
    X.step();
    return { shown: O.marks.visible, a: w(O.crossA), b: w(O.crossB), sign: O.markName ? O.markName.text : null, letters: HOST.collab.areas().letters };
  });
  // (v139) the room's other areas' crosses headset H draws now beside its own (areaMarks): each pair's two crosses and sign
  const otherCrosses = H => H.evaluate(() => {
    const X = window.__xr, O = HOST.collab.overlay(), w = o => o.getWorldPosition(new THREE.Vector3()).applyMatrix4(X.W.local).toArray().map(v => +v.toFixed(3));
    X.step();
    return { shown: !!(O.areaMarks && O.areaMarks.visible), pairs: (O.areaPairs || []).filter(P => P.g.visible).map(P => ({ a: w(P.a), b: w(P.b), sign: P.text })) };
  });
  const hideHandles = (H, pair) => H.evaluate(([c, k]) => {
    const ps = HOST.room.places().list.filter(p => p.code === c && p.pair === k), out = [];
    for (const p of ps) for (const u of p.anchors) { out.push([u, window.__handles.get(u)]); window.__handles.delete(u); }
    window.__hid = (window.__hid || []).concat(out);
    return out.length;
  }, [code, pair]);
  const showHandles = H => H.evaluate(() => { for (const [u, w] of window.__hid || []) window.__handles.set(u, w); window.__hid = []; });
  try {
    // headset 1 calibrates on spots A and B
    await go(H1, AT1);
    await H1.evaluate(() => HOST.room.calibrate(''));
    await touch(H1, SA); await touch(H1, SB); await free(H1);
    const c1 = await until(H1, () => { window.__xr.step(); const p = HOST.room.places().list.find(q => q.code === HOST.collab.code && !q.pair); return !!(p && p.kept && HOST.room.src === 'marks'); }, null, 10000);
    const f1 = await frameW(H1);
    check('areas: headset 1 calibrates on spots A and B: the room\'s truth (within 1 cm and 0.5 degrees)', c1 && truth(f1), JSON.stringify(f1));
    // ...walks 12 m to where the floor is 15 cm higher and adds Lab there: the keypad's name, then its two crosses touched
    await H1.evaluate(h => window.__xr.head(h), AT2);
    await frames(H1, 300);
    await mark(H1, 'test areas add');
    const add0 = await H1.evaluate(() => HOST.collab.areaAdd('Lab'));
    const ad0 = (await AR(H1)).adding;
    await touch(H1, SC);
    const ad1 = (await AR(H1)).adding;
    await touch(H1, SD); await free(H1);
    const made = await until(H1, () => { window.__xr.step(); const A = HOST.collab.areas(), L = A.list.find(x => x.name === 'Lab'), p = L && HOST.room.places().list.find(q => q.pair === L.id);
      return !!(L && p && p.kept && p.yb !== null && !A.side); }, null, 10000);
    const A1 = await AR(H1), lab = A1.list.find(x => x.name === 'Lab') || null, rk = (await roomInfo(code)).keys, rm = rk.rm && rk.rm.v;
    const s1 = await PS(H1), pl = lab && s1.list.find(q => q.pair === lab.id), la = await since(H1, 'test areas add'), added = la.find(e => e.ev === 'area added') || null;
    const tC = inRoom(SC), tD = inRoom(SD);
    check('areas: headset 1 adds Lab 12 m off (the floor 15 cm higher): rp.<id> written with its letters C and D, its crosses within 1 cm of the truth in room coordinates, its base spots A and B\'s, the room the same',
      add0 && !!ad0 && ad0.step === 'a' && ad0.L.join('') === 'CD' && !!ad1 && ad1.step === 'b' && made && !!lab && lab.n === 2 && lab.L.join('') === 'CD' && dist(lab.a, tC) < 0.01 && dist(lab.b, tD) < 0.01 &&
        !!rk['rp.' + lab.id] && !!rm && lab.base.at === (rm.t || rm.at) && (await H1.evaluate(() => HOST.collab.code)) === code && !!added && Math.abs(added.floor[0] - STEP) < 0.01,
      JSON.stringify({ add0, ad0, ad1, made, lab, tC, tD, rm, added }));
    // (v139; the owner, 12 November 2026: "When i add new areas they dont show visible crosses") headset 1, lined up by
    // spots A and B, draws Lab's crosses too once it is added, at their points, with Lab's sign, beside its own A and B
    const xo = await otherCrosses(H1), xa = await crosses(H1), lp = xo.pairs.find(P => P.sign === 'Lab: C and D');
    check('areas: headset 1 draws the new area\'s crosses at once beside spots A and B (its sign Lab: C and D, its crosses at their points)',
      xo.shown && !!lp && near(lp.a, SC, 0.02) && near(lp.b, SD, 0.02) && xa.shown && near(xa.a, SA, 0.02) && near(xa.b, SB, 0.02), JSON.stringify({ xo, xa }));
    check('areas: ...and headset 1 has its own place at Lab at once: two anchors saved from the same touches, its room points copied, yb measured',
      !!pl && pl.kept && pl.n === 2 && dist(pl.ra, tC) < 0.01 && dist(pl.rb, tD) < 0.01 && Number.isFinite(pl.yb) && Math.abs(pl.yb) < 0.01, JSON.stringify(pl));
    // headset 2, its floor 3 cm high and turned otherwise, calibrates on C and D only
    await mark(H2, 'test areas h2');
    await go(H2, AT2, { floor: F2, local: L2 });
    await H2.evaluate(id => { HOST.collab.areaPick(id); HOST.room.calibrate(id); }, lab.id);
    const st2 = await H2.evaluate(() => [HOST.room.state, HOST.room.internals().calib && HOST.room.internals().calib.k]);
    await touch(H2, SC); await touch(H2, SD); await free(H2);
    const c2 = await until(H2, k => { window.__xr.step(); const p = HOST.room.places().list.find(q => q.pair === k); return !!(p && p.kept && HOST.room.src === 'marks'); }, lab.id, 10000);
    const f2 = await frameW(H2), fl2 = await H2.evaluate(() => { const X = window.__xr, f = HOST.room.frame; return new THREE.Vector3(...f.o).applyMatrix4(X.W.floor).y; });
    const l2 = await since(H2, 'test areas h2'), x2 = await crosses(H2);
    check('areas: headset 2 calibrates on Lab\'s C and D only: its room within 1 cm and 0.5 degrees of the truth (and so of headset 1\'s), the room\'s floor under it, the same room, nothing joined',
      st2[0] === 'mark-a' && st2[1] === lab.id && c2 && truth(f2) && f2.code === code && Math.abs(fl2) < 0.01 && dist(f2.o, f1.o) < 0.01 && deg(f2.x, f1.x) < 0.5 && !l2.some(e => e.ev === 'place join' || e.ev === 'join'),
      JSON.stringify({ st2, c2, f2, fl2, f1, joins: l2.filter(e => /join/.test(e.ev)) }));
    check('areas: headset 2 draws Lab\'s crosses at its points, lettered C and D, its sign saying the area', x2.shown && near(x2.a, SC, 0.02) && near(x2.b, SD, 0.02) && x2.letters.join('') === 'CD' && x2.sign === 'Lab: C and D',
      JSON.stringify(x2));
    // (M1, 8 December 2026) the page's line-up list names the area headset 2 lines up from, and after its check at C the
    // spot: the page's presence parser kept k, h, w, c, ck and the asks' fields of lu but dropped pk, so the list said the
    // room's spots and spot A (presence goes out only while a headset's frames run: frames, then the list read, until it says)
    const luList = () => P.evaluate(() => [...document.querySelectorAll('#shared .sh-lu li')].map(li => li.textContent).join(' | '));
    const luSays = async (re, ms) => { const t0 = Date.now(); let t = ''; for (;;) { await frames(H2, 300); t = await luList(); if (re.test(t) || Date.now() - t0 > ms) return t; } };
    await P.evaluate(() => HOST.collab.dialog(true));
    const lr1 = await luSays(/lined up \(Lab's spots/, 15000), pk2 = await H2.evaluate(() => HOST.collab.staff().lu.pk || '');
    check('areas: the page\'s line-up list says headset 2 is lined up by Lab\'s spots (presence lu.pk kept)', pk2 === lab.id && /lined up \(Lab's spots, not checked yet\)/.test(lr1), JSON.stringify({ pk2, list: lr1 }));
    const idle2 = await H2.evaluate(id => { const was = HOST.collab.menuIdle(); HOST.collab.panelOpen(true); HOST.collab.menuIdle(1e9); HOST.collab.checkArm(true, 'a', id); return was; }, lab.id);
    const armed2 = await H2.evaluate(() => HOST.collab.guide().check.s);
    await touch(H2, [SC[0] + 0.02, SC[1], SC[2]]); await free(H2);
    const lr2 = await luSays(/Lab's spots, checked \d+ cm at spot C\)/, 15000), g2 = await H2.evaluate(() => HOST.collab.guide().check);
    check('areas: after its check at C (2 cm off) the list says checked 2 cm at spot C, not spot A', armed2 === 'armed' && /lined up \(Lab's spots, checked 2 cm at spot C\)/.test(lr2), JSON.stringify({ armed2, g2, list: lr2 }));
    await H2.evaluate(ms => { HOST.collab.panelOpen(false); HOST.collab.menuIdle(ms); }, idle2);
    await P.evaluate(() => HOST.collab.dialog(false));
    // a calibration on C and D at the wrong spacing (the second cross 50 cm short): refused in words, back to C
    const dCD = Math.hypot(SD[0] - SC[0], SD[2] - SC[2]), SDs = [SC[0] + (SD[0] - SC[0]) * (1 - 0.5 / dCD), SD[1], SC[2] + (SD[2] - SC[2]) * (1 - 0.5 / dCD)];
    await H2.evaluate(id => HOST.room.calibrate(id), lab.id);
    await touch(H2, SC); await touch(H2, SDs); await free(H2);
    const wr = await H2.evaluate(() => ({ state: HOST.room.state, k: HOST.room.internals().calib && HOST.room.internals().calib.k, note: HOST.collab.notes().slice(-1)[0] }));
    await H2.evaluate(() => HOST.room.cancel());
    check('areas: a calibration on C and D 50 cm short of Lab\'s spacing is refused in words (these crosses are 1.5 m apart; Lab\'s are 2.0 m), back to C',
      wr.state === 'mark-a' && wr.k === lab.id && !!wr.note && wr.note.title === 'Not this area\'s crosses' && /1\.5 m apart; Lab's C and D are 2\.0 m/.test(wr.note.text), JSON.stringify(wr));
    // a new session of headset 1 at Lab (spots A and B's anchors not there): lined up from its Lab place, no join; the check
    // by eye's crosses and arrows say C and D
    await end(H1);
    await hideHandles(H1, '');
    await mark(H1, 'test areas lab session');
    await go(H1, AT2, { guide: true });
    const s3 = await until(H1, k => { window.__xr.step(); return HOST.room.places().pair === k && HOST.room.src === 'anchor' && !!HOST.room.frame && HOST.collab.eye().shown; }, lab.id, 30000);
    const f3 = await frameW(H1), l3 = await since(H1, 'test areas lab session'), e3 = await H1.evaluate(() => { window.__xr.step(); return Object.assign(HOST.collab.eye(), { hint: HOST.collab.eyeHint() }); });
    const ar3 = e3.hint && e3.hint.arrows, sp3 = e3.hint && e3.hint.spots;
    check('areas: a new session of headset 1 at Lab lines up from its Lab place (its anchors), no join, the room\'s truth', s3 && truth(f3) && f3.code === code && !l3.some(e => e.ev === 'place join'),
      JSON.stringify({ s3, f3, l: l3.filter(e => /place|join|area/.test(e.ev)).map(e => e.ev) }));
    check('areas: ...the check by eye asks; its lit crosses lettered C and D, its arrows saying "C ... m" and "D ... m"', s3 && !!ar3 && sp3.map(s => s.ch).join('') === 'CD' &&
      ar3.some(a => /^C (here|\d+\.\d m)/.test(a.text)) && ar3.some(a => /^D (here|\d+\.\d m)/.test(a.text)), JSON.stringify({ why: e3.why, ar3, sp3: sp3 && sp3.map(s => s.ch) }));
    await H1.evaluate(() => { const r = HOST.collab.overlay().eye.regions.find(q => q.id === 'eye:yes'); if (r && r.fn) r.fn(); });
    // walking back to spots A and B (their anchors there again): the places looked for, spots A and B's taken (area switch)
    await showHandles(H1);
    await H1.evaluate(h => window.__xr.head(h), AT1);
    await frames(H1, 300);
    await mark(H1, 'test areas back');
    await look(H1);
    const s4 = await until(H1, () => { window.__xr.step(); return HOST.room.places().pair === '' && HOST.room.src === 'anchor' && HOST.collab.eye().why === 'area'; }, null, 20000);
    const f4 = await frameW(H1), l4 = await since(H1, 'test areas back'), sw = l4.find(e => e.ev === 'area switch') || null;
    const e4 = await until(H1, () => { window.__xr.step(); return HOST.collab.eye().shown; }, null, 15000), x4 = await crosses(H1);
    check('areas: walking back to spots A and B switches places (area switch in the log, how far the room moved), the room\'s truth, the check by eye asks (another area\'s spots), its crosses A and B',
      s4 && !!sw && sw.to === '' && sw.from === lab.id && sw.d < 1 && truth(f4) && e4 && x4.letters.join('') === 'AB' && near(x4.a, SA, 0.02) && f4.code === code && !l4.some(e => e.ev === 'place join'),
      JSON.stringify({ s4, sw, f4, x4, l: l4.filter(e => /place|area|eye/.test(e.ev)).map(e => [e.ev, e.why || e.to || '']) }));
    await H1.evaluate(() => { const r = HOST.collab.overlay().eye.regions.find(q => q.id === 'eye:yes'); if (r && r.fn) r.fn(); HOST.collab.autoGuide(false); });
    // a v130 place (roomFrames v3) without yb: read as spots A and B's, and it learns yb once its two anchors are tracked
    await mark(H1, 'test areas yb');
    const v3 = await H1.evaluate(c => {
      const S = JSON.parse(localStorage.getItem('roomFrames')), p = S.places.find(q => q.code === c && !q.pair);
      const q = { code: p.code, rid: p.rid, a: p.a, b: p.b, at: p.at, used: Date.now(), anchors: p.anchors, n: 2, f: 1 };
      localStorage.setItem('roomFrames', JSON.stringify({ v: 3, one: false, places: [q] }));
      const s = HOST.room.places({ reload: true });
      return { list: s.list.map(x => [x.code, x.pair, x.yb]), stored: JSON.parse(localStorage.getItem('roomFrames')).v };
    }, code);
    const yb = await until(H1, () => { window.__xr.step(); const p = HOST.room.places().list.find(q => q.code === HOST.collab.code && !q.pair); return !!p && p.yb !== null && HOST.room.src === 'anchor'; }, null, 15000);
    const s5 = await PS(H1), l5 = await since(H1, 'test areas yb'), st5 = await H1.evaluate(() => JSON.parse(localStorage.getItem('roomFrames')));
    const p5 = s5.list.find(q => q.code === code && !q.pair);
    check('areas: a v130 place (roomFrames v3, two anchors, no yb) reads as spots A and B\'s, and learns yb the first time its two anchors are tracked (kept as v4)',
      v3.list.length === 1 && v3.list[0][1] === '' && v3.list[0][2] === null && v3.stored === 4 && yb && !!p5 && Math.abs(p5.yb) < 0.01 && l5.some(e => e.ev === 'place yb') &&
        st5.v === 4 && Number.isFinite(st5.places[0].yb), JSON.stringify({ v3, yb, p5, st5 }));
    // compare across areas: headset 1 (spots A and B's marks) in a shared space for which someone published a frame from
    // Lab's marks far off: logged, never compared as split; one from spots A and B's marks is compared
    await mark(H1, 'test areas compare');
    await H1.evaluate(() => { const X = window.__xr; X.spaces.shared.UUId = 'AR1'; for (const fn of X.resets.shared || []) fn({ transform: null }); HOST.room.internals().visibleAt = 0; });
    // (headset 1, calibrated, publishes its own frame for the new space at once (publishOwn): the frame from Lab's goes
    // in after it, or the two race at the relay and headset 1's, last, overwrites it)
    const h1Id = await H1.evaluate(() => HOST.collab.id);
    let ownAR1 = false;
    for (let i = 0; i < 50 && !ownAR1; i++) { await frames(H1, 100); const k = (await roomInfo(code)).keys['rf.AR1']; ownAR1 = !!k && k.by === h1Id; }
    const fr = frameFor([RW[0] + 0.8, 0, RW[2] - 0.6, RW[3] + 0.3], 'AR1', pId, Date.now());
    await P.evaluate(([k, v]) => HOST.collab.publish([[k, v]]), ['rf.AR1', Object.assign({ g: 'marks', m: { k: lab.id, a: tC, b: tD } }, fr)]);
    const cx = await until(H1, () => { window.__xr.step(); return window.__collabLog.some(e => e.ev === 'compare across areas'); }, null, 12000);
    await frames(H1, 6500);
    const cmp1 = await H1.evaluate(() => HOST.room.cmp), split1 = (await roomInfo(code)).keys['rs.AR1'] || null;
    await P.evaluate(([k, v]) => HOST.collab.publish([[k, v]]), ['rf.AR1', Object.assign({ g: 'marks', m: [TIP, 2, TIP] }, fr, { at: Date.now() + 1 })]);
    const cmp2 = await until(H1, () => { window.__xr.step(); return !!HOST.room.cmp; }, null, 12000);
    check('areas: a frame from Lab\'s marks through the shared space, 1 m off, is not compared with spots A and B\'s (logged; the space not called split); one from spots A and B\'s marks is',
      ownAR1 && cx && !cmp1 && !split1 && cmp2, JSON.stringify({ ownAR1, cx, cmp1, split1, cmp2 }));
    await P.evaluate(() => HOST.collab.publish([['rf.AR1', { uuid: 'AR1', o: [0, 0, 0], x: [1, 0, 0], g: 'shared', by: 'nobody', at: 1 }]]));
    // lined up through the shared space from a frame whose spots are Lab's: the crosses shown and checked are the area
    // nearest this headset, not the publisher's (Lab's only at Lab)
    const adm = await H1.evaluate(([id, a, b, at1, at2]) => {
      const R = HOST.room.internals(), X = window.__xr, was = { src: R.src, mk: R.mk }, out = {};
      R.src = 'adopted'; R.mk = { k: id, A: a, B: b };
      try { const s = HOST.room.spots(); out.at1 = s && s.k; X.head(at2); X.step(); R.src = 'adopted'; R.mk = { k: id, A: a, B: b }; const t = HOST.room.spots(); out.at2 = t && t.k; out.same = t === R.mk; } finally { R.src = was.src; R.mk = was.mk; X.head(at1); }
      return out;
    }, [lab.id, tC, tD, AT1, AT2]);
    await frames(H1, 300);
    check('areas: lined up through the shared space by a frame from Lab\'s spots, a headset at spots A and B shows and checks A and B; at Lab, Lab\'s (the frame\'s own)',
      adm.at1 === '' && adm.at2 === lab.id && adm.same, JSON.stringify(adm));
    // Forget area (two presses on headset 2's Debug tab): Lab's tombstone; its places (both headsets') dropped at their next session
    const fa = await H2.evaluate(id => { HOST.collab.panelOpen(true); let n = 0; for (let i = 0; i < 2; i++) { const r = HOST.collab.menuFind('areaforget:' + id); if (r && r.fn) { r.fn(); n++; } } HOST.collab.panelOpen(false); return n; }, lab.id);
    const gone = await until(P, id => { const v = HOST.collab.val('rp.' + id); return !!(v && v.gone); }, lab.id, 8000);
    const h2a = (await PS(H2)).list.filter(q => q.pair === lab.id).flatMap(q => q.anchors);
    await end(H2);
    await go(H2, AT2, { floor: F2, local: L2 });
    const dr = await until(H2, k => { window.__xr.step(); const s = HOST.room.places(); return s.dropped.some(o => o.pair === k && o.why === 'gone') && !s.list.some(q => q.pair === k); }, lab.id, 15000);
    const hs2 = await H2.evaluate(() => [...window.__handles.keys()]), ar2 = await AR(H2);
    check('areas: Forget area (two presses under Debug) writes Lab\'s tombstone; at its next session headset 2\'s Lab place goes with its anchors (the Debug rows say so), Lab gone from the areas',
      fa === 2 && gone && dr && h2a.length === 2 && !h2a.some(u => hs2.includes(u)) && !ar2.list.some(x => x.id === lab.id), JSON.stringify({ fa, gone, dr, h2a, ar2: ar2.list.map(x => x.id) }));
    // another area, Hall, added from headset 1 (lined up by spots A and B), C and D again (the lowest free); then spots A and
    // B taped again (rm written anew, as a recalibration on other spots does): Hall stale, its place dropped next session
    const SE = [6.0, TIP, -3.0], SF = [7.6, TIP, -2.2];
    await H1.evaluate(h => window.__xr.head(h), [6.8, 1.6, -2.4, 0]);
    await frames(H1, 300);
    await H1.evaluate(() => HOST.collab.areaAdd('Hall'));
    await touch(H1, SE); await touch(H1, SF); await free(H1);
    const hall = await until(H1, () => { window.__xr.step(); const L = HOST.collab.areas().list.find(x => x.name === 'Hall'); return !!(L && HOST.room.places().list.some(q => q.pair === L.id && q.kept)); }, null, 10000);
    const hl = (await AR(H1)).list.find(x => x.name === 'Hall') || null;
    const rm0 = (await roomInfo(code)).keys.rm.v;
    // a room without its rm (come back empty after a relay restart, or joined before it arrives) makes nothing stale
    const nrm = await P.evaluate(() => { const C = HOST.collab.internals(), e = C.keys.get('rm'); C.keys.delete('rm'); const L = HOST.collab.areas().list.find(x => x.name === 'Hall'); const st = !!(L && L.stale); C.keys.set('rm', e); return { st, L: !!L }; });
    check('areas: with the room\'s rm missing (a relay restarted, or not in yet), no area is stale', nrm.L && !nrm.st, JSON.stringify(nrm));
    // headset 1 calibrates on spots A and B again: the same spots (by its frame until then), so their taping time stays
    // and Hall stays current; then on two other crosses 1.5 m off at the same spacing: a new taping, Hall stale
    await H1.evaluate(h => window.__xr.head(h), AT1);
    await frames(H1, 300);
    await H1.evaluate(() => HOST.room.calibrate(''));
    await touch(H1, SA); await touch(H1, SB); await free(H1);
    await until(H1, () => { window.__xr.step(); return HOST.room.src === 'marks'; }, null, 8000);
    await frames(H1, 1200);
    const rmS = (await roomInfo(code)).keys.rm.v, hS = (await AR(H1)).list.find(x => x.name === 'Hall');
    const SA2 = [SA[0] - 1.5, TIP, SA[2] + 0.4], SB2 = [SB[0] - 1.5, TIP, SB[2] + 0.4];
    await H1.evaluate(() => HOST.room.calibrate(''));
    await touch(H1, SA2); await touch(H1, SB2); await free(H1);
    const stl = await until(H1, () => { window.__xr.step(); const L = HOST.collab.areas().list.find(x => x.name === 'Hall'); return !!(L && L.stale); }, null, 8000);
    const rmM = (await roomInfo(code)).keys.rm.v;
    check('areas: spots A and B calibrated on again keep their taping time (Hall current); other crosses at the same spacing are a new taping (Hall stale), though the distance is the same',
      (rmS.t || rmS.at) === (rm0.t || rm0.at) && !!hS && !hS.stale && stl && (rmM.t || rmM.at) !== (rm0.t || rm0.at) && Math.abs(rmM.d - rm0.d) < 0.01, JSON.stringify({ rm0, rmS, rmM, hS: hS && hS.stale, stl }));
    await end(H1);
    await go(H1, AT1);
    const dr2 = await until(H1, k => { window.__xr.step(); const s = HOST.room.places(); return s.dropped.some(o => o.pair === k && o.why === 'stale') && !s.list.some(q => q.pair === k); }, hl && hl.id, 15000);
    check('areas: another area (Hall, letters C and D again, the lowest free); spots A and B taped again make it stale, and headset 1\'s Hall place goes at its next session',
      hall && !!hl && hl.L.join('') === 'CD' && stl && dr2, JSON.stringify({ hall, hl, stl, dr2 }));
    await P.evaluate(v => HOST.collab.publish([['rm', v]]), rm0);
    // a device of the format before (networks-40) is refused by the room
    const old = await new Promise(res => {
      const ws = new WebSocket(`ws://127.0.0.1:${port}/api/ws?room=${code}&id=oldarea1&proto=1`);
      const t = setTimeout(() => { try { ws.close(); } catch (e) { /* gone */ } res('no answer'); }, 6000);
      ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', name: 'Old', color: '#888888', kind: 'ar', here: true, version: 'networks-40', proto: 1, dev: 'headset' }));
      ws.onmessage = m => { let j = null; try { j = JSON.parse(m.data); } catch (e) { /* not JSON */ } if (j && j.t === 'error') { clearTimeout(t); res(j.code); try { ws.close(); } catch (e) { /* gone */ } } };
      ws.onerror = () => {};
    });
    check('areas: a device of the format before (networks-40, which would take an area\'s crosses for the room\'s) is refused by the room', old === 'version', old);
  } finally {
    for (const H of [H1, H2]) await H.evaluate(() => { try { window.__xr.end(); } catch (e) { /* ended */ } }).catch(() => {});
    for (const p of [P, H1, H2]) await p.context().close().catch(() => {});
  }
}
def('areasRound', { flag: 'areas', about: 'only areas, more tape crosses in one room: areasRound, a room of its own (main)', main: true, stories: false }, () => areasRound());
