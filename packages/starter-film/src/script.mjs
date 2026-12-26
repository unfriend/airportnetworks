// The story, line by line: what the panel shows, what the voice says (say), and what moves while it does (how to write one: tools/story/README.md, "The script").
// After a change: node tools/story/score.mjs starter-film, then node packages/starter-film/src/build.mjs. CHANGE: all of it. BRIEF.md comes first.
export default {
  way: { param: 'trip_at', names: 'CELL, SITE, down' },   // (the way's places and turns: sets/world.js)
  sound: 'trip.origin',                                   // (every sound comes from the middle of the picture)
  start: { globin_open: 0, globin_o2: 0 },                // (what moves, as the story begins)
  chapters: [
    {
      key: 'cell', name: 'The ferry',
      words: `
        title @ begin+.3 = Four seats for oxygen
        lede @ begin+.3 = What a red blood cell is full of
        hero = A red blood cell, <b>{0}</b> micrometres across. {1} in a row are as wide as a sheet of paper is thick.
          say = This is a red blood cell. Put thirteen of them side by side, and they are just as wide as a sheet of paper is thick.  [.4]
        ferry = It is a <b>ferry</b>, and its passengers are oxygen.
          say = Think of it as a ferry. Its passengers are oxygen. And about once a minute, it sails right round your body.  [.4]
        in = So where do they <b>sit</b>?
          say = But where do the passengers sit? Let's go in, and have a look.
        credits @ begin+1.2 = The cell's shape: Evans and Fung 1972. Haemoglobin: Protein Data Bank 2DN1. Colours are for telling apart.
      `,
      on: {
        begin: [[0, 'view', 'trip.default'], [0, 'way', 'CELL', 4.7e-6, 'down(40, -30)']],
        ferry: [['>', 'way', 'CELL', 4.2e-6, 'down(30, -8)'], [2, 'stop', 'cell']],
        in: [[1.5, 'way', 'CELL', 4.2e-6, 'down(30, -6)'], [2, 'mark', 'dive', 'we begin to fall'], [2, 'sound', 'whoosh', { gain: .3, dur: 5, pitch: .9 }, 'down into the cell']],
      },
    },
    {
      key: 'crowd', name: 'Packed full',
      words: `
        title = Packed with one protein
        full = Under its skin there is hardly anything but one protein, <b>haemoglobin</b>.
          say = Under its thin skin, the cell is packed with one single protein. Haemoglobin. That is what makes your blood red.  [.4]
        many = About <b>{0} million</b> in this one cell, some {1} nanometres from one to the next.
          say = There are about two hundred and seventy million of them in here, shoulder to shoulder. And each of them is a bench, with four seats.
      `,
      on: {
        begin: [[1.2, 'way', 'SITE', 6e-8, 'down(34, 0)'], [1.6, 'tempo', 'slow']],
        full: [[2, 'way', 'SITE', 1.7e-8, 'down(12, 4)']],
        many: [[2, 'stop', 'crowd'], ['>', 'way', 'SITE', 1.5e-8, 'down(9, 16)']],
      },
    },
    {
      key: 'seats', name: 'Four seats',
      words: `
        title = A bench with four seats
        iron = In each seat sits one atom of <b>iron</b>. The oxygen holds on to it.
          say = Here is one of those benches. Look right through it, and there are the seats. In the middle of each one sits a single atom of iron. That's what the oxygen holds on to.  [.4]
        first = The first one finds it hard. Then the others get in <b>more easily</b>.
          say = The first passenger finds it hard to get in. But once it sits, the whole bench shifts a little. And now the others get in more easily. Two. Three. Four.  [.5]
        full = {0} million benches, {1} seats each: about <b>a billion</b> oxygens in one cell. Full, it turns bright red.
          say = Two hundred and seventy million benches, with four seats each. That's about a billion passengers, on one small ferry. And with every seat taken, the whole cell turns a brighter red.  [1]
        go = Try it yourself
        credits = The molecule is drawn full all along; in life its shape shifts as the seats fill, and all of this is over in a blink.
      `,
      on: {
        begin: [[.6, 'mark', 'bench', 'the one bench has the picture']],
        iron: [[2, 'way', 'SITE', 3.5e-9, 'down(5, 8)'], [':2', 'mark', 'open', 'its body turns to glass'], [':2', 'move', 'globin_open', 2.6, 1], [':2', 'sound', 'rise', { gain: .16 }, 'the body clears']],
        first: [
          [0, 'move', 'globin_o2', 3.6, 1], [3.5, 'sound', 'snap', { gain: .3 }, 'the first seat'], [4.5, 'stop', 'seats'],
          [':4', 'move', 'globin_o2', .7, 2, 'two'], [':4+.6', 'sound', 'snap', { gain: .3, pitch: 1.12 }, 'the second'],
          [':5', 'move', 'globin_o2', .5, 3, 'three'], [':5+.4', 'sound', 'snap', { gain: .3, pitch: 1.26 }, 'the third'],
          [':6', 'move', 'globin_o2', .6, 4, 'four'], [':6+.5', 'sound', 'snap', { gain: .34, pitch: 1.5 }, 'the fourth'],
        ],
        full: [
          [2, 'way', 'SITE', 3.3e-9, 'down(5, -8)'], [2, 'mark', 'full', 'every seat is taken: we rise'], [2.4, 'sound', 'whoosh', { gain: .3, dur: 5, pitch: 1.1 }, 'back out'],
          [2.6, 'tempo', ''], [':3', 'way', 'CELL', 4.4e-6, 'down(28, 6)'],
        ],
        end: [[0, 'way', 'CELL', 4.2e-6, 'down(34, 18)']],
      },
    },
  ],
};
