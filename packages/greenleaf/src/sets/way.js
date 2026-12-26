// Written by node tools/story/score.mjs greenleaf from src/script.mjs (change it there): the times are story seconds, each said there by the line it belongs to.
// the way of the view: [when, what is looked at (metres), metres a view unit, the turn]; places and turns: sets/world.js
const WAY = ({ CELL, GRAIN, PILE, SITE, down }) => [
  [0, CELL, 0.000036, down(20, -34)],   // eater +0
  [13.93, CELL, 0.000032, down(16, -12)],   // eater.inside >
  [14.98, CELL, 0.000031, down(18, -8)],   // eater.in +0
  [21.3, GRAIN, 0.000003, down(34, 0)],   // plates +0.8
  [24.05, PILE, 5.6e-7, down(24, 10)],   // plates.grain :2+.4
  [27.12, PILE, 4.8e-7, down(22, 18)],   // plates.grain >
  [34.22, SITE, 1.7e-8, down(30, 16)],   // plates.skin >
  [38.5, SITE, 4.7e-9, down(36, 4)],   // bite.green +0.6
  [44.6, SITE, 4.4e-9, down(32, -4)],   // bite.take +0
  [56.35, SITE, 4.2e-9, down(31, -10)],   // bite.take >
  [66.3, SITE, 4.2e-9, down(36, -16)],   // bite.pass :4
  [72.17, CELL, 0.000033, down(16, 8)],   // bite.left :2-.6
  [78, CELL, 0.000031, down(14, 14)],   // bite.end +0
];
// how fast time runs, from when (text.json, pace.<word>)
const TEMPO = [[37.5, 'slow'], [68.3, '']];
// where explore mode stops on the way
const STOPS = { "cell": 9.9, "plates": 27.12, "protein": 41.66, "light": 62.75 };
// moments the sets and explore mode go by
const MARK = { "meal": 1.9, "wall": 9.65, "grains": 12.47, "dive": 15.58, "piles": 25.42, "one": 36.9, "open": 39.04, "meal2": 44.6 };
