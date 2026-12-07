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

- `sets/model.js`: the routes (`NET_B64`: never edited by hand), `HOP_DIST`, the network (`NET`) and its maths (`bfs`,
  `bestPath`, `connectivity`, `permutation`, `km`), the communities, `STATS` (NetworkX on the full graph), the geometry,
  the airports' and routes' shaders, the globe's scene (`buildScene`), the highlights, the closures' and the path's marks,
  and the search (`matches`, `findAirport`). Since 7 December 2026 the globe itself (the land and the lakes, their
  decoders, the sphere's and the glow's shaders and meshes, the light) is the shared parts' (`tools/engine/e2_scene.js`,
  `@globe-look`; `tools/engine/SPEC.md`, "The globe parts"), which `buildScene` builds it with (`HOST.globe`: the story's
  options, `GLOBE`). It is not a set: `build.mjs` pastes it, from its line `const NET_B64=` on, inside a function of its
  own (`AIRPORTS_GLOBE`); `packages/pass/src/build.mjs` pastes the same lines as `PASS_AIRPORTS` (and takes
  `@globe-look` itself). Its header says so; never edit it without rebuilding both (this story, pass).
- `sets/globe.js`: the story's one set (`SETS.globe`): the globe's scene in the set's group, faded with it, lit, its
  atmosphere placed and its airports sized by a draw hook (the camera read from its `matrixWorld`), and what the
  hand-written frame did to the globe (its `applyUniforms`) done from the set's params (`globe_nodes` ... `globe_selp`; the
  list is in its header) in `update(S)`. An airport on top of its pillar (`top`: labels, the headset's pointer), how far a
  point shows before it slips behind the globe (`shows`), the headset's pick (`pick`), and the routes sent to the
  graphics card in the load (`prime`, the old `primeRoutes`).
- No `engine/e1_head.js`: the story takes the default head (`tools/engine/defaults/e1_head.js`); its own, byte for byte
  the default since step 18, was deleted on 7 December 2026 (the same `main.js`). The story's description, which its
  first comment held, is in `packages/airports/README.md`.
- `engine/e2_scene.js`: the story's globe options (`GLOBE = globeOptions({ explore: [26, -55, 3.5, 0, 0] })`: the
  airports story's look is the parts' default), the globe made once (`AM`), the names the story uses taken from it, the
  shared scene parts, and the globe's look and camera (`@globe` without `globeSet` and `globePrep`: `globePose`, the
  hand-written story's `cameraPose`, and `applyCamera~2`, its `applyCamera`: [lat, lon, height above the surface, tilt,
  heading]), and the shared `resize` with no strip fit (`STRIP_FIT = 0`).
- `timeline.json` (step 18): the chapters (`CH = tlChapters()`), the start value and every placed change: the panel's
  lines (`data-line="<chapter>.<name>"`), the globe's ramps and keys, the placed sound cues (tools/engine/SPEC.md, "The
  timeline as data"; retimed on a copy in the studio and baked back with `node tools/engine/bake.mjs airports`).
