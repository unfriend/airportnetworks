//#extend -frame -init -applyTheme
// The default app (tools/engine/defaults/e7_app.js) with two of its parts as this story's own copies (a change to the engine's
// parts is brought over by hand), each with its own lines marked: frame, for the light and the lens (engine/e2_scene.js,
// sets/lens.js), and init, for a load step in which the lens compiles its shaders.
// a frame of the story or of explore mode. The story's hooks: frameLife() (a life-size view, which stands neither further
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
    updateStoryDOM(ts); cardFit(ST.items.find(x => x.ch === curCh), ts);   // (this story's own: the card's height)
    updateTimeline(APP.t, APP.playing); if (!xr) namesFit();
  } else {
    const pn = performance.now();
    if (CARD.on) cardFit();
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
  // (this story's own lines: the light's uniforms and the page's lens, engine/e2_scene.js; a headset is always drawn straight)
  lookFrame(tSet, xr);
  if (xr || !LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, tSet)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

// The page's own look, a film's (from The living network, packages/airports3d): dark glass and light words whichever of the shell's looks the
// device has, the card as tall as what it says so far. The rules stand in #labels, which the shell empties when the story goes.
function pageCss() { return `
#top, #panel, #bar, #tip { --panel: rgba(9, 14, 24, 0.7); --panel-solid: #0c1420; --ink: #e8eef7; --muted: #a4b3c7; --faint: #76869c; --line: rgba(160, 178, 202, 0.2); --chip: rgba(160, 178, 202, 0.12);
  --cyan: #46d9ff; --magenta: #ff5ad9; --violet: #b3a4ff; --teal: #38e6c7; --amber: #ffb43b; --red: #ff6a5b; --green: #3ee08f; --focus: #46d9ff; color: var(--ink); color-scheme: dark; }
#panel { backdrop-filter: blur(22px) saturate(1.15); -webkit-backdrop-filter: blur(22px) saturate(1.15); }
#panel, #top .btn, #play { box-shadow: inset 0 0 0 1px rgba(160, 178, 202, 0.1); }
#top .btn, #play { border-color: transparent; }
#story p { text-wrap: pretty; } #story h2 { text-wrap: balance; }
@media (min-width: 900px) {
  body:not(.focus) #panel { width: clamp(330px, 29vw, 412px); padding: 20px 22px 20px; font-size: 15.5px; line-height: 1.5; }
  body:not(.focus):not(.arr-ed) #panel { bottom: auto; max-height: calc(100dvh - 150px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)); }
  body:not(.focus):not(.exploring) #panel { transition: height 0.55s cubic-bezier(0.3, 0, 0.2, 1), opacity 0.6s; }
  body:not(.focus) #panel[data-card] { overflow: hidden; overflow: clip; }   /* (clip: nothing can scroll it; hidden for an old browser) */
  body:not(.focus) #panel[data-card] #slides { position: absolute; left: 22px; right: 22px; bottom: 14px; margin: 0; padding: 0; border: 0; }
  #story h1 { font-size: 40px; margin: 4px 0 12px; } #story h2 { font-size: 28px; margin: 0 0 12px; } #story .lede { font-size: 18px; margin-bottom: 14px; }
  #story .credits { font-size: 12px; margin: 0; }
  #btnSlides { background: none; border-color: transparent; padding: 4px 0; opacity: 0.8; } #btnSlides:hover, #btnSlides:focus-visible { opacity: 1; color: var(--ink); }
}
@media (min-width: 900px) and (max-height: 730px) {
  body:not(.focus) #panel { padding: 15px 18px 14px; font-size: 14px; line-height: 1.42; }
  body:not(.focus) #panel[data-card] #slides { left: 18px; right: 18px; bottom: 8px; }
  #story h1 { font-size: 34px; } #story h2 { font-size: 24px; margin-bottom: 8px; } #story .lede { font-size: 16px; } #story p { margin-bottom: 9px; }
}
@media (prefers-reduced-motion: reduce) { #panel { transition: none !important; } }
#track .name { transform: none; transition: opacity 0.25s; }
`; }
function pageLook() {
  const el = document.createElement('div'), css = document.createElement('style'); css.textContent = pageCss();
  el.style.cssText = 'position: absolute; inset: 0; background: linear-gradient(to top, rgba(3, 3, 9, 0.86), rgba(3, 3, 9, 0.70) 44px, rgba(3, 3, 9, 0.28) 92px, rgba(3, 3, 9, 0) 150px), linear-gradient(to bottom, rgba(3, 3, 9, 0.6), rgba(3, 3, 9, 0.32) 40px, rgba(3, 3, 9, 0) 90px)';
  $('#labels').prepend(css, el); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { NAMES.at = ''; CARD.n = -1; PAGE.wake = 1; });
}
// The chapters' names under the timeline, none over another: each at its tick, moved left where the next one's needs the
// room, and left out where there is still none (the chapter on show keeps its name)
function namesFit() {
  const tr = $('#track'), W = tr.clientWidth, cur = (CH.find(c => APP.t >= c.na && APP.t < c.nb) || CH[CH.length - 1]).key;
  if (!W || CH.length < 2) return;
  if (cur === NAMES.k && NAMES.at === W + LANG && NAMES.els && NAMES.els[0].isConnected) return;
  if (NAMES.at !== W + LANG || !NAMES.els || !NAMES.els[0].isConnected) { NAMES.els = [...tr.querySelectorAll('.name')]; NAMES.w = NAMES.els.map(e => e.offsetWidth * 1.06 + 2); }   // (the one on show is bold, a little wider)
  NAMES.k = cur; NAMES.at = W + LANG;
  const E = NAMES.els, w = NAMES.w, x = E.map(e => parseFloat(e.style.left) / 100 * W), at = x.map(v => v + 4), on = E.map(() => true), gap = 9;
  for (let i = E.length - 1, end = W; i >= 0; i--) { at[i] = Math.max(x[i] - w[i] * 0.72, Math.min(at[i], end - w[i])); end = at[i] - gap; }
  const now = E.findIndex(e => e.dataset.k === cur);
  for (let i = 0, end = -1e9; i < E.length; i++) { on[i] = i === now || (at[i] >= end - 1 && !(now > i && at[i] + w[i] + gap > at[now] + 1)); if (on[i]) end = at[i] + w[i] + gap; }
  E.forEach((e, i) => { e.style.transform = `translateX(${(at[i] - x[i]).toFixed(1)}px)`; e.style.opacity = on[i] ? '' : 0; });
}
// the card: its height the last line's foot, a moment before the voice gets there
function cardFit(it, t) {
  const p = $('#panel'), on = APP.mode === 'story' && GL.wide && !GL.bare && !document.body.classList.contains('arr-ed'), C = CARD;
  if (!on) { if (C.on) { C.on = false; C.n = -1; delete p.dataset.card; p.style.height = p.style.opacity = ''; } return; }
  const leap = Math.abs(t - C.t) > 0.6; C.t = t;      // (a jump along the timeline: the new card stands at once)
  // (the card is half a second ahead of the voice: it has made room by the time a line comes in)
  const due = e => e.o > 0 || (t > e.at - 0.5 && t < e.at);
  let n = 0;
  for (const e of it.els) if (due(e)) n++;
  const row = $('#slides'), s = (row && row.dataset.s) || '', w = window.innerWidth, h = window.innerHeight;
  if (C.on && C.ch === it && C.n === n && C.w === w && C.h === h && C.s === s) return;
  const first = !C.on || leap; Object.assign(C, { on: true, ch: it, n, w, h, s });
  p.dataset.card = '';
  const cs = getComputedStyle(p), most = parseFloat(cs.maxHeight) || 1e9, foot = parseFloat(cs.paddingBottom) + (row && !row.hidden ? row.offsetHeight + 10 : 0), end = el => { const b = el.closest('ul') || el; return b.offsetTop + b.offsetHeight; };
  let to = 0, all = 0;
  for (const e of it.els) { const y = end(e.el); all = Math.max(all, y); if (due(e)) to = Math.max(to, y); }
  if (to + foot > most + 1) delete p.dataset.card;   // (too low a window: it scrolls)
  if (first) p.style.transition = 'none';
  if (to) p.style.height = Math.round(Math.min(p.dataset.card === undefined ? all + foot + 40 : to + foot, most)) + 'px';
  p.style.opacity = to ? 1 : 0;
  if (first) { void p.offsetHeight; p.style.transition = ''; }
}

