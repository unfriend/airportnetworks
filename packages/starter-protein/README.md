# Starter: proteins

What a story made from the protein starter looks like: one protein, ubiquitin, seen from far (a few balls),
middle (its surface) and near (each amino acid a ball), then a crowd of four kinds packed in a cube (`MOLC`, Back into
the cell's crowd), then tubulin's alpha-beta pair, its two chains lit in turn; explore mode picks the protein, the
distance and the crowd.

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-protein --protein --title "..." --build` on 10 December 2026,
  from the protein starter (`tools/packages/template-protein/`, plan row S2 (proteins as a standard), networks-v352). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched. It is on
  the Experiments set (`"list": "experiments"`) so that what the starter gives can be seen in a headset before anyone
  makes a story of their own from it.
- **Narration**: none recorded. The starter's own words play on the story's own clock (`src/timeline.json`'s
  `narration`, `[[0, 0], [64, 64]]`): the panel shows them, with no voice. A page that asks for
  `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is `node tools/voice/narrate.mjs starter-protein` (then
  `node tools/voice/check.mjs starter-protein`), unheard until someone listens.
- **Not a finding**: an example of the parts, not a story about science; every number it shows is the example's own (made up,
  or computed from the example's parts), as the Data line below says.
- **Data**: four structures from the Protein Data Bank, public domain (CC0): ubiquitin (1UBQ, Vijay-Kumar et al., 1987),
  calmodulin (1CLL, Chattopadhyaya et al., 1992), actin (1ATN, Kabsch et al., 1990) and tubulin's pair (1JFF, Lowe et al.,
  2001), each credited on its line in `src/sets/data.js`; their files in `models/` are copies of Back into the cell's
  (`packages/ppicell/models/`, made by `tools/mol/build.py` from `src/models.json`). The crowd's mix (the shares) and
  its packing (seed 23) are made up.
- **Permission**: the PDB's data are CC0; the files are Back into the cell's, with its permission
  (`docs/data-and-permissions.md`).

Its sources are `src/` (`src/README.md` says what each file is for; the starter's own `tools/packages/template-protein/README.md` says
what it shows in full). Check it with `node tools/packages/check.mjs packages/starter-protein --load` and its own test
`node packages/starter-protein/src/test-data.mjs`.
