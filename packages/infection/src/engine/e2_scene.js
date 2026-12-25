//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, FX) and lens (sets/lens.js, LENS): engine/e7_app.js calls them.
const LOOK = { on: false, eye: new THREE.Vector3(), o: { t: 0, ar: false, linear: false, eye: null, at: null } };
// once, with the scene made: the studio's backdrop in place of the stars; the story gone, the lens lets go of its targets and the model files of their memory
// (the shared dispose frees what hangs in the scene, so the backdrop's geometry says when)
function lookStage() {
  LOOK.on = true; LENS.after = [GL.sets.trip.group]; LOOK.o.eye = LOOK.eye; LOOK.o.at = LENS.at;
  FX.stage(GL.scene).geometry.addEventListener('dispose', () => { LENS.dispose(); MODELS.dispose(); });
}
// a frame, the sets being up to date: the backdrop's colours from the sets on show, where the pool of light lies (behind
// the subject as you see it; in a headset as seen from the seat, so that it stays put when your head moves), the focus
function lookFrame(t, xr) {
  if (!LOOK.on) lookStage();
  GL.stars.visible = false;
  if (xr) { LOOK.eye.copy(GL.rig.position); LENS.at.set(0, 0, 0); GL.world.localToWorld(LENS.at); } else { LOOK.eye.setFromMatrixPosition(GL.camera.matrixWorld); LENS.at.copy(_vt); for (const k in GL.sets) { const g = GL.sets[k]; if (g.focus && g.group.visible) g.focus(LOOK.eye, LENS.at); } }   // (a set may say what the lens is set to: focus(eye, at) moves at)
  LENS.aperture = 0.25; if (!xr) for (const k in GL.sets) { const g = GL.sets[k]; if (g.stop && g.group.visible) LENS.aperture *= 1 + (g.stop - 1) * g.uA.value; }   // (or how far it is stopped down: stop, 0 to 1)
  LOOK.o.t = t; LOOK.o.back = xr ? 1 : narrowK() * (APP.mode === 'explore' ? TRIP.room.k : 1); LOOK.o.ar = !!xr && !XR.clear; LOOK.o.hs = !!xr;   /* (in full VR too: a headset draws the coarser of two shapes) */
  LOOK.o.linear = !xr && LENS.step > 0;
  FX.mix(GL.sets); FX.frame(LOOK.o);
}
// (in a headset no stars either: the backdrop is the story's own)
// ------------------------------------------------------------- the load --
// (The future, remade: its src/SPEC.md, section 7; the functions: engine/e7_app.js. The names stand here, since the default's own last lines come after everything
// that file has.) What a step of LOAD may give besides true (more to do) and nothing (done): LOAD_REST, enough for one frame (it has
// sent the card much, or done one thing that cannot be cut): the turn is over where there are frames to keep; LOAD_WAIT, it waits
// for a file, a twin or the driver. Or a generator, which gives the same at each yield (nothing: true).
const LOAD_REST = 'rest', LOAD_WAIT = 'wait';
// ses, at: the session whose frames are kept and when its last came; ms: what of a frame the load takes; ready: the sets whose prep is through;
// one: the next turn does one thing that cannot be cut, so nothing else is put in it; part: how much of the step is done; btn: the buttons held back
const PACE = { ses: null, at: -1e9, ms: 4, due: false, said: -1e9, ch: null, run: null, one: false, part: 0, ready: new Set(), btn: [], wait: 0 };
// what goes to the card: q, pictures and numbers on their way there, a strip a turn; ask, things whose programs are not asked for yet; draw, those
// that are, each to be drawn once; seen, whatever has been found before; the rest is what they are drawn with, unseen
const SEND = { q: [], ask: [], draw: [], seen: new Set(), all: 0, sc: null, cam: null, rt: null, put: null, put2: null };
// (a story left before its load is through: its Workers end, its targets go; the shared dispose frees what hangs in the scene, the stars first of all)
function loadTidy() {
  MODELS.dispose(); SEND.q.length = SEND.ask.length = SEND.draw.length = 0; SEND.seen.clear(); if (SEND.rt) SEND.rt.dispose(); SEND.rt = null;
  for (const h of [SEND.put, SEND.put2]) if (h) { h.material.dispose(); if (h === SEND.put2) h.geometry.dispose(); } SEND.put = SEND.put2 = null;
  if (PACE.ch) { PACE.ch.port1.onmessage = null; PACE.ch.port1.close(); PACE.ch = null; }
}
// what the twins do, the most wanted first: each list one twin's from beginning to end ('fx': the light's two pictures). A set whose prep works something out
// (MODELS.away) says so beside itself, SETS.<name>.heavy = true, and is then done in a twin; one that also looks into its file's pictures there says
// SETS.<name>.pics = true. The data files are read off the package's index: a new data/<name>.bin needs nothing here
const twinJobs = () => [['fx']].concat(SET_ORDER.filter(k => SETS[k].heavy).map(k => [k]));
const dataFiles = () => Object.keys((pkgMeta() || {}).files || {}).map(f => (/^data\/([\w-]+)\.bin$/.exec(f) || [])[1]).filter(Boolean);
