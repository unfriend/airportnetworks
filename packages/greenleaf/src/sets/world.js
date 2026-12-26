// The one world, in metres, and the way of the view through it (sets/way.js, which the script writes). A file of helpers, not a set.
// CELL: the middle of a tall cell of the leaf's upper layer. GRAIN: the middle of one chloroplast, lying flat under the cell's top end. SITE: one protein, in the upper plate of one
// pile in it. PILE: that pile, a little under its upper plate.
const CELL = [0, 0, 0], GRAIN = [1.2e-6, 27.9e-6, 2.5e-6], SITE = [1.48e-6, 28.25e-6, 3.34e-6], PILE = [1.45e-6, 28.13e-6, 3.3e-6];
const TRIP = wayPath(WAY({ CELL, GRAIN, PILE, SITE, down: wayPath.ground }), { far: 40 });
