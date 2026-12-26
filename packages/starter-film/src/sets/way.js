// Written by node tools/story/score.mjs starter-film from src/script.mjs (change it there): the times are story seconds, each said there by the line it belongs to.
// the way of the view: [when, what is looked at (metres), metres a view unit, the turn]; places and turns: sets/world.js
const WAY = ({ CELL, SITE, down }) => [
  [0, CELL, 0.0000047, down(40, -30)],   // cell +0
  [14.72, CELL, 0.0000042, down(30, -8)],   // cell.ferry >
  [17.37, CELL, 0.0000042, down(30, -6)],   // cell.in +1.5
  [22.2, SITE, 6e-8, down(34, 0)],   // crowd +1.2
  [24.4, SITE, 1.7e-8, down(12, 4)],   // crowd.full +2
  [36.39, SITE, 1.5e-8, down(9, 16)],   // crowd.many >
  [41.9, SITE, 3.5e-9, down(5, 8)],   // seats.iron +2
  [61.96, SITE, 3.3e-9, down(5, -8)],   // seats.full +2
  [67.23, CELL, 0.0000044, down(28, 6)],   // seats.full :3
  [73, CELL, 0.0000042, down(34, 18)],   // seats.end +0
];
// how fast time runs, from when (text.json, pace.<word>)
const TEMPO = [[22.6, 'slow'], [62.56, '']];
// where explore mode stops on the way
const STOPS = { "cell": 10.78, "crowd": 31.87, "seats": 54.45 };
// moments the sets and explore mode go by
const MARK = { "dive": 17.87, "bench": 39.1, "open": 42, "full": 61.96 };
