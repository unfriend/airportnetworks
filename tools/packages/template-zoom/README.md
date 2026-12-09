# A zoom story package's sources (the zoom template)

The template for a story that is one zoom across scales (S4, 9 December 2026): `tools/packages/template/` with its set
replaced by a zoom on the shared zoom parts (`tools/engine/SPEC.md`, "The zoom across scales (S4)"): from the whole Earth
(the globe parts) down to a person standing in Vienna (the body parts, S3), into the liver to one of its cells (the cell
parts, S1) and into the cell's inside to a crowd of proteins and one protein alone (the protein parts, S2), with a scale
bar always on screen (a round length, km to nm, drawn in the scene, so a headset shows it too). One value moves it all,
the view's size, and every moment of it is seekable. At most two levels are drawn at once; a level that has grown past
the view leaves the colour of its stuff round the view (its canvas) until the next is whole. Everything the template's
`README.md` says holds here (starting, the defaults, the rules, the timeline as data); this folder differs in these files:

- `sets/data.js` and `build.mjs`: the data is the place the body stands (`place`: its name and `[lat, lon]`), the body's
  organs (`key|name|what it does`, `BODYK.parse`: seven of the shared table's thirty), the organ the zoom goes into
  (`into`, the liver), the cell's proteins (`symbol|name|what it does|where`, `CELLK.parse`: eleven, each where it is
  documented), the crowd's proteins (`key|name|what it does|credit|share|genes`, `PROTK.parse`: the protein template's
  four, whose structure files `new.mjs` copies into the package's `models/`), the crowd (`side`, `want`, `seed`) and the
  numbers the words quote (`facts`), listed first in `SETS` before the set.
