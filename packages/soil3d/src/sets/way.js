// The way of the view, written by src/score.mjs (change it there): [story second, what is looked at (metres), metres a view unit, the turn]. Places and turns: sets/world.js
const WAY = ({ ground, GRAIN, SITE, TIP, MID, EAR, ENZ, JARS, at, tip, cell, dune, droot, dcell, UM, NM }) => [
  [0, [.55, .50, -2.1], 0.46, ground(5, -9)],   // sack +0
  [6.09, [.40, .47, -1.7], 0.44, ground(6, -5)],   // sack.hungry +4.5
  [11.59, [.26, .40, -1.05], 0.36, ground(9, 0)],   // sack.sack +4.6
  [18.19, [.13, .30, -.42], 0.19, ground(17, 3)],   // sack.half +5
  [23.14, [.05, .070, -.06], 0.07, ground(26, 2)],   // under.grain +0.6
  [24.95, [.034, .006, -.0075], 0.02, ground(30, 0)],   // under.grain +2.6
  [27.68, GRAIN, 0.0125, ground(33, 0)],   // under.grain +5.6
  [30.1, [.034, .0015, -.006], 0.0135, ground(30, 0)],   // under.ground -0.4
  [32.83, [.040, -.018, -.004], 0.026, ground(8, 2)],   // under.ground +2.6
  [35.19, [.043, -.028, -.004], 0.025, ground(5, 0)],   // under.ground +5.2
  [37.74, [.0332, -.0392, -.0028], 0.003, ground(5, 0)],   // under.ground +8
  [41.35, [.0334, -.0395, -.0028], 0.0021, ground(6, -3)],   // under.about -0.4
  [44.26, [.0332, -.0400, -.0026], 0.0017, ground(7, -4)],   // under.about +2.8
  [48.41, [.0297, -.0403, -.0018], 0.00105, ground(8, 0)],   // under.roots +2.4
  [52.59, [.0297, -.0412, -.0017], 0.00072, ground(12, 2)],   // under.roots +7
  [55.96, at(-6e-5, 6e-5), 0.00016, ground(17, 2)],   // under.clings +2.6
  [60.42, at(-1e-5, 1e-5), 0.000052, ground(19, 1)],   // under.clings +7.5
  [63.55, at(2.2e-5, 6e-6, -3e-5), 0.000036, ground(20, 0)],   // relay.else +1.6
  [69.63, at(1.0e-5, 3e-6, -1.2e-5), 0.000017, ground(21, 0)],   // relay.empty +4.2
  [72.72, at(1e-6, 8e-7, -1e-6), 0.000006, ground(20, -3)],   // relay.empty +7.6
  [74.95, at(1e-7, 4e-7), 0.00000105, ground(15, 0)],   // relay.archaeon +1
  [79.86, at(0, 4.6e-7), 7.6e-7, ground(14, 3)],   // relay.archaeon +6.4
  [83.98, ENZ, 1.6e-8, ground(10, 2)],   // relay.takes +1.4
  [86.71, ENZ, 9.5e-9, ground(9, 0)],   // relay.takes +4.4
  [89.25, ENZ.map((v, i) => v + [0, 3e-9, 0][i]), 1.15e-8, ground(10, -2)],   // relay.takes +7.2
  [91.45, at(1.4e-6, 4e-7, -3e-7), 0.00000125, ground(14, 2)],   // relay.next +1.8
  [94.55, at(1.0e-6, 4e-7, -6e-7), 0.0000019, ground(15, 0)],   // relay.next +5.2
  [98, at(-3e-7, 4e-7, -1e-6), 0.0000027, ground(17, -2)],   // relay.next +9
  [100.04, at(2e-5, 6e-5, 0), 0.00016, ground(14, 0)],   // ways.down +1
  [102.04, [.036, -.050, -.003], 0.0125, ground(6, 0)],   // ways.down +3.2
  [104.76, [.047, -.165, -.004], 0.029, ground(4, 0)],   // ways.down +6.2
  [107.31, [.056, -.300, -.004], 0.038, ground(5, 0)],   // ways.down +9
  [108.25, [.054, -.275, -.004], 0.056, ground(3, 0)],   // ways.up +0.3
  [109.97, [.043, -.120, -.003], 0.052, ground(2, 0)],   // ways.up +2.2
  [111.43, [.036, -.044, -.003], 0.0145, ground(2, 0)],   // ways.up +3.8
  [112.7, [.037, .012, -.010], 0.045, ground(9, 0)],   // ways.up +5.2
  [114.52, [.05, .36, -.25], 0.3, ground(8, 0)],   // ways.up +7.2
  [116.52, [.5, 2.6, -5], 3.4, ground(22, -4)],   // ways.up +9.4
  [119.79, MID, 34, ground(34, -8)],   // ways.up +13
  [120.87, MID, 46, ground(32, -6)],   // ways.again +0.4
  [124.51, [150, 5, -400], 260, ground(27, 5)],   // ways.again +4.4
  [127.07, [520, 20, -1330], 440, ground(25, 14)],   // hold.grass +0.3
  [129.53, dune(-6, 3, -20), 44, ground(17, 6)],   // hold.grass +3
  [131.89, dune(0, .62, 0), 1.25, ground(7, 0)],   // hold.grass +5.6
  [133.72, dune(.02, .50, 0), 0.95, ground(7, 0)],   // hold.seep -0.4
  [135.72, droot(0, .09, 0), 0.15, ground(6, 0)],   // hold.seep +1.8
  [138.26, droot(.0006, -.003, 0), 0.0105, ground(6, 0)],   // hold.seep +4.6
  [140.13, dcell(0, 5e-4, 0), 0.0021, ground(6, 0)],   // hold.arm +0.2
  [142.31, dcell(0, 0, 0), 0.0000115, ground(5, 0)],   // hold.arm +2.6
  [143.58, dcell(1.5e-6, 3e-7, 0), 0.0000026, ground(5, 0)],   // hold.arm +4
  [145.04, cell(1.5e-6, 3e-7, 0), 0.0000025, ground(5, 0)],   // hold.arm +5.6
  [147.13, cell(0, 0, 0), 0.0000095, ground(6, 0)],   // hold.arm +7.9
  [148.49, cell(0, 2e-6, 0), 0.0000135, ground(6, 0)],   // hold.idea -0.8
  [150.49, tip(.0002, .0009, 0), 0.0011, ground(6, 0)],   // hold.idea +1.4
  [151.95, [.0283, -.0462, -.0017], 0.0052, ground(8, 0)],   // hold.idea +3
  [153.67, at(-6.5e-4, 1.2e-3, 0), 0.0017, ground(9, 0)],   // hold.idea +4.9
  [156.85, at(-7e-5, 6e-5, 0), 0.00019, ground(16, 0)],   // hold.idea +8.4
  [159.33, [.034, .02, -.01], 0.055, ground(24, 0)],   // trial.plots +0.4
  [162.24, [1.4, 0, -9.0], 9.8, ground(42, 0)],   // trial.plots +3.6
  [166.24, [1.4, 0, -9.0], 9.2, ground(40, -5)],   // trial.plots +8
  [170.25, [1.4, 0, -8.6], 8.6, ground(38, -8)],   // trial.days +4
  [172.62, [1.2, .3, -7.0], 6, ground(27, -8)],   // trial.days +6.6
  [176.8, [-3.0, .5, -3.6], 2.5, ground(17, -6)],   // trial.days +11.2
  [178.53, [-5.875, .62, -1.0], 0.86, ground(9, 0)],   // trial.green +1.2
  [182.35, [-5.875, .60, -.8], 0.76, ground(8, 2)],   // trial.green +5.4
  [184.16, [-2.1, .45, -.5], 2.7, ground(15, 0)],   // trial.green +7.4
  [186.58, [1.50, -.08, -.02], 0.72, ground(13, 0)],   // trial.nitrate +2.2
  [190.04, [1.50, -.14, -.02], 0.57, ground(9, 0)],   // trial.nitrate +6
  [192.55, [3.332, .303, .72], 0.175, ground(8, -2)],   // trial.jar +0.8
  [200.55, [3.334, .305, .72], 0.155, ground(6, 3)],   // trial.jar +9.6
  [206.24, [.6, 1.7, -5.6], 2.3, ground(9, 22)],   // crowd.ask +3.2
  [209.15, [-.6, 2.4, -8.4], 3.2, ground(3, 44)],   // crowd.ask +6.4
  [212.83, [-1.2, 4.0, -10.2], 3.6, ground(-2, 62)],   // crowd.lights +4
  [218.96, [-1.0, 4.4, -10.4], 3.6, ground(-3.5, 67)],   // crowd.feed +3
  [228.05, [-1.2, 4.3, -10.2], 3.3, ground(-3.5, 69)],   // crowd.two +0
  [236.51, [-.6, 4.8, -10.4], 4.3, ground(-2.5, 67)],   // crowd.hang +4.2
  [247.13, [-.4, 4.7, -10.2], 4.2, ground(-2.5, 60)],   // crowd.mix +6.4
  [253.48, [.9, 1.1, -3.4], 1.9, ground(9, -4)],   // one.so +4
  [258.93, [.10, .30, -.10], 0.34, ground(9, 0)],   // one.hints +1.4
  [263.13, at(-2.0e-4, 2.6e-4, 0), 0.00085, ground(10, 0)],   // one.next +1.4
  [265.49, at(-9.0e-4, 1.5e-3, 0), 0.0021, ground(9, 0)],   // one.next +4
  [267.85, [.016, -.012, -.012], 0.021, ground(6, 0)],   // one.next +6.6
  [269.31, [.006, .16, -.030], 0.13, ground(5, 0)],   // one.next +8.2
  [270.95, [.003, .58, -.042], 0.24, ground(3, 0)],   // one.next +10
  [272.49, EAR, 0.085, ground(2, -3)],   // one.this +0.4
  [275.22, EAR, 0.078, ground(1, -6)],   // one.this +3.4
  [279.58, [.21, .86, -.33], 0.34, ground(3, 13)],   // one.this +8.2
  [280.44, [.25, .87, -.40], .365, ground(3, 7)],
];
// how fast time runs, from when
const TEMPO = [[0, 'life'], [25.32, 'minutes'], [31.37, ''], [83.62, 'slow'], [89.82, ''], [100.95, 'days'], [107.97, ''], [172.44, 'week'], [177.44, ''], [264.58, 'days'], [272.13, 'life']];
// explore mode's stops on it
const STOPS = { "field": 4.73, "grain": 26.77, "ground": 35.01, "pore": 42.63, "root": 50.77, "crumb": 70.35, "archaeon": 78.59, "enzyme": 86.89, "cell": 147.22, "plots": 165.33, "hungry": 181.98, "crowd": 214.65 };
// moments the sets go by themselves, story seconds (named in src/score.mjs)
const MARK = { "cast": 9.59, "land": 24.86, "rain": 25.68, "melt": 26.77, "gone": 30.46, "about": 41.72, "clings": 55.78, "taken": 82.71, "dock": 84.71, "spent": 86.16, "drop": 87.8, "passed": 91.82, "nitrate": 93.82, "wash": 100.4, "lost": 107.67, "gas": 108.52, "out": 112.52, "fly": 125.05, "graft": 144.31, "seep": 151.22, "trial": 158.96, "days": 172.25, "day70": 177.07, "dig": 183.44, "jars": 191.82, "night": 203.33, "crowd": 206.24, "feed": 217.15, "wheat": 222.61, "two": 228.05, "hang": 232.87, "mix": 242.04, "light": 249.85, "hair": 261.85, "root": 263.85, "stem": 268.4, "ear": 272.67, "sun": 274.13 };
