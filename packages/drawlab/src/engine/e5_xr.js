//#use @xr
// every scene the same size in a headset: LAB.M metres a unit at its default view (LAB.D0 units away), so its ball of
// radius 1 is 1.2 m across with its middle 1.25 m in front of you (the engine's place); closer views bigger, as ever
function xrSize(d) { return LAB.M * clamp(Math.pow(LAB.D0 / d, 0.85), 0.12, 10); }
