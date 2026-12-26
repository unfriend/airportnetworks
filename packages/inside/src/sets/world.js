// The one world, in metres, and the way of the view through it (sets/way.js, which the script writes). A file of helpers, not a set.
// CHANGE: your places, each where it really lies; the script's way names them.
const CELL = [0, 0, 0], SITE = [0, 1.23e-6, 2.7e-6];   // the middle of the red cell; one haemoglobin, just under the skin of its thick rim
const TRIP = wayPath(WAY({ CELL, SITE, down: wayPath.ground }), { far: 40 });
