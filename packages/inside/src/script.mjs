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
        lede @ begin+.3 = Two people, and everything inside them at its true size
        two @ begin+.8 = A woman and a man, both closed. Choose an organ, and we go in.
        out @ begin+1.4 = Or go the other way: out through the roof, over Vienna, to the whole Earth.
        go @ begin+1.8 = Look for yourself
        credits @ begin+2 = Bodies: MakeHuman (CC0). Organs: Human Reference Atlas, HuBMAP. Bones, stomach: BodyParts3D, © The Database Center for Life Science. Heart: Rodero et al. 2021. All three CC BY 4.0, changed by us. More on each card.
      `,
      on: { begin: [[0, 'view', 'trip.default']], go: [[4, 'mark', 'rest', 'all is said']] }, tail: 7,
    },
  ],
};