- `engine/e3_story.js`: the narration's timing (`NARRATION_SYNC`: the recording's time to story time, 38 pairs, as in
  the hand-written story; `NARRATION_ENDS`: the human recording's, measured; never written by `tools/voice/narrate.mjs`;
  the test pins both), `buildStory` (the panel's words, `@chapters` and its growing bars, the highlights, then `tlRun`:
  the data's events, and the code for what is worked out: the airports' labels, the path's keys, labels, legs and cues,
  the betweenness labels, the closures' steps, the camera's waypoints; then every sound cue sorted by time, the
  hand-written story's order, so a copy's cue edits, kept by their place in the list, still find their cue), the globe's
  camera (`@globecam`: `globeCam` waypoints, `buildCamera~4`, `globeCamAt`, the old `camAt`, `storyCam~3`, `labelFade`),
  the shared labels (`label(set, at, ...)`: an airport on top of its pillar, `G.at(i, true)`, or a code, `'LHR'`, which the
  globe set's `point` reads), the community legend (`legendHTML`), `updateStoryDOM`.
- `engine/e4_explore.js`: explore mode: the five tabs (Airport, Paths, Hubs, Communities, Closures), the search (the
  shared `searchBox` and `attachSuggest`, with its `searchItem` and `searchSkip`), the bar's
  Color, Pillars and Route lines, the shared state (`collabState`, `collabApply`, `collabView`: the shapes the
  hand-written story shared, so a room's `FORMAT` did not change), the page's picking and dragging, and the headset's
  picks (`pickWith`, `choosePick`: in the Paths tab a press fills From, then To).
- `engine/e5_xr.js`: the shared headset code (`//#use @xr-on`: the default's `@xr` with `xrOn`), and what the story
  states and hears instead of replacing a part (v277;
  `docs/agents/shell.md`, "What a story states and what it hears"): the zoom's limits `XR_NEAREST = 1.9` and
  `XR_FARTHEST = 6` and the old drag `XR_DRAG_LAT`, since 7 December 2026 from the globe's options (`globeXR`: `GLOBE.near`
  0.9 and `GLOBE.far` 5 above the surface, `GLOBE.dragLat`), and two listeners (`xrOn('enter')`: the Paths tab's ends from the page,
  thicker highlights; `xrOn('end')`: thin again).
- `engine/e6_panels.js`: the shared panels (`@panel`), the shared keyboard (`KROWS drawKeyboard`, with the story's
  `KBD`), and each tab's pane drawn for the headset (`drawTabPane`: the twins of the `render*` panes) and the explore
  footer (`drawFootX`).
- `engine/e7_app.js`: the narration, the sound effects' places (`sfxPos`: an airport by index or code), `APP` (entering
  explore mode and the story), the start (`@init -initKeys` with its own keys, `initGo`, `storyReturn`) and a link's
  `#airports&explore&tab=...&color=...&pillars=...&k=...&iso=...&q=...&nofly`.
- `test-globe.mjs`: the globe's counts, London to New York, Ushuaia to Tiksi, the chapters (from `timeline.json`) and
  the narration's timing against the hand-written story's table to the millisecond, and the globe pasted unchanged into
  `main.js` (`node packages/airports/src/test-globe.mjs`, no browser).
- `minis.js`, `props.json`: the miniature (`airports.globe`, kit b; `node tools/lowpoly/build.mjs`).
- `SPEC.md`: the brief of the rewrite.

## On the framework (step 18, 7 December 2026)

airports moved onto the parts and the guide (`tools/packages/AUTHORING.md`) as the framework's test, with nothing a
person sees or a room sends changed (the proof: `tools/engine/SPEC.md`, "Search" and "The timeline as data"; `needs`
312; the room's state and `FORMAT` unchanged). What it takes, by file:

- `e1_head.js`: the default (`tools/engine/defaults/e1_head.js`; airports has no file of its own).
- `e3_story.js`: `@chapters`; the timeline parts (`TL_KINDS tlNorm tlChapters TLX`, `tlLines tlCheck tlBuild tlRun tlAt
  tlApply`) with `timeline.json`.
- `e4_explore.js`: `searchBox attachSuggest`.
- `e5_xr.js`: `@xr-on`.
- `e6_panels.js`: `@panel` whole (its arcs' colour is read at draw time), `KROWS drawKeyboard`.
- `e7_app.js`: `@audio -sfxPos`, `@init -initKeys`, `initGo`, `storyReturn`.

What stays its own, and why:

- `e2_scene.js`: the globe made once (`AM`). (Its own camera, `[lat, lon, height above the surface, tilt, heading]`, and
  its waypoints' `buildCamera` became the shared globe parts on 7 December 2026, below; the fixed waypoints are `globe`
  events, the path's still code. The `cam` it gives `tlRun`, `globeSetCam`, maps a named view of the globe to its form,
  so a copy's `cam` events still play.)
- The airports' labels worked out from the data (the hubs, the path, the betweenness): code, through the shared
  `label('globe', G.at(i, true), ...)` since 7 December 2026 (London and New York are `label` events).
- `updateStoryDOM`: the bars that grow (`data-grow`), the flights' count and the closures' percentage on story time.
- The legend's lines (one a community, their times worked out from the data) keep `data-at`; the other 41 placed lines
  are `data-line`.
- `PANES`: not taken. The page's panes and the headset's differ by design (the hand-written story's, kept: the bar's
  Color, Pillars and Route lines, the chips), the search box sits above the tabs and serves all of them, and `PANES`'
  rows draw at fixed sizes in the headset that its panes do not use. A `PANES` search row likewise.
- `XDEF`, `collabState`, `collabApply`: not taken. The parts' state always adds `scene` and `ctl` (and `v` with a
  `COLLAB_V`), and sends each field as `X` holds it; airports' state is the hand-written story's (`{ tab, color,
  pillars, routes, hubsBy, iso, closeMode, closeK, closed, sel, path }`, no `v`), its airports sent as codes while `X`
  holds indices and a `Set`. Taking `XDEF` would change the room's shape, which for a story with no `v` is a `FORMAT`
  change (`AUTHORING.md`, section 6).
- `xrPickSuggestion`: a suggestion pressed fills the Paths tab's From or To end (so no `searchPick`).
- `sfxPos`: a cue's place is an airport, by index or code.
- `initKeys`: its `/` key focuses the search.
- `drawTabPane`, the `draw*Pane` functions, `sigMainX`, `sigMainS`, `XR_TITLE`, `XR_CARRY`, `sigFootX`, `drawFootX`: its
  own panes and footer (above).

## The globe parts (7 December 2026)

The globe, its camera, its labels and its legend moved into the shared parts (`tools/engine/SPEC.md`, "The globe parts";
`needs` 318), so that a new globe story takes them with a few `//#use` lines and options (`tools/packages/AUTHORING.md`,
"A globe story"). What airports takes now, beside the list above:

- `e2_scene.js`: `GLOBE = globeOptions(...)`; `@globe -globeSet -globePrep` (the look, `globePose`, `applyCamera~2`); the
  shared `resize`. Its own `cameraPose`, `applyCamera`, `resize` and, in `sets/model.js`, the land, the lakes, their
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

Proof (against `dev` at 79aa4eac, in scratch copies stamped release 318): 16 moments of the story and explore mode at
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

## Known differences from the hand-written story

For the owner to judge on the headset; each is left as the shared engine does it unless said.

- The thumbstick's spin turns a fixed 60 degrees of azimuth a second (the engine's `xrPoint`); the hand-written story's
  scaled it with the height above the surface ((height + 0.35) / 3.4), so close up it turned slower.
- The thumbstick's zoom multiplies the distance from the middle, not the height above the surface: the same limits
  (0.9 to 5 above the surface: the story states `XR_NEAREST = 1.9` and `XR_FARTHEST = 6`, read by the shared `xrMinD`
  and `xrSticks`) but slower close to the surface. Since v277 the footer's Zoom buttons step the same way (the shared
  `xrZoom`: the distance from the middle times 1.3 or 1 / 1.3, within 1.9 and 6), where they stepped the height above
  the surface.
- The globe is placed by the engine's `xrPlace` (a little right of centre and below the eyes, sized by the view's distance),
  and the panels, menus, Stories cards and footer are the shared ones.
- Kept as before, by opt-ins the engine reads (v264): dragging with the grip turns east-west over cos(latitude), at
  least 0.3 (`XR_DRAG_LAT`), so the surface stays under the ray near the poles; explore mode's view is placed no nearer
  than the thumbstick brings it (`XR_NEAREST`: a view shared from a page may be closer), and a shared view's
  distance is kept within 0.35 to 5 above the surface (`collabSetView`).
- A tilted story view (Degree, Hubs, Betweenness) turns the globe in a headset to the camera's own direction, as the
  hand-written story's headset did (v264). In a headset session, pressing Explore in a tilted moment keeps that
  turn: it copies the story camera's direction into `orbit.cur[0..1]` and sets the tilt and heading to 0 (a page keeps
  its lat, lon and tilt), so a room then sees that direction with tilt 0.
