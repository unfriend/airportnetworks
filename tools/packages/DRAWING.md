# How much a story can draw on a Quest 3 (the drawing rules)

A Quest 3 draws 120 frames a second, so everything a story does in a frame has 8.33 ms. This page says what that buys:
balls, points, lines, triangles, labels, panels, textures, build time and script. It is advice. Nothing refuses a
count, at build time or while a story runs. The bench warns when a story grows ("How the bench warns" below), and a
story may go past any number here where it needs to, once it has measured what that costs.

The app is optimised for the Quest 3 (later perhaps the Quest 3S too). The Quest 2 is not officially supported: it runs
the app, but its numbers are no budget here, and a story is never cut back for its sake (the owner, 8 December 2026).

Every number has its source and a tag. `AUTHORING.md` beside this file is the author's guide; the measured faults
behind the rules are `docs/agents/stories.md`, "Frame time in a headset".

## How to read the numbers

- **measured**: read on a Quest 3 (Adreno 740, Quest Browser 157, AR at 120 Hz, lying still in bench mode,
  nobody wearing it, the bench's fixed view) unless the row says headless or a laptop. Until the evening of 8 December 2026
  that was the owner's Quest 3, `q3u`; since then the bench's own Quest 3, `q3x` (rows from `docs/headset-runs-2026-12-08.md`
  part 26 on: the network spheres and the cell below). A number measured on `q3u` is another device's: a new comparison takes
  its own baseline on `q3x`. The two Quest 2 are not a budget (not officially supported).
- **derived**: worked out from measured numbers, or plain arithmetic.
- **guess**: a chosen default, a rule of thumb from a brief, or an estimate nobody has measured yet. The section
  "What drawlab measured" settled several of them on 7 December 2026 (bench jobs `8lol`, `bdht`, `hj4g`).
- **Sources** are file:line at networks-v299 (`dev` at 3a9983d), or a bench job id. Lines move as files grow, and by networks-v352 many of the
  numbers have drifted (not renumbered: the table was written at v299): read each as a name, Grep the file for the quoted words
  (or the headset-runs page's part) and take the line you find.
- **An eye, a frame.** three.js (r187, as r128 before it) draws every object once for each eye. The bench's counts (`budget`) are an eye's;
  points "both eyes" are twice as many. An eye in the bench's baseline is 1,680 x 1,760 pixels (scale 1, measured,
  `tools/bench/budgets/quest-3.json`). The eye's size follows the headset's resolution setting, so other sources name
  other sizes: 1,512 x 1,584 at the automatic scale (the bench's report of 29 November,
  `packages/crowds/src/README.md:174`) and 2,064 x 2,208, the Quest eye the headless counts used
  (`docs/agents/stories.md:1594`). A count of pixels holds only for the eye size it was counted at.
- **GPU busy** is the graphics chip's share of the time, from the headset's own VrApi rows (the adb helper). The Quest
  has no GPU timer: the cost of one thing is found by taking it away and watching the mean.

## The frame

A healthy frame time is a mean of 8.33 ms with almost nothing missed. The main thread is done after about 5 ms of a
small story's frame; the rest is waiting for the chip.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 8.33 ms | one frame at 120 Hz | derived (1000 / 120) | `docs/agents/stories.md:1516` |
| mean 8.33 ms, p95 about 9.1 ms, 0 to 5 missed of 1,200 | a healthy 10 s stretch | measured | `docs/agents/stories.md:1522` |
| about 25 % | how much missed-frame counts move between identical runs (22 against 2 was real; 8 against 5 was not) | measured | `docs/agents/stories.md:1523` |
| about 1.9 ms | script a frame of the near-empty hello in explore mode (v251 to v253) | measured | `docs/agents/stories.md:1697` |
| about 0.5 ms | the engine's own frame work, in every built story | measured | `docs/agents/stories.md:1705` |
| 0.24 to 0.31 ms | `shared.js`'s tick with no room joined | measured | `docs/agents/stories.md:1707` |
| about 1.5 ms and 0.4 ms | after the script, the wait for the GPU process's fence, then at submit | measured | `docs/agents/stories.md:1714` |
| about 3.4 ms of CPU, done after about 5 ms | the main thread's whole frame (hello) | measured | `docs/agents/stories.md:1715` |
| 0.85 to 2.51 ms | script a frame across the stories (41 stretches, v253) | measured | `docs/agents/stories.md:1720` |
| a 3 to 6 ms spike, 1 to 2 missed a 10 s run | the sound watchdog on an unworn headset, every 5 s: the bench's own, not a story's | measured | `docs/agents/stories.md:1682` |

## Objects and draw calls

Every object drawn costs script, twice (one draw an eye). Join neighbours into one draw: merged geometry, an
`InstancedMesh`, one `Points` or `LineSegments` for many. A multi-draw (many ranges of one buffer in one call) saves the
script, but each range still costs the chip: count ranges as you count draws. A draw saving counts only once a headset
has measured it: a page has other pixels and another field of view, and once drew 88 where the Quest drew 736.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| about 50 µs | script for each object drawn, both eyes (17 objects 0.89 ms; an empty scene 0.09) | measured | `docs/agents/stories.md:1700` |
| 8 of 17 | objects in hello's frame that are the shell's: two panels, three label sprites, two rays, one quad | measured | `docs/agents/stories.md:1702` |
| about 3.5 µs | the GPU process's CPU for a draw | measured | `docs/agents/stories.md:1704` |
| about 52 µs a call an eye | script against calls an eye across 41 stretches (r 0.81, 7 to 33 calls); stories with more objects also do more other work | measured (a fit) | `docs/agents/stories.md:1721` |
| +3.85 ms script, +1.39 ms mean, GPU 41 to 61 % | 200 more cubes, one draw each (hello's switch `hello.many`, 16 to 216 calls an eye, v250): about 19 µs an object, the lower bound | measured; 19 µs derived | `tools/bench/SPEC.md:2242` |
| 0.87 to 3.65 ms | r128's script for a test scene of 17 objects, then 200 more: about 14 µs for each one more | measured; 14 µs derived | `docs/history.md:871` |
| 32 calls an eye | the most any shipped chapter draws (the tour, `lbi`, the baseline's chapter index 8; 34 on v250; probably the ghost hands hidden during a job, not measured apart), then `endo` chapter index 3 with 25 | measured (v312, job `20261207-125225-0sfi`) | `docs/agents/stories.md:1719`, `tools/bench/budgets/quest-3.json` |
| 0.25 to 0.9 ms | what halving the draws of the five heaviest chapters would save | derived | `docs/agents/stories.md:1722` |
| 736 to 88 draws an eye on a page; on the Quest 1,472 calls a frame, 11 ms of script, 50 frames a second | crowds' join of v237: a page's saving that did nothing on the Quest | measured | `docs/agents/stories.md:1573` to `:1574` |
| 729 ranges an eye: GPU 97 %; 216 ranges: 78 %; the same points in four times the ranges: 98 % | a multi-draw's ranges cost the chip whatever they hold (40,000 points drawn) | measured | `docs/agents/stories.md:1624` to `:1625` |
| about 3 µs a range, each eye | the chip's cost of one range | derived (a bet from those runs) | `packages/crowds/src/README.md:256` |
| about 40 draw calls | a set, fully shown (the tour's brief) | guess | `packages/lbi/src/SPEC.md:48` |
| 23 draws an eye at most | NETD's budget (`DRAW.draws`, 18 until 7 December 2026, then 20, 23 since step 17): a draw a picture page (15 for 30,000 nodes at 64 px on 4,096 x 2,048, 13 for 100,000 at 32 px) and at most 8 more (nodes without a picture, links, a selection's ribbons (since V5 with its neighbours' links in the same draw), its neighbours, the hover mark, the sharp pictures near the eye, two pages of labels); 16 with nothing selected, hovered, sharp or named. The 5 above 18 are about 0.25 ms of script at about 50 µs a draw; drawlab's separate meshes held 100 (108 draws an eye) | derived (a guess for step 17's 3); the meme set's 15 pages measured 20 calls an eye before step 17, the studio's own included (bench job 20261207-125528-muzo) | `tools/engine/e2_scene.js` (`DRAW`), `tools/nets/SPEC.md` ("Which picture page") |

No story so far was slow for its object count; the slow chapters found were fill (`docs/agents/stories.md:1723`).

## Balls and points

Points (`K.points`, one glowing disc a point) are cheap a point; a hundred thousand balls hold the frame. Near the head
what costs is the pixels they cover. A ball smaller than a pixel or two can be thinned: fewer, each larger, covering
the same. Near the eye let points grow only as the square root of how much nearer they are (the exposome's `NEAR.pt`,
`docs/agents/stories.md:1608`).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 100,000 balls, 199,672 points both eyes | held 120 Hz at GPU 58 to 83 % (crowds' default scene, v239) | measured | `packages/crowds/src/README.md:190`, `:210` (v239) |
| 200,000 points at GPU 60 % | the same hundred thousand on v242 | measured | `packages/crowds/src/README.md:252` |
| GPU 40 % | the crowds story with none of its balls drawn | measured | `packages/crowds/src/README.md:251` |
| 2,001,524 points: GPU 98 %, 60 frames a second | a million balls from near, before any budget (v239) | measured | `packages/crowds/src/README.md:189`, `:210` (v239) |
| about 400,000 points (both eyes) | a million balls thinned to a budget (v240): GPU 97 % from outside, 98 % and 94 frames a second from near, 88 % from inside. Too many from near: the limit depends on the view | measured | `packages/crowds/src/README.md:220` to `:221` |
| 250,000 points a frame (both eyes) | crowds' shipped budget since v241 (`BUDGET.pts`): a chosen default, not a measured limit | guess | `packages/crowds/src/README.md:192` |
| 99,836 points an eye | the most points a shipped story draws (crowds' explore mode) | measured | `tools/bench/budgets/quest-3.json` |
| 1.5 px | crowds' rule: a cell whose balls are smaller on screen draws only a share of them, each enlarged | guess (chosen) | `packages/crowds/src/README.md:79` |
| 1,023 px | the largest point headless Chromium (SwiftShader) allows (`ALIASED_POINT_SIZE_RANGE`); a Quest's is not known | measured (headless) | `packages/crowds/src/README.md:51` |
| about 60,000 points | a set, fully shown (the tour's brief) | guess | `packages/lbi/src/SPEC.md:48` |

## Lines

Near the head, what costs is the pixels lines cover, not how many lines there are. Long thin additive lines cost far
more a pixel than skins. Budget a scene's line pixels at its nearest view, not its first. A faint line costs all its
pixels, also at alpha 0 when the fragment is discarded: thin a layer (fewer lines, each brighter, picked by a fixed order
so nothing flickers) instead of fading it, and move segments not yet revealed off screen in the vertex shader
(`docs/agents/stories.md:1630`).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 51,508 segments, 37,632 points both eyes, 54 draws | the exposome's cell in explore: 8.33 ms (GPU 84 %) from 1.73 m and from inside it (v239) | measured | `docs/agents/stories.md:1591` |
| 9.84 ms, p95 12.2, 37 missed of 1,200, GPU 97 to 98 %, script 2 ms | the same cell with the head a third of the way in: fill | measured | `docs/agents/stories.md:1592` |
| 0.61 to 2.80 layers a pixel (the threads 0.47 to 1.28) | that cell from the fixed view to the near one, counted for a Quest eye | derived (counted headless) | `docs/agents/stories.md:1594` |
| GPU 47 to 75 % with the head a third of the way into chapter 3's cloud, 43 to 59 % inside it; 54 to 76 % standing inside chapter 8's cloud, with 22,502 threads drawn where 6,752 were | the exposome's networks drawn whole however near you come (3 December 2026); the frame held 120 Hz in every view (8.33 to 8.37 ms, at most 7 missed in 10 s) | measured | `docs/agents/stories.md:1604` to `:1606` |
| 1.7 layers of line pixels: 9.11 to 8.44 ms, 9.84 to 8.43 ms | the muscle story's 27 stacked faint link copies, thinned (chapters 6 and 7) | measured | `docs/agents/stories.md:1636` to `:1637` |
| 0.8 layers of line pixels: 8.77 ms with slices of 10.5, to 8.39 | long chords on the exposome's shelves, thinned | measured | `docs/agents/stories.md:1634` |
| 10.32 ms and 1,012 missed in 75 s, to 8.41 ms and 80 | the exposome's chapter 5, thinned | measured | `docs/agents/stories.md:1633` |
| 115,500 segments an eye | the most lines a shipped chapter draws (the pass story, the baseline's chapter index 4) | measured | `tools/bench/budgets/quest-3.json` |
| 20,000 drawn, 60,000 at most | a data network's links: the owner's starting limits (6 December 2026), for the network parts of step 3 | guess | `docs/details-to-agree-2026-12-06.md:130` |
| 4,000 and 2,000 ribbons | a selection's own links (`DRAW.sel`) and, since V5, its neighbours' own links (`DRAW.sel2`: the second-degree links, the strongest first, 1 px at least and 2 mm wide against the own 1.5 px and 4 mm, alpha 0.35 against 0.9) in one instanced draw, so a hub's selection draws at most 8,000 ribbons: under the 10,000 ribbons that held 120 Hz away from the head in drawlab (GPU 77 to 81 %), never 30,000 ("What drawlab measured"); chosen at the selection, never a frame (a 100,000-node pack's hub of 26,556 links in Node: the selecting call 0.25 to 1 ms, 1.2 to 2.8 ms the first ones, before the JIT, then 5 frames of 0.3 to 0.45 ms, at most about 1.5 ms cold). Not covered by that figure: a hub selected close to the eye, where its 4,000 own ribbons and its neighbours' 4,000 (blended, no depth writes) overlap near the hub and its neighbours, so fill, not count, is the risk; the headless counts show only the draw (still 23). Measured on 9 December 2026 on both Quest 3s (a hub of 9,007 links near the eye, bench jobs `20261209-160744-e6af` on q3x and `20261209-160753-fra1` on q3u): 4,000 neighbours' ribbons cost about 1.1 ms a frame and 22 missed frames a second near the eye (the headset already GPU bound at 80 to 88 fps without them), 2,000 about 0.6 ms, nothing away from the head; so `DRAW.sel2` is 2,000 since networks-v356 (`tools/nets/SPEC.md`, "The neighbours' links") | measured (`sel2`) | `tools/engine/e2_scene.js` (`DRAW`), `tools/nets/SPEC.md` ("The neighbours' links") |
| about 60,000 segments | a set, fully shown (the tour's brief) | guess | `packages/lbi/src/SPEC.md:48` |

## Triangles and meshes

Opaque triangles are rarely what costs. Use `InstancedMesh` or merged geometry for many things; mark what never moves
`matrixAutoUpdate = false` and hide containers that are off (`visible = false`). Spheres need fewer segments than they
seem to: the exposome halved every sphere's with the same look.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 344,400 triangles an eye | the most a shipped chapter draws (the endotypes, `endo`, the baseline's chapter index 3) | measured | `tools/bench/budgets/quest-3.json` |
| 108,096 to 26,448 triangles | the exposome's skins, every sphere with half its segments (`halfSpheres`) | measured (counts) | `docs/agents/stories.md:1586` |
| 144,000 triangles, GPU 42 to 73 % | 40 people's bodies in view in a room (v296, job `20261206-200725-s8dh`) | measured | `docs/headset-runs-2026-12-06.md:262` |
| 320, 80 or 20 triangles from 30, 6 or fewer px | crowds' ball meshes, by size on screen | guess (chosen headless) | `packages/crowds/src/README.md:78` |
| about 250,000 triangles | a set, fully shown (the tour's brief) | guess | `packages/lbi/src/SPEC.md:48` |

## See-through layers and fill

Pixels cost, not only triangles: see-through things drawn over each other (lines, dots, skins with blending) are what
the chip pays for, more when nearer or brighter. A set writes no depth while it fades (`fadeDepth`). Before adding a
transparent layer, give it a budget and say it. Measure at the worst view: the exposome's cell cost 8.33 ms in most
poses and 9 ms in one (`docs/agents/stories.md:1589`). Read GPU busy before blaming script
(`docs/agents/stories.md:1642`). Opaque things written to depth, with no `discard`, let the chip skip what lies behind
them. A `discard` in the program most likely loses that even where it never runs (measured once with a fade byte
beside it, the row below): keep it out of the program that draws the many, and give the few that need it a draw of their
own ("MOLC's middle level and the discard" below).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 110 discs at 1 to 5 % alpha, two passes each: five sixths of the fill, GPU 96 to 98 % | the tissue topology's chapter 4: 8.76 ms with a 5 s burst of 10.5 ms and 138 missed, then 8.42 ms with them faded out | measured | `docs/agents/stories.md:1639` to `:1641` |
| 5.2 layers, mostly skins: 8.33 ms | the exposome's inside view: skins cost far less a pixel than lines | derived (counted headless), measured | `docs/agents/stories.md:1595` |
| 2 | crowds counts a pixel that writes its own depth (`gl_FragDepth`) as two flat ones (no early depth test) | guess | `packages/crowds/src/README.md:227` |
| 2.7 ms a frame: 8.35 against 11.03 ms, 0.25 against 7 missed a second | 3,000 molecules at the middle level (1,005 k triangles, the same 8 calls an eye and script time), drawn by `molMaterial`'s program, against the same with a `discard` never taken (and a fade byte a copy) | measured | `20261207-053757-7fas`, step 53 |
| none shown: 8.33 against 8.35 ms, 0 against 0.25 missed a second | the same 3,000 after the fix (`MOLC` drawing them with `molMaterial`'s program, v310) | measured | `20261207-081758-2n27`, step 11 |

## Labels

Labels come from a set's `labels` and the story's `label()`; the pointer's tip from the engine's `xrTip`. Never make a
sprite of your own for a hover. Each label on show is a sprite, one more object drawn.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| about 6 on show; bold 1 to 3 words, the rest under about 30 characters | the set contract's advice | guess | `packages/lbi/src/SPEC.md:84` |
| about 14 to 50 µs a label a frame | one object drawn (the rows above) | derived | `docs/agents/stories.md:1700`, `docs/history.md:871` |
| about 3 to 10 ms | 200 labels, at that rate: more than a frame at the high end | derived | `docs/details-to-agree-2026-12-06.md:38` |
| 100 ms | the tip's words change at most this often: a fast sweep had changed them 45 times a second (ppicell: 22 and 16 missed in 10 s, then 2 and 2) | measured | `docs/agents/stories.md:1555` to `:1556` |
| 23 ms | a seek's own frame that built six label textures (`labelTex`) and compiled late (3.2 ms): do such work in load steps | measured | `docs/agents/stories.md:1659` |

## Panels

The panel is your HTML pane drawn on a canvas and sent to the chip as a texture. The engine repaints and sends only
what changed, if you let it: put anything that changes every frame or second after `\u0001` in the signature
(`sigMainX`), at most once a second, never in its first part (the first part means "repaint the whole card"). Never
move a panel's canvas to the CPU (`willReadFrequently`): on the ovary it was far worse (83 and 95 missed, 108 ms
frames, `docs/agents/stories.md:1541`).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| about 0.75 missed frames | one whole card sent (a 1024 x 1200 canvas); four a second missed 20 to 31 frames of 36 | measured | `docs/agents/stories.md:1529` to `:1530` |
| about 0.5 ms | one texture send, whatever its size | measured | `docs/agents/stories.md:1738` |
| 402 against 516 missed, p95 11.5 against 14.2 ms | airports pointed at with whole-card sends against small patches: the whole card stays | measured | `docs/agents/stories.md:1744` |
| 60 ms | how often `panelTick` looks at the signature, at most | guess (chosen) | `docs/agents/stories.md:1539` |
| 2.29 to 0.65 ms | soil's Scenes tab, a warm repaint, with the shared text memo (v289) | measured | `docs/agents/stories.md:1733` |

## Textures and memory

A texture sits in the chip's memory uncompressed unless it is a compressed format the chip reads (ASTC, ETC2). The
studio already loads KTX2 (Basis) pictures. A texture drawn for the first time costs the frame after: draw a new one
once, unseen, ahead of time.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 8,192 px | the largest texture the Quest 3 takes (Adreno 740; ASTC, ETC1 and ETC2) | measured (its Debug tab) | `docs/history.md:858` |
| 4 bytes a pixel, plus a third for mipmaps | an uncompressed texture's memory: 8,192 px square is about 341 MB | derived | `docs/history.md:855` |
| about 85 MB | the same 8,192 px texture as ASTC | derived | `docs/history.md:856` |
| 25 and 27 ms, against 9 ms | the frame after seventeen new card textures were first drawn, and with them drawn unseen beforehand | measured | `docs/agents/stories.md:1547` |
| 17,728 to 360,774 KB | what a whole run of every chapter sends to the chip, the shell's warming of the Stories cards held (the cell stress test, job `20261207-141057-jgbu`, to the tissue topology, `20261207-141049-e0ay`; v313; on v312, the warming counted, 26,870, the protein crowds, to 365,962, the topology; on v250 7,024, the cell stress test, to 310,753, the topology: 20 of the 23 old stories sent 14 to 99 MB more by v312, of which the warming (v271) was about 4 MB a story, about 34 MB where it began from 1 of 17 cards, the rest is the sharp text layer: on a Quest it sends each panel twice a chapter, one whole panel 4.8 MB and the bar 0.7 MB through three.js and the same again into the compositor's layer, 11,008 KB a chapter, found on v317; `pass` fell by 52 MB) | measured | `tools/bench/budgets/quest-3.json` (`run.upKB`), `docs/headset-runs-2026-12-07.md` parts 13, 15 and 17 |
| 16 MB a file, 64 MB a package | what `check.mjs` allows (a `main.js` over 4 MB is warned: it loads slowly in a headset) | a rule | `tools/packages/check.mjs:150`, `:152`, `:249` |

## Picture points (steps 3, 4 and 7, built in v300 to v302)

Many small pictures as points, for the studio's data networks and any story: opaque squares written to depth, no
`discard`, as large as the chip's point limit allows, their thumbnails packed into compressed picture pages. Nothing
here had run on a Quest before 7 December 2026; "What drawlab measured" has the first numbers.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 30,000 pictures, 100,000 points | the owner's numbers ("30000 are enough for now"; "up to 100k" points) | the owner's word | `docs/plan-2026-12-06.md:28`, `:31` |
| 4,096 x 2,048 px holding 8,192 thumbnails of 32 px | a picture page (KTX2 in its small mode, ETC1S) | guess (a design) | `docs/details-to-agree-2026-12-06.md:172` |
| 1.99 MB a page, 31.6 s to encode on one core, 35 ms to unpack | made-up tiles, on the cloud machine, not a Quest | measured (not on a Quest) | `docs/details-to-agree-2026-12-06.md:177` to `:179` |
| 26 MB to download, 73 MB of memory | 100,000 pictures as 32 px thumbnails | derived | `docs/details-to-agree-2026-12-06.md:126` |
| 134 MB and 146 MB | the same, sharper | derived | `docs/details-to-agree-2026-12-06.md:127` |
| 546 MB | the pages uncompressed (a chip with neither ETC2 nor ASTC: discs instead) | derived | `docs/details-to-agree-2026-12-06.md:185` |
| about 2 m | where a 32 px thumbnail looks sharp; softer nearer | guess | `docs/details-to-agree-2026-12-06.md:124` |
| 32 sharp pictures at 256 px near the eye | NETD's `DRAW.sharp` and `DRAW.sharpPx` (step 17): the nearest nodes' 512-pixel pictures decoded at 256 px into one 2,048 x 1,024 atlas (about 11 MB with its levels, uncompressed RGBA), one picture uploaded a frame with its own smaller levels (about 350 KB; the atlas's mip chain never made again), drawn over their thumbnails (their pixels twice) | guess, halved from 64 by a measurement: the meme set's near view before step 17 kept the GPU 96 to 97 % busy with 14 to 26 refreshes missed in 10 s (the fixed view 84 to 85 %, 8.33 ms, none missed), bench job 20261207-125528-muzo; the bench's `memes` plan measures the sharp pictures on and off | `tools/engine/e2_scene.js` (`DRAW`), `tools/nets/SPEC.md` ("Step 17") |
| 24 names near the eye | NETD's `DRAW.names` (step 17): the nearest nodes' names in one `LABELD` batch, 1.2 cm high up to 0.35 m, then about 2 degrees (the studio's `DN_LABEL_H`, `DN_LABEL_NEAR`; 2 cm up to 0.6 m covered the near pictures in the headless pictures) | guess (below `LABELD`'s 200 a batch, which held 120 Hz on drawlab) | the same |
| 0.835 | a headset eye's vertical projection scale for NETD's nearest nodes: read from the eye camera's projection matrix (`HOST.xrEyes`, never a pose asked of it); the studio's `DN_XR_P11` only until an eye is known (was a 0.9 guess) | measured: the Quest 3's eye, bench job 20261207-150612-oqpk | `tools/studio/engine/e6zp_dnet.js` (`dnEyeP11`) |
| 8 to 16 ms, 47.2 ms, 105 ms headless; 117 ms on a Quest 3 | what a first use did in its frame before step 17's follow-up: a layout's pick grid (`NETK.grid`) at its switch (8 to 16 ms headless), a selection's three programs and its card's first paint (47.2 ms headless), the sharp pictures' program in the first walk near (105 ms headless; that walk's long frame 117 ms on the Quest 3); now made at load by NETD's `prep`, one piece a frame (a grid about 4 ms a call, `NETK.gridSteps`; a compile one piece, long on a headset, on the loading card) | measured: headless (Chromium, software graphics, 4 cloud cores, the script's time in the frame) and the 117 ms on a Quest 3 (bench job 20261207-150612-oqpk); the load's `prepMost` on a Quest not yet | `tools/nets/SPEC.md` ("What a switch costs") |

## Build time and load

A story builds in load steps, and a headset draws its loading card only between steps: a step never runs long. What
builds after the load (a big set in slices) shares one small budget a frame. Allocate nothing a frame: the garbage comes
back as a collection that misses frames (`tools/packages/check.mjs` warns, `alloc`, where a story's own per-frame code
plainly makes an object, an array or a `new` one every frame; `check.mjs --engine` the same in the engine's shared parts).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| about 1 ms a frame in a headset, 2 to 8 ms on a page | what all the sets still building may take of a frame together (`buildMs`) | guess (chosen) | `tools/engine/e2_scene.js:55`, `docs/agents/stories.md:366` |
| 40 ms | short load steps run on in one task until this, then the next step comes from a timer | guess (chosen) | `docs/agents/shell.md:3144` |
| 50 ms | `warm` compiles materials until a slice has taken this | guess (chosen) | `docs/agents/shell.md:3152` |
| 30 ms | each load step of the headset's keep-clear sampling (`xrLoadPrep`); it had cost 2 ms a frame in a story's first seconds | guess (chosen); 2 ms measured | `docs/agents/stories.md:1562` |
| about 400 ms, headless | a set's build at load (the tour's brief) | guess | `packages/lbi/src/SPEC.md:51` |
| 300 / 118 ms to 2,709 / 2,366 ms | a story's opening on the Quest, load / build (proteins to the tour, v293, jobs `20261206-122817-ylac` and the two after) | measured | `docs/headset-runs-2026-12-06.md:159` and `:171` |
| about half a second | how much two runs' opening times differ | measured | `docs/headset-runs-2026-12-06.md:153` |
| 5 to 6 missed frames about every 40 s, a 48 ms frame | the garbage collection after one allocation a frame (heap 258 to 128 MB) | measured | `docs/agents/stories.md:1648` to `:1649` |
| a 37 ms frame at 4 to 8 s | a load's garbage, a few seconds after a story opens | measured | `docs/agents/stories.md:1650` |
| 4.5 ms a frame for 200 ms | ppicell's explore entry building its cell in frames | measured | `docs/agents/stories.md:1660` |

## Script a frame

No pick or walk of every object each frame; sample at load, or give the work a time budget a frame. Never pick while
values ease. Reuse arrays, vectors and canvases in `update`, panel and pick code.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 16 to 23 ms in one frame of ten | the exposome refilling 9,764 places every 400 ms while values eased | measured | `docs/agents/stories.md:1564` |
| 0.7 ms a walk, three a frame | the studio walking about 1,150 nodes | measured | `docs/agents/stories.md:1566` |
| 2 ms | ppicell's network rebuild, sliced, a frame in a headset | guess (chosen) | `docs/agents/stories.md:1563` |

## Shaders

Work of weight 0 costs as much as work that shows: leave it out exactly (skip a noise octave whose weight is 0, test
a weight before a branch). A saving is the headset's to show, in one `ab` job.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 1.87 ± 0.19 ms and 0.70 ± 0.02 ms | octaves of weight 0 skipped (the dive's city and river) | measured | `docs/agents/stories.md:1667` |
| 0.42 ± 0.14 ms | a normal passed from the vertex stage instead of `dFdx`/`dFdy` and crosses a pixel | measured | `docs/agents/stories.md:1672` |
| 0.02 ± 0.23 ms | a cut of shaded pixels that gained nothing | measured | `docs/agents/stories.md:1673` |

## A shared room's share of the frame

In a room the shell draws the other people and runs the room's tick, on top of your story.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| about 3 ms (40 people), about 4 ms (60) | script of the room's tick, bodies included (v299, job `20261206-221057-9elp`) | measured | `docs/headset-runs-2026-12-06.md:297` |
| GPU 83 %, up to 4.3 missed a second, p95 about 11 ms | 40 or 60 full bodies in view (v299) | measured | `docs/headset-runs-2026-12-06.md:285` |
| 8.37 ms, GPU 46 % | 40 people as heads and hands | measured | `docs/headset-runs-2026-12-06.md:286` |

## How the bench warns

The bench (`tools/bench/SPEC.md`) measures a story on the Quest. Its warnings are the only ones; none refuses anything.

- `node tools/bench/bench.mjs budget --read <job> --against tools/bench/budgets/quest-3.json` flags a chapter *OVER* when
  its calls an eye grew more than 5 % and 4 draws, its triangles more than 10 %, the run's uploads more than 25 % and
  256 KB, or its programs by more than 2 (guess, chosen: `tools/bench/SPEC.md:1662`).
- The every-story plan (`run dev`) calls a step past a limit at script +0.3 ms, mean frame +0.5 ms or GPU busy +8 points
  against the release before (guess, chosen: `docs/agents/testing.md:303`).
- A whole story (`whole <key>`) against an earlier run: a difference over 1 ms in mean frame or script time is a
  finding (guess, chosen: `docs/agents/testing.md:302`).

## What drawlab measured

`drawlab` (step 4 of `docs/plan-2026-12-06.md`) is a hidden test story with one scene for each kind of drawing and a
ladder of counts in each; its plan `bench/plans/drawlab.json` measured them all in three headset jobs of 7 December 2026
(514.7, 342.5 and 244.7 s; networks-v301, drawlab `b1d3c19e`, Quest 3, AR at 120 Hz, the bench's fixed view unless a row
says near or inside). The jobs are `8lol`, `bdht` and `hj4g` below, for `20261207-003555-8lol`, `20261207-003556-bdht` and
`20261207-003556-hj4g`; every rung's row is in `docs/headset-runs-2026-12-07.md`, section 1. *Held 120 Hz* means a mean
frame of at most 8.4 ms and missed frames under 1 % of the frames: the rule used here, not the platform's. One run each,
nobody wearing the headset: a rung within about 0.15 ms of the rule cannot be told from noise.

| Kind | Ladder | Today's number (tag) | drawlab (measured, bench job) |
| --- | --- | --- | --- |
| Balls (instanced spheres) | up to 100,000 and beyond | 100,000 held 120 Hz in crowds (measured); `drawlab`'s own spheres not yet | impostors held 200,000 (8.33 ms, GPU 77 %), not 400,000 (10.49 ms, GPU 92 %); spheres of 20 triangles held 30,000 (GPU 79 %), not 100,000 (16.54 ms); of 80 triangles held 10,000 (GPU 83 %), not 30,000 (13.94 ms); near and inside, impostors held 100,000 (GPU 83 and 74 %), spheres of 20 triangles near did not (23.24 ms) (`8lol`, steps 15 to 52; the 80-triangle ceiling: `hj4g`, steps 118 and 120). Crowds' 100,000 held |
| Molecules at three distances | far as 6 to 25 balls each (thousands), middle as low-detail surfaces, near as full surfaces (tens) | surfaces at every distance would cap a crowd at about 100 molecules (guess, `docs/details-to-agree-2026-12-06.md:33`) | far held 20,000 molecules (235,810 points, GPU 80 %) and middle 3,000 (1,005 k triangles, GPU 81 %), both their top rung; near surfaces held 100 (194 k triangles, GPU 57 %), 300 just missed (8.42 ms, 4 missed in 476, GPU 75 %) (`8lol`, steps 72, 86, 98, 100). The guess of about 100 held for full surfaces |
| Labels, one sprite each against one batched draw | 10, 20, 50, 100, 200 | about 14 to 50 µs a label (derived); batch past about 20 (guess, `docs/details-to-agree-2026-12-06.md:36`) | sprites held 20 (29 draws, GPU 43 %); 50 just missed (8.47 ms, 5 missed in 474), 100 gave 8.55 ms, 200 gave 9.81 ms (209 draws, GPU 59 %); one batch held 200 (10 draws, GPU 42 %), near too (`8lol`, steps 119 to 145). The batch from about 20 held |
| Meshes, separate against merged or instanced | 10, 25, 50, 100, 200 | 25 objects (guess, `docs/details-to-agree-2026-12-06.md:85`, which names the number without its meaning: read here as the count past which joining pays) | all three held 25 (GPU 44, 43 and 43 %); each its own held 100 (108 draws, GPU 56 %), not 200 (8.73 ms, GPU 70 %); merged held 100, 200 just missed (8.41 ms, GPU 62 %); instanced held 200 (GPU 58 %) (`8lol`, steps 159 to 190). Joining did not pay at 25: it paid first past 100 |
| Lines, 1-pixel `LineSegments` against ribbons, additive and opaque, near the head | 1,000 to 60,000 | their pixels near the head, not their count (measured above); no own number yet | all four ways held 10,000 (GPU 77 to 81 %) and none 30,000 (9.59 to 12.06 ms, GPU 94 to 96 %); near at 10,000: lines added up 8.42 ms (just missed), ribbons added up 10.7 ms, ribbons opaque 16.14 ms (GPU 87 to 97 %) (`bdht`, steps 17 to 76). The number: 10,000 links, and none near the head for ribbons |
| Plain points, glow and discs | up to 100,000 | 200,000 points both eyes at GPU 58 to 83 % in crowds (measured) | discs held 100,000 (GPU 69 %, also size *same* GPU 79 %, size *big* GPU 78 %, near GPU 82 %); glow held 30,000 (GPU 73 %), not 100,000 (8.97 ms, GPU 92 %), and near 100,000 gave 23.69 ms (`bdht`, steps 93 to 136). Crowds' 200,000 points were not measured here: the top rung is 100,000 |
| Picture points, KTX2 pages against uncompressed | up to 30,000 | none: never on a Quest | 30,000 held in every way and view, 12 draws: KTX2 GPU 52 %, uncompressed 55 %, size *big* 72 and 71 %, near 75 %, inside 57 %; no count found where it stops (`hj4g`, steps 27 to 102). Uncompressed 10,000 just missed once (8.42 ms, 6 missed in 475), 30,000 held. The Data network, 30,000 at 64 px (v303, 15 pages of 4,096 x 2,048, 23 draws an eye): fixed GPU 70 %, near 84 %, mean 8.33 to 8.37 ms, at most 6 missed in 1,198 frames, all held (`l87j`, steps 6 to 19) |
| The point size limit (`ALIASED_POINT_SIZE_RANGE`) | read once | 1,023 px headless (measured); the Quest's was unknown | 1,023 on the Quest 3 too: the probe's `stats.maxPt` in all three Data network jobs (`1g2k`, `ruwv`, `l87j`, step 4), which `tools/engine/e2_scene.js` `caps()` reads from `gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]` once a renderer exists (64 only if the range is empty, so 1,023 is read, not a fallback). Not in a drawlab report row (the jobs' `ready` controls print `- -> -`) |
| Headroom | all scenes | 75 % GPU (guess, `docs/details-to-agree-2026-12-06.md:85`, which names the number without its meaning: read here as the GPU busy to stay under) | not measured as a headroom (no rung was held at a chosen GPU). Read off the rungs: frames held at GPU 83 % (80-triangle spheres, 10,000, `8lol`, step 38) and failed at GPU 83 % (glow size *big*, 30,000, `bdht`, step 119), so 75 % is not a line these rungs show; many-draw rungs failed lower (sprites 100: GPU 51 %) |

The empty lab at the start and the end of the three jobs measured 8.41 and 8.33 ms (GPU 41 and 41 %): no drift (`8lol`,
step 10; `hj4g`, step 114). The comparisons the ladders were made for, and what these numbers do not show, are in
`docs/headset-runs-2026-12-07.md`.

Also only the headset can show: whether WebGL 2 paths run, whether molecule crowds change level without popping, and
whether batched labels stay legible and do not stall on their first draw (`docs/details-to-agree-2026-12-06.md:445`).

## Shared drawing parts

The numbers above are the defaults of the engine's shared parts (`tools/engine/`, step 10 of
`docs/plan-2026-12-06.md`, 7 December 2026). A story takes a part with a `//#use` line in its `src/engine/` file
(`tools/packages/AUTHORING.md`, "Drawing many things"); each part's API is in the comment above it, and in
`tools/engine/SPEC.md`, "The drawing parts". A part fills its numbers into `DRAW` where `DRAW` has none, so a story may
set its own first, and each part's `over()` names what is past them. Nothing refuses a count: the numbers are advice.

| Part (file) | What it draws | Its numbers in `DRAW` (default) | Source of the default |
| --- | --- | --- | --- |
| `DRAW` (`e2_scene.js`) | the budget object | `points` 100,000, `pictures` 100,000, `links` 20,000, `linksMax` 60,000, `sel` 4,000, `sel2` 2,000 (since v356, measured), `draws` 23, `sharp` 32, `sharpPx` 256, `names` 24, `netBalls` 2,000, `netBallsMax` 10,000 | step 3's (the owner's links, 6 December 2026; the rest guesses; draws: drawlab's 100 meshes, 108 draws an eye); step 17's `sharp`, `sharpPx`, `names` and 3 more draws guesses (`sharp` halved by bench job 20261207-125528-muzo, the row above) |
| `BALLD` (`e2_scene.js`) | many balls in one draw: impostors (a point shaded as a lit sphere with true depth) or indexed icospheres of 20 or 80 triangles; a dither fade, a pick through a grid built only after a move | `balls` 200,000, `ballsNear` 100,000, `spheres20` 30,000, `spheres80` 10,000 | drawlab's top rungs held 120 Hz (`8lol`, steps 15 to 52; `hj4g`, 118 and 120) |
| `MOLC` (`e2_scene.js`) | molecule crowds at three distances: far as coarse balls through `BALLD`, middle as level-2 surfaces copied by the card, near as full surfaces; a level by size on screen with a margin, budgets that raise the thresholds, a 0.3 s dither cross-fade (only fading surfaces through the dither, in a copy of their own: molecules shown whole drawn with no `discard`, since job `7fas`) | `molFar` 20,000, `molMid` 3,000, `molNear` 100 (molecules), `molTris` 1,000,000 (middle and near together) | drawlab's far, middle and near top rungs (`8lol`, steps 72, 86, 98) |
| `molCoarse` (`e2_scene.js`) | a model's coarse balls (6 to 25 a molecule), the file's own list (`tools/mol/build.py` writes `coarse`) or fitted once at load | none | the fit of ppicell's `gen_structs.py` |
| `LABELD` (`e2_scene.js`) | labels in one draw a page: the engine's label sprite's look, each label's picture sent alone into a 2,048 x 2,048 page (rows of 64 px), a slice at a time, a page made (once a label needs it) in a slice of its own and its mip levels made on the card once every 8 slices and at the end | `labelSprites` 20 (advice only: past this many on show, batch; nothing reads it), `labelsBatch` 200 | sprites held 20 and missed 50; one batch held 200, near too (`8lol`, steps 119 to 145) |
| `SLICE` (`e1_head.js`) | not a drawing: a large set built across frames within the build budget (`step`, `idle`, `show`, `finish`) | none (`idleMs` 3, `showMs` 4) | the sets' own hand-written slices (ovary, pet, micro, nmd) |
| `MATHS` (`e1_head.js`) | not a drawing: the kit's seeded random numbers, golden-angle sphere, disc and ball, Shoemake's turn, eases, colour mixes and ramps without a new array | none | the copies in 16 files (`tools/engine/test-draw.mjs` checks the same numbers) |

What an author must know beyond the numbers (each part's comment in `e2_scene.js` has the rest):

- **The keys appear when a part is made.** `DRAW`'s literal holds only step 3's keys; `BALLD`, `MOLC` and `LABELD` fill
  theirs in when the first of them is made. A story that reads `DRAW.balls` before that reads `undefined`: set the key
  first, or read `BALLD.DEF`.
- **A seeking set calls `settle(camera)`.** `MOLC`'s levels depend on what came before (the margins, thresholds that rise
  and fall a sweep at a time, fades), so a crowd played on and one jumped to differ near a boundary. At a jump, chapter or
  scrub, `crowd.settle(camera)` gives the levels a crowd made there would have; then `update` depends only on its params
  and the time again. A forced level (`o.level`) has no sweep and no history.
- **Moving molecules or balls.** `crowd.moved(first, count)` places those molecules again 2 ms a frame (`o.moveMs`);
  `settle`, and the settle at the update after `count()`, place what is left at once. `BALLD.moved(first, count)` is a
  range of one buffer: three.js sends one range a buffer a frame, so two far apart send everything between them; for a
  few balls scattered through a large array every frame, `tinted(first, count, true)` and `send()` once a frame (each
  call at least a window further on, so no span waits more than about twice the array's windows).
- **A fade's far balls come late, never with holes.** `MOLC` sends its far balls' fade bytes a window of `o.send`
  (16,384) balls a frame, round the array, and a surface fading against them shows the rest of what the card holds, not of
  what is still to come: a fade with a far side runs up to about balls / `o.send` frames late (about 15 for 20,000
  molecules, 0.12 s at 120 Hz) and keeps its surface's slot until the far balls' last byte is sent, but no molecule thins
  out or shows a hole. A fade turned round keeps each look on its own half of the pattern (no jump, no flicker).
- **Each part's `dispose()` is the set's to call.** A set that makes a part calls its `dispose()` in the set's own
  `dispose` (a story's `e7_app` calls each set's): `MOLC`'s takes the shared surfaces off its copies before freeing
  them, `LABELD`'s frees its pages. No part listens on the shared canvas, so one left undisposed holds memory until the
  story goes, nothing more.
- **Impostors are points.** A ball whose middle leaves the eye's view goes at once, nothing of a ball shows from inside it,
  and a ball larger than the chip's largest point (1,023 px on a Quest 3) draws at that size, its depth that of the smaller
  ball it shows. Balls seen that close, or from inside, are drawn the ico way.
- **The pick is for sets that stand still.** `BALLD.pick` builds its grid in the first pick after a move, all of it (about
  30 ms headless for 200,000 balls, hidden ones too): never pick in every frame of a moving set.
- **A way's first draw compiles it.** `BALLD.way(w)` makes the object; its program is compiled and its buffers sent when it
  first draws (tens of ms on a Quest): flip ways between scenes, not in play.
- **Labels: order, places, a lost context.** Each page's labels are drawn in its own order: `labels.sort(camera)` puts the
  farthest first as three.js orders sprites (when the eye moved more than a label's height, or a label was placed, moved
  or let go since; an insertion sort in place, nothing made), pages one after another.
  A place a label leaves when painted again wider is let go and taken by the next that fits; `add(pic, x, y, z, a, w)`
  keeps a place `w` px wide for a label whose words change. Pages are kept until `dispose`. A canvas of one's own higher
  than 64 px or wider than the page is scaled down. A page is made only once a label needs it. After a lost graphics
  context is restored every label is painted and sent again (seen at the part's next draw, prep or sort: three.js makes
  its renderer's properties afresh; no listener).
- **Slices are what a piece makes them.** `SLICE.job` gives a function piece the time left and runs a generator piece
  one `next()` at least; a piece that ignores its time overruns the slice. `job.late()` counts such steps
  (`SLICE.warn = true` logs the first).

drawlab draws its balls, molecule and labels scenes through these parts or through its own code behind the bench switch
`drawlab.parts` (1, the default: the parts), and `bench/plans/drawlab-ab.json` measures the two against each other, the
labels on small pages (several pages) too, and measures by itself a mixed crowd (20,000 molecules at `MOLC`'s own levels,
budgets and fade, turning; `packages/drawlab/src/SPEC.md`). Its first run on a Quest 3 (job `20261207-053757-7fas`,
v308) found the parts alike in eleven of twelve pairs; the twelfth is the next section. Not yet measured on a headset:
`LABELD`'s mip levels made on the card, `MOLC`'s cross-fade (whether a level change pops, the far balls and the surfaces
now tinted alike), which camera `MOLC` reads in a headset (`GL.camera`, a frame behind), and whether batched labels stay
legible. No built story draws through them yet: a story takes them when it is next rebuilt for its own reasons. The network
viewer's spheres (`NETD`, v347: 80 or 320 triangles a node, `DRAW.netBalls`) and the cell starter's proteins (`CELLD`, v351: `BALLD`'s
spheres under `DRAW.spheres80`) are drawn through `BALLD`'s ways; the protein starter (v352) takes `BALLD`, `MOLC` and `molCoarse`
whole. Each is a starter or the studio's Data network, not a story in the app: see "Spheres in a network and in a cell" below.

**The first story to take them: airports** (the framework's pilot, part 2, 7 December 2026; the owner: "do as much of it
now but only change it for the airports story for now", and for the shared drawing and network parts "Yes, with a headset
check"). It takes `MATHS` (its seeded random numbers, `MATHS.rng`) and `NETG` (its shortest paths, the search from an
airport and what stays joined as airports close: `NETG.reach`, `best`, `joined`, which grew for it; the network kit
`NETK`'s graph maths, a part of their own since the pilot's fix round), in its own `src/engine/e1_head.js`; its pictures, draws and triangles are the same as before (`tools/engine/SPEC.md`, "The drawing
parts", "Who takes what", has the proof). What it draws fits none of the drawing parts, and the numbers here say why:

- **Labels.** At most 6 on show at once in the story (the shortest path's airports) and, in explore mode, the eight hubs,
  a path's airports and the pick: about 14 for a path of five flights, past 20 only for the longest. Sprites held 20 in
  drawlab (the "Labels" row above), so `LABELD`'s one draw a page buys little; and airports' labels are the shared headset
  label parts every story keeps the same (on top, or signs in the scene for the Labels setting's *fixed*, and the
  pointer's tip), which a batch drawn on top does not replace. A story that shows more than about 20 labels at once is
  the one to batch.
- **Build.** Its globe is built in one load step (about 95 ms of build in headless Chromium for the 18,858 routes, the
  airports and the pillars; the routes' buffers sent in the load by the set's `prime`): nothing is built across frames,
  so there is no hand-written slice for `SLICE` to replace. If the bench finds that step long on a Quest, `SLICE` is the
  way to cut it (the routes a share a slice), a change of its own.
- **Balls.** None: its airports are points (one draw), its pillars one instanced draw, the path's stops part of the
  path's tube. `BALLD` and `MOLC` have nothing to draw.

The cost to watch on a headset: first it took all of `NETK` (about 53 KB of program: tables, packs and the pick grid
besides the graph maths), and its whole program grew by about 63 KB (to 978,365 characters on the pilot's branch); the
review found that, so the graph maths became the part `NETG` (about 7 KB), which `NETK` is built on, and airports takes
`NETG` alone: 927,694 characters at v323 as its build gives them (`node packages/airports/src/build.mjs --check`, comments
counted, so a comment's change moves it; 915,518 at v322), compiled in 6.2 ms in headless Chromium against 6.0 ms before the pilot (7.2 ms with all of `NETK`). The
explore Closures tab's curve, worked out the first time the tab shows (186 calls of `NETG.joined`, a search of its own
over bytes), takes about 29 ms the first time and 23 ms warm in a fresh headless Chromium page, against 34 to 41 and 27 ms
with the story's own copies (32 to 70 and 27 ms with `NETK`'s first `joined`, through `components()`). On a Quest these
are one long frame, the first time the tab shows, as before.

## MOLC's middle level and the discard (7 December 2026)

**The finding.** drawlab's A/B plan (`bench/plans/drawlab-ab.json`, the switch `drawlab.parts`: 0 the lab's own, 1 the
parts) on a Quest 3, job `20261207-053757-7fas` (v308, AR at 120 Hz, the fixed view): eleven pairs alike, one not. At
the middle rung of 3,000 molecules (low-detail surfaces) the lab's own drew 8.35 ms a frame (0.25 missed a second) and
`MOLC` 11.03 ms (7 missed a second, p95 12.72 ms), with the same 8 calls an eye, the same 1,004,518 triangles and the
same script time (1.1 ms): the 2.7 ms were the graphics chip's.

**Render state by render state** (headless, the same 3,000 molecules at a 1,680 x 1,760 eye with the crowd about as large
as on the bench, 7 December 2026): the same 5 instanced draws with the same copies a draw, the same 1,016,968 triangles,
depth tested (`LEQUAL`) and written, no blending, back faces culled, no alpha to coverage, `transparent` false, the same
index (16-bit) and surface attributes, the same tint (`instanceColor`), `frustumCulled` false and `renderOrder` 0 on both
sides, one program each and no program switch between draws. One difference: the program. The lab's own drew with
`molMaterial`'s; `MOLC` with its fade's (`fadeMat`: `molMaterial` plus a fade byte a copy, `aV`, its varying, and the
dither's `if (balHide(vV)) discard;`), for every molecule, though at rest the byte is 255 and nothing is discarded.

**Why it likely costs** (derived, not measured apart; the Quest has no GPU timer). The rule this rests on is the chip
makers' general advice, not a measurement of ours: a program with a `discard` that writes depth is depth tested only after
it shades (the chip cannot know before whether the pixel stays), and on Adreno chips such a draw does not write the
low-resolution depth the chip otherwise builds to throw whole blocks of hidden pixels away before shading. Our evidence is
the 7fas pair above (one difference, the program) and the counts that follow. At the bench's view the crowd's
pixels are about 2.8 deep: 895,483 rasterized in an eye, 534,043 passing the depth test in draw order, 321,789 seen.
With the discard all of them are shaded; without it, between the seen and the in-order count. And the triangles are
smaller than a pixel (1,016,968 over 895,483 pixels), so the chip shades them in 2 x 2 quads: the work saved is several
times these counts. Headless (SwiftShader) shows no difference in time (medians of four, a spread of about 10 ms: before
the fix the lab's own 144 ms a frame, `MOLC` 138, the lab's own with a never-taken discard added 134; after it 127.5 and
127.5: its software rasterizer is held up by the vertices here), so the headset is the only judge. How sure: the program is the only difference, so very sure that
it is the cause; that the discard (rather than the one extra attribute and varying) is what costs is the likelier part,
not measured apart, and the fix takes all three out of the molecules shown whole.

**The fix** (`tools/engine/e2_scene.js`, `MOLC`). Each kind has two copies at each level: the whole copy, drawn with
`molMaterial` itself (the very program `molInstanced` draws with: no `discard`, no fade byte), for every molecule shown
whole; and the dithered copy (`fadeMat`) for the surfaces fading, drawn after the whole ones (`renderOrder` 1, so they
are tested against the whole copies' depth). A surface moves into the dithered copy when its fade starts and back when it
ends (its slot's matrix copied; the slots in use stay the first ones, as before). A copy with nothing in it is hidden
once it has drawn once (count 0, on the crowd's first frame on show: its program compiled then, not at the first fade).
So a crowd at rest draws exactly what the lab's own draws, and only fading surfaces pay for the dither; at most two draws
a kind and level while some of that kind fade. The fade looks as it did: the same dither, the same bytes, the same
halves of the pattern (a surface at 255 shows every pixel either way); no sort and no new array in a frame. Headless, a
crowd of 3,000 at its own levels with the eye gliding in for 60 frames (up to 909 molecules fading at once) drew the same
pixels before and after the fix at six of those frames (0 of 256,000 differ), in up to 5 more draws (16 against 11). The
budgets (`molMid`, `molNear`, `molTris`) count a molecule once, in whichever copy. `tools/engine/test-draw.mjs` pins it:
at rest every draw is the very WebGL program of `molInstanced`'s copies with the same state, and the dithered copies are
empty and hidden; while hundreds fade, the dithered copies hold exactly the surfaces whose byte is under 255 and draw after
every whole copy; once nothing fades, no dithered draw is left.

**Judged on the headset** (`bench/plans/molc-ab.json`, job `20261207-081758-2n27`, v310, 47 steps, about 4 minutes, by
hand only): the middle 3k pair shows no difference (the lab's own 8.33 ms, 0 missed a second; `MOLC` 8.35 ms, 0.25; GPU
busy 84.2 against 84.3 %), nor do the controls (middle 1k, far 20k, near 100). The mixed crowd of 20,000 drew 12.03 ms at
the fixed view and 10.59 ms near, against 7fas's 14.78 and 11.15 ms (`docs/headset-runs-2026-12-07.md`, part 8). Whether
the discard alone or the extra attribute and varying cost the most stays unmeasured apart: the fix removes all three. The fix is in `engine.js`: it reaches
the headset with the release that carries it, not with an overlay of drawlab. Not changed and not measured: the far balls
(`BALLD`'s impostors write their own depth, so they shade before their depth test on every side) draw in the order
three.js gives them among the surfaces; whether drawing them last helps on the Quest is open.

## Spheres in a network and in a cell (9 December 2026)

Two measurements on the bench's Quest 3 `q3x` (AR at 120 Hz, the fixed view unless a row says near or inside, nobody wearing
it; whole job on the page `zxtw6v8v`), both of the shared parts' spheres at the number their budget names. Each row is in
`docs/headset-runs-2026-12-08.md`; one run each, so a rung within about 0.15 ms of the rule is not told from noise.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 2,000 spheres of 80 triangles (160 k triangles an eye, 5 calls an eye): 8.33 to 8.37 ms in every stretch, the pick, selection, layout glide and the nodes at x4 near the head included; GPU 70 % over the job against 59 % for the same nodes as points or pictures | the studio's 2,000-node, 6,000-link test network as real spheres (`DRAW.netBalls`, networks-v348's shell); `netBallsMax` 10,000 is drawlab's `spheres80` rung, not measured on a network | measured (q3x) | `20261209-035743-wn0f` (part 41), against `dfpn` (part 40) |
| 216 balls (the starter's default, detail 0.5): chapters 8.37 to 8.39 ms, 0.58 missed a second; GPU 52 % over the play; explore 8.33 to 8.36 ms, GPU 43 to 60 %, 16 calls and 45 k triangles | a cell story made from `template-cell` (8 proteins a place) served by an overlay, played whole and in explore | measured (q3x) | `20261209-083542-17cj`, `20261209-083544-wm2p` (part 47) |
| 8,910 and 9,990 real spheres (80 triangles, up to `DRAW.spheres80`): 8.33 to 8.38 ms in every view, GPU 83 to 95 % | the same cell with 330 and 370 proteins a place: it holds 120 Hz, but a worn headset (passthrough, hands, the panel, occlusion) has little left | measured (q3x) | `yx51`, `u9yo` (part 47) |
| detail 1 (115,584 skin triangles against 28,024): GPU 4 to 14 points more with few balls, 97 % with 8,910 balls near | the cell's membranes at full detail: not with a full count | measured (q3x) | `fj05`, `2ftf` (part 47) |
| not measured | 6,000 or 7,000 spheres, the impostor way past `spheres`, a worn headset, sound; the pictures of the network spheres were not looked at | - | part 41, part 47 |

## Proteins alone and in crowds (9 December 2026)

The protein starter (`template-protein`, v352: `BALLD`, `MOLC` and `molCoarse` through `protSet`) made into a story and
served by an overlay, measured on `q3x` the same way (the set's own views through its `flyTo`, the head at the fixed view,
nobody wearing it; `docs/headset-runs-2026-12-08.md` part 49). The panel and an empty scene are about 42 % of the GPU there.

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| a lone protein at each look: ubiquitin far (6 balls), middle (1,200 triangles), near (82 residue balls, 6,560 triangles), and tubulin's pair far, middle and near (863 residue balls, 69 k triangles): 8.33 to 8.35 ms, GPU 42 to 50 % | `protSet`'s hero: coarse balls, its surface, a ball a residue | measured (q3x) | `20261209-092433-nr6f` (part 49) |
| tubulin's pair half-way between middle and near (both looks drawn, dithered): 8.33 ms, 5 calls, 72 k triangles, GPU 51 % | the hero's cross-fade | measured (q3x) | `nr6f` (part 49) |
| a crowd of 600 (the starter's 55 nm cube): cube view 8.34 ms, 8.7 calls, 252 k triangles, GPU 63 %; inside 8.34 ms, 14.3 calls, 387 k, GPU 82 %; far view 8.33 ms, GPU 57 %; played whole 8.38 to 8.43 ms, 0.9 missed a second, GPU 57 % | `MOLC` at its own levels: every molecule a surface (500 to 600 middle, up to 99 near of `molNear` 100), no far balls | measured (q3x) | `nr6f`, `20261209-092430-6a0t` (part 49) |
| 1,229 molecules (all a 55 nm cube packs from a want of 1,500): 8.34 to 8.40 ms in every view, inside GPU 91 % (1,131 middle, 98 near, 552 k triangles) | a bigger crowd near the GPU's limit inside | measured (q3x) | `20261209-093255-4vy4` (part 49) |
| 3,000 molecules (an 80 nm cube): cube 8.38 ms, GPU 82 %; far view 8.33 ms, GPU 85 %; **inside 9.85 ms, p95 11.81, GPU 98 %** (1,035 far, 1,882 middle, 83 near, 852 k triangles, about 100 fps) | the count on screen binds inside, not `molFar` (20,000) or `molMid` (3,000): a crowd this big lowers `molMid` and `molNear` (not measured) or keeps the head out | measured (q3x) | `20261209-093540-tppx` (part 49) |
| a ray held on the crowd and a molecule selected (its ring): no measurable time, one draw and 480 triangles for the ring | the pick memoised by `protSig` | measured (q3x) | `20261209-093933-hbfy` (part 49) |
| not measured | molecules changing level as a worn head moves (none moved here), lower `molMid` and `molNear` for 3,000 molecules, a worn headset, sound | - | part 49 |

## The body and its organs (9 December 2026)

The body starter (`template-body`, S3: `bodySet` on `BODYK` and `ORGANK`) counted headless only, in software graphics
(`tools/engine/shot.mjs` at 640x400 and `tools/engine/test-body.mjs`): calls and triangles are what the set asks for, the
same on a Quest; what they cost there is not measured yet (no headset was used for S3).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 1 call, 52,394 points | the scan alone (the LBI tour's figure, its points and material to the last bit: drawn after the organs, brightest along the ray) | measured (headless) | `test-body.mjs`, "the counts" |
| 2 calls with the scan, 26,620 triangles (the starter's twelve organs); 59,300 for all thirty | the organs, every copy a slot of one merged geometry, drawn solid | measured (headless) | `shot.mjs` pictures, `test-body.mjs` |
| 3 calls with the scan, 53,240 triangles | one system alone: the solid and the ghost draw each send the whole merged index, 26,620 triangles for the starter's twelve organs and 59,300 for all thirty (a slot not shown there collapses to nothing in the vertex shader); the ghost draw is skipped while no organ is a ghost. What sending the whole index twice costs is to be read on `q3x` | measured (headless) | `shot.mjs` (`body_sys:4`), `test-body.mjs` |
| 3 to 4 calls, 28,456 to 55,076 triangles | an organ brought out (its own model, the heart 1,836 triangles): out whole 3 calls (scan, ghosts, it); half-way with a system alone 4 | measured (headless) | `test-body.mjs` (`body_focus` 0.5), `shot.mjs` (`body_focus:1`) |
| not measured | frame time and GPU busy on `q3x` (the scan's 52,394 points with their blending, the ghosts' see-through layer over the figure, the organ brought out near the head), a worn headset, sound | - | - |

## The zoom across scales (9 December 2026)

The zoom starter (`template-zoom`, S4: `zoomSet` on `ZOOMK`, its levels the globe parts' `globeSet`, `bodySet`, `cellSet`
and two `protSet`s) counted headless only, in software graphics (a page at 960x600 on a copy stamped a release higher, one
frame's calls and triangles read off three.js's `renderer.info` at each moment; `tools/engine/test-zoom.mjs` for the
zoom's own draws). The zoom draws at most two levels at once (`ZOOMK.weights`; the chain refuses three), so a frame costs at
most the two levels of a hand-over and two draws of its own; what a frame costs on a Quest is not measured yet (no headset
was used for S4).

| Number | What | Tag | Source |
| --- | --- | --- | --- |
| 1 call, 960 triangles; 1 call, 2 triangles | the zoom's own: the canvas (a sphere about the focus seen from inside, drawn first, writing no depth, shown only between levels) and the scale bar (one quad, its label from a canvas of 54 round lengths made once: a frame writes uniforms only) | measured (headless) | `test-zoom.mjs`, "the counts" |
| 4 to 5 calls, 44,000 triangles | the Earth whole and near (the globe parts' sphere, glow and land, and the bar) | measured (headless) | the starter at 2 s and 10 s |
| 3 calls, 962 triangles | between levels: the canvas and the bar alone (the Earth gone by a 50 km view, the person not yet in until about 290 m; again from 23 cm to 3 mm, and around 2 µm) | measured (headless) | the starter at 14, 17.5, 47 and 62 s |
| 4 to 6 calls, 16,400 to 18,900 triangles | the person (the scan and the organs, the liver selected), and going as the cell comes | measured (headless) | the starter at 22 to 44 s |
| 6 calls, 10,800 triangles; 15 calls, 35,700 | the cell coming in over the canvas; the cell whole (`CELLD`'s 12 draws at detail 0.5 and its proteins) | measured (headless) | the starter at 49.5 and 53 s |
| 4 to 8 calls, 480 to 161,800 triangles | the proteins' crowd coming in (far balls), then whole at a 100 nm view (`MOLC` at its own levels: 488 of 600 molecules as middle surfaces) | measured (headless) | the starter at 64 and 66.5 s |
| 14 calls (19 at most), 390,000 triangles | the hand-over to one protein: the crowd at a 25 nm view (500 middle, 100 near) and the protein in its middle; the starter's heaviest moment on a page, as S2's crowd "inside" (387 k triangles, 8.34 ms, GPU 82 % on `q3x`, above). In a headset the crowd goes sooner (its level's `outXR: [-0.1, 0.2]`: gone by a 35 nm view, about 68.7 s), so this moment is not drawn together there; not measured on a headset (`bench whole`, 66 to 72 s, before the starter is called done) | measured (headless, page) | the starter at 69 s |
| 3 calls, 6,560 triangles | one protein alone at its true size (each residue a ball) | measured (headless) | the starter at 73 s |
| not measured | frame time and GPU busy on `q3x` at each hand-over (two levels at once, the canvas's full-screen fill, the crowd as the camera nears it), a worn headset (each level gone sooner there, `outXR`), the canvas's pattern (its octaves faded by `fwidth`, seen in software graphics only), sound | - | - |
