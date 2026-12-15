# Network theory (`airports`): its sources

`node packages/airports/src/build.mjs` writes `packages/airports/main.js` (`--check`: is it current?) from the app's kit
(`tools/engine/kit.js`), the shared engine parts (`tools/engine/`) and the files here, as every built story is made
(`docs/agents/stories.md`); then `node tools/packages/scan.mjs`. Until December 2026 the story was hand-written: its
`main.js` was its source, with 1,500 lines of headset code of its own. Its globe, chapters, human narration, words and
explore features are those it had; the headset's panels, menus, landing cards, framing and the shared hooks are now the
engine's, as in the other built stories. It is the first card and the default start.

Since v276 it is the pilot of the engine in the shell (`story.json`: `"engine": 1`, `"needs": 276`;
`docs/agents/shell.md`, "Stories put together when they open"): `main.js` holds only the story's own code, its `//#use`
lines left in and a line `//#from <area>` before each engine file, and the shell puts the program together when the
story opens, from its own `engine.js` (the shared parts and the kit). A change to a shared part then reaches this story
with no change to its files. `build.mjs --check` also proves that the program put together is byte for byte what the
build used to write (`build.mjs --full <file>` writes that program, `--full -` to the standard output).

## What is where

- `sets/model.js`: the routes (`NET_B64`: never edited by hand), `HOP_DIST`, the network (`NET`) and its maths
  (`permutation`, `km`; `bfs`, `bestPath`, `connectivity` and `mulberry` are `sets/netk.js` in this story, `sets/graph.js` in the pass story, which pastes this file, and in the protein story's own model, below), the communities, `STATS` (NetworkX on the full graph), the geometry,
  the airports' and routes' shaders, the globe's scene (`buildScene`), the highlights, the closures' and the path's marks,
  and the search (`matches`, `findAirport`). Since 7 December 2026 the globe itself (the land and the lakes, their
  decoders, the sphere's and the glow's shaders and meshes, the light) is the shared parts' (`tools/engine/e2_scene.js`,
  `@globe-look`; `tools/engine/SPEC.md`, "The globe parts"), which `buildScene` builds it with (`HOST.globe`: the story's
  options, `GLOBE`). It is not a set: `build.mjs` pastes it, from its line `const NET_B64=` on, inside a function of its
  own (`AIRPORTS_GLOBE`); `packages/pass/src/build.mjs` pastes the same lines as `PASS_AIRPORTS` (and takes
  `@globe-look` itself). Its header says so; never edit it without rebuilding both (this story, pass).
