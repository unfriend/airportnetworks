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
  if (xr) o.half = (typeof XR !== 'undefined' && XR.viewH ? XR.viewH : 1800) / 2; else { GL.renderer.getDrawingBufferSize(LOOK.sz); o.half = LOOK.sz.y / 2; LOOK.focus = Math.max(.05, LOOK.v.copy(_vt).sub(GL.camera.position).length() * LOOK.near); let a = 0, w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; a += b * (q.lens === undefined ? 1 : q.lens); w += b; bk += b * (q.back === undefined ? 1 : q.back); if (q.skin && b > .5) LOOK.focus = Math.max(.3, q.group.getWorldPosition(LOOK.w).sub(GL.camera.position).length() - q.skin); } LENS.aperture = LOOK.ap * (w > .01 ? a / w : 1); BACK.k.value += ((w > .01 ? bk / w : 0) - BACK.k.value) * .06; }
  if (xr) { let w = 1e-4, bk = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; w += b; bk += b * (q.back === undefined ? 1 : q.back); } if (w > .01) BACK.k.value += (bk / w - BACK.k.value) * .03; }
  o.ar = xr && !XR.clear; LK.frame(t, o); BACK.frame(t, xr && !XR.clear, xr);
}
// (the page's own look, engine/e7_app.js: the chapters' names under the timeline, the card)
const NAMES = { k: '', at: '', els: null, w: null };
const CARD = { on: false, ch: null, n: -1, w: 0, h: 0, s: '', t: 0 };
LOOK.near = .93; LOOK.ap = 1;
