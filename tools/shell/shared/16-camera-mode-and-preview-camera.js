  // (the modularity and code review, plan row MR, row 11, step 3) Camera mode and the preview camera are an inner closure:
  // their names are their own, and the code outside reaches only what the table gives, through the alias line after it
  // (from that line on each is a const; tools/shell/units.json, docs/agents/shared-rooms.md "The units of shared.js").
  // Their state, CAM, PC and PCP, stays in part 01: the room's places read CAM.on while shared.js loads (storePlaces)
  const CAMERA = (() => {
    // ============================================================== camera mode ==
    // Camera mode (v124; the owner, 8 November 2026: "Camera mode, where an android in ar mode is aligned with the room and
    // then acts as a camera, i can just record the screen to see what people see in vr with the real world overlaid, would
    // make sense combined with the follow feature to give people outside an option to see the things too"; Android's own
    // screen recorder records Chrome's AR session with the camera image, so nothing is recorded in the page). A phone whose
    // browser offers immersive-ar (not a headset's browser), in a shared room: the Shared dialog's Camera mode button, or a
    // link with &camera (its own page, one big button: a tap must start a session), starts an AR session the way Enter AR
    // does (the story on show owns it), asking also for hit-test and dom-overlay (HOST.xr.request, wrapped below), the
    // overlay's root this page's #camera. Lining up: no shared space and no controller tip on a phone, so its overlay shows a
    // crosshair in the middle of the screen, and Set spot A and Set spot B take where the phone's aim meets the floor (a hit
    // test from its view straight ahead) as the calibration's marks (markAt), raised by FLOOR_TIP as a controller's tip held
    // on the floor is (the floor spots' rule, v122), so the camera's room is the headsets' to the centimetre the aim
    // allows. Chrome keeps no anchors for next time (no persistent handles): a camera lines up again each session (the
    // anchors it makes still hold the room for the session). The room setup guide, its startup flow and the check by eye
    // never open (guideOn, eyeRoom), and no menu (menuOpen), notice, subtitle strip or frame rate is drawn in 3D: the
    // overlay says what is needed. It shows what a headset in the room at its circle sees: the station it follows placed
    // at its spot (place: the rig there, as a headset's), the other circles' icons and cards, and everyone in a headset
    // (People: shown; as in a headset in AR, a head and hands only for people elsewhere: the camera sees the others). It
    // follows a person (C.who: whichever circle their presence says, also during its session: whoStep) or a circle (Follow),
    // never one walked into (zoneStep, allFirst skipped), and the room's arc as a page does. An observer: it writes nothing
    // to the room (publish refuses every key) and sends only its presence (fx), { st, head, kind: 'cam' } (a camera on the
    // pages' room maps and lists; never drawn in a headset, never a person in a headset for the studio's behaviours,
    // heads); its hello says kind 'cam' and the name Camera (the relay and the hub keep 'cam'; an older relay makes it a
    // desktop, which also never counts as a headset). Taps on its image press nothing (its overlay cancels every select,
    // beforexrselect, and ray() takes a camera's ray as the shell's with nothing to press); a double tap on the image
    // brings a hidden overlay back. Its own settings, never the room's: Panels (the story's panels hidden here only:
    // HOST.collab.panels), People, Sound (this device's mute), Subtitles (the narration's captions as a strip at the foot,
    // captionNow, as focus mode shows them), Hide; Exit ends the session and the page then follows as a page does.
    // Untested on a real phone: the hit test on a tape cross, a heavy story's frame rate, dom-overlay on real Chrome, the
    // recording
    const CAM_NOTE = { 'Spots too close': 'Spot B must be at least 50 cm from spot A: aim at spot B again.',
      'Spots at different heights': 'The two spots were found at different heights: aim at spot A again, both on the floor.',
      'Calibrate again': 'The phone lost its place: aim at spot A again, then spot B.' };
    // a phone with AR (asked once; a headset's browser never: it is the room's headset)
    (function camCheck() {
      if (IS_HEADSET || !navigator.xr || !navigator.xr.isSessionSupported) { CAM.ok = false; return; }
      try { navigator.xr.isSessionSupported('immersive-ar').then(ok => { CAM.ok = !!ok; changed(); }, () => { CAM.ok = false; }); } catch (e) { CAM.ok = false; }
    })();
    const camOffered = () => !!(CAM.ok === true && C.code && !C.local);
    const camOverlaid = () => !!(R.session && R.session.domOverlayState && R.session.domOverlayState.type);
    const camHitFresh = () => !!(CAM.hit && performance.now() - CAM.hitAt < 500);
    // what a camera would have written (refused: publish, fx), once per key in the log
    function camQuiet(keys) { for (const k of keys) if (!CAM.sent.has(k)) { CAM.sent.add(k); log('camera writes nothing', { k }); } }
    // Start the camera (the dialog's button, the link's page): within the tap, the story on show starts its AR session, as
    // Enter AR does (the session that request gives is the camera's: CAM.want, CAM.sess)
    function camStart(why) {
      if (!camOffered() || HOST.session) { log('camera refused', { why, ok: CAM.ok, room: !!C.code, local: C.local, session: !!HOST.session }); camShow(); return false; }
      Object.assign(CAM, { want: true, wantAt: performance.now(), asked: 0, sess: null, err: '', phase: 'starting' });
      log('camera', { start: why });
      if (DLG.open) dialog(false);
      camShow();
      const b = document.getElementById('btnAR');
      if (b) b.click();
      const at = CAM.wantAt;
      setTimeout(() => { if (CAM.want && CAM.wantAt === at && !CAM.asked && !HOST.session) camFailed(null, 'The story is still loading: try again in a moment.'); }, 3000);
      return true;
    }
    function camFailed(e, text) {
      Object.assign(CAM, { want: false, phase: 'start', err: text || 'AR did not start' + (e && e.message ? ' (' + e.message + ')' : '') + '. Try again; this phone needs Google Play Services for AR.' });
      log('camera failed', { e: e && e.message, text });
      camShow();
    }
    // HOST.xr.request (index.html): camera mode also asks for the hit test and the DOM overlay (its root, #camera), on every
    // rung of the request's ladder; a refusal shows on the camera's page
    if (HOST.xr && typeof HOST.xr.request === 'function') {
      const ask0 = HOST.xr.request;
      HOST.xr.request = mode => {
        if (mode === 'immersive-vr' && PC.want) return pcRequest();   // (the desktop preview camera: its pretend session, below)
        if (mode === 'immersive-ar' && !CAM.want && phoneDev()) return phAsk(ask0, mode);   // (a phone's AR: its menu button, below)
        if (mode !== 'immersive-ar' || !CAM.want) return ask0(mode);
        CAM.asked = performance.now();
        camBuild();
        let p;
        try { p = ask0(mode, { features: ['hit-test', 'dom-overlay'], init: { domOverlay: { root: CAM.el } } }); } catch (e) { p = Promise.reject(e); }
        // (the session this request gives is the camera's, and only that one: camSession; noted before the story, which
        // awaits this promise, makes it HOST.session)
        return Promise.resolve(p).then(sess => { if (CAM.want) CAM.sess = sess || null; return sess; }, e => { if (CAM.want) camFailed(e); throw e; });
      };
    }
    // the session started (watch, first): the camera's when Start was pressed for it; ended: camera mode off (the page
    // follows on as a page does)
    function camSession(s) {
      if (pcSession(s)) return;   // (the desktop preview camera's pretend session: the preview camera, below)
      if (s && CAM.want && (!CAM.sess || s !== CAM.sess)) {   // another session (not the one its own request gave): not the camera's
        log('camera: not this session', { asked: !!CAM.asked });
        Object.assign(CAM, { want: false, sess: null, phase: CAM.link ? 'start' : 'off' });
        camShow();
        return;
      }
      if (s && CAM.want) {
        Object.assign(CAM, { want: false, sess: null, on: true, phase: 'live', hidden: false, list: false, src: null, srcBusy: false, noHit: false, hit: null, hitAt: 0 });
        CAM.sent.clear();
        // it lines up afresh each session: no marks kept from before (a phone's Chrome keeps no anchor handles; a browser
        // that did would only race its own Set spot A), and their handles let go
        placesDropAll();   // (and no places: a phone keeps none)
        log('camera on', { overlay: (s.domOverlayState && s.domOverlayState.type) || '', features: s.enabledFeatures ? [...s.enabledFeatures] : null, who: C.who, st: C.follow });
        quiet(() => s.addEventListener('select', camSelect));   // (no DOM overlay: a tap on the screen sets the spot)
        camShow();
        return;
      }
      if (!s && CAM.on) {
        try { if (CAM.src && CAM.src.cancel) CAM.src.cancel(); } catch (e) { /* gone with the session */ }
        Object.assign(CAM, { on: false, phase: 'off', link: false, src: null, hit: null, hidden: false, list: false });
        log('camera off', { who: C.who, st: C.follow });
        camShow(); changed();
      }
    }
    // a tap on the screen reaches the session only without the DOM overlay (with it, the overlay cancels every one):
    // while lining up, it sets the spot
    function camSelect() { if (CAM.on && !camOverlaid() && R.calib) camMark('tap'); }
    // every frame of a camera's session (tick): where its aim meets the floor (a hit test from its view straight ahead, the
    // screen's middle), and lining up from the start or again once the room is lost
    function camStep(f, t) {
      const s = R.session;
      if (!s) return;
      if (!CAM.src && !CAM.srcBusy && !CAM.noHit) {
        CAM.srcBusy = true;
        let p;
        try { p = Promise.resolve(s.requestReferenceSpace('viewer')).then(v => s.requestHitTestSource({ space: v })); } catch (e) { p = Promise.reject(e); }
        p.then(src => {
          if (R.session !== s || !CAM.on) { try { src.cancel(); } catch (e) { /* gone */ } return; }
          CAM.src = src; log('camera hit test', { ok: true });
        }, e => { if (R.session === s) { CAM.noHit = true; log('camera hit test', { ok: false, e: e && e.message }); } }).then(() => { CAM.srcBusy = false; });
      }
      const local = refSpace();
      if (CAM.src && f && local && f.getHitTestResults) {
        let P = null;
        try { const rs = f.getHitTestResults(CAM.src) || []; P = rs.length ? rs[0].getPose(local) : null; } catch (e) { P = null; }
        if (P) { const q = P.transform.position; (CAM.hit = CAM.hit || new THREE.Vector3()).set(q.x, q.y, q.z); CAM.hitAt = t; }
      }
      if (!R.calib && !R.frame && R.lfOK && C.code) calibrate(CAM.pk || '');   // (a camera lines up on the room's spots each session)
      if (t - (CAM.drawAt || 0) > 200) { CAM.drawAt = t; camRender(); }
    }
    // Set spot A (or B): where the aim meets the floor now, raised as a controller's tip held on it (FLOOR_TIP), is the mark
    function camMark(how) {
      const t = performance.now();
      if (!CAM.on || !R.lfOK) return false;
      if (!R.calib) calibrate(CAM.pk || '');
      if (!camHitFresh() || t - R.markAt < 600) { log('camera mark', { none: !camHitFresh(), how }); return false; }
      R.markAt = t;
      const p = CAM.hit.clone().applyMatrix4(R.lfi);
      p.y += FLOOR_TIP;
      markAt(p, { by: 'camera', how });
      camRender();
      return true;
    }
    // the floor point aimed at, a ring on the floor while lining up (not while the overlay is hidden)
    function camDraw() {
      const G = OV.camRet;
      if (!G) return;
      G.visible = !!(CAM.on && R.calib && camHitFresh() && !CAM.hidden);
      if (G.visible) G.position.copy(CAM.hit);
    }
    function camExit() {
      CAM.list = false;
      log('camera exit', {});
      try { if (R.session && R.session.end) Promise.resolve(R.session.end()).catch(() => {}); } catch (e) { /* ended already */ }
    }
    // the overlay (the DOM overlay's root in the session; before it, the camera's own page): built once, its listeners the
    // shell's (a story change must not remove them)
    function camShow() {
      if (CAM.link && CAM.phase === 'off' && !CAM.on && !HOST.session) CAM.phase = 'start';
      const want = CAM.on || CAM.phase === 'start' || CAM.phase === 'starting';
      if (!want && !CAM.el) return;
      camBuild();
      CAM.el.hidden = !want;
      camRender();
    }
    function camBuild() {
      if (CAM.el) return CAM.el;
      const st = document.createElement('style');
      st.textContent = CAM_CSS;
      document.head.appendChild(st);
      const el = document.createElement('div');
      el.id = 'camera'; el.className = 'pre'; el.hidden = true;
      el.innerHTML = `<div class="cam-pre" role="dialog" aria-label="Camera mode"><h2>Camera mode</h2>
      <p>This phone shows the room through its camera, with the stories, the circles and the people as the headsets see them. Start Android's screen recorder to film it.</p>
      <p>Then aim at spot A on the floor (the room's tape cross) and tap Set spot A, then spot B, and pick whom to follow.</p>
      <p class="cam-why" hidden></p><p class="cam-err" hidden></p>
      <button class="cam-go" type="button" data-cam="go">Start the camera</button><button type="button" data-cam="close">Not now</button></div>
      <div class="cam-live"><div class="cam-bar"><p class="cam-status"></p><p class="cam-note" hidden></p><div class="cam-btns">
        <button type="button" data-cam="follow" aria-expanded="false">Follow: nobody</button><button type="button" data-cam="cal">Calibrate again</button>
        <button type="button" data-cam="panels">Panels: shown</button><button type="button" data-cam="people">People: shown</button>
        <button type="button" data-cam="sound">Sound: off</button><button type="button" data-cam="subs">Subtitles: off</button>
        <button type="button" data-cam="hide">Hide</button><button type="button" data-cam="exit">Exit</button></div>
        <div class="cam-list" hidden></div></div>
        <div class="cam-aim"><i class="cam-cross"></i><p class="cam-step"></p><button type="button" data-cam="area" hidden>Spots: A and B</button><button type="button" class="primary" data-cam="set">Set spot A</button></div>
        <p class="cam-sub" hidden></p><p class="cam-hint" hidden>Tap twice to show the controls again</p></div>`;
      document.body.appendChild(el);
      CAM.el = el;
      quiet(() => {
        el.addEventListener('beforexrselect', ev => ev.preventDefault());   // (a tap on the overlay, or on the image through it, is never the session's)
        el.addEventListener('click', camClick);
        el.addEventListener('pointerup', camTap);
      });
      return el;
    }
    function camClick(ev) {
      const b = ev.target.closest && ev.target.closest('[data-cam]');
      if (!b || b.disabled || !CAM.el.contains(b)) return;
      const i = b.dataset.cam.indexOf(':'), act = i < 0 ? b.dataset.cam : b.dataset.cam.slice(0, i), arg = i < 0 ? '' : b.dataset.cam.slice(i + 1);
      CAM.taps.length = 0;   // (a press on a button is no tap on the image)
      if (act === 'go') { camStart('button'); return; }
      if (act === 'close') { CAM.phase = 'off'; CAM.link = false; camShow(); return; }
      if (act === 'set') camMark('button');
      else if (act === 'cal') calibrate(CAM.pk || '');   // (the room stays where it was until both spots are set again)
      else if (act === 'area') {   // (v131: which area's crosses the phone is aimed at: spots A and B, or another area's)
        const all = areasAll(), i = all.findIndex(A => A.id === (CAM.pk || ''));
        CAM.pk = all.length ? all[(i + 1) % all.length].id : '';
        if (R.calib) calibrate(CAM.pk);   // (from its first spot again)
      }
      else if (act === 'follow') CAM.list = !CAM.list;
      else if (act === 'who') { if (followPerson(arg)) CAM.list = false; }
      else if (act === 'st') { if (C.stById.has(arg)) { choose(arg, 'follow'); CAM.list = false; } }
      else if (act === 'none') { unfollow(); CAM.list = false; }
      else if (act === 'panels') CAM.panels = !CAM.panels;
      else if (act === 'people') CAM.people = !CAM.people;
      else if (act === 'sound') HOST.audio.mute(!HOST.audio.muted);
      else if (act === 'subs') CAM.subs = !CAM.subs;
      else if (act === 'hide') { CAM.hidden = true; CAM.list = false; CAM.hintAt = performance.now(); }
      else if (act === 'exit') { camExit(); return; }
      log('camera', { act, arg });
      camRender();
    }
    // two taps on the image within 0.4 s and 60 px of each other: a hidden overlay comes back
    function camTap(ev) {
      if (!CAM.on || (ev.target.closest && ev.target.closest('button, .cam-bar'))) return;
      const T = CAM.taps;
      T.push([performance.now(), ev.clientX, ev.clientY]);
      while (T.length > 2) T.shift();
      if (T.length === 2 && T[1][0] - T[0][0] < 400 && Math.hypot(T[1][1] - T[0][1], T[1][2] - T[0][2]) < 60) {
        T.length = 0;
        if (CAM.hidden) { CAM.hidden = false; log('camera', { act: 'shown' }); camRender(); }
      }
    }
    // the overlay's words: [what the camera is doing, what to do now ('' nothing), a refusal]
    function camWords() {
      if (!R.lfOK) return ['Starting the camera...', '', ''];
      if (CAM.noHit) return ['This phone\'s browser finds no floor (no hit test): camera mode needs Chrome on Android with ARCore.', '', ''];
      const n = performance.now() < NOTE.until && NOTE.at && performance.now() - NOTE.at < 9000 ? CAM_NOTE[NOTE.title] || '' : '';
      if (R.calib) {
        const ab = lettersOf(R.calib.k || '')[R.calib.step === 'b' ? 1 : 0];
        return [R.frame ? 'Lining up again: the room stays where it was until both spots are set.' : `Not lined up yet: set ${R.calib.k ? areaName(R.calib.k) + '\'s' : 'the room\'s'} two spots.`,
          camHitFresh() ? `Aim at spot ${ab} and tap Set spot ${ab}` : 'Move the phone slowly so it finds the floor', n];
      }
      if (R.aligned && R.frame && R.src === 'marks') { const LL = spotLetters(R.saved); return [`Lined up on spot ${LL[0]} and spot ${LL[1]}`, '', n]; }
      return [lineUp().text || 'Lining up with the room...', '', n];
    }
    function camFollowing() {
      const L = C.stById.get(C.follow);
      if (C.who) { const m = member(C.who), at = C.stById.get(C.whoSt); return 'Follow: ' + ((m && m.name) || C.whoName || 'Someone') + (at ? ' · ' + stTitle(at) : ''); }
      return L ? 'Follow: ' + stTitle(L) : 'Follow: nobody';
    }
    function camRender() {
      const el = CAM.el;
      if (!el || el.hidden) return;
      const q = s => el.querySelector(s), text = (s, v) => { const n = q(s); if (n && n.textContent !== v) n.textContent = v; };
      const show = (s, on) => { const n = q(s); if (n && n.hidden === !!on) n.hidden = !on; }, pressed = (s, on) => { const n = q(s); if (n && n.getAttribute('aria-pressed') !== String(on)) n.setAttribute('aria-pressed', String(on)); };
      el.classList.toggle('live', CAM.on); el.classList.toggle('pre', !CAM.on);
      if (!CAM.on) {   // the camera's own page: Start the camera (a tap starts the session)
        const why = IS_HEADSET ? 'Camera mode is for a phone: in a headset, the room is all around you already.' :
          CAM.ok === false ? 'This device cannot start AR: camera mode needs Chrome on an Android phone with Google Play Services for AR.' :
            !C.code ? 'Joining the room...' : C.local ? 'This room is on this device only: camera mode needs a room the headsets are in.' : CAM.ok === null ? 'Asking this phone for AR...' : '';
        text('.cam-why', why); show('.cam-why', !!why);
        text('.cam-err', CAM.err); show('.cam-err', !!CAM.err);
        const go = q('.cam-go');
        go.hidden = IS_HEADSET || CAM.ok === false;
        go.disabled = !camOffered() || CAM.phase === 'starting';
        text('.cam-go', CAM.phase === 'starting' ? 'Starting the camera...' : 'Start the camera');
        return;
      }
      const [status, step, note] = camWords();
      el.classList.toggle('hid', CAM.hidden);
      el.classList.toggle('aim', !!R.calib && !CAM.hidden);
      text('.cam-status', status); text('.cam-note', note); show('.cam-note', !!note);
      text('.cam-step', step);
      const ab = lettersOf(R.calib ? R.calib.k || '' : CAM.pk || '')[R.calib && R.calib.step === 'b' ? 1 : 0], set = q('[data-cam="set"]');
      text('[data-cam="set"]', 'Set spot ' + ab); set.disabled = !camHitFresh();
      const all = areasAll(), A0 = all.find(A => A.id === (CAM.pk || '')) || all[0];
      show('[data-cam="area"]', all.length > 1 && !!R.calib && R.calib.step === 'a');
      if (A0) text('[data-cam="area"]', `Spots: ${A0.L.join(' and ')}` + (A0.id ? ` (${A0.name})` : ''));
      text('[data-cam="follow"]', camFollowing()); q('[data-cam="follow"]').setAttribute('aria-expanded', String(CAM.list));
      text('[data-cam="panels"]', CAM.panels ? 'Panels: shown' : 'Panels: hidden'); pressed('[data-cam="panels"]', CAM.panels);
      text('[data-cam="people"]', CAM.people ? 'People: shown' : 'People: hidden'); pressed('[data-cam="people"]', CAM.people);
      const mu = !!(HOST.audio && HOST.audio.muted);
      text('[data-cam="sound"]', mu ? 'Sound: off' : 'Sound: on'); pressed('[data-cam="sound"]', !mu);
      text('[data-cam="subs"]', CAM.subs ? 'Subtitles: on' : 'Subtitles: off'); pressed('[data-cam="subs"]', CAM.subs);
      show('.cam-hint', CAM.hidden && performance.now() - (CAM.hintAt || 0) < 2500);
      // whom to follow: the people in a headset (as a page follows them), the circles (not the lobby), or nobody
      const ppl = C.members.filter(m => m.id !== C.id && (m.kind === 'ar' || m.kind === 'vr')), sts = C.st.filter(s => s.kind !== LOBBY_ST);
      const lsig = CAM.list ? [C.who, C.follow, ppl.map(m => m.id + m.name + m.color), sts.map(s => s.id + s.story)].join('|') : '';
      const ls = q('.cam-list');
      if (ls.dataset.sig !== lsig) {
        ls.dataset.sig = lsig;
        ls.innerHTML = !CAM.list ? '' : '<p>A person in a headset: the camera shows whichever circle they are at.</p>' +
          (ppl.length ? ppl.map(m => `<button type="button" data-cam="who:${esc(m.id)}" aria-pressed="${C.who === m.id}"><i style="background:${esc(m.color || '#888')}"></i>${esc(m.name || 'Someone')}</button>`).join('') : '<span>Nobody in a headset yet.</span>') +
          '<p>Or a circle:</p>' + sts.map(s => `<button type="button" data-cam="st:${esc(s.id)}" aria-pressed="${!C.who && C.follow === s.id}"><i style="background:${esc(meta(lookKey(s)).col)}"></i>${esc(stTitle(s))}</button>`).join('') +
          `<button type="button" data-cam="none" aria-pressed="${!C.who && !C.follow}">Nobody</button>`;
      }
      show('.cam-list', CAM.list && !CAM.hidden);
      // the narration's captions, as focus mode shows them on a page (the headsets' own words: captionNow)
      const sub = CAM.subs && !away() ? captionNow(performance.now())[0] : '';
      text('.cam-sub', sub); show('.cam-sub', !!sub && !R.calib);
    }
    function camState() {
      const L = liveSt();
      return { on: CAM.on, want: CAM.want, phase: CAM.phase, ok: CAM.ok, offered: camOffered(), link: CAM.link, err: CAM.err, overlaid: camOverlaid(),
        lined: !!(CAM.on && R.aligned && R.frame && R.src === 'marks'), src: R.src, calib: R.calib ? R.calib.step : '', pk: CAM.pk || '', calibK: R.calib ? R.calib.k || '' : null, hit: camHitFresh() ? CAM.hit.toArray() : null, noHit: CAM.noHit,
        follow: C.who ? 'person:' + C.who : C.follow ? 'station:' + C.follow : '', station: C.live, story: L ? L.story : '',
        hidden: CAM.hidden, panels: CAM.panels, people: CAM.people, subs: CAM.subs, list: CAM.list, words: CAM.on ? camWords() : null, quiet: [...CAM.sent] };
    }
    const CAM_CSS = `
#camera { position: fixed; inset: 0; z-index: 90; font: 14px/1.35 B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif; color: #e7eef8; -webkit-tap-highlight-color: transparent; }
#camera[hidden] { display: none !important; }
#camera.pre { background: rgba(4, 10, 20, 0.95); display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto; }
#camera.live { background: transparent; }
#camera.live .cam-pre, #camera.pre .cam-live { display: none; }
#camera .cam-pre { max-width: 440px; text-align: center; }
#camera .cam-pre h2 { font-size: 22px; margin: 0 0 12px; }
#camera .cam-pre p { color: #a9b8cc; margin: 0 0 10px; }
#camera .cam-pre .cam-why { color: #e7eef8; }
#camera .cam-err, #camera .cam-note { color: #ffb43b; }
#camera button { font: inherit; font-size: 13px; color: #e7eef8; background: rgba(149, 166, 189, 0.2); border: 1px solid rgba(149, 166, 189, 0.4); border-radius: 8px; padding: 7px 10px; min-height: 36px; }
#camera button[aria-pressed="true"] { border-color: #46d9ff; background: rgba(70, 217, 255, 0.22); }
#camera button.primary, #camera .cam-go { background: #46d9ff; color: #04131c; font-weight: 700; border-color: #46d9ff; }
#camera button:disabled { opacity: 0.45; }
#camera .cam-go { display: block; width: 100%; font-size: 20px; padding: 16px; margin: 18px 0 10px; }
#camera .cam-bar { position: absolute; left: 8px; right: 8px; top: calc(8px + env(safe-area-inset-top)); background: rgba(4, 10, 20, 0.72); border-radius: 12px; padding: 8px 10px; }
#camera .cam-bar p { margin: 0 0 6px; font-size: 13px; }
#camera .cam-btns { display: flex; flex-wrap: wrap; gap: 6px; }
#camera .cam-list { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; max-height: 45vh; overflow-y: auto; }
#camera .cam-list p { flex-basis: 100%; margin: 4px 0 0; color: #a9b8cc; font-size: 12px; }
#camera .cam-list span { color: #a9b8cc; font-size: 12px; }
#camera .cam-list i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }
#camera .cam-aim { display: none; position: absolute; inset: 0; pointer-events: none; }
#camera.aim .cam-aim { display: block; }
#camera .cam-cross { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px; border: 2px solid #46d9ff; border-radius: 50%; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5); }
#camera .cam-cross::before, #camera .cam-cross::after { content: ""; position: absolute; left: 50%; top: 50%; background: #46d9ff; }
#camera .cam-cross::before { width: 2px; height: 70px; margin: -35px 0 0 -1px; }
#camera .cam-cross::after { width: 70px; height: 2px; margin: -1px 0 0 -35px; }
#camera .cam-step { position: absolute; left: 16px; right: 16px; bottom: calc(110px + env(safe-area-inset-bottom)); margin: 0; text-align: center; font-size: 17px; font-weight: 700; text-shadow: 0 1px 3px #000, 0 0 8px #000; }
#camera .cam-aim button { pointer-events: auto; position: absolute; left: 50%; bottom: calc(36px + env(safe-area-inset-bottom)); transform: translateX(-50%); font-size: 18px; padding: 14px 28px; }
#camera.hid .cam-bar, #camera.hid .cam-aim { display: none; }
#camera .cam-sub { position: absolute; left: 16px; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom)); max-width: 760px; margin: 0 auto; text-align: center; background: rgba(4, 10, 20, 0.78); border-radius: 10px; padding: 6px 12px; font-size: clamp(16px, 2.2vmin + 10px, 26px); line-height: 1.3; }
#camera .cam-hint { position: absolute; left: 16px; right: 16px; top: 46%; margin: 0; text-align: center; font-size: 15px; text-shadow: 0 1px 3px #000, 0 0 8px #000; }
`;

    // ============================================================== the preview camera ==
    // The desktop preview camera (v153; the owner, 16 November 2026: "A preview cam on desktop that shows what people are
    // doing inside the virtual world and that i can move around so that i can place it in real space in the real position";
    // a screen for onlookers, a TV or a projector at an event, showing from a fixed spot in the real room what the people in
    // headsets are doing; placed from a headset's menu, and "build it but make it so that it can be placed on desktop too").
    // Camera mode's sibling: CAM.on with CAM.pc, so every guard of camera mode applies (an observer that writes nothing to the
    // room but its own place, pcam, and sends only its presence; no menu, notice, subtitle strip or frame rate drawn in 3D; no
    // sound zone, its narration a page's; it walks into no circle). Offered on a computer's page (DEV 'screen', not a phone or
    // a headset's browser) in a room that is not on this device only: the Shared dialog's Preview camera, or a link with
    // &camera (its own page: Start the preview camera). Starting presses the page's Enter VR, so the story on show starts its
    // session as a headset's does (xrStart, HOST.xr.request, xrAdopt: the stories unchanged), and HOST.xr.request (wrapped in
    // camera mode above) gives it a pretend immersive-vr session the shell makes (pcSessionMake: no device; a frame on each of
    // the page's animation frames; one view filling the canvas at the page's size, its device pixel ratio at most 2, with the
    // camera's vertical field of view), whose local and local-floor spaces are the room's frame (align: src 'pcam', nothing to
    // line up) and whose viewer is the camera. three.js r128's own WebXR path draws it: while it runs XRWebGLLayer gives the
    // pretend session a layer that draws to the canvas itself and the context's makeXRCompatible answers at once (pcPatch, put
    // back as it ends: a real headset on this computer afterwards is untouched; nothing of it is ever offered to a headset or
    // to camera mode). Its place: the room's key pcam ({ p: [x, y, z], q: [x, y, z, w], fov, ts, by } in room coordinates);
    // with none, a default 3 m behind the station followed, 1.6 m up, looking at it (pcamDefault, not written until moved).
    // Placed and fine-tuned on the page itself (no headset needed): the overlay (#pcam: Follow, Panels, People, Labels, Cards,
    // Sound, Subtitles, Full screen, Stop, and its numbers typed: x, y, z in metres from spot A, aim and tilt in degrees, field
    // of view; Speed and Keys), a mouse drag (aim and tilt), the mouse caught by a click on the picture (pointer lock: it turns
    // and tilts the camera, Esc lets it go), keys held (Keys: smooth, the default: WASD or the arrows along the floor, Q/E or
    // Page Down/Page Up height, J/L turn, I/K tilt, moving every frame with a short ease in and out, Shift slow; Keys: steps,
    // a step a press as before v155), + and - or the wheel the field of view, R level; one write when a drag or a run of keys
    // ends, and while it moves smoothly at most two a second (the headsets' marker and the room map follow), never a frame.
    // On every page's room map its glyph and wedge, dragged to place and aim it (one write when let go). From a headset: the
    // menu's Place the preview camera, then the next trigger press (pcamTake). The overlay and the mouse pointer hide after
    // 3 s without the mouse (an onlooker's screen shows no buttons) and come back as it moves. Untested on a real TV,
    // projector, keyboard, mouse or headset
    // (px: the most pixels drawn: a TV across a room needs no more, and a heavy story stays smooth on a 4K screen; ramp: the
    // seconds smooth moving takes to reach its speed and to stop; look: the mouse's turn eased in over about this many
    // seconds; every: ms between its writes while it moves)
    const PCAM = { fov: 60, min: 20, max: 110, back: 3, eye: 1.6, idle: 3000, run: 500, px: 1920 * 1080, ramp: 0.25, look: 0.05, every: 500 };
    // Speed (metres and degrees a second; height at half the metres, Shift a quarter of all; the mouse caught turns the
    // camera by the degrees a second / 450 a pixel: 0.1 at normal)
    const PC_SPEED = { slow: [0.25, 15], normal: [0.75, 45], fast: [2, 90] }, PC_SPEEDS = Object.keys(PC_SPEED);
    const DEG = Math.PI / 180;
    const _pcq = new THREE.Quaternion(), _pcp = new THREE.Vector3(), _pcs = new THREE.Vector3(), _pcm = new THREE.Matrix4(), _pcw = new THREE.Matrix4();
    const pcOffered = () => !!(DEV === 'screen' && C.code && !C.local && !OUT.on);   // (not while this page is the output page)
    // its own settings (this device's, kept in localStorage, never in the room or a story's state): Speed, Keys (smooth or
    // steps), Mouse (a click catches it, or drag only: a click on a TV's picture then never takes the mouse), Labels and
    // Cards (shown or hidden)
    // (each a def: set through pcOpt, as the dialog's rows set them)
    HOST.settings.def({ key: 'pcamSpeed', store: 'collabPcamSpeed', def: 'normal', kind: 'pick', values: ['slow', 'normal', 'fast'], get: () => PC.opt.speed, set: v => pcOpt('speed', v) });
    HOST.settings.def({ key: 'pcamKeys', store: 'collabPcamKeys', def: 'smooth', kind: 'pick', values: ['smooth', 'steps'], get: () => PC.opt.keys, set: v => pcOpt('keys', v) });
    HOST.settings.def({ key: 'pcamMouse', store: 'collabPcamMouse', def: 'catch', kind: 'pick', values: ['catch', 'drag'], get: () => PC.opt.mouse, set: v => pcOpt('mouse', v) });
    HOST.settings.def({ key: 'pcamLabels', store: 'collabPcamLabels', def: true, kind: 'bool', on: 'shown', off: 'hidden', get: () => PC.opt.labels, set: v => pcOpt('labels', v) });
    HOST.settings.def({ key: 'pcamCards', store: 'collabPcamCards', def: true, kind: 'bool', on: 'shown', off: 'hidden', get: () => PC.opt.cards, set: v => pcOpt('cards', v) });
    for (const [k, d] of [['speed', 'pcamSpeed'], ['keys', 'pcamKeys'], ['mouse', 'pcamMouse'], ['labels', 'pcamLabels'], ['cards', 'pcamCards']]) PC.opt[k] = HOST.settings.load(d);
    // one of its settings as such (the table's set; the reset): as a press of its row would leave it
    function pcOpt(k, v) {
      const ok = { speed: PC_SPEEDS, keys: ['smooth', 'steps'], mouse: ['catch', 'drag'] }[k];
      if (ok ? !ok.includes(v) : typeof v !== 'boolean') return;
      if (PC.opt[k] === v) return;
      if (k === 'keys') pcHalt('keys');
      PC.opt[k] = v; pcOptPut();
      if (k === 'mouse' && v === 'drag') pcUnlock();
      pcRender();
    }
    const pcOptPut = () => { for (const [k, d] of [['speed', 'pcamSpeed'], ['keys', 'pcamKeys'], ['mouse', 'pcamMouse'], ['labels', 'pcamLabels'], ['cards', 'pcamCards']]) HOST.settings.save(d, PC.opt[k]); };
    // a mode as the camera shows it: hidden by its own switch, else the room's (the headsets'), or d where the room hides it
    function pcShown(on, m, d) { return !on ? 'hidden' : m === 'hidden' ? d : m; }
    // the labels inside the scenes (the stories read HOST.xr.labels() every frame, and HOST.xr.sig() in their panels'
    // signatures): on the preview camera its own Labels switch, the room's and every headset's setting untouched
    if (HOST.xr && typeof HOST.xr.labels === 'function') {
      const l0 = HOST.xr.labels, s0 = HOST.xr.sig;
      HOST.xr.labels = () => (CAM.pc ? pcShown(PC.opt.labels, l0(), 'face') : l0());
      if (typeof s0 === 'function') HOST.xr.sig = () => s0() + (CAM.pc ? '|pc' + HOST.xr.labels() + (PC.opt.cards ? '' : 'c') : '');
    }
    // the room's key as read: { p, q (a unit quaternion), fov (20 to 110), ts, by }, or null (none, or a value of another shape)
    function pcamOf(v) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
      const ok = (a, n) => Array.isArray(a) && a.length === n && a.every(x => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 1000);
      if (!ok(v.p, 3) || !ok(v.q, 4) || typeof v.fov !== 'number' || !Number.isFinite(v.fov)) return null;
      const l = Math.hypot(v.q[0], v.q[1], v.q[2], v.q[3]);
      if (!(l > 0.5 && l < 1.5)) return null;
      return { p: v.p.slice(), q: v.q.map(x => x / l), fov: Math.min(PCAM.max, Math.max(PCAM.min, v.fov)), ts: Number.isFinite(v.ts) ? v.ts : 0, by: typeof v.by === 'string' ? v.by.slice(0, 64) : '' };
    }
    const pcamVal = () => pcamOf(val('pcam'));
    // a turn from aim (along the floor: 0 looks from spot A towards spot B, the room's +x, growing to the right, towards +z),
    // tilt (up) and roll, in radians, and back (three.js's YXZ: about the vertical, then up and down, then the roll)
    function pcamQ(aim, tilt, roll) {
      return _pcq.setFromEuler(new THREE.Euler(tilt, Math.atan2(-Math.cos(aim), -Math.sin(aim)), roll || 0, 'YXZ')).toArray();
    }
    function pcamAngles(q) {
      const e = new THREE.Euler().setFromQuaternion(_pcq.fromArray(q), 'YXZ');
      return { aim: Math.atan2(-Math.cos(e.y), -Math.sin(e.y)), tilt: e.x, roll: e.z };
    }
    // its place from a controller: at o, looking along d (room coordinates), level
    const pcamFrom = (o, d, fov) => ({ p: [o.x, o.y, o.z], q: pcamQ(Math.atan2(d.z, d.x), Math.max(-89, Math.min(89, Math.asin(Math.max(-1, Math.min(1, d.y))) / DEG)) * DEG, 0), fov });
    // with no place in the room: 3 m behind the station followed (or the first), 1.6 m up, looking at it; with no station, 3 m
    // behind spot A looking towards spot B
    function pcamDefault() {
      const s = C.stById.get(C.follow) || C.stById.get(C.whoSt) || C.st.find(x => x.kind !== LOBBY_ST) || null;
      const yaw = s ? s.yaw : -Math.PI / 2, [fx, fz] = fwd(yaw);
      return { p: [(s ? s.x : 0) - PCAM.back * fx, PCAM.eye, (s ? s.z : 0) - PCAM.back * fz], q: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], fov: PCAM.fov };
    }
    // the place shown now: this page's while it is changed here and not yet written (a drag, a run of keys), else the room's,
    // else the default
    function pcamNow() {
      if (PC.edit && PC.cur) return PC.cur;
      const K = pcamVal();
      PC.def = !K;
      PC.cur = K ? { p: K.p, q: K.q, fov: K.fov } : pcamDefault();
      return PC.cur;
    }
    // written to the room once (a drag let go, a run of keys ended, numbers typed, a headset's press, the map): its place to
    // the millimetre, its turn to 4 decimals, the field of view to 0.1 degree, when (ts) and by whom. Anyone in the room, never
    // refused by either lock (as look, near, trk and name); never by a phone in camera mode
    function pcamWrite(P, why) {
      if (!C.code || (CAM.on && !CAM.pc) || !P) return false;
      const v = pcamOf({ p: P.p, q: P.q, fov: P.fov });
      if (!v) return false;
      const out = { p: v.p.map(r3), q: v.q.map(r4), fov: Math.round(v.fov * 10) / 10, ts: Math.round(now()), by: C.id };
      publish([['pcam', out]]);
      log('preview camera placed', { why, p: out.p, fov: out.fov });
      changed();
      return true;
    }
    // where it is, in a line (the Shared dialog)
    function pcamLine() {
      const K = pcamVal(), m = K && member(K.by);
      if (!K) return 'Not placed yet: drag its camera on the room map, or start it and move it.';
      return `Placed${m ? ' by ' + (m.name || 'someone') : ''}: x ${K.p[0].toFixed(2)} m, z ${K.p[2].toFixed(2)} m, ${K.p[1].toFixed(2)} m up.`;
    }

    // the pretend session: its spaces are the room's (local, local-floor) or the camera (viewer); a frame on each of the
    // page's animation frames, every callback asked for since given that frame, as a headset's are
    function pcSpace(type) {
      return { type, addEventListener() {}, removeEventListener() {},
        getOffsetReferenceSpace(T) { const o = pcSpace(type); o.off = (this.off ? this.off.clone() : new THREE.Matrix4()).multiply(new THREE.Matrix4().fromArray(T.matrix)); return o; } };
    }
    function pcWorld(sp, out) {
      if (sp && sp.type === 'viewer') out.copy(PC.m); else out.identity();
      return sp && sp.off ? out.multiply(sp.off) : out;
    }
    function pcRigid(m) {
      m.decompose(_pcp, _pcq, _pcs);
      return { position: { x: _pcp.x, y: _pcp.y, z: _pcp.z, w: 1 }, orientation: { x: _pcq.x, y: _pcq.y, z: _pcq.z, w: _pcq.w }, matrix: Float32Array.from(m.elements) };
    }
    function pcRel(sp, base) {
      if (!sp || !base) return null;
      pcWorld(base, _pcw).invert();
      return { transform: pcRigid(_pcw.multiply(pcWorld(sp, _pcm))), emulatedPosition: false };
    }
    const pcAspect = () => { const cv = HOST.renderer && HOST.renderer.domElement; return cv && cv.width && cv.height ? cv.width / cv.height : 16 / 9; };
    function pcViewer(s, base) {
      const P = pcRel(PC.vs, base);
      if (!P) return null;
      const n = s.renderState.depthNear || 0.1, f = s.renderState.depthFar || 1000, t = 1 / Math.tan(PC.fov * DEG / 2), a = pcAspect();
      P.views = [{ eye: 'none', projectionMatrix: new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]), transform: P.transform }];
      return P;
    }
    // once a frame of the pretend session: the canvas at the page's size (device pixel ratio at most 2, and at most PCAM.px
    // pixels in all; three.js refuses its
    // setSize while presenting, so it is set here), and the camera where its place is now
    function pcFrameStep() {
      const cv = HOST.renderer && HOST.renderer.domElement;
      if (cv) {
        const cw = cv.clientWidth || innerWidth, ch = cv.clientHeight || innerHeight, k = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(PCAM.px / Math.max(1, cw * ch)));
        const w = Math.max(1, Math.round(cw * k)), h = Math.max(1, Math.round(ch * k));
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      }
      pcMotion();   // (moving smoothly: where it is by now)
      const P = pcamNow();
      PC.m.compose(_pcp.fromArray(P.p), _pcq.fromArray(P.q), _pcs.set(1, 1, 1));
      PC.fov = P.fov;
    }
    function pcSessionMake() {
      const s = new EventTarget(), cbs = new Map();
      let n = 0, raf = 0;
      PC.m = PC.m || new THREE.Matrix4(); PC.vs = pcSpace('viewer');
      const tickAll = t => {
        raf = 0;
        if (s.ended || !cbs.size) return;
        const list = [...cbs.values()];
        cbs.clear();
        pcFrameStep();
        const f = { session: s, getViewerPose: b => pcViewer(s, b), getPose: (sp, b) => pcRel(sp, b),
          createAnchor: () => Promise.reject(new DOMException('A preview camera keeps no anchors', 'NotSupportedError')) };
        for (const cb of list) { try { cb(t, f); } catch (e) { if (typeof reportError === 'function') reportError(e); else setTimeout(() => { throw e; }); } }
      };
      return Object.assign(s, {
        pcam: true, mode: 'immersive-vr', visibilityState: 'visible', environmentBlendMode: 'opaque', interactionMode: 'world-space', inputSources: [],
        enabledFeatures: ['viewer', 'local', 'local-floor'], renderState: { depthNear: 0.1, depthFar: 1000, inlineVerticalFieldOfView: null, baseLayer: null }, ended: false,
        // (every listener on it outlives a story change, as on a headset's own session: index.html keeps those of an XRSession)
        addEventListener(type, fn, opts) { const q = HOST.quiet; HOST.quiet = true; try { return EventTarget.prototype.addEventListener.call(s, type, fn, opts); } finally { HOST.quiet = q; } },
        updateRenderState(o) { if (o && typeof o === 'object') Object.assign(s.renderState, o); },
        requestReferenceSpace: type => (['local', 'local-floor', 'viewer'].includes(type) ? Promise.resolve(type === 'viewer' ? PC.vs : pcSpace(type))
          : Promise.reject(new DOMException(type + ' is not offered by a preview camera', 'NotSupportedError'))),
        requestAnimationFrame(cb) { const id = ++n; cbs.set(id, cb); if (!raf && !s.ended) raf = window.requestAnimationFrame(tickAll); return id; },
        cancelAnimationFrame(id) { cbs.delete(id); },
        end() {
          if (s.ended) return Promise.resolve();
          s.ended = true; cbs.clear();
          if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
          const ev = new Event('end'); ev.session = s;
          s.dispatchEvent(ev);
          return Promise.resolve();
        },
      });
    }
    // while the pretend session runs: XRWebGLLayer gives it a layer that draws to the canvas (any other session gets the
    // browser's own), the context's makeXRCompatible answers at once (a computer with no headset may refuse), and navigator.xr
    // a stand-in where the browser has none (the stories' xrStart asks for it). All put back as it ends
    function pcPatch(on) {
      if (on && !PC.patch) {
        const N = window.XRWebGLLayer, gl = HOST.renderer && HOST.renderer.getContext(), P = PC.patch = { N, had: 'XRWebGLLayer' in window, gl: null, xr: false };
        const W = function (s, g, init) { if (s && s.pcam) return pcLayer(g); if (!N) throw new TypeError('XRWebGLLayer is not supported here'); return new N(s, g, init); };
        if (N) { W.prototype = N.prototype; if (typeof N.getNativeFramebufferScaleFactor === 'function') W.getNativeFramebufferScaleFactor = s => N.getNativeFramebufferScaleFactor(s); }
        window.XRWebGLLayer = W;
        if (gl && !Object.prototype.hasOwnProperty.call(gl, 'makeXRCompatible')) { gl.makeXRCompatible = () => Promise.resolve(); P.gl = gl; }
        if (!navigator.xr) {
          try {
            Object.defineProperty(navigator, 'xr', { configurable: true, value: { isSessionSupported: () => Promise.resolve(false), addEventListener() {}, removeEventListener() {},
              requestSession: () => Promise.reject(new DOMException('No WebXR in this browser', 'NotSupportedError')) } });
            P.xr = true;
          } catch (e) { /* kept as it was */ }
        }
        log('preview camera patch', { layer: !!N, compat: !!P.gl, xr: P.xr });
      } else if (!on && PC.patch) {
        const P = PC.patch;
        PC.patch = null;
        if (P.had) window.XRWebGLLayer = P.N; else delete window.XRWebGLLayer;
        if (P.gl) delete P.gl.makeXRCompatible;
        if (P.xr) try { delete navigator.xr; } catch (e) { /* kept */ }
      }
    }
    function pcLayer(gl) {
      const cv = gl.canvas;
      return { framebuffer: null, antialias: true, ignoreDepthValues: false, get framebufferWidth() { return cv.width; }, get framebufferHeight() { return cv.height; },
        getViewport: () => ({ x: 0, y: 0, width: cv.width, height: cv.height }) };
    }
    // HOST.xr.request's answer while Start was pressed (the wrapper in camera mode above): the pretend session
    function pcRequest() {
      if (PC.sess && !PC.sess.ended) return Promise.reject(new DOMException('The preview camera runs already', 'InvalidStateError'));
      PC.sess = pcSessionMake();
      log('preview camera session', {});
      return Promise.resolve(PC.sess);
    }
    // Start (the dialog's button, the link's page, a reload while it ran): the story on show starts its session, as Enter VR
    // does
    function pcStart(why) {
      if (!pcOffered() || HOST.session || !HOST.renderer || PC.want) { log('preview camera refused', { why, room: !!C.code, local: C.local, dev: DEV, session: !!HOST.session, want: PC.want }); pcShow(); return false; }
      Object.assign(PC, { want: true, wantAt: performance.now(), sess: null, err: '', phase: 'starting' });
      log('preview camera', { start: why });
      if (DLG.open) dialog(false);
      pcPatch(true);
      pcShow();
      const b = document.getElementById('btnVR'), at = PC.wantAt;
      if (b) b.click();
      setTimeout(() => { if (PC.want && PC.wantAt === at && !HOST.session) pcFailed('The story is still loading: try again in a moment.'); }, 3000);
      return true;
    }
    function pcFailed(text) {
      Object.assign(PC, { want: false, phase: PC.link ? 'start' : 'off', err: text || '' });
      if (PC.sess && !PC.sess.ended) try { PC.sess.end(); } catch (e) { /* ended */ }
      PC.sess = null;
      pcPatch(false);
      log('preview camera failed', { text });
      pcShow();
    }
    function pcStop(why) {
      log('preview camera stop', { why });
      PC.link = false;   // (stopped by hand: the address loses &camera, and a reload stays a page)
      pcHalt('stop');
      if (PC.edit) pcRunEnd();
      pcUnlock();
      try { if (PC.sess && !PC.sess.ended) PC.sess.end(); } catch (e) { /* ended already */ }
    }
    // the session started (camSession, first): the camera's only when it is the pretend session its own request gave; ended:
    // a page again. True: handled here
    function pcSession(s) {
      if (s && PC.want && s !== PC.sess) {
        log('preview camera: not this session', {});
        Object.assign(PC, { want: false, phase: PC.link ? 'start' : 'off' });
        pcPatch(false); pcShow();
        return false;
      }
      if (s && PC.want) {
        Object.assign(CAM, { on: true, pc: true, want: false, sess: null, hidden: false, list: false, panels: true, people: true });
        Object.assign(PC, { want: false, phase: 'live', edit: false, drag: null, list: false, seenAt: performance.now(), idle: false, auto: !C.follow && !C.who, autoAt: 0, mo: null, shift: false, lock: false });
        PC.held.clear();
        CAM.sent.clear();
        document.body.classList.add('pcam');
        pcKeys();
        PC.link = true;   // (its address has &camera: a reload while it runs, a new release or Update the room starts it again by itself)
        log('preview camera on', { who: C.who, st: C.follow, placed: !!pcamVal() });
        if (PC.auto) pcAuto(true);
        pcShow();
        return true;
      }
      if (!s && CAM.pc) {
        pcHalt('end');
        if (PC.edit) pcRunEnd();
        pcUnlock();
        clearTimeout(PC.runT); PC.runT = 0;
        Object.assign(CAM, { on: false, pc: false, hidden: false, list: false });
        Object.assign(PC, { phase: 'off', link: false, sess: null, edit: false, drag: null, list: false, idle: false });
        document.body.classList.remove('pcam', 'pcam-idle');
        pcPatch(false);
        try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) { /* not here */ }
        log('preview camera off', { who: C.who, st: C.follow });
        pcShow(); changed();
        return true;
      }
      return false;
    }
    // its link, &camera (a reload while it ran too: its address says so): started by itself once the room and the story are
    // there (a pretend session needs no tap), within a minute; else its own page asks
    function pcResume(code) {
      const t0 = performance.now();
      const go = () => {
        if (CAM.pc || C.code !== code && C.code) return;
        const ok = C.code === code && C.status === 'open' && HOST.cur && !HOST.busy && !HOST.session && HOST.cur.collab && HOST.cur.collab.scene && HOST.cur.collab.scene();
        if (ok && pcStart('reload')) return;
        if (performance.now() - t0 < 60000) setTimeout(go, 500); else { PC.link = true; pcShow(); }
      };
      setTimeout(go, 500);
    }
    // every frame of its session (tick): what it follows, the overlay hiding itself, its words
    function pcStep(t) {
      if (PC.auto) pcAuto(false, t);
      if (!PC.idle && t - PC.seenAt > PCAM.idle && !PC.drag && !PC.list && !pcTyping()) { PC.idle = true; pcRender(); }
      if (t - PC.drawAt > 200) { PC.drawAt = t; pcRender(); }
    }
    const pcTyping = () => { const a = document.activeElement; return !!(PC.el && a && PC.el.contains(a) && a.matches('input')); };
    // Follow what it looks at (unless the page followed someone or a circle before, or one is picked in its list): the circle
    // nearest the middle of its view along the floor, within its view; another taken only once it is 5 degrees nearer the
    // middle, never while the camera is being moved. force: the nearest now, in view or not
    function pcAuto(force, t) {
      t = t || performance.now();
      if (!force && (t - PC.autoAt < 500 || PC.edit || PC.drag)) return;
      PC.autoAt = t;
      const P = pcamNow(), a = pcamAngles(P.q).aim, half = Math.atan(Math.tan(P.fov * DEG / 2) * pcAspect()) + 10 * DEG;
      let best = null, bd = Infinity, cur = Infinity;
      for (const s of C.st) {
        if (s.kind === LOBBY_ST) continue;
        const [cx, cz] = content(s), d = Math.abs(angDiff(Math.atan2(cz - P.p[2], cx - P.p[0]), a));
        if (s.id === C.follow) cur = d;
        if (d < bd) { bd = d; best = s; }
      }
      if (!best || best.id === C.follow) return;
      if (!force && (bd > half || (cur <= half && bd > cur - 5 * DEG))) return;
      log('preview camera follows', { st: best.id, why: 'looks at it' });
      choose(best.id, 'follow');
    }
    // a change made here (keys, the wheel, a drag, Level): shown at once, written once the run ends (ms after the last change;
    // -1 a drag's, written as it is let go)
    function pcEdit(P, ms, why) {
      PC.cur = { p: P.p.slice(), q: P.q.slice(), fov: P.fov }; PC.edit = true; PC.why = why;
      clearTimeout(PC.runT); PC.runT = 0;
      if (ms >= 0) PC.runT = setTimeout(pcRunEnd, ms);
      pcRender();
    }
    function pcRunEnd() {
      clearTimeout(PC.runT); PC.runT = 0;
      if (!PC.edit) return;
      const P = PC.cur;
      PC.edit = false;
      pcamWrite(P, PC.why || 'keys');
    }
    const PC_CODE = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', KeyQ: 'dn', PageDown: 'dn', KeyE: 'up', PageUp: 'up',
      KeyJ: 'tl', KeyL: 'tr', KeyI: 'tu', KeyK: 'td', Equal: 'in', NumpadAdd: 'in', Minus: 'out', NumpadSubtract: 'out', KeyR: 'lv' };
    const PC_HOLD = new Set(['f', 'b', 'l', 'r', 'up', 'dn', 'tl', 'tr', 'tu', 'td']);   // (the moves held, with Keys: smooth)
    // keys while it runs (the window's, first): the camera's moves; no other key reaches the story or the page (the stories'
    // Space and /, the shell's Escape), as a camera changes nothing; the browser's own with Ctrl, Alt or Cmd, Tab and F keys.
    // A key held whose keyup could be lost stops it all (pcHalt): the window losing the focus, the tab hidden, the mouse let go
    function pcKeys() {
      if (PC.keys) return;
      PC.keys = true;
      quiet(() => {
        window.addEventListener('keydown', pcKey, true);
        window.addEventListener('keyup', pcKeyUp, true);
        window.addEventListener('blur', () => pcHalt('blur'));
        document.addEventListener('visibilitychange', () => { if (document.hidden) pcHalt('hidden'); });
        document.addEventListener('pointerlockchange', pcLockChange);
        document.addEventListener('pointerlockerror', () => pcLockFailed('refused'));
      });
    }
    const pcBrowserKey = ev => ev.ctrlKey || ev.metaKey || ev.altKey || /^(Tab|F\d{1,2})$/.test(ev.key);
    function pcKey(ev) {
      if (!CAM.pc) return;
      PC.shift = ev.shiftKey;
      if (ev.key === 'Meta') { for (const c of PC.held.keys()) pcLetGo(c); }   // (a Mac sends no keyup for a key let go while Cmd is down)
      if (!PC.lock) { PC.seenAt = performance.now(); if (PC.idle) { PC.idle = false; pcRender(); } }   // (the mouse caught: the picture stays clear)
      const tg = ev.target;
      if (tg && tg.closest && tg.closest('input, textarea, select')) {   // (its numbers typed: Enter takes them)
        if (ev.key === 'Enter' && tg.dataset && tg.dataset.pn) { ev.preventDefault(); pcTyped(); }
        else if (ev.key === 'Escape') tg.blur();
        ev.stopImmediatePropagation();
        return;
      }
      if (pcBrowserKey(ev)) return;
      ev.stopImmediatePropagation();
      if (ev.key === 'Escape') { if (PC.list) { PC.list = false; pcRender(); } return; }
      let k = PC_CODE[ev.code], fine = ev.shiftKey;
      // (the field of view by the character too: a German keyboard's + and - are other keys (BracketRight, Slash), and + needs
      // Shift on a US one; by the character always a whole degree)
      if (ev.key === '+' || ev.key === '-') { k = ev.key === '+' ? 'in' : 'out'; fine = false; }
      if (!k) return;
      ev.preventDefault();
      if (PC.opt.keys === 'smooth' && PC_HOLD.has(k)) {   // (held: it moves until let go; the keyboard's repeats change nothing)
        if (!PC.held.has(ev.code)) { pcMotion(); PC.held.set(ev.code, k); pcMoveStart(); }
        return;
      }
      pcNudge(k, fine);
    }
    function pcKeyUp(ev) {
      if (!CAM.pc) return;
      PC.shift = ev.shiftKey;
      pcLetGo(ev.code);
      const tg = ev.target;
      if ((tg && tg.closest && tg.closest('input, textarea, select')) || pcBrowserKey(ev)) return;
      ev.stopImmediatePropagation();
    }
    // a key let go: where it is by now, then it eases to a stop
    function pcLetGo(code) { if (PC.held.has(code)) { pcMotion(); PC.held.delete(code); } }
    // stop at once, written once (a key's keyup could be lost: the window lost the focus, the tab hidden, the mouse let go;
    // Stop, the session's end, numbers typed)
    function pcHalt(why) {
      if (!PC.held.size && !PC.mo) return;
      pcMotion();
      PC.held.clear(); PC.mo = null; PC.shift = false;   // (a Shift let go while the window was away would keep it slow)
      log('preview camera halt', { why });
      pcRunEnd();
    }
    function pcMoveStart() {
      if (PC.mo || !CAM.pc) return;
      const P = pcamNow(), a = pcamAngles(P.q), t = performance.now();
      PC.mo = { p: P.p.slice(), aim: a.aim, tilt: a.tilt, roll: a.roll, fov: P.fov, v: [0, 0, 0, 0, 0], la: 0, lt: 0, t, wrote: t, cur: P };
    }
    // moving smoothly (Keys: smooth, and the mouse caught), every frame of its session and as a key goes down or up (so how
    // long a key is held counts exactly, whatever the frame rate): its speeds (forward, right, up, turn, tilt) go towards the
    // keys held, reaching full speed in PCAM.ramp and stopping as gently (a TV's picture never jerks), the mouse's turn is
    // eased in (PCAM.look), and it moves on along the floor relative to its aim; written at most every PCAM.every ms while it
    // moves (the headsets' marker and the room map follow) and once as it stops, never a frame
    function pcMotion() {
      const M = PC.mo;
      if (!M) return;
      if (PC.cur && M.cur !== PC.cur) {   // (changed meanwhile: the wheel, Level, a drag, a write's rounding)
        const a = pcamAngles(PC.cur.q);
        Object.assign(M, { p: PC.cur.p.slice(), aim: a.aim, tilt: a.tilt, roll: a.roll, fov: PC.cur.fov });
      }
      const t = performance.now(), dt = Math.min(0.2, Math.max(0, (t - M.t) / 1000));   // (a long pause between frames: no jump)
      M.t = t;
      const S = PC_SPEED[PC.opt.speed] || PC_SPEED.normal, f = PC.shift ? 0.25 : 1, H = new Set(PC.held.values()), d = (a, b) => (H.has(a) ? 1 : 0) - (H.has(b) ? 1 : 0);
      const top = [S[0], S[0], S[0] / 2, S[1] * DEG, S[1] * DEG], want = [d('f', 'b'), d('r', 'l'), d('up', 'dn'), d('tr', 'tl'), d('tu', 'td')].map((x, i) => x * top[i] * f);
      const o = M.v.slice();
      for (let i = 0; i < 5; i++) { const c = top[i] / PCAM.ramp * dt; M.v[i] += Math.max(-c, Math.min(c, want[i] - M.v[i])); }
      const u = i => (o[i] + M.v[i]) / 2 * dt, e = dt ? 1 - Math.exp(-dt / PCAM.look) : 0, la = M.la * e, lt = M.lt * e;
      M.la -= la; M.lt -= lt;
      const still = !H.size && M.v.every(x => x === 0) && Math.abs(M.la) < 1e-3 * DEG && Math.abs(M.lt) < 1e-3 * DEG;
      M.aim += u(3) + la + (still ? M.la : 0); M.tilt = Math.max(-89 * DEG, Math.min(89 * DEG, M.tilt + u(4) + lt + (still ? M.lt : 0)));
      const fx = Math.cos(M.aim), fz = Math.sin(M.aim);
      M.p[0] += fx * u(0) - fz * u(1); M.p[2] += fz * u(0) + fx * u(1); M.p[1] += u(2);
      PC.cur = M.cur = { p: M.p.slice(), q: pcamQ(M.aim, M.tilt, M.roll), fov: M.fov };
      PC.edit = true; PC.why = 'moving';
      if (still) { PC.mo = null; pcRunEnd(); return; }   // (stopped: written once)
      if (t - M.wrote >= PCAM.every) { M.wrote = t; pcamWrite(PC.cur, 'moving'); }
    }
    // one key's step (Keys: steps, and the keys never held): along the floor relative to its aim (10 cm, Shift 1 cm), up and
    // down (5 cm, Shift 1 cm), a turn or a tilt (1 degree, Shift 0.1), the field of view (1 degree, Shift 0.1), or level (its
    // roll 0)
    function pcNudge(k, fine) {
      const P = pcamNow(), a = pcamAngles(P.q), m = fine ? 0.01 : 0.1, hs = fine ? 0.01 : 0.05, z = fine ? 0.1 : 1, fx = Math.cos(a.aim), fz = Math.sin(a.aim), p = P.p.slice();
      let fov = P.fov, q = P.q;
      if (k === 'f') { p[0] += fx * m; p[2] += fz * m; }
      else if (k === 'b') { p[0] -= fx * m; p[2] -= fz * m; }
      else if (k === 'r') { p[0] -= fz * m; p[2] += fx * m; }
      else if (k === 'l') { p[0] += fz * m; p[2] -= fx * m; }
      else if (k === 'up') p[1] += hs;
      else if (k === 'dn') p[1] -= hs;
      else if (k === 'tl' || k === 'tr') q = pcamQ(a.aim + (k === 'tr' ? z : -z) * DEG, a.tilt, a.roll);
      else if (k === 'tu' || k === 'td') q = pcamQ(a.aim, Math.max(-89 * DEG, Math.min(89 * DEG, a.tilt + (k === 'tu' ? z : -z) * DEG)), a.roll);
      else if (k === 'in') fov = Math.max(PCAM.min, Math.round((fov - z) * 10) / 10);
      else if (k === 'out') fov = Math.min(PCAM.max, Math.round((fov + z) * 10) / 10);
      else if (k === 'lv') q = pcamQ(a.aim, a.tilt, 0);
      pcEdit({ p, q, fov }, k === 'lv' ? 0 : PCAM.run, k === 'lv' ? 'level' : 'keys');
    }
    function pcLevel() { const P = pcamNow(), a = pcamAngles(P.q); pcEdit({ p: P.p, q: pcamQ(a.aim, a.tilt, 0), fov: P.fov }, 0, 'level'); }
    // its numbers typed (Enter, or leaving the field): those given, the rest as they are
    function pcTyped() {
      if (!PC.el || !CAM.pc) return;
      const num = k => { const n = PC.el.querySelector(`[data-pn="${k}"]`), x = n ? parseFloat(String(n.value).replace(',', '.')) : NaN; return Number.isFinite(x) ? x : NaN; };
      pcHalt('typed');
      if (PC.edit) pcRunEnd();
      const P = pcamNow(), a = pcamAngles(P.q), p = ['x', 'y', 'z'].map((k, i) => (Number.isFinite(num(k)) && Math.abs(num(k)) < 500 ? num(k) : P.p[i]));
      const aim = Number.isFinite(num('aim')) ? num('aim') * DEG : a.aim, tilt = Number.isFinite(num('tilt')) ? Math.max(-89, Math.min(89, num('tilt'))) * DEG : a.tilt;
      const fov = Number.isFinite(num('fov')) ? Math.min(PCAM.max, Math.max(PCAM.min, num('fov'))) : P.fov;
      pcamWrite({ p, q: pcamQ(aim, tilt, a.roll), fov }, 'typed');
      PC.seenAt = performance.now();
      pcRender();
    }
    // the mouse on the picture: a drag turns (left and right) and tilts (up and down), 0.2 degrees a pixel (Shift 0.02); a
    // click (no drag) catches it (pcLockAsk); the wheel the field of view
    function pcDown(ev) {
      if (!PC.lock) PC.seenAt = performance.now();
      if (!CAM.pc || ev.button !== 0 || PC.lock || (ev.target.closest && ev.target.closest('.pc-bar, button, input'))) return;
      const a = pcamAngles(pcamNow().q);
      PC.drag = { pid: ev.pointerId, x: ev.clientX, y: ev.clientY, lx: ev.clientX, ly: ev.clientY, aim: a.aim, tilt: a.tilt, roll: a.roll, moved: false };
      try { PC.el.setPointerCapture(ev.pointerId); } catch (e) { /* a pointer the page made up */ }
      ev.preventDefault();
    }
    function pcMove(ev) {
      if (PC.lock) { pcLook(ev.movementX, ev.movementY, ev.shiftKey); return; }   // (the mouse caught: it turns the camera; the picture stays clear)
      PC.seenAt = performance.now();
      if (PC.idle) { PC.idle = false; pcRender(); }
      const D = PC.drag;
      if (!D || ev.pointerId !== D.pid) return;
      if (!ev.buttons) { pcUp(ev); return; }
      if (!D.moved && Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 3) return;
      D.moved = true;
      const k = (ev.shiftKey ? 0.02 : 0.2) * DEG;
      D.aim += (ev.clientX - D.lx) * k; D.tilt = Math.max(-89 * DEG, Math.min(89 * DEG, D.tilt - (ev.clientY - D.ly) * k));
      D.lx = ev.clientX; D.ly = ev.clientY;
      const P = pcamNow();
      pcEdit({ p: P.p, q: pcamQ(D.aim, D.tilt, D.roll), fov: P.fov }, -1, 'drag');
    }
    function pcUp(ev) {
      const D = PC.drag;
      if (!D || ev.pointerId !== D.pid) return;
      PC.drag = null;
      if (D.moved) { pcRunEnd(); return; }
      if (ev.type === 'pointerup') { try { PC.el.releasePointerCapture(ev.pointerId); } catch (e) { /* not captured */ } if (PC.opt.mouse === 'catch') pcLockAsk(); }   // (a click on the picture; Mouse: drag only, never)
    }
    // the mouse caught (pointer lock on the overlay, asked by a click on the picture): the browser hides the pointer, its
    // movement turns and tilts the camera (pcLook), and Esc (the browser's own) lets it go; refused (or a browser without it),
    // the drag stays (the help line says so)
    const pcLocked = () => !!(PC.el && document.pointerLockElement === PC.el);
    function pcLockAsk() {
      if (!CAM.pc || !PC.el || pcLocked()) return;
      if (typeof PC.el.requestPointerLock !== 'function') { pcLockFailed('none'); return; }
      try { const r = PC.el.requestPointerLock(); if (r && typeof r.catch === 'function') r.catch(e => pcLockFailed(e && e.name || 'refused')); }
      catch (e) { pcLockFailed(e && e.name || 'refused'); }
    }
    function pcLockFailed(why) {
      if (pcLocked()) return;
      if (!PC.lockNo) log('preview camera mouse not caught', { why });
      PC.lockNo = true;
      pcRender();
    }
    function pcLockChange() {
      const on = pcLocked();
      if (on === PC.lock) return;
      PC.lock = on;
      if (on) { PC.lockNo = false; if (PC.drag) { const D = PC.drag; PC.drag = null; if (D.moved) pcRunEnd(); } }
      else pcHalt('mouse let go');   // (a key held as Esc let the mouse go: its keyup could be lost)
      PC.seenAt = performance.now(); PC.idle = false;
      log('preview camera mouse', { caught: on });
      pcRender();
    }
    function pcUnlock() {
      try { if (pcLocked() && document.exitPointerLock) document.exitPointerLock(); } catch (e) { /* not caught */ }
      PC.lock = false;
    }
    // the mouse caught, moved: a turn and a tilt of the Speed's degrees a second / 450 a pixel (0.1 at normal; Shift a quarter),
    // eased in by pcMotion; a jump of more than 300 px in one event (a browser's own as the mouse is caught) is dropped
    function pcLook(dx, dy, fine) {
      if (!CAM.pc || !Number.isFinite(dx) || !Number.isFinite(dy) || (!dx && !dy) || Math.abs(dx) > 300 || Math.abs(dy) > 300) return;
      pcMoveStart();
      const M = PC.mo;
      if (!M) return;
      const k = (PC_SPEED[PC.opt.speed] || PC_SPEED.normal)[1] / 450 * (fine ? 0.25 : 1) * DEG;
      M.la += dx * k;
      M.lt = Math.max(-89 * DEG, Math.min(89 * DEG, M.tilt + M.lt - dy * k)) - M.tilt;
    }
    function pcWheel(ev) {
      if (!CAM.pc || (ev.target.closest && ev.target.closest('.pc-bar'))) return;   // (the Follow list scrolls)
      ev.preventDefault();
      PC.seenAt = performance.now();
      const d = ev.deltaY || ev.deltaX, P = pcamNow(), z = ev.shiftKey ? 0.1 : 1;
      if (!d) return;
      pcEdit({ p: P.p, q: P.q, fov: Math.min(PCAM.max, Math.max(PCAM.min, Math.round((P.fov + (d > 0 ? z : -z)) * 10) / 10)) }, PCAM.run, 'wheel');
    }
    function pcFull() {
      try {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(e => log('preview camera full screen', { e: e && e.message }));
      } catch (e) { /* not here */ }
    }
    // the overlay (#pcam; before it runs, its own page): built once, its listeners the shell's (a story change must not
    // remove them)
    function pcShow() {
      if (PC.link && PC.phase === 'off' && !CAM.pc && !HOST.session) PC.phase = 'start';
      const want = CAM.pc || PC.phase === 'start' || PC.phase === 'starting';
      if (!want && !PC.el) return;
      pcBuild();
      PC.el.hidden = !want;
      pcRender();
    }
    function pcBuild() {
      if (PC.el) return PC.el;
      const st = document.createElement('style');
      st.textContent = PC_CSS;
      document.head.appendChild(st);
      const el = document.createElement('div');
      el.id = 'pcam'; el.className = 'pre'; el.hidden = true;
      const num = (k, label, unit, step) => `<label>${label} <input type="number" data-pn="${k}" step="${step}" inputmode="decimal" aria-label="${label} (${unit === '°' ? 'degrees' : 'metres'})"><i>${unit}</i></label>`;
      el.innerHTML = `<div class="pc-pre" role="dialog" aria-label="Preview camera"><h2>Preview camera</h2>
      <p>This screen shows the room from one fixed spot, with the stories, the circles and everyone in a headset as the headsets see them: for a TV or a projector, for the people watching.</p>
      <p>Place it on the room map, from a headset's menu (Place the preview camera), or here with the mouse and keys.</p>
      <p class="pc-why" hidden></p><p class="pc-err" hidden></p>
      <button class="pc-go" type="button" data-pc="go">Start the preview camera</button><button type="button" data-pc="close">Not now</button></div>
      <div class="pc-live"><div class="pc-bar"><p class="pc-status"></p><div class="pc-btns">
        <button type="button" data-pc="follow" aria-expanded="false">Follow: what it looks at</button>
        <button type="button" data-pc="panels">Panels: shown</button><button type="button" data-pc="people">People: shown</button>
        <button type="button" data-pc="labels" title="The small labels inside the scenes and people's name tags, on this screen only">Labels: shown</button>
        <button type="button" data-pc="cards" title="The cards over the circles, on this screen only">Cards: shown</button>
        <button type="button" data-pc="sound">Sound: on</button><button type="button" data-pc="subs">Subtitles: off</button>
        <button type="button" data-pc="full">Full screen</button><button type="button" data-pc="stop">Stop</button></div>
        <div class="pc-list" hidden></div>
        <div class="pc-nums">${num('x', 'x', 'm', '0.01')}${num('y', 'y', 'm', '0.01')}${num('z', 'z', 'm', '0.01')}${num('aim', 'Aim', '°', '0.1')}${num('tilt', 'Tilt', '°', '0.1')}${num('fov', 'Field of view', '°', '0.1')}<button type="button" data-pc="level">Level</button>
          <button type="button" data-pc="speed" title="How fast the keys and the mouse move it (Shift: a quarter)">Speed: normal</button><button type="button" data-pc="keys" title="Smooth: it moves while a key is held. Steps: a step a press">Keys: smooth</button><button type="button" data-pc="mouse" title="Catch on click: a click on the picture takes the mouse to look around (Esc lets it go). Drag only: never">Mouse: catch on click</button></div>
        <p class="pc-mouse"></p>
        <p class="pc-help"></p></div>
        <p class="pc-lock">Mouse caught: Esc lets it go</p>
        <p class="pc-sub" hidden></p></div>`;
      document.body.appendChild(el);
      PC.el = el;
      quiet(() => {
        el.addEventListener('click', pcClick);
        el.addEventListener('change', ev => { if (ev.target.dataset && ev.target.dataset.pn) pcTyped(); });
        el.addEventListener('pointerdown', pcDown);
        el.addEventListener('pointermove', pcMove);
        el.addEventListener('pointerup', pcUp);
        el.addEventListener('pointercancel', pcUp);
        el.addEventListener('wheel', pcWheel, { passive: false });
        document.addEventListener('fullscreenchange', () => pcRender());
      });
      return el;
    }
    function pcClick(ev) {
      PC.seenAt = performance.now();
      const b = ev.target.closest && ev.target.closest('[data-pc]');
      if (!b || b.disabled || !PC.el.contains(b)) return;
      const i = b.dataset.pc.indexOf(':'), act = i < 0 ? b.dataset.pc : b.dataset.pc.slice(0, i), arg = i < 0 ? '' : b.dataset.pc.slice(i + 1);
      if (act === 'go') { pcStart('button'); return; }
      if (act === 'close') { PC.phase = 'off'; PC.link = false; pcShow(); return; }
      if (act === 'follow') PC.list = !PC.list;
      else if (act === 'auto') { PC.auto = true; PC.list = false; if (C.who) whoStop('preview camera'); pcAuto(true); }
      else if (act === 'who') { if (followPerson(arg)) { PC.auto = false; PC.list = false; } }
      else if (act === 'st') { if (C.stById.has(arg)) { PC.auto = false; choose(arg, 'follow'); PC.list = false; } }
      else if (act === 'none') { PC.auto = false; unfollow(); PC.list = false; }
      else if (act === 'panels') CAM.panels = !CAM.panels;
      else if (act === 'people') CAM.people = !CAM.people;
      else if (act === 'labels' || act === 'cards') { PC.opt[act] = !PC.opt[act]; pcOptPut(); }
      else if (act === 'speed') { PC.opt.speed = PC_SPEEDS[(PC_SPEEDS.indexOf(PC.opt.speed) + 1) % PC_SPEEDS.length]; pcOptPut(); }
      else if (act === 'keys') { pcHalt('keys'); PC.opt.keys = PC.opt.keys === 'smooth' ? 'steps' : 'smooth'; pcOptPut(); }
      else if (act === 'mouse') { PC.opt.mouse = PC.opt.mouse === 'catch' ? 'drag' : 'catch'; pcOptPut(); if (PC.opt.mouse === 'drag') pcUnlock(); }
      else if (act === 'sound') HOST.audio.mute(!HOST.audio.muted);
      else if (act === 'subs') CAM.subs = !CAM.subs;
      else if (act === 'level') pcLevel();
      else if (act === 'full') pcFull();
      else if (act === 'stop') { pcStop('button'); return; }
      log('preview camera', { act, arg });
      pcRender();
    }
    function pcFollowing() {
      if (PC.auto) { const L = C.stById.get(C.follow); return 'Follow: what it looks at' + (L ? ' (' + stTitle(L) + ')' : ''); }
      return camFollowing();
    }
    function pcRender() {
      const el = PC.el;
      if (!el || el.hidden) return;
      const q = s => el.querySelector(s), text = (s, v) => { const n = q(s); if (n && n.textContent !== v) n.textContent = v; };
      const show = (s, on) => { const n = q(s); if (n && n.hidden === !!on) n.hidden = !on; }, pressed = (s, on) => { const n = q(s); if (n && n.getAttribute('aria-pressed') !== String(on)) n.setAttribute('aria-pressed', String(on)); };
      el.classList.toggle('live', CAM.pc); el.classList.toggle('pre', !CAM.pc);
      if (!CAM.pc) {   // its own page: Start the preview camera
        const why = IS_HEADSET ? 'The preview camera is for a computer\'s screen: in a headset, the room is all around you already.' :
          DEV !== 'screen' ? 'The preview camera is for a computer\'s screen: on a phone, Camera mode films the room through its camera.' :
            !C.code ? 'Joining the room...' : C.local ? 'This room is on this device only: the preview camera needs a room the headsets are in.' : '';
        text('.pc-why', why); show('.pc-why', !!why);
        text('.pc-err', PC.err); show('.pc-err', !!PC.err);
        const go = q('.pc-go');
        go.hidden = DEV !== 'screen';
        go.disabled = !pcOffered() || PC.phase === 'starting' || !!HOST.session;
        text('.pc-go', PC.phase === 'starting' ? 'Starting the preview camera...' : 'Start the preview camera');
        return;
      }
      el.classList.toggle('idle', PC.idle); el.classList.toggle('locked', PC.lock);
      document.body.classList.toggle('pcam-idle', PC.idle);   // (the pointer hidden over the picture too)
      const P = pcamNow(), a = pcamAngles(P.q), K = pcamVal(), m = K && member(K.by), mu0 = !!(HOST.audio && HOST.audio.muted);
      text('.pc-status', PC.def ? 'Not placed yet: drag the picture, use the keys or type its numbers (or place it on the room map, or from a headset\'s menu).'
        : 'Placed' + (K && K.by === C.id ? ' here' : m ? ' by ' + (m.name || 'someone') : '') + (PC.edit ? ' (moving)' : '') + '.' +
        (!mu0 && HOST.audio && HOST.audio.running && !HOST.audio.running() ? ' Sound starts at a click or a key.' : ''));
      text('[data-pc="follow"]', pcFollowing()); q('[data-pc="follow"]').setAttribute('aria-expanded', String(PC.list));
      text('[data-pc="panels"]', CAM.panels ? 'Panels: shown' : 'Panels: hidden'); pressed('[data-pc="panels"]', CAM.panels);
      text('[data-pc="people"]', CAM.people ? 'People: shown' : 'People: hidden'); pressed('[data-pc="people"]', CAM.people);
      text('[data-pc="labels"]', PC.opt.labels ? 'Labels: shown' : 'Labels: hidden'); pressed('[data-pc="labels"]', PC.opt.labels);
      text('[data-pc="cards"]', PC.opt.cards ? 'Cards: shown' : 'Cards: hidden'); pressed('[data-pc="cards"]', PC.opt.cards);
      text('[data-pc="speed"]', 'Speed: ' + PC.opt.speed); text('[data-pc="keys"]', 'Keys: ' + PC.opt.keys); text('[data-pc="mouse"]', PC.opt.mouse === 'catch' ? 'Mouse: catch on click' : 'Mouse: drag only');
      text('.pc-mouse', PC.opt.mouse === 'drag' ? 'Drag the picture to turn and tilt it (Mouse: drag only).' : PC.lockNo ? 'Drag the picture to turn and tilt it (the mouse could not be caught here; a click tries again).' : 'Click the picture to look with the mouse; Esc lets the mouse go. Or drag the picture to turn and tilt it.');
      text('.pc-help', 'Measured from spot A on the floor: x along the line from spot A towards spot B, z to the right of that line, y up. Aim 0 looks from spot A towards spot B and grows to the right; tilt looks up. ' +
        (PC.opt.keys === 'smooth' ? 'Hold W, A, S and D (or the arrows) to move along the floor, Q and E (or Page Down and Page Up) to go down and up, J and L to turn, I and K to tilt; Shift for slow. '
          : 'Each press moves it a step: W, A, S and D (or the arrows) along the floor, Q and E (or Page Down and Page Up) down and up, J and L turn, I and K tilt; Shift for fine steps. ') +
        'The + and − keys or the wheel zoom in and out; R levels it.');
      const mu = !!(HOST.audio && HOST.audio.muted);
      text('[data-pc="sound"]', mu ? 'Sound: off' : 'Sound: on'); pressed('[data-pc="sound"]', !mu);
      text('[data-pc="subs"]', CAM.subs ? 'Subtitles: on' : 'Subtitles: off'); pressed('[data-pc="subs"]', CAM.subs);
      text('[data-pc="full"]', document.fullscreenElement ? 'Leave full screen' : 'Full screen');
      for (const [k, v] of [['x', P.p[0].toFixed(3)], ['y', P.p[1].toFixed(3)], ['z', P.p[2].toFixed(3)], ['aim', (a.aim / DEG).toFixed(1)], ['tilt', (a.tilt / DEG).toFixed(1)], ['fov', P.fov.toFixed(1)]]) {
        const n = q(`[data-pn="${k}"]`);
        if (n && document.activeElement !== n && n.value !== v) n.value = v;
      }
      const lv = q('[data-pc="level"]'), tilted = Math.abs(a.roll) >= 0.05 * DEG;
      lv.disabled = !tilted; text('[data-pc="level"]', tilted ? `Level (roll ${(a.roll / DEG).toFixed(1)}°)` : 'Level');
      // whom to follow: what it looks at, a person in a headset (as a page follows them), a circle (not the lobby), or nobody
      const ppl = C.members.filter(m => m.id !== C.id && (m.kind === 'ar' || m.kind === 'vr')), sts = C.st.filter(s => s.kind !== LOBBY_ST);
      const lsig = PC.list ? [PC.auto, C.who, C.follow, ppl.map(m => m.id + m.name + m.color), sts.map(s => s.id + s.story)].join('|') : '';
      const ls = q('.pc-list');
      if (ls.dataset.sig !== lsig) {
        ls.dataset.sig = lsig;
        ls.innerHTML = !PC.list ? '' : `<button type="button" data-pc="auto" aria-pressed="${PC.auto}">What it looks at</button><p>A person in a headset: the camera shows whichever circle they are at.</p>` +
          (ppl.length ? ppl.map(m => `<button type="button" data-pc="who:${esc(m.id)}" aria-pressed="${!PC.auto && C.who === m.id}"><i style="background:${esc(m.color || '#888')}"></i>${esc(m.name || 'Someone')}</button>`).join('') : '<span>Nobody in a headset yet.</span>') +
          '<p>Or a circle:</p>' + sts.map(s => `<button type="button" data-pc="st:${esc(s.id)}" aria-pressed="${!PC.auto && !C.who && C.follow === s.id}"><i style="background:${esc(meta(lookKey(s)).col)}"></i>${esc(stTitle(s))}</button>`).join('') +
          `<button type="button" data-pc="none" aria-pressed="${!PC.auto && !C.who && !C.follow}">Nobody</button>`;
      }
      show('.pc-list', PC.list);
      const sub = CAM.subs && !away() ? captionNow(performance.now())[0] : '';
      text('.pc-sub', sub); show('.pc-sub', !!sub);
    }
    // for tests: where it stands, and the three.js camera of its last frame (its pose in the room, and its field of view)
    function pcState() {
      const L = liveSt(), K = pcamVal(), P = CAM.pc ? pcamNow() : K || pcamDefault();   // (not running: the room's place, else where it would start)
      let cam = null;
      try {
        const xr = HOST.renderer && HOST.renderer.xr, s = PC.sess;
        if (CAM.pc && xr && xr.isPresenting && s) {
          const c = xr.getCamera(new THREE.PerspectiveCamera(60, 1, s.renderState.depthNear, s.renderState.depthFar)).cameras[0];
          if (c) { c.matrix.decompose(_pcp, _pcq, _pcs); cam = { p: _pcp.toArray(), q: _pcq.toArray(), fov: 2 * Math.atan(1 / c.projectionMatrix.elements[5]) / DEG, vp: c.viewport ? [c.viewport.z, c.viewport.w] : null }; }
        }
      } catch (e) { cam = { err: e.message }; }
      const cv = HOST.renderer && HOST.renderer.domElement;
      return { on: CAM.pc, want: PC.want, phase: PC.phase, offered: pcOffered(), link: PC.link, err: PC.err, patched: !!PC.patch, pose: P && { p: P.p.slice(), q: P.q.slice(), fov: P.fov }, def: CAM.pc ? PC.def : !K,
        key: K, edit: PC.edit, idle: PC.idle, list: PC.list, auto: PC.auto, follow: C.who ? 'person:' + C.who : C.follow ? 'station:' + C.follow : '', station: C.live, story: L ? L.story : '',
        angles: P && (A => ({ aim: A.aim / DEG, tilt: A.tilt / DEG, roll: A.roll / DEG }))(pcamAngles(P.q)), cam, canvas: cv ? [cv.width, cv.height] : null, src: R.src, aligned: R.aligned, quiet: [...CAM.sent],
        moving: !!PC.mo, held: [...PC.held.keys()], speed: PC.mo ? PC.mo.v.slice() : null, lock: PC.lock, lockNo: PC.lockNo, opt: Object.assign({}, PC.opt),
        labels: HOST.xr.labels(), tags: tagMode(), cards: stCardMode() };
    }
    const PC_CSS = `
#pcam { position: fixed; inset: 0; z-index: 90; font: 14px/1.35 B612, "Segoe UI", "Helvetica Neue", Arial, sans-serif; color: #e7eef8; }
#pcam[hidden] { display: none !important; }
#pcam.pre { background: rgba(4, 10, 20, 0.95); display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto; }
#pcam.live { background: transparent; cursor: grab; touch-action: none; user-select: none; }
#pcam.live.idle { cursor: none; }
#pcam.live .pc-pre, #pcam.pre .pc-live { display: none; }
#pcam .pc-pre { max-width: 460px; text-align: center; }
#pcam .pc-pre h2 { font-size: 22px; margin: 0 0 12px; }
#pcam .pc-pre p { color: #a9b8cc; margin: 0 0 10px; }
#pcam .pc-pre .pc-why { color: #e7eef8; }
#pcam .pc-err { color: #ffb43b; }
#pcam button { font: inherit; font-size: 13px; color: #e7eef8; background: rgba(149, 166, 189, 0.2); border: 1px solid rgba(149, 166, 189, 0.4); border-radius: 8px; padding: 6px 10px; min-height: 32px; cursor: pointer; }
#pcam button[aria-pressed="true"] { border-color: #46d9ff; background: rgba(70, 217, 255, 0.22); }
#pcam .pc-go { display: block; width: 100%; font-size: 20px; padding: 16px; margin: 18px 0 10px; background: #46d9ff; color: #04131c; font-weight: 700; border-color: #46d9ff; }
#pcam button:disabled { opacity: 0.45; cursor: default; }
#pcam .pc-bar { position: absolute; left: 12px; top: 12px; max-width: min(780px, calc(100% - 24px)); max-height: calc(100% - 24px); overflow-y: auto; background: rgba(4, 10, 20, 0.82); border-radius: 12px; padding: 10px 12px; cursor: default; user-select: text; }
#pcam.idle .pc-bar { display: none; }
#pcam .pc-bar > p { margin: 0 0 8px; font-size: 13px; }
#pcam .pc-btns, #pcam .pc-nums, #pcam .pc-list { display: flex; flex-wrap: wrap; gap: 6px; }
#pcam .pc-list { margin-top: 8px; max-height: 40vh; overflow-y: auto; }
#pcam .pc-list p { flex-basis: 100%; margin: 4px 0 0; color: #a9b8cc; font-size: 12px; }
#pcam .pc-list span { color: #a9b8cc; font-size: 12px; }
#pcam .pc-list i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }
#pcam .pc-nums { margin-top: 8px; align-items: center; }
#pcam .pc-nums label { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: #a9b8cc; }
#pcam .pc-nums input { width: 78px; font: inherit; font-size: 13px; color: #e7eef8; background: rgba(4, 10, 20, 0.9); border: 1px solid rgba(149, 166, 189, 0.4); border-radius: 6px; padding: 4px 6px; }
#pcam .pc-nums i { font-style: normal; }
#pcam .pc-help { margin: 8px 0 0; color: #a9b8cc; font-size: 12px; }
#pcam .pc-bar > p.pc-mouse { margin: 8px 0 0; }
#pcam.locked .pc-bar { display: none; }
#pcam .pc-lock { display: none; position: absolute; left: 50%; top: 12px; transform: translateX(-50%); margin: 0; white-space: nowrap; background: rgba(4, 10, 20, 0.82); border-radius: 999px; padding: 6px 14px; font-size: 13px; pointer-events: none; }
#pcam.live.locked:not(.idle) .pc-lock { display: block; }
#pcam .pc-sub { position: absolute; left: 16px; right: 16px; bottom: 16px; max-width: 900px; margin: 0 auto; text-align: center; background: rgba(4, 10, 20, 0.78); border-radius: 10px; padding: 6px 12px; font-size: clamp(16px, 2.2vmin + 10px, 30px); line-height: 1.3; pointer-events: none; }
body.pcam > :not(#gl):not(#pcam) { display: none !important; }
body.pcam #gl { width: 100vw !important; height: 100vh !important; }
body.pcam-idle #gl, body.pcam-idle #pcam { cursor: none !important; }
@media (max-width: 640px) { #pcam .pc-help { display: none; } }
`;

    // a headset places the preview camera (the menu's Place the preview camera): the next trigger press away from the menu
    // takes the controller's tip and the way its ray points, in room coordinates, level (pcamTake); that press is the
    // shell's, never the story's (tipMode). While placing, and while the menu is open, the camera shows as a small marker with
    // the outline of its view (pcamMark: opaque lines, over everything), where a press would put it while placing
    function pcamPlace(on) {
      on = !!on;
      if (on && (!C.code || !R.session || CAM.on || !R.aligned || R.calib || CK.arm || (AD.on && AD.on.step !== 'replace'))) {
        notice('Not now', !R.aligned ? 'Line up with the room first: the camera\'s place is in the room\'s coordinates.' : 'Finish what the trigger is doing first.', 4000);
        return false;
      }
      if (PCP.on === on) return on;
      PCP.on = on; PCP.at = performance.now();
      log('preview camera placing', { on });
      if (on) notice('Place the preview camera', 'Hold a controller where the screen\'s camera should be, aim it where it should look, and pull the trigger.', 0);
      else NOTE.until = 0;
      changed();
      return on;
    }
    function pcamTake(i) {
      const h = C.rays.get(i);
      if (!PCP.on || !h) return;
      // (the room lost meanwhile: placing ends, else every trigger press stays the shell's while the menu row is greyed)
      if (!R.aligned) { PCP.on = false; notice('Not placed', 'Line up with the room first: the camera\'s place is in the room\'s coordinates.', 4000); changed(); return; }
      const K = pcamVal(), P = pcamFrom(steady(h).applyMatrix4(R.mi), h.d.clone().transformDirection(R.mi).normalize(), K ? K.fov : PCAM.fov);
      PCP.on = false; NOTE.until = 0;
      if (pcamWrite(P, 'headset')) { sfx('place', h.o); notice('Preview camera placed', 'The screen now shows the room from where the controller was, looking along its ray.', 4000); }
      changed();
    }
    // where a press would put it now (the first controller pointing), or null
    function pcamAimed() {
      for (const h of C.rays.values()) {
        if (C.frameN - h.n > 2) continue;
        const K = pcamVal();
        return pcamFrom(h.o.clone().applyMatrix4(R.mi), h.d.clone().transformDirection(R.mi).normalize(), K ? K.fov : PCAM.fov);
      }
      return null;
    }
    // the marker: a small camera (behind its eye) and the outline of its view 60 cm out (16:9), with a little roof on its top
    // edge (which way is up)
    function pcamGeom(fov) {
      const D = 0.6, hh = D * Math.tan(fov * DEG / 2), hw = hh * 16 / 9, P = [], seg = (a, b) => P.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      const F = [[-hw, -hh, -D], [hw, -hh, -D], [hw, hh, -D], [-hw, hh, -D]];
      for (let k = 0; k < 4; k++) { seg([0, 0, 0], F[k]); seg(F[k], F[(k + 1) % 4]); }
      seg([-hw * 0.4, hh, -D], [0, hh * 1.3, -D]); seg([0, hh * 1.3, -D], [hw * 0.4, hh, -D]);
      const V = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(v => [v[0] * 0.07, v[1] * 0.045, v[2] * 0.1]);
      for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) seg(V[a], V[b]);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      return g;
    }
    function pcamMark() {
      const G = OV.pcam;
      if (!G) return;
      const on = !!(R.session && !CAM.on && OV.room.visible && R.aligned && (PCP.on || PNL.open));
      const P = !on ? null : (PCP.on && pcamAimed()) || pcamVal();
      G.visible = !!P;
      if (!P) return;
      if (G.userData.fov !== P.fov) { G.geometry.dispose(); G.geometry = pcamGeom(P.fov); G.userData.fov = P.fov; }
      G.position.fromArray(P.p); G.quaternion.fromArray(P.q);
    }
    // the room map (every page's): the camera and its view's wedge (16:9), its place dragged to move it along the floor, the
    // handle at the wedge's middle dragged to aim it; one write when let go. Dim while not placed (the default)
    function pcamMap() {
      const D = MAP.drag;
      if (D && D.pc && D.pose) return Object.assign({ def: false }, D.pose);
      const K = CAM.pc ? pcamNow() : pcamVal();
      return K ? Object.assign({ def: CAM.pc ? PC.def : false }, K) : Object.assign({ def: true }, pcamDefault());
    }
    function pcamDraw(ctx, X, Y, sc) {
      const M = pcamMap();
      MAP.pc = null;
      if (!M || !C.code) return;
      const a = pcamAngles(M.q).aim, half = Math.atan(Math.tan(M.fov * DEG / 2) * 16 / 9), px = X(M.p[0]), py = Y(M.p[2]);
      const L = Math.max(34, Math.min(90, 2.5 * sc)), hx = px + Math.cos(a) * L * 0.75, hy = py + Math.sin(a) * L * 0.75;
      ctx.save();
      ctx.globalAlpha = M.def ? 0.5 : 1;
      ctx.fillStyle = 'rgba(70,217,255,0.12)'; ctx.strokeStyle = '#46d9ff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.arc(px, py, L, a - half, a + half); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2f6fc'; ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#46d9ff'; ctx.fillText(M.def ? 'Preview camera (not placed)' : 'Preview camera', px + 12, py + 14);
      ctx.translate(px, py); ctx.rotate(a);
      ctx.fillRect(-8, -5, 12, 10); ctx.beginPath(); ctx.moveTo(4, -2.5); ctx.lineTo(9, -6); ctx.lineTo(9, 6); ctx.lineTo(4, 2.5); ctx.closePath(); ctx.fill();
      ctx.restore();
      MAP.pc = { x: px, y: py, hx, hy };
    }
    return Object.freeze({ camDraw, camOffered, camOverlaid, camQuiet, camRender, camSession, camShow, camStart, camState, camStep, pcOffered, pcRender, pcResume, pcShow, pcShown, pcStart, pcState, pcStep, pcStop, pcamAngles, pcamDraw, pcamLine, pcamMap, pcamMark, pcamPlace, pcamQ, pcamTake, pcamVal, pcamWrite });
  })();
  const { camDraw, camOffered, camOverlaid, camQuiet, camRender, camSession, camShow, camStart, camState, camStep, pcOffered, pcRender, pcResume, pcShow, pcShown, pcStart, pcState, pcStep, pcStop, pcamAngles, pcamDraw, pcamLine, pcamMap, pcamMark, pcamPlace, pcamQ, pcamTake, pcamVal, pcamWrite } = CAMERA;

