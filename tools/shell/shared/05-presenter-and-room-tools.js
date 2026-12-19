  // ========================================================================= presenter mode ==
  // (plan row PR, FORMAT networks-78; docs/agents/shared-rooms.md "Presenter mode (developer mode)"; the owner, 12 December
  // 2026: "A switch for presenter mode (where everyone can be put into one story by the host) where noone can use their
  // hands or has beams but the presenter"; asked: whoever switches it on presents, and the same page hands it to anyone in
  // the room; everyone else keeps their own menu only, its ray inside it; the staff hold stays the way out.) The room's key
  // pres ({ on, id, nm, by, at }): on, the presenter's device id (C.id, as same.by) and its name as written (nm: said while
  // that device is away), who wrote it and when. Written only from a device in developer mode (sameSet's batch, presSet,
  // presWho; never refused by either lock), and by a presenter's own page back after a reload (presBack: C.id is made per
  // page). It holds only while Everyone into one story holds (presNow); sameRelease writes it off in the same batch. While
  // it holds every headset in a session that is not the presenter (presBlocked) points at its own menu and questions only:
  // ray() takes the rest as the shell's at the controller (no ray drawn, nothing pressed, as an extra's held controller; a
  // short ray to nothing while its menu is open; calibrating as ever), press() refuses it with a notice (presSay), the grip
  // is locked (gripLocked), circles and the arc are not carried (grabStation), the limited menu's Play and Start again, the
  // Story tab's copies of the story's panels and Recenter are refused, its sticks turn no story's view (HOST.room.sticksLocked:
  // the engine's explore spin and zoom, the dive's depth; viewSync puts the room's view back all the same), its story's state
  // goes out to nobody and is put back to the room's (statePoll), and no extra starts (the stick's and the menu's). It
  // holds from the two keys alone (presBlocked: a headset that joins or reloads is held as soon as it reads them). Every
  // device draws no ray of anyone but the presenter (drawPeople, drawMap);
  // heads, hands and bodies as ever. Pages and cameras are as ever: the host's laptop keeps every control. A phone in AR
  // counts as a headset (its taps on the scene refused), as for Everyone into one story; a phone's page outside AR is a page
  const PRS = { hs: false, st: '', said: 0, back: '', mine: null, q: { id: '', t: 0 }, pg: { id: '', on: false }, put: 0, putR: '', putL: '', qq: false, rays: [], mir: [] }, PRS_OWN = new Set(['panel', 'ask', 'eye', 'wel', 'perf', 'mark', 'check', 'area', 'pcam']);
  const PRS_MIRROR = { kind: 'mirror' };
  try { PRS.mine = JSON.parse(sessionStorage.getItem('collabPresMine') || 'null'); } catch (e) { /* storage blocked */ }
  function presKey() { const v = val('pres'); return v && typeof v === 'object' && v.on === true && typeof v.id === 'string' && !!v.id && typeof v.by === 'string' && Number.isFinite(v.at) ? v : null; }
  // presenter mode holding now ({ v: the key, id: the presenter's id }; only while Everyone into one story holds), or null
  function presNow() { const v = sameNow() ? presKey() : null; return v ? { v, id: v.id } : null; }
  // this headset (in its session, not a camera) is not the presenter while it holds: its hands act on its own menu only.
  // From the two keys alone (no circle needed: a headset that joins or reloads is held as soon as the room's keys are read,
  // before its stations are shown), and nothing allocated: the ray and the sticks ask it every frame
  function presBlocked() {
    if (!HOST.session || CAM.on || !C.code) return false;
    const v = presKey();
    return !!v && v.id !== C.id && !!sameKey();
  }
  // the presenter's id while it holds, from the keys alone as presBlocked (the rays drawn: drawPeople every frame), or null
  const presId = () => { const v = C.code && sameKey() ? presKey() : null; return v ? v.id : null; };
  const presVal = (on, id) => ({ on, id, nm: String(id === C.id ? C.name : (member(id) || {}).name || '').slice(0, 32), by: C.id, at: Math.round(now()) });
  // the presenter's name for the menu and the dialog ('you' on its own device; while away, the name written with the key)
  const presName = v => (v.id === C.id ? 'you' : (member(v.id) || {}).name || (typeof v.nm === 'string' && v.nm.slice(0, 32)) || 'someone');
  // the presenter is a page (a laptop, a phone outside AR): no headset points in the scene then. While it is away, as it
  // was last seen (PRS.pg: { id, on })
  function presOnPage(v) {
    if (!v) return false;
    if (v.id === C.id) return !HOST.session || CAM.on;
    const m = member(v.id);
    if (m && (PRS.pg.id !== v.id || PRS.pg.on !== (m.kind !== 'ar' && m.kind !== 'vr'))) PRS.pg = { id: v.id, on: m.kind !== 'ar' && m.kind !== 'vr' };
    return PRS.pg.id === v.id && PRS.pg.on;
  }
  // the presenter still listed in the room but not heard from for 4 s more after its presence lapsed (C.pres: 3 s for a
  // headset, 8 s for a page): a device dropped or reloading, which the relay keeps listed until its socket times out (up
  // to 40 s). PRS.q ({ id, t }): since when, kept by presStep
  const presQuiet = v => !!v && v.id !== C.id && PRS.q.id === v.id && !!member(v.id) && performance.now() - PRS.q.t > 4000;
  // who may present: everyone in the room but cameras and the output page, headsets first (in the members' order)
  const presPeople = () => {
    const L = C.members.filter(m => m && m.id && m.kind !== 'cam' && !m.out && !(C.pres.get(m.id) || {}).cam), hs = m => (m.kind === 'ar' || m.kind === 'vr' ? 0 : 1);
    return L.filter(m => !hs(m)).concat(L.filter(m => hs(m)));
  };
  // a person's label in the lists of who presents: (you), (page) for a laptop or a phone outside AR, (elsewhere) for a
  // headset not in the real room with the others
  const presLabel = m => (m.name || 'Someone') + (m.id === C.id ? ' (you)' : m.kind !== 'ar' && m.kind !== 'vr' ? ' (page)' : m.here === false ? ' (elsewhere)' : '');
  // switched on (this device presenting, unless id names another) or off: developer mode, while one story holds
  function presSet(on, id) {
    const was = presKey();
    if (!C.code || !devOn() || !sameKey()) return false;
    HERD.pres = !!on;
    if (!on && !was) return true;
    const who = on ? (typeof id === 'string' && id ? id : C.id) : was.id;
    publish([['pres', presVal(!!on, who)]]);
    log('presenter', { on: !!on, id: who, was: was ? was.id : '' });
    changed();
    return true;
  }
  // handed to another person in the room (developer mode, while it is on)
  function presWho(id) {
    const was = presKey();
    if (!C.code || !devOn() || !sameKey() || !was || typeof id !== 'string' || !(id === C.id || member(id))) return false;
    if (was.id === id) return true;
    publish([['pres', presVal(true, id)]]);
    log('presenter', { on: true, id, was: was.id });
    changed();
    return true;
  }
  // the notice's title on a headset that is not the presenter: a headset presenting points; a page presenting (a laptop, a
  // phone outside AR: the default when the host's page switched it on) points at nothing in the scene, so hands are just off
  const presTitle = () => (PRS.st === 'host' ? 'The host is presenting' : 'The presenter is pointing');
  // a press refused (not the presenter): a notice at most every 6 s, never for a tracked hand's pinch (two of the left
  // hand's open the menu)
  function presSay(i) {
    let src = null;
    try { src = i >= 0 && R.session ? R.session.inputSources[i] : null; } catch (e) { /* gone */ }
    if (src && src.hand) return;
    const t = performance.now();
    if (t - PRS.said < 6000) return;
    PRS.said = t;
    log('presenter: refused', { i });
    notice(presTitle(), 'Only the presenter can press things now. Your menu still works.', 3000);
  }
  // presenter mode's ray for a headset that is not the presenter, on nothing of its own: the shell's at the controller (none
  // drawn, the dot there, nothing to press, as an extra's held controller), or, while its menu is open, a short one to nothing
  // (so the menu can be found). One answer kept per controller, filled again each frame: it runs every frame of every
  // headset held, and nothing allocated a frame (the callers read it at once, home.js by its point's identity: never its own)
  function presRay(i, h, o, d) {
    C.hov.set(i, null); h.hk = '';
    const len = OV.panelG && OV.panelG.visible && OV.root && OV.root.visible ? 0.6 : 0, r = PRS.rays[i] || (PRS.rays[i] = { kind: 'shell', point: new THREE.Vector3(), dist: 0 });
    r.point.copy(o);
    if (len) r.point.addScaledVector(d, len);
    r.dist = len;
    return r;
  }
  // the Story tab's copy of a story panel on a held headset's ray (kind mirror: it takes the ray, presses nothing): its hover
  // and answer kept per controller, as presRay's
  function presMirror(i, h, x) {
    const q = PRS.mir[i] || (PRS.mir[i] = { hv: { target: PRS_MIRROR, at: 0, p: null }, r: { kind: 'shell', point: null, dist: 0 } });
    q.hv.at = h.at; q.hv.p = x.point; q.r.point = x.point; q.r.dist = x.distance;
    C.hov.set(i, q.hv); h.hk = '';
    return q.r;
  }
  // from sameStep (the pump and every headset frame): a notice once as it reaches a headset or leaves it (or the presenter
  // turns from a headset to a page, or back), what a hand held let go, the presenter's page remembered for a reload, a
  // presenter's page back after one, and since when a presenter still listed has been silent (PRS.q, presQuiet). From the
  // keys alone, as presBlocked; nothing allocated a frame but as something changes
  function presStep() {
    const v = C.code && sameKey() ? presKey() : null, hs = !!HOST.session && !CAM.on;
    if (v && v.id !== C.id && member(v.id) && !C.pres.has(v.id)) { if (PRS.q.id !== v.id) PRS.q = { id: v.id, t: performance.now() }; }
    else if (PRS.q.id) PRS.q = { id: '', t: 0 };
    const qq = presQuiet(v);
    if (qq !== PRS.qq) { PRS.qq = qq; log('presenter: quiet', { id: v ? v.id : '', quiet: qq }); changed(); }   // (the dialog and the one-story pages say so)
    const st = !v ? '' : v.id === C.id ? 'me' : presOnPage(v) ? 'host' : 'other';   // (host: a page presents)
    if (v && st !== 'me') presBack(v);
    if (hs === PRS.hs && st === PRS.st) return;
    const was = PRS.st, wasH = !!PRS.hs, held = s => s === 'other' || s === 'host';
    PRS.hs = hs; PRS.st = st;
    if (st || was) log('presenter: here', { as: st || 'off', was: was || 'off', id: v ? v.id : '', headset: hs });
    if (st === 'me' && C.code && !(PRS.mine && PRS.mine.code === C.code && PRS.mine.id === C.id)) {
      PRS.mine = { code: C.code, id: C.id };
      try { sessionStorage.setItem('collabPresMine', JSON.stringify(PRS.mine)); } catch (e) { /* storage blocked: not after a reload */ }
    }
    if (!hs) return;   // (a page or a camera: nothing changes)
    if (held(st)) {
      if (!wasH || !held(was)) {
        if (MV.src) dropStation(null);   // (a circle carried: put down where it is)
        if (HOST.extras) HOST.extras.stop('presenter');   // (an extra running stops: a spaceship flying lands)
      }
      notice(presTitle(), st === 'host' ? 'Hands are off in the scene while the host presents from a page. Your menu still works.' : 'Your menu still works.', 5000);
    } else if (st === 'me') notice('You are presenting', 'Only your ray and presses act in the scene now.', 5000);
    else if (wasH && (held(was) || was === 'me')) notice('Presenter mode is off', was === 'me' ? 'Everyone points as ever again.' : 'Your hands work again.', 3500);
  }
  // the presenter's own page back after a reload (a new id): it takes its place again, once for each write of the key, while
  // the key names the id it presented as (sessionStorage collabPresMine: the room and that id) and that id has left the
  // room, or is still listed but silent (presQuiet: a reload whose old socket the relay has not dropped yet, which it keeps
  // up to 40 s; never while that id is heard, so two pages never both take it)
  function presBack(v) {
    const m = PRS.mine;
    if (!m || m.id !== v.id || m.code !== C.code || !member(C.id) || (member(v.id) && !presQuiet(v)) || PRS.back === v.id + '|' + v.at) return;
    PRS.back = v.id + '|' + v.at;
    publish([['pres', presVal(true, C.id)]]);
    log('presenter: back', { was: v.id, listed: !!member(v.id) });
    changed();
  }

  // ========================================================= stories switched off at the circles ==
  // (plan row AC, FORMAT networks-78; docs/agents/shared-rooms.md "Stories switched off at the circles (developer mode)"; the
  // owner, 12 December 2026: "The ability to deactivate things from the all story arc in shared rooms, list with tickboxes";
  // asked: developer mode, the whole list in the page's Shared dialog and a page of the headset's Debug tab, the room's and
  // kept with it; every All stories circle and the arc in that room, headsets and pages alike; a story already playing keeps
  // playing.) The room's key storiesoff ({ off: [story keys], by, at }): the stories (the studio too) whose cards no Stories
  // screen at this room's All stories circles shows (index.html's HOST.menu.cards() asks cardsOff(): a headset's arc of cards
  // and the Stories screen of a page at or following such a circle alike, soffAt; built again as it changes, soffStep), and
  // whose pick at an All stories circle is refused with a
  // notice (allPick, allPickAt: a stale card, two writes crossing). Written whole, at once, only from a device in developer
  // mode and never refused by either lock (soffSet); read with every field checked, a key this device does not know kept as
  // written and ignored. Everyone into one story's list, Add and the dialog's Add a station keep every story (the host's
  // tools; a story's own circle is not an All stories circle), and a page's own pick outside a circle is its own. Leaving
  // the room shows every card again; single player never changes
  const SOFF = { set: null, sig: '', pg: 'main' }, SOFF_K = /^[a-z0-9][a-z0-9-]{0,47}$/, SOFF_T = 'Switched off here', SOFF_X = 'The host has switched this story off in this room.';
  function soffKey() {
    const v = val('storiesoff');
    if (!v || typeof v !== 'object' || Array.isArray(v) || !Array.isArray(v.off) || typeof v.by !== 'string' || !Number.isFinite(v.at)) return null;
    return { off: [...new Set(v.off.filter(k => typeof k === 'string' && SOFF_K.test(k)))].slice(0, 200), by: v.by, at: v.at };
  }
  // a story switched off in this room now (the key as it stands: a pick refused)
  const soffHas = key => { const v = C.code ? soffKey() : null; return !!v && v.off.includes(key); };
  // every card an All stories circle shows, in the cards' order: the main set, the Experiments set, the studio while a circle
  // opens it ({ key, title, set: 'main' or 'exp' })
  function soffList() {
    const L = HOST.list.map(m => ({ key: m.key, title: m.title, set: 'main' }));
    for (const m of HOST.packages ? HOST.packages.experiments() : []) if (!L.some(x => x.key === m.key)) L.push({ key: m.key, title: m.title, set: 'exp' });
    // (both its cards open it here; listed whenever the Stories screen shows them, as index.html's HOST.menu does: HOST.meta)
    for (const k of HOST.pages()) if (HOST.page(k).present && HOST.meta(k)) L.push({ key: k, title: HOST.page(k).present, set: 'exp' });
    return L;
  }
  // one story switched off (off true) or on again, or (key an array) the whole list of those off: developer mode, in a room.
  // Written whole, sorted (a key written by a newer device that this one does not know stays)
  function soffSet(key, off) {
    if (!C.code || !devOn()) return false;
    const v = soffKey(), cur = v ? v.off : [];
    let next;
    if (Array.isArray(key)) next = key.filter(k => typeof k === 'string' && SOFF_K.test(k));
    else if (typeof key === 'string' && (soffList().some(m => m.key === key) || cur.includes(key))) next = off ? cur.concat(key) : cur.filter(k => k !== key);
    else return false;
    next = [...new Set(next)].sort();
    if (J(next) === J(cur.slice().sort())) return true;   // (nothing changes)
    publish([['storiesoff', { off: next, by: C.id, at: Math.round(now()) }]]);
    log('stories off', { off: next.join(' '), count: next.length, was: cur.length });
    changed();
    return true;
  }
  // where the list holds on this device: a headset in the room (its Stories screen shows only at an All stories circle or
  // the arc), a page at or following such a circle (its pick there is the circle's, allPick). A page's own Stories screen
  // elsewhere in the room is its own, as its pick there is; and before the room's welcome there is no circle, so no pick is
  // a circle's (the stations and this key come in the same welcome)
  function soffAt() {
    if (!C.code) return false;
    if (HOST.session && !CAM.on) return true;
    const L = liveSt();
    return !!L && L.kind === ALL && (C.mine === L.id || C.follow === L.id);
  }
  // from the pump: the cards of this room's Stories screens built again as the key changes, as this device joins a room and as
  // it leaves one, and as a page comes to an All stories circle or leaves it (HOST.listRev: the page's Stories screen and the
  // headset's arc of cards come from HOST.menu.cards())
  function soffStep() {
    const v = soffAt() ? soffKey() : null, off = v ? v.off.slice().sort() : [], sig = off.length ? C.code + '|' + off.join(' ') : '';
    if (sig === SOFF.sig) return;
    const was = SOFF.set;
    SOFF.sig = sig; SOFF.set = off.length ? new Set(off) : null;
    log('stories off: here', { off: off.join(' '), count: off.length, was: was ? was.size : 0, by: v ? v.by : '' });
    const own = C.iconRev === HOST.listRev;   // (the stations' icons need nothing new: no other change of the list is taken for this one)
    HOST.listRev++;
    if (own) C.iconRev = HOST.listRev;
    if (HOST.cards) HOST.cards();
    changed();
  }
  // a pick refused (a stale card, two writes crossing): a notice in a headset, the toast on a page
  function soffSay(what, key) {
    log('stories off: refused', { what, story: key });
    if (HOST.session && !CAM.on) notice(SOFF_T, SOFF_X, 3500); else toastSay(SOFF_X, 4000, SOFF_T);
  }

  // ===================================================== everyone's settings back to the defaults ==
  // (v328, FORMAT networks-70; docs/agents/shared-rooms.md "Everyone's settings back to the defaults"; the owner, 8 December
  // 2026: "what i wanted was one toggle in the developer menu where i can reset all settings of all joined headsets to their
  // defaults, like sometimes one is in developer mode etc, for some rooms i would even like it if joining them just sets
  // everything to default"). Developer mode, in a room (the Debug tab, the Shared dialog): Reset everyone's settings (two
  // presses within 3 s) writes the room's one-shot key reset { at, by }: every OTHER device in the room (resetDev: headsets,
  // pages, phones, cameras and the preview camera; since row 9 of the modularity and code review, plan row MR, the owner's
  // *Every true setting*, 17 December 2026; v328 to then headsets only) resets once for each new stamp it sees while in the
  // room; a stamp that was there when it joined (a later joiner, a reload) or is older than DEF_STALE (met after a
  // reconnect) never; the presser and the output page never. Defaults on joining writes fresh { on, by, at }, kept by the
  // room: a device whose page joins the room while it is on (once a page load and room; a socket's reconnect is no join)
  // resets once, as it joins; never the device that switched it on, also after its reloads (freshMine: this device's list of
  // rooms it switched on, localStorage roomFreshMine). The address's word &fresh (#s=XYZ&fresh, boot) does the same for the
  // device that opens that link, the switch on or not; the dialog's Copy link carries it while the switch is on. What is
  // reset is SETTINGS_DEFAULTS, one list (the docs name the same): every def of HOST.settings is named in one of its rows or
  // in SETTINGS_SKIP (anchors, the copy of three.js; tools/shell/test-settings.mjs checks it); never what is no setting: the
  // relay's password, the bench, the packages' caches, the name and colour, places, the room's alignment and calibration,
  // the menu's place and tab, the test switches. A device in bench mode or on a performance run is never reset (bench mode
  // needs developer mode: defHeld). Each page
  // remembers the newest stamp it has seen in each room (DEF.top): an older or the same stamp coming back (a relay's
  // restart: pages publish again what the room lacks) is never acted on again
  const DEF = { arm: 0, join: -1, base: 0, joined: new Set(), link: '', due: '', last: null, held: null, top: new Map(), fat: null };
  const DEF_STALE = 120000, DEF_T = 'Settings back to the defaults';
  const DEF_X = { reset: 'The room\'s reset: this device\'s settings are the defaults again, and developer mode is off.',
    join: 'This room starts every device from the defaults: this device\'s settings are the defaults again, and developer mode is off.',
    link: 'The room\'s link starts a device from the defaults: this device\'s settings are the defaults again, and developer mode is off.' };
  // a headset (what the reset reached until the settings' table; now the asking's and the tests' word): a headset's browser by its user agent (IS_HEADSET: a Quest's flat page too), or any
  // device in a headset session now (a PC's VR; the tests' pretend headsets); never a phone, a camera or the output page
  const headsetDev = () => !OUT.on && !CAM.on && (IS_HEADSET || (!!HOST.session && !phoneDev()));
  // what the reset reaches (the owner, 17 December 2026: *Every true setting*, on pages and preview cameras too): every
  // device in the room but the output page (it plays the room's picture and sound for everyone)
  const resetDev = () => !OUT.on;
  function resetKey() { const v = val('reset'); return v && typeof v === 'object' && Number.isFinite(v.at) && typeof v.by === 'string' ? v : null; }
  function freshKey() { const v = val('fresh'); return v && typeof v === 'object' && v.on === true && typeof v.by === 'string' ? v : null; }
  const freshOn = () => !!(C.code && freshKey());
  const resetArmed = () => performance.now() < DEF.arm;
  // the rooms this device switched Defaults on joining on in, each with its switch's stamp ({ c, at }): it is never reset by
  // its own switch, also after a reload; a code reused by a later room, or the switch written again by another device,
  // has another stamp, so it is not this device's any more (and the entry goes: defStep)
  const freshList = () => { try { const a = JSON.parse(get('roomFreshMine') || '[]'); return Array.isArray(a) ? a.filter(e => e && typeof e.c === 'string' && Number.isFinite(e.at)) : []; } catch (e) { return []; } };
  const freshMine = f => !!(f && C.code && (f.by === C.id || freshList().some(e => e.c === C.code && e.at === f.at)));
  function freshMineSet(code, at) { const a = freshList().filter(e => e.c !== code); if (at) a.push({ c: code, at }); put('roomFreshMine', a.length ? JSON.stringify(a.slice(-20)) : null); }
  // what holds this headset's settings as they are: bench mode (it needs developer mode; also while it comes on) or a
  // performance run (it sends its results in developer mode only)
  const defHeld = () => { const B = HOST.bench, P = HOST.perfRun;
    try { return HOST.benchSoon || (B && B.on && B.on()) || (B && B.hold && B.hold()) ? 'bench mode' : P && P.on && (P.on() || (P.state && P.state().want)) ? 'a performance run' : ''; } catch (e) { return ''; } };
  // Every true setting (each a def of HOST.settings, index.html) back to the app's defaults, live, through the same setters
  // a person's change goes through: [what (the docs say the same), its keys on this device, the reset]. A room's own values
  // (look's labels, cards, free moving, sound effects; a station's panels) stay the room's and keep showing there: only this
  // device's own go back. back(key): a def to its default (its device's default where it has one) through its owner's
  // setter, when it is not there already
  const back = k => { const S = HOST.settings, d = S.byDefault(k); if (JSON.stringify(S.get(k)) !== JSON.stringify(d)) S.set(k, d); };
  const SETTINGS_DEFAULTS = [
    ['Labels on top, cards in 3D, moving free, subtitles off, sound effects on, narration off in a headset (this headset\'s own, and its narration and subtitles chosen for a room)',
      'xrLabels2 xrCards xrFree xrSubs sfxOn narrationOn xrNarration xrNarrRoom', () => { if (HOST.xr.ownDefaults) HOST.xr.ownDefaults(); subsForget('defaults'); }],
    ['Sound on in a headset session, off on a page until it is turned on there, the sound engine automatic', 'xrMuted narrationMuted3 soundEngine',
      () => { if (HOST.audio.xrDefault) HOST.audio.xrDefault(); back('pageMute'); back('engine'); }],
    ['Effects volume 75 %', 'sfxVolume', () => { if (HOST.sfx && HOST.sfx.setVolume) HOST.sfx.setVolume(0.75); else put('sfxVolume', null); }],
    ['Frame rate read-out off', 'xrFps', () => HOST.xr.setFps && HOST.xr.setFps(false)],
    ['My body off', 'xrBody', () => HOST.xr.setBody && HOST.xr.setBody(false)],
    ['Sharp text as the browser has it by default (Quest Browser: layer)', 'xrSharp2 xrSharpSize', () => HOST.xr.sharpDefaults && HOST.xr.sharpDefaults()],
    ['Moving with the sticks off, turning smooth', 'xrWalk xrTurn', () => { if (HOST.xr.setWalk) HOST.xr.setWalk(false); if (HOST.xr.setTurn) HOST.xr.setTurn('smooth'); }],
    ['Real world hides: its default, smooth edges on', 'xrOccl xrOcclSmooth', () => { if (HOST.occlusion && HOST.occlusion.defaults) HOST.occlusion.defaults(); else { put('xrOccl', null); put('xrOcclSmooth', null); } }],
    ['Panels shown in every story (this device\'s own)', 'xrPanels', () => HOST.panels.defaults && HOST.panels.defaults()],
    ['Slideshow off, Repeat off', 'slideshow slideshowStories storyRepeat', () => { if (HOST.slides) HOST.slides.setGlobal(false); if (HOST.setRepeat) HOST.setRepeat('off'); }],
    ['My menu: only me', 'xrMenuShare', () => setMenuShare(false)],
    ['The room\'s live sound: auto', 'liveSound', () => setLiveMode('auto')],
    ['Talk off, its microphone on when next turned on', 'talkOn talkMic talkRoom', () => { setTalk(false, 'defaults'); TK.mic = true; TK.room = ''; talkSave(); }],
    ['The menu: a room\'s limited one again (a staff unlock ends)', '', () => menuLock('defaults')],
    ['People: same circle, bodies on, trackers hidden; all rings shown off', 'collabPeople collabBodies collabRings xrTrackers', () => { setPeopleAll(false); setBodiesOn(true); setRingsAll(false); trkShow(false); }],
    ['Focus mode as this device has it by default (on a phone or tablet on, else off)', 'pageFocus', () => back('focus')],
    ['The preview camera: speed normal, keys smooth, the mouse caught by a click, labels and cards shown', 'collabPcamSpeed collabPcamKeys collabPcamMouse collabPcamLabels collabPcamCards',
      () => { for (const k of ['pcamSpeed', 'pcamKeys', 'pcamMouse', 'pcamLabels', 'pcamCards']) back(k); }],
    ['Refresh rate 90 Hz', 'xrHz', () => HOST.xr.setHz && HOST.xr.setHz(90)],
    ['Foveation auto, resolution auto, automatic quality on (its rate step: first; the next session\'s learned 0.9 forgotten)', 'xrFov xrScale xrAuto xrRateStep xrAqScale',
      () => { if (HOST.xr.setFov) HOST.xr.setFov('auto'); if (HOST.xr.setScale) HOST.xr.setScale('auto'); if (HOST.xr.setRateStep) HOST.xr.setRateStep('first'); if (HOST.xr.setAuto) HOST.xr.setAuto(true); if (HOST.xr.scaleNextForget) HOST.xr.scaleNextForget(); else put('xrAqScale', null); }],
    ['Developer mode off', 'devMode', () => HOST.dev && HOST.dev.set && HOST.dev.set(false)],
  ];
  // the two settings the reset never reaches: [key, why]
  const SETTINGS_SKIP = [
    ['xrAnchor', 'Anchors: anchored placement holds the scene where this headset placed it in its room, and a reset must not move it'],
    ['threeRev', 'The copy of three.js: read before the shell exists and taken only at a reload; with developer mode off a device loads the default anyway'],
  ];
  // this device back to the defaults (why: 'reset', 'join', 'link'), saying so
  function settingsDefaults(why) {
    const held = defHeld();
    if (held) { DEF.held = { why, held, at: Date.now() }; log('settings defaults: not on this device', { why, held }); return false; }
    let n = 0;
    for (const [what, , fn] of SETTINGS_DEFAULTS) try { fn(); n++; } catch (e) { log('settings defaults: a slip', { what: what.slice(0, 40), err: String(e && e.message || e).slice(0, 120) }); }
    DEF.last = { why, at: Date.now(), n, code: C.code };
    log('settings defaults', { why, count: n });
    if (HOST.session && !CAM.on) notice(DEF_T, DEF_X[why] || DEF_X.reset, 6000); else toastSay(DEF_X[why] || DEF_X.reset, 6000, DEF_T);
    if (OV.panel) OV.panel.sig = '';
    changed();
    return true;
  }
  // from the pump: the room's reset stamps as they change, Defaults on joining and the link's word as this page joins
  function defStep() {
    if (!C.code || !C.welcomed) return;
    const r = resetKey(), at = r ? r.at : 0, top = DEF.top.get(C.code) || 0;
    // (the switch written again by another device, or a code reused by a later room: no longer this device's)
    const fv = val('fresh'), fat = fv && typeof fv === 'object' && Number.isFinite(fv.at) ? fv.at : null;
    if (fat !== DEF.fat) { DEF.fat = fat; if (fat !== null && fv.by !== C.id && freshList().some(e => e.c === C.code && e.at !== fat)) freshMineSet(C.code, 0); }
    if (DEF.join !== C.joinN) {   // (joined: what the room holds now is its past; Defaults on joining once a page load and room)
      DEF.join = C.joinN; DEF.base = at; DEF.due = '';
      if (at > top) DEF.top.set(C.code, at);
      if (!DEF.joined.has(C.code)) {
        DEF.joined.add(C.code);
        const f = freshKey(), why = DEF.link === C.code ? 'link' : f && !freshMine(f) ? 'join' : '';
        if (DEF.link === C.code) DEF.link = '';
        if (why) { DEF.due = C.code + '|' + why; log('settings defaults due', { why }); }
      }
    } else if (at !== DEF.base) {
      DEF.base = at;
      if (r && at <= top) log('settings reset: seen before', { age: Math.round(now() - at) });   // (brought back after a relay's restart)
      else if (r) DEF.top.set(C.code, at);
      if (r && at > top && r.by !== C.id) {
        if (resetDev() && Math.abs(now() - at) < DEF_STALE) settingsDefaults('reset');
        else log('settings reset: not here', { reached: resetDev(), age: Math.round(now() - at) });
      }
    }
    if (DEF.due) { const [c, why] = DEF.due.split('|'); if (c !== C.code) DEF.due = ''; else if (resetDev()) { DEF.due = ''; settingsDefaults(why); } }
  }
  // Reset everyone's settings: the first press arms it (3 s), the second writes the stamp
  function resetAsk(why) {
    if (!C.code || !devOn()) return false;
    if (!resetArmed()) { DEF.arm = performance.now() + 3000; setTimeout(changed, 3050); changed(); return 'armed'; }
    DEF.arm = 0;
    return resetAll(why);
  }
  function resetAll(why) {
    if (!C.code || !devOn()) return false;
    publish([['reset', { at: Math.round(now()), by: C.id }]], true);
    log('settings reset sent', { why: why || 'api' });
    const t = 'Every other device in this room is back to the defaults, developer mode off. Anchors and the copy of three.js stay. This device keeps its own.';
    if (HOST.session && !CAM.on) notice('Everyone\'s settings reset', t, 4000); else toastSay(t, 4000, 'Everyone\'s settings reset');
    changed();
    return true;
  }
  // Defaults on joining, on or off (the room's, kept while it lives)
  function freshSet(on, why) {
    if (!C.code || !devOn()) return false;
    const at = Math.round(now());
    publish([['fresh', { on: !!on, by: C.id, at }]]);
    freshMineSet(C.code, on ? at : 0);
    log('defaults on joining', { on: !!on, why: why || 'api' });
    changed();
    return true;
  }
  // the line beside the switch (the menu: short) and in the dialog's row (long)
  function defSay(long) {
    const f = freshKey(), by = f && (freshMine(f) ? 'you' : (member(f.by) || {}).name || 'someone');
    if (!long) return !C.code ? 'In a room: the other devices to the defaults, the join sounds' : f ? `Joining: from the defaults (${by})` : 'Reset: every other device now';   // (v329: one line with hushSay's)
    return f ? `On, set by ${by}: every device that joins starts from the defaults, developer mode off; never the device that switched it on` :
      'Developer mode: Reset puts every other device in this room back to the app\'s defaults, developer mode off (anchors, the copy of three.js and this device keep their own; the output page is left out); Defaults on joining does the same for each device that joins';
  }
  // ===================================================== the join and leave sounds, for everyone in the room ==
  // (v329, FORMAT networks-71; the owner, 8 December 2026, on headset Barbara: "Sometimes I hear a beep when I or someone else
  // joins a new room, give me an option to turn off this beep per room"). Developer mode, in a room (the Debug tab beside
  // Defaults on joining, the Shared dialog's row): Join and leave sounds on or off, the room's key hush { on, by, at } (on:
  // hushed), kept while the room lives. While it is on no device in the room plays the join and leave notes (comeGo: someone
  // came or went), nor its own chime as the welcome card (Getting around) comes up in that room or the notice Joined by place (placeTold)
  // shows; walking into a circle (enter), the questions and the other notices keep theirs (Back in room, a rejoin by itself,
  // chimes before the room's keys have come)
  function hushKey() { const v = val('hush'); return v && typeof v === 'object' && v.on === true && typeof v.by === 'string' ? v : null; }
  const hushOn = () => !!(C.code && C.welcomed && hushKey());
  function hushSet(on, why) {
    if (!C.code || !devOn()) return false;
    publish([['hush', { on: !!on, by: C.id, at: Math.round(now()) }]]);
    log('join and leave sounds', { on: !on, why: why || 'api' });
    changed();
    return true;
  }
  // the line beside the switch (the menu: short, with Defaults on joining's) and in the dialog's row (long)
  function hushSay(long) {
    const h = hushKey(), by = h && (h.by === C.id ? 'you' : (member(h.by) || {}).name || 'someone');
    if (!long) return h ? `Join sounds off (${by})` : 'Join sounds on';
    return h ? `Off, set by ${by}: no device in this room plays the notes for someone joining or leaving, nor its own chime as it joins` :
      'On: every device plays two soft notes when someone joins or leaves the room. Off silences them for everyone here.';
  }
  // ===================================================== Record every device (v330, FORMAT networks-72) ==
  // (the owner, 8 December 2026, after main v329 with several Quest 3 headsets in one room: "everything looks good but there
  // are still stray hands in mid air ... from what i see here its just stuck hands of headsets that are still in the room but
  // noone is waering them or moving their controllers"; asked how to get evidence: "add hand logs and a switch so that i can
  // set logging for every device at once from the developer menu"). Developer mode, in a room (the Debug tab beside Record a
  // run, the Shared dialog's row): the room's key rec { on, by, at }, kept while the room lives. While it is on every device
  // in the room (headsets and pages, developer mode or not; never a camera or the output page) records a run log as Record a
  // run does, marked the room's (notes.js roomRun: why 'room'), with the hand lines every 10 s (handLog below), at most 30
  // minutes a switch (notes.js RUNT.recMax); off, or this device out of the room, it ends and sends it, each device RECD.gap
  // later than the one before it in the members list (and its parts likewise), so twenty headsets do not send at once
  const RECD = { at: 0, code: '', on: false, why: '', gap: 1000, pos: 0 };
  function recKey() { const v = val('rec'); return v && typeof v === 'object' && v.on === true && typeof v.by === 'string' && Number.isFinite(v.at) ? v : null; }
  const recOn = () => !!(C.code && recKey());
  function recSet(on, why) {
    if (!C.code || !devOn()) return false;
    publish([['rec', { on: !!on, by: C.id, at: Math.round(now()) }]]);
    log('record every device', { on: !!on, why: why || 'api' });
    changed();
    return true;
  }
  // (this device's place in the members list: its parts and its last part that many RECD.gap later; at most 29 s)
  const recPos = () => { const i = C.members.findIndex(m => m.id === C.id); return Math.max(0, i) % 30; };
  // (a camera, the desktop preview camera and the output page record nothing: they draw nobody's hands)
  const recCan = () => !CAM.on && !OUT.on;
  // from the pump (in a room or not): a new switch seen (or a room joined with it on) starts this device's run, once a
  // switch; off, or this device out of that room, ends it
  function recStep() {
    const stop = why => {
      RECD.on = false;
      log('record every device: stop', { why });
      if (HOST.notes && HOST.notes.roomRun) HOST.notes.roomRun(false, { why });
      changed();
    };
    if (RECD.on && C.code !== RECD.code) { stop('this device left the room'); RECD.code = ''; RECD.at = 0; return; }   // (joined again: it records again)
    if (!C.code || !C.welcomed) return;   // (a socket's reconnect is no leave: what the room says is known again once welcomed)
    const k = recKey(), want = !!k && recCan();
    if (want && (RECD.code !== C.code || RECD.at !== k.at)) {
      RECD.code = C.code; RECD.at = k.at; RECD.on = true; RECD.why = ''; RECD.pos = recPos();
      const o = { code: C.code, by: k.by === C.id ? 'you' : (member(k.by) || {}).name || 'someone', mine: k.by === C.id, at: k.at, pos: RECD.pos, gap: RECD.gap };
      log('record every device: start', { pos: o.pos });
      const go = N => {
        if (!N || !N.roomRun || !RECD.on || RECD.at !== o.at || RECD.code !== C.code) return;
        const r = N.roomRun(true, o);
        if (r !== true) { RECD.why = String(r || 'refused'); log('record every device: not here', { why: RECD.why }); }
        changed();
      };
      const no = () => { RECD.why = 'notes.js did not load'; log('record every device: not here', { why: RECD.why }); changed(); };
      if (HOST.notes) go(HOST.notes); else if (HOST.mods) HOST.mods.load('notes').then(N => (N ? go(N) : no()), no); else no();
    } else if (!want && RECD.on) stop(!recCan() ? 'a camera or the output page records nothing' : 'the room switched it off');
  }
  // the line under the switch (the menu: short) and in the dialog's row (long)
  function recSay(long) {
    const k = recKey(), by = k && (k.by === C.id ? 'you' : (member(k.by) || {}).name || 'someone'), N = HOST.notes, rs = N && N.runState ? nz(() => N.runState(), null) : null;
    const here = rs && rs.on && rs.rec ? 'recording here' + (rs.id ? ' (run ' + rs.id + ')' : '') : RECD.why ? 'not here: ' + RECD.why : 'starting here';
    if (!long) return k ? `Every device records (${by}): ${here}` : '';
    return k ? `On, set by ${by}: every device in this room records a run log with its hands every 10 s, for 30 minutes at most; off ends and sends them. This device: ${here}.` :
      'Off. On: every device in this room (headsets and pages, developer mode or not) records a run log with its hands every 10 s and sends it to the relay when switched off, after 30 minutes at most.';
  }
  // ---- the hand logs (v330): what this device sends of its hands and what it draws of everyone else's, one line each every
  // 10 s while a run log records here (notes.js handTick calls handLog: 'on' every second keeps the sampling on, nothing
  // otherwise; a call without it returns the two lines for the 10 s since the last and starts the next). Sampled at most
  // every 100 ms in a session (hlFrame), counted as presences go out (presenceOut, statusOut) and come in (hlIn): nothing
  // is made in a frame but the browser's own poses. 'hands sent' (a headset session): the session's visibility, whether the
  // head moved more than 1 cm or 2 degrees (worn), the presences sent, and per input source its hand, kind, tracking, how far
  // its ray moved, whether it went into the last presence and why not. 'people drawn' (in a room): per other member with a
  // presence (at most 12), presences heard and the longest gap, and per hand its still age (STILL), hover length, fade and
  // how far it moved; the grips. Names only as the room has them; never the relay's password (docs/agents/shell.md)
  const HL = { want: 0, on: false, t0: 1, at: 0, ft: 0, pn: 0, ps: 0, ph: 0, hb: new Float64Array(7), hbs: false, hm: 0, hd: 0, nsrc: 0, slots: [] };
  for (let i = 0; i < 4; i++) HL.slots.push({ b: new Float64Array(6), bs: false, mo: 0, md: 0, fr: 0, tr: 0, trk: 0, em: 0, n: 0, stale: 0, inLast: 0, aim: 0, h: '', k: '' });
  const hlR = (x, d) => (Number.isFinite(x) ? +x.toFixed(d) : '-');
  // the angle in degrees between two directions, each divided by its length first (v331: a presence's directions are
  // rounded to 0.001 a component, not unit length, and the unnormalised dot read a still hand as 1.2 to 2.9 degrees);
  // 0 when either has no length
  const hlDeg = (ax, ay, az, bx, by, bz) => {
    const n = Math.hypot(ax, ay, az) * Math.hypot(bx, by, bz);
    return n > 0 ? Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by + az * bz) / n))) * 180 / Math.PI : 0;
  };
  function hlFrame(f, t, local) {
    if (t - HL.ft < 100) return;
    HL.ft = t;
    if (HD.ok) {
      const B = HL.hb, p = HD.p, q = HD.q;
      if (!HL.hbs) { B[0] = p.x; B[1] = p.y; B[2] = p.z; B[3] = q.x; B[4] = q.y; B[5] = q.z; B[6] = q.w; HL.hbs = true; }
      else {
        HL.hm = Math.max(HL.hm, Math.hypot(p.x - B[0], p.y - B[1], p.z - B[2]) * 1000);
        const dq = Math.min(1, Math.abs(q.x * B[3] + q.y * B[4] + q.z * B[5] + q.w * B[6]));
        HL.hd = Math.max(HL.hd, 2 * Math.acos(dq) * 180 / Math.PI);
      }
    }
    const s = R.session, L = s && s.inputSources;
    HL.nsrc = L ? Math.min(L.length, 4) : 0;
    for (let i = 0; i < HL.nsrc; i++) {
      const src = L[i], S = HL.slots[i];
      if (!src) continue;
      S.h = src.handedness === 'left' ? 'L' : src.handedness === 'right' ? 'R' : 'N'; S.k = src.hand ? 'hand' : 'ctrl';
      let p = null;
      try { p = f && local ? f.getPose(src.targetRaySpace, local) : null; } catch (e) { /* not tracked now */ }
      S.fr++;
      if (!p) { S.trk = 0; continue; }
      S.tr++; S.trk = 1; S.em = p.emulatedPosition ? 1 : 0;
      const o = p.transform.position, q = p.transform.orientation;
      // (the ray's direction: -z turned by the pose's orientation)
      const dx = -2 * (q.x * q.z + q.w * q.y), dy = -2 * (q.y * q.z - q.w * q.x), dz = -(1 - 2 * (q.x * q.x + q.y * q.y)), B = S.b;
      if (!S.bs) { B[0] = o.x; B[1] = o.y; B[2] = o.z; B[3] = dx; B[4] = dy; B[5] = dz; S.bs = true; }
      else { S.mo = Math.max(S.mo, Math.hypot(o.x - B[0], o.y - B[1], o.z - B[2]) * 1000); S.md = Math.max(S.md, hlDeg(dx, dy, dz, B[3], B[4], B[5])); }
    }
  }
  // a presence heard (onFx): its count, the longest gap, and per hand and grip how far it moved in the 10 s
  function hlIn(P, prev) {
    const W = P.hl || (P.hl = { t0: 0, n: 0, gap: 0, nh: -1, sw: 0, b: new Float64Array(12), bs: [false, false], mo: [0, 0], md: [0, 0], gb: new Float64Array(6), gs: [false, false], gm: [0, 0] });
    if (W.t0 !== HL.t0) { W.t0 = HL.t0; W.n = 0; W.gap = 0; W.sw = 0; W.bs[0] = W.bs[1] = W.gs[0] = W.gs[1] = false; W.mo[0] = W.mo[1] = W.md[0] = W.md[1] = W.gm[0] = W.gm[1] = 0; }
    W.n++;
    // (h0 and h1 are the presence's list places, the left's first where both came: a ray that comes or goes moves the other one
    // to another place, so each place's movement counts afresh then, as stillIn does; sw counts such changes in the 10 s)
    if (W.nh !== P.hands.length) { if (W.nh >= 0) W.sw++; W.nh = P.hands.length; W.bs[0] = W.bs[1] = false; }
    if (prev) W.gap = Math.max(W.gap, P.at - prev);
    for (let i = 0; i < 2; i++) {
      const h = P.hands[i], j = i * 6;
      if (h) {
        if (!W.bs[i]) { for (let k = 0; k < 6; k++) W.b[j + k] = h[k]; W.bs[i] = true; }
        else { W.mo[i] = Math.max(W.mo[i], Math.hypot(h[0] - W.b[j], h[1] - W.b[j + 1], h[2] - W.b[j + 2]) * 1000); W.md[i] = Math.max(W.md[i], hlDeg(h[3], h[4], h[5], W.b[j + 3], W.b[j + 4], W.b[j + 5])); }
      }
      const g = P.g && P.g[i], k3 = i * 3;
      if (g) {
        if (!W.gs[i]) { W.gb[k3] = g[0]; W.gb[k3 + 1] = g[1]; W.gb[k3 + 2] = g[2]; W.gs[i] = true; }
        else W.gm[i] = Math.max(W.gm[i], Math.hypot(g[0] - W.gb[k3], g[1] - W.gb[k3 + 1], g[2] - W.gb[k3 + 2]) * 1000);
      }
    }
  }
  // why input source i went into no presence last time ('' when it did)
  function hlWhy(i, vis) {
    const S = HL.slots[i], h = C.rays.get(i);
    if (S.inLast) return '';
    if (vis && vis !== 'visible') return vis === 'visible-blurred' ? 'blurred' : vis;
    if (!C.code) return 'no room';
    if (!R.aligned) return 'not lined up';
    if (!HL.pn) return 'no presence sent';
    if (!S.trk) return 'not tracked';
    if (!h) return 'no ray';
    return C.frameN - h.n > 2 ? 'stale' : 'not yet';
  }
  // (a new window: the sender's counts afresh; the presences' own on their next arrival, by HL.t0)
  function hlReset(t) {
    HL.at = t; HL.t0++; HL.pn = HL.ps = HL.ph = 0; HL.hbs = false; HL.hm = HL.hd = 0;
    for (const S of HL.slots) { S.bs = false; S.mo = S.md = 0; S.fr = S.tr = 0; S.n = S.stale = 0; }
  }
  function handLog(arg) {
    const t = performance.now();
    if (arg === 'on') { const fresh = !HL.on; if (fresh) hlReset(t); HL.want = t; HL.on = true; return fresh ? 'new' : true; }   // ('new': sampling began just now, a window of its own)
    if (arg === 'off') { HL.want = 0; HL.on = false; return false; }
    const s = R.session, vis = s ? String(s.visibilityState || 'visible') : '', secs = Math.max(0.001, (t - (HL.at || t)) / 1000), out = { sent: null, drawn: null };
    if (s) {
      const o = { vis, xr: /ar/i.test(HOST.mode || '') ? 'ar' : 'vr', room: C.code ? 1 : 0, al: R.aligned ? 1 : 0, worn: HL.hm > 10 || HL.hd > 2 ? 1 : 0, hm: hlR(HL.hm, 1), hd: hlR(HL.hd, 1),
        pn: HL.pn, ps: HL.ps, ph: HL.ph, rate: hlR(HL.pn / secs, 1), n: HL.nsrc };
      for (let i = 0; i < HL.nsrc; i++) {
        const S = HL.slots[i], tf = S.fr ? Math.round(100 * S.tr / S.fr) : 0;
        o['s' + (i + 1)] = `h=${S.h} k=${S.k} trk=${S.trk} tf=${tf} emu=${S.em} in=${S.inLast} n=${S.n} stale=${S.stale} why=${hlWhy(i, vis) || '-'} mv=${hlR(S.mo, 1)} deg=${hlR(S.md, 1)} aim=${hlR(S.aim, 2)}`.slice(0, 200);
      }
      out.sent = o;
    }
    if (C.code) {
      const L = liveSt(), all = !L || peopleAll() || CAM.on, list = [...C.pres].filter(([, P]) => P.head && !P.cam && !P.out), o = { n: list.length, all: all ? 1 : 0, still: PPL.n.still, xr: HOST.session ? 1 : 0 };
      if (list.length > 12) o.cut = list.length - 12;
      list.slice(0, 12).forEach(([id, P], k) => {
        const m = member(id) || NOM, W = P.hl && P.hl.t0 === HL.t0 ? P.hl : null, D = OV.people && OV.people.get(id);
        const drawn = HOST.session ? (D ? (D.g.visible ? 1 : 0) : '-') : 'map', as = D && D.g.visible ? (D.asBody ? 'body' : 'rays') : '-';
        const hs = [0, 1].map(i => {
          const h = P.hands[i];
          if (!h) return `h${i}=-`;
          const st = P.still && P.still[i];
          return `h${i}=st:${st ? hlR((Math.min(t, P.at + STILL.lag) - st.t) / 1000, 1) : '-'}/aim:${hlR(h[6], 2)}/k:${hlR(stillK(P, i, t), 2)}/mv:${W && W.bs[i] ? hlR(W.mo[i], 1) : '-'}/deg:${W && W.bs[i] ? hlR(W.md[i], 1) : '-'}`;
        });
        const gs = [0, 1].map(i => `${i ? 'R' : 'L'}:${P.g && P.g[i] ? 1 : 0}:${W && W.gs[i] ? hlR(W.gm[i], 1) : '-'}`).join(',');
        o['m' + (k + 1)] = `id=${id.slice(0, 4)} nm=${String(m.name || 'Someone').replace(/\s+/g, '_').slice(0, 12)} here=${m.here ? 1 : 0} same=${L && P.st === L.id ? 1 : 0} drawn=${drawn} as=${as} n=${W ? W.n : 0} nh=${P.hands.length}${W && W.sw ? ' sw=' + W.sw : ''} gap=${hlR(Math.max(W ? W.gap : 0, t - P.at) / 1000, 2)} ${hs.join(' ')} g=${gs}`.slice(0, 200);
      });
      out.drawn = o;
    }
    hlReset(t);   // (the next 10 s)
    return out;
  }
  function unfollow() {
    log('unfollow', { st: C.follow, who: C.who });
    if ((C.stById.get(C.follow) || {}).arc) C.arcOff = C.code + '|' + C.follow;   // (the room's arc: not followed again by itself)
    C.follow = ''; C.mine = ''; C.live = ''; C.picked = false; C.who = ''; C.whoLeft = ''; C.liveSig = '';
    if (HOST.cur) pageCards(); else C.cardsOpen = false;   // (no story here yet: the Stories screen stays open, as before)
    changed();
  }
  // follow a person (a page only; the owner, 29 October 2026: a laptop for people who do not want to wear a headset follows
  // along): this page follows whichever station that person's headset runs, as their presence says (st: the circle they
  // walked into last, which stays theirs out of every circle), switching as they walk into the next circle (their
  // presence quiet, a headset taken off: the last one stays). It stops when they leave the room (the station stays
  // followed, as by hand), or when this page follows a station by hand, picks a story by hand, stops following, leaves
  // the room or starts a headset session
  function followPerson(id) {
    const m = member(id);
    if (!m || id === C.id || (HOST.session && !CAM.on) || !C.code || (m.kind !== 'ar' && m.kind !== 'vr')) return false;   // (a person in a headset, as the dialog offers; a camera follows too)
    C.who = id; C.whoName = m.name || 'Someone'; C.whoSt = ''; C.whoGone = 0; C.whoLeft = '';
    log('follow person', { who: id, kind: m.kind });
    whoStep(performance.now());
    changed();
    return true;
  }
  function whoStop(why) {
    if (!C.who) return;
    log('follow person off', { who: C.who, why });
    if (why === 'left the room') C.whoLeft = C.whoName;
    C.who = ''; C.whoSt = ''; C.whoGone = 0;
    changed();
  }
  // every pump: the followed person's station, from their presence (gone from the members for WHO_GONE while this page
  // is connected: they have left; a socket of theirs back within it, as after a relay restart, keeps them followed)
  function whoStep(t) {
    if (!C.who) return;
    if (HOST.session && !CAM.on) { whoStop('headset'); return; }   // (a camera follows during its session: camera mode)
    const m = member(C.who);
    if (m) { C.whoGone = 0; C.whoName = m.name || C.whoName; }
    else if (C.status === 'open' && C.welcomed) {
      if (!C.whoGone) { C.whoGone = t; changed(); } else if (t - C.whoGone > WHO_GONE) { whoStop('left the room'); return; }
    }
    const P = C.pres.get(C.who), id = P && P.st && C.stById.has(P.st) ? P.st : '';
    if (id !== C.whoSt) { C.whoSt = id; log('person moved', { who: C.who, st: id }); changed(); }
    if (id && C.follow !== id) choose(id, 'person');
  }
  // the dialog's line: "Following Ann (at The flock)"; out of every circle, where they were last
  function whoLine() {
    const m = member(C.who), name = (m && m.name) || C.whoName || 'Someone', at = C.stById.get(C.whoSt), L = C.stById.get(C.follow);
    return 'Following ' + name + (at ? ` (at ${stTitle(at)})` : L ? ` (last at ${stTitle(L)}; in no circle now)` : ' (not at a station yet)') +
      (m ? '' : ': not in the room just now');
  }
  // the stories' station: its spot (x, z), facing yaw; the content floats 1.4 m ahead
  const content = s => { const [fx, fz] = fwd(s.yaw); return [s.x + AHEAD * fx, s.z + AHEAD * fz]; };
  // where a station is drawn and placed in a headset: it glides to where the room has it, and the one carried here follows
  // the hand at once. One someone else carries (its writes have ts) moves as they moved it, a moment later (smoothing)
  const SHOWN = new Map();
  const shown = s => SHOWN.get(s.id) || s;
  function easeStations(dt) {
    const k = 1 - Math.exp(-dt * 12);
    for (const id of SHOWN.keys()) if (!C.stById.has(id)) SHOWN.delete(id);
    for (const s of C.st) {
      let E = SHOWN.get(s.id);
      if (!E) { SHOWN.set(s.id, { id: s.id, story: s.story, x: s.x, z: s.z, yaw: s.yaw }); continue; }
      E.story = s.story;
      if (MV.id === s.id) {   // (carried here: someone else's last move must not pull it back once put down)
        BUF.delete('st.' + s.id);
        if (MV.pose) { Object.assign(E, MV.pose); continue; }
      }
      const B = BUF.get('st.' + s.id);
      if (B && B.story === s.story) {
        bufSeed(B, { x: E.x, z: E.z, yaw: E.yaw });
        const v = bufAt(B, MIX.station);
        if (v) { E.x = v.x; E.z = v.z; E.yaw = v.yaw; if (bufDone(B)) BUF.delete('st.' + s.id); continue; }
      }
      let a = (s.yaw - E.yaw) % (2 * Math.PI);
      if (a > Math.PI) a -= 2 * Math.PI; else if (a < -Math.PI) a += 2 * Math.PI;
      if (Math.hypot(s.x - E.x, s.z - E.z) < 0.002 && Math.abs(a) < 0.002) { E.x = s.x; E.z = s.z; E.yaw = s.yaw; continue; }
      E.x += (s.x - E.x) * k; E.z += (s.z - E.z) * k; E.yaw += a * k;
    }
  }

