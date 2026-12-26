//#extend film -frameSets -frameDraw -labelEnd -benchHide
// the picture: what explore mode picked put away in the story; the light and the backdrop; then on the page the lens, unless it is
// off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { showPicked(); lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }
// in a headset a flat sheet seen with its left side nearer is turned a little the other way (xrAside, engine/e5_xr.js)
function frameView(v, dt, xr) { return xr ? xrAside(v) : v; }
