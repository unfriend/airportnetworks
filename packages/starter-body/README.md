# Starter: the body

What a story made from the body starter looks like: the LBI tour's standing figure as a whole-body PET scan, the
tracer settling, twelve organs (brain, thyroid, lungs, heart, liver, stomach, spleen, pancreas, kidneys, small intestine,
bone marrow, bladder) coming in inside it, placed by anatomy and named, one body system alone, then one organ brought
out in front of the chest and back; explore mode picks a system and an organ.

- **Made by**: the app's authors, with `node tools/packages/new.mjs starter-body --body --title "..." --build` on 10 December 2026,
  from the body starter (`tools/packages/template-body/`, plan row S3 (the body as a standard), networks-v353). Only its card (`story.json`: kick,
  colour, sentence, length and list, with no `order`, as the Experiments set's other examples and tests) and this file were
  written by hand; `src/` is the starter's, untouched. It is on
  the Experiments set (`"list": "experiments"`) so that what the starter gives can be seen in a headset before anyone
  makes a story of their own from it.
- **Narration**: none recorded. The starter's own words play on the story's own clock (`src/timeline.json`'s
  `narration`, `[[0, 0], [66, 66]]`): the panel shows them, with no voice. A page that asks for
  `audio/narration.mp3` gets a 404, which is expected. A synthetic voice is `node tools/voice/narrate.mjs starter-body` (then
  `node tools/voice/check.mjs starter-body`), unheard until someone listens.
- **Not a finding**: an example of the parts, not a story about science; every number it shows is the example's own (made up,
  or computed from the example's parts), as the Data line below says.
- **Data**: none of anyone's. The figure is the LBI tour's (`packages/lbi/src/sets/body.js`, a point cloud the app's
  code makes, no scan of a real person) and the organs are the microanatomy story's models
  (`packages/micro/src/sets/organs.js`, shapes the app's code makes), both through the shared body parts; the organs'
  one-line descriptions in `src/sets/data.js` are textbook ones. The brightness of the scan is illustrative, not a
  measurement.
- **Permission**: the figure and the models are the app's own drawings, as in those two stories
  (`docs/data-and-permissions.md`); no data to ask for.

Its sources are `src/` (`src/README.md` says what each file is for; the starter's own `tools/packages/template-body/README.md` says
what it shows in full). Check it with `node tools/packages/check.mjs packages/starter-body --load` and its own test
`node packages/starter-body/src/test-data.mjs`.