- `sets/netk.js` (the framework's pilot, part 2, 7 December 2026): this story's graph maths on the shared parts `NETG`
  (the network kit `NETK`'s graph maths, a part of their own since the pilot's fix round: about 7 KB of program, where
  all of `NETK` was 53) and `MATHS` (`engine/e1_head.js` takes them): `bfs` (`NETG.reach`), `bestPath` (`NETG.best`,
  weighed by the log of an airport's routes), `connectivity` (`NETG.joined`) and `mulberry` (`MATHS.rng`), on `NETG.csr`
  of the routes in their order (each airport's row in `NET.adj`'s order, so the ties go as before). `build.mjs` pastes it
  in place of `model.js`'s line `//@@GRAPH@@`; nothing else does. `test-globe.mjs` finds every answer the same as
  `graph.js`'s, on the real network and on 30 small ones with repeated routes and loops.
- `sets/graph.js` (7 December 2026): the graph maths airports' and proteins' models held the same, byte for byte
  (`bfs`, `bestPath`, `connectivity`, `mulberry`), this story's own until `netk.js`. The protein story's build
  (`use('airports/graph')`) and `test-proteins.mjs`, and the pass story's build (`ORIGINALS`' `fill`, pasting this
  story's `model.js`), put it in place of `//@@GRAPH@@`; `test-globe.mjs` runs it beside `netk.js`. After editing it,
  `node tools/engine/all.mjs packages/airports/src/sets/graph.js` rebuilds proteins and pass. Its header, and `model.js`'s
  header and comment above `//@@GRAPH@@`, say who pastes which since networks-v323 (put right on 8 December 2026, after
  the release: the protein and pass stories' `main.js` changed in those comments only, their programs' fingerprints in
  `src/program.json` the same).
- `sets/globe.js`: the story's one set (`SETS.globe`): the globe's scene in the set's group, faded with it, lit, its
  atmosphere placed and its airports sized by a draw hook (the camera read from its `matrixWorld`), and what the
  hand-written frame did to the globe (its `applyUniforms`) done from the set's params (`globe_nodes` ... `globe_selp`; the
  list is in its header) in `update(S)`. An airport on top of its pillar (`top`: labels, the headset's pointer), how far a
  point shows before it slips behind the globe (`shows`), the headset's pick (`pick`), and the routes sent to the
  graphics card in the load (`prime`, the old `primeRoutes`). Above `SETS.globe` it states the globe's options (`GLOBE =
  globeOptions({ explore: [26, -55, 3.5, 0, 0] })`: the airports story's look is the parts' default) and makes the globe
  once (`AM`), moved here from `engine/e2_scene.js` on 7 December 2026 so the shared set harness draws the set
  (`node tools/engine/shot.mjs airports globe`; the same declarations, so the same story).
- `engine/e1_head.js` (again since the pilot's part 2, 7 December 2026): the default head
  (`tools/engine/defaults/e1_head.js`) with one more line, `//#use MATHS NETG`, the shared maths and graph maths
  `sets/netk.js` reads (`NETG` needs 323: `PART_FLOOR`; shells 321 and 322 went out without it, so `story.json` says 323). Its own head, byte for byte the default since step 18, had been
  deleted earlier that day. The story's description, which its first comment held, is in `packages/airports/README.md`.
- `engine/e2_scene.js`: the names the story uses taken from the globe (`AM`, made in `sets/globe.js` with `GLOBE`), the
  shared scene parts, and the globe's look and camera (`@globe` without `globeSet` and `globePrep`: `globePose`, the
  hand-written story's `cameraPose`, and `applyCamera~2`, its `applyCamera`: [lat, lon, height above the surface, tilt,
  heading]), and the shared `resize` with no strip fit (`STRIP_FIT = 0`).
- `timeline.json` (step 18): the chapters (`CH = tlChapters()`), the start value and every placed change: the panel's
  lines (`data-line="<chapter>.<name>"`), the globe's ramps and keys, the placed sound cues (tools/engine/SPEC.md, "The
  timeline as data"; retimed on a copy in the studio and baked back with `node tools/engine/bake.mjs airports`), and,
  since 7 December 2026, the narration's timing (`narration`: `sync`, the recording's time to story time, 38 pairs, as in
  the hand-written story; `ends`, where each chapter's words end in the human recording, measured; its `about` says how;
  never written by `tools/voice/narrate.mjs`; the test pins both; `tools/engine/SPEC.md`, "The narration as data"). A
  copy's Timing in the studio shows the spoken lines as a lane of their own, read only, against the events.
- `text.json` (T1, 9 December 2026): the story's words by key, English only (`"langs": ["en"]`), 157 keys: the
  chapters' names (`ch.*`, as `timeline.json` names them), every panel line, the tabs and scenes, the panes' words and
  their errors, the headset keyboard's words (`kbd.*`); read by `T('<key>')` ("The story's words as data", below).
