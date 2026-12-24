//#extend -xrZoom
// The default headset parts, and how large the one view of this story stands: the shared law, a quarter larger.
const xrSize = d => 1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10);
// (the stick moves the view's distance as ever; explore mode takes each such move as a step along the way and puts the distance back: wayStep, e4_explore.js)
const XR_NEAREST = 1.2;
// (the Zoom buttons: a step along the way at once)
function xrZoom(f) { if (stands(PX.tab)) flyTo([orbit.cur[0], orbit.cur[1], orbit.cur[2] * f, 0, 0, 0], .4); else { liftBy(-Math.log10(f) / LIFT_GEAR * 2); renderAll(); } }
