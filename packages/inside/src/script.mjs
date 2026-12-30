// The story, line by line (tools/story/README.md, "The script"). This package opens in explore mode, in the hall (engine/e7_app.js): its story is one short chapter there, which says what one can do.
// After a change: node tools/story/score.mjs inside, then node packages/inside/src/build.mjs.
export default {
  sound: 'trip.origin',
  start: {},
  chapters: [
    {
      key: 'hall', name: 'The hall',
      words: `
        title @ begin+.3 = Inside us
        lede @ begin+.3 = A woman and a man, and everything inside them at its true size
        two @ begin+.8 = Choose an organ and go in: five of them lead down to a single molecule. Or go out, to the whole Earth.
        go @ begin+1.8 = Start
        credits @ begin+2 = Made from open data. The Sources button on every card says whose.
      `,
      on: { begin: [[0, 'view', 'trip.default']], go: [[4, 'mark', 'rest', 'all is said']] }, tail: 7,
    },
  ],
};
