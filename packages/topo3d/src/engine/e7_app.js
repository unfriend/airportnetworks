//#extend
// The default app (tools/engine/defaults/e7_app.js) with this story's lines in the engine's frame and init (tools/engine/SPEC.md,
// "The openings in frame and init").
// a frame's picture: the light's uniforms, then on the page the lens (engine/e2_scene.js, sets/lens.js); a headset is drawn straight
function frameDraw(S, t, dt, xr) {
  lookFrame(t, xr);
  LENS.aperture += ((APP.mode === 'explore' ? .16 : .30) - LENS.aperture) * .08;   // (by hand nothing far from the middle is lost to the blur)
  return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, t);
}
// the load's own steps: the lens' shaders, a few a turn, then every mesh to the card
function loadMore(at) { return at === 'scenes' && [['Setting up the camera', () => LENS.warm(GL.renderer) === true, true], ['Setting up the camera', sendOn, true]]; }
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
