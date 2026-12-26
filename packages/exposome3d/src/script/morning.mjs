export default {
  key: 'morning', name: 'Morning', lead: 3.4, tail: 2.33, start: { table_wick: 1 },
  words: `
    title @ begin+.5 = One ordinary morning
    lede @ begin+1.4 = What reaches you before breakfast is over, and the threads between it all
    breath = One breath: <b>smoke, coffee, the street</b>.
      say = Take a breath. It's early, and somebody has just blown out the candle. With that one breath comes a trace of smoke, the smell of coffee, and a little of the street outside.
    food = Then toast, a lemon, a pill.
      say = Then there's breakfast. Toast, a bit too dark on one side. A lemon. And the pill you take without thinking about it.
    hands = <b>Caffeine</b> from the cup, <b>limonene</b> from the peel, <b>benzo[a]pyrene</b> from the burnt edge.
      say = Every one of these things hands you something. The coffee hands you caffeine. The lemon peel, limonene, which is the smell. And the burnt edge of the toast, a small flat molecule with a bad name. Benzo-a-pyrene.  [.4]
    word = The <b>exposome</b>: everything that reaches you from outside, over a whole life.
      say = Scientists have a word for all of it together. Everything that reaches you from the outside, over a whole life. They call it the exposome.  [.5]
    web = There is a web in the window. You can't see it yet.
      say = Oh, and there's a spider's web in that window. You can't see it yet. Keep it in mind.
    credits @ hands = After Lombardo, Hütter, Unterlass and Menche, <i>Nature Communications</i> 17, 5754 (2026). The three molecules are drawn about a hundred million times too large.
  `,
  on: {
    begin: [
      [0, 'view', 'table.title'],
      [1.95, 'sound', 'flutter', 'table.candle', { gain: .5 }],
      [2, 'move', 'table_wick', 1.1, 0],
      [2.4, 'view', 'table.title', { nudge: [1.5, 0, -.18], ease: 'spin' }],
      [2.45, 'move', 'table_smoke', 11.5, 1],
      [5.6, 'view', 'table.smoke'],
    ],
    breath: [
      [5, 'view', 'table.smoke', { nudge: [5, 1, -.06, 0, .04, 0], ease: 'spin' }],
      [7.6, 'view', 'table.breath'],
    ],
    food: [
      [-.5, 'view', 'table.breath', { nudge: [-3, 0, -.1, -.16, .03, 0], ease: 'spin' }],
      [2.2, 'view', 'table.food', { nudge: [-5, 0, -.12, -.07, 0, 0] }],
    ],
    hands: [
      [-.4, 'view', 'table.food', { nudge: [6, 2, -.1, .13, -.02, .05], ease: 'spin' }],
      [2, 'move', 'table_caffeine', 3.4, 1],
      [2.1, 'sound', 'rise', 'table.cup', { dur: 1.4, gain: .6 }],
      [2.6, 'view', 'table.rise'],
      [3, 'move', 'table_dim', 7, .45],
      [3.6, 'label', 'table.caffeineU', 5.4, 'Caffeine'],
      [4.1, 'move', 'table_limonene', 3.4, 1],
      [4.2, 'sound', 'rise', 'table.lemon', { dur: 1.4, gain: .6 }],
      [5.6, 'label', 'table.limoneneU', 5.4, 'Limonene'],
      [6.7, 'move', 'table_bap', 4, 1],
      [6.8, 'sound', 'rise', 'table.toast', { dur: 1.6, gain: .6 }],
      [9.6, 'label', 'table.bapU', 5, '<b>Benzo(a)pyrene</b>', 'amb'],
    ],
    word: [
      [-2.2, 'view', 'table.rise', { nudge: [-5, 0, -.12], ease: 'spin' }],
      [2.4, 'view', 'table.three', { nudge: [0, 0, 0, -.1, 0, 0] }],
    ],
    web: [
      [-1.2, 'view', 'table.three', { nudge: [5, 1, -.1, -.1, 0, 0], ease: 'spin' }],
      [-.8, 'move', 'table_dim', 1.8, 0],
      [1.3, 'view', 'table.web0'],
    ],
    end: [
      [-3.9, 'view', 'table.web0', { nudge: [3, 0, -.05], ease: 'spin' }],
      [-3.2, 'move', 'table_dim', 2.4, 1],
      [-1.25, 'view', 'table.three'],
    ],
  },
};
