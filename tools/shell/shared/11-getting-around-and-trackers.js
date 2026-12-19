  // ------------------------------------------------------ getting around --
  // The welcome (v124; the owner, 8 November 2026: "a little popup toast at the beginning after alignment that tells people
  // to click the rooms to enter in case its in click to enter mode and to move to them if its in that mode, also quickly
  // explain the controllers, the button for clicking and the button for grabbing"): once a session in a headset, a small
  // panel in front of you (its own sheet, not a notice: placed as notices are, a little larger and a little higher, drawn
  // over everything) for WEL.ms, closing early when the menu opens (or the circles' question, the check by eye or a
  // calibration comes). It says how to go into the circles (in a room with circles, by the room's setting: asked first,
  // point and press; walked into, walk in; the room's arc, a card in front of you) and what the buttons do (the trigger
  // clicks, the grip grabs, a stick's click opens the menu; with tracked hands a pinch clicks and two of the left hand open
  // the menu: a hand grabs nothing, the shell and the stories take the grip from squeeze events only). In a shared room
  // it waits until this headset is lined up (lineUp: 'ok', or 'away' or 'alone' where nothing lines up) and nothing else
  // is in front of it: not while the startup flow is to come or shows (the room setup guide, the check by eye), nor while
  // calibrating, checking or re-aligning, nor over the circles' question, the once-per-room question or the menu; outside
  // a room WEL.wait into the session. It took the place of the notice The menu (v103), whose words it says; with it off
  // (tests: HOST.collab.autoWelcome(false), or localStorage collabAutoWelcome = off before the page loads, as
  // collabAutoAll) that notice shows as before. Never in camera mode (HOST.collab.cameraMode, where a version has it)
  const WEL = { s: null, t0: 0, at: 0, until: 0, done: false, placed: false, text: '', mode: '', hands: false, ms: 14000, wait: 2500, late: 30000,
    auto: get('collabAutoWelcome') !== 'off' };
  const camMode = () => !!(HOST.collab && HOST.collab.cameraMode && HOST.collab.cameraMode());
  // what it says now: { mode ('ask', 'walk', 'arc', or '' with no circles or no room), hands, go (the circles' line),
  // keys: [[what, its colour, what it does], ...] }
  function welWords() {
    const hands = !!HAND.hand, phone = phAR(), cs = C.code && C.welcomed ? C.st.filter(s => !(s.kind === ALL && s.arc)) : [];
    let mode = '', go = '';
    if (cs.length) {
      mode = circlesMode();
      go = mode === 'walk' ? 'Walk into a circle to go in.' : mode === 'mixed' ? (phone ? 'Walk into a circle, or tap the card or icon of one that asks, to go in.' : 'Walk into a circle, or point at the card or icon of one that asks and ' + (hands ? 'pinch' : 'press') + ', to go in.') : phone ? 'Tap a circle\'s card or icon to go in.' : hands ? 'Point at a circle\'s card or icon and pinch to go in.' : 'Point at a circle\'s card or icon and press the trigger to go in.';
    } else if (C.code && C.welcomed && arcSt()) {
      mode = 'arc';
      go = phone ? 'Tap a story\'s card in front of you to start it.' : hands ? 'Point at a story\'s card in front of you and pinch to start it.' : 'Point at a story\'s card in front of you and press the trigger to start it.';
    }
    // (a phone's AR session, v125: a tap points and presses; the menu is its round button, or two taps without its overlay)
    const keys = phone ? [['Tap', CYAN, ': point at a thing and press it.'], camOverlaid() ? ['The round button, top right', AMBER, ': the menu.'] : ['Tap twice on nothing', AMBER, ': the menu.']]
      : hands ? [['Pinch', CYAN, ': click.'], ['Pinch twice with your left hand', AMBER, ': the menu.']]
        : [['Trigger', CYAN, ' (index finger): click.'], ['Grip', AMBER, ' (middle finger): grab and move things.'], ['Click a stick', INK, ': the menu.']];
    return { mode, hands, phone, go, keys };
  }
  const welShown = () => !!(WEL.until && performance.now() < WEL.until);
  // nothing else in front of you now, and (in a room) lined up
  function welCan(t) {
    if (!R.session || !HD.ok || !OV.root || !OV.root.visible || camMode()) return false;
    if (t - WEL.t0 < WEL.wait || PNL.open || ASK.id || PNL.kp) return false;
    if (!C.code) return true;
    if (!C.welcomed || askHere() || R.calib || tipMode() || R.again) return false;
    // (WEL.late into the session it shows even when not lined up, or with the startup flow still waiting, between them:
    // a headset that cannot line up is otherwise never told how to open the menu; the review of v124)
    const late = t - WEL.t0 > WEL.late;
    if (!late && !/^(ok|away|alone)$/.test(lineUp().k)) return false;
    if (!late && GD.auto && guideOn() && (!GD.fl || GD.due)) return false;   // (the startup flow comes first: the guide, the check by eye)
    if (eyeShown() || staffShown() || (!late && GD.auto && (EYEQ.ask || EYEQ.due))) return false;
    return true;
  }
  function welClose(why) {
    if (!WEL.until) return;
    WEL.until = 0; WEL.placed = false;
    log('welcome closed', { why });
  }
  function welStep(t) {
    if (WEL.s !== R.session) { welClose('session'); Object.assign(WEL, { s: R.session, t0: t, at: 0, done: false, text: '', mode: '', hands: false }); }
    if (!R.session) return;
    if (welShown()) {
      const why = PNL.open ? 'menu' : ASK.id ? 'ask' : eyeShown() || staffShown() ? 'eye' : tipMode() ? 'calibrating' : camMode() ? 'camera' : !WEL.auto ? 'off' : '';
      if (why) welClose(why);
      return;
    }
    if (WEL.until) welClose('time');
    if (WEL.done || !WEL.auto || !welCan(t)) return;
    WEL.done = true; WEL.at = t; WEL.until = t + WEL.ms; WEL.placed = false;
    const W = welWords();
    WEL.mode = W.mode; WEL.hands = W.hands; WEL.phone = W.phone;
    WEL.text = ['Getting around', W.go, ...W.keys.map(k => k[0] + k[2])].filter(Boolean).join(' ');
    log('welcome', { mode: W.mode, hands: W.hands });
  }
  function drawWelcome() {
    const S = OV.wel, show = welShown() && HD.ok;
    if (!show) { S.mesh.visible = false; return; }
    const W = welWords(), left = Math.max(1, Math.ceil((WEL.until - performance.now()) / 1000));
    WEL.mode = W.mode; WEL.hands = W.hands; WEL.phone = W.phone;
    WEL.text = ['Getting around', W.go, ...W.keys.map(k => k[0] + k[2])].filter(Boolean).join(' ');
    const sig = WEL.text + '|' + left;
    if (sig !== S.sig) {
      S.sig = sig;
      const ctx = S.ctx, w = S.w, tw = W.hands || W.phone ? w - 60 : w - 250;   // (the text beside the drawn controller; none on a phone)
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      rr(ctx, 3, 3, w - 6, S.h - 6, 24); ctx.fillStyle = 'rgba(8,15,28,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CYAN; ctx.stroke();
      ctx.font = FONT(38, 700); ctx.fillStyle = INK; ctx.fillText('Getting around', 30, 26);
      let y = 80;
      if (W.go) { ctx.font = FONT(25); ctx.fillStyle = INK; y += wrapText(ctx, W.go, 30, y, tw, 32, 2) + 12; }
      for (const [k, col, rest] of W.keys) {
        ctx.font = FONT(24, 700); ctx.fillStyle = col; ctx.fillText(k, 30, y);
        const kw = ctx.measureText(k).width;
        // (a line too long beside the drawing is drawn smaller, down to 19 px, before anything is cut: the review of v124)
        let fs = 24; ctx.font = FONT(fs); while (fs > 19 && ctx.measureText(rest).width > tw - kw) ctx.font = FONT(--fs);
        ctx.fillStyle = MUTED; ctx.fillText(fit(ctx, rest, Math.max(40, tw - kw)), 30 + kw, y);
        y += 36;
      }
      ctx.font = FONT(19); ctx.fillStyle = FAINT; ctx.fillText('Closes by itself in ' + left + ' s, or press it', 30, S.h - 42);
      if (!W.hands && !W.phone) welController(ctx, w - 105, 190);
      S.tex.needsUpdate = true;
    }
    // a metre ahead and a little below eye level, turned to you, eased as the notices are (above where they show)
    _v.set(0, -0.02, -1.05).applyQuaternion(HD.q).add(HD.p);
    if (!WEL.placed) { S.mesh.position.copy(_v); WEL.placed = true; if (!hushOn()) sfx('notice', _v.clone()); } else S.mesh.position.lerp(_v, 0.08);   // (v329: no chime in a room whose join sounds are off)
    S.mesh.lookAt(HD.p);
    S.mesh.visible = true;
  }
  // a controller from the side, its trigger (cyan) and its grip (amber) marked in the colours of their words beside it
  function welController(ctx, cx, cy) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.38);
    ctx.lineWidth = 7; ctx.strokeStyle = MUTED; ctx.beginPath(); ctx.ellipse(0, -62, 54, 30, 0, 0, Math.PI * 2); ctx.stroke();   // (its ring)
    rr(ctx, -27, -46, 54, 128, 26); ctx.fillStyle = '#2a3548'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = MUTED; ctx.stroke();   // (its handle)
    rr(ctx, -44, -34, 20, 46, 9); ctx.fillStyle = CYAN; ctx.fill();   // (the trigger, under the index finger)
    rr(ctx, 6, 8, 18, 58, 8); ctx.fillStyle = AMBER; ctx.fill();   // (the grip, under the middle finger)
    ctx.restore();
  }

  // ------------------------------------------------------ what is new --
  // Developer mode (v125; the owner, 8 November 2026: "A box at the beginning of a session that tells me the most recent
  // changes and what i should test, optionally enabled when in 'developer mode' a switch in the menu"; HOST.dev in
  // index.html: this device's own, off by default): at the start of every headset session, until Got it for this release
  // on this headset, the menu opens by itself at What is new (newsPage, a page of the Debug tab in place of its content, as
  // the room setup guide is of Circles), with the release's lists from whatsnew.json, Got it and Later. It comes last of
  // what a session shows by itself: after the startup flow (the room setup guide, the check by eye) and after the welcome
  // (Getting around: once it has shown and gone; with it off, as in tests, a moment into the session), never over the
  // menu (it waits until it is closed), the questions, a calibration or a check, never in camera mode. Got it or Later
  // closes the menu when this opened it; closed any other way (another tab, the menu closed) counts as Later. Opened by
  // hand (the Debug tab's What is new) it is the same page with Got it and Back. fl: 0 not yet this session, 1 on show,
  // 2 done (Got it, or seen already), 3 later
  const NEWS = { s: null, t0: 0, fl: 0, menu: false, ready: 0, gap: 800, sc: 0, scV: '', max: 0, stT: 0 };
  const devOn = () => !!(HOST.dev && HOST.dev.on && HOST.dev.on());
  const devShown = () => !!(PNL.open && PNL.tab === 'debug' && PNL.page === 'news');
  function devCan(t) {
    if (!R.session || !HD.ok || !OV.root || !OV.root.visible || CAM.on || camMode()) return false;
    if (PNL.open || PNL.kp || ASK.id || askHere() || eyeShown() || staffShown() || tipMode() || R.calib || R.again) return false;
    // never while a bench job runs (bench.js): the job closes the menu as it begins, but a job begun in the session's first
    // seconds had What is new open over its story a moment later, kept open until used: its pictures showed the menu and its
    // pretend rays pressed it (8 December 2026, tools/bench/test.mjs's datanet round). It comes once the job has ended
    if (HOST.bench && HOST.bench.hold && HOST.bench.hold()) return false;
    // after the welcome: shown and gone (with it off, a moment into the session, as it would come)
    if (WEL.auto ? !WEL.done || welShown() : t - NEWS.t0 < WEL.wait) return false;
    // after the startup flow in a shared room: not while it is to come or shows (WEL.late into the session, as the
    // welcome, it no longer waits for a flow that has not started)
    const late = t - NEWS.t0 > WEL.late;
    if (C.code && GD.auto && guideOn() && (GD.fl === 1 || GD.due || (!late && !GD.fl))) return false;
    if (C.code && GD.auto && (EYEQ.ask || EYEQ.due)) return false;
    return true;
  }
  function devStep(t) {
    if (NEWS.s !== R.session) {
      Object.assign(NEWS, { s: R.session, t0: t, fl: 0, menu: false, ready: 0 });
      if (R.session && devOn() && HOST.dev.load) HOST.dev.load(true);   // (fetched afresh as each session starts)
    }
    if (!R.session) return;
    if (NEWS.fl === 1 && !devShown()) { NEWS.fl = 3; NEWS.menu = false; log('whatsnew', { flow: 'closed' }); }   // (another tab, the menu closed: as Later)
    if (NEWS.fl || !devOn() || !devCan(t) || menuLimited()) { NEWS.ready = 0; return; }   // (never by itself over a limited menu, v214)
    if (!NEWS.ready) NEWS.ready = t;   // (a moment after the last thing before it has gone)
    if (t - NEWS.ready < NEWS.gap || HOST.dev.busy()) return;
    if (HOST.dev.seen()) { NEWS.fl = 2; log('whatsnew', { flow: 'seen' }); return; }   // (Got it for this release, on this headset)
    devOpen('auto');
  }
  // the page, by itself (why 'auto': the menu opened for it when closed) or by hand ('hand': the Debug tab's button)
  function devOpen(why) {
    const was = PNL.open, auto = why === 'auto';
    if (!PNL.open) menuOpen(true, auto ? 'news' : 'api');
    PNL.tab = 'debug'; PNL.page = 'news'; PNL.code = ''; PNL.pass = ''; PNL.home = false;
    NEWS.sc = 0; NEWS.scV = ''; if (HOST.dev && HOST.dev.reset) HOST.dev.reset();   // (always at the newest, at the top)
    PNL.used = performance.now();   // (a menu open for a while would otherwise close as unused on the next frame)
    if (auto) { NEWS.fl = 1; NEWS.menu = !was; }
    if (HOST.dev && HOST.dev.load) HOST.dev.load(!auto);   // (by hand: fetched again, past every cache)
    log('whatsnew', { why, v: HOST.dev && HOST.dev.data() ? HOST.dev.data().version : '' });
    if (OV.panel) OV.panel.sig = '';
  }
  // Got it (got: this release not again on this headset) or Later: the flow done or later for this session, the menu
  // closed when the flow opened it, else back to the Debug tab
  function devClose(got) {
    if (got && HOST.dev && (!HOST.dev.isNewest || HOST.dev.isNewest())) HOST.dev.gotIt();
    const flow = NEWS.fl === 1;
    if (flow) { NEWS.fl = got ? 2 : 3; log('whatsnew', { flow: got ? 'got it' : 'later' }); }
    if (flow && NEWS.menu) menuOpen(false, 'news'); else PNL.page = 'main';
    NEWS.menu = false;
  }

  // ------------------------------------------------------ the frame rate --
  // The frame-rate read-out (HOST.xr.fps: the menu's Frame rate row, this headset's own, off by default; never the room's):
  // low in your view and a little to the left (FPSV), fixed to the head, over the story and the subtitles and under the
  // menu and the notices, drawn again once a second: frames a second and the time between frames (the mean and the worst
  // of the last second, from the shell's own frame callback), and from the story's frame (HOST.perf in index.html: the
  // renderer's counts while the story's frame loop ran, both eyes, the shell's things in its scene with it) its triangles,
  // draw calls and how long the frame's code took
  const FPSV = { down: 22 * Math.PI / 180, left: 14 * Math.PI / 180, dist: 1 };
  const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q2 = new THREE.Quaternion();
  const fpsOn = () => !!(HOST.xr && HOST.xr.fps && HOST.xr.fps());
  // the refresh rate the session runs at (the browser's word, else the rate asked for), 0 where neither is known
  const hzState = () => (HOST.xr && HOST.xr.hzState ? HOST.xr.hzState() : null);
  const hzTarget = () => { const H = hzState(); return H ? Math.round(H.got || H.asked || 0) : 0; };
  const FPS_COL = { good: '#3ee08f', near: '#ffb43b', bad: '#ff7a59' };
  const fpsColour = (v, hz) => (!v ? MUTED : hz ? (v >= hz * 0.97 ? FPS_COL.good : v >= hz * 0.8 ? FPS_COL.near : FPS_COL.bad) : v >= 70 ? FPS_COL.good : v >= 55 ? FPS_COL.near : FPS_COL.bad);
  function drawFps() {
    const S = OV.fps, on = fpsOn() && HD.ok && !CAM.on;
    S.mesh.visible = on;
    if (!on) return;
    const st = HOST.perf && HOST.perf.stats(), fresh = !!st && performance.now() - st.at < 2500, hz = hzTarget();
    // (v136: against the session's refresh rate where the browser says it, "72 fps of 90 Hz", coloured by it: green within
    // 3 % of it, amber within 20 %, else red; a browser that does not say it as before, green from 70 fps)
    const l1 = (FPS.v ? FPS.v + ' fps' + (hz ? ' of ' + hz + ' Hz' : '') : 'Measuring') + (FPS.mean ? ` · ${FPS.mean.toFixed(1)} ms a frame, worst ${FPS.worst.toFixed(1)} ms` : '');
    const l2 = fresh ? `${Math.round(st.tri).toLocaleString('en-GB')} triangles · ${Math.round(st.calls)} draw calls · code ${st.js.toFixed(1)} ms` : 'Triangles and draw calls: waiting for the story\'s frames';
    const txt = l1 + '\n' + l2;
    if (txt !== S.text) {
      S.text = txt;
      const ctx = S.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S.w, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
      rr(ctx, 2, 2, S.w - 4, S.h - 4, 18); ctx.fillStyle = 'rgba(8,15,28,0.8)'; ctx.fill();
      ctx.font = FONT(30, 700); ctx.fillStyle = S.col = fpsColour(FPS.v, hz);
      ctx.fillText(fit(ctx, l1, S.w - 44), 22, 18);
      ctx.font = FONT(24); ctx.fillStyle = INK; ctx.fillText(fit(ctx, l2, S.w - 44), 22, 70);
      S.tex.needsUpdate = true;
    }
    _e.set(-FPSV.down, FPSV.left, 0); _q2.setFromEuler(_e);
    S.mesh.quaternion.copy(HD.q).multiply(_q2);
    S.mesh.position.set(0, 0, -FPSV.dist).applyQuaternion(S.mesh.quaternion).add(HD.p);
  }

  // ------------------------------------------- the performance run (perfrun.js, v228) --
  // Its card (one model with the page's #perfCard: HOST.perfRun.view().card { title, lines, buttons, n }), put in front of
  // you as each new card opens and turned to you (it does not follow the head), pressed by the ray or the finger as the
  // question is; and its read-out, one line low in the view, 22 degrees under the gaze and 14 to the right (the frame
  // rate's is to the left), drawn again only when its line changes, which perfrun.js does only as a segment begins
  const PERF = { n: -1, poke: { armed: true, hov: null }, down: 26 * Math.PI / 180, right: -14 * Math.PI / 180 };
  const perfView = () => HOST.perfRun.view(), benchLine = () => HOST.bench.line();   // (made once: nz() takes them each frame)
  function drawPerf() {
    const P = HOST.perfRun, V = P && P.view ? nz(perfView, null) : null, c = V && V.card, S = OV.perf, H = OV.perfHud;
    const on = !!c && !!HOST.session && HD.ok && !CAM.on;
    S.mesh.visible = on;
    if (!on) { PERF.n = -1; S.regions = []; }
    else {
      const sig = [c.n, S.hover].join('|');
      if (sig !== S.sig) {
        S.sig = sig;
        const ctx = S.ctx, W = S.w;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
        S.regions = [];
        // (the height it needs first: the title, the lines wrapped, the buttons three a row)
        ctx.font = FONT(22);
        const lines = []; for (const l of c.lines) { const ws = String(l).split(/\s+/); let cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (cur && ctx.measureText(t).width > W - 60) { lines.push(cur); cur = w; } else cur = t; } lines.push(cur); }
        const L = lines.slice(0, 16), rows = Math.ceil(c.buttons.length / 3), hh = Math.min(S.h, 92 + L.length * 30 + 20 + rows * 72 + 16);
        rr(ctx, 3, 3, W - 6, hh - 6, 24); ctx.fillStyle = 'rgba(8,15,28,0.95)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CYAN; ctx.stroke();
        ctx.font = FONT(32, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, c.title, W - 60), 30, 30);
        ctx.font = FONT(22); ctx.fillStyle = MUTED;
        L.forEach((l, k) => ctx.fillText(fit(ctx, l, W - 60), 30, 86 + k * 30));
        const y0 = 86 + L.length * 30 + 20, bw = (W - 60 - 2 * 16) / 3;
        c.buttons.forEach((b, k) => button(S, b.id, 30 + (k % 3) * (bw + 16), y0 + Math.floor(k / 3) * 72, bw, 60, b.label, () => P.press(b.id), { primary: !!b.primary, px: 23, tog: null }));
        showTop(S, hh);
        S.tex.needsUpdate = true;
      }
      if (PERF.n !== c.n && HD.ok) {
        PERF.n = c.n;
        _v.set(0, 0, -1).applyQuaternion(HD.q); _v.y = 0;
        if (_v.lengthSq() < 1e-6) _v.set(0, 0, -1);
        _v.normalize().multiplyScalar(0.85).add(HD.p); _v.y -= 0.1;
        S.mesh.position.copy(_v); S.mesh.lookAt(HD.p);
      }
    }
    const t = V && V.hud, hon = !!t && !!HOST.session && HD.ok && !CAM.on;
    H.mesh.visible = hon;
    if (!hon) return;
    if (t !== H.text) {
      H.text = t;
      const ctx = H.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, H.w, H.h); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      rr(ctx, 2, 2, H.w - 4, H.h - 4, 16); ctx.fillStyle = 'rgba(8,15,28,0.8)'; ctx.fill();
      ctx.font = FONT(24); ctx.fillStyle = INK; ctx.fillText(fit(ctx, t, H.w - 40), 20, H.h / 2 + 1);
      H.tex.needsUpdate = true;
    }
    _e.set(-PERF.down, PERF.right, 0); _q2.setFromEuler(_e);
    H.mesh.quaternion.copy(HD.q).multiply(_q2);
    H.mesh.position.set(0, 0, -1).applyQuaternion(H.mesh.quaternion).add(HD.p);
  }

  // The headset bench's line (bench.js, v232): while bench mode is on, in a headset session, one line low in the view as the
  // performance run's read-out is (its text changed only between a job's steps), so nobody puts the headset on unaware
  function drawBench() {
    const Bn = HOST.bench, H = OV.benchHud, t = Bn && Bn.line ? nz(benchLine, '') : '';
    const on = !!t && !!HOST.session && HD.ok && !CAM.on && !OV.perfHud.mesh.visible;
    H.mesh.visible = on;
    if (!on) return;
    if (t !== H.text) {
      H.text = t;
      const ctx = H.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, H.w, H.h); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      rr(ctx, 2, 2, H.w - 4, H.h - 4, 16); ctx.fillStyle = 'rgba(74,42,0,0.85)'; ctx.fill();
      ctx.font = FONT(22); ctx.fillStyle = INK; ctx.fillText(fit(ctx, t, H.w - 40), 20, H.h / 2 + 1);
      H.tex.needsUpdate = true;
    }
    _e.set(-PERF.down, PERF.right, 0); _q2.setFromEuler(_e);
    H.mesh.quaternion.copy(HD.q).multiply(_q2);
    H.mesh.position.set(0, 0, -1).applyQuaternion(H.mesh.quaternion).add(HD.p);
  }

  // ------------------------------------------- the developer notebook (notes.js, v142) --
  // While a note is recorded in a headset: a small read-out fixed to the head (a red dot, the time, the pins, which button to
  // let go of, a level bar), and each pin where it hit (a bright ball with its number on a sign, over everything, in the
  // renderer's space, as the check by eye's letters are) for 10 s after it ends, so the end picture has them
  const REC = { down: 14 * Math.PI / 180, dist: 1, pins: null, psig: '', ball: null };
  const nz = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
  function recNum(n) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'); c.fillStyle = 'rgba(8,15,28,0.9)'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#ff5a5a'; c.stroke();
    c.fillStyle = '#fff'; c.font = FONT(36, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 32, 34);
    return new THREE.CanvasTexture(cv);
  }
  function drawRec() {
    const V = HOST.notes && HOST.notes.view ? HOST.notes.view() : null;
    if (!V || !OV.root) { if (OV.rec) OV.rec.mesh.visible = false; if (REC.pins) REC.pins.visible = false; return; }
    const on = V.rec && HD.ok && !CAM.on && !!HOST.session;
    if (!OV.rec) { OV.rec = sheet(800, 120, 0.36, 52, true); OV.root.add(OV.rec.mesh); OV.rec.mesh.visible = false; OV.rec.text = ''; }
    const S = OV.rec;
    S.mesh.visible = on;
    if (on) {
      const mm = Math.floor(V.sec / 60) + ':' + String(Math.floor(V.sec % 60)).padStart(2, '0'), lv = Math.round(V.level * 12);
      const btn = V.hand === 'right' ? 'B' : V.hand === 'left' ? 'Y' : 'the button';
      // (no voice, M1: the second line says why, in amber, for as long as it lasts; the notebook's notice said it once)
      const l1 = 'Recording a note ' + mm + ' · ' + V.count + (V.count === 1 ? ' pin' : ' pins'), l2 = V.noVoice ? 'No voice: ' + V.noVoice : V.held ? 'Let go of ' + btn + ' to send it' : 'Recording';
      const txt = l1 + '\n' + l2 + '\n' + lv;
      if (txt !== S.text) {
        S.text = txt;
        const ctx = S.ctx;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S.w, S.h); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
        rr(ctx, 2, 2, S.w - 4, S.h - 4, 18); ctx.fillStyle = 'rgba(8,15,28,0.85)'; ctx.fill();
        ctx.beginPath(); ctx.arc(34, 36, 11, 0, 7); ctx.fillStyle = '#ff4d4d'; ctx.fill();
        ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.fillText(fit(ctx, l1, S.w - 100), 58, 18);
        ctx.font = FONT(24); ctx.fillStyle = V.noVoice ? AMBER : MUTED; ctx.fillText(fit(ctx, l2, S.w - 44), 22, 66);
        ctx.fillStyle = '#ffffff22'; ctx.fillRect(22, 102, S.w - 44, 6); ctx.fillStyle = lv > 9 ? '#ffb43b' : '#3ee08f'; ctx.fillRect(22, 102, (S.w - 44) * lv / 12, 6);
        S.tex.needsUpdate = true;
      }
      _e.set(-REC.down, 0, 0); _q2.setFromEuler(_e);
      S.mesh.quaternion.copy(HD.q).multiply(_q2);
      S.mesh.position.set(0, 0, -REC.dist).applyQuaternion(S.mesh.quaternion).add(HD.p);
    }
    // the pins
    const sig = V.pins.map(p => p.n + ':' + p.p.join(',')).join('|');
    if (sig !== REC.psig) {
      REC.psig = sig;
      if (!REC.pins) { REC.pins = new THREE.Group(); REC.pins.name = 'note pins'; OV.root.add(REC.pins); }
      for (const c of [...REC.pins.children]) { REC.pins.remove(c); c.traverse(o => { if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
      if (!REC.ball) REC.ball = new THREE.SphereGeometry(0.03, 12, 8);
      for (const p of V.pins) {
        const g = new THREE.Group(); g.position.set(p.p[0], p.p[1], p.p[2]);
        const ball = new THREE.Mesh(REC.ball, new THREE.MeshBasicMaterial({ color: 0xff3c3c, depthTest: false, depthWrite: false })); ball.renderOrder = 53;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: recNum(p.n), depthTest: false, depthWrite: false })); sp.scale.set(0.09, 0.09, 1); sp.position.y = 0.075; sp.renderOrder = 53;
        g.add(ball, sp); REC.pins.add(g);
      }
    }
    if (REC.pins) { REC.pins.visible = V.pins.length > 0 && !CAM.on && !!HOST.session; if (REC.pins.parent !== OV.root) OV.root.add(REC.pins); }
  }
  // what a press of controller i hit, for a pin: the shell's own thing nearest on its ray, else the story's panel, else the
  // first visible mesh of the scene; { p: [x, y, z] in the renderer's space, room: the same in room coordinates (a headset
  // lined up in a shared room), hit }
  function recHit(i) {
    const h = C.rays.get(i);
    if (!h) return null;
    const P = new THREE.Vector3().copy(h.d).multiplyScalar(2).add(h.o);   // (2 m along the ray when nothing is there)
    let hit = { kind: 'none' };
    const sh = hovOf(i);
    try {
      if (sh && sh.target) {
        const t = sh.target, k = t.kind;
        if (k === 'storypanel') hit = { kind: 'panel', panel: t.which };
        else if (k === 'panel') { const r = OV.panel.at(sh.x, sh.y); hit = { kind: 'shell', what: 'menu', id: r ? String(r.id) : '' }; }
        else if (k === 'ask' || k === 'eye' || k === 'perf') { const r = OV[k].at(sh.x, sh.y); hit = { kind: 'shell', what: k, id: r ? String(r.id) : '' }; }
        else if (k === 'station') { const s = C.stById.get(t.id); hit = { kind: 'shell', what: 'station', id: String(t.id), story: s ? String(s.story) : '' }; }
        else hit = { kind: 'shell', what: String(k), id: '' };
        if (sh.p) P.copy(sh.p);
      } else if (h.near < Infinity) {
        const ps = nz(() => HOST.cur.panels(), null);
        let which = '';
        if (ps) { RC.set(h.o, h.d); RC.far = 100; for (const k of ['main', 'foot']) { const m = ps[k] && ps[k].mesh; if (m && m.visible && RC.intersectObject(m, false).length) { which = k; break; } } }
        hit = { kind: 'panel', panel: which || 'main' };
        P.copy(h.d).multiplyScalar(h.near).add(h.o);
      } else {
        const sc = nz(() => HOST.cur.collab.scene(), null) || (!HOST.cur && typeof HOST.stage === 'function' ? nz(() => HOST.stage(), null) : null);   // (v268: the shell's Stories screen)
        if (sc) {
          RC.set(h.o, h.d); RC.far = 200;
          const meshes = [];
          sc.traverse(o => { if (o.isMesh) meshes.push(o); });   // (meshes only: a sprite wants a camera to be raycast)
          for (const x of RC.intersectObjects(meshes, false)) {
            const o = x.object;
            if (!o.isMesh || (o.material && o.material.visible === false)) continue;
            let vis = true, shared = false;
            for (let a = o; a; a = a.parent) { if (!a.visible) vis = false; if (a === OV.root) shared = true; }
            if (!vis || shared) continue;
            const path = [];
            for (let a = o; a && a !== sc && path.length < 6; a = a.parent) path.push(a.name || a.type);
            const ud = {}, u = (o.parent && o.parent !== sc ? o.parent : o).userData || {};
            for (const f of ['id', 'kind', 'key', 'name', 'item', 'set']) if (typeof u[f] === 'string' || typeof u[f] === 'number') ud[f] = u[f];
            hit = { kind: 'scene', path, ud };
            P.copy(x.point);
            break;
          }
        }
      }
    } catch (e) { /* the point stays 2 m along the ray */ }
    let room = null;
    if (C.code && R.session && R.aligned && R.m) { try { _mr.copy(R.m).invert(); const q = P.clone().applyMatrix4(_mr); room = [q.x, q.y, q.z]; } catch (e) { room = null; } }
    return { p: [P.x, P.y, P.z], room, hit };
  }
  // the room, as a note's context says it
  function noteRoom() {
    if (!C.code) return null;
    const s = C.live && C.stById.get(C.live);
    return { code: C.code, via: C.via, live: C.live || '', station: s ? { id: s.id, story: s.story, title: stTitle(s) } : null, people: C.members.length,
      lineUp: R.session ? nz(() => lineUp().text, '') : '', here: R.session ? nz(() => here(), undefined) : undefined };
  }

  // ------------------------------------------------ others' menus at your circle --
  // (MSH, MENUS) every other headset's menu shown to your live station, as the picture they sent, where it floats there (in
  // the room: its top edge's middle at their pose, smoothed as others' moves are, SMOOTH), the picture's own shape; two
  // faces back to back, so it reads the right way round from either side; in the room (depth-tested: what stands in
  // front of it hides it), drawn after the station cards set on top (49) and before the story panels set on top (50), the
  // subtitles, the read-out and your own menu (MSH.order); a tag over it with
  // the person's name by their colour; never pointable. A picture it lacks it asks for (want)
  function drawMenus() {
    const L = liveSt(), t = performance.now();
    menusExpire(t);
    for (const [id, E] of MENUS) {
      const here = !!(L && E.st === L.id && HOST.session);
      if (here && E.n < E.nWant && t - E.asked > MSH.ask) { E.asked = t; menuOut(E.st, { k: 'want', to: id }); }
      if (here && E.img && E.dec !== E.img && !E.decoding) menuDecode(E);
      const o = here && E.drawn ? menuObj(E) : E.o;
      if (!o) continue;
      o.g.visible = here && !!E.drawn;
      if (!o.g.visible) continue;
      const m = member(id) || {}, name = m.name || 'Someone', col = m.color || '#f2f6fc';
      if (o.name !== name || o.color !== col) {
        o.name = name; o.color = col;
        const ctx = o.tagCv.getContext('2d');
        ctx.clearRect(0, 0, 400, 72); rr(ctx, 2, 2, 396, 68, 14); ctx.fillStyle = 'rgba(3,8,16,0.88)'; ctx.fill();
        ctx.fillStyle = col; ctx.fillRect(2, 2, 10, 68);
        ctx.font = FONT(32, 700); ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(fit(ctx, name + '\'s menu', 360), 26, 38);
        o.tagTex.needsUpdate = true;
      }
      const S = bufAt(E.buf, MIX.menu) || E.pose, w = S.w, h = w * E.ih / E.iw;
      o.g.position.fromArray(S.p); o.g.quaternion.fromArray(S.q).normalize();   // (sent to 4 decimals: made whole again)
      for (const f of [o.front, o.back]) { f.scale.set(w, h, 1); f.position.y = -h / 2; }
      o.tag.position.y = 0.035;
    }
  }
  // a picture as it came (a data URL) into its canvas, its corners cut round as the menu's are
  function menuDecode(E) {
    const src = E.img, im = new Image();
    E.decoding = true;
    im.onload = () => {
      E.decoding = false;
      if (E.img !== src || !im.naturalWidth) return;   // (a newer one came meanwhile: that one next)
      const cv = E.cv || (E.cv = document.createElement('canvas')), W = im.naturalWidth, H = im.naturalHeight, ctx = cv.getContext('2d');
      const resized = cv.width !== W || cv.height !== H;
      if (resized) { cv.width = W; cv.height = H; }
      ctx.clearRect(0, 0, W, H); ctx.save(); rr(ctx, 0, 0, W, H, 24 * W / 720); ctx.clip(); ctx.drawImage(im, 0, 0); ctx.restore();
      E.dec = src; E.iw = W; E.ih = H; E.drawn = true;
      // (r187: a picture of another size made anew on the chip, dispose: it sends into storage of the size it was made at;
      // r128 makes the texture again at each whole upload, so it keeps its texture as before)
      if (E.o) { if (resized && THREE.COMPAT && THREE.COMPAT.rev >= 150) E.o.tex.dispose(); E.o.tex.needsUpdate = true; }
    };
    im.onerror = () => { E.decoding = false; E.dec = src; };
    im.src = src;
  }
  function menuObj(E) {
    if (E.o) return E.o;
    const tex = new THREE.CanvasTexture(E.cv), geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
    const g = new THREE.Group(), front = new THREE.Mesh(geo, mat), back = new THREE.Mesh(geo, mat);
    back.rotation.y = Math.PI;
    const tagCv = document.createElement('canvas'); tagCv.width = 400; tagCv.height = 72;
    const tagTex = new THREE.CanvasTexture(tagCv), tm = new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, depthTest: true, depthWrite: false }), tg = new THREE.PlaneGeometry(0.2, 0.036);
    const tag = new THREE.Group();
    for (const ry of [0, Math.PI]) { const f = new THREE.Mesh(tg, tm); f.rotation.y = ry; tag.add(f); }   // (over the top edge's middle, both ways round)
    g.add(front, back, tag);
    g.traverse(x => { if (x.isMesh) x.renderOrder = MSH.order; });   // (meshes only: a group's renderOrder sorts all it holds first, three.js's groupOrder)
    OV.room.add(g);
    E.o = { g, front, back, tag, tex, tagCv, tagTex, name: null, color: '' };
    return E.o;
  }

  // (the modularity and code review, plan row MR, row 11, step 2) The PC's trackers are an inner closure: their names
  // are their own, and the code outside reaches only what the table gives, through the alias line after it (from that
  // line on each is a const; tools/shell/units.json, docs/agents/shared-rooms.md "The units of shared.js")
  const TRACKERS = (() => {
    // ------------------------------------------------------------ the PC's trackers --
    // Vive trackers in the rooms (v126, tools/trackers/SPEC.md; the owner, 8 November 2026: "we go for 1 and 3 with mixamo
    // rigs for now"). SteamVR on the relay's PC sees the trackers, its Index and the Index's controllers; a small bridge
    // (tools/trackers/bridge.py) hands their poses to the relay (--trackers), which lines them up with the room from the
    // room's key trk and sends every member of a room that uses them the fx @trk 60 times a second, by the relay itself
    // (by ''): { at: the relay's ms of its newest reading, l: 'hand' (lined up by hand; '' not lined up, then once a second
    // with no trackers), t: [[id (its serial), x, y, z, qx, qy, qz, qw, vx, vy, vz, ok (1 or 0), kind ('t' a tracker, 'h' the
    // Index, 'l' and 'r' its controllers)], ...] } in room coordinates. The room's key trk = { on, m: { a, b } | null, names:
    // { <serial>: <name> }, by, at }: on, this room uses the PC's trackers; m, the two points (a tracker's raw position in
    // SteamVR's standing space) taken with a tracker lying on spot A and on spot B, the room's frame from them exactly the
    // headsets' frame from floor spots (origin the floor under spot A, x along the floor towards spot B, y up); written by
    // pages and headsets, never refused by either lock, a write keeping what it does not change. Peer-to-peer rooms and rooms
    // on this device get none.
    // @trk is the shell's own (as @menu), never a story's: each one's last TRK.keep samples by at, drawn at the relay's time
    // now less TRK.delay between the two samples round that moment (places in a line, turns by slerp), carried on by its
    // velocity for at most TRK.carry past the last; not seen for TRK.lost, ok false and its last pose kept. The page's
    // Shared dialog has a Trackers section while the relay says it has them (its /api/ping: trackers: true): this room's
    // switch, lining up by hand (GET /api/trackers/still for the tracker lying on each spot) and the trackers with their
    // names; the room map shows them as small dots. A headset draws them as small pucks with Trackers: shown (the Debug
    // tab; this headset's own). The Index on the PC lines its room up from its head as the trackers see it (trkAlign)
    const TRK = { type: '@trk', delay: 40, keep: 8, carry: 100, lost: 500, code: '', list: new Map(), l: '', at: 0, heard: 0,
      relay: { on: false, seen: 0, at: 0, asked: 0, busy: false },   // what the relay's /api/ping says: trackers: true, trackersSeen
      raw: [], rawAt: 0, rawBusy: false, rawErr: '', prev: new Map(), lit: new Map(),   // the dialog's list (GET /api/trackers, raw) and when each row last moved
      pick: '', pk: '', spot: { a: null, busy: '', note: '', bad: false },   // lining up by hand: the tracker picked, spot A taken, a question on its way ('a' or 'b'), what it says
      show: false, grp: null, pucks: new Map(),   // the headset's pucks (the Debug tab's Trackers row)
      hold: null, t: 0, tp: 0,   // (tests: the relay's time held for them, null live; the time they are drawn at, eased)
      fr: { hist: [], est: [], last: 0 } };   // the Index's frame: its head in local-floor by the relay's clock, the estimates, the newest sample used
    HOST.settings.def({ key: 'trackers', store: 'xrTrackers', def: false, kind: 'bool', on: 'shown', off: null, get: () => TRK.show, set: v => trkShow(v) });
    TRK.show = HOST.settings.load('trackers');
    const TRK_KINDS = ['t', 'h', 'l', 'r'];
    // the Index's frame from the trackers: estimates from a head held fairly still (at most speed m/s and turn rad/s, as the
    // trackers and as this page see it: a pose WebXR predicts for the display and one the bridge read a moment before differ
    // only while it moves), over the last win ms, at least n of them across span ms; followed past move m or by rad
    const TRK_FR = { win: 1000, n: 10, span: 300, speed: 0.5, turn: 0.6, move: 0.01, by: 0.5 * Math.PI / 180 };
    const _tv = new THREE.Vector3(), _tq = new THREE.Quaternion();
    const trkNow = () => (TRK.hold !== null ? TRK.hold : now());
    // the relay's time the trackers are drawn at: now less TRK.delay, eased in time so a new measure of the relay's clock
    // never jolts them (more than 250 ms off: at once)
    function trkT() {
      if (TRK.hold !== null) return TRK.hold - TRK.delay;
      const p = performance.now(), want = now() - TRK.delay, dt = p - TRK.tp;
      let t = TRK.t + dt;
      if (!TRK.tp || Math.abs(want - t) > 250) t = want;
      else t += Math.max(-dt * 0.12, Math.min(dt * 0.12, (want - t) * Math.min(1, dt / 160)));
      TRK.t = t; TRK.tp = p;
      return t;
    }
    // a room left or joined: nothing of the one before
    function trkRoom() {
      if (TRK.code === C.code) return;
      TRK.code = C.code; TRK.list.clear(); TRK.l = ''; TRK.at = 0; TRK.heard = 0; TRK.raw = []; TRK.rawErr = ''; TRK.prev.clear(); TRK.lit.clear();
      TRK.spot = { a: null, busy: '', note: '', bad: false };
      Object.assign(TRK.relay, { on: false, seen: 0, at: 0, asked: 0 });
    }
    // a @trk message (onFx: the relay's own, by '')
    function trkIn(v) {
      if (!C.code || !v || typeof v !== 'object' || !Number.isFinite(v.at)) return;
      trkRoom();
      TRK.l = v.l === 'hand' ? 'hand' : ''; TRK.at = v.at; TRK.heard = performance.now();
      const rows = Array.isArray(v.t) ? v.t.slice(0, 64) : [], fin = (a, i, j) => { for (let k = i; k < j; k++) if (!Number.isFinite(a[k])) return false; return true; };
      for (const r of rows) {
        if (!Array.isArray(r) || typeof r[0] !== 'string' || !r[0] || r[0].length > 64 || !fin(r, 1, 8) || Math.max(Math.abs(r[1]), Math.abs(r[2]), Math.abs(r[3])) > 10000) continue;
        let E = TRK.list.get(r[0]);
        if (!E) { if (TRK.list.size >= 64) continue; TRK.list.set(r[0], (E = { id: r[0], kind: 't', s: [] })); }
        E.kind = TRK_KINDS.includes(r[12]) ? r[12] : 't';
        const s = E.s, last = s[s.length - 1];
        if (last && v.at <= last.at) continue;   // (late, or twice)
        if (last && v.at - last.at > 1000) s.length = 0;   // (not seen for a while: no line drawn from where it was)
        const ql = Math.hypot(r[4], r[5], r[6], r[7]), vel = [r[8], r[9], r[10]].map(x => (Number.isFinite(x) && Math.abs(x) < 50 ? x : 0));
        s.push({ at: v.at, p: [r[1], r[2], r[3]], q: ql > 1e-6 ? [r[4] / ql, r[5] / ql, r[6] / ql, r[7] / ql] : [0, 0, 0, 1], v: vel, ok: r[11] === 1 || r[11] === true });
        if (s.length > TRK.keep) s.shift();
      }
    }
    // one tracker at the relay's time Tm: { id, name, kind, p, q, ok, age } (out filled in; keep: into out's own p and q,
    // v223, drawTrackers' every frame; otherwise new arrays, as callers outside keep what they are given)
    function trkPose(E, Tm, out, keep) {
      const s = E.s, n = s.length, last = s[n - 1];
      const p = keep && Array.isArray(out.p) ? out.p : [0, 0, 0], q = keep && Array.isArray(out.q) ? out.q : [0, 0, 0, 1];
      if (Tm >= last.at) {   // (past the last: carried on by its velocity for at most TRK.carry; one not seen well, held)
        const dt = last.ok ? Math.min(Tm - last.at, TRK.carry) / 1000 : 0;
        for (let k = 0; k < 3; k++) p[k] = last.p[k] + last.v[k] * dt;
        for (let k = 0; k < 4; k++) q[k] = last.q[k];
      } else {
        let i = n - 1;
        while (i > 0 && s[i - 1].at > Tm) i--;
        if (!i) { for (let k = 0; k < 3; k++) p[k] = s[0].p[k]; for (let k = 0; k < 4; k++) q[k] = s[0].q[k]; } else {
          const a = s[i - 1], b = s[i], f = (Tm - a.at) / (b.at - a.at);
          for (let k = 0; k < 3; k++) p[k] = lerp(a.p[k], b.p[k], f);
          _qa.fromArray(a.q).slerp(_qb.fromArray(b.q), f).toArray(q);
        }
      }
      const age = Math.max(0, Math.round(trkNow() - last.at));
      out.id = E.id; out.name = trkKeyNow().names[E.id] || ''; out.kind = E.kind; out.p = p; out.q = q; out.ok = !!last.ok && age < TRK.lost; out.age = age;
      return out;
    }
    function trackers() {
      if (!C.code) return [];
      trkRoom();
      const T = trkT(), out = [];
      for (const E of TRK.list.values()) if (E.s.length) out.push(trkPose(E, T, {}));
      return out;
    }
    function tracker(id, out) {
      if (!C.code) return null;
      trkRoom();
      const E = TRK.list.get(id);
      return E && E.s.length ? trkPose(E, trkT(), out && typeof out === 'object' ? out : {}) : null;
    }
    // the room's key trk, read safely ({ on, m, names, by, at })
    const ptOK = a => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
    function trkKey() {
      const v = val('trk'), names = {};
      if (!v || typeof v !== 'object') return { on: false, m: null, names, by: '', at: 0 };
      if (v.names && typeof v.names === 'object') for (const [k, n] of Object.entries(v.names)) if (typeof n === 'string' && n.trim() && k.length <= 64) names[k] = n.trim().slice(0, 24);
      // (m.k, v131: the area whose crosses the tracker lay on, with that area's room points ra and rb as they were then;
      // none: spots A and B)
      const m = v.m && ptOK(v.m.a) && ptOK(v.m.b) ? { a: v.m.a.slice(), b: v.m.b.slice() } : null;
      if (m && typeof v.m.k === 'string' && AREA_ID.test(v.m.k) && ptOK(v.m.ra) && ptOK(v.m.rb)) Object.assign(m, { k: v.m.k, ra: v.m.ra.slice(), rb: v.m.rb.slice() });
      return { on: v.on === true, m, names, by: typeof v.by === 'string' ? v.by : '', at: +v.at || 0 };
    }
    // (v222: the same read kept while the room's key is the same value: trkPose and trkUsed ask for it per tracker per frame.
    // Read only here; trkKey() itself still makes a fresh one for callers that hand it on)
    const TKM = { v: undefined, K: null };
    const trkKeyNow = () => { const v = val('trk'); if (!TKM.K || TKM.v !== v) { TKM.v = v; TKM.K = trkKey(); } return TKM.K; };
    // the room's key written: on, m or names (a write keeps what it does not change, also fields of a newer app's)
    function setTrk(o) {
      if (!C.code || !C.welcomed) return false;
      const was = val('trk'), K = trkKey(), v = Object.assign({ on: false, m: null, names: {} }, was && typeof was === 'object' && !Array.isArray(was) ? was : {});
      if (typeof o.on === 'boolean') v.on = o.on;
      if (o.m === null || (o.m && ptOK(o.m.a) && ptOK(o.m.b))) {
        v.m = o.m ? { a: o.m.a.slice(), b: o.m.b.slice() } : null;
        // an area's (v131): its id and room points, so the relay fits the trackers' spots to them (relay/trackers.mjs frameOf)
        const A = o.m && o.m.k ? areaOf(o.m.k) : null;
        // (its floor points: the touches less FLOOR_TIP, the controller's tip over the floor)
        if (A) Object.assign(v.m, { k: A.id, ra: [A.a[0], A.a[1] - FLOOR_TIP, A.a[2]].map(r4), rb: [A.b[0], A.b[1] - FLOOR_TIP, A.b[2]].map(r4) });
      }
      v.names = o.names && typeof o.names === 'object' ? o.names : K.names;
      v.by = C.id; v.at = Math.round(now());
      publish([['trk', v]]);
      log('trackers', { on: v.on, m: !!v.m, names: Object.keys(v.names).length });
      changed();
      return true;
    }
    function setTrkName(id, name) {
      if (typeof id !== 'string' || !id || id.length > 64) return false;
      const names = Object.assign({}, trkKey().names), n = String(name || '').trim().slice(0, 24);
      if (n) names[id] = n; else delete names[id];
      return setTrk({ names });
    }
    // the room uses the PC's trackers, and they are lined up and heard
    const trkUsed = () => !!C.code && trkKeyNow().on && TRK.l === 'hand' && !!TRK.heard && performance.now() - TRK.heard < 3000;
    // the Index's head, as the trackers see it (the first seen), and whether it is seen now
    function trkHead() { for (const E of TRK.list.values()) if (E.kind === 'h' && E.s.length) return E; return null; }
    const trkHeadOK = () => { const H = trkHead(), L = H && H.s[H.s.length - 1]; return !!(L && L.ok && trkNow() - L.at < TRK.lost); };
    // the trackers have lost this headset for 3 s (its frame is held; lineUp says why)
    const trkGone = () => { const H = trkHead(), L = H && H.s[H.s.length - 1]; return !L || !L.ok || trkNow() - L.at > 3000 || !trkUsed(); };
    // this page may line up by the trackers: a headset session in VR in a browser that is not a standalone headset's (the
    // PC's, with the Index: Chrome or Edge through SteamVR's OpenXR), while the trackers see a headset in a room using them
    const trkIndexCan = () => !IS_HEADSET && !CAM.on && kind() === 'vr' && trkUsed() && trkHeadOK();

    // ---- the relay's side: whether it has trackers, the raw list for the dialog, a spot taken
    function trkPump(t) {
      trkRoom();
      const R0 = TRK.relay;
      if (C.via === 'relay' && !C.local && C.relay && !R0.busy && t - R0.asked > (DLG.open ? 3000 : 15000)) trkPing(false);
      if (DLG.open && R0.on && !TRK.rawBusy && t - TRK.rawAt > 500) trkRaw();
      for (const [id, E] of TRK.list) { const L = E.s[E.s.length - 1]; if (!L || trkNow() - L.at > 60000) TRK.list.delete(id); }   // (gone for a minute)
    }
    function trkPing(force) {
      if (TRK.relay.busy || !C.code || (!force && C.via !== 'relay')) return Promise.resolve(TRK.relay.on);
      TRK.relay.busy = true; TRK.relay.asked = performance.now();
      return api('ping', undefined, 5000).then(r => {
        const j = r.ok && r.j, on = !!(j && j.trackers === true), seen = j && Number.isFinite(j.trackersSeen) ? Math.max(0, j.trackersSeen | 0) : 0;
        if (on !== TRK.relay.on || seen !== TRK.relay.seen) { TRK.relay.on = on; TRK.relay.seen = seen; log('trackers relay', { on, seen }); changed(); }
        TRK.relay.at = performance.now();
      }, () => { /* not now: asked again */ }).then(() => { TRK.relay.busy = false; return TRK.relay.on; });
    }
    const TRK_RAW = { trk: 't', hmd: 'h', ctl: 'c', base: 'b' };
    function trkRaw() {
      TRK.rawBusy = true;
      return api('trackers', undefined, 4000).then(r => {
        const t = performance.now();
        if (!r.ok || !r.j || !Array.isArray(r.j.trackers)) TRK.rawErr = r.status === 401 ? AUTH_TEXT : 'The relay answered ' + r.status + ' about its trackers.';
        else {
          TRK.rawErr = '';
          TRK.raw = r.j.trackers.filter(x => x && typeof x.id === 'string' && x.id && x.id.length <= 64 && TRK_RAW[x.k] && ptOK(x.p)).slice(0, 64)
            .map(x => ({ id: x.id, k: x.k, h: x.h === 'l' || x.h === 'r' ? x.h : '', ok: !!x.ok, b: Number.isFinite(x.b) ? Math.max(0, Math.min(1, x.b)) : null, p: x.p.slice() }));
          // a row lights while its tracker moves (more than 1 cm since the last look, half a second ago): pick it up to tell which is which
          for (const x of TRK.raw) { const w = TRK.prev.get(x.id); if (w && dist3(w, x.p) > 0.01) TRK.lit.set(x.id, t); TRK.prev.set(x.id, x.p); }
        }
        TRK.rawAt = t; trkRender();
      }, () => { TRK.rawErr = unreachable(); TRK.rawAt = performance.now(); trkRender(); }).then(() => { TRK.rawBusy = false; });
    }
    // a spot taken by hand: the tracker picked lies still on spot A (or B) for a second, its mean position read
    // (GET /api/trackers/still); with both, the room's m written. Spots at least 50 cm apart and at most SPOTS_DH apart in
    // height (lying flat on the floor, both), as the headsets' floor spots are
    async function trkSpot(which) {
      if (which !== 'a' && which !== 'b') return;
      const S = TRK.spot, id = TRK.pick, say = (note, bad) => { S.note = note; S.bad = !!bad; trkRender(); };
      if (S.busy) return;
      if (!id) { say('Pick the tracker lying on the spot first (none seen: is the bridge running on the PC, after SteamVR?).', true); return; }
      if (which === 'b' && !S.a) { say('Set spot A first.', true); return; }
      const k = TRK.pk && areaOf(TRK.pk) ? TRK.pk : '', LL = lettersOf(k), WL = LL[which === 'b' ? 1 : 0], Ar = k ? areaOf(k) : null;
      S.busy = which; say(`Reading spot ${WL}: leave the tracker still for a second...`);
      let r = null;
      try { r = await api('trackers/still?id=' + encodeURIComponent(id) + '&ms=1000', undefined, 6000); } catch (e) { /* no answer */ }
      S.busy = '';
      const j = r && r.j, W = WL;
      if (!r || !j || j.ok !== true || !ptOK(j.p)) {
        log('trackers spot', { spot: which, ok: false, why: j && j.error });
        say(`Spot ${W} not taken: ` + (j && typeof j.error === 'string' && j.error ? j.error.slice(0, 120) : r ? 'the relay answered ' + r.status : 'the relay did not answer') + '. Try again.', true);
        return;
      }
      const p = j.p.map(x => Math.round(x * 10000) / 10000), mm = Number.isFinite(j.spread) ? Math.round(j.spread * 10) / 10 : null, still = mm === null ? '' : ` (still to ${mm} mm)`;
      if (which === 'a') { S.a = { id, p, mm, k }; log('trackers spot', { spot: 'a', mm, area: k }); say(`Spot ${LL[0]} taken${still}. Now lay a tracker on spot ${LL[1]}, pick it and press Set spot ${LL[1]}.`); return; }
      const A = S.a, d = Math.hypot(p[0] - A.p[0], p[2] - A.p[2]), dh = p[1] - A.p[1];
      if ((A.k || '') !== k) { S.a = null; say(`Spot ${LL[0]} was taken for another area: set spot ${LL[0]} again.`, true); return; }
      if (d < 0.5) { say(`Spot ${LL[1]} is only ${Math.round(d * 100)} cm from spot ${LL[0]}: they must be at least 50 cm apart (about 2 m is best). Move the tracker to spot ${LL[1]} and try again.`, true); return; }
      if (Math.abs(dh) > SPOTS_DH) { say(`Spot ${LL[1]} is ${Math.round(Math.abs(dh) * 100)} cm ${dh > 0 ? 'higher' : 'lower'} than spot ${LL[0]}: lay the tracker flat on the floor on both spots.`, true); return; }
      // (an area's crosses as far apart as the area was measured, as a headset's calibration on them)
      if (Ar && Math.abs(d - Ar.d) > SAME) { say(`These spots are ${d.toFixed(2)} m apart; ${Ar.name}'s ${LL[0]} and ${LL[1]} are ${Ar.d.toFixed(2)} m: lay the tracker on that area's crosses.`, true); return; }
      setTrk({ m: { a: A.p, b: p, k } });
      S.a = null;
      log('trackers spot', { spot: 'b', mm, d: r3(d), area: k });
      say(`Lined up by hand${Ar ? ' on ' + Ar.name + '\'s crosses' : ''}: the spots are ${d.toFixed(2)} m apart${A.mm !== null && mm !== null ? ` (still to ${A.mm} mm and ${mm} mm)` : ''}.`);
    }
    // how the room's trackers stand, in words, for the dialog: { k: 'ok', 'wait', 'no' or 'off', text }
    function trkStatus() {
      const K = trkKey(), heard = TRK.heard ? performance.now() - TRK.heard : Infinity, n = [...TRK.list.values()].filter(E => E.kind === 't').length;
      if (!K.on) return { k: 'off', text: 'Not used in this room: turn it on, and the headsets and the studio see the trackers.' };
      if (!K.m) return { k: 'no', text: 'Not lined up yet: set spot A and spot B below.' };
      if (TRK.relay.at && !TRK.relay.seen && !TRK.raw.length) return { k: 'no', text: 'Lined up by hand, but the relay sees no trackers: is the bridge running on the PC, after SteamVR?' };
      if (heard > 3000) return { k: 'wait', text: 'Lined up by hand: waiting for the relay\'s trackers...' };
      if (TRK.l !== 'hand') return { k: 'wait', text: 'Lining up...' };
      const d = Math.hypot(K.m.b[0] - K.m.a[0], K.m.b[2] - K.m.a[2]), an = K.m.k ? `${areaName(K.m.k)}'s ${lettersOf(K.m.k).join(' and ')}, ` : '';
      return { k: 'ok', text: `Lined up by hand (${an}the spots ${d.toFixed(2)} m apart): ${n} ${n === 1 ? 'tracker' : 'trackers'} in the room.` };
    }
    // the same in a line for the headset's Debug tab, beside Trackers: shown / hidden
    function trkMenuLine() {
      if (!C.code) return 'The PC\'s trackers, in a room on its relay';
      if (!trkKey().on) return 'This room does not use the PC\'s trackers';
      if (!trkUsed()) return 'Not lined up yet: spots A and B, in a page\'s Shared dialog';
      const n = [...TRK.list.values()].filter(E => E.kind === 't').length;
      return `${n} ${n === 1 ? 'tracker' : 'trackers'}, lined up by hand`;
    }
    function trkShow(on) { TRK.show = !!on; HOST.settings.save('trackers', TRK.show); log('trackers shown', { on: TRK.show }); changed(); }
    const TRK_WORD = x => (x.k === 'trk' ? 'tracker' : x.k === 'hmd' ? 'the Index' : `the Index's ${x.h === 'l' ? 'left' : x.h === 'r' ? 'right' : ''} controller`.replace('  ', ' '));
    // the dialog's Trackers section (shown while the relay has them): the room's switch, its status, lining up by hand and
    // the trackers (each row's name typed here into trk.names; a row lights while its tracker moves). Its list is built again
    // only when the trackers or their names change, never under a name being typed
    function trkRender() {
      if (!DLG.open || !DLG.el) return;
      const box = $('.sh-trk');
      if (!box) return;
      box.hidden = !(C.code && TRK.relay.on);
      if (box.hidden) return;
      const K = trkKey(), st = trkStatus(), ob = $('[data-sh="trkon"]');
      if (ob) { ob.textContent = 'Use the PC\'s trackers in this room: ' + (K.on ? 'on' : 'off'); ob.setAttribute('aria-pressed', String(K.on)); }
      const sl = $('.sh-trkst');
      if (sl) { sl.textContent = st.text; sl.className = 'sh-trkst ' + st.k; }
      const nt = $('.sh-trknote');
      if (nt) { nt.textContent = TRK.spot.note; nt.classList.toggle('warn', TRK.spot.bad); }
      // (v131: which area's crosses the tracker lies on, while the room has areas)
      const ap = $('#shTrkArea'), all = areasAll(), asig = all.map(A => A.id + A.name + A.n).join(',');
      if (ap) {
        ap.hidden = all.length < 2;
        if (ap.dataset.k !== asig) { ap.innerHTML = all.map(A => `<option value="${esc(A.id)}">${esc(A.id ? A.name + ' (' + A.L.join(' and ') + ')' : 'Spots A and B')}</option>`).join(''); ap.dataset.k = asig; }
        if (!all.some(A => A.id === TRK.pk)) TRK.pk = '';
        ap.value = TRK.pk;
      }
      const LL = lettersOf(TRK.pk || '');
      for (const b of DLG.el.querySelectorAll('[data-sh^="trkspot:"]')) { const t = 'Set spot ' + LL[b.dataset.sh.endsWith(':b') ? 1 : 0]; if (b.textContent !== t) b.textContent = t; }
      const pk = $('#shTrkPick'), opts = TRK.raw.filter(x => x.k === 'trk'), psig = opts.map(x => x.id + '|' + (K.names[x.id] || '')).join(',');
      if (pk) {
        if (pk.dataset.k !== psig) {
          pk.innerHTML = opts.length ? opts.map(x => `<option value="${esc(x.id)}">${esc(K.names[x.id] ? K.names[x.id] + ' (' + x.id + ')' : x.id)}</option>`).join('') : '<option value="">No tracker seen</option>';
          pk.dataset.k = psig;
        }
        if (opts.some(x => x.id === TRK.pick)) pk.value = TRK.pick; else TRK.pick = opts.length ? pk.value : '';
      }
      for (const b of DLG.el.querySelectorAll('[data-sh^="trkspot:"]')) b.disabled = !!TRK.spot.busy || !opts.length;
      const ul = $('.sh-trks');
      if (!ul) return;
      const rows = TRK.raw.filter(x => x.k !== 'base'), bases = TRK.raw.length - rows.length, t = performance.now();
      const rsig = rows.map(x => x.id + x.k + x.h).join(',') + '|' + bases + '|' + J(K.names) + '|' + TRK.rawErr + '|' + !!TRK.rawAt;
      if (ul.dataset.k !== rsig && !(document.activeElement && ul.contains(document.activeElement))) {
        ul.dataset.k = rsig;
        ul.innerHTML = rows.map(x => `<li data-trk="${esc(x.id)}"><i style="background:${x.k === 'trk' ? '#46d9ff' : '#95a6bd'}"></i><b>${esc(x.id)}</b><input data-trkname="${esc(x.id)}" maxlength="24" autocomplete="off" spellcheck="false" placeholder="A name" value="${esc(K.names[x.id] || '')}" aria-label="A name for ${esc(x.id)}"><span></span></li>`).join('') +
          (TRK.rawErr ? `<li class="none">${esc(TRK.rawErr)}</li>` : !TRK.rawAt ? '<li class="none">Asking the relay...</li>' : !rows.length ? '<li class="none">The relay sees no trackers: is the bridge running on the PC, after SteamVR?</li>' : '') +
          (bases ? `<li class="none">${bases} base ${bases === 1 ? 'station' : 'stations'}</li>` : '');
      }
      for (const x of rows) {
        const li = ul.querySelector(`li[data-trk="${CSS.escape(x.id)}"]`), sp = li && li.querySelector('span');
        if (!li) continue;
        const lit = t - (TRK.lit.get(x.id) || -1e9) < 1500;
        li.classList.toggle('moving', lit);
        sp.textContent = [TRK_WORD(x), x.ok ? 'seen' : 'not seen', x.b === null ? '' : 'battery ' + Math.round(x.b * 100) + ' %', lit ? 'moving' : ''].filter(Boolean).join(' · ');
      }
    }

    // ---- the headset's pucks: each tracker where it is in the room, with its name (Trackers: shown on the Debug tab)
    const PUCK_T = {};
    function puckFor(id) {
      const g = new THREE.Group(), body = new THREE.Group();
      // (a Vive Tracker 3.0 is about 7 cm across: a disc on its base, its axis the tracker's own y, a ring on top that dims
      // while it is not seen; how its own frame lies on a real one is a guess until seen)
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.022, 28), new THREE.MeshBasicMaterial({ color: 0x2a3446 }));
      disc.position.y = 0.011;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0045, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: CYAN, transparent: true }));
      ring.position.y = 0.023;
      body.add(disc, ring);
      // its name over it, a sign turned to you and hidden by what stands in front (as the name tags in 3D), both faces
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
      const tex = new THREE.CanvasTexture(cv), sm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1 }), sg = new THREE.PlaneGeometry(0.16, 0.04), sign = new THREE.Group();
      for (const ry of [0, Math.PI]) { const f = new THREE.Mesh(sg, sm); f.rotation.y = ry; sign.add(f); }
      sign.position.y = 0.085;
      g.add(body, sign);
      const o = { g, body, ring, sign, cv, tex, name: null, ok: null };
      TRK.grp.add(g); TRK.pucks.set(id, o);
      return o;
    }
    function dropPuck(id) {
      const o = TRK.pucks.get(id);
      if (!o) return;
      if (o.g.parent) o.g.parent.remove(o.g);
      o.g.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } });
      TRK.pucks.delete(id);
    }
    function drawTrackers() {
      const want = TRK.show && !!OV.room && OV.room.visible && trkUsed();
      if (!want) { if (TRK.grp) TRK.grp.visible = false; return; }
      if (!TRK.grp) { TRK.grp = new THREE.Group(); TRK.grp.name = 'trackers'; }
      if (TRK.grp.parent !== OV.room) OV.room.add(TRK.grp);
      TRK.grp.visible = true;
      const T = trkT(), seen = TRK.seen || (TRK.seen = new Set());
      seen.clear();
      for (const E of TRK.list.values()) {
        if (E.kind !== 't' || !E.s.length) continue;
        const P = trkPose(E, T, PUCK_T, true), o = TRK.pucks.get(E.id) || puckFor(E.id), name = P.name || E.id;
        seen.add(E.id);
        o.g.position.fromArray(P.p); o.body.quaternion.fromArray(P.q);
        if (o.name !== name) {
          o.name = name;
          const ctx = o.cv.getContext('2d');
          ctx.clearRect(0, 0, 256, 64); rr(ctx, 2, 2, 252, 60, 14); ctx.fillStyle = 'rgba(3,8,16,0.85)'; ctx.fill();
          ctx.font = FONT(30, 700); ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(fit(ctx, name, 232), 128, 34); ctx.textAlign = 'left';
          o.tex.needsUpdate = true;
        }
        if (o.ok !== P.ok) { o.ok = P.ok; o.ring.material.color.set(P.ok ? CYAN : '#6c7d94'); o.ring.material.opacity = P.ok ? 1 : 0.5; }
        if (R.headOK) o.sign.rotation.set(0, Math.atan2(R.hr.x - P.p[0], R.hr.z - P.p[2]), 0);
      }
      for (const id of TRK.pucks.keys()) if (!seen.has(id)) dropPuck(id);   // (a Map lets go of a key while it is walked)
    }

    // ---- the Index in the room: the PC's page in VR with the Index lines up from its head as the trackers see it (its kind
    // 'h', in room coordinates) and as it sees itself in its local-floor at the same moments (by the relay's clock), a level
    // frame (the turn about the vertical and the place, from the two, over about a second), followed past 1 cm or 0.5 degrees:
    // a frame source of its own, 'trackers', after this headset's own marks and before the shared space (which such a browser
    // has none of). No spots and no shared space needed; never a standalone headset's (trkIndexCan)
    function trkFresh() { TRK.fr.hist.length = 0; TRK.fr.est.length = 0; }
    // (every frame, from update: where the head is in local-floor, by the relay's clock. Its own viewer pose from the frame:
    // update also runs from the story's frame, through place, before the shell's tick has this frame's head, HD)
    const _th = new THREE.Quaternion();
    function trkHist(f, local) {
      const F = TRK.fr;
      let vp = null;
      if (!IS_HEADSET && !CAM.on && kind() === 'vr' && trkHead()) try { vp = f.getViewerPose(local); } catch (e) { /* not in this frame */ }
      if (!vp) { if (F.hist.length) trkFresh(); return; }
      // (the real head: a stick's move is not the head's, so a history kept while elsewhere stays good once in the room)
      const P = vp.transform.position, O = vp.transform.orientation, p = _tv.set(P.x, P.y, P.z);
      _th.set(O.x, O.y, O.z, O.w);
      if (HOST.xr && typeof HOST.xr.toReal === 'function') HOST.xr.toReal(p, _th);
      p.applyMatrix4(R.lfi);
      const at = trkNow(), x = [p.x, p.y, p.z];
      const d = _tv.set(0, 0, -1).applyQuaternion(_th).transformDirection(R.lfi), yaw = Math.hypot(d.x, d.z) > 0.3 ? Math.atan2(-d.x, -d.z) : NaN;
      const last = F.hist[F.hist.length - 1];
      if (last && at <= last.at) { last.p = x; last.yaw = yaw; return; }   // (the same moment: the newest pose)
      F.hist.push({ at, p: x, yaw });
      while (F.hist.length > 2 && at - F.hist[0].at > 2000) F.hist.shift();
    }
    // the head in local-floor at the relay's time at (between the two samples round it; just past the newest, the newest)
    function histAt(at) {
      const H = TRK.fr.hist, n = H.length;
      if (!n || at < H[0].at) return null;
      const last = H[n - 1];
      if (at >= last.at) return at - last.at <= 100 ? last : null;
      let i = n - 1;
      while (i > 0 && H[i - 1].at > at) i--;
      const a = H[i - 1], b = H[i], f = (at - a.at) / (b.at - a.at);
      return { at, p: a.p.map((x, k) => x + (b.p[k] - x) * f), yaw: a.yaw + turnBy(a.yaw, b.yaw) * f };
    }
    // the frame the newest samples give: { o, th, n, span } (th: the turn about the vertical from room to local-floor), or null
    function trkEstimate() {
      const F = TRK.fr, H = trkHead();
      if (!H) return null;
      for (const s of H.s) {
        if (s.at <= F.last) continue;
        F.last = s.at;
        if (!s.ok || Math.hypot(...s.v) > TRK_FR.speed) continue;
        const L = histAt(s.at), L0 = histAt(s.at - 100);
        if (!L || !Number.isFinite(L.yaw)) continue;
        const dt = L0 ? (s.at - L0.at) / 1000 : 0;   // (the head as this page saw it over the last tenth of a second: fairly still)
        if (dt > 0.02 && ((Number.isFinite(L0.yaw) && Math.abs(turnBy(L0.yaw, L.yaw)) / dt > TRK_FR.turn) || dist3(L0.p, L.p) / dt > TRK_FR.speed)) continue;
        const f = _tv.set(0, 0, -1).applyQuaternion(_tq.fromArray(s.q));
        if (Math.hypot(f.x, f.z) < 0.3) continue;   // (looking straight up or down: no heading)
        F.est.push({ at: s.at, th: L.yaw - Math.atan2(-f.x, -f.z), pl: L.p, pr: s.p });
      }
      const E = F.est, newest = E.length ? E[E.length - 1].at : 0;
      while (E.length && newest - E[0].at > TRK_FR.win) E.shift();
      if (E.length < TRK_FR.n || newest - E[0].at < TRK_FR.span) return null;
      let sc = 0, ss = 0;
      for (const e of E) { sc += Math.cos(e.th); ss += Math.sin(e.th); }
      const th = Math.atan2(ss, sc), c = Math.cos(th), sn = Math.sin(th), o = [0, 0, 0];
      // (local-floor = o + R(th) room: R(th) three.js's turn about y, x to (cos, 0, -sin), z to (sin, 0, cos))
      for (const e of E) { const [x, y, z] = e.pr; o[0] += e.pl[0] - (c * x + sn * z); o[1] += e.pl[1] - y; o[2] += e.pl[2] - (-sn * x + c * z); }
      return { o: o.map(v => v / E.length), th, n: E.length, span: newest - E[0].at };
    }
    // from align: true when the trackers line this headset up (or hold its frame from them), so nothing else is tried
    function trkAlign() {
      if (IS_HEADSET || CAM.on || kind() !== 'vr' || !here()) return false;
      const held = R.src === 'trackers' && !!R.frame, E = trkUsed() ? trkEstimate() : null;
      // (the trackers see it, its samples not yet enough for a frame: lining up, not "Calibrate the room" meanwhile; a
      // stream late by a moment, as from a page busy drawing, not taken for lost: trkGone's 3 s)
      if (!E) { if (!held && !R.frame && !trkGone()) { setState('waiting'); return true; } return held; }
      const F = { o: E.o, x: [Math.cos(E.th), 0, -Math.sin(E.th)] }, K = trkKey();
      // (the room's spots where the trackers lay, drawn as the orange crosses: A at the origin on the floor, B along x)
      // (an area's, v131: its room points as the dialog took them, trk.m's ra and rb)
      const KA = K.m && K.m.k ? areaOf(K.m.k) : null, up = p => [p[0], p[1] + FLOOR_TIP, p[2]];
      R.mk = K.m ? (K.m.k ? (KA ? mkA(KA.id, KA.a, KA.b) : mkA(K.m.k, up(K.m.ra), up(K.m.rb))) : mk1([0, r3(Math.hypot(K.m.b[0] - K.m.a[0], K.m.b[2] - K.m.a[2])), r3(K.m.b[1] - K.m.a[1])])) : null;
      if (!held) { setFrame(F, 'trackers', 'Lined up by the PC\'s trackers', 'The PC\'s trackers see this headset, so it stands in the room as they do.'); return true; }
      const [d, a] = apart(F, R.frame);
      if (d > TRK_FR.move || a > TRK_FR.by || Math.abs(F.o[1] - R.frame.o[1]) > TRK_FR.move) setFrame(F, 'trackers');   // (followed)
      return true;
    }
    // the Index in VR, the trackers seeing it: in the room (the question in the menu answered for it, before its frame is decided)
    function trkHere() {
      if (!askHere() || !trkIndexCan()) return;
      log('trackers', { here: true });
      setHere(true);
      notice('In the room', 'The PC\'s trackers see this headset: it is in the room, lined up by them.', 6000);
    }

    // ---- a person's head and hands for the studio's puppet: { head: [x, y, z, qx, qy, qz, qw] or null, hands: [left, right]
    // (each such a pose or null), at: the relay's time it is for } in room coordinates, for a member in a headset (smoothed,
    // from presence: its head and g) or this headset itself (its own poses now); null for anyone else
    const GRIP = [{ v: null, at: 0 }, { v: null, at: 0 }], _gm = new THREE.Matrix4(), _gp = new THREE.Vector3(), _gq = new THREE.Quaternion(), _gs = new THREE.Vector3();
    // (each frame of a headset session, lined up: the left and right controllers' grips, or the tracked hands' wrists, in
    // room coordinates; one not seen for half a second, none)
    function gripStep(f, local) {
      const s = R.session, t = performance.now();
      if (s && f && local && R.aligned) {
        let srcs = [];
        try { srcs = [...s.inputSources]; } catch (e) { /* gone */ }
        for (const src of srcs) {
          const k = !src ? -1 : src.handedness === 'left' ? 0 : src.handedness === 'right' ? 1 : -1;
          if (k < 0) continue;
          let p = null, wr = false;
          // (v216: a hand's grip space first, as a controller's; a hand without one its wrist made a grip, WRIST_G: before,
          // a tracked hand always sent its wrist, whose axes are not a grip's)
          try { p = src.gripSpace ? f.getPose(src.gripSpace, local) : src.hand ? (wr = true, f.getJointPose(src.hand.get('wrist'), local)) : f.getPose(src.targetRaySpace, local); } catch (e) { /* not tracked now */ }
          if (!p) continue;
          _gm.fromArray(p.transform.matrix);
          if (wr) _gm.multiply(WRIST_G[k]);
          _gm.premultiply(R.mi).decompose(_gp, _gq, _gs);
          GRIP[k].v = [_gp.x, _gp.y, _gp.z, _gq.x, _gq.y, _gq.z, _gq.w]; GRIP[k].at = t;
        }
      }
      for (const G of GRIP) if (G.v && t - G.at > 500) G.v = null;
    }
    // (controller i's hand, for the order presence lists the rays in: left 0, right 1, neither 2)
    function handOf(i) { let h = ''; try { const x = R.session && R.session.inputSources[i]; h = x ? x.handedness : ''; } catch (e) { /* gone */ } return h === 'left' ? 0 : h === 'right' ? 1 : 2; }
    const _bq = new THREE.Quaternion(), _bm = new THREE.Matrix4();
    function body(id) {
      if (!C.code) return null;
      if (!id || id === C.id) {
        if (!R.session || !R.headOK || CAM.on) return null;
        _bq.setFromRotationMatrix(_bm.extractRotation(R.mi)).multiply(HD.q);
        return { head: [R.hr.x, R.hr.y, R.hr.z, _bq.x, _bq.y, _bq.z, _bq.w], hands: GRIP.map(G => (G.v ? G.v.slice() : null)), at: Math.round(now()) };
      }
      const P = C.pres.get(id);
      if (!P || !P.head || P.cam || performance.now() - P.at > 2000) return null;
      if (!R.session) renderStep();   // (a page has no headset frames to step the time others' moves are drawn at)
      const S = P.buf ? bufAt(P.buf, MIX.person) : null, h = S ? S.head : P.head, g = S ? S.g : P.g, B = P.buf && P.buf.s;
      return { head: h.slice(), hands: [0, 1].map(i => (g && g[i] ? g[i].slice() : null)), at: Math.round(S ? RT.t : B && B.length ? B[B.length - 1].ts : now()) };
    }
    const trkState = () => { const K = trkKey(), v = val('trk'); return { on: K.on, m: K.m, names: K.names, by: K.by, at: K.at, key: v === undefined ? null : v, l: TRK.l,
      heard: TRK.heard ? Math.round(performance.now() - TRK.heard) : null, relay: TRK.relay.on, seen: TRK.relay.seen, used: trkUsed(), index: !IS_HEADSET, status: trkStatus(), est: TRK.fr.est.length }; };
    return Object.freeze({ GRIP, TRK, body, drawTrackers, gripStep, handOf, setTrk, setTrkName, tracker, trackers, trkAlign, trkFresh, trkGone, trkHere, trkHist, trkIn, trkKey, trkMenuLine, trkPing, trkPump, trkRender, trkShow, trkSpot, trkState, trkUsed });
  })();
  const { GRIP, TRK, body, drawTrackers, gripStep, handOf, setTrk, setTrkName, tracker, trackers, trkAlign, trkFresh, trkGone, trkHere, trkHist, trkIn, trkKey, trkMenuLine, trkPing, trkPump, trkRender, trkShow, trkSpot, trkState, trkUsed } = TRACKERS;

