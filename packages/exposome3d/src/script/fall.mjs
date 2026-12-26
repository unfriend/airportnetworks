export default {
  key: 'fall', name: 'Threads', lead: 1, tail: 3.53,
  words: `
    title @ begin+.4 = Let the threads pull
    all = <b>{0}</b> pairs. The strongest <b>{1}</b> threads are kept.
      say = And now we do that for every pair. That's nearly fifty million pairs, and we keep only the strongest threads. About seven hundred thousand.  [.3]
    pull = Now let them pull.
      say = Then we let the threads pull.  [3.6]
    mixed = The chemist's families are mixed right through: alike in make, alike in effect, <b>hardly related</b>.
      say = Look at the colours. The chemist's families are mixed right through. Over all those pairs, what a molecule is made of tells you very little about which genes it touches.
    order = A new order, by what they touch:
      say = But there's a new order in here. This group touches the immune system. This one, how the body handles fat. And this one, how it clears out medicines.
    g0 = the immune system and its signals
    g1 = how the body handles fat
    g2 = how it clears out drugs
    credits @ mixed = {0} substances have a thread here. {1} large groups hold {2} % of them. Alike in chemistry against alike in genes: a correlation of {3}, where 1 would be a perfect match (from the authors' own analysis). The layout is the authors' own; of the threads the strongest are drawn.
  `,
  on: {
    begin: [
      [0, 'show', 'hall', 1.2],
      [0, 'jump', 'hall_pair', 1],
      [0, 'jump', 'hall_shelf', 1],
      [0, 'jump', 'hall_bap', 0],
      [0, 'view', 'hall.pair'],
      [1.1, 'hide', 'pair', .6],
      [1.2, 'move', 'hall_pair', 3, 0],
    ],
    all: [
      [1, 'view', 'hall.wall'],
      [2, 'move', 'hall_links', 6.4, 1],
      [3, 'sound', 'spark', 'hall.core', { dur: 4 }],
    ],
    pull: [
      [.4, 'move', 'hall_net', 6, 1],
      [.6, 'view', 'hall.weave', { ease: 'spin' }],
      [.6, 'sound', 'rush', 'hall.core', { dur: 5 }],
      [4.6, 'view', 'hall.net'],
    ],
    mixed: [
      [0, 'view', 'hall.net', { spin: 26, ease: 'spin' }],
    ],
    order: [
      [-.4, 'move', 'hall_comm', 2.4, 1],
      [':2-1.4', 'view', 'hall.g0'],
      [':2+.1', 'move', 'hall_g0', .8, 1],
      [':2+.1', 'line', 'g0'],
      [':2+.1', 'sound', 'pick', 'hall.g0'],
      [':2+.3', 'label', 'hall.g0', 3.4, '{lbl.immune}'],
      [':3-1.3', 'view', 'hall.g1'],
      [':3+.1', 'move', 'hall_g1', .8, 1],
      [':3+.1', 'line', 'g1'],
      [':3+.1', 'sound', 'pick', 'hall.g1'],
      [':3+.3', 'label', 'hall.g1', 3.4, '{lbl.fat}'],
      [':3+.6', 'move', 'hall_g0', .8, .12],
      [':4-1.3', 'view', 'hall.g2'],
      [':4+.1', 'move', 'hall_g2', .8, 1],
      [':4+.1', 'line', 'g2'],
      [':4+.1', 'sound', 'pick', 'hall.g2'],
      [':4+.3', 'label', 'hall.g2', 3.4, '{lbl.drugs}'],
      [':4+.6', 'move', 'hall_g1', .8, .12],
    ],
  },
};
