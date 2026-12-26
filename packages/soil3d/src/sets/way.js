// Written by node tools/story/score.mjs soil3d from src/script.mjs (change it there): the times are story seconds, each said there by the line it belongs to.
// the way of the view: [when, what is looked at (metres), metres a view unit, the turn]; places and turns: sets/world.js
const WAY = ({ ground, GRAIN, SITE, TIP, MID, EAR, ENZ, JARS, at, tip, cell, dune, droot, dcell, UM, NM }) => [
  [0, [.98, .50, -2.1], 0.46, ground(5, -9)],   // sack +0
  [6.09, [.80, .47, -1.7], 0.44, ground(6, -6)],   // sack.hungry +4.5
  [11.59, [.34, .40, -1.05], 0.36, ground(9, -1)],   // sack.sack +4.6
  [18.19, [.13, .30, -.42], 0.19, ground(17, 3)],   // sack.half +5
  [23.14, [.05, .070, -.06], 0.07, ground(26, 2)],   // under.grain +0.6
  [24.95, [.034, .006, -.0075], 0.02, ground(30, 0)],   // under.grain +2.6
  [27.68, GRAIN, 0.0125, ground(33, 0)],   // under.grain +5.6
  [30.1, [.034, .0015, -.006], 0.0135, ground(30, 0)],   // under.ground -0.4
  [32.65, [.0375, -.024, -.004], 0.021, ground(8, 2)],   // under.ground +2.4
  [34.65, [.0338, -.0378, -.0036], 0.0088, ground(5, 0)],   // under.ground +4.6
  [37.01, [.0337, -.0393, -.0034], 0.0046, ground(5, 2)],   // under.ground +7.2
  [39.01, [.0339, -.0406, -.0032], 0.003, ground(6, 0)],   // under.ground +9.4
  [41.35, [.0342, -.0408, -.0030], 0.0024, ground(6, -3)],   // under.about -0.4
  [44.26, [.0350, -.0414, -.0026], 0.0017, ground(7, -4)],   // under.about +2.8
  [48.41, [.0297, -.0403, -.0018], 0.00105, ground(8, 0)],   // under.roots +2.4
  [52.59, [.0297, -.0412, -.0017], 0.00072, ground(12, 2)],   // under.roots +7
  [55.96, at(-6e-5, 6e-5), 0.00016, ground(17, 2)],   // under.clings +2.6
  [60.42, at(-1e-5, 1e-5), 0.000052, ground(19, 1)],   // under.clings +7.5
  [63.55, at(2.2e-5, 6e-6, -3e-5), 0.000036, ground(20, 0)],   // relay.else +1.6
  [69.63, at(1.0e-5, 3e-6, -1.2e-5), 0.000017, ground(21, 0)],   // relay.empty +4.2
  [72.72, at(1e-6, 8e-7, -1e-6), 0.000006, ground(20, -3)],   // relay.empty +7.6
  [74.95, at(1e-7, 4e-7), 0.00000105, ground(15, 0)],   // relay.archaeon +1
  [79.86, at(0, 4.6e-7), 7.6e-7, ground(14, 3)],   // relay.archaeon +6.4
  [83.89, ENZ.map((v, i) => v + [-1e-9, 2e-9, 0][i]), 1.35e-8, ground(10, 2)],   // relay.takes +1.3
  [85.98, ENZ.map((v, i) => v + [-1.5e-9, 2.4e-9, 0][i]), 7e-9, ground(9, 0)],   // relay.takes +3.6
  [87.62, ENZ.map((v, i) => v + [0, .5e-9, 0][i]), 9.5e-9, ground(10, -2)],   // relay.takes +5.4
  [90.44, at(2.5e-7, 4.4e-7, -5e-8), 9e-7, ground(13, 1)],   // relay.takes +8.5
  [92, at(1.2e-6, 4e-7, -3e-7), 0.00000125, ground(14, 2)],   // relay.next +1.8
  [95.09, at(1.0e-6, 4e-7, -6e-7), 0.0000019, ground(15, 0)],   // relay.next +5.2
  [98.55, at(-3e-7, 4e-7, -1e-6), 0.0000027, ground(17, -2)],   // relay.next +9
  [100.58, at(2e-5, 6e-5, 0), 0.00016, ground(14, 0)],   // ways.down +1
  [102.58, [.036, -.050, -.003], 0.0125, ground(6, 0)],   // ways.down +3.2
  [105.31, [.047, -.165, -.004], 0.029, ground(4, 0)],   // ways.down +6.2
  [107.65, [.056, -.290, -.004], 0.046, ground(5, 0)],   // ways.up -0.95
  [108.97, [.047, -.180, -.004], 0.15, ground(3, 0)],   // ways.up +0.5
  [110.06, [.038, -.075, -.003], 0.066, ground(3, 0)],   // ways.up +1.7
  [113.79, at(1.45e-6, 5e-7, -4e-7), 8e-7, ground(14, 0)],   // ways.up +5.8
  [113.97, at(1.5e-6, 6e-7, -4e-7), 8e-7, ground(14, 0)],   // ways.up +6
  [117.06, [.0338, -.0388, -.003], 0.0068, ground(5, 0)],   // ways.up +9.4
  [117.79, [.037, .012, -.010], 0.045, ground(9, 0)],   // ways.up +10.2
  [118.7, [.05, .36, -.25], 0.3, ground(8, 0)],   // ways.up +11.2
  [119.97, [.5, 2.6, -5], 3.4, ground(22, -4)],   // ways.up +12.6
  [121.34, MID, 34, ground(34, -8)],   // ways.up +14.1
  [121.42, MID, 46, ground(32, -6)],   // ways.again +0.4
  [123.24, [50, 90, -190], 190, ground(28, 0)],   // ways.again +2.4
  [124.96, [190, 2250, -620], 850, ground(17, 5)],   // ways.again +4.3
  [126.89, [540, 3000, -1390], 1250, ground(13, 10)],   // hold.grass -0.5
  [128.53, [800, 420, -2020], 420, ground(23, 10)],   // hold.grass +1.3
  [130.07, dune(-6, 3, -20), 44, ground(17, 6)],   // hold.grass +3
  [132.44, dune(0, .36, 0), 1.25, ground(8, 0)],   // hold.grass +5.6
  [133.71, dune(.01, .10, 0), 0.92, ground(7, 0)],   // hold.grass +7
  [134.85, dune(.03, -.10, 0), 0.34, ground(6, 0)],   // hold.seep -1.5
  [135.94, droot(0, .030, 0), 0.066, ground(6, 0)],   // hold.seep -0.3
  [136.94, droot(.0008, -.0085, 0), 0.0115, ground(6, 0)],   // hold.seep +0.8
  [138.03, dcell(1.2e-4, 1e-4, 0), 0.0024, ground(6, 0)],   // hold.seep +2
  [138.75, dcell(1.6e-4, .9e-4, 3e-5), 0.0016, ground(6, 0)],   // hold.seep +2.8
  [139.57, dcell(2.4e-4, .9e-4, 1.5e-4), 0.00021, ground(8, -4)],   // hold.seep +3.7
  [140.3, dcell(2.68e-4, 1.2e-4, 2.0e-4), 0.000031, ground(9, -4)],   // hold.seep +4.5
  [140.98, dcell(2.62e-4, 1.2e-4, 1.98e-4), 0.00003, ground(10, -6)],   // hold.arm -2
  [142.12, dcell(1.75e-4, .7e-4, 1.35e-4), 0.00026, ground(12, -11)],   // hold.arm -0.75
  [143.25, dcell(3e-5, 1e-5, 3e-5), 0.00007, ground(18, -18)],   // hold.arm +0.5
  [144.25, cell(0, 0, 0), 0.000019, ground(24, -22)],   // hold.arm +1.6
  [145.25, cell(1.5e-6, 3e-7, 0), 0.000007, ground(24, -22)],   // hold.arm +2.7
  [146.8, cell(1.5e-6, 3e-7, 0), 0.0000055, ground(24, -20)],   // hold.arm +4.4
  [148.44, cell(0, 0, 0), 0.000015, ground(20, -16)],   // hold.arm +6.2
  [151.35, cell(0, 2e-6, 0), 0.000045, ground(12, -8)],   // hold.idea -0.8
  [153.35, tip(.0002, .0009, 0), 0.0011, ground(6, 0)],   // hold.idea +1.4
  [154.8, [.0283, -.0462, -.0017], 0.0052, ground(8, 0)],   // hold.idea +3
  [156.53, at(-6.5e-4, 1.2e-3, 0), 0.0017, ground(9, 0)],   // hold.idea +4.9
  [159.71, at(-7e-5, 6e-5, 0), 0.00019, ground(16, 0)],   // hold.idea +8.4
  [162.18, [.034, .02, -.01], 0.055, ground(24, 0)],   // trial.plots +0.4
  [165.09, [1.2, 0, -9.2], 10, ground(43, 5)],   // trial.plots +3.6
  [169.09, [1.4, 0, -9.0], 9.2, ground(40, -1)],   // trial.plots +8
  [173.11, [1.6, 0, -8.4], 8.3, ground(37, -7)],   // trial.days +4
  [175.84, [1.7, .2, -5.4], 5.2, ground(29, -4)],   // trial.days +7
  [180.47, [1.625, .28, -.3], 1.7, ground(17, 0)],   // trial.nitrate +1
  [183.38, [1.625, -.10, 0], 1.24, ground(18, 0)],   // trial.nitrate +4.2
  [187.38, [1.625, -.20, 0], 1.1, ground(15, 2)],   // trial.nitrate +8.6
  [190.27, [1.625, .385, -.22], 0.185, ground(9, 0)],   // trial.jar +2.3
  [196.91, [1.625, .385, -.22], 0.16, ground(6, 5)],   // trial.jar +9.6
  [200.42, [-1.4, .75, -.8], 2.1, ground(17, -2)],   // trial.green +1.3
  [202.69, [-5.875, .55, -1.0], 1.15, ground(11, -2)],   // trial.green +3.8
  [207.05, [-5.875, .55, -.9], 1, ground(9, 3)],   // trial.green +8.6
  [212.14, [.6, 1.7, -5.6], 2.3, ground(9, 22)],   // crowd.ask +3.2
  [215.05, [-.6, 2.4, -8.4], 3.2, ground(3, 44)],   // crowd.ask +6.4
  [218.73, [-1.3, 3.9, -10.0], 3.7, ground(-1.5, 59)],   // crowd.lights +4
  [224.86, [-1.0, 4.4, -10.4], 3.9, ground(-3, 63)],   // crowd.feed +3
  [233.41, [-1.3, 4.4, -10.0], 3, ground(-4, 72.5)],   // crowd.two +0
  [241.86, [-.6, 5.3, -10.4], 4.4, ground(-7, 67)],   // crowd.hang +4.2
  [252.48, [-.4, 5.3, -10.2], 4.1, ground(-7.5, 57)],   // crowd.mix +6.4
  [258.84, [.9, 1.1, -3.4], 1.9, ground(9, -4)],   // one.so +4
  [264.28, [.10, .30, -.10], 0.34, ground(9, 0)],   // one.hints +1.4
  [268.48, at(-2.0e-4, 2.6e-4, 0), 0.00085, ground(10, 0)],   // one.next +1.4
  [270.85, at(-9.0e-4, 1.5e-3, 0), 0.0021, ground(9, 0)],   // one.next +4
  [273.21, [.016, -.012, -.012], 0.021, ground(6, 0)],   // one.next +6.6
  [274.66, [.006, .16, -.030], 0.13, ground(5, 0)],   // one.next +8.2
  [276.3, [.003, .58, -.042], 0.24, ground(3, 0)],   // one.next +10
  [277.85, EAR, 0.085, ground(2, -3)],   // one.this +0.4
  [280.57, EAR, 0.078, ground(1, -6)],   // one.this +3.4
  [284.94, [.21, .86, -.33], 0.34, ground(3, 13)],   // one.this +8.2
  [285.79, [.25, .87, -.40], 0.365, ground(3, 7)],   // one.end +0
];
// how fast time runs, from when (text.json, pace.<word>)
const TEMPO = [[0, 'life'], [9.41, 'slow'], [25.32, 'minutes'], [31.37, ''], [83.62, 'slow'], [90.36, ''], [101.49, 'days'], [108.52, ''], [175.29, 'week'], [179.56, ''], [198.51, 'week'], [201.24, ''], [269.94, 'days'], [277.48, 'life']];
// where explore mode stops on the way
const STOPS = { "field": 4.73, "grain": 26.77, "ground": 35.01, "pore": 42.63, "root": 50.77, "crumb": 70.35, "archaeon": 78.59, "enzyme": 86.89, "cell": 147.35, "plots": 168.18, "hungry": 203.78, "crowd": 220.55 };
// moments the sets and explore mode go by
const MARK = { "cast": 9.59, "land": 24.86, "rain": 25.68, "melt": 26.77, "gone": 30.46, "about": 41.72, "clings": 55.78, "taken": 82.71, "dock": 84.71, "spent": 86.16, "drop": 87.25, "shed": 89.62, "passed": 92.36, "nitrate": 94.36, "wash": 100.95, "lost": 108.22, "gas": 109.06, "slip": 113.79, "out": 117.79, "fly": 125.6, "over": 126.35, "low": 130.9, "graft": 143.71, "seep": 154.07, "trial": 161.82, "feeds": 170.42, "seeField": 175, "days": 175.11, "dig": 180.47, "seeRelay": 185.5, "jars": 188.18, "day70": 201.05, "night": 209.23, "crowd": 212.14, "seeCrowd": 216, "feed": 223.05, "wheat": 228.51, "two": 233.41, "hang": 238.23, "mix": 247.39, "light": 255.2, "hair": 267.21, "root": 269.21, "stem": 273.75, "ear": 278.03, "sun": 279.48 };
