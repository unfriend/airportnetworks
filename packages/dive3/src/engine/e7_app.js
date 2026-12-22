//#use AUD
// ------------------------------------------------------------- narration --
// Captions only by default. A recording, audio/narration.mp3 in the package (and NARRATION_SYNC in e3_story.js to
// match it), is played as soon as the index lists it (node tools/packages/scan.mjs): no file, no request for one.
//#use narrationFile hasNarration
// (audioInit, only when there is a recording: AUD stays null without one, and the lines that would play it do nothing)
function audioInit() {
  if (!hasNarration() && !ARR.url) return;
  AUD = HOST.audio.narration(arrVoice(), AUD_HOOKS);   // (an arrangement's recording, or the story's own)
  // react at once to play/pause, seeks, chapter jumps and mode changes
  for (const name of ['seek', 'togglePlay', 'enterExplore', 'enterStory']) {
    const f = APP[name];
    APP[name] = function (...args) { const r = f.apply(APP, args); DAF.at = 0; DAF.d = 0; if (AUD) { AUD.seeked(); audioSync(); } return r; };   // (AUD: a copy's recording may come and go; DAF: a pause, seek or mode change is no slow frame to make up)
  }
}
//#use audioSync
// While the narration plays it is the clock, but only by nudging the story's pace, never by a jump or a hold: the zoom
// never stops or skips while the voice lags or runs ahead (src/SPEC.md, section 1; the engine's audioFollow jumps the
// clock to the sound 0.6 s away and holds it with a stalled one). AUD.follow(t) gives t + 0.2 d for a sound d seconds
// off within 0.6 s, else the sound's place: d is read back from it. While the sound is known to play, the clock also
// keeps the time a slow frame lost to the frame's 0.1 s cap (the sound does not wait for frames; up to 0.5 s a frame),
// then closes what is left at most 25 % faster or slower. A sound more than 4 s off (it stalled, or came back after a
// pause) is moved to the story instead (AUD.seeked: the next sync plays it from the story's place).
const DAF = { at: 0, d: 0 };
function audioFollow() {
  // (a gap over 0.5 s is no slow frame but a pause, a hidden tab or a stall: nothing to make up, never a jump)
  const now = performance.now(), gap = DAF.at ? (now - DAF.at) / 1000 : 0, real = gap > 0.5 ? 0 : Math.max(0, gap), dt = Math.min(0.1, real);
  DAF.at = now;
  if (!AUD || SLIDE.tail) return;
  if (ARR.R) { APP.t = arrFollow(APP.t); return; }   // (an arrangement's own recording: as every story)
  const g = AUD.follow(APP.t) - APP.t;
  if (!g) return;
  APP.t += real - dt;
  const d = (Math.abs(g) < 0.13 ? g / 0.2 : g) - (real - dt);
  if (Math.abs(d) > 4) { AUD.seeked(); DAF.d = 0; return; }
  // (the lag smoothed over about a second: a media element's coarse currentTime would otherwise jitter the pace)
  DAF.d = (DAF.d || 0) + (d - (DAF.d || 0)) * Math.min(1, dt);
  APP.t += clamp(0.5 * DAF.d, -0.25, 0.25) * dt;
}
//#use audioLabel audioToggle SLIDE
// No slideshow here: the story never waits at a chapter's end (src/SPEC.md, section 11, item 6: one shot, no stop). The
// switch reads off and does nothing in this story; the page's row with Next and the switch is hidden (slideDOM).
const slidesOn = () => false;
//#use slideStop slideVoice slideStep slideTail slideSound slideNext
function slideToggle() {}
//#use slideSig SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// the page's slideshow row (Next and the switch): hidden in this story, which never waits (slidesOn); its mark is left
// so the next story's slideDOM shows the row again
function slideDOM() {
  const row = $('#slides');
  if (!row || row.dataset.s === 'dive3') return;
  row.dataset.s = 'dive3'; row.hidden = true;
  const bar = $('#btnNextBar');
  if (bar) bar.hidden = true;
}
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from where the story is: the target and the shown Z both the story's Z now (src/SPEC.md, section 8)
    const z = diveZ(storyT(this.t));
    X.z = z; X.v = 0; X.zt = 0; X.az = 0; X.dE = 0; X.zts = 0; X.zh = 0; diveTarget(z);   // (no move by hand yet: no old ts or h)
    X.t0 = performance.now();
    orbit.cur = storyCam(storyT(this.t)).slice(0, 6); orbit.to = null;
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    if (X.zh) diveTarget(X.ze, 1);   // (a drag, a pinch or the stick cut off by the story: let go, never h: 1 left behind)
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle
// a frame of the story or of explore mode: the engine's own part `frame`, pasted here (22 December 2026) for the one line
// that differs, the lens's (LENS, src/sets/lens.js); a change to the engine's part is brought over by hand (test L). The story's hooks: frameLife() (a life-size view, which stands neither further
// back nor shifted: the PET scanner's), frameLow(vn, ke) (more of explore's view eased: LOW, where the story has it) and
// frameFloor(S) (passthrough: the story's own floor hidden)
function frame(now, xrFrame) {
  const dt = lastNow ? Math.min(0.1, Math.max(0, (now - lastNow) / 1000)) : 0;
  lastNow = now;
  const xr = XR.on && GL.renderer.xr.isPresenting;
  if (xr) xrBegin(xrFrame, dt);
  if (xrIdle(xr, dt)) return;   // (away from every station a second: only the rays, the quiet narration and the render)
  let S, tSet;
  const t0 = APP.t;
  const was = APP.mode === 'story' && APP.playing;   // (sound effects: the story was playing as the frame began)
  if (APP.mode === 'story' && APP.playing) {
    APP.t += dt;
    audioFollow();
    arrSkip();   // (an arrangement's skipped chapters: playing jumps over them)
  }
  slideStep(t0);   // slideshow: the story waits at the end of each chapter
  sfxStep(was, dt);   // sound effects: the cues the clock crossed, the spans it is in, the live sounds
  // the end: Repeat (shell) starts this story or the next one again, else explore mode opens
  if (APP.mode === 'story' && APP.playing && APP.t >= T_END) { APP.t = T_END; if (HOST.ended()) APP.playing = false; else APP.enterExplore(); }
  audioSync();
  if (!xr && pageIdle(now, dt)) { window.__frames = (window.__frames || 0) + 1; return; }   // (a page at rest: nothing changed, nothing drawn)
  if (!xr) labelRead();   // (the panel's and the timeline's places, before the frame writes anything: placeLabels)
  const ts = storyT(APP.t); // original story time for this point in the narration
  if (APP.mode === 'story') {
    S = storyState(ts, storyOwn()); tSet = ts;   // (the frame's own object, filled again: M5)
    const v = storyCam(ts);
    GL.nf = v[6];
    if (xr) xrPlace(v, dt); else { applyCamera(v); keepCamera(S, ts); }
    updateStoryDOM(ts);
    updateTimeline(APP.t, APP.playing);
  } else {
    const pn = performance.now();
    S = exploreStep(dt, pn); tSet = pn / 1000;
    // (a wide view stands further back on a phone held upright, and its target's shift clear of the side panel, FIT,
    // goes back where there is none: both eased as the views change)
    // (neither for a life-size view: the story's frameLife; and the story's own eased views: frameLow)
    const vn = viewCam(X.scene) || 'default', life = frameLife(), fs = life ? [0, 0, 0] : fitShift(X.scene, vn), ke = 1 - Math.exp(-dt * 3);
    GL.nf += ((life ? 1 : narrowOf(X.scene, vn)) - GL.nf) * ke;
    for (let i = 0; i < 3; i++) EXV[7 + i] += (fs[i] - EXV[7 + i]) * ke;
    frameLow(vn, ke);
    orbitStep(xr ? pn : now);
    for (let i = 0; i < 6; i++) EXV[i] = orbit.cur[i];
    if (xr) xrPlace(orbit.cur, dt); else { applyCamera(EXV); keepCamera(S, null); }
  }
  frameFloor(S);   // (in passthrough the room's own floor, where the story has one of its own)
  K.U.uTime.value = tSet;
  GL.camera.updateMatrixWorld();
  updateLight(xr);
  updateSets(S, tSet, dt, APP.mode === 'story');
  arrPlace();   // (an arrangement's places, on top of what the story does with its sets)
  // what explore mode asked to do once the sets show its pick
  if (NEXT.length) { const fs = NEXT.splice(0); if (APP.mode === 'explore') for (const f of fs) f(); }
  if (xr) xrUpdate(S);
  // (dive3's one changed line: on the page the lens draws the frame, unless it is off; in a headset always straight. It has the
  // sets' time: the story's own in the story, the wall clock in explore, so its grain and haze go on there)
  if (GL.renderer.xr.isPresenting || !LENS.draw(GL.renderer, GL.scene, GL.camera, DIVE.z, tSet, dt)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}
//#use applyTheme LOAD loadStep warm
// The load (as the engine's init, src/SPEC.md section 7): the scene; every set made and the frames composed (diveMake);
// the data files fetched and unpacked (diveFetch, a slice a step), the land's heights and the backdrop (diveGround);
// each level's geometry a step of its own (each under 100 ms; a level that builds in parts runs its step again), its
// shaders compiled (warm); then the story, explore mode and the panels. Seeking never builds.
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true], ['Setting up the scene', diveMake, true],
    ['Fetching the models', diveFetch, true], ['Fetching the models', diveGround, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => !!(LENS.warm && !GL.renderer.xr.isPresenting && LENS.warm(GL.renderer)), true],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
