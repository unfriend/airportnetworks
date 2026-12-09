# A body story package's sources (the body template)

The template for a story whose scene is a human body and its organs (S3, 9 December 2026): `tools/packages/template/`
with its set replaced by the body on the shared body parts (`tools/engine/SPEC.md`, "The body (S3)"): the LBI tour's
standing figure as a total-body PET scan (its points the tour's, to the last bit), with the tissue microanatomy story's
organ models inside it (micro's, to the last bit), each placed by anatomy, highlighted by body system, named, picked, and
one brought out of the body to a spot in front of the chest and back, all seekable. Everything the template's `README.md`
says holds here (starting, the defaults, the rules, the timeline as data); this folder differs in these files:

- `sets/data.js` and `build.mjs`: the data is the story's organs, one a line, `key|name|what it does` (read by
  `BODYK.parse`): twelve of the shared table's thirty (the LBI tour's network of organs: brain, thyroid, lungs, heart,
  liver, stomach, spleen, pancreas, kidneys, small intestine, bone marrow, bladder), each a key of `BODYK.ORGANS`, which
  holds its model, its body system, its size and its place in the figure; the system the third chapter shows alone and
  the organ the fourth brings out (`show`); and the numbers the words quote (`facts`), listed first in `SETS` before the
  set.
- `sets/body.js`: the body as a set (`bodySet`, `BODY`: its organs the data's, the spot an organ is brought out to and its
  radius there). Its params, all seekable: `body_pet` (the tracer: 0 just injected, 1 the steady scan), `body_scan` (the
  scan's strength, 0 to 1), `body_org` (the organs shown in the list's order, each easing in over one unit: 0 none, the
  list's length all), `body_names` (their names, 0 to 1), `body_sys` (one body system alone, its number in
  `BODYK.SYSTEMS`, -1 none: the others' organs become ghosts; a step param), `body_sel` (an organ selected, its number in
  the list, -1 none; a step param), `body_focus` (the selected organ brought out to the spot, 0 to 1) and `body_turn` (it
  turned there, in degrees). A pair (the kidneys, adrenals, ovaries, breasts ...: `BODYK.ORGANS`' last field) is drawn
  twice, the first copy on the person's left (the one a selection brings out) and the second its mirror image, and picked
  as either; the lungs are one model. Its anchors: `centre`, `head`, `feet`, `chest`, `belly`,
  `injection`, `aorta` (the figure's, on the aortic arch), `spot`, `sel`, and each organ as `organ:<key>` and as its key
  where that is free (all but the aorta, `organ:aorta` only); its views `default` and `side` (the whole figure), `torso` and
  `organ` (the spot).
- `engine/e1_head.js` and `engine/e2_scene.js`: the defaults extended (`//#extend`) by the body's parts (`@body-data`:
  `BODYK`, the systems, the organs' table, the parser, `ORGANK`, micro's thirty models, in the head; `@body`: `bodyCloud`,
  the figure's points made a slice at a time, `bodyPrep` and `bodySet`, in the scene).
- `timeline.json`: five chapters (66 s): the scan as the tracer spreads; the organs coming in, named, inside the ghosted
  scan; one body system alone (`"$sys"`, digestion), the rest ghosts; one organ selected and brought out to the spot,
  turning (`"$sel"`, the heart); and explore mode; and the narration's timing (the story's own clock, `[[0, 0], [66, 66]]`,
  until `node tools/voice/narrate.mjs <key>` writes a voice's).
- `text.json` (T1): the story's words by key, English only (`tools/packages/AUTHORING.md`, section 15): the chapters,
  the panel's lines (the counts filled in as `{0}`, `{1}` ...), the labels, the tabs (`tab.scenes`, `tab.organs`: the
  Body tab), the scene and the two switches (`x.bodyScan`, `x.bodyFocus`); the Body tab's own rows are the engine's words.
- `engine/e3_story.js`: its words (the counts from the data and from the organs as the story reads them, `FACTS`: how
  many systems, how many organs in the one shown alone), `storyVals()` (`n`, `sys`, `sel`) and `NARROW` (the views a
  little further back on a narrow screen).
- `engine/e4_explore.js`: the Body tab (`//#use @body-pane`, before `XDEF`): a system's chips (Show one system), the scan
  and bring-out switches, and the selected organ's lines (`bodyRows`, `PANES.organs`); the fields of `XDEF` (`bodySys`,
  `bodySel`, `bodyScan`, `bodyFocus`), each driving its param of the set (F4), so a shared room sees the same; an organ
  named by pointing and selected by pressing (the canvas's `pickWith~5` ... `choosePick~5`) in `bodySel`; `STEP` holds the
  step params; the last line drops `@explore-std`'s `STEP` and its four pick stubs, which the group replaces.
- `src/test-data.mjs` (written by `new.mjs`): the data's test: the organs read as the story reads them
  (`tools/engine/bodyk.mjs`), each one's model built in Node with its spheres for picking, the system and the organ the
  chapters show found, the quoted numbers agreeing, the triangles within the starter's bound.

Start one with `node tools/packages/new.mjs <key> --body --build` (`--set <name>` names the set, `body` when unsaid;
`tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`. By hand: copy it
as the template (`tools/packages/AUTHORING.md`, section 2, with `template-body` for `template`), give `story.json`
`"needs"` the build's floor (the body parts' release: the build prints the lowest), build, scan and check.
`tools/packages/AUTHORING.md`, section 18, "A body story", says what to change first: your organs, the system and the
organ the chapters show, the spot.
