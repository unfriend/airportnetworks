//#extend -frame -init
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
  // (this story's own lines: the light's uniforms and the page's lens, engine/e2_scene.js; a headset is always drawn straight)
  lookFrame(tSet, xr);
  LENS.aperture += ((APP.mode === 'explore' ? .16 : .30) - LENS.aperture) * .08;   // (by hand nothing far from the middle is lost to the blur)
  if (xr || !LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, tSet)) GL.renderer.render(GL.scene, GL.camera);
  if (!xr) {
    GL.world.updateMatrixWorld(true);
    if (APP.mode === 'story') placeLabels(LBL.storyAll, L => (L.kind === 'story' ? fadeVal(ts, L.tIn, L.tOut, 0.5) * (S[L.set + '_a'] > 0.5 ? 1 : 0) : setLabelAlpha(L, S)));
    else placeLabels(LBL.exploreAll(), L => (L.kind === 'set' ? setLabelAlpha(L, S) : 1));
  }
  window.__frames = (window.__frames || 0) + 1;
}

// everything goes to the graphics card while the story loads: each mesh drawn once, with each of its materials, into a target of one
// pixel by a camera that looks away. Without it the cell's 7 MB went there in the frame it first showed (251 ms on a Quest 3). A load
// step in slices: true while some are left
function sendOn() {
  const r = GL.renderer, t0 = performance.now(); let W = LOAD.send;
  if (!W) { W = LOAD.send = { q: [], sc: new THREE.Scene(), cam: new THREE.PerspectiveCamera(50, 1, .1, 10), rt: new THREE.WebGLRenderTarget(1, 1) }; W.cam.position.set(0, 1e5, 0); W.cam.lookAt(0, 2e5, 0); W.cam.updateMatrixWorld(); for (const k in GL.sets) GL.sets[k].group.traverse(o => { if (o.geometry && o.material) for (const m of [o.material].concat(o.userData.alt || [])) W.q.push([o, m]); }); }
  const was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear; r.xr.enabled = false; r.autoClear = false;
  try {
    r.setRenderTarget(W.rt);
    while (W.q.length && performance.now() - t0 < 24) { const [o, m] = W.q.shift(), m0 = o.material, v = o.visible; o.material = m; o.visible = true; W.sc.children = [o]; try { r.render(W.sc, W.cam); } finally { o.material = m0; o.visible = v; } }
  } catch (e) { W.q.length = 0; console.warn('send: stopped', e); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; W.sc.children = []; }
  if (!W.q.length) { W.rt.dispose(); LOAD.send = null; return false; }
  return true;
}

function init() {
  const S = LOAD.steps, n = SET_ORDER.length;
  S.push(['Setting up the scene', () => buildScene($('#gl')), true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, () => buildSet(k), true], [l, () => warm(GL.sets[k].group)]); });
  S.push(['Putting the scenes together', sceneJoin, true], ['Putting the scenes together', () => warm(GL.scene)],
    ['Setting up the camera', () => LENS.warm(GL.renderer) === true, true],   // (this story's own step)
    ['Setting up the camera', sendOn, true],
    ['Writing the story', () => {
      resize();
      window.addEventListener('resize', resize);
      buildDefaults(); Object.assign(XS, DEF);
      for (const k of SET_ORDER) GL.sets[k].setAlpha(0);
      buildStory(); buildSetLabels(); buildTimeline();
      arrLoad();   // (the story's arrangement, where it has one: tools/engine/SPEC.md)
    }],
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); }],
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrWarm(); LOAD.done = true; initEnd(); }]);
  if (HOST.progress) HOST.progress(0, S.length, S[0][0]);
  loadStep();
}