- `engine/e3_story.js`: the narration's timing taken from `timeline.json` (`//#use tlNarration`: `NARRATION_SYNC` and
  `NARRATION_ENDS`, copies of the file's; `needs` 321), `buildStory` (the panel's words, `@chapters` and its growing bars, the highlights, then `tlRun`:
  the data's events, and the code for what is worked out: the airports' labels, the path's keys, labels, legs and cues,
  the betweenness labels, the closures' steps, the camera's waypoints; then every sound cue sorted by time, the
  hand-written story's order, so a copy's cue edits, kept by their place in the list, still find their cue), the globe's
  camera (`@globecam`: `globeCam` waypoints, `buildCamera~4`, `globeCamAt`, the old `camAt`, `storyCam~3`, `labelFade`),
  the shared labels (`label(set, at, ...)`: an airport on top of its pillar, `G.at(i, true)`, or a code, `'LHR'`, which the
  globe set's `point` reads), the community legend (`legendHTML`), `updateStoryDOM`.
- `engine/e4_explore.js`: explore mode: the five tabs (Airport, Paths, Hubs, Communities, Closures) and the bar's Color,
  Pillars and Route lines described once (`PANES`, drawn on the page by `renderPane` and in the headset by `drawPane`),
  the shared state described once (`XDEF`, `COLLAB_V` 1, recorded in `src/shape.json`; `collabState`, `collabApply`), the
  search (a `PANES` search row in the Airport tab, with `searchItem`, `searchSkip`, `searchPick` and `SEARCH_KEY`; the
  Paths tab's From and To an `ends` row), the setters each field goes through, the page's picking and dragging, and the
  headset's picks (`pickWith`, `choosePick`: in the Paths tab a press fills From, then To).
- `engine/e5_xr.js`: the shared headset code (`//#use @xr-on`: the default's `@xr` with `xrOn`; the shared
  `xrPickSuggestion`), the Paths tab's ends being picked (`XR.pf`, `XR.pt`, `XR.pick`), and what the story
  states and hears instead of replacing a part (v277;
  `docs/agents/shell.md`, "What a story states and what it hears"): the zoom's limits `XR_NEAREST = 1.9` and
  `XR_FARTHEST = 6` and the old drag `XR_DRAG_LAT`, since 7 December 2026 from the globe's options (`globeXR`: `GLOBE.near`
  0.9 and `GLOBE.far` 5 above the surface, `GLOBE.dragLat`), and two listeners (`xrOn('enter')`: the Paths tab's ends from the page,
  thicker highlights; `xrOn('end')`: thin again).
- `engine/e6_panels.js`: the shared panels (`@panel`), the shared keyboard (`KROWS drawKeyboard`, with the story's
  `KBD`), the panes and the footer drawn from `PANES` (`drawTabPane drawPane`, the row parts, `drawFootX~2 sigFootX`),
  `sigMainX` with the story's `sigMainXS`, and the story panel's own signature (`sigMainS`).
- `engine/e7_app.js`: the narration, the shared sound effects' places (`@audio`: a cue on the `globe` set, its place an
  airport by index or by code through the set's `point`), `APP` (entering explore mode and the story), the start (`@init`
  whole: the shared `initKeys` with `SEARCH_KEY`, `initGo`, `storyReturn`) and a link's
  `#airports&explore&tab=...&color=...&pillars=...&k=...&iso=...&q=...&nofly`.
- `test-globe.mjs`: the globe's counts, London to New York, Ushuaia to Tiksi, the graph maths of `netk.js` against
  `graph.js`'s on the real network (every distance, search order, path with its ties, count, share and random number;
  about 17 s), the chapters and the narration's timing
  (both from `timeline.json`) against the hand-written story's to the millisecond, `main.js`'s `TIMELINE.narration` the
  file's (through `tlNarration`, no table of its own), and the globe pasted unchanged into `main.js` (`node packages/airports/src/test-globe.mjs`, no browser).
- `minis.js`, `props.json`: the miniature (`airports.globe`, kit b; `node tools/lowpoly/build.mjs`).
- `SPEC.md`: the brief of the rewrite.

## On the framework (step 18, 7 December 2026)

