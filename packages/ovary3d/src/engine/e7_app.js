//#extend -init -loadStep -warm
// The default app (tools/engine/defaults/e7_app.js) with this story's own init: a load in steps so small that a headset keeps its frames
// through it (sets/calm.js, which has loadStep; a change to the engine's parts is brought over by hand). The frame is the engine's, this story's lines in its
// openings (tools/engine/SPEC.md, "The openings in frame and init"); the page's card is the engine's too (PAGECARD, engine/e2_scene.js).
// once every set is in its place: the ovary and the page, each at its own place while the one goes and the other comes (engine/e5_xr.js)
function frameSets(at, S, t, dt, xr) { if (at === 'after') xrApart(xr); }
// the picture: the light and the backdrop, then on the page the lens, unless it is off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { lookFrame(t, xr, S, dt); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }
// The load (sets/calm.js; src/README.md, "The opening"): the scene; the files on their way, the programs' texts first, and their asking begun (askTexts, askTurn); the light's own pictures; then
// scene by scene, as soon as its own files are in, its shapes (loadSet) and it to the card (loadSend); then the story, explore mode and the panels; each thing drawn once, as its program comes
// (loadFirst); the whole story gone through once, unseen (loadThrough). Seeking never builds.
// A step: [its words, what it does, a failure in it means no WebGL, how long it takes beside the others, it gives the card something to do and waits while a program is on its way there]
function init() {
  const S = LOAD.steps, n = SET_ORDER.length, light = 'Setting up the light';
  S.push(['Setting up the scene', function* () { MODELS.get('shaders'); yield; buildScene($('#gl')); yield LOAD_REST; for (const f of FILES) { MODELS.get(f); yield; } }, true],
    ['Setting up the scene', function* () { while (!MODELS.done('shaders')) yield LOAD_WAIT; yield* askTexts(); }, true, 2],
    [light, function* () { while (!FX.prep(loadPaced() ? 3 : 12)) yield LOAD_WAIT; }, true, 4], [light, function* () { lookStage(); yield* loadSend(LOOK.back); }, true, 1, true]);
  SET_ORDER.forEach((k, i) => { const l = `Building the scenes: ${i + 1} of ${n}`; S.push([l, function* () { if (SETS[k].prep) while (!SETS[k].prep(loadPaced() ? 3 : 12)) yield LOAD_WAIT; }, true, 2], [l, () => loadSet(k), true, 6], [l, () => loadSend(GL.sets[k].group), true, 3, true]); });
  S.push(['Putting the scenes together', sceneJoin, true],
    ['Setting up the camera', () => (HOST.session ? false : LENS.warm(GL.renderer) === true), true],   // (the page's own: a headset draws without it)
    ['Writing the story', () => { resize(); window.addEventListener('resize', resize); buildDefaults(); Object.assign(XS, DEF); for (const k of SET_ORDER) GL.sets[k].setAlpha(0); }],
    ['Writing the story', () => { buildStory(); }], ['Writing the story', () => { buildSetLabels(); }],
    ['Writing the story', () => { buildTimeline(); arrLoad(); }],   // (arrLoad: the story's arrangement, where it has one: tools/engine/SPEC.md)
    ['Setting up explore mode', () => { buildExplore(); bindCanvas(); const go = APP.enterExplore; APP.enterExplore = function () { const was = this.mode; go.call(this); if (was !== 'explore') exploreFrom(); }; }],   // (this story's own: the tab that goes with the scene, engine/e4_explore.js)
    ['Sampling the scene for the headset', () => typeof xrLoadPrep === 'function' && xrLoadPrep()],   // (v236: in slices, not in the first frames)
    ['Making the headset panels', () => { audioInit(); xrSetup(); xrPanelLow(); btnHold(); }],
    // (its kinds of material made, and asked for one by one with the rest, loadKinds: not all at once)
    ['Making the headset panels', () => { const r = GL.renderer, go = r.compile; r.compile = () => {}; try { xrWarm(); } finally { r.compile = go; } }],
    ['Making the headset panels', () => loadSend(loadKinds()), true, 1, true],
    ['Making the headset panels', () => { PAGECARD.look(); }], ['Making the headset panels', loadPanels, true, 2, true], ['Making the headset panels', loadLabels, true, 2, true],
    ['Preparing the graphics', loadFirst, true, 40], ['Preparing the graphics', loadThrough, true, 4, true], ['Preparing the graphics', loadOnce, true, 1, true],
    ['Opening the diary', function* () { yield LOAD_REST; LOAD.done = true; btnHold(true); initEnd(); loadEnd(); }]);   // (a frame first, for the card's last words)
  loadSay();
  if (HOST.session) loadNext(); else loadStep();   // (in a headset the first turn too waits for a frame)
}
// (a panel that shows something else by now than what loadPanels painted is painted again)
function loadEnd() { if (XR.last && XR.on) [XR.main, XR.foot].forEach((P, i) => { P.last = XR.last[i]; }); }
