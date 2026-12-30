# The built stories

<!-- toc (tools/docs/toc.mjs) -->
- 62: Stories moved into packages (v185 robots; v186 qubits, mutation, flock, tutorial, endo, pet, ovary, soil; v187 micro, topo, nmd, lbi, pass) (20.5 KB)
- 245: Shared engine parts (`tools/engine/`, step 1 of the packages plan, 19 November 2026) (38.7 KB)
- 586: The tour (`packages/lbi/main.js`) is built from sets (2.8 KB)
- 626: The muscle story (`packages/nmd/main.js`) is built the same way (5.6 KB)
- 698: The endotype story (`packages/endo/`, a story package since v186) is built the same way (1.9 KB)
- 720: The PET story (`packages/pet/`, a story package since v186) is built the same way (4.9 KB)
- 768: The microanatomy story (`packages/micro/main.js`) is built the same way (2.1 KB)
- 791: The aging ovary story (`packages/ovary/`, a story package since v186) is built the same way (4.6 KB)
- 838: The qubits story (`packages/qubits/`, a story package since v186) is built the same way (2.8 KB)
- 868: The mutation machine (`packages/mutation/`, a story package since v186) is built the same way (4.9 KB)
- 916: The shape of tissue (`packages/topo/main.js`) is built the same way (6.3 KB)
- 980: The soil story (`packages/soil/`, a story package since v186) is built the same way (8.1 KB)
- 1059: The CDK5 story (`packages/cdk5/`, a story package since v189) is built the same way (11.5 KB)
- 1163: The pass story (`packages/pass/main.js`) is built the same way (9.2 KB)
- 1249: The flock (`packages/flock/`, a story package since v186) is built the same way (5.9 KB)
- 1332: The robot gang (`packages/robots/`, a story package since v185) is built the same way (5.2 KB)
- 1401: The tutorial (`packages/tutorial/`, a story package since v186) is built the same way (5.1 KB)
- 1451: Back into the cell (`packages/ppicell/`, a story package) is built the same way (5.7 KB)
- 1505: Invisible threads, the exposome story (`packages/exposome/`, a story package on the Experiments set) is built the same way (8.1 KB)
- 1579: Protein crowds (`packages/crowds/`, a test bed on the Experiments set) (5.8 KB)
- 1633: The living network (`packages/airports3d/`, a story package on the Experiments set) (0.8 KB)
- 1643: One thread (`packages/zoom/`, a story package on the Experiments set) (2.5 KB)
- 1670: All the way in (`packages/dive/`, a story package on the Experiments set) (7.8 KB)
- 1743: All the way in: new look (`packages/dive2/`, a story package on the Experiments set) (0.3 KB)
- 1748: All the way in 3 (`packages/dive3/`, a story package on the Experiments set) (3.8 KB)
- 1786: The future, remade (`packages/future/`, a story package on the Experiments set) (1.5 KB)
- 1804: The living muscle (`packages/muscle/`, a story package on the Experiments set) (1.1 KB)
- 1819: The living cell (`packages/ppicell3d/`, a story package on the Experiments set) (1.1 KB)
- 1833: The living tissue (`packages/topo3d/`, a story package on the Experiments set) (1.0 KB)
- 1847: The coldest map (`packages/qubits3d/`, a story package on the Experiments set) (1.1 KB)
- 1861: Down to the roots (`packages/endo3d/`, a story package on the Experiments set) (1.0 KB)
- 1875: The living neuron (`packages/cdk5live/`, a story package on the Experiments set) (1.2 KB)
- 1891: The living body (`packages/pet3d/`, a story package on the Experiments set) (1.0 KB)
- 1906: The living city (`packages/micro3d/`, a story package on the Experiments set) (1.0 KB)
- 1920: One wrong letter (`packages/mutation3d/`, a story package on the Experiments set) (1.0 KB)
- 1934: Faster than the shark (`packages/pass3d/`, a story package on the Experiments set) (1.3 KB)
- 1951: The living ovary (`packages/ovary3d/`, a story package on the Experiments set) (2.5 KB)
- 1977: One ordinary morning (`packages/exposome3d/`, a story package on the Experiments set) (2.3 KB)
- 2002: Inside us (`packages/inside/`, a story package on the Experiments set, its first card) (0.7 KB)
- 2008: The stowaway (`packages/infection/`, a story package on the Experiments set) (1.4 KB)
- 2024: The one that got away (`packages/soil3d/`, a story package on the Experiments set) (1.2 KB)
- 2039: Draw lab (`packages/drawlab/`, a test bench on the Experiments set) (5.9 KB)
- 2091: On the blanket (`packages/picnic/`, a test scene on the Experiments set) (2.2 KB)
- 2116: The starters' examples (`packages/starter-*`, on the Experiments set) (6.3 KB)
  - 2155: The review's two examples (`exring`, `exhubs`) (2.0 KB)
- 2176: Why a leaf is green (`packages/greenleaf/`, a story package on the Experiments set) (0.3 KB)
- 2182: The design room (`stories/design.js`) is built the same way (5.2 KB)
- 2235: A free head (v280 to v282) (6.7 KB)
- 2300: Frame time in a headset: what cost frames and the rule each left (v234 to v237) (31.1 KB)
- 2581: From CLAUDE.md (6.4 KB)
<!-- /toc -->

Read on demand; the rules every agent needs are in AGENTS.md. The rules all the built stories share (the build budget and
`buildTurn`, `keepClear` and the 0.35 m head distance, life size, `xrCap`) are under "The muscle story ... is built the same way" and
"Shared engine parts": Grep them by name. The last section, "From CLAUDE.md", holds old rule bullets that repeat the above (the
sound-effect lines, the narration commands, the anchor rule).
What the shell reads of a story is its `info` and `openStories` (`shell.md`, "What the shell reads of a story"); twelve older stories (`INFO_TODO` in `tools/packages/check.mjs`) are still read through the shell's seam until they move in one batch. The order is the owner's, the shell and modules first and then the twelve older stories in one batch; his words are in `docs/history.md`, "The modularity and code review, the owner's words (17 to 19 December 2026)".

## Stories moved into packages (v185 robots; v186 qubits, mutation, flock, tutorial, endo, pet, ovary, soil; v187 micro, topo, nmd, lbi, pass)

Moved by a one-off script (`tools/packages/move.mjs`, deleted on 7 December 2026; git history keeps it;
`docs/packages-migration.md`): the sources are `packages/<key>/src/` (the
same files; build with `node packages/<key>/src/build.mjs`, then `node tools/packages/scan.mjs`), the built file
`packages/<key>/main.js` (the same code: only the comment and narration lines naming the folders changed), the
narration `packages/<key>/audio/narration.mp3` (`narrationFile()` through `HOST.pkgUrl`; the pass story's German
`narration-de.mp3` beside it, its `AUDIO` map's `de` through `HOST.pkgUrl` too), the list entry
`packages/<key>/story.json` (its place: its `order`). Key, hash, miniature, hooks and `collab.state()` are
unchanged. Shared sources stay with their owners (the lean route: no shared library yet): a build takes another
story's set by naming it in its list of sets, `'<owner>/<set>'` (endo: nmd's motor and data; pet: lbi's body, micro's
organs; micro: lbi's body and tissue; ovary: the body; topo: the body and the organs; soil: topo's look, lbi's web; until
step 15 a path `'../../packages/<owner>/src/sets/<set>'` resolved through the build's `src()`; "Shared engine parts",
the `uses` bullet, and `node tools/engine/uses.mjs` for every one); its own harness loaded them from
`../../../packages/<owner>/src/` (those harnesses were deleted on 7 December 2026: `tools/engine/shot.mjs` draws a set). A data generator or a data test in `src/` finds the app three folders up (four from
`src/data/`). The pass story's build takes the airports' globe whole from `packages/airports/src/sets/model.js` and the cell map's
cell whole from `packages/spatial/src/sets/model.js` (`ORIGINALS`; build airports and spatial first, then pass). The sections below give each story's old notes with the new paths.

The three hand-written stories (airports, proteins, spatial) were wrapped in v187: `packages/<key>/main.js` was the old
`stories/<key>.js` (the narration literal through `HOST.pkgUrl` and the comments naming it the only changes), with no
build. All three are built since December 2026: their sources are `packages/<key>/src/` (`build.mjs`, below).