//#use @init
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&z=<Z> (the target: log10 of the view's width in metres), &now (no walk: there at once)
    if (hp.has('z')) diveTarget(parseFloat(hp.get('z')));
    if (hp.has('now')) { X.z = X.ze; X.v = 0; }
    renderAll();
  }
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (the same contract as stories/<key>.js)
return {
  inputs: () => XR.ctrls.map(c => c.src),
  caption: xrCaption,
  recenter: xrRecenterAsk,
  panels: () => (XR.main && XR.foot ? { main: XR.main, foot: XR.foot } : null),   // (for the shell's menu, its Story tab)
  xrPose: () => (XR.on ? { rp: GL.rig.position.clone(), rq: GL.rig.quaternion.clone(), off: XR.globeOff.clone(), s: XR.size, held: XR.ctrls.map(c => (c.grab ? c.grab.target : '')).join(' '),
    pp: XR.panelGroup.position.clone(), pr: yawOf(XR.panelGroup.quaternion, XR.panelGroup.rotation.y), rot: XR.rot.clone(), pq: XR.panelGroup.quaternion.clone() } : null),
  // shared rooms (shared.js): the clock is APP's, the shared state explore's target, and there are no effects
  collab: {
    APP, scene: () => (LOAD.done ? GL.scene : null), state: collabState, apply: v => { SFXQ.quiet++; try { return collabApply(v); } finally { SFXQ.quiet--; } }, view: collabView, setView: collabSetView,
    hover: i => { const c = XR.ctrls[i]; return c && c.hover ? c.ray.scale.z : 0; },
    panel(p, yaw, q) { xrPanelPose(p, yaw, q); },
    place(o, s, q) { XR.globeOff.fromArray(o); XR.size = s; xrSceneRot(q); },
  },
  // arrangements (tools/engine/SPEC.md): the story's own timeline as data, an arrangement laid over it, the one laid
  arrange: ARR_API,
  // (the engine's storyReturn lines for info and openStories, carried in this story's own copy of
  // the object, which keeps its own dispose: dive, its source, is still on tools/packages/check.mjs's INFO_TODO, a list a
  // new story never joins)
  // (the declared hook, the modularity review's row 7) what the shell reads of a story, as functions made once (T_END is a
  // let and building changes every frame; automatic quality reads building once a frame, so nothing is made per read):
  // its chapters, end and chapters' ends on the narration's clock, its camera, its sets still building between frames
  // (buildTurn's GL.jobPend) or waiting to go to the card (PRIME's queue), and its headset Stories screen. v: 1; the shell
  // gives a story without info the same members read through its peek, v: 0 (legacyInfo, docs/agents/shell.md)
  info: {
    v: 1,
    chapters: () => CH,
    end: () => T_END,
    chapterEnds: () => CH.map(c => narrT(c.b)),
    camera: () => GL.camera,
    building: () => !!(GL.jobPend === true || (typeof PRIME !== 'undefined' && PRIME.q.length)),
    inXR: () => !!XR.on,
    stories: () => !!XR.stories,
    inStory: () => !!XR.inStory,
  },
  // the one write: the headset's Stories screen opened where the shell hosts it (xrHomeOK), on the story's own panel at
  // once where it does not; inStory: the Stories screen's Back goes to the story. Whether the Stories screen is open
  openStories(inStory) { const k = typeof xrHomeOK !== 'function' || xrHomeOK(); XR.stories = k; XR.inStory = !k || !!inStory; return !!XR.stories; },
  // for tests and the browser console: HOST.cur.peek('APP.t')
  peek: src => eval(src),
  dispose() {
    // timers left running must not write into the next story's panes (they share ids) or build this one after all
    LOAD.gone = true; clearTimeout(LOAD.t); clearTimeout(xrMsg.t);
    if (GL.mo) GL.mo.disconnect();
    LENS.dispose();
    if (ZPANEL.el) ZPANEL.el.remove();   // (the read-out added to the shell's panel)
    if (XR.session) XR.session.removeEventListener('visibilitychange', xrVisibility);
    if (GL.scene) GL.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture) u.value.dispose(); m.dispose(); });
    });
    if (FORMS.dispose) FORMS.dispose();   // (last: the pictures and the data files, those still on their way too)
  },
};
});
