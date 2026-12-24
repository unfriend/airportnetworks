// The way of the view, written by src/score.mjs (change it there): [story second, what is looked at (metres), metres a view unit, the turn]. Places and turns: sets/world.js
const WAY = ({ C, CHI, face, ground, at, UM, NM }) => [
  [0, CHI, 9.6e-8, face(41.9, -87.9)],   // title +0
  [7.09, CHI, 1.1e-7, face(41.9, -87.9)],   // title.still +4.6
  [11.64, CHI, 1600000, face(41.9, -84)],   // title.still +9.6
  [13.84, C, 8400000, face(41, -74)],   // title.carried +1.6
  [35.23, C, 7900000, face(38, -52)],   // wave.start +0
  [42.42, C, 7900000, face(38, -56)],   // wave.chaos +0.1
  [43.78, CHI, 12500000, face(-4, -84)],   // wave.chaos +1.6
  [45.51, CHI, 21500000, face(27, -88)],   // wave.chaos +3.5
  [53.37, CHI, 21500000, face(24, -88)],   // wave.fold +0
  [77.4, CHI, 21500000, face(18, -88)],   // wave.vienna +3.4
  [80.81, C, 7200000, face(44, -34)],   // arrive.plane +0.8
  [84.63, [0, 0, 0], 1300000, face(47.6, 10)],   // arrive.plane +5
  [89.02, [-600, 300, -350], 1500, ground(34, 26)],   // arrive.nobody +1.2
  [91.02, [-655, 309, -391], 74, ground(15, 24)],   // arrive.nobody +3.4
  [95.75, [-498, 294, -287], 50, ground(12, 14)],   // arrive.nobody +8.6
  [97.05, [0, 4, 0], 75, ground(30, 5)],   // arrive.you -0.6
  [99.96, [0, 2, 0], 6, ground(37, -5)],   // arrive.you +2.6
  [103.95, [0, 1.2, 0], 1.15, ground(8)],   // breath.friend +0.3
  [108.22, [0, 1.42, 0], 0.52, ground(4)],   // breath.cloud +0
  [120.21, [.03, 1.5, 0], 0.33, ground(3)],   // breath.in +1
  [125.66, [.10, 1.51, 0], 0.25, ground(3)],   // breath.in +7
  [130.82, [.215, 1.50, 0], 0.1, ground(3)],   // inside.nose +1.5
  [140.25, [.222, 1.525, 0], 0.055, ground(5)],   // inside.catch +2
  [146.73, at(-.008, .004), 0.024, ground(7)],   // inside.spot +1
  [149.91, at(-.001, .0006), 0.004, ground(11)],   // inside.spot +4.5
  [155.59, at(0, 0), 0.00012, ground(25)],   // carpet.hairs +1
  [159.23, at(0, 5 * UM), 0.000036, ground(25)],   // carpet.hairs +5
  [172.35, at(0, 7 * UM), 0.000022, ground(23)],   // carpet.belt +8
  [178.58, at(-.13 * UM, 7.14 * UM), 3e-7, ground(13)],   // carpet.race +2.6
  [182.22, at(-.05 * UM, 7.13 * UM), 1.75e-7, ground(11)],   // carpet.race +6.6
  [186.4, at(0, 7.13 * UM), 1.65e-7, ground(10)],   // carpet.race +11.2
  [187.58, at(0, 7 * UM), 7e-7, ground(12)],   // carpet.race +12.5
  [188.95, at(0, 3.6 * UM), 0.0000027, ground(15)],   // carpet.race +14
  [189.85, at(0, .9 * UM), 0.00000225, ground(15)],   // carpet.race +15
  [192.63, at(8 * NM, 88 * NM), 1e-7, ground(11)],   // door.size +1.2
  [198.81, at(14 * NM, 78 * NM), 9.4e-8, ground(11)],   // door.size +8
  [204.76, at(18 * NM, 64 * NM), 8e-8, ground(9)],   // door.sugar +4
  [209.13, at(9 * NM, 60 * NM), 7.6e-8, ground(9)],   // door.sugar +8.8
  [213, at(0, 5 * NM), 1.1e-7, ground(11)],   // door.carried +2.8
  [219.09, at(0, -80 * NM), 1.6e-7, ground(10)],   // door.carried +9.5
  [220.86, at(-0.102 * UM, -0.088 * UM), 1.3e-7, ground(8)],   // ride.rails -0.5
  [222.14, at(0.048 * UM, -0.157 * UM), 8.6e-8, ground(8)],   // ride.rails +0.9
  [224.23, at(0.133 * UM, -0.269 * UM), 8.6e-8, ground(8)],   // ride.rails +3.2
  [225.68, at(0.353 * UM, -0.137 * UM), 1.9e-7, ground(8)],   // ride.rails +4.8
  [227.14, at(1.625 * UM, -2.954 * UM), 4.4e-7, ground(8)],   // ride.rails +6.4
  [228.5, at(0.858 * UM, -4.005 * UM), 6.6e-7, ground(8)],   // ride.rails +7.9
  [229.95, at(1.010 * UM, -5.775 * UM), 6.9e-7, ground(8)],   // ride.rails +9.5
  [231.14, at(0.743 * UM, -7.099 * UM), 5.6e-7, ground(8)],   // ride.rails +10.8
  [232.34, at(0.898 * UM, -9.090 * UM), 3.4e-7, ground(8)],   // ride.acid +0
  [233.43, at(0.957 * UM, -9.082 * UM), 2e-7, ground(8)],   // ride.acid +1.2
  [234.61, at(0.986 * UM, -8.942 * UM), 1.4e-7, ground(8)],   // ride.acid +2.5
  [236.43, at(0.997 * UM, -8.994 * UM), 1.2e-7, ground(8)],   // ride.acid +4.5
  [238.96, at(0.987 * UM, -8.969 * UM), 1e-7, ground(8)],   // ride.spring -0.7
  [240.6, at(1.006 * UM, -8.986 * UM), 3.6e-8, ground(8)],   // ride.spring +1.1
  [241.69, at(1.069 * UM, -9.029 * UM), 2.6e-8, ground(8)],   // ride.spring +2.3
  [244.24, at(1.046 * UM, -9.014 * UM), 2.5e-8, ground(8)],   // ride.spring +5.1
  [246.96, at(1.058 * UM, -9.022 * UM), 2.5e-8, ground(8)],   // ride.spring +8.1
  [249.01, at(1.011 * UM, -8.989 * UM), 5.5e-8, ground(8)],   // ride.eight -0.5
  [251.01, at(1.053 * UM, -9.023 * UM), 1.2e-7, ground(8)],   // ride.eight +1.7
  [253.55, at(0.993 * UM, -8.954 * UM, 0.008 * UM), 1.6e-7, ground(8)],   // ride.eight +4.5
  [255.55, at(1.324 * UM, -9.348 * UM, -0.042 * UM), 1.9e-7, ground(8)],   // ride.eight +6.7
  [257.37, at(1.349 * UM, -10.189 * UM, -0.226 * UM), 2.7e-7, ground(8)],   // ride.eight +8.7
  [259.1, at(1.723 * UM, -11.322 * UM, -1.302 * UM), 4.8e-7, ground(8)],   // ride.eight +10.6
  [260.88, at(1.2 * UM, -11.2 * UM, -.8 * UM), 9e-7, ground(14)],   // copy.gate +1
  [264.15, at(1.5 * UM, -13.18 * UM, -2.59 * UM), 1.5e-7, ground(8)],   // copy.gate +4.6
  [265.97, at(1.5 * UM, -13.2 * UM, -2.6 * UM), 1.3e-7, ground(16)],   // copy.gate +6.6
  [267.15, at(1.514 * UM, -13.128 * UM, -2.568 * UM), 2.6e-8, ground(46)],   // copy.gate +7.9
  [268.34, at(1.502 * UM, -13.233 * UM, -2.636 * UM), 1.9e-8, ground(46)],   // copy.gate +9.2
  [269.7, at(1.489 * UM, -13.361 * UM, -2.727 * UM), 2.1e-8, ground(46)],   // copy.gate +10.7
  [271.06, at(1.443 * UM, -14.059 * UM, -3.540 * UM), 1.7e-7, ground(28)],   // copy.gate +12.2
  [273.31, at(1.42 * UM, -17.12 * UM, -4 * UM), 0.00000102, ground(11)],   // copy.work +2.9
  [280.31, at(1.3 * UM, -17 * UM, -4 * UM), 0.0000015, ground(10)],   // copy.net +0.5
  [300.45, at(1.3 * UM, -17 * UM, -4 * UM), 0.00000175, ground(10)],   // copy.hubs +9
  [301.9, at(0, -9 * UM), 0.0000105, ground(12)],   // out.bud -0.6
  [304.99, at(72 * NM, 66 * NM), 2.05e-7, ground(16)],   // out.bud +2.8
  [310.26, at(72 * NM, 92 * NM), 2.6e-7, ground(18)],   // out.bud +8.6
  [313.83, at(0, 0, -6 * UM), 0.000042, ground(38)],   // out.ring +2.4
  [316.37, at(0, 0, -4 * UM), 0.00015, ground(72)],   // out.ring +5.2
  [319.83, at(0, 0, -2 * UM), 0.00019, ground(77)],   // out.ring +9
  [320.65, at(0, 0, 0), 0.00038, ground(56)],   // out.ring +9.9
  [323.01, [.10, 1.5, 0], 0.33, ground(5)],   // out.you +2
  [328.01, [0, 1.35, 0], 1.3, ground(9)],   // out.you +7.5
  [331.13, [.06, 1.45, 0], 0.8, ground(7)],   // cut.again +1.2
  [337.14, at(0, 78 * NM), 1e-7, ground(11)],   // cut.anti +0.6
  [341.5, at(4 * NM, 76 * NM), 9.6e-8, ground(11)],   // cut.anti +5.4
  [344.5, at(24 * NM, 84 * NM), 1.2e-7, ground(11)],   // cut.anti +8.7
  [346.23, at(0, 0, -4 * UM), 0.000065, ground(50)],   // cut.alarm +1.2
  [348.23, at(0, 0, -6 * UM), 0.000125, ground(64)],   // cut.alarm +3.4
  [352.14, at(0, 0, -4 * UM), 0.00016, ground(68)],   // cut.alarm +7.7
  [352.86, at(0, 0, 0), 0.00042, ground(48)],   // cut.alarm +8.5
  [354.55, [0, 1.42, 0], 0.6, ground(5)],   // cut.air +1.2
  [360.73, [0, 1.35, 0], 1.5, ground(11)],   // cut.air +8
  [362.42, [0, 2, 0], 8, ground(43, -5)],   // cut.time -2
  [364.05, [0, 200, 0], 900, ground(34, 10)],   // cut.time -0.2
  [366.15, [0, 0, 0], 1500000, face(47, 8)],   // cut.time +2.1
  [368.24, C, 7700000, face(36, -36)],   // cut.time +4.4
  [375.19, C, 7500000, face(32, -33)],   // cut.last +1.5
  [380.55, CHI.map((v, i) => .5 * C[i] + .25 * v), 5700000, face(27, -33)],   // cut.last +7.4
  [381.92, CHI.map((v, i) => .5 * C[i] + .25 * v), 5500000, face(26, -32)],   // cut.last +8.9
  [384.74, C, 8300000, face(24, -5)],   // cut.last +12
];
// how fast time runs, from when
const TEMPO = [[0, ''], [37.23, 'days'], [53.37, ''], [65.54, 'week'], [77.04, ''], [103.67, 'life'], [149.45, ''], [155.59, 'slow'], [177.13, 'half'], [202.04, 'half'], [221.32, 'minute'], [261.79, 'ten'], [279.85, ''], [302.45, 'minute'], [312.1, 'hours'], [322.1, 'life'], [330.95, ''], [345.14, 'hours'], [352.41, ''], [354.55, 'life'], [361.64, ''], [369.15, 'week'], [376.55, '']];
// explore mode's stops on it
const STOPS = { "globe": 46.87, "map": 70.81, "vienna": 89.93, "hall": 114.58, "nose": 141.16, "lawn": 167.8, "door": 202.95, "ride": 227.68, "nucleus": 299.54, "ring": 317.1 };
// moments the sets go by themselves, story seconds (named in src/score.mjs)
const MARK = { "slime": 176.22, "cut1": 183.58, "cut2": 184.72, "cut3": 185.67, "free": 186.45, "land": 189.95, "sugar": 201.13, "gulp": 219.11, "gate": 270.42, "out": 299.88, "again": 327.68, "back": 53.37, "front": 64.63, "fold": 73.4, "fly": 80.08, "snap": 381.83, "wave": 35.23, "seed": 16.02, "bare": 56.1, "net": 280.22 };
