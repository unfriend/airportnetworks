export default {
  key: 'dew', name: 'Dew', lead: 1.6, tail: 4.73,
  words: `
    title @ begin+.4 = Dew
    back = Back to the table. The coffee is still warm.
      say = Back to the table. The coffee's still warm.  [.6]
    web = The web was there <b>the whole time</b>.
      say = And there's the web in the window. It was there the whole time. You can only see it now because of the dew.
    map = Thousands of studies, each one a drop.
      say = That's what this map is. The threads between the things around us were always there. Then came thousands of small studies, each one a drop. And suddenly, you can see them.  [.5]
    not = Not in it: how much, how long, what adds up, and all that <b>nobody has studied yet</b>.
      say = There's a lot it doesn't know. How much of something you took in. For how long. What happens when it all comes together. And it only knows what somebody has already studied.  [.5]
    last = Not: what are you made of? <b>Who are your neighbours?</b>
      say = But once the next new molecule has had its first few tests, we can ask it a better question. Not, what are you made of. But, who are your neighbours?  [.6]
    yours = Now the web is yours.
      say = And now, the web is yours. Go on. Touch it.
    credits @ map = Data: the authors' deposit (Zenodo 18793297, CC BY 4.0), built on the Comparative Toxicogenomics Database, DisGeNET, the NORMAN network, the European Environment Agency and the Global Burden of Disease study. In the web, the hazard score is the NORMAN network's; it rises weakly with a substance's best connected target, and well studied substances have more of both; the four examples there are our pick. Molecules folded with RDKit. The voice is synthetic (Kokoro). Nothing here is medical advice.
  `,
  on: {
    begin: [
      [0, 'show', 'table', 1.1],
      [0, 'jump', 'table_dim', 0],
      [0, 'jump', 'table_caffeine', 0],
      [0, 'jump', 'table_limonene', 0],
      [0, 'jump', 'table_bap', 0],
      [0, 'jump', 'table_smoke', 0],
      [0, 'jump', 'table_glare', 1],
      [0, 'view', 'table.sun'],
      [.3, 'move', 'table_sun', 5.6, 1],
      [1.1, 'hide', 'europe', .6],
      [1.2, 'view', 'table.sun'],
      [1.3, 'move', 'table_glare', 3.6, 0],
    ],
    back: [
      [1.5, 'view', 'table.back'],
    ],
    web: [
      [-.9, 'view', 'table.back', { nudge: [-4, 0, -.06], ease: 'spin' }],
      [1, 'move', 'table_dew', 8, 1],
      [1.3, 'view', 'table.window'],
      [1.4, 'sound', 'spark', 'table.web', { dur: 5, gain: .6 }],
      [5.4, 'view', 'table.web'],
    ],
    map: [
      [3.8, 'view', 'table.web', { nudge: [8, 1, -.06], ease: 'spin' }],
      [7, 'view', 'table.drop'],
    ],
    not: [
      [-.6, 'view', 'table.drop', { nudge: [4, 1, .02, .012, -.012, 0], ease: 'spin' }],
      [2.6, 'view', 'table.window'],
    ],
    last: [
      [-1, 'view', 'table.window', { nudge: [5, 1, .14], ease: 'spin' }],
      [2.4, 'view', 'table.late'],
    ],
    yours: [
      [-.8, 'view', 'table.late', { nudge: [-4, 0, -.18], ease: 'spin' }],
      [2, 'view', 'table.web'],
      [2.6, 'sound', 'pulse', 'table.web', { gain: .5 }],
      [2.6, 'move', 'table_pluck', 4.5, 1],
      [3.4, 'sound', 'patter', 'table.web', { gain: .35 }],
    ],
    end: [
      [0, 'view', 'table.web', { nudge: [-3, 0, -.06], ease: 'spin' }],
    ],
  },
};
