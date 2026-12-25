  // ------------------------------------------------------- the headset's menu --
  // The menu opens and closes with a click of either stick, or with tracked hands two quick pinches of the left hand
  // pointing at no panel (the owner, 31 October 2026: "Clock menu nur aufmachen mit stick click", "only left double
  // pinch"; the clock on the wrist that opened it until then went in v103: "watch can be totally hidden now"; the time
  // is in the menu's header), and closes by itself after IDLE.ms unused (not while calibrating). It floats in front of you
  // ("just make it float in front of the headset"; 1 November: "further away from the face by default, also should be
  // movable with grabbing": FLOAT, MG), in four tabs ("a tab in clock menu that shows the current circle story menu
  // card"; "a tab in clock menu for debug settings etc, one that shows the current circles menu"): Story (the story on
  // show's own panels, usable there), Settings (Exit, Recenter, the slideshow for every story, the headsets' settings,
  // the story's panels, the sound switches, the studio), Circles (the shared room: join one from the
  // list or by its code, the stations, the locks, Show all rings, the people, your name and colour, leave) and Debug (the
  // alignment and calibration, People, Sound check, the version, the connection, the browser and the frame rate).
  // It is closed at the start of every session (a notice says how to open it), and opens by itself (on Circles) for the
  // question in VR and the first time in a room with no stations.
  const TABS = [['story', 'Story'], ['settings', 'Settings'], ['circles', 'Circles'], ['debug', 'Debug']];
  // pages a story or a shared part adds to the menu (V2, 8 December 2026: HOST.menuPage, below; the network viewer's card of
  // your own its first): each a tab of its own after the four ('pg:' + its id), and in a room's limited menu a row that
  // opens it, so visitors have it too. This device's only: never in the room, a state() or a log line's values
  const MP = new Map();
  const tabOk = t => TABS.some(x => x[0] === t) || (/^pg:/.test(t) && MP.has(t.slice(3)));
  const tabsAll = () => TABS.concat([...MP.values()].map(p => ['pg:' + p.id, p.label]));
  // HOST.menuPage(p): a page of the menu, p = { id (letters, digits, - and _, at most 24), label (its tab's word), draw(K)
  // (draws it from K.y down with the kit K: ctx, x, y, w, h (the room left), bw (half a row), button(id, x, y, w, h, label,
  // { on, primary, dis, px }), wrap(s, x, y, w, lh, max) (-> its height), fit(s, w), font(px, weight), ink, muted, faint,
  // cyan, limited (in a room's limited menu); -> the y it ended at), sig() (what it shows now, read with the menu's own
  // signature at most ten times a second: another, and the menu is drawn again; nothing that changes every frame), press(id)
  // (a button it drew pressed) }; the same id again takes its place. -> a function that takes it away, as HOST.menuPage(id,
  // null) does (its tab shown: the Story tab again). A story or a shared part takes its pages away itself (the network
  // viewer's as its last viewer goes)
  HOST.menuPage = (p, off) => {
    const id = typeof p === 'string' ? p : p && p.id;
    if (typeof id !== 'string' || !/^[\w-]{1,24}$/.test(id)) return () => {};
    if (typeof p === 'string') {
      if (off === null && MP.delete(id)) { if (PNL.tab === 'pg:' + id) PNL.tab = 'story'; if (PNL.page === 'pg:' + id) PNL.page = 'main'; if (OV.panel) OV.panel.sig = ''; }
      return () => {};
    }
    if (typeof p.draw !== 'function') return () => {};
    const q = { id, label: String(p.label || id).slice(0, 24), draw: p.draw, sig: typeof p.sig === 'function' ? p.sig : null, press: typeof p.press === 'function' ? p.press : null };
    MP.set(id, q);
    if (OV.panel) OV.panel.sig = '';
    return () => { if (MP.get(id) === q) HOST.menuPage(id, null); };
  };
  const PEOPLE_ROWS = 6;   // people listed under Circles at most (the rest as a count): the menu floats in front of you
  const SCN_ROWS = 8;   // the studio relay's scenes listed on the headset's Add here page at most (a page lists them all)
  const FPS = { v: 0, n: 0, t0: 0, last: 0, k: 0, sum: 0, wmax: 0, mean: 0, worst: 0 };   // the headset's frame rate, for the Debug tab and the read-out
  const tab0 = () => { const t = get('xrMenuTab'); return TABS.some(x => x[0] === t) ? t : 'story'; };   // (a page's tab is not kept: its page may not be there at the next start)
  // where it floats: its middle pos.d m ahead of your eyes along the floor and pos.h m above them (below: negative),
  // turned to you, at scale (the panel is 0.42 m wide at 1: about 44 cm, read as the 28 cm one at 0.5 m was; too far for
  // a fingertip, the ray reaches it); pos is where you last left it with the grip (kept on this headset, xrMenuAt), else
  // 0.8 m ahead and 12 cm below your eyes. It stays put while you use it and glides back in front once your head has
  // turned more than turn (rad) from it, gone further than far or nearer than near (m, along the floor) or moved up or
  // down by rise (m); left somewhere by hand (pinned) it stays there until it closes
  const FLOAT = { scale: 1.05, turn: 30 * Math.PI / 180, far: 1.4, near: 0.35, rise: 0.25, ease: 6, pos: menuAt0(),
    placed: false, glide: false, pinned: false, y: 0, at: new THREE.Vector3() };
  function menuAt0() {
    let o = null;
    try { o = JSON.parse(get('xrMenuAt') || 'null'); } catch (e) { /* none kept */ }
    return o && Number.isFinite(o.d) && Number.isFinite(o.h) ? { d: Math.min(2, Math.max(0.3, o.d)), h: Math.min(0.6, Math.max(-0.8, o.h)) } : { d: 0.8, h: -0.12 };
  }
  // the menu carried by the grip (MG): the controller it follows, how far along its ray it was taken, and where the
  // menu's top edge was from that point
  const MG = { src: null, i: -1, dist: 0, off: new THREE.Vector3(), at: 0 };
  const PNL = { open: false, page: 'main', asked: '', empty: '', code: '', pass: '', home: false, tab: tab0(), used: 0, self: false, gs: 0, kp: null };   // (code: the letters typed on its keypad page; pass: the relay's password typed on its own, home: for the relay offered; gs: the room setup guide's page; kp: a keypad waiting for a word, HOST.collab.keypad)
  const IDLE = { ms: 20000 }, _vs = new THREE.Vector3();   // the menu closes by itself after this long unused (a press, or a ray or fingertip on it)
  function menuOpen(on, why) {
    on = !!on;
    if (on && CAM.on) return;   // (a camera has no menu: its overlay, camera mode)
    // (v268: in a headset with no story and no stage the overlay hangs nowhere: an open menu would be unseen, and poke()
    // would read a panel never built; a story's own load keeps today's way)
    if (on && HOST.session && !HOST.cur && !(OV.root && OV.root.parent)) return;
    if (on !== PNL.open) log('menu', { open: on, by: why || '' });
    // (opened or closed by hand: a sound from where it floats, or will; not when it opens or closes by itself, or for a test)
    if (on !== PNL.open && HOST.session && /^(stick|pinch|tap|phone|close)$/.test(why || '')) {
      const at = PNL.open && FLOAT.placed ? OV.panelG.position : HD.ok ? _vs.set(0, 0, -FLOAT.pos.d).applyQuaternion(HD.q).add(HD.p) : null;
      sfx(on ? 'open' : 'close', at);
    }
    kpEnd(null);   // (a keypad waiting for a word: cancelled)
    if (on) askClose('menu');   // (the question whether to go into a circle goes when the menu opens)
    if (on && HOST.extras && HOST.extras.choosing()) HOST.chooser.close('menu');   // (and what the right stick's double click asks)
    PNL.open = on; PNL.page = 'main'; PNL.code = ''; PNL.pass = ''; PNL.home = false; C.listing.menu = on; PNL.used = performance.now(); FLOAT.placed = false; FLOAT.pinned = false;
    if (!on && MG.src) menuPut();   // (closed while carried)
    PNL.self = on && /^(question|empty|guide|news)$/.test(why || '');   // (opened by itself, for the room: on Circles, and kept open until used; what is new on Debug)
    if (PNL.self) PNL.tab = why === 'news' ? 'debug' : 'circles';
    // (v304, takes.js: an open menu stops a take being recorded; one waiting for Keep or Drop is shown on the Story tab)
    // (only where the menu did not open for the room's own reasons above: a question, a guide, the news keep their tab)
    if (HOST.takes && HOST.takes.menu) try { if (HOST.takes.menu(on) && on && !PNL.self) PNL.tab = 'story'; } catch (e) { /* never in the way */ }
    if (on && !C.code) { listRooms(); nearFind('menu'); }
  }
  const toggleMenu = why => menuOpen(!PNL.open, why);
  // the menu this headset shows (ML, above): 'limited' in a shared room unless the room's switch says full, a test page
  // asks for full or staff unlocked it here; why says which
  const mlUnlocked = () => !!(ML.full && R.session && ML.s === R.session && ML.code === C.code);
  function menuLevel() {
    const why = ML.lim ? '' : !C.code ? 'no room' : CAM.on || camMode() ? 'camera' : phAR() ? 'phone' : ML.force ? 'test' : roomMenusFull() ? 'room' : mlUnlocked() ? 'unlocked' : '';
    return { level: why ? 'full' : 'limited', why: why || (ML.lim ? 'test' : 'room') };
  }
  const menuLimited = () => (ML.lim || !!C.code) && menuLevel().level === 'limited';
  // the room's switch (anyone, a page's Shared dialog or a full menu's Circles tab; never refused by a lock)
  function setMenusFull(on) {
    if (!C.code) return false;
    publish([['menus', { full: !!on, by: C.id, at: Math.round(now()) }]]);
    log('room menus', { full: !!on });
    changed();
    return true;
  }
  // both sticks held down for HOLD.ms (sticks): this headset's menu full or limited again, saying which
  function menuHold() {
    if (!C.code || !R.session) return;
    if (ML.force || roomMenusFull()) { log('menu hold', { full: true, room: true }); notice('Full menu', 'This room\'s menus are full for everyone: its Shared dialog has the switch.', 3500); return; }
    const on = !mlUnlocked();
    Object.assign(ML, { full: on, code: C.code, s: R.session, at: performance.now(), why: 'hold' });
    log('menu level', { full: on, by: 'hold' });
    sfx(on ? 'toggleOn' : 'toggleOff', null);
    notice(on ? 'Full menu' : 'Limited menu', on ? 'Every tab on this headset. Hold both sticks for 2 seconds again to lock it.' : 'The visitors\' menu. Hold both sticks for 2 seconds to unlock it.', 3500);
    if (OV.panel) OV.panel.sig = '';
    changed();
  }
  // the tabs, and the one it opens on: the one used last (kept on this headset)
  function setTab(t) { if (!tabOk(t)) return; kpEnd(null); PNL.tab = t; PNL.page = 'main'; PNL.code = ''; PNL.pass = ''; PNL.home = false; if (!/^pg:/.test(t)) put('xrMenuTab', t); }
  // where a press on the open menu sounds from (a headset; null on a screen)
  function menuAt() { return HOST.session && PNL.open && OV.panelG && OV.panelG.visible ? OV.panelG.position : null; }
  // how the menu opens, for the notices, and how it closes, for its header
  // (a phone's AR session, v125: the round button at the top right where it has its overlay, else two taps on the screen)
  const menuVia = () => (phAR() ? (camOverlaid() ? 'button' : 'taps') : HAND.hand ? 'hand' : 'stick');
  const menuWhere = () => ({ button: 'tap the round button at the top right, then The full menu', taps: 'tap twice on the screen, pointing at nothing', hand: 'pinch twice with your left hand', stick: 'click a stick' })[menuVia()];
  const menuHint = () => ({ button: 'Tap Close', taps: 'Tap twice on nothing', hand: 'Pinch twice (left hand)', stick: 'Click a stick' })[menuVia()] + ' to close; unused, it closes after ' + Math.round(IDLE.ms / 1000) + ' s';
  const menuHow = () => ({ button: 'Tap the round button at the top right for the menu.', taps: 'Tap twice on the screen, pointing at nothing, to open the menu.',
    hand: 'Pinch twice with your left hand, pointing at nothing, to open the menu.', stick: 'Click a stick to open the menu.' })[menuVia()];
  // Remove takes two presses (page and headset): the first arms it for 3 s ("Remove for everyone?")
  const armed = id => !!(C.rm && C.rm.id === id && performance.now() < C.rm.until);
  function removeAsk(id) {
    if (circlesLocked()) return false;
    if (armed(id)) { C.rm = null; remove(id); return true; }
    C.rm = { id, until: performance.now() + 3000 };
    setTimeout(changed, 3050);
    changed();
    return false;
  }
  // the story on show in this headset (the menu's Panels row): none on its Stories screen or away from every station in
  // a room
  const showing = () => (HOST.session && HOST.panels && HOST.cur && HOST.curKey && !HOST.onStories && !away() ? HOST.curKey : '');
  const PANELS_SAY = { shown: 'shown', controls: 'controls only', hidden: 'hidden' };
  // Smooth edges' note (real-world occlusion, v195: the menu's row and the phone's sheet)
  const OCCL_SMOOTH_NOTE = 'Softer edges; it costs a little. Turn off if the frame rate drops';
  // the time for the menu's header (hours and minutes, as the watch showed them)
  const timeNow = () => { const d = new Date(); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  // the story on show's two panels for the Story tab (its panels hook: { main, foot }, each with its canvas texture and
  // size), or null (no story on show, a story without the hook, away from every station)
  function storyPanels() {
    if (!showing()) return null;
    let sp = null;
    try { sp = HOST.cur.panels ? HOST.cur.panels() : null; } catch (e) { if (HOST.storyFault) HOST.storyFault('panels', e); }
    return sp && sp.main && sp.foot && sp.main.tex && sp.foot.tex && sp.main.w && sp.foot.w ? sp : null;
  }
  // each frame: the Story tab's planes over the menu's canvas where drawPanel left room for them (PNL.mirror), showing
  // the story's own panel textures; hidden on any other tab, page, or with the menu closed
  const MIRROR_KEYS = ['main', 'foot'];
  function mirrorStep() {
    const g = PNL.mirror, sp = OV.panelG.visible && PNL.tab === 'story' && g ? storyPanels() : null, k = OV.panel.mw / OV.panel.w;
    for (let i = 0; i < 2; i++) {
      const which = MIRROR_KEYS[i], m = OV.mirror[which], P = sp && sp[which];
      if (!P) { m.visible = false; continue; }
      if (m.material.map !== P.tex) { m.material.map = P.tex; m.material.needsUpdate = true; }
      const h = which === 'main' ? g.hm : g.hf, top = which === 'main' ? g.y0 : g.y0 + g.hm + g.gap;
      m.scale.set(g.w * k, h * k, 1);
      m.position.set((g.x + g.w / 2 - OV.panel.w / 2) * k, -(top + h / 2) * k, 0.002);
      m.visible = true;
    }
  }
  // (v137: not the light of what is pointed at: a change of the button under the ray draws just its rectangles again,
  // panelHover, and sends only those, not the whole menu)
  function panelSig() {
    return J([C.code, C.status, C.note, PNL.open, PNL.page, C.name, C.color, C.hereSet, here(), askHere(), R.status(), C.mine, C.live, armed(C.mine),
      C.st.map(s => s.id + s.story + (s.sync ? 's' : '') + (s.ask || '')),
      // (v136: the members only on the tabs that name them, the people's stations only on Circles, which lists them: anyone
      // walking into a circle drew the whole menu again, 5.5 MB to the GPU, whatever tab it showed)
      PNL.tab === 'circles' || PNL.tab === 'debug' ? C.members.map(m => m.id + m.name + m.color + m.kind + m.here + (m.host ? 'h' : '') + (m.out ? 'o' : '')) : '', PNL.tab === 'circles' ? [...C.pres].map(([id, P]) => id + P.st + (P.pc ? 'p' : '')) : '', PCP.on, R.aligned, C.via, hosting(), C.takeover, C.peer,
      C.code ? roomName() : (C.rooms || []).map(r => r.code + r.members + (r.title || '')), C.code ? '' : localRooms().map(r => r.code + r.name), C.roomsErr, C.relay, reloadArmed(), RL.busy, C.code ? nearShown() : [(C.near || []).map(r => r.code + r.members + r.name + r.title), C.netState, C.nearBusy, C.nearErr, (offer() || {}).code], sharedLine(), sourceLine(), versionNote(), scanNote(), fullNote(), floorNote(), forgetArmed(), freshArmed(), canFresh(), !!(R.saved || R.frame), R.sharedAlign, circlesLocked(), stLocked(sesSt()), roomLock(), peopleAll(),
      C.local, C.code ? 0 : localRooms().map(r => r.code + r.stations), !!R.again, HOST.slides ? HOST.slides.sig() : '', menuHint(), HOST.xr.sig(), showing(), showing() && HOST.panels.sig(showing()),
      PNL.page === 'sound' ? Math.floor(performance.now() / 500) + HOST.audio.pref : '', HOST.curKey, HOST.sfx ? HOST.sfx.sig() : '', HOST.xr.voice ? HOST.xr.voice() : '', (L => L && [L.vset, L.voice, L.vg])(look()), HOST.audio.muted, HOST.anchor && HOST.anchor.on, HOST.repeat,
      PNL.code, PNL.pass, PNL.kp && [PNL.kp.title, PNL.kp.value, PNL.kp.sh], askFirst(), fpsOn(), myBody(), bodiesOn(), BOD.can, HOST.mode, HOST.xr.walk ? HOST.xr.walk() + HOST.xr.walkWhy() + !!(HOST.cur && HOST.cur.sticks) + walkAway() + C.local + turnSay() : '', devOn(), PNL.page === 'news' ? [HOST.dev && HOST.dev.sig(), NEWS.fl, Math.round(NEWS.sc || 0)] : '', PNL.page === 'notes' ? notesSig() : '', PNL.page === 'checks' ? checksSig() : '', PNL.tab === 'debug' ? [J(val('same')), !!sameNow(), J(val('pres')), HERD.pres, PNL.page === 'same' ? [HERD.pick, HERD.pg, HOST.listRev] : '', J(val('storiesoff')), PNL.page === 'off' ? [SOFF.pg, HOST.listRev] : '', J(val('fresh')), J(val('hush')), J(val('rec')), RECD.why, resetArmed(), C.id, freshMine(freshKey())] : '',MSH.on, SCN.list.join('/'), AUTH.state, AUTH.at, PNL.home, HOME.state, homeOffer(), (r => r.label + !!r.fn)(recenterRow()), PNL.tab, ringsAll(), timeNow(), PNL.tab === 'story' ? !!storyPanels() : '', HOST.occlusion && HOST.occlusion.sig ? HOST.occlusion.sig() : '', HOST.extras ? HOST.extras.sig() : '', !!HOST.notes, PNL.tab === 'debug' ? [HOST.shell && HOST.shell.n, HOST.dev && HOST.dev.three ? HOST.dev.words3() + HOST.dev.three().armed : '', TRK.show, trkMenuLine(), placesSig(), layerSig(), HOST.notes && HOST.notes.runSig ? HOST.notes.runSig() : '', HOST.perfRun ? HOST.perfRun.sig() + (HOST.perfRun.state().line || '') : '', HOST.bench ? HOST.bench.sig() : ''] : '', PNL.tab === 'settings' ? sharpSig() + takeSig() : '', PNL.tab === 'circles' ? TH.sig : '',
      PNL.tab === 'story' ? takesSig() : '',   // (v304: the takes' rows, takes.js)
      pagesSig(),   // (V2: the pages HOST.menuPage added)
      presBlocked(), PRS.qq,   // (PR: presenter mode greys the limited page's Play and Start again, and Recenter; a presenter silent: the one-story pages say so)
      // (v214: the limited menu, the room's switch, and what the limited page shows that nothing above says)
      (L => [L, roomMenusFull(), subsDefault(), L ? (A => (A ? A.mode + A.playing : ''))(storyApp()) : '', L ? langButtons().map(o => o.l + o.on).join() : '', L ? R.state : '', L ? [guideOn(), (U => U.text + U.c)(lineUp()), !!R.calib, !!R.session, CAM.on] : ''])(menuLimited()),
      PNL.tab === 'story' || PNL.tab === 'settings' ? '' : [PNL.gs, guideOn(), (L => L.text + L.c)(lineUp()), checkState().text, CK.arm, CK.self, linedUp(), R.calib && R.calib.step,
        GD.fl, GD.red && GD.red.d, !!GD.ok, PNL.page === 'guide' ? [lineCase(), !!roomMk()] : '']]);
  }
  // the takes' rows on the Story tab, under the story's panels (v304; takes.js, HOST.takes.rows(dev): what they say and do).
  // Each row: { text } a line, or { b: [{ id, label, fn, on }], note } buttons side by side (half the width with a note
  // beside them, as the other tabs' rows). Nothing when takes.js has not come or has nothing to show here
  const takesSig = () => (HOST.takes && HOST.takes.sig ? nz(HOST.takes.sig, '') : '');
  // (the menu's height is fixed, S.h: where the story's panels leave less room, fewer takes a page, so that the last rows,
  // Older and a warning among them, are never cut off; a text row is counted at its three lines at most)
  function takeRows(S, x, y, w, bw) {
    const T = HOST.takes, ctx = S.ctx, hOf = rs => 42 + rs.reduce((a, r) => a + (r.text ? 98 : 66), 0) + 6;
    let rows = null;
    for (let per = 4; per >= 1; per--) { rows = T && T.rows ? nz(() => T.rows(devOn(), per), null) : null; if (!rows || y + hOf(rows) <= S.h - 24) break; }
    if (!rows || !rows.length) return y;
    ctx.font = FONT(22, 700); ctx.fillStyle = MUTED; ctx.fillText('TAKES', x, y); y += 36;
    for (const r of rows) {
      if (r.text) { ctx.font = FONT(21); ctx.fillStyle = r.warn ? '#ffb43b' : MUTED; y += wrapText(ctx, String(r.text), x, y, w, 28, 3) + 14; continue; }
      const b = r.b || [], ww = r.note ? bw : w, cw = b.length ? (ww - 16 * (b.length - 1)) / b.length : 0;
      b.forEach((c, i) => button(S, 'take:' + c.id, x + i * (cw + 16), y, cw, 56, String(c.label), c.fn || null, { px: 21, on: c.on === true, tog: typeof c.on === 'boolean' ? c.on : null }));
      if (r.note) { ctx.font = FONT(21); ctx.fillStyle = MUTED; wrapText(ctx, String(r.note), x + bw + 16, y + 2, bw, 28, 2); }
      y += 66;
    }
    return y + 6;
  }
  // the menu's Recenter (the owner, 30 October 2026): as the story panel's (its recenter hook: you in front again, or
  // Place again while anchored); at a station its scene and panel back where the story puts them, for everyone at its
  // circle, greyed while its story is locked (a story without the hook: the station's alone). Greyed away from every
  // station or with no story on show
  function recenterRow() {
    // (v268: no story but the shell's own Stories screen: its recenter, as a story's)
    const cur = HOST.cur || (HOST.home && HOST.home.mode === 'bare' ? HOST.home : null), own = !!(cur && typeof cur.recenter === 'function');
    if (placing()) return { label: 'Recenter', fn: recLocked(sesSt()) || presBlocked() ? null : () => (own ? cur.recenter() : recenterStation()) };
    if (!HOST.session || !own || away()) return { label: 'Recenter', fn: null };
    return { label: HOST.anchor && HOST.anchor.on ? 'Place again' : 'Recenter', fn: () => cur.recenter() };
  }
  // a room by its code (the owner, 30 October 2026: "Joining a room with code not possible in ar/vr?"): a keypad of the
  // 26 letters, the code so far, Delete, Join (three letters) and Back; joined as a code typed on a page is (a code with
  // no room says so on the menu, as on the page). In a room it joins another one
  function codePage(S, x, y, w) {
    const ctx = S.ctx, code = PNL.code || '', bw = (w - 16) / 2;
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText(C.code ? 'Join another room' : 'Join a room by its code', x, y); y += 42;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'Its three letters, as a screen\'s Shared dialog shows them, or a link after #s=' + (C.code ? '. You leave room ' + C.code + '.' : '.'), x, y, w, 28, 2) + 14;
    for (let i = 0; i < 3; i++) {   // the code: three boxes, the next one lit
      const bx = x + i * 112;
      rr(ctx, bx, y, 96, 96, 12); ctx.fillStyle = i === code.length ? 'rgba(70,217,255,0.20)' : 'rgba(149,166,189,0.13)'; ctx.fill();
      if (i === code.length) { ctx.lineWidth = 2; ctx.strokeStyle = CYAN; ctx.stroke(); }
      ctx.font = FONT(56, 700); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(code[i] || '', bx + 48, y + 50);
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    }
    y += 116;
    const kw = (w - 60) / 7, kh = 66;   // seven keys to a row
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i);
      button(S, 'key:' + ch, x + (i % 7) * (kw + 10), y + Math.floor(i / 7) * (kh + 10), kw, kh, ch, code.length < 3 ? () => { PNL.code = (PNL.code || '') + ch; } : null, { px: 30 });
    }
    y += 4 * (kh + 10) + 8;
    const ok = code.length === 3 && code !== C.code;
    button(S, 'code:del', x, y, bw, 60, 'Delete', code ? () => { PNL.code = code.slice(0, -1); } : null);
    button(S, 'code:join', x + bw + 16, y, bw, 60, ok ? 'Join ' + code : 'Join', ok ? () => { PNL.page = 'main'; PNL.code = ''; log('code', { code }); join(code); } : null, { primary: ok });
    y += 76;
    button(S, 'code:back', x, y, bw, 58, 'Back', () => { PNL.page = 'main'; PNL.code = ''; }, { px: 23 });
    return y + 58 + 24;
  }
  // the relay's password (relay --token, COLLAB_TOKEN; the owner, 3 November 2026), in place of the rest of the Circles tab
  // as the code's page: what is typed so far, a keypad of the 26 lower-case letters and the ten digits (headsets cannot
  // type, and the password is case-sensitive: whoever runs the relay picks a lower-case word with digits), Delete, Use
  // (greyed while nothing is typed) and Back; a refusal is said here. Kept on this headset once the relay accepts it
  function passPage(S, x, y, w) {
    // (the offered relay's, while no relay wants one: PNL.home; homeTry instead of authTry)
    const home = !!PNL.home && !authAsk() && !!homeOffer(), at = home ? homeOffer() : AUTH.at;
    const ctx = S.ctx, t = PNL.pass || '', bw = (w - 16) / 2, checking = home ? HOME.state === 'checking' : AUTH.state === 'checking';
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('The relay\'s password', x, y); y += 42;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'Lower-case letters and digits, as whoever runs the relay gave it. This headset keeps it for ' + (at.replace(/^https?:\/\//, '') || 'this relay') + ', so it is entered once' + (home ? ', and its rooms run on that relay.' : '.'), x, y, w, 28, 3) + 14;
    rr(ctx, x, y, w, 80, 12); ctx.fillStyle = 'rgba(70,217,255,0.12)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CYAN; ctx.stroke();
    ctx.textBaseline = 'middle';
    if (t) { ctx.font = FONT(40, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, t, w - 40), x + 20, y + 42); }
    else { ctx.font = FONT(24); ctx.fillStyle = MUTED; ctx.fillText('Type it below', x + 20, y + 42); }
    ctx.textBaseline = 'top';
    y += 96;
    const note = home ? homeLine() : AUTH.state === 'need' ? '' : authLine();
    if (note) { ctx.font = FONT(23, 700); ctx.fillStyle = checking ? MUTED : '#ffb43b'; y += wrapText(ctx, note, x, y, w, 30, 2) + 10; }
    const keys = 'abcdefghijklmnopqrstuvwxyz0123456789', kw = (w - 80) / 9, kh = 64;   // nine keys to a row
    for (let i = 0; i < keys.length; i++) {
      const ch = keys[i];
      button(S, 'pk:' + ch, x + (i % 9) * (kw + 10), y + Math.floor(i / 9) * (kh + 10), kw, kh, ch, t.length < 64 ? () => { PNL.pass = (PNL.pass || '') + ch; } : null, { px: 30 });
    }
    y += 4 * (kh + 10) + 8;
    const ok = !!t && !checking;
    button(S, 'pass:del', x, y, bw, 60, 'Delete', t ? () => { PNL.pass = t.slice(0, -1); } : null);
    button(S, 'pass:use', x + bw + 16, y, bw, 60, checking ? 'Checking...' : 'Use', ok ? () => (home ? homeTry(t) : authTry(t)) : null, { primary: ok });
    y += 76;
    button(S, 'pass:back', x, y, bw, 58, 'Back', () => { PNL.page = 'main'; PNL.pass = ''; PNL.home = false; }, { px: 23 });
    return y + 58 + 24;
  }
  // A keypad for a word (HOST.collab.keypad({ title, hint, value, max }): a promise of the text typed, or null), in place
  // of the tab shown: headsets cannot type, so pages that need a name (the studio's scenes) ask the shell. The text so far,
  // the 26 lower-case letters and the ten digits, space, '_', '.' and '-', Delete, OK (greyed while there is nothing but
  // spaces) and Back (options: caps, a Shift key with word capitals by default, as a phone's; empty, OK pressable with nothing typed). OK gives the text as typed; Back, another tab, the menu closing, another keypad or the session's end
  // give null. The menu opens for it (and closes after it, when it was closed before); it does not close by itself while
  // the keypad waits
  const KP_KEYS = 'abcdefghijklmnopqrstuvwxyz0123456789';
  // a named room's row in the menu's lists: its name in bold over its code and a line (rows stay 70 tall)
  function rowName(ctx, x, y, w, name, code, line) {
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, name, w), x, y + 2);
    ctx.font = FONT(19); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, code + ' \u00b7 ' + line, w), x, y + 36);
  }
  function keypad(o) {
    o = o && typeof o === 'object' ? o : {};
    return new Promise(res => {
      if (!HOST.session || !R.session || !OV.root || !OV.root.parent) { res(null); return; }   // (no headset menu to show it)
      const close = PNL.kp ? PNL.kp.close : !PNL.open, max = Math.max(1, Math.min(200, Math.floor(+o.max) || 60));   // (one waiting: its own close carried over)
      menuOpen(true, 'keypad');   // (cancels a keypad already waiting)
      PNL.kp = { title: String(o.title || 'Type a word').slice(0, 80), hint: String(o.hint || '').slice(0, 240), value: [...String(o.value || '')].slice(0, max).join(''), max, res, close, caps: !!o.caps, empty: !!o.empty, sh: null };
      log('keypad', { title: PNL.kp.title });
      if (OV.panel) OV.panel.sig = '';
    });
  }
  // the keypad's answer (null: cancelled), given once
  function kpEnd(v) {
    const K = PNL.kp;
    if (!K) return null;
    PNL.kp = null;
    log('keypad done', { ok: v !== null });
    try { K.res(v); } catch (e) { /* the asker's */ }
    if (OV.panel) OV.panel.sig = '';
    return K;
  }
  function kpDone(v) { const K = kpEnd(v); if (K && K.close) menuOpen(false, 'keypad'); }
  // the room's name asked for on the headset (the keypad, with capitals; OK with nothing typed clears it)
  function nameAsk() {
    keypad({ title: 'Name this room', hint: 'For everyone here, such as Lab or Hall. The code stays ' + C.code + '. OK with nothing typed clears it.', value: roomName(), max: 40, caps: true, empty: true })
      .then(v => { if (v !== null && v !== undefined && C.code) setRoomName(v); });
  }
  function keyPage(S, x, y, w) {
    const ctx = S.ctx, K = PNL.kp, t = K.value, bw = (w - 16) / 2, more = [...t].length < K.max, add = ch => (more ? () => { K.value = [...(K.value + ch)].slice(0, K.max).join(''); } : null);
    // (Shift: the next letter is a capital at the start and after a space; Shift flips that for one letter)
    const auto = !t || t.endsWith(' '), capNext = K.caps && (K.sh === null || K.sh === undefined ? auto : K.sh);
    const addL = ch => (more ? () => { K.value = [...(K.value + (capNext ? ch.toUpperCase() : ch))].slice(0, K.max).join(''); K.sh = null; } : null);
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, K.title, w), x, y); y += 42;
    if (K.hint) { ctx.font = FONT(21); ctx.fillStyle = MUTED; y += wrapText(ctx, K.hint, x, y, w, 28, 3) + 14; }
    rr(ctx, x, y, w, 80, 12); ctx.fillStyle = 'rgba(70,217,255,0.12)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CYAN; ctx.stroke();
    ctx.textBaseline = 'middle';
    if (t) { ctx.font = FONT(40, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, t.replace(/ /g, '\u00a0') + '|', w - 40), x + 20, y + 42); }
    else { ctx.font = FONT(24); ctx.fillStyle = MUTED; ctx.fillText('Type it below', x + 20, y + 42); }
    ctx.textBaseline = 'top';
    y += 96;
    const kw = (w - 80) / 9, kh = 64;   // nine keys to a row, then space and the three signs
    for (let i = 0; i < KP_KEYS.length; i++) {
      const ch = KP_KEYS[i];
      const letter = i < 26;
      button(S, 'kp:' + ch, x + (i % 9) * (kw + 10), y + Math.floor(i / 9) * (kh + 10), kw, kh, letter && capNext ? ch.toUpperCase() : ch, letter ? addL(ch) : add(ch), { px: 30 });
    }
    y += 4 * (kh + 10);
    const sw = 3 * kw + 20, spw = K.caps ? 2 * kw + 10 : sw;
    button(S, 'kp:space', x, y, spw, kh, 'space', add(' '), { px: 26 });
    if (K.caps) button(S, 'kp:shift', x + spw + 10, y, kw, kh, 'Shift', () => { K.sh = !auto; }, { px: 19, on: capNext });
    ['_', '.', '-'].forEach((ch, i) => button(S, 'kp:' + ch, x + sw + 10 + i * (kw + 10), y, kw, kh, ch, add(ch), { px: 34 }));
    y += kh + 18;
    const ok = K.empty || !!t.trim();
    button(S, 'kp:del', x, y, bw, 60, 'Delete', t ? () => { K.value = K.value.slice(0, -1); } : null);
    button(S, 'kp:ok', x + bw + 16, y, bw, 60, 'OK', ok ? () => kpDone(t) : null, { primary: ok });
    y += 76;
    button(S, 'kp:back', x, y, bw, 58, 'Back', () => kpDone(null), { px: 23 });
    return y + 58 + 24;
  }
  // the room setup guide (the owner, 2 November 2026: a group starts a shared room from zero and knows whether the headsets
  // line up; 3 November, part of every headset's start, on two fixed spots: the startup flow, GD): four pages in place of
  // the rest of the Circles tab, with Back, Next and Close (Skip for now while the flow shows it), the step's text short
  // and plain, a drawing where it helps, and over them a live status (the room, this headset's lineUp, the headsets lined
  // up and checked). Line up and Check say what this headset needs now (lineCase, roomMk)
  const GUIDE_T = ['Before you start', 'Line up', 'Check that you line up', 'Not lined up?', 'Areas'];
  function guidePage(S, x, y, w) {
    const ctx = S.ctx, k = Math.max(0, Math.min(GUIDE_T.length - 1, PNL.gs | 0)), bw = (w - 16) / 2, b3 = (w - 32) / 3;
    const para = (s, col, px) => { ctx.font = FONT(px || 22); ctx.fillStyle = col || INK; y += wrapText(ctx, s, x, y, w, Math.round((px || 22) * 1.32), 5) + 12; };
    const cal = !!R.calib, calBtn = (xx, ww, primary) => button(S, 'guide:cal', xx, y, ww, 60, cal ? 'Stop calibrating' : 'Calibrate', guideCal, { primary: primary && !cal, on: cal, px: 23 });
    // (v131: which area's crosses Calibrate takes, while the room has areas: the one found where you stand first)
    const areaRow = () => {
      const all = areasAll();
      if (all.length < 2 || cal) return;
      const k1 = guidePk(), A = all.find(q => q.id === k1) || all[0];
      button(S, 'guide:area', x, y, w, 58, `Calibrate on: ${A.name} (${A.L.join(' and ')})  ›`, () => { GD.touched = true; const i = all.indexOf(A); GD.pk = all[(i + 1) % all.length].id; }, { px: 22, tog: null });
      y += 72;
    };
    const stale = areaList().filter(areaStale);
    if (stale.length && (k === 1 || k === 4)) para(`Spots A and B were taped again since ${stale.map(A => A.name).join(', ')} ${stale.length > 1 ? 'were' : 'was'} measured: measure the areas again (Areas, the last page).`, AMBER, 21);
    const turn = n => () => { GD.touched = true; PNL.gs = n; };
    ctx.font = FONT(28, 700); ctx.fillStyle = INK; ctx.fillText('Room setup', x, y);
    ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.textAlign = 'right'; ctx.fillText(`Step ${k + 1} of ${GUIDE_T.length}`, x + w, y + 6); ctx.textAlign = 'left';
    y += 42;
    ctx.font = FONT(25, 700); ctx.fillStyle = CYAN; ctx.fillText(fit(ctx, GUIDE_T[k], w), x, y); y += 42;
    y = guideStatus(ctx, x, y, w) + 18;
    if (k === 0) {
      para('Each Quest scans this room once: Settings, Physical space, Space setup (with Physical space features on).');
      para('Every headset: the same Quest Browser version, the same bookmarked address, the same Wi-Fi.');
      para('Two tape crosses on the floor, A and B, about 2 m apart (1 m at least; an arrow from A to B helps). Every headset calibrates on them and checks on them, the controller\'s tip on the floor: they set the room and its floor.');
      drawTape(ctx, x, y, w, 150); y += 168;
    } else if (k === 1) {
      // Line up: what to do now (lineCase), and why after a check that was out
      const c = lineCase(), L = lineUp(), red = GD.red;
      if (red && c !== 'calib') para(red.spot === 'p' ? `Your last check was ${Math.round(red.d * 100)} cm out against someone else's tip.` : red.spot === 'e' ? 'You said the orange crosses are not on your spots.' :
        `Your last check: spot ${lettersOf(red.pk || '')[red.spot === 'b' ? 1 : 0]} was ${Math.round(red.d * 100)} cm from where this headset puts it.`, RED);
      if (c === 'calib') {
        const [CA, CB] = lettersOf(R.calib.k || '');
        para(R.calib.step === 'a' ? `Hold your controller pointing down, the bright ring at its tip on spot ${CA} on the floor${R.calib.k ? ' (' + areaName(R.calib.k) + ')' : ''}: hold still and pull the trigger.` : `Now spot ${CB} on the floor, a metre or more from ${CA}: hold still and pull the trigger.`);
        calBtn(x, bw, false); y += 76;
      } else if (c === 'check') {
        const M0 = roomMk(), LA = lettersOf(M0 ? M0.k : '')[0], an = M0 && M0.k ? areaName(M0.k) + '\'s' : 'the room\'s';
        para(L.h === 'marks' ? `Lined up from ${an} two spots. Now check it: one touch on spot ${LA}.` : `Lined up from ${an} two spots, through the shared space. Now check it: one touch on spot ${LA}.`);
        button(S, 'guide:tocheck', x, y, bw, 60, 'Check', turn(2), { primary: true, px: 23 });
        calBtn(x + bw + 16, bw, false); y += 76;
        areaRow();
      } else if (c === 'room') {
        const k1 = guidePk(), [CA, CB] = lettersOf(k1);
        para(areaList().length ? `This room has tape crosses in ${areasAll().length} areas. Calibrate on the two nearest you: hold your controller pointing down, its tip on the first (${CA}), and pull the trigger; then the second (${CB}).` :
          'This room has two spots, A and B: tape crosses on the floor. Calibrate on them: hold your controller pointing down, its tip on spot A, and pull the trigger; then spot B.');
        drawTape(ctx, x, y, w, 120, k1); y += 136;
        areaRow();
        calBtn(x, bw, true); y += 76;
        para('Spots gone? Put two new tape crosses on the floor and calibrate on them: they become the room\'s, and the others calibrate on them too.', MUTED, 21);
      } else if (c === 'first') {
        para('This room has no spots yet, and this headset is its first. Put two tape crosses on the floor, at least 1 m apart, about 2 m is best. Hold your controller pointing down, its tip on spot A, and pull the trigger; then spot B.');
        drawTape(ctx, x, y, w, 120); y += 136;
        calBtn(x, bw, true); y += 76;
        para('They set the room and its floor for everyone, today and next time: the other headsets calibrate on the same two spots.', MUTED, 21);
      } else {   // 'none': no spots yet, another headset is first
        para(L.k === 'ok' ? 'No spots in this room yet: the first headset picks them, then everyone calibrates on them. Lined up through the shared space for now: check it with someone.' :
          'No spots in this room yet. Put two tape crosses on the floor, about 2 m apart, and calibrate on them: they become the room\'s, and the others calibrate on them too.');
        button(S, 'guide:tocheck', x, y, bw, 60, 'Check with someone', L.k === 'ok' ? turn(2) : null, { primary: L.k === 'ok', px: 23 });
        calBtn(x + bw + 16, bw, L.k !== 'ok'); y += 76;
      }
      if (L.k === 'no' && c === 'none') { button(S, 'guide:fix', x, y, bw, 58, 'What to do', turn(3), { px: 23, color: '#ffb43b' }); y += 74; }   // (with spots: Calibrate is what to do)
    } else if (k === 2) {
      // Check: on its own at the room's spot A (or B) once the room has its spots; with someone always
      const M0 = roomMk();
      if (M0) {
        const [CA, CB] = lettersOf(M0.k);
        para(`Press Check at ${CA}, then put the bright ring at your controller's tip on spot ${CA} on the floor (not on an orange cross), hold still and pull the trigger. Spot ${CB} works too.` + (M0.k ? ` (${areaName(M0.k)}'s crosses: the Areas page checks the others.)` : ''));
        y = selfRow(S, x, y, w);
        para('Or with someone: both touch one spot, and each presses Check here within 20 s of the other.', MUTED, 21);
        y = checkRow(S, x, y, w, 'guide:check', true);
      } else {
        para('Lined up is what the app believes, so check it. A quick look: everyone\'s name tag floats just above their real head.');
        para('Touch the spot: two people hold a controller\'s tip on one spot, one after the other (or touch tips), and each presses Check here within 20 s of the other. Once the room has its two spots, one touch on spot A is enough.');
        drawTips(ctx, x, y, w, 150); y += 168;
        y = checkRow(S, x, y, w, 'guide:check');
      }
    } else if (k === 3) {
      para('1. Re-align: the shared space is asked for again and the room\'s frame taken again. Then check again.');
      button(S, 'guide:realign', x, y, bw, 58, R.again ? 'Re-aligning...' : 'Re-align', R.session && !cal ? () => realignNow() : null, { on: !!R.again, px: 23 });
      button(S, 'guide:again', x + bw + 16, y, bw, 58, 'Check again', turn(2), { px: 23 });
      y += 76;
      para('2. Calibrate on the two spots, on every headset: the bright ring at the controller\'s tip on spot A on the floor, hold still, pull the trigger; then spot B. Nothing overrides it, and it is found again next time.');
      calBtn(x, bw, false);
      y += 76;
      // (room-wide rows, never from the limited menu: a visitor lines up only themselves, v220)
      const lim = menuLimited(), fr = canFresh() && !lim, fa = freshArmed();
      para('3. Still out: check that each headset has scanned this room and runs the same browser version. Then a fresh shared space: everyone leaves AR, one headset enters first, the others after Room ready.');
      if (fr) { button(S, 'guide:fresh', x, y, bw, 58, fa ? 'Sure? Press again' : 'Fresh shared space', freshAsk, { px: 22, color: fa ? '#ffb43b' : undefined, on: fa }); y += 76; }
      else { ctx.font = FONT(21); ctx.fillStyle = MUTED; y += wrapText(ctx, lim ? 'A fresh shared space is for the room\'s staff (the full menu).' : 'A fresh shared space needs the laptop relay serving this page.', x, y, w, 28, 2) + 14; }
    } else {
      // Areas (v131): more tape crosses in other parts of the room, all in the one room frame. Add spots for another area
      // (a headset lined up with the room: best by its own spots), and check each area's crosses (a second headset lined
      // up elsewhere confirms an area measured)
      para('A big room, or rooms side by side: put two more tape crosses on the floor in each part, and every headset lines up again from the crosses nearest it, in the same room.');
      const D = AD.on;
      if (D && D.step === 'replace') {
        const old = areaOf(D.k);
        para(`These crosses are ${old ? old.name + '\'s (' + old.L.join(' and ') + ')' : 'an area\'s'}: replace them with the ones you touched?`, AMBER);
        button(S, 'guide:areareplace', x, y, bw, 60, 'Replace', menuLimited() ? null : () => { GD.touched = true; areaWrite(); }, { primary: !menuLimited(), px: 23 });
        button(S, 'guide:areastop', x + bw + 16, y, bw, 60, 'Cancel', () => { GD.touched = true; areaStop(); }, { px: 23 });
        y += 76;
      } else if (D) {
        para(D.step === 'a' ? `${D.name}: touch its first cross, ${D.L[0]}, with your controller's tip on the floor; hold still and pull the trigger.` : `Now ${D.L[1]}, a metre or more from ${D.L[0]}: hold still and pull the trigger.`, CYAN);
        button(S, 'guide:areastop', x, y, bw, 60, 'Stop adding', () => { GD.touched = true; areaStop(); }, { on: true, px: 23 });
        y += 76;
      } else {
        const lim = menuLimited(), can = canArea() && !lim;
        button(S, 'guide:areaadd', x, y, w, 60, 'Add spots for another area', can ? () => { GD.touched = true; areaAsk(); } : null, { primary: can, px: 23 });
        y += 68;
        ctx.font = FONT(21); ctx.fillStyle = MUTED;
        y += wrapText(ctx, lim ? 'Adding an area is for the room\'s staff (the full menu).' : can ? 'This headset is lined up by its own spots: it measures where the new crosses are in the room.' : areasAll().length >= AREA.max ? `A room has at most ${AREA.max} areas.` : R.calib ? 'Not while calibrating' : R.aligned && R.frame && !areaFrom() ? 'Calibrate this headset on the room\'s crosses first (Line up): lined up through the shared space, its own floor would go into the new crosses.' : 'Once this headset is lined up', x, y, w, 28, 3) + 14;
      }
      const cs = checkState(), can2 = canCheck();
      for (const A of areasAll()) {
        ctx.font = FONT(22, 700); ctx.fillStyle = areaStale(A) ? AMBER : INK;
        ctx.fillText(fit(ctx, `${A.L.join(' ')} · ${A.name} · ${A.d.toFixed(1)} m apart` + (areaStale(A) ? ' · measure again' : ''), w), x, y + 4); y += 40;
        const b3 = (w - 32) / 3;
        [0, 1].forEach(i => {
          const sp = i ? 'b' : 'a', on = CK.arm && CK.self === sp && (CK.pk || '') === A.id;
          button(S, `guide:acheck:${A.id || '-'}:${sp}`, x + i * (b3 + 16), y, b3, 58, on ? 'Stop checking' : 'Check at ' + A.L[i], on || can2 ? () => { GD.touched = true; checkArm(!on, sp, A.id); } : null, { on, px: 22 });
        });
        button(S, `guide:acal:${A.id || '-'}`, x + 2 * (b3 + 16), y, b3, 58, 'Calibrate here', !R.calib && !AD.on ? () => { GD.touched = true; GD.pk = A.id; guideCal(); } : null, { px: 21 });
        y += 72;
      }
      if (cs.text) { ctx.font = FONT(cs.s === 'done' ? 25 : 22, cs.s === 'done' ? 700 : 400); ctx.fillStyle = cs.col; y += wrapText(ctx, cs.text, x, y, w, cs.s === 'done' ? 33 : 29, 3) + 14; }
    }
    // Back, Next (Done on the last page: back to the Circles tab) and Close (Skip for now while the startup flow shows it)
    y += 4;
    const last = k === GUIDE_T.length - 1;
    button(S, 'guide:back', x, y, b3, 60, 'Back', k ? turn(k - 1) : null, { px: 23 });
    button(S, 'guide:next', x + b3 + 16, y, b3, 60, last ? 'Done' : 'Next', last ? guideClose : turn(k + 1), { primary: k === 0 || last, px: 23 });
    if (GD.fl === 1) button(S, 'guide:skip', x + 2 * (b3 + 16), y, b3, 60, 'Skip for now', guideClose, { px: 22 });
    else button(S, 'guide:close', x + 2 * (b3 + 16), y, b3, 60, 'Close', guideClose, { px: 23 });
    return y + 60 + 26;
  }
  // the guide's live status, in a box: the room, how this headset lines up (in its colour), the headsets lined up and
  // checked, and a note that matters (another browser version here, no room scan)
  function guideStatus(ctx, x, y, w) {
    const L = lineUp(), [n, of, ck] = linedUp(), note = L.k === 'ok' || L.k === 'wait' ? versionNote() || scanNote() : '', h = note ? 162 : 132;
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(149,166,189,0.10)'; ctx.fill();
    ctx.font = FONT(21); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, `Room ${C.code} · ${connLine()}`, w - 32), x + 18, y + 14);
    ctx.fillStyle = luCol(L); ctx.beginPath(); ctx.arc(x + 28, y + 61, 9, 0, 2 * Math.PI); ctx.fill();
    ctx.font = FONT(24, 700); ctx.fillText(fit(ctx, L.text || 'Lining up with the room...', w - 66), x + 46, y + 47);
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    ctx.fillText(fit(ctx, of > 1 ? `Headsets lined up: ${n} of ${of}, ${ck} checked` : 'No other headset in the room yet' + (GD.ok ? ' · checked' : ''), w - 36), x + 18, y + 94);
    if (note) { ctx.fillStyle = '#ffb43b'; ctx.fillText(fit(ctx, note, w - 36), x + 18, y + 124); }
    return y + h;
  }
  // Check at A and Check at B (a check on its own at the room's spot) and what the check says; returns the new y
  function selfRow(S, x, y, w) {
    const ctx = S.ctx, bw = (w - 16) / 2, M = roomMk(), can = canCheck() && !!M, cs = checkState(), LL = lettersOf(M ? M.k : '');
    for (const [i, sp] of [[0, 'a'], [1, 'b']]) {
      const on = CK.arm && CK.self === sp, A = sp.toUpperCase();   // (the button's id stays guide:selfA and guide:selfB, whichever area's)
      button(S, 'guide:self' + A, x + i * (bw + 16), y, bw, 64, on ? 'Stop checking' : 'Check at ' + LL[i], on || can ? () => { GD.touched = true; checkArm(!on, sp, M ? M.k : undefined); } : null,
        { primary: sp === 'a' && can && !CK.arm, on, px: 25 });
    }
    y += 80;
    if (!can && !CK.arm) { ctx.font = FONT(21); ctx.fillStyle = MUTED; y += wrapText(ctx, R.calib ? 'Not while calibrating' : 'Once this headset is lined up', x, y, w, 28, 1) + 10; }
    if (cs.text) { ctx.font = FONT(cs.s === 'done' ? 25 : 22, cs.s === 'done' ? 700 : 400); ctx.fillStyle = cs.col; y += wrapText(ctx, cs.text, x, y, w, cs.s === 'done' ? 33 : 29, 3) + 14; }
    return y;
  }
  // Check here (with someone) and what the check says (the guide's check page; the Debug tab has its own button); returns
  // the new y. quiet: below Check at A and B (not the page's main button; what the check says is said above it)
  function checkRow(S, x, y, w, id, quiet) {
    const ctx = S.ctx, bw = (w - 16) / 2, can = canCheck(), cs = checkState(), on = CK.arm && !CK.self;
    button(S, id, x, y, bw, 64, on ? 'Stop checking' : 'Check here', on || can ? () => { GD.touched = true; checkArm(!on); } : null, { primary: !quiet && !CK.arm && can, on, px: 25 });
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    wrapText(ctx, on ? 'Touch the spot, hold still, pull the trigger' : can ? 'Then touch the spot and pull the trigger' : R.calib ? 'Not while calibrating' : 'Once this headset is lined up', x + bw + 16, y + 4, bw, 28, 2);
    y += 80;
    if (!quiet && cs.text) { ctx.font = FONT(cs.s === 'done' ? 25 : 22, cs.s === 'done' ? 700 : 400); ctx.fillStyle = cs.col; y += wrapText(ctx, cs.text, x, y, w, cs.s === 'done' ? 33 : 29, 3) + 14; }
    return y;
  }
  // the two spots, A and B (an area's letters, k), tape crosses on the floor about 2 m apart, with an arrow from A to B
  // (seen from above)
  function drawTape(ctx, x, y, w, h, k) {
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(149,166,189,0.08)'; ctx.fill();
    const ax = x + w * 0.24, bx = x + w * 0.76, cy = y + h * (h < 140 ? 0.36 : 0.42), s = h < 140 ? 20 : 26, org = '#ffb43b';
    const tape = c => { ctx.fillStyle = org; ctx.fillRect(c - s, cy - 5, 2 * s, 10); ctx.fillRect(c - 5, cy - s, 10, 2 * s); };
    tape(ax); tape(bx);
    ctx.strokeStyle = org; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(ax + s + 14, cy); ctx.lineTo(bx - s - 26, cy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = org; ctx.beginPath(); ctx.moveTo(bx - s - 10, cy); ctx.lineTo(bx - s - 30, cy - 12); ctx.lineTo(bx - s - 30, cy + 12); ctx.closePath(); ctx.fill();
    ctx.textAlign = 'center';
    const LT = lettersOf(k || '');
    ctx.font = FONT(h < 140 ? 26 : 32, 700); ctx.fillStyle = INK; ctx.fillText(LT[0], ax, cy + s + 10); ctx.fillText(LT[1], bx, cy + s + 10);
    ctx.font = FONT(20); ctx.fillStyle = MUTED; ctx.fillText('about 2 m', (ax + bx) / 2, cy - (h < 140 ? 34 : 42));
    ctx.fillText(fit(ctx, 'tape crosses on the floor', w * 0.5), (ax + bx) / 2, cy + 18);
    ctx.textAlign = 'left';
  }
  // two controllers held tip to tip just over spot A (seen from the side), the bright ring where the tips meet
  function drawTips(ctx, x, y, w, h) {
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(149,166,189,0.08)'; ctx.fill();
    const cx = x + w / 2, fy = y + h - 40, ty = fy - 12, org = '#ffb43b';
    ctx.fillStyle = 'rgba(149,166,189,0.45)'; ctx.fillRect(x + 18, fy, w - 36, 2);   // (the floor)
    ctx.fillStyle = org; ctx.fillRect(cx - 40, fy - 5, 80, 5);   // (the tape at mark A)
    ctx.font = FONT(24, 700); ctx.fillStyle = org; ctx.fillText('A', cx + 50, fy - 28);
    // (each controller in its own frame: the tip at the origin, its ring just above it, the handle further up and out)
    const one = (dir, col) => {
      ctx.save(); ctx.translate(cx + dir * 6, ty); ctx.rotate(dir * 0.7);
      ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -23, 16, 0, 2 * Math.PI); ctx.stroke();
      rr(ctx, -12, -96, 24, 58, 11); ctx.fillStyle = col; ctx.fill();
      ctx.restore();
    };
    one(-1, '#46d9ff'); one(1, '#ff5ad9');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, ty - 2, 8, 0, 2 * Math.PI); ctx.stroke();
    ctx.font = FONT(20); ctx.fillStyle = MUTED; ctx.textAlign = 'center';
    ctx.fillText(fit(ctx, 'tip to tip over spot A, or one after the other', w - 36), cx, fy + 10); ctx.textAlign = 'left';
  }
  // the menu's Studio button (beside it the Design room's until v217, when the design room was parked): its label, what a
  // press does (or null: greyed), a note beside it and its colour. Outside a room a press opens it; in a room it puts its
  // circle at your feet (pageHere)
  const PAGE_ROW = {
    studio: { open: 'Studio', here: 'Studio here', at: 'You are in the studio', what: 'Your own models, trigger cubes and sounds',
      moves: 'Moves the room\'s studio to your feet', adds: 'The studio as a circle at your feet', another: 'Another studio circle at your feet' },
  };
  // the Settings tab's Take all stories button (v263, beside Frame rate): its label (short, the progress in it: half a
  // row), what a press does (null: greyed or under way), whether it is lit and a note (shown only when it stands alone),
  // from HOST.offline's state (sw.js takeAll's messages: run, done, full, off); null: no button
  function takeRow() {
    const O = HOST.offline;
    if (!O || !O.take || !O.state) return null;
    if (O.can && !O.can()) return { label: 'Take all stories', fn: null, on: false, note: 'Take all stories: not here, it needs the app over HTTPS', why: true };
    // (the label within half a row at 22 px: about 20 characters)
    const s = O.state(), m = s.msg, mb = b => Math.max(1, Math.round((+b || 0) / 1048576)), go = () => O.take(true);
    // (the percent in steps of 5, v264: the menu is drawn again at most 20 times a take, not at each file's message)
    if (m && m.state === 'run') return { label: 'Taking all: ' + (m.total ? 5 * Math.floor(20 * m.done / m.total) : 0) + '%', fn: null, on: true, note: `${m.done} of ${m.total} files, ${mb(m.bytes)} of about ${mb(m.need)} MB` };
    // (why: a take that could not start or ended short; drawn beside Frame rate too, v264)
    if (m && m.state === 'full') return { label: 'Too little room', fn: go, on: false, note: `Too little room on this headset (about ${mb(m.need)} MB)`, why: true };
    if (m && m.state === 'off') return { label: 'Offline: try again', fn: go, on: false, note: 'Offline now: press again once online', why: true };
    if (m && m.state === 'done') return m.failed ? { label: 'Take again: ' + m.failed + ' left', fn: go, on: false, note: `All but ${m.failed} files on this headset`, why: true }
      : { label: 'All stories here', fn: go, on: true, note: 'For use offline; new files come by themselves' };
    if (s.want) return { label: 'Taking all…', fn: null, on: true, note: 'Starting' };
    if (s.none) return { label: 'Take all stories', fn: go, on: false, note: 'It could not start here: press again', why: true };
    return { label: 'Take all stories', fn: go, on: false, note: 'Every story and its narration on this headset, for use offline' };
  }
  // (the label, whether it presses and a reason: the note's file counts change with every file, so they are drawn only
  // when the menu is redrawn anyway)
  const takeSig = () => { const r = takeRow(); return r ? r.label + !!r.fn + (r.why ? r.note : '') : ''; };
  function pageRow(key) {
    const m = meta(key), w = PAGE_ROW[key];
    if (!m || m.unknown) return { label: w.open, fn: null, note: 'Not in this version of the app', col: '' };
    if (!C.code) {
      const at = HOST.curKey === key;
      return { label: w.open, fn: at ? null : () => { menuOpen(false, key); log(key, { open: true }); HOST.go(key); }, note: at ? w.at : w.what, col: m.col };
    }
    const lk = circlesLocked(), has = !!pageOne(key);
    return { label: w.here, fn: lk ? null : () => pageHere(key), note: lk ? 'Not while the circles are locked' : has ? w.moves : (HOST.page(key) || {}).many && C.st.some(s => s.story === key && !s.kind) ? w.another : w.adds, col: m.col };
  }
  // in VR, once per room: are you with the others (calibrate, share their room) or somewhere else? (the Circles tab's and
  // the limited menu's)
  function questionRows(S, x, y, w) {
    const ctx = S.ctx, bw = (w - 16) / 2;
    ctx.font = FONT(22, 700); ctx.fillStyle = '#ffb43b'; ctx.fillText('ONE QUESTION', x, y); y += 36;
    ctx.font = FONT(26, 700); ctx.fillStyle = INK; y += wrapText(ctx, 'Are you in the same room as the others?', x, y, w, 34, 2) + 4;
    ctx.font = FONT(21); ctx.fillStyle = MUTED;
    y += wrapText(ctx, 'In this room: calibrate, and the stations stand where the others see them. Somewhere else: they stand round you.', x, y, w, 28, 3) + 12;
    button(S, 'ask:in', x, y, bw, 60, 'In this room', () => setHere(true), { primary: true });
    button(S, 'ask:away', x + bw + 16, y, bw, 60, 'Somewhere else', () => setHere(false));
    return y + 84;
  }
  // The limited menu (v214, a shared room's default, ML): one short page for visitors, no tabs, each row calling what the
  // full menu's (or the story panel's) matching row calls: Play or Pause and Start again (the story's play button and its
  // timeline's start, APP.togglePlay and APP.seek: the station's clock for everyone at the circle), Sound and the effects'
  // volume (the Settings tab's), Subtitles (this headset's own, as there), the pass story's language (its own panel's buttons),
  // Leave the circle (Back to the lobby), Line up again (Re-align), in the room with the others how it lines up, Calibrate
  // (Stop calibrating) and Room setup (v220), and Close. What comes by itself still comes in its
  // place: a keypad, the room setup guide (its check and Calibrate), the relay's password and the once-per-room question
  const storyApp = () => {
    const A = showing() && C.ready && C.hook && C.hook.APP;
    return A && HOST.stories().some(m => m.key === HOST.curKey) && typeof A.togglePlay === 'function' ? A : null;
  };
  // (plan row PL, 16 December 2026: no pass-only shell code) the languages of the story on show, as its langs hook states
  // them ({ list: [code or [code, name], ...], on: the code on show, set(code) }; null until it can switch: SPEC.md, "What
  // the story returns"): { l, name, on, fn } each, the name the story's or the language's own name in itself (langName:
  // 'Deutsch', 'English'); [] with fewer than two or no hook. The language stays the story's on this device, never the room's
  const LANG_NAMES = {};
  const langName = l => LANG_NAMES[l] || (LANG_NAMES[l] = (() => {
    try { const n = new Intl.DisplayNames([l], { type: 'language' }).of(l); if (n && n.toLowerCase() !== l.toLowerCase()) return n.charAt(0).toLocaleUpperCase(l) + n.slice(1); } catch (e) { /* a code Intl does not know */ }
    return l.toUpperCase();
  })());
  function langButtons() {
    let L = null;
    try { L = showing() && typeof HOST.cur.langs === 'function' ? HOST.cur.langs() : null; } catch (e) { if (HOST.storyFault) HOST.storyFault('langs', e); }
    const ls = L && Array.isArray(L.list) && typeof L.set === 'function' ? L.list.map(a => (Array.isArray(a) ? a : [a])).filter(a => typeof a[0] === 'string' && a[0]) : [];
    return ls.length < 2 ? [] : ls.map(([l, n]) => ({ l, name: typeof n === 'string' && n ? n : langName(l), on: L.on === l, fn: () => L.set(l) }));
  }
  // a page HOST.menuPage added (V2): its label, then what its draw hook draws with the kit K below (its buttons pressed
  // through its press hook), within save and restore; one that throws says so in a line, logged once a page. back: in the
  // limited menu, Back to its page at the foot
  function menuPageDraw(S, p, x, y, w, back) {
    const ctx = S.ctx;
    ctx.font = FONT(22, 700); ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, String(p.label).toUpperCase(), w), x, y); y += 38;
    const K = { ctx, x, y, w, h: S.h - y - (back ? 120 : 30), bw: (w - 16) / 2, limited: !!back, font: FONT, ink: INK, muted: MUTED, faint: FAINT, cyan: CYAN,
      fit: (s, ww) => fit(ctx, s, ww), wrap: (s, xx, yy, ww, lh, max) => wrapText(ctx, s, xx, yy, ww, lh, max),
      // (a button: its id the page's own; o: { on, primary, dis, px }; greyed with dis or no press hook)
      button: (id, bx, by, bww, bh, label, o) => { o = o || {}; button(S, 'pg:' + p.id + ':' + id, bx, by, bww, bh, String(label), o.dis || !p.press ? null : () => { try { p.press(String(id)); } catch (e) { log('menu page failed', { id: p.id, e: String((e && e.message) || e) }); } }, { on: o.on === true, primary: !!o.primary, px: o.px || 23, tog: typeof o.on === 'boolean' ? o.on : null }); } };
    let end = y;
    ctx.save();
    try { const r = p.draw(K); end = Number.isFinite(r) ? Math.max(y, r) : y; } catch (e) {
      if (p.bad !== true) { p.bad = true; log('menu page failed', { id: p.id, e: String((e && e.message) || e) }); }
      ctx.font = FONT(21); ctx.fillStyle = '#ffb43b'; end = y + wrapText(ctx, 'This page could not be drawn.', x, y, w, 28, 2);
    }
    ctx.restore();
    ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    y = end + 16;
    if (back) { ctx.fillStyle = 'rgba(149,166,189,0.22)'; ctx.fillRect(x, y, w, 2); y += 18; button(S, 'lim:back', x, y, w, 64, 'Back', () => { PNL.page = 'main'; }, { px: 26 }); y += 64 + 24; }
    return y;
  }
