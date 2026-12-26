// The way into the liver (src/SPEC.md, section 9). Its levels are dive3's (All the way in 3): one place, a base pair 6 mm under the liver's skin, that every one of them holds still.
// The person stands and the view goes straight in; the levels themselves turn to face it (src/wings/liver.mjs).
WAYS.liver = {
  hand: -1.5, turn: 0,
  keys: [[-.75, [0, 0, 0], 2], [-1.15, [0, 0, 0], 0], [-1.6, [0, 0, -.004], 0], [-2.5, [0, 0, -.006], 0], [-8.7, [0, 0, -.006], 0]],
  marks: [['liver', .16], ['lobule', 1.1e-3], ['cell', 2.5e-5], ['nucleus', 7e-6], ['nucleosome', 1.1e-8], ['helix', 2e-9]],
  stops: { lobule: -3.05, cell: -4.95, nucleus: -5.6, helix: -8.7 },
};
