//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, FX) and lens (LENS, the film layer): engine/e7_app.js calls them.
const LOOK = { on: false, eye: new THREE.Vector3(), o: { t: 0, ar: false, linear: false, eye: null, at: null } };
// once, with the scene made: the studio's backdrop in place of the stars; the story gone, the lens lets go of its targets and the model files of their memory
// (the shared dispose frees what hangs in the scene, so the backdrop's geometry says when)
function lookStage() {
  LOOK.on = true; LOOK.o.eye = LOOK.eye; LOOK.o.at = LENS.at;
  FX.stage(GL.scene).geometry.addEventListener('dispose', () => { LENS.dispose(); MODELS.dispose(); });
}
// a frame, the sets being up to date: the backdrop's colours from the sets on show, where the pool of light lies (behind
// the subject as you see it; in a headset as seen from the seat, so that it stays put when your head moves), the focus
function lookFrame(t, xr) {
  if (!LOOK.on) lookStage();
  GL.stars.visible = false;
  if (xr) { LOOK.eye.copy(GL.rig.position); LENS.at.set(0, 0, 0); GL.world.localToWorld(LENS.at); } else { LOOK.eye.setFromMatrixPosition(GL.camera.matrixWorld); LENS.at.copy(_vt); for (const k in GL.sets) { const g = GL.sets[k]; if (g.focus && g.group.visible) g.focus(LOOK.eye, LENS.at); } }   // (a set may say what the lens is set to: the near side of a globe, not its middle)
  LENS.aperture = 0.25; if (!xr) for (const k in GL.sets) { const g = GL.sets[k]; if (g.stop && g.group.visible) LENS.aperture *= 1 + (g.stop - 1) * g.uA.value; }   // (or how far it is stopped down: the tower's glass edges would blur what is seen through them)
  LOOK.o.t = t; LOOK.o.back = xr ? 1 : narrowK(); LOOK.o.ar = !!xr && !XR.clear; LOOK.o.linear = !xr && LENS.step > 0;
  FX.mix(GL.sets); FX.frame(LOOK.o);
}
// (in a headset no stars either: the backdrop is the story's own)
// ------------------------------------------------------------- the load --
// (the film layer's, tools/engine/SPEC.md; src/SPEC.md, section 7) What the twins do, the most wanted first: each list one twin's from beginning to end ('fx': the
// light's two pictures). Sets whose prep only waits for their files are not among them. And the files, in the order they are wanted
const TWIN_JOBS = [['fx'], ['net', 'mac', 'web'], ['dna'], ['atp', 'city'], ['crowd', 'team'], ['tower', 'tissue']];
const DATA_FILES = ['net', 'mac', 'web', 'dna', 'atp', 'city', 'crowd', 'team', 'loom', 'tower', 'body', 'tissue'];
