export default {
  key: 'pair', name: 'Two strangers', lead: 1, tail: 4.53,
  words: `
    title @ begin+.4 = Two strangers
    two = A hormone medicine of 1938, and the poison of a mould on grain.
      say = Take these two. One is a hormone medicine, made in a laboratory in nineteen thirty-eight. The other is made by a mould that grows on grain. They have nothing to do with each other.  [.6]
    lock = Both fit the pocket of the <b>oestrogen receptor</b>.
      say = But look where they go. This is the oestrogen receptor. The first one fits its pocket. And so does the second.  [3]
    same = {0} and {1} genes; <b>{2} in common</b>. By chance it would be about {3}.
      say = Same lock. And many of the same genes. Each of them touches more than two hundred and fifty. And ninety-two are the same. By chance, it would be three.
    tie = So we tie a thread.
      say = That's far more than chance would give. So we tie a thread.
    credits @ lock = Diethylstilbestrol (PDB 3ERD) and zearalenone (5KRC, a receptor with one building block changed), each as it was measured in the pocket of the oestrogen receptor alpha. By chance: two lists of these lengths drawn blindly from {0} genes. The authors test every pair, and keep a thread only where chance cannot explain it.
  `,
  on: {
    begin: [
      [0, 'show', 'pair', 1.2],
      [0, 'view', 'pair.join'],
      [.3, 'hide', 'genome', .9],
    ],
    two: [
      [.15, 'move', 'pair_from', 1.6, 1],
      [.2, 'sound', 'rise', 'pair.des', { dur: 2 }],
      [.5, 'view', 'pair.join'],
      [2.4, 'label', 'pair.des', 4, '{lbl.pair.des}'],
      [3, 'view', 'pair.one'],
      [5.4, 'view', 'pair.one', { spin: -7 }],
      [6.9, 'label', 'pair.zea', 4.2, '{lbl.pair.zea}'],
      [7.6, 'view', 'pair.other'],
      [9.3, 'view', 'pair.other', { spin: 6 }],
      [10.9, 'view', 'pair.apart'],
    ],
    lock: [
      [-1, 'move', 'pair_from', 1.3, 0],
      [-.4, 'move', 'pair_er', 3.4, 1],
      [-.2, 'move', 'pair_far', 2.4, 1],
      [.6, 'sound', 'grow', 'pair.pocket', { dur: 1.6 }],
      [.9, 'move', 'pair_des', 2.7, 1],
      [1.3, 'view', 'pair.receptor'],
      [1.6, 'label', 'pair.er', 3.6, '{lbl.pair.er}'],
      [3.2, 'view', 'pair.pocket'],
      [3.5, 'sound', 'snap', 'pair.pocket'],
      [5, 'view', 'pair.pocket', { spin: 4 }],
      [5, 'move', 'pair_des', 1.8, 2],
      [5, 'move', 'pair_zea', 2.3, 1],
      [7.2, 'sound', 'snap', 'pair.pocket'],
      [7.4, 'view', 'pair.inside'],
    ],
    same: [
      [-.8, 'move', 'pair_both', .9, 1],
      [-.3, 'view', 'pair.both'],
      [-.2, 'sound', 'link', 'pair.pocket'],
      [2.3, 'view', 'pair.both', { spin: -6 }],
      [2.3, 'move', 'pair_both', .7, 0],
      [2.4, 'move', 'pair_zea', 2, 2],
      [2.6, 'move', 'pair_far', 2.6, .45],
      [2.7, 'move', 'pair_er', 2, 0],
      [3.6, 'move', 'pair_genes', 2.8, 1],
      [3.6, 'sound', 'patter', 'pair.genes', { dur: 2.6 }],
      [4.6, 'view', 'pair.genes'],
      [6, 'move', 'pair_same', 1.4, 1],
      [6.1, 'sound', 'ping', 'pair.genes'],
      [6.6, 'label', 'pair.g0', 3.4, '<b>ESR1</b>', 'amb'],
      [6.9, 'label', 'pair.g1', 3.1, '<b>PGR</b>', 'amb'],
      ['>+.4', 'view', 'pair.genes', { spin: 9 }],
    ],
    tie: [
      [.2, 'move', 'pair_far', 2.8, 0],
      [.2, 'move', 'pair_tie', 5.6, 1],
      [1, 'sound', 'ratchet', 'pair.tie', { dur: 3 }],
      [2.4, 'view', 'pair.spin'],
      [4, 'view', 'pair.twist'],
      [5.2, 'sound', 'link', 'pair.tie'],
    ],
    end: [
      [-1.3, 'view', 'pair.join'],
    ],
  },
};
