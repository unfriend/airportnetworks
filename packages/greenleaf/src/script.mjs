// The story, line by line: what the panel shows, what the voice says (say), and what moves while it does (how to write one: tools/story/README.md, "The script").
// After a change: node tools/story/score.mjs greenleaf --speak, then node packages/greenleaf/src/build.mjs. BRIEF.md comes first.
export default {
  way: { param: 'trip_at', names: 'CELL, GRAIN, PILE, SITE, down' },   // (the way's places and turns: sets/world.js)
  sound: 'trip.origin',                                                // (every sound comes from the middle of the picture)
  start: { leaf_split: 0, leaf_out: 0, plate_open: 0, plate_rain: 0, plate_blue: 1, plate_green: 1, plate_red: 1, plate_hand: 0 },
  chapters: [
    {
      key: 'eater', name: 'A picky eater',
      words: `
        title @ begin+.3 = Why a leaf is green
        lede @ begin+.3 = What it takes from the light, and what it leaves
        food = Sunlight is a leaf's food. It looks white, but it is <b>all colours at once</b>.
          say = Sunlight is a leaf's food. It looks white, but it is all colours at once. And a leaf is a picky eater.  [.3]
        inside = One cell of a leaf, {0} micrometres tall. <b>Only its grains are green.</b>
          say = Here we are inside one. This is one of its cells, and it's as clear as water. Only the little grains in it are green.  [.3]
        in = So what does it <b>leave on the plate</b>?
          say = So what does it leave on the plate? Let's go into one of those grains.
        credits @ begin+1.2 = Drawn to scale. The rays and the strong colours are ours; the cell is round-numbered from textbooks.
      `,
      on: {
        begin: [[0, 'view', 'trip.default'], [0, 'way', 'CELL', 3.6e-5, 'down(20, -34)']],
        food: [[.5, 'mark', 'meal', 'the light comes'], [':2', 'move', 'leaf_split', 2.6, 1, 'the white rays part into their colours'], [':2', 'sound', 'rise', { gain: .2 }, 'white light parts']],
        inside: [['>', 'way', 'CELL', 3.2e-5, 'down(16, -12)'], [2, 'stop', 'cell'], [':2', 'mark', 'wall', 'the wall is named'], [':3', 'mark', 'grains', 'the grains are named']],
        in: [[0, 'way', 'CELL', 3.1e-5, 'down(18, -8)'], [.6, 'mark', 'dive', 'the names go, we begin to fall'], [':2', 'sound', 'whoosh', { gain: .3, dur: 5, pitch: .9 }, 'down into the cell']],
      },
    },
    {
      key: 'plates', name: 'Piles of plates',
      words: `
        title = A grain full of plates
        grain = The grain is a <b>chloroplast</b>. Inside: green plates, some {0} to a pile.
          say = It's called a chloroplast. And it really is full of plates. Thin green ones, pile after pile.  [.3]
        skin = Each plate is packed with <b>one protein</b> that catches light.
          say = Each plate is packed with a protein that catches light. It may well be the commonest protein of its kind on Earth.
      `,
      on: {
        begin: [[.8, 'way', 'GRAIN', 3e-6, 'down(34, 0)']],
        grain: [[':2+.4', 'way', 'PILE', 5.6e-7, 'down(24, 10)'], ['>', 'way', 'PILE', 4.8e-7, 'down(22, 18)'], ['>', 'stop', 'plates'], [':3', 'mark', 'piles', 'the pile is named']],
        skin: [['>', 'way', 'SITE', 1.7e-8, 'down(30, 16)']],
      },
    },
    {
      key: 'bite', name: 'Red, blue, green', tail: 3,
      words: `
        title = What it takes, what it leaves
        green = One of them, and in it <b>{0} molecules of chlorophyll</b>: the green of every leaf.
          say = Here is one. Look right through it: forty-two small molecules. Chlorophyll. That's the green of every leaf.  [.3]
        take = Blue: taken. Red: taken. <b>Green goes on.</b>
          say = Now let the light in, just as it falls on every leaf on a summer morning, red and green and blue together. Blue: gone. Red: gone. And green? Green goes straight on. Hardly anyone here has a taste for it.  [.3]
        pass = What stays is the light's <b>energy</b>. It is handed on, to where it splits water.
          say = This food leaves no crumbs, though. The light is gone, and only its energy stays, handed on from one to the next. In the end it pulls water apart. That's how a leaf makes its sugar, and the oxygen you breathe.  [.3]
        left = The green you see is <b>what the leaf leaves on its plate</b>.
          say = So the green you see is not what a leaf likes. It is what it leaves on the plate.  [1]
        go = Try it yourself
        credits = Light has no size like this: its waves are some seventy times as long as the protein. A whole leaf keeps much of the green too, but lets far more of it go. The protein: Protein Data Bank 1RWT.
      `,
      on: {
        begin: [[.4, 'mark', 'one', 'the one protein has the picture'], [1, 'tempo', 'slow']],
        green: [[.6, 'way', 'SITE', 4.7e-9, 'down(36, 4)'], [':2', 'mark', 'open', 'its body turns to glass'], [':2', 'move', 'plate_open', 2.2, 1], [':2', 'sound', 'rise', { gain: .16 }, 'the body clears'], [':3', 'stop', 'protein']],
        take: [
          [0, 'mark', 'meal2', 'the light comes'],
          [-.4, 'jump', 'plate_blue', 0], [-.4, 'jump', 'plate_red', 0], [-.4, 'jump', 'plate_green', 0], [-.3, 'jump', 'plate_rain', 1],
          [0, 'way', 'SITE', 4.4e-9, 'down(32, -4)'],
          [':2-.5', 'move', 'plate_blue', .6, 1, 'blue comes in'], [':2+.6', 'sound', 'snap', { gain: .3 }, 'a blue one is taken'],
          [':3-.5', 'move', 'plate_red', .6, 1, 'red comes in'], [':3+.6', 'sound', 'snap', { gain: .3, pitch: .8 }, 'a red one is taken'],
          [':4-.3', 'move', 'plate_green', .8, 1, 'green comes in, and goes on'],
          ['>', 'way', 'SITE', 4.2e-9, 'down(31, -10)'],
        ],
        pass: [[':2+3', 'stop', 'light'], [':2', 'move', 'plate_hand', 1.5, 1, 'the glow runs on, from one to the next'], [':2+.4', 'sound', 'spark', { gain: .3 }, 'handed on'], [':4', 'way', 'SITE', 4.2e-9, 'down(36, -16)'], [':4+.2', 'sound', 'whoosh', { gain: .3, dur: 5, pitch: 1.1 }, 'back out'], [':4+2', 'tempo', '']],
        left: [
                    [':2-.6', 'way', 'CELL', 3.3e-5, 'down(16, 8)'], [':2-.8', 'move', 'leaf_out', 3, 1, 'green light leaves the cell'],
        ],
        end: [[0, 'way', 'CELL', 3.1e-5, 'down(14, 14)']],
      },
    },
  ],
};
