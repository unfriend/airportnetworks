# A cell story package's sources (the cell template)

The template for a story whose scene is a human cell (S1, 9 December 2026): `tools/packages/template/` with its set
replaced by a cell on the shared cell parts (`tools/engine/SPEC.md`, "The cell (S1)"): the plasma membrane, the nucleus
with its envelope, pores and nucleolus, the endoplasmic reticulum, the Golgi, mitochondria, lysosomes, endosomes,
peroxisomes and the cytoskeleton, the same cell as the spatial interactome's and Back into the cell's, and proteins placed
where each is documented. Everything the template's `README.md` says holds here (starting, the defaults, the rules, the
timeline as data); this folder differs in these files:

- `sets/data.js` and `build.mjs`: the data is the story's proteins, one a line, `SYM|name|what it does|place[:hint] ...`
  (spatial's format, read by `CELLK.parse`), each in the places UniProt and the Human Protein Atlas give for it (26
  illustrative, well-documented ones: insulin outside, its receptor in the membrane, GAPDH in the cytosol, BiP inside the
  ER, TOM20 on the mitochondria's outer membrane, catalase inside peroxisomes ...), no links; the move the last chapter
  shows (`moves`: NF-κB's p65, RELA, from the cytosol into the nucleus through a pore, a textbook step); and the numbers
  the words quote (`facts`, of the list; `madeFacts(C)`, of the made cell: its organelles and pores counted), listed
  first in `SETS` before the cell.
- `sets/cell.js`: the cell as a set (`cellSet`): its proteins as real spheres in one draw (`BALLD`, 8 a protein in each of
  its places: 216 balls), the skins in 12 draws (28,024 triangles at the default detail, 0.5; 115,584 at 1, the two
  cells' own). Its params: `cell_org` (the organelles revealed in `CELLK.ORGS`' order, 0 to 10, each easing in over one:
  1 the membrane alone), `cell_shell` (the skins' strength), `cell_prot` (the proteins revealed, 0 to 1, each at its
  turn), `cell_iso` (a place's number, `CELLK.ix`, alone: its proteins and organelle bright, the rest dim; a step param),
  `cell_sel` (a protein's number in the list, selected; a step param) and `cell_move` (the moves, 0 at rest, 1 done),
  all seekable. Its anchors: `centre`, each organelle (`pm`, `nuc`, `nucl`, `ne`, `er`, `golgi`, `mito`, `lyso`,
  `endo`, `perox`, `cytosk`, `centro`), `sel` (the selected protein) and `mover` (the moving one, where it is now); its
  views `default` (the whole cell), `close` and `nucleus`.
- `engine/e1_head.js` and `engine/e2_scene.js`: the defaults extended (`//#extend`) by the cell's parts (`@cell-data`,
  `CELLK`, in the head; `@cell`, `BALLD`, `CELLD` and `cellSet`, in the scene). The cell's options are the set's own, in
  `sets/cell.js`.
- `timeline.json`: four chapters (66 s): the cell's membrane alone; its rooms revealed one by one and labelled; the
  proteins placed, then the ER's alone (`cell_iso` jumps to `"$er"`, a value `engine/e3_story.js`'s `storyVals()`
  gives); one protein selected (`"$mover"`) and moved into the nucleus (`cell_move` ramped from 0 to 1, a camera on the
  nucleus); and the narration's timing (the story's own clock, `[[0, 0], [66, 66]]`, until
  `node tools/voice/narrate.mjs <key>` writes a voice's).
- `text.json` (T1): the story's words by key, English only (`tools/packages/AUTHORING.md`, section 15): the chapters'
  names, the panel's lines (the counts filled in as `{0}`, `{1}` ...), the labels (`{lbl.nuc}` ... in `timeline.json`),
  the tabs (`tab.scenes`, `tab.parts`: the Cell tab, whose key is not the set's name), the scene and the two switches
  (`x.cellShell`, `x.cellMove`); the Cell tab's own rows are the engine's words.
- `engine/e3_story.js`: its words (the counts from the data, `FACTS`, with the made cell's merged in as `buildStory`
  begins: `madeFacts(CELLK.model())`), `storyVals()` (`er`, `mover`) and `NARROW` (the cell's views a little closer on a
  narrow screen).
- `engine/e4_explore.js`: the Cell tab (`//#use @cell-pane`, before `XDEF`): a place's chips (Show one place), the
  membranes' and the move's switches and the picked protein's line (`cellRows`, `PANES.parts`); the fields of `XDEF`
  (`cellIso`, `cellSel`, `cellShell`, `cellMove`), each driving its param of the set, so a shared room sees the same; a
  protein picked by pointing (the canvas's `pickWith~3` ... `choosePick~3`) selected in `cellSel`; `STEP` holds the step
  params; the last line drops `@explore-std`'s `STEP` and its four pick stubs, which the group replaces.
- `src/test-data.mjs` (written by `new.mjs`): the data's test, with the made cell: the proteins read, placed and moved as
  the story does in Node (`tools/engine/cellk.mjs`) and each of `facts`' and `madeFacts`' numbers checked.

Start one with `node tools/packages/new.mjs <key> --cell --build` (`--set <name>` names the cell's set, `cell` when unsaid;
`tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`. By hand: copy it
as the template (`tools/packages/AUTHORING.md`, section 2, with `template-cell` for `template`), give `story.json`
`"needs"` the build's floor (the cell parts' release: the build prints the lowest), build, scan and check.
`tools/packages/AUTHORING.md`, section 16, "A cell story", says what to change first: your proteins and their places, a
move of your own, the detail and the number of balls.