function applyTheme() {
  if (!GL.renderer) return;
  if (XR.on && !XR.clear) GL.renderer.setClearColor(0x000000, 0); else GL.renderer.setClearColor(0x030309, 1);
}
function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)], [l, () => LK.settle(GL.renderer, GL.sets[k].group)]); });   // (settle: this story's own step)
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => LENS.warm(GL.renderer) === true, true],   // (this story's own step)
    ['Getting every scene ready', () => SIGHT.step(), true],   // (this story's own step)
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); exploreGlide(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); pageLook(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
// (explore mode opens on the camera of the story, and says which view it is: a slow glide there, so that both are true)
function exploreGlide() { const enter = APP.enterExplore; APP.enterExplore = function () { const was = this.mode; enter.call(this); if (was !== 'explore') { for (const c of ctlsOf(X.scene)) if (!c.like) X.ctl[X.scene][c.key] = c.options[0][0]; renderAll(); } if (was !== 'explore' && !XR.on) flyTo(homeView(X.scene), 3.4); }; }
// ------------------------------------------------------- standing in it --
// In a headset two scenes are as big as in life, and you stand in them (the engine's xrStandIn, at once: the scenes change in the dark): the school,
// 6.4 m from its middle, where the shark passes two metres in front of you; and the crowd at night, in the gap in front of the one with the first candle. In
// passthrough, and in every other scene, the scene floats in front of you as in the other stories.
let XR_IN = 1, standK = '';
const STAND = { sea: [30, 0, 6.4, 0, -.35, 0], you: null };
function xrStand() {
  XR.inW = 0; if (!XR.clear) return false;
  let b = 0; for (const k in GL.sets) { const s = GL.sets[k], a = s.group.visible && s.uA ? s.uA.value : 0; if (a > b) { b = a; standK = k; } }
  const Y = GL.sets.you; if (!STAND.you && Y) { const e = Y.eyeAt(Y.FRONT, 2.65, 1.62); STAND.you = [Y.FRONT * 57.29578, 0, Math.hypot(e[0], e[2]), 0, e[1], 0]; }
  const v = STAND[standK]; if (!v) return false; XR.inW = 1; XR_IN = standK === 'you' ? 1 / Y.U : 1; return v;
}
