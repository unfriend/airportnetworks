//#extend -FRAME
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, LK) and lens (sets/lens.js, LENS): engine/e7_app.js calls it.
// (every set stands alone)
const FRAME = {};
const LOOK = { on: false, focus: 3.5, o: { linear: false, half: 400, exp: 1 }, v: new THREE.Vector3(), w: new THREE.Vector3(), sz: new THREE.Vector2() };
// a frame, the sets being up to date: the time, whether the lens finishes the picture, how large a point is, where the camera
// is focused (what it looks at, or nearer: a set says how far in front of that, params lens_near)
function lookFrame(t, xr) {
  if (!LOOK.on) { LOOK.on = true; const bin = new THREE.BufferGeometry(); bin.addEventListener('dispose', () => { LENS.dispose(); LK.drop(); }); const m = new THREE.Mesh(bin, new THREE.MeshBasicMaterial()); m.visible = false; GL.scene.add(m); BACK.make(GL.scene); }
  GL.stars.visible = false; const o = LOOK.o; o.linear = !xr && LENS.step > 0 && LENS.ok !== false;
  if (xr) o.half = (typeof XR !== 'undefined' && XR.viewH ? XR.viewH : 1800) / 2; else { GL.renderer.getDrawingBufferSize(LOOK.sz); o.half = LOOK.sz.y / 2; LOOK.focus = Math.max(.05, LOOK.v.copy(_vt).sub(GL.camera.position).length() * LOOK.near); LOOK.w.copy(_vt).project(GL.camera); LENS.mid.set(.5, GL.wide ? .5 : clamp(LOOK.w.y * .5 + .5, .5, .85)); const W_ = GL.sets.sea; LENS.sky = W_ && W_.group.visible && W_.uA && W_.uA.value > .5 ? 1 : .1; let a = 0, w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; a += b * (q.lens === undefined ? 1 : q.lens); w += b; bk += b * (q.back === undefined ? 1 : q.back); if (q.skin && b > .5) LOOK.focus = Math.max(.3, q.group.getWorldPosition(LOOK.w).sub(GL.camera.position).length() - q.skin); if (q.sharp && b > .5) LOOK.focus += (Math.max(.3, q.sharp[0]) - LOOK.focus) * q.sharp[1]; } LENS.aperture = LOOK.ap * (w > .01 ? a / w : 1); BACK.k.value += ((w > .01 ? bk / w : 0) - BACK.k.value) * .06; }
  // the round edge of a floating scene, each scene's own: the story turns a scene about its upright to follow the one before (setYaw), and its edge with it
  const near = xr && !XR.inW, far = near ? .47 * XR.size / Math.max(XR.R, 1e-4) : 1e6; for (const k in GL.sets) { const q = GL.sets[k]; if (!q.uRound) continue; const a = q.group.rotation.y, c = Math.cos(a), n = Math.sin(a), T = near ? XR.target : LOOK.v.set(0, 0, 0); q.uRound.value.set(c * T.x - n * T.z, T.y, n * T.x + c * T.z, far); }
  if (xr) { let w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; w += b; bk += b * (q.back === undefined ? 1 : q.back); } if (w > .01) BACK.k.value += (bk / w - BACK.k.value) * .03; }
  o.ar = xr && !XR.clear; LK.frame(t, o); BACK.frame(t, xr && !XR.clear, xr);
}
// the page's card and look (the engine's part pageCard): its darkness behind the picture; low: a low window's card scrolls only once what has been said does not fit
//#use pageCard
const PAGECARD = pageCard({ back: 0x030309, low: 'said' });
LOOK.near = .93; LOOK.ap = 1;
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
