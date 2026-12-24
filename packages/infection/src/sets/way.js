// The way of the view, written by src/score.mjs (change it there): [story second, what is looked at (metres), metres a view unit, the turn]. Places and turns: sets/world.js
const WAY = ({ C, face, ground, at, UM, NM }) => [
  [0, C, 8400000, face(28, 44)],   // title +0
  [33.66, C, 7900000, face(38, -52)],   // wave.start +0
  [49.97, C, 7900000, face(38, -52)],   // wave.fold +0
  [73.64, C, 7900000, face(38, -52)],   // wave.vienna +3
  [76.68, C, 6600000, face(44, -30)],   // arrive.plane +0
  [81.23, [0, 0, 0], 1300000, face(47.6, 10)],   // arrive.plane +5
  [85.62, [-600, 300, -350], 1500, ground(34, 26)],   // arrive.nobody +1.2
  [87.62, [-640, 309, -390], 112, ground(17, 24)],   // arrive.nobody +3.4
  [92.35, [-505, 294, -290], 80, ground(14, 14)],   // arrive.nobody +8.6
  [93.65, [0, 4, 0], 75, ground(30, 5)],   // arrive.you -0.6
  [96.56, [0, 2, 0], 6, ground(37, -5)],   // arrive.you +2.6
  [100.55, [0, 1.2, 0], 1.15, ground(8)],   // breath.friend +0.3
  [104.82, [0, 1.42, 0], 0.52, ground(4)],   // breath.cloud +0
  [116.81, [.03, 1.5, 0], 0.33, ground(3)],   // breath.in +1
  [122.26, [.10, 1.51, 0], 0.25, ground(3)],   // breath.in +7
  [127.42, [.215, 1.50, 0], 0.1, ground(3)],   // inside.nose +1.5
  [136.85, [.222, 1.525, 0], 0.055, ground(5)],   // inside.catch +2
  [143.33, at(-.008, .004), 0.024, ground(7)],   // inside.spot +1
  [146.51, at(-.001, .0006), 0.004, ground(11)],   // inside.spot +4.5
  [152.19, at(0, 0), 0.00012, ground(25)],   // carpet.hairs +1
  [155.83, at(0, 5 * UM), 0.000036, ground(25)],   // carpet.hairs +5
  [168.95, at(0, 7 * UM), 0.000022, ground(23)],   // carpet.belt +8
  [175.55, at(0, 5 * UM), 0.000009, ground(18)],   // carpet.race +3
  [180.55, at(0, 1.2 * UM), 0.0000012, ground(15)],   // carpet.race +8.5
  [184.64, at(8 * NM, 88 * NM), 1e-7, ground(11)],   // door.size +1.2
  [190.82, at(14 * NM, 78 * NM), 9.4e-8, ground(11)],   // door.size +8
  [196.35, at(18 * NM, 64 * NM), 8e-8, ground(9)],   // door.sugar +4
  [200.71, at(9 * NM, 60 * NM), 7.6e-8, ground(9)],   // door.sugar +8.8
  [204.58, at(0, 5 * NM), 1.1e-7, ground(11)],   // door.carried +2.8
  [210.67, at(0, -80 * NM), 1.6e-7, ground(10)],   // door.carried +9.5
  [212.45, at(-0.102 * UM, -0.088 * UM), 1.3e-7, ground(8)],   // ride.rails -0.5
  [213.72, at(0.048 * UM, -0.157 * UM), 8.6e-8, ground(8)],   // ride.rails +0.9
  [215.81, at(0.133 * UM, -0.269 * UM), 8.6e-8, ground(8)],   // ride.rails +3.2
  [217.26, at(0.353 * UM, -0.137 * UM), 1.9e-7, ground(8)],   // ride.rails +4.8
  [218.72, at(1.625 * UM, -2.954 * UM), 4.4e-7, ground(8)],   // ride.rails +6.4
  [220.08, at(0.858 * UM, -4.005 * UM), 6.6e-7, ground(8)],   // ride.rails +7.9
  [221.54, at(1.010 * UM, -5.775 * UM), 6.9e-7, ground(8)],   // ride.rails +9.5
  [222.72, at(0.743 * UM, -7.099 * UM), 5.6e-7, ground(8)],   // ride.rails +10.8
  [223.92, at(0.898 * UM, -9.090 * UM), 3.4e-7, ground(8)],   // ride.acid +0
  [225.01, at(0.957 * UM, -9.082 * UM), 2e-7, ground(8)],   // ride.acid +1.2
  [226.19, at(0.986 * UM, -8.942 * UM), 1.4e-7, ground(8)],   // ride.acid +2.5
  [228.01, at(0.997 * UM, -8.994 * UM), 1.2e-7, ground(8)],   // ride.acid +4.5
  [230.55, at(0.987 * UM, -8.969 * UM), 1e-7, ground(8)],   // ride.spring -0.7
  [232.18, at(1.006 * UM, -8.986 * UM), 3.6e-8, ground(8)],   // ride.spring +1.1
  [233.27, at(1.069 * UM, -9.029 * UM), 2.6e-8, ground(8)],   // ride.spring +2.3
  [235.82, at(1.046 * UM, -9.014 * UM), 2.5e-8, ground(8)],   // ride.spring +5.1
  [238.55, at(1.058 * UM, -9.022 * UM), 2.5e-8, ground(8)],   // ride.spring +8.1
  [240.59, at(1.011 * UM, -8.989 * UM), 5.5e-8, ground(8)],   // ride.eight -0.5
  [242.59, at(1.053 * UM, -9.023 * UM), 1.2e-7, ground(8)],   // ride.eight +1.7
  [245.14, at(0.993 * UM, -8.954 * UM, 0.008 * UM), 1.6e-7, ground(8)],   // ride.eight +4.5
  [247.14, at(1.324 * UM, -9.348 * UM, -0.042 * UM), 1.9e-7, ground(8)],   // ride.eight +6.7
  [248.95, at(1.349 * UM, -10.189 * UM, -0.226 * UM), 2.7e-7, ground(8)],   // ride.eight +8.7
  [250.68, at(1.723 * UM, -11.322 * UM, -1.302 * UM), 4.8e-7, ground(8)],   // ride.eight +10.6
  [252.46, at(1.2 * UM, -11.2 * UM, -.8 * UM), 9e-7, ground(14)],   // copy.gate +1
  [255.74, at(1.5 * UM, -13.18 * UM, -2.59 * UM), 1.5e-7, ground(8)],   // copy.gate +4.6
  [258.28, at(1.5 * UM, -13.2 * UM, -2.6 * UM), 1.3e-7, ground(11)],   // copy.gate +7.4
  [259.92, at(1.5 * UM, -13.23 * UM, -2.65 * UM), 1.05e-7, ground(34)],   // copy.gate +9.2
  [261.01, at(1.49 * UM, -13.66 * UM, -3.27 * UM), 1.05e-7, ground(36)],   // copy.gate +10.4
  [264.89, at(1.42 * UM, -17.12 * UM, -4 * UM), 0.00000102, ground(11)],   // copy.work +2.9
  [271.89, at(1.3 * UM, -17 * UM, -4 * UM), 0.0000015, ground(10)],   // copy.net +0.5
  [290.76, at(1.3 * UM, -17 * UM, -4 * UM), 0.00000175, ground(10)],   // copy.hubs +9
  [292.22, at(0, -9 * UM), 0.0000105, ground(12)],   // out.bud -0.6
  [295.31, at(72 * NM, 66 * NM), 2.05e-7, ground(16)],   // out.bud +2.8
  [300.58, at(72 * NM, 92 * NM), 2.6e-7, ground(18)],   // out.bud +8.6
  [304.69, at(0, 0, -40 * UM), 0.00014, ground(46)],   // out.ring +3
  [309.78, at(0, 0, -75 * UM), 0.00021, ground(46)],   // out.ring +8.6
  [313.33, [.10, 1.5, 0], 0.33, ground(5)],   // out.you +2
  [318.33, [0, 1.35, 0], 1.3, ground(9)],   // out.you +7.5
  [321.45, [.06, 1.45, 0], 0.8, ground(7)],   // cut.again +1.2
  [327.45, at(0, 78 * NM), 1e-7, ground(11)],   // cut.anti +0.6
  [331.82, at(4 * NM, 76 * NM), 9.6e-8, ground(11)],   // cut.anti +5.4
  [334.82, at(24 * NM, 84 * NM), 1.2e-7, ground(11)],   // cut.anti +8.7
  [336.55, at(0, 0, -45 * UM), 0.00014, ground(46)],   // cut.alarm +1.2
  [342.36, at(0, 0, -60 * UM), 0.00018, ground(46)],   // cut.alarm +7.6
  [344.4, [0, 1.42, 0], 0.6, ground(5)],   // cut.air +1.2
  [350.58, [0, 1.35, 0], 1.5, ground(11)],   // cut.air +8
  [352.45, [0, 2, 0], 7, ground(43, -5)],   // cut.time -1.8
  [354.82, [0, 200, 0], 900, ground(34, 10)],   // cut.time +0.8
  [357.36, [0, 0, 0], 1400000, face(47, 12)],   // cut.time +3.6
  [360, C, 7000000, face(34, 6)],   // cut.time +6.5
  [375.53, C, 8400000, face(30, 40)],   // cut.last +11.5
];
// how fast time runs, from when
const TEMPO = [[0, ''], [35.66, 'days'], [73.64, ''], [100.27, 'life'], [146.05, ''], [152.19, 'slow'], [177.36, ''], [193.62, 'half'], [212.9, 'minute'], [253.37, 'ten'], [271.44, ''], [292.76, 'minute'], [302.42, 'hours'], [312.42, 'life'], [321.26, ''], [335.45, 'hours'], [342.73, ''], [344.4, 'life'], [351.49, ''], [357.18, 'days'], [365.07, '']];
// explore mode's stops on it
const STOPS = { "globe": 45.31, "map": 67.41, "vienna": 86.53, "hall": 111.18, "nose": 137.76, "lawn": 164.4, "door": 194.53, "ride": 219.26, "nucleus": 289.85, "ring": 307.42 };
