# The cell map (`spatial`): its sources

`node packages/spatial/src/build.mjs` writes `packages/spatial/main.js` (`--check`: is it current?) from the app's kit
(`tools/engine/kit.js`), the shared engine parts (`tools/engine/`) and the files here, as every built story is made
(`docs/agents/stories.md`); then `node tools/packages/scan.mjs`. Until December 2026 the story was hand-written: its
`main.js` was its source, with 1,500 lines of headset code of its own. Its cell, chapters, narration, words and explore
features are those it had; the headset's panels, menus, landing cards, framing and the shared hooks are now the engine's,
as in the other built stories.

## What is where

- `sets/model.js`: the model cell, kept byte for byte as the hand-written story had it: the places, proteins, links and
  moves (the lists at its top), the network made of them, the cell's compartments, the layout (`LAYOUT_DATA`, stored by
  `layout.mjs`; `solveLayout()` works it out again when the lists change and it is not stored yet), the curves, the
  shaders, the cell's scene (`buildScene`) and the explore maths (`present`, `bestPath`, `reachInfo`, `partnersByPlace`,
  the search). It is not a set: `build.mjs` pastes it, from its line `// Spatial interactome data` on, inside a function
  of its own (`SPATIAL_CELL`), and `packages/pass/src/build.mjs` pastes the same lines as `PASS_SPATIAL`. Its header says
  so; never edit it without rebuilding both stories (this one first, then pass).
- `sets/cell.js`: the story's one set (`SETS.cell`): the model's scene in the set's group, faded with it, lit and its
  points sized by a draw hook (the camera read from its `matrixWorld`), and everything the hand-written frame did to the
  cell (its `applyUniforms`, the travelling proteins) done from the set's params (`cell_org` ... `cell_s6`; the list is in
  its header) in `update(S, t)`. The proteins' picking for the headset's ray (`pick`).
- `engine/e1_head.js`: the head (the shared parts).
- `engine/e2_scene.js`: the model made once (`CM`), the names the story uses taken from it, the shared scene parts, and
  `resize` with the hand-written story's framing (no strip fit; its own focus-mode fit).
- `engine/e3_story.js`: the narration's timing (`NARRATION_SYNC`, `NARRATION_ENDS`: `tools/voice/narrate.mjs spatial`
  writes them here), the chapters (`CH`), `buildStory` (the panel's words, the params' keys, labels, sound cues,
  highlights), the camera (`buildCamera`, `camAt`: the hand-written story's waypoints as [lat, lon, distance above the
  surface], turned into the engine's views by `storyCam`/`toView`), the labels and `updateStoryDOM`.
- `engine/e4_explore.js`: explore mode: the five tabs (Protein, Paths, Places, Moves, Proximity), the search, the moves,
  the bar's Colour, Organelles and Interaction lines, the shared state (`collabState`, `collabApply`, `collabView`: the
  shapes the hand-written story shared, so a room's `FORMAT` did not change), the page's picking and dragging, and the
  headset's picks (`pickWith`, `choosePick`: in the Paths tab a press fills From, then To).
- `engine/e5_xr.js`: the shared headset code, and the story's own few lines (the Paths tab's ends, the zoom's limits,
  thicker highlights in a headset).
- `engine/e6_panels.js`: the shared panels, and each tab's pane drawn for the headset (`drawTabPane`: the twins of the
  `render*` panes, with the on-panel keyboard) and the explore footer (`drawFootX`).
- `engine/e7_app.js`: the narration, `APP` (entering explore mode and the story), the start and a link's
  `#spatial&explore&tab=...&color=...&cell=...&iso=...&q=...&move=...&bait=...&now&nofly`.
- `layout.mjs`: stores the layout in `sets/model.js` (`--check`); then rebuild this story and pass.
- `test-cell.mjs`: the cell's counts, the stored layout current, the chapters and the narration's timing to the
  millisecond, and the model pasted unchanged into `main.js` (`node packages/spatial/src/test-cell.mjs`, no browser).
- `minis.js`, `props.json`: the miniature (`spatial.cell`, kit b; `node tools/lowpoly/build.mjs`).
- `SPEC.md`: the brief of the rewrite.

## Known differences from the hand-written story

For the owner to judge on the headset; each is left as the shared engine does it.

- Dragging the cell with the grip in explore mode (the engine's `dragGlobe`, `tools/engine/e5_xr.js`): the azimuth
  turns by the ray's own angle. The hand-written story divided that turn by cos(latitude) (at least 0.3), so near the
  cell's poles a drag now lags the ray where it used to keep up with it.

Put back in v264 (found in the rebuild's review): the sound effects' places (`sfxPos` in `engine/e7_app.js` is the
story's own again: a protein's copy, an organelle's anchor; the shared one put every sound in the cell's middle,
`test-cell.mjs` checks it), and the title arc and the Signals chapter's step count drawn teal in a headset
(`XR_ARC_COL`, the shared colour list's `teal`).
