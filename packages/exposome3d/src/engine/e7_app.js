//#extend -init -loadStep -warm
// The default app (tools/engine/defaults/e7_app.js) with the film layer's load in place of its init and loadStep, warm left out: a load that keeps a
// headset's frames (tools/engine/SPEC.md, "The film layer"). The frame is the engine's, this story's lines in its openings
// (tools/engine/SPEC.md, "The openings in frame and init").
// the picture: what explore mode picked put away in the story; the light and the backdrop; then on the page the lens, unless it is
// off (a headset is drawn straight)
function frameDraw(S, t, dt, xr) { showPicked(); lookFrame(t, xr); return !xr && LENS.draw(GL.renderer, GL.scene, GL.camera, t, dt); }
// in a headset a flat sheet seen with its left side nearer is turned a little the other way (xrAside, engine/e5_xr.js)
function frameView(v, dt, xr) { return xr ? xrAside(v) : v; }

//#use loadTurns loadSend loadFilm
// (the bracket engine/e1_head.js opens closed here; the default's own last line closes an empty function)
})), void (function () {
