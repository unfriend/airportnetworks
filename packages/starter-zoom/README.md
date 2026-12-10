# Starter: across scales

What a story made from the zoom starter looks like: one seekable zoom from the whole Earth down to a person
standing in Vienna, into the liver to one of its cells, into the cell to a crowd of proteins and one protein at its true
size, with a scale bar always on screen (km to nm); one value moves it all (the view's size), at most two levels drawn at
once; explore mode glides along it.

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-zoom --zoom --title "..." --build` on 10 December 2026,
  from the zoom starter (`tools/packages/template-zoom/`, plan row S4 (the zoom across scales as a standard), networks-v357). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched. It is on
  the Experiments set (`"list": "experiments"`) so that what the starter gives can be seen in a headset before anyone
  makes a story of their own from it.
- **Narration**: none recorded. The starter's own words play on the story's own clock (`src/timeline.json`'s
  `narration`, `[[0, 0], [82, 82]]`): the panel shows them, with no voice. A page that asks for
  `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is `node tools/voice/narrate.mjs starter-zoom` (then
  `node tools/voice/check.mjs starter-zoom`), unheard until someone listens.
- **Not a finding**: an example of the parts, not a story about science; every number it shows is the example's own (made up,
  or computed from the example's parts), as the Data line below says.
- **Data**: none of anyone's. The Earth is the network theory story's globe (its land Natural Earth's, public domain), the
  person the LBI tour's figure with the microanatomy story's organ models (shapes the app's code makes), the cell the
  shared model cell with eleven proteins each where it is documented (UniProt, the Human Protein Atlas), the crowd the
  protein starter's four structures from the Protein Data Bank (CC0; their files copied from Back into the cell's
  `models/`), its mix and packing made up; Vienna's place is its latitude and longitude. Every size is computed from
  the levels (`src/sets/data.js`, `src/sets/zoom.js`).
- **Permission**: the same as those stories' parts (`docs/data-and-permissions.md`): public-domain land, the app's own
  drawings, CC0 structures.

Its sources are `src/` (`src/README.md` says what each file is for; the starter's own `tools/packages/template-zoom/README.md` says
what it shows in full). Check it with `node tools/packages/check.mjs packages/starter-zoom --load` and its own test
`node packages/starter-zoom/src/test-data.mjs`.