airports moved onto the parts and the guide (`tools/packages/AUTHORING.md`) as the framework's test, with nothing a
person sees or a room sends changed (the proof: `tools/engine/SPEC.md`, "Search" and "The timeline as data"; `needs`
312; the room's state and `FORMAT` unchanged). What it took then, by file (what it takes now: the two sections below):

- `e1_head.js`: the default (`tools/engine/defaults/e1_head.js`; airports has no file of its own).
- `e3_story.js`: `@chapters`; the timeline parts (`TL_KINDS tlNorm tlChapters TLX`, `tlLines tlCheck tlBuild tlRun tlAt
  tlApply`) with `timeline.json`.
- `e4_explore.js`: `searchBox attachSuggest`.
- `e5_xr.js`: `@xr-on`.
- `e6_panels.js`: `@panel` whole (its arcs' colour is read at draw time), `KROWS drawKeyboard`.
- `e7_app.js`: `@audio -sfxPos`, `@init -initKeys`, `initGo`, `storyReturn`.

What stayed its own then, and why:

- `e2_scene.js`: the globe made once (`AM`; moved to `sets/globe.js` later that day, above). (Its own camera, `[lat, lon, height above the surface, tilt, heading]`, and
  its waypoints' `buildCamera` became the shared globe parts on 7 December 2026, below; the fixed waypoints are `globe`
  events, the path's still code. The `cam` it gives `tlRun`, `globeSetCam`, maps a named view of the globe to its form,
  so a copy's `cam` events still play.)
- The airports' labels worked out from the data (the hubs, the path, the betweenness): code, through the shared
  `label('globe', G.at(i, true), ...)` since 7 December 2026 (London and New York are `label` events).
- `updateStoryDOM`: the bars that grow (`data-grow`), the flights' count and the closures' percentage on story time.
- The legend's lines (one a community, their times worked out from the data) keep `data-at`; the other 41 placed lines
  are `data-line`.
- (`PANES`, `XDEF`, `xrPickSuggestion`, `sfxPos`, `initKeys`, the `draw*Pane` functions, `sigMainX`, `sigFootX` and
  `drawFootX` were its own here until the panes and the room moved onto the parts on 7 December 2026: below.)

## The globe parts (7 December 2026)

The globe, its camera, its labels and its legend moved into the shared parts (`tools/engine/SPEC.md`, "The globe parts";
`needs` 320), so that a new globe story takes them with a few `//#use` lines and options (`tools/packages/AUTHORING.md`,
"A globe story"). What airports takes now, beside the list above:

- `e2_scene.js`: `@globe -globeSet -globePrep` (the look, `globePose`, `applyCamera~2`; `GLOBE = globeOptions(...)` is in
  `sets/globe.js` since 7 December 2026); the shared `resize`. Its own `cameraPose`, `applyCamera`, `resize` and, in `sets/model.js`, the land, the lakes, their
  decoders and the two globe shaders are gone.
- `e3_story.js`: `@globecam` (its own `buildCamera`, `camAt`, `camPut`, `toView`, `fromView`, `storyCam`, `setYaw`, `label`
  and `labelFade` are gone), `legendHTML`, the shared `label`. The camera's fixed waypoints and the London and New York
  labels are `timeline.json` events now (22 `globe` events, `ll` [lat, lon, height, tilt, heading], one `way: 'east'`; 2
  `label` events on the airports' codes); the path's waypoints stay code (worked out from the path: `globeCam`).
- `e4_explore.js`: `@globe-orbit` (`orbit~2`, `flyTo~2`, `orbitStep~2`, `orbitZoom`, `orbitDrag`, `globeOrbitFrom`,
  `collabView~3`, `collabSetView~3`: the shared view's shape unchanged, so no `FORMAT` change).
- `e5_xr.js`: `globeXR`.
- `e7_app.js`: `enterExplore` opens where the story's camera is (`globeOrbitFrom`).
- `sets/globe.js`: lit by `globeLight`, `shows` by `globeShows`, `at(i, onTop)` and `point('LHR')` for the shared labels.

Proof (against `dev` at 79aa4eac, in scratch copies stamped release 318, before the floors moved to 320): 16 moments
of the story and explore mode at
960 x 600 and 5 at 640 x 400, 0 pixels differ; the story labels on show (words, place, times) the same at five moments;
`panelsame` 0 differ; `xrsame` 14,135 values, 2 differ: the globe shader's program key (its GLSL text writes `0.02` where
the old wrote `0.020`, the same numbers); the smoke block `airports` ok; `test-globe.mjs` all passed.

### Changes the owner allowed on 7 December 2026

The owner (7 December 2026): "its ok if it looks a bit different, and i can check myself if i am happy". What may differ,
none of it seen in the pictures above:

- A path's waypoints are written as places (`globeCam`, [lat, lon] from the point with `globeLL`, its latitude and
  longitude normalised) where the old code kept the raw angles: the same views up to a whole turn, which `buildCamera~4`
  unwraps anyway.
- The headset's zoom limits are worked out from the options (`GLOBE.r * (1 + GLOBE.near)`: 1.9; `1 + GLOBE.far`: 6), the
  same numbers.
- The London and New York labels are data (a copy can retime them in the studio); their words, times and place are the
  same.
- The globe shader's text is written from the options (`globeGLSL`): the same numbers, another program key.

## The panes, the room's state and the keys (7 December 2026)

The rest of explore mode moved onto the template, so that a new story of this kind (a network on a globe, picked,
searched, its paths and closures) is written with the parts (`needs` 320; `tools/engine/SPEC.md`, "Panes and state
described once"; `tools/packages/AUTHORING.md` 5 and 6). What airports takes now:

- `e4_explore.js`: `PANES` for the five tabs and the bar, drawn by `renderPane` (page) and `drawPane` (headset), with the
  rows `search` (the Airport tab), `ends` (the Paths tab's From and To, new), `chips`, `list` (new: the hubs' `rank`, the
  communities' `legend`, the path's `hops`), `big` (new: the flights' count, the share still connected), `plot` (new: the
  closures' three curves), `stats`, `num` (Airports closed), `seg` (new: the bar's Color, Pillars and Route lines, written
  into `#viewctl`), `title`, `sub`, `note` and `html` (the page's degree bars, the hubs' only custom row); `paneClick`,
  `paneInput`, `paneEnter` (Enter on a legend's row); the shared `showTab` (`pickTab` does the tab's side effects: the
  hubs' pillars and colour, the communities' colour, the closures' colour). `XDEF` with `xFirst`, `xOk`, `xApply`,
  `collabState`, `collabApply`; `COLLAB_V = 1`; `src/shape.json` records the shape.
- `e5_xr.js`: `xrPickSuggestion` (since 7 December 2026 the part fills `#q` only when the search row is in the open tab's
  pane, so the Paths tab's `searchPick` gets the airport for its next end).
- `e6_panels.js`: `drawTabPane drawPane` and the row parts (`stats~3 drawList drawSeg drawPlot drawEnds searchField`),
  `sigMainX` (with `sigMainXS`), `drawFootX~2 sigFootX` (the footer from `PANES.bar`).
- `e7_app.js`: `@audio` whole (the shared `sfxPos`: a code goes to the set's `point`), `@init` whole (`initKeys` with
  `SEARCH_KEY = '/'`).

The room's state is now the parts' (`FORMAT` `networks-68`): `{ v: 1, tab, scene, ctl, closeMode, closeK, closed,
sel, pathEnds, hubsBy, color, pillars, routes, iso }`, every airport by its index in the network (`closed` a list,
`pathEnds` two ends or null), where the hand-written story sent `{ tab, color, pillars, routes, hubsBy, iso, closeMode,
closeK, closed, sel, path }` with airports as codes. A device of the release before refuses a room of the new format.

What stays its own, and why:

- `tabPicked(k)`: a tab's side effects (the keyboard closes, the hubs set the pillars and colour to their order, the
  communities colour by community, closures reset the community shown); the shared `pickTab` shows the tab and calls it
  (F3, below).
- `searchPick`, `runQuery`: a picked airport is selected, or in the Paths tab fills the next end; `AMS to SYD` typed is a
  route. `KBD`: the keyboard's words and its Find route.
- The page's picking and dragging and the headset's picks (`bindCanvas`, `pickAirport`, `pickWith`, `pickPos`,
  `pickText`, `choosePick`, `pickSig`): a press on the globe picks an airport (in the Paths tab the next end).
- `updateExtraLabels`: the hubs' and the closures' labels on the globe, from the data.
- `sigMainS`: the story panel's (not explore mode's) own signature, the flights counted and the share still connected.
- `XR_TITLE` (the panel's title, the package's `brand`), `XR_CARRY` ('the globe', the grip hint's words), `XR_ARC_COL`:
  stated values the shared parts read, not replacements.
- `xrOn('enter')`: the Paths tab's ends from the page's path, the tubes thicker in a headset.
- The link's `#airports&explore&tab=...` handling (`initEnd`): the tab by the shared `showTab` alone, as before (a link
  says its colour and pillars itself; `pickTab`'s side effects are for a tab picked by hand).
- `nbChips`: the headset's direct flights, as many chips as fit above the pane's foot, then *and N more* (the shared
  `chips` row has no count of what it left out); the page keeps 48 and its own note.
- `selectAirport` ends with `updateExtraLabels()`, as before, so the picked airport's label (and the hubs' labels that
  skip it) shows at once, a room's `sel` too.

### Changes the owner allowed (the panes and the room)

The same words of the owner's (7 December 2026). Seen in the pictures (`panes-before`, `panes-after`, the builder's
scratch):

- On the page the search box is a row of the Airport tab, no longer above the tabs, so the Hubs, Communities and Closures
  tabs have none (before, it worked from every tab, `AMS to SYD` too); `/` opens the Airport tab and focuses it, and
  `AMS to SYD` typed there opens Paths with both ends. The Paths tab keeps its From and To fields and its Find button
  (now an `ends` row and a chip); in the headset the search row shows in the Airport and Paths tabs, as before. On the
  page the Airport tab's title sits lower, under the search box inside the pane, and the pane is shorter.
- The panes are drawn by the shared rows: small differences in spacing, a hops list's numbers, the closures' curve and
  its caption, the stats' widths (the hubs' list ends at 15 on the page and 12 in the headset, as before).
- In the headset the Closures pane's slider and steps sit as the shared `num` row draws them (the count right of the
  label, the step buttons -10 -1 +1 +10 below the slider, where they were beside it); the footer's buttons are measured
  as the shared `seg` row measures them.
- In the headset the Airport tab's two buttons (*Find a path from here*, *Close this airport*) are the shared chips'
  size, each as wide as its words and closer together (they were 330 px each), and the direct flights' chips are 44 px
  high with 52 px a row (42 and 50 before); the pane fills as before (London Heathrow: 72 chips, then *and 99 more*).
- `timeline.json` gained the globe's 22 camera events, 2 labels and four cues on the `globe` set, so its fingerprint
  changed: a copy of airports whose saved timing was made against the old one plays the story's own timing (its retimed
  events dropped, `tlApply`'s *timeline*); bake such a copy first (`node tools/engine/bake.mjs airports`) if it matters.
- A room's state changed shape (above): `FORMAT` `networks-68`, and the state carries `v`, `scene` and `ctl`.
- Sound cues placed on an airport now name the `globe` set (`timeline.json`: four cues), as the shared `sfxPos` asks.

## Known differences from the hand-written story

For the owner to judge on the headset; each is left as the shared engine does it unless said.

- The thumbstick's spin turns a fixed 60 degrees of azimuth a second (the engine's `xrPoint`); the hand-written story's
  scaled it with the height above the surface ((height + 0.35) / 3.4), so close up it turned slower.
