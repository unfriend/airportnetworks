# Starter: a film

What a story made from the film starter looks like: one unbroken way of the view from a red blood cell through its skin
into the crowd of haemoglobin it is full of, down to one of them and its four seats for oxygen, and back out to the same
cell, bright red now; explore mode goes the same way by hand and empties or fills the seats.

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-film --film --title "Starter: a film" --build` on
  26 December 2026, from the film starter (`tools/packages/template-film/`, networks-v407). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched, but for `data/blood.bin`, which `src/models/blood.mjs` made here and
  `new.mjs` copies from here into every new film story.
- **Narration**: none recorded. The words play on the story's own clock, timed with the voice (`src/voice.json`): the panel
  shows them, with no voice. A page that asks for `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is
  `node tools/voice/narrate.mjs starter-film`, unheard until someone listens.
- **Data**: the red cell's shape is Evans and Fung's (Microvasc Res 4:335, 1972), written out as a formula; the molecule is the
  Protein Data Bank's entry 2DN1 (Park et al., J Mol Biol 360:690, 2006; CC0). How many are in one cell and how close they
  stand is worked out from the usual ranges of a blood count (`src/sets/data.js`), and the crowd is a made-up packing with that
  spacing. The colours, the oxygens' paths and their pace are ours.
- **Permission**: a public-domain (CC0) structure and the app's own drawings.

Its sources are `src/` (`src/README.md` says what each file is for). Check it with `node tools/story/all.mjs starter-film`,
`node tools/packages/check.mjs packages/starter-film --load` and its own test `node packages/starter-film/src/test-data.mjs`.