- `sets/zoom.js`: the zoom as a set (`zoomSet`, `ZOOM`) and its five levels, each a set of its own with its options
  (`GLOBE`, `BODY`, `CELL`, `PROT`, `MOL`: here, not in an engine file, so the set harness draws the zoom alone): its size in metres (what it measures
  across), its unit (the metres of one of its set's units: the Earth's radius, a metre, ten micrometres, 46 nanometres;
  the one protein's read off its file, `unit: s => ...`, so it stands at its true size), where it sits in the level before
  (the body on the globe at the data's place, its feet on the ground; the cell at the body's anchor `liver`; the crowd at
  a point of the cell's cytosol; the one protein in the crowd's middle), its focus (the body's middle; the others, where
  the next sits), its own explore params (the one protein stays shown: `explore`),
  its canvas (the ground, the liver's tissue, the cytosol) and the globe's longer window (`out`). Its params, all
  seekable: `zoom_z` (the view's size, log10 of the metres across it), `zoom_ruler` (the scale bar, 0 to 1),
  `zoom_canvas` (the canvas, 0 to 1) and `zoom_glide` (explore mode's: 1 glides at a scale's pace), and every level's own
  (`body_pet`, `body_org`, `body_sel` ..., `cell_org`, `cell_prot` ..., `prot_kind`, `prot_turn` ..., `mol_look`,
  `mol_turn` ...). Its anchors: `centre`, `focus` and each level's as `<level>.<anchor>` (`earth.vienna`, `body.liver`,
  `body.sel`, `cell.nuc`, `prot.ubq`, `mol.hero` ...);
  its views `default`, `side` and `top`, about the focus.
- `models.json`: the crowd's structures' recipe (`tools/mol/build.py`'s, the protein template's); `new.mjs` copies the
  built files from `packages/ppicell/models/`.
- `engine/e1_head.js` and `engine/e2_scene.js`: the defaults extended (`//#extend`) by the levels' parts and the zoom's
  (`@body-data`, `@cell-data`, `@prot-data` and `@zoom-data` in the head; `@globe-look` with `globeSet` and
  `globePrep`, `@body`, `@cell`, `@prot` without its `BALLD` (`@cell` has it) and `@zoom` in the scene), and
  `updateSets~3` in place of the default's `updateSets~2` (`//#extend -updateSets~2`): its build turns and its sending to
  the card one thing a frame serve the zoom's hidden levels too.
- `timeline.json`: five chapters (82 s): the whole Earth, then down to the place (`zoom_z` from 7.4 to 0.6 over 21 s);
  a person, the organs coming in and the liver selected (`"$into"`); into the liver to a cell (to -4.4 over 15 s), its
  organelles and proteins coming in; into the cytosol to the proteins' crowd (to -7 over 8 s), the ubiquitins lit, and
  into one of them at its true size (to -8.2 over 4 s), the crowd gone by itself (its level's window) and the protein's
  look from its coarse balls to each residue; and explore mode; every
  zoom ramp at most half a decade a second at its peak; and the narration's timing (the story's own clock, `[[0, 0],
  [82, 82]]`, until `node tools/voice/narrate.mjs <key>` writes a voice's).
- `text.json` (T1): the story's words by key, English only (`tools/packages/AUTHORING.md`, section 15): the chapters,
  the panel's lines (the sizes, counts and the data's names filled in as `{0}`, `{1}` ...), the labels, the tabs
  (`tab.scenes`, `tab.scales`: the Zoom tab), the scene and the slider (`x.zoomZ`); the Zoom tab's own rows are the
  engine's words. The three labels (`lbl.place`, `lbl.into`, `lbl.hero`) name the data's place, organ and first protein
  in their own words (a timeline label's `{lbl.*}` takes no values): change them with `place`, `into` and `proteins` in
  `sets/data.js` (`src/test-data.mjs` fails while a label does not name what the data says).
- `engine/e3_story.js`: its words (the levels' sizes in the scale bar's words, how many cells line up across a millimetre,
  the powers of ten from the Earth to the crowd: `FACTS`; the one protein's longest side read off its structure file,
  `molLong`), `storyVals()` (`n`, `into`) and `NARROW`.
- `engine/e4_explore.js`: the Zoom tab (`//#use @zoom-pane`, before `XDEF`): the levels' chips (Go to), the view's size as
  a slider and what is across the view, and the thing selected (`zoomRows`, `PANES.scales`); the fields of `XDEF`
  (`zoomZ`, `zoomSel`), each driving its params of the set (F4), so a shared room sees the same view and selection; an
  organ, a protein or a molecule named by pointing and selected by pressing (the canvas's `pickWith~6` ...
  `choosePick~6`) in `zoomSel`; the tab kept up to date while the view glides (`exploreMore` calls `zoomTick`, `sigMainXS`
  is `zoomPanelSig`: at most four times a second, never a frame); `STEP` holds the view's size, the glide and the levels'
  step params; the last line drops `@explore-std`'s `STEP` and its four pick stubs, which the group replaces.
- `src/test-data.mjs` (written by `new.mjs`): the data's test: the levels as the story chains them
  (`tools/engine/zoomk.mjs`, `sets/zoom.js` read with the data, each level's key the one its `make` names, a unit given as
  a function worked out from the structure file: no refusal, two levels at most at every view), the timeline's zoom within
  the slider's ends and every zoom ramp within half a decade a second, the organs, the cell's proteins and the crowd's
  read as their parts read them (the crowd packed from its files), the organ the zoom goes into among the organs, the
  quoted numbers agreeing, the one protein's level as large as its structure file's longest side, and the labels naming
  the data's place, organ and protein.

Start one with `node tools/packages/new.mjs <key> --zoom --build` (`--set <name>` names the set, `zoom` when unsaid, never
a level's name; `tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`.
By hand: copy it as the template (`tools/packages/AUTHORING.md`, section 2, with `template-zoom` for `template`), copy the
crowd's structure files into `models/`, give `story.json` `"needs"` the build's floor (the zoom parts' release: the build
prints the lowest), build, scan and check. `tools/packages/AUTHORING.md`, section 19, "A zoom story", says what to change
first: your place, your organ, your levels and their sizes.
