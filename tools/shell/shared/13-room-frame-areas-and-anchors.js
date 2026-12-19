  // =========================================================== the room frame ==
  // HOST.room. The renderer keeps the 'local' reference space; the shell asks the session for 'local-floor'
  // and 'shared' spaces of its own. The room frame (an origin on the floor and a level x axis) is kept in
  // local-floor coordinates and turned into room -> local every frame. Where it comes from, first found first
  // (shared-spaces.md, section 4):
  //  1. this headset's own calibration, which nothing overrides: two tape marks touched with a controller this
  //     session ('marks'), or last time's, found again by the two anchors made at them ('anchor')
  //  2. a frame published for this headset's shared space (Quest Browser's experimental 'shared' reference
  //     space, key rf.<space>): a calibrated headset's, or the first one's in the space ('adopted'), followed
  //     when it moves by more than 3 cm or a degree
  //  3. a shared space nobody has published for: the space's own origin ('shared'), published for the others
  //  4. else calibrate: touch mark A with a controller and pull the trigger, then mark B
  // The shared space only aligns headsets without marks of their own; a calibrated headset just reports how far
  // the shared space puts another headset's marks from its own (R.cmp). Coordinates are never kept without
  // anchors: on the Quest local-floor starts where the headset does, so they would be wrong next time, and a
  // recentre moves it within a session (a calibration without anchors then asks to be done again).
  // People elsewhere (VR, `here` false) and desktops never calibrate: their room is their own floor, facing
  // where they faced when they joined.
  const R = {
    session: null, begun: null, loopFor: null, floor: null, noFloor: false, shared: null, sharedNo: false, sharedId: '', sharedAt: 0, sharedAsked: 0, sharedOK: false,
    frame: null, src: '', state: 'off', aligned: false, calib: null, recAt: 0, pubAt: 0, noticed: '',
    // the marks: this room's place (PLC below: { code, a, b in local-floor, at, used, anchors: their handles, n, f }) and their anchors this session
    saved: null, anchors: null, anchorIds: null, anchorsOK: false, anchorBusy: false, anchorTried: false, anchorSince: 0, wantAnchors: null, anchorP: null,
    mgen: 0,   // the marks' generation: anchors that arrive for older marks (forgotten, replaced) are thrown away
    mk: null,  // the marks in room coordinates, to draw: [height of A, A to B, height of B] (null: none known)
    cmp: null, showUntil: 0, prev: null, sampleAt: 0, oldAnchor: '', markAt: 0,
    hiddenAt: 0, sleptAt: 0, visibleAt: 0, woke: 0, anchorSeen: 0, resetAt: 0,   // the headset off (or the origin moved): the marks are checked again
    sharedPose: false, sharedHead: false, sharedOwn: null,   // the shared space's pose this frame: there, at the head, this headset's own floor
    full: false,   // the store of saved anchors refused their handles: the marks hold for this session only
    // after waking, a frame taken from the shared space holds until the space agrees with it again (wakeOK); its
    // height is kept in the shared space (hS); the space's pose in our floor last moved at stillSince
    wakeHold: 0, wakeLog: 0, hS: null, stillSince: 0, lastS: null, aloneAt: 0, notJoined: false, firstHere: null, firstFor: new Map(), ownId: '', ownFor: new Map(),
    scanAt: 0, scanFrom: 0, scanSeen: false, scanN: -1, noScan: false, scanTold: false, badSince: 0, tries: 0, retryAt: 0, retryFrom: 0,
    scanFloor: null, sfAt: 0,   // the room scan's floor plane over this headset's floor (scanFloorAt; null: none at hand)
    reenter: false, afterSleep: false,
    again: 0, againRel: 0,   // Re-align pressed (when; relay time): the frame is decided again as at the start, the old one kept until then
    reasked: 0,   // the wake (visibleAt) after which the shared space was asked for again
    sleptRel: 0, refresh: 0,   // when this headset went to sleep (relay time); a wake whose frame is still to be written again
    blind: false,   // since waking the floor moved with no transform: the frame held is no better than the space
    qAsk: 0,   // the wake after which the room's frame was asked for (q.frame)
    // aligning from the shared space is on unless switched off on the panel: it lined two Quest 3s up once both ran
    // the same browser (with different versions they were in two spaces under one id, see shared-spaces.md). Not
    // remembered: switched off once, it left one headset unaligned in every room of an evening (the relay's logs)
    sharedAlign: true,
    lf: new THREE.Matrix4(), lfi: new THREE.Matrix4(), ls: new THREE.Matrix4(), fr: new THREE.Matrix4(), m: new THREE.Matrix4(), mi: new THREE.Matrix4(),
    yaw: 0, hr: new THREE.Vector3(), hyaw: 0, headOK: false, lfOK: false,
  };
  put('collabSharedAlign', '');   // (older versions remembered the switch)
  // ------------------------------------------------------------------ places --
  // Places (v130; the owner, 10 November 2026: "Would it be possible to have multiple anchor points like the calibration
  // points are now so that i can do multiple rooms and it aligns itself in each of them with the points?", then, of one
  // shared room per physical room, "ok sounds good, lets start with a and also add an option to only use one anchor per
  // room if possible for a max of 8 rooms"). A place is a calibration made in a room, kept per room code: its marks in
  // local-floor coordinates as calibrated (a, b), when (at, relay time), when it last lined this headset up (used), the
  // handles of its anchors and how many it is made with (n: two, at spot A and spot B, positions only; or one, at spot A,
  // whose turn holds the room's direction: its x axis level towards spot B), its floor spots (f) and the room's own id
  // (rid: a place never joins another room given its code). R.saved is the place of the room joined now (placeTake), so
  // everything a calibration does works as before inside a room; a calibration in a room makes or replaces that room's
  // place, the others stay. Kept as roomFrames { v: 3, one, places } (most recently used first); one: this headset's
  // setting, Anchors per room (one or two), for calibrations from then on. An older roomFrame (one calibration, no room)
  // is kept as a place with no code, taken by the first room this headset lines up in with it (its anchors found there).
  // The browser keeps few saved anchors (Meta documents 8 per site; one Quest 3 refused a 9th): at most 8 in all places
  // together, less one while HOST.anchor keeps a placement of its own (Anchor: on), so 4 rooms with two anchors, 8 (7)
  // with one; a calibration past that drops the places used least recently (their anchors deleted, a notice names them).
  // Where this headset is (placesStep): every place's spot A looked for now and then; standing in another room's place, a
  // headset in no room, or in one it joined by itself, joins that room by itself; one in a room joined by hand is offered
  // it (the menu's Debug tab). A camera keeps no places (it lines up afresh each session: camera mode)
  // Since v131 a place is per area as well (pair: the area's id, '' spots A and B; ra and rb a copy of the area's room
  // points, so a place survives the area changed meanwhile; base the area's base as it was then; yb the turn of B from A
  // in anchor A's own frame, so a place kept by anchor A alone still knows its direction), kept as roomFrames { v: 4,
  // places } (a v3 place is spots A and B's), and the setting Anchors per room went: the anchor budget (placesFit) gives
  // every new place two anchors and takes the oldest places down to one as the budget fills
  const PLC = { list: [], max: 8, here: '', hereArea: null, offer: '', told: '', joined: '', dropped: [], tell: null };
  const nOf = S => (S && S.n === 1 ? 1 : 2);   // (an older calibration says nothing: two)
  const placeKept = S => !!(S && Array.isArray(S.anchors) && S.anchors.length === nOf(S) && S.anchors.every(u => typeof u === 'string' && u));
  const P3 = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
  const pairOf = p => (p && typeof p.pair === 'string' ? p.pair : '');
  // an area's id (areas, below): declared here, since placeOk reads it as the page loads (placesLoad, below); declared
  // with the areas it was read before it existed, and every saved place was dropped (19 December 2026)
  const AREA_ID = /^[a-z0-9]{6,16}$/;
  const placeOk = p => !!(p && typeof p === 'object' && P3(p.a) && P3(p.b) && Array.isArray(p.anchors) && (p.anchors.length === 1 || p.anchors.length === 2) &&
    p.anchors.every(u => typeof u === 'string' && u) && (p.code === '' || /^[A-Z]{3}$/.test(p.code)) &&
    (!pairOf(p) || (AREA_ID.test(p.pair) && P3(p.ra) && P3(p.rb))));
  const placeIn = p => ({ code: p.code, pair: pairOf(p), rid: typeof p.rid === 'string' ? p.rid.slice(0, 32) : '', a: p.a.slice(), b: p.b.slice(), at: +p.at || 0, used: +p.used || +p.at || 0,
    anchors: p.anchors.slice(), n: p.anchors.length, f: p.f ? 1 : undefined,
    // (a v130 place made with one anchor turned it towards B: yb 0; one with two learns it when both are tracked)
    yb: Number.isFinite(p.yb) ? p.yb : p.anchors.length === 1 ? 0 : undefined,
    ra: pairOf(p) ? p.ra.slice() : undefined, rb: pairOf(p) ? p.rb.slice() : undefined, rt: !pairOf(p) && +p.rt > 0 ? +p.rt : undefined,
    base: pairOf(p) && p.base && typeof p.base === 'object' ? { d: +p.base.d || 0, at: +p.base.at || 0 } : undefined, an: typeof p.an === 'string' ? p.an.slice(0, 24) : undefined });
  // read from this headset's storage (as the page loads; and for tests, HOST.room.places({ reload }))
  function placesLoad() {
    PLC.list = [];
    let v3 = false;
    try {
      const S = JSON.parse(get('roomFrames') || 'null');
      v3 = !!(S && S.v === 3);
      if (S && (S.v === 3 || S.v === 4) && Array.isArray(S.places)) {
        const seen = new Set();
        for (const p0 of S.places) {
          const p = S.v === 3 && p0 && typeof p0 === 'object' ? Object.assign({}, p0, { pair: '' }) : p0;   // (a v3 place: spots A and B's)
          const k = p && p.code + '|' + pairOf(p);
          if (placeOk(p) && !(p.code && seen.has(k))) { seen.add(k); PLC.list.push(placeIn(p)); }
        }
      }
      const s = JSON.parse(get('roomFrame') || 'null');
      // only marks with their two anchors are kept (older versions kept coordinates, and one anchor at mark A); an older
      // single calibration becomes a place with no room yet
      if (s && s.v === 2 && Array.isArray(s.a) && Array.isArray(s.b) && Array.isArray(s.anchors) && s.anchors.length === 2 && s.anchors.every(u => typeof u === 'string' && u)) {
        if (!PLC.list.some(p => !p.code) && placeOk(Object.assign({ code: '' }, s))) PLC.list.push(placeIn(Object.assign({ code: '' }, s)));
      } else if (s) R.oldAnchor = (s && typeof s.anchor === 'string' && s.anchor) || '';
    } catch (e) { PLC.list = []; }
    if (R.oldAnchor && HOST.anchor && HOST.anchor.drop) { HOST.anchor.drop(R.oldAnchor); R.oldAnchor = ''; }   // deleted at the next session
    if (get('roomFrame') || v3) storePlaces();   // (an older calibration, kept from now on as a place)
  }
  const placeOf = (code, pair) => PLC.list.find(p => p.code === code && pairOf(p) === (pair || '')) || null;
  // the room's place this headset used last (any area's), as a room is joined
  const placeLast = code => PLC.list.filter(p => p.code === code).sort((p, q) => (q.used || 0) - (p.used || 0))[0] || null;
  // in words: room XYZ, or room XYZ's Lab
  const placeName = q => (q.code ? 'room ' + q.code : 'an older calibration') + (q.pair ? '\'s ' + (q.an || areaName(q.pair)) : '');
  // written whole: the places with all their anchors (a calibration whose anchors are not made yet, or were refused, holds
  // for this session only), most recently used first; the older single calibration's key goes (R1: a bench room's place
  // never: it holds for the session only)
  function storePlaces() {
    PLC.list.sort((p, q) => (q.used || 0) - (p.used || 0));
    const out = CAM.on ? [] : PLC.list.filter(p => placeKept(p) && !benchIs(p.code)).map(p => ({ code: p.code, pair: p.pair || '', rid: p.rid || undefined, a: p.a, b: p.b, at: p.at, used: p.used, anchors: p.anchors,
      n: nOf(p), f: p.f ? 1 : undefined, yb: Number.isFinite(p.yb) ? r4(p.yb) : undefined, ra: p.pair ? p.ra : undefined, rb: p.pair ? p.rb : undefined, rt: !p.pair && p.rt ? p.rt : undefined, base: p.pair ? p.base : undefined, an: p.an || undefined }));
    put('roomFrames', out.length ? J({ v: 4, places: out }) : null);
    put('roomFrame', null);
  }
  // this room's place (R.saved) kept: one given from elsewhere (an older calibration with no room) joins the list
  const storeSaved = () => {
    const S = R.saved;
    if (S && !CAM.on && !PLC.list.includes(S) && !benchIs(S.code)) {   // (v295: a bench room's place never joins the list)
      if (typeof S.code !== 'string') S.code = '';
      if (typeof S.pair !== 'string') S.pair = '';
      PLC.list = PLC.list.filter(p => !(S.code && p.code === S.code && pairOf(p) === S.pair));
      S.n = nOf(S); S.used = S.used || S.at || Date.now();
      PLC.list.push(S);
    }
    storePlaces();
  };
  placesLoad();
  const sharedIdOf = s => (s && (s.UUId || s.uuid || s.UUID)) || '';
  const kFrame = id => 'rf.' + (String(id).replace(/[^\w-]/g, '').slice(0, 64) || 'x');   // the frame published for a shared space
  const kSplit = id => 'rs.' + (String(id).replace(/[^\w-]/g, '').slice(0, 64) || 'x');   // a shared space found split (splitCheck)
  const level = x => { const l = Math.hypot(x[0], x[2]); return l > 1e-6 ? [x[0] / l, 0, x[2] / l] : null; };
  const yawOfX = x => Math.atan2(-x[2], x[0]);   // the x axis (cos a, 0, -sin a) of a turn by a about y
  // The room's floor under the marks (v122, floor spots; the owner, 7 November 2026: "is it possible to make the floor
  // also set by the two points for calibration? ... the floor was off so many times now in various headsets"). The two
  // spots are tape crosses on the floor, touched with the controller's tip on the floor, so a calibration's floor is the
  // floor under its spots: mark A's touch height less FLOOR_TIP, whatever this headset's own (Guardian) floor says, and
  // every headset that calibrates on the spots gets the same floor. Its saved marks say so (f: 1), and the room's key
  // rm says so to the others ({ a: FLOOR_TIP, d, f: 1 }: older devices read a and d as before, so they get the same
  // floor; no FORMAT change). A calibration from before v122 (no f: its spots may be table corners) keeps the old rule:
  // the first calibration in the room says how high mark A stands over the floor (rm), and a headset whose own floor
  // differs stands the room on the marks instead (its frame's origin that far above its floor); other marks (another
  // distance): its own floor. Headsets lined up through the shared space keep their own floor (reconcile)
  const SAME = 0.1;   // marks measured within 10 cm of the same distance apart are the same marks (touched by hand)
  // the height of the controller's target-ray origin (where a mark is taken) over the floor when its tip touches the
  // floor, held pointing down. A guess until measured on a Quest: the headsets' logs say 'floor spots' with the touch
  // heights over their own floor and, with a room scan, over its floor plane
  const FLOOR_TIP = 0.02;
  // floor spots: at most 4 cm apart in height (the tip's height moves with how the controller is tilted; a guess until
  // tuned from the logs: 'mark refused' and 'floor spots' carry dh). How high spot A stands over this headset's own floor
  // is never limited: a headset's floor that is off, by however much, is what floor spots are for (the owner, 7 November
  // 2026, after a Quest whose floor put spot A 92 cm up was refused by v122's first 45 cm limit)
  const SPOTS_DH = 0.04;
  const onFloor = () => !!(R.saved && R.saved.f);   // this headset's marks are floor spots (a calibration since v122)
  const floorUnder = (a, b) => {
    if (onFloor()) return a[1] - FLOOR_TIP;
    const M = val('rm'); return M && Number.isFinite(M.a) && Math.abs(M.d - Math.hypot(b[0] - a[0], b[2] - a[2])) <= SAME ? a[1] - M.a : 0;
  };
  const fromMarks = (a, b) => ({ o: [a[0], floorUnder(a, b), a[2]], x: level([b[0] - a[0], 0, b[2] - a[2]]) });
  const marksMk = (a, b) => { const y = floorUnder(a, b); return [r3(a[1] - y), r3(Math.hypot(b[0] - a[0], b[2] - a[2])), r3(b[1] - y)]; };
  // our marks set the room's floor (key rm). Floor spots: whenever the room has none, its are not on the floor (no f),
  // other spots (another distance) or whoever set them has left; two headsets on the same spots never write it in turn.
  // Older marks (no f): when nobody's do yet, when the room's are our own older ones or other marks, or when whoever set
  // them has left; never over the room's floor spots while whoever set them is here. Asked when a calibration is made or
  // found again, and twice a second while the room's floor is missing, its writer gone, or (floor spots) not on the floor
  // (t, v131: when spots A and B were taped, kept by a write for the same spots, so the areas measured from them stay
  // current; another pair of spots makes them stale: areaStale. Which spots are the same is never told by their distance
  // alone (2 m apart is what everyone tapes): m, from a calibration by hand (markAt), says whether the new touches are
  // where the frame this headset had before puts the room's spots (true), elsewhere (false), or nobody knows (null: no
  // such frame); without it (its anchors found again, the twice-a-second claim) the place's own rt says which taping its
  // spots are. rt: the t the place's spots belong to, kept with the place)
  const rmT = M => (M ? +M.t || +M.at || 0 : 0);
  function claimFloor(a, b, m) {
    if (CAM.on) return;   // (a camera's spots are the room's own: it writes nothing, camera mode)
    if (R.saved && R.saved.pair) return;   // (lined up by another area's spots: only spots A and B are the room's floor)
    const M = val('rm'), d = Math.hypot(b[0] - a[0], b[2] - a[2]), ok = !!(M && Number.isFinite(M.a) && Number.isFinite(M.d)), same = ok && Math.abs(M.d - d) <= SAME;
    const here = ok && (M.by === C.id || member(M.by)), at = Math.round(now()), tM = ok ? rmT(M) : 0;
    if (m === undefined) m = R.saved && R.saved.rt ? (R.saved.rt === tM ? true : R.saved.rt) : 'old';
    // the taping time to write: the room's for the same spots; the place's own when it is another taping (its spots back
    // as the room's); a new one for other spots, or the same distance from another headset nobody can tell apart; a place
    // from before rt (lane builds of v131): as before, by the distance
    const t = m === true ? (same && tM ? tM : at) : typeof m === 'number' ? m : m === 'old' ? (same && tM ? tM : at) : m === null && same && tM && M.by === C.id ? tM : at;
    if (onFloor()) {
      if (ok && M.f && same && here && m !== false) return;   // (other spots taped at the same distance: written, though its writer is here)
      const tw = M && M.f || typeof m === 'number' ? t : at;
      publish([['rm', { a: FLOOR_TIP, d: r3(d), f: 1, t: tw, by: C.id, at }]]);
      if (R.saved && R.saved.rt !== tw) { R.saved.rt = tw; if (placeKept(R.saved)) storePlaces(); }   // (its spots are this taping now)
      log('floor claimed', { a: FLOOR_TIP, d: r3(d), f: 1, was: M ? M.by : '', same: m === true ? 1 : m === false ? 0 : null, kept: !!tM && tw === tM });
      return;
    }
    if (ok && M.f && here) return;
    if (same && M.by !== C.id && member(M.by) && m !== false) return;
    publish([['rm', { a: r3(a[1]), d: r3(d), t, by: C.id, at }]]);
    log('floor claimed', { a: r3(a[1]), d: r3(d), was: M ? M.by : '' });
  }
  // a calibration by hand on spots A and B (markAt): are the touches a and b (local-floor) where the frame this headset
  // had before puts the room's spots (within AREA.near along the floor)? null: no frame to tell by (not lined up, or
  // lined up by nothing that rests on the room's spots), or the room has no spots yet
  function spotsSame(a, b) {
    const M = val('rm');
    if (!validFloor() || !R.aligned || !R.frame || !R.frame.x) return null;
    if (!(own() || byMarks() || R.src === 'trackers')) return null;
    const F = R.frame, x = F.x, at = p => { const dx = p[0] - F.o[0], dz = p[2] - F.o[2]; return [dx * x[0] + dz * x[2], -dx * x[2] + dz * x[0]]; };
    const A = at(a), B = at(b);
    return Math.hypot(A[0], A[1]) <= AREA.near && Math.hypot(B[0] - M.d, B[1]) <= AREA.near;
  }
  const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const own = () => R.src === 'marks' || R.src === 'anchor';
  // ---------------------------------------------------------------- areas --
  // Areas (v131; the owner, 10 November 2026, after trying v130's places: "i think i would prefer one room that can have
  // multiple anchors so that people stay in the same one and there are just multiple spots where things can line up
  // again"; tape crosses in every area, measured once and shared by every headset). One shared room, one room frame, and
  // more than one pair of tape crosses on its floor: spots A and B (the room's key rm, the room's origin and floor, as
  // ever) and, per extra area, a key of its own rp.<id> = { name, n, a, b, d, base: { d, at }, by, at }: n the area's
  // number (its letters: 2 is C and D, 3 E and F...; the lowest free), a and b the two crosses as a headset lined up with
  // the room took them, in room coordinates: where the controller's target-ray origin was held still with its tip on each
  // cross (so their y is the touch height over the room's floor: the area's floor, as the room has it, plus FLOOR_TIP),
  // d how far apart they are along the floor, base rm's d and taping time (t, else at) when they were measured: spots A
  // and B taped again since make the area stale (areaStale: measure it again). Forgotten by a tombstone { gone: true, by,
  // at } (the relay deletes only st.* and pose.*). At most AREA.max areas in all (spots A and B among them). A headset
  // calibrates on any area's crosses (its touches fitted to the area's room points: fitFrame) and keeps a place per area
  // (places, below), so walking from one area to another it lines up again from the crosses there without leaving the room
  const AREA = { max: 8, near: 0.3 };
  // adding an area (areaAdd): on { step 'a', 'b' or 'replace', name, a and la (the first cross in room and local-floor
  // coordinates), b, lb, k: the area it would replace }; want: a place whose anchors are made in the next frame (update);
  // side: those anchors, measured for its yb and let go. AF: Forget area armed (two presses)
  const AD = { on: null, want: null, side: null };
  const AF = { id: '', until: 0 };
  const kArea = id => 'rp.' + id;
  const areaLetters = n => [String.fromCharCode(63 + 2 * n), String.fromCharCode(64 + 2 * n)];   // (1: A B, 2: C D, ...)
  // spots A and B's taping (the room's key rm): what an area measured against them remembers
  const rmBase = () => { if (!validFloor()) return { d: 0, at: 0 }; const M = val('rm'); return { d: r3(M.d), at: +M.t || +M.at || 0 }; };
  function areaIn(id, v) {
    if (!AREA_ID.test(id) || !v || typeof v !== 'object' || v.gone || !P3(v.a) || !P3(v.b) || !Number.isInteger(v.n) || v.n < 2 || v.n > AREA.max) return null;
    const d = Math.hypot(v.b[0] - v.a[0], v.b[2] - v.a[2]);
    if (!(d >= 0.5)) return null;
    const B = v.base && typeof v.base === 'object' ? { d: +v.base.d || 0, at: +v.base.at || 0 } : { d: 0, at: 0 };
    return { id, n: v.n, name: typeof v.name === 'string' && v.name.trim() ? v.name.trim().slice(0, 24) : 'Area ' + v.n, a: v.a.slice(), b: v.b.slice(), d,
      base: B, by: typeof v.by === 'string' ? v.by : '', at: +v.at || 0, L: areaLetters(v.n) };
  }
  // the room's areas (spots A and B not among them), by their numbers; an area's own number taken twice (two headsets adding
  // one at once): the earlier keeps it, the later shows the next free letters until it is written again
  // (memoized on the room's keys, v137: it walked every key several times a frame; AREAS.rev moves on when an rp.* key or the
  // whole map changes: onSet, the welcome)
  const AREAS = { rev: 0, m: null, at: -1, n: -1, list: null };
  function areaList() {
    if (AREAS.list && AREAS.m === C.keys && AREAS.at === AREAS.rev && AREAS.n === C.keys.size) return AREAS.list;
    const out = areaListMake();
    AREAS.list = out; AREAS.m = C.keys; AREAS.at = AREAS.rev; AREAS.n = C.keys.size;
    return out;
  }
  function areaListMake() {
    const out = [];
    for (const [k, e] of C.keys) if (k.startsWith('rp.')) { const A = areaIn(k.slice(3), e && e.v); if (A) out.push(A); }
    out.sort((a, b) => a.n - b.n || a.at - b.at || (a.id < b.id ? -1 : 1));
    for (let i = 1; i < out.length; i++) if (out[i].n <= out[i - 1].n) { out[i].n = out[i - 1].n + 1; out[i].L = areaLetters(out[i].n); }
    return out.filter(A => A.n <= AREA.max);
  }
  const areaOf = id => (id ? areaList().find(A => A.id === id) || null : null);
  const areaGone = id => { const v = val(kArea(id)); return !!(v && v.gone); };
  // (judged only while the room's rm is known: a room come back empty after a relay restart, or joined before its rm
  // arrives, makes nothing stale)
  const areaStale = A => !!(A && A.base) && validFloor() && (A.base.at || 0) !== rmBase().at;   // (spots A and B themselves: never)
  // spots A and B as an area of the list (n 1, id ''): their room points from rm (B as high as A), null while the room
  // has none
  function area1() {
    if (!validFloor()) return null;
    const M = val('rm');
    return { id: '', n: 1, name: 'Area 1', a: [0, M.a, 0], b: [M.d, M.a, 0], d: M.d, base: null, by: M.by || '', at: +M.at || 0, L: areaLetters(1) };
  }
  // (kept while the room's list and its spots A and B, the rm value, are the same objects)
  const AA = { l: null, m: null, out: null };
  const areasAll = () => {
    const l = areaList(), M = validFloor() ? val('rm') : null;
    if (AA.out && AA.l === l && AA.m === M) return AA.out;
    const A1 = area1();
    AA.l = l; AA.m = M; AA.out = (A1 ? [A1] : []).concat(l);
    return AA.out;
  };
  const lettersOf = k => (k ? (areaOf(k) || { L: ['?', '?'] }).L : ['A', 'B']);
  const spotLetters = S => lettersOf(pairOf(S));
  const areaName = id => { if (!id) return 'Area 1'; const A = areaOf(id); return A ? A.name : 'an area forgotten'; };
  // spots as this headset draws and checks them: { k (the area's id, '' spots A and B), A, B } in room coordinates
  const mkA = (k, A, B) => ({ k: k || '', A: A.slice(), B: B.slice() });
  const mk1 = m => (m ? mkA('', [0, m[0], 0], [m[1], m[2], 0]) : null);   // (from [height of A, A to B, height of B])
  const mk3 = M => (M && !M.k ? [M.A[1], r3(Math.hypot(M.B[0] - M.A[0], M.B[2] - M.A[2])), M.B[1]] : null);
  // published with a frame for the shared space (m): spots A and B as before ([hA, d, hB]), an area's as { k, a, b }
  function mkIn(m) {
    if (Array.isArray(m) && m.length === 3 && m.every(Number.isFinite)) return mk1(m);
    if (m && typeof m === 'object' && typeof m.k === 'string' && AREA_ID.test(m.k) && P3(m.a) && P3(m.b)) return mkA(m.k, m.a, m.b);
    return null;
  }
  const mkOut = M => (!M ? null : M.k ? { k: M.k, a: M.A.map(r3), b: M.B.map(r3) } : mk3(M));
  // the spots a calibration at a and b (local-floor) puts in the room: spots A and B where its own frame puts them, an
  // area's where the room has them (its place's copy, S.ra and S.rb)
  const mkOf = (a, b, S) => (S && S.pair ? mkA(S.pair, S.ra, S.rb) : mk1(marksMk(a, b)));
  // the room's frame (in local-floor) from two crosses touched at a and b: spots A and B's as ever (fromMarks); an area's
  // fitted to its room points RA and RB: turned about the vertical so that A -> B lies along the touches, its origin where
  // that puts the room's when RA is at a, the room's floor that far under a as RA is over it (both touch heights, so
  // FLOOR_TIP cancels: this headset's floor at the area does not count, as with floor spots)
  function fitFrame(a, b, S) {
    if (!S || !S.pair) return fromMarks(a, b);
    const RA = S.ra, RB = S.rb, xl = level([b[0] - a[0], 0, b[2] - a[2]]), xr = level([RB[0] - RA[0], 0, RB[2] - RA[2]]);
    if (!xl || !xr) return { o: a.slice(), x: null };
    const th = yawOfX(xl) - yawOfX(xr), c = Math.cos(th), s = Math.sin(th);
    return { o: [a[0] - (c * RA[0] + s * RA[2]), a[1] - RA[1], a[2] - (-s * RA[0] + c * RA[2])], x: [c, 0, -s] };
  }
  // how far apart two frames are: [metres between the origins, radians between the x axes]
  function apart(F, G) {
    let a = Math.abs(yawOfX(F.x) - yawOfX(G.x)) % (2 * Math.PI);
    if (a > Math.PI) a = 2 * Math.PI - a;
    return [Math.hypot(F.o[0] - G.o[0], F.o[2] - G.o[2]), a];
  }
  // floor <- room, from the frame's origin and x axis (y up, z = x cross y)
  function basis(fr, out) {
    const x = _v.fromArray(fr.x), z = _v2.crossVectors(x, _Y);
    return out.makeBasis(x, _Y, z).setPosition(fr.o[0], fr.o[1], fr.o[2]);
  }
  function setState(s) { if (R.state !== s) { R.state = s; log('align', { state: s }); changed(); } }
  function setFrame(fr, src, title, text) {
    const x = fr && fr.x && level(fr.x);
    if (!x) return;
    const was = R.src, old = R.frame;
    if (src !== was) R.wakeHold = 0;
    if (src === 'marks' || src === 'anchor') { R.aloneAt = 0; R.notJoined = false; }
    R.frame = { o: [fr.o[0], Number.isFinite(fr.o[1]) ? fr.o[1] : 0, fr.o[2]], x };
    // a check (Touch the spot) stands for the frame it was made in: another source, or one moved by 5 cm or 2 degrees, needs a new one
    // (and the session's check that stood with it, GD.ok: the guide's flow asks again when the room gets its spots)
    const [fd, fa] = old ? apart(old, R.frame) : [1, 0], moved = src !== was || fd > 0.05 || fa > 0.035 || (!!old && Math.abs(old.o[1] - R.frame.o[1]) > 0.05);
    if ((CK.res || CK.mine || GD.ok || GD.red) && moved) { CK.res = null; CK.mine = null; GD.ok = null; GD.red = null; log('check cleared', { src }); }
    // the check by eye: the room jumped here, or comes from elsewhere now (not the first frame, which the startup flow asks
    // about, nor spots just touched by hand: they are where the tip was)
    if (old && moved && src !== 'marks') eyeWant('frame');
    R.src = src;
    setState(src);
    log('frame', { src, o: R.frame.o.map(r3), x: x.map(r3) });
    if (title) { notice(title, text); R.showUntil = performance.now() + 30000; }   // the marks show for a while
    if (src !== was) changed();
  }
  // the session's spaces: asked when a headset session runs in a room
  function begin() {
    const s = R.session;
    if (!s || !C.code || R.begun === s) return;
    // spaces asked for by an earlier join (leave and join again in one session) stop reporting here
    try { if (R.floor && R.floor.removeEventListener) R.floor.removeEventListener('reset', floorReset); } catch (e) { /* gone */ }
    try { if (R.shared && R.shared.removeEventListener) R.shared.removeEventListener('reset', sharedReset); } catch (e) { /* gone */ }
    letGo();
    Object.assign(R, { begun: s, floor: null, noFloor: false, shared: null, sharedNo: false, sharedId: '', sharedAt: 0, sharedAsked: performance.now(), sharedOK: false,
      sharedPose: false, sharedHead: false, sharedOwn: null, ownId: '', ownFor: new Map(), visibleAt: 0, wakeHold: 0, hS: null, stillSince: 0, lastS: null, aloneAt: 0, notJoined: false, firstHere: null, firstFor: new Map(), again: 0,
      frame: null, src: '', aligned: false, calib: null, anchorBusy: false, anchorTried: false, wantAnchors: null, noticed: '', mgen: R.mgen + 1,
      mk: null, cmp: null, prev: null, pubAt: 0, recAt: 0, full: false,
      scanAt: 0, scanFrom: performance.now(), scanSeen: false, scanFloor: null, sfAt: 0, scanN: -1, noScan: false, scanTold: false, badSince: 0, tries: 0, retryAt: 0, retryFrom: 0,
      reenter: false, afterSleep: false });
    if (R.oldAnchor && HOST.anchor.drop) { HOST.anchor.drop(R.oldAnchor); R.oldAnchor = ''; }   // an older version's anchor
    trkFresh();   // (the PC's trackers: nothing of a session before)
    setState('waiting');
    const feats = s.enabledFeatures ? [...s.enabledFeatures] : null;
    let kept = null;
    try { kept = s.persistentAnchors ? [...s.persistentAnchors].length : null; } catch (e) { /* not here */ }
    log('session', { mode: HOST.mode, features: feats, format: FORMAT, ua: navigator.userAgent, browser: BROWSER, page: location.origin + location.pathname, search: location.search, sg: SG, persisted: kept });
    if (FRESH.xr) { FRESH.xr = false; notice('A fresh shared space', FRESH_TEXT, 12000); }   // the first headset makes it, the others join
    if (HOST.anchor.tidied) HOST.anchor.tidied().then(rep => { if (rep && R.session === s) log('anchors tidied', rep); }, () => {});
    const ask = type => new Promise((res, rej) => { try { Promise.resolve(s.requestReferenceSpace(type)).then(res, rej); } catch (e) { rej(e); } });
    ask('local-floor').then(sp => {
      if (R.session !== s) return;
      R.floor = sp;
      if (sp && sp.addEventListener) quiet(() => sp.addEventListener('reset', floorReset));
      log('space', { type: 'local-floor' });
    }, e => { if (R.session !== s) return; R.noFloor = true; log('space refused', { type: 'local-floor', e: e && e.message }); });
    if (!feats || feats.includes('shared')) ask('shared').then(sp => {
      if (R.session !== s || !sp) return;
      R.shared = sp;
      if (sp.addEventListener) quiet(() => sp.addEventListener('reset', sharedReset));
      R.sharedId = sharedIdOf(sp); if (R.sharedId) R.sharedAt = performance.now();
      let props = [];
      try { props = Object.getOwnPropertyNames(Object.getPrototypeOf(sp)).concat(Object.keys(sp)); } catch (e) { /* host object */ }
      log('space', { type: 'shared', id: R.sharedId, props });
    }, e => { if (R.session === s) R.sharedNo = true; log('space refused', { type: 'shared', e: e && e.message }); });
    else { R.sharedNo = true; log('space', { type: 'shared', granted: false }); }
  }
  function floorReset(ev) {
    const sp = ev && (ev.referenceSpace || ev.target);
    if (sp && sp !== R.floor) return;   // an older space of ours
    const tr = ev && ev.transform;
    flightRecentred('reset');
    eyeWant('reset');
    // without a transform the origin may have moved (a recentre): anchors and the shared space put things right,
    // a calibration without anchors is asked again
    if (!tr) {
      log('reset', { space: 'local-floor', transform: false });
      if (R.wakeHold) R.blind = true;   // after waking: the frame held is no better than the space now (wakeOK)
      originMoved('reset'); return;
    }
    // Quest Browser's transform carries points from the old coordinates into the new ones (not the other way, as
    // the spec reads: its inverse turned the room the wrong way when a headset woke, -126 instead of +126 degrees,
    // measured against a calibration on the same tape right after), and its height is the head's change, not the
    // floor's: only its turn about the vertical and its move along the floor count
    const e = new THREE.Matrix4().fromArray(tr.matrix).elements, yaw = Math.atan2(-e[2], e[0]);
    _m.makeRotationY(yaw).setPosition(e[12], 0, e[14]);
    log('reset', { space: 'local-floor', transform: true, p: [e[12], e[13], e[14]].map(r3), yaw: r3(yaw) });
    const move = fr => { const o = _v.fromArray(fr.o).applyMatrix4(_m), x = _v2.fromArray(fr.x).transformDirection(_m).toArray(); fr.o = [o.x, fr.o[1], o.z]; fr.x = level(x) || fr.x; };
    if (R.frame) move(R.frame);
    const lev = a => { const p = _v.set(a[0], 0, a[2]).applyMatrix4(_m); return [r3(p.x), a[1], r3(p.z)]; };
    if (R.saved) for (const k of ['a', 'b']) R.saved[k] = lev(R.saved[k]);
    if (R.calib && R.calib.a) R.calib.a.fromArray(lev(R.calib.a.toArray()));
    // (moving with the sticks, a headset elsewhere: the travel moves with the room's frame, so you stay where you were in it.
    // The travel is in three.js's space, the transform in local-floor's: the same move there is R.lf T R.lf^-1)
    if (HOST.xr && typeof HOST.xr.travelShift === 'function') {
      const t = _mr.multiplyMatrices(R.lf, _m).multiply(R.lfi).elements;
      HOST.xr.travelShift(Math.atan2(-t[2], t[0]), t[12], t[14]);
    }
    R.prev = null; R.resetAt = performance.now(); ONE.w = [];   // (one anchor's turns read in the old coordinates go)
    trkFresh();   // (the PC's trackers: the head's history in the old coordinates goes; the frame, moved above, holds until it is worked out again)
  }
  function sharedReset(ev) {
    const id = sharedIdOf(R.shared);
    log('reset', { space: 'shared', id, transform: !!(ev && ev.transform) });
    if (id !== R.sharedId) { R.sharedId = id; R.sharedAt = performance.now(); R.recAt = 0; R.hS = null; R.firstHere = null; }
  }
  // the head seems to jump when the origin moves without a word (a recentre: Quest Browser fires no reset then). Your
  // real head: a stick's move or a 30 degree flick (moving with the sticks, a headset elsewhere) is no jump
  function originCheck(t) {
    realHead(_hv, _hq);
    const p = _hv.applyMatrix4(R.lfi).toArray(), q = _q.setFromRotationMatrix(_m.extractRotation(R.lfi)).multiply(_hq).toArray();
    const P = R.prev;
    R.prev = { p, q, t };
    if (!P || !P.q || t <= P.t || t - P.t > 250) return;
    const a = 2 * Math.acos(Math.min(1, Math.abs(q[0] * P.q[0] + q[1] * P.q[1] + q[2] * P.q[2] + q[3] * P.q[3]))), dt = (t - P.t) / 1000;
    if (dist3(p, P.p) / dt > 6 || a / dt > 20) originMoved('jump');   // 6 m/s, or 1150 degrees a second
  }
  // (the VR goggles, flight.js, v198: their seat is in the old coordinates, so a move of the origin takes them off)
  function flightRecentred(why) { try { if (HOST.flight && HOST.flight.recentred) HOST.flight.recentred(why); } catch (e) { /* none */ } }
  function originMoved(why) {
    log('origin moved', { why, src: R.src, anchors: !!(R.anchors && R.anchorsOK) });
    flightRecentred(why);
    R.recAt = 0; R.cmp = null;
    if (R.calib) {   // a mark taken before the move is somewhere else now
      R.calib = null; NOTE.until = 0; setState(R.frame ? R.src : 'calibrate');
      notice('Calibrate again', 'The headset moved its origin while you were calibrating: touch spot A and spot B again.', 9000);
    }
    if (own() && R.anchors && R.anchorsOK && !R.woke) R.woke = performance.now();   // the anchors must answer again
    if (own() && !(R.anchors && R.anchorsOK)) {
      // marks with saved anchors stay: a new AR session finds them again at once (after standby two Quest 3s did not
      // find them within the session for ten minutes, and did on entering AR again), so that is what is asked
      if (savedHandles()) {
        if (!R.anchors && !R.anchorBusy && !R.retryAt) { R.anchorTried = false; R.retryFrom = 0; }   // looked for again now (unless tries are under way), then on the retries' schedule
        lostMarks(why); return;
      }
      R.frame = null; R.src = ''; R.aligned = false; R.mk = null; R.noticed = 'calibrate';
      setState('calibrate');
      notice('Calibrate again', 'The headset moved its origin (a recentre?) and has no anchors to find the spots by: touch spot A and spot B again.', 9000);
    }
  }
  const savedHandles = () => placeKept(R.saved);
  // this headset's marks are not found in this session (after standby, or the origin moved with no anchors to
  // follow): the frame held so far stays, the orange crosses show, the check by eye asks, and the anchors are looked for
  // again on the retries' schedule (restore, retryDue). Until v124 a notice asked to leave AR and enter it again; the
  // owner, 8 November 2026: "The leave ar message after standby or resume can go away, alignment nearly always good and
  // has a check now too". R.reenter stays as a flag (the log, the Debug tab's line), never "not lined up"
  function lostMarks(why) {
    R.showUntil = performance.now() + 30000;
    if (R.reenter) return;
    R.reenter = true; log('marks lost', { why });
    eyeWant('lost');
    changed();
  }
  // floor <- shared, this frame (only inside the frame callback). This reading of getPose is right: it keeps a
  // headset's own marks in one place in the shared space across its resets, to 2 cm (the inverse, as Quest's
  // reset transforms need, is out by 80 cm there)
  function floorFromShared(out) { return out.multiplyMatrices(R.lfi, R.ls); }
  // a shared space that is exactly this headset's own floor: the default one before the real one is found, or this
  // headset was the first in it (its origin is the space's, by design). In the relay logs one of two Quest 3s (the
  // older browser) had that every session, under the same id as the other, whose space was 1 to 2.6 m and 19 to 84
  // degrees away: it had not joined
  // Also when the space last moved in this headset's floor (more than 2 cm or half a degree): after waking, one that
  // holds still is trusted again
  const _mo = new THREE.Matrix4();
  function ownFloorCheck(t) {
    // (along the floor only: a floor estimated again after waking, 12 to 17 cm, must not make a space this headset's
    // own floor look like the others')
    // Once this headset's own floor, a space stays so while within 15 cm and 2 degrees: such a space drifted up to 8 cm
    // (its turn under half a degree) in the relay's logs, and a judgement flapping at 2 cm took the room through it.
    // Judged afresh for an id not seen in this session (the default space gives way to the real one, which may be
    // the others'), and as it was for an id seen before (the id may flick to a default space and back)
    if (R.sharedId && R.sharedId !== R.ownId) { R.sharedOwn = R.ownFor.has(R.sharedId) ? R.ownFor.get(R.sharedId) : null; R.ownId = R.sharedId; }
    const e = floorFromShared(_mo).elements, y = Math.atan2(-e[2], e[0]), d = Math.hypot(e[12], e[14]);
    const mine = R.sharedOwn ? d < 0.15 && Math.abs(y) < 0.035 : d < 0.02 && Math.abs(y) < 0.026;
    if (mine !== R.sharedOwn) { R.sharedOwn = mine; log('shared own floor', { own: mine }); changed(); }
    if (R.sharedId) R.ownFor.set(R.sharedId, mine);
    const L = R.lastS;
    let a = L ? Math.abs(y - L[3]) % (2 * Math.PI) : 0;
    if (a > Math.PI) a = 2 * Math.PI - a;
    // (along the floor only: a floor estimated again moves it up or down, and that is allowed for)
    if (!L || Math.hypot(e[12] - L[0], e[14] - L[2]) > 0.02 || a > 0.0087) { R.lastS = [e[12], e[13], e[14], y]; R.stillSince = t; }
  }
  // A headset with no scan of the room (Space Setup not run, or Physical space features off in the developer
  // settings): the shared space and the anchors rest on that scan. Two Quest 3s running with it off were in two
  // shared spaces 2.6 m apart under one id. Told by the detected planes and meshes: none 20 s into a session, and none
  // since (only when the session has those features; otherwise this headset cannot tell)
  function scanCheck(f, t) {
    if (t - R.scanAt < 1000) return;
    R.scanAt = t;
    if (R.noScan && !R.scanTold && C.code && here()) { R.scanTold = true; notice('No room scan', 'This headset has no scan of the room, and the shared space and the saved calibration need one. Run Space Setup in the headset\'s settings, and leave Physical space features on (developer settings).', 12000); }
    if (R.scanSeen) return;
    const feats = R.session && R.session.enabledFeatures ? [...R.session.enabledFeatures] : [];
    if (!feats.includes('plane-detection') && !feats.includes('mesh-detection')) return;
    let n = 0;
    try { if (f.detectedPlanes) n += f.detectedPlanes.size || 0; } catch (e) { /* not now */ }
    try { if (f.detectedMeshes) n += f.detectedMeshes.size || 0; } catch (e) { /* not now */ }
    R.scanN = n;
    if (n) R.scanSeen = true;
    const none = !n && t - R.scanFrom > 20000;
    if (none !== R.noScan) { R.noScan = none; R.scanAt = 0; log('room scan', { found: n, none }); changed(); }
  }
  // the room scan's floor (the lowest plane labelled floor) in this headset's floor's coordinates, read every 2 s while the
  // session has plane detection: logged with floor spots (null: none)
  function scanFloorAt(f, t) {
    if (t - R.sfAt < 2000) return;
    R.sfAt = t;
    const feats = R.session && R.session.enabledFeatures ? [...R.session.enabledFeatures] : [];
    if (!R.floor || !feats.includes('plane-detection')) { R.scanFloor = null; return; }
    let y = null;
    try {
      for (const pl of f.detectedPlanes || []) {
        if (!pl || pl.semanticLabel !== 'floor' || !pl.planeSpace) continue;
        const P = f.getPose(pl.planeSpace, R.floor), py = P && P.transform.position.y;
        if (Number.isFinite(py) && (y === null || py < y)) y = py;
      }
    } catch (e) { /* not now */ }
    R.scanFloor = y;
  }
  const sharedY = () => floorFromShared(_mo).elements[13];   // the space's origin over this headset's floor (both level)
  // a frame given in shared coordinates, in ours (floor)
  function fromShared(P) {
    const M = floorFromShared(new THREE.Matrix4());
    return { o: new THREE.Vector3().fromArray(P.o).applyMatrix4(M).toArray(), x: new THREE.Vector3().fromArray(P.x).transformDirection(M).toArray() };
  }
  function toShared(fr) {
    const M = floorFromShared(new THREE.Matrix4()).invert();
    return { o: new THREE.Vector3().fromArray(fr.o).applyMatrix4(M).toArray().map(r3), x: new THREE.Vector3().fromArray(fr.x).transformDirection(M).toArray().map(r3) };
  }
  // our frame for our shared space: g 'marks' (a calibration, at: when) or 'shared' (the space's own origin)
  // nothing is published or compared through the shared space within 20 s of waking (its pose was the head's then)
  const settled = () => !R.visibleAt || performance.now() - R.visibleAt > 20000;
  // nor through a space that is just this headset's own floor while the others are in one under its id (not joined:
  // the others would take this headset's frame through their real space)
  const notInIt = () => !!(R.sharedOwn && R.firstHere === false && (validFrame(val(kFrame(R.sharedId))) || alignedHere()));
  // two calibrated headsets here found that this space id puts their tape marks apart: two spaces under one id
  // (2.6 m and 11 degrees on two Quest 3s with Quest Browser 152, neither space its headset's own floor). Nothing is
  // taken through it while both of them are in the room and one of them still finds it so (written again every minute;
  // older than 3 minutes, it lapses: a page reloaded is a new member, and a new session may be in one space)
  function splitHere() {
    const Q = R.sharedId ? val(kSplit(R.sharedId)) : null;
    return !!(Q && Q.bad === true && Q.uuid === R.sharedId && Number.isFinite(Q.d) && member(Q.by) && member(Q.with) && now() - (+Q.at || 0) < 180000);
  }
  // another headset here aligned through a shared space with this headset's id (it took the room from the space,
  // or is its origin), from its presence. In the relay's logs a Quest that left AR and entered it again got its
  // space back under the same id but as its own floor, while the other headset's stayed where it was: two spaces.
  // Its own frame from before, taken through the new one, put the room somewhere else for it alone
  function alignedHere() {
    if (!R.sharedId) return false;
    const t = performance.now();
    for (const [id, P] of C.pres) {
      const m = member(id);
      if (m && m.here && m.kind !== 'desktop' && t - P.at < 3000 && P.sp === R.sharedId && (P.al === 'adopted' || P.al === 'shared')) return true;
    }
    return false;
  }
  // was this headset the first in its space? Decided once its id is known and the room's keys are in: not when
  // someone here had already published for that id, or is aligned through it (null: not decided yet)
  // (a frame from someone who has left counts as nobody's: last time's, from a page since reloaded. Counting other
  // headsets in the room instead stopped alignment when a headset that joined the room later was first in the space)
  // Decided once a session per id: asked again (Re-align, the space asked for again after waking, the id flicking to
  // a default space and back) it stays as it was, since the first headset's space is its own floor too and the
  // others are aligned through it by then
  function firstCheck(t) {
    if (R.firstHere !== null || !R.sharedId || !C.welcomed || !(C.ws && C.ws.readyState === 1 && t - C.openAt > 1000)) return;
    if (R.firstFor.has(R.sharedId)) { R.firstHere = R.firstFor.get(R.sharedId); return; }
    const Q = val(kFrame(R.sharedId)), al = alignedHere();
    R.firstHere = !((validFrame(Q) && Q.by !== C.id && member(Q.by)) || al);
    R.firstFor.set(R.sharedId, R.firstHere);
    log('shared first', { first: R.firstHere, id: R.sharedId, aligned: al });
  }
  // someone pressed Re-align: if this headset wrote the room's frame for that space, it writes it again as it is now
  // (even through a space that is just its own floor: asked for), so the other takes the room as this headset shows it
  function asked(v, by) {
    if (!v || v.id !== R.sharedId || !R.frame || !here() || C.local) return;
    const P = val(kFrame(R.sharedId));
    if (!validFrame(P) || P.by !== C.id) return;
    const can = R.sharedOK && settled() && !notInIt();
    log('frame asked', { by, hold: !!R.wakeHold, can });
    if (!can) return;   // (not now: right after waking, say; the hold stays, and the asker takes what there is)
    R.wakeHold = 0; R.pubAt = 0; R.refresh = 0;
    publishFrame(gradeOf(P), P.g === 'marks' ? P.at : 0);
  }
  function publishFrame(g, at) {
    if (!R.frame || !R.sharedId || !R.sharedOK || !settled() || notInIt() || (g === 'shared' && splitHere())) return;
    const S = toShared(R.frame);
    R.pubAt = performance.now();
    // (p: when it was written into the space as it is now; after a standby only a frame written since counts, wakeOK)
    publish([[kFrame(R.sharedId), { uuid: R.sharedId, o: S.o, x: S.x, g, by: C.id, at: at || Math.round(now()), p: Math.round(now()), m: mkOut(R.mk) }]]);
    log('frame published', { uuid: R.sharedId, g });
  }
  const validFrame = P => !!(P && typeof P === 'object' && Array.isArray(P.o) && P.o.length === 3 && Array.isArray(P.x) && P.x.length === 3 &&
    P.o.concat(P.x).every(Number.isFinite));
  const gradeOf = P => (P.g === 'marks' || P.g === 'shared' ? P.g : /^(marks|anchor|saved)$/.test(P.src) ? 'marks' : 'shared');
  // a calibrated headset publishes its frame for its shared space, so headsets without marks there can take it;
  // a newer calibration of someone still in the room stays
  function publishOwn() {
    if (!R.shared || !R.sharedOK || !R.sharedId || !R.frame || !settled() || performance.now() - R.pubAt < 1000) return;
    const P = val(kFrame(R.sharedId)), at = (R.saved && R.saved.at) || 0, mine = validFrame(P) && P.by === C.id;
    if (validFrame(P) && !mine && gradeOf(P) === 'marks' && member(P.by) && (+P.at || 0) >= at) return;
    if (mine && P.at === at && P.g === 'marks') { const F = fromShared(P), [d, a] = apart(F, R.frame); if (d < 0.01 && a < 0.003 && Math.abs(F.o[1] - R.frame.o[1]) < 0.01) return; }
    publishFrame('marks', at);
  }
  // with marks of our own: how far the shared space puts another headset's calibration from ours
  function compare() {
    const P = R.sharedOK && R.sharedId && settled() && !notInIt() ? val(kFrame(R.sharedId)) : null;
    if (!validFrame(P) || P.by === C.id || gradeOf(P) !== 'marks' || !R.frame) { R.cmp = null; R.badSince = 0; return; }
    // (v131: lined up by different areas' crosses, two headsets' frames differ by how far the room drifted between the
    // areas, not by the shared space: logged, never called split)
    const theirs = (mkIn(P.m) || { k: '' }).k, mine = R.mk ? R.mk.k : pairOf(R.saved);
    if (theirs !== mine) {
      if (R.cmpX !== P.by + '|' + theirs + '|' + mine) { R.cmpX = P.by + '|' + theirs + '|' + mine; const F0 = fromShared(P), [d0, a0] = level(F0.x) ? apart(F0, R.frame) : [null, null]; log('compare across areas', { by: P.by, theirs, mine, d: d0 === null ? null : r3(d0), a: a0 === null ? null : r3(a0) }); }
      R.cmp = null; R.badSince = 0; return;
    }
    const F = fromShared(P);
    if (!level(F.x)) { R.cmp = null; R.badSince = 0; return; }
    const [d, a] = apart(F, R.frame), was = R.cmp;
    R.cmp = { d: r3(d), a: Math.round(a * 1800 / Math.PI) / 10, by: P.by };
    if (!was || Math.abs(was.d - R.cmp.d) > 0.005 || Math.abs(was.a - R.cmp.a) > 0.2) { log('compare', R.cmp); changed(); }
    splitCheck(performance.now());
  }
  // the comparison said to the room: marks more than 10 cm or 3 degrees apart for 5 s mark this space id as split (a
  // working space kept two calibrations on the same tape within 1 to 2 cm); within 5 cm and 2 degrees it is whole again
  // (only the pair that measured it says it is whole again, or writes it again: a third calibrated headset may be
  // in one space with one of them)
  function splitCheck(t) {
    const c = R.cmp, Q = val(kSplit(R.sharedId)), split = !!(Q && Q.bad === true), ours = split && (Q.by === C.id || Q.with === C.id);
    const bad = !!c && (c.d > 0.1 || c.a > 3), good = !!c && c.d < 0.05 && c.a < 2;
    if (!bad) R.badSince = 0; else if (!R.badSince) R.badSince = t;
    const live = split && member(Q.by) && member(Q.with) && now() - (+Q.at || 0) < 120000;
    if (bad && t - R.badSince > 5000 && (!live || (ours && now() - (+Q.at || 0) > 60000))) {
      publish([[kSplit(R.sharedId), { uuid: R.sharedId, bad: true, d: c.d, a: c.a, by: C.id, with: c.by, at: Math.round(now()) }]]);
      if (!live) log('shared split', { d: c.d, a: c.a, with: c.by });
    } else if (good && ours) {
      publish([[kSplit(R.sharedId), { uuid: R.sharedId, bad: false, d: c.d, a: c.a, by: C.id, with: c.by, at: Math.round(now()) }]]);
      log('shared whole', { d: c.d, a: c.a, with: c.by });
    }
  }
  // without marks: keep to the frame published for our shared space (adopt it when ours differs by more than
  // 3 cm or a degree)
  function reconcile(P) {
    const F = fromShared(P), x = level(F.x);
    if (!x) return;
    // the height: this headset's own floor when it first takes the room (two headsets' floors were 44 cm apart
    // through two spaces that were not one), then held in the shared space, so a floor estimated again (12 to 17 cm
    // after waking, in the logs) does not move the room up or down
    const ys = sharedY();
    // a jump of more than 30 cm is no floor estimated again (12 to 17 cm) but a space made again under the same id
    // (the room keeps its height then: the floor under this headset may be the one estimated wrong)
    if (R.hS !== null && R.frame && Math.abs(R.hS + ys - R.frame.o[1]) > 0.3) { log('shared height again', { was: r3(R.frame.o[1]), now: r3(R.hS + ys) }); R.hS = R.frame.o[1] - ys; }
    if (R.hS === null) R.hS = -ys;
    F.x = x; F.o[1] = R.hS + ys;
    const mk = mkIn(P.m);
    const ours = R.src === 'shared' && P.by === C.id;   // our own space's origin
    if (!R.frame || (R.again && !ours)) {
      const again = !!R.frame;
      R.again = 0; R.mk = mk;
      setFrame(F, 'adopted', again ? 'Re-aligned' : 'Lined up through the shared space', 'This headset took the room from the shared space. Check it: Room setup in the menu (Circles), Touch the spot.');
      if (again) changed();
      return;
    }
    const [d, a] = apart(F, R.frame), h = Math.abs(F.o[1] - R.frame.o[1]);
    if (ours) {   // kept on the space (a recentre moves local-floor)
      if (R.again || d > 0.03 || a > Math.PI / 180 || h > 0.02) { log('reconcile', { own: true, d: r3(d), a: r3(a), h: r3(h) }); setFrame(F, 'shared', R.again ? 'Re-aligned' : '', 'Back on the shared space\'s origin, where the others have the room.'); }
      if (R.again) { R.again = 0; changed(); }
      return;
    }
    if (d <= 0.03 && a <= Math.PI / 180 && h <= 0.02 && R.src === 'adopted') { R.mk = mk; return; }
    log('reconcile', { d: r3(d), a: r3(a), h: r3(h), by: P.by, g: gradeOf(P) });
    R.mk = mk;
    if (d <= 0.03 && a <= Math.PI / 180 && R.src === 'adopted') { setFrame(F, 'adopted'); return; }   // the height only: no notice
    setFrame(F, 'adopted', 'Re-aligned', 'The room frame changed: things moved to where the others see them.');
  }
  // ------------------------------------------------------------ the marks' anchors --
  // Two anchors, at mark A and mark B: only their positions are used (an anchor's turn is not trusted), they
  // keep the frame on the marks when the origin moves, and their saved handles find the marks next time. Or one (a
  // place made with one, Anchors per room: one, v130): at mark A, turned so that its x axis lies level towards mark B, so
  // its turn holds the room's direction, and mark B is where the marks put it from there (spotB)
  function releaseAnchors() {
    if (R.anchors) for (const a of R.anchors) { try { a.delete(); } catch (e) { /* gone */ } }
    R.anchors = null; R.anchorIds = null; R.anchorsOK = false; R.anchorP = null; ONE.w = [];
  }
  // at the end of a session (or when the marks are given up): new anchors not yet checked lose their handles too
  function letGo() { if (R.anchorIds && !R.anchorsOK) dropAnchors(); else releaseAnchors(); }
  function dropAnchors() {   // and their saved handles
    const ids = new Set([...(R.anchorIds || []), ...((R.saved && R.saved.anchors) || [])].filter(Boolean));
    releaseAnchors();
    if (HOST.anchor.drop) for (const u of ids) HOST.anchor.drop(u);
  }
  function anchorsAt(f) {
    if (!R.anchors || !R.floor) return null;
    const P = [];
    for (const a of R.anchors) {
      if (f.trackedAnchors && !f.trackedAnchors.has(a)) return null;
      let p = null;
      try { p = f.getPose(a.anchorSpace, R.floor); } catch (e) { /* lost */ }
      if (!p) return null;
      const t = p.transform.position;
      P.push([t.x, t.y, t.z]);
      if (P.length === 1) R.anchorQ = p.transform.orientation;   // (anchor A's own turn: a place's yb is learnt from it, followAnchors)
      if (R.anchors.length === 1) { const y = oneYaw(p.transform.orientation), yb = R.saved && Number.isFinite(R.saved.yb) ? R.saved.yb : 0, B = spotB(P[0], y === null ? null : y + yb, R.saved); if (!B) return null; P.push(B); }
    }
    R.anchorSeen = performance.now();
    return (R.anchorP = P);
  }
  // one anchor at spot A: spot B along the turn about the vertical its x axis gives (oneYaw) and the place's yb (B's turn
  // from A in the anchor's own frame: 0 for an anchor made turned towards B), as far along the floor as the marks were
  // apart and at their height difference (null: no marks, or an anchor turned on its side)
  const _px = new THREE.Vector3(), _pq = new THREE.Quaternion();
  function spotB(A, y, S) {
    if (!S || y === null) return null;
    const d = Math.hypot(S.b[0] - S.a[0], S.b[2] - S.a[2]);
    return [A[0] + d * Math.cos(y), A[1] + (S.b[1] - S.a[1]), A[2] - d * Math.sin(y)];
  }
  // One anchor's turn, steadied (the review of v130: a wobble of the anchor's turn would turn the whole room about spot A,
  // 2 degrees being 35 cm at 10 m; two anchors use positions only). The turn about the vertical of its x axis made level,
  // as the mean of its readings over the last ONE.ms; a reading more than ONE.step from that mean starts the mean afresh
  // (a real turn: local-floor moved without a reset event, a recentre), so that is followed at once. The window starts
  // afresh too with new anchors and after a reset of local-floor (releaseAnchors, floorReset), and followAnchors turns the
  // room only past ONE.hold. How much a Quest's anchor turn wobbles is unknown: the alignment samples log the window's
  // spread (S.one). Whether a persistent anchor keeps its turn from one session to the next nothing here can tell: the
  // check by eye asks at each session's start and after a wake
  const ONE = { ms: 3000, step: 0.035, hold: 0.01, w: [] };
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const meanYaw = w => { let c = 0, s = 0; for (const e of w) { c += Math.cos(e[1]); s += Math.sin(e[1]); } return w.length ? Math.atan2(s, c) : null; };
  function oneYaw(q) {
    if (!q) return null;
    const x = level(_px.set(1, 0, 0).applyQuaternion(_pq.set(q.x, q.y, q.z, q.w)).toArray());
    if (!x) return null;
    const y = yawOfX(x), t = performance.now();
    ONE.w = ONE.w.filter(e => t - e[0] < ONE.ms);
    const m = meanYaw(ONE.w);
    if (m !== null && Math.abs(angDiff(y, m)) > ONE.step) ONE.w = [];
    ONE.w.push([t, y]);
    return meanYaw(ONE.w);
  }
  // (the window's spread now, in degrees, for the log: how much one anchor's turn wobbles on a real headset)
  const oneSpread = () => { const m = meanYaw(ONE.w); return m === null ? null : [ONE.w.length, r3(Math.max(...ONE.w.map(e => Math.abs(angDiff(e[1], m)))) * 180 / Math.PI)]; };
  // the turn about the vertical that puts an anchor's x axis level from a towards b (one anchor per room)
  const yawTo = (a, b) => { const x = level([b[0] - a[0], 0, b[2] - a[2]]), y = x ? yawOfX(x) : 0; return { x: 0, y: Math.sin(y / 2), z: 0, w: Math.cos(y / 2) }; };
  // are the anchors where the marks are? New ones: within 5 cm of where they were asked for; found again: as
  // far apart as the marks were (else they are someone else's, or lost: the marks are calibrated again)
  function anchorsFit(P) {
    const S = R.saved;
    if (!S) return false;
    const ok = R.anchorIds ? dist3(P[0], S.a) <= 0.05 && dist3(P[1], S.b) <= 0.05 : Math.abs(dist3(P[0], P[1]) - dist3(S.a, S.b)) <= 0.05;
    log(ok ? 'anchors fit' : 'anchors off', { made: !!R.anchorIds, a: P[0].map(r3), b: P[1].map(r3) });
    if (!ok) {
      dropAnchors();
      if (S) { S.anchors = []; storeSaved(); }
      if (R.reenter) { R.reenter = false; changed(); }   // no handles left: a new AR session would not find the marks either
      R.afterSleep = false;
      return false;
    }
    R.anchorsOK = true;
    if (R.reenter) { R.reenter = false; changed(); }   // found after all: nothing to leave AR for
    R.afterSleep = false;
    if (R.anchorIds && R.anchorIds.every(Boolean)) S.anchors = R.anchorIds.slice();
    placeUsed(S);   // (lined up from it: used now; an older calibration with no room is this room's from now on)
    return true;
  }
  // the browser's store of saved anchors was full ("Maximum number of anchors reached", on one Quest 3 with 9 listed
  // while another saved with 11): the leftovers nobody here knows are deleted and the handles asked once more; if
  // it is still full the marks hold for this session only, and the panel says so (a restart asks to calibrate)
  function handlesAgain(s, g) {
    if (!HOST.anchor.tidy || !HOST.anchor.handle) { R.full = true; return; }
    let ids = null, as = null;   // the anchors whose handles are asked (others may replace them meanwhile: a wake)
    HOST.anchor.tidy().then(rep => {
      log('anchors tidied', rep || { none: true });
      if (R.session !== s || R.mgen !== g || !R.anchors || !R.anchorIds) return null;
      as = R.anchors; ids = R.anchorIds.slice();
      return Promise.all(as.map((a, i) => (ids[i] ? { uuid: ids[i] } : HOST.anchor.handle(a))));
    }).then(rs => {
      if (!rs) return;
      if (R.session !== s || R.mgen !== g || R.anchors !== as) { rs.forEach((r, i) => { if (r.uuid && !ids[i] && HOST.anchor.drop) HOST.anchor.drop(r.uuid); }); return; }
      R.anchorIds = rs.map(r => r.uuid || '');
      const ok = R.anchorIds.every(Boolean);
      log('handles again', { saved: ok, err: rs.map(r => r.err || '').filter(Boolean) });
      R.full = !ok;
      if (ok && R.anchorsOK && R.saved) { R.saved.anchors = R.anchorIds.slice(); storeSaved(); }
      if (!ok) notice('Anchors not saved', 'The headset\'s store of saved anchors is full: the marks hold until the app closes, then it asks to calibrate. Clearing the browser\'s site data may free the store.', 12000);
      changed();
    }).catch(e => { log('handles again', { saved: false, err: [String(e && e.message)] }); if (R.session === s && R.mgen === g) { R.full = true; changed(); } });
  }
  // last time's marks, found again by their anchors. Not found (after 5 and 15 minutes asleep two Quest 3s did not
  // find them on waking, and found them again once AR was entered anew): looked for again every 10 s for two minutes,
  // then every minute up to ten (retryDue); the frame held meanwhile stays
  function restore(t) {
    R.anchorTried = true;
    if (!HOST.anchor.find) return;
    R.anchorBusy = true;
    if (!R.tries) R.anchorSince = t;   // (a retry does not hold the room in 'restoring')
    const s = R.session, g = R.mgen;
    Promise.all(R.saved.anchors.map(u => HOST.anchor.find(u).then(a => a, () => null))).then(as => {
      if (R.session === s && R.mgen === g && as.every(Boolean)) {
        R.anchors = as; R.anchorIds = null; R.anchorsOK = false; R.anchorSince = performance.now();
        if (R.tries) { log('anchors found again', { tries: R.tries }); notice('Spots found again', 'The headset found the two spots again: things are back where they were calibrated.', 6000); eyeWant('found'); }
        R.tries = 0; R.retryAt = 0; R.retryFrom = 0; R.reenter = false; R.afterSleep = false;
      } else {
        for (const a of as) if (a) { try { a.delete(); } catch (e) { /* gone */ } }
        if (R.mgen === g) {
          log('anchors not found', { found: as.filter(Boolean).length, tries: R.tries });
          if (R.afterSleep && own() && R.frame) lostMarks('wake');   // (looked for by their handles after waking)
          const now2 = performance.now();
          if (!R.retryFrom) R.retryFrom = now2;
          R.tries++;
          R.retryAt = now2 - R.retryFrom < 600000 ? now2 + (now2 - R.retryFrom < 120000 ? 10000 : 60000) : 0;
        }
      }
    }).then(() => { if (R.mgen === g) R.anchorBusy = false; });
  }
  // time to look for the marks' anchors again (restore): the next try is asked for as at the start
  function retryDue(t) {
    if (!R.retryAt || t < R.retryAt || R.anchorBusy || R.anchors || !placeKept(R.saved)) return;
    R.retryAt = 0; R.anchorTried = false;
  }
  // with marks of our own: the anchors keep the frame on them (a recentre moves local-floor, not the marks)
  function followAnchors(f) {
    const P = anchorsAt(f);
    if (!P) return;
    if (!R.anchorsOK && !anchorsFit(P)) return;
    ybLearn(P);
    const F = fitFrame(P[0], P[1], R.saved);
    if (!F.x) return;
    const [d, a] = apart(F, R.frame), h = Math.abs(F.o[1] - R.frame.o[1]);
    // another area's place taken (areaSwitch): lined up from its crosses now, however far the room moves
    if (R.switched) {
      const W = R.switched; R.switched = null;
      log('area switch', { from: W.from, to: pairOf(R.saved), d: Math.round(d * 1000) / 10, a: Math.round(a * 1800 / Math.PI) / 10, h: Math.round(h * 1000) / 10 });
      R.mk = mkOf(P[0], P[1], R.saved); setFrame(F, 'anchor');
      eyeWant('area');
      changed();
      return;
    }
    if (d > 0.02 || a > (R.anchors.length === 1 ? ONE.hold : 0.005) || h > 0.02) { log('anchors moved', { d: r3(d), a: r3(a), h: r3(h) }); R.mk = mkOf(P[0], P[1], R.saved); setFrame(F, R.src); }
  }
  // a place kept by two anchors learns yb (B's turn from A in anchor A's own frame) the first time both are tracked and
  // fit: then it can go down to anchor A alone (placesFit)
  function ybLearn(P) {
    const S = R.saved, q = R.anchorQ;
    if (!S || Number.isFinite(S.yb) || !R.anchors || R.anchors.length !== 2 || !R.anchorsOK || !q) return;
    const xa = level(_px.set(1, 0, 0).applyQuaternion(_pq.set(q.x, q.y, q.z, q.w)).toArray()), xb = level([P[1][0] - P[0][0], 0, P[1][2] - P[0][2]]);
    if (!xa || !xb) return;
    S.yb = angDiff(yawOfX(xb), yawOfX(xa));
    log('place yb', { code: S.code || '', pair: S.pair || '', yb: r3(S.yb) });
    storeSaved();
  }
  // without anchors: the room's floor (key rm) may change for older marks (floor spots: the floor under them, which
  // stays); the marks stay where they were touched
  function refloor() {
    if (R.anchors && R.anchorsOK || !R.saved || !R.frame || R.saved.pair) return;   // (an area's floor is the room's, through its fit)
    const y = floorUnder(R.saved.a, R.saved.b);
    if (Math.abs(y - R.frame.o[1]) > 0.01) { log('floor', { y: r3(y) }); R.mk = marksMk(R.saved.a, R.saved.b); R.frame.o[1] = y; }
  }
  const validFloor = () => { const M = val('rm'); return !!(M && Number.isFinite(M.a) && Number.isFinite(M.d)); };
  const marksNow = () => (R.anchors && R.anchorsOK && R.anchorP ? R.anchorP : [R.saved.a, R.saved.b]);   // in local-floor now
  // back from being off (or the origin moved): Quest moves the origin and says so with a reset (applied in
  // floorReset); anchors made this session were not tracked again after a sleep, so they are looked for again by
  // their saved handles while the frame stays (the frame is never dropped here: a woken headset that asked to
  // calibrate every time was worse), and the orange crosses show for a while, so a frame off the tape is seen
  function afterWake(f, t) {
    if (R.anchors && R.anchorsOK && anchorsAt(f)) { log('marks tracked again', { after: Math.round(t - R.woke) }); R.woke = 0; R.recAt = 0; R.reenter = false; return true; }
    if (t - R.woke < 5000) return true;
    const reset = R.resetAt >= R.sleptAt, anchors = !!R.anchors, ids = placeKept(R.saved);
    log('marks unanswered', { reset, anchors, handles: ids });
    R.woke = 0;
    if (anchors && ids) { releaseAnchors(); R.anchorTried = false; R.afterSleep = true; }   // looked for again by their handles (align)
    if (!reset && !anchors) return true;   // nothing moved, as far as the headset says (the system menu)
    R.showUntil = t + 30000;
    if (!(GD.auto && eyeCan())) notice('Check the spots', 'The headset was off: the orange crosses should sit on the two spots. If they do not, calibrate again.', 8000);   // (else the check by eye asks)
    return true;
  }
  // --------------------------------------------------------------- places, kept --
  // (Places: PLC, above.) This room's place (R.saved) as a room is joined, and none as it is left: its anchors are looked for
  // as a calibration's always were (restore). With no place of its own, an older calibration no room has taken yet is tried
  function placeTake() {
    // (v295: a bench room takes no place, not even an older calibration with no room, which placeUsed would rename to the
    // bench code, storePlaces then drop and benchForget delete with its anchors: SPEC 32.10)
    const P = CAM.on || !C.code || benchIs(C.code) ? null : placeLast(C.code) || PLC.list.find(p => !p.code && placeKept(p)) || null;
    if (P === R.saved) return;
    placeLeave();
    R.saved = P;
    if (P) log('place', { code: P.code || '', pair: P.pair || '', spots: nOf(P), kept: placeKept(P) });
  }
  function placeLeave() {
    letGo();   // (the anchors of the place before: each room has its own)
    Object.assign(R, { saved: null, mgen: R.mgen + 1, anchorBusy: false, anchorTried: false, wantAnchors: null, tries: 0, retryAt: 0, retryFrom: 0, reenter: false, afterSleep: false, full: false });
  }
  // lined up from this place: used now (most recently used first), and an older calibration with no room is this room's
  // from now on (with the room's own id, so it never joins another room given the code)
  function placeUsed(S) {
    if (!S || CAM.on) return;
    if (!S.code && C.code && !placeOf(C.code, '')) { S.code = C.code; S.pair = ''; log('place taken', { code: C.code }); }
    if (S.code && S.code === C.code && !S.rid) { const v = val('rid'); if (typeof v === 'string') S.rid = v.slice(0, 32); }
    S.used = Date.now();
    storeSaved();
  }
  // The anchor budget (v131; the owner, 10 November 2026, of areas' anchors: "two by default until 4 areas, then once a
  // fifth area is opened the first only has one, then the second and so on"). At most PLC.max saved anchors in all places
  // together (every room's and every area's; Meta documents 8 per site, one Quest 3 refused a 9th), less one while
  // HOST.anchor keeps a placement of its own (Anchor: on). A new place gets two; while the total would pass the cap, the
  // places made first (by when they were calibrated; never the new one) go down to anchor A alone, one at a time (spot
  // B's anchor deleted: their direction from then on comes from anchor A's own turn and yb, spotB); one whose yb is not
  // known yet is dropped instead. Past that (every older place on one already), the place used least recently is dropped
  // with its anchors, as in v130. A notice names what changed
  const placeCap = () => PLC.max - (HOST.anchor && HOST.anchor.on ? 1 : 0);
  const placeN = q => q.anchors.filter(Boolean).length;
  function placesFit(P) {
    const cap = placeCap(), count = () => PLC.list.reduce((n, q) => n + (q === P ? nOf(P) : placeN(q)), 0) + (PLC.list.includes(P) ? 0 : nOf(P));
    const down = [], gone = [];
    const drop = q => { if (HOST.anchor.drop) for (const u of q.anchors) if (u) HOST.anchor.drop(u); PLC.list = PLC.list.filter(x => x !== q); gone.push(q); };
    for (const q of PLC.list.filter(q => q !== P && placeN(q) === 2).sort((a, b) => (a.at || 0) - (b.at || 0))) {
      if (count() <= cap) break;
      if (!Number.isFinite(q.yb)) { drop(q); if (q === R.saved) placeLeave(); continue; }   // (its direction from anchor A alone is not known yet)
      if (HOST.anchor.drop && q.anchors[1]) HOST.anchor.drop(q.anchors[1]);
      q.anchors = [q.anchors[0]]; q.n = 1;
      down.push(q);
      if (q === R.saved && R.anchors) { releaseAnchors(); R.anchorTried = false; R.anchorBusy = false; }   // (found again by anchor A alone)
    }
    for (const q of PLC.list.filter(q => q !== P).sort((a, b) => (a.used || 0) - (b.used || 0))) {
      if (count() <= cap) break;
      drop(q);
      if (q === R.saved) placeLeave();
    }
    if (!down.length && !gone.length) return gone;
    const names = qs => qs.map(placeName).join(', ').replace(/, ([^,]*)$/, ' and $1');
    log('places fitted', { down: down.map(q => [q.code || '', q.pair || '']), dropped: gone.map(q => [q.code || '', q.pair || '']), cap });
    const text = `This headset keeps at most ${cap} anchors` + (down.length ? `, so the place${down.length > 1 ? 's' : ''} of ${names(down)}, made first, now ${down.length > 1 ? 'have' : 'has'} one anchor each (at the first cross)` : '') +
      (gone.length ? `${down.length ? '; and' : ', so'} the place${gone.length > 1 ? 's' : ''} of ${names(gone)} ${gone.length > 1 ? 'were' : 'was'} dropped with ${gone.length > 1 ? 'their' : 'its'} anchors` : '') + '.';
    notice(gone.length ? 'Older places dropped' : 'Older places on one anchor', text, 12000);
    storePlaces();
    return gone;
  }
  // Forget, per place (the Debug tab, two presses): this room's is Forget calibration; another's goes with its anchors
  // (a place by its code and area: 'XYZ' or 'XYZ|<area id>')
  const PF = { code: null, until: 0 };
  const placeArmed = code => PF.code === code && performance.now() < PF.until;
  function placeForgetAsk(code) {
    if (!placeArmed(code)) { PF.code = code; PF.until = performance.now() + 3000; setTimeout(changed, 3050); changed(); return; }
    PF.code = null; PF.until = 0;
    placeForget(code);
  }
  function placeForget(code) {
    const [c, k] = String(code).split('|'), P = placeOf(c, k || '');
    if (!P) return false;
    if (P === R.saved) { forgetMarks(); return true; }
    if (HOST.anchor.drop) for (const u of P.anchors) if (u) HOST.anchor.drop(u);
    PLC.list = PLC.list.filter(q => q !== P);
    if (PLC.offer === c && !PLC.list.some(q => q.code === c)) PLC.offer = '';
    storePlaces();
    log('place forgotten', { code: c, pair: k || '' });
    notice('Place forgotten', (c ? placeName(P).replace(/^r/, 'R') + '\'s place' : 'The older calibration') + ' and its anchors are gone from this headset.', 6000);
    changed();
    return true;
  }
