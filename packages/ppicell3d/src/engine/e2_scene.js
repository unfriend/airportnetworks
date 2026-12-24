//#extend -FRAME
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after it, what the
// frame does with this story's light (sets/look.js, LK) and lens (sets/lens.js, LENS): engine/e7_app.js calls it.
// (the beads and the links of the interactome stand in the cell, so the two always share one turn)
const FRAME = { net: 'cell' };
const LOOK = { on: false, focus: 3.5, o: { linear: false, half: 400, exp: 1 }, v: new THREE.Vector3(), w: new THREE.Vector3(), sz: new THREE.Vector2() };
// a frame, the sets being up to date: the time, whether the lens finishes the picture, how large a point is, where the camera
// is focused (what it looks at, or nearer: a set says how far in front of that, params lens_near)
function lookFrame(t, xr) {
  if (!LOOK.on) { LOOK.on = true; const bin = new THREE.BufferGeometry(); bin.addEventListener('dispose', () => { LENS.dispose(); LK.drop(); }); const m = new THREE.Mesh(bin, new THREE.MeshBasicMaterial()); m.visible = false; GL.scene.add(m); BACK.make(GL.scene); }
  GL.stars.visible = false; const o = LOOK.o; o.linear = !xr && LENS.step > 0 && LENS.ok !== false;
  if (xr) o.half = (typeof XR !== 'undefined' && XR.viewH ? XR.viewH : 1800) / 2; else { GL.renderer.getDrawingBufferSize(LOOK.sz); o.half = LOOK.sz.y / 2 * (o.linear ? LENS.scale(LOOK.sz) : 1); LOOK.focus = Math.max(.05, LOOK.v.copy(_vt).sub(GL.camera.position).length() * LOOK.near); let a = 0, w = 1e-4; LENS.soft = 0; for (const k in GL.sets) { const q = GL.sets[k], b = q.group.visible && q.uA ? q.uA.value : 0; a += b * (q.lens === undefined ? 1 : q.lens); w += b; LENS.soft = Math.max(LENS.soft, Math.min(1, 8 * b, 8 * (1 - b))); if (q.skin && b > 0) { const k = Math.min(1, Math.max(0, (b - .1) / .85)) * (q.skinK === undefined ? 1 : q.skinK); LOOK.focus += (Math.max(.3, q.group.getWorldPosition(LOOK.w).sub(GL.camera.position).length() - q.skin) - LOOK.focus) * k * k * (3 - 2 * k); } } LENS.aperture = LOOK.ap * (w > .01 ? a / w : 1); }
  LK.frame(t, o); BACK.frame(t, xr && !XR.clear, xr);
}
LOOK.near = .93; LOOK.ap = 1;