- The thumbstick's zoom multiplies the distance from the middle, not the height above the surface: the same limits
  (0.9 to 5 above the surface: `XR_NEAREST` 1.9 and `XR_FARTHEST` 6, which the shared `globeXR` works out from
  `GLOBE.near` and `GLOBE.far` and the shared `xrMinD` and `xrSticks` read) but slower close to the surface. Since v277 the footer's Zoom buttons step the same way (the shared
  `xrZoom`: the distance from the middle times 1.3 or 1 / 1.3, within 1.9 and 6), where they stepped the height above
  the surface.
- The globe is placed by the engine's `xrPlace` (a little right of centre and below the eyes, sized by the view's distance),
  and the panels, menus, Stories cards and footer are the shared ones.
- Kept as before, by opt-ins the engine reads (v264): dragging with the grip turns east-west over cos(latitude), at
  least 0.3 (`XR_DRAG_LAT`), so the surface stays under the ray near the poles; explore mode's view is placed no nearer
  than the thumbstick brings it (`XR_NEAREST`: a view shared from a page may be closer), and a shared view's
  distance is kept within 0.35 to 5 above the surface (the globe parts' `collabSetView~3`, `GLOBE.zoom`).
- A tilted story view (Degree, Hubs, Betweenness) turns the globe in a headset to the camera's own direction, as the
  hand-written story's headset did (v264). In a headset session, pressing Explore in a tilted moment keeps that
  turn: it copies the story camera's direction into `orbit.cur[0..1]` and sets the tilt and heading to 0 (a page keeps
  its lat, lon and tilt), so a room then sees that direction with tilt 0.

