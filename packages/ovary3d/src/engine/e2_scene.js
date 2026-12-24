//#extend
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, FX) and lens (sets/lens.js, LENS): engine/e7_app.js calls them.
const LOOK = { on: false, eye: new THREE.Vector3(), o: { t: 0, ar: false, linear: false, eye: null, at: null } };
// once, with the scene made: the studio's backdrop in place of the stars; the story gone, the lens lets go of its targets and the model files of their memory
// (the shared dispose frees what hangs in the scene, so the backdrop's geometry says when)
function lookStage() {
  LOOK.on = true; LOOK.o.eye = LOOK.eye; LOOK.o.at = LENS.at;
  FX.stage(GL.scene).geometry.addEventListener('dispose', () => { LENS.dispose(); MODELS.dispose(); });
}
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
// Every part of every scene drawn once while the story loads, with both its materials (sets/look.js, show), unseen: into a small target by a camera
// that looks away. A Quest finishes a program and takes a part's buffers at its first draw: 192 ms at the switch's first frame before this
// (headset run 23 December 2026). SIGHT.step() does 40 ms of it and is true while there is more.
const SIGHT = { q: null, rt: null, cam: null, off: false, sc: null,
  step() {
    if (SIGHT.off) return false; const r = GL.renderer, t0 = performance.now(), F = SIGHT;
    if (!F.q) { F.q = []; for (const k of SET_ORDER) GL.sets[k].group.traverse(o => { if (!o.geometry || !o.material || !(o.isMesh || o.isPoints || o.isLine)) return; for (const m of new Set([].concat(o.material, o.userData.alt || []))) F.q.push([o, m]); }); F.rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4 }); F.cam = new THREE.PerspectiveCamera(50, 1, .1, 10); F.cam.position.set(0, 1e5, 0); F.cam.lookAt(0, 2e5, 0); F.cam.updateMatrixWorld(); F.sc = new THREE.Scene(); }
    const was = r.getRenderTarget(), xr = r.xr.enabled, ar = r.autoClear;
    try {
      r.xr.enabled = false; r.autoClear = false; r.setRenderTarget(F.rt);
      while (F.q.length && performance.now() - t0 < 40) { const [o, m] = F.q.shift(), par = o.parent, m0 = o.material, vis = o.visible, cull = o.frustumCulled; F.sc.add(o); o.material = m; o.visible = true; o.frustumCulled = false; try { r.render(F.sc, F.cam); } finally { o.material = m0; o.visible = vis; o.frustumCulled = cull; F.sc.remove(o); par.add(o); } }
      if (F.q.length) return true; r.getContext().finish();
    } catch (e) { console.warn('first: stopped', e); } finally { r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = ar; }
    F.q = null; if (F.rt) F.rt.dispose(); F.rt = F.sc = null; return false;
  } };
