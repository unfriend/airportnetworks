# Network medicine (`proteins`): its sources

`node packages/proteins/src/build.mjs` writes `packages/proteins/main.js` (`--check`: is it current?) from the app's kit
(`tools/engine/kit.js`), the shared engine parts (`tools/engine/`) and the files here, as every built story is made
(`docs/agents/stories.md`); then `node tools/packages/scan.mjs`. Until December 2026 the story was hand-written: its
`main.js` was its source, with 1,800 lines of headset code of its own. Its network, chapters, narration, words and explore
features are those it had; the headset's panels, menus, landing cards, framing and the shared hooks are now the engine's,
as in the other built stories.

## What is where

- `sets/model.js`: the story's model, kept byte for byte as the hand-written story had it but for the narration's table,
  the chapters, the camera and `resize` (they moved to the engine files): the curated network (`PPI`: 254 proteins, each
  with its place in the cell, 375 interactions, the breast cancer genes; `STATS` worked out beforehand with NetworkX),
  the network made of it (`NET`), the graph maths (`bfs`, `bestPath`, `connectivity`, `mulberry`: since 7 December 2026
  the airports story's `sets/graph.js`, the same text both models held, which `build.mjs` takes by
  `use('airports/graph')` and pastes at the line `//@@GRAPH@@`), the curves and tubes, the shaders,
  the cell's scene (`buildScene`), the highlights (`setHighlight`) and the marks on the proteins (`setPathAttribute`,
  `setFocusSet`, `setClosedAttributes`). It is not a set: `build.mjs` pastes it, from its line `// Curated, illustrative`
  on, inside a function of its own (`PROTEINS_CELL`), so its names (`GL`, `buildScene`, `$` ...) never meet the engine's.
  Nothing else reads it.
- `sets/cell.js`: the story's one set (`SETS.cell`): the model's scene in the set's group, faded with it, its membrane lit
  and its points sized by a draw hook (the camera read from its `matrixWorld`), and what the hand-written frame did to the
  cell (`applyUniforms`) done from the set's params (`cell_nodes` ... `cell_selp`; the list is in its header) in
  `update(S)`. Where a label stands (`labelAt(i, h, o)`: on top of its protein's pillar, into a label's kept array `o`) and the headset's pick (`pick`).
- No `engine/e1_head.js`: the story takes the default head (`tools/engine/defaults/e1_head.js`); its own read as
  the default but for its top comment, now `../README.md`'s, and went on 7 December 2026 (the same program).
- `engine/e2_scene.js`: the model made once (`CM`), the names the story uses taken from it, the shared scene parts, and
  `resize` with the hand-written story's framing (no strip fit; its own focus-mode fit).
- `engine/e3_story.js`: the narration's timing (`NARRATION_SYNC`, `NARRATION_ENDS`: `tools/voice/narrate.mjs proteins`
  writes them here), the chapters (`CH`), `buildStory` (the panel's words, the params' keys, labels, sound cues,
  highlights, the camera's waypoints), the camera (`camAt`: the hand-written story's `[lat, lon, distance above the
  surface, tilt, heading]`, turned into the engine's views by `toView`, read back by `fromView`), the labels and
  `updateStoryDOM` (the glowing sets, the bars, the steps counted, the robustness share).
- `engine/e4_explore.js`: explore mode: the five tabs (Protein, Paths, Hubs, Modules, Knockouts; their keys `airport`,
  `path`, `hubs`, `communities`, `closures` as the hand-written story shared them), the search, the knockouts, the bar's
  Colour, Pillars and Interaction lines, the shared state (`collabState`, `collabApply`, `collabView`: the shapes the
  hand-written story shared, so a room's `FORMAT` did not change), the page's picking and dragging, and the headset's
  picks (`pickWith`, `choosePick`: in the Paths tab a press fills From, then To).
- `engine/e5_xr.js`: the shared headset code, the Paths tab's ends, and what the story states and hears instead of
  replacing a part (v277; `docs/agents/shell.md`, "What a story states and what it hears"): the zoom's limits
  `XR_NEAREST = 1.9` and `XR_FARTHEST = 6`, the old drag `XR_DRAG_LAT`, and two listeners (`xrOn('enter')`: thicker
  highlights; `xrOn('end')`: thin again).
- `engine/e6_panels.js`: the shared panels, and each tab's pane drawn for the headset (`drawTabPane`: the twins of the
  `render*` panes, with the on-panel keyboard) and the explore footer (`drawFootX`).
- `engine/e7_app.js`: the narration, its own `sfxPos` (a sound at a protein, by index or gene symbol), `APP` (entering
  explore mode and the story), the start and a link's `#proteins&explore&tab=...&color=...&pillars=...&k=...&iso=...&q=...&nofly`.
- `test-proteins.mjs`: the network's counts, the chapters and the narration's table, the camera's views (the same place
  and direction as the hand-written story's camera, and back) and the model pasted unchanged into `main.js`
  (`node packages/proteins/src/test-proteins.mjs`, no browser).
- `minis.js`, `props.json`: the miniature (`proteins.cell`, kit b; `node tools/lowpoly/build.mjs`).
- `SPEC.md`: the brief of the rewrite.

## Known differences from the hand-written story

For the owner to judge on the headset; each is left as the shared engine does it unless said.

- The thumbstick's spin turns a fixed 60 degrees of azimuth a second (the engine's `xrPoint`); the hand-written story's
  scaled it with the height above the surface ((height + 0.35) / 3.4), so close up it turned slower.
- The thumbstick's zoom multiplies the distance from the middle, not the height above the surface: the same limits
  (0.9 to 5 above the surface: the story states `XR_NEAREST = 1.9` and `XR_FARTHEST = 6`, read by the shared `xrMinD`
  and `xrSticks`) but slower close to the surface. Since v277 the footer's Zoom buttons step the same way (the shared
  `xrZoom`: the distance from the middle times 1.3 or 1 / 1.3, within 1.9 and 6), where they stepped the height above
  the surface.
- The cell is placed by the engine's `xrPlace` (a little right of centre and below the eyes, sized by the view's distance),
  and the panels, menus, Stories cards and footer are the shared ones.
- Kept as before, by opt-ins the engine reads (v264): dragging with the grip turns east-west over cos(latitude), at
  least 0.3 (`XR_DRAG_LAT`), so the surface stays under the ray near the poles; explore mode's view is placed no nearer
  than the thumbstick brings it (`XR_NEAREST`: a view shared from a page may be closer), and a shared view's
  distance is kept within 0.35 to 5 above the surface (`collabSetView`).
