//#extend film -frameSets -frameDraw -labelEnd -benchHide
// the picture: what explore mode picked put away in the story, a walk worked out bit by bit; the light and the backdrop; then on
// the page the lens, unless it is off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { showPicked(); walkOn(); lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }
