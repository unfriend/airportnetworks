//#extend
// The default app (tools/engine/defaults/e7_app.js) with this story's lines in the engine's frame and init (tools/engine/SPEC.md,
// "The openings in frame and init"); the page's card is the engine's too (PAGECARD, engine/e2_scene.js).
// a frame's picture: the light's uniforms, then on the page the lens (engine/e2_scene.js, sets/lens.js); a headset is drawn straight
function frameDraw(S, t, dt, xr) { lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, LOOK.focus, t); }
// the load's own steps: each set's light once it is there; the lens' shaders, a few a turn; every part of every scene drawn once, unseen
function loadMore(at, label, k) {
  if (at === 'set') return [[label, () => LK.settle(GL.renderer, GL.sets[k].group)]];
  return [['Setting up the camera', () => LENS.warm(GL.renderer) === true, true], ['Getting every scene ready', () => SIGHT.step(), true]];
}
