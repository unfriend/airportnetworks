//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, FX) and lens (sets/lens.js, LENS): engine/e7_app.js calls them.
const LOOK = { on: false, back: null, eye: new THREE.Vector3(), o: { t: 0, ar: false, linear: false, eye: null, at: null } };
// once, with the scene made: the studio's backdrop in place of the stars; the story gone, the lens lets go of its targets and the model files of their memory
// (the shared dispose frees what hangs in the scene, so the backdrop's geometry says when)
function lookStage() {
  if (LOOK.on) return; LOOK.on = true; LOOK.o.eye = LOOK.eye; LOOK.o.at = LENS.at;
  LOOK.back = FX.stage(GL.scene); FX.plain(LOOK.back.material, LOOK.back); LOOK.back.geometry.addEventListener('dispose', () => { loadGone(); LENS.dispose(); MODELS.dispose(); AWAY.dispose(); });
}
// as a frame of the story at t would set the light, for the load's own unseen frames (sets/calm.js)
const loadLook = (t, S) => lookFrame(t, true, S, 0);
// a frame, the sets being up to date: the backdrop's colours from the sets on show, where the pool of light lies (behind
// the subject as you see it; in a headset as seen from the seat, so that it stays put when your head moves), the focus
function lookFrame(t, xr, S, dt) {
  if (!LOOK.on) lookStage();
  GL.stars.visible = false;
  if (xr) { LOOK.eye.copy(GL.rig.position); LENS.at.set(0, 0, 0); GL.world.localToWorld(LENS.at); } else { LOOK.eye.setFromMatrixPosition(GL.camera.matrixWorld); LENS.at.copy(_vt); for (const k in GL.sets) { const g = GL.sets[k]; if (g.focus && g.group.visible) g.focus(LOOK.eye, LENS.at); } }   // (a set may say what the lens is set to: the near side of a globe, not its middle)
  LENS.aperture = 0.25; if (!xr) for (const k in GL.sets) { const g = GL.sets[k]; if (g.stop && g.group.visible) LENS.aperture *= 1 + (g.stop - 1) * g.uA.value; }   // (or how far it is stopped down: the tower's glass edges would blur what is seen through them)
  LOOK.o.t = t; LOOK.o.back = xr ? 1 : narrowK(); LOOK.o.ar = !!xr && !XR.clear; LOOK.o.linear = !xr && LENS.step > 0;
  FX.mix(GL.sets, APP.mode === 'story' && storyT(APP.t) < 3 ? 0 : 1); FX.frame(LOOK.o);
  const P = GL.sets.place; P.group.visible = true; LOOK.S = S; P.follow(S, APP.mode === 'story' ? '' : X.scene, dt, LOOK.o.ar, xr || !!GL.seat, GL.sets);   // (what stands round the scenes)
}
// (in a headset no stars either: the backdrop is the story's own)
// the chapters' names under the timeline and the page's card (engine/e7_app.js: namesFit, cardFit)
const NAMES = { k: '', at: '', els: null, w: null };
const CARD = { on: false, ch: null, n: -1, w: 0, h: 0, s: '', t: 0 };
// the model files, in the order the load wants them (engine/e7_app.js, init)
const FILES = ['shaders', 'organ', 'organskin', 'organplace', 'room', 'egg', 'mark', 'people', 'bench', 'page', 'grove', 'place'];
{ const go = xrStart; xrStart = mode => (LOAD.done ? go(mode) : undefined); }   // (Enter VR and AR only once the load is through: sets/calm.js, btnHold)
