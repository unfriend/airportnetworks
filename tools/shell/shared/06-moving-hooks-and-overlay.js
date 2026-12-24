  // ------------------------------------------------- moving a station by hand --
  // In a headset the grip on a station's ring or card picks it up: it swings round you as you point, goes further
  // as you raise the controller and comes nearer as you lower it, turns as you twist your wrist, and goes out to
  // the room 15 times a second while it moves (with ts and h, smoothing), so everybody sees it move; letting go of the
  // grip puts it down. The grip comes from the session itself (controller i is session.inputSources[i] in three.js), so
  // the stories need nothing
  const MV = { id: '', src: null, a: null, pose: null, at: 0, sent: '', moved: false };
  function pulse(src, v, ms) { try { const a = src && src.gamepad && src.gamepad.hapticActuators; if (a && a[0] && a[0].pulse) a[0].pulse(v, ms); } catch (e) { /* no haptics */ } }
  function grabStation(e) {
    if (grabMenu(e)) return;   // (the menu, when the grip is on it)
    if (presBlocked()) return;   // (presenter mode: no circle, nor the arc, carried by a headset that is not the presenter)
    const s = R.session;
    if (!s || !C.code || !R.aligned || MV.src || !e || !e.inputSource) return;
    let i = -1;
    try { i = [...s.inputSources].indexOf(e.inputSource); } catch (err) { /* gone */ }
    // (the room's arc: the grip on its cards, or round them. Its cards are the shell's Stories screen, HOST.home, whose hover
    // is kind 'home': a grip on one is the arc's, not passed over)
    const h0 = i >= 0 ? hovOf(i) : null, h = h0 && h0.target.kind === 'home' ? null : h0, arc = !h && i >= 0 ? arcHit(i) : null;
    if (!arc && (!h || h.target.kind !== 'station' || !C.stById.has(h.target.id))) return;
    if (refused('grab')) { notice('The circles are locked', 'Unlock them in the menu (' + menuWhere() + '), under Circles, to move the circles.', 3000); pulse(e.inputSource, 0.15, 10); return; }
    Object.assign(MV, { id: arc ? arc.id : h.target.id, src: e.inputSource, a: null, pose: null, at: 0, sent: '', moved: false, t0: performance.now(), off: arc ? arc.off : null });
    log('station grab', { st: MV.id, arc: !!arc });
    pulse(e.inputSource, 0.4, 25);
    { const s = C.stById.get(MV.id); sfx('grab', arc ? roomAt(arc.p.x, arc.p.y, arc.p.z) : roomAt(s.x, 1, s.z)); }
    changed();
  }
  function dropStation(e) {
    if (MG.src && (!e || e.inputSource === MG.src)) menuPut();
    if (!MV.src || (e && e.inputSource !== MV.src)) return;
    if (MV.pose) sendStation(true);
    log('station put', { st: MV.id, at: MV.pose ? [r3(MV.pose.x), r3(MV.pose.z), r3(MV.pose.yaw)] : null });
    if (MV.pose) { pulse(MV.src, 0.25, 15); sfx('drop', roomAt(MV.pose.x, 0.3, MV.pose.z)); }
    Object.assign(MV, { id: '', src: null, a: null, pose: null });
    changed();
  }
  const _mc = new THREE.Matrix4();
  const turnTo = a => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a <= -Math.PI ? a + 2 * Math.PI : a; };
  // each frame while held: the controller in room coordinates (position, pointing direction, twist about it)
  function carryStation(f, t) {
    const s = C.stById.get(MV.id), local = refSpace();
    if (!s || !R.aligned || !local || !R.session) { dropStation(null); return; }
    if (circlesLocked()) {   // someone locked it meanwhile: it stays where it was last sent (and lands there for the others)
      log('station locked while carried', { st: MV.id });
      const k = 'st.' + MV.id, v = val(k);
      if (v && v.h === 1) publish([[k, Object.assign(bare(v), { ts: Math.round(now()) })]], true);
      Object.assign(MV, { id: '', src: null, a: null, pose: null }); changed(); return;
    }
    // put down when its controller is gone or its grip is up, though no squeezeend came (the controller slept, or
    // the headset was taken off with the grip held)
    let here = false;
    try { here = [...R.session.inputSources].includes(MV.src); } catch (e) { /* gone */ }
    const gp = MV.src.gamepad, open = !!(gp && gp.buttons && gp.buttons[1] && !gp.buttons[1].pressed && t - MV.t0 > 300);
    if (!here || open) { log('station let go', { gone: !here, open }); dropStation(null); return; }
    let p = null;
    try { p = f.getPose(MV.src.targetRaySpace, local); } catch (e) { /* not now */ }
    if (!p) return;
    const e = _mc.fromArray(p.transform.matrix).premultiply(R.mi).elements;
    const o = [e[12], e[13], e[14]], fw = [-e[8], -e[9], -e[10]], up = [e[4], e[5], e[6]];
    const A = MV.a, flat = Math.hypot(fw[0], fw[2]), pitch = Math.atan2(fw[1], flat);
    const phi = flat < 0.2 && A ? A.phi1 : Math.atan2(-fw[0], -fw[2]);   // pointing nearly straight up or down: no swing
    // the twist: the controller's up against the world's up, both across the pointing direction (not when the
    // controller points nearly straight up or down)
    const wu = [-fw[1] * fw[0], 1 - fw[1] * fw[1], -fw[1] * fw[2]], wl = Math.hypot(wu[0], wu[1], wu[2]);
    let roll = null;
    if (wl > 0.3) {
      const w = wu.map(v => v / wl), c = [w[1] * up[2] - w[2] * up[1], w[2] * up[0] - w[0] * up[2], w[0] * up[1] - w[1] * up[0]];
      roll = Math.atan2(c[0] * fw[0] + c[1] * fw[1] + c[2] * fw[2], w[0] * up[0] + w[1] * up[1] + w[2] * up[2]);
    }
    if (!A) {   // the first frame: where the station is (the point held: the arc's), seen from the hand
      const [ox, oz] = offAt(s.yaw), dx = s.x + ox - o[0], dz = s.z + oz - o[2], d0 = Math.hypot(dx, dz);
      MV.a = { phi, phi1: phi, pitch, roll, twist: 0, d: Math.max(0.05, d0), da: d0 > 0.05 ? Math.atan2(-dx, -dz) - phi : 0, yaw: s.yaw - phi };
      MV.pose = { x: s.x, z: s.z, yaw: s.yaw };
      return;
    }
    A.phi1 = phi;
    if (roll !== null) { if (A.roll !== null) A.twist += turnTo(roll - A.roll); A.roll = roll; }   // (a twist counts from the first one known)
    const d = Math.min(12, Math.max(Math.min(0.3, A.d), A.d * Math.exp(2 * (pitch - A.pitch)))), al = phi + A.da, yaw = turnTo(phi + A.yaw - A.twist), [ox, oz] = offAt(yaw);
    MV.pose = { x: o[0] - d * Math.sin(al) - ox, z: o[2] - d * Math.cos(al) - oz, yaw };
    if (t - MV.at >= SMOOTH.SEND) sendStation(false, t);
  }
  // the point held from the spot, along the floor, for a station facing yaw (the arc's cards: MV.off, in its frame; a ring: none)
  const offAt = yaw => { const o = MV.off; if (!o) return [0, 0]; const c = Math.cos(yaw), s = Math.sin(yaw); return [o[0] * c + o[1] * s, -o[0] * s + o[1] * c]; };
  // held: out while it moves, and once more when it comes to rest (so the others see it stop there rather than carry on);
  // let go: once more without h, where it lands (always after a write that had h)
  function sendStation(final, t) {
    const s = C.stById.get(MV.id), P = MV.pose;
    if (!s || !P) return;
    const v = stVal(s, P), k = J(v), moved = k !== MV.sent;
    if (final ? !MV.sent && k === J(stVal(s, s)) : !moved && !MV.moved) return;
    MV.moved = !final && moved; MV.sent = k; MV.at = t || performance.now();
    v.ts = Math.round(now());
    if (!final) v.h = 1;
    publish([['st.' + MV.id, v]], true);
    if (final) log('station moved', { st: MV.id, x: v.x, z: v.z, yaw: v.yaw });
  }
  // a station's value at a pose: its story and, for the shell's own kinds, its kind (and an All stories circle's switch and
  // whether it is the room's arc), as the room has them now (a circle carried while someone picks a story there must not
  // write the old pick back: the relay would take it as another story and drop the pick's clock; an arc carried while
  // someone adds a circle must not turn back into an arc)
  const stVal = (s, P) => {
    const cur = s && s.id ? val('st.' + s.id) : null, b = cur && typeof cur === 'object' && typeof cur.story === 'string' ? cur : s;
    return Object.assign({ story: b.story }, s.kind ? { kind: s.kind } : {}, s.kind === ALL ? { sync: b.sync === true } : {}, s.kind === ALL && typeof b.arc === 'boolean' ? { arc: b.arc } : {},
      !s.kind && b.sc === true && (HOST.page(b.story) || {}).many ? { sc: true } : {}, s.kind !== LOBBY_ST && ASKS.includes(b.ask) ? { ask: b.ask } : {}, { x: r3(P.x), z: r3(P.z), yaw: r3(P.yaw) });
  };
  // a new station's clock: a story at its start, paused; a page that is not a story (the studio: no chapters) in explore
  // mode, at its scene
  const startClock = story => ({ mode: !story || HOST.stories().some(m => m.key === story) ? 'story' : 'explore', t: 0, playing: false, at: 0 });
  // where you are in the room and which way you face: a headset's head, a desktop's room origin
  function base() {
    if (R.aligned && R.headOK) return { x: R.hr.x, z: R.hr.z, yaw: R.hyaw };
    return { x: 0, z: 0, yaw: 0 };
  }
  // Two locks (the owner, 29 October 2026: "one toggle for locking the circles' movement globally and one toggle per room
  // for locking its panels and story elements"). The circles lock (Lock circles; key lock: { on, by, at }, the layout lock
  // of v96, which locked the scenes and panels too: a locked room from then needs its stories locked once): once the
  // stations are in place anyone can lock them, so nobody moves one by accident (the grip on a ring or card, the map's
  // drag and turn, Arrange all, Add, Move here, Remove and Studio here are refused); anyone unlocks. It never locks
  // a scene or a panel: that is each station's own lock (Lock this story: stLocked, below)
  const circlesLocked = () => { const v = val('lock'); return !!(v && v.on); };
  function setLock(on) {
    publish([['lock', { on: !!on, by: C.id, at: Math.round(now()) }]]);
    log('circles lock', { on: !!on });
    sfx(on ? 'lock' : 'unlock', menuAt());
    changed();
  }
  const refused = what => { if (!circlesLocked()) return false; log('circles locked', { what }); return true; };
  // the headsets' four settings (HOST.xr: the scenes' small labels and the cards (story panels, station cards, name tags),
  // each on top, in 3D (turned to you, in the scene) or hidden; free moving on or off; subtitles on or off) and the two
  // sound switches for pages and headsets alike (sound effects and narration on or off) are the room's in a room, for
  // everyone in it (key look: { labels, cards, free, subs, sfx, voice, by, at }; subs the room's default for subtitles since
  // v215, FORMAT networks-61, each headset's own choice over it: SUBO; a room without it: labels on top, cards in
  // 3D, no subtitles; FORMAT networks-27 for cards, sfx and voice), set from a headset's menu or the page's dialog, and
  // never refused by either lock. A sound switch the room never wrote stays each device's own (HOST.xr.mine), so a device
  // that turned it off keeps it off. Null outside a room (the device's own). Beside them the room's circles: asked first
  // (ask true, the default since v120, FORMAT networks-35: walking in does nothing, a press on a circle asks) or walked into
  // (ask false; v118, FORMAT networks-33, askFirst below), a setting of the room's only (outside a room there are no
  // circles). Tests that walk into circles start as before (localStorage collabAskDefault = walk before the page loads,
  // as collabAutoAll; HOST.collab.askDefault(on)): a room that never wrote ask then walks in. The narration (voice) is
  // the room's; a headset, and since v404 a page, may change its own in the room until the lobby (HOST.xr's override,
  // never written here), and vg, a number every press of Narration for everyone moves on (setVoiceAll: the menu's On for
  // all and Off for all, the page's dialog; v124, FORMAT networks-36: an older device writing look would drop it), drops
  // every device's own at once. look() also says the room's code, its vg and whether it wrote voice (vset)
  const LOOKS = ['face', 'fixed', 'hidden'], LOOK0 = { labels: 'face', cards: 'fixed', free: true, subs: false, sfx: true, voice: false, ask: get('collabAskDefault') !== 'walk' };
  const SOUNDS = ['sfx', 'voice'], mine = k => (HOST.xr && HOST.xr.mine ? HOST.xr.mine(k) !== false : LOOK0[k]);
  // (v137: kept while the room's key, this device's own two sound switches and the default for ask are as they were: it was
  // made new, an object of eight fields, a dozen times a frame by the cards' mode, the stories' settings and the menu)
  const LKC = { v: undefined, code: '', s: false, o: false, a: false, out: null };
  function look() {
    if (!C.code || !C.welcomed) return null;
    const v = val('look'), ms = mine('sfx'), mv = mine('voice');
    if (LKC.out && LKC.v === v && LKC.code === C.code && LKC.s === ms && LKC.o === mv && LKC.a === LOOK0.ask) return LKC.out;
    LKC.out = lookMake(v); LKC.v = v; LKC.code = C.code; LKC.s = ms; LKC.o = mv; LKC.a = LOOK0.ask;
    return LKC.out;
  }
  function lookMake(v) {
    const b = k => (v && typeof v[k] === 'boolean' ? v[k] : SOUNDS.includes(k) ? mine(k) : LOOK0[k]), m = k => (v && LOOKS.includes(v[k]) ? v[k] : LOOK0[k]);
    return { labels: m('labels'), cards: m('cards'), free: b('free'), subs: b('subs'), sfx: b('sfx'), voice: b('voice'), ask: b('ask'),
      vg: v && Number.isFinite(v.vg) ? v.vg : 0, vset: !!(v && typeof v.voice === 'boolean'), code: C.code };
  }
  // the room's look as last known while the room is away for a moment (a relay reconnecting, a peer-to-peer host taking
  // over: look() is null until the welcome), so what a headset reads of it (its narration above all) does not flip to its
  // own meanwhile; writes still need look() (the review of v124)
  let lookLast = null;
  function lookKept() {
    const L = look();
    if (L) { lookLast = L; return L; }
    return C.code && lookLast && lookLast.code === C.code ? lookLast : null;
  }
  const freeNow = () => (HOST.xr && HOST.xr.free ? HOST.xr.free() : true);
  function setLook(o) {
    const L = look(), was = val('look');
    if (!L) return false;
    const bo = k => (typeof o[k] === 'boolean' ? o[k] : L[k]), mo = k => (LOOKS.includes(o[k]) ? o[k] : L[k]);
    const v = { labels: mo('labels'), cards: mo('cards'), free: bo('free'), subs: bo('subs'), sfx: bo('sfx'), voice: bo('voice'), ask: bo('ask') };
    // (a sound switch neither set now nor written before stays out: another setting must not hand this device's own to all)
    for (const k of SOUNDS) if (typeof o[k] !== 'boolean' && !(was && typeof was[k] === 'boolean')) delete v[k];
    const vg = Number.isFinite(o.vg) ? Math.round(o.vg) : was && Number.isFinite(was.vg) ? was.vg : null;   // (kept by every write)
    if (vg !== null) v.vg = vg;
    const pairs = [['look', Object.assign({}, v, { by: C.id, at: Math.round(now()) })]];
    // free moving off: every station's scene and panel stand as without it (no turn, the panel upright at its yaw)
    if (L.free && !v.free) {
      for (const k of new Set([...C.keys.keys(), ...C.pending.keys()])) {
        const x = /^st\.[\w-]+\.(place|panel)$/.test(k) && val(k);
        if (x && typeof x === 'object' && x.q !== undefined) { const y = Object.assign({}, bare(x)); delete y.q; pairs.push([k, y]); }   // (a plain write: no ts, no h)
      }
    }
    publish(pairs);
    log('look', v);
    changed();
    return true;
  }
  // The circles: asked first (the default since v120; the owner, 6 November 2026: "Circles should be ask first by default
  // for everyone") or walked into (until v120 the default; v118, the owner, 5 November 2026: "a switch for the circles so
  // that they are only accessible by clicking a circle's card or the icon, then a dialogue asks if you want to go into
  // that story, works better in tight rooms"): the room's (look's ask, for everyone in it, set by anyone from a headset's
  // menu or a page's dialog, never refused by either lock; a room that never wrote it asks first). On, walking into a
  // circle does nothing (zoneStep), and the trigger or a pinch on another circle's card, ring or icon asks in a small
  // panel in front of you (ASK): Go in does what walking in does, the story staying at its circle. Pages are as ever
  const askFirst = () => { const L = look(); return !!(L && L.ask); };
  function setAsk(on) { if (!setLook({ ask: !!on })) return false; log('circles ask', { on: !!on }); return true; }
  // Per circle (v172; the owner, 20 November 2026: "an option to set circles to walk in or click in per circle"): a
  // circle's record may carry ask: 'walk' or 'ask', which beats the room's switch for that circle alone; without it the
  // circle follows the room's (the switch is then the default, never an override). Not the lobby: walked into either way.
  // Set by anyone from a headset's menu (the circle you are at) or a page's dialog (each circle's row), never refused by
  // either lock, as the room's switch
  const ASKS = ['walk', 'ask'];
  const askFor = s => !s || s.kind === LOBBY_ST || !ASKS.includes(s.ask) ? askFirst() : s.ask === 'ask';
  const askNext = s => !s.ask ? (askFirst() ? 'walk' : 'ask') : '';   // (each press: the other way than the room's, then the room's again)
  const askSay = s => (s.ask ? '' : 'As the room: ') + (askFor(s) ? 'ask first' : 'walk in');
  // the circles as a whole, for the lines that tell you how to go in: 'ask', 'walk' or 'mixed'
  function circlesMode() {
    const cs = C.st.filter(s => s.kind !== LOBBY_ST && !(s.arc && here()));
    const a = cs.filter(askFor).length;
    return !cs.length ? (askFirst() ? 'ask' : 'walk') : a === cs.length ? 'ask' : a ? 'mixed' : 'walk';
  }
  function setStAsk(id, mode) {
    const s = C.stById.get(id), cur = s && val('st.' + id);
    if (!C.code || !s || s.kind === LOBBY_ST || !cur || typeof cur !== 'object' || (mode && !ASKS.includes(mode))) return false;
    const v = Object.assign({}, bare(cur));
    delete v.ts; delete v.h;
    if (mode) v.ask = mode; else delete v.ask;
    log('circle asks', { st: id, ask: mode || 'room' });
    publish([['st.' + id, v]], true);
    changed();
    return true;
  }
  // Narration for everyone (v124): the room's narration on or off for every headset and page in it, whatever each headset
  // set for itself (vg moves on, so their own go); false outside a room (nothing is set)
  function setVoiceAll(on) {
    const L = look();
    if (!L || !setLook({ voice: !!on, vg: (L.vg || 0) + 1 })) return false;
    log('narration for everyone', { on: !!on, vg: (L.vg || 0) + 1 });
    return true;
  }
  // Panels per story (HOST.panels: shown, controls only or hidden) and each story's lock: in a room each station's, for
  // everyone at its circle (key st.<id>.ui: { panels, lock, story, by, at }; a station without it, or with one written for
  // its story before it changed: shown, not locked), set from a headset's menu at that station or from the page's dialog
  // for any station, and never refused by the circles lock. A station given another story loses it with its other keys
  // (the relay's epoch rule). The story's lock (Lock this story): the grip moving, turning or resizing the station's scene
  // and moving or tilting its panel is refused for everyone at its circle (HOST.room.gripLocked there, and its panels say
  // so); the circles stay as the circles lock has them
  const PANELS = ['shown', 'controls', 'hidden'], kUi = id => 'st.' + id + '.ui';
  const uiOf = s => { const v = s && val(kUi(s.id)); return v && typeof v === 'object' && ofStory(v, s) ? v : null; };
  function stPanels(s) {
    const v = uiOf(s);
    return v && PANELS.includes(v.panels) ? v.panels : 'shown';
  }
  const stLocked = s => { const v = uiOf(s); return !!(v && v.lock === true); };   // (this circle's own: every write and toggle reads it)
  // The room's story lock (plan row RL, FORMAT networks-79; the owner, 16 December 2026: "lock all story panels switch in
  // shared rooms", "panel and scene but its possible to only lock the panels or only lock the scenes", "also make one
  // that only locks the story panels in place while the content can still move"): key storylock ({ mode, by, at }, mode
  // 'all', 'panels' or 'scenes'; '' or absent: off), one switch for every circle in the room, the ones added later and every
  // pick at an All stories circle too (no st.<id> key: the relay's epoch rule leaves it). While it holds it wins over each
  // circle's own lock (stLocked, kept as written and back once it goes off): 'all' the grip on the scene and the panel and
  // Recenter, 'panels' the panel only (the scene still carried, sized and turned; Recenter brings back the scene alone),
  // 'scenes' the scene and Recenter (the panel still carried). Not at the studio's circles, which keep their own Lock this
  // story (its editing, items and sends are never the room lock's). Presenter mode: the presenter is held by it too.
  // Set from a full menu's Circles tab or a page's Shared dialog, by anyone, as Lock circles; never refused by either lock
  const SLM = ['all', 'panels', 'scenes'];
  // (only mode is read: an unknown mode or a value that is no object reads as off; by and at are for the log and people)
  const roomLock = () => { const v = val('storylock'); return v && typeof v === 'object' && SLM.includes(v.mode) ? v.mode : ''; };
  const roomLockAt = s => (s && (HOST.page(s.story) || {}).lock !== 'own' ? roomLock() : '');
  // the lock that holds at a station for a grip on kind ('panel' the panel, any other the scene). No kind: locked while
  // either is, under every mode ('panels' and 'scenes' too): for a caller that cannot say what its grip moves (the API's
  // stationLock, the studio's, whose circles the room lock never reaches). A story's grip always names its kind, or
  // Panels only would hold its scene and Scenes only its panel
  function lockedAt(s, kind) {
    const m = roomLockAt(s);
    if (!m) return stLocked(s);
    return m === 'all' || !kind || (m === 'panels') === (kind === 'panel');
  }
  // Recenter refused there (the room's 'panels' lets it bring back the scene alone)
  const recLocked = s => { const m = roomLockAt(s); return m ? m !== 'panels' : stLocked(s); };
  function setRoomLock(mode) {
    if (!C.code) return false;
    const m = SLM.includes(mode) ? mode : '';
    if (m === roomLock()) return true;
    publish([['storylock', { mode: m, by: C.id, at: Math.round(now()) }]]);   // (off: mode '', the room's keys outside a station are never deleted)
    log('room story lock', { mode: m || 'off' });
    sfx(m ? 'lock' : 'unlock', menuAt());
    changed();
    return true;
  }
  // what a person is told at a locked station (the hint, Recenter's notice): a visitor's limited menu has no lock to undo
  const lockSay = s => {
    const m = roomLockAt(s), lim = menuLimited();
    if (!m) return lim ? 'This story is locked: nothing here moves.' : 'This story is locked: unlock it in the menu to move things.';
    const what = { all: 'The stories are locked for the room: nothing here moves.', panels: 'The story panels are locked for the room.', scenes: 'The scenes are locked for the room.' }[m];
    return what + (lim ? '' : ' Unlock them in the menu, under Circles.');
  };
  // (one key for both: a write keeps the other's value)
  function setUi(id, o, what) {
    const s = C.stById.get(id);
    if (!C.code || !s) return false;
    const v = { panels: o.panels || stPanels(s), lock: typeof o.lock === 'boolean' ? o.lock : stLocked(s), story: s.story, by: C.id, at: Math.round(now()) };
    publish([[kUi(id), v]]);
    log(what, { st: id, panels: v.panels, lock: v.lock });
    changed();
    return true;
  }
  const setStPanels = (id, v) => PANELS.includes(v) && setUi(id, { panels: v }, 'panels');
  // A station's copy (v170, FORMAT networks-54; tools/engine/SPEC.md "The address and the room"): st.<id>.arr = { v, story,
  // by, at }, v the name of a copy of its story on the relay (an arrangement: its timing and places, never code), written
  // by whoever opens a copy at that station (or saves one there: at moves on, so every device reads it again) and gone
  // with the station's other keys when it shows another story; absent (or v ''): the story as its own. Every device at
  // the station reads the copy from the relay and plays it (HOST.arrange, index.html); the arrangement itself is never
  // in the room. Never refused by the circles lock (a station's own matter, as its panels are)
  const kArr = id => 'st.' + id + '.arr';
  const okArr = n => typeof n === 'string' && /^[A-Za-z0-9_][A-Za-z0-9 _.-]{0,63}$/.test(n);
  function arrOf(id) {
    const s = C.stById.get(id), v = s && !s.kind && val(kArr(id));
    return v && typeof v === 'object' && ofStory(v, s) && okArr(v.v) ? { v: v.v, at: Number.isFinite(v.at) ? v.at : 0, by: typeof v.by === 'string' ? v.by : '' } : null;
  }
  function setArr(id, name) {
    const s = C.stById.get(id);
    if (!C.code || !s || s.kind || (name && !okArr(name))) return false;
    publish([[kArr(id), name ? { v: name, story: s.story, by: C.id, at: Math.round(now()) } : null]]);
    log('station copy', { st: id, on: !!name });
    changed();
    return true;
  }
  const setStLock = (id, on) => { const ok = setUi(id, { lock: !!on }, 'story lock'); if (ok) sfx(on ? 'lock' : 'unlock', menuAt()); return ok; };
  // Recenter at a station (the story panel's button and the menu's; the owner, 30 October 2026: "Recenter in ar room mode
  // with the circles should bring panel and 3d model to the starting position"): the station's place and panel keys go
  // (absent, they are where the story puts them), so its scene (offset, size, turn) and its panel glide back there for
  // everyone at its circle, as any move from the room does; in explore mode the view goes back to where the story itself
  // put it here (VW.home) and goes out as a view after a flight does. Refused while its story is locked, as the grip is
  // (the room's story lock: refused by 'all' and 'scenes'; 'panels' brings back the scene alone)
  function recenterStation() {
    const L = sesSt();
    if (!L || !placing()) return false;
    if (recLocked(L)) {
      if (roomLockAt(L)) notice('Locked for the room', lockSay(L), 3500);
      else notice('This story is locked', menuLimited() ? 'It cannot be recentered while it is locked.' : 'Unlock it in the menu, under Circles (Story locked: unlock), to recenter it.', 3500);
      return false;
    }
    if (presBlocked()) { presSay(-1); return false; }   // (presenter mode: only the presenter recenters it for everyone)
    const pk = roomLockAt(L) !== 'panels';   // (the room's panels lock: the scene alone comes back, the panel stays)
    BUF.delete(kPlace(L.id)); if (pk) BUF.delete(kPanel(L.id));
    publish(pk ? [[kPlace(L.id), null], [kPanel(L.id), null]] : [[kPlace(L.id), null]]);
    const H = VW.home, A = C.hook && C.hook.APP;
    if (H && H.id === L.id && H.story === L.story && A && A.mode === 'explore' && C.hook.setView) guarded(() => { try { C.hook.setView(H.v.slice()); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.setView', e); } });
    log('recenter', { st: L.id });
    return true;
  }
  // for HOST.panels: at a station of this story (a headset in its circle, a page following it), the station's; else null
  const panelsAt = key => { const L = sesSt(); return C.code && L && L.story === key ? stPanels(L) : null; };   // (kept while a link moves or reconnects)
  const setPanels = (key, v) => !!panelsAt(key) && setStPanels(sesSt().id, v);
  // Arrange all: every story in two rows in front of you (half, rounded up, in front), spots 2.4 m apart,
  // every station facing away from you, so its content floats beyond its spot and faces your side; a story that
  // already has a station keeps it (moved, its state kept)
  function arrange(b) {
    if (refused('arrange')) return;
    b = b || base();
    const n = HOST.list.length, front = Math.ceil(n / 2), pairs = [], used = new Set(), [fx, fz] = fwd(b.yaw), rx = -fz, rz = fx;
    HOST.list.forEach((m, i) => {
      const row = i < front ? 0 : 1, k = row ? n - front : front, j = row ? i - front : i;
      const side = (j - (k - 1) / 2) * ROW.gap, ahead = ROW.ahead + row * ROW.back;
      const old = C.st.find(s => s.story === m.key && !s.kind && !used.has(s.id)), id = old ? old.id : rid(5);
      used.add(id);
      pairs.push(['st.' + id, { story: m.key, x: r3(b.x + ahead * fx + side * rx), z: r3(b.z + ahead * fz + side * rz), yaw: r3(b.yaw) }]);
      if (!old) pairs.push([kPlay(id), startClock()]);
    });
    // (a second station of a story goes; one of a story this device does not know, of the Experiments set (v188: placed
    // only by Add), of a page that is not a story, such as the studio, and the shell's own kinds, All stories and Back to the lobby, stay where
    // they are: never part of Arrange all)
    for (const s of C.st) if (!used.has(s.id) && !s.kind && HOST.list.some(m => m.key === s.story)) pairs.push(['st.' + s.id, null]);
    log('arrange', { stations: n });
    publish(pairs.concat(arcEnd()));   // (the room's arc becomes a circle where it stands, in the same batch)
    // a soft thunk at each new spot, one after another along the rows (on a screen from left to right)
    pairs.filter(([k, v]) => ST_RE.test(k) && v).forEach(([, v], i) => {
      const side = (i % front - (front - 1) / 2) / Math.max(1, front / 2);
      sfx('place', roomAt(v.x, 0.05, v.z), { delay: i * 0.07, gain: 0.7, force: true, pan: side * 0.5 });
    });
  }
  // what Add offers (the page's picker, the headset's Add page): every story (the Experiments set's too, after the main
  // set's: HOST.stories; never placed by Arrange all), then the pages that are not stories (the
  // studio; the design room's table until v217, parked), which only Add and the menu's Studio button place, never Arrange all
  // (and then the shell's own kinds: All stories and Back to the lobby)
  // (and after the studio its relay's scenes, one entry each: SCN, below)
  const addable = () => {
    const all = HOST.stories(), ex = (self.STORY_EXTRA || []).filter(m => m && m.key && !all.some(x => x.key === m.key));
    const sc = m => { const p = HOST.page(m.key), st = meta(m.key); return p && p.scenes && st && !st.unknown ? SCN.list.map(n => ({ key: m.key, scene: n, title: p.title + n, kick: st.kick, col: st.col })) : []; };
    return all.concat(...ex.map(m => [m].concat(sc(m))), [KINDS.all, KINDS.lobby]);
  };
  const addName = m => (HOST.stories().includes(m) || m.kind || m.scene ? m.title : m.kick || m.title);
  // an entry's value in the page's picker and its button's id in the headset's (add:<it>): a scene's 'scene:<name>'
  const addVal = m => (m.scene ? 'scene:' + m.scene : m.key);
  const addOne = (v, b) => (/^scene:/.test(v) ? addScene(v.slice(6), b) : add(v, b));
  // Studio scenes as circles (v118; the owner, 5 November 2026: "add scenes as possible circles"). Add (the page's picker,
  // the headset's Add here page) lists after the studio one entry per scene of the studio's relay (relayFind, then GET
  // /api/scenes with its password: asked again whenever the picker or the page opens, at most every 3 s; none without a
  // relay, from a relay without scenes or one that refuses). Such an entry makes a studio circle for that scene in one
  // batch: st.<id> = { story: 'studio', sc: true, x, z, yaw } (sc: made for a scene, the shell's own mark, kept by every
  // move: stVal), its clock and its state, st.<id>.x = { scene } (the studio's own field and nothing else: the studio at a
  // station whose state names a scene and holds no items opens it and writes its saved layout, every device alike).
  // Several studio circles may stand in a room; each one's title wherever the shell names a station is "Studio: <scene>"
  // while its state names one (sceneOf: also a plain circle's once a scene is picked there)
  const SCN = { list: [], at: -1e9, busy: null };
  // the page whose circles take the relay's scenes (its room's scenes: the studio; '' none, an older list.js)
  const scenesKey = () => HOST.pages().find(k => HOST.page(k).scenes) || '';
  function scenesFetch() {
    if (SCN.busy) return SCN.busy;
    if (performance.now() - SCN.at < 3000) return Promise.resolve(SCN.list);
    const m = meta(scenesKey());
    if (!m || m.unknown || !C.code) return Promise.resolve(SCN.list);
    SCN.busy = (async () => {
      let list = [];
      try {
        const f = await relayFind();
        if (f && C.relay) {
          const r = await api('scenes');
          if (r.ok && r.j && Array.isArray(r.j.scenes)) list = r.j.scenes.map(x => (x && typeof x.name === 'string' ? x.name : '')).filter(n => n && n.length <= 64).slice(0, 200);
          // (a copy of a story is no scene to place things in: v170, HOST.arrange; decided by its layout, as the shell's
          // list of copies read it, never by its name alone)
          if (HOST.arrange && HOST.arrange.isCopy) {
            try { if (HOST.arrange.list) await HOST.arrange.list(); } catch (e) { /* none read: none hidden */ }
            list = list.filter(n => !HOST.arrange.isCopy(n));
          }
        }
      } catch (e) { /* none: no relay, or it did not answer */ }
      const was = SCN.list.join('/');
      SCN.list = list; SCN.at = performance.now(); SCN.busy = null;
      if (list.join('/') !== was) { log('scenes', { count: list.length }); changed(); }
      return list;
    })();
    return SCN.busy;
  }
  // the scene a studio circle's state names ('' none, or not a studio circle)
  function sceneOf(s) {
    if (!s || s.kind || !(HOST.page(s.story) || {}).scenes) return '';
    const v = val(kX(s.id));
    return v && typeof v === 'object' && typeof v.scene === 'string' ? v.scene.slice(0, 64) : '';
  }
  function addScene(name, b) {
    const key = scenesKey(), m = meta(key);
    name = String(name || '');
    if (!C.code || !m || m.unknown || !name || name.length > 64 || refused('add')) return '';
    b = b || base();
    const id = rid(5);
    // (the station, its clock and the scene in one batch; the room's arc becomes a circle where it stands, as for any Add)
    publish([['st.' + id, { story: key, sc: true, x: r3(b.x), z: r3(b.z), yaw: r3(b.yaw) }], [kPlay(id), startClock(key)], [kX(id), { scene: name }]].concat(arcEnd()));
    sfx('place', roomAt(b.x, 0.05, b.z));
    log(key + ' scene added', { st: id, scene: name });
    return id;
  }
  // Add a station here: one story at your feet, facing where you face (or an All stories circle, showing its cards, Own
  // stories; or a lobby circle)
  function add(story, b) {
    const kd = KINDS[story];
    if (!meta(story) || meta(story).unknown || refused('add')) return '';
    b = b || base();
    const id = rid(5);
    // (the first other circle: the room's arc becomes a circle where it stands, in the same batch)
    publish((kd ? [['st.' + id, stVal({ story, kind: story, sync: false }, b)]] : [['st.' + id, { story, x: r3(b.x), z: r3(b.z), yaw: r3(b.yaw) }], [kPlay(id), startClock(story)]]).concat(arcEnd()));
    sfx('place', roomAt(b.x, 0.05, b.z));
    return id;
  }
  function move(id, b) {
    const s = C.stById.get(id);
    if (!s || refused('move')) return;
    b = b || base();
    publish([['st.' + id, stVal(s, b)]]);
    sfx('place', roomAt(b.x, 0.05, b.z));
  }
  function remove(id) {
    const N = sameNow();
    if (N && N.s.id === id) { sameSay('remove'); return; }   // (Everyone into one story's circle stays while it holds)
    if (C.stById.has(id) && !refused('remove')) publish([['st.' + id, null]]);
  }
  // a page that is not a story here (the menu's Studio button in a room): a station of it at your feet,
  // facing your way, or the room's one moved here when it has one (not a pile of them); refused while the
  // circles are locked. The studio (v118: a room may hold several studio circles, one for each scene, from Add): the room's
  // plain studio circle (one not made for a scene, sc; told by how it was made, never by its state, which names a scene as
  // soon as one is picked there) moved here, the first by id when there are several, whatever circles of scenes stand
  // beside it; else a new plain studio circle at your feet
  const pageOne = key => C.st.find(s => s.story === key && !s.kind && !s.sc) || null;
  function pageHere(key, b) {
    const has = pageOne(key);
    if (!C.code || refused(has ? 'move' : 'add')) return '';
    if (!has) { const id = add(key, b); if (id) log(key + ' here', { st: id, added: true }); return id; }
    move(has.id, b);
    log(key + ' here', { st: has.id, moved: true });
    return has.id;
  }

  // ----------------------------------------------------- the story's hooks --
  // A story's object: collab: { APP, scene, state, apply, effect, hover, panel }. The shell wraps APP's
  // seek, togglePlay, enterExplore and enterStory to publish the station's clock, applies the room's clock,
  // polls state() five times a second and publishes it when it changed, and passes remote values to apply().
  function attachCheck() {
    const cur = HOST.cur;
    if (cur !== C.cur) { C.cur = cur; C.hook = (cur && cur.collab) || null; C.ready = false; }
    // (v268: no story but the shell's own Stories screen: the overlay hangs in its scene, HOST.stage(); C.ready stays false,
    // so nothing of a story's hooks is read. A stage that went away without detach() takes the overlay with it.)
    if (!C.hook) {
      const st = !cur && typeof HOST.stage === 'function' ? HOST.stage() : null;
      if (st && (!OV.root || OV.root.parent !== st)) { hang(st); if (C.stage !== st) { C.stage = st; log('attach stage', {}); } }
      else if (!st && C.stage && OV.root && OV.root.parent === C.stage) { C.stage.remove(OV.root); C.stage = null; }
      return;
    }
    if (C.ready) return;
    let sc = null;
    if (typeof C.hook.scene === 'function') try { sc = C.hook.scene(); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.scene', e); }
    if (!sc) return;
    C.ready = true;
    wrap(C.hook.APP);
    hang(sc);
    const L = sesSt();
    log('attach', { story: HOST.curKey, st: L ? L.id : '' });
    if (L && L.story === HOST.curKey) { clockApply(true); stateApply(); PL.id = ''; }
  }
  // the shell calls this before a story is disposed: take the overlay out of its scene
  function detach() {
    if (OV.root && OV.root.parent) OV.root.parent.remove(OV.root);
    // (v137: the Story tab's two planes let the old story's panel textures go, and their canvases with them; the next story's
    // are taken as mirrorStep shows them)
    if (OV.mirror) for (const m of Object.values(OV.mirror)) { m.visible = false; if (m.material.map) { m.material.map = null; m.material.needsUpdate = true; } }
    PNL.mirror = null;
    C.cur = null; C.hook = null; C.ready = false; C.stage = null;
    STV.k = ''; STV.fk = '';   // (plan row SF: the next copy's state version read afresh, svHere)
  }
  const guarded = fn => { C.guard++; try { return fn(); } finally { C.guard--; } };
  function wrap(A) {
    if (!A || A.__shared) return;
    A.__shared = true;
    for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
      const f = A[name];
      if (typeof f !== 'function') continue;
      A[name] = function (...args) {
        if (name === 'togglePlay' && !C.guard && catchUp()) return undefined;
        const r = f.apply(A, args);
        clockPublish();
        return r;
      };
    }
  }
  const synced = L => !!(L && C.ready && C.hook && L.story === HOST.curKey);
  const playOf = L => { const v = val(kPlay(L.id)); return v && typeof v === 'object' && (v.mode === 'story' || v.mode === 'explore') ? v : null; };
  // the story time a station's clock says now: at relay time `at` it was at `t`, and runs on while playing
  const expected = P => (P.mode === 'story' && P.playing ? (+P.t || 0) + Math.max(0, now() - (+P.at || 0)) / 1000 : +P.t || 0);
  // a person's action (play, pause, a jump, a mode change): the station's new clock, for everybody.
  // Not while applying the room's clock, and not for what a headset does by itself when it starts or wakes.
  // At most one write every 100 ms (a drag along the timeline), the last one always sent a moment later.
  function clockPublish() {
    const L = sesSt();
    if (!synced(L) || C.guard || C.hush) return;
    const t = performance.now();
    if (t - C.clockAt < 100) {
      if (!C.clockT) C.clockT = setTimeout(() => { C.clockT = 0; const M = sesSt(); if (M && M.id === L.id) clockPublish(); }, 100 - (t - C.clockAt));
      return;
    }
    C.clockAt = t;
    const A = C.hook.APP, playing = A.mode === 'story' && !!A.playing;
    publish([[kPlay(L.id), { mode: A.mode, t: r3(A.t), playing, at: playing ? Math.round(now()) : 0 }]]);
  }
  // play pressed on a story that is paused here only (the Stories screen, a headset taken off) while its
  // station plays: join the station's clock instead of starting it again from here
  function catchUp() {
    const L = sesSt();
    if (!synced(L)) return false;
    const P = playOf(L), A = C.hook.APP;
    if (!P || !P.playing || P.mode !== 'story' || A.mode !== 'story' || A.playing) return false;
    guarded(() => { A.playing = true; A.seek(expected(P)); });
    log('catch up', { st: L.id });
    return true;
  }
  // the room's clock, applied here: the mode, playing or paused, and the time if it drifted more than 0.25 s.
  // remote: a new value from the room (applied in full); else the five-times-a-second check, which leaves a
  // pause made here alone (the Stories screen, the page's start screen) but stops a story that plays by itself
  function clockApply(remote) {
    const L = sesSt();
    if (!synced(L)) return;
    const P = playOf(L), A = C.hook.APP;
    if (!P) return;
    const want = expected(P);
    let did = '';
    guarded(() => {
      if (P.mode === 'explore') {
        if (A.mode !== 'explore') { A.t = +P.t || 0; A.enterExplore(); did = 'explore'; }
        return;
      }
      if (A.mode !== 'story') { A.enterStory(want); A.playing = !!P.playing; did = 'story'; return; }
      // a page on its Stories screen keeps its story paused (play there would start the narration behind it)
      if (A.playing !== !!P.playing && (remote || A.playing) && !(P.playing && HOST.picking)) { A.playing = !!P.playing; did = P.playing ? 'play' : 'pause'; }
      if (A.playing === !!P.playing && Math.abs(A.t - want) > DRIFT) { A.seek(want); did = did || 'jump'; }
    });
    if (did) {
      log('clock', { st: L.id, did, to: r3(want), remote: !!remote });
      // a mode change here was the room's: the room's explore state goes with it (what entering a mode did to the
      // controls here is not this page's to publish)
      if (did === 'explore' || did === 'story') { if (val(kX(L.id)) !== undefined) stateApply(); else rebase(L); }
    }
  }
  function rebase(L) {
    try { if (C.hook.state) { const s = C.hook.state(); C.synced.set(kX(L.id), J(s)); C.xb = { id: L.id, v: s }; } } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.state', e); }
  }
  // the station's explore state, applied here. A new value from the room (remote) merges, field by field (the
  // top level of state()), with what changed here since the last value both knew (C.xb, the base): our changes
  // stay, and the merged state goes out, so two people changing different controls at once both keep theirs.
  // Otherwise (a station chosen, a story attached, a mode change) the room's value is shown as it is.
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  // A story's state version (plan row SF, FORMAT networks-79; the owner, 16 December 2026, "Story state without FORMAT";
  // docs/agents/shared-rooms.md "A story's state version"): the state's own v, the story's COLLAB_V, which every story that
  // states one already sends (the XDEF parts and its own functions alike); 0 for a story that states none (soil, the
  // flock, the studio: COLLAB_V starts at 1, so adding one tells the copies apart). A story package can change on its own,
  // so two devices on one shell may hold two copies of a story: where the room's state at a station is of another version
  // than this copy's, this device never applies it and never merges with it. Older here: nothing goes out over it either
  // (the room's newer state stays), the story is fetched again (HOST.live.older: swapped in at once when the site has the
  // newer copy, else asked, Reload) and the view is not shared. Newer here: this copy's state goes out over it, as at a
  // station with no state yet (versions only rise, so a station whose state came from an older copy is never left with
  // nobody able to write it once every device has updated); the older copies there then say so in their turn.
  // (a version is a whole number from 1; anything else, or none, is 0: a story's state never uses a top-level v otherwise,
  // tools/packages/check.mjs warns)
  const svInt = x => (Number.isInteger(x) && x > 0 ? x : 0);
  const svOf = s => (isObj(s) ? svInt(s.v) : 0);
  // (v, k: this copy's version and the story it was read from, by its last state(); st, story: the station last compared,
  // '<id>|<story>', and its story; d: that comparison)
  // fk, ft: the story whose state() threw last and when, so a throwing state() is not asked again for SV_RETRY ms (an
  // effect heard twice a second would call it each time; the review of the second modularity review's row 7)
  const STV = { v: null, k: '', st: '', story: '', d: '', said: '', fk: '', ft: 0 }, SV_RETRY = 2000;
  const svMine = s => { STV.k = HOST.curKey || ''; return (STV.v = svOf(s)); };
  const svSt = L => L.id + '|' + L.story;
  // this copy's version of a story: as its last state() gave it, read again where that was another story's (a story swapped
  // in, a new station: the view must not wait for the next poll); null: not to be had (not the story on show, not ready)
  function svHere(story) {
    if (STV.k === story && STV.v !== null) return STV.v;
    if (!story || story !== HOST.curKey || !C.hook || !C.hook.state) return null;
    if (STV.fk === story && performance.now() - STV.ft < SV_RETRY) return null;   // (it threw a moment ago: not asked again yet)
    try { return svMine(C.hook.state()); } catch (e) { STV.v = null; STV.fk = story; STV.ft = performance.now(); if (HOST.storyFault) HOST.storyFault('collab.state', e); return null; }
  }
  // '' the same (or no state there yet, or this copy's not to be had), 'older' this copy is older than the room's, 'newer'
  function svCmp(L, room) {
    if (room === undefined || room === null || STV.v === null) return '';
    const r = svOf(room);
    return r === STV.v ? '' : STV.v < r ? 'older' : 'newer';
  }
  // the station compared last left behind (another station or story, the lobby, out of the room): its question goes (a
  // Later given it holds, should it come back)
  function svDrop() {
    const was = STV.d, story = STV.story;
    Object.assign(STV, { st: '', story: '', d: '', said: '' });
    if (was !== 'older') return;
    log('story state: left', { story });
    try { if (HOST.live && HOST.live.settle) HOST.live.settle('story', story, true); } catch (e) { /* no live updates */ }
  }
  // (the pump's, five times a second, in a room or not)
  function svGone() {
    if (!STV.d) return;
    const S = C.code ? sesSt() : null;
    if (!S || svSt(S) !== STV.st) svDrop();
  }
  // the comparison at the station now (from the shell's poll and the room's changes), said once per station and versions;
  // an older copy that matches again shows the room's state at once (its own was never sent): true then
  function svStep(L, d, room, applying) {
    const st = svSt(L);
    if (STV.st !== st) svDrop();   // (another station, or the station's story another: the last one's question goes first)
    const was = STV.d;
    STV.st = st; STV.story = L.story; STV.d = d;
    if (d) {
      const said = st + '|' + svOf(room) + '|' + STV.v;
      if (STV.said !== said) { STV.said = said; log('story state: another copy', { st: L.id, story: L.story, was: d, room: svOf(room), mine: STV.v }); }
      // (the question only while this station is still older here when the packages' index has been read again)
      if (d === 'older') try { if (HOST.live && HOST.live.older) HOST.live.older(L.story, () => STV.st === st && STV.d === 'older'); } catch (e) { /* no live updates */ }
    } else if (was) {
      STV.said = '';
      if (was !== 'older') return false;   // (a newer copy's own state now the room's: as it should be)
      log('story state: the same copy again', { st: L.id, story: L.story });
      try { if (HOST.live && HOST.live.settle) HOST.live.settle('story', L.story); } catch (e) { /* no live updates */ }
      if (!applying) { stateApply(); return true; }
    }
    return false;
  }
  function stateApply(remote) {
    const L = sesSt();
    if (!synced(L) || !C.hook.apply) return;
    const k = kX(L.id), e = C.keys.get(k), v = remote ? (e ? e.v : undefined) : val(k);
    if (v === undefined || v === null) return;
    if (C.hook.state) { try { svMine(C.hook.state()); } catch (err) { STV.v = null; if (HOST.storyFault) HOST.storyFault('collab.state', err); } }   // (this copy's, as it is now: a story swapped in meanwhile)
    const d = svCmp(L, v);
    if (d) { C.xb = null; svStep(L, d, v); return; }   // (another copy's state: never applied, never merged)
    if (STV.st === svSt(L) && STV.d) svStep(L, '', v, true);
    let M = v, mine = [];
    const pb = presBlocked();   // (presenter mode: a held headset keeps nothing of its own; the room's value as it is)
    if (remote && !pb && C.xb && C.xb.id === L.id && isObj(v) && isObj(C.xb.v) && C.hook.state) {
      let cur;
      try { cur = C.hook.state(); } catch (err) { cur = null; if (HOST.storyFault) HOST.storyFault('collab.state', err); }
      if (isObj(cur)) {
        for (const f of Object.keys(cur)) if (J(cur[f]) !== J(C.xb.v[f]) && J(cur[f]) !== J(v[f])) mine.push(f);
        if (mine.length) { M = Object.assign({}, v); for (const f of mine) M[f] = cur[f]; }
      }
    }
    C.xb = { id: L.id, v: e ? e.v : v };
    guarded(() => { try { C.hook.apply(M); } catch (err) { log('apply failed', { e: err.message }); if (HOST.storyFault) HOST.storyFault('collab.apply', err); } });
    // our own write still on its way lands after this one, so it must carry the merged state too
    const p = remote && C.pending.get(k);
    if (!pb && (mine.length || (p && J(p.v) !== J(M)))) { log('state merged', { st: L.id, kept: mine }); publish([[k, M]], true); }
    else C.synced.set(k, J(v));   // a remote value becomes the last synced value
    log('state', { st: L.id });
  }
  // (v223: a story that gives the same object again while nothing in it changed, the studio's roomState, is turned into
  // text once, not every frame; once a second all the same, so a value changed in place still goes out)
  const SPOLL = { v: undefined, s: '', at: 0 };
  function statePoll() {
    const L = sesSt();
    if (!synced(L) || !C.hook.state) return;
    let s;
    try { s = C.hook.state(); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.state', e); return; }
    if (s === undefined) return;
    const k = kX(L.id), t = clock();
    svMine(s);
    // (plan row SF: an older copy than the room's state here sends nothing over it, a newer one sends its own as ever)
    const room = val(k), d = svCmp(L, room);
    if ((d || (STV.st === svSt(L) && STV.d)) && svStep(L, d, room)) return;
    if (d === 'older' || (d && presBlocked())) return;
    if (s !== SPOLL.v || !(s && typeof s === 'object') || t - SPOLL.at > 1000) { SPOLL.v = s; SPOLL.s = sig(k, s); SPOLL.at = t; }
    // (presenter mode, PR: a headset that is not the presenter changes nothing of the story for the room, by whatever way
    // its own copy changed (a key, a story's own control the shell does not see): nothing goes out, and its copy is put back
    // to the room's, at most once a second; not again while it reads as it did just after the last put back of the same
    // value (a state that does not come back the same: no apply a second for nothing)
    if (presBlocked()) {
      const v = val(k), rs = v !== undefined && v !== null ? sig(k, v) : '';
      if (rs && SPOLL.s !== rs && !(PRS.putR === rs && PRS.putL === SPOLL.s) && t - PRS.put > 1000) {
        PRS.put = t; PRS.putR = rs;
        log('presenter: put back', { st: L.id });
        stateApply();
        try { PRS.putL = sig(k, C.hook.state()); } catch (e) { PRS.putL = ''; if (HOST.storyFault) HOST.storyFault('collab.state', e); }
      }
      return;
    }
    publish([[k, s, SPOLL.s]]);
  }
  // The station's panel (relative to its spot: x, y over the floor, z, yaw, and with free moving its rotation q) and its
  // scene (moved from where the story puts it, x, y, z, sized, s, and with free moving turned, q), moved here with the
  // grip (both hands on the scene resize it): they go out to the room 15 times a second while they move and are held
  // (with ts and h: 1), once more as they come to rest and once more when let go (no h), so the others see them move;
  // someone else's moves come in smoothly (below), and otherwise they glide to the room's values (and are put there at
  // once when a station is reached). Every frame, from the shell's tick.
  const PL = { id: '', held: { panel: false, globe: false }, moved: { panel: false, globe: false }, quiet: { panel: 0, globe: 0 }, at: 0 };
  const PLACE0 = { x: 0, y: 0, z: 0, s: 1, q: null };
  const SIZE = [0.25, 4];   // a scene's size: a quarter to four times the story's own
  const clampS = v => Math.min(SIZE[1], Math.max(SIZE[0], v));
  const panelHome = () => ({ x: PANEL_HOME.p[0], y: PANEL_HOME.p[1] + EYE, z: PANEL_HOME.p[2], yaw: PANEL_HOME.yaw, q: null });
  // turns (free moving) as [x, y, z, w]: the scene's (q of the place; none: not turned) and the panel's (q of the panel;
  // none: upright at its yaw). They go out to 4 decimals, w never negative (q and -q are one turn); with free moving
  // off the room's are not taken (turning it off takes them out of the room: setLook)
  const r4 = x => Math.round(x * 10000) / 10000;
  const Q1 = [0, 0, 0, 1];
  const validQ = q => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) && Math.abs(Math.hypot(...q) - 1) < 0.01;
  const qOf = q => (!q ? null : Array.isArray(q) ? (validQ(q) ? q.slice() : null) : Number.isFinite(q.w) ? [q.x, q.y, q.z, q.w] : null);   // a story's (a quaternion)
  const qOut = q => { const n = Math.hypot(...q) || 1, k = q[3] < 0 ? -1 : 1; return q.map(c => r4(k * c / n) + 0); };
  // the angle between two turns, each divided by its length first (v331: a turn sent goes out rounded to 4 decimals, so
  // its length is not 1, and the unnormalised dot read one unchanged turn as up to 0.04 radians from itself, above the
  // 0.004 and 0.005 that say a place or a menu moved); 0 when either has no length
  const qAng = (a, b) => {
    const n = Math.hypot(a[0], a[1], a[2], a[3]) * Math.hypot(b[0], b[1], b[2], b[3]);
    return n > 0 ? 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) / n)) : 0;
  };
  const yawQ = y => [0, Math.sin(y / 2), 0, Math.cos(y / 2)];
  const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
  const qSlerp = (a, b, k) => _qa.fromArray(a).slerp(_qb.fromArray(b), k).toArray();
  // (each value names its story: one written for the station's story before it changed is no longer taken)
  const ofStory = (v, L) => !v.story || v.story === L.story;
  const validPanel = (v, L) => !!(v && typeof v === 'object' && ['x', 'y', 'z', 'yaw'].every(k => Number.isFinite(v[k])) && ofStory(v, L));
  const validPlace = (v, L) => !!(v && typeof v === 'object' && ['x', 'y', 'z', 's'].every(k => Number.isFinite(v[k])) && v.s > 0 && ofStory(v, L));
  // a station's turn as this device takes it: moving freely any; (v270) with free moving off only a pure yaw, a scene spun
  // about its own upright by the sticks (x and z nothing after qOut's rounding; a panel's yaw never sends one, placeSync)
  const yawOnly = q => Math.abs(q[0]) < 1e-6 && Math.abs(q[2]) < 1e-6;
  const roomQ = v => (validQ(v.q) && (freeNow() || yawOnly(v.q)) ? v.q.slice() : null);
  const roomPanel = L => { const v = val(kPanel(L.id)); return validPanel(v, L) ? { x: v.x, y: v.y, z: v.z, yaw: v.yaw, q: roomQ(v) } : panelHome(); };
  const roomPlace = L => { const v = val(kPlace(L.id)); return validPlace(v, L) ? { x: v.x, y: v.y, z: v.z, s: clampS(v.s), q: roomQ(v) } : PLACE0; };
  // the room's explore view at a station: { v: [...], story, sv } (an array alone, or one written for another story: none;
  // plan row SF: sv, the story's state version where it states one, as its state's v; one of another version: none)
  const viewOf = (raw, L) => { const v = raw && typeof raw === 'object' && !Array.isArray(raw) ? (ofStory(raw, L) && svInt(raw.sv) === (svHere(L.story) || 0) ? raw.v : null) : raw; return Array.isArray(v) && v.length && v.every(Number.isFinite) ? v : null; };
  const viewOut = (o, L) => { const sv = svHere(L.story); return Object.assign({ v: o, story: L.story }, sv ? { sv } : {}); };

  // ------------------------------------------------------- others' moves, smooth --
  // Snapshot interpolation (the owner, 30 October 2026: "my colleague spun that and it was a bit jerky on my side"). What
  // someone moves by hand (a station's scene and panel and the explore view there, a station carried by the grip, a
  // person's head and hands) goes out at most 15 times a second (SEND), each write stamped with the relay's time (ts,
  // whole ms) and, while still held, h: 1 (the write on letting go has none). Every device keeps the last few samples of
  // each thing someone else moves and draws it where it was DELAY ago, between the two samples around that moment, so it
  // moves at the sender's own pace. (A new value chased by a glide sped up and slowed down at every arrival, and inside a
  // large network a small step of a spin is a big jump at its far side.) DELAY is two send intervals and a little: the
  // next sample is nearly always here already, even one 25 ms late. Past the last sample a held thing carries on as it
  // went for at most CARRY, then holds; one let go lands exactly where it was let go, and its samples are done with. A
  // grip here drops someone else's samples of the same thing (or letting go would pull it back). A value without ts (a
  // write by hand: Arrange all, the map, a view after a flight), a new station, its story changed or nothing newer than
  // LIVE leave it to the glide as before. Moves inside a story's collab.state() (the pass story's sea, the studio's
  // items) are not smoothed here: they come with the state, five times a second, and the story's own glide.
  const SMOOTH = { DELAY: 120, SEND: 66, KEEP: 8, GAP: 1000, LIVE: 1000, CARRY: 100 };
  const BUF = new Map();   // a moving key's samples (st.<id> carried, st.<id>.place, .panel, .view): { s: [{ ts, v, h }], seed, story }
  function bufPush(B, ts, v, h) {
    const s = B.s, last = s[s.length - 1];
    if (last && ts <= last.ts) {   // (late, or twice: older than the newest; but a let-go always lands, even stamped no later
      if (!h && last.h) s[s.length - 1] = { ts: last.ts, v, h: false };   // than the last held one by a clock measured again)
      return;
    }
    if (last && ts - last.ts > SMOOTH.GAP) s.length = 0;   // (a new move after a pause)
    if (!s.length) B.seed = true;
    s.push({ ts, v, h: !!h });
    if (s.length > SMOOTH.KEEP) s.shift();
  }
  // a new move starts from where the thing is shown here (one send interval before its first sample), not with a jump
  function bufSeed(B, v) { if (B.seed && B.s.length && v) B.s.unshift({ ts: B.s[0].ts - SMOOTH.SEND, v, h: true }); B.seed = false; }
  // the value at the render time (RT.t), mixed by mix(a, b, f) (f past 1 carries on as it went), or null: nothing newer than LIVE
  function bufAt(B, mix) {
    const s = B && B.s, n = s ? s.length : 0, t = RT.t;
    if (!n || t - s[n - 1].ts > SMOOTH.LIVE) return null;
    const last = s[n - 1];
    if (t >= last.ts) return !last.h || n < 2 ? last.v : mix(s[n - 2].v, last.v, 1 + Math.min(t - last.ts, SMOOTH.CARRY) / Math.max(1, last.ts - s[n - 2].ts));
    let i = n - 1;
    while (i > 0 && s[i - 1].ts > t) i--;
    return i ? mix(s[i - 1].v, s[i].v, (t - s[i - 1].ts) / (s[i].ts - s[i - 1].ts)) : s[0].v;
  }
  const bufDone = B => { const L = B.s[B.s.length - 1]; return !!L && !L.h && RT.t >= L.ts; };   // (landed where it was let go)
  // the render time: the relay's clock DELAY ago, run on by each frame's own time and eased towards that by at most 2 ms
  // a frame, so a new measure of the relay's clock never jolts what moves (more than 250 ms off: at once). Every frame
  const RT = { at: 0, t: 0 };
  function renderStep() {
    const p = performance.now(), want = now() - SMOOTH.DELAY;
    let t = RT.t + (p - RT.at);
    if (!RT.at || Math.abs(want - t) > 250) t = want; else t += Math.max(-2, Math.min(2, (want - t) * 0.1));
    RT.at = p; RT.t = t;
  }
  // how two samples mix: places in a straight line, sizes geometrically, turns by slerp (the shortest way), yaws by the
  // shortest angle, a view component by component (its angles in degrees in [-180, 180): unwrapped where they cross)
  const lerp = (a, b, f) => a + (b - a) * f;
  const turnBy = (a, b) => { const d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
  const MIX = {
    place: (a, b, f) => ({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z, b.z, f), s: a.s * Math.pow(b.s / a.s, f), q: a.q || b.q ? qSlerp(a.q || Q1, b.q || Q1, f) : null }),
    panel: (a, b, f) => ({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z, b.z, f), yaw: a.yaw + turnBy(a.yaw, b.yaw) * f,
      q: a.q || b.q ? qSlerp(a.q || yawQ(a.yaw), b.q || yawQ(b.yaw), f) : null }),
    station: (a, b, f) => ({ x: lerp(a.x, b.x, f), z: lerp(a.z, b.z, f), yaw: a.yaw + turnBy(a.yaw, b.yaw) * f }),
    menu: (a, b, f) => ({ p: a.p.map((x, k) => lerp(x, b.p[k], f)), q: qSlerp(a.q, b.q, f), w: lerp(a.w, b.w, f), h: lerp(a.h, b.h, f) }),   // (someone's menu shown to their circle)
    view: (a, b, f) => a.map((x, k) => { const y = b[k], w = Math.abs(x) <= 180 && Math.abs(y) <= 180 ? (y - x > 180 ? -360 : x - y > 180 ? 360 : 0) : 0; return lerp(x, y + w, f); }),
    person: (a, b, f) => ({ head: [lerp(a.head[0], b.head[0], f), lerp(a.head[1], b.head[1], f), lerp(a.head[2], b.head[2], f), ...qSlerp(a.head.slice(3), b.head.slice(3), f)],
      hands: b.hands.map((H, i) => {
        const A = a.hands[i];
        if (!A) return H;
        const d = [lerp(A[3], H[3], f), lerp(A[4], H[4], f), lerp(A[5], H[5], f)], l = Math.hypot(...d) || 1;
        return [lerp(A[0], H[0], f), lerp(A[1], H[1], f), lerp(A[2], H[2], f), d[0] / l, d[1] / l, d[2] / l, lerp(A[6], H[6], f)];
      }),
      // (the grips, left and right: places in a line, turns by slerp; one that comes or goes, as it is)
      g: [0, 1].map(i => { const A = a.g && a.g[i], H = b.g && b.g[i]; return !H ? null : !A ? H : [lerp(A[0], H[0], f), lerp(A[1], H[1], f), lerp(A[2], H[2], f), ...qSlerp(A.slice(3), H.slice(3), f)]; }) }),
  };
  // MIX.person into a person's own scratch (drawPeople, every frame for everyone in a headset: v222, no arrays made per
  // person per frame). The same numbers; what it returns is overwritten at the next call, so it is read at once and
  // never kept (bodyOf copies the grips; HOST.collab.body uses MIX.person, which makes new arrays)
  function personMixer() {
    const S = { head: [0, 0, 0, 0, 0, 0, 1], hands: [], g: [null, null] }, hs = [], gs = [[0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1]];
    return (a, b, f) => {
      const h = S.head, ah = a.head, bh = b.head;
      for (let j = 0; j < 3; j++) h[j] = lerp(ah[j], bh[j], f);
      _qa.fromArray(ah, 3).slerp(_qb.fromArray(bh, 3), f).toArray(h, 3);
      S.hands.length = b.hands.length;
      for (let i = 0; i < b.hands.length; i++) {
        const H = b.hands[i], A = a.hands[i];
        if (!A) { S.hands[i] = H; continue; }
        const o = hs[i] || (hs[i] = [0, 0, 0, 0, 0, 0, 0]), dx = lerp(A[3], H[3], f), dy = lerp(A[4], H[4], f), dz = lerp(A[5], H[5], f), l = Math.hypot(dx, dy, dz) || 1;
        o[0] = lerp(A[0], H[0], f); o[1] = lerp(A[1], H[1], f); o[2] = lerp(A[2], H[2], f); o[3] = dx / l; o[4] = dy / l; o[5] = dz / l; o[6] = lerp(A[6], H[6], f);
        S.hands[i] = o;
      }
      for (let i = 0; i < 2; i++) {
        const A = a.g && a.g[i], H = b.g && b.g[i];
        if (!H || !A) { S.g[i] = H || null; continue; }
        const o = gs[i];
        for (let j = 0; j < 3; j++) o[j] = lerp(A[j], H[j], f);
        _qa.fromArray(A, 3).slerp(_qb.fromArray(H, 3), f).toArray(o, 3);
        S.g[i] = o;
      }
      return S;
    };
  }
  // a moving key's value as it is drawn (its story is checked where it is used), or null: not a move (no ts), so the glide
  const SAMPLE = {
    place: v => (validPlace(v, v) ? { x: v.x, y: v.y, z: v.z, s: clampS(v.s), q: roomQ(v) } : null),
    panel: v => (validPanel(v, v) ? { x: v.x, y: v.y, z: v.z, yaw: v.yaw, q: roomQ(v) } : null),
    view: v => (Array.isArray(v.v) && v.v.length && v.v.every(Number.isFinite) ? v.v.slice() : null),
    station: v => (['x', 'z', 'yaw'].every(k => Number.isFinite(v[k])) ? { x: v.x, z: v.z, yaw: v.yaw } : null),
  };
  // someone else's write of a moving key (onSet): a sample, or the end of its samples
  function smoothIn(k, v) {
    const m = SM_RE.exec(k), w = m && (m[2] || 'station');
    if (!w) return;
    const p = v && typeof v === 'object' && Number.isFinite(v.ts) ? SAMPLE[w](v) : null;
    const sv = p && w === 'view' ? svHere(v.story) : null;   // (plan row SF: a view of another copy's: none; another story's is checked where it is used)
    if (!p || (sv !== null && svInt(v.sv) !== sv)) { BUF.delete(k); return; }
    let B = BUF.get(k);
    if (!B || B.story !== v.story) BUF.set(k, (B = { s: [], seed: false, story: v.story }));   // (another story: anew)
    bufPush(B, v.ts, p, v.h === 1);
  }

  function placeSync(dt, t) {
    const L = sesSt();
    if (!synced(L) || !R.placing() || HOST.picking || !C.hook.panel) { PL.id = ''; return; }
    let p = null;
    if (HOST.cur && typeof HOST.cur.xrPose === 'function') try { p = HOST.cur.xrPose(); } catch (e) { if (HOST.storyFault) HOST.storyFault('xrPose', e); }
    if (!p) return;
    // (as they are here; rounded only when they go out, or easing would stall a few millimetres short). The panel's
    // yaw is its heading (its rotation's own y is not, once it is tilted or turned past 90 degrees); a turn only when
    // there is one: the scene turned, the panel tilted
    const pq = qOf(p.pq), rot = qOf(p.rot);
    let pyaw = p.pr;
    if (pq) { _v.set(0, 0, 1).applyQuaternion(_q.fromArray(pq)); if (Math.hypot(_v.x, _v.z) > 0.1) pyaw = Math.atan2(_v.x, _v.z); }
    const cur = { panel: { x: p.pp.x, y: p.pp.y + EYE, z: p.pp.z, yaw: pyaw, q: pq && qAng(pq, yawQ(pyaw)) > 0.001 ? pq : null },
      globe: { x: p.off.x, y: p.off.y, z: p.off.z, s: clampS(+p.s || 1), q: rot && qAng(rot, Q1) > 0.001 ? rot : null } };
    const room = { panel: roomPanel(L), globe: roomPlace(L) }, key = { panel: kPanel(L.id), globe: kPlace(L.id) };
    const put = (w, v) => {
      try { if (w === 'panel') C.hook.panel([v.x, v.y - EYE, v.z], v.yaw, v.q || null); else if (C.hook.place) C.hook.place([v.x, v.y, v.z], v.s, v.q || null); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.' + (w === 'panel' ? 'panel' : 'place'), e); }
    };
    if (PL.id !== L.id) {   // a station reached: as the room has it
      Object.assign(PL, { id: L.id, held: { panel: false, globe: false }, moved: { panel: false, globe: false } });
      BUF.delete(key.panel); BUF.delete(key.globe);
      put('panel', room.panel); put('globe', room.globe);
      return;
    }
    const lkP = lockedAt(L, 'panel'), lkG = lockedAt(L, 'globe'), hs = String(p.held || ''), out = [], ts = Math.round(now());   // held: what a grip holds there ('panel', 'globe'); lk: the lock on each (its own, or the room's story lock)
    for (const w of ['panel', 'globe']) {
      const lk = w === 'panel' ? lkP : lkG, held = !lk && hs.includes(w), a = cur[w], b = room[w];
      // the turns compared and eased: the panel's upright at its yaw when it has none, the scene's none
      const qa = a.q || (w === 'panel' ? yawQ(a.yaw) : Q1), qb = b.q || (w === 'panel' ? yawQ(b.yaw) : Q1), dq = qAng(qa, qb);
      // held: out to the room 15 times a second while it moves and once more as it comes to rest (h: 1: the others see
      // where it stopped rather than carry it on), and once more without h when let go (locked meanwhile: it lands where
      // it was last sent, and goes back there here); the other one, not held, goes on following the room
      if (held || PL.held[w]) {
        BUF.delete(key[w]);   // (held here: someone else's last move must not pull it back once let go)
        PL.held[w] = held;
        if (!held) PL.quiet[w] = t + 400;   // (our last write on its way)
        const was = val(key[w]);
        if (!held && lk) { if (was && was.h === 1) out.push([key[w], Object.assign(bare(was), { ts })]); continue; }   // (locked: it lands where it was last sent)
        if (held && t - PL.at < SMOOTH.SEND) continue;
        const v = w === 'panel' ? { x: r3(a.x), y: r3(a.y), z: r3(a.z), yaw: r3(a.yaw) } : { x: r3(a.x), y: r3(a.y), z: r3(a.z), s: r3(a.s) };
        if (a.q) v.q = qOut(a.q);
        const moved = Math.hypot(v.x - b.x, v.y - b.y, v.z - b.z) > 0.002 || dq > 0.004 || (w === 'panel' ? Math.abs(v.yaw - b.yaw) > 0.004 : Math.abs(v.s - b.s) > 0.002);
        if (held ? !moved && !PL.moved[w] : !moved && !(was && was.h === 1)) continue;
        PL.moved[w] = held && moved;
        out.push([key[w], Object.assign(v, { story: L.story, ts }, held ? { h: 1 } : {})]);
        continue;
      }
      if (t < PL.quiet[w]) continue;
      // someone else moving it: where they had it DELAY ago, exactly, every frame (no glide on top)
      const B = BUF.get(key[w]);
      if (B && B.story === L.story) {
        bufSeed(B, a);
        const v = bufAt(B, w === 'panel' ? MIX.panel : MIX.place);
        if (v) { put(w, v); if (bufDone(B)) BUF.delete(key[w]); continue; }   // (landed: the room's value from now on)
      }
      // the room's value glides in (the last couple of millimetres at once); a turn by slerp
      const k = 1 - Math.exp(-dt * 12), d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), q = a.q || b.q ? qSlerp(qa, qb, k) : null;
      if (w === 'panel') {
        const y = turnBy(a.yaw, b.yaw);
        if (d < 1e-6 && Math.abs(y) < 1e-6 && dq < 1e-6) continue;
        put(w, d < 0.002 && Math.abs(y) < 0.003 && dq < 0.003 ? b : { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw + y * k, q });
      } else {
        const ds = Math.abs(Math.log(b.s / a.s));
        if (d < 1e-6 && ds < 1e-6 && dq < 1e-6) continue;
        put(w, d < 0.002 && ds < 0.001 && dq < 0.003 ? b : { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, s: a.s * Math.pow(b.s / a.s, k), q });
      }
    }
    if (out.length) { PL.at = t; publish(out, true); }   // (the rest and the letting go are no new value: forced)
  }

  // The scene's view at a station in a headset (explore mode: how the story turns and sizes its scene, which is where it
  // stands in the room): shared by the headsets there, so they see it alike. A view turned here goes out while it changes
  // frame by frame (at most 15 times a second, with ts and h: 1) and once more without h when it rests; someone else's
  // comes in smoothly (put exactly where it was DELAY ago, every frame, through the story's setView(v, true), and nothing
  // goes out meanwhile, so nothing applied from the room is written back; once it has landed, turns made here go out
  // again). A view that changed at once here (after a flight: collabView is null while the camera flies) goes out plain,
  // and one from the room without ts glides in (the story's own 0.25 s glide). Screens keep their own camera; story mode
  // follows the clock. Every frame, from the shell's tick.
  // (home: where this story itself put the view here, for Recenter: the first view after none, that is explore mode begun
  // or a flight of its own landed, never one glided to from the room (glide) or turned by hand)
  const VW = { id: '', seen: '', at: 0, moving: false, gap: true, here: '', none: true, glide: '', home: null };
  function viewSync(t) {
    const L = sesSt();
    if (!synced(L) || !R.placing() || HOST.picking || !C.hook.view || !C.hook.setView) { VW.id = ''; return; }
    if (STV.st === svSt(L) && STV.d === 'older') { VW.id = ''; return; }   // (plan row SF: an older copy than the room's turns no view for it)
    const k = kView(L.id), room = viewOf(val(k), L);
    const set = (v, at) => { if (!at) VW.glide = J(v); guarded(() => { try { C.hook.setView(v, at); } catch (e) { log('view failed', { e: e.message }); if (HOST.storyFault) HOST.storyFault('collab.setView', e); } }); };
    if (VW.id !== L.id) { Object.assign(VW, { id: L.id, seen: '', at: 0, moving: false, gap: true, here: '', none: true, glide: '', home: null }); BUF.delete(k); }   // a station reached: as the room has it
    let cur = null;
    try { cur = C.hook.view(); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.view', e); return; }
    const jr = J(room), jc = J(cur);   // (v222: each turned into text once a frame, not up to five times)
    if (!cur) VW.gap = true;   // (flying, or in story mode: what comes after is no turn)
    if (cur && VW.none && !VW.glide) VW.home = { id: L.id, story: L.story, v: cur.slice() };   // (none while a view from the room glides in)
    if (cur && (VW.none || VW.glide === jc)) VW.glide = '';
    VW.none = !cur;
    const B = BUF.get(k);
    if (B && B.story === L.story && !C.pending.has(k)) {   // someone else turning it
      if (cur) bufSeed(B, cur);
      const v = bufAt(B, MIX.view);
      VW.seen = k + jr; VW.moving = false; VW.gap = !cur;
      if (v && !bufDone(B)) { set(v, true); return; }
      // landed: exactly where it was let go, and the buffer done with (a turn here goes out again from the next frame).
      // What the story shows then is the room's view here (here), never a turn made here, even if it reads a little
      // differently. Nothing newer (lapsed): it glides to the room's
      BUF.delete(k); VW.here = '';
      if (v) { set(v, true); try { VW.here = J(C.hook.view()); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.view', e); } } else if (room) set(room);
      return;
    }
    // from the room without ts (a view after a flight, the first at a station, a write by hand): it glides in
    const seen = k + jr;
    if (room && seen !== VW.seen && !C.pending.has(k)) { VW.seen = seen; VW.moving = false; if (jc !== jr) { log('view', { st: L.id }); set(room); } return; }
    // (presenter mode, PR: a headset that is not the presenter turns no view for the room: a turn of its sticks goes back to
    // the room's view at once, and nothing goes out)
    if (presBlocked()) { if (room && cur && jc !== jr && jc !== VW.here) { set(room, true); try { VW.here = J(C.hook.view()); } catch (e) { if (HOST.storyFault) HOST.storyFault('collab.view', e); } } return; }
    // turned here
    if (!cur || t - VW.at < SMOOTH.SEND) return;
    const moved = jc !== jr && jc !== VW.here;
    if (VW.gap) {   // (after a flight, or the first here: plain, the others glide to it)
      VW.gap = false; VW.moving = false;
      if (moved) { VW.at = t; VW.here = ''; publish([[k, viewOut(cur, L)]]); VW.seen = k + jc; }
      return;
    }
    if (!moved && !VW.moving) return;
    VW.at = t; VW.moving = moved; VW.here = '';
    publish([[k, Object.assign(viewOut(cur, L), { ts: Math.round(now()) }, moved ? { h: 1 } : {})]], true);
    VW.seen = k + jc;
  }

  // ------------------------------------------- the pump: five times a second --
  function pump() {
    const t = performance.now();
    if (t - C.pumpAt < 190) return;
    if (t - C.pumpAt > 1500) C.busy = clock();   // (this page was busy, or hidden: nothing heard meanwhile is no sign of silence)
    C.pumpAt = t;
    attachCheck();
    if (HL.on && t - HL.want > 3000) HL.on = false;   // (v330: the hand logs stop sampling once no run log asks for them)
    recStep();   // (v330: Record every device, the room's rec: started as it is seen, ended as it goes or this device leaves)
    if (HOST.collab) { liveStep(); talkStep(); }   // (the room's live sound and Talk: subscribed or not, v162, v178; not while this file is still being read)
    soffStep();   // (AC: the cards of the stories switched off in this room left out, and back as this device leaves it)
    svGone();   // (plan row SF: a station whose story state was another copy's, left behind: its question goes)
    // (in no room, with the dialog or the menu open: the rooms on this network looked for again now and then)
    if (!C.code) { if ((C.listing.dialog || (C.listing.menu && HOST.session)) && C.nearAt && t - C.nearAt > 15000 && !C.nearBusy) nearFind('again'); return; }
    if (HOST.listRev !== C.iconRev) { C.iconRev = HOST.listRev; for (const [k, t] of ICON.ask) if (t === Infinity) ICON.ask.delete(k); stationsChanged(); changed(); iconIdleKick(); }   // (the packages' index came, or changed: the stations' order and icons again, v222)
    if (C.local) probe(t);
    slotStep(t);   // (a peer-to-peer host: shown on its network)
    if (C.ws && C.ws.readyState === 1) {
      // (peer to peer every 2 s: a guest knows within 6 s that its host has stopped answering)
      const peer = C.via === 'peer', still = clock() - Math.max(C.heard, C.busy);
      if (t - C.pingAt > (peer || t - C.openAt < 20000 ? 2000 : 15000)) ping();
      if (peer && C.ws.role === 'guest' && still > SILENT) spareTry(t);
      else if (C.spare && still < SILENT) spareOff();
      if (clock() - C.heard > 40000) { log('silent socket'); drop('silent'); }
    }
    whoStep(t);   // (a person followed: their station first)
    arcStep(t);   // (the room's arc: everyone at it)
    sameStep();   // (Everyone into one story: everyone at its circle)
    defStep();   // (everyone's settings back to the defaults: the room's reset, Defaults on joining, the link's &fresh)
    askPump(t);   // (L1: Ask the unchecked, one headset a second)
    holdStep();   // (v329: a pick's clock held at 0 until the presser's copy has loaded, at most HOLD_MS)
    trkPump(t);   // (the PC's trackers: whether the relay has them, the dialog's list)
    const L = liveSt(), S = sesSt();
    if (synced(S) && !HOST.picking) { if (!C.clockT) clockApply(false); statePoll(); }   // (the view: every frame, viewSync)
    // a switch the room asked for that got lost (a story still loading drops a second request): ask again
    else if (L && runs(L) && L.story !== HOST.curKey && (C.mine === L.id || C.follow === L.id) && !HOST.busy && t - C.goAt > 3000) goTo(L);
    for (const [id, P] of C.pres) if (t - P.at > (P.head ? 3000 : 8000)) C.pres.delete(id);
    menusExpire(t);   // (someone's menu shown to their circle, not heard of for a while: gone)
    // a desktop says which station it follows, now and then (headsets say it with their presence)
    // (the output page: once a second, with out; never a head)
    if (!HOST.session && t - C.deskAt > (OUT.on ? 1000 : 2000)) { C.deskAt = t; fx('p.' + C.id, OUT.on ? { st: C.follow || '', kind: 'desktop', out: 1, ts: Math.round(now()) } : { st: C.follow || '' }); }
    // (v137: the page's Shared dialog, left open into a headset session, drew its map 5 times a second and built its HTML at
    // every change, for nobody to see: nothing meanwhile, once when the session ends)
    if (DLG.open && !HOST.session) { if (DLG.stale) { DLG.stale = false; renderDialog(); } drawMap(); guideList(); }
  }
  // from a timer and, in a room, from the page's frames: a page whose frames take long (software WebGL, a slow phone) can
  // starve its timers for seconds while it draws, and a page following a station then fell behind its clock. Out of a room
  // the timer alone (v218: what pump does there, the attach check, live sound and Talk, the rooms nearby, keeps 200 ms)
  function pumpFrame() { if (!C.code) { C.pumpRaf = 0; return; } pump(); C.pumpRaf = requestAnimationFrame(pumpFrame); }
  setInterval(() => { pump(); if (C.code && !C.pumpRaf) C.pumpRaf = requestAnimationFrame(pumpFrame); }, 200);

  // ------------------------------------------------------------ the overlay --
  // One group hung in the story's scene (scene coordinates are the story's local reference space): the room
  // group (its matrix is room -> local) with the previews and the other people, the shell's headset panel and
  // the notices. Shown only in a headset.
  const OV = { root: null, room: null, rings: new Map(), cards: new Map(), people: new Map(), hit: [], panel: null, note: null };
  const RC = new THREE.Raycaster();
  const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _Y = new THREE.Vector3(0, 1, 0), _Z = new THREE.Vector3(0, 0, 1);
  const FONT = (px, w) => `${w || 400} ${px}px B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
  const INK = '#e7eef8', MUTED = '#95a6bd', FAINT = '#6c7d94', CYAN = '#46d9ff';
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  // (v202) how the right stick turns, for the Stick moving row's line
  const turnSay = () => (!HOST.xr || !HOST.xr.turn ? '' : HOST.xr.turn() === 'steps' ? ', 30 degrees a flick' : ', smoothly as you push');
  function fit(ctx, s, w) { s = String(s); if (ctx.measureText(s).width <= w) return s; while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
  function wrapText(ctx, s, x, y, w, lh, max) {
    const words = String(s).split(/\s+/).filter(Boolean), lines = [];
    let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (cur && ctx.measureText(t).width > w) { lines.push(cur); cur = wd; } else cur = t; }
    if (cur) lines.push(cur);
    const L = max ? lines.slice(0, max) : lines;
    if (max && lines.length > max) L[max - 1] = fit(ctx, L[max - 1] + '…', w);
    L.forEach((l, k) => ctx.fillText(l, x, y + k * lh));
    return L.length * lh;
  }
  // a canvas on a plane, drawn again only when what it shows changes
  // (flat: a sheet fixed to the head, drawn about 1:1 and never smaller: no mipmaps, each redraw saves a whole mipmap pass and a third of its memory, v137)
  function sheet(w, h, mw, order, flat) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    if (flat) { tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(mw, mw * h / w),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
    mesh.renderOrder = order || 52;
    // (its 2D context, and with it the canvas's memory, only at its first draw: a page that never enters a headset makes none, v226)
    const S = { w, h, mw, cv, cx: null, get ctx() { return this.cx || (this.cx = cv.getContext('2d')); }, tex, mesh, regions: [], hover: null, sig: '', vis: h };
    S.at = (x, y) => { for (let k = S.regions.length - 1; k >= 0; k--) { const r = S.regions[k]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r; } return null; };
    mesh.userData.sheet = S;
    return S;
  }
  // only the top `vis` pixels of the canvas show (the panel's closed tab), its top edge staying put
  function showTop(S, vis) {
    if (S.vis === vis && S.mesh.userData.visSet) return;
    S.vis = vis; S.mesh.userData.visSet = true;
    const f = vis / S.h;
    S.tex.repeat.set(1, f); S.tex.offset.set(0, 1 - f);
    S.mesh.scale.y = f; S.mesh.position.y = -(S.mw * S.h / S.w) * f / 2;
  }
  // (each region keeps a paint of its own, so the light of what is pointed at can be drawn again alone: panelHover)
  function button(S, id, x, y, w, h, label, fn, o = {}) {
    paintButton(S, id, x, y, w, h, label, fn, o);
    // (a switch, drawn lit or not: its press sounds as turning it off or on (o.tog, when that is not what lit says: true
    // sounds as off); tog null: a plain button)
    if (fn) S.regions.push({ id, x, y, w, h, fn, label, tog: typeof o.tog === 'boolean' ? o.tog : o.tog === null ? null : typeof o.on === 'boolean' ? o.on : null, paint: () => paintButton(S, id, x, y, w, h, label, fn, o) });
  }
  function paintButton(S, id, x, y, w, h, label, fn, o) {
    const ctx = S.ctx, hov = S.hover === id && fn;
    rr(ctx, x, y, w, h, o.r || 10);
    ctx.fillStyle = o.primary ? (hov ? '#8ce9ff' : CYAN) : o.on ? 'rgba(70,217,255,0.20)' : hov ? 'rgba(149,166,189,0.30)' : 'rgba(149,166,189,0.13)';
    ctx.fill();
    if (o.on || hov) { ctx.lineWidth = 2; ctx.strokeStyle = o.on ? CYAN : 'rgba(149,166,189,0.55)'; ctx.stroke(); }
    ctx.font = FONT(o.px || 24, o.primary || o.on ? 700 : 400);
    ctx.fillStyle = o.primary ? '#04131c' : fn ? o.color || INK : FAINT;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillText(fit(ctx, label, w - 16), x + w / 2, y + h / 2 + 1);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }
  function build() {
    if (OV.root) return;
    OV.root = new THREE.Group(); OV.root.name = 'shared';
    OV.room = new THREE.Group(); OV.room.matrixAutoUpdate = false;
    OV.root.add(OV.room);
    OV.panelG = new THREE.Group();
    OV.panel = sheet(720, 1920, 0.42, 53);   // (the tallest it gets: the Settings tab in a room, in AR, at a station, with a take's failed line, about 1915 px; taller is logged, 'menu too tall')
    OV.panelG.add(OV.panel.mesh); OV.root.add(OV.panelG);
    OV.panel.mesh.userData.shell = { kind: 'panel' };
    // the Story tab: the story's own two panels (its text and explore panes, its play bar), their textures shown on
    // planes of the menu's, over its canvas; pointing at them points at the story's panel (storyPanels, mirrorStep)
    OV.mirror = {};
    for (const which of ['main', 'foot']) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }));
      m.renderOrder = 54; m.visible = false; m.userData.shell = { kind: 'storypanel', which };
      OV.panelG.add(m); OV.mirror[which] = m;
    }
    OV.note = sheet(720, 170, 0.5, 54, true);
    OV.root.add(OV.note.mesh); OV.note.mesh.visible = false;
    // the question whether to go into a circle (circles asked first: ASK), over everything, pointable; and the frame-rate
    // read-out (HOST.xr.fps: drawFps), over the story and the subtitles, under the menu and the notices
    OV.ask = sheet(720, 300, 0.42, 55, true);
    OV.ask.mesh.userData.shell = { kind: 'ask' };
    OV.root.add(OV.ask.mesh); OV.ask.mesh.visible = false;
    // the check by eye's question (EYEQ: are both crosses on your spots?), the same way
    OV.eye = sheet(720, 290, 0.42, 55, true);
    OV.eye.mesh.userData.shell = { kind: 'eye' };
    OV.root.add(OV.eye.mesh); OV.eye.mesh.visible = false;
    // the welcome (WEL: Getting around), as the notices are drawn, a little larger; pressed, it closes (the owner, v182)
    OV.wel = sheet(760, 360, 0.56, 54, true);
    OV.wel.mesh.userData.shell = { kind: 'wel' };
    OV.root.add(OV.wel.mesh); OV.wel.mesh.visible = false;
    OV.fps = sheet(800, 120, 0.36, 52, true);
    OV.root.add(OV.fps.mesh); OV.fps.mesh.visible = false; OV.fps.text = '';
    // the performance run's card (perfrun.js, v228: its start, its hands-on steps, its results), pointable as the question
    // is, and its read-out low in the view (drawPerf)
    OV.perf = sheet(760, 760, 0.5, 55, true);
    OV.perf.mesh.userData.shell = { kind: 'perf' };
    OV.root.add(OV.perf.mesh); OV.perf.mesh.visible = false;
    OV.perfHud = sheet(800, 72, 0.36, 52, true);
    OV.root.add(OV.perfHud.mesh); OV.perfHud.mesh.visible = false; OV.perfHud.text = '';
    // (v232: the headset bench's line, bench.js: the same size and place as the performance run's read-out, drawBench)
    OV.benchHud = sheet(800, 72, 0.36, 52, true);
    OV.root.add(OV.benchHud.mesh); OV.benchHud.mesh.visible = false; OV.benchHud.text = '';
    // the subtitles' strip (drawSubs): over the story's panels, under the menu and the notices
    OV.sub = sheet(SUBS.w, SUBS.h, SUBS.mw, 51, true);
    OV.root.add(OV.sub.mesh); OV.sub.mesh.visible = false; OV.sub.text = ''; OV.sub.want = '';
    // the tape marks where this headset puts them (in the room), and while calibrating a bright ring at each
    // controller's ray origin (the point a mark takes) and a cross at mark A once taken (scene coordinates)
    OV.marks = new THREE.Group(); OV.marks.visible = false;
    OV.crossA = cross(); OV.crossB = cross();
    OV.markLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]),
      new THREE.LineBasicMaterial({ color: MARK, transparent: true, opacity: 0.8 }));
    // (v131: which area's crosses they are, on a small sign over the middle of the line: drawn while the room has areas)
    OV.markName = sheet(420, 72, 0.3, 53); OV.markName.mesh.visible = false; OV.markName.text = '';
    OV.marks.add(OV.crossA, OV.crossB, OV.markLine, OV.markName.mesh); OV.room.add(OV.marks);
    // (drawn over everything: on the floor the room's own depth, or the scene, would hide a cross a little under it,
    // and the check by eye is about where they are; under the menu, 54, and the sheets, 55, so their buttons stay readable)
    OV.marks.traverse(m => { if (m.material) Object.assign(m.material, { depthTest: false, depthWrite: false, transparent: true }); m.renderOrder = 53; });
    // (v139: the room's other areas' crosses, each a pair of its own with its line and sign: areaMarks)
    OV.areaMarks = new THREE.Group(); OV.areaMarks.visible = false; OV.room.add(OV.areaMarks); OV.areaPairs = [];
    OV.aims = [aim(), aim()]; OV.calA = cross();
    OV.root.add(OV.aims[0], OV.aims[1], OV.calA);
    // camera mode: where the phone's aim meets the floor while it lines up (a ring lying on the floor, over everything)
    OV.camRet = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, side: THREE.DoubleSide }));
    OV.camRet.renderOrder = 75; OV.camRet.visible = false; OV.root.add(OV.camRet);
    // the desktop preview camera's place (pcamMark): a small camera and the outline of its view, opaque lines over everything
    OV.pcam = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: CYAN, depthTest: false, depthWrite: false }));
    OV.pcam.renderOrder = 53; OV.pcam.visible = false; OV.pcam.frustumCulled = false; OV.room.add(OV.pcam);
    OV.root.visible = false;
  }
  const MARK = 0xffb43b;
  const MKL = { L: ['A', 'B'] };   // (the letters of the crosses drawn now: the check by eye's beams and arrows say them)
  function cross() {
    const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: MARK });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.004, 0.01), m), new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.004, 0.14), m),
      new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), m));
    g.visible = false;
    return g;
  }
  function aim() {
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide });
    const g = new THREE.Group(), ring = new THREE.Mesh(new THREE.RingGeometry(0.013, 0.018, 32), m), dot = new THREE.Mesh(new THREE.CircleGeometry(0.0035, 16), m);
    ring.renderOrder = dot.renderOrder = 75;
    g.add(ring, dot); g.visible = false;
    return g;
  }
  // (not while the trigger takes the controller's tip: a calibration, or a check, goes to the spot itself, not to where
  // this headset puts it)
  // (v131: the crosses of the area this headset lines up from, or the nearest area's when lined up by another source, at
  // their room points; with the room's areas, the area's name and letters on a sign over them)
  function drawMarks() {
    const eye = eyeShown(), mk = eye || !R.mk || R.src === 'adopted' ? roomMk() : R.mk, t = performance.now();   // (asked by eye: where this headset puts the room's spots)
    OV.marks.visible = OV.room.visible && !!mk && (eye || !!R.mk) && !tipMode() && (eye || PNL.open || t < R.showUntil);
    if (OV.marks.visible) {
      OV.crossA.position.fromArray(mk.A); OV.crossB.position.fromArray(mk.B);
      OV.crossA.visible = OV.crossB.visible = true;
      const a = OV.markLine.geometry.attributes.position;
      a.setXYZ(0, mk.A[0], mk.A[1], mk.A[2]); a.setXYZ(1, mk.B[0], mk.B[1], mk.B[2]); a.needsUpdate = true;
      OV.markLine.geometry.computeBoundingSphere();
      const L = lettersOf(mk.k), N = OV.markName, text = mk.k || areaList().length ? `${areaName(mk.k)}: ${L[0]} and ${L[1]}` : '';
      N.mesh.visible = !!text;
      if (text) {
        if (N.text !== text) {
          N.text = text;
          const ctx = N.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, N.w, N.h);
          rr(ctx, 3, 3, N.w - 6, N.h - 6, 18); ctx.fillStyle = 'rgba(8,15,28,0.88)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = AMBER; ctx.stroke();
          ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fit(ctx, text, N.w - 30), N.w / 2, N.h / 2 + 2);
          N.tex.needsUpdate = true;
        }
        N.mesh.position.set((mk.A[0] + mk.B[0]) / 2, Math.max(mk.A[1], mk.B[1]) + 0.35, (mk.A[2] + mk.B[2]) / 2);
        if (HD.ok) N.mesh.lookAt(HD.p);
      }
      MKL.L = L;
    }
    eyeSpots(eye && OV.marks.visible, t);   // (asked by eye: the crosses lit, a beam and a letter over each)
    areaMarks(eye, OV.marks.visible ? mk : null, t);
    pcamMark();   // (the desktop preview camera's place: while placing it, and while the menu is open)
    for (let i = 0; i < 2; i++) {
      const h = C.rays.get(i), A = OV.aims[i];
      A.visible = !!(tipMode() && h && C.frameN - h.n <= 2);
      if (A.visible) { A.position.copy(h.o); if (HD.ok) A.lookAt(HD.p); }
    }
    OV.calA.visible = !!(R.calib && R.calib.a && R.lfOK);
    if (OV.calA.visible) OV.calA.position.copy(R.calib.a).applyMatrix4(R.lf);
  }
  // The room's other areas' crosses (v139; the owner, 12 November 2026: "When i add new areas they dont show visible
  // crosses"): until then only the crosses this headset lines up from were drawn, so an area just added showed none.
  // Every area of the room (spots A and B among them) but the one drawn above, at its room points, with its line and its
  // sign, whenever the marks would show (the menu open, or for 30 s after lining up or adding an area), in a lined-up
  // headset, never while asked by eye (that question is about the crosses above) or while a tip is armed
  function areaPair() {
    const P = { a: cross(), b: cross(), line: new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]),
      new THREE.LineBasicMaterial({ color: MARK, transparent: true, opacity: 0.8 })), name: sheet(420, 72, 0.3, 53), text: '' };
    P.g = new THREE.Group(); P.g.add(P.a, P.b, P.line, P.name.mesh); P.a.visible = P.b.visible = true;
    P.g.traverse(m => { if (m.material) Object.assign(m.material, { depthTest: false, depthWrite: false, transparent: true }); m.renderOrder = 53; });
    OV.areaMarks.add(P.g);
    return P;
  }
  const NO_AREAS = Object.freeze([]);
  function areaMarks(eye, drawn, t) {
    const G = OV.areaMarks;
    if (!G) return;
    const on = !!(OV.room.visible && R.aligned && !eye && !tipMode() && (PNL.open || t < R.showUntil));
    const list = on ? areasAll().filter(A => !(drawn && drawn.k === A.id)) : NO_AREAS;   // (none: a kept empty list, nothing made a frame)
    G.visible = !!list.length;
    for (let i = 0; i < Math.max(list.length, OV.areaPairs.length); i++) {
      const A = list[i];
      if (!A) { OV.areaPairs[i].g.visible = false; continue; }
      const P = OV.areaPairs[i] || (OV.areaPairs[i] = areaPair());
      P.g.visible = true;
      P.a.position.fromArray(A.a); P.b.position.fromArray(A.b);
      const g = P.line.geometry.attributes.position;
      g.setXYZ(0, A.a[0], A.a[1], A.a[2]); g.setXYZ(1, A.b[0], A.b[1], A.b[2]); g.needsUpdate = true;
      P.line.geometry.computeBoundingSphere();
      const text = `${A.name}: ${A.L[0]} and ${A.L[1]}`;
      if (P.text !== text) {
        P.text = text;
        const N = P.name, ctx = N.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, N.w, N.h);
        rr(ctx, 3, 3, N.w - 6, N.h - 6, 18); ctx.fillStyle = 'rgba(8,15,28,0.88)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = AMBER; ctx.stroke();
        ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fit(ctx, text, N.w - 30), N.w / 2, N.h / 2 + 2);
        N.tex.needsUpdate = true;
      }
      P.name.mesh.position.set((A.a[0] + A.b[0]) / 2, Math.max(A.a[1], A.b[1]) + 0.35, (A.a[2] + A.b[2]) / 2);
      if (HD.ok) P.name.mesh.lookAt(HD.p);
    }
  }
  function hang(sc) { build(); if (OV.root.parent !== sc) sc.add(OV.root); }

