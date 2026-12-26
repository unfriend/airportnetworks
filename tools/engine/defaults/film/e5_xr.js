//#extend -xrZoom
// (the Zoom buttons: a step along the way of the view at once)
//#use xrZoom~2
// how large the one view of a film story stands: the shared law, a quarter larger
const xrSize = d => 1.25 * XR.baseR * clamp(Math.pow(3.6 / d, 0.85), 0.12, 10);
// (the stick moves the view's distance as ever; explore mode takes each such move as a step along the way and puts the distance back: wayHand)
const XR_NEAREST = 1.2;