## The standard explore mode (F3, 8 December 2026)

The plumbing the template had kept in its own files became shared parts (`tools/engine/SPEC.md`, "The standard story
and explore mode"), and airports takes those that were its own the same way (`needs` 338):

- `e4_explore.js`: `buildExplore` (the tabs and panes; `paneClick`, `paneInput` and `paneEnter` on `#explore` and the
  bar's `#viewctl`, since `PANES.bar` is there), `pickTab` (then its `tabPicked(k)`, which holds what its own `pickTab`
  did) and `renderAll~2` (the panes alone: its setters bring their labels up to date themselves), in place of its own
  three. One order moved: its own `pickTab` closed the headset's keyboard (`XR.kbd.open = false`) before `showTab`, the
  shared one runs `showTab` first and `tabPicked` closes it after. Nothing can see the difference: the two run in one go
  with no frame between, and `showTab` (the tab's buttons, its pane, `updateExtraLabels`) never reads the keyboard; how
  it looks in a worn headset is untested.
- `e3_story.js`: `CH` (`tlChapters()`) and `chNarrT` (each chapter's times on the recording's clock) in place of its two
  lines.
- `e2_scene.js` declares no `SET_ORDER`: the build writes `['globe']` from `build.mjs`'s list.

Its program differs from v337's in exactly those 23 normalised lines; the panel and the headset's values were compared
with v337's (`panelsame.mjs`, `xrsame.mjs`: none differ). It keeps its own `X`, `exploreStep`, picks, `bindCanvas` and
panes.

## Each control described once (F4, 8 December 2026)

Its two sliders are their fields' `num` in `XDEF` (`tools/engine/SPEC.md`, "Each control described once"; `needs` 341):
the airports closed (`closeK`, in the closures' entry `'closeMode closeK closed'` as `num: [null, { ... }, null]`) and
the route lines' brightness (`routes`), each with its label, ends, step, colour and readout stated once. What went:

- its own `NUM`, `sOf`, `vOf` and `setNum` (which mapped the key to `setCloseK` or `setRoutes`), and `setCloseK`: the
  shared `NUM` reads `XDEF`, and the shared `setNum` puts a value on the step's grid within the ends and sets it through
  the field's setter (`xSet`; the closures' setter is given `ui` and passes it on), then writes the readouts in place
  (`syncNums`). The headset's ±10 and ±1 and the link's `&k=` call `setNum('closeK', ...)`.
- the ranges in `ok`: `xOk~2` (in place of `xOk`) refuses a room's value past a slider's ends, so the closures' `ok`
  checks only the mode and the closed list, and `routes` has none. `setRoutes` and `setClosures` clamp to `NUM`'s ends.

It keeps `paneRows` (its rows are `num` rows already), `setRoutes` (the bar's − and + in the headset step it by 0.15)
and its own `exploreStep` (the routes' brightness is a globe param the step writes). The state's shape is the same
(`COLLAB_V` 1, `FORMAT` `networks-74`). Its program differs from v338's in 61 normalised lines (13 out, 48 in: the shared
parts pasted where its own were, the two `XDEF` entries, the two clamps, the ±10 and ±1, the link, `xOk~2`'s two lines).
`panelsame.mjs` and `xrsame.mjs` against v338: none differ; the page's two sliders driven in both copies (`&k=37`, the
closures dragged to 120, the route lines to 1.234 and 0): the state's JSON and the panes' HTML the same at every step.
Untested in a worn headset: the closures' slider and its steps, the route lines' − and +.

## The story's words as data (T1, 9 December 2026)

Its words are `src/text.json`, by key, English only (`tools/engine/SPEC.md`, "Translations as data (T1)";
`tools/packages/AUTHORING.md` 15; `needs` 350). What changed:

- `engine/e3_story.js` takes the group `@lang` and `tlChapters~2`, `label~2` on lines of their own; the panel's text is
  `storyHTML()`, each line's words `T('<key>')` (numbers by `num()` or the kit's `fmt`, as before), written by
  `storyPanel` (the part `panelWrite` in `buildStory` where `@chapters` stood); the legend is a part of that text, and the
  growing bars are `storyItems()`, which `storyPanel` calls, so both come again with the panel. `buildStory` keeps only
  numbers for it (`FIG`): a number shown is written by `storyHTML()` in the language on show (`num()`: 12,345 or 12.345),
  so the degrees' bars are a function it calls (`FIG.degBars()`) and the path's length a number (`FIG.pathKm`); the
  fix round of 9 December 2026 (a German device switched to English kept "17.970 km" until then).
- `engine/e4_explore.js`: the tabs, scenes, pane rows, chips, errors and the two sliders' labels (`() => T('cl.closed')`,
  `() => T('bar.routes')`) by key; the colour, pillar, mode and bar words by a prefix (`T('color.' + c)`).
- `engine/e6_panels.js`: the keyboard's hint, noun, tip and the pair's words are getters, read as the keyboard is drawn.
- `engine/e7_app.js`: `narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang` (a recording a language:
  `audio/narration-<code>.mp3` beside `audio/narration.mp3`, which stays the first language's).

Still English, not in the file: the cities' and airports' names (the data), the communities' names (`COMM_NAMES`, the
data), `sets/model.js`'s own words (never changed), and the shell's and engine's words (the mode button among them).
With one language nothing shows a switch, and every pixel, panel and value is as before: `same.mjs` (desk and phone),
`panelsame.mjs` (57 moments, 419 clicks), `xrsame.mjs` (14,430 values), `shot.mjs airports globe` and the page's texts
and `collabState()` in 19 steps against `10bd0015`: none differ. `collab.state()`, `shape.json`, `COLLAB_V` 1,
`timeline.json` and `FORMAT` are unchanged. A German column is a column of `text.json` and a recording,
`audio/narration-de.mp3`, timed to the English chapters. The studio's Voice lane reads a line's words from `main.js`
and finds none of airports' spoken lines until the studio reads `T('<key>')` (`tools/engine/SPEC.md`, "Translations
as data (T1)", the proof).

## three.js r187's names (three.js stage 1, step 4, 15 December 2026)

The explore closures' stretch of route flags is sent with `addUpdateRange()` (r187's name for r128's `updateRange`); a
stretch not sent yet is kept beside it (r128 joins the two, as before). The pass story pastes `sets/model.js`. r128
keeps today's behaviour through `three-compat.js`, which teaches it these names; `story.json`'s `needs` is 365.
