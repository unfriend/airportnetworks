  // ------------------------------------------------------- where this headset is --
  // Each place's spot A looked for by its anchor (spot A's alone: one is enough to say where), in a headset session in a
  // room or in none (AR, or VR: an anchor found means the headset is there): as the session starts, after a wake, while
  // this headset is not lined up by its own place's anchors (on their retries' schedule: every 10 s for two minutes, then
  // every minute up to ten, then every 2 minutes), and every 2 minutes otherwise. A find waits SV.wait at most (a promise
  // that never settles must not pile up); the anchors found are measured over a few frames (tracked, with a pose) and
  // deleted. Of the places found, the one whose spot A is nearest the head along the floor, within SV.near, is where this
  // headset is (PLC.here). Another room than the one joined now: in no room, or in one joined by itself (a rejoin, or a
  // place before), it joins that room by itself (lining up from its marks at once, as on any join), unless the room joined
  // now holds; in a room joined by hand, or that room left on purpose, it is offered (the Debug tab, and a notice once).
  // The room joined now is never looked for here (restore does that: ownState reads its answer). It holds (the review of
  // v130: never leave a room the headset may well be standing in because another room's anchor answered first)
  // - while its own place's first answer since the join, the session's start or a wake is not in (SV.grace at most): the
  //   decision waits for it, and the places are looked for again once it is in;
  // - while its spot A is known (its anchors held and tracked) within SV.near, or the other room is not nearer by SV.margin
  //   (so two rooms side by side never flip back and forth);
  // - while its own place lined this headset up before the headset was off and is not found since (a Quest loses its
  //   anchors after standby: that is no move; SV.wokeIn, set as it wakes);
  // - while its own place is not found and the other room's spot A is further than SV.sure (its not being found is no
  //   proof the headset is elsewhere);
  // - while its marks were touched here this session (src 'marks'), unless its spot A is further than SV.near.
  // A room with no place of its own here holds nothing: the place found wins within SV.near
  const SV = { sess: null, gen: 0, busy: false, at: 0, from: 0, woke: 0, code: null, items: null, until: 0, res: null, wait: 10000, near: 10, sure: 4, margin: 2, grace: 20000,
    t0: 0, tries0: 0, ans: false, again: false, wokeIn: '', told: '', n: 0 };
  const byItself = () => !!(C.code && (C.auto === C.code || C.byPlace === C.code));   // (a rejoin, or a place)
  // (lined up by this room's own place, its anchors tracked within the last 3 s: followAnchors reads them twice a second)
  const linedOwn = () => !!(C.code && R.saved && R.saved.code === C.code && own() && R.anchors && R.anchorsOK && performance.now() - R.anchorSeen < 3000);
  // the room joined now, by its own place: { d } its spot A this far from the head along the floor (its anchors held and
  // tracked within the last 3 s, checked or not yet); 'wait' while its first answer since SV.t0 is not in (SV.grace at
  // most); 'lost' while it lined this headset up before a wake and is not found since; 'gone' not found; null: no place
  // of its own here (an older calibration with no room being tried counts only once found, or while it is looked for)
  function ownState(t) {
    if (!C.code || !placeKept(R.saved)) return null;
    if (R.anchors && R.anchorP && R.lfOK && performance.now() - R.anchorSeen < 3000) { _px.fromArray(R.anchorP[0]).applyMatrix4(R.lf); return { d: Math.hypot(_px.x - HD.p.x, _px.z - HD.p.z) }; }
    const wait = !SV.ans && t - SV.t0 < SV.grace;
    if (R.saved.code !== C.code) return wait ? 'wait' : null;
    return wait ? 'wait' : SV.wokeIn === C.code ? 'lost' : 'gone';
  }
  // the room joined now's own place is asked afresh (a join, the session's start, a wake): its next answer counts
  const ownAsk = t => { SV.t0 = t; SV.tries0 = R.tries; SV.ans = false; };
  // as the headset wakes (the session visible again): was it lined up by this room's own place? (its anchors held and
  // checked: afterWake lets go of them only 5 s later)
  function placesWoke() { SV.wokeIn = C.code && R.saved && R.saved.code === C.code && own() && R.anchors && R.anchorsOK ? C.code : ''; }
  function surveyDrop() {
    if (SV.items) for (const it of SV.items) for (const a of [it.a, it.b]) if (a) { try { a.delete(); } catch (e) { /* gone */ } }
    SV.items = null; SV.busy = false; SV.gen++;
  }
  function placesStep(f, t, local) {
    const s = R.session;
    if (SV.sess !== s) { surveyDrop(); Object.assign(SV, { sess: s, at: 0, from: t, woke: R.visibleAt, code: C.code, res: null, again: false, wokeIn: '', told: '', stale: '' }); ownAsk(t); PLC.told = ''; }
    // (once a session per room, with the room's keys in: this room's places of areas forgotten or measured before spots A
    // and B were taped again go; one taken now is given up, and the room's other place taken)
    // (only once the room's rm is in: judged against nothing, every area's place would look stale)
    if (s && !CAM.on && C.code && C.welcomed && validFloor() && SV.stale !== C.code) { SV.stale = C.code; placesStale(); }
    if (!s || CAM.on || !f || !local || !HD.ok || !HOST.anchor || !HOST.anchor.find) return;
    if (R.visibleAt !== SV.woke) { SV.woke = R.visibleAt; SV.at = 0; SV.from = t; ownAsk(t); }   // (after a wake: at once)
    if (SV.code !== C.code) { SV.code = C.code; SV.from = t; SV.wokeIn = ''; ownAsk(t); }
    // (its answer: found and tracked, or another restore that found nothing)
    const o = ownState(t), seen = !!o && typeof o === 'object';
    if (!SV.ans && (seen || R.tries > SV.tries0)) SV.ans = true;
    if (linedOwn()) SV.wokeIn = '';   // (lined up by it again: a later loss is a move)
    if (SV.again && ownState(t) !== 'wait') { SV.again = false; SV.at = 0; }   // (a decision that waited: the places looked for again now)
    if (SV.items) { surveyMeasure(f, t, local); return; }
    if (SV.busy) return;
    const lined = linedOwn();
    if (lined) SV.from = t;
    const since = t - SV.from, gap = lined ? 120000 : since < 120000 ? 10000 : since < 600000 ? 60000 : 120000;
    if (SV.at && t - SV.at < gap) return;
    SV.at = t; SV.n++;
    // (the other rooms' places, and this room's other areas': v131)
    // (a room left on purpose or gone is looked for too: never joined by itself, but offered where you stand, placeDecide;
    // v218 left those out in no room and lost the offer)
    const cand = PLC.list.filter(p => p.code && p !== R.saved && placeKept(p) && !(p.code === C.code && placeStale(p)));
    if (!cand.length) { placeDecide([], t); return; }
    const g = ++SV.gen;
    SV.busy = true;
    // (the log's two lines only when what they say changes: a survey runs every 10 s to 2 min)
    const look = cand.length + '|' + C.code + '|' + lined;
    if (SV.logLook !== look) { SV.logLook = look; log('places looked for', { count: cand.length, room: C.code, lined }); }
    const findIn = u => new Promise((res, rej) => {
      let done = false;
      const to = setTimeout(() => { done = true; rej(new Error('timed out')); }, SV.wait);
      HOST.anchor.find(u).then(a => { if (done) { try { a.delete(); } catch (e) { /* gone */ } return; } done = true; clearTimeout(to); res(a); },
        e => { if (!done) { done = true; clearTimeout(to); rej(e); } });
    });
    // (a place kept by two anchors whose yb is not known yet, as a v130 one's: its anchor B looked for too, so its yb is
    // learnt here and it can go down to anchor A alone when the budget needs it, rather than be dropped: placesFit)
    const learn = p => p.anchors.length === 2 && !Number.isFinite(p.yb);
    Promise.all(cand.map(p => Promise.all([findIn(p.anchors[0]).catch(() => null), learn(p) ? findIn(p.anchors[1]).catch(() => null) : null])
      .then(([a, b]) => ({ p, a, b, P: null, Q: null, B: null })))).then(rs => {
      if (SV.gen !== g || R.session !== s) { for (const r of rs) for (const a of [r.a, r.b]) if (a) { try { a.delete(); } catch (e) { /* gone */ } } return; }
      SV.busy = false; SV.items = rs; SV.until = performance.now() + 3000;   // (measured over the next frames)
    });
  }
  // the anchors found: each one's spot A once it is tracked (3 s at most), then all deleted and the nearest taken
  function surveyMeasure(f, t, local) {
    let wait = false;
    for (const it of SV.items) {
      if (it.a && !it.P) {
        let p = null;
        try { if (!f.trackedAnchors || f.trackedAnchors.has(it.a)) p = f.getPose(it.a.anchorSpace, local); } catch (e) { /* not now */ }
        if (p) { const q = p.transform.position, o = p.transform.orientation; it.P = [q.x, q.y, q.z]; it.Q = [o.x, o.y, o.z, o.w]; } else wait = true;
      }
      if (it.b && !it.B) {
        let p = null;
        try { if (!f.trackedAnchors || f.trackedAnchors.has(it.b)) p = f.getPose(it.b.anchorSpace, local); } catch (e) { /* not now */ }
        if (p) { const q = p.transform.position; it.B = [q.x, q.y, q.z]; } else wait = true;
      }
    }
    if (wait && t < SV.until) return;
    const items = SV.items;
    surveyDrop();
    // a two-anchor place's yb from both its anchors found (their distance as its marks', within 5 cm: the right pair)
    let learnt = 0;
    for (const it of items) {
      if (!it.P || !it.B || !it.Q || Number.isFinite(it.p.yb) || !it.p.a || !it.p.b) continue;
      const d = Math.hypot(it.B[0] - it.P[0], it.B[2] - it.P[2]), d0 = Math.hypot(it.p.b[0] - it.p.a[0], it.p.b[2] - it.p.a[2]);
      const xa = level(_px.set(1, 0, 0).applyQuaternion(_pq.set(it.Q[0], it.Q[1], it.Q[2], it.Q[3])).toArray()), xb = level([it.B[0] - it.P[0], 0, it.B[2] - it.P[2]]);
      if (Math.abs(d - d0) > 0.05 || !xa || !xb) continue;
      it.p.yb = angDiff(yawOfX(xb), yawOfX(xa)); learnt++;
      log('place yb', { code: it.p.code || '', pair: it.p.pair || '', yb: r3(it.p.yb), by: 'survey' });
    }
    if (learnt) storePlaces();
    const found = items.filter(it => it.P).map(it => ({ code: it.p.code, pair: pairOf(it.p), p: it.p, d: Math.hypot(it.P[0] - HD.p.x, it.P[2] - HD.p.z) }));
    const not = items.filter(it => !it.P).map(it => it.p.code + (pairOf(it.p) ? '|' + pairOf(it.p) : '')), seen = found.map(o => o.code + (o.pair ? '|' + o.pair : ''));
    if (SV.logFound !== seen.join() + '/' + not.join()) { SV.logFound = seen.join() + '/' + not.join(); log('places found', { found: found.map(o => [o.code + (o.pair ? '|' + o.pair : ''), r3(o.d)]), not }); }
    placeDecide(found, t);
  }
  // a room left on purpose here, or gone (its code another room's now): never joined by itself
  function placeBarred(code) { const kr = localRooms().find(r => r.code === code); return !!(kr && (kr.left || kr.gone)) || (LOC.code === code && (LOC.left || LOC.gone)) || AJ.failed.has(code); }
  function placeDecide(found, t) {
    const own = ownState(t);
    // the room joined now's own place has not answered yet: decided once it has (the places looked for again then)
    if (own === 'wait') {
      if (!SV.again) log('place wait', { room: C.code, found: found.map(o => [o.code, r3(o.d)]) });
      SV.again = true;
      SV.res = { at: t, found: found.map(o => [o.code, r3(o.d)]), best: '', own: 'wait' };
      return;
    }
    // the room joined now, by its own place's anchors (their spot A, held in local-floor, in the story's local space)
    const cur = own && typeof own === 'object' ? { code: C.code, pair: pairOf(R.saved), p: R.saved, d: own.d, cur: true } : null;
    // this room's other areas (v131): one found nearer by SV.margin while its own is further than SV.sure, or not tracked
    // (not found, lost after a wake), is taken in its place (areaSwitch: no join, the same room); never while calibrating
    // or adding an area
    const sameA = found.filter(o => o.code === C.code && o.d <= SV.near).sort((a, b) => a.d - b.d)[0] || null;
    // (not tracked: held as a room is, while its own place lined it up as it went off and is not found since the wake,
    // or is not found and the other area's spot is further than SV.sure: a wake loses anchors, it moves nobody)
    const holdA = !cur && (own === 'lost' || (own === 'gone' && sameA && sameA.d > SV.sure));
    if (sameA && C.code && !R.calib && !AD.on && !holdA && (!cur ? !(R.src === 'marks' && R.frame) : cur.d > SV.sure && sameA.d < cur.d - SV.margin)) {
      areaSwitch(sameA.p, own, cur);
      SV.res = { at: t, found: found.map(o => [o.code + (o.pair ? '|' + o.pair : ''), r3(o.d)]), best: C.code, own: 'switch', area: sameA.pair };
      return;
    }
    if (holdA && sameA && SV.told !== 'area' + sameA.pair + own) { SV.told = 'area' + sameA.pair + own; log('area held', { room: C.code, area: sameA.pair, d: r3(sameA.d), own }); }
    const here1 = (cur && cur.d <= SV.near) || sameA;   // (this room has an area where the headset stands: nothing of another room)
    found = found.filter(o => o.code !== C.code);
    if (cur) found = found.concat(cur);
    found.sort((a, b) => a.d - b.d);
    const best = here1 ? (cur && cur.d <= SV.near ? cur : sameA) : found[0] && found[0].d <= SV.near ? found[0] : null;
    SV.res = { at: t, found: found.map(o => [o.code + (o.pair ? '|' + o.pair : ''), r3(o.d)]).concat(sameA ? [[C.code + '|' + sameA.pair, r3(sameA.d)]] : []), best: best ? best.code : '', own: cur ? 'here' : own || '' };
    const was = PLC.here + '|' + PLC.offer + '|' + PLC.hereArea;
    PLC.here = best ? best.code : '';
    PLC.hereArea = best && best.code === C.code ? best.pair || '' : null;
    if (!best || best.code === C.code || R.calib) PLC.offer = '';   // (here already; or calibrating: nothing now)
    else {
      // by itself only from no room, or from one joined by itself; never into a room left on purpose (or whose code is
      // another room's now), and never while the room joined now holds (SV, above)
      const barred = placeBarred(best.code);
      const holds = !!(C.code && (own === 'lost' || (own === 'gone' && best.d > SV.sure) || (cur && (cur.d <= SV.near || best.d > cur.d - SV.margin)) ||
        (R.src === 'marks' && R.frame && !(cur && cur.d > SV.near))));
      if ((!C.code || byItself()) && !barred && !holds && !benchBars()) { placeJoin(best.code, 'auto'); return; }   // (v239: never while bench mode is on: offered)
      if (holds && byItself() && !barred && SV.told !== best.code + SV.res.own) { SV.told = best.code + SV.res.own; log('place held', { room: C.code, here: best.code, d: r3(best.d), own: SV.res.own, cur: cur ? r3(cur.d) : null }); }
      PLC.offer = best.code;   // (only the Debug tab's Join: no notice since v237, the owner: "nobody will ever use them")
    }
    if (was !== PLC.here + '|' + PLC.offer + '|' + PLC.hereArea) { log('place here', { here: PLC.here, area: PLC.hereArea, offer: PLC.offer, room: C.code }); changed(); }
  }
  // another area's place of this room taken (placeDecide): this one's anchors let go (their handles kept), the new place's
  // looked for at once (restore), and the room lined up from its crosses as they are found (followAnchors, src 'anchor',
  // 'area switch' in the log with how far the room moved); the check by eye asks
  function areaSwitch(P, own0, cur) {
    const was = R.saved;
    log('area switching', { from: pairOf(was), to: pairOf(P), own: cur ? 'here' : own0 || '', d: cur ? r3(cur.d) : null });
    releaseAnchors();
    Object.assign(R, { saved: P, mgen: R.mgen + 1, anchorBusy: false, anchorTried: false, wantAnchors: null, tries: 0, retryAt: 0, retryFrom: 0, reenter: false, afterSleep: false,
      switched: { from: pairOf(was), at: performance.now() } });
    // (not lined up by its own crosses: the anchors found line it up as at the start of a session)
    if (!own()) R.switched = null;
    SV.wokeIn = ''; ownAsk(performance.now());
    PLC.hereArea = pairOf(P);
    notice('Another area', `This headset found ${areaName(pairOf(P))}'s crosses (${spotLetters(P).join(' and ')}) where you stand: it lines up from them now, in the same room.`, 6000);
    changed();
  }
  // a place of this room whose area was forgotten, or measured before spots A and B were taped again (areaStale)
  function placeStale(p) {
    if (!p || !p.pair || p.code !== C.code || !C.welcomed) return false;
    if (areaGone(p.pair)) return 'gone';
    if (!validFloor()) return false;   // (no rm yet: nothing to judge by; dropping it would delete its anchors for good)
    return p.base && (p.base.at || 0) !== rmBase().at ? 'stale' : false;
  }
  function placesStale() {
    const out = [];
    for (const p of PLC.list.slice()) {
      const why = placeStale(p);
      if (!why) continue;
      out.push({ code: p.code, pair: p.pair, name: p.an || areaName(p.pair), why });
      if (HOST.anchor.drop) for (const u of p.anchors) if (u) HOST.anchor.drop(u);
      PLC.list = PLC.list.filter(q => q !== p);
      if (p === R.saved) { placeLeave(); R.frame = R.src === 'marks' || R.src === 'anchor' ? null : R.frame; if (!R.frame) { R.src = ''; R.aligned = false; } }
    }
    if (!out.length) return;
    PLC.dropped = out.concat(PLC.dropped).slice(0, 8);
    log('places stale', { dropped: out.map(o => [o.code, o.pair, o.why]) });
    storePlaces();
    if (!R.saved) placeTake();
    changed();
  }
  // join the room whose place this headset stands in: by itself (how 'auto', as a rejoin is: the room left is not marked
  // left on purpose) or by hand (the offer). An anchor of its place was found, so this headset is in that room
  function placeJoin(code, how) {
    const P = placeOf(code), was = C.code;
    log('place join', { code, from: was, how });
    PLC.offer = ''; PLC.joined = code;
    // (a Join pressed on the offer counts as joined by its place too, v131: a later move to another room's place is by itself)
    if (!join(code, 'place', P && P.rid)) return false;
    if (C.hereSet === null) setHere(true);   // (a room answered *Somewhere else* for keeps its answer: the Debug tab changes it)
    PLC.tell = how === 'auto' ? { code, was } : null;   // (said once the room has taken it in: placeTold, from welcome)
    eyeWant('place');   // (the check by eye: are both crosses on this room's spots?)
    changed();
    return true;
  }
  // the notice of a room joined by itself by its place, once the room has taken this headset in (welcome; v279: one that
  // never arrives says nothing)
  function placeTold() {
    const T = PLC.tell;
    PLC.tell = null;
    if (!T || T.code !== C.code || C.byPlace !== C.code) return;
    notice(cap(roomSay(T.code, keptName(T.code) || roomName())), 'You are in its place, so this headset joined it' + (T.was ? ' (it was in room ' + T.was + ')' : '') + '. It lines up from the spots calibrated there.', 9000, 'Joined by place', hushOn());   // (v329: no chime where the room's join sounds are off)
  }
  EYEQ_WHY.place = 'Joined this room: you stand in its place.';
  EYEQ_WHY.area = 'Lined up at another area\'s spots.';
  // the camera mode's session: no places at all (it lines up afresh each session, and keeps nothing)
  function placesDropAll() {
    dropAnchors();
    if (HOST.anchor.drop) for (const p of PLC.list) for (const u of p.anchors) if (u) HOST.anchor.drop(u);
    PLC.list = []; R.saved = null; PLC.here = PLC.offer = '';
    storePlaces();
  }
  // what the Debug tab's Places rows show (panelSig)
  const placesSig = () => [PLC.list.map(p => p.code + p.pair + p.at + p.anchors.length + nOf(p) + (p === R.saved)), PLC.offer, PLC.here, PLC.hereArea, PF.code, placeArmed(PF.code), placeCap(),
    Math.floor(Date.now() / 60000), areaList().map(A => A.id + A.n + A.name + areaStale(A)), PLC.dropped.length, AF.id, AF.until > performance.now()];
  // the places as they stand, for tests
  function placesState() {
    const o = ownState(performance.now());
    return { cap: placeCap(), here: PLC.here, hereArea: PLC.hereArea, offer: PLC.offer, joined: PLC.joined, current: R.saved ? R.saved.code : null, pair: R.saved ? pairOf(R.saved) : null,
      surveys: SV.n, busy: SV.busy || !!SV.items, res: SV.res, own: o && typeof o === 'object' ? 'here' : o || '', waiting: SV.again, wokeIn: SV.wokeIn, dropped: PLC.dropped.slice(),
      anchors: PLC.list.reduce((n, q) => n + placeN(q), 0),
      list: PLC.list.map(p => ({ code: p.code, pair: p.pair || '', rid: p.rid || '', a: p.a.slice(), b: p.b.slice(), at: p.at, used: p.used, anchors: p.anchors.slice(), n: nOf(p), kept: placeKept(p), f: p.f || 0,
        yb: Number.isFinite(p.yb) ? p.yb : null, ra: p.ra || null, rb: p.rb || null, base: p.base || null, here: p === R.saved })) };
  }
  // remote people and VR: their own floor, centred where they stand, facing where they face
  function ownFrame(f, local) {
    if (R.src === 'own' && R.frame) return;
    let vp = null;
    try { vp = f.getViewerPose(local); } catch (e) { /* not now */ }
    if (!vp) return;
    const p = vp.transform.position, q = vp.transform.orientation;
    const hp = _v.set(p.x, p.y, p.z).applyMatrix4(R.lfi);
    const d = _v2.set(0, 0, -1).applyQuaternion(_q.set(q.x, q.y, q.z, q.w)).transformDirection(R.lfi), yaw = Math.atan2(-d.x, -d.z);
    R.mk = null;
    setFrame({ o: [hp.x, 0, hp.z], x: [Math.cos(yaw), 0, -Math.sin(yaw)] }, 'own', askHere() ? '' : 'Joined from elsewhere',
      'The stations stand round you as they stand in the room. In the room with the others after all? Say so in the menu (' + menuWhere() + '), under Debug.');
  }
  // is the room calibrated in a shared space other than ours, by someone still here? (then our space's own
  // origin would make another room: calibrate instead)
  // someone here published a frame for another shared space (calibrated there, or its first headset): this headset
  // is not in theirs, so its own space must not become the room
  function othersElsewhere() {
    for (const [k, e] of C.keys) {
      const P = e && e.v;
      if (/^rf\./.test(k) && validFrame(P) && P.uuid !== R.sharedId && P.by !== C.id && member(P.by)) return true;
    }
    return false;
  }
  function align(f, local) {
    const t = performance.now();
    // the desktop preview camera: its pretend session's local-floor space is the room's frame, nothing to line up
    if (CAM.pc) { if (R.src !== 'pcam' || !R.frame) { R.frame = { o: [0, 0, 0], x: [1, 0, 0] }; R.src = 'pcam'; setState('pcam'); } return; }
    if (R.calib) return;   // calibrating: the old frame (if any) holds until both marks are in
    if (!here()) { ownFrame(f, local); return; }
    if (R.src === 'own') { R.frame = null; R.src = ''; }
    // (1) our own marks: nothing overrides them; their anchors keep the frame on them
    if (own() && R.frame) {
      if (R.woke && !afterWake(f, t)) return;
      retryDue(t);
      if (placeKept(R.saved) && !R.anchorTried && !R.anchors) restore(t);   // after waking, or Re-align
      if (t - R.recAt > 500) { R.recAt = t; followAnchors(f); refloor(); compare(); publishOwn(); if (!validFloor() || !member(val('rm').by) || (onFloor() && !val('rm').f)) claimFloor(...marksNow()); }
      // back from standby (or asked by someone's Re-align): our marks' frame written into the space again once settled
      if (R.refresh && !R.woke && R.shared && R.sharedOK && R.sharedId && settled() && !R.sharedOwn) {
        R.refresh = 0;
        const P = val(kFrame(R.sharedId));
        if (validFrame(P) && P.by === C.id) { R.pubAt = 0; publishFrame('marks', (R.saved && R.saved.at) || 0); }
      }
      if (R.again) {   // Re-align: the marks found again by their anchors (the frame moves to them), or not
        if (R.anchors && R.anchorsOK) { R.again = 0; notice('Re-aligned', 'Found your spots again. Check: the orange crosses sit on the two spots.', 6000); changed(); }
        else if (t - R.again > 10000 || (R.anchorTried && !R.anchorBusy && !R.anchors)) {
          R.again = 0; notice('Spots not found', 'The headset did not find your spots\' anchors this time: it keeps looking. If the orange crosses are off the two spots, calibrate again.', 12000); changed();
        }
      }
      return;
    }
    retryDue(t);
    if (placeKept(R.saved) && !R.anchorTried && !R.anchors) restore(t);
    if (R.anchors) {
      const P = anchorsAt(f);
      if (P && (R.anchorsOK || anchorsFit(P))) {
        claimFloor(P[0], P[1]);
        ybLearn(P);
        R.mk = mkOf(P[0], P[1], R.saved); R.switched = null;
        const L = spotLetters(R.saved);
        setFrame(fitFrame(P[0], P[1], R.saved), 'anchor', 'Lined up from the two spots', `Found the spots this headset saved last time${R.saved && R.saved.pair ? ' (' + areaName(R.saved.pair) + ', ' + L.join(' and ') + ')' : ''}. Check: the orange crosses sit on them.`);
        return;
      }
    }
    if ((R.anchorBusy || R.anchors) && t - R.anchorSince < 8000) { setState('restoring'); return; }
    if (R.anchors && !R.anchorsOK) { log('anchors not tracked'); letGo(); }
    // (1b) the PC's trackers: the Index on the relay's PC, its head as the trackers see it in the room and as it sees
    // itself in its local-floor (trkAlign, "the PC's trackers"); before the shared space, which such a browser has none of
    if (trkAlign()) return;
    // back from standby and still not in the others' shared space 15 s later (its own floor while they published, or
    // no pose at all): it is asked for once more (a new request may join it); Re-align does the same by hand
    if (R.visibleAt && R.reasked !== R.visibleAt && t - R.visibleAt > 15000 && R.shared && (R.notJoined || !R.sharedOK)) { R.reasked = R.visibleAt; reshared('wake'); }
    // (2) a frame published for our shared space (unless switched off on the panel)
    firstCheck(t);
    const sp = !!(R.sharedAlign && R.shared && R.sharedOK && R.sharedId), P0 = sp ? val(kFrame(R.sharedId)) : null;
    // A space that is just this headset's own floor is either the first headset's (its origin is the space's) or,
    // when someone here had already published for it as its id appeared, not joined (the default space, or one
    // Quest 3 every session under the others' id): their frame through it would put the room where this headset
    // began, so it is not taken. A frame from someone who has left may be last time's (the id stayed the same across
    // days): it is taken only after the wait, and the first headset replaces it with its own space then. Not right
    // after connecting (the members may not be known yet)
    const other = validFrame(P0) && P0.by !== C.id, known = !!(C.ws && C.ws.readyState === 1 && t - C.openAt > 5000);
    const gone = other && known && !member(P0.by), mine = !!(other && R.sharedOwn);
    // (also a frame this headset published itself, before it left AR: the others may still be in that space)
    const alone = !!R.sharedOwn && R.firstHere === false && (validFrame(P0) || alignedHere()), stale = mine && R.firstHere === true && gone;
    // Re-align (R.again): decided again as at the start, while the frame held so far stays until another is found.
    // A 'floor' frame (a room on this device, now on a relay) is kept only until the shared space gives a frame
    const fresh = !R.frame || !!R.again || (R.src === 'floor' && !C.local);
    // (also while the room's members are not known: a session begun after a night may still have last night's keys,
    // its socket not yet back)
    const early = other && (gone || !known) && fresh && t - (R.sharedAt || 0) < 8000;
    // nothing published for this space while someone here published for another one: the others are elsewhere
    const away = !validFrame(P0) && fresh && sp && othersElsewhere();
    // two calibrated headsets here found this space id split (splitHere): nothing is taken through it
    const split = sp && splitHere();
    const notJoined = alone || away, P = alone || early || stale || split ? null : P0;
    if (notJoined !== !!R.aloneAt) { R.aloneAt = notJoined ? t : 0; log(notJoined ? 'shared not joined' : 'shared joined', notJoined ? { by: P0 && P0.by, away } : {}); }
    const shown = notJoined && t - R.aloneAt > 2000;   // the panel says so after 2 s (a default space passes)
    if (shown !== R.notJoined) { R.notJoined = shown; changed(); }
    // Re-align asked the others to write the room's frame into the space again (q.frame): a moment for it to come
    if (R.again && validFrame(P) && P.by !== C.id && (+P.p || 0) < R.againRel && t - R.again < 3000) return;
    if (validFrame(P)) {
      if (R.frame && R.wakeHold && !wakeOK(P, t)) return;   // after waking: the frame the floor's resets carried over holds
      if (fresh || t - R.recAt > 500) { R.recAt = t; reconcile(P); }
      if (R.frame && !R.again) return;
    }
    if (split) {   // a frame held so far stays (taking nothing more through the space); without one, calibrate
      const text = 'Calibrated headsets here found that the shared space puts them apart. Calibrate this headset on the room\'s two spots.';
      if (R.again) { R.again = 0; changed(); notice('Shared space not usable', text, 9000); }
      if (!R.frame && R.state !== 'restoring') { setState('calibrate'); if (R.noticed !== 'split') { R.noticed = 'split'; notice('Shared space not usable', text, 9000); } }
      return;
    }
    if (notJoined && R.frame && !R.again) {   // the frame held so far stays (moved by the floor's resets) until it joins
      if (R.wakeHold && R.notJoined && R.noticed !== 'alone') { R.noticed = 'alone'; notice('Not in the shared space', 'Back from standby, this headset has not found the others\' shared space: the room stays where it was. If it looks off, press Re-align, or calibrate on the two spots.', 9000); }
      return;
    }
    // waiting a little for the shared space's id, or for someone's published frame
    if (R.sharedAlign && R.shared && fresh && t - (R.sharedId ? R.sharedAt : R.sharedAsked) < 8000) { if (!R.frame) setState('shared-wait'); return; }
    // a frame this headset holds and nobody published for this space: Re-align on the headset whose frame is the
    // room's (a new id), or the 'floor' of a room on this device now on a relay. The room stays where it is and goes
    // into this space for the others (taking the space's origin would move it for this headset alone)
    const keep = R.frame && ((R.again && R.src === 'shared') || (R.src === 'floor' && !C.local));
    if (sp && keep && !validFrame(P0) && !othersElsewhere() && !notJoined) {
      const was = R.src;
      R.again = 0; R.pubAt = 0; R.mk = null; R.hS = R.frame.o[1] - sharedY();
      if (was === 'floor') setFrame(R.frame, 'shared');
      publishFrame('shared');
      notice(was === 'floor' ? 'Room ready' : 'Re-aligned', 'The room stays where it is, written into this shared space for the others.', 6000); changed();
      return;
    }
    // (3) nobody (still here) published for this space: its own origin, published (unless the others are elsewhere)
    if (sp && (!R.frame || R.again) && !othersElsewhere() && !notJoined) {
      R.mk = null;
      const F = fromShared({ o: [0, 0, 0], x: [1, 0, 0] }), again = !!R.frame;
      F.o[1] = 0; R.hS = -sharedY();   // the space's origin need not lie on the floor: this headset's floor is the room's
      R.again = 0;
      setFrame(F, 'shared', again ? 'Re-aligned' : 'Room ready', 'This headset is the room\'s origin: the others line up through its shared space, one by one.');
    }
    if (sp && R.src === 'shared' && (!validFrame(P0) || stale) && t - R.pubAt > 2000) publishFrame('shared');
    // back from standby: the room's frame, if this headset wrote it, is written into the space again once settled, so
    // the others know it is current (wakeOK)
    if (R.refresh && !R.wakeHold && sp && settled() && !R.sharedOwn && R.src === 'shared' && validFrame(P0) && P0.by === C.id) { R.refresh = 0; R.pubAt = 0; publishFrame('shared'); }
    if (R.again && R.frame) {   // Re-align found nothing better: the frame stays as it was
      R.again = 0; changed();
      if (notJoined) notice('Not in the shared space', 'Check on every headset: the same Quest Browser version, the WebXR experiments flag, Enhanced spatial services, the same address. Then restart both headsets and start one after the other, or calibrate both on the same two spots.', 9000);
      else notice('Nothing to re-align to', C.local ? 'No shared space here: the stations stay where they are. Calibrate on two tape crosses on the floor to keep them in place.' : 'No frame came through the shared space: things stay where they are. Calibrate on the room\'s two spots to line up with the others.', 9000);
      return;
    }
    if (R.again && !R.frame && R.state !== 'restoring') { R.again = 0; changed(); }   // Re-align with no frame: as at the start (below)
    if (!R.frame && R.state !== 'restoring') {
      // on this headset alone there is nobody to line up with: the stations stand on its floor (where the session
      // began) until it is calibrated, which keeps them in place next time
      if (C.local && R.lfOK) { R.mk = null; setFrame({ o: [0, 0, 0], x: [1, 0, 0] }, 'floor', 'On your floor', 'The stations stand where you put them, for this session. To keep them in place next time, calibrate on two tape crosses on the floor (Calibrate, under Debug in the menu).'); return; }
      setState('calibrate');
      if (notJoined && R.noticed !== 'alone') { R.noticed = 'alone'; notice('Not in the shared space', 'Check on every headset: the same Quest Browser version, the WebXR experiments flag, Enhanced spatial services, the same address. Then restart both headsets and start one after the other, or calibrate both on the same two spots.', 9000); }
      else if (!notJoined && R.noticed !== 'calibrate') { R.noticed = 'calibrate'; notice('Calibrate the room', 'Press Calibrate in the menu (' + menuWhere() + '): Room setup, under Circles. Then touch spot A and spot B with a controller\'s tip: two tape crosses on the floor, a metre or more apart.', 9000); }
    }
  }
  // After waking, the frame the floor's resets carried over (the room as it was; Quest's transforms were right to
  // 1-1.5 cm) holds until the shared space agrees with it again (10 cm and 3 degrees along the floor; the height may
  // have moved with the floor; not in the first 3 s, while the resets come in). Right after waking the space gave the head's pose
  // for up to 15 s, and after a night it may come back made again under the same id (around whichever headset woke
  // first), so a space that still disagrees once it has held still for 5 s is not simply believed:
  //  - our own publication (this headset wrote the room's frame): written into the space again as the frame is now
  //    (taken back through a space made again, it would move the room for this headset alone), but not into a space
  //    that is just this headset's own floor (nobody else is known to be in it: the frame holds)
  //  - someone else's: followed only once written since this headset fell asleep (its writer awake again, its frame
  //    put into the space as it is now: refresh), or when the floor moved with no transform (R.blind), and never
  //    through a space that is just this headset's own floor. Until then the room stays where it was
  // (one of two headsets was offset after a long standby: by the logs' rules, the one that followed last night's
  // frame through a space made again around the other)
  function wakeOK(P, t) {
    const [d, a] = apart(fromShared(P), R.frame), agree = d <= 0.1 && a <= 0.05, steady = t - R.stillSince > 5000;
    const out = why => { log('shared after wake', Object.assign({ d: r3(d), a: r3(a), after: Math.round(t - R.wakeHold) }, why)); R.wakeHold = 0; };
    const held = () => { if (t - R.wakeLog > 2000) { R.wakeLog = t; log('shared held after wake', { d: r3(d), a: r3(a), own: !!R.sharedOwn, blind: R.blind, settling: !settled() }); } return false; };
    // a space that agrees is trusted once the floor's resets are in (they come just after waking); one that disagrees
    // only once settled (20 s: the space gave the head's pose for up to 15 s)
    if (t - R.visibleAt < 3000) return held();
    if (agree) { out({ agree }); return true; }
    if (!settled()) return held();
    if (steady && P.by === C.id && !R.sharedOwn) {   // our own frame, written into the space this headset is in now
      out({ republished: true }); R.pubAt = 0; R.refresh = 0;
      publishFrame(gradeOf(P), P.g === 'marks' ? P.at : 0);
      return false;
    }
    // someone else's, written since this headset fell asleep; or the floor moved with no transform to carry the frame
    // (then the carried frame is no better than the space)
    if (steady && P.by !== C.id && !R.sharedOwn && ((+P.p || 0) > R.sleptRel || R.blind)) { out({ fresh: (+P.p || 0) > R.sleptRel, blind: R.blind }); return true; }
    // still held: whoever wrote the room's frame is asked once (per wake) to write it into the space as it is now
    if (steady && P.by !== C.id && R.qAsk !== R.visibleAt) { R.qAsk = R.visibleAt; fx('q.frame', { id: R.sharedId }); log('frame asked for', { by: P.by }); }
    if (R.blind && R.sharedOwn && steady && R.noticed !== 'lost') {
      R.noticed = 'lost';
      notice('Lost its place', 'The headset lost its place while it was off: press Re-align in the menu (' + menuWhere() + '), under Debug, or calibrate on the two spots.', 12000);
    }
    return held();
  }
  function update(f) {
    if (!R.session || !C.code || !f) return;
    // (run on every call, as up to v217: tick and HOST.anchor.frame's place(f) both ask in a frame. v218 skipped the second
    // call of a frame, keyed on the XRFrame, and on a Quest a calibration then never lined up: after spot B the crosses went
    // and the room stayed unaligned; the owner bisected it to v218, and no pretend headset showed it, so the skip is gone)
    begin();
    const local = refSpace();
    if (!local) return;
    // the floor: local-floor's pose in the story's local space (or 1.6 m below where the session began)
    R.lfOK = false;
    if (R.floor) {
      let p = null;
      try { p = f.getPose(R.floor, local); } catch (e) { /* not now */ }
      if (!p) return;
      R.lf.fromArray(p.transform.matrix);
    } else if (R.noFloor) R.lf.makeTranslation(0, -EYE, 0);
    else return;   // still asking
    R.lfi.copy(R.lf).invert(); R.lfOK = true;
    trkHist(f, local);   // (the Index: where its head is in local-floor, by the relay's clock, for the PC's trackers' frame)
    R.sharedOK = false;
    if (R.shared) {
      const id = sharedIdOf(R.shared);
      if (id && id !== R.sharedId) { R.sharedId = id; R.sharedAt = performance.now(); R.hS = null; R.firstHere = null; log('shared id', { id }); }
      let p = null;
      try { p = f.getPose(R.shared, local); } catch (e) { /* not now */ }
      R.sharedPose = !!p;
      if (p) {
        R.ls.fromArray(p.transform.matrix);
        // right after waking Quest gave the head's pose as the shared space's for up to 15 s (relay logs: frames
        // published and compared then were metres out): such a pose is not used (and see settled)
        const q = p.transform.position, h = realHead(_hv), atHead = HD.ok && Math.hypot(q.x - h.x, q.y - h.y, q.z - h.z) < 0.05;
        if (atHead !== R.sharedHead) { R.sharedHead = atHead; log(atHead ? 'shared at head' : 'shared off head', {}); }
        R.sharedOK = !atHead;
        if (R.sharedOK) ownFloorCheck(performance.now());
      }
    }
    scanCheck(f, performance.now());
    scanFloorAt(f, performance.now());
    align(f, local);
    // new anchors at mark A and mark B (asked inside a frame, as WebXR wants); or one at mark A, turned towards mark B (a
    // place made with one anchor)
    // (v295: never in a bench room, a second wall behind markAt's: SPEC 32.10)
    if (R.wantAnchors && R.saved && R.floor && HOST.anchor.keep && !benchIs(C.code)) {
      const w = R.saved, s = R.session, g = R.mgen, q = { x: 0, y: 0, z: 0, w: 1 };
      R.wantAnchors = null;
      const one = (p, o) => HOST.anchor.keep(f, R.floor, { x: p[0], y: p[1], z: p[2] }, o || q, '').then(r => r, e => { log('no anchor', { e: e && e.message }); return null; });
      // (anchor A turned towards B in either case, since v131: a place kept by two can go down to A alone, yb 0)
      Promise.all(nOf(w) === 1 ? [one(w.a, yawTo(w.a, w.b))] : [one(w.a, yawTo(w.a, w.b)), one(w.b)]).then(rs => {
        if (R.session !== s || R.mgen !== g || !rs.every(Boolean)) {   // the marks were forgotten or replaced meanwhile, or one failed
          for (const r of rs) if (r) { try { r.anchor.delete(); } catch (e) { /* gone */ } if (r.uuid && HOST.anchor.drop) HOST.anchor.drop(r.uuid); }
          return;
        }
        releaseAnchors();
        R.anchors = rs.map(r => r.anchor); R.anchorIds = rs.map(r => r.uuid || ''); R.anchorsOK = false; R.recAt = 0;
        log('anchors made', { saved: rs.every(r => r.uuid), err: rs.map(r => r.err || '').filter(Boolean), count: rs.length, place: w.code || '' });
        if (rs.some(r => !r.uuid && /maximum/i.test(r.err || ''))) handlesAgain(s, g); else R.full = false;
      });
    }
    areaAnchors(f);   // (an area just added: its place's anchors, made from the same touches)
    if (!R.frame) { R.aligned = false; return; }
    basis(R.frame, R.fr);
    R.m.multiplyMatrices(R.lf, R.fr); R.mi.copy(R.m).invert();
    R.yaw = Math.atan2(-R.m.elements[2], R.m.elements[0]);
    if (!R.aligned) { R.aligned = true; log('aligned', { src: R.src }); changed(); }
  }
  // an area just added (areaWrite): its place's two anchors made at the touches (asked inside a frame, as WebXR wants), their
  // handles kept, measured over the next frames for the place's yb (anchor A's own turn against the way to B) and let go:
  // the survey finds them by their handles (placesStep), as any place's
  function areaAnchors(f) {
    if (AD.want && R.floor && HOST.anchor.keep) {
      const P = AD.want, s = R.session, q = { x: 0, y: 0, z: 0, w: 1 };
      AD.want = null;
      const one = (p, o) => HOST.anchor.keep(f, R.floor, { x: p[0], y: p[1], z: p[2] }, o || q, '').then(r => r, e => { log('no anchor', { e: e && e.message }); return null; });
      Promise.all([one(P.a, yawTo(P.a, P.b)), one(P.b)]).then(rs => {
        const ok = R.session === s && rs.every(r => r && r.uuid) && PLC.list.includes(P);
        if (!ok) {
          for (const r of rs) if (r) { try { r.anchor.delete(); } catch (e) { /* gone */ } if (r.uuid && HOST.anchor.drop) HOST.anchor.drop(r.uuid); }
          log('area anchors', { saved: false, pair: P.pair, err: rs.map(r => (r && r.err) || '').filter(Boolean) });
          return;
        }
        P.anchors = rs.map(r => r.uuid);
        AD.side = { P, as: rs.map(r => r.anchor), until: performance.now() + 3000 };
        storePlaces(); log('area anchors', { saved: true, pair: P.pair });
        changed();
      });
    }
    const W = AD.side;
    if (!W || !R.floor) return;
    let pa = null, pb = null;
    try { pa = f.getPose(W.as[0].anchorSpace, R.floor); pb = f.getPose(W.as[1].anchorSpace, R.floor); } catch (e) { /* not now */ }
    if (pa && pb) {
      const o = pa.transform.orientation, A = pa.transform.position, B = pb.transform.position;
      const xa = level(_px.set(1, 0, 0).applyQuaternion(_pq.set(o.x, o.y, o.z, o.w)).toArray()), xb = level([B.x - A.x, 0, B.z - A.z]);
      if (xa && xb) { W.P.yb = angDiff(yawOfX(xb), yawOfX(xa)); storePlaces(); }
    } else if (performance.now() < W.until) return;
    for (const a of W.as) { try { a.delete(); } catch (e) { /* gone */ } }
    AD.side = null;
  }
  // two-point calibration: mark A gives the origin, A -> B the direction, gravity the rest
  // k (v131): an area's id, on its crosses ('' or none: spots A and B, as ever); an area the room no longer has is refused
  function calibrate(k) {
    if (!R.session || !C.code || !here()) return;
    k = typeof k === 'string' ? k : CAM.on ? CAM.pk || '' : guidePk();
    if (k && !areaOf(k)) k = '';
    const [A] = lettersOf(k);
    R.calib = { step: 'a', a: null, k }; R.again = 0; AD.on = null;
    CK.arm = false; CK.self = ''; CK.res = null; CK.mine = null; GD.ok = null;   // (a check made before stands for the frame this replaces)
    setState('mark-a');
    notice('Calibrate the room', `Hold a controller pointing down, the bright ring at its tip on spot ${A}${k ? ' (' + areaName(k) + ')' : ''}, the tape cross on the floor: hold still and pull the trigger.`, 0);
    log('calibrate', { area: k });
  }
  function cancel() { if (!R.calib) return; R.calib = null; NOTE.until = 0; setState(R.frame ? R.src : 'calibrate'); log('calibrate cancelled'); }
  // Forget calibration: this headset's marks and their anchors go, and it aligns again from the start (from the
  // frame published for its shared space, if there is one; else it asks to calibrate). Only this room's place (the other
  // rooms' places stay)
  function forgetMarks() {
    dropAnchors();
    if (R.saved) { PLC.list = PLC.list.filter(p => p !== R.saved); log('place forgotten', { code: R.saved.code || '' }); }
    R.saved = null; storePlaces();
    Object.assign(R, { frame: null, src: '', aligned: false, anchorBusy: false, anchorTried: false, wantAnchors: null, calib: null, noticed: '', recAt: 0,
      mgen: R.mgen + 1, mk: null, cmp: null, tries: 0, retryAt: 0, retryFrom: 0, reenter: false, afterSleep: false });
    CK.res = null; CK.mine = null; GD.ok = null; GD.red = null;   // (a check stands for the frame it was made in)
    const t = performance.now(); R.sharedAsked = t; if (R.sharedId) R.sharedAt = t;
    setState('waiting');
    notice('Calibration forgotten', 'This headset lines up again: from the frame the room holds for its shared space, else it asks you to calibrate.', 6000);
    log('forget marks');
  }
  // Re-align (in the menu): this headset lines up again from the start, as when it joined, without leaving the
  // session and without forgetting its marks. The shared space is asked for again (a headset back from standby may
  // have lost the others' space), what was held since waking is dropped, its own marks are looked for again by their
  // anchors (the orange crosses show), and otherwise the room's frame is taken afresh through the shared space. The
  // frame held so far stays until another is found (align, fresh)
  function realignNow() {
    if (!R.session || !C.code) return;
    const t = performance.now();
    log('realign', { src: R.src, state: R.state, wakeHold: !!R.wakeHold, notJoined: R.notJoined, own: R.sharedOwn, id: R.sharedId });
    if (R.calib) cancel();
    Object.assign(R, { again: t, againRel: now(), wakeHold: 0, hS: null, aloneAt: 0, notJoined: false, firstHere: null, cmp: null, recAt: 0, prev: null, noticed: '', woke: 0 });
    CK.res = null; CK.mine = null; GD.ok = null; GD.red = null;   // (the room setup guide: Re-align, then check again)
    eyeWant('realign');   // (by eye too, once it has re-aligned: EYEQ waits while R.again)
    if (R.sharedId) fx('q.frame', { id: R.sharedId });   // whoever wrote the room's frame writes it into the space again
    if (!here()) { R.again = 0; R.frame = null; R.src = ''; R.aligned = false; notice('Re-aligned', 'The stations stand round you again, as they stand in the room.', 5000); changed(); return; }
    reshared('realign');
    if (own()) {
      if (placeKept(R.saved)) { releaseAnchors(); Object.assign(R, { anchorTried: false, anchorBusy: false, tries: 0, retryAt: 0, retryFrom: 0 }); }   // found again by their saved handles
      else { R.again = 0; notice('No anchors to look for', 'This calibration has no saved anchors. If the orange crosses are off the two spots, calibrate again.', 9000); }
      R.showUntil = t + 30000;
      if (R.again) notice('Re-aligning', 'Looking for your marks again...', 12000);
    } else notice('Re-aligning', 'Asking the shared space again...', 12000);
    changed();
  }
  // the shared space asked for again: a new request may join the space the others are in. Its id and pose are
  // waited for as at the start (the old space reports nothing more here)
  function reshared(why) {
    const s = R.session, old = R.shared;
    if (!s || R.begun !== s || !old) return;
    let p = null;
    try { p = Promise.resolve(s.requestReferenceSpace('shared')); } catch (e) { log('shared asked again', { why, e: e.message }); return; }
    p.then(sp => {
      if (R.session !== s || R.shared !== old || !sp) return;
      if (sp !== old) {
        try { if (old.removeEventListener) old.removeEventListener('reset', sharedReset); } catch (e) { /* gone */ }
        R.shared = sp;
        if (sp.addEventListener) quiet(() => sp.addEventListener('reset', sharedReset));
      }
      const t = performance.now();
      // (whether it is this headset's own floor carries over: a space that joined the others jumps away from it)
      Object.assign(R, { sharedId: sharedIdOf(sp), sharedAt: t, sharedAsked: t, hS: null, firstHere: null, lastS: null, stillSince: t, recAt: 0, sharedOK: false });
      log('shared asked again', { why, id: R.sharedId, same: sp === old });
    }, e => log('shared asked again', { why, e: e && e.message }));
  }
  // the shared space, to compare headsets: the same id on each means they share one room
  function sharedLine() {
    if (!R.session || !C.code) return '';
    // the id alone proves little (two headsets had the same id and different spaces), so the browser's version is
    // shown too: the headset with the older one never joined the other's space
    if (R.sharedId) return 'Shared space ' + R.sharedId.slice(0, 8) + (BROWSER ? ' (browser ' + BROWSER + ')' : '') +
      (R.sharedOwn ? ': your own floor (first here, or not joined)' : ': the same on every headset?');
    if (R.shared) return 'Shared space: waiting for its id...';
    return R.sharedNo ? 'No shared space (check the WebXR flag, spatial services)' : 'Shared space: asking...';
  }
  // what the room frame rests on, in a line: the check that tells whether the shared space can be trusted
  function sourceLine() {
    if (!R.session || !C.code || !here()) return '';
    if (R.notJoined) return 'Not in the others\' shared space: restart both headsets, or calibrate both on the same two spots';
    if (!R.sharedAlign && !own()) return 'Shared space switched off here: switch it on, or calibrate';
    if (!own() && R.sharedId && splitHere()) { const Q = val(kSplit(R.sharedId)); return `The shared space puts calibrated headsets here ${Math.round(Q.d * 100)} cm apart: calibrate on the two spots`; }
    if (R.cmp) return `The shared space puts ${whose(R.cmp.by)} marks ${Math.round(R.cmp.d * 100)} cm, ${R.cmp.a}° from yours` + (R.sharedAlign ? '' : ' (not used)');
    if (R.src === 'adopted') { const P = R.sharedId && val(kFrame(R.sharedId)); return P && gradeOf(P) === 'marks' ? `From ${whose(P.by)} marks, through the shared space` : 'From the shared space\'s own origin'; }
    if (own() && R.reenter) return 'Your own marks (looking for their anchors again)';
    const an = R.saved && R.saved.pair ? ` at ${areaName(R.saved.pair)} (${spotLetters(R.saved).join(' and ')})` : '';
    if (own()) return (R.anchors && R.anchorsOK ? `Your own marks${an}, held by ` + (R.anchors.length === 1 ? 'one anchor' : 'two anchors') : R.anchors ? `Your own marks${an} (checking their anchors...)` : `Your own marks${an} (no anchors: calibrate after a recentre)`);
    if (R.src === 'floor') return 'Your floor, as this session began: calibrate to keep the stations in place';
    if (R.src === 'trackers') return trkGone() ? 'From the PC\'s trackers, which have lost this headset for now: held where it was' : 'From the PC\'s trackers: this headset as they see it';
    return '';
  }
  // two Quest 3s on different Quest Browser versions had the same shared space id and never one space (the relay's
  // logs): said on the panel when another headset here runs another version than this one
  function versionNote() {
    if (!BROWSER || !here()) return '';
    for (const [id, P] of C.pres) {
      const m = member(id);
      if (P.bv && P.bv !== BROWSER && m && m.kind !== 'desktop' && m.here) return `Quest Browser ${BROWSER} here, ${P.bv} on ${m.name || 'another headset'}: update both (one shared space needs one version)`;
    }
    return '';
  }
  // no room scan on this headset (scanCheck): the shared space and the saved calibration rest on one
  const scanNote = () => (R.noScan && R.session && here() ? 'No room scan here: run Space Setup, with Physical space features on' : '');
  // how this headset's floor compares with the room's (the marks' height), for the panel
  const fullNote = () => (R.full && own() && R.frame ? 'Anchors not saved (the store is full): a restart asks to calibrate' : '');
  function floorNote() {
    if (R.frame && !own()) {   // from the shared space: the floor this headset had when it took the room, held there
      const y = R.frame.o[1];
      return Math.abs(y) > 0.03 ? `Your floor moved ${Math.round(Math.abs(y) * 100)} cm ${y > 0 ? 'down' : 'up'} since you joined (allowed for)` : '';
    }
    if (!own() || !R.frame || !R.saved) return '';
    const S = R.saved, M = S.pair ? { d: Math.hypot(S.rb[0] - S.ra[0], S.rb[2] - S.ra[2]) } : val('rm'), [a, b] = marksNow(), d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (M && Number.isFinite(M.d) && Math.abs(M.d - d) > SAME) return `Your marks are ${Math.round(Math.abs(M.d - d) * 100)} cm ${d > M.d ? 'further apart' : 'closer'} than ${S.pair ? areaName(S.pair) + '\'s' : 'the room\'s'}: other spots?`;
    const y = R.frame.o[1];
    return Math.abs(y) > 0.03 ? `Your floor is ${Math.round(Math.abs(y) * 100)} cm ${y > 0 ? 'lower' : 'higher'} than the room's (allowed for)` : '';
  }
  function setSharedAlign(on) {
    R.sharedAlign = !!on; log('shared align', { on: R.sharedAlign });
    if (!on && (R.src === 'adopted' || R.src === 'shared')) { R.frame = null; R.src = ''; R.aligned = false; R.wakeHold = 0; }
    R.recAt = 0; R.sharedAt = R.sharedAsked = performance.now(); changed();
  }
  const whose = id => { const m = member(id); return id === C.id ? 'your' : ((m && m.name) || 'someone') + '\'s'; };
  // A fresh shared space for everyone (two presses, like Remove): the room's generation goes up by one, and every
  // page in the room moves to the app's address for it (sg, SG above). Only where the relay serves the page, and only
  // when the new address answers (an older relay does not serve s/<n>/)
  const FR = { until: 0 };
  const freshArmed = () => performance.now() < FR.until;
  const canFresh = () => !!(C.code && C.via === 'relay' && C.served);   // (the relay serves the app at s/<n>/: never peer to peer)
  const roomGen = () => { const G = val('sg'); return G && Number.isInteger(G.n) && G.n >= 0 && G.n < 10000 ? G.n : 0; };
  function freshAsk() {
    if (!canFresh()) return;
    if (!freshArmed()) { FR.until = performance.now() + 3000; setTimeout(changed, 3050); changed(); return; }
    FR.until = 0;
    const n = Math.max(roomGen(), SG) + 1;
    log('fresh space asked', { gen: n });
    publish([['sg', { n, by: C.id, at: Math.round(now()) }]]);
  }
  function spaceMove() {
    // a room with no generation yet (a relay restarted, a room made again from a page that kept no copy): the page
    // stays where it is, and one at a fresh address gives the room its generation, so the others come there too
    const G = val('sg');
    if (!G || !Number.isInteger(G.n)) {
      if (SG && C.code && C.via === 'relay' && C.welcomed && C.genSent !== C.code) { C.genSent = C.code; publish([['sg', { n: SG, by: C.id, at: Math.round(now()) }]]); }
      return;
    }
    const n = roomGen();
    if (!C.code || C.via !== 'relay' || n === SG || C.moving === n) return;
    if (C.served === null) { detect().then(() => spaceMove()); return; }
    if (!C.served) return;
    C.moving = n;
    const to = appRoot() + (n ? 's/' + n + '/' : '') + location.search + location.hash;
    fetch(appRoot() + (n ? 's/' + n + '/' : '') + 'shared.js', { method: 'HEAD', cache: 'no-store' }).then(r => r.ok, () => false).then(ok => {
      log('fresh space', { from: SG, to: n, ok });
      if (!ok || roomGen() !== n || !C.code) { C.moving = null; return; }
      try { sessionStorage.setItem('collabFresh', String(n)); } catch (e) { /* storage blocked */ }
      upload(performance.now(), true);   // the log so far, before the page goes
      setTimeout(() => location.replace(to), 400);
    });
  }
  const FG = { until: 0 };   // Forget calibration takes two presses: the first arms it for 3 s
  const forgetArmed = () => performance.now() < FG.until;
  function forgetAsk() {
    if (forgetArmed()) { FG.until = 0; forgetMarks(); return; }
    FG.until = performance.now() + 3000; setTimeout(changed, 3050); changed();
  }
  // where controller i pointed just before the press: pulling the trigger moves the hand a little
  // (a controller that only just arrived, more than 5 cm away a moment ago, is taken where it is)
  function steady(h) {
    // (the ring newest first: the positions 70 to 260 ms old averaged; none that old but an older one: the last one before
    // the pull, a slow page's few frames)
    const t = performance.now(), b = h.hb, n = h.hn || 0, p = new THREE.Vector3();
    let c = 0, last = -1;
    for (let k = 0; k < n; k++) {
      const j = ((h.hi - 1 - k) & 127) * 4, age = t - b[j];
      if (age < 70) continue;
      if (last < 0) last = j;
      if (age > 260) break;
      p.x += b[j + 1]; p.y += b[j + 2]; p.z += b[j + 3]; c++;
    }
    if (!c && last < 0) return h.o.clone();
    if (!c) p.set(b[last + 1], b[last + 2], b[last + 3]); else p.multiplyScalar(1 / c);
    return p.distanceTo(h.o) > 0.05 ? h.o.clone() : p;
  }
  function mark(i) {
    const h = C.rays.get(i), t = performance.now();
    if (!R.calib || !h || !R.lfOK) return;
    if (t - R.markAt < 600) { log('mark ignored', { why: 'too soon' }); return; }   // a double pull (or a bouncing trigger)
    R.markAt = t;
    const s = steady(h), p = s.clone().applyMatrix4(R.lfi);   // the controller's target-ray origin, in local-floor coordinates
    markAt(p, { moved: r3(s.distanceTo(h.o)) });
  }
  // a mark at p (local-floor coordinates): the controller's tip held on a spot (mark), or a camera's aim at it on the floor
  // raised by FLOOR_TIP, as a tip held on it would be (camera mode: camMark)
  function markAt(p, how) {
    const k = R.calib.k || '', [LA, LB] = lettersOf(k), Ar = k ? areaOf(k) : null;
    log('mark', Object.assign({ step: R.calib.step, p: p.toArray().map(r3), area: k }, how));
    if (k && !Ar) { R.calib = null; setState(R.frame ? R.src : 'calibrate'); notice('Area gone', 'That area was forgotten meanwhile: pick another one and calibrate again.', 9000); return; }
    if (R.calib.step === 'a') { R.calib.a = p; R.calib.step = 'b'; setState('mark-b'); notice(`Spot ${LA} taken`, `Now spot ${LB} on the floor, a metre or more from ${LA} (about 2 m is best): the ring at the tip on it, hold still and pull the trigger.`, 0); return; }
    const a = R.calib.a, dx = p.x - a.x, dz = p.z - a.z, dh = p.y - a.y, dd = Math.hypot(dx, dz);
    if (dd < 0.5) { notice('Spots too close', `Spot ${LB} must be at least 50 cm from spot ${LA} (a metre or more is better). Touch spot ${LB} again.`, 0); return; }
    // both on the floor, so as high as each other: one higher is a tip held off the floor, or a spot that is not on it
    if (Math.abs(dh) > SPOTS_DH) {
      log('mark refused', { why: 'heights', a: r3(a.y), b: r3(p.y), dh: r3(dh), area: k });
      R.calib = { step: 'a', a: null, k }; setState('mark-a');
      notice('Spots at different heights', `Spot ${LB} is ${Math.round(Math.abs(dh) * 100)} cm ${dh > 0 ? 'higher' : 'lower'} than spot ${LA}. Both spots must be on the floor: touch them again, the controller's tip on the floor.`, 0);
      return;
    }
    // an area's crosses as far apart as the area was measured (within SAME): else they are other crosses
    if (Ar && Math.abs(dd - Ar.d) > SAME) {
      log('mark refused', { why: 'spacing', d: r3(dd), want: r3(Ar.d), area: k });
      R.calib = { step: 'a', a: null, k }; setState('mark-a');
      notice('Not this area\'s crosses', `These crosses are ${dd.toFixed(1)} m apart; ${Ar.name}'s ${LA} and ${LB} are ${Ar.d.toFixed(1)} m. Touch ${LA} and ${LB} again, or pick another area.`, 0);
      return;
    }
    R.calib = null;
    // (spots A and B: the same spots as the room's, by the frame this headset had until now? claimFloor keeps their taping
    // time only then, so the areas measured from them stay current)
    const sm = !k && !CAM.on ? spotsSame(a.toArray(), p.toArray()) : null;
    // the old marks' anchors go now: they would pull the new frame back to the old marks. This area's place is made anew
    // (its old anchors deleted); the other places stay (this room's other areas', the other rooms'), and so does an older
    // calibration no room has taken yet
    const was = CAM.on ? null : placeOf(C.code, k);
    if (R.saved && R.saved !== was && PLC.list.includes(R.saved)) releaseAnchors(); else dropAnchors();
    if (was && was !== R.saved && HOST.anchor.drop) for (const u of was.anchors) HOST.anchor.drop(u);
    R.mgen++; R.anchorBusy = false; R.tries = 0; R.retryAt = 0; R.retryFrom = 0; R.reenter = false; R.afterSleep = false; R.switched = null;
    const rid = val('rid');
    // (f: floor spots; n: two anchors, the budget taking the oldest places down to one: placesFit; an area's room points
    // and base copied, so the place survives the area changed meanwhile)
    const P = { code: C.code, pair: k, rid: typeof rid === 'string' ? rid.slice(0, 32) : '', a: a.toArray().map(r3), b: p.toArray().map(r3), at: Math.round(now()), used: Date.now(), anchors: [], n: 2, f: 1 };
    if (Ar) Object.assign(P, { ra: Ar.a.slice(), rb: Ar.b.slice(), base: Object.assign({}, Ar.base), an: Ar.name });
    // (v295, tools/bench/SPEC.md 32.10: a bench room's calibration lives in memory only: no place in the list, no placesFit
    // (which would thin or drop the owner's places and delete their anchors past the cap), nothing stored, no anchor asked)
    const bn = benchIs(C.code);
    if (!CAM.on && !bn) { PLC.list = PLC.list.filter(q => !(q.code === C.code && pairOf(q) === k)); PLC.list.unshift(P); placesFit(P); }   // (a camera keeps no places)
    R.saved = P;
    if (!bn) storeSaved();   // kept once its anchors are made
    // the touch heights over this headset's floor and over the room scan's floor plane, to measure FLOOR_TIP and the
    // headsets' floors from the logs later
    const sf = R.scanFloor;
    log('floor spots', { a: R.saved.a[1], b: R.saved.b[1], dh: r3(dh), scan: sf === null ? null : [r3(a.y - sf), r3(p.y - sf)], tip: FLOOR_TIP, area: k });
    claimFloor(R.saved.a, R.saved.b, sm);
    if (!k && !P.rt && sm !== false && rmT(val('rm'))) P.rt = rmT(val('rm'));   // (not written: the room's spots, as its writer has them)
    if (sm !== null) log('spots same', { same: sm, rt: P.rt || 0 });
    R.mk = mkOf(R.saved.a, R.saved.b, R.saved); R.cmp = null; R.pubAt = 0; R.recAt = 0;
    setFrame(fitFrame(R.saved.a, R.saved.b, R.saved), 'marks', 'Room calibrated', `The orange crosses should sit on the two spots${k ? ' (' + Ar.name + ', ' + LA + ' and ' + LB + ')' : ''}, and the room's floor on the floor. Everyone who calibrates on the same spots sees the stations in the same places.` + (guideOn() ? ` Now check it: Check at ${LA}, in the menu.` : ''));
    R.wantAnchors = bn ? null : true;   // made in the next frame, at the marks as they are then (none in a bench room)
  }
  // (v295, tools/bench/SPEC.md 32.10) the bench's own two spots (a, b: [x, y, z] in local-floor), handed to markAt as a
  // calibration by hand would: only in the bench job's own room while bench mode allows it (HOST.bench.allows), in a
  // headset session here. { already: src } when lined up; { src } once both marks are in; { why } refused (a calibration it
  // started and markAt did not finish is cancelled)
  function benchMarks(a, b) {
    const c = C.code;
    if (!(c && benchIs(c) && BN.code === c && HOST.bench && HOST.bench.allows && HOST.bench.allows(c))) return { why: 'not this bench job\'s room' };
    if (CAM.on) return { why: 'camera mode' };
    if (!R.session) return { why: 'no headset session' };
    if (!here()) return { why: 'not in the room (elsewhere)' };
    if (R.frame && R.aligned) return { already: R.src };
    if (!R.lfOK) return { why: 'no floor pose yet' };
    const ok3 = p => Array.isArray(p) && p.length === 3 && p.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 20);
    if (!ok3(a) || !ok3(b)) return { why: 'spots: three numbers each, under 20 m' };
    if (R.calib) cancel();
    calibrate('');
    if (!R.calib) return { why: 'calibrate did not start (state ' + R.state + ')' };
    markAt(new THREE.Vector3(a[0], a[1], a[2]), { by: 'bench' });
    if (R.calib) markAt(new THREE.Vector3(b[0], b[1], b[2]), { by: 'bench' });
    if (R.calib) { const s = R.state; cancel(); return { why: 'spots refused (' + s + ')' }; }
    return { src: R.src };
  }
  function status() {
    if (!C.code) return '';
    if (!R.session) return kind() === 'desktop' ? '' : 'starting';
    return { waiting: 'asking the headset...', 'shared-wait': 'lining up with the room...', restoring: 'finding last time\'s marks...',
      adopted: 'lined up through the shared space', shared: 'room ready (its origin)', marks: 'lined up from your two spots',
      anchor: 'lined up from your two spots', own: 'elsewhere: the room is round you', calibrate: 'not lined up: calibrate', floor: 'on your floor (this session)',
      trackers: 'lined up by the PC\'s trackers', pcam: 'a preview camera: the room is its own',
      'mark-a': 'touch spot A', 'mark-b': 'touch spot B' }[R.state] || R.state;
  }