The cell map (`spatial`) is built since December 2026 (R1 of the packages migration, `docs/packages-migration.md` (b)):
`packages/spatial/src/` (`README.md` says what is where, `SPEC.md` the brief), `node packages/spatial/src/build.mjs`
(`--check`), its test `src/test-cell.mjs`. Its model cell is `src/sets/model.js`, byte for byte the top of the old
hand-written file (the lists, network, layout, shaders, `buildScene`, the explore maths): its build pastes it inside
`SPATIAL_CELL(HOST)`, and `sets/cell.js` makes the story's one set of it (the old `applyUniforms` and travelling proteins
done from the set's `cell_*` params in `update`; light and point size in a draw hook, as the pass story's cell). The
pass story pastes the same file as `PASS_SPATIAL`. Kept exactly: `CH`, `NARRATION_SYNC`, `NARRATION_ENDS`, every word of
the panel, labels and panes, the sound cues, the explore tabs and bar, `collab.state()`'s shape and the shared view's
shape (`[lat, lon, distance above the surface, tilt, heading]`, turned into the engine's view by `toView`/`fromView`: no
`FORMAT` change), and the page's framing (its own `resize`: no strip fit, its own focus-mode fit). The story's camera
waypoints are the old ones (`camAt`, lat and lon and the distance above the surface eased as before), each turned into
a view looking at the cell's middle along the same line: the same pictures (the old tilt and heading were 0 throughout).
What is the engine's now: the headset's panels, menus, placement (`xrPlace`: the cell's middle at the
placement point, sized by the view's distance), labels, ray, keyboard state, the footer's story half, arrangements
(it can be copied to the relay now), `placeLabels` (labels behind the panel hidden). Its own: the explore footer
(`drawFootX`), the panes' twins with the keyboard (`drawTabPane`), the cell's words in the hint (`XR_CARRY`, v286), and `sfxPos` (v264,
`e7_app.js`: a cue's place is a protein's copy, `'SYM'` or `'SYM@place'`, or an organelle, `{ org: k }`, never a set's
anchor; the shared one put every sound in the cell's middle). Its zoom limits are stated, not its own code (v277:
`XR_NEAREST` and `XR_FARTHEST` read by the shared `xrMinD` and `xrZoom`; "In all three" below and shell.md, "What a
story states and what it hears").
The title arc and the Signals chapter's step count are teal in a headset as before (v264: `XR_ARC_COL = 'teal'`, read
by the shared `drawStoryEl`, and `teal` in its colour list). The differences left for the owner to judge on the headset
are in each README's "Known differences" (the three alike; the old drag over cos(latitude) kept by `XR_DRAG_LAT`).

The airports story (`airports`, Network theory, the first card and the default start) is built since December 2026 too
(R3, as the cell map): `packages/airports/src/` (`README.md`, `SPEC.md`), `node packages/airports/src/build.mjs`
(`--check`), its test `src/test-globe.mjs` (the counts, and every chapter's start and end on the recording's clock against
the old table, to the millisecond). Its globe is `src/sets/model.js`, byte for byte what the pass story used to cut out
of the old `main.js` (the data `NET_B64`, `LAND_B64`, `LAKES_B64`, the network and maths, geometry, shaders, `buildScene`,
highlights, closures, `matches`, `findAirport`): its build pastes it from `const NET_B64=` on inside `AIRPORTS_GLOBE(HOST)`,
the pass story pastes the same lines as `PASS_AIRPORTS`, the exposome's `c-cut.mjs` took six declarations of it by name
(`EXPO_GLOBE`, until 7 December 2026, when the land, lakes and globe shaders became the shared parts: below); `sets/globe.js` makes the one set (`globe_*` params; the old `applyUniforms` in `update`, the old
`updateLight` and the atmosphere in a draw hook, `primeRoutes` as the set's `prime` in `sceneJoin`). Kept exactly: the
human recording (the clock runs on the recording's time, mapped to story time by `NARRATION_SYNC`'s 38 pairs as before: `NARRATION_SYNC`, `NARRATION_ENDS` and `CH` copied, pinned by the test to the old file's; since 7 December 2026 the two tables are data, `src/timeline.json`'s `narration`, made the story's by the shared part `tlNarration`: `tools/engine/SPEC.md`, "The narration as data"), every word of the panel,
labels and panes, the sound cues and their places (its own `sfxPos`: an airport by index or code), the explore tabs and
bar, `collab.state()`'s shape and the shared view's shape (no `FORMAT` change), the page's framing (its own `resize`).
The camera keeps the old tilt (up to 45 degrees in Degree, Hubs and Betweenness): its own `applyCamera` (the old
`cameraPose`) reads the tilt and heading from `v[12]`, `v[13]` of the story's view and `orbit.cur[6]`, `[7]` in explore
mode; with them 0 the view is the engine's own (`[lon + 90, lat, distance from the middle, 0, 0, 0]`), which is all the
headset's `xrPlace` reads (tilted, `storyCam` turns it to the camera's own direction, as the old headset turned the globe:
facing the surface point instead cost the Degree chapter 0.4 ms a frame on the Quest 3). In a headset session, pressing Explore in a tilted moment keeps that turn: it copies the story camera's direction into `orbit.cur[0..1]` and sets the tilt and heading to 0 (a page keeps lat, lon and the tilt), so a room then sees that direction with tilt 0. Its labels stand on top of their pillars (`at` a function: the set's `top`) and fade as they
slip behind the globe, on a page (its own `placeLabels`, the engine's plus that) and in a headset (its own
`placeLabelXR`). Violet (the shortest paths: `VC.violet`, `LBL_STYLE.vio`, the label class `vio`, the 'big violet' flights
counter) is in the shared colour lists since v264, and the title arc is magenta in a headset as before (`XR_ARC_COL = 'magenta'`).
Since step 18 (7 December 2026, `needs` 312) it is on the framework, as its test: the default head (its own `e1_head.js`,
which read as the default, deleted on 7 December 2026; the description is in `packages/airports/README.md`), `@xr-on`, `@panel`, `@audio
-sfxPos`, `@init -initKeys`, `initGo`, `storyReturn`, `@chapters` (its `data-grow` bars on a line after it), the search
parts (`searchBox attachSuggest`, `KROWS drawKeyboard` with its `KBD`; its own `xrPickSuggestion`) and its timeline as
data (`src/timeline.json`: 97 placed events; the labels, the path, the closures' steps and the camera's waypoints stay code
in `tlRun`, with its own `cam` and `buildCamera`). Its camera, labels, panes and room state stay its own (no `PANES`, no
`XDEF`: its state has no `v`, and its shape and `FORMAT` are unchanged); `src/README.md`, "On the framework", says why.
Since 7 December 2026 (`needs` 320) its globe, camera, labels and legend are the shared globe parts (`tools/engine/SPEC.md`,
"The globe parts"; `tools/packages/AUTHORING.md`, "A globe story"): `GLOBE = globeOptions(...)` and `@globe -globeSet
-globePrep` in `e2_scene.js` (the land, lakes and globe shaders left `sets/model.js`; its own `cameraPose`, `applyCamera`
and `resize` went), `@globecam` and `legendHTML` in `e3_story.js` (the fixed waypoints and the London and New York labels
are `globe` and `label` events in `timeline.json`, 121 events; the path's waypoints and the data's labels stay code, through
`globeCam` and the shared `label`), `@globe-orbit` in `e4_explore.js`, `globeXR` in `e5_xr.js`. The same pictures at 21
moments, `panelsame` and the smoke block as before; the room's shapes unchanged (`src/README.md`, "The globe parts").
The same day (`needs` 320) the rest of explore mode went onto the template: its five tabs and the bar's Color, Pillars
and Route lines are `PANES` (the new rows `list`, `seg`, `big`, `plot` and `ends`, the bar written into `#viewctl` and
drawn as the headset's footer by `drawFootX~2`, `sigFootX`), the search a row of the Airport tab (`SEARCH_KEY = '/'`
for the shared `initKeys`), its state `XDEF` (`COLLAB_V` 1, `src/shape.json`; the closed airports and the path's ends
`'int[]'` fields, every airport by its index; `FORMAT` `networks-68`), and it takes the shared `sfxPos` (its cues on
the `globe` set, a code through the set's `point`), `xrPickSuggestion`, `@audio` and `@init` whole. What stays its own
(the picking on the globe, `pickTab`'s side effects, `searchPick`, `KBD`, `sigMainS`) and the changes the owner allowed:
`src/README.md`, "The panes, the room's state and the keys".
The pass story takes `@globe-look` (its pasted `buildScene` builds the globe with it) and the exposome too (its cut of
`model.js`, `EXPO_GLOBE`, went): both draw as before, 0 pixels differ at their globe chapters.
Since the framework's pilot, part 2 (7 December 2026; released in networks-v323, `needs` 323: `NETG` and `NETK` are
floored at 323 in `PART_FLOOR`, since shells 321 and 322 went out without `NETG`), airports is the first story on the shared maths and
network parts: its own head again (`src/engine/e1_head.js`, the default with `//#use MATHS NETG`), and its graph maths
(`bfs`, `bestPath`, `connectivity`, `mulberry`) `src/sets/netk.js`, a few lines over `NETG.reach`, `best`, `joined` (which
grew for it, with `skip`: `tools/nets/SPEC.md`, "NETG") and `MATHS.rng`, pasted at `model.js`'s line `//@@GRAPH@@` by its
build alone. `NETG` is the network kit's graph maths, a part of their own since the pilot's fix round (about 7 KB; all of
`NETK`, which is built on it, made airports' program 63 KB larger, `NETG` 12 KB), its `joined` a search over bytes that
works out the Closures curve as fast as the story's own copy or faster. `sets/graph.js` (its old copies) stays for proteins and pass, `model.js`'s code unchanged, so their programs are
the same (`progdiff` 0 lines, the exposome's too). `src/test-globe.mjs` runs both on the real network (and on 30 small ones with
repeated routes and loops): every distance, order, path (equal-length ties and ties in weight), count, share and random
number the same. It takes no drawing part:
6 labels at most at once in the story (sprites hold 20; its labels are the shared headset label parts), no build slices,
no balls (`tools/packages/DRAWING.md`, "Shared drawing parts"; `tools/engine/SPEC.md`, "The drawing parts").
Since F3 (8 December 2026, `needs` 338; `docs/plan-2026-12-08.md`, "The plumbing out of the author's files") it is the
only story on the standard explore mode's parts: `buildExplore`, `pickTab` and `renderAll~2` in `e4_explore.js` in place of
its own three (its tab's side effects are its `tabPicked(k)`, which the shared `pickTab` calls), `CH` and `chNarrT` in
`e3_story.js` in place of its two lines, and no `SET_ORDER` of its own (the build writes `['globe']` from `build.mjs`'s
list). Its program differs from v337's in exactly those 23 normalised lines; `panelsame` and `xrsame` against v337: 0
differ (`tools/engine/SPEC.md`, "The standard story and explore mode"; `src/README.md`, "The standard explore mode").
Since F4 (8 December 2026, `needs` 341; `docs/plan-2026-12-08.md`, row F4) its two sliders are their fields' `num` in
`XDEF` (the airports closed, `closeK`, in the closures' entry `[null, { ... }, null]`; the route lines' brightness,
`routes`), each stated once: its own `NUM`, `sOf`, `vOf`, `setNum` and `setCloseK` went for the shared parts (`//#use xOf
xCtl NUM sOf vOf numOf xSet setNum syncNums`, and `xOk~2`, which checks a room's value against the slider's ends, so its
`ok` no longer repeats them; the headset's ±10 and ±1 and the link's `&k=` call `setNum('closeK', ...)`). It keeps
`paneRows` (its rows are `num` rows already) and its own `exploreStep`; its state's shape is the same (`COLLAB_V` 1,
`FORMAT` `networks-74`). Its program differs from v338's in 61 normalised lines (the parts pasted where its own were);
`panelsame` (57 moments, 419 clicks) and `xrsame` (14,430 values) against v338: 0 differ, and the page's two sliders
driven in both copies the same (`tools/engine/SPEC.md`, "Each control described once").
Since T1 (9 December 2026, `needs` 350, networks-v350) its words are data: `src/text.json` (English only, `"langs": ["en"]`, 157
keys: the chapters' names, every panel line, the tabs and scenes, the panes' words and errors, the headset keyboard's words),
read by `T('<key>')` through the group `@lang` in `e3_story.js`, with `tlChapters~2` and `label~2` on lines of their own and
numbers written by `num()`; its picture, panel and values are as before (`textsame`, `same.mjs`; headset run: `docs/headset-runs-2026-12-08.md`,
part 46), and a German column would be a column of `text.json` and a recording (`packages/airports/src/README.md`; `tools/engine/SPEC.md`,
"Translations as data (T1)").

The protein story (`proteins`, Network medicine, on the Experiments set) is built since December 2026 too (R2, as the cell
map): `packages/proteins/src/` (`README.md` says what is where, `SPEC.md` the brief), `node packages/proteins/src/build.mjs`
(`--check`), its test `src/test-proteins.mjs` (the counts, the chapters and the narration's table, the camera's views, the
model pasted unchanged). Its model is `src/sets/model.js`, byte for byte the top of the old hand-written file but for the
narration's table and the chapters (now in `engine/e3_story.js`) and the camera and `resize`: the data `PPI`, the network
and maths, geometry, shaders, `buildScene`, the highlights and the marks on the proteins (`setPathAttribute`,
`setFocusSet`, `setClosedAttributes`). Its build pastes it from `// Curated, illustrative` on inside `PROTEINS_CELL(HOST)`;
nothing else reads it. `sets/cell.js` makes the one set (`cell_*` params: the old `applyUniforms` in `update`, the old
`updateLight` in a draw hook; `labelAt(i, h)`: a label on its pillar; `pick(ray)`: the headset's pick). Kept exactly: the
synthetic recording (`CH`, `NARRATION_SYNC`, `NARRATION_ENDS`), every word of the panel, labels and panes, the sound cues
and their places (its own `sfxPos`: a protein by index or gene symbol), the explore tabs and bar, `collab.state()`'s shape
and the shared view's shape (`[lat, lon, distance above the surface, tilt, heading]`: no `FORMAT` change), the page's
framing (its own `resize`). The camera keeps the old tilt (25 degrees in Hubs) without a camera of its own: `toView`
turns the old `[lat, lon, dist, tilt, heading]` into the engine's view looking along the old line of sight at the point one
unit beyond the surface point, from `dist + 1` (with no tilt that point is the cell's middle; `test-proteins.mjs` proves
the same place and direction), `fromView` reads it back for the shared view. Its labels stand on top of their pillars
(`at` a function: the set's `labelAt`), placed by the engine's `placeLabels` (stacked where they would overlap, hidden
behind the panel). The title arc is magenta on the page (`--magenta`) and, since v264, in a headset as before (`XR_ARC_COL = 'magenta'`).

In all three (v264, the review of the rewrites): `orbit.cur[2]` is the distance from the middle, `flyTo` and the old
tables the height above the surface (a pick's fly-in reads `orbit.cur[2] - 1`); the thumbstick zooms out no further than
the old 5 above the surface (`XR_FARTHEST = 6` in each `e5_xr.js`, v277, read by the engine's `xrSticks` and `xrZoom`,
which otherwise stop at 40; `XR_MAX_D` before); the story camera (`storyCam`, `camAt`, `toView`), the labels' places (`labelAt`, the globe's `top`: an optional kept
output, one array per label) and `pickPos` write into kept arrays, making no garbage a frame.
Three more opt-ins the engine reads, declared in the three (absent: every other story as before): `XR_DRAG_LAT = true`
(`dragGlobe` turns east-west over max(0.3, cos(latitude)), the old feel), `XR_NEAREST = 1.9` (v277, `XR_MIN_PLACE` and
the story's own `xrMinD` before: the shared `xrMinD` gives it, so the stick and the footer's Zoom stop there, and
`xrPlace` puts explore mode's view no nearer: a view shared from a page may be), and `labelFade(L, c)` (airports: labels fade behind the globe;
the engine's `placeLabels` calls `labelFade(null)` once a frame, then per label, and `placeLabelXR` with `XR.camLocal`).
`collabSetView` keeps a shared view's distance within 0.35 to 5 above the surface. The engine's `placeLabels` keeps its
rows (no arrays a frame).

Airports' routes (28 November 2026, the owner's Quest run: about 3 ms more a frame from 'edges' on): the 18,858 routes
(one `LineSegments`) take as few segments as keep each within `ROUTE_TOL` (0.0015 globe radii) of its curve
(`arcPoints`' `tol`, a bound from the curve's second derivative; at most what 2.5 degrees gave): 98,157 segments, not
186,027; the highlight tubes keep theirs, and `aT`, `GL.close` and the closures follow each route's own vertex count.
The route shader throws a whole route out (every vertex to one point outside the view) when its own alpha is 0 (not yet
revealed, closed, `uAlpha` 0) or when the whole route is behind the globe for the eye it draws: `aMid` (its middle's
direction, half its angle) and `aTop` (its peak's radius) against the camera from `modelViewMatrix`, with the globe
shrunk to `0.998 - 0.02 D` so a hidden route lies well inside the globe's edge on screen. `primeRoutes`, a load step
after `warm`, draws the routes once into a 1-pixel target (xr off, put back at once) so their buffers reach the card
in the load, not at the first frame of 'edges'. The pass story takes all of it with the globe (its build); the
exposome does not take the routes.
`proteins.html` and `spatial.html` still redirect to `#proteins` and `#spatial`.

The cell map's layout is stored (v225): `packages/spatial/src/sets/model.js`'s `solveLayout()` (the old `LAYOUT` code, unchanged;
two relaxations, about 0.1 s on a laptop, measured headless, and run before any loading card; a headset's time is
not measured) is run once by `node
packages/spatial/src/layout.mjs` (`--check`) in headless Chromium, which writes `LAYOUT_DATA` (positions as Float32,
organelle per copy as Int32, base64, with `layoutSig()` and the browser's version). The page uses it while
`layoutSig()` (the copies, places, hints, links, `TOGETHER` and the cell's organelles, fractions to 5 places) matches,
and solves as before otherwise; after editing the lists, the cell or `solveLayout()` itself (its code and constants,
the seed, the steps and the springs, are not in the signature: only `--check` sees such a change), run it, then
spatial's build and the pass build. Why Chromium and not Node: the
380 relaxation steps magnify last-digit differences in `sin`, `cos`, `acos` and `pow`, and Node 22 and Chromium 158
differ there (the cell came out up to 0.11 of its radius apart). So a browser whose maths differs (an older Quest
Browser, Safari, Firefox) made a slightly different cell before v225 and now shows Chromium 158's.

## Shared engine parts (`tools/engine/`, step 1 of the packages plan, 19 November 2026)

The built stories (fourteen when the parts were made; every package with a `src/build.mjs` now, spatial among them since
December 2026) each have their own engine files (`packages/<key>/src/engine/e1_head.js` ... `e7_app.js`), copied
from one story to the next and drifted by generation (lbi, nmd, endo, flock older; micro, ovary, qubits, mutation, topo,
soil newest). What was the same, byte for byte, in two or more stories now lives once in `tools/engine/<the same file
name>.js` (401 parts on 7 December 2026, slice P1-5: a declaration with the comment block above it; a name with more than one shared version has the
others as `name~2`, `name~3` ...). A story's engine file keeps its own code and, where it used a part, a line
`//#use name name ...`; its `build.mjs` expands those lines (`expand` in `tools/engine/parts.mjs`) in place, so the built
file is exactly what it was (every build's `--check` passed unchanged when the parts were taken out). Since v276 to v282
(two batches after airports' pilot, lbi in slice S1) every built story keeps those lines in its `main.js` and the shell pastes the
parts and the kit when it opens (`story.json` `engine`; every build ends with `build()` of `tools/engine/story.mjs`, whose
`--full <file>` writes the whole program; `docs/agents/shell.md`, "Stories put together when they open"): a part changed
reaches them through `engine.js`, a shell file, with no build of theirs.

- To change shared engine code, edit the part in `tools/engine/` and rebuild every story that uses it:
  `node tools/engine/all.mjs` (every package with a `src/build.mjs`, those with an `order` first, then the scan; `--check` says whether all are current). `node tools/engine/parts.mjs` lists
  which stories use each part. A story that needs its own version of a part replaces its name on the `//#use` line by
  the code itself, in its own engine file.
- Groups, defaults and the duplicate-name check (slice P1-3, 6 December 2026; `tools/engine/SPEC.md`, "Groups, defaults
  and the duplicate-name check"; `tools/engine/groups.mjs`), all resolved by the story build: `main.js` keeps plain
  `//#use` lines, so `engine.js` and older shells are unchanged. An engine file may write `//#use @xr` (a group: the
  group's own `//#use` lines, order and wrapping, put in its place) and drop a part of it on the same line, `-name`,
  where the story declares its own (`//#use @xr-core -xrCap`, zoom) or takes it on a line of its own. The groups: `@xr`
  (the nine stories' 113-part `e5_xr` list: `@xr-core`, 93, then the comment line and `@xr-home`, 20), `@xr-on` (`@xr`
  with `xrOn` after `xrZoom`: airports takes it since step 18; proteins and spatial hold the list but cannot take it as
  one line: their own code stands between its lines), `@panel` (`e6_panels`, 21) and `@audio` (`e7_app`, 26); `node
  tools/engine/groups.mjs` lists who names each. A story with no `e1_head.js`, `e2_scene.js`, `e5_xr.js`, `e6_panels.js`
  or `e7_app.js` takes the file of that name in `tools/engine/defaults/`: `e5_xr.js` (`//#use @xr`, which micro,
  mutation, ovary, qubits, soil and topo take: their own copies were deleted on 7 December 2026, the owner's word;
  cellstress, crowds and hello held the same line and take it too since their own went) and, since 7 December 2026, the template's former
  `e1_head.js`, `e2_scene.js`, `e6_panels.js` and `e7_app.js` (the template keeps only `e3_story.js` and
  `e4_explore.js`, `SET_ORDER` moved into its `e3_story.js`; of the four only `e1_head.js` is taken by real stories:
  airports', which read as the default since step 18, was deleted on 7 December 2026, the owner's word, and the same day
  (the framework's part 2) the nine heads that differed from it only in comment lines, cellstress, crowds, dive, the
  exposome, hello, ppicell, proteins, spatial and zoom: each takes the default, `progdiff` 0; every other head differs in
  code). Since F2 (8 December 2026; `tools/engine/SPEC.md`, "Extending a default" and "The row parts the build adds") an
  own file beginning `//#extend` is the default with the story's lines after its last `//#use` line (airports' head and
  panel, the globe template's scene, hello's scene and app since 20 December 2026; `-name` on that line drops a default's
  part), and the build adds the headset's
  drawing parts a story's `PANES` rows need to a default or `//#extend` file (only airports' panel gets any: the eight its
  rows drew with in its old copy). Every build refuses a name declared at top level twice (a part
  taken and the story's own, a part taken twice, a variant beside a group's part, or twice by the story's own text),
  naming each place and the way out (`-name` on the group's line): the studio's guard, counting the depth of braces.
  Test: `node tools/engine/test-groups.mjs`.
- Blocks as parts (slice P1-5, 7 December 2026; `tools/engine/SPEC.md`, "Blocks and helpers as parts"): a part may also be
  a block of statements taken in place inside a function, its `//#use` line at column 0 there: `chapterSections`,
  `chapterItems` (group `@chapters`) and `cam` in `buildStory` (`e3_story`); `initStart`, `initKeys`, `initPlay` (group
  `@init`) and `initGo` in `initEnd`, and `storyReturn`, the object the story returns (`e7_app`). 22 stories took them
  where their copy was the same code (every built story but airports, proteins, spatial, which read their own engine,
  and drawlab; airports took them in step 18, `@init -initKeys`): `node tools/engine/progdiff.mjs <base> <key>` 0 lines for all 22, their set programs unchanged, `needs`
  308 (`PART_FLOOR` in `tools/engine/story.mjs` refuses a lower one). Who kept which copy: SPEC.md. The small helpers
  `smin`, `smax` and `perp` are `e1_head` parts for new sets; the sets' copies stay (each story's own `harness.html`
  loaded its set files with the kit alone; twelve of those harnesses were deleted on 7 December 2026).
- The clean-ups (the framework's part 2, 7 December 2026; `tools/engine/SPEC.md`, "Blocks and helpers as parts", "The
  clean-ups"), each `progdiff` 0 for all 26 stories, both templates and every set program: the nine heads above take the
  default; drawlab names `@xr` and `@panel`; `audioInit~2`, the `audioInit` with the recording's guard ten stories held
  (it reads the story's `hasNarration`, `NEEDS_DECL`); and the one-line settings many stories held byte for byte the
  same, each now a part a story names on its `//#use` line, a story with another value keeping its own line:
  `STRIP_FIT` (e2), `DEF_MORE`, `FIT`, `MORPH` (e3), `CAM_ALIAS` and the older `SCENE_SHORT` (e4), `sigMainS`, `XR_HERE`,
  `XR_TITLE`, `XR_STEP_LINES`, `FLOW_BOLD` (e6), `narrationFile`, `hasNarration`, `frameLife` (e7). They are release
  321's (`CLEAN_PARTS` in `tools/engine/story.mjs`, floored in `PART_FLOOR`): every `story.json` but the tutorial's
  (308) and airports' (323, for `NETG`, above) says `needs` 321. airports' and proteins' graph maths (`bfs`, `bestPath`, `connectivity`, `mulberry`, the same
  69 lines in both models) are one file, `packages/airports/src/sets/graph.js`, pasted at each `model.js`'s line
  `//@@GRAPH@@` (proteins by `use('airports/graph')`, pass by `ORIGINALS`' `fill`; airports itself pastes `sets/netk.js`
  there since the pilot's part 2, the same maths on `NETG`). Left, and why: SPEC.md, "Found repeated, not moved".
- The part-reach record (7 December 2026; `tools/engine/SPEC.md`, "The part-reach record"): every story's build writes
  `src/program.json` beside `src/shape.json`, outside the package's fingerprint: a fingerprint of the whole program put
  together without comments and spaces (`hooks.mjs`'s `norm`, the text `progdiff` compares), one of the story's own text,
  the defaults it takes, the other stories' files it takes and each engine file's `//#use` names, one line an area; no
  times, no paths, LF only. `--check` fails on a missing or stale record, so a change to a shared part shows in git as
  the records of the stories whose programs it changed (a comment changes none). `node tools/engine/all.mjs` (and
  `--check`) then names those stories and the proofs to run: `progdiff` (what changed), `same`, `panelsame`, `xrsame`
  against a copy from before, and `bench.mjs whole` on the headset. `grep -l '"<part>"' packages/*/src/program.json`
  lists the stories that take a part. Test: `node tools/engine/test-groups.mjs`.
- Panes and state described once (slice P1-7, step 13, 7 December 2026; `tools/engine/SPEC.md`, "Panes and state
  described once"; `tools/packages/AUTHORING.md`, sections 5 and 6): a story may describe its explore panes once, `PANES`
  (rows of kinds `sub`, `head`, `title`, `chips`, `ctl`, `stats`, `num`, `note` and a custom row, each with page and
  headset words where they differ), from which the parts `renderPane`/`renderPanes` write the page's and
  `drawPane`/`drawTabPane` draw the headset's, `paneClick` and `paneInput` wiring the page's buttons and sliders; and its
  shared state beyond the tab, scene and controls once, `XDEF` (`{ first, kind, in, ok, set }` a field), from which come
  `X`'s first values (`xFirst`), `collabState`, `collabApply` and the panel's signature `sigMainX` (plus `sigMainXS()`).
  The build records the state's shape in `src/shape.json` and fails a changed shape under the same `COLLAB_V`
  (`tools/engine/story.mjs`, `stateShape`, `shapeCheck`). Moved: hello and soil (`needs` 309, `PART_FLOOR`), and the
  template; every other story keeps its own panes and state, byte for byte. Proof: `panelsame` the same for both, their
  `collab.state()` JSON, pane HTML, signature, regions and pixels the same at 22 (hello) and 40 (soil) states; test:
  `node tools/engine/test-panes.mjs`.
- Taking another story's sets, `uses` (slice P1-8, step 15, 7 December 2026; `tools/engine/SPEC.md`, "Taking another
  story's sets: uses"; `tools/packages/AUTHORING.md`, section 3): a build gives its sets as a list, `build({ src, sets:
  [...] })`, `'net'` its own, `'lbi/body'` another story's (`packages/lbi/src/sets/body.js`), `{ use, upTo }` a cut,
  `{ text }` text it made; a build that wraps or cuts a file its own way reads it with `use('<key>/<set>')` (zoom's and
  dive's `REUSE`, the pass story's originals, the exposome's `c-cut.mjs`, crowds' and drawlab's ppicell files with their
  header lines, endo's shim of nmd's groups). The thirteen pasters moved, every `main.js` byte for byte as before.
  `node tools/engine/uses.mjs` prints who takes what (14 of 26 built stories take 23 files of 8 others since airports'
  `sets/graph.js`, 7 December 2026; `--of <file>`
  the builds a change reaches; `--check` fails a build that names another story's file by hand); `node
  tools/engine/all.mjs <file>` rebuilds only those, and the relay's `--build` and `publish.mjs` read the table. Test:
  `node tools/engine/test-uses.mjs`.
- Search (slice P1-8, step 15, 7 December 2026; `tools/engine/SPEC.md`, "Search"): the page's search box and its
  suggestions (`searchBox`, `attachSuggest`, e4) and the headset's keyboard (`drawKeyboard`, e6, its options in a stated
  `KBD`; `xrPickSuggestion`, e5, a hook), from a story's `matches(q, limit)` and `searchItem(i, side)`; a `search` row in
  `PANES` gives a new story both. Moved: endo, lbi and nmd (`needs` 311; their `xrPickSuggestion` their own): `progdiff`
  42, 59 and 41 lines, `panelsame` 0 (with keyboard moments of typed queries, every key and suggestion pressed), the
  page's search the same step by step. airports since step 18 (`needs` 312; its box above the tabs, its own
  `xrPickSuggestion`; `pagesearch` and `panelsame` the same). proteins and spatial keep theirs (their own engine;
  `hooks.mjs` TODO).
- The timeline as data (slice P1-9, step 16, 7 December 2026; `tools/engine/SPEC.md`, "The timeline as data";
  `tools/packages/AUTHORING.md`, section 4): a story's chapters, start values and placed changes may be data,
  `src/timeline.json` (`{ v, about, chapters, start, ev }`, events in a studio sequence's form `{ t, on, what, ... }`:
  `show`, `hide`, `ramp`, `key`, `jump`, `cam`, `label`, `line`, `cue`), which the build checks (`tools/engine/timeline.mjs`)
  and pastes as `const TIMELINE = {...}` with its fingerprint; the parts `TL_KINDS tlNorm tlChapters TLX` and `tlLines
  tlCheck tlBuild tlRun tlAt tlApply` (floor 312) build it, the story's own timed code running after the data each time
  (`tlRun(wp, cam, vals, code)`, reading the data's times with `tlAt`, an event found by its values). A copy's arrangement may carry `timeline`, written
  by the studio's lane view (*Timing* on a copy's row) and built in place of the story's own on every device that plays
  the copy (its label words only as the story's own or as text); `node tools/engine/bake.mjs <key>` writes it back into `src/timeline.json`. Moved: hello (`needs` 312; its
  panel lines named, `data-line`; its pulses and snaps kept as code; its sound cues now listed the data's first, then the code's,
  so an older hello copy's `cues` edits, kept by place, are dropped by their `was`), and airports in step 18 (97 placed
  events; what it works out stays code, its own `cam` and `buildCamera`). Every other story keeps its timeline as code, unchanged.
  All the templates (`tools/packages/template/`, `template-globe/`; `template-net/` since V3, `template-cell/` since S1, `template-protein/` since S2, `template-body/` since S3, `template-zoom/` since S4, `template-data/` since S5) start on the data since 7 December 2026 (a `timeline.json`
  each, an empty code argument; their timed state, pictures and panel the same as before: `tools/engine/SPEC.md`, "The
  templates"), so a story made from either does.
  Proof: hello's timed parts exactly as before, `same` 0.00% at every paused moment, `panelsame` 0; tests `node
  tools/engine/test-timeline.mjs` and `test-bake.mjs`.
- Story-specific code (`CH`, `NARRATION_SYNC`, `NARRATION_ENDS`, `buildStory`, the panes, the collab state) stays in the
  story's own files (since step 13 the panes and the state may be described there as `PANES` and `XDEF`): `tools/voice/narrate.mjs` and `tools/pace.mjs` write the narration tables there as before.
- The relay's `--build` sees `'../engine/` in each `build.mjs` and rebuilds every story when a part changes; a change to
  another story's set rebuilds the stories that take it (`uses.mjs --json`, step 15).
  `tools/engine/` has no `build.mjs` on purpose (the relay would take it for a story's).
- The studio (`tools/studio/engine/`) does not use the parts yet (every story, the old hand-written ones too, uses `tools/engine/`
  since December 2026; the studio keeps its own copy).
- Protein models (`tools/mol/`): the parts `MOLS molLoad molParse molMaterial molMesh molInstanced` draw the `.mol`
  files `tools/mol/build.py` makes from a story's `models.json` (`tools/mol/README.md`). A built story that uses them
  keeps its models in a folder of its own, which goes into `sw.js` `SHELL` (each file) and `relay/api/files.mjs`
  `APP_DIRS`, with each address fingerprinted by hand (`?v=` the `fp` in its `index.json`); packages need none of that.
- Networks as data (`tools/nets/`, slice N1, 6 December 2026): `NETK` (end of `e1_head.js`, after `NETG`, the graph maths
  it is built on and hands on, a part of their own since 7 December 2026: `//#use NETG NETK`; no three.js, no page, so
  the Node tools run their very text) reads and writes wwiznet's tables, packs them into one binary `.bin` (typed arrays,
  32-bit indices, the links strongest first, adjacency, the strings in one block, a version and a fingerprint) and
  loads it as views (every count, array and index checked, so a damaged pack is refused in words), holds the graph maths
  (degree, BFS, shortest path, components, the k strongest links of a node, a selection or the graph: `keep` keeps links
  within a budget for any story), the storage limits (`NETK.LIMITS`: 4 networks a scene, 100,000 nodes, 1,000,000
  links) and the pick grid (a tree of boxes: a ray or a point to the nearest node in about 10 us on 100,000, a crowded
  core too). `DRAW` (`e2_scene.js`) is the drawing budget any story reads and any call overrides (100,000 points
  and pictures, 20,000 links drawn, 60,000 at most, 4,000 of a selection, 23 draws an eye, 32 sharp pictures of 256 px and
  24 names near the eye since step 17; since v347 (V3) `netBalls` 2,000 and `netBallsMax` 10,000, the most nodes drawn as real
  spheres): advice, nothing refuses.
  `NETD` (`e2_scene.js`) draws a pack: thumbnails on 4,096 x 2,048 KTX2 ETC1S pages (`NETK.pageFor`: 2,048 of 64 px up to
  30,000 nodes, else 8,192 of 32 px; opaque points, nearest page
  first; discs on a chip without ETC, ASTC or BC1), discs or glow, the links additive in one draw, a selection's in a
  second, hover every 100 ms, layouts gliding on the chip; nothing thinned out or faded up close (only the chip's
  largest point caps a node, and a point whose middle leaves the view goes). The studio's Data network
  has used them since v300 to v302 (N2); the format, the numbers and what is untested: `tools/nets/SPEC.md`.
- The network viewer (V1, 8 December 2026): the layer above `NETK` and `NETD` that the studio's Data network wrote for
  itself (the view, the hints, the loading stages, the map's labels, the node card and its picture, the tip, picking and
  pressing) is shared parts, `NETVS` (`e1_head.js`, no three.js) and `NETV` (`e2_scene.js`), in the groups `@netview-data`
  and `@netview` (`PART_FLOOR` 337). The studio takes them; since V3 (v347, below) a story made from the network starter does too (no existing story
  uses them): `tools/engine/SPEC.md`, "The network viewer".
- Network stories (V3, v347; F8, v349): `node tools/packages/new.mjs <key> --net` writes a story from `tools/packages/template-net/`:
  a seeded network (`netGen`, `tools/nets/netgen.mjs`), a network set whose layouts blend and seek (`netSet`, group
  `@netset`, `NETD`'s `layoutAt`), the Network tab (`@netview-pane`), networks up to `DRAW.netBalls` (2,000) nodes as real
  spheres in one draw (80 triangles a sphere past 500 nodes, 320 up to it); floor 347 (349 with `netViewX`, F8). Measured on
  q3x (`docs/headset-runs-2026-12-08.md`, part 41, job `20261209-035743-wn0f`): 2,000 spheres hold 8.33 to 8.37 ms in every
  stretch, as the points did, with the GPU at 70 % over the plan against 59 % for the points. No existing story moved
  (`tools/engine/SPEC.md`, "Network stories (V3)"; `tools/packages/AUTHORING.md`, section 14).
- The viewer used outside editing (V2, v339): anyone moves the studio's data network and changes its view, a shared node card,
  a card of your own per device (`HOST.menuPage`), NETV's card and gate API for stories, floor 339 (`studio.md`, "Networks").
- Translations as data (T1, v350): a story's words in `src/text.json` by key and language (`T()`, `num()`, group `@lang`
  in `@story-std`; the language per device, never in `state()`; a recording a language; the build refuses a missing word),
  floor 350; airports (English only, 157 keys) and the starters are on it (`tools/engine/SPEC.md`, "Translations as
  data (T1)"; `AUTHORING.md`, section 15). Besides airports, only the stories made in a starter's shape have a `text.json`
  (hello since 20 December 2026, exring, exhubs and the `starter-*` packages).
- The cell as a standard (S1, v351): `new.mjs <key> --cell` (`tools/packages/template-cell/`); the shared cell (`CELLK`,
  `CELLD`, `cellSet`, groups `@cell-data`, `@cell`, `@cell-pane`) draws ppicell's and spatial's cell and places a story's
  proteins by documented location, with seekable moves; floor 351. Proteins are real 80-triangle spheres under
  `DRAW.spheres80` (10,000), impostors past it (`O.spheres`). Measured on q3x (headset-runs part 47: an overlay of the
  starter, not a story in the app): 120 Hz in the whole story and every view up to 9,990 spheres, with the GPU 83 to 95 % busy
  there (97 % with detail 1 and 8,910 balls near). No existing story moved (`SPEC.md`, "The cell (S1)"; `AUTHORING.md`, 16).
- Proteins as a standard (S2, v352): `new.mjs <key> --protein` (`tools/packages/template-protein/`); `PROTK`, `protSet`
  (groups `@prot-data`, `@prot`, `@prot-pane`): one protein at three distances and a crowd of a few kinds, generalised from
  Back into the cell's `structs.js`, `balls.js`, `crowd.js` on `BALLD`, `MOLC` and `molCoarse`; floor 352. No existing story
  moved (ppicell, crowds, drawlab and zoom keep their own). Its headset run (q3x) is the main conversation's, to be written
  into headset-runs, DRAWING.md and the plan (`SPEC.md`, "Proteins (S2)"; `AUTHORING.md`, 17).
- The body as a standard (S3, 9 December 2026, floor 353): `new.mjs <key> --body` (`tools/packages/template-body/`);
  `BODYK`, `ORGANK`, `bodyCloud`, `bodyPrep`, `bodySet` (groups `@body-data`, `@body`, `@body-pane`): lbi's figure as a PET
  scan (`sets/body.js`'s points to the last bit, 52,394) with micro's thirty organ models (`ORGAN3D`, to the last bit)
  placed by anatomy inside it (`BODYK.ORGANS`, a pair's second copy mirrored), one system alone, one organ selected and
  brought out to a spot and back, all seekable, picked by each model's pick spheres. No existing story moved (lbi, micro,
  ovary, pet, topo, zoom and dive keep their own). Counted headless only: 2 calls and 26,620 triangles for the starter's
  twelve organs with the scan, 4 at most; frame time on q3x not measured yet (`SPEC.md`, "The body (S3)"; `AUTHORING.md`, 18).
- The zoom across scales as a standard (S4, 9 December 2026, floor 357): `new.mjs <key> --zoom` (`tools/packages/template-zoom/`);
  `ZOOMK`, `zoomKit`, `zoomDraw`, `zoomPrep`, `zoomSet` (groups `@zoom-data`, `@zoom`, `@zoom-pane`; `tools/engine/zoomk.mjs` runs
  `ZOOMK` in Node): one seekable zoom whose levels are sets of their own (the globe parts', `bodySet`, `cellSet`, two
  `protSet`s: the Earth, a person at a place, a liver cell, a crowd of proteins, one protein at its true size), one value
  moving it (`<k>_z`, log10 of the metres across the view), at most two levels drawn at once, each faded by its weight and
  sooner in a headset (no `keepClear`: nothing moves for a head), the colour of a grown level's stuff round the view until
  the next is whole (the canvas), the focus panned on the screen, a scale bar drawn in the scene (km to nm), the timeline's
  pace and explore mode's glide tied to scale (half a decade a second at a ramp's peak, the build warns; 0.6 a second,
  dive's), the Zoom tab with the view's size and the selection in `XDEF` (kept up to date while the view glides, at most
  four times a second: `zoomTick` from the story's `exploreMore`, `zoomPanelSig` its `sigMainXS`). A zoom story takes
  `updateSets~3`: its build turns and its sending to the card serve the hidden levels (each sent once, however far from
  the view), and the zoom never calls `primeStep` itself; the shared levels are made whole in the load's steps. Taken from
  dive and zoom without changing them (both keep their own). Counted headless only: at most 14 calls and about 390,000
  triangles, at the hand-over from the crowd to one protein on a page (in a headset the starter's crowd goes sooner, so
  the two are not drawn together there); frame time on q3x not measured yet (`SPEC.md`, "The zoom across scales (S4)";
  `AUTHORING.md`, 19).
- Data and sources as a standard (S5, 9 December 2026, floor 360): `new.mjs <key> --data` (`tools/packages/template-data/`,
  its generator in `src/data/gen_data.mjs`); `DATAK` (a story's data pack opened, numbers by field, item and column, each with
  its source and how it was got), `dataSpots` (the numbers a set draws made pickable) and the Sources tab (`dataRows`),
  groups `@data-data`, `@data`, `@data-pane`; `tools/engine/datak.mjs` runs `DATAK` in Node and packs a field for a
  generator. One lookup in place of the three packs' copies of one idea, proven to the bit against them; topo, soil and
  cdk5 keep `TDATA`, `SDATA` and `CDATA` (no story moved). The rules stay: the app computes nothing scientific, it looks
  the authors' numbers up; the authors' files never go into the repository, only what the generator writes (`SPEC.md`,
  "Data and sources (S5)"; `AUTHORING.md`, 20).
- The standard story and its controls (F3, v338; F4, v341; F6, v344): the groups `@story-std`, `@story-end` and
  `@explore-std` (a story's `e3_story.js` and `e4_explore.js` keep only its content; one list of sets in `build.mjs`, from
  which the build writes `SET_ORDER`), `XDEF`'s `num` and `toggle` fields with the set `param` each drives (`CTL_PARTS`,
  floor 341), and `@story-std` taking `tlNarration` (a template's narration on its own clock until `node
  tools/voice/narrate.mjs <key>` writes the voice's). Of the existing stories only airports takes them; the five starters do
  (`tools/engine/SPEC.md`, "The standard story and explore mode", "Each control described once", "The templates' narration (F6)").

**Step 1b (v168): one version of each engine family.** The versions that still differed (engine generations, and real
story differences) were brought onto one shared version each, with the story differences as small per-story
constants and hooks in the story's own engine file of the same name (a hook's default is a part named on the story's
`//#use` line; a story that differs declares a function or constant of that name itself). Nothing a story shows or does
was meant to change (`tools/engine/same.mjs` against the tree before: every paused story moment 0 to noise on desktop
and phone). A story whose version is really different keeps its own (life size: flock, robots, pass; the design room;
lbi and nmd's index-based picking; pass's languages). `node tools/engine/parts.mjs` shows who shares what.

- Headset (`e5_xr`): `xrPlaceLife(v)` (nmd's tower, endo's gap, pet's scanner, dive; since slice S1 the flock, robots and the tutorial too, which replaced `xrPlace` before; since v287 no story replaces `xrPlace`: cdk5 states `xrSize`, `xrHitR`, `xrStand`, and it and the exposome take `xrStandIn`), `xrCap` (nmd and endo keep clear),
  `xrLifeHome` (pass), `xrLabelH` (label height: pet, pass, and the life-size three), `xrLetGo`, `xrPressScene`,
  `xrReleaseScene`, `xrGrabScene`, `xrCarryScene` (what the trigger and grip do to the scene: globe drag by default;
  the sea, the falcon, crumbs, miniatures), `xrSceneHit` and `xrBallHit` (what a ray hits), `xrDrag`, `xrSticks`,
  `xrPosed`, `xrPointed`, `xrExtraAlpha`, `xrStars`; `xrOnEnter` and `xrOnEnd` no story replaces since
  slice S1, nor `xrOnReset` since S2 (a story hears the moments with `xrOn('enter', fn)`, `xrOn('end', fn)` and
  `xrOn('reset', fn)`: shell.md, "What a story states and what it hears"). Since S2 (v283) no story replaces `xrTip`,
  `xrBallHit` or `xrMinD` either: cdk5 states `XR_PICK_SET`, `XR_MIN_SET` and `XR_MIN_SKIP`; endo, nmd and pet state
  `xrMinNear()`; lbi and nmd state `XR_PICK_SET`, `xrPickAt(i)` and `xrTipText(i)` and take `xrTip~3` and
  `xrSceneHit~2` (their own `pickRay` returns an index); the tutorial takes `xrStars~3` and robots `xrStars~4`. Since
  S3 (v284) no story replaces `xrPressScene`, `xrDrag` or `xrReleaseScene` (flock, robots and the tutorial keep the
  empty `xrReleaseScene~2`): dive (the ladder) and pass (the sea) state `xrPressOwn`, `xrDragOwn` and `xrReleaseOwn`;
  flock (the falcon), robots (the crumbs) and the tutorial (a node's signal) state `xrPressOwn`, true to every press;
  lbi and nmd state `xrClick` (a protein or gene by index). Since S4 (v285) no story replaces `xrPoint`: flock (the
  sky, `dist` 6), robots (the floor while the world shows) and the tutorial (its nodes with a tick key `hk`, its target,
  the floor with `dist` in its set's frame) fill `xrSceneHit` and state `xrSticks()` false; robots states `xrDot` (its dot
  flat on the floor). Every hook is a function declaration (hoisted).
  Since networks-v288 the studio fills five more stated names, each read with `typeof` and the old behaviour the default: `xrRecenterRoom()` (`xrRecenterAsk`, before a room's own recentre), `xrDragEnd(r)` (`xrRelease`, where a panel drag is let go), `xrFloor(session)` (`xrStart`, `xrAdopt`, after the reset listener), `xrFontsIn()` (`xrEnterScene`, after `XR.fontOK = 1`) and `xrFreshHome()` (`xrFreshStart`, in place of `xrLifeHome`).
- Panels, since networks-v288 (`e6_panels`): the studio states `xrModeBtn(story)`, returning `[label, width]` or null, for the main card's mode button (`drawMain`; default 'Explore now' or 'Replay story', width 186).
- Panels (`e6_panels`): `XR_TITLE`, `xrHint()`, `sigMainS()` and `sigMainX()` (the main panel's change signature: the
  story's extras and its explore part), `XR_STEP_LINES`, `XR_STEP_COL` (pet keeps ink), `FLOW_BOLD` (false only in nmd),
  `flowIcon` (pet and micro), `drawFootX`, `drawTabPane` (the story's panes behind the shared tab strip), `pickTab`.
  Since S5 (v286) no story replaces `xrHint`'s default line, `sigFoot`, `drawMain`, `drawExplorePane` or `drawStoryPane`
  to change a detail: airports, proteins and spatial state `XR_CARRY` and `sigFootX()` (airports' the shared part
  from `PANES.bar` since 7 December 2026), cdk5 `sigFootX()` and
  `xrWhole()`, lbi `xrWhole()` and `XR_TABS`, pass `sigFootS()`, `sigFootX()`, `xrTitle()`, `drawMainFoot()` and
  `XR_TABS`, the tutorial `sigFootX()`, dive `drawMainFoot()` (its surface buttons), robots `storyElDrawn()` and
  `drawStoryEnd()` (shell.md, "What a story states and what it hears").
- App (`e7_app`): `narrationFile()` (pass: by language; design has none), `frameLife`, `frameLow`, `frameFloor` (the
  shared `frame` of pet, micro, ovary, qubits, mutation, topo, soil; nmd and endo share `frame~2`); since 407 `frameView`,
  `frameSets`, `frameDraw`, `loadMore` and `PAGECARD`, the openings the film stories fill (`tools/engine/SPEC.md`, "The
  openings in frame and init"); and since 407 `loadAlso`, `TWIN_JOBS` and `DATA_FILES` for the stories on the film layer's load
  (`exposome3d`, `future`, `infection`, `muscle`, `soil3d`: there, "The film layer").
- Story, scene, explore (`e2`–`e4`): `DEF_MORE` (the engine's own params), `LIN`, `LOG`, `FIT` (now in all fourteen:
  never declare it again), `MORPH`, `FRAME`/`frameOf`, `STRIP_FIT` (0 keeps the older framing in lbi, nmd, endo, flock,
  design), `trackHTML`.
- Arrangements (step 3, `tools/engine/SPEC.md`): the part `ARR` (`e7_app`) gives every built story and package
  `arrange: { model, apply, get }` (`ARR_API` in its returned object). It writes again, from a copy of the story's own,
  what `buildStory` built (`TR`, `ST.wp`/`yaw`/`stand`, `ST.items`, `ST.labels`, `SFXQ`, `CH`, `NARRATION_SYNC`,
  `NARRATION_ENDS`, `T_END`). Its hooks: `arrLoad()` after `buildTimeline()` (the shared `init`; ovary's own),
  `arrSkip()` after `audioFollow()` and `arrPlace()` after `updateSets()` in every `frame`, `arrVoice()` for the
  recording (`audioInit`, the packages', the pass story's `audioLang`), `arrTl`/`arrSync`/`arrFollow` in the narration's
  parts, `arrFoot` in `drawFoot`; each does nothing without an arrangement. A story with its own `frame` or `init` keeps
  those lines. Test by peek: `HOST.cur.arrange.apply({ chapters: { slide: { len: 50 } } })`, `apply(null)`.
- Known traps (safe today): a story whose set lists a `log` param needs `logMix` (only topo and soil declare it); a chip
  with `icon` needs `flowIcon` (only pet and micro declare it).
- Frame costs (v224, audit row F): `pickMemo` (`e5_xr`, used by `pickRay` and nmd's own) keeps a ray's pick while the
  ray, the world's and every set's `matrixWorld` and the story's `pickSig(out)` are unchanged (a story without
  `pickSig` tests every ray, as before; topo, soil, cdk5 and nmd have one: explore's `XS`, plus cdk5's eye and nmd's
  `tower.pickState()`, and `false` while something moves with the clock: cdk5's pulsing CDK5, nmd's cross-fades, its
  `tower.settled()`). A story whose sets pick from anything else (time, the camera, a set's own state) must add it to
  its `pickSig` or return `false`. `compileLate(o)` (`e5_xr`) compiles something made after the load with the scene's
  lights (three.js r128 keys every program by the scene's light counts, unlit ones too) and sends its textures:
  `xrWarm`, `labelSprite` and `labelSign` use it. `pageIdle(now, dt)` (`e7_app`, called after `audioSync()` in every
  `frame` but flock's, robots', pass's and the tutorial's, whose guide lives on the clock) skips a paused story's frame on a page while nothing it shows can have
  changed (its time, mode, play, the window's size, the page's and the root's classes, the theme, the clear colour, any
  input event, a set or a build job (`GL.jobPend`, set by `buildTurn`: micro's organs, topo's liver) still building or a
  model loading), draws on for 2 s of frame time after any of these (`PAGE.hold`, the sum of the drawn frames' dt, so a
  slow page draws on longer: sets that ease on the frame's dt, such as
  mutation's letters and qubits' cube, settle only on drawn frames), and draws one frame a second regardless; its quiet
  frames go on sending sets to the card (`primeStep`) and sampling the keep-clear (`xrPrep(1)`); explore mode and a
  headset are untouched. `exploreStep` snaps a param to its target once within 1e-6, so a value easing to 0 stops
  changing `pickSig`'s key. `labelRead()` (in the `_placed` part) reads the panel's and the bar's places at the start of
  the frame, before anything is written; `placeLabels` reads them itself when the frame did not.
- The same, by hand and in the sets (v224, row F's second part): `compileLate` also sends a shader's own textures (its
  `uniforms`), not only `map`. The three hand-written stories carried copies (until December 2026, when they were rebuilt on the engine) of `compileLate` (`xrWarm`, `labelSprite`,
  `labelSign`), `pickMemo` (without the sets' matrices; `pickSig`: airports and proteins the pillars' heights, spatial
  `X.iso` and the scenarios `s0..`) wrapped round `pickAirportRay`/`pickCopyRay` (the tests themselves are now
  `pickAirportWith`/`pickCopyWith`), and `pageIdle` (with `pageBusy = () => false`: they build everything in the load);
  their labels read no rectangles, so they need no `labelRead`. Spatial's `isThere` fills one scratch list instead of
  `scenNow()`'s new array a call. Airports' closures (`setClosedAttributes`) write only the airports whose flag changed
  and their routes (`GL.close`: each route's first vertex `at`, each airport's routes `rof` in `NET.adjS`'s slots, the
  flags last written `on`) and send only the stretch of the routes' flags between the first and last route touched
  (`clearUpdateRanges()` + `addUpdateRange(s, c)`, the range widened while a stretch is still unsent; r187's calls since v365, compat keeps r128 on its single `updateRange`); pass takes it with the globe. Pass's own `updateSets` primes
  its hidden sets (`primeCheck`, `primeStep`) as `updateSets~3` does. The micro story's organ models (`hier.js`,
  `atlas.js`) go through `compileLate` when built and into `PRIME.q` if their set was primed already; ovary's sections
  (`section.js`) send the stain when it is done and add each object mesh as it is made (one a frame while a section on
  show builds). Ovary's own `placeLabels` reads `LRECT` like the engine's.
- A reviewer's notes kept as they were, not fixed: pet's headset story panel draws uncoloured points in ink where its
  page shows amber (`XR_STEP_COL = ''`), and nmd measures a chip in the font of the one before (`FLOW_BOLD = false`).
- **One set harness** (slice P1-4, 6 December 2026; `tools/engine/SPEC.md`, "The set harness"):
  `node tools/engine/shot.mjs <key> <set>[,<set>]` draws any built story's set by itself in `tools/engine/harness.html`,
  from the set program the story's build writes (`build.mjs --sets`: the head as pasted, the kit, every set and its
  data, the parts the sets name), `finish()` called where the story harnesses call it (`--build slices`: within the
  build budget, as the engine builds a hidden set). It drew the same pixels as soil's harness, as hello's story itself
  and as 13 of the other own harnesses (zoom's with the HTML labels hidden; pass's globe and cell); the flock's and the
  fish's harnesses step their simulation by wall-clock time, the tutorial's guide adds up `dt`, the dive's sets show
  only through its chain. The build warns where the sets read a name the story's engine files declare themselves
  (proteins' and spatial's `CM`: not drawn; airports' `GLOBE` and `AM` moved into its `sets/globe.js` on 7 December 2026,
  so its globe is drawn). Twelve stories' own `src/harness.html` and `shot.mjs` (cdk5,
  endo, lbi, micro, mutation, nmd, ovary, pet, qubits, robots, soil, topo) were deleted on 7 December 2026 (the owner's
  word); dive's, flock's, pass's, tutorial's and zoom's stay; a new story needs none (`tools/packages/AUTHORING.md`, section 10).
- **From nothing to a film story**: `node tools/packages/new.mjs <key> --film` writes a small one that runs, and `tools/packages/AUTHORING.md`,
  section 21 ("From a working story to a finished one"), leads from there to a finished one, step by step in the order one works:
  brief, script, rough film, way, scenes, light, models, hand-overs, sound, tools and their numbers, explore mode, voice, headset, last pass.
- **One set of story tools** (26 December 2026; `tools/story/README.md`): `shot`, `film`, `cost`, `seat`, `opening`, `gate` and `all.mjs <key>`
  look at any built story as a whole: pictures from the page and from the headset's seat, pops and flicker, what a moment
  costs, what comes too near, how it opens. They took the place of the six film stories' own copies (muscle, future,
  infection, soil3d, exposome3d, ovary3d). What is special to a story it says in `src/tools.json`; most need none.

**What every story pastes for the headset since v270** (`tools/engine/e5_xr.js`, `e6_panels.js`):
- The shell's Stories screen: `XR_HOME`, `xrHomeOK`, `xrHome` (the last line of `xrBegin`; `docs/agents/shell.md`, "Hosted mode").
  The stories' own landing parts (`XR_LAND`, `xrLandingCards`, `drawLandHead`, `drawLandCard`) are no longer pasted
  by any story; they live on in `home.js` (`tools/home/` pastes `xrLandingCards`, `drawLandCard` and the card panel kit). `XR_STORIES` and
  `xrLandingSetup`, which only the removed landing package took, are gone from `e6_panels.js` (v292). `tools/packages/check.mjs --load` and the smoke block *headset* refuse a story that still contains `xrLandingCards`, `xrLandingSetup` (no engine part now: kept as a guard) or
  `drawLandCard`. A Stories button exists only where `xrHomeOK()` (the shell's home api is 2 or more) and, as ever, not in a shared room.
- The sticks while a grip carries: `HOLD`, `holdDz`, `holdTrig`, `holdInit`, `OWN_ORDER`, `ownNear`, `ownUp`, `ownFacing`, `ownTurn`,
  `ownIdx` (the same text as the studio's) and, the stories' own, `steers`, `stkCarry`, `trigOnly`, `trigFree`, `holdStick`, `HS`,
  `holdSticks`, used by `carry` (`docs/agents/shell.md`, "The sticks while carrying"). The tutorial's own `HOLD` (its hold-still task)
  is `THOLD` since v270, because the shared `HOLD` is a top-level name in every story's factory; a new story must not declare any of
  these names. Flock, robots and tutorial have their own `e5_xr.js` and `xrPoint` with the same press and gone-controller lines.
- `xrHint` and each story's own hint, and `HOST.room.gripHint`, say the sticks (shell.md); smoke measures their line fit in a page.

## The tour (`packages/lbi/main.js`) is built from sets

`packages/lbi/main.js` is generated: edit the sources in `packages/lbi/src/` and run
`node packages/lbi/src/build.mjs`, never edit the built file by hand, and commit both
(`node packages/lbi/src/build.mjs --check` tells you if they are out of step). The
set contract (API, rules, performance budget, palette, shared facts) is
`packages/lbi/src/SPEC.md`; each set has a manifest `packages/lbi/src/sets/<name>.md`.

The fourth story turns an institute presentation into a tour through ten 3D
**sets** (one scene each: the interactome, a computer taken apart, the internet
and friendships, DNA and protein shapes, ATP synthase, a crowd and a Sankey
diagram for rare diseases, the tower of scales and the team, a PET body, a
tissue section). All sets share `GL.world`, are centred on the origin and are
faded in and out by the story; the camera flies between views.

- `makeKit(THREE)` (top of the file) is the shared kit `K`: seeded random
  numbers, vector helpers, and materials (`K.points`, `K.lines`, `K.rim`,
  `K.fade` for built-in lit materials) that fade with their set and size points
  in local units (`K.U.uPx`, kept current by `updateLight`).
- Each `SETS.<key> = function (K) { ... }` returns `{ group, params, update(S, t),
  anchors, labels, cam, controls, explore(c) }`. `params` are the set's
  animation tracks (names start with `<key>_`; `<key>_a` is its fade);
  `update` must depend only on the params and the time, so seeking works.
  `anchors` are named points for labels and camera targets; `labels` are the
  set's own labels with a rule for when they show; `cam` holds named views
  `[az, el, dist, tx, ty, tz]`; `controls`/`explore` drive explore mode.
- `buildStory()` keys the params per chapter (`ramp`, `key`, `show`) and the
  camera waypoints (`cam(t, set, view, spin)`); story labels are pinned to set
  anchors. In a headset `xrPlace` turns a view into the pose and scale of
  `GL.world`, so the view's target floats in front of you.
- Explore mode has a Scenes tab (any set, with its own controls, as HTML and
  canvas twins) and a Proteins tab (search, partners and routes on the
  interactome's named proteins).
- Memory (v225): the DNA set's meshes (`geoOf`) copy the used part out of their builders' doubled capacity. No
  attribute drops its array once on the graphics card (`onUpload`): three.js r128 uploads every attribute again from
  its array after a lost WebGL context is restored (`webglcontextrestored`, index.html), and an emptied array leaves a
  zero-length buffer, so the mesh no longer draws (v225 dropped them for about 20 MB; its review round took that back).
  The shared `body.js` lets its 60,000-point
  staging arrays go once its geometry holds its copies, `tissue.js` its cells and splats before it hands the set over.

## The muscle story (`packages/nmd/main.js`) is built the same way

`packages/nmd/main.js` is generated like the tour: edit `packages/nmd/src/` and run
`node packages/nmd/src/build.mjs` (`--check` as for the tour). It uses the shared kit (`tools/engine/kit.js`)
(`tools/engine/kit.js`) and set contract (`packages/lbi/src/SPEC.md`); `packages/nmd/src/SPEC.md`
describes its three sets: `tower` (the multiplex network: 71 layers, the hero
of the story and of explore mode), `motor` (the motor unit, sarcomere and heart)
and `hpc` (the supercomputer and the stress test).

- The data is real: `packages/nmd/src/data/gen_data.mjs <folder>` reads the authors' files (not in the repository;
  `ikerdata/` in its history) and writes `packages/nmd/src/sets/data.js` (the constant `NMD_DATA`,
  documented in its header), never edited by hand. It also computes the layer
  z-scores (degree-matched random sets) and the walk's visits on the protein
  layers, and names endotypes after their most typical GO process; these are
  stand-ins until the authors send their own. Layers without links yet
  (`data: ''`) fill in when their links arrive in the data, without code
  changes. No patient or variant data, and nothing about zebrafish, may appear.
- Everything the story says in numbers comes from `NMD_DATA` (`FACTS` in
  `engine/e3_story.js`).
- Explore mode (`engine/e4_explore.js`, canvas twins in `engine/e6_panels.js`):
  tabs Diseases (pick a group: its module, endotypes, layer scores, grid by
  endotype), Genes (search, partners per layer, terms), Walk (a live random walk
  from a group's seeds or your own genes, on the layers that are on), Layers
  (knock layers out), Endotypes (pick several, across groups: links between
  them per layer) and Scenes. The panels talk to the tower through its API
  (`setState`, `walk`, `pick`, anchors `gene`, `endo`, `group`).
- *Stand inside* (view controls, or the Scenes tab in the headset) opens the
  tower around you: on screen from its middle, in a headset life size around
  where you stand (`XR.room`, `xrPlace`).
- The heart (in `motor`) is one smooth surface: a signed distance field (round
  cones and ellipsoids blended softly) polygonised by surface nets. That is too
  slow for load time, so it runs as a job in slices between frames: a set may
  return `idle(dt, ms)` (the engine calls it while the set is hidden) and
  `finish()` (build now: the harness and `sweep.mjs` call it before
  screenshots). The heart fades in once built.
- The build budget: every engine whose sets build between
  frames (the muscle, endotype, PET, microanatomy, ovary and tissue topology stories) shares one budget a frame among all
  of them (`BUILD`, `buildMs(dt)`, `buildTurn(jobs, dt)` in `engine/e2_scene.js`, the same lines in each): in a headset
  about 1 ms, on a page an eighth of the frame, 2 to 8 ms (more where frames are slow anyway, as in headless Chromium).
  The hidden sets take it by turns, one a frame (round robin, `BUILD.i`); each of the others is asked `idle(dt, 0)`,
  which builds nothing and answers whether it still has work (`true`) or not (`false`: it is passed over until it says
  `true` again). The organs' models that the microanatomy and tissue topology engines step themselves (`ORGAN3D`) are a
  job of the same budget (`ORGJOB`, `LIVJOB`), no longer on top of it. A set on show still builds on demand in its
  `update` (its own slice, as before: the heart 12 ms once it is wanted), and `finish()` at once. The ovary's organ,
  which the story shows from its first second, builds during the load instead (`early(ms)`, a slice a step behind the
  loading card), so its first seconds no longer pay 4 ms a frame for it. `idle(dt)` without `ms` keeps a set's old
  slice (the harnesses). The jobs yield finely enough for it (the ovary's surface nets after each row of cells and
  its stain every 128 pixels, `ORGAN3D`'s quads a plane at a time and its pictures every 25 triangles). How much longer the builds take in wall time on a Quest, and whether a story's set is ready when
  its chapter comes, is untested there.
- A set may also export `keepOut(p)` (the camera's position in its own frame,
  returned moved if need be) and `still(p)` (explore's sway rests there): the
  engine's `keepCamera` applies them every frame outside a headset. The
  supercomputer uses them to keep the camera out of its racks; the story's
  aisle shot stays on the aisle's centre line by design.
- In a headset no close view brings a set that exports `keepClear` (the
  motor unit; in the endotype story also the junction) nearer than 0.35 m to
  where your head was when the scene was placed (the rig's origin; since v282
  never the live head, "A free head" below): `xrPlace` caps the view's scale,
  eased, from a sample of the set's visible meshes (`xrClear` in
  `engine/e5_xr.js`, the same lines in both stories); the size your hands give
  multiplies the fitted scale, an overview's scale stays, and standing inside
  is left alone. The sample (a point per 3.5 cm of surface, in set units) is
  taken in slices of a millisecond or two from the start wherever WebXR is
  (`xrPrep`, from the frame loop), so entering the headset never stalls on
  it; since v236 most of it is taken as steps of the load, 30 ms each behind
  the loading card (`xrLoadPrep`, *Sampling the scene for the headset*: every
  object but the instanced ones, whose places the sets' updates set), so the
  first seconds on show neither pay for it nor collect its garbage. `keepClear` may be a function giving, per object, a test of where it is
  never drawn (the junction's cut-away). Sets whose positions come from their
  shaders (the tower, the network, the tree) do not export it, nor does the
  supercomputer (its aisle shot is inside it).

## The endotype story (`packages/endo/`, a story package since v186) is built the same way

`packages/endo/main.js` is generated from `packages/endo/src/` (`node packages/endo/src/build.mjs`, `--check` as for the tour):
the shared kit (`tools/engine/kit.js`), three sets (`syn`, the neuromuscular junction close up; `net`, the protein network, seeds and
walkers; `tree`, the gene x term matrix, the tree and the endotypes; each with a manifest), the muscle story's
`motor` set (the build gives it the muscle story's disease groups, all it reads of `NMD_DATA`) and engine parts
adapted from the muscle story's. `packages/endo/src/SPEC.md` is the contract.

- The data: `packages/endo/src/data/gen_data.py` (Python with EndotypY installed) reads the authors' saved run (their
  protein network, the 35 seed genes, their 12 endotypes) and the Gene Table's CMS genes, and writes
  `packages/endo/src/sets/data.js` (`ENDO_DATA`, documented in its header). The authors' files stay out of the
  repository: only these numbers are kept. The endotypes are the authors'; the steps before them (seed groups,
  the walk, neighbourhoods, the annotation, the tree) are re-run with the package's defaults on the same network
  to show the method, and the tree is drawn to agree with their endotypes. The story says so (explore's Method
  tab, the last chapter's small print). Its random walk is the package's, solved by iteration instead of a dense
  inverse (the same numbers on a test graph). A pickle can run code: the generator unpickles only the expected
  classes.
- Explore: Endotypes, Genes (the 393 module genes only), Method (the five steps) and Scenes tabs; *Stand in the
  gap* puts you in the synaptic cleft (in a headset life size around you, the cleft at chest height).
- The `net` and `tree` sets export `api()` (picking, gene names, focus); `net`'s walkers keep state between
  frames but follow paths planned from `t`, so seeking works.

## The PET story (`packages/pet/`, a story package since v186) is built the same way

`packages/pet/main.js` is generated from `packages/pet/src/` (`node packages/pet/src/build.mjs`, `--check` as for the tour): the tour's
kit and body set (unchanged), organ icons (`sets/icons.js`, `PET_ICONS`), three sets (`scan`, the PET/CT scanner, how
PET sees and the vision row, its stages joined by flowing light; `organs`, segmentation, uptake, the cohort, the
explainer and the paper's networks, drawn in the body set's frame; `liver`, an organ as a network of patches, in
explore mode only; each with a manifest) and engine parts adapted from the endotype story's. `packages/pet/src/SPEC.md` is the
contract.

- The vision row (the opening; the owner's wish: more 3D, better colours): its network is the 14
  organs as the microanatomy story's 3D models (`ORGAN3D`, `packages/micro/src/sets/organs.js`, included by the build; the bone
  marrow a model of its own there, `marrow`, kept out of that story's 29), lit, each taking on its colour and turning
  slowly, spread in depth and joined by glowing tubes with light running along them, the models built in the load
  before the scanner's set (`SETS.scan.prep`, a slice a step); prognosis is three glass tubes filling with the story's
  cyan light and medication five amber capsule pills rising from a small base (no more neon orange, red and yellow).
  Rebuild the PET story after changing `packages/micro/src/sets/organs.js` (and the microanatomy and tissue topology stories).
- The paper's networks the same way (no flat glyphs, the organs' names as labels; the same in explore mode): in the `organs` set, story and explore alike,
  every node is its organ's 3D model (the vision row's models, lit, in its colour, turning slowly, a soft glow behind;
  a hub's takes on orange-yellow), and the bars' feet, the slab's column heads and the panel's axes show small lighter
  copies (`ORGAN3D.lite`, made in `SETS.organs.prep`); about 35k triangles in two draw calls. `PET_ICONS` only draws
  the panes' pictures now (explore's Organs pane, HTML and the headset's canvas).

- The data: `packages/pet/src/data/gen_data.mjs` (Node) writes `packages/pet/src/sets/data.js` (`PET_DATA`, documented in its
  header) from the paper's tables (typed in), the two weight matrices printed in its Figure 2A, and
  `packages/pet/src/data/figures.json`: values read off its Figures 3 and 4 (each read twice independently and reconciled).
  Stand-ins, said so in the story: typical organ uptakes and a synthetic cohort with Figure 2A's partial correlations
  (for explore's matrix and scatter views). The authors' VR viewer (with a patient's scan) is not used: no patient
  data.
- `body` and `organs` share one frame and are shown together.
- The story follows the paper (the network of all scans, then from health to disease); the poster gives its title,
  the vision row and its authors. It has no one-scan network, index, survival or immunotherapy results (they did not
  match the poster; the `people` set and explore's One scan and People tabs are in the history; the explore-only `liver`
  scene stays), no matrix of all scans or scatter plot in the Network chapter (it goes straight to the network on the
  body) and no Vision chapter at the end (its credits and Explore button close Health; the row stays in the intro). The
  second chapter is "How PET sees" (FDG as the most common of the tracers; no brackets in its text), the organ labels
  are names only and the AI is "segmentation algorithms". The scanner hands its patient to the body set in one
  move (`scan_rise`): the scanner goes, the patient stands up exactly where the body set's body stands (`riseTo`, after
  `buildCamera`'s turn), its glow cools, then the tracer arrives as before. Explore mode plays the same hand-over (and back in reverse): picking Body or Organs from the Scanner (`openScene`, `X.hand`, `HAND` in
  `engine/e4_explore.js`) holds the camera 1.5 s while the scanner goes, eases it to the new scene's view as the
  patient stands up and turns (the sets unturned in explore, so `riseTo.yaw` is 0 there: `updateSets`), cools the glow
  and plays the tracer's arrival (6.5 to 15 s; Organs then fade in); the Scanner picked from Body or Organs plays it
  backwards in 6 s (the tracer drains, the image glows, lies down as the camera goes back, the room returns). Only a
  scene picked as such plays it (the Scenes pane, page or headset, and a scene from a shared room once this page has
  taken the room's state, `X.synced`): an organ, a network, a comparison or a tab picked from the Scanner shows at
  once. Picked while another plays, it starts at the moment that matches what shows (`handFrom`), so turning back
  halfway plays back from there. A flight of its own (a view) takes the camera from it; a control changed ends it. Open: the owner finds the text from the
  Network chapter on does not match the poster (the poster is needed to rewrite it; see HANDOVER.md).

## The microanatomy story (`packages/micro/main.js`) is built the same way

`packages/micro/main.js` is generated from `packages/micro/src/` (`node packages/micro/src/build.mjs`, `--check` as for the tour): the
tour's kit, body and tissue sets (unchanged), small 3D models of the 29 organs (`sets/organs.js`, `ORGAN3D`: signed
distance fields polygonised by surface nets, built between frames from the start, one organ after another, the one on
show first; drawn as meshes on the body, the atlas's plates and the network's organ ring, and as pictures in the
panes, each going in as it is drawn), three sets (`slide`, the method in the tour's visual language over the tissue
section, drawn in its frame: tiles, their features as glowing blocks, a network of neighbours with messages, the lift
into a map where alike tiles gather, and the domains; `atlas`, the slide library of glass slides, in a lit rack, the
atlas of sections as slabs in relief, the tile cloud, the volcano and the trajectories; `hier`, the network of organ
architecture and the domain contacts; each with a manifest) and engine parts adapted from the PET story's.
`packages/micro/src/SPEC.md` is the contract.

- The data: `packages/micro/src/data/gen_data.mjs <graphml>` reads Iva Buljan's network of organ architecture (the file stays
  out of the repository) and writes `packages/micro/src/sets/data.js` (`MICRO_DATA`, documented in its header) with the
  preprint's numbers (typed in) and `packages/micro/src/data/figures.json` (values read off the talk's figures). The slides,
  sections and tiles are drawn, never the GTEx images.
- `tissue` and `slide` share one frame and are shown together.
- In the Atlas chapter the atlas turns into the network (`atlas_net`, with `hier_grow` keyed at the same times, so each
  node grows as its things arrive): the sections' tiles gather into a bead per domain, the organs fly up to their nodes,
  the sections to their tissues', their beads on to the tissue types' and the domains' (by name; the mapping is in
  `sets/atlas.md`). The network takes the atlas's turn at that hand-over (`MORPH` in `buildCamera`), so they meet exactly.

## The aging ovary story (`packages/ovary/`, a story package since v186) is built the same way

`packages/ovary/main.js` ("The aging ovary", after the poster "Mapping the histological landscape of human ovarian aging" by
Parijat Chakraborty, Samir Moustafa and André Rendeiro) is generated from `packages/ovary/src/` (`node packages/ovary/src/build.mjs`,
`--check` as for the tour): the shared kit (`tools/engine/kit.js`) and body set (unchanged), the data and a shared look pasted before the sets
(`OVARY_DATA`, `sets/data.js`, and `OVARY_TREND`, the poster's lines looked up, with `OVARY_LOOK`, `sets/look.js`), three
sets (`organ`, a cut-away ovary built by surface nets between frames, small in the body's pelvis at first, whose
follicles, scars and vessels follow the poster's trend lines with age; `section`, a drawn H&E section in relief with the
four kinds and cysts, a younger and an older one, the tiles, UNI2 features, a grove of decision trees that votes, the
predictions, SegFormer's masks and the illustrative neighbor network, which tips back off the section and gathers into
five hubs by kind joined by bands (`section_lift`, `section_kinds`); `charts`, only the slides stacking into the age
histogram, the one graph, in passing: twenty towers of slides lying on the floor in a wide arc, age 20 on the
left to 70 on the right, seen from a little above (a flat one was hard to see); each with a manifest) and
engine parts adapted from the microanatomy story's.
`packages/ovary/src/SPEC.md` is the contract.

- The data: `packages/ovary/src/data/gen_data.mjs` writes `packages/ovary/src/sets/data.js` from the poster's numbers (typed in
  exactly) and what the story uses of `packages/ovary/src/data/figures.json` (values read off its figures by two readers,
  reconciled: the trend lines, the shares of donors with none, the comparison lines' slopes; the bands and axes read
  there are kept but unused). The story draws no trend, comparison or score charts (the owner's rule against 2D
  graphs; there is no Agree? chapter, no Charts scene in explore and no illustrative dots): the Age
  chapter is the cut-away ovary aging from 20 to 70 with tags giving each method's count on the poster's lines (read
  off its figures: approximate, the story says so), all r in words and the agreement donor by donor (its "the
  segmentation finds fewer" from the read slopes, said so in the small print); Methods ends with the scores as tags
  on the section's own objects. Of the donors the data holds only their ages (whole years filling the histogram's
  bars, for the Donors chapter's slides). The lines, r and p are the poster's. The network of the last chapter is the
  poster's next step, drawn as an illustration and labelled so throughout. The slides, sections and the ovary are
  drawn, never GTEx images or the poster's pictures.
- `body` and `organ` share one frame (the ovary sits in the body's pelvis before it grows out of it).
- One model out before the next comes in (two models overlapping z-fight in a headset): the section, the ovary and the donors' slides all stand at the origin, and
  two see-through models in one place flicker in a headset as their drawing order flips with the head. At each change
  of model in the story (Donors to Section, Methods to Age, Age to Next) the old one fades out over 1.2 s and the new one
  in from 1.2 s; explore's `exploreStep` holds a set's fade-in until every set going out is at 0 (one going out also
  drops by 0.6 a second, so it is gone in about half a second); and the older section of the pair comes in from the
  right and behind (`section_pair`), never across the younger one. A set writes no depth while it fades (`fadeDepth` in `engine/e2_scene.js`: each material's
  own `depthWrite` back once its set is fully in, above 0.97; the kit's own faded materials left to `setAlpha`): a faint
  model that wrote depth hid the next one where it was drawn first, and in a headset that order flips with the head.
- Labels whose text is a function (the ovary's age and count tags, `organ_counts`) are read again while they show
  (`labelText`, as in the qubits story).
- Explore: Objects (pick a kind: its numbers as text, picked out on the section and in the ovary; pointing at an object
  on the section picks it), Age (a slider from 20 to 70 driving the ovary, with its count tags, and the section; the
  counts on the poster's trend lines at that age), Methods (tiles and the forest's vote, or the masks, and their scores)
  and Scenes (Ovary; Section, with the network By kind). No charts anywhere in explore (an old link with
  `scene=charts` is ignored).
- **American spelling in this story too** (aging, color, gray, center, hematoxylin, neighbor), as the qubits story;
  English only.

## The qubits story (`packages/qubits/`, a story package since v186) is built the same way

`packages/qubits/main.js` is generated from `packages/qubits/src/` (`node packages/qubits/src/build.mjs`, `--check` as for the tour): the
tour's kit, three shared parts pasted before the sets (`QMATH`, the maths, `sets/qmath.js`, checked by
`node packages/qubits/src/test-qmath.mjs`; `QUBITS_DATA`, the real run's numbers typed in from Joel Hancock's brief,
`sets/data.js`; `QLOOK`, the story's lit instanced tubes, rings, balls and halos, `sets/look.js`), three sets (`pairs`,
the grid of pairs, the network as a map with two walkers and its valleys, the chip and the eight neighborhoods;
`cube`, the cuts, the coarse operator A_c on a cube, the Pauli strings as small cubes, added up, and the toolbox;
`chart`, the real run's residual by depth and the six-gate circuit; each with a manifest) and engine parts adapted
from the microanatomy story's. `packages/qubits/src/SPEC.md` is the contract.

- Example networks throughout (Joel Hancock's wish): no STRING data and no gene names; every number about them is
  computed live by `QMATH` (the cut, A_c, the Pauli weights, the algebras so(2L) and so(2L + 1), the residual, the
  Trotter angles). The real run's numbers appear only where the text says "in the real network". No data term D and no
  Walsh-Hadamard step (out of scope); the valleys of the walkers' map are labelled illustrative. The cut stands in
  for the authors' beam search (the story says so).
- A set label's `text` may be a function returning `[bold, rest]` (the gallery's weights, the grid's count, the gate
  angles): the engine reads it again while it shows and redraws it when it changes (`labelText`: the HTML label and
  the headset's sprite).
- Step params (never eased): `cube_net`, `cube_cut`, `cube_algebra`, `cube_focus`, `chart_src`, `pairs_code`. The
  cube builds its default network at load and the others when first asked for in explore (a short pause).
- Stored layouts (v225): the two force layouts the load makes (`pairs`' map, the cube's default network; about 90 ms
  cold on a laptop) are worked out by `build.mjs` with the same calls and pasted before the sets as `QLAY_STORED`
  (base64 Float32, keyed by `QMATH.layoutKey`: the network's links, the options and the starting places, fractions to
  6 places). `QMATH.layout()` uses a stored one only while its key matches, else works it out live as before, so a
  change to those calls (or to the networks) costs time, never a wrong picture; the cut, A_c and every number shown
  are still computed live. Checked identical in Chromium 158 (stored against `layoutG` run in the page).
- **American spelling in this story** (color, gray, neighborhood, normalized, center; the aging ovary story too), as the brief asks: keep
  it in `packages/qubits/src/` and its card; the rest of the app stays British.

## The mutation machine (`packages/mutation/`, a story package since v186) is built the same way

`packages/mutation/main.js` ("The mutation machine", after the poster "Converting Mutation into a Machinery: DNA Substitution
Models as Quantum Circuits" by Enes Berk Sakalli and Arndt von Haeseler, a draft) is generated from `packages/mutation/src/`
(`node packages/mutation/src/build.mjs`, `--check` as for the tour): the shared kit (`tools/engine/kit.js`), three shared parts pasted before the sets
(`MMATH`, the maths, `sets/mmath.js`, checked by `node packages/mutation/src/test-mmath.mjs`; `MUT_DATA`, the poster's numbers
typed in, `sets/data.js`; `MLOOK`, the qubits story's lit instanced tubes, rings, balls, boxes and halos plus letter
tiles, arrowheads, qubit spheres and gears, `sets/look.js`), four sets (`letters`, the DNA helix, the ancestor's eight
letters and two copies with swaps, a letter's two qubits and their read-outs piling up; `tree`, the family tree in 3D,
one machine (a gear) per branch and the poster's species tree; `rule`, a rule of change as balls and arrows, the pyramid
of mixes and the path through it, the compiler, the machine for one branch and its circuit; `stem`, an RNA stem, a pair
breaking, the coupling, the count of combinations and the fields of rebuilt ancestors, drawn in `tree`'s frame; each
with a manifest) and engine parts adapted from the qubits story's. `packages/mutation/src/SPEC.md` is the contract.

- Example numbers throughout, as in the authors' own test (the author: fine for a test of the method; a real result
  would estimate them from real sequences). Every number about the examples is computed live by `MMATH`: three
  substitution models (GTR as the story's, JC69 and K80) and P(t) = e^(Qt), the path through the pyramid, the qubits'
  arrows and read-outs, the circuit's angles and its simple steps (checked by a state-vector run), the family tree with
  every swap simulated, the pair models and the ancestor rebuilt by Felsenstein's pruning. The poster's numbers
  (`MUT_DATA`: Figure 1's sequences, Figure 5's stems, the shares of 2,000 rebuilt ancestors with all six pairs intact,
  10 %, 43 % and 20 %) appear only where the text says "in the authors' test".
- The poster does not give its coupled circuit in detail, so the live example's coupling is **our stand-in**: each
  branch's turn, then a step that weights every matching pair w times (`MMATH.Pcoupled`), labelled so wherever it shows
  (MM6 in `docs/questions-for-authors.md`).
- The author's answers are the story's. The turn: the circuit copies the parent's letter onto the child,
  then turns the child by single-qubit rotations plus two-qubit steps that make the turn depend on the parent's letter;
  how far each step turns depends only on the branch length, and the steps are the same on every branch. The wording of
  the result: a broken pair in the true ancestor is normal (only about a quarter of ancestors have all six pairs
  matched); the coupled circuit favours matching pairs too strongly (43 % against the exact calculation's 20 %): its
  ancestors look believable, but its percentages are not true chances. Never say the circuit is "better" or "more
  accurate".
- The family tree is properly 3D (the owner's wish): it grows up out of its root, its eight tips evenly round the
  vertical, and heights are change (a branch rises by its length), so you walk round it and look up into it. In a
  headset the story eases into the tree set's `stand` view while the family tree is the scene (chapter 2 and the
  machines of chapter 5; `standView` in `engine/e3_story.js`, by story time, so everyone at a station sees the same
  size): the tree stands about 1.5 m tall in front of you, its root low and its crown above your eyes, and nothing of it
  comes within 0.35 m of your eyes; the species tree stays at table size. Explore offers it as Look: Stand in it; `up`
  looks up from below the root on a screen only (the headset's Tree pane leaves it out: it would tip the tree over).
- A set label's `text` may be a function (the branches' lengths, the branch picked, the dial's branch length): the
  engine reads it again while it shows (`labelText`, as in the qubits story). Step params (never eased) are listed in
  each manifest and in `STEP` (`engine/e4_explore.js`).
- Explore: Letters (a letter or a mix in two qubits, read out 1 or 100 more), Rule (three rules, the start and parent
  letters, the branch length; the path, the machine, its circuit and simple steps), Tree (five trees, how fast letters
  change, a branch picked by click or ray, the machines running, the views), Stem (the authors' test or this example
  live, the pair favour w from 1 to 30, a method lit, rebuild again) and Scenes.
- **British spelling** (colour, favour, tumour, centre, grey), English only. T stands for RNA's U, as on the poster. No
  patient data (the test is synthetic); the poster's pictures are never shown, its figures are redrawn in 3D.

## The shape of tissue (`packages/topo/main.js`) is built the same way

`packages/topo/main.js` ("The shape of tissue", after the poster "topocyte: scale-resolved topological phenotyping of tissue
architecture across spatial modalities" by Simon Schindler, André Rendeiro and Jörg Menche) is generated from
`packages/topo/src/` (`node packages/topo/src/build.mjs`, `--check` as for the tour): the shared kit (`tools/engine/kit.js`), three shared parts pasted before
the sets (`TOPO_DATA`, the authors' numbers, `sets/data.js`, generated; `TDATA`, its decoders and look-ups,
`sets/tdata.js`, checked with the data by `node packages/topo/src/test-data.mjs`; `TLOOK`, the mutation story's lit tubes,
rings, balls and halos plus glass discs, glass triangles, ribbons, glass slides and cells drawn in H&E or as beads,
`sets/look.js`), the tour's `body` set and the microanatomy story's organ models (`ORGAN3D`, only its liver; both
unchanged), four sets (`slide`, the healthy tile round the poster's patch and the new slide's window drawn in H&E from
their cells, sketches of other modalities, the fixed scales other tools read and the whole slide's overview; `map`, in
`slide`'s frame: one cell's neighbourhood, its own network, bars and score, then every cell scored as a relief, the
two groups and their cell types, and sketches of the next steps; `tower`, the poster's patch: balls growing round 110
cells, the network with triangles, pieces joining and loops opening and closing, the tower of scales and its barcode;
`cohort`, the 123 slides as a rack of glass slides with their curves, the main shapes, the space of scores, the
classifier's wall, the held-out stacks and the weight for every radius on a column of radii; each with a manifest) and
engine parts adapted from the mutation story's. `packages/topo/src/SPEC.md` is the contract.

- The instance pools send only what changed: `upload` in
  `packages/topo/src/sets/look.js` (and the same function in `packages/qubits/src/sets/look.js` and `packages/mutation/src/sets/look.js`; the
  soil story draws with this look's pools) compares a pool's used range, as 32-bit words, with a copy of what last went
  and sends the stretch from the first change to the last (a range set and not yet sent is merged in, since three.js
  sets its count back to -1 once it has gone), nothing when it is the same: a story paused or at rest uploads nothing,
  one moving sends what moves. The soil field's posts are written only when the netting moves.

- **Every number is topocyte's** (the owner: "use the topocyte code for all calculations").
  `packages/topo/src/data/gen_data.py` runs the authors' package topocyte and the poster's own figure scripts on the authors'
  GTEx liver cohort (123 slides, 66 healthy and 57 with cirrhosis, 30.8 million cells found by HistoPLUS, CC BY 4.0)
  and writes `packages/topo/src/sets/data.js` (`TOPO_DATA`, documented in its header): the slides' curves, scores, classifiers
  and held-out results for pieces and loops, the shares of the gap by radius, the poster's patch with its complex,
  bars, joins and loops, a healthy tile round it and the new slide's window (6,716 cells, each with its own score and
  bars). topocyte is GPL-3: it is only run offline, and none of its code is copied into the app. The authors' files,
  the cohort table, slide ids and any GTEx image stay out of the repository: only derived numbers go in, and slides are
  numbered, never named. `TDATA` only decodes and looks things up (what is alive at a radius by its stored radius, the
  stored bars alive there, sums of stored shares, the poster's colours): **the app computes nothing scientific**, so
  never recompute persistence, a functional PCA, a classifier or a score in it.
- The data reproduces every number of the poster (`test-data.mjs` checks them): 66 and 57 slides; the first two main
  shapes hold 72 % and 20 % of the variation in loops; the held-out test gets 62 of 66 healthy and 47 of 57 cirrhotic
  slides right (4 and 10 wrong, accuracy 0.886); loops of 5 to 10 µm add 2.73 and of 10 to 15 µm 4.65 to a gap of 7.04
  (odds × 1,138); the patch has 82 pieces at the poster's first snapshot (4.08 µm); the new slide splits into 1,000
  and 5,716 cells at 100 µm.
- The local radius is 50 µm (the author's choice); the poster's split at 100 µm appears only in small print and as
  explore's map at 100 µm (only the colours and groups change). Cell v's score is the data's (6.97; the poster prints
  26.57: T5 in `docs/questions-for-authors.md`, open).
- The cell types are the cell classifier's labels (HistoPLUS), not a pathologist's: "Cancer cell" is kept (the author's
  wish), and the story says once what the labels are. The genes and proteins of the last chapter are sketches of the
  workflow, labelled so, not data.
- The tissue is drawn from the cells' positions and types, never from an image. The relief of scored cells takes its
  heights from the stored scores round each cell, smoothed for drawing only; its colours are each cell's own score.
- In a headset the tower of scales stands about 1.5 m tall in front of you while it is the scene (chapters 3 and 4;
  `standView` in `engine/e3_story.js`, by story time, so everyone at a station sees the same size; nothing of it comes
  within 0.35 m of your eyes), as the mutation story's family tree does. Explore offers it as Look: Stand at it; `up`
  looks up through it on a screen only.
- The radii ease on the poster's log ruler (the tower set's `log`). A set label's `text` may be a function
  (`labelText`); step params (never eased) are listed in each manifest and in `STEP` (`engine/e4_explore.js`).
- Explore: Patch (the radius from 1.5 to 60 µm with the poster's four stops, the balls, the tower or the barcode,
  pieces or loops lit, the counts there), Cohort (pieces or loops; the rack, the scores or the held-out stacks; a slide
  picked by click or ray, its scores and held-out result), Scales (a window of radii of your own, 0 to 100 µm or "and
  above" in 0.5 µm steps: its share of the gap and its odds factor), Cells (one cell, every cell, the two groups or the
  sketches, at 50 or 100 µm; a cell picked by click or ray: its neighbourhood, its own network at a radius, its bars
  and score) and Scenes (Liver, Section, Patch, Cohort, Map).
- **British spelling** (colour, centre, grey, haematoxylin, neighbourhood, tumour), English only. No patient data, no
  donor details, no GTEx ids or images, and never the poster's pictures.

## The soil story (`packages/soil/`, a story package since v186) is built the same way

(v225) Soil shows only the tour's globe (`web_net` 0 throughout): `SETS.web.netMax = 1000` in its `e2_scene.js` grows the
web set's internet tree small (the tour's 17,000 nodes otherwise); the globe has random streams of its own, the same
either way.

`packages/soil/main.js` ("Holding on to nitrogen", after the slides "Exploring the Effects of Biological Nitrification
Inhibition on the Rhizosphere Microbiome of a BNI-enabled Winter Wheat" by Marina Montserrat Díez, Tadashi Yoshihashi,
Guntur Subbarao Ventaka, Eleftheria Bachtsevani, Dimitrios Karpouzas, Christina Hazard, Melina Kerou and Christa Schleper,
and their field trial's data; made for the Global Peter Drucker Forum in Vienna, a lay, business audience) is generated
from `packages/soil/src/` (`node packages/soil/src/build.mjs`, `--check` as for the tour): the shared kit (`tools/engine/kit.js`), three shared parts pasted
before the sets (`SOIL_DATA`, the trial's numbers, `sets/data.js`, generated; `SDATA`, its decoders and look-ups,
`sets/sdata.js`, checked with the data and the story's key numbers by `node packages/soil/src/test-data.mjs`; `SLOOK`, the
story's palette and colour rules, `sets/look.js`), the tissue topology story's look (`TLOOK`) and the tour's `web` set
(only its globe), both unchanged, three sets (`soil`, the cut-away block of soil with its wheat: fertiliser, the
nitrogen's flows, a magnified pore with the relay's microbes, the BNI halo round the roots, the wild grass and the piece
of chromosome, one marked atom; `field`, the trial's 24 plots under netting over five dates, the leaves by their
chlorophyll, nitrate under the plots, jars breathing N2O, the 119 cores stacking into the design and a module lighting
its plots; `net`, in `field`'s frame: the cloud of 20,000 kinds of microbe, the nitrifiers, the co-occurrence network
pulled out of its core, the shuffle, the modules and the halves' own networks side by side; each with a manifest) and
engine parts adapted from the tissue topology story's (with the hop from Vienna to Japan on the globe, `makeHop` in
`engine/e2_scene.js`). `packages/soil/src/SPEC.md` is the contract, with the owner's decisions.

- **The data**: `packages/soil/src/data/gen_data.py` (Python with numpy, pandas, scipy and networkx,
  `packages/soil/src/data/requirements.txt`; about five minutes) reads the authors' three CSVs (the 16S read counts of 100,116
  kinds in 119 samples, their taxonomy, the field metadata) from a folder given on the command line, builds the
  co-occurrence network and writes `packages/soil/src/sets/data.js` (`SOIL_DATA`, about 425 KB, documented in its header), with
  what the story uses of `packages/soil/src/data/figures.json` (the slides' charts read off by two readers and reconciled by
  `packages/soil/src/data/reconcile.py`; the readers' files are not kept). The authors' files are not in the repository: only
  derived numbers go in, and `sets/data.js` is never edited by hand. `SDATA` only decodes and looks things up: the app
  computes nothing scientific. Permission: the authors, through the owner, with the rule that anything
  unknown is shown as illustrative and said so (`docs/data-and-permissions.md`).
- **Real, read off, illustrative** (each said so where it shows). Real: every field measure per plot and date, the
  groups' means and tests, the phyla, the nitrifier guilds, the cloud's kinds and the network, built for this story with
  a standard method (centred log-ratios, Spearman's rho of at least 0.6, false discovery rate under 5 %, Louvain modules;
  "about five big groups", since the count depends on the run): correlation, not interaction, and not the authors'
  analysis. Read off the slides (approximate): day 70's chlorophyll, the N2O incubation curves, the qPCR counts.
  Illustrative: the soil block and its flows (only the slides' "less than half reaches the plant" is theirs), the relay
  in the pore, the halo, the chromosome, the field's plot layout (the real map is not known: four blocks of six in a
  seeded order), the wheat's look at each date (only its leaf colour is data), the hop's end (JIRCAS's home in Tsukuba:
  the site is not given) and explore's Nitrogen sketch ("a sketch, not data").
- **The hedges** (the data's verdict, `packages/soil/src/README.md`): in the slides' measurements the BNI wheat stays greener
  and leaks less nitrate and N2O; the soil's microbes and their network follow the fertiliser and the field's plots, not
  the wheat line (2 of 3,384 common kinds differ by line; the two lines' own networks, 38,653 and 30,276 links, differ
  less than some random halves do, 158 to 27,758 apart); rising together is not working together; strong indications,
  not yet proof. Never say the wheat "changes the microbiome" or "rewires the network", never call a hub a keystone or a
  link an interaction, and never say the line changes nothing (a test that finds no difference does not show there is
  none). The two N2O measurements disagree (the metadata's "potential" N2O in fertilised soil over the season, 0.81
  against 0.98, p = 0.58, against up to about 3-fold less in the slides' jars): an open question, said in chapter 5's
  small print and explore's Field pane. The other open points are `SOIL_DATA.open` and S1 to S9 in
  `docs/questions-for-authors.md`.
- Kinds of microbe are numbered by abundance, never named by their ids; no sequences, no ASV ids, no pictures or photos
  from the slides (everything is redrawn in 3D), no e-mail addresses. The two kinds that differ by line (a Denitratisoma
  and a Kitasatospora) are named only in explore's small print, never as an effect of the wheat.
- Eight chapters, 11:03 as narrated: Half the sack, The relay, A wheat fights
  back, The field trial (the globe and the hop, then the field), Greener, fewer leaks, A crowd of 100,000, Who rises
  together, What we know. Every number the text shows comes from `SOIL_DATA` (`FACTS` in `engine/e3_story.js`). In a
  headset no set stands life size (`field_life` was optional and is not built). A set label's `text` may be a function
  (`labelText`); step params (never eased) are listed in each manifest and in `STEP` (`engine/e4_explore.js`).
- Explore: Field (a date, a measure: chlorophyll, ammonium, nitrate, N2O or pH, a wheat line and a regime, the views;
  a group of plots picked by click or ray, with tags; N2O brings the jars), Nitrogen (the soil block's sketch with
  three switches: fertiliser, the BNI wheat, DCD), Microbes (the cloud by phylum or the nitrifiers, their shares by
  regime and line, a kind picked by click or ray), Network (a module and the plots where it thrives, the threshold from
  0.6 to 0.8 with the counts at 0.5 and 0.55 in words, Shuffle, Split by wheat line, fertiliser or at random) and
  Scenes (Soil, Globe, Field, Microbes). Since step 13 (v309) the four tabs are described once (`PANES` in
  `engine/e4_explore.js`; three custom rows: the group picked and the kind picked, each with its None button, and the
  guilds' shares) and the state too (`XDEF`: `mod`, `rho`, `shuf`, `kind`, `plot`; no `COLLAB_V`, so no `v` in the state,
  as before; `src/shape.json`; a room's state is now applied in that order, where soil's own took the threshold first,
  and its threshold compared as it arrives, not rounded first: each setter changes only its own field and `setRho`
  rounds, so the state after is the same and only the order of sound effects within one apply differs); its Scenes tab stays the shared `renderScenes`/`drawScenesPane` (its own `drawTabPane`
  picks), the network's numbers follow the threshold slider in place (`live: 'network'`, `syncNums`), and `sigMainXS()`
  adds `XR.on`.
- To rebuild the data (only with the authors' files, which are not in the repository):
  `python -I packages/soil/src/data/gen_data.py <folder with Soil_ASVs.csv, ASV_Identifiers.csv, Field_Metadata.csv>`, then
  `node packages/soil/src/test-data.mjs` and `node packages/soil/src/build.mjs`; the slides' readings again only through
  `packages/soil/src/data/reconcile.py`.
- **British spelling** (colour, fertiliser, centre, grey, neighbourhood), English only; plain words for a business
  audience, the technical layer in small print.

## The CDK5 story (`packages/cdk5/`, a story package since v189) is built the same way

`packages/cdk5/main.js` ("The switch that sticks", the kinase CDK5 and brain diseases) was written by Christiane Hütter
(the Menche lab) on a fork of the app at v135 (as `tools/cdk5/` and `stories/cdk5.js`; the owner, 18 November 2026:
"take all data and scene descriptions and data representations from the github", of its two VR projects the analytics
one only, networks only) and came into the app as a package at v189, on the Experiments set of cards (`list:
"experiments"` in `story.json`: nobody has tried it on a headset yet; one field moves it to the main set). It is
generated from `packages/cdk5/src/` (`node packages/cdk5/src/build.mjs`, `--check` as for the tour; then
`node tools/packages/scan.mjs`): the shared kit (`tools/engine/kit.js`), `CDK5_DATA` (`sets/data.js`, generated, copied
from the fork unchanged), its decoders `CDATA` (`sets/cdata.js`, checked by `node packages/cdk5/src/test-data.mjs`), the
story's palette `CLOOK` (`sets/look.js`), the tissue topology story's look (`TLOOK`, `packages/topo/src/sets/look.js`,
unchanged), two sets (`net`: 16,376 points flowing between the authors' six arrangements, each scene's links, CDK5's
halo, its partners, its cousins, a pathway or a disease term lit, its 30 nearest in the landscape, the process knots,
and a veil that clears the view to the map's centre; `core`: each scene's centre proteins as lit balls and tubes with
names; each with a manifest) and the engine: the shared parts (`tools/engine/`) and the story's own (`src/README.md`
lists them). `packages/cdk5/src/SPEC.md` is the builder's brief (its rework; the superseded v189 brief, word for word, is `docs/history/specs/cdk5-superseded.md`).

- Brought onto today's engine (v189) by a three-way merge of its engine files (the fork's soil engine, the fork's CDK5
  engine, today's `packages/soil/src/engine/`): the story's own lines kept, every other line a `//#use` of the shared
  parts. Its own beyond the soil story's: `key` (authored seconds times `K_T`, 0.9), `DEF_MORE`, `LIN` and `MORPH`
  empty; its placing (since v287 the engine's `xrPlace` and `xrStandIn`; the story states `xrSize`, its map's law,
  `xrHitR`, the map's reach by `XR_BOUND`, `xrStand` and `XR_IN`; no limit near the head; until v287 its own `xrPlace`
  1.3 m away and a cap keeping the map 0.35 m from the eyes); the tip, the pick and the nearest view in the net's frame (explore's scenes are not sets: `X.scene` is one
  of `CDATA.SCENES`), since S2 the shared `xrTip`, `xrBallHit` and `xrMinD` reading `XR_PICK_SET` and `XR_MIN_SET`
  (`'net'`) and `XR_MIN_SKIP` (`'inside'`); `frame` (the shared one with explore's views from `sceneCam()` in the net set, and `XR.scene`,
  `XR.inW`, `XR.inV` set each frame); its footer's signature and Whole scene (Stand inside), since S5 the shared `sigFoot` and
  `drawFootX` reading its `sigFootX()` and `xrWhole()`. Its `collab.state()` carries `v:
  COLLAB_V` (2 since v191: the three new scenes and pathways 2 and 3), which `apply()` checks (`tools/packages/SPEC.md`, "Shared rooms"). The story's text,
  `NARRATION_SYNC` and `NARRATION_ENDS` were the fork's until v191's new script (`node tools/voice/narrate.mjs cdk5`).
- The data: `python3 -I packages/cdk5/src/data/gen_data.py <folder of the CDK5_data clone> --go <folder with
  goa_human.gaf.gz and go-basic.obo>` reads the repository's `CDK5_analytics` VR project, whose layouts, colours and
  links it decodes exactly from the textures (`layouts/` and `layoutsl/` the high and low bytes of each coordinate;
  `layoutsRGB/` a node's RGBA; `links/00-BIOPROC.bmp` each link as two pixels, a node's pixel in the 128-wide node
  textures, R + 128 G; `linksRGB/` a link's RGBA), its interactome (`input/ppi_elist.txt`) and gene symbols, the two
  Reactome pathway exports and its Disease Ontology tables (pickles of dicts, lists and strings only, read by an
  unpickler that refuses every class). The clone stays out of the repository. The notebook's two feature pickles (GO
  processes and diseases by gene) are on the lab's Drive, not in the repository: the layouts they gave are in the
  textures. Never lay the authors' layouts out again in the app. Since v191 also three scenes of `CDK5_minimal_new`
  and two more Reactome exports; the process knots are kept from the data file before (`--keep-clouds`), as their GO
  release (2026-07-26) is no longer to be had.
- What is ours, said so: the close-ups at the centre (the authors' centre proteins at their relative places, scaled up to
  radius `CDATA.CENTRE_R`), the tags, the over-representation of disease terms among CDK5's partners and its 30 nearest
  proteins in the landscape (hypergeometric within the 6,538 proteins with a disease, Benjamini-Hochberg; "in this
  map"), and the process knots on the map of processes (19 November 2026, the owner: "annotate the protein clouds in the
  very first layout"): named from a current GO release, since the authors' GO matrix is not in their repository; today's
  GO finds no single process in the map's big dense clouds, so 14 small knots where one process gathers are labelled
  instead, and the story says so. The authors' one drawn link, CDK5 - calpain (calpain acts on p35, not on CDK5), is
  said so.
- Reworked at v191 (the owner, 23 November 2026; `packages/cdk5/src/SPEC.md`, "The rework"): the colleague's scene
  document's ten scenes and a close (`title`, `activators`, `partners`, `ntrk2`, `sema`, `npas4`, `calpain`, `reach`,
  `alzheimer`, `landscape`, `learn`), a new script recorded word for word (8:27; each spoken line a `data-say`, a line
  with no key point of its own an empty `vo` mark), presentation-like (a heading and at most two points at once, names
  and structures as the voice says them). Three scenes from the second VR project, `CDK5_minimal_new` (the 205-partner
  star, Semaphorin interactions, NPAS4), decoded by the generator (the 311 proteins told apart by their links; six pairs
  with identical links may be swapped, said on the About tab). PDB structures at the centre (`src/models.json`, built by
  `tools/mol/build.py` into `packages/cdk5/models/`, about 2 MB, fetched once the close-up shows, a ball until then; both
  deleted on 7 December 2026):
  CDK5 with p35's gripping part (1H4L, docking), calpain-1's core (1ZCM), BDNF (1BND), NTRK2's domain d5 (1HCF),
  SEMA4D and PLXNB1 (3OL2), mouse NPAS4 (7XI3), a Tau filament (5O3L); p39 a ball (replaced on 30 November 2026,
  below). Every number from `CDATA` (`FACTS`).
  In a headset the first chapter stands you inside the map (`XR.inW` by `standW`, `ST.stand`, in chapter 0 only: the
  map's middle at your eyes, 1.25 m a unit, about 3 m across round you), then it floats 1.2 m in front of you like every
  scene, at 0.5 m a unit in the story; explore's closer views make it bigger by (d0/d)^0.6, a sixth to 6 times, with no
  limit near your head since v287 (the owner, 5 December 2026: about 4 to 5.5 m across at the closest zoom, where it was
  held at about 2 m); Stand inside eases it round you (its frame keeps the weight, on a page too: `collabView` reads it). The ease starts from the unlimited size (the story's own cap went in v287), so from a close zoom the map is about 3.8 times larger on the first frame on the way in, and the same size round you once inside: a consequence the owner did not name (told to them, 5 December 2026); the release note says it holds from any zoom.
- Every protein as balls (30 November 2026, the owner: "use the balls from the crowd sample to add all the proteins,
  replacing all the proteins so far and adding new ones for each of the subnetworks", "do them all in fine, cut the
  uncertainties"; `src/SPEC.md` "A structure for every node of the small subnetworks", manifest `sets/core.md` "The
  proteins as balls"): all 325 proteins (the centre, the four subnetworks, the 205 partners of the star, which the net
  now hands to the core) as balls of about 5 residues each (`sets/balls.js`, `CDK5_BALLS`, from
  `data/gen_balls.py`: AlphaFold DB v6 with pLDDT below 70 and runs under 10 residues cut, 38 % of the residues; CDK5
  with p25 from 1H4L, SEMA4D with PLXNB1 from 3OL2, Tau's filament from 5O3L; 4 proteins left a single plain ball;
  26,673 balls). One draw for all of them (`sets/pballs.js`, `PBALLS`: sphere impostors with their true depth, a deliberate fork of ppicell's
  `BALLS.mat`, whose `balls.js` the build takes (`'ppicell/balls'` in its list of sets) for `BALLS.half`; each
  protein's place, scale, colour and fade in a small float texture, dithered fades, no CPU walk of the balls). Each
  protein at its node, in its node's colour in the authors' scene (the centre's ten in their models' colours). One
  scale a scene, measured at load (the largest at which no two neighbours' bodies overlap; 3.2e-4 to 6.9e-4 scene units
  an angstrom in the dense scenes, capped at 1.8e-3 in the activators' and calpain's); the About pane says so, credits
  AlphaFold (CC BY 4.0) and says what was cut. The nine `.mol` models are no longer read; the files and `src/models.json`
  were deleted on 7 December 2026 (the owner's word), `tools/mol` stays. Untested in a headset: frame time (the star shows
  14,104 balls), point sizes, the dithered fades.
- Explore: Scenes (the nine, with switches per scene, Stand inside), Proteins (search, partners, terms, pathways,
  its shape; a picked protein's balls show at its point in a scene without it), Diseases (88 terms, CDK5's own first)
  and About. Shared state `{ v, tab, scene, ctl, prot, term, path }` (never the
  search text, the camera or standing inside). Links: `src/README.md`; the smoke test's `cdk5` step checks five of them.
- Picking's cost (28 November 2026, the owner's Quest run: 18 ms of script a frame in explore, about 45 fps): `net`'s
  `pick` keeps every protein's place, growth and progress in a cache refilled only when what `placeAt` reads changes
  (`cur.a`, `cur.f`, `cur.land`, `cur.grow`), not every frame (`PK.now++` in `update` refilled all 16,376 places for
  every controller ray in a headset), and `placeAt` uses `Math.sqrt`, not `Math.hypot`. The core test reads each
  protein's own progress (it read the last placed protein's). Same picks, measured: headless pretend headset with
  moving controllers, `pickWith` 8.6 to 0.3 ms a frame; a scene's glide still refills every frame.
- Rules kept from the v189 brief (the rest of it is in `docs/history/specs/cdk5-superseded.md`; the rework overrides it where
  they differ): every number the story shows is read from `CDATA` at load, never typed (the list is there under "The data").
  The layouts' places mean "similar processes" or "similar diseases" only roughly (UMAP): distances on them are not
  measurements. Real (the authors'): the interactome, every layout, every colour, every scene's links, the pathways' members,
  the proteins' Disease Ontology associations; ours: the over-representation counts, the close-ups' balls, tubes and names, the
  tags; the one drawn link, CDK5 - calpain of scene 3, is not an interaction in the interactome: say so. In the `inside` view the
  camera is at the origin and points must not pop near the camera (fade those within 0.15 of it). Names: every centre protein its
  gene symbol, the key ones with a short role, and not all at once on a phone (`core_names` 1 all, 0.5 the key ones only).
- Miniatures `cdk5.net` (its station icon, `icon` in `story.json`) and `cdk5.core` (`packages/cdk5/src/minis.js`, kit
  b), both props of the design room (their cards from `packages/cdk5/src/props.json`).
- British spelling, English only. The open questions are C1 to C10 in `docs/questions-for-authors.md`; its permission row
  in `docs/data-and-permissions.md` is marked TO FILL.

## The pass story (`packages/pass/main.js`) is built the same way

`packages/pass/main.js` ("Pass it on", in German "Weitersagen!", the institute's outreach story for about 12 and up) is
generated from `packages/pass/src/` (`node packages/pass/src/build.mjs`, `--check` as for the tour; `node packages/pass/src/test-sets.mjs`
checks the sets without a browser): the shared kit (`tools/engine/kit.js`), the airports story's globe and the cell map story's cell, three sets
and engine parts adapted from the qubits story's (the life-size parts from the flock's). `packages/pass/src/SPEC.md` is the
contract.

- **The globe and the cell are the originals, unchanged.** The build takes `packages/airports/src/sets/model.js` and
  `packages/spatial/src/sets/model.js` whole (`ORIGINALS` in `build.mjs`), each inside a function of its own
  (`PASS_AIRPORTS`, `PASS_SPATIAL`), and the `globe` and `cell` sets wrap them: their own `buildScene`, data, shaders
  and look, driven from params as their stories drive them. One source of truth: **rebuild the pass story after any
  change to either original** (`--check` says when it is out of date; a marker that moved stops the build with its
  name). Never change those two stories for this one's sake.
- **Two languages.** Every word of this story is in English and German: `STR` (`[English, German]` by key, read
  through `T(key, ...values)`) in `engine/e2_text.js` for the panel, the headset's panels, the story's labels and the
  explore panes, and each set's own `setLang` for its labels and controls (a getter). A switch (EN | DE) sits on the
  story panel and above the explore tabs, page and headset (`setLang`, which redraws everything at once). The
  language is per device: German when `navigator.language` is, kept in `localStorage` (`passLang`), `#pass&lang=de`
  or `&lang=en` in a link; never in `collab.state()`. The shell's own words (top bar, Stories screen, menu) stay
  English. British English, and plain, natural German for a 12-year-old ("du"), not word for word; the cell's
  protein names (their roles are in German, `ROLE_DE`) and most city names stay as in their stories (open, see `docs/questions-for-authors.md`).
  Add a string in both languages, or the smoke test fails.
- **The narration in two languages.** One recording per language, on one timeline (`NARRATION_SYNC`, `NARRATION_ENDS`
  the later of the two): `packages/pass/audio/narration.mp3` (English, Kokoro's `af_heart`) and `packages/pass/audio/narration-de.mp3`
  (German, Piper's Thorsten voice), both made by `node tools/voice/narrate.mjs pass` from the text in each language
  (each stretch as long as the longer of the two lines needs). The story plays the language on show (`AUDIO` and
  `audioLang` in `engine/e7_app.js`, from `setLang`): switched, page or headset, the other file is loaded in place
  through `HOST.audio.narration` (the shell keeps one file at a time; while Web Audio decodes it the `<audio>` element
  plays it), the clock, playing and the slideshow kept (checked in headless Chromium; untested on a headset). A missing file leaves that language silent. In a shared room each device plays
  its own language on the station's clock (the language stays out of `collab.state()`). After the text changes in
  either language, run `narrate.mjs pass` again and check both (`node tools/voice/check.mjs pass` and `--lang de`);
  the German pronunciations are in `tools/voice/say.json`'s `de` section. How the German voice sounds is unheard here.
- **Life size and tabletop in one story.** The fish are life size as the flock is (1 unit is 1 m, eyes at 1.6 m): on a
  screen a wide lens (the `lens` track, 58 degrees among the fish, 32 for the globe and the cell) and the flock's
  `followView`; in a headset the fish set hangs in a holder (`GL.life`, `placeLife`) that undoes the pose `xrPlace`
  gives `GL.world` for the globe and the cell, so the school stays round you while the other two float in front of
  you. In passthrough the sea is hidden (`fish_water` 0, per device) and the school swims in your room at a third of
  life size, shrunk round your eyes so it stays at eye level (round the floor it swam a metre below them: "too low" on
  the Quest). The rise to the globe shrinks the sea on a screen (`fish_scale`) and only fades it in a headset (the
  viewer never moves). Among the fish the ray hits the sea (`kind: 'sea'`): in explore mode the trigger is the shark,
  and the grip moves the school (`XR.lifeOff`, the holder's offset in the rig's frame, eased; `carrySea` in
  `engine/e5_xr.js`): it follows the hand's move, one hand at a time, within 2 m up or down and 6 m to the side. Outside
  a room it is per device (`XR.lifeTo`: people differ in height), reset by Recenter and for a new wearer. At a station
  it is the station's, for everyone there (`XR.lifeSt`, `sea` in `collab.state()`, metres in the station rig's frame to
  the centimetre: every headset there has the station's spot as its rig, so it is one place in the room, and the
  school's frame, where `fishSync` works, moves with it); moved in all three directions where `HOST.anchor.locked`
  allows the grip, gliding in on the others' headsets, never reset by Recenter, a new wearer or a new session; walking
  away goes back to your own; a screen following the station keeps and passes it on but draws nothing differently.
  Never in the `place` hook. While it is carried no shark steering starts. The school's height, the grip and the new shark were checked on a Quest 3, with the endotype junction over a real
  wall, the PET scanner's base and the fitted card titles.
- **The outbreak** is the globe set's seeded S/E/I/R model on the real route network: the same start and settings give
  the same outbreak on every device, so a shared room shares only those; each person plays its days. The story and
  the Outbreak tab say it is a simple model, not a forecast.
- Explore: Fish (be the shark: the pointer, a controller's ray with the trigger held, or a tracked hand's index
  fingertip; let go while Be the shark is on, the shark stays, cruising round the school and through it now and then,
  clear of your head, until you steer it again, turn Be the shark off or leave the fish (the set's `hold`, from
  `sharking()` every frame); the story's sharks and Now and then pass through and go; neighbours watched 1 to 12;
  links; the school's size), Outbreak (pick any airport on the globe, by click,
  ray or search, as the start or to look it up; play, the day, the chart of cities in each state, the settings), Cell
  (a protein's places and partners there, the cell map's seven moves and what each changes) and Scenes. In a shared
  room the school belongs to the station as the flock does (`fishSync`), fish by fish (the leader's every fish three
  times a second, the quiet effect `fishes`: the flock's `birds`).
- **Up to four sharks at once** (the owner's wish: be the shark shared with everyone at the station; the set's `MAXS`): passing ones (the story's, Now and then, one sent, one let go and swimming off) and people's own. At
  a station everyone there sees every shark and every school flees all of them (each fish from each shark within
  4.5 m, the forces added up; the warning passes on as before). Be the shark there: yours goes to the others as the
  quiet effect `steered` about 15 times a second while you steer it or keep it (`fishSend`: where it is drawn now, in
  the set's frame, how it moves and swims, your member id and colour; once more with `off` as you let it go, and it
  swims off there as here), and theirs are drawn here 120 ms behind their samples (the relay's time, `clock`), between
  the two samples round that moment (a cubic along their velocities), past the last for at most half a second; with
  none for 1.5 s it swims off as a passing one does (taken up again if they go on). Each person's shark is tinted
  with their colour (the shell's member colour: its back takes a little of it and a faint glow of it runs along its
  edge; it still reads as a shark); passing ones keep the shark's own colours. The fish flee another person's shark
  where it is now (its drawn place carried on by its velocity for those 120 ms), as its owner's fish do. A fifth
  shark wanted: a passing one is not sent (Send a shark greyed: *Four sharks already*; the story's and Now and then
  wait), a steered one (yours, or another person's) takes the place of the oldest passing one, which goes, and with
  four people's sharks swimming yours is refused and the panel says so (`f.full`: "Four sharks are swimming already.
  Wait until one swims off." in both languages). Outside a room it works as before (yours, the story's and the ones
  you send), only now several may swim at once. The school, fish by fish, as the flock's birds (see the flock's
  notes: `pack`, `align`, `fishSend`; about 3.6 KB for 300 fish, 7.2 KB for 600): measured in Node, a follower 3.7 m
  off (median) within 0.15 m after 1 s and 3 mm after 3 s, and 2 mm with a shark passing through both; in headless
  Chromium, three pages drawing in software at 4 to 5 frames a second, a follower's fish 1 to 8 cm from the leader's
  (median) alone and 4 cm with two people's sharks in the school, and another person's shark drawn on a third page
  within 0.3 m of where its owner had it 120 ms before. Untested on headsets: how four sharks and their tints look,
  and how others' sharks and the school feel at these rates over Wi-Fi.

## The flock (`packages/flock/`, a story package since v186) is built the same way

`packages/flock/main.js` is generated from `packages/flock/src/` (`node packages/flock/src/build.mjs`,
`--check` as for the tour): the shared kit (`tools/engine/kit.js`), one set (`sets/flock.js`, manifest
`sets/flock.md`) and engine parts adapted from the tour's (no Proteins tab, no
scene list).

- The set is a live simulation, so unlike other sets its `update` is not a pure
  function of the params and the time: 200 birds (100 to 400) in steps of a
  thirtieth of a second (the birds glide on between steps in the shader); each
  follows its seven nearest neighbours (the neighbour search is a sorted grid),
  keeps its distance, and flees a falcon, with alarm passing from neighbour to
  neighbour; the flock as a whole follows a whim (a heading turning now left,
  now right) and a weak pull to a roost in front of you, and every 88 s swoops
  round you. A story key `flock_hunt` sends a falcon each time it passes a whole
  number. Tune the flight by numbers (bearing rate, distance, reversals), not
  by eye: the flock and the screen camera are easy to make dizzying.
- Life size: 1 unit is 1 m, the viewer stands at the origin, the ground is
  y = 0, the sunset is towards -z. In a headset `xrPlace` puts the land under
  your feet (a standing eye height, 1.6 m, below the rig: the reference space
  is `local`, so the floor is unknown) and never moves it; the grip moves only
  the panel. In passthrough AR the sky and the land are hidden (`flock_sky` 0)
  and the flock flies in your room at a third of life size.
- The engine tells the set where you are every frame (`see(head, hands)`, in
  its frame: the head and controllers in a headset; on a screen a fixed spot,
  1.6 m above the middle of the field, so the flock never follows the camera),
  and `scatter(dir)` sends a falcon where you point (a click on the sky, or the
  trigger pointed at the sky).
- In a shared room the flock belongs to the station (`flockSync` in
  `engine/e4_explore.js`): the set's origin is the station's spot on every
  device, and it roosts and swoops round that spot instead of round each viewer
  (`see(head, hands, spot)`). Every device there sends where its flock is twice
  a second (a quiet effect `flock`: its flight time, middle and velocity, and
  since when it is there); the one there longest leads (heard in the last 2 s;
  a page back from a pause or a hidden tab counts as new; ties by member id), so
  a newcomer never pulls the others' flock to its own: the others take its
  flight time (so the roost and the whim match), and every bird gets the same
  pull towards the leader's middle (a damped spring; more than 12 m off, as on
  joining, the flock moves there at once: the set's `follow`). Only the leader
  sends falcons of its own (the story's and *Now and then*; a page new at the
  station listens 1.5 s first, the set's `hush`); every falcon,
  also one someone points at the sky, goes out as it starts (`onLaunch`, the
  effect `falcon`), so all see the same one; up to four in the air at once (the
  set's `MAXF`: a fifth
  is not launched here, and Send a falcon says *Four falcons already*; one from
  another device takes the place of the oldest, so two devices that each sent a
  fourth at once, or one still flying a falcon gone elsewhere, end with the same
  four; Now and then waits while one is in the air), and the birds
  flee every falcon near them. Every value from another device is bounded
  (positions and velocities under 10 km in size, a snapshot whose fish or birds
  would not be finite is ignored), and who sent an effect is the relay's word for
  it (the shell passes it to the story's `effect(type, data, by)`), not its data's.
- Bird by bird (the owner's wish: the birds shared exactly): while
  anyone else is at the station the leader also sends every bird three times a
  second (the quiet effect `birds`, from `flockSend` after the frame's step, so
  where they are drawn now: the set's `pack`, positions in cm from the flock's
  middle as 16-bit numbers and velocities in steps of 0.15 m/s as 8-bit ones, 9
  bytes a bird in base64, about 2.4 KB for 200 and 4.8 KB for 400, well under the
  relay's 64 KB a message; with presence, `flock` and `birds` a page sends some
  20 messages a second, under the relay's 60). The others take only the one they
  follow, with as many birds (the count is in `state()`): each bird's difference
  from the leader's, carried on by its velocity to the moment this page's flock is
  drawn at, is taken up frame by frame (`align`: time constant 0.25 s, at most
  12 m/s, so no bird jumps and the shader's gliding between steps stays smooth),
  on top of the flock's own flight, which is the same on both, so they stay in
  step between snapshots; far apart, as on joining, the birds are first paired
  afresh, each of the leader's with the nearest of ours, ours only renumbered, so
  none crosses the flock. A bird's own wingbeat and lean are the same on every
  device (drawn once at the start, by index). Times are the relay's at the frame
  a thing was drawn in (`FSY.at`; what a page sends goes after its step), and a
  leader whose frames come slower than ten a second (its steps fall behind) says
  its pace, which the others carry what it sends on at. Measured: in Node, two
  flocks 13 m apart (median) within 0.18 m after 1 s and 0.01 m after 3 s; in
  headless Chromium, three pages drawing in software at 5 to 10 frames a second,
  0.03 to 0.1 m with no falcon and 0.1 to 0.48 m with two passing (the median
  distance between a follower's bird and the leader's at the same moment).
  Untested on headsets.
- On a screen the camera stands where you do and turns to follow the flock
  (`followView`: a dead zone, eased turns of up to 50 degrees a second; from
  afar it aims at the flock instead and comes round to the view's side at up
  to 60); dragging takes the camera over (View: Look around). Wings and reeds
  move on real time, so they keep moving while the story is paused.

## The robot gang (`packages/robots/`, a story package since v185) is built the same way

The first of the app's stories moved into a story package (`docs/packages-migration.md`; moved by a one-off script, since
deleted):
`packages/robots/main.js` is generated from `packages/robots/src/` (`node packages/robots/src/build.mjs`, `--check` as
for the tour; then `node tools/packages/scan.mjs`): the shared kit (`tools/engine/kit.js`), one set (`sets/robots.js`,
manifest `sets/robots.md`) and engine parts adapted from the flock's. `packages/robots/src/SPEC.md` is the contract
between them. Its narration is `packages/robots/audio/narration.mp3` (`narrationFile()` through `HOST.pkgUrl`), its
`story.json` carries its list entry (`icon: "robots.robots"`, `life`, `needs: 185`), its place on the Stories screen
is its `story.json`'s `order`.

- The gang's live numbers (the story's `data-live` elements, filled by `updateLive` each frame, and explore's
  `liveLine`) are not in the headset main panel's signatures (v236; each change painted and uploaded the whole card, 1
  to 3 times a second, a missed frame each on the Quest 3): `liveBlock` records their rows as the card is painted and
  `livePatch` (called after `xrUpdate`) paints only those rows, clipped, and sends them (`panelSend`), at most once a
  second; a block that wraps to another height has the whole card drawn again. In a headset the numbers change at most
  once a second; the page is unchanged.
- A live simulation, like the flock: `update(S, t, dt)` advances it (steps of at
  most 1/60 s), and seeking the story changes only the params (the rule, the
  count), not the robots' past. Robots are discs (radius 0.17 m) that drive
  like real ones (turn on the spot, smooth speed); the rule (`robots_rule`:
  dock, bump and turn, follow you, conga line, keep away) only changes their
  targets, so a switch is smooth. They never leave the floor polygon, never
  overlap, and bump off walls, furniture, each other and your feet. The
  counters `robots_dust` and `robots_crumbs` act each time they pass a whole
  number. Tests and `sweep.mjs` run it fast with `simStory(t0, t1)` and
  `simExplore(sec)`.
- The set works on a room description in its own frame (floor at y = 0,
  1 unit = 1 m): `{ kind: 'model' | 'real' | 'box', floor, walls, blocks }`,
  given with `setRoom()` (it rebuilds the colliders, the floor texture and the
  drawn room, but skips a room that has not changed to the centimetre, and a
  refined room of the same kind keeps its cleaned floor; a floor under 1 m² or
  too thin for a robot gives way to a box room). On a screen it is the model living room
  and you are an avatar: a click on the floor walks it there (`floorPoint`,
  then `walkTo`), a drag turns the view.
- In a headset the room is yours. Every story asks for `plane-detection` and
  `mesh-detection` as optional features when it starts an AR session (a session
  survives story changes; VR asks for no room scan, so the robots get the
  virtual room there and no *Set up your room*), and `xrRoom` (`engine/e5_xr.js`) reads
  `frame.detectedPlanes` and `frame.detectedMeshes` (only when
  `session.enabledFeatures` lists them, inside try/catch) when they change,
  once a second besides (poses can move on their own, and a first read may
  come before tracking has them), at most twice a second, and at once after a
  reference-space reset; a reset's transform carries the robots, piles and
  cleaned floor to the new coordinates (`shift`; without one they start again
  from the dock). The
  floor is the plane labelled floor; walls are planes labelled wall (or tall
  unlabelled ones); furniture is seats, cupboards, beds and detected volumes
  (tables and desks are left out, and volumes raised more than 12 cm off the
  floor: the robots go under them).
- A real room must not move with the rig, which carries the panels and may be
  anchored: `GL.world` is the reference space moved down to the floor (world
  matrix = inverse(rig) x translation(0, floor, 0)), so set x and z are
  reference x and z. Without a room (no feature, no room setup) a virtual
  room hangs on the rig 1.6 m below your head, as the flock's land does: the
  model living room in VR, a bare 4 m x 5 m box in passthrough; the panel then
  offers *Set up your room* (`initiateRoomCapture`, once a session), and
  planes that arrive later take over. Nothing here moves `GL.rig`.
- Your head is the player (no avatar), the trigger aimed at the floor spills
  crumbs there, and the grip moves only the panel (outside a shared room). In passthrough
  (`robots_room` 0) nothing opaque is drawn: a glowing line along each wall's
  base, ripples where a robot bumps it, and the cleaned trail.
- The cleaned floor (a DataTexture of the room's cells, about 335 KB) goes to the GPU at most ten times a second, in a
  headset every 0.4 s, and only the boxes of the cells cleaned since the last time (a box per trail: a disc
  joins the box it touches, `MAP.boxes`; `mapSend` sends each through the renderer's `copyTextureToTexture`,
  texSubImage2D from a small copy of its rows); a new map, the dust again, more than 32 boxes or boxes over half the map
  together send all of it, as before (also in the set's harness, which has no `GL.renderer`). How the trail's 0.4 s
  steps look on a headset is untested.

## The tutorial (`packages/tutorial/`, a story package since v186) is built the same way

`packages/tutorial/main.js` is generated from `packages/tutorial/src/` (`node packages/tutorial/src/build.mjs`, `--check` as for the
tour): the shared kit, the guide's script (`sets/script.js`: `GUIDE`, `SCRIPT`, `compileScript`, `evalGuide`; plain
maths, no THREE), one set (`sets/guide.js`, manifest `sets/guide.md`) and engine parts adapted from the flock's.
`packages/tutorial/src/SPEC.md` is the plan (v173); its Review notes say where the build differs.

- An introduction, not one of the first sixteen stories: a package since v186, last in the order (`intro: true`; since v180; it was first
  in `stories/list.js`) with `intro: true` (the shell skips it for
  the default start, Repeat all and `HOST.count()`; `docs/agents/shell.md`), `needs: 173` (it needs `HOST.needBodies`
  and the story sets of `bodies.js`). It was the seventeenth card when written (v173); the main set has fifteen cards and the Experiments card now, and
  Arrange all takes only the main set.
- The guide is the people's armour figure, drawn by a draw set of the story's own (`HOST.bodies.set(2)`, attached to
  `GL.scene`, `I.toWorld` the set's frame; `docs/agents/shared-rooms.md`, "A story's own figures"), not by the overlay:
  so it draws on a page too. The load waits up to 8 s for `bodies.js` (`sceneJoin`); without it (an older shell, no
  float vertex textures, `?nofvt`) a plain figure of boxes and cylinders stands in. `dispose()` disposes the body set
  first (its geometries are shared with every other set).
- Not a live simulation: everything is `evalGuide(G, guide_clock, live)`, a pure function of the story's clock
  (`guide_clock`, keyed linear 0 to 187 in `LIN`) in story seconds; `SCRIPT` is written per chapter in seconds from the
  chapter's start, so `narrate.mjs`'s retiming moves it with the words. `live` (the viewer's head and ray, the panel's
  buttons) only turns its head and aims the end's pointing. The solver's state is re-warmed after a jump (30
  solve-only steps over the second before); its `dt` is the clock's step, so a pause freezes it mid-step.
- Rules (`node packages/tutorial/src/test-script.mjs`, a cheap check run on `dev` too): its head never nearer than 1.2 m to the
  viewer's start (x, z); walks at most 0.7 m/s at cruise and glides at least 1.6 m/s (story time) and 1.3 m/s (real
  time, with the built `NARRATION_SYNC`); no 0.3 s between 0.85 and 1.15 m/s; the head at most 1.02 x 1.62 m; every
  key inside its chapter; tags in order; at most 4 sound onsets in 3 s (a `seq` run aside); the network's degrees.
  `--words` counts the spoken words (at most 415). Run it again after `narrate.mjs` or `pace.mjs`.
- In a headset the set's frame hangs under the rig at the floor: the floor plane's height where the session reports
  planes (labelled floor, the largest; else the lowest large upward plane over a metre below the head; read once a
  second until found, re-placed only if it moves more than 5 cm: `xrPosed`), else 1.6 m below the head (the flock's
  rule). The same in VR and AR; AR draws no floor and no stars, VR the stars at a tenth. It never moves `GL.rig`;
  the grip moves only the panel.
- The narration hold (`HOLD`, `holdCan`, `holdStep` in `e3_story.js`): once a session, at 7.8 s, the story waits for the
  voice (the guide points at the panel's Sound button, Narration off, a sign says so) when there is a recording,
  narration is off, this device's sound is on, in a real session, outside a shared room, `localStorage` `tutorialHold`
  is not `off` (every test page sets it) and the story played into 7.8 s. Narration on, or Play, goes on.
- Explore mode is practice (`e4_explore.js`): seven tasks (point at the hub, send a signal, pause then play, another
  marker, open the menu, Recenter, move with the sticks in VR or walk round it in AR), greyed with the reason where they
  cannot be done (a page: the last three; anchored: Recenter; the sticks where `HOST.xr.walkWhy()` refuses). The ticks
  are this device's own (`sessionStorage` `tutorialTicks`), never in `state()`. Task 6 counts the menu's Recenter (the
  story's `recenter` hook, wrapped) and the panel's (the edge of `XR.needRecenter`). The guide runs on practice's own
  clock (an idle loop, reactions, a nudge after 15 s with nothing done; from v181 the guide is never quite still in story or practice: breathing, a weight shift, small head and hand drifts, arms swinging on a walk, softer turns: `gLife` in `packages/tutorial/src/sets/script.js`); the foot bar is practice's (Play and Pause, the
  marker arrows).
- `collab.state()` is `{ net: 'badge' | 'grown', mk: -1..4, run: 0 | 1 }` (`mk` -1: at home); a signal is an effect
  (`sig`, `{ n }`). The guide is never sent: every device draws it from the station's clock.
- Without its recording the story is paced by `node tools/pace.mjs <url> --write tutorial` (`NARRATION_ENDS` empty);
  the voice (`node tools/voice/narrate.mjs tutorial`, Kokoro `af_heart`) is still to be made. Sounds only through
  `HOST.audio.fx` (`sfxCue`, 47 cues; `MANY.tutorial = 70` in `tools/sfx-cues.mjs`), no background.
- British English. The credits say its moves and words were written by Claude.

## Back into the cell (`packages/ppicell/`, a story package) is built the same way

- Its plan, data, sets and chapters: `packages/ppicell/src/SPEC.md`; its sources and credits: `packages/ppicell/README.md`.
  Sets in `src/sets/` (`cell`, `ball`, `crowd`, `walls`, `lens`, `sites`, `next`) over `PDATA` (`pdata.js`, the
  interactome and the Atlas's places) and, since v205, `PSIDES` (`psides.js` over `sides.js`: UniProt's membrane sides
  and the Complex Portal's complexes, `src/data/gen_sides.py`; `node packages/ppicell/src/data/test-sides.mjs`).
- Its protein models: the load waits for all sixteen it draws (`molPrep`'s first call fetches them side by side). v225
  made the lenses' and the sites' sets after the load (a stand-in without models until theirs came); its review round
  took that back, since a seek, a room's jump, explore mode or an opening `&t=` into chapter 6 or 8 before those models
  came showed the chapter without its lenses or sites, with no loading card. A set made after the load needs a hold
  (the clock and the narration waiting, the loading card shown) before it can come back. The credits come from `models/index.json` (`MOL_CREDITS`, pasted in by `build.mjs`); the crowd's four molecules are
  drawn only as balls (`structs.js`, now only those balls: `src/data/gen_structs.py`) and their models are not fetched.
- The judgement (v205): carried sides (UniProt's where it names the place, else the protein's own build; no signal
  taken as the cytosol's side, said in the story to be a rule with exceptions), the unknown ones strict; the cell's
  `cell_sides` (0 none, 1 named, 2 carried) and `cell_faces` (the unknown sides' reading). Every count the story shows
  comes from that, computed as the page runs; the old judgement without sides stays computable (explore mode's
  *Sides: None*, the *Why red?* chapter compares).
- Complexes: chapter 6 *Machines* and explore mode's *Complexes* switch and complex pick (`cell_cxs`, `cell_cxp`,
  `cell_cxon`, `cell_cxa`): dots of their own in a ring, one Points and one LineSegments draw for all. Never call a
  complex listed apart wrong: the story says an address is off, not the link.
- Example pathways (the Pick tab's *Pathways*): eight textbook pathways' core members by symbol, hand-written in
  `src/sets/pathways.js` (`PATHWAYS`, each with its textbook named; offered with `PATHWAY_MIN`, 5, members in the network
  on show). A pathway's pick (`cell_pw`, `X.pw`, `pw` in `collab.state()`, v 6: FORMAT needs its bump) lights its
  members, draws the links among them in their verdicts' colours (`setFocus`, built once per choice) and counts, in this
  map, its members, their links by verdict and their places; `&pathway=<key>`. `test-data.mjs` checks the lists.
- The Network tab (v207, explore mode only; `src/SPEC.md`, "Your own network", stages 1 and 2): the method run in the
  page (`src/sets/pnet.js`, `PNET`: limits, judgement, the links drawn, the communities, reading and mapping a chosen
  network; `node packages/ppicell/src/data/test-pnet.mjs`), the cell one network per model and limits (`makeNet`),
  built in 4 ms slices a frame in explore mode (`cell_live`), at once in the story. At every limit's default the
  picture is v205's (the generator's communities): keep it so, the told story never changes. The limits are shared
  (`lim` in `collab.state()`, v 4, FORMAT `networks-58`) and in the address (`&links=`, `&support=`, `&rel=`,
  `&places=`, `&group=off`); a network chosen on a page (`src/engine/e4b_network.js`, `OWNN`) never is: not sent, not
  in `state()`, kept (IndexedDB) only when asked; its lookup `data/lookup.json` (`src/data/gen_lookup.py`) and example
  `data/example.txt` (`src/data/gen_example.mjs`) are generated. Every new pane twice (`renderNet`, `drawNetPane`).
- Shared networks (v208, `src/SPEC.md`, "Stage 3"; `SNET` in `src/engine/e4b_network.js`): a network of one's own goes
  to the relay only on *Share with this room* / *Put on the relay* (each with its sentence; absent, with a line why, without
  a relay that keeps them), as `PNET.toDoc`'s form (symbols, links, kinds, scores, the file's name: nothing else), kept by
  `relay/nets.mjs` under an id from its content. The station's state names it (`net`, v 5, FORMAT `networks-59`); every
  device fetches it and builds it between frames (`PNET.fromDoc`, `netLoad`), the room's state kept meanwhile
  (`SNET.pend`, what `collabState()` gives) and applied once it shows; a device that cannot have it says why and shows
  the built-in network. `#ppicell&explore&net=<id>` opens one; the headset's tab lists the relay's. Test: `node
  tools/collab.mjs --net`, `node relay/test.mjs --nets`.
- Export for wwiznet (v211, `src/SPEC.md`, "Export for wwiznet"): `src/sets/pwiz.js` (`PWIZ`, no DOM) writes a wwiznet
  dataset (nodes.tsv per protein and place, edges.tsv with verdicts, config.json, a guide window) from the cell's
  `api().wiz()`; the Network tab's *Export for wwiznet (ZIP)* (page only, a ZIP made in the page) and
  `node packages/ppicell/src/export-wwiznet.mjs <out>` (the cell set run in Node with three.js: the same bytes). Test:
  `node packages/ppicell/src/data/test-wiz.mjs`. The chooser and `--net` also take a wwiznet dataset (edges.tsv, with
  nodes.tsv if given; `PNET.wizKind`, `wizRead`): only the ends, one score, one kind and the column naming the
  protein are read, the rest skipped and never kept or sent; an exported dataset opens again as the same network.
- The voice: synthetic (Kokoro). After its words change, `node tools/voice/narrate.mjs ppicell` and `check.mjs ppicell`
  where Kokoro is; until then (v205) it runs on subtitles with a table laid out on estimated durations
  (`packages/ppicell/README.md`, "The voice").
- British spelling; "in this map" for counts on the set; the Complex Portal's terms are to confirm before `main`.

## Invisible threads, the exposome story (`packages/exposome/`, a story package on the Experiments set) is built the same way

`packages/exposome/main.js` ("Invisible threads", the chemical exposome; `list: "experiments"`, `order` 140,
after cdk5, so `tools/engine/all.mjs` builds it among the app's own) is built from `packages/exposome/src/` as
the template's packages are (`node packages/exposome/src/build.mjs`, `--check`; then `node tools/packages/scan.mjs`).
`src/SCRIPT.md` is its script (the main conversation's), `src/SPEC.md` the contract (data, numbers against the paper,
chapters and scene track, sets and their params, explore mode, headset); `README.md` its sources. Eight chapters, about
nine minutes and fifty seconds (`NARRATION_SYNC` provisional until the voice is rendered).

- The science and data: Lombardo, Hütter, Unterlass and Menche, Nat Commun 17, 5754 (2026); their deposit (Zenodo
  18793297, CC BY 4.0) stays out of the repository. `python3 -I packages/exposome/src/data/gen_data.py <deposit>
  <cell.json>` (numpy, pandas, openpyxl; pickles through a restricted unpickler) writes derived numbers only:
  `src/sets/data.js` (`EXPO_DATA`, embedded, about 1 MB) and `data/targets.bin`, `ppi.bin`, `diseases.bin`,
  `names.json` (about 3.9 MB, fetched when a set's `prep` or a pane needs them). `src/sets/xdata.js` (`XDATA`) is the
  only way in; `node packages/exposome/src/test-data.mjs` checks it against the paper's numbers. Every number on a
  panel or a pane comes from it, the printed ones too (`meta.cited`: the correlation, 42 million PubMed records, the
  E-PRTR years; `meta.dis.zClose`, the authors' z cut; `meta.levels.bigMin`, 50 for a large group; `meta.drawn` and
  `meta.ppi.drawn`, the links drawn). A rerun may reshuffle `src/data/terms.json`'s member samples: keep the committed one.
- The sets (`src/sets/`): `cloud` (9,764 substances: a drifting cloud round you, our shelves by chemical family, the
  authors' layout; 22,500 of the data's 45,000 links drawn since v237, each substance's strongest among them; colours by family, `LOOK.family`, ours, or by community, the authors'), `pair`
  (diethylstilbestrol and zearalenone, their genes and the shared ones, tied: `PAIR_NAMES`, the same two lit at the end
  of chapter reach, as the data says both touch CASP3), `clot` (the fine group 11_2_1, its four named and SERPINC1),
  `cell` (*Back into the cell*'s model cell, its proteins where that story puts them, a substance's threads in, CASP3's
  out), `ppi` (the interactome, in the cell then sorted, our arrangement; the four patterns, hazard flares, a disease
  drawn together, the steps, a sample of the pairs) and `globe` (the airports story's globe turned to Europe: the
  countries, their releases, Italy and endrin, the score columns). Tags say what is ours or a sample ("our arrangement",
  "drawn together here", "A sample", "at most 5,000 threads drawn", from the data; since v237 at most 5,000 threads in the cell, `MAXT` in
  `sets/cell.js`, as 7,000 put a Quest 3 over its frame budget). In the story's dive into the clotting group
  the larger and smaller groups are tagged plainly ("A larger group · 266 substances"); explore names them.
- The app computes nothing scientific: the communities (Louvain: 125 top, 152 middle, 456 fine, renamed as the authors'
  notebook does), their colours and the network's 3D layout are the authors'; the shelves by chemistry, their colours
  and the sorted interactome are ours, said so. Plain words for the communities are hand-written in
  `src/data/labels.json` from `src/data/terms.json` (the enrichment with FDR): label only what the terms support; the
  three named in chapter sort (`SORT_EXAMPLES`: top groups 3, 9, 16) are spoken from them.
- Reads two other packages' sources at build time, never edits them: `packages/ppicell/src/sets/cell.js` (the model
  cell: its proteins' places through `src/data/gen_cell.mjs`, and its skins cut by `src/c-cut.mjs`, built with half the spheres' segments since v237: `halfSpheres`) and
  (until 7 December 2026 also `packages/airports/src/sets/model.js`, the globe: now the shared `@globe-look`). Rebuild after it changes (it is listed with
  the pass story among the readers in `AGENTS.md`, "Rebuild the dependants"; the relay's `--build` finds the cell from
  the line naming it in `src/build.mjs`).
- Headset: not life size; chapters cloud and end stand you inside the cloud (`standB`, by story time), of which
  nothing fades near your head and no set draws fewer threads as you come nearer (the owner, 3 December 2026: "i want
  to see the networks up close"; until then the cloud faded within 0.35 m of your head and threads thinned from the
  story's distance in, `sets/near.js`; the cost is frame time close up, "Frame time in a headset"); `cell`, `ppi` and `globe` keep clear (`keepClear`: the engine's `xrCap~2` with the
  frame's time and its sampling, `xrPrep`, run from `frameFloor` since this story keeps the engine's plain `frame`; the
  interactome's points move in their shaders, so `ppi` keeps a hidden stand-in of every protein in the cell and sorted
  for the sampling); the stand inside the cloud is the engine's `xrStandIn` since v287 (the story states `xrStand(dt)`,
  its weight and the cloud's inside view, and `XR_IN`; before, its own `xrPlace` with a clock of its own). Untested on a
  headset. (After v226, 27 November 2026) The cloud's and the globe's draw hooks read
  the camera only from its `matrixWorld`: v212 to v226 the cloud called `camera.getWorldDirection`, which on three.js
  r128's eye camera (its pose only in its matrix) put both eyes at the space's origin for all drawn after it, the
  owner's "beams way lower than the hands, the exposome stuck to my head" (smoke: `<key>: draw hooks leave a headset's eye camera where it is`).
  The rule for every story's draw hooks (`onBeforeRender`, `onAfterRender`): read the camera you are handed only through
  `camera.matrixWorld` (and `matrixWorldInverse`, `projectionMatrix`): `setFromMatrixPosition(camera.matrixWorld)`, `new
  Vector3(0, 0, -1).transformDirection(camera.matrixWorld)`, `q.setFromRotationMatrix(camera.matrixWorld)`; never
  `getWorld*`, `lookAt` or `updateMatrix*` on it. Since v228 the shell's lock makes those calls harmless on a headset's
  eyes (`docs/agents/shell.md`, "The headset's eyes are the shell's") and `tools/packages/check.mjs` refuses them; the
  pass story's globe and cell probes, which called `cam.getWorldQuaternion` on a page's camera only, read
  `matrixWorld` too since v228.
- Explore: Scene, Substances (families as swatches in the shelves' colours), Groups, Diseases, Countries, each pane
  twice (HTML and the headset's canvas, the notes under every card in both). Address: `&sub=`, `&group=`, `&dis=`
  (opens the Diseases tab and the interactome), `&country=` (the Countries tab and the globe), `&csub=`. Shared state
  `{ v: 1, tab, scene, ctl, b: { sub, comm }, c: { dis, country, sub } }`; no effects; `FORMAT` unchanged by adding it.
- Frame costs (28 November 2026, the owner's Quest run): the cloud's `pick` caches every substance's place without the
  slow drift wobble, refilled only when `cur.shelf`, `net`, `come`, `turn` or `split` change (it was keyed on the time,
  which in explore is the clock, so all 9,764 places were refilled every frame: 7.6 to 0.16 ms a frame headless); a
  place within the tolerance widened by the wobble's bound (`WOB`, 1.3 x sqrt(3) x 0.03 x drift) is placed exactly and
  tested as before, so the pick is the same point (checked over seeded rays). The threads (45,000 chords at alpha 0 in
  chapter 1's drift cloud, most of a Quest frame) are not drawn while none can show: `links.visible` from the params
  only (`linkTop`: the most a thread's fragment can reach from `uA`, `uLinks`, `uNet`, `uDim`, `uAlive` and the pair's
  `uPair`, under the fragment shader's 0.003 discard), and the thread shader throws every thread out by the same
  uniforms-only bound (never by a per-point alpha: a thread with one end out would be stretched across the view).
- Wording: "disturbs" or "touches" a gene, "close in the map", "more common where", never "causes"; no brand names;
  countries by their rates only; no health advice. British spelling.

## Protein crowds (`packages/crowds/`, a test bed on the Experiments set)

*Protein crowds* (kick *Measuring*, `list: "experiments"`, `needs` 228 for `HOST.xrEyes`, no `order` (`tools/engine/all.mjs`
rebuilds it after the ordered ones since v263); from 28 November
2026): a test bed answering the owner's "how many protein balls can we draw, and how would we cull them efficiently?".
Its brief is `src/SPEC.md`; its method and the measured sweep `src/README.md`.

- Build: `src/build.mjs` pastes three of ppicell's files (read by `use()`, step 15) before its own sets (`structs.js`: `PPI_STRUCTS`;
  `balls.js`: `BALLS.half`; `crowd.js` cut before `SETS.crowd`: `CROWD`'s kinds, shares, colours, side). Rebuild after
  a change to any of them. Sets: `sets/cull.js` (`CULL`: `erode`, `sweep`, `tauFor`) and `sets/crowds.js` (`CROWDS`: the
  tile, each kind's shadow share, `build`; the set). `src/test-cull.mjs` (node, about 10 s) runs the real build of a
  million packed balls and random crowds and casts rays to check that no first hit lies in a hidden cell: evidence for
  the hidden-cell test, not a proof (random crowds are its model; the packed one is checked, not proved).
- Contents: the packed crowd is one 100 nm cube packed as crowd.js packs (same kinds, shares, overlap tolerance 0.9, a
  kind stops at its share or 400 misses) but periodically (wrapping round the faces), during the load (`prep`, 25 ms a
  step); a crowd of n balls is the cube cropped from copies of it, each copy turned one of the cube's 24 ways, scaled to
  a 1.2 side. The cloud: n balls at random, a fifth of the cube filled, kinds by CROWD's shares. Both built in slices in
  the set's update (`buildMs`; the generator yields every few hundred balls), then sent to the card a piece a frame
  (impostors: a geometry per 131,072 balls, drawn once unseen into a 1 x 1 target; meshes: a texture a frame), the old
  crowd drawn until the new one is up; sorted into a grid (2 to 10 cells a side, about 1,500 balls a cell), each cell's
  balls contiguous and shuffled (its first m are a fair sample: thinning).
- Drawing: pools of slots (`GPU.pools`: impostor near and far; mesh 320, 80, 20 triangles), each slot an object sharing its
  pool's geometry with its own material (one program), drawing a run of cells; its `onBeforeRender` sets the shared
  geometry's `drawRange` (points) or `instanceCount` (meshes) and nothing else. Meshes read each ball from data textures
  by `uBase + gl_InstanceID` (WebGL 2; without it impostors are drawn and the pane says so). Impostors near write
  `gl_FragDepth` (their true depth, as crowd.js; flat where the card has no `EXT_frag_depth`), far ones the ball's front.
  A point stops at the card's `ALIASED_POINT_SIZE_RANGE`: balls nearer an eye than that allows are left out by the
  points' shader and drawn as 320-triangle meshes from attributes of their own, filled each frame (the read-out counts
  them).
- Culling (`cull()`, in the set's update each frame): from the page's camera, or a headset's eyes as three.js posed them
  for the last frame (`HOST.xrEyes`' ArrayCamera's `cameras`, matrices read only, never a call on a camera; not before
  three.js has drawn a frame of the session, the last frame's choice kept meanwhile; a margin of 3 degrees and 2 cm
  plus twice the head's last turn and move). Hidden cells only while the set is opaque (not while it fades, when front
  to back also turns back to front). Front to back, a whole cell joins the run that ends just before it or starts just
  after it in its row of the grid (one draw a row, not a cell; the picture the same: `api().join(false)` turns it off to
  compare). Since v240 the impostors draw each piece of the buffer (131,072 balls) and pool (near, far) in one call
  (`WEBGL_multi_draw` from `onAfterRender`, the ranges front to back, a cell's enlargement from the texture `uKT`; one call
  a range without the extension, said on the Balls tab; `api().multi(false)` to compare), and `fall` starts at Automatic
  (`0`: the least F within `BUDGET`, 400,000 points a frame in a headset, three times that on a page). Nothing is allocated a frame. Hold the culling (`api().hold`, per device, not in the
  state; `&hold` in the address) keeps the eyes still.
- Controls `n` (1k to 1M), `what`, `draw`, `size`, `shade` (lit, flat, outline), `ao`, `col` (kind, cell, detail),
  `view` (outside, close, inside, far) on the Balls tab; `grid`, `lod`, `order`, `hide` on the Culling tab, and how hard
  they work (the owner, 29 November 2026; the first option of each is the measured rule, the harder ones may show holes
  and popping): `fall` (detail falls off: the pixel thresholds of the levels and the thinning times 1, 2, 4, 8), `sure`
  (hidden cells: the threshold's share and whether cells are eroded, `SURE`), `minpx` (smallest ball drawn: a cell whose
  balls are smaller across at its nearest point is left out) and `cap` (draws an eye at most: the nearest cells keep
  their runs while they take half; the rest coarsest, unthinned, merged into ranges, the left-out cells between them
  drawn too; since v240 it limits ranges, which the impostors' multi-draw no longer pays a call each for). All `STEP` params `crowds_*`. Shared `{ v: 1, tab, scene, ctl }`: new controls are new keys of `ctl`,
  which apply reads per control (unknown ones ignored, missing ones kept), so `v` and `FORMAT` unchanged. Address: `#crowds&explore&n=1000000&draw=1&view=inside`.
- The read-out (both panes, every half second: `readTick`, and the headset panel's signature): balls, drawn, cells,
  draws, triangles or points, all draw calls (`renderer.info`), frames a second from the set's own frame times; the
  shell's own read-out in a headset is B or Y twice; the Culling tab adds what each switch left out, near meshes and the
  culling's own CPU time. `src/sweep.mjs` measures it headless (`api().cullTime`, `force`, `freeze`, `ptMax`).

## The living network (`packages/airports3d/`, a story package on the Experiments set)

The airports' network story told on a living globe (its author's branch `airports-3d`, merged on 23 December 2026). Its own
papers say how it is made: `packages/airports3d/src/README.md` (the story, its light and camera, explore mode, addresses),
`src/SPEC.md` (the globe's set `world`, its parts, params and budgets) and `src/data/README.md` (every map with its source and
terms, and the bake). The network and its maths are cut from `packages/airports/src/sets/model.js` by the build and never
changed for its sake; the recording is a byte for byte copy of the airports story's. The maps (30 MB) are the package's own
files: the page fetches the close ones as a viewer comes near, a headset and a phone none. Its own test is
`packages/airports3d/src/test-data.mjs`.

## One thread (`packages/zoom/`, a story package on the Experiments set)

*One thread* (kick *Across scales*, `list: "experiments"`, `needs` 253, no `order` (`tools/engine/all.mjs`
rebuilds it after the ordered ones since v263); from 1 December 2026): one continuous zoom from the Earth's friendships to a
city (Vienna), a person, the liver, a lobule, one liver cell and its protein network, a mitochondrion and ATP synthase,
back across the cell into the nucleus, chromatin and one gene (ATP5F1A), the way its protein goes back into the machine,
then all the way out; 13 chapters (426 s on the provisional clock), explore mode the same ladder under your control.
The builders' contract is `packages/zoom/src/SPEC.md` (units, the route, anchors, budget, the harness `src/shot.mjs`);
each set's notes are `src/sets/<set>.md`; the package's `README.md` says what is reused, measured and drawn.

- The zoom: the story keys one param, `zway` (decades travelled along `ROUTE`, `src/sets/zoom.js`), with `zoomGo(t, id)`
  (at most 1.0 decade a second, `ZOOM_MAX`; `zoomCheck` warns at load). `S.zoom` and each drawn stop's scale, place and
  fade follow from it every frame (`zoomEval`): at most two stops drawn, each set's group scaled about the focus, never
  `GL.rig` moved; no `keepClear` (the story's own `xrCap` keeps a 1.45-unit reach 0.35 m from the eyes).
- Every number from `src/sets/facts.js` (`FACTS`, each with its source; `memory: true` where not fetched) or counted from
  data at load; the narration's words follow `FACTS[k].say` (the integrator's corrections: the package's README).
- Links: measured ones (protein contacts from ppicell's data, the machine's curated contacts) solid in `ZCOL.measured`;
  drawn ones (friendships, city ties, vessels, cell neighbours, territories, chromatin loops) cooler, fainter, dashed
  (`zLinkMat`), and the panel says *drawn, not data*.
- Reused, pasted unchanged inside functions of their own (`REUSE` in `src/build.mjs`): lbi's `web.js`, `body.js`,
  `atp.js`; micro's `organs.js` (its gallery cut); ppicell's `data`, `pdata`, `sides`, `psides`, `pnet`, `pathways`,
  `cell`. Rebuild zoom (`node packages/zoom/src/build.mjs`, then `node tools/packages/scan.mjs`) after any of them changes.
- The scale read-out: the page holds it at the panel's top (`#zscale`, sticky), the headset at its panel's foot (`xrHint`)
  and beside the thread's ladder in the scene.
- `collab.state()`: `{ v: 1, tab, scene, ctl }` (the stop and every stop's controls); the walk and camera are each
  person's own. No `FORMAT` bump (a new story's state).

## All the way in (`packages/dive/`, a story package on the Experiments set)

*All the way in* (kick *Powers of ten*, `list: "experiments"`, `needs` 253, no `order` (`tools/engine/all.mjs`
rebuilds it after the ordered ones since v263); from 2 December 2026): the owner's "one continous smooth zoom from planet to
city to human to organs to tissue to cells to nucleus to dna ... no breaks and shows a scale". One shot, unlike *One
thread*'s hand-overs: one number, Z (log10 of the view's width in metres), falls from 7.3 to -8.4 in 228.5 s of story
time (4:11 on the recording), every level sits inside the one before at its true place and size about one fixed point
(the start of the albumin gene), and a ruler and a ladder of powers of ten are always on screen. Twelve chapters, one a
band, are markers for jumping only. The builders' brief is `packages/dive/src/SPEC.md`; the set interface, the private
builds and the tests are its `README.md`.

- The clock: `DIVE_BANDS` (`src/sets/dive.js`) gives each band's Z and story times; `diveClock` solves a constant rate a
  band with cosine ramps between (r C1, every anchor hit), `diveZ(t)` is a closed form (seeking is exact), `diveCheck`
  warns at load outside the comfort band (0.03 to 0.15 decades a second, |dr/dt| at most 0.02). The bands' lengths were
  set from the rendered voice (WP9): every line fits at `narrate.mjs`'s even pace, so `NARRATION_SYNC` is one straight
  line (the recording runs 1.1 x story time throughout) and the voice never bends the zoom.
- No stops: `audioFollow` (`src/engine/e7_app.js`) only nudges the story's pace towards the recording, never jumps or
  holds (it keeps the time a slow frame lost to the 0.1 s cap, then closes the rest at most 25 % faster or slower); a
  sound more than 4 s off is moved to the story instead. The slideshow is off for this story (`slidesOn` false, its row
  hidden): `tools/voice/check.mjs dive`'s slideshow checks do not apply.
- Each frame `diveApply(Z)` turns `DIVE.root` about the focus (the tilt `diveTilt(Z)`, 90 to 55 degrees; a slow turn on a
  page only), scales each level 10^(L - Z) about it (never a group's position), and each set's `update` switches its
  tiers by screen size only. The section plane (0.4 view units over the focus) and, in a headset, the core (radius 1.5
  view units) clip every material (`diveClip`). The scale (`src/sets/scale.js`) hangs in `GL.world`, never tilts.
- Explore: one state, the target Z, walked to at most 0.6 decades a second; the wheel, + and -, a pinch, the pane's
  vertical slider and buttons, dragging the ladder's bead or clicking a landmark's name (`diveLadderHit`); in a headset
  the ray and trigger on the ladder and the right stick's up and down (`diveSticks`, never while `xrWalking()`). Since v270 it zooms also not while any controller carries (`XR.ctrls.some(stkCarry)`: outside Around you the dive's globe is carried like any story's and the sticks steer that); a ladder press held into the carry settles (the zoom target stops, no glide when the trigger comes up).
- `collab.state()`: `{ v: 2, z, ts, h }` (the target to 3 decimals; `ts` and `h: 1` on a move by hand, left out of
  comparisons). No `FORMAT` bump (a new story's state, as *One thread*).
- Reused, pasted unchanged (`REUSE`): lbi's `web.js` (the airport lights; lbi's `body.js` no longer pasted: the person is the dive's own), micro's
  `organs.js`, zoom's `nucleus.js` (its constants only). Rebuild the dive (`node packages/dive/src/build.mjs`, then
  `node tools/packages/scan.mjs`) after any of them changes.
- Tests: `node packages/dive/src/test-dive.mjs` (A clock, B coverage, C seen early, D containment, E purity, F precision,
  G prewarm, H budget; node, no browser) and `node packages/dive/src/shot.mjs --band all` (I, the pop sweep) and
  `--swaps all` (J, the tier swaps). Integrator's rulings in them: space round the whole Earth counts as covered (B); a
  child its parent paints (`paintedBy`: the city as the region's glow, our lobule in the liver's honeycomb, our cell in
  the lobule's plates) counts as drawn there (C); the park and the picnic are both current in band 4 (H).
- Fill in a headset (the fix round, 2 December 2026: whole story 8.84 to 8.42 ms, no chapter over 9.1): `diveOctave` skips
  the octaves whose weight is 0 (a uniform branch); a cut face covered by a deeper level's face, opaque, at the same
  plane, is left out (liver.js and body.js under the lobule's face; body.js inside the liver's dome; the region's cap
  under the city's ground, `uHole`); the lobule's face computes the liver's look only while it shows. Keep that rule
  for any new full-screen face: never shade a pixel twice with an octave shader.
- Around you (the owner in the Quest, 2 December 2026: "more 3d, more all around us, not just in this limited circle";
  `src/SPEC.md` "Surround"): a headset's default. The focus 1.2 m ahead and 0.7 m under the eyes, the content level, a
  view unit still `XR.baseR`; the core becomes a clear room (`diveCh`: a half ellipsoid over the plane, 2.4 m about the
  focus's vertical, 1.8 m high, its crown a cone, so a face rising through it opens as a shrinking disc, never whole in one
  frame) plus a clear ball of 0.42 m about the head from the headset's pose (`uDHead`): nothing draws in either, and
  outside them every level stands whole out to 8 m. Surfaces beyond about 0.86 of that are pulled in onto a dome (the
  ground to the horizon, the envelope closing round you); elements and cut faces fade to the medium over the last fifth.
  The body's wall, the liver and the lobules are rooms (`diveRoom`: their face's material on the clear room's dome,
  handed over by a ball growing about the focus, `uDRoomB`, `uDRoomS`); from Z -1.5 the backdrop is the medium
  (`diveMed`, `DIVE.bg`: tissue, cytoplasm, nucleoplasm, a still grain). A level keeps drawing while its child's
  boundary over the focus is near (`surKeep`: the body's wall over the capsule, the cytoplasm over the envelope). Around
  you only points are cut by the vertex: lines and triangles are cut by the fragment (`diveClip`, `DIVE_CLIP_BIG`), and
  no shader lowers or kills some vertices of an element and not others (slivers to the view's corner, stretched
  mitochondria: the glitch hunt of e24186a). "In a
  ball" keeps the old look (pixel for pixel). The switch is per device (`localStorage` `dive.around`, never in
  `state()`): `diveSurButtons` on the canvas, the read-out strip and explore's pane in HTML only where the device can open
  a VR session (`DSUR.vr`). In AR the room is hidden while the story plays and shows again in explore where the dive
  draws nothing. Tests: B "cover around", H "budget around", `shot.mjs --sur` and K (`--clear [--lean]`: nothing within
  0.35 m of the eyes, the head moved too).
- The look round (2 December 2026, the owner: "make sure everything looks as good as it can ... a good example for great
  look is the endotype synapse"): every band reworked against endo's synapse with no new draw call, see-through layer or
  upload (the dive was already over 8.33 ms around you). Shared chunks in `src/sets/dive.js` (`DIVE_LIT`, `DIVE_HAZE`,
  `DIVE_BALL`, the palette `DPAL`, the re-keyed wine medium `DIVE.medKey`, `diveClip(mat, { plane: false })`) and
  `dnucLit`'s self, rim, gloss and haze (`src/README.md`, "Shared look chunks"); the scale's names carry a soft shadow
  each. Every costly change sits behind a `DX_...` constant at the top of its set (the list and the tests' state:
  `packages/dive/README.md`, the look round): A/B them on the headset before keeping them.
- The frame-time round (3 December 2026): each switch measured on the Quest 3 in one `ab` job; three costly look items
  now draw the same picture a cheaper way (the ground's octaves of weight 0 skipped, the dome's branch only where it
  shows, the spools' normal map from the vertex stage). Table, jobs and what is left: `docs/dive-look/README.md`, "The
  frame-time round"; the switches one at a time: `docs/headset-runs-2026-12-03.md`.

## All the way in: new look (`packages/dive2/`, a story package on the Experiments set)

A working copy of `dive` for the Cloud Forest redo (21 December 2026), among the earlier experiments. Same clock, words,
recording and data; its switches are `dive2.*`. `dive` is not changed. Its `README.md` says the rest.

## All the way in 3 (`packages/dive3/`, a story package on the Experiments set)

*All the way in* told again with new models, light and, on a page, a camera's lens (plan row A3, December 2026; `list:
"experiments"`, `life: true`, no `order`; the plan: `docs/history/all-the-way-in-3/`). `dive` is never changed. Same clock,
recording, words, chapters, ruler and panel: Z, the power of ten of the view's width in metres, falls from 7.3 to -8.4 in
twelve bands (the Earth, the Danube, Vienna, the Prater and one person, skin, liver, lobules, cells, one cell, nucleus,
chromatin, helix), then explore mode. The contract every file keeps is `packages/dive3/src/SPEC.md`; how each scene is made,
`src/notes/S<n>.md`.

- **The fall**: each level sits in the one before about one fixed point and is scaled 10^(L - Z). Levels hand over by a short
  melt (0.3 s of the fall), never a pop, and nothing leaves while it can be seen. `src/sets/places.js` and `places-data.js`
  are the one shared places file: every scene and model takes its positions from it. `places-data.js` is written by
  `src/models/layout.mjs`; the build moves its big lists to `data/places.bin` (`src/tables.mjs`).
- **Around you**: one way to see it, in VR and AR: the focus 1.2 m ahead of the seat and 0.7 m below the eyes; the grip
  carries the panel only; no *In a ball*. In VR the world stands all round you (sky, ground to the horizon, the lawn, the
  liver's walls). AR leaves out the backdrop sphere, the stars and the walls of `src/sets/around.js`: your room shows.
- **The panel and ruler**: nothing may stand between the seat and the story's text, or the ladder (`src/models/seat.mjs`,
  test T): it is a rule of layout, never of hiding.
- **Models**: made before the story runs by the kit `tools/forms/` (its `README.md`) from `src/models/*.mjs` into
  `data/*.bin`; nothing is modelled in the browser. Several need source files fetched outside the repository (`--src`).
- **The program** is written slim (`tools/engine/slim.mjs`) and, with `story.json` `aside`, compiled off the main thread
  (`docs/agents/packages.md`). `main.js`, `data/*.bin` and `src/program.json` are never edited by hand.
- **Tools and tests**: `src/shot.mjs` (pictures; `--pass <chapter>` is what every scene must pass) and `src/film.mjs`
  (frames one after another: shimmer, pops, jumps); `src/test-dive3.mjs`, `test-places.mjs`, `test-look.mjs`,
  `test-lens.mjs`. Known red, looked at frame by frame: the pop sweep at Z -4.788, -5.19, -5.3 to -5.37 and -5.88 (a cell's own drift).
- **Budget** (an eye, headset at 90 Hz; SPEC section 9): 4.5 ms by its cost line (6.0 while two scales show), 150,000
  triangles (170,000), 22 draws, 10 programs (14), one see-through layer (2), 18 MB of data (24 at most), 120 MB of pictures
  on the card. Measured on q3x: `docs/headset-runs.md` parts 132 to 149.
- **The opening**: the graphics programs' finished texts lie in `data/shaders.bin`; in a session they are asked for one at a time, from
  the load's first second on, by how long each takes a Quest 3. After any change of a look: `node packages/dive3/src/shaders.mjs`, then the
  build and the scan (test R is red with an old file). A program of more than about 80 ms wants a shorter text, never a poorer look.
- **The person** stands whole until the seat is under the belly's wall; the liver's skin then opens over the lobules (`LOB_FILM`): no level is cut
  by a plane any more. The outdoors moves as one over the liver (`PL.body.lift`).
- **Must keep**: Z(t), the bands, words and recording the same as `dive`'s (test A); a set's state a function of Z, t and the
  seat alone; builds yield, at most about 1 ms a piece; nothing within 0.35 m of the eyes; credits in the panel's small print.
- **Untested**, only a person in the headset can judge it: comfort, stereo, the cut edges in both eyes, a real session, the
  sound.

## The future, remade (`packages/future/`, a story package on the Experiments set)

*The future* (`packages/lbi`, unchanged) told again, with its own script, recording and pictures: each chapter a modelled
thing, and threads of light coming out of it (network medicine, from one protein to a computer, the Earth, a protein
machine, a city, a crowd, a body and a tissue). Fourteen chapters (9:53), then explore mode. British English only.

- Papers: `README.md` (files, build, look), `src/SPEC.md` (the contract), `src/notes/<set>.md` (sources, licences, what
  is weak), `src/notes/skeleton.md` (what each set answers to).
- Its opening, model reader, lens, light and materials (`FX`) are the shared film layer (`tools/engine/SPEC.md`), as those of *The
  living muscle*, *One ordinary morning*, *The stowaway* and *The one that got away* (which keeps its own daylight); *The living
  ovary* takes the lens, the light and the materials. A mend goes there.
- Sets (`src/sets/`): `net`, `mac`, `web`, `dna`, `atp` and more, one file a set; `planet.js` is the living globe's Earth.
- Data: the interactome of *Back into the cell*, the tour's named groups, and public structures, maps, anatomy and figures
  (`docs/data-and-permissions.md`). No patient data.
- Frame time: budgets and prices measured on a Quest 3 in SPEC section 7; some scene notes have their own figures
  (`src/notes/`). `node tools/story/cost.mjs future` is an estimate only.
- Untested or unheard here: comfort and looks worn in a headset, and how the recording sounds.

## The living muscle (`packages/muscle/`, a story package on the Experiments set)

*Muscle and heart* (`packages/nmd`, unchanged) told again: an arm lifts an apple; the signal is followed from the neck to
the motors in a muscle, then to the heart; then the genes of rare muscle and heart diseases in 71 layers, their walk,
strands and what the two share. Twelve chapters (9:55), then explore mode. British English only.

- Papers: `README.md`, `src/SPEC.md` (design, colours, sources), `src/README.md` (files, sets, hand-overs),
  `src/notes/<set>.md`.
- Sets: `arm cord gap sarco head heart stack twin`. Gold is titin only.
- Data: the first story's (`NMD_DATA`), and public anatomy, scans and structures (`docs/data-and-permissions.md`). No
  patient data, no variants, nothing about zebrafish. As in `nmd`, layer scores, walk visits and endotype names are
  stand-ins.
- Frame time: budgets in SPEC section 7; `src/notes/heart.md` has Quest 3 figures from before later changes.
- Untested or unheard here: the scenes in a headset (`src/notes/sarco.md` says so), comfort, and the recording.

## The living cell (`packages/ppicell3d/`, a story package on the Experiments set)

*Back into the cell* (`packages/ppicell`, unchanged) remade: the same data and judgement, everything drawn anew. A human
cell cut open, the map of 13,460 proteins and 141,296 links put back where the proteins live. Ten chapters (6:03), then
explore mode: search or point at a protein, light a room, open the crowd, the wall and the door. British spelling.

- Papers: `README.md` (data, shapes, what is made by hand, what is not to scale), `src/README.md` (files, models, frame time).
- Sets: `cell`, `net`, and three close-ups, `crowd`, `wall`, `pore`.
- Data: built in from `packages/ppicell` (never copied); which links can be is the story's own judgement. A sample of the
  links is drawn; the numbers count every link (`docs/data-and-permissions.md`).
- Frame time (`src/README.md`, "Fast in a headset"; Quest 3, 120 Hz): a mean of about 9.2 ms a frame, no second over 11.6;
  a single frame of 20 to 47 ms once or twice a minute; explore mode 8.3 to 12.0 ms, measured before the last model changes.
- Untested or unheard here: comfort and looks worn in a headset, and the recording.

## The living tissue (`packages/topo3d/`, a story package on the Experiments set)

*The shape of tissue* (`packages/topo`, unchanged) remade: a slice of liver becomes a land, each point as high as it is
far from its nearest cell, and water rising in it reads the tissue's shape at every scale. Ten chapters (5:33), then
explore mode: raise the water, pick one of 123 slides or a cell of a new slide. British spelling.

- Papers: `README.md` (data, what is exact, what is painted by hand), `src/README.md` (files, the land, the models).
- Sets: `land` (also the piece round one cell, `scar`), `block`, `slice`, `tops`, `scar`.
- Data: the first story's, built in; nothing scientific is computed in the app. Slides are numbered, never named; no
  sample or donor numbers. The lands are held to topocyte's stored numbers by `src/test-data.mjs`.
- The block of liver, the stained picture and the other 122 slides on the wall are drawn, not the study's.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## The coldest map (`packages/qubits3d/`, a story package on the Experiments set)

*Three qubits* (`packages/qubits`, unchanged) remade: a gene network stitched on paper is folded three
times into a cube, and its walk runs as a wave on three qubits down a dilution refrigerator. Thirteen chapters (5:48),
then explore mode: send off a walker, take bricks out of the cube, play the six gates. American spelling.

- Papers: `README.md` (what each picture means), `src/README.md` (files, the page's framing, the models).
- Sets: `core` (the example network and the walk, once for all), `map`, `cube`, `fridge`, `chip`.
- Data: none of its own. An example network from a formula (`QMATH`, 320 genes, no names), computed in the browser; the
  numbers "in the real network" are the authors'. The cut into neighborhoods stands in for their beam search; the walk on
  the chip is computed, not measured on a machine. `src/test-walk.mjs` holds the sums to what is said.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## Down to the roots (`packages/endo3d/`, a story package on the Experiments set)

*Endotypes* (`packages/endo`, unchanged) remade: a nerve on a muscle and the gap between them, then the 35 known
genes sown in a soil of proteins, roots, a tree of 393 leaves and its twelve boughs, the endotypes, whose leaves fly home
in the cell. Ten chapters (5:31), then explore mode. British spelling.

- Papers: `README.md` (what is the study's and what is drawn), `src/README.md` (files, sets, molecules, models).
- Sets: `garden` (soil, seeds, roots, tree, the 393 leaves), `junction`, `gap`.
- Data: the first story's (`ENDO_DATA`), built in. The endotypes are the authors'; the steps before them are re-run with
  EndotypY's defaults. The junction and the gap are illustrations; the gap in the junction is drawn 2.5 times too wide;
  the three failures are made up to be seen. Givinostat is a lead for repurposing, not a treatment.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## The living neuron (`packages/cdk5live/`, a story package on the Experiments set)

*The switch that sticks* (`packages/cdk5`, unchanged) remade in 3D: the kinase CDK5 from a whole brain to the molecule and
back, its partners, the cut that leaves it stuck on, Alzheimer's disease and a peptide that may free it. Thirteen chapters
(6:50), then explore mode (scenes, any protein, any disease). British spelling.

- Papers: `README.md` (what is shown and its sources), `src/README.md` (files, models, what is ours).
- Sets: `brain`, `neuron`, `switch`, `map`, `synapse`, `cone`, `gene`, `track`.
- Data: the first story's map (`CDATA`), built in; `src/sets/map.js` scales the landscape (1.55 times; its outer shell 1.12)
  and colours its dots with its own palette, not the authors'. Real nerve cells from the H01 volume (CC BY 4.0), averaged
  brains, PDB molecules (`docs/data-and-permissions.md`).
- H01's tissue came from an operation: the owner allowed it on 24 December 2026, credited, and on 26 December for `inside` too (`docs/data-and-permissions.md`). Open: the map's
  colours are ours, not the authors'; the authors are asked first, before `main`.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## The living body (`packages/pet3d/`, a story package on the Experiments set)

*One scan, one system* (`packages/pet`, unchanged) remade: a person in points of light, the sugar tracer into a vein, a
cell and one atom's decay, the scanner, the organs, 658 scans and which organs go together. Ten chapters (7:50), then
explore mode. British spelling.

- Papers: `README.md`, `src/README.md` (files, sets, models, what is ours).
- Sets: `body`, `blood`, `door`, `flash`, `scan`, `crowd`, `web`.
- Data: the study's numbers and networks, looked up in the first story's `PET_DATA`; anatomy from the Human Reference
  Atlas, brain from FreeSurfer, molecules from the Protein Data Bank.
- No patient is shown: the person, the tumour and the crowd are made up, and the story says so. A link means two organs go
  together in groups, never that one acts on the other.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## The living city (`packages/micro3d/`, a story package on the Experiments set)

*Tissue and time* (`packages/micro`, unchanged) remade: a block of the bowel's wall, a stained slice, a tower of slides a
tissue, one slice as a map, 29 organs as small cities, what fifty years do to them, and the borders between districts. Ten
chapters (8:09), then explore mode. British spelling.

- Papers: `README.md`, `src/README.md` (sets and models).
- Sets: `wall`, `city`, `atlas`, `towers`, `aged` (with `tile`).
- Data: the preprint's numbers, looked up in the first story's `sets/data.js`. Every slice, organ and block is drawn; no
  slide of a person and no donor id. How much a district takes up is read off the study's maps; its shape is ours.
- Drawn larger or illustrative: the crypts, the heart's scar, the artery's plaque; the slides are evened over the towers.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## One wrong letter (`packages/mutation3d/`, a story package on the Experiments set)

*The mutation machine* (`packages/mutation`, unchanged) remade: the enzyme that copies DNA, atom by atom, one wrong
letter, a family tree made of text, two qubits, the rule as a machine of brass, letters in pairs, the authors' test and
your own 46 threads. Nine chapters (6:08), then explore mode. British spelling.

- Papers: `README.md` (the work told, what is measured, what is ours), `src/README.md` (sets and models).
- Sets: `copy`, `tree`, `rule`, `needles`, `machine`, `stem`, `fields`, `you` (with `atoms`, `brass`).
- Data: the poster's numbers, looked up in the first story's `sets/data.js`; its maths runs in the page. The link between
  the two letters of a pair is our stand-in; the linked machine is never called better.
- The enzyme is PDB 6TNY, the RNA loop 2KOC; the brass machine is our picture.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and the recording.

## Faster than the shark (`packages/pass3d/`, a story package on the Experiments set)

*Pass it on* (`packages/pass`, unchanged) remade, in German *Schneller als der Hai*: one number, 3,214, and one thing that
happens in every net. A school of sardines, the world's airports and an outbreak, a scratch in the skin, the message inside
a cell atom by atom, the same message stuck, and 3,214 people on a winter night. Nine chapters (5:34), then explore mode.
English and German, every string in both; British spelling.

- Papers: `README.md` (what is measured, what is ours, facts), `src/README.md` (sets and models).
- Sets: `sea` (with `school`, `fish`, `water`), `world` (with `spread`), `skin`, `relay` (with `atoms`), `you`, `dots`.
- Computed live: the school, the outbreak in explore mode, who gets the flame. The school can be tested in Node.
- Data: the airports and routes are the pass story's source (OpenFlights 2014); the Earth from NASA and NOAA maps;
  every protein from the Protein Data Bank (`docs/data-and-permissions.md`).
- The outbreak is a simple model, not a forecast; the illness and the people are made up. No person's data.
- In a headset the sea and the crowd are life size; in passthrough every scene floats.
- Frame time: no headset figure in its papers.
- Untested or unheard here: everything in a headset, and both recordings.

## The living ovary (`packages/ovary3d/`, a story package on the Experiments set)

*The aging ovary* (`packages/ovary`, unchanged) remade: an ovary keeps a diary, and two computer readers learn to read it.
American spelling. Eight chapters (6:38): the egg, the store, one month, 255 people, a thin slice, two readers, fifty
years, side by side; then explore mode (Fifty years, One month, The page).

- Papers: `README.md` (what is measured, drawn and made up), `src/README.md` (scenes, rules, tools).
- Sets: `egg`, `organ`, `room` (inside the ripe follicle), `mark` (the scar), `people`, `bench`, `page`, `grove`, and
  `place` (the surrounds). The numbers are `ovary`'s own (`sets/data.js` adds what is counted from them).
- One light goes through: the egg, the scar it reads, the first slide's lamp, the bench's lamp, the last scar, then the
  egg again. A warm light (`GLOW`) fills the gap where one scene goes before the next comes.
- Fades: a solid fades into the colour of the place behind it (`vBk`, `fxBack`), not into air. A scene goes, then the
  next comes. The exceptions, each scene at its own place: ovary and page, page and ring, ring and ovary overlap for a moment.
- Shaders: the program texts are made short and woven by `lean.mjs` and `merge.mjs`, written by `shaders.mjs` to
  `data/shaders.bin` with their costs, then asked for one at a time while loading. Run it after a look or timeline change, or one to the shared light and makers.
- Budgets (one scene standing): 140,000 triangles, 16 draws, 1.6 shaded layers, one see-through; under 200,000 at a
  hand-over; about 10 programs; a model file under 2 MB, the package under 14 MB. Nothing nearer than 0.35 m to the seat.
- Measured on q3x, not worn (`docs/headset-runs.md`): part 142 (first rough version): opening 15.1 s at 72 Hz with 141
  late frames. Part 144 (second pass): first opening 26.4 s, kept 10.5 to 11.4 s; at 90 Hz all chapters but about five
  seconds coming into the hall (about 100 s in); GPU mean 54 to 89 %. Part 145 (calm loading): first opening 29.9 s,
  kept 10.5 and 10.7 s with 7 and 8 late frames, the first second just short of 72; 72 everywhere, 90 but for the same
  five seconds. These were trial copies; later changes are unmeasured. Untested: worn, two people; voice and sounds unheard.
- May not change: no trend, comparison or score chart; one model fades out before the next comes (the overlaps above are
  as built); no GTEx ids, donor details or images; every donor slice is a drawing; no slide in the ring can be picked or
  given an age; the hedges on the counts, the network and the trees.

## One ordinary morning (`packages/exposome3d/`, a story package on the Experiments set)

*Invisible threads* (`packages/exposome`, unchanged) remade: a breakfast before sunrise, one molecule from burnt toast
followed to a gene, and a spider's web in the window that was there all along. British spelling. Eleven chapters (8:58 in the
recording): morning, shelves, one molecule, your genes, two strangers, threads, blood, the web, ozone, Europe, dew; then
explore mode.

- Papers: `README.md` (what it is made after), `src/README.md` (how it is built and looked at), `src/SPEC.md` (the design),
  `src/notes/<set>.md` (what is data, what is drawing, sources, cost).
- Sets: `table`, `hall`, `entry`, `genome`, `pair`, `fall`, `clot`, `web`, `airway`, `europe`; the end is `table` at sunrise.
- Words and movements: `src/script.mjs` and `src/script/<chapter>.mjs`, each movement on its spoken line, so it moves with its
  words; `node tools/story/score.mjs exposome3d` writes the timeline (`tools/story/README.md`, "The script").
- Fades: a solid fades into the colour of the place behind it and still hides what is behind it, so at a hand-over the old
  scene goes first, then the next one comes.
- In a headset only, a flat scene (the room's wall, the web) turns aside, or it would stand through the text panel: a set's
  `xrTurn(v, q)`, applied by `xrAside` in `src/engine/e5_xr.js` (from the story's `frameView`); the page keeps its angles. `src/panel.mjs` measures how
  much of the panel a scene hides, `node tools/story/seat.mjs exposome3d` how near anything comes. Run both after a change of view.
- Budgets: 140,000 triangles an eye (at the limit around 174 s), 16 draws; joins under 200,000; `node tools/story/cost.mjs exposome3d`.
- Measured on q3u, not worn (`docs/headset-runs.md`, part 151): 117 pictures a second at 120 Hz over the whole story, no
  five seconds under 114. **Open: the very first opening**, 14 to 17 s, falls to 17 to 42 in its worst second while the
  card shows; a later one, 9 s, to 71 and 110. Untested: worn, two people in a room; voice and sounds unheard.
- May not change: never "causes"; a touch, a closeness in the web, "more common where"; no brand, no health advice, no
  patient data; what is ours says so (the web's shape, the plumes, the newcomer in clay); the cell skin's author, Suman
  Samantray, stays in the credits (CC BY 4.0).

## Inside us (`packages/inside/`, a story package on the Experiments set, its first card)

A woman and a man in a hall in Vienna, closed, opened or of glass; one zoom without a cut from the globe over the city into nose, heart, liver, arm or brain, down to one molecule, with a network at the sizes that have
one. No clock and no voice: `collab.state()` is the place (`at`, `lw`, `look`, `net`, `sel`, `who`). British spelling. Everything a builder needs: `docs/body-explorer/README.md` (where it stands, what is half done,
the owner's round), `src/README.md` (the files), `src/SPEC.md` (binding), `src/notes/open.md` (weak and unchecked). Its `order` (210) puts it first on its set and makes it one of the app's own; the page's card shows its `icon.png`.

## The stowaway (`packages/infection/`, a story package on the Experiments set)

How flu reaches you, in one shot without a cut: one virus from the world's airline network to the arrivals hall of Vienna's
airport, into a nose, on to a cell, into its nucleus and out again; then the same way with one link cut at every scale. British
spelling. Eleven chapters (7:03 in the recording); then explore mode.

- Papers: `README.md` (sources and their terms), `src/SPEC.md` (the design, the budgets, what the headset taught), `src/notes/<set>.md`.
- One world in metres (`src/sets/world.js`); the view's way through it is a function of one number, `trip_at`, story seconds
  (`src/sets/way.js`, written from `src/script.mjs` with `timeline.json` and `text.json` by `node tools/story/score.mjs infection`: edit
  the script, never those three). The way itself and its ruler are engine parts (`wayPath`, `wayRuler`).
- Sets: `globe` and `planet`, `fog`, `hall`, `head`, `carpet`, `cell`, `virus`, `core`; the outbreak in `epi.js`.
- Two colours mean something and nothing else uses them: `#ff4d6d` carries the virus, `#46d9ff` is a link that is cut.
- Measured, not worn (`docs/headset-runs.md`, parts 154 and 155): 90 Hz in all eleven chapters on q3x; at 120 Hz on q3u 81 to 99
  from *One breath* on, 63 in the slowest five seconds. Voice and sounds unheard.
- May not change: the outbreak is a model, no forecast; no patient data; BodyParts3D's credit line travels with the head.

## The one that got away (`packages/soil3d/`, a story package on the Experiments set)

*Holding on to nitrogen* (`packages/soil`, unchanged) remade in one shot: a grain of fertiliser, one of its atoms, the microbes
that pass it on, a wheat that holds on to it, and the field trial. British spelling. Eight chapters (5:14 in the recording);
then explore mode with four views (`src/SPEC.md`, section 10).

- Papers: `README.md` (sources, what is measured and what is ours, what is never said), `src/SPEC.md`. Built as *The stowaway*
  is (`src/script.mjs`, `wayPath`, `wayRuler`), its light copied from there and adapted; the lens is shared.
- Data: `soil`'s `data.js` and `sdata.js`, taken by the build as they are; nothing is worked out anew (`src/test-data.mjs`
  holds it). The soil rules of `AGENTS.md` (Science and wording) hold here too.
- Measured on q3x, not worn (`docs/headset-runs.md`, parts 154 and 156): every chapter 88 to 90 pictures a second at 90 Hz, no second
  under 77. `node tools/story/opening.mjs soil3d` holds how long a load step may
  run (14 to 41 of its turns over 15 ms on a processor six times slowed, limit 90; mark a slow helper `/*cut*/`, `src/SPEC.md`,
  section 4). Voice and sounds unheard.

## Draw lab (`packages/drawlab/`, a test bench on the Experiments set)

*Draw lab: hidden balls* (since 10 December 2026 on the Experiments set, no `order`, kick *For you to judge*: the owner
could not find it in the headset; its explore mode opens on the scene *Hidden balls* after the 8 s title, or at *Explore*
(`X.scene`, the balls before; every bench plan picks its scene by a `ctl` step after each open), and its card and title
panel say so: switch the cuts and give each a verdict, plan row HB. Before, `list: "hidden"`, opened only by `#drawlab`,
`HOST.go('drawlab')`, the Stories screen in developer mode or the bench, which all still open it by its key; `needs` 321;
step 4 of `docs/plan-2026-12-06.md`, slice P1-2, 6 December 2026):
one scene for each kind of drawing, each with a ladder of counts, measured on the headset by the plan
`bench/plans/drawlab.json` (about 19 minutes in three jobs, each starting at an open, by hand only: `node tools/bench/bench.mjs run
bench/plans/drawlab.json`; written from the ladders by `src/plan.mjs`, `--check`). Its numbers are meant for the shared drawing parts' defaults (step 10) and the drawing rules
(step 5). Its brief is `src/SPEC.md`; the scenes, ladders, the picture page and what the bench cannot show `src/README.md`.

- Scenes (`src/sets/`, `LAB.LADDER`): balls (10k to 400k: instanced spheres of 20 or 80 triangles, ppicell's impostors),
  molecules far, middle and near (ppicell's crowd: coarse balls, its `.mol` models at level 2 and 0, fetched from
  ppicell's package), labels (10 to 200: a sprite each or one draw), meshes (10 to 200: each its own, merged, instanced),
  lines (1k to 60k: 1-pixel lines or ribbons, added up or opaque), points (1k to 100k: glow or discs, three sizes, one
  the discs as large as the glow), picture points (1k to 30k: a page each up to 8,192, KTX2 ETC1S or uncompressed RGBA,
  two sizes, the level from the pixels as `NETD` takes it or one a point). Every count control starts with *None* (the
  baseline; the default stays the first rung). Each scene fills a ball of radius 1, 1.2 m across in a headset (`xrSize`).
  A rung only changes what is drawn of buffers built at the top rung during the load (`prep`, a 25 ms slice a step);
  only the picture way on show holds pages, sent to the card a page a frame before any measure.
- Build: `src/build.mjs` pastes ppicell's `structs.js`, `balls.js` and `crowd.js` (cut before `SETS.crowd`) as Protein
  crowds does, and its models' titles and credits (`MOL_INFO`); rebuild after a change to any of them. The picture page
  `data/page.ktx2` (2.0 MB) is made by `src/page.mjs` from a seed (`--check`, about 35 s); its test `src/test-lab.mjs`
  checks the ladders, layouts and the plan's steps.
- The scene is a control (`scene`, first in every scene's `ctlsOf`), so the bench's `ctl` step switches scenes;
  `collab.state()` is `{ v, tab, scene, ctl: { <scene>: { n, <way>... } } }`. Every param but the fades jumps (`STEP`);
  explore mode does not sway. Each scene adds an unseen object whose bounding sphere is its ball (`LAB.extent`), so the
  bench's near and inside views find it (the near view puts the head inside the ball, 0.42 m from its middle). A hidden
  control `ready` (never on a pane or in the shared state) has its one option `yes` only while the scene draws what is
  asked (pictures all on the card, models in): the plan sets it before each picture-point measure, so a measure of
  stand-in discs shows as a failed step. Hidden objects skip three.js's matrix walk (`LAB.lean`).
- Step 10 (slice P1-6, 7 December 2026): the balls, the three molecule scenes and the labels' one draw draw through the
  engine's shared drawing parts (`BALLD`, `MOLC`, `LABELD`; the seeded maths and load slices through `MATHS` and
  `SLICE`: `tools/engine/SPEC.md`, "The drawing parts"), the lab's own drawing kept beside them behind the bench switch
  `drawlab.parts` (1, the parts, by default) and measured against them by `bench/plans/drawlab-ab.json` (one job, about
  12 minutes, by hand only, also the far scene's mixed crowd and the labels on small pages, measured by themselves; `src/README.md`, "Drawn through the shared parts (step 10)"). No other story takes the parts yet; since v351 and v352 the cell and protein starters do (`BALLD`, and `MOLC` for the protein one), and since 10 December 2026 their examples `starter-cell` and `starter-protein` (below).
- `node tools/packages/check.mjs packages/drawlab --load` passes since it is on the Experiments set (10 December 2026). While
  hidden it failed at the shell's `HOST.openPicker` (`focus` of null): the check's index held only the hidden package, so its
  Stories screen had no card (a hidden copy of hello failed the same way, 6 December 2026); `check.mjs`'s hidden branch, or a
  null guard in `index.html`, is still for a release to choose before another package is hidden.
- What its listing brings: the service worker takes its `main.js` at install and *Take all stories* its 2.0 MB picture page
  too (hidden packages it left out); the performance run's run-through (`HOST.stories()`) and `bench.mjs whole all` now
  play it, and the six starters' examples (seven stories more), its explore stretch the hidden balls' first crowd (100,000,
  cut *Before*). Leaving drawlab out of the run as `hello` is (`perfrun.js`, `k !== 'hello'`) was a shell change (`MODS_FP`,
  a new `VERSION`; since `extras/perfrun/`, row 10's fourth step, a change to that extra alone), left for the owner to choose; `bench/plans/after.json` and `dev.json` name their stories by key and
  are unchanged. It has no `order`, as hello, cellstress and crowds, so its card stands after the ordered Experiments, by key.
  With one it would be one of the app's own (`app: true`), whose smoke block (by its key) asks what a narrated story has:
  tried on 10 December 2026 with `order` 210, the block `drawlab` failed *slideshow* (`AUD.pos()` of a null `AUD`: no
  recording) and *sound effects* (no cues), its six other steps passing.

## On the blanket (`packages/picnic/`, a test scene on the Experiments set)

*On the blanket* (kick *One person, life size*, `list: "experiments"`, no `order`; the Cloud Forest test scene, plan row CF,
stage A; design: `docs/history/cloud-forest-picnic-design-2026-12-20.md`): a test of how real a scene can look in a headset.
One person asleep on a tartan blanket in a park in the evening sun, life size at your feet. A held moment of 48 s with
panel lines only (no narration, no sound): the park (0 to 16 s), coming closer with four labels (16 to 32 s), how it is
made (32 to 48 s), then explore mode. Details: `packages/picnic/README.md`, `src/README.md`.

- **Sets**: `meadow` (ground, grass, flowers, park, sky), `rug` (the blanket and the picnic things), `person` (skin, hair,
  cloth). `src/sets/look.js`'s `PLOOK` holds the shared uniforms and the GLSL chunks: tone writes sRGB itself (never
  `renderer.toneMapping`), the glint is made in world space, the shade and sun-visibility bakes are read from
  `data/scene.bin`, made offline by the generator `src/data/gen_scene.mjs` (`--check` compares its hash). Rebuild: `node
  packages/picnic/src/build.mjs && node tools/packages/scan.mjs`.
- **Life size**: its own `e5_xr.js` after the tutorial's floor (the floor plane where the session gives one, else 1.6 m
  below the head); the grip carries the panel, never the scene. In AR everything but the sky shows. Its own `e2`, `e5`
  and `e6` files, `e6` a whole copy of the default panel parts with the picnic's own hint.
- **Look tab** (explore mode): this device's own `PLOOK.X`, never in `collab.state()`.
- **Bench**: the switches `picnic.glint`, `tone`, `ao`, `detail`, `sss`, `grass`, `far` and `look`, read every frame
  through `HOST.bench.ab`; the routine plans skip it (`bench/plans/after.json`, `dev.json`, their `skip`).
- **Budgets** (measured headless): about 129k triangles, 11 draws, 11 programs, no blended layer, `scene.bin` 3.4 MB;
  untested on a headset.
- **Credit**: the techniques are from Cloud Forest by Robin Witzner (MIT), rewritten in our own code: no code, images or
  sound of theirs. The credit is on the last panel and in the Scene tab.
- **Test**: `packages/picnic/src/test-picnic.mjs` (`docs/agents/testing.md`), and `test-data.mjs`.

## The starters' examples (`packages/starter-*`, on the Experiments set)

Six packages made on 10 December 2026, one from each starter built since v347, so that the owner can open what each gives
from a card in a headset (the owner: "i just checked in the headset and could not find the new things ... can you add
these to the experiments?"). Each was made with `node tools/packages/new.mjs <key> --<kind> --title "<title>" --build`;
its `src/` is the starter's own, untouched. Written by hand: `story.json` (kick *Story starter: ...*, a colour of its own,
its sentence, `len`, `"list": "experiments"`, no `order`) and `README.md` (who made it, what it shows, its data and
permission, no narration). Listed, so its build sealed `src/shape.json` (v 1): a change to its shared state now needs a new
`COLLAB_V` (`tools/engine/story.mjs`, the v rule). No recording: each plays the starter's words on its own clock (a 404
for `audio/narration.mp3` is expected; `node tools/voice/narrate.mjs <key>` would give it a voice). No miniature and no
`icon.png`: a plain tile and no station model.

| Key | Title | Starter (plan row) | `needs` | What it shows |
| --- | --- | --- | --- | --- |
| `starter-net` | Starter: a network | `template-net` (V3) | 350 | a made-up small world of 300 nodes on the shared viewer (`netSet`), ring to springs, its hub |
| `starter-cell` | Starter: a cell | `template-cell` (S1) | 351 | the shared model cell room by room, 26 proteins where each is documented, p65 into the nucleus |
| `starter-protein` | Starter: proteins | `template-protein` (S2) | 352 | ubiquitin far, middle and near, a made-up crowd of four PDB structures (`MOLC`), tubulin's pair; `models/` copied from ppicell |
| `starter-body` | Starter: the body | `template-body` (S3) | 353 | lbi's figure as a PET scan with twelve of micro's organ models, one system alone, one organ brought out |
| `starter-zoom` | Starter: across scales | `template-zoom` (S4) | 357 | one zoom from the Earth to a person in Vienna, a liver cell, a crowd and one protein, a scale bar on screen; `models/` copied from ppicell |
| `starter-data` | Starter: data and sources | `template-data` (S5) | 360 | made-up rain at eight gauges, each number looked up with its source (`DATAK`), the Sources tab |

- Checks: `node tools/packages/check.mjs packages/<key> --load` (no warning on 10 December 2026) and
  `node packages/<key>/src/test-data.mjs` (`tools/test-own.mjs` runs them); the smoke block *packages order* checks their cards on the
  Experiments set; no smoke block opens, plays or explores them (only `check.mjs --load` does). A page's picture right at a
  chapter's start shows its panel empty, or its heading faint, until the chapter's lines come (0.6 s and more in, by the
  timeline): not a fault (10 December 2026, seen at the chapter starts of net, body, zoom and data). No `order`, as hello, cellstress and crowds (their cards after the ordered Experiments, by key): with one
  each would be one of the app's own, and its smoke block by its key failed on 10 December 2026 only at *slideshow*
  (`AUD.pos()` of a null `AUD`: no recording; its seven other steps passed). Give one an `order` once it has a voice, or
  guard that line of `tools/smoke.mjs` first. `tools/engine/all.mjs` rebuilds them after a shared part's change, as any story.
- `starter-film` (*Starter: a film*, 26 December 2026, from `template-film`, `needs` 407, among the earlier stories: `"earlier": true`): *Four seats for
  oxygen*, one way of the view from a red blood cell down to one haemoglobin and its four seats and back, 1:20, its own model file
  (`data/blood.bin`, made by `src/models/blood.mjs`). Its checks are the film's too: `node tools/story/all.mjs starter-film`. Its sources:
  Evans and Fung 1972 (the cell's shape), Protein Data Bank 2DN1 (CC0). Untested in a headset; sounds unheard.
- A starter's later change does not reach its example (`new.mjs` copies the template once; nothing pastes it). To show a
  newer starter, make the example again from it (the old folder moved away first: `new.mjs` writes only a new folder) and
  write its card and README again; never edit its `src/` towards the template by hand.
- Their data: made up, or the app's own parts (lbi's figure, micro's organs, ppicell's structure files, the airports globe's
  land), with those stories' permissions (`docs/data-and-permissions.md`, the starters).

### The review's two examples (`exring`, `exhubs`)

Two more packages on the Experiments set, made on 20 December 2026 for the second modularity review (the owner: "i want to see
these example stories in the end"; Experiments cards, packages only, no shell release; on 20 December 2026 the owner chose to
keep them for good, as the templates' worked examples). Each was built by an agent who followed only
`tools/packages/AUTHORING.md`, from a template made by `new.mjs`; what building them showed is in `docs/history/review-2026-12-20/` (`hands-on-exring.md`, `hands-on-exhubs.md`). Unlike the
starters they have two languages (English and German, every string in both), a synthetic voice in both (rendered with
`tools/voice/`, unheard), a shared control and a test of their own (`src/test-data.mjs`); each `story.json` has `"list":
"experiments"`, `needs` 350, no `order`.

| Key | Title | Template | `len` | What it shows |
| --- | --- | --- | --- | --- |
| `exring` | A ring of neighbours | `template` (the plain one) | 1:14 | a made-up town of 1,500 dots, then 60 people in a ring each knowing 4 neighbours and six long-distance shortcuts: the average number of steps falls from 7.9 to 4.4, the longest from 15 to 10; explore has a shared Shortcuts slider (0 to 12) |
| `exhubs` | Hubs | `template-net` | 1:18 | a made-up scale-free network of 320 nodes and 637 links, a hub with 48 links, a ring eased into springs; explore has a shared Links switch |

- Their data: made up from fixed seeds, computed when the story opens (`src/sets/data.js`); no permission needed. Each one's
  numbers are computed from the data it draws, and `src/test-data.mjs` holds them (15 and 19 checks on 20 December 2026).
- Played whole on q3x and q3u (AR, 120 Hz): `docs/headset-runs.md`, part 116. A late fix to `exhubs` (`bc82240`): two pairs
  of sentences in the last chapter were drawn on top of each other from 55 s, because the first two line events of a
  `turns(...)` cell had no `dur`; the build and `check.mjs --load` had passed it.

## Why a leaf is green (`packages/greenleaf/`, a story package on the Experiments set)

A film of 1:25 in three chapters (26 December 2026), made from the author's guide alone, among the earlier experiments.
Sets `leaf`, `grana`, `plate`; PDB 1RWT and textbook sizes; British spelling; synthetic voice. No scientist has read it.
Untested in a headset.

## The design room (`stories/design.js`) is built the same way

Parked since v217 (the owner, 26 November 2026): out of the app, no longer in `STORY_EXTRA`, built only by hand. Its
built file `stories/design.js` is not in the repository since 3 December 2026 (the owner: "drop stories/design.js"), and
its sources `tools/design/` were deleted on 7 December 2026 (the owner's word; git history keeps them; its catalogue
`props.json` is now `tools/lowpoly/props.json`). What follows describes it as it was.

`stories/design.js` (the props table) was generated from `tools/design/` (`node tools/design/build.mjs`, `--check` as
for the tour): the shared kit (`tools/engine/kit.js`), the shell's own props' cards (`DESIGN_CARDS`, made at build time
from `tools/design/props.json` and `tools/lowpoly/shell.js`: none yet), one set (`sets/table.js`) and engine parts
adapted from the flock's (the shared-room, headset-setting and subtitle lines copied unchanged). `tools/design/SPEC.md`
is the contract. Since v190 the stories' miniatures and their cards are the packages' own (`packages/<key>/minis.js`,
from `src/minis.js` and `src/props.json` by `node tools/lowpoly/build.mjs`; `tools/packages/SPEC.md`, "Miniatures"): the
room loads every listed package's file before it lays out the table (`HOST.lowpoly('*')`, at most 8 s, `takeCards`), the
packages in the table's order before v190 (`TABLE_ORDER`), any other after them, so a new package's miniatures stand on
the table without a rebuild here.

- **Not one of the stories** (a table with the low-poly versions of all props): its entry is in `STORY_EXTRA`, so it is on no Stories screen and not counted;
  `#design` or `HOST.go('design')` opens it, and `tools/release.mjs` lists it in `version.json` (live updates swap it).
  No narration and no chapters: it opens straight into explore mode, the table; its one short intro line (6 s) plays
  for a new wearer or Intro, and its end never starts Repeat.
- **The table**, life size like the flock's land (1 unit is 1 m, the floor 1.6 m under your eyes in a headset): round,
  2.3 m across, its top at 0.86 m and its middle 1.55 m in front of you; a plate per story round the rim in the story's
  colour with a place card (kicker and title), its miniatures (12 cm, from its package's `minis.js`, built a few per frame so the
  table fills in without a stall) on rings from the rim in; in the middle the stage, where the picked prop stands 40 cm
  tall and turns. Lit as the props are (sky light, a light over your shoulder, a cool rim light), dark navy.
- **Few draws**: each miniature is merged as it is built into at most two meshes (`mergeMini` in `sets/table.js`: its
  opaque parts and its see-through ones), every part's colour and look carried per vertex (`aMat`: its material's
  colour, roughness, metalness and its glow in its own colour; `aSee`: its opacity and whether it adds its light), drawn
  by two `MeshStandardMaterial`s shared by every miniature (`miniMat`, their shaders patched in `onBeforeCompile`; the
  see-through one premultiplied, so a part that adds its light, haze, leaves what is behind it as it was, its alpha too);
  a two-sided part is doubled with its faces and normals turned, so both stay one-sided, and see-through parts keep their
  order (glass before haze). The plates, their glowing edges, the place cards' faces and backs and the homes' discs and
  rings are one mesh each (`merged`), and what never moves has its matrices worked out once (`still`). The picking
  proxy, the hover rings and glow and the stage's copy (`clone()` of the merged group, its own matrix updated again) are
  as before. Measured in a pretend headset: 70 draws an eye (from 235), 1.5 ms of script a frame (from 4.4), 313
  objects (from 573), pictures of the table, a plate, from above and the stage as before (under 1 % of pixels apart,
  the stage's turning prop aside). How the merged miniatures look on a headset is untested.
- **Pointing** at a miniature (the mouse, a controller's ray, a hand) lights it and shows its name; a click, the
  trigger or a pinch puts it on the stage and its card on the panel (Prop: its name, story, what it shows, size and
  frame, params with range and meaning, named views, what reuses it, source and manifest; All props: every story's
  props to pick from). In a headset the grip picks a miniature up (it follows the hand and, free moving on, turns with
  it), both grips size it, let go it stays; *Tidy the table* puts them all back. On a screen the camera goes round the
  table (drag, wheel; View: the table, the stage, from above; a story's heading flies to its plate).
- **Shared rooms**: the same hook lines as every story. `state()` is the prop on the stage and one top-level field per
  miniature moved by hand (`[x, y, z, qx, qy, qz, qw, s]` in the table's frame, rounded), so two people moving two
  miniatures both keep theirs; no effects; `view()` null. In a room it is a station like a story's, placed from the
  headset's menu (*Design room here*) or the page's Shared dialog, never by Arrange all ("Shared rooms": "The design
  room in a room"); outside a room the menu's *Design room* opens it. Its station's icon is its own miniature,
  `design.table` (skipped by `tools/design/build.mjs`, as are the shell's circles' icons, `all.stories` and `all.lobby`:
  not props on the table).


## A free head (v280 to v282)

- **What the fit is.** In a headset a close view would bring a scene right up to your eyes. So its scale is capped: no
  part that keeps clear comes nearer than 0.35 m to one point. Endo, nmd and the exposome do it by the sampled
  keep-clear (`keepClear` on their sets, `xrCap~2`, `XR_NEAR`, the sampler `xrPrep` and its load step, `xrClear` in
  `tools/engine/e5_xr.js`); the dive (In a ball) and zoom by caps of their own (`src/engine/e5_xr.js`: a reach of
  `ZXR.reach` view units). cdk5 has no cap since v287 (the owner, 5 December 2026: "remove the keeping it 0.35 from head
  as we already removed in the other stories"): its closest zoom is what its view asks, and a head coming in changes
  nothing there either. Standing inside (cdk5's map, the exposome's cloud: the engine's `xrStandIn`) is left alone by the
  fit: you are meant to be inside.
- **What it is fitted to (v282).** The point is where your head was when the scene was placed: the rig's origin, since
  `xrRecenter` (a session's start, Recenter, a new wearer) sets `GL.rig` at the head, and an anchor's Place again does
  the same. The scene is taken where the story puts it (`XR.globeBase`, facing that point, the view's turn), not where
  your hands moved or turned it; the size your hands give (`XR.size`) multiplies what comes out. So standing where you
  were placed every close view measures as in v279 (endo's receptors 0.39, nmd's sarcomere 1.62, the exposome's cell
  0.86, the dive in a ball 0.43, zoom 0.62; cdk5 0.83 until v287, 1.74 since), and a head that then leans in or walks in changes neither the
  scale nor the place. The fit still follows the view as it changes (quick in, slow out). `xrClear` is run again only
  when the view or the sets on show change, or every 0.2 s for parts that move (`XR.fit`), not each frame. cdk5's cap
  (until v287) never read the head (it took the eyes at the placement distance).
- **What was tried and taken back.** The owner, 4 December 2026, after trying v279: "some stories like all the way in
  have something built in that moves things away when one comes close with the headset, i do not want that ever since
  all the things should be freely explorable". v280 took the fit out altogether (close views came up at full size, the
  wearer often inside the scene from the start); v281 took out every fade, hide and size limit near the eye too (the
  dive's clear ball in Around you, cdk5's `eyeFade`, topology's cells, the guide, the tour's swarm and more). The owner
  then: "maybe i said it wrong before, i do not want visual changes, just in some cases the story model moved away when
  ones head got close"; of close views, "it should be like before so if these were in front before make it like that
  again"; of the dive's clear ball, "Put it back as before". So v282 brings every look and the fit back as v279 had
  them, and only takes the live head out of the fit.
- **The animals stay.** Asked on 4 December 2026 about what v280 left (parts that fade or stop being drawn at the eyes,
  and the animals that steer clear of a head), the owner took the parts out (v280 and v281, brought back as they were by
  v282) and chose, of the two answers offered for the flock's birds and the pass story's fish and sharks, "Keep it". They keep steering clear of a
  head and hands, a standing exception to "nothing moves away because a head comes close"; add no new behaviour of that
  kind (`docs/history.md`, 4 December 2026).
- **Why.** What moved away was the fit following the head: in v279 a head 0.8 m into a close view shrank the scene to
  about a ninth (the dive and zoom) or a fifth (nmd), and 1.5 m in to a twentieth. The fades near the eye are how a story looks close up;
  the owner wants them. The smoke block `free head` checks both halves (and that cdk5's closest zoom is unfitted).
- **Nothing vanishes near the eye (14 December 2026).** The owner's voice note from the event's venue (11 December,
  cdk5's chapter 3 in a Quest 3): "the small networks vanish when I move in with my head like the networks did before.
  That shouldn't happen." Asked where fades still were, the owner chose *Take out the hides*: "Everything that makes a part
  vanish near the eye goes in those eight stories, the dive's clear ball included; the gentle dims and size caps that hide
  nothing stay." What went and what stayed, story by story (each set's `.md` says it too):
  - **cdk5:** `eyeFade` (the core's proteins gone at 0.35 m) and the net's near fade of points and links out; the core
    takes no eye. Kept: the veil (keyed to the line of sight to the map's centre), the depth cue, the net points' 1.1°
    cap, the kit's 160 px point ceiling (`packages/cdk5/src/sets/core.md`, `net.md`).
  - **dive:** the clear ball (`diveCh`, `diveHd`, the room's and the lobule's discard about the live head) out; the
    nucleus clouds' depth fade (0.42 to 0.63 m) and the nucleus and park size fades stay but are measured from the seat
    (`DIVE.sur.seat`, `uDSeat`, `diveSeatZ`, `diveSeatPx`), never from the live head: deleting them broke the 0.35 m rule
    from the seated eyes (check K); a park shadow stops at 320 px, inside its sprite (`packages/dive/src/SPEC.md`).
  - **zoom:** tissue's near fade out; its 420 px cap stays.
  - **lbi:** tissue's near cull and its flight fade out, its size fade now a 250 px cap, the edge-on close cell dimmed
    to 40 % instead of faded; DNA's near fade out, its 160 px cap stays (`tissue.md`, `dna.md`).
  - **topo** (its `look.js`, which soil and cdk5 paste, though only topo builds cells): the H&E cells' near fade out; a
    cell nearer than four radii keeps the size it had there (the cap from the eye's distance to its centre, so a cell
    beside or just behind the eye stays drawn).
  - **tutorial:** the guide's hide within 0.35 m of its head out; its dim within 0.6 m stays (`guide.md`).
  - **nmd:** the computing field's disc fade and the cold aisle's dust fade out; a disc nearer than 0.55 keeps its size
    there (view units, so at any world scale); the dust keeps the kit's 160 px cap (`hpc.md`).
  - **pass:** the light shafts' fade to nothing within 0.6 m is a dim to 35 % (the one hide that became a dim, so a
    shaft at the eye does not wash over the view); fish and sharks steering round a head untouched (`fish.md`).
  - **endo:** the junction glass's near fade out with no floor (additive, 1 to 3 % face on); the cut face's 25 % dim stays
    (`syn.md`).
  Kept everywhere: PET's shrinking scan points and the exposome's size cap (they shrink, never hide), the flock's birds
  and the pass story's fish (behaviour, not a hide). The robots backing off a head was not asked. A ball, cell or disc
  is still clipped whole once its middle passes the eye (point impostors and flat quads have no inside).

## Frame time in a headset: what cost frames and the rule each left (v234 to v237)

Five rounds on a real Quest 3 (120 Hz, so 8.33 ms a frame; Quest Browser 157), the owner, 29 November 2026: "Note down all
the performance fixes so they do not happen again in future stories." Each rule below was a measured fault; the engine
(`tools/engine/`, so every built story) already keeps it, and the second half of each says where. The three once hand-written
stories (airports, proteins, spatial) take them from the engine too since December 2026. The exposome's and crowds' numbers are also in their sections above and in
`packages/crowds/src/README.md`.

**Which headset counts.** The rules here are the Quest 3's; the app is optimised for it (later perhaps the Quest 3S too).
The Quest 2 is not officially supported (the owner, 8 December 2026): the bench has two, a slow frame there is noted and
never a fault to fix, and nothing is cut back for it.

**Never draw into a layer of an array picture without reading it back on a headset** (26 December 2026, `inside`): `blitFramebuffer` into a layer of a `TEXTURE_2D_ARRAY` leaves zeros on the Quest 3's driver, with no error and
right on every computer. Draw into a plain picture, then `copyTexSubImage3D`, or let `generateMipmap` do it (headset-runs.md, part 160).

**Healthy, and what is noise.** Healthy is a mean of 8.33 ms, a p95 of about 9.1 ms and 0 to 5 frames missed of 1,200 (10
s). Missed counts move by about 25 % between identical runs, so judge a change by a gap that is clearly larger (22 missed
against 2 was real; 8 against 5 was not) and repeat a run three times. The Quest has no GPU timer: the cost of a thing is
found by taking it out (a bench script that hides it, or makes it tiny) and watching the mean; a mean that falls to 8.33
when pixels are cut is fill, one that falls when vertices are cut is triangles.

**Panels (the HTML twin drawn on a canvas card)**
- Never send a whole card to the graphics chip while a story runs. One `texImage2D` of the 1024 x 1200 canvas cost about
  0.75 missed frames (four a second: 20 to 31 missed of 36; the same card as a 300-row band 6; clipped to the band 1 to 4).
  The cost is the fresh pixels repainted and sent, not the call. Repaint and send only the band that changed: text fades
  (`panelFade`, clipped bands), a small patch (`panelPatch`), the foot's clock (`XR.foot.tick`, a `texSubImage2D` of its
  band), the crowds' `readPatch` and the robots' `livePatch`. The engine does the first three for you.
- In a paused control a canvas drawn and uploaded in one frame cost a frame: Chrome rasters it later, in its GPU process,
  and the upload (or Sharp text's layer copy) waits for that raster mid-frame. The engine can draw the main card and the
  foot in one frame and upload them in the next (`engine.split`, v401, off by default since v402; `docs/agents/shell.md`, "A card painted in one frame, sent the
  next"): on q3x a chapter's card drawn and uploaded together was 8.1 ms over six frames in airports and a missed frame
  in 7 rounds of 8, split 1.4 ms and none; uploading before the render in the same frame did not help. But across real
  chapter changes (the q3x A/B of 21 December 2026, `docs/headset-runs.md` part 126) the split lost by the missed-frame
  rule in all four rounds (0.15 missed a second pooled against 0.014, a few single frames of 40 ms and more only with it
  on), so its default is 0 since v402 and the rule is not established for a playing story; the switch stays for trials.
- Put what changes every frame or second in the part of a panel's signature after `\u0001` (`sigMain`, `sigFoot`: the
  foot's second sits there), never in its first part: the first part means "repaint the whole card". Live numbers (frame
  rate, counts, a clock) go to a patch at most once a second. The crowds' read-out was in the first part and sent a full
  card about 16 times a second; the robots' live numbers did 50 of 62 missed frames in a chapter; the ovary's foot, which
  held `floor(APP.t)`, sent a full footer every second.
- `panelTick` returns early when the signature is unchanged, and counts its 60 ms from every look, changed or not (it built
  the signature string every frame before). Hover on a panel may lag 60 ms; do not add your own per-frame signature.
- Do not move a panel's canvas to the CPU (`willReadFrequently`) to save the upload: on the ovary it was far worse (83 and
  95 missed, 108 ms frames). Only the small label canvases are CPU canvases.
- No address, title or other page change in a headset frame (v273): `HOST.setUrl` at each opening and closing of the
  Stories screen cost under 1 ms of script but made the browser miss the next frame (16 to 19 ms on the Quest 3, every
  time; `docs/headset-runs-2026-12-03.md`, part 9). In a session the shell now leaves the address and title for its end.
  A thing whose cost lands after the frame shows only as a frame late with the story's own work small: take it away to find it.
- A texture the renderer draws for the first time costs the frame after (the fresh page's seventeen cards: 25 and 27 ms in
  two tries, 9 ms in one with them drawn unseen beforehand): draw a
  new one once, unseen, ahead of time (the home's `warmTick`). A hover's light sent as bands (`texSubImage2D` of four
  strips and the mipmaps, v273's `P.hb`) was followed by a late frame on the Quest 3 (16 to 25 ms; one session, one story) where the whole card
  sent (`texImage2D`) was not (9 to 11 ms; part 10 of the same file), so v274 sends the card whole again and keeps the
  bands only behind the bench switch `home.bands`: measure a partial send against a whole one before trusting it.

**The pointer's label (`xrTip`)**
- The words change at most every 100 ms (`XR.tipT`; a fast sweep changed them about 45 times a second, each a redraw and an
  upload: ppicell's rays 22 and 16 missed per 10 s, 2 and 2 with the throttle). One label texture is kept for the session
  and its words redrawn in place (`labelRedraw`); it is hidden, not rebuilt, when nothing is pointed at. Made new at each
  hover change, a canvas drawn on the graphics chip stalled it. Any canvas the code reads back or uploads often gets
  `{ willReadFrequently: true }` (`labelTex`). The engine's `xrTip` does all this: call it, never make your own sprite. The shared label plate `labelPaint` has a pool flag (`L.pool`, with the stated function `labelPool`): it is the studio's own pool for its hover and selection labels (since v290) and no story sets it.

**Picking and walks**
- Sample once, at load: `xrLoadPrep` samples the sets that keep clear in 30 ms load steps (it cost 2 ms a frame, and its
  garbage, in a story's first seconds). Give a pick a time budget a frame (ppicell's network rebuild: 2 ms slices in a
  headset). Do not pick while values ease (the exposome's cloud refilled 9,764 places every 400 ms: 16 to 23 ms in one
  frame in ten for 4 s after explore opened, 5 to 9 ms a frame before that; now refilled once they hold still).
- No per-frame walk of every object. The studio walked about 1,150 nodes three times a frame (0.7 ms each; 600 hidden):
  it now walks the rig only when it or the scene moved, skips hidden subtrees (`walkItems`, `walkShown`) and the gizmo
  while it is hidden. A story with many objects: mark what never moves `matrixAutoUpdate = false`, keep containers that
  are off `visible = false`,.

**Draw calls (proven in a headset session, v240)**
- A draw-call saving counts only once it is measured in a headset session (the bench, or at least a pretend headset with
  a Quest-sized layer): a page is not a headset. The crowds' join of v237 took a million balls from 736 draws an eye to
  88 on a 1280 x 800 page, and did nothing on the Quest 3 (1,472 calls a frame, 11 ms of script, 50 frames a second): a
  Quest eye's pixels and field of view made every cell sub-pixel, so every cell was thinned, and thinned cells were never
  joined. The smoke test's pretend headset draws into the page's own small canvas (300 x 150 there), which hid it too.
- three.js r128 spends script on every object it draws, for each eye. Many ranges of one buffer and program: draw them in
  one call from `onAfterRender` on what three.js bound for an empty draw range (`WEBGL_multi_draw`, per-range values from
  a small texture), counted in `renderer.info`, with a loud fallback (the crowds: 16 calls an eye at most for a million).
- A budget a frame that the defaults keep by themselves (the crowds' Automatic detail: points both eyes), computed from
  the pose alone and continuous in it, so it neither flickers nor pops.

**Geometry and overdraw (the budgets measured)**
- Pixels cost, not only triangles: see-through things drawn over each other (threads, dots, skins with blending) are what
  the graphics chip pays for, and the cost rises when the object is nearer or brighter. A set that fades writes no depth
  while it fades (`fadeDepth`). Cut both: the exposome's skins went from 108,096 to 26,448 triangles (every sphere with
  half its segments, `halfSpheres`), its cloud draws 22,500 of 45,000 links and its cell 5,000 threads (7,000 went over
  budget whenever explore's sway turned the cell towards you). Measure at the worst view, not the first one: the cost
  moved with the sway's yaw, 8.33 ms in most poses and 9 ms in one.
- Fill when close (v239). The fixed view is not the worst: a head that leans in pays three times the pixels. The
  exposome's cell in explore mode (54 draws, 51,508 line segments, 37,632 points both eyes) held 8.33 ms (GPU 84 %) from
  1.73 m and inside it, but with the head a third of the way in (the bench's near view) ran 9.84 ms, p95 12.2, 37 missed
  of 1,200, GPU 97 to 98 %, script 2 ms: fill. Counted headlessly (every fragment that passes depth adds one, a Quest
  eye's 2064 x 2208 at 96 degrees), its layers per pixel went 0.61 to 2.80 from fixed to near, of which the threads 0.47
  to 1.28; the inside view had 5.2 layers, mostly skins, and stayed at 8.33. Long thin additive lines cost far more a
  pixel than skins: budget a scene's line pixels at its nearest view. From v239 to v267 the exposome
  (`packages/exposome/src/sets/near.js`) thinned threads from the story's distance in (a fixed per-thread number
  against a share kept, the view distance over `NEAR.line`, 4.2, or `NEAR.cell`, 5.5, at least 0.3; the kept ones as
  much brighter, so the light and the line pixels stayed what they were there; the cloud's indexed threads by a draw
  range over an evenly sampled order, all of them while something was lit), and its cloud faded everything within
  0.35 m of the head. The owner, 3 December 2026, after two notes spoken in the headset ("when I move closer to the
  network here it vanishes"): "i want to see the networks up close", so both are gone and every network is drawn whole
  however near you come, each thread as bright as from the story's distance. What it costs close up (Quest 3, 3 December 2026, the story paused, the bench's views): the frame held 120 Hz
  in every view before and after (mean 8.33 to 8.37 ms, at most 7 frames missed in 10 s), but GPU busy went 47 to 75 %
  with the head a third of the way into chapter 3's cloud, 43 to 59 % inside it, and 54 to 76 % standing inside the
  cloud in chapter 8 (22,502 threads drawn where 6,752 were); the whole story 8.40 ms, 0.95 frames missed a second,
  GPU 66 %. Little room is left there for anything new.
  Kept: points grow only as the square root of how much nearer than `NEAR.pt` they are (the interactome's as much
  brighter, `nearPtLit`, since alpha costs no pixels; its disease dots, few and each a disease, as the fourth root,
  `NEAR.dis`), and a closed skin seen from
  outside is drawn on its near side only, with alpha a(2 - a) (the same look as two sides of a). With the thinning
  (v239) the near view went 2.80 to 1.30 layers, its threads 1.28 to 0.38; fixed 0.61 to 0.49. All from the view in the
  shader or a draw hook reading
  `camera.matrixWorld`: nothing in `update`, seeking untouched. Count with a script that swaps every material's output
  for a constant added one-on-one (`onBeforeCompile` wrapping `main`, so discards stay) and reads the pixels back.
- Before adding a transparent layer, give it a budget and say it: threads (and dots, skins) tiny or half as many must
  bring the mean to 8.33; if any cut suffices you are just over the line and the next cut is a design choice.

**Draw calls**
- three.js r128 draws each eye separately, and every draw costs script time. Join neighbours into one draw: the crowds'
  front-to-back rows join a row's whole cells into one draw (a million balls outside: 736 to 88 draws an eye; 100k close
  64 to 16). Check `HOST.xr.frameTimes()` `calls` (the bench shows it) after adding a set.
- Every separate range of a multi-draw costs GPU time on the Quest whatever it holds (crowds, 29 November 2026: a million
  balls in a 9 x 9 x 9 grid was 729 ranges an eye, 97 % GPU with 40k points drawn; 6 x 6 x 6, 78 %; proved by splitting the
  same points into four times the ranges: 98 %). Count ranges as you count draws.
- Settle a guess about a cause with switches flipped on the headset (crowds' `window.__crowdsDev`, run through the bench),
  not with headless counts: headless Chromium draws in software and has no headset GPU to load.

**Faint layers and a whole-story run (30 November 2026, Quest 3, every story played whole; commits 9d6108c, 96dda34)**
- A layer too faint to see still costs all its pixels: remove or thin it, never just fade it. A line costs its pixels at
  any alpha, also at alpha 0 when the fragment is discarded, so dimming a line layer saves no fill.
- Exposome: thin instead (fewer lines, each brighter, the summed light kept, chosen by a fixed order so nothing flickers)
  and move unrevealed segments off screen in the vertex shader. Chapter 5 10.32 ms and 1,012 missed frames in 75 s to
  8.41 ms and 80; chapter 6 9.26 to 8.43; chapter 2 8.80 to 8.42; chapter 3's shelves (long chords, 0.8 layers of line
  pixels) 8.77 ms, with slices of 10.5, to 8.39.
- Muscle story (`nmd`): the tower's 27 stacked faint link copies were 1.7 layers of line pixels. Faint copies are thinned
  to a floor alpha by a fixed hash in the vertex shader; picked, seed, walk and ringed links are exempt. Chapter 6 9.11 to
  8.44 ms, chapter 7 9.84 to 8.43 ms.
- Topology: 110 near-invisible glass discs (1 to 5 percent alpha), two passes each with fragment depth, were five sixths
  of the fill and held the GPU 96 to 98 percent busy. They now fade out on the risen tower past 30 to 50 micrometres.
  Chapter 4 8.76 ms with a 5 s burst of 10.5 ms and 138 missed to 8.42 ms.
- Read the headset's GPU-busy figure (the bench job's adb `vrapi` rows) before blaming script. Topology's first fix, not
  rebuilding the tower on still frames, cut script 3.23 to 2.77 ms and did not cut the misses: it was fill.
- Method: the every-story run that samples one stretch per chapter missed all three. A whole-story run (5 s slices from
  the first second to the end, by chapter; `node tools/bench/bench.mjs whole <key|all>`) found them.

**Garbage and load**
- An allocation a frame comes back as a garbage collection of 5 to 6 missed frames about every 40 s (heap 258 to 128 MB,
  a 48 ms frame). Reuse arrays, vectors, canvases and typed arrays in `update`, panel and pick code; build once at load.
  Load garbage lands a few seconds after a story opens (a 37 ms frame at 4 to 8 s): keep load steps small and drop big
  temporaries before the last step.
- Per-frame garbage in code V8 has not optimised (plan row M5, 9 December 2026). In per-frame code: indexed loops, not
  `for...of`; pairs read by index, not destructured; `Math.sqrt` or squared distances, not `Math.hypot`; keys built once
  and kept (`updateSets.ak`, a label's `L.sa`) and DEF's names from `DEFK`, not `k + '_a'` or a `for...in` over DEF; an
  object every caller reads at once filled in place (`storyOwn()`, `exploreTargets.out`), not a new one a frame. Keep such
  objects plain, not a fast object made for them (`JSON.parse` of the names): one made more garbage in explore (observed,
  not profiled). How it was found and the numbers: `docs/headset-runs-2026-12-08.md`, part 53.
- The engine's own frame work (measured on hello in explore, 1 December 2026, v251: script 2.0 ms a frame, of which
  `xrBegin` 0.19, `xrPoint` for two controllers 0.085, `xrUpdate` 0.11). `xrPoint` gathers the panels on show into a kept
  array (`XR.pvis`) and their hits into another (`XR.phits`) instead of a `filter` and a new hits array a controller a
  frame, and finds the hit panel with a loop, not `find`; `xrUpdate` calls `panelTick` only for panels it does not keep
  hidden (`P.want !== false`) and the story's two, which is exactly where `panelTick` did anything. The same lines are in
  the engine, flock's, robots' and tutorial's own `xrPoint` (airports and proteins had their own then; since December 2026 they use the engine's). Still a ray a controller
  every frame (input edges, hover, drag, scroll and the tip's 100 ms stay as they were), labels still placed every frame.
- A seek's own frame cost 23 ms (`compileLate` 3.2 ms, six `labelTex`). Do the work in load steps, never in the first frame
  of a chapter or in the frame that opens explore (ppicell's explore entry built the cell 4.5 ms a frame for 200 ms). A
  load step never runs long: this is the rule behind both.
- A set that makes something big when a story's params jump (ppicell's cell at chapter 7's seven jumps, 68 to 103 ms
  each on the Quest, 7 December 2026) keeps what it made and makes the story's next ones ahead in slices (1 ms a frame in
  a headset, after 30 quiet frames; ppicell's `src/SPEC.md`, "Drawings kept and made ahead"); a jump then only puts one up
  (about 5 ms). The price: the making's garbage lives across hundreds of frames, and on the Quest one pause outside the
  story's code (26 and 65 ms) followed it, most likely a garbage collection. A seek straight to a jump still makes at once.

**Shader work a pixel pays for nothing (the dive's frame-time round, 3 December 2026, Quest 3, one `ab` job each)**
- In an octave loop, skip an octave whose weight is 0 (`if (a > 0.0)`). When the weight comes from uniforms only (pixels a
  unit at the focus), the same octaves are out for every pixel: no divergent branch, the picture the same to the bit. The
  dive's `dgOct` computed three of seven octaves for nothing around you, where a cap of 40 px on screen shortens the loop:
  the city 1.87 +/- 0.19 ms a frame faster, the river 0.70 +/- 0.02 (`diveOctave` already skipped them).
- A branch whose result is mixed in by a weight: test the weight first, with what the branch needs least of (the dive's
  dome: `g < 0.2 uK` as a squared test, no `sqrt`). Its branch ran on 94 % of the view where it showed on 9 %: about
  0.3 ms (marginal, 2 SE only in a rerun).
- A normal bent in a model's own frame (the spools' lobes and cord): pass the model view times the instance from the
  vertex stage (two unit columns as varyings), not four `dFdx`/`dFdy` and three crosses a pixel: 0.42 +/- 0.14 ms.
- Not every cut of shaded pixels gains: the fat's four sines skipped on 99 % of the cut face gained 0.02 +/- 0.23 ms. A
  saving is the headset's to show, with the look as it ships in arm A and the cheaper way in arm B of one `ab` job; the
  same pixels in the harness first (largest channel difference, pixels that differ). How it was done:
  `docs/dive-look/README.md`, "The frame-time round".

**Facts about the Quest to keep in mind**
- The page gets one `XRFrame` object, reused every frame: never keep it or compare two of them to see whether a frame is new.
- Explore opens on the scene the story was showing, so a story can enter it in two different states (after a chapter, and
  at the story's end): measure explore after chapter 2 and after the story's end (the exposome's two looked different).
- On an unworn headset the sound watchdog renews the audio context about every 5 s (the clock stands still), a 3 to 6 ms
  spike and 1 to 2 missed frames a 10 s run. That is the bench's own; do not chase it.
- Occlusion on or off made no measurable difference on the table, so it is not where to look first.

**Measuring a new story**
- Developer mode, bench on (`docs/agents/shell.md`, "The headset bench"), then `node tools/bench/bench.mjs run
  <plan>` with a plan from `bench/plans/` (`quick`, `dev`, `picking`; copy one and name your story). The view is fixed
  (`view: 'fixed'`), so a headset lying anywhere gives the same picture. Plans wait 2 s after a chapter's seek, and measure
  explore after 8 s. `node tools/bench/adb/adb.mjs stats` adds the headset's own graphics-chip load and levels
  (needs the owner's computer and a headset on a cable); a story that is near the line shows it there before the mean.
  Do not run these against the owner's relays while a headset is being measured there.
- A change to a story's frame cost is untested until a Quest 3 has measured it: headless Chromium has no headset, so say
  "untested on a device" and give the plan to run. The frame time of a phone or a laptop says nothing about it.

**Where a frame's script goes (1 December 2026, v251 to v253, Quest 3, AR, 120 Hz; the near-empty hello in explore mode).**
About 1.9 ms of script a frame, timed on the headset with a bench script (`performance.now()` steps by 0.1 ms there: means
over about 1,000 frames):

- three.js drawing 17 objects in two eyes: 0.89 ms, about 50 microseconds an object for both eyes (an empty scene 0.09).
  r128 loops object by object, then eye by eye, and sets the viewport, the lights' view and the camera matrices again for
  every draw. Eight of the 17 are not the story's: the main and foot panels, three label sprites, two controller rays and
  one quad of `shared.js`. So the number of objects drawn is the lever: each one fewer saves script, the GPU process's
  CPU (about 3.5 microseconds a draw) and a little of the main thread's wait.
- The engine's own frame work in every built story: about 0.5 ms (`xrBegin` 0.17 of which `xrPoint` 0.07 for both
  controllers, `updateSets` 0.18, `xrUpdate` 0.09).
- `shared.js`'s tick with no room joined: 0.24 to 0.31 ms, spread over about thirty steps with none above 0.06 ms (the
  head pose): nothing there is worth cutting further. `HOST.collab.prf(true)` times its steps (`shared-rooms.md`).
- three.js before the story's frame 0.10, `index.html`'s wrappers 0.12, timers between frames 0.1.
- The bench's own `js` figure (1.35 to 1.4 ms here) leaves out `shared.js` and three.js's work before the frame.
- v252's cuts (the pointer's kept arrays, hidden cards no longer ticked, the tick's garbage, the overlay's matrices only
  for what shows) moved the total from 1.91 to 2.05 ms down to 1.89 ms: inside the spread. Cutting script line by line is
  exhausted at this size.
- After the script the main thread waits: about 1.5 ms a frame for the GPU process's fence and 0.4 ms at submit
  (`tools/bench/SPEC.md` 31.4). It uses about 3.4 ms of CPU a frame and is done after about 5 ms of the 8.33.
- A newer three.js does not change this at a story's size: `docs/history/multiview-2026-12.md` has the Quest's table (r128,
  r187, r187 with multiview) and `docs/history.md` ("Texture size, compressed textures and three.js r128") the decision.
- No story is bound by its object count (the same day, from the Quest's budget baseline of v250, measured again on v312 on
  7 December, and the automatic plan's 41 stretches on v253): the most any chapter draws is 32 calls an eye (the tour's
  chapter 8, 34 on v250; 198 chapters and 25 explore modes), script is 0.85 to 2.51 ms a frame (`js`, the tour's chapter 1 the highest) and every stretch holds
  120 Hz. Across the stretches script goes with calls an eye at about 52 microseconds a call (r 0.81, between 7 and 33
  calls; stories with more objects also do more set work, so the A/B's 19 microseconds is the lower bound). Halving the
  draws of the five heaviest chapters would save 0.25 to 0.9 ms each. The slow chapters found so far were fill, not
  objects. The plan measures only chapter 1 of each story: script for later chapters and explore needs whole-story runs.
- A fill-bound shader (the dive's lobules, 4 December 2026, `docs/dive-look/README.md` "The lobules"): work of weight 0
  costs as much as work that shows, so leave it out exactly (a warp's noise where its weight is 0, a loop's octaves once
  they are under 4 px: 1.1 and 1.5 ms); a small fixed loop count beats a per-pixel skip of far cells on the Quest's wide
  waves (the painted mitochondria, 3 by 3 to 2 by 2: 2 ms); and an early return before a loop cost 1.7 ms at one second
  where a `break` inside it cost 0.3 alone and nothing beside the other savings: measure each way on the headset. Near 16.7 ms the frame time is quantised by vsync: read
  GPU busy times frame ms and the missed refreshes a second beside B - A.


**The text memo (networks-v289, 5 December 2026).** The studio's panel text code is now the shared parts `vfont`, `wrapLines`, `textBlock`, `fitText`, `fitTitle` and `vButton` (`tools/engine/e6_panels.js`), so every story gains it with no story edited. It remembers the width of each text by font (`TXW`), the line breaks by font, maximum width and text, and the font last set on a canvas (`fontTag`, `setFont`), so the same font is not set twice. Direct `ctx.font = ...` lines in old story text gain too, because `makePanel` tags the panel's context. It is cleared when the web fonts finish loading and when a story opens (`xrEnterScene`; the home does the same). Rules for new panel code: set fonts with `setFont(ctx, vfont(...))` or plainly with `ctx.font`; measure with `textW(ctx, text)`; never `setAttribute('width'|'height')` on a panel's canvas (`tools/packages/check.mjs` refuses it, because the font guard forgets its memory only on a width or height assignment); a wrapped-lines array is frozen, so do not edit it. For the bench the switch `engine.text` (`HOST.bench.ab('engine.text', 1)`; 0 gives the old, direct calls). A computer's counts for a warm repaint of a main panel (`panelsame --count`), before and after: `measureText` calls soil 1,088 to 0, nmd 682 to 0, lbi 252 to 18, airports 333 to 12, pass 1,120 to 18; real font sets soil 352 to 177, nmd 349 to 136, lbi 116 to 68, airports 282 to 184, pass 584 to 316. A cold paint after a clear measures about as much as before. On the Quest (one A/B on `engine.text`, 5 December 2026, the headset on a desk, forced repaints of 44 panes in five stories): a busy panel's warm repaint takes 0.3 to 1.6 ms less (soil's Scenes tab 2.29 to 0.65 ms) and no pane is slower; over a whole chapter the every-story run does not show it (script time moved by 0.09 ms at most). The Quest verdict was read by a rule written for it: a win is a warm-repaint median at least 0.3 ms lower on panes with 100 or more measures, and no pane slower by more than 0.05 ms. By it the memo was not a clean win: of 17 such panes the gains ran 0.265 to 1.640 ms, and nmd's Groups tab (100 measures) gained only 0.265 ms; no pane was slower and cold paints were about equal. It was reported plainly as a gain in substance and the memo stayed on (the owner: "lets do step 2 anyway"). Since 6 December 2026 the 22 lines in ten stories' own panel code that measured text directly call `textW` too (the owner: "lets do step 2 anyway"); their `needs` is 289, and a story's build refuses a lower one where its own text calls `textW` (`NEEDS_FLOOR` in `tools/engine/story.mjs`). Nobody has worn it; proofs: `textsame.mjs`, `fontsame.mjs` (`docs/agents/testing.md`).

**Pointing at one button (networks-v291, slice T3).** The studio repaints and sends only the lit rectangles when the ray
moves from one button to another; that code is now the shared `panelTick`, so a story can do the same (`docs/agents/shell.md`,
"One panel update"). It is **off in the stories** (`engine.hover` is 0 unless a bench job sets it) and stays off, by the
headset's numbers below: a send costs about 0.5 ms there whatever its size, and home's band sends once lost to whole sends. What a
computer counted in a pointing sweep (`panelsame --sweep`; draws / whole uploads / hover patches on the main panel), off
against on: airports 648 / 648 / 0 against 648 / 6 / 642 (21.7 MP sent in 1,175 patches over the run); lbi 911 / 911 / 0
against 911 / 6 / 905; pass 2699 / 2699 / 0 against 2699 / 12 / 2687. The whole paints stay; the whole-card uploads
(about 1.2 MP each) give way to patches. **On the Quest the patches lost** (6 December 2026, one A/B job on
`engine.hover`: the plan `bench/plans/hover-ab.json`, read by `tools/bench/hover-read.mjs`; explore mode, a pretend ray moved to a new button every 0.15 s, eight stretches of 20 s in the order off,
on, on, off, off, on, on, off; the headset on a desk): airports missed 402 frames with whole uploads against 516 with
patches, the 95th percentile of the frame time 11.5 against 14.2 ms; lbi 338 against 527 and 11.1 against 13.4 ms; GPU
busy the same (81 against 80 per cent, 68 against 67), script 0.1 ms more. Every stretch agrees. So the stories keep the
whole-card upload and the switch stays off; do not switch it on without a new measurement that says otherwise.
The rule the verdict was read by (the session's own, stated before the run, 6 December 2026): the patches go on in the stories unless the headset shows them worse, worse meaning missed frames up by more than a quarter, or the 95th percentile of the frame time up by 0.5 ms or more, or GPU busy up by 8 points or more. Missed frames (402 to 516 and 338 to 527) and the 95th percentile (11.5 to 14.2 ms and 11.1 to 13.4 ms) were far over it.

**A chapter's card in strips (networks-v399, the Cloud Forest test scene, plan row CF).** At a chapter change the main card
and the foot were painted and sent whole in one frame, every story. Behind the bench switch `engine.strips` (default 1 in
v399, **0 since networks-v400**) such a paint is put off one tick and the main card goes to its texture in 4 strips, one a
tick, its mipmaps after the last; the foot is put off and sent whole; Sharp text's layer write waits from the put-off
frame through the last strip's and comes the frame after, the foot's with the main card's (`docs/agents/shell.md`, "A
chapter's card in strips"). **On the Quest the strips lost** (q3x, four A/B rounds, 21 December 2026 about 11:25 to
11:40 UTC: jobs 20261221-112430-6dkt picnic t 13 at 90 Hz, -112432-p48e picnic t 29 at 90 Hz, -112433-r1s8 airports t 36
at 120 Hz, -112435-q1vr picnic t 13 at 120 Hz): each round alone within the spread, but pooled the strips missed about
57 % more frames (missed a second, strips against whole: 0.19 / 0.02, 0 / 0.04, 0.75 / 0.25, 1.08 / 0.98) and had the
longest frame in three rounds of four (43.8 / 21.4, 13.1 / 21.1, 38.8 / 17.1, 22.6 / 17.9 ms); p95 the same within
0.06 ms. By the rule stated before the run (the hover A/B's: missed frames up by more than a quarter, or p95 up 0.5 ms
or more) they lose, so the default is 0 (the whole upload) since v400. The uploads halved (budget job 20261221-112437-flr0:
22.0 MB a run against 39.7 MB), so the long frames are not the upload's bytes; the whole paint, which the strips do not
shorten, is the suspect. The switch and its code stay for later trials. Only chapter changes: a press or a pointer stays
one whole send, as the patches' result says. The control after it (21 December 2026, v401) placed the long frame: not the paint
alone but the paint and its upload in one frame; the strips sent their first strip in the paint's frame. The answer tried
was the split (`engine.split`, the bullet above under Panels), which lost its own A/B across real chapter changes
(part 126 of `docs/headset-runs.md`) and is off by default since v402.

## From CLAUDE.md

These notes were in `CLAUDE.md` (Notes for Claude Code); they are kept here word for word, beside the area they belong to.

- `packages/lbi/main.js` is built from `packages/lbi/src/`: edit there and run
  `node packages/lbi/src/build.mjs`. `packages/nmd/main.js` likewise from `packages/nmd/src/`
  (`node packages/nmd/src/build.mjs`; data from the authors' files, kept out of the repository, via
  `node packages/nmd/src/data/gen_data.mjs <folder>`). Never show patient or variant data in it.
  `packages/flock/main.js` likewise from `packages/flock/src/` (`node packages/flock/src/build.mjs`),
  and `packages/robots/main.js` from `packages/robots/src/` (`node packages/robots/src/build.mjs`; a story package
  since v185).
  `stories/design.js` (the design room, parked since v217, out of the app; the file itself dropped on 3 December 2026, its
  sources `tools/design/` on 7 December 2026) was built likewise, its models and cards from the packages' `minis.js`, built from their `src/minis.js`
  and `src/props.json` (`node tools/lowpoly/build.mjs`; every miniature under 1,200 triangles, its `tris` exact).
  `packages/endo/main.js` likewise from `packages/endo/src/` (`node packages/endo/src/build.mjs`; data
  from the authors' files via `packages/endo/src/data/gen_data.py`, which are not in the
  repository); it includes `packages/nmd/src/sets/motor.js`, so rebuild it after changing that.
  `packages/pet/main.js` likewise from `packages/pet/src/` (`node packages/pet/src/build.mjs`; data from the paper's tables and the
  figures' readings in `packages/pet/src/data/figures.json` via `node packages/pet/src/data/gen_data.mjs`); it includes
  `packages/lbi/src/sets/body.js` and `packages/micro/src/sets/organs.js` (its opening network's 3D organs), so rebuild it after changing those. No patient data in it (the authors' VR viewer holds a
  patient's scan: never use its data).
  `packages/micro/main.js` likewise from `packages/micro/src/` (`node packages/micro/src/build.mjs`; data from Iva Buljan's GraphML, kept out of
  the repository, and the preprint's numbers via `node packages/micro/src/data/gen_data.mjs <graphml>`); it includes the tour's
  body and tissue sets (its organs are its own 3D models, `packages/micro/src/sets/organs.js`), so rebuild it after changing
  those.
  `packages/ovary/main.js` likewise from `packages/ovary/src/` (`node packages/ovary/src/build.mjs`; data from the poster's numbers, typed in,
  and the figures' readings in `packages/ovary/src/data/figures.json` via `node packages/ovary/src/data/gen_data.mjs`); it includes
  `packages/lbi/src/sets/body.js`, so rebuild it after changing that. Its neighbor network (and the network by kind) is
  illustrative and its count tags are read off the poster's lines (say so); no charts beyond the donors' histogram, and
  no GTEx image or picture from the poster in it. American spelling, as in the qubits story.
  `packages/qubits/main.js` likewise from `packages/qubits/src/` (`node packages/qubits/src/build.mjs`; its maths checked by
  `node packages/qubits/src/test-qmath.mjs`; example networks only, computed live, and the real run's numbers typed in from
  Joel Hancock's brief in `packages/qubits/src/sets/data.js`, shown only as "in the real network"). It and the aging ovary
  story use American spelling (color, gray, neighborhood, aging), as asked; keep it so there and British everywhere else.
  `packages/mutation/main.js` likewise from `packages/mutation/src/` (`node packages/mutation/src/build.mjs`; its maths checked by
  `node packages/mutation/src/test-mmath.mjs`; example numbers only, computed live, and the poster's numbers typed in
  `packages/mutation/src/sets/data.js`, shown only as "in the authors' test"). Its coupling, computed live, is our stand-in for
  the authors' circuit and says so; never call the circuit "better" or "more accurate". No patient data and none of the
  poster's pictures (its figures are redrawn in 3D). British spelling.
  `packages/topo/main.js` likewise from `packages/topo/src/` (`node packages/topo/src/build.mjs`; its data and decoders checked by
  `node packages/topo/src/test-data.mjs`; data from the authors' files via `packages/topo/src/data/gen_data.py`, which runs their
  package topocyte (GPL-3, offline only, none of its code copied) and the poster's figure scripts; the files are not in
  the repository). Every number is topocyte's: never write science in the app (no persistence, functional PCA,
  classifier or score computed there), only look up `TOPO_DATA` through `TDATA`. No GTEx ids, donor details or images,
  and none of the poster's pictures (slides are numbered); "Cancer cell" stays (the cell classifier's label, the
  author's wish). It includes `packages/lbi/src/sets/body.js` and `packages/micro/src/sets/organs.js`, so rebuild it after changing
  those. British spelling.
  `packages/soil/main.js` likewise from `packages/soil/src/` (`node packages/soil/src/build.mjs`; its data, decoders and key numbers checked
  by `node packages/soil/src/test-data.mjs`; data from the authors' three CSVs via `packages/soil/src/data/gen_data.py` and the
  slides' readings via `packages/soil/src/data/reconcile.py`, none of those files in the repository). Look numbers up in
  `SOIL_DATA` through `SDATA`; compute nothing scientific in the app. Unknowns are illustrative and say so; keep its
  hedges (the BNI wheat greener and leaking less in the slides' measurements; the microbes and their network follow the
  fertiliser and the plots, not the wheat line; rising together is not working together; strong indications, not yet
  proof) and the two N2O measurements as an open question. The network is ours, built for the story: never call a link
  an interaction or a hub a keystone. Kinds numbered, never named by their ids; no sequences, no pictures from the
  slides, no e-mail addresses. It includes `packages/topo/src/sets/look.js` and `packages/lbi/src/sets/web.js`, so rebuild it after
  changing those. British spelling.
  `packages/pass/main.js` likewise from `packages/pass/src/` (`node packages/pass/src/build.mjs`; its sets checked by
  `node packages/pass/src/test-sets.mjs`). Its globe and cell are taken, unchanged, from `packages/airports/src/sets/model.js` and
  `packages/spatial/src/sets/model.js` at build time, so rebuild it after changing either. It is in English and German: every word in
  both (`STR` in `packages/pass/src/engine/e2_text.js`, the sets' own `setLang`), German plain and natural for a 12-year-old;
  the language is per device and never in `collab.state()`.

