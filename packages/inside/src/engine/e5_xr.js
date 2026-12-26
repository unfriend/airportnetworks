//#extend film -xrZoom~2
// (the Zoom buttons, out and in: a step along the way)
function xrZoom(f) { bodyNudge(-Math.log10(f) * 2, null); }
