  // ===================================================== the room setup guide ==
  // The owner, 2 November 2026: a guided room setup and an alignment check, so a group can start a shared room from zero
  // and know whether the headsets line up. lineUp says in plain words what the alignment above rests on (how it works does
  // not change). "Lined up" is only what the app believes, so Touch the spot (CK) checks it: two people hold a controller's
  // tip on the same spot (the cross at mark A, or their tips together) and each takes it within CK.win of the other; each
  // headset sends where its room puts that spot (q.check: a one-off message, as q.frame is, nothing stored) and both show
  // how far apart the two are. How it lines up and the last check ride on presence (lu) for the pages' list; older
  // devices ignore the field (no FORMAT change)
  const LU_WHY = { space: 'no shared space', other: 'not in the others\' shared space', split: 'the shared space puts headsets apart',
    scan: 'no room scan', version: 'another Quest Browser version', off: 'shared space switched off', marks: 'its spots not found this session',
    none: 'nothing to line up with', time: 'nothing after 20 s', eye: 'its crosses off the spots, by eye', trk: 'the PC\'s trackers have lost it' };
  const GREEN = '#3ee08f', AMBER = '#ffb43b', RED = '#ff6b6b';
  // Touch the spot: ok and red (m) the limits of green and amber; win (ms) how far apart in time two checks pair; late (ms)
  // how long after entering AR a headset not lined up gets the guide's last page; arm: the next trigger takes the spot;
  // self: armed for a check on its own at the room's spot 'a' or 'b' ('' with someone); mine: this headset's last check
  // with someone ({ p in room coordinates, at in relay time, n, with: whom it paired with }); theirs: the others' last ones
  // (used: paired with one of mine); res: the last result ({ d m, by, at; spot: a check on its own }) until the next check
  // or frame
  const CK = { ok: 0.1, red: 0.25, win: 20000, late: 20000, keep: 300000, armFor: 30000, arm: false, self: '', pk: '', armAt: 0, mine: null, theirs: new Map(), res: null, n: 0 };
  const tipMode = () => !!(R.calib || CK.arm || (AD.on && AD.on.step !== 'replace') || PCP.on);   // (the trigger takes the controller's tip: a mark, the spot, an area's cross, or the preview camera's place)
  // the room's frame came from a headset with another Quest Browser version (two versions never shared one space)
  const otherVersion = () => { const P = R.sharedId ? val(kFrame(R.sharedId)) : null, W = validFrame(P) && P.by !== C.id ? C.pres.get(P.by) : null; return !!(BROWSER && W && W.bv && W.bv !== BROWSER); };
  // how this headset lines up with the room, in plain words: k 'ok' (lined up), 'wait' (lining up), 'no' (not lined up, w
  // says why: LU_WHY, or 'check': a check over CK.red), 'away' (elsewhere: nothing to line up), 'alone' (a room on this
  // headset), 'off' (no room, no session); h how ('origin': its shared space's origin is the room's, 'shared': taken through
  // the shared space, 'marks': its own tape marks); c the last check's distance in cm while it stands
  function lineUp() {
    const o = { k: 'off', h: '', w: '', c: null, text: '' };
    if (!C.code || !R.session) return o;
    if (askHere()) return Object.assign(o, { k: 'wait', w: 'ask', text: 'First the question: in this room, or somewhere else?' });
    if (!here()) return Object.assign(o, { k: 'away', text: 'Elsewhere: the stations stand round you' });
    if (C.local) return Object.assign(o, { k: 'alone', h: own() ? 'marks' : '', text: own() ? 'On this headset only, from your two spots' : 'On this headset only: nobody to line up with' });
    if (R.calib) return Object.assign(o, { k: 'wait', w: 'calib', text: R.calib.step === 'a' ? 'Calibrating: touch spot A' : 'Calibrating: touch spot B' });
    const late = !!GD.from && performance.now() - GD.from > CK.late, split = !!R.sharedId && splitHere();
    let k = 'wait', h = '', w = '';
    if (R.aligned && R.frame && own()) h = 'marks';   // (its anchors not found since waking, R.reenter: still lined up; the check by eye asks)
    else if (R.aligned && R.frame && R.src === 'trackers') { h = 'trackers'; w = trkGone() ? 'trk' : ''; }   // (the Index on the PC: the trackers see its head)
    else if (R.aligned && R.frame && (R.src === 'shared' || R.src === 'adopted')) {
      h = R.src === 'shared' ? 'origin' : 'shared';
      w = R.notJoined ? 'other' : split ? 'split' : R.src === 'adopted' && R.noScan ? 'scan' : R.src === 'adopted' && otherVersion() ? 'version' : '';
    } else if (R.state === 'restoring' && !late) {   // its own tape marks still being found: lining up
    } else {   // not lined up yet: a reason known now, else after 20 s
      w = !R.sharedAlign ? 'off' : R.sharedNo ? 'space' : R.notJoined ? 'other' : split ? 'split' : '';
      if (!w && (late || R.state === 'calibrate')) w = R.noScan ? 'scan' : versionNote() ? 'version' : othersElsewhere() ? 'other' : late ? 'time' : 'none';
    }
    if (h) k = w ? 'no' : 'ok'; else if (w) k = 'no';
    // a check is the better word: within the limits lined up (whatever was doubted), beyond them not
    if (CK.res && (performance.now() - CK.res.t > CK.keep || /^(split|other|marks|version|scan)$/.test(w))) CK.res = null;
    const r = h && CK.res;
    if (r) { o.c = Math.round(r.d * 100); if (r.d > CK.red) { k = 'no'; w = 'check'; } else { k = 'ok'; w = ''; } }
    else if (h && GD.red && GD.red.spot === 'e') { k = 'no'; w = 'eye'; }   // (No, said to the check by eye: the crosses are off the spots)
    o.k = k; o.h = h; o.w = w;
    o.text = k === 'ok' ? { origin: 'Room ready: this headset is the room\'s origin', shared: R.mk ? 'Lined up from the room\'s spots (shared space)' : 'Lined up through the shared space',
      marks: (R.src === 'anchor' ? 'Lined up from the room\'s spots, found again' : 'Lined up from the two spots you touched') + (R.saved && R.saved.pair ? ` (${areaName(R.saved.pair)}, ${spotLetters(R.saved).join(' and ')})` : ''), trackers: 'Lined up by the PC\'s trackers' }[h] :
      k === 'wait' ? (R.state === 'restoring' ? 'Lining up: finding your spots again...' : 'Lining up with the room...') : w === 'check' ? `${o.c} cm out: not lined up` :
        w === 'eye' ? 'Not lined up: the crosses are off the spots' : 'Not lined up yet: ' + LU_WHY[w];
    return o;
  }
  const luCol = L => (L.k === 'ok' ? (L.c > CK.ok * 100 ? AMBER : GREEN) : L.k === 'wait' ? CYAN : L.k === 'no' ? (L.w === 'check' || L.w === 'eye' ? RED : AMBER) : MUTED);
  // what goes out with presence: { k, h, w, c (cm, while a check stands), ck (this session's check that stood, green or
  // amber: 'a' or 'b' at that spot, 'p' with someone, 'e' by eye; '' none yet) }
  // (pk, v131: the area this session's check was made at, or that lines it up, its id; '' spots A and B: older readers keep
  // reading ck 'a' or 'b')
  const luOut = () => {
    const L = lineUp(), o = { k: L.k, h: L.h, w: L.w, ck: GD.ok ? GD.ok.how : '' }, pk = GD.ok ? GD.ok.pk || '' : CK.res && CK.res.spot ? CK.res.pk || '' : R.mk && R.mk.k && own() ? R.mk.k : '';
    if (L.c !== null) o.c = L.c;
    if (pk) o.pk = pk;
    return staffOut(o);   // (asked from the laptop: the ask and its answer, and the distance from another's calibration)
  };
  // a person in a headset as the pages' list says it ([colour class, words]): from their presence's lu; an older app sends
  // none, only what aligns it (al) while it is aligned (and no ck: nothing said about a check it may have made)
  function luLine(m, P) {
    const L = P && P.lu, how = L && (L.h === 'marks' && typeof L.pk === 'string' && L.pk ? areaName(L.pk) + '\'s spots' : { origin: 'the room\'s origin', shared: 'shared space', marks: 'the room\'s spots', trackers: 'the PC\'s trackers' }[L.h]);
    const at = L && (L.ck === 'a' || L.ck === 'b') ? ' at spot ' + (typeof L.pk === 'string' && L.pk ? lettersOf(L.pk)[L.ck === 'b' ? 1 : 0] : L.ck.toUpperCase()) : '';
    const chk = !L ? '' : Number.isFinite(L.c) ? `checked ${L.c} cm${at}` : L.ck === 'e' ? 'checked by eye' : L.ck ? 'checked' : L.ck === '' ? 'not checked yet' : '';
    if (!L && m.here === false) return ['away', 'elsewhere: nothing to line up'];
    if (!L) return P && P.al ? ['ok', 'lined up (' + ({ adopted: 'shared space', shared: 'the room\'s origin', marks: 'the room\'s spots', anchor: 'the room\'s spots', trackers: 'the PC\'s trackers' }[P.al] || P.al) + ')'] : ['wait', 'no word yet (lining up, or an older app)'];
    if (L.k === 'ok') return [L.c > CK.ok * 100 ? 'mid' : 'ok', (L.h === 'origin' ? 'room ready (' : 'lined up (') + [how, chk].filter(Boolean).join(', ') + ')' + (L.c > CK.ok * 100 ? ': fine for walking about; calibrate on the spots for close work' : '')];
    if (L.k === 'wait') return ['wait', L.w === 'calib' ? 'calibrating on the spots...' : L.w === 'ask' ? 'answering: in this room, or somewhere else?' : 'lining up...'];
    if (L.k === 'no') return ['bad', L.w === 'check' ? `not lined up (checked ${L.c} cm out${at})` : 'not lined up' + (LU_WHY[L.w] ? ' (' + LU_WHY[L.w] + ')' : '')];
    if (L.k === 'away') return ['away', 'elsewhere: nothing to line up'];
    return ['wait', 'starting...'];
  }
  // the headsets in the room with the others (this one too), and how many of them are lined up, and lined up and checked
  // this session: [lined up, headsets, checked]
  function linedUp() {
    let n = 0, of = 0, ck = 0;
    for (const m of C.members) {
      if ((m.kind !== 'ar' && m.kind !== 'vr') || m.here === false) continue;
      of++;
      const me = m.id === C.id, P = me ? null : C.pres.get(m.id), ok = me ? lineUp().k === 'ok' : /^(ok|mid)$/.test(luLine(m, P)[0]);
      if (ok) n++;
      if (ok && (me ? !!GD.ok : !!(P && P.lu && (P.lu.ck || Number.isFinite(P.lu.c))))) ck++;
    }
    return [n, of, ck];
  }
  const whoName = id => (member(id) || {}).name || 'someone';
  const canCheck = () => !!(guideOn() && R.aligned && R.frame && !R.calib);
  // the room's two spots in room coordinates, as this headset puts them: [height of A, A to B, height of B] (spot A at the
  // origin and B on the x axis: a frame from the spots has its origin at spot A and its x axis towards B). This headset's
  // own spots, or those of the frame it took through the shared space (R.mk), else the room's (key rm: spot A's height
  // over the room's floor and how far apart the two are; B as high as A); null: the room has no spots yet
  // Since v131 { k, A, B } (mkA: the area's id, '' spots A and B, and the two crosses in room coordinates): the area this
  // headset lines up from, else the room's area nearest its head (spots A and B when it is not lined up)
  function roomMk() {
    if (R.mk && own()) return R.mk;
    // (lined up through the shared space: the frame's spots are the publisher's area, which may be far from this
    // headset; they stand only when they are the area nearest it)
    const ad = R.mk && R.src === 'adopted' ? R.mk : null;
    const all = areasAll();
    if (!all.length) return ad;
    let best = all[0];
    if (R.aligned && HD.ok && all.length > 1) {
      _v.copy(realHead(_hv)).applyMatrix4(R.mi);
      const dd = A => Math.hypot((A.a[0] + A.b[0]) / 2 - _v.x, (A.a[2] + A.b[2]) / 2 - _v.z);
      for (const A of all) if (dd(A) < dd(best)) best = A;
    }
    if (ad && ad.k === best.id) return ad;
    return mkA(best.id, best.a, best.b);
  }
  // an area's crosses to check against (k: its id, '' spots A and B; undefined: roomMk's)
  function spotsOf(k) {
    if (k === undefined) return roomMk();
    if (R.mk && R.mk.k === k && (own() || R.src === 'adopted')) return R.mk;
    const A = k ? areaOf(k) : area1();
    return A ? mkA(A.id, A.a, A.b) : null;
  }
  // the legacy shape for spots A and B ([height of A, A to B, height of B], as before v131), an area's as { k, a, b }
  const mkLegacy = M => (!M ? null : M.k ? mkOut(M) : mk3(M));
  // this headset's frame rests on the room's spots: its own (touched, or found again by their anchors), or taken through
  // the shared space from a headset that calibrated on them
  const byMarks = () => !!(R.aligned && R.frame && R.mk && (own() || R.src === 'adopted'));
  // the room has its two spots (someone calibrated on them: key rm), or this headset is lined up by them
  const roomSpots = () => validFloor() || byMarks();
  // Check here: the next trigger (not on the menu) takes the spot where the controller's tip is held still, as a calibration
  // mark is taken (steady); pressed again, it stops. spot 'a' or 'b': a check on its own at the room's spot A or B (once
  // the room's spots are known: selfCheck), else Touch the spot with someone
  // pk (v131): the area whose cross it is (its id; '' spots A and B; undefined: the crosses this headset shows, roomMk)
  function checkArm(on, spot, pk) {
    on = !!on;
    const self = on && (spot === 'a' || spot === 'b') ? spot : '', M = self ? spotsOf(pk) : null;
    if (on && (!canCheck() || (self && !M))) return;
    const k = M ? M.k : '';
    if (on === CK.arm && self === CK.self && k === CK.pk) return;
    AD.on = null;
    CK.arm = on; CK.armAt = on ? performance.now() : 0; CK.self = self; CK.pk = k;
    log('check', { arm: on, self, area: k });
    const SL = self ? lettersOf(k)[self === 'b' ? 1 : 0] : '';
    // (the orange crosses hide while it is armed: the tip goes to the spot itself, not to where this headset puts it)
    if (on && self) notice('Touch spot ' + SL, `Put the bright ring at your controller's tip on spot ${SL} itself (the tape cross on the floor), hold still and pull the trigger.`, 0);
    else if (on) notice('Touch the spot', 'Put the bright ring at your controller\'s tip on the spot (spot A, or the other person\'s tip), hold still and pull the trigger.', 0);
    else checkNoteOff();
    changed();
  }
  function checkTake(i) {
    const h = C.rays.get(i);
    if (!CK.arm || !h || !R.aligned) return;
    const p = steady(h).applyMatrix4(R.mi), self = CK.self, pk = CK.pk || '';   // (the controller's target-ray origin held still, in room coordinates)
    CK.arm = false; CK.self = ''; CK.res = null;
    if (self) { selfCheck(p, self, pk); return; }
    CK.mine = { p: [r3(p.x), r3(p.y), r3(p.z)], at: Math.round(now()), t: performance.now(), n: ++CK.n, with: new Set() };
    fx('q.check', { p: CK.mine.p, at: CK.mine.at, n: CK.mine.n });
    log('check taken', { p: CK.mine.p, check: CK.n, at: CK.mine.at });
    if (!checkPair()) notice('Spot taken', `Waiting for someone else to press Check here, within ${Math.round(CK.win / 1000)} s.`, 4000);
    changed();
  }
  // Adding an area (v131, the guide's Areas page): a headset lined up with the room (by any source; best its own spots)
  // names it (the keypad: Area 2, Area 3...), then touches its two tape crosses with the controller's tip on the floor as a
  // calibration does (steady), each taken into room coordinates as a check is; refused as a calibration's spots are (less
  // than 50 cm apart, more than SPOTS_DH apart in height); a pair within AREA.near of an area's offers Replace (spots A and
  // B's: refused, they are the room's own). Written as rp.<new id>; this headset makes its own anchors from the same
  // touches (a place there at once). The log says how high the area's floor stands over the room's (the walk's drift)
  // (only a headset lined up by its own spots, or the PC's trackers: one lined up through the shared space keeps its own
  // floor, which would go into the new crosses' heights for everyone: the review of v131)
  const areaFrom = () => own() || R.src === 'trackers';
  const canArea = () => !!(guideOn() && R.aligned && R.frame && areaFrom() && !R.calib && !CK.arm && areasAll().length < AREA.max && C.welcomed);
  function areaAdd(name) {
    if (!canArea()) return false;
    const L = areaLetters(areaFree());
    AD.on = { step: 'a', name: String(name || '').trim().slice(0, 24) || 'Area ' + areaFree(), L };
    log('area add', { name: AD.on.name });
    notice('Touch spot ' + L[0], `${AD.on.name}: put the bright ring at your controller's tip on its first tape cross, ${L[0]}, on the floor; hold still and pull the trigger.`, 0);
    changed();
    return true;
  }
  // the lowest free number (2: C and D, 3: E and F, ...)
  const areaFree = () => { const used = new Set(areaList().map(A => A.n)); let n = 2; while (used.has(n)) n++; return n; };
  // the name asked for in a headset (the shell's keypad), then the crosses
  function areaAsk() {
    if (!canArea()) return;
    const def = 'Area ' + areaFree();
    keypad({ title: 'Name the area', hint: 'A short name for this area\'s two crosses, such as Lab or Hall', value: def, max: 24, caps: true }).then(v => {
      if (v === null || v === undefined) return;
      if (!PNL.open) menuOpen(true, 'api');
      PNL.tab = 'circles'; PNL.page = 'guide'; PNL.gs = 4;
      areaAdd(v || def);
    });
  }
  function areaStop() { if (!AD.on) return; AD.on = null; if (/^Touch spot|^Replace/.test(NOTE.title || '')) NOTE.until = 0; log('area add stopped'); changed(); }
  function areaTake(i) {
    const h = C.rays.get(i), D = AD.on, t = performance.now();
    if (!D || !h || !R.aligned || !R.lfOK || D.step === 'replace') return;
    if (t - R.markAt < 600) return;   // (a double pull)
    R.markAt = t;
    const s0 = steady(h), p = s0.clone().applyMatrix4(R.mi), pl = s0.clone().applyMatrix4(R.lfi);   // (room, and local-floor, coordinates)
    if (D.step === 'a') {
      Object.assign(D, { step: 'b', a: p.toArray().map(r3), la: pl.toArray().map(r3) });
      log('area spot', { step: 'a', p: D.a });
      notice('Touch spot ' + D.L[1], `Now ${D.L[1]}, ${D.name}'s other cross, a metre or more from ${D.L[0]}: hold still and pull the trigger.`, 0);
      changed(); return;
    }
    const b = p.toArray().map(r3), lb = pl.toArray().map(r3), dd = Math.hypot(b[0] - D.a[0], b[2] - D.a[2]), dh = b[1] - D.a[1];
    if (dd < 0.5) { notice('Spots too close', `Spot ${D.L[1]} must be at least 50 cm from ${D.L[0]} (a metre or more is better). Touch ${D.L[1]} again.`, 0); return; }
    if (Math.abs(dh) > SPOTS_DH) {
      log('area refused', { why: 'heights', dh: r3(dh) });
      Object.assign(D, { step: 'a', a: null, la: null });
      notice('Spots at different heights', `Spot ${D.L[1]} is ${Math.round(Math.abs(dh) * 100)} cm ${dh > 0 ? 'higher' : 'lower'} than ${D.L[0]}. Both must be on the floor: touch ${D.L[0]} and ${D.L[1]} again, the controller's tip on the floor.`, 0);
      changed(); return;
    }
    Object.assign(D, { b, lb, d: dd });
    // a pair on an area's crosses (either way round): Replace it, or not; spots A and B's are the room's own
    const near = A => (dist3(A.a, D.a) < AREA.near && dist3(A.b, b) < AREA.near) || (dist3(A.a, b) < AREA.near && dist3(A.b, D.a) < AREA.near);
    const A1 = area1();
    if (A1 && near(A1)) { log('area refused', { why: 'spots A and B' }); AD.on = null; notice('These are spots A and B', 'These crosses are the room\'s own spots A and B: an area needs two crosses of its own.', 9000); changed(); return; }
    const old = areaList().find(near);
    if (old) {
      Object.assign(D, { step: 'replace', k: old.id });
      log('area replace asked', { old: old.id });
      notice('Replace ' + old.name + '?', `These crosses are ${old.name}'s (${old.L.join(' and ')}). Replace them, in the menu (Room setup, Areas), or Cancel.`, 0);
      changed(); return;
    }
    areaWrite();
  }
  // the area written (rp.<new id>; one it replaces gets its tombstone in the same batch) and its place made here
  function areaWrite() {
    const D = AD.on;
    if (!D || !D.b || !C.code) return false;
    AD.on = null;
    if (/^Touch spot|^Replace/.test(NOTE.title || '')) NOTE.until = 0;
    const old = D.k ? areaOf(D.k) : null, id = Math.random().toString(36).slice(2, 10).padEnd(8, '0'), at = Math.round(now());
    const n = old ? old.n : areaFree(), v = { name: D.name, n, a: D.a, b: D.b, d: r3(D.d), base: rmBase(), by: C.id, at };
    if (n > AREA.max) { notice('No room for another area', `A room has at most ${AREA.max} areas.`, 9000); return false; }
    publish([[kArea(id), v]].concat(old ? [[kArea(old.id), { gone: true, by: C.id, at }]] : []));
    // (the area's floor as the room has it, at its crosses: how far the room's frame drifted over the walk there, or a step)
    log('area added', { id, area: n, name: D.name, a: D.a, b: D.b, d: r3(D.d), floor: [r3(D.a[1] - FLOOR_TIP), r3(D.b[1] - FLOOR_TIP)], replaced: old ? old.id : '', src: R.src });
    const L = areaLetters(n);
    notice(D.name + ' added', `Its crosses are ${L[0]} and ${L[1]}: any headset can line up from them now (Room setup, Line up), and check them (Areas).`, 8000);
    R.showUntil = performance.now() + 30000;   // (the room's crosses shown for a while, the new ones among them: areaMarks)
    if (!CAM.on && !benchIs(C.code)) {   // (v295: an area added in a bench room writes no place: SPEC 32.10)
      const rid = val('rid');
      const P = { code: C.code, pair: id, rid: typeof rid === 'string' ? rid.slice(0, 32) : '', a: D.la, b: D.lb, at, used: Date.now(), anchors: [], n: 2, f: 1,
        ra: D.a.slice(), rb: D.b.slice(), base: Object.assign({}, v.base), an: D.name };
      // (the crosses replaced: this headset's place at the old ones goes now with its anchors, so it costs the budget nothing;
      // one it lines up from now goes at its next session, as a forgotten area's do)
      const was = old ? placeOf(C.code, old.id) : null;
      if (was && was !== R.saved) { if (HOST.anchor.drop) for (const u of was.anchors) if (u) HOST.anchor.drop(u); PLC.list = PLC.list.filter(q => q !== was); log('place replaced', { code: C.code, pair: old.id }); }
      PLC.list.unshift(P); placesFit(P); storePlaces();
      AD.want = P;   // (its anchors made in the next frame: update)
    }
    changed();
    return true;
  }
  // Forget area (the Debug tab, two presses): its tombstone for everyone; every headset's places there go at its next session
  function areaForgetAsk(id) {
    if (!(AF.id === id && performance.now() < AF.until)) { AF.id = id; AF.until = performance.now() + 3000; setTimeout(changed, 3050); changed(); return; }
    AF.id = ''; AF.until = 0;
    areaForget(id);
  }
  function areaForget(id) {
    const A = areaOf(id);
    if (!A || !C.code) return false;
    publish([[kArea(id), { gone: true, by: C.id, at: Math.round(now()) }]]);
    log('area forgotten', { id, name: A.name });
    notice(A.name + ' forgotten', `Its crosses (${A.L.join(' and ')}) are no longer the room's. The headsets' places there go at their next session.`, 6000);
    changed();
    return true;
  }
  // a check on its own (the guide's Check page): the tip held still on the room's spot A (or B) against where this headset
  // puts that spot (roomMk), with the limits and words of Touch the spot. Green or amber: lined up, and the startup flow is
  // done; red: back to Line up, to calibrate on the spots. Nothing is sent: it pairs with nobody
  function selfCheck(p, spot, pk) {
    const mk = spotsOf(pk);
    if (!mk) return;
    const q = spot === 'b' ? mk.B : mk.A, d = Math.hypot(p.x - q[0], p.y - q[1], p.z - q[2]), cm = Math.round(d * 100), S = lettersOf(mk.k)[spot === 'b' ? 1 : 0];
    const h = Math.abs(p.y - q[1]), hp = hPart(h);   // (the height part: this headset's floor against the room's, as a rule)
    CK.mine = null;
    CK.res = { d, h, by: '', spot, pk: mk.k, L: S, at: Math.round(now()), t: performance.now() };
    log('check self', { spot, area: mk.k, d: r3(d), h: r3(h), p: [r3(p.x), r3(p.y), r3(p.z)], q: q.map(r3), src: R.src });
    if (d <= CK.ok) { notice(`Lined up: ${cm} cm${hp}`, `Your tip on spot ${S}, and where this headset puts it.`, 6000); checkDone(spot, d, mk.k); }
    else if (d <= CK.red) { notice(`${cm} cm out${hp}`, 'Fine for walking about; calibrate on the spots for close work.', 9000); checkDone(spot, d, mk.k); }
    else { notice(`${cm} cm out${hp}: not lined up`, `Spot ${S} is ${cm} cm from where this headset puts it: calibrate on the ${mk.k ? 'area\'s' : 'room\'s'} two spots (Line up, in the menu).`, 9000); checkRed(spot, d, mk.k); }
    changed();
  }
  // the height part of a check's distance, said when it is 2 cm or more: the spots are on the floor, so it is mostly how
  // this headset's floor differs from the room's (one lined up through the shared space keeps its own floor)
  const hPart = h => (Number.isFinite(h) && Math.round(h * 100) >= 2 ? ` (${Math.round(h * 100)} cm in height)` : '');
  // another headset's check (q.check, with who sent it as the relay says)
  function checkIn(v, by) {
    if (!v || typeof by !== 'string' || by === C.id || !Array.isArray(v.p) || v.p.length !== 3 || !v.p.every(c => Number.isFinite(c) && Math.abs(c) < 1e4) || !Number.isFinite(v.at)) return;
    CK.theirs.set(by, { p: v.p.slice(), at: v.at, t: performance.now() - Math.max(0, now() - v.at), used: false });
    log('check in', { by });
    if (R.session) checkPair();
    changed();
  }
  // this headset's last check and another's within CK.win of it (the nearest in time; each pairs once with each person):
  // both headsets get the same two points, so both show the same distance. Over CK.red the guide opens again: at Line up
  // once the room has its spots (calibrate on them), else at its last page
  function checkPair() {
    const M = CK.mine;
    if (!M || !R.session) return false;
    let best = null;
    for (const [by, T] of CK.theirs) {
      if (T.used || M.with.has(by) || Math.abs(T.at - M.at) > CK.win || !member(by)) continue;
      if (!best || Math.abs(T.at - M.at) < Math.abs(best[1].at - M.at)) best = [by, T];
    }
    if (!best) return false;
    const [by, T] = best, d = Math.hypot(M.p[0] - T.p[0], M.p[1] - T.p[1], M.p[2] - T.p[2]), cm = Math.round(d * 100), h = Math.abs(M.p[1] - T.p[1]), hp = hPart(h);
    T.used = true; M.with.add(by);
    CK.res = { d, h, by, at: Math.max(M.at, T.at), t: performance.now() };
    log('check result', { with: by, d: r3(d), h: r3(h) });
    if (d <= CK.ok) { notice(`Lined up: ${cm} cm${hp}`, `Where your room and ${whoName(by)}'s put the spot.`, 6000); checkDone('p', d); }
    else if (d <= CK.red) { notice(`${cm} cm out${hp}`, 'Fine for walking about; calibrate on the spots for close work.', 9000); checkDone('p', d); }
    else { notice(`${cm} cm out${hp}: not lined up`, roomSpots() ? 'The menu shows what to do: calibrate on the room\'s two spots.' : 'The menu shows what to do: Re-align, then check again; or calibrate on two tape crosses on the floor.', 9000); checkRed('p', d); }
    changed();
    return true;
  }
  // a check that stood (green or amber), with someone ('p') or on its own at a spot ('a', 'b'): this session's (presence's
  // lu.ck, the pages' list) until the frame it was made in changes. The startup flow is done: the guide closes (the menu too,
  // when the flow opened it)
  function checkDone(how, d, pk) {
    GD.ok = { how, d: r3(d), at: Math.round(now()), pk: pk || '' }; GD.red = null;
    log('guide', { flow: 'done', how, d: r3(d) });
    if (GD.fl === 1 && guideShown()) { if (GD.menu) menuOpen(false, 'guide'); else PNL.page = 'main'; }
    GD.fl = 2; GD.menu = false; GD.cal = -1;
  }
  // a check over CK.red: no check of this session stands, and the guide opens again (Line up once the room has its spots,
  // where Calibrate is; else its last page), at once when it is on show
  function checkRed(how, d, pk) {
    GD.ok = null; GD.red = { spot: how, d: r3(d), pk: pk || '' };
    if (guideOn() && !R.calib) flowAgain(roomSpots() ? 1 : 3, how === 'p' ? 'check' : 'red');
  }
  // what the check says now ({ s, text, col }): 'armed' (touch the spot), 'wait' (taken, waiting for another's: the seconds
  // left), 'late' (nobody else within CK.win), 'done' (the distance, in its colour), 'theirs' (someone else's is waiting for
  // yours), '' nothing. (The seconds left on this headset's own clock: two checks pair by the relay's, checkPair)
  function checkState() {
    const M = CK.mine, t = performance.now(), s = Math.round(CK.win / 1000);
    if (CK.arm) return { s: 'armed', text: CK.self ? `Put the bright ring at your controller's tip on spot ${lettersOf(CK.pk || '')[CK.self === 'b' ? 1 : 0]} itself, hold still and pull the trigger.` : 'Put the bright ring at your controller\'s tip on the spot, hold still and pull the trigger.', col: CYAN };
    for (const [by, T] of CK.theirs) {   // (someone checked after this headset's last check: its turn)
      const left = Math.ceil((CK.win - (t - T.t)) / 1000);
      if (!T.used && left > 0 && member(by) && (!M || T.at > M.at)) return { s: 'theirs', text: `${whoName(by)} pressed Check here: touch the same spot and press it too (${left} s)`, col: CYAN };
    }
    if (CK.res) {
      const d = Math.round(CK.res.d * 100), at = CK.res.spot ? ' at spot ' + (CK.res.L || CK.res.spot.toUpperCase()) : '', hp = hPart(CK.res.h);
      return CK.res.d <= CK.ok ? { s: 'done', text: `Lined up: ${d} cm` + (CK.res.spot ? at : ` (with ${whoName(CK.res.by)})`) + hp, col: GREEN } :
        CK.res.d <= CK.red ? { s: 'done', text: `${d} cm out${at}${hp}: fine for walking about; calibrate on the spots for close work`, col: AMBER } :
          { s: 'done', text: `${d} cm out${at}${hp}: not lined up`, col: RED };
    }
    if (M && !M.with.size) {
      const left = Math.ceil((CK.win - (t - M.t)) / 1000);
      return left > 0 ? { s: 'wait', text: `Waiting for someone else to press Check here (${left} s)`, col: CYAN } :
        { s: 'late', text: `Nobody else pressed Check here within ${s} s: try again together.`, col: AMBER };
    }
    return { s: '', text: '', col: MUTED };
  }
  // the check's notice off (only while it is the one on show: it stands until then)
  const checkNoteOff = () => { if (/^Touch (the )?spot/.test(NOTE.title || '')) NOTE.until = 0; };
  const checkReset = () => { if (CK.arm) checkNoteOff(); CK.arm = false; CK.self = ''; CK.armAt = 0; CK.mine = null; CK.res = null; CK.theirs.clear(); };
  // The startup flow (v109; the owner, 3 November 2026: "just do the calibrated marks but make it part of the startup flow
  // to check and make people check and calibrate if needed"; two fixed spots are more accurate than two people touching
  // controllers; since v122 two tape crosses on the floor, which set the room's floor too). Every time a headset enters AR (or VR, answered "In this room") in
  // a shared room, the guide opens by itself (FLOW.wait in) at Line up: how this headset lines up now and what to do
  // (lineCase): calibrate on the room's two spots, or, as the room's first headset while it has none, pick two and
  // calibrate (that sets the room for everyone); lined up by the spots already (its own found again, or through the shared
  // space from them), straight on to Check, as after a calibration made there. Check: touch spot A (or B) and press Check
  // at A (selfCheck), or with someone, Touch the spot (the only check while the room has no spots). Green or amber: done
  // for this session (GD.ok), and the guide closes; red: back to Line up. Skip for now (or closing it any way) leaves it
  // until a red check or being late. It also opens at its last page when this headset is not lined up 20 s after entering
  // while the flow is not on show (once a session), and once more when the room gets its spots later (no check of this
  // headset's standing). Never for a headset in a room on this device or one elsewhere, never while calibrating or
  // checking, never over the once-per-room question (it waits for the answer), and not while the menu is in use for
  // something else (it waits). Tests that do not look at it turn its opening by itself off (auto: autoGuide(false))
  const FLOW = { wait: 1500 };
  const GD = { s: null, code: '', from: 0, due: 0, why: '', late: false, auto: true,
    fl: 0,   // the startup flow this session: 0 not shown yet, 1 on show, 2 done (a check stood), 3 skipped (closed)
    menu: false,   // the flow opened the menu itself (which closes with it once done)
    cal: -1,   // a calibration started from the guide (R.mgen then): once it is made, on to Check
    touched: false,   // a press on the guide's pages since the flow opened (no page turns by itself then)
    red: null,   // the last check over CK.red ({ spot: 'a', 'b' or 'p', d }): Line up says why
    ok: null,   // this session's check that stood ({ how: 'a', 'b' or 'p', d, at }) until the frame it was made in changes
    spots: null };   // whether the room had its spots as the flow first opened (false: when they come, it asks once more)
  put('roomGuide', null);   // (v107 opened it once per device)
  const guideOn = () => !!(HOST.session && C.code && !C.local && here() && !askHere() && !CAM.on);   // (never a camera's: camera mode)
  const othersIn = () => C.members.some(m => m.id !== C.id && (m.kind === 'ar' || m.kind === 'vr') && m.here !== false);
  const guideShown = () => !!(PNL.open && PNL.tab === 'circles' && PNL.page === 'guide' && guideOn());
  // what Line up says to do: 'calib' (calibrating now), 'check' (lined up by the room's spots: on to Check), 'room' (the
  // room has its spots and this headset is not lined up by them, or its last check was out: calibrate on them), 'first'
  // (no spots yet and this headset is the room's first: nobody else here, or its origin; pick two and calibrate), 'none'
  // (no spots yet and another headset is first: check with someone, or calibrate on two)
  function lineCase() {
    if (R.calib) return 'calib';
    if (byMarks() && !GD.red && lineUp().k === 'ok') return 'check';
    if (roomSpots()) return 'room';
    return !othersIn() || lineUp().h === 'origin' ? 'first' : 'none';
  }
  function guideStep(t) {
    if (GD.s !== R.session || GD.code !== C.code) Object.assign(GD, { s: R.session, code: C.code, from: 0, due: 0, why: '', late: false, fl: 0, menu: false, cal: -1, touched: false, red: null, ok: null, spots: null, pk: null });
    if (AD.on && (!guideOn() || !R.aligned)) areaStop();   // (adding an area needs the room lined up)
    // an armed check stops by itself (it takes the trigger everywhere but the menu): once it cannot be made, when the menu
    // closes, after CK.armFor; the others' old checks go
    if (CK.arm && (!canCheck() || !PNL.open || t - CK.armAt > CK.armFor)) checkArm(false);
    for (const [by, T] of CK.theirs) if (t - T.t > 3 * CK.win) CK.theirs.delete(by);
    if (!guideOn() || !C.welcomed) { if (!here()) GD.due = 0; return; }
    // lined up by the PC's trackers (the Index on the relay's PC): no spots to touch and nothing to check by hand, so the
    // flow never opens by itself (one it opened before they lined it up closes, with its menu)
    if (R.src === 'trackers' && R.aligned) {
      if (GD.fl === 1 && guideShown() && GD.menu) menuOpen(false, 'guide');
      if (GD.fl !== 2) { GD.fl = 2; GD.menu = false; log('guide', { flow: 'trackers' }); }
      GD.due = 0; return;
    }
    if (!GD.from) GD.from = t;   // (entering AR in this room, or answering "In this room" in VR)
    const shown = guideShown();
    if (!shown && GD.fl === 1) { GD.fl = 3; GD.menu = false; log('guide', { flow: 'skipped' }); }   // (closed: Skip for now, Close, the menu closed, another tab)
    // a calibration started from the guide, made: on to Check (the guide opens again there if it was closed meanwhile; not
    // after Skip for now); stopped: nothing
    if (GD.cal >= 0 && !R.calib) {
      const made = R.mgen !== GD.cal && own() && R.src === 'marks';
      GD.cal = -1;
      if (made) { GD.red = null; GD.ok = null; if (shown) { GD.fl = 1; guideGo(2, 'calibrated'); } else { GD.due = 2; GD.why = 'calibrated'; } }
    }
    // in the flow, before any press on its pages: once this headset is lined up by the room's spots, the question by eye
    // in AR (the guide closes), else on to Check
    if (shown && GD.fl === 1 && PNL.gs === 1 && !GD.touched && lineCase() === 'check') { if (eyeCan()) eyeInstead('start'); else guideGo(2, 'lined up'); }
    // the startup flow, once a session: lined up by the room's spots already, the question by eye in AR (EYEQ: are both
    // crosses on your spots?; GD.fl 4), else at Check; not lined up by them, at Line up
    if (!GD.fl && !GD.due && t - GD.from > FLOW.wait) {
      if (lineCase() === 'check' && eyeCan()) eyeInstead('start'); else { GD.due = lineCase() === 'check' ? 2 : 1; GD.why = 'start'; }
    }
    // the room got its spots since (someone calibrated on them) and no check of this headset's stands: once more
    if (GD.spots === false && GD.fl >= 2 && !GD.ok && !GD.due && validFloor() && !own() && !R.calib) {
      GD.spots = true;
      if (lineCase() === 'check' && eyeCan()) eyeWant('spots'); else { GD.due = lineCase() === 'check' ? 2 : 1; GD.why = 'spots'; }
    }
    if (!GD.late && othersIn() && t - GD.from > CK.late) { GD.late = true; if (lineUp().k !== 'ok' && GD.fl !== 1) GD.due = 3; }   // not lined up 20 s in
    if (!GD.due || !GD.auto || tipMode() || !OV.root || !OV.root.visible || (PNL.open && !PNL.self && PNL.page !== 'guide' && t - PNL.used < 5000)) return;
    const k = GD.due, why = GD.why || (k === 3 ? 'late' : 'start');
    GD.due = 0; GD.why = '';
    guideOpen(k, why);
  }
  // the startup flow asks by eye instead of at Check (GD.fl 4): the guide closes if the flow showed it (its menu too)
  function eyeInstead(why) {
    if (GD.fl === 1 && guideShown()) { if (GD.menu) menuOpen(false, 'guide'); else PNL.page = 'main'; }
    GD.fl = 4; GD.menu = false; GD.due = 0;
    log('guide', { flow: 'eye', why });
    eyeWant(why);
  }
  // the guide on show turns to page k by itself (kept open until used, as when it opened by itself)
  function guideGo(k, why) {
    PNL.gs = k; PNL.self = true; GD.touched = false;
    log('guide', { step: k, why });
    if (OV.panel) OV.panel.sig = '';
  }
  // the flow again, at page k: at once when the guide is on show, else when it may open (guideStep)
  function flowAgain(k, why) {
    if (guideShown()) { GD.fl = 1; guideGo(k, why); } else { GD.due = k; GD.why = why; }
  }
  // the guide at page k: by itself (the flow: why 'start', 'red', 'check', 'late', 'spots', 'calibrated'; the menu opened
  // with it if it was closed), or by hand ('hand': Room setup) or a test ('api'), which leave the flow as it is
  function guideOpen(k, why) {
    const was = PNL.open, auto = !/^(hand|api)$/.test(why);
    if (!PNL.open) menuOpen(true, auto ? 'guide' : 'api');
    PNL.tab = 'circles'; PNL.page = 'guide'; PNL.code = ''; PNL.gs = Math.max(0, Math.min(GUIDE_T.length - 1, k | 0));
    PNL.used = performance.now();   // (a menu open for a while would otherwise close as unused on the next frame)
    if (auto) { GD.fl = 1; GD.menu = !was; GD.touched = false; }
    if (GD.spots === null) GD.spots = roomSpots();
    log('guide', { step: PNL.gs, why });
    if (OV.panel) OV.panel.sig = '';
  }
  // Close, Done or Skip for now: in the flow, skipped for now (the menu closes too when the flow opened it)
  function guideClose() {
    const flow = GD.fl === 1;
    if (flow) { GD.fl = 3; GD.cal = -1; log('guide', { flow: 'skipped' }); }
    if (flow && GD.menu) menuOpen(false, 'guide'); else PNL.page = 'main';
    GD.menu = false;
  }
  // Calibrate (or Stop calibrating) on the guide's pages: once it is made, on to Check (guideStep)
  function guideCal() {
    if (R.calib) { R.cancel(); return; }
    GD.cal = R.mgen; GD.touched = true;
    R.calibrate(guidePk());
  }
  // the area Calibrate takes (v131): the one picked on the guide, else the one found where you stand (the places' survey),
  // else the nearest to where this headset puts you, else spots A and B
  function guidePk() {
    if (typeof GD.pk === 'string' && (!GD.pk || areaOf(GD.pk))) return GD.pk;
    if (typeof PLC.hereArea === 'string' && (!PLC.hereArea || areaOf(PLC.hereArea))) return PLC.hereArea;
    const M = R.aligned ? roomMk() : null;
    return M && (!M.k || areaOf(M.k)) ? M.k : '';
  }
  // a line a minute (and at every change): what the alignment rests on, for the relay's log (sample, below)
  function sample(t) {
    if (t - R.sampleAt < 5000) return;
    R.sampleAt = t;
    const S = { src: R.src, state: R.state, sid: R.sharedId, sharedOK: R.sharedOK, here: here() };
    if (R.frame) S.frame = { o: R.frame.o.map(r3), x: R.frame.x.map(r3) };
    if (R.lfOK) { const e = R.lf.elements; S.lf = { p: [e[12], e[13], e[14]].map(r3), yaw: r3(Math.atan2(-e[2], e[0])) }; }
    if (R.sharedPose) { const M = floorFromShared(new THREE.Matrix4()), e = M.elements; S.shared = { p: [e[12], e[13], e[14]].map(r3), yaw: r3(Math.atan2(-e[2], e[0])) }; }
    if (R.sharedOwn) S.sharedOwn = true;
    if (R.wakeHold) S.wakeHold = Math.round(t - R.wakeHold);
    if (R.blind) S.blind = true;
    if (R.notJoined) S.notJoined = true;
    if (R.reenter) S.reenter = true;
    if (R.hS !== null) S.hS = r3(R.hS);
    if (R.sharedHead) S.sharedHead = true;
    if (R.scanN >= 0) S.scan = R.scanN;   // planes and meshes detected (scanCheck)
    const Qs = R.sharedId ? val(kSplit(R.sharedId)) : null;
    if (Qs) S.split = { bad: Qs.bad, d: Qs.d, a: Qs.a, by: Qs.by, with: Qs.with, here: splitHere() };
    const bvs = [...C.pres.values()].map(P => P.bv).filter(Boolean);
    if (bvs.length) S.others = bvs;   // the other headsets' Quest Browser versions
    const al = [...C.pres.values()].filter(P => P.sp || P.al).map(P => [(P.sp || '').slice(0, 8), P.al]);
    if (al.length) S.peers = al;   // their shared spaces and what aligns them (alignedHere)
    if (HD.ok && R.lfOK) { const p = realHead(_hv).applyMatrix4(R.lfi); S.head = p.toArray().map(r3); }
    const Tv = HOST.xr && HOST.xr.travel ? HOST.xr.travel() : null;   // (moving with the sticks: where they have moved you)
    if (Tv && Tv.space) S.travel = [r3(Tv.x), r3(Tv.z), r3(Tv.yaw)];
    if (R.anchorP) { S.anchors = R.anchorP.map(p => p.map(r3)); S.anchorsAge = Math.round(t - R.anchorSeen); if (R.anchors && R.anchors.length === 1) S.one = oneSpread(); }
    if (R.saved) S.marks = { a: R.saved.a, b: R.saved.b, at: R.saved.at, kept: placeKept(R.saved), n: nOf(R.saved), place: R.saved.code || '', pair: R.saved.pair || '' };
    if (R.cmp) S.cmp = R.cmp;
    if (validFloor()) S.rm = val('rm');
    S.sharedAlign = R.sharedAlign;
    const P = R.sharedId ? val(kFrame(R.sharedId)) : null;
    if (validFrame(P)) S.pub = { by: P.by, g: gradeOf(P), at: P.at };
    // real-world occlusion (occlusion.js, v131: does it stop after a long sleep?): the mode, the depth's usage, format,
    // kind and reading, depthActive, frames asked and with depth, ms since the last depth, errors, the room's planes,
    // meshes and parts posed, renews of the depth and of the room
    const Oc = HOST.occlusion && HOST.occlusion.sample ? HOST.occlusion.sample() : null;
    if (Oc) S.occl = Oc;
    // the refresh rate (v136): the session's (f), the one asked for (a, 0 none) and this headset's setting (w), and the
    // frames a second measured over the last second (v)
    const Hz = hzState();
    if (Hz) S.hz = { f: Hz.got, a: Hz.asked, w: Hz.want, v: FPS.v };
    try { const F = HOST.xr.frameTimes ? HOST.xr.frameTimes() : null; if (F) S.pf = F; } catch (e) { /* an older shell */ }   // (the last frame-time window, v137)
    log('sample', S);
  }
  // the log goes to the relay every 10 s while a headset is in a room (kept in relay/logs/ with --lan or --logs):
  // whether two headsets line up can only be judged from both headsets' numbers
  const UP = { n: 0, at: 0, off: false, busy: false };
  function upload(t, now) {
    if (UP.off || UP.busy || !C.code || !C.relay || C.via !== 'relay' || (!now && t - UP.at < 10000)) return;   // (only a relay keeps them)
    UP.at = t;
    const entries = LOG.filter(e => e.n > UP.n);
    if (!entries.length) return;
    const last = entries[entries.length - 1].n;
    UP.busy = true;
    api('log', { room: C.code, id: C.id, name: C.name, kind: kind(), entries }).then(r => {
      if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429 && r.status !== 401) || r.status === 507) UP.n = last;   // sent, or never will be
      if (r.status === 404 || r.status === 405 || r.status === 507) { UP.off = true; log('log upload off', { status: r.status }); }
    }, () => { /* the relay is away: next time */ }).then(() => { UP.busy = false; });
  }
  function place(f) {
    if (!C.code || !R.session) return null;
    if (f) update(f);
    const L = liveSt();
    if (!R.aligned || !L || (L.story !== HOST.curKey && !cards())) return null;   // (an All stories circle's cards stand at its spot too)
    const S = shown(L);
    _v.set(S.x, EYE, S.z).applyMatrix4(R.m);
    return { p: [_v.x, _v.y, _v.z], yaw: R.yaw + S.yaw, room: true };
  }
  const placing = () => { const L = liveSt(); return !!(C.code && R.session && R.aligned && L && L.story === HOST.curKey); };
  // a headset in a shared room away from a station (in no circle yet since the session began, its story not yet loaded,
  // or the room not yet aligned): a story only runs at its station, so the stories hide theirs and pause it, and only the
  // shell's things show. A headset that walked into a circle stays at that station wherever it walks after
  const away = () => roomOn() && !placing() && !cards();
  // this headset in a shared room, as the stories count it (inRoom, away): a room joined by itself (a rejoin, or its place)
  // only once it has taken this headset in, so one that never arrives hides, pauses and restarts nothing (v279); C.took,
  // not C.welcomed: set only past welcome's check for another room under the code, and kept through a move between the
  // relay and peer to peer (toRelay, toPeer), until the room is left (v280)
  const roomOn = () => !!(C.code && R.session && (C.took || !byItself()));
  // an All stories circle (allHere: the headset's live station is one, its cards or a story picked there; cards: showing
  // its cards): the story on show hosts the single-player Stories screen there (the stories open it while cards() is
  // true, and a card picks for everyone at the circle: allPick), with the scene hidden and nothing synced
  const allHere = () => { const L = liveSt(); return !!(C.code && R.session && L && L.kind === ALL); };
  const cards = () => { const L = liveSt(); return !!(allHere() && R.aligned && !runs(L)); };
  // back to its cards, for everyone at the circle (the story panel's Stories button there)
  const allBack = () => { const L = liveSt(); return !!(L && L.kind === ALL && runs(L) && allPickAt(L.id, ALL)); };
  // the station's panel and scene as the room has them, in its story's rig (the station's spot at eye height)
  function panelPose(L) {
    const v = L ? roomPanel(L) : panelHome(), q = L ? roomPlace(L) : PLACE0;
    return { pp: [v.x, v.y - EYE, v.z], pr: v.yaw, pq: v.q, off: [q.x, q.y, q.z], s: q.s, q: q.q };
  }
  // for a story starting in a running session at a station (HOST.start): its rig, panel and scene there
  function adopt(key) {
    const L = liveSt();
    if (!C.code || !R.session || !R.aligned || !L || L.story !== key) return null;
    const P = panelPose(sessOf(L));   // (an All stories circle in sync mode: the linked circle's panel and scene, from its own spot)
    return { rp: new THREE.Vector3(L.x, EYE, L.z).applyMatrix4(R.m), rq: new THREE.Quaternion().setFromAxisAngle(_Y, R.yaw + L.yaw),
      off: new THREE.Vector3().fromArray(P.off), s: P.s, pp: new THREE.Vector3().fromArray(P.pp), pr: P.pr,
      rot: new THREE.Quaternion().fromArray(P.q || Q1), pq: P.pq ? new THREE.Quaternion().fromArray(P.pq) : new THREE.Quaternion().setFromAxisAngle(_Y, P.pr) };
  }
  // the headset session started (or ended): the shell's own frame callback, the spaces, the lifecycle guard
  function watch(s) {
    if (s === R.session) return;
    camSession(s);   // (camera mode: this session is the camera's when Start was pressed for it)
    R.session = s; R.begun = null; R.aligned = false; R.frame = null; R.src = ''; R.calib = null; checkReset(); AD.on = null; AD.want = null;
    if (s) iconIdleKick();
    phSession(s);   // (a phone's AR: its menu button, or two taps on the screen)
    if (MG.src) menuPut();   // (a menu carried as the session ends: where it was let go is where it opens next time)
    menuShareEnd('session');   // (your menu shown to your circle: closed for them)
    notesRelease();   // (the notebook's Notes page: its sound stopped, its pictures and recording let go)
    PNL.open = false; PNL.page = 'main'; FLOAT.placed = false; FLOAT.pinned = false; PINCH.at = 0; MG.src = null; C.listing.menu = false;   // the menu starts closed
    // a session over (v188): the overlay goes at once, everything on it with it (the menu, the welcome, notices, questions,
    // subtitles, the frame-rate read-out, the room's marks and people), since only a session's frames hide it (drawOverlay)
    // and it hangs in the story's scene, which the page goes on drawing (the owner's note in a Quest 3, 23 November 2026:
    // "make sure when we exit AR that all of these little AR pop-ups are hidden")
    if (!s && OV.root) OV.root.visible = false;
    PCP.on = false;   // (placing the preview camera: not across sessions)
    kpEnd(null); askClose('session');   // (a keypad waiting for a word, a question about a circle: gone with the session)
    // nothing on the wrist says how to open it any more: a notice says so once, a moment into the session (when the
    // controllers or hands are known), unless it is open by then
    // (since v124 the welcome says it, with the controllers' buttons: WEL; with it off, as in tests, this notice as before;
    // never a camera's)
    if (s && !CAM.on) setTimeout(() => { if (R.session === s && !PNL.open && !WEL.auto) notice('The menu', menuHow(), 6000); }, 2500);
    // what a story does by itself when a session starts or a headset wakes is not a person's action: not published
    holdTask();
    menuLock('session');   // (a session's end, or a new one: limited again in a room, v214)
    subsForget('session');
    if (!s) { dropStation(null); letGo(); setState('off'); HOST.audio.zone(null); if (HOST.sfx) HOST.sfx.listen(null); if (C.code) { upload(performance.now(), true); hello(); connect(); } changed(); return; }
    // in a headset a station is reached only by walking into its circle: one this page followed (or a session ended at)
    // is not its station
    // (a camera keeps what it follows, a person or a station: it walks into nothing, camera mode)
    if ((C.live || C.follow) && !CAM.on) { log('station dropped for the headset', { st: C.live || C.follow }); C.follow = ''; C.mine = ''; C.live = ''; C.picked = false; C.zone = ''; C.cand = ''; C.liveSig = ''; C.cardsOpen = false; }
    if (!CAM.on) whoStop('headset');   // (a headset walks: following a person is for pages)
    reloadKeep();   // (back from Update the room: the station it was at kept, v136)
    quiet(() => s.addEventListener('visibilitychange', () => {
      holdTask();
      log('headset', { visibility: s.visibilityState });
      const t = performance.now();
      // (hidden: the headset taken off, asleep, or the browser behind something: a staff unlock ends, v214)
      if (s.visibilityState === 'hidden') { if (!R.hiddenAt) { R.hiddenAt = t; R.sleptRel = now(); } dropStation(null); menuLock('hidden'); }
      else if (R.hiddenAt) {   // back from off (or the system menu): the origin may have moved under the frame
        log('woke', { away: Math.round(t - R.hiddenAt), src: R.src, anchors: !!(R.anchors && R.anchorsOK) });
        placesWoke();   // (lined up by this room's own place as it went off? its anchors lost after standby are no move: places)
        R.sleptAt = R.hiddenAt; R.hiddenAt = 0; R.prev = null; R.visibleAt = t; R.stillSince = t; R.lastS = null; R.blind = false;
        if (own() && R.frame) R.woke = t;
        else if (R.frame && (R.src === 'adopted' || R.src === 'shared')) R.wakeHold = t;   // from the shared space: held until it agrees again
        R.refresh = t;   // the room's frame, if this headset wrote it, is written into the space again once settled (align)
        eyeWant('wake');   // (the check by eye: are both crosses still on the spots?)
      }
      if (s.visibilityState === 'visible' && C.code) wake('headset');
    }));
    quiet(() => { s.addEventListener('squeezestart', grabStation); s.addEventListener('squeezeend', dropStation); s.addEventListener('selectstart', pinched); s.addEventListener('selectstart', e => { if (HOST.notes && HOST.notes.pin) HOST.notes.pin(e); }); });   // (a pin, while a developer note is recorded: notes.js)
    // the stories set HOST.mode just after HOST.session: say who we are once both are known
    setTimeout(() => { if (R.session === s && C.code) { hello(); connect(); begin(); } }, 0);
    if (!C.relay || C.served === null) detect();
    loop(s);
    changed();
  }
  function holdTask() { C.hush = true; setTimeout(() => { C.hush = false; }, 0); }
  function loop(s) {
    if (R.loopFor === s || typeof s.requestAnimationFrame !== 'function') return;
    R.loopFor = s;
    const cb = (time, f) => {
      if (R.session !== s) { R.loopFor = null; return; }
      s.requestAnimationFrame(cb);
      try { tick(f); } catch (e) { log('frame failed', { e: e.message }); }
    };
    try { s.requestAnimationFrame(cb); } catch (e) { R.loopFor = null; }
  }

  HOST.room = {
    get state() { return R.state; }, get aligned() { return R.aligned; }, get frame() { return R.frame; }, get src() { return R.src; },
    watch, update: f => update(f), place, placing, adopt, calibrate, cancel, mark, status, forget: forgetMarks, sharedLine, sourceLine, realignNow,
    // a headset in a shared room: the stories show no Stories screen and no Stories button then (a story is reached by
    // walking into its station's circle), and away from a station (away: no circle walked into yet) they hide their story
    // and pause it
    // (v279: a room joined by itself counts once it has taken this headset in: roomOn)
    inRoom: () => roomOn(), away, cards, allHere, allBack,
    // in a shared room the grip moves a scene or a panel only at the headset's station, and not while its story is
    // locked (Lock this story; the circles lock never locks them): what it moves goes out to the room, so everybody sees
    // it alike (placeSync). kind (HOST.anchor.locked's): 'panel' the panel, any other the scene, none either; the room's
    // story lock (storylock: everything, the panels or the scenes) wins over the station's own lock while it holds
    gripLocked: kind => !placing() || lockedAt(sesSt(), kind) || presBlocked(),   // (presenter mode: a headset that is not the presenter moves nothing)
    // (presenter mode, PR) a headset that is not the presenter: the story's own stick use (an explore view's spin and zoom,
    // the engine's xrPoint; the dive's depth) waits, as while the sticks move you. Walking and turning stay the shell's
    sticksLocked: () => presBlocked(),
    // Recenter at the headset's station (the story panel's button and the menu's): its scene and panel back where the
    // story puts them, for everyone at its circle; refused while its story is locked (says so). False when not at one
    recenter: () => recenterStation(),
    get gripHint() {
      // (the flock and the robots are life size: only their panel moves. v270: while a grip carries, the sticks steer it,
      // docs/stories-screen/plan-slice2.md 3.1: the scene sized and tilted (spun with free moving off), pushed and spun; a
      // panel pushed and spun; the carrying hand's trigger swaps the two sticks)
      const m = meta(HOST.curKey) || {};
      if (presBlocked()) return presTitle() + '. Your menu still works.';   // (presenter mode)
      // (the room's story lock, per mode: what is locked, then what the grip still moves; a visitor's limited menu is not
      // told to unlock anything)
      if (!placing()) return 'Trigger (or pinch): use buttons. Grip on a station\'s ring or card: move the station.';
      const L = sesSt(), lp = lockedAt(L, 'panel'), lg = lockedAt(L, 'globe');
      if (lp && (lg || m.life)) return 'Trigger (or pinch): use buttons. ' + lockSay(L);
      if (lp) return 'Panels locked for the room. Grip: carry the scene for everyone. Sticks: size and ' + (freeNow() ? 'tilt' : 'spin') + ', push and spin.';
      if (lg) return 'Scenes locked for the room. Grip on the panel: carry it for everyone. Sticks: push and spin.';
      return 'Trigger (or pinch): use buttons. ' + (m.life ? 'Grip: carry this panel for everyone. Sticks: push and spin.' :
        'Grip: carry the scene for everyone. Sticks: size and ' + (freeNow() ? 'tilt' : 'spin') + ', push and spin; trigger swaps them.');
    },
    get moving() { return MV.id; },
    sharedAlign(on) { if (on !== undefined) setSharedAlign(on); return R.sharedAlign; }, floorNote,
    handles: () => PLC.list.concat(R.saved || []).reduce((a, p) => a.concat(p.anchors || []), []).concat(R.anchorIds || []).filter(Boolean),   // kept by HOST.anchor's tidy-up: every place's
    // places (v130), for tests: { list, one, cap, here, offer, ... }; o.reset forgets them on this page only (no anchor
    // deleted: a test's fresh start), o.reload reads them again from storage (as a page that loads, this room's taken
    // again), o.out leaves the room not on purpose (as a page that goes), o.forget a place
    // (as its Forget), o.look looks for them now, o.wait and o.near the survey's limits, o.join the offer pressed
    places(o) {
      o = o || {};
      if (o.reset) { placeLeave(); PLC.list = []; PLC.here = PLC.offer = PLC.told = ''; storePlaces(); put('roomFrame', null); }
      if (o.reload) { placeLeave(); placesLoad(); placeTake(); }
      if (o.out && C.code) leave();
      if (o.forget !== undefined) placeForget(o.forget);
      if (o.wait) SV.wait = o.wait;
      if (o.near) SV.near = o.near;
      if (o.look) SV.at = 0;
      if (o.join) placeJoin(o.join, 'hand');
      return placesState();
    },
    get marks() { return mkLegacy(R.mk); }, spots: () => roomMk(), get cmp() { return R.cmp; }, frameKey: kFrame,
    // the station's panel and scene, for a story's xrRecenter while placed (off, s, pp, pr in its rig; q the scene's
    // turn and pq the panel's rotation, [x, y, z, w] or null: none)
    saved: () => { const P = panelPose(sesSt()); return placing() ? { off: P.off, s: P.s, pp: P.pp, pr: P.pr, q: P.q, pq: P.pq } : null; },
    joined() { placeTake(); if (R.session) { begin(); loop(R.session); } },   // (this room's place: placeTake)
    left() { placeLeave(); R.begun = null; R.frame = null; R.src = ''; R.aligned = false; R.calib = null; checkReset(); AD.on = null; AD.want = null; setState('off'); },
    realign() { R.cmp = null; R.again = 0; if (R.src === 'own' || R.src === 'adopted' || R.src === 'shared' || R.src === 'trackers' || (R.src === 'floor' && !C.local) || !here()) { R.frame = null; R.src = ''; R.aligned = false; R.recAt = 0; } },
    tick, toRoom: v => v.clone().applyMatrix4(R.mi), toLocal: v => v.clone().applyMatrix4(R.m), matrix: () => R.m.clone(),
    // the room's frame from two floor spots, as a calibration makes it (fromMarks for floor spots: origin the floor under
    // spot A, its touch height less tip; x along the floor towards spot B; y up; z = x cross y, so a point to the right of
    // the way from A to B has z > 0), and a point in the spots' own space in room coordinates through it: the reference
    // for the PC's trackers' frame from trk.m (tip 0, TRK_FLOOR), which the relay works out on its own
    fromSpots: (a, b, tip) => ({ o: [a[0], a[1] - (+tip || 0), a[2]], x: level([b[0] - a[0], 0, b[2] - a[2]]) }),
    roomOf: (fr, p) => { const m = basis(fr, new THREE.Matrix4()).invert(), v = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(m); return [v.x, v.y, v.z]; },
    get recAt() { return R.recAt; }, set recAt(v) { R.recAt = v; },
    internals: () => R,
  };
  // the session code above reaches the room frame through R
  Object.assign(R, { joined: HOST.room.joined, left: HOST.room.left, realign: HOST.room.realign, placing, status, update, calibrate, cancel, mark, originCheck, sample, upload, asked });

