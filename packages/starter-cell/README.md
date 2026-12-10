# Starter: a cell

What a story made from the cell starter looks like: the shared model cell (`cellSet`, the cell map's and
Back into the cell's cell), its membrane, then its rooms revealed and named one by one, 26 proteins placed where each is
documented (the ER's alone for a moment), and one, NF-kB's p65 (RELA), moving from the cytosol into the nucleus through a
pore; explore mode has the Cell tab (one place alone, the membranes, the move, a picked protein).

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-cell --cell --title "..." --build` on 10 December 2026,
  from the cell starter (`tools/packages/template-cell/`, plan row S1 (the cell as a standard), networks-v351). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched. It is on
  the Experiments set (`"list": "experiments"`) so that what the starter gives can be seen in a headset before anyone
  makes a story of their own from it.
- **Narration**: none recorded. The starter's own words play on the story's own clock (`src/timeline.json`'s
  `narration`, `[[0, 0], [66, 66]]`): the panel shows them, with no voice. A page that asks for
  `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is `node tools/voice/narrate.mjs starter-cell` (then
  `node tools/voice/check.mjs starter-cell`), unheard until someone listens.
- **Not a finding**: an example of the parts, not a story about science; every number it shows is the example's own (made up,
  or computed from the example's parts), as the Data line below says.
- **Data**: 26 illustrative, well-documented proteins in `src/sets/data.js`, each in the place UniProt's subcellular
  location and the Human Protein Atlas give as its main one (a protein found in many places shows its usual ones only),
  no links, and one textbook move (NF-kB's p65 into the nucleus). Anything counted from the list is "in this map".
- **Permission**: the model cell is the project's own drawing, as in the cell map (`spatial`) and Back into the cell
  (`ppicell`), with their permissions (`docs/data-and-permissions.md`); the locations are public annotation.

Its sources are `src/` (`src/README.md` says what each file is for; the starter's own `tools/packages/template-cell/README.md` says
what it shows in full). Check it with `node tools/packages/check.mjs packages/starter-cell --load` and its own test
`node packages/starter-cell/src/test-data.mjs`.
