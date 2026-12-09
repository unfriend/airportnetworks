# A protein story package's sources (the protein template)

The template for a story whose scene is proteins as structures (S2, 9 December 2026): `tools/packages/template/` with
its set replaced by proteins on the shared protein parts (`tools/engine/SPEC.md`, "Proteins (S2)"): one protein alone at
three distances (far: a few balls, its coarse form; middle: its surface; near: its residues as balls, coloured by chain)
and a crowd of a few kinds packed in a cube, drawn at three distances by `MOLC` (Back into the cell's crowd, generalised).
Everything the template's `README.md` says holds here (starting, the defaults, the rules, the timeline as data); this
folder differs in these files:

- `sets/data.js` and `build.mjs`: the data is the story's proteins, one a line, `key|name|what it does|credit|share|SYM
  SYM` (read by `PROTK.parse`), four illustrative, well-documented structures from the Protein Data Bank (public domain,
  CC0): ubiquitin (1UBQ), calmodulin (1CLL), actin (1ATN) and tubulin's alpha-beta pair (1JFF); the crowd (`crowd`: a cube
  550 angstroms across, 600 molecules by the shares, seed 23: the same crowd on every device and at every seek); the
  complex the third chapter shows (`complex`: tubulin's chains A and B); and the numbers the words quote (`facts`),
  listed first in `SETS` before the set. The last field (gene symbols) is the bridge to a cell story (`PROTK.bySym`): a
  cell's protein opened as its structure.
- `models.json`: the structures' recipe (`tools/mol/README.md`, `tools/mol/build.py`), the four entries Back into the
  cell's own `src/models.json` has. `tools/packages/new.mjs` copies it to `src/models.json` and copies the built files
  (`models/<key>.mol` and their `index.json` entries, with each structure's credit) from `packages/ppicell/models/`, so a
  new story runs before anyone builds a structure; a protein of your own is an entry here, built with
  `tools/mol/build.py packages/<key>/src/models.json packages/<key>/models`.
- `sets/prot.js`: the proteins as a set (`protSet`, `PROT`: its proteins and crowd the data's). Its params, all seekable:
  `prot_a` (the whole set's strength), `prot_one` (the protein alone shown, 0 to 1), `prot_look` (its distance, 0 far, 1
  middle, 2 near: each look cross-fades into the next), `prot_hero` (which protein is alone, its number in the list; a
  step param), `prot_chain` (a chain lit, -1 none; a step param), `prot_open` (the crowd shown, 0 to 1), `prot_fit` (the
  protein alone grown from its own size to its size in the crowd, 0 to 1), `prot_kind` (a kind lit in the crowd, -1 none;
  a step param), `prot_sel` (a molecule selected; a step param) and `prot_turn` (the turn of the protein and the crowd,
  in radians: the crowd's only motion, never live). Its anchors: `centre`, `hero` (the protein alone), `chain0` ...
  `chain7` (its chains' middles), `corner` (the crowd's), `sel` (the selected molecule) and each protein's key (its
  molecule nearest the middle); its views `far`, `default`, `near` (the protein alone), `cube` (the whole crowd) and
  `inside` (within it, where the near level shows).
- `engine/e1_head.js` and `engine/e2_scene.js`: the defaults extended (`//#extend`) by the proteins' parts (`@prot-data`,
  `PROTK`, in the head; `@prot`: `MOLS`, `molLoad`, `molParse`, `molMaterial`, `molCoarse`, `BALLD`, `MOLC`, `protPrep`
  and `protSet`, in the scene).
- `timeline.json`: four chapters (64 s): one protein (ubiquitin) from far to near; the crowd of the four kinds, seen whole,
  then from inside, one kind lit (`"$lit"`, calmodulin); tubulin's alpha-beta pair alone and near (`"$complex"`), each of
  its chains lit and labelled; and explore mode; and the narration's timing (the story's own clock, `[[0, 0], [64, 64]]`,
  until `node tools/voice/narrate.mjs <key>` writes a voice's).
- `text.json` (T1): the story's words by key, English only (`tools/packages/AUTHORING.md`, section 15): the chapters,
  the panel's lines (the counts filled in as `{0}`, `{1}` ...), the labels, the tabs (`tab.scenes`, `tab.protein`: the
  Protein tab), the scene and the two controls (`x.protOne`, `x.protLook`); the Protein tab's own rows are the engine's
  words.
- `engine/e3_story.js`: its words (the counts from the data, `FACTS`), `storyVals()` (`complex`, `lit`) and `NARROW` (the
  views a little closer on a narrow screen).
- `engine/e4_explore.js`: the Protein tab (`//#use @prot-pane`, before `XDEF`): a kind's chips (Light, Show one protein),
  the alone switch and the distance slider, and the protein's or the picked molecule's lines (`protRows`,
  `PANES.protein`); the fields of `XDEF` (`protKind`, `protSel`, `protOne`, `protLook`), each driving its param of the set
  (F4), so a shared room sees the same; a molecule picked by pointing (the canvas's `pickWith~4` ... `choosePick~4`)
  selected in `protSel`; `STEP` holds the step params; the last line drops `@explore-std`'s `STEP` and its four pick
  stubs, which the group replaces.
- `src/test-data.mjs` (written by `new.mjs`): the data's test: the proteins read as the story reads them, each structure
  file present with its credit, and the crowd packed in Node as the story packs it (`tools/engine/protk.mjs`), every
  molecule it wants fitting.

Start one with `node tools/packages/new.mjs <key> --protein --build` (`--set <name>` names the set, `prot` when unsaid;
`tools/packages/AUTHORING.md`, "Quick start"), then `node tools/packages/check.mjs packages/<key> --load`. By hand: copy it
as the template (`tools/packages/AUTHORING.md`, section 2, with `template-protein` for `template`), copy the four
structure files and their `index.json` entries from `packages/ppicell/models/` into the package's `models/`, give
`story.json` `"needs"` the build's floor (the protein parts' release: the build prints the lowest), build, scan and check.
`tools/packages/AUTHORING.md`, section 17, "A protein story", says what to change first: your structures, the crowd's
size and shares, the complex.
