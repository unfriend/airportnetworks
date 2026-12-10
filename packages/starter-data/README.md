# Starter: data and sources

What a story made from the data starter looks like: rain at eight gauges on a made-up island, a column a gauge,
month by month and for the year, coloured by how each number was got, every number looked up in the story's data pack
(`DATAK`) with its source, and the Sources tab saying where each came from; explore mode picks a gauge's number.

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-data --data --title "..." --build` on 10 December 2026,
  from the data starter (`tools/packages/template-data/`, plan row S5 (data and sources as a standard), networks-v360). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched. It is on
  the Experiments set (`"list": "experiments"`) so that what the starter gives can be seen in a headset before anyone
  makes a story of their own from it.
- **Narration**: none recorded. The starter's own words play on the story's own clock (`src/timeline.json`'s
  `narration`, `[[0, 0], [64, 64]]`): the panel shows them, with no voice. A page that asks for
  `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is `node tools/voice/narrate.mjs starter-data` (then
  `node tools/voice/check.mjs starter-data`), unheard until someone listens.
- **Not a finding**: an example of the parts, not a story about science; every number it shows is the example's own (made up,
  or computed from the example's parts), as the Data line below says.
- **Data**: made up, and said so everywhere it shows: `src/data/gen_data.mjs` draws the island's rain from a seed, as
  if six gauges came with a log and two only as a chart that two people read off, and works out each gauge's yearly sum;
  it writes `src/sets/data.js`, where every source is marked an example, so the Sources tab says *made up* beside each.
- **Permission**: none needed (made up for the starter; every source record says so).

Its sources are `src/` (`src/README.md` says what each file is for; the starter's own `tools/packages/template-data/README.md` says
what it shows in full). Check it with `node tools/packages/check.mjs packages/starter-data --load` and its own test
`node packages/starter-data/src/test-data.mjs`.
