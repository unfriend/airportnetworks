  // (the modularity and code review, plan row MR, row 11, step 3) A phone's AR is an inner closure: its names are its own,
  // and the code outside reaches only what the table gives, through the alias line after it (from that line on each is a
  // const; tools/shell/units.json, docs/agents/shared-rooms.md "The units of shared.js")
  const PHONE = (() => {
    // ============================================================== a phone's AR ==
    // A phone's (or a tablet's) AR session (v125; the owner, 8 November 2026: "No access to menu in ar on android, make it one
    // button on the top right"): a phone has no stick to click and no hand to pinch, so the shell's menu could not be opened in
    // its AR session. Such a session (a phone or a tablet, phoneDev, never a headset's browser; AR; not camera mode, which
    // keeps its own overlay) also asks for the DOM overlay ('dom-overlay', optional, on every rung of HOST.xr.request's
    // ladder; a refusal other than the person's or the browser's asks again at once without it, depth kept), its root this page's #xrPhone: one round menu
    // button at the top right, inside the safe areas. The root lets taps through to the session everywhere else
    // (pointer-events none on it, auto on its controls; beforexrselect cancelled only on its controls), so a tap on the scene
    // still points and presses as before. The button opens a sheet (HTML: at the foot in portrait, on the right in landscape,
    // scrollable, large buttons) with the menu's main rows, each doing what the headset menu's row does and showing its state
    // (phRows): Exit AR, Recenter, Sound (this session's mute), Narration (this session's), Sound effects, Subtitles,
    // Slideshow, Frame rate, Labels and Cards, Panels (the story on show's), Real world hides, and The full menu (the shell's
    // own menu in front of you, for the rest: a tap on the screen points at it and presses it). Close, or the button again,
    // closes the sheet; nothing new is stored. Without the overlay (domOverlayState missing): two quick taps on the screen (a
    // 'screen' input source, within PH.gap ms) pointing at none of the panels open and close the menu, as the left hand's
    // two pinches do (phTap). Untested on a real phone: the overlay, the safe areas, taps passing through, Chrome's own AR
    // controls beside the button
    const PH = { el: null, sess: null, asking: false, open: false, sig: '', tapAt: 0, gap: 400 };
    // a phone or a tablet (never a headset's browser: a phone's or a tablet's user agent, or the shell's own test for one,
    // HOST.handheld: a touch screen whose smaller side is at most 1100 px); its AR session now (not a camera); its menu
    // button shown (its own request's session, granted the overlay)
    const phoneDev = () => !IS_HEADSET && (DEV === 'phone' || !!(HOST.handheld && HOST.handheld.hand));
    const phAR = () => !!(R.session && HOST.session && phoneDev() && !CAM.on && HOST.mode === 'immersive-ar');
    const phShown = () => !!(R.session && PH.sess === R.session && !CAM.on && camOverlaid());
    // HOST.xr.request in a phone's AR (the camera mode's wrapper calls this): the overlay asked for too, its root #xrPhone
    // (shown, its controls not yet, while the session is asked for: a root not displayed may not be taken)
    // A refusal of the overlay (not the person's or the browser's own) is asked again without it by the request's own ladder
    // (extra.drop, index.html), straight after the failed request: the tap's activation lasts only a few seconds, and a retry
    // after more awaits may come too late for it. Refused again: the story says so on the page (its #xrmsg), in words that
    // say to tap Enter AR again
    function phAsk(ask0, mode) {
      phBuild();
      PH.asking = true; PH.el.hidden = false;
      let dropped = '';
      const end = () => { PH.asking = false; phStep(); };
      const onDrop = e => { dropped = (e && (e.message || e.name)) || 'refused'; log('phone AR asks again without the overlay', { e: dropped }); };
      let p;
      try { p = ask0(mode, { features: ['dom-overlay'], init: { domOverlay: { root: PH.el } }, drop: true, onDrop }); } catch (e) { p = Promise.reject(e); }
      return Promise.resolve(p).then(s => { PH.sess = s || null; end(); return s; }, e => {
        end();
        if (!dropped) throw e;   // (the person or the browser said no at the first ask: as it was)
        const why = (e && (e.message || e.name)) || 'refused';
        log('phone AR refused again', { e: why });
        const e2 = new Error(`it was refused with the menu button (${dropped}) and again without it (${why}). Tap Enter AR again.`);
        e2.name = (e && e.name) || 'Error';
        throw e2;
      });
    }
    // the session started or ended (watch): two taps on the screen heard (they open the menu only without the overlay)
    function phSession(s) {
      if (s && phoneDev()) quiet(() => s.addEventListener('selectend', phTap));
      if (!s) { PH.open = false; PH.tapAt = 0; }
      phStep();
    }
    // without the overlay: two quick taps on the screen pointing at none of the panels (not at the menu, a station or a
    // story's panel; the scene counts as nothing, as for the pinches) open and close the menu. Taken as each tap ends, once
    // the story has pointed its ray (its rays are pointed in frames, and a tap begins before its first)
    function phTap(e) {
      const src = e && e.inputSource, s = R.session;
      if (!src || src.targetRayMode !== 'screen' || !s || !phAR() || camOverlaid()) return;
      let i = -1;
      try { i = [...s.inputSources].indexOf(src); } catch (e2) { /* gone */ }
      const t = performance.now(), h = C.rays.get(i), panel = !!h && t - h.at < 250 && h.near < Infinity && !presBlocked();   // (presenter mode: a story panel on the ray presses nothing)
      if (i < 0 || hovOf(i) || panel || tipMode()) { PH.tapAt = 0; return; }   // (pointing at a panel: the story's, or the shell's)
      if (PH.tapAt && t - PH.tapAt < PH.gap) { PH.tapAt = 0; toggleMenu('tap'); return; }
      PH.tapAt = t;
    }
    // every frame of a session (tick), and as it starts or ends: the button only in a phone's AR with the overlay
    function phStep() {
      if (!PH.el) return;
      const on = phShown(), hide = !on && !PH.asking;
      if (!on) PH.open = false;
      PH.el.classList.toggle('live', on);
      if (PH.el.hidden !== hide) PH.el.hidden = hide;
      if (on) phRender();
    }
    // the sheet's rows, as the headset menu's (its Settings tab): what each does and what it shows now ({ id, label, on: lit
    // or not, null a plain button; fn: null greyed; wide; note })
    const PH_SAY = { fixed: 'in 3D', hidden: 'hidden', face: 'on top' };
    function phRows() {
      const rows = [], add = (id, label, on, fn, o) => rows.push(Object.assign({ id, label, on, fn: fn || null }, o));
      add('exit', 'Exit AR', null, () => { if (HOST.session && HOST.session.end) HOST.session.end(); });
      const rc = recenterRow();
      add('recenter', rc.label, null, rc.fn);
      const mu = !!HOST.audio.muted;
      add('sound', mu ? 'Sound: off' : 'Sound: on', !mu, () => (HOST.audio.mute ? HOST.audio.mute(!mu) : HOST.audio.toggle()));
      if (HOST.xr.setVoice) { const vo = !HOST.xr.voice || HOST.xr.voice(); add('voice', vo ? 'Narration: on' : 'Narration: off', vo, () => HOST.xr.setVoice(!vo)); }
      if (HOST.sfx) { const so = HOST.sfx.on(); add('sfx', so ? 'Sound effects: on' : 'Sound effects: off', so, () => HOST.sfx.set(!so)); }
      if (C.code) { const la = liveAvail(); add('live', "Room's live sound: " + LV.mode, la && LV.mode !== 'off', la ? () => setLiveMode(liveNext()) : null, { wide: true, note: la ? LIVE_SHORT[LV.mode] : 'Rooms on a relay only' }); }   // (v162: from the output page)
      if (C.code && !CAM.on) {   // Talk (v178): this phone's own
        const s = talkState(), b = talkBtns(s);
        add('talk', 'Talk: ' + (s.on ? 'on' : 'off'), s.on, b.talk ? () => setTalk(!s.on, 'phone') : null, { wide: true, note: talkLine(s) });
        add('talkmic', 'Mic: ' + (s.mic ? 'on' : 'muted'), s.on && s.mic, b.mic ? () => setTalkMic(!s.mic, 'phone') : null);
      }
      const su = HOST.xr.subs();
      add('subs', su ? 'Subtitles: on' : 'Subtitles: off', su, () => HOST.xr.setSubs(!su));
      if (HOST.slides) { const sl = !!HOST.slides.global(); add('slides', sl ? 'Slideshow: on' : 'Slideshow: off', sl, () => HOST.slides.setGlobal(!sl)); }
      if (HOST.xr.setFps) { const fo = fpsOn(); add('fps', fo ? 'Frame rate: on' : 'Frame rate: off', fo, () => HOST.xr.setFps(!fo)); }
      const lm = HOST.xr.labels(), nl = { face: 'fixed', fixed: 'hidden', hidden: 'face' }[lm];
      add('labels', 'Labels: ' + PH_SAY[lm], lm !== 'hidden', () => HOST.xr.setLabels(nl));
      if (HOST.xr.setCards) {
        const cm = cardMode(), nc = { fixed: 'face', face: 'hidden', hidden: 'fixed' }[cm];
        add('cards', 'Cards: ' + PH_SAY[cm], cm !== 'hidden', () => HOST.xr.setCards(nc));
      }
      const pk = showing(), pm = pk ? HOST.panels.get(pk) : '';
      add('panels', pm ? 'Panels: ' + PANELS_SAY[pm] : 'Panels', pm ? pm === 'shown' : null, pm ? () => HOST.panels.set(pk, HOST.panels.next(pk)) : null,
        { wide: true, note: !pm ? 'No story on show' : C.code ? 'Panels for this circle; labels, cards and sound effects for the room; subtitles for this device' : 'Panels: for ' + ((meta(pk) || {}).title || 'this story') + ' only' });
      if (HOST.occlusion && HOST.occlusion.set) {
        const O = HOST.occlusion, om = O.own(), ov = O.over(), lt = O.less ? O.less() : '', ag = !!lt && !!(HOST.xr.arLess && HOST.xr.arLess());   // (v327: AR asking for less said first; a press then only asks for everything again)
        add('occl', 'Real world hides: ' + O.say(om), om !== 'off', () => { if (HOST.xr.arAgain) HOST.xr.arAgain(); if (!ag) O.set(O.next(om)); }, { wide: true, note: ov ? (lt ? lt + ' ' : '') + 'This scene asks for its own: ' + O.say(ov) + '. Yours again in the next story.' : O.note ? O.note(om) : '' });
        if (O.setSmooth) { const so = O.smooth(); add('occlsmooth', 'Smooth edges: ' + (so ? 'on' : 'off'), so, () => O.setSmooth(!so), { wide: true, note: OCCL_SMOOTH_NOTE }); }
      }
      add('full', PNL.open ? 'Close the full menu' : 'The full menu', PNL.open, () => { menuOpen(!PNL.open, 'phone'); if (PNL.open) PH.open = false; },
        { wide: true, note: 'Everything else, in front of you: tap its buttons on the screen' });
      return rows;
    }
    function phBuild() {
      if (PH.el) return PH.el;
      const st = document.createElement('style');
      st.textContent = PH_CSS;
      document.head.appendChild(st);
      const el = document.createElement('div');
      el.id = 'xrPhone'; el.hidden = true;
      el.innerHTML = `<button type="button" class="xp-btn xp-ctl" data-xp="menu" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg></button>
      <div class="xp-sheet xp-ctl" role="dialog" aria-label="Menu" hidden><div class="xp-head"><h2>Menu</h2><button type="button" data-xp="close">Close</button></div><div class="xp-rows"></div></div>`;
      document.body.appendChild(el);
      PH.el = el;
      quiet(() => {
        // (a tap on the button or the sheet is never the session's; anywhere else it reaches the scene, as before)
        el.addEventListener('beforexrselect', ev => { if (ev.target && ev.target.closest && ev.target.closest('.xp-ctl')) ev.preventDefault(); });
        el.addEventListener('click', phClick);
      });
      return el;
    }
    function phClick(ev) {
      const b = ev.target && ev.target.closest && ev.target.closest('[data-xp]');
      if (!b || b.disabled || !PH.el.contains(b)) return;
      const id = b.dataset.xp;
      PH.tapAt = 0;
      if (id === 'menu') PH.open = !PH.open;
      else if (id === 'close') PH.open = false;
      else { const r = phRows().find(x => x.id === id); if (!r || !r.fn) return; r.fn(); }
      log('phone menu', { id, open: PH.open });
      PH.sig = '';
      phStep();
    }
    // the button's state and, open, the sheet's rows (drawn again only when what they say changes)
    function phRender() {
      const el = PH.el, sh = el.querySelector('.xp-sheet'), b = el.querySelector('.xp-btn');
      if (b.getAttribute('aria-expanded') !== String(PH.open)) b.setAttribute('aria-expanded', String(PH.open));
      if (sh.hidden === PH.open) sh.hidden = !PH.open;
      if (!PH.open) { PH.sig = ''; return; }
      const rows = phRows(), sig = J(rows.map(r => [r.id, r.label, r.on, !!r.fn, r.note || '']));
      if (sig === PH.sig) return;
      PH.sig = sig;
      el.querySelector('.xp-rows').innerHTML = rows.map(r => `<button type="button"${r.wide ? ' class="wide"' : ''} data-xp="${esc(r.id)}"${typeof r.on === 'boolean' ? ` aria-pressed="${r.on}"` : ''}${r.fn ? '' : ' disabled'}>${esc(r.label)}</button>` +
        (r.note ? `<p class="xp-note">${esc(r.note)}</p>` : '')).join('');
    }
    function phState() {
      const q = s => PH.el && PH.el.querySelector(s), b = q('.xp-btn'), sh = q('.xp-sheet'), vis = n => !!(n && n.getClientRects().length && getComputedStyle(n).display !== 'none');
      return { ar: phAR(), shown: phShown(), asking: PH.asking, overlaid: camOverlaid(), root: !!PH.el && !PH.el.hidden, button: vis(b), open: PH.open, sheet: vis(sh), menu: PNL.open,
        rect: b && vis(b) ? (r => [r.left, r.top, r.width, r.height].map(Math.round))(b.getBoundingClientRect()) : null,
        rows: PH.el ? [...PH.el.querySelectorAll('.xp-rows [data-xp]')].map(n => ({ id: n.dataset.xp, text: n.textContent, on: n.getAttribute('aria-pressed'), off: n.disabled })) : [] };
    }
    const PH_CSS = `
#xrPhone { position: fixed; inset: 0; z-index: 91; pointer-events: none; font: 15px/1.35 B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif; color: #e7eef8; -webkit-tap-highlight-color: transparent; }
#xrPhone[hidden] { display: none !important; }
#xrPhone .xp-btn, #xrPhone .xp-sheet { display: none; pointer-events: auto; }
#xrPhone.live .xp-btn { display: grid; }
#xrPhone.live .xp-sheet:not([hidden]) { display: block; }
#xrPhone .xp-btn { position: absolute; top: calc(12px + env(safe-area-inset-top)); right: calc(12px + env(safe-area-inset-right)); width: 52px; height: 52px; padding: 0; place-items: center; border-radius: 50%; background: rgba(4, 10, 20, 0.72); border: 2px solid rgba(231, 238, 248, 0.8); box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45); color: #e7eef8; }
#xrPhone .xp-btn[aria-expanded="true"] { background: #46d9ff; border-color: #46d9ff; color: #04131c; }
#xrPhone .xp-btn svg { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
#xrPhone .xp-sheet { position: absolute; left: calc(8px + env(safe-area-inset-left)); right: calc(8px + env(safe-area-inset-right)); bottom: calc(8px + env(safe-area-inset-bottom)); max-height: min(72vh, calc(100% - 84px - env(safe-area-inset-top) - env(safe-area-inset-bottom))); overflow-y: auto; overscroll-behavior: contain; box-sizing: border-box; padding: 12px 14px 14px; background: rgba(4, 10, 20, 0.92); border: 1px solid rgba(149, 166, 189, 0.35); border-radius: 16px; }
@media (orientation: landscape) and (min-width: 560px) {
  #xrPhone .xp-sheet { left: auto; top: calc(76px + env(safe-area-inset-top)); width: min(380px, 48vw); max-height: none; }
}
#xrPhone .xp-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
#xrPhone .xp-head h2 { font-size: 19px; margin: 0; }
#xrPhone .xp-rows { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#xrPhone .xp-rows .wide, #xrPhone .xp-note { grid-column: 1 / -1; }
#xrPhone .xp-sheet button { font: inherit; font-size: 15px; color: #e7eef8; background: rgba(149, 166, 189, 0.2); border: 1px solid rgba(149, 166, 189, 0.4); border-radius: 10px; padding: 10px 12px; min-height: 48px; text-align: left; }
#xrPhone .xp-sheet button[aria-pressed="true"] { border-color: #46d9ff; background: rgba(70, 217, 255, 0.22); font-weight: 700; }
#xrPhone .xp-sheet button:disabled { opacity: 0.45; }
#xrPhone .xp-head button { min-width: 84px; text-align: center; }
#xrPhone .xp-note { margin: -4px 2px 4px; font-size: 12.5px; color: #a9b8cc; }
`;
    return Object.freeze({ PH, phAR, phAsk, phSession, phShown, phState, phStep, phoneDev });
  })();
  const { PH, phAR, phAsk, phSession, phShown, phState, phStep, phoneDev } = PHONE;

  // ============================================================ the page's dialog ==
  // The Shared button (top bar and Stories screen): the relay, the open rooms, your name and colour, and when
  // joined the room map (stations and people from above), Follow per station, Arrange all, Add, Remove.
  const DLG = { open: false, el: null, map: null };
  const $ = s => DLG.el.querySelector(s);
  function dialog(open) {
    DLG.el = DLG.el || document.getElementById('shared');
    if (!DLG.el) return;
    DLG.open = open; C.listing.dialog = open;
    DLG.el.hidden = !open;
    document.querySelectorAll('[data-open-shared]').forEach(b => b.setAttribute('aria-expanded', open ? 'true' : 'false'));
    if (!open) return;
    if (!DLG.bound) quiet(bindDialog);   // (the shell's listeners: a story change must not remove them)
    $('#shRelay').value = C.relay.replace(/^http/, 'ws');
    $('#shName').value = C.name;
    detect().then(() => { if (!C.code) { listRooms(); nearFind('dialog'); } renderDialog(); });
    if (C.code) scenesFetch().then(() => renderDialog());   // (the studio relay's scenes, for Add)
    if (C.code) trkPing(false).then(() => trkRender());   // (the PC's trackers: their section while the relay has them)
    renderDialog();
    setTimeout(() => { const f = $(C.code ? '[data-sh="close"]' : C.relay ? '[data-sh="start"]' : homeOffer() ? '#shHome' : '#shRelay'); if (f) f.focus(); }, 50);
  }
  function bindDialog() {
    DLG.bound = true;
    // (a press beginning on Setting up a room: the list is not written again under it for a moment, guideList)
    DLG.el.addEventListener('pointerdown', ev => { if (ev.target && ev.target.closest && ev.target.closest('.sh-lu')) DLG.luDown = performance.now(); });
    DLG.el.addEventListener('click', ev => {
      if (ev.target === DLG.el) { dialog(false); return; }
      const b = ev.target.closest('[data-sh]');
      if (!b) return;
      const [act, arg] = b.dataset.sh.split(':');
      if (act === 'close') dialog(false);
      else if (act === 'relay') typed($('#shRelay').value);
      else if (act === 'pass') { const f = $('#shPass'); if (f && f.value.trim()) authTry(f.value); }
      else if (act === 'forget') authForget();
      else if (act === 'home') { const f = $('#shHome'); if (f && f.value.trim()) homeTry(f.value); }
      else if (act === 'relay2') { const v = $('#shRelay2') && $('#shRelay2').value; if (v) { setRelay(v, 'typed'); probe(performance.now(), true); } }
      else if (act === 'refresh') { listRooms(); nearFind('refresh'); }
      else if (act === 'start') create();
      else if (act === 'join' || act === 'again') join(arg);
      else if (act === 'near') setNear(!nearShown());
      else if (act === 'roomname') setRoomName($('#shRoomName').value);
      else if (act === 'open') join(arg, true);
      else if (act === 'code') join($('#shCode').value);
      else if (act === 'leave') leave(false, true);
      else if (act === 'follow') { choose(arg, 'follow'); dialog(false); if (!C.cardsOpen) HOST.closePicker(); }   // (an All stories circle's cards: its Stories screen stays)
      else if (act === 'unfollow') unfollow();
      else if (act === 'camera') { camStart('dialog'); return; }   // (camera mode: within this tap, as Enter AR)
      else if (act === 'pcam') { pcStart('dialog'); return; }   // (the desktop preview camera)
      else if (act === 'output') { if (OUT.on) outStop('dialog'); else outStart('dialog'); return; }   // (the output page: MIDI and OSC)
      else if (act === 'live') setLiveMode(liveNext());   // (the room's live sound here: auto, on, off)
      else if (act === 'talk') setTalk(!TK.on, 'dialog');   // (Talk here, v178: within the click, so the press opens the microphone at once)
      else if (act === 'talkmic') setTalkMic(!TK.mic, 'dialog');
      else if (act === 'who') { if (followPerson(arg) && C.whoSt) dialog(false); }   // (not at a station yet: the dialog stays, saying so)
      else if (act === 'remove') removeAsk(arg);
      else if (act === 'arrange') arrange({ x: 0, z: 0, yaw: 0 });
      else if (act === 'lock') setLock(!circlesLocked());
      else if (act === 'free') HOST.xr.setFree(!HOST.xr.free());
      else if (act === 'ask') setAsk(!askFirst());
      else if (act === 'subs') setSubsDefault(!subsDefault());   // (the room's default for subtitles, v215: every headset back to it)
      else if (act === 'menus') setMenusFull(!roomMenusFull());   // (the headsets' menus, limited or full: the room's, never locked)
      else if (act === 'same') { const k = $('#shSame') && $('#shSame').value; if (k) sameSet(k, sameKey() ? undefined : { pres: HERD.pres }); }   // (Everyone into one story: developer mode, never locked; presenter mode with it as its switch says)
      else if (act === 'pres') { if (sameKey()) presSet(!presKey()); else HERD.pres = !HERD.pres; }   // (presenter mode, PR: at once while one story holds, else with it)
      else if (act === 'samerelease') sameRelease();
      else if (act === 'offall') soffSet([], false);   // (AC: Show all, every story at the room's circles again)
      else if (act === 'resetall') { resetAsk('dialog'); setTimeout(renderDialog, 3050); }   // (v328: developer mode; two presses)
      else if (act === 'freshjoin') freshSet(!freshOn(), 'dialog');
      else if (act === 'hush') hushSet(!hushKey(), 'dialog');   // (v329: developer mode; the room's join and leave sounds)
      else if (act === 'recall') recSet(!recKey(), 'dialog');   // (v330: developer mode; every device in the room records a run log)
      else if (act === 'lask' || act === 'lre') staffAsk(arg, act === 'lask' ? 'check' : 'realign', 'dialog');   // (L1: developer mode; one headset asked)
      else if (act === 'lunchk') askUnchecked();
      else if (act === 'sfx') { if (HOST.sfx) HOST.sfx.set(!HOST.sfx.on()); }   // (in a room the room's; turned on, the click's own sound says so)
      else if (act === 'voice') { const L = look(); if (L) setVoiceAll(!L.voice); else HOST.xr.setVoice(!HOST.xr.voice()); }   // (in a room: for everyone, every headset's own going)
      else if (act === 'panels') { const S = sessOf(C.stById.get(arg)), v = stPanels(S); if (S) setStPanels(S.id, PANELS[(PANELS.indexOf(v) + 1) % 3]); }   // (not locked with the circles; an All stories circle's: its session's)
      else if (act === 'stlock') { const S = sessOf(C.stById.get(arg)); if (S) setStLock(S.id, !stLocked(S)); }   // (a story's lock: neither is the circles')
      else if (act === 'allsync') { const s = C.stById.get(arg); if (s) setAllSync(arg, !s.sync); }
      else if (act === 'stask') { const s = C.stById.get(arg); if (s) setStAsk(arg, askNext(s)); }   // (a circle's own way in: never locked)   // (an All stories circle's switch: never locked)
      else if (act === 'fresh') { freshAsk(); setTimeout(renderDialog, 3050); }
      else if (act === 'reload') { reloadAsk('dialog'); setTimeout(renderDialog, 3050); }   // (Update the room: never refused by a lock)
      else if (act === 'trkon') setTrk({ on: !trkKey().on });   // (the PC's trackers in this room: anyone, never refused by a lock)
      else if (act === 'trkspot') { trkSpot(arg); return; }   // (lining up by hand: spot A, then spot B)
      else if (act === 'add') { const k = $('#shAdd').value, id = addOne(k, freeSpot()); if (id) log('added', { st: id, story: k }); }
      else if (act === 'color') setMe({ color: arg });
      else if (act === 'copy') { try { navigator.clipboard.writeText(link()); b.textContent = 'Copied'; } catch (e) { /* no clipboard */ } }
      renderDialog();
    });
    $('#shName').addEventListener('change', ev => setMe({ name: ev.target.value.trim() || C.name }));
    $('#shRoomName').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); setRoomName(ev.target.value); } });
    // an All stories circle's story, picked in its row (Choosing a story: back to its cards), for everyone there
    DLG.el.addEventListener('change', ev => { const q = ev.target.closest('[data-sh-pick]'); if (q && q.value) { allPickAt(q.dataset.shPick, q.value); renderDialog(); } });
    // the PC's trackers: a name typed for one (the room's trk.names), the tracker picked to take a spot from
    DLG.el.addEventListener('change', ev => { const q = ev.target.closest('[data-trkname]'); if (q) setTrkName(q.dataset.trkname, q.value); else if (ev.target.id === 'shTrkPick') TRK.pick = ev.target.value; else if (ev.target.id === 'shTrkArea') { TRK.pk = ev.target.value; TRK.spot.a = null; trkRender(); } });
    $('#shLabels').addEventListener('change', ev => { HOST.xr.setLabels(ev.target.value); renderDialog(); });
    if ($('#shPres')) $('#shPres').addEventListener('change', ev => { if (ev.target.value) presWho(ev.target.value); renderDialog(); });   // (presenter mode: who presents, PR)
    DLG.el.addEventListener('change', ev => { const q = ev.target.closest('[data-shoff]'); if (q) { soffSet(q.dataset.shoff, !q.checked); renderDialog(); } });   // (AC: a story off or on at the room's circles, at once)
    $('#shCards').addEventListener('change', ev => { HOST.xr.setCards(ev.target.value); renderDialog(); });
    { const e = $('#shStoryLock'); if (e) e.addEventListener('change', ev => { setRoomLock(ev.target.value); renderDialog(); }); }   // (the room's story lock, RL: never refused by a lock)
    $('#shRelay').addEventListener('keydown', ev => { if (ev.key === 'Enter') { typed(ev.target.value); renderDialog(); } });
    $('#shPass').addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.value.trim()) authTry(ev.target.value); });
    $('#shHome').addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.value.trim()) homeTry(ev.target.value); });
    $('#shCode').addEventListener('keydown', ev => { if (ev.key === 'Enter') join(ev.target.value); });
    DLG.map = $('#shMap');
    DLG.map.style.touchAction = 'none';
    // a station's dot dragged moves it, its square dragged turns it (out to the room ten times a second, so the
    // headsets see it move); a click on either follows it
    const at = ev => { const r = DLG.map.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    DLG.map.addEventListener('pointerdown', ev => {
      if (MAP.drag || ev.button !== 0) return;
      const [px, py] = at(ev), g = mapGrab(px, py), s = g && !g.pc && C.stById.get(g.id);
      if (g && g.pc && MAP.tf) {   // (the preview camera: written once, as it is let go)
        const M = pcamMap();
        MAP.drag = { pc: true, turn: g.turn, pid: ev.pointerId, px, py, moved: false, tf: MAP.tf, ox: M.p[0] - MAP.tf.ix(px), oz: M.p[2] - MAP.tf.iz(py), from: M, pose: null };
        try { DLG.map.setPointerCapture(ev.pointerId); } catch (e) { /* a pointer the page made up */ }
        ev.preventDefault();
        return;
      }
      if (!s || !MAP.tf) return;
      MAP.drag = { id: g.id, turn: g.turn, pid: ev.pointerId, px, py, moved: false, tf: MAP.tf, ox: s.x - MAP.tf.ix(px), oz: s.z - MAP.tf.iz(py),
        from: { x: s.x, z: s.z, yaw: s.yaw }, pose: null, at: 0, sent: '', locked: circlesLocked() };   // (locked: a click still follows)
      try { DLG.map.setPointerCapture(ev.pointerId); } catch (e) { /* a pointer the page made up */ }
      ev.preventDefault();
    });
    DLG.map.addEventListener('pointermove', ev => {
      const D = MAP.drag;
      if (!D || ev.pointerId !== D.pid) return;
      if (D.pc) {   // the preview camera: moved along the floor, or aimed (its tilt, roll and field of view kept)
        if (!ev.buttons) { end(ev); return; }
        const r = DLG.map.getBoundingClientRect(), [qx, qy] = at(ev), px = Math.max(0, Math.min(r.width, qx)), py = Math.max(0, Math.min(r.height, qy));
        if (!D.moved && Math.hypot(px - D.px, py - D.py) < 4) return;
        D.moved = true;
        const x = D.tf.ix(px), z = D.tf.iz(py), F = D.from, A = pcamAngles(F.q);
        D.pose = D.turn ? { p: F.p.slice(), q: pcamQ(Math.atan2(z - F.p[2], x - F.p[0]), A.tilt, A.roll), fov: F.fov } : { p: [x + D.ox, F.p[1], z + D.oz], q: F.q.slice(), fov: F.fov };
        drawMap();
        return;
      }
      const s = C.stById.get(D.id);
      if (!s) { MAP.drag = null; return; }
      if (!ev.buttons) { end(ev); return; }   // the button came up where we did not hear it
      const r = DLG.map.getBoundingClientRect(), [qx, qy] = at(ev), px = Math.max(0, Math.min(r.width, qx)), py = Math.max(0, Math.min(r.height, qy));
      if (!D.moved && Math.hypot(px - D.px, py - D.py) < 4) return;
      D.moved = true;
      if (D.locked) return;   // a drag, not a click, but nothing moves
      const x = D.tf.ix(px), z = D.tf.iz(py);
      D.pose = D.turn ? { x: s.x, z: s.z, yaw: Math.atan2(-(x - s.x), -(z - s.z)) } : { x: x + D.ox, z: z + D.oz, yaw: s.yaw };
      mapSend(D, false);
      drawMap();
    });
    function end(ev) {
      const D = MAP.drag;
      if (!D || ev.pointerId !== D.pid) return;
      MAP.drag = null;
      if (D.pc) {   // (the preview camera: one write as it is let go; an interrupted drag writes nothing)
        if (D.moved && D.pose && ev.type === 'pointerup' && pcamWrite(D.pose, 'map')) sfx('place', null, { pan: (ev.clientX / Math.max(1, innerWidth) * 2 - 1) * 0.35 });
        drawMap();
        return;
      }
      if (ev.type === 'pointercancel' || ev.type === 'lostpointercapture') {   // interrupted: back where it was
        if (D.moved) { D.pose = D.from; D.sent = ''; mapSend(D, true); }
      } else if (D.moved) { mapSend(D, true); if (!D.locked) sfx('place', null, { pan: (ev.clientX / Math.max(1, innerWidth) * 2 - 1) * 0.35 }); }
      else if (ev.type === 'pointerup') { choose(D.id, 'follow'); renderDialog(); }   // a click
      drawMap();
    }
    DLG.map.addEventListener('pointerup', end);
    DLG.map.addEventListener('pointercancel', end);
    DLG.map.addEventListener('lostpointercapture', end);
  }
  // the relay field: a relay's address, or peer:host[:port][/path] (another introduction server for peer to peer; peer:off
  // turns it off, peer:public goes back to PeerJS's own)
  function typed(v) {
    if (/^\s*peer:/i.test(v)) { setPeer(v, 'typed'); $('#shRelay').value = C.relay.replace(/^http/, 'ws'); return; }
    setRelay(v, 'typed'); listRooms();
  }
  // a desktop's new station: on the arc's free side, so it does not land on another one
  function freeSpot() {
    for (let k = 0; k < 24; k++) {
      const a = k * 0.9, r = 2.4 + 0.5 * k, p = { x: r3(r * Math.sin(a)), z: r3(-r * Math.cos(a)), yaw: r3(a + Math.PI) };
      if (!C.st.some(s => Math.hypot(s.x - p.x, s.z - p.z) < ROW.gap)) return p;   // as far apart as Arrange all
    }
    return { x: 0, z: 0, yaw: 0 };
  }
  // (v328: while Defaults on joining is on, with &fresh, so a headset that opens it starts from the defaults even should the
  // switch be turned off meanwhile; the page's own address never carries it: Quest shared spaces are per page URL)
  function link() {
    return location.href.replace(/#.*$/, '') + hash() + (freshOn() ? '&fresh' : '');
  }
  function renderDialog() {
    if (!DLG.open || !DLG.el) return;
    if (HOST.session) { DLG.stale = true; return; }
    const joined = !!C.code;
    DLG.el.classList.toggle('joined', joined);
    const st = $('.sh-status');
    const n = C.members.length, people = `${n} ${n === 1 ? 'person' : 'people'} in it.`;
    const back = joined && C.byPlace === C.code ? ' This headset joined it by itself: it stands in the room\'s place.' : joined && C.auto === C.code ? ' This device joined it again by itself: it was in it on this network.' : '';
    st.textContent = C.note || (joined ? (C.local ? `${cap(roomSay(C.code, roomName()))} is on this device only: ${whyLocal()}. Its stations and their places are kept here, and the room moves to the relay once it answers${C.peerFail ? ' (or peer to peer, once its server does)' : ''}.` :
      C.via === 'peer' ? `${cap(roomSay(C.code, roomName()))} · ${connLine()} · ${people} The devices talk to each other directly.${hosting() && IS_HEADSET ? ' A laptop or desktop page that joins takes the room over: a headset sleeps when taken off.' : ' Best hosted by a laptop or desktop page that stays awake, not a headset.'}${back}` :
        `${cap(roomSay(C.code, roomName()))}: ${connLine()}. ${people}${back}`) :
      C.relay ? (C.served ? 'This page comes from the relay, so it knows where the rooms are.' : 'Rooms on ' + host() + '.') :
        peerOn() ? `No relay known: a room you start runs peer to peer. The devices talk to each other directly; ${peerServer().name} only introduces them. Start the room on a laptop or desktop page that stays awake, and send the others its link. ${homeOffer() ? 'With the relay\'s password (below), rooms run on the relay instead.' : 'Or enter a relay\'s address.'}` :
          (homeOffer() ? 'Shared rooms need a relay: enter the relay\'s password below, or another relay\'s address. Without one (peer to peer is off), a room works on this device alone.' :
            'Shared rooms need a relay: a small server on your network that keeps a room in step. Enter its address. Without one (peer to peer is off), a room works on this device alone.'));
    st.classList.toggle('warn', !!C.note);
    // the relay's password: asked for while the relay wants one (in a room too: it waits for it); Forget the password in the
    // relay's part while this device keeps one for it
    const pw = $('.sh-pass'), kept = !!(C.relay && tokens()[originOf(C.relay)]);
    if (pw) {
      pw.hidden = !authAsk();
      const pn = $('.sh-passnote'), bad = /^(wrong|stale|limit|away)$/.test(AUTH.state);
      if (pn) { pn.textContent = authLine(); pn.classList.toggle('warn', bad); }
      const pb = $('[data-sh="pass"]');
      if (pb) pb.disabled = AUTH.state === 'checking';
    }
    // the relay this page offers (HOME_RELAY): its password, out of a room while no relay is in use here
    const ho = homeOffer(), hb = $('.sh-home');
    if (hb) {
      hb.hidden = !ho || joined || authAsk();   // (a 401 of its asked already: This relay needs its password, above)
      const hw = $('.sh-homewhat');
      if (hw) hw.textContent = `Have the password for ${ho.replace(/^https?:\/\//, '')}? Enter it once, and this device's rooms run on that relay (people elsewhere can join, and the studio's scenes are there). Without it, rooms run ${peerOn() ? 'peer to peer' : 'on this device alone'}.`;
      const hn = $('.sh-homenote');
      if (hn) { hn.textContent = homeLine(); hn.classList.toggle('warn', /^(wrong|limit|away)$/.test(HOME.state)); }
      const hk = $('[data-sh="home"]');
      if (hk) hk.disabled = HOME.state === 'checking';
    }
    $('.sh-relay').hidden = !!C.served && !C.note && !kept;
    const fg = $('[data-sh="forget"]');
    if (fg) fg.hidden = !kept;
    if (!joined) {
      // rooms on this network (and the room used last, when it is not joined by itself here), then the relay's other open
      // rooms, then the rooms kept here
      const near = C.near || [], off = offer(), nl = $('.sh-near');
      if (nl) {
        nl.innerHTML = (off ? `<li class="again">${nmHtml(off.name, off.code)}<span>Used ${esc(ago(off.at))}. Not joined by itself here: ${esc(offerWhy(off))}.</span><button class="btn primary" type="button" data-sh="again:${esc(off.code)}">${C.relay ? 'Join' : 'Start'} ${esc(roomSay(off.code, off.name).replace(/ \(room [A-Z]{3}\)$/, ''))} again</button></li>` : '') +
          (near.length ? near.map(r => `<li>${nmHtml(r.title, r.code)}<span>${esc(nearLine(r))}</span><button class="btn primary" type="button" data-sh="join:${esc(r.code)}">Join</button></li>`).join('') :
            `<li class="none">${esc(nearNone())}</li>`);
      }
      const rooms = (C.rooms || []).filter(r => !near.some(o => o.code === r.code)), kept = localRooms().filter(r => !rooms.some(o => o.code === r.code) && !near.some(o => o.code === r.code) && !(off && off.code === r.code));
      $('.sh-rooms').innerHTML = (!C.relay ? '' : rooms.length ? rooms.map(r => `<li${r.members ? '' : ' class="empty"'}>${nmHtml(roomNameClean(r.title || ''), r.code)}<span>${esc(peopleIn(r))}${r.stations ? ` · ${r.stations} station${r.stations === 1 ? '' : 's'}` : ''}</span><button class="btn${r.members ? ' primary' : ''}" type="button" data-sh="join:${esc(r.code)}">Join</button></li>`).join('')
        : `<li class="none">${esc(C.roomsErr || (C.rooms ? (near.length ? 'No other open rooms.' : (C.unlisted ? 'This relay lists no rooms: join one by its code or link, or under Rooms on this network.' : 'No open rooms yet. Start one, and others join it here or from a headset.')) : 'Looking for rooms...'))}</li>`) +
        kept.map(r => `<li class="empty">${nmHtml(r.name, r.code)}<span>Kept on this device · ${r.stations} station${r.stations === 1 ? '' : 's'}</span><button class="btn" type="button" data-sh="open:${esc(r.code)}">Open</button></li>`).join('');
      const rf = $('[data-sh="refresh"]');
      if (rf) rf.hidden = !C.relay && !peerOn();
    } else {
      const L = C.stById.get(C.follow);
      $('.sh-room').innerHTML = `${nmHtml(roomName(), C.code)}<span>${C.who ? esc(whoLine()) : L ? 'Following ' + esc(stTitle(L)) + ' on this page' + (C.whoLeft ? ` (${esc(C.whoLeft)} has left the room)` : '') : 'Follow a station or a person in a headset to see the story here, in step with the room'}</span>
        ${C.local ? '' : '<button class="btn" type="button" data-sh="copy">Copy link</button>'}<button class="btn" type="button" data-sh="leave">Leave</button>` +
        // Update the room (v136): every device here reloads into the newest version, one after another (two presses)
        (reloadCan() ? `<div class="row sh-reload"><button class="btn${reloadArmed() ? ' armed' : ''}" type="button" data-sh="reload" aria-pressed="${reloadArmed()}"${RL.busy ? ' disabled' : ''} title="${esc(reloadWhat())}">${esc(reloadLabel())}</button><span>${esc(reloadWhat())}</span></div>` : '') +
        // camera mode: a phone that has AR shows the room through its camera, for filming
        (camOffered() && !HOST.session ? `<div class="row sh-cam"><button class="btn primary" type="button" data-sh="camera">Camera mode</button><span>Show this room through this phone's camera, as the headsets see it, for filming: Android's screen recorder records it.</span></div>` : '') +
        // the desktop preview camera: this screen shows the room from one fixed spot, for a TV or a projector (v153)
        (pcOffered() && !HOST.session ? `<div class="row sh-pcam"><button class="btn primary" type="button" data-sh="pcam">Preview camera</button><span>Show this room on this screen from one fixed spot, as the headsets see it, for a TV or a projector. ${esc(pcamLine())}</span></div>` : '') +
        // the output page (MIDI and OSC): this page sends and takes MIDI (Web MIDI) and, through the relay, OSC for the room
        (outOffered() && !HOST.session ? `<div class="row sh-outp"><button class="btn${OUT.on ? '' : ' primary'}" type="button" data-sh="output"${OUT.busy ? ' disabled' : ''}>${OUT.on ? 'Stop the output page' : 'Output page (MIDI and OSC)'}</button><span>${OUT.on ? 'This page is the room\'s output page.' : 'Make this page the room\'s output page: it sends what happens in the studio (cubes walked into, presses, sequences, people, trackers) as MIDI and OSC to music and light software on this computer, and takes MIDI and OSC back in. Chrome or Edge, on a laptop or the room\'s PC.'}${OUT.err ? ' ' + esc(OUT.err) : ''}</span></div>` : '') +
        // the room's live sound here (v162: this device's own; each press the next of auto, on, off), never on the output page
        (C.code && !OUT.on ? `<div class="row sh-live"><button class="btn" type="button" data-sh="live"${liveAvail() ? '' : ' disabled'}>Room's live sound: ${LV.mode}</button><span>${esc(LIVE_NOTE[LV.mode])}. ${esc(liveState())}.</span></div>` : '') +
        (C.code && !OUT.on ? (s => { const b = talkBtns(s); return `<div class="row sh-talk"><button class="btn" type="button" data-sh="talk" aria-pressed="${s.on}"${b.talk ? '' : ' disabled'} title="${esc(TALK_TITLE)}">Talk: ${s.on ? 'on' : 'off'}</button><button class="btn" type="button" data-sh="talkmic" aria-pressed="${s.on && s.mic}"${b.mic ? '' : ' disabled'}>Mic: ${s.mic ? 'on' : 'muted'}</button><span>${esc(talkLine(s))}.</span></div>`; })(talkState()) : '') +
        (C.local ? `<div class="row"><input id="shRelay2" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="wss://relay.example.org" aria-label="Relay address" value="${esc(C.relay.replace(/^http/, 'ws'))}"><button class="btn" type="button" data-sh="relay2">Move to this relay</button></div>` : '');
      const nin = $('#shRoomName'), nrow = $('.sh-name');
      if (nin) {
        nrow.hidden = camMode();
        const rn = roomName();
        if (document.activeElement !== nin && nin.value !== rn) nin.value = rn;
        const nb = $('[data-sh="roomname"]');
        if (nb) nb.textContent = !nin.value.trim() && rn ? 'Clear name' : 'Set name';
        $('.sh-namehint').textContent = `For everyone here. The code stays ${C.code}.`;
      }
      const sOff = soffKey();   // (AC: an All stories circle's picker offers no story switched off at the room's circles)
      $('.sh-stations').innerHTML = C.st.length ? C.st.map(s => {
        // (the lobby: no Follow, no panels, no lock; an All stories circle: its story picked here, back to its cards, and
        // its switch; its panels and lock are its session's)
        const m = Object.assign({}, meta(lookKey(s)), { title: stTitle(s) }), on = C.follow === s.id, who = whoAt(s.id).filter(w => w !== 'you'), ss = sessOf(s), pm = stPanels(ss), sl = stLocked(ss), rh = !!roomLockAt(ss), lob = s.kind === LOBBY_ST;
        const all = s.kind !== ALL ? '' : `<select class="pk" data-sh-pick="${s.id}" aria-label="The story at this All stories circle"><option value="all"${runs(s) ? '' : ' selected'}>Choosing a story</option>${
          HOST.stories().filter(k => k.key === s.story || !(sOff && sOff.off.includes(k.key))).map(k => `<option value="${esc(k.key)}"${k.key === s.story ? ' selected' : ''}>${esc(k.title)}</option>`).join('')}</select>
          <button class="btn al${s.sync ? ' on' : ''}" type="button" data-sh="allsync:${s.id}" aria-pressed="${!!s.sync}" title="Own stories: this circle runs its own. With the room's circles: a story picked here joins the room's circle of that story, at the same moment">${s.sync ? 'With the room\'s circles' : 'Own stories'}</button>`;
        // (the room's arc: everyone's Stories screen, until another circle is added or Arrange all)
        return `<li class="${on ? 'on' : ''}"><i style="background:${m.col}"></i><b>${esc(m.title)}</b><span>${s.arc ? 'For everyone in the room until another circle is added · ' : ''}${esc(stationLine(s))}${who.length ? ' · ' + esc(who.join(', ')) : ''}</span>
          ${lob ? '' : on ? '<button class="btn" type="button" data-sh="unfollow">Stop following</button>' : `<button class="btn primary" type="button" data-sh="follow:${s.id}">Follow</button>`}${all}
          ${lob ? '' : `<button class="btn pn" type="button" data-sh="panels:${s.id}" aria-pressed="${pm === 'shown'}" title="What the headsets at this circle show of its story's panels: shown, controls only (the foot bar) or hidden. Press for the next" aria-label="Panels at the ${esc(m.title)} station: ${PANELS_SAY[pm]}. Press for ${PANELS_SAY[PANELS[(PANELS.indexOf(pm) + 1) % 3]]}">Panels: ${PANELS_SAY[pm]}</button>
          ${rh ? `<button class="btn lk" type="button" data-sh="stlock:${s.id}" disabled title="The room's lock on every story holds here; this circle's own lock comes back when it is off">Room lock holds</button>` : `<button class="btn lk${sl ? ' on' : ''}" type="button" data-sh="stlock:${s.id}" aria-pressed="${sl}" title="Locked: nobody at this circle can move, turn or resize its scene or move its panel (the circle itself is the circles lock's)" aria-label="${sl ? 'The ' + esc(m.title) + ' story is locked: press to unlock it' : 'Lock the ' + esc(m.title) + ' story'}">${sl ? 'Story locked' : 'Lock story'}</button>`}`}
          ${lob ? '' : `<button class="btn sa${s.ask ? ' on' : ''}" type="button" data-sh="stask:${s.id}" aria-pressed="${!!s.ask}" title="How headsets go into this circle: walked into, or asked first (point at its card and press). As the room: the room's switch decides. Press for the next">${esc(askSay(s).replace(/^./, c => c.toUpperCase()))}</button>`}
          <button class="btn rm${armed(s.id) ? ' armed' : ''}" type="button" data-sh="remove:${s.id}" aria-label="${armed(s.id) ? 'Remove the ' + esc(m.title) + ' station for everyone? Press again to remove it' : 'Remove the ' + esc(m.title) + ' station'}">${armed(s.id) ? 'Remove for everyone?' : 'Remove'}</button></li>`;
      }).join('') : '<li class="none">No stations yet. Arrange all puts every story in two rows; a headset in the room can then move them.</li>';
      const sel = $('#shAdd'), lk = circlesLocked(), lb = $('[data-sh="lock"]');
      const ad = addable(), adk = ad.map(addVal).join('\n');   // (the stories, then the studio and its relay's scenes)
      if (sel.dataset.k !== adk) { const was = sel.value; sel.innerHTML = ad.map(m => `<option value="${esc(addVal(m))}">${esc(addName(m))}</option>`).join(''); sel.dataset.k = adk; if (ad.some(m => addVal(m) === was)) sel.value = was; }
      if (lb) { lb.textContent = lk ? 'Unlock circles' : 'Lock circles'; lb.setAttribute('aria-pressed', String(lk)); lb.classList.toggle('on', lk); }
      const slk = $('#shStoryLock'), rlm = roomLock();   // (the room's story lock: anyone, as Lock circles)
      if (slk) { if (document.activeElement !== slk && slk.value !== rlm) slk.value = rlm; slk.classList.toggle('on', !!rlm); }
      // shown on this network or not: the room's (anyone sets it; not locked with the circles); a room on this device is on no network
      const nb = $('[data-sh="near"]'), ns = nearShown();
      if (nb) { nb.hidden = C.local; nb.textContent = ns ? 'Show on this network: on' : 'Show on this network: off'; nb.setAttribute('aria-pressed', String(ns)); }
      // the headsets' labels, cards and moving, the room's, and its default for subtitles (v215; not locked with the circles)
      const sl = $('#shLabels'), sc = $('#shCards'), fb2 = $('[data-sh="free"]'), sb = $('[data-sh="subs"]'), lm = HOST.xr.labels(), cm = cardMode(), fr = HOST.xr.free(), su = subsDefault();
      if (sl && sl.value !== lm) sl.value = lm;
      if (sc && sc.value !== cm) sc.value = cm;
      if (fb2) { fb2.textContent = fr ? 'Moving: free' : 'Moving: facing you'; fb2.setAttribute('aria-pressed', String(fr)); }
      if (sb) { sb.textContent = su ? 'Subtitles at the start: on' : 'Subtitles at the start: off'; sb.setAttribute('aria-pressed', String(su)); }
      // the room's circles: walked into, or asked first (headsets; not locked with the circles)
      const ab = $('[data-sh="ask"]'), af = askFirst();
      if (ab) { ab.textContent = af ? 'Circles: ask first' : 'Circles: walk in'; ab.setAttribute('aria-pressed', String(af)); }
      // the headsets' menus (v214): limited (the default in a room) or full, the room's
      const mb = $('[data-sh="menus"]'), mf = roomMenusFull();
      if (mb) { mb.textContent = mf ? 'Menus: full' : 'Menus: limited'; mb.setAttribute('aria-pressed', String(mf)); }
      // Everyone into one story (developer mode only): the story picked, and Release while it holds
      const sr = $('.sh-same'), dv = devOn();
      if (sr) {
        sr.hidden = !dv;
        if (dv) {
          const sv = sameKey(), sp = $('#shSame'), ls = HOST.stories(), sk = ls.map(m => m.key).join('\n'), rb = $('[data-sh="samerelease"]'), say = $('.sh-samesay');
          if (sp && sp.dataset.k !== sk) {
            const was = sp.value;
            sp.innerHTML = ls.map(m => `<option value="${esc(m.key)}">${esc(m.title)}</option>`).join(''); sp.dataset.k = sk;
            sp.value = ls.some(m => m.key === was) ? was : sv ? sv.story : ls.some(m => m.key === HOST.curKey) ? HOST.curKey : (ls[0] || {}).key || '';
          }
          if (rb) rb.hidden = !sv;
          if (say) say.textContent = sv ? `On: everyone is in ${(meta(sv.story) || {}).title || sv.story}, set by ${sv.by === C.id ? 'you' : (member(sv.by) || {}).name || 'someone'}${sameNow() ? '' : ' (its circle is gone: release it)'}. Release lets them leave again.` :
            'Developer mode: every headset in this room goes into the story picked, at the room\'s All stories circle, from its start, and stays in it until released; the other circles are hidden meanwhile.';
        }
      }
      // presenter mode (PR, developer mode only): its switch (while one story holds, at once; before, with it) and who presents,
      // everyone who may present listed with the presenter marked (one who has left too, said so)
      const pr = $('.sh-pres');
      if (pr) {
        pr.hidden = !dv;
        if (dv) {
          const sv = sameKey(), pk = sv ? presKey() : null, on = sv ? !!pk : HERD.pres, pb = $('[data-sh="pres"]'), ps = $('#shPres'), say = $('.sh-pressay'), here = !!pk && !!member(pk.id);
          if (pb) { pb.textContent = 'Presenter mode: ' + (on ? 'on' : 'off'); pb.setAttribute('aria-pressed', String(on)); pb.classList.toggle('on', on); }
          if (ps) {
            const opts = presPeople().map(m => [m.id, presLabel(m) + (pk && pk.id === m.id ? (presQuiet(pk) ? ': presenting, not heard from' : ': presenting') : '')])
              .concat(pk && !here ? [[pk.id, presName(pk) + ': presenting, has left']] : []), k = J(opts);
            if (ps.dataset.k !== k) { ps.innerHTML = opts.map(([id, t]) => `<option value="${esc(id)}">${esc(t)}</option>`).join(''); ps.dataset.k = k; }
            ps.hidden = !pk;
            if (pk && ps.value !== pk.id) ps.value = pk.id;
          }
          // (a presenter that is a page points at nothing in the scene: no headset does until it is handed to one; one still
          // listed but silent for a few seconds is said so, presQuiet: its own page takes it back after a reload)
          if (say) say.textContent = pk ? (!here ? `The presenter (${presName(pk)}) has left: pick another here, or wait until they are back. Nobody else points meanwhile.` :
            presQuiet(pk) ? `The presenter (${presName(pk)}) has not been heard from for a few seconds (reloading, or a dropped connection?). Nobody else points meanwhile: their page takes it back after a reload, or pick another here.` :
            presOnPage(pk) ? `Presenting: ${presName(pk)} (a page). No headset points in the scene until you hand it to a headset here.` :
            `Presenting: ${presName(pk)}. Only the presenter's ray and presses act in the scene; every other headset keeps its own menu. Pick another here.`) :
            sv ? 'Off: everyone points as ever. On: only you point, then whoever you pick here.' : 'With Everyone into this story: only the presenter points (you, at first); every other headset keeps its own menu.';
        }
      }
      // the stories switched off at the room's circles (AC, developer mode only): a tick box a card, ticked while shown (a change
      // written at once), the main set and the Experiments set, Show all, and a line saying what it does and who changed it
      const or = $('.sh-off');
      if (or) {
        or.hidden = !dv;
        if (dv) {
          const v = soffKey(), off = new Set(v ? v.off : []), L = soffList(), box = $('.sh-offs'), say = $('.sh-offsay'), ab = $('[data-sh="offall"]'), k = J(L.map(m => [m.key, m.title, m.set]));
          if (box && box.dataset.k !== k) {
            box.innerHTML = [['main', 'Stories'], ['exp', 'Experiments']].map(([g, t]) => { const M = L.filter(m => m.set === g);
              return M.length ? `<b>${t}</b>` + M.map(m => `<label><input type="checkbox" data-shoff="${esc(m.key)}"> ${esc(m.title)}</label>`).join('') : ''; }).join('');
            box.dataset.k = k;
          }
          if (box) for (const c of box.querySelectorAll('[data-shoff]')) { const on = !off.has(c.dataset.shoff); if (c.checked !== on) c.checked = on; }
          const some = L.some(m => off.has(m.key)), all = !L.some(m => !off.has(m.key)), who = v ? (v.by === C.id ? 'you' : (member(v.by) || {}).name || 'someone') : '';
          if (ab) ab.disabled = !some;
          if (say) say.textContent = some ? `Unticked stories are shown at none of this room's All stories circles, in the headsets or on the pages${all ? ' (none at all now: the circles say so)' : ''}; a story playing keeps playing. Changed by ${who}.` :
            'Developer mode: every story shows at this room\'s All stories circles. Untick one to take its card off them for everyone here; a story playing keeps playing.';
        }
      }
      // everyone's settings back to the defaults (v328, developer mode only): Reset (two presses) and Defaults on joining
      const dr = $('.sh-defaults');
      if (dr) {
        dr.hidden = !dv;
        if (dv) {
          const rb = $('[data-sh="resetall"]'), ra = resetArmed(), jb = $('[data-sh="freshjoin"]'), fo = freshOn(), say = $('.sh-defsay');
          if (rb) { rb.textContent = ra ? 'Sure? Press again' : 'Reset everyone\'s settings'; rb.classList.toggle('armed', ra); }
          if (jb) { jb.textContent = 'Defaults on joining: ' + (fo ? 'on' : 'off'); jb.setAttribute('aria-pressed', String(fo)); jb.classList.toggle('on', fo); }
          if (say) say.textContent = defSay(true) + (fo ? '. The link to hand out (Copy link) has &fresh.' : '.');
        }
      }
      // the join and leave sounds (v329, developer mode only): on or off for everyone in the room
      const hr = $('.sh-hush');
      if (hr) {
        hr.hidden = !dv;
        if (dv) {
          const hb = $('[data-sh="hush"]'), hu = !!hushKey(), say = $('.sh-hushsay');
          if (hb) { hb.textContent = 'Join and leave sounds: ' + (hu ? 'off' : 'on'); hb.setAttribute('aria-pressed', String(!hu)); hb.classList.toggle('on', !hu); }
          if (say) say.textContent = hushSay(true);
        }
      }
      // Record every device (v330, developer mode only): every device in the room records a run log with its hands
      const rr = $('.sh-rec');
      if (rr) {
        rr.hidden = !dv;
        if (dv) {
          const rb = $('[data-sh="recall"]'), ro = recOn(), say = $('.sh-recsay');
          if (rb) { rb.textContent = 'Record every device: ' + (ro ? 'on' : 'off'); rb.setAttribute('aria-pressed', String(ro)); rb.classList.toggle('on', ro); }
          if (say) say.textContent = recSay(true);
        }
      }
      const fb = $('[data-sh="fresh"]'), fa = freshArmed();
      if (fb) { fb.hidden = !canFresh(); fb.textContent = fa ? 'Fresh space for everyone? Press again' : 'Fresh shared space'; fb.classList.toggle('armed', fa); }
      for (const q of DLG.el.querySelectorAll('[data-sh="arrange"], [data-sh="add"], #shAdd, [data-sh^="remove:"]')) q.disabled = lk;
      $('.sh-people').innerHTML = C.local ? `<li class="none">Only you: others can join once the room is on a relay${C.peerFail ? ' or peer to peer' : ''}.</li>` : C.members.map(m => {
        const P = m.id === C.id ? { st: C.follow } : C.pres.get(m.id), s = P && C.stById.get(P.st), bv = m.id === C.id ? BROWSER : (P && P.bv) || '';
        // Follow: a person in a headset, followed from this page (a headset walks); the one followed: Stop following
        const on = C.who === m.id, nm = m.name || 'Someone', fb = m.id === C.id || HOST.session ? '' : on ? '<button class="btn" type="button" data-sh="unfollow">Stop following</button>' :
          m.kind === 'ar' || m.kind === 'vr' ? `<button class="btn primary" type="button" data-sh="who:${esc(m.id)}" title="This page follows whichever station ${esc(nm)} stands at, switching as they walk" aria-label="Follow ${esc(nm)}">Follow</button>` : '';
        return `<li class="${on ? 'on' : ''}"><i style="background:${esc(m.color || '#888')}"></i><b>${esc(nm)}${m.id === C.id ? ' (you)' : ''}</b><span>${
          { ar: 'headset', vr: 'headset (VR)', desktop: P && P.cam ? (P.pc ? 'preview camera' : 'camera (filming)') : (m.id === C.id ? OUT.on : m.out || (P && P.out)) ? 'output page' : 'screen', cam: P && P.pc ? 'preview camera' : 'camera (filming)' }[m.kind] || ''}${bv ? ' (Quest Browser ' + esc(bv) + ')' : ''}${m.kind && m.kind !== 'desktop' && m.kind !== 'cam' ? (m.here ? ', in the room' : ', elsewhere') : ''}${m.host ? ', hosts the room' : ''}${presNow() && presNow().id === m.id ? ', presenting' : ''}${s ? ' · at ' + esc(stTitle(s)) : ''}${showsMenu(m.id) ? ' · showing their menu' : ''}${HOST.extras && HOST.extras.person(m.id) ? ' · ' + esc(HOST.extras.person(m.id)) : ''}${on ? ' · followed here' : ''}</span>${fb}</li>`;
      }).join('');
      drawMap();
      guideList();
      trkRender();
    }
    // the sound switches, for every story: in a room the room's (anyone sets them; not locked with the circles), else this device's
    const sfb = $('[data-sh="sfx"]'), vob = $('[data-sh="voice"]'), sso = $('.sh-sound span');
    if (sso) sso.textContent = joined ? 'For everyone in this room, pages and headsets:' : 'On this device (in a shared room, the room\'s):';
    if (sfb) { const on = !!HOST.sfx && HOST.sfx.on(); sfb.hidden = !HOST.sfx; sfb.textContent = on ? 'Sound effects: on' : 'Sound effects: off'; sfb.setAttribute('aria-pressed', String(on)); }
    if (vob) { const L = look(), on = L ? L.voice !== false : HOST.xr.voice(); vob.textContent = on ? 'Narration: on' : 'Narration: off'; vob.setAttribute('aria-pressed', String(on)); }
    $('.sh-colors').innerHTML = COLORS.map(c => `<button type="button" data-sh="color:${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${c === C.color}"></button>`).join('');
  }
  // Setting up a room (the room setup guide, as text on a page): every headset in the room and how it lines up, from its
  // presence (luLine), and how many are lined up and checked this session. Written again only when it changes (the pump
  // asks five times a second)
  // (developer mode, L1: each headset that takes asks gets Ask to check and Re-align, and what became of its last ask; the
  // distance from another headset's calibration where the shared space measures one; Ask the unchecked under the list.
  // Not written again for half a second after a press on it begins, so a press is not lost to the seconds ticking)
  function guideList() {
    const ul = DLG.el && C.code ? $('.sh-lu') : null;
    if (!ul) return;
    const dv = devOn(), t = performance.now();
    const hs = C.members.filter(m => m.id !== C.id && (m.kind === 'ar' || m.kind === 'vr')), rows = hs.map(m => [m, luLine(m, C.pres.get(m.id))]);
    const inRoom = rows.filter(r => r[1][0] !== 'away'), lined = inRoom.filter(r => r[1][0] === 'ok' || r[1][0] === 'mid'), ok = lined.length;
    const ck = lined.filter(([m]) => { const L = (C.pres.get(m.id) || {}).lu; return !!(L && (L.ck || Number.isFinite(L.c))); }).length;
    const extra = m => {
      if (!dv) return ['', ''];
      const P = C.pres.get(m.id), L = P && P.lu, a = askLine(m.id, L), cm = L && Number.isFinite(L.cm) ? `${L.cm} cm from ${whoName(L.cb)}'s calibration` : '';
      const txt = (a ? ` · <span class="sh-ask${a[1] ? ' warn' : ''}">${esc(a[0])}</span>` : '') + (cm ? ` · <span class="sh-ask${L.cm > CK.ok * 100 ? ' warn' : ''}">${esc(cm)}</span>` : '');
      if (!askTakes(P)) return [txt, ''];
      const A = SAP.sent.get(m.id), off = A && t - A.t < SAP.every ? ' disabled' : '', id = esc(m.id), nm = esc(m.name || 'Someone');
      return [txt, `<button class="btn" type="button" data-sh="lask:${id}"${off} title="${nm}'s headset shows its two orange crosses and asks whether they are on the spots" aria-label="Ask ${nm} to check by eye">Ask to check</button>` +
        `<button class="btn" type="button" data-sh="lre:${id}"${off} title="${nm} is asked first: Re-align or Later" aria-label="Ask ${nm} to re-align">Re-align</button>`];
    };
    const unN = dv ? uncheckedIds().length : 0;
    const html = !hs.length ? '<li class="none">No headset in the room yet: start AR on one headset first, then the others one by one.</li>' :
      rows.map(([m, [c, s]]) => { const [x, b] = extra(m); return `<li class="${c}"><i style="background:${esc(m.color || '#888')}"></i><b>${esc(m.name || 'Someone')}</b><span>${esc(s)}${x}</span>${b}</li>`; }).join('') +
        (inRoom.length ? `<li class="none">${ok} of ${inRoom.length} ${inRoom.length === 1 ? 'headset' : 'headsets'} in the room lined up, ${ck} checked.</li>` : '') +
        (dv ? `<li class="none sh-asks"><button class="btn" type="button" data-sh="lunchk"${unN && !SAP.queue.length ? '' : ' disabled'} title="Each headset in AR that is lined up and not checked this session is asked to check by eye, one a second (not one that said Later in the last 5 minutes)">Ask the unchecked</button><span>${
          SAP.queue.length ? `Asking: ${SAP.queue.length} more, one a second.` : unN ? `${unN} lined-up ${unN === 1 ? 'headset' : 'headsets'} in AR not checked this session.` : 'Nothing to ask: every lined-up headset in AR is checked, was asked a moment ago, or said Later.'}</span></li>` : '');
    if ((DLG.lu !== html || !ul.firstChild) && !(t - (DLG.luDown || -1e9) < 500)) { DLG.lu = html; ul.innerHTML = html; }
  }
  // ---- asking a headset from the laptop (L1; the headset's side: askIn): Ask to check, Re-align and Ask the unchecked in
  // Setting up a room, developer mode only. SAP.sent: this page's last ask to each headset ({ n, how, at, t }); no second
  // one to the same headset within SAP.every ms (the headset ignores one within 10 s too); Ask the unchecked sends one every
  // SAP.gap ms from the pump (SAP.queue), never all in one frame; SAP.wait ms without an answer: said in the list
  // (SAP.rest: a headset that said Later, or opened its guide in place of the crosses, is left out of Ask the unchecked that
  // long; its row's buttons still ask it)
  const SAP = { n: 0, sent: new Map(), log: [], queue: [], nextAt: 0, gap: 1000, every: 10000, wait: 60000, rest: 300000 };
  // a headset whose app takes asks: its presence's lu carries qn (an older app sends none, and is never asked)
  const askTakes = P => !!(P && P.lu && Number.isFinite(P.lu.qn));
  function staffAsk(id, how, why, force) {
    if (!C.code || C.local || !devOn() || (how !== 'check' && how !== 'realign')) return false;
    const m = member(id), P = C.pres.get(id), t = performance.now(), A = SAP.sent.get(id);
    if (!m || id === C.id || (m.kind !== 'ar' && m.kind !== 'vr') || !askTakes(P)) return false;
    if (A && t - A.t < SAP.every && !force) return false;
    if (!SAP.n) SAP.n = 1 + Math.floor(Math.random() * 1e6);
    const v = { to: id, how, n: ++SAP.n, at: Math.round(now()) };
    fx('q.ask', v);
    SAP.sent.set(id, { n: v.n, how, at: v.at, t });
    SAP.log.push({ to: id, how, n: v.n, t: Math.round(t) }); if (SAP.log.length > 60) SAP.log.shift();
    log('ask sent', { to: id, how, why: why || 'dialog' });
    if (DLG.open) renderDialog();
    return true;
  }
  // the headsets Ask the unchecked asks: in AR in the room, taking asks, lined up (one not lined up yet, calibrating, or
  // whose crosses were off the spots by eye has its guide on, or needs someone: never interrupted by a sweep), no check of
  // this session standing, none asked by this page in the last SAP.every ms, none with an ask still open, none that said
  // Later or opened its guide in the last SAP.rest ms
  function uncheckedIds() {
    const t = performance.now(), T = now();
    return C.members.filter(m => {
      if (m.id === C.id || m.kind !== 'ar' || m.here === false) return false;
      const P = C.pres.get(m.id), L = P && P.lu, A = SAP.sent.get(m.id);
      if (!askTakes(P) || L.k !== 'ok' || L.ck || Number.isFinite(L.c) || L.qh) return false;
      if ((L.qa === 'later' || L.qa === 'guide') && L.qe && T - L.qe < SAP.rest) return false;
      return !(A && (t - A.t < SAP.every || (L.qn !== A.n && t - A.t < SAP.wait)));
    }).map(m => m.id);
  }
  function askUnchecked() {
    if (!C.code || !devOn()) return 0;
    const ids = uncheckedIds();
    SAP.queue = ids.slice(); SAP.nextAt = 0;
    log('ask the unchecked', { count: ids.length });
    askPump(performance.now());
    return ids.length;
  }
  // from the pump: the next of Ask the unchecked, SAP.gap ms after the one before it (a headset checked meanwhile skipped)
  function askPump(t) {
    if (!SAP.queue.length || t < SAP.nextAt) return;
    if (!C.code || !devOn()) { SAP.queue = []; return; }
    while (SAP.queue.length) {
      const id = SAP.queue.shift();
      if (uncheckedIds().includes(id) && staffAsk(id, 'check', 'unchecked')) { SAP.nextAt = t + SAP.gap; break; }
    }
    if (DLG.open) renderDialog();
  }
  // what became of the last ask to a headset, as the list says it ([words, amber]); null: nothing to say. The headset's
  // presence says its last ask (qn, sent at qt): open (qh) or ended (qa, at qe: how long ago). This page's own ask it has
  // not said yet is waiting for an answer, unless the headset's last ask is another page's sent within SAP.every ms before
  // this one (this one then ignored there as too soon: the headset's gap is as long) or after it: then that one is said
  const ASK_SAY = { yes: 'asked: checked by eye', no: 'asked: its crosses off the spots, by eye', later: 'asked: later', realigned: 'asked: re-aligned',
    guide: 'asked: its room setup guide opened', dropped: 'could not ask' };
  const ASK_WHY = { vr: 'in VR, no crosses to check by eye', lined: 'not lined up yet', spots: 'no spots in the room', waited: 'its question waited 60 s', session: 'it left AR',
    away: 'it is elsewhere', held: 'bench mode or a performance run', replaced: 'a newer ask' };
  function askLine(id, L) {
    if (!L || !Number.isFinite(L.qn)) return null;
    const A = SAP.sent.get(id), t = performance.now(), T = now();
    const open = s => (s < SAP.wait / 1000 ? [`asked ${s} s ago, no answer yet`, false] : [`asked ${s} s ago: no answer`, true]);
    if (A && L.qn !== A.n && !(L.qt > A.at - SAP.every)) return open(Math.max(0, Math.round((t - A.t) / 1000)));   // (sent, not said yet: on its way, or ignored)
    if (L.qh && !L.qa) return open(Math.max(0, Math.round((T - L.qt) / 1000)));   // (open: since it was sent, the relay's time)
    if (!L.qa || !ASK_SAY[L.qa]) return null;
    const w = ASK_WHY[L.qw] || '', s = L.qe ? Math.max(0, Math.round((T - L.qe) / 1000)) : -1;
    return [ASK_SAY[L.qa] + (w ? ' (' + w + ')' : '') + (s < 0 ? '' : ', ' + (s < 5 ? 'just now' : s < 90 ? s + ' s ago' : Math.round(s / 60) + ' min ago')), L.qa !== 'yes' && L.qa !== 'realigned'];
  }
  // the room from above: stations (dots in their colours, a line to where the content floats, titles), people
  // (arrows where they stand and look, their rays); north (forward, -z) is up
  const MAP = { tf: null, drag: null };
  function drawMap() {
    const cv = DLG.map;
    if (!cv || !C.code || cv.offsetParent === null) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#071021'; ctx.fillRect(0, 0, W, H);
    const pts = [[0, 0]], tk = trkUsed() ? trackers().filter(T => T.kind === 't') : [];   // (the PC's trackers, while this room uses them)
    for (const s of C.st) pts.push([s.x, s.z], content(s));
    for (const P of C.pres.values()) if (P.head) pts.push([P.head[0], P.head[2]]);
    for (const T of tk) pts.push([T.p[0], T.p[2]]);
    const PCm = pcamMap();   // (the desktop preview camera, placed or where it would start)
    if (PCm) pts.push([PCm.p[0], PCm.p[2]]);
    const ars = areasAll();   // (the room's tape crosses, every area's, v131)
    for (const A of ars) pts.push([A.a[0], A.a[2]], [A.b[0], A.b[2]]);
    let x0 = Math.min(...pts.map(p => p[0])) - 1.2, x1 = Math.max(...pts.map(p => p[0])) + 1.2;
    let z0 = Math.min(...pts.map(p => p[1])) - 1.2, z1 = Math.max(...pts.map(p => p[1])) + 1.2;
    const sc = Math.min(W / (x1 - x0), H / (z1 - z0)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    // while a station is dragged the map keeps its scale (it would grow and shrink under the pointer)
    MAP.tf = MAP.drag ? MAP.drag.tf : { X: x => W / 2 + (x - cx) * sc, Y: z => H / 2 + (z - cz) * sc, ix: px => cx + (px - W / 2) / sc, iz: py => cz + (py - H / 2) / sc };
    const { X, Y } = MAP.tf, D = MAP.drag, st = C.st.map(s => (D && D.pose && D.id === s.id ? Object.assign({}, s, D.pose) : s));
    // a metre grid
    ctx.strokeStyle = 'rgba(149,166,189,0.10)'; ctx.lineWidth = 1;
    for (let gx = Math.ceil(cx - W / 2 / sc); gx <= cx + W / 2 / sc; gx++) { ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), H); ctx.stroke(); }
    for (let gz = Math.ceil(cz - H / 2 / sc); gz <= cz + H / 2 / sc; gz++) { ctx.beginPath(); ctx.moveTo(0, Y(gz)); ctx.lineTo(W, Y(gz)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(149,166,189,0.45)'; ctx.beginPath(); ctx.moveTo(X(0) - 6, Y(0)); ctx.lineTo(X(0) + 6, Y(0)); ctx.moveTo(X(0), Y(0) - 6); ctx.lineTo(X(0), Y(0) + 6); ctx.stroke();
    ctx.font = '12px B612, "Segoe UI", Arial, sans-serif'; ctx.textBaseline = 'middle';
    // the tape crosses, orange, each with its letter, and the area's name by the first of its pair (spots A and B too)
    for (const A of ars) {
      const st0 = areaStale(A);
      ctx.strokeStyle = st0 ? '#8a6a3a' : '#ffb43b'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2;
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(A.a[0]), Y(A.a[2])); ctx.lineTo(X(A.b[0]), Y(A.b[2])); ctx.stroke(); ctx.setLineDash([]);
      [[A.a, A.L[0]], [A.b, A.L[1]]].forEach(([p, l]) => {
        ctx.beginPath(); ctx.moveTo(X(p[0]) - 5, Y(p[2])); ctx.lineTo(X(p[0]) + 5, Y(p[2])); ctx.moveTo(X(p[0]), Y(p[2]) - 5); ctx.lineTo(X(p[0]), Y(p[2]) + 5); ctx.stroke();
        ctx.fillText(l, X(p[0]) + 7, Y(p[2]) + 7);
      });
      if (ars.length > 1) ctx.fillText(A.name + (st0 ? ' (stale)' : ''), X(A.a[0]) + 7, Y(A.a[2]) - 9);
    }
    MAP.areas = ars.map(A => A.L.join(''));
    // titles: beside their dot, right or left, else below or above, where they overlap no other title or dot
    const boxes = st.map(s => [X(s.x) - 8, Y(s.z) - 8, 16, 16]), free = b => b[0] >= 2 && b[0] + b[2] <= W - 2 && b[1] >= 2 && b[1] + b[3] <= H - 2 &&
      !boxes.some(o => b[0] < o[0] + o[2] && o[0] < b[0] + b[2] && b[1] < o[1] + o[3] && o[1] < b[1] + b[3]);
    for (const s of st) {
      const m = Object.assign({}, meta(lookKey(s)), { title: stTitle(s) }), [qx, qz] = content(s), on = s.id === C.follow;
      ctx.strokeStyle = m.col; ctx.globalAlpha = 0.6; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(s.x), Y(s.z)); ctx.lineTo(X(qx), Y(qz)); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = m.col; ctx.fillRect(X(qx) - 4, Y(qz) - 4, 8, 8);
      ctx.beginPath(); ctx.arc(X(s.x), Y(s.z), 7, 0, Math.PI * 2); ctx.fill();
      if (on) { ctx.strokeStyle = '#f2f6fc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(s.x), Y(s.z), 12, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#e7eef8';
      const tw = ctx.measureText(m.title).width, px = X(s.x), py = Y(s.z);
      const tries = [[px + 14, py - 8], [px - 14 - tw, py - 8], [px - tw / 2, py + 12], [px - tw / 2, py - 28]].map(([bx, by]) => [bx, by, tw, 16]);
      const b = tries.find(free) || tries[0];
      boxes.push(b);
      ctx.fillText(m.title, b[0], b[1] + 8);
    }
    const tNow = performance.now(), pz = presId();
    for (const [id, P] of C.pres) {
      if (!P.head || P.pc) continue;   // (the desktop preview camera: drawn as its place, pcamDraw)
      const m = member(id) || {}, col = m.color || '#f2f6fc', h = P.head;
      ctx.strokeStyle = col; ctx.lineWidth = 1.5;
      // (v329: a ray that hung still is left out here too, as in the headsets: stillK; presenter mode: only the presenter's)
      if (pz === null || id === pz) P.hands.forEach((r, i) => { const f = stillK(P, i, tNow); if (!f) return; const len = (r[6] > 0.05 ? r[6] : 1.2) * f; ctx.beginPath(); ctx.moveTo(X(r[0]), Y(r[2])); ctx.lineTo(X(r[0] + r[3] * len), Y(r[2] + r[5] * len)); ctx.stroke(); });
      const fq = new THREE.Vector3(0, 0, -1).applyQuaternion(_q.set(h[3], h[4], h[5], h[6])), a = Math.atan2(fq.x, -fq.z);
      ctx.save(); ctx.translate(X(h[0]), Y(h[2])); ctx.rotate(a);
      ctx.fillStyle = col; ctx.beginPath();
      if (P.cam) { ctx.rect(-7, -4, 14, 10); ctx.moveTo(-4, -4); ctx.lineTo(0, -11); ctx.lineTo(4, -4); }   // (a camera, camera mode: a box looking ahead)
      else { ctx.moveTo(0, -11); ctx.lineTo(7, 7); ctx.lineTo(0, 3); ctx.lineTo(-7, 7); ctx.closePath(); }
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = col; ctx.fillText(m.name || 'Someone', X(h[0]) + 12, Y(h[2]) + 12);
    }
    pcamDraw(ctx, X, Y, sc);
    // the PC's trackers: a small dot each (dim while not seen) with its name, else the end of its serial
    ctx.font = '11px B612, "Segoe UI", Arial, sans-serif';
    for (const T of tk) {
      ctx.fillStyle = T.ok ? '#e7eef8' : '#6c7d94';
      ctx.beginPath(); ctx.arc(X(T.p[0]), Y(T.p[2]), 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText(T.name || T.id.slice(-4), X(T.p[0]) + 6, Y(T.p[2]) - 7);
    }
    MAP.trk = tk.length;
  }
  // the station whose dot (to move it) or square (to turn it) is under the pointer (or the preview camera: its place, to
  // move it, or its handle, to aim it). Circles first: the camera only where no circle is within reach, since its dim
  // default sits 3 m behind the circle followed, maybe on another one (a press there still follows or moves that circle)
  function mapGrab(px, py) {
    if (!MAP.tf) return null;
    let best = null, bd = 16;
    for (const s of C.st) {
      const [qx, qz] = content(s), d = Math.hypot(MAP.tf.X(s.x) - px, MAP.tf.Y(s.z) - py), q = Math.hypot(MAP.tf.X(qx) - px, MAP.tf.Y(qz) - py);
      if (d < bd) { bd = d; best = { id: s.id, turn: false }; }
      if (q + 4 < bd) { bd = q + 4; best = { id: s.id, turn: true }; }   // a dot wins over a square at the same spot
    }
    const G = MAP.pc;
    if (best || !G) return best;
    if (Math.hypot(G.hx - px, G.hy - py) < 9) return { pc: true, turn: true };
    if (Math.hypot(G.x - px, G.y - py) < 11) return { pc: true, turn: false };
    return null;
  }
  function mapSend(D, final) {
    const s = C.stById.get(D.id), P = D.pose, t = performance.now();
    if (!s || !P || (!final && t - D.at < 100) || circlesLocked()) return;   // (locked meanwhile: it stays as last sent)
    const v = stVal(s, P), k = J(v);
    if (k === D.sent) return;
    D.sent = k; D.at = t;
    publish([['st.' + D.id, v]]);
    if (final) log('station moved', { st: D.id, x: v.x, z: v.z, yaw: v.yaw, on: 'map' });
  }
  function mapHit(px, py) {
    if (!MAP.tf) return '';
    let best = '', bd = 18;
    for (const s of C.st) { const d = Math.hypot(MAP.tf.X(s.x) - px, MAP.tf.Y(s.z) - py); if (d < bd) { bd = d; best = s.id; } }
    return best;
  }
  // the address while joined: the same on every headset in the room (Quest shared spaces are per page URL)
  function hash() {
    if (!C.code) return '';
    const relay = C.linked || (!C.served && C.relay) ? '&relay=' + encodeURIComponent(C.relay.replace(/^http/, 'ws')) : '';
    const peer = C.peer ? '&peer=' + encodeURIComponent(C.peer).replace(/%3A/gi, ':').replace(/%2F/gi, '/') : '';   // (another introduction server, or off)
    return '#s=' + C.code + relay + peer + pageFlag();
  }
  // the output page and the cameras have addresses of their own (v161; the owner, 17 November 2026: "give the output page
  // as well as the camera page its own url, when reloading i ended up in camera mode multiple times"): &output while the
  // output page runs or its link waits, &camera while camera mode or the preview camera runs or its link waits. A reload
  // starts again only what its address says (no longer the tab's sessionStorage), so #s=XYZ is always a plain page.
  // Headsets never get either (their address stays the room's, as Quest's shared spaces are per address)
  const navReload = () => { try { const n = performance.getEntriesByType('navigation')[0]; return !!n && n.type === 'reload'; } catch (e) { return false; } };
  const pageFlag = () => (OUT.on || OUT.link ? '&output' : CAM.on || CAM.link || PC.link ? '&camera' : '');
  function urlSync() {
    if (!C.code || !HOST.hist) return;
    const h = location.hash, has = /[#&]output(?=&|$)/.test(h) ? '&output' : /[#&]camera(?=&|$)/.test(h) ? '&camera' : '';
    if (has !== pageFlag()) HOST.hist.replace(hash());
  }
  // the UI follows the session: the page's dialog and the Shared buttons, at most a few times a second
  let changing = 0;
  function changed() {
    if (changing) return;
    changing = setTimeout(() => {
      changing = 0;
      urlSync();   // (&output, &camera: the address says what this page is)
      renderDialog();
      camRender();   // (camera mode's overlay, when it shows)
      pcRender();   // (the desktop preview camera's, likewise)
      if (OUT.on && HOST.out && HOST.out.changed) try { HOST.out.changed(); } catch (e) { /* its own slip */ }   // (the output page's overlay)
      document.querySelectorAll('[data-open-shared]').forEach(b => {
        b.classList.toggle('on', !!C.code);
        b.textContent = C.code ? 'Shared: ' + C.code : 'Shared';
      });
    }, 60);
  }
  // reconnect at once when the page or the headset comes back, or the network does
  // (and, in no room, the network is found again: a laptop that woke elsewhere, a phone that changed networks)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake('page'); if (!C.code && C.netAt && performance.now() - C.netAt > 60000) netAgain('page'); } });
  window.addEventListener('online', () => { wake('network'); netAgain('network'); });

  // ------------------------------------------------------- the output page --
  // The output page (the owner, 16 November 2026: "output page and then midi or local relay for osc and trackers i
  // guess?"; tools/output/SPEC.md): a computer's page in a room (Chrome or Edge, a laptop or the room's PC) that follows a
  // studio circle and runs its scene itself, and sends what happens there (cubes walked into and who, presses, sequences,
  // people's heads and hands, trackers, items) as MIDI through the browser's Web MIDI and as OSC through the relay's UDP
  // (relay/server.mjs --osc-out, --osc-in), and takes MIDI and OSC back in as the room's actions. Its code is output.js,
  // loaded the first time it starts (as peerjs.min.js is): HOST.out. Here only what the shell keeps: offered, started
  // (the Shared dialog's button, a link with &output, a reload while it ran: its address has &output, v161), its hello and
  // presence (out: 1, never a person), the relay's @osc handed to it, and its socket's osc and osc-cfg messages. output.js
  // comes by HOST.mods (17 December 2026, the one loader: this release's file, from the app's root). Not a
  // camera: it writes the studio's state as any page following a station does
  const outOffered = () => !!(DEV === 'screen' && C.code && !C.local && !CAM.on);
  let OUTLIB = null;
  function outLib() {
    if (HOST.out && HOST.out.start) return Promise.resolve(HOST.out);
    if (OUTLIB) return OUTLIB;
    return (OUTLIB = HOST.mods.load('out').then(O => { if (O && O.start) return O; throw new Error('output.js did not load'); }).catch(e => { OUTLIB = null; throw e; }));
  }
  // started: a computer's page in a room (a room on this device too, by the link: MIDI only), not a camera, not in a session
  function outStart(why) {
    if (DEV !== 'screen' || !C.code || CAM.on || HOST.session || OUT.busy) { log('output page refused', { why, room: !!C.code, dev: DEV, cam: CAM.on, session: !!HOST.session }); return Promise.resolve(false); }
    if (OUT.on) return Promise.resolve(true);
    OUT.err = '';
    if (DLG.open) dialog(false);
    log('output page', { start: why });
    const p = OUT.busy = outLib().then(O => O.start(why), e => { OUT.err = 'The output page did not load: ' + e.message + '.'; log('output page failed', { e: e.message }); return false; });
    changed();
    return p.finally(() => { OUT.busy = null; changed(); });
  }
  function outStop(why) { if (OUT.on && HOST.out && HOST.out.stop) HOST.out.stop(why); }
  // output.js says it runs (or stopped): its hello again (out: the relay takes its OSC), its presence, a reload resumes it
  function outMark(on) {
    on = !!on && !!C.code;
    if (on === OUT.on) return OUT.on;
    OUT.on = on;
    document.body.classList.toggle('outp', on);
    if (!on) OUT.link = false;   // (stopped: the address is the room's plain one again, and a reload stays a page)
    log('output page ' + (on ? 'on' : 'off'), { st: C.follow });
    if (C.ws && C.ws.readyState === 1) hello();
    C.deskAt = 0;
    changed();
    return OUT.on;
  }
  // the link's &output (a reload while it ran too: its address says so): started once the room is open and a
  // story is here (within a minute)
  function outResume(code, why) {
    const t0 = performance.now();
    const go = () => {
      if (OUT.on || (C.code !== code && C.code)) return;
      if (C.code === code && C.status === 'open' && C.welcomed && !HOST.busy && !HOST.session) { outStart(why); return; }
      if (performance.now() - t0 < 60000) setTimeout(go, 500);
    };
    setTimeout(go, 500);
  }
  // OSC through the relay (only the output page's own socket, only on a relay): 1 to 128 messages [address, types, ...args]
  const oscCan = () => !!(OUT.on && C.code && C.via === 'relay' && C.ws && C.ws.readyState === 1);
  function osc(msgs) {
    if (!oscCan() || !Array.isArray(msgs) || !msgs.length) return false;
    for (let i = 0; i < msgs.length; i += 128) if (!send({ t: 'osc', m: msgs.slice(i, i + 128) })) return false;
    return true;
  }
  const oscCfg = o => (oscCan() ? send({ t: 'osc-cfg', trk: !!(o && o.trk) }) : false);
  // what the relay's /api/ping says of OSC ({ out, in, trk }), or null (not a relay, no OSC there, no answer)
  function oscPing() {
    if (!C.code || C.via !== 'relay') return Promise.resolve(null);
    return api('ping', undefined, 5000).then(r => {
      const o = r.ok && r.j && r.j.osc;
      return o && typeof o === 'object' ? { out: Math.max(0, +o.out | 0), in: Math.max(0, +o.in | 0), trk: o.trk === true } : null;
    }, () => null);
  }
  // the people in a headset, for the output page: every member in a headset with a head heard in the last 2 s, with their
  // circle and their head and hands (body)
  function persons() {
    const out = [], t = performance.now();
    for (const m of C.members) {
      if (m.id === C.id || (m.kind !== 'ar' && m.kind !== 'vr')) continue;
      const P = C.pres.get(m.id);
      if (!P || !P.head || P.cam || t - P.at > 2000) continue;
      out.push({ id: m.id, name: m.name || '', color: m.color || '', kind: m.kind, st: P.st || '', body: body(m.id) });
    }
    return out;
  }

